
from pathlib import Path
import cv2
import time

from ai_engine.detection.person_detector import PersonDetector


# Project directories
BASE_DIR = Path(__file__).resolve().parent
IMAGE_PATH = BASE_DIR / "test_data" / "crowd19.jpg"
OUTPUT_DIR = BASE_DIR / "output"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_PATH = OUTPUT_DIR / "crowd19_normal_detected.jpg"

print("\n========== HAWKMATRIX NORMAL YOLO TEST ==========\n")

# Load image
frame = cv2.imread(str(IMAGE_PATH))

if frame is None:
    raise FileNotFoundError(f"Image not found: {IMAGE_PATH}")

print(f"Image: {IMAGE_PATH.name}")
print(f"Resolution: {frame.shape[1]} x {frame.shape[0]}")

# Initialize normal YOLO detector
detector = PersonDetector(
    model_path="yolo11n.pt",
    confidence_threshold=0.15
)

# Run detection and measure time
start_time = time.perf_counter()
result = detector.detect(frame)
end_time = time.perf_counter()

# Display results
print("\n========== DETECTION RESULTS ==========")
print(f"People detected: {result['people_count']}")

if result["confidence_score"] is not None:
    print(f"Average confidence: {result['confidence_score']:.2%}")
else:
    print("Average confidence: N/A")

print(f"Inference time: {end_time - start_time:.3f} seconds")

# Save annotated image
saved = cv2.imwrite(
    str(OUTPUT_PATH),
    result["annotated_frame"]
)

if not saved:
    raise RuntimeError("Could not save annotated image.")

print(f"\nAnnotated image saved: {OUTPUT_PATH}")
print("\n========== NORMAL YOLO TEST COMPLETED ==========\n")
