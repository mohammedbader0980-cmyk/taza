// أول رسم للصفحة يصير قبل هذا الملف، فنعلّم متى صار جاهز (var عشان ما يعطي خطأ قبل التعريف)
var HOSTREADY=false;
// ===== v58: «بطاقة المقدّم» — رمز QR على الشاشة، والمقدّم يشوف الأجوبة في جواله لحاله =====
// الرابط يحمل أرقام الأسئلة بس (بصمة السؤال qh أو رقمه في HQ)، والجوال يبني البطاقة من نفس بيانات اللعبة.
// صفحة المقدّم لحالها (host.html): ما فيها متجر ولا أسعار ولا روابط، عشان تصلح حتى من نسخة المتجر
const HOSTURL='https://mohammedbader0980-cmyk.github.io/taza/host.html';
let HOSTQR={open:false,kind:'',note:''};
function hostBase(){try{if(WEB&&!STORE&&/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname))return location.origin+location.pathname.replace(/[^/]*$/,'')+'host.html';}catch(e){}return HOSTURL;}
const HQN=()=>HLET.reduce((s,L)=>s+(HQ[L]||[]).length,0);
function hostPayload(kind){
 if(kind==='F'){const h=(S.deal&&S.deal.fdg)||[];return h.length?'F.'+h.join('.'):'';}
 if(kind==='M'){const f=S.fm;if(!f||!f.qs)return '';return 'M.'+f.qs.map(i=>qh(byId.fdg.pool[i])).join('.');}
 if(kind==='H'){if(!HF||!Array.isArray(HF.plan))return '';const s=Math.max(0,(HF.rnd||1)-1),rs=HF.plan.slice(s);
  return 'H.'+HF.n+'.'+HQN().toString(36)+'.'+(s+1)+'.'+rs.map(r=>r.map(c=>HLET.indexOf(c.L).toString(36)+c.k.map(k=>k.toString(36)).join('')).join('')).join('.');}
 if(kind==='T'){if(typeof TP==='undefined'||!TP||!Array.isArray(TP.ids))return '';return 'T.'+TP.ids.slice(TP.ri||0).join('.');}
 return '';}
function hostLink(kind){const p=hostPayload(kind);return p?hostBase()+'#host='+p:'';}
function hostSheet(){if(!HOSTQR.open)return '';const u=hostLink(HOSTQR.kind);if(!u)return '';let q='';try{q=QR.svg(u,u.length>380?'L':'M');}catch(e){q='';}
 const what={F:'أجوبة كل الجولات',M:'أجوبة المال السريع',H:'جواب كل حرف على اللوحة'}[HOSTQR.kind]||'الأجوبة';
 return `<div class="ov sheet hqov" role="dialog" aria-modal="true" aria-labelledby="hqt"><div class="card aed hqcard">
 <h2 id="hqt">بطاقة المقدّم</h2>
 <p class="twl">المقدّم بس يصوّر هذا الرمز بكاميرا جواله، وبتنفتح عنده ${what}. لا تخلّون أحد من الفرق يشوف جواله.</p>
 ${HOSTQR.note?`<p class="hqnote">${esc(HOSTQR.note)}</p>`:''}
 <div class="hqbox">${q}</div>
 <div class="twb"><button type="button" class="btn go" data-act="hostqrx">تمام، صوّرناه</button><button type="button" class="btn ghost" data-act="hostcopy">انسخوا الرابط</button></div>
 </div></div>`;}
