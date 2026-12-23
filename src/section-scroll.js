(() => {
  'use strict';
  const stage=document.getElementById('stage'),rail=document.getElementById('section-dots');
  const buttons=[...rail?.querySelectorAll('button')||[]];
  if(!stage || !buttons.length)return;
  rail.classList.add('section-scroll');rail.setAttribute('aria-label','Разделы и прогресс страницы');
  buttons.forEach(button=>{
    const ring=document.createElementNS('http://www.w3.org/2000/svg','svg');
    ring.classList.add('section-progress-ring');ring.setAttribute('viewBox','0 0 36 36');ring.setAttribute('aria-hidden','true');
    ring.innerHTML='<circle class="section-progress-track" cx="18" cy="18" r="16"/><circle class="section-progress-stroke" cx="18" cy="18" r="16" pathLength="1"/>';
    button.append(ring);
  });
  let pulseTimer=0,pulsing=null;
  rail.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button || innerWidth>800)return;
    clearTimeout(pulseTimer);pulsing?.classList.remove('is-orb-pulsing');
    pulsing=button;button.classList.add('is-orb-pulsing');
    pulseTimer=setTimeout(()=>{button.classList.remove('is-orb-pulsing');pulsing=null;},500);
  });
  let current=-1;
  function update(state){
    if(!state)return;
    if(current!==state.index){
      current=state.index;
      buttons.forEach(button=>button.style.removeProperty('--section-progress'));
    }
    buttons[current].style.setProperty('--section-progress',state.progress.toFixed(4));
  }
  rail.addEventListener('keydown',event=>{
    let next=buttons.indexOf(event.target.closest('button'));if(next<0)return;
    if(['ArrowDown','ArrowRight'].includes(event.key))next++;
    else if(['ArrowUp','ArrowLeft'].includes(event.key))next--;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=buttons.length-1;
    else return;
    event.preventDefault();const button=buttons[Math.max(0,Math.min(buttons.length-1,next))];button.click();button.focus({preventScroll:true});
  });
  addEventListener('portfolio-navigation',event=>update(event.detail));update(window.portfolioNavigationSnapshot?.());
})();
