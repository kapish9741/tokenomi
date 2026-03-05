import { useMemo, useState } from 'react'
import { sortCoins } from '../utils/sortCoins.js'
import CoinRow from './CoinRow.jsx'

// className values must match the cells in CoinRow so columns line up.
const COLUMNS = [
  { key: 'market_cap_rank', label: '#', className: 'text-left' },
  { key: 'name', label: 'Coin', className: 'text-left' },
  { key: 'current_price', label: 'Price' },
  { key: 'price_change_percentage_1h_in_currency', label: '1h', className: 'hidden lg:table-cell' },
  { key: 'price_change_percentage_24h_in_currency', label: '24h' },
  { key: 'price_change_percentage_7d_in_currency', label: '7d', className: 'hidden md:table-cell' },
  { key: 'market_cap', label: 'Market cap', className: 'hidden md:table-cell' },
  { key: 'total_volume', label: 'Volume (24h)', className: 'hidden lg:table-cell' },
]

const ASCENDING_FIRST = new Set(['market_cap_rank', 'name'])

export default function CoinTable({ coins }) {
  const [sort, setSort] = useState({ key: 'market_cap_rank', direction: 'asc' })
  const sorted = useMemo(() => sortCoins(coins, sort), [coins, sort])

  const changeSort = (key) =>
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: ASCENDING_FIRST.has(key) ? 'asc' : 'desc' },
    )

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-xs text-slate-500">
            <th className="w-8 py-3 pl-2">
              <span className="sr-only">Watchlist</span>
            </th>
            {COLUMNS.map((column) => {
              const active = sort.key === column.key
              return (
                <th
                  key={column.key}
                  aria-sort={
                    active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                  className={`px-2 py-3 font-medium ${column.className ?? 'text-right'}`}
                >
                  <button
                    type="button"
                    onClick={() => changeSort(column.key)}
                    className={`inline-flex items-center gap-1 hover:text-slate-200 ${
                      active ? 'text-slate-200' : ''
                    }`}
                  >
                    {column.label}
                    {active && (
                      <i
                        className={`bi ${sort.direction === 'asc' ? 'bi-chevron-up' : 'bi-chevron-down'}`}
                      />
                    )}
                  </button>
                </th>
              )
            })}
            <th className="hidden py-3 pr-2 pl-4 text-left font-medium xl:table-cell">
              Last 7 days
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((coin) => (
            <CoinRow key={coin.id} coin={coin} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
