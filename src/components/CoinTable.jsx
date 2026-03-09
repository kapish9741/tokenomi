import { useMemo, useState } from 'react'
import { sortCoins } from '../utils/sortCoins.js'
import CoinRow from './CoinRow.jsx'

const COLUMNS = [
  { key: 'market_cap_rank', label: '#', className: 'col-rank' },
  { key: 'name', label: 'Token', className: 'col-token' },
  { key: 'current_price', label: 'Price' },
  { key: 'price_change_percentage_1h_in_currency', label: '1h %' },
  { key: 'price_change_percentage_24h_in_currency', label: '24h %' },
  { key: 'price_change_percentage_7d_in_currency', label: '7d %' },
  { key: 'market_cap', label: 'Market Cap' },
  { key: 'total_volume', label: '24h Volume' },
]

const ASCENDING_FIRST = new Set(['market_cap_rank', 'name'])

export default function CoinTable({ coins, emptyMessage = 'No coins match your current filter.' }) {
  const [sort, setSort] = useState({ key: 'market_cap_rank', direction: 'asc' })
  const sorted = useMemo(() => sortCoins(coins, sort), [coins, sort])

  const changeSort = (key) =>
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: ASCENDING_FIRST.has(key) ? 'asc' : 'desc' },
    )

  return (
    <div className="table-bleed">
      <table className="market-table" aria-label="Cryptocurrencies by market cap">
        <thead>
          <tr>
            <th className="col-star" scope="col" aria-label="Watchlist" />
            {COLUMNS.map((column) => {
              const active = sort.key === column.key
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={column.className}
                  aria-sort={
                    active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  <button
                    type="button"
                    onClick={() => changeSort(column.key)}
                    className={`sort-btn ${active ? 'active' : ''}`}
                  >
                    {column.label}{' '}
                    <span className="sort-arrow">
                      {active ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </button>
                </th>
              )
            })}
            <th className="col-spark" scope="col">
              Last 7 Days
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.length ? (
            sorted.map((coin, index) => <CoinRow key={coin.id} coin={coin} index={index} />)
          ) : (
            <tr>
              <td colSpan={10} className="empty-state">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
