export type ThemeMode = 'dark' | 'light'

export interface ManifestFeed {
  file: string
  updated_at?: string
  count?: number
}

export interface Manifest {
  visibility: string
  built_at_utc: string
  feeds: {
    latest_scan: ManifestFeed
    paper_trades: ManifestFeed
    options_paper_trades: ManifestFeed
    strategy_laws: ManifestFeed
    tits_gang_index: ManifestFeed
    crypto_market: ManifestFeed
  }
}

export interface SpyReturns {
  '20d_pct': number
  '60d_pct': number
}

export interface ScanSr {
  nearest_support: number
  support_touches: number
  nearest_resistance: number
  resistance_touches: number
  next_resistance: number
  dist_to_support_pct: number
  dist_to_resistance_pct: number
  stop_level: number
  stop_pct: number
  rr_to_pt1: number
  at_support: boolean
  near_support: boolean
  at_resistance: boolean
  in_no_mans_land: boolean
  risk_ok: boolean
  reward_ok: boolean
  b_section_pass: boolean
}

export interface TradePlan {
  entry: number
  stop: number
  stop_pct: number
  pt1: number
  pt2: number
  rr_pt1: number
}

export interface RsiDivs {
  bull_div: boolean
  bull_div_detail: string | null
  bear_div: boolean
  bear_div_detail: string | null
}

export interface Lips {
  bull_lips: boolean
  bear_lips: boolean
  bars_since_cross: number
  di_gap: number
}

export interface TdState {
  buy_setup_current: number
  sell_setup_current: number
  buy_cd_max_10d: number
  sell_cd_max_10d: number
  recent_buy_13: boolean
  recent_buy_9: boolean
  recent_sell_13: boolean
  recent_sell_9: boolean
}

export interface Fibs {
  direction: string
  swing_high: number
  swing_low: number
  levels: Record<string, number>
  d1_236_break: boolean
  d2_fib_support: boolean
  at_golden_pocket: boolean
}

export interface WeeklyIchimoku {
  weekly_200sma: number | null
  below_weekly_200: boolean
  ichi_bull: boolean
  ichi_future_green: boolean
  ichi_above_cloud: boolean
}

export interface ScanIndicators {
  ema8: number
  ema21: number
  ema48: number
  sma50: number
  ema200: number
  sma200: number
  weekly_200sma: number | null
  golden_cross: boolean
  golden_cross_recent: boolean
  rsi14: number
  rsi_sma21: number
  rsi_zone: string
  rsi_divs: RsiDivs
  plus_di: number
  minus_di: number
  adx14: number
  adx_bucket: string
  early_trend_bull: boolean
  lips: Lips
  macd: number
  macd_signal: number
  macd_cross_up_below_zero: boolean
  td: TdState
  hull55: number
  hull_color: string
  hull_flipped_green_recent: boolean
  bb_lower: number
  bb_upper: number
  fibs: Fibs
  weekly_ichimoku: WeeklyIchimoku
  vol_ratio: number
  dist_52w_high_pct: number
  rs_vs_spy_20d: number
  rs_vs_spy_60d: number
}

export interface ScanResult {
  ticker: string
  date: string
  price: number
  adv20: number
  dollar_vol20_m: number
  daytrade_liquid: boolean
  score: number
  tier: string
  setups: string[]
  signals: string[]
  warnings: string[]
  trend_daily: string
  trend_weekly: string
  sr: ScanSr
  trade_plan: TradePlan
  indicators: ScanIndicators
  verdict: string
}

export interface LatestScan {
  generated_at: string
  universe: string
  spy_returns: SpyReturns
  scanned_count: number
  failed: unknown[]
  results: ScanResult[]
}

export interface PaperTradeHistory {
  date: string
  price: number
  high_since_entry: number
  low_since_entry: number
  status: string
  pnl_usd: number
  pnl_pct: number
  r_multiple: number
}

