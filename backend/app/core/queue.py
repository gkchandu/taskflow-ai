
from rq import Queue
from backend.app.core.redis_connection import redis_connection

# Create a task queue named "task_queue"
task_queue = Queue(
    name="task_queue",
    connection=redis_connection
)
