/* Home page v2 (hero étoilé, aperçu de l'app animé, histoire au scroll, bento d'assets, coûts, tarifs, FAQ).
   Le contenu vit dans un shadow DOM (#hp, créé par home-shadow.js) : aucun conflit avec site.css. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HOST=document.getElementById('hp'),ROOT=HOST&&HOST.shadowRoot;if(!ROOT)return;
const $=(s,r=ROOT)=>r.querySelector(s), $$=(s,r=ROOT)=>[...r.querySelectorAll(s)];
const sleep=ms=>RM?Promise.resolve():new Promise(r=>setTimeout(r,ms));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---------- sprites ---------- */
const SP={
potion:{m:["...cccc...","...cccc....".slice(0,10),"....gg....","...gggg...","..gRRRRg..",".gRRhRRRg.",".gRRRRRRg.",".gRRRRRRg.","..gRRRRg..","...gggg..."],p:{c:'#9a6b3f',g:'#cfd6e0',R:'#d94b4b',h:'#ff9a9a'}},
gem:{m:["..........","...bbbb...","..bBBwbb..",".bBBBwBBb.","bBBBBBBBBb",".bBBBBBBb.","..bBBBBb..","...bBBb...","....bb....",".........."],p:{b:'#2a5db8',B:'#4f8fe8',w:'#cfe6ff'}},
coin:{m:["...yyyy...","..yYYYYy..",".yYYwwYYy.","yYYwYYYYYy","yYYwYYoYYy","yYYYYYoYYy","yYYYYYYYYy",".yYYYYYYy.","..yYYYYy..","...yyyy..."],p:{y:'#b8861f',Y:'#f2c14e',w:'#fff0b0',o:'#c9972b'}},
heart:{m:[".rr....rr.","rRRr..rRRr","rRhRrrRRRr","rRRRRRRRRr","rRRRRRRRRr",".rRRRRRRr.","..rRRRRr..","...rRRr...","....rr....",".........."],p:{r:'#a32d3a',R:'#e24b5c',h:'#ff9aa5'}},
shield:{m:[".ssssssss.","sSSSSSSSSs","sSSwwSSSSs","sSSwSSSSSs","sSSwSSSSSs",".sSSSSSSs.",".sSSSSSSs.","..sSSSSs..","...sSSs...","....ss...."],p:{s:'#4a5568',S:'#8da2bd',w:'#dfe9f5'}},
key:{m:["..yyyy....",".yYYYYy...","yYy..yYy..","yYy..yYy..",".yYYYYy...","...yY.....","...yYyy...","...yY.....","...yYyy...","...yy....."],p:{y:'#b8861f',Y:'#f2c14e'}}
};
const variants=[{R:'#d94b4b',h:'#ff9a9a'},{R:'#47b86f',h:'#a6f0c0'},{R:'#4f8fe8',h:'#cfe6ff'},{R:'#a56be0',h:'#e0c4ff'}];
function sprite(name,over){
  const s=SP[name],c=document.createElement('canvas');c.width=c.height=10;c.className='px';
  const x=c.getContext('2d'),p=Object.assign({},s.p,over||{});
  s.m.forEach((row,j)=>[...row.slice(0,10)].forEach((ch,i)=>{if(p[ch]){x.fillStyle=p[ch];x.fillRect(i,j,1,1)}}));
  return c;
}
function tile(c,label){const d=document.createElement('div');d.className='tile';d.appendChild(c);if(label){const e=document.createElement('em');e.textContent=label;d.appendChild(e)}return d}

