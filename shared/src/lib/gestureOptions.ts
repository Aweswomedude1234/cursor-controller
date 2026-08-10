import { GestureType, ActionType } from '../types/settings'

export const GESTURE_OPTIONS: { value: GestureType; label: string; input: 'hand' | 'eye' }[] = [
  { value: 'index_tip_move', label: 'Index finger move', input: 'hand' },
  { value: 'pinch_thumb_index', label: 'Pinch (thumb + index)', input: 'hand' },
  { value: 'pinch_thumb_middle', label: 'Pinch (thumb + middle)', input: 'hand' },
  { value: 'two_finger_vertical', label: 'Two-finger swipe', input: 'hand' },
  { value: 'two_hand_pinch_zoom', label: 'Two-hand spread', input: 'hand' },
  { value: 'fist', label: 'Fist', input: 'hand' },
  { value: 'peace_sign', label: 'Peace sign', input: 'hand' },
  { value: 'thumbs_up', label: 'Thumbs up', input: 'hand' },
  { value: 'eye_gaze', label: 'Eye gaze', input: 'eye' },
]

export const ACTION_OPTIONS: { value: ActionType; label: string }[] = [
  { value: 'move_cursor', label: 'Move pointer' },
  { value: 'left_click', label: 'Left click' },
  { value: 'right_click', label: 'Right click' },
  { value: 'middle_click', label: 'Middle click' },
  { value: 'double_click', label: 'Double click' },
  { value: 'scroll', label: 'Scroll' },
  { value: 'zoom', label: 'Zoom' },
  { value: 'drag_start', label: 'Start drag' },
  { value: 'drag_end', label: 'End drag' },
  { value: 'toggle_mouse', label: 'Turn MOUSE on/off' },
  { value: 'none', label: 'None' },
]

export const gestureLabel = (v: string) =>
  GESTURE_OPTIONS.find((g) => g.value === v)?.label ?? v
export const actionLabel = (v: string) =>
  ACTION_OPTIONS.find((a) => a.value === v)?.label ?? v
