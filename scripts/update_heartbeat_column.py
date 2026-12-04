
import sqlite3

connection = sqlite3.connect("tasks.db")
cursor = connection.cursor()

cursor.execute("PRAGMA table_info(tasks)")

existing_columns = [
    column[1] for column in cursor.fetchall()
]

if "last_heartbeat" not in existing_columns:
    cursor.execute(
        "ALTER TABLE tasks ADD COLUMN last_heartbeat VARCHAR"
    )
    print("Added column: last_heartbeat")
else:
    print("Column already exists: last_heartbeat")

connection.commit()
connection.close()

print("Heartbeat database migration completed!")
