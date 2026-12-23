import { useEffect, useState } from 'react'
import { fallbackCrypto, fetchLiveCrypto, type LiveCryptoState } from '../lib/cryptoLive'
import type { CryptoMarketFile } from '../types'

export function useLiveCrypto(file: CryptoMarketFile | undefined): LiveCryptoState | null {
  const [state, setState] = useState<LiveCryptoState | null>(file ? fallbackCrypto(file) : null)

  useEffect(() => {
    if (!file) return
    let cancelled = false
    setState(fallbackCrypto(file))

    const refresh = () => {
      fetchLiveCrypto(file)
        .then((next) => {
          if (!cancelled) setState(next)
        })
        .catch(() => {
          if (!cancelled) {
            setState((current) => current ?? fallbackCrypto(file))
          }
        })
    }

    refresh()
    const timer = window.setInterval(refresh, 60_000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [file])

  return state
}
