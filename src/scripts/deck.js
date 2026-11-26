import { wrapIndex, indexFromHash, hashFor, keyAction, announcement } from '../lib/deck.js';

const VIEWER = '(min-width: 900px) and (min-height: 560px)';

/**
 * Turns the stacked deck (see DeckViewer.astro) into a one-screen viewer on large screens.
 * On smaller screens it leaves the stacked layout alone. No autoplay and no previous/next buttons.
 * @param {HTMLElement} root the #deck section
 */
export function initDeck(root) {
  const slides = [...root.querySelectorAll('.slide')];
  const total = slides.length;
  const film = [...root.querySelectorAll('.film button')];
  const overview = root.querySelector('#deck-ov');
  const progress = root.querySelector('.prog i');
  const say = root.querySelector('#deck-say');
  const overviewButton = document.getElementById('deck-overview');
  const copyButton = document.getElementById('deck-copy');
  const viewer = matchMedia(VIEWER);

  // What a screen reader needs to hear, read once from the markup.
  const data = slides.map((slide, i) => ({
    title: film[i].querySelector('span').textContent,
    notes: [...slide.querySelectorAll('.n')].map((n) => ({
      label: n.querySelector('small').textContent,
      text: n.querySelector('p').textContent,
    })),
  }));

  let index = indexFromHash(location.hash, total);
  let overviewOpen = false;

  /** @param {number} i  @param {{ user?: boolean, writeHash?: boolean }} [how] user = announce it */
  function show(i, { user = false, writeHash = true } = {}) {
    index = wrapIndex(i, total);
    slides.forEach((slide, k) => {
      slide.classList.toggle('on', k === index);
      slide.inert = viewer.matches && k !== index;
    });
    film.forEach((button, k) => button.setAttribute('aria-current', String(k === index)));
    progress.style.width = `${((index + 1) / total) * 100}%`;
    // replaceState never fires hashchange and never adds a history entry
    if (writeHash && location.hash !== hashFor(index)) history.replaceState(null, '', hashFor(index));
    if (user) say.textContent = announcement(data[index], index, total);
  }

  function setOverview(open) {
    if (open === overviewOpen) return;
    overviewOpen = open;
    overview.hidden = !open;
    overviewButton?.setAttribute('aria-expanded', String(open));
    if (open) overview.querySelector('button')?.focus();
    else if (viewer.matches) overviewButton?.focus();
  }

  document.addEventListener('keydown', (e) => {
    if (!viewer.matches || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches?.('input, textarea, select')) return;
    const action = keyAction(e.key, total);
    if (!action) return;
    e.preventDefault();
    if (action.type === 'step') show(index + action.by, { user: true });
    else if (action.type === 'goto') show(action.index, { user: true });
    else setOverview(!overviewOpen);
  });

  film.forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.i), { user: true })));
  overview.querySelectorAll('button').forEach((button) =>
    button.addEventListener('click', () => {
      show(Number(button.dataset.i), { user: true });
      setOverview(false);
    })
  );
  root.querySelectorAll('.zone.l').forEach((zone) => zone.addEventListener('click', () => show(index - 1, { user: true })));
  root.querySelectorAll('.zone.r').forEach((zone) => zone.addEventListener('click', () => show(index + 1, { user: true })));
  overviewButton?.setAttribute('aria-controls', 'deck-ov');
  overviewButton?.setAttribute('aria-expanded', 'false');
  overviewButton?.addEventListener('click', () => setOverview(!overviewOpen));

  copyButton?.addEventListener('click', async () => {
    const url = location.href.split('#')[0] + hashFor(index);
    try {
      await navigator.clipboard.writeText(url);
      copyButton.textContent = 'Link copied';
    } catch {
      copyButton.textContent = url;
    }
    setTimeout(() => (copyButton.textContent = 'Copy link to this slide'), 1800);
  });

  // A visitor who edits the hash, or follows a link to #3, moves the deck (announced). An invalid hash is corrected.
  addEventListener('hashchange', () => show(indexFromHash(location.hash, total), { user: true }));

  // Crossing the breakpoint: the stacked layout must not leave slides inert, the overview must not stay open.
  viewer.addEventListener('change', () => {
    if (!viewer.matches) setOverview(false);
    show(index, { writeHash: false });
  });

  show(index, { writeHash: false });
}
