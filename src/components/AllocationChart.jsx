import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { formatPrice } from '../utils/format.js'

const COLORS = ['#34d399', '#60a5fa', '#fbbf24', '#f472b6', '#a78bfa', '#22d3ee', '#64748b']

function SliceTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null
  const slice = payload[0].payload
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">{slice.name}</p>
      <p className="tabular-nums text-slate-300">
        {formatPrice(slice.value, currency)} · {slice.percent.toFixed(1)}%
      </p>
    </div>
  )
}

export default function AllocationChart({ slices }) {
  const { currency } = useCurrency()

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="mb-2 font-semibold">Allocation</h2>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="95%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {slices.map((slice, i) => (
                <Cell key={slice.id} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<SliceTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {slices.map((slice, i) => (
          <li key={slice.id} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="truncate">{slice.name}</span>
            <span className="ml-auto tabular-nums text-slate-400">{slice.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
