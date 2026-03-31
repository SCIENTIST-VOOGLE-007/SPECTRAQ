from pathlib import Path
import numpy as np
import torch
from fastapi import APIRouter, UploadFile, File
from datetime import datetime, timezone
from app.services.comparison_engine import shannon_entropy, top_k_overlap

from app.models.mobilenet_model import MobileNetClassifier
from app.services.preprocessing import preprocess_image_path
from app.services.gradcam import generate_gradcam
from app.services.risk_analysis import risk_level_from_prediction
from app.services.explainability import generate_explanation
from app.services.label_mapping import normalize_skin_code, skin_code_to_name
from app.utils.config import settings
from app.database.mongo import get_collection
from functools import lru_cache

router = APIRouter(prefix="/predict", tags=["classical"])


@lru_cache(maxsize=1)
def get_classical_model():
    # Lazy-load to avoid downloading torchvision weights during server startup.
    return MobileNetClassifier(num_classes=len(settings.class_names)).eval()


@router.post("/classical")
async def predict_classical(file: UploadFile = File(...)):
    uploads = settings.base_dir / "tmp_uploads"
    uploads.mkdir(parents=True, exist_ok=True)
    fp = uploads / file.filename
    fp.write_bytes(await file.read())
    x = preprocess_image_path(fp)
    model = get_classical_model()
    with torch.no_grad():
        logits = model(x)
        probs = torch.softmax(logits, dim=1).cpu().numpy().flatten()
    idx = int(np.argmax(probs))
    pred_code = settings.class_names[idx]
    pred_code = normalize_skin_code(pred_code)
    pred = skin_code_to_name(pred_code)
    conf = float(probs[idx])
    heatmap_path = settings.base_dir / "tmp_uploads" / f"{fp.stem}_heatmap.jpg"
    generate_gradcam(model, x, idx, fp, heatmap_path)
    heatmap_url = f"/tmp_uploads/{fp.stem}_heatmap.jpg"
    risk = risk_level_from_prediction(pred_code, conf)
    explanation = generate_explanation(pred, conf, risk_level=risk, model_type="classical")

    result = {
        "prediction": pred,
        "confidence": conf,
        "risk_level": risk,
        "explanation": explanation,
        "heatmap_url": heatmap_url,
        "quantum_confidence": 0.0,
        "agreement_score": 0.0,
        "probs": probs.tolist(),
        "class_names": list(settings.class_names),
        # Evaluation metrics
        "entropy": round(float(shannon_entropy(probs)), 4),
        "margin": round(float(sorted(probs)[-1] - sorted(probs)[-2]), 4),
        "top3_classes": [
            {"class": settings.class_names[i], "prob": round(float(probs[i]), 4)}
            for i in np.argsort(probs)[-3:][::-1]
        ],
    }

    # Log to history
    try:
        col = get_collection("history")
        await col.insert_one({
            "model_type": "classical",
            "prediction": pred,
            "confidence": conf,
            "risk_level": risk,
            "filename": file.filename,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    except Exception:
        pass

    return result
