import type { FlagFacts } from "./types";
import { AFRICA } from "./africa";
import { AMERICAS } from "./americas";
import { ASIA } from "./asia";
import { EUROPE } from "./europe";
import { OCEANIA } from "./oceania";
import { EXTRA } from "./extra";

export type { FlagFacts };
export const FLAG_FACTS: Record<string, FlagFacts> = { ...AFRICA, ...AMERICAS, ...ASIA, ...EUROPE, ...OCEANIA, ...EXTRA };
