(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const stacked = matchMedia('(max-width: 760px)');
  const root = document.documentElement, split = $('#split');
  const pointer = { x: innerWidth * .5, y: innerHeight * .5, inside: false };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.inside = false; });

  if (!reduced) { root.classList.add('is-intro'); setTimeout(() => root.classList.remove('is-intro'), 2000); }

  /* ---------- Mode: which world owns the page ---------- */
  let mode = 'split', leaveTimer = 0;
  function setMode(next) {
    clearTimeout(leaveTimer);
    if (stacked.matches) next = 'split';
    if (next === mode) return;
    mode = next;
    split.dataset.mode = next;
    document.body.dataset.mode = next;
    paintGlass?.();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f5f6f8' : '#05060f');
  }
  $$('.half').forEach(half => {
    const side = half.dataset.side;
    half.addEventListener('focus', () => setMode(side));
    half.addEventListener('blur', () => { leaveTimer = setTimeout(() => setMode('split'), 120); });
    half.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || reduced) return;
      e.preventDefault();
      setMode(side);
      split.classList.add('is-leaving');
      setTimeout(() => { location.href = half.href; }, 720);
    });
  });
  // pointermove, not pointerenter: a cursor already resting on a half when the page loads never 'enters' it.
  split.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const half = e.target.closest?.('.half'); if (half) setMode(half.dataset.side); }, { passive: true });
  split.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') leaveTimer = setTimeout(() => setMode('split'), 260); });
  addEventListener('pageshow', () => { split.classList.remove('is-leaving'); setMode('split'); });
  stacked.addEventListener('change', () => setMode('split'));

  /* ---------- Glass follows the world under it ---------- */
  const byline = $('#header-byline');
  const ctaB2b = $('.half-b2b .half-cta'), ctaWeb = $('.half-web .half-cta');
  function paintGlass() {
    byline.classList.toggle('glass-dark', mode !== 'light' && !stacked.matches);
    ctaB2b.classList.toggle('glass-dark', mode === 'dark' && !stacked.matches);
    ctaWeb.classList.toggle('glass-dark', mode !== 'light' || stacked.matches);
  }
  paintGlass();
  stacked.addEventListener('change', paintGlass);
  addEventListener('pageshow', paintGlass);

  /* ---------- Glass sheen: one smooth sweep per hover, like the B2B contact button ---------- */
  // Only the section buttons: the name pill is not interactive.
  $$('.half-cta').forEach(el => {
    const target = el.closest('.half') || el;
    const shine = () => { if (!reduced && !el.classList.contains('is-shining')) el.classList.add('is-shining'); };
    (el.classList.contains('half-cta') ? el : target).addEventListener('pointerenter', shine);
    target.addEventListener('focus', shine);
    el.addEventListener('animationend', e => { if (e.animationName === 'glass-sheen') el.classList.remove('is-shining'); });
  });

  /* ---------- B2B world: field of mono glyphs, same behaviour as the B2B hero ----------
     Only the cells the cursor actually crosses light up; each lit letter scrambles,
     then fades along the trail (accent -> cyan -> mint) by time and by distance. */
  const glyphCanvas = $('#glyph-field'), gctx = glyphCanvas.getContext('2d');
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', digitsSet = '0123456789';
  const FONT = 6, CW = FONT * .86, CH = FONT * 1.9;                  // half the size of the earlier field
  const BASE_ALPHA = .09, LIFETIME = 2000, TRAIL_LENGTH = 320, CHANGE_MIN = 60, CHANGE_MAX = 100;
  // Same as the B2B hero: the accent #b3a9ff intensified for the head, then cyan, then mint.
  const HEAD = [111, 92, 255], MID = [158, 227, 253], TAIL = [212, 251, 233];
  const PEAK_ALPHA = 1;
  let gw = 0, gh = 0, cols = 0, rows = 0, dpr = 1, grid = [], travelled = 0, prev = null;
  const trail = new Map(), dirty = new Set();
  const pick = g => (g.digit ? digitsSet : letters)[Math.random() * (g.digit ? 10 : 52) | 0];
  function sizeGlyphs() {
    dpr = Math.min(2, devicePixelRatio || 1);
    gw = glyphCanvas.clientWidth; gh = glyphCanvas.clientHeight;
    glyphCanvas.width = Math.round(gw * dpr); glyphCanvas.height = Math.round(gh * dpr);
    cols = Math.ceil(gw / CW); rows = Math.ceil(gh / CH);
    grid = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * CW, y = r * CH;
      const edge = clamp(Math.min(x / gw, 1 - x / gw, y / gh, 1 - y / gh) * 5);
      const g = { c, r, x, y, edge, digit: Math.random() < .2 };
      g.ch = pick(g); grid.push(g);
    }
    trail.clear(); dirty.clear(); prev = null;
    paintBase();
  }
  function setFont() { gctx.setTransform(dpr, 0, 0, dpr, 0, 0); gctx.font = `400 ${FONT}px "JetBrains Mono", monospace`; gctx.textBaseline = 'alphabetic'; }
  function paintCell(g, rgb, alpha) {
    gctx.clearRect(g.x, g.y, CW, CH);
    if (rgb) {
      const color = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(alpha * Math.max(.6, g.edge)).toFixed(3)})`;
      gctx.save(); gctx.beginPath(); gctx.rect(g.x, g.y, CW, CH); gctx.clip();
      gctx.fillStyle = color; gctx.shadowColor = color; gctx.shadowBlur = 1.5;   // the hero's small bloom, kept inside the cell
      gctx.fillText(g.ch, g.x, g.y + FONT); gctx.restore();
    } else {
      gctx.fillStyle = `rgba(23,32,45,${(BASE_ALPHA * g.edge).toFixed(3)})`;
      gctx.fillText(g.ch, g.x, g.y + FONT);
    }
  }
  function paintBase() {
    setFont(); gctx.clearRect(0, 0, gw, gh);
    gctx.fillStyle = 'rgb(23,32,45)';
    for (const g of grid) { if (g.edge <= 0) continue; gctx.globalAlpha = BASE_ALPHA * g.edge; gctx.fillText(g.ch, g.x, g.y + FONT); }
    gctx.globalAlpha = 1;
  }
  // Exact grid traversal between two pointer samples: every crossed cell, no radius.
  function walk(ax, ay, bx, by, visit) {
    const dx = bx - ax, dy = by - ay;
    let c = Math.floor(ax / CW), r = Math.floor(ay / CH);
    const ec = Math.floor(bx / CW), er = Math.floor(by / CH);
    const sx = Math.sign(dx), sy = Math.sign(dy);
    const tdx = sx ? Math.abs(CW / dx) : Infinity, tdy = sy ? Math.abs(CH / dy) : Infinity;
    let tx = sx ? ((sx > 0 ? c + 1 : c) * CW - ax) / dx : Infinity, ty = sy ? ((sy > 0 ? r + 1 : r) * CH - ay) / dy : Infinity;
    for (let n = 0; n < cols + rows + 4; n++) {
      const t = clamp(Math.min(1, tx, ty));
      if (c >= 0 && c < cols && r >= 0 && r < rows) visit(r * cols + c, t);
      if (c === ec && r === er) return;
      if (Math.abs(tx - ty) < 1e-9) { c += sx; r += sy; tx += tdx; ty += tdy; }
      else if (tx < ty) { c += sx; tx += tdx; } else { r += sy; ty += tdy; }
    }
  }
  function traceGlyphs(e) {
    if (mode === 'dark' || stacked.matches) { prev = null; return; }
    const rect = glyphCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top, now = performance.now();
    const inside = x >= 0 && y >= 0 && x < gw && y < gh;
    const a = prev || (inside ? { x, y } : null);
    if (a && inside) {
      const len = Math.hypot(x - a.x, y - a.y), origin = travelled; travelled += len;
      walk(a.x, a.y, x, y, (i, t) => {
        let entry = trail.get(i);
        if (!entry) { entry = { next: now + CHANGE_MIN + Math.random() * (CHANGE_MAX - CHANGE_MIN) }; trail.set(i, entry); }
        entry.at = now; entry.dist = origin + len * t;
      });
    }
    prev = inside ? { x, y } : null;
  }
  addEventListener('pointermove', traceGlyphs, { passive: true });
  document.addEventListener('pointerleave', () => { prev = null; });
  const mixRgb = p => { const [f, t, k] = p < .5 ? [HEAD, MID, p * 2] : [MID, TAIL, (p - .5) * 2]; return f.map((v, n) => Math.round(lerp(v, t[n], k))); };
  const smooth = t => t * t * (3 - 2 * t);
  function drawGlyphs() {
    if (!trail.size && !dirty.size) return;
    setFont();
    const now = performance.now();
    for (const i of dirty) if (!trail.has(i)) paintCell(grid[i]);   // restore cells that just went dark
    dirty.clear();
    for (const [i, e] of trail) {
      const g = grid[i]; if (!g) { trail.delete(i); continue; }
      const age = now - e.at, behind = travelled - e.dist;
      const tp = clamp(age / LIFETIME), sp = clamp(behind / TRAIL_LENGTH);
      const fade = (1 - smooth(tp)) * (1 - smooth(clamp((sp - .55) / .45)));
      if (fade <= .002) { trail.delete(i); paintCell(g); continue; }
      if (!reduced && now >= e.next) { g.ch = pick(g); e.next = now + CHANGE_MIN + Math.random() * (CHANGE_MAX - CHANGE_MIN); }
      paintCell(g, mixRgb(Math.max(tp, sp)), Math.max(BASE_ALPHA, fade * PEAK_ALPHA));
      dirty.add(i);
    }
  }
  sizeGlyphs();
  addEventListener('resize', sizeGlyphs);

  /* ---------- Web world: liquid orb, like /web-design ---------- */
  const orbCanvas = $('#orb-field'), octx = orbCanvas.getContext('2d');
  const palette = ['#6f5cff', '#8ce9e5', '#ff9bd2', '#3b5bff', '#b3a9ff'].map(h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; });
  const blobs = [[.78, .38, .34], [.92, .16, .26], [.62, .78, .3], [.96, .82, .24], [.5, .2, .22]].map(([x, y, r], i) => ({ bx: x, by: y, r, ph: i * 1.7, sx: .23 + i * .05, sy: .21 + i * .04 }));
  let ow = 0, oh = 0, ot = 0;
  function sizeOrb() { const s = .45; ow = Math.round(orbCanvas.clientWidth * s); oh = Math.round(orbCanvas.clientHeight * s); orbCanvas.width = Math.max(1, ow); orbCanvas.height = Math.max(1, oh); }
  sizeOrb();
  addEventListener('resize', sizeOrb);
  function drawOrb(active) {
    ot += .008;
    octx.globalCompositeOperation = 'source-over'; octx.clearRect(0, 0, ow, oh);
    octx.globalCompositeOperation = 'lighter';
    const m = Math.max(ow, oh), alpha = active ? .55 : .4;
    blobs.forEach((b, i) => {
      // Self-driven drift, no pointer influence
      const x = (b.bx + Math.sin(ot * b.sx + b.ph) * .13 + Math.sin(ot * b.sy * .37 + b.ph * 2.1) * .06) * ow;
      const y = (b.by + Math.cos(ot * b.sy + b.ph) * .11 + Math.cos(ot * b.sx * .41 + b.ph * .7) * .05) * oh;
      const rad = b.r * m * (1 + Math.sin(ot * .7 + b.ph) * .08);
      const [r, g, bb] = palette[i % palette.length];
      const grd = octx.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, `rgba(${r},${g},${bb},${alpha * .62})`);
      grd.addColorStop(.3, `rgba(${r},${g},${bb},${alpha * .5})`);
      grd.addColorStop(.6, `rgba(${r},${g},${bb},${alpha * .22})`);
      grd.addColorStop(.85, `rgba(${r},${g},${bb},${alpha * .05})`);
      grd.addColorStop(1, `rgba(${r},${g},${bb},0)`);
      octx.fillStyle = grd; octx.fillRect(0, 0, ow, oh);
    });
  }

  /* ---------- Web title: weight follows the cursor ---------- */
  const titleWeb = $('#title-web');
  titleWeb.setAttribute('aria-label', titleWeb.textContent);
  titleWeb.innerHTML = titleWeb.textContent.split(' ').map(w => `<span style="white-space:nowrap">${[...w].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join('')}</span>`).join(' ');
  const webChars = $$('.ch', titleWeb);

  /* ---------- Parallax ---------- */
  const glassBits = $$('.art-b2b .glass, .art-b2b .b2b-table');
  const artWeb = $('.art-web');
  const par = { x: 0, y: 0 };


  /* ---------- B2B threads: same model as the B2B hero (ERP scene) ----------
     One taut cubic per link from the rounded glass edge of a module to the next one.
     The only slack is a small sag on a damped spring driven by how fast the modules move. */
  const ropeSvg = $('#b2b-links'), artB2b = $('.art-b2b');
  const nodes = Object.fromEntries($$('[data-node]', artB2b).map(el => [el.dataset.node, el]));
  const NS = 'http://www.w3.org/2000/svg';
  const links = [['one', 'core', 0], ['two', 'core', -1.3], ['core', 'three', -2.4], ['core', 'table', -.7]].map(([a, b, d]) => {
    const line = document.createElementNS(NS, 'path'); line.setAttribute('class', 'rope');
    const signal = document.createElementNS(NS, 'path'); signal.setAttribute('class', 'rope-signal'); signal.setAttribute('pathLength', '100'); signal.style.setProperty('--d', d + 's');
    ropeSvg.append(line, signal);
    return { a: nodes[a], b: nodes[b], line, signal, sag: 0, vel: 0 };
  });
  const motion = new Map();
  // Live box of a module in the art's own coordinates, including its animated translate/rotate.
  function geometry(el) {
    const cs = getComputedStyle(el);
    const t = (cs.translate === 'none' ? '0px 0px' : cs.translate).split(' ').map(parseFloat);
    const m = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
    const angle = (cs.rotate === 'none' ? 0 : parseFloat(cs.rotate)) * Math.PI / 180;
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = el.offsetLeft + w / 2 + (t[0] || 0) + m.e, y = el.offsetTop + h / 2 + (t[1] || 0) + m.f;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return { x, y, hw: w / 2, hh: h / 2, r: Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2),
      toLocal: (px, py) => { const dx = px - x, dy = py - y; return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos }; },
      toWorld: (lx, ly) => ({ x: x + lx * cos - ly * sin, y: y + lx * sin + ly * cos }) };
  }
  function anchor(box, tx, ty) {
    const dir = box.toLocal(tx, ty), len = Math.hypot(dir.x, dir.y) || 1;
    const ux = dir.x / len, uy = dir.y / len;
    const k = Math.min(box.hw / Math.max(.001, Math.abs(ux)), box.hh / Math.max(.001, Math.abs(uy)));
    let lx = ux * k, ly = uy * k;
    if (box.r > 0) {               // land on the rounded corner, not the empty bbox corner
      let lo = 0, hi = 1;
      for (let i = 0; i < 10; i++) {
        const f = (lo + hi) / 2;
        const cx = Math.max(Math.abs(lx * f) - (box.hw - box.r), 0), cy = Math.max(Math.abs(ly * f) - (box.hh - box.r), 0);
        if (cx * cx + cy * cy <= box.r * box.r) lo = f; else hi = f;
      }
      lx *= lo; ly *= lo;
    }
    return box.toWorld(lx, ly);
  }
  let linkTime = 0;
  function updateLinks(now) {
    const dt = linkTime ? Math.min(.05, (now - linkTime) / 1000) : 1 / 60; linkTime = now;
    const w = artB2b.offsetWidth; if (!w) return;
    ropeSvg.setAttribute('viewBox', `0 0 ${w} ${artB2b.offsetHeight}`);
    const boxes = new Map();
    for (const el of Object.values(nodes)) {
      const g = geometry(el), prev = motion.get(el);
      g.vy = prev ? (g.y - prev.y) / Math.max(dt, 1e-3) : 0;
      motion.set(el, { y: g.y }); boxes.set(el, g);
    }
    for (const link of links) {
      const A = boxes.get(link.a), B = boxes.get(link.b);
      const start = anchor(A, B.x, B.y), end = anchor(B, A.x, A.y);
      const dx = end.x - start.x, dy = end.y - start.y, length = Math.hypot(dx, dy) || 1;
      const relVel = (B.vy - A.vy) * 386 / w;
      const limit = Math.min(12, length * .12);
      const target = clamp(length * .075 + relVel * .004, -limit, limit);
      if (!reduced) {
        // Substepped damped spring, as in the hero: stiff, settles in a couple of swings.
        const steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
        for (let s = 0; s < steps; s++) { link.vel += ((target - link.sag) * 75 - link.vel * 13) * h; link.sag += link.vel * h; }
      } else { link.sag = target; link.vel = 0; }
      let nx = -dy / length, ny = dx / length;
      if (ny < 0) { nx = -nx; ny = -ny; }
      const sag = clamp(link.sag, -limit, limit);
      const c1x = start.x + dx / 3 + nx * sag, c1y = start.y + dy / 3 + ny * sag;
      const c2x = start.x + dx * 2 / 3 + nx * sag, c2y = start.y + dy * 2 / 3 + ny * sag;
      const d = `M${start.x.toFixed(2)} ${start.y.toFixed(2)} C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
      if (d !== link.lastD) { link.lastD = d; link.line.setAttribute('d', d); link.signal.setAttribute('d', d); }
    }
  }

  /* ---------- Loop ---------- */
  let frame = 0;
  function tick() {
    frame++;
    const tx = pointer.inside ? pointer.x / innerWidth - .5 : 0, ty = pointer.inside ? pointer.y / innerHeight - .5 : 0;
    par.x = lerp(par.x, tx, .08); par.y = lerp(par.y, ty, .08);
    if (mode !== 'dark') drawGlyphs();
    updateLinks(performance.now());
    if (mode !== 'light') drawOrb(mode === 'dark');
    if (finePointer) {
      glassBits.forEach((el, i) => {
        const depth = 8 + (i % 3) * 7;
        el.style.setProperty('--px', (par.x * depth * (mode === 'light' ? 1.6 : 1)).toFixed(2) + 'px');
        el.style.setProperty('--py', (par.y * depth * (mode === 'light' ? 1.6 : 1)).toFixed(2) + 'px');
      });
      const k = mode === 'dark' ? 1 : .35;
      artWeb.style.setProperty('--ry', (par.x * 18 * k).toFixed(2) + 'deg');
      artWeb.style.setProperty('--rx', (-par.y * 12 * k).toFixed(2) + 'deg');
      if (mode === 'dark' && frame % 2 === 0) webChars.forEach(ch => {
        const r = ch.getBoundingClientRect();
        const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
        ch.style.setProperty('--w', Math.round(600 - clamp(1 - d / 300) * 400));
      });
      else if (mode !== 'dark' && frame % 30 === 0) webChars.forEach(ch => ch.style.removeProperty('--w'));
    }
    requestAnimationFrame(tick);
  }
  if (reduced) {
    document.fonts?.ready.then(() => { sizeGlyphs(); drawOrb(false); updateLinks(performance.now()); });
    drawOrb(false);
  } else {
    document.fonts?.ready.then(sizeGlyphs);
    requestAnimationFrame(tick);
  }
})();
