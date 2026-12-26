(() => {
  const $ = selector => document.querySelector(selector);
  const nav = $('nav');
  const header = $('header');
  const footer = $('footer');

  const reduced = window.motionState = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion() {
    document.documentElement.classList.toggle('motion', !reduced.matches);
  }
  setMotion();
  reduced.addEventListener('change', setMotion);
  $('.filters').hidden = false;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.card')];
  const coversInStack = cards.filter(card => card.classList.contains('lead'));
  const projectRow = $('.project-row');
  const modal = $('dialog');
  const sheet = $('.sheet');
  const barActions = $('.case-bar-actions');
  let active, origin, scrollFrame;

  const stage = $('.stage'), thesis = $('.thesis');
  const heroKicker = $('.hero-kicker'), heroCta = $('.hero-cta'), scrollHint = $('.scroll-hint');
  const scene = $('.scene'), light = $('#light'), stack = $('.stack');
  const [left, dash, right] = document.querySelectorAll('h1 > span');
  const caseButton = $('.nav-case');
  const caseTitle = $('.nav-title'), thumb = $('.nav-thumb');
  const mobile = matchMedia('(max-width:767px)');
  const stableViewport = matchMedia('(max-width:767px), (hover:none) and (pointer:coarse)');
  const clamp = value => Math.max(0, Math.min(1, value));
  function ramp(value, from, to) {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  }
  for (const part of [left, dash, right]) part.setAttribute('aria-hidden','true');
  const contactScene = $('.contact-scene');
  const sky = $('#sky');
  const contactDuration = 760, lastDelay = 390;
  // Align both ends of the stagger so reversing preserves order and partial frames.
  const contactAnimations = [
    ['.contact-role', 0], ['.contact-intro', 80], ['.contact-mail', 160],
    ['.contact-channels', 230], ['.resumes', 290], ['.edges', 350], ['.contact-brand', lastDelay]
  ].map(([selector, delay]) => {
    const animation = contactScene.querySelector(selector).animate([
      {opacity: 0, transform: 'translateY(22px)', filter: 'blur(7px)'},
      {opacity: 1, transform: 'none', filter: 'none'}
    ], {duration: contactDuration, delay, endDelay: lastDelay - delay,
        easing: 'cubic-bezier(.42,0,.58,1)', fill: 'backwards'});
    animation.pause();
    animation.currentTime = 0;
    return animation;
  });
  let shrink = 1, contactReduced = false;
  contactScene.style.transform = "scale(.8)";
  contactScene.style.borderRadius = "10px";
  function updateContacts(footTop, time, viewportHeight) {
    const target = reduced.matches ? 0 : ramp(footTop / viewportHeight, .06, .78);
    if (shrink !== target) {
      const dt = Math.min(64, time - lastScrollTime);
      shrink += (target - shrink) * (1 - Math.exp(-dt / 65));
      if (reduced.matches || Math.abs(target - shrink) < .001) shrink = target;
      else scheduleScroll();
      contactScene.style.transform = shrink ? 'scale(' + (1 - .2 * shrink) + ')' : '';
      contactScene.style.borderRadius = (10 * shrink) + 'px';
      sky.style.setProperty('--contact-progress', 1 - shrink);
      sky.dispatchEvent(new CustomEvent('contactprogress', {detail: 1 - shrink}));
    }
    // Start the text at 96% width, while the last part of the expansion is still visible.
    const expanded = shrink <= .2 || footer.contains(document.activeElement);
    if (contactScene.classList.contains('expanded') === expanded && contactReduced === reduced.matches) return;
    contactReduced = reduced.matches;
    contactScene.classList.toggle('expanded', expanded);
    for (const animation of contactAnimations) {
      const end = contactDuration + lastDelay;
      if (contactReduced) {
        animation.pause();
        animation.currentTime = end;
      } else {
        animation.playbackRate = expanded ? 1 : -1;
        if (expanded ? animation.currentTime < end : animation.currentTime > 0) animation.play();
      }
    }
  }
  footer.addEventListener('focusin', () => {
    if (!contactScene.classList.contains('expanded')) {
      footer.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  });
  // Native sticky positioning provides the timeline, including touch and reverse scrolling.
  function animateIntro(progress, width, height) {
    const introFade = 1 - ramp(progress, 0, .14);
    const splitAt = ramp(progress, 0, .26);
    const depart = ramp(progress, .68, .92);
    const exit = ramp(progress, .68, .88);
    const vertical = mobile.matches && height >= 490;
    // Align unequal phrases to the side columns, independent of their initial widths.
    const scale = 1 - splitAt * (vertical ? .49 : .65);
    const move = (el, sign) => {
      const title = el.parentElement;
      const offset = vertical
        ? el.offsetTop + el.offsetHeight / 2 - title.offsetHeight / 2
        : el.offsetLeft + el.offsetWidth / 2 - title.offsetWidth / 2;
      const span = vertical ? height : width;
      const target = sign * span * ((vertical ? .29 : .358) * splitAt + .26 * depart);
      const px = target - offset * splitAt;
      const dy = (title.offsetHeight / 2 - el.offsetTop - el.offsetHeight / 2) * splitAt;
      return 'translate3d(' + (vertical ? '0,' + px + 'px' : px + 'px,' + dy + 'px') + ',0) scale(' + scale + ')';
    };
    left.style.transform = move(left, -1);
    right.style.transform = move(right, 1);
    dash.style.opacity = 1 - ramp(progress, 0, .08);
    left.style.opacity = right.style.opacity = 1 - depart;
    if (heroKicker) heroKicker.style.opacity = introFade;
    if (heroCta) {
      heroCta.style.opacity = introFade;
      heroCta.style.pointerEvents = introFade > .1 ? '' : 'none';
    }
    if (scrollHint) {
      scrollHint.style.opacity = introFade;
      scrollHint.style.pointerEvents = introFade > .1 ? '' : 'none';
    }
    // Keep the rays in place while reading. Restore the light as the words
    // leave, then let the entire scene recede into the white page.
    const focus = ramp(progress, 0, .16) * (1 - ramp(progress, .78, .92));
    const shrink = ramp(progress, .78, 1);
    scene.style.transform = shrink ? 'scale(' + (1 - .2 * shrink) + ')' : '';
    scene.style.borderRadius = shrink ? '10px' : '';
    light.dispatchEvent(new CustomEvent('sceneprogress', {detail: {progress, focus}}));
    const enter = ramp(progress, .18, .42);
    const offset = vertical ? .07 : .28;
    thesis.style.opacity = (1 - exit) * ramp(progress, .18, .28);
    thesis.style.transform = 'translateY(' + ((1 - enter) * offset - exit * Math.min(.28, offset)) * height + 'px)';
  }

  let featured = null;
  let closeNavMenu = () => {};
  // Preload and decode all case logos (+ Ozon badge pattern) so the header never flashes empty.
  const logoCache = new Map();
  function preloadAsset(src) {
    if (!src || logoCache.has(src)) return;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.src = src;
    img.decode?.().catch(() => {});
    logoCache.set(src, img);
  }
  cards.forEach(c => { if (c.dataset.logoSrc) preloadAsset(c.dataset.logoSrc); });
  preloadAsset('assets/ozon-pattern.svg');

  function feature(card) {
    if (featured === card) return;
    if (card) closeNavMenu();
    featured?.classList.remove('is-featured');
    featured = card;
    featured?.classList.add('is-featured');
    nav.classList.toggle('in-work', !!card);
    if (card?.dataset.id === 'unitess') caseButton.removeAttribute('aria-haspopup');
    else caseButton.setAttribute('aria-haspopup','dialog');
    caseButton.tabIndex = card ? 0 : -1;
    caseButton.setAttribute('aria-hidden', String(!card));
    if (!card) {
      nav.classList.remove('pale');
      delete nav.dataset.logoProject;
      if (document.activeElement === caseButton) caseButton.blur();
      return;
    }
    const title = card.dataset.name;
    nav.classList.toggle('pale', card.dataset.id === 'travel');
    const logo = card.dataset.logoSrc;
    thumb.replaceChildren();
    if (logo) {
      nav.dataset.logoProject = card.dataset.id;
      let mini = logoCache.get(logo);
      if (mini) {
        mini = mini.cloneNode(false);
      } else {
        mini = new Image();
        mini.alt = '';
        mini.src = logo;
      }
      thumb.append(mini);
    } else {
      delete nav.dataset.logoProject;
    }
    const description = card.dataset.description;
    $('.nav-description').textContent = description;
    caseButton.setAttribute('aria-label', [title, description, 'Открыть кейс'].join(' '));
    caseTitle.textContent = title;
    if (!reduced.matches) {
      caseButton.classList.remove('is-changing');
      void caseButton.offsetWidth;
      caseButton.classList.add('is-changing');
    } else {
      caseButton.classList.remove('is-changing');
    }

    nav.style.setProperty('--case-size', (logo ? 360 : 332) + 'px');
  }
  // Let keyboard users reach the full menu even when a case is featured.
  const links = $('.nav-links');
  links.addEventListener('focusin', e => nav.classList.toggle('keyboard', e.target.matches(':focus-visible')));
  links.addEventListener('focusout', () => nav.classList.remove('keyboard'));

  // Homepage dropdown menu (same Unitess open/close behavior).
  const navMenuToggle = $('.nav-menu-toggle');
  const navMenu = $('#nav-menu');
  if (navMenuToggle && navMenu) {
    function setNavMenuOpen(open) {
      if (!open && navMenu.contains(document.activeElement)) {
        navMenuToggle.focus({preventScroll: true});
      }
      nav.toggleAttribute('data-menu-open', open);
      navMenu.inert = !open;
      navMenu.setAttribute('aria-hidden', String(!open));
      navMenuToggle.setAttribute('aria-expanded', String(open));
      navMenuToggle.setAttribute('aria-label', open ? 'Закрыть меню разделов' : 'Открыть меню разделов');
    }
    setNavMenuOpen(false);
    closeNavMenu = () => setNavMenuOpen(false);
    navMenuToggle.addEventListener('click', () => setNavMenuOpen(!nav.hasAttribute('data-menu-open')));
    document.addEventListener('click', event => {
      if (navMenuToggle.contains(event.target)) return;
      if (!nav.contains(event.target) || event.target.closest('#nav-menu a')) setNavMenuOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.hasAttribute('data-menu-open')) {
        setNavMenuOpen(false);
        navMenuToggle.focus({preventScroll: true});
      }
    });
    nav.addEventListener('focusout', event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget) && !navMenuToggle.contains(event.relatedTarget)) setNavMenuOpen(false);
    });
  }
  caseButton.addEventListener('click', () => {
    if (featured?.dataset.id === 'unitess') location.assign(featured.href);
    else if (featured) show(featured);
  });

  let visualProgress, lastScrollTime = 0, pastHero = false, inFooter = false, isOnPaper = null;
  function updateScroll(time) {
    scrollFrame = null;
    const w = stage.clientWidth, h = stage.clientHeight;
    const bounds = header.getBoundingClientRect();
    const progress = reduced.matches ? 0 : clamp(-bounds.top / Math.max(1, bounds.height - h));
    const footTop = footer.getBoundingClientRect().top;
    // The same stable height drives scroll-linked states when browser bars move.
    const viewportHeight = stableViewport.matches ? h : innerHeight;
    updateContacts(footTop, time, viewportHeight);

    const line = viewportHeight / 2;
    const gallery = stack.getBoundingClientRect();
    const frames = [];
    let current = null;
    if (gallery.top <= viewportHeight && gallery.bottom > 0) {
      // Only a full-size cover takes over the navigation.
      for (const card of coversInStack) {
        if (card.hidden) continue;
        const rect = card.getBoundingClientRect();
        if (rect.top > viewportHeight) break;
        if (rect.top <= line && gallery.bottom > line) current = card;
        if (rect.bottom < 0) continue;
        const image = card.querySelector('.frame:not(.logo) img');
        if (image && !mobile.matches && !reduced.matches) {
          const overflow = image.offsetHeight - image.parentNode.clientHeight;
          const amount = ramp(viewportHeight - rect.top, viewportHeight * .66, viewportHeight * .5 + rect.height);
          frames.push([image, -Math.max(0, overflow) * amount]);
        }
      }
    }
    feature(current);
    // Keep the contact shortcut visible over large covers only.
    const action = $('.contact-link');
    const art = current?.querySelector('.frame');
    action.classList.toggle('obstructs', !!current && !art);

    if (bounds.bottom > 0) {
      // Filter coarse wheel steps without intercepting native scroll, anchors or gestures.
      const dt = Math.min(64, time - lastScrollTime);
      const ease = 1 - Math.exp(-dt / 84);
      if (visualProgress == null || reduced.matches || Math.abs(visualProgress - progress) > .42) {
        visualProgress = progress;
      }
      visualProgress += (progress - visualProgress) * ease;
      if (Math.abs(progress - visualProgress) < .0005) visualProgress = progress;
      else scheduleScroll();
      animateIntro(visualProgress, w, h);
    }
    // Hysteresis prevents nav from flickering at hero/light and light/footer edges.
    if (!pastHero && (bounds.bottom <= 40 || visualProgress >= 0.90)) pastHero = true;
    else if (pastHero && bounds.bottom >= 68 && visualProgress <= 0.84) pastHero = false;
    if (!inFooter && footTop <= 40) inFooter = true;
    else if (inFooter && footTop >= 68) inFooter = false;
    const onPaper = pastHero && !inFooter;
    if (onPaper !== isOnPaper) {
      isOnPaper = onPaper;
      nav.classList.toggle('on-paper', onPaper);
    }
    lastScrollTime = time;
    for (const [image, y] of frames) image.style.setProperty('--pan', y + 'px');
  }
  function scheduleScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  addEventListener('scroll', scheduleScroll, {passive:true});
  addEventListener('resize', scheduleScroll);
  reduced.addEventListener('change', scheduleScroll);
  mobile.addEventListener('change', () => {
    cards.forEach(card => card.querySelector('img')?.style.removeProperty('--pan'));
    scheduleScroll();
  });
  document.fonts.ready.then(scheduleScroll);
  document.addEventListener('load', scheduleScroll, true);

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.proof, .work-head, .steps article, .experience li').forEach(el => reveal.observe(el));

  const covers = new IntersectionObserver(entries => {
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      if (isIntersecting) target.classList.add('reveal');
      else if (boundingClientRect.top >= innerHeight) target.classList.remove('reveal', 'filter-entered');
    }
  });

  function readTrack() {
    const current = new URL(location.href).searchParams.get('track');
    if (current === 'b2b') return 'products';
    if (current === 'web') return 'sites';
    return ['products','sites','graphics'].includes(current) ? current : 'all';
  }
  const filterGroup = $('.filters');
  const filterSlider = document.createElement('span');
  filterSlider.className = 'filter-slider';
  filterSlider.setAttribute('aria-hidden', 'true');
  filterGroup.append(filterSlider);
  function alignFilterSlider() {
    const selected = filterGroup.querySelector('[aria-pressed="true"]');
    if (!selected || !selected.offsetWidth) return;
    filterSlider.style.width = selected.offsetWidth + 'px';
    filterSlider.style.transform = 'translateX(' + selected.offsetLeft + 'px)';
    filterGroup.classList.add('has-slider');
  }
  new ResizeObserver(alignFilterSlider).observe(filterGroup);
  document.fonts.ready.then(alignFilterSlider);

  let currentTrack, filterTimer, filterAnimations = [];
  function cardsInViewport() {
    return cards.filter(card => {
      if (card.hidden) return false;
      const rect = card.getBoundingClientRect();
      return rect.width && rect.bottom > 0 && rect.top < innerHeight;
    });
  }
  function stopFilterMotion() {
    clearTimeout(filterTimer);
    filterTimer = null;
    filterAnimations.forEach(animation => animation.cancel());
    filterAnimations = [];
  }
  function filter(track, animate = false) {
    stopFilterMotion();
    for (const button of filters) button.setAttribute('aria-pressed', button.dataset.filter === track);
    alignFilterSlider();
    if (currentTrack === track) return;
    function apply() {
      filterTimer = null;
      filterAnimations.forEach(animation => animation.cancel());
      filterAnimations = [];
      currentTrack = track;
      for (const card of cards) {
        card.hidden = track !== 'all' && !card.dataset.track.split(' ').includes(track);
        covers.unobserve(card);
        card.classList.remove('reveal', 'filter-entered');
        if (!card.hidden) covers.observe(card);
      }
      projectRow.hidden = !projectRow.querySelector('.card:not([hidden])');
      if (animate && !reduced.matches) {
        cardsInViewport().forEach((card, index) => {
          card.classList.add('reveal', 'filter-entered');
          filterAnimations.push(card.animate(
            [{opacity:0, translate:'0 10px'}, {opacity:1, translate:'none'}],
            {duration:420, delay:Math.min(index * 35, 105), easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'}
          ));
        });
      }
      scheduleScroll();
    }
    const outgoing = animate && !reduced.matches ? cardsInViewport() : [];
    if (!outgoing.length) { apply(); return; }
    filterAnimations = outgoing.map(card => card.animate(
      [{opacity:1}, {opacity:0}],
      {duration:120, easing:'ease-in', fill:'forwards'}
    ));
    filterTimer = setTimeout(apply, 120);
  }
  filters.forEach(button => button.addEventListener('click', () => {
    const track = button.dataset.filter;
    if (button.getAttribute('aria-pressed') === 'true') return;
    const url = new URL(location.href);
    if (track === 'all') url.searchParams.delete('track');
    else url.searchParams.set('track', track);
    url.hash = 'work';
    // Some browsers only allow fragment changes in a local file preview.
    try { history.pushState({track}, '', url); } catch { /* The filter still works offline. */ }
    filter(track, true);
  }));
  document.querySelectorAll('[data-track-cta]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const track = link.dataset.trackCta;
    if (!track) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('track', track);
    url.hash = 'work';
    try { history.pushState({track}, '', url); } catch { /* The filter still works offline. */ }
    filter(track, true);
    $('#work').scrollIntoView();
  }));
  filter(readTrack());
  if (readTrack() !== 'all' && (!location.hash || location.hash === '#work')) {
    requestAnimationFrame(() => $('#work').scrollIntoView());
  }

  const scrollArea = $('.case-scroll');
  const rail = $('.case-rail');
  const handle = $('.case-thumb');

  // Native scrolling keeps wheel, touch and keyboard behaviour in sync.
  function positionHandle() {
    const range = scrollArea.scrollHeight - scrollArea.clientHeight;
    if (range <= 0) return;
    const progress = Math.max(0, Math.min(1, scrollArea.scrollTop / range));
    handle.style.transform = 'translateY(' + progress * (rail.clientHeight - handle.offsetHeight) + 'px)';
  }
  function measureScroll() {
    const fraction = scrollArea.clientHeight / scrollArea.scrollHeight;
    rail.hidden = !modal.open || fraction >= 1;
    if (rail.hidden) return;
    handle.style.height = Math.max(36, rail.clientHeight * fraction) + 'px';
    positionHandle();
  }
  const resize = new ResizeObserver(measureScroll);
  resize.observe(scrollArea);
  resize.observe(sheet);
  scrollArea.addEventListener('scroll', positionHandle, {passive: true});

  let grabOffset;
  function dragHandle(event) {
    if (!rail.hasPointerCapture(event.pointerId)) return;
    const travel = rail.clientHeight - handle.offsetHeight;
    if (travel <= 0) return;
    const offset = event.clientY - rail.getBoundingClientRect().top - grabOffset;
    scrollArea.scrollTop = offset / travel * (scrollArea.scrollHeight - scrollArea.clientHeight);
  }
  rail.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    grabOffset = event.target === handle
      ? event.clientY - handle.getBoundingClientRect().top
      : handle.offsetHeight / 2;
    rail.setPointerCapture(event.pointerId);
    dragHandle(event);
  });
  rail.addEventListener('pointermove', dragHandle);

  const visibleCards = () => cards.filter(card => !card.hidden);
  function stepCase(direction) {
    const list = visibleCards();
    show(list[(list.indexOf(active) + direction + list.length) % list.length]);
  }
  $('#prev-case').addEventListener('click', () => stepCase(-1));
  $('#next-case').addEventListener('click', () => stepCase(1));

  const pointer = $('.project-pointer');
  const portfolio = $('#work');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let lastPointerX = -1, lastPointerY = -1, pointerScrollRaf = 0;
  function hidePointer() {
    stack.classList.remove('tracking');
    pointer.classList.remove('visible');
  }
  function positionPointer(clientX, clientY) {
    const {offsetWidth:w,offsetHeight:h} = pointer;
    const onRight = clientX + w + 20 < innerWidth;
    const px = onRight ? clientX + 16 : clientX - w - 16;
    const py = Math.min(innerHeight - h - 6, Math.max(6, clientY - h / 2));
    pointer.style.setProperty('--pointer-origin', onRight ? 'left center' : 'right center');
    pointer.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
    if (!pointer.classList.contains('visible')) {
      stack.classList.add('tracking');
      pointer.classList.add('visible');
    }
  }
  function followCover(event) {
    if (event.pointerType !== 'mouse' || !mouse.matches || modal.open) {
      lastPointerX = lastPointerY = -1;
      return hidePointer();
    }
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    if (!event.target.closest('.card .frame, .card .tile-cover')) return hidePointer();
    positionPointer(lastPointerX, lastPointerY);
  }
  function syncPointerOnScroll() {
    pointerScrollRaf = 0;
    if (!mouse.matches || modal.open || lastPointerX < 0 || lastPointerY < 0) return hidePointer();
    const el = document.elementFromPoint(lastPointerX, lastPointerY);
    if (!el || !el.closest('#work .card .frame, #work .card .tile-cover')) return hidePointer();
    positionPointer(lastPointerX, lastPointerY);
  }
  portfolio.addEventListener('pointerover', followCover);
  portfolio.addEventListener('pointermove', followCover, {passive:true});
  portfolio.addEventListener('pointerleave', () => { lastPointerX = lastPointerY = -1; hidePointer(); });
  portfolio.addEventListener('pointercancel', () => { lastPointerX = lastPointerY = -1; hidePointer(); });
  addEventListener('scroll', () => {
    if (!pointerScrollRaf && lastPointerX >= 0 && mouse.matches && !modal.open) {
      pointerScrollRaf = requestAnimationFrame(syncPointerOnScroll);
    }
  }, {passive:true, capture:true});
  addEventListener('blur', () => { lastPointerX = lastPointerY = -1; hidePointer(); });
  document.addEventListener('keydown', hidePointer);
  mouse.addEventListener('change', hidePointer);

  function caseUrl(card) {
    const url = new URL(location.href);
    url.hash = 'case/' + card.dataset.id;
    return url;
  }

  function show(card, updateUrl = true) {
    if (updateUrl) {
      try {
        if (modal.open) history.replaceState(history.state, '', caseUrl(card));
        else history.pushState({caseOpenedHere: true}, '', caseUrl(card));
      } catch { /* The popup can still open in a local preview. */ }
    }
    hidePointer();
    active = card;
    sheet.replaceChildren($('#case-' + card.dataset.id).content.cloneNode(true));
    // Keep the close button in place while replacing the previous project's links.
    barActions.querySelector('.project-actions')?.remove();
    const actions = sheet.querySelector('.project-actions');
    if (actions?.childElementCount) barActions.prepend(actions);
    else actions?.remove();
    // Reuse the responsive cover and load the original only when the viewer opens.
    const zoom = sheet.querySelector('.zoom');
    if (zoom) {
      const art = card.querySelector('picture').cloneNode(true);
      art.className = 'case-picture';
      const image = art.querySelector('img');
      image.removeAttribute('style');
      image.alt = zoom.dataset.alt;
      image.loading = 'eager';
      for (const el of art.querySelectorAll('[sizes]')) {
        el.sizes = '(max-width: 767px) calc(100vw - 64px), min(78vw, 820px)';
      }
      zoom.prepend(art);
    }
    const list = visibleCards();
    const pos = list.indexOf(card);
    $('#case-position').textContent = (pos + 1) + ' из ' + list.length;
    $('#prev-case').hidden = $('#next-case').hidden = $('#next').hidden = list.length === 1;
    const nextButton = $('#next');
    const nextLabel = pos === list.length - 1 ? 'К первому проекту' : 'Далее — ' + list[pos+1].dataset.name;
    nextButton.classList.add('ai-trigger');
    nextButton.innerHTML = '';
    nextButton.append(document.createTextNode(nextLabel));
    nextButton.insertAdjacentHTML('beforeend', '<svg aria-hidden="true" class="ai-icon ai-arrow-right" fill="none" focusable="false" height="16" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>');
    $('#next-case').setAttribute('aria-label','Следующий проект — ' + list[(pos+1)%list.length].dataset.name);
    $('#prev-case').setAttribute('aria-label','Предыдущий проект — ' + list[(pos+list.length-1)%list.length].dataset.name);
    if (!modal.open) {
      origin = document.activeElement.closest('.nav-case, .card') || card;
      document.documentElement.classList.add('locked');
      modal.showModal();
    }
    scrollArea.scrollTop = 0;
    measureScroll();
    $('#close').focus({preventScroll:true});
  }
  for (const item of cards) {
    if (item.dataset.id === 'unitess') continue;
    item.setAttribute('aria-haspopup','dialog');
    item.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      item.focus({preventScroll:true});
      show(item);
    });
  }

  function syncCaseUrl() {
    const card = cards.find(item => caseUrl(item).hash === location.hash);
    const track = readTrack();
    filter(card && track !== 'all' && !card.dataset.track.split(' ').includes(track) ? 'all' : track);
    if (!card) {
      if (modal.open) modal.close();
      return;
    }
    if (modal.open && active === card) return;
    if (!modal.open) card.scrollIntoView({block: 'center', inline: 'nearest', behavior: 'instant'});
    show(card, false);
  }
  addEventListener('popstate', syncCaseUrl);
  addEventListener('hashchange', syncCaseUrl);

  function closeCase() {
    modal.close();
    if (location.hash !== caseUrl(active).hash) return;
    if (history.state?.caseOpenedHere) {
      const returning = origin;
      addEventListener('popstate', () => requestAnimationFrame(() => {
        if (!modal.open && returning && !returning.hidden) returning.focus({preventScroll:true});
      }), {once:true});
      history.back();
    }
    else {
      const url = new URL(location.href);
      url.hash = 'work';
      history.replaceState(history.state, '', url);
    }
  }
  function dismiss() {
    if (!modal.open || modal.classList.contains('closing')) return;
    if (reduced.matches || !modal.animate) return closeCase();
    modal.classList.add('closing');
    const exit = modal.animate([
      {opacity: 0, transform: 'translateY(22px) scale(.965)'}
    ], {duration: 230, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards'});
    exit.onfinish = () => {
      if (modal.classList.contains('closing')) closeCase();
      exit.cancel();
    };
  }
  $('#close').addEventListener('click', dismiss);
  modal.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  function outside(event) {
    const rect = modal.getBoundingClientRect();
    return event.target === modal && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom);
  }
  let backdropPress = false;
  modal.addEventListener('pointerdown', event => { backdropPress = outside(event); });
  modal.addEventListener('click', event => {
    if (backdropPress && outside(event)) dismiss();
    backdropPress = false;
  });
  modal.addEventListener('close', () => {
    modal.classList.remove('closing');
    document.documentElement.classList.remove('locked');
    barActions.querySelector('.project-actions')?.remove();
    sheet.replaceChildren();
    if (reach) {
      reach = false;
      footer.focus({preventScroll:true});
      footer.scrollIntoView({behavior:'instant'});
    } else if (origin && !origin.hidden) origin.focus({preventScroll:true});
  });
  let reach = false;
  const viewer = $('#viewer');
  const viewerStage = viewer.querySelector('.gallery-viewer-stage');
  const viewerVeil = viewer.querySelector('.gallery-veil');
  const viewerClose = viewer.querySelector('.gallery-close');
  const viewerEase = 'cubic-bezier(.22,1,.36,1)';
  let viewerMorphs = [], viewerToken = 0, viewerClosing = false, viewerOrigin = null, viewerLoadToken = 0;
  function revealCaseOrigin() {
    viewerOrigin?.classList.remove('is-viewer-origin');
  }
  function hideCaseOrigin(el) {
    revealCaseOrigin();
    if (el) el.classList.add('is-viewer-origin');
  }
  function settleViewerMorph() {
    ++viewerToken;
    viewerMorphs.forEach(a => a.cancel());
    viewerMorphs = [];
    viewer.classList.remove('is-opening', 'is-closing');
  }
  function animateViewerMorph(el, frames, duration) {
    const anim = el.animate(frames, {duration, easing: viewerEase, fill: 'both'});
    viewerMorphs.push(anim);
    return anim;
  }
  function awaitViewerMorph(token, callback) {
    Promise.all(viewerMorphs.map(a => a.finished.catch(() => {}))).then(() => {
      if (token === viewerToken) callback();
    });
  }
  function viewerTransformToRect(target, rect) {
    const host = viewerStage.getBoundingClientRect();
    const w = target.offsetWidth, h = target.offsetHeight;
    return 'translate3d(' + (rect.x + rect.width / 2 - host.x - host.width / 2) + 'px,' +
      (rect.y + rect.height / 2 - host.y - host.height / 2) + 'px,0) scale(' +
      (rect.width / w) + ',' + (rect.height / h) + ')';
  }
  function rectInViewport(rect) {
    return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 &&
      rect.left < innerWidth && rect.top < innerHeight;
  }
  function openViewer(zoom) {
    if (viewer.open) return;
    viewerOrigin = zoom;
    viewerClosing = false;
    settleViewerMorph();
    const sourceImg = zoom.querySelector('img');
    const rect = zoom.getBoundingClientRect();
    const sourceRect = sourceImg?.getBoundingClientRect() || rect;
    const radius = getComputedStyle(zoom).borderRadius;
    const ratio = sourceImg?.naturalWidth && sourceImg?.naturalHeight
      ? sourceImg.naturalWidth / sourceImg.naturalHeight
      : (sourceRect.width && sourceRect.height ? sourceRect.width / sourceRect.height : 1);
    const fullSrc = zoom.dataset.src;
    const initialSrc = sourceImg?.currentSrc || fullSrc;
    const image = document.createElement('img');
    image.className = 'gallery-media';
    image.alt = zoom.dataset.alt || '';
    image.decoding = 'async';
    image.loading = 'eager';
    image.src = initialSrc;
    const loadId = ++viewerLoadToken;
    if (fullSrc && fullSrc !== initialSrc) {
      const full = new Image();
      full.onload = () => {
        if (loadId !== viewerLoadToken || !viewer.open || !image.isConnected) return;
        if (full.naturalWidth && full.naturalHeight) {
          viewerStage.style.setProperty('--work-ratio', full.naturalWidth / full.naturalHeight);
        }
        image.src = fullSrc;
      };
      full.src = fullSrc;
    }
    viewerStage.style.setProperty('--work-ratio', ratio);
    viewerStage.replaceChildren(image);
    if (!reduced.matches) viewer.classList.add('is-opening');
    viewer.showModal();
    viewerClose.focus({preventScroll: true});
    if (reduced.matches) {
      revealCaseOrigin();
      return;
    }
    const token = ++viewerToken;
    animateViewerMorph(viewerVeil, [{opacity: 0}, {opacity: 1}], 480);
    if (rectInViewport(rect) && image.offsetWidth && image.offsetHeight) {
      hideCaseOrigin(zoom);
      const insetX = Math.max(0, (sourceRect.width - rect.width) / 2 / sourceRect.width * 100);
      const insetY = Math.max(0, (sourceRect.height - rect.height) / 2 / sourceRect.height * 100);
      const openingRadius = parseFloat(radius) * image.offsetWidth / sourceRect.width;
      animateViewerMorph(image, [
        {transform: viewerTransformToRect(image, sourceRect), clipPath: 'inset(' + insetY + '% ' + insetX + '% round ' + openingRadius + 'px)'},
        {transform: 'translate3d(0,0,0) scale(1)', clipPath: 'inset(0% 0% round 0px)'}
      ], 570);
    } else {
      animateViewerMorph(viewerStage, [{opacity: 0}, {opacity: 1}], 420);
    }
    awaitViewerMorph(token, settleViewerMorph);
  }
  function closeViewer() {
    if (!viewer.open || viewerClosing) return;
    viewerClosing = true;
    const mediaEl = viewerStage.querySelector('.gallery-media');
    if (reduced.matches) {
      viewer.close();
      return;
    }
    const rect = viewerOrigin?.isConnected ? viewerOrigin.getBoundingClientRect() : null;
    const canReturn = mediaEl && rect && rectInViewport(rect) && mediaEl.offsetWidth && mediaEl.offsetHeight;
    const fromTransform = mediaEl ? getComputedStyle(mediaEl).transform : 'none';
    const startOpacity = getComputedStyle(viewerVeil).opacity;
    settleViewerMorph();
    viewer.classList.add('is-closing');
    const token = ++viewerToken;
    if (canReturn) {
      hideCaseOrigin(viewerOrigin);
      animateViewerMorph(mediaEl, [
        {transform: fromTransform, borderRadius: '0px'},
        {transform: viewerTransformToRect(mediaEl, rect), borderRadius: getComputedStyle(viewerOrigin).borderRadius}
      ], 450);
    } else {
      animateViewerMorph(viewerStage, [{opacity: 1}, {opacity: 0}], 320);
    }
    animateViewerMorph(viewerVeil, [{opacity: startOpacity}, {opacity: 0}], canReturn ? 450 : 320);
    awaitViewerMorph(token, () => viewer.close());
  }
  viewerClose.addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', e => {
    e.preventDefault();
    closeViewer();
  });
  viewer.addEventListener('close', () => {
    ++viewerLoadToken;
    settleViewerMorph();
    revealCaseOrigin();
    viewerClosing = false;
    viewerStage.replaceChildren();
    const returnTarget = viewerOrigin;
    viewerOrigin = null;
    if (returnTarget?.isConnected) returnTarget.focus({preventScroll: true});
  });
  viewerStage.addEventListener('dragstart', e => e.preventDefault());
  sheet.addEventListener('click', e => {
    if (e.target.id === 'next') stepCase(1);
    if (e.target.closest('.reach')) {
      e.preventDefault();
      reach = true;
      history.replaceState(null, '', '#contacts');
      modal.close();
    }
    const zoom = e.target.closest('.zoom');
    if (zoom) openViewer(zoom);
  });
  document.documentElement.classList.add('interactive');
  syncCaseUrl();
  const copy = $('#copy'), feedback = $('#feedback');
  copy.hidden = false;
  let timer;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText($('#email').href.slice(7));
      feedback.textContent = 'Адрес скопирован';
      timer = setTimeout(() => feedback.textContent = '', 3500);
    } catch {
      feedback.textContent = 'Не удалось скопировать. Выделите адрес и скопируйте его вручную.';
      getSelection()?.selectAllChildren($('#email span'));
    }
  });
})();


