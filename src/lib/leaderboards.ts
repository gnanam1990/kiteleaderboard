import { formatEther, formatUnits } from "viem";
import {
  getNativeHolders,
  getTokenHolders,
  getNetworkStats,
  listTokens,
  type BlockscoutStats,
  type BlockscoutTokenInfo,
} from "./kitescan-api";
import type { KiteNetwork } from "./kite-chain";

export interface LeaderboardEntry {
  rank: number;
  address: string;
  display_name: string | null;
  is_contract: boolean;
  balance_raw: string;
  balance_formatted: string;
  transactions_count: number;
  symbol: string;
}

function safeBigInt(value: string | null | undefined): bigint {
  if (!value) return 0n;
  try {
    return BigInt(value);
  } catch {
    return 0n;
  }
}

function safeInt(value: string | null | undefined): number {
  if (!value) return 0;
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : 0;
}

export async function topKiteHolders(
  network: KiteNetwork = "mainnet"
): Promise<LeaderboardEntry[]> {
  const data = await getNativeHolders(network);
  return data.items.slice(0, 100).map((item, idx) => {
    const wei = safeBigInt(item.coin_balance);
    return {
      rank: idx + 1,
      address: item.hash,
      display_name: item.ens_domain_name || item.name,
      is_contract: item.is_contract,
      balance_raw: item.coin_balance ?? "0",
      balance_formatted: parseFloat(formatEther(wei)).toLocaleString("en-US", {
        maximumFractionDigits: 4,
      }),
      transactions_count: safeInt(item.transactions_count),
      symbol: "KITE",
    };
  });
}

export interface TokenContext {
  decimals: number;
  symbol: string;
}

export async function topTokenHolders(
  tokenAddress: string,
  tokenContext: TokenContext,
  network: KiteNetwork = "mainnet"
): Promise<LeaderboardEntry[]> {
  const data = await getTokenHolders(tokenAddress, network);
  const decimals = tokenContext.decimals;
  return data.items.slice(0, 100).map((item, idx) => {
    const value = safeBigInt(item.value);
    return {
      rank: idx + 1,
      address: item.address.hash,
      display_name: item.address.ens_domain_name || item.address.name || null,
      is_contract: item.address.is_contract,
      balance_raw: item.value,
      balance_formatted: parseFloat(formatUnits(value, decimals)).toLocaleString("en-US", {
        maximumFractionDigits: 4,
      }),
      transactions_count: 0,
      symbol: tokenContext.symbol,
    };
  });
}

// Activity leaderboard is derived imperfectly — sort the top 100 KITE holders by tx count.
// Not a true global "most active" ranking. UI marks PREVIEW.
export async function mostActiveAddresses(
  network: KiteNetwork = "mainnet"
): Promise<LeaderboardEntry[]> {
  const holders = await topKiteHolders(network);
  return [...holders]
    .sort((a, b) => b.transactions_count - a.transactions_count)
    .slice(0, 50)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
}

export async function getStats(network: KiteNetwork = "mainnet"): Promise<BlockscoutStats> {
  return getNetworkStats(network);
}

export async function getTokenList(
  network: KiteNetwork = "mainnet"
): Promise<BlockscoutTokenInfo[]> {
  const data = await listTokens(network);
  return data.items
    .filter((t) => t.type === "ERC-20")
    .sort((a, b) => safeInt(b.holders_count) - safeInt(a.holders_count))
    .slice(0, 20);
}
