import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { tierLabel, TIER_COLORS } from '../../lib/labels'
import { layoutTreemap } from '../../lib/treemap'
import type { ScanResult } from '../../types'

const TIER_ORDER = ['HIGH_CONFLUENCE', 'CANDIDATE', 'WATCHLIST_WAIT_LEVEL', 'PASS']
const BAND_WEIGHT: Record<string, number> = {
  HIGH_CONFLUENCE: 1.05,
  CANDIDATE: 0.78,
  WATCHLIST_WAIT_LEVEL: 1.85,
  PASS: 1.12,
}

export function StrengthHeatmap({
  rows,
  onOpen,
  hoveredTicker,
  onHoverTicker,
}: {
  rows: ScanResult[]
  onOpen: (ticker: string) => void
  hoveredTicker: string | null
  onHoverTicker: (ticker: string | null) => void
}) {
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const frame = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 640, h: 520 })
  const hover = hoveredTicker ? rows.find((row) => row.ticker === hoveredTicker) ?? null : null

  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const groups = useMemo(
    () =>
      TIER_ORDER.map((tier) => ({
        tier,
        rows: rows.filter((row) => row.tier === tier).sort((a, b) => b.score - a.score),
      })).filter((group) => group.rows.length > 0),
    [rows],
  )
  const frameHeight = rows.length <= 4 ? 220 : rows.length <= 16 ? 340 : 560

  const bands = useMemo(() => {
    const gap = 10
    const header = 18
    const usable = Math.max(size.h - gap * (groups.length - 1), 120)
    const weight = groups.reduce((sum, group) => sum + (BAND_WEIGHT[group.tier] ?? 1), 0)
    let y = 0
    return groups.map((group) => {
      const h = Math.max(64, (usable * (BAND_WEIGHT[group.tier] ?? 1)) / weight)
      const band = { ...group, y, h, header }
      y += h + gap
      return band
    })
  }, [groups, size.h])

  return (
    <div
      ref={frame}
      className={`heat-board relative overflow-visible ${hoveredTicker ? 'is-hovering' : ''}`}
      style={{ height: frameHeight }}
    >
      {bands.map((band) => {
        const innerH = Math.max(band.h - band.header, 40)
        const rects = layoutTreemap(
          band.rows.map((row) => ({ id: row.ticker, value: Math.max(row.score, 0.6) })),
          Math.max(size.w, 1),
          innerH,
        )
        const byTicker = new Map(band.rows.map((row) => [row.ticker, row]))
        const color = TIER_COLORS[band.tier] ?? '#94A3B8'
        return (
          <div key={band.tier} className="absolute inset-x-0" style={{ top: band.y, height: band.h }}>
            <div className="mb-1.5 flex items-baseline justify-between px-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <span>{tierLabel(band.tier)}</span>
              <span className="num tracking-normal">{band.rows.length}</span>
            </div>
            <div className="relative overflow-visible rounded-[14px]" style={{ height: innerH }}>
              {rects.map((rect) => {
                const row = byTicker.get(rect.id)
                if (!row) return null
                const showTicker = rect.w > 34 && rect.h > 16
                const showScore = rect.w > 46 && rect.h > 30
                const hot = hoveredTicker === row.ticker
                return (
                  <button
                    key={rect.id}
                    type="button"
                    onClick={() => onOpen(rect.id)}
                    onMouseEnter={() => onHoverTicker(row.ticker)}
                    onMouseLeave={() => onHoverTicker(null)}
                    onFocus={() => onHoverTicker(row.ticker)}
                    onBlur={() => onHoverTicker(null)}
                    className={`halo lift heat-tile absolute overflow-hidden border border-white/[0.08] px-1.5 py-1 text-left ${
                      hot ? 'is-hot' : ''
                    }`}
                    style={{
                      left: rect.x + 1,
                      top: rect.y + 1,
                      width: Math.max(rect.w - 2, 0),
                      height: Math.max(rect.h - 2, 0),
                      background: heatFill(color, row.score, dark),
                    }}
                    aria-label={`${row.ticker} score ${row.score}`}
                  >
                    {showTicker ? (
                      <div className={`text-[10px] font-medium tracking-[0.04em] ${dark ? 'text-white/90' : 'text-slate-900/80'}`}>
                        {row.ticker}
                      </div>
                    ) : null}
                    {showScore ? (
                      <div className={`num text-[10px] ${dark ? 'text-white/55' : 'text-slate-700/60'}`}>{row.score}</div>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      {hover ? (
        <div className="pointer-events-none absolute bottom-2 right-2 rounded-xl border border-white/[0.08] bg-[var(--canvas)]/92 px-3 py-2 shadow-[var(--shadow)] backdrop-blur">
          <div className="text-sm font-medium tracking-tight">{hover.ticker}</div>
          <div className="num mt-0.5 text-[11px] text-[var(--muted)]">
            {tierLabel(hover.tier)} · {hover.score} · {hover.trade_plan.stop_pct.toFixed(2)}% · {hover.trade_plan.rr_pt1.toFixed(2)}R
          </div>
        </div>
      ) : null}
    </div>
  )
}

function heatFill(color: string, score: number, dark: boolean) {
  const t = Math.min(Math.max(score, 0) / 11, 1)
  const mix = Math.round((dark ? 22 + t * 58 : 18 + t * 46) )
  const base = dark ? '#0b1018' : '#ffffff'
  return `color-mix(in srgb, ${color} ${mix}%, ${base})`
}
