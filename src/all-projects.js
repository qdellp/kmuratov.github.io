(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.project-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function measure() {
    document.body.style.setProperty('--all-project-name-height', '0px');
    if (innerWidth > 900) document.body.style.setProperty('--all-project-name-height', `${Math.max(...cards.map(card => card.querySelector('.project-name').offsetHeight))}px`);
    document.querySelectorAll('.source-cover').forEach(cover => {
      const scale = cover.clientWidth / 800;
      cover.style.setProperty('--source-scale', String(scale));
      cover.style.setProperty('--source-height', `${cover.clientHeight / scale}px`);
    });
  }
  cards.forEach(card => {
    const reset = () => {
      card.style.setProperty('--card-pointer-x', '0');
      card.style.setProperty('--card-pointer-y', '0');
    };
    card.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const rect = card.parentElement.getBoundingClientRect();
      card.style.setProperty('--card-pointer-x', Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1)).toFixed(4));
      card.style.setProperty('--card-pointer-y', Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1)).toFixed(4));
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    reduced.addEventListener('change', reset);
  });
  addEventListener('resize', measure);
  document.fonts.ready.then(measure);
  measure();
})();
