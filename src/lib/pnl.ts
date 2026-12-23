import type { OptionPaperTrade, PaperTrade } from '../types'

export function isOpenStatus(status: string) {
  return status === 'OPEN'
}

export function shareDisplayPnl(trade: PaperTrade) {
  if (isOpenStatus(trade.status)) {
    return {
      usd: trade.unrealized_pnl_usd,
      pct: trade.unrealized_pnl_pct,
      r: trade.r_multiple,
      closed: false,
    }
  }
  return {
    usd: trade.realized_pnl_usd ?? 0,
    pct: trade.realized_pnl_pct ?? 0,
    r: trade.r_multiple,
    closed: true,
  }
}

export function optionDisplayPnl(trade: OptionPaperTrade) {
  if (isOpenStatus(trade.status)) {
    return {
      usd: trade.unrealized_pnl_usd,
      pct: trade.unrealized_pnl_pct,
      r: trade.r_multiple,
      closed: false,
    }
  }
  return {
    usd: trade.realized_pnl_usd ?? 0,
    pct: trade.realized_pnl_pct ?? 0,
    r: trade.r_multiple,
    closed: true,
  }
}

export function statusLabel(status: string) {
  return status.replaceAll('_', ' ')
}
