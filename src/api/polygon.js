import axios from 'axios'

const BASE = 'https://api.polygon.io'
const KEY  = import.meta.env.VITE_POLYGON_API_KEY

// Search tickers by name or symbol
export async function searchTickers(query) {
  if (!query || query.length < 1) return []
  try {
    const res = await axios.get(`${BASE}/v3/reference/tickers`, {
      params: { search: query, active: true, market: 'stocks', limit: 8, apiKey: KEY },
    })
    return res.data.results || []
  } catch (err) {
    console.error('Search error:', err)
    return []
  }
}

// Get a snapshot (last known price, day's change) for a list of tickers
export async function getSnapshots(tickers) {
  if (!tickers || tickers.length === 0) return {}
  try {
    const res = await axios.get(`${BASE}/v2/snapshot/locale/us/markets/stocks/tickers`, {
      params: { tickers: tickers.join(','), apiKey: KEY },
    })
    const map = {}
    const items = res.data.tickers || []
    items.forEach(item => {
      map[item.ticker] = {
        price:     item.day?.c   ?? item.prevDay?.c ?? null,
        open:      item.day?.o   ?? null,
        high:      item.day?.h   ?? null,
        low:       item.day?.l   ?? null,
        prevClose: item.prevDay?.c ?? null,
        change:    item.todaysChange    ?? null,
        changePct: item.todaysChangePerc ?? null,
        volume:    item.day?.v   ?? null,
      }
    })
    return map
  } catch (err) {
    console.error('Snapshot error:', err)
    return {}
  }
}

// Get previous close for a single ticker (fallback)
export async function getPrevClose(ticker) {
  try {
    const res = await axios.get(`${BASE}/v2/aggs/ticker/${ticker}/prev`, {
      params: { adjusted: true, apiKey: KEY },
    })
    const result = res.data.results?.[0]
    return result ? { price: result.c, open: result.o, high: result.h, low: result.l, volume: result.v } : null
  } catch (err) {
    console.error('PrevClose error:', err)
    return null
  }
}

// Get ticker details (logo color, description, etc.)
export async function getTickerDetails(ticker) {
  try {
    const res = await axios.get(`${BASE}/v3/reference/tickers/${ticker}`, {
      params: { apiKey: KEY },
    })
    return res.data.results || null
  } catch (err) {
    return null
  }
}
