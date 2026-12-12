export type FlagFacts = {
  /** Capital or seat of government. */
  cap?: string;
  /** Year the current design was adopted. */
  yr?: string;
  /** Status line for anything that isn't simply a UN member. */
  st?: string;
  /** Colour name (lowercase, matched to a swatch) -> what it is said to stand for. */
  col: Record<string, string>;
  /** Symbol -> meaning. */
  sym?: Record<string, string>;
  note?: string;
};
