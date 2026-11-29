// Resources page: filter the video library and play videos in a dialog.
(function () {
  const grid = document.querySelector('.vgrid');
  if (!grid) return;

  // Filters
  const chips = [...document.querySelectorAll('.filters .chip')];
  chips.forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    grid.querySelectorAll('.vcard').forEach(card => { card.hidden = f !== 'all' && card.dataset.cat !== f; });
  }));

  // Player dialog
  const modal = document.querySelector('.vmodal');
  if (!modal || typeof modal.showModal !== 'function') {
    // No <dialog> support: open the video file directly
    grid.querySelectorAll('.vthumb').forEach(b => b.addEventListener('click', () => { location.href = b.dataset.src; }));
    return;
  }
  const video = modal.querySelector('video');
  const tag = modal.querySelector('.vm-meta .vtag');
  const title = modal.querySelector('.vm-meta h3');
  const desc = modal.querySelector('.vm-meta p');
  let opener = null;

  grid.querySelectorAll('.vthumb').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.vcard');
    opener = btn;
    document.querySelectorAll('video').forEach(v => { if (v !== video) v.pause(); });
    tag.innerHTML = card.querySelector('.vtag').innerHTML;
    title.textContent = card.querySelector('h3').textContent;
    desc.textContent = card.querySelector('.vbody p').textContent;
    video.poster = btn.dataset.poster;
    video.src = btn.dataset.src;
    modal.showModal();
    const p = video.play();
    if (p && p.catch) p.catch(() => {});
  }));

  const close = () => modal.open && modal.close();
  modal.querySelector('.vm-close').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  modal.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (opener) opener.focus();
  });
})();
