import { formatNumber, formatPct, formatPrice } from '../lib/format'
import { setupLabel, signalLabel, tierLabel, trendLabel } from '../lib/labels'
import type { ScanResult } from '../types'
import { PriceLadder } from './PriceLadder'

export function ScanMetrics({ scan }: { scan: ScanResult }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-semibold">{scan.ticker}</div>
          <div className="text-sm text-[var(--muted)]">
            {tierLabel(scan.tier)} · score {scan.score} · {scan.date}
          </div>
        </div>
        <div className="num text-2xl">${formatPrice(scan.price)}</div>
      </div>
      <p className="text-sm leading-6 text-[var(--muted)]">{scan.verdict}</p>
      <PriceLadder scan={scan} />
      <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-3">
        <Metric label="Daily trend" value={trendLabel(scan.trend_daily)} />
        <Metric label="Weekly trend" value={trendLabel(scan.trend_weekly)} />
        <Metric label="RSI 14" value={formatNumber(scan.indicators.rsi14)} />
        <Metric label="ADX 14" value={formatNumber(scan.indicators.adx14)} />
        <Metric label="RS vs SPY 20d" value={formatPct(scan.indicators.rs_vs_spy_20d)} />
        <Metric label="RS vs SPY 60d" value={formatPct(scan.indicators.rs_vs_spy_60d)} />
        <Metric label="Stop %" value={formatPct(-scan.trade_plan.stop_pct)} />
        <Metric label="R:R to PT1" value={formatNumber(scan.trade_plan.rr_pt1)} />
        <Metric label="Hull 55" value={`${scan.indicators.hull_color} · ${formatPrice(scan.indicators.hull55)}`} />
      </div>
      <TagRow label="Setups" items={scan.setups.map(setupLabel)} empty="No setup tagged" />
      <TagRow label="Signals" items={scan.signals.map(signalLabel)} empty="No signals" />
      <TagRow label="Warnings" items={scan.warnings.map(signalLabel)} empty="No warnings" tone="warn" />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[var(--card-2)] px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="num mt-0.5">{value}</div>
    </div>
  )
}

function TagRow({
  label,
  items,
  empty,
  tone,
}: {
  label: string
  items: string[]
  empty: string
  tone?: 'warn'
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="text-xs text-[var(--muted)]">{empty}</span>
        ) : (
          items.map((item) => (
            <span
              key={item}
              className={`rounded-full px-2 py-0.5 text-[11px] ${
                tone === 'warn' ? 'bg-rose-500/10 text-[var(--rose)]' : 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
              }`}
            >
              {item}
            </span>
          ))
        )}
      </div>
    </div>
  )
}
