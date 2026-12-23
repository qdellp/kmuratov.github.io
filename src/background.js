(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const base = document.getElementById('base');
  const wave = document.getElementById('wave');
  const light = document.getElementById('light');
  const baseCtx = base.getContext('2d');
  const waveCtx = wave.getContext('2d');
  const lightCtx = light.getContext('2d');
  const highlightMask = document.createElement('canvas');
  const maskCtx = highlightMask.getContext('2d');
  const waveGlyphs = document.createElement('canvas'), waveGlyphCtx = waveGlyphs.getContext('2d');
  const waveOpacity = document.createElement('canvas'), opacityCtx = waveOpacity.getContext('2d');
  let opacityImage;
  const inkMetrics = new Map();
  let maskFrame = 0, maskWarmIndex = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  // While a phone is being scrolled the ambient wave redraw waits, so the GPU only has to move layers.
  let scrollQuietUntil = 0;
  if (coarsePointer) window.addEventListener('scroll', () => { scrollQuietUntil = performance.now() + 220; }, { passive: true });
  const controls = Object.fromEntries(['radius', 'bloom', 'size', 'opacity', 'waves', 'changePercent', 'changeSeconds', 'accent', 'waveColor'].map(id => [id, document.getElementById(id)]));
  // Approved baseline: keep these defaults when iterating (also saved in defaults.json).
  const DEFAULTS = Object.freeze({ radius: 320, bloom: .7, size: 10, opacity: .07, waves: .8, changePercent: 100, changeSeconds: 3, accent: '#b3a9ff', waveColor: '#d1d1d1', theme: 'light', motion: true });
  const state = { ...DEFAULTS };
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  let width = 1, height = 1, dpr = 1, raf = 0, previousTime = 0;
  const TRAIL_LIFETIME_MS = 2000;
  const FAST_CHANGE_MIN_MS = 60, FAST_CHANGE_MAX_MS = 100;
  const TRAIL_CYAN = '#9ee3fd';
  const TAIL_MINT = '#d4fbe9';
  const trail = new Map();
  const ripples = [];
  let previousHighlightBounds = null, presentationTransition = false;
  const NAV_CURSOR_GAP_PX = 32;
  let cursorExclusion = null;
  let backgroundInteractionDisabled = false, ambientSuppressed = false;
  let fieldVisible = true, fieldRequestedHidden = false, fieldVisibilityTimer = 0;
  let pageLoading = document.documentElement.classList.contains('site-loading');
  window.addEventListener('site-loader-finished',() => { pageLoading = false; previousTime = 0; wake(); });
  let introProgress = document.documentElement.classList.contains('hero-intro-pending') && !reducedMotion.matches ? 0 : 1;
  let introElapsed = 0, introRipple = null, introReachedEdges = false;
  let introShape = null;
  function prepareIntroShape() {
    if (!introRipple) { introShape = null; return; }
    const radius = introRipple.radius, time = introElapsed / 1000, phase = introRipple.phase;
    const a = phase + time * 2.4, b = -phase * .7 - time * 3.1, c = phase * .4 + time * 1.7;
    introShape = {
      radius, amplitude: Math.max(0, Math.min(34, radius * .2, (introRipple.endRadius - radius) * .6)),
      s3: .52 * Math.sin(a), c3: .52 * Math.cos(a),
      s5: .30 * Math.sin(b), c5: .30 * Math.cos(b),
      s8: .18 * Math.sin(c), c8: .18 * Math.cos(c)
    };
  }
  function glyphIntroAlpha(glyph) {
    if (introProgress >= 1) return 1;
    // Angle addition preserves the organic ring exactly, while its time terms
    // are evaluated once per frame instead of six times for every glyph.
    const s = introShape;
    const front = s ? s.radius + s.amplitude * (glyph.introSin3 * s.c3 + glyph.introCos3 * s.s3
      + glyph.introSin5 * s.c5 + glyph.introCos5 * s.s5 + glyph.introSin8 * s.c8 + glyph.introCos8 * s.s8) : 0;
    glyph.introFront = front;
    const value = Math.max(0, Math.min(1, (front - glyph.introDistance + 10) / 24));
    return value * value * (3 - 2 * value);
  }
  window.addEventListener('hero-intro-progress', event => {
    introProgress = event.detail.progress;
    introElapsed = event.detail.elapsed || 0;
    if (introRipple) {
      introRipple.radius = introProgress * introRipple.endRadius;
      const farthest = Math.hypot(width / 2, height / 2);
      const reached = [-1, 1].every(sx => [-1, 1].every(sy => rippleFrontRadius(introRipple, introElapsed, Math.atan2(sy * height / 2, sx * width / 2)) >= farthest));
      if (reached && !introReachedEdges) {
        introReachedEdges = true;
        dispatchEvent(new CustomEvent('hero-intro-edge'));
      }
    }
    if (introProgress >= 1) introRipple = null;
    prepareIntroShape();
    grid.forEach(glyph => {
      const alpha = glyphIntroAlpha(glyph);
      if (Math.abs(alpha - glyph.introAlpha) > .005 || (introProgress === 1 && glyph.introAlpha !== 1)) {
        glyph.introAlpha = alpha; paintGlyph(glyph);
      }
    });
    // The shared canvas frame paints the ring once, alongside ambient updates.
    wake();
  });
  window.addEventListener('presentation-progress', event => {
    const transitioning = Boolean(event.detail.transitioning);
    if (transitioning !== presentationTransition) {
      presentationTransition = transitioning;
      cancelAnimationFrame(raf); raf = 0; previousTime = 0;
      if (!transitioning) wake();
    }
    backgroundInteractionDisabled = event.detail.active;
    const suppressed = event.detail.progress >= .999;
    if (suppressed !== ambientSuppressed) {
      ambientSuppressed = suppressed;
      // The hidden wave buffer can be reused. Resume on the next normal paint,
      // rather than redrawing thousands of glyphs inside the navigation event.
      wake();
    }
    if (backgroundInteractionDisabled) {
      previousPoint = null;
      if (trail.size || ripples.length || lastDrawnCount || lastRippleDrawnCount) clearTrail();
    }
  });
  const RIPPLE_SPEED = .336; // CSS pixels per millisecond; 30% slower.
  const RIPPLE_LIFETIME_MS = 1600;
  const RIPPLE_MAX_RADIUS_PX = 350;
  const RIPPLE_BAND_PX = 100, RIPPLE_FRONT_PX = 10, MAX_RIPPLES = 6;
  let previousPoint = null, travelledDistance = 0;
  let columns = 1, rows = 1, glyphFontSize = state.size;
  let grid = [], geometryKey = '', charWidth = 1, lineHeight = 1, fontReady = false;
  let motionTime = 0, cycleStart = 0, schedule = [], scheduleIndex = 0;
  let lastAmbientTime = -Infinity;

  function randomGenerator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function nextGlyphLetter(glyph) {
    const pool = glyph.isDigit ? digits : alphabet;
    const oldIndex = pool.indexOf(glyph.letter);
    return pool[(oldIndex + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
  }

  function sizeCanvas(canvas, ctx, w, h) {
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Select unique positions each cycle; every replacement is instant, with events
  // distributed across the selected duration instead of a simultaneous refresh.
  function planCycle() {
    const indices = Array.from({length: grid.length}, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const count = Math.round(grid.length * state.changePercent / 100);
    schedule = indices.slice(0, count).map((index, order) => ({
      index, at: (order + .5) / count * state.changeSeconds * 1000
    }));
    scheduleIndex = 0;
  }

  function paintGlyph(glyph) {
    baseCtx.clearRect(glyph.x - 1, glyph.y - glyphFontSize - 1, charWidth + 1, lineHeight);
    baseCtx.globalAlpha = state.opacity * glyph.edgeFade * glyph.introAlpha;
    baseCtx.fillText(glyph.letter, glyph.x, glyph.y);
    baseCtx.globalAlpha = 1;
    cacheWaveGlyph(glyph);
    // Keep the ambient layer on the same character during fast scrambling.
    if (!ambientSuppressed) {
      waveCtx.clearRect(glyph.x - 1, glyph.y - glyphFontSize - 1, charWidth + 1, lineHeight);
      waveCtx.globalAlpha = (glyph.waveAlpha || 0) * glyph.introAlpha;
      waveCtx.fillText(glyph.letter, glyph.x, glyph.y);
      waveCtx.globalAlpha = 1;
    }
  }

  function cacheWaveGlyph(glyph) {
    if (glyph.waveLetter === glyph.letter) return;
    const next = inkMetrics.get(glyph.letter), old = inkMetrics.get(glyph.waveLetter) || next;
    const left = Math.max(0,Math.floor((glyph.x - Math.max(old.left,next.left)) * dpr));
    const right = Math.min(wave.width,Math.ceil((glyph.x + Math.max(old.right,next.right)) * dpr));
    const top = Math.floor(glyph.row * lineHeight * dpr), bottom = Math.ceil((glyph.row + 1) * lineHeight * dpr);
    waveGlyphCtx.save(); waveGlyphCtx.beginPath(); waveGlyphCtx.rect(left / dpr,top / dpr,(right-left) / dpr,(bottom-top) / dpr); waveGlyphCtx.clip();
    waveGlyphCtx.clearRect(left / dpr,top / dpr,(right-left) / dpr,(bottom-top) / dpr);
    // W has a one-pixel overhang. Restore any neighbouring ink that shares its
    // antialiased boundary rather than erasing a column of the next character.
    for (let col = Math.max(0,glyph.col-1); col <= Math.min(columns-1,glyph.col+1); col++) {
      const neighbour = grid[glyph.row * columns + col], box = inkMetrics.get(neighbour.letter);
      if (Math.ceil((neighbour.x + box.right) * dpr) <= left || Math.floor((neighbour.x - box.left) * dpr) >= right) continue;
      waveGlyphCtx.fillText(neighbour.letter,neighbour.x,neighbour.y);
    }
    waveGlyphCtx.restore(); glyph.waveLetter = glyph.letter;
    const alphaLeft = Math.max(0,Math.floor((glyph.x - next.left) * dpr)), alphaRight = Math.min(wave.width,Math.ceil((glyph.x + next.right) * dpr));
    glyph.opacityFrom = (glyph.row * waveOpacity.width + alphaLeft) * 4 + 3;
    glyph.opacityTo = (glyph.row * waveOpacity.width + alphaRight) * 4 + 3;
  }

  function edgeFadeAt(x, y) {
    // A broad, rounded viewport shape keeps letters closer to edges and corners.
    // Sample once per glyph so fading never introduces a gradient inside a letter.
    const nx = Math.abs(x / width * 2 - 1), ny = Math.abs(y / height * 2 - 1);
    const distance = Math.pow(nx ** 4 + ny ** 4, .25);
    const t = Math.max(0, Math.min(1, (distance - .65) / .35));
    return 1 - t * t * (3 - 2 * t);
  }

  function buildField() {
    if(window.portfolioViewport?.resizing)return;
    // Phones: the faint letter field does not need full device resolution; fewer pixels keep scrolling smooth.
    dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.5 : 2);
    const nextWidth = stage.clientWidth, nextHeight = stage.clientHeight;
    const resized = nextWidth !== width || nextHeight !== height;
    width = nextWidth; height = nextHeight;
    introRipple = introProgress < 1 ? {
      x: width / 2, y: height / 2, phase: 1.4,
      endRadius: Math.hypot(width / 2, height / 2) + RIPPLE_BAND_PX + 34
    } : null;
    if (introRipple) introRipple.radius = introProgress * introRipple.endRadius;
    prepareIntroShape();
    const typeScale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--mobile-type-scale')) || 1;
    glyphFontSize = state.size * typeScale;
    charWidth = glyphFontSize * .86;
    lineHeight = glyphFontSize * 1.9;
    columns = Math.ceil(width / charWidth); rows = Math.ceil(height / lineHeight);
    const key = `${columns}:${rows}:${glyphFontSize}`;
    if (resized || key !== geometryKey) clearTrail();
    if (key !== geometryKey) {
      geometryKey = key;
      const random = randomGenerator(241014);
      grid = [];
      const cellCount = rows * columns;
      const digitSlots = Array.from({ length: cellCount }, (_, i) => i < Math.round(cellCount * .2));
      for (let i = cellCount - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [digitSlots[i], digitSlots[j]] = [digitSlots[j], digitSlots[i]];
      }
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const isDigit = digitSlots[row * columns + col];
          const pool = isDigit ? digits : alphabet;
          grid.push({x: col * charWidth, y: row * lineHeight + glyphFontSize, col, row, isDigit, letter: pool[Math.floor(random() * pool.length)]});
        }
      }
      cycleStart = motionTime; planCycle();
    }
    [[base, baseCtx], [wave, waveCtx], [light, lightCtx], [highlightMask, maskCtx], [waveGlyphs, waveGlyphCtx]].forEach(([c, ctx]) => sizeCanvas(c, ctx, width, height));
    waveOpacity.width = wave.width; waveOpacity.height = rows;
    opacityImage = opacityCtx.createImageData(waveOpacity.width,rows);
    waveGlyphCtx.font = `400 ${glyphFontSize}px "JetBrains Mono", monospace`;
    waveGlyphCtx.textBaseline = 'alphabetic'; waveGlyphCtx.fillStyle = state.waveColor;
    inkMetrics.clear();
    for (const letter of alphabet + digits) {
      const box = waveGlyphCtx.measureText(letter);
      // Raster antialiasing can extend one device pixel beyond measured ink bounds.
      inkMetrics.set(letter,{ left:box.actualBoundingBoxLeft + 1 / dpr,right:box.actualBoundingBoxRight + 1 / dpr });
    }
    maskCtx.font = `400 ${glyphFontSize}px "JetBrains Mono", monospace`;
    maskCtx.textBaseline = 'alphabetic'; maskCtx.fillStyle = '#ffffff'; maskCtx.shadowColor = '#ffffff';
    cancelAnimationFrame(maskFrame); maskWarmIndex = 0;
    for (const ctx of [baseCtx, waveCtx, lightCtx]) {
      ctx.font = `400 ${glyphFontSize}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = ctx === waveCtx ? state.waveColor : state.theme === 'light' ? '#8993a5' : '#77859e';
    }
    for (const glyph of grid) {
      glyph.maskLetter = null;
      glyph.waveLetter = null;
      const dx = glyph.x + charWidth * .5 - width / 2, dy = glyph.y - glyphFontSize * .4 - height / 2;
      const angle = Math.atan2(dy, dx);
      glyph.introDistance = Math.hypot(dx, dy);
      glyph.introSin3 = Math.sin(angle * 3); glyph.introCos3 = Math.cos(angle * 3);
      glyph.introSin5 = Math.sin(angle * 5); glyph.introCos5 = Math.cos(angle * 5);
      glyph.introSin8 = Math.sin(angle * 8); glyph.introCos8 = Math.cos(angle * 8);
      glyph.edgeFade = edgeFadeAt(glyph.x + charWidth * .5, glyph.y - glyphFontSize * .4);
      glyph.waveAlpha = 0;
      glyph.introAlpha = glyphIntroAlpha(glyph);
      paintGlyph(glyph);
    }
    drawWaves(); drawCursor(); wake();
    if (fontReady) maskFrame = requestAnimationFrame(warmHighlightMask);
  }

  function updateLetters() {
    const cycleMs = state.changeSeconds * 1000;
    while (true) {
      const elapsed = motionTime - cycleStart;
      while (scheduleIndex < schedule.length && elapsed >= schedule[scheduleIndex].at) {
        const glyph = grid[schedule[scheduleIndex++].index];
        glyph.letter = nextGlyphLetter(glyph);
        paintGlyph(glyph);
      }
      if (elapsed < cycleMs) break;
      cycleStart += cycleMs;
      planCycle();
    }
  }

  const smooth = v => v * v * (3 - 2 * v);
  const lerp = (a, b, t) => a + (b - a) * t;
  function hash(ix, iy) {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(nx, ny) {
    const ix = Math.floor(nx), iy = Math.floor(ny);
    const tx = smooth(nx - ix), ty = smooth(ny - iy);
    return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), tx), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), tx), ty);
  }

  function drawWaves() {
    if (ambientSuppressed) return;
    waveCtx.clearRect(0, 0, width, height);
    if (!state.waves || !fontReady) return;
    const time = motionTime / 1000;
    const scale = Math.max(135, Math.min(width, height) * .24);
    for (const glyph of grid) {
        if (!glyph.edgeFade) {
          for (let pixel = glyph.opacityFrom; pixel < glyph.opacityTo; pixel += 4) opacityImage.data[pixel] = 0;
          continue;
        }
        const nx = (glyph.x + charWidth * .5) / scale, ny = (glyph.y - glyphFontSize * .4) / scale;
        // Independent coarse and fine flows deform both axes. Two crossing wave
        // families interfere, so islands bend, split and merge instead of just
        // translating a single broad band across the screen.
        const warpX = .62 * noise(nx * 1.25 + time * .11 + 12, ny * 1.25 - time * .08 + 7)
          + .38 * noise(nx * 2.6 - time * .19 + 32, ny * 2.6 + time * .14 + 51);
        const warpY = .62 * noise(nx * 1.25 - time * .09 + 63, ny * 1.25 + time * .12 + 18)
          + .38 * noise(nx * 2.6 + time * .16 + 91, ny * 2.6 - time * .17 + 26);
        const ux = nx + (warpX - .5) * 1.65, uy = ny + (warpY - .5) * 1.65;
        const fineA = noise(ux * 2.1 + time * .13 + 46, uy * 2.1 - time * .11 + 28);
        const fineB = noise(ux * 1.9 - time * .12 + 73, uy * 1.9 + time * .15 + 94);
        const ridgeA = .5 + .5 * Math.sin(ux * 4.6 + uy * 2.3 - time * .42 + (fineA - .5) * 3.4);
        const ridgeB = .5 + .5 * Math.sin(-ux * 2.1 + uy * 5.4 + time * .31 + (fineB - .5) * 3.1);
        const modulation = .55 + .45 * noise(nx * 3.1 + time * .075 + 40, ny * 3.1 - time * .06 + 20);
        const intensity = (.58 * Math.pow(ridgeA, 2.2) + .42 * ridgeB * ridgeB) * modulation;
        // One opacity sample for the whole glyph; no image mask crosses its strokes.
        glyph.waveAlpha = state.waves * intensity * glyph.edgeFade;
        const alpha = Math.round(glyph.waveAlpha * glyph.introAlpha * 255);
        for (let pixel = glyph.opacityFrom; pixel < glyph.opacityTo; pixel += 4) opacityImage.data[pixel] = alpha;
    }
    waveCtx.globalAlpha = 1;
    // Rasterize letters only when they change. This small row texture carries
    // whole-letter opacity, aligned to physical pixel columns at any display DPR.
    opacityCtx.putImageData(opacityImage,0,0);
    waveCtx.imageSmoothingEnabled = false;
    waveCtx.drawImage(waveGlyphs,0,0,waveGlyphs.width / dpr,waveGlyphs.height / dpr);
    waveCtx.globalCompositeOperation = 'destination-in';
    waveCtx.drawImage(waveOpacity,0,0,waveOpacity.width / dpr,rows * lineHeight);
    waveCtx.globalCompositeOperation = 'source-over';
    // At fractional display scales two adjacent W overhangs can share a device
    // pixel. Composite just that narrow overlap in the original glyph order.
    for (let index = 1; index < grid.length; index++) {
      const glyph = grid[index], previous = grid[index-1];
      if (!glyph.col || previous.opacityTo <= glyph.opacityFrom) continue;
      const rowOffset = glyph.row * waveOpacity.width * 4 + 3;
      const left = (glyph.opacityFrom - rowOffset) / 4 / dpr, right = (previous.opacityTo - rowOffset) / 4 / dpr;
      waveCtx.save(); waveCtx.beginPath(); waveCtx.rect(left,glyph.row * lineHeight,right-left,lineHeight); waveCtx.clip();
      waveCtx.clearRect(left,glyph.row * lineHeight,right-left,lineHeight);
      waveCtx.globalAlpha = previous.waveAlpha * previous.introAlpha; waveCtx.fillText(previous.letter,previous.x,previous.y);
      waveCtx.globalAlpha = glyph.waveAlpha * glyph.introAlpha; waveCtx.fillText(glyph.letter,glyph.x,glyph.y);
      waveCtx.restore();
    }
  }

  const clamp01 = value => Math.max(0, Math.min(1, value));

  let lastDrawnCount = 0, lastRippleDrawnCount = 0, lastVisitedIndex = -1;
  let cachedAccent = '', cachedHeadRgb = [179, 169, 254];
  const middleRgb = [158, 227, 253], tailRgb = [212, 251, 233], rippleRgb = [0, 0, 0];
  const highlightEntries = [], frameHighlights = new Map();

  function clearTrail() {
    trail.clear();
    ripples.length = 0;
    previousPoint = null;
    travelledDistance = 0;
    lastVisitedIndex = -1;
    lastDrawnCount = 0;
    lastRippleDrawnCount = 0;
    lightCtx.clearRect(0, 0, width, height);
    previousHighlightBounds = null;
    light.dataset.trailCount = '0';
    light.dataset.trailCells = '';
    light.dataset.rippleCount = '0';
    light.dataset.rippleCells = '0';
  }

  function currentHeadRgb() {
    if (cachedAccent !== state.accent) {
      cachedAccent = state.accent;
      const rgb = state.accent.slice(1).match(/../g).map(component => parseInt(component, 16));
      const peak = Math.max(...rgb);
      // Intensify only the letter trail, keeping the site's chosen accent intact.
      cachedHeadRgb = rgb.map(channel => Math.round(Math.max(0, peak - (peak - channel) * 1.9)));
    }
    return cachedHeadRgb;
  }

  function gradientRgb(progress, rgb = [0, 0, 0]) {
    const head = currentHeadRgb();
    const amount = clamp01(progress);
    const from = amount < .5 ? head : middleRgb;
    const to = amount < .5 ? middleRgb : tailRgb;
    const mix = amount < .5 ? amount * 2 : (amount - .5) * 2;
    for (let i = 0; i < 3; i++) rgb[i] = Math.round(lerp(from[i], to[i], mix));
    return rgb;
  }

  function trailAppearance(entry, now) {
    const age = Math.max(0, now - entry.at);
    const distanceBehind = Math.max(0, travelledDistance - entry.distance);
    const timeProgress = clamp01(age / TRAIL_LIFETIME_MS);
    const spatialProgress = clamp01(distanceBehind / state.radius);
    const fade = (1 - smooth(timeProgress)) * (1 - smooth(clamp01((spatialProgress - .55) / .45)));
    const progress = Math.max(timeProgress, spatialProgress);
    const rgb = gradientRgb(progress);
    return { age, distanceBehind, alpha: fade, rgb, color: 'rgb(' + rgb.join(', ') + ')' };
  }

  function cacheHighlightGlyph(glyph) {
    if (glyph.maskLetter === glyph.letter && glyph.maskBloom === state.bloom) return;
    const x = glyph.col * charWidth, y = glyph.row * lineHeight;
    maskCtx.save();
    maskCtx.beginPath(); maskCtx.rect(x, y, charWidth, lineHeight); maskCtx.clip();
    maskCtx.clearRect(x, y, charWidth, lineHeight);
    maskCtx.shadowBlur = Math.min(2, state.bloom * 1.5);
    maskCtx.fillText(glyph.letter, glyph.x, glyph.y);
    maskCtx.restore();
    glyph.maskLetter = glyph.letter; glyph.maskBloom = state.bloom;
  }

  function warmHighlightMask() {
    maskFrame = 0;
    if (document.hidden || !fontReady) return;
    const start = performance.now();
    // Spread the first rasterization over small idle frames during loading.
    for (let count = 0; maskWarmIndex < grid.length && count < 128 && performance.now() - start < 2; count++) cacheHighlightGlyph(grid[maskWarmIndex++]);
    if (maskWarmIndex < grid.length) maskFrame = requestAnimationFrame(warmHighlightMask);
  }

  function paintHighlight(glyph, color, alpha, fullBleed = false) {
    cacheHighlightGlyph(glyph);
    lightCtx.globalAlpha = alpha * (fullBleed ? 1 : glyph.edgeFade);
    lightCtx.fillStyle = color;
    lightCtx.fillRect(glyph.col * charWidth, glyph.row * lineHeight, charWidth, lineHeight);
  }

  function mergeHighlight(highlights, index, rgb, alpha, fullBleed = false) {
    const previous = highlights.get(index);
    if (!previous) {
      const entry = highlightEntries[index] || (highlightEntries[index] = { rgb:[0, 0, 0],alpha:0,fullBleed:false });
      for (let i = 0; i < 3; i++) entry.rgb[i] = rgb[i];
      entry.alpha = alpha; entry.fullBleed = fullBleed;
      highlights.set(index, entry); return;
    }
    previous.fullBleed ||= fullBleed;
    const combined = alpha + previous.alpha * (1 - alpha);
    for (let i = 0; i < 3; i++) previous.rgb[i] = (rgb[i] * alpha + previous.rgb[i] * previous.alpha * (1 - alpha)) / combined;
    previous.alpha = combined;
  }

  function rippleFrontRadius(ripple, age, angle) {
    const radius = ripple.radius ?? age * RIPPLE_SPEED;
    const amplitude = Math.max(0, Math.min(34, radius * .2, (ripple.endRadius - radius) * .6));
    const time = age / 1000, phase = ripple.phase;
    const shape = .52 * Math.sin(angle * 3 + phase + time * 2.4)
      + .30 * Math.sin(angle * 5 - phase * .7 - time * 3.1)
      + .18 * Math.sin(angle * 8 + phase * .4 + time * 1.7);
    return radius + amplitude * shape;
  }

  function drawRipples(now, highlights) {
    let count = 0;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const age = now - ripples[i].at;
      if (age >= RIPPLE_LIFETIME_MS || age * RIPPLE_SPEED >= ripples[i].endRadius) ripples.splice(i, 1);
    }
    if (fontReady) for (const ripple of introRipple ? [...ripples, introRipple] : ripples) {
      const isIntro = ripple === introRipple;
      const age = isIntro ? introElapsed : Math.max(0, now - ripple.at);
      const radius = ripple.radius ?? age * RIPPLE_SPEED;
      const duration = Math.min(RIPPLE_LIFETIME_MS, ripple.endRadius / RIPPLE_SPEED);
      const lifeFade = isIntro ? 1 - smooth(clamp01((introProgress - .72) / .28)) : 1 - smooth(clamp01(age / duration));
      const reach = radius + 34 + RIPPLE_FRONT_PX;
      const inner = Math.max(0, radius - 34 - RIPPLE_BAND_PX);
      const minCol = Math.max(0, Math.ceil((ripple.x - reach) / charWidth - .5));
      const maxCol = Math.min(columns - 1, Math.floor((ripple.x + reach) / charWidth - .5));
      const minRow = Math.max(0, Math.ceil((ripple.y - reach - glyphFontSize * .6) / lineHeight));
      const maxRow = Math.min(rows - 1, Math.floor((ripple.y + reach - glyphFontSize * .6) / lineHeight));
      const time = age / 1000, phase = ripple.phase;
      const a = phase + time * 2.4, b = -phase * .7 - time * 3.1, c = phase * .4 + time * 1.7;
      const s3 = .52 * Math.sin(a), c3 = .52 * Math.cos(a), s5 = .30 * Math.sin(b), c5 = .30 * Math.cos(b), s8 = .18 * Math.sin(c), c8 = .18 * Math.cos(c);
      const amplitude = Math.max(0, Math.min(34, radius * .2, (ripple.endRadius - radius) * .6));
      for (let row = minRow; row <= maxRow; row++) for (let col = minCol; col <= maxCol; col++) {
        const index = row * columns + col, glyph = grid[index];
        const dx = glyph.x + charWidth * .5 - ripple.x;
        const dy = glyph.y - glyphFontSize * .4 - ripple.y;
        let behindFront;
        if (isIntro) behindFront = glyph.introFront - glyph.introDistance;
        else {
          const squared = dx * dx + dy * dy;
          if (squared > reach * reach || squared < inner * inner) continue;
          let polar = ripple.geometry[index];
          if (!polar) {
            const distance = Math.sqrt(squared), cos = distance ? dx / distance : 1, sin = distance ? dy / distance : 0;
            const sin2 = 2 * sin * cos, cos2 = cos * cos - sin * sin;
            const sin3 = sin2 * cos + cos2 * sin, cos3 = cos2 * cos - sin2 * sin;
            const sin4 = 2 * sin2 * cos2, cos4 = cos2 * cos2 - sin2 * sin2;
            polar = ripple.geometry[index] = { distance, sin3, cos3, sin5:sin3 * cos2 + cos3 * sin2, cos5:cos3 * cos2 - sin3 * sin2, sin8:2 * sin4 * cos4, cos8:cos4 * cos4 - sin4 * sin4 };
          }
          behindFront = radius + amplitude * (polar.sin3 * c3 + polar.cos3 * s3 + polar.sin5 * c5 + polar.cos5 * s5 + polar.sin8 * c8 + polar.cos8 * s8) - polar.distance;
        }
        if (behindFront < -RIPPLE_FRONT_PX || behindFront >= RIPPLE_BAND_PX) continue;
        const progress = clamp01(behindFront / RIPPLE_BAND_PX);
        const arrival = smooth(clamp01(1 + behindFront / RIPPLE_FRONT_PX));
        const tailFade = 1 - smooth(clamp01((progress - .35) / .65));
        const alpha = arrival * tailFade * lifeFade;
        if (alpha <= .001) continue;
        mergeHighlight(highlights, index, gradientRgb(progress, rippleRgb), alpha, isIntro);
        count++;
      }
    }
    lastRippleDrawnCount = count;
    light.dataset.rippleCount = String(ripples.length);
    light.dataset.rippleCells = String(count);
  }

  function markCell(index, now, distance) {
    if (index < 0 || index >= grid.length) return;
    if (excludedCursorCell(grid[index])) return;
    let entry = trail.get(index);
    if (!entry || now - entry.at >= TRAIL_LIFETIME_MS) {
      entry = { index, at: now, distance, nextChangeAt: now + FAST_CHANGE_MIN_MS + Math.random() * (FAST_CHANGE_MAX_MS - FAST_CHANGE_MIN_MS) };
      trail.set(index, entry);
    }
    entry.at = now;
    entry.distance = distance;
    lastVisitedIndex = index;
  }

  function excludedCursorCell(glyph) {
    if (!cursorExclusion) return false;
    const top = glyph.row * lineHeight;
    return glyph.x < cursorExclusion.right && glyph.x + charWidth > cursorExclusion.left
      && top < cursorExclusion.bottom && top + lineHeight > cursorExclusion.top;
  }

  function updateCursorExclusion(stageRect) {
    const navigation = document.getElementById('section-dots');
    if (!navigation || !navigation.classList.contains('is-visible')) { cursorExclusion = null; return; }
    const rect = navigation.getBoundingClientRect();
    cursorExclusion = {
      left: rect.left - stageRect.left - NAV_CURSOR_GAP_PX,
      right: rect.right - stageRect.left + NAV_CURSOR_GAP_PX,
      top: rect.top - stageRect.top - NAV_CURSOR_GAP_PX,
      bottom: rect.bottom - stageRect.top + NAV_CURSOR_GAP_PX
    };
  }

  function clipSegment(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    let start = 0, end = 1;
    const edges = [[-dx, ax], [dx, width - .001 - ax], [-dy, ay], [dy, height - .001 - ay]];
    for (const [p, q] of edges) {
      if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
      const ratio = q / p;
      if (p < 0) start = Math.max(start, ratio);
      else end = Math.min(end, ratio);
      if (start > end) return null;
    }
    return { ax: ax + dx * start, ay: ay + dy * start, bx: ax + dx * end, by: ay + dy * end };
  }

  // Exact grid traversal: every crossed cell is visited, without a radius of
  // neighbouring cells or gaps when a pointer moves several columns per event.
  function walkGridSegment(ax, ay, bx, by, visit) {
    const dx = bx - ax, dy = by - ay;
    let col = Math.floor(ax / charWidth), row = Math.floor(ay / lineHeight);
    const endCol = Math.floor(bx / charWidth), endRow = Math.floor(by / lineHeight);
    const stepX = Math.sign(dx), stepY = Math.sign(dy);
    const deltaX = stepX ? Math.abs(charWidth / dx) : Infinity;
    const deltaY = stepY ? Math.abs(lineHeight / dy) : Infinity;
    let boundaryX = stepX ? ((stepX > 0 ? col + 1 : col) * charWidth - ax) / dx : Infinity;
    let boundaryY = stepY ? ((stepY > 0 ? row + 1 : row) * lineHeight - ay) / dy : Infinity;
    for (let step = 0; step < columns + rows + 4; step++) {
      const exit = Math.max(0, Math.min(1, boundaryX, boundaryY));
      if (col >= 0 && col < columns && row >= 0 && row < rows) visit(row * columns + col, exit);
      if (col === endCol && row === endRow) return;
      // A corner crossing enters the diagonal cell, not two untouched neighbours.
      if (Math.abs(boundaryX - boundaryY) < 1e-9) {
        col += stepX; row += stepY; boundaryX += deltaX; boundaryY += deltaY;
      } else if (boundaryX < boundaryY) { col += stepX; boundaryX += deltaX; }
      else { row += stepY; boundaryY += deltaY; }
    }
  }

  function tracePoint(nextX, nextY, now) {
    const inside = nextX >= 0 && nextY >= 0 && nextX < width && nextY < height;
    const start = previousPoint || (inside ? { x: nextX, y: nextY } : null);
    if (start) {
      const segment = clipSegment(start.x, start.y, nextX, nextY);
      if (segment) {
        const length = Math.hypot(segment.bx - segment.ax, segment.by - segment.ay);
        const origin = travelledDistance;
        travelledDistance += length;
        walkGridSegment(segment.ax, segment.ay, segment.bx, segment.by,
          (index, amount) => markCell(index, now, origin + length * amount));
      }
    }
    previousPoint = inside ? { x: nextX, y: nextY } : null;
  }

  function updateTrailLetters(now, allowScramble) {
    for (const [index, entry] of trail) {
      if (now - entry.at >= TRAIL_LIFETIME_MS || travelledDistance - entry.distance >= state.radius) {
        trail.delete(index);
        continue;
      }
      if (allowScramble && now >= entry.nextChangeAt) {
        const glyph = grid[index];
        glyph.letter = nextGlyphLetter(glyph);
        paintGlyph(glyph);
        entry.nextChangeAt = now + FAST_CHANGE_MIN_MS + Math.random() * (FAST_CHANGE_MAX_MS - FAST_CHANGE_MIN_MS);
      }
    }
  }

  function drawCursor(now = performance.now()) {
    const highlights = frameHighlights;
    highlights.clear();
    drawRipples(now, highlights);
    let count = 0;
    const cells = [];
    if (fontReady) for (const [index, entry] of trail) {
      if (excludedCursorCell(grid[index])) { trail.delete(index); continue; }
      const appearance = trailAppearance(entry, now);
      if (appearance.age >= TRAIL_LIFETIME_MS || appearance.distanceBehind >= state.radius) {
        trail.delete(index);
        continue;
      }
      const glyph = grid[index];
      if (!glyph || appearance.alpha <= .001) continue;
      // Even the tiny bloom is clipped to the cell the pointer actually crossed.
      mergeHighlight(highlights, index, appearance.rgb, appearance.alpha);
      cells.push(index); count++;
    }
    lastDrawnCount = count;
    if (previousHighlightBounds) lightCtx.clearRect(previousHighlightBounds.x, previousHighlightBounds.y, previousHighlightBounds.width, previousHighlightBounds.height);
    let left = width, top = height, right = 0, bottom = 0;
    for (const [index, appearance] of highlights) {
      const glyph = grid[index];
      paintHighlight(glyph, 'rgb(' + appearance.rgb.map(Math.round).join(', ') + ')', appearance.alpha, appearance.fullBleed);
      left = Math.min(left, glyph.col * charWidth); top = Math.min(top, glyph.row * lineHeight);
      right = Math.max(right, (glyph.col + 1) * charWidth); bottom = Math.max(bottom, (glyph.row + 1) * lineHeight);
    }
    // Color the cached white glyphs in one canvas pass instead of applying a
    // clipped text shadow to thousands of cells again for every active ring.
    previousHighlightBounds = null;
    if (highlights.size) {
      left = Math.floor(left * dpr) / dpr; top = Math.floor(top * dpr) / dpr;
      right = Math.min(width, Math.ceil(right * dpr) / dpr); bottom = Math.min(height, Math.ceil(bottom * dpr) / dpr);
      const w = right - left, h = bottom - top;
      lightCtx.save();
      lightCtx.beginPath(); lightCtx.rect(left, top, w, h); lightCtx.clip();
      lightCtx.globalAlpha = 1; lightCtx.globalCompositeOperation = 'destination-in';
      lightCtx.drawImage(highlightMask, left * dpr, top * dpr, w * dpr, h * dpr, left, top, w, h);
      lightCtx.restore();
      previousHighlightBounds = { x:left, y:top, width:w, height:h };
    }
    lightCtx.globalAlpha = 1;
    light.dataset.trailCount = String(count);
    light.dataset.trailCells = cells.join(',');
  }

  // Read-only diagnostic data for geometry/pixel QA; it adds no visible UI.
  Object.defineProperty(light, 'letterFieldSnapshot', { value: () => ({
    total: grid.length, digits: grid.filter(glyph => digits.includes(glyph.letter)).length,
    introProgress, introRing: introRipple ? { x: introRipple.x, y: introRipple.y, radius: introRipple.radius, endRadius: introRipple.endRadius } : null
  }) });
  Object.defineProperty(light, 'letterTrailSnapshot', { value: () => {
    const now = performance.now();
    return { columns, rows, charWidth, lineHeight, width, height,
      lifetimeMs: TRAIL_LIFETIME_MS, trailLengthPx: state.radius, headColor: 'rgb(' + currentHeadRgb().join(', ') + ')', middleColor: TRAIL_CYAN, tailColor: TAIL_MINT,
      fastChangeMinMs: FAST_CHANGE_MIN_MS, fastChangeMaxMs: FAST_CHANGE_MAX_MS,
      headIndex: trail.has(lastVisitedIndex) ? lastVisitedIndex : null,
      active: [...trail.values()].map(entry => ({ index: entry.index, col: grid[entry.index].col, row: grid[entry.index].row,
        letter: grid[entry.index].letter, ...trailAppearance(entry, now) }))
        .filter(entry => entry.age < TRAIL_LIFETIME_MS && entry.distanceBehind < state.radius && entry.alpha > .001) };
  } });

  Object.defineProperty(light, 'letterRippleSnapshot', { value: () => {
    const now = performance.now();
    return { speedPxPerMs: RIPPLE_SPEED, lifetimeMs: RIPPLE_LIFETIME_MS, bandWidthPx: RIPPLE_BAND_PX, maxRipples: MAX_RIPPLES,
      drawnCells: lastRippleDrawnCount,
      active: ripples.map(ripple => ({ x: ripple.x, y: ripple.y,
        age: Math.max(0, now - ripple.at), radius: Math.max(0, now - ripple.at) * RIPPLE_SPEED,
        endRadius: ripple.endRadius,
        frontRadii: Array.from({ length: 24 }, (_, index) => rippleFrontRadius(ripple, Math.max(0, now - ripple.at), index / 24 * Math.PI * 2)) })) };
  } });

  function animate(time) {
    raf = 0;
    if (document.hidden || !fieldVisible || pageLoading || presentationTransition) { previousTime = 0; return; }
    const dt = Math.min(previousTime ? time - previousTime : 16.67, 100);
    previousTime = time;
    const ambientActive = state.motion && !reducedMotion.matches && fontReady;
    if (ambientActive) motionTime += dt;
    // Ambient work runs at 30fps; cursor tracking retains display refresh rate.
    const ambientTick = ambientActive && motionTime - lastAmbientTime >= 1000 / 30 && time > scrollQuietUntil;
    if (ambientTick) updateLetters();
    updateTrailLetters(time, ambientActive);
    if (ambientTick) { drawWaves(); lastAmbientTime = motionTime; }
    if (introRipple || trail.size || ripples.length || lastDrawnCount || lastRippleDrawnCount) drawCursor(time);
    if (ambientActive || trail.size || ripples.length) wake();
    else previousTime = 0;
  }

  function wake() { if (!raf && !document.hidden && fieldVisible && !pageLoading && !presentationTransition) raf = requestAnimationFrame(animate); }
  function refreshFieldVisibility() {
    const hidden = stage.classList.contains('projects-clean-background');
    if (hidden === fieldRequestedHidden) return;
    fieldRequestedHidden = hidden;
    clearTimeout(fieldVisibilityTimer);
    if (hidden) {
      // Finish the existing 260ms fade before suspending the invisible canvases.
      fieldVisibilityTimer = setTimeout(() => {
        fieldVisible = false;
        cancelAnimationFrame(raf); raf = 0; previousTime = 0;
      }, 280);
    } else {
      fieldVisible = true; previousTime = 0; wake();
    }
  }
  new MutationObserver(refreshFieldVisibility).observe(stage, { attributes:true, attributeFilter:['class'] });
  refreshFieldVisibility();
  function move(event) {
    if (document.documentElement.classList.contains('hero-intro-pending')) { previousPoint = null; return; }
    if (backgroundInteractionDisabled) { previousPoint = null; return; }
    if (event.target.closest && event.target.closest('.control-dock')) { previousPoint = null; wake(); return; }
    const rect = stage.getBoundingClientRect();
    updateCursorExclusion(rect);
    const coalesced = typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [];
    const samples = coalesced.length ? coalesced : [event];
    const now = performance.now();
    for (const sample of samples) {
      const x = sample.clientX - rect.left, y = sample.clientY - rect.top;
      if (cursorExclusion && x >= cursorExclusion.left && x <= cursorExclusion.right && y >= cursorExclusion.top && y <= cursorExclusion.bottom) previousPoint = null;
      else tracePoint(x, y, now);
    }
    wake();
  }
  stage.addEventListener('pointermove', move, {passive: true});
  let demoPreviousPoint=null;
  window.addEventListener('hero-demo-pointer',event=>{
    const point=event.detail;
    if(point?.active){const realPreviousPoint=previousPoint;previousPoint=demoPreviousPoint;move({clientX:point.x,clientY:point.y,target:stage});demoPreviousPoint=previousPoint;previousPoint=realPreviousPoint;}
    else{demoPreviousPoint=null;wake();}
  });
  stage.addEventListener('pointerleave', () => { previousPoint = null; wake(); });
  stage.addEventListener('pointercancel', () => { previousPoint = null; wake(); });
  stage.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') { previousPoint = null; wake(); } });
  window.addEventListener('blur', () => { clearTrail(); wake(); });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf); raf = 0; previousTime = 0;
    if (document.hidden) clearTrail();
    else wake();
  });
  reducedMotion.addEventListener('change', () => {
    ripples.length = 0; previousTime = 0; drawCursor(); wake();
  });
  document.getElementById('motion').addEventListener('change', event => {
    state.motion = event.target.checked;
    if (!state.motion) ripples.length = 0;
    previousTime = 0; drawCursor(); wake();
  });

  for (const [id, input] of Object.entries(controls)) {
    input.addEventListener('input', () => {
      const value = ['accent', 'waveColor'].includes(id) ? input.value : Number(input.value);
      state[id] = ['bloom', 'opacity', 'waves'].includes(id) ? value / 100 : value;
      const suffix = id === 'radius' || id === 'size' ? ' px' : id === 'changeSeconds' ? ' сек' : ['accent', 'waveColor'].includes(id) ? '' : '%';
      document.getElementById(`${id}-out`).value = String(value).toUpperCase() + suffix;
      if (id === 'accent') {
        document.documentElement.style.setProperty('--accent', value);
        const components = value.slice(1).match(/../g).map(component => parseInt(component, 16));
        const brightness = components[0] * .299 + components[1] * .587 + components[2] * .114;
        document.documentElement.style.setProperty('--accent-ink', brightness > 160 ? '#201c35' : '#ffffff');
      }
      if (id === 'radius') updateTrailLetters(performance.now(), false);
      else if (id === 'waves') drawWaves();
      else if (id === 'changePercent' || id === 'changeSeconds') {
        cycleStart = motionTime; planCycle(); updateCycleLabel(); wake();
      }
      else if (id !== 'bloom') buildField();
      drawCursor();
    });
  }
  function updateCycleLabel() {
    document.getElementById('cycle-label').textContent = `${state.changePercent}% букв / ${state.changeSeconds} сек`;
  }
  document.querySelectorAll('button[data-theme]').forEach(button => {
    button.addEventListener('click', () => {
      state.theme = button.dataset.theme;
      document.documentElement.dataset.theme = state.theme;
      document.querySelectorAll('button[data-theme]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      buildField();
    });
  });
  document.getElementById('show-text').addEventListener('change', event => {
    document.getElementById('hero').hidden = !event.target.checked;
  });
  const resizeObserver = new ResizeObserver(buildField);
  resizeObserver.observe(stage);
  addEventListener('portfolio-viewport-settled',buildField);
  buildField();
  document.fonts.load(`${state.size}px "JetBrains Mono"`).then(() => {
    fontReady = true; buildField();
    document.getElementById('hint').lastChild.textContent = window.matchMedia('(pointer: coarse)').matches
      ? 'Константин Муратов, UX/UI-дизайнер' : 'Константин Муратов, UX/UI-дизайнер';
  }).catch(() => { fontReady = true; buildField(); });
})();
