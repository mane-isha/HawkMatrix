
from pathlib import Path
import cv2

from ai_engine.detection.sahi_person_detector import SAHIPersonDetector


# ==========================================
# HAWKMATRIX SAHI PERSON DETECTION TEST
# ==========================================

# Project directories
BASE_DIR = Path(__file__).resolve().parent

IMAGE_PATH = BASE_DIR / "test_data" / "crowd19.jpg"
OUTPUT_DIR = BASE_DIR / "output"

# Create output folder if it does not exist
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Output image path
OUTPUT_PATH = OUTPUT_DIR / "crowd19_sahi_detected.jpg"


print("\n========== HAWKMATRIX SAHI TEST ==========\n")


# STEP 1: Load image
frame = cv2.imread(str(IMAGE_PATH))

if frame is None:
    raise FileNotFoundError(f"Image not found: {IMAGE_PATH}")

print(f"Image: {IMAGE_PATH.name}")
print(f"Image dimensions: {frame.shape[1]} x {frame.shape[0]}")


# STEP 2: Initialize SAHI + YOLO
detector = SAHIPersonDetector(
    model_path="yolo11n.pt",
    confidence_threshold=0.22,
    slice_size=512
)


# STEP 3: Run sliced inference
result = detector.detect(frame)


# STEP 4: Display detection results
print("\n========== DETECTION RESULTS ==========")

print(f"People detected: {result['people_count']}")

if result["confidence_score"] is not None:
    print(f"Average confidence: {result['confidence_score']:.2%}")
else:
    print("Average confidence: N/A")


# STEP 5: Save annotated image
saved = cv2.imwrite(
    str(OUTPUT_PATH),
    result["annotated_frame"]
)

if not saved:
    raise RuntimeError("Could not save annotated image.")

print(f"\nAnnotated image saved: {OUTPUT_PATH}")

print("\n========== SAHI TEST COMPLETED ==========\n")
