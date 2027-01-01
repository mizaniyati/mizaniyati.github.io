/* ميزانيتي — حركة الفتح / opening animation
   الحالة تُحدَّد في رأس index.html (data-intro): first | again | logged | coin | lock | none
   MZI.ready()        الصفحة جاهزة: تهبط العملة وتُفتح
   MZI.ready({name})  حساب جديد: تهبط العملة وتخرج بطاقة الترحيب (مرة واحدة)
   MZI.hold()         شاشة القفل تظهر أولاً، وتُؤجَّل الحركة إلى ما بعد الفتح
   coin             قفل وفتح جديد: العملة أولاً، ثم تستقر المحفظة على شاشة القفل
   MZI.unlock(f)    بعد الفتح: تطير المحفظة من القفل إلى الشعار (مرة واحدة لكل فتح جديد)
   MZI.play()         تشغيلها بعد تسجيل الدخول */
window.MZI=(()=>{
const root=document.documentElement,$=s=>document.querySelector(s),el=$('#boot');
const cur=$('#iCur'),ic=$('#iIc'),wal=$('#iWal'),coin=$('#iCoin'),rip=$('#iRip'),nm=$('#iNm'),hi=$('#iHi'),tk=$('#iTk'),go=$('#iGo'),wt=$('#iWt');
const OUT='cubic-bezier(.2,.8,.25,1)',IO='cubic-bezier(.65,0,.2,1)',CL=[322/512,306/512];
const calm=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches||!el.animate}catch(_){return true}};
const en=()=>root.lang==='en';
let kind=root.dataset.intro||'none',st='idle',run=[],used=new Set(),t0=0,b,W,H,u,S,fast=false,after=null,card=false,hid=[],tm=[],opened=false,cold=kind==='coin',setl=false;
// idle | wait (بانتظار البيانات) | play | card (بانتظار «ابدأ») | held (القفل ظاهر)
const G=k=>$('#iW'+k);
function size(){W=el.clientWidth||innerWidth;H=el.clientHeight||innerHeight;u=Math.min(W,430)/390;S=240*u;wal.style.width=wal.style.height=S+'px';ic.style.width=ic.style.height=96*u+'px'}
const tr=x=>`translate(${x.x}px,${x.y}px) scale(${x.w/S})`,ti=x=>`translate(${x.x}px,${x.y}px) scale(${x.w/(96*u)})`;
const mid=y=>({x:(W-S)/2,y:y-S/2,w:S});
const an=(e,kf,at,dur,ease='linear')=>{const a=e.animate(kf,{delay:at,duration:dur,easing:ease,fill:used.has(e)?'forwards':'both'});used.add(e);run.push(a);return a};
const show=(...e)=>e.forEach(x=>x.style.visibility='visible');
const later=(f,ms)=>tm.push(setTimeout(f,fast?0:Math.max(0,ms)));
function place(){const top=H*.07,ch=164*u,cy=top+104;return{top,cw:270*u,ch,cy,b:mid(cy+ch*.8+S*.28)}}
function clear(){tm.forEach(clearTimeout);tm=[];run.forEach(a=>a.cancel());run=[];used.clear();[cur,ic,wal,coin,nm,hi,tk,go].forEach(e=>e.style.visibility='hidden');wt.classList.remove('on')}
function bump(at){const t=tr(b),d=S*.035;
 an(wal,[{transform:t},{transform:`translate(${b.x-S*.015}px,${b.y+d}px) scale(1.03,.965)`,offset:.3},{transform:`translate(${b.x}px,${b.y-d*.5}px)`,offset:.65},{transform:t}],at,340,'ease-out');
 const r=S*.34,x=b.x+CL[0]*S-r/2,y=b.y+CL[1]*S-r/2;rip.style.width=rip.style.height=r+'px';
 an(rip,[{transform:`translate(${x}px,${y}px) scale(.2)`,opacity:.9},{transform:`translate(${x}px,${y}px) scale(1.5)`,opacity:0}],at,480,OUT)}
