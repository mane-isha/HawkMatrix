
from dataclasses import dataclass
from pathlib import Path
from typing import Iterator, Optional

import av
import numpy as np


@dataclass
class VideoMetadata:
    """Basic information about a video file."""

    path: str
    codec: str
    width: int
    height: int
    fps: Optional[float]
    frame_count: Optional[int]
    duration_seconds: Optional[float]


@dataclass
class DecodedFrame:
    """A decoded video frame with its index and timestamp."""

    index: int
    timestamp_seconds: Optional[float]
    image: np.ndarray


class VideoReader:
    """
    HawkMatrix PyAV video reader.

    Decodes video frames into BGR NumPy arrays,
    making them compatible with OpenCV and YOLO.
    """

    def __init__(self, video_path: str):
        self.video_path = Path(video_path).expanduser()

        self.container = None
        self.stream = None
        self._frame_index = 0

    def open(self):
        """Open the video and initialize its video stream."""

        if self.container is not None:
            return self

        if not self.video_path.is_file():
            raise FileNotFoundError(
                f"Video file not found: {self.video_path}"
            )

        try:
            self.container = av.open(
                str(self.video_path),
                mode="r"
            )

            video_streams = self.container.streams.video

            if not video_streams:
                self.close()
                raise ValueError("No video stream found.")

            self.stream = video_streams[0]
            self._frame_index = 0

            return self

        except Exception:
            self.close()
            raise

    @property
    def metadata(self) -> VideoMetadata:
        """Return video metadata."""

        if self.container is None or self.stream is None:
            raise RuntimeError(
                "Video is not open. Call open() first."
            )

        rate = self.stream.average_rate

        fps = float(rate) if rate else None

        frame_count = self.stream.frames or None

        duration = None

        if (
            self.stream.duration is not None
            and self.stream.time_base is not None
        ):
            duration = float(
                self.stream.duration * self.stream.time_base
            )

        elif self.container.duration is not None:
            duration = float(
                self.container.duration / av.time_base
            )

        return VideoMetadata(
            path=str(self.video_path),
            codec=self.stream.codec_context.name or "unknown",
            width=self.stream.width,
            height=self.stream.height,
            fps=fps,
            frame_count=frame_count,
            duration_seconds=duration,
        )

    def iter_frames(
        self,
        max_frames: Optional[int] = None
    ) -> Iterator[DecodedFrame]:
        """
        Decode frames sequentially.

        Args:
            max_frames: Maximum number of frames to decode.
                        None means decode until the video ends.

        Yields:
            DecodedFrame containing:
                - frame index
                - timestamp
                - BGR NumPy image
        """

        if self.container is None or self.stream is None:
            raise RuntimeError(
                "Video is not open. Call open() first."
            )

        if max_frames is not None and max_frames <= 0:
            raise ValueError("max_frames must be greater than zero.")

        for frame in self.container.decode(self.stream):

            image = frame.to_ndarray(format="bgr24")

            timestamp = None

            if frame.pts is not None and frame.time_base is not None:
                timestamp = float(frame.pts * frame.time_base)

            decoded_frame = DecodedFrame(
                index=self._frame_index,
                timestamp_seconds=timestamp,
                image=image,
            )

            self._frame_index += 1

            yield decoded_frame

            if (
                max_frames is not None
                and self._frame_index >= max_frames
            ):
                break

    def close(self):
        """Release the video container."""

        if self.container is not None:
            self.container.close()

        self.container = None
        self.stream = None

    def __enter__(self):
        return self.open()

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()
        return False
