
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from rq import Worker

from backend.app.core.database import get_db
from backend.app.core.queue import task_queue
from backend.app.models.task import Task as TaskModel


router = APIRouter(prefix="/workers", tags=["Workers"])

HEARTBEAT_TIMEOUT = 30


def format_datetime(value):
    if value is None:
        return None

    if isinstance(value, datetime):
        return value.isoformat()

    return str(value)


def get_worker_status(worker, now):
    heartbeat = getattr(worker, "last_heartbeat", None)

    if heartbeat is None:
        return "offline"

    if not isinstance(heartbeat, datetime):
        return "offline"

    if heartbeat.tzinfo is None:
        heartbeat = heartbeat.replace(tzinfo=timezone.utc)

    age = (now - heartbeat).total_seconds()

    if age > HEARTBEAT_TIMEOUT:
        return "offline"

    state = str(getattr(worker, "state", "idle")).lower()

    if state == "busy":
        return "busy"

    if state == "suspended":
        return "suspended"

    return "idle"


@router.get("/")
def get_workers(db: Session = Depends(get_db)):
    try:
        now = datetime.now(timezone.utc)

        # Discover workers registered with Redis/RQ
        rq_workers = Worker.all(connection=task_queue.connection)

        # Get all tasks stored in the database
        all_tasks = db.query(TaskModel).all()

        workers_data = []
        activity_data = []

        for worker in rq_workers:
            worker_name = worker.name

            # Find tasks assigned to this worker
            assigned_tasks = [
                task for task in all_tasks
                if task.worker_name == worker_name
            ]

            assigned_tasks.sort(
                key=lambda task: str(task.created_at or ""),
                reverse=True
            )

            # Get current RQ job information
            current_job = worker.get_current_job()

            heartbeat = getattr(worker, "last_heartbeat", None)

            status = get_worker_status(worker, now)

            queue_names = [
                queue.name for queue in worker.queues
            ]

            task_data = []

            for task in assigned_tasks:
                item = {
                    "task_id": task.task_id,
                    "description": task.description,
                    "status": task.status,
                    "priority": task.priority,
                    "task_type": task.task_type,
                    "progress": task.progress or 0,
                    "created_at": format_datetime(task.created_at),
                    "execution_time": task.execution_time,
                }

                task_data.append(item)

                activity_data.append({
                    **item,
                    "worker_name": worker_name,
                })

            workers_data.append({
                "name": worker_name,
                "status": status,
                "available": status == "idle",
                "state": str(getattr(worker, "state", "unknown")),
                "queues": queue_names,
                "current_job_id": (
                    current_job.id if current_job else None
                ),
                "last_heartbeat": format_datetime(heartbeat),
                "assigned_tasks_count": len(assigned_tasks),
                "completed_tasks": sum(
                    1 for task in assigned_tasks
                    if task.status == "completed"
                ),
                "running_tasks": sum(
                    1 for task in assigned_tasks
                    if task.status == "running"
                ),
                "assigned_tasks": task_data[:10],
            })

        # Most recent task activity across all workers
        activity_data.sort(
            key=lambda item: str(item["created_at"] or ""),
            reverse=True
        )

        summary = {
            "total_workers": len(workers_data),
            "online_workers": sum(
                1 for worker in workers_data
                if worker["status"] != "offline"
            ),
            "busy_workers": sum(
                1 for worker in workers_data
                if worker["status"] == "busy"
            ),
            "idle_workers": sum(
                1 for worker in workers_data
                if worker["status"] == "idle"
            ),
            "offline_workers": sum(
                1 for worker in workers_data
                if worker["status"] == "offline"
            ),
        }

        return {
            "summary": summary,
            "workers": workers_data,
            "activity": activity_data[:20],
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve worker information: {str(error)}"
        )
