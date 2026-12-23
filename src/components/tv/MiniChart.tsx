import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { toTradingViewSymbol } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

export function MiniChart({ symbol, height = 140 }: { symbol: string; height?: number }) {
  const { theme } = useTheme()
  const tvSymbol = toTradingViewSymbol(symbol)
  const config = useMemo(
    () => ({
      symbol: tvSymbol,
      width: '100%',
      height: '100%',
      locale: 'en',
      dateRange: '1M',
      colorTheme: theme,
      isTransparent: false,
      autosize: true,
      largeChartUrl: '',
      trendLineColor: theme === 'dark' ? 'rgba(34, 211, 238, 1)' : 'rgba(14, 116, 144, 1)',
      underLineColor: theme === 'dark' ? 'rgba(34, 211, 238, 0.18)' : 'rgba(14, 116, 144, 0.16)',
    }),
    [tvSymbol, theme],
  )

  return (
    <div className="overflow-hidden rounded-lg" style={{ height }}>
      <TradingViewEmbed
        key={`mini-${tvSymbol}-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js"
        config={config}
        minHeight={height}
      />
    </div>
  )
}
