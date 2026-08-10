import { useEffect, useRef, useState } from 'react'

interface LoadingScreenProps {
  /** When true, loading is allowed to complete to 100%. */
  ready: boolean
  /** Fired once the bar has visually reached 100%. */
  onComplete: () => void
}

/**
 * MOUSE boot screen. The bar eases up toward 90% on its own, then races to
 * 100% as soon as the backend/settings are ready — so it always "loads to 100%".
 */
export default function LoadingScreen({ ready, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const doneRef = useRef(false)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      setProgress((p) => {
        const ceiling = ready ? 100 : 92
        // Ease toward the ceiling; faster while far away.
        const step = Math.max(0.4, (ceiling - p) * (ready ? 0.14 : 0.035))
        const next = Math.min(ceiling, p + step)
        if (next >= 100 && !doneRef.current) {
          doneRef.current = true
          // Let the 100% state paint before we hand off.
          setTimeout(onComplete, 480)
        }
        return next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready, onComplete])

  const pct = Math.round(progress)

  return (
    <div className="w-full h-full flex items-center justify-center px-8">
      <div className="flex flex-col items-center gap-8 select-none">
        <div className="relative">
          <div
            className="absolute inset-0 blur-2xl opacity-70"
            style={{ background: 'radial-gradient(circle, rgba(91,140,255,0.6), transparent 70%)' }}
          />
          <img
            src="/icon.png"
            alt="MOUSE"
            width={112}
            height={112}
            className="relative rounded-3xl shadow-glass animate-[float_4s_ease-in-out_infinite]"
            style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))' }}
          />
        </div>

        <div className="text-center">
          <h1
            className="text-6xl font-700 tracking-[0.35em] pl-[0.35em] text-gradient"
            style={{ fontVariantLigatures: 'none' }}
          >
            MOUSE
          </h1>
          <p className="mt-3 text-text-secondary text-sm tracking-widest uppercase">
            Gesture &amp; Eye Control
          </p>
        </div>

        <div className="w-72 max-w-[70vw]">
          <div className="h-2 rounded-full overflow-hidden bg-white/10 border border-glass-border">
            <div
              className="h-full rounded-full transition-[width] duration-150 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, var(--accent), var(--accent-2))',
                boxShadow: '0 0 16px rgba(56,232,208,0.6)',
              }}
            />
          </div>
          <div className="mt-3 flex justify-between text-xs text-text-muted tracking-wider">
            <span>{ready ? 'Ready' : 'Starting engine…'}</span>
            <span className="tabular-nums">{pct}%</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  )
}
