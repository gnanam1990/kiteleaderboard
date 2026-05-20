# KiteLeaderboard

Ranked lists of top addresses on the [Kite](https://gokite.ai) blockchain. Sister project to [AgentID](https://agentid-seven.vercel.app).

**Live:** [kiteleaderboard.vercel.app](https://kiteleaderboard.vercel.app)

Three live leaderboards:

1. **Top KITE holders** — ranked by native KITE balance
2. **Top token holders** — for a selectable ERC-20 contract
3. **Most active addresses** — derived (PREVIEW) from top KITE holders' tx counts

Plus a network stats bar showing total addresses, total transactions, latest block, and average gas price. Mainnet ↔ Testnet toggle persisted in localStorage. Auto-refreshes every 60 seconds.

Address row clicks open the [KiteScan](https://kitescan.ai) explorer.

## Stack

- Vite 8 + React 19 + TypeScript + Tailwind v4
- [viem](https://viem.sh) for chain definitions
- Blockscout v2 API (`https://kitescan.ai/api/v2/`)

## Develop

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build
pnpm lint     # tsc --noEmit
```

## Deploy

Production is deployed on Vercel:

- Live app: [https://kiteleaderboard.vercel.app](https://kiteleaderboard.vercel.app)
- Vercel project: `kiteleaderboard`
- Framework preset: Vite
- Build command: `pnpm build`
- Output directory: `dist`

## Endpoints used

| Endpoint                                  | Purpose                       |
| ----------------------------------------- | ----------------------------- |
| `GET /api/v2/addresses`                   | Native KITE holders, ranked   |
| `GET /api/v2/tokens/{addr}/holders`       | Token holders for a contract  |
| `GET /api/v2/tokens`                      | Token picker dropdown source  |
| `GET /api/v2/stats`                       | Network-wide stats header     |

## Notes

The "Most Active" leaderboard is marked **PREVIEW** — Blockscout doesn't expose a true global "most active" endpoint, so the list is derived from the top KITE holders sorted by their lifetime transaction counts. Not a comprehensive ranking.
