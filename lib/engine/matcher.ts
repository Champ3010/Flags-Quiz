import type { QuizItem, MatchResult } from "./types";

export function normalize(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[.''`'`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type Indexed = {
  item: QuizItem;
  normalizedAnswers: string[];
};

export class Matcher {
  private readonly indexed: Indexed[];
  private readonly unsolved: Set<string>;
  private readonly byNormalized: Map<string, QuizItem>;

  constructor(items: QuizItem[]) {
    this.indexed = items.map((item) => ({
      item,
      normalizedAnswers: [item.answer, ...item.aliases].map(normalize),
    }));
    this.unsolved = new Set(items.map((i) => i.id));
    this.byNormalized = new Map();
    for (const { item, normalizedAnswers } of this.indexed) {
      for (const n of normalizedAnswers) {
        if (!this.byNormalized.has(n)) this.byNormalized.set(n, item);
      }
    }
  }

  match(rawInput: string): MatchResult {
    const input = normalize(rawInput);
    if (!input) return { kind: "miss" };
    const direct = this.byNormalized.get(input);
    if (direct && this.unsolved.has(direct.id)) {
      return { kind: "hit", item: direct };
    }
    return { kind: "miss" };
  }

  markSolved(id: string): void {
    this.unsolved.delete(id);
  }

  reset(): void {
    this.unsolved.clear();
    for (const { item } of this.indexed) this.unsolved.add(item.id);
  }

  isSolved(id: string): boolean {
    return !this.unsolved.has(id);
  }
}
