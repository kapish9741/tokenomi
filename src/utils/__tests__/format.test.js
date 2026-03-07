import { describe, expect, it } from 'vitest'
import { formatCompactCurrency, formatNumber, formatPercent, formatPrice } from '../format.js'

describe('formatPrice', () => {
  it('uses two decimals for prices of 1 or more', () => {
    expect(formatPrice(43250.5, 'usd')).toBe('$43,250.50')
  })

  it('keeps more precision for small prices', () => {
    expect(formatPrice(0.1234567, 'usd')).toBe('$0.1235')
    expect(formatPrice(0.00001234, 'usd')).toBe('$0.00001234')
  })

  it('formats other currencies', () => {
    expect(formatPrice(1500, 'inr')).toBe('₹1,500.00')
    expect(formatPrice(1500, 'eur')).toBe('€1,500.00')
  })

  it('returns a dash for missing values', () => {
    expect(formatPrice(null)).toBe('—')
    expect(formatPrice(undefined)).toBe('—')
    expect(formatPrice(Number.NaN)).toBe('—')
  })
})

describe('formatCompactCurrency', () => {
  it('abbreviates large values', () => {
    expect(formatCompactCurrency(1_234_000_000_000, 'usd')).toBe('$1.23T')
    expect(formatCompactCurrency(56_700_000, 'usd')).toBe('$56.7M')
  })
})

describe('formatPercent', () => {
  it('treats input as a percentage and adds a sign', () => {
    expect(formatPercent(2.5)).toBe('+2.50%')
    expect(formatPercent(-1.234)).toBe('-1.23%')
    expect(formatPercent(0)).toBe('0.00%')
  })
})

describe('formatNumber', () => {
  it('formats plain and compact numbers', () => {
    expect(formatNumber(19_600_000)).toBe('19,600,000')
    expect(formatNumber(19_600_000, { compact: true })).toBe('19.6M')
  })
})
