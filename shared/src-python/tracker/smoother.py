import numpy as np
from typing import Tuple, Optional
from collections import deque

class CursorSmoother:
    """Exponential Moving Average filter for cursor smoothing"""

    def __init__(self, alpha: float = 0.5):
        self.alpha = alpha
        self.last_position: Optional[Tuple[float, float]] = None

    def smooth(self, position: Tuple[float, float]) -> Tuple[int, int]:
        if self.last_position is None:
            self.last_position = position
            return (int(position[0]), int(position[1]))

        smoothed_x = self.last_position[0] * (1 - self.alpha) + position[0] * self.alpha
        smoothed_y = self.last_position[1] * (1 - self.alpha) + position[1] * self.alpha

        self.last_position = (smoothed_x, smoothed_y)
        return (int(smoothed_x), int(smoothed_y))

    def reset(self):
        self.last_position = None


class KalmanFilterCursor:
    """Kalman filter for cursor smoothing (optional, more complex but better)"""

    def __init__(self, process_variance: float = 0.01, measurement_variance: float = 0.1):
        self.process_variance = process_variance
        self.measurement_variance = measurement_variance
        self.estimate = None
        self.estimate_error = 1.0

    def smooth(self, measurement: Tuple[float, float]) -> Tuple[int, int]:
        if self.estimate is None:
            self.estimate = measurement
            return (int(measurement[0]), int(measurement[1]))

        # 1D Kalman filter applied to both x and y separately
        kalman_gain = self.estimate_error / (self.estimate_error + self.measurement_variance)
        self.estimate = (
            self.estimate[0] + kalman_gain * (measurement[0] - self.estimate[0]),
            self.estimate[1] + kalman_gain * (measurement[1] - self.estimate[1]),
        )
        self.estimate_error = (1 - kalman_gain) * self.estimate_error + self.process_variance

        return (int(self.estimate[0]), int(self.estimate[1]))

    def reset(self):
        self.estimate = None
        self.estimate_error = 1.0
