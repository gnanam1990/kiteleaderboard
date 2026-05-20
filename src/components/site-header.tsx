import { Globe } from "lucide-react";
import { KiteLogo } from "./kite-logo";
import type { KiteNetwork } from "../lib/kite-chain";

interface SiteHeaderProps {
  network: KiteNetwork;
  onToggleNetwork: () => void;
}

export function SiteHeader({ network, onToggleNetwork }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-kite-border bg-kite-bg/95 backdrop-blur-sm shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          className="flex items-center gap-2 flex-shrink-0 hover:opacity-90 transition-opacity"
        >
          <KiteLogo />
          <span className="hidden sm:inline-block h-4 w-px bg-kite-border"></span>
          <span className="hidden sm:inline-block font-sans text-xs font-bold tracking-widest text-kite-primary uppercase">
            Leaderboard
          </span>
        </a>

        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href="https://agentid-seven.vercel.app"
            target="_blank"
            rel="noreferrer"
            referrerPolicy="no-referrer"
            className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-md border border-kite-border text-kite-fg/80 hover:bg-kite-muted hover:text-kite-fg tracking-wide transition-all duration-200"
          >
            AgentID
          </a>
          <button
            onClick={onToggleNetwork}
            title={`Switch to ${network === "mainnet" ? "Testnet" : "Mainnet"}`}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border tracking-wide transition-all duration-200 ${
              network === "mainnet"
                ? "bg-kite-primary/10 text-kite-primary border-kite-primary/40"
                : "bg-kite-accent/10 text-kite-accent border-kite-accent/40"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{network === "mainnet" ? "Mainnet" : "Testnet"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
