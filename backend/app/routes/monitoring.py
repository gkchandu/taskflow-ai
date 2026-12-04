
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from rq import Worker

from backend.app.core.database import get_db
from backend.app.core.queue import task_queue
from backend.app.core.redis_connection import check_redis_connection
from backend.app.models.task import Task as TaskModel


router = APIRouter(prefix="/monitoring", tags=["System Monitoring"])


@router.get("/")
def get_system_monitoring(db: Session = Depends(get_db)):
    try:
        # 1. Check Redis connection
        redis_status = check_redis_connection()

        # 2. Get queue information
        queue_length = task_queue.count

        queued_job_ids = task_queue.job_ids

        # 3. Discover registered workers
        now = datetime.now(timezone.utc)
        rq_workers = Worker.all(connection=task_queue.connection)

        worker_data = []

        for worker in rq_workers:
            heartbeat = getattr(worker, "last_heartbeat", None)

            if heartbeat is None:
                status = "offline"
            else:
                if heartbeat.tzinfo is None:
                    heartbeat = heartbeat.replace(tzinfo=timezone.utc)

                age = (now - heartbeat).total_seconds()

                if age > 30:
                    status = "offline"
                else:
                    state = str(
                        getattr(worker, "state", "idle")
                    ).lower()

                    if state == "busy":
                        status = "busy"
                    elif state == "suspended":
                        status = "suspended"
                    else:
                        status = "idle"

            worker_data.append({
                "name": worker.name,
                "status": status,
                "last_heartbeat": (
                    heartbeat.isoformat() if heartbeat else None
                )
            })

        # 4. Calculate worker statistics
        total_workers = len(worker_data)

        online_workers = sum(
            1 for worker in worker_data
            if worker["status"] != "offline"
        )

        busy_workers = sum(
            1 for worker in worker_data
            if worker["status"] == "busy"
        )

        idle_workers = sum(
            1 for worker in worker_data
            if worker["status"] == "idle"
        )

        offline_workers = sum(
            1 for worker in worker_data
            if worker["status"] == "offline"
        )

        # 5. Get task statistics from database
        total_tasks = db.query(TaskModel).count()

        pending_tasks = db.query(TaskModel).filter(
            TaskModel.status == "pending"
        ).count()

        running_tasks = db.query(TaskModel).filter(
            TaskModel.status == "running"
        ).count()

        completed_tasks = db.query(TaskModel).filter(
            TaskModel.status == "completed"
        ).count()

        failed_tasks = db.query(TaskModel).filter(
            TaskModel.status == "failed"
        ).count()

        retrying_tasks = db.query(TaskModel).filter(
            TaskModel.status == "retrying"
        ).count()

        # 6. Determine overall system health
        if not redis_status:
            system_status = "unhealthy"
        elif offline_workers > 0 and total_workers > 0:
            system_status = "degraded"
        else:
            system_status = "healthy"

        # 7. Return monitoring information
        return {
            "timestamp": now.isoformat(),

            "system_status": system_status,

            "services": {
                "backend": "running",
                "redis": "connected" if redis_status else "disconnected",
                "task_queue": "available" if redis_status else "unavailable"
            },

            "queue": {
                "name": task_queue.name,
                "queued_tasks": queue_length,
                "queued_job_ids": queued_job_ids[:10]
            },

            "workers": {
                "total": total_workers,
                "online": online_workers,
                "busy": busy_workers,
                "idle": idle_workers,
                "offline": offline_workers,
                "details": worker_data
            },

            "tasks": {
                "total": total_tasks,
                "pending": pending_tasks,
                "running": running_tasks,
                "completed": completed_tasks,
                "failed": failed_tasks,
                "retrying": retrying_tasks
            }
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve system monitoring data: {str(error)}"
        )
