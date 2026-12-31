(()=>{
  function enhance(prices) {
    if(prices.classList.contains('sm-ready'))return;
    const group=prices.querySelector('.sm-options');
    const select=key=>{
      group.querySelectorAll('[data-sm-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.smChoice===key)));
      prices.querySelectorAll('[data-sm-panel]').forEach(p=>p.hidden=p.dataset.smPanel!==key);
    };
    group.addEventListener('click',e=>{
      const button=e.target.closest('[data-sm-choice]');
      if(button)select(button.dataset.smChoice);
    });
    select(prices.dataset.smDefault);
    prices.classList.add('sm-ready');
    group.hidden=false;
  }
  document.querySelectorAll('.sm-prices').forEach(enhance);
})();

(()=>{
 const dialog=document.getElementById('apply-demo');
 document.querySelectorAll('[data-sm-demo]').forEach(button=>button.addEventListener('click',()=>{
    dialog.querySelector('h2').textContent=button.dataset.smDemo+'のモニター応募';
    dialog.showModal();
 }));
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
})();
