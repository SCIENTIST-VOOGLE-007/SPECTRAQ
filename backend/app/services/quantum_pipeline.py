import numpy as np
import torch

from app.models.hybrid_qnn import HybridQNN
from app.models.mobilenet_model import get_mobilenet_backbone
from app.utils.config import settings
from app.services.label_mapping import normalize_skin_code

from functools import lru_cache


@lru_cache(maxsize=1)
def get_backbone():
    # Lazy-load to avoid torchvision downloads at startup.
    return get_mobilenet_backbone().eval()


@lru_cache(maxsize=1)
def get_quantum_model():
    return HybridQNN(n_classes=len(settings.class_names))


def run_quantum_inference(image_tensor: torch.Tensor) -> tuple[str, float, np.ndarray]:
    with torch.no_grad():
        features = get_backbone()(image_tensor).cpu().numpy().flatten()
    probs, q_conf = get_quantum_model().predict(features)
    pred_idx = int(np.argmax(probs))
    pred_code = settings.class_names[pred_idx]
    pred_code = normalize_skin_code(pred_code)
    return pred_code, float(q_conf), probs
