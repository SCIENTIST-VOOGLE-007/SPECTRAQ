from fastapi import APIRouter, UploadFile, File
import numpy as np

from app.services.preprocessing import preprocess_image_path
from app.services.quantum_pipeline import run_quantum_inference
from app.services.explainability import generate_explanation
from app.services.risk_analysis import risk_level_from_prediction
from app.services.label_mapping import skin_code_to_name
from app.services.gradcam import generate_gradcam
from app.services.comparison_engine import shannon_entropy
from app.routes.classical import get_classical_model
from app.utils.config import settings
from app.database.mongo import get_collection
from datetime import datetime, timezone

router = APIRouter(prefix="/predict", tags=["quantum"])


@router.post("/quantum")
async def predict_quantum(file: UploadFile = File(...)):
    uploads = settings.base_dir / "tmp_uploads"
    uploads.mkdir(parents=True, exist_ok=True)
    fp = uploads / file.filename
    fp.write_bytes(await file.read())
    x = preprocess_image_path(fp)

    pred_code, q_conf, probs = run_quantum_inference(x)
    pred_name = skin_code_to_name(pred_code)
    pred_conf = float(max(probs))
    risk = risk_level_from_prediction(pred_code, pred_conf)

    # Generate Grad-CAM using the classical backbone for visual explainability
    import numpy as np
    pred_idx = int(np.argmax(probs))
    heatmap_path = uploads / f"{fp.stem}_q_heatmap.jpg"
    try:
        generate_gradcam(get_classical_model(), x, pred_idx, fp, heatmap_path)
        heatmap_url = f"/tmp_uploads/{fp.stem}_q_heatmap.jpg"
    except Exception:
        heatmap_url = ""

    explanation = generate_explanation(
        pred_name,
        pred_conf,
        risk_level=risk,
        model_type="quantum",
        quantum_confidence=q_conf,
    )

    result = {
        "prediction": pred_name,
        "confidence": pred_conf,
        "risk_level": risk,
        "explanation": explanation,
        "heatmap_url": heatmap_url,
        "quantum_confidence": q_conf,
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
            "model_type": "quantum",
            "prediction": pred_name,
            "confidence": pred_conf,
            "risk_level": risk,
            "quantum_confidence": q_conf,
            "filename": file.filename,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    except Exception:
        pass

    return result
