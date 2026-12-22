(() => {
  const nav = document.querySelector('.dock');
  const menu = document.getElementById('sections');
  const toggle = nav.querySelector('button');
  toggle.hidden = false;
  function setOpen(open) {
    if (!open && menu.contains(document.activeElement)) {
      toggle.focus({preventScroll:true});
    }
    nav.toggleAttribute('data-open', open);
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
  }
  setOpen(false);
  menu.hidden = false;
  toggle.addEventListener('click', () => setOpen(!nav.hasAttribute('data-open')));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
      setOpen(false);
      toggle.focus({preventScroll: true});
    }
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setOpen(false);
  });
  for (const link of menu.querySelectorAll('a')) {
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    link.addEventListener('click', () => target.focus({preventScroll:true}));
  }
})();

(() => {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const targets = document.querySelectorAll(
    'main h1, main h2, main h3, main p, main dt, main dd, main .lines li, main th, main td'
  );
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal-text');
      entry.target.classList.remove('reveal-pending');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.08});
  for (const el of targets) {
    // All text already at or above the top viewport stays immediately readable.
    if (el.getBoundingClientRect().top < window.innerHeight - 8) continue;
    el.classList.add('reveal-pending');
    observer.observe(el);
  }
  motion.addEventListener?.('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    targets.forEach(el => el.classList.remove('reveal-text', 'reveal-pending'));
  });
})();

(() => {
  const dock=document.querySelector('.dock');
  const brand=dock.querySelector('.brand');
  const hero=document.querySelector('.project-name');
  const home=brand.getAttribute('href');
  let project=false, frame=0;
  function updateBrand(){
    frame=0;
    const passed=hero.getBoundingClientRect().bottom<=0;
    if(passed===project)return;
    project=passed;
    dock.toggleAttribute('data-project-logo',project);
    brand.setAttribute('href',project?'#start':home);
    brand.setAttribute('aria-label',project?'К началу кейса Unitess':'На главную страницу');
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(updateBrand);}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  updateBrand();
})();

(() => {
  const steps=[...document.querySelectorAll('#process .steps li, .opening .label, .section-head .label')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function play(step) {
    if(reduced.matches)return;
    step.classList.remove('playing');
    void step.offsetWidth;
    step.classList.add('playing');
  }
  const pending=new Map();
  let observer;
  function cancel(step){
    if(pending.has(step)){clearTimeout(pending.get(step));pending.delete(step);}
  }
  if('IntersectionObserver' in window) {
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const step=entry.target;
        if(!entry.isIntersecting || entry.intersectionRatio<.3){cancel(step);continue;}
        if(pending.has(step))continue;
        pending.set(step,setTimeout(()=>{
          pending.delete(step);
          play(step);
          observer.unobserve(step);
        },200));
      }
    },{threshold:.3});
    steps.forEach(step=>observer.observe(step));
  }
  steps.forEach(step=>step.addEventListener('pointerenter',event=>{
    if(event.pointerType==='touch')return;
    cancel(step);
    observer?.unobserve(step);
    play(step);
  }));
})();

(() => {
  const pipeline=document.querySelector('#tokens .pipeline');
  if(!pipeline || !('IntersectionObserver' in window) || !window.matchMedia)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches)return;
  pipeline.classList.add('reveal-ready');
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    pipeline.classList.add('is-visible');
    observer.disconnect();
  },{threshold:.15});
  observer.observe(pipeline.firstElementChild);
  reduced.addEventListener?.('change',event=>{
    if(!event.matches)return;
    observer.disconnect();
    pipeline.classList.remove('reveal-ready');
  });
})();

