import { create } from 'zustand';
import { TrackingFrame } from '../types/events';

interface TrackingState {
  isTracking: boolean;
  currentFrame: TrackingFrame | null;
  activeGesture: string | null;
  updateFrame: (frame: TrackingFrame) => void;
  setTracking: (tracking: boolean) => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  isTracking: false,
  currentFrame: null,
  activeGesture: null,

  updateFrame: (frame: TrackingFrame) => {
    set({
      currentFrame: frame,
      activeGesture: frame.active_gesture || null,
      isTracking: frame.hand_detected,
    });
  },

  setTracking: (tracking: boolean) => {
    set({ isTracking: tracking });
  },
}));
