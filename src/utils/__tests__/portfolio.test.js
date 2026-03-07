import { describe, expect, it } from 'vitest'
import {
  allocationSlices,
  convertCurrency,
  summarizeHolding,
  summarizePortfolio,
} from '../portfolio.js'

// Units per 1 BTC, the shape CoinGecko's /exchange_rates returns.
const rates = { usd: { value: 100_000 }, inr: { value: 8_000_000 }, eur: { value: 90_000 } }

describe('convertCurrency', () => {
  it('returns the amount unchanged for the same currency', () => {
    expect(convertCurrency(42, 'usd', 'usd')).toBe(42)
  })

  it('converts via the BTC-based rates', () => {
    expect(convertCurrency(100, 'usd', 'inr', rates)).toBe(8000)
    expect(convertCurrency(8000, 'inr', 'usd', rates)).toBe(100)
  })

  it('returns null when a rate is missing', () => {
    expect(convertCurrency(100, 'usd', 'inr', undefined)).toBeNull()
  })
})

describe('summarizeHolding', () => {
  const holding = { quantity: 2, buyPrice: 100, buyCurrency: 'usd' }

  it('computes value, cost and profit', () => {
    const coin = { current_price: 150, price_change_percentage_24h_in_currency: 50 }
    expect(summarizeHolding(holding, coin, 'usd', rates)).toEqual({
      value: 300,
      cost: 200,
      pnl: 100,
      pnlPercent: 50,
      change24h: 100, // price went 100 -> 150 today, on 2 coins
    })
  })

  it('converts the buy price into the display currency', () => {
    const coin = { current_price: 8000, price_change_percentage_24h_in_currency: 0 }
    const result = summarizeHolding(holding, coin, 'inr', rates)
    expect(result.cost).toBe(16_000)
    expect(result.pnl).toBe(0)
  })

  it('returns nulls while the price is unknown', () => {
    const result = summarizeHolding(holding, undefined, 'usd', rates)
    expect(result.value).toBeNull()
    expect(result.pnl).toBeNull()
  })
})

describe('summarizePortfolio', () => {
  it('totals complete rows and flags incomplete ones', () => {
    const totals = summarizePortfolio([
      { value: 300, cost: 200, change24h: 100 },
      { value: 100, cost: 200, change24h: 0 },
      { value: null, cost: 50, change24h: null },
    ])
    expect(totals).toMatchObject({ value: 400, cost: 400, pnl: 0, pnlPercent: 0, complete: false })
    expect(totals.change24hPercent).toBeCloseTo(33.33, 2)
  })
})

describe('allocationSlices', () => {
  const row = (coinId, value) => ({ holding: { coinId, name: coinId }, value })

  it('merges holdings of the same coin and sorts by value', () => {
    const slices = allocationSlices([row('btc', 50), row('eth', 30), row('btc', 20)])
    expect(slices.map((s) => [s.id, s.value, s.percent])).toEqual([
      ['btc', 70, 70],
      ['eth', 30, 30],
    ])
  })

  it('groups the tail into "Other"', () => {
    const slices = allocationSlices([row('a', 4), row('b', 3), row('c', 2), row('d', 1)], 2)
    expect(slices.map((s) => s.id)).toEqual(['a', 'b', 'other'])
    expect(slices[2].value).toBe(3)
  })
})
