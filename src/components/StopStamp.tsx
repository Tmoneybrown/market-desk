export function StopStamp({ label }: { label: string }) {
  return (
    <span
      className="stop-stamp pointer-events-auto absolute left-1.5 top-1.5 z-10"
      title={label}
      aria-label={label}
    >
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true">
        <polygon
          points="10.2,2.4 21.8,2.4 29.6,10.2 29.6,21.8 21.8,29.6 10.2,29.6 2.4,21.8 2.4,10.2"
          fill="#dc2626"
          stroke="#fecaca"
          strokeWidth="1.4"
        />
        <text
          x="16"
          y="18.4"
          textAnchor="middle"
          fill="#fff7f7"
          fontSize="7.2"
          fontWeight="700"
          letterSpacing="0.4"
        >
          STOP
        </text>
      </svg>
    </span>
  )
}
