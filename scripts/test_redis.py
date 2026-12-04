
from backend.app.core.redis_connection import check_redis_connection

if check_redis_connection():
    print("Successfully connected to Redis!")
else:
    print("Redis connection failed!")
