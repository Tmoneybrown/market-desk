import type { DeskData } from '../types'
import { displayTicker } from './symbols'

const LIVE_DATA_BASE = 'https://raw.githubusercontent.com/Tmoneybrown/market-desk/live-data'
const LIVE_DATA_TIMEOUT_MS = 2500

async function fetchJson<T>(url: string, timeoutMs?: number): Promise<T> {
  const controller = timeoutMs ? new AbortController() : null
  const timer = timeoutMs ? window.setTimeout(() => controller?.abort(), timeoutMs) : null
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: controller?.signal,
    })
    if (!response.ok) {
      throw new Error(`Failed to load ${url}: ${response.status}`)
    }
    return (await response.json()) as T
  } finally {
    if (timer) window.clearTimeout(timer)
  }
}

async function loadJson<T>(filename: string): Promise<T> {
  try {
    return await fetchJson<T>(`${LIVE_DATA_BASE}/${filename}?t=${Date.now()}`, LIVE_DATA_TIMEOUT_MS)
  } catch {
    return fetchJson<T>(`${import.meta.env.BASE_URL}data/${filename}`)
  }
}

export async function loadDeskData(): Promise<DeskData> {
  const [manifest, scan, paperTrades, optionsTrades, laws, index, crypto] = await Promise.all([
    loadJson<DeskData['manifest']>('manifest.json'),
    loadJson<DeskData['scan']>('latest-scan.json'),
    loadJson<DeskData['paperTrades']>('paper-trades.json'),
    loadJson<DeskData['optionsTrades']>('options-paper-trades.json'),
    loadJson<DeskData['laws']>('strategy-laws.json'),
    loadJson<DeskData['index']>('tits-gang-master-index.json'),
    loadJson<DeskData['crypto']>('crypto-market.json'),
  ])
  return { manifest, scan, paperTrades, optionsTrades, laws, index, crypto }
}

export function findScan(scan: DeskData['scan'], ticker: string) {
  const needle = displayTicker(ticker)
  return scan.results.find((row) => row.ticker.toUpperCase() === needle)
}
