
from sqlalchemy import Column, Integer, String, Text
from backend.app.core.database import Base


class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(Integer, primary_key=True, index=True)

    timestamp = Column(
        String,
        nullable=False,
        index=True
    )

    level = Column(
        String,
        nullable=False,
        index=True
    )

    event = Column(
        String,
        nullable=False
    )

    message = Column(
        Text,
        nullable=False
    )

    task_id = Column(
        String,
        nullable=True,
        index=True
    )

    worker_name = Column(
        String,
        nullable=True
    )
