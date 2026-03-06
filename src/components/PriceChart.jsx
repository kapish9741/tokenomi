import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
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
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm shadow-xl">
      <p className="text-xs text-slate-400">
        {new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <p className="font-semibold tabular-nums">{formatPrice(p, currency)}</p>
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
  const up = points.length < 2 || points.at(-1).p >= points[0].p
  const color = up ? '#34d399' : '#fb7185'

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Price chart</h2>
        <div className="flex gap-1 rounded-lg bg-slate-950 p-1" role="group" aria-label="Time range">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              aria-pressed={days === range.days}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                days === range.days ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <Skeleton className="h-80 w-full" />
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} title="Couldn't load the chart" />
      ) : (
        <div className={`h-80 transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(t) => formatTick(t, days)}
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                minTickGap={48}
              />
              <YAxis
                dataKey="p"
                domain={['auto', 'auto']}
                orientation="right"
                tickFormatter={(value) => formatAxisPrice(value, currency)}
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={84}
              />
              <Tooltip
                content={<ChartTooltip currency={currency} />}
                cursor={{ stroke: '#475569' }}
              />
              <Area
                type="monotone"
                dataKey="p"
                stroke={color}
                strokeWidth={2}
                fill="url(#priceFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
