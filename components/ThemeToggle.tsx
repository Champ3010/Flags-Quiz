"use client";

import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="rounded-md border border-border bg-bg-elevated px-2.5 py-1.5 font-mono text-xs uppercase tracking-widest text-fg-muted hover:text-fg hover:border-border-strong focus-ring"
    >
      {theme === "dark" ? "☾ dark" : "☀ light"}
    </button>
  );
}
