export const CURRENCIES = {
  usd: { label: 'USD', locale: 'en-US' },
  inr: { label: 'INR', locale: 'en-IN' },
  eur: { label: 'EUR', locale: 'en-IE' },
}

const formatters = new Map()

function getFormatter(locale, options) {
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    formatters.set(key, formatter)
  }
  return formatter
}

function localeFor(currency) {
  return CURRENCIES[currency]?.locale ?? 'en-US'
}

function isMissing(value) {
  return value === null || value === undefined || Number.isNaN(value)
}

// Small prices (e.g. meme coins) need more decimals to be meaningful.
export function formatPrice(value, currency = 'usd') {
  if (isMissing(value)) return '—'
  const abs = Math.abs(value)
  const maximumFractionDigits = abs >= 1 ? 2 : abs >= 0.01 ? 4 : 8
  return getFormatter(localeFor(currency), {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits,
  }).format(value)
}

export function formatCompactCurrency(value, currency = 'usd') {
  if (isMissing(value)) return '—'
  return getFormatter(localeFor(currency), {
    style: 'currency',
    currency: currency.toUpperCase(),
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

// `value` is already a percentage (2.5 means 2.5%), as returned by CoinGecko.
export function formatPercent(value) {
  if (isMissing(value)) return '—'
  return getFormatter('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(value / 100)
}

export function formatNumber(value, { compact = false } = {}) {
  if (isMissing(value)) return '—'
  return getFormatter('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 2 : 0,
  }).format(value)
}
