
from ultralytics import YOLO
import numpy as np


class PersonDetector:
    """
    HawkMatrix YOLO-based person detection module.

    Detects people in CCTV frames and prepares
    bounding-box information for the AI pipeline.
    """

    def __init__(self, model_path="yolo11n.pt", confidence_threshold=0.15):
        self.model = YOLO(model_path)
        self.confidence_threshold = confidence_threshold

        print("HawkMatrix Person Detector initialized!")
        print(f"Model: {model_path}")
        print(f"Confidence threshold: {confidence_threshold}")
        print("Image size: 1280")

    def detect(self, frame):
        """
        Detect people in a single image/frame.
        """

        if frame is None or not isinstance(frame, np.ndarray):
            raise ValueError("Invalid frame provided.")

        results = self.model.predict(
            source=frame,
            classes=[0],
            conf=self.confidence_threshold,
            imgsz=1280,
            verbose=False
        )

        result = results[0]

        bounding_boxes = []
        individual_confidences = []

        if result.boxes is not None:
            for box in result.boxes:

                x1, y1, x2, y2 = box.xyxy[0].tolist()

                confidence = float(box.conf[0].item())

                x = int(x1)
                y = int(y1)
                width = int(x2 - x1)
                height = int(y2 - y1)

                bounding_boxes.append({
                    "x": x,
                    "y": y,
                    "width": width,
                    "height": height,
                    "label": "person",
                    "confidence": round(confidence, 4)
                })

                individual_confidences.append(confidence)

        people_count = len(bounding_boxes)

        event_confidence = (
            sum(individual_confidences) / people_count
            if people_count > 0
            else None
        )

        annotated_frame = result.plot()

        return {
            "people_count": people_count,
            "bounding_boxes": bounding_boxes,
            "confidence_score": (
                round(event_confidence, 4)
                if event_confidence is not None
                else None
            ),
            "annotated_frame": annotated_frame
        }
