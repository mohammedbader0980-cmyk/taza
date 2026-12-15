// ===== v54: «حروف» — لوحة حروف سداسية، فريقين، أول فريق يوصّل بين جهتيه يفوز بالجولة =====
// الفريق الأول (سماوي) يوصّل يمين ↔ يسار، والفريق الثاني (وردي) يوصّل فوق ↔ تحت.
const HFK='qatch-hrf',HSEENK='qatch-hrf-seen';
var HF=(()=>{try{const x=JSON.parse(localStorage.getItem(HFK)||'null');if(x&&typeof x==='object'){if(![4,5,6].includes(x.n))x.n=5;if(![1,3,5].includes(x.best))x.best=3;if(!(Array.isArray(x.L)&&Array.isArray(x.own)&&x.own.length===x.L.length&&x.L.length===x.n*x.n)){x.ph='setup';x.L=null;}x.ask=false;return x;}}catch(e){}return null;})()||{ph:'setup',n:5,best:3};
function hfSave(){if(MODE()!=='tv')return;try{localStorage.setItem(HFK,JSON.stringify(HF));}catch(e){}}
function hfSeen(){try{return JSON.parse(localStorage.getItem(HSEENK)||'{}')||{};}catch(e){return {};}}
function hfShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// v60: مع «فيه أطفال معنا» نشيل الحروف الصعبة، وبرا عُمان نتجنب الأسئلة اللي تخص عُمان بس
const HHARD=['ظ','ض','ذ','غ','ث'],HKIDNO=/^(ضرير|ضاحية|ضمير|ضغط الدم|غانا|أديس أبابا)$/,HOMQ=/عُمان|عمان|ظفار|الظاهرة|صحار|بهلاء|خصب|نزوى|الباطنة|صلالة|عبري|مسندم|الرستاق|سمائل|إبراء|جعلان|البريمي|الدقم|مطرح|قريات|السيب|بوشر|المصنعة|شناص|لوى|ينقل|أدم|منح|إزكي/;
function hfKids(){return !!(S&&S.kids);}
function hfLets(){return hfKids()?HLET.filter(L=>!HHARD.includes(L)):HLET;}
function hfOkQ(L,k){const q=(HQ[L]||[])[k];if(!q)return false;if(HQHID[L+'|'+k])return false;if(hfKids()&&(HKIDNO.test(q[1])||/^(دولة|عاصمة)/.test(q[0])))return false;if(typeof INOM!=='undefined'&&!INOM&&hfIsOm(L,k))return false;return true;}
function hfBoard(n){const A=hfLets();let L=hfShuffle(A);while(L.length<n*n)L=L.concat(hfShuffle(A));return L.slice(0,n*n);}
function hfNb(n,i){const r=Math.floor(i/n),c=i%n,d=r%2?[[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]]:[[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]];
 return d.map(([dr,dc])=>[r+dr,c+dc]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>a*n+b);}
// يرجّع خلايا الطريق الفائز للفريق t (0 يمين↔يسار، 1 فوق↔تحت) أو null
function hfPath(own,n,t){const me=t+1,start=[],goal=i=>t===0?i%n===n-1:Math.floor(i/n)===n-1;
 for(let k=0;k<n;k++){const i=t===0?k*n:k;if(own[i]===me)start.push(i);}
 const prev={},q=start.slice();start.forEach(i=>prev[i]=-1);
 while(q.length){const i=q.shift();if(goal(i)){const p=[];let x=i;while(x!==-1){p.push(x);x=prev[x];}return p;}
  hfNb(n,i).forEach(j=>{if(own[j]===me&&!(j in prev)){prev[j]=i;q.push(j);}});}
 return null;}
