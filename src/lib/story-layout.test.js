import test from 'node:test';
import assert from 'node:assert/strict';
import { createStory } from './story-data.js';
import { layoutFor } from './story-layout.js';

const story = createStory();
// the story canvas on a small laptop, a large monitor, and a narrow window
const SIZES = [
  [700, 200],
  [1400, 300],
  [560, 180],
];

for (const [W, H] of SIZES) {
  for (const [step, pct] of [[0, 50], [1, 50], [2, 50], [3, 0], [3, 50], [3, 100], [4, 50]]) {
    test(`every visible square stays inside a ${W}x${H} canvas (step ${step + 1}, ${pct}% fixed)`, () => {
      const marks = layoutFor(step, story, W, H, pct);
      assert.equal(marks.length, story.orders.length);
      for (const [i, [x, y, s]] of marks.entries()) {
        if (s < 0.3) continue; // hidden squares sit off-canvas on purpose
        assert.ok(x >= -0.5 && y >= -0.5 && x + s <= W + 0.5 && y + s <= H + 0.5, `order ${i + 1}: ${x}, ${y}, ${s}`);
      }
    });
  }
}
