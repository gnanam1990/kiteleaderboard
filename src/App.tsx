import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { KiteNetwork } from "./lib/kite-chain";
import { isValidAddress } from "./lib/kite-chain";
import { cached } from "./lib/cache";
import {
  topKiteHolders,
  topTokenHolders,
  mostActiveAddresses,
  getStats,
  getTokenList,
  type LeaderboardEntry,
} from "./lib/leaderboards";
import type { BlockscoutStats, BlockscoutTokenInfo } from "./lib/kitescan-api";

import { SiteHeader } from "./components/site-header";
import { SiteFooter } from "./components/site-footer";
import { NetworkStatsBar } from "./components/network-stats-bar";
import { LeaderboardTabs, type LeaderboardTab } from "./components/leaderboard-tabs";
import { LeaderboardTable } from "./components/leaderboard-table";
import { TokenPicker } from "./components/token-picker";
import { PreviewBadge } from "./components/preview-badge";

const NETWORK_STORAGE_KEY = "kiteleaderboard:network";
const REFRESH_INTERVAL_MS = 60_000;
const CACHE_TTL_MS = 55_000;

type AppUrlState = {
  tab: LeaderboardTab;
  token: string | null;
  network: KiteNetwork | null;
};

function parseTab(raw: string | null): LeaderboardTab {
  if (raw === "token" || raw === "active") return raw;
  return "kite";
}

function parseNetworkParam(raw: string | null): KiteNetwork | null {
  if (raw === "mainnet" || raw === "testnet") return raw;
  return null;
}

function readUrlState(): AppUrlState {
  if (typeof window === "undefined") {
    return { tab: "kite", token: null, network: null };
  }
  const params = new URLSearchParams(window.location.search);
  const tokenRaw = params.get("token");
  return {
    tab: parseTab(params.get("leaderboard")),
    token: tokenRaw && isValidAddress(tokenRaw) ? tokenRaw : null,
    network: parseNetworkParam(params.get("network")),
  };
}

function readInitialNetwork(urlNetwork: KiteNetwork | null): KiteNetwork {
  if (urlNetwork) return urlNetwork;
  if (typeof window === "undefined") return "mainnet";
  const stored = window.localStorage.getItem(NETWORK_STORAGE_KEY);
  return stored === "testnet" ? "testnet" : "mainnet";
}

function writeUrlState(state: AppUrlState) {
  const params = new URLSearchParams(window.location.search);
  params.set("leaderboard", state.tab);
  if (state.token) {
    params.set("token", state.token);
  } else {
    params.delete("token");
  }
  if (state.network) {
    params.set("network", state.network);
  } else {
    params.delete("network");
  }
  const next = `${window.location.pathname}?${params.toString()}`;
  if (`${window.location.pathname}${window.location.search}` !== next) {
    window.history.pushState({}, "", next);
  }
}

function findDefaultToken(tokens: BlockscoutTokenInfo[]): string | null {
  if (tokens.length === 0) return null;
  const usdc = tokens.find((t) => t.symbol.toUpperCase().includes("USDC"));
  if (usdc) return usdc.address_hash;
  return tokens[0].address_hash;
}

function describeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

