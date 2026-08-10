import { create } from 'zustand';
import { TrackingFrame } from '../types/events';

interface TrackingState {
  connected: boolean;
  isTracking: boolean;
  paused: boolean;
  currentFrame: TrackingFrame | null;
  /** Last preview image, preserved across frames that omit one. */
  frameUri: string | null;
  activeGesture: string | null;
  updateFrame: (frame: TrackingFrame) => void;
  setConnected: (connected: boolean) => void;
  setPaused: (paused: boolean) => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  connected: false,
  isTracking: false,
  paused: false,
  currentFrame: null,
  frameUri: null,
  activeGesture: null,

  updateFrame: (frame: TrackingFrame) => {
    set((state) => ({
      currentFrame: frame,
      activeGesture: frame.active_gesture || null,
      isTracking: frame.hand_detected || !!frame.gaze_detected,
      paused: frame.paused ?? state.paused,
      frameUri: frame.frame ?? state.frameUri,
    }));
  },

  setConnected: (connected: boolean) => set({ connected }),
  setPaused: (paused: boolean) => set({ paused }),
}));
