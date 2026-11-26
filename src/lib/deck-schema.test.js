import test from 'node:test';
import assert from 'node:assert/strict';
// zod is a transitive dependency of Astro; the build uses Astro's own copy through deckFields(z).
import { z } from 'zod';
import { deckFields } from './deck-schema.js';

const schema = z.object(deckFields(z));
const slide = (o = {}) => ({
  image: '/decks/x/slide-1.webp',
  alt: 'Bar chart: 76% of late orders are at the warehouse.',
  title: 'Finding',
  ...o,
});
const slides = (n) => Array.from({ length: n }, () => slide());
const ok = (input) => schema.safeParse(input).success;

test('a project without a deck is valid and not anonymized by default', () => {
  const parsed = schema.parse({});
  assert.equal(parsed.anonymized, false);
  assert.equal(parsed.slides, undefined);
});

test('five slides are valid, six are not', () => {
  assert.ok(ok({ slides: slides(5) }));
  assert.ok(!ok({ slides: slides(6) }));
});

test('an empty slides array is rejected', () => {
  assert.ok(!ok({ slides: [] }));
});

test('alt is required and not empty', () => {
  const { alt, ...withoutAlt } = slide();
  assert.ok(!ok({ slides: [withoutAlt] }));
  assert.ok(!ok({ slides: [slide({ alt: '' })] }));
});

test('a slide needs a title', () => {
  assert.ok(!ok({ slides: [slide({ title: '' })] }));
});

test('notes default to none, allow three, reject four', () => {
  assert.deepEqual(schema.parse({ slides: [slide()] }).slides[0].notes, []);
  const note = { label: 'Context', text: 'Two lines of context.' };
  assert.ok(ok({ slides: [slide({ notes: [note, note, note] })] }));
  assert.ok(!ok({ slides: [slide({ notes: [note, note, note, note] })] }));
});

test('a note tone is problem or result', () => {
  const note = (tone) => ({ label: 'Context', text: 'Text.', tone });
  assert.ok(ok({ slides: [slide({ notes: [note('problem')] })] }));
  assert.ok(ok({ slides: [slide({ notes: [note('result')] })] }));
  assert.ok(!ok({ slides: [slide({ notes: [note('x')] })] }));
});

test('year must be a whole number', () => {
  assert.ok(ok({ year: 2025 }));
  assert.ok(!ok({ year: 2025.5 }));
});
