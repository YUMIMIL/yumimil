(()=>{
  const items=[
    {name:'肌育注射',unit:'2mL 1回',base:33000,alt:38500,extra:3300},
    {name:'ピーリング',unit:'全顔 1回',base:11000,alt:13200,extra:0},
    {name:'肌診断',unit:'初回',base:3300,alt:4400,extra:0}
  ];
  const get=id=>document.getElementById(id);
  const menu=get('menu'),field=get('fee'),toggle=get('try');
  const show=(sel,text)=>document.querySelectorAll(sel).forEach(e=>e.textContent=text);
  const fmt=n=>n.toLocaleString('ja-JP');
  const parse=()=>{
    const s=field.value.normalize('NFKC').trim();
    if(!/^(?:[0-9]{1,9}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(s))return 0;
    return Number(s.replaceAll(',',''));
  };
  let item;
  const draw=()=>{
    const v=parse();
    field.setAttribute('aria-invalid',String(!v));
    get('err').hidden=!!v;
    show('[data-sum]',v?fmt(v+item.extra)+'円':'—');
    toggle.textContent=fmt(v===item.alt?item.base:item.alt)+'円を試す';
  };
  const set=n=>{field.value=fmt(n);draw()};
  const reset=()=>{
    item=items[menu.selectedIndex]||items[0];
    show('[data-name]',item.name);show('[data-unit]',item.unit);
    get('plus').textContent=item.extra?'表面麻酔　＋ '+fmt(item.extra)+'円':'必須の加算なし';
    get('detail').textContent=item.extra?'毎回必要な表面麻酔代を含みます。':'この料金に必須の加算はありません。';
    set(item.base);
  };
  field.addEventListener('focus',()=>{if(parse())field.value=String(parse());field.select()});
  field.addEventListener('input',draw);
  field.addEventListener('blur',()=>{if(parse())set(parse())});
  menu.onchange=reset;toggle.onclick=()=>set(parse()===item.alt?item.base:item.alt);get('reset').onclick=reset;
  reset();
})();
