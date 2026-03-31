from motor.motor_asyncio import AsyncIOMotorClient
from app.utils.config import settings

client = AsyncIOMotorClient(settings.mongo_uri)
db = client[settings.mongo_db]


def get_collection(name: str):
    return db[name]
