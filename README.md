# KiteLeaderboard

> Ranked lists of the top addresses on the Kite blockchain — native KITE holders, token holders, and most active addresses.

## Overview

KiteLeaderboard is a single-page web app that surfaces leaderboards for the [Kite](https://gokite.ai) blockchain. It reads on-chain data through the Blockscout v2 explorer API at [kitescan.ai](https://kitescan.ai) and renders ranked boards of top holders and active addresses, alongside a network stats bar. It targets anyone exploring activity and holder distribution on Kite Mainnet or Testnet. Sister project to [AgentID](https://agentid-seven.vercel.app).

## Features

- **Top KITE holders** — addresses ranked by native KITE balance (from the explorer's address list).
- **Top token holders** — holders of a selectable ERC-20 contract, with a token picker populated from the network's tokens (top 20 ERC-20s by holder count, USDC preferred as the default).
- **Most active addresses (preview)** — see Status; derived from the top KITE holders sorted by lifetime transaction count, not a true global ranking.
- **Network stats bar** — total addresses, total transactions, latest block, and gas price for the selected network.
- **Mainnet / Testnet toggle** — persisted in `localStorage`; the active network is also reflected in the URL.
- **Shareable URL state** — leaderboard tab, selected token, and network are encoded as query params with browser back/forward support.
- **Auto-refresh** — visible data refreshes every 60 seconds, with a short in-memory cache to deduplicate requests.
- Row clicks open the corresponding address on the KiteScan explorer.

## Tech stack

- [Vite](https://vite.dev) 8 (build tool / dev server)
- [React](https://react.dev) 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4 (via `@tailwindcss/vite`)
- [viem](https://viem.sh) — Kite chain definitions and unit formatting helpers
- [lucide-react](https://lucide.dev) — icons
- Data source: Blockscout v2 API (`https://kitescan.ai/api/v2`, testnet `https://testnet.kitescan.ai/api/v2`)

## Getting started

### Prerequisites

- Node.js (recent LTS) and [pnpm](https://pnpm.io)

### Installation

```bash
pnpm install
```

### Configuration

This is a client-only app with no required configuration; data is fetched directly from the public Blockscout API. One optional dev-only variable is read by the Vite config:

| Variable      | Purpose                                                                    |
| ------------- | -------------------------------------------------------------------------- |
| `DISABLE_HMR` | Set to `true` to disable hot module reload and file watching in dev.       |

### Running

```bash
pnpm dev       # dev server at http://localhost:3000
pnpm build     # production build to dist/
pnpm preview   # preview the production build
pnpm lint      # type-check with tsc --noEmit
```

## Usage

The app exposes three leaderboard tabs and a network toggle:

- **Top KITE Holders** — ranked by native KITE balance.
- **Top Token Holders** — pick an ERC-20 from the token picker; defaults to USDC when available.
- **Most Active Addresses** — marked as a preview (see Status).

State is reflected in the URL via query parameters, for example:

```
/?leaderboard=token&token=0x...&network=mainnet
```

- `leaderboard` — `kite`, `token`, or `active`
- `token` — ERC-20 contract address (only used by the token board)
- `network` — `mainnet` or `testnet`

### Blockscout endpoints used

| Endpoint                            | Purpose                                  |
| ----------------------------------- | ---------------------------------------- |
| `GET /api/v2/addresses`             | Native KITE holders                      |
| `GET /api/v2/tokens/{addr}/holders` | Holders of a specific token contract     |
| `GET /api/v2/tokens`                | Token list for the picker                |
| `GET /api/v2/stats`                 | Network-wide statistics for the stats bar |

## Project structure

```
index.html             App entry HTML
vite.config.ts         Vite + Tailwind + React config, manual chunks
src/
  main.tsx             React bootstrap
  App.tsx              App shell, tab/network/URL state, data fetching
  components/          UI: header, footer, tabs, table, rows, token picker, badges
  lib/
    kitescan-api.ts    Blockscout v2 API client and response types
    kite-chain.ts      Kite mainnet/testnet chain defs, explorer URLs, formatters
    leaderboards.ts    Builds leaderboard entries from API data
    cache.ts           Tiny in-memory TTL cache
    format.ts          Display formatting helpers
public/brand/          Logo assets
```

## Status

Live and functional for the **Top KITE Holders** and **Top Token Holders** boards, which are ranked directly from the Blockscout API. The **Most Active Addresses** board is a **preview**: the explorer does not expose a true global "most active" endpoint, so the list is derived by taking the top KITE holders and sorting them by lifetime transaction count. It is not a comprehensive activity ranking and is labeled as such in the UI. Boards are capped (top 100 for holders, top 50 for the activity preview).

## License

No license specified.
