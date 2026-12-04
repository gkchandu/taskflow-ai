
from datetime import datetime, timezone

from backend.app.core.database import SessionLocal
from backend.app.models.system_log import SystemLog


def log_event(
    level: str,
    event: str,
    message: str,
    task_id: str = None,
    worker_name: str = None
):
    db = SessionLocal()

    try:
        new_log = SystemLog(
            timestamp=datetime.now(timezone.utc).isoformat(),
            level=level.upper(),
            event=event,
            message=message,
            task_id=task_id,
            worker_name=worker_name
        )

        db.add(new_log)
        db.commit()

    except Exception as error:
        db.rollback()
        print("System logging failed:", str(error))

    finally:
        db.close()
