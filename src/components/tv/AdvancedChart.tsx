import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { toTradingViewSymbol } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

interface AdvancedChartProps {
  symbol: string
  height?: number
  allowSymbolChange?: boolean
}

export function AdvancedChart({ symbol, height = 420, allowSymbolChange = false }: AdvancedChartProps) {
  const { theme } = useTheme()
  const tvSymbol = toTradingViewSymbol(symbol)
  const config = useMemo(
    () => ({
      autosize: true,
      symbol: tvSymbol,
      interval: 'D',
      timezone: 'America/Chicago',
      theme,
      style: '1',
      locale: 'en',
      allow_symbol_change: allowSymbolChange,
      hide_side_toolbar: false,
      withdateranges: true,
      details: true,
      calendar: false,
      support_host: 'https://www.tradingview.com',
    }),
    [tvSymbol, theme, allowSymbolChange],
  )

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card-2)]" style={{ height }}>
      <TradingViewEmbed
        key={`chart-${tvSymbol}-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
        config={config}
        minHeight={height}
      />
    </div>
  )
}
