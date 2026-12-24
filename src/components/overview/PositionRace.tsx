import { useMemo } from 'react'
import { StopStamp } from '../StopStamp'
import { useTheme } from '../../context/ThemeContext'
import { formatPct, formatUsd, signedClass } from '../../lib/format'

export type RaceMode = 'pct' | 'usd' | 'r'

export interface RaceRow {
  ticker: string
  sharePct: number
  optionPct: number
  shareUsd: number
  optionUsd: number
  shareR: number
  optionR: number
  shareStopped?: boolean
  optionStopped?: boolean
  stopLabel?: string
}

export function PositionRace({
  rows,
  mode,
  onOpen,
  hoveredTicker,
  onHoverTicker,
}: {
  rows: RaceRow[]
  mode: RaceMode
  onOpen: (ticker: string) => void
  hoveredTicker: string | null
  onHoverTicker: (ticker: string | null) => void
}) {
  const { theme } = useTheme()
  const dark = theme === 'dark'
  const hover = hoveredTicker && rows.some((row) => row.ticker === hoveredTicker) ? hoveredTicker : null
  const shareColor = dark ? '#67E8F9' : '#0E7490'
  const optionColor = dark ? '#6EE7B7' : '#047857'

  const values = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        shares: mode === 'pct' ? row.sharePct : mode === 'usd' ? row.shareUsd : row.shareR,
        options: mode === 'pct' ? row.optionPct : mode === 'usd' ? row.optionUsd : row.optionR,
      })),
    [rows, mode],
  )

  const maxAbs = Math.max(0.08, ...values.flatMap((row) => [Math.abs(row.shares), Math.abs(row.options)]))
  const hovered = values.find((row) => row.ticker === hover)

  return (
    <div className="relative">
      <div className="mb-5 flex items-center gap-4 text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: shareColor, boxShadow: `0 0 10px ${shareColor}` }} />
          Shares
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: optionColor, boxShadow: `0 0 10px ${optionColor}` }} />
          Options
        </span>
      </div>

      <div className={`race-board grid grid-cols-4 gap-x-2 gap-y-6 overflow-visible md:grid-cols-8 ${hover ? 'is-hovering' : ''}`}>
        {values.map((row) => (
          <button
            key={row.ticker}
            type="button"
            onClick={() => onOpen(row.ticker)}
            onMouseEnter={() => onHoverTicker(row.ticker)}
            onMouseLeave={() => onHoverTicker(null)}
            onFocus={() => onHoverTicker(row.ticker)}
            onBlur={() => onHoverTicker(null)}
            className={`halo lift relative rounded-2xl border border-transparent px-1 py-2 text-left ${hover === row.ticker ? 'is-hot' : ''}`}
          >
            {row.shareStopped || row.optionStopped ? <StopStamp label={row.stopLabel ?? 'Stopped out'} /> : null}
            <div className="relative mx-auto flex h-[156px] w-full items-stretch justify-center gap-2">
              <div className="absolute inset-x-2 top-1/2 h-px bg-[var(--border)]" />
              {hover === row.ticker ? (
                <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/20" />
              ) : null}
              <RaceBar value={row.shares} maxAbs={maxAbs} color={shareColor} />
              <RaceBar value={row.options} maxAbs={maxAbs} color={optionColor} />
            </div>
            <div className="mt-3 text-center text-[11px] font-medium tracking-[0.08em]">{row.ticker}</div>
            <div className="mt-2 space-y-1.5">
              <RaceReadout label="Shares" color={shareColor} pct={row.sharePct} usd={row.shareUsd} />
              <RaceReadout label="Options" color={optionColor} pct={row.optionPct} usd={row.optionUsd} />
            </div>
          </button>
        ))}
      </div>

      {hovered ? (
        <div className="pointer-events-none absolute right-0 top-0 rounded-xl border border-white/[0.08] bg-[var(--canvas)]/92 px-3 py-2 shadow-[var(--shadow)] backdrop-blur">
          <div className="text-sm font-medium tracking-tight">{hovered.ticker}</div>
          <div className="mt-1 space-y-0.5 text-[11px]">
            <div className="num">
              <span className="text-[var(--muted)]">Shares </span>
              <span className={signedClass(hovered.sharePct)}>{formatPct(hovered.sharePct)}</span>
              <span className="text-[var(--muted)]"> · </span>
              <span className={signedClass(hovered.shareUsd)}>{formatUsd(hovered.shareUsd)}</span>
            </div>
            <div className="num">
              <span className="text-[var(--muted)]">Options </span>
              <span className={signedClass(hovered.optionPct)}>{formatPct(hovered.optionPct)}</span>
              <span className="text-[var(--muted)]"> · </span>
              <span className={signedClass(hovered.optionUsd)}>{formatUsd(hovered.optionUsd)}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function RaceBar({ value, maxAbs, color }: { value: number; maxAbs: number; color: string }) {
  const magnitude = Math.max(Math.abs(value) / maxAbs, value === 0 ? 0.02 : 0.08)
  const height = `${magnitude * 46}%`
  const positive = value >= 0
  return (
    <div className="relative h-full w-[14px]">
      <div
        className="absolute left-0 right-0 rounded-full"
        style={{
          height,
          background: `linear-gradient(180deg, ${color}, color-mix(in srgb, ${color} 50%, transparent))`,
          boxShadow: `0 0 16px color-mix(in srgb, ${color} 42%, transparent)`,
          opacity: value === 0 ? 0.55 : 0.96,
          top: positive ? `calc(50% - ${height})` : '50%',
        }}
      />
    </div>
  )
}

function RaceReadout({
  label,
  color,
  pct,
  usd,
}: {
  label: string
  color: string
  pct: number
  usd: number
}) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center gap-1 text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
        {label}
      </div>
      <div className={`num text-[10px] leading-4 ${signedClass(pct)}`}>{formatPct(pct)}</div>
      <div className={`num text-[10px] leading-4 ${signedClass(usd)}`}>{formatUsd(usd)}</div>
    </div>
  )
}
