
from sqlalchemy import inspect, text
from backend.app.core.database import engine

# Check which columns already exist
inspector = inspect(engine)
existing_columns = {
    column["name"]
    for column in inspector.get_columns("tasks")
}

# New columns to add
new_columns = {
    "progress": "INTEGER DEFAULT 0",
    "started_at": "VARCHAR",
    "completed_at": "VARCHAR",
    "execution_time": "FLOAT"
}

# Add only missing columns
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

print("Database update completed!")