/* ---------- nav ---------- */
/* ---------- sky (stars + dithered horizon) ---------- */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function sky(cv,opt){
  const x=cv.getContext('2d');let w,h,stars=[],run=false,mx=0,my=0,tx=0,ty=0,shoot=null,nextS=2500;
  const host=cv.parentElement;
  function size(){w=cv.width=host.clientWidth;h=cv.height=host.clientHeight;
    const n=Math.round(w*h/(opt.dens||5200));stars=[];
    for(let i=0;i<n;i++)stars.push({x:Math.random()*w,y:Math.random()*h*(opt.maxY||.85),z:.25+Math.random()*.75,p:Math.random()*6.28,s:.6+Math.random()*1.8,a:Math.random()<.08});}
  size();addEventListener('resize',size);
  host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});
  const CELL=6;
  function frame(t){
    if(!run)return;
    mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    x.clearRect(0,0,w,h);
    for(const s of stars){
      const al=RM?.8:.3+.7*(.5+.5*Math.sin(t*.001*s.s+s.p));
      x.globalAlpha=Math.min(1,al*(.55+.6*s.z));x.fillStyle=s.a?'#3ECF8E':'#F5F5F7';
      const px=Math.round(s.x-mx*22*s.z),py=Math.round(s.y-my*14*s.z),sz=s.z>.6?2:1;
      x.fillRect(px,py,sz,sz);
      if(s.z>.93){x.globalAlpha=al*.35;x.fillRect(px-2,py,5,1);x.fillRect(px,py-2,1,5)}
    }
    x.globalAlpha=1;
    if(!RM){
      if(!shoot&&t>nextS){shoot={x:Math.random()*w*.7+w*.15,y:Math.random()*h*.25,t:t};nextS=t+6000+Math.random()*6000}
      if(shoot){const k=(t-shoot.t)/900;if(k>1)shoot=null;else{for(let i=0;i<14;i++){const kk=k-i*.012;if(kk<0)continue;x.globalAlpha=(1-i/14)*(1-k);x.fillStyle='#F5F5F7';x.fillRect(Math.round(shoot.x+kk*260),Math.round(shoot.y+kk*130),2,2)}x.globalAlpha=1}}
    }
    const y0=Math.floor(h*(opt.horizon||.58)),cols=Math.ceil(w/CELL),rows=Math.ceil((h-y0)/CELL);
    for(let r=0;r<rows;r++){
      const ny=r/rows;
      for(let c=0;c<cols;c++){
        const nx=c/cols-.5;
        let v=Math.pow(ny,1.5)*(1.05-Math.abs(nx)*1.1)+(RM?0:.07*Math.sin(c*.18+t*.0007+r*.3)*ny);
        v*=(opt.k||1);
        const th=(BAY[(c&3)+((r&3)<<2)]+.5)/16;
        if(v>th){x.fillStyle=v>th+.4?'#3ECF8E':v>th+.2?'#2aa872':'#1E8F5E';x.globalAlpha=.9;x.fillRect(c*CELL,y0+r*CELL,CELL-1,CELL-1)}
      }
    }
    x.globalAlpha=1;
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!run){run=true;requestAnimationFrame(frame)}else if(!v)run=false},{rootMargin:'100px'}).observe(host);
}
sky($('#sky'),{dens:5200,horizon:.66,maxY:.75,k:.9});
sky($('#sky2'),{dens:5600,horizon:.5,maxY:.5,k:.8});

/* ---------- prix en crédits : attribut data-costs écrit par build.js (credit-costs.json) ---------- */
const PRICE=JSON.parse($('#seg').dataset.costs);

/* ---------- hero mock timeline ---------- */
const hp=$('#hp'),aPh=$('#aPh'),aCnt=$('#aCnt'),aGen=$('#aGen'),aGenT=$('#aGenT'),aGenS=$('#aGenS'),aCred=$('#aCred'),aNew=$('#aNew'),aNewG=$('#aNewG'),aGrid=$('#aGrid'),aCount=$('#aCount'),aUnity=$('#aUnity'),hsent=$('#hsent');
const PROMPT='a round healing potion, red glass, cork stopper';
function thumb(name,over,label,dot){const d=document.createElement('div');d.className='ta';const t=document.createElement('div');t.className='th';t.appendChild(sprite(name,over));if(dot){const g=document.createElement('u');t.appendChild(g)}d.appendChild(t);const l=document.createElement('span');l.textContent=label;d.appendChild(l);return d}
function seedGrid(){aGrid.innerHTML='';
  [['coin',null,'a gold coin…'],['gem',null,'a blue gem…'],['key',null,'an old key…'],['shield',null,'a round shield…'],['heart',null,'heart pickup…'],['potion',variants[1],'a green potion…']].forEach(a=>aGrid.appendChild(thumb(a[0],a[1],a[2])))}
