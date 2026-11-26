// Pure logic for the project slide deck: indexes, URL hash, keys and short texts. No DOM.

/** Wraps `i` into 0..n-1 (negative values count from the end). */
export const wrapIndex = (i, n) => ((i % n) + n) % n;

/** '#3' becomes slide index 2. Anything invalid or out of range becomes 0. */
export function indexFromHash(hash, n) {
  const match = /^#(\d+)$/.exec(hash);
  if (!match) return 0;
  const number = Number(match[1]);
  return number >= 1 && number <= n ? number - 1 : 0;
}

/** Slide index 2 becomes '#3'. */
export const hashFor = (index) => `#${index + 1}`;

/**
 * What a key press means for a deck of `n` slides.
 * @returns {null | { type: 'step', by: 1 | -1 } | { type: 'goto', index: number } | { type: 'overview' }}
 */
export function keyAction(key, n) {
  if (key === 'ArrowRight') return { type: 'step', by: 1 };
  if (key === 'ArrowLeft') return { type: 'step', by: -1 };
  if (key === 'Home') return { type: 'goto', index: 0 };
  if (key === 'End') return { type: 'goto', index: n - 1 };
  if (key === 'Escape') return { type: 'overview' };
  if (/^[1-9]$/.test(key) && Number(key) <= n) return { type: 'goto', index: Number(key) - 1 };
  return null;
}

/** The sentence a screen reader hears after the visitor picks a slide. */
export function announcement(slide, index, n) {
  const head = `Slide ${index + 1} of ${n}: ${slide.title}`;
  const first = slide.notes[0];
  return first ? `${head}. ${first.label}: ${first.text}` : head;
}

/** "2025 · my role: analyst · client details anonymized", skipping missing parts. */
export function metaLine({ year, role, anonymized }) {
  return [year !== undefined && String(year), role && `my role: ${role}`, anonymized && 'client details anonymized']
    .filter(Boolean)
    .join(' · ');
}
