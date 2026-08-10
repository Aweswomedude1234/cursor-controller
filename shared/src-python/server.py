import asyncio
import base64
import json
import logging
from typing import Optional, List
import cv2
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from tracker import (
    CameraCapture,
    HandTracker,
    EyeTracker,
    GestureEngine,
    MouseController,
    CursorSmoother,
)
from config import SettingsManager
from calibration import HandCalibrator, EyeCalibrator

# Setup logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(title="MOUSE Backend", version="0.1.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
class AppState:
    def __init__(self):
        self.settings = SettingsManager()
        self.camera = CameraCapture(
            camera_index=self.settings.get("hand_tracking.camera_index", 0),
            target_fps=self.settings.get("hand_tracking.target_fps", 60),
        )
        self.hand_tracker = HandTracker()
        self.eye_tracker = EyeTracker()
        self.gesture_engine = GestureEngine()
        self.mouse_controller = MouseController()
        self.cursor_smoother = CursorSmoother(
            alpha=self.settings.get("cursor.smoothing_factor", 0.5)
        )
        self.hand_calibrator = HandCalibrator()
        self.eye_calibrator = EyeCalibrator()

        self.is_tracking = False
        self.ws_clients: List[WebSocket] = []

        # Calibration modes
        self.calibration_mode = None

        # Whether mouse control is paused (the "turn off MOUSE" state). The
        # camera + preview keep running so the UI can show the paused status.
        self.paused = False
        self._prev_toggle = False
        self._last_preview_ts = 0.0

app_state = AppState()

# ============ Initialization ============

@app.on_event("startup")
async def startup():
    logger.info("MOUSE backend starting up...")
    hand_init = app_state.hand_tracker.initialize()
    if not hand_init:
        logger.warning("Hand tracking initialization failed - continuing without hand tracking")

    eye_init = app_state.eye_tracker.initialize()
    if not eye_init:
        logger.warning("Eye tracking initialization failed - continuing without eye tracking")

    if app_state.camera.start():
        app_state.is_tracking = True
        # Start the main tracking loop now that the camera is live. Starting it
        # here (rather than at import/main time) avoids racing the is_tracking
        # flag, which would otherwise let the loop exit immediately.
        asyncio.create_task(tracking_loop())
        logger.info("All systems initialized successfully")
    else:
        logger.error("Failed to start camera")
        app_state.is_tracking = False


@app.on_event("shutdown")
async def shutdown():
    logger.info("Shutting down...")
    app_state.is_tracking = False
    app_state.camera.stop()


# ============ REST Endpoints ============

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "tracking": app_state.is_tracking,
        "paused": app_state.paused,
        "camera": app_state.camera.get_camera_info(),
    }


@app.post("/tracking/toggle")
async def toggle_tracking():
    """Pause/resume mouse control (the "turn MOUSE off" switch)."""
    app_state.paused = not app_state.paused
    return {"paused": app_state.paused}


@app.post("/tracking/pause")
async def pause_tracking():
    app_state.paused = True
    return {"paused": True}


@app.post("/tracking/resume")
async def resume_tracking():
    app_state.paused = False
    return {"paused": False}


@app.get("/settings")
async def get_settings():
    return app_state.settings.get_all()


@app.patch("/settings/{key}")
async def update_setting(key: str, value: dict):
    success = app_state.settings.set(key, value.get("value"))
    return {"success": success, "settings": app_state.settings.get_all()}


@app.post("/settings")
async def set_all_settings(settings: dict):
    success = app_state.settings.update(settings)
    return {"success": success}


@app.post("/calibration/hand/start")
async def start_hand_calibration():
    app_state.calibration_mode = "hand"
    app_state.hand_calibrator.reset()
    logger.info("Hand calibration started")
    return {"status": "started"}


@app.post("/calibration/hand/stop")
async def stop_hand_calibration():
    bounds = app_state.hand_calibrator.compute_bounds()
    app_state.calibration_mode = None
    success = app_state.settings.set("calibration.hand.completed", True)
    success = success and app_state.settings.set("calibration.hand.workspace_bounds", bounds)
    logger.info(f"Hand calibration stopped: {bounds}")
    return {"status": "stopped", "bounds": bounds, "success": success}


@app.post("/calibration/eye/start")
async def start_eye_calibration():
    app_state.calibration_mode = "eye"
    app_state.eye_calibrator.reset()
    logger.info("Eye calibration started")
    next_point = app_state.eye_calibrator.get_next_point()
    return {"status": "started", "next_point": next_point}


