(() => {
 'use strict';
 const $ = s => document.querySelector(s);
 const all = s => [...document.querySelectorAll(s)];
 const trigger=$('.burger'),nav=$('#nav');
 function openNav(on) {
  trigger.setAttribute('aria-expanded', String(on));
  trigger.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');
  nav.classList.toggle('shown',on);
  if (on) nav.querySelector('a').focus({preventScroll:true});
 }
 trigger.onclick=()=>openNav(!nav.classList.contains('shown'));
 document.addEventListener('click',e=>{if(!trigger.contains(e.target))openNav(false)});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))openNav(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('shown')){openNav(false);trigger.focus()}});
 matchMedia('(max-width:900px)').addEventListener('change',()=>openNav(false));
 for(const el of all('.deviceblock iframe')) {
  const fit=()=>{el.style.transform='scale('+(el.parentElement.getBoundingClientRect().width/Number(el.width))+')'};
  new ResizeObserver(fit).observe(el.parentElement);fit();
 }
 const fee=$('#fee'),change=$('#apply'),error=$('#err'),result=$('.result');
 const fmt=new Intl.NumberFormat('ja-JP');
 const read=()=>{
  const raw=fee.value.normalize('NFKC').trim();
  if(!/^(?:[0-9]{1,9}|[1-9]\d{0,2}(?:,\d{3}){1,2})$/.test(raw))return 0;
  return Number(raw.replaceAll(',',''));
 };
 function reflect(){
  const val=read();
  fee.classList.toggle('long',val>999999);
  error.hidden=!!val;
  fee.setAttribute('aria-invalid',String(!val));
  for(const node of all('.changed'))node.textContent=val?fmt.format(val)+'円':'―';
  result.classList.toggle('live',!!val&&val!==11000);
  change.textContent=val===13200?'11,000円に変更':'13,200円に変更';
  if(val&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const node of all('.changed')){
   node.animate?.([{backgroundColor:'#bfdbff'},{backgroundColor:'transparent'}],{duration:800});
  }
 }
 const set=n=>{fee.value=fmt.format(n);reflect()};
 fee.addEventListener('focus',()=>{if(read())fee.value=String(read());fee.select()});
 fee.addEventListener('blur',()=>{if(read())fee.value=fmt.format(read())});
 fee.addEventListener('input',reflect);
 fee.addEventListener('keydown',e=>{if(e.key==='Enter')fee.blur()});
 change.onclick=()=>{
  set(read()===13200?11000:13200);
  if(result.getBoundingClientRect().bottom>window.innerHeight)$('#trial').scrollIntoView({block:'start'});
 };
 $('#reset').onclick=()=>set(11000);
 window.addEventListener('pageshow',reflect);
 const tabs=all('[role=tab]');
 function activate(item){
  for(const tab of tabs){
   const on=tab===item;
   tab.setAttribute('aria-selected',String(on));
   tab.tabIndex=on?0:-1;
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!on;
  }
 }
 tabs.forEach((el,i)=>{
  el.onclick=()=>activate(el);
  el.onkeydown=e=>{
   let n={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
   if(n===undefined)return;
   e.preventDefault();
   const tab=tabs[(n+tabs.length)%tabs.length];
   tab.focus();activate(tab);
  }
 });
 const hues=all('[data-hue]');
 for(const dot of hues)dot.onclick=()=>{
  for(const other of hues)other.setAttribute('aria-pressed',String(dot===other));
  $('.design').dataset.ink=dot.dataset.hue;
 };
 const movie=$('#movie'),video=$('video');
 $('.watch').onclick=()=>{movie.showModal();video.currentTime=0;video.play().catch(()=>{})};
 $('.close').onclick=()=>movie.close();
 movie.addEventListener('click',e=>{if(e.target===movie)movie.close()});
 movie.addEventListener('close',()=>{video.pause()});
})();
