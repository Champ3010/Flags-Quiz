export type ItemKind = "flag" | "name" | "outline" | "capital";
export type AnswerKind = "text";

export type ItemType =
  | "un-member"
  | "un-observer"
  | "territory"
  | "disputed"
  | "subnational"
  | "defacto"
  | "state"
  | "district"
  | "province"
  | "other";

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type QuizItem = {
  id: string;
  answer: string;
  aliases: string[];
  display: {
    flagCode?: string;
    name?: string;
  };
  meta: {
    region: string;
    subregion?: string;
    type: ItemType;
    difficulty: Difficulty;
  };
  contentRef?: string;
};

export type Order = "random" | "alphabetical" | "by-region" | "by-difficulty";
export type Hints = "none" | "first-letter" | "region" | "progressive";

export type TimerSpec =
  | { kind: "countdown"; seconds: number }
  | { kind: "stopwatch" }
  | { kind: "none" };

export type ModeFilter = {
  regions?: string[];
  types?: ItemType[];
  maxDifficulty?: Difficulty;
};

export type PlayMode = {
  order: Order;
  timer: TimerSpec;
  hints: Hints;
  filter?: ModeFilter;
};

export type Quiz = {
  slug: string;
  title: string;
  description: string;
  itemKind: ItemKind;
  answerKind: AnswerKind;
  items: QuizItem[];
  defaultMode: PlayMode;
  supportedModes?: Partial<PlayMode>[];
};

export type ItemStatus = "blank" | "solved" | "given-up";

export type SessionItemState = {
  itemId: string;
  status: ItemStatus;
  solvedAt?: number;
};

export type SessionState = {
  quizSlug: string;
  mode: PlayMode;
  order: string[];
  items: Record<string, SessionItemState>;
  startedAt: number;
  endedAt?: number;
  solvedCount: number;
  totalCount: number;
};

export type MatchResult =
  | { kind: "hit"; item: QuizItem }
  | { kind: "miss" };
