"use client";

import { useEffect, useState } from "react";
import type { Order, PlayMode } from "@/lib/engine/types";
import {
  SCOPE_PRESETS,
  ORDER_PRESETS,
  TIMER_PRESETS,
  buildMode,
  DEFAULT_MODE_CHOICE,
} from "@/lib/engine/modePresets";
import { applyFilter } from "@/lib/engine/ordering";
import type { Quiz } from "@/lib/engine/types";

const STORAGE_KEY = "flagdex:mode:v1";

type ModeChoice = {
  scopeId: string;
  order: Order;
  timerId: string;
};

function loadStored(): ModeChoice {
  if (typeof window === "undefined") return DEFAULT_MODE_CHOICE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MODE_CHOICE;
    const parsed = JSON.parse(raw) as Partial<ModeChoice>;
    return {
      scopeId: parsed.scopeId ?? DEFAULT_MODE_CHOICE.scopeId,
      order: (parsed.order ?? DEFAULT_MODE_CHOICE.order) as Order,
      timerId: parsed.timerId ?? DEFAULT_MODE_CHOICE.timerId,
    };
  } catch {
    return DEFAULT_MODE_CHOICE;
  }
}

type Props = {
  quiz: Quiz;
  onStart: (mode: PlayMode) => void;
};

export function ModePicker({ quiz, onStart }: Props) {
  const [choice, setChoice] = useState<ModeChoice>(DEFAULT_MODE_CHOICE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setChoice(loadStored());
    setReady(true);
  }, []);

  function update<K extends keyof ModeChoice>(k: K, v: ModeChoice[K]) {
    setChoice((c) => {
      const next = { ...c, [k]: v };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const mode = buildMode(choice);
  const count = applyFilter(quiz.items, mode).length;

  if (!ready) {
    return <div className="min-h-[20rem]" aria-busy="true" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-fg-subtle">
          scope
        </h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {SCOPE_PRESETS.map((p) => {
            const active = choice.scopeId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => update("scopeId", p.id)}
                className={`flex flex-col gap-1 rounded-md border p-3 text-left transition-colors focus-ring ${
                  active
                    ? "border-accent/60 bg-accent/10 text-fg"
                    : "border-border bg-bg-elevated text-fg-muted hover:text-fg hover:border-border-strong"
                }`}
              >
                <span className="text-sm font-medium text-fg">{p.label}</span>
                <span className="text-xs text-fg-muted">{p.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-fg-subtle">
          order
        </h2>
        <div className="grid gap-2 sm:grid-cols-4">
          {ORDER_PRESETS.map((p) => {
            const active = choice.order === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => update("order", p.id)}
                className={`flex flex-col gap-1 rounded-md border p-3 text-left transition-colors focus-ring ${
                  active
                    ? "border-accent/60 bg-accent/10 text-fg"
                    : "border-border bg-bg-elevated text-fg-muted hover:text-fg hover:border-border-strong"
                }`}
              >
                <span className="text-sm font-medium text-fg">{p.label}</span>
                <span className="text-xs text-fg-muted">{p.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-fg-subtle">
          timer
        </h2>
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {TIMER_PRESETS.map((p) => {
            const active = choice.timerId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => update("timerId", p.id)}
                className={`flex flex-col gap-1 rounded-md border p-3 text-left transition-colors focus-ring ${
                  active
                    ? "border-accent/60 bg-accent/10 text-fg"
                    : "border-border bg-bg-elevated text-fg-muted hover:text-fg hover:border-border-strong"
                }`}
              >
                <span className="text-sm font-medium text-fg">{p.label}</span>
                <span className="text-xs text-fg-muted">{p.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <div className="font-mono text-xs uppercase tracking-widest text-fg-muted">
          <span className="text-fg">{count}</span> flags · {ORDER_PRESETS.find(o => o.id === choice.order)?.label.toLowerCase()}
          {" "}· {TIMER_PRESETS.find(t => t.id === choice.timerId)?.label.toLowerCase()}
        </div>
        <button
          type="button"
          onClick={() => onStart(mode)}
          className="rounded-md border border-accent bg-accent px-6 py-2.5 font-mono text-sm font-medium uppercase tracking-widest text-accent-fg hover:brightness-110 focus-ring"
        >
          start quiz →
        </button>
      </div>
    </div>
  );
}
