type TimerProps = {
  remainingSeconds: number | null;
  elapsedSeconds: number;
};

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Timer({ remainingSeconds, elapsedSeconds }: TimerProps) {
  const isCountdown = remainingSeconds !== null;
  const value = isCountdown ? remainingSeconds : elapsedSeconds;
  const low = isCountdown && remainingSeconds !== null && remainingSeconds <= 30;

  return (
    <div className="flex flex-col items-end leading-none">
      <span className="font-mono text-3xl tabular-nums text-fg" style={{ color: low ? "rgb(var(--color-danger))" : undefined }}>
        {fmt(value)}
      </span>
      <span className="mt-1 text-[10px] uppercase tracking-widest text-fg-subtle">
        {isCountdown ? "remaining" : "elapsed"}
      </span>
    </div>
  );
}
