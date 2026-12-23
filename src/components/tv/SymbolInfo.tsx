import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { toTradingViewSymbol } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

export function SymbolInfo({ symbol }: { symbol: string }) {
  const { theme } = useTheme()
  const tvSymbol = toTradingViewSymbol(symbol)
  const config = useMemo(
    () => ({
      symbol: tvSymbol,
      width: '100%',
      locale: 'en',
      colorTheme: theme,
      isTransparent: true,
    }),
    [tvSymbol, theme],
  )

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]" style={{ minHeight: 180 }}>
      <TradingViewEmbed
        key={`info-${tvSymbol}-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js"
        config={config}
        minHeight={180}
      />
    </div>
  )
}
