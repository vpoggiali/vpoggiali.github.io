(()=>{
 const lab=document.getElementById('radar-lab');
 const el=id=>document.getElementById('rl-'+id);
 const set=(id,values)=>Object.entries(values).forEach(([k,v])=>el(id).setAttribute(k,v));
 const buttons=[...lab.querySelectorAll('[data-angle]')],copies=[...lab.querySelectorAll('.rl-copy')];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const rad=Math.PI/180, origin=[135,103], R=4500;
 const plus=([x,y],a,d)=>[x+Math.sin(a)*d,y+Math.cos(a)*d];
 const point=([x,y])=>x.toFixed(3)+' '+y.toFixed(3);
 const line=(a,b)=>'M'+point(a)+'L'+point(b);
 const arc=(o,a,b,r)=>'M'+point(plus(o,a,r))+'A'+r+' '+r+' 0 0 '+(b<a?1:0)+' '+point(plus(o,b,r));
 // Solve the intersection of the look ray and a circular cross section.
 function geometry(degrees){
  const a=degrees*rad,D=R+205;
  const hit=plus(origin,a,D*Math.cos(a)-Math.sqrt(R*R-D*D*Math.sin(a)**2));
  const tilt=Math.asin((hit[0]-135)/R);
  return {hit,a,tilt,reflected:Math.PI-a-2*tilt};
 }
 const limb=x=>308+R-Math.sqrt(R*R-(x-135)**2);
 const horizon=Array.from({length:67},(_,i)=>[10*i,limb(10*i)]);
 set('limb',{d:'M'+horizon.map(point).join('L')+'V430H0Z'});
 let seed=401;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function add(id,tag,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  el(id).append(node)
 }
 for(let i=0;i<140;i++)add('stars','circle',{cx:random()*660,cy:random()*330,r:random()*1.1+.25,opacity:.13+random()*.55});
 for(let j=1;j<17;j++){
  const pts=horizon.map(([x,y])=>[x,y+j*7+Math.sin(x/33+j*.38)*5+Math.sin(x/14+j*.22)*2+random()*4]);
  add('ridges','path',{d:'M'+pts.map(point).join('L'),fill:'none',stroke:j%3?'#ffc885':'#4b1f21',opacity:.19,'stroke-width':j%3?1.6:5});
 }
 const spec=geometry(50),normal=Math.PI-spec.tilt;
 const earth=plus(spec.hit,spec.reflected,257);
 const station=plus(spec.hit,spec.reflected,205);
 set('globe',{transform:'translate('+point(earth)+')'});
 set('station',{transform:'translate('+point(station)+') rotate('+(180-spec.reflected/rad)+')'});
 set('normal',{d:line(spec.hit,plus(spec.hit,normal,125))});
 set('arcs',{d:arc(spec.hit,normal,Math.PI+spec.a,43)+arc(spec.hit,normal,spec.reflected,43)});
 function arrow(a,b){
  const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const mid=a.map((v,i)=>v+.58*(b[i]-v));
  return line(plus(mid,angle+Math.PI-.5,11),mid)+'L'+point(plus(mid,angle+Math.PI+.5,11));
 }
 let angle=35,frame,mode=0,observer;
 function turn(deg){
  angle=deg;
  set('craft',{transform:'rotate('+(-deg)+')'});
  set('angle',{d:deg>.1?arc(origin,0,deg*rad,74):''});
 }
 function show(index,animate=true,explicitReplay=false){
  observer?.disconnect();
  cancelAnimationFrame(frame);
  mode=index;
  const degrees=Number(buttons[index].dataset.angle),initial=angle;
  const {hit,a,tilt}=geometry(degrees),bi=index===2;
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));copies[i].hidden=i!==index});
  el('desc').textContent=[
   'The orbiter points 35 degrees off nadir and receives backscatter from a strip of terrain.',
   'The orbiter looks straight down and times the round trip of its radar pulse.',
   'The orbiter points 50 degrees off nadir. A specular reflection travels to a Deep Space Network antenna on Earth.'
  ][index];
  const feed=plus(origin,a,46),end=bi?station:feed;
  const half=index===0?34:9;
  const edge=dx=>[hit[0]+dx,limb(hit[0]+dx)];
  set('beam',{d:line(feed,edge(-half))+'L'+point(edge(half))+'Z'});
  set('spot',{cx:hit[0],cy:hit[1],rx:half,ry:5,transform:'rotate('+tilt/rad+' '+point(hit)+')'});
  set('out',{d:line(feed,hit)});
  set('back',{d:line(hit,end)});
  set('out-arrow',{d:arrow(feed,hit)});
  set('back-arrow',{d:arrow(hit,end)});
  const visible=on=>{
   for(const id of ['rays','beam','spot','spec'])set(id,{visibility:on&&(id!=='spec'||bi)?'visible':'hidden'})
  };
  set('pulse',{visibility:'hidden'});
  if(!animate||(motion.matches&&!explicitReplay)){turn(degrees);visible(true);return}
  let start;
  const duration=initial===degrees?0:550;
  visible(!duration);
  function tick(now){
   start ??= now;
   const elapsed=now-start;
   if(elapsed<duration){
    const u=elapsed/duration;turn(initial+(degrees-initial)*u*u*(3-2*u));
   }else{
    turn(degrees);visible(true);
    const t=(elapsed-duration)/950;
    if(t>=2){set('pulse',{visibility:'hidden'});return}
    const [from,to,u]=t<1?[feed,hit,t]:[hit,end,t-1];
    set('pulse',{visibility:'visible',color:t<1?'#ffc178':'#7ce6ed',transform:'translate('+point(from.map((v,i)=>v+u*(to[i]-v)))+')'});
   }
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick)
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
 el('replay').onclick=()=>show(mode,true,true);
 motion.addEventListener('change',()=>show(mode,false));
 show(0,false);
 // Trigger the original SAR demonstration once, only when students can see it.
 if(!motion.matches && 'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=.55))return;
   turn(0);
   show(0);
  },{threshold:.55});
  observer.observe(lab.querySelector('.rl-view'));
 }
})();
