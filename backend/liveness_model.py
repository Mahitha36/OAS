# backend/liveness_model.py

import numpy as np

class LivenessModel:
    """
    Simple placeholder liveness model.
    Later you can replace this with a trained CNN (MobileNet/EfficientNet).
    """

    def __init__(self):
        pass

    def predict(self, face_crop: np.ndarray) -> float:
        """
        face_crop: numpy array (H, W, 3), uint8
        Returns a liveness score in [0,1].
        For now, we use image variance as a heuristic:
        - Low variance (flat image like printed photo) -> low score
        - Higher variance (real face, textures)       -> higher score
        """
        if face_crop is None or face_crop.size == 0:
            return 0.0

        score = float(np.var(face_crop) / 1000.0)
        score = max(0.0, min(1.0, score))
        return score
