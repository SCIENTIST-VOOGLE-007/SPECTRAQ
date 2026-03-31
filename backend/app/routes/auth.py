from fastapi import APIRouter, HTTPException
from app.database.mongo import get_collection
from app.database.schemas import UserCreate, UserLogin
from app.utils.helpers import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup")
async def signup(payload: UserCreate):
    if len(payload.password) < 6:
        raise HTTPException(status_code=422, detail="Password must be at least 6 characters")
    users = get_collection("users")
    existing = await users.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    doc = {
        "name": payload.name,
        "email": payload.email,
        "password": hash_password(payload.password),
    }
    await users.insert_one(doc)
    return {"message": "Account created successfully"}


@router.post("/login")
async def login(payload: UserLogin):
    users = get_collection("users")
    user = await users.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(payload.email)
    return {"access_token": token, "token_type": "bearer", "name": user.get("name", "")}
