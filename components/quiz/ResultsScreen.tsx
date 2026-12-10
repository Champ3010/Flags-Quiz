"use client";

import { useState } from "react";
import type { QuizItem, SessionItemState } from "@/lib/engine/types";
import { Flag } from "./Flag";
import { getFlagStory } from "@/lib/data/flags-world/stories";

type Props = {
  items: QuizItem[];
  states: Record<string, SessionItemState>;
  elapsedSeconds: number;
  onReset: () => void;
  onBackToSettings?: () => void;
};

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function FlagEntry({ item, variant }: { item: QuizItem; variant: "missed" | "solved" }) {
  const [open, setOpen] = useState(false);
  const story = getFlagStory(item.id);
  const nameColor = variant === "missed" ? "text-fg" : "text-fg-muted";

  return (
    <li className="flex flex-col rounded-md border border-border bg-bg-elevated">
      <button
        type="button"
        onClick={() => story && setOpen((o) => !o)}
        disabled={!story}
        className={`flex w-full items-center gap-2 p-2 text-left ${
          story ? "hover:bg-bg/40 focus-ring rounded-md" : "cursor-default"
        }`}
        aria-expanded={story ? open : undefined}
      >
        <span className="block h-8 w-12 flex-shrink-0 overflow-hidden rounded-sm border border-border">
          <Flag code={item.display.flagCode ?? item.id} title={item.answer} />
        </span>
        <span className={`flex-1 truncate text-sm ${nameColor}`}>{item.answer}</span>
        {story && (
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
            {open ? "–" : "info"}
          </span>
        )}
      </button>
      {story && open && (
        <div className="border-t border-border px-3 py-3 text-sm leading-relaxed text-fg-muted">
          <p>{story}</p>
        </div>
      )}
    </li>
  );
}

export function ResultsScreen({
  items,
  states,
  elapsedSeconds,
  onReset,
  onBackToSettings,
}: Props) {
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
          <div className="flex flex-wrap gap-2">
            {onBackToSettings && (
              <button
                onClick={onBackToSettings}
                className="rounded-md border border-border-strong bg-bg px-4 py-2 text-sm font-medium text-fg-muted hover:text-fg hover:bg-bg-elevated focus-ring"
              >
                Change settings
              </button>
            )}
            <button
              onClick={onReset}
              className="rounded-md border border-accent bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:brightness-110 focus-ring"
            >
              Play again
            </button>
          </div>
        </div>
      </div>

      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs uppercase tracking-widest text-danger">
            Missed · {missed.length}
          </h2>
          <p className="mb-3 text-xs text-fg-subtle">
            Click any flag with <span className="text-accent">info</span> to learn its story.
          </p>
          <ul
            className="grid gap-2"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}
          >
            {missed.map((it) => (
              <FlagEntry key={it.id} item={it} variant="missed" />
            ))}
          </ul>
        </section>
      )}

      {solved.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs uppercase tracking-widest text-success">
            Solved · {solved.length}
          </h2>
          <ul
            className="grid gap-2"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}
          >
            {solved.map((it) => (
              <FlagEntry key={it.id} item={it} variant="solved" />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
