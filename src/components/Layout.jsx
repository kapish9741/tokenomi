import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './navbar/Navbar.jsx'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="container">
          <p className="footer-text">
            Market data from{' '}
            <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">
              CoinGecko
            </a>
            . Prices refresh every minute. Not financial advice.
          </p>
        </div>
      </footer>
    </>
  )
}
