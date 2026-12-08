
from pathlib import Path

from ai_engine.detection.person_detector import PersonDetector
from ai_engine.tracking.person_tracker import PersonTracker
from ai_engine.video.video_reader import VideoReader


VIDEO_PATH = (
    r"C:\Users\Ira Megha Mane\Downloads"
    r"\Normal_Abnormal_Crowd\Normal Crowds\shibuya1.mov"
)

print("\n========== HAWKMATRIX BYTETRACK TEST ==========\n")

detector = PersonDetector(
    model_path="yolo11n.pt",
    confidence_threshold=0.15,
)

tracker = PersonTracker(
    person_detector=detector,
)

try:
    with VideoReader(VIDEO_PATH) as reader:

        print("\nVideo:", Path(VIDEO_PATH).name)
        print("Resolution:", reader.metadata.width, "x", reader.metadata.height)
        print("FPS:", reader.metadata.fps)

        print("\nTRACKING FRAMES")
        print("------------------------------")

        frame_count = 0
        all_track_ids = set()

        for frame in reader.iter_frames(max_frames=30):

            output = tracker.track(frame.image)

            frame_count += 1

            ids = [
                person["track_id"]
                for person in output["tracked_people"]
                if person["track_id"] is not None
            ]

            all_track_ids.update(ids)

            print(
                f"Frame {frame_count:02d} | "
                f"People: {output['people_count']} | "
                f"Tracked: {output['tracked_people_count']} | "
                f"IDs: {ids}"
            )

            if frame_count == 1:
                print(
                    "Annotated frame shape:",
                    output["annotated_frame"].shape
                )

        print("\n========== TRACKING SUMMARY ==========")
        print("Frames processed:", frame_count)
        print("Unique track IDs observed:", len(all_track_ids))
        print("Track IDs:", sorted(all_track_ids))

        if frame_count == 30:
            print("\nRESULT: PASS")
        else:
            print("\nRESULT: PARTIAL")

except Exception as error:
    print("\nRESULT: FAIL")
    print("Error:", repr(error))
