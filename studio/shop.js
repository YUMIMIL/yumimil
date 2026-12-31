(()=>{
 'use strict';
 const one=selector=>document.querySelector(selector);
 const all=selector=>Array.from(document.querySelectorAll(selector));
 const mast=one('.mast'),menu=one('#menu'),burger=one('#burger');
 function nav(on){
   menu.classList.toggle('shown',on);
   burger.setAttribute('aria-expanded',String(on));
   burger.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');
 }
 burger.onclick=()=>{
   const on=burger.getAttribute('aria-expanded')!=='true';
   nav(on);
   if(on)menu.querySelector('a').focus({preventScroll:true});
 };
 document.addEventListener('click',e=>{if(!burger.contains(e.target))nav(false)});
 document.addEventListener('focusin',e=>{if(!mast.contains(e.target))nav(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('shown')){nav(false);burger.focus()}});
 matchMedia('(max-width:940px)').addEventListener('change',()=>nav(false));
 const stage=one('#stage'),caption=one('#caption'),plane=one('.projection'),images=all('.display img');
 // Screen corner coordinates are measured in the 1536 × 1024 cover photograph.
 function fit(){plane.style.setProperty('--ratio',stage.getBoundingClientRect().width/1536)}
 fit();
 if('ResizeObserver' in window)new ResizeObserver(fit).observe(stage);else window.addEventListener('resize',fit);
 const slides=[['SUIHA Clinic','/demo/suiha/','SUIHA Clinicの完成デモ'],['料金変更の体験','/suiha/price-sync/','料金変更の体験ページ'],['初期設定の体験','/suiha/setup/','初期設定の体験ページ']];
 let current=0;
 function turn(n){
   current=(current+n+slides.length)%slides.length;
   const [name,url,label]=slides[current];
   images.forEach((img,index)=>img.setAttribute('aria-hidden',String(index!==current)));
   stage.href=caption.href=url;
   stage.setAttribute('aria-label',label+'を開く');
   caption.querySelector('span').textContent=name;
   one('.count b').textContent=String(current+1).padStart(2,'0');
 }
 all('[data-turn]').forEach(button=>button.onclick=()=>turn(Number(button.dataset.turn)));
 one('.showcase').addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
 });
 let start;
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 stage.addEventListener('touchend',e=>{
   if(!start)return;
   const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){if(e.cancelable)e.preventDefault();turn(dx<0?1:-1)}
   start=null;
 },{passive:false});
 const swatches=all('[data-color]'),sample=one('#sample'),dialog=one('#detail');
 for(const btn of swatches)btn.onclick=()=>{
   const color=btn.dataset.color,desc=btn.getAttribute('aria-label');
   swatches.forEach(s=>s.setAttribute('aria-pressed',String(s===btn)));
   sample.src='/studio/'+color+'.webp';
   sample.alt='SUIHA Clinic '+desc+'の配色例';
   one('#color-out').textContent=desc;
   one('.surface').dataset.palette=color;
 };
 one('#enlarge').onclick=()=>{
   dialog.querySelector('img').src=sample.src;
   dialog.querySelector('img').alt=sample.alt;
   one('#zoom-label').textContent=one('#color-out').textContent;
   dialog.showModal();
 };
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const b=dialog.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
})();
