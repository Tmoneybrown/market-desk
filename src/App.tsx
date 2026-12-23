import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { LiveTrackerPage } from './pages/LiveTrackerPage'
import { OverviewPage } from './pages/OverviewPage'
import { PositionsPage } from './pages/PositionsPage'
import { PlaybookPage } from './pages/PlaybookPage'
import { ScanPage } from './pages/ScanPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="scan" element={<ScanPage />} />
        <Route path="positions" element={<PositionsPage />} />
        <Route path="paper-trades" element={<Navigate to="/positions" replace />} />
        <Route path="live" element={<LiveTrackerPage />} />
        <Route path="playbook" element={<PlaybookPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
