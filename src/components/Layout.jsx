import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './navbar/Navbar.jsx'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/85 backdrop-blur">
        <Navbar />
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-500">
        Market data from{' '}
        <a
          href="https://www.coingecko.com/"
          target="_blank"
          rel="noreferrer"
          className="text-slate-300 hover:text-emerald-400"
        >
          CoinGecko
        </a>
        . Prices refresh every minute. Not financial advice.
      </footer>
    </div>
  )
}
