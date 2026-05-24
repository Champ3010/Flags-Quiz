import Link from "next/link";
import { QUIZZES } from "@/lib/data/quizzes";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-20">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-mono text-xs uppercase tracking-[0.3em] text-fg-subtle">
            flagdex
          </h1>
          <p className="mt-4 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
            How many flags do you know?
          </p>
          <p className="mt-4 max-w-xl text-fg-muted">
            A modern flag quiz inspired by Sporcle, with cleaner UI, more flags,
            and a study mode. Type the country, watch the grid fill in. Dark mode
            by default — because that&apos;s how it should be.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section>
        <h2 className="mb-4 font-mono text-xs uppercase tracking-widest text-fg-subtle">
          quizzes
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {QUIZZES.map((q) => (
            <li key={q.slug}>
              <Link
                href={`/quiz/${q.slug}`}
                className="group flex flex-col gap-2 rounded-lg border border-border bg-bg-elevated p-5 transition-colors hover:border-border-strong focus-ring"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-medium text-fg">{q.title}</h3>
                  <span className="font-mono text-xs text-fg-subtle">
                    {q.items.length} items
                  </span>
                </div>
                <p className="text-sm text-fg-muted">{q.description}</p>
                <span className="mt-2 inline-flex items-center font-mono text-xs uppercase tracking-widest text-accent">
                  play →
                </span>
              </Link>
            </li>
          ))}
          <li>
            <div className="flex h-full flex-col justify-center gap-2 rounded-lg border border-dashed border-border bg-bg-elevated/40 p-5 text-sm text-fg-subtle">
              <span className="font-mono text-xs uppercase tracking-widest">
                coming soon
              </span>
              <span>
                Countries of the World · World Capitals · US States · Flag Stories
              </span>
            </div>
          </li>
        </ul>
      </section>

      <footer className="mt-8 border-t border-border pt-6 font-mono text-xs text-fg-subtle">
        Built with Next.js · Run locally with{" "}
        <code className="rounded bg-bg-elevated px-1.5 py-0.5 text-fg-muted">
          npm run dev
        </code>
      </footer>
    </main>
  );
}
