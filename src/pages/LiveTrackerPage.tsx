import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { SymbolInfo } from '../components/tv/SymbolInfo'
import { TechnicalAnalysis } from '../components/tv/TechnicalAnalysis'
import { useDeskData } from '../context/DataContext'
import {
  cryptoTvSymbol,
  displayTicker,
  STOCK_EXCHANGES,
  toTradingViewSymbol,
  type StockExchange,
} from '../lib/symbols'

export function LiveTrackerPage() {
  const { data } = useDeskData()
  const [params] = useSearchParams()
  const [symbol, setSymbol] = useState(params.get('symbol') || 'SPY')
  const [query, setQuery] = useState('')
  const [exchange, setExchange] = useState<StockExchange>('NASDAQ')

  useEffect(() => {
    const next = params.get('symbol')
    if (next) setSymbol(next)
  }, [params])

  const leaders = useMemo(() => {
    if (!data) return []
    return [...data.scan.results]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((row) => row.ticker)
  }, [data])

  if (!data) return null

  const resolved = toTradingViewSymbol(symbol, exchange)

  const loadQuery = () => {
    const raw = query.trim()
    if (!raw) return
    setSymbol(toTradingViewSymbol(raw, exchange))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Live Tracker</h1>
          <p className="text-sm text-[var(--muted)]">
            Full-screen market desk for {displayTicker(resolved)} · {resolved}
          </p>
        </div>
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            loadQuery()
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ticker or EXCHANGE:TICKER"
            className="halo rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
          />
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--card)] p-0.5" role="group" aria-label="Exchange for custom tickers">
            {STOCK_EXCHANGES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setExchange(item)}
                className={`halo rounded-md border border-transparent px-2 py-1.5 text-xs ${
                  exchange === item ? 'is-selected bg-[var(--accent-soft)] text-[var(--accent-text)]' : 'text-[var(--muted)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <button type="submit" className="halo rounded-lg border border-transparent bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--accent-text)]">
            Load
          </button>
        </form>
      </div>

      <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] py-1">
        <Group label="Market" items={['SPY', 'QQQ']} active={symbol} onPick={setSymbol} />
        <Group label="Positions" items={data.paperTrades.trades.map((trade) => trade.ticker)} active={symbol} onPick={setSymbol} />
        <Group label="Top Scan Picks" items={leaders} active={symbol} onPick={setSymbol} />
        <Group
          label="Crypto"
          items={data.crypto.watchlist.map((quote) => cryptoTvSymbol(quote.symbol))}
          active={symbol}
          onPick={setSymbol}
        />
      </div>

      <SymbolInfo symbol={resolved} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.7fr)]">
        <AdvancedChart symbol={resolved} height={620} allowSymbolChange />
        <TechnicalAnalysis symbol={resolved} height={620} />
      </div>
    </div>
  )
}

function Group({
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
    <div className="grid grid-cols-1 items-start gap-x-5 gap-y-2 py-3 sm:grid-cols-[148px_minmax(0,1fr)]">
      <div className="flex items-center gap-2 pt-1.5">
        <span className="h-1 w-1 shrink-0 rounded-full bg-slate-400 dark:bg-zinc-500" aria-hidden="true" />
        <span className="pointer-events-none select-none text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-zinc-400">
          {label}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => {
          const selected = displayTicker(active) === displayTicker(item) || active === item
          return (
            <button
              key={item}
              type="button"
              onClick={() => onPick(item)}
              aria-pressed={selected}
              className={`halo num rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                selected
                  ? 'is-selected border-white/70 bg-[var(--accent-soft)] text-[var(--text)]'
                  : 'border-[var(--border)] bg-transparent text-[var(--text)] hover:border-white/50'
              }`}
            >
              {displayTicker(item)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
