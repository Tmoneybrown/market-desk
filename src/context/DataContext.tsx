import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadDeskData } from '../lib/data'
import type { DeskData } from '../types'

interface DataContextValue {
  data: DeskData | null
  error: string | null
  loading: boolean
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DeskData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    loadDeskData()
      .then((payload) => {
        if (!cancelled) {
          setData(payload)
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

  const value = useMemo(() => ({ data, error, loading }), [data, error, loading])
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useDeskData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useDeskData must be used within DataProvider')
  return ctx
}
