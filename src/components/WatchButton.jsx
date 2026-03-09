import { usePortfolio } from '../context/PortfolioContext.jsx'
import Icon from './Icon.jsx'

export default function WatchButton({ coinId, name }) {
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
      aria-label={`${watched ? 'Remove' : 'Add'} ${name ?? 'coin'} ${watched ? 'from' : 'to'} watchlist`}
      className={`star-btn ${watched ? 'starred' : ''}`}
    >
      <Icon name="star" filled={watched} />
    </button>
  )
}
