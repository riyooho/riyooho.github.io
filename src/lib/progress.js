// Scroll-progress maths for the article reading indicator. No DOM.

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/** 0 at the top, 1 at the bottom, and 1 when the page is too short to scroll. */
export function readProgress(scrollTop, scrollHeight, clientHeight) {
  const scrollable = scrollHeight - clientHeight;
  return scrollable <= 0 ? 1 : clamp01(scrollTop / scrollable);
}

/** How sorted square `i` of `n` is, from 0 (scattered) to 1 (in its place). */
export const sortedAmount = (i, n, progress) => clamp01(progress * n - i);
