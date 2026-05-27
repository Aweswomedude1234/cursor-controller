export default function Step4_EyeCalibration() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-6 text-center">
      <h2 className="text-3xl font-700 mb-4">👀 Eye Calibration (Optional)</h2>
      <p className="text-text-secondary mb-8">Calibrate eye gaze for enhanced cursor control</p>

      <div className="bg-secondary rounded-lg p-8 mb-8 min-h-48 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">👁️</p>
          <p className="text-text-secondary mb-2">Look at each red dot as it appears</p>
          <p className="text-xs text-text-secondary">We'll calibrate your eye position to screen coordinates</p>
        </div>
      </div>

      <div className="space-y-4 text-left">
        <div className="bg-blue-50 rounded-lg p-4 text-sm">
          <p className="font-600 mb-2">How it works:</p>
          <p className="text-text-secondary">
            9 calibration points will appear. Look steadily at each point for 1-2 seconds until it moves to the next one.
          </p>
        </div>

        <div className="bg-yellow-50 rounded-lg p-4 text-sm border border-yellow-200">
          <p className="font-600 text-yellow-700 mb-2">ℹ️ Note</p>
          <p className="text-text-secondary">
            Eye tracking is optional. You can skip this and rely on hand tracking only.
          </p>
        </div>

        <div className="text-center">
          <button className="px-6 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-hover transition">
            Skip Eye Calibration
          </button>
        </div>
      </div>
    </div>
  )
}
