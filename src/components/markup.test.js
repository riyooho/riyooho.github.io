import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ratio } from '../lib/contrast.js';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const css = read('../styles/dashboard.css');

/** The declarations of the first rule whose selector is exactly `selector` (plain-string search, no regex). */
const body = (selector) => {
  const start = css.indexOf(selector + '{');
  return start < 0 ? '' : css.slice(start + selector.length + 1, css.indexOf('}', start));
};

test('autoplay never announces: no visible aria-live region, one status region for user actions', () => {
  for (const file of ['StoryBox.astro', 'ProjectsBox.astro']) {
    const src = read(`./${file}`);
    assert.ok(!src.includes('aria-live'), `${file} still has aria-live`);
    assert.ok(src.includes('role="status"'), `${file} has no role="status" region`);
  }
});

test('slide indicator track is visible against white (3:1)', () => {
  const colour = body('.dots i').match(/background:(#[0-9a-f]{6})/i)?.[1];
  assert.ok(colour, 'track colour must be an explicit hex value');
  assert.ok(ratio(colour, '#FFFFFF') >= 3, `${colour} is ${ratio(colour, '#FFFFFF').toFixed(2)}`);
});

test('list numerals are readable text (4.5:1)', () => {
  const colour = body('.feed li::before').match(/color:(#[0-9a-f]{6})/i)?.[1];
  assert.ok(colour, 'numeral colour must be an explicit hex value');
  assert.ok(ratio(colour, '#FFFFFF') >= 4.5, `${colour} is ${ratio(colour, '#FFFFFF').toFixed(2)}`);
});

test('a long project description cannot push the case study line out of the slide', () => {
  assert.match(body('.sl .meta'), /-webkit-line-clamp:2/);
});

test('the detail frame links home, projects, writing and email and has no live region', () => {
  const bar = read('./PageBar.astro');
  for (const href of ['href="/"', 'href="/projects/"', 'href="/blog/"', 'href="mailto:riyonugroho@outlook.com"']) {
    assert.ok(bar.includes(href), `PageBar is missing ${href}`);
  }
  assert.ok(!bar.includes('aria-live'));
  const layout = read('../layouts/DetailLayout.astro');
  assert.ok(layout.includes('dashboard.css') && layout.includes('detail.css'));
  assert.ok(!layout.includes('global.css'), 'detail pages must not load the old Tailwind stylesheet');
});

test('the article page uses the detail frame, the article body language and no old navbar', () => {
  const page = read('../pages/blog/[slug].astro');
  assert.ok(page.includes('DetailLayout') && page.includes('PageBar'));
  assert.ok(page.includes('type="article"'), 'Head reads the prop "type", not "ogType"');
  assert.ok(page.includes('lang={lang}'));
  assert.ok(!page.includes('Navbar') && !page.includes('Footer'));
});

test('the project page uses the detail frame and the shared meta line, not the old navbar', () => {
  const page = read('../pages/projects/[slug].astro');
  assert.ok(page.includes('DetailLayout') && page.includes('PageBar'));
  assert.ok(page.includes('metaLine('));
  assert.ok(page.includes('type="article"'));
  assert.ok(!page.includes('Navbar') && !page.includes('Footer'));
});

test('the deck has a status region and no previous, next, play or pause button', () => {
  const deck = read('./DeckViewer.astro');
  assert.ok(deck.includes('role="status"'));
  assert.ok(!deck.includes('aria-live'));
  assert.ok(!/aria-label="[^"]*(next|previous|prev|play|pause)/i.test(deck));
});

test('problem and result note labels are readable text on white (4.5:1)', () => {
  const css = read('../styles/detail.css');
  for (const selector of ['.n.problem small', '.n.result small']) {
    const start = css.indexOf(selector + '{');
    assert.ok(start >= 0, `${selector} has no rule`);
    const colour = css.slice(start, css.indexOf('}', start)).match(/color:(#[0-9a-f]{6})/i)?.[1];
    assert.ok(colour, `${selector} needs an explicit hex colour`);
    assert.ok(ratio(colour, '#FFFFFF') >= 4.5, `${selector} ${colour} is ${ratio(colour, '#FFFFFF').toFixed(2)}`);
  }
});

// Review fixes: reduced motion, long headings, and the main landmark on deck pages.
const detail = read('../styles/detail.css');
const rule = (selector) => {
  const start = detail.indexOf(selector + '{');
  return start < 0 ? '' : detail.slice(start, detail.indexOf('}', start));
};

test('reduced motion switches the deck transitions off after the viewer rules, with the same specificity', () => {
  const reduce = detail.lastIndexOf('@media (prefers-reduced-motion:reduce)');
  const viewer = detail.indexOf('html.js .slide{position:absolute');
  assert.ok(reduce > viewer && viewer > 0, 'the reduce block must come after the viewer rules');
  const block = detail.slice(reduce);
  assert.ok(block.includes('html.js .slide') && block.includes('html.js .prog i'));
});

test('a very long heading word cannot widen the page', () => {
  assert.match(rule('.page'), /grid-template-columns:minmax\(0,1fr\)/);
  assert.match(rule('.article h1'), /overflow-wrap:anywhere/);
  assert.match(rule('.head h1'), /overflow-wrap:anywhere/);
});

test('deck pages have a main landmark around the deck', () => {
  const page = read('../pages/projects/[slug].astro');
  assert.match(page, /<main[^>]*>\s*<DeckViewer/);
});

test('the writing and projects lists use the detail frame, not the old navbar and footer', () => {
  for (const file of ['blog/index.astro', 'projects/index.astro']) {
    const page = read(`../pages/${file}`);
    assert.ok(page.includes('DetailLayout') && page.includes('PageBar'), `${file} is not on the detail frame`);
    assert.ok(!/Navbar|Footer|BaseLayout/.test(page), `${file} still uses the old template`);
    assert.ok(page.includes('categories.length > 1'), `${file}: the filter only makes sense with 2 or more categories`);
    assert.ok(/href=\{`\/(blog|projects)\/\$\{[a-z.]+slug\}\/`\}/.test(page), `${file}: item links end with a slash`);
  }
});

test('a filtered-out list item is really hidden', () => {
  const css = read('../styles/detail.css');
  assert.ok(css.includes('.list [hidden]{display:none}'));
});
