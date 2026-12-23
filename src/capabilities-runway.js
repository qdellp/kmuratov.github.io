(() => {
  'use strict';
  const screen = document.getElementById('capabilities');
  const runway = screen?.querySelector('[data-cap-runway]');
  if (!runway) return;
  const stage = runway.querySelector('.cap-runway-stage');
  const items = [...runway.querySelectorAll('[data-cap-item]')];
  const buttons = [...runway.querySelectorAll('[data-cap-index]')];
  const count = items.length;
  const context = runway.querySelector('.cap-runway-context');
  const chart=runway.querySelector('[data-cap-chart]'),chartBars=[...chart.querySelectorAll('i')],chartAnimations=new Set();
  let chartShown=false;
  chartBars.forEach((bar,index)=>bar.style.setProperty('--bar-order',index));
  const copy = items.map(item => ({
    title:item.querySelector('.cap-topic-copy h3').textContent,
    description:item.querySelector('.cap-topic-copy p').textContent
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:700px)');
  const motion = document.getElementById('motion');
  const canAnimate = () => !reduced.matches && (!motion || motion.checked);
  let position = 0, target = 0, active = false, current = -1;
  let frame = 0, stageHeight = stage.clientHeight;
  const holdPixels = Number(screen.dataset.scrollHold) || 450;
  const swipeDuration = 1300;
  let requestedStep = 0, settledStep = 0, swipeFrom = 0, swipeStarted = 0;
  let directNavigation = false, swipeIsDirect = false;
  let contextAnimation,contextRevision=0;
  let drift=0,driftTarget=0,driftFrom=0,driftFrame=0,driftTime=0;
  function driftTick(now) {
    driftFrame=0;if(frame){driftTime=0;return;}const dt=driftTime?Math.min(50,now-driftTime):16;driftTime=now;
    drift+=(driftTarget-drift)*(1-Math.exp(-dt/90));
    if(Math.abs(driftTarget-drift)<.05)drift=driftTarget;
    paint();if(active && drift!==driftTarget)driftFrame=requestAnimationFrame(driftTick);else driftTime=0;
  }
  function followScroll(pixels,step,immediate=false) {
    driftTarget=active && canAnimate()?Math.min(1,Math.max(0,pixels/holdPixels-step))*(narrow.matches?30:58):0;
    if(immediate || !canAnimate()){cancelAnimationFrame(driftFrame);driftFrame=0;drift=driftTarget;}
    else if(!frame && step===settledStep && !driftFrame)driftFrame=requestAnimationFrame(driftTick);
  }
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  function clearChart(hide=false){chartAnimations.forEach(animation=>animation.cancel());chartAnimations.clear();if(hide)chart.classList.remove('is-chart-active');}
  function animateChart(show){
    const starts=chartBars.map(bar=>({transform:`scaleY(${new DOMMatrixReadOnly(getComputedStyle(bar).transform).m22})`,opacity:1}));
    clearChart();chart.classList.toggle('is-chart-active',show);
    if(!canAnimate())return;
    chartBars.forEach((bar,index)=>{
      const animation=bar.animate([starts[index],{transform:show?'scaleY(1)':'scaleY(0)',opacity:1}],{duration:650,delay:(show?index:chartBars.length-1-index)*85,easing:show?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.7,0,.84,0)',fill:'both'});
      chartAnimations.add(animation);animation.finished.then(()=>{chartAnimations.delete(animation);animation.cancel();},()=>{});
    });
  }
  function playChart(){animateChart(true);}

  // Entrance motion belongs to inner layers, leaving the scroll-driven helix free to move.
  const arrivals = items.map(item => {
    const demo = item.querySelector('.cap-demo');
    const arrival = document.createElement('div');
    arrival.className = 'cap-runway-arrival';
    demo.before(arrival); arrival.append(demo);
    return arrival;
  });
  const contextArrival = document.createElement('div');
  contextArrival.className = 'cap-runway-context-arrival';
  contextArrival.append(...context.childNodes); context.append(contextArrival);
  let contextMeasureFrame=0,contextWidth=-1;
  // Titles break into two balanced lines on desktop; on phones the line spans flow inline as one text.
  const titleHTML=title=>{const w=title.split(' ');let best=1,diff=Infinity;for(let i=1;i<w.length;i++){if(w[i-1].length<=2)continue;/* a short preposition stays with the next word */const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<=diff){diff=d;best=i;}}const e=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');return w.length<2?e(title):`<span class="cap-title-line">${e(w.slice(0,best).join(' '))}</span> <span class="cap-title-line">${e(w.slice(best).join(' '))}</span>`;};
  function measureContext(){
    contextMeasureFrame=0;
    for(const [tag,key] of [['h3','--cap-context-title-height'],['p','--cap-context-description-height']]){
      const probe=document.createElement(tag);probe.setAttribute('aria-hidden','true');
      probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:100%;height:auto;min-height:0;margin:0;';
      context.append(probe);let height=0;
      copy.forEach(item=>{if(tag==='h3')probe.innerHTML=titleHTML(item.title);else probe.textContent=item.description;height=Math.max(height,probe.getBoundingClientRect().height);});
      probe.remove();context.style.setProperty(key,`${Math.ceil(height)}px`);
    }
  }
  function queueContextMeasure(){if(!contextMeasureFrame)contextMeasureFrame=requestAnimationFrame(measureContext);}
  new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(Math.abs(width-contextWidth)>.5){contextWidth=width;queueContextMeasure();}}).observe(context);
  document.fonts.ready.then(queueContextMeasure);measureContext();
  addEventListener('resize',queueContextMeasure);

  function revealCurrentIndex(){
    if(!narrow.matches||current<0)return;
    const button=buttons[current],bar=button.parentElement,left=button.offsetLeft,right=left+button.offsetWidth;
    if(left<bar.scrollLeft)bar.scrollTo({left:Math.max(0,left-4),behavior:canAnimate()?'smooth':'instant'});
    else if(right>bar.scrollLeft+bar.clientWidth)bar.scrollTo({left:right-bar.clientWidth+4,behavior:canAnimate()?'smooth':'instant'});
  }
  function renderContext(index) {
    if(index<0)return;
    runway.querySelector('[data-cap-title]').innerHTML = titleHTML(copy[index].title);
    runway.querySelector('[data-cap-description]').textContent = copy[index].description;
    if(narrow.matches)context.scrollTop=0;
  }
  function finishContext() {
    contextRevision++;contextAnimation?.cancel();renderContext(current);
  }
  function transitionContext(index,animate) {
    const revision=++contextRevision;
    const style=getComputedStyle(contextArrival),opacity=style.opacity,transform=style.transform;
    contextAnimation?.cancel();
    if(!animate){renderContext(index);return;}
    // Let the old copy leave before replacing it; both phases follow the card.
    const outgoing=contextArrival.animate([
      {opacity,transform},{opacity:0,transform:'translateY(-4px)'}
    ],{duration:180,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
    contextAnimation=outgoing;
    outgoing.finished.then(()=>{
      if(revision!==contextRevision)return;
      renderContext(index);
      const incoming=contextArrival.animate([
        {opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}
      ],{duration:480,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
      outgoing.cancel();contextAnimation=incoming;
      incoming.finished.then(()=>{if(revision===contextRevision)incoming.cancel();},()=>{});
    },()=>{});
  }
  function updateCurrent(index, animate = true) {
    if (current === index) return;
    current = index;
    buttons.forEach((button, itemIndex) => {
      if (itemIndex === index) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    });
    requestAnimationFrame(revealCurrentIndex);
    items.forEach((item, itemIndex) => {
      const selected = itemIndex === index;
      item.classList.toggle('is-current', selected);
    });
    runway.querySelector('[data-cap-count]').textContent = `${String(index + 1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
    transitionContext(index,active && animate && canAnimate());
  }
  function paint() {
    const mobile = narrow.matches;
    runway.style.setProperty('--cap-scroll-drift',`${drift.toFixed(2)}px`);
    const spread = mobile ? Math.min(183, stageHeight * .39) : Math.min(238, stageHeight * .40);
    items.forEach((item, index) => {
      const distance = index - position;
      const abs = Math.abs(distance);
      if (!active || abs > 1.65 || (mobile && Math.abs(position-target) < .001 && abs > .01)) {
        item.style.visibility = 'hidden';
        item.style.opacity = '0';
        return;
      }
      item.style.visibility = 'visible';
      // The helix stays behind the index and context; the current panel is front-facing.
      const x = Math.sin(distance * 1.12) * (mobile ? 77 : 115);
      const y = distance * spread - drift;
      const scale = Math.max(.38, 1 - abs * .43);
      const opacity = Math.max(0, 1 - abs * .78);
      const rotate = distance * (mobile ? 5 : 8);
      item.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),0) scale(${scale.toFixed(4)}) rotate(${rotate.toFixed(2)}deg)`;
      item.style.opacity = opacity.toFixed(3);
      item.style.filter = `blur(${Math.min(6,abs * 5).toFixed(2)}px)`;
      item.style.zIndex = String(10 - Math.round(abs * 4));
    });
    runway.style.setProperty('--cap-progress', String(position / (count - 1)));
    updateCurrent(clamp(swipeIsDirect && position!==target?target:Math.round(position),0,count-1));
    const showChart=active && current===3 && Math.abs(position-3)<.5;
    if(showChart!==chartShown){chartShown=showChart;if(showChart)playChart();else animateChart(false);}
    const switching = position !== target;
    runway.classList.toggle('is-switching', switching);
    items.forEach((item,index) => {
      const interactive = active && !switching && index === current;
      item.inert = !interactive;
      item.setAttribute('aria-hidden', String(!interactive));
    });
  }
  function tick(now) {
    frame = 0;
    if (!active) return;
    const t = clamp((now - swipeStarted) / swipeDuration,0,1);
    const ease = (1 - Math.cos(Math.PI * t)) / 2;
    position = swipeFrom + (target - swipeFrom) * ease;
    drift = driftFrom + (driftTarget - driftFrom) * ease;
    if (t === 1) position = target;
    paint();
    if (t < 1) frame = requestAnimationFrame(tick);
    else {
      settledStep = target;
      if (requestedStep !== settledStep) requestStep(requestedStep);
    }
  }
  function startSwipe(index, direct = false) {
    cancelAnimationFrame(frame); swipeFrom = position; target = index;
    cancelAnimationFrame(driftFrame);driftFrame=0;driftTime=0;driftFrom=drift;
    swipeStarted = performance.now(); swipeIsDirect = direct;
    if (items.some(item => item.contains(document.activeElement))) buttons[current]?.focus({preventScroll:true});
    paint(); frame = requestAnimationFrame(tick);
  }
  function requestStep(index, immediate = false, direct = false) {
    requestedStep = clamp(index,0,count - 1);
    if (immediate || !canAnimate()) {
      cancelAnimationFrame(frame); frame = 0;
      position = target = settledStep = requestedStep; paint(); return;
    }
    if (direct) {
      if (position === requestedStep) {
        cancelAnimationFrame(frame); frame = 0; target = settledStep = requestedStep; paint();
      } else startSwipe(requestedStep,true);
      return;
    }
    if (frame) {
      if (swipeIsDirect && requestedStep !== target) startSwipe(requestedStep,true);
      else if ((requestedStep - target) * (target - settledStep) < 0) startSwipe(settledStep);
      return;
    }
    if (requestedStep !== settledStep) startSwipe(settledStep + Math.sign(requestedStep - settledStep));
  }
  function seek(detail) {
    const wasActive = active;
    active = Boolean(detail.active);
    const pixels = Number.isFinite(detail.scrollPx) ? detail.scrollPx : (Number(detail.progress) || 0) * detail.span;
    const next = clamp(Math.floor(Math.max(0,pixels) / holdPixels),0,count - 1);
    followScroll(pixels,next,!wasActive || !active);
    if (!active) {
      cancelAnimationFrame(frame); frame = 0;
      finishContext();
      requestStep(next,true);
      return;
    }
    requestStep(next,!wasActive,directNavigation);
    if(!frame)paint();
  }
  function navigate(index, focus = false) {
    const next = clamp(index, 0, count - 1);
    directNavigation = true;
    window.dispatchEvent(new CustomEvent('portfolio-section-navigate', {
      detail:{ id:'capabilities', progress:(next * holdPixels + (next ? 1 : 0)) / (holdPixels * count) }
    }));
    directNavigation = false;
    if (focus) buttons[next].focus({ preventScroll:true });
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => navigate(index)));
  // Text can be read independently of the gallery, including at its scroll edges.
  // The section scroll controller continues to own gestures on the card stage.
  ['touchmove','wheel','keydown'].forEach(name => context.addEventListener(name, event => {
    if (narrow.matches) event.stopPropagation();
  }, {passive:true}));
  context.tabIndex = narrow.matches ? 0 : -1;
  context.setAttribute('aria-label','Описание примера интерфейса');
  runway.addEventListener('keydown', event => {
    if (!event.target.closest('[data-cap-index]')) return;
    let next = Number(event.target.closest('[data-cap-index]').dataset.capIndex);
    if (['ArrowDown','ArrowRight','PageDown'].includes(event.key)) next++;
    else if (['ArrowUp','ArrowLeft','PageUp'].includes(event.key)) next--;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault(); navigate(next, true);
  });
  window.addEventListener('portfolio-section-progress', event => {
    if (event.detail?.id === 'capabilities') seek(event.detail);
  });
  const resize = new ResizeObserver(() => {
    stageHeight=stage.clientHeight;
    if (narrow.matches) {
      // Measure unscaled cards, then fit the largest state into the stage. This
      // also keeps expanded explanations inside the demo on short phones.
      const uiWidth=Math.min(370,stage.clientWidth);
      screen.style.setProperty('--cap-mobile-ui-width',uiWidth+'px');
      const cardHeight=Math.max(...items.map(item=>item.querySelector('.cap-demo').offsetHeight));
      const contentScale=Math.min(1,Math.max(.4,(stageHeight-8)/Math.max(1,cardHeight)));
      screen.style.setProperty('--cap-mobile-ui-scale',contentScale.toFixed(6));
      screen.style.setProperty('--cap-mobile-card-width',(uiWidth*contentScale).toFixed(3)+'px');
    }
    paint();revealCurrentIndex();
  });
  resize.observe(stage);
  items.forEach(item=>resize.observe(item.querySelector('.cap-demo')));
  buttons[0]?.parentElement.addEventListener('transitionend',event=>{if(event.propertyName==='flex-grow')revealCurrentIndex();});
  function settleMotion() {
    if (canAnimate()) return;
    clearChart();
    followScroll(0,0,true);
    finishContext(); requestStep(requestedStep,true);
  }
  reduced.addEventListener('change', settleMotion);
  motion?.addEventListener('change', settleMotion);
  narrow.addEventListener('change', () => {context.tabIndex=narrow.matches?0:-1;paint();});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; finishContext(); }
    else if (active) requestStep(requestedStep,false,true);
  });
  window.capabilitiesRunwaySnapshot = () => ({active,position,target,requestedStep,settledStep,drift,animating:!!frame,holdPixels,swipeDuration,interactive:items.filter(item => !item.inert).length});
  paint();
  window.dispatchEvent(new Event('portfolio-layout-request'));

  // Data exploration: the same dashboard responds to a new time range.
  let period = 'week';
  const metrics = {
    week:{ value:'128', growth:'+18%', heights:[26,48,35,65,55,84,100], values:[8,15,11,20,17,26,31], labels:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'], start:'Пн', end:'Вс', insight:'Команда закрывает заявки на 18% быстрее. Больше всего заявок закрыто в воскресенье.' },
    month:{ value:'546', growth:'+24%', heights:[38,58,75,53,86,91,100], values:[41,63,82,58,94,99,109], labels:['1–4 мая','5–8 мая','9–12 мая','13–16 мая','17–20 мая','21–24 мая','25–31 мая'], start:'1 мая', end:'31 мая', insight:'За месяц закрыто 546 заявок. После обновления фильтров очередь сократилась на 24%.' }
  };
  chartBars.forEach((bar,index)=>{bar.style.setProperty('--height',`${metrics.week.heights[index]}%`);bar.title=`${metrics.week.labels[index]} — ${metrics.week.values[index]} заявок`;});
  runway.querySelectorAll('[data-cap-period]').forEach(button => button.addEventListener('click', () => {
    period = button.dataset.capPeriod;
    const data = metrics[period];
    runway.querySelectorAll('[data-cap-period]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    runway.querySelector('[data-cap-metric]').textContent = data.value;
    runway.querySelector('[data-cap-growth]').textContent = data.growth;
    runway.querySelector('[data-cap-axis]').textContent = data.start;
    runway.querySelector('[data-cap-axis-end]').textContent = data.end;
    runway.querySelector('[data-cap-insight-text]').textContent = data.insight;
    chartBars.forEach((bar,index)=>{bar.style.setProperty('--height',`${data.heights[index]}%`);bar.dataset.overlayHint=`${data.labels[index]} — ${data.values[index]} заявок`;});
    playChart();
    runway.querySelector('[data-cap-chart]').setAttribute('aria-label', `Объём заявок за ${period === 'week' ? 'неделю' : 'месяц'}, к концу периода растёт`);
  }));
  const insight = runway.querySelector('[data-cap-insight]');
  insight.setAttribute('aria-expanded','false');
  let insightAnimation,insightOpen=false;
  insight.addEventListener('click', () => {
    const text = runway.querySelector('[data-cap-insight-text]');
    const height=text.hidden?0:text.getBoundingClientRect().height,opacity=text.hidden?0:getComputedStyle(text).opacity;
    insightAnimation?.cancel();insightOpen=!insightOpen;text.hidden=false;
    const full=text.scrollHeight;
    insight.setAttribute('aria-expanded',String(insightOpen));
    insight.querySelector('span:first-child').textContent=insightOpen?'Скрыть вывод':'Что изменилось?';
    if(!canAnimate()){text.hidden=!insightOpen;return;}
    insightAnimation=text.animate([{height:height+'px',opacity,marginBottom:height? '15px':'0px'},{height:(insightOpen?full:0)+'px',opacity:insightOpen?1:0,marginBottom:insightOpen?'15px':'0px'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
    insightAnimation.finished.then(()=>{text.hidden=!insightOpen;insightAnimation.cancel();},()=>{});
  });
  // Each user keeps an independent access level and a matching status icon.
  const accessIcons={
    viewer:'<svg viewBox="0 0 20 20"><path d="M10 5c-2-1.5-4-2-7-1v11c3-1 5-.5 7 1 2-1.5 4-2 7-1V4c-3-1-5-.5-7 1Zm0 0v11"/></svg>',
    editor:'<svg viewBox="0 0 20 20"><path d="m4 13 8.8-8.8a1.7 1.7 0 0 1 2.4 0l.6.6a1.7 1.7 0 0 1 0 2.4L7 16l-4 1 1-4Zm7.5-7.5 3 3M4 13l3 3"/></svg>',
    admin:'<svg viewBox="0 0 20 20"><path d="m10 2 6 2.5v5c0 4-3 6.5-6 8.5-3-2-6-4.5-6-8.5v-5L10 2Z"/><path d="m7 10 2 2 4-4"/></svg>'
  };
  runway.querySelectorAll('[data-access-row]').forEach(row=>{
    const select=row.querySelector('[data-access-select]'),icon=row.querySelector('[data-access-icon]'),name=row.querySelector('[data-access-name]').textContent;
    function syncAccess(announce=false){
      row.dataset.access=select.value;icon.innerHTML=accessIcons[select.value];icon.setAttribute('aria-label',select.selectedOptions[0].textContent);
      if(announce){
        runway.querySelector('[data-cap-role-feedback]').textContent=name+': '+select.selectedOptions[0].textContent;runway.querySelector('[data-access-saved]').textContent='Изменения сохранены';
        if(canAnimate())icon.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}],{duration:250,easing:'ease-out'});
      }
    }
    select.addEventListener('change',()=>syncAccess(true));syncAccess();
  });
  // Import recovery: a warning explains the next action instead of ending the flow.
  const recovery = runway.querySelector('.cap-recovery');
  const importAction = runway.querySelector('[data-cap-import-action]');
  let recoverySizeAnimation;
  function settleRecoverySize() {
    recoverySizeAnimation?.cancel();
    recoverySizeAnimation = null;
  }
  function animateRecoverySize(fromHeight) {
    // Computed CSS height stays in local pixels even inside the zoomed card.
    const toHeight = getComputedStyle(recovery).height;
    if (!canAnimate() || Math.abs(parseFloat(fromHeight)-parseFloat(toHeight)) < .5) return;
    const animation = recovery.animate([{height:fromHeight},{height:toHeight}], {
      duration:560, easing:'cubic-bezier(.22,1,.36,1)', fill:'both'
    });
    recoverySizeAnimation = animation;
    animation.finished.then(() => {
      if (recoverySizeAnimation !== animation) return;
      // Return to intrinsic height so wrapping and future edits remain responsive.
      settleRecoverySize();
    }, () => {});
  }
  const settleRecoveryMotion = () => { if (!canAnimate()) settleRecoverySize(); };
  reduced.addEventListener('change',settleRecoveryMotion);
  motion?.addEventListener('change',settleRecoveryMotion);
  const importStates = {
    ready:{ title:'Заявки.csv', detail:'128 строк · готово к проверке', note:'Данные можно проверить до загрузки', action:'Проверить', feedback:'Новый файл готов к проверке' },
    warning:{ title:'Нашлось 2 повтора', detail:'126 уникальных заявок · ничего не потеряно', note:'Объединим повторы. Исходный файл сохранится.', action:'Объединить и загрузить', feedback:'Найдено два повтора. Можно безопасно объединить их и продолжить.' },
    success:{ title:'Данные в порядке', detail:'126 заявок добавлено в реестр', note:'Повторы объединены. Можно продолжать работу.', action:'Загрузить ещё', feedback:'126 заявок успешно загружено. Повторы объединены.' }
  };
  function importState(name) {
    // Retarget an interrupted resize from its current visible height.
    const fromHeight = getComputedStyle(recovery).height;
    settleRecoverySize();
    const data = importStates[name];
    recovery.dataset.capRecoveryState = name;
    recovery.querySelector('.cap-success-wave')?.remove();
    if(name==='success' && canAnimate()){
      const wave=document.createElement('span');wave.className='cap-success-wave';wave.setAttribute('aria-hidden','true');recovery.append(wave);
      const icon=recovery.querySelector('.cap-import-symbol');
      wave.style.left=(icon.offsetLeft+icon.offsetWidth/2)+'px';wave.style.top=(icon.offsetTop+icon.offsetHeight/2)+'px';
      wave.addEventListener('animationend',()=>wave.remove(),{once:true});
    }
    runway.querySelector('[data-cap-import-title]').textContent = data.title;
    runway.querySelector('[data-cap-import-detail]').textContent = data.detail;
    runway.querySelector('[data-cap-import-note]').textContent = data.note;
    runway.querySelector('[data-cap-import-feedback]').textContent = data.feedback;
    importAction.replaceChildren(document.createTextNode(data.action + ' '));
    const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden','true'); arrow.textContent = name === 'success' ? '↺' : '↗'; importAction.append(arrow);
    animateRecoverySize(fromHeight);
    if (canAnimate()) recovery.querySelector('.cap-import-symbol').animate([
      { transform:'scale(.87)', opacity:.45 }, { transform:'scale(1)', opacity:1 }
    ], { duration:420, easing:'cubic-bezier(.16,1,.3,1)' });
  }
  importAction.addEventListener('click', () => {
    const state = recovery.dataset.capRecoveryState;
    importState(state === 'ready' ? 'warning' : state === 'warning' ? 'success' : 'ready');
  });
  runway.querySelector('[data-cap-import-reset]').addEventListener('click', () => importState('ready'));
})();
