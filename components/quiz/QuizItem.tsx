"use client";

import type { QuizItem as QuizItemT, ItemStatus } from "@/lib/engine/types";
import { Flag } from "./Flag";

type Props = {
  item: QuizItemT;
  status: ItemStatus;
  studyMode: boolean;
  showResults: boolean;
};

export function QuizItemCell({ item, status, studyMode, showResults }: Props) {
  const solved = status === "solved";
  const givenUp = status === "given-up";
  const reveal = solved || givenUp || studyMode || showResults;

  const code = item.display.flagCode ?? item.id;

  const borderClass = solved
    ? "border-success/60"
    : givenUp
      ? "border-danger/60"
      : "border-border";

  const overlayClass = solved
    ? "bg-success/5"
    : givenUp
      ? "bg-danger/5"
      : studyMode
        ? "bg-bg-elevated/60"
        : "bg-bg-elevated";

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-md border ${borderClass} ${overlayClass} transition-colors`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg">
        <Flag code={code} title={reveal ? item.answer : undefined} />
        {!reveal && (
          <div className="pointer-events-none absolute inset-0 bg-bg/0" />
        )}
      </div>
      <div className="flex min-h-[2rem] items-center justify-center px-1.5 py-1 text-center">
        {reveal ? (
          <span
            className={`truncate text-[11px] font-medium ${
              givenUp ? "text-danger" : solved ? "text-success" : "text-fg-muted"
            }`}
            title={item.answer}
          >
            {item.answer}
          </span>
        ) : (
          <span className="font-mono text-[11px] tracking-wider text-fg-subtle">
            ?
          </span>
        )}
      </div>
    </div>
  );
}
