import { fit } from './canvas.js';
import { readProgress, sortedAmount } from '../lib/progress.js';

const COUNT = 24;
const SIZE = 8;
const GAP = 6;
const COLOUR = '#2E4BD8';

/**
 * A row of small squares that starts scattered and ends sorted as the visitor reads down the page.
 * It is decoration and follows the scroll position directly, so it needs no extra reduced-motion rule.
 * @param {HTMLCanvasElement} canvas
 */
export function initReadProgress(canvas) {
  let ctx;
  let width = 0;
  let height = 0;
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = Array.from({ length: COUNT }, () => ({ fx: rnd(), fy: rnd() }));
  let frame = 0;

  function draw() {
    frame = 0;
    const progress = readProgress(scrollY, document.documentElement.scrollHeight, innerHeight);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = COLOUR;
    spots.forEach((s, i) => {
      const amount = sortedAmount(i, COUNT, progress);
      const sortedX = i * (SIZE + GAP);
      const sortedY = (height - SIZE) / 2;
      const x = s.fx * (width - SIZE) * (1 - amount) + sortedX * amount;
      const y = s.fy * (height - SIZE) * (1 - amount) + sortedY * amount;
      ctx.fillRect(x, y, SIZE, SIZE);
    });
  }

  const queue = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  addEventListener('scroll', queue, { passive: true });
  new ResizeObserver(() => {
    [ctx, width, height] = fit(canvas);
    draw();
  }).observe(canvas);
}