function brickCard(){const el=$('#aTex');if(window.BRICK&&!el.style.backgroundImage)el.style.backgroundImage=`url(${window.BRICK})`}
function tween(el,from,to,fmtFn,ms){const t0=performance.now();(function f(t){const k=RM?1:clamp((t-t0)/ms);el.textContent=fmtFn(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(f)})(t0)}
let heroOn=false;
async function heroLoop(){
  if(heroOn)return;heroOn=true;brickCard();
  do{
    hp.textContent='';aPh.style.display='';aCnt.textContent='0/300';aCred.textContent='2,000 credits';aCount.textContent='130 assets';
    aGen.className='ap-gen';aGenT.textContent='Generate';aGenS.textContent='describe what you want';
    aNew.classList.remove('show');aNewG.innerHTML='';aUnity.classList.remove('on');hsent.classList.remove('on');seedGrid();
    await sleep(1000);
    aPh.style.display='none';
    let n=0;for(const ch of PROMPT){hp.textContent+=ch;n++;aCnt.textContent=n+'/300';if(n===1){aGen.classList.add('ready');aGenS.textContent='4 variations'}await sleep(RM?0:38)}
    await sleep(600);aGen.classList.add('press');await sleep(180);aGen.classList.remove('press');
    aGen.classList.add('busy');aGenT.textContent='Generating…';tween(aCred,2000,2000-variants.length*PRICE.icon,v=>v.toLocaleString('en-US')+' credits',700);
    await sleep(900);
    aGen.classList.remove('busy');aGenT.textContent='Generate';
    aNew.classList.add('show');await sleep(450);
    const tiles=variants.map((v,i)=>{const t=tile(sprite('potion',v),'v'+(i+1));aNewG.appendChild(t);return t});
    await sleep(60);
    for(const t of tiles){t.classList.add('on');await sleep(260)}
    await sleep(300);
    variants.forEach((v,i)=>{const t=thumb('potion',v,'a round healing…',true);t.classList.add('fresh');aGrid.insertBefore(t,aGrid.children[i])});
    tween(aCount,130,134,v=>v+' assets',600);
    await sleep(700);aUnity.classList.add('on');hsent.classList.add('on');
    if(RM)break;
    await sleep(4200);
  }while(true);
}
new IntersectionObserver(es=>{if(es[0].isIntersecting)heroLoop()},{threshold:.15}).observe($('#mock'));

/* ---------- scroll: nav, mock tilt ---------- */
const mock=$('#mock');
let ticking=false;
function onScroll(){
  if(!RM){const p=clamp(scrollY/(innerHeight*.55));mock.style.transform=`rotateX(${(1-p)*14}deg) scale(${.94+.06*p}) translateY(${(1-p)*18}px)`}
  story();
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});

/* ---------- reveal + counters ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(el=>io.observe(el));
$$('.card').forEach(el=>{io.observe(el);el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})});
$$('[data-n]').forEach(el=>{const to=+el.dataset.n;if(RM||to<2)return;new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();const t0=performance.now();(function f(t){const k=clamp((t-t0)/1200);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}}).observe(el)});

/* ---------- ticker ---------- */
const types=['Icons','Textures','3D props','Terrains','C# scripts','Menus','Music','Sound effects','Voices'];
$('#tick').innerHTML=[...types,...types,...types,...types].map(t=>`<span>${t}</span>`).join('');

