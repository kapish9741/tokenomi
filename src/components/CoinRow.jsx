import { Link, useNavigate } from 'react-router-dom'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { formatCompactCurrency, formatPrice } from '../utils/format.js'
import PriceChange from './PriceChange.jsx'
import Sparkline from './Sparkline.jsx'
import WatchButton from './WatchButton.jsx'

export default function CoinRow({ coin }) {
  const { currency } = useCurrency()
  const navigate = useNavigate()
  const href = `/coin/${coin.id}`

  return (
    <tr
      onClick={() => navigate(href)}
      className="cursor-pointer border-b border-slate-800/70 transition hover:bg-slate-900"
    >
      <td className="py-3 pr-1 pl-2">
        <WatchButton coinId={coin.id} />
      </td>
      <td className="px-2 py-3 text-slate-400 tabular-nums">{coin.market_cap_rank ?? '—'}</td>
      <td className="px-2 py-3">
        <Link
          to={href}
          onClick={(event) => event.stopPropagation()}
          className="flex items-center gap-3 focus:outline-none focus-visible:underline"
        >
          <img src={coin.image} alt="" loading="lazy" className="size-6 shrink-0 rounded-full" />
          <span className="hidden font-medium sm:inline">{coin.name}</span>
          <span className="text-xs text-slate-500 uppercase">{coin.symbol}</span>
        </Link>
      </td>
      <td className="px-2 py-3 text-right tabular-nums">
        {formatPrice(coin.current_price, currency)}
      </td>
      <td className="hidden px-2 py-3 text-right lg:table-cell">
        <PriceChange value={coin.price_change_percentage_1h_in_currency} />
      </td>
      <td className="px-2 py-3 text-right">
        <PriceChange value={coin.price_change_percentage_24h_in_currency} />
      </td>
      <td className="hidden px-2 py-3 text-right md:table-cell">
        <PriceChange value={coin.price_change_percentage_7d_in_currency} />
      </td>
      <td className="hidden px-2 py-3 text-right tabular-nums md:table-cell">
        {formatCompactCurrency(coin.market_cap, currency)}
      </td>
      <td className="hidden px-2 py-3 text-right tabular-nums lg:table-cell">
        {formatCompactCurrency(coin.total_volume, currency)}
      </td>
      <td className="hidden py-3 pr-2 pl-4 xl:table-cell">
        <Sparkline prices={coin.sparkline_in_7d?.price} />
      </td>
    </tr>
  )
}