const hfNeed=()=>Math.ceil((HF.best||1)/2);
const hfName=t=>esc((S.teams[t]&&S.teams[t].name)||(t?'الفريق الثاني':'الفريق الأول'));
// v58: كل ألواح المباراة وأسئلتها تنجهز من البداية (سؤال أساسي وبديل لكل خلية) عشان بطاقة المقدّم تطابق الشاشة
function hfMarkSeen(L,k){const seen=hfSeen();seen[L]=(seen[L]||[]).filter(x=>x!==k).concat([k]);try{localStorage.setItem(HSEENK,JSON.stringify(seen));}catch(e){}if(typeof seenSoon==='function')seenSoon();}
// v75: حد لأسئلة عُمان في اللوحة الوحدة (وحدة في 4×4، اثنتين في 5×5 و6×6) عشان اللعبة ما تصير كلها عن عُمان
const HOMX=/مسقط|قابوس|السلطنة|عرسية|(?<!ح)كمة|ولاية|هرمز|رأس الجنز/;
function hfIsOm(L,k){const q=(HQ[L]||[])[k];return !!q&&(HOMQ.test(q[0]+' '+q[1])||HOMX.test(q[0]+' '+q[1]));}
function hfPlanKs(L,avoid,bud){const all0=(HQ[L]||[]).map((_,k)=>k),ok=all0.filter(k=>hfOkQ(L,k)),all=ok.length>=3?ok:all0,seen=new Set(hfSeen()[L]||[]);let free=all.filter(k=>!avoid.has(L+':'+k));if(free.length<2)free=all.slice();
 let fresh=free.filter(k=>!seen.has(k));if(fresh.length<2)fresh=free;
 if(bud){const gen=fresh.filter(k=>!hfIsOm(L,k));if(bud.om<=0&&gen.length>=2)fresh=gen;else if(gen.length>=2&&Math.random()<0.6)fresh=gen;}
 const pick=hfShuffle(fresh).slice(0,2);if(bud&&pick.length&&hfIsOm(L,pick[0]))bud.om--;while(pick.length<2&&all.length)pick.push(all[Math.floor(Math.random()*all.length)]);pick.forEach(k=>avoid.add(L+':'+k));return pick;}
function hfMakePlan(n,best){const avoid=new Set(),out=[];for(let r=0;r<best;r++){const bud={om:n<=4?1:2};out.push(hfBoard(n).map(L=>({L:L,k:hfPlanKs(L,avoid,bud)})));}return out;}
function hfNewRound(first){const pl=Array.isArray(HF.plan)&&HF.plan[(HF.rnd||1)-1];if(pl&&pl.length===HF.n*HF.n){HF.L=pl.map(c=>c.L);HF.K=pl.map(c=>c.k);}else{HF.L=hfBoard(HF.n);HF.K=null;}HF.own=HF.L.map(()=>0);HF.cur=null;HF.win=-1;HF.path=[];HF.turn=first;HF.ph='board';}
function hfPickQ(L){const all=HQ[L]||[],seen=hfSeen(),used=new Set(seen[L]||[]);let free=all.map((_,k)=>k).filter(k=>!used.has(k));{const ok=free.filter(k=>hfOkQ(L,k));if(ok.length)free=ok;}
 if(!free.length){seen[L]=[];free=all.map((_,k)=>k);}
 const k=free[Math.floor(Math.random()*free.length)];seen[L]=(seen[L]||[]).filter(x=>x!==k).concat([k]);
 try{localStorage.setItem(HSEENK,JSON.stringify(seen));}catch(e){}if(typeof seenSoon==='function')seenSoon();return k;}
function hfSetup(){const sz=[4,5,6],bs=[[1,'جولة وحدة'],[3,'أفضل من 3'],[5,'أفضل من 5']];
 return `<main class="hrf hsetup setup1" aria-labelledby="hh">${qnav('hrf')}
 <section class="hsin">
 <div class="ghead"><button type="button" class="gback" data-act="tolaunch" aria-label="رجوع للألعاب">‹ رجوع</button><h1 id="hh" class="ght">${esc(GCFG.hrf.n)}</h1><p class="gsub1">كل حرف وراه سؤال جوابه يبدأ فيه. اللي يجاوب صح ياخذ الخلية.</p></div>
 <div class="hrules"><div class="hr0"><b>${icon('target')}</b><span><strong>${hfName(0)}</strong> يوصّل من اليمين لليسار</span></div><div class="hr1"><b>${icon('target')}</b><span><strong>${hfName(1)}</strong> يوصّل من فوق لتحت</span></div></div>
 <form class="hform" id="hform" autocomplete="off">
  <div class="hnames"><label class="hn0"><span>الفريق الأول</span><input class="ain" id="hn0" data-gmax="22" maxlength="80" value="${hfName(0)}"></label><label class="hn1"><span>الفريق الثاني</span><input class="ain" id="hn1" data-gmax="22" maxlength="80" value="${hfName(1)}"></label></div>
  <details class="hmore" id="hmore"${SETMORE?' open':''}><summary><b>إعدادات إضافية</b><span>لوحة ${HF.n}×${HF.n}، ${(bs.find(x=>x[0]===HF.best)||[0,''])[1]}</span></summary><div class="hmin">
  <div class="fld" role="radiogroup" aria-label="حجم اللوحة">حجم اللوحة<div class="seg">${sz.map(n=>`<label><input type="radio" name="hsz" value="${n}"${HF.n===n?' checked':''}><span>${n}×${n}${n===5?' (العادي)':''}</span></label>`).join('')}</div></div>
  <div class="fld" role="radiogroup" aria-label="عدد الجولات">عدد الجولات<div class="seg">${bs.map(([b,t])=>`<label><input type="radio" name="hbest" value="${b}"${HF.best===b?' checked':''}><span>${t}</span></label>`).join('')}</div></div>
  ${mcSeg()}</div></details>
  <div class="row cta"><button type="submit" class="btn go">ابدأوا</button></div>
 </form>${trialNote()}</section></main>`;}
