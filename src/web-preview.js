(() => {
  'use strict';
  const root=document.documentElement,preview=document.getElementById('web-preview');
  if(!preview)return;
  root.classList.add('has-web-preview');
  const contacts=document.getElementById('contacts'),invite=document.querySelector('[data-preview-open]');
  if(contacts&&invite){
    // Keep the invitation outside the instantly hidden contact screen so it can fade out.
    const layer=document.createElement('div');layer.className='contact-invite-layer';layer.append(invite);document.getElementById('stage').append(layer);
    const syncInvite=()=>{const visible=contacts.classList.contains('is-visible')&&!contacts.inert;layer.inert=!visible;layer.setAttribute('aria-hidden',String(!visible));layer.classList.toggle('is-visible',visible);};
    new MutationObserver(syncInvite).observe(contacts,{attributes:true,attributeFilter:['class','inert']});syncInvite();
  }
  let active=false,previousTheme=root.dataset.theme||'light';
  function sync(state){
    if(!state)return;
    const next=state.id==='web-preview';
    if(next===active)return;
    if(next){previousTheme=root.dataset.theme||'light';root.dataset.theme='dark';}
    else root.dataset.theme=previousTheme;
    active=next;root.classList.toggle('web-preview-active',active);
  }
  const navigate=id=>dispatchEvent(new CustomEvent('portfolio-screen-navigate',{detail:{id}}));
  document.querySelector('[data-preview-open]')?.addEventListener('click',()=>navigate('web-preview'));
  preview.querySelector('[data-preview-back]').addEventListener('click',()=>navigate('contacts'));
  addEventListener('portfolio-navigation',event=>sync(event.detail));
  sync(window.portfolioNavigationSnapshot?.());
  window.webPreviewSnapshot=()=>({active,theme:root.dataset.theme,previousTheme});
})();
