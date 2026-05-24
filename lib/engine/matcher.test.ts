import { describe, it, expect } from "vitest";
import { Matcher, normalize } from "./matcher";
import type { QuizItem } from "./types";

const item = (id: string, answer: string, aliases: string[] = []): QuizItem => ({
  id,
  answer,
  aliases,
  display: { flagCode: id },
  meta: { region: "Test", type: "un-member", difficulty: 1 },
});

describe("normalize", () => {
  it("strips diacritics", () => {
    expect(normalize("Côte d'Ivoire")).toBe("cote divoire");
  });
  it("lowercases and trims", () => {
    expect(normalize("  UNITED STATES  ")).toBe("united states");
  });
  it("normalizes ampersand to 'and'", () => {
    expect(normalize("Trinidad & Tobago")).toBe("trinidad and tobago");
  });
  it("removes punctuation", () => {
    expect(normalize("Saint Vincent & the Grenadines.")).toBe(
      "saint vincent and the grenadines",
    );
  });
});

describe("Matcher", () => {
  const items: QuizItem[] = [
    item("us", "United States", ["USA", "America", "United States of America"]),
    item("gb", "United Kingdom", ["UK", "Britain", "Great Britain"]),
    item("ci", "Côte d'Ivoire", ["Ivory Coast"]),
    item("ag", "Antigua and Barbuda", ["Antigua & Barbuda"]),
  ];

  it("matches canonical answer", () => {
    const m = new Matcher(items);
    const r = m.match("United States");
    expect(r.kind).toBe("hit");
    if (r.kind === "hit") expect(r.item.id).toBe("us");
  });

  it("matches case-insensitively", () => {
    const m = new Matcher(items);
    const r = m.match("united kingdom");
    expect(r.kind).toBe("hit");
  });

  it("matches aliases", () => {
    const m = new Matcher(items);
    expect(m.match("USA").kind).toBe("hit");
    expect(m.match("America").kind).toBe("hit");
    expect(m.match("Britain").kind).toBe("hit");
  });

  it("matches across diacritics", () => {
    const m = new Matcher(items);
    expect(m.match("cote divoire").kind).toBe("hit");
    expect(m.match("Côte d'Ivoire").kind).toBe("hit");
    expect(m.match("Ivory Coast").kind).toBe("hit");
  });

  it("matches across ampersand normalization", () => {
    const m = new Matcher(items);
    expect(m.match("Antigua & Barbuda").kind).toBe("hit");
    expect(m.match("Antigua and Barbuda").kind).toBe("hit");
  });

  it("misses unknown input", () => {
    const m = new Matcher(items);
    expect(m.match("Atlantis").kind).toBe("miss");
    expect(m.match("").kind).toBe("miss");
  });

  it("does not re-match a solved item", () => {
    const m = new Matcher(items);
    const r = m.match("USA");
    expect(r.kind).toBe("hit");
    if (r.kind === "hit") m.markSolved(r.item.id);
    expect(m.match("America").kind).toBe("miss");
  });

  it("resets cleanly", () => {
    const m = new Matcher(items);
    m.markSolved("us");
    expect(m.match("USA").kind).toBe("miss");
    m.reset();
    expect(m.match("USA").kind).toBe("hit");
  });
});
