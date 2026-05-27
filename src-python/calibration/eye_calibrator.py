import numpy as np
from typing import List, Dict, Optional, Tuple
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class EyeCalibrator:
    """9-point eye gaze calibration"""

    def __init__(self, screen_width: int = 1920, screen_height: int = 1080):
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.calibration_points: List[Dict] = []
        self.transform_matrix = None
        self.points_grid = self._generate_9point_grid()

    def _generate_9point_grid(self) -> List[Tuple[int, int]]:
        """Generate 9-point calibration grid (corners + edges + center)"""
        margin = 0.1  # 10% margin from edges
        w = self.screen_width
        h = self.screen_height

        return [
            (int(w * margin), int(h * margin)),  # Top-left
            (int(w * 0.5), int(h * margin)),  # Top-center
            (int(w * (1 - margin)), int(h * margin)),  # Top-right
            (int(w * margin), int(h * 0.5)),  # Mid-left
            (int(w * 0.5), int(h * 0.5)),  # Center
            (int(w * (1 - margin)), int(h * 0.5)),  # Mid-right
            (int(w * margin), int(h * (1 - margin))),  # Bottom-left
            (int(w * 0.5), int(h * (1 - margin))),  # Bottom-center
            (int(w * (1 - margin)), int(h * (1 - margin))),  # Bottom-right
        ]

    def add_calibration_point(self, gaze_point: Dict[str, float], screen_point: Tuple[int, int]):
        """Record a calibration point"""
        self.calibration_points.append({
            "gaze": gaze_point,
            "screen": screen_point,
        })
        logger.debug(f"Added calibration point {len(self.calibration_points)}/9")

    def compute_transform(self) -> Optional[Dict]:
        """Compute 2D polynomial transformation from gaze to screen"""
        if len(self.calibration_points) < 4:
            logger.warning(f"Need at least 4 calibration points, have {len(self.calibration_points)}")
            return None

        # Extract gaze and screen coordinates
        gaze_x = np.array([p["gaze"]["x"] for p in self.calibration_points])
        gaze_y = np.array([p["gaze"]["y"] for p in self.calibration_points])
        screen_x = np.array([p["screen"][0] for p in self.calibration_points])
        screen_y = np.array([p["screen"][1] for p in self.calibration_points])

        # Compute polynomial fit (degree 2)
        try:
            # For screen_x = f(gaze_x, gaze_y), use 2D polynomial
            # Simplified: fit separately for x and y
            coef_x = np.polyfit(gaze_x, screen_x, 2)
            coef_y = np.polyfit(gaze_y, screen_y, 2)

            self.transform_matrix = {
                "x": coef_x.tolist(),
                "y": coef_y.tolist(),
                "points_used": len(self.calibration_points),
                "timestamp": datetime.now().isoformat(),
            }

            # Compute error
            pred_x = np.polyval(coef_x, gaze_x)
            pred_y = np.polyval(coef_y, gaze_y)
            rmse_x = np.sqrt(np.mean((pred_x - screen_x) ** 2))
            rmse_y = np.sqrt(np.mean((pred_y - screen_y) ** 2))

            logger.info(
                f"Eye calibration computed: RMSE X={rmse_x:.2f}px, Y={rmse_y:.2f}px"
            )

            self.transform_matrix["rmse_x"] = float(rmse_x)
            self.transform_matrix["rmse_y"] = float(rmse_y)

            return self.transform_matrix
        except Exception as e:
            logger.error(f"Failed to compute calibration transform: {e}")
            return None

    def get_next_point(self) -> Optional[Tuple[int, int]]:
        """Get the next calibration point to show"""
        if len(self.calibration_points) < len(self.points_grid):
            return self.points_grid[len(self.calibration_points)]
        return None

    def reset(self):
        """Reset calibration"""
        self.calibration_points = []
        self.transform_matrix = None

    def is_complete(self) -> bool:
        """Check if calibration is complete"""
        return len(self.calibration_points) >= 9
