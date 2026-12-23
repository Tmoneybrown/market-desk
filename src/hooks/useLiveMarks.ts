import { useCallback, useEffect, useState } from 'react'
import { fetchLiveMarks } from '../lib/liveMarks'
import type { LiveMarksFile } from '../types'

export function useLiveMarks() {
  const [marks, setMarks] = useState<LiveMarksFile | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const refresh = useCallback(() => {
    setRefreshing(true)
    return fetchLiveMarks()
      .then((payload) => {
        setMarks(payload)
      })
      .catch(() => {
        setMarks((current) => current)
      })
      .finally(() => {
        setRefreshing(false)
      })
  }, [])

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => {
      void refresh()
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [refresh])

  return { marks, refresh, refreshing, live: Boolean(marks) }
}
