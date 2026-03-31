from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routes.auth import router as auth_router
from app.routes.classical import router as classical_router
from app.routes.quantum import router as quantum_router
from app.routes.comparison import router as comparison_router
from app.routes.analytics import router as analytics_router
from app.routes.dataset import router as dataset_router
from app.routes.history import router as history_router
from app.utils.config import settings

app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(classical_router)
app.include_router(quantum_router)
app.include_router(comparison_router)
app.include_router(analytics_router)
app.include_router(dataset_router)
app.include_router(history_router)

# Serve server-generated artifacts (e.g., placeholder Grad-CAM heatmaps).
tmp_uploads_dir = settings.base_dir / "tmp_uploads"
tmp_uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/tmp_uploads", StaticFiles(directory=str(tmp_uploads_dir)), name="tmp_uploads")


@app.get("/")
async def root():
    return {"message": "SPECTRAQ API online"}
