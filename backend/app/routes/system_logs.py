
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.models.system_log import SystemLog


router = APIRouter(
    prefix="/system-logs",
    tags=["System Logs"]
)


@router.get("/")
def get_system_logs(
    level: str = None,
    event: str = None,
    task_id: str = None,
    search: str = None,
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db)
):
    query = db.query(SystemLog)

    # Filter by log level
    if level:
        query = query.filter(
            SystemLog.level == level.upper()
        )

    # Filter by event type
    if event:
        query = query.filter(
            SystemLog.event == event.upper()
        )

    # Filter by task ID
    if task_id:
        query = query.filter(
            SystemLog.task_id == task_id
        )

    # Search inside log messages and event names
    if search:
        search_term = f"%{search}%"

        query = query.filter(
            (SystemLog.message.ilike(search_term)) |
            (SystemLog.event.ilike(search_term)) |
            (SystemLog.task_id.ilike(search_term))
        )

    # Latest logs first
    logs = query.order_by(
        SystemLog.id.desc()
    ).limit(limit).all()

    return {
        "total": len(logs),
        "logs": [
            {
                "id": log.id,
                "timestamp": log.timestamp,
                "level": log.level,
                "event": log.event,
                "message": log.message,
                "task_id": log.task_id,
                "worker_name": log.worker_name
            }
            for log in logs
        ]
    }


@router.get("/stats")
def get_system_log_stats(db: Session = Depends(get_db)):

    total_logs = db.query(SystemLog).count()

    info_logs = db.query(SystemLog).filter(
        SystemLog.level == "INFO"
    ).count()

    warning_logs = db.query(SystemLog).filter(
        SystemLog.level == "WARNING"
    ).count()

    error_logs = db.query(SystemLog).filter(
        SystemLog.level == "ERROR"
    ).count()

    return {
        "total_logs": total_logs,
        "info_logs": info_logs,
        "warning_logs": warning_logs,
        "error_logs": error_logs
    }
