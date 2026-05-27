export interface TrackingFrame {
  hand_detected: boolean;
  hand_count: number;
  active_gesture?: string;
  gaze_detected?: boolean;
  landmarks_normalized?: number[][];
  cursor_pos?: [number, number];
  gaze_pos?: [number, number];
}

export interface WebSocketMessage<T = any> {
  type: 'tracking_frame' | 'gesture_event' | 'calibration_update' | 'status_change';
  ts: number;
  payload: T;
}
