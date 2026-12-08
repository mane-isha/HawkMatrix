
from pathlib import Path
import cv2

from ai_engine.detection.person_detector import PersonDetector


# Project folders
BASE_DIR = Path(__file__).resolve().parent
IMAGE_DIR = BASE_DIR / "test_data"
OUTPUT_DIR = BASE_DIR / "output"

OUTPUT_DIR.mkdir(exist_ok=True)

# Initialize YOLO once
print("\n========== HAWKMATRIX YOLO TEST ==========\n")

detector = PersonDetector()

image_paths = sorted(
    [
        path for path in IMAGE_DIR.iterdir()
        if path.suffix.lower() in {".png", ".jpg", ".jpeg"}
    ],
    key=lambda path: (
        0 if path.stem == "crowd" else
        int(path.stem.replace("crowd", ""))
    )
)

if not image_paths:
    print("No test images found!")
    raise SystemExit

total_images = 0
total_people = 0

for image_path in image_paths:

    frame = cv2.imread(str(image_path))

    if frame is None:
        print(f"Could not read: {image_path.name}")
        continue

    result = detector.detect(frame)

    people_count = result["people_count"]
    confidence = result["confidence_score"]

    total_images += 1
    total_people += people_count

    print(f"\nImage: {image_path.name}")
    print(f"People detected: {people_count}")

    if confidence is not None:
        print(f"Average confidence: {confidence:.2%}")
    else:
        print("Average confidence: N/A (no people detected)")

    # Save annotated image
    output_path = OUTPUT_DIR / f"{image_path.stem}_detected.jpg"

    cv2.imwrite(
        str(output_path),
        result["annotated_frame"]
    )

    print(f"Saved: {output_path.name}")


print("\n========== FINAL SUMMARY ==========")
print(f"Images processed: {total_images}")
print(f"Total people detected across images: {total_people}")
print(f"Annotated images saved in: {OUTPUT_DIR}")
print("\nYOLO TEST COMPLETED!")
