const BASE_URL = 'https://api.coingecko.com/api/v3'
// Optional free "demo" key from coingecko.com — raises the rate limit.
const API_KEY = import.meta.env.VITE_COINGECKO_API_KEY

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, params = {}) {
  const url = new URL(BASE_URL + path)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, value)
  }

  let response
  try {
    response = await fetch(url, {
      headers: API_KEY ? { 'x-cg-demo-api-key': API_KEY } : {},
    })
  } catch {
    // CoinGecko's 429 responses lack CORS headers, so rate limiting
    // often surfaces here as a network error rather than a status code.
    throw new ApiError(
      "Couldn't reach CoinGecko. You may be offline or rate-limited — try again in a minute.",
      0,
    )
  }

  if (response.status === 429) {
    throw new ApiError(
      'Rate limit reached. The free CoinGecko API allows only a few requests per minute — try again shortly.',
      429,
    )
  }
  if (!response.ok) {
    throw new ApiError(`Request failed (${response.status})`, response.status)
  }
  return response.json()
}

export function getMarkets({ currency, page = 1, perPage = 100, ids, sparkline = true } = {}) {
  return request('/coins/markets', {
    vs_currency: currency,
    order: 'market_cap_desc',
    per_page: perPage,
    page,
    ids: ids?.length ? ids.join(',') : undefined,
    sparkline,
    price_change_percentage: '1h,24h,7d',
  })
}

export function getTrending() {
  return request('/search/trending')
}

export function getCoin(id) {
  return request(`/coins/${encodeURIComponent(id)}`, {
    localization: false,
    tickers: false,
    community_data: false,
    developer_data: false,
  })
}

export function getMarketChart(id, { currency, days }) {
  return request(`/coins/${encodeURIComponent(id)}/market_chart`, {
    vs_currency: currency,
    days,
  })
}

export function searchCoins(query) {
  return request('/search', { query })
}

export function getGlobal() {
  return request('/global')
}

export function getExchangeRates() {
  return request('/exchange_rates')
}
