// Site-wide search (Home page). On first use it fetches the site's pages,
// translates them into the current language, and indexes solutions, videos,
// and page sections. Results appear in a dropdown; Enter with no result
// selected opens the Resources library filtered by the same words.
(function () {
  const form = document.querySelector('.site-search');
  if (!form) return;
  const input = form.querySelector('input');
  const box = form.querySelector('.ss-results');

  const PAGES = [
    { url: 'solutions.html', nav: 'nav.solutions', en: 'Solutions', sel: '.section-head, .card.service' },
    { url: 'resources.html', nav: 'nav.resources', en: 'Resources', sel: '.res-hero-copy, .res-item, .resource-card' },
    { url: 'approach.html', nav: 'nav.approach', en: 'Approach', sel: '.section-head, .pillar' },
    { url: 'hve.html', nav: 'nav.hve', en: 'HVE', sel: '.section-head, .rpi .step, .ships li' },
    { url: 'tech.html', nav: 'nav.tech', en: 'Tech', sel: '.section-head, .tech-card' },
    { url: 'about.html', nav: 'nav.about', en: 'About', sel: '.about-copy' },
    { url: 'contact.html', nav: 'nav.contact', en: 'Contact', sel: '.contact-intro' }
  ];
  const UI = {
    loading: ['ss.loading', 'Searching…'],
    none: ['ss.none', 'No results for'],
    hint: ['ss.hint', 'Try inventory, network, risk, or HVE.'],
    all: ['ss.all', 'Search the video library for']
  };
  const I = () => window.AgenstrumI18n;
  const tr = (key, fallback) => (I() && I().t(key)) || fallback;
  const ui = k => tr(UI[k][0], UI[k][1]);
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

  let raw = null, index = null, loading = null, active = -1, results = [];

  function load() {
    if (raw) return Promise.resolve();
    if (!loading) {
      loading = Promise.all(PAGES.map(p => fetch(p.url).then(r => r.ok ? r.text() : '').catch(() => '')))
        .then(texts => { raw = texts; });
    }
    return loading;
  }

  function build() {
    index = [];
    const parser = new DOMParser();
    PAGES.forEach((p, i) => {
      if (!raw[i]) return;
      const doc = parser.parseFromString(raw[i], 'text/html');
      // Show the content in the visitor's language
      doc.querySelectorAll('[data-i18n]').forEach(el => { const t = I() && I().t(el.dataset.i18n); if (t != null) el.innerHTML = t; });
      doc.querySelectorAll('svg, video, button, script, .card-top, .card-idx').forEach(el => el.remove());
      const pageName = tr(p.nav, p.en);
      doc.querySelectorAll(p.sel).forEach(el => {
        const h = el.querySelector('h1, h2, h3, h4, b');
        const title = clean(h ? h.textContent : '');
        const body = clean(el.textContent);
        if (!title && !body) return;
        const anchor = el.id || (el.closest('[id]') && el.closest('[id]').id) || '';
        index.push({
          page: pageName,
          url: p.url + (anchor && anchor !== 'main' ? '#' + anchor : ''),
          title: title || pageName,
          body: body.replace(title, '').trim(),
          ntitle: norm(title),
          nall: norm(title + ' ' + body + ' ' + (el.dataset.keywords || '') + ' ' + pageName)
        });
      });
    });
  }

  function snippet(text, terms) {
    const n = norm(text);
    let at = -1;
    terms.some(t => (at = n.indexOf(t)) >= 0);
    let start = Math.max(0, at - 40);
    let out = text.slice(start, start + 140);
    if (start > 0) out = '…' + out;
    if (start + 140 < text.length) out += '…';
    let html = esc(out);
    terms.forEach(t => {
      if (t.length < 2) return;
      // highlight on the accent-free copy, mapped back by position (same length after NFD stripping per char)
      const plain = norm(out);
      let i = plain.indexOf(t);
      if (i < 0) return;
      const seg = out.slice(i, i + t.length);
      html = html.replace(esc(seg), '<mark>' + esc(seg) + '</mark>');
    });
    return html;
  }

  function search(q) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index
      .filter(it => terms.every(t => it.nall.includes(t)))
      .map(it => ({ it, score: terms.reduce((s, t) => s + (it.ntitle.includes(t) ? 3 : 1) + (it.ntitle.startsWith(t) ? 1 : 0), 0) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map(r => r.it);
  }

  function render() {
    const q = input.value.trim();
    if (!q) { close(); return; }
    if (!index) { show(`<p class="ss-msg">${esc(ui('loading'))}</p>`); return; }
    results = search(q);
    active = -1;
    const terms = norm(q).split(/\s+/).filter(Boolean);
    let html = '';
    if (results.length) {
      html = results.map((r, i) => `
        <a class="ss-item" role="option" id="ss-opt-${i}" href="${esc(r.url)}" aria-selected="false">
          <span class="ss-page">${esc(r.page)}</span>
          <span class="ss-title">${esc(r.title)}</span>
          <span class="ss-snip">${snippet(r.body || r.title, terms)}</span>
        </a>`).join('');
    } else {
      html = `<p class="ss-msg"><strong>${esc(ui('none'))} “${esc(q)}”.</strong> ${esc(ui('hint'))}</p>`;
    }
    html += `<a class="ss-all" href="resources.html?q=${encodeURIComponent(q)}#library">${esc(ui('all'))} “${esc(q)}” →</a>`;
    show(html);
  }

  function show(html) {
    box.innerHTML = html;
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function close() {
    box.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function move(d) {
    const opts = [...box.querySelectorAll('.ss-item')];
    if (!opts.length) return;
    active = (active + d + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
    input.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  }

  const ready = () => load().then(() => { if (!index) build(); });
  input.addEventListener('focus', () => { ready().then(() => { if (input.value.trim()) render(); }); });
  input.addEventListener('input', () => { render(); ready().then(render); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Escape') { if (!box.hidden) { e.preventDefault(); close(); } else { input.value = ''; } }
    else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      const opt = box.querySelectorAll('.ss-item')[active];
      if (opt) location.href = opt.getAttribute('href');
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) location.href = 'resources.html?q=' + encodeURIComponent(q) + '#library';
  });
  document.addEventListener('click', e => { if (!form.contains(e.target)) close(); });
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && tag !== 'input' && tag !== 'textarea' && !e.target.isContentEditable) {
      e.preventDefault(); input.focus();
    }
  });
  document.addEventListener('langchange', () => { if (raw) { build(); if (!box.hidden) render(); } });
})();
