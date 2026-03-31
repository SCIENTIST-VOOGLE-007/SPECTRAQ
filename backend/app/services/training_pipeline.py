from pathlib import Path
import torch
import pandas as pd

from app.models.mobilenet_model import MobileNetClassifier
from app.services.preprocessing import preprocess_image_path
from app.utils.config import settings


def train_one_epoch_stub() -> dict:
    meta = pd.read_csv(settings.processed_dir / "metadata_processed.csv")
    model = MobileNetClassifier(num_classes=len(settings.class_names))
    model.train()
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)
    criterion = torch.nn.CrossEntropyLoss()
    total_loss = 0.0
    for _, row in meta.head(16).iterrows():
        x = preprocess_image_path(Path(row["image_path"]))
        y = torch.tensor([int(row["label"])], dtype=torch.long)
        logits = model(x)
        loss = criterion(logits, y)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        total_loss += float(loss.item())
    settings.trained_model_dir.mkdir(parents=True, exist_ok=True)
    torch.save(model.state_dict(), settings.trained_model_dir / "mobilenet_baseline.pt")
    return {"trained_samples": int(min(16, len(meta))), "loss": total_loss}
