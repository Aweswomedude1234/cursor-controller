import logging
import time
from typing import Dict, List, Optional, Tuple

from pynput.mouse import Button, Controller
from pynput.keyboard import Controller as KeyboardController, Key

logger = logging.getLogger(__name__)

# Gestures that carry a screen position usable for cursor movement.
POSITION_GESTURES = {"index_tip_move", "eye_gaze"}


class MouseController:
    def __init__(
        self,
        sensitivity: float = 1.5,
        smoothing_enabled: bool = True,
        screen_width: int = 1920,
        screen_height: int = 1080,
    ):
        self.mouse = Controller()
        self.keyboard = KeyboardController()
        self.sensitivity = sensitivity
        self.smoothing_enabled = smoothing_enabled
        self.screen_width = screen_width
        self.screen_height = screen_height

        self.last_cursor_pos: Optional[Tuple[int, int]] = None
        self.dragging = False

        # Per-gesture state for edge detection and dwell timing.
        self._prev_detected: Dict[str, bool] = {}
        self._hold_start: Dict[str, float] = {}
        self._fired: Dict[str, bool] = {}

    def handle_gesture(
        self,
        gestures: dict,
        bindings: Optional[List[dict]] = None,
        gaze_blend_weight: float = 0.3,
    ):
        """Execute mouse actions driven by the user's configurable bindings.

        `bindings` is settings.gestures.bindings: a list of
        {gesture, action, enabled, params}. Each detected gesture triggers the
        action it is bound to, so rebinding/adding binds in the UI changes
        behavior here with no code changes.
        """
        enabled = [b for b in (bindings or []) if b.get("enabled")]

        # 1) Cursor movement: blend every gesture bound to move_cursor.
        move_gestures = {
            b.get("gesture") for b in enabled if b.get("action") == "move_cursor"
        }
        cursor_pos = self._get_cursor_position(gestures, move_gestures, gaze_blend_weight)
        if cursor_pos:
            self._move_cursor(cursor_pos)

        # 2) Discrete / continuous actions.
        detected_map: Dict[str, bool] = {}
        for binding in enabled:
            gesture = binding.get("gesture")
            action = binding.get("action")
            params = binding.get("params") or {}
            data = gestures.get(gesture, {})
            detected = bool(data.get("detected"))
            detected_map[gesture] = detected or detected_map.get(gesture, False)

            if action in ("move_cursor", "none"):
                continue

            rising = detected and not self._prev_detected.get(gesture, False)

            if action == "left_click":
                self._click_with_dwell(gesture, detected, Button.left, params)
            elif action == "right_click":
                self._click_with_dwell(gesture, detected, Button.right, params)
            elif action == "middle_click":
                self._click_with_dwell(gesture, detected, Button.middle, params)
            elif action == "double_click":
                if rising:
                    self._safe(lambda: self.mouse.click(Button.left, 2))
            elif action == "scroll":
                if detected:
                    self._scroll_from(data, params)
            elif action == "zoom":
                if detected:
                    self._zoom_from(data)
            elif action == "drag_start":
                if rising and not self.dragging:
                    self._safe(lambda: self.mouse.press(Button.left))
                    self.dragging = True
            elif action == "drag_end":
                if rising and self.dragging:
                    self._safe(lambda: self.mouse.release(Button.left))
                    self.dragging = False

        self._prev_detected = detected_map

    def _get_cursor_position(
        self, gestures: dict, move_gestures: set, gaze_blend_weight: float
    ) -> Optional[Tuple[int, int]]:
        hand_pos = None
        eye_pos = None

        if "index_tip_move" in move_gestures:
            hand = gestures.get("index_tip_move", {})
            if hand.get("detected") and hand.get("position"):
                p = hand["position"]
                hand_pos = self._clamp_cursor(
                    (
                        int(p["x"] * self.screen_width * self.sensitivity),
                        int(p["y"] * self.screen_height * self.sensitivity),
                    )
                )

        if "eye_gaze" in move_gestures:
            eye = gestures.get("eye_gaze", {})
            if eye.get("detected") and eye.get("gaze_point"):
                p = eye["gaze_point"]
                eye_pos = self._clamp_cursor(
                    (
                        int(p["x"] * self.screen_width * self.sensitivity),
                        int(p["y"] * self.screen_height * self.sensitivity),
                    )
                )

        if hand_pos and eye_pos:
            return self._clamp_cursor(
                (
                    int(hand_pos[0] * (1 - gaze_blend_weight) + eye_pos[0] * gaze_blend_weight),
                    int(hand_pos[1] * (1 - gaze_blend_weight) + eye_pos[1] * gaze_blend_weight),
                )
            )
        return hand_pos or eye_pos

    def _move_cursor(self, pos: Tuple[int, int]):
        if self.last_cursor_pos and self.smoothing_enabled:
            alpha = 0.3
            pos = (
                int(self.last_cursor_pos[0] * (1 - alpha) + pos[0] * alpha),
                int(self.last_cursor_pos[1] * (1 - alpha) + pos[1] * alpha),
            )
        if self._safe(lambda: setattr(self.mouse, "position", pos)):
            self.last_cursor_pos = pos

    def _click_with_dwell(self, gesture: str, detected: bool, button: Button, params: dict):
        dwell = (params.get("dwell_ms", 0) or 0) / 1000.0
        if not detected:
            self._hold_start.pop(gesture, None)
            self._fired.pop(gesture, None)
            return
        now = time.time()
        self._hold_start.setdefault(gesture, now)
        if not self._fired.get(gesture) and (now - self._hold_start[gesture]) >= dwell:
            self._safe(lambda: self.mouse.click(button))
            self._fired[gesture] = True

    def _scroll_from(self, data: dict, params: dict):
        speed = params.get("scroll_speed", 3)
        direction = 1 if data.get("direction") == "up" else -1
        self._safe(lambda: self.mouse.scroll(0, direction * speed))

    def _zoom_from(self, data: dict):
        direction = 1 if data.get("direction") == "zoom_in" else -1

        def do_zoom():
            self.keyboard.press(Key.ctrl)
            self.mouse.scroll(0, direction)
            self.keyboard.release(Key.ctrl)

        self._safe(do_zoom)

    def _clamp_cursor(self, pos: Tuple[int, int]) -> Tuple[int, int]:
        return (
            max(0, min(pos[0], self.screen_width - 1)),
            max(0, min(pos[1], self.screen_height - 1)),
        )

    def _safe(self, fn) -> bool:
        try:
            fn()
            return True
        except Exception as e:
            logger.error(f"Mouse/keyboard action failed: {e}")
            return False

    def update_screen_size(self, width: int, height: int):
        self.screen_width = width
        self.screen_height = height
