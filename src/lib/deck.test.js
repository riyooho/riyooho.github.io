import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapIndex, indexFromHash, hashFor, keyAction, announcement, metaLine } from './deck.js';

test('wrapIndex wraps both ways', () => {
  assert.equal(wrapIndex(5, 5), 0);
  assert.equal(wrapIndex(-1, 5), 4);
  assert.equal(wrapIndex(2, 5), 2);
});

test('indexFromHash reads #N as a 0-based slide', () => {
  assert.equal(indexFromHash('#3', 5), 2);
  assert.equal(indexFromHash('#5', 5), 4);
});

test('indexFromHash falls back to slide 1 for anything invalid', () => {
  for (const hash of ['', '#', '#0', '#9', '#abc', '#-1', '#2.5', '#3x']) {
    assert.equal(indexFromHash(hash, 5), 0, hash);
  }
  assert.equal(indexFromHash('#3', 2), 0, 'slide 3 does not exist in a 2-slide deck');
  assert.equal(indexFromHash('#1', 0), 0, 'empty deck');
});

test('hashFor is 1-based', () => {
  assert.equal(hashFor(0), '#1');
  assert.equal(hashFor(4), '#5');
});

test('keyAction maps arrows, Home, End and Escape', () => {
  assert.deepEqual(keyAction('ArrowRight', 5), { type: 'step', by: 1 });
  assert.deepEqual(keyAction('ArrowLeft', 5), { type: 'step', by: -1 });
  assert.deepEqual(keyAction('Home', 5), { type: 'goto', index: 0 });
  assert.deepEqual(keyAction('End', 5), { type: 'goto', index: 4 });
  assert.deepEqual(keyAction('Escape', 5), { type: 'overview' });
  assert.equal(keyAction('a', 5), null);
});

test('keyAction digits go to a slide only when it exists', () => {
  assert.deepEqual(keyAction('4', 5), { type: 'goto', index: 3 });
  assert.equal(keyAction('4', 2), null);
  assert.equal(keyAction('0', 5), null);
});

test('announcement names the slide and its first note', () => {
  const slide = { title: 'Finding', notes: [{ label: 'Context', text: 'How the data was cleaned.' }] };
  assert.equal(announcement(slide, 2, 5), 'Slide 3 of 5: Finding. Context: How the data was cleaned.');
  assert.equal(announcement({ title: 'Finding', notes: [] }, 2, 5), 'Slide 3 of 5: Finding');
});

test('metaLine joins the parts that exist', () => {
  assert.equal(
    metaLine({ year: 2025, role: 'analyst', anonymized: true }),
    '2025 · my role: analyst · client details anonymized'
  );
  assert.equal(metaLine({ role: 'analyst' }), 'my role: analyst');
  assert.equal(metaLine({}), '');
});
