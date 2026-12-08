
import cv2
import csv
from pathlib import Path

# Dataset locations
DOWNLOADS = Path.home() / "Downloads"

DATASET_FOLDERS = {
    "UCF_ABNORMAL": DOWNLOADS / "Normal_Abnormal_Crowd" / "Abnormal Crowds",
    "UCF_NORMAL": DOWNLOADS / "Normal_Abnormal_Crowd" / "Normal Crowds",
    "UCF_EXTRA": DOWNLOADS / "Crowd_Dataset_extra",
}

VIDEO_EXTENSIONS = {".mov", ".avi", ".wmv", ".flv", ".mp4", ".mkv"}

OUTPUT_DIR = Path("output")
OUTPUT_DIR.mkdir(exist_ok=True)

CSV_PATH = OUTPUT_DIR / "crowd_video_inspection.csv"


def inspect_video(video_path, category):
    cap = cv2.VideoCapture(str(video_path), cv2.CAP_FFMPEG)

    result = {
        "filename": video_path.name,
        "category": category,
        "path": str(video_path),
        "status": "FAIL",
        "fps": "",
        "frame_count": "",
        "width": "",
        "height": "",
        "first_frame_readable": False,
        "frames_read": 0,
        "error": "",
    }

    try:
        if not cap.isOpened():
            result["error"] = "FFmpeg could not open video"
            return result

        result["fps"] = round(cap.get(cv2.CAP_PROP_FPS), 2)
        frame_count = cap.get(cv2.CAP_PROP_FRAME_COUNT)
        result["frame_count"] = int(frame_count) if frame_count > 0 else -1

        result["width"] = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        result["height"] = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        # Read up to 30 frames to test actual decoding
        for _ in range(30):
            success, frame = cap.read()

            if not success:
                break

            if frame is not None:
                result["frames_read"] += 1

        result["first_frame_readable"] = result["frames_read"] > 0

        if result["frames_read"] == 0:
            result["status"] = "FAIL"
            result["error"] = "No frames could be decoded"
        elif result["frames_read"] < 30:
            result["status"] = "PARTIAL"
        else:
            result["status"] = "PASS"

    except Exception as exc:
        result["error"] = str(exc)

    finally:
        cap.release()

    return result


def main():
    all_results = []

    print("\n========== HAWKMATRIX VIDEO INSPECTION ==========\n")

    for category, folder in DATASET_FOLDERS.items():
        print(f"\nScanning: {category}")

        if not folder.exists():
            print(f"Folder not found: {folder}")
            continue

        videos = [
            path for path in folder.rglob("*")
            if path.is_file() and path.suffix.lower() in VIDEO_EXTENSIONS
        ]

        print(f"Videos found: {len(videos)}")

        for video in videos:
            result = inspect_video(video, category)
            all_results.append(result)

            print(
                f"{result['status']:8} | "
                f"{video.name:35} | "
                f"Frames read: {result['frames_read']:2} | "
                f"Error: {result['error']}"
            )

    if not all_results:
        print("\nNo videos found. Check dataset folder paths.")
        return

    fieldnames = list(all_results[0].keys())

    with CSV_PATH.open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(all_results)

    passed = sum(r["status"] == "PASS" for r in all_results)
    partial = sum(r["status"] == "PARTIAL" for r in all_results)
    failed = sum(r["status"] == "FAIL" for r in all_results)

    print("\n========== SUMMARY ==========")
    print(f"Total videos : {len(all_results)}")
    print(f"PASS         : {passed}")
    print(f"PARTIAL      : {partial}")
    print(f"FAIL         : {failed}")
    print(f"\nCSV saved at: {CSV_PATH.resolve()}")


if __name__ == "__main__":
    main()
