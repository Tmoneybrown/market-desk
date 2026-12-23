import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { toTradingViewSymbol } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

export function SingleQuote({ symbol }: { symbol: string }) {
  const { theme } = useTheme()
  const tvSymbol = toTradingViewSymbol(symbol)
  const config = useMemo(
    () => ({
      symbol: tvSymbol,
      width: '100%',
      colorTheme: theme,
      isTransparent: true,
      locale: 'en',
    }),
    [tvSymbol, theme],
  )

  return (
    <div className="h-[126px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card-2)]">
      <TradingViewEmbed
        key={`quote-${tvSymbol}-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js"
        config={config}
        minHeight={126}
      />
    </div>
  )
}
