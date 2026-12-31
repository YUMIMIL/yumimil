(() => {
'use strict';
const $ = (s, p=document) => p.querySelector(s);
const $$ = (s, p=document) => Array.from(p.querySelectorAll(s));
const nav = $('#primary'), toggle = $('.hamb');
const menu = (open) => {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  nav.classList.toggle('drop', open);
  if(open) $('a',nav).focus({preventScroll:true});
};
toggle.addEventListener('click', () => menu(!nav.classList.contains('drop')));
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && nav.classList.contains('drop')) { menu(false); toggle.focus(); }
});
document.addEventListener('focusin',e=>{
  if(nav.classList.contains('drop') && !e.target.closest('.shore'))menu(false);
});
matchMedia('(max-width:1100px)').addEventListener('change',()=>menu(false));

const contact = $('#contact'), reader = $('#reader');
const close = d => { if(d && d.open)d.close(); };
const showContact = (key) => {
  const messages = {
    reserve:['WEB予約','初めての方は「初診相談」をお選びください。実際のサイトでは、クリニックが指定した予約ページが開きます。'],
    line:['LINEで相談','実際のサイトでは、クリニックの公式LINEが開きます。'],
    change:['予約変更・キャンセル','実際のサイトでは、予約の変更やキャンセルを受け付けるページが開きます。']
  };
  const [title,body] = messages[key] || messages.reserve;
  $('#contact-title').textContent=title;
  $('.contact-message').textContent=body;
  const fees=$('.chosen-fees');
  fees.hidden=true;
  if(key==='reserve' && $('.fee.is-selected') && $('.visit').validity.valid){
    const titles=$$('.fee.is-selected .fee-title > span').map(el=>el.textContent).join('、');
    fees.textContent='概算メモ　'+titles+'　合計 '+$('.total output').textContent+'（税込）';
    fees.hidden=false;
  }
  if(!contact.open) contact.showModal();
  contact.scrollTop=0;
};
$('.exit').addEventListener('click',()=>contact.close());
for (const el of [contact,reader].filter(Boolean)) {
  el.addEventListener('click',e=>{
    if(e.target!==el)return;
    const rect=el.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)el.close();
  });
}
document.addEventListener('click', e=>{
  if(!toggle.contains(e.target))menu(false);
  const a=e.target.closest('a');
  if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
  const href=a.getAttribute('href');
  if(!href)return;
  if(['#reserve','#line','#change'].includes(href)){
    e.preventDefault();
    showContact(href.slice(1)); return;
  }
  if(href.startsWith('#detail') && reader && document.getElementById('tpl-'+href.slice(1))) {
    e.preventDefault();
    read(href.slice(1),a.hasAttribute('data-sq-faq'));return;
  }
  if(a.hasAttribute('data-add-fee')){
    const row=rows[Number(a.dataset.addFee)];
    if(row){row.button.setAttribute('aria-pressed','true');update();}
  }
  if(a.classList.contains('selected-price')){
    const current=$('#calendar button.is-selected');
    if(current && current.dataset.date>=today){date.value=current.dataset.date;update();}
  }
  if(href!=='#st-info') {
    close(contact); close(reader);
  }
});
if(!reader)return;
const nowTokyo=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'});
const today=nowTokyo.format(new Date());
const cal=$('#calendar');
const schedule=JSON.parse(cal.dataset.schedule);
schedule.today=today;
schedule.dates={};
for(let year=Number(today.slice(0,4))-1;year<=Number(today.slice(0,4))+1;year++){
  for(const md of ['12-30','12-31','01-01','01-02','01-03']){
    schedule.dates[year+'-'+md]={state:'closed',slots:[],note:'年末年始の休診日です。'};
  }
}
cal.dataset.schedule=JSON.stringify(schedule);
const isClosed=s=>(schedule.dates[s]||schedule.week[new Date(s+'T12:00:00Z').getUTCDay()])?.state==='closed';
const matchCalendar = () => {
  const picked=$('[data-date].is-selected',cal);
  const jump=$('.selected-price');
  const next=$('[data-sc-next]',cal);
  if(next.textContent.endsWith(' →'))next.textContent=next.textContent.slice(0,-2);
  jump.hidden=!picked||picked.dataset.date<today||picked.dataset.state==='closed';
};
new MutationObserver(matchCalendar).observe($('[data-sc-days]',cal),{childList:true});
const feeDay = t=>{
  const visit=new Date(t+'T12:00:00Z').getUTCDay();
  return visit>0 && visit<6;
};
const amount = (item,day) => {
  const range=item.start&&item.end&&day>=item.start&&day<=item.end;
  const field=range&&feeDay(day)&&item.weekday!==''?'weekday':range&&item.special!==''?'special':'price';
  return {value:Number(item[field])+Number(item.extra||0), label:{weekday:'月〜金の料金',special:'期間中の料金',price:'通常料金'}[field]};
};
const yen=n=>n.toLocaleString('ja-JP')+'円';
const date=$('.visit'), reset=$('.calc .reset');
date.min=today; date.value=today;
const rows=$$('.calc [data-cost]').map(el=>({el,button:$('.fee-pick',el),data:JSON.parse(el.dataset.cost)}));
const treatments=JSON.parse($('.sq-data').textContent);
for(const [i,row] of rows.entries()){
  const entry=treatments[i];
  entry.cost=yen(amount(row.data,today).value);
  $('small',$$('.tx-item')[i]).textContent=entry.unit+'　'+entry.cost+'（税込）';
  const fragment=$('#tpl-detail'+(i+3)).content;
  $('.daily',fragment).textContent=entry.cost;
  row.button.hidden=false;
  row.button.onclick=()=>{
    row.button.setAttribute('aria-pressed',String(row.button.getAttribute('aria-pressed')!=='true'));update();
  };
}
$('.sq-data').textContent=JSON.stringify(treatments);
function update(){
  const valid=!!date.value&&date.validity.valid;
  const hint=$('.fee-hint');
  let n=0,total=0;
  rows.forEach(({el,button,data},i)=>{
    const selected=button.getAttribute('aria-pressed')==='true';
    const cost=amount(data,date.value);
    el.classList.toggle('is-selected',selected);
    button.setAttribute('aria-label',treatments[i].title+(selected?'を概算から外す':'を概算に追加'));
    $('.value b',el).textContent=valid?yen(cost.value):'―';
    $('.value small',el).textContent=valid?cost.label:'日付未確定';
    if(selected){n++;total+=cost.value;}
  });
  hint.textContent=!valid?'本日以降の日付を選んでください。':isClosed(date.value)?'この日は休診です。料金の試算のみできます。':'気になる施術を追加すると、合計金額がわかります。';
  hint.classList.toggle('off-day',!valid||isClosed(date.value));
  $('.fee-count').textContent=n+'件';
  reset.disabled=!n;
  $('.total output').textContent=valid?yen(total):'日付を確認';
}
reset.onclick=()=>{for(const row of rows)row.button.setAttribute('aria-pressed','false');update();};
date.addEventListener('input',update);
date.addEventListener('change',update);
$('.datebar').hidden=$('.estimate-summary').hidden=false;
window.addEventListener('pageshow',update);
update();
const filters=$$('#menu [data-tag]');
filters.forEach(f=>f.addEventListener('click',()=>{
  for(const b of filters)b.setAttribute('aria-pressed',String(b===f));
  for(const el of $$('#menu [data-tags]'))el.hidden=!!f.dataset.tag&&!JSON.parse(el.dataset.tags).includes(f.dataset.tag);
}));
function read(id,faq){
  const tpl=document.getElementById('tpl-'+id);
  if(!tpl)return;
  $('.panel',reader).replaceChildren(tpl.content.cloneNode(true));
  reader.setAttribute('aria-label',$('h1',reader).textContent);
  const add=$('[data-add-fee]',reader);
  if(add && rows[Number(add.dataset.addFee)].el.classList.contains('is-selected'))add.textContent='概算を見る';
  if(!reader.open) reader.showModal();
  reader.scrollTop=0;
  if(faq){
    const target=$('.sq-faq',reader);
    if(target){target.focus({preventScroll:true});reader.scrollTop=target.getBoundingClientRect().top-reader.getBoundingClientRect().top-68;}
  }
}
$('#dismiss').onclick=()=>reader.close();
const fromLink=()=>{
  const id=location.hash.slice(1);
  if(/^detail[0-8]$/.test(id)){
    $('#'+(Number(id.slice(-1))<3?'news':'menu')).scrollIntoView({behavior:'instant'});
    read(id,false);
  }else if(['reserve','demo-info','line'].includes(id))showContact(id);
};
window.addEventListener('hashchange',fromLink);
for(const d of [reader,contact])d.addEventListener('close',()=>{
  if(!reader.open&&!contact.open && /^#(?:detail[0-8]|demo-info|reserve|line)$/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);
});
fromLink();
})();
