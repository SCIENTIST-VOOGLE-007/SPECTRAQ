import numpy as np


def residual_merge(x: np.ndarray, y: np.ndarray, alpha: float = 0.5) -> np.ndarray:
    return alpha * x + (1 - alpha) * y


def quantum_batch_norm(expvals: np.ndarray, eps: float = 1e-5) -> np.ndarray:
    mu = np.mean(expvals, axis=0, keepdims=True)
    sigma = np.std(expvals, axis=0, keepdims=True)
    return (expvals - mu) / (sigma + eps)


def hybrid_attention(classical_features: np.ndarray, n_qubits: int) -> np.ndarray:
    logits = np.tanh(classical_features[:n_qubits])
    exps = np.exp(logits - np.max(logits))
    return exps / (np.sum(exps) + 1e-8)
