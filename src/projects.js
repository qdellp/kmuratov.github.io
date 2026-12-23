(() => {
  'use strict';
  const panel = document.getElementById('selected-projects');
  const viewport = panel.querySelector('.projects-viewport');
  const content = panel.querySelector('.projects-content');
  const heading = panel.querySelector('.projects-heading');
  const footer = panel.querySelector('.projects-footer');
  const dots = document.getElementById('section-dots');
  const track = document.getElementById('presentation-scroll');
  const stage = document.getElementById('stage');
  document.documentElement.classList.add('portfolio-custom-scroll');
  const motion = document.getElementById('motion');
  const showContent = document.getElementById('show-text');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 800px), (max-height: 680px)');
  const mobile = matchMedia('(max-width: 800px)');
  const ids = ['hero', 'projects', 'capabilities', 'process', 'about', 'contacts', 'web-preview'];
  const screens = [null, panel, ...ids.slice(2).map(id => document.getElementById(id))];
  const scrollHeight=()=>mobile.matches?(window.portfolioViewport?.scrollHeight||innerHeight):innerHeight;
  const sectionSpan = index => screens[index]?.dataset.scrollHold
    ? Number(screens[index].dataset.scrollHold) * Number(screens[index].dataset.scrollSteps) + 100
    : Math.max(.25, Number(screens[index]?.dataset.scrollScreens) || 1) * scrollHeight();
  const sectionProgress = new Map();
  const cards = [...panel.querySelectorAll('[data-project-card]')].map(element => ({
    element, card: element.querySelector('.project-card'), lane: element.querySelector('.project-parallax'),
    x: 0, y: 0, tx: 0, ty: 0, scrollTravel: 0, startTop: 0
  }));
  const animated = () => motion.checked && !reducedMotion.matches;
  let frame = 0, travel = 0, target = 0, current = 0, lastTime = 0;
  let activeIndex = 0, ready = false, projectVisible = false, projectEntryUntil=0;
  let anchors = [0, 80], projectSpan = innerHeight;
  let titleAnimations = [];
  let headingBottom = 0,footerTop=0;
  let measured = false, layoutCompact = compact.matches;
  let viewportWidth = innerWidth, viewportHeight = innerHeight;
  let totalScrollEnd = innerHeight, navigationState = null;
  window.portfolioNavigationSnapshot = () => navigationState;

  // Keep the heading's existing appearance; animate only position and opacity.
  const typeGroups = [...heading.querySelectorAll('[data-type-text]')].map(element => {
    element.setAttribute('aria-label', element.textContent);
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const letters = [];
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      // Letters of one word stay in a nowrap group so a line never breaks mid-word.
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        let group = fragment;
        if (!/^\s+$/.test(part)) {
          group = document.createElement('span');
          group.className = 'type-word'; group.setAttribute('aria-hidden', 'true');
          fragment.append(group);
        }
        Array.from(part).forEach(character => {
          const span = document.createElement('span');
          span.className = 'type-character'; span.textContent = character;
          span.setAttribute('aria-hidden', 'true');
          group.append(span); letters.push(span);
        });
      });
      node.replaceWith(fragment);
    });
    return letters;
  });
  function resetHeading() {
    titleAnimations.forEach(animation => animation.cancel());
    titleAnimations = [];
  }
  function typeHeading() {
    resetHeading();
    if (!animated()) return;
    typeGroups.forEach(letters => letters.forEach((letter, index) => {
      titleAnimations.push(letter.animate([
        { transform: 'translateY(40px)', opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 }
      ], { duration: 600, delay: index * 40, easing: 'cubic-bezier(.39,.575,.565,1)', fill: 'both' }));
    }));
    const developmentTag=heading.querySelector('.projects-development-tag');
    if(developmentTag)titleAnimations.push(developmentTag.animate([
      {transform:'translateX(calc(-100% - 40px))',opacity:0},
      {transform:'translateX(0)',opacity:1}
    ],{duration:750,delay:300,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'}));
  }
  function renderScreens() {
    const permitted = showContent.checked && ready;
    screens.forEach((screen, index) => {
      if (!screen) return;
      const next = permitted && index === activeIndex;
      screen.classList.toggle('is-visible', next);
      screen.inert = !next;
      screen.setAttribute('aria-hidden', String(!next));
    });
    const nextProjectVisible = permitted && activeIndex === 1;
    stage.classList.toggle('projects-clean-background', activeIndex > 0);
    if (nextProjectVisible !== projectVisible) {
      projectVisible = nextProjectVisible;
      if (projectVisible) typeHeading();
      else {
        resetHeading();
        cards.forEach(model => { model.tx = model.ty = 0; });
      }
    }
    dots.classList.toggle('is-visible', showContent.checked);
    dots.inert = !showContent.checked;
    dots.querySelectorAll('[data-screen]').forEach(button => {
      if (button.dataset.screen === ids[activeIndex]) button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    });
    notifySections();
  }
  function notifySections(force = false) {
    const offset = Math.max(0, scrollY - track.offsetTop);
    for (const index of [2, 3]) {
      const span = Math.max(1, sectionSpan(index) - 100);
      const progress = Math.max(0, Math.min(1, (offset - anchors[index]) / span));
      const active = ready && showContent.checked && activeIndex === index;
      const previous = sectionProgress.get(index);
      if (!force && previous && previous.progress === progress && previous.active === active && previous.span === span) continue;
      const detail = { id:ids[index], progress, active, span, scrollPx:Math.max(0, offset - anchors[index]) };
      sectionProgress.set(index,detail);
      dispatchEvent(new CustomEvent('portfolio-section-progress', { detail }));
    }
  }
  function paint(now) {
    frame = 0;
    const dt = lastTime ? Math.min(64, now - lastTime) : 16;
    lastTime = now;
    const blend = 1 - Math.exp(-dt / 90);
    current += (target - current) * blend;
    if (Math.abs(target - current) < .0001) current = target;
    // Phones scroll the project column vertically; short desktop layouts retain the row.
    setVar(content, '--projects-scroll-x', `${(compact.matches && !mobile.matches ? -travel * current : 0).toFixed(2)}px`);
    writeScrollY(mobile.matches ? -travel * current : 0);
    let moving = current !== target;
    cards.forEach(model => {
      const enabled = animated() && projectVisible;
      model.x += ((enabled ? model.tx : 0) - model.x) * blend;
      model.y += ((enabled ? model.ty : 0) - model.y) * blend;
      if (Math.abs(model.x - (enabled ? model.tx : 0)) < .001) model.x = enabled ? model.tx : 0;
      if (Math.abs(model.y - (enabled ? model.ty : 0)) < .001) model.y = enabled ? model.ty : 0;
      moving ||= model.x !== (enabled ? model.tx : 0) || model.y !== (enabled ? model.ty : 0);
      const maximumRise = Math.max(0, model.startTop - headingBottom - 32);
      const maximumDrop=Math.max(0,footerTop-model.startTop-model.card.offsetHeight-24);
      // The card's travel is spread over the whole section scroll: it reaches its
      // limit exactly when the section ends instead of stopping halfway.
      const reach=model.scrollTravel>=0?Math.min(model.scrollTravel,maximumRise):Math.min(-model.scrollTravel,maximumDrop);
      const amount = animated() && !compact.matches ? (model.scrollTravel>=0?-reach:reach)*current : 0;
      setVar(model.element, '--project-parallax-y', `${amount.toFixed(2)}px`);
      setVar(model.card, '--card-pointer-x', model.x.toFixed(4));
      setVar(model.card, '--card-pointer-y', model.y.toFixed(4));
    });
    if (moving) frame = requestAnimationFrame(paint);
  }
  function wake() { if (!frame) frame = requestAnimationFrame(paint); }
  // Style writes only when the value really changes: a custom property set on a container
  // restyles its whole subtree, which is what made phone scrolling drop frames.
  function setVar(element, name, value) {
    const cache = element.__vars || (element.__vars = {});
    if (cache[name] === value) return;
    cache[name] = value; element.style.setProperty(name, value);
  }
  // Phones: the project column moves with a direct transform instead of an inherited variable.
  function writeScrollY(y) {
    if (mobile.matches) {
      const value = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      if (content.__scrollT !== value) { content.__scrollT = value; content.style.transform = value; }
      setVar(content, '--projects-scroll-y', '0px');
    } else {
      if (content.__scrollT) { content.__scrollT = ''; content.style.transform = ''; }
      setVar(content, '--projects-scroll-y', `${y.toFixed(2)}px`);
    }
  }
  function publishNavigation(offset) {
    const start = anchors[activeIndex];
    const end = activeIndex === 0 ? 64 : activeIndex < ids.length - 1 ? anchors[activeIndex + 1] - 32 : totalScrollEnd;
    const progress = Math.max(0,Math.min(1,(offset - start) / Math.max(1,end - start)));
    navigationState = { id:ids[activeIndex],index:activeIndex,progress,start,end };
    dispatchEvent(new CustomEvent('portfolio-navigation',{detail:navigationState}));
  }
  // Times come from event.timeStamp (when the input happened), not from when the
  // handler runs: while a section's entrance animation keeps the main thread
  // busy, queued inertia events arrive in a burst and would otherwise look like
  // a pause that ends the gesture.
  const INPUT_QUIET_MS=240;
  let inputLockId='',lockMinUntil=0,lastLockedInput=-Infinity,touchY=null,touchX=null;
  const inputTime=event=>event?.timeStamp>0?event.timeStamp:performance.now();
  const inputLocked=time=>time<lockMinUntil||time-lastLockedInput<INPUT_QUIET_MS;
  let lockedEntry=null;
  function lockInput(id,ms,time,entry=null){inputLockId=id;lockMinUntil=time+ms;lastLockedInput=time;lockedEntry=entry;}
  function clearInputLock(){inputLockId='';lockMinUntil=0;lastLockedInput=-Infinity;lockedEntry=null;}
  function chainBlocked(target) {
    for(let node=target;node && node!==stage && node!==document.body;node=node.parentElement){
      const style=getComputedStyle(node);
      if(/auto|scroll/.test(style.overflowY) && /contain|none/.test(style.overscrollBehaviorY))return true;
    }
    return false;
  }
  // Scroll offset where section i begins (the threshold that activates it) and
  // where the page stops when entering it from above or from below.
  const sectionThreshold=i=>i===1?64:anchors[i]-32;
  const forwardEntry=i=>i===1?80:anchors[i];
  // Phones re-enter the project list at its first card (the list itself scrolls from there), never at the last one.
  const backwardEntry=i=>i===0?0:i===1&&mobile.matches?80:i===5?anchors[6]-64:anchors[i+1]-33;
  // Native scrolling the wheel/touch handlers never see (a phone's fling
  // momentum after the finger lifts, a dragged scrollbar) obeys the same
  // section entry points: crossing into the next section pins the page at its
  // entry and keeps it there until that scrolling stops.
  const coarsePointer = matchMedia('(pointer: coarse)');
  function pinScroll(entry) {
    // On touch screens a brief overflow:hidden is what actually stops momentum.
    if (coarsePointer.matches) { const root = document.documentElement; root.style.overflow = 'hidden'; requestAnimationFrame(() => { root.style.overflow = ''; }); }
    scrollTo({ top: track.offsetTop + entry, behavior: 'instant' });
  }
  let seekOffset = null;
  function guardNativeScroll(offset, event) {
    if (!event || !showContent.checked || !anchors[2]) return offset;
    if (seekOffset !== null) { const hit = Math.abs(offset - seekOffset) < 2; seekOffset = null; if (hit) { clearInputLock(); return offset; } }
    const time = inputTime(event);
    if (lockedEntry !== null && inputLockId === ids[activeIndex] && inputLocked(time)) {
      if (Math.abs(offset - lockedEntry) > 1) { lastLockedInput = Math.max(lastLockedInput, time); pinScroll(lockedEntry); return lockedEntry; }
      return offset;
    }
    // Phones, step sections: a native fling stops at the next step boundary, so every card is shown.
    if (coarsePointer.matches && mobile.matches && (activeIndex === 2 || activeIndex === 3)) {
      const state = activeIndex === 2 ? window.capabilitiesRunwaySnapshot?.() : window.processJourneySnapshot?.();
      if (state?.active) {
        const screen = screens[activeIndex], hold = Number(screen.dataset.scrollHold) || 450, count = Number(screen.dataset.scrollSteps);
        const step = state.settledStep, low = anchors[activeIndex] + step * hold, high = low + hold;
        let stop = null;
        if (step > 0 && offset < low - 1) stop = low - 1;
        else if (step < count - 1 && offset > high + 1) stop = high + 1;
        if (stop !== null) {
          lockInput(ids[activeIndex], animated() ? (activeIndex === 2 ? 1300 : 1800) + 100 : 180, time, stop);
          pinScroll(stop); return stop;
        }
      }
    }
    let next = null, entry = 0;
    if (activeIndex < ids.length - 1 && offset >= sectionThreshold(activeIndex + 1)) { next = activeIndex + 1; entry = forwardEntry(next); }
    else if (activeIndex > 0 && offset < sectionThreshold(activeIndex)) { next = activeIndex - 1; entry = backwardEntry(next); }
    if (next === null) return offset;
    lockInput(ids[next], 600, time, entry); pinScroll(entry);
    return entry;
  }
  function updateScroll(event) {
    let offset = guardNativeScroll(Math.max(0,scrollY-track.offsetTop), event);
    if(mobile.matches && activeIndex===1 && performance.now()<projectEntryUntil && offset!==80){scrollTo({top:track.offsetTop+80,behavior:'instant'});offset=80;}
    let nextIndex = offset >= 64 || (ready && offset > 24) ? 1 : 0;
    for (let index = 2; index < anchors.length; index++) if (offset >= anchors[index] - 32) nextIndex = index;
    if(activeIndex!==nextIndex){
      if(mobile.matches && nextIndex===1){
        offset=80;current=target=0;projectEntryUntil=performance.now()+700;
        writeScrollY(0);
        scrollTo({top:track.offsetTop+80,behavior:'instant'});
      }
      activeIndex=nextIndex;renderScreens();
    }
    target = Math.max(0, Math.min(1, (offset - 80) / Math.max(1, projectSpan - 100)));
    if (!animated()) current = target;
    // Touch screens: the column follows the finger 1:1 and is moved right in the scroll event,
    // without the easing lag that made phone scrolling feel like it was sagging behind.
    if (coarsePointer.matches && mobile.matches) { current = target; writeScrollY(-travel * current); }
    notifySections();
    publishNavigation(offset);
    wake();
  }
  function measure() {
    const toolbarResize=measured && mobile.matches && viewportWidth===innerWidth;
    const resized = measured && !toolbarResize && (viewportWidth !== innerWidth || viewportHeight !== innerHeight);
    const oldOffset = Math.max(0, scrollY - track.offsetTop);
    const oldSpan = projectSpan;
    const oldAnchors = [...anchors];
    const oldHeight = viewportHeight;
    const switchedLayout = layoutCompact !== compact.matches;
    panel.classList.toggle('motion-paused', !animated());
    stage.classList.toggle('portfolio-motion-paused', !animated());
    // Keep the lower line inside the visible window, including short viewports.
    panel.style.bottom = `${(mobile.matches?0:Math.max(0, stage.clientHeight - innerHeight)) + (innerWidth <= 800 ? 14 : 24)}px`;
    // Reserve the same title row for all desktop cards, including wrapped names.
    panel.style.setProperty('--project-name-height', '0px');
    const nameHeight = compact.matches ? 0 : Math.max(...cards.map(model => model.card.querySelector('.project-name').offsetHeight));
    panel.style.setProperty('--project-name-height', `${nameHeight}px`);
    panel.style.setProperty('--projects-grid-top', `${heading.offsetHeight + 24}px`);
    panel.style.setProperty('--projects-grid-bottom', `${footer.offsetHeight + 24}px`);
    const availableHeight = viewport.clientHeight;
    panel.style.setProperty('--project-cover-max-height', 'none');
    const metadataHeight = Math.max(...cards.map(model => model.card.offsetHeight - model.card.querySelector('.project-cover').offsetHeight));
    // Phones scroll through the cards, so on short screens the cover keeps at
    // least half the window instead of collapsing into a thin strip.
    panel.style.setProperty('--project-cover-max-height', `${Math.max(mobile.matches ? Math.round(availableHeight * .5) : 40, availableHeight - metadataHeight)}px`);
    const referenceHeight = Math.max(...cards.map(model => model.card.offsetHeight));
    const centering = mobile.matches ? 0 : Math.max(0, (availableHeight - referenceHeight) / 2);
    content.style.setProperty('--projects-centering-y', `${centering}px`);
    const last = cards.at(-1);
    travel = mobile.matches ? Math.max(0,content.scrollHeight-availableHeight) : compact.matches ? Math.max(0,last.element.offsetLeft-cards[0].element.offsetLeft) : 0;
    headingBottom = heading.getBoundingClientRect().bottom;
    footerTop=footer.getBoundingClientRect().top;
    const startTop = viewport.getBoundingClientRect().top + centering;
    cards.forEach(model => {
      model.startTop = startTop + (compact.matches ? (referenceHeight - model.card.offsetHeight) / 2 : 0);
      model.scrollTravel = Number(model.element.dataset.parallax)||0;
    });
    if(!toolbarResize || activeIndex===0 && !window.portfolioViewport?.resizing)projectSpan = Math.max(scrollHeight(),travel + (mobile.matches?100:380));
    anchors = [0, 80, 80 + projectSpan];
    while (anchors.length < ids.length) anchors.push(anchors.at(-1) + sectionSpan(anchors.length - 1));
    track.style.height = `${(mobile.matches?scrollHeight():stage.offsetHeight) + anchors.at(-1) + scrollHeight() * .6}px`;
    totalScrollEnd = track.offsetHeight - scrollHeight();
    // Resize preserves section progress. Switching between row and column starts
    // the gallery with its first card rather than reusing a distant scroll offset.
    if (resized && activeIndex > 0) {
      let nextOffset;
      if (activeIndex === 1) {
        const progress = switchedLayout ? 0 : Math.max(0, Math.min(1, (oldOffset - 80) / Math.max(1, oldSpan - 100)));
        nextOffset = 80 + progress * Math.max(1, projectSpan - 100);
      } else if (screens[activeIndex]?.dataset.scrollHold) {
        nextOffset = anchors[activeIndex] + oldOffset - oldAnchors[activeIndex];
      } else {
        nextOffset = anchors[activeIndex] + (oldOffset - oldAnchors[activeIndex]) / oldHeight * innerHeight;
      }
      scrollTo({ top: track.offsetTop + nextOffset, behavior: 'instant' });
    }
    layoutCompact = compact.matches;
    viewportWidth = innerWidth; viewportHeight = innerHeight; measured = true;
    panel.querySelectorAll('.source-cover').forEach(cover => {
      const logicalHeight = 800 / (compact.matches ? 1.28 : 1.12);
      const scale = Math.min(cover.clientWidth / 800, cover.clientHeight / logicalHeight);
      cover.style.setProperty('--source-scale', String(scale));
      cover.style.setProperty('--source-height', `${logicalHeight}px`);
      const composition = cover.querySelector('.source-composition');
      composition.style.left = `${(cover.clientWidth - 800 * scale) / 2}px`;
      composition.style.top = `${(cover.clientHeight - logicalHeight * scale) / 2}px`;
    });
    updateScroll();
    renderScreens();
    if (resized) current = target;
    if (!animated()) resetHeading();
  }
  function navigate(id) {
    const index = ids.indexOf(id);
    if (index < 0) return;
    projectEntryUntil=0;
    if(index===1 && mobile.matches){current=target=0;writeScrollY(0);projectEntryUntil=performance.now()+700;}
    scrollTo({ top: track.offsetTop + anchors[index], behavior: 'instant' });
    updateScroll();
    current = target;
  }
  addEventListener('portfolio-screen-navigate',event=>navigate(event.detail?.id));
  document.querySelector('.site-header [data-home-link]')?.addEventListener('click',event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();navigate('hero');
  });
  addEventListener('portfolio-layout-request', () => notifySections(true));
  addEventListener('portfolio-section-navigate', event => {
    const index = ids.indexOf(event.detail?.id);
    if (index < 2) return;
    const progress = Math.max(0, Math.min(1, Number(event.detail.progress) || 0));
    // A jump to a chosen card is deliberate: the fling stops below must not cut it short.
    seekOffset = anchors[index] + progress * Math.max(1, sectionSpan(index) - 100);
    scrollTo({ top:track.offsetTop + anchors[index] + progress * Math.max(1, sectionSpan(index) - 100), behavior:'instant' });
    updateScroll();
  });
  cards.forEach(model => {
    model.element.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || !animated() || !projectVisible) return;
      const rect = model.element.getBoundingClientRect();
      model.tx = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      model.ty = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      wake();
    });
    ['pointerleave', 'pointercancel'].forEach(name => model.element.addEventListener(name, () => { model.tx = model.ty = 0; wake(); }));
  });
  addEventListener('blur', () => { cards.forEach(model => { model.tx = model.ty = 0; }); wake(); });
  addEventListener('presentation-progress', event => {
    const nextReady = event.detail.active && event.detail.progress >= .45;
    if (nextReady === ready) return;
    ready = nextReady;
    renderScreens();
    wake();
  });
  addEventListener('scroll', updateScroll, { passive: true });
  // Consume one trigger at a time; discarded wheel momentum never queues more cards.
  // Section entry points: scrolling that crosses into the next section stops
  // exactly at that section's start (or, going back, at the previous section's
  // end). The lock then holds for a minimum time AND until the gesture is over:
  // every wheel/touch event that arrives while locked (trackpad or mouse inertia,
  // a still-moving finger) extends it, so leftover momentum never carries the
  // page through further sections. A new touch starts a fresh gesture.
  function ownScroll(target,delta) {
    if(target.closest?.('dialog[open],.direction-menu,.overlay-select-menu'))return true;
    for(let node=target;node && node!==stage && node!==document.body;node=node.parentElement){
      if(node.scrollHeight>node.clientHeight+2 && /auto|scroll/.test(getComputedStyle(node).overflowY) && (delta>0?node.scrollTop+node.clientHeight<node.scrollHeight-1:node.scrollTop>0))return true;
    }
    return false;
  }
  function triggerInput(delta,event) {
    if(!delta || !showContent.checked || ownScroll(event.target,delta))return;
    if(inputLockId && inputLockId!==ids[activeIndex])clearInputLock();
    const time=inputTime(event);
    if(inputLocked(time)){event.preventDefault();lastLockedInput=Math.max(lastLockedInput,time);return;}
    // Free-scrolling sections (and step sections while their step mode is idle)
    // only need the entry points: a move that crosses into the next section
    // stops exactly at its entry.
    const crossSection=()=>{
      const offset=scrollY-track.offsetTop,desired=offset+delta;
      let next=null,entry=0;
      if(delta>0 && activeIndex<ids.length-1 && desired>=sectionThreshold(activeIndex+1)){next=activeIndex+1;entry=forwardEntry(next);}
      else if(delta<0 && activeIndex>0 && desired<sectionThreshold(activeIndex)){next=activeIndex-1;entry=backwardEntry(next);}
      if(next===null){
        // Sections with their own scroll area (About, Capabilities on phones) block
        // scroll chaining; once that area has reached its end, move the page here
        // or the gesture would die and the page would get stuck.
        if(chainBlocked(event.target)){event.preventDefault();scrollTo({top:track.offsetTop+Math.max(0,desired),behavior:'instant'});updateScroll();}
        return;
      }
      event.preventDefault();lockInput(ids[next],next===5?700:600,time,entry);
      scrollTo({top:track.offsetTop+entry,behavior:'instant'});updateScroll();
    };
    if(activeIndex!==2 && activeIndex!==3){crossSection();return;}
    const state=activeIndex===2?window.capabilitiesRunwaySnapshot?.():window.processJourneySnapshot?.();
    if(!state?.active){crossSection();return;}
    event.preventDefault();if(state.animating)return;
    const index=activeIndex,screen=screens[index],hold=Number(screen.dataset.scrollHold)||450,count=Number(screen.dataset.scrollSteps);
    const step=state.settledStep,start=anchors[index],offset=scrollY-track.offsetTop;
    // Leaving forward triggers where the next section activates (32px before
    // its start) and lands exactly on its entry point.
    const leavingForward=delta>0 && step===count-1;
    const boundary=delta>0?(step<count-1?start+(step+1)*hold+1:sectionThreshold(index+1)):step>0?start+step*hold-1:start-33;
    const desired=offset+delta,crossed=delta>0?desired>=boundary:desired<=boundary;
    // Leaving backward lands on the previous section's own entry (on phones the project list's first card).
    const leavingBackward=delta<0 && step===0;
    const destination=crossed && leavingForward?forwardEntry(index+1):crossed && leavingBackward?backwardEntry(index-1):delta>0?Math.min(desired,boundary):Math.max(desired,boundary);
    if(crossed){
      const leaving=delta>0?step===count-1:step===0;
      lockInput(leaving?ids[index+(delta>0?1:-1)]:ids[index],leaving?600:animated()?(index===2?1300:1800)+100:180,time,destination);
    }
    scrollTo({top:track.offsetTop+destination,behavior:'instant'});updateScroll();
  }
  addEventListener('wheel',event=>{
    if(event.ctrlKey || event.defaultPrevented)return;
    triggerInput(event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1),event);
  },{passive:false});
  // The tallest viewport seen is the one without the browser's address bar.
  let nativeGesture=false,tallestViewport=innerHeight;
  addEventListener('resize',()=>{tallestViewport=Math.max(tallestViewport,innerHeight);},{passive:true});
  addEventListener('touchstart',()=>{nativeGesture=false;tallestViewport=Math.max(tallestViewport,innerHeight);},{passive:true});
  addEventListener('touchstart',event=>{touchY=event.touches.length===1?event.touches[0].clientY:null;touchX=event.touches.length===1?event.touches[0].clientX:null;lastLockedInput=-Infinity;},{passive:true});
  addEventListener('touchmove',event=>{
    if(touchY===null || event.touches.length!==1)return;
    const next=event.touches[0].clientY,delta=touchY-next,dx=event.touches[0].clientX-touchX;touchY=next;touchX=event.touches[0].clientX;
    if(event.target.closest?.('input[type="range"]') && Math.abs(dx)>Math.abs(delta))return;
    if(event.target.closest?.('.cap-runway-index') && Math.abs(dx)>Math.abs(delta))return;
    // A phone's card stage is shorter than the 450px scroll hold. Keep its
    // existing one-step lock, but let a comfortable finger swipe reach it.
    // Phones, step sections: an upward swipe stays a native scroll. Mobile browsers only bring the
    // address bar back for real scrolling; the steps and the section exit follow the scroll position.
    if(coarsePointer.matches && mobile.matches && (activeIndex===2 || activeIndex===3)){
      // Going down while the address bar is showing, the whole gesture stays native once so the bar can hide again.
      if(nativeGesture)return;
      if(delta<0 || innerHeight<tallestViewport-20){nativeGesture=true;return;}
    }
    const gestureDelta=mobile.matches && (activeIndex===2 || activeIndex===3)?delta*4:delta;
    if(!event.defaultPrevented)triggerInput(gestureDelta,event);
  },{passive:false});
  addEventListener('touchend',()=>{touchY=touchX=null;},{passive:true});
  addEventListener('touchcancel',()=>{touchY=touchX=null;},{passive:true});
  addEventListener('keydown',event=>{
    if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.('input,textarea,select,[contenteditable="true"]'))return;
    if(event.key===' ' && event.target.closest?.('button,a,summary'))return;
    const delta={ArrowDown:80,ArrowUp:-80,PageDown:innerHeight*.8,PageUp:-innerHeight*.8,' ':innerHeight*.8*(event.shiftKey?-1:1)}[event.key];
    if(delta)triggerInput(delta,event);
  });
  let measureFrame=0;
  function queueMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(()=>{measureFrame=0;measure();});}
  addEventListener('resize', queueMeasure);
  new ResizeObserver(queueMeasure).observe(stage);
  reducedMotion.addEventListener('change', measure);
  motion.addEventListener('change', measure);
  showContent.addEventListener('change', renderScreens);
  dots.querySelectorAll('[data-screen]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.screen)));
  const headerTargets = { projects: 'projects', work: 'process', about: 'about', contacts: 'contacts' };
  document.querySelectorAll('.site-header [data-info]').forEach(button => {
    button.dataset.sectionNav = 'true';
    button.addEventListener('click', () => navigate(headerTargets[button.dataset.info]));
  });
  document.fonts.ready.then(measure);
  measure();
})();
