export const API_BASE = 'http://127.0.0.1:9842'

async function post(path: string) {
  try {
    const res = await fetch(`${API_BASE}${path}`, { method: 'POST' })
    return res.ok ? await res.json() : null
  } catch (e) {
    console.error(`POST ${path} failed`, e)
    return null
  }
}

export const toggleMouse = () => post('/tracking/toggle')
export const pauseMouse = () => post('/tracking/pause')
export const resumeMouse = () => post('/tracking/resume')
