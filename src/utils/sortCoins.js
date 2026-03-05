export function sortCoins(coins, { key, direction }) {
  return [...coins].sort((a, b) => {
    const x = a[key]
    const y = b[key]
    // Missing values always sink to the bottom, whatever the direction.
    if (x == null && y == null) return 0
    if (x == null) return 1
    if (y == null) return -1
    const result = typeof x === 'string' ? x.localeCompare(y) : x - y
    return direction === 'asc' ? result : -result
  })
}
