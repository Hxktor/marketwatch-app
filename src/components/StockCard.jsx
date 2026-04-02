import { useRef, useEffect, useState } from 'react'
import styles from './StockCard.module.css'

function fmt(n, decimals = 2) {
  if (n == null || isNaN(n)) return '—'
  return Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function fmtVol(n) {
  if (n == null) return '—'
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(0) + 'K'
  return n.toString()
}

function MiniSparkline({ prices }) {
  if (!prices || prices.length < 2) return null
  const w = 80, h = 32
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = max - min || 1
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * w
    const y = h - ((p - min) / range) * (h - 4) - 2
    return `${x},${y}`
  })
  const isUp = prices[prices.length - 1] >= prices[0]
  return (
    <svg width={w} height={h} className={styles.sparkline}>
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke={isUp ? 'var(--green)' : 'var(--red)'}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function StockCard({ stock, onRemove, rank }) {
  const [flashClass, setFlashClass] = useState('')
  const prevPriceRef = useRef(stock.price)
  const priceHistRef = useRef([])

  useEffect(() => {
    if (stock.price == null) return
    const prev = prevPriceRef.current

    // Track price history for sparkline (keep last 20)
    priceHistRef.current = [...priceHistRef.current, stock.price].slice(-20)

    if (prev != null && stock.price !== prev) {
      const cls = stock.price > prev ? 'flash-green' : 'flash-red'
      setFlashClass(cls)
      const t = setTimeout(() => setFlashClass(''), 700)
      prevPriceRef.current = stock.price
      return () => clearTimeout(t)
    }
    prevPriceRef.current = stock.price
  }, [stock.price])

  const price      = stock.price
  const prevClose  = stock.prevClose
  const change     = stock.change
  const changePct  = stock.changePct
  const isUp       = change != null ? change >= 0 : null
  const colorClass = isUp === null ? '' : isUp ? styles.up : styles.down

  // Intraday range bar
  const rangeWidth = () => {
    if (stock.low == null || stock.high == null || stock.price == null) return 0
    if (stock.high === stock.low) return 50
    return Math.round(((stock.price - stock.low) / (stock.high - stock.low)) * 100)
  }

  return (
    <div className={`${styles.card} ${flashClass}`}>
      {/* Rank number */}
      <span className={styles.rank}>{String(rank).padStart(2, '0')}</span>

      {/* Ticker & Name */}
      <div className={styles.identity}>
        <span className={styles.ticker}>{stock.ticker}</span>
        <span className={styles.name}>{stock.name}</span>
      </div>

      {/* Sparkline */}
      <div className={styles.sparkWrap}>
        <MiniSparkline prices={priceHistRef.current} />
      </div>

      {/* OHLV */}
      <div className={styles.ohlv}>
        <div className={styles.ohlvRow}>
          <span className={styles.ohlvLabel}>O</span>
          <span className={styles.ohlvVal}>{fmt(stock.open)}</span>
        </div>
        <div className={styles.ohlvRow}>
          <span className={styles.ohlvLabel}>H</span>
          <span className={styles.ohlvVal}>{fmt(stock.high)}</span>
        </div>
        <div className={styles.ohlvRow}>
          <span className={styles.ohlvLabel}>L</span>
          <span className={styles.ohlvVal}>{fmt(stock.low)}</span>
        </div>
        <div className={styles.ohlvRow}>
          <span className={styles.ohlvLabel}>V</span>
          <span className={styles.ohlvVal}>{fmtVol(stock.volume)}</span>
        </div>
      </div>

      {/* Range bar */}
      <div className={styles.rangeWrap}>
        <span className={styles.rangeLow}>{fmt(stock.low)}</span>
        <div className={styles.rangeBar}>
          <div className={styles.rangeTrack}>
            <div className={styles.rangeFill} style={{ width: `${rangeWidth()}%` }} />
            <div className={styles.rangeDot}  style={{ left: `${rangeWidth()}%` }} />
          </div>
        </div>
        <span className={styles.rangeHigh}>{fmt(stock.high)}</span>
      </div>

      {/* Change */}
      <div className={`${styles.change} ${colorClass}`}>
        <span className={styles.changePct}>
          {changePct != null ? `${changePct >= 0 ? '+' : ''}${fmt(changePct)}%` : '—'}
        </span>
        <span className={styles.changeAbs}>
          {change != null ? `${change >= 0 ? '+' : ''}${fmt(change)}` : '—'}
        </span>
      </div>

      {/* Price */}
      <div className={`${styles.priceBlock} ${colorClass}`}>
        <span className={styles.price}>
          {price != null ? `$${fmt(price)}` : '—'}
        </span>
        <span className={styles.prevClose}>
          prev {prevClose != null ? `$${fmt(prevClose)}` : '—'}
        </span>
      </div>

      {/* Remove button */}
      <button
        className={styles.removeBtn}
        onClick={() => onRemove(stock.ticker)}
        title={`Remove ${stock.ticker}`}
      >
        ✕
      </button>
    </div>
  )
}
