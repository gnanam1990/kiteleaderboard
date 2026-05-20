import { Coins, Wallet, Activity } from "lucide-react";

export type LeaderboardTab = "kite" | "token" | "active";

interface LeaderboardTabsProps {
  activeTab: LeaderboardTab;
  onChange: (tab: LeaderboardTab) => void;
}

const TABS: { id: LeaderboardTab; label: string; icon: typeof Wallet }[] = [
  { id: "kite", label: "Top KITE Holders", icon: Wallet },
  { id: "token", label: "Top Token Holders", icon: Coins },
  { id: "active", label: "Most Active", icon: Activity },
];

export function LeaderboardTabs({ activeTab, onChange }: LeaderboardTabsProps) {
  return (
    <nav
      className="inline-flex flex-wrap gap-1 bg-kite-card border border-kite-border rounded-xl p-1 shadow-xs"
      role="tablist"
      aria-label="Leaderboard category"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 ${
              isActive
                ? "bg-kite-primary/15 text-kite-primary border border-kite-primary/30 shadow-xs"
                : "text-kite-fg/70 hover:text-kite-fg hover:bg-kite-muted border border-transparent"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