export interface PaperTrade {
  id: string
  ticker: string
  batch: string
  entry_date: string
  entry_time_ct: string
  entry_price: number
  shares: number
  position_size_usd: number
  stop_price: number
  stop_pct: number
  pt1_price: number
  rr_target: number
  risk_usd: number
  reward_to_pt1_usd: number
  score: number
  tier: string
  setups: string[]
  key_signals: string[]
  caveats: string[]
  status: string
  current_price: number
  peak_price: number
  trough_price: number
  unrealized_pnl_usd: number
  unrealized_pnl_pct: number
  realized_pnl_usd: number | null
  realized_pnl_pct: number | null
  r_multiple: number
  exit_date: string | null
  exit_price: number | null
  exit_reason: string | null
  history: PaperTradeHistory[]
  setup_codes: string[]
  signal_codes: string[]
  warning_codes: string[]
  pt2_price: number
  trend_daily: string
  trend_weekly: string
  scan_generated_at: string
  last_bar_date: string
  entry_day_check: string
  scan_price_1514?: number
  entry_price_source?: string
}

export interface SetupStat {
  trades: number
  avg_r: number
}

export interface PaperTradesSummary {
  total_trades: number
  open: number
  closed: number
  wins: number
  losses: number
  win_rate_pct: number | null
  total_realized_pnl_usd: number
  total_unrealized_pnl_usd: number
  total_pnl_usd: number
  capital_deployed_usd: number
  avg_r_multiple: number
  avg_r_multiple_closed: number | null
  best_setup_type: string | SetupStat | { setup: string; trades: number; avg_r: number } | null
  worst_setup_type: string | SetupStat | { setup: string; trades: number; avg_r: number } | null
  setup_stats_closed: Record<string, SetupStat>
  setup_stats_all: Record<string, SetupStat>
  best_worst_note: string
}

export interface PaperTradesFile {
  name: string
  created_at: string
  updated_at: string
  position_size_usd: number
  rules: Record<string, string>
  trades: PaperTrade[]
  summary: PaperTradesSummary
}

export interface SourceLesson {
  id: string
  title: string
  url: string
  cite: string
}

export interface StrategyTier {
  tier: number
  name: string
  description: string
}

export interface StrategyLaw {
  tier: number
  category: string
  title: string
  rule: string
  exact_numbers: string
  why_it_matters: string
  dealbreaker: boolean
  source_lessons: SourceLesson[]
  proposed: string[]
  number: number
  id: string
  tier_name: string
  setup?: {
    trigger: string
    stop: string
    target: string
  }
}

export interface ChecklistItem {
  law_id: string
  number: number
  check: string
  dealbreaker: boolean
}

export interface CoreSetup {
  id: string
  title: string
  trigger: string
  stop: string
  target: string
  notes: string
  exact_numbers: string
  source_lessons: SourceLesson[]
}

export interface StrategyIndicator {
  id: string
  name: string
  index_name: string
  author: string
  access: string
  defaults: string
  url: string
}

export interface StrategyLawsFile {
  title: string
  built: string
  note: string
  tiers: StrategyTier[]
  laws: StrategyLaw[]
  pre_trade_checklist: ChecklistItem[]
  setups: CoreSetup[]
  indicators: StrategyIndicator[]
}

export interface EducationVideo {
  id: string
  title: string
  url: string
  category: string
  topics: string[]
  source: string
  status: string
  transcript?: string
}

export interface TradingViewScript {
  name: string
  url: string
  access: string
  notes: string
}

export interface DiscordChannel {
  name: string
  url: string
}

export interface MasterIndexFile {
  discord_channels: DiscordChannel[]
  videos: EducationVideo[]
  tradingview_scripts: TradingViewScript[]
}

export interface OptionHistoryPoint {
  date: string
  time_ct: string
  underlying: number
  bid: number
  ask: number
  mark: number
  quote_source: string
  iv: number
  oi: number
  dte: number
  status: string
  pnl_usd: number
  pnl_pct: number
  r_multiple: number
}

