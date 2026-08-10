import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'
import { GestureBinding } from '../types/settings'
import { gestureLabel } from '../lib/gestureOptions'
import CameraView from '../components/CameraView'
import GestureEditor from '../components/GestureEditor'

const SHORTCUT = navigator.platform.toLowerCase().includes('mac')
  ? '⌘ + ⇧ + M'
  : 'Ctrl + Shift + M'

const STEPS = ['welcome', 'camera', 'modes', 'gestures', 'done'] as const
type Step = (typeof STEPS)[number]

export default function Onboarding() {
  const navigate = useNavigate()
  const { settings, updateSetting } = useSettings()
  const [step, setStep] = useState<Step>('welcome')
  const [bindings, setBindings] = useState<GestureBinding[]>([])

  useEffect(() => {
    if (settings?.gestures?.bindings && bindings.length === 0) {
      setBindings(settings.gestures.bindings)
    }
  }, [settings]) // eslint-disable-line react-hooks/exhaustive-deps

  const idx = STEPS.indexOf(step)
  const progress = ((idx + 1) / STEPS.length) * 100

  const saveBindings = (next: GestureBinding[]) => {
    setBindings(next)
    updateSetting('gestures.bindings', next)
  }

  const finish = async () => {
    await updateSetting('gestures.bindings', bindings)
    await updateSetting('calibration.hand.completed', true)
    navigate('/dashboard')
  }

  const next = () => setStep(STEPS[Math.min(idx + 1, STEPS.length - 1)])
  const back = () => setStep(STEPS[Math.max(idx - 1, 0)])

  return (
    <div className="w-full h-full flex flex-col">
      {/* Progress */}
      <div className="h-1 bg-white/10">
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent), var(--accent-2))' }}
        />
      </div>

      <div className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          {step === 'welcome' && <Welcome />}
          {step === 'camera' && <CameraStep />}
          {step === 'modes' && (
            <ModesStep
              hand={settings?.hand_tracking.enabled ?? true}
              eye={settings?.eye_tracking.enabled ?? false}
              onHand={(v) => updateSetting('hand_tracking.enabled', v)}
              onEye={(v) => updateSetting('eye_tracking.enabled', v)}
            />
          )}
          {step === 'gestures' && (
            <GesturesStep bindings={bindings} onChange={saveBindings} />
          )}
          {step === 'done' && <DoneStep bindings={bindings} />}
        </div>
      </div>

      {/* Nav */}
      <div className="px-6 py-5 flex justify-between items-center max-w-3xl mx-auto w-full">
        <button onClick={back} disabled={idx === 0} className="btn-glass px-5 py-2.5 text-sm font-600 disabled:opacity-40">
          ← Back
        </button>
        <span className="text-xs text-text-muted tracking-widest">
          {idx + 1} / {STEPS.length}
        </span>
        {step === 'done' ? (
          <button onClick={finish} className="btn-accent px-6 py-2.5 text-sm font-700">
            Start using MOUSE →
          </button>
        ) : (
          <button onClick={next} className="btn-accent px-6 py-2.5 text-sm font-700">
            Continue →
          </button>
        )}
      </div>
    </div>
  )
}

function Welcome() {
  return (
    <div className="text-center flex flex-col items-center gap-6 pt-6">
      <img src="/icon.png" width={96} height={96} className="rounded-3xl shadow-glass" alt="MOUSE" />
      <div>
        <h1 className="text-5xl font-700 text-gradient tracking-wide">Welcome to MOUSE</h1>
        <p className="mt-3 text-text-secondary max-w-md mx-auto">
          Control your pointer with hand gestures and eye tracking. Let's get you set up.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 w-full mt-2">
        <InfoCard icon="🔒" title="Fully offline" body="Everything runs on your device. No video ever leaves your computer." />
        <InfoCard
          icon="⏻"
          title="Off anytime"
          body={`Turn MOUSE off with your bound gesture or the shortcut ${SHORTCUT}.`}
        />
      </div>
    </div>
  )
}

function CameraStep() {
  return (
    <div className="flex flex-col gap-5">
      <StepHeader title="Camera check" subtitle="Make sure your hand and face are clearly visible and well lit." />
      <CameraView mode="hand" className="w-full max-w-xl mx-auto" />
      <p className="text-center text-sm text-text-muted">
        You should see boxes tracking your hand. Move it around to confirm.
      </p>
    </div>
  )
}

