(() => {
  'use strict';
  const stage=document.getElementById('stage'),about=document.getElementById('about'),contacts=document.getElementById('contacts');
  if(!stage || !about || !contacts || !window.subscribePortfolioSphere)return;
  const namespace='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(namespace,'svg');svg.classList.add('sphere-tether-lines');svg.setAttribute('aria-hidden','true');svg.setAttribute('hidden','');
  svg.innerHTML='<defs><linearGradient id="sphere-thread-gradient"><stop stop-color="#6f5cff"/><stop offset=".6" stop-color="#a9d6f5"/><stop offset="1" stop-color="#9ce5d9"/></linearGradient></defs>';stage.append(svg);
  const contactLayer=document.createElement('div');contactLayer.className='sphere-contact-tethers';contacts.append(contactLayer);
  const contactLinks=[...contacts.querySelectorAll('.contact-links a')];
  contactLinks.forEach(link=>{const label=document.createElement('div');label.className='sphere-tether-label';const inner=document.createElement('div');inner.className='sphere-tether-motion';label.append(inner);inner.append(link);contactLayer.append(label);});
  const placeholder=contacts.querySelector('.contact-links');placeholder.setAttribute('aria-hidden','true');
  // Spread every company attachment over the sphere, including its depth.
  const companyCount=about.querySelectorAll('.sphere-tether-label').length;
  const sphereAnchors=count=>Array.from({length:count},(_,i)=>{const y=1-(i+.5)*2/count,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5))+.6;return[Math.cos(a)*r,y,Math.sin(a)*r];});
  const companyAnchors=sphereAnchors(companyCount);
  const contactAnchors=contactLinks.length===4?[[.7,.55,.46],[-.7,.55,.46],[.7,-.55,.46],[-.7,-.55,.46]]:sphereAnchors(contactLinks.length);
  const models=[...[...about.querySelectorAll('.sphere-tether-label')].map((label,index)=>({label,index,mode:'about',panel:about,base:companyAnchors[index]})),
    ...[...contactLayer.children].map((label,index)=>({label,index,mode:'contacts',panel:contacts,base:contactAnchors[index]}))];
  models.forEach(model=>{model.path=document.createElementNS(namespace,'path');model.dot=document.createElementNS(namespace,'circle');model.dot.setAttribute('r','2');model.thread=document.createElementNS(namespace,'g');model.thread.append(model.path,model.dot);svg.append(model.thread);model.x=0;model.y=0;model.initial=false;});
  let previousPose=null,returningToAbout=false;
  let mode='',width=0,height=0,bodyBottom=0,contactIntroBottom=0,contactFloor=0,lastState=null,measureFrame=0,lastTime=0;
  const animations=new Set(),avoidanceRoutes=new Map();
  function measure(){
    measureFrame=0;width=stage.clientWidth;height=width<=800?(window.portfolioViewport?.height||stage.clientHeight):Math.min(innerHeight,stage.clientHeight);svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const aboutTitle=about.querySelector('h2'),aboutCopy=about.querySelector('.about-columns');
    const textHeight=aboutTitle.offsetHeight+parseFloat(getComputedStyle(aboutTitle).marginBottom)+aboutCopy.offsetHeight;
    about.style.setProperty('--about-copy-offset',Math.max(0,(height-textHeight)/2-about.offsetTop-200)+'px');
    bodyBottom=about.offsetTop+about.querySelector('.about-columns').offsetTop+about.querySelector('.about-columns').offsetHeight;
    const intro=contacts.querySelector('.contact-intro');contactIntroBottom=contacts.offsetTop+intro.offsetTop+intro.offsetHeight;
    const invite=document.querySelector('[data-preview-open]');
    contactFloor=height-Math.max(24,(parseFloat(invite&&getComputedStyle(invite).bottom)||0)+(invite?.offsetHeight||44)+16);
    models.forEach(model=>{model.width=model.label.offsetWidth;model.height=model.label.offsetHeight;model.left=model.panel.offsetLeft;model.right=model.left+model.panel.clientWidth;model.top=model.panel.offsetTop;});
    if(lastState)paint(lastState,true);
  }
  function queueMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(measure);}
  const rotate=(q,v)=>{const [x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx];};
  function enter(next,motion,previous){
    animations.forEach(animation=>animation.cancel());animations.clear();
    if(!motion)return;
    // Contacts reached from a screen without the sphere (Web & App): the sphere fades in first (400ms),
    // then the contact pills follow one by one. From About the pills just travel along with the sphere.
    if(next==='contacts'){
      if(previous)return;
      models.filter(model=>model.mode==='contacts').forEach((model,index)=>{
        const inner=model.label.querySelector('.sphere-tether-motion'),delay=520+index*110;
        const animation=inner.animate([{opacity:0,transform:'translateY(14px) scale(.94)'},{opacity:1,transform:'none'}],{duration:800,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});
        const threadAnimation=model.thread.animate([{opacity:0},{opacity:1}],{duration:600,delay,easing:'ease',fill:'both'});
        [animation,threadAnimation].forEach(item=>{animations.add(item);item.finished.then(()=>{animations.delete(item);item.cancel();},()=>{});});
      });
      return;
    }
    models.filter(model=>model.mode===next).forEach((model,index)=>{
      const inner=model.label.querySelector('.sphere-tether-motion'),delay=(next==='about'?820:200)+index*140;
      const animation=inner.animate([{opacity:0,transform:width<=800?'none':`translate(${index%2?120:-120}px,28px) scale(.95)`},{opacity:1,transform:'none'}],{duration:1000,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});
      const threadAnimation=model.thread.animate([{opacity:0},{opacity:1}],{duration:650,delay,easing:'ease',fill:'both'});
      [animation,threadAnimation].forEach(item=>{animations.add(item);item.finished.then(()=>{animations.delete(item);item.cancel();},()=>{});});
    });
  }
  function paint(state,immediate=false){
    lastState=state;
    const next=state.active?state.mode:'';
    if(mode!==next){const previousMode=mode;returningToAbout=next==='about' && mode==='contacts';previousPose=null;avoidanceRoutes.clear();mode=next;models.forEach(model=>model.initial=false);svg.toggleAttribute('hidden',!mode);enter(mode,state.motion,previousMode);queueMeasure();}
    if(!mode || !state.position){svg.setAttribute('hidden','');return;}
    svg.removeAttribute('hidden');
    if(!width)return;
    const pose=state.position,R=pose.diameter*.5,mobile=width<=800;
    const dt=lastTime?Math.max(0,Math.min(50,(state.time-lastTime)*1000)):16.67;lastTime=state.time;
    const visibleModels=[];
    models.forEach(model=>{
      const visible=model.mode===mode;model.path.style.display=model.dot.style.display=visible?'':'none';if(!visible)return;
      if((mode==='contacts' || returningToAbout) && previousPose && model.initial){
        const scale=pose.diameter/previousPose.diameter;
        model.x=pose.x+(model.x-previousPose.x)*scale;model.y=pose.y+(model.y-previousPose.y)*scale;
        model.previousX=model.x;model.previousY=model.y;
      }
      const rotated=rotate(state.orientation,model.base);
      let ax,ay,homeX,homeY;
      if(mode==='about'){
        const y=.70+rotated[1]*.16,x=Math.max(-Math.sqrt(1-y*y),Math.min(Math.sqrt(1-y*y),rotated[0]*.8));
        ax=pose.x+x*R*.92;ay=pose.y-y*R*.92;
        homeX=ax+rotated[0]*(mobile?24:50);
        homeY=ay-model.height/2-(mobile?45:65)-Math.max(0,rotated[2])*30;
      }else{
        ax=pose.x+rotated[0]*R*.9;ay=pose.y-rotated[1]*R*.9;
        homeX=ax+rotated[0]*(model.width/2+(mobile?24:65));
        homeY=mobile?ay+(rotated[1]>0?-1:1)*(model.height/2+55):ay-rotated[1]*95;
      }
      if(mobile){
        // Project the same rotating anchors into the phone's available reading
        // area. Collision avoidance keeps the orbit clear of copy and neighbours.
        if(mode==='about'){
          const top=bodyBottom+model.height/2+34,bottom=height-model.height/2-30;
          ax=pose.x+rotated[0]*R*.9;ay=pose.y-rotated[1]*R*.9;
          homeX=width/2+rotated[0]*(width/2-model.width/2-26);
          homeY=(top+bottom)/2-rotated[1]*Math.max(0,(bottom-top)/2);
        }else{
          homeX=pose.x+rotated[0]*Math.min(R*.9,width/2-model.width/2-26);
          homeY=pose.y-rotated[1]*R*.82;
        }
      }
      model.ax=ax;model.ay=ay;model.depth=rotated[2];model.targetX=homeX;model.targetY=homeY;visibleModels.push(model);
    });
    function bound(model,x='targetX',y='targetY'){
      // Keep focusable pills inside their section's clipping area as they orbit.
      const left=Math.max(22,model.left+2),right=Math.min(width-22,model.right-2);
      model[x]=Math.max(left+model.width/2,Math.min(right-model.width/2,model[x]));
      const minY=(mode==='about'?bodyBottom:contactIntroBottom)+model.height/2+22;
      const maxY=(mobile && mode==='contacts'?contactFloor:height-15)-model.height/2;
      model[y]=Math.max(Math.min(minY,maxY),Math.min(maxY,model[y]));
    }
    function separate(x='targetX',y='targetY'){
      const physical=x==='x',gap=physical?12:mode==='about'?(mobile && height<=620?14:24):40;
      visibleModels.forEach(model=>bound(model,x,y));
      for(let pass=0;pass<24;pass++){
        let changed=false;
        if(!physical && mode!=='about')visibleModels.forEach(model=>{
          const halfX=model.width/2+14,halfY=model.height/2+14;
          if(Math.abs(model[x]-model.ax)>=halfX || Math.abs(model[y]-model.ay)>=halfY)return;
          const originalX=model[x],originalY=model[y];let best=null;
          for(const [cx,cy] of [[model.ax-halfX,originalY],[model.ax+halfX,originalY],[originalX,model.ay-halfY],[originalX,model.ay+halfY]]){
            model[x]=cx;model[y]=cy;bound(model,x,y);
            let cost=(model[x]-originalX)**2+(model[y]-originalY)**2;
            if(Math.abs(model[x]-model.ax)<halfX-.1 && Math.abs(model[y]-model.ay)<halfY-.1)cost+=1e9;
            visibleModels.forEach(other=>{if(other===model)return;const ox=(model.width+other.width)/2+16-Math.abs(model[x]-other[x]),oy=(model.height+other.height)/2+16-Math.abs(model[y]-other[y]);if(ox>0 && oy>0)cost+=ox*oy*100;});
            if(!best || cost<best.cost)best={x:model[x],y:model[y],cost};
          }
          model[x]=best.x;model[y]=best.y;changed=true;
        });
        for(let i=0;i<visibleModels.length;i++)for(let j=i+1;j<visibleModels.length;j++){
          const a=visibleModels[i],b=visibleModels[j],dx=b[x]-a[x],dy=b[y]-a[y];
          const overlapX=(a.width+b.width)/2+gap-Math.abs(dx),overlapY=(a.height+b.height)/2+gap-Math.abs(dy);
          const routeKey=a.index+':'+b.index;
          if(overlapX<=0 || overlapY<=0){if(pass===0 && !physical)avoidanceRoutes.delete(routeKey);continue;}
          changed=true;
          // Slide along the side we approached; never teleport to a different escape axis.
          const previousX=(b.previousX??b[x])-(a.previousX??a[x]),previousY=(b.previousY??b[y])-(a.previousY??a[y]);
          let route=!physical && mode==='about'?avoidanceRoutes.get(routeKey):null;
          if(!route && !physical && mode==='about'){
            const sideBySide=a.initial && b.initial && Math.abs(b.x-a.x)>=(a.width+b.width)/2+8;
            const stacked=a.initial && b.initial && Math.abs(b.y-a.y)>=(a.height+b.height)/2+8;
            const horizontal=sideBySide || !stacked && overlapX<overlapY;
            route={horizontal,sign:(horizontal?(a.initial&&b.initial?b.x-a.x:dx):(a.initial&&b.initial?b.y-a.y:dy))<0?-1:1};
            avoidanceRoutes.set(routeKey,route);
          }
          const horizontal=route?route.horizontal:physical?Math.abs(previousX)>=(a.width+b.width)/2+gap-.1:overlapX<overlapY;
          if(horizontal){const shift=(overlapX+.05)/2*(route?route.sign:(physical?previousX:dx)<0?-1:1);a[x]-=shift;b[x]+=shift;}
          else {const shift=(overlapY+.05)/2*(route?route.sign:(physical?previousY:dy)<0?-1:1);a[y]-=shift;b[y]+=shift;}
        }
        visibleModels.forEach(model=>bound(model,x,y));
        if(!changed)break;
      }
    }
    separate();
    {
      // Returning labels use the live sphere geometry during transport, then resume soft avoidance.
      const instant=immediate || returningToAbout || !state.motion || visibleModels.some(model=>!model.initial);
      if(instant){
        visibleModels.forEach(model=>{model.x=model.previousX=model.targetX;model.y=model.previousY=model.targetY;model.vx=model.vy=0;model.initial=true;});
      }else if(dt>0){
        // Critically damped motion, in small steps, lets labels make room before contact.
        const steps=Math.ceil(dt/(1000/120)),h=dt/steps/1000,omega=mode==='about'?5.5:9,maxSpeed=mode==='about'?(mobile?90:135):(mobile?160:240);
        for(let step=0;step<steps;step++){
          visibleModels.forEach(model=>{
            model.previousX=model.x;model.previousY=model.y;
            let accelerationX=(model.targetX-model.x)*omega*omega-2*omega*model.vx;
            let accelerationY=(model.targetY-model.y)*omega*omega-2*omega*model.vy;
            if(mode==='about'){const acceleration=Math.hypot(accelerationX,accelerationY),limit=mobile?240:360;if(acceleration>limit){accelerationX*=limit/acceleration;accelerationY*=limit/acceleration;}}
            model.vx+=accelerationX*h;model.vy+=accelerationY*h;
            const speed=Math.hypot(model.vx,model.vy);if(speed>maxSpeed){model.vx*=maxSpeed/speed;model.vy*=maxSpeed/speed;}
            model.x+=model.vx*h;model.y+=model.vy*h;
          });
          separate('x','y');
          visibleModels.forEach(model=>{model.vx=(model.x-model.previousX)/h;model.vy=(model.y-model.previousY)/h;});
        }
      }
    }
    visibleModels.forEach(model=>{
      const {ax,ay}=model;
      model.label.style.transform=`translate3d(${(model.x-model.width/2-model.left).toFixed(2)}px,${(model.y-model.height/2-model.top).toFixed(2)}px,0)`;
      const dx=ax-model.x,dy=ay-model.y,edge=1/Math.max(Math.abs(dx)/(model.width/2),Math.abs(dy)/(model.height/2),1);
      const bx=model.x+dx*edge,by=model.y+dy*edge,below=Math.abs(dy)>Math.abs(dx);
      const midX=(ax+bx)/2,midY=(ay+by)/2;
      model.path.setAttribute('d',below?`M${ax.toFixed(2)},${ay.toFixed(2)} C${ax.toFixed(2)},${midY.toFixed(2)} ${bx.toFixed(2)},${midY.toFixed(2)} ${bx.toFixed(2)},${by.toFixed(2)}`:`M${ax.toFixed(2)},${ay.toFixed(2)} C${midX.toFixed(2)},${ay.toFixed(2)} ${midX.toFixed(2)},${by.toFixed(2)} ${bx.toFixed(2)},${by.toFixed(2)}`);
      model.path.style.opacity=mode==='contacts'?String(.35+Math.max(0,model.depth)*.25):'.55';
      model.dot.setAttribute('cx',ax.toFixed(2));model.dot.setAttribute('cy',ay.toFixed(2));
    });
    previousPose={...pose};
    if(returningToAbout && !state.transitioning)returningToAbout=false;
  }
  const observer=new ResizeObserver(queueMeasure);observer.observe(stage);observer.observe(about.querySelector('.about-columns'));models.forEach(model=>observer.observe(model.label));
  addEventListener('resize',queueMeasure);document.fonts.ready.then(queueMeasure);measure();
  window.subscribePortfolioSphere(paint);
  window.sphereTethersSnapshot=()=>({mode,labels:models.filter(model=>model.mode===mode).map(model=>({name:model.label.textContent.trim()||model.label.querySelector('img')?.alt,x:model.x,y:model.y,path:model.path.getAttribute('d')}))});
})();
