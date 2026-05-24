import type { Quiz } from "@/lib/engine/types";
import { FLAG_ITEMS } from "./items";

export const FLAGS_WORLD_QUIZ: Quiz = {
  slug: "flags-world",
  title: "Flags of the World",
  description:
    "Type the name of every country and inhabited territory by its flag. UN members, observers, and major dependencies.",
  itemKind: "flag",
  answerKind: "text",
  items: FLAG_ITEMS,
  defaultMode: {
    order: "random",
    timer: { kind: "countdown", seconds: 20 * 60 },
    hints: "none",
  },
};
