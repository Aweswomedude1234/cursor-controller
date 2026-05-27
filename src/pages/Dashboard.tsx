import { useNavigate } from 'react-router-dom'
import { useTrackingStore } from '../store/trackingSlice'
import { useSettings } from '../hooks/useSettings'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isTracking, activeGesture, currentFrame } = useTrackingStore()
  const { settings, refetch } = useSettings()

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-700">Cursor</h1>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-600 ${
            isTracking ? 'bg-success bg-opacity-10 text-success' : 'bg-gray-100 text-text-secondary'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isTracking ? 'bg-success' : 'bg-gray-400'} animate-pulse`}></span>
            {isTracking ? 'TRACKING' : 'IDLE'}
          </div>
        </div>
        <button
          onClick={() => navigate('/settings')}
          className="px-4 py-2 text-sm font-600 text-primary hover:bg-blue-50 rounded-lg transition"
        >
          ⚙️ Settings
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Camera Feed Preview */}
          <div className="bg-secondary rounded-lg p-6 min-h-64 flex items-center justify-center">
            <div className="text-center text-text-secondary">
              <p className="mb-2">📷 Camera Feed</p>
              {currentFrame?.hand_detected ? (
                <p className="text-sm">✓ Hand detected</p>
              ) : (
                <p className="text-sm">Waiting for hand detection...</p>
              )}
            </div>
          </div>

          {/* Gesture Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
              <p className="text-sm text-text-secondary mb-2">Active Gesture</p>
              <p className="text-xl font-600">
                {activeGesture ? activeGesture.replace(/_/g, ' ') : '—'}
              </p>
            </div>
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
              <p className="text-sm text-text-secondary mb-2">Hands Detected</p>
              <p className="text-xl font-600">
                {currentFrame?.hand_count ?? 0}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm font-600 text-text-primary mb-3">Quick Actions</p>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/onboarding')}
                className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-hover transition"
              >
                📋 Recalibrate
              </button>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 text-sm border border-primary text-primary rounded-lg hover:bg-blue-50 transition"
              >
                🔄 Refresh
              </button>
            </div>
          </div>

          {/* Settings Preview */}
          {settings && (
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
              <p className="text-sm font-600 text-text-primary mb-3">Current Settings</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-text-secondary">Hand Tracking</p>
                  <p className="font-500">{settings.hand_tracking.enabled ? '✓ Enabled' : '✗ Disabled'}</p>
                </div>
                <div>
                  <p className="text-text-secondary">Eye Tracking</p>
                  <p className="font-500">{settings.eye_tracking.enabled ? '✓ Enabled' : '✗ Disabled'}</p>
                </div>
                <div>
                  <p className="text-text-secondary">Sensitivity</p>
                  <p className="font-500">{settings.cursor.sensitivity.toFixed(1)}x</p>
                </div>
                <div>
                  <p className="text-text-secondary">Smoothing</p>
                  <p className="font-500">{(settings.cursor.smoothing_factor * 100).toFixed(0)}%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
