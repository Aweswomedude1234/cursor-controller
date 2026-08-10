import { useState } from 'react'
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useBackendWS } from './hooks/useBackendWS'
import { useSettings } from './hooks/useSettings'
import { useOnboarding } from './hooks/useOnboarding'
import { useGlobalShortcut } from './hooks/useGlobalShortcut'
import LoadingScreen from './components/LoadingScreen'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'

export default function App() {
  useBackendWS()
  useGlobalShortcut()
  const { settings, loading } = useSettings()
  const onboarded = settings?.calibration?.hand?.completed ?? false
  const { completed } = useOnboarding(onboarded)
  const [booted, setBooted] = useState(false)

  if (!booted) {
    return <LoadingScreen ready={!loading} onComplete={() => setBooted(true)} />
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={onboarded || completed ? <Dashboard /> : <Onboarding />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
