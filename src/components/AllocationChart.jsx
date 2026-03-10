import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { useThemeColors } from '../hooks/useThemeColors.js'
import { formatPrice } from '../utils/format.js'

// Steps of the design's accent (as opacity, so it works in both themes); "Other" is gray.
const OPACITIES = [1, 0.8, 0.62, 0.46, 0.32, 0.2]

function SliceTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null
  const slice = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span className="stat-label">{slice.name}</span>
      <strong>
        {formatPrice(slice.value, currency)} · {slice.percent.toFixed(1)}%
      </strong>
    </div>
  )
}

export default function AllocationChart({ slices }) {
  const { currency } = useCurrency()
  const colors = useThemeColors()
  const fillFor = (slice, i) =>
    slice.id === 'other'
      ? { fill: colors.border, opacity: 1 }
      : { fill: colors.accent, opacity: OPACITIES[i % OPACITIES.length] }

  return (
    <section className="card">
      <h2 className="card-title">Allocation</h2>
      <div className="allocation-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="95%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {slices.map((slice, i) => (
                <Cell
                  key={slice.id}
                  fill={fillFor(slice, i).fill}
                  fillOpacity={fillFor(slice, i).opacity}
                />
              ))}
            </Pie>
            <Tooltip content={<SliceTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="legend">
        {slices.map((slice, i) => (
          <li key={slice.id}>
            <span
              className="dot"
              style={{ backgroundColor: fillFor(slice, i).fill, opacity: fillFor(slice, i).opacity }}
            />
            <span>{slice.name}</span>
            <span className="pct">{slice.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
