(() => {
  'use strict';
  const stage=document.getElementById('stage'),contacts=document.getElementById('contacts');if(!stage||!contacts)return;
  const glow=document.createElement('div');glow.className='contact-gradient-glow';glow.setAttribute('aria-hidden','true');stage.prepend(glow);
  const motion=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function sync(){
    glow.classList.toggle('is-still',reduced.matches||!!motion&&!motion.checked);
    glow.classList.toggle('is-paused',document.hidden);
    glow.classList.toggle('is-visible',contacts.classList.contains('is-visible'));
  }
  new MutationObserver(sync).observe(contacts,{attributes:true,attributeFilter:['class']});
  // Contacts -> Web & App: the glow rises over the whole screen, darkens toward the preview gradient and
  // dissolves into it. Coming back it starts there and settles down to its usual place.
  const root=document.documentElement;let inPreview=root.classList.contains('web-preview-active'),handoffTimer=0;
  new MutationObserver(()=>{
    const now=root.classList.contains('web-preview-active');if(now===inPreview)return;inPreview=now;
    clearTimeout(handoffTimer);glow.classList.remove('is-handoff','is-return');
    if(reduced.matches||(motion&&!motion.checked))return;
    if(now){void glow.offsetWidth;glow.classList.add('is-handoff');handoffTimer=setTimeout(()=>glow.classList.remove('is-handoff'),2200);}
    else{glow.classList.add('is-return');void glow.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>glow.classList.remove('is-return')));}
  }).observe(root,{attributes:true,attributeFilter:['class']});
  motion?.addEventListener('change',sync);reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
})();
