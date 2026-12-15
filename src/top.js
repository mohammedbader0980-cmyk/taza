// ===== v64: «توب 10» — قائمة مخفية، والفريقين يتناوبون يخمّنون عناصرها =====
// كل جواب صح يكشف مكانه في القائمة ويعطي نقاط (في القوائم المرتّبة: المرتبة × 10، يعني الأصعب أكثر).
// ثلاث غلطات وتطلعون من الجولة. الحالة تنحفظ في qatch-top، فلو طلعتوا ورجعتوا تكمّلون من نفس المكان.
const TPK='qatch-top',TPSEEN='qatch-top-seen';
var TP=(()=>{try{const x=JSON.parse(localStorage.getItem(TPK)||'null');if(x&&typeof x==='object'&&Array.isArray(x.ids)&&x.ids.every(id=>TOPL.some(l=>l.id===id))&&[0,1].includes(x.turn)){x.ask=false;return x;}}catch(e){}return {ph:'setup',g:'all',n:5,ids:[]};})();
function tpSave(){if(MODE()!=='tv')return;try{localStorage.setItem(TPK,JSON.stringify(TP));}catch(e){}}
function tpL(){return TOPL.find(l=>l.id===TP.ids[TP.ri])||null;}
function tpPts(l,i){return l.r?(i+1)*10:50;}
function tpName(t){return esc((S.teams[t]&&S.teams[t].name)||(t?'الفريق الثاني':'الفريق الأول'));}
function tpPick(g,n){let seen=[];try{seen=JSON.parse(localStorage.getItem(TPSEEN)||'[]');}catch(e){}if(!Array.isArray(seen))seen=[];
 let pool=TOPL.filter(l=>!l.x&&(g==='all'||l.g===g)),fresh=pool.filter(l=>!seen.includes(l.id));if(fresh.length<n){seen=seen.filter(id=>!pool.some(l=>l.id===id));fresh=pool;}
 const out=hfShuffle(fresh).slice(0,n).map(l=>l.id);try{localStorage.setItem(TPSEEN,JSON.stringify(seen.filter(x=>!out.includes(x)).concat(out).slice(-200)));}catch(e){}if(typeof seenSoon==='function')seenSoon();return out;}
function tpSetup(){const gs=TOPG.map(([k,n])=>[k,n,TOPL.filter(l=>!l.x&&(k==='all'||l.g===k)).length]);
 return `<main class="hrf hsetup tpset setup1" aria-labelledby="tph">${qnav('top')}
 <section class="hsin">
 <div class="ghead"><button type="button" class="gback" data-act="tolaunch" aria-label="رجوع للألعاب">‹ رجوع</button><h1 id="tph" class="ght">${esc(GCFG.top.n)}</h1><p class="gsub1">قائمة مخفية، والفريقين يتناوبون يكشفونها. ثلاث غلطات وتطلعون من الجولة.</p></div>
 <form class="hform" id="tpform0" autocomplete="off">
  <div class="hnames"><label class="hn0"><span>الفريق الأول</span><input class="ain" id="tn0" data-gmax="22" maxlength="80" value="${tpName(0)}"></label><label class="hn1"><span>الفريق الثاني</span><input class="ain" id="tn1" data-gmax="22" maxlength="80" value="${tpName(1)}"></label></div>
  <div class="fld" role="radiogroup" aria-label="المواضيع">المواضيع<div class="seg tpg">${gs.map(([k,n,c])=>`<label><input type="radio" name="tpg" value="${k}"${TP.g===k?' checked':''}><span>${n} <small>(${c})</small></span></label>`).join('')}</div></div>
  <div class="fld" role="radiogroup" aria-label="عدد الجولات">عدد الجولات<div class="seg">${[3,5,7].map(n=>`<label><input type="radio" name="tpn" value="${n}"${TP.n===n?' checked':''}><span>${n} جولات</span></label>`).join('')}</div></div>
  <div class="row cta"><button type="submit" class="btn go">ابدأوا</button></div>
 </form>${trialNote()}</section></main>`;}
