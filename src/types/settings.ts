export type GestureType =
  | 'index_tip_move'
  | 'pinch_thumb_index'
  | 'pinch_thumb_middle'
  | 'two_finger_vertical'
  | 'two_hand_pinch_zoom'
  | 'eye_gaze'
  | 'fist'
  | 'peace_sign'
  | 'thumbs_up';

export type ActionType =
  | 'move_cursor'
  | 'left_click'
  | 'right_click'
  | 'middle_click'
  | 'double_click'
  | 'scroll'
  | 'zoom'
  | 'drag_start'
  | 'drag_end'
  | 'toggle_mouse'
  | 'none';

export interface GestureBinding {
  id: string;
  gesture: GestureType;
  action: ActionType;
  enabled: boolean;
  params: Record<string, any>;
}

export interface Settings {
  $schema: string;
  version: number;
  general: {
    start_on_login: boolean;
    minimize_to_tray: boolean;
    show_overlay: boolean;
    gpu_acceleration: boolean;
  };
  hand_tracking: {
    enabled: boolean;
    camera_index: number;
    target_fps: number;
    min_detection_confidence: number;
    min_tracking_confidence: number;
    max_hands: number;
  };
  eye_tracking: {
    enabled: boolean;
    gaze_blend_weight: number;
    calibration_points: number;
    calibration_data: any;
  };
  cursor: {
    sensitivity: number;
    smoothing_factor: number;
    smoothing_algorithm: string;
    screen_margin_px: number;
    acceleration_curve: string;
  };
  gestures: {
    bindings: GestureBinding[];
  };
  calibration: {
    hand: {
      completed: boolean;
      workspace_bounds: any;
    };
    eye: {
      completed: boolean;
      transform_matrix: any;
      captured_at: string | null;
    };
  };
}