/* Cover parallax is independent of the custom cursor and scroll animations. */
(() => {
  const work = document.querySelector('#work');
  if (!work) return;
  const motion = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let active = null, mousePosition = null, raf = 0, lastTime = 0, hitDirty = false;
  let curX = 0, curY = 0, curZ = 1;
  let tgtX = 0, tgtY = 0, tgtZ = 1;
  let rect = null, maxX = 6, maxY = 5;

  function applyTransform() {
    if (!active) return;
    active.style.setProperty('--hover-x', curX.toFixed(3) + 'px');
    active.style.setProperty('--hover-y', curY.toFixed(3) + 'px');
    active.style.setProperty('--hover-zoom', curZ.toFixed(4));
  }

  function clearActive(immediate) {
    if (!active) return;
    active.classList.remove('cover-hover');
    if (immediate) {
      active.style.removeProperty('--hover-x');
      active.style.removeProperty('--hover-y');
      active.style.removeProperty('--hover-zoom');
      active = null;
      curX = curY = tgtX = tgtY = 0;
      curZ = tgtZ = 1;
      return;
    }
    tgtX = 0;
    tgtY = 0;
    tgtZ = 1;
    startLoop();
  }

  function refreshHit() {
    hitDirty = false;
    if (!motion.matches || !mousePosition || document.querySelector('dialog[open]')) {
      clearActive(false);
      return;
    }
    const target = document.elementFromPoint(mousePosition.clientX, mousePosition.clientY);
    const cover = target?.closest('#work .card .frame, #work .card .tile-cover');
    if (!cover) {
      clearActive(false);
      return;
    }
    if (active !== cover) {
      if (active) {
        active.classList.remove('cover-hover');
        active.style.removeProperty('--hover-x');
        active.style.removeProperty('--hover-y');
        active.style.removeProperty('--hover-zoom');
        curX = curY = 0;
        curZ = 1;
      }
      active = cover;
      active.classList.add('cover-hover');
      const image = cover.querySelector('img');
      maxX = image ? Math.min(6, image.offsetWidth * 0.009) : 6;
      maxY = image ? Math.min(5, image.offsetHeight * 0.009) : 5;
    }
    rect = active.getBoundingClientRect();
    const nx = rect.width ? Math.max(-1, Math.min(1, 2 * (mousePosition.clientX - rect.left) / rect.width - 1)) : 0;
    const ny = rect.height ? Math.max(-1, Math.min(1, 2 * (mousePosition.clientY - rect.top) / rect.height - 1)) : 0;
    tgtX = nx * maxX;
    tgtY = ny * maxY;
    tgtZ = 1.0225;
  }

  function tick(now) {
    raf = 0;
    if (hitDirty) refreshHit();
    if (!active) return;

    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;
    const speed = active.classList.contains('cover-hover') ? 10 : 7;
    const k = 1 - Math.exp(-dt * speed);

    curX += (tgtX - curX) * k;
    curY += (tgtY - curY) * k;
    curZ += (tgtZ - curZ) * k;

    const dx = Math.abs(tgtX - curX);
    const dy = Math.abs(tgtY - curY);
    const dz = Math.abs(tgtZ - curZ);

    if (dx < 0.02 && dy < 0.02 && dz < 0.0002) {
      curX = tgtX;
      curY = tgtY;
      curZ = tgtZ;
      applyTransform();
      if (!active.classList.contains('cover-hover')) {
        active.style.removeProperty('--hover-x');
        active.style.removeProperty('--hover-y');
        active.style.removeProperty('--hover-zoom');
        active = null;
      }
      lastTime = 0;
      return;
    }

    applyTransform();
    raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function scheduleHit() {
    hitDirty = true;
    startLoop();
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') { mousePosition = null; clearActive(true); return; }
    mousePosition = {clientX: event.clientX, clientY: event.clientY};
    if (!motion.matches) { clearActive(true); return; }
    if (active && rect && !hitDirty) {
      const over = mousePosition.clientX >= rect.left && mousePosition.clientX <= rect.right &&
        mousePosition.clientY >= rect.top && mousePosition.clientY <= rect.bottom;
      if (over && active.classList.contains('cover-hover')) {
        const nx = Math.max(-1, Math.min(1, 2 * (mousePosition.clientX - rect.left) / rect.width - 1));
        const ny = Math.max(-1, Math.min(1, 2 * (mousePosition.clientY - rect.top) / rect.height - 1));
        tgtX = nx * maxX;
        tgtY = ny * maxY;
        tgtZ = 1.0225;
        startLoop();
        return;
      }
    }
    scheduleHit();
  }, {passive:true});

  window.addEventListener('scroll', scheduleHit, {passive:true,capture:true});
  window.addEventListener('resize', () => { rect = null; scheduleHit(); }, {passive:true});
  document.documentElement.addEventListener('pointerleave', () => { mousePosition = null; clearActive(false); });
  work.addEventListener('pointerleave', () => { mousePosition = null; clearActive(false); });
  work.addEventListener('pointercancel', () => { mousePosition = null; clearActive(false); });
  window.addEventListener('blur', () => { mousePosition = null; clearActive(true); });
  motion.addEventListener('change', () => { if (!motion.matches) clearActive(true); });
})();

