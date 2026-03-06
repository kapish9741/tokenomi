import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState.jsx'
import { Skeleton } from '../components/Loader.jsx'
import PriceChange from '../components/PriceChange.jsx'
import PriceChart from '../components/PriceChart.jsx'
import StatCard from '../components/StatCard.jsx'
import WatchButton from '../components/WatchButton.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { useCoin } from '../hooks/useCoins.js'
import { formatCompactCurrency, formatNumber, formatPrice } from '../utils/format.js'

const DESCRIPTION_PREVIEW = 600

// CoinGecko descriptions contain HTML; render as plain text so nothing is injected.
function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '').trim()
}

function Supply({ coin }) {
  const { circulating_supply: circulating, total_supply: total, max_supply: max } = coin.market_data
  const symbol = coin.symbol.toUpperCase()
  const percent = max ? Math.min(100, (circulating / max) * 100) : null

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="mb-3 font-semibold">Supply</h2>
      <dl className="space-y-2 text-sm">
        {[
          ['Circulating', circulating],
          ['Total', total],
          ['Max', max],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-slate-400">{label}</dt>
            <dd className="tabular-nums">
              {value ? `${formatNumber(value)} ${symbol}` : label === 'Max' ? '∞ Unlimited' : '—'}
            </dd>
          </div>
        ))}
      </dl>
      {percent !== null && (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>Circulating / max</span>
            <span>{percent.toFixed(1)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-emerald-400" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}
    </section>
  )
}

function About({ coin }) {
  const [expanded, setExpanded] = useState(false)
  const description = stripHtml(coin.description?.en ?? '')
  const long = description.length > DESCRIPTION_PREVIEW

  const links = [
    ['Website', coin.links?.homepage?.[0], 'bi-globe'],
    ['Explorer', coin.links?.blockchain_site?.[0], 'bi-box'],
    ['GitHub', coin.links?.repos_url?.github?.[0], 'bi-github'],
    ['Reddit', coin.links?.subreddit_url, 'bi-reddit'],
  ].filter(([, url]) => url && /^https?:\/\//.test(url))

  if (!description && !links.length) return null

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="mb-3 font-semibold">About {coin.name}</h2>
      {description && (
        <p className="text-sm leading-relaxed whitespace-pre-line text-slate-300">
          {long && !expanded ? `${description.slice(0, DESCRIPTION_PREVIEW)}…` : description}
        </p>
      )}
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 text-sm text-emerald-400 hover:underline"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map(([label, url, icon]) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700"
            >
              <i className={`bi ${icon}`} />
              {label}
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

export default function CoinDetail() {
  const { id } = useParams()
  const { currency } = useCurrency()
  const { data: coin, isPending, isError, error, refetch } = useCoin(id)

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-72" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    )
  }

  if (isError) {
    return error.status === 404 ? (
      <ErrorState
        title="Coin not found"
        error={{ message: `We couldn't find a coin with the id “${id}”.` }}
      />
    ) : (
      <ErrorState error={error} onRetry={refetch} title="Couldn't load this coin" />
    )
  }

  const md = coin.market_data
  const price = md.current_price?.[currency]

  return (
    <div className="space-y-6">
      <title>{`${coin.name} (${coin.symbol.toUpperCase()}) price — Tokenomi`}</title>
      <Link to="/" className="text-sm text-slate-400 hover:text-white">
        <i className="bi bi-arrow-left mr-1" />
        Markets
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={coin.image?.large} alt="" className="size-12 rounded-full" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{coin.name}</h1>
              <span className="text-sm text-slate-500 uppercase">{coin.symbol}</span>
              {coin.market_cap_rank && (
                <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                  #{coin.market_cap_rank}
                </span>
              )}
              <WatchButton coinId={coin.id} className="text-lg" />
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold tabular-nums">{formatPrice(price, currency)}</p>
          <PriceChange value={md.price_change_percentage_24h_in_currency?.[currency]} />
          <span className="ml-1 text-sm text-slate-500">24h</span>
        </div>
      </div>

      <PriceChart coinId={coin.id} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Market cap" value={formatCompactCurrency(md.market_cap?.[currency], currency)} />
        <StatCard label="24h volume" value={formatCompactCurrency(md.total_volume?.[currency], currency)} />
        <StatCard
          label="Fully diluted value"
          value={formatCompactCurrency(md.fully_diluted_valuation?.[currency], currency)}
        />
        <StatCard label="24h high" value={formatPrice(md.high_24h?.[currency], currency)} />
        <StatCard label="24h low" value={formatPrice(md.low_24h?.[currency], currency)} />
        <StatCard label="All-time high" value={formatPrice(md.ath?.[currency], currency)}>
          <PriceChange value={md.ath_change_percentage?.[currency]} />
          <span className="ml-1 text-slate-500">from ATH</span>
        </StatCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Supply coin={coin} />
        <div className="lg:col-span-2">
          <About coin={coin} />
        </div>
      </div>
    </div>
  )
}
