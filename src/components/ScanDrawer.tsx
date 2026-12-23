import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { ScanResult } from '../types'
import { AdvancedChart } from './tv/AdvancedChart'
import { ScanMetrics } from './ScanMetrics'

export function ScanDrawer({ scan, onClose }: { scan: ScanResult | null; onClose: () => void }) {
  useEffect(() => {
    if (!scan) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [scan, onClose])

  if (!scan) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--canvas)] p-4 shadow-2xl md:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Scan detail</div>
            <h2 className="text-xl font-semibold">{scan.ticker}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
            aria-label="Close detail drawer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="space-y-4">
          <AdvancedChart symbol={scan.ticker} height={360} />
          <div className="card p-4">
            <ScanMetrics scan={scan} />
          </div>
        </div>
      </aside>
    </div>
  )
}
