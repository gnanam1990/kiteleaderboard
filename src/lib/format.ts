export function formatInt(n: number | string | null | undefined): string {
  if (n === null || n === undefined) return "—";
  const num = typeof n === "string" ? parseInt(n, 10) : n;
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString("en-US");
}

export function formatCompact(n: number | string | null | undefined): string {
  if (n === null || n === undefined) return "—";
  const num = typeof n === "string" ? parseInt(n, 10) : n;
  if (!Number.isFinite(num)) return "—";
  if (num < 1_000) return num.toLocaleString("en-US");
  return num.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
}

export function formatGwei(weiPerGas: number | null | undefined): string {
  if (weiPerGas === null || weiPerGas === undefined || !Number.isFinite(weiPerGas)) return "—";
  // Blockscout's gas_prices object reports values in gwei already (e.g. { slow: 0.5, average: 1.0, fast: 2.0 }).
  // Treat the number as gwei directly.
  return `${weiPerGas.toFixed(weiPerGas < 1 ? 3 : 2)} gwei`;
}

export function relativeTime(date: Date | null): string {
  if (!date) return "—";
  const diffMs = Date.now() - date.getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

export function shortAddress(address: string, lead = 6, trail = 4): string {
  if (!address) return "";
  if (address.length <= lead + trail) return address;
  return `${address.substring(0, lead)}...${address.substring(address.length - trail)}`;
}
