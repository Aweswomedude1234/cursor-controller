export default function Step3_HandCalibration() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-6 text-center">
      <h2 className="text-3xl font-700 mb-4">✋ Hand Calibration</h2>
      <p className="text-text-secondary mb-8">Define your comfortable hand movement area</p>

      <div className="bg-secondary rounded-lg p-8 mb-8 min-h-48 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">🎯</p>
          <p className="text-text-secondary mb-3">Place your hand in frame and move it slowly to the 4 corners</p>
          <p className="text-xs text-text-secondary">We'll track the boundaries of your natural movement range</p>
        </div>
      </div>

      <div className="space-y-4 text-left">
        <div className="bg-blue-50 rounded-lg p-4 text-sm">
          <p className="font-600 mb-2">Instructions:</p>
          <ol className="space-y-1 text-text-secondary list-decimal list-inside">
            <li>Position hand in center of camera frame</li>
            <li>Slowly move to top-left corner</li>
            <li>Move to top-right corner</li>
            <li>Move to bottom-left corner</li>
            <li>Move to bottom-right corner</li>
          </ol>
        </div>

        <div className="bg-green-50 rounded-lg p-4 text-sm text-text-secondary">
          <p className="font-600 text-green-700 mb-2">Calibration Progress</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full" style={{ width: '0%' }}></div>
          </div>
          <p className="mt-2">0 / 50 samples collected</p>
        </div>
      </div>
    </div>
  )
}
