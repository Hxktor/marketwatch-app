import { useState, useEffect } from 'react'
import styles from './Header.module.css'

const STATUS_CONFIG = {
  connecting:     { label: 'CONNECTING',     color: '#f5c542', dot: true  },
  authenticating: { label: 'AUTHENTICATING', color: '#f5c542', dot: true  },
  live:           { label: 'LIVE',           color: '#22d3a0', dot: true  },
  reconnecting:   { label: 'RECONNECTING',   color: '#f5c542', dot: true  },
  error:          { label: 'ERROR',          color: '#f55a6a', dot: false },
  auth_failed:    { label: 'AUTH FAILED',    color: '#f55a6a', dot: false },
  offline:        { label: 'OFFLINE',        color: '#6b6b88', dot: false },
}

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const isMarketOpen = () => {
    const et = new Date(time.toLocaleString('en-US', { timeZone: 'America/New_York' }))
    const day = et.getDay()
    const h = et.getHours()
    const m = et.getMinutes()
    const mins = h * 60 + m
    return day >= 1 && day <= 5 && mins >= 570 && mins < 960
  }

  return (
    <div className={styles.clock}>
      <span className={styles.clockTime}>
        {time.toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/New_York' })}
      </span>
      <span className={styles.clockZone}>ET</span>
      <span className={`${styles.marketBadge} ${isMarketOpen() ? styles.open : styles.closed}`}>
        {isMarketOpen() ? 'MARKET OPEN' : 'MARKET CLOSED'}
      </span>
    </div>
  )
}

export default function Header({ wsStatus, watchlistCount }) {
  const cfg = STATUS_CONFIG[wsStatus] || STATUS_CONFIG.offline

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>◈</span>
          <span className={styles.logoText}>MARKET<strong>WATCH</strong></span>
        </div>
        <div className={styles.tagline}>Real-time stock tracker</div>
      </div>

      <div className={styles.center}>
        <Clock />
      </div>

      <div className={styles.right}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>WATCHING</span>
          <span className={styles.statValue}>{watchlistCount}</span>
        </div>
        <div className={styles.status} style={{ '--dot-color': cfg.color }}>
          {cfg.dot && <span className={styles.statusDot} />}
          <span className={styles.statusLabel} style={{ color: cfg.color }}>{cfg.label}</span>
        </div>
      </div>
    </header>
  )
}
