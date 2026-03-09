import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ErrorState from '../components/ErrorState.jsx'
import Icon from '../components/Icon.jsx'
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

function BackLink() {
  return (
    <Link to="/" className="back-link">
      <Icon name="arrowLeft" />
      Markets
    </Link>
  )
}

function Supply({ coin }) {
  const { circulating_supply: circulating, total_supply: total, max_supply: max } = coin.market_data
  const symbol = coin.symbol.toUpperCase()
  const percent = max ? Math.min(100, (circulating / max) * 100) : null

  return (
    <section className="card">
      <h2 className="card-title">Supply</h2>
      <dl className="kv-list">
        {[
          ['Circulating', circulating],
          ['Total', total],
          ['Max', max],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ? `${formatNumber(value)} ${symbol}` : label === 'Max' ? '∞ Unlimited' : '—'}</dd>
          </div>
        ))}
      </dl>
      {percent !== null && (
        <>
          <div className="progress-label">
            <span className="stat-label">Circulating / max</span>
            <span className="stat-sub">{percent.toFixed(1)}%</span>
          </div>
          <div className="progress">
            <span style={{ width: `${percent}%` }} />
          </div>
        </>
      )}
    </section>
  )
}

function About({ coin }) {
  const [expanded, setExpanded] = useState(false)
  const description = stripHtml(coin.description?.en ?? '')
  const long = description.length > DESCRIPTION_PREVIEW

  const links = [
    ['Website', coin.links?.homepage?.[0]],
    ['Explorer', coin.links?.blockchain_site?.[0]],
    ['GitHub', coin.links?.repos_url?.github?.[0]],
    ['Reddit', coin.links?.subreddit_url],
  ].filter(([, url]) => url && /^https?:\/\//.test(url))

  if (!description && !links.length) return null

  return (
    <section className="card">
      <h2 className="card-title">About {coin.name}</h2>
      {description && (
        <p className="about-text">
          {long && !expanded ? `${description.slice(0, DESCRIPTION_PREVIEW)}…` : description}
        </p>
      )}
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="text-btn"
          style={{ marginTop: 8 }}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      {links.length > 0 && (
        <div className="link-row">
          {links.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer" className="page-btn">
              <span>{label}</span>
              <Icon name="external" />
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
      <div className="container">
        <BackLink />
        <Skeleton style={{ width: 280, height: 46, marginBottom: 24 }} />
        <Skeleton className="card-shape" style={{ height: 400 }} />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container">
        <BackLink />
        {error.status === 404 ? (
          <ErrorState
            title="Coin not found"
            error={{ message: `We couldn't find a coin with the id “${id}”.` }}
          />
        ) : (
          <ErrorState error={error} onRetry={refetch} title="Couldn't load this coin" />
        )}
      </div>
    )
  }

  const md = coin.market_data

  return (
    <div className="container">
      <title>{`${coin.name} (${coin.symbol.toUpperCase()}) price — Tokenomi`}</title>
      <BackLink />

      <div className="coin-header">
        <div className="coin-identity">
          <img src={coin.image?.large} alt="" />
          <h1 className="page-title">
            {coin.name}
            <span className="token-symbol">{coin.symbol.toUpperCase()}</span>
          </h1>
          {coin.market_cap_rank && <span className="chip">#{coin.market_cap_rank}</span>}
          <WatchButton coinId={coin.id} name={coin.name} />
        </div>
        <div className="coin-price">
          <p className="page-title">{formatPrice(md.current_price?.[currency], currency)}</p>
          <div className="stat-value-row" style={{ justifyContent: 'inherit' }}>
            <PriceChange value={md.price_change_percentage_24h_in_currency?.[currency]} variant="stat" />
            <span className="stat-sub">24h</span>
          </div>
        </div>
      </div>

      <PriceChart coinId={coin.id} />

      <section className="stats-grid cols-3" aria-label={`${coin.name} market statistics`}>
        <StatCard label="Market Cap" value={formatCompactCurrency(md.market_cap?.[currency], currency)} />
        <StatCard label="24h Volume" value={formatCompactCurrency(md.total_volume?.[currency], currency)} />
        <StatCard
          label="Fully Diluted Value"
          value={formatCompactCurrency(md.fully_diluted_valuation?.[currency], currency)}
        />
        <StatCard label="24h High" value={formatPrice(md.high_24h?.[currency], currency)} />
        <StatCard label="24h Low" value={formatPrice(md.low_24h?.[currency], currency)} />
        <StatCard label="All-Time High" value={formatPrice(md.ath?.[currency], currency)}>
          <PriceChange value={md.ath_change_percentage?.[currency]} variant="stat" />
        </StatCard>
      </section>

      <div className="detail-grid">
        <Supply coin={coin} />
        <About coin={coin} />
      </div>
    </div>
  )
}
