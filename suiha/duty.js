(()=>{
 'use strict';
 window.suihaDuty=({root,data,admin,demo,day,walk,label,first,node,limit,render,select,today,view,current,clinicEditing,closeClinic})=>{
   if(!data.team&&!admin)return;
   const $=s=>root.querySelector(s),panel=admin&&document.getElementById('suiha-doctor');
   const storage='suiha.demo.duties.1';
   const bar=node('div','','sd-filter');
   const picker=node('select','');picker.setAttribute('aria-label','担当医で絞り込む');
   const wrap=node('label','','sd-pick');wrap.append(node('span','担当医'),picker);
   const count=node('p','','sd-count');
   const edit=node('button','担当医を編集','sd-assign');edit.type='button';edit.setAttribute('aria-pressed','false');
   const note=node('p','','sd-tip');
   bar.append(wrap);
   if(admin||demo)bar.append(edit);
   bar.append(count,note);
   $('.sc-grid').prepend(bar);
   const detail=node('div','','sd-oncall');
   if(!admin)$('.sc-info').append(detail);
   if(demo)for(let i=0;i<12;i++){
     const start=first(today(),i);
     data.duties[walk(start,21)]={d1:'first',d2:'second'};
     data.duties[walk(start,13)]={d2:'all'};
   }
   const roster=data.duties||{};
   const startRoster=JSON.stringify(roster);
   let editing=false,filter='',hits=0,signature='',people=admin?window.suihaReadProfiles():data.team;
   if(demo){
     root.addEventListener('suiha:visibility',()=>{
       if(document.getElementById('doctor')?.hidden){filter='';picker.value='';if(editing)setEdit(false)}
       render();
     });
     try{
       const cache=JSON.parse(sessionStorage.getItem(storage));
       if(cache&&cache.month===first(today()))data.duties=cache.roster;
     }catch{}
   }
   if(admin)panel.addEventListener('suiha:team',event=>{people=event.detail;render()});
   function assigned(s){
     const info=day(s);
     if(info.state!=='open')return {};
     const override=data.duties?.[s],wd=new Date(s+'T00:00:00Z').getUTCDay();
     const result={};
     for(const [id,p] of Object.entries(people)){
       const mode=override?(override[id]||''):(p.days.includes(wd)?'all':'');
       if(!mode||mode==='second'&&!info.slots[1])continue;
       result[id]=mode;
     }
     return result;
   }
   function hours(s,mode){
     if(mode==='all')return '';
     return day(s).slots[mode==='first'?0:1].join('〜');
   }
   function onDuty(s){
     return Object.entries(assigned(s)).map(([id,mode])=>people[id].name+(mode==='all'?'':' '+hours(s,mode))).join('、')||'未定';
   }
   function nextDuty(from){
     const until=limit();
     for(let d=from;d<until;d=walk(d,1))if(assigned(d)[filter])return d;
     return '';
   }
   function refreshOptions(){
     const key=JSON.stringify(people);
     if(key===signature)return;
     signature=key;
     const any=node('option','すべての医師');any.value='';picker.replaceChildren(any);
     for(const [id,p] of Object.entries(people)){
       const option=node('option',p.name+(p.published===false?'（非掲載）':''));option.value=id;picker.append(option);
     }
     if(!people[filter])filter='';
     picker.value=filter;
   }
   function filterBy(id,jump){
     filter=people[id]?id:'';picker.value=filter;
     const from=view()===first(today())?today():view();
     if(filter){
       const next=nextDuty(jump?today():from);
       if(next)return select(next);
       if(jump)return select(today());
     }
     render();
   }
   function setEdit(enabled){
     if(enabled)closeClinic();
     editing=enabled;
     edit.textContent=editing?(admin?'診療時間の編集に戻る':'患者さんの表示に戻る'):'担当医を編集';
     edit.setAttribute('aria-pressed',String(editing));
     if(demo)$('[data-sc-demo-edit]').hidden=editing;
     if(demo)$('[data-sc-demo-tip]').hidden=editing;
     if(view()>=limit())select(today());else render();
   }
   edit.onclick=()=>setEdit(!editing);
   picker.onchange=()=>filterBy(picker.value,false);
   document.querySelectorAll('[data-sd-person]').forEach(link=>link.addEventListener('click',event=>{
     if(root.hidden||!people[link.dataset.sdPerson])return;
     event.preventDefault();closeClinic();if(editing)setEdit(false);
     filterBy(link.dataset.sdPerson,true);
     picker.focus({preventScroll:true});
     root.querySelector('.sc-grid').scrollIntoView({block:'start',behavior:'instant'});
   }));
   function prepare(){
     hits=0;refreshOptions();
     const available=!!Object.keys(people).length;
     bar.hidden=!available||(!admin&&demo&&document.getElementById('doctor')?.hidden);
     if(!available&&admin){editing=false;edit.setAttribute('aria-pressed','false');edit.textContent='担当医を編集'}
     if(admin||demo){
       const active=admin&&panel.querySelector('[data-sd-public]').checked;
       note.textContent=editing?'担当を変える日を選んでください。'+(demo?'変更はこのタブだけに残ります。':'休診日には表示されません。'):
         (admin&&!active?'担当医は非公開です。「医師紹介・担当日」で公開できます。':'');
       note.hidden=!note.textContent;
     }else note.hidden=true;
   }
   function mark(b,s){
     if(bar.hidden)return;
     const regular=day(s).state==='open';
     if(regular)b.setAttribute('aria-label',b.getAttribute('aria-label')+' 担当医 '+onDuty(s));
     if(filter){
       if(assigned(s)[filter]){
         hits++;
         b.classList.add('sd-match');
         const symbol=b.querySelector('i');
         symbol.className='sd-mark';symbol.textContent='担当';
         if(b.dataset.state==='special')b.classList.add('sd-special');
       }else if(regular)b.classList.add('sd-other');
     }else if(editing&&regular){
       const total=Object.keys(assigned(s)).length;
       const symbol=b.querySelector('i');
       symbol.className='sd-size';symbol.textContent=total?total+'名':'未定';
       if(data.duties?.[s])b.classList.add('sd-match');
     }
   }
   function finish(){
     count.hidden=bar.hidden||(!filter&&!editing);
     count.textContent=filter?'この月の担当日　'+hits+'日':editing?'色のついた日は個別設定あり':'';
     if(admin&&editing){
       const list=$('[data-sc-list]');list.replaceChildren();
       $('.sc-changes h3').textContent=Number(view().slice(5,7))+'月の担当変更';
       for(const s of Object.keys(data.duties||{}).sort()){
         if(first(s)!==view())continue;
         const b=node('button','');b.type='button';b.dataset.editDay=s;
         b.append(node('b',label(s)),node('span',day(s).state==='open'?onDuty(s):'休診・未定のため非表示'));
         list.append(b);
       }
       if(!list.childElementCount)list.append(node('p','この月に個別の担当設定はありません。'));
       if(view()>=first(today(),data.months))list.prepend(node('p','公開範囲外です。','sc-outside'));
     }
     if(admin)return;
     const s=current();
     detail.replaceChildren();detail.hidden=bar.hidden||day(s).state!=='open';
     if(bar.hidden)return;
     const slots=assigned(s);
     if(!detail.hidden){
       detail.append(node('p',Object.keys(slots).length?'担当医':'担当医は未定です','sd-title-day'));
       for(const [id,mode] of Object.entries(slots)){
         const d=people[id],a=node('a','','sd-link');a.href='#profile-'+id;
         if(d.photo){
           const img=node('img','');img.src=d.photo;img.alt='';a.append(img);
         }
         const text=node('span',d.name);
         if(mode!=='all')text.append(node('small',hours(s,mode)));
         a.append(text);detail.append(a);
       }
       if(filter&&!slots[filter]&&Object.keys(slots).length)detail.prepend(node('p',people[filter].name+'の担当日ではありません。','sd-tip'));
     }
     if(filter){
       const next=$('[data-sc-next]');
       const d=nextDuty(s<today()?today():walk(s,1));
       next.hidden=!d;
       if(d){next.textContent=(d===today()?'本日の担当を見る　':'次の担当日　')+label(d);next.dataset.scNext=d}
       else if(!slots[filter]){count.hidden=false;count.textContent+='　以降の公開期間に担当予定はありません。'}
     }
   }
   function open(s){
     if(!editing)return;
     const dialog=node('dialog','','sc-dialog sd-modal');
     dialog.setAttribute('aria-labelledby','sd-date-title');
     const body=node('div','','sc-modal-body');dialog.append(body);
     const head=node('div','','sc-modal-head'),heading=node('h3','担当医の設定');
     heading.id='sd-date-title';head.append(heading);
     const close=node('button','×');close.type='button';close.setAttribute('aria-label','閉じる');close.onclick=()=>dialog.close();
     head.append(close);
     const dates=node('div','','sc-range');
     function field(labelText){
       const label=node('label',labelText),input=node('input','');input.type='date';input.min=first(today());input.max=walk(limit(),-1);input.value=s;
       label.append(input);dates.append(label);return input;
     }
     const start=field('開始日'),end=field('終了日（当日まで）');
     const info=node('p','','sc-desc'),fields=node('div','','sd-choices');
     const warn=node('p','','sc-desc');
     const error=node('p','','sd-error');error.setAttribute('role','alert');
     const actions=node('div','','sc-modal-actions');
     const reset=node('button','曜日の設定に戻す'),apply=node('button','適用する');
     reset.type=apply.type='button';apply.setAttribute('data-sc-apply','');
     actions.append(reset,apply);
     const help=node('p','全員を「担当なし」にすると、診療日の表示は「担当医は未定です」になります。2枠目がない日は2枠目の担当者を表示しません。','sc-desc');
     body.append(head,dates,info,fields,help,warn,error,actions);
     function load(){
       error.textContent='';fields.replaceChildren();
       if(!start.value||!start.validity.valid)return;
       const d=start.value,v=day(d),wd=new Date(d+'T00:00:00Z').getUTCDay(),custom=data.duties?.[d];
       info.textContent=label(d)+'　'+(v.state==='open'?v.slots.map(a=>a.join('〜')).join(' ／ '):'休診・未定のため担当医は非表示')+(custom?'　個別設定あり':'');
       for(const [id,p] of Object.entries(people)){
         const name=node('label',p.name+(p.published===false?'（非掲載）':''));
         const select=node('select','');select.dataset.person=id;
         for(const [key,txt] of Object.entries({off:'担当なし',all:'終日',first:'1枠目のみ',second:'2枠目のみ'})){
           const opt=node('option',txt);opt.value=key;select.append(opt);
         }
         select.value=custom?(custom[id]||'off'):(p.days.includes(wd)?'all':'off');
         name.append(select);fields.append(name);
       }
     }
     function warning(){
       warn.textContent=start.value!==end.value?'期間内のすべての日の担当をまとめて変更します。休診・未定の日の設定も置き換わります。':'';
       error.textContent='';
     }
     start.onchange=()=>{if(start.value>end.value)end.value=start.value;load();warning()};
     end.onchange=warning;load();warning();
     function save(inherit){
       if(!start.value||!end.value||!start.validity.valid||!end.validity.valid||start.value>end.value){error.textContent='期間を確認してください。';return}
       const change={};
       for(const sel of fields.querySelectorAll('select'))if(sel.value!=='off')change[sel.dataset.person]=sel.value;
       if(!inherit&&start.value===end.value&&day(start.value).state==='open'&&day(start.value).slots.length<2&&Object.values(change).includes('second')){
         error.textContent='この日は2枠目がありません。担当時間を確認してください。';return;
       }
       data.duties??={};
       for(let d=start.value;d<=end.value;d=walk(d,1)){
         if(inherit)delete data.duties[d];else data.duties[d]=change;
       }
       if(admin){
         panel.querySelector('[data-sd-dates]').value=JSON.stringify(data.duties);
         $('[data-sc-feedback]').textContent='担当医を変更しました。「設定を保存」で反映されます。';
       }else if(demo){
         try{sessionStorage.setItem(storage,JSON.stringify({month:first(today()),roster:data.duties}))}catch{}
       }
       dialog.close();select(start.value,true);
     }
     reset.onclick=()=>save(true);apply.onclick=()=>save(false);
     dialog.onclose=()=>{dialog.remove();$('.is-selected')?.focus({preventScroll:true})};
     document.body.append(dialog);dialog.showModal();
   }
   function reset(){
     data.duties=JSON.parse(startRoster);
     try{sessionStorage.removeItem(storage)}catch{}
     filter='';picker.value='';
   }
   return {prepare,mark,finish,open,reset,editing:()=>editing,exit:()=>{if(editing)setEdit(false)}};
 };
})();
