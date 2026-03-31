import numpy as np
from app.models.qnn_model import QNNModel


class VQCModel(QNNModel):
    def __init__(self, n_qubits: int = 6, n_classes: int = 7):
        super().__init__(n_qubits=n_qubits, n_classes=n_classes, depth=4)

    def confidence_from_measurements(self, probs: np.ndarray) -> float:
        variance = float(np.var(probs))
        return float(max(0.0, min(1.0, 1.0 - variance)))
