import { formatPercent } from '../utils/format.js'

export default function PriceChange({ value, className = '' }) {
  if (value === null || value === undefined) {
    return <span className={`text-slate-500 ${className}`}>—</span>
  }
  const up = value >= 0
  return (
    <span
      className={`inline-flex items-center gap-0.5 tabular-nums ${
        up ? 'text-emerald-400' : 'text-rose-400'
      } ${className}`}
    >
      <i className={`bi ${up ? 'bi-caret-up-fill' : 'bi-caret-down-fill'} text-[0.7em]`} />
      {formatPercent(Math.abs(value))}
    </span>
  )
}
