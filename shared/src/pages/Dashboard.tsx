import { useNavigate } from 'react-router-dom'
import { useTrackingStore } from '../store/trackingSlice'
import { useSettings } from '../hooks/useSettings'
import { toggleMouse } from '../lib/api'
import CameraView from '../components/CameraView'

export default function Dashboard() {
  const navigate = useNavigate()
  const { activeGesture, currentFrame, paused, connected, setPaused } = useTrackingStore()
  const { settings, updateSetting } = useSettings()

  const eyeOn = settings?.eye_tracking.enabled ?? false
  const handOn = settings?.hand_tracking.enabled ?? true
  const mode: 'hand' | 'eye' = eyeOn ? 'eye' : 'hand'

  const onToggleOff = async () => {
    setPaused(!paused)
    await toggleMouse()
  }

  return (
    <div className="w-full h-full flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <img src="/icon.png" width={34} height={34} className="rounded-xl" alt="MOUSE" />
          <h1 className="text-2xl font-700 tracking-wide">MOUSE</h1>
          <span className="ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full glass text-[11px] font-600 text-text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-success" /> OFFLINE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill connected={connected} paused={paused} />
          <button onClick={() => navigate('/settings')} className="btn-glass px-4 py-2 text-sm font-600">
            Settings
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 overflow-auto px-6 pb-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Camera */}
          <section className="lg:col-span-2">
            <CameraView mode={mode} />
          </section>

          {/* Side panel */}
          <aside className="flex flex-col gap-4">
            {/* Turn off / on */}
            <div className="glass p-5">
              <p className="text-xs uppercase tracking-widest text-text-muted mb-1">Control</p>
              <p className="text-lg font-600 mb-3">{paused ? 'MOUSE is off' : 'MOUSE is active'}</p>
              <button
                onClick={onToggleOff}
                className={`w-full py-3 rounded-2xl font-700 tracking-wide ${paused ? 'btn-accent' : 'btn-glass'}`}
              >
                {paused ? 'Turn MOUSE on' : 'Turn MOUSE off'}
              </button>
              <p className="mt-3 text-xs text-text-muted leading-relaxed">
                You can also turn it off anytime with your bound gesture or the global shortcut.
              </p>
            </div>

            {/* Modes */}
            <div className="glass p-5 space-y-3">
              <p className="text-xs uppercase tracking-widest text-text-muted">Input modes</p>
              <ModeToggle
                label="Hand tracking"
                desc="Move & click with gestures"
                on={handOn}
                onChange={(v) => updateSetting('hand_tracking.enabled', v)}
              />
              <ModeToggle
                label="Eye tracking"
                desc="Steer the pointer with your gaze"
                on={eyeOn}
                onChange={(v) => updateSetting('eye_tracking.enabled', v)}
              />
            </div>

            {/* Live status */}
            <div className="glass p-5 grid grid-cols-2 gap-4">
              <Stat label="Active gesture" value={activeGesture ? activeGesture.replace(/_/g, ' ') : '—'} />
              <Stat label="Hands" value={String(currentFrame?.hand_count ?? 0)} />
            </div>

            <button onClick={() => navigate('/onboarding')} className="btn-glass py-2.5 text-sm font-600">
              Recalibrate & edit gestures
            </button>
          </aside>
        </div>
      </main>
    </div>
  )
}

function StatusPill({ connected, paused }: { connected: boolean; paused: boolean }) {
  const state = !connected ? 'offline' : paused ? 'paused' : 'active'
  const map = {
    offline: { c: 'bg-text-muted', t: 'DISCONNECTED', col: 'text-text-muted' },
    paused: { c: 'bg-warning', t: 'PAUSED', col: 'text-warning' },
    active: { c: 'bg-success', t: 'TRACKING', col: 'text-success' },
  }[state]
  return (
    <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-600 ${map.col}`}>
      <span className={`w-2 h-2 rounded-full ${map.c} ${state === 'active' ? 'animate-pulse' : ''}`} />
      {map.t}
    </span>
  )
}

function ModeToggle({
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
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-600">{label}</p>
        <p className="text-xs text-text-muted">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!on)}
        className="relative w-12 h-7 rounded-full transition-colors shrink-0"
        style={{ background: on ? 'linear-gradient(135deg, var(--accent), var(--accent-2))' : 'rgba(255,255,255,0.12)' }}
        aria-pressed={on}
      >
        <span
          className="absolute top-1 w-5 h-5 rounded-full bg-white transition-all"
          style={{ left: on ? 26 : 4 }}
        />
      </button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className="text-lg font-700 capitalize">{value}</p>
    </div>
  )
}
