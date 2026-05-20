import { ChevronDown } from "lucide-react";
import type { BlockscoutTokenInfo } from "../lib/kitescan-api";

interface TokenPickerProps {
  tokens: BlockscoutTokenInfo[] | null;
  selectedAddress: string | null;
  onSelect: (address: string) => void;
  isLoading?: boolean;
}

export function TokenPicker({
  tokens,
  selectedAddress,
  onSelect,
  isLoading,
}: TokenPickerProps) {
  if (isLoading && !tokens) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-kite-border bg-kite-muted text-xs text-kite-fg/60">
        <span className="w-3 h-3 rounded-full bg-kite-fg/20 animate-pulse" />
        Loading tokens…
      </div>
    );
  }

  if (!tokens || tokens.length === 0) {
    return (
      <span className="text-xs text-kite-fg/60 italic">
        No tokens deployed yet on this network.
      </span>
    );
  }

  return (
    <div className="relative inline-block">
      <select
        value={selectedAddress ?? ""}
        onChange={(e) => onSelect(e.target.value)}
        className="appearance-none pl-3 pr-8 py-1.5 text-xs font-mono font-medium rounded-md border border-kite-border bg-kite-bg text-kite-fg hover:border-kite-primary/60 focus:outline-none focus:border-kite-primary focus:ring-1 focus:ring-kite-primary/40 transition-colors cursor-pointer"
        aria-label="Select token"
      >
        {tokens.map((token) => (
          <option key={token.address_hash} value={token.address_hash}>
            {token.symbol} · {token.name}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-kite-fg/50 pointer-events-none" />
    </div>
  );
}
