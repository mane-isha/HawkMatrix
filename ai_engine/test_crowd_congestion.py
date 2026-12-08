
import cv2

from ai_engine.detection.sahi_person_detector import SAHIPersonDetector
from ai_engine.risk_engine.crowd_density import CrowdDensityEstimator
from ai_engine.risk_engine.crowd_congestion import CrowdCongestionAnalyzer


IMAGE_PATH = "test_data/crowd19.jpg"


def main():

    print("\n========== HAWKMATRIX CONGESTION TEST ==========\n")

    frame = cv2.imread(IMAGE_PATH)

    if frame is None:
        raise FileNotFoundError(IMAGE_PATH)

    # Step 1: Person detection
    detector = SAHIPersonDetector(
        model_path="yolo11n.pt",
        confidence_threshold=0.22,
        slice_size=512
    )

    detection_result = detector.detect(frame)

    # Step 2: Crowd density estimation
    density_estimator = CrowdDensityEstimator()

    density_result = density_estimator.estimate(
        detection_result,
        frame
    )

    # Step 3: Crowd congestion analysis
    analyzer = CrowdCongestionAnalyzer(
        low_threshold=10.0,
        high_threshold=25.0
    )

    congestion_result = analyzer.analyze(density_result)

    print("\n========== CONGESTION RESULTS ==========")

    for key, value in congestion_result.items():
        print(f"{key}: {value}")

    print("\n========== TEST COMPLETED ==========\n")


if __name__ == "__main__":
    main()
