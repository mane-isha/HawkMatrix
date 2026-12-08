
from ai_engine.detection.person_detector import PersonDetector
from ai_engine.tracking.person_tracker import PersonTracker
from ai_engine.video.video_reader import VideoReader
from ai_engine.analytics.movement_analyzer import MovementAnalyzer


VIDEO_PATH = (
    r"C:\Users\Ira Megha Mane\Downloads"
    r"\Normal_Abnormal_Crowd\Normal Crowds\shibuya1.mov"
)

print("\n========== HAWKMATRIX MOVEMENT TEST ==========\n")

detector = PersonDetector(confidence_threshold=0.15)
tracker = PersonTracker(person_detector=detector)
analyzer = MovementAnalyzer(history_size=30)

try:
    with VideoReader(VIDEO_PATH) as reader:

        print("Video:", VIDEO_PATH)
        print("FPS:", reader.metadata.fps)

        frame_count = 0

        for frame in reader.iter_frames(max_frames=30):

            tracking_output = tracker.track(frame.image)

            movement_output = analyzer.update(
                tracked_people=tracking_output["tracked_people"],
                timestamp_seconds=frame.timestamp_seconds,
            )

            frame_count += 1

            print(f"\nFRAME {frame_count}")
            print("------------------------------")

            for person in movement_output:

                print(
                    f"ID: {person['track_id']} | "
                    f"Position: {person['centroid']} | "
                    f"Direction: {person['direction']} | "
                    f"Speed: {person['speed_pixels_per_second']} px/s | "
                    f"Distance: {person['total_distance_pixels']} px"
                )

        print("\n========== MOVEMENT SUMMARY ==========")
        print("Frames processed:", frame_count)
        print("People with movement history:", len(analyzer.track_history))

        print("\nTOTAL DISTANCE PER TRACK")
        for track_id, distance in analyzer.total_distance.items():
            print(f"Person ID {track_id}: {distance:.2f} pixels")

        if frame_count == 30:
            print("\nRESULT: PASS")
        else:
            print("\nRESULT: PARTIAL")

except Exception as error:
    print("\nRESULT: FAIL")
    print("Error:", repr(error))
