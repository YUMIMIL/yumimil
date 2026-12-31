function mountChecklist(){
  for(const box of document.querySelectorAll('.sv-check')){
    const tools=box.querySelector('.sv-tools');
    const output=box.querySelector('output');
    const reset=tools.querySelector('button');
    const list=[...box.querySelectorAll('li')];
    const buttons=list.map(li=>{
      const label=li.firstElementChild,button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-pressed','false');
      button.append(label);
      li.append(button);
      return button;
    });
    function update(){
      const n=buttons.filter(b=>b.getAttribute('aria-pressed')==='true').length;
      output.textContent=(n===buttons.length?'準備完了':'準備済み')+'　'+n+' / '+buttons.length;
      reset.disabled=!n;
    }
    buttons.forEach(btn=>btn.addEventListener('click',()=>{
      btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));
      update();
    }));
    reset.addEventListener('click',()=>{
      buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'));
      update();
      buttons[0]?.focus({preventScroll:true});
    });
    update();
    tools.hidden=output.hidden=false;
  }
}
mountChecklist();
