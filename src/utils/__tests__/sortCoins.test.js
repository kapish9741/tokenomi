import { describe, expect, it } from 'vitest'
import { sortCoins } from '../sortCoins.js'

const coins = [
  { id: 'b', name: 'Beta', price: 2 },
  { id: 'a', name: 'Alpha', price: null },
  { id: 'c', name: 'Gamma', price: 3 },
]

describe('sortCoins', () => {
  it('sorts numbers in both directions with missing values last', () => {
    expect(sortCoins(coins, { key: 'price', direction: 'asc' }).map((c) => c.id)).toEqual(['b', 'c', 'a'])
    expect(sortCoins(coins, { key: 'price', direction: 'desc' }).map((c) => c.id)).toEqual(['c', 'b', 'a'])
  })

  it('sorts strings alphabetically', () => {
    expect(sortCoins(coins, { key: 'name', direction: 'asc' }).map((c) => c.id)).toEqual(['a', 'b', 'c'])
  })

  it('does not mutate the input', () => {
    sortCoins(coins, { key: 'price', direction: 'asc' })
    expect(coins[0].id).toBe('b')
  })
})
