import { useEffect, useRef, useCallback } from 'react'

const WS_URL = 'wss://socket.polygon.io/stocks'
const KEY    = import.meta.env.VITE_POLYGON_API_KEY

export function useStockWebSocket({ tickers, onPriceUpdate, onStatusChange }) {
  const wsRef        = useRef(null)
  const tickersRef   = useRef(tickers)
  const mountedRef   = useRef(true)
  const reconnectRef = useRef(null)

  useEffect(() => { tickersRef.current = tickers }, [tickers])

  const subscribe = useCallback((ws, symbols) => {
    if (!symbols || symbols.length === 0) return
    const params = symbols.map(t => `T.${t}`).join(',')
    ws.send(JSON.stringify({ action: 'subscribe', params }))
  }, [])

  const unsubscribe = useCallback((ws, symbols) => {
    if (!symbols || symbols.length === 0) return
    const params = symbols.map(t => `T.${t}`).join(',')
    ws.send(JSON.stringify({ action: 'unsubscribe', params }))
  }, [])

  const connect = useCallback(() => {
    if (!mountedRef.current) return

    onStatusChange?.('connecting')
    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => {
      onStatusChange?.('authenticating')
    }

    ws.onmessage = (event) => {
      let messages
      try { messages = JSON.parse(event.data) } catch { return }

      messages.forEach(msg => {
        switch (msg.ev) {
          case 'connected':
            ws.send(JSON.stringify({ action: 'auth', params: KEY }))
            break

          case 'auth_success':
            onStatusChange?.('live')
            if (tickersRef.current.length > 0) {
              subscribe(ws, tickersRef.current)
            }
            break

          case 'auth_failed':
            onStatusChange?.('auth_failed')
            break

          case 'T':
            // Trade event: sym=ticker, p=price, s=size, t=timestamp
            if (msg.sym && msg.p != null) {
              onPriceUpdate?.(msg.sym, msg.p, msg.s, msg.t)
            }
            break

          default:
            break
        }
      })
    }

    ws.onerror = () => {
      onStatusChange?.('error')
    }

    ws.onclose = () => {
      if (!mountedRef.current) return
      onStatusChange?.('reconnecting')
      reconnectRef.current = setTimeout(() => {
        if (mountedRef.current) connect()
      }, 3000)
    }
  }, [onPriceUpdate, onStatusChange, subscribe])

  // Connect once on mount
  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      clearTimeout(reconnectRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  // Handle ticker changes — subscribe new, unsubscribe removed
  const prevTickersRef = useRef([])
  useEffect(() => {
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) return

    const prev = prevTickersRef.current
    const curr = tickers

    const added   = curr.filter(t => !prev.includes(t))
    const removed = prev.filter(t => !curr.includes(t))

    if (added.length   > 0) subscribe(ws, added)
    if (removed.length > 0) unsubscribe(ws, removed)

    prevTickersRef.current = curr
  }, [tickers, subscribe, unsubscribe])

  return {
    disconnect: () => { mountedRef.current = false; wsRef.current?.close() },
  }
}
