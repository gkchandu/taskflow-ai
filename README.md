
# TaskFlow AI – Distributed Task Orchestration System

An AI-powered distributed task orchestration platform that intelligently analyzes, schedules, executes, and monitors background tasks across multiple workers.

TaskFlow AI combines generative AI with distributed task processing to help manage asynchronous workloads through an interactive monitoring dashboard.

## Overview

TaskFlow AI accepts task descriptions, uses Google Gemini to analyze and classify tasks, and routes them to an appropriate background worker through a Redis-backed queue.

The platform supports concurrent task execution, worker monitoring, retry handling, stale-task recovery, execution analytics, and centralized system logs.

## Key Features

- **AI-Powered Task Analysis:** Uses Google Gemini to interpret task descriptions and identify task types and suitable worker types.
- **Intelligent Task Scheduling:** Assigns priorities and scheduling decisions based on AI analysis.
- **Distributed Task Execution:** Uses Redis and RQ to distribute background jobs across multiple workers.
- **Worker Monitoring:** Tracks worker activity, task assignments, progress, and heartbeat information.
- **Failure Handling:** Supports retries when task execution fails.
- **Automatic Task Recovery:** Detects stale tasks using worker heartbeat information and reassigns eligible tasks.
- **Execution Analytics:** Tracks task status, execution time, and system activity.
- **System Logging:** Records task lifecycle events and operational information.
- **Interactive Dashboard:** Provides task monitoring, worker status, analytics, and system health information.
- **Light and Dark Themes:** Includes theme switching in the frontend.

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI Backend]
    C --> D[Gemini AI Task Analysis]
    D --> C
    C --> E[(SQLite Database)]
    C --> F[Redis Queue]
    F --> G[RQ Worker 1]
    F --> H[RQ Worker 2]
    G --> E
    H --> E
    G --> I[Task Execution]
    H --> I
    J[Recovery Service] --> E
    J --> F
    C --> K[Monitoring and System Logs]
    K --> B
```

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini, LangGraph |
| Task Queue | Redis, RQ |
| Database | SQLite, SQLAlchemy |
| Testing | Pytest |
| Code Quality | ESLint |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
taskflow-ai/
│
├── backend/
│   └── app/
│       ├── agents/
│       ├── api/
│       ├── core/
│       ├── models/
│       ├── routes/
│       ├── schemas/
│       ├── services/
│       └── workers/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── assets/
│
├── scripts/
│   ├── recovery_runner.py
│   └── ...
│
├── tests/
│   └── test_health.py
│
├── docker-compose.yml
├── requirements.txt
├── run.py
├── pytest.ini
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

Install the following:

- Python 3.14 or a compatible Python version
- Node.js and npm
- Docker Desktop
- Git
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/gkchandu/taskflow-ai.git
cd taskflow-ai
```

### 2. Set up the Python environment

```bash
python -m venv venv
```

Activate it on Windows:

```cmd
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Configure your Gemini API key:

```env
ENVIRONMENT=development
PORT=8000
GEMINI_API_KEY=your_gemini_api_key
DATABASE_URL=sqlite:///./tasks.db
REDIS_URL=redis://localhost:6379/0
FRONTEND_URL=http://localhost:5173
```

Never commit your actual `.env` file or API keys.

### 4. Start Redis

From the project root:

```bash
docker compose up -d
```

This starts Redis using Docker Compose.

### 5. Start the backend

```bash
python run.py
```

Backend:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 6. Start the background workers

Open separate terminals from the project root.

Worker 1:

```cmd
venv\Scripts\activate
set WORKER_NAME=worker-1
rq worker --worker-class rq.worker.SimpleWorker task_queue
```

Worker 2:

```cmd
venv\Scripts\activate
set WORKER_NAME=worker-2
rq worker --worker-class rq.worker.SimpleWorker task_queue
```

### 7. Start the recovery service

Open another terminal from the project root:

```cmd
venv\Scripts\activate
python scripts\recovery_runner.py
```

The recovery service periodically checks for stale tasks and attempts to reassign eligible tasks.

### 8. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

## Testing

Run backend tests from the project root:

```bash
pytest
```

Run frontend linting:

```bash
cd frontend
npm run lint
```

Create a production frontend build:

```bash
npm run build
```

The backend test suite has passed all 6 tests, and the frontend lint and production build checks have been completed successfully.

## Application Modules

| Module | Purpose |
|---|---|
| Dashboard | Overview of task execution and system statistics |
| Task Management | Create, search, filter, and monitor tasks |
| Worker Monitoring | Observe worker status and activity |
| Analytics | View task execution analytics |
| System Monitoring | Monitor system health and worker information |
| System Logs | Review system events and operational logs |
| Settings | Configure available application preferences |

## Future Improvements

- Cloud deployment of the complete distributed system
- PostgreSQL integration for production database management
- Authentication and role-based access control
- Advanced scheduling strategies
- Expanded automated testing and observability
- Support for additional worker types and task execution strategies

## Author

**G K CHANDRAKALA**

GitHub: https://github.com/gkchandu

---

*TaskFlow AI – Making distributed task execution intelligent, observable, and reliable.*
