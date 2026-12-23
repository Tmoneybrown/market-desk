import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { RangeTracker } from '../components/RangeTracker'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { MiniChart } from '../components/tv/MiniChart'
import { useDeskData } from '../context/DataContext'
import { formatPct, formatPrice, formatR, formatUsd, signedClass } from '../lib/format'
import { cryptoTvSymbol } from '../lib/symbols'
import type { PaperTrade } from '../types'

const BAR_COLORS = ['#34D399', '#38BDF8', '#FBBF24', '#FB7185', '#A78BFA']

export function PaperTradesPage() {
  const { data } = useDeskData()
  const [openId, setOpenId] = useState<string | null>(null)

  const setupBars = useMemo(() => {
    if (!data) return []
    return Object.entries(data.paperTrades.summary.setup_stats_all)
      .map(([name, stat]) => ({ name, avg_r: stat.avg_r, trades: stat.trades }))
      .sort((a, b) => b.avg_r - a.avg_r)
  }, [data])

  if (!data) return null
  const selected = data.paperTrades.trades.find((trade) => trade.id === openId) ?? null
  const summary = data.paperTrades.summary

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Batch 1 Paper Trades</h1>
          <p className="text-sm text-[var(--muted)]">
            {data.paperTrades.name} · updated {data.paperTrades.updated_at}
          </p>
        </div>
        <div className="rounded-full border border-emerald-600/30 bg-emerald-500/10 px-3 py-1 text-xs text-[var(--emerald)]">
          Live paper trades · {summary.open} open
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <SummaryCard label="Deployed" value={formatUsd(summary.capital_deployed_usd, 0)} />
        <SummaryCard label="Open / Closed" value={`${summary.open} / ${summary.closed}`} />
        <SummaryCard
          label="Unrealized P&L"
          value={formatUsd(summary.total_unrealized_pnl_usd)}
          tone={summary.total_unrealized_pnl_usd}
        />
        <SummaryCard label="Avg R" value={formatR(summary.avg_r_multiple)} tone={summary.avg_r_multiple} />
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
          <p className="mb-3 text-sm text-[var(--muted)]">Ranked by average R from open Batch 1 trades</p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={setupBars} layout="vertical" margin={{ left: 24, right: 16 }}>
                <CartesianGrid stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={150} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                  formatter={(value, _name, item) => [
                    `${formatR(Number(value))} · ${item.payload.trades} trades`,
                    'Avg R',
                  ]}
                />
                <Bar dataKey="avg_r" radius={[0, 8, 8, 0]}>
                  {setupBars.map((row, index) => (
                    <Cell key={row.name} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">{summary.best_worst_note}</p>
        </section>

        <section className="card p-4">
          <h2 className="text-lg font-semibold">Crypto Pulse</h2>
          <p className="mb-3 text-sm text-[var(--muted)]">
            {data.crypto.source} · {data.crypto.updated_at}
          </p>
          <div className="space-y-3">
            {data.crypto.watchlist.map((quote) => (
              <div key={quote.symbol} className="rounded-xl bg-[var(--card-2)] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{quote.name}</div>
                    <div className="text-xs text-[var(--muted)]">{quote.symbol}</div>
                  </div>
                  <div className="text-right">
                    <div className="num">${formatPrice(quote.price_precise_usd ?? quote.price_usd)}</div>
                    <div className={`num text-xs ${signedClass(quote.day_change_pct)}`}>
                      {formatPct(quote.day_change_pct)} 24h
                    </div>
                  </div>
                </div>
                <MiniChart symbol={cryptoTvSymbol(quote.symbol)} height={148} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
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
          <Detail label="Paper size" value={formatUsd(trade.position_size_usd, 0)} />
          <Detail label="Hypothetical shares" value={trade.shares.toFixed(4)} />
          <Detail label="Risk / reward to PT1" value={`${formatUsd(trade.risk_usd)} / ${formatUsd(trade.reward_to_pt1_usd)}`} />
          <Detail label="Score / tier" value={`${trade.score} · ${trade.tier}`} />
          <Detail label="Trend D/W" value={`${trade.trend_daily} / ${trade.trend_weekly}`} />
          <div>
            <div className="text-xs uppercase tracking-wide text-[var(--muted)]">Setups</div>
            <div>{trade.setups.join(' · ')}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-[var(--muted)]">Key signals</div>
            <ul className="list-disc pl-4 text-[var(--muted)]">
              {trade.key_signals.map((signal) => (
                <li key={signal}>{signal}</li>
              ))}
            </ul>
          </div>
          {trade.caveats.length > 0 ? (
            <div>
              <div className="text-xs uppercase tracking-wide text-[var(--muted)]">Caveats</div>
              <ul className="list-disc pl-4 text-[var(--amber)]">
                {trade.caveats.map((caveat) => (
                  <li key={caveat}>{caveat}</li>
                ))}
              </ul>
            </div>
          ) : null}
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
