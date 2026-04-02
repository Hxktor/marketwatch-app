# MarketWatch — Real-Time Stock Watchlist

A professional real-time stock watchlist built with React, Vite, and Polygon.io WebSockets.

## Features

- 🔍 Live ticker search with autocomplete
- 📡 Real-time price updates via WebSocket
- 📊 OHLV data, day range bar, and mini sparkline per stock
- 💾 Watchlist persists across sessions (localStorage)
- 🟢 Green/red flash animations on price changes
- 📶 WebSocket connection status indicator
- 🕐 Live ET clock with market open/closed indicator
- 📱 Responsive layout

---

## Setup (takes about 2 minutes)

### 1. Get your Polygon.io API key

1. Go to [https://polygon.io](https://polygon.io) and create a free account
2. After signing in, go to **Dashboard → API Keys**
3. Copy your API key

### 2. Configure the API key

In the project root folder, create a file named `.env`:

```
VITE_POLYGON_API_KEY=your_actual_key_here
```

Replace `your_actual_key_here` with your real key from Polygon.

### 3. Install dependencies and run

Make sure you have Node.js installed (`node --version` should return v18 or higher).

```bash
npm install
npm run dev
```

Open your browser to **http://localhost:5173**

---

## Project Structure

```
src/
  api/
    polygon.js          # All Polygon.io REST API calls
  components/
    Header.jsx/.css     # Top bar: logo, clock, status
    SearchBar.jsx/.css  # Ticker search with dropdown
    StockCard.jsx/.css  # Individual stock row
    Watchlist.jsx/.css  # List of StockCards + sorting
  hooks/
    useStockWebSocket.js  # WebSocket connection + auth + subscriptions
  App.jsx / App.module.css
  main.jsx
  index.css
```

---

## Notes on Polygon.io free tier

- WebSocket data for US stocks is **delayed 15 minutes** on the free plan
- Data is only available during **market hours** (Mon–Fri 9:30am–4:00pm ET)
- REST API snapshots work at any time and provide previous day data outside market hours
- Upgrade to the Starter plan ($29/mo) for real-time data

---

## Build for production

```bash
npm run build
```

The output goes to `dist/`. You can deploy this folder to Vercel, Netlify, or any static host.

### Deploy to Vercel (free)

1. Push your project to GitHub (make sure `.env` is in `.gitignore` — it already is)
2. Go to [https://vercel.com](https://vercel.com) and import your repo
3. Under **Environment Variables**, add `VITE_POLYGON_API_KEY` with your key
4. Deploy — you'll get a live URL instantly

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| Vite 5 | Dev server + build tool |
| Polygon.io REST | Ticker search + snapshots |
| Polygon.io WebSocket | Live price streaming |
| CSS Modules | Scoped component styles |
| localStorage | Watchlist persistence |
