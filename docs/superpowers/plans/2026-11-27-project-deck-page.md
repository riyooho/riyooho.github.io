# Project Deck Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the old project and article detail pages with pages in the dashboard's look: a one-screen slide-deck case study for projects (up to 5 slides plus the owner's notes) and a framed article page with a squares reading indicator.

**Architecture:** One server-rendered DOM serves three modes. Without JavaScript or on narrow screens the slides stack (image, then notes). With JavaScript on a desktop-size screen a small script turns the same DOM into a one-screen viewer (stage, notes panel, filmstrip, overview). Everything testable without a browser (index and hash handling, key mapping, schema rules, scroll-progress maths) lives in pure `.js` modules under `src/lib/`, tested with `node --test`. Pages share a new frame (`PageBar`, `DetailLayout`, `detail.css`) built on the existing `dashboard.css`.

**Tech Stack:** Astro 4, content collections (zod), vanilla JS, plain CSS (container query units), `node --test`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-27-project-deck-page-design.md`
**Behaviour and visual reference (prototype, not production code):** `docs/superpowers/specs/assets/project-deck-mockup.html`. Port its `<style>` and slide proportions; its slides are JS-rendered placeholders, the real DOM is the contract in Task 7.
**Builds on:** `docs/superpowers/specs/2026-11-26-dashboard-redesign-design.md` (home page, already live) and its code: `src/styles/dashboard.css`, `src/layouts/HomeLayout.astro`, `src/scripts/canvas.js`, `src/lib/format.js`.

## Global Constraints

- Stack stays Astro 4, content collections, GitHub Pages deploy (`site: 'https://riyooho.github.io'`). No new dependency. The Google tag and font setup in `Head.astro` stay as they are.
- Site chrome language is English (`<html lang="en">`), plain business English, no em dashes in visible copy. Article bodies keep their own language and get a `lang` attribute (the existing article is Indonesian).
- Palette, radius and font are the home page's (`dashboard.css` custom properties). Orange = problem, blue = result.
- Project deck: at most 5 slides, 16:9, one slide image per slide; `alt` required and non-empty; at most 3 notes per slide; `tone` is `problem`, `result` or absent.
- Slide images: files under `public/decks/<slug>/`, exported as WebP at 1600 x 900, about 150 KB or less each; `<img>` has `width="1600" height="900"`; the first slide's image is eager with `fetchpriority="high"`, the others `loading="lazy"`.
- No previous, next, play or pause buttons anywhere, no autoplay. Navigation: arrow keys, `Home`, `End`, digits `1` to `5`, `Esc` for the overview, filmstrip, edge clicks (14% of the stage width, not in the tab order, `aria-hidden`).
- URL hash `#1` to `#5` mirrors the active slide; an invalid, missing or out-of-range hash means slide 1. Updating it uses `history.replaceState`, never creates history entries, and never loops with `hashchange`.
- Screen readers hear only slides the visitor chose, through one `role="status"` region. No `aria-live` attribute on visible regions.
- Desktop viewer applies at `min-width: 900px` and `min-height: 560px` with JavaScript on; otherwise the stacked layout. Verified viewports with no scroll and no overflow: 1280x720, 1366x650, 1440x860, 1920x1080. Stacked layout verified at 390 px wide with no horizontal overflow.
- `prefers-reduced-motion: reduce`: slides change without a transition.
- Contrast: text 4.5:1, large text and non-text 3:1.
- Slides, notes, numbers, clients and anonymisation claims are real or visibly labelled placeholders. Test fixtures are never committed.
- Commit messages end with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

Inputs the spec implies but the main tests do not exercise, most likely first. Each is pinned in the named task.

1. **Hash edge cases:** `#0`, `#9`, `#abc`, an empty hash and `#3` on a 2-slide deck all land on slide 1 (or the nearest valid rule), and `hashchange` after our own `replaceState` does not loop (Task 1 tests, Task 8 check).
2. **Decks shorter than 5:** with 1 or 2 slides the filmstrip, overview, wrap-around and digit keys still work; a digit above the slide count does nothing (Task 1 tests, Task 8 check with a 2-slide fixture).
3. **Slow or missing slide image:** the 16:9 box keeps its size so the layout does not jump, and the `alt` text is still available (Task 7 check with a broken image path).
4. **Resizing across the breakpoint while on slide 3** (1280 px wide to 700 px and back): no slide stays `inert` or hidden in the stacked layout, and the viewer comes back on slide 3 (Task 8 check).
5. **Article shorter than the screen, or with a very long unbroken word:** the squares row reads as fully sorted when nothing can scroll, and the text wraps without horizontal scroll (Task 3 tests, Task 5 check).

