import type { CryptoMarketFile, CryptoQuote } from '../types'

const COINGECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  XRP: 'ripple',
  DOGE: 'dogecoin',
}

interface CoinGeckoPrice {
  usd?: number
  usd_24h_change?: number
}

export interface LiveCryptoState {
  quotes: CryptoQuote[]
  live: boolean
  updatedAt: string
  source: string
}

export function fallbackCrypto(file: CryptoMarketFile): LiveCryptoState {
  return {
    quotes: file.watchlist,
    live: false,
    updatedAt: file.updated_at,
    source: file.source,
  }
}

export async function fetchLiveCrypto(file: CryptoMarketFile): Promise<LiveCryptoState> {
  const ids = file.watchlist
    .map((quote) => COINGECKO_IDS[quote.symbol.toUpperCase()])
    .filter(Boolean)
    .join(',')
  const response = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
  )
  if (!response.ok) throw new Error(`CoinGecko ${response.status}`)
  const payload = (await response.json()) as Record<string, CoinGeckoPrice>
  const quotes = file.watchlist.map((quote) => {
    const live = payload[COINGECKO_IDS[quote.symbol.toUpperCase()] ?? '']
    if (live?.usd == null) return quote
    return {
      ...quote,
      price_usd: live.usd,
      price_precise_usd: live.usd,
      day_change_pct: live.usd_24h_change ?? quote.day_change_pct,
    }
  })
  return {
    quotes,
    live: true,
    updatedAt: new Date().toISOString(),
    source: 'CoinGecko',
  }
}
