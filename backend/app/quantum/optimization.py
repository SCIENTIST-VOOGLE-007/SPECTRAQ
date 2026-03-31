import numpy as np


def parameter_shift_gradient(cost_fn, params: np.ndarray, shift: float = np.pi / 2) -> np.ndarray:
    grad = np.zeros_like(params, dtype=float)
    for i in range(params.size):
        plus = params.copy()
        minus = params.copy()
        plus.flat[i] += shift
        minus.flat[i] -= shift
        grad.flat[i] = 0.5 * (cost_fn(plus) - cost_fn(minus))
    return grad


def clip_gradients(grad: np.ndarray, max_norm: float = 1.0) -> np.ndarray:
    norm = np.linalg.norm(grad)
    if norm > max_norm:
        grad = grad * (max_norm / (norm + 1e-8))
    return grad


def qng_step(params: np.ndarray, grad: np.ndarray, fisher: np.ndarray, lr: float = 0.01) -> np.ndarray:
    inv = np.linalg.pinv(fisher + 1e-4 * np.eye(fisher.shape[0]))
    update = inv @ grad.reshape(-1, 1)
    return params.reshape(-1, 1).flatten() - lr * update.flatten()
