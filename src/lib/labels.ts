export const SETUP_LABELS: Record<string, string> = {
  E1_236_CONTINUATION: 'Fib 236 continuation',
  E2_SUPPORT_REVERSAL: 'Macro support reversal',
  E3_TREND_PULLBACK: 'Trend pullback',
  E8_TD13_MACD_REVERSAL: 'TD-13 + MACD reversal',
  E9_HULL_FLIP_UP: 'Hull 55 flip up',
}

export const TIER_LABELS: Record<string, string> = {
  HIGH_CONFLUENCE: 'High confluence',
  CANDIDATE: 'Candidate',
  WATCHLIST_WAIT_LEVEL: 'Watchlist',
  PASS: 'Pass',
  'High-Confluence': 'High confluence',
}

export const TIER_COLORS: Record<string, string> = {
  HIGH_CONFLUENCE: '#34D399',
  CANDIDATE: '#22D3EE',
  WATCHLIST_WAIT_LEVEL: '#FBBF24',
  PASS: '#64748B',
  'High-Confluence': '#34D399',
}

export function setupLabel(code: string): string {
  return SETUP_LABELS[code] ?? code.replaceAll('_', ' ')
}

export function tierLabel(tier: string): string {
  return TIER_LABELS[tier] ?? tier.replaceAll('_', ' ')
}

export function signalLabel(code: string): string {
  return code.replaceAll('_', ' ')
}

export function trendLabel(value: string): string {
  return value.replaceAll('_', ' ')
}
