from pathlib import Path
import pandas as pd
from app.utils.config import settings


def load_processed_metadata() -> pd.DataFrame:
    p = settings.processed_dir / "metadata_processed.csv"
    if not p.exists():
        raise FileNotFoundError("Processed metadata not found. Run cleaning first.")
    return pd.read_csv(p)


def dataset_summary() -> dict:
    df = load_processed_metadata()
    class_counts = df["dx"].value_counts().to_dict() if "dx" in df.columns else {}
    split_counts = df["split"].value_counts().to_dict() if "split" in df.columns else {}
    return {
        "total_samples": int(len(df)),
        "class_distribution": class_counts,
        "split_distribution": split_counts,
    }
