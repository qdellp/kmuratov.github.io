(() => {
  'use strict';
  const hero=document.getElementById('hero'),stage=document.getElementById('stage'),root=document.documentElement;
  if(!hero||!stage)return;
  const motion=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cursor=document.createElement('div');cursor.className='hero-demo-cursor';cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<svg class="demo-arrow" viewBox="0 0 30 34"><path d="M4 2v25l6.2-6.4 4.8 10.2 4.1-2.1-4.9-9.9H24Z"/></svg><svg class="demo-hand" viewBox="0 0 30 34"><path d="m9 26-4-6-2-3q-1-2 1-3 1-1 3 1l1 1v-6q0-2 2-2t2 2V8q0-2 2-2t2 2v1q0-2 2-2t2 2v2q0-2 2-2t2 2v8q0 4-3 7v4H10v-4Z"/><path d="M12 11v5m4-5v5m4-3v4M10 26h11"/></svg>';stage.append(cursor);
  let done=false,running=false,frame=0,started=0,target=null,center=null,entry=null,origin=null,lastPoint=null,pressed=false,released=false,cycle=0;
  const enabled=()=>!reduced.matches&&(!motion||motion.checked)&&!document.hidden&&!hero.hidden&&!hero.classList.contains('is-offscreen')&&!stage.classList.contains('is-leaving-hero');
  const clamp=v=>Math.max(0,Math.min(1,v));
  // Quintic easing has zero speed and acceleration at both ends of each movement.
  const ease=v=>{v=clamp(v);return v*v*v*(v*(v*6-15)+10);};
  const arc=(from,to,p,bend)=>{const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy)||1,bow=4*p*(1-p)*bend;return{x:from.x+dx*p-dy/length*bow,y:from.y+dy*p+dx/length*bow};};
  function point(x,y,hand=false){lastPoint={x,y};cursor.style.transform=`translate3d(${x-(hand?13:3.5)}px,${y-(hand?16:1.8)}px,0)`;dispatchEvent(new CustomEvent('hero-demo-pointer',{detail:{active:true,x,y}}));}
  function pause(final=false){cancelAnimationFrame(frame);frame=0;window.heroIllustrationDemo?.clear();running=false;done=done||final;cursor.classList.remove('is-visible','is-grabbing');dispatchEvent(new CustomEvent('hero-demo-pointer',{detail:{active:false}}));}
  function beginCycle(now){
    const targets=[...hero.querySelectorAll('.system-scene.is-active [data-glass-node]')];if(!targets.length)return false;
    window.heroIllustrationDemo.clear();target=targets[0];cycle++;
    const rect=target.getBoundingClientRect();entry={x:rect.left+rect.width*.24,y:rect.top+rect.height*.28};center={x:rect.left+rect.width*.66,y:rect.top+rect.height*.34};origin=lastPoint||{x:Math.max(30,entry.x-210),y:Math.max(130,entry.y-105)};
    pressed=released=false;started=now;cursor.classList.remove('is-grabbing');return true;
  }
  function retreat(now){window.heroIllustrationDemo.clear();released=true;origin=lastPoint||center;started=now-3050;cursor.classList.remove('is-grabbing');}
  function tick(now){
    frame=0;if(!running)return;
    if(!enabled()){pause(hero.hidden||hero.classList.contains('is-offscreen')||stage.classList.contains('is-leaving-hero'));return;}
    if(!target.closest('.system-scene')?.classList.contains('is-active')){pause(true);return;}
    const t=now-started,api=window.heroIllustrationDemo;
    if(t<1000){const p=ease(t/1000),{x,y}=arc(origin,entry,p,-42);point(x,y);const r=target.getBoundingClientRect();if(x>r.left+r.width*.1&&x<r.left+r.width*.9&&y>r.top+r.height*.1&&y<r.top+r.height*.9)api.hover(target,x,y);}
    else if(t<1700){const p=ease((t-1000)/700),r=target.getBoundingClientRect();center={x:r.left+r.width*(.24+.42*p),y:r.top+r.height*(.28+.06*p)};point(center.x,center.y);api.hover(target,center.x,center.y);}
    else if(t<3050){
      if(!pressed){pressed=true;if(!api.press(center.x,center.y)){retreat(now);frame=requestAnimationFrame(tick);return;}cursor.classList.add('is-grabbing');}
      const p=ease((t-1700)/1100),dragPoint=arc(center,{x:center.x+Math.min(145,innerWidth*.13),y:center.y+78},p,24),offset=api.drag(dragPoint.x,dragPoint.y);
      if(!offset){retreat(now);frame=requestAnimationFrame(tick);return;}point(center.x+offset.x,center.y+offset.y,true);
    }else if(t<4050){
      if(!released){released=true;api.release();cursor.classList.remove('is-grabbing');origin=lastPoint||center;}
      const p=ease((t-3050)/1000),dx=origin.x+110>innerWidth-24?-90:90,away=arc(origin,{x:origin.x+dx,y:origin.y+42},p,-22);point(away.x,away.y);if(t>=3800)cursor.classList.remove('is-visible');
    }else{pause(true);return;}
    frame=requestAnimationFrame(tick);
  }
  function start(){if(done||running||!enabled()||!window.heroIllustrationDemo)return;if(!beginCycle(performance.now()))return;running=true;point(origin.x,origin.y);cursor.classList.add('is-visible');frame=requestAnimationFrame(tick);}
  function ready(){return !root.classList.contains('hero-intro-pending')&&!root.classList.contains('site-loading');}
  addEventListener('hero-intro-finished',start);if(ready())start();
  // The illustration controller gives real drags priority; ordinary mouse movement
  // never hides the demonstration cursor or changes its independent trajectory.
  addEventListener('presentation-progress',event=>{if(event.detail.active||event.detail.progress>=.999)pause(true);});
  addEventListener('resize',()=>{if(running)pause(true);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(ready())start();});
  const syncMotion=()=>{if(!enabled())pause();else if(ready())start();};
  motion?.addEventListener('change',syncMotion);reduced.addEventListener('change',syncMotion);
  window.heroDemoSnapshot=()=>({done,running,pressed,released,pending:false,cycle,target:target?.dataset.glassNode||null});
})();
