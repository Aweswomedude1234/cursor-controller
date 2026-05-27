import numpy as np
from typing import List, Dict, Optional, Tuple
import logging

logger = logging.getLogger(__name__)


class HandCalibrator:
    """Calibrate hand workspace bounds"""

    def __init__(self):
        self.calibration_points: List[Dict[str, float]] = []
        self.workspace_bounds = None
        self.min_samples = 50

    def add_sample(self, index_position: Tuple[float, float, float]):
        """Add a hand position sample"""
        self.calibration_points.append({
            "x": index_position[0],
            "y": index_position[1],
            "z": index_position[2],
        })

    def compute_bounds(self) -> Optional[Dict]:
        """Compute normalized workspace bounds from samples"""
        if len(self.calibration_points) < self.min_samples:
            logger.warning(
                f"Not enough samples ({len(self.calibration_points)}/{self.min_samples}) for calibration"
            )
            return None

        xs = [p["x"] for p in self.calibration_points]
        ys = [p["y"] for p in self.calibration_points]
        zs = [p["z"] for p in self.calibration_points]

        self.workspace_bounds = {
            "x_min": min(xs),
            "x_max": max(xs),
            "y_min": min(ys),
            "y_max": max(ys),
            "z_min": min(zs),
            "z_max": max(zs),
            "center_x": np.mean(xs),
            "center_y": np.mean(ys),
            "samples": len(self.calibration_points),
        }

        logger.info(f"Hand calibration computed from {len(self.calibration_points)} samples")
        return self.workspace_bounds

    def normalize_position(self, position: Tuple[float, float, float]) -> Tuple[float, float]:
        """Normalize hand position to 0-1 screen space"""
        if not self.workspace_bounds:
            return (position[0], position[1])

        bounds = self.workspace_bounds
        norm_x = (position[0] - bounds["x_min"]) / (bounds["x_max"] - bounds["x_min"] + 1e-6)
        norm_y = (position[1] - bounds["y_min"]) / (bounds["y_max"] - bounds["y_min"] + 1e-6)

        return (np.clip(norm_x, 0, 1), np.clip(norm_y, 0, 1))

    def reset(self):
        """Reset calibration"""
        self.calibration_points = []
        self.workspace_bounds = None
