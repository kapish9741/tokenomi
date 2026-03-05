import { useId, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce.js'
import { useSearch } from '../hooks/useCoins.js'

export default function CoinSearch({ onSelect, placeholder = 'Search coins…', className = '' }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()

  const debounced = useDebounce(query)
  const { data, isFetching, isError } = useSearch(debounced)
  const results = data?.coins?.slice(0, 8) ?? []
  const activeIndex = Math.min(active, results.length - 1)
  const showList = open && debounced.trim().length >= 2

  const select = (coin) => {
    onSelect(coin)
    setQuery('')
    setOpen(false)
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') return setOpen(false)
    if (!results.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((activeIndex + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((activeIndex - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(results[activeIndex])
    }
  }

  return (
    <div className={`relative ${className}`}>
      <i className="bi bi-search pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-500" />
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pr-3 pl-9 text-sm placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-80 w-full min-w-64 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900 py-1 shadow-xl"
        >
          {results.map((coin, i) => (
            <li
              key={coin.id}
              role="option"
              aria-selected={i === activeIndex}
              // mousedown + preventDefault keeps focus in the input so onBlur doesn't close the list first
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(coin)}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-sm ${
                i === activeIndex ? 'bg-slate-800' : ''
              }`}
            >
              <img src={coin.thumb} alt="" className="size-5 rounded-full" />
              <span className="truncate">{coin.name}</span>
              <span className="text-xs text-slate-500 uppercase">{coin.symbol}</span>
              {coin.market_cap_rank && (
                <span className="ml-auto text-xs text-slate-500">#{coin.market_cap_rank}</span>
              )}
            </li>
          ))}
          {!results.length && (
            <li className="px-3 py-2 text-sm text-slate-500">
              {isError ? 'Search failed — try again shortly.' : isFetching ? 'Searching…' : 'No coins found'}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
