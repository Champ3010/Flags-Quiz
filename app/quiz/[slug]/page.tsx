import { notFound } from "next/navigation";
import { QUIZZES, getQuiz } from "@/lib/data/quizzes";
import { QuizEngine } from "@/components/quiz/QuizEngine";

export function generateStaticParams() {
  return QUIZZES.map((q) => ({ slug: q.slug }));
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const quiz = getQuiz(slug);
  if (!quiz) notFound();
  return <QuizEngine quiz={quiz} />;
}
