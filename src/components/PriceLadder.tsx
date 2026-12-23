import { clamp, fiftyTwoWeekHigh, formatPrice } from '../lib/format'
import type { ScanResult } from '../types'

interface LadderLevel {
  label: string
  value: number
  color: string
  primary?: boolean
}

export function PriceLadder({ scan }: { scan: ScanResult }) {
  const high52 = fiftyTwoWeekHigh(scan.price, scan.indicators.dist_52w_high_pct)
  const levels: LadderLevel[] = [
    { label: 'Stop', value: scan.trade_plan.stop, color: 'var(--rose)', primary: true },
    { label: 'Support', value: scan.sr.nearest_support, color: 'var(--amber)' },
    { label: 'Now', value: scan.price, color: 'var(--cyan)', primary: true },
    { label: 'Entry', value: scan.trade_plan.entry, color: 'var(--amber)', primary: true },
    { label: 'PT1', value: scan.trade_plan.pt1, color: 'var(--emerald)', primary: true },
    { label: 'PT2', value: scan.trade_plan.pt2, color: 'var(--emerald)' },
    { label: 'Resist', value: scan.sr.nearest_resistance, color: 'var(--rose)' },
  ]

  const values = levels.map((level) => level.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const nowLeft = clamp(((scan.price - min) / span) * 100, 2, 98)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
        <span>Price ladder</span>
        <span className="num tracking-normal normal-case">
          52w {high52 != null ? `$${formatPrice(high52)}` : '—'}
        </span>
      </div>

      <div className="relative h-10">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-white/[0.08]" />
        <div
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--cyan)]/55"
          style={{ left: 0, width: `${nowLeft}%` }}
        />
        {levels.map((level) => {
          const left = clamp(((level.value - min) / span) * 100, 2, 98)
          return (
            <div
              key={`${level.label}-${level.value}`}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${left}%` }}
              title={`${level.label} $${formatPrice(level.value)}`}
            >
              <div
                className={`rounded-full ${level.primary ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5 opacity-70'}`}
                style={{
                  background: level.color,
                  boxShadow: level.primary ? `0 0 10px color-mix(in srgb, ${level.color} 55%, transparent)` : undefined,
                }}
              />
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-4 gap-x-3 gap-y-3">
        {levels
          .filter((level) => level.primary)
          .map((level) => (
            <div key={level.label}>
              <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">{level.label}</div>
              <div className="num mt-1 text-sm" style={{ color: level.color }}>
                ${formatPrice(level.value)}
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