(() => {
  const footer = document.getElementById('contacts');
  const contactScene = footer.querySelector('.contact-scene');
  const sky = footer.querySelector('#sky');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copy = footer.querySelector('#copy'), feedback = footer.querySelector('#feedback');
  copy.hidden = false;
  let timer;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(footer.querySelector('#email').href.slice(7));
      feedback.textContent = 'Адрес скопирован';
      timer = setTimeout(() => feedback.textContent = '', 3500);
    } catch {
      feedback.textContent = 'Не удалось скопировать. Выделите адрес и скопируйте его вручную.';
      getSelection()?.selectAllChildren(footer.querySelector('#email span'));
    }
  });
  const uniforms = `
    uniform vec2 size, pointer;
    uniform float time;
  `;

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
    const transparent = false;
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
      return ['size','time','pointer', 'expansion'].map(name => gl.getUniformLocation(program, name));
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
      gl.drawArrays(gl.TRIANGLES,0,3);
      canvas.classList.add('painted');
    };
  }

  function renderer(canvas, source) {
    try { return surface(canvas, source); }
    catch (error) { console.warn('WebGL', error.message); return null; }
  }

  const animations = [];
  if (typeof Element.prototype.animate === 'function') {
    for (const [selector,delay] of [
      ['.contact-role',0],['.contact-intro',80],['.contact-mail',160],
      ['.contact-channels',230],['.resumes',290],['.edges',350],['.contact-brand',390]
    ]) {
      const animation = contactScene.querySelector(selector).animate([
        {opacity:0,transform:'translateY(22px)',filter:'blur(7px)'},
        {opacity:1,transform:'none',filter:'none'}
      ],{duration:760,delay,endDelay:390-delay,easing:'cubic-bezier(.42,0,.58,1)',fill:'both'});
      animation.pause();animation.currentTime = reduced.matches ? 1150 : 0;
      animations.push(animation);
    }
  }
  let visible=false, drawSky=null, tried=false, frame=0, until=0, last=performance.now(), shrink=1, expanded=null;
  let x=0,y=0,targetX=0,targetY=0,elapsed=0;
  function requestDraw() {
    until=performance.now()+1400;
    if (!frame && !document.hidden) frame=requestAnimationFrame(draw);
  }
  const clamp=value=>Math.max(0,Math.min(1,value));
  const stableViewport=matchMedia('(max-width:767px), (hover:none) and (pointer:coarse)');
  const viewportProbe=document.createElement('span');
  viewportProbe.setAttribute('aria-hidden','true');
  viewportProbe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
  footer.append(viewportProbe);
  function draw(now) {
    frame=0;
    const viewportHeight=stableViewport.matches ? viewportProbe.clientHeight || innerHeight : innerHeight;
    const t=clamp((footer.getBoundingClientRect().top/viewportHeight-.06)/(.78-.06));
    const target=reduced.matches ? 0 : t*t*(3-2*t);
    const dt=Math.min(64,Math.max(0,now-last));last=now;
    elapsed+=dt/1000;
    shrink+= (target-shrink)*(1-Math.exp(-dt/65));
    if(reduced.matches||Math.abs(shrink-target)<.001)shrink=target;
    contactScene.style.transform=shrink?'scale('+(1-.2*shrink)+')':'';
    contactScene.style.borderRadius=(10*shrink)+'px';
    sky.style.setProperty('--contact-progress',1-shrink);
    const open=shrink<=.2||footer.contains(document.activeElement);
    const changed=open!==expanded;
    expanded=open;contactScene.classList.toggle('expanded',open);
    for(const animation of animations) {
      if(reduced.matches){animation.pause();animation.currentTime=1150;}
      else if(changed){
        animation.playbackRate=open?1:-1;
        if(open?animation.currentTime<1150:animation.currentTime>0)animation.play();
      }
    }
    const damp=1-Math.exp(-dt*.0031);
    x+=(targetX-x)*damp;y+=(targetY-y)*damp;
    if(visible && drawSky)drawSky(reduced.matches?2:elapsed,reduced.matches?0:x,reduced.matches?0:y,1-shrink);
    if(!reduced.matches && (Math.abs(shrink-target)>.001 || (visible&&drawSky&&now<until)))frame=requestAnimationFrame(draw);
  }
  function motionChanged(){
    document.documentElement.classList.toggle('motion',!reduced.matches);
    expanded=null;requestDraw();
  }
  motionChanged();
  reduced.addEventListener('change',motionChanged);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible&&!tried){tried=true;drawSky=renderer(sky,contactLight);}
    requestDraw();
  }).observe(footer);
  addEventListener('scroll',requestDraw,{passive:true});
  addEventListener('resize',requestDraw,{passive:true});
  addEventListener('pointermove',event=>{
    if(!visible||reduced.matches||event.pointerType!=='mouse')return;
    targetX=2*event.clientX/innerWidth-1;targetY=1-2*event.clientY/innerHeight;requestDraw();
  },{passive:true});
  footer.addEventListener('focusin',()=>{if(!expanded)footer.scrollIntoView({block:'start',behavior:'instant'});requestDraw();});
  document.addEventListener('visibilitychange',requestDraw);
})();

;(()=>{const button=document.querySelector('.case-contact'),footer=document.querySelector('#contacts');if(!button||!footer)return;const update=()=>{const r=footer.getBoundingClientRect();const hide=r.top<innerHeight-65&&r.bottom>0;button.classList.toggle('obstructs',hide);button.toggleAttribute('inert',hide)};addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()})();
