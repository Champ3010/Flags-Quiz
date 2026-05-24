"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";

type AnswerInputProps = {
  onSubmit: (raw: string) => { kind: "hit"; itemId: string } | { kind: "miss" };
  disabled?: boolean;
  placeholder?: string;
};

export type AnswerInputHandle = {
  focus: () => void;
  flash: (kind: "hit" | "miss") => void;
};

export const AnswerInput = forwardRef<AnswerInputHandle, AnswerInputProps>(
  function AnswerInput({ onSubmit, disabled, placeholder = "Type a country…" }, ref) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState("");
    const [flash, setFlash] = useState<"hit" | "miss" | null>(null);

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      flash: (k) => {
        setFlash(k);
        setTimeout(() => setFlash(null), 350);
      },
    }));

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
      const next = e.target.value;
      setValue(next);
      const r = onSubmit(next);
      if (r.kind === "hit") {
        setValue("");
        setFlash("hit");
        setTimeout(() => setFlash(null), 350);
      }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      if (e.key === "Enter" && value.trim().length > 0) {
        const r = onSubmit(value);
        if (r.kind === "miss") {
          setFlash("miss");
          setTimeout(() => setFlash(null), 350);
        }
      }
    }

    const ringColor =
      flash === "hit"
        ? "ring-success"
        : flash === "miss"
          ? "ring-danger"
          : "ring-border-strong";

    return (
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className={`w-full rounded-md border border-border bg-bg-elevated px-4 py-3 font-mono text-lg text-fg placeholder:text-fg-subtle outline-none ring-1 ${ringColor} transition-shadow focus:ring-2 focus:ring-accent disabled:opacity-50`}
      />
    );
  },
);
