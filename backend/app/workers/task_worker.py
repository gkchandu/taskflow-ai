
from backend.app.core.database import SessionLocal
from backend.app.core.system_logger import log_event
from backend.app.core.logger import logger
from backend.app.models.task import Task as TaskModel

import time
import socket
import os
from datetime import datetime


def execute_task(task_id: str, description: str):
    db = SessionLocal()

    worker_name = os.getenv(
        "WORKER_NAME",
        socket.gethostname()
    )

    start_time = time.time()

    try:
        task = db.query(TaskModel).filter(
            TaskModel.task_id == task_id
        ).first()

        if task is None:
            raise ValueError(f"Task {task_id} not found")

        # Record execution start
        task.status = "running"
        task.worker_name = worker_name
        task.progress = 0
        task.started_at = datetime.now().isoformat()
        task.completed_at = None
        task.last_heartbeat = datetime.now().isoformat()

        db.commit()

        log_event(
            level="INFO",
            event="TASK_STARTED",
            message="Worker started task execution",
            task_id=task_id,
            worker_name=worker_name
        )

        logger.info(
    "Task execution started | task_id=%s | worker=%s",
    task_id,
    worker_name
)

        print("\n------------------------------")
        print("Worker received a task!")
        print("Worker name:", worker_name)
        print("Task ID:", task_id)
        print("Task description:", description)
        print("Execution started...")

        # Simulate task execution
        for i in range(1, 11):

            time.sleep(1)

            task.progress = i * 10
            task.last_heartbeat = datetime.now().isoformat()
            db.commit()

            print(f"Processing: {task.progress}%")

        # Calculate execution duration
        end_time = time.time()

        task.status = "completed"
        task.progress = 100
        task.completed_at = datetime.now().isoformat()
        task.execution_time = round(
            end_time - start_time, 2
        )

        # Clear previous failure information
        task.error_message = None

        db.commit()

        log_event(
            level="INFO",
            event="TASK_COMPLETED",
            message=(
                f"Task completed successfully in "
                f"{task.execution_time} seconds"
            ),
            task_id=task_id,
            worker_name=worker_name
        )

        logger.info(
    "Task completed | task_id=%s | worker=%s | execution_time=%s seconds",
    task_id,
    worker_name,
    task.execution_time
)

        print("Task completed successfully!")
        print("Worker:", worker_name)
        print("Execution time:", task.execution_time, "seconds")
        print("------------------------------\n")

        return {
            "task_id": task_id,
            "status": "completed",
            "worker_name": worker_name,
            "progress": task.progress,
            "execution_time": task.execution_time
        }

    except Exception as error:
        db.rollback()

        task = db.query(TaskModel).filter(
            TaskModel.task_id == task_id
        ).first()

        if task is not None:

            # Record the failure
            task.retry_count += 1
            task.error_message = str(error)

            if task.retry_count <= task.max_retries:
                task.status = "retrying"
            else:
                task.status = "failed"

            db.commit()

            log_event(
                level="ERROR",
                event=(
                    "TASK_RETRYING"
                    if task.status == "retrying"
                    else "TASK_FAILED"
                ),
                message=(
                    f"Task execution failed: {str(error)}. "
                    f"Retry {task.retry_count}/{task.max_retries}. "
                    f"Current status: {task.status}"
                ),
                task_id=task_id,
                worker_name=worker_name
            )

            logger.exception(
    "Task execution failed | task_id=%s | worker=%s | status=%s",
    task_id,
    worker_name,
    task.status
)

            print("\n------------------------------")
            print("Task execution failed!")
            print("Task ID:", task_id)
            print("Worker:", worker_name)
            print("Error:", str(error))
            print("Retry count:", task.retry_count)
            print("Maximum retries:", task.max_retries)
            print("Task status:", task.status)
            print("------------------------------\n")

        raise

    finally:
        db.close()
