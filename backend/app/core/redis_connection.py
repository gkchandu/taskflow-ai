
import redis

from backend.app.core.config import settings


# Connect Python to Redis using centralized configuration
redis_connection = redis.Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True
)


# Check Redis connection
def check_redis_connection():
    try:
        return redis_connection.ping()
    except redis.RedisError:
        return False
