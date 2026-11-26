import test from 'node:test';
import assert from 'node:assert/strict';
import { readProgress, sortedAmount } from './progress.js';

test('readProgress goes from 0 at the top to 1 at the bottom', () => {
  assert.equal(readProgress(0, 2000, 800), 0);
  assert.equal(readProgress(600, 2000, 800), 0.5);
  assert.equal(readProgress(1200, 2000, 800), 1);
});

test('readProgress is clamped for overscroll', () => {
  assert.equal(readProgress(1500, 2000, 800), 1);
  assert.equal(readProgress(-40, 2000, 800), 0);
});

test('readProgress is 1 when nothing can scroll', () => {
  assert.equal(readProgress(0, 500, 800), 1);
  assert.equal(readProgress(0, 800, 800), 1);
});

test('sortedAmount: square i is sorted once progress passes i/n', () => {
  assert.equal(sortedAmount(0, 24, 0), 0);
  assert.equal(sortedAmount(0, 24, 1 / 24), 1);
  assert.equal(sortedAmount(23, 24, 1), 1);
  assert.equal(sortedAmount(11, 24, 0.5), 1);
  assert.equal(sortedAmount(12, 24, 0.5), 0);
});

test('sortedAmount never goes down as progress grows', () => {
  for (let i = 0; i < 24; i++) {
    assert.ok(sortedAmount(i, 24, 0.4) <= sortedAmount(i, 24, 0.6), `square ${i}`);
  }
});
