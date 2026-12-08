
import cv2
import numpy as np

from sahi import AutoDetectionModel
from sahi.predict import get_sliced_prediction


class SAHIPersonDetector:
    """
    HawkMatrix SAHI + YOLO person detector.

    Divides large images into overlapping slices
    and uses YOLO11n to detect people in each slice.
    """

    def __init__(
        self,
        model_path="yolo11n.pt",
        confidence_threshold=0.30,
        slice_size=512
    ):

        self.confidence_threshold = confidence_threshold
        self.slice_size = slice_size

        self.detection_model = AutoDetectionModel.from_pretrained(
            model_type="ultralytics",
            model_path=model_path,
            confidence_threshold=confidence_threshold
        )

        print("HawkMatrix SAHI Person Detector initialized!")
        print(f"Model: {model_path}")
        print(f"Confidence threshold: {confidence_threshold}")
        print(f"Slice size: {slice_size} x {slice_size}")

    def detect(self, frame):

        if frame is None or not isinstance(frame, np.ndarray):
            raise ValueError("Invalid frame provided.")

        # Divide image into overlapping slices and run YOLO
        result = get_sliced_prediction(
            image=frame,
            detection_model=self.detection_model,
            slice_height=self.slice_size,
            slice_width=self.slice_size,
            overlap_height_ratio=0.20,
            overlap_width_ratio=0.20,
            verbose=0
        )

        bounding_boxes = []
        individual_confidences = []

        # Process detected objects
        for prediction in result.object_prediction_list:

            # Keep only person detections
            if prediction.category.name.lower() != "person":
                continue

            x1, y1, x2, y2 = prediction.bbox.to_xyxy()

            confidence = float(prediction.score.value)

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

        # Draw bounding boxes
        annotated_frame = frame.copy()

        for box in bounding_boxes:

            x = box["x"]
            y = box["y"]
            width = box["width"]
            height = box["height"]

            cv2.rectangle(
                annotated_frame,
                (x, y),
                (x + width, y + height),
                (255, 0, 0),
                2
            )

            label = f"person {box['confidence']:.2f}"

            cv2.putText(
                annotated_frame,
                label,
                (x, max(y - 8, 15)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (255, 0, 0),
                2
            )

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
