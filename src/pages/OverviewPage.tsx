import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDeskData } from '../context/DataContext'
import { useLiveCrypto } from '../hooks/useLiveCrypto'
import { findScan } from '../lib/data'
import { formatPct, formatPrice, formatR, formatUsd, signedClass } from '../lib/format'
import { cryptoTvSymbol } from '../lib/symbols'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { MiniChart } from '../components/tv/MiniChart'
import { SingleQuote } from '../components/tv/SingleQuote'
import { ScanMetrics } from '../components/ScanMetrics'
import { LiveBadge } from './PositionsPage'

export function OverviewPage() {
  const { data } = useDeskData()
  const liveCrypto = useLiveCrypto(data?.crypto)
  const [symbol, setSymbol] = useState('ARM')
  const [query, setQuery] = useState('')

  const leaders = useMemo(() => {
    if (!data) return []
    return [...data.scan.results].sort((a, b) => b.score - a.score).slice(0, 8)
  }, [data])

  if (!data) return null

  const scanHit = findScan(data.scan, symbol)
  const highCount = data.scan.results.filter((row) => row.tier === 'HIGH_CONFLUENCE').length
  const candidateCount = data.scan.results.filter((row) => row.tier === 'CANDIDATE').length
  const spy20 = data.scan.spy_returns['20d_pct']
  const spy60 = data.scan.spy_returns['60d_pct']
  const regime = spy20 >= 0 && spy60 >= 0 ? 'Risk-on' : spy20 < 0 && spy60 < 0 ? 'Risk-off' : 'Mixed'

  const applySearch = () => {
    if (query.trim()) setSymbol(query.trim().toUpperCase())
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-[var(--muted)]">
          {data.scan.universe} · scan {data.scan.generated_at}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs uppercase tracking-wide text-[var(--muted)]">SPY Market Regime</div>
          <div className="mt-2 text-xl font-semibold">{regime}</div>
          <div className="mt-1 text-sm text-[var(--muted)]">
            20d {formatPct(spy20)} · 60d {formatPct(spy60)}
          </div>
          <div className="mt-3 grid gap-2">
            <SingleQuote symbol="SPY" />
            <SingleQuote symbol="QQQ" />
          </div>
        </div>
        <Kpi
          label="Stock Scan Summary"
          value={`${data.scan.scanned_count} scanned`}
          detail={`${highCount} high confluence · ${candidateCount} candidates`}
        />
        <Kpi
          label="Positions"
          value={`${data.paperTrades.trades.length} shares · ${data.optionsTrades.trades.length} options`}
          detail={`Shares $${formatPrice(data.paperTrades.summary.capital_deployed_usd, 0)} · ${formatUsd(data.paperTrades.summary.total_unrealized_pnl_usd)} · ${formatR(data.paperTrades.summary.avg_r_multiple)} · Options $${formatPrice(data.optionsTrades.summary.total_cost_basis_usd)} · ${data.optionsTrades.summary.total_contracts} contracts · ${formatR(data.optionsTrades.summary.avg_r)}`}
        />
        <Kpi
          label="Crypto Pulse"
          value={(liveCrypto?.quotes ?? data.crypto.watchlist).map((row) => row.symbol).join(' · ')}
          detail={(liveCrypto?.quotes ?? data.crypto.watchlist)
            .map((row) => `${row.symbol} ${formatPct(row.day_change_pct)}`)
            .join(' · ')}
        />
      </div>

      <section className="card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Live Stock Tracker</h2>
            <p className="text-sm text-[var(--muted)]">Positions, scan leaders, or any ticker</p>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              applySearch()
            }}
          >
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search symbol"
              className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm outline-none"
            />
            <button type="submit" className="halo rounded-lg border border-transparent bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--accent-text)]">
              Track
            </button>
          </form>
        </div>
        <PillRow
          label="Positions"
          items={data.paperTrades.trades.map((trade) => trade.ticker)}
          active={symbol}
          onPick={setSymbol}
        />
        <PillRow label="Top scan" items={leaders.map((row) => row.ticker)} active={symbol} onPick={setSymbol} />
        <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <AdvancedChart symbol={symbol} height={460} allowSymbolChange />
          <div className="card bg-[var(--card-2)] p-4">
            {scanHit ? (
              <ScanMetrics scan={scanHit} />
            ) : (
              <div className="text-sm text-[var(--muted)]">
                {symbol} is not in the latest 113-stock scan. The live chart still tracks the symbol.
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Positions Snapshot</h2>
            <Link to="/positions" className="halo rounded-md border border-transparent px-2 py-1 text-sm text-[var(--accent-text)]">
              Open desk
            </Link>
          </div>
          <div className="space-y-2">
            {data.paperTrades.trades.map((trade) => (
              <button
                key={trade.id}
                type="button"
                onClick={() => setSymbol(trade.ticker)}
                className="halo flex w-full items-center justify-between rounded-lg border border-transparent bg-[var(--card-2)] px-3 py-2 text-left"
              >
                <div>
                  <div className="font-medium">{trade.ticker}</div>
                  <div className="text-xs text-[var(--muted)]">{trade.setups.join(' · ')}</div>
                </div>
                <div className="text-right">
                  <div className="num">${formatPrice(trade.current_price)}</div>
                  <div className={`num text-xs ${signedClass(trade.unrealized_pnl_usd)}`}>
                    {formatUsd(trade.unrealized_pnl_usd)} · {formatR(trade.r_multiple)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Crypto Pulse</h2>
            {liveCrypto ? <LiveBadge live={liveCrypto.live} updatedAt={liveCrypto.updatedAt} source={liveCrypto.source} /> : null}
          </div>
          <div className="space-y-3">
            {(liveCrypto?.quotes ?? data.crypto.watchlist).map((quote) => (
              <div key={quote.symbol} className="rounded-xl bg-[var(--card-2)] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {quote.name} <span className="text-[var(--muted)]">{quote.symbol}</span>
                    </div>
                    <div className="num text-sm">
                      ${formatPrice(quote.price_precise_usd ?? quote.price_usd)}
                    </div>
                  </div>
                  <div className={`num text-sm ${signedClass(quote.day_change_pct)}`}>
                    {formatPct(quote.day_change_pct)} 24h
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

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="mt-2 text-xl font-semibold">{value}</div>
      <div className="mt-1 text-sm text-[var(--muted)]">{detail}</div>
    </div>
  )
}

function PillRow({
  label,
  items,
  active,
  onPick,
}: {
  label: string
  items: string[]
  active: string
  onPick: (value: string) => void
}) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <span className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</span>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className={`halo rounded-full border border-transparent px-2.5 py-1 text-xs ${
            active === item ? 'is-selected bg-[var(--accent-soft)] text-[var(--accent-text)]' : 'bg-[var(--card-2)] text-[var(--muted)]'
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  )
}
