
import cv2
import numpy as np

from ai_engine.video.video_reader import VideoReader


VIDEO_PATH = (
    r"C:\Users\Ira Megha Mane\Downloads"
    r"\Crowd_Dataset_extra\Crowd Dataset - extra\1379-7_l.mov"
)


print("\n========== HAWKMATRIX VIDEO READER TEST ==========\n")

try:
    with VideoReader(VIDEO_PATH) as reader:

        metadata = reader.metadata

        print("VIDEO METADATA")
        print("------------------------------")
        print("Codec:", metadata.codec)
        print("Resolution:", metadata.width, "x", metadata.height)
        print("FPS:", metadata.fps)
        print("Frame count:", metadata.frame_count)
        print("Duration:", metadata.duration_seconds)

        print("\nFRAME DECODING")
        print("------------------------------")

        decoded_count = 0

        for frame in reader.iter_frames(max_frames=30):

            image = frame.image

            assert isinstance(image, np.ndarray)
            assert image.ndim == 3
            assert image.shape[2] == 3
            assert image.dtype == np.uint8

            decoded_count += 1

            if decoded_count == 1:
                print("First frame index:", frame.index)
                print("First frame timestamp:", frame.timestamp_seconds)
                print("Frame shape:", image.shape)
                print("Frame dtype:", image.dtype)
                print("OpenCV compatible:", isinstance(image, np.ndarray))

            # Verify OpenCV can process the decoded frame.
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

            if decoded_count == 1:
                print("Grayscale shape:", gray.shape)

        print("\nTOTAL FRAMES DECODED:", decoded_count)

        if decoded_count == 30:
            print("\nRESULT: PASS")
        else:
            print("\nRESULT: PARTIAL")

except Exception as error:
    print("\nRESULT: FAIL")
    print("Error:", repr(error))
