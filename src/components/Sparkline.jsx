// A plain SVG line — far lighter than a chart library when rendering 100 rows.
export default function Sparkline({ prices, width = 120, height = 36 }) {
  if (!prices || prices.length < 2) return null

  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = max - min || 1
  const step = width / (prices.length - 1)
  const points = prices
    .map((price, i) => `${(i * step).toFixed(1)},${(height - ((price - min) / range) * height).toFixed(1)}`)
    .join(' ')
  const up = prices.at(-1) >= prices[0]

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={up ? '#34d399' : '#fb7185'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
