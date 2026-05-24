type ScoreBarProps = {
  solved: number;
  total: number;
};

export function ScoreBar({ solved, total }: ScoreBarProps) {
  const pct = total === 0 ? 0 : Math.floor((solved / total) * 100);
  return (
    <div className="flex flex-col items-start leading-none">
      <span className="font-mono text-3xl tabular-nums">
        <span className="text-fg">{solved}</span>
        <span className="text-fg-subtle"> / {total}</span>
      </span>
      <span className="mt-1 text-[10px] uppercase tracking-widest text-fg-subtle">
        {pct}% solved
      </span>
    </div>
  );
}
