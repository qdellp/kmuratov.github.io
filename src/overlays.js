(() => {
  'use strict';
  const motion = document.getElementById('motion');
  const syncMotion = () => document.documentElement.classList.toggle('overlay-motion-paused', Boolean(motion && !motion.checked));
  motion?.addEventListener('change', syncMotion);
  syncMotion();
  function setSurfaceSide(surface, above = false) {
    surface.dataset.overlaySide = above ? 'above' : 'below';
    surface.style.setProperty('--overlay-origin', above ? '50% 100%' : '50% 0');
    const items = [...surface.querySelector('.overlay-content').children];
    items.forEach((item,index) => item.style.setProperty('--overlay-order',String(above ? items.length - index - 1 : index)));
  }
  function enhanceSurface(surface, type = 'items') {
    surface.classList.add('overlay-surface');
    const content = document.createElement(type === 'label' ? 'span' : 'div');
    content.className = 'overlay-content';
    if (type === 'label') {
      const label = document.createElement('span');
      label.className = 'overlay-item overlay-label';
      label.append(...surface.childNodes); content.append(label);
    } else if (type === 'lines') {
      [...surface.childNodes].forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          if (!node.textContent.trim()) { node.remove(); return; }
          const line = document.createElement('span');
          line.className = 'overlay-item overlay-line'; line.append(node); content.append(line);
        } else if (node.nodeName === 'BR') node.remove();
        else { node.classList.add('overlay-item'); content.append(node); }
      });
    } else {
      content.append(...surface.childNodes);
      [...content.children].forEach(item => item.classList.add('overlay-item'));
    }
    surface.append(content); setSurfaceSide(surface);
    return content;
  }
  const direction = document.getElementById('direction-picker');
  function restartSurface(surface,open){
    surface.classList.add('overlay-restarting');
    if(open){void surface.offsetWidth;surface.classList.remove('overlay-restarting');}
  }
  if(direction){
    const menu=direction.querySelector('.direction-menu'),summary=direction.querySelector('summary');
    enhanceSurface(menu);
    const topLayer=typeof menu.showPopover==='function';
    if(topLayer){menu.setAttribute('popover','manual');menu.classList.add('direction-floating');}
    let desired=false,version=0;
    const animated=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches && (!motion || motion.checked);
    function position(){
      if(!topLayer)return;const rect=summary.getBoundingClientRect();
      menu.style.left=Math.max(10,Math.min(innerWidth-menu.offsetWidth-10,rect.left))+'px';
      menu.style.top=(rect.bottom+12)+'px';
    }
    function finishClose(token){
      if(token!==version || desired)return;
      if(topLayer && menu.matches(':popover-open'))menu.hidePopover();
      direction.open=false;direction.closest('.site-header').classList.remove('direction-inline-open');
      restartSurface(menu,false);
    }
    function setOpen(open){
      open=Boolean(open);if(desired===open)return;
      desired=open;const token=++version;summary.setAttribute('aria-expanded',String(open));
      if(open){
        if(!direction.open){
          direction.open=true;
          if(topLayer)menu.showPopover();else direction.closest('.site-header').classList.add('direction-inline-open');
          position();restartSurface(menu,true);
        }else menu.getAnimations({subtree:true}).forEach(animation=>{animation.playbackRate=1;animation.play();});
      }else{
        const animations=menu.getAnimations({subtree:true});
        if(!animated() || !animations.length){finishClose(token);return;}
        animations.forEach(animation=>animation.reverse());
        Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>finishClose(token));
      }
    }
    window.setDirectionMenuOpen=setOpen;
    summary.setAttribute('aria-expanded','false');
    summary.addEventListener('click',event=>{event.preventDefault();setOpen(!desired);});
    menu.addEventListener('pointerenter',()=>{if(matchMedia('(hover:hover)').matches)setOpen(true);});
    direction.addEventListener('keydown',event=>{if(event.key==='Escape'){setOpen(false);summary.focus({preventScroll:true});}});
    addEventListener('resize',()=>{if(desired)position();});
    addEventListener('scroll',()=>{if(desired)position();},{passive:true});
  }
  document.querySelectorAll('.section-dots button').forEach(button => {
    const tooltip = button.querySelector('.section-tooltip');
    if (tooltip) enhanceSurface(tooltip,'label');
    const restore = () => button.classList.remove('overlay-hint-dismissed');
    button.addEventListener('pointerenter',restore);
    button.addEventListener('focus',restore);
    button.addEventListener('blur',restore);
    button.addEventListener('keydown',event => {
      if (event.key === 'Escape') button.classList.add('overlay-hint-dismissed');
    });
  });

  // Native title hints become one shared surface, measured only when it opens.
  const hint = document.createElement('div');
  hint.id = 'site-tooltip'; hint.className = 'site-tooltip'; hint.role = 'tooltip';
  hint.setAttribute('aria-hidden','true'); document.body.append(hint);
  const hintLabel = enhanceSurface(hint,'label').firstElementChild;
  let hintTarget = null, hintTimer = 0;
  const titles = [...document.querySelectorAll('[title]')];
  const settings = document.getElementById('settings-toggle');
  if (settings && !settings.title) settings.title = 'Настройки сферы';
  if (settings && !titles.includes(settings)) titles.push(settings);
  function hideHint() {
    if (!hintTarget && !hintTimer) return;
    clearTimeout(hintTimer); hintTimer = 0;
    hint.classList.remove('is-visible'); hint.setAttribute('aria-hidden','true');
    if (hintTarget) {
      const ids = (hintTarget.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== hint.id);
      if (ids.length) hintTarget.setAttribute('aria-describedby',ids.join(' ')); else hintTarget.removeAttribute('aria-describedby');
    }
    hintTarget = null;
  }
  function showHint(target) {
    hideHint();
    if (target.closest('[inert]') || target.getAttribute('aria-expanded') === 'true') return;
    hintTarget = target; hintLabel.textContent = target.dataset.overlayHint;
    const anchor = target.getBoundingClientRect(), width = hint.offsetWidth, height = hint.offsetHeight;
    hint.style.left = `${Math.max(10,Math.min(innerWidth - width - 10,anchor.left + anchor.width / 2 - width / 2))}px`;
    const above = anchor.top > height + 18;
    hint.style.top = `${above ? anchor.top - height - 9 : anchor.bottom + 9}px`;
    setSurfaceSide(hint,above);
    const ids = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    target.setAttribute('aria-describedby',[...ids,hint.id].join(' '));
    hint.setAttribute('aria-hidden','false'); hint.classList.add('is-visible');
  }
  function enhanceHint(target) {
    const text = target.getAttribute('title');
    if (!text) return;
    target.dataset.overlayHint = text; target.removeAttribute('title');
    target.addEventListener('pointerenter',event => {
      if (event.pointerType === 'touch') return;
      clearTimeout(hintTimer); hintTimer = setTimeout(() => showHint(target),180);
    });
    target.addEventListener('pointerleave',hideHint);
    target.addEventListener('focus',() => showHint(target));
    target.addEventListener('blur',hideHint);
    target.addEventListener('pointerdown',hideHint);
  }
  titles.forEach(enhanceHint);
  document.querySelectorAll('#capabilities .cap-spec').forEach(spec => {
    enhanceSurface(spec.querySelector('div'),'lines');
    const surface=spec.querySelector('div');surface.classList.add('overlay-controlled');
    let desired=spec.open,animation,surfaceAnimation,version=0;
    spec.querySelector('summary').addEventListener('click',event=>{
      event.preventDefault();desired=!desired;const token=++version;
      const start=spec.getBoundingClientRect().height;
      const opacity=spec.open?getComputedStyle(surface).opacity:0;
      animation?.cancel();surfaceAnimation?.cancel();spec.open=false;
      const closed=spec.getBoundingClientRect().height;spec.open=true;
      const full=spec.getBoundingClientRect().height;
      if(matchMedia('(prefers-reduced-motion: reduce)').matches || motion && !motion.checked){spec.open=desired;return;}
      const options={duration:360,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'};
      animation=spec.animate([{height:start+'px'},{height:(desired?full:closed)+'px'}],options);
      surfaceAnimation=surface.animate([{opacity},{opacity:desired?1:0}],options);
      animation.finished.then(()=>{if(token!==version)return;spec.open=desired;animation.cancel();surfaceAnimation.cancel();},()=>{});
    });
  });
  const registryRows = document.querySelector('[data-registry-rows]');
  if (registryRows) new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType !== 1) return;
      if (node.hasAttribute('title')) enhanceHint(node);
      node.querySelectorAll('[title]').forEach(enhanceHint);
    }));
  }).observe(registryRows,{childList:true,subtree:true});

  // Keep the real select and its change event as the registry's source of truth.
  let activeSelect = null;
  document.querySelectorAll('select[data-registry-filter],select[data-access-select]').forEach((select,index) => {
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.className = 'overlay-select-trigger';
    trigger.setAttribute('aria-haspopup','listbox'); trigger.setAttribute('aria-expanded','false');
    const menu = document.createElement('div');
    menu.id = `overlay-select-${index}`; menu.className = 'overlay-select-menu';
    menu.role = 'listbox'; menu.setAttribute('aria-label',select.getAttribute('aria-label') || 'Выбрать');
    menu.hidden = true;
    trigger.setAttribute('aria-controls',menu.id);
    if(select.hasAttribute('data-access-select')){trigger.classList.add('cap-access-trigger');menu.classList.add('cap-access-menu');}
    const topLayer = typeof menu.showPopover === 'function';
    if (topLayer) menu.setAttribute('popover','manual');
    const buttons = [...select.options].map(option => {
      const button = document.createElement('button');
      button.type = 'button'; button.role = 'option'; button.tabIndex = -1;
      button.textContent = option.textContent; button.disabled = option.disabled;
      button.dataset.value = option.value; menu.append(button);
      return button;
    });
    enhanceSurface(menu);
    function sync() {
      const option = select.selectedOptions[0];
      trigger.textContent = option?.textContent || '';
      trigger.setAttribute('aria-label',`${select.getAttribute('aria-label') || 'Выбрать'}: ${trigger.textContent}`);
      trigger.disabled = select.disabled;
      buttons.forEach(button => button.setAttribute('aria-selected',String(button.dataset.value === select.value)));
    }
    const close = (focus = false) => {
      if (menu.hidden) return;
      if (topLayer && menu.matches(':popover-open')) menu.hidePopover();
      menu.hidden = true; menu.classList.remove('is-open'); trigger.setAttribute('aria-expanded','false');
      if (activeSelect?.menu === menu) activeSelect = null;
      if (focus) trigger.focus({preventScroll:true});
    };
    function position() {
      const rect = trigger.getBoundingClientRect();
      const width = menu.offsetWidth, height = menu.offsetHeight;
      const above = innerHeight - rect.bottom < height + 14 && rect.top > height + 14;
      menu.style.left = `${Math.max(8,Math.min(innerWidth - width - 8,rect.right - width))}px`;
      menu.style.top = `${Math.max(8,above ? rect.top - height - 7 : Math.min(innerHeight - height - 8,rect.bottom + 7))}px`;
      setSurfaceSide(menu,above);
    }
    function open(focus = false,last = false) {
      hideHint(); if (activeSelect) activeSelect.close();
      sync(); menu.hidden = false;
      if (topLayer) menu.showPopover();
      position(); menu.classList.add('is-open'); trigger.setAttribute('aria-expanded','true');
      activeSelect = {menu,trigger,close};
      if (focus) (last ? buttons.at(-1) : buttons.find(button => button.dataset.value === select.value))?.focus({preventScroll:true});
    }
    trigger.addEventListener('click',() => menu.hidden ? open() : close());
    trigger.addEventListener('keydown',event => {
      if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
      event.preventDefault(); open(true,event.key === 'End');
      if (event.key === 'Home') buttons[0]?.focus({preventScroll:true});
    });
    buttons.forEach(button => button.addEventListener('click',() => {
      select.value = button.dataset.value; sync(); close(true);
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }));
    let typed = '', typingTimer = 0;
    menu.addEventListener('keydown',event => {
      const enabled = buttons.filter(button => !button.disabled);
      const current = enabled.indexOf(document.activeElement);
      let next = current;
      if (event.key === 'ArrowDown') next = (current + 1) % enabled.length;
      else if (event.key === 'ArrowUp') next = (current - 1 + enabled.length) % enabled.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = enabled.length - 1;
      else if (event.key === 'Escape') { event.preventDefault(); close(true); return; }
      else if (event.key === 'Tab') { close(true); return; }
      else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && event.key !== ' ') {
        clearTimeout(typingTimer); typed += event.key.toLocaleLowerCase('ru');
        const match = enabled.find(button => button.textContent.toLocaleLowerCase('ru').startsWith(typed));
        typingTimer = setTimeout(() => {typed = '';},500);
        if (match) {event.preventDefault(); match.focus({preventScroll:true});} return;
      } else return;
      event.preventDefault(); enabled[next]?.focus({preventScroll:true});
    });
    select.classList.add('overlay-native-select'); select.tabIndex = -1; select.setAttribute('aria-hidden','true');
    select.after(trigger); document.body.append(menu); select.addEventListener('change',sync);
    select.closest('.cap-registry')?.querySelectorAll('[data-registry-reset],[data-registry-clear]').forEach(button => button.addEventListener('click',sync));
    sync();
  });
  document.addEventListener('pointerdown',event => {
    if (activeSelect && !activeSelect.menu.contains(event.target) && !activeSelect.trigger.contains(event.target)) activeSelect.close();
  },{passive:true});
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      if (activeSelect) activeSelect.close(true);
      if (direction?.open) { window.setDirectionMenuOpen(false); direction.querySelector('summary').focus({preventScroll:true}); }
      hideHint();
    }
  });
  const dismiss = () => {hideHint(); if (activeSelect) activeSelect.close();};
  addEventListener('resize',dismiss,{passive:true});
  addEventListener('scroll',dismiss,{passive:true,capture:true});
})();
