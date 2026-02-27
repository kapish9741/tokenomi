import { createContext, useContext } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { CURRENCIES } from '../utils/format.js'

const CurrencyContext = createContext(null)

export function CurrencyProvider({ children }) {
  const [stored, setCurrency] = useLocalStorage('tokenomi:currency', 'usd')
  const currency = stored in CURRENCIES ? stored : 'usd'

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (!context) throw new Error('useCurrency must be used inside CurrencyProvider')
  return context
}