@app.post("/calibration/eye/capture-point")
async def capture_eye_point(data: dict):
    gaze_point = data.get("gaze_point", {})
    screen_point = data.get("screen_point", (0, 0))
    app_state.eye_calibrator.add_calibration_point(gaze_point, screen_point)

    if app_state.eye_calibrator.is_complete():
        transform = app_state.eye_calibrator.compute_transform()
        app_state.settings.set("calibration.eye.completed", True)
        app_state.settings.set("calibration.eye.transform_matrix", transform)
        if transform:
            app_state.eye_tracker.set_calibration(transform)
        logger.info("Eye calibration complete")
        return {"status": "complete", "transform": transform}
    else:
        next_point = app_state.eye_calibrator.get_next_point()
        return {"status": "next_point", "next_point": next_point}


@app.post("/calibration/eye/stop")
async def stop_eye_calibration():
    app_state.calibration_mode = None
    logger.info("Eye calibration stopped")
    return {"status": "stopped"}


# ============ WebSocket ============

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    app_state.ws_clients.append(websocket)
    logger.info(f"WebSocket connected, total clients: {len(app_state.ws_clients)}")

    try:
        while True:
            # Receive client messages (for future use)
            data = await asyncio.wait_for(websocket.receive_text(), timeout=0.1)
            # Could handle client commands here
    except asyncio.TimeoutError:
        pass
    except WebSocketDisconnect:
        app_state.ws_clients.remove(websocket)
        logger.info(f"WebSocket disconnected, remaining clients: {len(app_state.ws_clients)}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        if websocket in app_state.ws_clients:
            app_state.ws_clients.remove(websocket)


async def broadcast_frame(frame_data: dict):
    """Broadcast tracking frame to all connected WebSocket clients"""
    if not app_state.ws_clients:
        return

    message = json.dumps({
        "type": "tracking_frame",
        "payload": frame_data,
    })

    disconnected = []
    for client in app_state.ws_clients:
        try:
            await client.send_text(message)
        except Exception as e:
            logger.debug(f"Failed to send frame to client: {e}")
            disconnected.append(client)

    for client in disconnected:
        if client in app_state.ws_clients:
            app_state.ws_clients.remove(client)


# ============ Detection → overlay helpers ============

PREVIEW_WIDTH = 480       # downscaled width for the live preview JPEG
PREVIEW_QUALITY = 60      # JPEG quality
PREVIEW_INTERVAL = 1 / 18  # seconds between preview frames (~18 fps)


def _bbox_from_landmarks(landmarks, pad: float = 0.04):
    """Return a normalized [x0, y0, x1, y1] box around landmarks (0..1)."""
    xs = [lm["x"] if isinstance(lm, dict) else lm.x for lm in landmarks]
    ys = [lm["y"] if isinstance(lm, dict) else lm.y for lm in landmarks]
    x0, x1 = min(xs) - pad, max(xs) + pad
    y0, y1 = min(ys) - pad, max(ys) + pad
    return [
        round(max(0.0, x0), 4),
        round(max(0.0, y0), 4),
        round(min(1.0, x1), 4),
        round(min(1.0, y1), 4),
    ]


def _encode_preview(frame_bgr) -> Optional[str]:
    """Downscale + JPEG-encode a BGR frame into a data URI, or None on failure."""
    try:
        h, w = frame_bgr.shape[:2]
        if w > PREVIEW_WIDTH:
            scale = PREVIEW_WIDTH / float(w)
            frame_bgr = cv2.resize(frame_bgr, (PREVIEW_WIDTH, int(h * scale)))
        ok, buf = cv2.imencode(
            ".jpg", frame_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), PREVIEW_QUALITY]
        )
        if not ok:
            return None
        b64 = base64.b64encode(buf.tobytes()).decode("ascii")
        return f"data:image/jpeg;base64,{b64}"
    except Exception as e:
        logger.debug(f"Preview encode failed: {e}")
        return None


# ============ Main tracking loop ============

