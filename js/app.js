/* ميزانيتي — منطق التطبيق / app logic */
{
const $=s=>document.querySelector(s);
const {MON,DAYEN}=window.MZ_I18N;
const EN=window.MZ_I18N.EN;
let LANG=(()=>{try{const v=localStorage.getItem('mz_lang');if(v==='en'||v==='ar')return v}catch(_){}return /^ar/i.test(navigator.language||'ar')?'ar':'en'})();
const AR=/[\u0600-\u06FF]/,mon=m=>MON[(+m-1+12)%12]||m;
const PATS=[
 [/^كل التصنيفات \((\d+)\)$/,(x,n)=>`All categories (${n})`],
  [/^شهر (\d{1,2}) · (\d{4})( ▾)?$/,(x,m,y,a)=>`${mon(m)} · ${y}${a||''}`],
 [/^شهر (\d{1,2})$/,(x,m)=>mon(m)],
 [/^(.+?) · الاستلام في شهر (\d{1,2}) · (\d{4})$/,(x,a,m,y)=>`${trT(a)??a} · payout in ${mon(m).toLowerCase()} · ${y}`],
 [/^(.+?) · شهر (\d{1,2}) · (\d{4})$/,(x,a,m,y)=>`${trT(a)??a} · ${mon(m)} · ${y}`],
 [/^بنود سنة (\d{4})$/,(x,y)=>`Items for ${y}`],[/^تصنيفات المصروفات (\d{4})$/,(x,y)=>`Spending categories ${y}`],[/^تصنيفات الدخل \((\d+)\)$/,(x,n)=>`Income categories (${n})`],[/^تصنيفات الدخل (\d{4})$/,(x,y)=>`Income categories ${y}`],
 [/^(دُفع|استُلم) (اليوم|أمس)$/,(x,a,b)=>`${EN[a]} ${b==='اليوم'?'today':'yesterday'}`],
 [/^(الأحد|الإثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت) (\d{1,2}\/\d{1,2}(?:\/\d{4})?)$/,(x,d,t)=>`${DAYEN[d]} ${t}`],
 [/^(\d{1,2}:\d{2}) (ص|م)$/,(x,t,a)=>`${t} ${a==='ص'?'AM':'PM'}`],
 [/^(دُفع|استُلم) (.+)$/,(x,a,b)=>`${EN[a]} ${trT(b)??b}`],
 [/^(.+) لسنة (\d{4})$/,(x,a,y)=>`${trT(a)??a} for ${y}`],
 [/^حذف سنة (\d{4})$/,(x,y)=>`Delete year ${y}`],
 [/^صافي المتبقي في (\d{4}) \(شهر (\d{1,2}) فقط\)$/,(x,y,m)=>`Net remaining in ${y} (${mon(m).toLowerCase()} only)`],
 [/^صافي المتبقي في (\d{4})(.*)$/,(x,y,r)=>`Net remaining in ${y}${r.replace(/أشهر/g,'months').replace(/شهر/g,'month')}`],
 [/^محجوزة لمصاريف شهر (\d{1,2})$/,(x,m)=>`reserved for ${mon(m).toLowerCase()} spending`],
 [/^أهلاً(?: (.+))?، لنجهّز ميزانيتك$/,(x,n)=>`Welcome${n?' '+n:''}, let's set up your budget`],
 [/^(.+) · الحساب$/,(x,e)=>`${e} · Account`],
 [/^متوقعة من راتب شهر (\d{1,2})( [+−])?$/,(x,m,p)=>`expected from ${mon(m).toLowerCase()} salary${p||''}`],
 [/^من راتب شهر (\d{1,2})( [+−])?$/,(x,m,p)=>`from ${mon(m).toLowerCase()} salary${p||''}`],
 [/^آخر نسخة: (.+)$/,(x,d)=>`Last backup: ${trT(d)??d}`],
 [/^بدأ شهر (\d{1,2}) · (\d{4})$/,(x,m,y)=>`${mon(m)} · ${y} has started`],
 [/^(\d+) بند$/,(x,n)=>`${n} items`],
 [/^(\d+) (دقائق|دقيقة|ساعة)$/,(x,n,u)=>`${n} ${u==='ساعة'?'hour':'minutes'}`],
 [/^\+ (.+)$/,(x,a)=>{const t=trT(a);return t==null?null:'+ '+t}],
 [/^اكتب مبلغ «(.+)»\.$/,(x,a)=>`Enter the amount for “${a}”.`],
 [/^أُضيفت سنة (\d{4})(.*)$/,(x,y)=>`Year ${y} added`],
 [/^سيتم استبدال كل بياناتك الحالية بمحتوى النسخة \((\d+) تسجيل، بتاريخ ([^)]*)\)\. متابعة؟$/,(x,n,d)=>`All your current data will be replaced with the backup (${n} entries, dated ${d}). Continue?`],
 [/^مبلغ السحب أكبر من رصيد الصندوق \((.+)\)$/,(x,a)=>`Withdrawal is larger than the fund balance (${a})`],
 [/^(.+) · أشهر: (.+)$/,(x,a,b)=>`${trT(a)??a} · months: ${b.replace(/،/g,',')}`],
 [/^أشهر: (.+)$/,(x,b)=>`Months: ${b.replace(/،/g,',')}`],
 [/^حذف «(.+)»؟ لا تُحذف البنود الثابتة ولا التسجيلات\.$/,(x,a)=>`Delete “${a}”? Fixed items and entries are not deleted.`],
 [/^جمعية (\d+)$/,(x,n)=>`Circle ${n}`],
 [/^القسط مربوط بالبند الثابت «(.+)»: تعليمه هنا أو في البنود الثابتة نفس الشيء\.$/,(x,a)=>`Linked to the fixed item “${a}”. Marking it here or in Fixed items is the same.`],
];
function trT(t){if(!t||!AR.test(t))return null;let r=EN[t];if(r!=null)return r;
 for(const[re,f]of PATS){const m=t.match(re);if(m){const v=f(...m);if(v!=null)return v}}
 if(t.includes(' · ')){const ps=t.split(' · ').map(x=>x.trim());const o=ps.map(x=>AR.test(x)?trT(x):x);if(o.some((x,i)=>x!=null&&x!==ps[i]))return o.map((x,i)=>x??ps[i]).join(' · ')}
 return null}
function trS(s){const t=s.trim();const r=trT(t);return r==null?null:s.replace(t,r)}
const TA=['placeholder','aria-label','title'];
function trAttrs(x){for(const a of TA){const v=x.getAttribute?.(a);if(v&&AR.test(v)){const r=trS(v);if(r!=null){const o=AORIG.get(x)||{};o[a]=v;AORIG.set(x,o);x.setAttribute(a,r)}}}}
const ORIG=new WeakMap(),AORIG=new WeakMap();
function trNode(n){if(LANG!=='en'||!n)return;
 if(n.nodeType===3){if(n.parentElement?.closest('script,style,[data-notr]'))return;const v=trS(n.nodeValue);if(v!=null&&v!==n.nodeValue){ORIG.set(n,n.nodeValue);n.nodeValue=v}return}
 if(n.nodeType!==1||n.closest?.('[data-notr]'))return;trAttrs(n);
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let x;while(x=w.nextNode()){if(x.nodeType===3)trNode(x);else if(!x.closest('[data-notr]'))trAttrs(x)}}
let MO=null;
function untr(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let x;while(x=w.nextNode()){if(x.nodeType===3){if(ORIG.has(x)){x.nodeValue=ORIG.get(x);ORIG.delete(x)}}else{const o=AORIG.get(x);if(o){for(const[a,v]of Object.entries(o))x.setAttribute(a,v);AORIG.delete(x)}}}}
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG==='en'?'ltr':'rtl';document.title=LANG==='en'?'Mizaniyati':'ميزانيتي';
 if(LANG==='en'){trNode(document.body);if(!MO){MO=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'||m.type==='attributes')trNode(m.target);else m.addedNodes.forEach(trNode)}})}MO.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TA})}
 else{if(MO)MO.disconnect();untr()}}
function setLang(l,save=true){if(l===LANG)return;try{localStorage.setItem('mz_lang',l)}catch(_){}
 try{if(typeof W!=='undefined'&&W&&typeof wizRead==='function')wizRead()}catch(_){}
 LANG=l;applyLang();try{onLangChange()}catch(_){}
 try{document.body.animate([{opacity:.55},{opacity:1}],{duration:220,easing:'ease-out'})}catch(_){}
 if(save){try{if(db&&cfg)db.doc('cfg/main').update({lang:l})}catch(_){}}}

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const N=n=>`<span class="num">${esc(nf.format(Math.round((+n||0)*1000)/1000))}</span>`;
const TYPES={sal:'راتب ثابت',ext:'دخل إضافي',exp:'مصروف ثابت'};
const ICATS=['توصيل إضافي','عمل حر','مكافأة أو حافز','هدية نقدية','بيع أغراض','استرداد مبلغ','أخرى'];
const KN={exp:'مصروف',inc:'دخل',sav:'ادخار'};
const ROUTES=['home','fixed','log','year','more','savings','jamiya','prefs','backup','sec','look','account','privacy','terms','feedback','quick'];
const ALLM=[1,2,3,4,5,6,7,8,9,10,11,12];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const K=(y,m)=>`${y}-${String(m).padStart(2,'0')}`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const enDig=v=>String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.');
document.addEventListener('input',ev=>{const t=ev.target;if(!t||t.tagName!=='INPUT')return;const im=t.getAttribute('inputmode');if(im!=='decimal'&&im!=='numeric'&&t.type!=='number')return;
 const v=t.value,n=enDig(v);if(n===v)return;let p=null;try{p=t.selectionStart}catch(_){}t.value=n;try{if(p!=null)t.setSelectionRange(p,p)}catch(_){}},true);
const SAFEID=/^[\w-]{1,80}$/;
function normTx(x){if(!x||typeof x!=='object')return null;const k=x.k;if(k!=='exp'&&k!=='inc'&&k!=='sav')return null;const y=+x.y,m=+x.m;if(!Number.isInteger(y)||y<2000||y>2200||!Number.isInteger(m)||m<1||m>12)return null;
 const o={...x,k,y,m,amount:+x.amount||0};if(o.cat!=null)o.cat=String(o.cat).slice(0,80);if(o.note!=null)o.note=String(o.note).slice(0,500);if(o.ts!=null)o.ts=+o.ts||0;return o}
function normCfg(c){if(!c||typeof c!=='object'||Array.isArray(c))return null;const o={...c};const P={};
 for(const[y,p]of Object.entries(c.periods&&typeof c.periods==='object'?c.periods:{})){if(!/^\d{4}$/.test(y)||!p||typeof p!=='object')continue;
  const ms=[...new Set((Array.isArray(p.months)?p.months:[]).map(Number).filter(m=>Number.isInteger(m)&&m>=1&&m<=12))].sort((a,b)=>a-b);
  P[y]={...p,months:ms,items:Array.isArray(p.items)?p.items.filter(i=>i&&typeof i==='object').map(i=>{if(i.was===undefined)return i;const{was,...r}=i,w=(Array.isArray(was)?was:[]).filter(w=>w&&Number.isInteger(w.to)&&w.to>=1&&w.to<=11&&Number.isFinite(+w.amount)).map(w=>({to:w.to,amount:+w.amount})).sort((a,b)=>a.to-b.to);return w.length?{...r,was:w}:r}):[],caps:Array.isArray(p.caps)?p.caps.filter(i=>i&&typeof i==='object'):[]};
  if(p.icats!==undefined)P[y].icats=Array.isArray(p.icats)?p.icats.filter(i=>i&&typeof i==='object').map(i=>({id:SAFEID.test(String(i.id||''))?String(i.id):uid(),name:String(i.name??'').slice(0,80)})):undefined;if(P[y].icats===undefined)delete P[y].icats}
 o.periods=P;if(o.lang!=null&&o.lang!=='ar'&&o.lang!=='en')delete o.lang;
 o.quick=(Array.isArray(c.quick)?c.quick:[]).filter(q=>q&&typeof q==='object'&&SAFEID.test(String(q.id||''))&&(q.k==='exp'||q.k==='inc')&&String(q.name||'').trim()).slice(0,30).map(q=>({id:String(q.id),k:q.k,name:String(q.name).trim().slice(0,40),amt:Math.max(0,+q.amt||0),cat:String(q.cat||'').slice(0,80)}));o.qHide=c.qHide===true;return o}
function normPaid(v){const o={ids:[],at:{},amt:{}};if(!v||typeof v!=='object')return o;
 o.ids=(Array.isArray(v.ids)?v.ids:[]).map(String).filter(i=>SAFEID.test(i));
 for(const f of['at','amt'])if(v[f]&&typeof v[f]==='object')for(const[i,n]of Object.entries(v[f]))if(SAFEID.test(i)&&n!=null&&n!==''&&isFinite(+n))o[f][i]=+n;return o}
const toNum=s=>{s=String(s??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫٬,،]/g,'.').replace(/[^\d.\-]/g,'');const p=s.indexOf('.');if(p>=0)s=s.slice(0,p+1)+s.slice(p+1).replace(/\./g,'');const n=parseFloat(s);return isFinite(n)?Math.round(n*1000)/1000:NaN};
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const p2=n=>String(n).padStart(2,'0');
const whenTxt=ts=>{if(!ts)return null;const d=new Date(ts),n=new Date(),z=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),df=Math.round((z(n)-z(d))/864e5);return{day:df===0?'اليوم':df===1?'أمس':`${DAYS[d.getDay()]} ${p2(d.getDate())}/${p2(d.getMonth()+1)}${d.getFullYear()!==n.getFullYear()?'/'+d.getFullYear():''}`,tm:(h=>`${h%12||12}:${p2(d.getMinutes())} ${h<12?'ص':'م'}`)(d.getHours())}};
const dtLocal=ts=>{const d=new Date(ts||Date.now());return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`};
const sum=a=>a.reduce((t,x)=>t+(+x.amount||0),0);

let db=null,dl=null,dict=null,cfg=null,cfgOk=false,tx=[],paid={},err='';
let S={route:'home',y:null,m:null,f:'all',yy:null,py:null,lc:''};
const SAVEBAR='<div class="savebar"><div><span>لديك تغييرات غير محفوظة</span><button class="btn" data-act="undo">تراجع</button><button class="btn p" data-act="save">حفظ</button></div></div>';
let D=null,dirty=false,form=null,qtxt='';
const PAL={green:['أخضر','#0b765c','#4fd1ac','#14a483','#14a483','#e3f5ef','#12302a','#0c7a5f'],sky:['سماوي','#0b6f8c','#6fd3ee','#129fc6','#129fc6','#e2f4f9','#10303a','#0b7593'],blue:['أزرق','#2558c4','#8fb2ff','#2f6fe4','#2f6fe4','#e7efff','#17264a','#2f6fe4'],purple:['بنفسجي','#5546d6','#b3a9ff','#6b5cf0','#6b5cf0','#eeebff','#231f4a','#6b5cf0'],burgundy:['عنابي','#a8335a','#f2a0bd','#c2416b','#c2416b','#fbe9ef','#3a1a27','#c2416b'],orange:['برتقالي','#a14e0e','#ffb27a','#e07a2e','#e07a2e','#fdf0e4','#3a2513','#a8520f'],graphite:['رمادي أنيق','#46505e','#c3cbd6','#5f6b7a','#5f6b7a','#eceef1','#23272d','#5f6b7a']};
const PALOLD={navy:'green',royal:'blue',black:'graphite',petrol:'green',olive:'green'};
let theme={color:'green',mode:'auto'};
let lookDirty=false,savedTheme=null;
function applyTheme(t,keep=true){if(t&&PALOLD[t.color])t={...t,color:PALOLD[t.color]};theme={color:PAL[t?.color]?t.color:'green',mode:['light','dark'].includes(t?.mode)?t.mode:'auto'};const p=PAL[theme.color],st=document.documentElement.style;
 [['--aL',1],['--aD',2],['--hL',3],['--hD',4],['--sL',5],['--sD',6],['--bD',7],['--tc',3]].forEach(([k,i])=>st.setProperty(k,p[i]));try{document.querySelector('meta[name=theme-color]')?.setAttribute('content',p[3])}catch(_){}
 if(theme.mode==='auto')delete document.documentElement.dataset.m;else document.documentElement.dataset.m=theme.mode;
 if(keep){savedTheme={...theme};try{localStorage.setItem('mz_theme',JSON.stringify(theme));localStorage.setItem('mz_tc',p[3])}catch(_){}}}
try{applyTheme(JSON.parse(localStorage.getItem('mz_theme')||'null'))}catch(_){applyTheme(null)}
let edOpen=null,openIt=new Set(),actId=null;let reo=false,lastMv=null,csort=(()=>{try{return localStorage.getItem('mz_csort')||'near'}catch(_){return 'near'}})();
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
let sec=null,secOk=false,locked=true,pinBuf='',tries=0,waitTill=0,pinFails=0;
const PINK=()=>'mz_pinf_'+(user?.uid||'');
function pinLoad(){try{const v=JSON.parse(localStorage.getItem(PINK())||'{}');pinFails=+v.n||0;tries=pinFails%5;waitTill=Math.max(waitTill,+v.w||0);if(waitTill>Date.now()){const t=$('#lkMsg');if(t)t.textContent='محاولات كثيرة. انتظر 30 ثانية.';setTimeout(()=>{const t=$('#lkMsg');if(t)t.textContent='';drawDots()},waitTill-Date.now()+50)}}catch(_){}}
function pinSave(){try{localStorage.setItem(PINK(),JSON.stringify({n:pinFails,w:waitTill}))}catch(_){}}
function pinClear(){pinFails=0;tries=0;waitTill=0;try{localStorage.removeItem(PINK())}catch(_){}}
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch(_){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(_){}}};
async function hashPin(pin,salt){const e=new TextEncoder();const k=await crypto.subtle.importKey('raw',e.encode(pin),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(salt),iterations:150000,hash:'SHA-256'},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const afterMs=()=>(sec?.after??5)*60000;

/* ---------- data helpers ---------- */
const years=()=>cfg?Object.keys(cfg.periods||{}).map(Number).sort((a,b)=>a-b):[];

const CURS=[['JOD','دينار أردني','د.أ'],['SAR','ريال سعودي','ر.س'],['AED','درهم إماراتي','د.إ'],['KWD','دينار كويتي','د.ك'],['QAR','ريال قطري','ر.ق'],['EGP','جنيه مصري','ج.م'],['USD','دولار أمريكي','$'],['EUR','يورو','€'],['OTHER','عملة أخرى','']];
const curOf=o=>{const c=o?.cur||{code:'JOD'};if(c.code==='OTHER')return{code:'OTHER',sym:(c.sym||'').trim()};const f=CURS.find(x=>x[0]===c.code)||CURS[0];return{code:f[0],sym:f[2]}};
const cuH=(o=cfg)=>{const c=curOf(o);return c.sym?`<small class="cu"${c.code==='OTHER'?' data-notr':''}>${esc(c.sym)}</small>`:''};
const curGuess=()=>{const l=(navigator.languages||[navigator.language||''])[0]||'';const r=(l.split('-')[1]||'').toUpperCase();return{SA:'SAR',AE:'AED',KW:'KWD',QA:'QAR',EG:'EGP',US:'USD',DE:'EUR',FR:'EUR',IT:'EUR',ES:'EUR',NL:'EUR',BE:'EUR',AT:'EUR',IE:'EUR',PT:'EUR',FI:'EUR',GR:'EUR'}[r]||'JOD'};
const curOpts=v=>CURS.map(([k,n,s])=>`<option value="${k}" ${v===k?'selected':''}>${n}${s?' ('+s+')':''}</option>`).join('');
const isSal=o=>o?.inc?.mode!=='free',isFx=o=>o?.hasFx!==false;
const per=y=>cfg?.periods?.[y];
const IM=()=>cfg?.inc?.mode==='free'?'free':'sal',PAY=()=>cfg?.inc?.pay==='start'?'start':'end',HFX=()=>cfg?.hasFx!==false;
const itOn=i=>!(i.type==='exp'&&!HFX())&&!(i.type==='sal'&&IM()==='free');
const anyFx=()=>years().some(y=>(per(y)?.items||[]).some(i=>itOn(i)&&(i.months||[]).length));
const allYM=()=>years().flatMap(y=>(per(y).months||[]).slice().sort((a,b)=>a-b).map(m=>[y,m]));
function pickYM(){const L=allYM();if(!L.length){S.y=null;return}
 if(S.y!=null&&L.some(([y,m])=>y===S.y&&m===S.m))return;
 const d=new Date(),t=d.getFullYear()*12+d.getMonth()+1;let best=L[0];
 for(const ym of L)if(ym[0]*12+ym[1]<=t)best=ym;[S.y,S.m]=best}
let landed=null; /* the calendar month we already brought the person to */
const ymNow=()=>{const d=new Date();return d.getFullYear()*12+d.getMonth()};
const busyNow=()=>!!form||!!document.querySelector('.ov:not([hidden])')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&!!$('#view')?.contains(document.activeElement);
function newMonth(had){const t=ymNow(),y=Math.floor(t/12),m=t%12+1,ok=allYM().some(([a,b])=>a===y&&b===m);
 if(landed===null){landed=ok||had?t:-1;return}
 if(landed===t||!ok||!['home','fixed','log'].includes(S.route)||busyNow())return;
 const first=landed===-1;landed=t;if(S.y===y&&S.m===m)return;S.y=y;S.m=m;
 if(!first)setTimeout(()=>toast(LANG==='en'?`${new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(new Date(y,m-1,1))} has started`:`بدأ شهر ${m} · ${y}`),50)}
const monthTick=()=>{if(landed!==null&&landed!==ymNow()&&!document.hidden&&!locked&&cfg&&!busyNow()&&['home','fixed','log'].includes(S.route))render()};
document.addEventListener('visibilitychange',monthTick);addEventListener('pageshow',monthTick);setInterval(monthTick,3000);
const amtAt=(i,m)=>{const w=(i.was||[]).find(w=>m<=w.to);return w?w.amount:+i.amount||0};
/* the open question «from which month?»: null when there is nothing earlier to protect */
const wasFr=new Map();
function wasQ(i,y){const old=(cfg?.periods?.[y]?.items||[]).find(x=>x.id===i.id),nw=toNum(i.amount);if(!old||!(nw>0)||!(+old.amount>0)||nw===+old.amount)return null;
 const nd=new Date(),cur=YM(nd.getFullYear(),nd.getMonth()+1),lt=Math.max(0,...(i.was||[]).map(w=>w.to)),ms=(i.months||[]).filter(m=>m>lt).sort((a,b)=>a-b);if(y!==nd.getFullYear()||!ms.some(m=>YM(y,m)<cur))return null;
 const op=ms.slice(1);if(!op.length)return null;const c=wasFr.get(i.id),df=op.find(m=>YM(y,m)>=cur)??op[op.length-1];return{old:+old.amount,nw,op,first:ms[0],lt,fr:c==='all'||op.includes(c)?c:df}}
const wasNext=(i,y)=>{const q=wasQ(i,y);return q&&q.fr!=='all'?[...(i.was||[]),{to:q.fr-1,amount:q.old}]:i.was||[]};
const wasTxt=(i,y)=>wasNext(i,y).map(w=>LANG==='en'?`${nf.format(w.amount)} until ${mon(w.to)}`:`${nf.format(w.amount)} حتى شهر ${w.to}`).join(LANG==='en'?', ':'، ');
function wasBox(i,y){const en=LANG==='en',q=wasQ(i,y),n=v=>`<b class="num">${esc(nf.format(v))}</b>`,sm=m=>en?mon(m):`شهر ${m}`;
 return (q?`<label class="wq5"><span>${en?`From which month is it ${n(q.nw)}?`:`من أي شهر صار المبلغ ${n(q.nw)}؟`}</span><select class="in" data-wfr="${esc(i.id)}">${q.op.map(m=>`<option value="${m}" ${q.fr===m?'selected':''}>${en?`From ${mon(m)}`:`من شهر ${m}`}</option>`).join('')}<option value="all" ${q.fr==='all'?'selected':''}>${q.lt?(en?`From ${mon(q.first)} (fix a mistake)`:`من شهر ${q.first} (تصحيح خطأ)`):(en?'The whole year (fix a mistake)':'كل السنة (تصحيح خطأ)')}</option></select><small>${q.fr==='all'?(en?'Months already filled in will change too.':'ستتغيّر الأشهر السابقة أيضاً.'):en?`Up to ${mon(q.fr-1)} it stays ${n(q.old)}.`:`حتى ${sm(q.fr-1)} يبقى ${n(q.old)}.`}</small></label>`:'')
 +(i.was||[]).map((w,k)=>`<div class="wh5"><span>${en?`${n(w.amount)} until ${mon(w.to)}`:`${n(w.amount)} حتى شهر ${w.to}`}</span><button type="button" class="lnk" data-act="delwas" data-id="${esc(i.id)}" data-k="${k}">${en?'Remove':'حذف'}</button></div>`).join('')}
const wasDraw=(i,y)=>{const n=document.querySelector(`[data-wbx="${CSS.escape(i.id)}"]`);if(n)n.innerHTML=wasBox(i,y)};
function calc(y,m){const p=per(y)||{items:[]};const ov=paid[K(y,m)]?.amt||{};const items=(p.items||[]).filter(i=>(i.months||[]).includes(m)&&itOn(i)).map(i=>ov[i.id]!=null&&ov[i.id]!==''?{...i,amount:+ov[i.id],base:amtAt(i,m),ov:true}:i.was?{...i,amount:amtAt(i,m)}:i);
 const pd=new Set(pids(K(y,m)));const t=tx.filter(e=>e.y===y&&e.m===m);
 const sal=sum(items.filter(i=>i.type==='sal')),ext=sum(items.filter(i=>i.type==='ext')),fexp=sum(items.filter(i=>i.type==='exp'));
 const vinc=sum(t.filter(e=>e.k==='inc')),vexp=sum(t.filter(e=>e.k==='exp')),sav=sum(t.filter(e=>e.k==='sav'));
 const tinc=sal+ext+vinc,texp=fexp+vexp,rec=sum(items.filter(i=>i.type!=='exp'&&pd.has(i.id)))+vinc,pexp=sum(items.filter(i=>i.type==='exp'&&pd.has(i.id)))+vexp;
 return{items,pd,t,sal,ext,fexp,vinc,vexp,sav,tinc,texp,net:tinc-texp-sav,rec,pexp,unpaid:texp-pexp,bal:rec-pexp-sav}}
/* the income categories of a year; a year that never had its own list starts from the common seven */
const icOf=p=>Array.isArray(p?.icats)?p.icats:ICATS.slice(0,-1).map((name,i)=>({id:'ic'+i,name}));
/* what the entry form offers: the year's own saved list */
const catList=(k,y)=>{const p=per(y);return[...new Set([...(k==='exp'?p?.caps||[]:icOf(p)).map(c=>String(c.name||'').trim()).filter(n=>n&&n!=='أخرى'),'أخرى'])]};
const shN=n=>LANG==='en'&&EN[n]?EN[n]:n;
function caps(y,m){const p=per(y)||{};const c=calc(y,m);const ex=c.t.filter(e=>e.k==='exp');
 const L=(p.caps||[]).filter(x=>x.name).map(x=>({name:x.name,amount:+x.amount||0,spent:sum(ex.filter(e=>(e.cat||'').trim()===x.name.trim()))}));
 return{L,other:c.vexp-L.reduce((a,x)=>a+x.spent,0),cap:L.reduce((a,x)=>a+x.amount,0),capped:sum(L.filter(x=>x.amount>0).map(x=>({amount:x.spent}))),spent:c.vexp}}
/* what was really received, paid and saved in a month */
const actOf=c=>{const g=t=>sum(c.items.filter(i=>i.type===t&&c.pd.has(i.id)));const sal=g('sal'),ext=g('ext'),fexp=g('exp');return{sal,ext,fexp,vinc:c.vinc,vexp:c.vexp,sav:c.sav,tinc:sal+ext+c.vinc,texp:fexp+c.vexp,net:sal+ext+c.vinc-fexp-c.vexp-c.sav}};
const nowYM=()=>{const d=new Date();return YM(d.getFullYear(),d.getMonth()+1)};
/* accumulated since the opening balance: earlier months as they really were, this one (and any still to come) as expected */
function cumE(y,m){const ch=chain(y,m);if(!ch)return null;const c=calc(y,m);if(ch.first)return ch.prevBal+(ch.md==='sal'&&ch.pa==='start'?c.vinc-c.vexp-c.sav:c.net);
 const[py,pm]=prevYM(y,m);return(YM(py,pm)<nowYM()?ch.prevBal:cumE(py,pm))+c.net}
const near=(a,b)=>Math.abs(a-b)<.0005;
/* a: so far, e: expected; ca/ce: accumulated */
/* what was left before the first of these months comes in first, so the lines add up to the balance */
function sumOf(y,ms){const K9=['sal','ext','fexp','vinc','vexp','sav','tinc','texp','net'],z=()=>Object.fromEntries(K9.map(k=>[k,0])),e=z(),a=z(),op=openInfo();let L=ms.slice().sort((p,q)=>p-q),ch=null,nofx=false;if(op)L=L.filter(m=>chain(y,m));if(!L.length)L=ms;
 for(const m of L){const c=calc(y,m),o=actOf(c),h=op?chain(y,m):null,sk=h&&h.first&&h.md==='sal'&&h.pa==='start';if(sk&&L.length===1)nofx=true;for(const[t,x]of[[e,c],[a,o]]){const f=sk?{sal:0,ext:0,fexp:0,vinc:x.vinc,vexp:x.vexp,sav:x.sav,tinc:x.vinc,texp:x.vexp,net:x.vinc-x.vexp-x.sav}:x;K9.forEach(k=>t[k]+=f[k])}}
 const f=L[0];ch=op&&f?chain(y,f):null;const fut=!!f&&YM(y,f)>nowYM()&&!a.tinc&&!a.texp&&!a.sav,r={e,a,fut,nofx,k:null};if(!ch)return{...r,ce:e.net,ca:a.net};
 const[py,pm]=ch.first?[0,0]:prevYM(y,f),ka=ch.prevBal,ke=ch.first||YM(py,pm)<nowYM()?ka:cumE(py,pm);e.tinc+=ke;a.tinc+=ka;return{...r,k:{e:ke,a:ka,first:ch.first,y:py,m:pm},ce:ke+e.net,ca:ka+a.net}}
function sumRows(o,year){const en=LANG==='en',{e,a,k}=o,free=IM()==='free',li=(t,v,c='')=>`<li class="${c}"><span>${t}</span>${N(v)}</li>`;
 const kl=!k?'':k.first?(en?'Starting balance':'رصيد البداية'):year?(en?`Left from ${k.y}`:`المتبقي من ${k.y}`):(en?`Left from ${mon(k.m)}`:`المتبقي من شهر ${k.m}`);
 return `<ul class="rows">${k?`<li data-notr><span>${kl}</span>${N(k.a)}</li>`:''}${free||o.nofx?'':li('الراتب الثابت',a.sal)}${(free&&!e.ext)||o.nofx?'':li(free?'الدخل الثابت':'الدخل الإضافي الثابت',a.ext)}${li('الإيرادات المتغيرة',a.vinc)}${li('إجمالي الدخل',a.tinc,'t')}${HFX()&&!o.nofx?li('المصروفات الثابتة',a.fexp):''}${li('المصروفات المتغيرة',a.vexp)}${li('إجمالي المصروفات',a.texp,'t')}${li('الادخار',a.sav,'s')}<li class="g ${o.ca<0?'ng':''}"><span data-notr>${en?'Net':'الصافي'}</span>${N(o.ca)}</li>${k?`<li class="own" data-notr><span>${year?(en?`${o.y} only`:`صافي ${o.y} فقط`):(en?`${mon(o.m)} only`:`صافي شهر ${o.m} فقط`)}</span>${N(a.net)}</li>`:''}</ul>`}
/* the only place for the plan: from what is in hand to the end of the year */
function yearExp(y,Y,o){const en=LANG==='en',nd=new Date(),cy=nd.getFullYear();if(y<cy||!o.k)return '';const now=nowYM(),fut=y>cy,R=Y.r.filter(x=>YM(y,x.m)>=now),A=R.map(actOf),S1=(k,f)=>R.reduce((t,x,i)=>t+f(x,A[i]),0),inn=S1(0,(x,a)=>x.sal+x.ext-a.sal-a.ext),out=S1(0,(x,a)=>x.fexp-a.fexp);if(!inn&&!out)return '';const b=fut?o.k.e:o.ca;
 return `<details class="card yexp" data-notr><summary><span>${en?'Expected by the end of the year':'المتوقع لنهاية السنة'}</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><ul class="rows"><li><span>${fut?(en?'Expected at the start of the year':'المتوقع عند بداية السنة'):(en?'You have now':'الرصيد الحالي')}</span>${N(b)}</li><li><span>${en?'Fixed income still to come':'دخل ثابت لم يُستلم بعد'}</span>${N(inn)}</li><li><span>${en?'Fixed expenses still to pay':'مصروفات ثابتة لم تُدفع بعد'}</span>${N(-out)}</li><li class="t"><span>${en?'Expected by the end of the year':'المتوقع لنهاية السنة'}</span>${N(b+inn-out)}</li></ul><p class="mut">${en?'Before the variable expenses of the coming months.':'قبل احتساب المصروفات المتغيرة للأشهر القادمة.'}</p></details>`}
function yearCalc(y){const ms=(per(y)?.months||[]).slice().sort((a,b)=>a-b);const r=ms.map(m=>({m,...calc(y,m)}));
 const S2=k=>r.reduce((a,x)=>a+x[k],0);return{r,sal:S2('sal'),ext:S2('ext'),vinc:S2('vinc'),tinc:S2('tinc'),fexp:S2('fexp'),vexp:S2('vexp'),texp:S2('texp'),sav:S2('sav'),net:S2('net')}}
function openInfo(){const o=cfg?.open;if(!o||!/^\d{4}-\d{2}$/.test(o.ym||''))return null;const[y,m]=o.ym.split('-').map(Number);return{y,m,amt:toNum(o.amount)||0,sav:toNum(o.sav)||0,note:o.savNote||''}}
const YM=(y,m)=>y*12+m,prevYM=(y,m)=>m===1?[y-1,12]:[y,m-1],nextYM=(y,m)=>m===12?[y+1,1]:[y,m+1];
let chC=null;
function chain(y,m){const o=openInfo();if(!o||YM(y,m)<YM(o.y,o.m))return null;chC=chC||{};const k=y+'-'+m;if(chC[k])return chC[k];
 const c=calc(y,m),first=YM(y,m)===YM(o.y,o.m);let r;
 const md=IM(),pa=PAY(),nd=new Date(),cur=YM(nd.getFullYear(),nd.getMonth()+1);
 const act=cc=>sum(cc.items.filter(i=>i.type!=='exp'&&cc.pd.has(i.id)))-sum(cc.items.filter(i=>i.type==='exp'&&cc.pd.has(i.id))),rcv=cc=>sum(cc.items.filter(i=>i.type!=='exp'&&cc.pd.has(i.id)));
 if(first){r={first,md,pa,fromSal:0,carry:0,base:o.amt,prevBal:o.amt};if(md==='free'){r.fin=rcv(c);r.fx=c.fexp;r.base=o.amt+r.fin-r.fx}}
 else{const[py,pm]=prevYM(y,m),pr=chain(py,pm);r={first,md,pa,py,pm,carry:pr.avail,prevBal:pr.bal};
  if(md==='free'){r.fin=rcv(c);r.fx=c.fexp;r.fromSal=r.fin-r.fx}
  else if(pa==='start'){const past=YM(y,m)<cur;r.est=!past;r.fromSal=past?act(c):c.sal+c.ext-c.fexp}
  r.base=r.fromSal+r.carry}
 const live=md==='sal'&&pa==='end';if(live){const U=f=>sum(c.items.filter(i=>f(i)&&!c.pd.has(i.id))),past=YM(y,m)<cur,uo=U(i=>i.type==='exp'),ui=U(i=>i.type!=='exp'),us=U(i=>i.type==='sal'),pr=first?null:chain(...prevYM(y,m));
  r.est=YM(y,m)>cur;r.start=first?o.amt:r.est?pr.endE:pr.bal;r.hold=past||r.est?0:Math.max(0,uo-(us>0||!c.items.some(i=>i.type==='sal')?ui:0));r.fxn=act(c)-r.hold;r.carry=first?0:r.start;
  if(!first&&!r.est){const a=act(calc(r.py,r.pm));r.sl=a;r.rm=r.start-a}
  r.base=r.start+r.fxn;r.endE=r.start+act(c)+(past?0:ui-uo)+c.vinc-c.vexp-c.sav}
 r.avail=r.base+c.vinc-c.vexp-c.sav;r.pool=r.base+c.vinc-c.sav;r.bal=r.prevBal+c.rec-c.pexp-c.sav;
 if(first&&md==='sal'&&pa==='start'){r.bal=r.prevBal+c.vinc-c.vexp-c.sav}
 r.reserve=first&&md==='sal'&&pa==='start'?0:live?r.hold:sum(c.items.filter(i=>i.type==='exp'&&!c.pd.has(i.id)));
 return chC[k]=r}
const savTotal=()=>sum(tx.filter(e=>e.k==='sav'))+(openInfo()?.sav||0);
function jam(){const j=cfg?.jam;if(!j||!j.start||!j.end)return null;const[sy,sm]=j.start.split('-').map(Number),[ey,em]=j.end.split('-').map(Number);const L=[];
 for(let y=sy,m=sm;y*12+m<=ey*12+em;m===12?(y++,m=1):m++){const it=(per(y)?.items||[]).find(i=>i.name.trim()===(j.item||'').trim()&&(i.months||[]).includes(m));L.push({y,m,it,ok:!!(it&&pids(K(y,m)).includes(it.id))})}
 const done=L.filter(x=>x.ok).length;return{j,L,done,paidAmt:done*(+j.inst||0),total:L.length*(+j.inst||0)}}

/* ---------- writes ---------- */
const wq={};
function write(path,fn){wq[path]=(wq[path]||Promise.resolve()).catch(()=>{}).then(fn);return wq[path].catch(e=>{toast(e?.code==='quota_exceeded'?'المساحة ممتلئة، تعذّر الحفظ.':'تعذّر الحفظ، حاول مرة أخرى.');throw e})}
const pend={},pendT={};
function pids(k){return pend[k]?[...pend[k].ids]:(paid[k]?.ids||[])}
function pat(k){return pend[k]?pend[k].at:(paid[k]?.at||{})}
async function tapPaid(y,m,id){const k=K(y,m),ts=+pat(k)[id]||0;
 if(!pids(k).includes(id)||(ts&&Date.now()-ts<10000))return togglePaid(y,m,id); /* a mark made a moment ago comes off at once */
 const en=LANG==='en',i=calc(y,m).items.find(x=>x.id===id),nm=i?.name||'',inc=i&&i.type!=='exp',w=ts?whenTxt(ts):null,ch=chain(y,m),bal=ch&&!(ch.first&&ch.md==='sal'&&ch.pa==='start');
 const L=en?[`Set “${nm}” back to not ${inc?'received':'paid'}?`,(w?`You marked it ${inc?'received':'paid'} on ${new Date(ts).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}. That time will be erased`:'It will show as not '+(inc?'received':'paid'))+(bal?(inc?' and the amount leaves your balance.':' and the amount returns to your balance.'):'.')]
  :[`هل تريد إعادة «${nm}» إلى غير ${inc?'مستلَم':'مدفوع'}؟`,(w?`سجّلت ${inc?'استلامه':'دفعه'} ${w.day}، ${w.tm}. سيُحذف وقت ${inc?'الاستلام':'الدفع'}`:`سيظهر أنه لم ${inc?'يُستلم':'يُدفع'}`)+(bal?(inc?' ويُخصم المبلغ من رصيدك.':' ويعود المبلغ إلى رصيدك.'):'.')];
 const p=$('#cfMsg');p.classList.add('two5');const ok=await ask(L.join('\n'),en?(inc?'Yes, not received':'Yes, not paid'):(inc?'نعم، لم يُستلم':'نعم، لم يُدفع'),en?(inc?'Keep as received':'Keep as paid'):(inc?'إبقاؤه مستلَماً':'إبقاؤه مدفوعاً'));p.classList.remove('two5');
 if(ok&&pids(k).includes(id))return togglePaid(y,m,id)}
function togglePaid(y,m,id){const k=K(y,m);const st=new Set(pids(k)),at={...pat(k)};if(st.has(id)){st.delete(id);delete at[id]}else{st.add(id);at[id]=Date.now()}pend[k]={ids:st,at};render();
 clearTimeout(pendT[k]);pendT[k]=setTimeout(()=>flushPaid(k),450);return Promise.resolve()}
async function flushPaid(k){const snap=pend[k];if(!snap)return;const body={ids:[...snap.ids],at:snap.at,amt:paid[k]?.amt||{}};
 try{await write('paid/'+k,()=>db.doc('paid/'+k).set(body));if(pend[k]===snap)delete pend[k]}catch(_){delete pend[k];render()}}
addEventListener('pagehide',()=>{for(const k of Object.keys(pend)){clearTimeout(pendT[k]);flushPaid(k)}});

/* ---------- ui helpers ---------- */

let undoT=0,undoE=0;function hideUndo(){clearTimeout(undoT);undoE=0;$('#undo').hidden=true}
document.addEventListener('visibilitychange',()=>{if(undoE&&Date.now()>=undoE)hideUndo();if(ttE&&Date.now()>=ttE){ttE=0;$('#toast').hidden=true}});addEventListener('hashchange',()=>{if(undoE)hideUndo()});
async function delTx(id){const x=tx.find(v=>v.id===id);if(!x)return;const data={...x};delete data.id;
 try{await write('tx/'+id,()=>db.doc('tx/'+id).delete())}catch(_){return}
 const lab=`${x.k==='sav'?(x.amount<0?(LANG==='en'?'Withdrawal':'سحب'):(LANG==='en'?'Deposit':'إيداع')):((LANG==='en'&&EN[x.cat])||x.cat||KN[x.k])} · ${nf.format(Math.abs(+x.amount||0))}`;
 const b=$('#undo');$('#undoT').textContent=LANG==='en'?`Deleted: ${lab}`:`تم حذف «${lab}»`;
 const ub=$('#undoB');ub.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px;margin-inline-end:5px"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>'+(LANG==='en'?'Undo':'تراجع');
 $('#toast').hidden=true;b.hidden=false;clearTimeout(undoT);undoE=Date.now()+5000;undoT=setTimeout(hideUndo,5000);
 ub.onclick=async()=>{clearTimeout(undoT);b.hidden=true;try{await write('tx/'+id,()=>db.doc('tx/'+id).set(data));toast(LANG==='en'?'Entry restored':'تمت استعادة التسجيل')}catch(_){}}}
let tt,ttE=0;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);ttE=Date.now()+2600;tt=setTimeout(()=>{ttE=0;e.hidden=true},2600)}
$('#toast').addEventListener('click',()=>{clearTimeout(tt);ttE=0;$('#toast').hidden=true});

function choose(title,text,opts){return new Promise(r=>{$('#chsT').textContent=title;$('#chsP').textContent=text||'';const o=$('#chsO');o.innerHTML='';
 opts.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`${esc(x.t)}${x.s?`<small>${esc(x.s)}</small>`:''}`;b.onclick=()=>done(i);o.appendChild(b)});
 $('#chs').hidden=false;const done=v=>{$('#chs').hidden=true;r(v)};$('#chsX').onclick=()=>done(-1)})}
function editAmt(title,cur,base,isOv){return new Promise(r=>{$('#amdT').textContent=title;$('#amdP').textContent=isOv?`${LANG==='en'?'Original amount':'المبلغ الأصلي'}: ${nf.format(+base||0)}`:'';$('#amdI').value=String(+cur||0);$('#amdE').textContent='';$('#amdR').hidden=!isOv;$('#amd').hidden=false;setTimeout(()=>$('#amdI').select(),50);
 const done=v=>{$('#amd').hidden=true;r(v)};$('#amdX').onclick=()=>done(undefined);$('#amdR').onclick=()=>done(null);
 $('#amdOk').onclick=()=>{const v=toNum($('#amdI').value);if(!(v>=0)){$('#amdE').textContent=LANG==='en'?'Enter a valid amount':'اكتب مبلغاً صحيحاً';return}done(v)}})}

function ask(msg,ok='تأكيد',no='إلغاء'){return new Promise(r=>{$('#cfMsg').textContent=msg;$('#cfOk').textContent=ok;$('#cfNo').textContent=no;$('#cf').hidden=false;
 const done=v=>{$('#cf').hidden=true;$('#cfOk').onclick=$('#cfNo').onclick=null;r(v)};$('#cfOk').onclick=()=>done(true);$('#cfNo').onclick=()=>done(false)})}
const ml=(y,m)=>`شهر ${m} · ${y}`;
let rq=0;function render(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;draw();syncScroll();paintAv();if(!$('#um').hidden)openUM()})}

/* ---------- views ---------- */
const V={};
function reviewInfo(){const d=new Date(),y=d.getFullYear(),m=d.getMonth()+1;if(!per(y)?.months?.includes(m)||cfg.reviewed===K(y,m))return null;const c=calc(y,m);if(!c.items.length)return null;return{y,m,n:c.items.length,exp:c.fexp,inc:c.sal+c.ext}}
/* where the available amount comes from */
function srcLive(ch){const en=LANG==='en',P=ch.pm&&(en?mon(ch.pm):`شهر ${ch.pm}`),z=x=>Math.abs(x)<.0005;
 let t=ch.first?(en?`Starting balance ${N(ch.start)}`:`رصيد البداية ${N(ch.start)}`):ch.est?(en?`Expected to carry over from ${P}: ${N(ch.start)}`:`متوقع تدويره من ${P}: ${N(ch.start)}`):ch.start<0?(en?`Shortfall from ${P}: ${N(-ch.start)}`:`عجز من ${P}: ${N(-ch.start)}`):(en?`Carried over from ${P}: ${N(ch.start)}`:`مُدوَّر من ${P}: ${N(ch.start)}`);
 if(!z(ch.fxn))t+=ch.fxn>0?(en?` + ${N(ch.fxn)} from this month's fixed items`:` + ${N(ch.fxn)} من البنود الثابتة لهذا الشهر`):(en?` − ${N(-ch.fxn)} for this month's obligations`:` − ${N(-ch.fxn)} لالتزامات هذا الشهر`);
 if(!ch.first&&!ch.est&&ch.sl>0&&ch.rm>0)t+=`<span class="ks2">${en?`${N(ch.rm)} left + ${N(ch.sl)} from ${P} salary and income after obligations`:`${N(ch.rm)} متبقي + ${N(ch.sl)} من راتب ودخل ${P} بعد الالتزامات`}</span>`;
 return `<span data-notr>${t}</span>`}
/* items of the month that just ended and were never marked: they are not in what was carried over */
function pendInfo(){const d=new Date(),[y,m]=prevYM(d.getFullYear(),d.getMonth()+1),o=openInfo();if(!o||YM(y,m)<YM(o.y,o.m)||cfg.pmOk===K(y,m)||!per(y)?.months?.includes(m))return null;const ch=chain(y,m);if(ch.first&&ch.md==='sal'&&ch.pa==='start')return null;const c=calc(y,m),n=c.items.filter(i=>!c.pd.has(i.id)).length;return n?{y,m,n}:null}
function pendHTML(){const q=pendInfo();if(!q)return '';const en=LANG==='en',n=q.n;return `<div class="note pmn" data-notr><span>${en?`${n} ${n===1?'item':'items'} from ${mon(q.m)} ${n===1?'is':'are'} not marked, so ${n===1?'it is':'they are'} not in your balance.`:`${n===1?'بقي بند واحد':n===2?'بقي بندان':n<11?`بقيت ${n} بنود`:`بقي ${n} بنداً`} من شهر ${q.m} دون تعليم، ولم ${n===1?'يُحسب':n===2?'يُحسبا':'تُحسب'} في رصيدك.`}</span><span class="pma"><button type="button" class="btn sm" data-act="pmgo">${en?'Review':'مراجعة'}</button><button type="button" class="lnk sm" data-act="pmok">${en?'Hide':'إخفاء'}</button></span></div>`}
/* fixed income minus fixed expenses, marked or not */
function fixLine(y,ms){const L=ms.map(m=>calc(y,m)),i=sum(L.map(c=>({amount:c.sal+c.ext}))),x=sum(L.map(c=>({amount:c.fexp})));if(!i&&!x)return '';const en=LANG==='en',d=i-x;return `<div class="fxl" data-notr><span>${d<0?(en?'Shortfall in fixed items':'العجز في البنود الثابتة'):(en?'Left from fixed items':'الفائض من البنود الثابتة')}<small>${en?`Expected: ${N(i)} fixed income − ${N(x)} fixed expenses`:`متوقع: ${N(i)} دخل ثابت − ${N(x)} مصروفات ثابتة`}</small></span>${N(d)}</div>`}
const UP='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',DN='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
function fxBars(c){const inI=c.items.filter(i=>i.type!=='exp'),exI=c.items.filter(i=>i.type==='exp');const P=L=>L.filter(i=>c.pd.has(i.id));
 const row=(ic,cls,t,L,verb,col)=>{const tot=sum(L),done=sum(P(L)),r=tot?done/tot:0;return `<div class="fb"><div class="h"><span class="${cls}">${ic}${t}</span><span class="amt">${N(done)} / ${N(tot)}</span></div><div class="bar"><i style="width:${r*100}%;background:${col}"></i></div><small>${verb} ${N(P(L).length)} من ${N(L.length)} · المتبقي ${N(tot-done)}</small></div>`};
 return (inI.length?row(UP,'fin','الاستلام',inI,'استُلم','var(--ok)'):'')+(exI.length?row(DN,'fout','الدفع',exI,'دُفع','var(--paybar)'):'')}
V.home=()=>{const rv=reviewInfo();const c=calc(S.y,S.m),cp=caps(S.y,S.m),st=savTotal(),goal=+cfg.goal||0;
 const fxN=c.items.length,fxD=c.items.filter(i=>c.pd.has(i.id)).length;
 const lb=cfg.lastBackup;const old=(lb||cfg.created)?(Date.now()-new Date(lb||cfg.created).getTime())>30*864e5:!lb;
 const rec=c.t.filter(e=>e.k!=='sav').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,5);
 return `${verBanner()}${rv?`<section class="rvb"><div class="rvh"><span class="rvi"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></span><div><b>بدأ ${esc(ml(rv.y,rv.m))}</b><p>راجِع البنود الثابتة والسقوف قبل بدء التسجيل: ${N(rv.n)} بنداً بمجموع ${N(rv.exp)} مصروفات و${N(rv.inc)} دخل.</p></div></div><div class="acts" style="margin-top:10px"><button class="btn p" data-act="rvgo">مراجعة البنود</button><button class="btn" data-act="rvok">البنود صحيحة</button></div></section>`:''}${pendHTML()}${old?`<div class="note"><span>${lb?'مرّ أكثر من شهر على آخر نسخة احتياطية.':'لم تنزّل أي نسخة احتياطية بعد.'}</span><a class="btn sm" href="#backup" style="display:inline-flex;align-items:center;text-decoration:none;color:var(--warn);border-color:var(--warn);background:transparent">نزّل نسخة الآن</a></div>`:''}
 ${(()=>{const ch=chain(S.y,S.m);const bal=ch?ch.bal:c.bal,av=ch?ch.avail:c.net,pool=ch?ch.pool:c.net+c.vexp,r=pool>0?Math.max(0,Math.min(1,av/pool)):0;const[ny,nm]=nextYM(S.y,S.m);
 const crr=!ch?'':ch.carry>0?` + ${N(ch.carry)} <span>مُدوَّرة</span>`:ch.carry<0?` − ${N(-ch.carry)} <span>عجز من الشهر السابق</span>`:'';
 const src=!ch?'':ch.md==='free'?[ch.first?`<span>رصيد البداية</span> ${N(openInfo().amt)}`:ch.carry<0?`<span>عجز من الشهر السابق</span> ${N(-ch.carry)}`:`${N(ch.carry)} <span>مُدوَّرة</span>`,ch.fin>0?` + ${N(ch.fin)} <span>دخل ثابت مستلم</span>`:'',ch.fx>0?` − ${N(ch.fx)} <span>التزامات هذا الشهر</span>`:''].join(''):ch.pa==='end'?srcLive(ch):ch.first?`<span>رصيد البداية</span> ${N(openInfo()?.amt||0)}`:ch.pa==='start'?`${N(ch.fromSal)} <span>${ch.est?'متوقعة من راتب هذا الشهر':'من راتب هذا الشهر'}</span>${crr}`:'';
 return `${myName()?`<p class="hi" data-notr>${(h=>LANG==='en'?(h<12?'Good morning':h<18?'Good afternoon':'Good evening'):(h<12?'صباح الخير':'مساء الخير'))(new Date().getHours())}${LANG==='en'?', ':'، '}${esc(firstName(myName()))}</p>`:''}<section class="hero"><svg class="wmk" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="40" width="88" height="56" rx="12"/><path d="M104 54H82a13 13 0 0 0 0 26h22"/><circle cx="84" cy="67" r="3" fill="currentColor"/><path d="M28 40l40-9a5 5 0 0 1 6 4l1 5"/><path d="M60 33l24 2a5 5 0 0 1 5 5v0"/></g></svg><div class="hrow"><div class="hmain"><p class="lbl">الرصيد الحالي</p><p class="big ${bal<0?'neg':''}"><span id="hBal">${N(bal)}</span>${cuH()}</p></div><div class="hring" style="--p:${Math.round(r*100)}" aria-hidden="true"><span><b class="num">${Math.round(r*100)}%</b><small>متاح</small></span></div></div>${ch&&ch.reserve>0?(Math.min(ch.reserve,bal)>0?`<p class="rsv" id="hRsv">منها ${N(Math.min(ch.reserve,bal))} <span>محجوزة لالتزامات هذا الشهر</span></p>`:''):''}
 <div class="kp k1"><div class="kav"><div class="kr"><small>المتاح للصرف</small><span><b id="hAvail" class="${av<0?'ng':''}">${N(av)}</b><small class="of"> من ${N(pool)}</small></span></div><div class="kb"><i style="width:${r*100}%"></i></div>${src?`<small class="ks" id="hSrc">${src}</small>`:''}</div>`})()}</div>
 <div class="qa"><button data-add="exp">+ مصروف</button><button data-add="inc">+ دخل</button><button data-add="sav">+ ادخار</button></div></section>
 ${rv?'':tipHTML('home')}<div class="lrows tl3">${(()=>{const ex=c.items.filter(i=>i.type==='exp'),inn=c.items.filter(i=>i.type!=='exp'),P=L=>L.filter(i=>c.pd.has(i.id)),en=LANG==='en';
  const ico={i:'<path d="M12 5v14M5 12l7 7 7-7"/>',e:'<path d="M12 19V5M5 12l7-7 7 7"/>',s:'<path d="M4 10h16v9H4zM8 10V7a4 4 0 0 1 8 0v3"/>'};
  const tile=(k,href,ttl,val,sub,p)=>`<a class="tl ${k}" href="${href}"><span class="tli" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15">${ico[k]}</svg></span><span class="tlt">${ttl}</span><b class="tlv">${N(val)}</b>${sub?`<small class="tls" data-notr>${sub}</small><span class="tlb" aria-hidden="true"><i style="width:${Math.round(Math.max(0,Math.min(1,p))*100)}%"></i></span>`:''}</a>`;
  const fi=inn.length?(en?`Got ${P(inn).length} of ${inn.length}`:`استُلم ${N(P(inn).length)} من ${N(inn.length)}`):'',fe=ex.length?(en?`Paid ${P(ex).length} of ${ex.length}`:`دُفع ${N(P(ex).length)} من ${N(ex.length)}`):'';
  return tile('i',inn.length?'#fixed':'#log','الدخل',c.rec,fi,inn.length?P(inn).length/inn.length:0)+tile('e',ex.length?'#fixed':'#log','المصروفات',c.pexp,fe,ex.length?P(ex).length/ex.length:0)+tile('s','#savings','الادخار',st,goal?(en?`of goal ${N(goal)}`:`من هدف ${N(goal)}`):'',goal?st/goal:0)})()}</div>
 ${quickHTML()}
 <div class="grid two hs">
 <section class="sec"><div class="sh"><h2>تصنيفات المصروفات</h2>${csortBar(cp.L.length)}</div>${capsHTML(cp,S.capAll?0:3)}${S.capAll&&cp.L.length>3?'<button class="lnk" data-capall="0">عرض أقل</button>':''}</section>
 <section class="sec"><div class="sh"><h2>آخر التسجيلات</h2><a class="lnk sm" href="#log">السجل<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a></div>${rec.length?rec.map(e=>txRow(e)).join(''):emptyIll('لا توجد تسجيلات لهذا الشهر بعد','سجّل أول مصروف أو دخل من الأزرار أعلاه.')}</section>
 </div>
 <section class="sec">${(()=>{const M={...sumOf(S.y,[S.m]),m:S.m};return `<button class="srow" data-msum="1" aria-expanded="${!!S.sumOpen}"><span>ملخص الشهر</span><span class="sv"><span>صافي</span> ${N(M.ca)}<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg></span></button>${S.sumOpen?sumRows(M)+fixLine(S.y,[S.m]):''}`})()}${S.sumOpen?`${catBars(c)}<a class="lnk" href="#year">الملخص السنوي<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a>`:''}</section>`};


function icsCard(){const o=D,sal=isSal(o),pay=o?.inc?.pay==='start'?'start':'end',fx=isFx(o),c=curOf(o);
 const opt=(act,v,cur,t,sub)=>`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${cur===v}"><span class="rd" aria-hidden="true"></span><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
 return `<section class="card ics"><h2>الدخل والعملة</h2>
 <p class="wq" style="margin-top:4px">نوع الدخل</p><div class="wch two">${opt('pmode','sal',sal?'sal':'free','راتب شهري ثابت','')}${opt('pmode','free',sal?'sal':'free','دخل غير ثابت','')}</div>
 ${sal?`<p class="wq">موعد الراتب</p><div class="wch two">${opt('ppay','start',pay,'أول الشهر','يغطي مصاريف الشهر نفسه')}${opt('ppay','end',pay,'آخر الشهر','يغطي مصاريف الشهر التالي')}</div>`:''}
 <div class="swr"><span><b>لدي التزامات شهرية ثابتة</b><small>${fx?'تُحجز من المتاح للصرف حتى تدفعها.':'متوقفة: لا تظهر ولا تُحسب في الميزانية.'}</small></span><button type="button" class="tgl" role="switch" aria-checked="${fx}" data-act="pfx" aria-label="لدي التزامات شهرية ثابتة"></button></div>
 <label class="f" for="pCur">العملة</label><select class="in" id="pCur">${curOpts(c.code)}</select>
 ${c.code==='OTHER'?`<label class="f" for="pCurS">رمز العملة</label><input class="in" id="pCurS" data-v="cu|sym" maxlength="6" value="${esc(c.sym)}" placeholder="مثال: ل.ل">`:''}
 </section>`}
