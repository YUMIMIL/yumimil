(()=>{
 const root=document.querySelector('.sh-campaign');
 if(!root)return;
 const list=root.querySelector('.sh-cp-list'),controls=root.querySelector('.sh-cp-controls');
 if(!controls)return;
 const slides=[...root.querySelectorAll('.sh-cp-slide')],tabs=[...controls.querySelectorAll('[data-cp-index]')];
 const play=controls.querySelector('[data-cp-play]'),status=controls.querySelector('.sh-cp-status');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const delay=Number(root.dataset.auto)*1000||6000;
 let current=0,playing=Number(root.dataset.auto)>0&&!motion.matches,hover=false,shown=!('IntersectionObserver'in window),timer,gesture,blockClick=0;
 function schedule(){
   clearTimeout(timer);
   if(playing&&shown&&!hover&&!document.hidden&&!root.hidden)timer=setTimeout(()=>show(current+1,false),delay);
 }
 function playback(on){
   playing=on;
   play.classList.toggle('is-running',on);
   play.setAttribute('aria-label',on?'自動再生を停止':'自動再生を開始');
   play.title=play.getAttribute('aria-label');
   schedule();
 }
 function show(index,manual=true,animate=true){
   if(manual)playback(false);
   const next=(index+slides.length)%slides.length;
   list.style.setProperty('--sh-offset',index>current?'14px':'-14px');
   if(next!==current&&slides[current].contains(document.activeElement))list.focus({preventScroll:true});
   slides.forEach((slide,i)=>{
     slide.setAttribute('aria-hidden',String(i!==next));
     slide.inert=i!==next;
     slide.classList.toggle('is-entering',animate&&i===next&&next!==current);
     tabs[i].setAttribute('aria-current',String(i===next));
   });
   current=next;
   controls.querySelector('[data-cp-current]').textContent=String(next+1).padStart(2,'0');
   if(manual)status.textContent=slides.length+'枚中、'+tabs[next].getAttribute('aria-label');
   schedule();
 }
 root.classList.add('sh-cp-ready');
 controls.hidden=false;
 show(0,false,false);playback(playing);
 for(const btn of tabs)btn.addEventListener('click',()=>show(Number(btn.dataset.cpIndex)));
 controls.querySelectorAll('[data-cp-step]').forEach(btn=>btn.addEventListener('click',()=>show(current+Number(btn.dataset.cpStep))));
 play.addEventListener('click',()=>playback(!playing));
 root.addEventListener('keydown',e=>{
   if(controls.hidden||!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
   e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));
 });
 root.addEventListener('focusin',e=>{if(e.target!==play)playback(false)});
 list.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}});
 list.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;schedule()}});
 list.addEventListener('pointerdown',e=>{
   if(controls.hidden||!e.isPrimary||e.button!==0)return;
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
   blockClick=0;clearTimeout(timer);
 });
 list.addEventListener('dragstart',e=>e.preventDefault());
 window.addEventListener('pointerup',e=>{
   if(!gesture||e.pointerId!==gesture.id)return;
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
   gesture=null;
   if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.4)){
      blockClick=performance.now()+480;
      show(current+(dx<0?1:-1));
   }else schedule();
 });
 window.addEventListener('pointercancel',()=>{gesture=null;schedule()});
 list.addEventListener('click',e=>{if(e.detail&&performance.now()<blockClick){e.preventDefault();e.stopPropagation()}},true);
 document.addEventListener('visibilitychange',schedule);
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;schedule()},{threshold:.1}).observe(root);
 motion.addEventListener?.('change',e=>{if(e.matches)playback(false)});
 root.addEventListener('suiha:single',e=>{
   const single=e.detail===true;
   show(0,false,false);playback(false);
   controls.hidden=single;list.tabIndex=single?-1:0;
   if(single)list.removeAttribute('aria-label');else list.setAttribute('aria-label','バナー一覧。左右の矢印キーで切り替え');
   if(single)slides[0].setAttribute('aria-label','1 / 1');else slides[0].setAttribute('aria-label','1 / '+slides.length);
   slides.slice(1).forEach(slide=>slide.hidden=single);
 });
})();
