'use strict';
(()=>{
  const root=document.documentElement,hero=byId('top'),works=byId('works'),folio=byId('folio'),
        deck=byId('gallery'),picker=byId('picker'),distance=byId('distance'),motion=byId('motion'),
        bloom=hero.querySelector('.bloom'),portrait=document.querySelector('.portrait'),footer=byId('contact'),
        mark=footer.querySelector('.footer-mark'),header=byId('header'),heroName=byId('name');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const easing='cubic-bezier(.19,.79,.24,1)';
  const dew=createDew(hero.querySelector('.dew'),bloom.querySelector('img'));
  let on=!reduced.matches, strip=false, current=-1, start=0,step=1,frame=0,
      items=[],selectors=[],lens,entered=false,swipe=null,blocked=false;
  let baseHeight=0, pin=100, lastRatio=-1;
  let animations=new Set(),turns=[], observer;
  // Never turn motion on automatically for a visitor who opted out at OS level.
  try{if(localStorage.getItem('yumimil-motion')==='off')on=false}catch{}
  function play(el,frames,options={}){
    if(!on||!el)return;
    const a=el.animate(frames,{duration:850,easing,...options});
    animations.add(a);
    const release=()=>animations.delete(a);
    a.addEventListener('cancel',release);a.addEventListener('finish',release);
    return a;
  }
  function lift(el,delay=0){
    return play(el,[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{delay,fill:'backwards'});
  }
  function wordmark(){
    const name=heroName.textContent;
    heroName.setAttribute('aria-label',name);
    heroName.replaceChildren(...[...name].map(letter=>{
      const glyph=document.createElement('span');
      glyph.className='glyph';glyph.setAttribute('aria-hidden','true');glyph.textContent=letter;
      return glyph;
    }));
    heroName.addEventListener('pointerover',event=>{
      if(!on||event.pointerType!=='mouse'||!event.target.matches('.glyph'))return;
      const el=event.target;
      if(el.getAnimations().length)return;
      play(el,[{translate:'0 0'},{translate:'0 -8%',offset:.38},{translate:'0 0'}],{duration:610,easing:'ease-in-out'});
    });
  }
  function intro(){
    if(entered||!on||scrollY>30||location.hash && location.hash!=='#top')return;
    entered=true;
    play(bloom,[{opacity:.15,translate:'4% 4%',scale:1.09},{opacity:1,translate:'0 0',scale:1}],{duration:1900});
    lift(hero.querySelector('.eyeline'),100);
    play(hero.querySelector('.eyeline span'),[{scale:'0 1'},{scale:'1 1'}],{duration:1100,delay:290,fill:'backwards'});
    [...heroName.children].forEach((el,i)=>play(el,[
      {opacity:0,transform:'translateY(54%) rotate(6deg)'},
      {opacity:1,offset:.56},
      {opacity:1,transform:'translateY(0) rotate(0)'}
    ],{duration:1000,delay:90+i*68,fill:'backwards'}));
    each('.intro p',el=>lift(el,640));
    play(hero.querySelector('.base'),[{opacity:0},{opacity:1}],{delay:800,fill:'backwards'});
  }
  function reveal(){
    observer?.disconnect();
    if(!on||!window.IntersectionObserver)return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;observer.unobserve(el);
        if(el===portrait){
          play(el,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)'}],{duration:1150});
        }else if(el.classList.contains('bio-text')||el===footer){
          [...el.children].forEach((kid,i)=>lift(kid,i*95));
        }else if(el===folio){
          lift(works.querySelector('.works-title'));
          lift(deck,105);
          lift(picker,210);
        }
      }
    },{threshold:0,rootMargin:'0px 0px -5% 0px'});
    [folio,portrait,document.querySelector('.bio-text'),footer].forEach(n=>observer.observe(n));
  }
  function resetLayers(){
    for(const a of turns)a?.cancel();
    turns=[];
    for(const el of items)el.classList.remove('behind');
    if(lens)resetSwipe();
  }
  function select(idx,animate){
    if(idx===current||!items[idx])return;
    const old=items[current],moving=items[idx],direction=idx>current?1:-1;
    const transfer=old===document.activeElement;
    resetLayers();
    current=idx;
    items.forEach((el,i)=>{
      el.classList.toggle('front',i===idx);
      el.inert=i!==idx;el.tabIndex=i===idx?0:-1;
      selectors[i].setAttribute('aria-pressed',String(idx===i));
    });
    if(transfer)moving.focus({preventScroll:true});
    byId('now-playing').textContent=local('表示中の作品　','Showing ')+nameOf(featured[idx]);
    if(!animate||!old||!on)return;
    old.classList.add('behind');
    const art=moving.querySelector('.art');
    const mask=direction>0?'inset(100% 0 0 0)':'inset(0 0 100% 0)';
    const wipe=play(art,[{clipPath:mask},{clipPath:'inset(0 0 0 0)'}],{duration:700});
    turns.push(wipe,play(old.querySelector('.art'),[{opacity:1},{opacity:.42}],{duration:700}),
      play(moving.querySelector('.work-summary'),[
        {opacity:0,translate:'0 '+(direction*26)+'px'},
        {opacity:1,translate:'0 0'}
      ],{duration:620,delay:70,fill:'backwards'}));
    wipe.onfinish=()=>old.classList.remove('behind');
  }
  function jumpTo(i){
    if(!strip||i===current||!selectors[i])return;
    const incoming=clamp(i,0,items.length-1);
    select(incoming,true);
    window.scrollTo({top:start+step*incoming,behavior:'instant'});
    queueFrame();
  }
  function build(){
    resetLayers();current=-1;
    items=Array.from(deck.querySelectorAll('.work'));
    works.style.setProperty('--slides',items.length);
    works.style.setProperty('--steps',Math.max(1,items.length-1));
    picker.replaceChildren();lens?.remove();
    picker.setAttribute('aria-label',local('代表作を選ぶ','Choose a featured project'));
    selectors=items.map((el,i)=>{
      const btn=document.createElement('button');btn.type='button';
      btn.textContent=shortName(featured[i]);btn.setAttribute('aria-label',nameOf(featured[i]));btn.onclick=()=>jumpTo(i);
      picker.append(btn);
      let more=el.querySelector('.more-info');
      if(!more){
        more=document.createElement('span');more.className='more-info';more.setAttribute('aria-hidden','true');
        more.innerHTML=local('詳しく見る','View project')+' '+plus;el.querySelector('.work-summary').append(more);
      }
      return btn;
    });
    lens=document.createElement('span');lens.id='lens';lens.setAttribute('aria-hidden','true');
    lens.innerHTML='<span>'+local('見る','View')+'</span>';deck.append(lens);
    if(indexMode&&on){
      each('#list .row:not([hidden])',(el,i)=>{if(i<7)lift(el,i*38)});
    }
    label();layout();
  }
  function layout(){
    const vh=window.innerHeight;
    const oldStart=start,oldStep=step,oldStrip=strip;
    const oldOffset=(scrollY-oldStart)/oldStep;
    const keep=oldStrip&&current>=0&&oldOffset>=0&&oldOffset<items.length-1;
    dew.layout();
    baseHeight=hero.offsetHeight;
    strip=on&&!indexMode&&vh>=534&&items.length>1;
    works.classList.toggle('reel',strip);
    if(strip){
      const h=folio.offsetHeight;
      const minHead=innerWidth<=730?62:72;
      const safeHeight=vh;
      if(h+minHead+18>safeHeight){
        strip=false;
        works.classList.remove('reel');
      }else{
        pin=Math.round((safeHeight-h+minHead)*.5);
        works.style.setProperty('--pin',pin+'px');
        start=works.getBoundingClientRect().top+scrollY-54;
        step=distance.getBoundingClientRect().height/(items.length-1);
        if(keep&&(Math.abs(step-oldStep)>1||Math.abs(start-oldStart)>2)){
          window.scrollTo({top:start+step*oldOffset,behavior:'instant'});
        }
      }
    }
    if(!strip){
      resetLayers();current=-1;
      for(const el of items){
        el.inert=false;el.removeAttribute('tabindex');el.classList.remove('front');
      }
      byId('now-playing').textContent='';
    }
    paint(false);
  }
  function paint(animate=true){
    frame=0;
    const top=scrollY;
    const position=clamp(top/baseHeight);
    const r=portrait.getBoundingClientRect(),c=footer.getBoundingClientRect();
    const vh=innerHeight;
    const ratio=clamp(top/(document.documentElement.scrollHeight-vh||1));
    if(Math.abs(ratio-lastRatio)>.00005){
      header.style.setProperty('--read',ratio);
      if(on)header.style.setProperty('--turn',ratio*360+'deg');
      lastRatio=ratio;
    }
    if(!on)return;
    const heroTop=hero.getBoundingClientRect().top;
    dew.scroll(heroTop);
    if(heroTop+baseHeight>=-10){
      hero.style.setProperty('--depth',(position*baseHeight*.21).toFixed(1)+'px');
      hero.style.setProperty('--lift',(-position*baseHeight*.09).toFixed(1)+'px');
      hero.style.setProperty('--grow',(1.05+position*.095).toFixed(4));
      hero.style.setProperty('--shade',clamp(position*2.5,0,.83).toFixed(3));
    }
    if(strip){
      const progress=clamp((top-start)/step,0,items.length-1);
      const idx=Math.round(progress);
      select(idx,animate);
      const amount=1.024+Math.abs(progress-idx)*.105;
      deck.style.setProperty('--zoom',amount.toFixed(4));
    }
    if(r.top<vh&&r.bottom>0)portrait.style.setProperty('--drift',((clamp((vh-r.top)/(vh+r.height))-.5)*9)+'%');
    if(c.top<vh&&c.bottom>0)mark.style.setProperty('--angle',clamp((vh-c.top)/vh)*180+'deg');
  }
  function queueFrame(){if(!frame)frame=requestAnimationFrame(()=>paint())}
  function label(){
    motion.setAttribute('aria-label',local('アニメーション','Motion'));
    motion.setAttribute('aria-pressed',String(on));
    motion.querySelector('.motion-label').textContent=on?'Motion on':'Motion off';
  }
  function setMotion(value,init=false){
    on=value;
    for(const a of animations)a.cancel();
    root.classList.toggle('flow',on);root.classList.toggle('still',!on);
    if(!on)header.style.removeProperty('--turn');
    lastRatio=-1;
    motion.hidden=false;
    dew.set(on);
    label();
    if(init)build();else layout();
    if(!init)entered=true;
    if(init)intro();
    reveal();
  }
  picker.addEventListener('keydown',e=>{
    if(!strip)return;
    const i=selectors.indexOf(e.target);
    const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:selectors.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    const n=clamp(next,0,selectors.length-1);
    selectors[n].focus({preventScroll:true});jumpTo(n);
  });
  deck.addEventListener('pointerdown',e=>{
    blocked=false;
    if(!strip||!e.isPrimary||e.button!==0)return;
    swipe={x:e.clientX,y:e.clientY,id:e.pointerId,idx:current};
  });
  deck.addEventListener('pointermove',e=>{
    if(!strip)return;
    if(swipe?.id===e.pointerId){
      const dx=e.clientX-swipe.x;
      if(Math.abs(dx)>10 && Math.abs(dx)>Math.abs(e.clientY-swipe.y)*1.25){
        blocked=true;
        deck.style.setProperty('--sx',clamp(dx*.15,-9,9)+'px');
      }
      return;
    }
    if(e.pointerType!=='mouse')return;
    const area=e.target.closest('.art');
    const hovered=!!area;
    lens.classList.toggle('over',hovered);deck.classList.toggle('tracking',hovered);
    if(!hovered)return;
    const b=deck.getBoundingClientRect();
    lens.style.transform='translate3d('+(e.clientX-b.left-41)+'px,'+(e.clientY-b.top-41)+'px,0)';
    const rect=area.getBoundingClientRect();
    deck.style.setProperty('--sx',((e.clientX-rect.left)/rect.width-.5)*-22+'px');
    deck.style.setProperty('--sy',((e.clientY-rect.top)/rect.height-.5)*-18+'px');
  });
  function resetSwipe(){
    swipe=null;deck.style.removeProperty('--sx');deck.style.removeProperty('--sy');
    lens?.classList.remove('over');deck.classList.remove('tracking');
  }
  deck.addEventListener('pointerleave',()=>{if(!swipe)resetSwipe()});
  window.addEventListener('pointercancel',resetSwipe);
  window.addEventListener('pointerup',e=>{
    if(swipe?.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.35){
      blocked=true;
      jumpTo(clamp(swipe.idx+(dx<0?1:-1),0,items.length-1));
    }
    resetSwipe();
  });
  deck.addEventListener('click',e=>{
    if(blocked&&e.detail){e.preventDefault();e.stopPropagation()}
    blocked=false;
  },true);
  motion.onclick=()=>{
    setMotion(!on);
    try{localStorage.setItem('yumimil-motion',on?'on':'off')}catch{}
  };
  reduced.addEventListener('change',e=>{
    if(e.matches)setMotion(false);
  });
  window.addEventListener('scroll',queueFrame,{passive:true});
  window.addEventListener('portfolio-view',build);
  window.addEventListener('resize',()=>requestAnimationFrame(layout),{passive:true});
  window.addEventListener('pageshow',layout);
  wordmark();
  setMotion(on,true);
  document.fonts.ready.then(layout);
})();
