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

/* ---------- bricks: real physics (Matter.js, self-hosted ./matter.min.js) ---------- */
const MAX_FRAME=120,BREAK_AT=44,MAX_LOOSE=160,MAX_BRICKS=14;
let spawnBrick=null,reset,addBtn,physicsOn=false,broken=false,layer=null,looseSize=64;
let M=null,engine=null,walls=[],matterPromise=null;
const all=[];                       // every brick object, frame or page-wide
const deg=r=>r*180/Math.PI,rad=d=>d*Math.PI/180;
function loadMatter(){
  if(M)return Promise.resolve(M);
  if(!matterPromise)matterPromise=new Promise((res,rej)=>{
    const sc=document.createElement("script");sc.src="./matter.min.js";
    sc.onload=()=>{M=window.Matter;initEngine();res(M)};sc.onerror=()=>rej(new Error("matter"));
    document.head.append(sc);
  });
  return matterPromise;
}
const measure=b=>{b.L=b.el.offsetLeft;b.T=b.el.offsetTop;b.W=b.el.offsetWidth;b.H=b.el.offsetHeight;return b};
const mk=(el,spawned)=>measure({el,spawned,original:!spawned,body:null,cons:null,drag:false,touched:false,L:0,T:0,W:0,H:0,base:parseFloat(getComputedStyle(el).rotate)||0,px:NaN,py:NaN,pa:NaN,rsY:NaN,rsV:NaN,home:null,scrollY:0,scrollV:0});
function worldSize(){return broken?{w:innerWidth,h:innerHeight}:{w:art.clientWidth,h:art.clientHeight}}
function buildWalls(){
  if(!engine)return;
  M.Composite.remove(engine.world,walls);
  const {w,h}=worldSize(),T=400,H=8000,o={isStatic:true,friction:.7,restitution:.2};
  walls=[M.Bodies.rectangle(w/2,h+T/2,w+2*T,T,o),M.Bodies.rectangle(-T/2,h-H/2,T,H,o),M.Bodies.rectangle(w+T/2,h-H/2,T,H,o)];
  M.Composite.add(engine.world,walls);
}
function makeBody(b,cx,cy,angle){
  b.body=M.Bodies.rectangle(cx,cy,b.W-4,b.H-4,{restitution:.32,friction:.55,frictionStatic:.9,frictionAir:.012,density:.002,sleepThreshold:90,chamfer:{radius:6}});
  M.Body.setAngle(b.body,angle);
  M.Composite.add(engine.world,b.body);
  return b.body;
}
function homePos(b){return {x:b.L+b.W/2,y:b.T+b.H/2}}
function initEngine(){
  engine=M.Engine.create({enableSleeping:true});engine.gravity.y=1.15;
  buildWalls();
  for(const b of all){const c=homePos(b);makeBody(b,c.x,c.y,rad(b.base));b.home=c}
  physicsOn=all.some(b=>Math.abs(b.scrollY)>.08||Math.abs(b.scrollV)>.08);
}
function render(){
  for(const b of all){
    const bd=b.body;if(!bd)continue;
    const x=bd.position.x,y=bd.position.y,a=bd.angle;
    if(x===b.px&&y===b.py&&a===b.pa&&b.scrollY===b.rsY&&b.scrollV===b.rsV)continue;
    b.px=x;b.py=y;b.pa=a;b.rsY=b.scrollY;b.rsV=b.scrollV;
    b.el.style.translate=`${(x-b.W/2-b.L).toFixed(1)}px ${(y-b.H/2-b.T+b.scrollY).toFixed(1)}px`;
    b.el.style.rotate=`${(deg(a)+clamp(b.scrollV*.035,-5,5)).toFixed(1)}deg`;
  }
}
function stepBricks(dt){
  if(!engine){physicsOn=false;return}
  M.Engine.update(engine,Math.min(dt,33));
  const frameScale=dt/16.67;
  for(const b of all){
    if(b.drag)continue;
    b.scrollY+=b.scrollV*frameScale;
    b.scrollV-=b.scrollY*.075*frameScale;
    b.scrollV*=Math.pow(.82,frameScale);
    if(Math.abs(b.scrollY)<.08&&Math.abs(b.scrollV)<.08)b.scrollY=b.scrollV=0;
  }
  render();
  physicsOn=all.some(b=>b.drag||(b.body&&!b.body.isSleeping)||Math.abs(b.scrollY)>.08||Math.abs(b.scrollV)>.08);
}
const wake=()=>{physicsOn=true;if(engine)for(const b of all)if(b.body)M.Sleeping.set(b.body,false)};
let previousScrollY=scrollY;
addEventListener("scroll",()=>{
  if(broken)return;
  const current=scrollY,delta=clamp(current-previousScrollY,-140,140);
  previousScrollY=current;
  if(!delta)return;
  for(const b of all)if(!b.drag)b.scrollV+=delta*.55;
  physicsOn=true;
},{passive:true});
function toWorld(e){
  if(broken)return {x:e.clientX,y:e.clientY};
  const r=art.getBoundingClientRect();return {x:e.clientX-r.left-art.clientLeft,y:e.clientY-r.top-art.clientTop};
}
function played(){art.classList.add("is-played");reset.classList.add("is-on")}
function bindBrick(b){
  let id=null;
  b.el.addEventListener("pointerdown",e=>{
    if(!M||!b.body){loadMatter();return}
    e.preventDefault();id=e.pointerId;b.el.setPointerCapture(id);
    const p=toWorld(e),bd=b.body;
    M.Sleeping.set(bd,false);
    b.cons=M.Constraint.create({pointA:p,bodyB:bd,pointB:{x:p.x-bd.position.x,y:p.y-bd.position.y},stiffness:.22,damping:.1,length:0,render:{visible:false}});
    M.Composite.add(engine.world,b.cons);
    b.drag=true;b.el.classList.add("is-dragging");physicsOn=true;
  });
  b.el.addEventListener("pointermove",e=>{if(b.drag&&e.pointerId===id)b.cons.pointA=toWorld(e)});
  const end=e=>{
    if(!b.drag||e.pointerId!==id)return;
    b.drag=false;b.el.classList.remove("is-dragging");
    if(b.cons){M.Composite.remove(engine.world,b.cons);b.cons=null}
    physicsOn=true;
    if(!broken){
      played();
      if(!b.touched){
        b.touched=true;
        if(!all.some(x=>x.spawned)&&all.every(x=>x.touched)){
          const r=art.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,36,1.8);toast("NICE PLAY! ブロックを全部さわったね");
        }
      }
    }
  };
  b.el.addEventListener("pointerup",end);b.el.addEventListener("pointercancel",end);b.el.addEventListener("lostpointercapture",end);
}
function removeBrick(b){
  if(b.cons&&engine)M.Composite.remove(engine.world,b.cons);
  if(b.body&&engine)M.Composite.remove(engine.world,b.body);
  b.el.remove();const i=all.indexOf(b);if(i>=0)all.splice(i,1);
}
function getLayer(){
  if(!layer){layer=document.createElement("div");layer.className="ix-layer";layer.setAttribute("aria-hidden","true");document.body.append(layer)}
  return layer;
}
function spawnLoose(c){
  const el=document.createElement("span");el.className="toy-brick";el.style.setProperty("--brick-color",`var(${c})`);
  el.style.width=el.style.height=looseSize+"px";
  getLayer().append(el);
  const b=mk(el,true);b.L=b.T=0;b.W=b.H=looseSize;b.base=0;
  makeBody(b,rnd(looseSize,Math.max(looseSize+1,innerWidth-looseSize)),-looseSize-rnd(0,300),rnd(-.6,.6));
  M.Body.setVelocity(b.body,{x:rnd(-4,4),y:rnd(0,3)});M.Body.setAngularVelocity(b.body,rnd(-.08,.08));
  all.push(b);bindBrick(b);physicsOn=true;
  const loose=all.filter(x=>x.spawned);
  if(loose.length>MAX_LOOSE){const o=loose.find(x=>!x.drag);if(o)removeBrick(o)}
}
function breakFrame(){
  if(broken)return;
  const rect=art.getBoundingClientRect(),ox=rect.left+art.clientLeft,oy=rect.top+art.clientTop;
  looseSize=all[0]?all[0].W:64;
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
      {transform:"translate(0,0) rotate(0)"},
      {transform:`translate(${dx*.6}px,${dy}px) rotate(${rnd(-200,200)}deg)`,offset:.35},
      {transform:`translate(${dx}px,${innerHeight}px) rotate(${rnd(-540,540)}deg)`}
    ],{duration:rnd(1100,1800),easing:"cubic-bezier(.3,.1,.7,1)",fill:"forwards"}).onfinish=()=>sh.remove();
  }
  art.classList.add("is-broken");
  burst(rect.left+rect.width/2,rect.top+rect.height/2,60,3);
  toast("パリーン！ 枠が壊れた！！");
  broken=true;
  const L=getLayer();
  for(const b of all){
    b.scrollY=b.scrollV=0;
    const cs=getComputedStyle(b.el);
    b.homeColor=cs.getPropertyValue("--brick-color");
    b.el.style.setProperty("--brick-color",b.homeColor);
    b.el.style.width=b.W+"px";b.el.style.height=b.H+"px";
    b.el.style.translate="";b.el.style.rotate="";
    b.L=b.T=0;
    L.append(b.el);
    M.Body.setPosition(b.body,{x:b.body.position.x+ox,y:b.body.position.y+oy});
    M.Body.setVelocity(b.body,{x:rnd(-14,14),y:rnd(-22,-6)});
    M.Body.setAngularVelocity(b.body,rnd(-.25,.25));
    b.px=NaN;
  }
  buildWalls();wake();render();
}
function restoreFrame(){
  broken=false;
  for(const b of all.filter(x=>x.spawned))removeBrick(b);
  for(const b of all){
    b.scrollY=b.scrollV=0;
    b.el.style.cssText="";b.el.style.setProperty("--brick-color",b.homeColor);
    art.append(b.el);
    measure(b);b.px=NaN;
    const c=homePos(b);b.home=c;
    M.Body.setPosition(b.body,c);M.Body.setAngle(b.body,rad(b.base));
    M.Body.setVelocity(b.body,{x:0,y:0});M.Body.setAngularVelocity(b.body,0);
  }
  art.classList.remove("is-broken");
  if(layer)layer.replaceChildren();
  buildWalls();wake();render();
}
if(art){
  $$(".toy-brick",art).forEach(el=>{const b=mk(el,false);all.push(b);bindBrick(b)});
  reset=document.createElement("button");reset.type="button";reset.className="ix-reset";reset.textContent="↺ ブロックをもどす";
  addBtn=document.createElement("button");addBtn.type="button";addBtn.className="ix-add";addBtn.textContent="＋ ブロックをふやす";
  hero.append(addBtn,reset);
  // load the physics engine shortly after the page settles
  const warm=()=>loadMatter().catch(()=>{});
  if("requestIdleCallback" in window)addEventListener("load",()=>requestIdleCallback(warm,{timeout:3000}));else addEventListener("load",()=>setTimeout(warm,1500));
  spawnBrick=quiet=>{
    if(!M){loadMatter().then(()=>spawnBrick(quiet)).catch(()=>{});return}
    const cols=["--a","--pink","--mint","--blue"],c=cols[Math.floor(rnd(0,4))];
    if(broken){spawnLoose(c);return}
    const el=document.createElement("span");
    el.className="toy-brick";el.style.setProperty("--brick-color",`var(${c})`);
    el.style.left=rnd(8,75).toFixed(1)+"%";el.style.top="2%";el.style.rotate=rnd(-25,25).toFixed(0)+"deg";
    art.append(el);
    const b=mk(el,true);
    const cx=b.L+b.W/2,cy=b.T+b.H/2;
    makeBody(b,cx,cy,rad(b.base));b.home=null;
    M.Body.setVelocity(b.body,{x:rnd(-4,4),y:0});M.Body.setAngularVelocity(b.body,rnd(-.06,.06));
    all.push(b);bindBrick(b);played();physicsOn=true;
    const sp=all.filter(x=>x.spawned);
    if(sp.length>MAX_FRAME){const o=sp.find(x=>!x.drag);if(o)removeBrick(o)}
    if(!quiet){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,6)}
    if(all.length>BREAK_AT)breakFrame();
  };
  addBtn.addEventListener("click",e=>{
    e.stopPropagation();
    if(all.length>=MAX_BRICKS){toast("もう置けないよ！ もどすで片づけよう");return}
    spawnBrick();
    addBtn.textContent=all.length>=MAX_BRICKS?"ブロックいっぱい！":"＋ ブロックをふやす";
  });
  reset.addEventListener("click",e=>{
    e.stopPropagation();
    if(!M)return;
    if(broken)restoreFrame();
    else{
      for(const b of all.filter(x=>x.spawned))removeBrick(b);
      for(const b of all){
        b.scrollY=b.scrollV=0;
        measure(b);const c=homePos(b);
        M.Body.setPosition(b.body,c);M.Body.setAngle(b.body,rad(b.base));
        M.Body.setVelocity(b.body,{x:0,y:0});M.Body.setAngularVelocity(b.body,0);
      }
      wake();render();
    }
    reset.classList.remove("is-on");addBtn.textContent="＋ ブロックをふやす";
    const r=art.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,12);
  });
  addEventListener("resize",()=>{
    if(!engine)return;
    if(!broken)for(const b of all)measure(b);
    buildWalls();wake();
  });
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
let term,termOut,termIn,termEd,termHist=[],termPos=0;
const txt=el=>el?el.textContent.replace(/\s+/g," ").trim():"";
const sectionIds=["home","about","what-we-do","project","works","journal","contact"];
const termVars={};
function splitTermCommands(text){
  const parts=[];let current="",quote="";
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quote){current+=ch;if(ch===quote&&(i===0||text[i-1]!== "\\"))quote=""}
    else if(ch==="'"||ch==="\""){quote=ch;current+=ch}
    else if(ch===";"){parts.push(current.trim());current=""}
    else current+=ch;
  }
  if(current.trim())parts.push(current.trim());
  return parts;
}
function interpolateTermText(text){
  return text.replace(/\$\{([A-Za-z_]\w*)\}|\$([A-Za-z_]\w*)/g,(match,name1,name2)=>{
    const name=name1||name2;
    return Object.prototype.hasOwnProperty.call(termVars,name)?String(termVars[name]):match;
  });
}
const TFN={
  rand:(a,b)=>{if(b===undefined){b=a;a=1}a=Math.ceil(a);b=Math.floor(b);return Math.floor(Math.random()*(b-a+1))+a},
  random:()=>Math.random(),round:Math.round,floor:Math.floor,ceil:Math.ceil,abs:Math.abs,sqrt:Math.sqrt,
  min:Math.min,max:Math.max,pow:Math.pow,int:n=>parseInt(n,10),str:v=>String(v),
  len:v=>String(v).length,upper:v=>String(v).toUpperCase(),lower:v=>String(v).toLowerCase()
};
function evaluateTermExpression(source){
  source=interpolateTermText(source.trim());
  let i=0;
  const skip=()=>{while(/\s/.test(source[i]||""))i++};
  const error=()=>{throw new Error("式を解釈できません: "+source)};
  const number=()=>{const rest=source.slice(i);const m=rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)error();i+=m[0].length;return Number(m[0])};
  const string=()=>{const quote=source[i++];let value="";while(i<source.length&&source[i]!==quote){if(source[i]==="\\"&&i+1<source.length){i++;const escapes={n:"\n",r:"\r",t:"\t","\\":"\\","\"":"\"","'":"'"};value+=escapes[source[i]]??source[i]}else value+=source[i];i++}if(source[i++]!==quote)error();return value};
  const identifier=()=>{const rest=source.slice(i);const m=rest.match(/^[A-Za-z_]\w*/);if(!m)error();i+=m[0].length;return m[0]};
  function primary(){
    skip();if(i>=source.length)error();
    if(source[i]==="("){i++;const v=or();skip();if(source[i]!==")")error();i++;return v}
    if(source[i]==="'"||source[i]==="\"")return string();
    if(/\d|\./.test(source[i]))return number();
    const name=identifier();
    if(name==="true")return true;if(name==="false")return false;
    if(source[i]==="("){
      if(!Object.prototype.hasOwnProperty.call(TFN,name))throw new Error("未定義の関数: "+name);
      i++;const args=[];skip();
      if(source[i]===")")i++;
      else{while(true){args.push(or());skip();if(source[i]===","){i++;continue}if(source[i]===")"){i++;break}error()}}
      return TFN[name](...args);
    }
    if(!Object.prototype.hasOwnProperty.call(termVars,name))throw new Error("未定義の変数: "+name);
    return termVars[name];
  }
  function unary(){
    skip();
    if(source[i]==="!"){i++;return !Boolean(unary())}
    if(source[i]==="+"){i++;return +unary()}
    if(source[i]==="-"){i++;return -unary()}
    return primary();
  }
  function power(){const left=unary();skip();if(source[i]==="*"&&source[i+1]==="*"){i+=2;return Math.pow(left,power())}return left}
  function multiply(){
    let v=power();
    while(true){skip();if(source[i]==="*"&&source[i+1]!== "*"){i++;v*=power()}else if(source[i]==="/"){i++;const r=power();v=r===0?NaN:v/r}else if(source[i]==="%"){i++;const r=power();v=r===0?NaN:v%r}else break}
    return v;
  }
  function add(){
    let v=multiply();
    while(true){skip();if(source[i]==="+"){i++;v= v+multiply()}else if(source[i]==="-"){i++;v=v-multiply()}else break}
    return v;
  }
  function compare(){
    let v=add();
    while(true){skip();let op="";if(source.slice(i,i+2)==="==="||source.slice(i,i+2)==="=="){op=source.slice(i,i+2);i+=2}else if(source.slice(i,i+2)==="!="||source.slice(i,i+2)==="<="||source.slice(i,i+2)===">="){op=source.slice(i,i+2);i+=2}else if(source[i]==="<"||source[i]===">"){op=source[i++]}else break;
      const r=add();if(op==="=="||op==="===")v=v===r;else if(op==="!=")v=v!==r;else if(op==="<")v=v<r;else if(op===">")v=v>r;else if(op==="<=")v=v<=r;else if(op===">=")v=v>=r;
    }
    return v;
  }
  function and(){let v=compare();while(true){skip();if(source.slice(i,i+2)==="&&"){i+=2;v=Boolean(v)&&Boolean(compare())}else break}return v}
  function or(){let v=and();while(true){skip();if(source.slice(i,i+2)==="||"){i+=2;v=Boolean(v)||Boolean(and())}else break}return v}
  const result=or();skip();if(i!==source.length)error();return result;
}
function goToSection(id){
  const target=document.getElementById(id);
  if(!target)return false;
  target.scrollIntoView({behavior:"smooth",block:"start"});
  return true;
}
const TCMD={
  help:arg=>{
    const topic=(arg||"").trim().toLowerCase();
    const topics={
      calc:["calc - 計算をする","使い方: calc <式>","例: calc 10 + 5 * 2","例: calc (10 + 5) * 2","使える演算: + - * / % ** ( ) ! < <= > >= == != && ||","変数も式に使えます。例: let x = 10; calc x * 3"],
      let:["let - 変数を作る","使い方: let <変数> = <式>","例: let x = 10","例: let name = \"KURO\"","変数名は英字か _ で始めます。後から set で値を変更できます。"],
      set:["set - 変数の値を変更する","使い方: set <変数> = <式>","例: set x = x + 1","例: set name = \"LAB\""],
      print:["print - 値や変数を表示する","使い方: print <値>","例: print $x","例: print ${x} 点"],
      echo:["echo - 入力した文字を表示する","使い方: echo <文字>","例: echo こんにちは","例: echo xは$xです"],
      vars:["vars - 作成した変数の一覧を表示する","使い方: vars"],
      unset:["unset - 変数を削除する","使い方: unset <変数>","例: unset x"],
      repeat:["repeat - コマンドを繰り返す","使い方: repeat <回数> <コマンド>","例: repeat 3 echo 研究しよう","例: repeat 5 calc 2 ** $i","繰り返しでは i に 1, 2, 3… が入ります。上限は100回です。"],
      if:["if - 条件が真ならコマンドを実行する","使い方: if <式> then <コマンド>","例: if 2 > 1 then echo 正しい","例: let x = 5; if x >= 5 then sparkle"],
      edit:["edit - 複数行のプログラムを書くエディタを開く","Enter で改行すると、if / repeat / while / for / def のあとは自動で字下げして、end も入れてくれます。","実行は「▶ 実行」ボタンか Ctrl（⌘）+ Enter。","「サンプル」ボタンで例が入ります。","1行で if x >= 5 などと打って Enter を押しても、自動でエディタが開きます。"],
      block:["ブロックの書き方（複数行）","  if x >= 5","    echo 合格","  else if x >= 3","    echo おしい","  else","    echo もう少し","  end","  repeat 3 times","    echo $i回目","  end","  while n < 5","    set n = n + 1","  end","  for k in 1..5","    echo $k","  end","  for name in \"A\", \"B\", \"C\"","    echo $name","  end","終わりには必ず end を書きます。# から始まる行はメモ（コメント）です。"],
      while:["while - 条件が真の間、繰り返す","  while n < 5","    set n = n + 1","  end","終わらない場合は自動で止まります（最大1000回）。break で途中で抜けられます。"],
      for:["for - 範囲やリストで繰り返す","  for k in 1..5","    echo $k","  end","  for c in \"赤\", \"青\"","    echo $c","  end"],
      def:["def - 自分のコマンド（関数）を作る","  def hello name","    echo こんにちは、$nameさん","  end","  hello KURO","return 値 で結果を result に入れて戻れます。","式の中では rand(1,6) round() floor() abs() max() min() len() なども使えます。"],
      else:["else - if の「そうでなければ」","  if x > 5","    echo 大きい","  else","    echo 小さい","  end"],
      break:["break - 繰り返しの途中で抜ける","  repeat 10 times","    if i == 3","      break","    end","    echo $i","  end"],
      run:["run - セミコロン区切りで複数のコマンドを実行する","使い方: run <コマンド1>; <コマンド2>","例: run let x = 5; calc x * 2; print $x","複数の行をまとめてプログラムとして動かせます。"],
      guide:["プログラミング入門 - かんたんな作り方","  1. let で変数を作る","     let x = 5","  2. calc で計算する","     calc x * 2 + 1","  3. print または echo で結果を表示する","     print $x","  4. repeat で繰り返す","     repeat 3 echo ひらめき","  5. if で条件分岐する","     if x >= 5 then echo 合格","  例: run let x = 2; repeat 5 calc x ** $i","  詳しく見る: help calc / help let / help repeat / help if"],
      about:["about - チームの概要を表示する"],project:["project - 進行中のプロジェクトを表示する"],works:["works - 公開中の作品を表示する"],news:["news - 活動記録を表示する"],member:["member - メンバー一覧を表示する"],process:["process - 開発の流れを表示する"],join:["join - メンバー募集ページへ移動する"],stars:["stars - 集めた星の数を表示する"],date:["date - 現在の日時を表示する"],whoami:["whoami - 訪問者の名前を表示する"],secret:["secret - 隠しヒントを表示する"],konami:["konami - 隠しコマンドヒントを表示する"],home:["home - ページ上部へ移動する"],scroll:["scroll - 指定セクションへ移動する","使い方: scroll <セクション>","セクション: "+sectionIds.join(" / ")],random:["random - ランダムなセクションへ移動する"],count:["count - ブロック数と星の数を表示する"],spawn:["spawn - ブロックを追加する","使い方: spawn <1-8>"],restore:["restore - ブロックの状態を元に戻す"],bricks:["bricks - 大量のブロック演出を表示する"],rain:["rain - ブロックの雨を表示する"],theme:["theme - LABモードを切り替える"],lab:["lab - LABモードを切り替える"],spin:["spin - ロゴの周りを回転させる"],shake:["shake - 画面を短く揺らす"],sparkle:["sparkle - 色付きのパーティクルを表示する"],fortune:["fortune - ランダムな占いを表示する"],ping:["ping - 通信テスト風の結果を表示する"],ls:["ls - 主なコマンド一覧を表示する"],version:["version - ターミナルのバージョンを表示する"],sudo:["sudo - 権限に関するジョークを表示する"],crash:["crash - エラー演出を表示する"],clear:["clear - ターミナル画面を消去する"],exit:["exit - ターミナルを閉じる"]
    };
    if(topic&&topics[topic])return topics[topic];
    if(topic)return ["コマンド「"+topic+"」の説明はありません。","使い方: help","詳しい例: help guide"];
    return [
      "KUROLAB TERMINAL v1.2 - コマンド一覧",
      "  サイト案内: about / project / works / news / member / process / join",
      "  移動: home / scroll <section> / random",
      "  情報: stars / date / whoami / count / ls / version",
      "  演出: spawn / restore / bricks / rain / theme / lab / spin / shake / sparkle / fortune",
      "  プログラミング: let / set / calc / print / echo / vars / unset / repeat / if / run / edit",
      "  操作: help / clear / exit",
      "",
      "詳しい使い方:",
      "  help calc - 計算",
      "  help let - 変数",
      "  help repeat - 繰り返し",
      "  help if - 条件分岐",
      "  help run - 複数コマンド",
      "  help guide - プログラミング入門",
      "  help edit - 複数行エディタ（自動で字下げ）",
      "  help block - if / repeat / while / for の書き方",
      "  help def - 自分のコマンドを作る",
      "",
      "セクション: "+sectionIds.join(", ")
    ];
  },
  about:()=>["KUROLABTEAM — PLAY THE LAB.",txt($("#about .intro"))||"好奇心から、未来をつくる。"],
  project:()=>{const o=$$("#project .achievement-card h3").map(h=>"・"+txt(h)+"（"+txt(h.parentElement.querySelector(".status"))+"）");return ["IN PROGRESS",...(o.length?o:["準備中です"])]},
  works:()=>{const o=$$("#works .achievement-card h3").map(h=>"・"+txt(h)+"  "+txt(h.parentElement.querySelector(".status")));return ["SELECTED OUTPUT",...(o.length?o:["準備中です"])]},
  news:()=>["FIELD NOTES",...$$("#journal .journal-list li").map(li=>"・"+$$("span",li).map(txt).join(" ")+" ["+txt($("b",li))+"]")],
  member:()=>{const m=window.teamMembers||[];return ["MEMBERS / "+m.length,...m.map(x=>"・"+x.name+" — "+x.role)]},
  process:()=>["HOW WE WORK",...$$("#project .process-step").map(li=>"  "+$$("span,strong",li).map(txt).join("  ")+" … "+txt($("p",li)))],
  join:()=>{setTimeout(()=>{location.href="./join.html"},700);return ["メンバー募集のページへ移動します…"]},
  stars:()=>["★ "+stars+" / "+GOAL+(stars>=GOAL?"  ひらめきマスター！":"  画面を横切る星をクリックで集めよう")],
  home:()=>{goToSection("home");return ["ホームへ移動します…"]},
  scroll:arg=>{const id=sectionIds.includes(arg)?arg:null;return id&&goToSection(id)?[id+" へ移動します…"]:["移動先: "+sectionIds.join(" / ")]},
  random:()=>{const id=sectionIds[Math.floor(rnd(0,sectionIds.length))];goToSection(id);return ["ランダム移動: "+id]},
  count:()=>["BRICKS / "+all.length,"★ / "+stars+" of "+GOAL],
  spawn:arg=>{
    if(!spawnBrick)return ["ERROR: hero.art is not defined"];
    const wanted=clamp(parseInt(arg,10)||1,1,8);
    const available=broken?MAX_LOOSE-all.filter(b=>b.spawned).length:MAX_BRICKS-all.length;
    const n=Math.max(0,Math.min(wanted,available));
    if(!n)return ["ブロックはこれ以上追加できません。reset で片づけてね。"];
    for(let i=0;i<n;i++)setTimeout(()=>spawnBrick(),i*120);
    return ["ブロックを "+n+" 個追加します…"];
  },
  restore:()=>{if(!reset)return ["ERROR: hero.art is not defined"];reset.click();return ["ブロックをもどしました。"]},
  theme:()=>{const on=root.classList.toggle("lab-mode");return ["LAB MODE "+(on?"ON":"OFF")]},
  spin:()=>{const orbit=$(".art-orbit");if(orbit)orbit.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:900,easing:"ease-in-out"});return ["研究室を回転中…"]},
  shake:()=>{const main=$("main")||document.body;main.classList.add("ix-glitch");setTimeout(()=>main.classList.remove("ix-glitch"),700);return ["SHAKE!"]},
  sparkle:()=>{burst(innerWidth/2,innerHeight/2,24,1.8);return ["ひらめきを散らしました ★"]},
  fortune:()=>[["今日は小さな実験が大きな発見につながる。","迷ったら、まず試作品をつくろう。","休憩も研究のうち。深呼吸していこう。","そのアイデア、ブロックひとつ分だけ形にしてみよう。"][Math.floor(rnd(0,4))]],
  echo:arg=>[interpolateTermText(arg)||"（入力がありません）"],
  print:arg=>{const text=interpolateTermText(arg);try{return [text||"（入力がありません）"]}catch(err){return [String(err)]}},
  calc:arg=>{
    if(!arg)return ["使い方: calc <式>  （例: calc 10 + 5 * 2）"];
    try{return [String(evaluateTermExpression(arg))]}catch(err){return [err.message]}
  },
  let:arg=>{
    const match=arg.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if(!match)return ["使い方: let <変数> = <式>  （例: let x = 10）"];
    try{termVars[match[1]]=evaluateTermExpression(match[2]);return termQuiet?[]:[match[1]+" = "+String(termVars[match[1]])]}catch(err){return [err.message]}
  },
  set:arg=>{
    const match=arg.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if(!match)return ["使い方: set <変数> = <値>"];
    try{termVars[match[1]]=evaluateTermExpression(match[2]);return termQuiet?[]:[match[1]+" = "+String(termVars[match[1]])]}catch(err){return [err.message]}
  },
  vars:()=>{const names=Object.keys(termVars);return names.length?names.map(name=>name+" = "+JSON.stringify(termVars[name])):["変数はまだありません。"]},
  unset:arg=>{
    const name=arg.trim();
    if(!/^[A-Za-z_]\w*$/.test(name))return ["使い方: unset <変数>"];
    if(!Object.prototype.hasOwnProperty.call(termVars,name))return ["未定義の変数: "+name];
    delete termVars[name];return [name+" を削除しました。"];
  },
  edit:()=>{setTimeout(()=>openEditor(""),0);return ["エディタを開きます。（Enter で改行・自動で字下げ、▶ 実行 か Ctrl/⌘+Enter で実行）"]},
  repeat:arg=>{
    const match=arg.match(/^(\S+)\s+(.+)$/);
    if(!match)return ["使い方: repeat <回数> <コマンド>  （回数は数字か変数: repeat n echo こんにちは）"];
    let count;
    try{count=Math.floor(Number(evaluateTermExpression(match[1])))}catch(err){return [err.message]}
    if(!Number.isFinite(count))return ["回数が数字ではありません: "+match[1]];
    count=clamp(count,0,100);
    const command=match[2];
    const output=[];
    for(let n=0;n<count;n++){termVars["i"]=n+1;output.push(...termExecuteCommand(command))}
    return output;
  },
  if:arg=>{
    const match=arg.match(/^(.+?)\s+then\s+(.+)$/);
    if(!match)return ["使い方: if <式> then <コマンド>  （例: if 2 > 1 then echo OK）"];
    try{return evaluateTermExpression(match[1])?termExecuteCommand(match[2]):["条件は偽です。"]}catch(err){return [err.message]}
  },
  run:arg=>{
    if(!arg)return ["使い方: run let x = 1; repeat 3 calc x"];
    const output=[];
    for(const command of splitTermCommands(arg))output.push(...termExecuteCommand(command));
    return output;
  },
  ping:()=>["PONG — "+Math.floor(rnd(8,42))+"ms (local)"],
  version:()=>["KUROLAB TERMINAL v1.2"],
  bricks:arg=>{
    if(!spawnBrick)return ["ERROR: hero.art is not defined"];
    const n=clamp(parseInt(arg,10)||24,1,120);
    if(!crashed){crashed=true;closeTerm();fakeCrash(n);return null}
    flood(n);
    const total=all.length+n;
    const oops=[
      ["Uncaught RangeError: Maximum brick stack size exceeded","    at Lab.bricks (hero:"+(100+Math.floor(rnd(0,800)))+")","…と見せかけて、まったく問題なし。"],
      ["WARNING: brick overflow detected (count="+total+")","  heap usage: "+Math.min(99,Math.floor(40+total/5))+"% … たぶん平気"],
      ["FATAL?: too many bricks in the lab","  [########..] segfault imminent","  …冗談。ただの演出だよ。"],
      ["Error 418: I'm a teapot, not a brick factory","  retrying… ok, 作っちゃった（上限なし）"]
    ];
    return oops[Math.floor(rnd(0,oops.length))];
  },
  crash:()=>{closeTerm();enterCrashFullscreen();setTimeout(fakeBrowserCrash,350);return null},
  lab:()=>{const on=root.classList.toggle("lab-mode");return ["LAB MODE "+(on?"ON":"OFF")]},
  rain:()=>{setTimeout(rain,200);return ["ブロックの雨を呼びます…"]},
  date:()=>[new Date().toLocaleString("ja-JP")],
  whoami:()=>["あなたは、好奇心のある訪問者。"],
  ls:()=>["about  project  works  news  member  process  join","home  scroll  random  count  spawn  restore","theme  spin  shake  sparkle  fortune  echo  ping  version"],
  sudo:()=>["Permission denied. ……でも、その好奇心は大歓迎。"],
  konami:()=>["↑ ↑ ↓ ↓ ← → ← → B A"],
  secret:()=>["ロゴを5回タップ。ひらめきスターを10個。いろいろ試してみて。"],
  hello:()=>["こんにちは！ KUROLABTEAMへようこそ。"],
  clear:()=>null,
  exit:()=>{closeTerm();return null}
};
/* ---------- terminal: multi-line programs ---------- */
const termFuncs={};
const TERM_MAX_STEPS=20000,TERM_MAX_OUT=400,TERM_MAX_LOOP=1000;
let termSteps=0,termBudgetDepth=0,termCallDepth=0,termQuiet=0;
function withBudget(fn){
  if(termBudgetDepth===0)termSteps=0;
  termBudgetDepth++;
  try{return fn()}finally{termBudgetDepth--}
}
function blockKind(line){
  const t=line.trim();let m;
  if(t==="end")return {k:"end"};
  if(t==="else")return {k:"else"};
  if((m=t.match(/^else\s+if\s+(.+?)(?:\s+then)?$/)))return {k:"elif",e:m[1]};
  if((m=t.match(/^if\s+(.+?)\s+then$/))||(!/\sthen\s/.test(t)&&(m=t.match(/^if\s+(.+)$/))))return {k:"if",e:m[1]};
  if((m=t.match(/^repeat\s+(.+?)\s+times$/))||(m=t.match(/^repeat\s+(\S+)$/)))return {k:"repeat",e:m[1]};
  if((m=t.match(/^while\s+(.+?)(?:\s+do)?$/)))return {k:"while",e:m[1]};
  if((m=t.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+)$/)))return {k:"for",name:m[1],e:m[2]};
  if((m=t.match(/^def\s+([A-Za-z_]\w*)(?:\s+(.*))?$/)))return {k:"def",name:m[1],params:(m[2]||"").split(/[\s,]+/).filter(Boolean)};
  return null;
}
const isOpener=line=>{const b=blockKind(line);return !!b&&b.k!=="end"&&b.k!=="else"&&b.k!=="elif"};
function lineErr(n,msg){const e=new Error(n+"行目: "+msg);e.at=true;return e}
function parseProgram(src){
  const lines=src.split("\n").map((t,i)=>({t:t.replace(/^\s*(#|\/\/).*$/,"").trim(),n:i+1})).filter(l=>l.t);
  let pos=0;
  function block(stops){
    const body=[];
    while(pos<lines.length){
      const {t,n}=lines[pos],bk=blockKind(t);
      if(bk&&stops.includes(bk.k))return {body,end:bk};
      pos++;
      if(!bk){for(const c of splitTermCommands(t))body.push({t:"cmd",text:c,n});continue}
      if(bk.k==="end"||bk.k==="else"||bk.k==="elif")throw lineErr(n,"「"+bk.k+"」に対応する if / repeat / while / for / def がありません");
      if(bk.k==="if"){
        const branches=[];let cond=bk.e,els=null;
        for(;;){
          const r=block(["end","else","elif"]);
          if(!r.end)throw lineErr(n,"if に対応する end がありません");
          branches.push({cond,body:r.body});pos++;
          if(r.end.k==="end")break;
          if(r.end.k==="elif"){cond=r.end.e;continue}
          const r2=block(["end"]);
          if(!r2.end)throw lineErr(n,"else に対応する end がありません");
          els=r2.body;pos++;break;
        }
        body.push({t:"if",branches,els,n});
      }else{
        const r=block(["end"]);
        if(!r.end)throw lineErr(n,bk.k+" に対応する end がありません");
        pos++;
        body.push({...bk,t:bk.k,body:r.body,n});
      }
    }
    return {body,end:null};
  }
  const r=block([]);
  return r.body;
}
const truthy=src=>Boolean(evaluateTermExpression(src));
function pushOut(out,lines){
  for(const l of lines)out.push(l);
  if(out.length>TERM_MAX_OUT)throw new Error("表示が多すぎるので止めました");
}
function splitTop(text,sep){
  const parts=[];let cur="",q="";
  for(const ch of text){
    if(q){cur+=ch;if(ch===q)q=""}
    else if(ch==="'"||ch==='"'){q=ch;cur+=ch}
    else if(ch===sep){parts.push(cur.trim());cur=""}
    else cur+=ch;
  }
  if(cur.trim()||parts.length)parts.push(cur.trim());
  return parts;
}
function execBlock(body,out){
  for(const st of body){
    if(++termSteps>TERM_MAX_STEPS)throw new Error("実行が長すぎるので止めました（終わらない繰り返し？）");
    try{execStmt(st,out)}
    catch(e){
      if(e&&(e.sig||e.at))throw e;
      const err=new Error((st.n?st.n+"行目: ":"")+(e&&e.message||e));err.at=true;throw err;
    }
  }
}
function loopBody(body,out){
  try{execBlock(body,out);return true}
  catch(e){if(e&&e.sig==="break")return false;throw e}
}
function execStmt(st,out){
  switch(st.t){
    case "cmd":{
      const text=st.text;
      if(text==="break")throw {sig:"break"};
      let m;
      if((m=text.match(/^return(?:\s+(.+))?$/))){if(m[1]!==undefined)termVars.result=evaluateTermExpression(m[1]);throw {sig:"return"}}
      pushOut(out,termExecuteCommand(text));return;
    }
    case "if":{
      for(const br of st.branches)if(truthy(br.cond)){execBlock(br.body,out);return}
      if(st.els)execBlock(st.els,out);
      return;
    }
    case "repeat":{
      const n=clamp(Math.floor(Number(evaluateTermExpression(st.e))),0,TERM_MAX_LOOP);
      if(!Number.isFinite(n))throw new Error("回数が数字ではありません");
      for(let k=1;k<=n;k++){termVars.i=k;if(!loopBody(st.body,out))break}
      return;
    }
    case "while":{
      for(let k=0;k<TERM_MAX_LOOP&&truthy(st.e);k++)if(!loopBody(st.body,out))break;
      return;
    }
    case "for":{
      let items;
      const range=st.e.match(/^(.+?)\.\.(.+)$/);
      if(range&&!/["']/.test(st.e)){
        const a=Math.floor(Number(evaluateTermExpression(range[1]))),b=Math.floor(Number(evaluateTermExpression(range[2])));
        if(!Number.isFinite(a)||!Number.isFinite(b))throw new Error("範囲が数字ではありません");
        items=[];for(let v=a;v<=b&&items.length<TERM_MAX_LOOP;v++)items.push(v);
      }else items=splitTop(st.e,",").map(x=>evaluateTermExpression(x)).slice(0,TERM_MAX_LOOP);
      for(const v of items){termVars[st.name]=v;if(!loopBody(st.body,out))break}
      return;
    }
    case "def":{
      if(Object.prototype.hasOwnProperty.call(TCMD,st.name))throw new Error("「"+st.name+"」は元からあるコマンド名なので使えません");
      termFuncs[st.name]={params:st.params,body:st.body};return;
    }
  }
}
function splitArgs(text){
  const out=[];let cur="",q="";
  for(const ch of text){
    if(q){cur+=ch;if(ch===q)q=""}
    else if(ch==="'"||ch==='"'){q=ch;cur+=ch}
    else if(/\s/.test(ch)){if(cur){out.push(cur);cur=""}}
    else cur+=ch;
  }
  if(cur)out.push(cur);
  return out;
}
function callTermFunc(name,rest){
  const fn=termFuncs[name];
  if(termCallDepth>=30)throw new Error("関数の呼び出しが深すぎます");
  const args=splitArgs(rest).map(a=>{try{return evaluateTermExpression(a)}catch(e){return a.replace(/^(["'])(.*)\1$/,"$2")}});
  const saved={};
  fn.params.forEach((pn,idx)=>{saved[pn]=Object.prototype.hasOwnProperty.call(termVars,pn)?[termVars[pn]]:null;termVars[pn]=args[idx]===undefined?"":args[idx]});
  const out=[];
  termCallDepth++;termQuiet++;
  try{execBlock(fn.body,out)}
  catch(e){if(!(e&&e.sig==="return"))throw e}
  finally{
    termCallDepth--;termQuiet--;
    for(const pn of fn.params){if(saved[pn])termVars[pn]=saved[pn][0];else delete termVars[pn]}
  }
  return out;
}
function runProgram(src){
  const out=[];let err=null;
  termQuiet++;
  withBudget(()=>{
    try{execBlock(parseProgram(src),out)}
    catch(e){err=e&&e.message?e.message:String(e)}
  });
  termQuiet--;
  return {out,err};
}
const TERM_SAMPLE=`# 7の段を計算して、合計で分岐する
let total = 0
for k in 1..9
  let r = 7 * k
  echo 7 x $k = $r
  set total = total + r
end
if total > 300
  echo 合計は$total（300より大きい）
else
  echo 合計は$total
end

# 自作コマンド（関数）
def greet name
  echo こんにちは、$nameさん
end
greet KURO
`;

function termExecuteCommand(raw){
  const text=raw.trim();
  if(!text)return [];
  const tok=text.split(/\s+/)[0];
  const name=tok.toLowerCase();
  if(name==="clear"){termOut.textContent="";return []}
  if(!Object.prototype.hasOwnProperty.call(TCMD,name)&&Object.prototype.hasOwnProperty.call(termFuncs,tok))
    return withBudget(()=>callTermFunc(tok,text.slice(tok.length).trim()));
  const f=Object.prototype.hasOwnProperty.call(TCMD,name)?TCMD[name]:null;
  if(!f)return ["command not found: "+name+"  （help で一覧）"];
  const result=f(text.slice(name.length).trim());
  return result||[];
}
function termPrint(lines,cls){
  for(const l of lines){const d=document.createElement("div");d.textContent=l;if(cls)d.className=cls;termOut.append(d)}
  termOut.scrollTop=termOut.scrollHeight;
}
function openTerm(){
  if(!term){
    term=document.createElement("div");term.className="ix-term";term.setAttribute("role","dialog");term.setAttribute("aria-label","ひみつのターミナル");
    term.innerHTML='<div class="ix-term-bar"><span>kurolab@lab:~$</span><button type="button" aria-label="閉じる">×</button></div><div class="ix-term-out" aria-live="polite"></div><div class="ix-term-ed"><textarea rows="7" spellcheck="false" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="プログラム" placeholder="ここにプログラムを書く。Enterで改行すると、if や repeat のあとは自動で字下げするよ。"></textarea><div class="ix-term-edbar"><button type="button" data-a="run">▶ 実行</button><button type="button" data-a="sample">サンプル</button><button type="button" data-a="clear">消す</button><button type="button" data-a="close">1行入力にもどる</button></div></div><label class="ix-term-line"><span>&gt;</span><input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="コマンド"></label>';
    document.body.append(term);
    termOut=$(".ix-term-out",term);termIn=$("input",term);termEd=$("textarea",term);
    $(".ix-term-bar button",term).addEventListener("click",closeTerm);
    term.addEventListener("click",e=>{if(!e.target.closest("button")&&!e.target.closest(".ix-term-ed"))(term.classList.contains("is-edit")?termEd:termIn).focus()});
    $(".ix-term-edbar",term).addEventListener("click",e=>{
      const a=e.target.closest("button");if(!a)return;
      const act=a.dataset.a;
      if(act==="run")runEditor();
      else if(act==="sample"){termEd.value=TERM_SAMPLE;termEd.focus()}
      else if(act==="clear"){termEd.value="";termEd.focus()}
      else if(act==="close")closeEditor();
    });
    termEd.addEventListener("keydown",edKey);
    // typing "end" on a line while an auto-inserted "end" already waits below: dedent this one and drop the duplicate
    termEd.addEventListener("input",()=>{
      const v=termEd.value,c=termEd.selectionStart,ls=v.lastIndexOf("\n",c-1)+1;
      let le=v.indexOf("\n",c);if(le<0)le=v.length;
      const line=v.slice(ls,le);
      if(line.trim()!=="end"||c!==le)return;
      const ind=line.match(/^ */)[0].length;if(ind<2)return;
      const rest=v.slice(le+1),nl=rest.split("\n")[0];
      if(le>=v.length||nl!==" ".repeat(ind-2)+"end")return;
      const bs=v.split("\n").map(l=>blockKind(l));
      const opens=bs.filter(b=>b&&["if","repeat","while","for","def"].includes(b.k)).length,ends=bs.filter(b=>b&&b.k==="end").length;
      if(ends<=opens)return;
      const nv=v.slice(0,ls)+" ".repeat(ind-2)+"end"+v.slice(le+1+nl.length);
      termEd.value=nv;const np=ls+ind-2+3;termEd.setSelectionRange(np,np);
    });
    termIn.addEventListener("keydown",e=>{
      e.stopPropagation();
      if(e.key==="Escape"){closeTerm();return}
      if(e.key==="ArrowUp"){if(termHist.length){termPos=Math.max(0,termPos-1);termIn.value=termHist[termPos]||""}e.preventDefault();return}
      if(e.key==="ArrowDown"){termPos=Math.min(termHist.length,termPos+1);termIn.value=termHist[termPos]||"";e.preventDefault();return}
      if(e.key!=="Enter")return;
      const raw=termIn.value.trim();termIn.value="";if(!raw)return;
      termHist.push(raw);termPos=termHist.length;
      termPrint(["> "+raw],"ix-term-cmd");
      if(isOpener(raw)){openEditor(raw);return}
      for(const command of splitTermCommands(raw)){
        const name=command.toLowerCase().split(/\s+/)[0];
        const r=termExecuteCommand(command);
        if(r.length)termPrint(r,name==="bricks"?"ix-term-err":"");
      }
    });
    termPrint(["KUROLAB TERMINAL v1.2","ひみつの端末へようこそ。help と打ってみて。"]);
  }
  term.classList.add("is-on");setTimeout(()=>termIn.focus(),30);
}
function openEditor(first){
  openTerm();
  term.classList.add("is-edit");
  if(first){
    const ind=first.match(/^\s*/)[0];
    termEd.value=first+"\n"+ind+"  \n"+ind+"end";
    const caret=first.length+1+ind.length+2;
    termEd.setSelectionRange(caret,caret);
  }
  setTimeout(()=>termEd.focus(),30);
}
function closeEditor(){term.classList.remove("is-edit");setTimeout(()=>termIn.focus(),30)}
function runEditor(){
  const src=termEd.value;
  if(!src.trim())return;
  termPrint(["▶ プログラムを実行"],"ix-term-cmd");
  const {out,err}=runProgram(src);
  if(out.length)termPrint(out);
  if(err)termPrint(["エラー: "+err],"ix-term-err");
  else if(!out.length)termPrint(["（表示するものはありません）"]);
}
function edKey(e){
  e.stopPropagation();
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==="Escape"){closeTerm();return}
  const ta=termEd,v=ta.value,s0=ta.selectionStart,e0=ta.selectionEnd;
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();runEditor();return}
  if(e.key==="Tab"){
    e.preventDefault();
    if(e.shiftKey){
      const ls=v.lastIndexOf("\n",s0-1)+1,m=v.slice(ls).match(/^ {1,2}/);
      if(m){ta.value=v.slice(0,ls)+v.slice(ls+m[0].length);ta.setSelectionRange(Math.max(ls,s0-m[0].length),Math.max(ls,s0-m[0].length))}
    }else{ta.setRangeText("  ",s0,e0,"end")}
    return;
  }
  if(e.key!=="Enter")return;
  e.preventDefault();
  const ls=v.lastIndexOf("\n",s0-1)+1;
  const before=v.slice(ls,s0),after=v.slice(s0);
  const lineAll=before+after.split("\n")[0];
  const trimmed=lineAll.trim();
  let indent=lineAll.match(/^ */)[0];
  let next=indent,fix=null,autoEnd=false;
  const bk=blockKind(trimmed);
  if(bk&&(bk.k==="end"||bk.k==="else"||bk.k==="elif")){
    // line up with the opener it belongs to
    const above=v.slice(0,ls).split("\n");above.pop();
    let depth=0,want=null;
    for(let j=above.length-1;j>=0;j--){
      const b=blockKind(above[j]);if(!b)continue;
      if(b.k==="end")depth++;
      else if(["if","repeat","while","for","def"].includes(b.k)){if(depth===0){want=above[j].match(/^ */)[0];break}depth--}
    }
    const dedent=want===null?indent:want;
    if(dedent!==indent)fix={ls,len:indent.length,text:dedent};
    indent=dedent;next=bk.k==="end"?dedent:dedent+"  ";
  }else if(bk){
    next=indent+"  ";
    // auto-insert "end" when this block is not closed yet
    const all=v.split("\n").map(l=>blockKind(l));
    const opens=all.filter(b=>b&&(b.k==="if"||b.k==="repeat"||b.k==="while"||b.k==="for"||b.k==="def")).length;
    const ends=all.filter(b=>b&&b.k==="end").length;
    if(opens>ends&&!after.split("\n")[0].trim())autoEnd=true;
  }
  let text=v,caret=s0;
  if(fix){text=text.slice(0,fix.ls)+fix.text+text.slice(fix.ls+fix.len);caret+=fix.text.length-fix.len}
  let ins="\n"+next;
  let tail="";
  if(autoEnd)tail="\n"+indent+"end";
  text=text.slice(0,caret)+ins+tail+text.slice(caret+(e0-s0));
  ta.value=text;
  const pos=caret+ins.length;
  ta.setSelectionRange(pos,pos);
}
function closeTerm(){if(term){term.classList.remove("is-on");termIn.blur()}}
let crashBusy=false;
let crashFullscreen=false;
function enterCrashFullscreen(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
  document.documentElement.requestFullscreen({navigationUI:"hide"}).then(()=>{
    crashFullscreen=document.fullscreenElement===document.documentElement;
  }).catch(error=>console.warn("Could not enter fullscreen for the crash effect:",error));
}
function exitCrashFullscreen(){
  if(!crashFullscreen)return;
  crashFullscreen=false;
  if(document.fullscreenElement)document.exitFullscreen().catch(error=>console.warn("Could not exit fullscreen after the crash effect:",error));
}
function fakeQR(size=25){
  const c=document.createElement("canvas");c.width=c.height=size*4;c.className="ixbsod-qr";
  const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#0078d7";
  const on=(x,y)=>{g.fillRect(x*4,y*4,4,4)};
  const finder=(ox,oy)=>{for(let i=0;i<7;i++)for(let j=0;j<7;j++){const edge=i===0||j===0||i===6||j===6,core=i>=2&&i<=4&&j>=2&&j<=4;if(edge||core)on(ox+i,oy+j)}};
  finder(0,0);finder(size-7,0);finder(0,size-7);
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const inF=(x<8&&y<8)||(x>=size-8&&y<8)||(x<8&&y>=size-8);
    if(!inF&&r()>.52)on(x,y);
  }
  return c;
}
function fakeBrowserCrash(){
  if(crashBusy)return;crashBusy=true;
  const title=document.title,o=document.createElement("div");
  o.className="ix-bsod";o.setAttribute("role","alert");
  o.innerHTML='<div class="ixbsod-in"><div class="ixbsod-face">:(</div><p class="ixbsod-main">お使いのPCで問題が発生したため、再起動する必要があります。エラー情報を収集しています。自動的に再起動します。</p><p class="ixbsod-pct"><span>0</span>% 完了</p><div class="ixbsod-row"><div class="ixbsod-qrbox"></div><div class="ixbsod-info"><p>この問題について詳しくは、次の Web サイトをご覧ください: https://www.windows.com/stopcode</p><p>サポート担当者に連絡する場合は、次の情報を伝えてください:<br>停止コード: CRITICAL_PROCESS_DIED</p></div></div></div>';
  $(".ixbsod-qrbox",o).append(fakeQR());
  document.title="";
  document.body.append(o);
  const pct=$(".ixbsod-pct span",o);
  let v=0;
  const tick=()=>{
    v=Math.min(100,v+Math.floor(rnd(1,9)));pct.textContent=v;
    if(v<100)setTimeout(tick,rnd(120,520));
    else setTimeout(()=>{
      o.classList.add("is-black");
      setTimeout(()=>{
        o.remove();document.title=title;
        const main=$("main")||document.body;
        main.classList.add("ix-glitch");setTimeout(()=>main.classList.remove("ix-glitch"),650);
        toast("問題が自動的に修復されました");
        exitCrashFullscreen();
        crashBusy=false;
      },1800);
    },700);
  };
  setTimeout(tick,900);
}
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