/* ---------- story ---------- */
const stepEls=$$('.step'),panels=$$('.panel'),stEl=$('#story'),bar=$('#steps');
let cur=-1;const tok=[0,0,0,0];
const wide=()=>matchMedia('(min-width:960px)').matches;
async function enter(i){
  const my=++tok[i],alive=()=>my===tok[i];
  if(i===0){const t=$('#p0t');t.textContent='';const s='loot icons for a survival game: a potion, a coin, a key and a gem';
    $$('#p0n span').forEach(n=>n.classList.remove('on'));await sleep(400);
    for(const ch of s){if(!alive())return;t.textContent+=ch;await sleep(RM?0:30)}
    await sleep(300);if(alive())$$('#p0n span')[2].classList.add('on')}
  if(i===1){const g=$('#p1g'),p=$('#p1p'),b=$('#p1b');g.innerHTML='';p.style.transition='none';p.style.width='0';await sleep(50);
    const names=['potion','coin','key','gem'];const ts=names.map(n=>{const t=tile(sprite(n));g.appendChild(t);return t});
    await sleep(700);if(!alive())return;b.classList.add('press');await sleep(160);b.classList.remove('press');
    p.style.transition='width 1.1s cubic-bezier(.4,0,.2,1)';p.style.width='100%';await sleep(1100);
    for(const t of ts){if(!alive())return;t.classList.add('on');await sleep(240)}}
  if(i===2){const g=$('#p2g'),c=$('#p2c'),l=$('#p2l');g.innerHTML='';c.classList.remove('on');l.textContent='No style locked';
    ['potion','heart','coin','shield'].forEach(n=>g.appendChild(tile(sprite(n))));
    $$('#p2g .tile').forEach((t,k)=>setTimeout(()=>t.classList.add('on'),RM?0:k*140));
    await sleep(1300);if(!alive())return;c.classList.add('on');l.textContent='Survival · hand-painted'}
  if(i===3){const rows=$$('#p3t div'),s=$('#p3s');rows.forEach(r=>r.classList.remove('on'));s.style.opacity=0;
    for(const r of rows){if(!alive())return;r.classList.add('on');await sleep(RM?0:260)}
    await sleep(300);if(alive())s.style.opacity=1}
}
function setStep(i){
  if(i===cur)return;cur=i;
  stepEls.forEach((s,k)=>s.classList.toggle('on',k===i));
  panels.forEach((p,k)=>p.classList.toggle('on',k===i));
  enter(i);
}
function story(){
  if(!wide())return;
  const r=stEl.getBoundingClientRect(),tot=stEl.offsetHeight-innerHeight;
  const p=clamp(-r.top/tot);bar.style.setProperty('--p',p);
  $('#stbar').style.setProperty('--p',p);
  if(r.top<innerHeight&&r.bottom>0)setStep(Math.min(3,Math.floor(p*4)));
}
stepEls.forEach((s,i)=>s.addEventListener('click',()=>{const r=stEl.getBoundingClientRect(),tot=stEl.offsetHeight-innerHeight;scrollTo({top:scrollY+r.top+tot*((i+.5)/4),behavior:RM?'auto':'smooth'})}));
// mobile: each panel animates when it scrolls into view
const mio=new IntersectionObserver(es=>es.forEach(e=>{if(!wide()&&e.isIntersecting){const i=+e.target.dataset.i;if(!e.target.dataset.done){e.target.dataset.done=1;enterM(i)}}}),{threshold:.35});
async function enterM(i){panels.forEach(p=>p.classList.add('on'));await enter(i)}
panels.forEach(p=>mio.observe(p));
addEventListener('resize',()=>{cur=-1;story()});

