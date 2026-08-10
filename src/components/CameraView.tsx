import { useTrackingStore } from '../store/trackingSlice'

interface CameraViewProps {
  /** 'hand' or 'eye' — controls the accent color of overlays. */
  mode?: 'hand' | 'eye'
  className?: string
}

const HAND_COLOR = '#38e8d0'
const FACE_COLOR = '#a879ff'

/**
 * Live camera preview with detection overlays. The image is streamed from the
 * backend as throttled JPEG frames; boxes/labels/eye markers are drawn from the
 * normalized detection data. The whole view is mirrored so it feels like a
 * mirror to the user (both image and overlays flip together).
 */
export default function CameraView({ mode = 'hand', className = '' }: CameraViewProps) {
  const { frameUri, currentFrame, connected } = useTrackingStore()
  const detections = currentFrame?.detections ?? []
  const eyes = currentFrame?.eyes ?? []

  return (
    <div
      className={`relative overflow-hidden rounded-glass glass ${className}`}
      style={{ aspectRatio: '4 / 3' }}
    >
      {/* Mirrored layer: image + overlays share one flipped coordinate space */}
      <div className="absolute inset-0" style={{ transform: 'scaleX(-1)' }}>
        {frameUri ? (
          <img
            src={frameUri}
            alt="camera preview"
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
        ) : null}

        {detections.map((d, i) => {
          const [x0, y0, x1, y1] = d.box
          const color = d.kind === 'face' ? FACE_COLOR : HAND_COLOR
          return (
            <div
              key={i}
              className="absolute rounded-lg"
              style={{
                left: `${x0 * 100}%`,
                top: `${y0 * 100}%`,
                width: `${(x1 - x0) * 100}%`,
                height: `${(y1 - y0) * 100}%`,
                border: `2px solid ${color}`,
                boxShadow: `0 0 12px ${color}88`,
              }}
            >
              {/* Un-mirror the label so text stays readable */}
              <span
                className="absolute -top-6 left-0 whitespace-nowrap text-[11px] font-600 px-2 py-0.5 rounded-md"
                style={{ transform: 'scaleX(-1)', transformOrigin: 'left', background: color, color: '#05060a' }}
              >
                {d.label} {d.score ? `· ${Math.round(d.score * 100)}%` : ''}
              </span>
            </div>
          )
        })}

        {eyes.map((e, i) => (
          <div
            key={`eye-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${e.x * 100}%`,
              top: `${e.y * 100}%`,
              width: 10,
              height: 10,
              transform: 'translate(-50%, -50%)',
              background: FACE_COLOR,
              boxShadow: `0 0 10px ${FACE_COLOR}`,
              border: '1px solid #fff',
            }}
          />
        ))}
      </div>

      {/* Empty / connecting state */}
      {!frameUri && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-2 text-text-secondary">
          <div className="w-10 h-10 rounded-full border-2 border-white/20 border-t-white/70 animate-spin" />
          <p className="text-sm">
            {connected ? 'Waiting for camera…' : 'Connecting to engine…'}
          </p>
        </div>
      )}

      {/* Mode chip */}
      <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1 rounded-full glass-strong text-xs font-600 tracking-wide">
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: mode === 'eye' ? FACE_COLOR : HAND_COLOR }}
        />
        {mode === 'eye' ? 'EYE MODE' : 'HAND MODE'}
      </div>
    </div>
  )
}
