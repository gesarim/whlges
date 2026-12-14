(()=>{
'use strict';
const form=document.getElementById('project-quiz');if(!form)return;
const stage=document.getElementById('quiz-stage'),error=document.getElementById('quiz-error'),progress=document.getElementById('quiz-progress'),back=document.getElementById('quiz-back'),next=document.getElementById('quiz-next');
const answers={niche:'',materials:[],context:'',promotion:[],priority:'',format:'',audit:false,other:{}};let step=0;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hasMaterials=()=>answers.materials.includes('Есть сайт')||answers.materials.includes('Есть соцсети');
const hasSite=()=>answers.materials.includes('Есть сайт');
const steps=[
 {key:'niche',title:'В какой сфере ваш проект?',hint:'Выберите направление. Это поможет мне понять ваш бизнес и предложить подходящий формат сайта.',options:['Продажа товаров','Личный бренд','Обучение и курсы','Услуги для клиентов','Медицина и клиники','Услуги для бизнеса','Красота и здоровье','Другое']},
 {key:'materials',title:'Что у вас уже есть?',hint:'Можно выбрать несколько вариантов. Посмотрю, какие материалы можно использовать для нового сайта.',multi:true,options:['Есть сайт','Есть соцсети','Пока ничего нет','Другое']},
 {key:'context',title:()=>hasMaterials()?'Где можно посмотреть ваш проект?':'Расскажите о вашей идее',hint:()=>hasMaterials()?'Добавьте ссылки и пару слов о том, что хотите изменить.':'Что вы предлагаете, кто ваш клиент и какую задачу должен решить сайт?',text:true},
 {key:'promotion',title:'Как вы уже привлекали клиентов?',hint:'Учту прошлый опыт и то, откуда люди будут приходить на сайт. Можно выбрать несколько вариантов.',multi:true,long:true,options:['Реклама на сайт','Реклама в соцсетях','SEO и органический трафик','Рассылки и прямые продажи','Блогеры и партнёрства','Пока не продвигали','Другое']},
 {key:'priority',title:'Что для вас важнее всего в работе?',hint:'Подберём формат под ваши приоритеты.',long:true,options:['Получить готовый результат под ключ','Понимать процесс и участвовать в решениях','Увидеть опыт в похожих проектах','Уложиться в согласованный бюджет']},
 {key:'format',title:'Как удобнее обсудить стоимость?',hint:'Сначала изучу задачу, затем предложу состав работ, сроки и стоимость.',long:true,options:['Личный созвон — обсудить решения и детали','Переписка в Telegram — получить предложение']},
 {key:'result',title:'Всё готово для обсуждения проекта',hint:'Проверьте ответы. По ним я смогу оценить объём работ и подготовить предложение.'}
];

// The quiz must still start if site-config.js is missing or cached before a
// static export. Always prefer the current, server-provided CMS labels.
let cfg=window.LANDING_CONFIG;
if(!cfg?.copy){
  try{cfg=JSON.parse(document.getElementById('whlges-data')?.textContent||'{}')}catch{cfg={}}
}
const copyDefaults={
  other:'Уточните свой вариант',links:'Ссылки и задача',idea:'Описание проекта',
  linkHint:'https://… — что нужно улучшить',ideaHint:'Продукт, аудитория, задача сайта',
  audit:'Хочу также обсудить профессиональный аудит текущего сайта',
  lead:'Получить предложение',note:'Добавьте контакт и отправьте мне ответы в Telegram. Я предложу следующий шаг.'
};
const t=id=>cfg?.copy?.['cost-'+id]??copyDefaults[id];
steps.forEach((d,i)=>{
  const copy=n=>t('q'+(i+1)+'-'+n);
  const {title,hint}=d;
  d.title=i===2?()=>(copy(hasMaterials()?0:1)??title()):(copy(0)??title);
  d.hint=i===2?()=>(copy(hasMaterials()?2:3)??hint()):(copy(1)??hint);
  // Raw option labels remain stable internal keys, even when two visible labels coincide.
  d.labels=d.options?.map((value,j)=>copy(j+2)??value);
});
function display(key){
  const step=steps.find(s=>s.key===key);
  const label=value=>step.labels[step.options.indexOf(value)]||value;
  return Array.isArray(answers[key])?answers[key].map(label).join(', '):label(answers[key]);
}
function optionsHTML(d){return '<div class="quiz-options'+(d.long?' long-options':'')+'">'+d.options.map((v,i)=>{const checked=d.multi?answers[d.key].includes(v):answers[d.key]===v;return '<label class="quiz-option"><input type="'+(d.multi?'checkbox':'radio')+'" name="'+d.key+'" value="'+esc(v)+'" '+(checked?'checked':'')+'><span>'+esc(d.labels[i])+'</span></label>';}).join('')+'</div>'}
function otherHTML(d){const selected=d.multi?answers[d.key].includes('Другое'):answers[d.key]==='Другое';return '<div class="quiz-other" '+(selected?'':'hidden')+'><label class="quiz-text-label" for="quiz-other">'+esc(t('other'))+'</label><input class="quiz-text" id="quiz-other" maxlength="300" value="'+esc(answers.other[d.key]||'')+'"></div>'}
function summaryRows(){return [ ['Сфера',display('niche')+(answers.other.niche?' — '+answers.other.niche:'')],['Что уже есть',display('materials')+(answers.other.materials?' — '+answers.other.materials:'')],['Проект и задача',answers.context],['Продвижение',display('promotion')+(answers.other.promotion?' — '+answers.other.promotion:'')],['Приоритет',display('priority')],['Формат общения',display('format')],...(hasSite()?[['Аудит',answers.audit?'Хочу обсудить профессиональный аудит':'Пока не нужен']]:[]) ];}
function summaryText(){return (cfg?.copy?.['contact-greeting']||'Здравствуйте! Хочу обсудить проект сайта.')+'\nИсточник: Квиз стоимости\n\n'+summaryRows().map(([k,v])=>k+': '+v).join('\n\n');}
function telegram(){const value=String(cfg?.telegram||document.querySelector('[data-telegram]')?.href||'').trim().replace(/^https?:\/\/(?:www\.)?t\.me\//,'').replace(/^@/,'').replace(/\/$/,'');return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(value)?'https://t.me/'+value:'';}
function render(focus=true){const d=steps[step];error.textContent='';let html='<h3 class="quiz-title" id="quiz-title" tabindex="-1">'+esc(typeof d.title==='function'?d.title():d.title)+'</h3><p class="quiz-hint" id="quiz-hint">'+esc(typeof d.hint==='function'?d.hint():d.hint)+'</p>';
 if(d.options){html+='<div role="'+(d.multi?'group':'radiogroup')+'" aria-labelledby="quiz-title" aria-describedby="quiz-hint">'+optionsHTML(d)+'</div>';if(d.options.includes('Другое'))html+=otherHTML(d);}
 if(d.text)html+='<label class="quiz-text-label" for="quiz-context">'+esc(t(hasMaterials()?'links':'idea'))+'</label><textarea class="quiz-text" id="quiz-context" maxlength="3000" placeholder="'+esc(t(hasMaterials()?'linkHint':'ideaHint'))+'">'+esc(answers.context)+'</textarea>';
 if(step===4&&hasSite())html+='<div class="quiz-extra"><label><input type="checkbox" id="quiz-audit" '+(answers.audit?'checked':'')+'>'+esc(t('audit'))+'</label></div>';
 const complete=d.key==='result';
 if(complete){html+='<div class="quiz-summary"><dl>'+summaryRows().map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl></div><div class="quiz-result-actions"><button class="cta" type="button" id="quiz-lead">'+esc(t('lead'))+'</button></div><p class="quiz-final-note">'+esc(t('note'))+'</p><p id="quiz-result-status" role="status"></p>';}
 stage.innerHTML=html;form.parentNode.style.setProperty('--progress',(step+1)/7);
 back.disabled=step===0;
 next.hidden=complete;
 next.disabled=complete;
 progress.textContent='Шаг: '+(step+1)+'/'+steps.length;
 stage.querySelectorAll('input[name]').forEach(input=>input.addEventListener('change',()=>{if(d.multi){let values=[...stage.querySelectorAll('input[name]:checked')].map(x=>x.value);const exclusive=d.key==='materials'?'Пока ничего нет':'Пока не продвигали';if(input.checked&&input.value===exclusive)values=[exclusive];else if(input.checked)values=values.filter(x=>x!==exclusive);answers[d.key]=values;if(d.key==='materials'&&!hasSite())answers.audit=false;stage.querySelectorAll('input[name]').forEach(x=>x.checked=values.includes(x.value));}else answers[d.key]=input.value;if(!input.checked||input.value!=='Другое'){if(d.multi?!answers[d.key].includes('Другое'):answers[d.key]!=='Другое'){answers.other[d.key]='';const custom=stage.querySelector('#quiz-other');if(custom)custom.value='';}}const other=stage.querySelector('.quiz-other');if(other)other.hidden=!(d.multi?answers[d.key].includes('Другое'):answers[d.key]==='Другое');error.textContent='';}));
 stage.querySelector('#quiz-other')?.addEventListener('input',e=>answers.other[d.key]=e.target.value);
 stage.querySelector('#quiz-context')?.addEventListener('input',e=>answers.context=e.target.value);
 stage.querySelector('#quiz-audit')?.addEventListener('change',e=>answers.audit=e.target.checked);
 stage.querySelector('#quiz-lead')?.addEventListener('click',()=>{if(cfg?.form===false||typeof window.openInquiry!=='function'){
    const text=encodeURIComponent(summaryText()),target=telegram();
    if(text.length>7500){
      const status=document.getElementById('quiz-result-status'),brief=document.createElement('textarea');
      brief.readOnly=true;brief.className='quiz-text';brief.value=summaryText();
      brief.setAttribute('aria-label','Ответы для Telegram');
      status.replaceChildren('Скопируйте текст и вставьте его в Telegram. ',brief);
      brief.focus();brief.select();
      return;
    }
    if(target)window.open(target+'?text='+text,'_blank','noopener,noreferrer');
    else document.getElementById('quiz-result-status').textContent='Не удалось загрузить контакт. Обновите страницу.';
    return;
  }
  window.LANDING_QUIZ_BRIEF=summaryText();window.openInquiry(document.getElementById('quiz-lead'));const service=document.getElementById('contact-service');if(service)service.value=answers.niche==='Продажа товаров'?'Интернет-магазин':hasSite()?'Редизайн':'Пока не знаю';});
 if(focus)document.getElementById('quiz-title').focus({preventScroll:true});
}
function valid(){const d=steps[step];if(step===6)return true;const value=answers[d.key];if((Array.isArray(value)&&!value.length)||(!Array.isArray(value)&&!value.trim())){error.textContent=d.text?'Добавьте описание или ссылку на проект.':'Выберите подходящий вариант.';return false;}if((d.multi?value.includes('Другое'):value==='Другое')&&!(answers.other[d.key]||'').trim()){error.textContent='Уточните свой вариант в поле ниже.';document.getElementById('quiz-other')?.focus();return false;}return true;}
function changeStep(delta){
  if(step+delta<0||step+delta>=steps.length)return;
  step+=delta;
  render();
  form.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(step<steps.length-1&&valid())changeStep(1);
});
back.addEventListener('click',()=>changeStep(-1));
render(false);
})();
