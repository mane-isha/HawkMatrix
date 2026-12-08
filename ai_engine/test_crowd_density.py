
import cv2

from ai_engine.detection.sahi_person_detector import SAHIPersonDetector
from ai_engine.risk_engine.crowd_density import CrowdDensityEstimator

IMAGE_PATH = "test_data/crowd19.jpg"


def main():

    print("\n========== HAWKMATRIX DENSITY TEST ==========\n")

    frame = cv2.imread(IMAGE_PATH)

    if frame is None:
        raise FileNotFoundError(IMAGE_PATH)

    # Run existing SAHI detector.
    detector = SAHIPersonDetector(
        model_path="yolo11n.pt",
        confidence_threshold=0.22,
        slice_size=512
    )

    detection_result = detector.detect(frame)

    # Estimate crowd metrics.
    estimator = CrowdDensityEstimator()

    density_result = estimator.estimate(
        detection_result,
        frame
    )

    print("\n========== CROWD DENSITY RESULTS ==========")

    for key, value in density_result.items():
        print(f"{key}: {value}")

    print("\n========== TEST COMPLETED ==========\n")


if __name__ == "__main__":
    main()
