import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { toTradingViewSymbol } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

export function TechnicalAnalysis({ symbol, height = 420 }: { symbol: string; height?: number }) {
  const { theme } = useTheme()
  const tvSymbol = toTradingViewSymbol(symbol)
  const config = useMemo(
    () => ({
      interval: '1D',
      width: '100%',
      isTransparent: true,
      height: '100%',
      symbol: tvSymbol,
      showIntervalTabs: true,
      displayMode: 'single',
      locale: 'en',
      colorTheme: theme,
    }),
    [tvSymbol, theme],
  )

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]" style={{ height }}>
      <TradingViewEmbed
        key={`ta-${tvSymbol}-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js"
        config={config}
        minHeight={height}
      />
    </div>
  )
}