/* Software stack marquee: smooth WAAPI deceleration and acceleration on hover/focus. */
(() => {
  const marquee = document.querySelector('.stack-marquee');
  if (!marquee || typeof Element.prototype.animate !== 'function') return;
  const tracks = [...marquee.querySelectorAll('.stack-track')];
  if (!tracks.length) return;
  const reduced = window.motionState || matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 34000;
  let animations = [], rate = 1, targetRate = 1, raf = 0, lastTime = 0;

  function stopAnimations() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    animations.forEach(a => a.cancel());
    animations = [];
    marquee.classList.remove('is-waapi');
    rate = 1;
    targetRate = 1;
  }

  function startAnimations() {
    stopAnimations();
    if (reduced.matches) return;
    marquee.classList.add('is-waapi');
    animations = tracks.map(track => track.animate(
      [{transform: 'translate3d(0,0,0)'}, {transform: 'translate3d(-100%,0,0)'}],
      {duration, iterations: Infinity, easing: 'linear'}
    ));
  }

  function tick(now) {
    raf = 0;
    if (!animations.length) return;
    const dt = lastTime ? Math.min(64, now - lastTime) : 16;
    lastTime = now;
    const factor = 1 - Math.exp(-dt / 190);
    rate += (targetRate - rate) * factor;
    if (Math.abs(targetRate - rate) < 0.004) rate = targetRate;
    for (const anim of animations) anim.playbackRate = rate;
    if (rate !== targetRate) raf = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function setTarget(next) {
    if (targetRate === next || !animations.length) return;
    targetRate = next;
    if (!raf) {
      lastTime = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  marquee.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    setTarget(0);
  });
  marquee.addEventListener('pointerleave', () => {
    if (!marquee.contains(document.activeElement)) setTarget(1);
  });
  marquee.addEventListener('focusin', () => setTarget(0));
  marquee.addEventListener('focusout', event => {
    if (!marquee.contains(event.relatedTarget) && !marquee.matches(':hover')) setTarget(1);
  });
  reduced.addEventListener?.('change', () => {
    if (reduced.matches) stopAnimations();
    else startAnimations();
  });
  startAnimations();
})();

