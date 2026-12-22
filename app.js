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
    const splitAt = ramp(progress, 0, .28);
    const depart = ramp(progress, .64, .9);
    const exit = ramp(progress, .58, .81);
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
    dash.style.opacity = 1 - ramp(progress, 0, .09);
    left.style.opacity = right.style.opacity = 1 - depart;
    // Keep the rays in place while reading. Restore the light as the words
    // leave, then let the entire scene recede into the white page.
    const focus = ramp(progress, 0, .17) * (1 - ramp(progress, .76, .9));
    const shrink = ramp(progress, .76, 1);
    scene.style.transform = shrink ? 'scale(' + (1 - .2 * shrink) + ')' : '';
    scene.style.borderRadius = shrink ? '10px' : '';
    light.dispatchEvent(new CustomEvent('sceneprogress', {detail: {progress, focus}}));
    const enter = ramp(progress, .16, .45);
    const offset = vertical ? .07 : .32;
    thesis.style.opacity = (1 - exit) * ramp(progress, .15, .24);
    thesis.style.transform = 'translateY(' + ((1 - enter) * offset - exit * Math.min(.31, offset)) * height + 'px)';
  }

  let featured = null;
  function feature(card) {
    if (featured === card) return;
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
      const mini = new Image();
      mini.alt = '';
      mini.src = logo;
      thumb.append(mini);
    } else {
      delete nav.dataset.logoProject;
    }
    const description = card.dataset.description;
    $('.nav-description').textContent = description;
    caseButton.setAttribute('aria-label', [title, description, 'Открыть кейс'].join(' '));
    caseTitle.textContent = title;

    nav.style.setProperty('--case-size', (logo ? 360 : 332) + 'px');
  }
  // Let keyboard users reach the full menu even when a case is featured.
  const links = $('.nav-links');
  links.addEventListener('focusin', e => nav.classList.toggle('keyboard', e.target.matches(':focus-visible')));
  links.addEventListener('focusout', () => nav.classList.remove('keyboard'));
  caseButton.addEventListener('click', () => {
    if (featured?.dataset.id === 'unitess') location.assign(featured.href);
    else if (featured) show(featured);
  });

  let visualProgress, lastScrollTime = 0;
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
    const onPaper = (bounds.bottom <= 46 || visualProgress > .88) && footTop > 46;
    nav.classList.toggle('on-paper', onPaper);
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
  function hidePointer() {
    stack.classList.remove('tracking');
    pointer.classList.remove('visible');
  }
  function followCover(event) {
    if (event.pointerType !== 'mouse' || !mouse.matches || modal.open ||
        !event.target.closest('.card .frame, .card .tile-cover')) return hidePointer();
    const {offsetWidth:w,offsetHeight:h} = pointer;
    const onRight = event.clientX + w + 20 < innerWidth;
    const px = onRight ? event.clientX + 16 : event.clientX - w - 16;
    const py = Math.min(innerHeight - h - 6, Math.max(6, event.clientY - h / 2));
    pointer.style.setProperty('--pointer-origin', onRight ? 'left center' : 'right center');
    pointer.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
    if (!pointer.classList.contains('visible')) {
      stack.classList.add('tracking');
      pointer.classList.add('visible');
    }
  }
  portfolio.addEventListener('pointerover', followCover);
  portfolio.addEventListener('pointermove', followCover, {passive:true});
  portfolio.addEventListener('pointerleave', hidePointer);
  portfolio.addEventListener('pointercancel', hidePointer);
  addEventListener('scroll', hidePointer, {passive:true, capture:true});
  addEventListener('blur', hidePointer);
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
    $('#next').textContent = pos === list.length - 1 ? 'К первому проекту' : 'Далее — ' + list[pos+1].dataset.name;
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
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.addEventListener('close', () => viewer.querySelector('img').removeAttribute('src'));
  sheet.addEventListener('click', e => {
    if (e.target.id === 'next') stepCase(1);
    if (e.target.closest('.reach')) {
      e.preventDefault();
      reach = true;
      history.replaceState(null, '', '#contacts');
      modal.close();
    }
    const zoom = e.target.closest('.zoom');
    if (zoom) {
      const image = viewer.querySelector('img');
      image.alt = zoom.dataset.alt;
      image.onload = () => {
        const area = image.parentNode;
        area.scrollTo((area.scrollWidth-area.clientWidth)/2, (area.scrollHeight-area.clientHeight)/2);
      };
      image.src = zoom.dataset.src;
      viewer.showModal();
    }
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
  let active = null, mousePosition = null, frame = 0;
  function reset() {
    if (!active) return;
    active.classList.remove('cover-hover');
    active.style.removeProperty('--hover-x');
    active.style.removeProperty('--hover-y');
    active = null;
  }
  function update() {
    if (!motion.matches || !mousePosition) return reset();
    const event = mousePosition;
    const target = document.elementFromPoint(event.clientX,event.clientY);
    const cover = target?.closest('#work .card .frame, #work .card .tile-cover');
    if (!cover || document.querySelector('dialog[open]')) return reset();
    if (active !== cover) { reset(); active = cover; active.classList.add('cover-hover'); }
    const rect = cover.getBoundingClientRect();
    const x = Math.max(-1,Math.min(1,2*(event.clientX-rect.left)/rect.width-1));
    const y = Math.max(-1,Math.min(1,2*(event.clientY-rect.top)/rect.height-1));
    const image = cover.querySelector('img');
    if (!image) return;
    active.style.setProperty('--hover-x', (x*Math.min(6,image.offsetWidth*.009)).toFixed(2)+'px');
    active.style.setProperty('--hover-y', (y*Math.min(5,image.offsetHeight*.009)).toFixed(2)+'px');
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') { mousePosition = null; return reset(); }
    mousePosition = {clientX:event.clientX,clientY:event.clientY};
    update();
  }, {passive:true});
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
  }
  window.addEventListener('scroll', schedule, {passive:true,capture:true});
  window.addEventListener('resize', schedule, {passive:true});
  document.documentElement.addEventListener('pointerleave', () => { mousePosition = null; reset(); });
  work.addEventListener('pointerout', event => {
    if (active && !active.contains(event.relatedTarget)) reset();
  });
  work.addEventListener('pointerleave', reset);
  work.addEventListener('pointercancel', reset);
  window.addEventListener('blur', () => { mousePosition = null; reset(); });
  motion.addEventListener('change', reset);
})();
