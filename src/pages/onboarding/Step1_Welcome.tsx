export default function Step1_Welcome() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-6 text-center">
      <h1 className="text-4xl font-700 mb-4">Welcome to Cursor</h1>
      <p className="text-xl text-text-secondary mb-8">
        Control your mouse with hand gestures and eye tracking
      </p>

      <div className="mb-12 space-y-6">
        <div className="inline-block">
          <div className="text-6xl mb-4">👐</div>
          <p className="font-600">Hand Gestures</p>
          <p className="text-sm text-text-secondary">Move, click, scroll with natural hand movements</p>
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-6 mb-8 text-left">
        <h3 className="font-600 mb-3">What you'll set up:</h3>
        <ul className="space-y-2 text-sm text-text-secondary">
          <li>✓ Camera permissions & selection</li>
          <li>✓ Hand workspace calibration</li>
          <li>✓ Optional eye tracking setup</li>
          <li>✓ Gesture testing & verification</li>
        </ul>
      </div>

      <p className="text-sm text-text-secondary mb-6">
        This usually takes about 2 minutes. You can adjust settings anytime later.
      </p>

      <div className="text-xs text-text-secondary">
        MIT License • Open Source •{' '}
        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">
          GitHub
        </a>
      </div>
    </div>
  )
}
