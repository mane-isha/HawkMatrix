
import numpy as np


class CrowdDensityEstimator:
    """
    HawkMatrix Crowd Density Estimator.

    Calculates image-based crowd metrics using
    person detections from YOLO or SAHI.

    Note:
    These are image-based indicators, not calibrated
    real-world people-per-square-metre measurements.
    """

    def estimate(self, detection_result, frame):

        if frame is None or not isinstance(frame, np.ndarray):
            raise ValueError("Invalid frame provided.")

        if not isinstance(detection_result, dict):
            raise ValueError("Invalid detection result.")

        if "bounding_boxes" not in detection_result:
            raise ValueError("Missing bounding_boxes.")

        height, width = frame.shape[:2]
        total_pixels = height * width

        if total_pixels == 0:
            raise ValueError("Invalid frame dimensions.")

        bounding_boxes = detection_result["bounding_boxes"]
        people_count = len(bounding_boxes)

        # Create a mask to calculate union of detected boxes.
        occupancy_mask = np.zeros(
            (height, width),
            dtype=np.uint8
        )

        for box in bounding_boxes:

            x = int(box["x"])
            y = int(box["y"])
            box_width = int(box["width"])
            box_height = int(box["height"])

            x1 = max(0, x)
            y1 = max(0, y)
            x2 = min(width, x + box_width)
            y2 = min(height, y + box_height)

            if x2 > x1 and y2 > y1:
                occupancy_mask[y1:y2, x1:x2] = 1

        occupied_pixels = int(np.count_nonzero(occupancy_mask))

        # Image-based occupancy percentage.
        occupancy_percentage = (
            occupied_pixels / total_pixels
        ) * 100

        # Normalize count for different image resolutions.
        people_per_megapixel = (
            people_count / (total_pixels / 1_000_000)
        )

        return {
            "people_count": people_count,
            "frame_width": width,
            "frame_height": height,
            "frame_area_pixels": total_pixels,
            "people_per_megapixel": round(
                people_per_megapixel, 2
            ),
            "bbox_occupancy_percentage": round(
                occupancy_percentage, 2
            ),
            "density_status": "UNCALIBRATED",
            "measurement_type": "IMAGE_BASED_PROXY"
        }
