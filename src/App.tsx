import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useBackendWS } from './hooks/useBackendWS'
import { useSettings } from './hooks/useSettings'
import { useOnboarding } from './hooks/useOnboarding'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'

export default function App() {
  useBackendWS()
  const { settings, loading } = useSettings()
  const onboarded = settings?.calibration?.hand?.completed ?? false
  const { completed } = useOnboarding(onboarded)

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Connecting to backend...</p>
        </div>
      </div>
    )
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
