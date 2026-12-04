
from backend.app.core.queue import task_queue

print("Queue name:", task_queue.name)
print("Jobs waiting:", len(task_queue))

print("RQ queue created successfully!")
