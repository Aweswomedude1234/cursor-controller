import { useEffect } from 'react'
import { useTrackingStore } from '../store/trackingSlice'
import { toggleMouse } from '../lib/api'

/**
 * Listens for the native `toggle-mouse` event emitted by the Tauri global
 * shortcut (Cmd/Ctrl+Shift+M) and pauses/resumes the backend. No-ops outside
 * of the Tauri runtime (e.g. plain `vite` dev in a browser).
 */
export function useGlobalShortcut() {
  useEffect(() => {
    if (!('__TAURI_INTERNALS__' in window)) return
    let unlisten: (() => void) | undefined

    import('@tauri-apps/api/event')
      .then(({ listen }) =>
        listen('toggle-mouse', async () => {
          const { paused, setPaused } = useTrackingStore.getState()
          setPaused(!paused)
          await toggleMouse()
        })
      )
      .then((fn) => {
        unlisten = fn
      })
      .catch((e) => console.error('global shortcut listener failed', e))

    return () => unlisten?.()
  }, [])
}
