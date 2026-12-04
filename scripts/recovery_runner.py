import sys
import time
from pathlib import Path

# Add project root to Python import path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.services.recovery_service import recover_stale_tasks


CHECK_INTERVAL = 10


if __name__ == "__main__":
    print("Starting task recovery service...")

    try:
        while True:
            recovered = recover_stale_tasks()

            if recovered:
                print(f"Recovered {recovered} stale task(s).")
            else:
                print("No stale tasks found.")

            time.sleep(CHECK_INTERVAL)

    except KeyboardInterrupt:
        print("\nRecovery service stopped.")