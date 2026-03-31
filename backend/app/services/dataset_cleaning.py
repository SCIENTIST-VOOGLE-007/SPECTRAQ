from pathlib import Path
import numpy as np
import pandas as pd
import cv2
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from imblearn.over_sampling import SMOTE

from app.utils.config import settings

LABEL_MAP = {"akiec": 0, "bcc": 1, "bkl": 2, "df": 3, "mel": 4, "nv": 5, "vasc": 6}


def _augment_image(img: np.ndarray) -> list[np.ndarray]:
    h, w = img.shape[:2]
    center = (w // 2, h // 2)
    rot_mat = cv2.getRotationMatrix2D(center, 15, 1.0)
    rot = cv2.warpAffine(img, rot_mat, (w, h))
    flip = cv2.flip(img, 1)
    bright = cv2.convertScaleAbs(img, alpha=1.1, beta=12)
    zoom = cv2.resize(img, (int(w * 1.1), int(h * 1.1)))
    zoom = cv2.resize(zoom[:h, :w], (w, h))
    return [rot, flip, bright, zoom]


def run_cleaning_pipeline() -> dict:
    dataset_dir = settings.dataset_dir
    out_dir = settings.processed_dir
    img_out = out_dir / "images"
    img_out.mkdir(parents=True, exist_ok=True)

    meta_path = dataset_dir / "HAM10000_metadata.csv"
    part1 = dataset_dir / "HAM10000_images_part_1"
    part2 = dataset_dir / "HAM10000_images_part_2"
    df = pd.read_csv(meta_path).drop_duplicates(subset=["image_id"])
    df["age"] = df["age"].fillna(df["age"].median())
    df["sex"] = df["sex"].fillna("unknown")
    df["localization"] = df["localization"].fillna("unknown")
    df = df[df["dx"].isin(LABEL_MAP)]

    sex_ohe = pd.get_dummies(df["sex"], prefix="sex")
    loc_encoder = LabelEncoder()
    df["localization_encoded"] = loc_encoder.fit_transform(df["localization"])
    df = pd.concat([df, sex_ohe], axis=1)
    df["label"] = df["dx"].map(LABEL_MAP)

    records = []
    for _, row in df.iterrows():
        image_id = row["image_id"]
        src = part1 / f"{image_id}.jpg"
        if not src.exists():
            src = part2 / f"{image_id}.jpg"
        if not src.exists():
            continue
        img = cv2.imread(str(src))
        if img is None:
            continue
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        img = cv2.resize(img, (224, 224), interpolation=cv2.INTER_AREA)
        out_path = img_out / f"{image_id}.jpg"
        cv2.imwrite(str(out_path), cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        records.append({**row.to_dict(), "image_path": str(out_path)})
        if row["dx"] in {"akiec", "df", "vasc"}:
            for idx, aug in enumerate(_augment_image(img)):
                aug_path = img_out / f"{image_id}_aug{idx}.jpg"
                cv2.imwrite(str(aug_path), cv2.cvtColor(aug, cv2.COLOR_RGB2BGR))
                r = {**row.to_dict(), "image_path": str(aug_path), "image_id": f"{image_id}_aug{idx}"}
                records.append(r)

    clean = pd.DataFrame(records)
    meta_cols = ["age", "localization_encoded", *[c for c in clean.columns if c.startswith("sex_")]]
    x_meta = clean[meta_cols].fillna(0).astype(float)
    y = clean["label"].astype(int)
    try:
        smote = SMOTE(random_state=42)
        x_res, y_res = smote.fit_resample(x_meta, y)
        synth = pd.DataFrame(x_res, columns=meta_cols)
        synth["label"] = y_res
    except Exception:
        synth = clean[meta_cols + ["label"]].copy()

    train_df, temp_df = train_test_split(clean, test_size=0.3, stratify=clean["label"], random_state=42)
    val_df, test_df = train_test_split(temp_df, test_size=0.5, stratify=temp_df["label"], random_state=42)
    train_df["split"], val_df["split"], test_df["split"] = "train", "val", "test"
    all_df = pd.concat([train_df, val_df, test_df], ignore_index=True)

    out_dir.mkdir(parents=True, exist_ok=True)
    all_df.to_csv(out_dir / "metadata_processed.csv", index=False)
    all_df[["image_id", "label", "split"]].to_csv(out_dir / "labels.csv", index=False)
    synth.to_csv(out_dir / "metadata_smote.csv", index=False)
    return {"samples": len(all_df), "classes": int(all_df["label"].nunique())}
