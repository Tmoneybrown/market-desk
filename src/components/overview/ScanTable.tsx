import { useMemo, useState } from 'react'
import { formatNumber, formatPct, formatPrice } from '../../lib/format'
import { setupLabel, tierLabel, TIER_COLORS } from '../../lib/labels'
import type { ScanResult } from '../../types'

type SortKey = 'ticker' | 'price' | 'score' | 'tier' | 'setup' | 'stop' | 'reward'

export function ScanTable({
  rows,
  onOpen,
}: {
  rows: ScanResult[]
  onOpen: (ticker: string) => void
}) {
  const [tier, setTier] = useState('ALL')
  const [setup, setSetup] = useState('ALL')
  const [sortKey, setSortKey] = useState<SortKey>('score')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const setups = useMemo(() => [...new Set(rows.flatMap((row) => row.setups))].sort(), [rows])

  const filtered = useMemo(() => {
    const next = rows.filter((row) => {
      if (tier !== 'ALL' && row.tier !== tier) return false
      if (setup !== 'ALL' && !row.setups.includes(setup)) return false
      return true
    })
    const direction = sortDir === 'asc' ? 1 : -1
    return next.sort((a, b) => direction * compareRows(a, b, sortKey) || a.ticker.localeCompare(b.ticker))
  }, [rows, tier, setup, sortKey, sortDir])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'ticker' || key === 'tier' || key === 'setup' ? 'asc' : 'desc')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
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
        <div className="num self-center text-xs text-[var(--muted)]">{filtered.length} names</div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
            <tr>
              <SortHeader label="Ticker" active={sortKey === 'ticker'} dir={sortDir} onClick={() => toggleSort('ticker')} />
              <SortHeader label="Price" align="right" active={sortKey === 'price'} dir={sortDir} onClick={() => toggleSort('price')} />
              <SortHeader label="Score" align="right" active={sortKey === 'score'} dir={sortDir} onClick={() => toggleSort('score')} />
              <SortHeader label="Tier" active={sortKey === 'tier'} dir={sortDir} onClick={() => toggleSort('tier')} />
              <SortHeader label="Setup" active={sortKey === 'setup'} dir={sortDir} onClick={() => toggleSort('setup')} />
              <SortHeader label="Stop %" align="right" active={sortKey === 'stop'} dir={sortDir} onClick={() => toggleSort('stop')} />
              <SortHeader label="R to PT1" align="right" active={sortKey === 'reward'} dir={sortDir} onClick={() => toggleSort('reward')} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.ticker}
                tabIndex={0}
                className="halo cursor-pointer border-t border-white/[0.08]"
                onClick={() => onOpen(row.ticker)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onOpen(row.ticker)
                  }
                }}
              >
                <td className="px-3 py-3.5 font-medium tracking-tight">{row.ticker}</td>
                <td className="num px-3 py-3.5 text-right">${formatPrice(row.price)}</td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <span className="h-1 w-10 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden>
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
    </div>
  )
}

function SortHeader({
  label,
  align,
  active,
  dir,
  onClick,
}: {
  label: string
  align?: 'right'
  active: boolean
  dir: 'asc' | 'desc'
  onClick: () => void
}) {
  return (
    <th className={`px-3 py-3 font-medium ${align === 'right' ? 'text-right' : ''}`}>
      <button
        type="button"
        onClick={onClick}
        className={`halo rounded-full border border-transparent px-1.5 py-0.5 ${active ? 'is-selected text-[var(--text)]' : ''}`}
      >
        {label}
        {active ? <span className="ml-1">{dir === 'asc' ? '↑' : '↓'}</span> : null}
      </button>
    </th>
  )
}

function compareRows(a: ScanResult, b: ScanResult, key: SortKey) {
  if (key === 'ticker') return a.ticker.localeCompare(b.ticker)
  if (key === 'price') return a.price - b.price
  if (key === 'score') return a.score - b.score
  if (key === 'tier') return a.tier.localeCompare(b.tier)
  if (key === 'setup') return (a.setups[0] ?? '').localeCompare(b.setups[0] ?? '')
  if (key === 'stop') return a.trade_plan.stop_pct - b.trade_plan.stop_pct
  return a.trade_plan.rr_pt1 - b.trade_plan.rr_pt1
}
