import { GestureBinding, GestureType, ActionType } from '../types/settings'
import { GESTURE_OPTIONS, ACTION_OPTIONS } from '../lib/gestureOptions'

interface GestureEditorProps {
  bindings: GestureBinding[]
  onChange: (next: GestureBinding[]) => void
}

/**
 * Editable list mapping gestures (hand or eye) to actions. Users can add,
 * remove, toggle, and rebind rows — including a "Turn MOUSE on/off" action so
 * a gesture can disable control entirely.
 */
export default function GestureEditor({ bindings, onChange }: GestureEditorProps) {
  const update = (id: string, patch: Partial<GestureBinding>) =>
    onChange(bindings.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  const remove = (id: string) => onChange(bindings.filter((b) => b.id !== id))
  const add = () =>
    onChange([
      ...bindings,
      { id: `binding_${Date.now()}`, gesture: 'peace_sign', action: 'right_click', enabled: true, params: {} },
    ])

  return (
    <div className="space-y-3">
      {bindings.map((b) => {
        const input = GESTURE_OPTIONS.find((g) => g.value === b.gesture)?.input ?? 'hand'
        return (
          <div key={b.id} className="glass p-3 flex flex-wrap items-center gap-2.5">
            <span
              className="text-[10px] font-700 px-2 py-1 rounded-md uppercase tracking-wider shrink-0"
              style={{
                background: input === 'eye' ? 'rgba(168,121,255,0.2)' : 'rgba(56,232,208,0.18)',
                color: input === 'eye' ? '#a879ff' : '#38e8d0',
              }}
            >
              {input}
            </span>
            <select
              value={b.gesture}
              onChange={(e) => update(b.id, { gesture: e.target.value as GestureType })}
              className="flex-1 min-w-[150px] px-3 py-2 rounded-xl bg-white/5 border border-glass-border text-sm text-text-primary"
            >
              {GESTURE_OPTIONS.map((g) => (
                <option key={g.value} value={g.value} className="bg-[#0a0d16]">
                  {g.label}
                </option>
              ))}
            </select>
            <span className="text-text-muted text-sm">→</span>
            <select
              value={b.action}
              onChange={(e) => update(b.id, { action: e.target.value as ActionType })}
              className="flex-1 min-w-[150px] px-3 py-2 rounded-xl bg-white/5 border border-glass-border text-sm text-text-primary"
            >
              {ACTION_OPTIONS.map((a) => (
                <option key={a.value} value={a.value} className="bg-[#0a0d16]">
                  {a.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => update(b.id, { enabled: !b.enabled })}
              className="px-3 py-2 rounded-xl text-xs font-700 shrink-0"
              style={{
                background: b.enabled ? 'linear-gradient(135deg, var(--accent), var(--accent-2))' : 'rgba(255,255,255,0.1)',
                color: b.enabled ? '#05060a' : '#a7b0c2',
              }}
            >
              {b.enabled ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() => remove(b.id)}
              className="px-2.5 py-2 rounded-xl text-xs text-danger hover:bg-white/5 shrink-0"
              aria-label="Remove binding"
            >
              ✕
            </button>
          </div>
        )
      })}
      <button onClick={add} className="btn-glass w-full py-2.5 text-sm font-600">
        + Add gesture
      </button>
    </div>
  )
}
