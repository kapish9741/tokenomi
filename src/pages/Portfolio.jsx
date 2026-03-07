import { useState } from 'react'
import { Link } from 'react-router-dom'
import AllocationChart from '../components/AllocationChart.jsx'
import ErrorState from '../components/ErrorState.jsx'
import HoldingForm from '../components/HoldingForm.jsx'
import { TableSkeleton } from '../components/Loader.jsx'
import PriceChange from '../components/PriceChange.jsx'
import StatCard from '../components/StatCard.jsx'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { usePortfolio } from '../context/PortfolioContext.jsx'
import { useCoinsByIds, useExchangeRates } from '../hooks/useCoins.js'
import { formatNumber, formatPrice } from '../utils/format.js'
import { allocationSlices, summarizeHolding, summarizePortfolio } from '../utils/portfolio.js'

function ProfitLoss({ value, percent, currency }) {
  if (value == null) return <span className="text-slate-500">—</span>
  const up = value >= 0
  return (
    <span className={up ? 'text-emerald-400' : 'text-rose-400'}>
      <span className="tabular-nums">
        {up ? '+' : '−'}
        {formatPrice(Math.abs(value), currency)}
      </span>
      {percent != null && (
        <span className="block text-xs opacity-80">
          <PriceChange value={percent} />
        </span>
      )}
    </span>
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
  const showMoney = (amount, signed = false) => {
    if (markets.isPending) return '—'
    if (!signed) return formatPrice(amount, currency)
    return `${amount >= 0 ? '+' : '−'}${formatPrice(Math.abs(amount), currency)}`
  }

  const closeForm = () => setEditing(null)
  const saveHolding = (values) => {
    if (editing === 'new') addHolding(values)
    else updateHolding(editing.id, values)
    closeForm()
  }

  return (
    <div className="space-y-6">
      <title>Portfolio — Tokenomi</title>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Portfolio</h1>
          <p className="mt-1 text-slate-400">Track your holdings and profit/loss. Saved in this browser.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <i className="bi bi-plus-lg mr-1" />
          Add holding
        </button>
      </div>

      {holdings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center">
          <i className="bi bi-wallet2 text-3xl text-slate-600" />
          <p className="mt-3 text-slate-300">No holdings yet.</p>
          <p className="mt-1 text-sm text-slate-500">
            Add the coins you own to see their live value and profit/loss.
          </p>
        </div>
      ) : markets.isError ? (
        <ErrorState error={markets.error} onRetry={markets.refetch} title="Couldn't load prices" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Current value" value={showMoney(totals.value)} />
            <StatCard label="Total invested" value={showMoney(totals.cost)} />
            <StatCard label="Total profit / loss" value={showMoney(totals.pnl, true)}>
              <PriceChange value={totals.pnlPercent} />
            </StatCard>
            <StatCard label="24h change" value={showMoney(totals.change24h, true)}>
              <PriceChange value={totals.change24hPercent} />
            </StatCard>
          </div>
          {!totals.complete && !markets.isPending && (
            <p className="text-xs text-slate-500">
              Some holdings are still loading or couldn't be converted, so totals may be incomplete.
            </p>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-2 sm:p-4 lg:col-span-2">
              {markets.isPending ? (
                <TableSkeleton rows={Math.min(holdings.length, 6)} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-500">
                        <th className="px-2 py-3 text-left font-medium">Coin</th>
                        <th className="px-2 py-3 text-right font-medium">Holdings</th>
                        <th className="hidden px-2 py-3 text-right font-medium sm:table-cell">
                          Buy price
                        </th>
                        <th className="hidden px-2 py-3 text-right font-medium md:table-cell">
                          Price
                        </th>
                        <th className="px-2 py-3 text-right font-medium">Profit / loss</th>
                        <th className="px-2 py-3">
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map(({ holding, coin, value, pnl, pnlPercent }) => (
                        <tr key={holding.id} className="border-b border-slate-800/70">
                          <td className="px-2 py-3">
                            <Link
                              to={`/coin/${holding.coinId}`}
                              className="flex items-center gap-3 hover:underline"
                            >
                              {holding.image && (
                                <img src={holding.image} alt="" className="size-6 rounded-full" />
                              )}
                              <span className="hidden font-medium sm:inline">{holding.name}</span>
                              <span className="text-xs text-slate-500 uppercase">
                                {holding.symbol}
                              </span>
                            </Link>
                          </td>
                          <td className="px-2 py-3 text-right tabular-nums">
                            {formatPrice(value, currency)}
                            <span className="block text-xs text-slate-500">
                              {formatNumber(holding.quantity, { compact: holding.quantity >= 1e6 })}{' '}
                              {holding.symbol.toUpperCase()}
                            </span>
                          </td>
                          <td className="hidden px-2 py-3 text-right tabular-nums sm:table-cell">
                            {formatPrice(holding.buyPrice, holding.buyCurrency)}
                          </td>
                          <td className="hidden px-2 py-3 text-right tabular-nums md:table-cell">
                            {formatPrice(coin?.current_price, currency)}
                          </td>
                          <td className="px-2 py-3 text-right">
                            <ProfitLoss value={pnl} percent={pnlPercent} currency={currency} />
                          </td>
                          <td className="px-2 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setEditing(holding)}
                              aria-label={`Edit ${holding.name} holding`}
                              className="rounded p-1.5 text-slate-400 hover:text-white"
                            >
                              <i className="bi bi-pencil" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeHolding(holding.id)}
                              aria-label={`Delete ${holding.name} holding`}
                              className="rounded p-1.5 text-slate-400 hover:text-rose-400"
                            >
                              <i className="bi bi-trash" />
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
