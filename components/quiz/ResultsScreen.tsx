"use client";

import type { QuizItem, SessionItemState } from "@/lib/engine/types";
import { Flag } from "./Flag";

type Props = {
  items: QuizItem[];
  states: Record<string, SessionItemState>;
  elapsedSeconds: number;
  onReset: () => void;
};

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ResultsScreen({ items, states, elapsedSeconds, onReset }: Props) {
  const solved = items.filter((i) => states[i.id]?.status === "solved");
  const missed = items.filter((i) => states[i.id]?.status !== "solved");
  const pct = items.length === 0 ? 0 : Math.floor((solved.length / items.length) * 100);

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-border bg-bg-elevated p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-fg-subtle">Quiz complete</div>
            <div className="mt-2 font-mono text-5xl tabular-nums text-fg">
              {solved.length}
              <span className="text-fg-subtle"> / {items.length}</span>
            </div>
            <div className="mt-1 text-sm text-fg-muted">{pct}% in {fmt(elapsedSeconds)}</div>
          </div>
          <button
            onClick={onReset}
            className="rounded-md border border-border-strong bg-bg px-4 py-2 text-sm font-medium text-fg hover:bg-bg-elevated focus-ring"
          >
            Play again
          </button>
        </div>
      </div>

      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs uppercase tracking-widest text-danger">
            Missed · {missed.length}
          </h2>
          <ul className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
            {missed.map((it) => (
              <li
                key={it.id}
                className="flex items-center gap-2 rounded-md border border-border bg-bg-elevated p-2"
              >
                <span className="block h-8 w-12 flex-shrink-0 overflow-hidden rounded-sm border border-border">
                  <Flag code={it.display.flagCode ?? it.id} title={it.answer} />
                </span>
                <span className="truncate text-sm text-fg">{it.answer}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {solved.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs uppercase tracking-widest text-success">
            Solved · {solved.length}
          </h2>
          <ul className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
            {solved.map((it) => (
              <li
                key={it.id}
                className="flex items-center gap-2 rounded-md border border-border bg-bg-elevated p-2"
              >
                <span className="block h-8 w-12 flex-shrink-0 overflow-hidden rounded-sm border border-border">
                  <Flag code={it.display.flagCode ?? it.id} title={it.answer} />
                </span>
                <span className="truncate text-sm text-fg-muted">{it.answer}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