---

### Task 1: Deck logic module

**Files:**
- Create: `src/lib/deck.js`
- Test: `src/lib/deck.test.js`

**Interfaces:**
- Produces:
  - `wrapIndex(i: number, n: number): number` returns `i` wrapped into `0..n-1` (negative values wrap from the end).
  - `indexFromHash(hash: string, n: number): number` returns the 0-based slide for `'#3'` style hashes; anything invalid, below 1, above `n`, or `n < 1` returns `0`.
  - `hashFor(index: number): string` returns `'#' + (index + 1)`.
  - `keyAction(key: string, n: number): null | { type: 'step', by: 1 | -1 } | { type: 'goto', index: number } | { type: 'overview' }`: `ArrowRight` and `ArrowLeft` step; `Home` goes to 0, `End` to `n - 1`; `'1'` to `'9'` go to digit minus 1 only when the digit is at most `n`; `Escape` is overview; anything else is `null`.
  - `announcement(slide: { title: string, notes: { label: string, text: string }[] }, index: number, n: number): string` returns `Slide 3 of 5: Finding. Context: <text>` using the first note, or `Slide 3 of 5: Finding` when there are no notes.
  - `metaLine(data: { year?: number, role?: string, anonymized?: boolean }): string` joins, in order and with ` · `, `String(year)`, `my role: <role>`, `client details anonymized`, skipping missing parts; returns `''` when nothing is present.

- [ ] **Step 1: Write the failing test** `src/lib/deck.test.js` (`node:test`, `node:assert/strict`) with these assertions:
  - `wrapIndex(5, 5) === 0`, `wrapIndex(-1, 5) === 4`, `wrapIndex(2, 5) === 2`.
  - `indexFromHash('#3', 5) === 2`; `indexFromHash('', 5) === 0`; `'#0'`, `'#9'`, `'#abc'`, `'#-1'`, `'#2.5'` with `n = 5` all give `0`; `indexFromHash('#3', 2) === 0`; `indexFromHash('#1', 0) === 0`.
  - `hashFor(0) === '#1'`, `hashFor(4) === '#5'`.
  - `keyAction('ArrowRight', 5)` deep-equals `{type:'step', by:1}`; `'ArrowLeft'` gives `by: -1`; `'Home'` gives `{type:'goto', index:0}`; `'End'` with `n = 5` gives `index: 4`; `'4'` with `n = 5` gives `index: 3`; `'4'` with `n = 2` is `null`; `'0'` is `null`; `'Escape'` gives `{type:'overview'}`; `'a'` is `null`.
  - `announcement({title:'Finding', notes:[{label:'Context', text:'How the data was cleaned.'}]}, 2, 5) === 'Slide 3 of 5: Finding. Context: How the data was cleaned.'`; with `notes: []` it is `'Slide 3 of 5: Finding'`.
  - `metaLine({year:2025, role:'analyst', anonymized:true}) === '2025 · my role: analyst · client details anonymized'`; `metaLine({role:'analyst'}) === 'my role: analyst'`; `metaLine({}) === ''`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, module `./deck.js` not found.
- [ ] **Step 3: Implement** the six functions in `src/lib/deck.js` as pure functions, no DOM. Parse the hash with `/^#(\d+)$/`.
- [ ] **Step 4: Run** `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat: add deck logic module with tests`.

---

### Task 2: Deck fields in the project schema

**Files:**
- Create: `src/lib/deck-schema.js`
- Test: `src/lib/deck-schema.test.js`
- Modify: `src/content/config.ts` (projects and blog schemas), `src/content/blog/my-career-journey.md`

