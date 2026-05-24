import type { Order, PlayMode, QuizItem } from "./types";
import { shuffle } from "./shuffle";

export function applyFilter(items: QuizItem[], mode: PlayMode): QuizItem[] {
  const f = mode.filter;
  if (!f) return items.slice();
  return items.filter((it) => {
    if (f.regions && f.regions.length > 0 && !f.regions.includes(it.meta.region))
      return false;
    if (f.types && f.types.length > 0 && !f.types.includes(it.meta.type))
      return false;
    if (f.maxDifficulty !== undefined && it.meta.difficulty > f.maxDifficulty)
      return false;
    return true;
  });
}

export function orderItems(
  items: QuizItem[],
  order: Order,
  seed?: number,
): QuizItem[] {
  switch (order) {
    case "alphabetical":
      return items.slice().sort((a, b) => a.answer.localeCompare(b.answer));
    case "by-region":
      return items.slice().sort((a, b) => {
        const r = a.meta.region.localeCompare(b.meta.region);
        if (r !== 0) return r;
        return a.answer.localeCompare(b.answer);
      });
    case "by-difficulty":
      return items.slice().sort((a, b) => {
        const d = a.meta.difficulty - b.meta.difficulty;
        if (d !== 0) return d;
        return a.answer.localeCompare(b.answer);
      });
    case "random":
    default:
      return shuffle(items, seed);
  }
}
