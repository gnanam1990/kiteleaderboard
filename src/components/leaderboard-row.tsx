import { FileCode2, ExternalLink } from "lucide-react";
import type { LeaderboardEntry } from "../lib/leaderboards";
import { explorerAddressUrl, type KiteNetwork } from "../lib/kite-chain";
import { AddressDisplay } from "./address-display";
import { RankBadge } from "./rank-badge";
import { formatInt } from "../lib/format";

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  network: KiteNetwork;
  showActivity: boolean;
}

export function LeaderboardRow({ entry, network, showActivity }: LeaderboardRowProps) {
  const profileUrl = explorerAddressUrl(entry.address, network);

  return (
    <>
      {/* Desktop row */}
      <a
        href={profileUrl}
        target="_blank"
        rel="noreferrer"
        referrerPolicy="no-referrer"
        className="hidden md:grid grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-4 px-4 py-3 border-b border-kite-border/60 hover:bg-kite-muted/60 transition-colors duration-150 group"
        title={`View ${entry.address} on KiteScan`}
      >
        <div className="flex items-center justify-center">
          <RankBadge rank={entry.rank} />
        </div>

        <div className="flex items-center gap-3 min-w-0">
          {entry.display_name ? (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-kite-fg truncate flex items-center gap-1.5">
                {entry.display_name}
                {entry.is_contract && (
                  <FileCode2 className="w-3 h-3 text-kite-fg/40 flex-shrink-0" aria-label="Contract" />
                )}
                <ExternalLink className="w-3 h-3 text-kite-fg/30 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </span>
              <AddressDisplay address={entry.address} className="text-xs" />
            </div>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <AddressDisplay address={entry.address} />
              {entry.is_contract && (
                <FileCode2 className="w-3.5 h-3.5 text-kite-fg/40" aria-label="Contract" />
              )}
              <ExternalLink className="w-3 h-3 text-kite-fg/30 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
            </div>
          )}
        </div>

        <div className="text-right font-mono text-sm text-kite-fg tabular-nums">
          {entry.balance_formatted}{" "}
          <span className="text-kite-fg/50 text-xs">{entry.symbol}</span>
        </div>

        <div className="text-right font-mono text-sm text-kite-fg/70 tabular-nums">
          {showActivity && entry.transactions_count > 0
            ? formatInt(entry.transactions_count)
            : "—"}
        </div>
      </a>

      {/* Mobile card */}
      <a
        href={profileUrl}
        target="_blank"
        rel="noreferrer"
        referrerPolicy="no-referrer"
        className="md:hidden flex items-center gap-3 px-3 py-3 border-b border-kite-border/60 hover:bg-kite-muted/60 transition-colors duration-150"
      >
        <RankBadge rank={entry.rank} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            {entry.display_name && (
              <span className="text-sm font-medium text-kite-fg truncate">
                {entry.display_name}
              </span>
            )}
            {entry.is_contract && (
              <FileCode2 className="w-3 h-3 text-kite-fg/40 flex-shrink-0" />
            )}
          </div>
          <AddressDisplay address={entry.address} className="text-xs" />
          {showActivity && entry.transactions_count > 0 && (
            <div className="text-xs text-kite-fg/50 font-mono mt-0.5">
              {formatInt(entry.transactions_count)} txs
            </div>
          )}
        </div>
        <div className="text-right font-mono text-sm font-medium text-kite-fg tabular-nums whitespace-nowrap">
          <div>{entry.balance_formatted}</div>
          <div className="text-[10px] text-kite-fg/50 uppercase tracking-wider">{entry.symbol}</div>
        </div>
      </a>
    </>
  );
}
