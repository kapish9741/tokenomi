import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CoinTable from '../components/CoinTable.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Icon from '../components/Icon.jsx'
import { Skeleton, TableSkeleton } from '../components/Loader.jsx'
import PriceChange from '../components/PriceChange.jsx'
import StatCard from '../components/StatCard.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { usePortfolio } from '../context/PortfolioContext.jsx'
import { useGlobalStats, useMarkets } from '../hooks/useCoins.js'
import { useNow } from '../hooks/useNow.js'
import { formatCompactCurrency, formatNumber } from '../utils/format.js'

const PER_PAGE = 100

function timeAgo(timestamp, now) {
  const minutes = Math.floor((now - timestamp) / 60_000)
  return minutes < 1 ? 'just now' : `${minutes}m ago`
}

function GlobalStats() {
  const { currency } = useCurrency()
  const { data, isPending, isError } = useGlobalStats()

  // Non-essential: the table below is what matters, so fail quietly.
  if (isError) return null
  if (isPending) {
    return (
      <section className="stats-grid" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="card-shape" style={{ height: 90 }} />
        ))}
      </section>
    )
  }

  const stats = data.data
  return (
    <section className="stats-grid" aria-label="Global market statistics">
      <StatCard
        label="Total Market Cap"
        value={formatCompactCurrency(stats.total_market_cap[currency], currency)}
      >
        <PriceChange value={stats.market_cap_change_percentage_24h_usd} variant="stat" />
      </StatCard>
      <StatCard
        label="24h Volume"
        value={formatCompactCurrency(stats.total_volume[currency], currency)}
      />
      <StatCard
        label="BTC / ETH Dominance"
        value={`${stats.market_cap_percentage.btc.toFixed(1)}%`}
      >
        <span className="stat-sub">ETH {stats.market_cap_percentage.eth.toFixed(1)}%</span>
      </StatCard>
      <StatCard label="Active Coins" value={formatNumber(stats.active_cryptocurrencies)} />
    </section>
  )
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const [filter, setFilter] = useState('')
  const [watchlistOnly, setWatchlistOnly] = useState(false)
  const { watchlist } = usePortfolio()
  const now = useNow()

  const { data, isPending, isError, error, refetch, dataUpdatedAt } = useMarkets(page)

  const coins = useMemo(() => {
    const term = filter.trim().toLowerCase()
    return (data ?? []).filter((coin) => {
      if (watchlistOnly && !watchlist.includes(coin.id)) return false
      if (!term) return true
      return coin.name.toLowerCase().includes(term) || coin.symbol.toLowerCase().includes(term)
    })
  }, [data, filter, watchlistOnly, watchlist])

  const start = (page - 1) * PER_PAGE + 1
  const end = start + (data?.length ?? 0) - 1
  const resultCount = watchlistOnly
    ? `${coins.length} watchlisted`
    : filter.trim()
      ? `${coins.length} matching`
      : page === 1
        ? 'Top 100 by market cap'
        : `Coins ${start}–${end} by market cap`

  const goToPage = (next) => {
    setParams(next === 1 ? {} : { page: String(next) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <title>Tokenomi — Markets</title>
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Markets</h1>
          {dataUpdatedAt > 0 && (
            <div className="updated-indicator" aria-live="polite">
              <span className="updated-dot" aria-hidden="true" />
              <span>Updated {timeAgo(dataUpdatedAt, now)}</span>
            </div>
          )}
        </div>

        <GlobalStats />

        <div className="table-toolbar">
          <div className="toolbar-left">
            <div className="filter-box">
              <Icon name="search" />
              <input
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="filter-input"
                placeholder={page === 1 ? 'Filter top 100 coins...' : 'Filter this page...'}
                aria-label="Filter coins in table"
              />
            </div>
            <button
              type="button"
              onClick={() => setWatchlistOnly((value) => !value)}
              className={`watchlist-toggle ${watchlistOnly ? 'active' : ''}`}
              aria-pressed={watchlistOnly}
            >
              <Icon name="star" />
              <span>Watchlist</span>
            </button>
          </div>
          <div className="toolbar-right">{resultCount}</div>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <div className="container">
          <ErrorState error={error} onRetry={refetch} title="Couldn't load prices" />
        </div>
      ) : (
        <>
          <CoinTable
            coins={coins}
            emptyMessage={
              watchlistOnly && !filter.trim()
                ? 'None of your watchlisted coins are on this page.'
                : 'No coins match your current filter.'
            }
          />
          <div className="container">
            <div className="table-footer">
              <div className="pagination-info">
                Showing {start}–{end}
              </div>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="page-btn"
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                >
                  <Icon name="chevronLeft" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="page-btn"
                  onClick={() => goToPage(page + 1)}
                  disabled={data.length < PER_PAGE}
                >
                  <span>Next</span>
                  <Icon name="chevronRight" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
