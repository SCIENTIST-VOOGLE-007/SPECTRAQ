from datetime import datetime, timezone
from fastapi import APIRouter

from app.database.mongo import get_collection

router = APIRouter(tags=["history"])


@router.get("/history")
async def get_history():
    col = get_collection("history")
    docs = []
    async for d in col.find().sort("created_at", -1).limit(100):
        d["_id"] = str(d["_id"])
        docs.append(d)
    return docs


@router.post("/history/log")
async def log_history(payload: dict):
    col = get_collection("history")
    payload["created_at"] = datetime.now(timezone.utc).isoformat()
    await col.insert_one(payload)
    return {"status": "ok"}
