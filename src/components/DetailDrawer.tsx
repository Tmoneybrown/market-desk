import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { formatNumber, formatPct, formatPrice, formatR, formatUsd, signedClass } from '../lib/format'
import { setupLabel, signalLabel, tierLabel, trendLabel } from '../lib/labels'
import { toTradingViewSymbol } from '../lib/symbols'
import { isStoppedOut, optionDisplayPnl, optionStopLabel, shareDisplayPnl, shareStopLabel, statusLabel } from '../lib/pnl'
import type { OptionPaperTrade, PaperTrade, ScanResult } from '../types'
import { PriceLadder } from './PriceLadder'
import { StopStamp } from './StopStamp'

export interface DrawerSelection {
  ticker: string
  scan?: ScanResult
  share?: PaperTrade
  option?: OptionPaperTrade
}

export function DetailDrawer({ selection, onClose }: { selection: DrawerSelection | null; onClose: () => void }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (!selection) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selection, onClose])

  if (!selection) return null
  const liveSymbol = toTradingViewSymbol(selection.ticker)

  return (
    <div className="drawer-backdrop fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[3px]" onClick={onClose}>
      <aside
        className="drawer-panel flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-white/[0.08] bg-[var(--canvas)] px-6 py-6 shadow-[var(--shadow)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">Detail</div>
            <h2 className="mt-1.5 text-[28px] font-semibold tracking-tight">{selection.ticker}</h2>
            {selection.scan ? (
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                {tierLabel(selection.scan.tier)} · score {selection.scan.score}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="halo rounded-full border border-white/[0.08] p-2 text-[var(--muted)]"
            aria-label="Close detail drawer"
          >
            <X size={16} />
          </button>
        </div>

        <button
          type="button"
          className="halo mb-7 self-start rounded-full border border-white/[0.08] px-3.5 py-1.5 text-sm text-[var(--text)]"
          onClick={() => navigate(`/live?symbol=${encodeURIComponent(liveSymbol)}`)}
        >
          Open in Live Tracker · {liveSymbol}
        </button>

        {selection.scan ? <ScanDetail scan={selection.scan} /> : null}
        {selection.share || selection.option ? (
          <div className="mt-7 space-y-7">
            {selection.share ? <ShareDetail trade={selection.share} /> : null}
            {selection.option ? <OptionDetail trade={selection.option} /> : null}
          </div>
        ) : null}
      </aside>
    </div>
  )
}

function ScanDetail({ scan }: { scan: ScanResult }) {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div className="num text-[32px] tracking-tight">${formatPrice(scan.price)}</div>
        <div className="text-xs text-[var(--muted)]">{scan.date}</div>
      </div>
      <p className="text-sm leading-6 text-[var(--muted)]">{scan.verdict}</p>
      <PriceLadder scan={scan} />
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
        <Row label="Stop" value={`${formatPct(scan.trade_plan.stop_pct)} · $${formatPrice(scan.trade_plan.stop)}`} />
        <Row label="R to PT1" value={`${formatNumber(scan.trade_plan.rr_pt1)}R`} />
        <Row label="Support" value={`$${formatPrice(scan.sr.nearest_support)}`} />
        <Row label="Resistance" value={`$${formatPrice(scan.sr.nearest_resistance)}`} />
        <Row label="RS 20d" value={formatPct(scan.indicators.rs_vs_spy_20d)} />
        <Row label="RS 60d" value={formatPct(scan.indicators.rs_vs_spy_60d)} />
        <Row label="Trend" value={`${trendLabel(scan.trend_daily)} / ${trendLabel(scan.trend_weekly)}`} />
        <Row label="RSI" value={formatNumber(scan.indicators.rsi14)} />
      </dl>
      <Tags label="Setups" items={scan.setups.map(setupLabel)} />
      <Tags label="Signals" items={scan.signals.map(signalLabel)} />
      <Tags label="Warnings" items={scan.warnings.map(signalLabel)} warn />
    </div>
  )
}