**Interfaces:**
- Produces: `deckFields(z: typeof import('zod').z): Record<string, ZodTypeAny>` returning the new project fields, so it can be tested with plain `zod` and used with Astro's `z`:
  - `slides`: optional array of `{ image: string, alt: string (min length 1), title: string (min length 1), notes: array (max 3) of { label: string, text: string, tone?: 'problem' | 'result' } }`, length 1 to 5, `notes` defaulting to `[]`.
  - `pdf`: optional string. `anonymized`: boolean, default `false`. `role`: optional string. `year`: optional integer.

- [ ] **Step 1: Write the failing test** `src/lib/deck-schema.test.js` using `import { z } from 'zod'` (a transitive dependency; ledger it as a shortcut) and `const schema = z.object(deckFields(z))` with helper `slide = (o = {}) => ({ image: '/decks/x/slide-1.webp', alt: 'Bar chart: 76% of late orders are at the warehouse.', title: 'Finding', ...o })`:
  - `'a project without a deck is valid'`: `schema.parse({})` has `anonymized === false` and no `slides`.
  - `'five slides are valid, six are not'`.
  - `'an empty slides array is rejected'`.
  - `'alt is required and not empty'`: missing alt and `alt: ''` both fail.
  - `'a slide needs a title'`.
  - `'notes: three are valid, four are not, tone must be problem or result'`: `tone: 'x'` fails, `'problem'` and `'result'` pass.
  - `'year must be a whole number'`: `year: 2025.5` fails.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `deckFields(z)`** in `src/lib/deck-schema.js`.
