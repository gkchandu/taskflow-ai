
import sys
from pathlib import Path

# Add project root to Python import path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "Running"


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_readiness_endpoint():
    response = client.get("/health/ready")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "ready"
    assert data["services"]["database"] == "healthy"
    assert data["services"]["redis"] == "healthy"


def test_task_stats_endpoint():
    response = client.get("/tasks/stats")

    assert response.status_code == 200

    data = response.json()

    assert "total_tasks" in data
    assert "pending_tasks" in data
    assert "completed_tasks" in data
    assert "failed_tasks" in data


def test_invalid_endpoint():
    response = client.get("/invalid-endpoint")

    assert response.status_code == 404


def test_missing_task():
    response = client.get(
        "/tasks/00000000-0000-0000-0000-000000000000"
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Task not found"
