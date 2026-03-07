import { useEffect, useId, useState } from 'react'
import { useCurrency } from '../context/CurrencyContext.jsx'
import { useCoinsByIds } from '../hooks/useCoins.js'
import { CURRENCIES, formatPrice } from '../utils/format.js'
import CoinSearch from './CoinSearch.jsx'

const inputClass =
  'w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm tabular-nums focus:border-emerald-500/60 focus:outline-none'

// `initial` is an existing holding when editing, or undefined when adding.
export default function HoldingForm({ initial, onSubmit, onCancel }) {
  const { currency } = useCurrency()
  const titleId = useId()
  const buyCurrency = initial?.buyCurrency ?? currency

  const [coin, setCoin] = useState(
    initial
      ? { id: initial.coinId, name: initial.name, symbol: initial.symbol, image: initial.image }
      : null,
  )
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : '')
  const [buyPrice, setBuyPrice] = useState(initial ? String(initial.buyPrice) : '')
  const [error, setError] = useState('')

  // Live price lets the user fill "bought today" in one click.
  const { data: market } = useCoinsByIds(coin && buyCurrency === currency ? [coin.id] : [])
  const currentPrice = market?.find((c) => c.id === coin?.id)?.current_price

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const submit = (event) => {
    event.preventDefault()
    const qty = Number(quantity)
    const price = Number(buyPrice)
    if (!coin) return setError('Pick a coin.')
    if (!(qty > 0)) return setError('Quantity must be greater than 0.')
    if (buyPrice === '' || !(price >= 0)) return setError('Enter a valid buy price.')

    onSubmit({
      coinId: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      image: coin.image,
      quantity: qty,
      buyPrice: price,
      buyCurrency,
      addedAt: initial?.addedAt ?? new Date().toISOString(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      onClick={onCancel}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold">
            {initial ? 'Edit holding' : 'Add holding'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:text-white"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm text-slate-400">Coin</span>
          {coin ? (
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2">
              {coin.image && <img src={coin.image} alt="" className="size-5 rounded-full" />}
              <span className="text-sm font-medium">{coin.name}</span>
              <span className="text-xs text-slate-500 uppercase">{coin.symbol}</span>
              {!initial && (
                <button
                  type="button"
                  onClick={() => setCoin(null)}
                  className="ml-auto text-xs text-slate-400 hover:text-white"
                >
                  Change
                </button>
              )}
            </div>
          ) : (
            <CoinSearch
              placeholder="Search for a coin…"
              onSelect={(result) =>
                setCoin({
                  id: result.id,
                  name: result.name,
                  symbol: result.symbol,
                  image: result.large ?? result.thumb,
                })
              }
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="text-sm text-slate-400">Quantity</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="0.5"
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-sm text-slate-400">
              Buy price ({CURRENCIES[buyCurrency]?.label ?? buyCurrency.toUpperCase()})
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={buyPrice}
              onChange={(event) => setBuyPrice(event.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </label>
        </div>

        {currentPrice != null && (
          <button
            type="button"
            onClick={() => setBuyPrice(String(currentPrice))}
            className="text-xs text-emerald-400 hover:underline"
          >
            Use current price ({formatPrice(currentPrice, currency)})
          </button>
        )}

        {error && (
          <p role="alert" className="text-sm text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            {initial ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  )
}
