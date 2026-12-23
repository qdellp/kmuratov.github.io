(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wide = matchMedia('(min-width: 901px)');
  const root = document.documentElement;
  const pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });

  /* ---------- Intro ---------- */
  if (!reduced) {
    root.classList.add('is-intro');
    setTimeout(() => root.classList.remove('is-intro'), 2600);
  }

  /* ---------- Header ---------- */
  const header = $('#site-header');
  const navLinks = $$('.header-nav a');
  function onScrollHeader() {
    header.classList.toggle('is-scrolled', scrollY > 24);
    const max = document.documentElement.scrollHeight - innerHeight;
    header.style.setProperty('--progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
  }
  addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['projects', 'problems', 'directions', 'approach', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) navIO.observe(el); });

  // Header dropdown: same behaviour as the B2B header - opens with an unfold, closes by reversing it.
  const picker = $('#direction-picker'), pickerBtn = $('#picker-pill'), menu = $('#direction-menu');
  const menuContent = document.createElement('div'); menuContent.className = 'overlay-content';
  menuContent.append(...menu.childNodes);
  [...menuContent.children].forEach((item, index) => { item.classList.add('overlay-item'); item.style.setProperty('--overlay-order', String(index)); });
  menu.append(menuContent);
  let menuWanted = false, menuVersion = 0;
  function setPicker(open) {
    open = Boolean(open); if (menuWanted === open) return;
    menuWanted = open; const token = ++menuVersion;
    pickerBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!picker.classList.contains('is-open')) { picker.classList.add('is-open'); menu.classList.add('overlay-restarting'); void menu.offsetWidth; menu.classList.remove('overlay-restarting'); }
      else menu.getAnimations({ subtree: true }).forEach(a => { a.playbackRate = 1; a.play(); });
    } else {
      const finish = () => { if (token === menuVersion && !menuWanted) picker.classList.remove('is-open'); };
      const animations = menu.getAnimations({ subtree: true });
      if (reduced || !animations.length) { finish(); return; }
      animations.forEach(a => a.reverse());
      Promise.allSettled(animations.map(a => a.finished)).then(finish);
    }
  }
  if (matchMedia('(hover: hover)').matches) {
    picker.addEventListener('pointerenter', () => setPicker(true));
    picker.addEventListener('pointerleave', () => { if (!picker.contains(document.activeElement)) setPicker(false); });
  }
  pickerBtn.addEventListener('click', () => setPicker(!menuWanted));
  picker.addEventListener('focusout', e => { if (!picker.contains(e.relatedTarget)) setPicker(false); });
  document.addEventListener('pointerdown', e => { if (menuWanted && !picker.contains(e.target)) setPicker(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuWanted) { setPicker(false); pickerBtn.focus({ preventScroll: true }); } });

  // Contact button: one travelling sheen per hover, as in the B2B header.
  const contactBtn = $('.contact-button');
  if (contactBtn) {
    const label = document.createElement('span'); label.className = 'contact-label'; label.textContent = contactBtn.textContent; contactBtn.replaceChildren(label);
    const shine = () => { if (!reduced && !contactBtn.classList.contains('is-shining')) contactBtn.classList.add('is-shining'); };
    contactBtn.addEventListener('pointerenter', shine); contactBtn.addEventListener('focus', shine);
    contactBtn.addEventListener('animationend', e => { if (e.animationName === 'contact-gradient-sheen') contactBtn.classList.remove('is-shining'); });
  }

  /* ---------- Liquid orb (canvas) ---------- */
  function createOrb(canvas, getPalette, opts = {}) {
    const ctx = canvas.getContext('2d');
    const scale = .45;
    let w = 0, h = 0, visible = true, raf = 0, t = Math.random() * 100;
    const blobs = Array.from({ length: opts.count || 5 }, (_, i) => ({
      bx: opts.anchors ? opts.anchors[i % opts.anchors.length][0] : Math.random(),
      by: opts.anchors ? opts.anchors[i % opts.anchors.length][1] : Math.random(),
      r: (opts.radius || .32) * (0.7 + Math.random() * .6),
      sx: .2 + Math.random() * .3, sy: .2 + Math.random() * .3, ph: Math.random() * 6.28,
      x: 0, y: 0, cr: null
    }));
    function resize() {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * scale)); h = Math.max(1, Math.round(r.height * scale));
      canvas.width = w; canvas.height = h;
    }
    function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    function draw() {
      const palette = getPalette().map(hexToRgb);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const m = Math.max(w, h);
      blobs.forEach((b, i) => {
        const target = palette[i % palette.length];
        b.cr = b.cr ? b.cr.map((c, k) => lerp(c, target[k], .03)) : target.slice();
        // The spheres drift on their own: two slow overlapping waves per axis, no pointer influence
        const wobbleX = Math.sin(t * b.sx + b.ph) * .14 + Math.sin(t * b.sy * .37 + b.ph * 2.1) * .07;
        const wobbleY = Math.cos(t * b.sy + b.ph * 1.3) * .12 + Math.cos(t * b.sx * .41 + b.ph * .7) * .06;
        b.x = (b.bx + wobbleX) * w;
        b.y = (b.by + wobbleY) * h;
        const radius = b.r * m * (1 + Math.sin(t * .7 + b.ph) * .08);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, radius);
        const [r, gg, bb] = b.cr.map(Math.round);
        // Soft falloff with no bright core: the centre fades out gradually instead of forming a visible point
        const a = opts.alpha || .5;
        g.addColorStop(0, `rgba(${r},${gg},${bb},${a * .62})`);
        g.addColorStop(.3, `rgba(${r},${gg},${bb},${a * .5})`);
        g.addColorStop(.6, `rgba(${r},${gg},${bb},${a * .22})`);
        g.addColorStop(.85, `rgba(${r},${gg},${bb},${a * .05})`);
        g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }
    function loop() { t += .008; draw(); raf = visible ? requestAnimationFrame(loop) : 0; }
    resize();
    addEventListener('resize', resize);
    if (reduced) { draw(); setTimeout(draw, 400); return { redraw: draw }; }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
    raf = requestAnimationFrame(loop);
    return { redraw: draw };
  }

  /* ---------- Hero ---------- */
  const hero = $('#hero');
  const modes = {
    web: { word: 'Веб', reader: 'Веб-дизайн', palette: ['#6f5cff', '#3b5bff', '#8ce9e5', '#b3a9ff', '#2a1d8f'] },
    mobile: { word: 'Мобильный', reader: 'Мобильный дизайн', palette: ['#1fbfb8', '#8ce9e5', '#6f5cff', '#2d6bff', '#0f5f6a'] },
    graphic: { word: 'Графический', reader: 'Графический дизайн', palette: ['#ff5fa2', '#ff8a5b', '#6f5cff', '#ff9bd2', '#5a1d6e'] },
    product: { word: 'Продуктовый', reader: 'Продуктовый дизайн', palette: ['#8ce9e5', '#b3a9ff', '#6f5cff', '#7be0a6', '#24306e'] }
  };
  let mode = 'web';
  createOrb($('#hero-orb'), () => modes[mode].palette, { count: 5, radius: .34, alpha: .55, anchors: [[.72, .4], [.9, .2], [.55, .75], [.95, .8], [.3, .15]] });

  const word = $('#hero-word');
  let charRects = [];
  function splitWord(text, cls) {
    word.innerHTML = [...text].map((c, i) => `<span class="ch${cls ? ' ' + cls : ''}" style="--i:${i}">${esc(c)}</span>`).join('');
    fitWord();
    requestAnimationFrame(cacheChars);
  }
  function fitWord() {
    word.style.fontSize = '';
    const avail = hero.clientWidth - parseFloat(getComputedStyle(hero).paddingLeft) * 2;
    const need = word.scrollWidth;
    if (need > avail) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * avail / need * .98) + 'px';
  }
  // Letter centres in layout coordinates (offset*, not the animated transforms), relative to the word
  function cacheChars() {
    const prev = new Map(charRects.map(c => [c.el, c.w]));
    charRects = $$('.ch', word).map(el => ({ el, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: prev.get(el) ?? 800, t: 800 }));
  }
  splitWord(word.textContent.trim());
  addEventListener('resize', () => { fitWord(); cacheChars(); });
  document.fonts?.ready.then(() => { fitWord(); cacheChars(); });

  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  /* ---------- Hero orbit: glass sphere with work previews pinned around it ---------- */
  // Smoked optical glass. Dichroic folds sit at different depths behind the moving surface reflections.
  function createGlassSphere (canvas, opts = {}) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) return null;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;
  uniform vec2 res;uniform float t;uniform float rot;uniform float tilt;
  vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
  vec3 rotX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
  vec3 filmColor(float phase) {
    vec3 color = mix(vec3(.34,.16,.86), vec3(.08,.80,.91), .5 + .5 * cos(phase));
    return mix(color, vec3(1.,.56,.69), smoothstep(.02,.94,sin(phase)));
  }

  // Each folded sheet has a translucent body, a narrow lit lip and a softer return reflection.
  vec4 glassFold(vec3 p, float phase) {
    float curl = sin(3.4*p.z + 1.7*p.y - phase);
    float arc = p.y + .33 * p.x + .43 * sin(2.8*p.x - 1.7*p.z + phase)
                + .16 * sin(4.5*p.z + 1.4*p.x - phase) + .08 * sin(7.5*p.x + 2.1*curl);
    float width = .22 + .08 * cos(3.*p.x + phase);
    float body = exp(-3.8 * abs(arc + .3*width));
    float face = smoothstep(-.48,-.12,arc) * (1. - smoothstep(.02,width,arc));
    float lip = exp(-40. * abs(arc - width));
    float echo = exp(-24. * abs(arc - width - .08));
    float fringe = .5 + .5 * cos(56.*arc + 3.*p.x + 2.*curl);
    float filament = fringe*fringe * face * (.5 + .5*curl);
    vec3 tint = filmColor(3.6*p.x + 2.9*p.z + 6.*arc + phase + .6*curl);
    vec3 color = tint * (.34 + .52*body + .26*face)
                 + mix(tint, vec3(1.,.96,.91), .65) * (.77*lip + .28*echo + .34*filament);
    return vec4(color, clamp(.70*body + .25*face + .72*lip + .21*echo, 0., .95));
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy*2.-res)/min(res.x,res.y);
    vec2 disc = uv / .8;
    float radius = length(disc);
    float pixel = 2. / (.8 * min(res.x, res.y));
    float coverage = 1. - smoothstep(1. - pixel, 1. + pixel, radius);
    if (coverage <= 0.) { gl_FragColor = vec4(0.); return; }

    vec3 normal = normalize(vec3(disc, sqrt(max(0., 1. - dot(disc, disc)))));
    vec3 incident = vec3(0., 0., -1.);
    vec3 ray = refract(incident, normal, 1. / 1.49);
    vec3 chord = -2. * dot(ray, normal) * ray;
    vec3 front = rotX(rotY(normal, rot), tilt);
    vec3 depth = rotX(rotY(chord, rot), tilt);
    float drift = sin(.31*t);
    vec4 farFold = glassFold((front + .93*depth).yzx, 1.35 + .38*drift);
    vec4 midFold = glassFold(front + .58*depth, -.45 + .42*sin(.28*t + .9));
    vec4 nearFold = glassFold((front + .19*depth).zxy, 2.1 + .32*sin(.36*t - .8));
    vec3 glass = mix(vec3(.038,.048,.13), vec3(.15,.21,.39), .5 + .5*normal.y);
    glass = mix(glass, farFold.rgb, .82*farFold.a);
    glass = mix(glass, midFold.rgb, midFold.a);
    glass = mix(glass, nearFold.rgb, .80*nearFold.a);

    vec3 reflection = rotY(reflect(incident, normal), .36*sin(.47*t));
    float arcLight = reflection.y - (.32 + .20*drift)*reflection.x - .43 - .28*sin(.54*t);
    float facing = smoothstep(-.65,.36,reflection.z);
    float softbox = exp(-9.*abs(arcLight)) * facing;
    float glint = exp(-52.*abs(arcLight - .056)) * facing;
    float sideLight = reflection.x + .66 - .17*sin(.64*t + 1.) + .26*reflection.y*reflection.y;
    float sideGlint = exp(-28.*abs(sideLight)) * smoothstep(-.55,.6,-reflection.y);
    glass += vec3(.52,.65,.78)*softbox + vec3(.77,.80,.85)*glint + vec3(.70,.51,.78)*sideGlint;

    float fresnel = pow(1. - normal.z, 2.5);
    float edgeLight = .46 + .54*abs(dot(normal.xy, vec2(-.57,.82)));
    vec3 edgeTint = mix(filmColor(4.*normal.y + 1.4*normal.x + .45*t), vec3(.92,.93,1.), .45);
    glass = mix(glass, edgeTint, fresnel*edgeLight);
    glass += edgeTint * (.32 * exp(-78.*abs(radius - .968)) * edgeLight);
    float alpha = coverage * clamp(.68 + .15*midFold.a + .14*nearFold.a + .28*softbox + .35*fresnel, 0., 1.);
    gl_FragColor = vec4(glass * alpha, alpha);
  }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'res'), uT = gl.getUniformLocation(prog, 't'), uRot = gl.getUniformLocation(prog, 'rot'), uTilt = gl.getUniformLocation(prog, 'tilt');
    function resize() { const dpr = Math.min(devicePixelRatio || 1, opts.maxDpr || 2), w = canvas.clientWidth, h = canvas.clientHeight; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); }
    resize();
    return {
      resize,
      draw(time, rot, tilt = .35) { gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform1f(uT, time); gl.uniform1f(uRot, rot); gl.uniform1f(uTilt, tilt); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    };
  };

  const orbitPointer = { x: 0, y: 0, tx: 0, ty: 0 };
  (() => {
    const orbit = $('#hero-orbit'), canvas = $('#glass-sphere');
    if (!orbit || !canvas) return;
    const works = [
      { src: 'assets/product/orbit/jet-dash.webp', project: 'Jet.ai', w: 1.25 },
      { src: 'assets/product/orbit/tal-faucet.webp', project: 'Talentum', w: .78 },
      { src: 'assets/product/orbit/bron-page.webp', project: 'Моя Бронь', w: 1.2 },
      { src: 'assets/product/orbit/jet-chat.webp', project: 'Jet.ai', w: .52 },
      { src: 'assets/product/orbit/moneetize.webp', project: 'Moneetize', w: 1.15 },
      { src: 'assets/product/orbit/tal-month.webp', project: 'Talentum', w: .76 },
      { src: 'assets/product/orbit/qp-chart.webp', project: 'QueryPal', w: 1.2 },
      { src: 'assets/product/orbit/bron-search.webp', project: 'Моя Бронь', w: 1.25 }
    ];
    // Original concept screens in the orbit.
    const ledgerBackground = 'linear-gradient(160deg, #0a1a44, #123d9e)';
    const studyExamples = [
      { src: 'assets/product/studies/roast-1.svg', w: .62 },
      { src: 'assets/product/studies/roast-0.svg', w: .6 },
      { src: 'assets/product/studies/roast-2.svg', w: .62 },
      { src: 'assets/product/studies/outing-1.svg', w: 1 },
      { src: 'assets/product/studies/folio-1.svg', w: .95, bg: ledgerBackground },
      { src: 'assets/product/studies/outing-0.svg', w: .55 },
      { src: 'assets/product/studies/piece-8.svg', w: .7, bg: ledgerBackground },
      { src: 'assets/product/studies/piece-5.svg', w: .9, bg: ledgerBackground }
    ];
    // interleave, so the unnamed screens spread evenly around the sphere
    studyExamples.forEach((wk, i) => works.splice(Math.min(works.length, 1 + i * 2), 0, wk));
    const backCards = $('#orbit-cards-back'), frontCards = $('#orbit-cards-front');
    // Golden-angle spread, squeezed toward the equator so cards stay inside the stage
    const items = works.map((wk, i) => {
      const y = (1 - (i + .5) * 2 / works.length) * .78, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
      const card = document.createElement('button');
      card.type = 'button'; card.tabIndex = -1; card.className = 'orbit-card' + (wk.project ? '' : ' is-static');
      card.innerHTML = `<img src="${wk.src}" alt="" draggable="false">`;
      if (wk.bg) card.style.background = wk.bg; // glass cards keep the colour of the screen they sat on
      if (wk.project) card.addEventListener('click', () => { const i = projects.findIndex(p => p.name === wk.project); if (i >= 0) openSheet(i, card); });
      card.addEventListener('pointerenter', () => { hoverPause = true; });
      card.addEventListener('pointerleave', () => { hoverPause = false; });
      return { ...wk, base: [Math.cos(a) * r, y, Math.sin(a) * r], card, side: null };
    });
    const sphere = createGlassSphere(canvas, { maxDpr: 1.5 });
    let W = 0, H = 0, R = 0, unit = 0, hoverPause = false;
    // The sphere sits on the right edge, half hidden: desktop - centred in the first screen and
    // almost its full height; mobile - in the stage block above the title, so text is never covered.
    let CX = 0, CY = 0, RING = 1.35, YS = .62;
    const mobileOrbit = matchMedia('(max-width: 900px)');
    function measure() {
      W = orbit.clientWidth; H = orbit.clientHeight;
      const mobile = mobileOrbit.matches;
      const view = Math.min(H, innerHeight);
      R = mobile ? H * .44 : view * .46;
      CX = W; CY = mobile ? H / 2 : view / 2;
      RING = mobile ? 1.32 : 1.38; YS = mobile ? .42 : .62;
      const size = Math.round(R * 2 / .8);
      canvas.style.width = canvas.style.height = size + 'px';
      canvas.style.left = CX + 'px'; canvas.style.top = CY + 'px';
      items.forEach(it => { it.card.style.width = Math.round(R * (mobile ? .55 : .42) * it.w) + 'px'; });
      sphere && sphere.resize();
    }
    const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; };
    const rotX = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]]; };
    const TILT = .35;
    function place(rot, tiltX) {
      const cx = CX, cy = CY;
      items.forEach(it => {
        // the same object-to-view rotation the shader uses (inverse of rotX(rotY(n, rot), TILT))
        const v = rotY(rotX(it.base, -TILT - tiltX), -rot);
        const front = v[2] >= 0;
        if (it.side !== front) {
          it.side = front;
          (front ? frontCards : backCards).append(it.card);
        }
        const k = RING, depth = (v[2] + 1) / 2;
        const px = cx + v[0] * R * k * 1.05, py = cy - v[1] * R * k * YS / .78;
        const scale = .66 + depth * .34;
        // the card turns with the sphere's surface under it: right of centre it faces right, above it
        // leans back; cards behind the sphere mirror the angle so they never show their back
        const ry = clamp(Math.atan2(v[0], Math.abs(v[2]) + .35) * 57.3 * .75, -48, 48), rx = clamp(Math.asin(clamp(v[1], -1, 1)) * 57.3 * .55, -30, 30);
        it.card.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%) perspective(700px) rotateY(${ry.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        it.card.style.opacity = (.35 + depth * .65).toFixed(3);
        it.card.style.zIndex = Math.round(depth * 100);
      });
    }
    measure();
    new ResizeObserver(() => measure()).observe(orbit);
    let rot = .4, speed = .16, last = 0, lastPy = -1, t0 = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!heroVisible || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      const target = reduced ? 0 : hoverPause ? 0 : .16;
      speed += (target - speed) * (1 - Math.exp(-dt * 3));
      orbitPointer.x += (orbitPointer.tx - orbitPointer.x) * (1 - Math.exp(-dt * 4));
      orbitPointer.y += (orbitPointer.ty - orbitPointer.y) * (1 - Math.exp(-dt * 4));
      rot += speed * dt;
      // Parallax: the sphere and its cards drift up slower than the page, so they read as a deeper layer
      const py = reduced ? 0 : Math.min(scrollY, innerHeight * 1.2) * .45;
      if (py !== lastPy) { orbit.style.transform = `translate3d(0, ${py.toFixed(1)}px, 0)`; lastPy = py; }
      const r = rot + orbitPointer.x * .6, tiltX = orbitPointer.y * .3;
      place(r, tiltX);
      sphere && sphere.draw(reduced ? 0 : (now - t0) / 1000, r, TILT + tiltX);
    }
    place(rot, 0); sphere && sphere.draw(0, rot, TILT);
    requestAnimationFrame(frame);
  })();

  // Variable weight follows the cursor; the orbit turns slightly toward it.
  if (finePointer && !reduced) {
    // One animation frame loop eases every letter toward its target weight: no per-event CSS transitions
    // restarting mid-way, so the effect follows the cursor smoothly at display refresh rate.
    let hp = null, weightFrame = 0, lastWeight = 0;
    function weightTick(now) {
      weightFrame = 0;
      const dt = lastWeight ? Math.min(64, now - lastWeight) : 16; lastWeight = now;
      const blend = 1 - Math.exp(-dt / 70);
      const wr = word.getBoundingClientRect();
      let moving = false;
      charRects.forEach(c => {
        const k = hp ? clamp(1 - Math.hypot(hp.x - (wr.left + c.x), hp.y - (wr.top + c.y)) / 360) : 0;
        c.t = 800 - k * 600;
        c.w += (c.t - c.w) * blend;
        if (Math.abs(c.t - c.w) < .5) c.w = c.t; else moving = true;
        c.el.style.setProperty('--w', c.w.toFixed(1));
      });
      if (moving || hp) weightFrame = requestAnimationFrame(weightTick); else lastWeight = 0;
    }
    const wakeWeight = () => { if (!weightFrame) weightFrame = requestAnimationFrame(weightTick); };
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      orbitPointer.tx = nx; orbitPointer.ty = ny;
      hp = { x: e.clientX, y: e.clientY }; wakeWeight();
    });
    hero.addEventListener('pointerleave', () => {
      orbitPointer.tx = 0; orbitPointer.ty = 0;
      hp = null; wakeWeight();
    });
  }

  /* ---------- Custom scrollbars (page and project cards) ---------- */
  // Thin glass track with a white thumb; fades in on scroll and hides 700ms after scrolling stops.
  function attachScrollbar(scroller, host, extraClass = '') {
    const isPage = scroller === window, doc = document.documentElement;
    const bar = document.createElement('div'); bar.className = 'page-scroll' + (extraClass ? ' ' + extraClass : ''); bar.setAttribute('aria-hidden', 'true');
    const thumb = document.createElement('div'); thumb.className = 'page-scroll-thumb'; bar.append(thumb); host.append(bar);
    const pos = () => isPage ? scrollY : scroller.scrollTop;
    const total = () => isPage ? doc.scrollHeight : scroller.scrollHeight;
    const view = () => isPage ? innerHeight : scroller.clientHeight;
    const go = (top, behavior) => (isPage ? window : scroller).scrollTo({ top, behavior });
    let hideTimer = 0, dragging = false, hovering = false, frameQueued = 0, thumbH = 0;
    function update() {
      frameQueued = 0;
      const track = bar.clientHeight, t = total(), v = view();
      if (t <= v + 1) { bar.style.display = 'none'; return; }
      bar.style.display = '';
      thumbH = Math.max(36, track * v / t);
      const p = Math.min(1, Math.max(0, pos() / (t - v)));
      thumb.style.height = thumbH + 'px';
      thumb.style.transform = `translate3d(0, ${((track - thumbH) * p).toFixed(1)}px, 0)`;
    }
    const queue = () => { if (!frameQueued) frameQueued = requestAnimationFrame(update); };
    function show() {
      bar.classList.add('is-visible'); clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (!dragging && !hovering) bar.classList.remove('is-visible'); }, 700);
    }
    (isPage ? window : scroller).addEventListener('scroll', () => { queue(); show(); }, { passive: true });
    addEventListener('resize', queue);
    const ro = new ResizeObserver(queue); ro.observe(isPage ? document.body : scroller);
    if (!isPage && scroller.firstElementChild) [...scroller.children].forEach(c => ro.observe(c));
    bar.addEventListener('pointerenter', () => { hovering = true; queue(); bar.classList.add('is-visible'); clearTimeout(hideTimer); });
    bar.addEventListener('pointerleave', () => { hovering = false; show(); });
    let startY = 0, startScroll = 0;
    bar.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); dragging = true; bar.classList.add('is-dragging', 'is-visible'); bar.setPointerCapture(e.pointerId);
      const tr = thumb.getBoundingClientRect(), r = bar.getBoundingClientRect();
      if (e.clientY < tr.top || e.clientY > tr.bottom) go((e.clientY - r.top - thumbH / 2) / (r.height - thumbH) * (total() - view()), 'smooth');
      startY = e.clientY; startScroll = pos();
    });
    bar.addEventListener('pointermove', e => {
      if (!dragging) return;
      go(startScroll + (e.clientY - startY) * (total() - view()) / (bar.clientHeight - thumbH), 'instant');
    });
    const end = () => { if (!dragging) return; dragging = false; bar.classList.remove('is-dragging'); show(); };
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    update();
    return { update: queue, reset() { clearTimeout(hideTimer); bar.classList.remove('is-visible'); queue(); } };
  }
  attachScrollbar(window, document.body);

  /* ---------- Split titles ---------- */
  $$('[data-split-title]').forEach(h => {
    let i = 0;
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wln">${[...w].map(c => `<span class="wch" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' ');
    h.setAttribute('aria-label', h.textContent);
  });
  const titleIO = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); titleIO.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-split-title]').forEach(h => titleIO.observe(h));
  $$('main h2:not([data-split-title]):not(.sr-only)').forEach(h => { h.setAttribute('data-blur-title', ''); titleIO.observe(h); });

  /* ---------- Marquee ---------- */
  const track = $('#marquee-track');
  track.innerHTML += track.innerHTML;
  let mqX = 0, mqDir = -1, lastScroll = scrollY, velocity = 0;

  /* ---------- Projects ---------- */
  const projects = (window.PRODUCT_PROJECTS || []).filter(p => !p.hidden);
  const list = $('#project-list');
  const isPhoneFirst = p => p.tags.includes('Мобильный') && !p.tags.includes('Веб');
  function coverHTML(p) {
    const style = `--c1:${p.colors[0]};--c2:${p.colors[1]}`;
    if (p.cover) return `<div class="cover" style="${style}"><img class="cover-image" src="${esc(p.cover)}" alt=""></div>`;
    const mark = p.logo ? `<img src="${esc(p.logo)}" alt="">` : esc(p.name);
    if (p.coverMode === 'logo') { const lg = p.coverLogo || p.logo; return `<div class="cover is-logo" style="${style}${p.coverBg ? `;background:${p.coverBg}` : ''}"><span class="cover-logo">${lg ? `<img src="${esc(lg)}" alt="">` : esc(p.name)}</span></div>`; }
    return `<div class="cover" style="${style}"><span class="cover-mark">${mark}</span><div class="cover-device ${isPhoneFirst(p) ? 'is-phone' : 'is-web'}"><i></i><i></i><i></i><i></i></div></div>`;
  }
  // Gallery: the covers stand in a 3D row that runs off to the upper right, each with the project
  // logo above it. Dragging moves the row; on release it keeps going, slows down and settles on the
  // nearest card. While the row moves the cards ride a wave - the front ones dip, the far ones lift.
  // With enough cards the row loops.
  const logoHTML = p => p.logo
    ? `<img class="project-logo" src="${esc(p.logo)}" alt="" draggable="false"${p.logoScale ? ` data-scale="${p.logoScale}"` : ''}${p.logoTone === 'keep' ? ' data-tone="keep"' : ''}>`
    : `<span class="gallery-wordmark">${esc(p.name)}</span>`;
  list.innerHTML = projects.map((p, i) => `
    <li class="gallery-card" data-index="${i}">
      <button type="button" class="gallery-open" aria-haspopup="dialog" aria-label="${esc(p.name)}: открыть проект">
        <span class="gallery-label" aria-hidden="true">${logoHTML(p)}</span>
        <span class="gallery-plane">${coverHTML(p)}</span>
      </button>
    </li>`).join('');
  const rows = $$('.gallery-card', list);
  const stage = $('.gallery-stage'), galleryCount = $('#gallery-count'), galleryCaption = $('#gallery-caption');
  const alpha = rows.map(() => 0), lift = rows.map(() => 0);
  const shown = rows.map((_, i) => i);
  let shownIndex = -1;
  // pos: which card of the shown set is in front, as a float; vel: cards per frame
  const g = { pos: 0, prev: 0, vel: 0, target: null, drag: null };
  const mod = (a, n) => ((a % n) + n) % n;
  const loops = () => shown.length >= 6;
  // place of card k relative to the front; a looping row keeps two cards on the far left, faded out
  const offsetOf = k => loops() ? mod(k - g.pos + 2, shown.length) - 2 : k - g.pos;
  const frontAt = () => loops() ? mod(Math.round(g.pos), shown.length) : clamp(Math.round(g.pos), 0, shown.length - 1);
  const dragUnit = () => rows[0].offsetWidth * .95;
  let swallowClick = false;
  stage.addEventListener('pointerdown', e => {
    if (e.button) return;
    g.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, at: performance.now(), moved: false };
    g.target = null; g.vel = 0;
  });
  addEventListener('pointermove', e => {
    const d = g.drag; if (!d || e.pointerId !== d.id) return;
    if (!d.moved) {
      const mx = Math.abs(e.clientX - d.x), my = Math.abs(e.clientY - d.y);
      if (mx < 8 && my < 8) return;
      if (my >= mx) { g.drag = null; return; } // a vertical move scrolls the page, the row stays put
      d.moved = true; d.last = e.clientX; stage.classList.add('is-dragging');
    }
    g.pos -= (e.clientX - d.last) / dragUnit(); d.last = e.clientX; d.at = performance.now();
  }, { passive: true });
  const endDrag = e => {
    const d = g.drag; if (!d || e.pointerId !== d.id) return;
    g.drag = null; stage.classList.remove('is-dragging');
    if (!d.moved) return;
    if (performance.now() - d.at > 90) g.vel = 0; // held still before letting go: no throw
    swallowClick = true; setTimeout(() => { swallowClick = false; }, 0);
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  stage.addEventListener('click', e => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; } }, true);
  stage.addEventListener('dragstart', e => e.preventDefault());
  // trackpads: a sideways swipe moves the row, vertical scrolling stays with the page
  stage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); g.target = null; g.pos += e.deltaX / dragUnit(); g.vel = e.deltaX / dragUnit() * .5;
  }, { passive: false });
  const goTo = k => { g.target = g.pos + offsetOf(k); g.vel = 0; };
  stage.addEventListener('keydown', e => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!dir) return;
    e.preventDefault(); g.target = Math.round(g.target ?? g.pos) + dir; g.vel = 0;
    if (!loops()) g.target = clamp(g.target, 0, shown.length - 1);
  });
  function showInfo(k) {
    if (k === shownIndex) return; shownIndex = k;
    const p = projects[shown[k]]; if (!p) return;
    galleryCount.textContent = `${String(k + 1).padStart(2, '0')} / ${String(shown.length).padStart(2, '0')}`;
    galleryCaption.textContent = p.caption || p.kind || '';
  }
  // First visit: the row comes in from the right, fast, and slows down onto the first card (Jet.ai)
  const galleryIntro = { on: false, done: reduced, t0: 0, from: -7, dur: 1700 };
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || galleryIntro.done) return;
    galleryIntro.done = galleryIntro.on = true; galleryIntro.t0 = performance.now();
    g.pos = g.prev = galleryIntro.from; g.vel = 0; g.target = null;
  }, { threshold: .35 }).observe(stage);
  function updateGallery() {
    if (reduced) return;
    const r = stage.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (galleryIntro.on) {
      const p = clamp((performance.now() - galleryIntro.t0) / galleryIntro.dur);
      if (g.drag || p >= 1) { galleryIntro.on = false; if (!g.drag) g.pos = 0; }
      else g.pos = galleryIntro.from * Math.pow(1 - p, 5); // ease-out quint: quick start, long slow finish
    } else if (!g.drag) {
      if (g.target !== null) {
        g.pos = lerp(g.pos, g.target, .1);
        if (Math.abs(g.target - g.pos) < .002) { g.pos = g.target; g.target = null; }
      } else if (Math.abs(g.vel) > .0015) { g.pos += g.vel; g.vel *= .965; }
      else { g.vel = 0; const r = Math.round(g.pos); g.pos = Math.abs(r - g.pos) < .0005 ? r : lerp(g.pos, r, .08); }
      // a row that does not loop springs back from its ends
      if (!loops()) { const end = shown.length - 1; if (g.pos < 0 || g.pos > end) { g.pos = lerp(g.pos, clamp(g.pos, 0, end), .2); g.vel *= .5; } }
    }
    const v = g.pos - g.prev; g.prev = g.pos;
    if (g.drag) g.vel = lerp(g.vel, v, .4);
    const w = rows[0].offsetWidth, h = rows[0].offsetHeight;
    // softer turn than the reference (32° instead of 50°), so the spacing opens up to match
    const sx = w * 1.08, sy = -w * .2, sz = -w * .9, amp = w * 3;
    rows.forEach((row, i) => {
      const o = offsetOf(i), a = clamp((o + 1) / .7) * clamp((6.5 - o) / 1.5);
      alpha[i] = Math.abs(a - alpha[i]) < .01 ? a : lerp(alpha[i], a, .14);
      // the harder the throw, the further the cards ride up or down (capped so a card never leaves the stage)
      const l = clamp(-amp * v * Math.sin(o * 1.1 - 1.2), -h * .45, h * .45);
      lift[i] = Math.abs(l - lift[i]) < .05 ? l : lerp(lift[i], l, .12);
      const tf = `translate3d(${(o * sx - w / 2).toFixed(1)}px, ${(o * sy - h / 2 + lift[i]).toFixed(1)}px, ${(o * sz).toFixed(1)}px) rotateY(-32deg)`;
      if (row.style.transform !== tf) row.style.transform = tf; // a row at rest is left alone
      row.style.opacity = alpha[i].toFixed(3);
      row.style.zIndex = String(100 - Math.round(o * 10));
      row.classList.toggle('is-front', Math.abs(o) < .5);
    });
    showInfo(frontAt());
  }

  rows.forEach(row => {
    const btn = row.querySelector('.gallery-open');
    btn.addEventListener('click', () => openSheet(+row.dataset.index, btn));
    // keyboard: a focused card comes to the front
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) { const k = shown.indexOf(+row.dataset.index); if (k > -1) goTo(k); } });
  });

  // Drag hint, once per visit: the first time the gallery comes into view a cursor (the one from
  // the B2B hero) grabs the front card, pulls the row left and right and lets go. It really drives
  // the row, so the wave shows too. Any real press on the gallery stops it.
  (() => {
    if (reduced) return;
    const cursor = document.createElement('div');
    cursor.className = 'gallery-hint-cursor'; cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg class="demo-arrow" viewBox="0 0 30 34"><path d="M4 2v25l6.2-6.4 4.8 10.2 4.1-2.1-4.9-9.9H24Z"/></svg><svg class="demo-hand" viewBox="0 0 30 34"><path d="m9 26-4-6-2-3q-1-2 1-3 1-1 3 1l1 1v-6q0-2 2-2t2 2V8q0-2 2-2t2 2v1q0-2 2-2t2 2v2q0-2 2-2t2 2v8q0 4-3 7v4H10v-4Z"/><path d="M12 11v5m4-5v5m4-3v4M10 26h11"/></svg>';
    stage.append(cursor);
    // quintic easing: no speed or acceleration at either end of a move
    const ease = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
    const arc = (a, b, p, bend) => { const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, bow = 4 * p * (1 - p) * bend; return { x: a.x + dx * p - dy / len * bow, y: a.y + dy * p + dx / len * bow }; };
    const point = (x, y, hand) => { cursor.style.transform = `translate3d(${x - (hand ? 13 : 3.5)}px, ${y - (hand ? 16 : 1.8)}px, 0)`; };
    let done = false, timer = 0, frame = 0, t0 = 0, grab = null, base = 0, last = null;
    const drag = { id: 'hint', moved: true };
    function stop() {
      cancelAnimationFrame(frame); frame = 0; done = true;
      if (g.drag === drag) { g.drag = null; g.vel = 0; }
      cursor.classList.remove('is-visible', 'is-grabbing');
    }
    // pull offsets in px over the hold: left, a little past the start to the right, back home
    const pull = t => t < 1000 ? -170 * ease(t / 1000) : t < 1900 ? lerp(-170, 70, ease((t - 1000) / 900)) : lerp(70, 0, ease((t - 1900) / 600));
    function tick(now) {
      frame = 0; const t = now - t0;
      if (t < 900) { const q = arc({ x: grab.x - 190, y: grab.y + 150 }, grab, ease(t / 900), -40); point(q.x, q.y); last = q; }
      else if (t < 1100) point(grab.x, grab.y);
      else if (t < 3600) {
        if (g.drag !== drag) { if (g.drag) return stop(); g.drag = drag; g.target = null; g.vel = 0; base = g.pos; cursor.classList.add('is-grabbing'); }
        const dx = pull(t - 1100); g.pos = base - dx / dragUnit(); last = { x: grab.x + dx, y: grab.y + Math.sin((t - 1100) / 2500 * Math.PI) * 14 }; point(last.x, last.y, true);
      } else if (t < 4400) {
        if (g.drag === drag) { g.drag = null; g.vel = 0; cursor.classList.remove('is-grabbing'); }
        const q = arc(last, { x: last.x + 90, y: last.y + 46 }, ease((t - 3600) / 800), -22); point(q.x, q.y);
        if (t > 4100) cursor.classList.remove('is-visible');
      } else return stop();
      frame = requestAnimationFrame(tick);
    }
    function start() {
      timer = 0; if (done) return;
      if (galleryIntro.on) { timer = setTimeout(start, 300); return; } // let the row arrive first
      const plane = $('.gallery-card.is-front .gallery-plane'); if (!plane) return;
      const r = plane.getBoundingClientRect(), bounds = stage.getBoundingClientRect();
      grab = { x: r.left - bounds.left + r.width * .55, y: r.top - bounds.top + r.height * .45 };
      t0 = performance.now(); point(grab.x - 190, grab.y + 150); cursor.classList.add('is-visible');
      frame = requestAnimationFrame(tick);
    }
    stage.addEventListener('pointerdown', () => { if (!done) { clearTimeout(timer); stop(); } }, true);
    new IntersectionObserver(([e]) => {
      if (done) return;
      if (e.isIntersecting) { if (!timer && !frame) timer = setTimeout(start, 500); }
      else { clearTimeout(timer); timer = 0; if (frame) { stop(); done = false; } }
    }, { threshold: .6 }).observe(stage);
  })();
  // Logos get the same visual weight: equal area, so a wide wordmark is lower and a compact one taller.
  const sizeLogo = img => { const a = (img.naturalWidth || 1) / (img.naturalHeight || 1), k = +img.dataset.scale || 1; img.style.setProperty('--logo-h', (k * Math.min(.86, Math.max(.4, .62 * Math.sqrt(3.5 / a)))).toFixed(3) + 'em'); };
  $$('.project-logo', list).forEach(img => { if (img.complete) sizeLogo(img); else img.addEventListener('load', () => sizeLogo(img), { once: true }); });
  // Sheet
  const sheet = $('#project-sheet');
  let sheetIndex = 0, sheetTrigger = null;
  function fillSheet(i) {
    const p = projects[i]; sheetIndex = i;
    sheet.classList.toggle('no-cover', p.coverMode === 'none');
    $('#sheet-cover').innerHTML = p.coverMode === 'none' ? '' : coverHTML(p);
    $('#sheet-kind').textContent = p.kind;
    const title = $('#sheet-title');
    if (p.logo) {
      title.innerHTML = `<img class="sheet-logo" src="${esc(p.logo)}" alt="${esc(p.name)}"${p.logoScale ? ` data-scale="${p.logoScale}"` : ''}>`;
      const img = title.firstElementChild; if (img.complete) sizeLogo(img); else img.addEventListener('load', () => sizeLogo(img), { once: true });
    } else title.innerHTML = `<span class="sheet-title-text">${esc(p.name)}</span>`;
    if (p.status || p.unreleased) title.insertAdjacentHTML('beforeend', `<span class="sheet-badge">${esc(p.status || 'Ещё не вышел')}</span>`);
    const badge = title.querySelector('.sheet-badge'), logoImg = title.querySelector('.sheet-logo');
    if (badge && logoImg && p.logoAlign) {
      const align = () => { badge.style.transform = `translateY(${((p.logoAlign - .5) * logoImg.getBoundingClientRect().height).toFixed(1)}px)`; };
      if (logoImg.complete) requestAnimationFrame(align); else logoImg.addEventListener('load', () => requestAnimationFrame(align), { once: true });
    }
    $('#sheet-summary').textContent = p.summary || 'Подробный разбор кейса скоро появится здесь. Спросите о проекте в Telegram - расскажу, что и как делал.';
    $('#sheet-role').textContent = p.role || 'UX/UI-дизайнер';
    $('#sheet-year').textContent = p.year || '';
    $('#sheet-tags').textContent = p.tags.join(', ');
    $('#sheet-details').innerHTML = [['Задача', p.task], ['Мой вклад', p.contribution], [p.decisionLabel || 'Существенное решение', p.decision]]
      .filter(([, text]) => text && text.length).map(([label, text]) => `<section class="sheet-detail"><h3>${esc(label)}</h3>${Array.isArray(text) ? `<ul>${text.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${esc(text)}</p>`}</section>`).join('')
      + (p.materials ? `<p class="sheet-materials"><span>Материалы:</span> ${esc(p.materials)}</p>` : '');
    const link = $('#sheet-link');
    link.hidden = !p.url; if (p.url) { link.href = p.url; link.setAttribute('aria-label', `Открыть кейс ${p.name} в новой вкладке`); }
    const site = $('#sheet-site');
    site.hidden = !p.site; if (p.site) { site.href = p.site; site.textContent = `${p.siteLabel || 'Сайт'} ↗`; site.setAttribute('aria-label', `${p.siteLabel || 'Сайт ' + p.name} в новой вкладке`); }
    const note = $('#sheet-link-note'); note.hidden = !p.linkNote; note.textContent = p.linkNote || '';
    sheet.querySelector('.sheet-body').scrollTop = 0; $('#sheet-card').scrollTop = 0; requestAnimationFrame(syncMore);
    if (typeof sheetBars !== 'undefined') sheetBars.forEach(b => b.reset());
    fitCover();
  }
  // Image covers are shown whole: the cover column takes the image's own aspect at the sheet's height
  const wideSheet = matchMedia('(min-width: 901px)');
  const coverAspect = new Map();
  projects.forEach(p => { if (!p.cover) return; const im = new Image(); im.onload = () => coverAspect.set(p.cover, im.naturalWidth / im.naturalHeight); im.src = p.cover; });
  function fitCover() {
    const img = sheet.querySelector('#sheet-cover img.cover-image');
    sheet.classList.toggle('has-image', !!img && wideSheet.matches);
    if (!img || !wideSheet.matches) { sheet.style.removeProperty('--cover-w'); sheet.style.removeProperty('--cover-min-h'); return; }
    // Aspect comes from the preloaded covers, so the layout is final before the card is shown
    const known = coverAspect.get(img.getAttribute('src'));
    if (!known && !img.naturalWidth) { img.addEventListener('load', fitCover, { once: true }); return; }
    const ar = known || img.naturalWidth / img.naturalHeight, W = sheet.clientWidth, card = $('#sheet-card');
    // The card height is fixed on desktop; the image column takes the width that shows the whole image.
    const h = card.offsetHeight; // layout size, unaffected by the open/slide transforms
    sheet.style.setProperty('--cover-w', Math.round(Math.min(h * ar, W * .64)) + 'px');
  }
  window.addEventListener('resize', () => { if (sheet.open) fitCover(); });
  // Phones: the first opened card nudges left and back, a hint that cards can be swiped
  let swipeHinted = false;
  // Phones: a bobbing arrow shows there is more below; it fades out once the card is scrolled
  const moreHint = $('#sheet-more'), sheetCard = $('#sheet-card');
  function syncMore() { moreHint.classList.toggle('is-hidden', sheetCard.scrollTop > 8 || sheetCard.scrollHeight <= sheetCard.clientHeight + 8); }
  sheetCard.addEventListener('scroll', syncMore, { passive: true });
  moreHint.addEventListener('click', () => sheetCard.scrollBy({ top: sheetCard.clientHeight * .7, behavior: 'smooth' }));
  // Opening from a gallery card: a copy of the cover starts exactly where the card stands in the 3D row
  // (same perspective, same transform), straightens and grows into the popup's cover while the rest
  // of the popup fades in. The copy lives inside the dialog, since an open dialog covers everything else.
  // The copy changes its real width and height (not a scale), so the cover inside re-crops the way the
  // popup's own cover does and is pixel for pixel the same picture when it lands; the shadow fades on the way.
  const FLY_MS = 760;
  function flyFromCard(plane) {
    const li = plane.closest('.gallery-card'), stageEl = li.closest('.gallery-stage'), track = li.parentElement;
    const cover = $('#sheet-cover'), to = cover.getBoundingClientRect();
    if (!to.width || !to.height) return;
    const tp = track.getBoundingClientRect(), sr = stageEl.getBoundingClientRect();
    const w = li.offsetWidth, ox = w / 2, oy = li.offsetHeight / 2, top = plane.offsetTop, ph = plane.offsetHeight;
    const layer = document.createElement('div'); layer.className = 'sheet-fly';
    layer.style.perspectiveOrigin = `${sr.left + sr.width / 2}px ${sr.top + sr.height / 2}px`;
    const fly = document.createElement('div'); fly.className = 'sheet-fly-card'; fly.innerHTML = cover.innerHTML;
    layer.append(fly); sheet.append(layer);
    const wideCover = to.left < innerWidth / 2 && to.height > to.width * .8;
    const from = `translate(${tp.left + ox}px, ${tp.top + oy}px) ${li.style.transform} translate(${-ox}px, ${top - oy}px)`;
    // Desktop: the preview first lands alone in the middle of the popup; then the text block slides out
    // from under it to the right while the preview moves left into its usual place.
    const staged = wideCover && wideSheet.matches;
    const cr = card.getBoundingClientRect(), shift = staged ? (cr.width - to.width) / 2 : 0, clipR = staged ? cr.right - to.right : 0;
    const end = `translate(${to.left + shift}px, ${to.top}px)`;
    if (staged) { sheet.classList.add('is-staging'); mover.style.transform = `translateX(${shift}px)`; card.style.clipPath = `inset(0 ${clipR}px 0 0 round 26px)`; }
    sheet.classList.add('is-flying'); plane.style.visibility = 'hidden';
    const anim = fly.animate([
      { transform: from, width: w + 'px', height: ph + 'px', borderRadius: '14px', boxShadow: '0 40px 90px rgba(0, 0, 0, .55)' },
      { transform: end, width: to.width + 'px', height: to.height + 'px', borderRadius: staged ? '26px' : wideCover ? '26px 0 0 26px' : '26px 26px 0 0', boxShadow: '0 0 0 rgba(0, 0, 0, 0)' }
    ], { duration: FLY_MS, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' });
    // the popup's cover takes over first, then the copy goes, so no frame shows neither
    const land = () => {
      sheet.classList.remove('is-flying');
      requestAnimationFrame(() => {
        layer.remove(); plane.style.visibility = '';
        // the gallery card behind the popup comes back gently while the text block unfolds
        if (staged && !reduced) plane.animate([{ opacity: 0 }, { opacity: 1 }], { duration: UNFOLD_MS, easing: 'ease' });
      });
      if (staged && sheet.open) unfold(shift, clipR);
    };
    anim.finished.then(land, land);
  }
  const UNFOLD_MS = 780;
  function unfold(shift, clipR) {
    const ease = 'cubic-bezier(.65, 0, .25, 1)', o = { duration: UNFOLD_MS, easing: ease };
    const body = sheet.querySelector('.sheet-body'), close = $('#sheet-close'), nav = sheet.querySelector('.sheet-nav');
    const anims = [
      mover.animate([{ transform: `translateX(${shift}px)` }, { transform: 'translateX(0)' }], o),
      card.animate([{ clipPath: `inset(0 ${clipR}px 0 0 round 26px)` }, { clipPath: 'inset(0 0px 0 0 round 26px)' }], o),
      body.animate([{ transform: 'translateX(-70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: UNFOLD_MS, easing: 'cubic-bezier(.22, 1, .36, 1)', delay: 80, fill: 'backwards' }),
      ...[close, nav].filter(Boolean).map(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease', delay: UNFOLD_MS - 220, fill: 'backwards' }))
    ];
    // the animations hold the starting state, so the inline staging styles can go now
    mover.style.transform = ''; card.style.clipPath = ''; sheet.classList.remove('is-staging');
    sheet.addEventListener('close', () => anims.forEach(a => a.cancel()), { once: true });
  }
  async function openSheet(i, trigger) {
    sheetTrigger = trigger; fillSheet(i);
    const plane = !reduced && trigger?.closest?.('.gallery-card')?.querySelector('.gallery-plane');
    sheet.classList.toggle('from-card', !!plane);
    // the cover must be decoded and at its final size before the flight measures where to land
    const coverImg = plane && sheet.querySelector('#sheet-cover img');
    if (coverImg && !coverImg.complete) await Promise.race([coverImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 160))]);
    sheet.showModal(); fitCover(); raiseCursor();
    if (plane && sheet.querySelector('#sheet-cover img, #sheet-cover .cover')) flyFromCard(plane);
    if (!swipeHinted && !reduced && matchMedia('(max-width: 900px)').matches) {
      swipeHinted = true;
      // after the flight has landed, so the two moves never overlap
      setTimeout(() => {
        if (!sheet.open || sliding) return;
        $('#sheet-frame').animate([
          { transform: 'translateX(0)', easing: 'cubic-bezier(.33,0,.2,1)' },
          { transform: 'translateX(-64px)', offset: .4, easing: 'cubic-bezier(.45,0,.25,1)' },
          { transform: 'translateX(0)' }
        ], { duration: 1150 });
      }, plane ? FLY_MS + 250 : 700);
    }
  }
  // Closing fades the popup and its backdrop out before the dialog actually closes
  let closing = false;
  function closeSheet() {
    if (!sheet.open || closing) return;
    if (reduced) { sheet.close(); return; }
    closing = true; sheet.classList.add('is-closing');
    setTimeout(() => { sheet.close(); sheet.classList.remove('is-closing'); closing = false; }, 340);
  }
  sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
  $('#sheet-close').addEventListener('click', closeSheet);
  // Prev / next: the card slides out and the next project slides in from the other side
  const card = $('#sheet-card'), mover = $('#sheet-frame');
  let sliding = false, queued = 0;
  function go(dir, fromX = 0) {
    const next = (sheetIndex + dir + projects.length) % projects.length;
    if (reduced) { fillSheet(next); return; }
    if (sliding) { queued = dir; return; } sliding = true;
    const W = card.getBoundingClientRect().width || innerWidth;
    // The card stays opaque: it slides fully off screen and the next one slides in from the other side
    const away = (innerWidth + W) / 2 + 24;
    const out = mover.animate([{ transform: `translateX(${fromX}px)` }, { transform: `translateX(${-dir * away}px)` }], { duration: 300, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    out.finished.then(() => {
      fillSheet(next); mover.style.transform = '';
      const inn = mover.animate([{ transform: `translateX(${dir * away}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' });
      out.cancel();
      const done = () => { sliding = false; if (queued) { const d = queued; queued = 0; go(d); } };
      inn.finished.then(done, done);
    });
  }
  $('#sheet-prev').addEventListener('click', () => go(-1));
  $('#sheet-next').addEventListener('click', () => go(1));
  sheet.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  // Swipe on touch screens: the card follows the finger, a long enough swipe switches the project
  let sx = 0, sy = 0, dx = 0, swiping = null;
  card.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || sliding) return; sx = e.clientX; sy = e.clientY; dx = 0; swiping = null; });
  card.addEventListener('pointermove', e => {
    if (e.pointerType !== 'touch' || sliding || swiping === false) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (swiping === null) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; swiping = Math.abs(mx) > Math.abs(my); if (!swiping) return; try { card.setPointerCapture(e.pointerId); } catch (_) {} }
    dx = mx; const W = card.getBoundingClientRect().width;
    mover.style.transform = `translateX(${dx}px)`;
  });
  const endSwipe = () => {
    if (!swiping) { swiping = null; return; }
    swiping = null; const W = card.getBoundingClientRect().width;
    mover.style.opacity = '';
    if (Math.abs(dx) > W * .18) { go(dx < 0 ? 1 : -1, dx); return; }
    const back = mover.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
    mover.style.transform = ''; back.onfinish = () => {};
  };
  card.addEventListener('pointerup', endSwipe); card.addEventListener('pointercancel', endSwipe);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('close', () => sheetTrigger?.focus({ preventScroll: true }));
  const sheetBars = [attachScrollbar(sheet.querySelector('.sheet-body'), $('#sheet-frame'), 'sheet-scroll'), attachScrollbar($('#sheet-card'), $('#sheet-frame'), 'sheet-scroll')];

  /* ---------- Approach in action: three demos in the normal flow ---------- */
  const ptrack = $('#problems-track');
  const problemCards = $$('.problem', ptrack);
  function updateProblems() {}

  // Component swirl: vector pieces of NDA interfaces leave a ring around the copy along an opening
  // spiral, growing, speeding up and blurring on the way out, then fade past the edge and start again.
  (() => {
    const box = $('#swirl'); if (!box) return;
    // [file, width in the layout (px at 1:1), card without its own fill gets one]
    const parts = [
      ['assets/product/nda/svg/a-options.svg', 370], ['assets/product/nda/svg/o-wallet.svg', 343], ['assets/product/nda/svg/a-qr.svg', 370],
      ['assets/product/nda/svg/v-event.svg', 370], ['assets/product/nda/svg/o-tvl.svg', 299], ['assets/product/nda/svg/a-progress.svg', 370],
      ['assets/product/nda/svg/v-points.svg', 402], ['assets/product/nda/svg/v-photos.webp', 398, 'photo'], ['assets/product/nda/svg/a-price.svg', 352],
      ['assets/product/nda/svg/v-seat.svg', 201], ['assets/product/nda/svg/o-kpi.svg', 343], ['assets/product/nda/svg/a-recipe.svg', 370, 'cream'],
      ['assets/product/nda/svg/v-profile.svg', 386, 'white'], ['assets/product/nda/svg/o-backing.svg', 420], ['assets/product/nda/svg/v-people.svg', 180]
    ];
    const cards = parts.map(([src, w, fill], i) => {
      const el = document.createElement('img');
      el.className = 'swirl-card' + (fill ? ' is-' + fill : ''); el.src = src; el.alt = ''; el.draggable = false; el.style.setProperty('--nw', w);
      // three arms, 120° apart; the cards of an arm are spread evenly along it
      const arm = i % 3, per = Math.ceil(parts.length / 3);
      box.append(el); return { el, arm, phase: (Math.floor(i / 3) + arm / 3) / per };
    });
    const article = box.closest('.problem');
    const PERIOD = 44, TURNS = .85; // seconds for one card to travel the whole spiral; turns it makes
    let t = 0, last = 0, visible = false, raf = 0, W = 0, H = 0;
    // cards start on a ring that clears the copy in the middle, so the text never covers them
    const copy = article.querySelector('.swirl-copy');
    let rIn = 0;
    const size = () => { W = box.clientWidth; H = box.clientHeight; const cw = copy.offsetWidth, ch = copy.offsetHeight; rIn = Math.max((cw / 2 + 140) / 1.12, (ch / 2 + 110) / .74); };
    size(); addEventListener('resize', size);
    function draw() {
      const R = Math.hypot(W, H) / 2, n = cards.length;
      cards.forEach(c => {
        const u = (c.phase + t / PERIOD) % 1;
        // opening spiral: slow and tight near the centre, wide and fast near the edge
        const ease = u * u * (1.4 - .4 * u), r = rIn + (R * 1.05 - rIn) * ease, a = -Math.PI / 2 + c.arm * Math.PI * 2 / 3 + u * TURNS * Math.PI * 2;
        const x = Math.cos(a) * r * 1.12, y = Math.sin(a) * r * .74;
        const s = .62 + .6 * ease, fade = clamp(u / .1) * clamp((1 - u) / .12);
        const blur = (1 - clamp(u / .12)) * 6 + clamp((u - .8) / .2) * 5;
        c.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${(Math.cos(a) * 12).toFixed(2)}deg) scale(${s.toFixed(3)})`;
        c.el.style.opacity = fade.toFixed(3);
        c.el.style.filter = (blur > .2 ? `blur(${blur.toFixed(1)}px) ` : '') + 'drop-shadow(0 16px 26px rgba(0, 0, 0, .45))';
        c.el.style.zIndex = String(Math.round(u * n));
      });
    }
    function frame(now) {
      raf = 0; if (!visible) return;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      t += dt; draw();
      raf = requestAnimationFrame(frame);
    }
    if (reduced) { t = PERIOD * .35; draw(); return; }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = 0; size(); raf = requestAnimationFrame(frame); } }).observe(box);
    draw();
  })();
  const nearIO = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-near'); }), { threshold: .35 });
  problemCards.forEach(c => nearIO.observe(c));

  // Reveal whole messages to readers while animating their existing words visually.
  const chat = $('[data-demo="agent"]');
  if (chat) {
    const transcript = $('.agent-scroll', chat);
    const messages = $$('.agent-message', chat);
    const thinking = $('.agent-thinking', chat);
    const control = $('[data-chat-control]', chat);
    const composer = $('.agent-composer', chat);
    const draft = $('.agent-draft', composer);
    control.hidden = false;

    if (reduced) {
      control.textContent = 'К началу';
      control.addEventListener('click', () => { transcript.scrollTop = 0; });
    } else {
      const cues = [];
      for (const message of messages) {
        const text = $('p', message);
        const words = text.textContent.trim().split(/\s+/);
        text.replaceChildren();
        words.forEach((word, index) => {
          const span = document.createElement('span');
          span.className = 'agent-word';
          span.style.setProperty('--word-delay', index * 36 + 'ms');
          span.textContent = word;
          if (index) text.append(' ');
          text.append(span);
        });

        if (message.classList.contains('from-user')) {
          const content = text.textContent;
          cues.push({ draft: content, duration: 300 + content.length * 29 });
          cues.push({ send: true, duration: 320 });
        } else {
          cues.push({ element: thinking, duration: 950 });
        }
        cues.push({ element: message, duration: 1150 + words.length * 42 });
        const result = $('.agent-result', message);
        if (result) {
          Array.from(result.children).forEach((field, index) => {
            field.style.setProperty('--field-delay', index * 85 + 'ms');
          });
          cues.push({ element: result, duration: 1850 });
        }
      }

      let next = 0, remaining = 0, startedAt = 0, timer = null;
      let started = false, paused = false;
      let draftFrame = 0;

      function drawDraft() {
        draftFrame = 0;
        const cue = cues[next - 1];
        if (!cue.draft || timer === null) return;
        const elapsed = cue.duration - remaining + performance.now() - startedAt;
        const value = cue.draft.slice(0, Math.floor(elapsed / 29));
        if (value !== draft.value) {
          draft.value = value;
          draft.scrollTop = draft.scrollHeight;
        }
        if (value !== cue.draft) draftFrame = requestAnimationFrame(drawDraft);
      }

      function revealNext() {
        timer = null;
        const follow = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight < 28;
        const cue = cues[next++];
        thinking.hidden = cue.element !== thinking;
        cancelAnimationFrame(draftFrame);
        draftFrame = 0;
        if (cue.draft) {
          draft.value = '';
          composer.dataset.state = 'typing';
        } else if (cue.send) {
          draft.value = cues[next - 2].draft;
          draft.scrollTop = draft.scrollHeight;
          composer.dataset.state = 'sending';
        } else {
          delete composer.dataset.state;
          draft.value = '';
          cue.element.hidden = false;
          cue.element.classList.add('is-new');
          if (follow) transcript.scrollTop = transcript.scrollHeight;
        }
        remaining = cue.duration;
        if (next === cues.length) control.textContent = 'Повторить';
        syncPlayback();
      }

      function syncPlayback() {
        const suspended = !started || paused || document.hidden;
        chat.toggleAttribute('data-playback-paused', suspended);
        if (suspended && timer !== null) {
          clearTimeout(timer);
          timer = null;
          cancelAnimationFrame(draftFrame);
          draftFrame = 0;
          remaining = Math.max(0, remaining - (performance.now() - startedAt));
        } else if (!suspended && timer === null && next < cues.length) {
          startedAt = performance.now();
          timer = setTimeout(revealNext, remaining);
          if (cues[next - 1].draft) drawDraft();
        }
      }

      function restart() {
        clearTimeout(timer);
        timer = null;
        paused = false;
        next = 0;
        for (const { element } of cues) {
          if (!element) continue;
          element.hidden = true;
          element.classList.remove('is-new');
        }
        transcript.scrollTop = 0;
        control.textContent = 'Пауза';
        revealNext();
      }

      restart();
      // Entering the viewport starts playback once; scrolling the page cannot restart a delay.
      new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        started = true;
        observer.disconnect();
        syncPlayback();
      }).observe(chat);
      document.addEventListener('visibilitychange', syncPlayback);
      control.addEventListener('click', () => {
        if (next === cues.length) { restart(); return; }
        paused = !paused;
        control.textContent = paused ? 'Продолжить' : 'Пауза';
        syncPlayback();
      });
    }
  }

  // Demo: landing before/after
  const ab = $('[data-demo="landing"]');
  if (ab) $$('[data-ab]', ab).forEach(b => b.addEventListener('click', () => {
    $$('[data-ab]', ab).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('.ab-screen', ab).classList.toggle('is-after', b.dataset.ab === 'after');
  }));

  // Demo: one dashboard on desktop and mobile, cut from the real screens of both versions.
  // Each block knows its rect in design pixels for either device; the page is scaled to the screen,
  // and CSS transitions carry the blocks, the screen size and the picture swap together.
  const adScreen = $('#fit-screen'), rsLabel = $('#rs-label');
  if (adScreen) {
    const adStage = $('#fit-stage'), adPage = $('#fit-page'), adBg = $('.fit-bg', adPage), adBlocks = $$('.fit-block', adPage);
    const LAYOUT = {
      desktop: { w: 1440, x: 32, y: 30.5, bg: [0, -94, 1440, 2015], label: 'Показатели в один ряд',
        blocks: { i1: [0, 0, 333, 124], i2: [341, 0, 333, 124], i3: [682, 0, 333, 124], i4: [1023, 0, 333, 124],
          assets: [0, 148, 1356, 358], wallet: [0, 530, 666, 439], health: [690, 530, 666, 439], activity: [0, 993, 1356, 520] } },
      mobile: { w: 375, x: 16, y: 21, bg: [0, -69, 444, 2748], label: 'Сетка 2 × 2 и одна колонка',
        blocks: { i1: [0, 0, 167.5, 130], i2: [175.5, 0, 167.5, 130], i3: [0, 138, 167.5, 130], i4: [175.5, 138, 167.5, 130],
          assets: [0, 292, 343, 348], wallet: [0, 664, 343, 429], health: [0, 1117, 343, 298], activity: [0, 1439, 343, 588] } }
    };
    const BAR = 26, px = v => v + 'px';
    // design px times the screen's scale: everything is placed in plain screen pixels, nothing is transformed
    const place = (el, [x, y, w, h], s) => Object.assign(el.style, { left: px(x * s), top: px(y * s), width: px(w * s), height: px(h * s) });
    let device = 'desktop';
    const layout = () => {
      const L = LAYOUT[device], mobile = device === 'mobile';
      // the desktop window shows a real 1440 px page; the phone keeps the same height at about 9 : 19.5
      const sw = adStage.clientWidth, k = sw / 1440;
      const heightLimit = parseFloat(getComputedStyle(adStage).maxHeight) || Infinity;
      const h = Math.round(Math.min(Math.max(BAR + 1100 * k, 340), BAR + 1580 * k, heightLimit));
      const phone = Math.round(h * .462), w = mobile ? phone : sw, s = w / L.w;
      adStage.style.height = px(h);
      Object.assign(adScreen.style, { width: px(w), height: px(h) });
      place(adBg, L.bg, s);
      adBlocks.forEach(b => {
        const [x, y, bw, bh] = L.blocks[b.dataset.b];
        place(b, [L.x + x, L.y + y, bw, bh], s);
        // each picture keeps the size it has on its own device, the block around it does the moving
        b.querySelector('.fit-d').style.width = px(LAYOUT.desktop.blocks[b.dataset.b][2] * k);
        b.querySelector('.fit-m').style.width = px(LAYOUT.mobile.blocks[b.dataset.b][2] * phone / 375);
      });
      adScreen.classList.toggle('is-mobile', mobile);
      rsLabel.textContent = L.label;
    };
    const instant = () => { adScreen.classList.add('is-instant'); layout(); adScreen.offsetWidth; adScreen.classList.remove('is-instant'); };
    instant();
    // follow the card's width (window resizes, font swaps), not just the window
    let adW = adStage.clientWidth;
    new ResizeObserver(() => { if (adStage.clientWidth !== adW) { adW = adStage.clientWidth; instant(); } }).observe(adStage);
    window.addEventListener('resize', instant);
    $$('[data-rs]').forEach(b => b.addEventListener('click', () => {
      if (device === b.dataset.rs) return;
      device = b.dataset.rs;
      $$('[data-rs]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      layout();
    }));
  }

  // Demo: CJM. Each stage sits exactly on the curve: y is read from the path itself.
  const cjm = $('[data-demo="cjm"]');
  if (cjm) {
    const note = $('#cjm-note'), line = $('.cjm-line', cjm), graph = $('.cjm-graph', cjm);
    const points = $$('.cjm-points button', cjm);
    const total = line.getTotalLength(), samples = [];
    for (let i = 0; i <= 400; i++) { const pt = line.getPointAtLength(total * i / 400); samples.push(pt); }
    const yAt = x => { let best = samples[0]; for (const s of samples) if (Math.abs(s.x - x) < Math.abs(best.x - x)) best = s; return best; };
    const vb = graph.viewBox.baseVal;
    points.forEach(b => {
      const x = vb.x + parseFloat(b.dataset.x) * vb.width, pt = yAt(x);
      b.style.setProperty('--x', ((pt.x - vb.x) / vb.width * 100).toFixed(2) + '%');
      b.style.setProperty('--y', ((pt.y - vb.y) / vb.height * 100).toFixed(2) + '%');
    });
    const pick = b => { points.forEach(x => x.classList.toggle('is-current', x === b)); note.textContent = b.dataset.note; };
    points.forEach(b => { b.addEventListener('pointerenter', () => pick(b)); b.addEventListener('click', () => pick(b)); b.addEventListener('focus', () => pick(b)); });
    pick($('.cjm-points .is-pain', cjm));
  }

  // Demo: wireframe vs UI
  const wire = $('#wire-compare'), wireRange = $('#wire-range');
  if (wire) wireRange.addEventListener('input', () => wire.style.setProperty('--split', wireRange.value + '%'));
  // Each leaf carries a finished screen and its matching wireframe.
  const wireScreens = [
    ['assets/product/studies/drink-config.svg', 'assets/product/studies/drink-config-plan.svg'],
    ['assets/product/studies/outing-0.svg', 'assets/product/studies/outing-0-plan.svg'],
    ['assets/product/studies/roast-menu.svg', 'assets/product/studies/roast-menu-plan.svg'],
    ['assets/product/studies/outing-1.svg', 'assets/product/studies/outing-1-plan.svg'],
    ['assets/product/studies/roast-2.svg', 'assets/product/studies/roast-2-plan.svg'],
    ['assets/product/studies/outing-2.svg', 'assets/product/studies/outing-2-plan.svg'],
    ['assets/product/studies/folio-0.svg', 'assets/product/studies/folio-0-plan.svg'],
    ['assets/product/studies/folio-2.svg', 'assets/product/studies/folio-2-plan.svg']
  ];
  const wireDots = $('#wire-dots');
  if (wire && wireDots) {
    const stack = $('.wire-stack', wire), first = $('.wire-leaf', stack);
    const demo = wire.closest('.demo-wire'), pause = $('#wire-pause');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const names = ['Настройка напитка', 'Карта района', 'Меню напитков', 'Мастерская',
      'Самовывоз', 'Программа', 'Мой портфель', 'План накоплений'];
    const leaves = wireScreens.map(([ui, plan], i) => {
      if (!i) return first;
      const leaf = first.cloneNode(true);
      leaf.removeAttribute('data-slot');
      $('.wire-ui', leaf).src = ui;
      $('.wire-sketch', leaf).src = plan;
      stack.append(leaf);
      return leaf;
    });
    let index = 0, timer, visible = false, paused = false, hovering = false, dragging = false;
    const schedule = () => {
      clearTimeout(timer);
      if (visible && !paused && !hovering && !dragging && !document.hidden &&
          !motion.matches && !demo.contains(document.activeElement)) {
        timer = setTimeout(() => show((index + 1) % leaves.length), 5000);
      }
    };
    const dots = names.map((name, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Экран ' + (i + 1) + ' из ' + names.length + ': ' + name);
      button.addEventListener('click', () => show(i));
      wireDots.append(button);
      return button;
    });
    function show(i) {
      index = i;
      leaves.forEach((leaf, j) => {
        const offset = (j - index + leaves.length) % leaves.length;
        leaf.dataset.slot = offset === 0 ? 'front' : offset === 1 ? 'next' : offset === leaves.length - 1 ? 'prev' : 'back';
        dots[j].setAttribute('aria-current', String(j === index));
      });
      schedule();
    }
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
      schedule();
    });
    demo.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; schedule(); });
    demo.addEventListener('pointerleave', () => { hovering = false; schedule(); });
    wireRange.addEventListener('pointerdown', () => { dragging = true; schedule(); });
    const release = () => { if (dragging) { dragging = false; schedule(); } };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    demo.addEventListener('focusin', schedule);
    demo.addEventListener('focusout', () => queueMicrotask(schedule));
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= .5; schedule(); },
      { threshold: .5 }).observe(wire);
    show(0);
  }

  // Demo: action result on a real menu screen. "+" sends the drink's photo into the order bar above the
  // menu and the total grows; with the animation off the bar just changes, so both kinds of feedback compare.
  const PRICE = 240, SHOT_W = 402; // price of each drink on the screen; screen width in layout units
  const motionCount = $('#motion-count'), motionToggle = $('#motion-toggle'), motionReset = $('#motion-reset');
  const ordPhone = $('#ord-phone'), ordPill = $('#ord-pill'), ordTotal = $('#ord-total');
  let items = 0;
  const bump = el => { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); };
  const setOrder = (n, animate) => {
    items = n; motionCount.textContent = n; ordTotal.textContent = `${n * PRICE} ₽`;
    ordPill.classList.toggle('no-anim', !animate);
    ordPill.classList.toggle('is-on', n > 0); motionReset.disabled = n === 0;
    if (animate && n > 0) bump(motionCount);
  };
  if (ordPhone) {
    $$('[data-add]', ordPhone).forEach(btn => btn.addEventListener('click', () => {
      const animate = motionToggle.checked && !reduced;
      btn.classList.remove('is-tap'); void btn.offsetWidth; btn.classList.add('is-tap');
      if (!animate) { setOrder(items + 1, false); return; }
      const box = ordPhone.getBoundingClientRect(), k = box.width / SHOT_W;
      // the drink photo itself, cut out of the same screen picture, flies to the order bar
      const py = +btn.dataset.photo, fly = document.createElement('span');
      fly.className = 'motion-fly ord-fly';
      Object.assign(fly.style, {
        left: box.left + 22 * k + 'px', top: box.top + py * k + 'px', width: 89 * k + 'px', height: 111 * k + 'px',
        backgroundImage: `url("${$('.ord-shot', ordPhone).src}")`, backgroundSize: `${box.width}px auto`, backgroundPosition: `${-22 * k}px ${-py * k}px`
      });
      document.body.append(fly);
      const t = ordPill.getBoundingClientRect();
      const tx = (t.left + t.width / 2) - (box.left + 66 * k);
      const ty = (t.top + t.height / 2) - (box.top + (py + 55) * k);
      fly.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${tx * .55}px, ${ty * .45 - 60 * k}px) scale(.55)`, opacity: 1, offset: .55 },
        { transform: `translate(${tx}px, ${ty}px) scale(.16)`, opacity: .3 }
      ], { duration: 720, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => { fly.remove(); setOrder(items + 1, true); });
    }));
    motionReset.addEventListener('click', () => setOrder(0, motionToggle.checked && !reduced));
  }

  /* ---------- Directions ---------- */
  $$('.wg-columns i').forEach((c, i) => c.style.setProperty('--i', i));
  const webGrid = $('.web-grid-demo');
  webGrid?.addEventListener('click', () => webGrid.classList.toggle('is-on'));

  // iPhone app mock: tab bar switches screens with a directional slide.
  const ipScreens = $$('.ip-screen'), ipTabs = $$('[data-ip]');
  if (ipScreens.length) {
    const order = ipTabs.map(t => t.dataset.ip);
    let current = 'today';
    ipTabs.forEach(tab => tab.addEventListener('click', () => {
      const next = tab.dataset.ip; if (next === current) return;
      const dir = order.indexOf(next) > order.indexOf(current) ? 1 : -1;
      const from = ipScreens.find(s => s.dataset.screen === current), to = ipScreens.find(s => s.dataset.screen === next);
      from.style.setProperty('--to', (-24 * dir) + 'px'); to.style.setProperty('--from', (24 * dir) + 'px');
      from.classList.add('is-leaving'); from.classList.remove('is-active');
      setTimeout(() => from.classList.remove('is-leaving'), 520);
      to.scrollTop = 0; to.classList.add('is-active');
      ipTabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
      current = next;
    }));
  }

  // Generative poster. Every shape is a path of four cubic segments, so circles, squares,
  // triangles, domes, wedges and lenses morph into each other through the CSS `d` transition.
  const poster = $('#gen-poster');
  if (poster) {
    const NS = 'http://www.w3.org/2000/svg';
    const make = (tag, attrs = {}) => { const el = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); poster.append(el); return el; };
    const rnd = (a, b) => a + Math.random() * (b - a), pickOne = list => list[Math.floor(Math.random() * list.length)];
    const K = .5523;
    const L = (a, b) => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + (b[0] - a[0]) * 2 / 3, a[1] + (b[1] - a[1]) * 2 / 3], b];
    const arcSeg = (cx, cy, r, a0, a1) => {
      const k = 4 / 3 * Math.tan((a1 - a0) / 4), p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return [[x0, y0], [x0 - k * r * Math.sin(a0), y0 + k * r * Math.cos(a0)], [x1 + k * r * Math.sin(a1), y1 - k * r * Math.cos(a1)], [x1, y1]];
    };
    // Shapes in a unit box centred at 0,0 (radius 1); 4 segments each.
    const fills = {
      circle: () => [0, 1, 2, 3].map(i => arcSeg(0, 0, 1, -Math.PI / 2 + i * Math.PI / 2, i * Math.PI / 2)),
      square: () => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; return c.map((p, i) => L(p, c[(i + 1) % 4])); },
      diamond: () => { const c = [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0]]; return c.map((p, i) => L(p, c[(i + 1) % 4])); },
      triangle: () => { const c = [[0, -1.15], [1.1, .85], [0, .85], [-1.1, .85]]; return c.map((p, i) => L(p, c[(i + 1) % 4])); },
      dome: () => [arcSeg(0, .45, 1.1, Math.PI, Math.PI * 1.5), arcSeg(0, .45, 1.1, Math.PI * 1.5, Math.PI * 2), L([1.1, .45], [0, .45]), L([0, .45], [-1.1, .45])],
      wedge: () => [L([-.7, .7], [1.1, .7]), arcSeg(-.7, .7, 1.8, 0, -Math.PI / 4), arcSeg(-.7, .7, 1.8, -Math.PI / 4, -Math.PI / 2), L([-.7, -1.1], [-.7, .7])],
      lens: () => [[[-1.2, 0], [-.6, -.75], [-.25, -.8], [0, -.8]], [[0, -.8], [.25, -.8], [.6, -.75], [1.2, 0]], [[1.2, 0], [.6, .75], [.25, .8], [0, .8]], [[0, .8], [-.25, .8], [-.6, .75], [-1.2, 0]]]
    };
    const strokes = {
      arc: () => { const a0 = rnd(0, Math.PI * 2), span = rnd(Math.PI * .6, Math.PI * 1.7); return [0, 1, 2, 3].map(i => arcSeg(0, 0, 1, a0 + span * i / 4, a0 + span * (i + 1) / 4)); },
      wave: () => [0, 1, 2, 3].map(i => { const x0 = -1.2 + i * .6, x1 = x0 + .6, s = i % 2 ? 1 : -1; return [[x0, 0], [x0 + .2, .7 * s], [x1 - .2, .7 * s], [x1, 0]]; }),
      line: () => [0, 1, 2, 3].map(i => L([-1.2 + i * .6, 0], [-.6 + i * .6, 0]))
    };
    const toPath = (segs, cx, cy, sx, sy, rot, close) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      const tr = ([x, y]) => { const X = x * sx, Y = y * sy; return `${(cx + X * c - Y * s).toFixed(1)} ${(cy + X * s + Y * c).toFixed(1)}`; };
      return 'M' + tr(segs[0][0]) + segs.map(([, a, b, e]) => ` C${tr(a)} ${tr(b)} ${tr(e)}`).join('') + (close ? ' Z' : '');
    };
    const setD = (el, d) => { el.style.d = `path("${d}")`; el.setAttribute('d', d); };
    const palettes = [
      ['#ece7da', '#ff5b3a', '#3f2bff', '#121022'], ['#121022', '#8ce9e5', '#ff9bd2', '#eeedf7'], ['#f4e04d', '#121022', '#ff5fa2', '#f4f1ff'],
      ['#3f2bff', '#ffd36e', '#8ce9e5', '#ffffff'], ['#0f5f6a', '#ff8a5b', '#f6e6c8', '#ece7da'], ['#ff9bd2', '#121022', '#6f5cff', '#ffffff']
    ];
    const bg = make('rect', { x: 0, y: 0, width: 300, height: 380 });
    const big = make('path'), mid = make('path'), small = make('path');
    const arc1 = make('path', { fill: 'none', 'stroke-linecap': 'round' }), arc2 = make('path', { fill: 'none', 'stroke-linecap': 'round' });
    const dots = Array.from({ length: 6 }, () => make('circle'));
    const t1 = make('text', { 'font-family': "'Raleway V', sans-serif", 'font-weight': 800, 'font-size': 50, 'letter-spacing': -1.2, x: 20, y: 355 });
    const t2 = make('text', { 'font-family': 'Inter V, sans-serif', 'font-size': 10, x: 22, y: 30 });
    const words = ['FORM', 'PLAY', 'FLOW', 'SHIFT', 'GLOW', 'BOLD', 'ORBIT', 'WAVE'];
    let last = -1, lastShapes = [];
    function compose() {
      let pi; do { pi = Math.floor(Math.random() * palettes.length); } while (pi === last); last = pi;
      const [c0, c1, c2, c3] = palettes[pi];
      bg.style.fill = c0;
      // Always change at least the big shape's type, so every composition looks different.
      const types = Object.keys(fills);
      let a; do { a = pickOne(types); } while (a === lastShapes[0]);
      const b = pickOne(types), c = pickOne(types); lastShapes = [a, b, c];
      const R = rnd(70, 105);
      setD(big, toPath(fills[a](), rnd(110, 190), rnd(110, 190), R, R * rnd(.85, 1.15), rnd(-.6, .6), true)); big.style.fill = c1;
      setD(mid, toPath(fills[b](), rnd(70, 230), rnd(150, 250), rnd(34, 56), rnd(34, 56), rnd(0, Math.PI), true)); mid.style.fill = c2;
      setD(small, toPath(fills[c](), rnd(50, 250), rnd(40, 120), rnd(14, 24), rnd(14, 24), rnd(0, Math.PI), true)); small.style.fill = c3;
      setD(arc1, toPath(strokes[pickOne(['arc', 'arc', 'wave'])](), rnd(100, 200), rnd(130, 230), rnd(50, 90), rnd(50, 90), rnd(0, Math.PI), false));
      Object.assign(arc1.style, { stroke: c2, strokeWidth: rnd(8, 18) + 'px' });
      setD(arc2, toPath(strokes[pickOne(['line', 'wave', 'arc'])](), rnd(90, 210), rnd(240, 290), rnd(40, 80), rnd(10, 30), rnd(-.4, .4), false));
      Object.assign(arc2.style, { stroke: c3, strokeWidth: rnd(3, 7) + 'px' });
      dots.forEach((d, i) => Object.assign(d.style, { cx: 40 + i * 16 + 'px', cy: rnd(300, 316) + 'px', r: rnd(2, 5) + 'px', fill: c3 }));
      const swapText = () => { t1.textContent = pickOne(words); t2.textContent = 'K.MURATOV / ' + String(Math.floor(rnd(1, 99))).padStart(2, '0'); t1.style.fill = c3; t2.style.fill = c3; t1.style.opacity = t2.style.opacity = 1; };
      if (reduced || !t1.textContent) swapText();
      else { t1.style.opacity = t2.style.opacity = 0; setTimeout(swapText, 340); }
    }
    compose();
    $('#poster-shuffle').addEventListener('click', compose);
    poster.addEventListener('click', compose);
  }

  // Easing playground: presets or a custom curve (drag the two points). A shader paints a smooth
  // domain-warped gradient and a liquid blob that runs along the track with the chosen easing,
  // stretching with its speed.
  const easeDemo = $('.ease-demo'), easeSvg = $('#ease-curve'), easePath = $('#ease-path'), easeCode = $('#ease-code');
  if (easePath) {
    const h1 = $('#ease-h1'), h2 = $('#ease-h2'), arm1 = $('#ease-arm1'), arm2 = $('#ease-arm2');
    let curve = [.22, 1, .36, 1], custom = [.5, -.2, .4, 1.35];
    const fmt = v => +v.toFixed(2);
    const setAttrD = (el, d) => { el.setAttribute('d', d); el.style.d = `path("${d}")`; };
    function draw() {
      const [x1, y1, x2, y2] = curve, X = v => v * 100, Y = v => 100 - v * 100;
      setAttrD(easePath, `M0 100 C ${X(x1)} ${Y(y1)}, ${X(x2)} ${Y(y2)}, 100 0`);
      setAttrD(arm1, `M0 100 L${X(x1)} ${Y(y1)}`); setAttrD(arm2, `M100 0 L${X(x2)} ${Y(y2)}`);
      Object.assign(h1.style, { cx: X(x1) + 'px', cy: Y(y1) + 'px' }); Object.assign(h2.style, { cx: X(x2) + 'px', cy: Y(y2) + 'px' });
      h1.setAttribute('cx', X(x1)); h1.setAttribute('cy', Y(y1)); h2.setAttribute('cx', X(x2)); h2.setAttribute('cy', Y(y2));
      h1.setAttribute('aria-valuetext', `${fmt(x1)}, ${fmt(y1)}`); h2.setAttribute('aria-valuetext', `${fmt(x2)}, ${fmt(y2)}`);
      easeCode.textContent = `cubic-bezier(${curve.map(fmt).join(', ')})`;
      easeDemo.style.setProperty('--demo-easing', easeCode.textContent);
      // overshooting curves (Spring, Custom) go below 0 / above 1: remember the real range so the blob stays inside the block
      let lo = 0, hi = 1; for (let i = 0; i <= 60; i++) { const v = bez(i / 60); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      // the way back runs 1 - k, so an overshoot past 1 lands below 0 there: cover both directions
      range.lo = Math.min(lo, 1 - hi); range.hi = Math.max(hi, 1 - lo);
    }
    const range = { lo: 0, hi: 1, l: 0, h: 1 };
    // cubic-bezier(x1,y1,x2,y2) evaluated at time x
    function bez(x) {
      const [x1, y1, x2, y2] = curve;
      const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      const sx = t => ((ax * t + bx) * t + cx) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
      let t = x;
      for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5) break; if (Math.abs(d) < 1e-6) break; t -= e / d; }
      if (t < 0 || t > 1 || Math.abs(sx(t) - x) > 1e-3) { let lo = 0, hi = 1; t = x; for (let i = 0; i < 30; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; } }
      return ((ay * t + by) * t + cy) * t;
    }
    let cycleStart = performance.now();
    const play = () => { cycleStart = performance.now(); };
    const press = key => { $$('[data-ease]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ease === key))); easeDemo.toggleAttribute('data-custom', key === 'custom'); };
    $$('[data-ease]').forEach(b => b.addEventListener('click', () => {
      press(b.dataset.ease);
      curve = b.dataset.ease === 'custom' ? custom.slice() : b.dataset.ease.split(',').map(Number);
      draw(); play();
    }));
    const toSvg = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(easeSvg.getScreenCTM().inverse());
    // Drag starts anywhere on the graph and takes the nearest point: the handles are too small to hit
    // with a finger, and mobile browsers ignore touch-action on SVG children, so the whole graph opts out of scrolling.
    easeSvg.addEventListener('pointerdown', e => {
      if (e.button) return;
      const pt = toSvg(e), dist = k => Math.hypot(pt.x - curve[k] * 100, pt.y - (100 - curve[k + 1] * 100));
      const k = dist(0) <= dist(2) ? 0 : 2, h = k ? h2 : h1;
      e.preventDefault(); h.focus({ preventScroll: true });
      try { easeSvg.setPointerCapture(e.pointerId); } catch (_) {}
      easeSvg.classList.add('is-dragging');
      const move = ev => {
        const p = toSvg(ev);
        curve[k] = clamp(p.x / 100, 0, 1); curve[k + 1] = clamp((100 - p.y) / 100, -.2, 1.35);
        custom = curve.slice(); press('custom'); draw();
      };
      const up = () => { easeSvg.classList.remove('is-dragging'); easeSvg.removeEventListener('pointermove', move); easeSvg.removeEventListener('pointerup', up); easeSvg.removeEventListener('pointercancel', up); play(); };
      easeSvg.addEventListener('pointermove', move); easeSvg.addEventListener('pointerup', up); easeSvg.addEventListener('pointercancel', up);
    });
    [[h1, 0], [h2, 2]].forEach(([h, k]) => {
      h.addEventListener('keydown', e => {
        const step = e.shiftKey ? .1 : .02, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
        if (!d) return; e.preventDefault();
        curve[k] = clamp(curve[k] + d[0], 0, 1); curve[k + 1] = clamp(curve[k + 1] + d[1], -.2, 1.35);
        custom = curve.slice(); press('custom'); draw(); play();
      });
    });
    draw();

    // Shader
    const canvas = $('#ease-shader'), stage = $('#ease-stage');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (gl) {
      const fs = `precision highp float;
uniform vec2 res;uniform float t;uniform vec2 ball;uniform float vel;uniform float rad;uniform vec3 track;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 fc=gl_FragCoord.xy, uv=fc/res, p=uv*vec2(res.x/res.y,1.)*2.2;
  // domain-warped flowing gradient
  vec2 q=vec2(fbm(p+vec2(0.,t*.04)),fbm(p+vec2(5.2,1.3)-t*.03));
  vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.05),fbm(p+3.*q+vec2(8.3,2.8)-t*.04));
  float f=fbm(p+2.6*r);
  vec3 deep=vec3(.02,.02,.07),vio=vec3(.36,.27,.95),mint=vec3(.42,.86,.85),rose=vec3(.95,.45,.72);
  vec3 col=mix(deep,vio,smoothstep(.25,.85,f));
  col=mix(col,mint,smoothstep(.55,1.,r.x)*.55);
  col=mix(col,rose,smoothstep(.6,1.,q.y)*.45);
  col *= .27 + .11*f;
  // track
  float ty=abs(fc.y-track.z);
  float onTrack=step(track.x-1.,fc.x)*step(fc.x,track.y+1.);
  col+=vec3(.9,.9,1.)*.10*smoothstep(1.5,0.,ty)*onTrack;
  // liquid blob stretched by speed, with a fading trail behind it
  // round blob with a comet tail behind it; the tail grows with speed
  vec2 d=fc-ball; float sp=clamp(abs(vel)*.0011,0.,1.);
  float wob=fbm(d*.035+t*.8)*rad*.12;
  float sd=length(d)-rad-wob;
  float along=-sign(vel)*d.x, L=rad*(1.2+sp*9.);
  float wTail=rad*.85*max(0.,1.-along/L);
  // max() keeps exp() from overflowing in front of the blob (inf * 0 gave NaN = a black frame near the ends)
  float tail=step(0.,along)*exp(-max(along,0.)/L*2.2)*(1.-smoothstep(wTail*.15,wTail+.001,abs(d.y)))*sp;
  // white core with a strong saturated violet glow
  vec3 neon=vec3(.435,.361,1.);
  float glow=exp(-max(sd,0.)/(rad*1.1));
  float halo=exp(-max(sd,0.)/(rad*3.2));
  float body=smoothstep(1.2,-1.2,sd);
  col+=neon*glow*1.25+neon*halo*.45;
  col+=mix(neon,vec3(.72,.55,1.),clamp(along/L,0.,1.))*tail*1.1;
  col=mix(col,vec3(1.),body);
  col=pow(max(col,0.),vec3(.95));
  gl_FragColor=vec4(col,1.);
}`;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
      const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = n => gl.getUniformLocation(prog, n), uRes = U('res'), uT = U('t'), uBall = U('ball'), uVel = U('vel'), uRad = U('rad'), uTrack = U('track');
      // Limit the number of shaded pixels as the background now fills the entire card.
      let scale = .75;
      let cw = 0, ch = 0, trackY = 0, x0 = 0, x1 = 0, rad = 0;
      function size() {
        const r = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        scale = Math.min(.75, Math.sqrt(360000 / Math.max(1, r.width * r.height)));
        cw = canvas.width = Math.max(1, Math.round(r.width * scale)); ch = canvas.height = Math.max(1, Math.round(r.height * scale));
        gl.viewport(0, 0, cw, ch);
        rad = Math.min(17, sr.height * .15) * scale;
        trackY = ch - (sr.top - r.top + sr.height / 2) * scale;
        x0 = (sr.left - r.left) * scale + rad + 6; x1 = (sr.right - r.left) * scale - rad - 6;
      }
      const resize = new ResizeObserver(size);
      resize.observe(canvas); resize.observe(stage); size();
      let visible = false, lastX = null, lastT = 0, t0 = performance.now();
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
      const DUR = 1300, HOLD = 450;
      function frame(now) {
        requestAnimationFrame(frame);
        if (!visible || document.hidden) { lastX = null; return; }
        const cyc = (now - cycleStart) % (2 * (DUR + HOLD)), forward = cyc < DUR + HOLD, local = forward ? cyc : cyc - DUR - HOLD;
        const k = bez(Math.min(1, local / DUR)), prog = reduced ? .5 : forward ? k : 1 - k;
        const ease = 1 - Math.exp(-Math.max(1, now - lastT) / 160); range.l += (range.lo - range.l) * ease; range.h += (range.hi - range.h) * ease;
        const x = x0 + (x1 - x0) * (prog - range.l) / (range.h - range.l), dt = Math.max(1, now - lastT);
        const v = lastX === null ? 0 : (x - lastX) / dt * 1000 / scale;
        lastX = x; lastT = now;
        gl.uniform2f(uRes, cw, ch); gl.uniform1f(uT, reduced ? 0 : (now - t0) / 1000); gl.uniform2f(uBall, x, trackY);
        gl.uniform1f(uVel, v); gl.uniform1f(uRad, rad); gl.uniform3f(uTrack, x0 - rad, x1 + rad, trackY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      requestAnimationFrame(frame);
    } else {
      stage.classList.add('is-fallback');
    }
  }

  /* ---------- Approach ---------- */
  const manifesto = $('#manifesto');
  const keys = ['задаче', 'сценарии', 'прототипе', 'визуальную'];
  manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/).map(w => `<span class="word${keys.some(k => w.toLowerCase().startsWith(k)) ? ' is-key' : ''}">${esc(w)}</span>`).join(' ');
  const mWords = $$('.word', manifesto);
  function updateManifesto() {
    const r = manifesto.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .45));
    const lit = Math.round(p * mWords.length);
    mWords.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
  }

  // Work stages light up as they cross the middle of the screen: the step whose title has passed
  // the line is active, the rest dim. Steps up to the active one stay open and the ones below fold,
  // so nothing above the reader ever changes height and the page only grows or shrinks downwards.
  // A click on a step glides the page to it.
  const stepItems = $$('.process-steps li'), stepButtons = stepItems.map(li => li.querySelector('button'));
  const stepLine = () => innerHeight * .5;
  let activeStep = -1, stepGlide = -1, stepGlideEnd = 0;
  function setStep(i) {
    activeStep = i;
    stepItems.forEach((x, k) => { x.classList.toggle('is-open', k <= i); x.classList.toggle('is-active', k === i); stepButtons[k].setAttribute('aria-expanded', String(k <= i)); });
  }
  const pickStep = () => stepButtons.reduce((a, b, k) => b.getBoundingClientRect().top <= stepLine() ? k : a, 0);
  const stopGlide = () => { stepGlide = -1; };
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, stopGlide, { passive: true }));
  function updateSteps(now) {
    // after a click the page glides until the step title sits just above the line,
    // aiming at its live position every frame while the steps on the way open
    if (stepGlide > -1) {
      const d = stepButtons[stepGlide].getBoundingClientRect().top - stepLine() + 8;
      if (Math.abs(d) < 1 || now > stepGlideEnd) stopGlide();
      else scrollBy({ top: reduced ? d : d * .14 + Math.sign(d) * .5, behavior: 'instant' });
    }
    const i = pickStep();
    if (i !== activeStep) setStep(i);
  }
  stepItems.forEach((li, i) => {
    const p = li.querySelector('p'); p.innerHTML = `<span>${p.innerHTML}</span>`;
    stepButtons[i].addEventListener('click', () => {
      if (i === activeStep) return;
      stepGlide = i; stepGlideEnd = performance.now() + 2000;
    });
  });
  setStep(0);

  /* ---------- Contact orb ---------- */
  createOrb($('#contact-orb'), () => ['#6f5cff', '#8ce9e5', '#ff9bd2', '#3b5bff'], { count: 4, radius: .3, alpha: .42, anchors: [[.8, .45], [.65, .8], [.95, .2], [.4, .9]] });

  /* ---------- Magnetic elements ---------- */
  if (finePointer && !reduced) {
    const magnets = [...$$('[data-magnetic]'), ...$$('.skill-group li')];
    magnets.forEach(el => {
      const k = parseFloat(el.dataset.magnetic) || .22;
      el.style.transition = (el.style.transition ? el.style.transition + ', ' : '') + 'transform .5s cubic-bezier(.22,1,.36,1)';
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * k}px, ${(e.clientY - r.top - r.height / 2) * k}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Cursor ---------- */
  function raiseCursor() { const c = document.querySelector('.cursor'); if (!c || !c.showPopover || !root.classList.contains('has-cursor')) return; try { if (c.matches(':popover-open')) c.hidePopover(); c.showPopover(); } catch (e) {} }
  const cursor = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
  const ringPos = { x: pointer.x, y: pointer.y };
  if (finePointer && !reduced) {
    root.classList.add('has-cursor');
    raiseCursor();
    document.addEventListener('pointerover', e => {
      const row = e.target.closest('.project-open');
      const interactive = e.target.closest('a, button, input, [tabindex], .swipe-card, .tile-demo');
      cursor.classList.remove('is-label');
      label.textContent = '';
      cursor.classList.toggle('is-hover', !!interactive && !row);
    });
    document.addEventListener('pointerleave', () => { cursor.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { cursor.style.opacity = 1; });
  }

  /* ---------- Main loop ---------- */
  function frame() {
    // marquee
    const dy = scrollY - lastScroll; lastScroll = scrollY;
    velocity = lerp(velocity, dy, .1);
    if (Math.abs(dy) > .5) mqDir = dy > 0 ? -1 : 1;
    if (!reduced) {
      mqX += mqDir * (0.6 + Math.min(14, Math.abs(velocity) * .5));
      const half = track.scrollWidth / 2;
      if (mqX <= -half) mqX += half; if (mqX > 0) mqX -= half;
      track.style.transform = `translate3d(${mqX.toFixed(1)}px,0,0) skewX(${clamp(-velocity * .25, -10, 10).toFixed(2)}deg)`;
    }
    updateGallery();
    // cursor
    if (root.classList.contains('has-cursor')) {
      dot.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
      ringPos.x = lerp(ringPos.x, pointer.x, .18); ringPos.y = lerp(ringPos.y, pointer.y, .18);
      ring.style.transform = `translate3d(${ringPos.x}px,${ringPos.y}px,0)`;
    }
    updateProblems();
    updateManifesto();
    updateSteps(performance.now());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
