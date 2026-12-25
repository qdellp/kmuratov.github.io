/*
 * AnimateIcons — https://github.com/avijit07x/animateicons
 * MIT License, Copyright (c) 2025 Avijit Dey
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * SVG paths and animated variants ported from the Lucide components to CSS
 * for the standalone HTML gallery, without React or Motion dependencies.
 */
const iconPaths={
 'arrow-left':'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
 'chevron-left':'<path d="m15 18-6-6 6-6"/>',
 'chevron-right':'<path d="m9 18 6-6-6-6"/>',
 'x':'<g><path d="M18 6 6 18"/><path d="m6 6 12 12"/></g>',
 'maximize':'<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
 'play':'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
 'box':'<g><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></g>',
 'plus':'<path d="M5 12h14M12 5v14"/>',
 'arrow-up-right':'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'
};
function icon(name){return '<svg class="ai-icon ai-'+name+'" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+iconPaths[name]+'</svg>';}
document.querySelectorAll('[data-ai]').forEach(el=>{el.innerHTML=icon(el.dataset.ai);});

const categories={web:'Интерфейсы',graphics:'Графика',motion:'Моушн','3d':'3D'};
const $=s=>document.querySelector(s), grid=$('#gallery-grid'), viewer=$('.gallery-viewer'), stage=$('.gallery-viewer-stage');
const filters=[...document.querySelectorAll('.gallery-filters button')],prev=$('.gallery-prev'),next=$('.gallery-next'),close=$('.gallery-close');
const mobileGallery=matchMedia('(hover: none) and (pointer: coarse)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Same moving selection pill, timing and easing as the homepage filters.
const filterGroup=$('.gallery-filters');
const filterSlider=document.createElement('span');
filterSlider.className='filter-slider';
filterSlider.setAttribute('aria-hidden','true');
filterGroup.append(filterSlider);
function alignFilterSlider(){
 const active=filterGroup.querySelector('[aria-pressed="true"]');
 if(!active?.offsetWidth)return;
 filterSlider.style.width=active.offsetWidth+'px';
 filterSlider.style.transform='translateX('+active.offsetLeft+'px)';
 filterGroup.classList.add('has-slider');
}
new ResizeObserver(alignFilterSlider).observe(filterGroup);
document.fonts.ready.then(alignFilterSlider);
let selected='all',visible=[],index=0,origin=null, currentLayout='', videos=[], splinePromise;
let pendingFilter=null,filterTimer=null,filterAnimations=[];
const revealAnimations=new Map();
const revealEase='cubic-bezier(.22,1,.36,1)';
function inView(el){
 const r=el.getBoundingClientRect();
 return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
}
function finishReveal(el){
 revealObserver.unobserve(el);el.classList.remove('reveal-pending');
 const anim=revealAnimations.get(el);
 if(anim){anim.cancel();revealAnimations.delete(el);}
}
function revealTile(el,delay=0){
 if(!el.classList.contains('reveal-pending'))return;
 finishReveal(el);
 if(reduced.matches)return;
 const anim=el.animate([
  {opacity:0,filter:mobileGallery.matches?'none':'blur(12px)',translate:'0 12px'},
  {opacity:1,filter:mobileGallery.matches?'none':'blur(0px)',translate:'0 0'}
 ],{duration:mobileGallery.matches?420:680,delay,easing:revealEase,fill:'backwards'});
 revealAnimations.set(el,anim);
 anim.finished.then(()=>{if(revealAnimations.get(el)===anim)revealAnimations.delete(el);},()=>{});
}
const revealObserver=new IntersectionObserver(entries=>{
 let count=0;
 for(const entry of entries){
  if(entry.isIntersecting)revealTile(entry.target,Math.min(count++*45,135));
 }
},{threshold:.01,rootMargin:'0px 0px -2% 0px'});
function clearReveals(){
 revealObserver.disconnect();
 for(const anim of revealAnimations.values())anim.cancel();
 revealAnimations.clear();
}
function prepareReveals(){
 if(reduced.matches)return;
 const tiles=[...grid.querySelectorAll('.gallery-tile')];let count=0;
 tiles.forEach(el=>{
  el.classList.add('reveal-pending');
  if(inView(el))revealTile(el,Math.min(count++*45,135));
  else revealObserver.observe(el);
 });
}
grid.addEventListener('focusin',e=>{const el=e.target.closest('.gallery-tile');if(el)finishReveal(el);});
reduced.addEventListener('change',()=>{if(reduced.matches){clearReveals();grid.querySelectorAll('.reveal-pending').forEach(el=>el.classList.remove('reveal-pending'));}});
function updateFilterButtons(category){
 filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.category===category)));
 alignFilterSlider();
}
function stopFilterMotion(){
 clearTimeout(filterTimer);filterTimer=null;
 filterAnimations.forEach(a=>a.cancel());filterAnimations=[];
 grid.classList.remove('is-switching');
}
function requestFilter(category){
 if(category===(pendingFilter??selected))return;
 stopFilterMotion();pendingFilter=category;updateFilterButtons(category);
 if(category===selected){pendingFilter=null;return;}
 const apply=()=>{
  stopFilterMotion();selected=category;pendingFilter=null;render(true);
 };
 if(reduced.matches){apply();return;}
 const outgoing=[...grid.querySelectorAll('.gallery-tile')].filter(inView);
 if(!outgoing.length){apply();return;}
 grid.classList.add('is-switching');
 for(const el of outgoing){
  const style=getComputedStyle(el),opacity=style.opacity,filter=style.filter,translate=style.translate;
  finishReveal(el);
  filterAnimations.push(el.animate([
   {opacity,filter,translate},
   {opacity:0,filter:'blur(7px)',translate:'0 5px'}
  ],{duration:170,easing:'ease-in',fill:'forwards'}));
 }
 filterTimer=setTimeout(apply,170);
}

