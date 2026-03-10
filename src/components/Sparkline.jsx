const WIDTH = 88
const HEIGHT = 24
const PAD = 2
const POINTS = 24

// Average hourly prices into a few buckets so the line reads as a trend, not noise.
function downsample(values, buckets) {
  if (values.length <= buckets) return values
  const size = values.length / buckets
  return Array.from({ length: buckets }, (_, i) => {
    const slice = values.slice(Math.floor(i * size), Math.floor((i + 1) * size))
    return slice.reduce((sum, v) => sum + v, 0) / slice.length
  })
}

// A plain SVG line — far lighter than a chart library when rendering 100 rows.
export default function Sparkline({ prices: raw }) {
  if (!raw || raw.length < 2) return null
  const prices = downsample(raw, POINTS)

  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = max - min || 1
  const step = (WIDTH - 6) / (prices.length - 1)
  const coords = prices.map((price, i) => [
    i * step + PAD,
    PAD + (1 - (price - min) / range) * (HEIGHT - PAD * 2),
  ])
  const [lastX, lastY] = coords.at(-1)

  return (
    <svg
      className="sparkline-svg"
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      aria-hidden="true"
    >
      <polyline
        points={coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX.toFixed(1)} cy={lastY.toFixed(1)} r="2" fill="currentColor" />
    </svg>
  )
}
