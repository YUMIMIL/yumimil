(()=>{
 'use strict';
 const names='日月火水木金土';
 const iso=d=>d.toISOString().slice(0,10);
 const date=s=>new Date(s+'T00:00:00Z');
 const walk=(s,days)=>{const d=date(s);d.setUTCDate(d.getUTCDate()+days);return iso(d)};
 const first=(s,delta=0)=>{const d=date(s.slice(0,7)+'-01');d.setUTCMonth(d.getUTCMonth()+delta);return iso(d)};
 const label=s=>Number(s.slice(5,7))+'月'+Number(s.slice(-2))+'日（'+names[date(s).getUTCDay()]+'）';
 const title=s=>s.slice(0,4)+'年 '+Number(s.slice(5,7))+'月';
 const readSlots=box=>{const times=[...box.querySelectorAll('input[type=time]')].map(el=>el.value);return [times.slice(0,2),times.slice(2)].filter((row,i)=>!i||row.some(Boolean))};
 const check=slots=>{
   if(slots.some(([a,b])=>!a||!b))return '開始と終了を両方入力してください。';
   if(slots.some(([a,b])=>a>=b))return '終了は開始より後の時刻にしてください。';
   return slots.length===2&&slots[1][0]<slots[0][1]?'2枠目の開始は1枠目の終了以降にしてください。':'';
 };
 function localDay(data){
   try{
     if(/^[+-]\d\d:\d\d$/.test(data.zone)){
       const [h,m]=data.zone.slice(1).split(':').map(Number);
       return iso(new Date(Date.now()+(data.zone[0]==='+'?1:-1)*(h*60+m)*60000));
     }
     const parts=new Intl.DateTimeFormat('en-US',{timeZone:data.zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
     return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
   }catch{return data.today}
 }
 const node=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};
 function init(root){
   const q=sel=>root.querySelector(sel),data=JSON.parse(root.dataset.schedule);
   const admin=root.classList.contains('sc-editor'), demo=root.hasAttribute('data-sc-demo');
   const grid=q('[data-sc-days]'),month=q('[data-sc-month]'),dialog=q('.sc-dialog');
   const storage='suiha.demo.calendar.1';
   let today=localDay(data),base=first(today),selected=today,shown=base,editing=admin;
   const isEditing=()=>editing||duty?.editing();
   const limit=()=>admin||isEditing()?first(base,12):first(demo?base:data.today,data.months);
   let duty;
   if(demo){
     // The example schedule is always relative to the month being viewed on first load.
     const sample=(day,state,note='',slots=[])=>{data.dates[day]={state,note,slots}};
     for(let i=0;i<12;i++){
        const start=first(base,i);
        sample(walk(start,5),'closed','院内研修のため休診です。');
        sample(walk(start,13),'open','この日は診療時間を変更しています。',[['11:00','15:00']]);
        sample(walk(start,21),'open','午前と午後に分けて診療します。',[['10:00','13:00'],['14:30','17:00']]);
        if(start.slice(5,7)==='01')for(let j=0;j<3;j++)sample(walk(start,j),'closed','年末年始のため休診です。');
        if(start.slice(5,7)==='12')sample(walk(start,30),'closed','年末年始のため休診です。');
     }
     const initial=JSON.stringify(data.dates);
     try{const saved=JSON.parse(sessionStorage.getItem(storage));if(saved?.base===base&&saved?.dates)data.dates=saved.dates}catch{}
     q('[data-sc-demo-reset]').addEventListener('click',()=>{
       data.dates=JSON.parse(initial);duty?.reset();
       try{sessionStorage.removeItem(storage)}catch{}
       render();
     });
     const mode=q('[data-sc-demo-edit]');
     mode.addEventListener('click',()=>{
       if(!editing)duty?.exit();
       editing=!editing;
       root.classList.toggle('sc-is-editing',editing);
       mode.setAttribute('aria-pressed',String(editing));
       mode.textContent=editing?'患者さんの表示に戻る':'休診日を編集';
       q('[data-sc-demo-tip]').textContent=editing?'変更したい日を選んでください。変更はこのタブだけに残ります。':'架空の医院のデモです。日付を選んで診療時間を確認できます。';
       if(shown>=limit()){shown=base;selected=today}
       render();
     });
   }
   const day=s=>data.dates[s]||data.week[date(s).getUTCDay()];
   const state=s=>day(s).state==='open'&&data.dates[s]?'special':day(s).state;
   const tag={open:'診療',closed:'休診',special:'特別診療',pending:'未定'};
   const symbols={open:'',closed:'休',special:'◆',pending:'–'};
   const hours=v=>v.state==='open'&&!check(v.slots)?v.slots.map(pair=>pair.join('〜')).join(' ／ '):'';
   const read=s=>tag[state(s)]+' '+hours(day(s))+' '+(day(s).note||'');
   duty=window.suihaDuty?.({root,data,admin,demo,day,walk,label,first,node,limit,render,select,
     today:()=>today,view:()=>shown,current:()=>selected,clinicEditing:()=>demo&&editing,
     closeClinic:()=>{if(demo&&editing)q('[data-sc-demo-edit]').click()}});
   function detail(){
     const status=state(selected),current=day(selected);
     q('[data-sc-when]').textContent=(selected===today?'本日　':'')+label(selected);
     q('[data-sc-status]').textContent=tag[status];
     q('.sc-info').dataset.state=status;
     const host=q('[data-sc-hours]');host.replaceChildren();
     if(current.state==='open'){
       for(const pair of current.slots)host.append(node('span',pair.join(' – ')));
     }else host.textContent=status==='closed'?'休診日です':'診療時間は未定です';
     q('[data-sc-note]').textContent=current.note||'';
     const next=q('[data-sc-next]');next.hidden=true;
     if(current.state!=='open'){
       const end=limit();
       for(let s=walk(selected<today?today:selected,selected<today?0:1);s<end;s=walk(s,1)){
         if(day(s).state==='open'){
           next.textContent=(s===today?'本日の診療時間を見る':'次の診療日　'+label(s))+' →';
           next.dataset.scNext=s;next.hidden=false;break;
         }
       }
     }
   }
   function changes(){
     const list=q('[data-sc-list]');list.replaceChildren();
     q('.sc-changes h3').textContent=Number(shown.slice(5,7))+'月の変更日';
     for(const s of Object.keys(data.dates).sort()){
       if(s.slice(0,7)!==shown.slice(0,7))continue;
       const b=node('button','');b.type='button';b.dataset.editDay=s;
       b.append(node('b',label(s)),node('span',hours(day(s))||tag[state(s)]));
       if(day(s).note)b.append(node('small',day(s).note));
       list.append(b);
     }
     if(!list.childElementCount)list.append(node('p','変更日はありません。日付を選ぶと休診や時間の変更を設定できます。'));
     const outside=shown>=first(base,data.months);
     if(outside)list.prepend(node('p','公開範囲外です。月が替わって公開範囲に入ると表示されます。','sc-outside'));
   }
   function render(focus=false){
     const end=first(shown,1);
     duty?.prepare();
     month.textContent=title(shown);
     q('[data-sc-back]').disabled=shown<=base;q('[data-sc-forward]').disabled=end>=limit();
     grid.replaceChildren();
     for(let s=shown;s<end;s=walk(s,1)){
       const kind=state(s),b=node('button','');b.type='button';
       b.dataset.date=s;b.dataset.state=kind;
       if(s===shown)b.style.gridColumnStart=String(date(shown).getUTCDay()+1);
       if(s===today)b.setAttribute('aria-current','date');
       if(s===selected)b.classList.add('is-selected');
       b.setAttribute('aria-label',label(s)+' '+read(s)+(isEditing()?' 変更':''));
       b.setAttribute('aria-pressed',String(s===selected));b.tabIndex=s===selected?0:-1;
       const mark=node('i',symbols[kind],kind==='open'?'sc-dot':'sc-'+kind);mark.setAttribute('aria-hidden','true');
       b.append(node('span',Number(s.slice(-2))),mark);
       duty?.mark(b,s);grid.append(b);
     }
     if(admin)changes();else detail();
     duty?.finish();
     if(focus)grid.querySelector('.is-selected')?.focus({preventScroll:true});
   }
   function select(s,focus=false){
     if(s<base||s>=limit())return;
     selected=s;shown=first(s);render(focus);
   }
   function move(delta){
     const start=first(shown,delta);select(start===base?today:start);
   }
   q('[data-sc-back]').onclick=()=>move(-1);q('[data-sc-forward]').onclick=()=>move(1);
   q('[data-sc-today]').onclick=()=>select(today);
   if(!admin)q('[data-sc-next]').onclick=e=>select(e.currentTarget.dataset.scNext,true);
   grid.addEventListener('keydown',e=>{
     const key={ArrowLeft:-1,ArrowRight:1,ArrowDown:7,ArrowUp:-7}[e.key];
     if(!key||e.altKey||e.ctrlKey||e.metaKey)return;
     e.preventDefault();select(walk(selected,key),true);
   });
   grid.addEventListener('click',e=>{
     const btn=e.target.closest('button[data-date]');if(!btn)return;
     select(btn.dataset.date,e.detail===0);
     if(duty?.editing())duty.open(selected);else if(editing)openEditor(selected);
   });
   if(admin){
     const regular=q('.sc-regular');
     const rows=[...regular.querySelectorAll('[data-sc-week]')];
     const master=document.querySelector('.sh-unit[data-key=calendar] input[role=switch]');
     const showNotice=()=>q('[data-sc-hidden]').hidden=!master||master.checked;
     master?.addEventListener('change',showNotice);showNotice();
     function week(){
       for(const row of rows){
         const value=row.querySelector('select').value,box=row.querySelector('.sc-times');
         box.hidden=value!=='open';
         const slots=value==='open'?readSlots(box):[];
         data.week[Number(row.dataset.scWeek)]={state:value==='open'&&check(slots)?'pending':value,slots,note:''};
       }
       render();
     }
     regular.addEventListener('input',week);
     regular.addEventListener('change',week);
     q('[data-sc-copy]').onclick=()=>{
       const input=row=>[...row.querySelectorAll('select,input')];
       const values=input(rows[0]).map(e=>e.value);
       if(rows.slice(1,5).some(row=>row.querySelector('select').value!=='pending')&&!confirm('火〜金曜の通常の設定を月曜と同じ内容に変更しますか？ 日付ごとの設定は残ります。'))return;
       for(const row of rows.slice(1,5))input(row).forEach((el,i)=>el.value=values[i]);
       week();q('[data-sc-feedback]').textContent='月曜の設定を火〜金曜にコピーしました。';
     };
     q('[data-sc-range]').onchange=e=>{data.months=Number(e.target.value);render()};
     q('[data-sc-list]').onclick=e=>{const btn=e.target.closest('[data-edit-day]');if(btn){if(duty?.editing())duty.open(btn.dataset.editDay);else openEditor(btn.dataset.editDay)}};
     root.closest('form').addEventListener('submit',e=>{
        if(dialog.open){e.preventDefault();return}
        for(const row of rows){
          if(row.querySelector('select').value!=='open')continue;
          const error=check(readSlots(row));
          if(error){
            e.preventDefault();regular.open=true;
            const input=row.querySelector('input');input.focus();input.scrollIntoView({block:'center'});
            input.setCustomValidity(names[row.dataset.scWeek]+'曜日　'+error);input.reportValidity();
            input.setCustomValidity('');return;
          }
        }
     });
     week();
   }
   function openEditor(s){
     const get=k=>dialog.querySelector('[data-sc-'+k+']');
     const start=get('start'),end=get('end'),mode=get('mode'),memo=get('text'),warn=get('warn'),error=get('error');
     const entry=day(s),times=dialog.querySelector('.sc-times');
     for(const input of [start,end]){input.min=base;input.max=walk(limit(),-1);input.value=s}
     dialog.querySelectorAll('input,select').forEach(el=>el.disabled=false);
     mode.value=data.dates[s]?entry.state:(entry.state==='closed'?'open':'closed');
     memo.value=entry.note||'';
     [...times.querySelectorAll('input')].forEach((el,i)=>el.value=entry.slots[Math.floor(i/2)]?.[i%2]||'');
     function update(){
       times.hidden=mode.value!=='open';dialog.querySelector('.sc-memo').hidden=mode.value==='reset';
       warn.textContent=start.value!==end.value?'選択した期間の個別設定とメモをすべて置き換えます。':'';
       error.textContent='';
     }
     start.onchange=()=>{if(start.value>end.value)end.value=start.value;update()};
     end.onchange=mode.onchange=update;update();
     dialog.querySelectorAll('[data-sc-close]').forEach(btn=>btn.onclick=()=>dialog.close());
     get('apply').onclick=()=>{
       if(!start.value||!end.value||!start.validity.valid||!end.validity.valid||start.value>end.value){error.textContent='期間を確認してください。終了日は開始日以降にしてください。';return}
       const slots=mode.value==='open'?readSlots(times):[];
       if(mode.value==='open'&&check(slots)){error.textContent=check(slots);return}
       for(let d=start.value;d<=end.value;d=walk(d,1)){
         if(mode.value==='reset')delete data.dates[d];
         else data.dates[d]={state:mode.value,slots,note:memo.value.trim()};
       }
       if(admin){
         q('[data-sc-dates]').value=JSON.stringify(data.dates);
         q('[data-sc-feedback]').textContent='変更を入力しました。サイトへの反映は「設定を保存」を押してください。';
       }else if(demo){
         try{sessionStorage.setItem(storage,JSON.stringify({base,dates:data.dates}))}catch{}
       }
       dialog.close();select(start.value,true);
     };
     dialog.onclose=()=>{
       if(dialog.open)return;
       dialog.querySelectorAll('input,select').forEach(el=>el.disabled=true);
       grid.querySelector('.is-selected')?.focus({preventScroll:true});
     };
     dialog.showModal();
   }
   if(!admin){
     const noticeDay=s=>{
        if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<base||s>=limit()||isEditing())return;
        const d=date(s);
        if(Number.isFinite(+d)&&iso(d)===s)select(s);
     };
     root.addEventListener('suiha:notice-day',e=>noticeDay(e.detail));
     if(location.hash==='#calendar')noticeDay(new URL(location.href).searchParams.get('suiha_date'));
     const rollover=()=>{
        if(document.hidden)return;
        const now=localDay(data);
        if(now===today)return;
        const follow=selected===today;
        today=now;base=first(today);
        select(follow||selected<base||selected>=limit()?today:selected);
     };
     document.addEventListener('visibilitychange',rollover);
     setInterval(rollover,60000);
   }
   render();
 }
 document.querySelectorAll('[data-schedule].sc-editor,[data-schedule].sc-calendar').forEach(init);
})();
