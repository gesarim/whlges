(() => {
'use strict';
const $=s=>document.querySelector(s);
const home=$('#contact'),form=$('#contact-form'),panel=$('.inquiry'),slot=$('.form-slot');
if(!home||!form||!panel)return;
// If a static host serves stale config JS, read the CMS payload directly.
let cfg=window.LANDING_CONFIG;
if(!cfg?.copy){
  try{cfg=JSON.parse(document.getElementById('whlges-data')?.textContent||'{}')}catch{cfg={}}
}
const wording={
  'contact-8':$('#contact-detail')?.placeholder||'Ваш Telegram',
  'contact-phone':'Ваш телефон',
  'contact-audit':'разберём ваш сайт.',
  'contact-greeting':'Здравствуйте! Хочу обсудить проект сайта.',
  ...cfg?.copy
};
const title=$('#dialog-heading'),name=$('#contact-name'),detail=$('#contact-detail');
const regularEnding=wording['contact-dialog-ending']??title.querySelector('em').textContent;
let selected='';
const status=$('#status'),submit=$('#copy');
let trigger=null,method='telegram',values={telegram:'',phone:''};
function openInquiry(from){
  trigger=from;status.replaceChildren();
  selected=from.dataset.service||'';
  const audit=from.dataset.audit==='1'||from.matches('#audit .cta');
  title.querySelector('em').textContent=audit?wording['contact-audit']:regularEnding;
  slot.append(form);panel.showModal();panel.scrollTop=0;
  name.focus({preventScroll:true});
}
window.openInquiry=openInquiry;
// Keep native links as the no-script fallback. All live CTAs use one dialog,
// including the banner after the last process step.
panel.id ||= 'inquiry-dialog';
document.querySelectorAll('a[href="#contact"]').forEach(a=>{
  a.setAttribute('aria-haspopup','dialog');
  a.setAttribute('aria-controls',panel.id);
  a.addEventListener('click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();window.LANDING_QUIZ_BRIEF='';openInquiry(a);
  });
});
panel.querySelector('.close').addEventListener('click',()=>panel.close());
panel.addEventListener('click',e=>{if(e.target===panel) panel.close()});
panel.addEventListener('close',()=>{
  selected='';home.append(form);trigger?.focus({preventScroll:true});trigger=null;window.LANDING_QUIZ_BRIEF='';status.replaceChildren();
});
form.querySelectorAll('[name=method]').forEach(input=>input.addEventListener('change',()=>{
  values[method]=detail.value;method=input.value;
  detail.value=values[method];detail.type=method==='phone'?'tel':'text';
  detail.autocomplete=method==='phone'?'tel':'off';
  detail.placeholder=method==='phone'?wording['contact-phone']:wording['contact-8'];
  $('#contact-detail-label').textContent=method==='phone'?wording['contact-phone']:wording['contact-8'];
  detail.setCustomValidity('');status.replaceChildren();
}));
form.addEventListener('input',ev=>{ev.target.setCustomValidity('');status.replaceChildren()});
form.addEventListener('submit',ev=>{
  ev.preventDefault();
  if(!name.value.trim()){name.setCustomValidity('Укажите имя.');name.reportValidity();return}
  const val=detail.value.trim();
  const valid=method==='phone'?/^[+()\d\s-]+$/.test(val)&&/^\d{7,15}$/.test(val.replace(/\D/g,'')):/^@?[A-Za-z][A-Za-z0-9_]{3,31}$/.test(val);
  if(!valid){detail.setCustomValidity(method==='phone'?'Укажите номер с кодом страны.':'Укажите имя пользователя Telegram, например @username.');detail.reportValidity();return}
  if(!form.reportValidity())return;
  const message=(window.LANDING_QUIZ_BRIEF||wording['contact-greeting'])+
   '\n\nИмя: '+name.value.trim()+(selected?'\nЗадача: '+selected:'')+
   '\n'+(method==='phone'?'Телефон: ':'Telegram: ')+val;
  const url=cfg?.telegram||$('[data-telegram]')?.href;
  if(!url){status.textContent='Не удалось загрузить контакт. Обновите страницу.';return;}
  const retry=document.createElement('a');retry.target='_blank';retry.rel='noopener noreferrer';
  if(message.length>3700||encodeURIComponent(message).length>7500){
    retry.href=url;
    retry.textContent='Открыть чат';
    const text=document.createElement('textarea');text.readOnly=true;text.value=message;text.className='quiz-text';
    text.setAttribute('aria-label','Текст для Telegram');
    status.replaceChildren('Длинный бриф. Скопируйте текст и отправьте его в Telegram. ',text,retry);text.select();
    return;
  }
  retry.href=url+'?text='+encodeURIComponent(message);
  retry.textContent='Открыть черновик ещё раз';
  status.replaceChildren('Отправьте сообщение в Telegram. ',retry);retry.click();
});
submit.disabled=false;
})();
