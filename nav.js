/* A single set of links is used in all positions, including the compact menu. */
(() => {
  'use strict';
  const header = document.getElementById('top');
  const main = document.getElementById('main');
  const rail = header?.querySelector('.nav-rail');
  const line = header?.querySelector('.read-line');
  const links = header?.querySelector('#nav');
  const button = header?.querySelector('.menu');
  if (!main || !rail || !line || !links || !button) return;
  const menuName=button.getAttribute('aria-label')||'Меню';
  function mobileCaption(){
    const selected=current?.textContent.trim();
    const caption=selected||menuName;
    const label=docked&&selected ? menuName+': '+selected : menuName;
    if(button.dataset.caption!==caption)button.dataset.caption=caption;
    if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
    button.toggleAttribute('data-marked',Boolean(selected));
  }
  const mobile = matchMedia('(max-width:880px)');
  const root = document.documentElement;
  let sections=[], anchors=[], current=null, frame=0, fit=true, docked=false;
  const open = () => header.classList.contains('expanded');
  function toggle(on, returnFocus=false) {
    if (on && (button.hidden || !header.hasAttribute('data-collapsed'))) return;
    header.classList.toggle('expanded',on);
    button.setAttribute('aria-expanded',String(on));
    if (returnFocus) button.focus({preventScroll:true});
  }
  function collect() {
    // The CMS can reorder or omit any section, and it can omit the entire nav.
    // Maps only real links; never invents a navigation entry for an unlisted section.
    current?.removeAttribute('aria-current');
    current=null;
    sections=Array.from(main.children).filter(el=>el.tagName==='SECTION'&&!el.hidden);
    anchors=Array.from(links.querySelectorAll('a[href^="#"]'));
    for(const a of anchors){
      a.hidden=!sections.some(s=>s.id && '#'+s.id===a.getAttribute('href'));
      a.removeAttribute('aria-current');
    }
    button.hidden=links.hidden=!anchors.some(a=>!a.hidden);
    header.toggleAttribute('data-no-nav',button.hidden);
    if(button.hidden&&open())toggle(false);
    fit=true;
    queue();
  }
  function fitMenu() {
    fit=false;
    const wasCollapsed=header.hasAttribute('data-collapsed');
    const prev=document.activeElement;
    let collapsed=mobile.matches;
    if (!collapsed&&!links.hidden) {
      // Allow long custom labels and text zoom to select the mobile presentation.
      header.removeAttribute('data-collapsed');
      collapsed=rail.scrollWidth>rail.clientWidth+1;
    }
    header.toggleAttribute('data-collapsed',collapsed);
    if (!collapsed) {
      if (open())toggle(false);
      if(prev===button) (current||anchors.find(a=>!a.hidden))?.focus({preventScroll:true});
    } else if(!wasCollapsed&&links.contains(prev)) button.focus({preventScroll:true});
  }
  function update(){
    frame=0;
    const y=Math.max(0,window.scrollY);
    const height=root.clientHeight;
    const total=Math.max(0,root.scrollHeight-height);
    const progress=total ? Math.min(1,y/total) : 0;
    const transfer= !docked && rail.contains(document.activeElement) &&
      document.activeElement.matches('.brand,.top-cta');
    const nextDock=y>(docked?12:Math.min(52,header.offsetHeight*.58));
    if(nextDock!==docked){
      docked=nextDock;
      header.toggleAttribute('data-docked',docked);
      fit=true;
    }
    if(fit)fitMenu();
    const cursor=Math.min(height*.45,Math.max(96,height*.30));
    // Sections without menu links extend the last real anchor's reading range.
    // Use rendered DOM order, not template indices or an assumed content order.
    const atEnd=total>0&&y>=total-1;
    let selected=null;
    for(const section of sections){
      if(!section.id||section.hidden)continue;
      const link=anchors.find(a=>!a.hidden&&a.getAttribute('href')==='#'+section.id);
      if(!link)continue;
      const b=section.getBoundingClientRect();
      if(b.height>0&&(atEnd||b.top<=cursor))selected=link;
    }
    if(current!==selected){
      current?.removeAttribute('aria-current');
      current=selected;
      current?.setAttribute('aria-current','location');
    }
    mobileCaption();
    if(docked && transfer && !button.hidden){
      const target=header.hasAttribute('data-collapsed') ? button : current||anchors.find(a=>!a.hidden);
      target?.focus({preventScroll:true});
    }
    line.style.transform='scaleX('+progress.toFixed(6)+')';
    const n=String(Math.round(100*progress));
    if(line.getAttribute('aria-valuenow')!==n)line.setAttribute('aria-valuenow',n);
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function layout(){fit=true;queue()}

  button.addEventListener('click',e=>{
    toggle(!open());
    if(open()&&e.detail===0) (current||anchors.find(a=>!a.hidden))?.focus({preventScroll:true});
  });
  button.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Tab'].includes(e.key))return;
    if(e.key==='Tab'&&(!open()||e.shiftKey))return;
    e.preventDefault();toggle(true);
    const available=anchors.filter(a=>!a.hidden);
    available[e.key==='ArrowUp'?available.length-1:0]?.focus({preventScroll:true});
  });
  links.addEventListener('keydown',e=>{
    // In compact mode the button follows the links in DOM order; let the
    // next Tab leave the navigation instead of cycling through it forever.
    if(e.key==='Tab'&&!e.shiftKey&&docked&&open()&&e.target===anchors.filter(a=>!a.hidden).at(-1)){
      e.preventDefault();toggle(false,true);return;
    }
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
    const available=anchors.filter(a=>!a.hidden);
    const i=available.indexOf(e.target);
    if(i<0)return;
    e.preventDefault();
    const dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    const next=e.key==='Home'?0:e.key==='End'?available.length-1:(i+dir+available.length)%available.length;
    available[next].focus({preventScroll:true});
    if(open())available[next].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&open()){e.preventDefault();toggle(false,true)}
  });
  document.addEventListener('pointerdown',e=>{if(open()&&!rail.contains(e.target))toggle(false)});
  document.addEventListener('focusin',e=>{if(open()&&!links.contains(e.target)&&e.target!==button)toggle(false)});
  rail.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(open())toggle(false);
    if(!links.contains(a))return;
    const s=sections.find(s=>s.id&&'#'+s.id===a.getAttribute('href'));
    if(!s){e.preventDefault();return}
    // Preserve native URL, history and smooth/reduced scrolling. The next Tab
    // should continue at the destination, never inside a now hidden dropdown.
    if(!s.hasAttribute('tabindex')){
      s.setAttribute('tabindex','-1');
      s.addEventListener('blur',()=>s.removeAttribute('tabindex'),{once:true});
    }
    s.focus({preventScroll:true});
  });
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',layout);
  window.addEventListener('pageshow',layout);
  window.addEventListener('hashchange',queue);
  window.visualViewport?.addEventListener('resize',queue);
  document.fonts?.ready.then(layout);
  if('ResizeObserver'in window){
    const sizes=new ResizeObserver(queue);
    sizes.observe(main);sizes.observe(document.body);
  }
  if('MutationObserver'in window){
    const order=new MutationObserver(collect);
    order.observe(main,{childList:true});
    order.observe(links,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['href']});
    for(const s of main.children)order.observe(s,{attributes:true,attributeFilter:['hidden','id']});
  }
  collect();
})();
