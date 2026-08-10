import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import logging
import numpy as np

from .paths import model_path as _model_path

logger = logging.getLogger(__name__)

class EyeTracker:
    def __init__(self, model_path: str = None, gpu: bool = False):
        self.model_path = model_path or _model_path("face_landmarker.task")
        self.gpu = gpu
        self.detector = None
        self.last_detection = None
        self.calibration_matrix = None

    def initialize(self) -> bool:
        try:
            base_options = python.BaseOptions(model_asset_path=self.model_path)

            if self.gpu:
                base_options.delegate = python.BaseOptions.Delegate.GPU

            options = vision.FaceLandmarkerOptions(
                base_options=base_options,
                output_face_blendshapes=False,
                output_facial_transformation_matrixes=False,
                running_mode=vision.RunningMode.IMAGE,
            )

            self.detector = vision.FaceLandmarker.create_from_options(options)
            logger.info("FaceLandmarker initialized successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to initialize FaceLandmarker: {e}")
            return False

    def detect(self, frame: np.ndarray):
        """Detect face and iris landmarks"""
        if not self.detector:
            return None

        try:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame)
            detection_result = self.detector.detect(mp_image)

            if not detection_result.face_landmarks:
                return {"detected": False, "gaze_point": None, "left_iris": None, "right_iris": None}

            landmarks = detection_result.face_landmarks[0]

            # Iris landmarks: 468-471 (left), 473-477 (right)
            left_iris = self._get_iris_point(landmarks, 468)
            right_iris = self._get_iris_point(landmarks, 473)

            # Gaze point blending left + right
            gaze_point = self._estimate_gaze(landmarks, left_iris, right_iris)

            self.last_detection = {
                "detected": True,
                "gaze_point": gaze_point,
                "left_iris": left_iris,
                "right_iris": right_iris,
                "landmarks": landmarks,
            }
            return self.last_detection
        except Exception as e:
            logger.error(f"Eye detection error: {e}")
            return {"detected": False, "gaze_point": None, "left_iris": None, "right_iris": None}

    def _get_iris_point(self, landmarks, start_idx: int):
        """Get iris center point from 5 iris landmarks"""
        iris_landmarks = landmarks[start_idx : start_idx + 5]
        xs = [lm.x for lm in iris_landmarks]
        ys = [lm.y for lm in iris_landmarks]
        return {"x": np.mean(xs), "y": np.mean(ys)}

    def _estimate_gaze(self, landmarks, left_iris, right_iris):
        """Estimate gaze point from iris offset relative to eye corners"""
        if not left_iris or not right_iris:
            return None

        # Eye corners: 33/133 (left eye), 362/263 (right eye)
        left_eye_inner = landmarks[33]  # Left eye inner corner
        left_eye_outer = landmarks[133]  # Left eye outer corner
        right_eye_inner = landmarks[362]  # Right eye inner corner
        right_eye_outer = landmarks[263]  # Right eye outer corner

        # Normalized iris position in eye rectangle (0-1)
        left_eye_width = abs(left_eye_outer.x - left_eye_inner.x) or 0.001
        left_eye_height = abs(left_eye_outer.y - left_eye_inner.y) or 0.001

        left_iris_norm_x = (left_iris["x"] - left_eye_inner.x) / left_eye_width
        left_iris_norm_y = (left_iris["y"] - left_eye_inner.y) / left_eye_height

        right_eye_width = abs(right_eye_outer.x - right_eye_inner.x) or 0.001
        right_eye_height = abs(right_eye_outer.y - right_eye_inner.y) or 0.001

        right_iris_norm_x = (right_iris["x"] - right_eye_inner.x) / right_eye_width
        right_iris_norm_y = (right_iris["y"] - right_eye_inner.y) / right_eye_height

        # Average both eyes
        gaze_x = (left_iris_norm_x + right_iris_norm_x) / 2
        gaze_y = (left_iris_norm_y + right_iris_norm_y) / 2

        # Clamp to valid range
        gaze_x = np.clip(gaze_x, -0.5, 1.5)
        gaze_y = np.clip(gaze_y, -0.5, 1.5)

        return {"x": gaze_x, "y": gaze_y}

    def set_calibration(self, matrix):
        """Set calibration matrix for gaze-to-screen mapping"""
        self.calibration_matrix = matrix

    def screen_gaze_point(self, screen_width: int, screen_height: int):
        """Convert normalized gaze to screen coordinates"""
        if not self.last_detection or not self.last_detection["gaze_point"]:
            return None

        gaze = self.last_detection["gaze_point"]

        if self.calibration_matrix is not None:
            # Apply polynomial calibration
            x = np.polyval(self.calibration_matrix["x"], gaze["x"])
            y = np.polyval(self.calibration_matrix["y"], gaze["y"])
        else:
            # Simple linear mapping
            x = gaze["x"] * screen_width
            y = gaze["y"] * screen_height

        return {"x": int(np.clip(x, 0, screen_width)), "y": int(np.clip(y, 0, screen_height))}
