from fastapi import APIRouter

from app.services.dataset_cleaning import run_cleaning_pipeline
from app.services.dataset_loader import dataset_summary

router = APIRouter(tags=["dataset"])


@router.post("/dataset/clean")
async def clean_dataset():
    return run_cleaning_pipeline()


@router.get("/dataset-summary")
async def get_dataset_summary():
    return dataset_summary()