- [ ] **Step 4: Wire it.** In `src/content/config.ts` spread `...deckFields(z)` into the `projects` schema (import `deckFields` from `'../lib/deck-schema.js'`, `z` stays Astro's). Add to the `blog` schema `lang: z.string().default('en')` and add `lang: id` to the frontmatter of `src/content/blog/my-career-journey.md`.
- [ ] **Step 5: Run** `npm test` and `npm run build`. Expected: tests PASS, build succeeds.
- [ ] **Step 6: Commit** `feat: deck fields in the project schema`.

---

### Task 3: Reading progress maths

**Files:**
- Create: `src/lib/progress.js`
- Test: `src/lib/progress.test.js`

**Interfaces:**
- Produces:
  - `readProgress(scrollTop: number, scrollHeight: number, clientHeight: number): number` in `[0, 1]`: `0` at the top, `1` at the bottom, `1` when nothing can scroll (`scrollHeight <= clientHeight`), clamped for overscroll.
  - `sortedAmount(i: number, n: number, progress: number): number` in `[0, 1]`: how sorted square `i` of `n` is; `clamp(progress * n - i, 0, 1)`.

- [ ] **Step 1: Write the failing test** `src/lib/progress.test.js`:
  - `readProgress(0, 2000, 800) === 0`; `readProgress(600, 2000, 800) === 0.5`; `readProgress(1200, 2000, 800) === 1`; `readProgress(1500, 2000, 800) === 1`; `readProgress(-40, 2000, 800) === 0`; `readProgress(0, 500, 800) === 1`; `readProgress(0, 800, 800) === 1`.
  - `sortedAmount(0, 24, 0) === 0`; `sortedAmount(0, 24, 1 / 24) === 1`; `sortedAmount(23, 24, 1) === 1`; `sortedAmount(11, 24, 0.5) === 1`; `sortedAmount(12, 24, 0.5) === 0`; and for every `i`, `sortedAmount(i, 24, 0.4)` is not greater than `sortedAmount(i, 24, 0.6)`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement both functions** in `src/lib/progress.js`.
- [ ] **Step 4: Run** `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat: add reading progress maths with tests`.

---

### Task 4: Shared frame for detail pages

**Files:**
- Create: `src/components/PageBar.astro`, `src/layouts/DetailLayout.astro`, `src/styles/detail.css`
- Modify: `src/components/markup.test.js`

**Interfaces:**
- Produces:
  - `PageBar.astro` (no props): a `<nav class="bar" aria-label="Site">` with `← Back to dashboard` (`/`) on the left and `Projects` (`/projects/`), `Writing` (`/blog/`), `Contact` (`/contact/`) on the right. No footer.
  - `DetailLayout.astro`: same Props as `HomeLayout.astro` (`title`, `description`, `image`, `type`, `canonical`); renders `<Head {...Astro.props} />`, adds the class `js` to `<html>` through a tiny `<script is:inline>`, and wraps the slot in `<body>`. It imports `dashboard.css`, `detail.css` and the four `@fontsource/schibsted-grotesk` weights, never `global.css`.
  - `detail.css`: classes `.page` (padding, gap), `.bar`, `.head` (header box), `.btn`, `.btn.off`, `.read` (article prose: `h2`, `h3`, `p`, `a`, `strong`, `code`, `pre`, `blockquote`, `ul`, `ol`, `img`; `overflow-wrap: anywhere`), plus the reduced-motion rule. Deck and article-specific rules are added by Tasks 5 to 8.

- [ ] **Step 1: Write the failing test.** In `src/components/markup.test.js` add `'the detail frame links home, projects, writing and contact and has no live region'`: read `PageBar.astro` and assert it contains `href="/"`, `href="/projects/"`, `href="/blog/"`, `href="/contact/"` and no `aria-live`; read `DetailLayout.astro` and assert it contains `dashboard.css` and `detail.css` and not `global.css`.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL (files missing).
- [ ] **Step 3: Create the three files.** Port the base rules from the mockup's `<style>` (`.bar`, `.head`, `.btn`) into `detail.css`; port the prose styling from `.prose-custom` in `src/styles/global.css` to the `.read` class using the dashboard tokens.
- [ ] **Step 4: Run** `npm test` and `npm run build`. Expected: PASS, build succeeds.
- [ ] **Step 5: Commit** `feat: shared frame for detail pages`.

---

### Task 5: Article page

**Files:**
- Create: `src/scripts/read-progress.js`
- Modify: `src/pages/blog/[slug].astro`, `src/styles/detail.css`

**Interfaces:**
- Consumes: `DetailLayout`, `PageBar` (Task 4); `formatDate`, `readingLabel` from `src/lib/format.js`; `readProgress`, `sortedAmount` (Task 3); `fit`, `ease` from `src/scripts/canvas.js`; blog `lang` field (Task 2).
- Produces: `initReadProgress(canvas: HTMLCanvasElement): void` in `src/scripts/read-progress.js`: draws 24 small squares (colour `#8FA2FF`, scattered by a fixed seed, moving to a straight row as `sortedAmount` rises), redraws on scroll (passive listener) and on resize, jumps without easing under reduced motion.
- Page contract: a sticky top wrapper holds `PageBar` and `<canvas id="read" aria-hidden="true">` (height 28 px); below it one box (max width about 820 px, centred) holds the header (category tag, `formatDate(pubDate)`, `readingLabel(readingTime)`, `h1`, description as lead, tag list), `<div class="read" lang={lang}><Content /></div>` and a final link `← All writing` to `/blog/`. The page passes `type="article"` to `DetailLayout` (the old pages passed `ogType`, which `Head.astro` ignores). The author box and "Forward to Projects" nudge are removed.

- [ ] **Step 1: Implement the page and script** as above; add the sticky wrapper and article classes to `detail.css`.
- [ ] **Step 2: Run** `npm test` and `npm run build`. Expected: PASS; `dist/blog/my-career-journey/index.html` contains `lang="id"`, `May 1, 2026`, `3 min read`, `<canvas`, and no `Navbar` markup.
- [ ] **Step 3: Verify in the browser** (`npm run preview`): at the top of the article the squares are scattered, at the bottom they form one straight row; the text column does not scroll sideways at 390 px wide; temporarily replace one paragraph with a 200-character word and confirm it wraps (revert it); with the browser window made taller than the article the row is fully sorted; tab order reaches the back link and the final link with a visible ring.
- [ ] **Step 4: Commit** `feat: article page on the dashboard frame with a squares reading indicator`.

---

### Task 6: Project page without a deck

**Files:**
- Modify: `src/pages/projects/[slug].astro`, `src/styles/detail.css`

**Interfaces:**
- Consumes: `DetailLayout`, `PageBar`, `.head` and `.btn` (Task 4); `metaLine` (Task 1); the deck fields (Task 2).
- Page contract: `DetailLayout` with `type="article"`; `PageBar`; a header box (`.head`) with the category tag, `h1`, `metaLine({year, role, anonymized})`, the description and the `stack` tags; a row of metric tiles from `metrics` (value large in blue, label small); then, when the project has no `slides`, one box with `<div class="read"><Content /></div>` and the actions (`Live Demo` only when `demo` is set and not `'#'`, plus `Discuss a similar project` to `/contact/`). Task 7 adds the branch for projects that have `slides`.

- [ ] **Step 1: Create a temporary fixture (not committed):** `src/content/projects/fixture-plain.md` with `title`, `category: Supply chain`, `description`, `stack`, `metrics` (two items), `year: 2025`, `role: analyst`, and a short markdown body, all clearly placeholder text.
- [ ] **Step 2: Implement the page** on the frame; add the metric-tile and tag classes to `detail.css`.
- [ ] **Step 3: Run** `npm run build`. Expected: succeeds; `dist/projects/fixture-plain/index.html` contains the title, `2025 · my role: analyst`, both metric values and the contact link, and no old navbar.
- [ ] **Step 4: Verify in the browser** at 1280x720 and 390 px wide: no horizontal overflow, readable contrast, keyboard focus ring on every link.
- [ ] **Step 5: Commit** `feat: project page on the dashboard frame` (the fixture stays untracked; `git status` must not list it as staged).

---

### Task 7: Deck markup and stacked layout

**Files:**
- Create: `src/components/DeckViewer.astro`
- Modify: `src/pages/projects/[slug].astro`, `src/styles/detail.css`, `src/components/markup.test.js`

**Interfaces:**
- Consumes: the project's `slides` and `pdf` fields (Task 2) and the page frame from Task 4.
- Produces the **DOM contract** Task 8 relies on (class and id names are part of the contract):
  - Header actions rendered by the page inside `.head`: `<button id="deck-overview" type="button" class="btn js-only">Overview <small>Esc</small></button>`, `<button id="deck-copy" type="button" class="btn js-only">Copy link to this slide</button>`, then either `<a class="btn" href={pdf} download>PDF</a>` or `<span class="btn off" aria-disabled="true" title="PDF not available yet">PDF coming soon</span>`. `.js-only` is hidden unless `html.js`.
  - `DeckViewer.astro` props `{ slides: Slide[] }` renders `<section class="deck" id="deck" aria-label="Project deck" aria-roledescription="slide deck">` containing:
    - `<div class="slides">` with one `<article class="slide" id="slide-N" data-index="N-1" aria-roledescription="slide" aria-label="N of M: <title>">` per slide, each holding `<div class="stagebox box"><figure class="stage"><img src alt width="1600" height="900"> <button class="zone l" type="button" tabindex="-1" aria-hidden="true"></button> <button class="zone r" ...></figure></div>` and `<aside class="notes box" aria-label="Notes for slide N"><h2><i aria-hidden="true"></i>My notes</h2>` followed by `<div class="n problem|result|">` blocks each with `<small>label</small><p>text</p>`.
    - `<div class="prog js-only" aria-hidden="true"><i></i></div>`
    - `<div class="film js-only">` with one `<button type="button" data-i="N-1" aria-label="Slide N: <title>"><em>N</em><span>title</span></button>` per slide,
    - `<div class="ov js-only" id="deck-ov" hidden>` with one `<button type="button" data-i><div class="t">N</div><b>title</b></button>` per slide,
    - `<div class="sr" role="status" id="deck-say"></div>`.
  - Default (stacked) CSS: `.slides` is a normal block, each `.slide` a one-column grid (image box, then notes box), `.stage` keeps `aspect-ratio: 16 / 9` with a `--line` background so a missing image does not collapse it, zones are `display: none`, `.js-only` is hidden.

- [ ] **Step 1: Write the failing test.** In `src/components/markup.test.js` add `'the deck has no live region and no previous, next, play or pause button'`: read `DeckViewer.astro`; assert it contains `role="status"`, does not contain `aria-live`, and `/aria-label="[^"]*(next|previous|prev|play|pause)/i` does not match.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL (file missing).
- [ ] **Step 3: Implement the component and the page branch.** In `[slug].astro`, when `slides` has items render the header box with the three actions and then `<DeckViewer slides={slides} />` instead of the prose branch; the first image gets `fetchpriority="high"` and no `loading`, the rest `loading="lazy"`. Add the stacked-layout CSS.
- [ ] **Step 4: Create a temporary 5-slide fixture (not committed):** `src/content/projects/fixture-deck.md` plus five placeholder images `public/decks/fixture-deck/slide-1.svg` to `slide-5.svg` (16:9 SVGs with the text "Example slide N", the file extension may be `.svg` for the fixture), with `alt`, `title` and notes in clearly bracketed placeholder text; point `image` at them.
- [ ] **Step 5: Run** `npm test` and `npm run build`. Expected: PASS; `dist/projects/fixture-deck/index.html` contains five `class="slide"` articles, all five `alt` strings, `fetchpriority="high"` exactly once, `loading="lazy"` four times, `role="status"`, and no `aria-live`.
- [ ] **Step 6: Verify the stacked layout** in the browser: remove the `js` class from `<html>` (`document.documentElement.classList.remove('js')`) at 1280x720 and 390 px wide; slides stack, notes sit under each image, no horizontal overflow. Point one slide's `image` to a missing path and confirm its 16:9 box keeps its size.
- [ ] **Step 7: Commit** `feat: deck markup with stacked layout`.

---

### Task 8: Deck viewer behaviour

**Files:**
- Create: `src/scripts/deck.js`
- Modify: `src/components/DeckViewer.astro` (load the script), `src/styles/detail.css`

**Interfaces:**
- Consumes: `wrapIndex`, `indexFromHash`, `hashFor`, `keyAction`, `announcement` (Task 1); the DOM contract (Task 7); `reducedMotion` from `src/scripts/canvas.js`.
- Produces: `initDeck(root: HTMLElement): void` in `src/scripts/deck.js` that, on a screen matching `(min-width: 900px) and (min-height: 560px)`, runs the viewer and, otherwise, leaves the stacked layout untouched (listening to the media query so a resize switches modes without a reload).

Viewer behaviour to implement:
- **Layout (CSS under `html.js` and the media query):** `.page` grid rows `auto auto minmax(0, 1fr)`; `.deck` grid rows `minmax(0, 1fr) auto`; `.slides` is a positioned area; every `.slide` is absolutely stacked and is a two-column grid (stage `minmax(0, 1fr)`, notes `clamp(260px, 24vw, 340px)`); `.stage` has `aspect-ratio: 16 / 9` and `max-width: calc((100dvh - 290px) * 16 / 9)`; active slide `opacity: 1`, others `opacity: 0; visibility: hidden`; transition `opacity .35s`, `none` under reduced motion; `.zone` covers 14% of the stage on each side with `w-resize` and `e-resize` cursors; `.prog` bar shows `(active + 1) / n`; the active filmstrip button has `aria-current="true"` and a 2 px blue border; `.js-only` is shown; `.ov` is a grid over the stage area.
- **State and keys:** active index starts from `indexFromHash(location.hash, n)`; `document` `keydown` uses `keyAction(e.key, n)` and ignores events whose target is an `input` or `textarea` (use `e.target.matches?.(...)`): `step` wraps with `wrapIndex`, `goto` jumps, `overview` toggles the overview. Digits above the slide count do nothing.
- **Hash:** show a slide, then `history.replaceState(null, '', hashFor(index))`; `hashchange` shows `indexFromHash(location.hash, n)` without writing the hash again when it already matches.
- **Pointer:** filmstrip and overview buttons go to `data-i`; zones step by -1 and +1; choosing an overview item closes it.
- **Overview:** `#deck-overview` and `Esc` toggle `#deck-ov` (`hidden`); on open focus moves to its first button, on close focus returns to `#deck-overview`.
- **Copy link:** `#deck-copy` copies `location.href` without the hash plus `hashFor(index)`; on success the button text becomes `Link copied` for 1.8 s, on failure it shows the address as text for 1.8 s.
- **Accessibility:** inactive slides get `inert`; `#deck-say` receives `announcement(...)` only for visitor-chosen changes (keys, filmstrip, zones, overview, hash change by the visitor), never for the initial slide.
- **Mode switch:** when the media query stops matching, remove `inert` from all slides and hide nothing; when it matches again restore the active slide.

- [ ] **Step 1: Implement `initDeck`** and the viewer CSS, load it with a module `<script>` in `DeckViewer.astro` (`initDeck(document.getElementById('deck'))`).
- [ ] **Step 2: Run** `npm test` and `npm run build`. Expected: PASS and success.
- [ ] **Step 3: Verify layout** with `fixture-deck` at 1280x720, 1366x650, 1440x860, 1920x1080: `document.documentElement.scrollHeight - innerHeight === 0`, no `.box` has `scrollHeight > clientHeight` or `scrollWidth > clientWidth`, for each of the five slides.
- [ ] **Step 4: Verify behaviour** in the browser: keys `1` to `5`, `ArrowRight` on slide 5 gives slide 1, `ArrowLeft` on slide 1 gives slide 5, `Home`/`End`; the hash follows the slide and loading `/projects/fixture-deck/#3` opens slide 3; `#0`, `#9`, `#abc` open slide 1; changing `location.hash` by hand moves the slide and does not add history entries (`history.length` unchanged); `Esc` opens the overview with focus on its first button and closes it with focus back on the button; clicking the right edge goes to the next slide; typing in a text field does not trigger keys; `#deck-say` stays empty on load and gets `Slide 3 of 5: ...` after pressing `3`; `Tab` reaches Overview, Copy link, the filmstrip buttons and the PDF label in order with a visible ring, and never the zones.
- [ ] **Step 5: Verify short decks and modes.** Make `fixture-short` (2 slides, not committed): filmstrip shows 2 buttons, `3` does nothing, `ArrowRight` wraps 2 to 1, overview shows 2 items. With `fixture-deck` on slide 3, resize the window to 700 px wide: all slides are visible and none is `inert`; resize back: slide 3 is active again. Under the test browser's reduced motion `getComputedStyle(slide).transitionDuration` is `0s`; check the stylesheet text still contains `transition: opacity` for the normal case.
- [ ] **Step 6: Commit** `feat: slide deck viewer with keyboard, hash and overview`.

---

### Task 9: Final verification and release

**Files:**
- Modify: none (fixtures are deleted, nothing new is committed except fixes)

**Interfaces:**
- Consumes: everything above. Produces: a green deploy of `main` once the owner agrees.

- [ ] **Step 1: Remove the fixtures:** delete `src/content/projects/fixture-*.md` and `public/decks/fixture-*`; `git status` shows a clean tree.
- [ ] **Step 2: Full check.** `npm test` passes and `npm run build` passes. Then run the spec's definition of done (section 13): items 1 to 8 with a temporary fixture re-created for the check and removed again; item 9 on `/blog/my-career-journey/`; item 10 is the CI run; item 11 no invented content; item 12 is the owner's own check in a normal browser.
- [ ] **Step 3: Check the home page still works:** `/` has no scroll at the four viewports, and the Projects box still links to `/projects/<slug>/` for a real project.
- [ ] **Step 4: Whole-branch review** with a fresh reviewer, fix Critical and Important findings with failing tests first.
- [ ] **Step 5: Ask the owner before pushing.** Pushing to `main` (or merging the PR) deploys publicly. List what is placeholder (no real project deck yet, so only the article page changes visibly) and wait for their yes. Never force-push.
- [ ] **Step 6: After the merge**, confirm the GitHub Actions run is green and open `https://riyooho.github.io/blog/my-career-journey/` on the live site.

---

## Self-Review Notes

- **Spec coverage:** content model and validation (Tasks 1, 2), navigation, hash, overview, copy link, PDF state (Task 1 logic, Tasks 7, 8 behaviour), single-screen layout and stacked fallback (Tasks 7, 8), accessibility (Tasks 7, 8, `role="status"`, `inert`, no `aria-live`), article page with squares indicator (Tasks 3, 5), shared frame (Task 4), project page without deck (Task 6), anonymisation line (`metaLine`, Task 1), definition of done (Task 9). Out of scope by the spec: list pages, `/contact/`, "Read next", image conversion, View Transitions (optional, left out to keep the plan small), tablet and phone polish beyond the stacked layout.
- **Shortcuts recorded for the ledger:** `deck-schema.test.js` imports `zod` as a transitive dependency; `DetailLayout` imports the whole `dashboard.css` (a few unused home rules) instead of extracting a base file.
- **Known gaps:** there is no real project or deck yet, so the deck viewer is verified only with throwaway placeholder fixtures; the owner must supply the first deck (spec section 11) before it shows on the live site. `Head.astro` still links icon and social-image files that do not exist (carried over, outside this plan).
