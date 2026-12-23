(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.getElementById('hero');
  if (!hero || !root.classList.contains('hero-intro-pending')) return;
  const motion = document.getElementById('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = [];
  let frame = 0, finished = false, controlsStarted = false, titleStarted = false;
  const stage = document.getElementById('stage');
  const farthest = Math.hypot(stage.clientWidth / 2, stage.clientHeight / 2);
  const waveDuration = Math.min(3000, Math.max(2200, (farthest + 134) / .45));
  const elementsStart = 700, titleStart = 750, titleDuration = 700;
  const illustrationDuration = 1150;
  const totalDuration = Math.max(waveDuration, elementsStart + illustrationDuration, titleStart + titleDuration) + 100;
  const emit = (name, progress) => dispatchEvent(new CustomEvent(name, { detail: { progress, elapsed: progress * waveDuration } }));
  const clamp = value => Math.max(0, Math.min(1, value));
  function finish() {
    if (finished) return;
    finished = true; cancelAnimationFrame(frame);
    emit('hero-intro-progress', 1); emit('hero-intro-title', 1);
    root.classList.remove('hero-intro-pending', 'hero-intro-title-ready', 'hero-intro-controls-ready');
    animations.forEach(animation => animation.cancel());
    root.dataset.heroIntro = 'complete';
    dispatchEvent(new CustomEvent('hero-intro-finished'));
  }
  function play(element, keyframes, duration, delay, easing = 'cubic-bezier(.22,1,.36,1)') {
    animations.push(element.animate(keyframes, { duration, delay, easing, fill: 'both' }));
  }
  function revealControls() {
    if (finished || controlsStarted) return;
    controlsStarted = true;
    root.classList.add('hero-intro-controls-ready');
    dispatchEvent(new CustomEvent('hero-intro-elements-started'));
    play(document.querySelector('.site-header'), [{ translate: '0 -120px', opacity: 0 }, { translate: '0 0', opacity: 1 }], 900, 0);
    play(document.getElementById('section-dots'), [{ opacity: 0 }, { opacity: 1 }], 700, 0);
  }
  addEventListener('scroll', () => { if (scrollY > 24) finish(); }, { passive: true });
  reduced.addEventListener('change', finish);
  motion.addEventListener('change', () => { if (!motion.checked) finish(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
  root.dataset.heroIntro = 'waiting';
  const pageReady = window.portfolioLoaderReady || document.fonts.ready.then(() => true);
  pageReady.then(loaded => {
    if (finished) return;
    if (!loaded || reduced.matches || !motion.checked || scrollY > 24 || document.hidden) { finish(); return; }
    root.dataset.heroIntro = 'wave';
    const art = hero.querySelector('.system-art');
    // Measure the small center offset once. Scaling and travel then stay on the
    // transform layer, without relaying out the glass/wires on every intro frame.
    const centerOffset = stage.clientHeight / 2 - parseFloat(getComputedStyle(art).top);
    play(art, [
      { transform: `translate(-50%, -50%) translateY(${centerOffset}px) scale(0)` },
      { transform: 'translate(-50%, -50%) translateY(0px) scale(1)' }
    ], illustrationDuration, elementsStart, 'cubic-bezier(.16,1,.3,1)');
    play(hero.querySelector('.system-selector'), [{ translate: '0 12px', opacity: 0 }, { translate: '0 0', opacity: 1 }], 700, elementsStart);
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      emit('hero-intro-progress', clamp(elapsed / waveDuration));
      if (elapsed >= elementsStart && !controlsStarted) { revealControls(); root.dataset.heroIntro = 'illustrations'; }
      if (elapsed >= titleStart) {
        if (!titleStarted) { titleStarted = true; root.classList.add('hero-intro-title-ready'); }
        emit('hero-intro-title', clamp((elapsed - titleStart) / titleDuration));
      }
      if (elapsed >= totalDuration) finish();
      else frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  });
})();