function hfCell(i){const n=HF.n,r=Math.floor(i/n),c=i%n,W=(n+.5)*1.7320508,H=1.5*(n-1)+2,x=(c*1.7320508+(r%2?.8660254:0))/W*100,y=1.5*r/H*100,o=HF.own[i],win=HF.path&&HF.path.includes(i),cur=HF.cur&&HF.cur.i===i;
 return `<button type="button" class="hx${o?' o'+(o-1):''}${win?' win':''}${cur?' cur':''}" style="left:${x.toFixed(3)}%;top:${y.toFixed(3)}%;width:${(1.7320508/W*100).toFixed(3)}%;height:${(2/H*100).toFixed(3)}%"${o||HF.ph!=='board'||HF.cur?' disabled':''} data-act="hcell" data-i="${i}" aria-label="حرف ${HF.L[i]}${o?'، ل'+hfName(o-1):''}"><span>${HF.L[i]}</span></button>`;}
function hfQBox(){const cu=HF.cur;if(!cu)return '';const q=(HQ[cu.L]||[])[cu.k]||['',''];
 return `<section class="hq" role="dialog" aria-modal="false" aria-labelledby="hql"><div class="hqin">
 <div class="hql" id="hql"><b>${cu.L}</b><span>حرف ${cu.L}</span></div>
 <p class="hqt">${esc(q[0])}</p>
 ${cu.rev?`<p class="hqa" role="status">الجواب: <b>${esc(q[1])}</b></p>`:`<button type="button" class="btn ghost" data-act="hrev">${icon('eye')}أظهر الجواب</button>`}
 <p class="hqw">مين جاوب صح؟</p>
 <div class="hqb"><button type="button" class="btn team" style="--tc:var(--t0)" data-act="hwin" data-t="0">${hfName(0)}</button><button type="button" class="btn team" style="--tc:var(--t1)" data-act="hwin" data-t="1">${hfName(1)}</button></div>
 <div class="hqx"><button type="button" class="btn ghost sm" data-act="hskip">سؤال ثاني بنفس الحرف</button><button type="button" class="btn ghost sm" data-act="hnone">محد جاوب</button>${repBtn('h')}</div>
 </div></section>`;}
