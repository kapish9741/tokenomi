# Tokenomi

A fast, responsive crypto tracker: live prices for the top coins, interactive price charts, a watchlist and a portfolio tracker with profit/loss — no sign-up, no backend.

**Live demo:** [tokenomi.vercel.app](https://tokenomi.vercel.app)

<!-- Add a screenshot or GIF: ![Tokenomi screenshot](docs/screenshot.png) -->

## Features

- **Markets** — top coins by market cap with price, 1h/24h/7d change, market cap, volume and a 7-day sparkline. Loads 20 coins at a time with infinite scroll. Sortable columns, filtering and global market stats. Prices refresh every minute.
- **Coin pages** — interactive price chart (24H / 7D / 30D / 1Y), key stats, all-time high, supply breakdown and project links.
- **Global search** — find any coin from the navbar, with keyboard navigation.
- **Watchlist** — star coins to track them; saved in your browser.
- **Portfolio** — add holdings with quantity and buy price to see current value, profit/loss, 24h change and an allocation chart.
- **Multi-currency** — USD, INR and EUR. Holdings bought in one currency are converted when you switch.
- **Resilient** — loading skeletons, retryable error states and graceful handling of API rate limits.

## Tech stack

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- Plain CSS design system (custom properties, no UI framework)
- [TanStack Query](https://tanstack.com/query) for data fetching, caching and auto-refresh
- [React Router](https://reactrouter.com) with route-level code splitting
- [Recharts](https://recharts.org) for charts
- [Vitest](https://vitest.dev) for unit tests, GitHub Actions for CI
- Data from the [CoinGecko API](https://www.coingecko.com/en/api)

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

### Optional: API key

The app works without a key, but CoinGecko's public API is rate-limited. For smoother use, get a free **Demo** key from CoinGecko and add it to a `.env` file:

```bash
cp .env.example .env
# then set VITE_COINGECKO_API_KEY=your-key
```

## Scripts

| Command           | What it does                     |
| ----------------- | -------------------------------- |
| `npm run dev`     | Start the dev server             |
| `npm run build`   | Build for production into `dist` |
| `npm run preview` | Serve the production build       |
| `npm run lint`    | Run ESLint                       |
| `npm test`        | Run unit tests                   |

## Project structure

```
src/
  api/         CoinGecko client
  hooks/       Data-fetching hooks (TanStack Query), localStorage, debounce
  context/     Currency, watchlist and portfolio state
  components/  UI building blocks (tables, charts, search, forms)
  pages/       Markets, coin detail, watchlist, portfolio, 404
  utils/       Formatting, sorting and portfolio math (unit-tested)
```

## Deployment

It's a static single-page app. `vercel.json` (Vercel) and `public/_redirects` (Netlify) route all paths to `index.html` so deep links like `/coin/bitcoin` work. Set `VITE_COINGECKO_API_KEY` in your host's environment variables if you use a key.

---

Not financial advice. Market data provided by CoinGecko.