function drop(at){const cx=b.x+CL[0]*S,cy=b.y+CL[1]*S,fr=b.y-70*u,D=58*u,d=34/512*S/D;coin.style.width=coin.style.height=D+'px';show(coin);
 const T=(k,s,f)=>`translate(${cx-D/2}px,${fr+(cy-fr)*k-D/2}px) scale(${s}) scaleX(${f})`;
 an(coin,[{transform:T(0,1,1),opacity:0},{transform:T(.18,1,.12),opacity:1,offset:.25},{transform:T(.45,.92,1),offset:.5},{transform:T(.74,.7,.12),offset:.75},{transform:T(1,d,1),opacity:1}],at,520);
 an(G('Clasp'),[{opacity:0},{opacity:1}],at+510,10);an(coin,[{opacity:1},{opacity:0}],at+530,60);bump(at+500)}
function begin(){el.hidden=false;el.classList.remove('out');clear();size();t0=performance.now();st='wait';fast=false;card=false;opened=false;show(cur,wal);
 try{window.syncScroll?.()}catch(_){}
 an(G('Clasp'),[{opacity:0},{opacity:0}],0,1);
 if(kind==='first'){b=mid(H*.42);nm.style.top=b.y+S*.88+'px';
  an(wal,[{transform:`translate(${b.x+S*.06}px,${b.y+40}px) scale(.88)`,opacity:0},{transform:tr(b),opacity:1}],60,480,OUT);
  const fly=[{transform:'translateY(-330px)',opacity:0},{opacity:1,offset:.35},{transform:'translateY(14px)',offset:.78},{transform:'none',opacity:1}];
  an(G('Note'),fly,460,520,'ease-out');an(G('Card'),fly,680,520,'ease-out');an(G('Strap'),[{transform:'scaleX(.04)'},{transform:'scaleX(1)'}],1160,300,OUT)}
 else{b=place().b;an(wal,[{transform:`translate(${b.x+S*.06}px,${b.y+40}px) scale(.88)`,opacity:0},{transform:tr(b),opacity:1}],60,420,OUT)}
 wt.textContent=en()?'Loading…':'جارٍ التحميل…';wt.style.top=b.y+S*.92+'px';tm.push(setTimeout(()=>{if(st==='wait')wt.classList.add('on')},2600))}
// العملة ثم القفل: لا تنتظر البيانات، فالقفل نفسه ينتظرها
const LK=()=>{const e=$('#lock .lkLogo'),r=e?.getBoundingClientRect();return(!$('#lock').hidden||root.dataset.lk)&&r&&r.width>8?{e,x:r.left,y:r.top,w:r.width}:null};
function settle(){const g=LK();setl=true;if(!g){kind='logged';return open(false)}
 g.e.style.visibility='hidden';hid.push(g.e);ic.style.transform=ti(g);show(ic);an(wal,[{transform:tr(b)},{transform:tr(g)}],0,480,IO);an(cur,[{opacity:1},{opacity:0}],60,320);
 document.querySelectorAll('#lock>*:not(.lkLogo):not([hidden])').forEach((e,i)=>an(e,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],240+Math.min(i,5)*30,300,OUT));
 if(fast)run.forEach(x=>x.finish());later(()=>{hid.forEach(e=>e.style.visibility='');hid=[];clear();st='held';root.dataset.intro='lock';el.classList.add('out');el.hidden=true;try{window.syncScroll?.()}catch(_){}},620)}
function coinLock(){st='play';b=mid(H*.44);run.forEach(a=>a.cancel());run=[];used.clear();an(G('Clasp'),[{opacity:0},{opacity:0}],0,1);
 an(wal,[{transform:`translate(${b.x+S*.06}px,${b.y+40}px) scale(.88)`,opacity:0},{transform:tr(b),opacity:1}],40,380,OUT);drop(260);later(settle,980)}