let splineAttempt=0;
function loadSpline(){
  if(customElements.get('spline-viewer'))return Promise.resolve();
  if(!splinePromise) splinePromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.type='module';
    // Browsers cache failed module imports by URL.
    const url='https://cdn.spline.design/@splinetool/viewer@2.0.259/build/spline-viewer.js';
    script.src=splineAttempt++ ? url+'?retry='+Date.now() : url;
    const timer=setTimeout(onError,18000);
    function onError(){
      clearTimeout(timer);
      script.onerror=script.onload=null;
      script.remove();
      splinePromise=null;
      reject(Error('Spline unavailable'));
    }
    script.onload=()=>customElements.whenDefined('spline-viewer').then(()=>{
      clearTimeout(timer);
      resolve();
    });
    script.onerror=onError;
    document.head.append(script);
  });
  return splinePromise;
}
function scene(work){
  const box=document.createElement('div'); box.className='scene-box';
  const fallback=document.createElement('div');fallback.className='scene-fallback';fallback.innerHTML='<span class="scene-wait-ring" aria-hidden="true"></span><small class="gallery-visually-hidden">Загрузка…</small>';box.append(fallback);
  // Keep the original Spline badge visible on the third scene.
  const patch=work.id==='spline-3'?null:document.createElement('span');
  if(patch){patch.className='scene-brand-patch';patch.hidden=true;patch.setAttribute('aria-hidden','true');box.append(patch);}
  const el=document.createElement('spline-viewer');el.setAttribute('url',work.src);el.setAttribute('loading','lazy');el.setAttribute('events-target','local');
  // This export has a fixed 1080 × 1080 frame (allowResponsive=false).
  // Spline otherwise writes a 1080px canvas inside the smaller card,
  // clipping the top-left portion. Resize the canvas to the centered
  // square host without changing the saved camera or scene.
  const fitCanvas=()=>{
    const root=el.shadowRoot;if(!root||root.querySelector('[data-gallery-fit]'))return;
    const css=document.createElement('style');css.dataset.galleryFit='';
    css.textContent='#container{width:100%;height:100%;overflow:hidden}#spline{display:block;width:100%!important;height:100%!important;touch-action:none}';
    if(mobileGallery.matches&&box.closest('.gallery-tile'))css.textContent+=' #spline{height:auto!important;aspect-ratio:1/1;max-height:100%;}';
    root.append(css);
  };
  // Cover just the visible export badge with an opaque, square-cornered
  // patch matching the scene background. Keep actual scene data unchanged.
  const syncPatch=()=>{
    if(!box.isConnected){patchObserver?.disconnect();return;}
    const logo=el.shadowRoot?.querySelector('#logo');
    if(!logo){patch.hidden=true;return;}
    const r=logo.getBoundingClientRect(),b=box.getBoundingClientRect();
    if(r.width<1||r.height<1||getComputedStyle(logo).display==='none'){patch.hidden=true;return;}
    const x=Math.max(0,r.left-b.left-2),y=Math.max(0,r.top-b.top-2);
    Object.assign(patch.style,{left:x+'px',top:y+'px',width:Math.min(b.width-x,r.right-b.left+2-x)+'px',height:Math.min(b.height-y,r.bottom-b.top+2-y)+'px'});
    patch.hidden=false;
  };
  let patchObserver;
  const startPatch=()=>{
    if(!patch)return;
    patchObserver?.disconnect();
    patchObserver=new ResizeObserver(syncPatch);patchObserver.observe(box);
    const logo=el.shadowRoot?.querySelector('#logo');if(logo)patchObserver.observe(logo);
    syncPatch();requestAnimationFrame(syncPatch);
  };
  let disposed=false, failTimer;
  box.disposeScene=()=>{
    disposed=true;
    clearTimeout(failTimer);
    patchObserver?.disconnect();
    el.remove();
  };
  function fail(){
    if(disposed||!box.isConnected||fallback.hidden)return;
    box.disposeScene();
    const message=document.createElement('small');
    message.setAttribute('role','status');
    message.textContent='Не удалось загрузить 3D-сцену';
    const retry=document.createElement('button');
    retry.type='button';
    retry.className='scene-retry';
    retry.textContent='Загрузить снова';
    retry.addEventListener('click',()=>{
      box.replaceWith(scene(work));
    },{once:true});
    fallback.replaceChildren(message,retry);
  }
  el.addEventListener('load-start',fitCanvas);
  el.addEventListener('error',fail);
  el.addEventListener('load-error',fail);
  el.addEventListener('load-complete',()=>{
    if(disposed||!box.isConnected)return;
    clearTimeout(failTimer);
    fitCanvas();fallback.hidden=true;el.classList.add('loaded');startPatch();
  });
  loadSpline().then(()=>{
    if(disposed||!box.isConnected)return;
    failTimer=setTimeout(fail,18000);
    box.append(el);fitCanvas();
  }).catch(fail);
  // The actual viewer receives pointer events; only the separate expand control opens the modal.
  return box;
}
// A video gets a network URL only when it is on screen or opened fullscreen.
const onscreenVideos=new Set();
function setVideoState(v,state){
  const indicator=v.parentElement?.querySelector('.video-loading');
  if(!indicator)return;
  indicator.dataset.state=state;
  indicator.setAttribute('aria-hidden',String(state==='idle'));
}
function attachVideoIndicator(v,host){
  const indicator=document.createElement('span');
  indicator.className='video-loading';indicator.dataset.state='idle';
  indicator.setAttribute('role','status');indicator.setAttribute('aria-hidden','true');
  indicator.innerHTML='<span class="video-ring" aria-hidden="true"></span><span class="gallery-visually-hidden">Загрузка видео</span><span class="video-error">Не удалось загрузить видео</span>';
  host.append(indicator);
  v.addEventListener('loadstart',()=>{if(v.dataset.wantsPlay==='true'||v.closest('.gallery-viewer-stage'))setVideoState(v,'loading');});
  v.addEventListener('waiting',()=>{if(!v.paused)setVideoState(v,'loading');});
  v.addEventListener('seeking',()=>{if(!v.paused)setVideoState(v,'loading');});
  v.addEventListener('playing',()=>setVideoState(v,'idle'));
  v.addEventListener('canplay',()=>setVideoState(v,'idle'));
  v.addEventListener('pause',()=>setVideoState(v,'idle'));
  v.addEventListener('error',()=>{if(v.hasAttribute('src'))setVideoState(v,'error');});
}
// The largest original motion clips can be delivered in short lossless
// fMP4 segments. Native HLS on Safari, a local HLS decoder on other browsers.
let hlsLibrary;
const streamedVideos=new WeakMap();
function getHls(){
  if(window.Hls)return Promise.resolve(window.Hls);
  if(!hlsLibrary)hlsLibrary=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='vendor/hls.light.min.js';script.async=true;
    script.onload=()=>window.Hls?resolve(window.Hls):reject(Error('HLS unavailable'));
    script.onerror=()=>{hlsLibrary=null;script.remove();reject(Error('HLS unavailable'));};
    document.head.append(script);
  });
  return hlsLibrary;
}
function playLoadedVideo(v,play){
  if(play){
    if(v.readyState<3)setVideoState(v,'loading');
    v.play().catch(()=>{if(!v.error)setVideoState(v,'idle');});
  }
}
function startVideo(v,play=true){
  if(!v.isConnected)return;
  v.dataset.wantsPlay=String(play);
  if(v.dataset.stream==='true'&&!v.canPlayType('application/vnd.apple.mpegurl')){
    const current=streamedVideos.get(v);
    if(current){
      if(current.stopped){current.stopped=false;if(current.hls&&current.ready)current.hls.startLoad();}
      if(current.ready)playLoadedVideo(v,play);
      return;
    }
    const state={hls:null,ready:false,stopped:false};streamedVideos.set(v,state);
    setVideoState(v,'loading');
    getHls().then(Hls=>{
      if(!v.isConnected||streamedVideos.get(v)!==state)return;
      if(!Hls.isSupported())throw Error('HLS unsupported');
      const hls=new Hls({maxBufferLength:6,maxMaxBufferLength:12,enableWorker:true,autoStartLoad:false});
      state.hls=hls;
      hls.on(Hls.Events.MEDIA_ATTACHED,()=>hls.loadSource(v.dataset.src));
      hls.on(Hls.Events.MANIFEST_PARSED,()=>{
        state.ready=true;
        if(!state.stopped){hls.startLoad();playLoadedVideo(v,v.dataset.wantsPlay==='true');}
      });
      hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal){hls.destroy();streamedVideos.delete(v);setVideoState(v,'error');}});
      hls.attachMedia(v);
    }).catch(()=>{streamedVideos.delete(v);setVideoState(v,'error');});
    return;
  }
  if(!v.hasAttribute('src')){
    setVideoState(v,'loading');v.src=v.dataset.src;
    if(!play)v.preload='auto';
  }
  playLoadedVideo(v,play);
}
function stopVideo(v,release=false){
  v.dataset.wantsPlay='false';v.pause();setVideoState(v,'idle');
  const state=streamedVideos.get(v);
  if(state){
    if(release){state.hls?.destroy();streamedVideos.delete(v);}
    else if(!state.stopped){state.stopped=true;state.hls?.stopLoad();}
  }
  if(release&&v.hasAttribute('src')){v.removeAttribute('src');v.load();}
}
function syncVideos(){
  const active=new Set([...onscreenVideos].filter(v=>v.isConnected).sort((a,b)=>Math.abs(a.getBoundingClientRect().top+a.clientHeight/2-innerHeight/2)-Math.abs(b.getBoundingClientRect().top+b.clientHeight/2-innerHeight/2)).slice(0,mobileGallery.matches?1:3));
  for(const v of videos){
    if(active.has(v)&&!viewer.open&&!document.hidden&&!reduced.matches){if(v.dataset.wantsPlay!=='true')startVideo(v);}
    else if(v.dataset.wantsPlay==='true')stopVideo(v);
  }
}
const videoObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting)onscreenVideos.add(entry.target);
    else onscreenVideos.delete(entry.target);
  }
  syncVideos();
},{threshold:.15});
document.addEventListener('visibilitychange',syncVideos);
reduced.addEventListener('change',syncVideos);
const sceneObserver=new IntersectionObserver(entries=>{
 for(const e of entries){const holder=e.target;if(e.isIntersecting&&!holder.querySelector('.scene-box'))holder.replaceChildren(scene(works[holder.dataset.workId]));}
},{rootMargin:'0px'});
const sceneUnloadObserver=new IntersectionObserver(entries=>{
 for(const e of entries){if(!e.isIntersecting&&e.target.querySelector('.scene-box'))resetSceneHolder(e.target);}
},{rootMargin:'150% 0px'});
function resetSceneHolder(holder){
 holder.querySelector('.scene-box')?.disposeScene?.();
 holder.replaceChildren();
 const indicator=document.createElement('span');indicator.className='scene-wait-ring';indicator.setAttribute('aria-label','Загрузка 3D-сцены');holder.append(indicator);
}
function media(w,full=false){
  if(w.kind==='spline'){if(full)return scene(w);const holder=document.createElement('div');holder.className='scene-holder';holder.dataset.workId=w.id;resetSceneHolder(holder);sceneObserver.observe(holder);sceneUnloadObserver.observe(holder);return holder;}
  if(w.kind==='video'){
    const v=document.createElement('video');v.className='gallery-media';v.poster=w.poster;v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='none';
    v.dataset.src=w.src;if(w.stream)v.dataset.stream='true';
    if(full){v.controls=true;v.preload='none';}
    else {videos.push(v);}
    return v;
  }
  const img=document.createElement('img');img.className='gallery-media';img.src=w.src;img.alt=w.title;img.decoding='async';img.loading=full?'eager':'lazy';return img;
}
// White or near-white artwork needs a barely visible edge against the page.
const lightEdgeWorks=new Set(['des-10','des-15','des-17','monad-start','x-space','monad-madness','formyfi']);
function tile(id){
 const w=works[id], isScene=w.kind==='spline';
 const b=document.createElement(isScene?'div':'button');
 b.className='gallery-tile ai-trigger'+(isScene?' gallery-tile--scene':'')+(lightEdgeWorks.has(id)?' gallery-tile--light-edge':'');
 b.style.aspectRatio=isScene&&mobileGallery.matches?0.86:w.ratio;b.dataset.id=id;const content=media(w);b.append(content);
 if(w.kind==='video'){attachVideoIndicator(content,b);videoObserver.observe(content);}
 if(isScene){
  b.setAttribute('role','group');b.setAttribute('aria-label',w.title);
  const expand=document.createElement('button');expand.className='gallery-scene-expand gallery-overlay-control ai-trigger';expand.type='button';
  expand.setAttribute('aria-label','Открыть 3D-сцену на весь экран');expand.title='На весь экран';
  expand.innerHTML=icon('maximize');
  expand.addEventListener('click',()=>open(visible.indexOf(id),expand));b.append(expand);
  const tag=document.createElement('span');tag.className='media-tag scene-interaction-label';tag.textContent='Зажмите и перетащите';b.append(tag);
 }else{
  b.type='button';b.setAttribute('aria-label','Открыть — '+w.title);
  if(w.kind==='video'){const tag=document.createElement('span');tag.className='media-tag';tag.innerHTML=icon('play');tag.setAttribute('aria-hidden','true');b.append(tag);}
  const affordance=document.createElement('span');affordance.className='gallery-tile-affordance gallery-scene-expand gallery-overlay-control';affordance.innerHTML=icon('maximize');affordance.setAttribute('aria-hidden','true');b.append(affordance);
  b.addEventListener('click',()=>open(visible.indexOf(id),b));
 }return b;
}
// The full desktop composition is deliberately curated. Smaller screens
// and filtered views are packed by native aspect ratio, with a strict
// card-count limit and a penalty for narrow or excessively tall tiles.
function layoutBand(width){
 return width>=980?'wide':width>=600?'medium':'narrow';
}
function makeGroups(width){
 const band=layoutBand(width);
 if(selected==='all'&&band==='wide')return rows;
 const ids=rows.flat(2).filter(id=>selected==='all'||works[id].category===selected);
 const limit=band==='wide'?3:band==='medium'?2:1;
 if(limit===1)return ids.map(id=>[[id]]);
 const target=band==='wide'?.40:.59;
 const gaps=band==='wide'?12:10;
 const scores=Array(ids.length+1).fill(Infinity), choices=Array(ids.length);
 scores[ids.length]=0;
 for(let i=ids.length-1;i>=0;i--){
  for(let n=1;n<=Math.min(limit,ids.length-i);n++){
   const ratios=ids.slice(i,i+n).map(id=>works[id].ratio);
   if(n>1&&ratios.some(r=>r>=3))continue; // panoramic banners receive full width
   const sum=ratios.reduce((a,b)=>a+b,0);
   const h=(1-(n-1)*gaps/width)/sum;
   const smallest=Math.min(...ratios)/sum;
   let cost=Math.pow(Math.log(h/target),2);
   if(n>1)cost+=Math.pow(Math.max(0,(limit===3?.27:.36)-smallest)*14,2);
   if(n===1&&ratios[0]>=3)cost=0.1;
   else if(n===1)cost+=.35;
   if(cost+scores[i+n]<scores[i]){
    scores[i]=cost+scores[i+n];choices[i]=n;
   }
  }
 }
 const groups=[];
 for(let i=0;i<ids.length;){const n=choices[i]||1;groups.push(ids.slice(i,i+n).map(id=>[id]));i+=n;}
 return groups;
}
function render(force=false){
 if(viewer.open)return;
 const width=grid.clientWidth;if(!width)return;
 const band=layoutBand(width);const key=selected+'-'+band;const groups=makeGroups(width);
 const rebuilding=force||currentLayout!==key;
 if(rebuilding){
  clearReveals();currentLayout=key;videoObserver.disconnect();sceneObserver.disconnect();sceneUnloadObserver.disconnect();grid.querySelectorAll('.scene-box').forEach(b=>b.disposeScene?.());videos.forEach(v=>stopVideo(v,true));onscreenVideos.clear();videos=[];grid.replaceChildren();visible=groups.flat(2);
  for(const group of groups){const row=document.createElement('div');row.className='bento-row';for(const ids of group){const col=document.createElement('div');col.className='bento-col';col.dataset.ids=JSON.stringify(ids);ids.forEach(id=>col.append(tile(id)));row.append(col);}grid.append(row);}
  updateFilterButtons(pendingFilter??selected);$('.gallery-empty').hidden=visible.length>0;
 }
 const gap=band==='narrow'?10:band==='medium'?10:12;
 grid.style.setProperty('--bento-gap',gap+'px');
 for(const row of grid.children){
  const cols=[...row.children].map(c=>{const ids=JSON.parse(c.dataset.ids);return {c,n:ids.length,r:1/ids.reduce((a,id)=>a+1/(works[id].kind==='spline'&&mobileGallery.matches?0.86:works[id].ratio),0)};});
  let h=(width-gap*(cols.length-1)+cols.reduce((a,c)=>a+c.r*(c.n-1)*gap,0))/cols.reduce((a,c)=>a+c.r,0);
  // Preserve every image in full. Full-width phone artwork on mobile
  // keeps its native proportions; only unusually tall desktop singletons
  // are centered at a generous reading size. Panoramas always span the row.
  if(cols.length===1&&band==='wide')h=Math.min(h,width*.88);
  row.style.containIntrinsicSize='auto '+Math.ceil(h)+'px';
  cols.forEach(({c,n,r})=>{c.style.width=(r*(h-(n-1)*gap))+'px';});
 }
 if(rebuilding)prepareReveals();
}
function show(i){
 if(i<0||i>=visible.length)return;index=i;const w=works[visible[i]];const old=stage.querySelector('video');if(old)stopVideo(old,true);
 stage.querySelector('.scene-box')?.disposeScene?.();
 const content=media(w,true);stage.replaceChildren(content);stage.dataset.kind=w.kind;stage.style.setProperty('--work-ratio',w.ratio);
 if(w.kind==='video'){attachVideoIndicator(content,stage);startVideo(content,!reduced.matches);}
 $('.gallery-viewer-title').textContent=w.title;$('.gallery-viewer-caption').textContent=categories[w.category];$('.gallery-position').textContent=(i+1)+' / '+visible.length;prev.disabled=i===0;next.disabled=i===visible.length-1;
}
// Shared-element transition. The displayed media itself travels from the
// exact card rectangle to its fit-to-viewport rectangle; no cloned or cropped
// bitmap; the fitted image stays at its natural aspect ratio.
const veil=$('.gallery-veil');
let morphs=[],morphToken=0,isClosing=false,hiddenTile=null;
const EASE='cubic-bezier(.22,1,.36,1)';
function revealGridTile(){hiddenTile?.classList.remove('is-viewer-origin');hiddenTile=null;}
function hideGridTile(tile){revealGridTile();if(tile&&!tile.classList.contains('gallery-tile--scene')){hiddenTile=tile;tile.classList.add('is-viewer-origin');}}
function settleMorph(){
 ++morphToken;
 morphs.forEach(a=>a.cancel());morphs=[];
 viewer.classList.remove('is-opening','is-closing');
}
function animateMorph(el,frames,duration){
 const a=el.animate(frames,{duration,easing:EASE,fill:'both'});morphs.push(a);return a;
}
function awaitMorph(token,callback){
 Promise.all(morphs.map(a=>a.finished.catch(()=>{}))).then(()=>{if(token===morphToken)callback();});
}
function transformToRect(target,rect){
 const host=stage.getBoundingClientRect();
 const w=target.offsetWidth,h=target.offsetHeight;
 return 'translate3d('+(rect.x+rect.width/2-host.x-host.width/2)+'px,'+(rect.y+rect.height/2-host.y-host.height/2)+'px,0) scale('+(rect.width/w)+','+(rect.height/h)+')';
}
function tileVisible(rect){return rect.width>0&&rect.height>0&&rect.right>0&&rect.bottom>0&&rect.left<innerWidth&&rect.top<innerHeight;}
function open(i,b){
 if(i<0||i>=visible.length||viewer.open||pendingFilter!==null)return;
 origin=b;isClosing=false;settleMorph();
 const card=b.closest('.gallery-tile');finishReveal(card);
 const rect=card.getBoundingClientRect(),radius=getComputedStyle(card).borderRadius;
 const work=works[visible[i]],source=card.querySelector('.gallery-media');
 const t=source?.tagName==='VIDEO'?source.currentTime:0;
 const sourceRect=source?.getBoundingClientRect()||rect;
 videos.forEach(v=>stopVideo(v));
 if(!reduced.matches)viewer.classList.add('is-opening');
 viewer.showModal();document.documentElement.classList.add('locked');show(i);
 close.focus({preventScroll:true});
 const mediaEl=stage.querySelector('.gallery-media');
 if(mediaEl?.tagName==='VIDEO'&&t>0){mediaEl.addEventListener('loadedmetadata',()=>{try{mediaEl.currentTime=t;}catch{}},{once:true});}
 if(reduced.matches){revealGridTile();return;}
 const token=++morphToken;
 animateMorph(veil,[{opacity:0},{opacity:1}],480);
 if(mediaEl&&tileVisible(rect)){
  hideGridTile(card);
  if(mediaEl.tagName==='VIDEO')mediaEl.controls=false;
  const insetX=Math.max(0,(sourceRect.width-rect.width)/2/sourceRect.width*100);
  const insetY=Math.max(0,(sourceRect.height-rect.height)/2/sourceRect.height*100);
  const openingRadius=parseFloat(radius)*mediaEl.offsetWidth/sourceRect.width;
  animateMorph(mediaEl,[
   {transform:transformToRect(mediaEl,sourceRect),clipPath:'inset('+insetY+'% '+insetX+'% round '+openingRadius+'px)'},
   {transform:'translate3d(0,0,0) scale(1)',clipPath:'inset(0% 0% round 0px)'}
  ],570);
 }else animateMorph(stage,[{opacity:0},{opacity:1}],420);
 awaitMorph(token,()=>{
  settleMorph();if(mediaEl?.tagName==='VIDEO')mediaEl.controls=true;
 });
}
function closeViewer(){
 if(!viewer.open||isClosing)return;isClosing=true;
 document.documentElement.classList.remove('locked');
 render();
 const mediaEl=stage.querySelector('.gallery-media');
 if(reduced.matches){viewer.close();return;}
 const tile=[...grid.querySelectorAll('.gallery-tile')].find(t=>t.dataset.id===visible[index]);
 const rect=tile?.getBoundingClientRect(),canReturn=mediaEl&&rect&&tileVisible(rect);
 const fromTransform=mediaEl?getComputedStyle(mediaEl).transform:'none';
 const startOpacity=getComputedStyle(veil).opacity;
 settleMorph();viewer.classList.add('is-closing');const token=++morphToken;
 if(canReturn){
  hideGridTile(tile);
  if(mediaEl.tagName==='VIDEO'){mediaEl.controls=false;mediaEl.pause();}
  animateMorph(mediaEl,[{transform:fromTransform,borderRadius:'0px'},{transform:transformToRect(mediaEl,rect),borderRadius:getComputedStyle(tile).borderRadius}],450);
 }else animateMorph(stage,[{opacity:1},{opacity:0}],320);
 animateMorph(veil,[{opacity:startOpacity},{opacity:0}],canReturn?450:320);
 awaitMorph(token,()=>viewer.close());
}
filters.forEach(b=>b.onclick=()=>requestFilter(b.dataset.category));
function navigate(delta){
 if(isClosing||index+delta<0||index+delta>=visible.length)return;
 settleMorph();revealGridTile();show(index+delta);
}
prev.onclick=()=>navigate(-1);next.onclick=()=>navigate(1);close.onclick=closeViewer;
viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer();});
viewer.addEventListener('close',()=>{
 settleMorph();revealGridTile();isClosing=false;
 const old=stage.querySelector('video');if(old)stopVideo(old,true);
 stage.querySelector('.scene-box')?.disposeScene?.();
 stage.replaceChildren();document.documentElement.classList.remove('locked');
 render();origin?.focus({preventScroll:true});
 syncVideos();
});
viewer.addEventListener('keydown',e=>{if(stage.dataset.kind==='spline'||e.target.tagName==='VIDEO')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();navigate(e.key==='ArrowLeft'?-1:1);}});
// Keep swipe navigation on touch screens, without image zoom or panning.
let swipe=null;
stage.addEventListener('pointerdown',e=>{
 if(stage.dataset.kind!=='image'||isClosing||!e.isPrimary||e.pointerType!=='touch')return;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
});
stage.addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)navigate(dx<0?1:-1);
});
stage.addEventListener('pointercancel',()=>{swipe=null;});
stage.addEventListener('dragstart',e=>{if(stage.dataset.kind==='image')e.preventDefault();});
let lastGridWidth=0;new ResizeObserver(()=>{const width=grid.clientWidth;if(width!==lastGridWidth){lastGridWidth=width;render();}}).observe(grid);render(true);
