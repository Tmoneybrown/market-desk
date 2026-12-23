export function LiveBadge({ live, updatedAt }: { live: boolean; updatedAt: string }) {
  const time = Date.parse(updatedAt)
  const stamp = Number.isNaN(time)
    ? updatedAt
    : new Date(time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  return (
    <div className="flex items-center gap-1.5 text-[11px] tracking-wide text-[var(--muted)]">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' : 'bg-[var(--muted)]'}`} />
      {live ? 'Live' : 'Snapshot'} · {stamp}
    </div>
  )
}
