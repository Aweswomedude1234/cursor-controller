export interface Detection {
  kind: 'hand' | 'face';
  /** Normalized [x0, y0, x1, y1] in 0..1 image space. */
  box: [number, number, number, number];
  label: string;
  score: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface TrackingFrame {
  mode?: 'hand' | 'eye';
  paused?: boolean;
  hand_detected: boolean;
  hand_count: number;
  active_gesture?: string;
  gaze_detected?: boolean;
  detections?: Detection[];
  eyes?: Point[];
  landmarks_normalized?: number[][];
  /** data:image/jpeg;base64,… preview, only present on throttled frames. */
  frame?: string;
  cursor_pos?: [number, number];
  gaze_pos?: [number, number];
}

export interface WebSocketMessage<T = any> {
  type: 'tracking_frame' | 'gesture_event' | 'calibration_update' | 'status_change';
  ts: number;
  payload: T;
}
