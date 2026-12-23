import { useMemo, useState } from 'react'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { SymbolInfo } from '../components/tv/SymbolInfo'
import { TechnicalAnalysis } from '../components/tv/TechnicalAnalysis'
import { useDeskData } from '../context/DataContext'
import { cryptoTvSymbol, displayTicker } from '../lib/symbols'

export function LiveTrackerPage() {
  const { data } = useDeskData()
  const [symbol, setSymbol] = useState('SPY')
  const [query, setQuery] = useState('')

  const leaders = useMemo(() => {
    if (!data) return []
    return [...data.scan.results].sort((a, b) => b.score - a.score).slice(0, 10).map((row) => row.ticker)
  }, [data])

  if (!data) return null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Live Tracker</h1>
          <p className="text-sm text-[var(--muted)]">Full-screen market desk for {displayTicker(symbol)}</p>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (query.trim()) setSymbol(query.trim().toUpperCase())
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Any stock or crypto"
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--accent-text)]">
            Load
          </button>
        </form>
      </div>

      <Group label="Market" items={['SPY', 'QQQ']} active={symbol} onPick={setSymbol} />
      <Group label="Paper Trades" items={data.paperTrades.trades.map((trade) => trade.ticker)} active={symbol} onPick={setSymbol} />
      <Group label="Top Scan Picks" items={leaders} active={symbol} onPick={setSymbol} />
      <Group
        label="Crypto"
        items={data.crypto.watchlist.map((quote) => cryptoTvSymbol(quote.symbol))}
        active={symbol}
        onPick={setSymbol}
      />

      <SymbolInfo symbol={symbol} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.7fr)]">
        <AdvancedChart symbol={symbol} height={620} allowSymbolChange />
        <TechnicalAnalysis symbol={symbol} height={620} />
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
          className={`rounded-full px-2.5 py-1 text-xs ${
            displayTicker(active) === displayTicker(item) || active === item
              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
              : 'bg-[var(--card)] text-[var(--muted)]'
          }`}
        >
          {displayTicker(item)}
        </button>
      ))}
    </div>
  )
}
