import { useState, useCallback } from 'react';

export type OnboardingStep = 'welcome' | 'camera' | 'hand-calibration' | 'eye-calibration' | 'gesture-test' | 'complete';

interface OnboardingState {
  currentStep: OnboardingStep;
  completed: boolean;
  handCalibrationStarted: boolean;
  eyeCalibrationStarted: boolean;
  selectedCamera: number;
}

export const useOnboarding = (initialCompleted: boolean = false) => {
  const [state, setState] = useState<OnboardingState>({
    currentStep: initialCompleted ? 'complete' : 'welcome',
    completed: initialCompleted,
    handCalibrationStarted: false,
    eyeCalibrationStarted: false,
    selectedCamera: 0,
  });

  const nextStep = useCallback(() => {
    const steps: OnboardingStep[] = ['welcome', 'camera', 'hand-calibration', 'eye-calibration', 'gesture-test', 'complete'];
    const currentIndex = steps.indexOf(state.currentStep);

    if (currentIndex < steps.length - 1) {
      const nextStepName = steps[currentIndex + 1];
      setState((prev) => ({
        ...prev,
        currentStep: nextStepName,
        completed: nextStepName === 'complete',
      }));
    }
  }, [state.currentStep]);

  const previousStep = useCallback(() => {
    const steps: OnboardingStep[] = ['welcome', 'camera', 'hand-calibration', 'eye-calibration', 'gesture-test', 'complete'];
    const currentIndex = steps.indexOf(state.currentStep);

    if (currentIndex > 0) {
      setState((prev) => ({
        ...prev,
        currentStep: steps[currentIndex - 1],
      }));
    }
  }, [state.currentStep]);

  const goToStep = useCallback((step: OnboardingStep) => {
    setState((prev) => ({
      ...prev,
      currentStep: step,
    }));
  }, []);

  const startHandCalibration = useCallback(() => {
    setState((prev) => ({
      ...prev,
      handCalibrationStarted: true,
    }));
  }, []);

  const startEyeCalibration = useCallback(() => {
    setState((prev) => ({
      ...prev,
      eyeCalibrationStarted: true,
    }));
  }, []);

  const setSelectedCamera = useCallback((camera: number) => {
    setState((prev) => ({
      ...prev,
      selectedCamera: camera,
    }));
  }, []);

  return {
    ...state,
    nextStep,
    previousStep,
    goToStep,
    startHandCalibration,
    startEyeCalibration,
    setSelectedCamera,
  };
};
