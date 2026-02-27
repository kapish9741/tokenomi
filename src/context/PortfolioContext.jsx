import { createContext, useContext } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const PortfolioContext = createContext(null)

export function PortfolioProvider({ children }) {
  const [watchlist, setWatchlist] = useLocalStorage('tokenomi:watchlist', [])
  const [holdings, setHoldings] = useLocalStorage('tokenomi:holdings', [])

  const isWatched = (coinId) => watchlist.includes(coinId)

  const toggleWatch = (coinId) =>
    setWatchlist((ids) =>
      ids.includes(coinId) ? ids.filter((id) => id !== coinId) : [...ids, coinId],
    )

  const addHolding = (holding) =>
    setHoldings((list) => [...list, { ...holding, id: crypto.randomUUID() }])

  const updateHolding = (id, changes) =>
    setHoldings((list) => list.map((h) => (h.id === id ? { ...h, ...changes } : h)))

  const removeHolding = (id) => setHoldings((list) => list.filter((h) => h.id !== id))

  return (
    <PortfolioContext.Provider
      value={{
        watchlist,
        isWatched,
        toggleWatch,
        holdings,
        addHolding,
        updateHolding,
        removeHolding,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (!context) throw new Error('usePortfolio must be used inside PortfolioProvider')
  return context
}
