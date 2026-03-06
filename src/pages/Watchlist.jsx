import { Link } from 'react-router-dom'
import CoinTable from '../components/CoinTable.jsx'
import ErrorState from '../components/ErrorState.jsx'
import { TableSkeleton } from '../components/Loader.jsx'
import { usePortfolio } from '../context/PortfolioContext.jsx'
import { useCoinsByIds } from '../hooks/useCoins.js'

export default function Watchlist() {
  const { watchlist } = usePortfolio()
  const { data, isPending, isError, error, refetch } = useCoinsByIds(watchlist)
  // Filter locally so un-starred coins disappear immediately, before the refetch lands.
  const coins = data?.filter((coin) => watchlist.includes(coin.id)) ?? []

  return (
    <div className="space-y-6">
      <title>Watchlist — Tokenomi</title>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Watchlist</h1>
        <p className="mt-1 text-slate-400">Coins you've starred, saved in this browser.</p>
      </div>

      {watchlist.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center">
          <i className="bi bi-star text-3xl text-slate-600" />
          <p className="mt-3 text-slate-300">Your watchlist is empty.</p>
          <p className="mt-1 text-sm text-slate-500">
            Tap the star next to any coin on the{' '}
            <Link to="/" className="text-emerald-400 hover:underline">
              Markets
            </Link>{' '}
            page to track it here.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-2 sm:p-4">
          {isPending ? (
            <TableSkeleton rows={Math.min(watchlist.length, 10)} />
          ) : isError ? (
            <ErrorState error={error} onRetry={refetch} title="Couldn't load your watchlist" />
          ) : (
            <CoinTable coins={coins} />
          )}
        </section>
      )}
    </div>
  )
}
