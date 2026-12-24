import { useState } from 'react'
import { DetailDrawer, type DrawerSelection } from '../components/DetailDrawer'
import { LiveMarksBadge } from '../components/LiveMarksBadge'
import { useDeskData } from '../context/DataContext'
import { clamp, formatR, formatUsd, signedClass } from '../lib/format'
import { StopStamp } from '../components/StopStamp'
import { isStoppedOut, optionStopLabel, shareDisplayPnl, shareStopLabel, statusLabel } from '../lib/pnl'
import type { OptionPaperTrade, PaperTrade } from '../types'

export function PositionsPage() {
  const { data, liveMarks, marksLive, marksRefreshing, refreshLiveMarks } = useDeskData()
  const [tab, setTab] = useState<'shares' | 'options'>('shares')
  const [selection, setSelection] = useState<DrawerSelection | null>(null)
  const [hover, setHover] = useState<string | null>(null)

  if (!data) return null

  const openTicker = (ticker: string) => {
    setSelection({
      ticker,
      scan: data.scan.results.find((row) => row.ticker === ticker),
      share: data.paperTrades.trades.find((trade) => trade.ticker === ticker),
      option: data.optionsTrades.trades.find((trade) => trade.ticker === ticker),
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[26px] font-semibold tracking-tight">Positions</h1>
          <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
            Simulated
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LiveMarksBadge
            live={marksLive}
            updatedAt={liveMarks?.updated_at_iso}
            refreshing={marksRefreshing}
            onRefresh={refreshLiveMarks}
          />
          <div className="flex rounded-full border border-white/[0.08] p-0.5">
            <TabButton active={tab === 'shares'} onClick={() => setTab('shares')} label={`Shares (${data.paperTrades.trades.length})`} />
            <TabButton active={tab === 'options'} onClick={() => setTab('options')} label={`Options (${data.optionsTrades.trades.length})`} />
          </div>
        </div>
      </div>

      <p className="num text-sm text-[var(--muted)]">
        {tab === 'shares'
          ? `Total ${formatUsd(data.paperTrades.summary.total_pnl_usd)} · Realized ${formatUsd(data.paperTrades.summary.total_realized_pnl_usd)} · Unrealized ${formatUsd(data.paperTrades.summary.total_unrealized_pnl_usd)} · ${formatR(data.paperTrades.summary.avg_r_multiple)}`
          : `${data.optionsTrades.summary.total_contracts} contracts · Total ${formatUsd(data.optionsTrades.summary.total_pnl_usd)} · Realized ${formatUsd(data.optionsTrades.summary.realized_pnl_usd)} · Unrealized ${formatUsd(data.optionsTrades.summary.unrealized_pnl_usd)} · ${formatR(data.optionsTrades.summary.avg_r)}`}
      </p>

      <div className={`position-board grid gap-3 overflow-visible md:grid-cols-2 ${hover ? 'is-hovering' : ''}`}>
        {tab === 'shares'
          ? data.paperTrades.trades.map((trade) => (
              <ShareCard
                key={trade.id}
                trade={trade}
                hot={hover === trade.id}
                onHover={setHover}
                onOpen={() => openTicker(trade.ticker)}
              />
            ))
          : data.optionsTrades.trades.map((trade) => (
              <OptionCard
                key={trade.id}
                trade={trade}
                hot={hover === trade.id}
                onHover={setHover}
                onOpen={() => openTicker(trade.ticker)}
              />
            ))}
      </div>

      <DetailDrawer
        selection={
          selection
            ? {
                ...selection,
                scan: data.scan.results.find((row) => row.ticker === selection.ticker),
                share: data.paperTrades.trades.find((trade) => trade.ticker === selection.ticker),
                option: data.optionsTrades.trades.find((trade) => trade.ticker === selection.ticker),
              }
            : null
        }
        onClose={() => setSelection(null)}
      />
    </div>
  )
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-selected={active}
      className={`halo rounded-full border border-transparent px-3 py-1.5 text-sm ${
        active ? 'is-selected text-[var(--text)]' : 'text-[var(--muted)]'
      }`}
    >
      {label}
    </button>
  )
}

function ShareCard({
  trade,
  hot,
  onHover,
  onOpen,
}: {
  trade: PaperTrade
  hot: boolean
  onHover: (id: string | null) => void
  onOpen: () => void
}) {
  const warn = trade.caveats.length > 0
  const pnl = shareDisplayPnl(trade)
  const markPrice = trade.exit_price ?? trade.current_price
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover(trade.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(trade.id)}
      onBlur={() => onHover(null)}
      className={`halo lift relative w-full rounded-[20px] border border-white/[0.08] px-5 py-4 text-left ${hot ? 'is-hot' : ''}`}
    >
      {isStoppedOut(trade.status) ? <StopStamp label={shareStopLabel(trade.exit_price, trade.stop_price)} /> : null}
      <div className={`flex items-start justify-between gap-3 ${isStoppedOut(trade.status) ? 'pl-6' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="text-[17px] font-medium tracking-tight">{trade.ticker}</div>
          {pnl.closed ? (
            <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
              {statusLabel(trade.status)}
            </span>
          ) : null}
          {warn ? <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber)]" title="Caveat" /> : null}
        </div>
        <div className="text-right">
          <div className={`num text-sm ${signedClass(pnl.usd)}`}>{formatUsd(pnl.usd)}</div>
          <div className="num mt-0.5 text-xs text-[var(--muted)]">{formatR(pnl.r)}</div>
        </div>
      </div>
      <MiniRange
        marks={[
          { value: trade.stop_price, color: 'var(--rose)' },
          { value: trade.entry_price, color: 'var(--amber)' },
          { value: markPrice, color: 'var(--cyan)' },
          { value: trade.pt1_price, color: 'var(--emerald)' },
        ]}
      />
    </button>
  )
}

function OptionCard({
  trade,
  hot,
  onHover,
  onOpen,
}: {
  trade: OptionPaperTrade
  hot: boolean
  onHover: (id: string | null) => void
  onOpen: () => void
}) {
  const warn = trade.caveats.length > 0 || trade.earnings_date < trade.expiration
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => onHover(trade.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(trade.id)}
      onBlur={() => onHover(null)}
      className={`halo lift relative w-full rounded-[20px] border border-white/[0.08] px-5 py-4 text-left ${hot ? 'is-hot' : ''}`}
    >
      {isStoppedOut(trade.status) ? <StopStamp label={optionStopLabel()} /> : null}
      <div className={`flex items-start justify-between gap-3 ${isStoppedOut(trade.status) ? 'pl-6' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="text-[17px] font-medium tracking-tight">
            {trade.ticker} {trade.strike}C
          </div>
          {warn ? <span className="h-1.5 w-1.5 rounded-full bg-[var(--amber)]" title="Caveat" /> : null}
        </div>
        <div className="text-right">
          <div className={`num text-sm ${signedClass(trade.unrealized_pnl_usd)}`}>{formatUsd(trade.unrealized_pnl_usd)}</div>
          <div className="num mt-0.5 text-xs text-[var(--muted)]">{formatR(trade.r_multiple)}</div>
        </div>
      </div>
      <MiniRange
        marks={[
          { value: trade.premium_stop_price, color: 'var(--rose)' },
          { value: trade.entry_mid, color: 'var(--amber)' },
          { value: trade.current_mid, color: 'var(--cyan)' },
          { value: trade.premium_target_price, color: 'var(--emerald)' },
        ]}
      />
    </button>
  )
}

function MiniRange({ marks }: { marks: Array<{ value: number; color: string }> }) {
  const values = marks.map((mark) => mark.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return (
    <div className="relative mt-5 h-px bg-white/[0.08]">
      {marks.map((mark) => (
        <span
          key={`${mark.color}-${mark.value}`}
          className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${clamp(((mark.value - min) / span) * 100, 2, 98)}%`, background: mark.color }}
        />
      ))}
    </div>
  )
}
