(()=>{
 'use strict';
 const menu=document.getElementById('menu'),panel=menu?.querySelector('.sq-compare');
 if(!panel)return;
 const data=JSON.parse(panel.querySelector('.sq-data').textContent);
 const choices=menu.querySelector('.sq-modes'),grid=menu.querySelector('.tx-grid');
 const q=s=>panel.querySelector(s),prev=q('[data-sq-prev]'),next=q('[data-sq-next]'),output=q('.sq-output');
 const note=grid.nextElementSibling,small=matchMedia('(max-width: 820px)');
 const tags=[...menu.querySelectorAll('[data-tag]')];
 let active=false,group=[],start=0,selected=[];
 const capacity=()=>small.matches?2:3;
 const make=(tag,cls,txt)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(txt!==undefined)el.textContent=txt;
   return el;
 };
 function refresh(){
   const tag=tags.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.tag||'';
   group=data.filter(t=>!tag||t.tags.includes(tag));
   start=0;fill();
 }
 function fill(){
   selected=group.slice(start,start+capacity());draw();
 }
 function draw(){
   if(!active)return;
   const n=selected.length,more=group.length>n;
   prev.hidden=next.hidden=!more;
   prev.disabled=start===0;next.disabled=start+n>=group.length;
   const changed=selected.some((item,i)=>group[start+i]!==item);
   q('[role=status]').textContent=group.length===1?'該当する施術は1件です':changed?n+'件を選択中 ／ 全'+group.length+'件':more?(start+1)+'–'+(start+n)+'件 ／ 全'+group.length+'件':n+'件を比較中';
   if(!n){output.replaceChildren(make('p','','該当する施術がありません。'));return}
   const table=make('table');table.setAttribute('aria-label','施術の比較表');
   table.style.setProperty('--count',n);
   const header=table.createTHead().insertRow(),body=table.createTBody();
   function heading(row,txt,scope='row'){
     const th=make('th','',txt);th.scope=scope;row.append(th);return th;
   }
   heading(header,'施術名','col');
   const photos=selected.some(t=>t.image);
   selected.forEach((t,i)=>{
     const th=heading(header,'','col');
     if(photos){
       const slot=make('div','sq-photo');
       if(t.image){const img=make('img');img.src=t.image;img.alt='';img.addEventListener('error',()=>img.remove());slot.append(img)}
       th.append(slot);
     }
     const name=make('div','sq-name',t.title);
     th.append(name);
     if(more){
       name.classList.add('sq-picker');
       const select=make('select');select.setAttribute('aria-label','比較する施術'+(i+1));
       group.forEach((item,index)=>select.add(new Option(item.title,String(index),false,item===t)));
       select.addEventListener('change',()=>{
         const choice=group[Number(select.value)],other=selected.indexOf(choice);
         if(other>=0)selected[other]=t;
         selected[i]=choice;draw();output.querySelectorAll('select')[i].focus({preventScroll:true});
       });
       name.append(select);
     }
   });
   function line(label,field){
     if(field!=='actions'&&!selected.some(t=>t[field]))return;
     const row=body.insertRow();heading(row,label);
     for(const t of selected){
       const cell=row.insertCell();
       if(field==='cost'){
         cell.append(make('strong','',t.cost),make('small','',t.unit));
       }else if(field==='actions'){
         const link=make('a','sq-link','施術の詳細');
         link.setAttribute('aria-label',t.title+'の詳細へ');link.href=t.url;
         cell.append(link);
         if(t.faq){
           const faq=make('a','sq-question','よくある質問');
           faq.setAttribute('aria-label',t.title+'のよくある質問へ');
           faq.setAttribute('href',t.url.startsWith('#')?t.url:t.url+'#treatment-faq');
           faq.dataset.sqFaq='';cell.append(faq);
         }
       }else cell.textContent=t[field]||'記載なし';
     }
   }
   line('本日の料金（税込）','cost');line('所要時間','duration');line('ダウンタイム','down');line('期間・回数','course');line('詳しく見る','actions');
   output.replaceChildren(table);
 }
 function setMode(show){
   active=show;
   for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String((b.dataset.sqMode==='compare')===show));
   grid.hidden=show;if(note?.classList.contains('note'))note.hidden=show;
   panel.hidden=!show;
   if(show)refresh();
 }
 for(const b of choices.querySelectorAll('button'))b.addEventListener('click',()=>{if(active!==(b.dataset.sqMode==='compare'))setMode(!active)});
 for(const b of tags)b.addEventListener('click',()=>queueMicrotask(refresh));
 prev.addEventListener('click',()=>{if(start>0){--start;fill()}});
 next.addEventListener('click',()=>{if(start+capacity()<group.length){++start;fill()}});
 small.addEventListener('change',()=>{
   start=Math.max(0,Math.min(start,group.length-capacity()));
   const nearby=group.slice(start).concat(group.slice(0,start));
   selected=[...new Set([...selected,...nearby])].slice(0,capacity());draw();
 });
 panel.addEventListener('suiha:guide',e=>{
   const record=data.find(item=>item.url===e.detail.url);
   if(record){Object.assign(record,e.detail.values);draw()}
 });
 choices.hidden=false;
 if(location.hash==='#compare'||location.hash==='#menu'&&new URL(location.href).searchParams.get('view')==='compare'){
   const tag=new URL(location.href).searchParams.get('concern');
   if(tag)tags.find(b=>b.dataset.tag===tag)?.click();
   setMode(true);
   window.addEventListener('load',()=>menu.scrollIntoView({block:'start',behavior:'instant'}),{once:true});
 }
})();