function hfBoardView(){const n=HF.n,W=(n+.5)*1.7320508,H=1.5*(n-1)+2,need=hfNeed();
 const sc=t=>`<div class="hsc s${t}${HF.ph==='board'&&!HF.cur&&HF.turn===t?' turn':''}"><b>${hfName(t)}</b><span class="hpips" role="img" aria-label="${HF.wins[t]} من ${need}">${Array.from({length:need},(_,k)=>`<i class="${k<HF.wins[t]?'on':''}"></i>`).join('')}</span></div>`;
 let over='';
 if(HF.ph==='round'||HF.ph==='end'){const w=HF.win,end=HF.ph==='end';
  over=`<section class="hend${end?' hfin':''}" role="status"><div class="hendin" style="--tc:var(--t${w})"><p class="hek">${end?'فازوا باللعبة':'فازوا بالجولة '+HF.rnd}</p><h2>${hfName(w)}</h2><p class="hes">${hfName(0)} ${HF.wins[0]} · ${HF.wins[1]} ${hfName(1)}</p>
  <div class="hfbt">${end?`<button type="button" class="btn go" data-act="hagain">العبوا مرة ثانية</button><button type="button" class="btn ghost" data-act="invite" data-g="hrf">${icon('chat')}تحدّوا ربعكم</button><button type="button" class="btn ghost" data-act="tolaunch">الصفحة الأولى</button>`:`<button type="button" class="btn go" data-act="hnext">الجولة الجاية</button>`}</div></div></section>`;}
 return `<main class="hrf hplay" aria-label="لوحة حروف">
 <div class="hbar">${sc(0)}<div class="hmid"><b>الجولة ${HF.rnd}</b>${Array.isArray(HF.plan)?hostBtn('H'):''}<small>${HF.ph==='board'&&!HF.cur?`دور <strong class="tc${HF.turn}">${hfName(HF.turn)}</strong> يختار حرف`:'&nbsp;'}</small></div>${sc(1)}</div>
 <div class="hstage"><div class="hbw"><i class="he he-l" aria-hidden="true"></i><i class="he he-r" aria-hidden="true"></i><i class="he he-t" aria-hidden="true"></i><i class="he he-b" aria-hidden="true"></i>
  <div class="hb" style="aspect-ratio:${W.toFixed(4)}/${H.toFixed(4)}">${HF.L.map((_,i)=>hfCell(i)).join('')}</div></div>
  ${hfQBox()}</div>
 <p class="hleg"><span class="l0">${hfName(0)}: يمين ↔ يسار</span><span class="l1">${hfName(1)}: فوق ↔ تحت</span></p>
 <div class="hfoot"><button type="button" class="btn ghost sm" data-act="hquit">إنهاء اللعبة</button></div>
 ${over}${HF.ask?`<div class="ov sheet" role="dialog" aria-modal="true" aria-label="إنهاء اللعبة"><div class="card aed hask"><h2>تنهون اللعبة الحين؟</h2><p class="twl">بتروح اللوحة والنتيجة.</p><div class="twb"><button type="button" class="btn bad" data-act="hquitok">إيه، أنهوها</button><button type="button" class="btn ghost" data-act="hquitno">لا، كمّلوا</button></div></div></div>`:''}</main>`;}
function hrfView(){if(!HF)return '<main class="hrf"></main>';return HF.ph==='setup'||!Array.isArray(HF.L)?hfSetup():hfBoardView();}
function hfStart(){const pd=paid();if(!pd&&!freeLeft()){openWhy();return;}
 [0,1].forEach(t=>{const el=document.getElementById('hn'+t),v=el&&gcut(el.value.trim(),22);if(v&&S.teams[t])S.teams[t].name=v;});
 if(pd)spendGame();else HF.freeRun=1;
 HF.t0=Date.now();
 HF.wins=[0,0];HF.rnd=1;HF.plan=hfMakePlan(HF.n,HF.best);hfNewRound(Math.random()<.5?0:1);if(mcOn()&&hostAuto())HOSTQR={open:true,kind:'H',note:''};snd('go');save();hfSave();render();window.scrollTo(0,0);}
