import numpy as np
from typing import Dict, Optional, List
import logging

logger = logging.getLogger(__name__)

class GestureEngine:
    def __init__(self, sensitivity: float = 1.0):
        self.sensitivity = sensitivity
        self.gesture_thresholds = {
            "pinch_thumb_index": 0.05,
            "pinch_thumb_middle": 0.05,
            "two_finger_vertical": 0.1,
            "two_hand_spread": 0.3,
        }
        self.last_gestures: Dict[str, dict] = {}
        self.frame_history = []
        self.max_history = 10

    def process(self, hand_detections: dict, eye_detection: Optional[dict] = None):
        """Process hand + eye data into gestures"""
        current_gestures = {}

        if hand_detections.get("detected"):
            hands = hand_detections.get("hands", [])

            # Single hand gestures
            if len(hands) >= 1:
                hand = hands[0]
                landmarks = hand["landmarks"]

                # Index tip movement (always active when hand detected)
                current_gestures["index_tip_move"] = {
                    "detected": True,
                    "confidence": hand["confidence"],
                    "position": {
                        "x": landmarks[8]["x"],
                        "y": landmarks[8]["y"],
                        "z": landmarks[8]["z"],
                    },
                }

                # Pinch detection
                pinch_distance_index = self._euclidean_distance(
                    landmarks[4], landmarks[8]  # thumb, index
                )
                pinch_distance_middle = self._euclidean_distance(
                    landmarks[4], landmarks[12]  # thumb, middle
                )

                if pinch_distance_index < self.gesture_thresholds["pinch_thumb_index"]:
                    current_gestures["pinch_thumb_index"] = {
                        "detected": True,
                        "confidence": 1.0 - pinch_distance_index,
                        "distance": pinch_distance_index,
                    }

                if pinch_distance_middle < self.gesture_thresholds["pinch_thumb_middle"]:
                    current_gestures["pinch_thumb_middle"] = {
                        "detected": True,
                        "confidence": 1.0 - pinch_distance_middle,
                        "distance": pinch_distance_middle,
                    }

                # Static finger-pose gestures (fist / peace / thumbs up)
                idx_up = self._finger_extended(landmarks, 8, 6)
                mid_up = self._finger_extended(landmarks, 12, 10)
                ring_up = self._finger_extended(landmarks, 16, 14)
                pinky_up = self._finger_extended(landmarks, 20, 18)
                thumb_up = self._finger_extended(landmarks, 4, 2)

                if not any([idx_up, mid_up, ring_up, pinky_up, thumb_up]):
                    current_gestures["fist"] = {"detected": True, "confidence": 0.9}
                elif idx_up and mid_up and not ring_up and not pinky_up:
                    current_gestures["peace_sign"] = {"detected": True, "confidence": 0.9}
                elif thumb_up and not any([idx_up, mid_up, ring_up, pinky_up]):
                    current_gestures["thumbs_up"] = {"detected": True, "confidence": 0.9}

                # Two-finger vertical swipe (scroll)
                index_extended = landmarks[8]["y"] > landmarks[6]["y"]
                middle_extended = landmarks[12]["y"] > landmarks[10]["y"]

                if index_extended and middle_extended:
                    # Both fingers extended - check if moving vertically
                    if len(self.frame_history) > 3:
                        prev_landmarks = self.frame_history[-3][0]
                        current_y_avg = (landmarks[8]["y"] + landmarks[12]["y"]) / 2
                        prev_y_avg = (prev_landmarks[8]["y"] + prev_landmarks[12]["y"]) / 2
                        y_delta = prev_y_avg - current_y_avg

                        if abs(y_delta) > 0.02:
                            current_gestures["two_finger_vertical"] = {
                                "detected": True,
                                "confidence": min(abs(y_delta) * 10, 1.0),
                                "direction": "up" if y_delta > 0 else "down",
                                "velocity": y_delta,
                            }

            # Two-hand gestures
            if len(hands) >= 2:
                hand1 = hands[0]["landmarks"]
                hand2 = hands[1]["landmarks"]

                # Distance between index fingertips
                hand_distance = self._euclidean_distance(hand1[8], hand2[8])

                if len(self.frame_history) > 3:
                    prev_hand1 = self.frame_history[-3][0]
                    prev_hand2 = self.frame_history[-3][1]
                    prev_distance = self._euclidean_distance(prev_hand1[8], prev_hand2[8])
                    distance_delta = prev_distance - hand_distance

                    if abs(distance_delta) > 0.05:
                        current_gestures["two_hand_pinch_zoom"] = {
                            "detected": True,
                            "confidence": min(abs(distance_delta) * 5, 1.0),
                            "direction": "zoom_in" if distance_delta > 0 else "zoom_out",
                            "distance": hand_distance,
                            "delta": distance_delta,
                        }

        # Eye tracking
        if eye_detection and eye_detection.get("detected"):
            current_gestures["eye_gaze"] = {
                "detected": True,
                "confidence": 0.8,
                "gaze_point": eye_detection.get("gaze_point"),
            }

        # Update history
        if hand_detections.get("detected"):
            hands = hand_detections.get("hands", [])
            hand1_landmarks = hands[0]["landmarks"] if len(hands) > 0 else None
            hand2_landmarks = hands[1]["landmarks"] if len(hands) > 1 else None
            self.frame_history.append((hand1_landmarks, hand2_landmarks))
            if len(self.frame_history) > self.max_history:
                self.frame_history.pop(0)

        self.last_gestures = current_gestures
        return current_gestures

    def _finger_extended(self, landmarks, tip_idx: int, pip_idx: int) -> bool:
        """Orientation-independent: a finger is extended when its tip is farther
        from the wrist than its middle (pip) joint."""
        wrist = landmarks[0]
        return self._euclidean_distance(landmarks[tip_idx], wrist) > self._euclidean_distance(
            landmarks[pip_idx], wrist
        )

    def _euclidean_distance(self, point1: dict, point2: dict) -> float:
        """Calculate 3D euclidean distance"""
        return np.sqrt(
            (point1["x"] - point2["x"]) ** 2
            + (point1["y"] - point2["y"]) ** 2
            + (point1["z"] - point2["z"]) ** 2
        )

    def get_active_gesture(self) -> Optional[str]:
        """Get the most confident detected gesture"""
        detected = [
            (name, data) for name, data in self.last_gestures.items() if data.get("detected")
        ]

        if not detected:
            return None

        # Prioritize gestures
        priority = [
            "pinch_thumb_index",
            "pinch_thumb_middle",
            "two_finger_vertical",
            "two_hand_pinch_zoom",
            "index_tip_move",
        ]

        for gesture_name in priority:
            for name, data in detected:
                if name == gesture_name:
                    return gesture_name

        return detected[0][0] if detected else None
