# inference/behavior/behavior_model.py

from collections import deque

class BehaviorModel:
    """
    Very simple behavior model using a sliding window
    of scalar "attention features" (placeholder).
    """

    def __init__(self, window: int = 16):
        self.window = window
        self.buffers = {}  # track_id -> deque

    def update(self, track_id: int, feature_value: float):
        """
        feature_value can be any scalar proxy:
        - head pose deviation
        - eye-open ratio
        - etc.
        For now, treat >0.6 as 'yawn', <0.2 as 'looking_away'.
        """
        if track_id not in self.buffers:
            self.buffers[track_id] = deque(maxlen=self.window)
        self.buffers[track_id].append(float(feature_value))

    def predict(self, track_id: int):
        buf = self.buffers.get(track_id)
        if not buf:
            return {"yawn": 0.0, "looking_away": 0.0, "phone": 0.0}
        avg = sum(buf) / len(buf)
        return {
            "yawn": 1.0 if avg > 0.6 else 0.0,
            "looking_away": 1.0 if avg < 0.2 else 0.0,
            "phone": 0.0,
        }
