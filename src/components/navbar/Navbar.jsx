import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCurrency } from '../../context/CurrencyContext.jsx'
import { usePortfolio } from '../../context/PortfolioContext.jsx'
import { CURRENCIES } from '../../utils/format.js'
import CoinSearch from '../CoinSearch.jsx'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
  }`

const Navbar = () => {
  const navigate = useNavigate()
  const { currency, setCurrency } = useCurrency()
  const { watchlist } = usePortfolio()

  return (
    <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
      <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
        <i className="bi bi-graph-up-arrow text-emerald-400" />
        Tokenomi
      </Link>

      <div className="order-last flex w-full gap-1 md:order-none md:w-auto">
        <NavLink to="/" end className={linkClass}>
          Markets
        </NavLink>
        <NavLink to="/watchlist" className={linkClass}>
          Watchlist
          {watchlist.length > 0 && (
            <span className="ml-1.5 rounded-full bg-amber-400/15 px-1.5 text-xs text-amber-300">
              {watchlist.length}
            </span>
          )}
        </NavLink>
        <NavLink to="/portfolio" className={linkClass}>
          Portfolio
        </NavLink>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <CoinSearch
          className="w-40 sm:w-64"
          onSelect={(coin) => navigate(`/coin/${coin.id}`)}
        />
        <label className="sr-only" htmlFor="currency">
          Currency
        </label>
        <select
          id="currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 text-sm focus:border-emerald-500/60 focus:outline-none"
        >
          {Object.entries(CURRENCIES).map(([code, { label }]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </nav>
  )
}

export default Navbar