async def tracking_loop():
    """Main gesture tracking and mouse control loop"""
    import time

    while app_state.is_tracking:
        frame = app_state.camera.get_frame()
        if frame is None:
            await asyncio.sleep(0.005)
            continue

        frame_bgr, frame_num = frame
        # MediaPipe expects RGB; OpenCV gives us BGR.
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)

        eye_enabled = app_state.settings.get("eye_tracking.enabled", False)
        mode = "eye" if eye_enabled else "hand"

        # Run detections
        hand_detection = app_state.hand_tracker.detect(frame_rgb) or {
            "detected": False, "hand_count": 0, "hands": []
        }
        eye_detection = app_state.eye_tracker.detect(frame_rgb) if eye_enabled else None

        # Process hand calibration
        if app_state.calibration_mode == "hand" and hand_detection.get("detected"):
            if hand_detection["hand_count"] > 0:
                index_pos = app_state.hand_tracker.get_index_fingertip(0)
                if index_pos:
                    app_state.hand_calibrator.add_sample(
                        (index_pos["x"], index_pos["y"], index_pos["z"])
                    )

        # Process gestures
        gestures = app_state.gesture_engine.process(hand_detection, eye_detection)

        # "Turn off MOUSE" gesture: any binding whose action is toggle_mouse.
        bindings = app_state.settings.get("gestures.bindings", [])
        toggle_now = any(
            b.get("enabled")
            and b.get("action") == "toggle_mouse"
            and gestures.get(b.get("gesture"), {}).get("detected")
            for b in bindings
        )
        if toggle_now and not app_state._prev_toggle:
            app_state.paused = not app_state.paused
            logger.info(f"MOUSE {'paused' if app_state.paused else 'resumed'} via gesture")
        app_state._prev_toggle = toggle_now

        # Control mouse using the user's configurable gesture bindings
        if app_state.calibration_mode != "hand" and not app_state.paused:
            gaze_blend = app_state.settings.get("eye_tracking.gaze_blend_weight", 0.3)
            app_state.mouse_controller.sensitivity = app_state.settings.get(
                "cursor.sensitivity", 1.5
            )
            app_state.mouse_controller.smoothing_enabled = (
                app_state.settings.get("cursor.smoothing_factor", 0.5) > 0
            )
            app_state.mouse_controller.handle_gesture(
                gestures, bindings=bindings, gaze_blend_weight=gaze_blend
            )

        # ---- Build overlay detections (normalized boxes + labels) ----
        active_gesture = app_state.gesture_engine.get_active_gesture()
        detections = []

        for hand in hand_detection.get("hands", []):
            label = hand.get("handedness", "Hand")
            if active_gesture:
                label = f"{label} · {active_gesture.replace('_', ' ')}"
            detections.append({
                "kind": "hand",
                "box": _bbox_from_landmarks(hand["landmarks"]),
                "label": label,
                "score": round(float(hand.get("confidence", 0.0)), 2),
            })

        eyes = []
        if eye_detection and eye_detection.get("detected"):
            face_landmarks = eye_detection.get("landmarks")
            if face_landmarks:
                detections.append({
                    "kind": "face",
                    "box": _bbox_from_landmarks(face_landmarks, pad=0.02),
                    "label": "Face",
                    "score": 1.0,
                })
            for iris in (eye_detection.get("left_iris"), eye_detection.get("right_iris")):
                if iris:
                    eyes.append({"x": round(float(iris["x"]), 4), "y": round(float(iris["y"]), 4)})

        # ---- Assemble payload ----
        payload = {
            "mode": mode,
            "paused": app_state.paused,
            "hand_detected": hand_detection.get("detected", False),
            "hand_count": hand_detection.get("hand_count", 0),
            "active_gesture": active_gesture,
            "gaze_detected": bool(eye_detection.get("detected")) if eye_detection else False,
            "detections": detections,
            "eyes": eyes,
        }

        if hand_detection.get("detected") and hand_detection["hand_count"] > 0:
            landmarks = hand_detection["hands"][0]["landmarks"]
            payload["landmarks_normalized"] = [
                [lm["x"], lm["y"], lm["z"]] for lm in landmarks
            ]

        # ---- Throttled live preview ----
        now = time.time()
        if app_state.ws_clients and (now - app_state._last_preview_ts) >= PREVIEW_INTERVAL:
            preview = _encode_preview(frame_bgr)
            if preview:
                payload["frame"] = preview
            app_state._last_preview_ts = now

        await broadcast_frame(payload)
        await asyncio.sleep(0.001)


@app.get("/start-tracking")
async def start_tracking():
    if not app_state.is_tracking:
        app_state.is_tracking = True
        asyncio.create_task(tracking_loop())
    return {"status": "tracking started"}


# ============ Main ============

if __name__ == "__main__":
    # The tracking loop is started by the FastAPI startup event.
    uvicorn.run(app, host="127.0.0.1", port=9842, log_level="info")
