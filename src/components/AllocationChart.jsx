import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { formatPrice } from '../utils/format.js'

// Steps of the design's accent, plus the input-border gray for "Other".
const COLORS = ['#6156f4', '#8178f6', '#a19af8', '#c0bbfb', '#dcd9fd', '#ecebfe', '#dddddd']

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
  const colorFor = (slice, i) => (slice.id === 'other' ? COLORS.at(-1) : COLORS[i % (COLORS.length - 1)])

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
                <Cell key={slice.id} fill={colorFor(slice, i)} />
              ))}
            </Pie>
            <Tooltip content={<SliceTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="legend">
        {slices.map((slice, i) => (
          <li key={slice.id}>
            <span className="dot" style={{ backgroundColor: colorFor(slice, i) }} />
            <span>{slice.name}</span>
            <span className="pct">{slice.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
