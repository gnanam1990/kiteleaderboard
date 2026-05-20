import { useEffect, useState } from "react";
import type { BlockscoutStats } from "../lib/kitescan-api";
import { formatCompact, formatInt, formatGwei, relativeTime } from "../lib/format";

interface NetworkStatsBarProps {
  stats: BlockscoutStats | null;
  lastUpdated: Date | null;
  isLoading?: boolean;
  error?: string | null;
}

function Stat({
  label,
  value,
  isLoading,
}: {
  label: string;
  value: string;
  isLoading?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[10px] uppercase tracking-widest text-kite-fg/45 font-semibold">
        {label}
      </span>
      {isLoading ? (
        <span className="h-4 w-20 bg-kite-muted rounded animate-pulse" />
      ) : (
        <span className="text-sm font-mono font-medium text-kite-fg tabular-nums truncate">
          {value}
        </span>
      )}
    </div>
  );
}

export function NetworkStatsBar({
  stats,
  lastUpdated,
  isLoading,
  error,
}: NetworkStatsBarProps) {
  // Tick to refresh the "Updated Xs ago" string every 5s so it doesn't get stale between fetches.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 5_000);
    return () => clearInterval(id);
  }, []);

  const avgGas = stats?.gas_prices?.average ?? null;

  return (
    <div className="border-b border-kite-border bg-kite-card/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        {error && !stats ? (
          <div className="text-xs text-kite-destructive font-mono">
            Could not load network stats — {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-3 items-start">
            <Stat
              label="Addresses"
              value={formatCompact(stats?.total_addresses)}
              isLoading={isLoading && !stats}
            />
            <Stat
              label="Transactions"
              value={formatCompact(stats?.total_transactions)}
              isLoading={isLoading && !stats}
            />
            <Stat
              label="Latest Block"
              value={formatInt(stats?.total_blocks)}
              isLoading={isLoading && !stats}
            />
            <Stat
              label="Avg Gas"
              value={formatGwei(avgGas)}
              isLoading={isLoading && !stats}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase tracking-widest text-kite-fg/45 font-semibold">
                Updated
              </span>
              <span className="text-sm font-mono font-medium text-kite-fg/80 flex items-center gap-1.5">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full bg-kite-accent pulse-dot"
                  aria-hidden
                />
                {relativeTime(lastUpdated)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
