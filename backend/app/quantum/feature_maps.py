import pennylane as qml
import numpy as np


def scale_to_pi(features: np.ndarray) -> np.ndarray:
    """Scale features to [-π, π] range for quantum encoding."""
    f = np.asarray(features, dtype=float)
    if f.size == 0:
        return f
    mn, mx = f.min(), f.max()
    if mx - mn < 1e-8:
        return np.zeros_like(f)
    return (2 * np.pi) * ((f - mn) / (mx - mn)) - np.pi


def zz_feature_map(features: np.ndarray, wires: list, reps: int = 2) -> None:
    """ZZFeatureMap-style encoding: RZ + RX single-qubit + ZZ cross-terms via CNOT+RZ."""
    x = scale_to_pi(features)
    for _ in range(reps):
        for i, w in enumerate(wires):
            qml.RZ(x[i % len(x)], wires=w)
            qml.RX(x[i % len(x)] / 2, wires=w)
        for i in range(len(wires) - 1):
            qml.CNOT(wires=[wires[i], wires[i + 1]])
            qml.RZ(x[i % len(x)] * x[(i + 1) % len(x)], wires=wires[i + 1])
