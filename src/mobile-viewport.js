(() => {
  'use strict';
  const mobile=matchMedia('(max-width:800px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const state=window.portfolioViewport={height:innerHeight,scrollHeight:innerHeight,resizing:false};
  let width=innerWidth,target=innerHeight,frame=0,last=0;
  const publish=()=>document.documentElement.style.setProperty('--mobile-viewport-height',state.height.toFixed(2)+'px');
  function finish(){state.resizing=false;last=0;dispatchEvent(new Event('portfolio-viewport-settled'));}
  function tick(now){
    frame=0;const dt=last?Math.min(50,now-last):16.67;last=now;
    state.height+=(target-state.height)*(1-Math.exp(-dt/85));
    if(Math.abs(target-state.height)<.35){state.height=target;publish();finish();return;}
    publish();frame=requestAnimationFrame(tick);
  }
  function resize(){
    target=innerHeight;
    if(!mobile.matches || width!==innerWidth){
      width=innerWidth;cancelAnimationFrame(frame);frame=0;
      state.height=state.scrollHeight=target;publish();finish();return;
    }
    if(target===state.height)return;
    state.resizing=true;
    if(reduced.matches){cancelAnimationFrame(frame);frame=0;state.height=target;publish();finish();}
    else if(!frame)frame=requestAnimationFrame(tick);
  }
  publish();addEventListener('resize',resize,{passive:true});
  reduced.addEventListener('change',resize);
})();
