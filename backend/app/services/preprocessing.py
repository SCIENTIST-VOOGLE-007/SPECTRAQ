from pathlib import Path
import cv2
import numpy as np
import torch

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


def load_image(path: Path) -> np.ndarray:
    image = cv2.imread(str(path))
    if image is None:
        raise ValueError(f"Corrupted image: {path}")
    return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)


def preprocess_image_arr(image: np.ndarray, size: int = 224) -> torch.Tensor:
    image = cv2.resize(image, (size, size), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    image = (image - IMAGENET_MEAN) / IMAGENET_STD
    image = np.transpose(image, (2, 0, 1))
    return torch.tensor(image, dtype=torch.float32).unsqueeze(0)


def preprocess_image_path(path: Path) -> torch.Tensor:
    return preprocess_image_arr(load_image(path))
