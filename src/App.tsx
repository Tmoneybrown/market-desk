import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { LiveTrackerPage } from './pages/LiveTrackerPage'
import { OverviewPage } from './pages/OverviewPage'
import { PlaybookPage } from './pages/PlaybookPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="scan" element={<Navigate to="/" replace />} />
        <Route path="positions" element={<Navigate to="/" replace />} />
        <Route path="positions/*" element={<Navigate to="/" replace />} />
        <Route path="paper-trades" element={<Navigate to="/" replace />} />
        <Route path="live" element={<LiveTrackerPage />} />
        <Route path="playbook" element={<PlaybookPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
