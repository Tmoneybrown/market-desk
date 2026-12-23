import { Outlet } from 'react-router-dom'
import { useDeskData } from '../../context/DataContext'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell() {
  const { data, error, loading } = useDeskData()

  return (
    <div className="flex min-h-screen bg-[var(--canvas)] text-[var(--text)]">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <TopBar manifest={data?.manifest ?? null} />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {loading ? (
            <div className="card p-8 text-[var(--muted)]">Loading public desk data…</div>
          ) : error ? (
            <div className="card p-8 text-rose-400">{error}</div>
          ) : (
            <Outlet />
          )}
        </main>
        <footer className="px-4 pb-4 text-xs text-[var(--muted)] md:px-6">
          Educational paper-trading desk. Public market data only. Not financial advice.
        </footer>
      </div>
    </div>
  )
}
