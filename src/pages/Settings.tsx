import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'

export default function Settings() {
  const navigate = useNavigate()
  const { settings, updateSetting } = useSettings()
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleSensitivityChange = async (value: number) => {
    const success = await updateSetting('cursor.sensitivity', value)
    if (success) setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  const handleSmoothingChange = async (value: number) => {
    const success = await updateSetting('cursor.smoothing_factor', value)
    if (success) setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  const handleHandTrackingToggle = async (enabled: boolean) => {
    const success = await updateSetting('hand_tracking.enabled', enabled)
    if (success) setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  const handleEyeTrackingToggle = async (enabled: boolean) => {
    const success = await updateSetting('eye_tracking.enabled', enabled)
    if (success) setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2000)
  }

  if (!settings) return <div>Loading settings...</div>

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-2 py-1 text-2xl hover:bg-gray-100 rounded transition"
          >
            ←
          </button>
          <h1 className="text-2xl font-700">Settings</h1>
        </div>
        {saveSuccess && (
          <div className="px-3 py-1 bg-success bg-opacity-10 text-success text-sm rounded-full">
            ✓ Saved
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Hand Tracking */}
          <section>
            <h2 className="text-lg font-600 mb-4">Hand Tracking</h2>
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-500">Enable Hand Tracking</p>
                  <p className="text-sm text-text-secondary">Control cursor with hand gestures</p>
                </div>
                <button
                  onClick={() => handleHandTrackingToggle(!settings.hand_tracking.enabled)}
                  className={`px-4 py-2 rounded-lg font-500 transition ${
                    settings.hand_tracking.enabled
                      ? 'bg-success text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {settings.hand_tracking.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </section>

          {/* Eye Tracking */}
          <section>
            <h2 className="text-lg font-600 mb-4">Eye Tracking</h2>
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-500">Enable Eye Tracking</p>
                  <p className="text-sm text-text-secondary">Blend gaze with hand control</p>
                </div>
                <button
                  onClick={() => handleEyeTrackingToggle(!settings.eye_tracking.enabled)}
                  className={`px-4 py-2 rounded-lg font-500 transition ${
                    settings.eye_tracking.enabled
                      ? 'bg-success text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {settings.eye_tracking.enabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {settings.eye_tracking.enabled && (
                <div>
                  <label className="block text-sm mb-2">
                    Gaze Blend Weight: {(settings.eye_tracking.gaze_blend_weight * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.eye_tracking.gaze_blend_weight * 100}
                    onChange={(e) => handleSmoothingChange(parseInt(e.target.value) / 100)}
                    className="w-full"
                  />
                  <p className="text-xs text-text-secondary mt-2">
                    0% = Hand only, 100% = Eye only
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Cursor Settings */}
          <section>
            <h2 className="text-lg font-600 mb-4">Cursor</h2>
            <div className="bg-card rounded-lg p-4 shadow-sm border border-border space-y-6">
              <div>
                <label className="block text-sm font-500 mb-2">
                  Sensitivity: {settings.cursor.sensitivity.toFixed(2)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={settings.cursor.sensitivity}
                  onChange={(e) => handleSensitivityChange(parseFloat(e.target.value))}
                  className="w-full"
                />
                <p className="text-xs text-text-secondary mt-2">
                  Lower = slower, Higher = faster cursor movement
                </p>
              </div>

              <div>
                <label className="block text-sm font-500 mb-2">
                  Smoothing: {(settings.cursor.smoothing_factor * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.cursor.smoothing_factor}
                  onChange={(e) => handleSmoothingChange(parseFloat(e.target.value))}
                  className="w-full"
                />
                <p className="text-xs text-text-secondary mt-2">
                  Higher = more smoothed, jitter-free movement
                </p>
              </div>
            </div>
          </section>

          {/* Danger Zone */}
          <section>
            <h2 className="text-lg font-600 mb-4 text-danger">Danger Zone</h2>
            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <button
                onClick={() => navigate('/onboarding')}
                className="px-4 py-2 text-sm bg-danger text-white rounded-lg hover:opacity-90 transition"
              >
                Reset Calibration
              </button>
              <p className="text-sm text-text-secondary mt-2">
                Start the onboarding wizard again to recalibrate hand and eye tracking
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
