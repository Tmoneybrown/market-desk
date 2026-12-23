import { RefreshCw } from 'lucide-react'

export function LiveMarksBadge({
  updatedAt,
  live,
  refreshing,
  onRefresh,
}: {
  updatedAt?: string | null
  live: boolean
  refreshing: boolean
  onRefresh: () => void
}) {
  const stamp = formatLocalTime(updatedAt)

  return (
    <div className="flex items-center gap-1.5">
      {live && stamp ? (
        <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] tracking-wide text-[var(--muted)]">
          Live marks · {stamp}
        </span>
      ) : null}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onRefresh()
        }}
        className="halo rounded-full border border-white/[0.08] p-1.5 text-[var(--muted)]"
        aria-label="Refresh live marks"
      >
        <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
      </button>
    </div>
  )
}

function formatLocalTime(value?: string | null) {
  if (!value) return null
  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) return null
  return new Date(parsed).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
