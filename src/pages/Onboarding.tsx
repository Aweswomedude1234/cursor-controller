import { useNavigate } from 'react-router-dom'
import { useOnboarding } from '../hooks/useOnboarding'
import { useSettings } from '../hooks/useSettings'
import Step1_Welcome from './onboarding/Step1_Welcome'
import Step2_Camera from './onboarding/Step2_Camera'
import Step3_HandCalibration from './onboarding/Step3_HandCalibration'
import Step4_EyeCalibration from './onboarding/Step4_EyeCalibration'
import Step5_GestureTest from './onboarding/Step5_GestureTest'

export default function Onboarding() {
  const navigate = useNavigate()
  const { currentStep, nextStep, previousStep } = useOnboarding()
  const { settings } = useSettings()

  const steps = ['welcome', 'camera', 'hand-calibration', 'eye-calibration', 'gesture-test']
  const currentIndex = steps.indexOf(currentStep)
  const progress = ((currentIndex + 1) / steps.length) * 100

  const handleComplete = () => {
    navigate('/dashboard')
  }

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Progress Bar */}
      <div className="h-1 bg-border">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Step Counter */}
      <div className="text-center py-4 border-b border-border text-sm text-text-secondary">
        Step {currentIndex + 1} of {steps.length}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {currentStep === 'welcome' && <Step1_Welcome />}
        {currentStep === 'camera' && <Step2_Camera />}
        {currentStep === 'hand-calibration' && <Step3_HandCalibration />}
        {currentStep === 'eye-calibration' && <Step4_EyeCalibration />}
        {currentStep === 'gesture-test' && <Step5_GestureTest onComplete={handleComplete} />}
      </div>

      {/* Navigation */}
      <div className="border-t border-border p-6 flex justify-between">
        <button
          onClick={previousStep}
          disabled={currentIndex === 0}
          className="px-6 py-2 text-sm font-600 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
        >
          ← Back
        </button>
        <button
          onClick={nextStep}
          disabled={currentIndex === steps.length - 1}
          className="px-6 py-2 text-sm font-600 bg-primary text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-hover transition"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
