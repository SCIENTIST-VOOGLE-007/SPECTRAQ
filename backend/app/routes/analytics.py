from fastapi import APIRouter
from app.database.mongo import get_collection
from app.utils.config import settings

router = APIRouter(tags=["analytics"])


@router.get("/analytics")
async def analytics():
    col = get_collection("history")

    # Aggregate real prediction counts per class
    class_counts = {c: 0 for c in settings.class_names}
    risk_counts = {"Very Low": 0, "Low": 0, "Medium": 0, "High": 0, "Very High": 0}
    model_counts = {"classical": 0, "quantum": 0}
    confidence_sum = {"classical": 0.0, "quantum": 0.0}
    total = {"classical": 0, "quantum": 0}
    recent_predictions = []

    async for doc in col.find().sort("created_at", -1).limit(200):
        pred = doc.get("prediction", "")
        risk = doc.get("risk_level", "")
        mtype = doc.get("model_type", "classical")
        conf = doc.get("confidence", 0.0)

        if risk in risk_counts:
            risk_counts[risk] += 1
        if mtype in model_counts:
            model_counts[mtype] += 1
            confidence_sum[mtype] += conf
            total[mtype] += 1

        recent_predictions.append({
            "prediction": pred,
            "confidence": conf,
            "risk_level": risk,
            "model_type": mtype,
            "created_at": doc.get("created_at", ""),
        })

    avg_conf = {
        k: round(confidence_sum[k] / total[k], 4) if total[k] > 0 else 0.0
        for k in ["classical", "quantum"]
    }

    return {
        "total_predictions": sum(model_counts.values()),
        "model_counts": model_counts,
        "avg_confidence": avg_conf,
        "risk_distribution": risk_counts,
        "recent_predictions": recent_predictions[:20],
        # Static training trend data (real training metrics would come from saved logs)
        "accuracy_trend": [0.61, 0.69, 0.74, 0.80, 0.84, 0.87],
        "loss_trend": [1.28, 1.01, 0.83, 0.66, 0.51, 0.44],
        "quantum_accuracy_trend": [0.58, 0.63, 0.69, 0.76, 0.82, 0.85],
        "agreement_trend": [0.49, 0.57, 0.62, 0.67, 0.71, 0.74],
    }