async function pCurChange(t){const v=t.value,old=curOf(D).code;if(v===old)return;const nm=(CURS.find(x=>x[0]===v)||[])[1]||'';
 const ok=await ask(LANG==='en'?`Change the currency to ${EN[nm]||nm}?\nYour amounts won't be converted. Only the currency symbol changes, and the numbers stay the same.`:`تغيير العملة إلى ${nm}؟\nلن تُحوَّل المبالغ المسجلة، سيتغير رمز العملة فقط وتبقى الأرقام كما هي.`,LANG==='en'?'Change':'تغيير',LANG==='en'?'Cancel':'إلغاء');
 if(!ok){t.value=old;return}D.cur=v==='OTHER'?{code:'OTHER',sym:''}:{code:v};dirty=true;render()}
function roList(L,lk){return `<div class="rol">${L.map((x,i)=>`<div class="ro ${lastMv===x.id?'hl':''}" data-ro="${lk}|${esc(x.id)}"><span class="grip" data-grip title="اسحب لتغيير الترتيب" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><span class="rn">${esc(x.name||(lk==='it'?'بند جديد':'تصنيف جديد'))}</span><span class="ra">${lk==='icat'?'':lk==='cap'&&!(toNum(x.amount)>0)?'<small>بدون سقف</small>':N(+toNum(x.amount)||0)}</span><button class="rb" data-act="mv" data-lk="${lk}" data-id="${esc(x.id)}" data-dir="-1" aria-label="نقل للأعلى" ${i===0?'disabled':''}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M6 15l6-6 6 6"/></svg></button><button class="rb" data-act="mv" data-lk="${lk}" data-id="${esc(x.id)}" data-dir="1" aria-label="نقل للأسفل" ${i===L.length-1?'disabled':''}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg></button></div>`).join('')}</div><p class="rohint">اسحب من المقبض أو استخدم الأسهم، ثم احفظ التغييرات.</p>`}
function sortCaps(L){const r=x=>x.amount?x.spent/x.amount:-1,lf=x=>x.amount?x.amount-x.spent:-Infinity;const A=[...L];
 if(csort==='near')A.sort((a,b)=>r(b)-r(a));else if(csort==='spent')A.sort((a,b)=>b.spent-a.spent);else if(csort==='left')A.sort((a,b)=>lf(b)-lf(a));return A}
function csortBar(n){return n>1?`<label class="csel" title="ترتيب التصنيفات"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg><select data-csort aria-label="ترتيب التصنيفات">${[['near','الأقرب للسقف'],['spent','الأعلى صرفاً'],['left','الأكثر متبقياً'],['mine','ترتيبي']].map(([k,t])=>`<option value="${k}" ${csort===k?'selected':''}>${t}</option>`).join('')}</select></label>`:''}
function capsHTML(cp,lim){if(!cp.L.length&&!cp.spent)return '<p class="empty">لا توجد تصنيفات لهذه السنة. أضفها من الإعدادات.</p>';
 const SL=sortCaps(cp.L),more=lim&&SL.length>lim;return (more?SL.slice(0,lim):SL).map(x=>{if(!x.amount)return `<div class="cap"><div class="h"><span class="cn">${esc(x.name)}</span><span class="cv">${N(x.spent)}</span></div><small class="cs">بدون سقف</small></div>`;const r=x.spent/x.amount;const cls=r>1?'cov':r>=.8?'cnr':'';const left=x.amount-x.spent;
 const st=r>1?`تجاوزت السقف بـ ${N(-left)}`:r>=.8?`قاربت السقف · متبقٍ ${N(left)}`:`متبقٍ ${N(left)}`;
 return `<div class="cap ${cls}"><div class="h"><span class="cn">${esc(x.name)}</span><span class="cv">${N(x.spent)} / ${N(x.amount)}</span></div><div class="bar"><i style="width:${Math.min(r,1)*100}%"></i></div><small class="cs">${st}</small></div>`}).join('')
 +(more?`<button class="lnk" data-capall="1">كل التصنيفات (${SL.length})<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></button>`:(cp.other>0?`<div class="cap"><div class="h"><span class="cn">أخرى</span><span class="cv">${N(cp.other)}</span></div><small class="cs">بتصنيف غير موجود في القائمة</small></div>`:'')
 +`<ul class="rows">${cp.cap>0?`<li><span>ضمن السقوف</span><span>${N(cp.capped)} / ${N(cp.cap)}</span></li>${cp.spent-cp.capped>.0005?`<li><span>بدون سقف</span><span>${N(cp.spent-cp.capped)}</span></li>`:''}`:''}<li class="t"><span>المجموع</span><span>${N(cp.spent)}</span></li></ul>`)}
const IED='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"><path d="M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4"/></svg>';
const IDL='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const FXI='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/></svg>';
const ICS={exp:'<path d="M12 5v14M6 13l6 6 6-6"/>',inc:'<path d="M12 19V5M6 11l6-6 6 6"/>',sav:'<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"/>'};

const emptyIll=(t,sub,btn)=>`<div class="emp"><svg class="ill" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" style="fill:var(--illbg)"/><g fill="none" style="stroke:var(--illfg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 44l30-6a4 4 0 0 1 5 3l2 7"/><path d="M58 40l20 2a4 4 0 0 1 4 4v4"/><rect x="28" y="48" width="64" height="42" rx="9"/><path d="M92 58H76a10 10 0 0 0 0 20h16"/><circle cx="78" cy="68" r="2.6" style="fill:var(--illfg)"/><path d="M33 53h54" stroke-dasharray="3 4" opacity=".6"/></g><circle cx="98" cy="30" r="4" style="fill:var(--illdot)"/><circle cx="22" cy="88" r="3.5" style="fill:var(--illdot)"/></svg><b>${t}</b>${sub?`<p>${sub}</p>`:''}${btn||''}</div>`;
function ytipShow(b){if(!b)return;const t=$('#ytip');if(!t)return;document.querySelectorAll('.yc.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
 const[m,i,e]=b.dataset.yc.split('|').map(Number),en=LANG==='en',n=i-e;
 {const q=(t,v,c)=>`<span><small>${t}</small><b class="num ${c}">${esc(nf.format(Math.round(v*1000)/1000))}</b></span>`;t.innerHTML=`<b class="ym">${en?mon(m):`شهر ${m}`}</b><div class="y3">${q(en?'Income':'الدخل',i,'ti')}${q(en?'Expenses':'المصروفات',e,'te')}${q(en?'Net':'الصافي',n,'')}</div>`}}
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-yc]');if(b)ytipShow(b)});
new MutationObserver(()=>{const t=document.getElementById('ytip');if(t&&!t.dataset.on){t.dataset.on=1;const c=document.querySelector('.yc.cu')||[...document.querySelectorAll('.yc:not(.fu)')].pop()||document.querySelector('.yc');ytipShow(c)}}).observe(document.documentElement,{childList:true,subtree:true});
function ychart(y,Y){if(!Y.r.length)return '';const nd=new Date(),cur=YM(nd.getFullYear(),nd.getMonth()+1);const mx=Math.max(1,...Y.r.map(x=>Math.max(x.tinc,x.texp)));
 return `<section class="card"><h2>الدخل والمصروفات لكل شهر</h2><div class="ych" role="img" aria-label="رسم الدخل والمصروفات لكل شهر">${Y.r.map(x=>{const k=YM(y,x.m);return `<button type="button" data-yc="${x.m}|${x.tinc}|${x.texp}" aria-label="${x.m}" class="yc ${k>cur?'fu':k===cur?'cu':''}"><div class="yb"><i class="bi" style="height:${x.tinc/mx*100}%"></i><i class="be" style="height:${x.texp/mx*100}%"></i></div><small class="num">${x.m}</small></button>`}).join('')}</div><div class="ytip" id="ytip" data-notr aria-live="polite"></div>
 <div class="ylg"><span><i class="bi"></i>الدخل</span><span><i class="be"></i>المصروفات</span><span class="yn">اضغط على أي شهر لعرض أرقامه</span></div></section>`}
function savChart(){const o=openInfo(),L=tx.filter(e=>e.k==='sav');if(!o&&!L.length)return '';const nd=new Date();let end=YM(nd.getFullYear(),nd.getMonth()+1);
 L.forEach(e=>{end=Math.max(end,YM(e.y,e.m))});let st=o?YM(o.y,o.m):Math.min(...L.map(e=>YM(e.y,e.m)));L.forEach(e=>{st=Math.min(st,YM(e.y,e.m))});st=Math.max(st,end-11);
 const P=[];for(let k=st;k<=end;k++){const y=Math.floor((k-1)/12),m=k-y*12;const v=(o&&YM(o.y,o.m)<=k?o.sav:0)+sum(L.filter(e=>YM(e.y,e.m)<=k));P.push({m,v})}
 if(P.length<2)return '';const g=+cfg.goal||0,mx=Math.max(1,g,...P.map(p=>p.v)),mn=Math.min(0,...P.map(p=>p.v)),W=300,H=110,X=i=>i/(P.length-1)*W,Yv=v=>H-6-(v-mn)/(mx-mn)*(H-16);
 const d=P.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Yv(p.v).toFixed(1)}`).join(' ');
 return `<section class="card"><h2>نمو الادخار</h2>${g?`<p class="sgl"><span>الهدف</span> ${N(g)}</p>`:''}<svg class="sch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="رسم نمو صندوق الادخار">${g?`<line x1="0" x2="${W}" y1="${Yv(g)}" y2="${Yv(g)}" class="gl"/>`:''}<path d="${d} L${W} ${H} L0 ${H}Z" class="ar"/><path d="${d}" class="ln"/></svg><div class="sxl">${P.map(p=>`<small class="num">${p.m}</small>`).join('')}</div></section>`}
function catBars(c){const T={};c.t.filter(e=>e.k==='exp').forEach(e=>{const k=(e.cat||'بدون تصنيف').trim();T[k]=(T[k]||0)+(+e.amount||0)});const A=Object.entries(T).sort((a,b)=>b[1]-a[1]);const tot=A.reduce((s,x)=>s+x[1],0);
 if(!A.length)return '';return `<div class="cbars"><p class="cbh">توزيع المصروفات المتغيرة</p>${A.map(([k,v])=>`<div class="cap"><div class="h"><span>${esc(k)}</span><span>${N(v)} · <span class="num">${Math.round(v/tot*100)}%</span></span></div><div class="bar"><i style="width:${v/tot*100}%"></i></div></div>`).join('')}</div>`}
function txRow(e,compact){const wd=e.k==='sav'&&e.amount<0;const sign=e.k==='exp'||wd?'−':'+';const ic=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">${ICS[e.k]}</svg>`;const ttl=e.k==='sav'?(wd?'سحب من الصندوق':'إيداع في الصندوق'):(e.cat||KN[e.k]);const w=whenTxt(e.ts);const id=esc(e.id);
 return `<div class="tx"><button class="txm" data-tx="${id}"><span class="dot ${esc(e.k)}">${ic}</span><span class="nm"><b>${esc(ttl)}</b>${e.note?`<small>${esc(e.note)}</small>`:''}<small class="wh">${w?(compact?'':`<span>${esc(w.day)}</span>`)+`<span class="tm">${esc(w.tm)}</span>`:`<span>${esc(ml(e.y,e.m))}</span>`}</small></span><span class="a ${e.k==='sav'?(wd?'wd':'dep'):e.k}"><span class="num">${sign}${esc(nf.format(Math.abs(+e.amount||0)))}</span></span></button></div>`}
V.fixed=()=>{const c=calc(S.y,S.m);const AT=pat(K(S.y,S.m)),wa=id=>whenTxt(AT[id]);const g=(t,f)=>{const L=c.items.filter(f).sort((a,b)=>c.pd.has(a.id)-c.pd.has(b.id));return L.length?`<section class="card"><h2>${t}</h2>${L.map(i=>{const on=c.pd.has(i.id);
 return `<div class="itw"><button class="it ${on?'on':''} ${+i.amount?'':'z'}" data-paid="${esc(i.id)}" aria-pressed="${on}"><span class="ck">${on?'✓':''}</span><span class="nm"><b>${esc(i.name)}</b>${on?`<small class="wh"><span>${i.type==='exp'?'دُفع':'استُلم'}${wa(i.id)?' '+esc(wa(i.id).day):''}</span>${wa(i.id)?`<span class="tm">${esc(wa(i.id).tm)}</span>`:''}</small>`:''}${i.jid&&!JW.test(i.name)?'<small class="jt5">جمعية</small>':''}</span><span style="text-align:end">${N(i.amount)}${i.ov?`<small class="ovt">معدّل</small>`:''}</span></button><button class="ame" data-ame="${esc(i.id)}" aria-label="تعديل مبلغ هذا الشهر" title="تعديل مبلغ هذا الشهر"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg></button></div>`}).join('')}</section>`:''};
 const n=c.items.length,d=c.items.filter(i=>c.pd.has(i.id)).length;const tip=tipHTML('fixed');
 if(!n)return `<section class="card"><h2>البنود الثابتة · ${esc(ml(S.y,S.m))}</h2><p class="empty">لا توجد بنود ثابتة لهذا الشهر.</p><a class="lnk" href="#prefs">إضافة بند من الإعدادات<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a></section>`;
 return tip+`<section class="card"><h2>البنود الثابتة · ${esc(ml(S.y,S.m))}</h2>${fxBars(c)}</section>
 <div class="grid two">${g('الدخل',i=>i.type!=='exp')}${g('المصروفات',i=>i.type==='exp')}</div>${n?'':'<p class="empty">لا توجد بنود ثابتة لهذا الشهر.</p>'}`};
V.log=()=>{const fl=[['all','الكل'],['exp','مصروفات'],['inc','إيرادات'],['fx','بنود ثابتة']];if(S.f==='sav')S.f='all';if(!anyFx()){fl.pop();if(S.f==='fx')S.f='all'}
 const tl={all:'كل التسجيلات',exp:'المصروفات',inc:'الإيرادات',fx:'البنود الثابتة المعلّمة'};
 return tipHTML('log')+`<section class="card"><h2>السجل · ${esc(ml(S.y,S.m))}</h2><input class="srch" id="q" placeholder="ابحث في التصنيف أو الملاحظة" value="${esc(qtxt)}">
 <div class="fr"><label class="dd ${S.f!=='all'?'on':''}"><span><span>النوع:</span> <b>${S.f==='all'?'الكل':tl[S.f]}</b></span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg><select data-ltype aria-label="النوع">${fl.map(([k])=>`<option value="${k}" ${S.f===k?'selected':''}>${tl[k]}</option>`).join('')}</select></label>${S.f==='fx'?'':lcatSel()}</div><div id="list">${logList()}</div></section>`};

function lcatSel(){const c=calc(S.y,S.m);const L=[...new Set(c.t.filter(e=>e.k!=='sav'&&(S.f==='all'||e.k===S.f)).map(e=>(e.cat||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
 if(S.lc&&!L.includes(S.lc))L.unshift(S.lc);
 return `<label class="dd ${S.lc?'on':''}"><span><span>التصنيف:</span> <b>${S.lc?esc(S.lc):'الكل'}</b></span><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg><select data-lcat aria-label="التصنيف"><option value="">الكل</option>${L.map(x=>`<option value="${esc(x)}" ${S.lc===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
function logList(){const c=calc(S.y,S.m);const q=qtxt.trim();
 if(S.f==='fx'){const AT=pat(K(S.y,S.m));const F=c.items.filter(i=>c.pd.has(i.id)).filter(i=>!q||i.name.includes(q)).sort((a,b)=>(AT[b.id]||0)-(AT[a.id]||0));
  if(!F.length)return '<p class="empty">لم تُعلَّم أي بنود ثابتة في هذا الشهر بعد.</p>';
  return `<p class="mut">${N(F.length)} بند</p>`+F.map(i=>{const w=whenTxt(AT[i.id]);const out=i.type==='exp';return `<div class="tx"><div class="txm"><span class="dot fx">${FXI}</span><span class="nm"><b>${esc(i.name)}</b><small class="wh"><span>بند ثابت${w?' · '+esc(w.day):' · بدون وقت محفوظ'}</span>${w?`<span class="tm">${esc(w.tm)}</span>`:''}</small></span><span class="a ${out?'exp':'inc'}"><span class="num">${out?'−':'+'}${esc(nf.format(+i.amount||0))}</span></span></div></div>`}).join('')}let L=c.t.filter(e=>e.k!=='sav').filter(e=>S.f==='all'||e.k===S.f).filter(e=>!S.lc||(e.cat||'').trim()===S.lc).filter(e=>!q||(e.cat||'').includes(q)||(e.note||'').includes(q)).sort((a,b)=>(b.ts||0)-(a.ts||0));
 if(!L.length)return S.f==='all'&&!S.lc&&!q?emptyIll('لا توجد تسجيلات لهذا الشهر بعد','سجّل أول مصروف أو دخل، وسيظهر هنا.','<button class="btn p" data-add="exp">+ مصروف</button>'):'<p class="empty">لا توجد نتائج مطابقة.</p>';
 const tot=L.reduce((s,e)=>s+(e.k==='exp'?-1:1)*(+e.amount||0),0);
 if(DK()){const s=S.ls||{k:'d',d:-1};if(s.k==='a')L.sort((a,b)=>((+a.amount||0)-(+b.amount||0))*s.d);else if(s.d>0)L.reverse();
  return `<p class="mut dkn"><span>${N(L.length)} تسجيل</span>${S.f!=='all'||S.lc||q?`<span class="r"><span>المجموع</span> <b class="num" dir="ltr">${tot<0?'−':tot>0?'+':''}${esc(nf.format(Math.abs(tot)))}</b></span>`:''}</p>${dkT(L,true)}`}
 return `<div class="ltot"><span>${N(L.length)} تسجيل · المجموع</span><b class="num" dir="ltr">${tot<0?'−':tot>0?'+':''}${esc(nf.format(Math.abs(tot)))}</b></div>${L.map(e=>txRow(e)).join('')}`}
V.year=()=>{const ys=years();if(!ys.includes(S.yy))S.yy=S.y;const y=S.yy,Y=yearCalc(y),YS={...sumOf(y,Y.r.map(x=>x.m)),y};
 const mx=Math.max(1,...Y.r.map(x=>Math.abs(x.net)));
 const cats={};tx.filter(e=>e.y===y&&e.k==='exp').forEach(e=>{const k=(e.cat||'بدون تصنيف').trim();cats[k]=(cats[k]||0)+(+e.amount||0)});
 const CL=Object.entries(cats).sort((a,b)=>b[1]-a[1]);const cm=Math.max(1,...CL.map(x=>x[1]));
 return `<div class="chips">${ys.map(v=>`<button class="chip" data-yy="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>
 <section class="hero"><svg class="wmk" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="40" width="88" height="56" rx="12"/><path d="M104 54H82a13 13 0 0 0 0 26h22"/><circle cx="84" cy="67" r="3" fill="currentColor"/><path d="M28 40l40-9a5 5 0 0 1 6 4l1 5"/><path d="M60 33l24 2a5 5 0 0 1 5 5v0"/></g></svg><p class="lbl" data-notr>${LANG==='en'?`Net in ${y}`:`الصافي في ${y}`}</p><p class="big ${YS.ca<0?'neg':''}">${N(YS.ca)}${cuH()}</p><div class="kp"><div><small>إجمالي الدخل</small><b>${N(YS.a.tinc)}</b></div><div><small>إجمالي المصروفات</small><b>${N(YS.a.texp)}</b></div><div><small>الادخار</small><b>${N(YS.a.sav)}</b></div></div></section>
 <div class="grid two"><section class="card"><h2>ملخص السنة</h2>${sumRows(YS,true)}${fixLine(y,Y.r.map(x=>x.m))}</section>
 ${(()=>{const now=new Date(),cy=now.getFullYear(),cm=now.getMonth()+1;const A=Y.r.map(x=>{const act=x.rec-x.pexp-x.sav;const fut=y*12+x.m>cy*12+cm&&!x.rec&&!x.pexp&&!x.sav;return{m:x.m,act,fut}});const ax=Math.max(1,...A.map(a=>Math.abs(a.act)));const tot=sum(A.filter(a=>!a.fut).map(a=>({amount:a.act})));
 return ychart(y,{...Y,r:Y.r.map(x=>({m:x.m,...actOf(x)}))})+yearExp(y,Y,YS)+`<section class="card"><h2>رصيد كل شهر</h2><p class="mut">الفعلي: ما استُلم ناقص ما دُفع وما ادُّخر في كل شهر.</p>${A.map(a=>`<div class="mrow"><span>شهر ${a.m}</span><div class="bar ${a.act<0?'neg':''}"><i style="width:${a.fut?0:Math.abs(a.act)/ax*100}%"></i></div>${a.fut?'<span class="mut">—</span>':N(a.act)}</div>`).join('')}<div class="mrow mtot"><span>المجموع</span><span></span>${N(tot)}</div></section>`})()}
 ${(()=>{const C={};tx.filter(e=>e.y===y&&e.k==='inc').forEach(e=>{const k=(e.cat||'بدون تصنيف').trim();C[k]=(C[k]||0)+(+e.amount||0)});const L=Object.entries(C).sort((a,b)=>b[1]-a[1]),mm=Math.max(1,...L.map(x=>x[1]));return L.length?`<section class="card"><h2>من أين جاء الدخل المتغير</h2>${L.map(([k,v])=>`<div class="cap"><div class="h"><span>${esc(k)}</span><span>${N(v)}</span></div><div class="bar"><i style="width:${v/mm*100}%"></i></div></div>`).join('')}</section>`:''})()}
 <section class="card"><h2>أين ذهبت المصروفات المتغيرة</h2>${CL.length?CL.map(([k,v])=>`<div class="cap"><div class="h"><span>${esc(k)}</span><span>${N(v)}</span></div><div class="bar"><i style="width:${v/cm*100}%"></i></div></div>`).join(''):'<p class="empty">لا توجد مصروفات متغيرة في هذه السنة بعد.</p>'}</section></div>`};
V.more=()=>`<h2>المزيد</h2><div class="tiles">
 <a class="tile" href="#year"><b>الملخص السنوي</b><small>الدخل والمصروفات والادخار للسنة</small></a>
 <a class="tile" href="#savings"><b>صندوق الادخار</b><small>الهدف والمجموع والسجل</small></a>
 <a class="tile" href="#jamiya"><b>الجمعية</b><small>الأقساط وشهر الاستلام</small></a>
 <a class="tile" href="#prefs"><b>الإعدادات</b><small>البنود السنوية والتصنيفات والسقوف</small></a>
 <a class="tile" href="#backup"><b>النسخ الاحتياطي</b><small>تنزيل واسترجاع بياناتك</small></a>
 <a class="tile" href="#look"><b>المظهر</b><small>اللون والوضع الداكن</small></a>
 <a class="tile" href="#sec"><b>رمز القفل (PIN)</b><small>${sec?'مفعّل':'غير مفعّل'}</small></a>
 <button class="tile" data-act="lang" data-notr><b>${LANG==='en'?'Language':'اللغة'}</b><small>${LANG==='en'?'العربية':'English'}</small></button>
 <a class="tile" href="#account"><b>الحساب</b><small dir="ltr">${esc(user?.email||'')}</small></a></div><button class="sgo" data-act="signout"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span>تسجيل الخروج</span></button><p class="sig" data-notr><span class="sgm" aria-hidden="true">${LANG==='en'?'A':'ع'}</span><span>${LANG==='en'?'Designed &amp; built by Aref Al-Labadi':'تصميم وتطوير عارف اللبدي'}</span><span class="sgc">© 2026 ${LANG==='en'?'Mizaniyati':'ميزانيتي'}</span></p>`;
V.account=()=>`<h2>الحساب</h2><section class="card acc"><h2 data-notr>${esc(myName())||(LANG==='en'?'Your account':'حسابك')}</h2><p class="mut" dir="ltr" style="text-align:end">${esc(user?.email||'')}</p>
 <div class="acts"><button class="btn" data-act="pwreset">تغيير كلمة السر</button><button class="btn" data-act="signout">تسجيل الخروج</button></div></section>
 ${cfg?`<section class="card"><h2>اسمك</h2><div class="pair"><div><label class="f" for="nmAr">بالعربي</label><input class="in" id="nmAr" dir="rtl" autocomplete="off" value="${esc(cfg.names?.ar??(/[\u0600-\u06FF]/.test(user?.displayName||'')?user.displayName:''))}"></div><div><label class="f" for="nmEn">بالإنجليزي</label><input class="in" id="nmEn" dir="ltr" autocomplete="off" value="${esc(cfg.names?.en??(user?.displayName&&!/[\u0600-\u06FF]/.test(user.displayName)?user.displayName:''))}"></div></div><p class="mut">يظهر اسمك حسب لغة الموقع. إن عبّأت خانة واحدة يظهر الاسم نفسه في اللغتين.</p><button class="btn p" data-act="savename">حفظ الاسم</button></section>`:''}
 <section class="card" data-notr><h2>${LANG==='en'?'Language':'اللغة'}</h2><div class="chips"><button class="chip" data-act="${LANG==='ar'?'':'lang'}" aria-pressed="${LANG==='ar'}">العربية</button><button class="chip" data-act="${LANG==='en'?'':'lang'}" aria-pressed="${LANG==='en'}">English</button></div></section>
 <section class="card"><h2>حذف الحساب</h2><p class="mut">يحذف حسابك وكل بياناتك نهائياً. نزّل نسخة احتياطية قبل الحذف إذا أردت الاحتفاظ بها.</p><button class="btn d" data-act="delacc">حذف الحساب نهائياً</button><p id="accMsg" class="mut"></p></section>`;
V.savings=()=>{const st=savTotal(),g=+cfg.goal||0,r=g?Math.min(st/g,1):0;const L=tx.filter(e=>e.k==='sav').sort((a,b)=>(b.y*12+b.m)-(a.y*12+a.m)||(b.ts||0)-(a.ts||0));
 return `${edOpen==='goal'?`<section class="card"><h2>هدف الادخار</h2><label class="f" for="eGoal">المبلغ الذي تريد الوصول إليه</label><input class="in" id="eGoal" inputmode="decimal" value="${esc(cfg.goal??'')}"><div class="acts"><button class="btn p" data-act="goalsave">حفظ</button><button class="btn" data-act="edclose">إلغاء</button></div></section>`:''}<section class="hero sv"><p class="lbl">المجموع المُدَّخر</p><p class="big">${N(st)}</p><div class="bar" style="background:#ffffff33;height:12px"><i style="width:${r*100}%;background:#fff"></i></div>
 <div class="kp" style="margin-top:12px"><div><small>الهدف</small><b>${N(g)}</b></div><div><small>المتبقي</small><b>${N(Math.max(g-st,0))}</b></div><div><small>نسبة الإنجاز</small><b class="num">${Math.round(r*100)}%</b></div></div>
 <div class="qa"><button data-add="sav" style="color:light-dark(#137a46,#fff)">+ إيداع</button><button data-add="wd" style="color:light-dark(#137a46,#fff)">− سحب</button></div><button class="btn sm" data-act="edgoal" style="margin-top:10px;background:#ffffff1f;color:#fff;border-color:#ffffff55">تعديل الهدف</button></section>
 ${savChart()}<div class="grid two"><section class="card"><h2>الادخار حسب السنة</h2><ul class="rows">${years().map(y=>`<li><span>${y}</span>${N(sum(L.filter(e=>e.y===y))+(openInfo()?.y===y?openInfo().sav:0))}</li>`).join('')}</ul></section>
 <section class="card"><h2>سجل الادخار</h2>${(()=>{const ys=years();let sy=SVY;if(sy!=='all'&&!ys.includes(+sy))sy='all';const F=sy==='all'?L:L.filter(e=>e.y===+sy);const O=openInfo();const showO=O&&O.sav&&(sy==='all'||+sy===O.y);const tot=sum(F)+(showO?O.sav:0);
 return `<div class="chips">${[['all','الكل'],...ys.map(y=>[String(y),String(y)])].map(([k,t])=>`<button class="chip" data-sy="${k}" aria-pressed="${String(sy)===k}">${t}</button>`).join('')}</div>
 <div class="svt"><span>${sy==='all'?'مجموع كل الادخار':'مجموع '+esc(sy)}</span>${N(tot)}</div>
 ${F.length||showO?F.map(e=>txRow(e)).join('')+(showO?`<div class="tx"><div class="txm"><span class="dot sav">${`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">${ICS.sav}</svg>`}</span><span class="nm"><b>رصيد افتتاحي</b><small class="wh"><span>${esc(O.note||'')}${O.note?' · ':''}شهر ${O.m} · ${O.y}</span></small></span><span class="a inc"><span class="num">+${esc(nf.format(O.sav))}</span></span></div></div>`:''):emptyIll('لا توجد حركات ادخار في هذه الفترة','أودِع أول مبلغ من زر «+ إيداع» أعلاه.')}`})()}</section></div>`};
const jamEd=()=>{const j=cfg.jam||{};const names=[...new Set(Object.values(cfg.periods||{}).flatMap(x=>(x.items||[]).map(i=>i.name)).filter(Boolean))];
 return `<section class="card"><h2>إعدادات الجمعية</h2><div class="pair"><div><label class="f" for="jValue">قيمة الجمعية</label><input class="in" id="jValue" inputmode="decimal" value="${esc(j.value??'')}"></div><div><label class="f" for="jInst">القسط الشهري</label><input class="in" id="jInst" inputmode="decimal" value="${esc(j.inst??'')}"></div>
 <div><label class="f" for="jStart">أول قسط</label><input class="in" type="month" id="jStart" value="${esc(j.start||'')}"></div><div><label class="f" for="jEnd">آخر قسط</label><input class="in" type="month" id="jEnd" value="${esc(j.end||'')}"></div></div>
 <label class="f" for="jRecv">شهر الاستلام</label><input class="in" type="month" id="jRecv" value="${esc(j.recv||'')}">
 <label class="f" for="jItem">البند الثابت المربوط بالقسط</label><select class="in" id="jItem">${names.map(n=>`<option ${n===j.item?'selected':''}>${esc(n)}</option>`).join('')}</select>
 <div class="acts"><button class="btn p" data-act="jamsave">حفظ</button><button class="btn" data-act="edclose">إلغاء</button></div></section>`};
V.jamiya=()=>{if(edOpen==='jam')return jamEd();const J=jam();if(!J)return '<section class="card"><h2>الجمعية</h2><p class="empty">لم تُضبط الجمعية بعد.</p><button class="btn p" data-act="edjam">ضبط الجمعية</button></section>';
 const{j,L,done,paidAmt,total}=J;const[ry,rm]=(j.recv||'').split('-').map(Number);
 return `<section class="hero"><p class="lbl">قيمة الجمعية · الاستلام في ${esc(rm&&ry?ml(ry,rm):'—')}</p><p class="big">${N(j.value)}</p>
 <div class="kp"><div><small>المدفوع</small><b>${N(paidAmt)}</b></div><div><small>المتبقي للسداد</small><b>${N(total-paidAmt)}</b></div><div><small>الأقساط</small><b>${N(done)} / ${N(L.length)}</b></div></div>
 <div class="qa"><button data-act="edjam">تعديل الجمعية</button><button data-jrec>${j.received?'✓ تم الاستلام':'تأكيد الاستلام'}</button></div></section>
 <section class="card"><h2>جدول الأقساط</h2><p class="mut">القسط مربوط بالبند الثابت «${esc(j.item)}»: تعليمه هنا أو في البنود الثابتة نفس الشيء.</p>
 <div class="jsch">${L.map(x=>`<button class="it ${x.ok?'on':''}" ${x.it?`data-jp="${x.y}|${x.m}|${esc(x.it.id)}"`:'disabled'}><span class="ck">${x.ok?'✓':''}</span><span class="nm"><b>${esc(ml(x.y,x.m))}</b><small>${x.y===ry&&x.m===rm?'شهر الاستلام · ':''}${x.it?(x.ok?'مدفوع':'لم يُدفع'):'لا يوجد بند بهذا الاسم في هذا الشهر'}</small></span>${N(j.inst)}</button>`).join('')}</div></section>`};
V.backup=()=>`<section class="card"><h2>النسخ الاحتياطي</h2><p>بياناتك محفوظة أونلاين مع هذا الموقع. نزّل نسخة احتياطية مرة في الشهر على الأقل واحفظها في Drive أو على هاتفك.</p>
 <p class="mut">آخر نسخة: ${cfg.lastBackup?esc(cfg.lastBackup):'لا يوجد'}</p>
 <div class="acts"><button class="btn p" id="bJson">تنزيل نسخة احتياطية</button><button class="btn" id="bCsv">تنزيل السجل (Excel)</button></div></section>
 <section class="card"><h2>استرجاع من نسخة احتياطية</h2><p>اختر ملف النسخة الاحتياطية (.json). سيستبدل كل البيانات الحالية بمحتوى الملف.</p><button class="btn" id="bRes">اختيار ملف والاسترجاع</button><p id="rProg" class="mut"></p></section>`;
V.look=()=>`<section class="card"><h2>لون الموقع</h2><div class="sw">${Object.entries(PAL).map(([k,p])=>`<button data-col="${k}" aria-pressed="${theme.color===k}"><i style="background:${p[1]}"></i><span>${p[0]}</span></button>`).join('')}</div></section>
 <section class="card"><h2>الوضع</h2><div class="seg" style="margin:0">${[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([k,t])=>`<button data-mode="${k}" aria-pressed="${theme.mode===k}">${t}</button>`).join('')}</div><p class="mut">«تلقائي» يتبع إعداد جهازك. ترى الشكل فوراً، ويُحفظ على كل أجهزتك عند الضغط على «حفظ».</p></section>
 ${lookDirty?'<div class="savebar"><div><span>تغييرات المظهر غير محفوظة</span><button class="btn" data-act="lookundo">تراجع</button><button class="btn p" data-act="looksave">حفظ</button></div></div>':''}`;
V.sec=()=>sec?bioCard()+`<section class="card"><h2>رمز القفل مفعّل</h2><p>يُطلب الرمز عند فتح الموقع، وبعد ترك الموقع مدة تختارها هنا. الرمز واحد على كل أجهزتك.</p>
 <label class="f" for="sAfter">اقفل الموقع بعد تركه</label><select class="in" id="sAfter">${[[0,'فوراً عند كل رجوع'],[1,'دقيقة'],[5,'5 دقائق'],[15,'15 دقيقة'],[60,'ساعة']].map(([v,t])=>`<option value="${v}" ${(sec.after??5)==v?'selected':''}>${t}</option>`).join('')}</select></section>
 <section class="card"><h2>تغيير الرمز</h2><label class="f" for="sOld">الرمز الحالي</label><input class="in" id="sOld" type="password" inputmode="numeric" maxlength="6" autocomplete="off">
 <div class="pair"><div><label class="f" for="sNew">الرمز الجديد</label><input class="in" id="sNew" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div><div><label class="f" for="sNew2">تأكيد الرمز الجديد</label><input class="in" id="sNew2" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div></div>
 <div class="acts"><button class="btn p" id="sChange">تغيير الرمز</button><button class="btn d" id="sOff">إلغاء الرمز</button></div><p class="mut">لإلغاء الرمز اكتب الرمز الحالي ثم اضغط «إلغاء الرمز».</p></section>`
 :`<section class="card"><h2>رمز القفل (PIN)</h2><p>اختر رمزاً من 4 إلى 6 أرقام. سيُطلب عند فتح الموقع على أي جهاز، وبعد تركه 5 دقائق.</p>
 <div class="pair"><div><label class="f" for="sNew">الرمز</label><input class="in" id="sNew" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div><div><label class="f" for="sNew2">تأكيد الرمز</label><input class="in" id="sNew2" type="password" inputmode="numeric" maxlength="6" autocomplete="off"></div></div>
 <div class="acts"><button class="btn p" id="sSet">تفعيل الرمز</button></div><p class="mut">احفظ الرمز جيداً. إن نسيته اختر «نسيت الرمز؟» وادخل بكلمة السر لإلغائه.</p></section>`;
const copyYr=(ys,y,w)=>reo||ys.length<2?'':`<label class="cpy"><span>نسخ من سنة</span><select data-cpy="${w}" aria-label="نسخ من سنة"><option value="">نسخ من سنة</option>${ys.filter(v=>v!==y).map(v=>`<option value="${v}">${v}</option>`).join('')}</select></label>`;
let cmO=null;
function secMenu(ys,y,w,n){if(reo)return n>1?'<button class="btn sm p" data-act="reo">تم</button>':'';const cp=ys.length>1,ro=n>1;if(!cp&&!ro)return '';
 return `<span class="cm"><button type="button" class="cmb" data-cm="${w}" aria-haspopup="true" aria-expanded="${cmO===w}" aria-label="خيارات القسم"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="fill:currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>${cmO===w?`<span class="cmp">${ro?'<button type="button" class="cmi" data-act="reo">ترتيب</button>':''}${cp?copyYr(ys,y,w):''}</span>`:''}</span>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cm]');if(b){e.stopPropagation();cmO=cmO===b.dataset.cm?null:b.dataset.cm;render();return}if(cmO&&!e.target.closest?.('.cmp')){cmO=null;if(S.route==='prefs')render()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cmO){cmO=null;render()}});addEventListener('hashchange',()=>{cmO=null});
function prefCats(ys,y,p){const C=p.caps=p.caps||[],I=p.icats,rb=n=>n>1?`<button class="btn sm ${reo?'p':''}" data-act="reo">${reo?'تم':'ترتيب'}</button>`:'';
 return `<section class="card"><div class="rh"><h2>تصنيفات المصروفات ${y}</h2>${secMenu(ys,y,'caps',C.length)}</div><p class="mut">تظهر عند تسجيل مصروف. السقف الشهري اختياري، واتركه فارغاً إن لم ترد سقفاً.</p>
 ${reo?roList(C,'cap'):(C.length?'<div class="cth"><span>التصنيف</span><span>السقف الشهري</span></div>':'')+C.map(c=>`<div class="ed ct"><div class="r"><input class="in" data-v="cap|${esc(c.id)}|name" value="${esc(shN(c.name))}" placeholder="اسم التصنيف" aria-label="التصنيف" maxlength="80"><input class="in" data-v="cap|${esc(c.id)}|amount" inputmode="decimal" value="${toNum(c.amount)>0?esc(c.amount):''}" placeholder="بدون سقف" aria-label="السقف"><button class="x" data-act="delcap" data-id="${esc(c.id)}" aria-label="حذف التصنيف">×</button></div></div>`).join('')}
 ${reo?'':'<button class="btn" data-act="addcap">+ تصنيف مصروف</button>'}</section>
 <section class="card"><div class="rh"><h2>تصنيفات الدخل ${y}</h2>${secMenu(ys,y,'icats',I.length)}</div><p class="mut">تظهر عند تسجيل دخل.</p>
 ${reo?roList(I,'icat'):I.map(c=>`<div class="ed ct"><div class="r one"><input class="in" data-v="icat|${esc(c.id)}|name" value="${esc(shN(c.name))}" placeholder="اسم التصنيف" aria-label="التصنيف" maxlength="80"><button class="x" data-act="delicat" data-id="${esc(c.id)}" aria-label="حذف التصنيف">×</button></div></div>`).join('')}
 ${reo?'':'<button class="btn" data-act="addicat">+ تصنيف دخل</button>'}</section>
 <p class="mut ctn">«أخرى» موجودة دائماً في القائمتين. حذف تصنيف لا يحذف تسجيلاته.</p>`}
/* copy adds what is missing and never touches what is there */
function copyFrom(w,from){const p=curP(),q=D.periods[from];if(!q)return;const nm=x=>String(x.name||'').trim();let n=0;
 const L=w==='icats'?p.icats:(p[w]=p[w]||[]),src=w==='icats'?icOf(q):q[w]||[];
 for(const{was,...x}of src){if(x.jid||!nm(x)||L.some(z=>nm(z)===nm(x)&&(w!=='items'||z.type===x.type)))continue;L.push({...x,id:uid(),...(w==='items'?{months:(x.months||[]).filter(m=>p.months.includes(m))}:{})});n++}
 if(n)dirty=true;render();const en=LANG==='en';toast(n?(en?`${n} added from ${from}. Review, then save.`:`أُضيف ${n} من سنة ${from}. راجعها ثم احفظ.`):(en?`Everything in ${from} is already here.`:`كل ما في سنة ${from} موجود هنا.`))}
/* a renamed category: offer to rename it in that year's entries too */
async function renameCats(){const R=[];for(const[y,p]of Object.entries(D.periods)){const o=cfg?.periods?.[y];if(!o)continue;
  for(const[k,now,was]of[['exp',p.caps||[],o.caps||[]],['inc',p.icats||[],icOf(o)]])for(const c of now){const b=was.find(x=>x.id===c.id),a=String(b?.name||'').trim();if(!a||a===c.name||now.some(x=>x.name===a))continue;
   const T=tx.filter(e=>e.y===+y&&e.k===k&&String(e.cat||'').trim()===a);const q=(D.quick||[]).filter(z=>z.k===k&&z.cat===a);if(T.length||q.length)R.push({y,k,a,b:c.name,T,q})}}
 const W=[];for(const r of R){const en=LANG==='en',n=r.T.length;if(n&&!await ask(en?`“${shN(r.a)}” is now “${shN(r.b)}”. Rename it in ${n} ${n===1?'entry':'entries'} from ${r.y} too?`:`غيّرت «${r.a}» إلى «${r.b}». تغييره في تسجيلات سنة ${r.y} أيضاً؟ (${n})`,en?'Rename':'تغيير',en?'Keep old name':'إبقاء القديم'))continue;r.q.forEach(z=>z.cat=r.b);W.push(...r.T.map(e=>[e.id,r.b]))}
 return W}
/* what belongs to every year */
const prefGen=ys=>`${icsCard()}<section class="card"><h2>رصيد البداية</h2><p class="mut">المبلغ الذي كان معك للصرف عند بدء المتابعة. يُضاف إليه ما تستلمه ويُخصم منه ما تدفعه، ويُدوَّر الباقي من كل شهر إلى الشهر التالي.</p>
 <div class="pair"><div><label class="f" for="oYm">شهر البداية</label><input class="in" id="oYm" type="month" data-v="o|ym" value="${esc(D.open?.ym??'')}"></div><div><label class="f" for="oAmt">المبلغ المتوفر</label><input class="in" id="oAmt" inputmode="decimal" data-v="o|amount" value="${esc(D.open?.amount??'')}"></div></div>
 <div class="pair"><div><label class="f" for="oSav">رصيد الادخار الافتتاحي</label><input class="in" id="oSav" inputmode="decimal" data-v="o|sav" value="${esc(D.open?.sav??'')}"></div><div><label class="f" for="oNote">ملاحظة الادخار</label><input class="in" id="oNote" data-v="o|savNote" value="${esc(D.open?.savNote??'')}"></div></div></section>
 <section class="card yrs"><h2>السنوات</h2><p class="mut">حذف سنة يحذف بنودها وتصنيفاتها من الإعدادات. التسجيلات نفسها لا تُحذف.</p>${ys.map(v=>{const n=tx.filter(e=>e.y===v).length;return `<div class="yr"><b>${v}</b><small data-notr>${LANG==='en'?(n?`${n} ${n===1?'entry':'entries'}`:'No entries'):(n?`التسجيلات: ${n}`:'بدون تسجيلات')}</small>${ys.length>1?`<button class="btn sm d" data-act="delyear" data-y="${v}" aria-label="${LANG==='en'?'Delete':'حذف'} ${v}">حذف</button>`:''}</div>`}).join('')}<button class="btn" data-act="addyear">+ سنة جديدة</button></section>`;
V.prefs=()=>{if(!D)D=structuredClone(cfg);for(const q of Object.values(D.periods))if(!Array.isArray(q.icats))q.icats=icOf(q);const cats=S.pt==='cats',gen=S.pt==='gen';const ys=Object.keys(D.periods).map(Number).sort((a,b)=>a-b);if(!ys.includes(S.py))S.py=ys.includes(S.y)?S.y:ys[0];
 const y=S.py,p=D.periods[y],j=D.jam||{};const names=[...new Set(Object.values(D.periods).flatMap(x=>x.items.map(i=>i.name)).filter(Boolean))];
 return `<h2>البنود والتصنيفات</h2>${tipHTML('prefs')}<div class="seg two tri" role="group" aria-label="أقسام الإعدادات"><button data-act="ptab" data-v="items" aria-pressed="${!cats&&!gen}">البنود السنوية</button><button data-act="ptab" data-v="cats" aria-pressed="${cats}">التصنيفات والسقوف</button><button data-act="ptab" data-v="gen" aria-pressed="${gen}">عام</button></div>
 ${gen?'':`<div class="chips">${ys.map(v=>`<button class="chip" data-py="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>`}
 ${gen?prefGen(ys):cats?prefCats(ys,y,p):` <section class="card"><div class="rh"><h2>بنود سنة ${y}</h2>${secMenu(ys,y,'items',p.items.length)}</div><p class="mut">لكل بند: الاسم والنوع والمبلغ الشهري، واضغط على الأشهر التي يُستحق فيها.</p>
 ${!isFx(D)&&p.items.some(i=>i.type==='exp')?'<p class="mut">الالتزامات الشهرية متوقفة، فلا تظهر هنا. فعّلها من تبويب «عام».</p>':''}${!isSal(D)&&p.items.some(i=>i.type==='sal')?'<p class="mut">بنود الراتب متوقفة لأن نوع الدخل غير ثابت.</p>':''}${reo?itGroups(p.items.filter(i=>!(i.type==='exp'&&!isFx(D))&&!(i.type==='sal'&&!isSal(D))),(G,k)=>roList(G,'it').replace(k?'':/<p class="rohint">.*?<\/p>/,'')):itGroups(p.items.filter(i=>!(i.type==='exp'&&!isFx(D))&&!(i.type==='sal'&&!isSal(D))),G=>G.map(i=>i.jid?`<button class="eds" data-act="jamgo" data-j="${esc(i.jid)}"><span class="nm"><b>${esc(i.name)}</b><small><span>جمعية</span> · <span>${(i.months||[]).length===p.months.length?'كل الأشهر':'أشهر: '+esc((i.months||[]).join('، '))}</span></small><small>تُعدَّل من صفحة الجمعية</small></span>${N(i.amount)}<span class="chev"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></span></button>`:openIt.has(i.id)?`<div class="ed open"><div class="r"><input class="in nmi" data-v="it|${esc(i.id)}|name" value="${esc(i.name)}" placeholder="اسم البند" aria-label="اسم البند">
 <select class="in" data-v="it|${esc(i.id)}|type" aria-label="النوع">${Object.entries(TYPES).filter(([k])=>(k!=='sal'||isSal(D)||i.type==='sal')&&(k!=='exp'||isFx(D)||i.type==='exp')).map(([k,t])=>`<option value="${k}" ${i.type===k?'selected':''}>${t}</option>`).join('')}</select>
 <input class="in" data-v="it|${esc(i.id)}|amount" inputmode="decimal" value="${esc(i.amount)}" aria-label="المبلغ"><button class="x" data-act="delitem" data-id="${esc(i.id)}" aria-label="حذف البند">×</button></div><div class="wbx" data-wbx="${esc(i.id)}" data-notr>${wasBox(i,y)}</div>
 <div class="mc">${p.months.map(m=>`<button data-act="mon" data-id="${esc(i.id)}" data-m="${m}" aria-pressed="${(i.months||[]).includes(m)}">${m}</button>`).join('')}${p.months.length>1?`<button data-act="allm" data-id="${esc(i.id)}" style="width:auto;padding:0 10px">الكل</button>`:''}</div><button class="btn sm" data-act="closeit" data-id="${esc(i.id)}" style="margin-top:10px">تم</button></div>`:`<button class="eds" data-act="openit" data-id="${esc(i.id)}"><span class="nm"><b>${esc(i.name||'بند جديد')}</b><small>${esc(TYPES[i.type]||'')} · ${(i.months||[]).length===p.months.length?'كل الأشهر':(i.months||[]).length?'أشهر: '+esc((i.months||[]).join('، ')):'بدون أشهر'}</small>${wasNext(i,y).length?`<small class="wl5" data-notr>${esc(wasTxt(i,y))}</small>`:''}</span>${N(i.amount)}<span class="chev"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></span></button>`).join(''))}
 ${reo?'':'<button class="btn" data-act="additem">+ إضافة بند</button>'}</section>`}
 ${dirty?SAVEBAR:''}`};

/* ---------- desktop views (>=1160px) ---------- */
const DKQ=matchMedia('(min-width:1000px)');const DK=()=>DKQ.matches;
DKQ.addEventListener?.('change',()=>{if(cfg&&VD[S.route])render()}); /* turning a tablet must not wipe a half-written page */
const DKP=new Set();
document.addEventListener('click',e=>{const b=e.target.closest?.('.dku [data-paid]');if(b)DKP.add(K(S.y,S.m)+'|'+b.dataset.paid)},true);
document.addEventListener('click',e=>{const r=e.target.closest?.('tr[data-dtr]');if(r&&!e.target.closest('button')&&!String(getSelection?.()||''))r.querySelector('button').click();
 const h=e.target.closest?.('[data-lsort]');if(h){const k=h.dataset.lsort;S.ls=S.ls?.k===k?{k,d:-S.ls.d}:{k,d:-1};$('#list').innerHTML=logList();$(`[data-lsort="${k}"]`)?.focus()}});
function dkT(L,sort){const s=S.ls||{k:'d',d:-1},th=(k,t,c)=>sort?`<th scope="col" class="${c||''}" aria-sort="${s.k===k?(s.d<0?'descending':'ascending'):'none'}"><button type="button" data-lsort="${k}"><span>${t}</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" class="${s.k===k?'on':''}${s.k===k&&s.d>0?' up':''}"><path d="M6 9l6 6 6-6"/></svg></button></th>`:`<th scope="col" class="${c||''}">${t}</th>`;
 return `<table class="dkt"><thead><tr>${th('d','التاريخ')}<th scope="col">التصنيف</th><th scope="col">الملاحظة</th>${th('a','المبلغ','a')}</tr></thead><tbody>${L.map(e=>{const w=whenTxt(e.ts);return `<tr data-dtr><td class="d">${w?`<span>${esc(w.day)}</span><small class="tm">${esc(w.tm)}</small>`:`<span>${esc(ml(e.y,e.m))}</span>`}</td><td><button type="button" data-tx="${esc(e.id)}"><i class="${esc(e.k)}" aria-hidden="true"></i><span>${esc(e.cat||KN[e.k])}</span></button></td><td class="n">${esc(e.note||'')}</td><td class="a ${esc(e.k)}"><bdi class="num" dir="ltr">${e.k==='exp'?'−':'+'}${esc(nf.format(Math.abs(+e.amount||0)))}</bdi></td></tr>`}).join('')}</tbody></table>`}
const dkF=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content},dkO=e=>e?e.outerHTML:'';
const VD={};
VD.home=()=>{const f=dkF(V.home()),q=s=>f.querySelector(s),c=calc(S.y,S.m),hero=q('.hero'),tiles=q('.tl3'),qk=q('.qk'),caps=q('.hs>.sec'),sum=[...f.children].pop(),top=[];caps?.classList.add('dkc');
 for(const e of [...f.children]){if(e===tiles)break;if(e!==hero&&!e.classList.contains('hi'))top.push(e)}
 const rec=c.t.filter(e=>e.k!=='sav').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,8),ex=c.items.filter(i=>i.type==='exp'),un=ex.filter(i=>!c.pd.has(i.id)),sh=ex.filter(i=>!c.pd.has(i.id)||DKP.has(K(S.y,S.m)+'|'+i.id));
 const more=f.querySelector('.hs>.sec:last-child .sh .lnk');
 const due=!ex.length?'':`<section class="sec dku"><div class="sh"><h2>لم يُدفع بعد</h2><a class="lnk sm" href="#fixed">${un.length?`<span>المتبقي</span> ${N(sum0(un))}`:'<span>البنود الثابتة</span>'}</a></div>${sh.length?sh.slice(0,7).map(i=>{const on=c.pd.has(i.id);return `<button type="button" class="it ${on?'on':''}" data-paid="${esc(i.id)}" aria-pressed="${on}"><span class="ck">${on?'✓':''}</span><span class="nm"><b>${esc(i.name)}</b></span>${N(i.amount)}</button>`}).join('')+(sh.length>7?`<a class="lnk" href="#fixed">عرض الكل</a>`:''):'<p class="mut dkok">دُفعت كل الالتزامات لهذا الشهر.</p>'}</section>`;
 return `<div class="dkw">${dkO(q('.hi'))}${top.map(dkO).join('')}<div class="dkh">${dkO(hero)}${dkO(tiles)}</div><div class="dkg"><div class="dkm"><section class="sec"><div class="sh"><h2>آخر التسجيلات</h2>${dkO(more)}</div>${rec.length?dkT(rec):emptyIll('لا توجد تسجيلات لهذا الشهر بعد','سجّل أول مصروف أو دخل من «تسجيل جديد».')}</section>${dkO(caps)}${dkO(sum)}</div><div class="dks">${dkO(qk)}${due}</div></div></div>`};
const sum0=L=>L.reduce((s,i)=>s+(+i.amount||0),0);
VD.log=()=>{const f=dkF(V.log()),card=f.querySelector('.card'),tip=[...f.children].filter(e=>e!==card),c=calc(S.y,S.m),cb=catBars(c);
 return `<div class="dkw">${tip.map(dkO).join('')}<div class="dkg"><div class="dkm">${dkO(card)}</div><div class="dks"><section class="card dkz"><h2>مجموع تسجيلات الشهر</h2><ul class="rows"><li class="dkx"><span>المصروفات</span>${N(c.vexp)}</li><li class="dki"><span>الدخل</span>${N(c.vinc)}</li>${c.sav?`<li class="s"><span>الادخار</span>${N(c.sav)}</li>`:''}</ul></section>${cb?`<section class="card">${cb}</section>`:''}</div></div></div>`};
VD.fixed=()=>{const f=dkF(V.fixed()),g=f.querySelector('.grid.two');if(!g)return V.fixed();const card=f.querySelector(':scope>.card')||[...f.children].find(e=>e.classList.contains('card')),tip=[...f.children].filter(e=>e!==card&&e!==g);
 return `<div class="dkw">${tip.map(dkO).join('')}<div class="dkg"><div class="dkm"><div class="dkf n${g.children.length}">${g.innerHTML}</div></div><div class="dks">${dkO(card)}</div></div></div>`};
VD.prefs=()=>{const f=dkF(V.prefs()),L=[...f.children],c=e=>e.matches('section.card'),A=L.filter(c),g=q=>L.filter(e=>e.matches(q)),J=x=>x.map(dkO).join(''),nt=g('.ctn'),k=S.pt==='cats'?'cats':S.pt==='gen'?'gen':'items';if(!A.length)return V.prefs();
 if(k==='cats')A[0].classList.add('dkcap');if(k==='items')A[0].classList.add('dkit');const top=L.filter(e=>!c(e)&&!e.matches('.seg,.chips,.ctn,.savebar'));
 return `<div class="dkw">${J(top)}<div class="dkpt">${J(g('.seg'))}${J(g('.chips'))}</div>${k==='items'?J(A):`<div class="dkg dkp"><div class="dkm">${k==='gen'?J(A.slice(0,2)):dkO(A[0])}${J(nt)}</div><div class="dks">${J(A.slice(k==='gen'?2:1))}</div></div>`}${J(g('.savebar'))}</div>`};
/* keyboard: N = new entry, Enter = save */
addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const t=e.target,tag=t?.tagName;
 if(e.key==='Enter'&&form&&DK()&&tag==='INPUT'&&t.closest('#sheet')&&t.id!=='fDt'&&!e.repeat){e.preventDefault();$('#fSave').click();return}
 if(e.code!=='KeyN'||e.shiftKey||e.repeat||!DK()||form||!cfg||!user?.emailVerified||(sec&&locked)||window.MZI?.on()||/^(INPUT|TEXTAREA|SELECT)$/.test(tag||'')||t?.isContentEditable||!$('#auth').hidden)return;
 if([...document.querySelectorAll('[role=dialog],.ov,.mo-d')].some(x=>x.id!=='boot'&&x.offsetParent!==null)||['#as','#mp','#cf','#qx','#chs','#amd','#qs','#um'].some(s=>$(s)&&!$(s).hidden))return;
 e.preventDefault();openForm({})});
function draw(){chC=null;const v=$('#view');if(err||(cfgOk&&secOk))introGo();
 if(err){v.innerHTML=`<section class="card"><p>${esc(err)}</p></section>`;return}
 if(user&&!user.emailVerified&&auth?.currentUser?.uid===user.uid&&auth.currentUser.emailVerified){user=auth.currentUser;goData()}document.body.classList.toggle('vgate',!!(user&&!user.emailVerified));if(user&&!user.emailVerified){earlyEnd();bootDone();$('#lock').hidden=true;$('#ms').hidden=true;v.innerHTML=verGate();return}
 if(!cfgOk||!secOk){if(!v.querySelector('.skw'))v.innerHTML='<div class="skw" aria-label="جارٍ تحميل بياناتك" role="status"><div class="sk" style="height:200px;margin-bottom:16px"></div><div class="grid two"><div class="sk" style="height:280px"></div><div class="sk" style="height:280px"></div></div></div>';return}
 if(sec&&locked){v.innerHTML='';$('#ms').hidden=true;showLock();return}
 $('#lock').hidden=true;
 document.body.classList.toggle('setup',!cfg);if(!cfg){v.innerHTML=S.route==='account'?V.account():wizHTML();$('#ms').hidden=true;return}
  autoYear();jamMig();const had=S.y!=null;pickYM();newMonth(had);tourWatch();document.body.classList.toggle('nofx',!anyFx());const r=S.route;$('#back').hidden=['home','fixed','log','more'].includes(r);const hasM=['home','fixed','log'].includes(r)&&S.y!=null;
 $('#ms').hidden=!hasM;if(hasM){$('#mLbl').innerHTML=(LANG==='en'?(()=>{try{return new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric'}).format(new Date(S.y,S.m-1,1))}catch(_){return ml(S.y,S.m)}})():`<span class="mwd">شهر </span>${S.m} · ${S.y}`)+' ▾';const L=allYM(),i=L.findIndex(([y,m])=>y===S.y&&m===S.m);$('#mPrev').disabled=false;$('#mNext').disabled=false}
 document.querySelectorAll('#nav a[data-r]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.r===r||(a.dataset.r==='more'&&['year','savings','jamiya','prefs','backup','sec','look','account','privacy','terms','feedback','quick'].includes(r)&&!(r==='savings'&&document.body.classList.contains('nofx')))));
 if(S.y==null&&r!=='prefs'&&r!=='backup'){v.innerHTML='<section class="card"><p>لا توجد أشهر في الإعدادات. أضف سنة من الإعدادات.</p><a class="lnk" href="#prefs">البنود والتصنيفات<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a></section>';return}
 const ae=document.activeElement,aid=ae?.id;v.dataset.r=r;v.innerHTML=(DK()&&VD[r]||V[r])();motion(r,v);if(aid==='q'){const q=$('#q');q.focus();q.setSelectionRange(q.value.length,q.value.length)}}
/* ---------- quick entry ---------- */
const QCASH='<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>';
const QBOLT='<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>';
const qList=()=>Array.isArray(cfg?.quick)?cfg.quick:[];
const qToday=q=>{const td=today();return tx.filter(x=>x.k===q.k&&x.note===q.name&&x.day===td).length};
const qCats=k=>catList(k,S.y);
function quickHTML(){if(!cfg||cfg.qHide)return '';const L=qList(),en=LANG==='en';
 if(!L.length)return `<section class="sec qk"><div class="sh"><h2>التسجيل السريع</h2></div><button type="button" class="qe" data-qa="1"><span class="qi">${QBOLT}</span><span class="qx"><b>سجّل مصاريفك اليومية بكبسة</b><small>مثل المواصلات أو القهوة، أو دخل متكرر.</small></span><span class="qb">+ أضف اختصاراً</span></button></section>`;
 const show=S.qAll?L:L.slice(0,6);
 return `<section class="sec qk"><div class="sh"><h2>التسجيل السريع</h2><a class="lnk sm" href="#quick">تعديل</a></div><div class="qkr">${show.map(q=>{const n=qToday(q);return `<button type="button" class="qc ${q.k==='exp'?'e':'n'}" data-qt="${esc(q.id)}" aria-label="${esc(q.name)}">${n?`<span class="bd" data-notr>×${n}</span>`:''}<span class="i">${QCASH}</span><span class="t" data-notr>${esc(q.name)}</span>${q.amt>0?`<span class="a" data-notr><b class="num">${N(q.amt)}</b></span>`:`<span class="a ask">المبلغ؟</span>`}</button>`}).join('')}</div>${L.length>6?`<button type="button" class="lnk qmore" data-qall="${S.qAll?0:1}" data-notr>${S.qAll?(en?'Show less':'عرض أقل'):(en?`Show all (${L.length})`:`عرض الكل (${N(L.length)})`)}</button>`:''}<button type="button" class="qadd" data-qa="1">+ اختصار جديد</button></section>`}
V.quick=()=>{const L=qList(),en=LANG==='en';
 return `<h2>التسجيل السريع</h2><section class="card"><div class="qsw"><span><b>إظهار في الرئيسية</b><small>صف الاختصارات تحت ملخص الشهر</small></span><button type="button" class="tgl" role="switch" aria-checked="${!cfg.qHide}" data-qhide="1" aria-label="إظهار في الرئيسية"></button></div></section>
 <section class="card"><h2>اختصاراتك</h2>${L.length?`<div class="qlist">${L.map((q,i)=>`<div class="qli"><span class="i ${q.k==='exp'?'e':'n'}">${QCASH}</span><button type="button" class="qln" data-qe="${esc(q.id)}" data-notr><b>${esc(q.name)}</b><small>${q.k==='exp'?(en?'Expense':'مصروف'):(en?'Income':'دخل')} · ${q.amt>0?`<span class="num">${N(q.amt)}</span>`:(en?'amount when you log':'المبلغ وقت التسجيل')}</small></button><button type="button" class="qmv" data-qmv="${i},-1" aria-label="${en?'Move up':'تحريك للأعلى'}" ${i?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button><button type="button" class="qmv" data-qmv="${i},1" aria-label="${en?'Move down':'تحريك للأسفل'}" ${i<L.length-1?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>`).join('')}</div>`:'<p class="mut">لا توجد اختصارات بعد. أضف المصاريف أو الدخل الذي يتكرر معك كل يوم.</p>'}<button type="button" class="btn p qnew" data-qa="1">+ اختصار جديد</button></section>`};
let qEd=null;
function qOpen(id){const q=qList().find(x=>x.id===id);qEd=q?{...q}:{id:null,k:'exp',name:'',amt:0,cat:''};
 try{const c=curOf(cfg);const n=$('#qCu');n.textContent=c.sym;n.toggleAttribute('data-notr',c.code==='OTHER');if(c.code!=='OTHER'&&LANG==='en'&&EN[c.sym])n.textContent=EN[c.sym]}catch(_){}
 $('#qT').textContent=q?'تعديل الاختصار':'اختصار جديد';$('#qN').value=qEd.name;$('#qA').value=qEd.amt>0?qEd.amt:'';$('#qDel').hidden=!q;qPaint();$('#qs').hidden=false;setTimeout(()=>{if(!q)$('#qN').focus()},60)}
function qPaint(){document.querySelectorAll('#qK button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===qEd.k));const L=qCats(qEd.k);if(qEd.cat&&!L.includes(qEd.cat))L.unshift(qEd.cat);
 $('#qC').innerHTML=L.map(n=>`<option value="${esc(n)}" ${n===qEd.cat?'selected':''}>${esc(n)}</option>`).join('');if(!qEd.cat)qEd.cat=$('#qC').value}
function qClose(){qEd=null;$('#qs').hidden=true}
async function qSaveList(list,msg){cfg.quick=list;render();try{await write('cfg/main',()=>db.doc('cfg/main').update({quick:list}));if(msg)toast(msg)}catch(_){}}
$('#qK').onclick=e=>{const b=e.target.closest('button');if(!b||!qEd)return;qEd.k=b.dataset.k;qEd.cat='';qPaint()};
$('#qC').onchange=()=>{if(qEd)qEd.cat=$('#qC').value};
$('#qNo').onclick=qClose;$('#qs').onclick=e=>{if(e.target.id==='qs')qClose()};
$('#qf').onsubmit=async e=>{e.preventDefault();if(!qEd)return;const name=$('#qN').value.trim();if(!name){toast('اكتب اسماً للاختصار');$('#qN').focus();return}
 const raw=$('#qA').value.trim(),a=raw?toNum(raw):0;if(raw&&!(a>0)){toast('اكتب مبلغاً أكبر من صفر أو اترك الخانة فارغة');$('#qA').focus();return}
 const q={id:qEd.id||uid(),k:qEd.k,name:name.slice(0,40),amt:a>0?a:0,cat:$('#qC').value||''};const L=[...qList()];const i=L.findIndex(x=>x.id===q.id);if(i>=0)L[i]=q;else L.push(q);
 qClose();await qSaveList(L.slice(0,30),'تم حفظ الاختصار')};
$('#qDel').onclick=async()=>{if(!qEd?.id)return;const id=qEd.id,nm=qEd.name;if(!await ask(LANG==='en'?`Delete the “${nm}” shortcut? Entries you already logged stay.`:`حذف اختصار «${nm}»؟ التسجيلات السابقة تبقى كما هي.`,'حذف'))return;qClose();await qSaveList(qList().filter(x=>x.id!==id),'تم حذف الاختصار')};
async function qTap(id,btn){const q=qList().find(x=>x.id===id);if(!q)return;
 if(!(q.amt>0)){$('#undo').hidden=true;openForm({k:q.k,cat:q.cat||'',note:q.name,lock:true});return}
 qConfirm(q,btn)}
/* ask first: name, amount, category; warn on a repeat or when another month is open */
function qConfirm(q,btn){const en=LANG==='en',x=$('#qx'),ex=q.k==='exp',n=qToday(q),d=new Date(),other=S.y!==d.getFullYear()||S.m!==d.getMonth()+1;hideUndo();
 $('#qxT').textContent=ex?'تسجيل هذا المصروف؟':'تسجيل هذا الدخل؟';$('#qxN').textContent=q.name;
 const a=$('#qxA');a.className='num '+(ex?'e':'n');a.innerHTML=`<bdi dir="ltr">${ex?'−':'+'}${esc(nf.format(+q.amt))}</bdi> <small>${esc(cuTxt())}</small>`;
 $('#qxI').textContent=q.cat||'';$('#qxI').hidden=!q.cat||q.cat===q.name;
 const w=$('#qxW'),t=[];if(other)t.push(en?`It will be added to ${mlE(S.y,S.m)}, not this month.`:`سيُضاف إلى شهر ${S.m} · ${S.y}، وليس الشهر الحالي.`);if(n)t.push(en?`You already logged it ${n===1?'once':n+' times'} today.`:n===1?'سجّلته اليوم مرة من قبل.':n===2?'سجّلته اليوم مرتين من قبل.':`سجّلته اليوم ${n} ${n<=10?'مرات':'مرة'} من قبل.`);w.textContent=t.join(' ');w.hidden=!t.length;w.setAttribute('data-notr','');
 const ok=$('#qxOk');ok.textContent=ex?'تسجيل المصروف':'تسجيل الدخل';x.hidden=false;setTimeout(()=>{if(!x.hidden)ok.focus({preventScroll:true})},30);
 const close=()=>{x.hidden=true;ok.onclick=$('#qxNo').onclick=$('#qxE').onclick=x.onclick=null;try{btn?.isConnected&&btn.focus({preventScroll:true})}catch(_){}};
 $('#qxNo').onclick=close;x.onclick=e=>{if(e.target===x)close()};
 $('#qxE').onclick=()=>{close();openForm({k:q.k,cat:q.cat||'',note:q.name,amount:String(q.amt)})};
 ok.onclick=()=>{close();qAddNow(q)}}
const cuTxt=()=>{const c=curOf(cfg);return LANG==='en'&&c.code!=='OTHER'&&EN[c.sym]||c.sym},mlE=(y,m)=>new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric'}).format(new Date(y,m-1,1));
async function qAddNow(q){const tid=uid(),now=Date.now(),d=new Date(now),body={k:q.k,y:S.y,m:S.m,amount:+q.amt,cat:q.cat||'',note:q.name,ts:now,day:`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},en=LANG==='en';
 toast(en?`Logged: ${q.name} ${nf.format(q.amt)}`:`تم تسجيل ${q.name} ${nf.format(q.amt)}`);
 try{await write('tx/'+tid,()=>db.doc('tx/'+tid).set(body))}catch(_){}}
document.addEventListener('click',async e=>{const t=e.target.closest('[data-qt],[data-qa],[data-qe],[data-qmv],[data-qall],[data-qhide]');if(!t||!cfg)return;const d=t.dataset;
 if(d.qt!=null)return qTap(d.qt,t);
 if(d.qa!=null)return qOpen(null);
 if(d.qe!=null)return qOpen(d.qe);
 if(d.qall!=null){S.qAll=d.qall==='1';render();return}
 if(d.qhide!=null){const h=!cfg.qHide;cfg.qHide=h;render();try{await write('cfg/main',()=>db.doc('cfg/main').update({qHide:h}))}catch(_){}return}
 if(d.qmv!=null){const[i,dir]=d.qmv.split(',').map(Number),L=[...qList()],j=i+dir;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];await qSaveList(L)}});

/* ---------- motion: first view of Home / Year only ---------- */
const MOT={},MD=1000;
const calmM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return true}};
function motion(r,v){v.classList.remove('mo');if(r!=='home'&&r!=='year')return;if(calmM()||window.MZI?.busy())return;
 const now=performance.now();if(MOT[r]==null)MOT[r]=now;const t0=MOT[r],el=now-t0;if(el>=MD+600)return;
 v.classList.add('mo');v.style.setProperty('--el',(-Math.round(el))+'ms');
 clearTimeout(motion.t);motion.t=setTimeout(()=>v.classList.remove('mo'),MD+700-el);
 if(r!=='home')return;
 v.querySelectorAll('#hBal .num,.tlv .num,.hring b.num').forEach(e=>{const txt=e.textContent,pct=/%$/.test(txt),raw=txt.replace(/[,%\s]/g,''),fin=parseFloat(raw);if(!isFinite(fin)||fin===0)return;
  const dec=(raw.split('.')[1]||'').length,big=e.closest('.big'),neg=!!big&&big.classList.contains('neg'),ring=pct?e.closest('.hring'):null;if(neg)big.classList.remove('neg');
  const f=t=>{if(!e.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/MD)),q=1-Math.pow(1-k,3);
   if(k>=1){e.textContent=txt;if(neg)big.classList.add('neg');if(ring)ring.style.setProperty('--p',fin);return}
   const x=fin*q;e.textContent=pct?Math.round(x)+'%':nf.format(+x.toFixed(dec));if(ring)ring.style.setProperty('--p',x);requestAnimationFrame(f)};
  f(performance.now())})}

/* ---------- form: date in the app language ---------- */
const DTI='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
function fmtDt(ts){const d=new Date(ts),n=new Date(),en=LANG==='en',loc=en?'en-US':'ar-JO-u-nu-latn';
 let t;try{t=new Intl.DateTimeFormat(loc,{hour:'numeric',minute:'2-digit'}).format(d)}catch(_){t=p2(d.getHours())+':'+p2(d.getMinutes())}
 const sd=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();const y=new Date(n);y.setDate(n.getDate()-1);
 let ds;if(sd(d,n))ds=en?'Today':'اليوم';else if(sd(d,y))ds=en?'Yesterday':'أمس';else{try{ds=new Intl.DateTimeFormat(loc,{weekday:'long',day:'numeric',month:'long',...(d.getFullYear()!==n.getFullYear()?{year:'numeric'}:{})}).format(d)}catch(_){ds=d.toLocaleDateString()}}
 return ds+(en?', ':'، ')+t}
function paintDt(){if(!form)return;const v=$('#fDt').value;const t=v?new Date(v).getTime():NaN;
 $('#fDtV').innerHTML=`<span>${esc(isFinite(t)?fmtDt(t):(LANG==='en'?'Pick a date':'اختر التاريخ'))}</span>${DTI}`;
 const y=+$('#fY').value||form.y,m=+$('#fM').value||form.m,dy=isFinite(t)?new Date(t).getFullYear():y,dm=isFinite(t)?new Date(t).getMonth()+1:m,diff=dy!==y||dm!==m;
 if(diff)$('#fYM').hidden=false;
 $('#fYMn').innerHTML=$('#fYM').hidden?`${LANG==='en'?'Counts in':'يُحسب على'} <b>${LANG==='en'?'Month':'شهر'} ${m} · ${y}</b> <button type="button" class="lnk" id="fYMb">${LANG==='en'?'Change':'تغيير'}</button>`:'';
 const b=$('#fYMb');if(b)b.onclick=()=>{$('#fYM').hidden=false;paintDt();$('#fY').focus()}}

/* ---------- biometric unlock (WebAuthn, this device only) ---------- */
const BIO_FACE='<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M9 9v1.5M15 9v1.5M12 9v4h-1M9 16c1.7 1.3 4.3 1.3 6 0"/></svg>';
const BIO_FP='<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M6.5 5.5A8 8 0 0 1 20 11v1.5"/><path d="M4 9.5A8 8 0 0 0 4 13"/><path d="M8 19.5c1-1.8 1.5-4 1.5-6.5a2.5 2.5 0 0 1 5 0c0 1 0 2-.2 3"/><path d="M12 13c0 3-.8 5.8-2.3 8"/><path d="M7 11.5a5 5 0 0 1 10 0c0 3.5-.6 6-1.6 8.5"/><path d="M14.3 19.5c.3-.8.5-1.6.7-2.5"/></svg>';
const BIO_APPLE=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const bioIcon=()=>BIO_APPLE?BIO_FACE:BIO_FP;
const BIOK=()=>'mz_bio_'+(user?.uid||'');
let bioAvail=null,bioBusy=false;
(async()=>{try{bioAvail=!!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(_){bioAvail=false}if(S.route==='sec')render()})();
function bioGet(){try{const v=JSON.parse(localStorage.getItem(BIOK())||'null');return v&&v.id?v:null}catch(_){return null}}
const bioOn=()=>!!(sec&&bioAvail&&bioGet());
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
function derToRaw(d){d=new Uint8Array(d);let i=2;if(d[1]&0x80)i=2+(d[1]&0x7f);const rd=()=>{i++;const l=d[i++];let v=d.slice(i,i+l);i+=l;while(v.length>32&&v[0]===0)v=v.slice(1);const o=new Uint8Array(32);o.set(v,32-v.length);return o};const r=rd(),s=rd();const out=new Uint8Array(64);out.set(r);out.set(s,32);return out}
async function bioEnroll(){const en=LANG==='en';
 try{const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{id:location.hostname,name:en?'Mizaniyati':'ميزانيتي'},user:{id:new TextEncoder().encode(user.uid).slice(0,64),name:user.email||user.uid,displayName:myName()||user.email||'Mizaniyati'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
  if(!c)throw 0;let pk=null,alg=null;try{pk=c.response.getPublicKey?b64u(c.response.getPublicKey()):null;alg=c.response.getPublicKeyAlgorithm?c.response.getPublicKeyAlgorithm():null}catch(_){}
  localStorage.setItem(BIOK(),JSON.stringify({id:b64u(c.rawId),pk,alg,at:Date.now()}));toast(en?'Face ID / fingerprint unlock is on for this device':'تم تفعيل الفتح بالبصمة على هذا الجهاز');return true}
 catch(e){toast(e?.name==='NotAllowedError'?(en?'Not turned on. Try again when you’re ready.':'لم يتم التفعيل. جرّب مرة أخرى عندما تكون جاهزاً.'):(en?'This device couldn’t set up biometric unlock.':'تعذّر تفعيل البصمة على هذا الجهاز.'));return false}}
function bioOff(){try{localStorage.removeItem(BIOK())}catch(_){}}
async function bioVerify(a,chal,saved){const r=a.response,cd=JSON.parse(new TextDecoder().decode(r.clientDataJSON));
 if(cd.type!=='webauthn.get'||cd.challenge!==b64u(chal)||cd.origin!==location.origin)return false;
 const ad=new Uint8Array(r.authenticatorData);const rph=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(location.hostname)));
 for(let i=0;i<32;i++)if(ad[i]!==rph[i])return false;if((ad[32]&0x05)!==0x05)return false;
 if(!saved.pk)return true;
 const msg=new Uint8Array(ad.length+32);msg.set(ad);msg.set(new Uint8Array(await crypto.subtle.digest('SHA-256',r.clientDataJSON)),ad.length);
 try{if(saved.alg===-257){const k=await crypto.subtle.importKey('spki',ub64(saved.pk),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',k,r.signature,msg)}
  const k=await crypto.subtle.importKey('spki',ub64(saved.pk),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,derToRaw(r.signature),msg)}catch(_){return false}}
function unlockNow(){pinClear();pinBuf='';locked=false;$('#lkMsg').textContent='';ss.set('mz_seen',String(Date.now()));onMark();window.MZI?.unlock(introOpen);$('#lock').hidden=true;$('#lock').classList.remove('still');render()}
function lockMode(bio,msg){const en=LANG==='en',wasBio=$('#lock').classList.contains('bio')&&!$('#lock').hidden;$('#lock').classList.toggle('bio',bio);$('#lkBio').hidden=!bio;['#lkT','#lkD','#lkPad','#lkForgot'].forEach(q=>$(q).hidden=bio);
 $('#lkBioB').innerHTML=bioIcon();$('#lkBioB').setAttribute('aria-label',en?'Unlock with Face ID or fingerprint':'الفتح بالبصمة');$('#lkBioP').innerHTML=`<i aria-hidden="true">•••</i>${en?'Use PIN instead':'الدخول بالرمز'}`;
 const k=$('#lkBioK');k.hidden=!bioOn();k.innerHTML=bioIcon();k.setAttribute('aria-label',en?'Unlock with Face ID or fingerprint':'الفتح بالبصمة');
 $('#lock').classList.toggle('rise',!bio&&wasBio&&!lkEarly);if(!bio){if(msg!=null){$('#lkMsg').textContent=msg;$('#lkMsg').classList.toggle('soft',!!msg)}}}
async function bioTry(){if(bioBusy||!bioOn()||$('#lock').hidden)return;const saved=bioGet(),en=LANG==='en';bioBusy=true;$('#lkBioT').textContent=en?'Checking it’s you…':'جارٍ التحقق…';$('#lkBioB').classList.add('on');
 const chal=rnd(32);let ok=false;
 try{const a=await navigator.credentials.get({publicKey:{challenge:chal,rpId:location.hostname,allowCredentials:[{type:'public-key',id:ub64(saved.id),transports:['internal']}],userVerification:'required',timeout:60000}});ok=!!a&&await bioVerify(a,chal,saved)}catch(_){ok=false}
 bioBusy=false;$('#lkBioB').classList.remove('on');
 if(ok){unlockNow();return}
 lockMode(false,en?'Not verified. Enter your PIN, or try Face ID / fingerprint again.':'لم يتم التحقق. أدخل الرمز، أو جرّب البصمة مرة أخرى.')}
function bioStart(){if(!bioOn()){lockMode(false);return}lockMode(true);$('#lkBioT').textContent=LANG==='en'?'Tap to unlock':'اضغط للفتح بالبصمة';
 if(document.hasFocus())bioTry();else addEventListener('focus',()=>bioTry(),{once:true})}
$('#lkBioB').onclick=()=>bioTry();$('#lkBioK').onclick=e=>{e.stopPropagation();bioTry()};$('#lkBioP').onclick=()=>lockMode(false,'');
function bioCard(){const en=LANG==='en',on=!!bioGet();if(!bioAvail)return '';
 return `<section class="card" data-notr><div class="biorow"><span class="bioic">${bioIcon()}</span><span class="biotx"><b>${en?'Unlock with Face ID or fingerprint':'الفتح بالبصمة أو الوجه'}</b><small>${en?'Use your face or fingerprint instead of typing the PIN on this device.':'استخدم بصمة الوجه أو الإصبع بدل كتابة الرمز على هذا الجهاز.'}</small></span><button type="button" class="tgl" role="switch" aria-checked="${on}" data-bio="1" aria-label="${en?'Unlock with Face ID or fingerprint':'الفتح بالبصمة أو الوجه'}"></button></div><p class="mut biont">${en?'Your face and fingerprint stay on this device and never reach us. Your PIN always works as a backup. Your phone may also accept its own passcode.':'تبقى البصمة في جهازك فقط ولا تصل إلينا، والرمز يعمل دائماً بديلاً. قد يقبل جهازك رمز قفله أيضاً بدل البصمة.'}</p></section>`}
document.addEventListener('click',async e=>{const t=e.target.closest('[data-bio]');if(!t||!sec)return;if(bioGet()){bioOff();toast(LANG==='en'?'Biometric unlock is off on this device':'تم إيقاف الفتح بالبصمة على هذا الجهاز');render();return}t.disabled=true;await bioEnroll();t.disabled=false;render()});

/* ---------- email confirmation gate ---------- */
let signing=false,vFail=false;
const verKey=()=>'mz_vs_'+(auth?.currentUser?.uid||'');
async function sendVer(){const cu=auth?.currentUser;if(!cu)return;auth.languageCode=LANG;
 try{await F.sendEmailVerification(cu,{url:location.origin+location.pathname+'?vl='+LANG});vFail=false;const t=String(Date.now());try{localStorage.setItem('mz_vsent',t);localStorage.setItem(verKey(),t)}catch(_){}}
 catch(x){vFail=true;throw x}}
/* unconfirmed account opened on a device that has not asked for the message in the last day: send it without being asked */
async function autoVer(id){if(signing||user?.uid!==id||auth?.currentUser?.uid!==id||auth.currentUser.emailVerified)return;let last=0;try{last=+localStorage.getItem(verKey())||0}catch(_){}if(Date.now()-last<864e5)return;
 try{await sendVer()}catch(_){}render()}
function verGate(){const en=LANG==='en',em=esc(user?.email||'');
 return `<section class="card vgate" data-notr><span class="vgi" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg></span>
 <h2>${en?'Confirm your email to continue':'أكّد بريدك الإلكتروني للمتابعة'}</h2>
 ${vFail?`<p class="vgf" role="alert">${en?"The message couldn't be sent to":'تعذّر إرسال الرسالة إلى'} <bdi dir="ltr"><b>${em}</b></bdi>. ${en?'Tap “Resend the link” to try again.':'اضغط «إعادة إرسال الرابط» للمحاولة مرة أخرى.'}</p>`:`<p>${en?'We sent a confirmation link to':'أرسلنا رابط التأكيد إلى'} <bdi dir="ltr"><b>${em}</b></bdi>.</p>`}
 <p class="mut">${en?'Open the email from “ميزانيتي · Mizaniyati” and tap the link. If a Google page opens, tap the button on it, then come back here. Not in your inbox? Look in the spam folder and mark it “Not spam”.':'افتح رسالة «ميزانيتي · Mizaniyati» واضغط الرابط فيها. ستفتح صفحة من Google بالإنجليزية، اضغط الزر الموجود فيها ثم ارجع إلى هنا. لم تجد الرسالة؟ ابحث في البريد غير المرغوب واختر «ليس غير مرغوب».'}</p>
 <div class="vga"><button class="btn p" data-act="vchk">${en?'I’ve confirmed':'أكّدته'}</button><button class="btn" data-act="vres">${en?'Resend the link':'إعادة إرسال الرابط'}</button></div>
 <button class="lnk vgo" data-act="signout">${en?'Use a different email':'استخدام بريد آخر'}</button></section>`}
setInterval(()=>{if(user&&!user.emailVerified&&!document.hidden)verRefresh()},8000);

/* ---------- form ---------- */
function openForm(o){try{const c=curOf(cfg);const n=$('#fCu');n.textContent=c.sym;n.toggleAttribute('data-notr',c.code==='OTHER');if(c.code!=='OTHER'&&LANG==='en'&&EN[c.sym])n.textContent=EN[c.sym]}catch(_){}form={id:null,k:'exp',amount:'',cat:'',y:S.y,m:S.m,note:'',wd:false,...o};$('#sheet').hidden=false;fillForm();setTimeout(()=>$('#fAmt').focus(),50)}
const NOUN={exp:'مصروف',inc:'دخل'};
function fillForm(){const f=form;const sv=f.k==='sav';
 $('#fTitle').textContent=sv?(f.wd?(f.id?'تعديل سحب من الصندوق':'سحب من صندوق الادخار'):(f.id?'تعديل إيداع في الصندوق':'إيداع في صندوق الادخار')):f.lock||f.id?(f.id?'تعديل '+NOUN[f.k]:NOUN[f.k]+' جديد'):'تسجيل جديد';
 $('#fKind').hidden=!!(f.lock||f.id);$('#fAmtL').textContent=sv?(f.wd?'مبلغ السحب':'مبلغ الإيداع'):'المبلغ';$('#fSave').textContent=sv?(f.wd?'سحب':'إيداع'):'حفظ';
 $('#fSave').style.background=sv?'var(--okhero)':'';$('#fSave').style.borderColor=sv?'var(--okhero)':'';$('#fSave').style.color=sv?'#fff':'';
 document.querySelectorAll('#fKind button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===f.k));
 $('#fAmt').value=f.amount;$('#fDt').value=dtLocal(f.ts);$('#fNote').value=f.note;$('#fCat').value=f.cat;$('#fCatW').hidden=f.k==='sav';
 $('#fY').innerHTML=years().map(y=>`<option ${y===f.y?'selected':''}>${y}</option>`).join('');fillMonths();$('#fDel').hidden=!f.id;$('#fMic').hidden=!dict;chips();$('#fYM').hidden=true;paintDt()}
function fillMonths(){const ms=per(form.y)?.months||ALLM;if(!ms.includes(form.m))form.m=ms[ms.length-1];$('#fM').innerHTML=ms.map(m=>`<option ${m===form.m?'selected':''}>${m}</option>`).join('')}
$('#fCatEd').onclick=async()=>{const f=readForm();if(!f)return;if(String(f.amount||'').trim()&&!await ask('الانتقال إلى التصنيفات؟ لن يُحفظ هذا التسجيل.','انتقال'))return;closeForm();S.pt='cats';S.py=f.y;if(S.route==='prefs')render();else location.hash='prefs'};
function chips(){const L=catList(form.k,form.y),c0=String(form.cat||'').trim();if(c0&&!L.includes(c0))L.unshift(c0); /* an older entry keeps its own category */

 $('#fChips').innerHTML=L.map(n=>`<button type="button" class="chip" data-c="${esc(n)}" aria-pressed="${n===form.cat}">${esc(n)}</button>`).join('')}
function readForm(){if(!form)return null;return{...form,amount:$('#fAmt').value,note:$('#fNote').value,cat:$('#fCat').value,y:+$('#fY').value||form.y,m:+$('#fM').value||form.m,ts:(()=>{const v=$('#fDt').value;const t=v?new Date(v).getTime():NaN;return isFinite(t)?t:(form.ts||Date.now())})()}}
function closeForm(){form=null;$('#sheet').hidden=true;if(dictOn)dict.stop().catch(()=>{})}
async function saveForm(e){e.preventDefault();const f=readForm();let a=toNum(f.amount);
 if(!(a>0)){toast('اكتب مبلغاً أكبر من صفر');$('#fAmt').focus();return}
 if(f.k==='sav'&&f.wd){const bal=savTotal()-(f.id?(tx.find(x=>x.id===f.id)?.amount||0):0);if(a>bal&&!await ask(`مبلغ السحب (${nf.format(a)}) أكبر من رصيد الصندوق (${nf.format(bal)}). متابعة؟`,'متابعة'))return;a=-a}
 const id=f.id||uid();
 const body={k:f.k,y:f.y,m:f.m,amount:a,cat:f.k==='sav'?'':f.cat.trim(),note:f.note.trim(),ts:f.ts||Date.now(),day:(()=>{const d=new Date(f.ts||Date.now());return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`})()};
 closeForm();if(!navigator.onLine)toast(LANG==='en'?'Saved on this device. It will sync when you are back online.':'حُفظ على جهازك، وسيُرفع عند عودة الاتصال.');try{await write('tx/'+id,()=>db.doc('tx/'+id).set(body));if(navigator.onLine)toast('تم الحفظ')}catch(_){}}

/* ---------- speech ---------- */
let dictOn=false,heard='';
const nrm=s=>String(s||'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/^ال/,'').trim();
const WN={'واحد':1,'اثنين':2,'ثنتين':2,'ثلاث':3,'ثلاثه':3,'تلاته':3,'اربع':4,'اربعه':4,'خمس':5,'خمسه':5,'ست':6,'سته':6,'سبع':7,'سبعه':7,'ثمان':8,'ثمانيه':8,'تمانيه':8,'تسع':9,'تسعه':9,'عشر':10,'عشره':10,'عشرين':20,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'ثمانين':80,'تسعين':90,'ميه':100,'مئه':100,'ميتين':200,'الف':1000,'نص':.5};
function parse(t){const w=t.split(/\s+/).map(nrm);const f={};
 const dm=t.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+(?:[.,٫]\d+)?/);
 if(dm)f.amount=dm[0].replace(/[,٫]/,'.');else{let n=0,hit=false;for(const x of w){const b=x.replace(/^و/,'');if(WN[b]!=null){n+=WN[b];hit=true}}if(hit)f.amount=String(n)}
 const T=nrm(t);if(/ادخر|وفرت|توفير|ادخار|حطيت.*صندوق/.test(T))f.k='sav';else if(/استلمت|قبضت|دخل|ربحت|جاني|اجاني|اخذت/.test(T))f.k='inc';else if(/صرفت|دفعت|اشتريت|شريت/.test(T))f.k='exp';
 const k=f.k||form.k;if(k==='exp'){const cs=(per(form.y)?.caps||[]).map(c=>c.name).filter(Boolean);
  const hit=cs.find(c=>c.split(/\s+/).map(nrm).filter(x=>x.length>2).some(x=>w.some(y=>y.length>2&&(y.includes(x)||x.includes(y)))));if(hit)f.cat=hit}
 f.note=t.trim();return f}
function applySpeech(t){const f=parse(t);Object.assign(form,readForm(),Object.fromEntries(Object.entries(f).filter(([,v])=>v!=null)));fillForm()}

/* ---------- backup ---------- */
async function doJson(){if(!dl){toast('التنزيل غير متاح في هذا العرض. افتح الموقع في المتصفح.');return}
 const data=JSON.stringify({app:'mizaniyati',v:1,at:new Date().toISOString(),cfg,paid,tx},null,1);
 try{await dl.save({filename:`ميزانيتي-نسخة-${today()}.json`,data});await write('cfg/main',()=>db.doc('cfg/main').update({lastBackup:today()}));toast('تم تنزيل النسخة الاحتياطية')}catch(e){if(e?.code!=='declined')toast('تعذّر التنزيل'+(e?.code==='host_unavailable'?': افتح الموقع في المتصفح.':''))}}
async function doCsv(){if(!dl){toast('التنزيل غير متاح في هذا العرض.');return}const en=LANG==='en';
 const q=v=>{let t=String(v??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return `"${t.replace(/"/g,'""')}"`};const dt=ts=>{if(!ts)return '';const d=new Date(ts);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
 const TN=en?{exp:'Expense',inc:'Income',sav:'Savings deposit',wd:'Savings withdrawal',fe:'Fixed expense (paid)',fi:'Fixed income (received)'}:{exp:'مصروف',inc:'دخل',sav:'إيداع ادخار',wd:'سحب ادخار',fe:'بند ثابت مدفوع',fi:'بند ثابت مستلم'};
 const R2=[];tx.forEach(e=>R2.push({ts:e.ts||0,ym:K(e.y,e.m),t:e.k==='sav'?(e.amount<0?TN.wd:TN.sav):TN[e.k],c:e.cat||'',a:Math.abs(+e.amount||0),n:e.note||''}));
 Object.entries(paid).forEach(([k,p])=>{const[y,m]=k.split('-').map(Number);const its=per(y)?.items||[];(p?.ids||[]).forEach(id=>{const it=its.find(i=>i.id===id);if(!it)return;const ov=p.amt?.[id];R2.push({ts:p.at?.[id]||0,ym:k,t:it.type==='exp'?TN.fe:TN.fi,c:it.name,a:+(ov??amtAt(it,m))||0,n:''})})});
 R2.sort((a,b)=>a.ym.localeCompare(b.ym)||a.ts-b.ts);
 const H=en?['Date','Month','Type','Category / item','Amount','Note']:['التاريخ','الشهر','النوع','التصنيف أو البند','المبلغ','ملاحظة'];
 const csv=[H.join(','),...R2.map(r=>[dt(r.ts),r.ym,q(r.t),q(r.c),r.a,q(r.n)].join(','))].join('\r\n');
 try{await dl.save({filename:`${en?'mizaniyati-log':'ميزانيتي-السجل'}-${today()}.csv`,data:csv});toast('تم التنزيل')}catch(e){if(e?.code!=='declined')toast('تعذّر التنزيل')}}
async function doRestore(file){let B;try{B=JSON.parse(await file.text())}catch(_){toast('الملف غير صالح');return}
 if(B?.app!=='mizaniyati'||!B.cfg?.periods||!Array.isArray(B.tx)){toast('هذا ليس ملف نسخة احتياطية من ميزانيتي');return}
 {const T=[];for(const e of B.tx){const x=normTx(e);if(x&&SAFEID.test(String(e?.id??'')))T.push({...x,id:String(e.id)})}const C=normCfg(B.cfg);const PD={};for(const[k,v]of Object.entries(B.paid&&typeof B.paid==='object'?B.paid:{}))if(/^\d{4}-\d{2}$/.test(k))PD[k]=normPaid(v);
  if(!C||!Object.keys(C.periods).length||T.length!==B.tx.length){toast('الملف غير صالح');return}B={...B,tx:T,cfg:C,paid:PD}}
 if(!await ask(`سيتم استبدال كل بياناتك الحالية بمحتوى النسخة (${B.tx.length} تسجيل، بتاريخ ${String(B.at||'').slice(0,10)}). متابعة؟`,'استرجاع'))return;
 const pr=$('#rProg');const say=t=>{if(pr)pr.textContent=t};
 try{say('جارٍ الاسترجاع…');const keep=new Set(B.tx.map(e=>e.id));
  for(const e of tx.filter(e=>!keep.has(e.id)))await db.doc('tx/'+e.id).delete();
  let i=0;for(const e of B.tx){const{id,...b}=e;await db.doc('tx/'+id).set(b);if(++i%10===0)say(`تم ${i} من ${B.tx.length}`)}
  for(const k of Object.keys(paid))if(!B.paid?.[k])await db.doc('paid/'+k).delete();
  for(const[k,v]of Object.entries(B.paid||{}))await db.doc('paid/'+k).set(v);
  if(cfg?.tour)B.cfg.tour=1;else delete B.cfg.tour;await db.doc('cfg/main').set(B.cfg);say('اكتمل الاسترجاع.');toast('تم استرجاع البيانات');D=null;dirty=false}catch(e){say('توقف الاسترجاع بسبب خطأ. أعد المحاولة.')}}


const CAPDEF_=()=>LANG==='en'?['Food & groceries','Restaurants & outings','Coffee & drinks','Transport & fuel','Clothes & shoes','Personal care','Gifts & occasions']:['طعام وبقالة','مطاعم وطلعات','قهوة ومشروبات','مواصلات ووقود','ملابس وأحذية','عناية شخصية','هدايا ومناسبات'];
const FXSUG_=()=>LANG==='en'?['Rent','Car installment','Loan installment','Electricity bill','Water bill','Internet bill','Phone bill','Social security','Subscriptions']:['إيجار','قسط سيارة','قسط قرض','فاتورة كهرباء','فاتورة مياه','فاتورة الإنترنت','فاتورة الهاتف','الضمان الاجتماعي','اشتراكات'];
let W=null;
function wizInit(){const d=new Date();W={st:1,mode:'',pay:'',hasFx:null,cur:curGuess(),curSym:'',sal:'',ext:'',items:[],ym:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,amt:'',sav:'',caps:CAPDEF_().map(n=>({name:n,amount:''})),icats:['عمل إضافي',...ICATS.slice(1,-1)].map(n=>({name:shN(n)})),icO:null}}
function wizRead(){document.querySelectorAll('[data-wv]').forEach(n=>{const[k,i,f]=n.dataset.wv.split('|');if(i==null)W[k]=n.value;else W[k][+i][f]=n.value})}
function wizHTML(){if(!W)wizInit();const st=W.st,nm=esc(user?.displayName||'');const bar=`<div class="stp">${[1,2,3,4,5].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`;
 const nav=(next,back=true)=>`<div class="acts">${back?'<button class="btn" data-w="back">رجوع</button>':''}<button class="btn p" data-w="${next}">${next==='done'?'ابدأ الاستخدام':'التالي'}</button></div><p id="wzMsg" class="mut" role="alert" style="color:var(--bad)"></p>`;
 const opt=(w,v,cur,t,sub)=>`<button type="button" data-w="${w}" data-v="${v}" aria-pressed="${cur===v}"><span class="rd" aria-hidden="true"></span><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
 let b='';
 if(st===1)b=`<h2>أهلاً${nm?' '+nm:''}، لنجهّز ميزانيتك</h2><p class="mut">خمس خطوات قصيرة، ويمكنك تعديل كل شيء لاحقاً من الإعدادات.</p>
  <p class="wq">كيف يصلك دخلك؟</p><div class="wch">${opt('mode','sal',W.mode,'راتب شهري ثابت','يصلك مبلغ محدد كل شهر')}${opt('mode','free',W.mode,'دخل غير ثابت','عمل حر أو دخل يختلف من شهر إلى آخر')}</div>
  ${nav('n2',false)}<p class="mut" style="text-align:center;margin:14px 0 0">لديك نسخة احتياطية من ميزانيتي؟ <button class="lnk" id="bRes" type="button">استرجعها</button></p><p id="rProg" class="mut" style="text-align:center"></p>`;
 else if(st===2&&W.mode==='sal')b=`<h2>راتبك</h2>
  <label class="f" for="wSal">راتبك الشهري الصافي</label><input class="in" id="wSal" inputmode="decimal" data-wv="sal" value="${esc(W.sal)}" placeholder="مثال: 750">
  <p class="wq">متى ينزل راتبك؟</p><div class="wch two">${opt('pay','start',W.pay,'أول الشهر','يغطي مصاريف الشهر نفسه')}${opt('pay','end',W.pay,'آخر الشهر','يغطي مصاريف الشهر التالي')}</div><p class="wh">اختر الأقرب لموعد راتبك.</p>
  <label class="f" for="wExt">دخل إضافي ثابت كل شهر (اختياري)</label><input class="in" id="wExt" inputmode="decimal" data-wv="ext" value="${esc(W.ext)}" placeholder="مثال: عمل جانبي">${nav('n3')}`;
 else if(st===2)b=`<h2>دخلك</h2><p class="mut">سجّل دخلك كلما استلمته من زر «+ دخل»، ويُضاف مباشرة إلى المتاح للصرف. لن نعتمد على أرقام متوقعة.</p>
  <label class="f" for="wExt">دخل منتظم كل شهر (اختياري)</label><input class="in" id="wExt" inputmode="decimal" data-wv="ext" value="${esc(W.ext)}" placeholder="مثال: إيجار أو مصروف شهري"><p class="wh">اتركه فارغاً إن لم يكن لديك دخل منتظم.</p>${nav('n3')}`;
 else if(st===3)b=`<h2>التزاماتك الشهرية الثابتة</h2><p class="mut">مثل الإيجار والأقساط والفواتير التي تدفعها كل شهر.</p>
  <p class="wq">هل لديك التزامات شهرية ثابتة؟</p><div class="wch two">${opt('fx','1',W.hasFx===true?'1':W.hasFx===false?'0':'','نعم','')}${opt('fx','0',W.hasFx===true?'1':W.hasFx===false?'0':'','لا','')}</div>
  ${W.hasFx?`<p class="wh" style="margin-bottom:8px">اضغط على اقتراح لإضافته، ثم اكتب مبلغه.</p><div class="sug">${FXSUG_().filter(n=>!W.items.some(i=>i.name===n)).map(n=>`<button class="chip" data-w="sug" data-n="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>
  ${W.items.map((i,k)=>`<div class="row"><input class="in" data-wv="items|${k}|name" value="${esc(i.name)}" placeholder="اسم البند" aria-label="اسم البند"><input class="in" data-wv="items|${k}|amount" inputmode="decimal" value="${esc(i.amount)}" placeholder="المبلغ" aria-label="المبلغ"><button class="x" data-w="del" data-k="${k}" aria-label="حذف البند">×</button></div>`).join('')}
  <button class="btn" data-w="add">+ بند آخر</button>`:''}${nav('n4')}`;
 else if(st===4){const fr=W.mode==='free',sa=W.pay==='start';
  b=`<h2>من أين تبدأ؟</h2><label class="f" for="wCur">العملة</label><select class="in" id="wCur" data-wv="cur">${curOpts(W.cur)}</select>${W.cur==='OTHER'?`<label class="f" for="wCurS">رمز العملة</label><input class="in" id="wCurS" data-wv="curSym" maxlength="6" value="${esc(W.curSym)}" placeholder="مثال: ل.ل">`:''}<p class="mut">${fr?(W.hasFx?'يُحسب المتاح للصرف من المبلغ المتوفر والدخل الذي تستلمه فعلاً، بعد حجز التزامات الشهر، ويُدوَّر الباقي إلى الشهر التالي.':'يُحسب المتاح للصرف من المبلغ المتوفر والدخل الذي تستلمه فعلاً، ويُدوَّر الباقي إلى الشهر التالي.'):sa?'يُحسب المتاح للصرف في كل شهر من راتب الشهر نفسه بعد دفع التزاماته، ويُدوَّر الباقي إلى الشهر التالي.':'المتاح للصرف هو ما معك فعلاً. وعند نزول راتبك تُحجز منه الالتزامات التي لم تُدفع بعد، وفي نهاية الشهر يُدوَّر الباقي كله إلى الشهر التالي.'}</p>
  <label class="f" for="wYm">شهر البداية</label><input class="in" id="wYm" type="month" data-wv="ym" value="${esc(W.ym)}">
  <label class="f" for="wAmt">${fr?'كم معك الآن؟':sa?'كم يتبقى معك للمصاريف اليومية حتى نهاية هذا الشهر؟':'كم معك الآن للمصاريف اليومية حتى الراتب القادم؟'}</label><input class="in" id="wAmt" inputmode="decimal" data-wv="amt" value="${esc(W.amt)}" placeholder="نقداً وفي البنك">${fr&&W.hasFx?'<p class="wh">اكتب كل المبلغ الذي معك، قبل دفع التزامات هذا الشهر.</p>':''}
  <label class="f" for="wSav">مدخرات حالية (اختياري)</label><input class="in" id="wSav" inputmode="decimal" data-wv="sav" value="${esc(W.sav)}" placeholder="0">${nav('n5')}`}
 else b=`<h2>التصنيفات والسقوف</h2><p class="mut">تختار منها عند كل تسجيل. جاهزة للاستخدام، ويمكنك تعديلها الآن أو لاحقاً من الإعدادات.</p>
  <h3 class="wzh">تصنيفات المصروفات</h3><div class="wzc"><span>التصنيف</span><span>السقف (اختياري)</span></div>
  ${W.caps.map((c,k)=>`<div class="row"><input class="in" data-wv="caps|${k}|name" value="${esc(c.name)}" aria-label="التصنيف"><input class="in" data-wv="caps|${k}|amount" inputmode="decimal" value="${esc(c.amount)}" placeholder="بدون سقف" aria-label="السقف الشهري" style="padding-inline:10px"><button class="x" data-w="cdel" data-k="${k}" aria-label="حذف التصنيف">×</button></div>`).join('')}
  <button class="btn" data-w="cadd">+ تصنيف مصروف</button>
  <button type="button" class="wzx" data-w="ico" aria-expanded="${(W.icO??W.mode==='free')}"><b>تصنيفات الدخل (${W.icats.length})</b><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M6 9l6 6 6-6"/></svg></button>
  ${(W.icO??W.mode==='free')?W.icats.map((c,k)=>`<div class="row one"><input class="in" data-wv="icats|${k}|name" value="${esc(c.name)}" placeholder="اسم التصنيف" aria-label="تصنيف دخل" maxlength="80"><button class="x" data-w="idel" data-k="${k}" aria-label="حذف التصنيف">×</button></div>`).join('')+'<button type="button" class="btn sm" data-w="iadd">+ تصنيف دخل</button>':''}${nav('done')}`;
 return `<div class="wz"><section class="card">${bar}${b}</section><p style="text-align:center"><a class="lnk" href="#account">${esc(user?.email||'')} · الحساب</a></p></div>`}
async function wizAct(a,t){wizRead();const msg=t2=>{const n=$('#wzMsg');if(n)n.textContent=t2};const go=n=>{W.st=n;render();window.scrollTo(0,0)};
 if(a==='back')return go(Math.max(1,W.st-1));
 if(a==='mode'){W.mode=t.dataset.v;render();return}
 if(a==='pay'){W.pay=t.dataset.v;render();return}
 if(a==='fx'){W.hasFx=t.dataset.v==='1';render();return}
 if(a==='n2'){if(!W.mode)return msg('اختر كيف يصلك دخلك.');return go(2)}
 if(a==='sug'){W.items.push({name:t.dataset.n,amount:''});render();requestAnimationFrame(()=>{const n=document.querySelector(`[data-wv="items|${W.items.length-1}|amount"]`);n?.focus()});return}
 if(a==='add'){W.items.push({name:'',amount:''});render();requestAnimationFrame(()=>document.querySelector(`[data-wv="items|${W.items.length-1}|name"]`)?.focus());return}
 if(a==='del'){W.items.splice(+t.dataset.k,1);render();return}
 if(a==='ico'){W.icO=!(W.icO??W.mode==='free');render();return}
 if(a==='iadd'){W.icats.push({name:''});render();requestAnimationFrame(()=>[...document.querySelectorAll('[data-wv^="icats|"]')].pop()?.focus());return}
 if(a==='idel'){W.icats.splice(+t.dataset.k,1);render();return}
 if(a==='cadd'){W.caps.push({name:'',amount:''});render();return}
 if(a==='cdel'){W.caps.splice(+t.dataset.k,1);render();return}
 if(a==='n3'){if(W.mode==='sal'){if(!(toNum(W.sal)>0))return msg('اكتب راتبك الشهري.');if(!W.pay)return msg('اختر متى ينزل راتبك.')}if(W.ext!==''&&!(toNum(W.ext)>=0))return msg('اكتب مبلغاً صحيحاً.');return go(3)}
 if(a==='n4'){if(W.hasFx===null)return msg('اختر هل لديك التزامات شهرية ثابتة.');if(W.hasFx){const bad=W.items.find(i=>i.name.trim()&&!(toNum(i.amount)>0));if(bad)return msg(`اكتب مبلغ «${bad.name}».`);if(!W.items.some(i=>i.name.trim()&&toNum(i.amount)>0))return msg('أضف التزاماً واحداً على الأقل، أو اختر «لا».')}return go(4)}
 if(a==='n5'){if(!/^\d{4}-\d{2}$/.test(W.ym))return msg('اختر شهر البداية.');if(!(toNum(W.amt)>=0)||W.amt==='')return msg('اكتب المبلغ المتوفر معك الآن، ولو كان صفراً.');if(W.cur==='OTHER'&&!W.curSym.trim())return msg('اكتب رمز العملة.');return go(5)}
 if(a==='done'){const[y,m]=W.ym.split('-').map(Number);const ms1=ALLM.filter(x=>x>=m);
  const fr=W.mode==='free';const base=[...(fr?[]:[{name:LANG==='en'?'Salary':'الراتب',type:'sal',amount:toNum(W.sal)}]),...(toNum(W.ext)>0?[{name:fr?(LANG==='en'?'Regular income':'دخل منتظم'):(LANG==='en'?'Fixed extra income':'دخل إضافي ثابت'),type:'ext',amount:toNum(W.ext)}]:[]),...(W.hasFx?W.items:[]).filter(i=>i.name.trim()&&toNum(i.amount)>0).map(i=>({name:i.name.trim(),type:'exp',amount:toNum(i.amount)}))];
  const caps=W.caps.filter(c=>c.name.trim()).map(c=>({name:c.name.trim(),amount:toNum(c.amount)>0?toNum(c.amount):0}));
  const P=ms=>({months:ms,items:base.map(i=>({id:uid(),...i,months:[...ms]})),caps:caps.map(c=>({id:uid(),...c})),icats:[...new Set(W.icats.map(c=>c.name.trim()).filter(n=>n&&n!=='أخرى'))].map(name=>({id:uid(),name}))});
  const body={periods:{[y]:P(ms1),[y+1]:P(ALLM)},goal:0,created:today(),inc:{mode:W.mode,pay:fr?'end':W.pay},hasFx:!!W.hasFx,cur:W.cur==='OTHER'?{code:'OTHER',sym:W.curSym.trim().slice(0,6)}:{code:W.cur},names:(()=>{const n=user?.displayName||'';return n?{[/[\u0600-\u06FF]/.test(n)?'ar':'en']:n}:{}})(),open:{ym:W.ym,amount:String(toNum(W.amt)||0),sav:String(toNum(W.sav)||0),savNote:''},reviewed:K(y,m)};
  t.disabled=true;try{await write('cfg/main',()=>db.doc('cfg/main').set(body));W=null;S.y=y;S.m=m;window.scrollTo(0,0);toast('جاهز! ميزانيتك مضبوطة الآن')}catch(_){t.disabled=false}}}



V.privacy=()=>`<h2>الخصوصية</h2><section class="card"><ul class="pv">
 <li><b>أين تُحفظ بياناتك؟</b><p>في حسابك على خدمة Google Firebase، وترتبط ببريدك الإلكتروني.</p></li>
 <li><b>من يستطيع رؤيتها؟</b><p>أنت فقط من بين مستخدمي الموقع، فلا يستطيع أي مستخدم آخر الوصول إليها. ولا نشاركها مع أي جهة ولا نستخدمها لأي غرض آخر.</p></li>
 <li><b>ماذا نحفظ؟</b><p>اسمك وبريدك، وبنود ميزانيتك وتسجيلاتك وإعداداتك. لا نطلب أي بيانات بنكية ولا أرقام بطاقات.</p></li>
 <li><b>هل يمكنني حذفها؟</b><p>نعم، في أي وقت. احذف حسابك من صفحة الحساب فتُحذف كل بياناتك نهائياً، ويمكنك تنزيل نسخة منها قبل ذلك من النسخ الاحتياطي.</p></li>
</ul></section>`;

const TIPS={home:'الرصيد الحالي هو ما معك فعلاً، والمتاح للصرف هو ما يمكنك صرفه هذا الشهر بعد حجز الالتزامات.',fixed:'علّم البند عند دفعه أو استلامه، واضغط على القلم لتعديل مبلغه في هذا الشهر فقط.',log:'اضغط على أي تسجيل لتعديله أو حذفه، واستخدم النوع والتصنيف لتصفية السجل.',prefs:'البنود والتصنيفات هنا لكل سنة على حدة. عدّل ما تريد ثم اضغط «حفظ».'};
function tipHTML(k){if(!cfg||cfg.tips?.[k]||k==='home'||!TIPS[k])return '';return `<div class="tip"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg><p>${TIPS[k]}</p><button class="btn sm" data-tip="${k}">فهمت</button></div>`}
function verBanner(){if(!user||user.emailVerified)return '';return `<div class="vb"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg><div class="vt"><b>أكّد بريدك الإلكتروني</b><small>أرسلنا رابط التأكيد إلى <bdi dir="ltr" data-notr>${esc(user.email||'')}</bdi>. افحص البريد غير المرغوب أيضاً.</small><small class="vhint">ستصلك رسالة من ميزانيتي. اضغط الرابط فيها لتأكيد بريدك.</small><div class="acts"><button class="btn sm" data-act="vres">إعادة الإرسال</button><button class="btn sm p" data-act="vchk">أكّدته</button></div></div></div>`}
V.terms=()=>`<h2>شروط الاستخدام</h2><section class="card"><ul class="pv">
 <li><b>ما هي ميزانيتي؟</b><p>أداة شخصية لمتابعة دخلك ومصروفاتك والتزاماتك. ليست استشارة مالية أو محاسبية.</p></li>
 <li><b>مسؤوليتك</b><p>أنت مسؤول عن صحة الأرقام التي تدخلها وعن قراراتك المالية المبنية عليها.</p></li>
 <li><b>الخدمة</b><p>الموقع مجاني ويُقدَّم كما هو، وقد تتغير ميزاته أو تتوقف. ننصح بتنزيل نسخة احتياطية بانتظام.</p></li>
 <li><b>الاستخدام المقبول</b><p>لا تستخدم الموقع لأي غرض مخالف للقانون، ولا تحاول الوصول إلى بيانات غيرك.</p></li>
 <li><b>الموافقة</b><p>باستخدامك الموقع فأنت توافق على هذه الشروط وعلى <a class="lnk" href="#privacy">سياسة الخصوصية</a>. يمكنك حذف حسابك في أي وقت.</p></li>
</ul></section>`;
let fbT='bug',fbDraft='',fbSent=false;
V.feedback=()=>fbSent?`<h2>أرسل ملاحظة</h2><section class="card"><div class="emp"><b>وصلت رسالتك، شكراً لك</b><p>نقرأ كل الرسائل، وقد نردّ عليك على بريدك.</p><button class="btn" data-act="fbagain">إرسال ملاحظة أخرى</button></div></section>`
 :`<h2>أرسل ملاحظة</h2><section class="card"><p class="mut">مشكلة واجهتك أو فكرة لتحسين الموقع؟ اكتبها هنا وتصل مباشرة إلى المطوّر.</p>
 <div class="chips" role="group" aria-label="نوع الملاحظة">${[['bug','مشكلة'],['idea','اقتراح'],['other','أخرى']].map(([k,t])=>`<button class="chip" data-fbt="${k}" aria-pressed="${fbT===k}">${t}</button>`).join('')}</div>
 <label class="f" for="fbTx">رسالتك</label><textarea class="in" id="fbTx" rows="6" maxlength="2000" placeholder="اكتب ملاحظتك بالتفصيل">${esc(fbDraft)}</textarea>
 <p class="wh">نرفق مع رسالتك بريدك ونوع جهازك ولغة الموقع فقط، دون أي أرقام من ميزانيتك.</p>
 <div class="acts"><button class="btn p" data-act="fbsend">إرسال</button></div><p id="fbMsg" class="mut" role="alert" style="color:var(--bad)"></p></section>`;
let errN=0;const errSeen=new Set();
function logErr(msg,src){try{if(!db||!user||errN>=5||!msg)return;const k=String(msg).slice(0,240);if(errSeen.has(k))return;errSeen.add(k);errN++;
 db.doc('errors/'+uid()).set({msg:k,src:String(src||'').slice(0,160),at:Date.now(),ver:BUILD,route:S.route,lang:LANG,ua:navigator.userAgent.slice(0,160)}).catch(()=>{})}catch(_){}}
window.addEventListener('error',e=>{if(e?.message)logErr(e.message,String(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno)});
window.addEventListener('unhandledrejection',e=>{const r=e.reason;if(r?.code&&/^(auth\/|permission|unavailable|failed-precondition|cancelled|declined)/.test(String(r.code)))return;logErr(r?.message||String(r),'promise')});
function netBar(){const b=$('#offb');if(!b)return;const off=!navigator.onLine;b.hidden=!off;b.textContent=LANG==='en'?"You're offline. Your changes are saved on this device and sent when you're back online.":'أنت غير متصل بالإنترنت. تُحفظ تغييراتك على جهازك وتُرسل عند عودة الاتصال.'}
window.addEventListener('offline',netBar);window.addEventListener('online',()=>{netBar();if(user)toast(LANG==='en'?'Back online':'عاد الاتصال')});
async function verRefresh(force){try{const cu=auth?.currentUser;if(!cu)return false;if(!cu.emailVerified)await F.reload(cu);if(auth.currentUser?.emailVerified){const was=user&&!user.emailVerified;user=auth.currentUser;if(was){render();goData()}return true}}catch(_){}return false}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')verRefresh()});
let nmEdit=false;
V.account=()=>{const nm=myName(),em=user?.email||'',ini=(nm||em||'?').trim().charAt(0).toUpperCase();
 const arV=cfg?.names?.ar??(/[\u0600-\u06FF]/.test(user?.displayName||'')?user.displayName:''),enV=cfg?.names?.en??(user?.displayName&&!/[\u0600-\u06FF]/.test(user.displayName)?user.displayName:'');
 return `<h2>الحساب</h2><section class="card prof"><div class="ph"><span class="av" aria-hidden="true" data-notr>${esc(ini)}</span><div class="pn"><b data-notr>${esc(nm)||'—'}</b><small dir="ltr">${esc(em)}</small><small class="vst ${user?.emailVerified?'ok':''}">${user?.emailVerified?'البريد مؤكَّد':'البريد غير مؤكَّد'}</small></div>${cfg&&!nmEdit?'<button class="btn sm" data-act="nmedit">تعديل</button>':''}</div>
 ${cfg&&nmEdit?`<div class="pair" style="margin-top:12px"><div><label class="f" for="nmAr">الاسم بالعربي</label><input class="in" id="nmAr" dir="rtl" autocomplete="off" value="${esc(arV)}"></div><div><label class="f" for="nmEn">الاسم بالإنجليزي</label><input class="in" id="nmEn" dir="ltr" autocomplete="off" value="${esc(enV)}"></div></div><p class="mut">يظهر اسمك حسب لغة الموقع. إن عبّأت خانة واحدة يظهر الاسم نفسه في اللغتين.</p><div class="acts"><button class="btn p" data-act="savename">حفظ التغييرات</button><button class="btn" data-act="nmcancel">إلغاء</button></div>`:''}</section>
 <section class="card"><div class="alist"><button class="arow" data-act="pwreset"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg><span><b>تغيير كلمة السر</b><small>نرسل رابطاً إلى بريدك</small></span></button><button class="arow out" data-act="signout"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span><b>تسجيل الخروج</b><small>من هذا الجهاز</small></span></button></div></section>
 <section class="card" data-notr><h2>${LANG==='en'?'Language':'اللغة'}</h2><div class="chips"><button class="chip" data-act="${LANG==='ar'?'':'lang'}" aria-pressed="${LANG==='ar'}">العربية</button><button class="chip" data-act="${LANG==='en'?'':'lang'}" aria-pressed="${LANG==='en'}">English</button></div></section>
 <section class="card"><h2>حذف الحساب</h2><p class="mut">يحذف حسابك وكل بياناتك نهائياً. نزّل نسخة احتياطية قبل الحذف إذا أردت الاحتفاظ بها.</p><button class="btn d" data-act="delacc">حذف الحساب نهائياً</button><p id="accMsg" class="mut"></p></section><p class="sig" data-notr><span class="sgm" aria-hidden="true">${LANG==='en'?'A':'ع'}</span><span>${LANG==='en'?'Designed &amp; built by Aref Al-Labadi':'تصميم وتطوير عارف اللبدي'}</span><span class="sgc">© 2026 ${LANG==='en'?'Mizaniyati':'ميزانيتي'}</span></p>`};


function initial(){const n=myName()||user?.email||'?';return n.trim().charAt(0).toUpperCase()}
function langSeg(){return `<span class="lseg" data-notr><button type="button" data-act="${LANG==='ar'?'':'lang'}" aria-pressed="${LANG==='ar'}">العربية</button><button type="button" data-act="${LANG==='en'?'':'lang'}" aria-pressed="${LANG==='en'}">English</button></span>`}
V.more=()=>{const st=savTotal();const tile=(h,icon,t)=>`<a class="mtile" href="#${h}">${icon}<span>${t}</span></a>`;const row=(h,icon,t,v='')=>`<a class="mrow" href="#${h}">${icon}<span class="mt">${t}</span>${v?`<span class="v">${v}</span>`:''}<svg class="chv" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a>`;
 return `<h2>المزيد</h2><div class="mlist">
 <div class="grp prw"><a class="mrow prow" href="#account"><span class="av sm" aria-hidden="true" data-notr>${esc(initial())}</span><span class="mt"><b data-notr>${esc(myName())||'—'}</b><small dir="ltr">${esc(user?.email||'')}</small></span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></a><button class="pso" data-act="signout">تسجيل الخروج</button></div>
 <p class="gt">المتابعة</p><div class="mtiles">${tile('year','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>','الملخص السنوي')}${tile('savings','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"/></svg>','الادخار')}${tile('jamiya','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/></svg>','الجمعية')}</div>
 <p class="gt">الإعدادات</p><div class="grp">${row('prefs','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>','البنود والتصنيفات')}${row('quick','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>','التسجيل السريع')}${row('look','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>','المظهر')}<div class="mrow"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span class="mt">اللغة</span>${langSeg()}</div>${row('sec','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>','رمز القفل',sec?'مفعّل':'غير مفعّل')}${row('backup','<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>','النسخ الاحتياطي')}<button type="button" class="mrow" data-act="tour"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/></svg><span class="mt">تعرّف على ميزانيتي</span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M15 5l-7 7 7 7"/></svg></button></div>
 <p class="mfoot"><a href="#feedback">أرسل ملاحظة</a><span aria-hidden="true">·</span><a href="#privacy">الخصوصية</a><span aria-hidden="true">·</span><a href="#terms">شروط الاستخدام</a></p></div>
`};


function paintAv(){const b=$('#avB');if(!b)return;const on=!!user&&!!cfg;b.hidden=!on;if(!on){$('#um').hidden=true;return}b.textContent=initial();b.setAttribute('data-notr','')}
function openUM(){const m=$('#um');m.setAttribute('data-notr','');m.innerHTML=`<div class="umh"><span class="av sm">${esc(initial())}</span><span><b>${esc(myName())||'—'}</b><small dir="ltr">${esc(user?.email||'')}</small></span></div>
 <a class="umi" href="#account" role="menuitem"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span>${LANG==='en'?'Account':'الحساب'}</span></a>
 <div class="umi"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span>${LANG==='en'?'Language':'اللغة'}</span>${langSeg()}</div>
 <button class="umi" data-act="tour" role="menuitem"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/></svg><span>${LANG==='en'?'Get to know Mizaniyati':'تعرّف على ميزانيتي'}</span></button>
 <button class="umi out" data-act="signout" role="menuitem"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span>${LANG==='en'?'Sign out':'تسجيل الخروج'}</span></button>`;
 m.hidden=false;$('#avB').setAttribute('aria-expanded','true')}
function closeUM(){const m=$('#um');if(m&&!m.hidden){m.hidden=true;$('#avB').setAttribute('aria-expanded','false')}}
document.addEventListener('click',e=>{const t=e.target;if(t.closest?.('#avB')){$('#um').hidden?openUM():closeUM();return}if(!t.closest?.('#um'))closeUM();else if(t.closest('a,button[data-act="signout"],button[data-act="tour"]'))setTimeout(closeUM,0)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeUM()});
addEventListener('hashchange',closeUM);


let selJ=null,edJ=null;
function jamList(){if(Array.isArray(cfg?.jams))return cfg.jams;const j=cfg?.jam;return j&&j.start?[{id:'j1',name:'',...j}]:[]}
function jamName(j,i){return (j.name||'').trim()||(LANG==='en'?'Jamiya '+(i+1):'جمعية '+(i+1))}
const JW=/جمعي|jam|circle/i,jm0=x=>String(x||'').trim();
function jamMonths(j){if(!j||!j.start||!j.end)return[];const[sy,sm]=j.start.split('-').map(Number),[ey,em]=j.end.split('-').map(Number),L=[];for(let y=sy,m=sm;YM(y,m)<=YM(ey,em)&&L.length<240;m===12?(y++,m=1):m++)L.push([y,m]);return L}
const jamFrom=()=>{const o=openInfo();if(o)return YM(o.y,o.m);const L=allYM()[0];return L?YM(L[0],L[1]):0};
/* the months of a jamiya that belong to one planned year */
const jamMs=(j,y,p)=>{const f=jamFrom();return jamMonths(j).filter(([a,m])=>a===+y&&(p.months||[]).includes(m)&&YM(a,m)>=f).map(x=>x[1])};
const paidMs=(y,id)=>ALLM.filter(m=>pids(K(+y,m)).includes(id));
const jamLinked=(P,j)=>Object.values(P).some(p=>(p.items||[]).some(i=>i.jid===j.id));
/* keep the item of a jamiya the same as the jamiya; months already paid stay as they were */
function jamSync(P,j,nm){const ch=[];for(const[y,p]of Object.entries(P)){const ms=jamMs(j,y,p),it=(p.items||[]).find(i=>i.jid===j.id),b=JSON.stringify(it||0);
  if(!it){if(ms.length){(p.items=p.items||[]).push({id:uid(),name:nm,type:'exp',amount:+j.inst||0,months:ms,jid:j.id});ch.push(y)}continue}
  const pm=paidMs(y,it.id),lp=Math.max(0,...pm),lt=Math.max(0,...(it.was||[]).map(w=>w.to));if(+it.amount!==+j.inst){if(lp>lt&&+it.amount>0)it.was=[...(it.was||[]),{to:lp,amount:+it.amount}];it.amount=+j.inst||0}
  it.name=nm;it.type='exp';it.months=[...new Set([...ms,...pm])].sort((a,b)=>a-b);if(!it.months.length){p.items=p.items.filter(i=>i!==it);ch.push(y)}else if(JSON.stringify(it)!==b)ch.push(y)}return ch}
/* a deleted jamiya: what was paid stays in the record, the rest goes */
function jamDrop(P,id){const ch=[];for(const[y,p]of Object.entries(P)){const it=(p.items||[]).find(i=>i.jid===id);if(!it)continue;const pm=paidMs(y,it.id);ch.push(y);if(pm.length){it.months=pm;delete it.jid}else p.items=p.items.filter(i=>i!==it)}return ch}
function jamInYear(p,y){jamList().forEach((j,i)=>{if((j.sy||jamLinked(cfg.periods||{},j))&&!p.items.some(x=>x.jid===j.id)){const ms=jamMs(j,y,p);if(ms.length)p.items.push({id:uid(),name:jamItName(j,i),type:'exp',amount:+j.inst||0,months:ms,jid:j.id})}});return p}
const jamItName=(j,i)=>{const o=Object.values(cfg?.periods||{}).flatMap(p=>p.items||[]).find(x=>x.jid===j.id);return jm0(j.name)||(o&&!j.sy?o.name:'')||jamName(j,i)};
/* settings being saved: other jamiya changes made meanwhile are not lost */
function jamFix(B){const L=jamList();L.forEach((j,i)=>{if(j.sy)jamSync(B.periods,j,jamItName(j,i))});for(const p of Object.values(B.periods))for(const i of p.items||[])if(i.jid&&!L.some(j=>j.id===i.jid))delete i.jid}
function jamOf(j){if(!j||!j.start||!j.end)return null;const f=jamFrom(),linked=jamLinked(cfg.periods||{},j);
 const L=jamMonths(j).map(([y,m])=>{const it=(per(y)?.items||[]).find(i=>(linked||j.sy?i.jid===j.id:!i.jid&&i.name.trim()===jm0(j.item)&&jm0(j.item))&&(i.months||[]).includes(m)),pre=!it&&YM(y,m)<f;
  return{y,m,it,pre,noy:!per(y)&&!pre,a:it?+(paid[K(y,m)]?.amt?.[it.id]??(it.jid?amtAt(it,m):j.inst))||0:+j.inst||0,ok:pre||!!(it&&pids(K(y,m)).includes(it.id))}});
 const D1=L.filter(x=>x.ok);return{j,L,linked,done:D1.length,paidAmt:sum(D1.map(x=>({amount:x.a}))),total:sum(L.map(x=>({amount:x.a})))}}
async function saveJamP(list,P,ch,more){const pr={};for(const y of new Set(ch))pr[y]={items:P[y].items};await write('cfg/main',()=>db.doc('cfg/main').update({jams:list,jam:null,jv:1,...(ch.length?{periods:pr}:{}),...(more||{})}))}
/* accounts from before: tie each jamiya to its item once, add the item when there is none, ask when it is not certain */
let jmBusy=false,cfgSrv=false,paidOk=false;
function jamMig(){if(jmBusy||!cfg||!cfgSrv||dirty||cfg.jv||!user||!paidOk)return;const list=jamList().map(x=>({...x}));if(!list.length)return;jmBusy=true;
 const P=structuredClone(cfg.periods||{}),ch=new Set(),now=nowYM();let n=0;const ys=j=>[...new Set(jamMonths(j).map(x=>x[0]))].filter(y=>P[y]);
 list.forEach((j,i)=>{if(!j.id)j.id='j'+uid();if(jamLinked(P,j)||!j.start||!j.end)return;const F=f=>ys(j).flatMap(y=>P[y].items.filter(x=>x.type==='exp'&&!x.jid&&f(x)).map(x=>({y,x})));
  const nm=jm0(j.item),share=list.filter(z=>nm&&jm0(z.item)===nm);let c=nm?F(x=>jm0(x.name)===nm):[];
  if(c.length&&share.length>1){const am=+c[0].x.amount;if(near(sum(share.map(z=>({amount:z.inst}))),am))return;if(!near(+j.inst,am))c=[]}
  if(!c.length)c=F(x=>JW.test(x.name)&&near(+x.amount,+j.inst)&&!list.some(z=>z!==j&&jm0(z.item)===jm0(x.name)));
  if(c.length){if(c.some(({x})=>near(+x.amount,+j.inst))||JW.test(c[0].x.name)||(jm0(j.name)&&jm0(j.name)===jm0(c[0].x.name))){for(const{y,x}of c){if(P[y].items.some(z=>z.jid===j.id))continue;x.jid=j.id;const add=jamMs(j,y,P[y]).filter(m=>YM(y,m)>=now&&!x.months.includes(m));if(add.length)x.months=[...x.months,...add].sort((a,b)=>a-b);ch.add(String(y))}
     for(const y of ys(j))if(!P[y].items.some(z=>z.jid===j.id)){const ms=jamMs(j,y,P[y]).filter(m=>YM(y,m)>=now);if(ms.length){P[y].items.push({id:uid(),name:c[0].x.name,type:'exp',amount:+j.inst||0,months:ms,jid:j.id});ch.add(String(y))}}n++}else j.ask=1;return}
  const L=jamMonths(j),[ly,lm]=L[L.length-1]||[0,0];if(!HFX()||YM(ly,lm)<now||!(+j.inst>0))return;j.sy=1;jamSync(P,j,jm0(j.name)||jamName(j,i)).forEach(y=>ch.add(y));n++});
 saveJamP(list,P,[...ch]).then(()=>{if(n)toast(LANG==='en'?'Your savings circle payments are now among your fixed items.':'أصبحت أقساط جمعياتك ضمن بنودك الثابتة.')}).catch(()=>{}).finally(()=>setTimeout(()=>jmBusy=false,4000))}
async function saveJams(list){await write('cfg/main',()=>db.doc('cfg/main').update({jams:list,jam:null}));}
const jamEd2=()=>{const list=jamList(),j=list.find(x=>x.id===edJ)||{};
 return `<section class="card jf"><h2>${edJ?'تعديل الجمعية':'جمعية جديدة'}</h2>
 <label class="f" for="jName">اسم الجمعية (اختياري)</label><input class="in" id="jName" value="${esc(j.name??'')}" placeholder="مثال: جمعية العمل">
 <div class="pair"><div><label class="f" for="jValue">قيمة الجمعية</label><input class="in" id="jValue" inputmode="decimal" value="${esc(j.value??'')}"></div><div><label class="f" for="jInst">القسط الشهري</label><input class="in" id="jInst" inputmode="decimal" value="${esc(j.inst??'')}"></div></div>
 <label class="f" for="jStart">أول قسط</label><input class="in" type="month" id="jStart" value="${esc(j.start||'')}">
 <label class="f" for="jEnd">آخر قسط</label><input class="in" type="month" id="jEnd" value="${esc(j.end||'')}">
 <label class="f" for="jRecv">شهر الاستلام</label><input class="in" type="month" id="jRecv" value="${esc(j.recv||'')}">
 <p class="mut jn5">تُضاف الأقساط تلقائياً إلى بنودك الثابتة في أشهرها.</p>
 <div class="acts"><button class="btn p" data-act="jamsave2">حفظ</button><button class="btn" data-act="edclose">إلغاء</button></div></section>`};
V.jamiya=()=>{if(edOpen==='jam')return jamEd2();const list=jamList();
 if(!list.length)return '<section class="card"><h2>الجمعيات</h2><p class="empty">لا توجد جمعيات بعد.</p><svg class="ill" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" style="fill:var(--illbg)"/><g fill="none" style="stroke:var(--illfg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 44l30-6a4 4 0 0 1 5 3l2 7"/><path d="M58 40l20 2a4 4 0 0 1 4 4v4"/><rect x="28" y="48" width="64" height="42" rx="9"/><path d="M92 58H76a10 10 0 0 0 0 20h16"/><circle cx="78" cy="68" r="2.6" style="fill:var(--illfg)"/><path d="M33 53h54" stroke-dasharray="3 4" opacity=".6"/></g><circle cx="98" cy="30" r="4" style="fill:var(--illdot)"/><circle cx="22" cy="88" r="3.5" style="fill:var(--illdot)"/></svg><p class="mut">الجمعية: مجموعة يدفع كل فرد فيها قسطاً شهرياً ثابتاً، ويستلم أحدهم المبلغ كاملاً كل شهر بالدور.</p><button class="btn p" data-act="jamadd">+ إضافة جمعية</button></section>';
 if(!list.some(x=>x.id===selJ))selJ=list[0].id;const idx=list.findIndex(x=>x.id===selJ),J=jamOf(list[idx]);
 const tabs=`<div class="chips jtabs">${list.map((x,i)=>`<button class="chip" data-jsel="${esc(x.id)}" aria-pressed="${x.id===selJ}" data-notr>${esc(jamName(x,i))}</button>`).join('')}<button class="chip" data-act="jamadd">+ جمعية</button></div>`;
 if(!J)return tabs+`<section class="card"><p class="empty">بيانات هذه الجمعية غير مكتملة.</p><button class="btn p" data-act="jamedit">تعديل</button></section>`;
 const{j,L,done,paidAmt,total}=J;const[ry,rm]=(j.recv||'').split('-').map(Number);
 return tabs+`<section class="hero"><p class="lbl">قيمة الجمعية · الاستلام في ${esc(rm&&ry?ml(ry,rm):'—')}</p><p class="big">${N(j.value)}</p>
 <div class="kp"><div><small>المدفوع</small><b>${N(paidAmt)}</b></div><div><small>المتبقي للسداد</small><b>${N(total-paidAmt)}</b></div><div><small>الأقساط</small><b>${N(done)} / ${N(L.length)}</b></div></div>
 <div class="qa"><button data-act="jamedit">تعديل</button><button data-jrec2>${j.received?'✓ تم الاستلام':'تأكيد الاستلام'}</button><button data-act="jamdel">حذف</button></div></section>
 <section class="card"><h2>جدول الأقساط</h2>${j.ask?`<div class="note jq5" data-notr><span>${LANG==='en'?`Is the fixed item “${esc(j.item)}” the payment of this savings circle?`:`هل البند الثابت «${esc(j.item)}» هو قسط هذه الجمعية؟`}</span><span class="pma"><button type="button" class="btn sm" data-act="jamyes">${LANG==='en'?'Yes':'نعم'}</button><button type="button" class="btn sm" data-act="jamno">${LANG==='en'?'No, add an item for it':'لا، أضف بنداً لها'}</button></span></div>`:`<p class="mut">الأقساط ضمن بنودك الثابتة، وتعليمها هنا أو هناك نفس الشيء.</p>`}
 <div class="jsch">${L.map(x=>`<button class="it ${x.ok?'on':''}" ${x.it?`data-jp="${x.y}|${x.m}|${esc(x.it.id)}"`:'disabled'}><span class="ck">${x.ok?'✓':''}</span><span class="nm"><b>${esc(ml(x.y,x.m))}</b><small>${x.y===ry&&x.m===rm?'<span>شهر الاستلام</span> · ':''}<span>${x.pre?'دُفع قبل بدء المتابعة':x.it?(x.ok?'مدفوع':'لم يُدفع'):x.noy?'يُضاف عند تجهيز سنته':'لا يوجد قسط في هذا الشهر'}</span></small></span>${N(x.a)}</button>`).join('')}</div></section>`};

/* ---------- events ---------- */
let SVY='all';try{localStorage.removeItem('mz_sy')}catch(_){}
const EYE='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEOFF='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function setHide(v){document.body.classList.toggle('hid',v);const b=$('#eye');b.innerHTML=v?EYEOFF:EYE;b.setAttribute('aria-pressed',String(v));const t=v?'إظهار المبالغ':'إخفاء المبالغ';b.setAttribute('aria-label',t);b.title=t;LS.set('mz_hide',v?'1':'0')}
setHide(LS.get('mz_hide')==='1');
$('#eye').addEventListener('click',()=>setHide(!document.body.classList.contains('hid')));
document.addEventListener('click',e=>{if(!document.body.classList.contains('hid'))return;const n=e.target.closest('.num');if(!n||n.classList.contains('rv'))return;e.stopPropagation();e.preventDefault();n.classList.add('rv');setTimeout(()=>n.classList.remove('rv'),3000)},true);
addEventListener('hashchange',()=>{SVY='all';route()});
/* the lock is drawn before the account has loaded; digits typed meanwhile are kept and checked as soon as it has */
let lkEarly=false,lkLen=4;const lkRoot=document.documentElement;
function lkMark(){try{const v=sec?(bioOn()?'bio':'1'):'',m=sec?`${sec.len||4}|${sec.after??5}`:'';if(localStorage.getItem('mz_lk')!==v)localStorage.setItem('mz_lk',v);if(localStorage.getItem('mz_ll')!==m)localStorage.setItem('mz_ll',m)}catch(_){}}
function earlyLock(){if(!lkRoot.dataset.lk)return;lkEarly=true;$('#lock').classList.add('still');try{lkLen=Math.min(6,Math.max(4,+(localStorage.getItem('mz_ll')||'').split('|')[0]||4))}catch(_){}$('#lock').hidden=false;lockMode(lkRoot.dataset.lk==='bio');$('#lkBioT').textContent=LANG==='en'?'Loading…':'جارٍ التحميل…';drawDots();syncScroll()}
function earlyEnd(){delete lkRoot.dataset.lk;if(!lkEarly)return;lkEarly=false;pinBuf='';$('#lkMsg').textContent='';$('#lock').hidden=true;syncScroll()}
function lateLock(){lkEarly=false;delete lkRoot.dataset.lk;ss.set('mz_seen','0');pinLoad();$('#lkMsg').classList.remove('soft');if(waitTill>Date.now())pinBuf='';else $('#lkMsg').textContent='';if(pinBuf||!$('#lock').classList.contains('bio')&&!bioOn())lockMode(false);else bioStart();drawDots();if(pinBuf)pinKey(null)}
function showLock(){if(lkEarly)return lateLock();ss.set('mz_seen','0');pinLoad();const was=$('#lock').hidden;$('#lock').hidden=false;syncScroll();if(form)closeForm();$('#cf').hidden=true;drawDots();if(was)bioStart();else if(!bioOn()&&$('#lock').classList.contains('bio'))lockMode(false)}
function drawDots(){const n=sec?.len||(lkEarly?lkLen:4);$('#lkD').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<pinBuf.length?'f':''}"></i>`).join('');const w=waitTill>Date.now();document.querySelectorAll('#lkPad button').forEach(b=>b.disabled=w)}
async function pinKey(k){if(lkEarly&&!sec){if(k==='bs')pinBuf=pinBuf.slice(0,-1);else if(k!=null&&pinBuf.length<lkLen)pinBuf+=k;drawDots();const m=$('#lkMsg'),f=pinBuf.length>=lkLen;m.classList.toggle('soft',f);m.textContent=f?(LANG==='en'?'Loading…':'جارٍ التحميل…'):'';return}
 if(!sec||waitTill>Date.now())return;if(k===null)pinBuf=pinBuf.slice(0,sec.len||4);else if(k==='bs')pinBuf=pinBuf.slice(0,-1);else if(pinBuf.length<(sec.len||6))pinBuf+=k;drawDots();
 if(pinBuf.length===(sec.len||4)){const tryPin=pinBuf;const ok=(await hashPin(tryPin,sec.salt))===sec.h;pinBuf='';
  if(ok){unlockNow()}
  else{$('#lkMsg').classList.remove('soft');tries++;pinFails++;if(pinFails>=10){pinSave();$('#lkMsg').textContent='محاولات كثيرة. سجّل الدخول بكلمة السر.';try{localStorage.setItem('mz_rpin',user.uid)}catch(_){}setTimeout(()=>{pinClear();signOutNow()},1500);return}if(tries>=5){waitTill=Date.now()+30000;tries=0;pinSave();$('#lkMsg').textContent='محاولات كثيرة. انتظر 30 ثانية.';setTimeout(()=>{$('#lkMsg').textContent='';drawDots()},30000)}else{pinSave();$('#lkMsg').textContent='الرمز غير صحيح'}drawDots()}}}
$('#lkPad').onclick=e=>{const b=e.target.closest('button');if(!b)return;pinKey(b.hasAttribute('data-bs')?'bs':b.textContent)};
addEventListener('keydown',e=>{if($('#lock').hidden)return;if(/^[0-9]$/.test(e.key))pinKey(e.key);else if(e.key==='Backspace')pinKey('bs')});
$('#lkForgot').onclick=async()=>{if(!user)return;if(!await ask('سنسجّل خروجك. بعد الدخول بكلمة السر يُلغى رمز PIN ويمكنك ضبط رمز جديد.','متابعة'))return;try{localStorage.setItem('mz_rpin',user.uid)}catch(_){}await signOutNow()};
/* last time the site was in use: coming back soon after skips the long opening */
function onMark(){if(!user)return;try{localStorage.setItem('mz_on',String(Date.now()))}catch(_){}}
addEventListener('pagehide',onMark);setInterval(()=>{if(!document.hidden)onMark()},60000);document.addEventListener('visibilitychange',onMark);
document.addEventListener('visibilitychange',()=>{if(!sec)return;if(document.hidden){if(!locked)ss.set('mz_seen',String(Date.now()))}else if(!locked&&Date.now()-(+ss.get('mz_seen')||0)>afterMs()){locked=true;pinBuf='';render()}});

let auMode='in';
const EMRE=/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
const PWR={len:p=>p.length>=8,up:p=>/[A-Z]/.test(p),lo:p=>/[a-z]/.test(p),sp:p=>/[^A-Za-z0-9\s]/.test(p)};
function emErr(v){v=v.trim();if(!v)return 'اكتب بريدك الإلكتروني.';if(!EMRE.test(v))return 'صيغة البريد غير صحيحة. مثال: name@example.com';return ''}
function showEm(force){const i=$('#auEmail'),e=emErr(i.value);const show=force||i.dataset.t==='1';$('#auEmailErr').textContent=show?e:'';i.classList.toggle('bad',show&&!!e);i.setAttribute('aria-invalid',show&&!!e?'true':'false');return !e}
function pwOk(p){return Object.values(PWR).every(f=>f(p))}
function showPw(force){const p=$('#auPass').value;document.querySelectorAll('#auRules li').forEach(li=>li.classList.toggle('ok',PWR[li.dataset.r](p)));
 let e='';if(auMode==='up'||auMode==='np'){if(!pwOk(p))e=p?' ':'اكتب كلمة السر.';$('#auRules').classList.toggle('chk',!!force||$('#auPass').dataset.t==='1')}else if(auMode==='in'&&!p)e='اكتب كلمة السر.';
 const show=force||($('#auPass').dataset.t==='1'&&(auMode==='up'||auMode==='np'));$('#auPassErr').textContent=show?e.trim():'';$('#auPass').classList.toggle('bad',show&&!!e);return !e}
$('#auEmail').addEventListener('blur',()=>{if($('#auEmail').value.trim()){$('#auEmail').dataset.t='1';showEm()}});
$('#auEmail').addEventListener('input',()=>{if($('#auEmail').dataset.t==='1')showEm()});
$('#auPass').addEventListener('input',()=>{showPw()});
$('#auPass').addEventListener('blur',()=>{if((auMode==='up'||auMode==='np')&&$('#auPass').value){$('#auPass').dataset.t='1';showPw()}});
const AUERR={'auth/invalid-credential':'البريد أو كلمة السر غير صحيحة.','auth/wrong-password':'البريد أو كلمة السر غير صحيحة.','auth/user-not-found':'لا يوجد حساب بهذا البريد.','auth/invalid-email':'اكتب بريداً إلكترونياً صحيحاً.','auth/email-already-in-use':'يوجد حساب بهذا البريد. سجّل الدخول بدلاً من ذلك.','auth/weak-password':'كلمة السر قصيرة. استخدم 8 أحرف على الأقل.','auth/too-many-requests':'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.','auth/network-request-failed':'تعذّر الاتصال. تأكد من الإنترنت.','auth/missing-password':'اكتب كلمة السر.'};
function showAuth(m){earlyEnd();try{localStorage.removeItem('mz_lk')}catch(_){}const same=auMode===m&&!$('#auth').hidden;auMode=m;const np=m==='np';$('#auEmailW').hidden=np;$('#auPass2W').hidden=!np;$('#auDone').hidden=true;$('#auF').hidden=false;$('.auSw').hidden=np;$('#auPass2').value='';$('#auPass2Err').textContent='';$('#auPass2').classList.remove('bad');if(!same){['#auName','#auEmail','#auPass'].forEach(k=>{const n=$(k);if(n)n.value=''})}$('#auth').hidden=false;$('#lock').hidden=true;syncScroll();const up=m==='up',rs=m==='reset';
 $('#auNameW').hidden=!up;if(np){$('#auForgot').hidden=true}$('#auth h2').textContent=np?'تعيين كلمة سر جديدة':'ميزانيتي';$('#auPassW').hidden=rs;$('#auForgot').hidden=m!=='in';$('#auMsg').textContent='';$('#auMsg').className='';
 $('#auGo').textContent=np?'حفظ كلمة السر':up?'إنشاء الحساب':rs?'إرسال رابط الاسترجاع':'دخول';
 $('#auSub').textContent=up?'أنشئ حسابك المجاني. بياناتك خاصة بك ولا يراها أحد غيرك.':rs?'اكتب بريدك وسنرسل لك رابطاً لتعيين كلمة سر جديدة.':'تابع دخلك ومصروفاتك والتزاماتك الشهرية في مكان واحد.';
 $('#auSwT').textContent=up||rs?'لديك حساب؟':'ليس لديك حساب؟';$('#auSw').textContent=up||rs?'تسجيل الدخول':'إنشاء حساب جديد';
 $('#auPass').autocomplete=up||np?'new-password':'current-password';$('#auRules').hidden=!(up||np);$('#auRules').classList.remove('chk');['auEmail','auPass'].forEach(k=>{$('#'+k).dataset.t='';$('#'+k).classList.remove('bad')});$('#auEmailErr').textContent='';$('#auPassErr').textContent='';showPw();$('#auPass').type='password';$('#auEye').innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';$('#auEye').setAttribute('aria-label','إظهار كلمة السر')}
function sigHTML(){return `<span class="sgm" aria-hidden="true">${LANG==='en'?'A':'ع'}</span><span>${LANG==='en'?'Designed &amp; built by Aref Al-Labadi':'تصميم وتطوير عارف اللبدي'}</span><span class="sgc">© 2026 ${LANG==='en'?'Mizaniyati':'ميزانيتي'}</span>`}
function paintSig(){['#auSig','#navSig'].forEach(k=>{const n=$(k);if(n){n.setAttribute('data-notr','');n.innerHTML=sigHTML()}})}
function onLangChange(){paintSig();$('#lgBtn').textContent=LANG==='en'?'العربية':'English';if(!$('#auth').hidden)showAuth(auMode);if(LANG==='en'){$('#fMic').hidden=true}else if(!dict&&booted)setupDict();render()}
paintSig();$('#lgBtn').textContent=LANG==='en'?'العربية':'English';$('#lgBtn').onclick=()=>setLang(LANG==='en'?'ar':'en');
$('#auSw').onclick=()=>showAuth(auMode==='in'?'up':'in');
$('#auForgot').onclick=()=>showAuth('reset');
$('#auEye').onclick=()=>{const p=$('#auPass'),v=p.type==='password';p.type=v?'text':'password';$('#auEye').innerHTML=v?'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';$('#auEye').setAttribute('aria-label',v?'إخفاء كلمة السر':'إظهار كلمة السر');p.focus()};
$('#auF').onsubmit=async e=>{e.preventDefault();if(!auth){$('#auMsg').textContent='لحظة، الموقع ما زال يُحمَّل.';return}
 if(auMode==='np')return npSubmit();
 const em=$('#auEmail').value.trim(),pw=$('#auPass').value,msg=$('#auMsg'),go=$('#auGo');msg.className='';msg.textContent='';
 $('#auEmail').dataset.t='1';const okE=showEm(true);let okP=true;if(auMode!=='reset'){$('#auPass').dataset.t='1';okP=showPw(true)}
 if(!okE){$('#auEmail').focus();return}if(!okP){$('#auPass').focus();return}
 go.disabled=true;
 if(VL){try{await vlComplete(em,!auth.currentUser||auth.currentUser.email?.toLowerCase()!==em.toLowerCase())}finally{go.disabled=false}return}
 try{if(auMode==='in')await (ss.set('mz_pw','1'),F.signInWithEmailAndPassword(auth,em,pw));
  else if(auMode==='up'){ss.set('mz_pw','1');signing=true;const nm=$('#auName').value.trim();const c=await F.createUserWithEmailAndPassword(auth,em,pw);if(nm)try{await F.updateProfile(c.user,{displayName:nm});user=auth.currentUser||user;if(user&&!user.displayName)user={...user,displayName:nm};render()}catch(_){}
   try{await sendVer()}catch(_){}render()}
  else{await (auth.languageCode=LANG,F.sendPasswordResetEmail)(auth,em,{url:location.origin+location.pathname+'?rl='+LANG,handleCodeInApp:true});msg.className='ok';msg.textContent='أرسلنا رابط الاسترجاع إلى بريدك. افحص البريد غير المرغوب أيضاً.'}
 }catch(x){msg.textContent=AUERR[x?.code]||'حدث خطأ. أعد المحاولة.'}finally{go.disabled=false;signing=false}};
function firstName(n){const w=String(n||'').trim().split(/\s+/),a=(w[0]||'').replace(/[أإآ]/g,'ا'),b=w[1]||'';return b&&(/^(عبد|ابو|ام|ابن|بنت|ال|abu|abo|abd|abdul|abdel|umm|um|bin|al|el)$/i.test(a)||/^(الدين|الله|الاسلام|الإسلام|الحق|eddin|aldin|al-din|allah)$/i.test(b))?w[0]+' '+b:w[0]||''}
function myName(){const n=cfg?.names||{};return n[LANG]||n[LANG==='en'?'ar':'en']||user?.displayName||''}

let RP=null;
try{let q=new URLSearchParams(location.search.replace(/&amp;/g,'&'));if(!q.get('oobCode')&&q.get('link')){try{const lu=new URL(decodeURIComponent(location.search.slice(location.search.indexOf('link=')+5)).replace(/&amp;/g,'&'));if(lu.searchParams.get('oobCode'))q=lu.searchParams}catch(_){}}const md=q.get('mode');if((md==='resetPassword'||md==='verifyEmail'||(md==='signIn'&&(q.get('vf')==='1'||/[?&]vf=1/.test(q.get('continueUrl')||''))))&&q.get('oobCode')){RP={code:q.get('oobCode'),mode:md==='verifyEmail'?'verify':md==='signIn'?'vlink':'reset',href:location.href};let l=q.get('vl')||q.get('rl')||'';if(!l)try{const cu=new URL(q.get('continueUrl')||'',location.href).searchParams;l=cu.get('vl')||cu.get('rl')||''}catch(_){}if(l!=='en'&&l!=='ar')l=q.get('lang')||'';if(l==='en'||l==='ar'){if(l!==LANG){LANG=l;applyLang()}}}}catch(_){}
function npDone(ok,title,text,btn,fn){$('#auF').hidden=true;$('#auForgot').hidden=true;$('.auSw').hidden=true;const d=$('#auDone');d.hidden=false;$('#auDk').className='dk'+(ok?'':' bad');$('#auDk').innerHTML=ok?'<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':'<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"><path d="M12 7v6M12 17h.01"/></svg>';$('#auDt').textContent=title;$('#auDp').textContent=text;$('#auDb').textContent=btn;$('#auDb').onclick=fn}
function rpEnd(){RP=null;try{history.replaceState(null,'',location.pathname+'#home')}catch(_){}}

async function vfStart(){vfLoading();bootDone();
 const go=()=>{RP=null;location.replace(location.pathname+'#home')};
 try{await F.applyActionCode(auth,RP.code);try{if(auth.currentUser)await F.reload(auth.currentUser)}catch(_){}$('#auSub').textContent='';
  npDone(true,'تم تأكيد بريدك','شكراً لك. يمكنك الآن متابعة استخدام ميزانيتي.','متابعة',go)}
 catch(x){try{await auth.authStateReady?.();if(auth.currentUser){await F.reload(auth.currentUser);if(auth.currentUser.emailVerified){$('#auSub').textContent='';return npDone(true,'تم تأكيد بريدك','شكراً لك. يمكنك الآن متابعة استخدام ميزانيتي.','متابعة',go)}}}catch(_){}$('#auSub').textContent='';npDone(false,'تعذّر تأكيد البريد','الرابط قديم أو استُخدم من قبل. إن لم يكن بريدك مؤكَّداً بعد، اطلب رابطاً جديداً من الموقع.','فتح ميزانيتي',go)}}

let VL=false;
function vfLoading(){showAuth('np');$('#auF').hidden=true;$('.auSw').hidden=true;$('#auForgot').hidden=true;$('#auDone').hidden=true;$('#auth h2').textContent='ميزانيتي';$('#auSub').textContent='جارٍ تأكيد بريدك…'}
async function vlComplete(em,fresh){try{await F.signInWithEmailLink(auth,em,RP.href);try{localStorage.removeItem('mz_vfemail')}catch(_){}VL=false;$('#auSub').textContent='';
  if(fresh){try{await F.signOut(auth)}catch(_){}npDone(true,'تم تأكيد بريدك','شكراً لك. سجّل الدخول للمتابعة إلى حسابك.','تسجيل الدخول',()=>{RP=null;location.replace(location.pathname+'#home')});return}
  try{if(auth.currentUser)await F.reload(auth.currentUser)}catch(_){}
  npDone(true,'تم تأكيد بريدك','شكراً لك. يمكنك الآن متابعة استخدام ميزانيتي.','متابعة',()=>{RP=null;location.replace(location.pathname+'#home')})}
 catch(x){if(x?.code==='auth/invalid-email'&&VL){$('#auMsg').textContent='هذا البريد لا يطابق الرابط. اكتب البريد الذي وصلك عليه الرابط.';return}VL=false;$('#auSub').textContent='';
  npDone(false,'تعذّر تأكيد البريد','الرابط قديم أو استُخدم من قبل. إن لم يكن بريدك مؤكَّداً بعد، اطلب رابطاً جديداً من الموقع.','فتح ميزانيتي',()=>{RP=null;location.replace(location.pathname+'#home')})}}
async function vlStart(){vfLoading();bootDone();
 try{if(!F.isSignInWithEmailLink(auth,RP.href))throw 0}catch(_){return vlComplete('',false)}
 try{await auth.authStateReady?.()}catch(_){}const cu=auth.currentUser,ve=(()=>{try{const p=new URLSearchParams(location.search);return p.get('ve')||new URL(p.get('continueUrl')||'',location.href).searchParams.get('ve')||''}catch(_){return ''}})();
 if(cu?.email&&(!ve||cu.email.toLowerCase()===ve.toLowerCase()))return vlComplete(cu.email,false);
 if(cu?.email&&ve){$('#auSub').textContent='';return npDone(false,'هذا الرابط لحساب آخر','أنت مسجّل الدخول بحساب مختلف عن الحساب الذي أُرسل إليه هذا الرابط. لم يتغيّر شيء في حسابك.','متابعة',()=>{RP=null;location.replace(location.pathname+'#home')})}
 let em=ve;try{em=em||localStorage.getItem('mz_vfemail')||''}catch(_){}
 if(em)return vlComplete(em,true);
 VL=true;showAuth('reset');bootDone();$('.auSw').hidden=true;$('#auForgot').hidden=true;$('#auth h2').textContent='تأكيد البريد الإلكتروني';$('#auSub').textContent='اكتب بريدك الإلكتروني لإكمال التأكيد.';$('#auGo').textContent='تأكيد';$('#auEmail').focus()}
async function rpStart(){if(RP?.mode==='vlink'){try{paintSig();$('#lgBtn').textContent=LANG==='en'?'العربية':'English'}catch(_){}return vlStart()}try{paintSig();$('#lgBtn').textContent=LANG==='en'?'العربية':'English'}catch(_){}if(RP?.mode==='verify')return vfStart();showAuth('np');bootDone();$('#auSub').textContent='';$('#auGo').disabled=true;
 try{const em=await F.verifyPasswordResetCode(auth,RP.code);RP.email=em;$('#auSub').textContent=em;$('#auSub').setAttribute('dir','ltr');$('#auGo').disabled=false;$('#auPass').focus()}
 catch(x){rpBad()}}
function rpBad(){npDone(false,'انتهت صلاحية الرابط','الرابط قديم أو استُخدم من قبل. اطلب رابطاً جديداً.','طلب رابط جديد',()=>{rpEnd();showAuth('reset')})}
async function npSubmit(){const p=$('#auPass').value,p2=$('#auPass2').value;$('#auPass').dataset.t='1';const ok=showPw(true);
 let e2='';if(ok&&p!==p2)e2='كلمتا السر غير متطابقتين.';$('#auPass2Err').textContent=e2;$('#auPass2').classList.toggle('bad',!!e2);
 if(!ok){$('#auPass').focus();return}if(e2){$('#auPass2').focus();return}
 const go=$('#auGo');go.disabled=true;$('#auMsg').textContent='';
 try{await F.confirmPasswordReset(auth,RP.code,p);npDone(true,'تم تغيير كلمة السر','يمكنك الآن الدخول بكلمة السر الجديدة.','تسجيل الدخول',async()=>{rpEnd();try{if(auth.currentUser)await F.signOut(auth)}catch(_){}showAuth('in')})}
 catch(x){if(x?.code==='auth/expired-action-code'||x?.code==='auth/invalid-action-code')rpBad();else $('#auMsg').textContent=AUERR[x?.code]||'حدث خطأ. أعد المحاولة.'}finally{go.disabled=false}}

async function clearLocal(){try{await F.terminate(fs);await F.clearIndexedDbPersistence(fs)}catch(_){}}

const BUILD='20270101133647';
let updShown=false;
async function checkUpdate(){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).build;if(!v||v===BUILD)return;
 const busy=!!window.MZT?.on||!!form||dirty||lookDirty||!!W||!$('#auth').hidden&&($('#auEmail').value||$('#auPass').value);
 if(!busy&&!window.MZI?.on()&&document.visibilityState==='visible'){reloadQ();return}
 if(!updShown){updShown=true;const b=document.createElement('div');b.className='updb';b.setAttribute('role','status');b.innerHTML=`<span>${LANG==='en'?'A new version is available':'نسخة جديدة متاحة'}</span><button type="button">${LANG==='en'?'Update':'تحديث'}</button>`;b.querySelector('button').onclick=()=>reloadQ();document.body.appendChild(b)}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate()});
setInterval(checkUpdate,30*60*1000);setTimeout(checkUpdate,4000);

async function signOutNow(){try{ss.set('mz_seen','0')}catch(_){}await F.signOut(auth);await clearLocal();reloadQ()}
async function deleteAccount(){if(!await ask('سيتم حذف حسابك وكل بياناتك نهائياً، ولا يمكن التراجع. هل أنت متأكد؟','حذف نهائي'))return;
 const pr=$('#accMsg');const say=t=>{if(pr)pr.textContent=t};say('جارٍ حذف البيانات…');
 try{for(const c of ['tx','paid','feedback','errors']){for(const id of await db.collection(c).list())await db.doc(c+'/'+id).delete()}
  await db.doc('cfg/main').delete();await db.doc('sec/pin').delete();await F.deleteUser(auth.currentUser);toast('تم حذف الحساب');await clearLocal();setTimeout(()=>reloadQ(),1200)}
 catch(x){say(x?.code==='auth/requires-recent-login'?'لأمانك، سجّل الخروج ثم ادخل من جديد، وبعدها احذف الحساب.':'تعذّر الحذف. أعد المحاولة.')}}
const pinOk=p=>/^\d{4,6}$/.test(p);
async function setPin(p){const salt=uid()+uid();const h=await hashPin(p,salt);await write('sec/pin',()=>db.doc('sec/pin').set({h,salt,len:p.length,after:sec?.after??5}))}
const stk=[],PAR={year:'more',savings:'more',jamiya:'more',prefs:'more',backup:'more',sec:'more',look:'more',account:'more'};
$('#back').onclick=async()=>{if(S.route==='prefs'&&dirty&&!await ask('لديك تغييرات غير محفوظة في الإعدادات. الخروج بدونها؟','خروج'))return;if(S.route==='prefs'){D=null;dirty=false}stk.pop();const p=stk.pop();location.hash=p||PAR[S.route]||'home'};
let prevRoute='home';
async function route(){const h=location.hash.slice(1);
 if(prevRoute==='look'&&lookDirty&&h!=='look'){if(await ask('لديك تغييرات غير محفوظة في المظهر. هل تريد حفظها؟','حفظ','تجاهل'))await saveLook();else undoLook()}if(h==='add'){history.replaceState(null,'','#'+S.route);if(cfg)openForm({});return}
 S.route=ROUTES.includes(h)?h:'home';prevRoute=S.route;edOpen=null;reo=false;lastMv=null;if(stk[stk.length-1]!==S.route)stk.push(S.route);if(stk.length>30)stk.shift();window.scrollTo(0,0);render()}

function mkYear(ly,ny=ly+1){const pv=per(ly)||{};return jamInYear({icats:icOf(pv).map(c=>({...c,id:uid()})),months:[...ALLM],items:(pv.items||[]).filter(i=>!i.jid&&(i.months||[]).includes(12)).map(({was,...i})=>({...i,id:uid(),months:[...ALLM]})),caps:(pv.caps||[]).map(c=>({...c,id:uid()}))},ny)}
let ayBusy=false;
function autoYear(){if(ayBusy||!cfg)return;const ys=years(),cy=new Date().getFullYear();if(!ys.length||ys.includes(cy)||Math.max(...ys)>cy)return;ayBusy=true;
 write('cfg/main',()=>db.doc('cfg/main').update({periods:{[cy]:mkYear(Math.max(...ys),cy)}})).then(()=>toast(LANG==='en'?`We set up ${cy} with your items. Please review them.`:`جهّزنا سنة ${cy} بنفس بنودك، راجعها.`)).catch(()=>{}).finally(()=>{setTimeout(()=>ayBusy=false,3000)})}
async function stepEnd(d){const L=allYM();if(!L.length)return;
 if(d<0){const[y,m]=L[0];toast(LANG==='en'?`There's no plan before ${mon(m)} ${y}, when your budget starts.`:`لا توجد خطة قبل شهر ${m} · ${y}، بداية ميزانيتك.`);return}
 const[ly,lm]=L[L.length-1];if(lm!==12){toast(LANG==='en'?'There are no months after this one in your plan.':'لا توجد أشهر بعد هذا الشهر في خطتك.');return}const ny=ly+1;
 if(!await ask(LANG==='en'?`There's no plan for ${ny} yet. Set it up with the same items as ${ly}?`:`لا توجد خطة لسنة ${ny} بعد. هل تريد تجهيزها بنفس بنود سنة ${ly}؟`,LANG==='en'?`Set up ${ny}`:`تجهيز سنة ${ny}`,LANG==='en'?'Cancel':'إلغاء'))return;
 try{await write('cfg/main',()=>db.doc('cfg/main').update({periods:{[ny]:mkYear(ly)}}));S.y=ny;S.m=1;render();toast(LANG==='en'?`${ny} is ready. Review its items in Settings.`:`جُهّزت سنة ${ny}. راجع بنودها من الإعدادات.`)}catch(_){}}
function step(d){const L=allYM(),i=L.findIndex(([y,m])=>y===S.y&&m===S.m),n=L[i+d];if(n){[S.y,S.m]=n;render()}else stepEnd(d)}
let mpY=null;
function drawMP(){const d=new Date(),ty=d.getFullYear(),tm=d.getMonth()+1,ms=per(mpY)?.months||[];
 $('#mpY').innerHTML=years().map(y=>`<button class="chip" data-mpy="${y}" aria-pressed="${y===mpY}">${y}</button>`).join('');
 $('#mpG').innerHTML=ALLM.map(m=>{const ok=ms.includes(m);return `<button data-mpm="${m}" ${ok?'':'disabled'} aria-pressed="${mpY===S.y&&m===S.m}" class="${mpY===ty&&m===tm?'nw':''}">${m}${ok?`<small>${N(calc(mpY,m).net)}</small>`:''}</button>`}).join('')}
$('#mLbl').onclick=()=>{mpY=S.y;drawMP();$('#mp').hidden=false};
$('#mpX').onclick=()=>$('#mp').hidden=true;
$('#mp').onclick=e=>{if(e.target.id==='mp'){$('#mp').hidden=true;return}const b=e.target.closest('button');if(!b)return;
 if(b.dataset.mpy){mpY=+b.dataset.mpy;drawMP();return}if(b.dataset.mpm){S.y=mpY;S.m=+b.dataset.mpm;$('#mp').hidden=true;render()}};
$('#mPrev').onclick=()=>step(-1);$('#mNext').onclick=()=>step(1);
$('#navAdd').onclick=e=>{e.preventDefault();if(cfg)openForm({})};

document.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grip]');if(!g||!D)return;const row=g.closest('.ro'),box=row?.parentElement;if(!box)return;e.preventDefault();
 const lk=row.dataset.ro.split('|')[0];row.classList.add('drag');const pid=e.pointerId;let sy=0,raf=0;
 const scr=()=>{if(sy){window.scrollBy(0,sy);raf=requestAnimationFrame(scr)}else raf=0};
 const mv=ev=>{if(ev.pointerId!==pid)return;ev.preventDefault();const y=ev.clientY;sy=y<70?-8:y>innerHeight-70?8:0;if(sy&&!raf)raf=requestAnimationFrame(scr);
  for(const s of box.children){if(s===row||!s.classList.contains('ro'))continue;const r=s.getBoundingClientRect();if(y<r.top||y>r.bottom)continue;
   const before=row.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_PRECEDING;if(before&&y<r.top+r.height/2)box.insertBefore(row,s);else if(!before&&y>r.top+r.height/2)box.insertBefore(row,s.nextSibling);break}};
 const up=()=>{sy=0;document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);row.classList.remove('drag');
  const ids=[...box.querySelectorAll('.ro')].map(n=>n.dataset.ro.split('|').slice(1).join('|'));const p=curP();const L=lk==='it'?p.items:lk==='icat'?p.icats:(p.caps=p.caps||[]);
  const vo=ids.map(id=>L.find(x=>x.id===id)).filter(Boolean),vs=new Set(vo);let q=0;const nl=L.map(x=>vs.has(x)?vo[q++]:x);if(vo.length===ids.length&&nl.some((x,i)=>x!==L[i])){L.splice(0,L.length,...nl);lastMv=row.dataset.ro.split('|').slice(1).join('|');dirty=true}render()};
 document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)});
document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
 if(d.act==='tour'){tourJs().then(()=>tourShow(false)).catch(()=>toast(LANG==='en'?'Could not open the tour. Check your connection.':'تعذّر فتح الجولة. تحقق من الاتصال.'));return}
 if(d.act==='nmedit'){nmEdit=true;render();requestAnimationFrame(()=>$('#nmAr')?.focus());return}
 if(d.act==='nmcancel'){nmEdit=false;render();return}
 if(d.act==='savename'){nmEdit=false;const ar=$('#nmAr').value.trim(),en=$('#nmEn').value.trim();try{await write('cfg/main',()=>db.doc('cfg/main').update({names:{ar,en}}));try{await F.updateProfile(auth.currentUser,{displayName:(LANG==='en'?en:ar)||ar||en})}catch(_){}toast('تم حفظ الاسم')}catch(_){}return}
 if(d.act==='jamadd'){edJ=null;edOpen='jam';render();window.scrollTo(0,0);return}
 if(d.act==='jamgo'){if(dirty){toast(LANG==='en'?'Save your changes first':'احفظ تغييراتك أولاً');return}selJ=d.j;location.hash='jamiya';return}
 if(d.act==='jamyes'||d.act==='jamno'){const list=jamList().map(x=>({...x})),j=list.find(x=>x.id===selJ);if(!j)return;const P=structuredClone(cfg.periods||{}),ch=[];
  if(d.act==='jamyes'){for(const[y,p]of Object.entries(P)){const x=jamMonths(j).some(z=>z[0]===+y)&&p.items.find(i=>i.type==='exp'&&!i.jid&&jm0(i.name)===jm0(j.item));if(x){x.jid=j.id;ch.push(y)}}}else{j.sy=1;ch.push(...jamSync(P,j,jamName(j,list.indexOf(j))))}
  delete j.ask;delete j.item;try{await saveJamP(list,P,ch,d.act==='jamno'&&!HFX()?{hasFx:true}:null);toast('تم الحفظ')}catch(_){}render();return}
 if(d.act==='jamedit'){edJ=selJ;edOpen='jam';render();window.scrollTo(0,0);return}
 if(d.act==='jamdel'){const list=jamList(),j=list.find(x=>x.id===selJ);if(!j)return;const en=LANG==='en',nm=jamName(j,list.indexOf(j)),J=jamOf(j),back=!j.received&&J&&J.paidAmt>0;
  if(!await ask(en?`Delete “${nm}”? Unpaid payments are removed from your fixed items. Paid ones stay in your record.`:`حذف «${nm}»؟ تُحذف الأقساط غير المدفوعة من بنودك الثابتة، ويبقى المدفوع في سجلك.`,en?'Delete':'حذف'))return;
  let rf=0;if(back){const c=await choose(en?'Did you get back what you paid?':'هل استرددت ما دفعته؟',en?`You paid ${nf.format(J.paidAmt)} into “${nm}”.`:`دفعت ${nf.format(J.paidAmt)} في «${nm}».`,[{t:en?'Yes, all of it':'نعم، كله',s:en?'Added to your balance as income this month':'يُضاف إلى رصيدك دخلاً في هذا الشهر'},{t:en?'Part of it':'جزء منه',s:en?'You enter the amount':'تكتب المبلغ الذي استرددته'},{t:en?'No':'لا',s:en?'Your balance stays as it is':'يبقى رصيدك كما هو'}]);if(c<0)return;
   if(c===0)rf=J.paidAmt;if(c===1){const v=await editAmt(en?'Amount you got back':'المبلغ الذي استرددته',J.paidAmt,0,false);if(v===undefined)return;rf=+v||0}}
  const P=structuredClone(cfg.periods||{}),ch=jamDrop(P,j.id),nl=list.filter(x=>x.id!==selJ);selJ=nl[0]?.id||null;
  try{await saveJamP(nl,P,ch);if(rf>0){const nd=new Date();let y=nd.getFullYear(),m=nd.getMonth()+1;if(!per(y)?.months?.includes(m)){y=S.y;m=S.m}const a=uid();await write('tx/'+a,()=>db.doc('tx/'+a).set({k:'inc',y,m,amount:rf,cat:'استرداد جمعية',note:nm,ts:Date.now(),day:`${y}-${p2(m)}-${p2(nd.getDate())}`}))}
   toast(rf>0?(en?`Deleted, ${nf.format(rf)} added to your balance`:`تم الحذف، وأُضيف ${nf.format(rf)} إلى رصيدك`):en?'Deleted':'تم الحذف')}catch(_){}render();return}
 if(d.act==='jamsave2'){const v=toNum($('#jValue').value),n=toNum($('#jInst').value),st=$('#jStart').value,en=$('#jEnd').value,rc=$('#jRecv').value;
  if(!(v>0)||!(n>0)){toast('اكتب قيمة الجمعية والقسط');return}if(!st||!en||en<st){toast('تحقّق من تاريخَي أول قسط وآخره');return}if(rc&&(rc<st||rc>en)){toast('يجب أن يكون شهر الاستلام بين أول قسط وآخره');return}
  const list=jamList().map(x=>({...x})),en1=LANG==='en',base={name:$('#jName').value.trim(),value:v,inst:n,start:st,end:en,recv:rc},P=structuredClone(cfg.periods||{});
  let j=edJ&&list.find(x=>x.id===edJ);if(j)Object.assign(j,base);else{j={id:'j'+uid(),received:false,...base};list.push(j)}
  const ch=[];if(!jamLinked(P,j)&&!j.sy){const ys=new Set(jamMonths(j).map(x=>x[0])),used=new Set(list.filter(z=>z!==j&&!z.sy).map(z=>jm0(z.item)));
   const C=[...new Map(Object.entries(P).filter(([y])=>ys.has(+y)).flatMap(([,p])=>(p.items||[]).filter(i=>i.type==='exp'&&!i.jid&&(jm0(i.name)===jm0(j.item)||JW.test(i.name)||(base.name&&jm0(i.name)===base.name))&&(jm0(i.name)===jm0(j.item)||!used.has(jm0(i.name))))).map(i=>[jm0(i.name),i])).values()].slice(0,3);
   if(C.length){const c=await choose(en1?'Do you already have an item for it?':'هل لديك بند لهذه الجمعية؟',en1?'So its payment is not counted twice.':'حتى لا يُحسب القسط مرتين.',[...C.map(i=>({t:en1?`Yes, “${i.name}”`:`نعم، بند «${i.name}»`,s:nf.format(+i.amount||0)})),{t:en1?'No, add a new item':'لا، أضف بنداً جديداً',s:en1?'Only in its months':'في أشهر الجمعية فقط'}]);if(c<0)return;
    if(c<C.length)for(const[y,p]of Object.entries(P)){const x=ys.has(+y)&&p.items.find(i=>i.type==='exp'&&!i.jid&&jm0(i.name)===jm0(C[c].name));if(x){x.jid=j.id;ch.push(y)}}}}
  const own=Object.values(P).flatMap(p=>p.items||[]).find(x=>x.jid===j.id);if(!j.name&&own)j.name=own.name;
  j.sy=1;delete j.ask;delete j.item;ch.push(...jamSync(P,j,j.name||jamName(j,list.indexOf(j))));
  edOpen=null;edJ=null;selJ=j.id;try{await saveJamP(list,P,ch,HFX()?null:{hasFx:true});toast(en1?'Saved. Its payments are in your fixed items.':'تم الحفظ، والأقساط ضمن بنودك الثابتة')}catch(_){}render();return}
 if(d.act==='lang'){setLang(LANG==='en'?'ar':'en');return}
 if(d.act==='signout'){if(await ask('تسجيل الخروج من هذا الجهاز؟','خروج'))await signOutNow();return}
 if(d.act==='pwreset'){try{await (auth.languageCode=LANG,F.sendPasswordResetEmail)(auth,user.email,{url:location.origin+location.pathname+'?rl='+LANG,handleCodeInApp:true});toast('أرسلنا رابط تغيير كلمة السر إلى بريدك')}catch(_){toast('تعذّر الإرسال. أعد المحاولة.')}return}
 if(d.act==='delacc'){await deleteAccount();return}
 if(d.w){await wizAct(d.w,t);return}
 if(t.id==='mk'){const y=new Date().getFullYear();await write('cfg/main',()=>db.doc('cfg/main').set({periods:{[y]:{months:ALLM,items:[],caps:[]}},goal:0,jam:{}}));return}
 if(d.add){openForm(d.add==='wd'?{k:'sav',wd:true,lock:true}:{k:d.add,lock:true});return}
 if(d.col||d.mode){const t={...theme,...(d.col?{color:d.col}:{mode:d.mode})};applyTheme(t,false);lookDirty=JSON.stringify(theme)!==JSON.stringify(savedTheme);render();return}
 if(d.del){const id=d.del;if(!await ask('حذف هذا التسجيل؟','حذف'))return;await delTx(id);return}
 if(d.tx&&t.classList.contains('txm')){const x=tx.find(v=>v.id===d.tx);if(!x)return;actId=x.id;const wd=x.k==='sav'&&x.amount<0;const w=whenTxt(x.ts);
  $('#asT').textContent=(x.k==='sav'?(wd?'سحب من الصندوق':'إيداع في الصندوق'):(x.cat||KN[x.k]))+' · '+nf.format(Math.abs(x.amount));$('#asS').textContent=[x.note,w?w.day+' · '+w.tm:''].filter(Boolean).join(' · ');$('#as').hidden=false;return}
 if(d.tx){const x=tx.find(v=>v.id===d.tx);if(x)openForm({...x,amount:String(Math.abs(x.amount)),wd:x.k==='sav'&&x.amount<0});return}
 if(d.paid){tapPaid(S.y,S.m,d.paid).catch(()=>{});return}
 if(d.ame){const c=calc(S.y,S.m),i=c.items.find(x=>x.id===d.ame);if(!i)return;let v=await editAmt(i.name,i.amount,i.ov?i.base:i.amount,!!i.ov);if(v===undefined||(!i.ov&&v===i.amount))return;if(i.ov&&v===i.base)v=null;const k=K(S.y,S.m);
  paid[k]=paid[k]||{ids:pids(k)};paid[k].amt={...(paid[k].amt||{}),[i.id]:v===null?null:v};render();
  try{await write('paid/'+k,()=>db.doc('paid/'+k).update({amt:{[i.id]:v===null?null:v},ids:pids(k),at:pat(k)}));toast(v===null?(LANG==='en'?'Back to the original amount':'رجع للمبلغ الأصلي'):'تم الحفظ')}catch(_){}return}
 if(d.jsel){selJ=d.jsel;render();return}
 if(t.hasAttribute('data-jrec2')){const list=jamList().map(x=>({...x}));const j=list.find(x=>x.id===selJ);if(!j)return;const nm=jamName(j,list.indexOf(j));
  if(j.received){if(!await ask(LANG==='en'?'Undo the payout? Entries it added will be deleted.':'إلغاء الاستلام؟ ستُحذف التسجيلات التي أضافها.','تأكيد'))return;
   for(const id of j.recvTx||[]){try{await write('tx/'+id,()=>db.doc('tx/'+id).delete())}catch(_){}}j.received=false;j.recvTx=[];try{await saveJams(list)}catch(_){}render();return}
  const v=+j.value||0;const c=await choose('أين تذهب قيمة الجمعية؟',`${nm} · ${nf.format(v)}`,[{t:'إلى المتاح للصرف',s:'تُسجَّل دخلاً في هذا الشهر'},{t:'إلى صندوق الادخار',s:'تُسجَّل دخلاً ثم إيداعاً في الصندوق، فلا يتغير المتاح'},{t:'تسجيل الاستلام فقط',s:'دون أي مبلغ'}]);if(c<0)return;
  const nd=new Date();let y=nd.getFullYear(),m=nd.getMonth()+1;if(!per(y)?.months?.includes(m)){y=S.y;m=S.m}const ts=Date.now(),day=`${y}-${p2(m)}-${p2(nd.getDate())}`;const ids=[];
  try{if(c<=1){const a=uid();ids.push(a);await write('tx/'+a,()=>db.doc('tx/'+a).set({k:'inc',y,m,amount:v,cat:'استلام جمعية',note:nm,ts,day}))}
   if(c===1){const b=uid();ids.push(b);await write('tx/'+b,()=>db.doc('tx/'+b).set({k:'sav',y,m,amount:v,cat:'',note:nm,ts:ts+1,day}))}
   j.received=true;j.recvTx=ids;await saveJams(list);toast(LANG==='en'?'Payout recorded':'تم تسجيل الاستلام')}catch(_){}render();return}
 if(d.jp){const[y,m,id]=d.jp.split('|');tapPaid(+y,+m,id).catch(()=>{});return}
 if(t.hasAttribute('data-jrec')){const v=!cfg.jam?.received;write('cfg/main',()=>db.doc('cfg/main').update({jam:{received:v}})).catch(()=>{});return}
 if(d.sy){SVY=d.sy;render();return}
 if(d.f){S.f=d.f;render();return}
 if(d.tip){const k=d.tip;cfg.tips={...(cfg.tips||{}),[k]:1};render();write('cfg/main',()=>db.doc('cfg/main').update({tips:{[k]:1}})).catch(()=>{});return}
 if(d.fbt){fbT=d.fbt;fbDraft=$('#fbTx')?.value??fbDraft;render();return}
 if(d.capall){S.capAll=d.capall==='1';render();return}
 if(d.msum){S.sumOpen=!S.sumOpen;render();return}
 if(d.yy){S.yy=+d.yy;render();return}
 if(d.py){S.py=+d.py;render();return}
 if(t.id==='sSet'){const a=$('#sNew').value,b=$('#sNew2').value;if(!pinOk(a)){toast('الرمز من 4 إلى 6 أرقام');return}if(a!==b){toast('الرمزان غير متطابقين');return}await setPin(a);locked=false;ss.set('mz_seen',String(Date.now()));toast('تم تفعيل الرمز');return}
 if(t.id==='sChange'||t.id==='sOff'){const o=$('#sOld').value;if(!o||(await hashPin(o,sec.salt))!==sec.h){toast('الرمز الحالي غير صحيح');return}
  if(t.id==='sOff'){await write('sec/pin',()=>db.doc('sec/pin').delete());bioOff();toast('تم إلغاء الرمز');return}
  const a=$('#sNew').value,b=$('#sNew2').value;if(!pinOk(a)){toast('الرمز الجديد من 4 إلى 6 أرقام');return}if(a!==b){toast('الرمزان غير متطابقين');return}await setPin(a);toast('تم تغيير الرمز');return}
 if(t.id==='bJson')return doJson();if(t.id==='bCsv')return doCsv();if(t.id==='bRes'){$('#rFile').value='';$('#rFile').click();return}
 if(d.act)return act(d.act,d)});
$('#asNo').onclick=()=>{$('#as').hidden=true};$('#as').onclick=e=>{if(e.target.id==='as')$('#as').hidden=true};
$('#asEd').onclick=()=>{$('#as').hidden=true;const x=tx.find(v=>v.id===actId);if(x)openForm({...x,amount:String(Math.abs(x.amount)),wd:x.k==='sav'&&x.amount<0})};
$('#asDel').onclick=async()=>{$('#as').hidden=true;const id=actId;if(!await ask('حذف هذا التسجيل؟','حذف'))return;await delTx(id)};
$('#rFile').onchange=e=>{const f=e.target.files[0];if(f)doRestore(f)};
/* an item being edited stays where it is until it is closed */
const itAt=new Map(),itInc=i=>(itAt.get(i.id)??i.type)!=='exp';
const itGroups=(L,f)=>[[true,'دخل'],[false,'صرف']].map(([inc,t])=>{const G=L.filter(i=>itInc(i)===inc);return G.length?`<div class="itg ${inc?'gi':'ge'}"><span>${t}</span></div>${f(G,!inc||!L.some(i=>!itInc(i)))}`:''}).join('');
function curP(){return D.periods[S.py]}
async function saveLook(){const t={...theme};applyTheme(t);lookDirty=false;try{await write('cfg/main',()=>db.doc('cfg/main').update({theme:t}));toast('تم حفظ المظهر')}catch(_){}render()}
function undoLook(){applyTheme(savedTheme||{color:'green',mode:'auto'});lookDirty=false;render()}
async function act(a,d){
 if(a==='vres'){const last=vFail?0:+localStorage.getItem('mz_vsent')||0,w=Math.ceil((60000-(Date.now()-last))/1000);if(w>0){toast(LANG==='en'?`You can resend in ${w} seconds.`:`يمكنك إعادة الإرسال بعد ${w} ثانية.`);return}
  try{auth.languageCode=LANG;await sendVer();render();toast(LANG==='en'?'We sent the link again.':'أرسلنا الرابط مرة أخرى.')}
  catch(x){render();toast(x?.code==='auth/too-many-requests'?(LANG==='en'?'Too many requests. Try again later.':'طلبات كثيرة. حاول لاحقاً.'):(LANG==='en'?"Couldn't send. Try again.":'تعذّر الإرسال. حاول مرة أخرى.'))}return}
 if(a==='vchk'){if(await verRefresh())toast(LANG==='en'?'Your email is confirmed. Thank you!':'تم تأكيد بريدك، شكراً لك.');else toast(LANG==='en'?"Not confirmed yet. Open the link in our email, then tap “I've confirmed”.":'لم يُؤكَّد بعد. افتح الرابط في رسالتنا ثم اضغط «أكّدته».');return}
 if(a==='fbagain'){fbSent=false;fbDraft='';render();return}
 if(a==='fbsend'){const t=($('#fbTx')?.value||'').trim();fbDraft=t;if(t.length<5){$('#fbMsg').textContent=LANG==='en'?'Write your message first.':'اكتب رسالتك أولاً.';$('#fbTx').focus();return}
  const b=document.querySelector('[data-act="fbsend"]');if(b)b.disabled=true;
  try{await write('feedback',()=>db.doc('feedback/'+uid()).set({type:fbT,text:t.slice(0,2000),email:user?.email||'',at:Date.now(),ver:BUILD,lang:LANG,ua:navigator.userAgent.slice(0,160)}));fbSent=true;fbDraft='';render()}catch(_){if(b)b.disabled=false}return}
 if(a==='pmgo'||a==='pmok'){const q=pendInfo();if(!q)return;if(a==='pmgo'){S.y=q.y;S.m=q.m;location.hash='fixed';return}const k=K(q.y,q.m);cfg.pmOk=k;write('cfg/main',()=>db.doc('cfg/main').update({pmOk:k})).catch(()=>{});render();return}
 if(a==='rvgo'||a==='rvok'){const rv=reviewInfo();if(!rv)return;const k=K(rv.y,rv.m);cfg.reviewed=k;write('cfg/main',()=>db.doc('cfg/main').update({reviewed:k})).catch(()=>{});
  if(a==='rvgo'){S.py=rv.y;location.hash='prefs'}else render();return}
 if(a==='edgoal'||a==='edjam'){edOpen=a==='edgoal'?'goal':'jam';render();window.scrollTo(0,0);return}
 if(a==='edclose'){edOpen=null;render();return}
 if(a==='goalsave'){const g=toNum($('#eGoal').value);if(!(g>=0)){toast('اكتب مبلغاً صحيحاً');return}edOpen=null;try{await write('cfg/main',()=>db.doc('cfg/main').update({goal:g}));toast('تم حفظ الهدف')}catch(_){}render();return}
 if(a==='jamsave'){const v=toNum($('#jValue').value),n=toNum($('#jInst').value),st=$('#jStart').value,en=$('#jEnd').value,rc=$('#jRecv').value;
  if(!(v>0)||!(n>0)){toast('اكتب قيمة الجمعية والقسط');return}if(!st||!en||en<st){toast('تحقّق من تاريخَي أول قسط وآخره');return}if(rc&&(rc<st||rc>en)){toast('يجب أن يكون شهر الاستلام بين أول قسط وآخره');return}
  const jm={...(cfg.jam||{}),value:v,inst:n,start:st,end:en,recv:rc,item:$('#jItem').value};edOpen=null;try{await write('cfg/main',()=>db.doc('cfg/main').update({jam:jm}));toast('تم حفظ إعدادات الجمعية')}catch(_){}render();return}
 if(a==='looksave')return saveLook();if(a==='lookundo')return undoLook();const p=curP();const it=()=>p.items.find(i=>i.id===d.id);
 if(a==='mon'){const i=it(),m=+d.m;i.months=i.months.includes(m)?i.months.filter(x=>x!==m):[...i.months,m].sort((x,y)=>x-y)}
 else if(a==='allm'){const i=it();i.months=i.months.length===p.months.length?[]:[...p.months]}
 else if(a==='pmode'){const v=d.v;if(v===(isSal(D)?'sal':'free'))return;
  if(v==='free'){const has=Object.values(D.periods).some(x=>x.items.some(i=>i.type==='sal'));if(has){const k=await choose(LANG==='en'?'Your salary items':'بنود الراتب',LANG==='en'?'Irregular income has no fixed salary. What should happen to your salary items? Nothing is deleted.':'الدخل غير الثابت لا يتضمن راتباً ثابتاً. ماذا تريد أن تفعل ببنود الراتب؟ لن يُحذف شيء.',[{t:LANG==='en'?'Turn them into fixed income':'تحويلها إلى دخل ثابت',s:LANG==='en'?'They keep counting as income you tick when received':'تبقى تُحسب دخلاً تعلّمه عند استلامه'},{t:LANG==='en'?'Pause them':'إيقافها',s:LANG==='en'?'Hidden and not counted. They come back if you switch to a fixed salary':'تُخفى ولا تُحسب، وتعود إذا رجعت إلى الراتب الثابت'}]);if(k<0)return;if(k===0)Object.values(D.periods).forEach(x=>x.items.forEach(i=>{if(i.type==='sal')i.type='ext'}))}}
  D.inc={...(D.inc||{}),mode:v,pay:D.inc?.pay||'end'}}
 else if(a==='ppay'){D.inc={...(D.inc||{}),mode:'sal',pay:d.v}}
 else if(a==='pfx'){const on=!isFx(D);if(!on&&Object.values(D.periods).some(x=>x.items.some(i=>i.type==='exp'))){if(!await ask(LANG==='en'?"Your obligations will be hidden and won't count in your budget. They won't be deleted, and you can bring them back by turning this on again.":'ستُخفى الالتزامات ولن تُحسب في الميزانية، ولن تُحذف. يمكنك إعادتها بتشغيل الخيار مرة أخرى.',LANG==='en'?'Turn off':'إيقاف',LANG==='en'?'Cancel':'إلغاء'))return}D.hasFx=on}
 else if(a==='reo'){cmO=null;reo=!reo;lastMv=null;openIt.clear();itAt.clear();render();return}
 else if(a==='mv'){const L=d.lk==='it'?p.items:d.lk==='icat'?p.icats:(p.caps=p.caps||[]);const me=d.lk==='it'&&L.find(x=>x.id===d.id),vis=d.lk==='it'?L.filter(x=>!(x.type==='exp'&&!isFx(D))&&!(x.type==='sal'&&!isSal(D))&&itInc(x)===itInc(me)):L;const vi=vis.findIndex(x=>x.id===d.id),vj=vi+(+d.dir);if(vi<0||vj<0||vj>=vis.length)return;const i=L.indexOf(vis[vi]),j=L.indexOf(vis[vj]);[L[i],L[j]]=[L[j],L[i]];lastMv=d.id}
 else if(a==='openit'){openIt.add(d.id);{const x=p.items.find(i=>i.id===d.id);if(x)itAt.set(d.id,x.type)}render();return}
 else if(a==='closeit'){openIt.delete(d.id);const x=p.items.find(i=>i.id===d.id),mv=x&&itAt.has(d.id)&&(itAt.get(d.id)==='exp')!==(x.type==='exp');itAt.delete(d.id);if(mv)lastMv=d.id;render();if(mv)requestAnimationFrame(()=>{const n=document.querySelector(`[data-act="openit"][data-id="${CSS.escape(d.id)}"]`);n?.classList.add('hl');n?.scrollIntoView({block:'center',behavior:'smooth'});lastMv=null;setTimeout(()=>n?.classList.remove('hl'),1600)});return}
 else if(a==='additem'){const nid=uid();openIt.add(nid);p.items.push({id:nid,name:'',type:isFx(D)?'exp':isSal(D)?'sal':'ext',amount:0,months:[...p.months]});itAt.set(nid,p.items[p.items.length-1].type);dirty=true;render();requestAnimationFrame(()=>{const n=document.querySelector(`[data-v="it|${nid}|name"]`);n?.focus();n?.scrollIntoView({block:'center'})});return}
 else if(a==='delitem'){if(!await ask('حذف هذا البند من هذه السنة؟','حذف'))return;p.items=p.items.filter(i=>i.id!==d.id)}
 else if(a==='ptab'){S.pt=d.v;reo=false;render();return}
 else if(a==='addcap'||a==='addicat'){const id=uid(),k=a==='addcap'?'cap':'icat';if(k==='cap')(p.caps=p.caps||[]).push({id,name:'',amount:0});else p.icats.push({id,name:''});dirty=true;render();requestAnimationFrame(()=>{const n=document.querySelector(`[data-v="${k}|${id}|name"]`);n?.focus();n?.scrollIntoView({block:'center'})});return}
 else if(a==='delicat')p.icats=p.icats.filter(c=>c.id!==d.id);
 else if(a==='delcap')p.caps=p.caps.filter(c=>c.id!==d.id);
 else if(a==='addyear'){const ys=Object.keys(D.periods).map(Number),last=Math.max(...ys),ny=last+1,pv=D.periods[last];
  D.periods[ny]={icats:icOf(pv).map(c=>({...c,id:uid()})),months:[...ALLM],items:pv.items.filter(i=>!i.jid).map(({was,...i})=>({...i,id:uid(),months:[...ALLM]})),caps:(pv.caps||[]).map(c=>({...c,id:uid()}))};jamInYear(D.periods[ny],ny);S.py=ny;toast(`أُضيفت سنة ${ny} بنسخ بنود ${last}. راجعها ثم احفظ.`)}
 else if(a==='delyear'){if(Object.keys(D.periods).length<2){toast('لا يمكن حذف السنة الوحيدة');return}const dy=+d.y;if(!D.periods[dy]||!await ask(LANG==='en'?`Delete ${dy} from Settings?`:`حذف سنة ${dy} من الإعدادات؟`,'حذف'))return;delete D.periods[dy];if(S.py===dy)S.py=null}
 else if(a==='delwas'){const i=it();if(i){i.was=(i.was||[]).filter((_,k)=>k!==+d.k);if(!i.was.length)delete i.was}}
 else if(a==='undo'){wasFr.clear();D=null;dirty=false;reo=false;lastMv=null;render();return}
 else if(a==='save'){if(D.cur?.code==='OTHER'&&!(D.cur.sym||'').trim()){toast(LANG==='en'?'Enter the currency symbol.':'اكتب رمز العملة.');return}const D0=structuredClone(D);for(const[yy,x]of Object.entries(D.periods)){x.items.forEach(i=>{const w=wasNext(i,+yy);if(w.length)i.was=w});x.items=x.items.filter(i=>i.name.trim()||+i.amount);x.items.forEach(i=>{i.amount=+toNum(i.amount)||0;i.name=i.name.trim()});x.caps=(x.caps||[]).filter(c=>c.name.trim());x.caps.forEach(c=>{c.amount=Math.max(0,+toNum(c.amount)||0);c.name=c.name.trim()});if(Array.isArray(x.icats))x.icats=x.icats.map(c=>({...c,name:c.name.trim()})).filter(c=>c.name);
  for(const k of['caps','icats']){const seen=new Set();x[k]=(x[k]||[]).filter(c=>c.name!=='أخرى'&&!seen.has(c.name)&&seen.add(c.name))}}
  const rn=await renameCats();
  D.goal=+toNum(D.goal)||0;if(D.jam){D.jam.value=+toNum(D.jam.value)||0;D.jam.inst=+toNum(D.jam.inst)||0}
  const body=D;if(cfg?.theme)body.theme=cfg.theme;if(cfg){body.goal=cfg.goal;body.jam=cfg.jam;body.jams=cfg.jams;if(cfg.reviewed)body.reviewed=cfg.reviewed;if(cfg.pmOk)body.pmOk=cfg.pmOk;if(cfg.jv)body.jv=1;jamFix(body)}if(cfg?.lastBackup)body.lastBackup=cfg.lastBackup;if(cfg?.tour)body.tour=1;D=null;dirty=false;reo=false;lastMv=null;try{await write('cfg/main',()=>db.doc('cfg/main').set(body));for(const[id,cat]of rn)await write('tx/'+id,()=>db.doc('tx/'+id).update({cat}));wasFr.clear();toast('تم حفظ الإعدادات')}catch(_){D=D0;dirty=true}render();return}
 dirty=true;render()}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='fbTx'){fbDraft=t.value;const m=$('#fbMsg');if(m)m.textContent='';return}if(t.dataset?.wv&&W){wizRead();return}
 if(t.id==='q'){qtxt=t.value;$('#list').innerHTML=logList();return}
 const v=t.dataset.v;if(!v||!D)return;const[kind,a,b]=v.split('|');
 if(kind==='it'){const i=curP().items.find(x=>x.id===a);if(i){i[b]=t.value;if(b==='amount')wasDraw(i,+S.py)}}
 else if(kind==='cap'||kind==='icat'){const c=curP()[kind==='cap'?'caps':'icats'].find(x=>x.id===a);if(c)c[b]=t.value}
 else if(kind==='g')D[a]=t.value;else if(kind==='cu'){D.cur={...(D.cur||{}),code:'OTHER',[a]:t.value}}else if(kind==='o'){D.open=D.open||{};D.open[a]=t.value}else if(kind==='j'){D.jam=D.jam||{};D.jam[a]=t.value}
 if(!dirty&&t.tagName==='INPUT'){dirty=true;if(!$('#view .savebar'))($('#view .dkw')||$('#view')).insertAdjacentHTML('beforeend',SAVEBAR)}else if(!dirty){dirty=true;render();requestAnimationFrame(()=>{const n=document.querySelector(`[data-v="${CSS.escape(v)}"]`);if(n){n.focus();try{n.setSelectionRange?.(n.value.length,n.value.length)}catch(_){}}})}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.wfr&&D){const i=curP().items.find(x=>x.id===t.dataset.wfr);wasFr.set(t.dataset.wfr,t.value==='all'?'all':+t.value);if(i){wasDraw(i,+S.py);document.querySelector(`[data-wfr="${CSS.escape(i.id)}"]`)?.focus()}return}if(t.dataset?.cpy&&D){const w=t.dataset.cpy,v=t.value;t.value='';cmO=null;if(v)copyFrom(w,v);else render();return}if(t.id==='wCur'&&W){wizRead();render();return}if(t.id==='pCur'){pCurChange(t);return}if(t.hasAttribute&&t.hasAttribute('data-lcat')){S.lc=t.value;render();return}if(t.hasAttribute&&t.hasAttribute('data-ltype')){S.f=t.value;render();return}if(t.hasAttribute&&t.hasAttribute('data-csort')){csort=t.value;try{localStorage.setItem('mz_csort',csort)}catch(_){}render();return}if(t.id==='sAfter'){write('sec/pin',()=>db.doc('sec/pin').update({after:+t.value})).then(()=>toast('تم الحفظ')).catch(()=>{});return}if(t.tagName==='SELECT'&&t.dataset.v)t.dispatchEvent(new Event('input',{bubbles:true}))});
$('#fm').onsubmit=saveForm;$('#fCancel').onclick=closeForm;
$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeForm()};
$('#fKind').onclick=e=>{const b=e.target.closest('button');if(!b)return;Object.assign(form,readForm(),{k:b.dataset.k,cat:'',wd:false});fillForm()};
$('#fChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;form=readForm();form.cat=b.dataset.c;$('#fCat').value=form.cat;chips()};
$('#fY').onchange=()=>{form=readForm();fillMonths();paintDt();chips()};
$('#fDt').onchange=()=>{const v=$('#fDt').value;if(!v)return;const y=+v.slice(0,4),m=+v.slice(5,7);if(per(y)?.months?.includes(m)){form=readForm();form.y=y;form.m=m;$('#fY').value=y;fillMonths();chips()}paintDt()};
$('#fDt').addEventListener('input',paintDt);$('#fDt').addEventListener('click',e=>{try{e.target.showPicker()}catch(_){}});$('#fM').addEventListener('change',paintDt);
$('#fDel').onclick=async()=>{const id=form.id;if(!await ask('حذف هذا التسجيل؟','حذف'))return;closeForm();await delTx(id)};
$('#fMic').onclick=()=>{if(!dict)return;if(dictOn){dict.stop().catch(()=>{});return}heard='';$('#fLive').textContent='تكلّم الآن… مثال: صرفت خمسة دنانير قهوة';dict.start().catch(e=>{$('#fLive').textContent=e?.code==='not_granted'?'لم يُسمح باستخدام الميكروفون.':'تعذّر تشغيل الميكروفون.'})};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#as').hidden)$('#as').hidden=true;else if(!$('#mp').hidden)$('#mp').hidden=true;else if(!$('#cf').hidden)$('#cfNo').click();else if(!$('#qx').hidden)$('#qxNo').click();else if(!$('#qs').hidden)qClose();else if(form)closeForm()}});

/* ---------- boot ---------- */
const FB_CFG=window.MZ_FB_CFG;
const FBU='https://www.gstatic.com/firebasejs/10.12.2/';
let F=null,auth=null,fs=null,user=null,unsubs=[],booted=false;
function mkDb(u){const base='users/'+u+'/';const W=x=>({exists:x.exists(),id:x.id,data:()=>x.data(),metadata:x.metadata});
 return{doc(p){const r=F.doc(fs,base+p);return{onSnapshot:(cb,er)=>F.onSnapshot(r,{includeMetadataChanges:true},x=>cb(W(x)),er),set:d=>F.setDoc(r,d),update:d=>F.setDoc(r,d,{merge:true}),delete:()=>F.deleteDoc(r)}},
 collection(p){const r=F.collection(fs,base+p);return{onSnapshot:(cb,er)=>F.onSnapshot(r,x=>cb({docs:x.docs.map(d=>({id:d.id,data:()=>d.data()}))}),er),list:async()=>(await F.getDocs(r)).docs.map(d=>d.id)}}}}
function resetData(){cfg=null;cfgOk=false;cfgSrv=paidOk=false;secOk=false;sec=null;tx=[];paid={};err='';D=null;dirty=false;locked=false;if(!lkEarly)pinBuf='';S.y=null;S.m=null;landed=null}
function syncScroll(){const o=!$('#auth').hidden||!$('#boot').classList.contains('out')&&!window.MZI?.opened()||!$('#lock').hidden;document.documentElement.classList.toggle('nos',o);if(o)window.scrollTo(0,0)}
function bootDone(o){if(window.MZI)MZI.ready({after:introOpen,...o});else{const b=$('#boot');b.classList.add('out');b.hidden=true}syncScroll()}
/* the page is uncovered now: let Home count up where it can be seen */
/* shown once per account (cfg.tour), on any device; from then on only new accounts still miss the mark */
let trW=0,trL=null;
const tourJs=()=>window.MZT?Promise.resolve():trL||(trL=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/tour.js?v='+BUILD;s.onload=ok;s.onerror=()=>{trL=null;s.remove();no()};document.head.append(s)}));
const tourFree=()=>!!cfg&&!err&&!locked&&!document.hidden&&S.route==='home'&&$('#auth').hidden&&$('#lock').hidden&&!busyNow()&&!undoE&&($('#boot').hidden||$('#boot').classList.contains('out'))&&!window.MZI?.on?.();
function tourWatch(){if(trW||!cfg||cfg.tour||window.MZT?.on)return;trW=setTimeout(async()=>{trW=0;if(!cfg||cfg.tour)return;if(!tourFree())return tourWatch();try{await tourJs()}catch(_){return}if(!cfg||cfg.tour||!tourFree())return tourWatch();
 cfg.tour=1;if(D)D.tour=1;write('cfg/main',()=>db.doc('cfg/main').update({tour:1})).catch(()=>{});tourShow(true)},900)}
function tourShow(first){const en=LANG==='en',c=curOf(cfg),cu=esc(c.code!=='OTHER'&&en&&EN[c.sym]||c.sym||'');const end=()=>{syncScroll();if(first&&S.route==='home'&&cfg)render()};
 MZT.show({en,cu,skip:end,done:()=>{end();if(first&&S.route==='home')setTimeout(tourMarks,250)}})}
function tourMarks(){if(S.route!=='home'||!cfg||locked)return;const L=(a,b)=>LANG==='en'?b:a;MZT.marks({en:LANG==='en',done:()=>{},list:[
 {q:'#view .kav',t:L('المتاح للصرف','Available to spend'),p:IM()==='free'?L('هذا ما يمكنك صرفه الآن.','This is what you can spend now.'):L('هذا ما يمكنك صرفه بعد حجز ما لم تدفعه من التزاماتك.','What you can spend after setting aside obligations you have not paid.')},
 {q:'#navAdd',t:L('سجّل من هنا','Add from here'),p:L('كل مصروف أو دخل أو ادخار.','Every expense, income or saving.'),pad:6},
 {q:'nav.bn a[data-r=fixed]',t:L('البنود الثابتة','Fixed items'),p:HFX()?L('علّم الراتب عند استلامه، والفاتورة عند دفعها.','Mark your salary when you receive it, and each bill when you pay it.'):L('علّم دخلك الثابت عند استلامه.','Mark your fixed income when you receive it.'),pad:4}]})}
function introOpen(){if(cfg&&!locked&&S.route==='home'&&$('#auth').hidden&&!form){MOT.home=null;render()}}
/* data is ready: PIN first, welcome card once for a new account, otherwise straight in */
function introGo(){if(err){earlyEnd();return bootDone()}lkMark();if(!(sec&&locked))earlyEnd();
 if(sec&&locked){if(window.MZI)MZI.hold();else bootDone();return}
 if(!cfg&&user?.emailVerified){const k='mz_wel_'+user.uid;let was=true;try{was=!!localStorage.getItem(k);localStorage.setItem(k,'1')}catch(_){}if(!was)return bootDone({name:firstName(myName()).slice(0,24)})}
 bootDone()}
/* reloads made by the site itself open without the animation */
function reloadQ(){try{sessionStorage.setItem('mz_noi','1')}catch(_){}location.reload()}
async function start(h){route();
 earlyLock();try{const k=Object.keys(localStorage).some(x=>x.startsWith('firebase:authUser:'));if(!k||RP){if(RP&&RP.mode!=='reset')vfLoading();else showAuth(RP?'np':'in');bootDone()}}catch(_){}
 try{const[A,Au,Fs]=await Promise.all([import(FBU+'firebase-app.js'),import(FBU+'firebase-auth.js'),import(FBU+'firebase-firestore.js')]);F={...Au,...Fs};
  const app=A.initializeApp(FB_CFG);auth=Au.getAuth(app);try{await Au.setPersistence(auth,Au.browserLocalPersistence)}catch(_){}
  try{fs=Fs.initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:Fs.persistentLocalCache({tabManager:Fs.persistentMultipleTabManager()})})}catch(_){fs=Fs.initializeFirestore(app,{ignoreUndefinedProperties:true})}
 }catch(e){err='تعذّر تحميل الموقع. تأكد من الاتصال بالإنترنت ثم أعد فتح الصفحة.';render();return}
 if(RP)rpStart();
 F.onAuthStateChanged(auth,u=>{if(RP)return;unsubs.forEach(f=>{try{f()}catch(_){}});unsubs=[];dataFor='';denied=0;user=u;resetData();
  if(!u){bootDone();S.route='home';stk.length=0;try{history.replaceState(null,'','#home')}catch(_){}showAuth('in');render();return}if(u.emailVerified&&!$('#auth').hidden)window.MZI?.play();$('#auth').hidden=true;syncScroll();if(user.emailVerified)goData(h);else{render();setTimeout(()=>verRefresh(),400);const id=user.uid;setTimeout(()=>autoVer(id),3000)}h=null})}
/* the token keeps an old email_verified=false for up to an hour after confirming, so renew it once */
async function freshTok(force){const cu=auth?.currentUser;if(!cu)return;const k='mz_evt_'+cu.uid;try{if(!force&&localStorage.getItem(k)==='1')return}catch(_){}
 await Promise.race([(async()=>{try{let r=await F.getIdTokenResult(cu,!!force);if(r?.claims?.email_verified!==true)r=await F.getIdTokenResult(cu,true);if(r?.claims?.email_verified===true)localStorage.setItem(k,'1')}catch(_){}})(),new Promise(r=>setTimeout(r,6000))])}
let dataFor='',denied=0;
async function goData(h){const id=user?.uid;if(!id||dataFor===id)return;dataFor=id;await freshTok();if(user?.uid!==id||dataFor!==id)return;attach(h)}
async function attach(h){db=mkDb(user.uid);
 try{if(localStorage.getItem('mz_rpin')===user.uid){localStorage.removeItem('mz_rpin');await db.doc('sec/pin').delete();toast('أُلغي رمز PIN. يمكنك ضبط رمز جديد من المزيد.')}}catch(_){}
 const slow=setTimeout(()=>{if(!cfgOk){err='تعذّر الوصول إلى بياناتك الآن. تأكد من الاتصال بالإنترنت.';render()}},10000);
 const fail=async e=>{clearTimeout(slow);if(e?.code==='permission-denied'){if(denied===1)return;if(!denied){denied=1;const id=user?.uid;unsubs.forEach(f=>{try{f()}catch(_){}});unsubs=[];await freshTok(true);denied=2;if(user?.uid===id)attach();return}}err='انقطع الاتصال بالبيانات. أعد فتح الصفحة.';render()};
 unsubs.push(db.doc('cfg/main').onSnapshot(s=>{if(!s.exists&&s.metadata.fromCache)return;clearTimeout(slow);if(err.startsWith('تعذّر'))err='';cfg=s.exists?normCfg(structuredClone(s.data())):null;cfgOk=true;cfgSrv=!s.metadata?.fromCache;try{if(cfg?.lang&&cfg.lang!==LANG&&!localStorage.getItem('mz_lang'))setTimeout(()=>setLang(cfg.lang,false),0)}catch(_){}if(cfg?.theme&&!lookDirty)applyTheme(cfg.theme);if(!dirty)D=null;
  if(S.route==='prefs'&&dirty)return;render()},fail));
 unsubs.push(db.collection('tx').onSnapshot(s=>{tx=s.docs.map(d=>{const x=normTx(d.data());return x&&SAFEID.test(d.id)?{...x,id:d.id}:null}).filter(Boolean);if(!(S.route==='prefs'&&dirty))render()},fail));
 unsubs.push(db.collection('paid').onSnapshot(s=>{paid=Object.fromEntries(s.docs.filter(d=>/^\d{4}-\d{2}$/.test(d.id)).map(d=>[d.id,normPaid(d.data())]));paidOk=true;if(!(S.route==='prefs'&&dirty))render()},fail));
 unsubs.push(db.doc('sec/pin').onSnapshot(s=>{if(!s.exists&&s.metadata.fromCache)return;const was=secOk;sec=s.exists?s.data():null;secOk=true;
  if(!was){if(ss.get('mz_pw')==='1'){ss.set('mz_pw','');ss.set('mz_seen',String(Date.now()));locked=false}else locked=!!sec&&!(Date.now()-(+ss.get('mz_seen')||0)<=afterMs())}if(!sec)locked=false;if(!(S.route==='prefs'&&dirty))render()},fail));
 if(!booted){booted=true;setupDict()}
 if(h?.form&&cfgOk)openForm(h.form)}
dl={save:async({filename,data})=>{const csv=filename.endsWith('.csv');const b=new Blob([csv?'\ufeff'+data:data],{type:csv?'text/csv;charset=utf-8':'application/json'});
 const f=new File([b],filename,{type:b.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})&&/iP(hone|ad|od)/.test(navigator.userAgent)){try{await navigator.share({files:[f]});return}catch(e){if(e?.name==='AbortError'){const x=new Error('declined');x.code='declined';throw x}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};
function setupDict(){if(LANG==='en'||dict)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;const cb={};let rec=null;
 const x={onPartial:f=>cb.p=f,onFinal:f=>cb.f=f,onState:f=>cb.s=f,
  start:async()=>{rec=new SR();rec.lang='ar-JO';rec.interimResults=true;rec.continuous=false;
   rec.onresult=e=>{let fin='',par='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else par+=r[0].transcript}if(par)cb.p?.({text:par});if(fin)cb.f?.({text:fin})};
   rec.onstart=()=>cb.s?.({state:'listening'});rec.onend=()=>cb.s?.({state:'idle'});rec.onerror=()=>cb.s?.({state:'idle'});rec.start()},
  stop:async()=>{try{rec?.stop()}catch(_){}}};
 dict=x;$('#fMic').hidden=!form;
 x.onPartial(({text})=>{$('#fLive').textContent=(heard+' '+text).trim()});
 x.onFinal(({text})=>{heard=(heard+' '+text).trim();$('#fLive').textContent=heard;if(form)applySpeech(heard)});
 x.onState(({state})=>{dictOn=state==='listening';$('#fMic').classList.toggle('on',dictOn);$('#fMic span').textContent=dictOn?'إيقاف التسجيل':'سجّل بصوتك'})}
applyLang();start({});
}
