import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'
import { GestureBinding } from '../types/settings'
import GestureEditor from '../components/GestureEditor'

export default function Settings() {
  const navigate = useNavigate()
  const { settings, updateSetting } = useSettings()
  const [saved, setSaved] = useState(false)
  const [bindings, setBindings] = useState<GestureBinding[]>([])

  useEffect(() => {
    if (settings?.gestures?.bindings) setBindings(settings.gestures.bindings)
  }, [settings])

  const flash = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
  }

  const save = async (key: string, value: any) => {
    if (await updateSetting(key, value)) flash()
  }

  const saveBindings = async (next: GestureBinding[]) => {
    setBindings(next)
    if (await updateSetting('gestures.bindings', next)) flash()
  }

  if (!settings) return <div className="p-8 text-text-secondary">Loading settings…</div>

  return (
    <div className="w-full h-full flex flex-col">
      <header className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="btn-glass w-10 h-10 rounded-xl text-xl">←</button>
          <h1 className="text-2xl font-700">Settings</h1>
        </div>
        {saved && (
          <span className="px-3 py-1.5 rounded-full glass text-sm font-600 text-success">✓ Saved</span>
        )}
      </header>

      <div className="flex-1 overflow-auto px-6 pb-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Inputs */}
          <Section title="Inputs">
            <Toggle
              label="Hand tracking"
              desc="Control the pointer with hand gestures"
              on={settings.hand_tracking.enabled}
              onChange={(v) => save('hand_tracking.enabled', v)}
            />
            <div className="h-px bg-white/10 my-4" />
            <Toggle
              label="Eye tracking"
              desc="Blend gaze with hand control"
              on={settings.eye_tracking.enabled}
              onChange={(v) => save('eye_tracking.enabled', v)}
            />
            {settings.eye_tracking.enabled && (
              <div className="mt-4">
                <Slider
                  label={`Gaze blend: ${(settings.eye_tracking.gaze_blend_weight * 100).toFixed(0)}%`}
                  min={0}
                  max={100}
                  step={1}
                  value={settings.eye_tracking.gaze_blend_weight * 100}
                  onChange={(v) => save('eye_tracking.gaze_blend_weight', v / 100)}
                  hint="0% = hand only · 100% = eye only"
                />
              </div>
            )}
          </Section>

          {/* Pointer */}
          <Section title="Pointer">
            <Slider
              label={`Sensitivity: ${settings.cursor.sensitivity.toFixed(2)}x`}
              min={0.5}
              max={3}
              step={0.1}
              value={settings.cursor.sensitivity}
              onChange={(v) => save('cursor.sensitivity', v)}
              hint="Lower = slower · Higher = faster"
            />
            <div className="mt-5">
              <Slider
                label={`Smoothing: ${(settings.cursor.smoothing_factor * 100).toFixed(0)}%`}
                min={0}
                max={1}
                step={0.05}
                value={settings.cursor.smoothing_factor}
                onChange={(v) => save('cursor.smoothing_factor', v)}
                hint="Higher = smoother, less jitter"
              />
            </div>
          </Section>

          {/* Gestures */}
          <Section title="Gestures">
            <GestureEditor bindings={bindings} onChange={saveBindings} />
          </Section>

          {/* Reset */}
          <Section title="Recalibrate">
            <button onClick={() => navigate('/onboarding')} className="btn-glass px-4 py-2.5 text-sm font-600">
              Re-run setup wizard
            </button>
            <p className="text-sm text-text-muted mt-2">Redo camera check, inputs, and gestures.</p>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-sm font-700 uppercase tracking-widest text-text-muted mb-3">{title}</h2>
      <div className="glass p-5">{children}</div>
    </section>
  )
}

function Toggle({
  label,
  desc,
  on,
  onChange,
}: {
  label: string
  desc: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="font-600">{label}</p>
        <p className="text-sm text-text-muted">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!on)}
        className="relative w-12 h-7 rounded-full transition-colors shrink-0"
        style={{ background: on ? 'linear-gradient(135deg, var(--accent), var(--accent-2))' : 'rgba(255,255,255,0.12)' }}
        aria-pressed={on}
      >
        <span className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all" style={{ left: on ? 26 : 4 }} />
      </button>
    </div>
  )
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  hint,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  hint?: string
}) {
  return (
    <div>
      <label className="block text-sm font-600 mb-2">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-primary"
      />
      {hint && <p className="text-xs text-text-muted mt-2">{hint}</p>}
    </div>
  )
}
