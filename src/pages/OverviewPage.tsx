import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DetailDrawer, type DrawerSelection } from '../components/DetailDrawer'
import { LiveBadge } from '../components/LiveBadge'
import { LiveMarksBadge } from '../components/LiveMarksBadge'
import { PositionRace, type RaceMode } from '../components/overview/PositionRace'
import { ScanTable } from '../components/overview/ScanTable'
import { StrengthHeatmap } from '../components/overview/StrengthHeatmap'
import { SweetSpotScatter } from '../components/overview/SweetSpotScatter'
import { SingleQuote } from '../components/tv/SingleQuote'
import { useDeskData } from '../context/DataContext'
import { useLiveCrypto } from '../hooks/useLiveCrypto'
import { formatPct, formatPrice, formatR, formatUsd, signedClass } from '../lib/format'
import { combinedOpenPnl } from '../lib/liveMarks'
import { isStoppedOut, optionDisplayPnl, optionStopLabel, shareDisplayPnl, shareStopLabel } from '../lib/pnl'

type ScanView = 'visuals' | 'table'

export function OverviewPage() {
  const navigate = useNavigate()
  const { data, liveMarks, marksLive, marksRefreshing, refreshLiveMarks } = useDeskData()
  const liveCrypto = useLiveCrypto(data?.crypto)
  const [selection, setSelection] = useState<DrawerSelection | null>(null)
  const [raceMode, setRaceMode] = useState<RaceMode>('pct')
  const [scanView, setScanView] = useState<ScanView>('visuals')
  const [query, setQuery] = useState('')
  const [hoveredTicker, setHoveredTicker] = useState<string | null>(null)

  const scanRows = useMemo(() => data?.scan.results ?? [], [data])
  const needle = query.trim().toUpperCase()
  const matchedRows = useMemo(
    () => (needle ? scanRows.filter((row) => row.ticker.includes(needle)) : scanRows),
    [scanRows, needle],
  )
  const matchPreview = needle ? matchedRows.slice(0, 8) : []

  const race = useMemo(() => {
    if (!data) return []
    return data.paperTrades.trades.map((share) => {
      const option = data.optionsTrades.trades.find((trade) => trade.ticker === share.ticker)
      const sharePnl = shareDisplayPnl(share)
      const optionPnl = option ? optionDisplayPnl(option) : null
      return {
        ticker: share.ticker,
        sharePct: sharePnl.pct,
        optionPct: optionPnl?.pct ?? 0,
        shareUsd: sharePnl.usd,
        optionUsd: optionPnl?.usd ?? 0,
        shareR: sharePnl.r,
        optionR: optionPnl?.r ?? 0,
        shareStopped: isStoppedOut(share.status),
        optionStopped: option ? isStoppedOut(option.status) : false,
        stopLabel: [
          isStoppedOut(share.status) ? shareStopLabel(share.exit_price, share.stop_price) : null,
          option && isStoppedOut(option.status) ? optionStopLabel() : null,
        ]
          .filter(Boolean)
          .join(' · '),
      }
    })
  }, [data])

  if (!data) return null

  const spy20 = data.scan.spy_returns['20d_pct']
  const spy60 = data.scan.spy_returns['60d_pct']
  const regime = spy20 >= 0 && spy60 >= 0 ? 'Risk-on' : spy20 < 0 && spy60 < 0 ? 'Risk-off' : 'Mixed'
  const quotes = liveCrypto?.quotes ?? data.crypto.watchlist
  const openPnl = combinedOpenPnl(data)

  const openTicker = (ticker: string) => {
    setSelection({
      ticker,
      scan: scanRows.find((row) => row.ticker === ticker),
      share: data.paperTrades.trades.find((trade) => trade.ticker === ticker),
      option: data.optionsTrades.trades.find((trade) => trade.ticker === ticker),
    })
  }

  const liveSelection = selection
    ? {
        ...selection,
        scan: scanRows.find((row) => row.ticker === selection.ticker),
        share: data.paperTrades.trades.find((trade) => trade.ticker === selection.ticker),
        option: data.optionsTrades.trades.find((trade) => trade.ticker === selection.ticker),
      }
    : null

  const openSearchMatch = () => {
    const exact = matchedRows.find((row) => row.ticker === needle)
    const next = exact ?? matchedRows[0]
    if (next) openTicker(next.ticker)
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">Overview</h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {regime} · SPY 20d {formatPct(spy20)} · 60d {formatPct(spy60)}
          </p>
        </div>
        <div className="num text-xs text-[var(--muted)]">{scanRows.length} names</div>
      </div>

      <section className="flex flex-col gap-4 border-y border-white/[0.08] py-4 lg:flex-row lg:items-center">
        <div className="grid flex-1 grid-cols-2 gap-3">
          <SingleQuote symbol="SPY" />
          <SingleQuote symbol="QQQ" />
        </div>
        <div className="flex flex-1 flex-wrap items-end justify-between gap-4 px-1">
          {quotes.map((quote) => (
            <div key={quote.symbol} className="min-w-[88px]">
              <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{quote.symbol}</div>
              <div className="num mt-1 text-[17px] tracking-tight">
                ${formatPrice(quote.price_precise_usd ?? quote.price_usd, quote.symbol === 'BTC' ? 0 : quote.symbol === 'DOGE' ? 4 : 2)}
              </div>
              <div className={`num text-xs ${signedClass(quote.day_change_pct)}`}>{formatPct(quote.day_change_pct)}</div>
            </div>
          ))}
          {liveCrypto ? <LiveBadge live={liveCrypto.live} updatedAt={liveCrypto.updatedAt} /> : null}
        </div>
      </section>

      <section className="flex flex-wrap items-end justify-between gap-4">
        <button type="button" onClick={() => navigate('/positions')} className="text-left">
          <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Total P&L</div>
          <div className={`num mt-1 text-[28px] font-semibold tracking-tight ${openPnlTone(openPnl.usd)}`}>
            {formatUsd(openPnl.usd)}{' '}
            <span className="text-[18px] font-semibold">({formatPct(openPnl.pct)})</span>
          </div>
          <div className="num mt-1 text-[11px] text-[var(--muted)]">
            Realized {formatUsd(openPnl.realizedUsd)} · Unrealized {formatUsd(openPnl.unrealizedUsd)}
          </div>
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => navigate('/positions')} className="text-left">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Shares</div>
            <div className={`num mt-1 text-sm font-medium ${openPnlTone(openPnl.sharesUsd)}`}>{formatUsd(openPnl.sharesUsd)}</div>
          </button>
          <button type="button" onClick={() => navigate('/positions')} className="text-left">
            <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Options</div>
            <div className={`num mt-1 text-sm font-medium ${openPnlTone(openPnl.optionsUsd)}`}>{formatUsd(openPnl.optionsUsd)}</div>
          </button>
          <LiveMarksBadge
            live={marksLive}
            updatedAt={liveMarks?.updated_at_iso}
            refreshing={marksRefreshing}
            onRefresh={refreshLiveMarks}
          />
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-[220px] flex-1">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  openSearchMatch()
                }
              }}
              placeholder="Search ticker"
              aria-label="Search ticker"
              className="halo w-full rounded-full border border-white/[0.08] bg-transparent px-4 py-2 text-sm"
            />
            {matchPreview.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {matchPreview.map((row) => (
                  <button
                    key={row.ticker}
                    type="button"
                    onClick={() => openTicker(row.ticker)}
                    className="halo rounded-full border border-white/[0.08] px-2.5 py-1 text-[11px] tracking-wide"
                  >
                    {row.ticker}
                  </button>
                ))}
                {matchedRows.length > matchPreview.length ? (
                  <span className="self-center text-[11px] text-[var(--muted)]">+{matchedRows.length - matchPreview.length}</span>
                ) : null}
              </div>
            ) : needle ? (
              <div className="mt-2 text-[11px] text-[var(--muted)]">No matching tickers</div>
            ) : null}
          </div>
          <div className="flex rounded-full border border-white/[0.08] p-0.5" role="tablist" aria-label="Scan view">
            {(
              [
                ['visuals', 'Visuals'],
                ['table', 'Table'],
              ] as const
            ).map(([view, label]) => (
              <button
                key={view}
                type="button"
                role="tab"
                aria-selected={scanView === view}
                onClick={() => setScanView(view)}
                className={`halo rounded-full border border-transparent px-3 py-1 text-xs ${
                  scanView === view ? 'is-selected text-[var(--text)]' : 'text-[var(--muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {scanView === 'visuals' ? (
          matchedRows.length === 0 ? (
            <div className="py-16 text-center text-sm text-[var(--muted)]">No names match this search.</div>
          ) : (
            <div className="grid gap-10 xl:grid-cols-2">
              <section>
                <Header title="Strength" detail="Size and light follow confluence" />
                <div className="mt-5">
                  <StrengthHeatmap
                    rows={matchedRows}
                    onOpen={openTicker}
                    hoveredTicker={hoveredTicker}
                    onHoverTicker={setHoveredTicker}
                  />
                </div>
              </section>
              <section>
                <Header title="Sweet spot" detail="Stop ≤ 5% · reward ≥ 3R" />
                <div className="mt-5">
                  <SweetSpotScatter
                    rows={matchedRows}
                    onOpen={openTicker}
                    hoveredTicker={hoveredTicker}
                    onHoverTicker={setHoveredTicker}
                  />
                </div>
              </section>
            </div>
          )
        ) : (
          <ScanTable rows={matchedRows} onOpen={openTicker} />
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Header
            title="Shares vs options"
            detail={`Shares ${formatUsd(data.paperTrades.summary.total_pnl_usd)} · ${formatR(data.paperTrades.summary.avg_r_multiple)} · Options ${formatUsd(data.optionsTrades.summary.total_pnl_usd)} · ${formatR(data.optionsTrades.summary.avg_r)}`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <LiveMarksBadge
              live={marksLive}
              updatedAt={liveMarks?.updated_at_iso}
              refreshing={marksRefreshing}
              onRefresh={refreshLiveMarks}
            />
            <div className="flex rounded-full border border-white/[0.08] p-0.5">
              {(
                [
                  ['pct', '% Return'],
                  ['usd', '$ P&L'],
                  ['r', 'R'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRaceMode(mode)}
                  className={`halo rounded-full border border-transparent px-3 py-1 text-xs ${
                    raceMode === mode ? 'is-selected text-[var(--text)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6">
          <PositionRace
            rows={race}
            mode={raceMode}
            onOpen={openTicker}
            hoveredTicker={hoveredTicker}
            onHoverTicker={setHoveredTicker}
          />
        </div>
      </section>

      <DetailDrawer selection={liveSelection} onClose={() => setSelection(null)} />
    </div>
  )
}

function Header({ title, detail }: { title: string; detail: string }) {
  return (
    <div>
      <h2 className="text-[15px] font-medium tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{detail}</p>
    </div>
  )
}

function openPnlTone(value: number) {
  if (value === 0) return 'text-slate-500 dark:text-slate-400'
  return signedClass(value)
}
