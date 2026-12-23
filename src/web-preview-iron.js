(() => {
  'use strict';
  // Iron-filings interaction reference: https://www.hipuku.dev/snippets#iron-filings
  // A tangent field on a sphere replaces the reference's flat needle grid.
  const preview=document.getElementById('web-preview');
  const canvas=preview?.querySelector('.preview-iron-canvas');
  if(!canvas)return;
  const context=canvas.getContext('2d',{alpha:true});
  if(!context)return;
  const browser=preview.querySelector('.web-preview-browser'),surface=canvas.parentElement;
  const motion=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  let width=0,height=0,radius=1,spacing=6,needles=[];
  let frame=0,previousTime=0,lastPaint=0,elapsed=0,frames=0,pointer=null;
  let pole={x:0,y:0};
  const visible=()=>preview.classList.contains('is-visible')&&!preview.inert&&!document.hidden;
  const moving=()=>visible()&&!reduced.matches&&(!motion||motion.checked);
  const shimmerPalette=[[183,160,255],[140,207,255],[163,240,212],[219,178,255],[226,221,255]];
  function shimmerColor(position){
    const phase=((position+elapsed*.055)%1)*shimmerPalette.length;
    const index=Math.floor(phase),mix=(1-Math.cos((phase-index)*Math.PI))/2;
    const from=shimmerPalette[index],to=shimmerPalette[(index+1)%shimmerPalette.length];
    return 'rgb('+from.map((channel,i)=>Math.round(channel+(to[i]-channel)*mix)).join(',')+')';
  }

  function measure(){
    width=surface.clientWidth;height=surface.clientHeight;
    if(width<1||height<1)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    radius=width/2;spacing=width/60;needles=[];
    for(let row=0,y=spacing/2;y<height+spacing;y+=spacing,row++){
      for(let x=spacing/2+(row%2)*spacing/2;x<width;x+=spacing){
        const sx=(x-radius)/radius,sy=(y-radius)/radius,d=sx*sx+sy*sy;
        if(d>=.998)continue;
        const z=Math.sqrt(1-d),angle=Math.atan2(sy,sx)+Math.PI/2;
        needles.push({x,y,sx,sy,z,nx:Math.cos(angle),ny:Math.sin(angle)});
      }
    }
    paint(1);sync();
  }

  function paint(dt){
    if(!width||!height)return;
    const desired=pointer||{
      x:radius+Math.sin(elapsed*.52)*radius*.57,
      y:radius*.30+Math.cos(elapsed*.41)*radius*.18
    };
    const blend=1-Math.exp(-dt/180);
    if(!frames){pole={...desired};}
    else {pole.x+=(desired.x-pole.x)*blend;pole.y+=(desired.y-pole.y)*blend;}
    const px=(pole.x-radius)/radius,py=(pole.y-radius)/radius;
    const pz=Math.sqrt(Math.max(.04,1-px*px-py*py));
    const turn=1-Math.exp(-dt/145);
    context.clearRect(0,0,width,height);
    context.lineCap='round';context.lineWidth=Math.max(.5,width/650);
    for(const needle of needles){
      // Project the attraction vector onto the local surface tangent.
      const dx=px-needle.sx,dy=py-needle.sy,dz=pz-needle.z;
      const normal=dx*needle.sx+dy*needle.sy+dz*needle.z;
      let tx=dx-normal*needle.sx,ty=dy-normal*needle.sy;
      const length=Math.hypot(tx,ty);
      if(length>.0001){
        tx/=length;ty/=length;
        // Needles are axes: reverse equivalent directions before interpolation.
        if(tx*needle.nx+ty*needle.ny<0){tx=-tx;ty=-ty;}
        needle.nx+=(tx-needle.nx)*turn;needle.ny+=(ty-needle.ny)*turn;
        const magnitude=Math.hypot(needle.nx,needle.ny)||1;
        needle.nx/=magnitude;needle.ny/=magnitude;
      }
      const distance=Math.hypot(needle.x-pole.x,needle.y-pole.y)/radius;
      const influence=Math.exp(-distance*distance*4.5);
      const half=spacing*(.44+influence*.39)*(.65+needle.z*.35);
      const alpha=(.18+.56*needle.z)*(.6+.4*influence);
      context.strokeStyle=`rgba(255,255,255,${alpha.toFixed(3)})`;
      context.beginPath();
      context.moveTo(needle.x-needle.nx*half,needle.y-needle.ny*half);
      context.lineTo(needle.x+needle.nx*half,needle.y+needle.ny*half);
      context.stroke();
    }
    // Colour only the needle mask; the sphere background stays transparent.
    const angle=elapsed*.24,reach=width*.55;
    const cx=width*(.5+Math.sin(elapsed*.31)*.08),cy=height*.5;
    const gradient=context.createLinearGradient(cx-Math.cos(angle)*reach,cy-Math.sin(angle)*reach,cx+Math.cos(angle)*reach,cy+Math.sin(angle)*reach);
    for(let stop=0;stop<=8;stop++)gradient.addColorStop(stop/8,shimmerColor(stop/8));
    context.save();
    context.globalCompositeOperation='source-in';context.fillStyle=gradient;
    context.fillRect(0,0,width,height);context.restore();
    frames++;
  }

  function tick(now){
    frame=0;if(!moving()){previousTime=0;return;}
    if(!previousTime)previousTime=now-32;
    if(now-lastPaint>=32){
      const dt=Math.min(80,now-previousTime);previousTime=now;lastPaint=now;
      elapsed+=dt/1000;paint(dt);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(moving()){
      if(!frame){previousTime=0;frame=requestAnimationFrame(tick);}
    }else{
      cancelAnimationFrame(frame);frame=0;previousTime=0;
      if(visible())paint(160);
    }
  }
  browser.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||!moving())return;
    const rect=canvas.getBoundingClientRect();
    pointer={x:clamp((event.clientX-rect.left)/rect.width,0,1)*width,y:clamp((event.clientY-rect.top)/rect.height,0,1)*height};
  },{passive:true});
  browser.addEventListener('pointerleave',()=>{pointer=null;});
  new ResizeObserver(measure).observe(surface);
  new MutationObserver(sync).observe(preview,{attributes:true,attributeFilter:['class','inert']});
  motion?.addEventListener('change',sync);reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.previewIronFilingsSnapshot=()=>({active:moving(),frames,needles:needles.length,width,height,pole:{...pole},elapsed});
  measure();
})();
