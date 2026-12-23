/* Six-card auto-rotating preview, only while visible. */
(() => {
  const section = document.querySelector('#personal-gallery');
  if (!section) return;
  const cards = [...section.querySelectorAll('.gallery-preview-strip .gallery-art')];
  if (cards.length !== 6) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, visible = false, paused = false, timer = null;
  function show() {
    cards.forEach((card, index) => {
      const offset = (index - active + cards.length) % cards.length;
      card.dataset.position = offset === 0 ? 'front' : offset < 3 ? 'depth-' + offset : 'parked';
    });
  }
  function stop() { clearTimeout(timer); timer = null; }
  function schedule() {
    stop();
    if (!visible || paused || reduce.matches || document.hidden) return;
    timer = setTimeout(() => {
      active = (active + 1) % cards.length;
      show();
      schedule();
    }, 3200);
  }
  show();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, {threshold:.15}).observe(section);
  } else { visible = true; schedule(); }
  section.addEventListener('focusin', () => { paused = true; stop(); });
  section.addEventListener('focusout', () => { paused = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener?.('change', schedule);
})();
