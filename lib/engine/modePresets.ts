import type { PlayMode, Order, ItemType, TimerSpec } from "./types";

export type ScopePreset = {
  id: string;
  label: string;
  description: string;
  types: ItemType[];
};

export const SCOPE_PRESETS: ScopePreset[] = [
  {
    id: "un",
    label: "UN Members",
    description: "The classic Sporcle scope — 193 UN member states.",
    types: ["un-member"],
  },
  {
    id: "un-plus",
    label: "UN + Observers",
    description: "193 UN members plus Palestine and Vatican City.",
    types: ["un-member", "un-observer"],
  },
  {
    id: "all",
    label: "All + Territories",
    description:
      "Everything: UN members, observers, inhabited dependencies, disputed regions, Antarctica. 242 flags.",
    types: ["un-member", "un-observer", "territory", "disputed", "other"],
  },
];

export type OrderPreset = {
  id: Order;
  label: string;
  description: string;
};

export const ORDER_PRESETS: OrderPreset[] = [
  { id: "random", label: "Random", description: "Shuffled every time." },
  { id: "alphabetical", label: "Alphabetical", description: "A → Z by canonical name." },
  { id: "by-region", label: "By Region", description: "Africa → Americas → Asia → Europe → Oceania." },
  { id: "by-difficulty", label: "By Difficulty", description: "Easiest first, obscure last." },
];

export type TimerPreset = {
  id: string;
  label: string;
  description: string;
  spec: TimerSpec;
};

export const TIMER_PRESETS: TimerPreset[] = [
  { id: "10m", label: "10 min", description: "Sporcle classic.", spec: { kind: "countdown", seconds: 10 * 60 } },
  { id: "15m", label: "15 min", description: "Steady pace.", spec: { kind: "countdown", seconds: 15 * 60 } },
  { id: "20m", label: "20 min", description: "Comfortable for 242 flags.", spec: { kind: "countdown", seconds: 20 * 60 } },
  { id: "30m", label: "30 min", description: "Thinking time.", spec: { kind: "countdown", seconds: 30 * 60 } },
  { id: "stopwatch", label: "Stopwatch", description: "No limit, just measure.", spec: { kind: "stopwatch" } },
  { id: "none", label: "Untimed", description: "Study pace.", spec: { kind: "none" } },
];

export function buildMode(opts: {
  scopeId: string;
  order: Order;
  timerId: string;
}): PlayMode {
  const scope = SCOPE_PRESETS.find((s) => s.id === opts.scopeId) ?? SCOPE_PRESETS[2];
  const timer = TIMER_PRESETS.find((t) => t.id === opts.timerId) ?? TIMER_PRESETS[2];
  return {
    order: opts.order,
    timer: timer.spec,
    hints: "none",
    filter: { types: scope.types },
  };
}

export const DEFAULT_MODE_CHOICE = {
  scopeId: "all",
  order: "random" as Order,
  timerId: "20m",
};
