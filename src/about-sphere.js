(() => {
  'use strict';
  const about=document.getElementById('about'), contacts=document.getElementById('contacts'), stage=document.getElementById('stage');
  if(!about || !contacts || !stage || stage.querySelector('.about-sphere'))return;
  // One persistent surface keeps the same sculpture and rotation between screens.
  const shell=document.createElement('div'); shell.className='about-sphere'; shell.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas'); shell.append(canvas); stage.append(shell);
  const motion=document.getElementById('motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)'), compact=matchMedia('(max-width: 700px)');
  const moving=()=>!reduced.matches && (!motion || motion.checked);
  const active=()=>!!mode && !document.hidden && !lost;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  let gl=null,program=null,buffer=null,uniforms=null;
  let initialized=false,failed=false,lost=false;
  let frame=0,resizeFrame=0,syncQueued=false,lastTime=0,elapsed=7.2,frames=0,size=0,dpr=1,count=0;
  let mode='',stageLeft=0,stageTop=0,position=null,transition=null,geometry={about:null,contacts:null};
  let aboutProgress=0,contactProgress=0,contactScrollRotation=0;
  let experienceOpen=false;
  let contactHover=null,contactFocus=null,contactMotion=1,contactMotionTarget=1,contactMotionFrom=1,contactMotionStarted=0;
  function updateContactMotion(now){
    const t=clamp((now-contactMotionStarted)/650,0,1),ease=t*t*(3-2*t);
    contactMotion=contactMotionFrom+(contactMotionTarget-contactMotionFrom)*ease;
  }
  function refreshContactMotion(){
    const target=((mode==='contacts'&&(contactHover||contactFocus)) || (mode==='about'&&experienceOpen))&&!drag?0:1;
    if(target===contactMotionTarget)return;
    updateContactMotion(performance.now());
    contactMotionFrom=contactMotion;contactMotionTarget=target;contactMotionStarted=performance.now();wake();
  }
  addEventListener('portfolio-experience',event=>{experienceOpen=event.detail.open;refreshContactMotion();});
  const contactLabel=element=>element?.closest?.('.sphere-contact-tethers .sphere-tether-label')||null;
  contacts.addEventListener('pointerover',event=>{
    if(event.pointerType==='touch')return;
    contactHover=contactLabel(event.target);refreshContactMotion();
  },{passive:true});
  contacts.addEventListener('pointerout',event=>{
    if(event.pointerType==='touch')return;
    contactHover=contactLabel(event.relatedTarget);refreshContactMotion();
  },{passive:true});
  const focusContact=element=>element?.matches?.(':focus-visible')?contactLabel(element):null;
  contacts.addEventListener('focusin',event=>{contactFocus=focusContact(event.target);refreshContactMotion();});
  contacts.addEventListener('focusout',event=>{contactFocus=focusContact(event.relatedTarget);refreshContactMotion();});
  function targetPose() {
    if(mode==='contacts' && moving()){
      const amount=contactProgress*contactProgress*(3-2*contactProgress);
      return {...geometry.contacts,diameter:geometry.contacts.diameter*(1-amount*.12)};
    }
    if(mode!=='about' || !moving())return {...geometry[mode]};
    const amount=aboutProgress*aboutProgress*(3-2*aboutProgress),a=geometry.about,b=geometry.contacts;
    return {x:a.x,y:a.y+(b.y-a.y)*amount*.30,diameter:a.diameter+(b.diameter-a.diameter)*amount*.31};
  }
  const overscan=1.24;
  const rotationResponse=.55,subscribers=new Set();
  const visual={pointSize:.8,brightness:1.35,glow:1.65,rotationSpeed:1.6,scatter:.5,baseColor:'#6f5cff',hoverColor:'#00baff'};
  const colorChannels=color=>[1,3,5].map(index=>parseInt(color.slice(index,index+2),16)/255);
  let baseChannels=colorChannels(visual.baseColor),hoverChannels=colorChannels(visual.hoverColor);
  const dustCanvas=document.createElement('canvas');dustCanvas.className='sphere-dust';dustCanvas.setAttribute('aria-hidden','true');stage.append(dustCanvas);
  const dustContext=dustCanvas.getContext('2d'),dustPool=Array.from({length:480},()=>({age:10,life:0}));
  let dustCursor=0,dustCount=0,dustEmitted=0,lastDustTime=0,dustScale=1;
  function makeDustSprites(){return [visual.baseColor,visual.hoverColor].map(color=>{
    const sprite=document.createElement('canvas');sprite.width=sprite.height=24;const context=sprite.getContext('2d');
    const glow=context.createRadialGradient(12,12,0,12,12,12);glow.addColorStop(0,color);glow.addColorStop(.13,color);glow.addColorStop(.25,color+'a8');glow.addColorStop(1,color+'00');context.fillStyle=glow;context.fillRect(0,0,24,24);return sprite;
  });}
  let dustSprites=makeDustSprites();
  function publish(){const state={active:active(),mode,position,orientation,time:elapsed,dragging:!!drag,transitioning:!!transition,motion:moving()};subscribers.forEach(callback=>callback(state));}
  window.subscribePortfolioSphere=callback=>{subscribers.add(callback);callback({active:active(),mode,position,orientation,time:elapsed,dragging:!!drag,motion:moving()});return()=>subscribers.delete(callback);};
  function clearDust(){dustPool.forEach(p=>p.age=p.life);dustCount=0;dustContext.clearRect(0,0,dustCanvas.width,dustCanvas.height);dustCanvas.style.opacity='0';}
  function emitDust(local,dx,dy,power=1){
    if(!moving() || failed || !position || visual.scatter===0)return;
    const now=performance.now();if(now-lastDustTime<30)return;lastDustTime=now;
    const radius=Math.hypot(local.x,local.y)||1,bound=Math.min(1,.86/radius),speed=Math.hypot(dx,dy)||1;
    const amount=Math.floor((drag?18:7)*hoverStrength);
    for(let i=0;i<amount;i++){
      const p=dustPool[dustCursor++%dustPool.length],angle=Math.random()*Math.PI*2;
      p.x=local.x*bound+(Math.random()-.5)*.055;p.y=local.y*bound+(Math.random()-.5)*.055;
      p.vx=dx/speed*(.20+power*.23)+Math.cos(angle)*(.12+Math.random()*.32)+p.x*.19;
      p.vy=dy/speed*(.20+power*.23)+Math.sin(angle)*(.12+Math.random()*.32)+p.y*.19;
      p.vx*=visual.scatter*(.2+.8*hoverStrength);p.vy*=visual.scatter*(.2+.8*hoverStrength);
      p.age=0;p.life=.9+Math.random()*1.1;p.size=.65+Math.random()*.55;p.color=i%3?1:0;dustEmitted++;
    }
  }
  function drawDust(dt){
    if(!dustContext || !position)return;
    if(!moving()){if(dustCount)clearDust();return;}
    let alive=0;for(const p of dustPool)if(p.age<p.life)alive++;
    if(!alive){if(dustCount)clearDust();return;}
    dustCount=alive;dustCanvas.style.opacity='1';dustContext.setTransform(dustScale,0,0,dustScale,0,0);dustContext.clearRect(0,0,dustCanvas.width/dustScale,dustCanvas.height/dustScale);
    const radius=position.diameter*.5,seconds=dt/1000;
    for(const p of dustPool){
      if(p.age>=p.life)continue;p.age+=seconds;p.x+=p.vx*seconds;p.y+=p.vy*seconds;
      const drag=Math.exp(-seconds*.65);p.vx*=drag;p.vy*=drag;
      const life=Math.max(0,1-p.age/p.life),size=p.size*3.5*visual.pointSize;
      dustContext.globalAlpha=Math.min(1,(Math.min(1,p.age/.28)**2*(3-2*Math.min(1,p.age/.28)))*life*.9*visual.brightness);dustContext.drawImage(dustSprites[p.color],position.x+p.x*radius-size/2,position.y-p.y*radius-size/2,size,size);
    }
    dustContext.globalAlpha=1;
  }
  let orientation=[0,0,0,1],angularVelocity=[0,0,0],pressure=0;
  let hoverStrength=0,hoverInside=false;
  let drag=null,lastTrailTime=0,lastHover=null,lastBurstTime=0,burstIndex=0,burstCount=0;
  const trails=new Float32Array(60);
  const bursts=new Float32Array(32),burstDirections=new Float32Array(16);
  for(let i=2;i<bursts.length;i+=4)bursts[i]=-100;
  const normalizeQuaternion=q=>{const length=Math.hypot(...q)||1;return q.map(value=>value/length);};
  const quaternionFromAxis=(axis,angle)=>{
    const length=Math.hypot(...axis);if(length<.000001)return [0,0,0,1];
    const scale=Math.sin(angle/2)/length;return [axis[0]*scale,axis[1]*scale,axis[2]*scale,Math.cos(angle/2)];
  };
  const multiplyQuaternion=(a,b)=>[
    a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],
    a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
    a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],
    a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]
  ];
  function rotateByAxis(axis,angle) {
    const length=Math.hypot(...axis);if(length<.000001 || Math.abs(angle)<.000001)return;
    const scale=Math.sin(angle/2)/length;
    orientation=normalizeQuaternion(multiplyQuaternion([axis[0]*scale,axis[1]*scale,axis[2]*scale,Math.cos(angle/2)],orientation));
  }
  function trackball(local) {
    const x=local.x/.90,y=local.y/.90,length=x*x+y*y;
    if(length<=1)return [x,y,Math.sqrt(1-length)];
    const scale=1/Math.sqrt(length);return [x*scale,y*scale,0];
  }
  function turnBetween(a,b) {
    const cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const dot=clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1);
    if(dot<-.99999)return normalizeQuaternion(Math.abs(a[0])<.8?[0,a[2],-a[1],0]:[-a[2],0,a[0],0]);
    return normalizeQuaternion([...cross,1+dot]);
  }
  const vertexSource=`
    precision highp float;
    attribute vec4 aParticle;
    uniform float uTime;
    uniform float uPixelRatio;
    uniform vec4 uOrientation;
    uniform float uPressure;
    uniform vec4 uVisual;
    uniform vec3 uBaseColor;
    uniform mediump vec3 uHoverColor;
    uniform vec3 uTrails[20];
    uniform vec4 uBursts[8];
    uniform vec2 uBurstDirections[8];
    varying vec3 vColor;
    varying float vAlpha;
    varying float vGlow;
    float hash(vec3 p) {
      p=fract(p*.3183099+vec3(.1,.2,.3)); p*=17.;
      return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
    }
    float noise(vec3 p) {
      vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                     mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                     mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
    }
    mat2 turn(float a) { return mat2(cos(a),-sin(a),sin(a),cos(a)); }
    vec3 rotateQuaternion(vec3 p,vec4 q) { return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p); }
    void main() {
      vec3 p=aParticle.xyz;
      float t=uTime;
      float surface=noise(p*3.7+vec3(t*.09,-t*.075,t*.06));
      float detail=noise(p*9.+vec3(-t*.10,t*.06,t*.065));
      float flow=sin(p.y*5.+p.x*2.8+t*.32);
      p.xz=turn(flow*.11+surface*.12)*p.xz;
      p*=.92+(surface-.5)*.17+(detail-.5)*.065;
      p*=1.+max(0.,aParticle.w-.82)*1.15;
      p.yz=turn(-.15)*p.yz;
      p=rotateQuaternion(p,uOrientation);
      p.xy*=vec2(1.+uPressure*.035,1.-uPressure*.025);
      float lens=3.6/(3.6-p.z*.23);
      vec2 projected=p.xy*.94*lens;
      float front=smoothstep(-.8,.45,p.z);
      float rim=pow(1.-abs(p.z),1.5);
      float light=.40+.60*max(0.,dot(normalize(p),normalize(vec3(-.7,.65,1.))));
      float glow=0.; float trailAge=0.; float trailWeight=0.;
      for(int i=0;i<20;i++) {
        vec2 delta=projected-uTrails[i].xy;
        float influence=exp(-dot(delta,delta)*10.)*uTrails[i].z;
        glow=max(glow,influence);trailAge+=influence*(1.-uTrails[i].z);trailWeight+=influence;
      }
      glow=clamp(glow,0.,1.)*(.28+front*.72);
      // Reuse the sphere's own points: local impulses scatter them, then let them return.
      vec2 scatter=vec2(0.);
      float scattered=0.;
      for(int i=0;i<8;i++) {
        float age=t-uBursts[i].z;
        if(age>0. && age<1.8) {
          vec2 delta=projected-uBursts[i].xy;
          float influence=exp(-dot(delta,delta)*48.)*smoothstep(-.05,.55,p.z);
          float flight=smoothstep(0.,.32,age)*exp(-age*2.2)*(1.-smoothstep(1.2,1.8,age));
          float selected=smoothstep(.66,.86,aParticle.w);
          float amount=influence*flight*uBursts[i].w*uVisual.w;
          float angle=aParticle.w*73.+aParticle.x*19.;
          vec2 randomDirection=vec2(cos(angle),sin(angle));
          scatter+=(normalize(delta+vec2(.001))*.46+uBurstDirections[i]*.26+randomDirection*.18)*amount*(.05+selected*.95);
          scattered+=amount*selected;
        }
      }
      projected+=scatter;
      gl_Position=vec4(projected/1.24,0.,1.);
      vec3 violet=uBaseColor;
      vec3 lavender=mix(violet,vec3(1.),.30);
      vColor=mix(violet,lavender,light*.28+rim*.13);
      float cycle=mod(t,8.5);
      float wave=exp(-pow((p.y-(1.6-cycle*.48))/.26,2.));
      wave*=smoothstep(0.,.8,cycle)*(1.-smoothstep(6.8,8.5,cycle));
      vColor=mix(vColor,vec3(0.,.72,1.),wave*.90);
      vColor=mix(vColor,vec3(0.,.92,.74),wave*.80);
      vec3 trailColor=mix(uHoverColor,vec3(0.,.94,.73),smoothstep(.05,.65,trailAge/max(.001,trailWeight)));
      vColor=mix(vColor,trailColor,clamp(glow*1.35+scattered*.6,0.,1.));
      float dust=1.-smoothstep(.82,1.,aParticle.w)*.78;
      vAlpha=(.25+front*.72)*(.70+light*.30)*dust;
      vAlpha=min(1.,vAlpha+glow*.80+scattered*.8);
      vAlpha=clamp(vAlpha*uVisual.y,0.,1.);
      vGlow=clamp((glow+scattered*.65)*uVisual.z,0.,1.);
      gl_PointSize=(mix(.95,1.60,aParticle.w)*(.88+front*.22)+rim*.15+vGlow*6.5)*uPixelRatio*uVisual.x;
    }`;
  const fragmentSource=`
    precision mediump float;
    uniform mediump vec3 uHoverColor;
    varying vec3 vColor;
    varying float vAlpha;
    varying float vGlow;
    void main() {
      float radius=length(gl_PointCoord-vec2(.5));
      float coreRadius=mix(.50,.14,vGlow);
      float core=1.-smoothstep(coreRadius*.55,coreRadius,radius);
      float halo=exp(-radius*radius*16.)*(1.-smoothstep(.36,.50,radius));
      float alpha=vAlpha*max(core,halo*vGlow*.48);
      vec3 color=mix(vColor,min(vec3(1.),vColor*vec3(1.,1.15,1.12)),core*vGlow*.30);
      gl_FragColor=vec4(color,alpha);
    }`;
  function shader(type,source) {
    const item=gl.createShader(type); gl.shaderSource(item,source); gl.compileShader(item);
    if(!gl.getShaderParameter(item,gl.COMPILE_STATUS)){gl.deleteShader(item);return null;}
    return item;
  }
  function init() {
    if(initialized || failed)return;
    initialized=true;
    gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
    if(!gl){failed=true;staticFallback();return;}
    const vertex=shader(gl.VERTEX_SHADER,vertexSource),fragment=shader(gl.FRAGMENT_SHADER,fragmentSource);
    if(!vertex || !fragment){failed=true;return;}
    program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
    gl.deleteShader(vertex);gl.deleteShader(fragment);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){failed=true;return;}
    gl.useProgram(program);
    uniforms={time:gl.getUniformLocation(program,'uTime'),dpr:gl.getUniformLocation(program,'uPixelRatio'),orientation:gl.getUniformLocation(program,'uOrientation'),pressure:gl.getUniformLocation(program,'uPressure'),trails:gl.getUniformLocation(program,'uTrails[0]'),bursts:gl.getUniformLocation(program,'uBursts[0]'),burstDirections:gl.getUniformLocation(program,'uBurstDirections[0]')};
    uniforms.visual=gl.getUniformLocation(program,'uVisual');uniforms.baseColor=gl.getUniformLocation(program,'uBaseColor');uniforms.hoverColor=gl.getUniformLocation(program,'uHoverColor');
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const location=gl.getAttribLocation(program,'aParticle');gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    seedParticles();sizeCanvas();
  }
  function seedParticles() {
    const next=compact.matches?29000:58000;
    if(count===next || !gl || failed)return;
    count=next;
    const points=new Float32Array(count*4),goldenAngle=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<count;i++) {
      const y=1-(i+.5)/count*2,radius=Math.sqrt(1-y*y),angle=i*goldenAngle;
      const random=((Math.imul(i,1664525)+1013904223)>>>0)/4294967296;
      points[i*4]=Math.cos(angle)*radius;points[i*4+1]=y;points[i*4+2]=Math.sin(angle)*radius;points[i*4+3]=random;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
  }
  function sizeCanvas() {
    if(!size)return;
    // Stretch the existing bitmap while browser chrome moves; allocate once at rest.
    if(window.portfolioViewport?.resizing && canvas.width>1)return;
    const pixels=Math.round(size*dpr*overscan);
    if(canvas.width!==pixels || canvas.height!==pixels){canvas.width=pixels;canvas.height=pixels;}
    if(gl && !failed && !lost)gl.viewport(0,0,pixels,pixels);
  }
  function measure() {
    resizeFrame=0;
    const rect=stage.getBoundingClientRect();stageLeft=rect.left;stageTop=rect.top;
    const width=stage.clientWidth,height=width<=800?(window.portfolioViewport?.height||stage.clientHeight):Math.min(stage.clientHeight,innerHeight);
    dustScale=Math.min(devicePixelRatio||1,1.5);const dustWidth=Math.round(width*dustScale),dustHeight=Math.round(height*dustScale);
    if(!window.portfolioViewport?.resizing && (dustCanvas.width!==dustWidth || dustCanvas.height!==dustHeight)){dustCanvas.width=dustWidth;dustCanvas.height=dustHeight;}
    let aboutDiameter=clamp(width*.79,580,1140);
    if(width<=800 || height<=680)aboutDiameter=clamp(width*.90,440,650);
    if(width<=480)aboutDiameter=clamp(width*1.1,420,540);
    if(height<=720 && width>800)aboutDiameter=Math.min(width*.76,690);
    const contactTop=contacts.offsetTop,contactHeight=Math.max(1,height-contactTop-parseFloat(getComputedStyle(contacts).bottom||'0'));
    const intro=contacts.querySelector('.contact-intro'),links=contacts.querySelector('.contact-links');
    let diameter,centerY;
    if(width<=800){
      const introBottom=contactTop+(intro?.offsetTop||0)+(intro?.offsetHeight||110);
      const invite=document.querySelector('[data-preview-open]');
      const inviteStyle=invite&&getComputedStyle(invite),inviteBottom=parseFloat(inviteStyle?.bottom)||14;
      const floor=height-Math.max(20,inviteBottom+(invite?.offsetHeight||36)+12);
      // Links orbit over the sculpture, so their three rows no longer subtract
      // from its diameter. Keep the whole sculpture between copy and footer.
      const sphereTop=introBottom+30;
      const available=Math.max(120,floor-sphereTop-12);
      diameter=Math.min(width*.94,available);centerY=sphereTop+available/2;
      aboutDiameter=Math.min(width*1.12,height*.68);
    }
    else if(width>1100){diameter=Math.min(620,contactHeight*.84,width*.43);centerY=contactTop+contactHeight*.52;}
    else {
      const introHeight=intro?.offsetHeight||160,linksHeight=links?.offsetHeight||70,free=contactHeight-introHeight-linksHeight;
      diameter=Math.max(170,Math.min(width*.82,free-40));centerY=contactTop+introHeight+free/2;
    }
    const aboutCopy=about.querySelector('.about-columns');
    const aboutCopyBottom=about.offsetTop+aboutCopy.offsetTop+aboutCopy.offsetHeight;
    // On a phone, the sculpture begins just after the copy instead of following
    // the viewport bottom and leaving a growing empty band on taller screens.
    geometry.about={x:width/2,y:width<=800?aboutCopyBottom+60+aboutDiameter/2:height+aboutDiameter/6,diameter:aboutDiameter};
    geometry.contacts={x:width/2,y:centerY,diameter};
    size=Math.max(aboutDiameter,diameter);dpr=Math.min(devicePixelRatio||1,size>900?1.25:1.5);
    shell.style.width=`${size}px`;shell.style.height=`${size}px`;sizeCanvas();
    if(gl && !failed && !lost)seedParticles();
  }
  function place() {
    if(!position)return;
    shell.style.transform=`translate3d(${(position.x-size/2).toFixed(2)}px,${(position.y-size/2).toFixed(2)}px,0) scale(${(position.diameter/size).toFixed(5)})`;
  }
  function resize() {
    if(!mode){resizeFrame=0;return;}
    measure();transition=null;position=targetPose();place();if(initialized)draw();
  }
  function staticFallback() {
    if(gl)return;
    const context=canvas.getContext('2d');if(!context)return;
    sizeCanvas();context.clearRect(0,0,canvas.width,canvas.height);
    const n=10000,golden=Math.PI*(3-Math.sqrt(5)),width=canvas.width;
    const [qx,qy,qz,qw]=orientation;
    for(let i=0;i<n;i++) {
      const y=1-(i+.5)/n*2,ring=Math.sqrt(1-y*y),a=i*golden;
      const x=Math.cos(a)*ring,z=Math.sin(a)*ring;
      const tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);
      const px=(x+qw*tx+qy*tz-qz*ty)*.89,py=(y+qw*ty+qz*tx-qx*tz)*.89,rz=z+qw*tz+qx*ty-qy*tx;
      let glow=0;for(let j=0;j<20;j++)glow+=Math.exp(-((px-trails[j*3])**2+(py-trails[j*3+1])**2)*10)*trails[j*3+2];
      context.globalAlpha=Math.min(1,(.22+Math.max(0,rz)*.6)*.8*visual.brightness);context.fillStyle=glow>.24?visual.hoverColor:visual.baseColor;
      context.fillRect(width*(.5+px*.5/overscan),width*(.5-py*.5/overscan),dpr*visual.pointSize,dpr*visual.pointSize);
    }
  }
  function draw() {
    if(failed){staticFallback();frames++;publish();return;}
    if(!gl || lost)return;
    const pointScale=Math.pow(size/(position?.diameter||size),.65);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(uniforms.time,elapsed);gl.uniform1f(uniforms.dpr,dpr*pointScale);
    gl.uniform4f(uniforms.visual,visual.pointSize,visual.brightness,visual.glow,visual.scatter);gl.uniform3fv(uniforms.baseColor,baseChannels);gl.uniform3fv(uniforms.hoverColor,hoverChannels);
    gl.uniform4fv(uniforms.orientation,orientation);gl.uniform1f(uniforms.pressure,pressure);
    gl.uniform3fv(uniforms.trails,trails);gl.uniform4fv(uniforms.bursts,bursts);gl.uniform2fv(uniforms.burstDirections,burstDirections);gl.drawArrays(gl.POINTS,0,count);frames++;publish();
  }
  function tick(now) {
    frame=0;
    if(!active() || (!moving() && !transition)){lastTime=0;return;}
    if(lastTime && now-lastTime<15.5){frame=requestAnimationFrame(tick);return;}
    const dt=lastTime?Math.min(50,now-lastTime):16.67;lastTime=now;
    if(transition) {
      const progress=clamp((now-transition.started)/transition.duration,0,1),ease=1-(1-progress)**4;
      position={};for(const key of ['x','y','diameter'])position[key]=transition.from[key]+(transition.to[key]-transition.from[key])*ease;
      place();if(progress===1)transition=null;
    }else if((mode==='about' || mode==='contacts') && moving()){
      const target=targetPose(),blend=1-Math.exp(-dt/140);
      for(const key of ['x','y','diameter'])position[key]+=(target[key]-position[key])*blend;
      place();
    }
    if(moving()) {
      updateContactMotion(now);
      const sphereDt=dt*contactMotion;
      if(mode==='contacts' && !drag){
        const next=contactScrollRotation+(contactProgress*1.3-contactScrollRotation)*(1-Math.exp(-sphereDt/140));
        rotateByAxis([.22,1,.06],next-contactScrollRotation);contactScrollRotation=next;
      }
      elapsed+=dt/1000;
      if(!drag){
        rotateByAxis(angularVelocity,Math.hypot(...angularVelocity)*sphereDt/1000);
        const damping=Math.exp(-dt/600);angularVelocity=angularVelocity.map(value=>value*damping);
        rotateByAxis([0,1,0],sphereDt*.000055*visual.rotationSpeed);
      }
      pressure+=((drag?1:0)-pressure)*(1-Math.exp(-dt/160));
      hoverStrength+=((hoverInside?1:0)-hoverStrength)*(1-Math.exp(-dt/220));
      for(let i=2;i<trails.length;i+=3)trails[i]*=Math.exp(-dt/1200);
      if(hoverInside)trails[2]=Math.max(trails[2],hoverStrength);
    }
    drawDust(dt);draw();if(moving() || transition)frame=requestAnimationFrame(tick);
  }
  function wake(){if(active() && moving() && !failed && !frame)frame=requestAnimationFrame(tick);}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;}
  function endDrag(event) {
    if(!drag || (event && drag.id!==event.pointerId))return;
    const id=drag.id,rest=Math.max(0,performance.now()-drag.time-50);angularVelocity=angularVelocity.map(value=>value*Math.exp(-rest/150));drag=null;shell.classList.remove('is-dragging');
    document.documentElement.classList.remove('is-sphere-dragging');
    if(shell.hasPointerCapture(id))shell.releasePointerCapture(id);
    if(!moving()){pressure=0;draw();}
  }
  function sync() {
    syncQueued=false;
    const next=contacts.classList.contains('is-visible') && !contacts.inert?'contacts':about.classList.contains('is-visible') && !about.inert?'about':'';
    if(next!=='contacts'){contactHover=contactFocus=null;contactMotion=contactMotionFrom=contactMotionTarget=1;contactScrollRotation=0;}
    if(!next || document.hidden){if(!next){hoverInside=false;hoverStrength=0;lastHover=null;mode='';transition=null;shell.classList.remove('is-visible');endDrag();}clearDust();publish();stop();return;}
    const previous=mode;mode=next;measure();init();shell.dataset.screen=next;shell.classList.add('is-visible');
    if(previous && previous!==next && position && moving() && !failed)transition={from:{...position},to:targetPose(),started:performance.now(),duration:900};
    else if(!transition || previous!==next || !moving()){transition=null;position=targetPose();place();}
    if(!moving())clearDust();draw();if(moving() && !failed)wake();else stop();
  }
  function queueSync(){if(!syncQueued){syncQueued=true;queueMicrotask(sync);}}
  addEventListener('portfolio-navigation',event=>{
    if(event.detail?.id==='about'){aboutProgress=clamp(event.detail.progress,0,1);if(mode==='about')wake();}
    if(event.detail?.id==='contacts'){contactProgress=clamp(event.detail.progress,0,1);if(mode==='contacts')wake();}
  });
  function localPointer(event) {
    if(!position)return {x:0,y:0};
    return {x:(event.clientX-stageLeft-position.x)/(position.diameter*.5),y:-(event.clientY-stageTop-position.y)/(position.diameter*.5)};
  }
  function illuminate(event,force=false) {
    const local=localPointer(event);
    if(local.x*local.x+local.y*local.y>1.18){lastHover=null;hoverInside=false;return;}
    hoverInside=true;if(!moving())hoverStrength=1;
    const now=performance.now();
    if(moving() && lastHover) {
      const dx=local.x-lastHover.x,dy=local.y-lastHover.y,distance=Math.hypot(dx,dy),dt=Math.max(8,now-lastHover.time);
      if(distance>.003 && now-lastBurstTime>38) {
        const slot=burstIndex++%8;bursts.set([local.x,local.y,elapsed,clamp(distance/dt*260,.16,1.1)*hoverStrength],slot*4);
        burstDirections.set([dx/distance,dy/distance],slot*2);lastBurstTime=now;burstCount++;
        emitDust(local,dx,dy,clamp(distance/dt*260,.2,1.2));
      }
    }
    lastHover={...local,time:now};
    if(force || now-lastTrailTime>55){trails.copyWithin(3,0,57);trails[0]=local.x;trails[1]=local.y;trails[2]=hoverStrength;lastTrailTime=now;}
    else {trails[0]=local.x;trails[1]=local.y;trails[2]=hoverStrength;}
    if(!moving() || failed)draw();else wake();
  }
  shell.addEventListener('pointerdown',event=>{
    if(!active() || drag || (event.pointerType==='mouse' && event.button!==0))return;
    const local=localPointer(event);if(local.x*local.x+local.y*local.y>1)return;
    drag={id:event.pointerId,point:trackball(local),inside:local.x*local.x+local.y*local.y<=.81,x:event.clientX,y:event.clientY,time:performance.now()};angularVelocity=[0,0,0];
    shell.setPointerCapture(event.pointerId);shell.classList.add('is-dragging');document.documentElement.classList.add('is-sphere-dragging');illuminate(event,true);
  });
  function moveDrag(event) {
    if(!active() || !drag || event.pointerId!==drag.id)return;
      const now=performance.now(),dt=Math.max(8,now-drag.time),local=localPointer(event),point=trackball(local);
      const inside=local.x*local.x+local.y*local.y<=.81;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      // Outside the trackball, continue with screen-space rolling instead of clamping to its rim.
      let delta=inside && drag.inside ? turnBetween(drag.point,point) : quaternionFromAxis([dy,dx,0],Math.hypot(dx,dy)/(position.diameter*.5));
      const rawSine=Math.hypot(delta[0],delta[1],delta[2]);delta=quaternionFromAxis(delta.slice(0,3),2*Math.atan2(rawSine,delta[3])*rotationResponse);
      orientation=normalizeQuaternion(multiplyQuaternion(delta,orientation));
      const sine=Math.hypot(delta[0],delta[1],delta[2]);
      if(sine>.00001){
        const speed=Math.min(2.2,2*Math.atan2(sine,delta[3])*1000/dt);
        angularVelocity=angularVelocity.map((value,index)=>value*.35+delta[index]/sine*speed*.65);
      }
      drag.point=point;drag.inside=inside;drag.x=event.clientX;drag.y=event.clientY;drag.time=now;
      if(!inside && Math.hypot(dx,dy)>1)emitDust(local,dx,-dy,Math.min(1.2,Math.hypot(dx,dy)/dt*.1));
    illuminate(event);
    if(!moving() || failed)draw();
  }
  shell.addEventListener('pointermove',event=>{if(active() && !drag)illuminate(event);},{passive:true});
  window.addEventListener('pointermove',moveDrag,{passive:true});
  ['pointerup','pointercancel'].forEach(name=>window.addEventListener(name,endDrag));
  shell.addEventListener('lostpointercapture',endDrag);
  shell.addEventListener('pointerleave',()=>{if(!drag){lastHover=null;hoverInside=false;}},{passive:true});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;stop();});
  canvas.addEventListener('webglcontextrestored',()=>{gl=null;program=null;buffer=null;uniforms=null;initialized=false;failed=false;lost=false;count=0;if(mode)sync();});
  const observer=new MutationObserver(queueSync);[about,contacts].forEach(panel=>observer.observe(panel,{attributes:true,attributeFilter:['class','inert']}));
  const resizeObserver=new ResizeObserver(()=>{if(mode && !resizeFrame)resizeFrame=requestAnimationFrame(resize);});resizeObserver.observe(stage);
  [about,about.querySelector('.about-columns'),contacts.querySelector('.contact-intro'),contacts.querySelector('.contact-links')].filter(Boolean).forEach(element=>resizeObserver.observe(element));
  addEventListener('resize',()=>{if(mode && !resizeFrame)resizeFrame=requestAnimationFrame(resize);});
  addEventListener('portfolio-viewport-settled',()=>{if(mode)resize();});
  addEventListener('blur',()=>{endDrag();lastHover=null;hoverInside=false;contactHover=contactFocus=null;refreshContactMotion();});document.addEventListener('visibilitychange',queueSync);
  motion?.addEventListener('change',queueSync);reduced.addEventListener('change',queueSync);
  compact.addEventListener('change',()=>{if(active() && gl){seedParticles();draw();}});
  document.fonts.ready.then(()=>{if(mode)resize();});
  // Read-only diagnostics verify both persistence and no rendering offscreen.
  window.sphereVisualDefaults={...visual};
  window.getSphereVisualSettings=()=>({...visual});
  window.setSphereVisualSettings=values=>{
    for(const [key,min,max] of [['pointSize',.4,1.8],['brightness',.4,1.8],['glow',0,1.8],['rotationSpeed',0,2],['scatter',0,1.8]]){
      if(Number.isFinite(values?.[key]))visual[key]=clamp(values[key],min,max);
    }
    for(const key of ['baseColor','hoverColor'])if(/^#[\da-f]{6}$/i.test(values?.[key]||''))visual[key]=values[key];
    baseChannels=colorChannels(visual.baseColor);hoverChannels=colorChannels(visual.hoverColor);dustSprites=makeDustSprites();
    if(!visual.scatter)clearDust();if(active() && initialized)draw();wake();return {...visual};
  };
  window.aboutSphereSnapshot=()=>({initialized,active:active(),screen:mode,animating:!!frame,transitioning:!!transition,frames,particles:count,diameter:position?.diameter||0,visibleFraction:mode==='contacts'?1:1/3,renderer:gl&&!failed?'webgl':failed?'static':'pending',orientation:[...orientation],rotation:[2*Math.atan2(orientation[1],orientation[3]),2*Math.atan2(orientation[0],orientation[3]),2*Math.atan2(orientation[2],orientation[3])],velocity:[angularVelocity[1],angularVelocity[0]],dragging:!!drag,contactMotionScale:contactMotion,contactLinkPaused:contactMotionTarget===0,hover:trails[2],hoverStrength,hoverInside,bursts:burstCount,activeBursts:Array.from({length:8},(_,i)=>elapsed-bursts[i*4+2]).filter(age=>age>=0&&age<1.8).length,dust:dustCount,dustEmitted,resistance:1-rotationResponse,visual:{...visual},colorPhase:(elapsed%8.5)/8.5,position:position?{...position}:null});
  sync();
})();
