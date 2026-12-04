
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class TaskCreate(BaseModel):
    description: str = Field(
        min_length=5,
        max_length=1000
    )

    priority: Literal["low", "normal", "high"] = "normal"


class TaskResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    task_id: str
    description: str
    priority: str
    status: str
    created_at: str

    # AI-generated information
    task_type: str | None = None
    worker_type: str | None = None
    scheduling_reason: str | None = None

    # Execution monitoring
    worker_name: str | None = None
    progress: int = 0
    started_at: str | None = None
    completed_at: str | None = None
    execution_time: float | None = None
    last_heartbeat: str | None = None