// v59: «المقدّم»: فيه مقدّم بجواله (البطاقة تطلع بروحها) أو بدون (الزر بس)
function mcOn(){return !S||S.mc!==false;}
// v60: على الجوال نفسه ما أحد يقدر يصوّر شاشته، فالبطاقة ما تطلع بروحها (الزر يظل موجود)
function hostAuto(){try{return Math.min(innerWidth,innerHeight)>=600;}catch(e){return true;}}
function mcSeg(){const on=mcOn();return `<div class="fld" role="radiogroup" aria-label="المقدّم">المقدّم<div class="seg">${[['1','فيه مقدّم بجواله'],['0','بدون مقدّم']].map(([v,n])=>`<label><input type="radio" name="mc" value="${v}"${(on?'1':'0')===v?' checked':''}><span>${n}</span></label>`).join('')}</div><span class="note">${on?'المقدّم يصوّر رمز على الشاشة، ويشوف الأجوبة في جواله لحاله. يسمع الفرق ويضغط الجواب الصح على الشاشة.':'اللي ماسك الجهاز يحكم بنفسه ويضغط الجواب على اللوحة أو ✕. وتقدرون تطلّعون بطاقة المقدّم من الزر وقت ما تبون.'}</span></div>`;}
app.addEventListener('change',e=>{const t=e.target;if(!t||t.name!=='mc'||MODE()!=='tv'||!S)return;S.mc=t.value!=='0';[0,1].forEach(i=>{const el=document.getElementById('hn'+i),v=el&&el.value.trim().slice(0,22);if(v&&S.teams[i])S.teams[i].name=v;});save();render();});
function hostBtn(kind){return `<button type="button" class="hqbtn" data-act="hostqr" data-k="${kind}">${icon('eye')}<span>بطاقة المقدّم</span></button>`;}
Object.assign(ACT,{
 hostqr(d){HOSTQR={open:true,kind:(d&&d.k)||'F',note:''};render();},
 hostqrx(){HOSTQR.open=false;render();},
 hostcopy(){const u=hostLink(HOSTQR.kind);if(!u)return;const done=()=>{HOSTQR.note='نسخنا الرابط. أرسلوه للمقدّم بس.';render();};
  try{navigator.clipboard.writeText(u).then(done,()=>{HOSTQR.note=u;render();});}catch(e){HOSTQR.note=u;render();}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&HOSTQR.open&&MODE()==='tv'){e.preventDefault();e.stopImmediatePropagation();ACT.hostqrx();}},true);
// الشاشة تضيف البطاقة فوق أي صفحة
{const r0=render;render=function(){if(HOSTQR.pend&&(!mcOn()||!hostAuto()))HOSTQR.pend='';if(HOSTQR.pend&&!introSkip&&S&&S.screen==='board'){HOSTQR.open=true;HOSTQR.kind=HOSTQR.pend;HOSTQR.pend='';}r0.apply(this,arguments);if(MODE()==='tv'&&HOSTQR.open){const h=hostSheet();if(h)app.insertAdjacentHTML('beforeend',h);else HOSTQR.open=false;}};}