function unlock(f){if(!cold||calm()){cold=false;if(st==='held'||st==='idle'){kind='off';st='idle';clear();el.hidden=true;root.dataset.intro='off'}return}
 cold=false;hid.forEach(e=>e.style.visibility='');hid=[];const g=LK(),lb=getComputedStyle($('#lock')).background;clear();if(!g){done();return}
 size();kind='logged';root.dataset.intro='logged';st='play';opened=false;fast=false;after=f||null;ic.style.zIndex=1;wal.style.zIndex=2;el.hidden=false;el.classList.remove('out');ic.style.transform=ti(g);wal.style.transform=tr(g);cur.style.background=lb;show(cur,ic,wal);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(st!=='play')return;opened=true;try{window.syncScroll?.()}catch(_){}const t=target();
  if(t){t.e.style.visibility='hidden';hid.push(t.e);an(wal,[{transform:tr(g)},{transform:tr(t)}],0,560,IO);an(ic,[{transform:ti(g)},{transform:ti(t)}],0,560,IO)}else{an(wal,[{opacity:1},{opacity:0}],0,220);an(ic,[{opacity:1},{opacity:0}],0,220)}
  an(cur,[{opacity:1},{opacity:0}],190,330);later(()=>{const f=after;after=null;try{f?.()}catch(_){}},140);later(()=>{ic.style.zIndex=wal.style.zIndex='';wal.style.transform='';cur.style.background='';done()},590)}))}
// الشعار الحقيقي الظاهر الآن في الصفحة
function target(){for(const q of ['#auth:not([hidden]) .lkLogo','.brand .lg']){const e=$(q),r=e?.getBoundingClientRect();if(r&&r.width>8&&r.top>=0&&r.top<H)return{e,x:r.left,y:r.top,w:r.width}}return null}
function open(shrink){st='play';opened=true;try{window.syncScroll?.()}catch(_){}const g=target(),dur=shrink?720:580;
 if(g){g.e.style.visibility='hidden';hid.push(g.e);ic.style.transform=ti(g);show(ic);an(wal,[{transform:tr(b)},{transform:tr(g)}],0,dur,IO)}
 else an(wal,[{opacity:1},{opacity:0}],0,220);
 let a;
 if(shrink&&g){const aw=$('#auth:not([hidden]) form');if(aw)an(aw,[{transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}],60,480,OUT);
  a=an(cur,[{left:0,top:0,width:W+'px',height:H+'px',borderRadius:'0px'},{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.w+'px',borderRadius:g.w*.223+'px'}],0,dur,IO);an(cur,[{opacity:1},{opacity:0}],dur-40,120)}
 else a=an(cur,[{transform:'none'},{transform:'translateY(-101%)'}],0,dur,IO);
 if(fast)run.forEach(x=>x.finish());
 later(()=>{const f=after;after=null;try{f?.()}catch(_){}},dur*.35);later(done,dur+(shrink?100:40))}
function done(){if(st==='idle')return;st='idle';hid.forEach(e=>e.style.visibility='');hid=[];clear();kind='off';el.classList.add('out');el.hidden=true;root.dataset.intro='off';try{window.syncScroll?.()}catch(_){}}
function welcome(name,at){card=true;const p=place(),E=en();hi.style.top=p.top+'px';
 hi.firstElementChild.textContent=E?(name?`You’re all set, ${name}`:'You’re all set'):(name?`حسابك جاهز يا ${name}`:'حسابك جاهز');
 hi.lastElementChild.textContent=E?'Five short steps to set it up':'هذه محفظتك، وبقيت خمس خطوات قصيرة';
 const ht=hi.firstElementChild;for(let f=28;f>=14;f-=2){ht.style.fontSize=f+'px';if(ht.scrollWidth<=ht.clientWidth)break}
 const d=new Date(),k=tk.children;k[0].textContent=E?'Mizaniyati':'ميزانيتي';k[1].textContent=name||(E?'My wallet':'محفظتي');k[2].textContent=E?new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric'}).format(d):`شهر ${d.getMonth()+1} · ${d.getFullYear()}`;
 go.textContent=E?'Start':'ابدأ';
 Object.assign(tk.style,{left:(W-p.cw)/2+'px',top:p.cy+'px',width:p.cw+'px',height:p.ch+'px'});for(let f=31;f>=13;f--){k[1].style.fontSize=f+'px';if(k[1].scrollWidth<=k[1].clientWidth)break}show(hi,tk,go);
 an(hi,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],at+60,420,OUT);
 an(tk,[{transform:`translateY(${p.ch*.95}px) scale(.55)`,opacity:0},{transform:`translateY(${p.ch*.8}px) scale(.6)`,opacity:1,offset:.12},{transform:'translateY(-10px) scale(1)',offset:.8},{transform:'none',opacity:1}],at,760,'ease-out');
 an(go,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],at+710,360,OUT);
 later(()=>{st='card';try{go.focus({preventScroll:true})}catch(_){}},at+1080);if(fast)run.forEach(x=>x.finish())}
