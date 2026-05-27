interface Step5Props {
  onComplete: () => void;
}

export default function Step5_GestureTest({ onComplete }: Step5Props) {
  return (
    <div className="max-w-2xl mx-auto py-12 px-6 text-center">
      <h2 className="text-3xl font-700 mb-4">✅ Gesture Test</h2>
      <p className="text-text-secondary mb-8">Let's test your hand gestures</p>

      <div className="space-y-4 mb-8">
        {[
          { icon: '👆', name: 'Index Move', desc: 'Move your index finger' },
          { icon: '👌', name: 'Left Click', desc: 'Pinch thumb + index' },
          { icon: '✌️', name: 'Right Click', desc: 'Pinch thumb + middle' },
          { icon: '🤚', name: 'Scroll', desc: 'Move two fingers vertically' },
        ].map((gesture) => (
          <div key={gesture.name} className="bg-card border-2 border-gray-200 rounded-lg p-4 text-left hover:border-primary transition">
            <div className="flex items-start gap-4">
              <div className="text-3xl flex-shrink-0">{gesture.icon}</div>
              <div className="flex-1">
                <p className="font-600">{gesture.name}</p>
                <p className="text-sm text-text-secondary">{gesture.desc}</p>
              </div>
              <div className="text-green-600 font-600">✓</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-green-50 rounded-lg p-6 text-center mb-8">
        <p className="text-xl font-600 text-green-700 mb-2">🎉 All set!</p>
        <p className="text-text-secondary text-sm">
          Your hand gestures are working perfectly. You're ready to use Cursor!
        </p>
      </div>

      <button
        onClick={onComplete}
        className="px-8 py-3 bg-primary text-white rounded-lg font-600 hover:bg-primary-hover transition"
      >
        Start Using Cursor →
      </button>

      <p className="text-xs text-text-secondary mt-6">
        You can adjust gesture bindings and sensitivity in Settings anytime.
      </p>
    </div>
  )
}
