/* Small glass spheres. Trace two refractions through the sphere and
   render once into reusable, transparent sprites. Keep the actual flower intact. */
function createDew(host, flower){
  const TAU=2*Math.PI;
  const sprites=[];
  const nodes=[];
  let width=0, height=0, narrow=false, enabled=false, alive=true, frame=0, last=0, clock=0;
  let targetX=.5,targetY=.5,x=.5,y=.5,scroll=0,heroY=0;
  const box=host.closest('.hero');
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  // A downsampled environment for sampling the light behind the glass.
  function texture(){
    const env=document.createElement('canvas');
    env.width=384;env.height=216;
    const c=env.getContext('2d',{willReadFrequently:true});
    c.drawImage(flower,0,0,384,216);
    const pixels=c.getImageData(0,0,384,216).data;
    for(let variant=0;variant<3;variant++){
      const size=144, sprite=document.createElement('canvas');
      sprite.width=sprite.height=size;
      const ctx=sprite.getContext('2d'), dest=ctx.createImageData(size,size);
      const angle=variant*.91-.4;
      const cs=Math.cos(angle),sn=Math.sin(angle);
      for(let v=0;v<size;v++)for(let u=0;u<size;u++){
        const nx=(u+.5)/size*2-1,ny=(v+.5)/size*2-1;
        const r=Math.hypot(nx,ny);
        if(r>=1)continue;
        const k=4*(v*size+u),nz=Math.sqrt(1-r*r);
        const fresnel=.047+.953*Math.pow(1-nz,4.8);
        const inner=Math.asin(r/1.49);
        const bend=2*(Math.asin(r)-inner);
        const scale=Math.sin(bend)/Math.max(r,.001);
        const dx=(nx*cs-ny*sn)*scale,dy=(nx*sn+ny*cs)*scale;
        const spec=Math.pow(Math.max(0,-.49*nx-.65*ny+.58*nz),105);
        const arc=Math.sin(Math.atan2(ny,nx)*3+4.3);
        const lit=Math.pow(Math.max(0,ny*.76+nx*.65),5);
        const rim=Math.exp(-Math.pow((r-.92)/.049,2));
        const line=Math.exp(-Math.pow((r-.84)/.023,2));
        const lens=Math.exp(-Math.pow((r-.71)/.135,2))*lit;
        const glint=Math.max(0,Math.pow(Math.max(0,-ny*.73-nx*.68),12));
        for(let ch=0;ch<3;ch++){
          const strength=1+(ch-1)*.028;
          const px=clamp(Math.round(256+variant*16-dx*strength*112),0,383);
          const py=clamp(Math.round(101-dy*strength*92),0,215);
          const b=pixels[(py*384+px)*4+ch];
          const ref=[77,121,184][ch]+arc*67;
          let color=(b*.79+[48,50,56][ch])*(1-fresnel)+ref*fresnel;
          color+=rim*(-82+arc*58)+line*64+lens*90+spec*330+glint*(rim+line)*250;
          color+=(ch===0?36:ch===2?-31:8)*lit;
          dest.data[k+ch]=color;
        }
        dest.data[k+3]=Math.min(255,(1-r)*size*128)*( .71+.29*r );
      }
      ctx.putImageData(dest,0,0);
      sprites.push(sprite);
    }
  }
  function makeBead(i){
    const el=document.createElement('span');
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=144;
    canvas.getContext('2d').drawImage(sprites[i%3],0,0);
    el.append(canvas);host.append(el);return el;
  }
  // In the open margins, out of the copy and away from the four photographed drops.
  const positions=[
    [.405,.205,26,.18,.47], [.404,.746,46,.83,.423], [.474,.805,15,.924,.398],
    [.718,.114,18,.35,.485], [.872,.765,34,.839,.827], [.109,.818,12,.14,.89],
    [.945,.314,13,.72,.51]
  ];
  function layout(){
    width=host.clientWidth;height=host.clientHeight;
    narrow=innerWidth<=730||(innerWidth<=1050 && matchMedia('(max-aspect-ratio:4/5)').matches);
    for(const [i,n] of nodes.entries()){
      const p=positions[i];
      n.x=(narrow?p[3]:p[0])*width;
      n.y=(narrow?p[4]:p[1])*height;
      n.r=p[2]*clamp(width/1340,.64,1.42);
      if(narrow){
        const top=flower.parentElement.offsetTop,bottom=top+flower.parentElement.offsetHeight;
        n.y = [top+12,top-8,top+16,top+49,bottom-57,bottom-33,top+55][i];
      }
      n.el.style.width=n.el.style.height=n.r+'px';
    }
  }
  function wake(){
    if(enabled && alive && !document.hidden && !frame)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!enabled||!alive||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;clock+=dt;
    const a=1-Math.exp(-dt*4.8);x+=(targetX-x)*a;y+=(targetY-y)*a;
    const h=narrow?5:12;
    const fx=(x-.5)*h,fy=(y-.5)*h;
    flower.parentElement.style.setProperty('--fx',fx.toFixed(2)+'px');
    flower.parentElement.style.setProperty('--fy',fy.toFixed(2)+'px');
    for(const [i,n] of nodes.entries()){
      const phase=i*2.34;
      const dist=.75+(i*3%5)*.48;
      const dx=-fx*dist*2.3+Math.cos(clock*.68+phase)*h*.95;
      const dy=-fy*dist*2.3+Math.sin(clock*(.57+i*.038)+phase)*h*1.65-scroll*(.09+i*.036);
      const factor=clamp((clock-i*.065)/.83,0,1);
      const enter=1-Math.pow(1-factor,3);
      n.el.style.transform='translate3d('+(n.x-n.r/2+dx).toFixed(2)+'px,'+
        (n.y-n.r/2+dy+(1-enter)*36).toFixed(2)+'px,0) scale('+enter.toFixed(3)+')';
    }
    wake();
  }
  function removeParticles(){
    for(const item of host.querySelectorAll('.burst,.ripple'))item.remove();
  }
  function splash(event){
    if(!enabled||!sprites.length||event.target.closest('a,button')||window.getSelection()?.toString())return;
    const b=box.getBoundingClientRect(),left=event.clientX-b.left,top=event.clientY-b.top;
    removeParticles();
    const ring=document.createElement('i');
    ring.className='ripple';host.append(ring);
    ring.style.left=left+'px';ring.style.top=top+'px';
    ring.animate([{transform:'scale(.05)',opacity:0},{opacity:.92,offset:.13},{transform:'scale(1)',opacity:0}],
      {duration:940,easing:'cubic-bezier(.14,.57,.18,1)'}).onfinish=()=>ring.remove();
    for(let i=0;i<11;i++){
      const el=makeBead(i);
      el.className='burst';
      const size=(6+Math.random()**1.8*26)*(narrow?.78:1), theta=TAU*i/11+Math.random()*.32;
      el.style.width=el.style.height=size+'px';
      el.style.left=left-size/2+'px';el.style.top=top-size/2+'px';
      const speed=(narrow?70:112)*(.7+Math.random()*.85),duration=980+Math.random()*600;
      const frames=[];
      for(let j=0;j<=32;j++){
        const t=j/32,drift=speed*(1-Math.exp(-3.8*t)),tx=Math.cos(theta)*drift;
        const ty=Math.sin(theta)*drift-speed*t*.95+speed*t*t*.48;
        frames.push({transform:'translate3d('+tx+'px,'+ty+'px,0) scale('+Math.min(1,t*6,1.45-t*1.35)+')',
          opacity:Math.min(1,t*8,(1-t)*2.3)});
      }
      el.animate(frames,{duration,fill:'both'}).onfinish=()=>el.remove();
    }
  }
  function init(){
    if(!enabled||sprites.length||!flower.naturalWidth)return;
    try{texture()}catch{return}
    for(let i=0;i<positions.length;i++)nodes.push({el:makeBead(i)});
    layout();wake();
  }
  flower.addEventListener('load',init,{once:true});
  box.addEventListener('pointermove',e=>{
    if(!enabled||e.pointerType==='touch')return;
    targetX=clamp(e.clientX/width,0,1);targetY=clamp((e.clientY-heroY)/height,0,1);
  },{passive:true});
  box.addEventListener('pointerleave',()=>{targetX=targetY=.5});
  box.addEventListener('click',splash);
  document.addEventListener('visibilitychange',wake);
  return {
    set(value){
      enabled=value;
      if(value){init();wake()}else{removeParticles();last=0}
    },
    scroll(top){
      heroY=top;scroll=Math.max(0,-top);
      alive=top+height>0&&top<innerHeight;wake();
    },
    layout
  };
}
