import cv2
import asyncio
from queue import Queue
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class CameraCapture:
    def __init__(self, camera_index: int = 0, target_fps: int = 60):
        self.camera_index = camera_index
        self.target_fps = target_fps
        self.cap: Optional[cv2.VideoCapture] = None
        self.is_running = False
        self.frame_queue: Queue = Queue(maxsize=2)
        self.frame_count = 0

    def start(self) -> bool:
        self.cap = cv2.VideoCapture(self.camera_index)
        if not self.cap.isOpened():
            logger.error(f"Failed to open camera at index {self.camera_index}")
            return False

        self.cap.set(cv2.CAP_PROP_FPS, self.target_fps)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)

        width = int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        logger.info(f"Camera opened: {width}x{height} @ {self.target_fps}fps")

        self.is_running = True
        return True

    async def capture_loop(self):
        if not self.cap or not self.is_running:
            return

        while self.is_running:
            ret, frame = self.cap.read()
            if not ret:
                logger.warning("Failed to read frame from camera")
                await asyncio.sleep(0.001)
                continue

            self.frame_count += 1
            try:
                self.frame_queue.put_nowait((frame, self.frame_count))
            except:
                pass  # Drop frame if queue full

            await asyncio.sleep(1 / self.target_fps)

    def get_frame(self):
        """Grab the latest frame directly from the capture device.

        Returns a (frame_bgr, frame_number) tuple, or None if no frame is
        available. Frames come from OpenCV in BGR order.
        """
        if not self.cap or not self.is_running:
            return None
        ret, frame = self.cap.read()
        if not ret:
            return None
        self.frame_count += 1
        return (frame, self.frame_count)

    def stop(self):
        self.is_running = False
        if self.cap:
            self.cap.release()
        logger.info("Camera capture stopped")

    def get_camera_info(self):
        if not self.cap:
            return None
        return {
            "width": int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            "height": int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
            "fps": int(self.cap.get(cv2.CAP_PROP_FPS)),
            "index": self.camera_index,
        }