/* ============================================================================
 * PRACTICE (#about — "Как я работаю") — 3D Dotted Sculptures & Morph Aura Config
 * Edit values below (or live via window.PRACTICE_DOTS_CONFIG in DevTools)
 * to tune dot size, density, 3D rotation, 800ms morph triggers, cursor & aura.
 * ============================================================================ */
window.PRACTICE_DOTS_CONFIG = {
  // 3D sculpture dots (relative to 460px reference canvas)
  dotSize: 1.16,            // Base radius of 3D sculpture dots (px)
  dotDensity: 3,            // Density multiplier for 3D point clouds (0.5 .. 4)
  modelScale: 0.305,        // 3D sculpture radius relative to canvas size
  perspectiveFov: 820,      // 3D camera focal distance in reference px

  // 3D dotted squircle cage around the sculpture (rotates in 3D with the icon)
  frameEnabled: true,       // Draw 3D dotted squircle frame
  frameDotSize: 0.77,       // Radius of 3D squircle border dots (px)
  frameDotSpacing: 3.65,    // Arc spacing between squircle dots (px)
  frameScale: 0.37,         // Squircle half-size relative to canvas
  frameDepth: 0.14,         // Half-depth of double 3D squircle cage (in model units)
  frameCornerPower: 4.2,    // Superellipse exponent

  // 2D background dot matrix (fades out toward edges via radial mask)
  bgDotSize: 0.56,          // Radius of background matrix dots (px)
  bgDotSpacing: 6,          // Spacing of background dot pattern (px)
  bgFadeInner: 0.14,        // Inner radius ratio where background dots stay full
  bgFadeOuter: 0.95,        // Outer radius ratio where background dots fade to 0

  // Colors
  dotColor: '#1554ed',      // Primary dot color (electric cobalt blue)
  dotSecondaryColor: '#7c3aed', // Secondary 3D accent color (violet)
  frameDotColor: '#3b6ef5', // 3D squircle cage dot color
  bgDotColor: '#64748b',    // Background dot matrix color
  bgDotAlpha: 0,            // Max opacity of background matrix dots (0 = disabled)
  frameDotAlpha: 0.52,      // Base opacity of 3D squircle border dots

  // 3D interactive rotation & inertia
  autoRotateSpeed: 0.18,    // Idle Y-axis rotation speed (rad/s)
  defaultTiltX: -0.3,       // Resting X-axis isometric tilt (rad, ~ -17 deg)
  dragSensitivity: 0.0085,  // Radians rotated per pixel dragged
  inertiaDecay: 340,        // Rotational momentum decay time constant (ms)

  // Discrete trigger transitions & 3D scatter physics (never freezes mid-state)
  transitionDuration: 2200, // Total duration of triggered 3D dot morph (ms)
  transitionSweep: 1000,     // Left-to-right stagger window across the sculpture (ms)
  triggerHysteresis: 0.025, // Scroll threshold hysteresis to prevent boundary chatter
  scatterRadius: 0.16,      // Compact 3D scatter amplitude during morph (in model units)
  scatterSwirl: 0.24,       // Subtle 3D swirl angle during morph transition (radians)
  transitionSpinImpulse: 0.22, // Gentle Y-rotation impulse when switching stages

  // Idle breathing (diagonal 3D wave, phase-integrated — zero hover flicker)
  idleWaveSpeed: 1.8,       // Speed of breathing wave (rad/s)
  idleWaveFrequency: 2.2,   // Spatial frequency across normalized 3D coordinates
  idleWaveSize: 0.16,       // Dot radius modulation in idle state
  idleWaveAlpha: 0.14,      // Dot opacity modulation in idle state

  // Hover & magnetic cursor field
  cursorRadius: 92,         // Radius of magnetic cursor interaction (80-100px)
  cursorForce: 13,          // Repulsion distance away from cursor (px)
  cursorScaleBoost: 0.26    // Extra dot scale near cursor
};

