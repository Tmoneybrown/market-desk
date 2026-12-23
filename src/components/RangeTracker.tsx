import { clamp, formatPct, formatPrice, formatR, signedClass } from '../lib/format'
import type { PaperTrade } from '../types'

const MARKS = [
  { key: 'stop', label: 'Stop', color: '#FB7185' },
  { key: 'entry', label: 'Entry', color: '#FBBF24' },
  { key: 'current', label: 'Current', color: '#22D3EE' },
  { key: 'pt1', label: 'PT1', color: '#34D399' },
  { key: 'pt2', label: 'PT2', color: '#6EE7B7' },
] as const

export function RangeTracker({ trade, onSelect }: { trade: PaperTrade; onSelect?: () => void }) {
  const prices = {
    stop: trade.stop_price,
    entry: trade.entry_price,
    current: trade.current_price,
    pt1: trade.pt1_price,
    pt2: trade.pt2_price,
  }
  const values = Object.values(prices)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pos = (value: number) => clamp(((value - min) / span) * 100, 3, 97)
  const fillLeft = pos(Math.min(trade.entry_price, trade.current_price))
  const fillRight = pos(Math.max(trade.entry_price, trade.current_price))
  const positive = trade.r_multiple >= 0

  return (
    <button
      type="button"
      onClick={onSelect}
      className="grid w-full grid-cols-1 gap-3 rounded-xl border border-transparent px-2 py-3 text-left transition hover:border-[var(--border)] hover:bg-[var(--card-2)] lg:grid-cols-[120px_minmax(0,1fr)_120px]"
    >
      <div>
        <div className="text-lg font-semibold tracking-wide">{trade.ticker}</div>
        <div className="text-xs text-[var(--muted)]">{trade.setups[0] ?? trade.tier}</div>
      </div>
      <div>
        <div className="relative h-6">
          <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--border)]" />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full"
            style={{
              left: `${fillLeft}%`,
              width: `${Math.max(fillRight - fillLeft, 1.5)}%`,
              background: trade.current_price >= trade.entry_price ? '#34D399' : '#38BDF8',
            }}
          />
          {MARKS.map((mark) => (
            <div
              key={mark.key}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos(prices[mark.key])}%` }}
              title={`${mark.label} $${formatPrice(prices[mark.key])}`}
            >
              <div className="h-3.5 w-3.5 rounded-full border-2 border-[var(--card)]" style={{ background: mark.color }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
          {MARKS.map((mark) => (
            <span key={mark.key} className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ background: mark.color }} />
              {mark.label}
              <span className="num text-[var(--text)]">${formatPrice(prices[mark.key])}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 lg:flex-col lg:items-end">
        <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">R-Multiple</div>
        <div
          className={`num rounded-full px-2.5 py-1 text-sm font-semibold ${
            positive ? 'bg-emerald-500/15 text-[var(--emerald)]' : 'bg-sky-500/15 text-[var(--cyan)]'
          }`}
        >
          {formatR(trade.r_multiple)}
        </div>
        <div className={`num text-xs ${signedClass(trade.unrealized_pnl_pct)}`}>{formatPct(trade.unrealized_pnl_pct)}</div>
      </div>
    </button>
  )
}
