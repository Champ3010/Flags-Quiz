"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Quiz, PlayMode, SessionState, ItemStatus } from "./types";
import { Matcher } from "./matcher";
import { applyFilter, orderItems } from "./ordering";
import { randomSeed } from "./shuffle";

export type PlayStatus = "idle" | "running" | "paused" | "finished";

export type UsePlaySessionResult = {
  status: PlayStatus;
  state: SessionState;
  orderedItems: ReturnType<typeof applyFilter>;
  elapsedSeconds: number;
  remainingSeconds: number | null;
  submitGuess: (raw: string) => { kind: "hit"; itemId: string } | { kind: "miss" };
  start: () => void;
  pause: () => void;
  resume: () => void;
  giveUp: () => void;
  reset: () => void;
};

function initialState(
  quiz: Quiz,
  mode: PlayMode,
  seed: number,
): { state: SessionState; ordered: Quiz["items"] } {
  const filtered = applyFilter(quiz.items, mode);
  const ordered = orderItems(filtered, mode.order, seed);
  const items: SessionState["items"] = {};
  for (const it of ordered) items[it.id] = { itemId: it.id, status: "blank" };
  return {
    ordered,
    state: {
      quizSlug: quiz.slug,
      mode,
      order: ordered.map((i) => i.id),
      items,
      startedAt: 0,
      solvedCount: 0,
      totalCount: ordered.length,
    },
  };
}

export function usePlaySession(quiz: Quiz, mode: PlayMode): UsePlaySessionResult {
  const seedRef = useRef<number>(randomSeed());
  const [{ state, ordered }, setBundle] = useState(() =>
    initialState(quiz, mode, seedRef.current),
  );
  const [status, setStatus] = useState<PlayStatus>("idle");
  const [now, setNow] = useState<number>(() => Date.now());
  const pausedAtRef = useRef<number | null>(null);
  const pausedOffsetRef = useRef<number>(0);
  const matcherRef = useRef<Matcher>(new Matcher(state.order.map((id) => ordered.find((o) => o.id === id)!)));

  useEffect(() => {
    if (status !== "running") return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [status]);

  const elapsedSeconds = useMemo(() => {
    if (status === "idle" || state.startedAt === 0) return 0;
    const end = state.endedAt ?? (status === "paused" ? pausedAtRef.current ?? now : now);
    return Math.max(0, Math.floor((end - state.startedAt - pausedOffsetRef.current) / 1000));
  }, [status, state.startedAt, state.endedAt, now]);

  const remainingSeconds = useMemo(() => {
    if (mode.timer.kind !== "countdown") return null;
    return Math.max(0, mode.timer.seconds - elapsedSeconds);
  }, [mode.timer, elapsedSeconds]);

  useEffect(() => {
    if (
      status === "running" &&
      mode.timer.kind === "countdown" &&
      remainingSeconds === 0
    ) {
      setStatus("finished");
      setBundle((b) => ({ ...b, state: { ...b.state, endedAt: Date.now() } }));
    }
  }, [status, mode.timer, remainingSeconds]);

  const start = useCallback(() => {
    setBundle((b) => ({ ...b, state: { ...b.state, startedAt: Date.now() } }));
    setStatus("running");
  }, []);

  const pause = useCallback(() => {
    if (status !== "running") return;
    pausedAtRef.current = Date.now();
    setStatus("paused");
  }, [status]);

  const resume = useCallback(() => {
    if (status !== "paused" || pausedAtRef.current === null) return;
    pausedOffsetRef.current += Date.now() - pausedAtRef.current;
    pausedAtRef.current = null;
    setStatus("running");
  }, [status]);

  const giveUp = useCallback(() => {
    setBundle((b) => {
      const items = { ...b.state.items };
      for (const id of b.state.order) {
        if (items[id].status === "blank") {
          items[id] = { ...items[id], status: "given-up" as ItemStatus };
        }
      }
      return {
        ...b,
        state: { ...b.state, items, endedAt: Date.now() },
      };
    });
    setStatus("finished");
  }, []);

  const reset = useCallback(() => {
    seedRef.current = randomSeed();
    const fresh = initialState(quiz, mode, seedRef.current);
    matcherRef.current = new Matcher(
      fresh.state.order.map((id) => fresh.ordered.find((o) => o.id === id)!),
    );
    pausedAtRef.current = null;
    pausedOffsetRef.current = 0;
    setBundle(fresh);
    setStatus("idle");
  }, [quiz, mode]);

  const submitGuess = useCallback(
    (raw: string) => {
      if (status !== "running") return { kind: "miss" as const };
      const r = matcherRef.current.match(raw);
      if (r.kind === "miss") return { kind: "miss" as const };
      const itemId = r.item.id;
      matcherRef.current.markSolved(itemId);
      setBundle((b) => {
        const items = { ...b.state.items };
        items[itemId] = { itemId, status: "solved", solvedAt: Date.now() };
        const solvedCount = b.state.solvedCount + 1;
        const finished = solvedCount === b.state.totalCount;
        return {
          ...b,
          state: {
            ...b.state,
            items,
            solvedCount,
            endedAt: finished ? Date.now() : b.state.endedAt,
          },
        };
      });
      if (state.solvedCount + 1 === state.totalCount) {
        setStatus("finished");
      }
      return { kind: "hit" as const, itemId };
    },
    [status, state.solvedCount, state.totalCount],
  );

  return {
    status,
    state,
    orderedItems: ordered,
    elapsedSeconds,
    remainingSeconds,
    submitGuess,
    start,
    pause,
    resume,
    giveUp,
    reset,
  };
}
