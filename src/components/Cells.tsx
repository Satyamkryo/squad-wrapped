export type Cell = { color: string; cls: string; delay: string };

/** Deterministic "contribution graph" cells, ported from the design. */
export function makeCells(
  count: number,
  levels: string[],
  opts: { seed?: number; cols?: number; twEvery?: number; twStart?: number; baseDelay?: number } = {},
): Cell[] {
  const { seed = 3.7, cols = 15, twEvery = 6, twStart = 0.05, baseDelay = 0.02 } = opts;
  const cells: Cell[] = [];
  for (let i = 0; i < count; i++) {
    const h = Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5453) % 1;
    const d = twStart + (i % cols) * baseDelay + Math.floor(i / cols) * (baseDelay * 1.9);
    const tw = twEvery > 0 && i % twEvery === 2;
    cells.push({
      color: levels[Math.floor(h * levels.length)],
      cls: tw ? "sw-celltw" : "sw-cell",
      delay: tw ? `${d.toFixed(2)}s, ${(1.4 + (i % 13) * 0.2).toFixed(2)}s` : `${d.toFixed(2)}s`,
    });
  }
  return cells;
}

export function Cells({ cells, className, style }: { cells: Cell[]; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={className} style={style} aria-hidden="true">
      {cells.map((c, i) => (
        <span key={i} className={c.cls} style={{ background: c.color, animationDelay: c.delay }} />
      ))}
    </div>
  );
}
