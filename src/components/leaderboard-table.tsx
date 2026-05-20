import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import type { LeaderboardEntry } from "../lib/leaderboards";
import type { KiteNetwork } from "../lib/kite-chain";
import { LeaderboardRow } from "./leaderboard-row";
import { PreviewBadge } from "./preview-badge";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[] | null;
  title: string;
  subtitle?: string;
  isPreview?: boolean;
  isLoading?: boolean;
  error?: string | null;
  network: KiteNetwork;
  showActivity?: boolean;
  emptyMessage?: string;
  rightSlot?: ReactNode;
}

function SkeletonRow() {
  return (
    <div className="grid grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-4 px-4 py-3 border-b border-kite-border/60">
      <div className="w-8 h-8 rounded-full bg-kite-muted animate-pulse" />
      <div className="h-4 w-32 bg-kite-muted rounded animate-pulse" />
      <div className="h-4 w-24 bg-kite-muted rounded animate-pulse justify-self-end" />
      <div className="h-4 w-16 bg-kite-muted rounded animate-pulse justify-self-end" />
    </div>
  );
}

function MobileSkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-3 py-3 border-b border-kite-border/60">
      <div className="w-8 h-8 rounded-full bg-kite-muted animate-pulse" />
      <div className="flex-1">
        <div className="h-3 w-32 bg-kite-muted rounded animate-pulse mb-1" />
        <div className="h-2 w-24 bg-kite-muted rounded animate-pulse" />
      </div>
      <div className="h-4 w-20 bg-kite-muted rounded animate-pulse" />
    </div>
  );
}

export function LeaderboardTable({
  entries,
  title,
  subtitle,
  isPreview = false,
  isLoading = false,
  error = null,
  network,
  showActivity = true,
  emptyMessage = "No entries found.",
  rightSlot,
}: LeaderboardTableProps) {
  return (
    <section className="bg-kite-card border border-kite-border rounded-xl shadow-sm overflow-hidden">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-kite-border">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-kite-fg">
            {title}
          </h2>
          {isPreview && <PreviewBadge />}
          {subtitle && (
            <span className="text-xs text-kite-fg/60 font-mono">{subtitle}</span>
          )}
        </div>
        {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
      </header>

      {/* Desktop header row */}
      <div className="hidden md:grid grid-cols-[64px_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-4 px-4 py-2 border-b border-kite-border bg-kite-muted/40 text-[11px] uppercase tracking-widest text-kite-fg/50 font-semibold">
        <div className="text-center">Rank</div>
        <div>Address</div>
        <div className="text-right">Balance</div>
        <div className="text-right">{showActivity ? "Activity" : ""}</div>
      </div>

      {/* Body */}
      <div>
        {error && (
          <div className="flex items-center gap-3 px-4 py-8 text-kite-destructive">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <div className="font-medium text-sm">Failed to load leaderboard</div>
              <div className="text-xs text-kite-fg/60 font-mono mt-0.5">{error}</div>
            </div>
          </div>
        )}

        {!error && isLoading && (!entries || entries.length === 0) && (
          <>
            <div className="hidden md:block">
              {[...Array(10)].map((_, i) => <SkeletonRow key={i} />)}
            </div>
            <div className="md:hidden">
              {[...Array(10)].map((_, i) => <MobileSkeletonRow key={i} />)}
            </div>
          </>
        )}

        {!error && !isLoading && entries && entries.length === 0 && (
          <div className="px-4 py-12 text-center text-sm text-kite-fg/60">
            {emptyMessage}
          </div>
        )}

        {!error && entries && entries.length > 0 && (
          <div>
            {entries.map((entry) => (
              <LeaderboardRow
                key={`${entry.rank}-${entry.address}`}
                entry={entry}
                network={network}
                showActivity={showActivity}
              />
            ))}
          </div>
        )}
      </div>

      {!error && entries && entries.length > 0 && (
        <footer className="px-4 sm:px-6 py-3 border-t border-kite-border text-xs text-kite-fg/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            Showing top <span className="font-mono text-kite-fg/70">{entries.length}</span>
          </span>
          <span className="font-mono">
            Want more? Browse{" "}
            <a
              href="https://kitescan.ai"
              target="_blank"
              rel="noreferrer"
              referrerPolicy="no-referrer"
              className="text-kite-primary hover:text-kite-fg transition-colors"
            >
              kitescan.ai
            </a>
          </span>
        </footer>
      )}
    </section>
  );
}
