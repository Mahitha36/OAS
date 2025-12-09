# inference/liveness/liveness_model.py

import numpy as np

class LivenessModel:
    """
    Stub liveness model.
    Replace with trained MobileNet/EfficientNet model later.
    """

    def __init__(self):
        pass

    def predict(self, face_crop: np.ndarray) -> float:
        """
        face_crop: np.ndarray (H,W,3)
        returns: liveness score in [0,1] (1 = real, 0 = spoof)
        For now, simple heuristic using image variance.
        """
        if face_crop is None or face_crop.size == 0:
            return 0.0
        score = float(np.var(face_crop) / 1000.0)
        score = max(0.0, min(1.0, score))
        return score
