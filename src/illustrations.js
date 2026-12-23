(() => {
  'use strict';
  const hero = document.getElementById('hero');
  const art = hero && hero.querySelector('.system-art');
  if (!art) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionControl = document.getElementById('motion');
  const springEnabled = () => !reducedMotion.matches && (!motionControl || motionControl.checked);
  const scenes = [...art.querySelectorAll('[data-system-scene]')];
  const models = new Map();
  let activity = false;
  let keyboardMode = false;
  let pointerPosition = null;
  let demoModel=null,demoPointerPosition=null;
  const demoPointerId=-777;
  let frame = 0;
  let lastFrame = 0;
  let heroVisible = true, heroInteractive = true, heroTransition = false;
  let introArtReady = !document.documentElement.classList.contains('hero-intro-pending');

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const interactive = scene => heroInteractive && scene.classList.contains('is-active') && !scene.classList.contains('is-exiting') && !hero.hidden;
  const focusActive = model => keyboardMode && document.activeElement === model.element && model.element.matches(':focus-visible');

  function announceActivity() {
    for (const model of models.values()) {
      const enabled = interactive(model.scene);
      const engaged = enabled && (model.hovered || focusActive(model) || model.pointerId !== null);
      if (engaged && !model.effectEngaged && springEnabled() && !model.element.classList.contains('is-fill-sweeping')) {
        // An in-flight wave owns its full duration; re-entry never rewinds or queues it.
        model.element.classList.add('is-fill-sweeping');
      }
      model.effectEngaged = engaged;
      model.element.classList.toggle('is-hovered', enabled && model.hovered);
    }
    const next = [...models.values()].some(model => interactive(model.scene) &&
      (model.hovered || focusActive(model) || model.pointerId !== null || model.returning || model.keys.size));
    if (next === activity) return;
    activity = next;
    hero.dispatchEvent(new CustomEvent('illustration-interaction', { bubbles: true, detail: { active: next } }));
  }

  function writePosition(model) {
    const x = model.x.toFixed(3), y = model.y.toFixed(3), key = `${x}:${y}`;
    if (key === model.positionWritten) return;
    model.positionWritten = key;
    model.element.style.setProperty('--drag-x', `${x}px`);
    model.element.style.setProperty('--drag-y', `${y}px`);
    model.element.dataset.dragX = x;
    model.element.dataset.dragY = y;
  }

  function writeTilt(model) {
    const values = [model.tiltX.toFixed(3), model.tiltY.toFixed(3), model.tiltScale.toFixed(4)];
    const key = values.join(':');
    if (key === model.tiltWritten) return;
    model.tiltWritten = key;
    model.element.style.setProperty('--hover-rx', `${values[0]}deg`);
    model.element.style.setProperty('--hover-ry', `${values[1]}deg`);
    model.element.style.setProperty('--hover-scale', values[2]);
  }

  function stepTilt(model, dt) {
    let x = 0, y = 0, scale = 1;
    const hoverPoint=model.realHovered?pointerPosition:model===demoModel&&demoPointerPosition?demoPointerPosition:pointerPosition;
    if (springEnabled() && interactive(model.scene) && model.hovered && model.pointerId === null && hoverPoint) {
      const rect = model.element.getBoundingClientRect();
      if (rect.width && rect.height) {
        x = -clamp((hoverPoint.y - rect.top) / rect.height - .5, -.5, .5) * 40;
        y = clamp((hoverPoint.x - rect.left) / rect.width - .5, -.5, .5) * 40;
        scale = 1.025;
      }
    }
    const blend = springEnabled() ? 1 - Math.exp(-dt / .13) : 1;
    model.tiltX += (x - model.tiltX) * blend;
    model.tiltY += (y - model.tiltY) * blend;
    model.tiltScale += (scale - model.tiltScale) * blend;
    if (Math.abs(model.tiltX - x) < .002) model.tiltX = x;
    if (Math.abs(model.tiltY - y) < .002) model.tiltY = y;
    if (Math.abs(model.tiltScale - scale) < .0001) model.tiltScale = scale;
    writeTilt(model);
  }

  function startReturn(model) {
    model.keys.clear();
    model.returning = Math.hypot(model.x, model.y) > .05 || Math.hypot(model.vx, model.vy) > .5;
    if (!springEnabled()) {
      model.x = model.y = model.vx = model.vy = 0;
      model.returning = false;
      writePosition(model);
    }
    model.element.classList.toggle('is-returning', model.returning);
    announceActivity();
    requestFrame();
  }

  function finishDrag(model, event, cancelled = false) {
    if (model.pointerId === null) return;
    const pointerId = model.pointerId;
    model.pointerId = null;
    model.element.classList.remove('is-dragging');
    if (cancelled || performance.now() - model.lastMove > 80) model.vx = model.vy = 0;
    try {
      if (model.element.hasPointerCapture(pointerId)) model.element.releasePointerCapture(pointerId);
    } catch (_) { /* Capture can already have been released by the browser. */ }
    if(pointerId===demoPointerId){demoPointerPosition=null;model.hovered=false;}
    else if (event && event.pointerType !== 'touch' && !cancelled) {
      pointerPosition = { x: event.clientX, y: event.clientY };
      const underPointer = document.elementFromPoint(event.clientX, event.clientY);
      model.hovered = !!underPointer && model.element.contains(underPointer);
    } else { model.hovered = false; pointerPosition = null; }
    startReturn(model);
  }

  function clearModel(model) {
    const pointerId = model.pointerId;
    model.pointerId = null;
    if (pointerId !== null) {
      try {
        if (model.element.hasPointerCapture(pointerId)) model.element.releasePointerCapture(pointerId);
      } catch (_) { /* Safe when a scene disappears during a touch gesture. */ }
    }
    if (document.activeElement === model.element) model.element.blur();
    model.hovered = false;
    model.keys.clear();
    model.returning = false;
    model.effectEngaged = false;
    model.tiltX = model.tiltY = 0; model.tiltScale = 1;
    writeTilt(model);
    model.x = model.y = model.vx = model.vy = 0;
    model.element.classList.remove('is-dragging', 'is-returning', 'is-hovered', 'is-fill-sweeping');
    writePosition(model);
  }

  function syncScenes() {
    for (const model of models.values()) {
      const enabled = interactive(model.scene);
      model.element.tabIndex = enabled ? 0 : -1;
      if (!enabled) clearModel(model);
    }
    announceActivity();
    requestFrame();
  }

  function resistedOffset(x, y) {
    const distance = Math.hypot(x, y);
    const limit = Math.min(190, Math.max(70, art.getBoundingClientRect().width * .24));
    if (distance === 0) return { x, y };
    // Resistance starts at the first pixel and grows continuously with travel.
    const resisted = limit * Math.tanh(distance * .62 / limit);
    return { x: x * resisted / distance, y: y * resisted / distance };
  }

  function beginDrag(model,clientX,clientY,pointerId){
    keyboardMode=false;
    model.pointerId=pointerId;model.startClientX=clientX;model.startClientY=clientY;
    model.startX=model.x;model.startY=model.y;model.lastMove=performance.now();
    model.vx=model.vy=0;model.returning=false;model.keys.clear();
    model.element.classList.remove('is-returning');model.element.classList.add('is-dragging');
    announceActivity();requestFrame();
  }
  function moveDraggedModel(model,clientX,clientY){
    const now=performance.now(),dt=clamp((now-model.lastMove)/1000,.004,.05);
    const offset=resistedOffset(clientX-model.startClientX,clientY-model.startClientY);
    const target={x:model.startX+offset.x,y:model.startY+offset.y};
    model.vx=model.vx*.55+clamp((target.x-model.x)/dt,-1800,1800)*.45;
    model.vy=model.vy*.55+clamp((target.y-model.y)/dt,-1800,1800)*.45;
    model.x=target.x;model.y=target.y;model.lastMove=now;writePosition(model);requestFrame();return offset;
  }

  for (const scene of scenes) {
    for (const element of scene.querySelectorAll('[data-glass-node]')) {
      const model = { element, scene, x: 0, y: 0, vx: 0, vy: 0, pointerId: null,
        hovered: false, returning: false, effectEngaged: false, keys: new Set(), lastMove: 0,
        tiltX: 0, tiltY: 0, tiltScale: 1, tiltWritten: '' };
      models.set(element.dataset.glassNode, model);
      writePosition(model);
      const finishFillWave = event => {
        if (event.target === element && event.animationName === 'glass-fill-wave') element.classList.remove('is-fill-sweeping');
      };
      element.addEventListener('animationend', finishFillWave);
      element.addEventListener('animationcancel', finishFillWave);
      element.addEventListener('pointerenter', event => {
        if (!interactive(scene) || event.pointerType === 'touch') return;
        pointerPosition = { x: event.clientX, y: event.clientY };
        model.hovered = true;
        announceActivity();
      });
      element.addEventListener('pointerleave', () => {
        model.hovered = false;
        announceActivity();
      });
      element.addEventListener('focus', announceActivity);
      element.addEventListener('blur', () => {
        if (model.keys.size) {
          model.vx = model.vy = 0;
          startReturn(model);
        }
        announceActivity();
      });
      element.addEventListener('pointerdown', event => {
        if (!interactive(scene) || event.button !== 0 || event.isPrimary === false) return;
        event.preventDefault();
        for (const other of models.values()) if (other.pointerId !== null) finishDrag(other, null, true);
        beginDrag(model,event.clientX,event.clientY,event.pointerId);
        try { element.setPointerCapture(event.pointerId); } catch (_) { /* Window listeners remain a fallback. */ }
        announceActivity();
        requestFrame();
      });
      element.addEventListener('lostpointercapture', () => finishDrag(model, null, true));
      element.addEventListener('keydown', event => {
        if (!interactive(scene)) return;
        const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (event.key === 'Home' || event.key === 'Escape') {
          event.preventDefault();
          if (model.pointerId !== null) finishDrag(model, null, true);
          model.vx = model.vy = 0;
          startReturn(model);
          return;
        }
        if (!direction && event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        keyboardMode = true;
        model.keys.add(event.key);
        model.returning = false;
        model.element.classList.remove('is-returning');
        model.vx = model.vy = 0;
        const step = event.shiftKey ? 36 : 18;
        const target = direction ? { x: clamp(model.x + direction[0] * step * .62, -190, 190),
          y: clamp(model.y + direction[1] * step * .62, -190, 190) }
          : { x: model.x, y: event.repeat ? model.y : model.y - 28 };
        model.x = target.x;
        model.y = target.y;
        writePosition(model);
        announceActivity();
        requestFrame();
      });
      element.addEventListener('keyup', event => {
        if (!model.keys.delete(event.key)) return;
        event.preventDefault();
        if (!model.keys.size) startReturn(model);
      });
    }
  }

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') pointerPosition = { x: event.clientX, y: event.clientY };
    const model = [...models.values()].find(candidate => candidate.pointerId === event.pointerId);
    if (!model || !interactive(model.scene)) return;
    moveDraggedModel(model,event.clientX,event.clientY);
  });

  // The onboarding cursor shares the real card's resistance, wave and return spring.
  window.heroIllustrationDemo={
    hover(element,x,y){const model=models.get(element?.dataset.glassNode);if(!model||!interactive(model.scene)||!springEnabled()||[...models.values()].some(item=>item.pointerId!==null&&item.pointerId!==demoPointerId||item.keys.size))return false;demoModel=model;demoPointerPosition={x,y};model.hovered=true;announceActivity();requestFrame();return true;},
    press(x,y){if(!demoModel||!interactive(demoModel.scene)||[...models.values()].some(item=>item.pointerId!==null&&item.pointerId!==demoPointerId||item.keys.size))return false;beginDrag(demoModel,x,y,demoPointerId);return true;},
    drag(x,y){if(!demoModel||demoModel.pointerId!==demoPointerId)return null;return moveDraggedModel(demoModel,x,y);},
    release(){if(demoModel?.pointerId===demoPointerId)finishDrag(demoModel,null);},
    clear(){if(demoModel?.pointerId===demoPointerId)finishDrag(demoModel,null,true);if(demoModel&&demoModel.pointerId===null)demoModel.hovered=!!demoModel.realHovered;demoModel=null;demoPointerPosition=null;announceActivity();}
  };
  window.addEventListener('pointerup', event => {
    for (const model of models.values()) if (model.pointerId === event.pointerId) finishDrag(model, event);
  });
  window.addEventListener('pointercancel', event => {
    for (const model of models.values()) if (model.pointerId === event.pointerId) finishDrag(model, event, true);
  });
  document.addEventListener('keydown', () => { keyboardMode = true; queueMicrotask(announceActivity); }, true);
  document.addEventListener('pointerdown', () => {
    if (!keyboardMode) return;
    keyboardMode = false; queueMicrotask(announceActivity);
  }, true);
  window.addEventListener('blur', () => {
    pointerPosition = null;
    for (const model of models.values()) {
      model.hovered = false;
      if (model.pointerId !== null) finishDrag(model, null, true);
      if (model.keys.size) startReturn(model);
    }
    announceActivity();
  });

  const links = scenes.map(scene => {
    const svg = scene.querySelector('.system-links');
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const definitions = document.createElementNS(svgNamespace, 'defs');
    definitions.classList.add('system-signal-definitions');
    svg.insertBefore(definitions, svg.firstChild);
    let gradientIndex = 0;
    const grouped = new Map();
    for (const path of svg.querySelectorAll('path[data-link-from]')) {
      const key = `${path.dataset.linkFrom}:${path.dataset.linkTo}`;
      if (!grouped.has(key)) grouped.set(key, { paths: [], signals: [], from: models.get(path.dataset.linkFrom),
        to: models.get(path.dataset.linkTo), fromAnchor: path.dataset.fromAnchor,
        toAnchor: path.dataset.toAnchor, below: path.dataset.linkRoute === 'below', sag: 10, velocity: 0 });
      grouped.get(key).paths.push(path);
      if (path.classList.contains('system-signal')) {
        const gradient = document.createElementNS(svgNamespace, 'linearGradient');
        const gradientId = `glass-signal-${scene.dataset.systemScene}-${gradientIndex++}`;
        gradient.id = gradientId;
        gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
        gradient.setAttribute('spreadMethod', 'pad');
        for (const [offset, opacity] of [[0, 0], [.55, .35], [1, 1]]) {
          const stop = document.createElementNS(svgNamespace, 'stop');
          stop.setAttribute('offset', offset);
          stop.setAttribute('stop-opacity', opacity);
          stop.style.stopColor = 'var(--accent)';
          gradient.appendChild(stop);
        }
        definitions.appendChild(gradient);
        path.style.stroke = `url(#${gradientId})`;
        path.dataset.signalGradient = gradientId;
        grouped.get(key).signals.push({ path, gradient });
      }
    }
    return { scene, svg, edges: [...grouped.values()] };
  });

  function pointOnSignal(path, totalLength, progress) {
    if (progress >= 0 && progress <= 1) return path.getPointAtLength(progress * totalLength);
    // Extrapolate a partly off-path tail/head so entry and exit do not compress the fade.
    const beforeStart = progress < 0;
    const sampleLength = Math.min(totalLength, Math.max(.1, totalLength * .015));
    const endpoint = path.getPointAtLength(beforeStart ? 0 : totalLength);
    const inner = path.getPointAtLength(beforeStart ? sampleLength : totalLength - sampleLength);
    const dx = endpoint.x - inner.x, dy = endpoint.y - inner.y;
    const magnitude = Math.hypot(dx, dy) || 1;
    const beyond = (beforeStart ? -progress : progress - 1) * totalLength;
    return { x: endpoint.x + dx / magnitude * beyond, y: endpoint.y + dy / magnitude * beyond };
  }

  function updateSignals(edge, screenScale, phases) {
    for (const signal of edge.signals) {
      // CSS owns the phase, including pause/reduced motion; geometry follows that phase.
      const phase = phases.get(signal.path);
      const totalLength = edge.totalLength;
      const nominalLength = 48;
      const trailFraction = nominalLength / Math.max(.0001, totalLength * screenScale);
      const trailNormalized = trailFraction * 100;
      const headProgress = phase;
      const tailProgress = headProgress - trailFraction;
      // A full-path gap beyond the trail prevents a second dash on very short wires.
      signal.path.style.strokeDasharray = `${trailNormalized.toFixed(5)} ${(100 + trailNormalized).toFixed(5)}`;
      signal.path.style.strokeDashoffset = (-tailProgress * 100).toFixed(5);
      const tail = pointOnSignal(signal.path, totalLength, tailProgress);
      const head = pointOnSignal(signal.path, totalLength, headProgress);
      signal.gradient.setAttribute('x1', tail.x.toFixed(3));
      signal.gradient.setAttribute('y1', tail.y.toFixed(3));
      signal.gradient.setAttribute('x2', (head.x + (totalLength < .001 ? .001 : 0)).toFixed(3));
      signal.gradient.setAttribute('y2', head.y.toFixed(3));
      signal.path.dataset.signalTail = tailProgress.toFixed(5);
      signal.path.dataset.signalHead = headProgress.toFixed(5);
      signal.path.dataset.signalPhase = phase.toFixed(5);
      signal.path.dataset.signalLengthPx = String(nominalLength);
      signal.path.dataset.signalPathLength = totalLength.toFixed(5);
      signal.path.dataset.signalScale = screenScale.toFixed(5);
      signal.path.dataset.signalTrailNormalized = trailNormalized.toFixed(5);
    }
  }

  function geometry(model, svgRect, sceneWidth) {
    const rect = model.element.getBoundingClientRect();
    const style = getComputedStyle(model.element);
    const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
    const width = parseFloat(style.width), height = parseFloat(style.height);
    const origin = style.transformOrigin.split(' ').map(Number.parseFloat);
    const ox = origin[0], oy = origin[1];
    const localProjection = (x, y) => {
      const point = new DOMPoint(x - ox, y - oy, 0, 1).matrixTransform(matrix);
      return { x: point.x / point.w + ox, y: point.y / point.w + oy };
    };
    const corners = [[0, 0], [width, 0], [width, height], [0, height]].map(([x, y]) => localProjection(x, y));
    const minX = Math.min(...corners.map(point => point.x));
    const minY = Math.min(...corners.map(point => point.y));
    const factor = 386 / sceneWidth;
    const baseX = (rect.left - svgRect.left) * 386 / svgRect.width;
    const baseY = (rect.top - svgRect.top) * 386 / svgRect.width;
    const project = (x, y) => {
      const point = localProjection(x + width / 2, y + height / 2);
      return { x: baseX + (point.x - minX) * factor, y: baseY + (point.y - minY) * factor };
    };
    const center = project(0, 0);
    const localToward = toward => {
      const px = (toward.x - baseX) / factor + minX - ox;
      const py = (toward.y - baseY) / factor + minY - oy;
      // Invert the projected z=0 plane, rather than flattening a 3D card to a bbox.
      const a = matrix.m11 - px * matrix.m14, b = matrix.m21 - px * matrix.m24;
      const c = px * matrix.m44 - matrix.m41;
      const d = matrix.m12 - py * matrix.m14, e = matrix.m22 - py * matrix.m24;
      const f = py * matrix.m44 - matrix.m42;
      const determinant = a * e - b * d;
      if (Math.abs(determinant) < 1e-8) return { x: 0, y: 0 };
      return { x: (c * e - b * f) / determinant + ox - width / 2,
        y: (a * f - c * d) / determinant + oy - height / 2 };
    };
    const radiusValue = parseFloat(style.borderTopLeftRadius) || 0;
    const radius = style.borderTopLeftRadius.includes('%')
      ? Math.min(width, height) * radiusValue / 100
      : radiusValue;
    return { x: center.x, y: center.y,
      halfWidth: width / 2, halfHeight: height / 2,
      radius: Math.min(radius, width / 2, height / 2), project, localToward };
  }

  function anchor(box, toward, side) {
    let localX, localY;
    const fixed = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[side];
    if (fixed) {
      localX = fixed[0] * box.halfWidth;
      localY = fixed[1] * box.halfHeight;
    } else {
      const local = box.localToward(toward);
      const rotatedX = local.x, rotatedY = local.y;
      const distance = Math.min(box.halfWidth / Math.max(.001, Math.abs(rotatedX)),
        box.halfHeight / Math.max(.001, Math.abs(rotatedY)));
      localX = rotatedX * distance;
      localY = rotatedY * distance;
      // Anchor to the rounded glass edge, rather than its empty bbox corner.
      if (box.radius > 0) {
        let low = 0, high = 1;
        for (let i = 0; i < 10; i++) {
          const fraction = (low + high) / 2;
          const cornerX = Math.max(Math.abs(localX * fraction) - (box.halfWidth - box.radius), 0);
          const cornerY = Math.max(Math.abs(localY * fraction) - (box.halfHeight - box.radius), 0);
          if (cornerX * cornerX + cornerY * cornerY <= box.radius * box.radius) low = fraction;
          else high = fraction;
        }
        localX *= low;
        localY *= low;
      }
    }
    const point = box.project(localX, localY);
    const dx = point.x - box.x, dy = point.y - box.y;
    const magnitude = Math.hypot(dx, dy) || 1;
    return { x: point.x, y: point.y, nx: dx / magnitude, ny: dy / magnitude };
  }

  function updateLinks(dt) {
    // Read all live geometry/phases before writing paths. The SVG's scale is
    // shared by its signals; measuring each path used to force repeated flushes.
    const snapshots = [];
    for (const collection of links) {
      if (!collection.scene.classList.contains('is-active') && !collection.scene.classList.contains('is-exiting')) continue;
      const svgRect = collection.svg.getBoundingClientRect();
      if (svgRect.width < 1) continue;
      const boxes = new Map();
      const sceneWidth = parseFloat(getComputedStyle(collection.scene).width);
      const matrix = collection.svg.getScreenCTM();
      const screenScale = matrix ? Math.hypot(matrix.a, matrix.b) : 1;
      const phases = new Map();
      for (const edge of collection.edges) {
        if (!edge.from || !edge.to) continue;
        for (const model of [edge.from, edge.to]) if (!boxes.has(model)) boxes.set(model, geometry(model, svgRect, sceneWidth));
        for (const signal of edge.signals) phases.set(signal.path, clamp(parseFloat(getComputedStyle(signal.path).getPropertyValue('--signal-phase')) || 0, 0, 1));
      }
      snapshots.push({ collection, svgRect, boxes, screenScale, phases });
    }
    for (const { collection, svgRect, boxes, screenScale, phases } of snapshots) {
      for (const edge of collection.edges) {
        if (!edge.from || !edge.to) continue;
        const fromBox = boxes.get(edge.from);
        const toBox = boxes.get(edge.to);
        const start = anchor(fromBox, toBox, edge.fromAnchor);
        const end = anchor(toBox, fromBox, edge.toAnchor);
        const length = Math.hypot(end.x - start.x, end.y - start.y);
        const relativeVelocity = (edge.to.vy - edge.from.vy) * 386 / svgRect.width;
        const softRouting = collection.scene.dataset.systemScene === 'erp';
        const sagLimit = Math.min(12, length * .12);
        const targetSag = softRouting ? clamp(length * .075 + relativeVelocity * .004, -sagLimit, sagLimit)
          : clamp(7 + length * .045 + relativeVelocity * .012, 3, 25);
        if (springEnabled()) {
          edge.velocity += ((targetSag - edge.sag) * 75 - edge.velocity * 13) * dt;
          edge.sag += edge.velocity * dt;
        } else {
          edge.sag = targetSag;
          edge.velocity = 0;
        }
        let controlOne, controlTwo;
        if (softRouting) {
          const dx = end.x - start.x, dy = end.y - start.y;
          let normalX = -dy / (length || 1), normalY = dx / (length || 1);
          if (normalY < 0) { normalX *= -1; normalY *= -1; }
          const sag = clamp(edge.sag, -sagLimit, sagLimit);
          // Monotone chord projections prevent a cusp or loop on short ERP links.
          controlOne = { x: start.x + dx / 3 + normalX * sag, y: start.y + dy / 3 + normalY * sag };
          controlTwo = { x: start.x + dx * 2 / 3 + normalX * sag, y: start.y + dy * 2 / 3 + normalY * sag };
        } else {
          const bend = edge.below ? clamp(length * .44, 30, 60) : clamp(length * .42, 22, 52);
          const sag = edge.sag;
          controlOne = { x: start.x + start.nx * bend, y: start.y + start.ny * bend + sag };
          controlTwo = { x: end.x + end.nx * bend, y: end.y + end.ny * bend + sag };
        }
        const d = `M${start.x.toFixed(2)} ${start.y.toFixed(2)} C${controlOne.x.toFixed(2)} ${controlOne.y.toFixed(2)} ${controlTwo.x.toFixed(2)} ${controlTwo.y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
        if (edge.lastD !== d) {
          edge.lastD = d;
          for (const path of edge.paths) path.setAttribute('d', d);
          edge.totalLength = edge.paths[0].getTotalLength();
        }
        updateSignals(edge, screenScale, phases);
      }
    }
  }

  function stepSpring(model, dt) {
    // Seconds-based, substepped damped oscillator: stable at different refresh rates.
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const step = dt / steps;
    for (let i = 0; i < steps; i++) {
      model.vx += (-140 * model.x - 15 * model.vx) * step;
      model.vy += (-140 * model.y - 15 * model.vy) * step;
      model.x += model.vx * step;
      model.y += model.vy * step;
    }
    if (Math.hypot(model.x, model.y) < .08 && Math.hypot(model.vx, model.vy) < .8) {
      model.x = model.y = model.vx = model.vy = 0;
      model.returning = false;
      model.element.classList.remove('is-returning');
    }
    writePosition(model);
  }

  function tick(now) {
    frame = 0;
    if (!introArtReady || !heroVisible || heroTransition || hero.hidden || document.hidden) { lastFrame = 0; return; }
    const dt = clamp(lastFrame ? (now - lastFrame) / 1000 : 1 / 60, .001, .05);
    lastFrame = now;
    for (const model of models.values()) if (model.returning && interactive(model.scene)) stepSpring(model, dt);
    if ((pointerPosition||demoPointerPosition) && !hero.hidden) {
      // A released card can spring away from a stationary mouse without a new move.
      const underPointer = pointerPosition?document.elementFromPoint(pointerPosition.x, pointerPosition.y):null;
      const underDemo=demoPointerPosition?document.elementFromPoint(demoPointerPosition.x,demoPointerPosition.y):null;
      for (const model of models.values()) {
        model.realHovered=!!underPointer&&model.element.contains(underPointer);
        if (model.pointerId === null) model.hovered = interactive(model.scene) && (model.realHovered||model===demoModel&&!!underDemo&&model.element.contains(underDemo));
      }
    }
    for (const model of models.values()) stepTilt(model, dt);
    if (!hero.hidden) updateLinks(dt);
    announceActivity();
    if (!document.hidden && !hero.hidden && heroVisible) requestFrame();
  }
  function requestFrame() {
    if (!frame && introArtReady && !heroTransition && !document.hidden && heroVisible && !hero.hidden) frame = requestAnimationFrame(tick);
  }

  function startIntroArt() { introArtReady = true; lastFrame = 0; requestFrame(); }
  window.addEventListener('hero-intro-elements-started', startIntroArt);
  window.addEventListener('hero-intro-finished', startIntroArt);

  window.addEventListener('presentation-progress', event => {
    const transitioning = Boolean(event.detail.transitioning);
    if (transitioning !== heroTransition) {
      heroTransition = transitioning;
      hero.classList.toggle('is-transitioning',transitioning);
      lastFrame = 0;
      if (transitioning) { cancelAnimationFrame(frame); frame = 0; }
      else requestFrame();
    }
    const visible = event.detail.progress < .999;
    const enabled = !event.detail.active;
    if (enabled !== heroInteractive) { heroInteractive = enabled; syncScenes(); }
    if (visible === heroVisible) return;
    heroVisible = visible;
    hero.classList.toggle('is-offscreen', !visible);
    lastFrame = 0;
    if (visible) requestFrame();
    else { cancelAnimationFrame(frame); frame = 0; pointerPosition = null; }
  });

  const sceneObserver = new MutationObserver(syncScenes);
  for (const scene of scenes) sceneObserver.observe(scene, { attributes: true, attributeFilter: ['class'] });
  sceneObserver.observe(hero, { attributes: true, attributeFilter: ['hidden'] });
  hero.addEventListener('system-change', syncScenes);
  window.addEventListener('resize', requestFrame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pointerPosition = null;
      for (const model of models.values()) {
        model.hovered = false;
        if (model.pointerId !== null) finishDrag(model, null, true);
      }
    } else { lastFrame = 0; requestFrame(); }
    announceActivity();
  });
  reducedMotion.addEventListener('change', () => {
    if (!springEnabled()) for (const model of models.values()) if (model.returning) startReturn(model);
    requestFrame();
  });
  if (motionControl) motionControl.addEventListener('change', () => {
    // Direct manipulation still works; the animation toggle controls the release.
    if (!springEnabled()) for (const model of models.values()) if (model.returning) startReturn(model);
    requestFrame();
  });
  syncScenes();
})();
