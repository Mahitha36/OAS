# inference/run_inference.py

import cv2
import time
import requests
import numpy as np

from detector.yolo_wrapper import YOLOv8Wrapper
from liveness.liveness_model import LivenessModel
from behavior.behavior_model import BehaviorModel

BACKEND_URL = "http://localhost:5000"  # your Flask backend

def crop_from_bbox(frame, bbox):
    x1, y1, x2, y2 = [int(v) for v in bbox]
    h, w = frame.shape[:2]
    x1, x2 = max(0, x1), min(w - 1, x2)
    y1, y2 = max(0, y1), min(h - 1, y2)
    if x2 <= x1 or y2 <= y1:
        return None
    return frame[y1:y2, x1:x2]

def main():
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Could not open webcam.")
        return

    detector = YOLOv8Wrapper()
    liveness = LivenessModel()
    behavior = BehaviorModel()

    print("🎥 Starting inference loop. Press 'q' to quit.")

    # simple counter to act as pseudo track_id
    track_id_counter = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        detections = detector.detect(frame)
        overlays = []

        for det in detections:
            face = crop_from_bbox(frame, det["bbox"])
            if face is None:
                continue

            # liveness score
            live_score = liveness.predict(face)
            is_live = live_score > 0.5

            # fake feature for behavior (use brightness as placeholder)
            feature_val = float(np.mean(face) / 255.0)
            track_id = track_id_counter
            track_id_counter += 1
            behavior.update(track_id, feature_val)
            behaviors = behavior.predict(track_id)

            # draw on frame (for local preview)
            x1, y1, x2, y2 = [int(v) for v in det["bbox"]]
            color = (0, 255, 0) if is_live else (0, 0, 255)
            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)

            label = f"live={live_score:.2f}"
            cv2.putText(
                frame,
                label,
                (x1, max(0, y1 - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                color,
                1,
                cv2.LINE_AA,
            )

            # Build event payload (no identity yet, only "anonymous track")
            event = {
                "track_id": track_id,
                "timestamp": time.time(),
                "bbox": det["bbox"],
                "live_score": live_score,
                "is_live": is_live,
                "behaviors": behaviors,
            }
            overlays.append(event)

        # send events batch to backend
        if overlays:
            try:
                requests.post(f"{BACKEND_URL}/api/events", json={"events": overlays})
            except Exception as e:
                print(f"⚠️ Failed to send events to backend: {e}")

        cv2.imshow("Smart Attendance - Inference Preview", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    cap.release()
    cv2.destroyAllWindows()
    print("👋 Inference loop ended.")

if __name__ == "__main__":
    main()
