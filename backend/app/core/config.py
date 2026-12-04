
import os
from pathlib import Path

from dotenv import load_dotenv


# Locate the project root
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Load environment variables
load_dotenv(PROJECT_ROOT / ".env")


class Settings:
    APP_NAME = "AI-Powered Distributed Task Orchestration System"

    ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

    DEBUG = ENVIRONMENT == "development"

    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    )

    DATABASE_URL = os.getenv(
        "DATABASE_URL",
        "sqlite:///./tasks.db"
    )

    REDIS_URL = os.getenv(
    "REDIS_URL",
    "redis://localhost:6379/0"
    )

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

settings = Settings()
