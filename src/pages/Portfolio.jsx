import { useState } from 'react'
import { Link } from 'react-router-dom'
import AllocationChart from '../components/AllocationChart.jsx'
import ErrorState from '../components/ErrorState.jsx'
import HoldingForm from '../components/HoldingForm.jsx'
import Icon from '../components/Icon.jsx'
import { Skeleton } from '../components/Loader.jsx'
import PriceChange from '../components/PriceChange.jsx'
import StatCard from '../components/StatCard.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { usePortfolio } from '../context/PortfolioContext.jsx'
import { useCoinsByIds, useExchangeRates } from '../hooks/useCoins.js'
import { formatNumber, formatPrice } from '../utils/format.js'
import { allocationSlices, summarizeHolding, summarizePortfolio } from '../utils/portfolio.js'

function signed(amount, currency) {
  return `${amount >= 0 ? '+' : '−'}${formatPrice(Math.abs(amount), currency)}`
}

function ProfitLoss({ value, percent, currency }) {
  if (value == null) return <span className="pct-flat">—</span>
  return (
    <>
      <span className={value > 0 ? 'pct-gain' : value < 0 ? 'pct-loss' : 'pct-flat'}>
        {signed(value, currency)}
      </span>
      {percent != null && (
        <span className="cell-sub">
          <PriceChange value={percent} />
        </span>
      )}
    </>
  )
}

export default function Portfolio() {
  const { currency } = useCurrency()
  const { holdings, addHolding, updateHolding, removeHolding } = usePortfolio()
  // null = closed, 'new' = adding, otherwise the holding being edited
  const [editing, setEditing] = useState(null)

  const markets = useCoinsByIds(holdings.map((h) => h.coinId))
  const needsRates = holdings.some((h) => h.buyCurrency !== currency)
  const ratesQuery = useExchangeRates({ enabled: needsRates })

  const coinsById = new Map(markets.data?.map((coin) => [coin.id, coin]))
  const rows = holdings.map((holding) => ({
    holding,
    coin: coinsById.get(holding.coinId),
    ...summarizeHolding(holding, coinsById.get(holding.coinId), currency, ratesQuery.data?.rates),
  }))
  const totals = summarizePortfolio(rows)
  const slices = allocationSlices(rows)
  const loading = markets.isPending

  const closeForm = () => setEditing(null)
  const saveHolding = (values) => {
    if (editing === 'new') addHolding(values)
    else updateHolding(editing.id, values)
    closeForm()
  }

  return (
    <div className="container">
      <title>Portfolio — Tokenomi</title>
      <div className="page-header">
        <div>
          <h1 className="page-title">Portfolio</h1>
          <p className="page-subtitle">Track your holdings and profit/loss. Saved in this browser.</p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className="btn-primary">
          <Icon name="plus" />
          <span>Add holding</span>
        </button>
      </div>

      {holdings.length === 0 ? (
        <div className="card empty-panel">
          <Icon name="wallet" />
          <h2 className="error-title">No holdings yet</h2>
          <p className="error-text">Add the coins you own to see their live value and profit/loss.</p>
        </div>
      ) : markets.isError ? (
        <ErrorState error={markets.error} onRetry={markets.refetch} title="Couldn't load prices" />
      ) : (
        <>
          <section className="stats-grid" aria-label="Portfolio summary">
            <StatCard label="Current Value" value={loading ? '—' : formatPrice(totals.value, currency)} />
            <StatCard label="Total Invested" value={loading ? '—' : formatPrice(totals.cost, currency)} />
            <StatCard label="Total Profit / Loss" value={loading ? '—' : signed(totals.pnl, currency)}>
              {!loading && <PriceChange value={totals.pnlPercent} variant="stat" />}
            </StatCard>
            <StatCard label="24h Change" value={loading ? '—' : signed(totals.change24h, currency)}>
              {!loading && <PriceChange value={totals.change24hPercent} variant="stat" />}
            </StatCard>
          </section>
          {!totals.complete && !loading && (
            <p className="note">
              Some holdings are still loading or couldn't be converted, so totals may be incomplete.
            </p>
          )}

          <div className="portfolio-grid">
            <section className="card">
              <h2 className="card-title">Holdings</h2>
              {loading ? (
                <Skeleton style={{ height: 58 * Math.min(holdings.length, 6) }} />
              ) : (
                <div className="table-scroll">
                  <table className="market-table compact" aria-label="Your holdings">
                    <thead>
                      <tr>
                        <th className="col-token" scope="col">Token</th>
                        <th scope="col">Holdings</th>
                        <th scope="col">Buy Price</th>
                        <th scope="col">Price</th>
                        <th scope="col">Profit / Loss</th>
                        <th scope="col">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ holding, coin, value, pnl, pnlPercent }, index) => (
                        <tr
                          key={holding.id}
                          style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
                        >
                          <td className="col-token">
                            <Link to={`/coin/${holding.coinId}`} className="token-link">
                              <div className="token-cell">
                                <span className="coin-badge" aria-hidden="true">
                                  {holding.image && <img src={holding.image} alt="" />}
                                </span>
                                <span>
                                  <span className="token-name">{holding.name}</span>
                                  <span className="token-symbol">{holding.symbol.toUpperCase()}</span>
                                </span>
                              </div>
                            </Link>
                          </td>
                          <td className="col-price">
                            {formatPrice(value, currency)}
                            <span className="cell-sub">
                              {formatNumber(holding.quantity, { compact: holding.quantity >= 1e6 })}{' '}
                              {holding.symbol.toUpperCase()}
                            </span>
                          </td>
                          <td>{formatPrice(holding.buyPrice, holding.buyCurrency)}</td>
                          <td>{formatPrice(coin?.current_price, currency)}</td>
                          <td>
                            <ProfitLoss value={pnl} percent={pnlPercent} currency={currency} />
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => setEditing(holding)}
                              aria-label={`Edit ${holding.name} holding`}
                              className="icon-btn"
                            >
                              <Icon name="pencil" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeHolding(holding.id)}
                              aria-label={`Delete ${holding.name} holding`}
                              className="icon-btn danger"
                            >
                              <Icon name="trash" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            {slices.length > 0 && <AllocationChart slices={slices} />}
          </div>
        </>
      )}

      {editing && (
        <HoldingForm
          initial={editing === 'new' ? undefined : editing}
          onSubmit={saveHolding}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}
