import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCurrency } from '../../context/CurrencyContext.jsx'
import { useTheme } from '../../context/ThemeContext.jsx'
import { CURRENCIES } from '../../utils/format.js'
import CoinSearch from '../CoinSearch.jsx'
import Icon from '../Icon.jsx'

const navLinkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`

const Navbar = () => {
  const navigate = useNavigate()
  const { currency, setCurrency } = useCurrency()
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="nav-left">
          <Link to="/" className="brand" aria-label="Tokenomi Home">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3.5a8.5 8.5 0 1 0 8.2 10.7" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M12 7.5a4.5 4.5 0 1 1-4.2 6" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span>Tokenomi</span>
          </Link>
          <nav className="nav-links" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Markets
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>
              Watchlist
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>
          </nav>
        </div>

        <div className="nav-right">
          <CoinSearch onSelect={(coin) => navigate(`/coin/${coin.id}`)} />
          <div className="currency-switch" role="group" aria-label="Currency">
            {Object.entries(CURRENCIES).map(([code, { label }]) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                aria-pressed={currency === code}
                className={`currency-btn ${currency === code ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
