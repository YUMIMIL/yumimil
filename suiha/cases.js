(()=>{
 'use strict';
 const limit=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
 function el(tag,cls,label){
   const node=document.createElement(tag);
   node.className=cls;
   if(tag==='button')node.type='button';
   if(label)node.textContent=label;
   return node;
 }
 // Share pointer, keyboard and accessible position updates between the two views.
 function bindSlider(view,demo,zoom){
   const range=view.querySelector('input[type=range]'),control=range.parentNode;
   const labels=[...view.querySelectorAll('figcaption')];
   const handle=control.querySelector('.sg-line i');
   const presets=[...view.querySelectorAll('[data-sg-at]')];
   const draw=()=>{
     const n=Number(range.value),width=control.clientWidth,x=width*n/100;
     view.style.setProperty('--cut',n+'%');
     if(width){
       const inset=handle.offsetWidth/2+3;
       view.style.setProperty('--handle-shift',(limit(x,inset,width-inset)-x)+'px');
       view.classList.toggle('sg-left-end',x<labels[0].offsetWidth+14);
       view.classList.toggle('sg-right-end',width-x<labels[1].offsetWidth+14);
     }
     range.setAttribute('aria-valuetext',(demo?'モノクロ ':'施術前 ')+n+'%、'+(demo?'カラー ':'施術後 ')+(100-n)+'%');
     for(const b of presets)b.setAttribute('aria-pressed',String(b.dataset.sgAt===range.value));
     zoom?.refresh();
   };
   const move=n=>{range.value=String(n);draw()};
   const setAt=x=>{
     const r=control.getBoundingClientRect();
     if(r.width)move(Math.round(100*limit((x-r.left)/r.width,0,1)));
   };
   let drag=null;
   function start(e){
     if(e.button!==0||!e.isPrimary||drag)return;
     e.preventDefault();
     if(e.pointerType!=='touch')range.focus({preventScroll:true});
     const r=control.getBoundingClientRect(),h=handle.getBoundingClientRect();
     const dx=e.clientX-(r.left+r.width*Number(range.value)/100);
     const onKnob=e.clientX>=h.left&&e.clientX<=h.right&&e.clientY>=h.top&&e.clientY<=h.bottom;
     const near=onKnob||Math.abs(dx)<=22;
     const pan=zoom?.active()&&!near;
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan,offset:near?dx:0,moved:false,before:range.value};
     control.setPointerCapture(e.pointerId);
     if(pan)control.classList.add('sg-grabbing');
     if(!pan&&!near&&e.pointerType==='mouse')setAt(e.clientX);
   }
   function change(e){
     if(e.pointerId!==drag?.id)return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!drag.moved){
       if(Math.hypot(dx,dy)<4)return;
       if(!zoom?.active()&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return;
       drag.moved=true;
     }
     if(drag.pan){
       zoom.pan(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
     }else setAt(e.clientX-drag.offset);
   }
   function end(e){
     if(e.pointerId!==drag?.id)return;
     if(e.type==='pointerup'&&!drag.moved&&!drag.pan&&!drag.offset)setAt(e.clientX);
     if(e.type==='pointercancel'&&e.pointerType==='touch'&&!drag.pan)move(drag.before);
     drag=null;control.classList.remove('sg-grabbing');
   }
   control.addEventListener('pointerdown',start);
   control.addEventListener('pointermove',change);
   for(const name of ['pointercancel','lostpointercapture','pointerup'])control.addEventListener(name,end);
   for(const event of ['input','change'])range.addEventListener(event,draw);
   for(const b of presets)b.addEventListener('click',()=>move(b.dataset.sgAt));
   const watch=window.ResizeObserver?new ResizeObserver(draw):null;
   if(watch)for(const target of [control,...labels])watch.observe(target);
   else window.addEventListener('resize',draw);
   return {move,draw,stop(){watch?.disconnect();window.removeEventListener('resize',draw)}};
 }
 // Fixed pairs share the same movement, without a divider or a range input.
 function bindPair(images,zoom){
   let drag=null;
   images.addEventListener('pointerdown',e=>{
     if(!zoom.active()||e.button!==0||!e.isPrimary||drag||e.target.closest('figcaption'))return;
     e.preventDefault();
     drag={id:e.pointerId,x:e.clientX,y:e.clientY};
     images.setPointerCapture(e.pointerId);
     images.classList.add('sg-grabbing');
   });
   images.addEventListener('pointermove',e=>{
     if(e.pointerId!==drag?.id)return;
     zoom.pan(e.clientX-drag.x,e.clientY-drag.y);
     drag.x=e.clientX;drag.y=e.clientY;
   });
   for(const key of ['pointerup','pointercancel','lostpointercapture'])images.addEventListener(key,e=>{
     if(e.pointerId===drag?.id){drag=null;images.classList.remove('sg-grabbing')}
   });
   const watch=window.ResizeObserver?new ResizeObserver(zoom.refresh):null;
   if(watch)watch.observe(images);else window.addEventListener('resize',zoom.refresh);
   return {draw:zoom.refresh,stop(){watch?.disconnect();window.removeEventListener('resize',zoom.refresh)}};
 }
 function zoomTools(view,images,tip,pair){
   const bar=el('div','sg-zoom'),minus=el('button','sg-less','−'),reset=el('button','sg-size'),plus=el('button','sg-plus','＋');
   bar.setAttribute('role','group');bar.setAttribute('aria-label','2枚の拡大率');
   minus.setAttribute('aria-label','縮小');plus.setAttribute('aria-label','拡大');
   reset.title='元の大きさに戻す';reset.setAttribute('aria-live','polite');
   bar.append(minus,reset,plus);
   let scale=1,x=0,y=0;
   const photos=[...images.querySelectorAll('img')];
   function refresh(){
     const frame=pair?photos[1].parentNode:images;
     const w=frame.clientWidth,h=frame.clientHeight;
     if(!w||!h)return;
     if(pair){
       // Keep both subjects in frame if one image is letterboxed.
       const bounds=photos.map(photo=>{
         const fw=photo.parentNode.clientWidth,fh=photo.parentNode.clientHeight;
         const ratio=photo.naturalWidth/photo.naturalHeight||fw/fh;
         const displayedW=Math.min(photo.clientWidth,photo.clientHeight*ratio);
         const displayedH=Math.min(photo.clientHeight,photo.clientWidth/ratio);
         return [Math.max(0,(displayedW*scale-fw)/2),Math.max(0,(displayedH*scale-fh)/2)];
       });
       const mx=Math.max(bounds[0][0],bounds[1][0]),my=Math.max(bounds[0][1],bounds[1][1]);
       x=limit(x,-mx,mx);y=limit(y,-my,my);
       photos.forEach((photo,i)=>{
         photo.style.setProperty('--sg-x',(mx?x*bounds[i][0]/mx:0)+'px');
         photo.style.setProperty('--sg-y',(my?y*bounds[i][1]/my:0)+'px');
       });
     }else{
       const ratio=photos[1].naturalWidth/photos[1].naturalHeight||w/h;
       const mx=Math.max(0,(Math.min(w,h*ratio)*scale-w)/2);
       const my=Math.max(0,(Math.min(h,w/ratio)*scale-h)/2);
       x=limit(x,-mx,mx);y=limit(y,-my,my);
       images.style.setProperty('--sg-x',x+'px');images.style.setProperty('--sg-y',y+'px');
     }
     images.style.setProperty('--sg-zoom',String(scale));
   }
   function set(n){
     const old=scale;scale=limit(n,1,3);
     x*=scale/old;y*=scale/old;
     if(scale===1)x=y=0;
     minus.disabled=scale===1;plus.disabled=scale===3;
     view.classList.toggle('sg-zoomed',scale>1);
     reset.textContent=(scale*100)+'%';
     reset.setAttribute('aria-label',reset.textContent+'　元の大きさに戻す');
     if(pair)tip.textContent=scale===1?'「＋」で2枚を同時に拡大できます。':'どちらかの写真を動かすと、2枚が一緒に移動します。';
     else tip.textContent=scale===1?'写真を左右に動かして比較できます。':'境界線で比較、写真をドラッグして移動。';
     refresh();
   }
   function pan(dx,dy){x+=dx;y+=dy;refresh()}
   plus.onclick=()=>set(scale+.5);minus.onclick=()=>set(scale-.5);reset.onclick=()=>set(1);
   view.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey)return;
     const step={ArrowRight:[-32,0],ArrowLeft:[32,0],ArrowUp:[0,32],ArrowDown:[0,-32]}[e.key];
     if(e.shiftKey&&step&&scale>1)pan(...step);
     else if(e.key==='+'||e.key==='=')set(scale+.5);
     else if(e.key==='-')set(scale-.5);
     else if(e.key==='0')set(1);
     else return;
     e.preventDefault();
   });
   set(1);
   return {bar,pan,refresh,active:()=>scale>1};
 }
 function enlarge(box,demo,inline){
   if(document.querySelector('.sg-lens[open]'))return;
   const article=box.closest('.sg-case'),admin=box.closest('.sg-preview');
   const dialog=el('dialog','sg-lens'),header=el('div','sg-lens-head'),body=el('div','sg-lens-body');
   const heading=el('div','sg-lens-title',article?.querySelector('h3')?.textContent||'写真のプレビュー');
   const close=el('button','sg-close','閉じる');
   close.autofocus=true;
   const en=el('span','sg-lens-en',demo?'Comparison':'Before & After');en.lang='en';
   header.append(en,close);
   dialog.setAttribute('aria-label',heading.textContent+'の拡大比較');
   const pair=box.dataset.initial==='pair_only';
   const view=el('div',pair?'sg-view sg-twins sg-large':'sg-view sg-slide sg-large');
   const images=box.querySelector('.sg-images').cloneNode(true);
   const controls=el('div','sg-lens-controls'),tips=el('p','sg-instruction');
   if(pair){
     dialog.classList.add('sg-pair-dialog');
     images.querySelector('.sg-control')?.remove();
     for(const img of images.querySelectorAll('img')){
       const frame=el('div','sg-twin-frame');
       img.before(frame);frame.append(img);
     }
   }else{
     images.querySelector('.sg-control').hidden=false;
     images.querySelector('input').removeAttribute('name');
     const presets=el('div','sg-jumps');
     presets.setAttribute('role','group');presets.setAttribute('aria-label','比較位置を選ぶ');
     for(const [at,name] of [[100,demo?'モノクロ':'施術前'],[50,'中央'],[0,demo?'カラー':'施術後']]){
       const b=el('button','sg-jump',name);b.dataset.sgAt=String(at);presets.append(b);
     }
     controls.append(presets);
   }
   const zoom=zoomTools(view,images,tips,pair);
   controls.append(zoom.bar);
   view.append(images,controls,tips);
   const side=el('div','sg-lens-info');
   side.append(heading);
   if(demo){
     dialog.dataset.sgSample='true';
     side.append(el('p','sg-lens-note','同じイラストのモノクロとカラーを使った操作見本です。実際の症例ではありません。'));
   }
   if(article){
     const copy=article.querySelector('.sg-description').cloneNode(true);
     copy.querySelector('.sg-detail')?.remove();
     side.append(copy);
   }
   const mismatch=box.classList.contains('sg-mismatch');
   if(mismatch&&!pair)side.insertBefore(el('p','sg-lens-note','縦横比が異なるため、写真の位置が揃わない場合があります。'),heading.nextSibling);
   const details=el('p','sg-shortcuts',(pair?'':'左右キーで比較　')+'＋ / − で拡大・縮小　Shift ＋ 矢印キーで写真を移動');
   view.append(details);
   body.append(view,side);dialog.append(header,body);
   (admin||document.body).append(dialog);
   const slider=pair?bindPair(images,zoom):bindSlider(view,demo,zoom);
   const original=box.querySelector('.sg-control input'),origin=box.querySelector('.sg-expand');
   const report=()=>{
     tips.textContent='拡大用の画像を読み込めませんでした。閉じて元の写真をご確認ください。';
     images.hidden=controls.hidden=details.hidden=true;
   };
   for(const img of images.querySelectorAll('img')){
     img.addEventListener('error',report);
     img.addEventListener('load',slider.draw);
     img.loading='eager';img.draggable=false;
     if(img.srcset)img.sizes='(max-width: 800px) 100vw, 1300px';
   }
   dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===close)dialog.close()});
   dialog.addEventListener('close',()=>{
     slider.stop();
     if(!pair&&box.classList.contains('sg-slide')&&!images.hidden)inline.move(images.querySelector('input').value);
     dialog.remove();origin.focus({preventScroll:true});
   },{once:true});
   dialog.showModal();
   if(pair)slider.draw();else slider.move(original.value);
 }
 function comparison(box,admin=false){
   const q=s=>box.querySelector(s);
   const control=q('.sg-control'),slider=q('input[type=range]'),tip=q('.sg-tip');
   const photos=[...box.querySelectorAll('figure img')],buttons=[...box.querySelectorAll('[data-display]')];
   const demo=!!box.closest('[data-sg-demo]');
   const cut=()=>limit(Number(box.dataset.cut)||50,10,90);
   const inline=control?bindSlider(box,demo):null;
   if(slider)slider.value=String(cut());
   const expand=el('button','sg-expand','拡大');
   expand.setAttribute('aria-label','拡大して比較');expand.setAttribute('aria-haspopup','dialog');
   expand.prepend(el('i','sg-open-icon'));
   if(typeof window.HTMLDialogElement?.prototype.showModal==='function'){
     q('.sg-switch').append(expand);
     expand.onclick=()=>enlarge(box,demo,inline);
   }
   let chosen=false,mismatch=false,broken=false;
   const mode=value=>{
     const fixed=box.dataset.initial==='pair_only'||!control;
     const slide=!fixed&&value==='slide'&&!broken;
     if(control)control.hidden=!slide;
     box.classList.toggle('sg-pair-only',fixed);
     for(const button of buttons)button.hidden=fixed;
     box.classList.toggle('sg-slide',slide);
     box.classList.toggle('sg-mismatch',mismatch);
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(slide===(b.dataset.display==='slide'))));
     q('.sg-switch').hidden=broken||(fixed&&!expand.parentNode);
     tip.textContent=broken?'写真を読み込めませんでした。':
       (mismatch&&!fixed?'縦横比の異なる2枚を、切り取らずに表示しています。':slide?'写真の上を左右に動かして比較できます。':'');
     tip.hidden=!tip.textContent;
     inline?.draw();
   };
   const check=()=>{
     if(photos.length!==2||photos.some(img=>!img.hasAttribute('src')||!img.complete))return;
     broken=photos.some(img=>!img.naturalWidth||!img.naturalHeight);
     const ratios=photos.map(img=>img.naturalWidth/img.naturalHeight);
     mismatch=!broken&&Math.abs(Math.log(ratios[0]/ratios[1]))>.02;
     if(slider&&mismatch&&!chosen)slider.value=String(cut());
     if(!chosen||broken)mode(mismatch||broken?'pair':box.dataset.initial);
     else mode(control?.hidden?'pair':'slide');
   };
   for(const b of buttons)b.addEventListener('click',()=>{
     chosen=true;
     if(b.dataset.display==='slide')slider.value=String(cut());
     mode(b.dataset.display);
   });
   for(const photo of photos)for(const event of ['load','error'])photo.addEventListener(event,check);
   if(admin){
     const fields=['before','after'].map(n=>document.getElementById('suiha-'+n)),pref=document.getElementById('suiha-case_mode');
     const parent=box.closest('.sg-preview'),msg=parent.querySelector('.sg-message'),sample=parent.querySelector('.sg-sample');
     const initial=document.getElementById('suiha-case_cut');
     fields.forEach((input,i)=>{if(photos[i].hasAttribute('src'))input.dataset.sgSource=photos[i].getAttribute('src')});
     function update(){
       const effective=box.hasAttribute('data-force-pairs')?'pair_only':pref.value;
       if(initial){
         box.dataset.cut=initial.value;
         initial.parentNode.querySelector('output').textContent=cut()+'%';
         initial.closest('.sh-row').hidden=effective!=='slide';
       }
       const missing=fields.some(el=>!(Number(el.value)>0)||!el.dataset.sgSource);
       const same=fields[0].value===fields[1].value;
       sample.hidden=missing||same;msg.hidden=!sample.hidden;
       msg.textContent=missing?'施術前と施術後の写真を選ぶと、ここで比較できます。':'施術前と施術後に異なる写真を選んでください。';
       if(sample.hidden)return;
       fields.forEach((el,i)=>{if(photos[i].getAttribute('src')!==el.dataset.sgSource)photos[i].src=el.dataset.sgSource});
       box.dataset.initial=effective;
       broken=chosen=mismatch=false;slider.value=String(cut());mode(effective);check();
     }
     if(initial){
       initial.addEventListener('input',update);
       initial.parentNode.querySelector('button').onclick=()=>{initial.value='50';update()};
     }
     for(const input of [...fields,pref])input.addEventListener('change',update);
     update();
   }else{
     mode(box.dataset.initial);
     check();
   }
 }
 function gallery(section){
   const q=s=>section.querySelector(s);
   const tx=q('[data-sg-tx]'),doctor=q('[data-sg-doctor]'),reset=q('[data-sg-reset]');
   const records=[...section.querySelectorAll('.sg-case')],more=q('.sg-more');
   let limit=3;
   function draw(){
     const a=tx?.value||'',b=doctor?.value||'';
     let n=0,shown=0;
     for(const record of records){
       const ok=(!a||record.dataset.tx===a)&&(!b||record.dataset.person===b);
       if(ok)n++;
       record.hidden=!ok||n>limit;
       if(!record.hidden)shown++;
     }
     q('[data-sg-result]').textContent=n>shown? n+'件中 '+shown+'件表示':n+'件';
     q('.sg-empty').hidden=n!==0;
     more.hidden=n<=limit;
     if(n>limit)more.textContent='さらに症例を見る（残り'+(n-limit)+'件）';
     reset.disabled=!a&&!b;
     q('.sg-filters').hidden=!tx&&(!doctor||q('[data-sg-doctor-label]').hidden)&&records.length<=3;
     if(!tx&&(!doctor||q('[data-sg-doctor-label]').hidden))reset.hidden=true;else reset.hidden=false;
   }
   const change=()=>{limit=3;draw()};
   for(const select of [tx,doctor])select?.addEventListener('change',change);
   reset.addEventListener('click',()=>{
     if(tx)tx.value='';if(doctor)doctor.value='';change();
     (tx||doctor)?.focus({preventScroll:true});
   });
   more.addEventListener('click',()=>{
     const previous=records.filter(r=>!r.hidden);limit+=3;draw();
     const upcoming=records.find(r=>!r.hidden&&!previous.includes(r));
     if(upcoming){const h=upcoming.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});upcoming.scrollIntoView({block:'start',behavior:'instant'})}
   });
   for(const link of document.querySelectorAll('[data-sg-person]'))link.addEventListener('click',e=>{
     if(!doctor||section.hidden)return;
     e.preventDefault();
     if(tx)tx.value='';
     doctor.value=link.dataset.sgPerson;change();
     section.scrollIntoView({block:'start',behavior:'instant'});doctor.focus({preventScroll:true});
   });
   if(section.hasAttribute('data-sg-demo'))section.addEventListener('suiha:visibility',()=>{
     const hide=!!document.getElementById('doctor')?.hidden;
     if(doctor&&hide)doctor.value='';
     for(const el of section.querySelectorAll('[data-sg-byline],[data-sg-doctor-label]'))el.hidden=hide;
     draw();
   });
   draw();
 }
 for(const section of document.querySelectorAll('.sg-gallery'))gallery(section);
 for(const box of document.querySelectorAll('.sg-view'))comparison(box,!!box.closest('.sg-preview'));
})();