function tpStart(){const pd=paid();if(!pd&&!freeLeft()){openWhy();return;}
 [0,1].forEach(t=>{const el=document.getElementById('tn'+t),v=el&&gcut(el.value.trim(),22);if(v&&S.teams[t])S.teams[t].name=v;});
 const gEl=document.querySelector('input[name=tpg]:checked'),nEl=document.querySelector('input[name=tpn]:checked');
 TP.g=gEl&&TOPG.some(g=>g[0]===gEl.value)?gEl.value:'all';TP.n=nEl&&[3,5,7].includes(+nEl.value)?+nEl.value:5;
 const pool=TOPL.filter(l=>!l.x&&(TP.g==='all'||l.g===TP.g));if(pool.length<TP.n)TP.n=pool.length;
 if(pd)spendGame();else TP.freeRun=1;
 Object.assign(TP,{ph:'play',ids:tpPick(TP.g,TP.n),ri:0,sc:[0,0],turn:0,starter:0,msg:'',ask:false,t0:Date.now()});tpRound();save();tpSave();render();window.scrollTo(0,0);
 if(typeof mcOn==='function'&&mcOn()&&typeof hostAuto==='function'&&hostAuto())HOSTQR={open:true,kind:'T',note:''};render();}
function tpRound(){Object.assign(TP,{got:{},st:[0,0],out:[false,false],over:false,msg:'',last:-1,turn:TP.starter||0});}
function tpFree(){if(TP.freeRun){TP.freeRun=0;try{useFree();}catch(e){}}}
function tpHit(i){const l=tpL();if(!l||TP.over||TP.got[i]!==undefined)return;const t=TP.turn,p=tpPts(l,i);TP.got[i]=t;TP.sc[t]+=p;TP.last=i;tpFree();
 snd('reveal');stamp('+'+p,tpName(t)+': '+esc(l.a[i][0]),TC[t],true);TP.msg='';tpNext(true);}
function tpMiss(){if(TP.over)return;const t=TP.turn;TP.st[t]++;snd('buzz');if(TP.st[t]>=3){TP.out[t]=true;TP.msg=tpName(t)+' طلعوا من الجولة (3 غلطات).';}else TP.msg='✕ غلط على '+tpName(t)+' ('+TP.st[t]+' من 3)';tpNext(false);}
function tpNext(){const l=tpL();if(!l)return;if(Object.keys(TP.got).length>=l.a.length||TP.out[0]&&TP.out[1]){tpEnd();return;}
 const o=1-TP.turn;if(!TP.out[o])TP.turn=o;tpSave();render();}
function tpEnd(){TP.over=true;TP.starter=1-(TP.starter||0);tpSave();render();}
function tpBoard(){const l=tpL();if(!l){TP.ph='setup';return tpSetup();}const n=l.a.length,cols=n>6?2:1,found=Object.keys(TP.got).length,last=TP.ri+1>=TP.ids.length;
 const slot=(a,i)=>{const t=TP.got[i],open=t!==undefined||TP.over;return `<li class="tps${t!==undefined?' g t'+t:TP.over?' miss':''}${TP.last===i?' fresh':''}"><span class="tpr">${l.r?i+1:'•'}</span>${open?`<b>${esc(a[0])}</b><em>${t!==undefined?'+'+tpPts(l,i):''}</em>`:`<button type="button" class="tph" data-act="tphit" data-i="${i}" aria-label="العنصر ${i+1}: اكشفوه لو المقدّم قال صح">${l.r?'؟':''}</button>`}</li>`;};
 const team=t=>`<div class="tpt t${t}${TP.turn===t&&!TP.over?' on':''}${TP.out[t]?' out':''}" style="${tcs(t)}"><span class="badge">${esc(ini(S.teams[t].name))}</span><b>${tpName(t)}</b><strong class="ltr">${fmtSc(TP.sc[t])}</strong><span class="tpx" aria-label="${TP.st[t]} غلطات">${[0,1,2].map(k=>`<i class="${k<TP.st[t]?'on':''}">✕</i>`).join('')}</span></div>`;
 return `<main class="tpb" aria-labelledby="tpq">
 <div class="tphead"><span class="tpno">الجولة ${TP.ri+1} من ${TP.ids.length}</span>${hostBtn('T')}${repBtn('t')}<button type="button" class="btn ghost sm" data-act="tpquit">إنهاء اللعبة</button></div>
 <div class="tpteams">${team(0)}${team(1)}</div>
 <h1 class="tpq" id="tpq">${esc(l.t)}</h1><p class="tpsub">${l.r?'مرتّبة: كل ما نزلتوا في القائمة النقاط أكثر':'بدون ترتيب: كل جواب 50 نقطة'} · لقيتوا ${found} من ${n}</p>
 <ol class="tplist c${cols}" style="--rows:${Math.ceil(n/2)}">${l.a.map(slot).join('')}</ol>
 ${TP.over?`<div class="tpdone" role="status"><p>${found===n?'لقيتوا القائمة كلها!':'هذي الأجوبة اللي ما انقالت.'}</p><button type="button" class="btn go big" data-act="tpnext">${last?'شوفوا النتيجة':'الجولة الجاية'}</button></div>`:
 `<form class="tpform" id="tpform" autocomplete="off"><label for="tpin">دور <b>${tpName(TP.turn)}</b>: وش قلتوا؟</label><div class="row"><input class="ain" id="tpin" maxlength="60" placeholder="اكتبوا الجواب" enterkeyhint="send"><button type="submit" class="btn go">تأكّدوا</button><button type="button" class="btn bad" data-act="tpmiss">✕ غلط</button></div>
 <p class="tpmsg" role="status">${TP.msg||''}</p><div class="row tpopts"><button type="button" class="btn ghost sm" data-act="tpreveal">اكشفوا الباقي</button></div></form>`}
 ${TP.ask?`<div class="ov sheetov" role="dialog" aria-modal="true" aria-labelledby="tpqh"><div class="sheet"><h2 id="tpqh">تبون تنهون اللعبة؟</h2><p class="sub">النتيجة الحين: ${tpName(0)} ${TP.sc[0]} · ${tpName(1)} ${TP.sc[1]}</p><div class="row"><button type="button" class="btn go" data-act="tpquitno">كمّلوا</button><button type="button" class="btn bad" data-act="tpquitok">إنهاء</button></div></div></div>`:''}
 </main>`;}
