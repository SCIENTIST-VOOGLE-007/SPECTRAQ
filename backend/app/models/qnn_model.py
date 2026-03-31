import numpy as np
import pennylane as qml

from app.quantum.feature_maps import zz_feature_map
from app.quantum.encoding import data_reuploading
from app.quantum.ansatz import variational_block
from app.quantum.entanglement import trainable_entanglement
from app.quantum.circuit_utils import quantum_dropout_mask


class QNNModel:
    def __init__(self, n_qubits: int = 6, n_classes: int = 7, depth: int = 3):
        self.n_qubits = n_qubits
        self.n_classes = n_classes
        self.depth = depth
        self.dev = qml.device("default.qubit", wires=n_qubits)
        self.params = np.random.uniform(-0.1, 0.1, size=(depth, n_qubits, 3))
        self.ent_params = np.random.uniform(-0.1, 0.1, size=(depth, n_qubits - 1))
        # Pre-build the QNode once so it is not recreated on every call.
        self._qnode = qml.QNode(self._circuit, self.dev)

    def _circuit(self, features, params, ent_params):
        """Quantum circuit – only qml.expval calls are allowed in the return."""
        wires = list(range(self.n_qubits))
        zz_feature_map(features, wires=wires, reps=2)
        data_reuploading(features, wires=wires, blocks=2)
        # Apply variational + entanglement layers (no mid-circuit measurements).
        for d in range(self.depth):
            variational_block(params[d], wires=wires, share=(d % 2 == 0))
            trainable_entanglement(ent_params[d], wires=wires)
        # Return one expectation value per qubit + one extra for PauliX(0).
        return [qml.expval(qml.PauliZ(i)) for i in wires] + [qml.expval(qml.PauliX(0))]

    def predict_proba(self, features: np.ndarray) -> np.ndarray:
        raw = np.array(self._qnode(features, self.params, self.ent_params), dtype=float)
        logits = np.interp(raw[: self.n_classes], (-1, 1), (-2, 2))
        exp = np.exp(logits - logits.max())
        return exp / (exp.sum() + 1e-8)
