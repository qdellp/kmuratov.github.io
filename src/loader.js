(() => {
  'use strict';
  const root = document.documentElement, loader = document.getElementById('site-loader');
  if (!loader) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('motion');
  const level = loader.querySelector('.loader-liquid-level'), floating = loader.querySelector('.loader-float');
  const shadow = loader.querySelector('.loader-shadow'), aura = loader.querySelector('.loader-aura');
  const regions = [...document.querySelectorAll('#presentation-scroll,body > .site-header,body > .all-projects-main')].map(element => ({ element,inert:element.inert,busy:element.getAttribute('aria-busy') }));
  let resolveReady;
  window.portfolioLoaderReady = new Promise(resolve => { resolveReady = resolve; });
  let frame = 0, timeout = 0, finished = false, released = false, completing = false, ready = false, timedOut = false;
  let swell;
  let progress = 0, previousTime = 0, lastPercent = -1, settled = 0;
  const MIN_FILL_MS = 1250, MAX_WAIT_MS = 5000;
  const animations = [];
  const canAnimate = () => !reduced.matches && (!motion || motion.checked) && !document.hidden;
  const stopScroll = event => event.preventDefault();
  const stopScrollKey = event => { if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) event.preventDefault(); };
  function releasePage(success) {
    if (released) return;
    released = true;
    removeEventListener('keydown',stopScrollKey);
    root.classList.remove('site-loading'); loader.classList.add('is-released');
    loader.setAttribute('aria-hidden','true');
    regions.forEach(({ element,inert,busy }) => { element.inert = inert; if (busy === null) element.removeAttribute('aria-busy'); else element.setAttribute('aria-busy',busy); });
    dispatchEvent(new CustomEvent('site-loader-finished'));
    resolveReady(success);
  }
  function finish(success) {
    if (finished) return;
    finished = true; cancelAnimationFrame(frame); clearTimeout(timeout);
    releasePage(success);
    animations.forEach(animation => animation.cancel());
    loader.remove(); root.dataset.siteLoader = success ? 'complete' : 'skipped';
  }
  function play(element,keyframes,options) {
    const animation = element.animate(keyframes,{ fill:'forwards',...options });
    animations.push(animation);
    return animation;
  }
  function startSwell() {
    if (swell || finished || !canAnimate()) return;
    root.dataset.siteLoader = 'expanding';
    // Keep the sphere centered; scale supplies the depth of the anticipation.
    swell = play(floating,[{ transform:'scale(1)' },{ transform:'scale(1.22)' }],{ duration:360,easing:'cubic-bezier(.2,.8,.2,1)' });
    play(shadow,[{ transform:'scale(1)',opacity:1 },{ transform:'scale(1.15)',opacity:.6 }],{ duration:360,easing:'ease-out' });
    play(aura,[{ opacity:.7 },{ opacity:1 }],{ duration:360,easing:'ease-out' });
  }
  function impact() {
    if (finished) return;
    if (!canAnimate()) { finish(false); return; }
    root.dataset.siteLoader = 'impact';
    // Reveal the symbol field and start its wave on the same hit, not after the
    // sphere has faded. The centered rebound and glow continue above that wave.
    dispatchEvent(new CustomEvent('site-loader-impact'));
    releasePage(true);
    const recoil = play(floating,[
      { transform:'scale(.82)',opacity:1,offset:0,easing:'cubic-bezier(.1,.8,.2,1)' },
      { transform:'scale(1.04)',opacity:.8,offset:.4,easing:'ease-out' },
      { transform:'scale(1.12)',opacity:0,offset:1 }
    ],{ duration:300 });
    play(aura,[{ transform:'scale(1)',opacity:1 },{ transform:'scale(2)',opacity:0 }],{ duration:300,easing:'ease-out' });
    play(shadow,[{ transform:'scale(1.25)',opacity:1 },{ transform:'scale(1.7)',opacity:0 }],{ duration:260,easing:'ease-out' });
    recoil.onfinish = () => finish(true);
  }
  function strike() {
    if (finished) return;
    if (!canAnimate()) { finish(false); return; }
    root.dataset.siteLoader = 'contracting';
    const hit = play(floating,[{ transform:'scale(1.22)' },{ transform:'scale(.82)' }],{ duration:115,easing:'cubic-bezier(.65,0,.95,.55)' });
    play(shadow,[{ transform:'scale(1.15)',opacity:.6 },{ transform:'scale(1)',opacity:1 }],{ duration:115,easing:'ease-in' });
    hit.onfinish = impact;
  }
  function complete() {
    if (completing || finished) return;
    completing = true; clearTimeout(timeout);
    level.style.transform = 'translate3d(0,-12%,0)'; loader.setAttribute('aria-valuenow','100');
    if (!canAnimate() || timedOut) { finish(false); return; }
    startSwell();
    swell.finished.then(strike).catch(() => {});
  }
  if (!root.classList.contains('site-loading') || !canAnimate() || scrollY > 24) { finish(false); return; }
  root.dataset.siteLoader = 'loading';
  // Keep the existing scrollbar and viewport width stable during handoff to hero.
  loader.addEventListener('wheel',stopScroll,{ passive:false });
  loader.addEventListener('touchmove',stopScroll,{ passive:false });
  addEventListener('keydown',stopScrollKey);
  regions.forEach(({ element }) => { element.inert = true; element.setAttribute('aria-busy','true'); });
  const images = [...document.images], total = images.length + 2;
  const watch = promise => Promise.resolve(promise).catch(() => {}).then(() => { settled++; });
  const imageReady = images.map(image => watch(image.complete ? undefined : new Promise(resolve => {
    image.addEventListener('load',resolve,{ once:true }); image.addEventListener('error',resolve,{ once:true });
  })));
  const pageReady = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => addEventListener('load',resolve,{ once:true }));
  Promise.all([...imageReady,watch(document.fonts.ready),watch(pageReady)]).then(() => { ready = true; });
  timeout = setTimeout(() => { ready = true; timedOut = true; },MAX_WAIT_MS);
  function paint(time) {
    frame = 0;
    if (finished || completing) return;
    if (!canAnimate() || scrollY > 24) { finish(false); return; }
    const dt = Math.min(previousTime ? time - previousTime : 0,64); previousTime = time;
    const target = ready ? 1 : Math.min(.94,.08 + .86 * settled / total);
    progress = Math.min(target,progress + dt / MIN_FILL_MS);
    level.style.transform = `translate3d(0,${(108 - progress * 120).toFixed(3)}%,0)`;
    const percent = Math.floor(progress * 100);
    if (percent !== lastPercent) { lastPercent = percent; loader.setAttribute('aria-valuenow',String(percent)); }
    if (ready && !timedOut && progress >= .82) startSwell();
    if (ready && progress >= 1) complete();
    else frame = requestAnimationFrame(paint);
  }
  frame = requestAnimationFrame(paint);
  function skipMotion() { if (!canAnimate()) finish(false); }
  reduced.addEventListener('change',skipMotion);
  motion?.addEventListener('change',skipMotion);
  document.addEventListener('visibilitychange',skipMotion);
  addEventListener('pageshow',event => { if (event.persisted) finish(false); });
  addEventListener('scroll',() => { if (scrollY > 24) finish(false); },{ passive:true });
})();
