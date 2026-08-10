import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import logging
import numpy as np

from .paths import model_path as _model_path

logger = logging.getLogger(__name__)

class HandTracker:
    def __init__(self, model_path: str = None, gpu: bool = False):
        self.model_path = model_path or _model_path("hand_landmarker.task")
        self.gpu = gpu
        self.detector = None
        self.last_detection = None

    def initialize(self) -> bool:
        try:
            base_options = python.BaseOptions(model_asset_path=self.model_path)

            if self.gpu:
                delegate = python.BaseOptions.Delegate.GPU
                base_options.delegate = delegate

            options = vision.HandLandmarkerOptions(
                base_options=base_options,
                num_hands=2,
                min_hand_detection_confidence=0.7,
                min_hand_presence_confidence=0.5,
                min_tracking_confidence=0.5,
                running_mode=vision.RunningMode.IMAGE,
            )

            self.detector = vision.HandLandmarker.create_from_options(options)
            logger.info("HandLandmarker initialized successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to initialize HandLandmarker: {e}")
            return False

    def detect(self, frame: np.ndarray):
        """Detect hand landmarks in frame"""
        if not self.detector:
            return None

        try:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame)
            detection_result = self.detector.detect(mp_image)

            hands = []
            for hand_idx, hand_landmarks in enumerate(detection_result.handedness):
                landmarks = detection_result.hand_landmarks[hand_idx]
                landmark_list = [
                    {"x": lm.x, "y": lm.y, "z": lm.z, "presence": lm.presence}
                    for lm in landmarks
                ]

                handedness = detection_result.handedness[hand_idx][0].display_name
                confidence = detection_result.handedness[hand_idx][0].score

                hands.append({
                    "handedness": handedness,
                    "confidence": confidence,
                    "landmarks": landmark_list,
                })

            self.last_detection = {
                "detected": len(hands) > 0,
                "hand_count": len(hands),
                "hands": hands,
            }
            return self.last_detection
        except Exception as e:
            logger.error(f"Hand detection error: {e}")
            return self.last_detection or {"detected": False, "hand_count": 0, "hands": []}

    def get_index_fingertip(self, hand_idx: int = 0):
        """Get index finger tip position (landmark 8)"""
        if not self.last_detection or not self.last_detection.get("hands"):
            return None
        hands = self.last_detection["hands"]
        if hand_idx >= len(hands):
            return None
        landmarks = hands[hand_idx]["landmarks"]
        if len(landmarks) > 8:
            lm = landmarks[8]
            return {"x": lm["x"], "y": lm["y"], "z": lm["z"]}
        return None

    def get_pinch_distance(self, hand_idx: int = 0, thumb_finger: str = "index"):
        """Calculate pinch distance between thumb and finger (euclidean in 3D)"""
        if not self.last_detection or not self.last_detection.get("hands"):
            return None

        hands = self.last_detection["hands"]
        if hand_idx >= len(hands):
            return None

        landmarks = hands[hand_idx]["landmarks"]

        thumb = landmarks[4]  # Thumb tip
        if thumb_finger == "index":
            finger = landmarks[8]  # Index tip
        elif thumb_finger == "middle":
            finger = landmarks[12]  # Middle tip
        else:
            return None

        distance = np.sqrt(
            (thumb["x"] - finger["x"]) ** 2
            + (thumb["y"] - finger["y"]) ** 2
            + (thumb["z"] - finger["z"]) ** 2
        )
        return distance

    def are_fingers_extended(self, hand_idx: int = 0, fingers: list = None):
        """Check if specific fingers are extended (y position comparison)"""
        if not self.last_detection or not self.last_detection.get("hands"):
            return None

        hands = self.last_detection["hands"]
        if hand_idx >= len(hands):
            return None

        landmarks = hands[hand_idx]["landmarks"]

        # Finger tip indices: 4=thumb, 8=index, 12=middle, 16=ring, 20=pinky
        if fingers is None:
            fingers = ["index", "middle"]

        finger_tips = {
            "thumb": 4,
            "index": 8,
            "middle": 12,
            "ring": 16,
            "pinky": 20,
        }

        extended = {}
        for finger in fingers:
            if finger in finger_tips:
                tip_idx = finger_tips[finger]
                pip_idx = tip_idx - 2  # PIP joint (previous landmark)
                if pip_idx >= 0 and tip_idx < len(landmarks):
                    # Tip below PIP = extended
                    extended[finger] = landmarks[tip_idx]["y"] > landmarks[pip_idx]["y"]

        return extended
