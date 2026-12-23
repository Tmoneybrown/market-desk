import { useMemo, useState } from 'react'
import { DetailDrawer, type DrawerSelection } from '../components/DetailDrawer'
import { useDeskData } from '../context/DataContext'
import { formatNumber, formatPct, formatPrice } from '../lib/format'
import { setupLabel, tierLabel, TIER_COLORS } from '../lib/labels'
import type { ScanResult } from '../types'

export function ScanPage() {
  const { data } = useDeskData()
  const [query, setQuery] = useState('')
  const [tier, setTier] = useState('ALL')
  const [setup, setSetup] = useState('ALL')
  const [selected, setSelected] = useState<ScanResult | null>(null)

  const visible = useMemo(() => data?.scan.results ?? [], [data])

  const setups = useMemo(() => [...new Set(visible.flatMap((row) => row.setups))].sort(), [visible])

  const filtered = useMemo(() => {
    const needle = query.trim().toUpperCase()
    return visible
      .filter((row) => {
        if (needle && !row.ticker.includes(needle)) return false
        if (tier !== 'ALL' && row.tier !== tier) return false
        if (setup !== 'ALL' && !row.setups.includes(setup)) return false
        return true
      })
      .sort((a, b) => b.score - a.score || a.ticker.localeCompare(b.ticker))
  }, [visible, query, tier, setup])

  if (!data) return null

  const selection: DrawerSelection | null = selected
    ? {
        ticker: selected.ticker,
        scan: selected,
        share: data.paperTrades.trades.find((trade) => trade.ticker === selected.ticker),
        option: data.optionsTrades.trades.find((trade) => trade.ticker === selected.ticker),
      }
    : null

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight">Stock Scan</h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">{filtered.length} names</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search ticker"
          className="halo min-w-[180px] flex-1 rounded-full border border-white/[0.08] bg-transparent px-4 py-2 text-sm"
        />
        <select
          value={tier}
          onChange={(event) => setTier(event.target.value)}
          className="halo rounded-full border border-white/[0.08] bg-transparent px-3 py-2 text-sm"
        >
          <option value="ALL">All tiers</option>
          <option value="HIGH_CONFLUENCE">High confluence</option>
          <option value="CANDIDATE">Candidate</option>
          <option value="WATCHLIST_WAIT_LEVEL">Watchlist</option>
          <option value="PASS">Pass</option>
        </select>
        <select
          value={setup}
          onChange={(event) => setSetup(event.target.value)}
          className="halo rounded-full border border-white/[0.08] bg-transparent px-3 py-2 text-sm"
        >
          <option value="ALL">All setups</option>
          {setups.map((code) => (
            <option key={code} value={code}>
              {setupLabel(code)}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-3 font-medium">Ticker</th>
              <th className="px-3 py-3 text-right font-medium">Price</th>
              <th className="px-3 py-3 text-right font-medium">Score</th>
              <th className="px-3 py-3 font-medium">Tier</th>
              <th className="px-3 py-3 font-medium">Setup</th>
              <th className="px-3 py-3 text-right font-medium">Stop %</th>
              <th className="px-3 py-3 text-right font-medium">R to PT1</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.ticker}
                tabIndex={0}
                className="halo cursor-pointer border-t border-white/[0.08]"
                onClick={() => setSelected(row)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelected(row)
                  }
                }}
              >
                <td className="px-3 py-3.5 font-medium tracking-tight">{row.ticker}</td>
                <td className="num px-3 py-3.5 text-right">${formatPrice(row.price)}</td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <span
                      className="h-1 w-10 overflow-hidden rounded-full bg-white/[0.06]"
                      aria-hidden
                    >
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${Math.min(row.score / 11, 1) * 100}%`,
                          background: TIER_COLORS[row.tier] ?? 'var(--cyan)',
                        }}
                      />
                    </span>
                    <span className="num w-5 text-right">{row.score}</span>
                  </div>
                </td>
                <td className="px-3 py-3.5 text-[var(--muted)]">{tierLabel(row.tier)}</td>
                <td className="px-3 py-3.5 text-xs text-[var(--muted)]">{row.setups.map(setupLabel).join(', ') || '—'}</td>
                <td className="num px-3 py-3.5 text-right">{formatPct(row.trade_plan.stop_pct)}</td>
                <td className="num px-3 py-3.5 text-right">{formatNumber(row.trade_plan.rr_pt1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <div className="px-3 py-12 text-center text-sm text-[var(--muted)]">No names match these filters.</div>
        ) : null}
      </div>

      <DetailDrawer selection={selection} onClose={() => setSelected(null)} />
    </div>
  )
}
