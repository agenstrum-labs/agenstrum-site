// Resources page: search and filter the video library.
// Accepts ?q=term in the URL (used by the Home page search) to pre-fill the search.
(function () {
  const grid = document.querySelector('.res-grid');
  if (!grid) return;

  const cards = [...grid.querySelectorAll('.res-item')];
  const input = document.getElementById('res-q');
  const clearBtn = document.querySelector('.search-clear');
  const chips = [...document.querySelectorAll('.filters .chip')];
  const count = document.querySelector('.lib-count .n');
  const empty = document.querySelector('.lib-empty');
  let filter = 'all';

  // Lower-case and strip accents so "planificación" matches "planificacion"
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const haystack = card => norm(card.textContent + ' ' + (card.dataset.keywords || ''));

  function apply() {
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach(card => {
      const text = haystack(card);   // read each time: the language may have changed
      const ok = (filter === 'all' || card.dataset.cat === filter) && terms.every(t => text.includes(t));
      card.hidden = !ok;
      if (!ok) { const v = card.querySelector('video'); if (v) v.pause(); }
      if (ok) shown++;
    });
    count.textContent = shown;
    empty.hidden = shown > 0;
    clearBtn.hidden = !input.value;
  }

  chips.forEach(chip => chip.addEventListener('click', () => {
    filter = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    apply();
  }));
  input.addEventListener('input', apply);
  input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { input.value = ''; apply(); } });
  clearBtn.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  document.querySelector('.lib-reset').addEventListener('click', () => {
    input.value = ''; filter = 'all';
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === 'all')));
    apply(); input.focus();
  });
  document.addEventListener('langchange', apply);

  // Pre-fill from ?q= and bring the library into view
  const q = new URLSearchParams(location.search).get('q');
  if (q) {
    input.value = q;
    apply();
    setTimeout(() => document.getElementById('library').scrollIntoView({ block: 'start' }), 60);
  } else {
    apply();
  }
})();
