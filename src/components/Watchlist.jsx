import StockCard from './StockCard'
import styles from './Watchlist.module.css'

const SORT_OPTIONS = [
  { key: 'added',     label: 'Added' },
  { key: 'ticker',    label: 'Ticker' },
  { key: 'price',     label: 'Price' },
  { key: 'changePct', label: '% Change' },
  { key: 'volume',    label: 'Volume' },
]

export default function Watchlist({ stocks, onRemove, sortBy, onSortChange }) {
  if (stocks.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>◈</div>
        <p className={styles.emptyTitle}>Your watchlist is empty</p>
        <p className={styles.emptyHint}>Search for a ticker above to start tracking</p>
        <div className={styles.emptySuggestions}>
          <span className={styles.suggLabel}>Popular:</span>
          {['AAPL', 'MSFT', 'TSLA', 'NVDA', 'SPY', 'AMZN'].map(t => (
            <span key={t} className={styles.suggTicker}>{t}</span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <span className={styles.count}>{stocks.length} {stocks.length === 1 ? 'stock' : 'stocks'}</span>
        <div className={styles.sortRow}>
          <span className={styles.sortLabel}>SORT</span>
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.key}
              className={`${styles.sortBtn} ${sortBy === opt.key ? styles.sortActive : ''}`}
              onClick={() => onSortChange(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableHeader}>
        <span>#</span>
        <span>Ticker</span>
        <span>Chart</span>
        <span>OHLV</span>
        <span>Day Range</span>
        <span style={{ textAlign: 'right' }}>Change</span>
        <span style={{ textAlign: 'right' }}>Price</span>
        <span />
      </div>

      <div className={styles.list}>
        {stocks.map((stock, i) => (
          <StockCard
            key={stock.ticker}
            stock={stock}
            onRemove={onRemove}
            rank={i + 1}
          />
        ))}
      </div>
    </div>
  )
}
