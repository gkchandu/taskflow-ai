
import logging
import sys

from backend.app.core.config import settings


# Configure log level based on environment
LOG_LEVEL = (
    logging.DEBUG
    if settings.DEBUG
    else logging.INFO
)


# Configure application logging
logging.basicConfig(
    level=LOG_LEVEL,
    format=(
        "%(asctime)s | "
        "%(levelname)s | "
        "%(name)s | "
        "%(message)s"
    ),
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)


# Create application logger
logger = logging.getLogger("taskflow")
