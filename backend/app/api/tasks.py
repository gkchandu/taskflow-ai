
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from uuid import uuid4
from datetime import datetime, timezone
from rq import Retry

from backend.app.core.database import get_db
from backend.app.core.queue import task_queue
from backend.app.core.system_logger import log_event
from backend.app.core.logger import logger

from backend.app.models.task import Task as TaskModel
from backend.app.schemas.task import TaskCreate, TaskResponse
from backend.app.workers.task_worker import execute_task

from backend.app.agents.task_agent import task_agent


router = APIRouter(prefix="/tasks", tags=["Tasks"])


# Create and enqueue an AI-analyzed task
@router.post("/", response_model=TaskResponse)
def submit_task(
    task: TaskCreate,
    db: Session = Depends(get_db)
):
    # 1. Analyze task using AI
    try:
        ai_result = task_agent.invoke({
            "task_description": task.description
        })

    except Exception:
        logger.exception("AI task analysis failed")

        log_event(
            level="ERROR",
            event="AI_ANALYSIS_FAILED",
            message="AI task analysis failed"
        )

        raise HTTPException(
            status_code=502,
            detail="AI task analysis failed. Please try again."
        )

    # 2. Prepare database record
    new_task = TaskModel(
        task_id=str(uuid4()),
        description=task.description,
        priority=ai_result["priority"],
        task_type=ai_result["task_type"],
        worker_type=ai_result["worker_type"],
        scheduling_reason=ai_result["reason"],
        status="pending",
        progress=0,
        created_at=datetime.now(timezone.utc).isoformat()
    )

    # 3. Save task in database
    try:
        db.add(new_task)
        db.commit()
        db.refresh(new_task)

    except SQLAlchemyError:
        db.rollback()

        logger.exception("Database error while saving task")

        raise HTTPException(
            status_code=500,
            detail="Task could not be saved. Please try again."
        )

    log_event(
        level="INFO",
        event="TASK_CREATED",
        message="Task successfully created and analyzed by AI",
        task_id=new_task.task_id
    )

    logger.info(
        "Task created successfully | task_id=%s | task_type=%s | worker_type=%s",
        new_task.task_id,
        new_task.task_type,
        new_task.worker_type
    )

    # 4. Submit task to Redis queue
    try:
        task_queue.enqueue(
            execute_task,
            new_task.task_id,
            task.description,
            job_id=new_task.task_id,
            retry=Retry(max=3, interval=5)
        )

        log_event(
            level="INFO",
            event="TASK_QUEUED",
            message="Task successfully added to Redis execution queue",
            task_id=new_task.task_id
        )

    except Exception:
        logger.exception(
            "Task queue submission failed | task_id=%s",
            new_task.task_id
        )

        try:
            new_task.status = "failed"
            db.commit()

        except SQLAlchemyError:
            db.rollback()
            logger.exception(
                "Could not update task status after queue failure | task_id=%s",
                new_task.task_id
            )

        log_event(
            level="ERROR",
            event="TASK_QUEUE_FAILED",
            message="Task could not be added to execution queue",
            task_id=new_task.task_id
        )

        raise HTTPException(
            status_code=503,
            detail="Task could not be added to the execution queue."
        )

    return new_task


# Get all tasks, optionally filtered by status
@router.get("/", response_model=list[TaskResponse])
def get_all_tasks(
    status: str | None = None,
    db: Session = Depends(get_db)
):
    try:
        query = db.query(TaskModel)

        if status:
            query = query.filter(TaskModel.status == status)

        return query.order_by(TaskModel.id.desc()).all()

    except SQLAlchemyError:
        logger.exception("Database error while retrieving tasks")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve tasks right now."
        )


# Get dashboard statistics
@router.get("/stats")
def get_task_stats(db: Session = Depends(get_db)):
    try:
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

        return {
            "total_tasks": total_tasks,
            "pending_tasks": pending_tasks,
            "running_tasks": running_tasks,
            "completed_tasks": completed_tasks,
            "failed_tasks": failed_tasks,
            "retrying_tasks": retrying_tasks
        }

    except SQLAlchemyError:
        logger.exception("Database error while retrieving task statistics")

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve task statistics right now."
        )


# Get one task by ID
@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: str,
    db: Session = Depends(get_db)
):
    try:
        task = db.query(TaskModel).filter(
            TaskModel.task_id == task_id
        ).first()

        if task is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        return task

    except HTTPException:
        raise

    except SQLAlchemyError:
        logger.exception(
            "Database error while retrieving task | task_id=%s",
            task_id
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve this task right now."
        )
