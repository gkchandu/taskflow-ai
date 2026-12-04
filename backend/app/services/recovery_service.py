
from datetime import datetime, timedelta

from rq import Retry

from backend.app.core.database import SessionLocal
from backend.app.core.queue import task_queue
from backend.app.models.task import Task as TaskModel
from backend.app.workers.task_worker import execute_task


HEARTBEAT_TIMEOUT = 30


def recover_stale_tasks():

    db = SessionLocal()

    try:
        current_time = datetime.now()

        stale_limit = current_time - timedelta(
            seconds=HEARTBEAT_TIMEOUT
        )

        tasks = db.query(TaskModel).filter(
            TaskModel.status == "running"
        ).all()

        recovered_count = 0

        for task in tasks:

            if not task.last_heartbeat:
                continue

            heartbeat_time = datetime.fromisoformat(
                task.last_heartbeat
            )

            if heartbeat_time >= stale_limit:
                continue

            # Refresh task information before recovery
            db.refresh(task)

            if task.status != "running":
                continue

            heartbeat_time = datetime.fromisoformat(
                task.last_heartbeat
            )

            if heartbeat_time >= stale_limit:
                continue

            if task.retry_count > task.max_retries:
                task.status = "failed"
                task.error_message = (
                    "Worker heartbeat expired. "
                    "Maximum retries reached."
                )
                db.commit()
                continue

            try:
                task.retry_count += 1
                task.status = "retrying"
                task.progress = 0
                task.error_message = (
                    "Worker heartbeat expired. "
                    "Task reassigned."
                )

                remaining_retries = max(
                    0,
                    task.max_retries - task.retry_count
                )

                db.commit()

                task_queue.enqueue(
                    execute_task,
                    task.task_id,
                    task.description,
                    job_id=(
                        f"{task.task_id}-recovery-"
                        f"{task.retry_count}"
                    ),
                    retry=Retry(
                        max=remaining_retries,
                        interval=5
                    )
                )

                recovered_count += 1

                print(
                    f"Recovered task: {task.task_id}"
                )

            except Exception as error:
                db.rollback()

                # Allow the monitor to reconsider this task
                task = db.query(TaskModel).filter(
                    TaskModel.task_id == task.task_id
                ).first()

                if task is not None:
                    task.status = "running"
                    task.error_message = (
                        f"Recovery enqueue failed: {error}"
                    )
                    db.commit()

                print(
                    f"Could not recover task: {error}"
                )

        return recovered_count

    finally:
        db.close()
