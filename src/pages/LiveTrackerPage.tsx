import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AdvancedChart } from '../components/tv/AdvancedChart'
import { SymbolInfo } from '../components/tv/SymbolInfo'
import { TechnicalAnalysis } from '../components/tv/TechnicalAnalysis'
import { useDeskData } from '../context/DataContext'
import { useLiveCrypto } from '../hooks/useLiveCrypto'
import { formatPct } from '../lib/format'
import { shareDisplayPnl } from '../lib/pnl'
import {
  cryptoTvSymbol,
  displayTicker,
  STOCK_EXCHANGES,
  toTradingViewSymbol,
  type StockExchange,
} from '../lib/symbols'
import type { DeskData } from '../types'

type TrackerTab = 'market' | 'positions' | 'scan' | 'crypto'

const TABS: Array<{ id: TrackerTab; label: string }> = [
  { id: 'market', label: 'Market' },
  { id: 'positions', label: 'Positions' },
  { id: 'scan', label: 'Top Scan Picks' },
  { id: 'crypto', label: 'Crypto' },
]

const MARKET_TAGS: Record<string, string> = {
  SPY: 'S&P 500',
  QQQ: 'Nasdaq 100',
}

export function LiveTrackerPage() {
  const { data } = useDeskData()
  const liveCrypto = useLiveCrypto(data?.crypto)
  const [params] = useSearchParams()
  const initialSymbol = params.get('symbol') || 'SPY'
  const [symbol, setSymbol] = useState(initialSymbol)
  const [tab, setTab] = useState<TrackerTab>('market')
  const [query, setQuery] = useState('')
  const [exchange, setExchange] = useState<StockExchange>('NASDAQ')

  const leaders = useMemo(() => {
    if (!data) return []
    return [...data.scan.results].sort((a, b) => b.score - a.score).slice(0, 10)
  }, [data])

  useEffect(() => {
    const next = params.get('symbol')
    if (!next || !data) return
    setSymbol(next)
    setTab(categoryForSymbol(next, data, leaders.map((row) => row.ticker)) ?? 'market')
  }, [params, data, leaders])

  useEffect(() => {
    if (!data || params.get('symbol')) return
    setTab(categoryForSymbol(symbol, data, leaders.map((row) => row.ticker)) ?? 'market')
  }, [data, leaders, params, symbol])

  if (!data) return null

  const resolved = toTradingViewSymbol(symbol, exchange)
  const quotes = liveCrypto?.quotes ?? data.crypto.watchlist
  const cards = cardsForTab(tab, data, leaders, quotes)

  const loadQuery = () => {
    const raw = query.trim()
    if (!raw) return
    const next = toTradingViewSymbol(raw, exchange)
    setSymbol(next)
    const matched = categoryForSymbol(next, data, leaders.map((row) => row.ticker))
    if (matched) setTab(matched)
  }

  const pickCard = (value: string) => {
    setSymbol(value)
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

      <div className="space-y-1 overflow-visible">
        <div className="glass-tabs" role="tablist" aria-label="Live Tracker categories">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`glass-tab ${tab === item.id ? 'is-active' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ticker-dock" role="list" aria-label={`${TABS.find((item) => item.id === tab)?.label} tickers`}>
          {cards.map((card) => {
            const selected = displayTicker(resolved) === displayTicker(card.symbol) || resolved === card.symbol
            return (
              <button
                key={card.symbol}
                type="button"
                role="listitem"
                onClick={() => pickCard(card.symbol)}
                aria-pressed={selected}
                className={`dock-card ${selected ? 'is-selected' : ''}`}
              >
                <span className="text-[18px] font-bold tracking-tight">{card.label}</span>
                <span className={`dock-pill num ${pillTone(card.toneValue)}`}>{card.pill}</span>
              </button>
            )
          })}
        </div>
      </div>

      <SymbolInfo symbol={resolved} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.7fr)]">
        <AdvancedChart symbol={resolved} height={620} allowSymbolChange />
        <TechnicalAnalysis symbol={resolved} height={620} />
      </div>
    </div>
  )
}

function cardsForTab(
  tab: TrackerTab,
  data: DeskData,
  leaders: DeskData['scan']['results'],
  quotes: DeskData['crypto']['watchlist'],
) {
  if (tab === 'market') {
    return ['SPY', 'QQQ'].map((ticker) => ({
      symbol: ticker,
      label: ticker,
      pill: MARKET_TAGS[ticker],
      toneValue: null as number | null,
    }))
  }
  if (tab === 'positions') {
    return data.paperTrades.trades.map((trade) => {
      const pnl = shareDisplayPnl(trade)
      return {
        symbol: trade.ticker,
        label: trade.ticker,
        pill: formatPct(pnl.pct),
        toneValue: pnl.pct,
      }
    })
  }
  if (tab === 'scan') {
    return leaders.map((row) => ({
      symbol: row.ticker,
      label: row.ticker,
      pill: `Score ${row.score}`,
      toneValue: null as number | null,
    }))
  }
  return quotes.map((quote) => ({
    symbol: cryptoTvSymbol(quote.symbol),
    label: quote.symbol,
    pill: formatPct(quote.day_change_pct),
    toneValue: quote.day_change_pct,
  }))
}

function categoryForSymbol(symbol: string, data: DeskData, leaders: string[]): TrackerTab | null {
  const ticker = displayTicker(symbol)
  if (['BTC', 'XRP', 'DOGE'].includes(ticker) || data.crypto.watchlist.some((quote) => quote.symbol === ticker)) {
    return 'crypto'
  }
  if (data.paperTrades.trades.some((trade) => trade.ticker === ticker)) return 'positions'
  if (leaders.includes(ticker)) return 'scan'
  if (ticker === 'SPY' || ticker === 'QQQ') return 'market'
  return null
}

function pillTone(value: number | null) {
  if (value == null || value === 0) return 'is-flat'
  return value > 0 ? 'is-up' : 'is-down'
}
