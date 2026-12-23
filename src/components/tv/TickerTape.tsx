import { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { TICKER_TAPE_SYMBOLS } from '../../lib/symbols'
import { TradingViewEmbed } from './TradingViewEmbed'

export function TickerTape() {
  const { theme } = useTheme()
  const config = useMemo(
    () => ({
      symbols: TICKER_TAPE_SYMBOLS,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: 'adaptive',
      colorTheme: theme,
      locale: 'en',
    }),
    [theme],
  )

  return (
    <div className="h-[58px] overflow-hidden border-b border-[var(--border)] bg-[var(--card)]">
      <TradingViewEmbed
        key={`tape-${theme}`}
        scriptSrc="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"
        config={config}
        minHeight={58}
      />
    </div>
  )
}
