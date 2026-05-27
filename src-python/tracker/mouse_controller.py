import pynput
from pynput.mouse import Controller, Button
from typing import Dict, Optional, Tuple
import logging
import time

logger = logging.getLogger(__name__)

class MouseController:
    def __init__(
        self,
        sensitivity: float = 1.5,
        smoothing_enabled: bool = True,
        screen_width: int = 1920,
        screen_height: int = 1080,
    ):
        self.mouse = Controller()
        self.sensitivity = sensitivity
        self.smoothing_enabled = smoothing_enabled
        self.screen_width = screen_width
        self.screen_height = screen_height

        self.last_cursor_pos = None
        self.click_state = {"left": False, "right": False}
        self.click_dwell_time = {"left": 0, "right": 0}
        self.dwell_threshold = 0.08  # 80ms

        self.gesture_bindings: Dict[str, str] = {
            "index_tip_move": "move_cursor",
            "pinch_thumb_index": "left_click",
            "pinch_thumb_middle": "right_click",
            "two_finger_vertical": "scroll",
            "two_hand_pinch_zoom": "zoom",
            "eye_gaze": "move_cursor_gaze",
        }

    def handle_gesture(self, gestures: dict, gaze_blend_weight: float = 0.3):
        """Process gestures and execute mouse actions"""
        # Handle cursor movement (hand + eye blend)
        cursor_pos = self._get_cursor_position(gestures, gaze_blend_weight)
        if cursor_pos:
            self._move_cursor(cursor_pos)

        # Handle clicks with dwell detection
        if gestures.get("pinch_thumb_index", {}).get("detected"):
            self._handle_click("left", duration=gestures["pinch_thumb_index"].get("distance", 0))
        else:
            self._release_click("left")

        if gestures.get("pinch_thumb_middle", {}).get("detected"):
            self._handle_click("right", duration=gestures["pinch_thumb_middle"].get("distance", 0))
        else:
            self._release_click("right")

        # Handle scroll
        if gestures.get("two_finger_vertical", {}).get("detected"):
            scroll_data = gestures["two_finger_vertical"]
            direction = 1 if scroll_data.get("direction") == "up" else -1
            velocity = abs(scroll_data.get("velocity", 0.01)) * 5
            self._scroll(int(direction * velocity))

        # Handle zoom
        if gestures.get("two_hand_pinch_zoom", {}).get("detected"):
            zoom_data = gestures["two_hand_pinch_zoom"]
            direction = 1 if zoom_data.get("direction") == "zoom_in" else -1
            self._zoom(direction)

    def _get_cursor_position(
        self, gestures: dict, gaze_blend_weight: float = 0.3
    ) -> Optional[Tuple[int, int]]:
        """Get cursor position from hand + eye blend"""
        hand_pos = None
        eye_pos = None

        # Hand position from index fingertip
        if gestures.get("index_tip_move", {}).get("detected"):
            hand_data = gestures["index_tip_move"]["position"]
            hand_pos = (
                int(hand_data["x"] * self.screen_width * self.sensitivity),
                int(hand_data["y"] * self.screen_height * self.sensitivity),
            )
            hand_pos = self._clamp_cursor(hand_pos)

        # Eye position
        if gestures.get("eye_gaze", {}).get("detected"):
            eye_data = gestures["eye_gaze"]["gaze_point"]
            if eye_data:
                eye_pos = (
                    int(eye_data["x"] * self.screen_width * self.sensitivity),
                    int(eye_data["y"] * self.screen_height * self.sensitivity),
                )
                eye_pos = self._clamp_cursor(eye_pos)

        # Blend hand + eye
        if hand_pos and eye_pos:
            blended_x = int(
                hand_pos[0] * (1 - gaze_blend_weight) + eye_pos[0] * gaze_blend_weight
            )
            blended_y = int(
                hand_pos[1] * (1 - gaze_blend_weight) + eye_pos[1] * gaze_blend_weight
            )
            return self._clamp_cursor((blended_x, blended_y))

        return hand_pos or eye_pos

    def _move_cursor(self, pos: Tuple[int, int]):
        """Move cursor with smoothing"""
        if not self.last_cursor_pos:
            self.mouse.position = pos
            self.last_cursor_pos = pos
            return

        if self.smoothing_enabled:
            # Simple exponential moving average
            alpha = 0.3
            smoothed_x = int(self.last_cursor_pos[0] * (1 - alpha) + pos[0] * alpha)
            smoothed_y = int(self.last_cursor_pos[1] * (1 - alpha) + pos[1] * alpha)
            pos = (smoothed_x, smoothed_y)

        try:
            self.mouse.position = pos
            self.last_cursor_pos = pos
        except Exception as e:
            logger.error(f"Failed to move cursor: {e}")

    def _handle_click(self, button: str, duration: float = 0):
        """Dwell-based click detection"""
        is_pressed = button in self.click_state and self.click_state[button]

        if not is_pressed:
            # Gesture just started
            self.click_state[button] = True
            self.click_dwell_time[button] = time.time()
        else:
            # Check if dwell threshold reached
            dwell = time.time() - self.click_dwell_time[button]
            if dwell >= self.dwell_threshold and not is_pressed:
                self._click(button)

    def _release_click(self, button: str):
        """Release click if active"""
        self.click_state[button] = False
        self.click_dwell_time[button] = 0

    def _click(self, button: str = "left"):
        """Perform a mouse click"""
        try:
            btn = Button.left if button == "left" else Button.right
            self.mouse.click(btn)
            logger.debug(f"{button.capitalize()} click")
        except Exception as e:
            logger.error(f"Failed to click: {e}")

    def _scroll(self, amount: int):
        """Scroll the mouse wheel"""
        try:
            self.mouse.scroll(0, amount)
        except Exception as e:
            logger.error(f"Failed to scroll: {e}")

    def _zoom(self, direction: int):
        """Zoom using Ctrl+scroll"""
        try:
            # This would require keyboard control, simplified here
            # In production, use pynput.keyboard for Ctrl key
            self.mouse.scroll(0, direction * 3)
        except Exception as e:
            logger.error(f"Failed to zoom: {e}")

    def _clamp_cursor(self, pos: Tuple[int, int]) -> Tuple[int, int]:
        """Clamp cursor position to screen bounds"""
        x = max(0, min(pos[0], self.screen_width - 1))
        y = max(0, min(pos[1], self.screen_height - 1))
        return (x, y)

    def update_screen_size(self, width: int, height: int):
        """Update screen dimensions"""
        self.screen_width = width
        self.screen_height = height

    def set_gesture_binding(self, gesture: str, action: str):
        """Update gesture to action binding"""
        self.gesture_bindings[gesture] = action
