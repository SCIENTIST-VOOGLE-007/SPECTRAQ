import pennylane as qml
import numpy as np


def variational_block(weights: np.ndarray, wires: list[int], share: bool = False) -> None:
    for i, w in enumerate(wires):
        p = weights[0] if share else weights[i % len(weights)]
        qml.RX(p[0], wires=w)
        qml.RY(p[1], wires=w)
        qml.RZ(p[2], wires=w)
