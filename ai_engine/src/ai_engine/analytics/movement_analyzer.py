
from collections import defaultdict, deque
from math import hypot
from typing import Optional


class MovementAnalyzer:
    """
    HawkMatrix movement analytics.

    Calculates position, direction, speed and distance
    using persistent ByteTrack person IDs.
    """

    def __init__(
        self,
        history_size: int = 30,
        stationary_threshold: float = 2.0,
    ):
        if history_size < 2:
            raise ValueError("history_size must be at least 2.")

        if stationary_threshold < 0:
            raise ValueError("stationary_threshold cannot be negative.")

        self.history_size = history_size
        self.stationary_threshold = stationary_threshold

        self.track_history = defaultdict(
            lambda: deque(maxlen=self.history_size)
        )

        self.total_distance = defaultdict(float)
        self.last_positions = {}

        print("HawkMatrix Movement Analyzer initialized!")
        print("Position tracking: Enabled")
        print("Direction analysis: Enabled")
        print("Speed calculation: Enabled")

    @staticmethod
    def _get_centroid(person: dict) -> tuple[float, float]:
        """Calculate the centre of a bounding box."""

        center_x = person["x"] + person["width"] / 2
        center_y = person["y"] + person["height"] / 2

        return center_x, center_y

    def _get_direction(
        self,
        dx: float,
        dy: float,
        distance: float,
    ) -> str:
        """Determine movement direction."""

        if distance <= self.stationary_threshold:
            return "stationary"

        if abs(dx) > abs(dy):
            return "right" if dx > 0 else "left"

        return "down" if dy > 0 else "up"

    def update(
        self,
        tracked_people: list[dict],
        timestamp_seconds: Optional[float],
    ) -> list[dict]:
        """
        Update movement analytics for one video frame.

        Args:
            tracked_people: List from PersonTracker.track().
            timestamp_seconds: Video timestamp in seconds.

        Returns:
            Movement information for each tracked person.
        """

        if timestamp_seconds is None:
            raise ValueError("A valid frame timestamp is required.")

        movement_results = []

        for person in tracked_people:

            track_id = person.get("track_id")

            # Ignore detections without a valid tracking ID.
            if track_id is None:
                continue

            centroid_x, centroid_y = self._get_centroid(person)

            current_position = (
                centroid_x,
                centroid_y,
                timestamp_seconds,
            )

            history = self.track_history[track_id]
            previous = self.last_positions.get(track_id)

            direction = "unknown"
            speed = 0.0
            distance = 0.0

            if previous is not None:

                previous_x, previous_y, previous_time = previous

                dx = centroid_x - previous_x
                dy = centroid_y - previous_y

                distance = hypot(dx, dy)

                time_difference = (
                    timestamp_seconds - previous_time
                )

                if time_difference > 0:

                    speed = distance / time_difference

                    direction = self._get_direction(
                        dx,
                        dy,
                        distance,
                    )

                    self.total_distance[track_id] += distance

            history.append(current_position)

            self.last_positions[track_id] = current_position

            movement_results.append({
                "track_id": track_id,
                "centroid": {
                    "x": round(centroid_x, 2),
                    "y": round(centroid_y, 2),
                },
                "direction": direction,
                "speed_pixels_per_second": round(speed, 2),
                "distance_this_frame": round(distance, 2),
                "total_distance_pixels": round(
                    self.total_distance[track_id], 2
                ),
                "history_points": len(history),
            })

        return movement_results
