import { useId, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce.js'
import { useSearch } from '../hooks/useCoins.js'
import Icon from './Icon.jsx'

// `variant="nav"` uses the navbar search box; "field" the filter-style input used in forms.
export default function CoinSearch({ onSelect, placeholder = 'Search coins...', variant = 'nav' }) {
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
    <div className={variant === 'nav' ? 'search-box' : 'filter-box full'}>
      <Icon name="search" />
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
        aria-label="Search coins"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        className={variant === 'nav' ? 'search-input' : 'filter-input'}
      />
      {showList && (
        <ul id={listId} role="listbox" className="search-results">
          {results.map((coin, i) => (
            <li
              key={coin.id}
              role="option"
              aria-selected={i === activeIndex}
              // mousedown + preventDefault keeps focus in the input so onBlur doesn't close the list first
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => select(coin)}
              onMouseEnter={() => setActive(i)}
              className={`search-result ${i === activeIndex ? 'active' : ''}`}
            >
              <img src={coin.thumb} alt="" />
              <span className="token-name">{coin.name}</span>
              <span className="token-symbol">{coin.symbol}</span>
              {coin.market_cap_rank && <span className="result-rank">#{coin.market_cap_rank}</span>}
            </li>
          ))}
          {!results.length && (
            <li className="search-result muted">
              {isError ? 'Search failed — try again shortly.' : isFetching ? 'Searching…' : 'No coins found'}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
