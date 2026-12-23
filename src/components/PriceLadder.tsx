import { clamp, fiftyTwoWeekHigh, formatPrice } from '../lib/format'
import type { ScanResult } from '../types'

interface LadderLevel {
  label: string
  value: number
  color: string
}

export function PriceLadder({ scan }: { scan: ScanResult }) {
  const high52 = fiftyTwoWeekHigh(scan.price, scan.indicators.dist_52w_high_pct)
  const levels: LadderLevel[] = [
    { label: 'Stop', value: scan.trade_plan.stop, color: 'var(--rose)' },
    { label: 'Support', value: scan.sr.nearest_support, color: 'var(--amber)' },
    { label: 'Current', value: scan.price, color: 'var(--cyan)' },
    { label: 'Entry', value: scan.trade_plan.entry, color: 'var(--amber)' },
    { label: 'PT1', value: scan.trade_plan.pt1, color: 'var(--emerald)' },
    { label: 'PT2', value: scan.trade_plan.pt2, color: 'var(--emerald)' },
    { label: 'Resist', value: scan.sr.nearest_resistance, color: 'var(--rose)' },
  ]
  if (high52 != null) levels.push({ label: '52w high', value: high52, color: 'var(--muted)' })

  const values = levels.map((level) => level.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-[var(--muted)]">
        <span>Price ladder</span>
        <span className="num">
          52w high {high52 != null ? `$${formatPrice(high52)}` : '—'} · {scan.indicators.dist_52w_high_pct.toFixed(2)}% below
        </span>
      </div>
      <div className="relative h-16 rounded-xl bg-[var(--card-2)] px-3">
        <div className="absolute left-3 right-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--border)]" />
        {levels.map((level) => {
          const left = clamp(((level.value - min) / span) * 100, 2, 98)
          return (
            <div
              key={`${level.label}-${level.value}`}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%` }}
              title={`${level.label} $${formatPrice(level.value)}`}
            >
              <div className="h-3.5 w-3.5 rounded-full border-2 border-[var(--card)]" style={{ background: level.color }} />
            </div>
          )
        })}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {levels.map((level) => (
          <div key={level.label} className="rounded-lg bg-[var(--card-2)] px-2 py-1.5">
            <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">{level.label}</div>
            <div className="num text-sm" style={{ color: level.color }}>
              ${formatPrice(level.value)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
