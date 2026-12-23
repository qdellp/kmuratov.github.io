(() => {
  'use strict';
  const stage=document.getElementById('stage'),screen=document.getElementById('web-preview');if(!stage||!screen)return;
  const canvas=document.createElement('canvas');canvas.className='preview-gradient-background';canvas.setAttribute('aria-hidden','true');stage.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:false}),motion=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!ctx)return;
  const palette=[[72,40,112],[48,61,114],[105,80,137]];
  let image,axes,frame=0,last=0,lastPaint=0,elapsed=0,frames=0;
  const visible=()=>screen.classList.contains('is-visible');
  const moving=()=>visible()&&!document.hidden&&!reduced.matches&&(!motion||motion.checked);
  function resize(){if(window.portfolioViewport?.resizing)return;canvas.width=stage.clientWidth<600?112:192;canvas.height=Math.max(64,Math.min(320,Math.round(canvas.width*stage.clientHeight/Math.max(1,stage.clientWidth))));image=ctx.createImageData(canvas.width,canvas.height);axes=palette.map(()=>({x:new Float64Array(canvas.width),y:new Float64Array(canvas.height)}));paint();}
  function paint(){
    const w=canvas.width,h=canvas.height,t=elapsed/18000*Math.PI*2;
    // Closed orbits give identical position and velocity at both ends of the loop.
    const centers=palette.map((_,i)=>{const angle=t+i*Math.PI*2/3;return[.5+Math.cos(angle)*.8,.5+Math.sin(angle)*.95];});
    centers.forEach(([cx,cy],i)=>{
      for(let x=0;x<w;x++)axes[i].x[x]=Math.exp(-((x/(w-1)-cx)**2/.68)*2.2);
      for(let y=0;y<h;y++)axes[i].y[y]=Math.exp(-((y/(h-1)-cy)**2/.49)*2.2);
    });
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=axes[0].x[x]*axes[0].y[y],b=axes[1].x[x]*axes[1].y[y],c=axes[2].x[x]*axes[2].y[y],total=a+b+c,p=(y*w+x)*4;
      for(let channel=0;channel<3;channel++)image.data[p+channel]=Math.round((palette[0][channel]*a+palette[1][channel]*b+palette[2][channel]*c)/total);
      image.data[p+3]=255;
    }
    ctx.putImageData(image,0,0);frames++;
  }
  function tick(now){frame=0;if(!moving()){last=0;return;}elapsed=(elapsed+(last?Math.min(64,now-last):0))%18000;last=now;if(now-lastPaint>=40){paint();lastPaint=now;}frame=requestAnimationFrame(tick);}
  function sync(){canvas.classList.toggle('is-visible',visible());if(moving()){if(!frame){last=0;frame=requestAnimationFrame(tick);}}else{cancelAnimationFrame(frame);frame=0;last=0;if(visible())paint();}}
  new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['class']});
  motion?.addEventListener('change',sync);reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);addEventListener('resize',resize);
  window.previewGradientSnapshot=()=>({active:moving(),visible:visible(),elapsed,frames,period:18000,width:canvas.width,height:canvas.height});
  addEventListener('portfolio-viewport-settled',resize);
  resize();sync();
})();
