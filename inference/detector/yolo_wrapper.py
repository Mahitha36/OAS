# inference/detector/yolo_wrapper.py

from ultralytics import YOLO

class YOLOv8Wrapper:
    """
    Simple YOLOv8 wrapper for face/person detection.
    For now, treat every detection as 'face' region to crop.
    Later you can swap to a face-specific model.
    """
    def __init__(self, model_path: str = "yolov8n.pt"):
        # This will download the model on first run
        self.model = YOLO(model_path)

    def detect(self, frame):
        """
        frame: numpy array (BGR, from cv2)
        returns list of dicts: { 'bbox': [x1,y1,x2,y2], 'conf': float }
        """
        results = self.model(frame, imgsz=640, conf=0.4)[0]
        detections = []
        for box in results.boxes:
            xyxy = box.xyxy[0].cpu().numpy().tolist()
            conf = float(box.conf[0])
            detections.append({"bbox": xyxy, "conf": conf})
        return detections
