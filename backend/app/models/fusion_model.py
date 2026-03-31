import torch
import torch.nn as nn

from app.models.mobilenet_model import get_mobilenet_backbone
from app.models.metadata_encoder import MetadataEncoder


class HybridFusionModel(nn.Module):
    def __init__(self, metadata_features: int = 16, num_classes: int = 7):
        super().__init__()
        self.image_encoder = get_mobilenet_backbone()
        self.meta_encoder = MetadataEncoder(in_features=metadata_features, out_features=64)
        self.compressor = nn.Sequential(
            nn.Linear(1280 + 64, 256),
            nn.ReLU(),
            nn.Linear(256, 128),
            nn.ReLU(),
        )
        self.classifier = nn.Linear(128, num_classes)

    def forward(self, image_x: torch.Tensor, meta_x: torch.Tensor):
        img = self.image_encoder(image_x)
        meta = self.meta_encoder(meta_x)
        fused = torch.cat([img, meta], dim=1)
        bottleneck = self.compressor(fused)
        return self.classifier(bottleneck), bottleneck
