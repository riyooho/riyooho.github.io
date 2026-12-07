// Where each simulated order is drawn in each scene of "How I work". Pure maths, no DOM.
// Every layout returns [x, y, size, colour] per order, indexed by order id - 1.

export const BLUE = '#2E4BD8';
export const ORANGE = '#D8420B';
export const SOFT = '#C3CDE6'; // orders that are hidden off-canvas in a scene
export const AXIS = 24; // px kept free under the columns for the day labels

const rowCache = new WeakMap();

/** The tallest stack, in rows of four, over the baseline and the best scenario (all warehouse delays fixed). */
function tallestStack(story) {
  if (!rowCache.has(story)) {
    const rows = (daysOf) => {
      const per = {};
      story.orders.forEach((o) => (per[daysOf(o)] = (per[daysOf(o)] ?? 0) + 1));
      return Math.max(...Object.values(per).map((n) => Math.ceil(n / 4)));
    };
    rowCache.set(story, Math.max(rows((o) => o.d), rows((o) => story.days(o, 100))));
  }
  return rowCache.get(story);
}

/** Orders stacked in columns by days; the four-wide stacks are sorted on time first, late last. */
export function histogram(story, W, H, daysOf) {
  const { orders } = story;
  const counts = {};
  const bw = W / 9;
  // sized for the tallest stack of any scene, so no scenario can push squares past the top
  const u = Math.min((bw - 8) / 4, (H - AXIS - 14) / tallestStack(story));
  const out = [];
  [...orders]
    .sort((a, b) => (daysOf(a) > 4) - (daysOf(b) > 4) || a.id - b.id)
    .forEach((o) => {
      const d = daysOf(o);
      const n = (counts[d] = (counts[d] ?? -1) + 1);
      out[o.id - 1] = [
        (d - 1) * bw + (bw - u * 4) / 2 + (n % 4) * u,
        H - AXIS - (Math.floor(n / 4) + 1) * u,
        u - 1.2,
        daysOf(o) > 4 ? ORANGE : BLUE,
      ];
    });
  return { out, counts, bw, u };
}

/** Late orders in one row per stage (supplier, warehouse, courier, customer). */
export function stageRows({ orders, warehouse }, W, H) {
  const labelW = 96;
  const rowH = (H - 20) / 4;
  const u = Math.min((W - labelW - 50) / Math.ceil(warehouse.length / 4), rowH * 0.2);
  const seen = [0, 0, 0, 0];
  const out = [];
  orders.forEach((o) => {
    if (!o.late) return (out[o.id - 1] = [o.a * W, H, 0, SOFT]);
    const n = seen[o.site]++;
    out[o.id - 1] = [labelW + Math.floor(n / 4) * u, 4 + o.site * rowH + (n % 4) * u, u - 1.2, ORANGE];
  });
  return { out, labelW, rowH, u };
}

/** The warehouse orders as a grid, rank by rank; everything else leaves the canvas. */
export function targetGrid({ orders }, W, H) {
  const cols = 15;
  const u = Math.min((W * 0.31) / cols, (H - 30) / 5);
  return orders.map((o) =>
    o.rk === undefined ? [o.a * W, H, 0, SOFT] : [(o.rk % cols) * u, 24 + Math.floor(o.rk / cols) * u, u - 1.5, ORANGE]
  );
}

/** @param {number} step 0..4  @param {number} pct share of warehouse delays fixed, for the Improve scene */
export function layoutFor(step, story, W, H, pct) {
  const { orders } = story;
  if (step === 0) return orders.map((o) => [o.a * (W - 12), o.b * (H - 26), 6 + o.rot * 4, o.late ? ORANGE : BLUE]);
  if (step === 1) return histogram(story, W, H, (o) => o.d).out;
  if (step === 2) return stageRows(story, W, H).out;
  if (step === 3) return histogram(story, W, H, (o) => story.days(o, pct)).out;
  return targetGrid(story, W, H);
}