/* ---------- bento ---------- */
const ig=$('#icg');['potion','gem','coin','heart','shield','key','potion','gem'].forEach((n,i)=>{const d=document.createElement('div');d.appendChild(sprite(n,i===6?variants[1]:i===7?{b:'#1f7a52',B:'#3ECF8E',w:'#d8ffe9'}:null));ig.appendChild(d)});
// textures: procedural brick height field -> albedo + normal
(function(){const N=64,h=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const row=Math.floor(y/16),ox=(row%2)*16,bx=(x+ox)%32,by=y%16;
    const mortar=bx<2||by<2;const n=Math.sin(x*1.7+y*.9)*.05+Math.sin(x*.5-y*2.3)*.05+(Math.abs((x*73856093^y*19349663)%97))/97*.12;
    h[y*N+x]=mortar?0:.6+n}
  const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=b.width=b.height=N;
  const ax=a.getContext('2d'),bx2=b.getContext('2d'),ai=ax.createImageData(N,N),bi=bx2.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,v=h[y*N+x],g=(k,l)=>h[((y+l+N)%N)*N+((x+k+N)%N)];
    const dx=(g(1,0)-g(-1,0))*3,dy=(g(0,1)-g(0,-1))*3,m=Math.hypot(dx,dy,1);
    const sh=v===0?.15:v;ai.data.set([70+sh*130,36+sh*62,30+sh*46,255],i);
    bi.data.set([(-dx/m*.5+.5)*255,(dy/m*.5+.5)*255,(1/m*.5+.5)*255,255],i)}
  ax.putImageData(ai,0,0);bx2.putImageData(bi,0,0);
  const t1=$('#tx1'),t2=$('#tx2');t1.style.backgroundImage=`url(${a.toDataURL()})`;t2.style.backgroundImage=`url(${b.toDataURL()})`;
  t1.style.backgroundSize=t2.style.backgroundSize='64px 64px';window.BRICK=a.toDataURL();
})();
// code typing widths
$$('#code div').forEach((d,i)=>{d.style.setProperty('--i',i);d.style.setProperty('--n',d.textContent.length)});
// waveform
$('#wave').innerHTML=Array.from({length:34},(_,k)=>`<i style="--k:${k}"></i>`).join('');
// 3D wireframe + terrain
function whenVisible(el,fn){let on=false,id;const loop=t=>{if(!on)return;fn(t);id=requestAnimationFrame(loop)};new IntersectionObserver(es=>{on=es[0].isIntersecting;if(on)id=requestAnimationFrame(loop)}).observe(el);if(RM)fn(0)}
(function(){const cv=$('#c3d'),x=cv.getContext('2d'),W=cv.width,H=cv.height,f=(1+Math.sqrt(5))/2;
  const V=[[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]].map(v=>v.map(c=>c/1.9));
  const E=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const d=Math.hypot(...V[i].map((c,k)=>c-V[j][k]));if(d<1.2*1.05&&d>.5)E.push([i,j])}
  whenVisible(cv,t=>{x.clearRect(0,0,W,H);const a=t*.0006,b=t*.0004,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const P=V.map(([X,Y,Z])=>{let x1=X*ca+Z*sa,z1=-X*sa+Z*ca,y1=Y*cb-z1*sb,z2=Y*sb+z1*cb;const s=1/(1-z2*.18);return[W/2+x1*s*120,H/2+y1*s*120,z2]});
    x.lineWidth=1.2;for(const[i,j]of E){const z=(P[i][2]+P[j][2])/2;x.strokeStyle=`rgba(62,207,142,${.25+.6*(z+1)/2})`;x.beginPath();x.moveTo(P[i][0],P[i][1]);x.lineTo(P[j][0],P[j][1]);x.stroke()}
    x.fillStyle='#F5F5F7';for(const p of P)x.fillRect(Math.round(p[0])-2,Math.round(p[1])-2,4,4)})})();
