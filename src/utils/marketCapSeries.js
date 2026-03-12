const HOUR = 3_600_000

// Combined market cap over the 7-day sparkline window, built from coins already loaded
// (the free API has no global market-cap history). Each coin's hourly price is scaled by
// its implied supply (market cap ÷ price), so the last point matches the reported caps.
export function combinedMarketCapSeries(coins) {
  const usable = coins.filter(
    (coin) => coin.sparkline_in_7d?.price?.length > 1 && coin.market_cap > 0 && coin.current_price > 0,
  )
  if (!usable.length) return []

  const length = Math.min(...usable.map((coin) => coin.sparkline_in_7d.price.length))
  const end = Date.parse(usable[0].last_updated) || Date.now()

  return Array.from({ length }, (_, i) => {
    let value = 0
    for (const coin of usable) {
      const prices = coin.sparkline_in_7d.price
      // Align on the most recent end, since sparklines can differ slightly in length.
      const price = prices[prices.length - length + i]
      if (price != null) value += price * (coin.market_cap / coin.current_price)
    }
    return { t: end - (length - 1 - i) * HOUR, v: value }
  })
}
