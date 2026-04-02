import { useState, useRef, useEffect, useCallback } from 'react'
import { searchTickers } from '../api/polygon'
import styles from './SearchBar.module.css'

function debounce(fn, ms) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms) }
}

export default function SearchBar({ onAdd, existingTickers }) {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(false)
  const [active,  setActive]  = useState(-1)
  const inputRef  = useRef(null)
  const dropRef   = useRef(null)

  const doSearch = useCallback(
    debounce(async (q) => {
      if (q.length < 1) { setResults([]); setLoading(false); return }
      setLoading(true)
      const data = await searchTickers(q)
      setResults(data)
      setLoading(false)
      setActive(-1)
    }, 300),
    []
  )

  function handleChange(e) {
    const val = e.target.value
    setQuery(val)
    doSearch(val)
  }

  function handleSelect(stock) {
    onAdd({ ticker: stock.ticker, name: stock.name })
    setQuery('')
    setResults([])
    setActive(-1)
    inputRef.current?.focus()
  }

  function handleKeyDown(e) {
    if (!results.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, results.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
    if (e.key === 'Enter' && active >= 0) { e.preventDefault(); handleSelect(results[active]) }
    if (e.key === 'Escape') { setResults([]); setQuery(''); setActive(-1) }
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (!dropRef.current?.contains(e.target) && !inputRef.current?.contains(e.target)) {
        setResults([])
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const showDrop = focused && (loading || results.length > 0 || query.length > 0)

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.inputWrap} ${focused ? styles.focused : ''}`}>
        <span className={styles.searchIcon}>⌕</span>
        <input
          ref={inputRef}
          className={styles.input}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          placeholder="Search ticker or company name..."
          autoComplete="off"
          spellCheck="false"
        />
        {loading && <span className={styles.spinner} />}
        {query && !loading && (
          <button className={styles.clear} onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus() }}>✕</button>
        )}
      </div>

      {showDrop && (
        <div ref={dropRef} className={styles.dropdown}>
          {loading && query.length > 0 && (
            <div className={styles.dropLoading}>
              <span className={styles.spinner} />
              <span>Searching markets...</span>
            </div>
          )}
          {!loading && results.length === 0 && query.length > 1 && (
            <div className={styles.dropEmpty}>No results for "{query}"</div>
          )}
          {results.map((r, i) => {
            const already = existingTickers.includes(r.ticker)
            return (
              <button
                key={r.ticker}
                className={`${styles.dropItem} ${i === active ? styles.dropItemActive : ''} ${already ? styles.dropItemAdded : ''}`}
                onMouseDown={(e) => { e.preventDefault(); if (!already) handleSelect(r) }}
                onMouseEnter={() => setActive(i)}
              >
                <div className={styles.dropLeft}>
                  <span className={styles.dropTicker}>{r.ticker}</span>
                  <span className={styles.dropName}>{r.name}</span>
                </div>
                <div className={styles.dropRight}>
                  {already
                    ? <span className={styles.addedBadge}>ADDED</span>
                    : <span className={styles.addBtn}>+ ADD</span>
                  }
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