function ShareDetail({ trade }: { trade: PaperTrade }) {
  const pnl = shareDisplayPnl(trade)
  return (
    <section className="relative border-t border-white/[0.08] pt-6">
      {isStoppedOut(trade.status) ? <StopStamp label={shareStopLabel(trade.exit_price, trade.stop_price)} /> : null}
      <div className={`text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] ${isStoppedOut(trade.status) ? 'pl-7' : ''}`}>Share position · {trade.id}</div>
      <div className={`num mt-2 text-xl ${signedClass(pnl.usd)}`}>
        {formatUsd(pnl.usd)} · {formatPct(pnl.pct)} · {formatR(pnl.r)}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
        <Row label="Entry" value={`$${formatPrice(trade.entry_price)}`} />
        <Row label={pnl.closed ? 'Exit' : 'Current'} value={`$${formatPrice(trade.exit_price ?? trade.current_price)}`} />
        <Row label="Stop" value={`$${formatPrice(trade.stop_price)}`} />
        <Row label="PT1" value={`$${formatPrice(trade.pt1_price)}`} />
        <Row label="Size" value={formatUsd(trade.position_size_usd, 0)} />
        <Row label="Status" value={statusLabel(trade.status)} />
      </dl>
      <Tags label="Setups" items={trade.setups} />
      <Tags label="Caveats" items={[...(trade.exit_reason ? [trade.exit_reason] : []), ...trade.caveats]} warn />
    </section>
  )
}

function OptionDetail({ trade }: { trade: OptionPaperTrade }) {
  const earnings = trade.earnings_date < trade.expiration
  const notes = trade.selection_notes.filter((note) => /spread|open interest/i.test(note))
  const pnl = optionDisplayPnl(trade)
  return (
    <section className="relative border-t border-white/[0.08] pt-6">
      {isStoppedOut(trade.status) ? <StopStamp label={optionStopLabel()} /> : null}
      <div className={`text-[10px] uppercase tracking-[0.16em] text-[var(--muted)] ${isStoppedOut(trade.status) ? 'pl-7' : ''}`}>
        {trade.ticker} {trade.strike}C · {trade.expiration}
      </div>
      <div className={`num mt-2 text-xl ${signedClass(pnl.usd)}`}>
        {formatUsd(pnl.usd)} · {formatPct(pnl.pct)} · {formatR(pnl.r)}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
        <Row label="Entry mid" value={`$${formatPrice(trade.entry_mid)}`} />
        <Row label="Current mid" value={`$${formatPrice(trade.current_mid)}`} />
        <Row label="Bid / ask" value={`$${formatPrice(trade.current_bid)} / $${formatPrice(trade.current_ask)}`} />
        <Row label="IV" value={`${(trade.current_iv * 100).toFixed(1)}%`} />
        <Row label="Delta" value={trade.current_delta_est.toFixed(3)} />
        <Row label="Open interest" value={String(trade.current_oi)} />
        <Row label="Contracts" value={String(trade.contracts)} />
        <Row label="Cost basis" value={formatUsd(trade.cost_basis_usd)} />
        <Row label="Underlying stop" value={`$${formatPrice(trade.underlying_stop)}`} />
        <Row label="Underlying PT1" value={`$${formatPrice(trade.underlying_pt1)}`} />
      </dl>
      <Tags
        label="Caveats"
        items={[...(earnings ? [`Earnings ${trade.earnings_date} before expiration`] : []), ...trade.caveats, ...notes]}
        warn
      />
    </section>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">{label}</dt>
      <dd className="num mt-1">{value}</dd>
    </div>
  )
}

function Tags({ label, items, warn }: { label: string; items: string[]; warn?: boolean }) {
  if (items.length === 0) return null
  return (
    <div className="mt-4">
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">{label}</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className={`rounded-full px-2 py-0.5 text-[11px] ${warn ? 'bg-amber-500/10 text-[var(--amber)]' : 'bg-white/[0.04] text-[var(--muted)]'}`}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
