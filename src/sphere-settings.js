(() => {
  'use strict';
  const panel=document.getElementById('sphere-settings');if(!panel || !window.setSphereVisualSettings)return;
  const key='portfolio-sphere-visual-v2',defaults=window.sphereVisualDefaults,controls=[...panel.querySelectorAll('[data-sphere-setting]')];
  try { const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved)window.setSphereVisualSettings(saved); } catch {}
  function sync(){
    const values=window.getSphereVisualSettings();
    controls.forEach(input=>{const name=input.dataset.sphereSetting;input.value=input.type==='color'?values[name]:Math.round(values[name]*100);const output=panel.querySelector(`[data-sphere-output="${name}"]`);if(output)output.value=`${Math.round(values[name]*100)}%`;});
    panel.style.setProperty('--sphere-control-accent',values.baseColor);
  }
  function save(){try{localStorage.setItem(key,JSON.stringify(window.getSphereVisualSettings()));}catch{}}
  controls.forEach(input=>input.addEventListener('input',()=>{const value=input.type==='color'?input.value:Number(input.value)/100;window.setSphereVisualSettings({[input.dataset.sphereSetting]:value});sync();save();}));
  panel.querySelector('[data-sphere-reset]').addEventListener('click',()=>{window.setSphereVisualSettings(defaults);sync();save();});
  const preview=panel.querySelector('[data-sphere-preview]');preview.addEventListener('click',()=>dispatchEvent(new CustomEvent('portfolio-screen-navigate',{detail:{id:'about'}})));
  function navigation(state){preview.hidden=state && ['about','contacts'].includes(state.id);}
  addEventListener('portfolio-navigation',event=>navigation(event.detail));navigation(window.portfolioNavigationSnapshot?.());sync();save();
})();