function tpEndView(){const [a,b]=TP.sc,w=a===b?-1:a>b?0:1;
 return `<main class="hrf tpend gend" aria-labelledby="tpeh" style="--tc:${w<0?'var(--mango)':TC[w]}"><section class="hsin">${w<0?'':conf()}${TROPHY}
 <p class="tag">${w<0?'تعادل':'الفايز'}</p><h1 id="tpeh" class="hti">${w<0?'تعادل!':tpName(w)}</h1>
 <div class="tpteams">${[0,1].map(t=>`<div class="tpt t${t}${t===w?' on':''}" style="${tcs(t)}"><span class="badge">${esc(ini(S.teams[t].name))}</span><b>${tpName(t)}</b><strong>${TP.sc[t]}</strong></div>`).join('')}</div>
 <div class="hgo"><button type="button" class="btn go big" data-act="tpagain">لعبة ثانية</button><button type="button" class="btn ghost" data-act="invite" data-g="top">${icon('chat')}تحدّوا ربعكم</button><button type="button" class="btn ghost" data-act="tolaunch">الصفحة الأولى</button></div></section></main>`;}
// مطابقة: أول شي تطابق تام مع الجواب أو بدائله (بعد التطبيع)، وبعدين مطابقة «وش قالوا الناس؟» المرنة
function tpMatch(said,l){const nz=x=>AN(String(x||'')).replace(/\s+/g,' ').trim().replace(/^ال/,'').replace(/ ال/g,' ');const sv=nz(said);
 const ex=l.a.map((a,i)=>[a[0]].concat(a[1]?String(a[1]).split('/'):[]).some(t=>nz(t)===sv)?i:-1).filter(i=>i>=0);if(ex.length===1)return ex[0];
 return fdMatch(said,l.a.map(a=>[a[0],0,a[1]||'']));}
