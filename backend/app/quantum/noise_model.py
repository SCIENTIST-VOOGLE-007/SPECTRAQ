import numpy as np


def inject_noise(params: np.ndarray, std: float = 0.01) -> np.ndarray:
    return params + np.random.normal(0, std, size=np.asarray(params).shape)


def zero_noise_extrapolation(values: list[float]) -> float:
    if not values:
        return 0.0
    if len(values) == 1:
        return float(values[0])
    x = np.array([1, 2, 3][: len(values)], dtype=float)
    y = np.array(values, dtype=float)
    coef = np.polyfit(x, y, 1)
    return float(np.polyval(coef, 0.0))
