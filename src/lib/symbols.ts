const CRYPTO_TV: Record<string, string> = {
  BTC: 'BITSTAMP:BTCUSD',
  BTCUSD: 'BITSTAMP:BTCUSD',
  'BITSTAMP:BTCUSD': 'BITSTAMP:BTCUSD',
  XRP: 'BITSTAMP:XRPUSD',
  XRPUSD: 'BITSTAMP:XRPUSD',
  'BITSTAMP:XRPUSD': 'BITSTAMP:XRPUSD',
  DOGE: 'BINANCE:DOGEUSD',
  DOGEUSD: 'BINANCE:DOGEUSD',
  'BINANCE:DOGEUSD': 'BINANCE:DOGEUSD',
}

export const TICKER_TAPE_SYMBOLS = [
  { proName: 'SPY', title: 'SPY' },
  { proName: 'QQQ', title: 'QQQ' },
  { proName: 'GME', title: 'GME' },
  { proName: 'AMC', title: 'AMC' },
  { proName: 'ARM', title: 'ARM' },
  { proName: 'TMO', title: 'TMO' },
  { proName: 'GE', title: 'GE' },
  { proName: 'VZ', title: 'VZ' },
  { proName: 'PG', title: 'PG' },
  { proName: 'T', title: 'T' },
  { proName: 'SNOW', title: 'SNOW' },
  { proName: 'V', title: 'V' },
  { proName: 'BITSTAMP:BTCUSD', title: 'BTC' },
  { proName: 'BITSTAMP:XRPUSD', title: 'XRP' },
  { proName: 'BINANCE:DOGEUSD', title: 'DOGE' },
]

export function toTradingViewSymbol(raw: string): string {
  const trimmed = raw.trim().toUpperCase()
  if (!trimmed) return 'SPY'
  if (CRYPTO_TV[trimmed]) return CRYPTO_TV[trimmed]
  return trimmed
}

export function displayTicker(tvSymbol: string): string {
  const upper = tvSymbol.toUpperCase()
  if (upper.includes('BTC')) return 'BTC'
  if (upper.includes('XRP')) return 'XRP'
  if (upper.includes('DOGE')) return 'DOGE'
  const parts = upper.split(':')
  return parts[parts.length - 1] ?? upper
}

export function cryptoTvSymbol(symbol: string): string {
  return CRYPTO_TV[symbol.toUpperCase()] ?? symbol
}
