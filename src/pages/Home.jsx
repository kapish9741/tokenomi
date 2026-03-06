import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CoinTable from '../components/CoinTable.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { Skeleton, TableSkeleton } from '../components/Loader.jsx'
import PriceChange from '../components/PriceChange.jsx'
import StatCard from '../components/StatCard.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { useGlobalStats, useMarkets } from '../hooks/useCoins.js'
import { formatCompactCurrency, formatNumber } from '../utils/format.js'

const PER_PAGE = 100

function GlobalStats() {
  const { currency } = useCurrency()
  const { data, isPending, isError } = useGlobalStats()

  // Non-essential: the table below is what matters, so fail quietly.
  if (isError) return null
  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    )
  }

  const stats = data.data
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Market cap"
        value={formatCompactCurrency(stats.total_market_cap[currency], currency)}
      >
        <PriceChange value={stats.market_cap_change_percentage_24h_usd} />
      </StatCard>
      <StatCard
        label="24h volume"
        value={formatCompactCurrency(stats.total_volume[currency], currency)}
      />
      <StatCard label="BTC dominance" value={`${stats.market_cap_percentage.btc.toFixed(1)}%`}>
        <span className="text-slate-500">
          ETH {stats.market_cap_percentage.eth.toFixed(1)}%
        </span>
      </StatCard>
      <StatCard label="Active coins" value={formatNumber(stats.active_cryptocurrencies)} />
    </div>
  )
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const [filter, setFilter] = useState('')

  const { data, isPending, isError, error, refetch, isFetching, dataUpdatedAt } = useMarkets(page)

  const coins = useMemo(() => {
    const term = filter.trim().toLowerCase()
    if (!data || !term) return data ?? []
    return data.filter(
      (coin) => coin.name.toLowerCase().includes(term) || coin.symbol.toLowerCase().includes(term),
    )
  }, [data, filter])

  const goToPage = (next) => {
    setParams(next === 1 ? {} : { page: String(next) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="space-y-6">
      <title>Tokenomi — Crypto prices, watchlist & portfolio</title>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cryptocurrency prices</h1>
        <p className="mt-1 text-slate-400">Top coins by market cap, updated every minute.</p>
      </div>

      <GlobalStats />

      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-2 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center gap-3 px-2">
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter this page by name or symbol"
            aria-label="Filter coins"
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none sm:w-80"
          />
          {dataUpdatedAt > 0 && (
            <span className="ml-auto flex items-center gap-1.5 text-xs text-slate-500">
              {isFetching && <i className="bi bi-arrow-repeat animate-spin" />}
              Updated {new Date(dataUpdatedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        {isPending ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} title="Couldn't load prices" />
        ) : coins.length ? (
          <CoinTable coins={coins} />
        ) : (
          <p className="py-10 text-center text-slate-500">No coins match “{filter}”.</p>
        )}

        {!isPending && !isError && (
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="rounded-lg border border-slate-800 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <i className="bi bi-chevron-left" /> Prev
            </button>
            <span className="text-slate-400">Page {page}</span>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={data.length < PER_PAGE}
              className="rounded-lg border border-slate-800 px-3 py-1.5 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Next <i className="bi bi-chevron-right" />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
