from pathlib import Path
from typing import Optional

import cv2
import numpy as np
import torch
import torch.nn.functional as F


def _get_target_layer(model: torch.nn.Module) -> torch.nn.Module:
    """
    For our MobileNetClassifier, the last convolutional layer lives inside `model.features`.
    We pick the last module that has a 4D output (conv-like).
    """
    candidates = []
    for m in model.modules():
        if isinstance(m, torch.nn.Conv2d):
            candidates.append(m)
    if not candidates:
        raise RuntimeError("No Conv2d layers found for Grad-CAM.")
    return candidates[-1]


def generate_gradcam(
    model: torch.nn.Module,
    input_tensor: torch.Tensor,
    class_idx: int,
    image_path: Path,
    output_path: Path,
) -> Optional[str]:
    """
    Compute Grad-CAM heatmap for a given class index and overlay it on the original image.

    - model: MobileNetClassifier (already in eval() mode)
    - input_tensor: preprocessed tensor, shape [1, 3, 224, 224]
    - class_idx: integer index of target class
    - image_path: path to original BGR image
    - output_path: where to save the overlaid heatmap image
    """
    model.eval()
    target_layer = _get_target_layer(model)

    activations = []
    gradients = []

    def fwd_hook(_m, _inp, out):
        activations.append(out.detach())

    def bwd_hook(_m, _gin, gout):
        gradients.append(gout[0].detach())

    h1 = target_layer.register_forward_hook(fwd_hook)
    h2 = target_layer.register_backward_hook(bwd_hook)

    try:
        input_tensor = input_tensor.requires_grad_(True)
        scores = model(input_tensor)
        score = scores[:, class_idx].sum()
        model.zero_grad()
        score.backward()

        if not activations or not gradients:
            return None

        act = activations[0][0]  # [C, H, W]
        grad = gradients[0][0]   # [C, H, W]

        weights = grad.mean(dim=(1, 2))  # [C]
        cam = (weights[:, None, None] * act).sum(dim=0)  # [H, W]
        cam = F.relu(cam)
        cam -= cam.min()
        cam /= cam.max() + 1e-8
        cam_np = cam.cpu().numpy()

        img = cv2.imread(str(image_path))
        if img is None:
            return None
        cam_resized = cv2.resize(cam_np, (img.shape[1], img.shape[0]))
        heatmap = cv2.applyColorMap(np.uint8(255 * cam_resized), cv2.COLORMAP_JET)
        blended = cv2.addWeighted(img, 0.55, heatmap, 0.45, 0)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(str(output_path), blended)
        return str(output_path)
    finally:
        h1.remove()
        h2.remove()
