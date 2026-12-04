
from sqlalchemy import inspect, text

from backend.app.core.database import engine


inspector = inspect(engine)

existing_columns = {
    column["name"]
    for column in inspector.get_columns("tasks")
}

new_columns = {
    "task_type": "VARCHAR",
    "worker_type": "VARCHAR",
    "scheduling_reason": "VARCHAR"
}

with engine.begin() as connection:

    for column_name, column_type in new_columns.items():

        if column_name not in existing_columns:

            connection.execute(
                text(
                    f"ALTER TABLE tasks ADD COLUMN "
                    f"{column_name} {column_type}"
                )
            )

            print(f"Added column: {column_name}")

        else:
            print(f"Already exists: {column_name}")


print("\nAI database update completed!")