(() => {
  const section = document.getElementById('about');
  if (!section) return;
  const pin = section.querySelector('.practice-pin');
  const canvas = section.querySelector('.practice-canvas');
  const stepArticles = [...section.querySelectorAll('.steps article')];
  const navButtons = [...section.querySelectorAll('[data-step-to]')];
  if (!pin || !canvas || stepArticles.length < 4) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.motionState || matchMedia('(prefers-reduced-motion: reduce)');
  const REF = 460;

  const colorCache = new Map();
  function parseColor(hex) {
    const key = String(hex || '#1554ed').trim();
    if (colorCache.has(key)) return colorCache.get(key);
    let clean = key.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(ch => ch + ch).join('');
    const num = parseInt(clean, 16);
    const rgb = Number.isFinite(num)
      ? [(num >> 16) & 255, (num >> 8) & 255, num & 255]
      : [21, 84, 237];
    colorCache.set(key, rgb);
    return rgb;
  }

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function seeded(index) {
    const s = Math.sin(index * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  /* -------------------------------------------------------------------------
   * 3D Procedural Dotted Primitives (no solid lines — pure 3D point clouds)
   * Coordinates live in normalized model space roughly within [-1, 1]^3.
   * ------------------------------------------------------------------------- */
  function pushPt(out, x, y, z, w = 1, tone = 0) {
    out.push({x, y, z, w, tone});
  }

  function addLine3D(out, a, b, count, w = 1, tone = 0, skipEnds = false) {
    const n = Math.max(2, Math.round(count));
    const start = skipEnds ? 1 : 0;
    const end = skipEnds ? n - 1 : n;
    for (let i = start; i <= end; i++) {
      const t = i / n;
      pushPt(
        out,
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        w,
        tone
      );
    }
  }

  function addFibonacciSphere3D(out, center, radius, count, w = 1, toneFn = null) {
    const n = Math.max(8, Math.round(count));
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const yLocal = 1 - (i / (n - 1)) * 2;
      const rRing = Math.sqrt(Math.max(0, 1 - yLocal * yLocal));
      const theta = golden * i;
      const lx = Math.cos(theta) * rRing;
      const lz = Math.sin(theta) * rRing;
      const px = center[0] + lx * radius;
      const py = center[1] + yLocal * radius;
      const pz = center[2] + lz * radius;
      const tone = typeof toneFn === 'function' ? toneFn(lx, yLocal, lz) : (toneFn || 0);
      pushPt(out, px, py, pz, w, tone);
    }
  }

  function addOrbitRing3D(out, radius, tiltX, tiltZ, count, w = 0.85, tone = 0.35) {
    const n = Math.max(12, Math.round(count));
    const cx = Math.cos(tiltX), sx = Math.sin(tiltX);
    const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x0 = Math.cos(a) * radius;
      const z0 = Math.sin(a) * radius;
      // Tilt around X then Z
      const y1 = -z0 * sx;
      const z1 = z0 * cx;
      const x2 = x0 * cz - y1 * sz;
      const y2 = x0 * sz + y1 * cz;
      pushPt(out, x2, y2, z1, w, tone);
    }
  }

  function addRoundedPlaneBorder3D(out, cx, cy, z, w, h, radius, step, weight = 1, tone = 0) {
    const hw = w * 0.5, hh = h * 0.5;
    const r = Math.min(radius, hw * 0.9, hh * 0.9);
    const straightX = Math.max(0, w - 2 * r);
    const straightY = Math.max(0, h - 2 * r);
    const perim = 2 * (straightX + straightY) + 2 * Math.PI * r;
    const count = Math.max(16, Math.round(perim / step));
    for (let i = 0; i < count; i++) {
      let d = (i / count) * perim;
      let px = 0, py = 0;
      const arc = 0.5 * Math.PI * r;
      if (d < straightX) {
        px = -hw + r + d; py = -hh;
      } else if ((d -= straightX) < arc) {
        const a = -Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
        px = hw - r + Math.cos(a) * r; py = -hh + r + Math.sin(a) * r;
      } else if ((d -= arc) < straightY) {
        px = hw; py = -hh + r + d;
      } else if ((d -= straightY) < arc) {
        const a = (d / arc) * (Math.PI * 0.5);
        px = hw - r + Math.cos(a) * r; py = hh - r + Math.sin(a) * r;
      } else if ((d -= arc) < straightX) {
        px = hw - r - d; py = hh;
      } else if ((d -= straightX) < arc) {
        const a = Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
        px = -hw + r + Math.cos(a) * r; py = hh - r + Math.sin(a) * r;
      } else if ((d -= arc) < straightY) {
        px = -hw; py = hh - r - d;
      } else {
        d -= straightY;
        const a = Math.PI + (d / Math.max(1e-5, arc)) * (Math.PI * 0.5);
        px = -hw + r + Math.cos(a) * r; py = -hh + r + Math.sin(a) * r;
      }
      pushPt(out, cx + px, cy + py, z, weight, tone);
    }
  }

  function addTubeSegment3D(out, a, b, radius, rings, ringDots, w = 1.05, tone = 0.15) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const tx = dx / len, ty = dy / len, tz = dz / len;
    // Orthonormal basis perpendicular to tangent
    let ux = 0, uy = 0, uz = 1;
    if (Math.abs(tz) > 0.85) { ux = 1; uz = 0; }
    let nx = ty * uz - tz * uy;
    let ny = tz * ux - tx * uz;
    let nz = tx * uy - ty * ux;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen; ny /= nLen; nz /= nLen;
    const bx = ty * nz - tz * ny;
    const by = tz * nx - tx * nz;
    const bz = tx * ny - ty * nx;

    const rCount = Math.max(3, Math.round(rings));
    const dCount = Math.max(5, Math.round(ringDots));
    for (let i = 0; i <= rCount; i++) {
      const t = i / rCount;
      const cx = a[0] + dx * t;
      const cy = a[1] + dy * t;
      const cz = a[2] + dz * t;
      pushPt(out, cx, cy, cz, w * 1.06, tone);
      const taper = 0.85 + 0.15 * Math.sin(Math.PI * t);
      for (let k = 0; k < dCount; k++) {
        const ang = (k / dCount) * Math.PI * 2 + i * 0.35;
        const ca = Math.cos(ang) * radius * taper;
        const sa = Math.sin(ang) * radius * taper;
        pushPt(
          out,
          cx + nx * ca + bx * sa,
          cy + ny * ca + by * sa,
          cz + nz * ca + bz * sa,
          w * 0.92,
          tone
        );
      }
    }
  }

  // Stage 01: "Роли и права доступа" — 3D Orbital Role Constellation & Access Graph
  function buildStage01(density) {
    const pts = [];
    // Central hub sphere
    addFibonacciSphere3D(pts, [0, 0, 0], 0.25, 92 * density, 1.06, 0.1);
    // 4 satellite role nodes in 3D tetrahedral space
    const nodes = [
      [0, -0.76, 0.20],
      [-0.70, 0.34, 0.36],
      [0.70, 0.34, 0.36],
      [0, 0.14, -0.76]
    ];
    nodes.forEach((n, idx) => {
      addFibonacciSphere3D(pts, n, 0.145, 42 * density, 0.98, 0.25 + idx * 0.18);
      // 3D dotted access beams from core to each role node
      addLine3D(pts, [0, 0, 0], n, 14 * density, 0.9, 0.4, true);
    });
    // Permission links between role nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        addLine3D(pts, nodes[i], nodes[j], 15 * density, 0.78, 0.55, true);
      }
    }
    // Tilted orbital access rings
    addOrbitRing3D(pts, 0.95, 0.52, 0.36, 78 * density, 0.82, 0.7);
    addOrbitRing3D(pts, 0.95, -0.48, -0.42, 78 * density, 0.76, 0.35);
    return pts;
  }

  // Stage 02: "Структура и визуальный язык" — 3D Modular Architectural Cube & Visual Hierarchy Core
  function buildStage02(density) {
    const pts = [];
    const S = 0.62;
    const cubeVerts = [
      [-S, -S, -S], [S, -S, -S], [S, S, -S], [-S, S, -S],
      [-S, -S,  S], [S, -S,  S], [S, S,  S], [-S, S,  S]
    ];
    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];
    // Crisp double-row 3D structural cube frame
    for (const [ia, ib] of cubeEdges) {
      addLine3D(pts, cubeVerts[ia], cubeVerts[ib], 16 * density, 1.04, 0.16);
      const aIn = cubeVerts[ia].map(v => v * 0.9);
      const bIn = cubeVerts[ib].map(v => v * 0.9);
      addLine3D(pts, aIn, bIn, 11 * density, 0.78, 0.48, true);
    }
    // 8 dense corner grid anchor nodes
    for (const v of cubeVerts) {
      addFibonacciSphere3D(pts, v, 0.062, 14 * density, 1.08, 0.12);
    }
    // Internal Swiss modular grid axes (X, Y, Z) intersecting at center
    addLine3D(pts, [-S, 0, 0], [S, 0, 0], 14 * density, 0.76, 0.62, true);
    addLine3D(pts, [0, -S, 0], [0, S, 0], 14 * density, 0.76, 0.62, true);
    addLine3D(pts, [0, 0, -S], [0, 0, S], 14 * density, 0.76, 0.62, true);

    // Volumetric 3D focal pillar (primary action) — dense electric-blue tubular bar
    addTubeSegment3D(pts, [-0.28, -0.26, 0.18], [0.28, -0.26, 0.18], 0.082, 13 * density, 8, 1.12, 0.05);
    // Volumetric 3D layout block (visual hierarchy core) — dense contrasting sphere + supporting bar
    addFibonacciSphere3D(pts, [-0.16, 0.16, 0.06], 0.25, 115 * density, 1.06, 0.08);
    addTubeSegment3D(pts, [0.22, 0.02, -0.14], [0.22, 0.34, -0.14], 0.075, 10 * density, 7, 1.04, 0.88);
    addFibonacciSphere3D(pts, [0.22, 0.34, -0.14], 0.11, 32 * density, 1.02, 0.88);

    // Tilted kinetic motion ring around the modular cube
    addOrbitRing3D(pts, 0.94, 0.44, -0.34, 84 * density, 0.86, 0.58);
    return pts;
  }

  // Stage 03: "Компоненты и темы" — 3D Design-System Octahedron & Dual-Theme Core
  function buildStage03(density) {
    const pts = [];
    const R = 0.92;
    const verts = [
      [0, -R, 0], [0, R, 0],
      [-R, 0, 0], [R, 0, 0],
      [0, 0, -R], [0, 0, R]
    ];
    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];
    // Crisp double-row 3D octahedron edges (3D Figma component diamond)
    for (const [ia, ib] of edges) {
      addLine3D(pts, verts[ia], verts[ib], 18 * density, 1.02, 0.15);
      const aInner = verts[ia].map(v => v * 0.88);
      const bInner = verts[ib].map(v => v * 0.88);
      addLine3D(pts, aInner, bInner, 13 * density, 0.82, 0.45, true);
    }
    // Token nodes at the 6 vertices
    for (const v of verts) {
      addFibonacciSphere3D(pts, v, 0.075, 14 * density, 1.08, 0.2);
    }
    // Dual-hemisphere spherical core: Light theme (electric blue) vs Dark theme (violet)
    addFibonacciSphere3D(
      pts,
      [0, 0, 0],
      0.38,
      170 * density,
      1.0,
      (lx, ly) => (lx + ly * 0.35 >= 0 ? 0.05 : 0.92)
    );
    // Semantic token equator ring
    addOrbitRing3D(pts, 0.56, 0.42, -0.3, 68 * density, 0.88, 0.55);
    return pts;
  }

  // Stage 04: "Прототипы и проверка реализации" — 3D Geodesic Globe + Volumetric Checkmark
  function buildStage04(density) {
    const pts = [];
    const R = 0.90;
    // Dotted latitude parallels (like the interactive globe reference)
    const lats = [-0.68, -0.42, -0.15, 0.15, 0.42, 0.68];
    for (const lat of lats) {
      const rLat = R * Math.cos(lat * Math.PI * 0.5);
      const y = R * Math.sin(lat * Math.PI * 0.5);
      const cnt = Math.max(14, Math.round(48 * Math.cos(lat * Math.PI * 0.5) * density));
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2;
        pushPt(pts, Math.cos(a) * rLat, y, Math.sin(a) * rLat, 0.82, 0.45);
      }
    }
    // Dotted longitude meridians
    const meridians = 5;
    for (let m = 0; m < meridians; m++) {
      const phi = (m / meridians) * Math.PI;
      const cnt = Math.round(42 * density);
      for (let i = 0; i < cnt; i++) {
        const theta = (i / cnt) * Math.PI * 2;
        const ring = Math.sin(theta) * R;
        const y = Math.cos(theta) * R;
        pushPt(pts, Math.cos(phi) * ring, y, Math.sin(phi) * ring, 0.8, 0.35);
      }
    }
    // True 3D volumetric tubular checkmark floating inside the geodesic globe
    const pStart = [-0.42, 0.04, 0.08];
    const pMid = [-0.11, 0.35, 0.14];
    const pEnd = [0.46, -0.34, -0.08];
    addTubeSegment3D(pts, pStart, pMid, 0.095, 11 * density, 7, 1.12, 0.04);
    addTubeSegment3D(pts, pMid, pEnd, 0.095, 18 * density, 7, 1.12, 0.08);
    return pts;
  }

  function sortCloud3D(pts) {
    return pts.slice().sort((a, b) => {
      const bandA = Math.round((a.y + 1.1) * 5);
      const bandB = Math.round((b.y + 1.1) * 5);
      if (bandA !== bandB) return bandA - bandB;
      const az = Math.atan2(a.z, a.x);
      const bz = Math.atan2(b.z, b.x);
      const sa = Math.round(((az + Math.PI) / (2 * Math.PI)) * 16);
      const sb = Math.round(((bz + Math.PI) / (2 * Math.PI)) * 16);
      if (sa !== sb) return sa - sb;
      return Math.hypot(a.x, a.y, a.z) - Math.hypot(b.x, b.y, b.z);
    });
  }

  let bgDots = [];
  let frameDots3D = [];
  let particles = [];
  let builtSignature = '';
  let activeStage = 0;
  const STAGE_COUNT = 4;

  function build3DSquircleCage(cfg) {
    if (!cfg.frameEnabled) return [];
    const r = REF * clamp(cfg.frameScale, 0.18, 0.46);
    const modelR = REF * clamp(cfg.modelScale, 0.18, 0.45);
    const zOff = (Number(cfg.frameDepth) || 0.14) * modelR;
    const exp = 2 / clamp(cfg.frameCornerPower || 4.2, 2.2, 8);
    const samples = 720;
    const curve = [];
    let totalLen = 0;
    for (let i = 0; i <= samples; i++) {
      const theta = (i / samples) * Math.PI * 2;
      const ct = Math.cos(theta), st = Math.sin(theta);
      const x = r * Math.sign(ct) * Math.pow(Math.abs(ct), exp);
      const y = r * Math.sign(st) * Math.pow(Math.abs(st), exp);
      if (i > 0) totalLen += Math.hypot(x - curve[i - 1].x, y - curve[i - 1].y);
      curve.push({x, y, len: totalLen});
    }
    const desiredSpacing = clamp(Number(cfg.frameDotSpacing) || 11, 5, 30);
    const count = Math.max(24, Math.round(totalLen / desiredSpacing));
    const stepLen = totalLen / count;
    const result = [];
    let cursor = 0;
    for (let k = 0; k < count; k++) {
      const targetLen = k * stepLen;
      while (cursor < samples - 1 && curve[cursor + 1].len < targetLen) cursor++;
      const a = curve[cursor], b = curve[cursor + 1];
      const f = clamp((targetLen - a.len) / Math.max(1e-5, b.len - a.len), 0, 1);
      const x = a.x + (b.x - a.x) * f;
      const y = a.y + (b.y - a.y) * f;
      const phase = (k / count) * Math.PI * 2;
      result.push({x, y, z: zOff, phase, ring: 1});
      if (k % 2 === 0) {
        result.push({x: x * 0.96, y: y * 0.96, z: -zOff, phase, ring: -1});
      }
    }
    return result;
  }

  function buildBackgroundMatrix(cfg) {
    const spacing = clamp(Number(cfg.bgDotSpacing) || 18, 8, 44);
    const half = Math.floor((REF * 0.5) / spacing);
    const maxR = REF * 0.5;
    const inner = clamp(cfg.bgFadeInner ?? 0.14, 0, 0.9);
    const outer = clamp(cfg.bgFadeOuter ?? 0.95, inner + 0.05, 1.2);
    const list = [];
    for (let gy = -half; gy <= half; gy++) {
      for (let gx = -half; gx <= half; gx++) {
        const x = gx * spacing;
        const y = gy * spacing;
        const mask = 1 - smoothstep(inner, outer, Math.hypot(x, y) / maxR);
        if (mask > 0.015) list.push({x, y, mask});
      }
    }
    return list;
  }

  const mobileTierMq = matchMedia('(max-width: 820px), (hover: none) and (pointer: coarse)');
  let isMobileTier = mobileTierMq.matches;
  const TWO_PI = Math.PI * 2;

  // Offscreen static cache for 2D background dot matrix (1 drawImage instead of ~5800 arc() calls/frame)
  const bgCache = document.createElement('canvas');
  const bgCacheCtx = bgCache.getContext('2d');
  let bgCacheDirty = true;

  // 4 depth bands (back-to-front) x 4 tone bands (blue -> violet) = 16 pre-allocated draw buckets (O(N), zero GC)
  const DEPTH_BANDS = 4;
  const TONE_BANDS = 4;
  const BUCKET_COUNT = DEPTH_BANDS * TONE_BANDS;
  const buckets = Array.from({length: BUCKET_COUNT}, () => []);
  const bucketStyles = new Array(BUCKET_COUNT);
  let paletteSig = '';
  let cachedColors = null;

  function syncPalette(cfg) {
    const sig = `${cfg.dotColor}|${cfg.dotSecondaryColor}|${cfg.frameDotColor}|${cfg.bgDotColor}`;
    if (sig === paletteSig && cachedColors) return;
    paletteSig = sig;
    const primary = parseColor(cfg.dotColor);
    const secondary = parseColor(cfg.dotSecondaryColor);
    const frame = parseColor(cfg.frameDotColor);
    const bg = parseColor(cfg.bgDotColor);
    cachedColors = {primary, secondary, frame, bg};
    for (let d = 0; d < DEPTH_BANDS; d++) {
      const depthNorm = (d + 0.5) / DEPTH_BANDS;
      const alpha = clamp(0.28 + 0.72 * depthNorm, 0.14, 0.98);
      for (let t = 0; t < TONE_BANDS; t++) {
        const toneMix = t / (TONE_BANDS - 1);
        const r = Math.round(primary[0] + (secondary[0] - primary[0]) * toneMix);
        const g = Math.round(primary[1] + (secondary[1] - primary[1]) * toneMix);
        const b = Math.round(primary[2] + (secondary[2] - primary[2]) * toneMix);
        bucketStyles[d * TONE_BANDS + t] = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
      }
    }
    bgCacheDirty = true;
  }

  function renderBgCache(cfg) {
    if (!canvasSize || !bgCacheCtx) return;
    const w = Math.round(canvasSize * dpr);
    const h = Math.round(canvasSize * dpr);
    if (bgCache.width !== w || bgCache.height !== h) {
      bgCache.width = w;
      bgCache.height = h;
    }
    bgCacheCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCacheCtx.clearRect(0, 0, canvasSize, canvasSize);
    if (!bgDots.length) { bgCacheDirty = false; return; }

    syncPalette(cfg);
    const [br, bgc, bb] = cachedColors.bg;
    const scale = canvasSize / REF;
    const half = canvasSize * 0.5;
    const bgBaseR = Math.max(0.45, (Number(cfg.bgDotSize) || 0.8) * scale * (isMobileTier ? 1.15 : 1));
    const bgBaseA = clamp(Number(cfg.bgDotAlpha) ?? 0.22, 0, 1);

    // Quantize static background dots into 4 alpha bands -> only 4 fill() calls total
    const alphaBuckets = [[], [], [], []];
    for (let i = 0; i < bgDots.length; i++) {
      const d = bgDots[i];
      const bi = Math.min(3, Math.max(0, Math.floor(d.mask * 4)));
      alphaBuckets[bi].push(half + d.x * scale, half + d.y * scale);
    }
    for (let bi = 0; bi < 4; bi++) {
      const arr = alphaBuckets[bi];
      if (!arr.length) continue;
      const a = clamp(((bi + 0.5) / 4) * bgBaseA, 0.02, 0.6);
      bgCacheCtx.fillStyle = `rgba(${br},${bgc},${bb},${a.toFixed(3)})`;
      bgCacheCtx.beginPath();
      for (let i = 0; i < arr.length; i += 2) {
        const x = arr[i], y = arr[i + 1];
        bgCacheCtx.moveTo(x + bgBaseR, y);
        bgCacheCtx.arc(x, y, bgBaseR, 0, TWO_PI);
      }
      bgCacheCtx.fill();
    }
    bgCacheDirty = false;
  }

  function rebuildGeometry() {
    const cfg = window.PRACTICE_DOTS_CONFIG;
    isMobileTier = mobileTierMq.matches;
    const rawDensity = clamp(Number(cfg.dotDensity) || 1, 0.5, 4);
    const density = isMobileTier ? Math.min(rawDensity, 1.35) : rawDensity;
    const bgSpacing = isMobileTier ? Math.max(Number(cfg.bgDotSpacing) || 12, 12) : cfg.bgDotSpacing;
    const frameSpacing = isMobileTier ? Math.max(Number(cfg.frameDotSpacing) || 7, 7) : cfg.frameDotSpacing;

    builtSignature = [
      isMobileTier ? 'm' : 'd',
      rawDensity, cfg.modelScale,
      cfg.frameEnabled, frameSpacing, cfg.frameScale, cfg.frameDepth, cfg.frameCornerPower,
      bgSpacing, cfg.bgFadeInner, cfg.bgFadeOuter
    ].join('|');

    bgDots = (Number(cfg.bgDotAlpha) || 0) > 0 ? buildBackgroundMatrix({...cfg, bgDotSpacing: bgSpacing}) : [];
    frameDots3D = build3DSquircleCage({...cfg, frameDotSpacing: frameSpacing});
    bgCacheDirty = true;

    const stageSets = [
      sortCloud3D(buildStage01(density)),
      sortCloud3D(buildStage02(density)),
      sortCloud3D(buildStage03(density)),
      sortCloud3D(buildStage04(density))
    ];
    const maxCount = Math.max(1, ...stageSets.map(s => s.length));

    particles = Array.from({length: maxCount}, (_, idx) => {
      const r1 = seeded(idx + 1);
      const r2 = seeded(idx * 3 + 7);
      const r3 = seeded(idx * 7 + 19);
      // Random 3D unit vector for spherical scatter burst
      const u = r1 * 2 - 1;
      const phi = r2 * Math.PI * 2;
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      const sx = sq * Math.cos(phi);
      const sy = u;
      const sz = sq * Math.sin(phi);

      const targets = stageSets.map(set => {
        if (!set.length) return {x: 0, y: 0, z: 0, w: 0, tone: 0};
        if (idx < set.length) return set[idx];
        const fb = set[idx % set.length];
        return {x: fb.x, y: fb.y, z: fb.z, w: 0, tone: fb.tone};
      });
      const init = targets[activeStage] || targets[0];
      return {
        targets,
        fromX: init.x, fromY: init.y, fromZ: init.z, fromW: init.w, fromTone: init.tone,
        curX: init.x, curY: init.y, curZ: init.z, curW: init.w, curTone: init.tone,
        burstVec: [sx, sy, sz],
        scatterMag: 0.45 + 0.75 * r3,
        spinDir: r3 > 0.5 ? 1 : -1,
        sweepOrder: 0.5,
        phase: r1 * Math.PI * 2
      };
    });
  }
  window.rebuildPracticeDots = rebuildGeometry;

  let canvasSize = 0, dpr = 1;
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const nextSize = Math.max(160, Math.round(Math.min(rect.width || 360, rect.height || 360)));
    const maxDpr = mobileTierMq.matches ? 1.5 : 2;
    const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (nextSize === canvasSize && nextDpr === dpr) return;
    canvasSize = nextSize;
    dpr = nextDpr;
    canvas.width = Math.round(canvasSize * dpr);
    canvas.height = Math.round(canvasSize * dpr);
    bgCacheDirty = true;
  }

  // 3D rotation & drag inertia state
  let rotY = 0.42;
  let rotX = -0.3;
  let velY = 0;
  let velX = 0;
  let isDragging = false;
  let dragPointerId = null;
  let lastDragX = 0, lastDragY = 0;

  // Discrete triggered transition state & scroll-step lock
  let animActive = false;
  let animElapsed = 0;
  let hasEnteredOnce = false;
  let scrollTweenRaf = 0;

  // Incremental phase accumulator (zero hover strobing!)
  let wavePhase = 0;

  // Smoothed cursor field state
  let rawPtrX = 0, rawPtrY = 0, smoothPtrX = 0, smoothPtrY = 0;
  let pointerInside = false, ptrStrength = 0;
  let rafId = 0, lastNow = 0, isVisible = false;

  // Reusable render buffer for Z-sorted 3D dots
  const drawBuffer = [];

  let lastAppliedStage = -1;
  function applyStageDOM(index) {
    if (index === lastAppliedStage) return;
    lastAppliedStage = index;
    stepArticles.forEach((article, i) => {
      article.classList.toggle('is-active', i === index);
      article.classList.toggle('is-past', i < index);
    });
    navButtons.forEach((btn, i) => {
      const active = i === index;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
  }

  function triggerStage(nextIndex, fromScatter = false, fast = false) {
    const prev = activeStage;
    activeStage = clamp(nextIndex, 0, STAGE_COUNT - 1);
    section.classList.toggle('is-fast-step', !!fast);
    applyStageDOM(activeStage);

    const cfg = window.PRACTICE_DOTS_CONFIG;
    const baseScatter = Number(cfg.scatterRadius) ?? 0.16;
    const cY = Math.cos(rotY), sY = Math.sin(rotY);
    let minScreenX = Infinity, maxScreenX = -Infinity;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = p.targets[activeStage];
      if (fromScatter) {
        const dist = baseScatter * 1.15 * p.scatterMag;
        p.fromX = t.x + p.burstVec[0] * dist;
        p.fromY = t.y + p.burstVec[1] * dist;
        p.fromZ = t.z + p.burstVec[2] * dist;
        p.fromW = t.w * 0.55;
        p.fromTone = t.tone;
      } else {
        p.fromX = p.curX;
        p.fromY = p.curY;
        p.fromZ = p.curZ;
        p.fromW = p.curW;
        p.fromTone = p.curTone;
      }
      const sxFrom = p.fromX * cY + p.fromZ * sY;
      const sxTo = t.x * cY + t.z * sY;
      const avgX = 0.5 * (sxFrom + sxTo);
      p.sweepOrder = avgX;
      if (avgX < minScreenX) minScreenX = avgX;
      if (avgX > maxScreenX) maxScreenX = avgX;
    }
    const spanX = Math.max(1e-4, maxScreenX - minScreenX);
    for (let i = 0; i < particles.length; i++) {
      particles[i].sweepOrder = clamp((particles[i].sweepOrder - minScreenX) / spanX, 0, 1);
    }
    // Gentle 3D rotational impulse on stage transition
    if (!isDragging && !fromScatter) {
      const dir = activeStage >= prev ? 1 : -1;
      velY += dir * (Number(cfg.transitionSpinImpulse) ?? 0.22);
    }
    animElapsed = 0;
    animActive = true;
    wake();
  }

  function stopScrollTween() {
    if (scrollTweenRaf) {
      cancelAnimationFrame(scrollTweenRaf);
      scrollTweenRaf = 0;
    }
  }

  function goToStage(nextIndex) {
    const idx = clamp(nextIndex, 0, STAGE_COUNT - 1);
    const secRect = section.getBoundingClientRect();
    const pinH = pin.clientHeight || window.innerHeight || 1;
    const scrollSpan = Math.max(1, secRect.height - pinH);
    const targetProgress = (idx + 0.5) / STAGE_COUNT;
    const targetY = window.scrollY + secRect.top + targetProgress * scrollSpan;

    if (idx !== activeStage || !hasEnteredOnce) {
      hasEnteredOnce = true;
      triggerStage(idx, false, animActive);
    }

    stopScrollTween();
    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 2) return;
    const startTime = performance.now();
    const tweenDur = 380;

    function stepTween(now) {
      const u = clamp((now - startTime) / tweenDur, 0, 1);
      const eased = 1 - Math.pow(1 - u, 3);
      window.scrollTo({top: startY + diff * eased, behavior: 'instant'});
      if (u < 1) scrollTweenRaf = requestAnimationFrame(stepTween);
      else scrollTweenRaf = 0;
    }
    scrollTweenRaf = requestAnimationFrame(stepTween);
  }

  function evaluateScrollTriggers() {
    const cfg = window.PRACTICE_DOTS_CONFIG;
    const secRect = section.getBoundingClientRect();
    const pinH = pin.clientHeight || window.innerHeight || 1;
    const scrollSpan = Math.max(1, secRect.height - pinH);
    const progress = clamp(-secRect.top / scrollSpan, 0, 1);

    if (!hasEnteredOnce && secRect.top < pinH * 0.55 && secRect.bottom > pinH * 0.45) {
      hasEnteredOnce = true;
      const initialBucket = clamp(Math.floor(progress * STAGE_COUNT), 0, STAGE_COUNT - 1);
      triggerStage(initialBucket, true);
      return;
    }

    // Only the numbered buttons move the viewport programmatically.
    if (scrollTweenRaf) return;

    // Increase scroll hysteresis slightly so boundary scroll never toggles tabs back and forth.
    const stepSpan = 1 / STAGE_COUNT;
    const hyst = clamp(Number(cfg.triggerHysteresis) || 0.04, 0.03, 0.12);
    const rawBucket = clamp(Math.floor(progress * STAGE_COUNT), 0, STAGE_COUNT - 1);
    let desired = activeStage;

    if (rawBucket > activeStage) {
      const boundary = (activeStage + 1) * stepSpan + (rawBucket === activeStage + 1 ? hyst : 0);
      if (progress >= boundary) desired = rawBucket;
    } else if (rawBucket < activeStage) {
      const boundary = activeStage * stepSpan - (rawBucket === activeStage - 1 ? hyst : 0);
      if (progress <= boundary) desired = rawBucket;
    }

    if (desired !== activeStage) {
      // Continue from the current particle positions even during rapid reversals.
      triggerStage(desired, false, animActive || Math.abs(desired - activeStage) > 1);
    }
  }

  function rotateAndProject(x, y, z, cosY, sinY, cosX, sinX, fov) {
    // Rotate around Y, then around X
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const persp = fov / Math.max(120, fov - z2);
    return {sx: x1 * persp, sy: y2 * persp, z: z2, persp};
  }

  function renderFrame(now) {
    rafId = 0;
    if (reduced.matches) return;

    const cfg = window.PRACTICE_DOTS_CONFIG;
    const mobileNow = mobileTierMq.matches;
    const rawDensity = clamp(Number(cfg.dotDensity) || 1, 0.5, 4);
    const bgSpacing = mobileNow ? Math.max(Number(cfg.bgDotSpacing) || 12, 12) : cfg.bgDotSpacing;
    const frameSpacing = mobileNow ? Math.max(Number(cfg.frameDotSpacing) || 7, 7) : cfg.frameDotSpacing;
    const sig = [
      mobileNow ? 'm' : 'd',
      rawDensity, cfg.modelScale,
      cfg.frameEnabled, frameSpacing, cfg.frameScale, cfg.frameDepth, cfg.frameCornerPower,
      bgSpacing, cfg.bgFadeInner, cfg.bgFadeOuter
    ].join('|');
    if (sig !== builtSignature) {
      rebuildGeometry();
      resizeCanvas();
    }
    if (!canvasSize) resizeCanvas();

    evaluateScrollTriggers();

    const dt = lastNow ? Math.min(50, Math.max(1, now - lastNow)) : 16;
    lastNow = now;
    const dtSec = dt * 0.001;

    // Smoothed cursor coordinates (desktop only; zero magnetic overhead on touch)
    if (!isMobileTier) {
      const ptrEase = 1 - Math.exp(-dt / 75);
      smoothPtrX += (rawPtrX - smoothPtrX) * ptrEase;
      smoothPtrY += (rawPtrY - smoothPtrY) * ptrEase;
      const wantField = pointerInside && !isDragging ? 1 : 0;
      ptrStrength += (wantField - ptrStrength) * (1 - Math.exp(-dt / 120));
      if (ptrStrength < 0.001) ptrStrength = 0;
    } else {
      ptrStrength = 0;
    }

    // 3D rotation integration: user drag -> momentum inertia -> gentle auto-rotation
    if (!isDragging) {
      const decay = Math.exp(-dt / Math.max(80, Number(cfg.inertiaDecay) || 340));
      velY *= decay;
      velX *= decay;
      if (Math.abs(velY) < 0.002) velY = 0;
      if (Math.abs(velX) < 0.002) velX = 0;

      const autoSpeed = Number(cfg.autoRotateSpeed ?? 0.18);
      rotY += (autoSpeed + velY) * dtSec;
      rotX += velX * dtSec;

      const restTilt = Number(cfg.defaultTiltX) ?? -0.3;
      if (Math.abs(velX) < 0.05 && Math.abs(velY) < 0.05) {
        rotX += (restTilt - rotX) * (1 - Math.exp(-dt / 4200)) * 0.18;
      }
    }

    wavePhase += dtSec * (Number(cfg.idleWaveSpeed) || 1.8);

    let morphU = 1, burst = 0;
    if (animActive) {
      const dur = Math.max(200, (Number(cfg.transitionDuration) || 2200));
      animElapsed += dt;
      morphU = clamp(animElapsed / dur, 0, 1);
      burst = Math.sin(Math.PI * morphU);
      if (morphU >= 1) {
        animActive = false;
        burst = 0;
      }
    }

    if (!isVisible && !animActive) {
      lastNow = 0;
      return;
    }

    syncPalette(cfg);
    if (bgCacheDirty) renderBgCache(cfg);

    const scale = canvasSize / REF;
    const half = canvasSize * 0.5;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // 1. Blit pre-rendered static 2D background dot matrix in 1 GPU call
    if (bgCache.width && bgCache.height) {
      ctx.drawImage(bgCache, 0, 0, canvasSize, canvasSize);
    }

    const curR = Math.max(1, Number(cfg.cursorRadius) || 92);
    const curR2 = curR * curR;
    const curForce = (Number(cfg.cursorForce) || 0) * ptrStrength;
    const curBoost = (Number(cfg.cursorScaleBoost) || 0) * ptrStrength;
    const hasPtr = ptrStrength > 0.002;
    const waveFreq = Number(cfg.idleWaveFrequency) || 2.2;
    const waveSize = Number(cfg.idleWaveSize) || 0;

    // Prepare 3D projection constants
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const fov = Math.max(300, Number(cfg.perspectiveFov) || 820);
    const modelR = REF * clamp(Number(cfg.modelScale) || 0.305, 0.15, 0.45);
    const invModelZ = 1 / (modelR * 1.15);
    const invFrameZ = 1 / (REF * 0.42);
    const mobileRadiusBoost = isMobileTier ? 1.14 : 1;

    for (let b = 0; b < BUCKET_COUNT; b++) buckets[b].length = 0;

    // 2. Project 3D dotted squircle cage into depth/tone buckets
    if (frameDots3D.length) {
      const frameBaseR = Math.max(0.45, (Number(cfg.frameDotSize) || 1.1) * scale * mobileRadiusBoost);
      for (let i = 0; i < frameDots3D.length; i++) {
        const fd = frameDots3D[i];
        const expand = burst ? 1 + 0.018 * burst * Math.sin(fd.phase * 3 + wavePhase) : 1;
        const fx = fd.x * expand, fy = fd.y * expand, fz = fd.z * expand;
        const x1 = fx * cosY + fz * sinY;
        const z1 = -fx * sinY + fz * cosY;
        const y2 = fy * cosX - z1 * sinX;
        const z2 = fy * sinX + z1 * cosX;
        const persp = fov / (fov - z2 > 120 ? fov - z2 : 120);
        let sx = x1 * persp, sy = y2 * persp, boost = 0;
        if (hasPtr) {
          const dx = sx - smoothPtrX, dy = sy - smoothPtrY;
          const d2 = dx * dx + dy * dy;
          if (d2 < curR2) {
            const dist = Math.sqrt(d2);
            const f = 1 - dist / curR;
            const f2 = f * f;
            const inv = dist > 0.001 ? 1 / dist : 0;
            sx += dx * inv * curForce * 0.7 * f2;
            sy += dy * inv * curForce * 0.7 * f2;
            boost = f2 * ptrStrength;
          }
        }
        const depthNorm = clamp((z2 * invFrameZ + 1) * 0.5, 0, 1);
        const r = frameBaseR * persp * (0.78 + 0.34 * depthNorm) * (1 + curBoost * 0.5 * boost);
        if (r <= 0.18) continue;
        const dIdx = Math.min(DEPTH_BANDS - 1, Math.floor(depthNorm * (fd.ring > 0 ? 3.2 : 2.3)));
        const tIdx = Math.min(TONE_BANDS - 1, Math.floor(clamp(0.32 + 0.38 * (1 - depthNorm) + burst * 0.25, 0, 0.999) * TONE_BANDS));
        buckets[dIdx * TONE_BANDS + tIdx].push(half + sx * scale, half + sy * scale, r);
      }
    }

    // 3. Project 3D morphing sculpture particles into depth/tone buckets
    const dotBaseR = Math.max(0.5, (Number(cfg.dotSize) ?? 1.16) * scale * mobileRadiusBoost);
    const scatterAmp = Number(cfg.scatterRadius) ?? 0.16;
    const swirlAmp = Number(cfg.scatterSwirl) ?? 0.24;
    const totalDur = Math.max(220, (Number(cfg.transitionDuration) || 2200));
    const sweepMs = clamp(Number(cfg.transitionSweep) || 1000, 0, totalDur - 120);
    const invParticleDur = 1 / Math.max(120, totalDur - sweepMs);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const target = p.targets[activeStage];

      let mx, my, mz, weight, tone, pBurst = 0;
      if (animActive) {
        const localU = clamp((animElapsed - p.sweepOrder * sweepMs) * invParticleDur, 0, 1);
        const pEased = easeInOutCubic(localU);
        pBurst = Math.sin(Math.PI * localU);
        mx = p.fromX + (target.x - p.fromX) * pEased;
        my = p.fromY + (target.y - p.fromY) * pEased;
        mz = p.fromZ + (target.z - p.fromZ) * pEased;
        weight = p.fromW + (target.w - p.fromW) * pEased;
        tone = p.fromTone + (target.tone - p.fromTone) * pEased;
        if (pBurst > 0.001) {
          const swirl = swirlAmp * pBurst * p.spinDir * (0.6 + 0.4 * p.scatterMag);
          const cs = Math.cos(swirl), sn = Math.sin(swirl);
          const rx = mx * cs + mz * sn;
          const rz = -mx * sn + mz * cs;
          const push = scatterAmp * pBurst * p.scatterMag;
          mx = rx + p.burstVec[0] * push;
          my = my + p.burstVec[1] * push;
          mz = rz + p.burstVec[2] * push;
        }
      } else {
        mx = target.x; my = target.y; mz = target.z;
        weight = target.w; tone = target.tone;
      }

      p.curX = mx; p.curY = my; p.curZ = mz; p.curW = weight; p.curTone = tone;
      if (weight <= 0.02) continue;

      const px = mx * modelR, py = my * modelR, pz = mz * modelR;
      const x1 = px * cosY + pz * sinY;
      const z1 = -px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;
      const persp = fov / (fov - z2 > 120 ? fov - z2 : 120);
      let sx = x1 * persp, sy = y2 * persp, boost = 0;

      if (hasPtr) {
        const dx = sx - smoothPtrX, dy = sy - smoothPtrY;
        const d2 = dx * dx + dy * dy;
        if (d2 < curR2) {
          const dist = Math.sqrt(d2);
          const f = 1 - dist / curR;
          const f2 = f * f;
          const inv = dist > 0.001 ? 1 / dist : 0;
          sx += dx * inv * curForce * f2;
          sy += dy * inv * curForce * f2;
          boost = f2 * ptrStrength;
        }
      }

      const depthNorm = clamp((z2 * invModelZ + 1) * 0.5, 0, 1);
      const wave = waveSize ? Math.sin((target.x + target.y + target.z) * waveFreq - wavePhase + p.phase * 0.1) : 0;
      const r = dotBaseR * weight * persp * (0.72 + 0.42 * depthNorm) * (1 + waveSize * wave + curBoost * boost) * (1 - 0.08 * pBurst);
      if (r <= 0.18) continue;

      const dIdx = Math.min(DEPTH_BANDS - 1, Math.floor(depthNorm * DEPTH_BANDS));
      const colorMix = clamp(tone * 0.72 + (1 - depthNorm) * 0.25 + pBurst * 0.35 + boost * 0.3, 0, 0.999);
      const tIdx = Math.min(TONE_BANDS - 1, Math.floor(colorMix * TONE_BANDS));
      buckets[dIdx * TONE_BANDS + tIdx].push(half + sx * scale, half + sy * scale, r);
    }

    // 4. Flush 16 batched buckets back-to-front (16 fill() calls instead of 3500+)
    for (let b = 0; b < BUCKET_COUNT; b++) {
      const arr = buckets[b];
      if (!arr.length) continue;
      ctx.fillStyle = bucketStyles[b];
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 3) {
        const x = arr[i], y = arr[i + 1], r = arr[i + 2];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TWO_PI);
      }
      ctx.fill();
    }

    if (isVisible || animActive || isDragging || ptrStrength > 0.002) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      lastNow = 0;
    }
  }

  function wake() {
    if (reduced.matches) return;
    if (!rafId && !document.hidden) rafId = requestAnimationFrame(renderFrame);
  }

  function syncMode() {
    if (reduced.matches) {
      stopScrollTween();
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      document.documentElement.classList.remove('has-practice-canvas');
    } else {
      document.documentElement.classList.add('has-practice-canvas');
      rebuildGeometry();
      resizeCanvas();
      applyStageDOM(activeStage);
      evaluateScrollTriggers();
      wake();
    }
  }

  // Pointer events: drag to rotate in 3D + hover magnetic field
  canvas.addEventListener('pointerdown', event => {
    if (reduced.matches) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    isDragging = true;
    dragPointerId = event.pointerId;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
    velX = 0;
    velY = 0;
    canvas.classList.add('is-dragging');
    try { canvas.setPointerCapture(event.pointerId); } catch {}
    wake();
  });

  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (isDragging && event.pointerId === dragPointerId) {
      const dx = event.clientX - lastDragX;
      const dy = event.clientY - lastDragY;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
      const sens = Number(window.PRACTICE_DOTS_CONFIG.dragSensitivity) || 0.0085;
      rotY += dx * sens;
      rotX -= dy * sens;
      velY = clamp(dx * sens * 42, -6, 6);
      velX = clamp(-dy * sens * 42, -6, 6);
      wake();
      return;
    }

    if (event.pointerType === 'touch') return;
    rawPtrX = ((event.clientX - rect.left) / rect.width - 0.5) * REF;
    rawPtrY = ((event.clientY - rect.top) / rect.height - 0.5) * REF;
    if (!pointerInside) {
      smoothPtrX = rawPtrX;
      smoothPtrY = rawPtrY;
      pointerInside = true;
    }
    wake();
  }, {passive: true});

  function endDrag(event) {
    if (!isDragging || (event && event.pointerId !== dragPointerId)) return;
    isDragging = false;
    canvas.classList.remove('is-dragging');
    try { if (dragPointerId != null) canvas.releasePointerCapture(dragPointerId); } catch {}
    dragPointerId = null;
    wake();
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', () => {
    isDragging = false;
    dragPointerId = null;
    canvas.classList.remove('is-dragging');
  });
  canvas.addEventListener('pointerleave', () => {
    pointerInside = false;
    wake();
  });

  // Clicking 01-04 step buttons switches smoothly to that step.
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (reduced.matches) return;
      const idx = clamp(Number(btn.dataset.stepTo) || 0, 0, STAGE_COUNT - 1);
      goToStage(idx);
    });
  });

  // Constrain the travel of a fling, not the duration of a model transition.
  // Normal scrolling within the current step stays native.
  let gesture = null;
  let wheelTime = -Infinity;
  let wheelDirection = 0;
  let touching = false;

  function clearGesture() {
    gesture = null;
    wheelTime = -Infinity;
    touching = false;
  }

  function startGesture(kind) {
    stopScrollTween();
    clearGesture();
    if (reduced.matches || document.querySelector('dialog[open]')) return;
    const rect = section.getBoundingClientRect();
    const span = rect.height - pin.clientHeight;
    if (span <= 0) return;
    const top = window.scrollY + rect.top;
    const bottom = top + span;
    const pos = window.scrollY;
    const center = i => top + (i + 0.5) * span / STAGE_COUNT;
    const current = pos < top - 1 ? -1 : pos > bottom + 1 ? STAGE_COUNT : activeStage;
    gesture = {
      kind, start: performance.now(), last: performance.now(),
      min: current > 0 ? Math.round(center(current - 1)) : -Infinity,
      max: current < STAGE_COUNT - 1 ? Math.round(center(current + 1)) : Infinity
    };
  }

  function limitFling() {
    if (!gesture || reduced.matches) return;
    const now = performance.now();
    if (!touching && now - gesture.last > 350) { clearGesture(); return; }
    gesture.last = now;
    const y = clamp(window.scrollY, gesture.min, gesture.max);
    if (Math.abs(y - window.scrollY) > 0.5) {
      window.scrollTo({top: y, behavior: 'instant'});
    }
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const now = performance.now();
    const direction = Math.sign(event.deltaY);
    if (gesture?.kind !== 'wheel' || direction !== wheelDirection ||
        now - wheelTime > 200 || now - gesture.start > 1200) {
      startGesture('wheel');
    }
    wheelTime = now;
    wheelDirection = direction;
    if (!gesture) return;
    gesture.last = now;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const target = window.scrollY + event.deltaY * unit;
    const bounded = clamp(target, gesture.min, gesture.max);
    if (event.cancelable && bounded !== target) {
      event.preventDefault();
      if (bounded !== window.scrollY) window.scrollTo({top: bounded, behavior: 'instant'});
    }
  }, {passive: false});

  window.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { clearGesture(); return; }
    startGesture('touch');
    touching = true;
  }, {passive: true});
  for (const type of ['touchend', 'touchcancel']) {
    window.addEventListener(type, () => {
      touching = false;
      if (gesture) gesture.last = performance.now();
    }, {passive: true});
  }
  // Leave links, step buttons, history and scrollbar navigation unrestricted.
  for (const type of ['pointerdown', 'keydown', 'click', 'popstate', 'hashchange']) {
    window.addEventListener(type, () => {
      clearGesture();
      stopScrollTween();
    }, {capture: true, passive: true});
  }
  window.addEventListener('scroll', limitFling, {passive: true});

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) wake();
    }, {rootMargin: '6% 0px 6% 0px'}).observe(section);
  } else {
    isVisible = true;
  }

  window.addEventListener('scroll', () => {
    if (isVisible) wake();
  }, {passive: true});
  window.addEventListener('resize', () => { resizeCanvas(); wake(); }, {passive: true});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && isVisible) wake(); });
  reduced.addEventListener?.('change', syncMode);

  syncMode();
})();

