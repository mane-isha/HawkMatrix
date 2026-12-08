
import numpy as np


class PersonTracker:
    """
    HawkMatrix YOLO + ByteTrack person tracking module.

    Reuses the existing PersonDetector's YOLO model.
    Maintains person identities across sequential video frames.
    """

    def __init__(
        self,
        person_detector,
        tracker_config="bytetrack.yaml",
        image_size=1280,
    ):
        if not hasattr(person_detector, "model"):
            raise ValueError(
                "A valid PersonDetector instance is required."
            )

        self.detector = person_detector
        self.model = person_detector.model

        self.confidence_threshold = (
            person_detector.confidence_threshold
        )

        self.tracker_config = tracker_config
        self.image_size = image_size

        print("HawkMatrix Person Tracker initialized!")
        print("Tracking algorithm: ByteTrack")
        print("Model: Shared PersonDetector YOLO model")
        print("Persistent tracking: Enabled")

    def track(self, frame):
        """
        Detect and track people in one video frame.

        Call this method sequentially for each video frame.
        """

        if frame is None or not isinstance(frame, np.ndarray):
            raise ValueError("Invalid frame provided.")

        if frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError(
                "Expected a 3-channel BGR image."
            )

        results = self.model.track(
            source=frame,
            persist=True,
            classes=[0],
            conf=self.confidence_threshold,
            imgsz=self.image_size,
            tracker=self.tracker_config,
            verbose=False,
        )

        result = results[0]

        tracked_people = []
        untracked_detections = 0

        if result.boxes is not None:
            for box in result.boxes:

                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = float(box.conf[0].item())

                track_id = None

                if box.id is not None:
                    track_id = int(box.id[0].item())

                if track_id is None:
                    untracked_detections += 1

                tracked_people.append({
                    "track_id": track_id,
                    "x": int(x1),
                    "y": int(y1),
                    "width": int(x2 - x1),
                    "height": int(y2 - y1),
                    "label": "person",
                    "confidence": round(confidence, 4),
                })

        tracked_count = sum(
            person["track_id"] is not None
            for person in tracked_people
        )

        return {
            "people_count": len(tracked_people),
            "tracked_people_count": tracked_count,
            "untracked_detections": untracked_detections,
            "tracked_people": tracked_people,
            "annotated_frame": result.plot(),
        }
