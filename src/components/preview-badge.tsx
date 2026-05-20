import { Info } from "lucide-react";

export function PreviewBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded-md bg-kite-muted border border-kite-border text-kite-fg/70 cursor-help"
      title="Derived from top KITE holders by tx count — not a true global ranking. KiteScan's API doesn't expose a 'most active' endpoint."
    >
      <Info className="w-3 h-3" />
      Preview
    </span>
  );
}