function topView(){if(!TP)return '<main class="hrf"></main>';return TP.ph==='play'?tpBoard():TP.ph==='end'?tpEndView():tpSetup();}
Object.assign(ACT,{
 tphit(d){const i=+d.i;if(TP.ph==='play'&&i>=0)tpHit(i);},
 tpmiss(){if(TP.ph==='play')tpMiss();},
 tpreveal(){if(TP.ph==='play')tpEnd();},
 tpnext(){if(TP.ph!=='play'||!TP.over)return;if(TP.ri+1>=TP.ids.length){TP.ph='end';snd('win');if(TP.t0){sbLogX('top',TP.sc,TP.t0,true,TP.ids.length);TP.t0=0;}tpSave();render();return;}TP.ri++;tpRound();tpSave();render();window.scrollTo(0,0);if(typeof HOSTQR!=='undefined'&&HOSTQR&&HOSTQR.open)HOSTQR.open=false;},
 tpquit(){TP.ask=true;render();},tpquitno(){TP.ask=false;render();},
 tpquitok(){TP.ask=false;if(TP.t0){sbLogX('top',TP.sc,TP.t0,false,TP.ri);TP.t0=0;}TP.ph='end';tpSave();render();},
 tpagain(){if(!canPlay()){openWhy();return;}TP.ph='setup';tpSave();render();window.scrollTo(0,0);}
});
{const pg=ACT.pickgame;ACT.pickgame=function(d){if(d&&d.g==='top'){
  const live=TP.ph==='play';if(!live&&!canPlay()){openWhy();return;}
  if(TP.ph==='end')TP.ph='setup';try{DLY.on=false;MYG.on=false;}catch(e){}GSEL=false;S.screen='top';save();render();window.scrollTo(0,0);return;}
 if(S.screen==='top')S.screen='home';return pg.apply(this,arguments);};}
{const tl=ACT.tolaunch;ACT.tolaunch=function(){if(S.screen==='top')S.screen='home';return tl.apply(this,arguments);};}
app.addEventListener('submit',e=>{const f=e.target;if(!f)return;
 if(f.id==='tpform0'){e.preventDefault();e.stopImmediatePropagation();tpStart();return;}
 if(f.id==='tpform'){e.preventDefault();e.stopImmediatePropagation();const el=document.getElementById('tpin'),said=(el&&el.value||'').trim();if(!said)return;const l=tpL();if(!l||TP.over)return;
  const j=tpMatch(said,l);
  if(j>=0&&TP.got[j]!==undefined){TP.msg='«'+esc(l.a[j][0])+'» انقال قبل. قولوا غيره.';render();setTimeout(()=>{const x=document.getElementById('tpin');if(x)x.focus();},30);return;}
  if(j>=0)tpHit(j);else{tpMiss();TP.msg=(TP.msg?TP.msg+' · ':'')+'«'+esc(said.slice(0,40))+'» مو في القائمة';tpSave();render();}
  setTimeout(()=>{const x=document.getElementById('tpin');if(x)x.focus({preventScroll:true});},30);}},true);
function topLists(){return TOPL;}
// v69: تعديلات مركز التحكم على قوائم توب 10 (cms/c__top): ed تبديل قائمة، add قوائم جديدة (id يبدأ بـ u)، hid إخفاء (l.x)
var TOPL0=null;
function topOkL(l){return l&&typeof l==='object'&&typeof l.t==='string'&&Array.isArray(l.a)&&l.a.length>=5&&l.a.length<=13&&l.a.every(x=>Array.isArray(x)&&typeof x[0]==='string');}
function topCms(){const d=(typeof CMSD!=='undefined'&&CMSD['_top'])||{};if(!TOPL0)TOPL0=TOPL.map(l=>Object.assign({},l));
 const ed=d.ed&&typeof d.ed==='object'?d.ed:{},hid=d.hid&&typeof d.hid==='object'?d.hid:{};
 const clean=l=>({id:String(l.id),g:TOPG.some(x=>x[0]===l.g)?l.g:'gen',r:!!l.r,t:cmsTxt(l.t,90),a:l.a.map(x=>[cmsTxt(x[0],40),cmsTxt(x[1]||'',120)])});
 const out=TOPL0.map(l=>topOkL(ed[l.id])?Object.assign(clean(ed[l.id]),{id:l.id}):Object.assign({},l));
 (Array.isArray(d.add)?d.add:[]).forEach(l=>{if(topOkL(l)&&/^u[a-z0-9]{4,14}$/.test(String(l.id))&&!out.some(x=>x.id===l.id))out.push(clean(l));});
 out.forEach(l=>{if(hid[l.id])l.x=1;});TOPL.length=0;out.forEach(l=>TOPL.push(l));}
if(typeof S!=='undefined'&&S&&S.screen==='top'&&MODE()==='tv')render();
