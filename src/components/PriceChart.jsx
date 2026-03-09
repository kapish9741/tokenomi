import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { useMarketChart } from '../hooks/useCoins.js'
import { formatCompactCurrency, formatPrice } from '../utils/format.js'
import ErrorState from './ErrorState.jsx'
import { Skeleton } from './Loader.jsx'

const RANGES = [
  { label: '24H', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '1Y', days: 365 },
]

// Colors from the design system (--accent, --rule, --muted-cell).
const ACCENT = '#6156f4'
const RULE = '#eeeeee'
const MUTED = '#999999'

function formatTick(timestamp, days) {
  const date = new Date(timestamp)
  if (days <= 1) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (days <= 30) return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  return date.toLocaleDateString([], { month: 'short', year: '2-digit' })
}

function formatAxisPrice(value, currency) {
  return Math.abs(value) >= 1000 ? formatCompactCurrency(value, currency) : formatPrice(value, currency)
}

function ChartTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null
  const { t, p } = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span className="stat-label">
        {new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
      </span>
      <strong>{formatPrice(p, currency)}</strong>
    </div>
  )
}

export default function PriceChart({ coinId }) {
  const [days, setDays] = useState(7)
  const { currency } = useCurrency()
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useMarketChart(
    coinId,
    days,
  )
  const points = data?.prices?.map(([t, p]) => ({ t, p })) ?? []

  return (
    <section className="card section-gap">
      <div className="card-header">
        <h2 className="card-title">Price chart</h2>
        <div className="currency-switch" role="group" aria-label="Time range">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              aria-pressed={days === range.days}
              className={`currency-btn ${days === range.days ? 'active' : ''}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <Skeleton className="chart-area" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} title="Couldn't load the chart" />
      ) : (
        <div className={`chart-area ${isPlaceholderData ? 'is-stale' : ''}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid stroke={RULE} vertical={false} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(t) => formatTick(t, days)}
                tick={{ fill: MUTED, fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                minTickGap={48}
              />
              <YAxis
                dataKey="p"
                domain={['auto', 'auto']}
                orientation="right"
                tickFormatter={(value) => formatAxisPrice(value, currency)}
                tick={{ fill: MUTED, fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={84}
              />
              <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ stroke: '#dddddd' }} />
              <Line
                type="monotone"
                dataKey="p"
                stroke={ACCENT}
                strokeWidth={1.75}
                dot={false}
                activeDot={{ r: 3, fill: ACCENT, stroke: '#ffffff' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
