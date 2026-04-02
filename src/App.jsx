import { useState, useCallback, useEffect, useRef } from 'react'
import Header from './components/Header'
import SearchBar from './components/SearchBar'
import Watchlist from './components/Watchlist'
import { useStockWebSocket } from './hooks/useStockWebSocket'
import { getSnapshots, getPrevClose } from './api/polygon'
import styles from './App.module.css'

const STORAGE_KEY = 'marketwatch_watchlist'

// Load saved tickers from localStorage
function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function sortStocks(stocks, sortBy) {
  const arr = [...stocks]
  switch (sortBy) {
    case 'ticker':
      return arr.sort((a, b) => a.ticker.localeCompare(b.ticker))
    case 'price':
      return arr.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity))
    case 'changePct':
      return arr.sort((a, b) => (b.changePct ?? -Infinity) - (a.changePct ?? -Infinity))
    case 'volume':
      return arr.sort((a, b) => (b.volume ?? -Infinity) - (a.volume ?? -Infinity))
    case 'added':
    default:
      return arr
  }
}

export default function App() {
  const [watchlist,  setWatchlist]  = useState(loadSaved)   // [{ ticker, name, price, change, ... }]
  const [wsStatus,   setWsStatus]   = useState('connecting')
  const [sortBy,     setSortBy]     = useState('added')
  const [apiKeyMissing, setApiKeyMissing] = useState(false)

  // Check for API key on mount
  useEffect(() => {
    const key = import.meta.env.VITE_POLYGON_API_KEY
    if (!key || key === 'your_polygon_api_key_here') {
      setApiKeyMissing(true)
    }
  }, [])

  // Persist watchlist tickers to localStorage whenever it changes
  useEffect(() => {
    const toSave = watchlist.map(({ ticker, name }) => ({ ticker, name }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  }, [watchlist])

  // --- Load snapshot prices for all watchlist tickers ---
  const loadSnapshots = useCallback(async (tickers) => {
    if (tickers.length === 0) return
    const snapMap = await getSnapshots(tickers)

    // For any ticker with no snapshot, try prevClose fallback
    const missing = tickers.filter(t => !snapMap[t])
    await Promise.all(missing.map(async (t) => {
      const prev = await getPrevClose(t)
      if (prev) snapMap[t] = { ...prev, prevClose: prev.price, change: null, changePct: null }
    }))

    setWatchlist(prev =>
      prev.map(stock => ({
        ...stock,
        ...(snapMap[stock.ticker] || {}),
      }))
    )
  }, [])

  // Load snapshots on mount and when tickers change
  const tickerListRef = useRef([])
  useEffect(() => {
    const tickers = watchlist.map(s => s.ticker)
    const added   = tickers.filter(t => !tickerListRef.current.includes(t))
    tickerListRef.current = tickers
    if (added.length > 0) loadSnapshots(added)
  }, [watchlist.map(s => s.ticker).join(','), loadSnapshots])

  // Refresh snapshots every 60 seconds as a fallback when market is open
  useEffect(() => {
    const id = setInterval(() => {
      const tickers = watchlist.map(s => s.ticker)
      if (tickers.length > 0) loadSnapshots(tickers)
    }, 60_000)
    return () => clearInterval(id)
  }, [watchlist, loadSnapshots])

  // --- WebSocket price updates ---
  const handlePriceUpdate = useCallback((ticker, price) => {
    setWatchlist(prev =>
      prev.map(stock => {
        if (stock.ticker !== ticker) return stock
        const prevClose = stock.prevClose ?? stock.price
        const change    = prevClose != null ? price - prevClose : null
        const changePct = prevClose != null && prevClose !== 0
          ? ((price - prevClose) / prevClose) * 100
          : null
        return { ...stock, price, change, changePct }
      })
    )
  }, [])

  const tickers = watchlist.map(s => s.ticker)
  useStockWebSocket({
    tickers,
    onPriceUpdate:  handlePriceUpdate,
    onStatusChange: setWsStatus,
  })

  // --- Watchlist mutations ---
  function addToWatchlist(stock) {
    if (watchlist.find(s => s.ticker === stock.ticker)) return
    setWatchlist(prev => [...prev, { ...stock, price: null, change: null, changePct: null }])
  }

  function removeFromWatchlist(ticker) {
    setWatchlist(prev => prev.filter(s => s.ticker !== ticker))
  }

  const sortedStocks = sortStocks(watchlist, sortBy)

  return (
    <div className={styles.app}>
      <Header wsStatus={wsStatus} watchlistCount={watchlist.length} />

      <main className={styles.main}>

        {apiKeyMissing && (
          <div className={styles.apiBanner}>
            <span className={styles.bannerIcon}>⚠</span>
            <div>
              <strong>API key not configured.</strong>{' '}
              Create a <code>.env</code> file in the project root with{' '}
              <code>VITE_POLYGON_API_KEY=your_key_here</code>, then restart the dev server.{' '}
              Get a free key at{' '}
              <a href="https://polygon.io" target="_blank" rel="noopener noreferrer">polygon.io</a>.
            </div>
          </div>
        )}

        <div className={styles.searchSection}>
          <div className={styles.sectionLabel}>ADD TO WATCHLIST</div>
          <SearchBar
            onAdd={addToWatchlist}
            existingTickers={watchlist.map(s => s.ticker)}
          />
        </div>

        <div className={styles.watchlistSection}>
          <Watchlist
            stocks={sortedStocks}
            onRemove={removeFromWatchlist}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        </div>

      </main>

      <footer className={styles.footer}>
        <span>Powered by <a href="https://polygon.io" target="_blank" rel="noopener noreferrer">Polygon.io</a></span>
        <span className={styles.footerDot}>·</span>
        <span>Data delayed 15 min on free plan · Real-time on paid plans</span>
        <span className={styles.footerDot}>·</span>
        <span>Not financial advice</span>
      </footer>
    </div>
  )
}
