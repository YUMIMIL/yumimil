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
  const dialog=document.getElementById('reader');
  new MutationObserver(()=>dialog.querySelectorAll('.sm-prices').forEach(enhance)).observe(dialog.querySelector('.panel'),{childList:true,subtree:true});
  dialog.addEventListener('click',e=>{
    const a=e.target.closest('.sm-single a[href="#st-info"]');
    if(!a)return;
    e.preventDefault();e.stopPropagation();
    const target=dialog.querySelector('.st-info');
    dialog.scrollTop+=target.getBoundingClientRect().top-dialog.getBoundingClientRect().top-dialog.querySelector('.dialog-bar').offsetHeight-16;
  });
})();
