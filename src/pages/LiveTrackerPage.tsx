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

      <Group label="Market" items={['SPY', 'QQQ']} active={symbol} onPick={setSymbol} />
      <Group label="Positions" items={data.paperTrades.trades.map((trade) => trade.ticker)} active={symbol} onPick={setSymbol} />
      <Group label="Top Scan Picks" items={leaders} active={symbol} onPick={setSymbol} />
      <Group
        label="Crypto"
        items={data.crypto.watchlist.map((quote) => cryptoTvSymbol(quote.symbol))}
        active={symbol}
        onPick={setSymbol}
      />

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
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs uppercase tracking-wide text-[var(--muted)]">{label}</span>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className={`halo rounded-full border border-transparent px-2.5 py-1 text-xs ${
            displayTicker(active) === displayTicker(item) || active === item
              ? 'is-selected bg-[var(--accent-soft)] text-[var(--accent-text)]'
              : 'bg-[var(--card)] text-[var(--muted)]'
          }`}
        >
          {displayTicker(item)}
        </button>
      ))}
    </div>
  )
}
