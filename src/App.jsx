import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { Skeleton } from './components/Loader.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

// Pages that pull in the charting library are split out of the main bundle.
const CoinDetail = lazy(() => import('./pages/CoinDetail.jsx'))
const Portfolio = lazy(() => import('./pages/Portfolio.jsx'))
const Watchlist = lazy(() => import('./pages/Watchlist.jsx'))

const pageFallback = (
  <div className="container">
    <Skeleton className="card-shape" style={{ height: 400 }} />
  </div>
)

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route
          path="coin/:id"
          element={
            <Suspense fallback={pageFallback}>
              <CoinDetail />
            </Suspense>
          }
        />
        <Route
          path="watchlist"
          element={
            <Suspense fallback={pageFallback}>
              <Watchlist />
            </Suspense>
          }
        />
        <Route
          path="portfolio"
          element={
            <Suspense fallback={pageFallback}>
              <Portfolio />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