/* Transparent floating overlay scrollbar for desktop. */
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const rail = document.createElement('div');
  rail.className = 'page-scrollbar';
  rail.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'page-scrollbar-thumb';
  rail.appendChild(thumb);
  document.body.appendChild(rail);

  let raf = 0, hideTimer = 0, dragging = false;
  let dragStartY = 0, dragStartScroll = 0;

  function metrics() {
    const viewH = window.innerHeight;
    const scrollH = document.documentElement.scrollHeight;
    const maxScroll = Math.max(0, scrollH - viewH);
    const trackH = rail.clientHeight || (viewH - 8);
    const thumbH = maxScroll > 0 ? Math.max(36, (viewH / scrollH) * trackH) : 0;
    const maxY = Math.max(0, trackH - thumbH);
    return { maxScroll, thumbH, maxY };
  }

  function update() {
    raf = 0;
    const { maxScroll, thumbH, maxY } = metrics();
    if (maxScroll <= 1) {
      rail.classList.remove('is-visible');
      thumb.style.height = '0px';
      return;
    }
    const y = (window.scrollY / maxScroll) * maxY;
    thumb.style.height = thumbH.toFixed(1) + 'px';
    thumb.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  }

  function show() {
    if (document.documentElement.classList.contains('locked')) return;
    rail.classList.add('is-visible');
    clearTimeout(hideTimer);
    if (!dragging && !hovering) {
      hideTimer = setTimeout(() => rail.classList.remove('is-visible'), 900);
    }
  }

  function schedule() {
    if (!raf) raf = requestAnimationFrame(update);
  }

  let hovering = false;
  rail.addEventListener('pointerenter', () => { hovering = true; clearTimeout(hideTimer); show(); });
  rail.addEventListener('pointerleave', () => { hovering = false; show(); });

  window.addEventListener('scroll', () => { schedule(); show(); }, { passive: true });
  window.addEventListener('resize', () => { schedule(); }, { passive: true });

  thumb.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    dragStartY = e.clientY;
    dragStartScroll = window.scrollY;
    rail.classList.add('is-dragging');
    clearTimeout(hideTimer);
    thumb.setPointerCapture?.(e.pointerId);
  });

  window.addEventListener('pointermove', e => {
    if (dragging) {
      const { maxScroll, maxY } = metrics();
      if (maxY > 0) {
        const delta = e.clientY - dragStartY;
        window.scrollTo({ top: dragStartScroll + (delta / maxY) * maxScroll, behavior: 'instant' });
      }
      return;
    }
    if (window.innerWidth - e.clientX <= 22) {
      show();
    }
  }, { passive: true });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    rail.classList.remove('is-dragging');
    show();
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  update();
})();

