/* WHLGES / paper gallery. No page-global handlers or third-party code. */
(() => {
 'use strict';
 const root=document.querySelector('#cases.wg-gallery'), viewer=document.getElementById('wg-viewer');
 if(!root || !viewer) return;
 const one=(s,n=root)=>n.querySelector(s), all=(s,n=root)=>Array.from(n.querySelectorAll(s));
 const cards=all('.wg-item'), filters=all('[data-filter]'), views=all('[data-view]');
 const show=one('.wg-show'), stage=one('.wg-stage');
 const scroll=one('.wg-scroll',viewer), photo=one('#work-full',viewer), zoom=one('.wg-zoom',viewer);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const name=card=>one('.wg-name',card).textContent;
 const digits=n=>String(n).padStart(2,'0');
 const cycle=(i,n)=>(i+n)%n;
 let visible=cards.slice(),active=0,selected=0;
 const isStage=()=>show.dataset.layout==='stage';
 const count=i=>digits(i+1)+' / '+digits(visible.length);
 const setChoice=(items,current)=>items.forEach(b=>b.setAttribute('aria-pressed',String(current===b)));

 function paint(){
   const deck=isStage(),n=visible.length;
   for(const card of cards){
     const i=visible.indexOf(card);
     card.hidden=i<0;
     if(i<0)continue;
     let offset=i-active;
     if(offset>n/2) offset-=n;
     if(offset< -n/2) offset+=n;
     const side=deck&&offset!==0;
     card.style.setProperty('--pos',Math.min(2,Math.max(-2,offset)));
     card.toggleAttribute('data-current',!side);
     card.inert=deck&&Math.abs(offset)>1;
     card.tabIndex=side?-1:0;
     card.setAttribute('aria-label',(side?'Выбрать: ':window.LANDING_CONFIG.copy['cases-look']+': ')+name(card));
     if(side){card.removeAttribute('aria-haspopup');card.setAttribute('aria-controls',stage.id)}
     else{card.setAttribute('aria-haspopup','dialog');card.setAttribute('aria-controls',viewer.id)}
   }
   const current=visible[active];
   one('.wg-info h3').textContent=name(current);
   one('.wg-info p').textContent=one('.wg-about',current).textContent;
   one('.wg-nav output').textContent=count(active);
   one('.wg-nav').hidden=n<2;
 }
 function shift(offset){active=cycle(active+offset,visible.length);paint()}
 function changeScale(force,event){
   const w=photo.offsetWidth,h=photo.offsetHeight;
   if(!w||!h)return;
   const xp=event?event.offsetX/w:(scroll.scrollLeft+scroll.clientWidth/2)/w;
   const yp=event?event.offsetY/h:(scroll.scrollTop+scroll.clientHeight/2)/h;
   const big=force===undefined?!scroll.classList.contains('wg-zoomed'):force;
   scroll.classList.toggle('wg-zoomed',big);
   zoom.setAttribute('aria-pressed',String(big));
   zoom.setAttribute('aria-label',big?'Уменьшить макет':'Увеличить макет');
   scroll.scrollLeft=photo.offsetWidth*xp-scroll.clientWidth/2;
   scroll.scrollTop=photo.offsetHeight*yp-scroll.clientHeight/2;
 }
 function renderProject(index){
   selected=cycle(index,visible.length);
   const item=visible[selected];
   one('#work-title',viewer).textContent=name(item);
   one('.wg-nav',viewer).hidden=visible.length===1;
   one('.wg-nav output',viewer).textContent=count(selected);
   photo.alt=one('img',item).alt||name(item);
   photo.src=item.dataset.full;
   scroll.classList.remove('wg-zoomed');
   zoom.setAttribute('aria-pressed','false');zoom.setAttribute('aria-label','Увеличить макет');
   scroll.scrollTo({left:0,top:0,behavior:'instant'});
 }
 function wireNav(host,next){
   all('[data-dir]',host).forEach(b=>b.addEventListener('click',()=>next(Number(b.dataset.dir))));
   host.addEventListener('keydown',e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.metaKey||e.ctrlKey||e.altKey)return;
     if(host===show&&!isStage())return;
     if(host===viewer&&scroll.classList.contains('wg-zoomed')&&e.target===scroll)return;
     e.preventDefault();
     next(e.key==='ArrowRight'?1:-1);
     if(host===show&&e.target.closest('.wg-item'))visible[active].focus({preventScroll:true});
   });
 }
 wireNav(show,shift);
 wireNav(viewer,by=>renderProject(selected+by));
 filters.forEach(b=>b.addEventListener('click',()=>{
   setChoice(filters,b);
   visible=cards.filter(c=>b.dataset.filter==='all'||b.dataset.filter===c.dataset.category);
   active=0;
   paint();
 }));
 views.forEach(b=>b.addEventListener('click',()=>{
   setChoice(views,b);
   show.dataset.layout=b.dataset.view;
   paint();
   changePerspective();
 }));
 let start=null,suppressUntil=0;
 stage.addEventListener('pointerdown',e=>{
   if(!isStage()||e.button!==0||!e.isPrimary)return;
   start=[e.clientX,e.clientY,e.pointerId];
 });
 stage.addEventListener('pointercancel',()=>{start=null});
 stage.addEventListener('pointerup',e=>{
   if(!start||e.pointerId!==start[2])return;
   const dx=e.clientX-start[0],dy=e.clientY-start[1];
   start=null;
   if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.5){
     shift(dx>0?-1:1);suppressUntil=performance.now()+240;
   }
 });
 cards.forEach(c=>c.addEventListener('click',e=>{
   if(e.detail&&performance.now()<suppressUntil)return;
   const i=visible.indexOf(c);
   if(i<0)return;
   if(isStage()&&active!==i){active=i;paint();return}
   renderProject(i);viewer.showModal();scroll.focus({preventScroll:true});
 }));
 zoom.addEventListener('click',()=>changeScale());
 photo.addEventListener('click',e=>changeScale(undefined,e));
 one('.wg-close',viewer).addEventListener('click',()=>viewer.close());
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('close',()=>{
   active=selected;paint();
   visible[active].focus({preventScroll:true});
 });
 let frame=0;
 function changePerspective(){
   frame=0;
   if(reduce.matches||!isStage()){stage.style.removeProperty('--unfold');return}
   const r=stage.getBoundingClientRect();
   if(r.top>innerHeight||r.bottom<0)return;
   const fraction=(innerHeight-r.top)/(innerHeight+r.height);
   stage.style.setProperty('--unfold',Math.max(0,17-38*fraction)+'deg');
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(changePerspective)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 reduce.addEventListener('change',schedule);
 paint();schedule();
})();
