import pennylane as qml
import numpy as np


def data_reuploading(features: np.ndarray, wires: list[int], blocks: int = 2) -> None:
    x = np.asarray(features, dtype=float)
    for b in range(blocks):
        for i, w in enumerate(wires):
            qml.RY(x[(i + b) % len(x)], wires=w)
            qml.RZ(x[(i + b) % len(x)] / 2, wires=w)
