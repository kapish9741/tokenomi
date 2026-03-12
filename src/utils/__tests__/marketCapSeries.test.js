import { describe, expect, it } from 'vitest'
import { combinedMarketCapSeries } from '../marketCapSeries.js'

const coin = (prices, marketCap, last_updated = '2026-03-01T12:00:00.000Z') => ({
  sparkline_in_7d: { price: prices },
  current_price: prices.at(-1),
  market_cap: marketCap,
  last_updated,
})

describe('combinedMarketCapSeries', () => {
  it('sums each coin scaled by its implied supply, ending at the reported caps', () => {
    // supply 10 (100 / 10) and supply 5 (50 / 10)
    const series = combinedMarketCapSeries([coin([8, 9, 10], 100), coin([12, 11, 10], 50)])
    expect(series.map((p) => p.v)).toEqual([8 * 10 + 12 * 5, 9 * 10 + 11 * 5, 150])
  })

  it('spaces points an hour apart, ending at last_updated', () => {
    const series = combinedMarketCapSeries([coin([1, 2, 3], 3)])
    const end = Date.parse('2026-03-01T12:00:00.000Z')
    expect(series.map((p) => p.t)).toEqual([end - 7_200_000, end - 3_600_000, end])
  })

  it('aligns sparklines of different lengths on their latest point', () => {
    const series = combinedMarketCapSeries([coin([1, 2, 3, 4], 4), coin([5, 6], 6)])
    expect(series.map((p) => p.v)).toEqual([3 + 5, 4 + 6])
  })

  it('skips coins without usable data', () => {
    expect(combinedMarketCapSeries([{ sparkline_in_7d: null, market_cap: 1, current_price: 1 }])).toEqual([])
  })
})
