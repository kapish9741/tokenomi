import { Link, useNavigate } from 'react-router-dom'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { formatCompactCurrency, formatPrice } from '../utils/format.js'
import PriceChange from './PriceChange.jsx'
import Sparkline from './Sparkline.jsx'
import WatchButton from './WatchButton.jsx'

export default function CoinRow({ coin, index }) {
  const { currency } = useCurrency()
  const navigate = useNavigate()
  const href = `/coin/${coin.id}`

  return (
    <tr
      onClick={() => navigate(href)}
      className="is-link"
      style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
    >
      <td className="col-star">
        <WatchButton coinId={coin.id} name={coin.name} />
      </td>
      <td className="col-rank">{coin.market_cap_rank ?? '—'}</td>
      <td className="col-token">
        <Link to={href} onClick={(event) => event.stopPropagation()} className="token-link">
          <div className="token-cell">
            <span className="coin-badge" aria-hidden="true">
              <img src={coin.image} alt="" loading="lazy" />
            </span>
            <span>
              <span className="token-name">{coin.name}</span>
              <span className="token-symbol">{coin.symbol.toUpperCase()}</span>
            </span>
          </div>
        </Link>
      </td>
      <td className="col-price">{formatPrice(coin.current_price, currency)}</td>
      <td>
        <PriceChange value={coin.price_change_percentage_1h_in_currency} />
      </td>
      <td>
        <PriceChange value={coin.price_change_percentage_24h_in_currency} />
      </td>
      <td>
        <PriceChange value={coin.price_change_percentage_7d_in_currency} />
      </td>
      <td>{formatCompactCurrency(coin.market_cap, currency)}</td>
      <td>{formatCompactCurrency(coin.total_volume, currency)}</td>
      <td className="col-spark">
        <Sparkline prices={coin.sparkline_in_7d?.price} />
      </td>
    </tr>
  )
}
