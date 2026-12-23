(() => {
  'use strict';
  const about=document.getElementById('about');if(!about)return;
  const experience={
    unitess:['Unitess','UX/UI-дизайнер','2025 - сейчас','https://unitess.ru/'],
    geex:['Geex-Arts','UX/UI-дизайнер','2025 - 2026','https://geex-arts.com/'],
    axgrid:['AxGrid','UI/UX-дизайнер','2024 - 2025','https://axgrid.com/'],
    moyabron:['Моя Бронь','UI/UX-дизайнер','2024','https://moyabron.ru/'],
    talentum:['Talentum','Графический дизайнер','2024 - 2025','https://talentum.id/'],
    croc:['КРОК','Системный администратор Linux','2023 - 2024','https://www.croc.ru/']
  };
  const tooltip=document.createElement('div');tooltip.className='company-experience overlay-surface';tooltip.id='company-experience';
  // This popover contains a link, so expose it as a non-modal dialog.
  tooltip.setAttribute('role','dialog');tooltip.setAttribute('aria-labelledby','company-experience-title');tooltip.hidden=true;
  const content=document.createElement('div');content.className='overlay-content';
  const company=document.createElement('strong'),role=document.createElement('span'),dates=document.createElement('span'),link=document.createElement('a');
  company.id='company-experience-title';dates.className='company-experience-dates';
  link.className='company-experience-link';link.textContent='Сайт компании ↗';link.target='_blank';link.rel='noopener noreferrer';
  content.append(company,role,dates,link);tooltip.append(content);document.body.append(tooltip);
  [...content.children].forEach(item=>item.classList.add('overlay-item'));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)'),motion=document.getElementById('motion');
  const animated=()=>!reduced.matches && (!motion || motion.checked);
  let active=null,frame=0,hideTimer=0,version=0,desired=false,exitAnimation=null,restoringFocus=false;
  const held=()=>tooltip.matches(':hover') || (tooltip.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) || active?.matches(':hover,:focus-visible');
  function place(){
    frame=0;if(!active)return;
    const rect=active.getBoundingClientRect(),box=tooltip.getBoundingClientRect(),gap=12;
    const headerBottom=document.querySelector('.site-header').getBoundingClientRect().bottom;
    const above=rect.top-box.height-gap>=headerBottom+10;
    tooltip.dataset.overlaySide=above?'above':'below';tooltip.style.setProperty('--overlay-origin',above?'50% 100%':'50% 0');
    [...content.children].forEach((item,index)=>item.style.setProperty('--overlay-order',String(above?content.children.length-index-1:index)));
    tooltip.style.left=Math.max(12,Math.min(innerWidth-box.width-12,rect.left+(rect.width-box.width)/2))+'px';
    tooltip.style.top=Math.max(headerBottom+10,Math.min(innerHeight-box.height-12,above?rect.top-box.height-gap:rect.bottom+gap))+'px';
    frame=requestAnimationFrame(place);
  }
  function close(restoreFocus=false){
    clearTimeout(hideTimer);if(!active || !desired)return;
    desired=false;const token=++version,button=active;
    button.setAttribute('aria-expanded','false');exitAnimation?.cancel();
    function finish(){
      if(token!==version || desired)return;
      tooltip.hidden=true;tooltip.classList.remove('is-open');exitAnimation?.cancel();exitAnimation=null;
      active=null;cancelAnimationFrame(frame);dispatchEvent(new CustomEvent('portfolio-experience',{detail:{open:false}}));
      if(restoreFocus){restoringFocus=true;button.focus({preventScroll:true});restoringFocus=false;}
    }
    if(!animated()){finish();return;}
    exitAnimation=tooltip.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:tooltip.dataset.overlaySide==='above'?'0 7px':'0 -7px'}],{duration:180,easing:'ease',fill:'both'});
    exitAnimation.finished.then(finish,()=>{});
  }
  function scheduleClose(){clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!held())close();},280);}
  function show(button,key){
    clearTimeout(hideTimer);if(active===button && desired)return;
    ++version;exitAnimation?.cancel();exitAnimation=null;
    active?.setAttribute('aria-expanded','false');active=button;desired=true;
    [company.textContent,role.textContent,dates.textContent,link.href]=experience[key];
    link.setAttribute('aria-label','Открыть сайт '+experience[key][0]+' в новой вкладке');
    tooltip.hidden=false;button.setAttribute('aria-expanded','true');cancelAnimationFrame(frame);place();
    tooltip.classList.remove('is-open');void tooltip.offsetWidth;tooltip.classList.add('is-open');
    dispatchEvent(new CustomEvent('portfolio-experience',{detail:{open:true}}));
  }
  about.querySelectorAll('[data-company]').forEach(label=>{
    const key=label.dataset.company,data=experience[key];if(!data)return;
    const old=label.querySelector('.sphere-tether-motion'),button=document.createElement('button');
    button.type='button';button.className=old.className;button.append(...old.childNodes);old.replaceWith(button);
    button.setAttribute('aria-label',data[0]+': опыт работы');button.setAttribute('aria-controls',tooltip.id);button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
    button.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')show(button,key);});
    button.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch')scheduleClose();});
    button.addEventListener('focus',()=>{if(!restoringFocus && button.matches(':focus-visible'))show(button,key);});
    button.addEventListener('blur',scheduleClose);
    button.addEventListener('keydown',event=>{if(event.key==='Tab' && !event.shiftKey && active===button && desired){event.preventDefault();link.focus({preventScroll:true});}});
    button.addEventListener('click',event=>{
      if(event.pointerType==='touch' || matchMedia('(hover:none)').matches){if(active===button && desired)close();else show(button,key);}
      else show(button,key);
    });
  });
  tooltip.addEventListener('pointerenter',()=>clearTimeout(hideTimer));tooltip.addEventListener('pointerleave',scheduleClose);
  tooltip.addEventListener('focusin',()=>clearTimeout(hideTimer));tooltip.addEventListener('focusout',scheduleClose);
  link.addEventListener('keydown',event=>{if(event.key==='Tab' && event.shiftKey && active){event.preventDefault();active.focus({preventScroll:true});}});
  document.addEventListener('pointerdown',event=>{if(active && !active.contains(event.target) && !tooltip.contains(event.target))close();});
  addEventListener('keydown',event=>{if(event.key==='Escape' && desired){event.preventDefault();close(tooltip.contains(document.activeElement));}});
  addEventListener('portfolio-navigation',event=>{if(event.detail?.id!=='about' && active)close();});
})();
