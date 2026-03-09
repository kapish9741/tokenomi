import { formatPercent } from '../utils/format.js'

// `variant="stat"` renders the stat-card delta style; default is the table style.
export default function PriceChange({ value, variant = 'table' }) {
  if (value === null || value === undefined) {
    return <span className={variant === 'stat' ? 'stat-sub' : 'pct-flat'}>—</span>
  }
  // Judge direction on the displayed (2-decimal) value so "0.00%" is never colored.
  const rounded = Math.round(value * 100) / 100
  const direction = rounded > 0 ? 'gain' : rounded < 0 ? 'loss' : 'flat'
  const className =
    variant === 'stat'
      ? direction === 'flat'
        ? 'stat-sub'
        : `stat-delta ${direction}`
      : `pct-${direction}`
  return <span className={className}>{formatPercent(value)}</span>
}
