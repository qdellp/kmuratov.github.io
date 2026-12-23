(() => {
  'use strict';const email=document.querySelector('.sphere-contact-tethers .contact-email');if(!email)return;
  const address=email.getAttribute('href').replace(/^mailto:/,'');
  const toast=document.createElement('div');toast.className='copy-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.setAttribute('aria-atomic','true');
  toast.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 10 3 3 7-7"/></svg><span></span>';document.body.append(toast);let timer;
  function show(text,success){clearTimeout(timer);toast.querySelector('span').textContent=text;toast.dataset.success=String(success);toast.classList.add('is-visible');timer=setTimeout(()=>toast.classList.remove('is-visible'),2400);}
  function fallback(){const previous=document.activeElement,selection=getSelection(),ranges=selection?[...Array(selection.rangeCount)].map((_,i)=>selection.getRangeAt(i).cloneRange()):[];
    const input=document.createElement('textarea');input.value=address;input.readOnly=true;input.style.cssText='position:fixed;left:-10000px;top:0;width:1px;height:1px;opacity:0';document.body.append(input);input.select();input.setSelectionRange(0,address.length);let copied=false;
    try{copied=document.execCommand('copy');}finally{input.remove();previous?.focus({preventScroll:true});if(selection){selection.removeAllRanges();ranges.forEach(range=>selection.addRange(range));}}return copied;
  }
  email.setAttribute('role','button');email.setAttribute('aria-label','Скопировать адрес '+address);email.setAttribute('title','Скопировать адрес');
  email.addEventListener('click',async event=>{event.preventDefault();try{let copied=false;if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(address);copied=true;}catch{}}if(!copied)copied=fallback();show(copied?'Адрес скопирован':'Не удалось скопировать адрес',copied);}catch{show('Не удалось скопировать адрес',false);}});
  email.addEventListener('keydown',event=>{if(event.key===' '){event.preventDefault();email.click();}});
})();
