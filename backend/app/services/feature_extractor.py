import torch
from app.models.mobilenet_model import get_mobilenet_backbone


def extract_image_features(image_tensor: torch.Tensor) -> torch.Tensor:
    model = get_mobilenet_backbone()
    model.eval()
    with torch.no_grad():
        return model(image_tensor)