/* Let menu icon hover animations finish even after the pointer leaves. */
(() => {
  const menu = document.querySelector('#nav-menu');
  if (!menu || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  menu.querySelectorAll('a').forEach(link => {
    let finishTimer = 0;
    const play = () => {
      if (link.classList.contains('is-playing')) return;
      clearTimeout(finishTimer);
      link.classList.add('is-playing');
      finishTimer = setTimeout(() => link.classList.remove('is-playing'), 900);
    };
    link.addEventListener('pointerenter', play);
    link.addEventListener('focusin', play);
    link.addEventListener('animationend', event => {
      if (event.target.closest('a') !== link) return;
      // The longest menu icon animation is 800ms; keep the class until its tail completes.
      if (event.animationName === 'nav-ico-send') {
        clearTimeout(finishTimer);
        finishTimer = setTimeout(() => link.classList.remove('is-playing'), 30);
      }
    });
  });
})();

(() => {
  const dialog = document.getElementById('feedback-dialog');
  const form = document.getElementById('feedback-form');
  const statusEl = document.getElementById('feedback-status');
  const submitBtn = document.getElementById('feedback-submit');
  const successView = document.getElementById('feedback-success');
  const closeBtn = document.getElementById('feedback-close');
  const doneBtn = document.getElementById('feedback-done');
  const triggers = document.querySelectorAll('[data-feedback-open]');
  const dropdown = document.getElementById('feedback-dropdown');
  const dropdownTrigger = document.getElementById('fb-topic-trigger');
  const dropdownValue = document.getElementById('fb-topic-value');
  const dropdownShell = document.getElementById('fb-topic-shell');
  const dropdownOptions = dropdown ? [...dropdown.querySelectorAll('.feedback-dropdown-option')] : [];
  if (!dialog || !form || !triggers.length) return;

  const placeholderTopic = dropdownValue?.textContent || 'Выберите тему';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const defaultSubmitText = submitBtn.textContent;
  let lastTrigger = null;

  function setDropdownOpen(open) {
    if (!dropdown || !dropdownTrigger || !dropdownShell) return;
    dropdown.toggleAttribute('data-open', open);
    dropdownShell.inert = !open;
    dropdownShell.setAttribute('aria-hidden', String(!open));
    dropdownTrigger.setAttribute('aria-expanded', String(open));
  }

  function selectTopic(option, focusTrigger = true) {
    const topicInput = form.elements.topic;
    const value = option ? option.dataset.value || '' : '';
    if (topicInput) topicInput.value = value;
    for (const opt of dropdownOptions) {
      opt.setAttribute('aria-selected', String(opt === option));
    }
    if (dropdownValue) {
      dropdownValue.textContent = value || placeholderTopic;
      dropdownValue.classList.toggle('is-placeholder', !value);
    }
    dropdown?.classList.remove('is-invalid');
    dropdownTrigger?.removeAttribute('aria-invalid');
    if (option) {
      setDropdownOpen(false);
      if (focusTrigger) dropdownTrigger?.focus({ preventScroll: true });
    }
  }

  setDropdownOpen(false);
  dropdownTrigger?.addEventListener('click', () => {
    setDropdownOpen(!dropdown.hasAttribute('data-open'));
  });
  dropdownTrigger?.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setDropdownOpen(true);
      const selected = dropdownOptions.find(opt => opt.getAttribute('aria-selected') === 'true');
      const target = selected || (event.key === 'ArrowDown' ? dropdownOptions[0] : dropdownOptions[dropdownOptions.length - 1]);
      target?.focus();
    }
  });
  for (let i = 0; i < dropdownOptions.length; i++) {
    const option = dropdownOptions[i];
    option.addEventListener('click', () => selectTopic(option));
    option.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectTopic(option);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        dropdownOptions[(i + 1) % dropdownOptions.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        dropdownOptions[(i - 1 + dropdownOptions.length) % dropdownOptions.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        dropdownOptions[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        dropdownOptions[dropdownOptions.length - 1]?.focus();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setDropdownOpen(false);
        dropdownTrigger?.focus({ preventScroll: true });
      }
    });
  }
  dialog.addEventListener('click', event => {
    if (dropdown?.hasAttribute('data-open') && !dropdown.contains(event.target)) {
      setDropdownOpen(false);
    }
  });

  function setStatus(html) {
    if (!html) {
      statusEl.hidden = true;
      statusEl.innerHTML = '';
      return;
    }
    statusEl.innerHTML = html;
    statusEl.hidden = false;
  }

  function clearInvalid() {
    for (const field of form.querySelectorAll('.is-invalid')) {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
    }
    dropdown?.classList.remove('is-invalid');
    dropdownTrigger?.removeAttribute('aria-invalid');
  }

  function resetView() {
    setStatus('');
    clearInvalid();
    setDropdownOpen(false);
    selectTopic(null, false);
    form.hidden = false;
    successView.hidden = true;
    submitBtn.disabled = false;
    submitBtn.textContent = defaultSubmitText;
  }

  function openFeedback(trigger) {
    lastTrigger = trigger || document.activeElement;
    resetView();
    document.documentElement.classList.add('locked');
    dialog.showModal();
    const firstInput = form.querySelector('#fb-name');
    firstInput?.focus({ preventScroll: true });
  }

  function finishClose() {
    dialog.close();
  }

  function dismissFeedback() {
    if (!dialog.open || dialog.classList.contains('closing')) return;
    if (reduced.matches || !dialog.animate) return finishClose();
    dialog.classList.add('closing');
    const exit = dialog.animate(
      [{ opacity: 0, transform: 'translateY(18px) scale(.965)' }],
      { duration: 220, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }
    );
    exit.onfinish = () => {
      if (dialog.classList.contains('closing')) finishClose();
      exit.cancel();
    };
  }

  for (const btn of triggers) {
    btn.addEventListener('click', () => openFeedback(btn));
  }
  closeBtn?.addEventListener('click', dismissFeedback);
  doneBtn?.addEventListener('click', dismissFeedback);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (dropdown?.hasAttribute('data-open')) {
      setDropdownOpen(false);
      dropdownTrigger?.focus({ preventScroll: true });
      return;
    }
    dismissFeedback();
  });

  function isOutside(event) {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (
      event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom
    );
  }
  let backdropDown = false;
  dialog.addEventListener('pointerdown', event => { backdropDown = isOutside(event); });
  dialog.addEventListener('click', event => {
    if (backdropDown && isOutside(event)) dismissFeedback();
    backdropDown = false;
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('closing');
    document.documentElement.classList.remove('locked');
    if (lastTrigger && !lastTrigger.hidden) {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  form.addEventListener('input', event => {
    const el = event.target;
    if (el.classList?.contains('is-invalid')) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('');
    clearInvalid();

    const nameEl = form.elements.name;
    const emailEl = form.elements.email;
    const topicEl = form.elements.topic;
    const messageEl = form.elements.message;
    const keyEl = form.elements.access_key;

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const topic = topicEl.value.trim();
    const message = messageEl.value.trim();

    let firstInvalid = null;
    const markInvalid = el => {
      el.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
      if (!firstInvalid) firstInvalid = el;
    };

    if (!name) markInvalid(nameEl);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) markInvalid(emailEl);
    if (!topic) {
      dropdown?.classList.add('is-invalid');
      dropdownTrigger?.setAttribute('aria-invalid', 'true');
      if (!firstInvalid) firstInvalid = dropdownTrigger || topicEl;
    }
    if (!message) markInvalid(messageEl);

    if (firstInvalid) {
      setStatus('Пожалуйста, заполните все обязательные поля и укажите корректный email.');
      firstInvalid.focus();
      return;
    }

    const accessKey = keyEl.value.trim();
    if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      setStatus('Форма ещё не подключена к ключу Web3Forms. Замените <code>YOUR_WEB3FORMS_ACCESS_KEY</code> в <code>index.html</code> или напишите напрямую на <a href="mailto:hello@kmuratov.com">hello@kmuratov.com</a>.');
      return;
    }

    form.elements.subject.value = `[Заявка] ${topic} — ${name}`;
    const payload = {
      access_key: accessKey,
      from_name: form.elements.from_name.value,
      subject: form.elements.subject.value,
      name,
      email,
      topic,
      message,
      botcheck: form.elements.botcheck.checked ? 'true' : ''
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправляю…';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Submission failed');
      }
      form.reset();
      form.hidden = true;
      successView.hidden = false;
      doneBtn?.focus({ preventScroll: true });
    } catch {
      setStatus('Не удалось отправить сообщение. Попробуйте ещё раз или напишите на <a href="mailto:hello@kmuratov.com">hello@kmuratov.com</a>.');
      submitBtn.disabled = false;
      submitBtn.textContent = defaultSubmitText;
    }
  });
})();
