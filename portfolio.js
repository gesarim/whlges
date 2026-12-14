/* WHLGES / paper gallery. No page-global handlers or third-party code. */
(() => {
 'use strict';
 const root=document.querySelector('#cases.wg-gallery'), viewer=document.getElementById('wg-viewer');
 if(!root || !viewer || root.hasAttribute('data-gallery-bound')) return;
 const one=(s,n=root)=>n.querySelector(s), all=(s,n=root)=>Array.from(n.querySelectorAll(s));
 const cards=all('.wg-item'), filters=all('[data-filter]'), views=all('[data-view]');
 if(!cards.length){root.hidden=true;return}
 const show=one('.wg-show'), stage=one('.wg-stage');
 const scroll=one('.wg-scroll',viewer), photo=one('#work-full',viewer), zoom=one('.wg-zoom',viewer);
 const media=query=>typeof window.matchMedia==='function'?window.matchMedia(query):{matches:false};
 const reduce=media('(prefers-reduced-motion: reduce)');
 const mobile=media('(max-width:740px)');
 const onChange=(query,handler)=>{
   if(query.addEventListener)query.addEventListener('change',handler);
   else query.addListener?.(handler);
 };
 const name=card=>one('.wg-name',card).textContent;
 const digits=n=>String(n).padStart(2,'0');
 const cycle=(i,n)=>(i+n)%n;
 let visible=cards.slice(),active=0,selected=0;
 const isStage=()=>show.dataset.layout==='stage';
 const count=i=>digits(i+1)+' / '+digits(visible.length);
 const setChoice=(items,current)=>items.forEach(b=>b.setAttribute('aria-pressed',String(current===b)));

 // Keep rotation off desktop; reset the reading time after each interaction.
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='wg-toggle';
 toggle.setAttribute('aria-controls',stage.id);
 one('.wg-nav output').after(toggle);
 let timer, paused=false, inView=false, start=null, suppressUntil=0;
 function syncRotation(){
   clearTimeout(timer);
   const automatic=mobile.matches&&!reduce.matches&&isStage()&&visible.length>1&&!paused;
   toggle.dataset.paused=String(paused);
   toggle.setAttribute('aria-label',paused?'Включить автопрокрутку':'Остановить автопрокрутку');
   const live=automatic?'off':'polite';
   one('.wg-info').setAttribute('aria-live',live);
   one('.wg-nav output').setAttribute('aria-live',live);
   if(!automatic||!inView||document.hidden||viewer.open||start)return;
   timer=setTimeout(()=>{
     if(document.querySelector('dialog[open]')||one('.wg-item:focus-visible'))syncRotation();
     else shift(1);
   },4700);
 }
 toggle.addEventListener('click',()=>{paused=!paused;syncRotation()});
 document.addEventListener('visibilitychange',syncRotation);
 // Autoplay is optional. Old WebKit may lack the observer or the
 // MediaQueryList event API; neither is needed for normal navigation.
 let mirror=null;
 function syncMirror(){
   mirror?.remove();mirror=null;
   if(!isStage()||visible.length!==2)return;
   // A two-work filter has the same previous and next case. Render only
   // its print on the opposite side, never another CMS item or viewer entry.
   const other=visible[1-active];
   mirror=document.createElement('button');
   mirror.type='button';mirror.className='wg-item wg-mirror';mirror.tabIndex=-1;
   mirror.style.setProperty('--pos',active===0?-1:1);
   mirror.setAttribute('aria-label','Выбрать: '+name(other));
   mirror.setAttribute('aria-controls',stage.id);
   mirror.append(one('.wg-print',other).cloneNode(true));
   mirror.addEventListener('click',e=>{
     if(e.detail&&performance.now()<suppressUntil)return;
     shift(1);
   });
   stage.append(mirror);
 }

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
     // Reflect the attribute itself: older WebKit accepts an arbitrary
     // .inert property without clearing the initial SSR [inert] style.
     card.toggleAttribute('inert',deck&&Math.abs(offset)>1);
     card.tabIndex=side?-1:0;
     const look=one('.wg-look',card).textContent.trim()||'Рассмотреть проект';
     card.setAttribute('aria-label',(side?'Выбрать: ':look+': ')+name(card));
     if(side){card.removeAttribute('aria-haspopup');card.setAttribute('aria-controls',stage.id)}
     else{card.setAttribute('aria-haspopup','dialog');card.setAttribute('aria-controls',viewer.id)}
   }
   const current=visible[active];
   one('.wg-info h3').textContent=name(current);
   one('.wg-info p').textContent=one('.wg-about',current).textContent;
   one('.wg-nav output').textContent=count(active);
   one('.wg-nav').hidden=n<2;
   syncMirror();
   syncRotation();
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
 // Raw GitHub Pages markup has a relative cover, whereas the CMS supplies
 // its own complete path (including uploaded artwork and non-numeric IDs).
 const notice=document.createElement('p');
 notice.className='wg-notice';
 notice.setAttribute('role','status');
 notice.hidden=true;
 photo.before(notice);
 photo.addEventListener('error',()=>{
   const cover=one('img',visible[selected]).getAttribute('src');
   notice.hidden=false;
   zoom.disabled=true;
   scroll.classList.remove('wg-zoomed');
   if(cover&&photo.getAttribute('src')!==cover){
     notice.textContent='Не удалось загрузить весь макет. Показана обложка.';
     photo.src=cover;
   }else{
     notice.textContent='Не удалось загрузить макет. Проверьте подключение и откройте проект заново.';
     photo.hidden=true;
   }
 });
 function renderProject(index){
   selected=cycle(index,visible.length);
   const item=visible[selected];
   one('#work-title',viewer).textContent=name(item);
   one('.wg-nav',viewer).hidden=visible.length===1;
   one('.wg-nav output',viewer).textContent=count(selected);
   photo.alt=one('img',item).alt||name(item);
   notice.hidden=true;
   photo.hidden=false;
   zoom.disabled=false;
   const cover=one('img',item).getAttribute('src');
   photo.src=item.dataset.full||cover.replace(/cover-(\d+)\.webp(?=[?#]|$)/,'work-$1.webp');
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
 stage.addEventListener('pointerdown',e=>{
   if(!isStage()||e.button!==0||!e.isPrimary)return;
   start=[e.clientX,e.clientY,e.pointerId];
   clearTimeout(timer);
   const source=e.target.closest('.wg-item')||stage;
   if(e.isTrusted&&source.setPointerCapture&&!source.hasPointerCapture?.(e.pointerId)){
     try{source.setPointerCapture(e.pointerId)}catch{/* A cancelled touch no longer owns this pointer. */}
   }
 });
 stage.addEventListener('pointercancel',()=>{start=null;syncRotation()});
 stage.addEventListener('pointerup',e=>{
   if(!start||e.pointerId!==start[2])return;
   const dx=e.clientX-start[0],dy=e.clientY-start[1];
   start=null;
   if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.5){
     shift(dx>0?-1:1);suppressUntil=performance.now()+360;
   }else syncRotation();
 });
 cards.forEach(c=>c.addEventListener('click',e=>{
   if(e.detail&&performance.now()<suppressUntil)return;
   const i=visible.indexOf(c);
   if(i<0)return;
   if(isStage()&&active!==i){active=i;paint();return}
   clearTimeout(timer);
   renderProject(i);viewer.showModal();scroll.focus({preventScroll:true});
 }));
 zoom.addEventListener('click',()=>changeScale());
 photo.addEventListener('click',e=>{if(!zoom.disabled)changeScale(undefined,e)});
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
 paint();
 stage.setAttribute('data-ready','');
 root.setAttribute('data-gallery-bound','');
 schedule();
 onChange(reduce,schedule);
 onChange(mobile,syncRotation);
 onChange(reduce,syncRotation);
 if(typeof window.IntersectionObserver==='function'){
   new IntersectionObserver(([entry])=>{
     inView=entry.intersectionRatio>=.5;
     syncRotation();
   },{threshold:.5}).observe(stage);
 }else{
   const checkView=()=>{
     const rect=stage.getBoundingClientRect();
     const onScreen=Math.min(rect.bottom,innerHeight)-Math.max(rect.top,0)>=rect.height/2&&rect.height>0;
     if(onScreen!==inView){inView=onScreen;syncRotation()}
   };
   addEventListener('scroll',checkView,{passive:true});
   addEventListener('resize',checkView,{passive:true});
   checkView();
 }
})();
