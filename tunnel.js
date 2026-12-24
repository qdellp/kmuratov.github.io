(() => {
  const light = document.getElementById('light');
  const glass = document.getElementById('glass');
  const sky = document.getElementById('sky');
  const reduced = window.motionState;
  const dimmed = .21;
  const mobileHero = matchMedia('(max-width:767px), (hover:none) and (pointer:coarse)');
  const uniforms = `
    uniform vec2 size, pointer;
    uniform float time;
  `;

  // Use polar coordinates to keep the fine rays continuous around the aperture.
  // Large clouds travel along a circle. The filament texture repeats at whole turns.
  const tunnel = `
    uniform sampler2D field;
    uniform float focus, converge;
    float noise(vec2 p) { return sampleField(field, p / 256.).r; }
    // Backtrack a radial flow with speed proportional to distance from the
    // clear disk. Stagger the samples so each one resets at zero weight.
    float grainAt(vec2 pixel, float clearRadius, float t) {
      float radius = length(pixel);
      vec2 travel = pixel * max(0., 1. - clearRadius / max(radius, 1.));
      float cycle = fract(t * .5);
      vec2 age = 2. * vec2(cycle, fract(cycle + .5)) - 1.;
      vec2 shift = exp(-.16 * age) - 1.;
      float a = noise(pixel + travel * shift.x);
      float b = noise(pixel + travel * shift.y + vec2(79.,131.));
      return mix(b, a, smoothstep(0.,.5,min(cycle, 1.-cycle))) - .5;
    }
    void main() {
      float t = time;
      vec2 uv = gl_FragCoord.xy / size - .5;
      float narrow = 1. - smoothstep(.7, 1.15, size.x / size.y);
      float ignition = 1. - exp(-3.5 * t);
      vec2 center = .022 * pointer + vec2(.007 * sin(t*.54), .008 * cos(t*.71));
      center *= 1. - converge;
      vec2 axes = mix(vec2(.365,.27), vec2(.415,.246), narrow);
      vec2 p = (uv - center) / axes;
      float distanceToAxis = max(.001, length(p));
      float breath = .021 * sin(1.23*t) + .012 * sin(.83*t);
      float r = distanceToAxis / (.82 + .18*ignition + breath);
      float angle = atan(p.y, p.x + .000001);
      float turn = angle / 6.2831853;
      vec2 direction = p / distanceToAxis;
      float surge = noise(3.1*direction + vec2(.23*t, -.16*t));
      float cloud = noise(8.7*direction + vec2(23. + .43*t, .28*t));
      float band = noise(24.*direction + vec2(-.49*t, .26*t));
      float phase = turn + .0025*sin(3.*angle+.7*t) + .0013*sin(7.*angle-.49*t);
      float flow = log(max(r,.1)) - .64*t;
      float shafts = noise(vec2(256.*phase, 1.7*flow + 11.));
      float fibers = noise(vec2(768.*phase, 2.4*flow + 27.));
      float fine = noise(vec2(1792.*phase, 2.9*flow + 63.));
      float stream = noise(vec2(256.*phase, 6.*flow + 81.));
      float detail = .44*shafts + .36*fibers + .20*fine;
      float radius = 1. + .13*(surge-.5) + .092*(cloud-.5) + .05*(band-.5);
      float d = r - (radius + .066*(detail-.5)) * (1.-converge);
      float outer = max(0., d);
      float inner = max(0., -d);
      float arc = .5 + .5*cos(3.*angle - .8*t + 1.7*surge + cloud);
      float power = .11 + .55*surge*surge + .8*cloud*cloud + .38*band + 4.*arc*arc*cloud;
      float rays = exp2(6.6*(detail-.5) + 1.3*(stream-.5));
      float rim = exp(-abs(d)*32.) * (1.1+cloud) * (.44+shafts);
      float beam = exp(-inner*17. - outer*(8.1-2.7*stream)) * rays;
      float halo = exp(-abs(d)*6.) * (.15+.34*surge);
      float energy = power * (rim + 1.27*beam + halo);
      // Collapse the luminous rim, then let its filaments radiate from a white core.
      float opening = 1. - converge;
      energy *= smoothstep(.58*opening, .93*opening + .001, r);
      float fan = exp(-inner*24. - outer*3.35) * (.36 + 1.4*rays) * power;
      energy += smoothstep(.52, 1., converge) * fan;
      float coreRadius = length((uv-center)*size)/min(size.x,size.y);
      energy += pow(converge, 5.) * (26.*exp(-coreRadius*40.) + 2.4*exp(-coreRadius*10.));
      energy *= 1. - smoothstep(1.55,2.38,r);
      vec3 cold = vec3(.56,.674,.89);
      vec3 raysRGB = 1. - exp(-energy * cold * cold);
      vec3 film = raysRGB * mix(1., ${dimmed}, focus);

      // Measure in drawing-buffer pixels to keep the clear area circular.
      vec2 pixel = uv * size;
      float shortSide = min(size.x,size.y);
      float clearRadius = .14 * shortSide;
      float opacity = smoothstep(clearRadius, .43 * shortSide, length(pixel));
      float glow = exp(-length((uv-center)*vec2(5.,4.7))) * (1.-.32*focus);
      film += vec3(.045,.18,.46) * glow * (1. - .6*film.b);
      film += vec3(.004,.024,.10) * (1.-smoothstep(.38,1.3,distanceToAxis));
      float grain = grainAt(pixel, clearRadius, t);
      grain += .48 * grainAt(pixel * .38, clearRadius * .38, t + .37);
      film += opacity * grain * (.017 + .115*film.b + .038*focus) * (1. - .76*film.r);
      outputColor = vec4(film * ignition, 1.);
    }`;

  // A separate transparent surface follows the changing bounds and corner radius of the glass nav.
  const reflection = `
    uniform float progress, corner;
    void main() {
      vec2 p = gl_FragCoord.xy - size*.5;
      vec2 halfSize = size*.5;
      float r = clamp(corner, 0., min(halfSize.x, halfSize.y));
      vec2 q = abs(p) - (halfSize - vec2(r));
      float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
      float edge = max(0., -sd);
      float refH = max(r * 2., 1.);
      float x = p.x / size.x;
      float sweep = .49 * sin(time*.63 + 2.4 * progress) + pointer.x*.18;
      float shine = exp(-abs(x - sweep + p.y/size.x*.55)*8.);
      float rim = exp(-edge*78./refH) * (.19+.66*shine);
      float a = rim + .096*shine * smoothstep(-.5,.5,p.y/size.y);
      outputColor = vec4(vec3(1.),a);
    }`;

  const contactLight = `
    uniform float expansion;
    uniform sampler2D field;

    void main() {
      vec2 uv = gl_FragCoord.xy / size;
      vec2 center = vec2(.43 + .06*sin(time*.18) + .035*pointer.x, 1.16);
      vec2 offset = (uv - center)*vec2(1.1,1.48);
      float halo = exp(-2.2*dot(offset,offset));
      float wash = pow(uv.y,1.65);
      vec3 color = vec3(.022,.023,.026) + vec3(.111,.127,.144)*wash;
      color += vec3(.16,.196,.26)*halo;
      float grain = sampleField(field, (floor(gl_FragCoord.xy)+.5)/256.).r - .5;
      color += grain*(.014 + .059*wash);
      // Spread the cool light from the halo, meeting the original palette at full width.
      float phase = expansion + 1.6*expansion*(1.-expansion)*(halo-.5);
      vec3 graphite = vec3(28./255. + grain*.008);
      outputColor = vec4(mix(graphite,color,smoothstep(0.,1.,phase)),1.);
    }
  `;

  function surface(canvas, fragment) {
    const transparent = canvas === glass;
    const options = {alpha:transparent, premultipliedAlpha:false, antialias:false, depth:false, stencil:false};
    const modern = canvas.getContext('webgl2', options);
    const gl = modern || canvas.getContext('webgl', options);
    if (!gl) return null;
    const limit = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
    const version = modern ? '#version 300 es\n' : '';
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, version + source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    function init() {
      const program = gl.createProgram();
      const vertex = compile(gl.VERTEX_SHADER, (modern ? 'in' : 'attribute') +
        ' vec2 position; void main(){gl_Position=vec4(position,0.,1.);}');
      const macros = modern ? 'out vec4 outputColor;\n#define sampleField texture\n'
        : '#define outputColor gl_FragColor\n#define sampleField texture2D\n';
      const pixel = compile(gl.FRAGMENT_SHADER, 'precision highp float;\n' + macros + uniforms + fragment);
      gl.attachShader(program, vertex);
      gl.attachShader(program, pixel);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.deleteShader(vertex);
      gl.deleteShader(pixel);
      gl.useProgram(program);
      const position = gl.getAttribLocation(program, 'position');
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      if (!transparent) {
        // A small deterministic noise field, no prerendered frames.
        let seed = 907;
        const values = new Uint8Array(256*256);
        for (let i=0; i<values.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          values[i] = seed >>> 24;
        }
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, modern ? gl.R8 : gl.LUMINANCE, 256,256,0,
          modern ? gl.RED : gl.LUMINANCE, gl.UNSIGNED_BYTE, values);
      }
      return ['size','time','pointer', canvas === sky ? 'expansion' : transparent ? 'progress' : 'focus', 'converge', 'corner'].map(name => gl.getUniformLocation(program, name));
    }
    let locations = init();
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      canvas.classList.remove('painted');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      locations = init();
      requestDraw();
    });
    return (time, x, y, amount) => {
      if (gl.isContextLost()) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(1800000 / (w*h)), limit[0]/w, limit[1]/h);
      const width = Math.floor(w * ratio), height = Math.floor(h * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0,0,width,height);
      gl.uniform2f(locations[0],width,height);
      gl.uniform1f(locations[1],time);
      gl.uniform2f(locations[2],x,y);
      gl.uniform1f(locations[3],amount);
      if (canvas === light) gl.uniform1f(locations[4], converge);
      if (transparent) {
        const radiusCss = parseFloat(getComputedStyle(canvas.parentElement).borderTopLeftRadius) || 26;
        gl.uniform1f(locations[5], radiusCss * ratio);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.classList.add('painted');
    };
  }

  function renderer(canvas, source) {
    try { return surface(canvas, source); }
    catch (error) { console.warn('WebGL', error.message); return null; }
  }
  const drawLight = renderer(light, tunnel);
  const drawGlass = renderer(glass, reflection);
  let expansion = 0;
  sky.addEventListener('contactprogress', e => {
    expansion = e.detail;
    requestDraw();
  });
  let skyVisible = false, drawSky = null;
  let converge = 0;
  let progress = 0, focus = 0, visible = true, frame, last, elapsed = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  // Keep the mobile hero alive while visible; other effects settle after input.
  let until = 0, lastGlass = '';
  function requestDraw() {
    until = performance.now() + 1400;
    queueFrame();
  }
  function queueFrame() {
    if (!frame && !document.hidden && !document.documentElement.classList.contains('locked') &&
        (drawGlass || (visible && drawLight) || (skyVisible && drawSky))) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = null;
    const dt = last == null ? .016 : Math.min(.09, (now-last)/1000);
    last = now;
    elapsed += dt;
    const damp = 1 - Math.exp(-dt*3.1);
    x += (targetX-x)*damp;
    y += (targetY-y)*damp;
    const still = reduced.matches;
    // Use one continuous curve from the text reveal to the final white core.
    const openingText = .16, fullyConverged = .98;
    const closing = Math.max(0, Math.min(1, (progress - openingText) / (fullyConverged - openingText)));
    const target = closing*closing*(3.-2.*closing);
    converge = still ? 0 : converge + (target-converge)*(1-Math.exp(-dt*9));
    if (Math.abs(converge-target) < .001) converge = target;
    const args = still ? [2,0,0] : [elapsed,x,y];
    if (visible && drawLight) drawLight(...args, still ? 0 : focus);
    if (skyVisible && drawSky) drawSky(...args, still ? 1 : expansion);
    const key = [glass.clientWidth,glass.clientHeight,still,progress.toFixed(3),x.toFixed(2),y.toFixed(2)].join('|');
    if (drawGlass && key !== lastGlass) {
      lastGlass = key;
      drawGlass(...args, still ? 0 : progress);
    }
    if (!still && ((visible && drawLight && (mobileHero.matches || now < until)) ||
                   (skyVisible && drawSky && now < until))) queueFrame();
  }
  function dimPoster() {
    light.style.setProperty('--poster-opacity', 1 - (1 - dimmed) * focus);
  }
  light.addEventListener('webglcontextlost', dimPoster);
  light.addEventListener('sceneprogress', e => {
    ({progress, focus} = e.detail);
    if (!reduced.matches) requestDraw();
    if (!drawLight || !light.classList.contains('painted')) dimPoster();
  });
  addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType !== 'mouse' || (!visible && !skyVisible)) return;
    requestDraw();
    targetX = 2*e.clientX/innerWidth - 1;
    targetY = 1 - 2*e.clientY/innerHeight;
  }, {passive:true});
  document.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestDraw();
  }).observe(light);
  new IntersectionObserver(([entry]) => {
    skyVisible = entry.isIntersecting;
    if (skyVisible && !drawSky) drawSky = renderer(sky, contactLight);
    requestDraw();
  }).observe(sky);
  const resize = new ResizeObserver(requestDraw);
  resize.observe(sky);
  resize.observe(light);
  resize.observe(glass);
  new MutationObserver(requestDraw).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  reduced.addEventListener('change', requestDraw);
  mobileHero.addEventListener('change', requestDraw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = null;
      last = null;
    } else requestDraw();
  });
  addEventListener('pageshow', requestDraw);
  requestDraw();
})();
