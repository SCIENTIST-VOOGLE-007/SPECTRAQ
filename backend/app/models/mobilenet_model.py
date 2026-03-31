import torch.nn as nn
from torchvision.models import mobilenet_v2, MobileNet_V2_Weights

from app.utils.config import settings


class MobileNetClassifier(nn.Module):
    def __init__(self, num_classes: int = 7):
        super().__init__()
        weights = MobileNet_V2_Weights.DEFAULT if settings.mobilenet_pretrained else None
        base = mobilenet_v2(weights=weights)
        self.features = base.features
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.head = nn.Sequential(
            nn.Flatten(),
            nn.Linear(1280, 256),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        x = self.features(x)
        x = self.pool(x)
        return self.head(x)


def get_mobilenet_backbone():
    weights = MobileNet_V2_Weights.DEFAULT if settings.mobilenet_pretrained else None
    base = mobilenet_v2(weights=weights)
    return nn.Sequential(base.features, nn.AdaptiveAvgPool2d(1), nn.Flatten())
