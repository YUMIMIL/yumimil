'use strict';
const byId = id => document.getElementById(id);
const each = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
const featured = projects.filter(p => p.art != null).sort((a, b) => a.art - b.art);
const groups = ['All', 'AI Agent', 'App', 'Automation', 'Tool'];
const dialog = byId('project');
const switchButton = byId('switchView');
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour:'2-digit', minute:'2-digit', second:'2-digit',hourCycle:'h23' });
let language = 'ja';
let indexMode = false;
let category = 'All';
let liveOnly = false;
let messageTimer;
try { if(localStorage.getItem('yumimilLanguage')==='en') language='en'; } catch {}
const local = (ja, en) => language === 'ja' ? ja : en;
const nameOf = item => local(item.name, item.eng);
const nameHTML = item => /[^ -~×]/.test(nameOf(item)) ? '<span class="ja-title">'+nameOf(item)+'</span>' : nameOf(item);
const art = item => item.art === undefined ? '' : '<span class="art" aria-hidden="true" data-art="'+item.art+'"></span>';
const plus = '<span aria-hidden="true" class="plus"></span>';
const statusOf = item => '<span class="state'+(item.state === 'Live'?' active':'')+'">'+item.state+'</span>';
const projectLabel = item => nameOf(item) + local('の詳細',' details');
function syncHeader(){
  byId('header').classList.toggle('down',window.scrollY>28);
  const past = Array.from(document.querySelectorAll('main > section')).filter(s=>s.getBoundingClientRect().top <= Math.min(window.innerHeight*.34, 300));
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight-5;
  const current = atEnd?'contact':past.at(-1)?.id;
  each('nav a',link=>{
    if (link.hash==='#'+current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
const tick = () => byId('clock').textContent = clock.format(new Date());
tick();
setInterval(tick,1000);
window.addEventListener('scroll',syncHeader,{passive:true});
window.addEventListener('resize',syncHeader,{passive:true});
function makeGallery(){
  byId('gallery').innerHTML = featured.map(item=>
    '<button type="button" class="work" data-work="'+item.id+'" aria-label="'+projectLabel(item)+'" aria-haspopup="dialog">'+
    art(item)+'<span class="work-summary"><span class="work-top"><span class="work-name">'+nameHTML(item)+
    '</span><span class="work-type">'+item.type+'</span>'+plus+'</span><span class="work-copy">'+local(item.jaLead,item.enLead)+'</span></span></button>'
  ).join('');
}
function makeIndex(){
  byId('categories').innerHTML = groups.map(group=>
    '<button type="button" data-filter="'+group+'">'+group+'<span></span></button>').join('');
  byId('list').innerHTML = projects.map(item=>
    '<button class="row" type="button" data-work="'+item.id+'" aria-haspopup="dialog" aria-label="'+projectLabel(item)+', '+item.type+', '+item.state+'"><span class="row-title">'+nameHTML(item)+'</span>'+
    '<span class="row-type">'+item.type+'</span>'+statusOf(item)+'<span class="row-date">'+item.date+'</span>'+plus+'</button>'
  ).join('');
  filterList();
}
function filterList(){
  const allowed = projects.filter(item=>!liveOnly||item.state==='Live');
  each('[data-filter]',button=>{
    const curr = button.dataset.filter;
    button.setAttribute('aria-pressed',String(category===curr));
    button.querySelector('span').textContent = allowed.filter(p=>curr==='All'||p.cat===curr).length;
  });
  byId('live').setAttribute('aria-pressed',String(liveOnly));
  const filtered = new Set(allowed.filter(item=>category==='All'||item.cat===category).map(item=>item.id));
  each('.row',row=>row.hidden=!filtered.has(row.dataset.work));
  byId('results').textContent = local(filtered.size+'件の作品を表示中',filtered.size+' projects shown');
}
function syncView(){
  byId('archive').hidden = !indexMode;
  byId('selected').hidden = indexMode;
  byId('works-title').innerHTML = indexMode?'<em>All</em> Works':'<em>Selected</em> Works';
  switchButton.querySelector('span').textContent = indexMode?'Selected works':'All works ('+projects.length+')';
  switchButton.querySelector('path').setAttribute('d',indexMode?'M1 1h6v6H1z M11 1h6v6h-6z M1 11h6v6H1z M11 11h6v6h-6z':'M1 4h16M1 9h16M1 14h16');
  byId('allWorks').querySelector('span').textContent = '('+projects.length+')';
  window.dispatchEvent(new Event("portfolio-view"));
}
function switchView(){
  indexMode=!indexMode;
  syncView();
  switchButton.focus({preventScroll:true});
  byId('works').scrollIntoView({block:'start'});
}
[switchButton,byId('allWorks'),byId('returnWorks')].forEach(button=>button.onclick=switchView);
byId('categories').onclick = event=>{
  const t = event.target.closest('button');
  if(t){ category = t.dataset.filter;filterList(); }
};
byId('live').onclick=()=>{liveOnly=!liveOnly;filterList()};
function openProject(item){
  const visit = item.url ? '<a class="visit" href="'+item.url+'" target="_blank" rel="noopener noreferrer">'+local('サイトを開く','Visit project')+'</a>':'';
  byId('project-content').innerHTML=art(item)+
    '<div class="project-text"><div class="project-meta"><span>'+item.type+'</span><span>'+item.date+'</span>'+statusOf(item)+'</div>'+
    '<h2 id="project-title">'+nameHTML(item)+'</h2><p class="description">'+local(item.jaDesc,item.enDesc)+'</p>'+
    '<ul class="tools">'+item.tools.map(tool=>'<li>'+tool+'</li>').join('')+'</ul>'+visit+'</div>';
  dialog.showModal();
  dialog.scrollTop=0;
}
byId('works').addEventListener('click',event=>{
  const t = event.target.closest('[data-work]');
  if(t)openProject(projects.find(p=>p.id===t.dataset.work));
});
byId('close').onclick=()=>dialog.close();
dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
function updateText(){
  document.documentElement.lang=language;
  document.documentElement.dataset.lang=language;
  each('[data-to]',b=>b.setAttribute('aria-pressed',String(b.dataset.to===language)));
  byId('close').setAttribute('aria-label',local('閉じる','Close'));
  byId('categories').setAttribute('aria-label',local('カテゴリで絞り込む','Filter by category'));
  byId('copy').setAttribute('aria-label',local('メールアドレスをコピー','Copy email address'));
  document.querySelector('.feedback').textContent='';
  makeGallery();
  makeIndex();
  syncView();
  syncHeader();
}
each('[data-to]',button=>button.onclick=()=>{
  if(language===button.dataset.to)return;
  const active = Array.from(document.querySelectorAll('main > section')).find(s=>s.getBoundingClientRect().bottom>95);
  const offset = active?.getBoundingClientRect().top;
  language=button.dataset.to;
  try{localStorage.setItem('yumimilLanguage',language)} catch {}
  updateText();
  if(active) window.scrollBy({top:active.getBoundingClientRect().top-offset,behavior:'instant'});
});
byId('copy').onclick=async()=>{
  const mail=byId('mail'),note=document.querySelector('.feedback');
  clearTimeout(messageTimer);
  try{
    await navigator.clipboard.writeText(mail.textContent);
    note.textContent=local('コピーしました','Email copied');
  }catch{
    const sel=window.getSelection(), range=document.createRange();
    range.selectNodeContents(mail);
    sel.removeAllRanges();
    sel.addRange(range);
    note.textContent=local('選択したアドレスをコピーしてください','Copy the selected address');
  }
  messageTimer=setTimeout(()=>note.textContent='',3200);
};
updateText();
