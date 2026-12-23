import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { TIER_COLORS } from '../../lib/labels'
import type { ScanResult } from '../../types'

interface Point {
  ticker: string
  stop: number
  reward: number
  score: number
  tier: string
  sweet: boolean
}

export function SweetSpotScatter({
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
  const frameHeight = rows.length <= 4 ? 220 : rows.length <= 16 ? 340 : 560
  const [size, setSize] = useState({ w: 624, h: 560 })

  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const points = useMemo<Point[]>(
    () =>
      rows.map((row) => ({
        ticker: row.ticker,
        stop: row.trade_plan.stop_pct,
        reward: row.trade_plan.rr_pt1,
        score: row.score,
        tier: row.tier,
        sweet: row.trade_plan.stop_pct <= 5 && row.trade_plan.rr_pt1 >= 3,
      })),
    [rows],
  )

  const width = Math.max(size.w, 280)
  const height = Math.max(size.h, 320)
  const pad = { l: 34, r: 16, t: 22, b: 34 }
  const xMax = Math.max(8, Math.ceil(Math.max(...points.map((point) => point.stop), 8)))
  const yMax = Math.max(8, Math.ceil(Math.max(...points.map((point) => point.reward), 8)))
  const plotW = width - pad.l - pad.r
  const plotH = height - pad.t - pad.b
  const xOf = (stop: number) => pad.l + (stop / xMax) * plotW
  const yOf = (reward: number) => pad.t + plotH - (reward / yMax) * plotH
  const hover = hoveredTicker ? points.find((point) => point.ticker === hoveredTicker) ?? null : null
  const labels = placeLabels(points.filter((point) => point.sweet), xOf, yOf, hover?.ticker)

  return (
    <div ref={frame} className="relative" style={{ height: frameHeight }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-full w-full" role="img" aria-label="Sweet spot scatter">
        <defs>
          <filter id="dot-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = pad.t + plotH * tick
          const x = pad.l + plotW * tick
          return (
            <g key={tick}>
              <line x1={pad.l} x2={pad.l + plotW} y1={y} y2={y} stroke="var(--border)" />
              <line x1={x} x2={x} y1={pad.t} y2={pad.t + plotH} stroke="var(--border)" />
            </g>
          )
        })}

        <rect
          x={xOf(0)}
          y={yOf(yMax)}
          width={Math.max(xOf(5) - xOf(0), 0)}
          height={Math.max(yOf(3) - yOf(yMax), 0)}
          fill={dark ? 'rgba(110, 231, 183, 0.07)' : 'rgba(4, 120, 87, 0.07)'}
          stroke={dark ? 'rgba(110, 231, 183, 0.22)' : 'rgba(4, 120, 87, 0.2)'}
        />
        <text x={xOf(5) + 8} y={yOf(yMax) + 14} fill="var(--emerald)" fontSize="10" letterSpacing="0.14em">
          SWEET SPOT
        </text>

        {hover ? (
          <g>
            <line
              x1={xOf(hover.stop)}
              x2={xOf(hover.stop)}
              y1={pad.t}
              y2={pad.t + plotH}
              stroke={dark ? 'rgba(255,255,255,0.32)' : 'rgba(15,23,42,0.22)'}
            />
            <line
              x1={pad.l}
              x2={pad.l + plotW}
              y1={yOf(hover.reward)}
              y2={yOf(hover.reward)}
              stroke={dark ? 'rgba(255,255,255,0.32)' : 'rgba(15,23,42,0.22)'}
            />
          </g>
        ) : null}

        {points.map((point) => {
          const cx = xOf(point.stop)
          const cy = yOf(point.reward)
          const active = hoveredTicker === point.ticker
          return (
            <g
              key={point.ticker}
              className="cursor-pointer"
              onMouseEnter={() => onHoverTicker(point.ticker)}
              onMouseLeave={() => onHoverTicker(null)}
              onClick={() => onOpen(point.ticker)}
            >
              <circle cx={cx} cy={cy} r={13} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={active ? 8.2 : point.sweet ? 5.2 : 3.4}
                fill={TIER_COLORS[point.tier] ?? '#67E8F9'}
                opacity={hoveredTicker && !active ? 0.42 : point.sweet || active ? 0.98 : 0.7}
                filter={point.sweet || active ? 'url(#dot-glow)' : undefined}
                style={{ transition: 'r 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease' }}
              />
              {active ? (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={13.5}
                    fill="none"
                    stroke={dark ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.28)'}
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={17}
                    fill="none"
                    stroke={dark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.95)'}
                    strokeWidth="3"
                  />
                </>
              ) : null}
            </g>
          )
        })}

        {labels.map((label) => (
          <text key={label.ticker} x={label.x} y={label.y} fill="var(--muted)" fontSize="10" className="pointer-events-none">
            {label.ticker}
          </text>
        ))}

        {hover ? (
          <text
            x={xOf(hover.stop) + 10}
            y={yOf(hover.reward) - 12}
            fill="var(--text)"
            fontSize="11"
            fontWeight="600"
            className="pointer-events-none"
          >
            {hover.ticker}
          </text>
        ) : null}

        <text x={pad.l} y={height - 8} fill="var(--muted)" fontSize="10">
          Stop distance %
        </text>
        <text x={8} y={pad.t + 4} fill="var(--muted)" fontSize="10">
          R
        </text>
        <text x={pad.l} y={pad.t + plotH + 16} fill="var(--muted)" fontSize="10">
          0
        </text>
        <text x={pad.l + plotW - 10} y={pad.t + plotH + 16} fill="var(--muted)" fontSize="10">
          {xMax}
        </text>
        <text x={8} y={pad.t + plotH} fill="var(--muted)" fontSize="10">
          0
        </text>
        <text x={8} y={pad.t + 16} fill="var(--muted)" fontSize="10">
          {yMax}
        </text>
      </svg>

      {hover ? (
        <div className="pointer-events-none absolute bottom-10 right-2 rounded-xl border border-white/[0.08] bg-[var(--canvas)]/92 px-3 py-2 shadow-[var(--shadow)] backdrop-blur">
          <div className="text-sm font-medium tracking-tight">{hover.ticker}</div>
          <div className="num mt-0.5 text-[11px] text-[var(--muted)]">
            Stop {hover.stop.toFixed(2)}% · {hover.reward.toFixed(2)}R · score {hover.score}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function placeLabels(
  points: Point[],
  xOf: (value: number) => number,
  yOf: (value: number) => number,
  hoverTicker?: string,
) {
  const placed: Array<{ ticker: string; x: number; y: number; w: number; h: number }> = []
  const offsets = [
    [8, -8],
    [8, 12],
    [-30, -8],
    [-30, 12],
    [8, -18],
    [-32, 2],
    [10, 20],
    [-34, -16],
  ]
  const ordered = [...points].sort((a, b) => {
    if (a.ticker === hoverTicker) return -1
    if (b.ticker === hoverTicker) return 1
    return b.score - a.score || a.ticker.localeCompare(b.ticker)
  })

  for (const point of ordered) {
    const cx = xOf(point.stop)
    const cy = yOf(point.reward)
    const w = point.ticker.length * 6.4
    const h = 11
    let chosen: { x: number; y: number } | null = null
    for (const [dx, dy] of offsets) {
      const box = { x: cx + dx, y: cy + dy, w, h }
      const hit = placed.some(
        (other) => box.x < other.x + other.w && box.x + box.w > other.x && box.y - box.h < other.y && box.y > other.y - other.h,
      )
      if (!hit) {
        chosen = { x: box.x, y: box.y }
        break
      }
    }
    if (!chosen && point.ticker !== hoverTicker) continue
    const next = chosen ?? { x: cx + 8, y: cy - 8 }
    placed.push({ ticker: point.ticker, x: next.x, y: next.y, w, h })
  }
  return placed
}
