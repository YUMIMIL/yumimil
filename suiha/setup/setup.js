(()=>{
'use strict';
const root=document.querySelector('.sw[data-step]');
if(!root)return;
const $=(sel,p=root)=>p.querySelector(sel),all=(sel,p=root)=>[...p.querySelectorAll(sel)];
const demo=root.dataset.demo==='1',form=$('.sw-form'),pane=$('.sw-pane'),dialog=$('dialog');
const inline=$('iframe',pane),exp=$('iframe',dialog),msg=$('.sw-message');
const fields=all('[name^="data["]',form),field=k=>$('#sw-'+k);
const control=k=>form.elements.namedItem(k),value=k=>field(k).value.trim();
const base=JSON.parse(form.dataset.original);
const groups=[['name','logo','about'],['hero','mobile','headline','intro'],['reserve','line','tel'],['address','map','hours']];
const assets={},objUrls=new Set();
let step=Number(root.dataset.step),busy=false,dirty=false,device='sp',alive=false,expanded=false,complete=false;
const labels={name:'医院名',logo:'ロゴ',about:'医院の紹介文',hero:'メイン写真',mobile:'スマホ専用写真',headline:'メイン見出し',intro:'紹介文',reserve:'WEB予約',line:'LINE',tel:'電話番号',map:'地図',address:'住所',hours:'診療時間'};
function notify(text,error=false){msg.textContent=text;msg.classList.toggle('sw-error',error)}
function fit(box){
 const frame=$('iframe',box),canvas=$('.sw-canvas',box);
 if(!canvas.clientWidth)return;
 const width=device==='sp'?390:1280;
 const scale=Math.min(1,canvas.clientWidth/width);
 Object.assign(frame.style,{width:width+'px',height:Math.floor(canvas.clientHeight/scale)+'px',transform:'scale('+scale+')',marginLeft:Math.max(0,(canvas.clientWidth-width*scale)/2)+'px'});
}
function resize(){fit(pane);if(dialog.open)fit(dialog)}
function switchView(v){
 device=v;
 all('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device===v)));
 resize();
 if(alive)sync(inline,true);if(expanded&&dialog.open)sync(exp,true);
}
all('[data-device]').forEach(b=>b.onclick=()=>switchView(b.dataset.device));
if(window.ResizeObserver){const ro=new ResizeObserver(resize);all('.sw-canvas').forEach(el=>ro.observe(el))}
window.addEventListener('resize',resize);
function sync(frame,scroll=false){
 const doc=frame.contentDocument;
 if(!doc||!$('.hero',doc))return;
 const displayName=value('name')||root.dataset.name;
 all('[data-value]',doc).forEach(el=>{
   const k=el.dataset.value;
   el.textContent=k==='name'?displayName:k==='headline'?(value(k)||displayName):value(k);
   el.hidden=!el.textContent;
 });
 $('[data-book]',doc).textContent=value('reserve')?'WEB予約':'診療案内';
 all('[data-if]',doc).forEach(el=>el.hidden=!value(el.dataset.if));
 $('.news',doc).hidden=!control('omit')||control('omit').checked;
 $('.sw-about',doc).hidden=!value('about');
 const logo=$('.brand img',doc);
 logo.hidden=!assets.logo;$('.sl-name',doc).hidden=!!assets.logo;
 if(assets.logo&&logo.getAttribute('src')!==assets.logo)logo.src=assets.logo;
 const pic=$('picture',doc),hero=$('img',pic),url=assets.hero||root.dataset.stock;
 if(hero.getAttribute('src')!==url)hero.src=url;
 pic.classList.toggle('suiha-stock',!assets.hero);
 let source=$('source',pic);
 if(assets.mobile){
   if(!source){source=doc.createElement('source');source.media='(max-width:700px)';pic.prepend(source)}
   if(source.getAttribute('srcset')!==assets.mobile)source.srcset=assets.mobile;
 }else source?.remove();
 if(scroll)frame.contentWindow.scrollTo(0,step===3||step===4?doc.body.scrollHeight:0);
}
function changed(){
 dirty=true;control('confirmed').checked=false;notify('');
 if(alive)sync(inline,step===3||step===4);
}
inline.addEventListener('load',()=>{alive=true;resize();sync(inline,true)});
exp.addEventListener('load',()=>{resize();if(expanded)sync(exp,true)});
function openPreview(html,full=false){
 expanded=!full;
 $('[data-dialog-title]').textContent=full?'トップ全体':'表示イメージ';
 exp.srcdoc=html;
 dialog.showModal();resize();
}
dialog.addEventListener('close',()=>{expanded=false;exp.removeAttribute('srcdoc')});
$('[data-close]').onclick=()=>dialog.close();
$('[data-expand]').onclick=$('[data-mini]').onclick=()=>openPreview(inline.srcdoc);
function picture(k,id,url){
 const box=field(k).closest('.sw-picture'),img=$('img',box);
 if(objUrls.has(assets[k])){URL.revokeObjectURL(assets[k]);objUrls.delete(assets[k])}
 assets[k]=url;field(k).value=String(id||0);
 const thumb=url||(k==='hero'?root.dataset.stock:'');
 if(thumb)img.src=thumb;else img.removeAttribute('src');
 img.hidden=!thumb;$('[data-clear]',box).hidden=!id;
 $('[data-choose]',box).textContent=id?'画像を変更':'画像を選ぶ';
 clearError(field(k));changed();
}
all('[data-image]').forEach(box=>{
 const k=box.dataset.image;
 assets[k]=value(k)!=='0'?$('img',box).getAttribute('src'):'';
 $('[data-clear]',box).onclick=()=>picture(k,0,'');
 if(demo){
    const file=$('[type=file]',box);
    $('[data-choose]',box).onclick=()=>file.click();
    $('[data-example]',box).onclick=()=>picture(k,'sample',({logo:'/suiha/logo/wordmark.svg',hero:'/suiha/space.webp',mobile:'/suiha/guide-4.webp'})[k]);
    file.onchange=()=>{
      const img=file.files[0];if(!img)return;
      file.value='';
      if(!['image/png','image/jpeg','image/webp'].includes(img.type)||img.size>12*1024*1024){notify('12MB以下のPNG・JPEG・WebPを選んでください。',true);return}
      const url=URL.createObjectURL(img),test=new Image();
      test.onload=()=>{objUrls.add(url);picture(k,'local',url)};
      test.onerror=()=>{URL.revokeObjectURL(url);notify('画像を読み取れませんでした。',true)};
      test.src=url;
    };
 }else{
    $('[data-choose]',box).onclick=()=>{
      if(!window.wp?.media){notify('画像を選べません。メディアの権限を確認してください。',true);return}
      const media=window.wp.media({title:labels[k]+'を選ぶ',button:{text:'この画像を使う'},multiple:false,library:{type:'image'}});
      media.on('select',()=>{const image=media.state().get('selection').first().toJSON();picture(k,image.id,image.sizes?.large?.url||image.url)});
      media.open();
    };
 }
});
function clearError(f){
 f.removeAttribute('aria-invalid');f.removeAttribute('aria-describedby');
 const err=$('.sw-invalid',f.closest('.sw-field'));err.hidden=true;err.textContent='';
}
function problem(k,txt){
 const f=field(k);
 if(!f){notify(txt,true);return}
 const num=groups.findIndex(g=>g.includes(k))+1;
 if(step!==num)go(num);
 const row=f.closest('.sw-field'),err=$('.sw-invalid',row);
 err.textContent=txt;err.id=f.id+'-error';err.hidden=false;
 f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',err.id);
 (f.type==='hidden'?$('[data-choose]',row):f).focus();row.scrollIntoView({block:'nearest'});
}
function validate(num){
 for(const k of (num?groups[num-1]:groups.flat())){
    const v=value(k);let text='';
    if(['reserve','line','map'].includes(k)&&v){
      try{
        const u=new URL(v);
        if(!/^https?:\/\//i.test(v)||!u.hostname||u.username||u.password||/[\s\\]/.test(v))throw Error();
      }catch{ text='https:// または http:// から始まるURLを入力してください。' }
    }
    if(k==='tel'&&v&&!/[0-9]/.test(v))text='電話番号に半角数字を使用してください。';
    if(k==='name'&&!v&&!root.dataset.name)text='医院名を入力してください。';
    if(text){problem(k,text);return false}
 }
 return true;
}
fields.forEach(f=>f.addEventListener('input',()=>{clearError(f);changed()}));
control('omit')?.addEventListener('change',changed);
function review(){
 const target=$('[data-review]');target.replaceChildren();
 groups.forEach((g,i)=>{
    const section=document.createElement('div'),title=document.createElement('button');
    title.type='button';title.className='sw-revise';title.textContent=$('[data-go="'+(i+1)+'"] b').textContent+'を修正';
    title.onclick=()=>go(i+1);section.append(title);
    const list=document.createElement('dl');
    for(const k of g){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=labels[k];const edit=String(base[k])!==field(k).value;
      if(edit){const flag=document.createElement('span');flag.textContent='変更';dt.append(flag)}
      if(k in assets)dd.textContent=assets[k]?'設定済み':k==='hero'?'付属の写真':k==='mobile'?'メイン写真を使用':'医院名を表示';
      else dd.textContent=value(k)||(k==='name'?root.dataset.name:k==='headline'?'医院名を表示':'未入力');
      if(!value(k)&&!edit)dd.className='sw-empty';
      list.append(dt,dd);
    }
    section.append(list);target.append(section);
 });
}
function go(n,initial=false){
 if(n<1||n>5||busy)return;
 if(n===5&&!validate())return;
 step=n;root.dataset.step=String(n);
 notify('');control('confirmed').checked=false;
 all('[data-panel]').forEach(el=>el.hidden=Number(el.dataset.panel)!==step);
 all('[data-go]').forEach(b=>{
    b.classList.toggle('sw-past',Number(b.dataset.go)<n);
    if(Number(b.dataset.go)===n)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
 });
 $('[data-back]').hidden=n===1;$('[data-count]').textContent='STEP 0'+n+' / 05';
 $('[data-next]').textContent=n===5?(demo?'体験を完了する':'サイトに反映する'):(n===4?'入力内容を確認　→':'次へ　→');
 if(n===5)review();
 if(alive)sync(inline,true);
 if(!initial){
   $('[data-panel="'+step+'"] h2').focus({preventScroll:true});
   $('.sw-steps').scrollIntoView({block:'start',behavior:'instant'});
 }
}
all('[data-go]').forEach(b=>b.onclick=()=>go(Number(b.dataset.go)));
$('[data-back]').onclick=()=>go(step-1);
form.onsubmit=e=>e.preventDefault();
window.addEventListener('beforeunload',e=>{if(!demo&&dirty&&!complete){e.preventDefault();e.returnValue=''}});
function lock(flag){
 busy=flag;
 all('button,input,textarea',form).forEach(el=>el.disabled=flag);
 all('[data-go],[data-discard]').forEach(el=>el.disabled=flag);
 form.setAttribute('aria-busy',String(flag));
}
async function run(op){
 if(busy)return;
 const data=new FormData(form);
 const preview=op==='preview';
 data.set('step',step);
 if(preview)data.set('suiha_setup_preview','1');
 else{data.set('action','suiha_setup');data.set('operation',op)}
 lock(true);notify(preview?'プレビューを準備中です…':'処理中です…');
 try{
   const res=await fetch(preview?root.dataset.home:window.ajaxurl,{method:'POST',credentials:'same-origin',body:data,cache:'no-store'});
   if(preview&&res.ok&&res.headers.get('X-Suiha-Setup')==='preview'){
     const html=await res.text();
     const template=document.createElement('template');
     template.innerHTML=html;
     template.content.querySelectorAll('script,noscript,iframe,object,embed,base,meta[http-equiv],link:not([rel="stylesheet"]),#wpadminbar').forEach(el=>el.remove());
     template.content.querySelectorAll('a').forEach(el=>{el.removeAttribute('href');el.removeAttribute('target')});
     const css='<style>html{scroll-behavior:auto!important;scrollbar-width:thin}a,button,form{pointer-events:none!important}</style>';
     notify('');openPreview('<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body>'+template.innerHTML+css+'</body></html>',true);
     return;
   }
   const json=await res.json();
   if(!json?.success){
      lock(false);problem(json?.data?.field||'',json?.data?.message||'画面を開き直して再度お試しください。');return;
   }
   if(preview)throw Error();
   if(op==='discard'){dirty=false;location.href=location.pathname+'?page=suiha-setup';return}
   dirty=false;
   if(op==='draft'){$('[data-restore]')?.remove();notify(json.data.time+' に下書きを保存しました。次回は「続きから開く」を選べます。')}
   else done();
 }catch{notify(preview?'トップ全体を取得できませんでした。ログイン状態とサイトURLをご確認ください。':'処理結果を確認できませんでした。別の画面で保存状態と通信状況をご確認ください。',true)}
 finally{lock(false)}
}
function done(){
 complete=true;form.hidden=true;$('.sw-steps').hidden=true;$('[data-restore]')?.remove();
 $('.sw-done').hidden=false;$('.sw-done h2').focus();root.scrollIntoView({block:'start'});
}
$('[data-next]').onclick=()=>{
 if(step<5){if(validate(step))go(step+1);return}
 if(!validate())return;
 if(!control('confirmed').checked){notify('内容を確認して、確認欄にチェックを入れてください。',true);control('confirmed').focus();return}
 if(demo)done();else run('apply');
};
if(!demo){
 $('[data-full]').onclick=()=>{if(validate())run('preview')};
 $('[data-draft]').onclick=()=>run('draft');
 if($('[data-discard]'))$('[data-discard]').onclick=()=>{if(confirm('自分の下書きを削除し、入力内容を現在の医院設定に戻しますか？'))run('discard')};
}else{
 $('[data-fill]').onclick=()=>{
  const example={name:'SUIHA CLINIC',about:'お肌の変化や日々のお悩みを、ゆっくり伺うことから始めます。',intro:'ご予約はWEBまたはお電話で承ります。',reserve:'https://example.com/booking',line:'https://example.com/line',tel:'03-0000-0000',address:'東京都〇〇区青葉 1-2-3\n青葉駅 東口から徒歩3分',hours:'月〜土　10:00〜19:00\n休診日　日曜・祝日',map:'https://example.com/map'};
  for(const [k,v] of Object.entries(example))if(!value(k))field(k).value=v;
  changed();if(step===5)review();notify('空欄に架空の医院の記入例を入れました。');
 };
 $('[data-again]').onclick=()=>location.reload();
}
if(inline.contentDocument?.querySelector('.hero'))alive=true;
switchView('sp');go(step,true);
})();
