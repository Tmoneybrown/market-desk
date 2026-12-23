import { useEffect, useId, useRef } from 'react'

interface TradingViewEmbedProps {
  scriptSrc: string
  config: Record<string, unknown>
  className?: string
  minHeight?: number
}

export function TradingViewEmbed({ scriptSrc, config, className, minHeight = 320 }: TradingViewEmbedProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const reactId = useId()
  const configKey = JSON.stringify(config)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    host.replaceChildren()

    const container = document.createElement('div')
    container.className = 'tradingview-widget-container'
    container.style.height = '100%'
    container.style.width = '100%'

    const widget = document.createElement('div')
    widget.className = 'tradingview-widget-container__widget'
    widget.style.height = '100%'
    widget.style.width = '100%'
    container.appendChild(widget)

    const script = document.createElement('script')
    script.src = scriptSrc
    script.type = 'text/javascript'
    script.async = true
    script.text = configKey
    container.appendChild(script)
    host.appendChild(container)

    return () => {
      host.replaceChildren()
    }
  }, [scriptSrc, configKey, reactId])

  return <div ref={hostRef} className={className} style={{ minHeight, height: '100%', width: '100%' }} />
}