function ready(o){
 if(kind==='none'||kind==='lock'&&st==='idle'&&calm()){if(!el.hidden&&!el.classList.contains('out')){el.classList.add('out');setTimeout(()=>{if(st==='idle')el.hidden=true},300)}kind='off';root.dataset.intro='off'}
 if(kind==='coin'||st==='held'||kind==='lock'){cold=false;if(kind==='coin'&&st!=='held'){if(o?.after)after=o.after;return}kind='off';st='idle';root.dataset.intro='off';clear();el.classList.add('out');el.hidden=true;try{o?.after?.()}catch(_){}return}
 if(o?.after)after=o.after;
 if(calm()){after=null;return}
 if(st==='idle'&&o&&'name' in o){kind='logged';root.dataset.intro='logged';begin()}
 if(st!=='wait'){if(st==='idle')after=null;return}
 st='play';wt.classList.remove('on');
 const el0=performance.now()-t0,first=kind==='first',at=Math.max(0,(first?1420:320)-el0);drop(at);
 try{localStorage.setItem('mz_intro','1')}catch(_){}
 if(o&&'name' in o)return welcome(o.name,at+740);
 if(first){nm.firstElementChild.textContent=en()?'Mizaniyati':'ميزانيتي';nm.lastElementChild.textContent=en()?'Your budget in one place':'دخلك ومصروفاتك في مكان واحد';show(nm);
  an(nm,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],at+380,380,OUT);an(nm,[{opacity:1},{opacity:0}],at+1460,220)}
 if(fast)run.forEach(x=>x.finish());
 later(()=>open(first),at+(first?1480:720))}
function hold(){if(kind==='coin'&&!calm()||st==='play'||st==='card')return;if(kind==='none'||kind==='off')return ready();if(calm()){kind='none';return ready()}if(st==='held')return;clear();st='held';el.classList.add('out');el.hidden=true}
function play(){if(calm()||st!=='idle')return;kind='logged';root.dataset.intro='logged';begin()}
go.onclick=e=>{e.stopPropagation();if(!card||st==='out')return;card=false;st='out';run.forEach(a=>a.finish());const o=[{opacity:1},{opacity:0}],h=tk.offsetHeight;an(hi,o,0,200);an(go,o,0,160);
 an(tk,[{transform:'none',opacity:1},{transform:`translateY(${h*.8}px) scale(.55)`,opacity:1,offset:.85},{transform:`translateY(${h*.8}px) scale(.55)`,opacity:0}],0,360,IO);later(()=>open(false),380)};
// كبسة على الشاشة تتخطى الحركة
el.addEventListener('click',()=>{if(kind==='none'||st==='idle'||st==='out')return;const w=tm;fast=true;run.forEach(a=>a.finish());if(kind==='coin'){if(!setl){w.forEach(clearTimeout);tm=[];settle()}return}if(card){st='card';return}if(st==='play'){w.forEach(clearTimeout);tm=[];opened?(()=>{const f=after;after=null;f?.();done()})():open(false)}});
addEventListener('resize',()=>{if(st==='wait'){const f=fast;begin();fast=f;if(f)run.forEach(a=>a.finish())}});
if(calm()&&kind!=='none'){kind='none';root.dataset.intro='none'}
if(kind==='first'||kind==='again'||kind==='logged')begin();else if(kind==='coin'){begin();coinLock()}
return{ready,hold,play,unlock,opened:()=>opened,busy:()=>st!=='idle'&&st!=='held'&&!opened,on:()=>st!=='idle'&&st!=='held',get state(){return kind+'/'+st}}
})();