(function(){const cv=$('#cte'),x=cv.getContext('2d'),W=cv.width,H=cv.height;
  const hgt=(u,v,t)=>(Math.sin(u*5+t*.0004)*.5+Math.sin(u*11-v*4+t*.0003)*.28+Math.sin(u*2.2+v*7)*.4)*Math.exp(-Math.pow((u-.5)*2.2,2)*.55);
  whenVisible(cv,t=>{x.clearRect(0,0,W,H);const R=22;
    for(let r=0;r<R;r++){const v=r/R,y0=70+v*190,sc=.55+v*.45;x.beginPath();
      for(let i=0;i<=120;i++){const u=i/120,px=W/2+(u-.5)*W*(.5+sc*.55),py=y0-hgt(u,v,t)*(28+v*60)*sc;i?x.lineTo(px,py):x.moveTo(px,py)}
      x.lineTo(W/2+W*(.5+sc*.55)/2,H+4);x.lineTo(W/2-W*(.5+sc*.55)/2,H+4);x.closePath();x.fillStyle='#0A0B0D';x.fill();
      x.strokeStyle=`rgba(62,207,142,${.2+.75*v})`;x.lineWidth=1.2;x.stroke()}})})();

/* ---------- cost explorer ---------- */
const COST=[['C# script',PRICE.script,'“A health script with a damage event”','→ Assets/Scripts/PlayerHealth.cs','PER GENERATION'],['Menu',PRICE.menu,'“A pause menu with three buttons”','→ Assets/UI/Menus/PauseMenu.uxml','PER GENERATION'],['Icon',PRICE.icon,'“A red healing potion icon”','→ Assets/UI/Icons/ICO_Potion.png','PER VARIANT'],['Texture',PRICE.texture,'“Red brick wall, tileable”','→ Assets/Materials/Stone/','PER VARIANT'],['3D prop',PRICE.prototypeFree,'“A wooden supply crate”','→ Assets/Models/Props/ · '+PRICE.prototypePaid+' on Pro & Ultra','PER MODEL'],['3D HD',PRICE.hd,'“A wooden supply crate, HD”','→ Assets/Models/Props/ · Pro & Ultra','PER MODEL'],['Sound effect',PRICE.sound,'“A wooden chest creaking open”','→ Assets/Generated/Audio/ · '+PRICE.soundSeconds+' seconds','PER SOUND'],['Music',PRICE.music,'“A calm loop for the forest level”','→ Assets/Generated/Audio/','PER TRACK'],['Terrain',0,'“Rocky mountain valley”','→ Built in Unity by the plugin','FREE']];
const seg=$('#seg');COST.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c[0];b.setAttribute('aria-pressed',i===2);b.onclick=()=>pick(i);seg.appendChild(b)});
const maxN=Math.max(...COST.map(c=>c[1]));let nowN=PRICE.icon;
function pick(i){$$('button',seg).forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const c=COST[i];
  $('#mq').textContent=c[2];$('#mp').textContent=c[3];$('#mtr').style.width=Math.max(4,c[1]/maxN*100)+'%';$('#mn').previousElementSibling.textContent=c[4];
  const from=nowN,to=c[1],t0=performance.now();nowN=to;(function f(t){const k=RM?1:clamp((t-t0)/500);$('#mn').textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
pick(2);

/* ---------- pricing toggle ---------- */
const tg=$('#tg');
function fmt(v){return v===0?'0':(v%1?v.toFixed(2):String(v))}
$$('button',tg).forEach(b=>b.onclick=()=>{$$('button',tg).forEach(o=>o.setAttribute('aria-pressed',o===b));const y=b.dataset.m==='y';
  $$('.pv').forEach(el=>{const to=+el.dataset[y?'y':'m'],from=parseFloat(el.textContent),t0=performance.now();(function f(t){const k=RM?1:clamp((t-t0)/450);el.textContent=fmt(k>=1?to:+(from+(to-from)*k).toFixed(2));if(k<1)requestAnimationFrame(f)})(t0)});
  $('#per1').textContent=$('#per2').textContent=y?'/ year':'/ month'});

onScroll();
})();
