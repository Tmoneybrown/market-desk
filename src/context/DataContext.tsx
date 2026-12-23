import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLiveMarks } from '../hooks/useLiveMarks'
import { loadDeskData } from '../lib/data'
import { mergeLiveMarks } from '../lib/liveMarks'
import type { DeskData, LiveMarksFile } from '../types'

interface DataContextValue {
  data: DeskData | null
  error: string | null
  loading: boolean
  liveMarks: LiveMarksFile | null
  marksLive: boolean
  marksRefreshing: boolean
  refreshLiveMarks: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [bundled, setBundled] = useState<DeskData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const { marks, refresh, refreshing, live } = useLiveMarks()

  useEffect(() => {
    let cancelled = false
    loadDeskData()
      .then((payload) => {
        if (!cancelled) {
          setBundled(payload)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load desk data')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const data = useMemo(() => (bundled ? mergeLiveMarks(bundled, marks) : null), [bundled, marks])
  const value = useMemo(
    () => ({
      data,
      error,
      loading,
      liveMarks: marks,
      marksLive: live,
      marksRefreshing: refreshing,
      refreshLiveMarks: refresh,
    }),
    [data, error, loading, marks, live, refreshing, refresh],
  )
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useDeskData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useDeskData must be used within DataProvider')
  return ctx
}
