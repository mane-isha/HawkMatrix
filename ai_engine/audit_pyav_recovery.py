
import csv
from pathlib import Path

import av

INPUT_CSV = Path("output/crowd_video_inspection.csv")
OUTPUT_CSV = Path("output/pyav_recovery_audit.csv")
MAX_FRAMES = 30

results = []

with INPUT_CSV.open("r", newline="", encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)
    failed_videos = [
        row for row in reader
        if row["status"].strip().upper() == "FAIL"
    ]

print("\n========== HAWKMATRIX PYAV RECOVERY AUDIT ==========")
print(f"Failed videos found: {len(failed_videos)}")
print(f"Testing up to {MAX_FRAMES} frames per video\n")

for index, video in enumerate(failed_videos, start=1):
    path = video["path"]
    filename = video["filename"]

    result = {
        "filename": filename,
        "category": video["category"],
        "path": path,
        "status": "FAIL",
        "codec": "",
        "width": "",
        "height": "",
        "frames_decoded": 0,
        "error": "",
    }

    print(f"[{index}/{len(failed_videos)}] Testing: {filename}")

    try:
        container = av.open(path)

        video_streams = container.streams.video
        if not video_streams:
            raise RuntimeError("No video stream found")

        stream = video_streams[0]

        result["codec"] = stream.codec_context.name or ""
        result["width"] = stream.width
        result["height"] = stream.height

        count = 0

        try:
            for frame in container.decode(video=0):
                count += 1
                if count >= MAX_FRAMES:
                    break
        except Exception as decode_error:
            result["error"] = str(decode_error)

        result["frames_decoded"] = count

        if count >= MAX_FRAMES:
            result["status"] = "PASS"
        elif count > 0:
            result["status"] = "PARTIAL"
            if not result["error"]:
                result["error"] = "Video ended before 30 frames"

        elif not result["error"]:
            result["error"] = "No frames decoded"

        container.close()

    except Exception as error:
        result["error"] = str(error)

    results.append(result)

    print(
        f"    Status: {result['status']} | "
        f"Codec: {result['codec']} | "
        f"Frames: {result['frames_decoded']}"
    )

    if result["error"]:
        print(f"    Error: {result['error'][:180]}")

OUTPUT_CSV.parent.mkdir(parents=True, exist_ok=True)

with OUTPUT_CSV.open("w", newline="", encoding="utf-8") as file:
    fieldnames = [
        "filename", "category", "path", "status",
        "codec", "width", "height", "frames_decoded", "error"
    ]
    writer = csv.DictWriter(file, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(results)

passed = sum(r["status"] == "PASS" for r in results)
partial = sum(r["status"] == "PARTIAL" for r in results)
failed = sum(r["status"] == "FAIL" for r in results)

print("\n========== RECOVERY SUMMARY ==========")
print(f"Total tested: {len(results)}")
print(f"PASS: {passed}")
print(f"PARTIAL: {partial}")
print(f"FAIL: {failed}")
print(f"\nReport saved: {OUTPUT_CSV}")
