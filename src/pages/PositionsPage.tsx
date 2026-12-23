import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { RangeTracker } from '../components/RangeTracker'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { MiniChart } from '../components/tv/MiniChart'
import { useDeskData } from '../context/DataContext'
import { useLiveCrypto } from '../hooks/useLiveCrypto'
import { clamp, formatPct, formatPrice, formatR, formatTimestamp, formatUsd, signedClass } from '../lib/format'
import { cryptoTvSymbol, toTradingViewSymbol } from '../lib/symbols'
import type { OptionPaperTrade, PaperTrade } from '../types'

const BAR_COLORS = ['#34D399', '#38BDF8', '#FBBF24', '#FB7185', '#A78BFA']

export function PositionsPage() {
  const { data } = useDeskData()
  const liveCrypto = useLiveCrypto(data?.crypto)
  const [tab, setTab] = useState<'shares' | 'options'>('shares')
  const [openId, setOpenId] = useState<string | null>(null)

  const setupBars = useMemo(() => {
    if (!data) return []
    return Object.entries(data.paperTrades.summary.setup_stats_all)
      .map(([name, stat]) => ({ name, avg_r: stat.avg_r, trades: stat.trades }))
      .sort((a, b) => b.avg_r - a.avg_r)
  }, [data])

  if (!data) return null
  const selected = data.paperTrades.trades.find((trade) => trade.id === openId) ?? null
  const shareSummary = data.paperTrades.summary
  const optionSummary = data.optionsTrades.summary

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">Positions</h1>
            <span className="rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5 text-[11px] uppercase tracking-wide text-[var(--muted)]">
              Simulated
            </span>
          </div>
          <p className="text-sm text-[var(--muted)]">
            Public test positions · shares updated {data.paperTrades.updated_at} · options updated {data.optionsTrades.updated_at}
          </p>
        </div>
        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
          <TabButton active={tab === 'shares'} onClick={() => setTab('shares')} label={`Shares (${data.paperTrades.trades.length})`} />
          <TabButton active={tab === 'options'} onClick={() => setTab('options')} label={`Options (${data.optionsTrades.trades.length})`} />
        </div>
      </div>

      {tab === 'shares' ? (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            <SummaryCard label="Deployed" value={formatUsd(shareSummary.capital_deployed_usd, 0)} />
            <SummaryCard label="Open / Closed" value={`${shareSummary.open} / ${shareSummary.closed}`} />
            <SummaryCard label="Unrealized P&L" value={formatUsd(shareSummary.total_unrealized_pnl_usd)} tone={shareSummary.total_unrealized_pnl_usd} />
            <SummaryCard label="Avg R" value={formatR(shareSummary.avg_r_multiple)} tone={shareSummary.avg_r_multiple} />
          </div>

          <section className="card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Range Tracker</h2>
              <div className="text-xs text-[var(--muted)]">Stop → Entry → Current → PT1 → PT2</div>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {data.paperTrades.trades.map((trade) => (
                <RangeTracker
                  key={trade.id}
                  trade={trade}
                  onSelect={() => setOpenId((current) => (current === trade.id ? null : trade.id))}
                />
              ))}
            </div>
          </section>

          {selected ? <TradeDetail trade={selected} /> : null}

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="card p-4">
              <h2 className="text-lg font-semibold">Average R-Multiple by Setup Type</h2>
              <p className="mb-3 text-sm text-[var(--muted)]">Ranked by average R from open Batch 1 share positions</p>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={setupBars} layout="vertical" margin={{ left: 24, right: 16 }}>
                    <CartesianGrid stroke="var(--border)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={150} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                      formatter={(value, _name, item) => [`${formatR(Number(value))} · ${item.payload.trades} trades`, 'Avg R']}
                    />
                    <Bar dataKey="avg_r" radius={[0, 8, 8, 0]}>
                      {setupBars.map((row, index) => (
                        <Cell key={row.name} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">{shareSummary.best_worst_note}</p>
            </section>
            <CryptoPulsePanel live={liveCrypto} />
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
            <SummaryCard label="Open Calls" value={String(optionSummary.open_trades)} />
            <SummaryCard label="Total Contracts" value={String(optionSummary.total_contracts)} />
            <SummaryCard label="Capital Deployed" value={`$${formatPrice(optionSummary.total_cost_basis_usd)}`} />
            <SummaryCard label="Market Value" value={`$${formatPrice(optionSummary.total_market_value_usd)}`} />
            <SummaryCard label="Unrealized P&L" value={formatUsd(optionSummary.unrealized_pnl_usd)} tone={optionSummary.unrealized_pnl_usd} />
            <SummaryCard label="Avg R" value={formatR(optionSummary.avg_r)} tone={optionSummary.avg_r} />
          </div>
          <div className="grid gap-3 xl:grid-cols-2">
            {data.optionsTrades.trades.map((trade) => (
              <OptionCard key={trade.id} trade={trade} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-selected={active}
      className={`halo rounded-lg border border-transparent px-3 py-1.5 text-sm ${
        active ? 'is-selected bg-[var(--accent-soft)] text-[var(--accent-text)]' : 'text-[var(--muted)]'
      }`}
    >
      {label}
    </button>
  )
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone?: number }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className={`num mt-2 text-xl font-semibold ${tone == null ? '' : signedClass(tone)}`}>{value}</div>
    </div>
  )
}

function OptionCard({ trade }: { trade: OptionPaperTrade }) {
  const navigate = useNavigate()
  const earningsBeforeExpiry = trade.earnings_date < trade.expiration
  const notes = trade.selection_notes.filter((note) => /spread|open interest/i.test(note))
  const pills = [
    ...(earningsBeforeExpiry ? [`Earnings ${trade.earnings_date} before expiration`] : []),
    ...trade.caveats,
    ...notes,
  ]

  return (
    <article className="halo card border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">
            {trade.ticker} {formatStrike(trade.strike)}C
          </div>
          <div className="text-xs text-[var(--muted)]">
            {trade.id} · {formatExpiry(trade.expiration)} · {trade.contracts} contract{trade.contracts === 1 ? '' : 's'} · cost {formatUsd(trade.cost_basis_usd)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[var(--card-2)] px-2 py-1 text-xs text-[var(--muted)]">{trade.dte} DTE</span>
          <span className={`num rounded-full px-2 py-1 text-xs ${trade.r_multiple >= 0 ? 'bg-emerald-500/15 text-[var(--emerald)]' : 'bg-rose-500/15 text-[var(--rose)]'}`}>
            {formatR(trade.r_multiple)}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
        <Metric label="Entry mid" value={`$${formatPrice(trade.entry_mid)}`} />
        <Metric label="Current mid" value={`$${formatPrice(trade.current_mid)}`} />
        <Metric label="Bid / Ask" value={`$${formatPrice(trade.current_bid)} / $${formatPrice(trade.current_ask)}`} />
        <Metric label="IV" value={`${(trade.current_iv * 100).toFixed(1)}%`} />
        <Metric label="Est. delta" value={trade.current_delta_est.toFixed(3)} />
        <Metric label="Unrealized P&L" value={`${formatUsd(trade.unrealized_pnl_usd)} · ${formatPct(trade.unrealized_pnl_pct)}`} tone={trade.unrealized_pnl_usd} />
      </div>

      <PremiumRange trade={trade} />
      <UnderlyingRange trade={trade} />

      {pills.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pills.map((pill) => (
            <span key={pill} className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] text-[var(--amber)]">
              {pill}
            </span>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        className="halo mt-3 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--accent-text)]"
        onClick={() => navigate(`/live?symbol=${encodeURIComponent(toTradingViewSymbol(trade.ticker))}`)}
      >
        Live Chart · {toTradingViewSymbol(trade.ticker)}
      </button>
    </article>
  )
}

function PremiumRange({ trade }: { trade: OptionPaperTrade }) {
  const marks = [
    { label: 'Stop -40%', value: trade.premium_stop_price, color: '#FB7185' },
    { label: 'Entry', value: trade.entry_mid, color: '#FBBF24' },
    { label: 'Current', value: trade.current_mid, color: '#22D3EE' },
    { label: 'Target +100%', value: trade.premium_target_price, color: '#34D399' },
  ]
  return <LevelBar title="Premium Stop (-40%) → Entry → Current → Target (+100%)" marks={marks} />
}

function UnderlyingRange({ trade }: { trade: OptionPaperTrade }) {
  const marks = [
    { label: 'Stop', value: trade.underlying_stop, color: '#FB7185' },
    { label: 'Current', value: trade.current_underlying, color: '#22D3EE' },
    { label: 'PT1', value: trade.underlying_pt1, color: '#34D399' },
  ]
  return <LevelBar title="Underlying Stop / Current / PT1" marks={marks} />
}

function LevelBar({ title, marks }: { title: string; marks: Array<{ label: string; value: number; color: string }> }) {
  const values = marks.map((mark) => mark.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return (
    <div className="mt-3">
      <div className="mb-1 text-[11px] text-[var(--muted)]">{title}</div>
      <div className="relative h-3 rounded-full bg-[var(--card-2)]">
        {marks.map((mark) => (
          <span
            key={mark.label}
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--card)]"
            style={{ left: `${clamp(((mark.value - min) / span) * 100, 2, 98)}%`, background: mark.color }}
            title={`${mark.label} ${formatPrice(mark.value)}`}
          />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
        {marks.map((mark) => (
          <span key={mark.label}>
            {mark.label} <span className="num text-[var(--text)]">${formatPrice(mark.value)}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: number }) {
  return (
    <div className="rounded-lg bg-[var(--card-2)] px-2 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className={`num ${tone == null ? '' : signedClass(tone)}`}>{value}</div>
    </div>
  )
}

function CryptoPulsePanel({ live }: { live: ReturnType<typeof useLiveCrypto> }) {
  if (!live) return null
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Crypto Pulse</h2>
        <LiveBadge live={live.live} updatedAt={live.updatedAt} source={live.source} />
      </div>
      <div className="space-y-3">
        {live.quotes.map((quote) => (
          <div key={quote.symbol} className="rounded-xl bg-[var(--card-2)] p-3">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <div className="font-medium">{quote.name}</div>
                <div className="text-xs text-[var(--muted)]">{quote.symbol}</div>
              </div>
              <div className="text-right">
                <div className="num">${formatPrice(quote.price_precise_usd ?? quote.price_usd)}</div>
                <div className={`num text-xs ${signedClass(quote.day_change_pct)}`}>{formatPct(quote.day_change_pct)} 24h</div>
              </div>
            </div>
            <MiniChart symbol={cryptoTvSymbol(quote.symbol)} height={148} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function LiveBadge({ live, updatedAt, source }: { live: boolean; updatedAt: string; source: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
      <span className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-400' : 'bg-[var(--muted)]'}`} />
      {live ? 'Live' : 'Snapshot'} · {source} · {formatTimestamp(updatedAt)}
    </div>
  )
}

function TradeDetail({ trade }: { trade: PaperTrade }) {
  return (
    <section className="card p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {trade.ticker} · {trade.id}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {trade.batch} · entered {trade.entry_date} {trade.entry_time_ct} CT · {trade.status}
          </p>
        </div>
        <div className={`num text-lg ${signedClass(trade.unrealized_pnl_usd)}`}>
          {formatUsd(trade.unrealized_pnl_usd)} · {formatR(trade.r_multiple)}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <AdvancedChart symbol={trade.ticker} height={380} />
        <div className="space-y-2 text-sm">
          <Detail label="Entry" value={`$${formatPrice(trade.entry_price)}`} />
          <Detail label="Current" value={`$${formatPrice(trade.current_price)}`} />
          <Detail label="Stop" value={`$${formatPrice(trade.stop_price)} (${formatPct(-trade.stop_pct)})`} />
          <Detail label="PT1 / PT2" value={`$${formatPrice(trade.pt1_price)} / $${formatPrice(trade.pt2_price)}`} />
          <Detail label="Simulated size" value={formatUsd(trade.position_size_usd, 0)} />
          <Detail label="Hypothetical shares" value={trade.shares.toFixed(4)} />
          <Detail label="Risk / reward to PT1" value={`${formatUsd(trade.risk_usd)} / ${formatUsd(trade.reward_to_pt1_usd)}`} />
          <Detail label="Score / tier" value={`${trade.score} · ${trade.tier}`} />
        </div>
      </div>
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--card-2)] px-3 py-2">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="num">{value}</span>
    </div>
  )
}

function formatStrike(strike: number): string {
  return Number.isInteger(strike) ? String(strike) : String(strike)
}

function formatExpiry(value: string): string {
  const date = new Date(`${value}T00:00:00`)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
