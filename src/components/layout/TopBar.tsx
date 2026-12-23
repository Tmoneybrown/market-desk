import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { formatTimestamp } from '../../lib/format'
import type { Manifest } from '../../types'
import { TickerTape } from '../tv/TickerTape'

export function TopBar({ manifest }: { manifest: Manifest | null }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--canvas)]/95 backdrop-blur">
      <TickerTape />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 md:px-8">
        <div>
          <div className="text-[15px] font-semibold tracking-tight">Market Desk</div>
          <div className="text-[11px] tracking-wide text-[var(--muted)]">Public scan, positions, and playbook</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--muted)]">
            Sync {manifest ? formatTimestamp(manifest.built_at_utc) : 'loading…'}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="halo inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm"
            aria-label="Toggle light and dark theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </header>
  )
}
