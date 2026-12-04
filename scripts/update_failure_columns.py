
import sqlite3

connection = sqlite3.connect("tasks.db")
cursor = connection.cursor()

cursor.execute("PRAGMA table_info(tasks)")
existing_columns = [
    column[1] for column in cursor.fetchall()
]

new_columns = {
    "retry_count": "INTEGER NOT NULL DEFAULT 0",
    "max_retries": "INTEGER NOT NULL DEFAULT 3",
    "error_message": "VARCHAR"
}

for column_name, column_type in new_columns.items():

    if column_name not in existing_columns:
        cursor.execute(
            f"ALTER TABLE tasks ADD COLUMN "
            f"{column_name} {column_type}"
        )
        print(f"Added column: {column_name}")
    else:
        print(f"Already exists: {column_name}")

connection.commit()
connection.close()

print("\nDatabase migration completed!")
