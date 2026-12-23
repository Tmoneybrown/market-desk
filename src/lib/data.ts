import type { DeskData } from '../types'
import { displayTicker } from './symbols'

async function loadJson<T>(filename: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${filename}`)
  if (!response.ok) {
    throw new Error(`Failed to load ${filename}: ${response.status}`)
  }
  return (await response.json()) as T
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
