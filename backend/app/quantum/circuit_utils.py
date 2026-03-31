import numpy as np


def quantum_dropout_mask(n_qubits: int, keep_prob: float = 0.85) -> np.ndarray:
    keep_prob = min(max(keep_prob, 0.1), 1.0)
    mask = (np.random.rand(n_qubits) < keep_prob).astype(float)
    if mask.sum() == 0:
        mask[np.random.randint(0, n_qubits)] = 1.0
    return mask


def adaptive_depth(epoch: int, max_depth: int = 4) -> int:
    return int(min(max_depth, 1 + epoch // 5))
