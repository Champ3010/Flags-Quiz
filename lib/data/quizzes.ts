import type { Quiz } from "@/lib/engine/types";
import { FLAGS_WORLD_QUIZ } from "./flags-world";

export const QUIZZES: Quiz[] = [FLAGS_WORLD_QUIZ];

export function getQuiz(slug: string): Quiz | undefined {
  return QUIZZES.find((q) => q.slug === slug);
}
