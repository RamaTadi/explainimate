/**
 * Motion tokens for JavaScript-driven animation (Motion library).
 * Mirrors the CSS custom properties in src/styles/tokens.css — keep them in sync.
 */
export const ease = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  emphasis: [0.16, 1, 0.3, 1] as const,
};

/** Durations in seconds (Motion uses seconds). */
export const dur = {
  fast: 0.16,
  md: 0.42,
  slow: 0.8,
  insight: 1.4,
};

/** Default transition used by every lesson primitive (scaled by player speed). */
export const baseTransition = { duration: dur.slow, ease: ease.out };
