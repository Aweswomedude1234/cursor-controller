export default function Step2_Camera() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-6 text-center">
      <h2 className="text-3xl font-700 mb-4">📷 Camera Check</h2>
      <p className="text-text-secondary mb-8">We need camera access to track your hand</p>

      <div className="bg-secondary rounded-lg p-8 mb-8 min-h-48 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-2">📷</p>
          <p className="text-text-secondary">Camera feed preview will appear here</p>
          <p className="text-xs text-text-secondary mt-2">Please grant camera permissions when prompted</p>
        </div>
      </div>

      <div className="text-left bg-blue-50 rounded-lg p-4 text-sm space-y-2">
        <p className="font-600">Requirements:</p>
        <ul className="space-y-1 text-text-secondary">
          <li>✓ Webcam connected and working</li>
          <li>✓ Camera permissions granted</li>
          <li>✓ Good lighting (not too dark or bright)</li>
          <li>✓ Your hand visible in frame</li>
        </ul>
      </div>
    </div>
  )
}
