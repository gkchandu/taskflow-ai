
from sqlalchemy import Column, Integer, String, Float
from backend.app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)

    task_id = Column(
        String, unique=True, index=True, nullable=False
    )

    description = Column(String, nullable=False)
    priority = Column(String, default="normal")
    status = Column(String, default="pending")

    worker_name = Column(String, nullable=True)
    progress = Column(Integer, default=0)

    started_at = Column(String, nullable=True)
    last_heartbeat = Column(String, nullable=True)
    completed_at = Column(String, nullable=True)
    execution_time = Column(Float, nullable=True)
    created_at = Column(String, nullable=False)

    # AI-generated information
    task_type = Column(String, nullable=True)
    worker_type = Column(String, nullable=True)
    scheduling_reason = Column(String, nullable=True)

    # Failure handling and retry information
    retry_count = Column(Integer, default=0, nullable=False)
    max_retries = Column(Integer, default=3, nullable=False)
    error_message = Column(String, nullable=True)
