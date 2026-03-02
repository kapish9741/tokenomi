import { usePortfolio } from '../context/PortfolioContext.jsx'

export default function WatchButton({ coinId, className = '' }) {
  const { isWatched, toggleWatch } = usePortfolio()
  const watched = isWatched(coinId)

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        toggleWatch(coinId)
      }}
      aria-pressed={watched}
      aria-label={watched ? 'Remove from watchlist' : 'Add to watchlist'}
      title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
      className={`rounded p-1 transition hover:text-amber-300 ${
        watched ? 'text-amber-400' : 'text-slate-600'
      } ${className}`}
    >
      <i className={`bi ${watched ? 'bi-star-fill' : 'bi-star'}`} />
    </button>
  )
}
