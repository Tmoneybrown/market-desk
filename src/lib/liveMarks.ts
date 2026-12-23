import type { DeskData, LiveMarksFile, OptionPaperTrade, PaperTrade } from '../types'

const LIVE_MARKS_URL = 'https://raw.githubusercontent.com/Tmoneybrown/market-desk/live-data/live-marks.json'

export async function fetchLiveMarks(): Promise<LiveMarksFile> {
  const response = await fetch(`${LIVE_MARKS_URL}?t=${Date.now()}`, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`Live marks unavailable: ${response.status}`)
  }
  const payload = (await response.json()) as LiveMarksFile
  if (!payload?.shares?.trades || !payload?.options?.trades) {
    throw new Error('Live marks payload is incomplete')
  }
  return payload
}

export function mergeLiveMarks(data: DeskData, marks: LiveMarksFile | null): DeskData {
  if (!marks) return data

  const shareById = new Map(marks.shares.trades.map((mark) => [mark.id, mark]))
  const shareByTicker = new Map(marks.shares.trades.map((mark) => [mark.ticker, mark]))
  const optionById = new Map(marks.options.trades.map((mark) => [mark.id, mark]))
  const optionByTicker = new Map(marks.options.trades.map((mark) => [mark.ticker, mark]))

  const shareTrades = data.paperTrades.trades.map((trade) => mergeShare(trade, shareById.get(trade.id) ?? shareByTicker.get(trade.ticker)))
  const optionTrades = data.optionsTrades.trades.map((trade) =>
    mergeOption(trade, optionById.get(trade.id) ?? optionByTicker.get(trade.ticker)),
  )

  const shareUnrealized = shareTrades.reduce((sum, trade) => sum + (trade.status === 'OPEN' ? trade.unrealized_pnl_usd : 0), 0)
  const shareRealized = shareTrades.reduce((sum, trade) => sum + (trade.realized_pnl_usd ?? 0), 0)
  const optionUnrealized = optionTrades.reduce((sum, trade) => sum + (trade.status === 'OPEN' ? trade.unrealized_pnl_usd : 0), 0)
  const optionRealized = optionTrades.reduce((sum, trade) => sum + (trade.realized_pnl_usd ?? 0), 0)
  const optionValue = optionTrades.reduce((sum, trade) => sum + trade.market_value_usd, 0)
  const optionCost = optionTrades.reduce((sum, trade) => sum + trade.cost_basis_usd, 0)
  const shareAvgR = shareTrades.length ? shareTrades.reduce((sum, trade) => sum + trade.r_multiple, 0) / shareTrades.length : 0
  const optionAvgR = optionTrades.length ? optionTrades.reduce((sum, trade) => sum + trade.r_multiple, 0) / optionTrades.length : 0

  return {
    ...data,
    paperTrades: {
      ...data.paperTrades,
      trades: shareTrades,
      summary: {
        ...data.paperTrades.summary,
        total_realized_pnl_usd: round2(shareRealized),
        total_unrealized_pnl_usd: round2(shareUnrealized),
        total_pnl_usd: round2(shareRealized + shareUnrealized),
        avg_r_multiple: round2(shareAvgR),
      },
    },
    optionsTrades: {
      ...data.optionsTrades,
      trades: optionTrades,
      summary: {
        ...data.optionsTrades.summary,
        total_market_value_usd: round2(optionValue),
        realized_pnl_usd: round2(optionRealized),
        unrealized_pnl_usd: round2(optionUnrealized),
        total_pnl_usd: round2(optionRealized + optionUnrealized),
        total_pnl_pct: optionCost ? round2(((optionRealized + optionUnrealized) / optionCost) * 100) : 0,
        avg_r: round2(optionAvgR),
      },
    },
  }
}

function mergeShare(trade: PaperTrade, mark: LiveMarksFile['shares']['trades'][number] | undefined): PaperTrade {
  if (!mark || trade.status !== 'OPEN') return trade
  return {
    ...trade,
    current_price: mark.current_price,
    unrealized_pnl_usd: mark.unrealized_pnl,
    unrealized_pnl_pct: mark.unrealized_pnl_pct,
    r_multiple: mark.r_multiple,
  }
}

function mergeOption(trade: OptionPaperTrade, mark: LiveMarksFile['options']['trades'][number] | undefined): OptionPaperTrade {
  if (!mark || trade.status !== 'OPEN') return trade
  return {
    ...trade,
    current_mid: mark.current_mid,
    mark_price: mark.current_mid,
    current_bid: mark.bid ?? trade.current_bid,
    current_ask: mark.ask ?? trade.current_ask,
    current_last: mark.last_price ?? trade.current_last,
    current_iv: mark.implied_volatility ?? trade.current_iv,
    current_oi: mark.open_interest ?? trade.current_oi,
    current_volume: mark.volume ?? trade.current_volume,
    current_underlying: mark.underlying_price ?? trade.current_underlying,
    market_value_usd: mark.market_value,
    unrealized_pnl_usd: mark.unrealized_pnl,
    unrealized_pnl_pct: mark.unrealized_pnl_pct,
    r_multiple: mark.r_multiple,
    quote_source: mark.quote_source ?? trade.quote_source,
  }
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function combinedOpenPnl(data: DeskData) {
  const sharesUsd = data.paperTrades.summary.total_pnl_usd
  const optionsUsd = data.optionsTrades.summary.total_pnl_usd
  const realizedUsd = data.paperTrades.summary.total_realized_pnl_usd + data.optionsTrades.summary.realized_pnl_usd
  const unrealizedUsd = data.paperTrades.summary.total_unrealized_pnl_usd + data.optionsTrades.summary.unrealized_pnl_usd
  const cost = data.paperTrades.summary.capital_deployed_usd + data.optionsTrades.summary.total_cost_basis_usd
  const usd = sharesUsd + optionsUsd
  return {
    usd,
    pct: cost ? (usd / cost) * 100 : 0,
    sharesUsd,
    optionsUsd,
    realizedUsd,
    unrealizedUsd,
  }
}
