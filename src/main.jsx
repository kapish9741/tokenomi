import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './index.css'
import App from './App.jsx'
import { CurrencyProvider } from './context/CurrencyContext.jsx'
import { PortfolioProvider } from './context/PortfolioContext.jsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // The free API is rate-limited: don't hammer it after a 429/404,
      // and retry network failures (often disguised 429s) only once.
      retry: (failureCount, error) => {
        if (error?.status === 429 || error?.status === 404) return false
        return failureCount < (error?.status === 0 ? 1 : 2)
      },
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CurrencyProvider>
          <PortfolioProvider>
            <App />
          </PortfolioProvider>
        </CurrencyProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
