
class CrowdCongestionAnalyzer:
    """
    HawkMatrix image-based crowding analyzer.

    Uses bounding-box occupancy as a preliminary
    crowding indicator. It does not confirm physical
    congestion or stampede risk.
    """

    def __init__(
        self,
        low_threshold=10.0,
        high_threshold=25.0
    ):
        if not 0 <= low_threshold < high_threshold <= 100:
            raise ValueError("Invalid occupancy thresholds.")

        self.low_threshold = low_threshold
        self.high_threshold = high_threshold

    def analyze(self, density_result):

        if not isinstance(density_result, dict):
            raise ValueError("Invalid density result.")

        if "bbox_occupancy_percentage" not in density_result:
            raise ValueError("Missing occupancy percentage.")

        occupancy = float(
            density_result["bbox_occupancy_percentage"]
        )

        if not 0 <= occupancy <= 100:
            raise ValueError("Invalid occupancy percentage.")

        if occupancy < self.low_threshold:
            crowd_level = "LOW"
            warning = "NO_HIGH_CROWDING_SIGNAL"

        elif occupancy < self.high_threshold:
            crowd_level = "MODERATE"
            warning = "MONITOR_CROWD"

        else:
            crowd_level = "HIGH"
            warning = "POSSIBLE_CONGESTION"

        return {
            "people_count": density_result["people_count"],
            "bbox_occupancy_percentage": round(occupancy, 2),
            "crowd_level": crowd_level,
            "congestion_warning": warning,
            "congestion_confirmed": False,
            "assessment_type": "IMAGE_BASED_HEURISTIC",
            "requires_motion_analysis": True
        }
