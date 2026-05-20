import type { KiteNetwork } from "./kite-chain";

const MAINNET_API = "https://kitescan.ai/api/v2";
const TESTNET_API = "https://testnet.kitescan.ai/api/v2";

function apiBase(network: KiteNetwork = "mainnet"): string {
  return network === "testnet" ? TESTNET_API : MAINNET_API;
}

export class KiteScanError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "KiteScanError";
    this.status = status;
  }
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) {
    if (res.status === 404) throw new KiteScanError("Not found", 404);
    throw new KiteScanError(`KiteScan ${res.status}`, res.status);
  }
  return res.json() as Promise<T>;
}

// === NATIVE COIN HOLDERS (KITE LEADERBOARD) ===

export interface BlockscoutHolderListItem {
  hash: string;
  transactions_count: string;
  coin_balance: string;
  ens_domain_name: string | null;
  is_contract: boolean;
  name: string | null;
  token: unknown | null;
}

export interface BlockscoutAddressesList {
  items: BlockscoutHolderListItem[];
  exchange_rate: string | null;
  total_supply: string | null;
  next_page_params: Record<string, unknown> | null;
}

export async function getNativeHolders(
  network: KiteNetwork = "mainnet"
): Promise<BlockscoutAddressesList> {
  return fetchJson<BlockscoutAddressesList>(`${apiBase(network)}/addresses`);
}

// === TOKEN HOLDERS ===
// Note: live /tokens/{addr}/holders does NOT include token decimals/symbol in each item;
// callers must combine with token info from the /tokens list.

export interface BlockscoutTokenHolder {
  address: { hash: string; ens_domain_name: string | null; is_contract: boolean; name?: string | null };
  value: string;
  token_id: string | null;
}

export interface BlockscoutTokenHolderList {
  items: BlockscoutTokenHolder[];
  next_page_params: Record<string, unknown> | null;
}

export async function getTokenHolders(
  tokenAddress: string,
  network: KiteNetwork = "mainnet"
): Promise<BlockscoutTokenHolderList> {
  return fetchJson<BlockscoutTokenHolderList>(
    `${apiBase(network)}/tokens/${tokenAddress}/holders`
  );
}

// === TOKEN LIST ===
// Live /tokens uses `address_hash` and `holders_count`, not the names some legacy Blockscout docs show.

export interface BlockscoutTokenInfo {
  address_hash: string;
  name: string;
  symbol: string;
  decimals: string;
  type: string;
  holders_count: string;
  total_supply: string;
  icon_url: string | null;
}

export interface BlockscoutTokenListResponse {
  items: BlockscoutTokenInfo[];
  next_page_params: Record<string, unknown> | null;
}

export async function listTokens(
  network: KiteNetwork = "mainnet"
): Promise<BlockscoutTokenListResponse> {
  return fetchJson<BlockscoutTokenListResponse>(`${apiBase(network)}/tokens`);
}

// === NETWORK STATS ===

export interface BlockscoutStats {
  total_addresses: string;
  total_blocks: string;
  total_transactions: string;
  average_block_time: number;
  coin_price: string | null;
  gas_prices: { slow: number; average: number; fast: number } | null;
  network_utilization_percentage: number;
}

export async function getNetworkStats(
  network: KiteNetwork = "mainnet"
): Promise<BlockscoutStats> {
  return fetchJson<BlockscoutStats>(`${apiBase(network)}/stats`);
}
