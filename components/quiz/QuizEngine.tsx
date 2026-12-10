"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Quiz, PlayMode } from "@/lib/engine/types";
import { usePlaySession } from "@/lib/engine/usePlaySession";
import { AnswerInput, type AnswerInputHandle } from "./AnswerInput";
import { QuizGrid } from "./QuizGrid";
import { Timer } from "./Timer";
import { ScoreBar } from "./ScoreBar";
import { ResultsScreen } from "./ResultsScreen";
import { ThemeToggle } from "../ThemeToggle";
import Link from "next/link";

type SessionProps = {
  quiz: Quiz;
  mode: PlayMode;
  onBackToSettings: () => void;
};

function QuizSession({ quiz, mode, onBackToSettings }: SessionProps) {
  const session = usePlaySession(quiz, mode);
  const inputRef = useRef<AnswerInputHandle>(null);
  const [studyMode, setStudyMode] = useState(false);

  useEffect(() => {
    if (session.status === "idle") {
      session.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (session.status === "running") inputRef.current?.focus();
  }, [session.status]);

  const isFinished = session.status === "finished";

  const headerControls = useMemo(
    () => (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setStudyMode((s) => !s)}
          disabled={isFinished}
          aria-pressed={studyMode}
          className={`rounded-md border px-2.5 py-1.5 font-mono text-xs uppercase tracking-widest focus-ring transition-colors ${
            studyMode
              ? "border-accent/60 bg-accent/10 text-accent"
              : "border-border bg-bg-elevated text-fg-muted hover:text-fg hover:border-border-strong"
          } disabled:opacity-50`}
        >
          {studyMode ? "● study" : "○ study"}
        </button>
        <button
          onClick={session.giveUp}
          disabled={isFinished}
          className="rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 font-mono text-xs uppercase tracking-widest text-fg-muted hover:text-danger hover:border-danger/60 focus-ring disabled:opacity-50"
        >
          give up
        </button>
        <button
          onClick={session.reset}
          className="rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 font-mono text-xs uppercase tracking-widest text-fg-muted hover:text-fg hover:border-border-strong focus-ring"
        >
          reset
        </button>
        <button
          onClick={onBackToSettings}
          className="rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 font-mono text-xs uppercase tracking-widest text-fg-muted hover:text-fg hover:border-border-strong focus-ring"
        >
          settings
        </button>
        <ThemeToggle />
      </div>
    ),
    [studyMode, isFinished, session.giveUp, session.reset, onBackToSettings],
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-widest text-fg-subtle hover:text-fg"
          >
            ← flagdex
          </Link>
          <span className="text-fg-subtle">/</span>
          <h1 className="font-mono text-sm uppercase tracking-widest text-fg">
            {quiz.title}
          </h1>
        </div>
        {headerControls}
      </header>

      {studyMode && !isFinished && (
        <div className="rounded-md border border-accent/60 bg-accent/10 px-4 py-2 text-xs text-accent">
          <span className="font-mono uppercase tracking-widest">study mode active</span>
          <span className="ml-2 text-fg-muted">— hover any flag to see its name. Toggle off to resume quiz.</span>
        </div>
      )}

      {!isFinished ? (
        <>
          <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-end justify-between gap-4 border-b border-border bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
            <ScoreBar solved={session.state.solvedCount} total={session.state.totalCount} />
            <div className="flex-1 min-w-[14rem] max-w-xl">
              <AnswerInput
                ref={inputRef}
                onSubmit={(raw) => {
                  const r = session.submitGuess(raw);
                  return r.kind === "hit" ? { kind: "hit", itemId: r.itemId } : { kind: "miss" };
                }}
                disabled={isFinished}
              />
            </div>
            <Timer
              remainingSeconds={session.remainingSeconds}
              elapsedSeconds={session.elapsedSeconds}
            />
          </div>

          <QuizGrid
            items={session.orderedItems}
            states={session.state.items}
            studyMode={studyMode}
            showResults={false}
          />
        </>
      ) : (
        <ResultsScreen
          items={session.orderedItems}
          states={session.state.items}
          elapsedSeconds={session.elapsedSeconds}
          onReset={session.reset}
          onBackToSettings={onBackToSettings}
        />
      )}
    </div>
  );
}

type Props = {
  quiz: Quiz;
};

export function QuizEngine({ quiz }: Props) {
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  if (mode === null) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-mono text-xs uppercase tracking-widest text-fg-subtle hover:text-fg"
            >
              ← flagdex
            </Link>
            <span className="text-fg-subtle">/</span>
            <h1 className="font-mono text-sm uppercase tracking-widest text-fg">
              {quiz.title}
            </h1>
          </div>
          <ThemeToggle />
        </header>
        <div>
          <p className="max-w-xl text-fg-muted">{quiz.description}</p>
        </div>
        <ModePickerInline
          quiz={quiz}
          onStart={(m) => {
            setMode(m);
            setSessionKey((k) => k + 1);
          }}
        />
      </div>
    );
  }

  return (
    <QuizSession
      key={sessionKey}
      quiz={quiz}
      mode={mode}
      onBackToSettings={() => setMode(null)}
    />
  );
}

// Thin indirection so ModePicker can be dynamically imported without
// client/server boundary issues.
import { ModePicker } from "./ModePicker";
function ModePickerInline(props: React.ComponentProps<typeof ModePicker>) {
  return <ModePicker {...props} />;
}
