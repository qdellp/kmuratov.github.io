(() => {
  'use strict';
  const hero = document.getElementById('hero');
  const reader = document.getElementById('system-name-reader');
  const drum = document.getElementById('system-drum');
  const selector = document.getElementById('system-selector');
  const motion = document.getElementById('motion');
  const showContent = document.getElementById('show-text');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const words = Array.from(hero.querySelectorAll('[data-word]'));
  const scenes = Array.from(hero.querySelectorAll('[data-system-scene]'));
  const choices = Array.from(hero.querySelectorAll('[data-system-select]'));
  const systems = [{id:'erp',label:'ERP'}, {id:'crm',label:'CRM'}, {id:'saas',label:'SaaS'}];
  const INTERVAL_MS = 6000, TRANSITION_MS = 760;
  hero.style.setProperty('--system-transition-duration', `${TRANSITION_MS}ms`);
  const interactions = new Set();
  const titleWords = words.map(word => {
    const text = word.firstElementChild;
    const characters = Array.from(text.textContent);
    const letters = characters.map(character => {
      const letter = document.createElement('span');
      letter.className = 'system-letter';
      letter.textContent = character;
      return letter;
    });
    text.replaceChildren(...letters);
    return { word, text, letters, characters, remaining: -1, weights: letters.map(() => 500), pressureActive: false };
  });
  const subtitle = hero.querySelector('.system-subtitle');
  const subtitleCharacters = Array.from(subtitle.textContent);
  let introTitleProgress = document.documentElement.classList.contains('hero-intro-pending') ? 0 : 1;
  let titleExitProgress = 0;
  let previousSubtitleRemaining = -1;
  function renderTitleCharacters() {
    const visible = Math.min(introTitleProgress, 1 - titleExitProgress);
    const subtitleRemaining = Math.ceil(visible * subtitleCharacters.length - 1e-6);
    if (subtitleRemaining !== previousSubtitleRemaining) {
      previousSubtitleRemaining = subtitleRemaining;
      subtitle.textContent = subtitleCharacters.map((character, index) => index < subtitleRemaining ? character : '\u00a0').join('');
    }
    titleWords.forEach(model => {
      const { letters, characters } = model;
      const remaining = Math.ceil(visible * letters.length - 1e-6);
      if (remaining === model.remaining) return;
      model.remaining = remaining;
      // Reveal the same whole characters without changing glyphs or font layout.
      model.text.style.clipPath = remaining === letters.length ? '' : `inset(0 ${(1 - remaining / letters.length) * 100}% 0 0)`;
    });
  }
  renderTitleCharacters();
  let titleFrame = 0;
  let titleSweep = null;
  let titlePausedAt = null;
  const TITLE_SWEEP_MS = 900;
  let index = 0, cycleTimer = 0, transitionTimer = 0, maskTimer = 0;
  hero.dataset.interacting = 'false';
  scenes.forEach(scene => scene.setAttribute('aria-hidden', String(!scene.classList.contains('is-active'))));

  function canAnimate() {
    return motion.checked && showContent.checked && !reducedMotion.matches && !document.hidden;
  }
  function canCycle() { return canAnimate() && interactions.size === 0; }
  const clampTitle = value => Math.max(0, Math.min(1, value));
  const smoothTitle = value => value * value * (3 - 2 * value);
  let titleMetricsDirty = true;
  function measureTitleMetrics() {
    // All measurements precede writes. Monospaced advances stay fixed across weights.
    const foreground = getComputedStyle(hero).getPropertyValue('--fg').trim();
    const sizes = titleWords.map(({ text }) => ({ width:text.offsetWidth, height:text.offsetHeight }));
    titleWords.forEach((model, wordIndex) => {
      const { width, height } = sizes[wordIndex];
      const radius = Math.max(100, width * .65), gradientRadius = radius * 1.25 * .65;
      const verticalRadius = height * 1.5;
      const extent = Math.hypot(gradientRadius * Math.cos(Math.PI / 6), verticalRadius * .5) * 1.05;
      const imageWidth = Math.ceil(width * 2 + extent * 4), centerX = imageWidth / 2;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${height}" viewBox="0 0 ${imageWidth} ${height}"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${centerX} ${height / 2}) rotate(30) scale(${gradientRadius} ${verticalRadius})"><stop stop-color="#6f5cff"/><stop offset=".38" stop-color="#9ee3fd"/><stop offset=".78" stop-color="#d4fbe9"/><stop offset="1" stop-color="${foreground}"/></radialGradient></defs><path fill="url(#g)" d="M0 0H${imageWidth}V${height}H0Z"/></svg>`;
      const imageUrl = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      clearWordPressure(model);
      model.metrics = { width, height, radius, extent, imageWidth, centerX, imageUrl };
      // Decode one reusable surface ahead of the next automatic/manual roll.
      model.preload = new Image(); model.preload.src = imageUrl;
      model.preload.decode().catch(() => {});
    });
    titleMetricsDirty = false;
  }
  function clearWordPressure(model) {
    if (!model.pressureActive) return;
    model.pressureActive = false;
    model.text.style.removeProperty('background-image');
    model.text.style.removeProperty('background-size');
    model.text.style.removeProperty('background-position');
    model.letters.forEach((letter, i) => {
      if (model.weights[i] !== 500) letter.style.removeProperty('font-variation-settings');
      model.weights[i] = 500;
    });
  }
  function wakeTitle() {
    if (!titleFrame && titleSweep && titlePausedAt === null && !document.hidden) titleFrame = requestAnimationFrame(paintTitlePressure);
  }
  function paintTitlePressure(time) {
    titleFrame = 0;
    if (!titleSweep || !canAnimate() || time >= titleSweep.start + TITLE_SWEEP_MS) {
      titleSweep = null;
      titleWords.forEach(clearWordPressure);
      return;
    }
    if (titleMetricsDirty) measureTitleMetrics();
    const progress = clampTitle((time - titleSweep.start) / TITLE_SWEEP_MS);
    titleWords.forEach((model, wordIndex) => {
      if (titleSweep.index !== wordIndex && titleSweep.previousIndex !== wordIndex) { clearWordPressure(model); return; }
      const { text, letters, metrics:m } = model;
      if (!model.pressureActive) {
        text.style.backgroundImage = `url("${m.imageUrl}")`;
        text.style.backgroundSize = `${m.imageWidth}px ${m.height}px`;
        model.pressureActive = true;
      }
      const highlightX = -m.extent + (m.width + m.extent * 2) * progress;
      // Translate the cached image; its rotated ellipse and palette are unchanged.
      text.style.backgroundPosition = `${(highlightX - m.centerX).toFixed(3)}px 0px`;
      letters.forEach((letter, letterIndex) => {
        const distance = Math.abs(highlightX - (letterIndex + .5) * m.width / letters.length);
        const pressure = smoothTitle(clampTitle(1 - distance / m.radius));
        const weight = Math.round(500 + pressure * 300);
        if (weight === model.weights[letterIndex]) return;
        model.weights[letterIndex] = weight;
        if (weight === 500) letter.style.removeProperty('font-variation-settings');
        else letter.style.fontVariationSettings = `'wght' ${weight}`;
      });
    });
    wakeTitle();
  }
  function resetTitlePressure() {
    titleSweep = null;
    cancelAnimationFrame(titleFrame); titleFrame = 0;
    titleWords.forEach(clearWordPressure);
  }
  function invalidateTitleMetrics() { titleMetricsDirty = true; wakeTitle(); }
  window.addEventListener('blur', resetTitlePressure);
  window.addEventListener('resize', invalidateTitleMetrics);
  document.fonts.ready.then(() => { titleMetricsDirty = true; measureTitleMetrics(); });
  new MutationObserver(invalidateTitleMetrics).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetTitlePressure(); });
  function setInteraction(source, active) {
    if (interactions.has(source) === active) return;
    if (active) interactions.add(source); else interactions.delete(source);
    hero.dataset.interacting = String(interactions.size > 0);
    scheduleNext();
  }
  function finishTransition() {
    clearTimeout(transitionTimer); transitionTimer = 0;
    clearTimeout(maskTimer); maskTimer = 0;
    drum.classList.remove('is-rolling');
    words.forEach(word => word.classList.remove('is-entering', 'is-outgoing'));
    scenes.forEach(scene => scene.classList.remove('is-exiting'));
  }
  function scheduleNext() {
    clearTimeout(cycleTimer); cycleTimer = 0;
    if (!canCycle()) return;
    cycleTimer = setTimeout(() => {
      if (!canCycle()) return;
      selectSystem((index + 1) % systems.length);
      scheduleNext();
    }, INTERVAL_MS);
  }
  function selectSystem(nextIndex) {
    if (nextIndex === index) return;
    finishTransition();
    const previousIndex = index;
    index = nextIndex;
    const current = systems[index];
    hero.dataset.system = current.id;
    hero.style.setProperty('--system-tab-index', String(index));
    reader.textContent = `${current.label}-системы`;
    words.forEach(word => word.classList.toggle('is-current', word.dataset.word === current.id));
    scenes.forEach(scene => {
      const active = scene.dataset.systemScene === current.id;
      scene.classList.toggle('is-active', active);
      scene.setAttribute('aria-hidden', String(!active));
    });
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice.dataset.systemSelect === current.id)));
    hero.dispatchEvent(new CustomEvent('system-change', { detail: { id: current.id } }));
    titleSweep = canAnimate() ? { index, previousIndex, start: performance.now() } : null;
    if (canAnimate()) {
      drum.classList.add('is-rolling');
      words.find(word => word.dataset.word === systems[previousIndex].id).classList.add('is-outgoing');
      words.find(word => word.dataset.word === current.id).classList.add('is-entering');
      scenes.find(scene => scene.dataset.systemScene === systems[previousIndex].id).classList.add('is-exiting');
      // Restore the edge alpha before the roll ends, avoiding a one-frame pop.
      maskTimer = setTimeout(() => {
        drum.classList.remove('is-rolling'); maskTimer = 0;
      }, TRANSITION_MS - 260);
      transitionTimer = setTimeout(finishTransition, TRANSITION_MS);
    }
    if (titleSweep) {
      cancelAnimationFrame(titleFrame); titleFrame = 0;
      paintTitlePressure(titleSweep.start);
    } else wakeTitle();
  }
  function updateMotion() {
    hero.classList.toggle('motion-paused', !canAnimate());
    if (!canAnimate()) { resetTitlePressure(); finishTransition(); }
    wakeTitle();
    scheduleNext();
  }
  choices.forEach(choice => choice.addEventListener('click', () => {
    selectSystem(systems.findIndex(system => system.id === choice.dataset.systemSelect));
    scheduleNext();
  }));
  choices.forEach((choice, choiceIndex) => choice.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (choiceIndex + 1) % systems.length;
    else if (event.key === 'ArrowLeft') nextIndex = (choiceIndex + systems.length - 1) % systems.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = systems.length - 1;
    else return;
    event.preventDefault();
    choices[nextIndex].focus();
    selectSystem(nextIndex); scheduleNext();
  }));
  hero.addEventListener('illustration-interaction', event => setInteraction('illustration', Boolean(event.detail.active)));
  window.addEventListener('presentation-progress', event => {
    if (event.detail.active && titlePausedAt === null) {
      titlePausedAt = performance.now(); cancelAnimationFrame(titleFrame); titleFrame = 0;
    } else if (!event.detail.active && titlePausedAt !== null) {
      if (titleSweep) titleSweep.start += performance.now() - titlePausedAt;
      titlePausedAt = null; wakeTitle();
    }
    setInteraction('scroll-screen', event.detail.active);
    titleExitProgress = clampTitle(event.detail.progress);
    renderTitleCharacters();
  });
  window.addEventListener('hero-intro-title', event => { introTitleProgress = event.detail.progress; renderTitleCharacters(); });
  window.addEventListener('hero-intro-finished', () => {
    introTitleProgress = 1; renderTitleCharacters(); setInteraction('intro', false);
  });
  selector.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') setInteraction('selector-pointer', true);
  });
  selector.addEventListener('pointerleave', () => setInteraction('selector-pointer', false));
  selector.addEventListener('pointercancel', () => setInteraction('selector-pointer', false));
  selector.addEventListener('focusin', event => setInteraction('selector-keyboard', Boolean(event.target.matches?.(':focus-visible'))));
  selector.addEventListener('focusout', event => setInteraction('selector-keyboard', Boolean(event.relatedTarget && selector.contains(event.relatedTarget) && event.relatedTarget.matches(':focus-visible'))));
  motion.addEventListener('change', updateMotion);
  showContent.addEventListener('change', updateMotion);
  reducedMotion.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  setInteraction('intro', document.documentElement.classList.contains('hero-intro-pending'));
  updateMotion();
})();