function ModesStep({
  hand,
  eye,
  onHand,
  onEye,
}: {
  hand: boolean
  eye: boolean
  onHand: (v: boolean) => void
  onEye: (v: boolean) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      <StepHeader
        title="Choose your inputs"
        subtitle="Use hand tracking, eye tracking, or both together — MOUSE can blend them."
      />
      <ModeCard
        title="Hand tracking"
        body="Move the pointer and trigger clicks with hand gestures."
        on={hand}
        onChange={onHand}
      />
      <ModeCard
        title="Eye tracking"
        body="Steer the pointer with your gaze. Combine it with hand gestures for clicks."
        on={eye}
        onChange={onEye}
      />
      {hand && eye && (
        <p className="text-center text-sm" style={{ color: 'var(--accent-2)' }}>
          ✨ Combo mode: gaze moves the pointer, your hand handles the clicks.
        </p>
      )}
    </div>
  )
}

function GesturesStep({
  bindings,
  onChange,
}: {
  bindings: GestureBinding[]
  onChange: (n: GestureBinding[]) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      <StepHeader
        title="Set up your gestures"
        subtitle="Map gestures to actions for your important shortcuts. Add as many as you like — mix hand and eye inputs."
      />
      <div className="glass-strong p-4">
        <GestureEditor bindings={bindings} onChange={onChange} />
      </div>
      <div className="glass p-4 text-sm text-text-secondary">
        <span className="font-600 text-text-primary">Tip:</span> set one gesture (like a fist) to
        <span className="font-600" style={{ color: 'var(--accent-2)' }}> Turn MOUSE on/off</span> so you can
        disable control instantly with your hand.
      </div>
    </div>
  )
}

function DoneStep({ bindings }: { bindings: GestureBinding[] }) {
  const toggle = useMemo(() => bindings.find((b) => b.action === 'toggle_mouse' && b.enabled), [bindings])
  const active = bindings.filter((b) => b.enabled)
  return (
    <div className="text-center flex flex-col items-center gap-6 pt-6">
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
        style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
      >
        ✓
      </div>
      <div>
        <h1 className="text-4xl font-700">You're all set</h1>
        <p className="mt-2 text-text-secondary">
          {active.length} gesture{active.length === 1 ? '' : 's'} ready to go.
        </p>
      </div>
      <div className="glass p-5 w-full max-w-md text-left">
        <p className="text-xs uppercase tracking-widest text-text-muted mb-2">Turn off</p>
        <p className="text-sm text-text-secondary">
          {toggle
            ? <>Make a <span className="font-600 text-text-primary">{gestureLabel(toggle.gesture)}</span> or press <span className="font-600 text-text-primary">{SHORTCUT}</span> to turn MOUSE off anytime.</>
            : <>Press <span className="font-600 text-text-primary">{SHORTCUT}</span>, or use the Turn off button on the home screen.</>}
        </p>
      </div>
    </div>
  )
}

/* ---------- small presentational helpers ---------- */
function StepHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-700">{title}</h1>
      <p className="mt-2 text-text-secondary max-w-lg mx-auto">{subtitle}</p>
    </div>
  )
}

function InfoCard({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="glass p-5 text-left">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="font-600 mb-1">{title}</p>
      <p className="text-sm text-text-secondary">{body}</p>
    </div>
  )
}

function ModeCard({
  title,
  body,
  on,
  onChange,
}: {
  title: string
  body: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="glass p-5 flex items-center justify-between gap-4">
      <div>
        <p className="font-600 text-lg">{title}</p>
        <p className="text-sm text-text-secondary">{body}</p>
      </div>
      <button
        onClick={() => onChange(!on)}
        className="relative w-14 h-8 rounded-full transition-colors shrink-0"
        style={{ background: on ? 'linear-gradient(135deg, var(--accent), var(--accent-2))' : 'rgba(255,255,255,0.12)' }}
        aria-pressed={on}
      >
        <span className="absolute top-1 w-6 h-6 rounded-full bg-white transition-all" style={{ left: on ? 28 : 4 }} />
      </button>
    </div>
  )
}
