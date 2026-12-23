(() => {
  'use strict';
  const kit=document.querySelector('.process-ui-kit');if(!kit)return;
  const stop=kit.closest('.process-stop'),action=kit.querySelector('.kit-primary'),label=kit.querySelector('.kit-action-label'),icon=kit.querySelector('.kit-action-icon'),status=kit.querySelector('.kit-feedback');
  const toggle=kit.querySelector('.kit-switch input'),type=kit.querySelector('.kit-type'),range=kit.querySelector('.kit-range'),percent=kit.querySelector('.kit-percent');
  let resetTimer;
  action.addEventListener('click',()=>{
    clearTimeout(resetTimer);action.classList.add('is-applied');label.textContent='Готово';icon.textContent='✓';status.textContent='Изменения применены';
    resetTimer=setTimeout(()=>{action.classList.remove('is-applied');label.textContent='Применить';icon.textContent='↗';status.textContent='';},1600);
  });
  toggle.addEventListener('change',()=>{kit.dataset.alternate=String(!toggle.checked);});
  type.addEventListener('click',()=>{const bold=type.getAttribute('aria-pressed')!=='true';type.setAttribute('aria-pressed',String(bold));kit.classList.toggle('kit-bold',bold);});
  kit.querySelectorAll('[data-kit-color]').forEach(button=>button.addEventListener('click',()=>{
    kit.style.setProperty('--kit-accent',button.dataset.kitColor);
    kit.querySelectorAll('[data-kit-color]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  }));
  const updateProgress=()=>{const value=Number(range.value);kit.style.setProperty('--kit-progress',value+'%');percent.value=value+'%';percent.textContent=value+'%';};
  range.addEventListener('input',updateProgress);updateProgress();
  // Only the current card participates in keyboard navigation.
  const sync=()=>{kit.inert=!stop.classList.contains('is-current');};
  new MutationObserver(sync).observe(stop,{attributes:true,attributeFilter:['class']});sync();
})();
