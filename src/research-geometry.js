(() => {
  'use strict';
  const screen=document.getElementById('process'),host=screen?.querySelector('.research-geometry');if(!host)return;
  const stop=host.closest('.process-stop'),tile=host.closest('.process-tile'),svg=host.querySelector('svg'),ns='http://www.w3.org/2000/svg';
  const motion=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);return el;};
  const phi=(1+Math.sqrt(5))/2;
  const points=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]];
  const faces=[],edges=[],edgeMap=new Map();
  const faceGroup=svg.querySelector('.research-faces'),hiddenGroup=svg.querySelector('.research-hidden-edges'),visibleGroup=svg.querySelector('.research-visible-edges');
  const subtract=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
  const edgeKey=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
  for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++){
    if(Math.abs(dot(subtract(points[a],points[b]),subtract(points[a],points[b]))-4)>.00001)continue;
    const edge={a,b,faces:[],front:null,element:make('line',{'class':'research-edge',stroke:'#818692','stroke-width':1.5,'stroke-linecap':'round','vector-effect':'non-scaling-stroke'})};
    edgeMap.set(edgeKey(a,b),edge);edges.push(edge);
  }
  for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++)for(let c=b+1;c<points.length;c++){
    if(!edgeMap.has(edgeKey(a,b))||!edgeMap.has(edgeKey(b,c))||!edgeMap.has(edgeKey(c,a)))continue;
    const vertices=[a,b,c],normal=cross(subtract(points[b],points[a]),subtract(points[c],points[a]));
    if(dot(normal,points[a])<0)[vertices[1],vertices[2]]=[vertices[2],vertices[1]];
    const face={vertices,front:false,element:make('polygon',{'class':'research-face',fill:'#f8f9fc',stroke:'none'})};
    faceGroup.append(face.element);
    for(const [i,j]of[[a,b],[b,c],[c,a]])edgeMap.get(edgeKey(i,j)).faces.push(faces.length);
    faces.push(face);
  }
  const scale=48/Math.hypot(1,phi),camera=240;
  let frame=0,lastTime=0,lastPaint=0,phase=-.35,frames=0,intersecting=true;
  const allowed=()=>screen.classList.contains('is-visible')&&stop.classList.contains('is-current')&&intersecting&&!document.hidden&&!reduced.matches&&(!motion||motion.checked);
  function render(){
    const yaw=phase,pitch=.42+Math.sin(phase*.6)*.16,roll=-.14;
    const rotated=points.map(([x,y,z])=>{
      const a=x*Math.cos(yaw)+z*Math.sin(yaw),b=-x*Math.sin(yaw)+z*Math.cos(yaw),c=y*Math.cos(pitch)-b*Math.sin(pitch),d=y*Math.sin(pitch)+b*Math.cos(pitch);
      return[(a*Math.cos(roll)-c*Math.sin(roll))*scale,(a*Math.sin(roll)+c*Math.cos(roll))*scale,d*scale];
    });
    const projected=rotated.map(([x,y,z])=>{const lens=camera/(camera-z);return{x:80+x*lens,y:70-y*lens};});
    faces.forEach(face=>{
      const [a,b,c]=face.vertices.map(i=>rotated[i]);
      const normal=cross(subtract(b,a),subtract(c,a));
      face.front=dot(normal,[-a[0],-a[1],camera-a[2]])>0;
      face.element.style.display=face.front?'':'none';
      if(face.front)face.element.setAttribute('points',face.vertices.map(i=>projected[i].x.toFixed(3)+','+projected[i].y.toFixed(3)).join(' '));
    });
    edges.forEach(edge=>{
      const front=edge.faces.some(i=>faces[i].front),a=projected[edge.a],b=projected[edge.b];
      if(front!==edge.front){
        edge.front=front;(front?visibleGroup:hiddenGroup).append(edge.element);
        edge.element.setAttribute('stroke-dasharray',front?'none':'2.6 3.1');
        edge.element.setAttribute('stroke-opacity',front?'1':'.5');
      }
      for(const [key,value]of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y}))edge.element.setAttribute(key,value.toFixed(3));
    });
    frames++;
  }
  function tick(now){frame=0;if(!allowed()){lastTime=0;return;}const dt=lastTime?Math.min(60,now-lastTime):0;lastTime=now;phase+=dt*.00029;if(now-lastPaint>=32){render();lastPaint=now;}frame=requestAnimationFrame(tick);}
  function sync(){if(allowed()){if(!frame){lastTime=0;frame=requestAnimationFrame(tick);}}else{cancelAnimationFrame(frame);frame=0;lastTime=0;}}
  const observer=new MutationObserver(sync);observer.observe(screen,{attributes:true,attributeFilter:['class','inert']});observer.observe(stop,{attributes:true,attributeFilter:['class']});
  new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting;sync();},{root:screen.querySelector('.process-viewport')}).observe(tile);
  motion?.addEventListener('change',sync);reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  window.researchGeometrySnapshot=()=>({active:allowed(),frames,phase,nodes:points.length,links:edges.length,faces:faces.length,visibleEdges:edges.filter(edge=>edge.front).length,hiddenEdges:edges.filter(edge=>!edge.front).length,closed:edges.every(edge=>edge.faces.length===2)});
  render();sync();
})();
