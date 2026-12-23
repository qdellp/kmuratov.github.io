(() => {
  'use strict';
  const section = document.getElementById('process');
  if (!section) return;
  const viewport = section.querySelector('.process-viewport');
  const journey = section.querySelector('.process-journey');
  const stops = [...section.querySelectorAll('.process-stop')];
  const tiles = stops.map(stop => stop.querySelector('.process-tile'));
  const threads = [...section.querySelectorAll('.process-thread')];
  const threadMotion = threads.map(thread => ({
    base: thread.querySelector('.process-thread-native'),
    originalSpan: thread.querySelector('.process-thread-native-span'),
    color: thread.querySelector('.process-thread-color'),
    strokes: [...thread.querySelectorAll('.process-thread-gradient')],
    palettes: [...thread.querySelectorAll('.process-thread-palette')],
    length: 0, span: 0, points: []
  }));
  const buttons = [...section.querySelectorAll('[data-process-step]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.getElementById('motion');
  const clamp = value => Math.max(0, Math.min(1, value));
  let progress = 0, active = false, currentStep = -1, lastPosition = 0, direction = 1;
  let cardSize = 300, blockHeight = 300, pitch = 750, viewportHeight = 500, width = 1000;
  const mobile=matchMedia('(max-width:800px)');
  let layoutFrame = 0, waveFrames = new Set();
  const holdPixels = Number(section.dataset.scrollHold) || 450;
  const travelDuration = 1800;
  let requestedStep = 0, settledStep = 0, travelTarget = 0, travelFrame = 0;
  let travelFrom = 0, travelStarted = 0, directNavigation = false, travelIsDirect = false;
  const canAnimate = () => !reduced.matches && (!motion || motion.checked);
  const tiltModels=tiles.map(tile=>({tile,x:0,y:0,scale:1,tx:0,ty:0,ts:1,rect:null}));
  let tiltFrame=0,tiltTime=0;
  function tiltTick(now){
    tiltFrame=0;const dt=tiltTime?Math.min(50,now-tiltTime):16;tiltTime=now;
    const blend=1-Math.exp(-dt/130);let changing=false;
    tiltModels.forEach(model=>{
      for(const [key,target,epsilon] of [['x','tx',.002],['y','ty',.002],['scale','ts',.0001]]){
        model[key]+=(model[target]-model[key])*blend;
        if(Math.abs(model[key]-model[target])<epsilon)model[key]=model[target];else changing=true;
      }
      model.tile.style.setProperty('--process-hover-x',`${model.x.toFixed(3)}deg`);
      model.tile.style.setProperty('--process-hover-y',`${model.y.toFixed(3)}deg`);
      model.tile.style.setProperty('--process-hover-scale',model.scale.toFixed(4));
    });
    if(active && canAnimate() && changing)tiltFrame=requestAnimationFrame(tiltTick);else tiltTime=0;
  }
  function resetTilt(){
    cancelAnimationFrame(tiltFrame);tiltFrame=0;tiltTime=0;
    tiltModels.forEach(model=>{model.x=model.y=model.tx=model.ty=0;model.scale=model.ts=1;model.rect=null;model.tile.style.removeProperty('--process-hover-x');model.tile.style.removeProperty('--process-hover-y');model.tile.style.removeProperty('--process-hover-scale');});
  }
  tiltModels.forEach(model=>{
    model.tile.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')model.rect=model.tile.getBoundingClientRect();});
    model.tile.addEventListener('pointermove',event=>{
      if(!active || !canAnimate() || event.pointerType==='touch')return;
      const rect=model.rect || (model.rect=model.tile.getBoundingClientRect());
      model.tx=-Math.max(-.5,Math.min(.5,(event.clientY-rect.top)/rect.height-.5))*12;
      model.ty=Math.max(-.5,Math.min(.5,(event.clientX-rect.left)/rect.width-.5))*12;model.ts=1.025;
      if(!tiltFrame)tiltFrame=requestAnimationFrame(tiltTick);
    });
    const leave=()=>{model.tx=model.ty=0;model.ts=1;model.rect=null;if(!tiltFrame)tiltFrame=requestAnimationFrame(tiltTick);};
    model.tile.addEventListener('pointerleave',leave);model.tile.addEventListener('pointercancel',leave);
  });
  let drift=0,driftTarget=0,driftFrom=0,driftFrame=0,driftTime=0;
  function driftTick(now) {
    driftFrame=0;if(travelFrame){driftTime=0;return;}const dt=driftTime?Math.min(50,now-driftTime):16;driftTime=now;
    drift+=(driftTarget-drift)*(1-Math.exp(-dt/90));
    if(Math.abs(driftTarget-drift)<.05)drift=driftTarget;
    paint();if(active && drift!==driftTarget)driftFrame=requestAnimationFrame(driftTick);else driftTime=0;
  }
  function followScroll(pixels,step,immediate=false) {
    driftTarget=active && canAnimate()?Math.min(1,Math.max(0,pixels/holdPixels-step))*(width<=700?22:40):0;
    if(immediate || !canAnimate()){cancelAnimationFrame(driftFrame);driftFrame=0;drift=driftTarget;}
    else if(!travelFrame && step===settledStep && !driftFrame)driftFrame=requestAnimationFrame(driftTick);
  }
  function stopTravel() {
    cancelAnimationFrame(travelFrame); travelFrame = 0;
  }
  function travel(now) {
    travelFrame = 0;
    if (!active) return;
    const t = clamp((now - travelStarted) / travelDuration);
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    progress = travelFrom + (travelTarget / (stops.length - 1) - travelFrom) * eased;
    drift = driftFrom + (driftTarget - driftFrom) * eased;
    paint();
    if (t < 1) travelFrame = requestAnimationFrame(travel);
    else {
      settledStep = travelTarget;
      if (requestedStep !== settledStep) requestStep(requestedStep);
    }
  }
  function startTravel(index, direct = false) {
    stopTravel(); travelTarget = index; travelIsDirect = direct; travelFrom = progress; travelStarted = performance.now();
    cancelAnimationFrame(driftFrame);driftFrame=0;driftTime=0;driftFrom=drift;
    travelFrame = requestAnimationFrame(travel);
  }
  function requestStep(index, immediate = false, direct = false) {
    requestedStep = Math.max(0,Math.min(stops.length - 1,index));
    if (immediate || !canAnimate()) {
      stopTravel(); settledStep = travelTarget = requestedStep;
      progress = requestedStep / (stops.length - 1); paint(); return;
    }
    if (direct) { startTravel(requestedStep,true); return; }
    if (travelFrame) {
      if (travelIsDirect && requestedStep !== travelTarget) { startTravel(requestedStep,true); return; }
      // A reversed gesture can reverse the current movement without a jump.
      if ((requestedStep - travelTarget) * (travelTarget - settledStep) < 0) startTravel(settledStep);
      return;
    }
    if (requestedStep !== settledStep) startTravel(settledStep + Math.sign(requestedStep - settledStep));
  }
  function cacheThreadGeometry(model) {
    // The original Figma curve and highlight length stay in their native units.
    // Read geometry once per layout, then scroll only changes cached coordinates.
    model.length = model.base.getTotalLength();
    model.span = model.originalSpan.getTotalLength();
    model.points = Array.from({ length: 1025 }, (_, index) => {
      const point = model.base.getPointAtLength(model.length * index / 1024);
      return { x: point.x, y: point.y };
    });
    model.strokes.forEach(stroke => {
      stroke.setAttribute('stroke-dasharray', `${model.span} ${model.length + model.span + 1}`);
    });
  }
  function pointAt(model, distance) {
    const position = distance / model.length * 1024;
    const index = Math.max(0, Math.min(1023, Math.floor(position)));
    const a = model.points[index], b = model.points[index + 1];
    const mix = position - index;
    // Extrapolation keeps the gradient's length at the beginning and end.
    return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
  }
  function paintThread(index, phase, inside) {
    threadMotion.forEach((model, item) => {
      if (!model.points.length) return;
      const local = clamp((phase - inside) / (1 - inside * 2));
      const visible = active && item === index && local > 0 && local < 1;
      model.color.setAttribute('opacity', visible ? '1' : '0');
      if (!visible) return;
      // Animate the existing mint/cyan/violet segment along the exact native path.
      const head = local * (model.length + model.span), tail = head - model.span;
      const start = pointAt(model, tail), end = pointAt(model, head);
      model.strokes.forEach(stroke => stroke.setAttribute('stroke-dashoffset', String(-tail)));
      model.palettes.forEach(palette => {
        palette.setAttribute('x1', start.x.toFixed(3)); palette.setAttribute('y1', start.y.toFixed(3));
        palette.setAttribute('x2', end.x.toFixed(3)); palette.setAttribute('y2', end.y.toFixed(3));
      });
    });
  }
  function wave(index) {
    const tile = tiles[index];
    if (!tile || !active || !canAnimate()) return;
    tile.classList.remove('is-wave');
    tile.dataset.waveDirection = direction < 0 ? 'up' : 'down';
    tile.style.setProperty('--wave-origin-y',direction < 0 ? '100%' : '0%');
    const frame = requestAnimationFrame(() => {
      waveFrames.delete(frame);
      if (active && canAnimate()) tile.classList.add('is-wave');
    });
    waveFrames.add(frame);
  }
  function setCurrent(index, animate) {
    if (index === currentStep) return;
    currentStep = index;
    stops.forEach((stop, item) => stop.classList.toggle('is-current', item === index));
    buttons.forEach((button, item) => {
      if (item === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    if (animate) wave(index);
  }
  function paint() {
    const position = progress * (stops.length - 1);
    if (Math.abs(position - lastPosition) > .00001) direction = position > lastPosition ? 1 : -1;
    lastPosition = position;
    const index = Math.min(stops.length - 2, Math.floor(position));
    const phase = position - index;
    const inside = cardSize / (2 * pitch);
    const offset = (viewportHeight - blockHeight) / 2 - progress * (stops.length - 1) * pitch - drift;
    journey.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    paintThread(index, phase, inside);
    // Fill the card when the leading edge actually reaches it, in either direction.
    const model = threadMotion[index];
    const fullSpan = model.length + model.span;
    const forwardArrival = inside + (1 - inside * 2) * model.length / fullSpan;
    const reverseArrival = inside + (1 - inside * 2) * model.span / fullSpan;
    const reached = direction < 0 ? (phase <= reverseArrival ? index : index + 1) : (phase >= forwardArrival ? index + 1 : index);
    setCurrent(Math.max(0, Math.min(stops.length - 1, reached)), active);
  }
  function measure() {
    layoutFrame = 0;
    width = journey.clientWidth;
    section.style.setProperty('--process-heading-space',(section.querySelector('.process-heading').offsetHeight+18)+'px');
    viewportHeight = viewport.clientHeight;
    const copyHeight=Math.max(...stops.map(stop=>stop.querySelector('.process-step-copy').offsetHeight));
    const copyGap=mobile.matches?(parseFloat(getComputedStyle(stops[0]).rowGap)||20):0;
    cardSize = mobile.matches ? Math.min(380,Math.max(140,width-24),Math.max(180,viewportHeight-copyHeight-copyGap-24)) : Math.min(320,Math.max(136,width*.26),viewportHeight*.8);
    // Keep small-screen UI labels readable; allow the current step to scroll
    // when card and copy cannot both fit, rather than shrinking the card again.
    section.classList.toggle('has-mobile-step-scroll',mobile.matches && cardSize+copyHeight+copyGap+22>viewportHeight);
    section.style.setProperty('--process-stop-max-height',Math.max(120,viewportHeight-12)+'px');
    section.style.setProperty('--process-card-size', `${cardSize.toFixed(2)}px`);
    blockHeight=mobile.matches ? Math.max(...stops.map(stop=>stop.offsetHeight)) : cardSize;
    pitch=mobile.matches?Math.max(blockHeight+Math.max(120,viewportHeight*.25),(viewportHeight+blockHeight)/2+65):cardSize*2;
    stops.forEach((stop,index)=>{stop.style.top=`${index*pitch}px`;});
    const scaleX = mobile.matches ? (width/2-10)/386 : (width-cardSize)/783;
    const scaleY = (pitch - cardSize) / 666;
    threads.forEach((thread, index) => {
      const reverse = index%2;
      const curve=mobile.matches?'M386.5 0C386.5 230.135 0.5 154.5 0.5 337.5C0.5 566 386.5 451.458 386.5 666':'M0.5 0C0.5 441.294 783.5 217.637 783.5 666';
      const changed=threadMotion[index].base.getAttribute('d')!==curve || !threadMotion[index].points.length;
      if(changed){
        [threadMotion[index].base,...threadMotion[index].strokes].forEach(path=>path.setAttribute('d',curve));
        cacheThreadGeometry(threadMotion[index]);
      }
      const x=mobile.matches?width/2+(reverse?386.5:-386.5)*scaleX:reverse?width-cardSize/2+.5*scaleX:cardSize/2-.5*scaleX;
      thread.style.left = `${x}px`;
      thread.style.top = `${index * pitch + cardSize}px`;
      thread.style.transform = `scale(${reverse ? -scaleX : scaleX}, ${scaleY})`;
    });
    paint();
  }
  function queueMeasure() { if (!layoutFrame) layoutFrame = requestAnimationFrame(measure); }
  window.addEventListener('resize', queueMeasure, { passive: true });
  new ResizeObserver(queueMeasure).observe(viewport);
  window.addEventListener('portfolio-section-progress', event => {
    const detail = event.detail;
    if (!detail || detail.id !== 'process') return;
    const entered = !active && !!detail.active;
    active = !!detail.active;
    const pixels = Number.isFinite(detail.scrollPx) ? detail.scrollPx : (Number(detail.progress) || 0) * detail.span;
    const nextStep = Math.min(stops.length - 1,Math.floor(Math.max(0,pixels) / holdPixels));
    followScroll(pixels,nextStep,entered || !active);
    if (!active) {
      stopTravel();
      resetTilt();
      waveFrames.forEach(frame => cancelAnimationFrame(frame)); waveFrames.clear();
      tiles.forEach(tile => tile.classList.remove('is-wave'));
    }
    requestStep(nextStep,entered || !active,directNavigation);
    if(!travelFrame)paint();
    directNavigation = false;
    if (entered) { direction = nextStep === stops.length - 1 ? -1 : 1; wave(currentStep); }
  });
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    directNavigation = true;
    const scrollProgress = (index * holdPixels + (index ? 1 : 0)) / (holdPixels * stops.length);
    window.dispatchEvent(new CustomEvent('portfolio-section-navigate', { detail: { id: 'process', progress: scrollProgress } }));
    directNavigation = false;
  }));
  const settleMotion = () => {
    if (!canAnimate()) {
      resetTilt();
      followScroll(0,0,true);
      tiles.forEach(tile => tile.classList.remove('is-wave'));
      requestStep(requestedStep,true);
    }
  };
  reduced.addEventListener('change', settleMotion);
  if (motion) motion.addEventListener('change', settleMotion);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTravel();
    else if (active) requestStep(requestedStep);
  });
  tiles.forEach(tile => tile.addEventListener('animationend', event => {
    if (event.animationName === 'process-card-wave' || event.animationName === 'process-card-wave-up') tile.classList.remove('is-wave');
  }));
  document.fonts.ready.then(queueMeasure);
  window.processJourneySnapshot = () => ({ active,progress,drift,holdPixels,requestedStep,settledStep,animating:!!travelFrame });
  measure();
  window.dispatchEvent(new Event('portfolio-layout-request'));
})();
