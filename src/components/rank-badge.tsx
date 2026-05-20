interface RankBadgeProps {
  rank: number;
}

export function RankBadge({ rank }: RankBadgeProps) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full ring-2 ring-kite-accent bg-kite-accent/10 text-kite-accent font-mono font-bold text-sm">
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full ring-2 ring-kite-primary bg-kite-primary/10 text-kite-primary font-mono font-semibold text-sm">
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full ring-1 ring-kite-fg/40 bg-kite-muted text-kite-fg font-mono font-medium text-sm">
        3
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 text-kite-fg/50 font-mono text-sm tabular-nums">
      {rank}
    </span>
  );
}
