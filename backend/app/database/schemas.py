from pydantic import BaseModel, EmailStr
from typing import Optional


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    risk_level: str
    explanation: str
    heatmap_url: str
    quantum_confidence: float
    agreement_score: float


class HistoryItem(BaseModel):
    user_email: str
    model_type: str
    prediction: str
    confidence: float
    created_at: Optional[str] = None
