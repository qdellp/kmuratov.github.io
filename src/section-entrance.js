(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),motion=document.getElementById('motion');
  const animated=()=>!reduced.matches && (!motion || motion.checked);
  const states=['capabilities','process','about','contacts'].map(id=>{
    const screen=document.getElementById(id);if(!screen)return null;
    const heading=screen.querySelector('h2'),letters=[];
    if(heading){
      heading.setAttribute('aria-label',heading.textContent);
      const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT),nodes=[];
      while(walker.nextNode())nodes.push(walker.currentNode);
      nodes.forEach(node=>{
        const fragment=document.createDocumentFragment();
        // Letters of one word stay in a nowrap group so a line never breaks mid-word.
        for(const part of node.textContent.split(/(\s+)/)){
          if(!part)continue;
          const group=/^\s+$/.test(part)?fragment:document.createElement('span');
          if(group!==fragment){group.className='section-word';group.setAttribute('aria-hidden','true');fragment.append(group);}
          for(const character of part){
            const span=document.createElement('span');span.className='section-character';span.textContent=character;span.setAttribute('aria-hidden','true');
            group.append(span);letters.push(span);
          }
        }
        node.replaceWith(fragment);
      });
    }
    return {screen,letters,active:false,animations:new Set()};
  }).filter(Boolean);
  function stop(state){
    const targets=new Set();
    state.animations.forEach(animation=>{targets.add(animation.effect?.target);animation.cancel();});
    state.animations.clear();targets.forEach(target=>target?.style.removeProperty('will-change'));
  }
  function animate(state,element,keyframes,options){
    if(!element)return;
    element.style.willChange='transform, opacity';
    const animation=element.animate(keyframes,{fill:'both',...options});state.animations.add(animation);
    animation.finished.then(()=>{
      state.animations.delete(animation);animation.cancel();
      if(![...state.animations].some(other=>other.effect?.target===element))element.style.removeProperty('will-change');
    },()=>{});
  }
  function arrive(state,element,order,side=0,fadeOnly=false){
    if(!element)return;
    const delay=60+order*140;
    if(!fadeOnly)animate(state,element,[
      {transform:`translate3d(${side*180}px,28px,0) rotate(${side*4}deg) scale(.95)`},
      {transform:'none'}
    ],{duration:1000,delay,easing:'cubic-bezier(.16,1,.3,1)'});
    animate(state,element,[{opacity:0},{opacity:1}],{duration:550,delay,easing:'ease'});
  }
  function play(state){
    stop(state);if(!animated())return;
    state.letters.forEach((letter,index)=>animate(state,letter,[
      {transform:'translateY(40px)',opacity:0},{transform:'translateY(0)',opacity:1}
    ],{duration:600,delay:index*40,easing:'cubic-bezier(.39,.575,.565,1)'}));
    const {screen}=state;
    if(screen.id==='capabilities'){
      screen.querySelectorAll('[data-cap-index]').forEach((button,index)=>arrive(state,button,index*.5,-1));
      const cards=[...screen.querySelectorAll('[data-cap-item]')].filter(item=>item.style.visibility==='visible')
        .sort((a,b)=>Number(!a.classList.contains('is-current'))-Number(!b.classList.contains('is-current')));
      cards.forEach((item,index)=>arrive(state,item.querySelector('.cap-runway-arrival'),1+index,index%2?1:-1));
      arrive(state,screen.querySelector('.cap-runway-context-arrival'),2,1);
    }else if(screen.id==='process'){
      const current=screen.querySelector('.process-stop.is-current') || screen.querySelector('.process-stop');
      const reversed=[...screen.querySelectorAll('.process-stop')].indexOf(current)%2;
      arrive(state,current?.querySelector('.process-tile'),0,reversed?1:-1);
      arrive(state,current?.querySelector('.process-step-copy'),1,reversed?-1:1);
      screen.querySelectorAll('.process-thread').forEach(thread=>arrive(state,thread,2,0,true));
      arrive(state,screen.querySelector('.process-scroll-hint'),3,-1);
      arrive(state,screen.querySelector('.process-step-nav'),4,1);
    }else if(screen.id==='about'){
      arrive(state,screen.querySelector('.about-columns > p'),0,-1);
      arrive(state,screen.querySelector('.about-columns > div > p'),1,1);
      arrive(state,screen.querySelector('.about-columns > div > span'),2,1);
    }else{
      arrive(state,screen.querySelector('.contact-intro > p'),0,-1);
      // Sphere links follow the moving sphere instead of a separate delayed entrance.
    }
  }
  let pending=false;
  function sync(){
    pending=false;
    states.forEach(state=>{
      const visible=state.screen.classList.contains('is-visible') && !state.screen.inert;
      if(visible===state.active)return;state.active=visible;
      if(visible)play(state);else stop(state);
    });
  }
  const observer=new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(sync);}});
  states.forEach(({screen})=>observer.observe(screen,{attributes:true,attributeFilter:['class','inert']}));
  const settle=()=>{if(!animated())states.forEach(stop);};
  reduced.addEventListener('change',settle);motion?.addEventListener('change',settle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)states.forEach(stop);});
  window.sectionEntranceSnapshot=()=>states.map(state=>({id:state.screen.id,active:state.active,letters:state.letters.length,animations:state.animations.size}));
  sync();
})();