export default function App() {
  const initialUrl = useMemo(() => readUrlState(), []);
  const [network, setNetwork] = useState<KiteNetwork>(() =>
    readInitialNetwork(initialUrl.network)
  );
  const [activeTab, setActiveTab] = useState<LeaderboardTab>(initialUrl.tab);
  const [selectedToken, setSelectedToken] = useState<string | null>(initialUrl.token);

  const [stats, setStats] = useState<BlockscoutStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const [tokens, setTokens] = useState<BlockscoutTokenInfo[] | null>(null);
  const [tokensLoading, setTokensLoading] = useState(false);

  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [entriesError, setEntriesError] = useState<string | null>(null);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Track the latest fetch generation so background refreshes don't clobber newer requests.
  const entriesGen = useRef(0);

  // Persist network selection
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(NETWORK_STORAGE_KEY, network);
    }
  }, [network]);

  // Sync URL whenever tab/token/network change
  useEffect(() => {
    writeUrlState({
      tab: activeTab,
      token: activeTab === "token" ? selectedToken : null,
      network,
    });
  }, [activeTab, selectedToken, network]);

  // Browser back/forward
  useEffect(() => {
    const onPop = () => {
      const u = readUrlState();
      setActiveTab(u.tab);
      setSelectedToken(u.token);
      if (u.network) setNetwork(u.network);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Fetch network stats (independent of tab)
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await cached(`stats:${network}`, CACHE_TTL_MS, () => getStats(network));
      setStats(data);
      setStatsError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setStatsError(describeError(err));
    } finally {
      setStatsLoading(false);
    }
  }, [network]);

  // Fetch token list (independent of tab — but only needed for token picker UI)
  const fetchTokens = useCallback(async () => {
    setTokensLoading(true);
    try {
      const data = await cached(`tokens:${network}`, CACHE_TTL_MS, () => getTokenList(network));
      setTokens(data);
      setSelectedToken((current) => {
        if (current && data.some((t) => t.address_hash.toLowerCase() === current.toLowerCase())) {
          return current;
        }
        return findDefaultToken(data);
      });
    } catch {
      setTokens([]);
    } finally {
      setTokensLoading(false);
    }
  }, [network]);

  // Fetch entries for the current tab
  const fetchEntries = useCallback(
    async (silent: boolean) => {
      const gen = ++entriesGen.current;
      if (!silent) {
        setEntriesLoading(true);
        setEntries(null);
        setEntriesError(null);
      }
      try {
        let data: LeaderboardEntry[];
        if (activeTab === "kite") {
          data = await cached(`board:kite:${network}`, CACHE_TTL_MS, () =>
            topKiteHolders(network)
          );
        } else if (activeTab === "token") {
          if (!selectedToken) {
            if (entriesGen.current === gen) {
              setEntries([]);
              setEntriesLoading(false);
            }
            return;
          }
          const tokenInfo = tokens?.find(
            (t) => t.address_hash.toLowerCase() === selectedToken.toLowerCase()
          );
          const ctx = {
            decimals: tokenInfo ? parseInt(tokenInfo.decimals, 10) || 18 : 18,
            symbol: tokenInfo?.symbol ?? "TOKEN",
          };
          // Include decimals/symbol in the cache key so a board fetched before the
          // token metadata loads (placeholder decimals=18/symbol="TOKEN") can't poison
          // the cache for the same token once the real decimals/symbol are known.
          data = await cached(
            `board:token:${network}:${selectedToken.toLowerCase()}:${ctx.decimals}:${ctx.symbol}`,
            CACHE_TTL_MS,
            () => topTokenHolders(selectedToken, ctx, network)
          );
        } else {
          data = await cached(`board:active:${network}`, CACHE_TTL_MS, () =>
            mostActiveAddresses(network)
          );
        }
        if (entriesGen.current !== gen) return; // a newer fetch superseded us
        setEntries(data);
        setEntriesError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (entriesGen.current !== gen) return;
        setEntriesError(describeError(err));
      } finally {
        if (entriesGen.current === gen) {
          setEntriesLoading(false);
        }
      }
    },
    // `tokens` is included so the token board refetches once token metadata
    // (decimals/symbol) loads, instead of staying stuck on placeholder values.
    [activeTab, network, selectedToken, tokens]
  );

  // Stats + tokens load with network
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  // Entries fetch on tab/network/selectedToken
  useEffect(() => {
    fetchEntries(false);
  }, [fetchEntries]);

  // Background auto-refresh every 60s for the visible data
  useEffect(() => {
    const id = setInterval(() => {
      fetchStats();
      fetchEntries(true);
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchStats, fetchEntries]);

  const handleToggleNetwork = () => {
    setNetwork((n) => (n === "mainnet" ? "testnet" : "mainnet"));
  };

  const showActivity = activeTab !== "token"; // token holders don't carry tx count
  const isPreview = activeTab === "active";

  const titleByTab: Record<LeaderboardTab, string> = {
    kite: "Top KITE Holders",
    token: "Top Token Holders",
    active: "Most Active Addresses",
  };

  const subtitleByTab: Record<LeaderboardTab, string | undefined> = {
    kite: "Ranked by native KITE balance",
    token: selectedToken && tokens
      ? (() => {
          const t = tokens.find((x) => x.address_hash.toLowerCase() === selectedToken.toLowerCase());
          return t ? `${t.symbol} · ${t.name}` : undefined;
        })()
      : undefined,
    active: "Top KITE holders, ranked by transaction count",
  };

  const emptyMessageByTab: Record<LeaderboardTab, string> = {
    kite: "No addresses yet on this network.",
    token: tokens && tokens.length === 0
      ? "No tokens deployed yet on this network."
      : "This token has no holders yet.",
    active: "No active addresses on this network.",
  };

  return (
    <div className="min-h-screen flex flex-col bg-kite-bg text-kite-fg">
      <SiteHeader network={network} onToggleNetwork={handleToggleNetwork} />
      <NetworkStatsBar
        stats={stats}
        lastUpdated={lastUpdated}
        isLoading={statsLoading}
        error={statsError}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-kite-fg mb-2">
            Leaderboards
          </h1>
          <p className="text-sm text-kite-fg/60 max-w-2xl">
            Live ranked lists of the top addresses on Kite{" "}
            {network === "mainnet" ? "Mainnet" : "Testnet"}. Click any row to view that
            address on KiteScan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <LeaderboardTabs activeTab={activeTab} onChange={setActiveTab} />
          {activeTab === "token" && (
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest text-kite-fg/45 font-semibold">
                Token
              </span>
              <TokenPicker
                tokens={tokens}
                selectedAddress={selectedToken}
                onSelect={setSelectedToken}
                isLoading={tokensLoading}
              />
            </div>
          )}
          {activeTab === "active" && (
            <div className="hidden sm:block">
              <PreviewBadge />
            </div>
          )}
        </div>

        <LeaderboardTable
          entries={entries}
          title={titleByTab[activeTab]}
          subtitle={subtitleByTab[activeTab]}
          isPreview={isPreview}
          isLoading={entriesLoading}
          error={entriesError}
          network={network}
          showActivity={showActivity}
          emptyMessage={emptyMessageByTab[activeTab]}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
