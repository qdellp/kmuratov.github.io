(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const stage = document.getElementById('stage');
  const scrollTrack = document.getElementById('presentation-scroll');
  const hero = document.getElementById('hero');
  const field = stage.querySelector('.field');
  const motion = document.getElementById('motion');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let headerScrolled = false;
  let scrollFrame = 0;
  let screenTarget = 0, screenProgress = 0, screenFrame = 0;
  let screenFrom = 0, screenStarted = 0;
  let visualAnimations = [], lastActive = null;
  const art = hero.querySelector('.system-art'), copy = hero.querySelector('.hero-copy'), selector = hero.querySelector('.system-selector');
  const surfaces = [...hero.querySelectorAll('.glass-piece, .system-links')];
  const SCREEN_TRANSITION_MS = 400;
  const HERO_RETURN_MS = 600;
  const canAnimateScreen = () => !reducedMotion.matches && motion.checked;
  function settleVisuals(progress) {
    hero.style.setProperty('--hero-exit-opacity', String(1 - progress));
    hero.style.setProperty('--hero-exit-scale', String(canAnimateScreen() ? 1 - progress * .3 : 1));
    field.style.setProperty('--background-effects-opacity', String(1 - progress));
    visualAnimations.forEach(animation => animation.cancel());
    visualAnimations = [];
  }
  function animateVisuals(from, to, duration) {
    const options = { duration, easing:'cubic-bezier(.333333,1,.666667,1)', fill:'both' };
    const startScale = 1 - from * .3, endScale = 1 - to * .3;
    const play = (element,frames) => visualAnimations.push(element.animate(frames,options));
    play(art,[{ transform:`translate(-50%, -50%) scale(${startScale})` },{ transform:`translate(-50%, -50%) scale(${endScale})` }]);
    play(copy,[{ scale:String(startScale),opacity:1-from },{ scale:String(endScale),opacity:1-to }]);
    play(hero.querySelector('.hero-byline'),[{scale:String(startScale),opacity:1-from},{scale:String(endScale),opacity:1-to}]);
    play(selector,[{ transform:`translateX(-50%) scale(${startScale})`,opacity:1-from },{ transform:`translateX(-50%) scale(${endScale})`,opacity:1-to }]);
    surfaces.forEach(element => play(element,[{ opacity:1-from },{ opacity:1-to }]));
    [field.querySelector('#wave'),field.querySelector('#light')].forEach(element => play(element,[{ opacity:1-from },{ opacity:1-to }]));
  }
  function paintScreen(progress) {
    screenProgress = progress;
    const transitioning = progress !== screenTarget;
    if (!transitioning) settleVisuals(progress);
    const active = screenTarget === 1 || progress > .001;
    if (active !== lastActive) {
      lastActive = active; stage.classList.toggle('is-leaving-hero', active); hero.inert = active;
    }
    window.dispatchEvent(new CustomEvent('presentation-progress', { detail: { progress, active, transitioning } }));
  }
  function animateScreen(now) {
    screenFrame = 0;
    const duration = screenTarget === 0 ? HERO_RETURN_MS : SCREEN_TRANSITION_MS;
    const t = Math.min(1, (now - screenStarted) / duration);
    // Return starts promptly and settles gently, with no slow linear-looking start.
    const eased = 1 - Math.pow(1 - t, 3);
    paintScreen(screenFrom + (screenTarget - screenFrom) * eased);
    if (t < 1) screenFrame = requestAnimationFrame(animateScreen);
  }
  function transitionScreen(target) {
    if (target === screenTarget) return;
    screenTarget = target;
    cancelAnimationFrame(screenFrame);
    settleVisuals(screenProgress);
    if (!canAnimateScreen()) { screenFrame = 0; paintScreen(target); return; }
    screenFrom = screenProgress;
    screenStarted = performance.now();
    paintScreen(screenProgress);
    animateVisuals(screenFrom,target,screenTarget === 0 ? HERO_RETURN_MS : SCREEN_TRANSITION_MS);
    screenFrame = requestAnimationFrame(animateScreen);
  }
  function updateHeader() {
    scrollFrame = 0;
    const scrollTop = Math.max(0, window.scrollY);
    // Hysteresis keeps the header stable around the scroll threshold.
    headerScrolled = headerScrolled ? scrollTop > 4 : scrollTop > 24;
    header.classList.toggle('is-scrolled', headerScrolled);
    const offset = Math.max(0, scrollTop - scrollTrack.offsetTop);
    // Crossing the threshold starts a complete timed animation, independent of
    // further scrolling. Separate return threshold prevents flicker.
    transitionScreen(screenTarget === 1 ? (offset > 24 ? 1 : 0) : (offset >= 64 ? 1 : 0));
  }
  function scheduleScroll() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader); }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll);
  reducedMotion.addEventListener('change', scheduleScroll);
  function settleScreenMotion() {
    if (!canAnimateScreen()) { cancelAnimationFrame(screenFrame); screenFrame = 0; paintScreen(screenTarget); }
  }
  motion.addEventListener('change', settleScreenMotion);
  reducedMotion.addEventListener('change', settleScreenMotion);
  window.addEventListener('pageshow', updateHeader);
  updateHeader();
  const settings = document.getElementById('sphere-settings');
  const toggle = document.getElementById('settings-toggle');
  const closeSettings = document.getElementById('sphere-settings-close');
  const info = document.getElementById('site-info');
  const infoTitle = document.getElementById('info-title');
  const infoContent = document.getElementById('info-content');
  const picker = document.getElementById('direction-picker');
  let infoTrigger = null;
  const setPicker=open=>window.setDirectionMenuOpen?window.setDirectionMenuOpen(open):(picker.open=open);
  if (window.matchMedia('(hover: hover)').matches) {
    picker.addEventListener('pointerenter', () => { setPicker(true); });
    picker.addEventListener('pointerleave', () => { if (!picker.contains(document.activeElement)) setPicker(false); });
  }
  picker.addEventListener('focusout', event => { if (!picker.contains(event.relatedTarget)) setPicker(false); });
  document.addEventListener('pointerdown', event => { if (picker.open && !picker.contains(event.target)) setPicker(false); });
  const sections = {
    projects: {title:'Проекты',html:'<p>ERP-системы, админ-панели и инструменты для работы с данными и бизнес-процессами.</p><a class="info-link" href="https://www.behance.net/Sterax/" target="_blank" rel="noopener noreferrer">Смотреть проекты на Behance</a>'},
    work: {title:'Как работаю',html:'<ol><li>Разбираюсь в логике продукта и пользовательских сценариях.</li><li>Проектирую структуру интерфейса, экраны и необходимые состояния.</li><li>Создаю компоненты, дизайн-токены и интерактивные прототипы.</li><li>Готовлю макеты для разработки и проверяю реализацию.</li></ol>'},
    about: {title:'Обо мне',html:'<p>Я Константин Муратов, UX/UI-дизайнер. Специализируюсь на сложных B2B-продуктах: ERP-системах, админ-панелях и внутренних инструментах автоматизации.</p><p>Мои сильные стороны — дизайн-системы и прототипирование. Технический опыт помогает учитывать ограничения продукта и предметно обсуждать решения с разработчиками.</p>'},
    contacts: {title:'Контакты',html:'<p>Обсудить работу над продуктом или сотрудничество:</p><p><a href="mailto:hello@kmuratov.com">hello@kmuratov.com</a></p><a href="https://www.behance.net/Sterax/" target="_blank" rel="noopener noreferrer">Behance</a>'}
  };
  toggle?.addEventListener('click', () => {
    if (settings.open) settings.close();
    else { settings.show(); toggle.setAttribute('aria-expanded', 'true'); setPicker(false); }
  });
  closeSettings.addEventListener('click', () => settings.close());
  settings.addEventListener('close', () => { toggle?.setAttribute('aria-expanded', 'false'); toggle?.focus(); });
  document.addEventListener('pointerdown',event=>{if(settings.open && !settings.contains(event.target) && !toggle?.contains(event.target))settings.close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && settings.open){event.preventDefault();settings.close();}});
  document.querySelectorAll('[data-info]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.sectionNav === 'true') return;
    const section = sections[button.dataset.info];
    if (!section) return;
    infoTrigger = button;
    infoTitle.textContent = section.title; infoContent.innerHTML = section.html;
    setPicker(false); info.showModal();
  }));
  document.getElementById('info-close').addEventListener('click', () => info.close());
  info.addEventListener('close', () => { if (infoTrigger) infoTrigger.focus(); });
  [settings,info].forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
  }));
})();

(() => {
  const button = document.querySelector('.contact-button');
  if (!button) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('motion');
  const label = document.createElement('span');
  label.className = 'contact-label'; label.textContent = button.textContent;
  button.replaceChildren(label);
  const shine = () => {
    if (reduced.matches || (motion && !motion.checked) || button.classList.contains('is-shining')) return;
    button.classList.add('is-shining');
  };
  button.addEventListener('pointerenter', shine);
  button.addEventListener('focus', shine);
  button.addEventListener('animationend', event => {
    if (event.animationName === 'contact-gradient-sheen') button.classList.remove('is-shining');
  });
  reduced.addEventListener('change', () => button.classList.remove('is-shining'));
  motion?.addEventListener('change', () => { if (!motion.checked) button.classList.remove('is-shining'); });
})();
