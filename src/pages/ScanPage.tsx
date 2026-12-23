import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'
import { ScanDrawer } from '../components/ScanDrawer'
import { useDeskData } from '../context/DataContext'
import { formatNumber, formatPct, formatPrice } from '../lib/format'
import { setupLabel, tierLabel, TIER_COLORS } from '../lib/labels'
import type { ScanResult } from '../types'

type SortKey = 'score' | 'price' | 'ticker' | 'rs' | 'rr'

export function ScanPage() {
  const { data } = useDeskData()
  const [query, setQuery] = useState('')
  const [tier, setTier] = useState('ALL')
  const [setup, setSetup] = useState('ALL')
  const [minScore, setMinScore] = useState(0)
  const [sortKey, setSortKey] = useState<SortKey>('score')
  const [selected, setSelected] = useState<ScanResult | null>(null)

  const setups = useMemo(() => {
    if (!data) return []
    return [...new Set(data.scan.results.flatMap((row) => row.setups))].sort()
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    const needle = query.trim().toUpperCase()
    const rows = data.scan.results.filter((row) => {
      if (needle && !row.ticker.includes(needle) && !row.verdict.toUpperCase().includes(needle)) return false
      if (tier !== 'ALL' && row.tier !== tier) return false
      if (setup !== 'ALL' && !row.setups.includes(setup)) return false
      if (row.score < minScore) return false
      return true
    })
    return rows.sort((a, b) => {
      if (sortKey === 'ticker') return a.ticker.localeCompare(b.ticker)
      if (sortKey === 'price') return b.price - a.price
      if (sortKey === 'rs') return b.indicators.rs_vs_spy_20d - a.indicators.rs_vs_spy_20d
      if (sortKey === 'rr') return b.trade_plan.rr_pt1 - a.trade_plan.rr_pt1
      return b.score - a.score
    })
  }, [data, query, tier, setup, minScore, sortKey])

  const bubbles = useMemo(() => {
    const groups = new Map<string, ScanResult[]>()
    for (const row of filtered) {
      const list = groups.get(row.tier) ?? []
      list.push(row)
      groups.set(row.tier, list)
    }
    return [...groups.entries()]
  }, [filtered])

  if (!data) return null

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Stock Scan</h1>
        <p className="text-sm text-[var(--muted)]">
          {data.scan.scanned_count}-stock confluence radar · {data.scan.universe}
        </p>
      </div>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Confluence Map</h2>
          <div className="text-xs text-[var(--muted)]">X: RS vs SPY 20d · Y: confluence score · size: dollar volume</div>
        </div>
        <div className="mb-3 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
          {Object.entries({
            HIGH_CONFLUENCE: 'High confluence',
            CANDIDATE: 'Candidate',
            WATCHLIST_WAIT_LEVEL: 'Watchlist',
            PASS: 'Pass',
          }).map(([tierKey, label]) => (
            <span key={tierKey} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: TIER_COLORS[tierKey] }} />
              {label}
            </span>
          ))}
        </div>
        <div className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 12, right: 12, bottom: 12, left: 0 }}>
              <CartesianGrid stroke="var(--border)" />
              <XAxis
                type="number"
                dataKey="rs"
                name="RS 20d"
                tick={{ fill: 'var(--muted)', fontSize: 11 }}
                label={{ value: 'Relative strength vs SPY 20d', fill: 'var(--muted)', fontSize: 11, position: 'bottom' }}
              />
              <YAxis
                type="number"
                dataKey="score"
                name="Score"
                tick={{ fill: 'var(--muted)', fontSize: 11 }}
              />
              <ZAxis type="number" dataKey="size" range={[40, 280]} />
              <Tooltip content={<BubbleTooltip />} />
              {bubbles.map(([group, rows]) => (
                <Scatter
                  key={group}
                  name={tierLabel(group)}
                  data={rows.map((row) => ({
                    ...row,
                    rs: row.indicators.rs_vs_spy_20d,
                    size: Math.max(row.dollar_vol20_m, 1),
                  }))}
                  fill={TIER_COLORS[group] ?? '#94A3B8'}
                  onClick={(point) => {
                    const payload = (point as { payload?: ScanResult }).payload
                    if (payload?.ticker) setSelected(payload)
                  }}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card p-4">
        <div className="mb-3 grid gap-2 md:grid-cols-5">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ticker or verdict"
            className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
          />
          <select
            value={tier}
            onChange={(event) => setTier(event.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
          >
            <option value="ALL">All signals / tiers</option>
            <option value="HIGH_CONFLUENCE">High confluence</option>
            <option value="CANDIDATE">Candidate</option>
            <option value="WATCHLIST_WAIT_LEVEL">Watchlist</option>
            <option value="PASS">Pass</option>
          </select>
          <select
            value={setup}
            onChange={(event) => setSetup(event.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
          >
            <option value="ALL">All setups</option>
            {setups.map((code) => (
              <option key={code} value={code}>
                {setupLabel(code)}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm">
            Min score
            <input
              type="number"
              min={0}
              max={11}
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value) || 0)}
              className="w-16 bg-transparent outline-none"
            />
          </label>
          <select
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as SortKey)}
            className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
          >
            <option value="score">Sort by score</option>
            <option value="ticker">Sort by ticker</option>
            <option value="price">Sort by price</option>
            <option value="rs">Sort by RS 20d</option>
            <option value="rr">Sort by R:R</option>
          </select>
        </div>
        <div className="mb-2 text-xs text-[var(--muted)]">{filtered.length} names shown</div>
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-[var(--card-2)] px-4 py-8 text-center text-sm text-[var(--muted)]">
            No stocks match the current search and filters.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-2 py-2">Ticker</th>
                <th className="px-2 py-2">Price</th>
                <th className="px-2 py-2">Score</th>
                <th className="px-2 py-2">Tier</th>
                <th className="px-2 py-2">Setups</th>
                <th className="px-2 py-2">RS 20d</th>
                <th className="px-2 py-2">R:R</th>
                <th className="px-2 py-2">Trend D/W</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.ticker}
                  className="halo cursor-pointer border border-transparent border-t-[var(--border)] hover:bg-[var(--card-2)]"
                  onClick={() => setSelected(row)}
                >
                  <td className="px-2 py-2 font-medium">{row.ticker}</td>
                  <td className="num px-2 py-2">${formatPrice(row.price)}</td>
                  <td className="num px-2 py-2">{row.score}</td>
                  <td className="px-2 py-2">{tierLabel(row.tier)}</td>
                  <td className="px-2 py-2 text-xs text-[var(--muted)]">
                    {row.setups.map(setupLabel).join(', ') || '—'}
                  </td>
                  <td className="num px-2 py-2">{formatPct(row.indicators.rs_vs_spy_20d)}</td>
                  <td className="num px-2 py-2">{formatNumber(row.trade_plan.rr_pt1)}</td>
                  <td className="px-2 py-2 text-xs">
                    {row.trend_daily} / {row.trend_weekly}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </section>

      <ScanDrawer scan={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function BubbleTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ScanResult & { rs: number } }> }) {
  if (!active || !payload?.[0]) return null
  const row = payload[0].payload
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs shadow-lg">
      <div className="font-semibold">{row.ticker}</div>
      <div>Score {row.score}</div>
      <div>RS 20d {formatPct(row.indicators.rs_vs_spy_20d)}</div>
      <div>{tierLabel(row.tier)}</div>
    </div>
  )
}