export interface OptionPaperTrade {
  id: string
  linked_stock_trade_id: string
  ticker: string
  batch: string
  entry_date: string
  entry_time_ct: string
  entry_ts: number
  contract_symbol: string
  option_type: string
  strike: number
  expiration: string
  dte_at_entry: number
  expiration_is_monthly: boolean
  underlying_entry: number
  underlying_quote_time_ct: string
  market_state: string
  entry_bid: number
  entry_ask: number
  entry_mid: number
  entry_last: number
  entry_iv: number
  entry_delta_est: number
  moneyness: string
  entry_spread_pct: number
  open_interest: number
  volume: number
  last_trade_time_ct: string
  contracts: number
  target_cost_usd: number
  cost_basis_usd: number
  max_loss_usd: number
  setup_types: string[]
  setup_codes: string[]
  screener_score: number
  screener_tier: string
  underlying_stock_entry: number
  underlying_stop: number
  underlying_stop_pct_from_option_entry: number
  underlying_pt1: number
  underlying_pt2: number
  underlying_rr_from_stock_entry: number
  premium_stop_price: number
  premium_target_price: number
  time_stop_date: string
  earnings_date: string
  caveats: string[]
  selection_notes: string[]
  status: string
  history: OptionHistoryPoint[]
  current_underlying: number
  dte: number
  current_bid: number
  current_ask: number
  current_last: number
  current_iv: number
  current_oi: number
  current_volume: number
  current_mid: number
  mark_price: number
  quote_source: string
  current_delta_est: number
  underlying_peak: number
  underlying_trough: number
  market_value_usd: number
  unrealized_pnl_usd: number
  unrealized_pnl_pct: number
  realized_pnl_usd: number | null
  realized_pnl_pct: number | null
  r_multiple: number
}

export interface OptionSetupStat {
  trades: number
  closed: number
  wins: number
  losses: number
  avg_r: number
  pnl_usd: number
}

export interface OptionsPaperTradesSummary {
  total_trades: number
  open_trades: number
  closed_trades: number
  wins: number
  losses: number
  win_rate_pct: number | null
  total_contracts: number
  total_cost_basis_usd: number
  total_market_value_usd: number
  unrealized_pnl_usd: number
  realized_pnl_usd: number
  total_pnl_usd: number
  total_pnl_pct: number
  avg_r: number
  status_counts: Record<string, number>
  by_setup_type: Record<string, OptionSetupStat>
  win_definition: string
}

export interface OptionsPaperTradesFile {
  visibility: string
  name: string
  description: string
  batch: string
  linked_stock_batch: string
  created_at: string
  updated_at: string
  updated_at_iso: string
  data_source: string
  target_cost_per_trade_usd: number
  rules: Record<string, string>
  trades: OptionPaperTrade[]
  summary: OptionsPaperTradesSummary
}

export interface CryptoQuote {
  symbol: string
  name: string
  price_usd: number
  day_change_pct: number
  price_precise_usd?: number
}

export interface CryptoMarketFile {
  visibility: string
  updated_at: string
  source: string
  currency: string
  watchlist: CryptoQuote[]
}

export type MarketState = 'open' | 'after_hours' | 'pre_market' | 'closed'

export interface LiveMarksSummary {
  total_cost: number
  total_market_value: number
  total_unrealized_pnl: number
  total_unrealized_pnl_pct: number
  avg_r: number
}

export interface LiveShareMark {
  id: string
  ticker: string
  current_price: number
  market_value: number
  cost_basis: number
  unrealized_pnl: number
  unrealized_pnl_pct: number
  r_multiple: number
  stale?: boolean
}

export interface LiveOptionMark {
  id: string
  ticker: string
  contract_symbol?: string
  current_mid: number
  bid: number | null
  ask: number | null
  last_price: number | null
  implied_volatility: number | null
  open_interest: number | null
  volume: number | null
  underlying_price: number | null
  market_value: number
  cost_basis: number
  unrealized_pnl: number
  unrealized_pnl_pct: number
  r_multiple: number
  quote_source?: string
  stale?: boolean
}

export interface LiveMarksFile {
  updated_at_iso: string
  market_state: MarketState
  shares: {
    trades: LiveShareMark[]
    summary: LiveMarksSummary
  }
  options: {
    trades: LiveOptionMark[]
    summary: LiveMarksSummary
  }
}

export interface DeskData {
  manifest: Manifest
  scan: LatestScan
  paperTrades: PaperTradesFile
  optionsTrades: OptionsPaperTradesFile
  laws: StrategyLawsFile
  index: MasterIndexFile
  crypto: CryptoMarketFile
}
