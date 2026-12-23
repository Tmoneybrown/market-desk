export type StockExchange = 'NASDAQ' | 'NYSE' | 'AMEX'

export const STOCK_EXCHANGES: StockExchange[] = ['NASDAQ', 'NYSE', 'AMEX']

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

// Primary TradingView listing for every scan ticker, paper trade, and tape symbol.
export const STOCK_TV_EXCHANGE: Record<string, StockExchange> = {
  AAPL: 'NASDAQ',
  ABBV: 'NYSE',
  ABNB: 'NASDAQ',
  ABT: 'NYSE',
  ACN: 'NYSE',
  ADBE: 'NASDAQ',
  AMAT: 'NASDAQ',
  AMC: 'NYSE',
  AMD: 'NASDAQ',
  AMGN: 'NASDAQ',
  AMZN: 'NASDAQ',
  ANET: 'NYSE',
  APP: 'NASDAQ',
  ARM: 'NASDAQ',
  AVGO: 'NASDAQ',
  AXP: 'NYSE',
  BA: 'NYSE',
  BAC: 'NYSE',
  BKNG: 'NASDAQ',
  BLK: 'NYSE',
  BMY: 'NYSE',
  C: 'NYSE',
  CAT: 'NYSE',
  CEG: 'NASDAQ',
  CHWY: 'NYSE',
  CMG: 'NYSE',
  COF: 'NYSE',
  COIN: 'NASDAQ',
  COP: 'NYSE',
  COST: 'NASDAQ',
  CRM: 'NYSE',
  CRWD: 'NASDAQ',
  CSCO: 'NASDAQ',
  CVS: 'NYSE',
  CVX: 'NYSE',
  DDOG: 'NASDAQ',
  DE: 'NYSE',
  DIS: 'NYSE',
  EOG: 'NYSE',
  ETN: 'NYSE',
  FCX: 'NYSE',
  GE: 'NYSE',
  GILD: 'NASDAQ',
  GME: 'NYSE',
  GOOGL: 'NASDAQ',
  GS: 'NYSE',
  HD: 'NYSE',
  HON: 'NASDAQ',
  HOOD: 'NASDAQ',
  IBM: 'NYSE',
  INTC: 'NASDAQ',
  INTU: 'NASDAQ',
  ISRG: 'NASDAQ',
  JNJ: 'NYSE',
  JPM: 'NYSE',
  KLAC: 'NASDAQ',
  KO: 'NYSE',
  LIN: 'NASDAQ',
  LLY: 'NYSE',
  LMT: 'NYSE',
  LOW: 'NYSE',
  LRCX: 'NASDAQ',
  LULU: 'NASDAQ',
  MA: 'NYSE',
  MCD: 'NYSE',
  META: 'NASDAQ',
  MRK: 'NYSE',
  MRVL: 'NASDAQ',
  MS: 'NYSE',
  MSFT: 'NASDAQ',
  MU: 'NASDAQ',
  NEE: 'NYSE',
  NEM: 'NYSE',
  NFLX: 'NASDAQ',
  NKE: 'NYSE',
  NOW: 'NYSE',
  NVDA: 'NASDAQ',
  ORCL: 'NYSE',
  OXY: 'NYSE',
  PANW: 'NASDAQ',
  PEP: 'NASDAQ',
  PFE: 'NYSE',
  PG: 'NYSE',
  PLTR: 'NASDAQ',
  PM: 'NYSE',
  PYPL: 'NASDAQ',
  QCOM: 'NASDAQ',
  QQQ: 'NASDAQ',
  RTX: 'NYSE',
  SBUX: 'NASDAQ',
  SCHW: 'NYSE',
  SHOP: 'NASDAQ',
  SLB: 'NYSE',
  SMCI: 'NASDAQ',
  SNOW: 'NYSE',
  SOFI: 'NASDAQ',
  SPY: 'AMEX',
  T: 'NYSE',
  TGT: 'NYSE',
  TMO: 'NYSE',
  TMUS: 'NASDAQ',
  TSLA: 'NASDAQ',
  TXN: 'NASDAQ',
  UBER: 'NYSE',
  UNH: 'NYSE',
  UNP: 'NYSE',
  UPS: 'NYSE',
  V: 'NYSE',
  VRTX: 'NASDAQ',
  VST: 'NYSE',
  VZ: 'NYSE',
  WFC: 'NYSE',
  WMT: 'NASDAQ',
  XOM: 'NYSE',
  XYZ: 'NYSE',
}

const TAPE_TICKERS = [
  'SPY',
  'QQQ',
  'GME',
  'AMC',
  'ARM',
  'TMO',
  'GE',
  'VZ',
  'PG',
  'T',
  'SNOW',
  'V',
] as const

export const TICKER_TAPE_SYMBOLS = [
  ...TAPE_TICKERS.map((ticker) => ({
    proName: toTradingViewSymbol(ticker),
    title: ticker,
  })),
  { proName: 'BITSTAMP:BTCUSD', title: 'BTC' },
  { proName: 'BITSTAMP:XRPUSD', title: 'XRP' },
  { proName: 'BINANCE:DOGEUSD', title: 'DOGE' },
]

export function toTradingViewSymbol(raw: string, fallbackExchange: StockExchange = 'NASDAQ'): string {
  const trimmed = raw.trim().toUpperCase()
  if (!trimmed) return 'AMEX:SPY'
  if (CRYPTO_TV[trimmed]) return CRYPTO_TV[trimmed]
  if (trimmed.includes(':')) return trimmed
  const exchange = STOCK_TV_EXCHANGE[trimmed] ?? fallbackExchange
  return `${exchange}:${trimmed}`
}

export function displayTicker(tvSymbol: string): string {
  const upper = tvSymbol.trim().toUpperCase()
  if (upper.includes('BTC')) return 'BTC'
  if (upper.includes('XRP')) return 'XRP'
  if (upper.includes('DOGE')) return 'DOGE'
  const parts = upper.split(':')
  return parts[parts.length - 1] ?? upper
}

export function cryptoTvSymbol(symbol: string): string {
  return CRYPTO_TV[symbol.toUpperCase()] ?? symbol
}

export function isStockExchange(value: string): value is StockExchange {
  return STOCK_EXCHANGES.includes(value as StockExchange)
}
