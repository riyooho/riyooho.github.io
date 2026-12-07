/**
 * Category chips for a list page: [data-filter] buttons show or hide [data-category] items.
 * Without JavaScript every item stays visible.
 * @param {HTMLElement} root
 */
export function initFilter(root) {
  const chips = [...root.querySelectorAll('[data-filter]')];
  const items = [...root.querySelectorAll('[data-category]')];
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      const wanted = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      items.forEach((item) => (item.hidden = wanted !== 'All' && item.dataset.category !== wanted));
    })
  );
}
