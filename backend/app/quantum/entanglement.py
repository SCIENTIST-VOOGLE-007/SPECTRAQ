import pennylane as qml
import numpy as np


def trainable_entanglement(theta: np.ndarray, wires: list[int]) -> None:
    for i in range(len(wires) - 1):
        qml.CNOT(wires=[wires[i], wires[i + 1]])
        qml.CRZ(theta[i % len(theta)], wires=[wires[i], wires[i + 1]])
