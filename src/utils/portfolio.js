// `rates` is CoinGecko's /exchange_rates map: units of each currency per 1 BTC.
export function convertCurrency(amount, from, to, rates) {
  if (from === to) return amount
  const fromRate = rates?.[from]?.value
  const toRate = rates?.[to]?.value
  if (!fromRate || !toRate) return null
  return (amount * toRate) / fromRate
}

// Values are in the display `currency`; null means it can't be computed yet
// (price or exchange rate still loading).
export function summarizeHolding(holding, coin, currency, rates) {
  const { quantity, buyPrice, buyCurrency } = holding
  const price = coin?.current_price
  const changePercent = coin?.price_change_percentage_24h_in_currency

  const value = price == null ? null : quantity * price
  const unitCost = convertCurrency(buyPrice, buyCurrency, currency, rates)
  const cost = unitCost == null ? null : quantity * unitCost
  const pnl = value == null || cost == null ? null : value - cost
  const pnlPercent = pnl == null || cost === 0 ? null : (pnl / cost) * 100
  const change24h =
    value == null || changePercent == null ? null : value - value / (1 + changePercent / 100)

  return { value, cost, pnl, pnlPercent, change24h }
}

export function summarizePortfolio(rows) {
  let value = 0
  let cost = 0
  let change24h = 0
  let complete = true

  for (const row of rows) {
    if (row.value == null || row.cost == null) {
      complete = false
      continue
    }
    value += row.value
    cost += row.cost
    change24h += row.change24h ?? 0
  }

  const pnl = value - cost
  const previousValue = value - change24h
  return {
    value,
    cost,
    pnl,
    pnlPercent: cost > 0 ? (pnl / cost) * 100 : null,
    change24h,
    change24hPercent: previousValue > 0 ? (change24h / previousValue) * 100 : null,
    complete,
  }
}

// Groups holdings of the same coin and folds the tail into "Other".
export function allocationSlices(rows, maxSlices = 6) {
  const byCoin = new Map()
  for (const row of rows) {
    if (!row.value) continue
    const key = row.holding.coinId
    const existing = byCoin.get(key)
    if (existing) existing.value += row.value
    else byCoin.set(key, { id: key, name: row.holding.name, value: row.value })
  }

  const sorted = [...byCoin.values()].sort((a, b) => b.value - a.value)
  const total = sorted.reduce((sum, slice) => sum + slice.value, 0)
  if (!total) return []

  const slices = sorted.slice(0, maxSlices)
  const rest = sorted.slice(maxSlices)
  if (rest.length) {
    slices.push({ id: 'other', name: 'Other', value: rest.reduce((sum, s) => sum + s.value, 0) })
  }
  return slices.map((slice) => ({ ...slice, percent: (slice.value / total) * 100 }))
}