// ---- صفحة الجوال: #host=... ----
function hostParse(){const r=(location.hash||'').replace(/^#host=/,'');let h=r;try{h=decodeURIComponent(r);}catch(e){h='';}const p=h.split('.');return {kind:p[0],p:p.slice(1)};}
function hostFeudQs(hs){const m={};(byId.fdg?byId.fdg.pool:[]).forEach(q=>{m[qh(q)]=q;});return hs.map(x=>m[x]||null);}
function hostFeudCard(q,i,title){if(!q)return `<section class="hc"><h3>${title}</h3><p class="hmiss">ما لقينا هذا السؤال. حدّثوا الصفحة في الجوال.</p></section>`;
 const L=fdAns(q);return `<section class="hc"><h3>${title}</h3><p class="hcq">${esc(q[1])}</p><ol class="hca">${L.map((a,k)=>`<li><b>${k+1}</b><span>${esc(a[0])}</span><em>${+a[1]||0}</em></li>`).join('')}</ol></section>`;}
let HOSTR=0;
function hostView(){const {kind,p}=hostParse();let body='',sub='';
 if((kind==='F'||kind==='M')&&!p.filter(Boolean).length)body='<p class="hmiss">هذا الرابط ناقص. صوّروا الرمز من الشاشة مرة ثانية.</p>';
 else if(kind==='F'){const qs=hostFeudQs(p),six=qs.length>3,mul=six?[1,1,2,2,3,3]:[1,2,3];sub='وش قالوا الناس؟ · قولوا «صح» واضغطوا رقم الجواب على الشاشة';
  body=qs.map((q,i)=>hostFeudCard(q,i,`الجولة ${i+1} <small dir="ltr">×${mul[i]||1}</small>`)).join('');}
 else if(kind==='M'){const qs=hostFeudQs(p);sub='المال السريع · الأجوبة المقبولة ونقاطها';body=qs.map((q,i)=>hostFeudCard(q,i,`السؤال ${i+1}`)).join('');}
 else if(kind==='H'){const n=+p[0],cnt=parseInt(p[1],36),s0=+p[2]||1,rs=p.slice(3),bad=cnt!==HQN();sub='حروف · دوّروا الحرف اللي اختاره الفريق';
  const okN=[4,5,6].includes(n),okR=rs.length>0&&rs.every(x=>x.length===n*n*3&&/^[0-9a-z]+$/.test(x));
  if(!okN||!okR||!(cnt>0))body='<p class="hmiss">هذا الرابط ناقص. صوّروا الرمز من الشاشة مرة ثانية.</p>';else{
  const r=Math.min(HOSTR,rs.length-1);
  const cells=(rs[r]||'').match(/.{3}/g)||[];
  const list=cells.map((c,i)=>{const L=HLET[parseInt(c[0],36)],ks=[parseInt(c[1],36),parseInt(c[2],36)];return {i:i,L:L,ks:ks};}).filter(x=>x.L).sort((a,b)=>HLET.indexOf(a.L)-HLET.indexOf(b.L));
  body=(bad?'<p class="hmiss">نسخة الأسئلة في جوالك غير الشاشة. حدّثوا الصفحة في الجوال والشاشة.</p>':'')+
   (rs.length>1?`<div class="seg hrs" role="tablist">${rs.map((_,k)=>`<button type="button" role="tab" aria-selected="${k===r}" class="${k===r?'on':''}" data-act="hostr" data-r="${k}">الجولة ${s0+k}</button>`).join('')}</div>`:`<p class="hrs1">الجولة ${s0}</p>`)+
   `<div class="hlist">${list.map(x=>{const a=HQ[x.L]||[],q0=a[x.ks[0]],q1=a[x.ks[1]];return `<section class="hl"><b class="hlL">${x.L}</b><div><p class="hcq">${q0?esc(q0[0]):''}</p><p class="hans">${q0?esc(q0[1]):''}</p>${q1?`<p class="halt">لو غيّرتوا السؤال: ${esc(q1[0])} <b>${esc(q1[1])}</b></p>`:''}</div></section>`;}).join('')}</div>`;}}
 else if(kind==='T'){const ls=p.map(id=>TOPL.find(l=>l.id===id)).filter(Boolean);sub='توب 10 · الأجوبة بالترتيب. قولوا «صح» واضغطوا رقمه على الشاشة';
  body=ls.length?ls.map((l,k)=>`<section class="hc"><h3>الجولة ${k+1}</h3><p class="hcq">${esc(l.t)}</p><ol class="hca">${l.a.map((a,i)=>`<li><b>${l.r?i+1:'•'}</b><span>${esc(a[0])}</span><em>${l.r?(i+1)*10:50}</em></li>`).join('')}</ol></section>`).join(''):'<p class="hmiss">هذا الرابط ناقص. صوّروا الرمز من الشاشة مرة ثانية.</p>';}
 else body='<p class="hmiss">هذا الرابط ناقص. صوّروا الرمز من الشاشة مرة ثانية.</p>';
 return `<main class="hostpg" aria-labelledby="hph"><header class="hph"><span class="qicon sm" aria-hidden="true"><b>QA</b></span><div><h1 id="hph">بطاقة المقدّم</h1><p>${sub}</p></div></header>
 <p class="hwarn">${icon('eye')}هذي الشاشة لك بس، لا توريها أحد.</p>${body}</main>`;}
ACT.hostr=function(d){HOSTR=+d.r||0;render();window.scrollTo(0,0);};

// v60: شاشة جوال المقدّم ما تطفي وهو يقرأ الأجوبة
function hostWake(){try{if(MODE()==='host'&&navigator.wakeLock&&document.visibilityState==='visible')navigator.wakeLock.request('screen').catch(()=>{});}catch(e){}}
document.addEventListener('visibilitychange',hostWake);
HOSTREADY=true;if(MODE()==='host')render();hostWake();