Object.assign(ACT,{
 hsz(d){HF.n=[4,5,6].includes(+d.n)?+d.n:5;hfSave();render();},
 hbest(d){HF.best=[1,3,5].includes(+d.b)?+d.b:3;hfSave();render();},
 hgo(){hfStart();},
 hcell(d){const i=+d.i;if(HF.ph!=='board'||HF.cur||!HF.L||HF.own[i])return;const L=HF.L[i],K=HF.K&&HF.K[i];let k;if(K){k=K[0];hfMarkSeen(L,k);}else k=hfPickQ(L);HF.cur={i:i,L:L,k:k,alt:0,rev:false};snd('pop');hfSave();render();},
 hrev(){if(!HF.cur)return;HF.cur.rev=true;snd('reveal');hfSave();render();},
 hskip(){const cu=HF.cur;if(!cu)return;const K=HF.K&&HF.K[cu.i];if(K&&!cu.alt){cu.alt=1;cu.k=K[1];hfMarkSeen(cu.L,cu.k);}else{cu.alt=2;cu.k=hfPickQ(cu.L);}HF.cur.rev=false;snd('deal');hfSave();render();},
 hnone(){if(!HF.cur)return;HF.cur=null;snd('none');hfSave();render();},
 hwin(d){const cu=HF.cur,t=+d.t?1:0;if(!cu)return;HF.own[cu.i]=t+1;HF.cur=null;HF.turn=t;
  const p=hfPath(HF.own,HF.n,t);
  if(p){HF.path=p;HF.win=t;HF.wins[t]++;HF.ph=HF.wins[t]>=hfNeed()?'end':'round';snd('fan');}else snd('ding');
  if(HF.ph==='end'&&HF.t0){sbLogX('hrf',HF.wins,HF.t0,true,0);HF.t0=0;}
  hfSave();render();},
 hnext(){if(HF.ph!=='round')return;const lost=HF.win?0:1;HF.rnd++;hfNewRound(lost);snd('deal');hfSave();render();window.scrollTo(0,0);},
 hagain(){HF.ph='setup';HF.L=null;hfSave();if(!canPlay()){openWhy();return;}render();window.scrollTo(0,0);},
 hquit(){HF.ask=true;render();},
 hquitno(){HF.ask=false;render();},
 hquitok(){HF.ask=false;if(HF.t0){sbLogX('hrf',HF.wins||[0,0],HF.t0,false,0);HF.t0=0;}HF.ph='setup';HF.L=null;hfSave();ACT.tolaunch();}
});
{const pg=ACT.pickgame;ACT.pickgame=function(d){if(d&&d.g==='hrf'){
  const live=Array.isArray(HF.L)&&HF.ph!=='setup';if(!live&&!canPlay()){openWhy();return;}
  if(!live)HF.ph='setup';try{DLY.on=false;MYG.on=false;}catch(e){}GSEL=false;S.screen='hrf';save();render();window.scrollTo(0,0);return;}
 if(S.screen==='hrf')S.screen='home';return pg.apply(this,arguments);};}
{const tl=ACT.tolaunch;ACT.tolaunch=function(){if(S.screen==='hrf')S.screen='home';return tl.apply(this,arguments);};}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!S||S.screen!=='hrf'||PW.open)return;if(HF.ask){e.preventDefault();e.stopImmediatePropagation();ACT.hquitno();}else if(HF.cur){e.preventDefault();e.stopImmediatePropagation();ACT.hnone();}},true);
app.addEventListener('change',e=>{const t=e.target;if(!t||S.screen!=='hrf')return;if(t.name==='hsz'){HF.n=[4,5,6].includes(+t.value)?+t.value:5;hfSave();}else if(t.name==='hbest'){HF.best=[1,3,5].includes(+t.value)?+t.value:3;hfSave();}});
app.addEventListener('submit',e=>{if(e.target&&e.target.id==='hform'){e.preventDefault();e.stopImmediatePropagation();hfStart();}},true);

// أول رسم للصفحة يصير قبل هذا الكود، فلو كانوا داخل «حروف» نرسم من جديد
if(S&&S.screen==='hrf')render();

// v60: اللعبة المجانية في حروف تنحسب أول ما يفوز فريق بحرف
freeHook(['hwin','hnone']);

// v69: تعديلات مركز التحكم على أسئلة حروف (cms/c__hrf): ed تعديل بالمكان، add يضاف آخر الحرف، hid يخفي بدون ما يغيّر الترقيم
var HQ0=null,HQHID={};
function hrfCms(){const d=(typeof CMSD!=='undefined'&&CMSD['_hrf'])||{};if(!HQ0){HQ0={};Object.keys(HQ).forEach(L=>{HQ0[L]=HQ[L].map(x=>x.slice());});}
 Object.keys(HQ0).forEach(L=>{HQ[L]=HQ0[L].map(x=>x.slice());});
 const ed=d.ed&&typeof d.ed==='object'?d.ed:{};Object.keys(ed).forEach(k=>{const p=k.split('|'),L=p[0],i=+p[1],v=ed[k];if(HQ[L]&&HQ[L][i]&&Array.isArray(v)&&v[0]&&v[1])HQ[L][i]=[cmsTxt(v[0],200),cmsTxt(v[1],60)];});
 (Array.isArray(d.add)?d.add:[]).forEach(x=>{if(x&&HQ[x.L]&&x.q&&x.a)HQ[x.L].push([cmsTxt(x.q,200),cmsTxt(x.a,60)]);});
 HQHID=d.hid&&typeof d.hid==='object'?d.hid:{};}
function hrfData(){return {HQ,HQHID};}
