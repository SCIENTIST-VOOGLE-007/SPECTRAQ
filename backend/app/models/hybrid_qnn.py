import numpy as np
from sklearn.decomposition import PCA

from app.models.vqc_model import VQCModel


class HybridQNN:
    def __init__(self, n_classes: int = 7):
        self.n_classes = n_classes
        self.pca = PCA(n_components=6)
        self.quantum = VQCModel(n_qubits=6, n_classes=n_classes)
        self._pca_fitted = False

    def _compress(self, feature_vector: np.ndarray) -> np.ndarray:
        x = np.asarray(feature_vector, dtype=float).reshape(1, -1)
        if not self._pca_fitted:
            tiled = np.repeat(x, repeats=8, axis=0)
            self.pca.fit(tiled + np.random.normal(0, 1e-4, tiled.shape))
            self._pca_fitted = True
        return self.pca.transform(x).flatten()

    def predict(self, feature_vector: np.ndarray) -> tuple[np.ndarray, float]:
        reduced = self._compress(feature_vector)
        probs = self.quantum.predict_proba(reduced)
        q_conf = self.quantum.confidence_from_measurements(probs)
        return probs, q_conf
