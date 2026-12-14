(() => {
'use strict';
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const noPointer=matchMedia('(hover:none)');
const hero=one('.hero-main'),art=one('.portrait'),portrait=one('.artist'),copy=one('.hero-type'),rotor=one('.hero-rotor');
const layers=[one('.hero-main .paths.front')].map(c=>c?.getContext('2d'));
const regions=all('.frame,.audit-window'),marks=all('.spark');
let W,H,ratio,haloX=.5,haloY=.30,lastFrame=0,req=0,targetX=0,targetY=0,x=0,y=0,offset=0,measured=false;
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
/* An annular wire ribbon in a shallow plane above the portrait. */
const paint=(layer,angle,phase,drop)=>{
  if(!layer)return;
  layer.clearRect(0,0,W,H);
  const size=.89;
  const cx=W*(haloX+.008*x)-Math.min(17,W*.023);
  const cy=H*(haloY+drop);
  const tiltCos=Math.cos(angle),tiltSin=Math.sin(angle);
  const strands=W<520?12:20, samples=154;
  const ink=layer.createLinearGradient(cx-W*.18*size,0,cx+W*.22*size,0);
  ink.addColorStop(0,'#181816');ink.addColorStop(.39,'#181816');
  ink.addColorStop(.58,'#ff491b');ink.addColorStop(1,'#ff491b');
  layer.strokeStyle=ink;layer.lineJoin='round';
  const radius=W*(.209+.009*Math.sin(phase*.62));
  for(let j=0;j<strands;j++){
    const unit=2*j/(strands-1)-1;
    layer.beginPath();
    for(let k=0;k<=samples;k++){
      const t=Math.PI*2*k/samples;
      // Twisting cross-section, stable centerline; the seam is closed at 2π.
      const twist=2*t+phase+.22*Math.cos(3*t);
      const side=unit*.022*W*Math.cos(twist);
      const a=(radius+side)*Math.cos(t);
      const b=H*(.112+.012*Math.cos(phase*.65))*Math.sin(t)
             +H*.047*unit*Math.sin(twist)+H*.008*Math.sin(3*t+phase);
      const px=cx+size*(tiltCos*a-tiltSin*b),py=cy+size*(tiltSin*a+tiltCos*b);
      if(!k)layer.moveTo(px,py);else layer.lineTo(px,py);
    }
    layer.closePath();
    layer.lineWidth=bound(W/1190,.56,1.12)*(j===0||j===strands-1?1.4:1);
    layer.stroke();
  }
};
/* The orbital phase is a pure monotonic clock. Mouse and scroll can move
   the camera, but they never enter the phase or suspend its timeline. */
let spinFrame=0,spinVisible=true,lastPaint=-100;
const canvas=layers[0]?.canvas;
let coverOnscreen=!('IntersectionObserver' in window);
function syncRotor(){
  rotor?.classList.toggle('is-turning',coverOnscreen&&!reduce.matches&&!document.hidden);
}
if(rotor&&window.IntersectionObserver){
  new IntersectionObserver(([entry])=>{coverOnscreen=entry.isIntersecting;syncRotor()}).observe(rotor);
}
document.addEventListener('visibilitychange',syncRotor);
reduce.addEventListener('change',syncRotor);
syncRotor();
function paintOrbit(now){
  spinFrame=0;
  if(!spinVisible||document.hidden||!canvas)return;
  if(!measured)measure();
  const moving=!reduce.matches;
  if(W&&(!moving||now-lastPaint>=15.4)){
    const phase=moving?now*.00111:0;
    const tilt=-.113+Math.sin(phase*.51)*.022+offset*.07+x*.024+y*.014;
    paint(layers[0],tilt,phase,offset*.15+y*.013);
    lastPaint=now;
  }
  if(moving)startOrbit();
}
function startOrbit(){
  if(!spinFrame&&spinVisible&&!document.hidden&&canvas)spinFrame=requestAnimationFrame(paintOrbit);
}
if(canvas&&window.IntersectionObserver){
  new IntersectionObserver(entries=>{
    spinVisible=entries[0].isIntersecting;
    if(spinVisible)startOrbit();
    else if(spinFrame){cancelAnimationFrame(spinFrame);spinFrame=0}
  }).observe(canvas);
}
document.addEventListener('visibilitychange',startOrbit);
reduce.addEventListener('change',()=>{lastPaint=-100;startOrbit()});
startOrbit();

function measure(){
  const b=layers[0]?.canvas?.getBoundingClientRect();
  if(!b?.width)return;
  W=b.width;H=b.height;ratio=Math.min(2,window.devicePixelRatio||1);
  for(const ctx of layers){
    if(!ctx)continue;
    ctx.canvas.width=Math.round(W*ratio);ctx.canvas.height=Math.round(H*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  // The head is 47% across the cutout. The orbit sits just clear of its crown.
  if(portrait && portrait.offsetWidth && H){
    haloX=bound(((W/2)-.03*portrait.offsetWidth)/W,.28,.72);
    haloY=bound((portrait.offsetTop+.011*portrait.offsetHeight)/H-.176,.27,.68);
  }
  measured=true;lastPaint=-100;startOrbit();
}
function draw(time){
  req=0;
  const r=hero?.getBoundingClientRect()||{top:0,bottom:0,height:0},active=r.bottom>0&&r.top<innerHeight;
  const move=!reduce.matches&&!document.hidden,travel=move?bound(-r.top/Math.max(1,r.height),0,1):0;
  const target=move?travel:0;
  const step=bound((time-lastFrame)/95,0,1);lastFrame=time;
  x=move?x+(targetX-x)*step:0;y=move?y+(targetY-y)*step:0;
  offset+= (target-offset)*Math.min(1,step*1.6);
  if(!measured)measure();
  if(active && W){
    const height=art?.clientHeight||0;
    rotor?.style.setProperty('--rotor-scale',1-.12*offset);
    rotor?.style.setProperty('--dx',x*W*.016+'px');
    rotor?.style.setProperty('--dy',(-.012*y+.06*offset)*height+'px');
    portrait?.style.setProperty('--headY',height*(.074*offset+y*.006)+'px');
    portrait?.style.setProperty('--zoom',1+.06*offset);
    copy?.style.setProperty('--typeY',-offset*height*.05+'px');
  }
  for(const m of marks) m.style.setProperty('--roll',move?(scrollY*.085+x*19)+'deg':'0deg');
  for(const el of regions){
    const b=el.getBoundingClientRect();
    if(b.top>innerHeight||b.bottom<0)continue;
    const p=move?bound((innerHeight-b.top)/(innerHeight+b.height),0,1):.5;
    el.style.setProperty('--pan',(p-.5)*10+'%');
    el.style.setProperty('--round',bound(70-p*74,8,50)+'%');
  }
  if(active&&move&&(Math.abs(x-targetX)>.0009||Math.abs(y-targetY)>.0009||Math.abs(offset-target)>.0009))schedule();
}
function schedule(){if(!req) req=requestAnimationFrame(draw)}
document.addEventListener('visibilitychange',schedule);
portrait?.addEventListener('load',()=>{measured=false;schedule()});
addEventListener('resize',()=>{measured=false;schedule()},{passive:true});
addEventListener('scroll',schedule,{passive:true});
reduce.addEventListener('change',()=>{offset=0;schedule()});
if(art&&window.ResizeObserver)new ResizeObserver(()=>{measured=false;schedule()}).observe(art);
if(window.IntersectionObserver){
  const io=new IntersectionObserver((entries)=>{
    for(const e of entries)if(e.isIntersecting){
      e.target.classList.add(e.target.matches('.project')?'on':'entered');io.unobserve(e.target)
    }
  },{rootMargin:'0px 0px -4% 0px'});
  all('.section h2,.project,.voice p,.metrics>div,.service').forEach(el=>io.observe(el));
}
schedule();
})();
