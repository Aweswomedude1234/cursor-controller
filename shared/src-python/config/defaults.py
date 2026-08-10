DEFAULT_SETTINGS = {
    "$schema": "https://getmouse.app/settings-schema/v1",
    "version": 1,
    "general": {"start_on_login": False, "minimize_to_tray": True, "show_overlay": True, "gpu_acceleration": False},
    "hand_tracking": {
        "enabled": True,
        "camera_index": 0,
        "target_fps": 60,
        "min_detection_confidence": 0.7,
        "min_tracking_confidence": 0.5,
        "max_hands": 1,
    },
    "eye_tracking": {"enabled": False, "gaze_blend_weight": 0.3, "calibration_points": 9, "calibration_data": None},
    "cursor": {
        "sensitivity": 1.5,
        "smoothing_factor": 0.5,
        "smoothing_algorithm": "ema",
        "screen_margin_px": 10,
        "acceleration_curve": "linear",
    },
    "gestures": {
        "bindings": [
            {"id": "binding_001", "gesture": "index_tip_move", "action": "move_cursor", "enabled": True, "params": {}},
            {"id": "binding_002", "gesture": "pinch_thumb_index", "action": "left_click", "enabled": True, "params": {"dwell_ms": 80, "threshold": 0.05}},
            {"id": "binding_003", "gesture": "pinch_thumb_middle", "action": "right_click", "enabled": True, "params": {"dwell_ms": 80, "threshold": 0.05}},
            {"id": "binding_004", "gesture": "two_finger_vertical", "action": "scroll", "enabled": True, "params": {"scroll_speed": 3}},
            {"id": "binding_005", "gesture": "two_hand_pinch_zoom", "action": "zoom", "enabled": True, "params": {}},
            {"id": "binding_006", "gesture": "fist", "action": "toggle_mouse", "enabled": True, "params": {}},
        ]
    },
    "calibration": {"hand": {"completed": False, "workspace_bounds": None}, "eye": {"completed": False, "transform_matrix": None, "captured_at": None}},
}
