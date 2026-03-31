import io
import numpy as np
from fastapi import APIRouter, UploadFile, File

from app.routes.classical import predict_classical
from app.routes.quantum import predict_quantum
from app.services.comparison_engine import full_comparison_metrics

router = APIRouter(tags=["comparison"])


def _clone_upload(raw: bytes, filename: str, content_type: str) -> UploadFile:
    return UploadFile(
        filename=filename,
        file=io.BytesIO(raw),
        headers={"content-type": content_type or "image/jpeg"},
    )


@router.post("/comparison")
async def compare_models(file: UploadFile = File(...)):
    raw = await file.read()
    ct  = file.content_type or "image/jpeg"

    classical = await predict_classical(_clone_upload(raw, file.filename, ct))
    quantum   = await predict_quantum(_clone_upload(raw, file.filename, ct))

    c = np.array(classical["probs"], dtype=float)
    q = np.array(quantum["probs"],   dtype=float)
    class_names = classical.get("class_names", [])

    metrics = full_comparison_metrics(
        c, q,
        classical_conf=classical["confidence"],
        quantum_conf=quantum["quantum_confidence"],
        class_names=class_names,
    )

    return {
        "classical":   classical,
        "quantum":     quantum,
        "metrics":     metrics,
        "class_names": class_names,
    }
