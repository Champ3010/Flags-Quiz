"use client";

import type { QuizItem, SessionItemState } from "@/lib/engine/types";
import { QuizItemCell } from "./QuizItem";

type Props = {
  items: QuizItem[];
  states: Record<string, SessionItemState>;
  studyMode: boolean;
  showResults: boolean;
};

export function QuizGrid({ items, states, studyMode, showResults }: Props) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))" }}
    >
      {items.map((item) => (
        <QuizItemCell
          key={item.id}
          item={item}
          status={states[item.id]?.status ?? "blank"}
          studyMode={studyMode}
          showResults={showResults}
        />
      ))}
    </div>
  );
}
