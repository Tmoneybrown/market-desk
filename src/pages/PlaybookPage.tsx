import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, RotateCcw } from 'lucide-react'
import { useDeskData } from '../context/DataContext'

const CHECKLIST_KEY = 'market-desk-checklist'

export function PlaybookPage() {
  const { data } = useDeskData()
  const [tier, setTier] = useState<number | 'ALL'>('ALL')
  const [lawQuery, setLawQuery] = useState('')
  const [mediaQuery, setMediaQuery] = useState('')
  const [mediaFilter, setMediaFilter] = useState('ALL')
  const [checked, setChecked] = useState<Record<string, boolean>>(() => readChecklist())

  useEffect(() => {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked))
  }, [checked])

  const laws = useMemo(() => {
    if (!data) return []
    const needle = lawQuery.trim().toLowerCase()
    return data.laws.laws.filter((law) => {
      if (tier !== 'ALL' && law.tier !== tier) return false
      if (!needle) return true
      return [law.title, law.rule, law.category, law.tier_name, law.exact_numbers]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [data, tier, lawQuery])

  const media = useMemo(() => {
    if (!data) return { videos: [], scripts: [] }
    const needle = mediaQuery.trim().toLowerCase()
    const videos = data.index.videos.filter((video) => {
      if (mediaFilter !== 'ALL' && mediaFilter !== 'video' && video.category !== mediaFilter && video.source !== mediaFilter) {
        return false
      }
      if (mediaFilter === 'script') return false
      if (!needle) return true
      return [video.title, video.category, video.source, video.topics.join(' ')].join(' ').toLowerCase().includes(needle)
    })
    const scripts = data.index.tradingview_scripts.filter((script) => {
      if (mediaFilter !== 'ALL' && mediaFilter !== 'script' && script.access !== mediaFilter) return false
      if (mediaFilter === 'video') return false
      if (!needle) return true
      return [script.name, script.notes, script.access].join(' ').toLowerCase().includes(needle)
    })
    return { videos, scripts }
  }, [data, mediaQuery, mediaFilter])

  if (!data) return null

  const checklist = data.laws.pre_trade_checklist
  const done = checklist.filter((item) => checked[item.law_id]).length
  const ready = done === checklist.length && checklist.length > 0
  const categories = [...new Set(data.index.videos.map((video) => video.category))]

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">Trading Playbook & Education Vault</h1>
          <p className="text-sm text-[var(--muted)]">
            {data.laws.title} · {data.laws.built}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">{data.laws.note}</p>
        </div>

        <section className="card p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">6-Tier Strategy Laws</h2>
            <input
              value={lawQuery}
              onChange={(event) => setLawQuery(event.target.value)}
              placeholder="Search laws"
              className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
            />
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <FilterPill active={tier === 'ALL'} onClick={() => setTier('ALL')} label="All tiers" />
            {data.laws.tiers.map((item) => (
              <FilterPill
                key={item.tier}
                active={tier === item.tier}
                onClick={() => setTier(item.tier)}
                label={`Tier ${item.tier}`}
              />
            ))}
          </div>
          {tier !== 'ALL' ? (
            <p className="mb-3 text-sm text-[var(--muted)]">
              {data.laws.tiers.find((item) => item.tier === tier)?.description}
            </p>
          ) : null}
          {laws.length === 0 ? (
            <div className="rounded-xl bg-[var(--card-2)] px-4 py-6 text-sm text-[var(--muted)]">
              {tier === 6
                ? 'Tier 6 is the indicator cheat sheet. The 12 TradingView scripts are listed in the Indicators section below.'
                : 'No laws match the current tier and search.'}
            </div>
          ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {laws.map((law) => (
              <article key={law.id} className="rounded-xl border border-[var(--border)] bg-[var(--card-2)] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="text-xs text-[var(--accent-text)]">
                    {law.id} · Tier {law.tier} · {law.category}
                  </div>
                  {law.dealbreaker ? (
                    <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] uppercase text-[var(--rose)]">
                      Dealbreaker
                    </span>
                  ) : null}
                </div>
                <h3 className="font-semibold">{law.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{law.rule}</p>
                {law.exact_numbers ? <p className="mt-2 text-xs text-[var(--amber)]">{law.exact_numbers}</p> : null}
                <p className="mt-2 text-xs text-[var(--muted)]">{law.why_it_matters}</p>
              </article>
            ))}
          </div>
          )}
        </section>

        <section className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">8 Core Setups</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {data.laws.setups.map((setup) => (
              <article key={setup.id} className="rounded-xl bg-[var(--card-2)] p-4">
                <div className="text-xs text-[var(--accent-text)]">{setup.id}</div>
                <h3 className="font-semibold">{setup.title}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  <strong className="text-[var(--text)]">Trigger:</strong> {setup.trigger}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  <strong className="text-[var(--text)]">Stop:</strong> {setup.stop}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  <strong className="text-[var(--text)]">Target:</strong> {setup.target}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="mb-3 text-lg font-semibold">12 Indicators</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {data.laws.indicators.map((indicator) => (
              <a
                key={indicator.id}
                href={indicator.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-[var(--card-2)] p-4 hover:border-cyan-400/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{indicator.name}</h3>
                  <ExternalLink size={14} className="text-[var(--muted)]" />
                </div>
                <div className="mt-1 text-xs text-[var(--muted)]">
                  {indicator.author} · {indicator.access}
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">{indicator.defaults}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Education & Media Library</h2>
            <input
              value={mediaQuery}
              onChange={(event) => setMediaQuery(event.target.value)}
              placeholder="Search lessons, scripts, and indicators"
              className="rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-3 py-2 text-sm"
            />
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <FilterPill active={mediaFilter === 'ALL'} onClick={() => setMediaFilter('ALL')} label="All" />
            <FilterPill active={mediaFilter === 'video'} onClick={() => setMediaFilter('video')} label="Videos" />
            <FilterPill active={mediaFilter === 'script'} onClick={() => setMediaFilter('script')} label="Scripts" />
            {categories.map((category) => (
              <FilterPill
                key={category}
                active={mediaFilter === category}
                onClick={() => setMediaFilter(category)}
                label={category}
              />
            ))}
          </div>
          <div className="mb-4 text-xs text-[var(--muted)]">
            {media.videos.length} videos · {media.scripts.length} TradingView scripts
          </div>
          {media.videos.length === 0 && media.scripts.length === 0 ? (
            <div className="rounded-xl bg-[var(--card-2)] px-4 py-6 text-sm text-[var(--muted)]">
              No lessons or scripts match this search.
            </div>
          ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {media.videos.map((video) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[var(--border)] bg-[var(--card-2)] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-[var(--accent-text)]">{video.id}</div>
                    <div className="font-medium">{video.title}</div>
                  </div>
                  <ExternalLink size={14} className="mt-1 text-[var(--muted)]" />
                </div>
                <div className="mt-2 text-xs text-[var(--muted)]">
                  {video.category} · {video.source} · {video.status.replaceAll('_', ' ')}
                </div>
              </a>
            ))}
            {media.scripts.map((script) => (
              <a
                key={script.url}
                href={script.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[var(--border)] bg-[var(--card-2)] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-medium">{script.name}</div>
                  <ExternalLink size={14} className="mt-1 text-[var(--muted)]" />
                </div>
                <div className="mt-1 text-xs text-[var(--muted)]">{script.access}</div>
                <p className="mt-2 text-sm text-[var(--muted)]">{script.notes}</p>
              </a>
            ))}
          </div>
          )}
        </section>
      </div>

      <aside className="xl:sticky xl:top-28 xl:self-start">
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">7-Step Pre-Trade Checklist</h2>
            <button
              type="button"
              onClick={() => setChecked({})}
              className="halo inline-flex items-center gap-1 rounded-md border border-transparent px-2 py-1 text-xs text-[var(--muted)]"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <div className="mb-4 flex items-center gap-4">
            <ProgressRing done={done} total={checklist.length} />
            <div>
              <div className="num text-2xl font-semibold">
                {done}/{checklist.length}
              </div>
              <div className={`text-sm ${ready ? 'text-[var(--emerald)]' : 'text-[var(--muted)]'}`}>
                {ready ? 'Ready to Execute' : 'Complete every check'}
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {checklist.map((item, index) => (
              <label
                key={item.law_id}
                className="halo flex cursor-pointer items-start gap-3 rounded-xl border border-transparent bg-[var(--card-2)] p-3"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[item.law_id])}
                  onChange={(event) =>
                    setChecked((current) => ({ ...current, [item.law_id]: event.target.checked }))
                  }
                  className="mt-1"
                />
                <div>
                  <div className="text-sm font-medium">
                    {index + 1}. {item.check}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {item.law_id}
                    {item.dealbreaker ? ' · dealbreaker' : ''}
                  </div>
                </div>
              </label>
            ))}
          </div>
          <div className="mt-3 text-xs text-[var(--emerald)]">Checklist saved on this device</div>
        </section>
      </aside>
    </div>
  )
}

function FilterPill({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`halo rounded-full border border-transparent px-3 py-1 text-xs ${
        active ? 'is-selected bg-emerald-500 text-white' : 'bg-[var(--card-2)] text-[var(--muted)]'
      }`}
    >
      {label}
    </button>
  )
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const radius = 28
  const circ = 2 * Math.PI * radius
  const pct = total === 0 ? 0 : done / total
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke="#34D399"
        strokeWidth="8"
        strokeDasharray={`${circ * pct} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
    </svg>
  )
}

function readChecklist(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, boolean>
  } catch {
    return {}
  }
}
