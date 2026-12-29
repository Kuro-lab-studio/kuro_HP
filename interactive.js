/* KUROLABTEAM interactive layer. Purely additive: every feature looks for its element
   and quietly skips if it is missing, so text edits in index.html can't break it. */
(()=>{
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce)return;
const root=document.documentElement;
root.classList.add("ix-on");
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const css=n=>getComputedStyle(root).getPropertyValue(n).trim()||"#ffd84a";
const palette=()=>["--a","--pink","--mint","--blue"].map(css);

/* ---------- toast ---------- */
let toastEl,toastTimer=0;
function toast(msg){
  if(!toastEl){toastEl=document.createElement("div");toastEl.className="ix-toast";toastEl.setAttribute("role","status");document.body.append(toastEl)}
  toastEl.textContent=msg;toastEl.classList.add("is-on");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("is-on"),2600);
}

/* ---------- burst ---------- */
let bits=0;
function burst(x,y,n=9,power=1){
  const cols=palette();
  n=Math.min(n,Math.max(0,90-bits));
  for(let i=0;i<n;i++){
    const el=document.createElement("span"),kind=Math.random();
    el.className="ix-bit"+(kind<.4?" is-star":kind<.7?" is-round":"");
    el.style.setProperty("--c",cols[i%cols.length]);
    el.style.setProperty("--s",rnd(8,16)+"px");
    document.body.append(el);bits++;
    const a=rnd(0,Math.PI*2),d=rnd(40,110)*power,rot=rnd(-300,300);
    el.animate([
      {transform:`translate(${x}px,${y}px) rotate(0) scale(.4)`,opacity:1},
      {transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d-30}px) rotate(${rot}deg) scale(1)`,opacity:1,offset:.55},
      {transform:`translate(${x+Math.cos(a)*d*1.15}px,${y+Math.sin(a)*d+40}px) rotate(${rot*1.4}deg) scale(.2)`,opacity:0}
    ],{duration:rnd(650,950),easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>{el.remove();bits--};
  }
}
addEventListener("click",e=>{
  if(e.target.closest("input,textarea,select"))return;
  burst(e.clientX,e.clientY,e.target.closest("a,button,summary")?7:5);
},{passive:true});

/* ---------- scroll progress + shared frame loop ---------- */
const bar=document.createElement("div");bar.className="ix-progress";bar.setAttribute("aria-hidden","true");document.body.prepend(bar);
const mouse={x:-9999,y:-9999,gx:0,gy:0,has:false};
let glow;
if(fine){
  glow=document.createElement("div");glow.className="ix-glow";glow.setAttribute("aria-hidden","true");document.body.append(glow);
  addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse")return;
    mouse.x=e.clientX;mouse.y=e.clientY;
    if(!mouse.has){mouse.has=true;mouse.gx=mouse.x;mouse.gy=mouse.y;glow.classList.add("is-on")}
  },{passive:true});
  document.addEventListener("pointerleave",()=>{mouse.has=false;glow.classList.remove("is-on")});
}

const hero=$("#hero"),art=$(".hero-art"),canvas=document.createElement("canvas");
const band=$(".band div"),track=$(".process-track");
let heroVisible=true,bandVisible=false;

/* band: scroll-driven marquee */
let bandText="",bandPeriod=0;
if(band){
  bandText=band.textContent;
  band.textContent=bandText.repeat(4);
  const measure=()=>{bandPeriod=band.scrollWidth/8};
  measure();addEventListener("resize",measure);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
  new IntersectionObserver(es=>{bandVisible=es[0].isIntersecting},{rootMargin:"100px"}).observe(band.parentElement);
}

/* process track */
let trackLine,trackFill,steps=[];
if(track){
  trackLine=document.createElement("span");trackLine.className="ix-trackline";trackLine.setAttribute("aria-hidden","true");
  trackFill=document.createElement("i");trackLine.append(trackFill);
  track.before(trackLine);
  steps=$$(".process-step",track);
}

/* ---------- hero particles ---------- */
let ctx,parts=[],cw=0,ch=0,dpr=1,heroPtr={x:-999,y:-999};
if(hero){
  canvas.className="ix-canvas";canvas.setAttribute("aria-hidden","true");
  hero.prepend(canvas);ctx=canvas.getContext("2d");
  const resize=()=>{
    dpr=Math.min(devicePixelRatio||1,2);
    cw=hero.clientWidth;ch=hero.clientHeight;
    canvas.width=cw*dpr;canvas.height=ch*dpr;
    const want=clamp(Math.round(cw*ch/16000),16,56);
    while(parts.length<want)parts.push({x:rnd(0,cw),y:rnd(0,ch),vx:rnd(-.25,.25),vy:rnd(-.25,.25),s:rnd(5,12),c:Math.floor(rnd(0,4)),k:Math.floor(rnd(0,3)),r:rnd(0,6.28),vr:rnd(-.01,.01)});
    parts.length=want;
  };
  resize();
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting},{rootMargin:"60px"}).observe(hero);
  const track2=e=>{
    const r=hero.getBoundingClientRect();
    heroPtr.x=e.clientX-r.left;heroPtr.y=e.clientY-r.top;
    if(art){
      const a=art.getBoundingClientRect();
      art.style.setProperty("--px",clamp((e.clientX-(a.left+a.width/2))/(a.width/2+200),-1,1).toFixed(3));
      art.style.setProperty("--py",clamp((e.clientY-(a.top+a.height/2))/(a.height/2+200),-1,1).toFixed(3));
    }
  };
  addEventListener("pointermove",track2,{passive:true});
  addEventListener("pointerdown",track2,{passive:true});
  hero.addEventListener("pointerleave",()=>{heroPtr.x=heroPtr.y=-999;if(art){art.style.setProperty("--px",0);art.style.setProperty("--py",0)}});
}
function drawParticles(dt){
  if(!ctx)return;
  const cols=palette();
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);
  ctx.lineWidth=2;ctx.strokeStyle="#111114";
  for(const p of parts){
    const dx=p.x-heroPtr.x,dy=p.y-heroPtr.y,d2=dx*dx+dy*dy;
    if(d2<130*130){const d=Math.sqrt(d2)||1,f=(1-d/130)*1.6;p.vx+=dx/d*f*.5;p.vy+=dy/d*f*.5}
    p.vx*=.985;p.vy*=.985;
    p.vx+=rnd(-.01,.01);p.vy+=rnd(-.01,.01);
    p.x+=p.vx*dt*.06;p.y+=p.vy*dt*.06;p.r+=p.vr*dt*.06;
    if(p.x<-20)p.x=cw+20;else if(p.x>cw+20)p.x=-20;
    if(p.y<-20)p.y=ch+20;else if(p.y>ch+20)p.y=-20;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=cols[p.c];
    ctx.beginPath();
    if(p.k===0)ctx.arc(0,0,p.s/2,0,6.283);
    else if(p.k===1)ctx.rect(-p.s/2,-p.s/2,p.s,p.s);
    else{const h=p.s/2,w=p.s/6;ctx.rect(-h,-w,p.s,w*2);ctx.rect(-w,-h,w*2,p.s)}
    ctx.fill();ctx.stroke();ctx.restore();
  }
}

/* ---------- draggable, stackable bricks ---------- */
const MAX_BRICKS=14,MAX_LIVE=120;
let spawnBrick=null;
const loose=[];let broken=false,layer=null,looseSize=64;
const BREAK_AT=44,MAX_LOOSE=160;
const bricks=[];
let reset,addBtn,physicsOn=false;
const mk=(el,spawned)=>measureB({el,spawned,x:0,y:0,vx:0,vy:0,spin:0,rot:0,base:parseFloat(getComputedStyle(el).rotate)||0,drag:false,touched:false,moved:false,L:0,T:0,W:0,H:0});
function measureB(b){b.L=b.el.offsetLeft;b.T=b.el.offsetTop;b.W=b.el.offsetWidth;b.H=b.el.offsetHeight;return b}
const apply=b=>{b.el.style.translate=`${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`;b.el.style.rotate=`${(b.base+b.rot).toFixed(1)}deg`};
const limits=b=>b.loose?{minX:0,maxX:innerWidth-b.W,minY:-2500,maxY:innerHeight-b.H}:({minX:-b.L,maxX:art.clientWidth-b.L-b.W,minY:-b.T,maxY:art.clientHeight-b.T-b.H});
function played(){art.classList.add("is-played");reset.classList.add("is-on")}
function bindBrick(b){
  let sx=0,sy=0,px=0,py=0,pt=0,id=null;
  b.el.addEventListener("pointerdown",e=>{
    e.preventDefault();
    id=e.pointerId;b.el.setPointerCapture(id);
    b.drag=true;b.vx=b.vy=b.spin=0;b.el.classList.add("is-dragging");
    sx=e.clientX-b.x;sy=e.clientY-b.y;px=e.clientX;py=e.clientY;pt=performance.now();
    physicsOn=true;
  });
  b.el.addEventListener("pointermove",e=>{
    if(!b.drag||e.pointerId!==id)return;
    const l=limits(b),now=performance.now(),dt=Math.max(8,now-pt);
    b.x=clamp(e.clientX-sx,l.minX,l.maxX);b.y=clamp(e.clientY-sy,l.minY,l.maxY);
    b.vx=b.vx*.5+((e.clientX-px)/dt*1000)*.5;b.vy=b.vy*.5+((e.clientY-py)/dt*1000)*.5;
    px=e.clientX;py=e.clientY;pt=now;
    b.moved=true;apply(b);
  });
  const end=e=>{
    if(!b.drag||e.pointerId!==id)return;
    b.drag=false;b.el.classList.remove("is-dragging");
    if(performance.now()-pt>90)b.vx=b.vy=0;
    b.vx=clamp(b.vx,-2200,2200);b.vy=clamp(b.vy,-2200,2200);b.spin=b.vx*.05;
    if(b.moved){
      played();
      if(!b.touched){
        b.touched=true;
        if(!bricks.some(x=>x.spawned)&&bricks.every(x=>x.touched)){
          const r=art.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,36,1.8);toast("NICE PLAY! ブロックを全部さわったね");
        }
      }
    }
    physicsOn=true;
  };
  b.el.addEventListener("pointerup",end);b.el.addEventListener("pointercancel",end);b.el.addEventListener("lostpointercapture",end);
}
if(art){
  $$(".toy-brick",art).forEach(el=>{const b=mk(el,false);bricks.push(b);bindBrick(b)});
  reset=document.createElement("button");reset.type="button";reset.className="ix-reset";reset.textContent="↺ ブロックをもどす";
  addBtn=document.createElement("button");addBtn.type="button";addBtn.className="ix-add";addBtn.textContent="＋ ブロックをふやす";
  hero.append(addBtn,reset);
  spawnBrick=quiet=>{
    const cols=["--a","--pink","--mint","--blue"],c=cols[Math.floor(rnd(0,4))];
    if(broken){spawnLoose(c);return}
    const el=document.createElement("span");
    el.className="toy-brick";el.style.setProperty("--brick-color",`var(${c})`);
    el.style.left=rnd(8,75).toFixed(1)+"%";el.style.top="2%";el.style.rotate=rnd(-25,25).toFixed(0)+"deg";
    art.append(el);
    const b=mk(el,true);b.moved=true;b.vy=0;b.vx=rnd(-260,260);b.spin=rnd(-60,60);
    bricks.push(b);bindBrick(b);played();physicsOn=true;
    if(bricks.length>MAX_LIVE){const i=bricks.findIndex(x=>x.spawned&&!x.drag);if(i>=0){bricks[i].el.remove();bricks.splice(i,1)}}
    if(!quiet){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,6)}
    if(bricks.length>BREAK_AT)breakFrame();
  };
  addBtn.addEventListener("click",e=>{
    e.stopPropagation();
    if(bricks.length>=MAX_BRICKS){toast("もう置けないよ！ もどすで片づけよう");return}
    spawnBrick();
    addBtn.textContent=bricks.length>=MAX_BRICKS?"ブロックいっぱい！":"＋ ブロックをふやす";
  });
  reset.addEventListener("click",e=>{
    e.stopPropagation();
    if(broken)restoreFrame();
    for(let i=bricks.length-1;i>=0;i--){if(bricks[i].spawned){bricks[i].el.remove();bricks.splice(i,1)}}
    bricks.forEach(b=>{
      b.vx=b.vy=b.spin=0;b.moved=false;
      const from={translate:b.el.style.translate||"0px 0px",rotate:b.el.style.rotate||`${b.base}deg`};
      b.x=b.y=b.rot=0;
      b.el.animate([from,{translate:"0px 0px",rotate:`${b.base}deg`}],{duration:500,easing:"cubic-bezier(.3,1.4,.5,1)"});
      b.el.style.translate="";b.el.style.rotate="";
    });
    reset.classList.remove("is-on");addBtn.textContent="＋ ブロックをふやす";
    const r=art.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,12);
  });
  addEventListener("resize",()=>loose.forEach(b=>{const l=limits(b);b.x=clamp(b.x,l.minX,l.maxX);b.y=Math.min(b.y,l.maxY);apply(b)}));
  addEventListener("resize",()=>bricks.forEach(b=>{measureB(b);const l=limits(b);b.x=clamp(b.x,l.minX,l.maxX);b.y=clamp(b.y,l.minY,l.maxY);if(b.moved)apply(b)}));
}
function getLayer(){
  if(!layer){layer=document.createElement("div");layer.className="ix-layer";layer.setAttribute("aria-hidden","true");document.body.append(layer)}
  return layer;
}
function spawnLoose(c){
  const el=document.createElement("span");el.className="toy-brick";el.style.setProperty("--brick-color",`var(${c})`);
  el.style.width=el.style.height=looseSize+"px";
  getLayer().append(el);
  const b={el,spawned:true,loose:true,x:rnd(0,Math.max(1,innerWidth-looseSize)),y:-looseSize-rnd(0,300),vx:rnd(-200,200),vy:rnd(0,200),spin:rnd(-120,120),rot:0,base:rnd(-25,25),drag:false,touched:true,moved:true,L:0,T:0,W:looseSize,H:looseSize};
  el.style.rotate=b.base+"deg";apply(b);
  loose.push(b);physicsOn=true;
  if(loose.length>MAX_LOOSE){const o=loose.findIndex(x=>x.spawned&&!x.original);if(o>=0){loose[o].el.remove();loose.splice(o,1)}}
}
function breakFrame(){
  if(broken)return;broken=true;
  const rect=art.getBoundingClientRect();
  looseSize=bricks[0]?bricks[0].W:64;
  // shards of the frame
  const cols=palette();
  for(let i=0;i<14;i++){
    const sh=document.createElement("span");sh.className="ix-shard";
    const w=rnd(40,110);sh.style.width=w+"px";sh.style.height=w*rnd(.6,1.2)+"px";
    sh.style.left=(rect.left+rnd(0,rect.width-w))+"px";sh.style.top=(rect.top+rnd(0,rect.height*.8))+"px";
    sh.style.setProperty("--c",i%3?cols[2]:cols[1]);
    sh.style.clipPath=`polygon(${rnd(0,30)}% ${rnd(0,30)}%,${rnd(70,100)}% ${rnd(0,40)}%,${rnd(40,100)}% ${rnd(70,100)}%,${rnd(0,40)}% ${rnd(60,100)}%)`;
    document.body.append(sh);
    const dx=rnd(-500,500),dy=rnd(-300,100);
    sh.animate([
      {transform:"translate(0,0) rotate(0)",opacity:1},
      {transform:`translate(${dx*.6}px,${dy}px) rotate(${rnd(-200,200)}deg)`,opacity:1,offset:.35},
      {transform:`translate(${dx}px,${innerHeight}px) rotate(${rnd(-540,540)}deg)`,opacity:1}
    ],{duration:rnd(1100,1800),easing:"cubic-bezier(.3,.1,.7,1)",fill:"forwards"}).onfinish=()=>sh.remove();
  }
  art.classList.add("is-broken");
  burst(rect.left+rect.width/2,rect.top+rect.height/2,60,3);
  toast("パリーン！ 枠が壊れた！！");
  // migrate every brick out of the frame into the page-wide layer
  const L=getLayer();
  for(const b of bricks.splice(0)){
    const r=b.el.getBoundingClientRect();
    const cs=getComputedStyle(b.el);
    b.homeColor=cs.getPropertyValue("--brick-color");
    b.loose=true;b.original=!b.spawned;
    b.el.style.setProperty("--brick-color",b.homeColor);
    b.W=b.el.offsetWidth;b.H=b.el.offsetHeight;
    b.base=parseFloat(cs.rotate)||b.base;b.rot=0;
    b.el.style.translate="";b.el.style.rotate="";
    b.el.style.width=b.W+"px";b.el.style.height=b.H+"px";
    b.L=0;b.T=0;b.x=r.left+r.width/2-b.W/2;b.y=r.top+r.height/2-b.H/2;
    b.vx=rnd(-700,700);b.vy=rnd(-1100,-300);b.spin=rnd(-300,300);b.moved=true;b.drag=false;
    b.el.classList.remove("is-dragging");
    L.append(b.el);apply(b);loose.push(b);
  }
  physicsOn=true;
}
function restoreFrame(){
  broken=false;
  for(let i=loose.length-1;i>=0;i--){
    const b=loose[i];
    if(!b.original){b.el.remove();loose.splice(i,1);continue}
  }
  for(const b of loose.splice(0)){
    b.loose=false;b.el.style.cssText="";b.el.style.setProperty("--brick-color",b.homeColor);
    art.append(b.el);
    b.x=b.y=b.rot=b.vx=b.vy=b.spin=0;b.moved=false;b.base=parseFloat(getComputedStyle(b.el).rotate)||0;
    measureB(b);bricks.push(b);
  }
  art.classList.remove("is-broken");
  if(layer)layer.replaceChildren();
}
let cFrame=0;
function collide(list){
  if(list.length>120&&(++cFrame%3))return;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const A=list[i],B=list[j];
    if(!A.moved&&!B.moved)continue;
    const aw=A.W,ah=A.H,bw=B.W,bh=B.H;
    const ax=A.L+A.x,ay=A.T+A.y,bx=B.L+B.x,by=B.T+B.y;
    const ox=Math.min(ax+aw,bx+bw)-Math.max(ax,bx),oy=Math.min(ay+ah,by+bh)-Math.max(ay,by);
    if(ox<=0||oy<=0)continue;
    // a dragged brick is immovable, the other one gets pushed
    const wa=A.drag?0:(B.drag?1:.5),wb=B.drag?0:(A.drag?1:.5);
    if(ox<oy){
      const dir=ax<bx?-1:1;
      A.x+=dir*ox*wa;B.x-=dir*ox*wb;
      if(!A.drag)A.vx=dir*Math.abs(A.vx)*.4;
      if(!B.drag)B.vx=-dir*Math.abs(B.vx)*.4;
    }else{
      const dir=ay<by?-1:1; // A above B => dir -1
      A.y+=dir*oy*wa;B.y-=dir*oy*wb;
      if(dir<0){ // A on top of B
        if(!A.drag&&A.vy>0)A.vy=Math.abs(A.vy)>200?-A.vy*.3:0;
        if(!B.drag&&B.vy<0)B.vy=0;
        if(!A.drag)A.vx*=.9;
      }else{
        if(!B.drag&&B.vy>0)B.vy=Math.abs(B.vy)>200?-B.vy*.3:0;
        if(!A.drag&&A.vy<0)A.vy=0;
        if(!B.drag)B.vx*=.9;
      }
    }
    A.moved=B.moved=true;
  }
}
function stepBricks(dt){
  const s=dt/1000;let active=false;
  stepList(bricks,s)&&(active=true);
  stepList(loose,s)&&(active=true);
  physicsOn=active;
}
function stepList(list,s){
  let active=false;
  for(const b of list){
    if(b.drag){active=true;continue}
    if(!b.moved)continue;
    b.vy+=2400*s;b.x+=b.vx*s;b.y+=b.vy*s;b.rot+=b.spin*s;
  }
  collide(list);
  for(const b of list){
    if(b.drag){continue}
    if(!b.moved)continue;
    const l=limits(b);
    if(b.x<l.minX){b.x=l.minX;b.vx=-b.vx*.55;b.spin*=-.6}
    if(b.x>l.maxX){b.x=l.maxX;b.vx=-b.vx*.55;b.spin*=-.6}
    if(b.y<l.minY){b.y=l.minY;b.vy=-b.vy*.55}
    let onFloor=false;
    if(b.y>=l.maxY){
      b.y=l.maxY;onFloor=true;
      if(Math.abs(b.vy)>160)b.vy=-b.vy*.5;else b.vy=0;
    }
    const fr=Math.pow(.02,s);
    if(onFloor||Math.abs(b.vy)<30){b.vx*=fr;b.spin*=fr}
    if(Math.abs(b.vx)<8)b.vx=0;
    if(Math.abs(b.spin)<4)b.spin=0;
    // keep going while anything is still in motion; a falling brick is always in motion
    if(Math.abs(b.vx)>0||Math.abs(b.spin)>0||b.y<l.maxY-1&&!restsOnBrick(b,list)||Math.abs(b.vy)>12)active=true;
    apply(b);
  }
  return active;
}
function restsOnBrick(b,list){
  const w=b.W,h=b.H,x=b.L+b.x,y=b.T+b.y;
  return list.some(o=>o!==b&&Math.abs((o.T+o.y)-(y+h))<3&&Math.min(x+w,o.L+o.x+o.W)-Math.max(x,o.L+o.x)>4);
}

/* ---------- 3D tilt on cards (mouse only) ---------- */
if(fine){
  $$(".what-card,.process-step,.achievement-card,.contact-panel,.idea-capsule").forEach(el=>{
    el.addEventListener("pointermove",e=>{
      if(e.pointerType!=="mouse")return;
      const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transition="transform .12s ease-out";
      el.style.transform=`perspective(800px) rotateX(${(-y*6).toFixed(2)}deg) rotateY(${(x*8).toFixed(2)}deg) translateY(-3px)`;
    });
    el.addEventListener("pointerleave",()=>{el.style.transition="";el.style.transform=""});
  });
}

/* ---------- idea button: sparkle ---------- */
const ideaBtn=$("#idea-next");
if(ideaBtn)ideaBtn.addEventListener("click",()=>{const r=ideaBtn.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,14,1.3)});

/* ---------- easter eggs ---------- */
// 1) tap the logo 5 times -> LAB MODE (palette swap)
let taps=0,tapTimer=0;
$$(".wordmark").forEach(w=>w.addEventListener("click",e=>{
  taps++;clearTimeout(tapTimer);tapTimer=setTimeout(()=>taps=0,1800);
  if(taps>=5){
    taps=0;
    const on=root.classList.toggle("lab-mode");
    burst(e.clientX,e.clientY,40,2);
    toast(on?"LAB MODE ON — もう一度ロゴを5回タップでもどる":"LAB MODE OFF");
  }
}));
// 2) ↑↑↓↓←→←→BA -> brick rain
const konami=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
let kpos=0;
addEventListener("keydown",e=>{
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  kpos=k===konami[kpos]?kpos+1:(k===konami[0]?1:0);
  if(kpos===konami.length){kpos=0;rain()}
});
function rain(){
  toast("BRICK RAIN!");
  const cols=palette();
  for(let i=0;i<36;i++){
    const el=document.createElement("span");el.className="ix-bit ix-rain";
    const s=rnd(22,46);el.style.setProperty("--s",s+"px");el.style.setProperty("--c",cols[i%4]);
    document.body.append(el);
    const x=rnd(0,innerWidth-s),rot=rnd(-240,240);
    el.animate([
      {transform:`translate(${x}px,${-80}px) rotate(0)`},
      {transform:`translate(${x+rnd(-60,60)}px,${innerHeight+60}px) rotate(${rot}deg)`}
    ],{duration:rnd(1400,2600),delay:rnd(0,1200),easing:"cubic-bezier(.5,0,.9,.6)",fill:"both"}).onfinish=()=>el.remove();
  }
}
// footer hint (so people can find it)
const fb=$(".site-footer small");
if(fb){const h=document.createElement("span");h.className="ix-hint";h.textContent="ひみつ: ロゴを5回タップ。キーボードなら ` か / を押してみて。";fb.after(h)}

/* ---------- catch the idea stars ---------- */
const GOAL=10;
let stars=0;
try{stars=parseInt(localStorage.getItem("kurolab-stars"),10)||0}catch(e){}
let hud;
function showHud(){
  if(!hud){hud=document.createElement("div");hud.className="ix-hud";hud.setAttribute("role","status");document.body.append(hud)}
  hud.textContent=stars>=GOAL?`★ ${stars}  ひらめきマスター！`:`★ ${stars} / ${GOAL}  ひらめきスターを集めよう`;
  hud.classList.add("is-on");
}
function spawnStar(){
  if(document.hidden||document.querySelector(".ix-star")){return}
  const el=document.createElement("button");el.type="button";el.className="ix-star";el.setAttribute("aria-label","ひらめきスター（クリックで集める）");
  const size=rnd(44,60),fromLeft=Math.random()<.5,y0=rnd(innerHeight*.15,innerHeight*.75),y1=clamp(y0+rnd(-200,200),40,innerHeight-90);
  el.style.setProperty("--s",size+"px");
  document.body.append(el);
  const x0=fromLeft?-size-10:innerWidth+10,x1=fromLeft?innerWidth+10:-size-10;
  const anim=el.animate([
    {transform:`translate(${x0}px,${y0}px) rotate(0)`},
    {transform:`translate(${(x0+x1)/2}px,${(y0+y1)/2-60}px) rotate(180deg)`,offset:.5},
    {transform:`translate(${x1}px,${y1}px) rotate(360deg)`}
  ],{duration:rnd(6500,9000),easing:"linear"});
  anim.onfinish=()=>el.remove();
  el.addEventListener("click",e=>{
    e.stopPropagation();
    const r=el.getBoundingClientRect();
    anim.cancel();el.remove();
    stars++;try{localStorage.setItem("kurolab-stars",String(stars))}catch(err){}
    burst(r.left+r.width/2,r.top+r.height/2,16,1.4);showHud();
    if(stars===GOAL){root.classList.add("lab-mode");burst(innerWidth/2,innerHeight/2,50,3);toast("★10個達成！ LAB MODE が解放されたよ")}
    else toast(`★ ${stars}`);
  });
}
if(stars>0)showHud();
setTimeout(function loop(){spawnStar();setTimeout(loop,rnd(9000,16000))},rnd(5000,8000));

/* ---------- secret terminal ---------- */
// open: press ` or /  |  type "kuro" anywhere  |  tap the "01 / 07" line under the hero 3 times
let term,termOut,termIn,termHist=[],termPos=0;
const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
const TCMD={
  help:()=>["使えるコマンド:","  about    チームについて","  project  いま進めている研究・開発","  works    公開した成果","  news     活動記録","  member   メンバー","  process  研究・開発の流れ","  join     メンバー募集","  stars    集めた★の数","  date     いまの日時","  clear    画面を消す","  exit     閉じる","……ここに載っていないコマンドも、ある。"],
  about:()=>["KUROLABTEAM — PLAY THE LAB.",txt($("#about .intro"))||"好奇心から、未来をつくる。"],
  project:()=>{const o=$$("#project .achievement-card h3").map(h=>"・"+txt(h)+"（"+txt(h.parentElement.querySelector(".status"))+"）");return ["IN PROGRESS",...(o.length?o:["準備中です"])]},
  works:()=>{const o=$$("#works .achievement-card h3").map(h=>"・"+txt(h)+"  "+txt(h.parentElement.querySelector(".status")));return ["SELECTED OUTPUT",...(o.length?o:["準備中です"])]},
  news:()=>["FIELD NOTES",...$$("#journal .journal-list li").map(li=>"・"+$$("span",li).map(txt).join(" ")+" ["+txt($("b",li))+"]")],
  member:()=>{const m=window.teamMembers||[];return ["MEMBERS / "+m.length,...m.map(x=>"・"+x.name+" — "+x.role)]},
  process:()=>["HOW WE WORK",...$$("#project .process-step").map(li=>"  "+$$("span,strong",li).map(txt).join("  ")+" … "+txt($("p",li)))],
  join:()=>{setTimeout(()=>{location.href="./join.html"},700);return ["メンバー募集のページへ移動します…"]},
  stars:()=>["★ "+stars+" / "+GOAL+(stars>=GOAL?"  ひらめきマスター！":"  画面を横切る星をクリックで集めよう")],
  bricks:arg=>{
    if(!spawnBrick)return ["ERROR: hero.art is not defined"];
    const n=clamp(parseInt(arg,10)||24,1,120);
    if(!crashed){crashed=true;closeTerm();fakeCrash(n);return null}
    flood(n);
    const total=bricks.length+n;
    const oops=[
      ["Uncaught RangeError: Maximum brick stack size exceeded","    at Lab.bricks (hero:"+(100+Math.floor(rnd(0,800)))+")","…と見せかけて、まったく問題なし。"],
      ["WARNING: brick overflow detected (count="+total+")","  heap usage: "+Math.min(99,Math.floor(40+total/5))+"% … たぶん平気"],
      ["FATAL?: too many bricks in the lab","  [########..] segfault imminent","  …冗談。ただの演出だよ。"],
      ["Error 418: I'm a teapot, not a brick factory","  retrying… ok, 作っちゃった（上限なし）"]
    ];
    return oops[Math.floor(rnd(0,oops.length))];
  },
  lab:()=>{const on=root.classList.toggle("lab-mode");return ["LAB MODE "+(on?"ON":"OFF")]},
  rain:()=>{setTimeout(rain,200);return ["ブロックの雨を呼びます…"]},
  date:()=>[new Date().toLocaleString("ja-JP")],
  whoami:()=>["あなたは、好奇心のある訪問者。"],
  ls:()=>["about  project  works  news  member  process  join"],
  sudo:()=>["Permission denied. ……でも、その好奇心は大歓迎。"],
  konami:()=>["↑ ↑ ↓ ↓ ← → ← → B A"],
  secret:()=>["ロゴを5回タップ。ひらめきスターを10個。いろいろ試してみて。"],
  hello:()=>["こんにちは！ KUROLABTEAMへようこそ。"],
  clear:()=>null,
  exit:()=>{closeTerm();return null}
};
function termPrint(lines,cls){
  for(const l of lines){const d=document.createElement("div");d.textContent=l;if(cls)d.className=cls;termOut.append(d)}
  termOut.scrollTop=termOut.scrollHeight;
}
function openTerm(){
  if(!term){
    term=document.createElement("div");term.className="ix-term";term.setAttribute("role","dialog");term.setAttribute("aria-label","ひみつのターミナル");
    term.innerHTML='<div class="ix-term-bar"><span>kurolab@lab:~$</span><button type="button" aria-label="閉じる">×</button></div><div class="ix-term-out" aria-live="polite"></div><label class="ix-term-line"><span>&gt;</span><input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="コマンド"></label>';
    document.body.append(term);
    termOut=$(".ix-term-out",term);termIn=$("input",term);
    $("button",term).addEventListener("click",closeTerm);
    term.addEventListener("click",e=>{if(!e.target.closest("button"))termIn.focus()});
    termIn.addEventListener("keydown",e=>{
      e.stopPropagation();
      if(e.key==="Escape"){closeTerm();return}
      if(e.key==="ArrowUp"){if(termHist.length){termPos=Math.max(0,termPos-1);termIn.value=termHist[termPos]||""}e.preventDefault();return}
      if(e.key==="ArrowDown"){termPos=Math.min(termHist.length,termPos+1);termIn.value=termHist[termPos]||"";e.preventDefault();return}
      if(e.key!=="Enter")return;
      const raw=termIn.value.trim();termIn.value="";if(!raw)return;
      termHist.push(raw);termPos=termHist.length;
      termPrint(["> "+raw],"ix-term-cmd");
      const name=raw.toLowerCase().split(/\s+/)[0];
      if(name==="clear"){termOut.textContent="";return}
      const f=Object.prototype.hasOwnProperty.call(TCMD,name)?TCMD[name]:null;
      if(!f)termPrint(["command not found: "+name+"  （help で一覧）"],"ix-term-err");
      else{const r=f(raw.split(/\s+/)[1]);if(r)termPrint(r,name==="bricks"?"ix-term-err":"")}
    });
    termPrint(["KUROLAB TERMINAL v1.0","ひみつの端末へようこそ。help と打ってみて。"]);
  }
  term.classList.add("is-on");setTimeout(()=>termIn.focus(),30);
}
function closeTerm(){if(term){term.classList.remove("is-on");termIn.blur()}}
let crashed=false;
function flood(n){for(let i=0;i<n;i++)setTimeout(()=>spawnBrick(true),i*60)}
function fakeCrash(n){
  const main=$("main")||document.body;
  main.classList.add("ix-glitch");
  setTimeout(()=>{
    const o=document.createElement("div");o.className="ix-crash";o.setAttribute("role","alert");
    o.innerHTML='<div class="ix-crash-card"><p class="ix-crash-h">[kurolab] Internal server error: Too many bricks</p><p class="ix-crash-p">Plugin: kurolab:brick-factory<br>File: /src/hero/bricks.js:42:7</p><pre>40 |   for (let i = 0; i < n; i++) {\n41 |     lab.add(new Brick());\n42 |     lab.add(new Brick()); // ← oops, never stops\n   |     ^\n43 |   }\n\nRangeError: Maximum brick stack size exceeded\n    at Lab.add (bricks.js:42:7)\n    at Lab.run (lab.js:108:3)\n    at Curiosity.start (idea.js:7:1)</pre><p class="ix-crash-f">Click outside the error overlay or fix the code to dismiss.</p></div>';
    document.body.append(o);
    setTimeout(()=>{
      o.classList.add("is-flicker");
      setTimeout(()=>{
        o.remove();main.classList.remove("ix-glitch");
        toast("……なんてね。ビックリした？");
        flood(n);setTimeout(rain,300);
      },900);
    },2600);
  },650);
}
let typed="";
addEventListener("keydown",e=>{
  if(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]"))return;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==="`"||e.key==="/"){e.preventDefault();term&&term.classList.contains("is-on")?closeTerm():openTerm();return}
  if(e.key==="Escape"){closeTerm();return}
  if(e.key.length===1){typed=(typed+e.key.toLowerCase()).slice(-4);if(typed==="kuro"){typed="";openTerm()}}
});
const foot=$(".hero-foot");
if(foot){let n=0,t=0;foot.addEventListener("click",()=>{n++;clearTimeout(t);t=setTimeout(()=>n=0,1500);if(n>=3){n=0;openTerm()}})}

/* ---------- main loop ---------- */
let last=performance.now(),running=true;
document.addEventListener("visibilitychange",()=>{running=!document.hidden;last=performance.now();if(running)requestAnimationFrame(frame)});
function frame(now){
  if(!running)return;
  const dt=Math.min(50,now-last);last=now;
  const y=scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  bar.style.setProperty("--p",(y/max).toFixed(4));
  if(glow&&mouse.has){
    mouse.gx+=(mouse.x-mouse.gx)*.14;mouse.gy+=(mouse.y-mouse.gy)*.14;
    glow.style.transform=`translate(${mouse.gx.toFixed(1)}px,${mouse.gy.toFixed(1)}px)`;
  }
  if(heroVisible)drawParticles(dt);
  if(band&&bandVisible&&bandPeriod)band.style.transform=`translate3d(${(-((y*.45+now*.02)%bandPeriod)).toFixed(1)}px,0,0)`;
  if(track){
    const r=track.getBoundingClientRect(),p=clamp((innerHeight*.85-r.top)/(r.height+innerHeight*.1),0,1);
    trackFill.style.setProperty("--p",p.toFixed(3));
    steps.forEach((s,i)=>s.classList.toggle("is-lit",p>=(i+.4)/steps.length));
  }
  if(physicsOn)stepBricks(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
