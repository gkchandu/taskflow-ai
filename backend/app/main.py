
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Request
from fastapi.responses import JSONResponse
from sqlalchemy import text

from backend.app.api.tasks import router as task_router
from backend.app.core.config import settings
from backend.app.core.database import engine, Base
from backend.app.models.task import Task
from backend.app.models.system_log import SystemLog
from backend.app.routes import workers
from backend.app.routes import monitoring
from backend.app.routes import system_logs
from backend.app.core.logger import logger
from backend.app.core.redis_connection import check_redis_connection

# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "An AI-powered distributed task orchestration platform "
        "that analyzes, schedules, distributes, and monitors tasks "
        "across multiple workers."
    ),
    version="1.0.0",
    debug=settings.DEBUG
)

# Global handler for unexpected application errors
@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
    "Unexpected error on %s %s",
    request.method,
    request.url.path
)
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred. Please try again later."
        }
    )

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys([
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ])),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    logger.info("Home endpoint accessed")

    return {
        "message": f"Welcome to {settings.APP_NAME}!",
        "status": "Running",
        "environment": settings.ENVIRONMENT
    }

@app.get("/health")
def health_check():
    logger.info("Health check endpoint accessed")

    return {
        "status": "healthy",
        "message": "Backend is working properly"
    }


@app.get("/health/ready")
def readiness_check():
    services = {
        "database": "unavailable",
        "redis": "unavailable"
    }

    # Check database
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        services["database"] = "healthy"

    except Exception:
        logger.exception("Database readiness check failed")

    # Check Redis
    try:
        if check_redis_connection():
            services["redis"] = "healthy"

    except Exception:
        logger.exception("Redis readiness check failed")

    all_healthy = all(
        status == "healthy"
        for status in services.values()
    )

    if not all_healthy:
        return JSONResponse(
            status_code=503,
            content={
                "status": "not_ready",
                "services": services
            }
        )

    return {
        "status": "ready",
        "services": services
    }

    return {
        "status": "healthy",
        "message": "Backend is working properly"
    }

# Register API routes
app.include_router(task_router)
app.include_router(workers.router)
app.include_router(monitoring.router)
app.include_router(system_logs.router)
