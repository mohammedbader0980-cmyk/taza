{
const SUPWA='https://wa.me/96877834673'; // دعم واتساب (+968 7783 4673)؛ مركز التحكم يقدر يغيّره
let STEAL=20,SECS=[30,60,90],SDEF=60,SURP0=true,FINAL0=true,FDM=[1,2,3],FM_ON=true;
const PREVIEW=/[?&]preview=1/.test(location.search);
const UPD='22 نوفمبر 2026', KEY=PREVIEW?'taza-preview':'taza-v1', SEEN='taza-seen', RCK='taza-rc';
// كل فئة: g = القسم، f = شهر التحديث للفئات الإخبارية، t = بلد المسلسل وسنته
// كل سؤال: [نقاط، السؤال، الجواب، معلومة بعد الجواب، تلميح خاص]
/*__DATA__*/
/*__ICONS__*/
const BC=['var(--k1)','var(--k2)','var(--k3)','var(--k4)','var(--k5)','var(--k6)'];
const CC=['var(--k3)','var(--k2)','var(--k5)','var(--k4)','var(--k6)','var(--k1)'];
CATS.forEach((c,i)=>{c.cc=CC[i%CC.length];});
// فئات التحديات: نوع العرض يجي من الفئة (fmt) وينحط في كل سؤال
const FMT={pic:1,act:1,draw:1,let:1,undot:1,rev:1,clue:1,zoom:1,blur:1,near:1,list:1,tf:1,ord:1,feud:1,shadow:1,parade:1,odd:1,hole:1};
const fdAns=q=>q&&q[5]&&Array.isArray(q[5].ans)?q[5].ans.slice(0,8):[];
CATS.forEach(c=>{if(c.fmt)c.q.forEach(q=>{const x=q[5]&&typeof q[5]==='object'?q[5]:{};if(!x.k)x.k=c.fmt;q[5]=x;});});
const byId={};CATS.forEach(c=>{byId[c.id]=c;});
let NQ=CATS.reduce((s,c)=>s+(c.hidden?0:c.q.length),0),NC=CATS.filter(c=>!c.hidden).length;
let NS=CATS.filter(c=>c.g==='gs'||c.g==='ws'||c.g==='an').length;
// كل فئة فيها مخزون أسئلة بثلاث مستويات: 200 سهل، 400 متوسط، 600 صعب. كل لعبة تسحب سؤالين من كل مستوى وتقدّم اللي ما انلعب
const QSK='taza-qs',LVL=['سهل','متوسط','صعب'],TIER=p=>p<=200?0:p<=400?1:2;
// v48: لعبة قصيرة = سؤال واحد من كل مستوى في كل فئة (18 في طازة)، و3 جولات في وش قالوا الناس
const PERC=()=>S&&S.short?3:6,TOT=()=>S.picks.length*PERC(),glenSeg=()=>`<div class="fld" role="radiogroup" aria-label="طول اللعبة">طول اللعبة<div class="seg">${[['full',isFeud()?'كاملة: 6 جولات':'كاملة: 36 سؤال'],['short',isFeud()?'قصيرة: 3 جولات':'قصيرة: 18 سؤال']].map(([v,n])=>`<label><input type="radio" name="glen" value="${v}"${(S.short?'short':'full')===v?' checked':''}><span>${n}</span></label>`).join('')}</div><span class="note">${S.short?'تقريبًا ربع ساعة لين ثلث ساعة.':'تقريبًا 40 دقيقة لين ساعة.'}</span></div>`;
CATS.forEach(c=>{c.pool=c.q;});
const CMS0={};CATS.forEach(c=>{CMS0[c.id]={n:c.n,t:c.t||'',g:c.g,hidden:!!c.hidden,ic:c.ic,pool:c.pool};});
const qh=q=>{const x=q[1]+'|'+q[2];let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return (h>>>0).toString(36);};
function qsGet(){try{const o=JSON.parse(localStorage.getItem(QSK)||'{}');return o&&typeof o==='object'?o:{};}catch(e){return {};}}
function qsMark(q){if(!q||MODE()!=='tv')return;try{const o=qsGet();o[qh(q)]=Date.now();const k=Object.keys(o);if(k.length>4000)k.sort((a,b)=>o[a]-o[b]).slice(0,k.length-3500).forEach(x=>{delete o[x];});localStorage.setItem(QSK,JSON.stringify(o));}catch(e){}seenSoon();}
// سؤال يكشف جواب سؤال ثاني في نفس الفئة ما ينسحبون مع بعض
const nrmQ=x=>' '+String(x).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[«»"'؟?!.,،:؛()\-–]/g,' ').replace(/\s+/g,' ').trim().toLowerCase()+' ';
const gives=(a,b)=>{const n=nrmQ(b[2]).trim();return n.length>=4&&!/^[\d\s-]+$/.test(n)&&nrmQ(a[1]).includes(' '+n+' ');};
const clash=(a,b)=>a!==b&&(gives(a,b)||gives(b,a));
// v47: بين فئات اللوحة الوحدة: نفس الجواب (غير الأرقام) أو سؤال يكشف الثاني ما يطلعون مع بعض
const sameAns=(a,b)=>{const x=nrmQ(a[2]).trim(),y=nrmQ(b[2]).trim();return x.length>=3&&!/^[\d\s-]+$/.test(x)&&x===y;},xclash=(a,b)=>a!==b&&(sameAns(a,b)||gives(a,b)||gives(b,a));
function dealCat(c,fresh,taken){const pool=c.pool||c.q;if(pool.length<=6)return pool.slice();const seen=fresh?qsGet():{},out=[],tk=taken||[];
 const tiers=[0,1,2].map(t=>pool.filter(q=>TIER(q[0])===t).map((q,k)=>({q:q,s:seen[qh(q)]||0,r:fresh?Math.random():k})).sort((a,b)=>a.s-b.s||a.r-b.r));
 tiers.forEach(cand=>{const got=[];cand.forEach(x=>{if(got.length<2&&!out.concat(got).some(y=>clash(x.q,y))&&!tk.some(y=>xclash(x.q,y)))got.push(x.q);});cand.forEach(x=>{if(got.length<2&&!got.includes(x.q)&&!out.concat(got).some(y=>clash(x.q,y)))got.push(x.q);});cand.forEach(x=>{if(got.length<2&&!got.includes(x.q))got.push(x.q);});out.push(...got);});
 return out.length===6?out:pool.slice(0,6);}
// بعد التحميل: نرجّع نفس الأسئلة اللي انسحبت لهذي اللعبة، والحفظ القديم بلا سحب ياخذ الأسئلة الأصلية
function applyDeal(s){CATS.forEach(c=>{c.q=c.pool;});const d=s.deal&&typeof s.deal==='object'?s.deal:{};s.deal={};
 (s.picks||[]).forEach(id=>{const c=byId[id];if(!c)return;if(c.pool){let q=null;const hs=d[id];
  const sh=!!s.short;if(Array.isArray(hs)&&hs.length===(sh?3:6)){const m={};c.pool.forEach(x=>{m[qh(x)]=x;});q=hs.map(h=>m[h]);if(q.some((x,i)=>!x||TIER(x[0])!==TIER(PTS[sh?i*2:i])))q=null;}
  c.q=q||(sh?dealCat(c,false).filter((x,i)=>i%2===0):dealCat(c,false));}s.deal[id]=c.q.map(qh);});}
function newDeal(){S.deal={};CATS.forEach(c=>{c.q=c.pool;});const tk=[];S.picks.forEach(id=>{const c=byId[id];if(!c)return;if(c.pool)c.q=dealCat(c,canPlay(),tk);if(S.short&&c.q.length===6)c.q=c.q.filter((q,i)=>i%2===0);tk.push(...c.q);S.deal[id]=c.q.map(qh);});}
function hardPick(c){const seen=qsGet(),cand=c.q.map((q,i)=>({i:i,t:TIER(q[0]),s:seen[qh(q)]||0,r:Math.random()})).filter(x=>x.t===2).sort((a,b)=>a.s-b.s||a.r-b.r);return cand.length?cand[0].i:c.q.length-1;}
const nQ=n=>n===1?'سؤال واحد':n===2?'سؤالين':n<=10?n+' أسئلة':n+' سؤالًا';
let QSC={};
const LIFE=[{k:'hint',b:'تلميح'},{k:'dbl',b:'دبل النقاط'},{k:'time',b:'30 ثانية زيادة'},{k:'swap',b:'بدّل السؤال'},{k:'two',b:'جوابين'},{k:'pit',b:'الحفرة'},{k:'trap',b:'الفخ'},{k:'call',b:'اتصال بصديق'},{k:'ggl',b:'جوجلها'},{k:'gam',b:'يا تصيب يا تخيب'},{k:'jail',b:'السجن'}];
const LD={hint:'يكشف أول حرف من الجواب',dbl:'السؤال بضعف نقاطه',time:'نص دقيقة زيادة',swap:'سؤال ثاني من نفس المستوى',two:'تجاوبون مرتين',pit:'لو جاوبتوا صح، تنخصم نفس النقاط من الفريق الثاني',trap:'ما تعرفونه؟ عطوه الفريق الثاني، ولو غلطوا تنخصم نقاطه منهم',call:'اتصلوا بأي أحد يساعدكم، وعندكم نص دقيقة زيادة',ggl:'دوّروا الجواب في جوجل، 15 ثانية بس',gam:'لو صح تاخذون 3 أضعاف النقاط، ولو غلط تنخصم منكم ضعفها',jail:'لاعب من الفريق الثاني ينسجن: ما يشارك في هالسؤال'},LDEF=['hint','dbl','time'];
const lifeOf=i=>LIFE.filter(l=>!LOFF[l.k]&&(S.teams[i].life||LDEF).includes(l.k));
const TC=['var(--t0)','var(--t1)'];
const PTS=[200,200,400,400,600,600];
// v48: قسم للأطفال (الفئات نفسها تبقى في أقسامها بعد)
const KIDS=['kvoc','kvcn','kanm','kshd','kcnt','kodd','khol','kzm','sbob','cn','pix','poke','majed','grend','animals','bird','ins','ocn','space','riddle','act7','let5','emof'],KIDG={k:'kid',n:'للأطفال',s:'كرتون وحيوانات، وصور تتحرك، وأصوات تقلّدونها، وألغاز تناسب الصغار'},KTRIAL=['kvoc','kshd','kcnt','kodd','khol','sbob'];
const AIG={k:'ai',n:'فئاتكم',s:'اللي سوّيتوها بأيديكم (نص وصور وفيديو)، أو كتبها Claude، أو وصلتكم من ربعكم'};
const VG={k:'vid',n:'فئاتكم بالفيديو',s:'مقاطع من جهازكم، محفوظة في هذا الجهاز بس'};
const VMODES=[['clear','واضح'],['blur','مغبّش'],['audio','صوت بس']],VMAX=8,VSEG=90;
const VQ='من أي مسلسل هذا المشهد؟';
const HALL='taza-hall',FS=30;
// خانات المفاجآت: ذهبية تضاعف النقاط، وسرقة تخصم نفس النقاط من الفريق الثاني
const SPN={gold:{n:'خانة ذهبية',d:p=>`اللي يجاوب صح ياخذ ${p*2} نقطة بدل ${p}.`},steal:{n:'خانة السرقة',d:p=>`اللي يجاوب صح ياخذ ${p} نقطة، وتنخصم ${p} من الفريق الثاني.`}};
const LINES={ok:['كفو!','ذيب!','يا سلام عليكم!','هذي هي!','ما شاء الله عليكم!','عليكم نور!'],no:['أفا!','قريبة، بس لا.','يا خسارة!','ولا يهمكم، الجاية لكم.']};
const line=k=>LINES[k][Math.floor(Math.random()*LINES[k].length)];
const BLAB=['L','A'];
const SECRET={act:'مثّلوها بدون ولا كلمة!',draw:'ارسموها بدون حروف ولا أرقام!'};
const qk=q=>q&&q[5]&&typeof q[5]==='object'?q[5].k||'':'';
const clues=q=>unesc(q[1]).split('|').map(x=>x.trim()).filter(Boolean);
const UD={'ب':'ٮ','ت':'ٮ','ث':'ٮ','ج':'ح','خ':'ح','ذ':'د','ز':'ر','ش':'س','ض':'ص','ظ':'ط','غ':'ع','ف':'ڡ','ة':'ه'},JN=/[\u0622-\u064A\u066E\u066F\u06A1\u06BA]/;
function undot(x){x=String(x).replace(/[\u064B-\u0652\u0640]/g,'');let o='';for(let i=0;i<x.length;i++){const ch=x[i],j=JN.test(x[i+1]||'');o+=ch==='ن'?(j?'ٮ':'ں'):ch==='ي'?(j?'ٮ':'ى'):ch==='ق'?(j?'ڡ':'ٯ'):(UD[ch]||ch);}return o;}
const spk=(c,q)=>{const k=qk(q);if(SECRET[k])return SECRET[k];if(k==='clue')return (c.p||'مين أنا؟')+' '+(clues(q)[0]||'');if(k==='let')return 'حرف '+(q[5].l||'')+'. '+unesc(q[1]);if(k==='near')return unesc(q[1])+' والأقرب ياخذ النقاط.';return c.emo?unesc(q[1]).split(':')[0]:unesc(q[1]);};
let NM=CATS.filter(c=>c.g==='media').length,NF=CATS.filter(c=>['feud','perf','puz','fast'].includes(c.g)).length;
// صوت ومقاطع: كل الأصوات تنصنع داخل المتصفح، والمقاطع تتولّد عشوائيًا كل مرة
const ansText=(cu,q)=>cu&&cu.gen&&cu.gen.a!=null?String(cu.gen.a):qk(q)==='feud'?'الأول: '+unesc(q[2]):unesc(q[2]);
const qText=(cu,q)=>cu&&cu.gen&&cu.gen.qx?esc(cu.gen.qx):cu&&cu.m&&SECRET[cu.m.k]?((cu.c==='kvoc'||cu.c==='kvcn'||cu.c==='kanm')&&cu.m.k==='act'?'قلّدوا الصوت، والباقين يخمّنون!':SECRET[cu.m.k]):cu&&cu.m&&cu.m.k==='clue'?esc(byId[cu.c]&&byId[cu.c].p||'مين أنا؟'):q[1];
const COLHEX={'أحمر':'#e5484d','أزرق':'#3b82f6','أخضر':'#22a35a','أصفر':'#ffd000','بنفسجي':'#8b5cf6','برتقالي':'#ff8a00'};
const EYE_ITEMS=[['🐪','جمل'],['🦅','صقر'],['🌴','نخلة'],['☕','فنجان'],['🏰','قلعة'],['⛵','سفينة'],['🌙','هلال'],['⭐','نجمة'],['🍉','بطيخة'],['⚽','كرة'],['🚗','سيارة'],['🔑','مفتاح']];
const CPAIR=[[0,1],[1,2],[0,2]],SLOTW=['اليسار','الوسط','اليمين'];
const ZS={200:4,400:5,600:6},ZE={200:2,400:2.5,600:3};
const FLAGS={
 jp:{w:300,h:200,o:[70,50],svg:'<rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="60" fill="#bc002d"/>'},
 ae:{w:300,h:150,o:[25,33],svg:'<rect width="300" height="150" fill="#fff"/><rect width="300" height="50" fill="#00732f"/><rect y="100" width="300" height="50" fill="#000"/><rect width="75" height="150" fill="#ff0000"/>'},
 kw:{w:300,h:150,o:[26,37],svg:'<rect width="300" height="150" fill="#fff"/><rect width="300" height="50" fill="#007a3d"/><rect y="100" width="300" height="50" fill="#ce1126"/><polygon points="0,0 75,50 75,100 0,150" fill="#000"/>'},
 tr:{w:300,h:200,o:[55,50],svg:'<rect width="300" height="200" fill="#e30a17"/><circle cx="100" cy="100" r="50" fill="#fff"/><circle cx="112.5" cy="100" r="40" fill="#e30a17"/><polygon points="141.0,100.0 158.3,94.4 158.3,76.2 169.0,90.9 186.2,85.3 175.6,100.0 186.2,114.7 169.0,109.1 158.3,123.8 158.3,105.6" fill="#fff"/>'},
 qa:{w:280,h:110,o:[33,50],svg:'<rect width="280" height="110" fill="#8a1538"/><path d="M0,0H80L104,6.11L80,12.22L104,18.33L80,24.44L104,30.56L80,36.67L104,42.78L80,48.89L104,55.00L80,61.11L104,67.22L80,73.33L104,79.44L80,85.56L104,91.67L80,97.78L104,103.89L80,110.00H0Z" fill="#fff"/>'},
 bh:{w:250,h:150,o:[31,50],svg:'<rect width="250" height="150" fill="#ce1126"/><path d="M0,0H62L92,15L62,30L92,45L62,60L92,75L62,90L92,105L62,120L92,135L62,150H0Z" fill="#fff"/>'},
 ps:{w:300,h:150,o:[18,50],svg:'<rect width="300" height="150" fill="#fff"/><rect width="300" height="50" fill="#000"/><rect y="100" width="300" height="50" fill="#007a3d"/><polygon points="0,0 100,75 0,150" fill="#ce1126"/>'},
 ch:{w:200,h:200,o:[30,50],svg:'<rect width="200" height="200" fill="#d52b1e"/><rect x="81.25" y="37.5" width="37.5" height="125" fill="#fff"/><rect x="37.5" y="81.25" width="125" height="37.5" fill="#fff"/>'},
 ma:{w:300,h:200,o:[50,30],svg:'<rect width="300" height="200" fill="#c1272d"/><polygon points="150,40 185.27,148.54 92.94,81.46 207.06,81.46 114.73,148.54" fill="none" stroke="#006233" stroke-width="9" stroke-linejoin="miter"/>'},
 se:{w:320,h:200,o:[50,35],svg:'<rect width="320" height="200" fill="#006aa7"/><rect x="100" width="40" height="200" fill="#fecc00"/><rect y="80" width="320" height="40" fill="#fecc00"/>'},
 gr:{w:270,h:180,o:[72,55],svg:'<rect width="270" height="180" fill="#0d5eaf"/><rect y="20" width="270" height="20" fill="#fff"/><rect y="60" width="270" height="20" fill="#fff"/><rect y="100" width="270" height="20" fill="#fff"/><rect y="140" width="270" height="20" fill="#fff"/><rect width="100" height="100" fill="#0d5eaf"/><rect x="40" width="20" height="100" fill="#fff"/><rect y="40" width="100" height="20" fill="#fff"/>'},
 bd:{w:250,h:150,o:[64,42],svg:'<rect width="250" height="150" fill="#006a4e"/><circle cx="112.5" cy="75" r="50" fill="#f42a41"/>'},
 fr:{w:300,h:200,o:[33,50],svg:'<rect width="300" height="200" fill="#ef4135"/><rect width="200" height="200" fill="#fff"/><rect width="100" height="200" fill="#0055a4"/>'},
 it:{w:300,h:200,o:[66,50],svg:'<rect width="300" height="200" fill="#ce2b37"/><rect width="200" height="200" fill="#fff"/><rect width="100" height="200" fill="#009246"/>'},
 de:{w:250,h:150,o:[50,66],svg:'<rect width="250" height="150" fill="#ffce00"/><rect width="250" height="100" fill="#dd0000"/><rect width="250" height="50" fill="#000"/>'},
 es:{w:300,h:200,o:[50,25],svg:'<rect width="300" height="200" fill="#aa151b"/><rect y="50" width="300" height="100" fill="#f1bf00"/>'},
 ru:{w:300,h:200,o:[50,66],svg:'<rect width="300" height="200" fill="#d52b1e"/><rect width="300" height="133.3" fill="#0039a6"/><rect width="300" height="66.7" fill="#fff"/>'},
 ar:{w:280,h:180,o:[50,50],svg:'<rect width="280" height="180" fill="#74acdf"/><rect y="60" width="280" height="60" fill="#fff"/><g stroke="#f6b40e" stroke-width="3" stroke-linecap="round"><line x1="159.0" y1="90.0" x2="167.0" y2="90.0"/><line x1="157.6" y1="97.1" x2="162.3" y2="99.0"/><line x1="153.7" y1="103.2" x2="159.4" y2="108.8"/><line x1="147.7" y1="107.4" x2="149.8" y2="111.9"/><line x1="140.7" y1="109.0" x2="140.9" y2="117.0"/><line x1="133.5" y1="107.9" x2="131.8" y2="112.6"/><line x1="127.3" y1="104.1" x2="121.9" y2="110.1"/><line x1="122.9" y1="98.3" x2="118.4" y2="100.5"/><line x1="121.0" y1="91.3" x2="113.1" y2="91.9"/><line x1="121.9" y1="84.1" x2="117.2" y2="82.6"/><line x1="125.4" y1="77.8" x2="119.3" y2="72.6"/><line x1="131.1" y1="73.2" x2="128.7" y2="68.8"/><line x1="138.0" y1="71.1" x2="137.2" y2="63.1"/><line x1="145.2" y1="71.7" x2="146.6" y2="66.9"/><line x1="151.7" y1="75.0" x2="156.6" y2="68.7"/><line x1="156.5" y1="80.5" x2="160.8" y2="78.0"/><line x1="158.8" y1="87.4" x2="166.7" y2="86.2"/></g><circle cx="140" cy="90" r="14" fill="#f6b40e" stroke="#85340a" stroke-width="1"/>'},
 nl:{w:300,h:200,o:[50,66],svg:'<rect width="300" height="200" fill="#21468b"/><rect width="300" height="133.3" fill="#fff"/><rect width="300" height="66.7" fill="#ae1c28"/>'},
 be:{w:300,h:260,o:[33,50],svg:'<rect width="300" height="260" fill="#ed2939"/><rect width="200" height="260" fill="#fae042"/><rect width="100" height="260" fill="#000"/>'},
 ie:{w:300,h:150,o:[66,50],svg:'<rect width="300" height="150" fill="#ff883e"/><rect width="200" height="150" fill="#fff"/><rect width="100" height="150" fill="#169b62"/>'},
 ua:{w:300,h:200,o:[50,50],svg:'<rect width="300" height="200" fill="#ffd700"/><rect width="300" height="100" fill="#0057b7"/>'},
 dz:{w:300,h:200,o:[58,40],svg:'<rect width="300" height="200" fill="#fff"/><rect width="150" height="200" fill="#006233"/><path d="M192.2,73.3A50,50 0 1 0 192.2,126.7A40,40 0 1 1 192.2,73.3Z" fill="#d21034"/><polygon points="176.0,79.0 180.8,93.4 196.0,93.5 183.8,102.5 188.3,117.0 176.0,108.2 163.7,117.0 168.2,102.5 156.0,93.5 171.2,93.4" fill="#d21034"/>'},
 tn:{w:300,h:200,o:[60,45],svg:'<rect width="300" height="200" fill="#e70013"/><circle cx="150" cy="100" r="50" fill="#fff"/><path d="M177.6,79.9A37.5,37.5 0 1 0 177.6,120.1A30,30 0 1 1 177.6,79.9Z" fill="#e70013"/><polygon points="165.6,82.9 165.7,95.9 178.0,100.0 165.7,104.1 165.6,117.1 157.8,106.7 145.4,110.6 153.0,100.0 145.4,89.4 157.8,93.3" fill="#e70013"/>'},
 id:{w:300,h:200,o:[50,50],svg:'<rect width="300" height="200" fill="#fff"/><rect width="300" height="100" fill="#ce1126"/>'},
 pl:{w:320,h:200,o:[50,50],svg:'<rect width="320" height="200" fill="#dc143c"/><rect width="320" height="100" fill="#fff"/>'},
 at:{w:300,h:200,o:[50,33],svg:'<rect width="300" height="200" fill="#c8102e"/><rect y="66.7" width="300" height="66.7" fill="#fff"/>'},
 hu:{w:300,h:150,o:[50,66],svg:'<rect width="300" height="150" fill="#477050"/><rect width="300" height="100" fill="#fff"/><rect width="300" height="50" fill="#ce2939"/>'},
 fi:{w:360,h:220,o:[42,40],svg:'<rect width="360" height="220" fill="#fff"/><rect x="100" width="60" height="220" fill="#002f6c"/><rect y="80" width="360" height="60" fill="#002f6c"/>'},
 no:{w:330,h:240,o:[40,45],svg:'<rect width="330" height="240" fill="#ba0c2f"/><rect x="90" width="60" height="240" fill="#fff"/><rect y="90" width="330" height="60" fill="#fff"/><rect x="105" width="30" height="240" fill="#00205b"/><rect y="105" width="330" height="30" fill="#00205b"/>'}};
const flagSVG=f=>FLAGS[f]?`<svg viewBox="0 0 ${FLAGS[f].w} ${FLAGS[f].h}" aria-hidden="true">${FLAGS[f].svg}</svg>`:'';
function flagScale(cu,q){if(cu.rev)return 1;const z0=ZS[q[0]]||5,z1=ZE[q[0]]||2.5,total=S.secs+(cu.extra?30:0),k=cu.phase==='main'?Math.max(0,Math.min(1,cu.rem/total)):0;return +(z1+(z0-z1)*k).toFixed(3);}
const MEL={
 bday:{u:.42,n:'G4:.75 G4:.25 A4 G4 C5 B4:2 R:.6 G4:.75 G4:.25 A4 G4 D5 C5:2'},
 twinkle:{u:.36,n:'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2'},
 fifth:{u:.16,n:'G4 G4 G4 Eb4:8 R:3 F4 F4 F4 D4:10',v:.3},
 elise:{u:.16,n:'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 R C4 E4 A4 B4:2 R E4 G#4 B4 C5:2 R E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 R C4 E4 A4 B4:2 R E4 C5 B4 A4:4'},
 turca:{u:.13,n:'B4 A4 G#4 A4 C5:2 R:2 D5 C5 B4 C5 E5:2 R:2 F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6:4'},
 joy:{u:.38,n:'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2'},
 bride:{u:.34,n:'D4 G4:1.5 G4:.5 G4:3 D4 A4:1.5 F#4:.5 G4:3 D4 G4:1.5 C5:.5 C5:2 B4:1.5 A4:.5 G4:1.5 F#4:.5 G4:1.5 A4:.5 B4:3'},
 farm:{u:.3,n:'G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3'},
 lullaby:{u:.3,n:'E4 E4 G4:3 E4 E4 G4:3 E4 G4 C5:2 B4:1.5 A4:.5 A4:2 G4:2 D4 E4 F4:2 D4 D4 E4 F4:3'},
 swan:{u:.2,n:'F#5:4 B4 C#5 D5 E5 F#5:3 D5 F#5:3 D5 F#5:3 B4 D5 B4 G4 D5 B4:6'},
 mountain:{u:.2,n:'B3 C#4 D4 E4 F#4 D4 F#4:2 F4 C#4 F4:2 E4 C4 E4:2 B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:4'},
 danube:{u:.2,n:'D4:2 D4 F#4 A4 A4:3 A5 A5:2 F#5 F#5:3 D4 D4 F#4 A4 A4:3 A5 A5:2 G5 G5:3 C#4 C#4 E4 B4 B4:3 B5 B5:2 G5 G5:3'}};
let mediaT=[],mediaBus=null;
const LEAF='<svg class="leaf" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 42C4 22 18 6 42 6c2 22-12 38-36 36z" fill="#6cc04a"/><path d="M6 42C4 22 18 6 42 6c-6 10-14 22-36 36z" fill="#4fa83a"/><path d="M9 39C17 29 27 19 37 11" stroke="#2f7a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
const TROPHY='<svg class="trophy" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="188" rx="62" ry="8" fill="rgba(0,0,0,.3)"/><rect x="60" y="160" width="80" height="24" rx="6" fill="#7a4a12"/><rect x="72" y="146" width="56" height="16" rx="4" fill="#c98710"/><path d="M90 118h20v30H90z" fill="#e0a21b"/><path d="M52 64H34c0 26 12 40 28 42M148 64h18c0 26-12 40-28 42" stroke="#e0a21b" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M50 28h100v38c0 34-22 58-50 58S50 100 50 66z" fill="#ffb020"/><path d="M50 28h100v10H50z" fill="#ffd36b"/><path d="M66 44c0 30 9 50 26 62" stroke="#fff3c4" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/><path d="M100 50l6.5 13 14.3 2-10.4 10 2.5 14.2L100 82.6l-12.9 6.7 2.5-14.2-10.4-10 14.3-2z" fill="#fff4de"/></svg>';
const app=document.getElementById('app');
let S=null,ac=null,timer=null,lastSec=-1,popIn=false,flipIn=false,endIn=false,dealMode=0,introSkip=null,curMode='tv';
// ما يقدر عليه هذا العرض: Claude يكتب أسئلة، صوت Claude، وربط جوال المقدّم. كلها تنوّر لما تتوفر
const CAP={sample:null,tts:null,room:null},CAPD={sample:false,tts:false,room:false};
let aiBusy=false,aiMsg='',aiTopic='',aiProg=0,aiCtl=null,aiFresh='';
let RMr=null,rmPeers=0,rmLast='',rmT=0,rmJoining=false;
let RJ=null,R=null,rCode='',rDraft='',rStatus='off',rErr='',rLastAt=0;
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
// v82: أسماء الفرق تنحسب بالحروف اللي يشوفها اللاعب (الإيموجي حرف واحد)، مو بوحدات الكمبيوتر
const GSEG=(()=>{try{return new Intl.Segmenter('ar',{granularity:'grapheme'});}catch(e){return null;}})();
function gsplit(s){s=String(s==null?'':s);return GSEG?[...GSEG.segment(s)].map(x=>x.segment):Array.from(s);}
function gcut(s,n){const a=gsplit(s);return a.length>n?a.slice(0,n).join(''):String(s==null?'':s);}
function ucut(s,n){const a=gsplit(s);let o='';for(const g of a){if((o+g).length>n)break;o+=g;}return o;}
const unesc=s=>String(s).replace(/&(amp|lt|gt|quot|#39);/g,(m,k)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"})[k]);
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[k]||'')+'</svg>';
const tcs=i=>'--tc:'+TC[i];
const ini=n=>{const s=String(n).trim().replace(/^فريق\s+/,'').replace(/^ال(?=\S{2})/,'');return [...(s||String(n))][0]||'؟';};
const colOf=id=>{const k=S.picks.indexOf(id);return k<0?(byId[id]?byId[id].cc:BC[0]):BC[k%BC.length];};
const norm=s=>String(s).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'').toLowerCase();
// v36: نسخة المتاجر (آبل وجوجل): بدون بيع أو أكواد فتح أو خصم أو روابط خارجية، وبدون مركز التحكم
const STORE=!(window.claude&&typeof window.claude.use==='function')&&(!!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform())||/[?&]store=1/.test(location.search));
const FSOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled)&&!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform());
const MODE=()=>(window.HOSTONLY||/^#host=/.test(location.hash))?'host':location.hash==='#remote'?'remote':location.hash==='#admin'&&!STORE?'admin':'tv';
const reduced=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const cap=k=>` data-cap="${k}"${CAP[k]?'':' hidden'}`;
const def=()=>({v:1,screen:'home',teams:[{name:'فريق الرمّان',score:0,used:{},life:LDEF.slice()},{name:'فريق الليمون',score:0,used:{},life:LDEF.slice()}],secs:SDEF,picks:[],played:{},turn:0,cur:null,sound:SOUND0,voice:false,menu:null,find:'',tb:null,tbSeen:[],custom:[],code:'',mode:'turn',surp:SURP0,final:FINAL0,players:[[],[]],pi:[0,0],pp:{},sp:{},fin:null,gid:0,rec:0,lastFin:null,vcats:[],stk:{t:-1,n:0},bst:{t:-1,n:0}});
const okStk=x=>x&&typeof x==='object'&&(x.t===0||x.t===1)&&Number.isInteger(x.n)&&x.n>0?{t:x.t,n:Math.min(x.n,99)}:{t:-1,n:0};
// فئات Claude تنحفظ نصًا خامًا، وتتسجّل في اللعبة بعد تهريبها
const okRaw=x=>!!x&&typeof x.id==='string'&&/^ai[a-z0-9]{2,16}$/.test(x.id)&&typeof x.n==='string'&&x.n.length<=40&&Array.isArray(x.q)&&x.q.length===6&&x.q.every(r=>Array.isArray(r)&&typeof r[1]==='string'&&r[1].length<=300&&typeof r[2]==='string'&&r[2].length<=60&&(r[3]==null||typeof r[3]==='string'));
function reg(x){
 const h=[...x.id].reduce((a,ch)=>a+ch.charCodeAt(0),0);
 const c={id:x.id,g:'ai',ai:1,own:x.own?1:0,n:esc(x.n),ic:x.own?'pen':'wand',t:x.own?'من عندكم':'من Claude على طلبكم',cc:CC[h%CC.length],q:x.q.map((r,i)=>[PTS[i],esc(r[1]),esc(r[2]),esc(r[3]||'')])};
 byId[c.id]=c;return c;}
// فئات الفيديو: الأسئلة تنحفظ مع اللعبة، والمقاطع نفسها في IndexedDB في هذا الجهاز بس، وما تطلع منه
const vMode=v=>VMODES.some(m=>m[0]===v)?v:'clear';
// v61: «سوّوا فئتكم» واحدة: كل سؤال نص، أو صورة، أو مقطع فيديو
const PMODES=[['clear','واضحة'],['zoom','مقرّبة وتبعد'],['blur','مغبّشة وتوضح']],pMode=v=>PMODES.some(m=>m[0]===v)?v:'clear';
const okKey=v=>typeof v==='string'&&/^v[a-z0-9]{4,24}$/.test(v);
const okMed=m=>!m||typeof m==='object'&&(m.k==='vid'&&okKey(m.v)&&isFinite(+m.a)&&isFinite(+m.b)||m.k==='pic'&&okKey(m.v));
const okVid=x=>!!x&&typeof x.id==='string'&&/^vc[a-z0-9]{2,16}$/.test(x.id)&&typeof x.n==='string'&&x.n.length<=40&&Array.isArray(x.q)&&x.q.length===6&&x.q.every(r=>Array.isArray(r)&&typeof r[1]==='string'&&r[1].length<=200&&typeof r[2]==='string'&&r[2].length<=60&&(r[3]==null||typeof r[3]==='string'&&r[3].length<=200)&&okMed(r[5]));
function regV(x){
 const h=[...x.id].reduce((a,ch)=>a+ch.charCodeAt(0),0);
 const ks=x.q.map(r=>r[5]&&r[5].k).filter(Boolean),allv=ks.length===6&&ks.every(k=>k==='vid');
 const c={id:x.id,g:'ai',media:ks.length?1:0,vc:1,own:1,n:esc(x.n),ic:allv?'film':ks.includes('pic')?'eye':'pen',t:allv?'مقاطع من عندكم':'من عندكم',cc:CC[h%CC.length],q:x.q.map((r,i)=>{const m=r[5];if(!m)return [PTS[i],esc(r[1]),esc(r[2]),esc(r[3]||'')];if(m.k==='pic')return [PTS[i],esc(r[1]),esc(r[2]),esc(r[3]||''),'',{k:'pic',v:m.v,mode:pMode(m.mode),o:[50,50]}];const a=Math.max(0,+m.a||0);return [PTS[i],esc(r[1]),esc(r[2]),esc(r[3]||''),'',{k:'vid',v:m.v,a:a,b:Math.max(a,+m.b||0),mode:vMode(m.mode)}];})};
 byId[c.id]=c;return c;}
const IDB={db:null,mem:{}},vURL={};
function idbOpen(){return new Promise(res=>{if(IDB.db)return res(IDB.db);try{const r=indexedDB.open('taza-media',1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('clips');}catch(e){}};r.onsuccess=()=>{IDB.db=r.result;res(IDB.db);};r.onerror=()=>res(null);r.onblocked=()=>res(null);}catch(e){res(null);}});}
async function idbPut(k,blob){IDB.mem[k]=blob;const db=await idbOpen();if(!db)return false;return new Promise(res=>{try{const tx=db.transaction('clips','readwrite');tx.objectStore('clips').put(blob,k);tx.oncomplete=()=>res(true);tx.onerror=()=>res(false);tx.onabort=()=>res(false);}catch(e){res(false);}});}
async function idbGet(k){if(IDB.mem[k])return IDB.mem[k];const db=await idbOpen();if(!db)return null;return new Promise(res=>{try{const rq=db.transaction('clips','readonly').objectStore('clips').get(k);rq.onsuccess=()=>{if(rq.result)IDB.mem[k]=rq.result;res(rq.result||null);};rq.onerror=()=>res(null);}catch(e){res(null);}});}
async function idbDel(k){delete IDB.mem[k];if(vURL[k]){try{URL.revokeObjectURL(vURL[k]);}catch(e){}delete vURL[k];}const db=await idbOpen();if(!db)return;try{db.transaction('clips','readwrite').objectStore('clips').delete(k);}catch(e){}}
async function vidURL(k){if(vURL[k])return vURL[k];const b=await idbGet(k);if(!b)return null;if(!vURL[k])vURL[k]=URL.createObjectURL(b);return vURL[k];}
const vCached=k=>vURL[k]||null;
const usedKeys=()=>new Set(S.vcats.flatMap(c=>c.q.map(r=>r[5]&&r[5].v)).filter(Boolean));
const vKey=()=>'v'+Date.now().toString(36).padStart(9,'0')+(Math.random().toString(36)+'00000').slice(2,7);
const fmtT=x=>{const t=Math.round(Math.max(0,+x||0)*10)/10,m=Math.floor(t/60),sec=t-m*60;return m+':'+(sec<10?'0':'')+sec.toFixed(1);};
// مقاطع ما عادت تنستخدم (مسودة انتركت مثلًا) تنمسح من الجهاز بعد ست ساعات
function vGC(){idbOpen().then(db=>{if(!db||!S)return;try{const rq=db.transaction('clips','readonly').objectStore('clips').getAllKeys();rq.onsuccess=()=>{const used=usedKeys(),now=Date.now();(rq.result||[]).forEach(k=>{if(typeof k!=='string'||used.has(k)||(VE&&VE.slots.some(x=>x.v===k||x.p===k)))return;const t=parseInt(k.slice(1,10),36);if(isFinite(t)&&now-t<6*3600e3)return;idbDel(k);});};}catch(e){}});}
function load(d){const s=loadRaw(d);s.mode='turn';s.game=s.game==='feud'?'feud':'taza';if(s.screen==='fm'&&!(s.fm&&Array.isArray(s.fm.qs)))s.screen='end';if(s.fm&&(s.fm.step==='p1'||s.fm.step==='p2')){s.fm.step=s.fm.step==='p1'?'intro':'mid';}if(s.game==='feud'&&s.screen==='pick')s.screen='home';s.host=s.host==='auto'?'auto':'human';if(s.cur){s.cur.buzz=-1;}return s;}
function loadRaw(d){
 let s=null;
 if(d&&d.v===1)s=d;else{try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v===1)s=j;}catch(e){}}
 s=s||def();s.menu=null;s.find=s.find||'';s.tb=s.tb||null;s.tbSeen=s.tbSeen||[];s.voice=!!s.voice;
 s.custom=(Array.isArray(s.custom)?s.custom:[]).filter(okRaw).slice(0,12);s.custom.forEach(reg);
 s.vcats=(Array.isArray(s.vcats)?s.vcats:[]).filter(okVid).slice(0,VMAX);s.vcats.forEach(regV);
 if(s.screen==='vedit')s.screen='pick';
 s.code=/^\d{4}$/.test(s.code||'')?s.code:'';
 if(!Array.isArray(s.picks))s.picks=[];
 if(s.cur){s.cur.paused=true;s.cur.endAt=0;s.cur.hold=false;}
 if(s.picks.some(id=>!byId[id])){s.picks=[];s.played={};s.cur=null;if(s.screen==='board')s.screen='pick';}
 if(s.cur&&!byId[s.cur.c])s.cur=null;
 s.mode=s.mode==='buzz'?'buzz':'turn';s.surp=s.surp!==false;s.final=s.final!==false;
 s.short=!!s.short;s.kids=!!s.kids;
 s.players=[0,1].map(i=>(Array.isArray(s.players)&&Array.isArray(s.players[i])?s.players[i]:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,22)).slice(0,40));
 s.pi=[0,1].map(i=>Array.isArray(s.pi)?Math.max(0,+s.pi[i]||0):0);
 s.pp=s.pp&&typeof s.pp==='object'?s.pp:{};s.stk=okStk(s.stk);s.bst=okStk(s.bst);
 s.teams.forEach(x=>{if(!x.used||typeof x.used!=='object')x.used={};const l=Array.isArray(x.life)?x.life.filter((k,j,a)=>LIFE.some(z=>z.k===k)&&a.indexOf(k)===j).slice(0,3):[];x.life=l.length?l:LDEF.slice();});s.sp=s.sp&&typeof s.sp==='object'?s.sp:{};
 if(s.cur){s.cur.mplay=false;if(!Array.isArray(s.cur.lock))s.cur.lock=[false,false];if(typeof s.cur.buzz!=='number')s.cur.buzz=-1;if(typeof s.cur.win!=='number')s.cur.win=-1;}
 if(s.fin&&(!byId[s.fin.c]||!Array.isArray(s.fin.bets)||!Array.isArray(s.fin.lock)||!Array.isArray(s.fin.ok)))s.fin=null;
 if(s.fin){s.fin.endAt=0;if(!Array.isArray(s.fin.draft))s.fin.draft=['',''];}
 if(s.screen==='final'&&!s.fin)s.screen='end';
 if(s.tb&&!byId[s.tb.c])s.tb=null;
 applyDeal(s);
 return s;}
function hallGet(){try{const h=JSON.parse(localStorage.getItem(HALL)||'null');if(h&&h.v===1&&h.t&&typeof h.t==='object')return h;}catch(e){}return {v:1,t:{}};}
function hallRecord(){
 if(!S.gid||S.rec===S.gid)return;const w=winner();if(w<0)return;
 const h=hallGet();
 S.teams.forEach((x,i)=>{const k='n:'+x.name.trim().slice(0,22);const r=h.t[k]&&typeof h.t[k]==='object'?h.t[k]:{};r.w=(+r.w||0)+(i===w?1:0);r.g=(+r.g||0)+1;r.best=Math.max(+r.best||0,x.score);r.at=Date.now();h.t[k]=r;});
 const ks=Object.keys(h.t);if(ks.length>40)ks.sort((a,b)=>(h.t[a].at||0)-(h.t[b].at||0)).slice(0,ks.length-40).forEach(k=>{delete h.t[k];});
 try{localStorage.setItem(HALL,JSON.stringify(h));}catch(e){}
 S.rec=S.gid;}
function hallTop(){const h=hallGet().t;return Object.keys(h).filter(k=>k.startsWith('n:')).map(k=>({n:k.slice(2),w:+h[k].w||0,g:+h[k].g||0})).filter(x=>x.w>0).sort((a,b)=>b.w-a.w||a.g-b.g).slice(0,5);}
function goEnd(){S.screen='end';endIn=true;hallRecord();try{sbLogGame(true);}catch(e){}}
function mvp(){let best=null;Object.keys(S.pp||{}).forEach(k=>{const j=k.indexOf('|'),t=+k.slice(0,j),n=k.slice(j+1),p=+S.pp[k]||0;if((t===0||t===1)&&n&&p>0&&(!best||p>best.p))best={t,n,p};});return best;}
const curPl=i=>S.mode==='turn'&&S.players[i].length?S.players[i][S.pi[i]%S.players[i].length]:'';
const maxBet=i=>Math.max(S.teams[i].score,500);
const digits=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g,'');
const hostNote=()=>S.host==='auto'?'ما تحتاجون مقدّم: الفريق يكتب جوابه، واللعبة تحكم وتوزّع النقاط وتنقل الدور.'+(CAP.tts?' والمقدّم الصوتي يقرا الأسئلة.':''):'جاوبوا بصوت عالي، وبعدها اضغطوا «أظهر الجواب» واختاروا مين جاوب صح. ما يحتاج أحد يكتب.';
const modeNote=()=>S.mode==='buzz'?'أول فريق يضغط زره يجاوب: زر L للفريق الأول وزر A للفريق الثاني، أو بلمس زره على الشاشة.':'كل فريق يجاوب في دوره، وإذا ما عرف ياخذ الثاني فرصة الرد. واللاعبين يتناوبون إذا كتبتوا أسماءهم.';
function save(){if(MODE()!=='tv')return;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function seen(){try{return JSON.parse(localStorage.getItem(SEEN)||'{}')||{};}catch(e){return {};}}
function hintOf(q){
 if(q[4])return esc(q[4]);
 if(qk(q)==='list')return esc('مثلًا: '+unesc(q[2]).split('،').slice(0,2).join('،').trim());
 const a=unesc(q[2]).trim();
 if(/^[\d\s.,-]+$/.test(a)){const n=a.replace(/\D/g,'').length;return n===1?'رقم من خانة واحدة':n===2?'رقم من خانتين':'رقم من '+n+' خانات';}
 const ws=a.split(/\s+/);
 const m=ws.map(w=>{const ch=[...w];const k=w.startsWith('ال')&&ch.length>3?3:1;return ch.slice(0,k).join('')+'·'.repeat(Math.max(1,ch.length-k));}).join('  ');
 return esc(m+'  ('+(ws.length===1?'كلمة واحدة':ws.length===2?'كلمتان':ws.length+' كلمات')+')');}
function awning(big){
 const w=big?44:28,top=big?34:20,r=w/2,h=top+r,id=big?'awL':'awS';
 return `<svg class="aw" height="${h}" aria-hidden="true"><defs><pattern id="${id}" width="${w*2}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${top}" fill="#e5484d"/><rect x="${w}" width="${w}" height="${top}" fill="#fff4de"/><circle cx="${r}" cy="${top}" r="${r}" fill="#e5484d"/><circle cx="${w+r}" cy="${top}" r="${r}" fill="#fff4de"/><rect width="${w*2}" height="${Math.round(top*.24)}" fill="rgba(0,0,0,.16)"/></pattern></defs><rect width="100%" height="${h}" fill="url(#${id})"/></svg>`;}
function ringHTML(rem,total,cls){
 const r=44,C=2*Math.PI*r,v=Math.max(0,rem),off=C*(1-Math.min(1,v/total));
 return `<div class="ring${v<=10?' warn':''}${cls||''}" id="ring" role="timer" aria-label="الوقت المتبقي"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="${r}"/><circle class="fg" id="rfg" cx="50" cy="50" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><b id="rnum">${Math.ceil(v)}</b></div>`;}
function ring(total){const cu=S.cur;return ringHTML(cu.rem,total,(cu.paused?' paused':'')+(cu.hold?' hold':''));}
function crateHTML(c,col,cells,mini,k){
 return `<section class="crate${mini?' mini':''}" style="--cc:${col};--k:${k||0}"><h3 class="lbl"><span class="ic">${icon(c.ic)}</span><span>${c.n}</span></h3><div class="tiles">${cells}</div></section>`;}
function demo(){
 const st={now:[0,1,-1,-2,-2,-2],asha:[1,-2,0,-2,-2,-2],paper:[-2,0,-2,-2,-2,-2]};
 const b=Object.keys(st).map((id,k)=>{const c=byId[id];return crateHTML(c,BC[k],PTS.map((pt,i)=>{const w=st[id][i];return w===-2?`<span class="tile">${pt}</span>`:w<0?`<span class="tile lost">${pt}</span>`:`<span class="tile won" style="${tcs(w)}"><i class="tst">${esc(ini(S.teams[w].name))}</i></span>`;}).join(''),true,k);}).join('');
 return `<div class="demo" aria-hidden="true"><div class="dboard">${b}</div><div class="dq" style="--cc:${BC[0]}"><div class="band"><span class="pts">400</span><span class="who2" style="${tcs(0)}">الدور على: فريق الرمّان</span><span class="dring">42</span></div><p>كم دقيقة في الشوط الواحد من مباراة كرة القدم؟</p></div></div>`;}
let SETMORE=false,LIFEOPEN=false;try{SETMORE=localStorage.getItem('qatch-setmore')==='1';}catch(e){}
// v66: «إعدادات إضافية» تبقى مفتوحة أو مسكّرة مثل ما خلّيتوها آخر مرة
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.id==='hmore'){SETMORE=t.open;try{localStorage.setItem('qatch-setmore',t.open?'1':'0');}catch(x){}}},true);
function home(){
 const t=S.teams,np=Object.keys(S.played).length,resume=S.picks.length===6&&np&&np<36,top=hallTop();
 const on=k=>k==='voice'?!!S.voice:!!S[k];
 const opt=(k,n,d,act,c)=>`<button type="button" class="opt${on(k)?' on':''}" data-act="${act||'opt'}" data-k="${k}" role="switch" aria-checked="${on(k)}"${c||''}><span class="tgl sm" aria-hidden="true"><span class="knob"></span></span><span><b>${n}</b><small>${d}</small></span></button>`;
 const life=(x,i)=>{const mine=x.life.filter(k=>!LOFF[k]),left=3-mine.length;
  if(!LIFEOPEN)return `<div class="lsum" style="${tcs(i)}"><span class="lpl">وسائل المساعدة</span><span class="lsv">${mine.length?mine.map(k=>{const l=LIFE.find(z=>z.k===k);return `<i>${icon(k)}${l?l.b:k}</i>`;}).join(''):'<i>ما اخترتوا للحين</i>'}</span><button type="button" class="alink" data-act="lifeopen">${left>0?'اختاروا':'غيّروها'}</button></div>`;
  return `<div class="lpick open" role="group" aria-label="وسائل مساعدة ${esc(x.name)}"><span class="lpl">وسائل المساعدة: ${left<=0?'اخترتوا 3':'اختاروا '+left+' بعد'}</span>${LIFE.filter(l=>!LOFF[l.k]).map(l=>`<button type="button" class="lch${x.life.includes(l.k)?' on':''}" style="${tcs(i)}" data-act="lpick" data-t="${i}" data-k="${l.k}" aria-pressed="${x.life.includes(l.k)}">${icon(l.k)}<span>${l.b}<small>${LD[l.k]}</small></span></button>`).join('')}</div>`;};
 const more=isFeud()?fdRules():`${glenSeg()}
  <div class="fld" role="radiogroup" aria-label="وقت السؤال">وقت كل سؤال<div class="seg">${SECS.map(s=>`<label><input type="radio" name="secs" value="${s}"${S.secs===s?' checked':''}><span>${s} ثانية</span></label>`).join('')}</div></div>
  <div class="fld" role="radiogroup" aria-label="طريقة الجواب">طريقة الجواب<div class="seg">${[['human','بالكلام، بدون كتابة'],['auto','كل فريق يكتب جوابه']].map(([v,n])=>`<label><input type="radio" name="host" value="${v}"${S.host===v?' checked':''}><span>${n}</span></label>`).join('')}</div><span class="note" id="hostnote">${hostNote()}</span></div>
  <div class="opts">${opt('kids','فيه أطفال معنا','قسم الأطفال يطلع أول، والعشوائي يختار من فئاتهم')}${opt('surp','خانات المفاجآت','خانة ذهبية وخانة سرقة مخبّاة في اللوحة')}${opt('final','رهان الختام','سؤال أخير تراهنون فيه بنقاطكم')}${opt('voice','المقدّم الصوتي','Claude يقرأ الأسئلة بصوته','voice',cap('tts'))}</div>`;
 const sumTxt=isFeud()?`${S.short?3:6} جولات، ${feudTap()?'بالكلام مع مقدّم':'كل فريق يكتب'}`:`${S.short?'قصيرة':'كاملة'}، ${S.secs} ثانية، ${S.host==='auto'?'بالكتابة':'بالكلام'}`;
 return `${awning(true)}${qnav('home')}<main class="home qsite setup1">
 <div class="ghead"><button type="button" class="gback" data-act="tolaunch" aria-label="رجوع للألعاب">‹ رجوع</button><h1 class="ght">${isFeud()?esc(GCFG.feud.n):esc(GCFG.taza.n)}</h1><p class="gsub1">${isFeud()?`سألنا ${SURVEY} شخص، وانتو خمّنوا وش قالوا.`:`كل فريق يختار 3 فئات من ${NC}، والأسئلة من 200 لين 600.`}</p></div>
 ${top.length?`<section class="hall" aria-label="سجل الأبطال"><h3>${icon('crown')}أبطال البيت</h3><ol>${top.map(x=>`<li>${esc(x.n)} <b>${x.w===1?'فوز واحد':x.w===2?'فوزين':x.w+' مرات فوز'}</b></li>`).join('')}</ol></section>`:''}
 <div class="hc"><div class="paper">
  <h2 class="psec">الفريقين</h2>
  <div class="teams">${t.map((x,i)=>`<div class="tcol"><label class="fld" style="${tcs(i)}">اسم الفريق ${i?'الثاني':'الأول'}<input id="n${i}" data-team="${i}" data-gmax="22" maxlength="80" value="${esc(x.name)}" autocomplete="off"></label><input class="pin" data-players="${i}" maxlength="1000" value="${esc(S.players[i].join('، '))}" placeholder="${isFeud()?'أسماء اللاعبين: فهد، سارة، علي':'اللاعبين، اختياري: فهد، سارة'}" autocomplete="off" aria-label="لاعبين الفريق ${i?'الثاني':'الأول'}">${isFeud()?'':life(x,i)}</div>`).join('')}</div>
  <div class="qsplit"><button type="button" class="btn ghost sm" data-act="split">${icon('swap')}قسّملي الفرق</button><span id="splitmsg" class="sub" role="status">اكتبوا أسماء الكل في أي خانة، واللعبة تقسّمهم بالقرعة.</span></div>
  <details class="hmore" id="hmore"${SETMORE?' open':''}><summary><b>إعدادات إضافية</b><span>${esc(sumTxt)}</span></summary><div class="hmin">${more}</div></details>
  <div class="vrow"${cap('room')}><button type="button" class="btn ghost sm" data-act="toremote">${icon('phone')}هذا جوال المقدّم</button><p class="note">افتحوا الرابط في جوال المقدّم واضغطوا هنا: يشوف الأجوبة قبل الكل ويتحكّم باللعبة.</p></div>
  <div class="row cta">${isFeud()?'<button type="button" class="btn go" data-act="fstart">ابدأوا</button>':'<button type="button" class="btn go" data-act="go">التالي: اختاروا الفئات</button>'}${resume?'<button type="button" class="btn ghost" data-act="resume">كمّلوا اللعبة</button>':''}</div>
 </div></div></main>`;}
// v62: رسمة الفئة: إيموجي كبير في النص واثنين صغار على الجنب فوق خلفية بلون الفئة
// v63: صورة حقيقية من ويكيميديا كومنز (برخصة حرّة بس) فوق الرسمة؛ لو ما وصلت الصورة تظل الرسمة
const WIK='qatch-wimg2';let WIMG=null,wikBusy=false,wikTried=false;
function wimgs(){if(!WIMG){try{WIMG=JSON.parse(localStorage.getItem(WIK)||'{}');}catch(e){WIMG={};}if(!WIMG||typeof WIMG!=='object'||Array.isArray(WIMG))WIMG={};}return WIMG;}
const wikOk=u=>typeof u==='string'&&/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[^"'<>\s]+$/.test(u);
function wikImg(id){const w=wimgs()[id];return w&&wikOk(w.u)?w.u:'';}
function wikLoad(){if(wikBusy||wikTried||typeof CWIKI==='undefined'||typeof fetch!=='function')return;const W=wimgs(),now=Date.now(),need=Object.keys(CWIKI).filter(id=>!W[id]||now-(+W[id].ts||0)>30*864e5);if(!need.length)return;wikBusy=true;wikTried=true;
 const titles=[...new Set(need.map(id=>CWIKI[id]))],chunks=[];for(let i=0;i<titles.length;i+=40)chunks.push(titles.slice(i,i+40));
 Promise.all(chunks.map(ch=>fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=480&pilicense=free&titles='+encodeURIComponent(ch.join('|'))).then(r=>r.ok?r.json():null).catch(()=>null))).then(rs=>{
  const map={};rs.forEach(r=>{if(!r||!r.query)return;const back={};(r.query.normalized||[]).forEach(n=>{back[n.to]=n.from;});(r.query.redirects||[]).forEach(n=>{back[n.to]=back[n.from]||n.from;});
   Object.values(r.query.pages||{}).forEach(pg=>{const from=back[pg.title]||pg.title,u=pg.thumbnail&&pg.thumbnail.source;map[from]={u:wikOk(u)?u:'',f:typeof pg.pageimage==='string'?pg.pageimage.slice(0,200):''};});});
  need.forEach(id=>{const m=map[CWIKI[id]];if(m)W[id]={u:m.u,f:m.f,ts:now};});
  try{localStorage.setItem(WIK,JSON.stringify(W));}catch(e){}wikBusy=false;wikPaint();}).catch(()=>{wikBusy=false;});}
function wikPaint(){document.querySelectorAll('.cart[data-wid]').forEach(el=>{const u=wikImg(el.dataset.wid);if(u&&!el.querySelector('.cwi')){el.insertAdjacentHTML('beforeend',`<img class="cwi" src="${esc(u)}" alt="" loading="lazy" decoding="async">`);el.classList.add('hasimg');}});}
document.addEventListener('error',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('cwi')){const p=t.parentNode;t.remove();if(p)p.classList.remove('hasimg');}},true);
function artOf(c){const a=typeof CART!=='undefined'&&CART[c.id];if(!a)return `<span class="ic" style="--cc:${c.cc}">${icon(c.ic)}</span>`;const e=a.split(' '),wu=wikImg(c.id);return `<span class="ic cart${wu?' hasimg':''}" style="--cc:${c.cc}" data-wid="${c.id}" aria-hidden="true"><i class="ca1">${e[0]}</i>${e[1]?`<i class="ca2">${e[1]}</i>`:''}${e[2]&&e[2]!=='•'?`<i class="ca3">${e[2]}</i>`:''}<span class="cfl"></span>${wu?`<img class="cwi" src="${esc(wu)}" alt="" loading="lazy" decoding="async">`:''}</span>`;}
function catCard(c,sn,p,t){
 const k=p.indexOf(c.id),o=k<0?-1:k<3?0:1;
 return `<button type="button" class="cat${k>=0?' sel':''}${c.ai?' ai':''}${c.media?' media':''}" data-act="pick" data-id="${c.id}" data-name="${esc(unesc(c.n)+' '+(c.t||''))}" aria-pressed="${k>=0}" style="${o>=0?tcs(o):''}">${o>=0?`<span class="own" aria-label="اختيار ${esc(t[o].name)}">${esc(ini(t[o].name))}</span>`:''}<span class="cinfo" aria-hidden="true" title="${esc((c.t||'')+(c.t?'، ':'')+nQ((c.pool||c.q).length))}">i</span>${c.img?`<span class="ic cimg" style="--cc:${c.cc}"><img src="${esc(c.img)}" alt=""></span>`:artOf(c)}<b>${c.n}</b><span class="meta">${c.f?`<span class="new">محدّثة ${c.f}</span>`:c.t?`<span>${c.t}</span>`:''}${(()=>{const pl=c.pool||c.q,fr=pl.filter(q=>!QSC[qh(q)]).length;return `<span class="qc${fr<pl.length?' part':''}">${fr===pl.length?nQ(pl.length):fr?'باقي '+fr+' جديدة':'لعبتوها كلها'}</span>`;})()}</span></button>`;}
const aiTiles=()=>PTS.map((p,i)=>`<span class="${i<aiProg?'on':i===aiProg?'next':''}">${p}</span>`).join('');
function aiBox(){
 return `<section class="aibox" id="aibox"${cap('sample')} aria-label="فئة جديدة من Claude"><div class="aihead"><span class="ic">${icon('wand')}</span><div><h3>ما لقيتوا مسلسلكم؟</h3><p class="sub">اكتبوا اسم أي مسلسل أو أنمي أو موضوع، وClaude يكتب له 6 أسئلة جديدة.</p></div></div>
 <form class="aif" id="aif" autocomplete="off"${aiBusy?' hidden':''}><input id="aiin" class="find" maxlength="60" placeholder="مثلًا: الكبير أوي، أو أفلام ديزني" value="${esc(aiTopic)}" aria-label="اسم الفئة اللي تبونها"><button type="submit" class="btn go">سوّوا الفئة</button></form>
 <div class="aiwork" id="aiwork"${aiBusy?'':' hidden'}><div class="aitiles" id="aitiles" aria-hidden="true">${aiTiles()}</div><p role="status">Claude يكتب أسئلة «${esc(aiTopic)}»</p><button type="button" class="btn ghost sm" data-act="aistop">إلغاء</button></div>
 <p class="aimsg" id="aimsg" role="status">${aiMsg}</p></section>`;}
function vidBox(){
 const full=S.vcats.length>=VMAX;
 const list=S.vcats.map(x=>`<button type="button" class="chip" data-act="vedit" data-id="${x.id}">${icon('cut')}${esc(x.n)}</button>`).join('');
 return `<section class="aibox vbox" id="vbox" aria-labelledby="vbh"><div class="aihead"><span class="ic">${icon('film')}</span><div><h3 id="vbh">مقاطع فيديو من عندكم</h3><p class="sub">سوّوا فئة من 6 مقاطع من جهازكم، وحدّدوا لكل مقطع من وين يبدأ ووين يخلص. يطلع المقطع واضح أو مغبّش أو بالصوت بس. المقاطع تبقى في هذا الجهاز وما تنرفع لأي مكان.</p></div></div><div class="row">${full?`<p class="sub">عندكم ${VMAX} فئات فيديو، وهذا الحد. احذفوا وحدة عشان تسوّون جديدة.</p>`:`<button type="button" class="btn go" data-act="vnew">${icon('film')}سوّوا فئة فيديو</button>`}${list?`<span class="vlab">عدّلوا فئاتكم:</span>${list}`:''}</div></section>`;}
function paintAI(){const b=document.getElementById('aibox');if(b)b.outerHTML=aiBox();const o=document.getElementById('ownbox');if(o)o.outerHTML=ownBox();}
// v48: «سوّوا فئتكم»: 6 أسئلة تكتبونها بأيديكم، تنحفظ في هذا الجهاز وتقدرون تشاركونها برمز
let OWNMSG='';const OWN={open:0,id:'',n:'',q:[]};
function ownBox(){const mine=S.vcats.concat((S.custom||[]).filter(x=>x.own));
 return `<section class="aibox ownbox" id="ownbox" aria-labelledby="owh"><div class="aihead"><span class="ic">${icon('pen')}</span><div><h3 id="owh">سوّوا فئتكم بأيديكم</h3><p class="sub">6 أسئلة عن الشلة، أو العايلة، أو درس الصف، أو شركتكم. كل سؤال تختارون: نص، أو صورة من جهازكم، أو مقطع فيديو. الفئة تنحفظ في هذا الجهاز، واللي كلها نص تقدرون ترسلونها لربعكم برمز.</p></div></div><div class="row"><button type="button" class="btn go" data-act="ownnew">${icon('pen')}فئة جديدة</button>${mine.map(x=>{const v=S.vcats.includes(x);return `<button type="button" class="chip" data-act="ownedit" data-id="${esc(x.id)}">${icon(v?(byId[x.id]&&byId[x.id].ic)||'film':'pen')}${esc(x.n)}</button>`;}).join('')}</div><p class="aimsg" role="status">${OWNMSG}</p><div id="aishare">${shareBox()}${impBox()}</div></section>`;}
function ownView(){if(!OWN.open)return '';const L=['200','200','400','400','600','600'];
 return `<div class="ov sheet" role="dialog" aria-modal="true" aria-labelledby="owvh"><div class="card aed ownsheet"><div class="shh"><h2 id="owvh">${OWN.id?'عدّلوا فئتكم':'فئة جديدة'}</h2><button type="button" class="btn ghost sm" data-act="ownx" aria-label="سكّروا">✕ سكّروا</button></div>
 <form id="ownf" autocomplete="off"><label class="fld">اسم الفئة<input class="pin" name="on" maxlength="24" value="${esc(OWN.n)}" placeholder="مثلًا: شلّة الجامعة" required></label>
 <p class="anote">سؤالين سهلة (200)، وسؤالين وسط (400)، وسؤالين صعبة (600).</p>
 ${L.map((p,i)=>{const r=OWN.q[i]||['',''];return `<fieldset class="owq"><legend>${p} نقطة</legend><input class="pin" name="q${i}" maxlength="200" value="${esc(r[0])}" placeholder="السؤال" aria-label="السؤال ${i+1}"><input class="pin" name="a${i}" maxlength="60" value="${esc(r[1])}" placeholder="الجواب" aria-label="الجواب ${i+1}"></fieldset>`;}).join('')}
 <p class="aimsg" id="owmsg" role="status"></p><div class="acts"><button type="submit" class="btn go">احفظوا الفئة</button>${OWN.id?'<button type="button" class="btn ghost" data-act="owndel">احذفوها</button>':''}</div></form></div></div>`;}
function ownSave(f){const g=k=>String((f.elements[k]||{}).value||'').trim(),n=g('on'),q=[0,1,2,3,4,5].map(i=>[g('q'+i),g('a'+i)]),m=document.getElementById('owmsg');
 if(!n){if(m)m.textContent='اكتبوا اسم للفئة.';return;}const miss=q.findIndex(r=>!r[0]||!r[1]);if(miss>=0){if(m)m.textContent=`السؤال ${miss+1} ناقص: اكتبوا السؤال وجوابه.`;const el=f.elements[(q[miss][0]?'a':'q')+miss];if(el)el.focus();return;}
 const id=OWN.id||('ai'+Date.now().toString(36)),cat={id,n,own:1,q:q.map((r,i)=>[PTS[i],r[0],r[1],''])};
 S.custom=[cat].concat((S.custom||[]).filter(x=>x.id!==id)).slice(0,12);reg(cat);
 const room=!OWN.id&&canPlay()&&S.picks.length<6&&!S.picks.includes(id);if(room)S.picks.push(id);
 OWNMSG=`انحفظت فئة <b>«${esc(n)}»</b>${room?' وانحسبت من اختياركم':''}. تقدرون تشاركونها من «شاركوا فئة مع ربعكم».`;OWN.open=0;S.find='';save();render();}
function pick(){
 QSC=qsGet();
 const sn=seen(),p=S.picks,n=p.length,t=S.teams,who=n<3?0:n<6?1:-1;
 const left=who<0?0:3-(who?n-3:n),need=left===3?'اختاروا 3 فئات':left===2?'باقي فئتين':'باقي فئة وحدة';
 const tray=`<div class="tray" role="group" aria-label="الفئات المختارة">${[0,1].map(tm=>`<div class="tgrp${who===tm?' now':''}" style="${tcs(tm)}"><span class="tlab">${esc(t[tm].name)}</span>${[0,1,2].map(j=>{const id=p[tm*3+j],c=id&&byId[id];return c?`<button type="button" class="slot on" data-act="pick" data-id="${id}" aria-label="شيلوا ${c.n} من اختيار ${esc(t[tm].name)}"><span>${c.n}</span></button>`:'<span class="slot"></span>';}).join('')}</div>`).join('')}</div>`;
 const status=who<0?'<span class="who">جاهزين، يلا نبدأ</span>':`<span class="who" style="${tcs(who)}"><span class="dot"></span><span>دور <b>${esc(t[who].name)}</b>: ${need}</span></span>`;
 // v66: «فئاتكم» أول شي، قسم أطفال واحد (عالم الصغار + للأطفال)، والأقسام بعد أول قسمين مسكّرة لين تفتحونها
 const reg0=GROUPS.filter(g=>g.k!=='kidm'),ki=GROUPS.findIndex(g=>g.k==='kidm');
 const gs=[AIG].concat(S.kids?[KIDG]:[]).concat(reg0.slice(0,Math.max(0,ki)),S.kids?[]:[KIDG],reg0.slice(Math.max(0,ki)));
 const kidList=()=>[...new Set(CATS.filter(c=>c.g==='kidm'&&!c.hidden).map(c=>c.id).concat(KIDS))].map(id=>byId[id]).filter(c=>c&&!c.hidden);
 const regIdx=k=>gs.filter(g=>g.k!=='ai').findIndex(g=>g.k===k);
 const isShut=k=>GCOL.has(k)||(!GALL&&!GOPEN.has(k)&&k!=='ai'&&regIdx(k)>=2);
 const listOf=g=>g.k==='kid'?kidList():g.k==='ai'?S.vcats.concat(S.custom).map(x=>byId[x.id]).filter(Boolean):CATS.filter(c=>c.g===g.k&&!c.hidden);
 const groups=gs.map(g=>{const shut=isShut(g.k),L=listOf(g);return `<section class="grp qgrp${shut?' shut':''}${g.k==='ai'?' mine':''}" id="g-${g.k}"><h3 class="qpill">${g.n}</h3><button type="button" class="qcol" data-act="gcol" data-id="${g.k}" aria-expanded="${!shut}" aria-label="${shut?'افتحوا':'سكّروا'} قسم ${esc(g.n)}">${shut?'+':'−'}</button>${g.s?`<p class="qgs">${g.s}</p>`:''}${shut?`<button type="button" class="qmore" data-act="gcol" data-id="${g.k}">${L.length} فئة، افتحوا القسم</button>`:''}<div class="cats"${shut?' hidden':''}>${L.map(c=>catCard(c,sn,p,t)).join('')}</div>${g.k==='ai'?ownBox():''}</section>`;}).join('');
 return `${awning(false)}<main class="wrap pick qsite">${qnav('pick')}<div class="ph qph"><h2>اختاروا الفئات</h2><p class="sub">3 فئات لفريقكم و3 للفريق الثاني، يعني ${S.short?18:36} سؤال مختلف. اختاروها بعناية عشان تكون فرصتكم أكبر للفوز.</p></div>
 <div class="qtools"><div class="chips qchips" role="group" aria-label="روحوا لقسم"><button type="button" class="chip on" data-act="evtop">الكل</button>${gs.map(g=>`<button type="button" class="chip" data-act="jump" data-id="${g.k}">${g.n}</button>`).join('')}</div>
 <div class="qtrow"><button type="button" class="btn go qrnd" data-act="rnd"${n>=6?' disabled':''}>${icon('dice')}اختاروا فئات عشوائية</button><label class="qfind">${icon('zoom')}<input class="find" id="find" type="search" placeholder="البحث باسم الفئة" value="${esc(S.find)}" autocomplete="off" aria-label="البحث باسم الفئة"></label></div></div>
 ${groups}<p class="none" id="none" hidden></p>
 <div class="makes">${aiBox()}</div>
 <div class="dock pdock">${tray}<div class="drow">${status}<div class="row"><button type="button" class="btn ghost" data-act="back">رجوع</button>${n?'<button type="button" class="btn ghost" data-act="clr">مسح الاختيار</button>':''}${n<6?`<button type="button" class="btn ghost" data-act="rnd">${icon('dice')}${n<3?'عشوائي':'عشوائي للباقي'}</button>`:''}<button type="button" class="btn go" data-act="start"${n===6?'':' disabled'}>ابدأ اللعب</button></div></div></div></main>`;}
function applyFind(){
 const raw=(S.find||'').trim(),nq=norm(raw);let any=0;
 app.querySelectorAll('.grp').forEach(g=>{let c=0;g.querySelectorAll('.cat').forEach(b=>{const ok=!nq||norm(b.dataset.name).includes(nq);b.hidden=!ok;if(ok)c++;});const cs=g.querySelector('.cats'),mb=g.querySelector('.qmore');if(cs)cs.hidden=nq?false:g.classList.contains('shut');if(mb)mb.hidden=!!nq;g.hidden=!c&&!g.classList.contains('mine');any+=c;});
 const none=document.getElementById('none');if(!none)return;none.hidden=!!any;
 if(!any)none.innerHTML='ما فيه فئة بهالاسم.'+(CAP.sample&&raw&&!aiBusy?`<button type="button" class="btn go sm" data-act="aifrom">خلّوا Claude يسوّي فئة «${esc(raw.slice(0,60))}»</button>`:'');}
let VE=null,vFocus='';
const vSlot=()=>({t:'txt',v:'',fname:'',dur:0,a:0,b:0,mode:'clear',p:'',pmode:'clear',q:'',ans:'',note:'',saved:true});
const PQ='وش هذا اللي في الصورة؟',OWNT=[['txt','نص'],['pic','صورة'],['vid','فيديو']];
const slotOk=x=>!!x.ans.trim()&&(x.t==='txt'?!!x.q.trim():x.t==='pic'?!!x.p:!!x.v);
const vReady=e=>e.slots.filter(slotOk).length;
function vDiscard(){const e=VE;VE=null;if(!e)return;const used=usedKeys();e.added.forEach(k=>{if(!used.has(k))idbDel(k);});}
function vedit(){
 const e=VE,ready=vReady(e);
 const head=(x,i)=>`<div class="vtop"><span class="vpts">${PTS[i]}</span><b>السؤال ${i+1}</b>${x&&x.fname?`<small class="fn" dir="auto">${esc(x.fname)}</small>`:''}</div>`;
 const tseg=(x,i)=>`<div class="fld vtype" role="radiogroup" aria-label="نوع السؤال ${i+1}">نوع السؤال<div class="seg">${OWNT.map(([v,n])=>`<label><input type="radio" name="vt${i}" value="${v}"${x.t===v?' checked':''}><span>${n}</span></label>`).join('')}</div></div>`;
 const qa=(x,i,ph)=>`<label class="fld">السؤال<input data-vq="${i}" maxlength="200" value="${esc(x.q)}" placeholder="${esc(ph)}" autocomplete="off"></label><label class="fld">الجواب<input data-va="${i}" maxlength="60" value="${esc(x.ans)}" autocomplete="off"></label>`;
 const slot=(x,i)=>{
  const st=`style="--cc:${BC[i]};--tc:${BC[i]}"`;
  if(e.busy[i])return `<section class="vslot" ${st} aria-busy="true">${head(null,i)}<p class="vbusy" role="status">نحفظ ${x.t==='pic'?'الصورة':'الفيديو'} في الجهاز…</p></section>`;
  if(x.t==='txt')return `<section class="vslot vtxt" ${st}>${head(null,i)}${tseg(x,i)}${qa(x,i,'اكتبوا السؤال')}</section>`;
  if(x.t==='pic'){
   if(!x.p)return `<section class="vslot" ${st} data-drop="${i}">${head(null,i)}${tseg(x,i)}<label class="vdrop"><input class="vh" type="file" accept="image/*" data-pfile="${i}" aria-label="اختاروا صورة للسؤال ${i+1}">${icon('eye')}<b>اختاروا صورة</b><small>أو اسحبوها هنا</small></label>${qa(x,i,PQ)}</section>`;
   return `<section class="vslot has" ${st} data-drop="${i}">${head(null,i)}${tseg(x,i)}<div class="vprev pprev"><img data-pk="${x.p}" alt="صورة السؤال ${i+1}"></div>${x.saved?'':'<p class="ferr">ما قدرنا نحفظها في الجهاز، فبتشتغل لين تسكّرون الصفحة بس.</p>'}
   <div class="row"><label class="btn ghost sm vchg"><input class="vh" type="file" accept="image/*" data-pfile="${i}">غيّروا الصورة</label></div>
   <div class="fld" role="radiogroup" aria-label="كيف تطلع الصورة ${i+1}">كيف تطلع الصورة<div class="seg">${PMODES.map(([v,n])=>`<label><input type="radio" name="pm${i}" value="${v}"${x.pmode===v?' checked':''}><span>${n}</span></label>`).join('')}</div></div>${qa(x,i,PQ)}</section>`;}
  if(!x.v)return `<section class="vslot" ${st} data-drop="${i}">${head(null,i)}${tseg(x,i)}<label class="vdrop"><input class="vh" type="file" accept="video/*" multiple data-vfile="${i}" aria-label="اختاروا فيديو للسؤال ${i+1}">${icon('film')}<b>اختاروا فيديو</b><small>أو اسحبوه هنا</small></label>${qa(x,i,VQ)}</section>`;
  return `<section class="vslot has" ${st} data-drop="${i}">${head(x,i)}${tseg(x,i)}
  <div class="vprev"><video data-vk="${x.v}" data-t="${+x.a||0}" muted playsinline preload="metadata"></video><span class="vtime" dir="ltr">${fmtT(x.a)} – ${fmtT(x.b)}</span></div>${x.saved?'':'<p class="ferr">ما قدرنا نحفظه في الجهاز، فبيشتغل لين تسكّرون الصفحة بس.</p>'}
  <div class="row"><button type="button" class="btn ghost sm" data-act="vcut" data-i="${i}">${icon('cut')}حدّدوا المقطع</button><label class="btn ghost sm vchg"><input class="vh" type="file" accept="video/*" data-vfile="${i}">غيّروا الفيديو</label></div>
  ${qa(x,i,VQ)}
  <div class="fld" role="radiogroup" aria-label="كيف يطلع المقطع ${i+1}">كيف يطلع المقطع<div class="seg">${VMODES.map(([v,n])=>`<label><input type="radio" name="vm${i}" value="${v}"${x.mode===v?' checked':''}><span>${n}</span></label>`).join('')}</div></div></section>`;};
 const x=e.sel>=0?e.slots[e.sel]:null;
 const cut=x&&x.v?`<div class="ov" style="--cc:${BC[e.sel]}" role="dialog" aria-modal="true" aria-labelledby="vch"><div class="card vcut"><div class="band"><span class="qcat" id="vch"><span class="ic">${icon('cut')}</span>حدّدوا المقطع ${e.sel+1}</span><span class="pts">${PTS[e.sel]}</span></div><div class="qbody">
  <video id="vcutp" data-vk="${x.v}" data-t="${+x.a||0}" controls playsinline preload="auto"></video>
  <div class="nudge" dir="ltr" role="group" aria-label="حرّكوا الفيديو شوي">${[-5,-1,1,5].map(v=>`<button type="button" class="btn ghost sm" data-act="vnudge" data-v="${v}" aria-label="${v<0?'رجوع':'قدّام'} ${Math.abs(v)===1?'ثانية':'5 ثواني'}">${v<0?'−':'+'}${Math.abs(v)} ث</button>`).join('')}</div>
  <div class="times"><div><span>يبدأ من</span><b id="vta" dir="ltr">${fmtT(x.a)}</b><button type="button" class="btn team" style="--tc:var(--t1)" data-act="vsetA">البداية من هنا</button></div><div><span>يخلص عند</span><b id="vtb" dir="ltr">${fmtT(x.b)}</b><button type="button" class="btn team" style="--tc:var(--t0)" data-act="vsetB">النهاية هنا</button></div></div>
  <p class="note">شغّلوا الفيديو ووقّفوه عند اللحظة اللي تبونها، واضغطوا الزر. أطول مقطع ${VSEG} ثانية.</p><p class="ferr" id="vcerr" role="alert"></p>
  <div class="acts"><button type="button" class="btn ghost" data-act="vtry">${icon('play')}جرّبوا المقطع</button><button type="button" class="btn go" data-act="vcutok">تمام</button></div></div></div></div>`:'';
 const del=e.confirmDel?`<div class="ov sheet" style="--cc:var(--red)"><div class="card" role="alertdialog" aria-modal="true" aria-labelledby="vdh"><div class="qbody"><h3 id="vdh">نحذف الفئة؟</h3><p style="margin:0">بتنحذف «${esc(e.n||'الفئة')}» ومقاطعها من هذا الجهاز.</p><div class="acts"><button type="button" class="btn dark" data-act="vdelok">إيه، احذفوها</button><button type="button" class="btn ghost" data-act="vdelno">لا، رجوع</button></div></div></div></div>`:'';
 return `${awning(false)}<main class="wrap vedit"><div class="ph"><h2>${e.id?'عدّلوا فئتكم':'سوّوا فئتكم'}</h2><p class="sub">6 أسئلة: سؤالين سهلة (200)، وسؤالين وسط (400)، وسؤالين صعبة (600). كل سؤال تختارون نوعه: نص، أو صورة، أو مقطع فيديو تحدّدون من وين يبدأ ووين يخلص. الصور والمقاطع تبقى في هذا الجهاز وما تنرفع لأي مكان.</p></div>
 <label class="fld vname">اسم الفئة<input id="vname" maxlength="24" value="${esc(e.n)}" placeholder="مثلًا: شلّة الجامعة" autocomplete="off"></label>
 <div class="vslots">${e.slots.map(slot).join('')}</div>${e.err?`<p class="ferr vferr" role="alert">${esc(e.err)}</p>`:''}
 <div class="dock"><span class="who" id="vready">${ready} من 6 جاهزة</span><div class="row"><button type="button" class="btn ghost" data-act="vcancel">إلغاء</button>${e.id?'<button type="button" class="btn ghost" data-act="vdel">حذف الفئة</button>':''}<button type="button" class="btn go" data-act="vsave">احفظوا الفئة</button></div></div></main>${cut}${del}`;}
// صور الأسئلة في IndexedDB (نفس مخزن المقاطع)
function picHydrate(){document.querySelectorAll('img[data-pk]:not([src])').forEach(el=>{const k=el.dataset.pk,set=u=>{if(!el.isConnected||el.getAttribute('src'))return;if(u)el.src=u;else{el.replaceWith(Object.assign(document.createElement('p'),{className:'pmiss',textContent:'الصورة محفوظة في الجهاز اللي انسوّت فيه الفئة بس.'}));}};const c=vCached(k);if(c)set(c);else vidURL(k).then(set);});}
function hydrateVids(){
 app.querySelectorAll('video[data-vk]').forEach(el=>{const k=el.dataset.vk,t=+el.dataset.t||0;
  const set=u=>{if(!u||!el.isConnected||el.getAttribute('src'))return;el.src=u;const seek=()=>{try{el.currentTime=t+.05;}catch(e){}};if(el.readyState>=1)seek();else el.addEventListener('loadedmetadata',seek,{once:true});};
  const c=vCached(k);if(c)set(c);else vidURL(k).then(set);});}
// -1 يعني المتصفح ما يقدر يشغّل الملف، و0 يعني الطول ما انعرف
function probeDur(url){return new Promise(res=>{const v=document.createElement('video');v.preload='metadata';v.muted=true;let done=false;const fin=d=>{if(done)return;done=true;v.removeAttribute('src');try{v.load();}catch(e){}res(d);};v.onloadedmetadata=()=>fin(isFinite(v.duration)&&v.duration>0?v.duration:0);v.onerror=()=>fin(-1);setTimeout(()=>fin(0),9000);v.src=url;});}
async function vSetFile(i,file){
 const e=VE;if(!e||!file||!(i>=0&&i<6)||e.busy[i])return;
 if(!/^video\//.test(file.type||'')&&!/\.(mp4|m4v|webm|mov|mkv|ogv|3gp)$/i.test(file.name||'')){e.err='الملف لازم يكون فيديو.';render();return;}
 const k=vKey();e.busy[i]=true;e.err='';render();
 const url=URL.createObjectURL(file);vURL[k]=url;
 const dur=await probeDur(url);
 if(VE!==e){idbDel(k);return;}
 if(dur<0){delete e.busy[i];idbDel(k);e.err='المتصفح ما يقدر يشغّل هذا الفيديو. جرّبوا ملف MP4.';render();return;}
 const ok=await idbPut(k,file);
 if(VE!==e){idbDel(k);return;}
 const x=e.slots[i];if(x.v)e.trash.push(x.v);e.added.push(k);
 Object.assign(x,{v:k,fname:String(file.name||'').slice(0,60),dur:dur,a:0,b:+Math.min(dur||20,20).toFixed(2),saved:ok});
 delete e.busy[i];if(e.sel<0&&!e.confirmDel)e.sel=i;render();}
// أول ملف لهذه الخانة، والباقي للخانات الفاضية اللي بعدها
function vFiles(i,fs){const e=VE;if(!e||!fs.length)return;e.slots[i].t='vid';vSetFile(i,fs[0]);let j=0;fs.slice(1).forEach(f=>{while(j<6&&(j===i||e.slots[j].v||e.slots[j].p||e.busy[j]||e.slots[j].t==='txt'&&e.slots[j].q.trim()))j++;if(j<6){e.slots[j].t='vid';vSetFile(j,f);j++;}});}
// v61: صورة السؤال تتصغّر (أطول ضلع 1280) وتنحفظ JPEG في IndexedDB
async function vSetPic(i,file){const e=VE;if(!e||!file||!(i>=0&&i<6)||e.busy[i])return;
 if(!/^image\//.test(file.type||'')&&!/\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i.test(file.name||'')){e.err='الملف لازم يكون صورة.';render();return;}
 e.busy[i]=true;e.err='';e.slots[i].t='pic';render();
 let blob=null;try{blob=await picShrink(file);}catch(er){blob=null;}
 if(VE!==e)return;if(!blob){delete e.busy[i];e.err='المتصفح ما قدر يفتح هذي الصورة. جرّبوا JPG أو PNG.';render();return;}
 const k=vKey();vURL[k]=URL.createObjectURL(blob);const ok=await idbPut(k,blob);if(VE!==e){idbDel(k);return;}
 const x=e.slots[i];if(x.p)e.trash.push(x.p);e.added.push(k);x.p=k;x.saved=ok;delete e.busy[i];render();}
function picShrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const M=1280,r=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*r)),h=Math.max(1,Math.round(im.naturalHeight*r)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',.86);}catch(er){URL.revokeObjectURL(u);rej(er);}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});}
function vTimes(msg){const e=VE;if(!e||e.sel<0)return;const x=e.slots[e.sel],A=document.getElementById('vta'),B=document.getElementById('vtb'),er=document.getElementById('vcerr');if(A)A.textContent=fmtT(x.a);if(B)B.textContent=fmtT(x.b);if(er)er.textContent=msg||'';}
function rmChip(){return rmPeers?`${icon('phone')}جوال المقدّم متصل`:`${icon('phone')}جوال المقدّم: <b>${S.code||'····'}</b>`;}
function paintRm(){
 const el=document.getElementById('rmchip');if(el){el.innerHTML=rmChip();el.classList.toggle('on',!!rmPeers);}
 if(S&&S.menu==='remote')render();}
function board(){
 const t=S.teams,done=Object.keys(S.played).length;
 const tm=i=>`<div class="tm${i?' b':''}${S.turn===i?' on':''}" data-t="${i}" style="grid-area:${i?'b':'a'};${tcs(i)}"><span class="badge">${esc(ini(t[i].name))}</span><div class="tmi"><div class="nm">${esc(t[i].name)}</div>${curPl(i)?`<div class="pl">${S.turn===i?'يجاوب':'التالي'}: ${esc(curPl(i))}</div>`:''}<div class="lf">${lifeOf(i).map(l=>`<i class="${t[i].used[l.k]?'x':''}" title="${l.b}">${icon(l.k)}</i>`).join('')}</div></div><div class="sc${scLg(t[i].score)}">${fmtSc(t[i].score)}</div>${S.stk.t===i&&S.stk.n>=2?`<span class="fire${S.stk.n>=3?' hot':''}" title="${nQ(S.stk.n)} ورا بعض">${icon('flame')}<b class="ltr">${S.stk.n}</b></span>`:''}</div>`;
 const crates=S.picks.map((id,k)=>{const c=byId[id];return crateHTML(c,BC[k%BC.length],c.q.map((q,i)=>{const w=S.played[id+':'+i];if(w===undefined)return `<button type="button" class="tile" style="--i:${i}" data-act="open" data-id="${id}" data-i="${i}" aria-label="${c.n}، ${q[0]} نقطة">${q[0]}</button>`;const sp=S.sp[id+':'+i],spl=sp?`<em class="spl">${sp==='gold'?'ذهبية':'سرقة'}</em>`:'';return w<0?`<span class="tile lost" style="--i:${i}">${q[0]}${spl}</span>`:`<span class="tile won" style="--i:${i};${tcs(w)}"><i class="tst" aria-hidden="true">${esc(ini(t[w].name))}</i><small>${esc(t[w].name)}</small>${spl}</span>`;}).join(''),false,k);}).join('');
 const full=!S.cur&&done>=TOT(),fullCta=full?`<div class="fullcta"><button type="button" class="btn go" data-act="boardon">${isFeud()?'يلا على المال السريع':S.final?'يلا على رهان الختام':'شوفوا النتيجة'}</button></div>`:'';
 return `${awning(false)}<div class="game"><header class="bar">${tm(0)}<div class="mid"><span class="mlogo qwm" aria-label="QAtch"><span>QA</span>tch</span><span class="turn" style="${tcs(S.turn)}">الدور على: ${esc(t[S.turn].name)}</span><div class="row" style="justify-content:center"><button type="button" class="btn ghost sm" data-act="menu">القائمة</button>${isFeud()&&feudTap()?hostBtn('F'):''}${FSOK?`<button type="button" class="btn ghost sm icon-btn" data-act="fs" aria-label="ملء الشاشة">${icon('fs')}</button>`:''}</div><span class="prog">${done} من ${TOT()}</span><button type="button" class="rmchip${rmPeers?' on':''}" id="rmchip" data-act="rminfo"${cap('room')}>${rmChip()}</button></div>${tm(1)}</header><main class="board${isFeud()?' fdboard':''}${dealMode===1?' pre':dealMode===2?' deal':''}">${isFeud()?feudRounds():crates}</main>${fullCta}</div>`;}
function qcard(){
 const cu=S.cur,c=byId[cu.c],q=c.q[cu.i],t=S.teams,o=1-S.turn,col=colOf(cu.c),bz=S.mode==='buzz',g=cu.sp==='gold'?2:1;
 const at=bz?(cu.buzz>=0?cu.buzz:cu.lock[0]?1:cu.lock[1]?0:S.turn):fdOn(cu)&&cu.phase==='face'?(cu.fq>=0?cu.fq:cu.fw===0||cu.fw===1?cu.fw:S.turn):(cu.phase==='main'?S.turn:1-S.turn);
 const total=fdOn(cu)?fdTotal(cu):cu.phase==='main'?S.secs+(cu.extra?30:0):STEAL;
 const pl=!bz&&cu.phase==='main'&&cu.pl?' ('+esc(cu.pl)+')':'';
 const lab=fdOn(cu)?(cu.phase==='face'?'المواجهة':cu.phase==='steal'?'فرصة السرقة':'الجولة مع'):cu.phase==='face'?'المواجهة':bz?(cu.buzz>=0?'الجرس':cu.phase==='main'?'اختيار':'فرصة الرد'):(cu.phase==='main'?'الدور على':cu.trap?'الفخ على':'فرصة الرد');
 const ptsFor=i=>(isFeud()?fdBank(cu):q[0]*g)*(i===S.turn&&cu.dbl?2:1);
 const band=`<div class="band"><span class="qcat"><span class="ic">${icon(c.ic)}</span>${c.n}<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span>${isFeud()?`<span class="pts" dir="ltr">×${fdMult(q)}</span><span class="lvl">الجولة ${cu.i+1} من ${PERC()}</span>${feudTap()?hostBtn('F'):''}`:`<span class="pts">${q[0]*g}</span><span class="lvl l${TIER(q[0])}">${LVL[TIER(q[0])]}</span>`}<span class="who2" style="${tcs(at)}">${lab}: ${esc(t[at].name)}${pl}</span>${cu.dbl?'<span class="who2" style="--tc:var(--ink);color:var(--paper)">دبل النقاط</span>':''}${cu.two?'<span class="who2" style="--tc:var(--ink);color:var(--paper)">جوابين</span>':''}${cu.sp&&!cu.intro?`<span class="who2 spc ${cu.sp}">${SPN[cu.sp].n}</span>`:''}${cu.rev||cu.intro||(cu.phase==='face'&&!(fdOn(cu)&&cu.fq>=0))?'':ring(total)}${cu.rev?repBtn('q'):''}</div>`;
 const hint=cu.hint?`<p class="hint">تلميح: ${hintOf(cu.gen?[q[0],q[1],esc(cu.gen.a)]:q)}</p>`:'';
 let body;
 if(fdOn(cu)){body=cu.rev?feudEnd(cu):cu.phase==='face'?(AJ&&AJ.key===cu.c+':'+cu.i?`<div class="aj"><span class="spin"></span>نشوف «${esc(AJ.said)}»…</div>`:faceBox(cu,q)):feudBox(cu);}
 else if(cu.intro){
  body=`<div class="spx ${cu.sp}"><div class="burst" aria-hidden="true"></div><p class="spk">مفاجأة!</p><h3>${SPN[cu.sp].n}</h3><p>${SPN[cu.sp].d(q[0])}</p><div class="acts"><button type="button" id="rv" class="btn dark go" data-act="spgo">اعرضوا السؤال</button><button type="button" class="btn ghost" data-act="cancel">رجوع للوحة</button></div></div>`;
 }else if(cu.rev){
  const won=cu.win===0||cu.win===1?cu.win:-1;
  body=`${qk(q)==='feud'?'':`<div class="ans${flipIn?' flip':''}"><b>${esc(ansText(cu,q))}</b>${q[3]?`<p>${q[3]}</p>`:''}${c.f?`<p class="src">معلومة محدّثة ${c.f}</p>`:''}${c.ai?'<p class="src">سؤال كتبه Claude على طلبكم. إذا شكّيتوا في الجواب، تأكدوا منه.</p>':''}</div>`}
  ${cu.fb?`<p class="afb">${cu.fb}</p>`:''}<div class="acts"><span class="lab">${won>=0?`صح! النقاط من نصيب ${esc(t[won].name)}`:autoOn()&&!cu.said?'ولا أحد جاب الجواب':'مين جاوب صح؟'}</span>${[0,1].map(i=>`<button type="button" class="btn team award${won===i?' win':''}" style="${tcs(i)}" data-act="award" data-t="${i}"><span class="badge">${esc(ini(t[i].name))}</span>${esc(t[i].name)} <span class="ltr">+${ptsFor(i)}</span></button>`).join('')}${won>=0?'':'<button type="button" class="btn ghost" data-act="award" data-t="-1">ولا أحد</button>'}</div>`;
 }else{
  const life=cu.phase==='main'&&cu.buzz<0?`<div class="life" aria-label="وسائل المساعدة">${lifeOf(S.turn).map(l=>{const on=cu[l.k==='time'?'extra':l.k];return `<button type="button" class="lb${on?' on':''}" data-act="life" data-k="${l.k}"${t[S.turn].used[l.k]||lifeNo(cu,l.k)?' disabled':''} title="${LD[l.k]}">${icon(l.k)}${l.b}</button>`;}).join('')}</div>`:'';
  const tail=`${cu.up?'':`<button type="button" class="btn ghost" data-act="pause">${cu.paused?'كمّل الوقت':'وقّف الوقت'}</button>`}<button type="button" class="btn ghost" data-act="readq"${cap('tts')}>${icon('vol')}اقرأ السؤال</button><button type="button" class="btn ghost" data-act="cancel">رجوع للوحة</button>`;
  if(bz&&cu.buzz>=0){
   body=`${hint}<div class="bz" style="${tcs(cu.buzz)}"><span class="bzi">${icon('bell')}</span><b>${esc(t[cu.buzz].name)}</b><span>ضغطوا الجرس. جاوبوا!</span></div><div class="acts"><button type="button" id="rv" class="btn dark go" data-act="bok">صح</button><button type="button" class="btn ghost big" data-act="bno">غلط</button></div>`;
  }else if(bz){
   body=`${hint}${life}${cu.up?'<p class="timeup">خلص الوقت!</p>':''}<div class="pads">${[0,1].map(i=>`<button type="button" class="pad" style="${tcs(i)}" data-act="buzz" data-t="${i}"${cu.lock[i]||cu.up?' disabled':''}>${icon('bell')}<b>${esc(t[i].name)}</b><span>${cu.lock[i]?'جاوبوا غلط':'زر '+BLAB[i]}</span></button>`).join('')}</div><div class="acts"><button type="button" id="rv" class="btn dark go" data-act="reveal">أظهر الجواب</button>${tail}</div>`;
  }else{
   body=cu.phase==='face'?(AJ&&AJ.key===cu.c+':'+cu.i?`<div class="aj"><span class="spin"></span>نشوف «${esc(AJ.said)}»…</div>`:faceBox(cu,q))+`<div class="acts"><button type="button" class="btn ghost" data-act="cancel">رجوع للوحة</button></div>`:autoOn()?`${hint}${life}${cu.up?'<p class="timeup">خلص الوقت!</p>':''}${autoBox(cu,q)}<div class="acts">${tail}<button type="button" class="btn ghost" data-act="reveal">${qk(q)==='near'?'اكشفوا الجواب':'استسلمنا: اكشفوا الجواب'}</button></div>`
   :`${hint}${life}${cu.up?'<p class="timeup">خلص الوقت!</p>':''}<div class="acts"><button type="button" id="rv" class="btn dark go" data-act="reveal">أظهر الجواب</button>${cu.phase==='main'&&STEAL_ON&&!(cu.m&&cu.m.k==='near')?`<button type="button" class="btn team" style="${tcs(o)}" data-act="steal">فرصة الرد: ${esc(t[o].name)}</button>`:''}${tail}</div>`;
  }
 }
 return `<div class="ov" style="--cc:${col}" role="dialog" aria-modal="true" aria-label="سؤال ${q[0]*g} نقطة"><div class="card${popIn?' in':''}">${band}<div class="qbody">${cu.intro?'':`<p class="q">${qText(cu,q)}</p>${q[5]&&q[5].img&&imgOk(q[5].img)?`<img class="qimg" src="${esc(q[5].img)}" alt="">`:''}${q[5]&&q[5].vu&&vidOk(q[5].vu)?`<video class="qvid" src="${esc(q[5].vu)}" controls playsinline preload="metadata"></video>`:''}${stageHTML(cu,q)}`}${body}</div></div></div>`;}
function tbcard(){
 const tb=S.tb,c=byId[tb.c],q=c.q[tb.i],t=S.teams;
 const body=tb.rev?`<div class="ans${flipIn?' flip':''}"><b>${q[2]}</b>${q[3]?`<p>${q[3]}</p>`:''}</div><div class="acts"><span class="lab">مين جاوب صح أول؟</span>${[0,1].map(i=>`<button type="button" class="btn team award" style="${tcs(i)}" data-act="tbaward" data-t="${i}"><span class="badge">${esc(ini(t[i].name))}</span>${esc(t[i].name)} <span class="ltr">+${q[0]}</span></button>`).join('')}<button type="button" class="btn ghost" data-act="tbaward" data-t="-1">ولا أحد</button></div>`
 :`<div class="acts"><button type="button" id="tbrv" class="btn dark go" data-act="tbrev">أظهر الجواب</button><button type="button" class="btn ghost" data-act="tbclose">رجوع</button></div>`;
 return `<div class="ov" style="--cc:${c.cc}" role="dialog" aria-modal="true" aria-label="سؤال الحسم"><div class="card${popIn?' in':''}"><div class="band"><span class="qcat"><span class="ic">${icon(c.ic)}</span>سؤال الحسم: ${c.n}<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span><span class="pts">${q[0]}</span><span class="who2" style="--tc:var(--paper)">أول فريق يجاوب صح يفوز</span></div><div class="qbody"><p class="q">${q[1]}</p>${body}</div></div></div>`;}
function menu(){
 if(S.menu==='confirm')return `<div class="ov sheet" style="--cc:var(--mango)"><div class="card"><div class="qbody"><h3>لعبة جديدة؟</h3><p style="margin:0">بتنمسح النقاط واللوحة الحالية.</p><div class="acts"><button type="button" class="btn dark" data-act="reset">إيه، لعبة جديدة</button><button type="button" class="btn ghost" data-act="menu">لا، رجوع</button></div></div></div></div>`;
 if(S.menu==='endconfirm')return `<div class="ov sheet" style="--cc:var(--mango)"><div class="card"><div class="qbody"><h3>تنهون اللعبة الحين؟</h3><p style="margin:0">بتروحون لشاشة النتيجة بالنقاط اللي معكم، وما تقدرون ترجعون للوحة.</p><div class="acts"><button type="button" class="btn dark" data-act="finish">إيه، أنهوها</button><button type="button" class="btn ghost" data-act="menu">لا، نكمّل</button></div></div></div></div>`;
 if(S.menu==='remote')return `<div class="ov sheet" id="rmsheet" style="--cc:var(--mango)"><div class="card"><div class="qbody"><div class="row"><h3>جوال المقدّم</h3><button type="button" class="btn ghost" data-act="close">إغلاق</button></div>
 <ol class="steps"><li>افتحوا رابط اللعبة نفسه في جوال المقدّم، بنفس الحساب.</li><li>اضغطوا «هذا جوال المقدّم» في الصفحة الأولى.</li><li>اكتبوا هذا الرمز:</li></ol><p class="bigcode">${S.code||'····'}</p>
 <p class="note">${rmPeers?'الجوال متصل الحين.':'ما فيه جوال متصل للحين.'} الجوال يشوف الجواب قبل الكل، ويفتح الأسئلة ويوزّع النقاط، والشاشة تمشي معه.</p></div></div></div>`;
 return `<div class="ov sheet" style="--cc:var(--mango)"><div class="card"><div class="qbody"><div class="row"><h3>القائمة</h3><button type="button" class="btn ghost" data-act="close">إغلاق</button></div>
 <h4 class="msec">النقاط</h4>
 ${S.teams.map((x,i)=>`<div class="row"><b>${esc(x.name)}: <span class="ltr">${fmtSc(x.score)}</span></b><span class="adj"><button type="button" class="btn ghost" dir="ltr" data-act="adj" data-t="${i}" data-v="-100">-100</button><button type="button" class="btn ghost" dir="ltr" data-act="adj" data-t="${i}" data-v="100">+100</button></span></div>`).join('')}
 <h4 class="msec">الصوت والشاشة</h4>
 <div class="vrow"${cap('tts')}><b>المقدّم الصوتي</b><button type="button" class="tgl${S.voice?' on':''}" data-act="voice" role="switch" aria-checked="${S.voice}" aria-label="المقدّم الصوتي"><span class="knob"></span></button></div>
 <div class="row mgrid"><button type="button" class="btn ghost" data-act="snd">${S.sound?'الصوت: شغّال':'الصوت: طافي'}</button>${FSOK?`<button type="button" class="btn ghost" data-act="fs">ملء الشاشة</button>`:''}<button type="button" class="btn ghost" data-act="rminfo"${cap('room')}>${icon('phone')}جوال المقدّم</button><button type="button" class="btn ghost" data-act="tour">الشرح</button></div>
 <h4 class="msec">اللعبة</h4>
 <div class="row mgrid">${S.final&&S.screen==='board'?'<button type="button" class="btn ghost" data-act="gofinal">روحوا لرهان الختام</button>':''}<button type="button" class="btn ghost" data-act="endq">إنهاء اللعبة الحين</button><button type="button" class="btn ghost" data-act="newq">لعبة جديدة</button></div>
 <p class="keys">للمقدّم من الكيبورد: مسافة تُظهر الجواب، و1 أو 2 للفريق اللي جاوب، و0 إذا ما أحد جاوب، وEsc للرجوع. وفي «وش قالوا الناس»: الأرقام من 1 إلى 8 تكشف الأجوبة، وزر X للجواب الغلط، وبعد ثلاث أخطاء تروح فرصة الرد للفريق الثاني.</p></div></div></div>`;}
function conf(){
 const cols=['#ffb020','#ff4d6d','#c6f04a','#5cc8ff','#fff4de','#e5484d'];let s='';
 for(let i=0;i<44;i++)s+=`<i style="left:${(i*37)%100}%;background:${cols[i%6]};animation-duration:${(2.4+(i%7)*.35).toFixed(2)}s;animation-delay:${((i%10)*.12).toFixed(2)}s"></i>`;
 return `<div class="conf" aria-hidden="true">${s}</div>`;}
const winner=()=>{const t=S.teams;return t[0].score===t[1].score?-1:t[0].score>t[1].score?0:1;};
function finalView(){
 const f=S.fin,c=byId[f.c],q=c.q[f.i],t=S.teams;
 const head=`<header class="fhead"><p class="tag">رهان الختام</p><h2>${c.n}</h2>${f.ph==='bet'?'<p class="sub">كل فريق يكتب رهانه والفريق الثاني ما يطالع. إذا جاوبتوا صح ينزاد الرهان على نقاطكم، وإذا غلطتوا ينخصم.</p>':''}</header>`;
 if(f.ph==='bet'){
  const cards=t.map((x,i)=>{const mx=maxBet(i);return `<section class="fcard" style="${tcs(i)}"><div class="fct"><span class="badge">${esc(ini(x.name))}</span><b>${esc(x.name)}</b><span class="fsc ltr">${fmtSc(x.score)}</span></div>${f.lock[i]?`<p class="locked">${icon('lock')}الرهان مقفول</p>`:`<label class="fld" style="${tcs(i)}">رهانكم، من 0 إلى ${mx}<input class="betin" data-bet="${i}" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(f.draft[i]||'')}"></label><button type="button" class="btn team" style="${tcs(i)}" data-act="flock" data-t="${i}">قفّلوا الرهان</button><p class="ferr" id="ferr${i}" role="alert"></p>`}</section>`;}).join('');
  return `${awning(false)}<main class="final">${head}<div class="fbets">${cards}</div><div class="acts">${f.lock[0]&&f.lock[1]?'<button type="button" class="btn go" id="fgo" data-act="fshow">اعرضوا السؤال</button>':''}<button type="button" class="btn ghost" data-act="finish">تخطّوا الرهان وأعلنوا الفايز</button></div></main>`;}
 const body=f.ph==='q'?`${f.up?'<p class="timeup">خلص الوقت!</p>':''}<div class="acts"><button type="button" id="rv" class="btn dark go" data-act="frev">أظهر الجواب</button></div>`
  :`<div class="ans${flipIn?' flip':''}"><b>${q[2]}</b>${q[3]?`<p>${q[3]}</p>`:''}</div><span class="lab">مين جاوب صح؟</span><div class="fmarks">${t.map((x,i)=>`<div class="fm" style="${tcs(i)}"><b>${esc(x.name)}</b><div class="row">${['1','0'].map(v=>{const sel=f.ok[i]===(v==='1');return `<button type="button" class="btn ${sel?'dark':'ghost'}" data-act="fmark" data-t="${i}" data-v="${v}" aria-pressed="${sel}">${v==='1'?'صح':'غلط'}</button>`;}).join('')}</div></div>`).join('')}</div><div class="acts"><button type="button" class="btn go" data-act="fdone"${f.ok[0]==null||f.ok[1]==null?' disabled':''}>احسبوا النتيجة</button></div>`;
 return `${awning(false)}<main class="final">${head}<div class="card fq${popIn?' in':''}" style="--cc:var(--mango)"><div class="band"><span class="qcat"><span class="ic">${icon(c.ic)}</span>رهان الختام<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></span>${f.ph==='q'?ringHTML(f.rem,FS,''):''}</div><div class="qbody"><p class="q">${q[1]}</p>${body}</div></div></main>`;}
function end(){
 const t=S.teams,w=winner(),lf=Array.isArray(S.lastFin)?S.lastFin:null,m=mvp();
 let hl='';
 if(w>=0&&S.rec&&S.rec===S.gid){const r=hallGet().t['n:'+t[w].name.trim().slice(0,22)];if(r&&r.w>1)hl=`هذا فوزهم رقم ${r.w} في سجل الأبطال.`;else if(r)hl='أول فوز لهم في سجل الأبطال.';}
 return `${awning(false)}<main class="end${endIn?' in':''}" style="--tc:${w<0?'var(--mango)':TC[w]}">${w<0||!endIn?'':conf()}${TROPHY}<p class="tag">${w<0?'تعادل! يحسمها سؤال واحد':'الفايز'}</p><h2>${w<0?'تعادل':esc(t[w].name)}</h2>
 <div class="fin">${t.map((x,i)=>`<div style="${tcs(i)}">${esc(x.name)}<b class="ltr"${lf&&lf[i]&&endIn?` data-from="${+lf[i].before||0}" data-to="${+x.score||0}"`:''}>${fmtSc(x.score)}</b>${lf&&lf[i]?`<small>راهن بـ${+lf[i].bet||0} وجاوب ${lf[i].ok?'صح':'غلط'}</small>`:''}</div>`).join('')}</div>
 ${m&&t[m.t]?`<p class="mvp">${icon('crown')}<span>نجم اللعبة: <b>${esc(m.n)}</b> من ${esc(t[m.t].name)}، ${m.p} نقطة</span></p>`:''}${hl?`<p class="sub">${hl}</p>`:''}${S.bst.n>=3&&t[S.bst.t]?`<p class="mvp bst">${icon('flame')}<span>أطول سلسلة: <b>${esc(t[S.bst.t].name)}</b>، ${nQ(S.bst.n)} ورا بعض</span></p>`:''}
 ${w>=0&&!PREVIEW&&!freeAll()&&!paid()&&!freeLeft()?`<div class="endoffer"><p><b>هذي كانت لعبتكم المجانية.</b> عجبتكم؟ كمّلوا السهرة بباقة ألعاب، أو سهرة كاملة بدون حد.</p><button type="button" class="btn go" data-act="pwopen">شوفوا الباقات</button></div>`:''}
 <div class="acts">${w<0?'<button type="button" class="btn go" data-act="tb">سؤال الحسم</button>':''}<button type="button" class="btn ${w<0?'ghost':'go'}" data-act="again">لعبة ثانية بنفس الفرق</button><button type="button" class="btn ghost" data-act="home">الصفحة الأولى</button><button type="button" class="btn ghost" id="shimg" data-act="shimg">${icon('medal')}شاركوا صورة النتيجة</button><button type="button" class="btn ghost" data-act="invite" data-g="taza">${icon('chat')}تحدّوا ربعكم</button><button type="button" class="btn ghost" id="share" data-act="shres">${icon('copy')}انسخوا النتيجة</button></div></main>`;}
function rollFin(){
 app.querySelectorAll('.fin b[data-from]').forEach(el=>{const from=+el.dataset.from,to=+(el.dataset.to!=null?el.dataset.to:String(el.textContent).replace(/,/g,''));if(from===to||reduced())return;const t0=performance.now(),d=1300;
  const f=now=>{const k=Math.min(1,(now-t0)/d),e=1-Math.pow(1-k,3);el.textContent=fmtSc(from+(to-from)*e);if(k<1)requestAnimationFrame(f);};el.textContent=fmtSc(from);setTimeout(()=>requestAnimationFrame(f),500);});}
function shareText(){const t=S.teams,w=winner(),m=mvp(),ww=w<0?0:w;return inviteText(isFeud()?'feud':'taza',t[ww].name,t[ww].score,`نتيجة QAtch: ${t[0].name} ${t[0].score}، و${t[1].name} ${t[1].score}. ${w<0?'تعادل!':'الفايز '+t[w].name+' 🏆'}${m?' ونجم اللعبة '+m.n+'.':''}`);}
// v66b: المشاركة كدعوة: رابط فيه اسم الفايز ونقاطه، واللي يفتحه يشوف «فلان تحدّوكم» فوق الألعاب
function siteURL(){try{if(WEB&&!STORE&&/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname))return location.origin+location.pathname.replace(/[^/]*$/,'');}catch(e){}return 'https://qatch1.app/';}
const b64u=x=>btoa(unescape(encodeURIComponent(x))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64u=x=>decodeURIComponent(escape(atob(String(x).replace(/-/g,'+').replace(/_/g,'/'))));
const GNAME={taza:'طازة',feud:'وش قالوا الناس؟',hrf:'حروف',top:'توب 10'};
function inviteURL(g,n,sc){const o={g:GNAME[g]?g:'taza',n:String(n||'').slice(0,22),s:Math.max(0,Math.min(999999,Math.round(+sc||0)))};return siteURL()+'?vs='+b64u(JSON.stringify(o));}
function inviteText(g,n,sc,line){return `${line}\nتقدرون تغلبونا؟ العبوا QAtch وتحدّونا:\n${inviteURL(g,n,sc)}`;}
let VS=null;try{const mm=/[?&]vs=([A-Za-z0-9_-]{4,300})/.exec(location.search);if(mm){const o=JSON.parse(ub64u(mm[1]));if(o&&typeof o.n==='string'&&o.n.trim()&&GNAME[o.g])VS={g:o.g,n:o.n.trim().slice(0,22),s:Math.max(0,Math.min(999999,Math.round(+o.s||0)))};try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(e){}}}catch(e){VS=null;}
function vsBand(){if(!VS)return '';return `<div class="vsband" role="note"><span class="vsic" aria-hidden="true">${icon('crown')}</span><div class="vst"><b>«${esc(VS.n)}» تحدّوكم!</b><span>${VS.g==='hrf'?'فازوا':'جابوا '+VS.s.toLocaleString('en')+' نقطة'} في ${GNAME[VS.g]}. تقدرون تغلبونهم؟</span></div><button type="button" class="btn go sm" data-act="pickgame" data-g="${VS.g}">العبوا ${GNAME[VS.g]}</button><button type="button" class="vsx" data-act="vsx" aria-label="سكّروا التحدي">✕</button></div>`;}
async function shareInvite(txt){try{const C=CAPN();if(NATIVE()&&C.Share&&C.Share.share){await C.Share.share({text:txt});return;}}catch(e){}
 try{if(navigator.share){await navigator.share({text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
 try{await navigator.clipboard.writeText(txt);repToast('انتسخت الدعوة. الصقوها في قروب الواتساب.');}catch(e){repToast('ما قدرنا ننسخ الدعوة.');}}
function stamp(big,small,color,isNum,hot){
 const el=document.createElement('div');el.className='stamp'+(hot?' hot':'');el.style.setProperty('--tc',color);el.setAttribute('aria-hidden','true');
 el.innerHTML=`${hot?`<i class="sfl">${icon('flame')}</i>`:''}<b${isNum?' class="ltr"':''}>${esc(big)}</b>${small?`<span>${esc(small)}</span>`:''}`;
 document.body.appendChild(el);setTimeout(()=>el.remove(),1300);announce(big+(small?'، '+small:''));}
// v60: قارئ الشاشة يسمع النتيجة (الختم نفسه aria-hidden)
function announce(t){let l=document.getElementById('srlive');if(!l){l=document.createElement('div');l.id='srlive';l.className='srlive';l.setAttribute('aria-live','polite');l.setAttribute('role','status');document.body.appendChild(l);}l.textContent='';setTimeout(()=>{l.textContent=String(t||'');},60);}
// v81: النقاط بفواصل (128,400) والأرقام الكبيرة أصغر شوي عشان ما تزحم اسم الفريق
function fmtSc(n){n=Math.round(+n||0);return (n<0?'-':'')+Math.abs(n).toLocaleString('en-US');}
function scLg(n){return Math.abs(+n||0)>=10000?' lg':'';}
function countUp(i,from,to){
 const el=app.querySelector(`.tm[data-t="${i}"] .sc`);if(!el||from===to)return;
 el.classList.toggle('lg',!!scLg(to));if(reduced()){el.textContent=fmtSc(to);return;}
 const t0=performance.now(),d=750;el.textContent=fmtSc(from);el.classList.remove('bump','up','down');void el.offsetWidth;el.classList.add('bump',to>from?'up':'down');
 const f=now=>{const k=Math.min(1,(now-t0)/d),e=1-Math.pow(1-k,3);el.textContent=fmtSc(from+(to-from)*e);if(k<1)requestAnimationFrame(f);};
 requestAnimationFrame(f);}
// البطاقة تطلع من مكان الخانة اللي انضغطت
function zoomFrom(r){
 const card=app.querySelector('.ov .card');if(!card||!r||!card.animate)return;
 const c=card.getBoundingClientRect();if(!c.width||!c.height)return;
 const sx=Math.max(.05,r.width/c.width),sy=Math.max(.05,r.height/c.height),dx=(r.left+r.width/2)-(c.left+c.width/2),dy=(r.top+r.height/2)-(c.top+c.height/2);
 card.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,opacity:.4},{transform:'none',opacity:1}],{duration:430,easing:'cubic-bezier(.2,.9,.25,1)'});}
const sig=e=>(e&&e.dataset&&e.dataset.act)?[e.dataset.act,e.dataset.id,e.dataset.i,e.dataset.t,e.dataset.k,e.dataset.a,e.dataset.l].join('|'):'';
function render(){
 if(MODE()==='host'){if(!HOSTREADY)return;document.body.classList.add('hostmode');app.innerHTML=hostView();return;}
 if(MODE()==='remote'){renderRemote();return;}
 if(MODE()==='admin'){renderAdmin();return;}
 if(WEB&&!STORE)setTimeout(backGuard,0);
 setTimeout(dlgFocus,0);
 if(S.screen==='pick')setTimeout(wikLoad,400);
 if(GATE.on&&S.screen==='home'&&!GSEL){app.innerHTML=gateView();return;}
 if(DLY.on){app.innerHTML=dailyView()+ovs();return;}
 if(MYG.on){app.innerHTML=mygView()+ovs();return;}
 const k=sig(document.activeElement);
 if(VE&&S.screen!=='vedit')vDiscard();if(S.screen==='vedit'&&!VE)S.screen='pick';
 const v={home:()=>GSEL?home():launcher(),fm:()=>S.fm?fmView():end(),pick:pick,hrf:()=>hrfView(),top:()=>topView(),board:board,end:end,final:S.fin?finalView:end,vedit:vedit}[S.screen]||home;
 const ov=document.getElementById('vplay'),kv=ov&&S.cur&&S.screen==='board'&&ov.dataset.q===S.cur.c+':'+S.cur.i&&ov.getAttribute('src')?ov:null;
 app.innerHTML=(S.screen==='home'&&GSEL?(S.ev?evBanner():'')+spBanner('start'):'')+(S.screen==='end'?spBanner('end'):'')+v()+qReportView()+qrepToast()+ownView()+(ACC.open?accView():'')+(IAP.open?pkView():'')+(SHR.open?shrView():'')+(PW.open?pwView():'')+(GF.open?giftView():'')+(CRED.open?credView():'')+(MAILS.open?mailView():'')+(S.cur&&S.screen==='board'?qcard():'')+(S.tb&&S.screen==='end'?tbcard():'')+(S.menu?menu():'')+(TOUR>=0&&S.screen==='home'&&GSEL&&!S.menu?tourView():'');
 if(kv){const nv=document.getElementById('vplay');if(nv&&nv.dataset.q===kv.dataset.q)nv.replaceWith(kv);}
 popIn=false;flipIn=false;endIn=false;
 if(autoOn()&&S.cur&&!S.cur.rev&&S.screen==='board'){const ai=document.getElementById('aain');if(ai&&matchMedia('(hover:hover)').matches)setTimeout(()=>{if(document.activeElement!==ai){ai.focus({preventScroll:true});const n=ai.value.length;try{ai.setSelectionRange(n,n);}catch(e){}}},40);}
 if(S.screen==='pick')applyFind();
 if(S.screen==='vedit')hydrateVids();
 setTimeout(picHydrate,0);
 if(S.cur&&S.cur.m&&S.cur.m.k==='vid'&&S.screen==='board')vidPoster(S.cur);
 let f=null;
 if(S.menu)f=app.querySelector('.sheet [data-act]');
 else if(S.cur&&!S.cur.rev&&S.screen==='board')f=document.getElementById('rv');
 else if(S.tb&&!S.tb.rev)f=document.getElementById('tbrv');
 else if(S.screen==='final'&&S.fin)f=document.getElementById(S.fin.ph==='q'?'rv':'fgo');
 else if(k)f=[...app.querySelectorAll('[data-act]')].find(e=>sig(e)===k);
 if(S.screen==='vedit'&&VE){if(VE.confirmDel)f=app.querySelector('[data-act=vdelno]');else if(VE.sel>=0){if(!(k&&/^v(set|try)/.test(k)))f=app.querySelector('[data-act=vsetA]');}else if(vFocus)f=app.querySelector(vFocus)||f;}vFocus='';
 if(f)f.focus({preventScroll:true});
 if(aiFresh){const el=app.querySelector(`.cat[data-id="${aiFresh}"]`);aiFresh='';if(el){el.classList.add('fresh');el.scrollIntoView({block:'center',behavior:reduced()?'auto':'smooth'});}}
 save();bcast();}
function stopTimer(){
 if(timer){clearInterval(timer);timer=null;}
 if(S.cur&&S.cur.endAt){S.cur.rem=Math.max(0,(S.cur.endAt-Date.now())/1000);S.cur.endAt=0;}
 if(S.fin&&S.fin.endAt){S.fin.rem=Math.max(0,(S.fin.endAt-Date.now())/1000);S.fin.endAt=0;}}
function startTimer(){
 stopTimer();const cu=S.cur;
 if(!cu||cu.paused||cu.rev||cu.up||cu.hold||cu.wait||(cu.phase==='face'&&!(fdOn(cu)&&cu.fq>=0)))return;
 cu.endAt=Date.now()+cu.rem*1000;timer=setInterval(tick,200);}
function tick(){
 const cu=S.cur;if(!cu||!cu.endAt){stopTimer();return;}
 cu.rem=Math.max(0,(cu.endAt-Date.now())/1000);
 const total=fdOn(cu)?fdTotal(cu):cu.phase==='main'?S.secs+(cu.extra?30:0):STEAL,sec=Math.ceil(cu.rem);
 const fg=document.getElementById('rfg'),nb=document.getElementById('rnum'),rg=document.getElementById('ring');
 if(fg)fg.setAttribute('stroke-dashoffset',(2*Math.PI*44*(1-Math.min(1,cu.rem/total))).toFixed(1));
 if(nb)nb.textContent=sec;
 if(rg)rg.classList.toggle('warn',cu.rem<=10);
 if(cu.m&&cu.m.k==='flag'){const fz=document.getElementById('fz');if(fz)fz.style.transform='scale('+flagScale(cu,byId[cu.c].q[cu.i])+')';}
 if(cu.m&&zkOf(cu.m)){const fz=document.getElementById('fz');if(fz)fz.style.cssText=zCss(cu,byId[cu.c].q[cu.i]);}
 if(cu.m&&cu.m.k==='clue'){const v=clueVis(cu,clues(byId[cu.c].q[cu.i]).length);if(v!==cu.clv){cu.clv=v;paintStage();}}
 if(sec!==lastSec){lastSec=sec;if(sec>0&&sec<=10)snd(sec<=3?'tick3':sec%2?'tick':'tock');rmTick(cu,sec);}
 if(cu.rem<=0){
  clearInterval(timer);timer=null;cu.endAt=0;snd('buzz');
  if(fdOn(cu)){cu.rem=0;fdTimeUp(cu);return;}
  if(cu.phase==='main'&&STEAL_ON&&S.mode!=='buzz'&&!(cu.m&&cu.m.k==='near')){cu.phase='steal';cu.rem=STEAL;lastSec=-1;render();startTimer();say([{text:'خلص الوقت! فرصة الرد لـ'+S.teams[1-S.turn].name,mine:true}]);}
  else{cu.up=true;cu.rem=0;render();autoTimeUp(cu);}}}
function qStart(){
 const cu=S.cur;if(!cu)return;const c=byId[cu.c],q=c.q[cu.i];
 if(!(S.voice&&CAP.tts)){cu.hold=false;startTimer();return;}
 cu.hold=true;const rg=document.getElementById('ring');if(rg)rg.classList.add('hold');
 const key=cu.c+':'+cu.i;let fin=false;
 const go=()=>{if(fin)return;fin=true;const x=S.cur;if(!x||x.c+':'+x.i!==key||!x.hold)return;x.hold=false;const r=document.getElementById('ring');if(r)r.classList.remove('hold');startTimer();bcast(true);};
 speakNow([{text:unesc(c.n)+'، '+q[0]*(cu.sp==='gold'?2:1)+' نقطة.',mine:!c.ai},{text:spk(c,q),mine:!c.ai}]).then(go);setTimeout(go,16000);}
function startFinal(){
 stopTimer();hush();S.cur=null;S.menu=null;
 const used=new Set(S.picks.concat(S.tbSeen||[]));let pool=CATS.filter(c=>!used.has(c.id)&&!c.emo&&!c.media);if(!pool.length)pool=CATS.filter(c=>!S.picks.includes(c.id)&&!c.emo&&!c.media);
 const c=pool[Math.floor(Math.random()*pool.length)];S.tbSeen=(S.tbSeen||[]).concat(c.id);
 S.fin={c:c.id,i:hardPick(c),ph:'bet',bets:[null,null],lock:[false,false],ok:[null,null],rem:FS,endAt:0,up:false,draft:['','']};
 qsMark(c.q[S.fin.i]);S.screen='final';render();window.scrollTo(0,0);snd('drum');
 say([{text:'رهان الختام! الفئة: '+unesc(c.n)+'. كل فريق يكتب رهانه بالسر.',mine:true}]);}
function fStart(){stopTimer();const f=S.fin;if(!f||f.ph!=='q'||f.up)return;lastSec=-1;f.endAt=Date.now()+f.rem*1000;timer=setInterval(fTick,200);}
function fTick(){
 const f=S.fin;if(!f||!f.endAt){stopTimer();return;}
 f.rem=Math.max(0,(f.endAt-Date.now())/1000);const sec=Math.ceil(f.rem);
 const fg=document.getElementById('rfg'),nb=document.getElementById('rnum'),rg=document.getElementById('ring');
 if(fg)fg.setAttribute('stroke-dashoffset',(2*Math.PI*44*(1-Math.min(1,f.rem/FS))).toFixed(1));
 if(nb)nb.textContent=sec;if(rg)rg.classList.toggle('warn',f.rem<=10);
 if(sec!==lastSec){lastSec=sec;if(sec>0&&sec<=10)snd(sec<=3?'tick3':sec%2?'tick':'tock');if(RMr&&rmPeers)RMr.emit('tick',{k:'fin',s:sec}).catch(()=>{});}
 if(f.rem<=0){clearInterval(timer);timer=null;f.endAt=0;f.up=true;snd('buzz');render();}}
function actx(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}return ac;}
function nf(s){const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)return 0;const n={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]+1)*12;return 440*Math.pow(2,(n-69)/12);}
function osc(b,type,f,t,d,v,att){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(att||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(b);o.start(t);o.stop(t+d+.05);return o;}
function pluck(b,f,t,d,v){[[1,1,'triangle'],[2,.35,'sine'],[3,.12,'sine']].forEach(([h,a,ty])=>osc(b,ty,f*h,t,Math.max(.12,d/h),v*a,.012));}
function playMel(b,t,mel){let d=0;mel.n.split(' ').forEach(tok=>{const [nn,len]=tok.split(':'),L=(len?+len:1)*mel.u;if(nn!=='R')pluck(b,nf(nn),t+d,Math.max(.3,L*1.7),mel.v||.22);d+=L;});return d+.7;}
function beepTo(b,f,t,len,v){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+len-.006);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(b);o.start(t);o.stop(t+len+.02);}
function noiseBuf(sec){const sr=ac.sampleRate,b=ac.createBuffer(1,Math.floor(sr*sec),sr),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;return b;}
const SFX={
 siren(b,t){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=2400;o.frequency.setValueAtTime(650,t);for(let k=0;k<2;k++){o.frequency.linearRampToValueAtTime(1300,t+k*2+1);o.frequency.linearRampToValueAtTime(650,t+k*2+2);}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.15);g.gain.setValueAtTime(.16,t+3.8);g.gain.linearRampToValueAtTime(0,t+4.1);o.connect(f);f.connect(g);g.connect(b);o.start(t);o.stop(t+4.2);return 4.2;},
 ding(b,t){[[659,0],[523,.7]].forEach(([f,d])=>{osc(b,'sine',f,t+d,1.9,.32,.004);osc(b,'sine',f*2,t+d,1,.09,.004);osc(b,'sine',f*3.01,t+d,.5,.04,.004);});return 2.7;},
 heart(b,t){const th=(t0,v)=>{[[95,1],[190,.35],[300,.12]].forEach(([f,a])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*.45,t0+.16);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v*a,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+.2);o.connect(g);g.connect(b);o.start(t0);o.stop(t0+.22);});};for(let k=0;k<5;k++){th(t+k*.86,.7);th(t+k*.86+.24,.52);}return 4.6;},
 whistle(b,t){[[0,.32],[.48,.32],[.96,1.05]].forEach(([d,len])=>{const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sine';o.frequency.value=2850;l.type='square';l.frequency.value=32;lg.gain.value=170;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.2,t+d+.02);g.gain.setValueAtTime(.2,t+d+len-.04);g.gain.linearRampToValueAtTime(0,t+d+len);o.connect(g);g.connect(b);o.start(t+d);l.start(t+d);o.stop(t+d+len+.02);l.stop(t+d+len+.02);});return 2.2;},
 bounce(b,t){let d=0,gap=.52,v=.5;for(let k=0;k<16&&gap>.025;k++){const o=ac.createOscillator(),g=ac.createGain(),t0=t+d;o.type='sine';o.frequency.setValueAtTime(2100,t0);o.frequency.exponentialRampToValueAtTime(1450,t0+.03);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+.05);o.connect(g);g.connect(b);o.start(t0);o.stop(t0+.06);d+=gap;gap*=.78;v*=.92;}return d+.3;},
 sos(b,t){const u=.09;let d=0;for(let r=0;r<2;r++){['...','---','...'].forEach(L=>{[...L].forEach(c=>{const len=c==='.'?u:3*u;beepTo(b,750,t+d,len,.22);d+=len+u;});d+=2*u;});d+=4*u;}return d+.2;},
 phone(b,t){let d=0;for(let r=0;r<2;r++){for(let k=0;k<40;k++){const t0=t+d+k*.03,f=k%2?1480:1180;osc(b,'sine',f,t0,.07,.17,.002);osc(b,'sine',f*2.76,t0,.03,.04,.002);}d+=40*.03+.8;}return d;},
 clock(b,t){for(let k=0;k<9;k++){const t0=t+k*.5,f=k%2?1300:2100;osc(b,'square',f,t0,.025,.12,.001);osc(b,'sine',f/2,t0,.04,.15,.001);}return 4.6;},
 horn(b,t){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.connect(b);[[0,.32],[.5,1.1]].forEach(([d,len])=>{[415,523].forEach(f=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.09,t+d+.02);g.gain.setValueAtTime(.09,t+d+len-.03);g.gain.linearRampToValueAtTime(0,t+d+len);o.connect(g);g.connect(lp);o.start(t+d);o.stop(t+d+len+.02);});});return 1.9;},
 drops(b,t){[[0,700],[.45,900],[.8,650],[1.3,1000],[1.6,780],[2.15,880],[2.5,720],[3.05,950]].forEach(([d,f])=>{const o=ac.createOscillator(),g=ac.createGain(),t0=t+d;o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*2.3,t0+.05);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.35,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+.12);o.connect(g);g.connect(b);o.start(t0);o.stop(t0+.14);});return 3.5;},
 thunder(b,t){const s=ac.createBufferSource(),lp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf(4.5);lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(140,t+1.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.05);g.gain.exponentialRampToValueAtTime(.35,t+.6);g.gain.linearRampToValueAtTime(.5,t+1.4);g.gain.exponentialRampToValueAtTime(.0001,t+4.3);s.connect(lp);lp.connect(g);g.connect(b);s.start(t);s.stop(t+4.5);return 4.6;},
 clap(b,t){const sr=ac.sampleRate,buf=ac.createBuffer(1,Math.floor(sr*3.6),sr),x=buf.getChannelData(0);let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let c=0;c<170;c++){const at=rnd()*3.2,amp=.25+rnd()*.5,i0=Math.floor(at*sr),L=Math.floor(.045*sr);for(let i=0;i<L&&i0+i<x.length;i++)x[i0+i]+=(rnd()*2-1)*amp*Math.exp(-i/(.008*sr));}const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;bp.type='bandpass';bp.frequency.value=1600;bp.Q.value=.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.6);g.gain.setValueAtTime(.55,t+2.6);g.gain.linearRampToValueAtTime(0,t+3.5);s.connect(bp);bp.connect(g);g.connect(b);s.start(t);return 3.7;}};
function mediaStop(){mediaT.forEach(clearTimeout);mediaT=[];const vp=document.getElementById('vplay');if(vp){try{vp.pause();}catch(e){}}if(mediaBus){const bus=mediaBus;mediaBus=null;try{bus.gain.setTargetAtTime(0,ac.currentTime,.03);}catch(e){}setTimeout(()=>{try{bus.disconnect();}catch(e){}},250);}}
function playAudio(m,done){
 const a=actx();if(!a){mediaT.push(setTimeout(done,300));return;}
 const bus=a.createGain();bus.gain.value=.9;bus.connect(a.destination);mediaBus=bus;
 const t=a.currentTime+.08;let d=1;
 try{d=m.k==='mel'?(MEL[m.s]?playMel(bus,t,MEL[m.s]):1):(SFX[m.s]?SFX[m.s](bus,t):1);}catch(e){d=1;}
 mediaT.push(setTimeout(done,(d+.2)*1000));}
function genEye(m){
 const R=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 if(m.t==='count'){const n=3+R(4),oth=['🌴','🦅','☕','🏰','⛵'],items=[];for(let i=0;i<n;i++)items.push('🐪');while(items.length<12)items.push(oth[R(oth.length)]);return {t:'count',items:shuf(items),tg:'🐪',a:String(n),ms:3000};}
 if(m.t==='color'){const seq=shuf(Object.keys(COLHEX)).slice(0,4);return {t:'color',seq,idx:2,a:seq[2]};}
 if(m.t==='mem'){const pick=shuf(EYE_ITEMS.slice()).slice(0,6);return {t:'mem',items:pick.map(x=>x[0]),pos:2,a:pick[2][1],ms:4000};}
 if(m.t==='flash'){const n=4+R(4),oth=['🌙','🐪','🦅'],seq=[];for(let i=0;i<n;i++)seq.push('⭐');while(seq.length<16)seq.push(oth[R(3)]);return {t:'flash',seq:shuf(seq),tg:'⭐',a:String(n),ms:430};}
 const sw=[];let last=-1;for(let i=0;i<(m.n||5);i++){let p;do{p=R(3);}while(p===last);last=p;sw.push(p);}
 const g={t:'cups',sw,ball:R(3),sp:m.sp||.5};g.a=SLOTW[cupFinal(g)[g.ball]];return g;}
function cupFinal(g){const s=[0,1,2];g.sw.forEach(p=>{const [a,b]=CPAIR[p],i=s.indexOf(a),j=s.indexOf(b);s[i]=b;s[j]=a;});return s;}
function cupsHTML(g,rv){const sl=rv?cupFinal(g):[0,1,2];return `<div class="cups" style="--sp:${g.sp}s"><span class="ball" id="ball" style="--s:${sl[g.ball]}"></span>${[0,1,2].map(i=>`<div class="cup${rv?' up':''}" id="cup${i}" style="--s:${sl[i]}"></div>`).join('')}</div>`;}
function eyeReveal(g){
 if(g.t==='count')return `<div class="egrid rv">${g.items.map(x=>`<span class="${x===g.tg?'hl':''}">${x}</span>`).join('')}</div>`;
 if(g.t==='flash')return `<div class="egrid rv sm">${g.seq.map(x=>`<span class="${x===g.tg?'hl':''}">${x}</span>`).join('')}</div>`;
 if(g.t==='mem')return `<div class="erow rv">${g.items.map((x,i)=>`<span class="${i===g.pos?'hl':''}">${x}</span>`).join('')}</div>`;
 if(g.t==='color')return `<div class="crow">${g.seq.map((n,i)=>`<div class="${i===g.idx?'hl':''}" style="--sq:${COLHEX[n]}"><span></span>${i+1}</div>`).join('')}</div>`;
 return cupsHTML(g,true);}
function runEye(g,done){
 const set=h=>{const st=document.getElementById('stage');if(st)st.innerHTML=h;};
 let t=0;const at=(ms,f)=>{t+=ms;mediaT.push(setTimeout(f,t));};
 const qm=()=>set('<b class="qm">؟</b>');
 if(g.t!=='cups')['3','2','1'].forEach((n,i)=>at(i?650:0,()=>{set(`<b class="ecnt">${n}</b>`);snd('cd');}));
 if(g.t==='count'){at(650,()=>{set(`<div class="egrid">${g.items.map(x=>`<span>${x}</span>`).join('')}</div>`);snd('pop');});at(g.ms,qm);}
 else if(g.t==='mem'){at(650,()=>{set(`<div class="erow">${g.items.map(x=>`<span>${x}</span>`).join('')}</div>`);snd('pop');});at(g.ms,qm);}
 else if(g.t==='color'){g.seq.forEach((n,i)=>at(i?900:650,()=>{set(`<div class="csq" style="--sq:${COLHEX[n]}"></div><div class="cdots">${g.seq.map((x,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>`);snd('cd');}));at(900,qm);}
 else if(g.t==='flash'){g.seq.forEach((x,i)=>{at(i?100:650,()=>set(`<span class="ebig">${x}</span>`));at(g.ms-100,()=>set(''));});at(250,qm);}
 else{
  set(cupsHTML(g,false));
  at(450,()=>{const c=document.getElementById('cup'+g.ball);if(c)c.classList.add('up');});
  at(1300,()=>{const c=document.getElementById('cup'+g.ball);if(c)c.classList.remove('up');});
  at(450,()=>{const b=document.getElementById('ball');if(b)b.style.visibility='hidden';});
  const sl=[0,1,2];
  g.sw.forEach((p,k)=>at(k?g.sp*1000+90:250,()=>{const [a,b]=CPAIR[p],i=sl.indexOf(a),j=sl.indexOf(b);sl[i]=b;sl[j]=a;
   document.querySelectorAll('.cup').forEach(e=>e.classList.remove('hop','dip'));
   [i,j].forEach((ci,z)=>{const el=document.getElementById('cup'+ci);if(el){el.style.setProperty('--s',sl[ci]);void el.offsetWidth;el.classList.add(z?'dip':'hop');}});snd('swish');}));
  at(g.sp*1000+200,()=>{});}
 at(80,done);}
function stageHTML(cu,q){
 const m=cu.m;if(!m)return '';
 if(m.k==='vid'){const md=vMode(m.mode);return `<div class="stage vid vm-${md}${cu.mplay?' playing':''}${cu.mdone?' vdone':''}${cu.rev?' rv':''}" id="stage"><video id="vplay" data-q="${esc(cu.c+':'+cu.i)}" playsinline preload="auto"></video>${md==='audio'?`<div class="vaud" aria-hidden="true"><div class="waves">${'<i></i>'.repeat(20)}</div></div>`:''}${cu.mplay?'':vidCtl(cu)}</div>`;}
 if(m.k==='flag'){const F=FLAGS[m.f];if(!F)return '';return `<div class="stage flagst" id="stage"><div class="fframe" style="aspect-ratio:${F.w}/${F.h}"><div class="fz" id="fz" style="transform-origin:${F.o[0]}% ${F.o[1]}%;transform:scale(${flagScale(cu,q)})">${flagSVG(m.f)}</div></div></div>`;}
 if(m.k==='sfx'||m.k==='mel'){const lab=cu.mplay?(m.k==='mel'?'اسمعوا اللحن…':'اسمعوا الصوت…'):cu.mdone?'أعيدوا '+(m.k==='mel'?'اللحن':'الصوت'):'شغّلوا '+(m.k==='mel'?'اللحن':'الصوت');return `<div class="stage aud${cu.mplay?' playing':''}" id="stage"><button type="button" class="playb" data-act="mplay" aria-label="${lab}"${cu.mplay?' disabled':''}>${icon(cu.mplay?'vol':cu.mdone?'replay':'play')}</button><div class="waves" aria-hidden="true">${'<i></i>'.repeat(20)}</div><p class="stl">${lab}</p></div>`;}
 if(FMT[m.k])return fmtStage(cu,q,m);
 const g=cu.gen;if(!g)return '';
 const inner=cu.rev?eyeReveal(g):cu.mplay?'':cu.mdone?`<b class="qm">؟</b><button type="button" class="btn ghost sm" data-act="mplay">${icon('replay')}أعيدوا المقطع</button>`:`<button type="button" class="playb" data-act="mplay" aria-label="شغّلوا المقطع">${icon('play')}</button><p class="stl">شغّلوا المقطع</p>`;
 return `<div class="stage eye" id="stage">${inner}</div>`;}
function clueVis(cu,n){const total=S.secs+(cu.extra?30:0),el=cu.phase==='main'?1-Math.max(0,Math.min(1,cu.rem/total)):1;return Math.max(1,Math.min(n,Math.max(cu.cl||1,1+Math.floor(el*n))));}
const zkOf=m=>!m?'':m.k==='pic'?(m.mode==='clear'?'':m.mode):m.k==='zoom'||m.k==='blur'?m.k:'';
function zCss(cu,q){const k=zkOf(cu.m);if(!k)return '';const p=q[0],o=cu.m.o||[50,50],og=k==='zoom'?`transform-origin:${o[0]}% ${o[1]}%;`:'';
 if(cu.rev)return k==='blur'?'filter:blur(0)':og+'transform:scale(1)';
 const total=S.secs+(cu.extra?30:0),t=cu.phase==='main'?Math.pow(Math.max(0,Math.min(1,cu.rem/total)),1.5):0;
 if(k==='blur'){const b0={200:.12,400:.16,600:.2}[p]||.16,b1={200:.025,400:.04,600:.055}[p]||.04;return `filter:blur(${(b1+(b0-b1)*t).toFixed(3)}em)`;}
 const z0={200:3,400:4,600:5}[p]||4,z1={200:1.35,400:1.6,600:1.9}[p]||1.6;return og+`transform:scale(${(z1+(z0-z1)*t).toFixed(3)})`;}
// v49: «عالم الصغار»: ظل، استعراض للعد، الغريب، وثقب يتحرك. كله CSS وإيموجي، والترتيب ثابت لكل سؤال
const emoSplit=t=>{try{if(window.Intl&&Intl.Segmenter)return [...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(String(t))].map(x=>x.segment).filter(x=>x.trim());}catch(e){}return Array.from(String(t)).filter(x=>x.trim()&&!/[\uFE0F\u200D]/.test(x));};
const qRng=q=>{let h=parseInt(qh(q),36)||7;return ()=>{h=(h*1103515245+12345)&0x7fffffff;return h/0x7fffffff;};};
function kidStage(cu,q,m){const k=m.k,p=+q[0]||200,tr=TIER(p),rev=cu.rev,r=qRng(q);
 if(k==='shadow')return `<div class="stage kidst shdst${rev?' rv':''}" id="stage"><div class="kframe"><span class="bigemo kshd">${m.e}</span></div>${rev?'':'<p class="stl">ظل مين هذا؟ قولوا بصوت عالي</p>'}</div>`;
 if(k==='odd'){const n=[3,4,5][tr],N=n*n,at=Math.floor(r()*N);return `<div class="stage kidst oddst${rev?' rv':''}" id="stage"><div class="oddg" style="--n:${n}">${Array.from({length:N},(_,i)=>`<span class="${i===at?'odd':''}">${i===at?m.x:m.e}</span>`).join('')}</div></div>`;}
 if(k==='hole')return `<div class="stage kidst holest${rev?' rv':''}" id="stage"><div class="kframe"><span class="bigemo">${m.e}</span><i class="hmask" style="--hr:${[38,31,25][tr]}%;animation-duration:${[7,6,5][tr]}s"></i></div></div>`;
 const others=emoSplit(m.g||'❓'),extra=[3,5,7][tr],seq=Array(m.n||3).fill(m.e).concat(Array.from({length:extra},()=>others[Math.floor(r()*others.length)]));
 for(let i=seq.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[seq[i],seq[j]]=[seq[j],seq[i]];}
 if(rev)return `<div class="stage kidst parst rv" id="stage"><div class="pgrid">${seq.map(x=>`<span class="${x===m.e?'hit':''}">${x}</span>`).join('')}</div><p class="stl">عددهم <b class="ltr">${m.n}</b></p></div>`;
 return `<div class="stage kidst parst" id="stage"><div class="ptrackw"><div class="ptrack" style="animation-duration:${[11,9,7][tr]}s">${seq.map(x=>`<span>${x}</span>`).join('')}</div></div><p class="stl">يمرّون مرتين، عدّوا زين!</p></div>`;}
function fmtStage(cu,q,m){const k=m.k,a=ansText(cu,q);
 if(k==='act'||k==='draw'){if(cu.rev)return '';return `<div class="stage secret" id="stage"><button type="button" class="peek" data-peek="1"><span class="pk">${icon(k==='act'?'mask':'pen')}<span>اضغط مطوّل وشوف الكلمة بروحك</span></span><b class="sword" aria-hidden="true">${esc(a)}${q[3]&&k==='act'?`<small class="shint">${q[3]}</small>`:''}</b></button><p class="stl">واحد بس يشوف الكلمة، والباقين لا يطالعون الشاشة.</p></div>`;}
 if(k==='let'){const l=m.l||a.replace(/^ال/,'').charAt(0);return `<div class="stage letst" id="stage"><span class="hexl" aria-label="حرف ${esc(l)}">${esc(l)}</span></div>`;}
 if(k==='undot')return `<div class="stage undot" id="stage"><b class="ud" lang="ar">${esc(undot(m.x||a))}</b></div>`;
 if(k==='rev'){const w=String(m.x||a).replace(/[\u064B-\u0652\u0640]/g,'');return `<div class="stage undot revst" id="stage"><b class="ud rv2" lang="ar">${esc([...w].reverse().join(''))}</b></div>`;}
 if(k==='clue'){const cl=clues(q),v=cu.rev?cl.length:clueVis(cu,cl.length);return `<div class="stage cluest" id="stage"><ol class="clues">${cl.map((x,j)=>`<li class="${j<v?'on':''}${j===v-1&&!cu.rev?' new':''}"><span class="cn">${j+1}</span><span>${j<v?esc(x):'…'}</span></li>`).join('')}</ol>${!cu.rev&&v<cl.length?`<button type="button" class="btn ghost sm" data-act="nclue">${icon('hint')}الدليل التالي</button>`:''}</div>`;}
 if(k==='shadow'||k==='parade'||k==='odd'||k==='hole')return kidStage(cu,q,m);
 if(k==='pic')return `<div class="stage flagst picst" id="stage"><div class="fframe pframe"><div class="fz${cu.rev?' full':''}" id="fz" style="${zCss(cu,q)}"><img data-pk="${esc(m.v)}"${vCached(m.v)?` src="${vCached(m.v)}"`:''} alt="صورة السؤال"></div></div></div>`;
 if(k==='zoom'||k==='blur')return `<div class="stage flagst emost" id="stage"><div class="fframe eframe"><div class="fz${cu.rev?' full':''}" id="fz" style="${zCss(cu,q)}"><span class="bigemo">${m.e}</span></div></div></div>`;
 if(k==='near')return `<div class="stage nearst" id="stage">${icon('target')}<p>كل فريق يكتب رقمه بالسر على ورقة، وبعدين تكشفونه.<br>الأقرب للجواب ياخذ النقاط.</p></div>`;
 if(k==='list')return `<div class="stage nearst listst" id="stage">${icon('list')}<p>عدّوها بصوت عالي قبل لا يخلص الوقت، والمقدّم يحسب.</p></div>`;
 if(k==='tf'){const ok=a.trim()==='صح';return `<div class="stage tfst${cu.rev?' rv':''}" id="stage"><span class="tfb t${cu.rev&&ok?' win':cu.rev?' lose':''}">${icon('check')}صح</span><span class="tfb f${cu.rev&&!ok?' win':cu.rev?' lose':''}">${icon('cross')}غلط</span></div>`;}
 if(k==='feud'){const L=fdAns(q),r=Array.isArray(cu.fd)?cu.fd:[],x=cu.fx||0,sum=L.reduce((t,a,j)=>t+(cu.rev||r.includes(j)?a[1]:0),0),got=L.reduce((t,a,j)=>t+(r.includes(j)?a[1]:0),0);
  const slot=(a,j)=>{const on=cu.rev||r.includes(j),mine=r.includes(j);return `<button type="button" class="fds${on?' on':''}${mine?' got':''}${r[r.length-1]===j&&!cu.rev&&Date.now()-(cu.fdt||0)<900?' new':''}" ${isFeud()&&!feudTap()?' disabled':` data-act="fdo" data-i="${j}"${on||cu.rev||(feudTap()&&(cu.wait||cu.phase==='face'&&!(cu.fq>=0)))?' disabled':''}`} aria-label="${on?esc(a[0])+'، '+a[1]+' نقطة':'الجواب رقم '+(j+1)}" style="--d:${j}"><span class="fface fback"><span class="fn">${j+1}</span></span>${on?`<span class="fface ffront"><b>${esc(a[0])}</b><span class="fp">${a[1]}</span></span>`:''}</button>`;};
  return `<div class="stage feudst${cu.rev?' rv':''}${cu.xf?' xflash':''}" id="stage"><div class="fdhead"><span class="fdtag">سألنا 100 شخص</span><span class="fdcount">لقيتوا <b class="ltr">${r.length}</b> من <b class="ltr">${L.length}</b></span><span class="fdled" aria-label="مجموع المكشوف ${sum}"><span class="ltr">${String(sum).padStart(3,'0')}</span></span></div>
<div class="fdb" style="--rows:${Math.ceil(L.length/2)}">${L.map(slot).join('')}</div>
<div class="fdbar"><span class="fxs" aria-label="${x} من 3 أخطاء">${[0,1,2].map(i=>`<i class="${i<x?'on':''}">✕</i>`).join('')}</span>${cu.rev?`<span class="fdgot">نقاط الأجوبة اللي لقيتوها: <b class="ltr">${got}</b></span>`:isFeud()?`<span class="fdgot">الحصّالة: <b class="ltr">${fdBank(cu)}</b></span>`:autoOn()||cu.phase==='face'?'':`<button type="button" class="btn ghost sm fdxb" data-act="fdx">✕ جواب غلط <kbd>X</kbd></button>`}</div><b class="bigx" aria-hidden="true">✕</b></div>`;}
 if(k==='ord'){const it=Array.isArray(q[5].it)?q[5].it:[];return `<div class="stage ordst" id="stage"><ol class="ordl">${it.map((x,j)=>`<li><span class="cn">${'أبجدهوزح'[j]||j+1}</span>${esc(x)}</li>`).join('')}</ol></div>`;}
 return '';}
// وسائل المساعدة اللي ما لها معنى في بعض الأسئلة
function lifeNo(cu,k){const q=byId[cu.c].q[cu.i],f=qk(q);if(k==='gam')return isFeud()||f==='feud'||!!cu.dbl;if(k==='dbl')return !!cu.gam;if(k==='jail')return !(S.players[1-S.turn]||[]).length;if(k==='pit')return f==='feud'||isFeud();if(k==='trap')return f==='feud'||isFeud()||!STEAL_ON||S.mode==='buzz'||!!(cu.m&&cu.m.k==='near')||cu.sp==='steal';if(k==='swap')return !swapPool(cu).length;if(k==='two')return f==='tf'||f==='near'||f==='feud';if(k==='hint')return f==='tf'||f==='feud';return false;}
function swapPool(cu){const c=byId[cu.c],cur=c.q[cu.i],have=new Set(c.q.map(qh)),rest=c.q.filter((x,i)=>i!==cu.i),all=(c.pool||c.q).filter(x=>TIER(x[0])===TIER(cur[0])&&!have.has(qh(x))),ok=all.filter(x=>!rest.some(y=>clash(x,y)));return ok.length?ok:all;}
function mmOf(mq){return mq&&typeof mq==='object'&&mq.k?{k:mq.k,s:mq.s||'',f:mq.f||'',t:mq.t||'',v:mq.v||'',a:+mq.a||0,b:+mq.b||0,mode:mq.mode||'',l:mq.l||'',e:mq.e||'',o:Array.isArray(mq.o)?mq.o:null,x:mq.x||'',n:+mq.n||0,g:mq.g||''}:null;}
// بدّل السؤال: سؤال ما انلعب من نفس المستوى، والوقت يرجع كامل
function swapQ(cu){const c=byId[cu.c],seen=qsGet(),cand=swapPool(cu).map(x=>({x:x,s:seen[qh(x)]||0,r:Math.random()})).sort((a,b)=>a.s-b.s||a.r-b.r);if(!cand.length)return;
 const nq=cand[0].x;stopTimer();mediaStop();hush();c.q[cu.i]=nq;if(S.deal&&Array.isArray(S.deal[c.id]))S.deal[c.id][cu.i]=qh(nq);qsMark(nq);
 const mq=nq[5],mm=mmOf(mq);Object.assign(cu,{m:mm,gen:mm&&mm.k==='eye'?genEye(mq):null,mplay:false,mdone:false,hint:false,cl:0,clv:0,rem:S.secs+(cu.extra?30:0),endAt:0,up:false,paused:false,hold:mm&&!FMT[mm.k]?mm.k!=='flag':!!(S.voice&&CAP.tts)});lastSec=-1;
 snd('pop');popIn=true;render();say([{text:'سؤال جديد!',mine:true}]);qBegin();save();bcast(true);}
function vidCtl(cu){const md=vMode(cu.m.mode),lab=cu.rev&&md!=='clear'?'شغّلوا المقطع واضح':cu.mdone||cu.rev?'أعيدوا المقطع':'شغّلوا المقطع';return `<div class="vctl"><button type="button" class="playb" data-act="mplay" aria-label="${lab}">${icon(cu.mdone||cu.rev?'replay':'play')}</button><p class="stl" aria-hidden="true">${lab}</p></div>`;}
function paintStage(){const st=document.getElementById('stage'),cu=S.cur;if(!st||!cu||!cu.m)return;
 if(cu.m.k==='vid'){const c=st.querySelector('.vctl'),had=!!(c&&c.contains(document.activeElement));
  st.classList.toggle('playing',!!cu.mplay);st.classList.toggle('vdone',!!cu.mdone);st.classList.toggle('rv',!!cu.rev);if(c)c.remove();
  if(cu.mplay)st.querySelectorAll('.vnote').forEach(n=>n.remove());else st.insertAdjacentHTML('beforeend',vidCtl(cu));
  if(had){const t=cu.mplay?document.getElementById('rv'):st.querySelector('.vctl .playb');if(t)t.focus({preventScroll:true});}return;}
 st.outerHTML=stageHTML(cu,byId[cu.c].q[cu.i]);}
function vidNote(t,big){const st=document.getElementById('stage');if(!st)return;st.querySelectorAll('.vnote').forEach(n=>n.remove());st.insertAdjacentHTML('beforeend',`<p class="vnote${big?' big':''}" role="status">${t}</p>`);}
const vidMissing=()=>{const st=document.getElementById('stage');if(st)st.classList.add('vmiss');vidNote('المقطع مو موجود في هذا الجهاز. افتحوا اللعبة من الجهاز اللي سوّيتوا فيه الفئة.',1);};
function vidPoster(cu){const m=cu&&cu.m;if(!m||m.k!=='vid')return;const key=cu.c+':'+cu.i;
 const set=url=>{const x=S.cur;if(!x||x.c+':'+x.i!==key)return;const el=document.getElementById('vplay');if(!el||el.getAttribute('src'))return;if(!url){vidMissing();return;}
  el.src=url;const seek=()=>{if(!el.paused)return;try{el.currentTime=(m.a||0)+.05;}catch(e){}};if(el.readyState>=1)seek();else el.addEventListener('loadedmetadata',seek,{once:true});};
 const c=vCached(m.v);if(c)set(c);else vidURL(m.v).then(set);}
// يشغّل من a إلى b ويوقف، ولو انقفل الصوت يكمّل بدون صوت ويقول للمقدّم
function playSeg(el,url,a,b,done){
 if(el._seg)el._seg();
 let fin=false,started=false;a=+a||0;b=+b||0;
 const off=()=>{el.removeEventListener('timeupdate',tu);el.removeEventListener('playing',onp);el.removeEventListener('ended',end);el.removeEventListener('error',end);el.removeEventListener('loadedmetadata',go);if(el._seg===stop)el._seg=null;};
 function stop(){fin=true;off();}
 function end(){if(fin)return;stop();try{el.pause();}catch(e){}done();}
 function tu(){if(b>a&&el.currentTime>=b-.05)end();}
 function onp(){started=true;}
 function go(){if(fin)return;try{el.currentTime=a;}catch(e){}el.muted=false;const p=el.play();if(p&&p.catch)p.catch(()=>{if(fin)return;el.muted=true;vidNote('المتصفح منع الصوت، فاشتغل المقطع بدون صوت. اضغطوا «أعيدوا المقطع» عشان تسمعونه.');el.play().catch(end);});}
 el._seg=stop;
 el.addEventListener('timeupdate',tu);el.addEventListener('playing',onp);el.addEventListener('ended',end);el.addEventListener('error',end);
 if(el.getAttribute('src')!==url)el.src=url;
 if(el.readyState>=1)go();else el.addEventListener('loadedmetadata',go,{once:true});
 const chk=()=>{if(fin)return;if(!el.isConnected||(started&&el.paused)||(b>a&&el.currentTime>=b-.03)){end();return;}requestAnimationFrame(chk);};requestAnimationFrame(chk);
 mediaT.push(setTimeout(end,Math.min(((b>a?b-a:60)+5)*1000,(VSEG+10)*1000)));}
function runVid(m,done){const go=url=>{const el=document.getElementById('vplay');if(!url||!el){if(!url)vidMissing();done();return;}playSeg(el,url,m.a,m.b,done);};const c=vCached(m.v);if(c)go(c);else vidURL(m.v).then(go);}
function mediaGo(first){
 const cu=S.cur;if(!cu||!cu.m)return;
 const key=cu.c+':'+cu.i,m=cu.m;
 if(m.k==='flag'){cu.hold=false;cu.mdone=true;if(!cu.rev)startTimer();return;}
 if(m.k==='eye'&&cu.rev)return;
 stopTimer();mediaStop();hush();cu.mplay=true;if(!cu.rev)cu.hold=true;
 const rg=document.getElementById('ring');if(rg)rg.classList.add('hold');
 const done=()=>{const x=S.cur;if(!x||x.c+':'+x.i!==key)return;x.mplay=false;x.mdone=true;x.hold=false;paintStage();const r=document.getElementById('ring');if(r)r.classList.remove('hold');if(!x.rev&&!x.paused&&!x.up&&!(x.buzz>=0))startTimer();save();bcast(true);};
 const go=()=>{paintStage();if(m.k==='eye')runEye(cu.gen,done);else if(m.k==='vid')runVid(m,done);else playAudio(m,done);};
 if(m.k==='vid'&&!first)go();else mediaT.push(setTimeout(go,first?650:120));
 save();bcast(true);}
function qBegin(){const cu=S.cur;if(cu&&cu.m&&!FMT[cu.m.k])mediaGo(true);else qStart();}
function unlock(){if(!S||!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}}
// استوديو الصوت: كل الأصوات مركّبة بـ WebAudio (ما فيه ملفات). سلسلة رئيسية: ضاغط + صدى خفيف
let mBus=null,rvb=null;
function bus(){if(mBus&&mBus._ac===ac)return mBus;
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;comp.connect(ac.destination);
 const g=ac.createGain();g.gain.value=.9;g.connect(comp);
 try{const len=Math.floor(ac.sampleRate*1.4),buf=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
  rvb=ac.createConvolver();rvb.buffer=buf;const wet=ac.createGain();wet.gain.value=.22;rvb.connect(wet);wet.connect(comp);}catch(e){rvb=null;}
 mBus=g;mBus._ac=ac;return mBus;}
function tone(f,d,type,v,at,o){o=o||{};const b=bus(),osc=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+(at||0),a=o.a||.006;
 osc.type=type;osc.frequency.setValueAtTime(f,t0);if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t0+d);if(o.det)osc.detune.value=o.det;
 g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);if(o.hold)g.gain.setValueAtTime(v,t0+o.hold);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
 let n=osc;if(o.lp){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.lp;lp.Q.value=o.q||.8;osc.connect(lp);n=lp;}
 n.connect(g);g.connect(b);if(rvb&&o.rv!==0){const s=ac.createGain();s.gain.value=o.rv||.6;g.connect(s);s.connect(rvb);}
 osc.start(t0);osc.stop(t0+d+.05);}
function noise(d,v,at,o){o=o||{};const b=bus(),t0=ac.currentTime+(at||0),len=Math.max(1,Math.floor(ac.sampleRate*d)),buf=ac.createBuffer(1,len,ac.sampleRate),x=buf.getChannelData(0);
 for(let i=0;i<len;i++)x[i]=Math.random()*2-1;const src=ac.createBufferSource();src.buffer=buf;
 const bp=ac.createBiquadFilter();bp.type=o.type||'bandpass';bp.Q.value=o.q||1.2;bp.frequency.setValueAtTime(o.f||800,t0);if(o.to)bp.frequency.exponentialRampToValueAtTime(o.to,t0+d);
 const g=ac.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+(o.a||d*.4));g.gain.exponentialRampToValueAtTime(.0001,t0+d);
 src.connect(bp);bp.connect(g);g.connect(b);if(rvb){const s=ac.createGain();s.gain.value=.5;g.connect(s);s.connect(rvb);}src.start(t0);src.stop(t0+d+.05);}
const brass=(f,d,v,at)=>{tone(f,d,'sawtooth',v,at,{lp:f*3.2,a:.03,hold:d*.55,det:-6});tone(f,d,'sawtooth',v*.7,at,{lp:f*3.2,a:.03,hold:d*.55,det:7});};
const bellT=(f,d,v,at)=>{tone(f,d,'sine',v,at,{a:.003});tone(f*2.76,d*.5,'sine',v*.25,at,{a:.003});tone(f*5.4,d*.25,'sine',v*.1,at,{a:.002});};
function snd(k){hapK(k);if(!S||!S.sound||!ac)return;try{
 if(k==='tick'){tone(1250,.05,'square',.035,0,{lp:3000,rv:0});noise(.03,.05,0,{f:4000,a:.002});}
 else if(k==='tock'){tone(900,.05,'square',.035,0,{lp:2400,rv:0});noise(.03,.04,0,{f:2500,a:.002});}
 else if(k==='tick3'){tone(1480,.11,'square',.07,0,{lp:4000});tone(740,.11,'square',.04,0,{lp:2000});}
 else if(k==='buzz'){[148,151,222].forEach((f,i)=>tone(f,.8,'sawtooth',.075,0,{lp:1200,a:.01,hold:.6,det:i*4}));}
 else if(k==='reveal'){noise(.45,.12,0,{f:400,to:5000,a:.3});[523,659,784].forEach((f,i)=>bellT(f,.9,.07,.3+i*.06));}
 else if(k==='ding'){[784,988,1175,1568].forEach((f,i)=>bellT(f,1.1-i*.1,.1,i*.08));tone(2093,1.2,'sine',.05,.34,{a:.02});noise(.6,.04,.3,{type:'highpass',f:6000,a:.05});}
 else if(k==='none'){tone(175,.2,'square',.09,0,{lp:900,hold:.15});tone(175,.32,'square',.09,.26,{lp:900,hold:.25});tone(120,.5,'sawtooth',.05,.26,{lp:500});}
 else if(k==='pop'){noise(.18,.08,0,{f:300,to:2600,a:.1});tone(523,.12,'sine',.08,.08);tone(784,.22,'sine',.08,.14);}
 else if(k==='cd')bellT(880,.25,.1,0);
 else if(k==='go'){bellT(1047,.4,.1,0);bellT(1568,.6,.1,.1);}
 else if(k==='deal'){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.16,'triangle',.07,.2+i*.09,{lp:4000}));[262,330,392].forEach(f=>brass(f,.9,.03,.2+6*.09));noise(.5,.04,.2,{type:'highpass',f:7000,to:9000,a:.05});}
 else if(k==='bell'){[0,.16,.32].forEach(t=>{bellT(1320,.4,.12,t);bellT(1760,.35,.07,t+.02);});}
 else if(k==='fire'){noise(.6,.12,0,{f:200,to:3000,a:.25});[392,523,659,784,1047].forEach((f,i)=>tone(f,.14,'sawtooth',.03,.1+i*.05,{lp:3500}));bellT(1568,.7,.08,.38);}
 else if(k==='gold'){[1047,1319,1568,2093,2637].forEach((f,i)=>bellT(f,.8,.08,i*.07));noise(1,.04,0,{type:'highpass',f:7000,a:.1});}
 else if(k==='steal'){[659,622,587,554,523].forEach((f,i)=>tone(f,.18,'triangle',.09,i*.09,{lp:3000}));brass(196,.5,.05,.45);}
 else if(k==='lock'){tone(320,.06,'square',.06,0,{rv:0});tone(210,.09,'square',.06,.06,{rv:0});}
 else if(k==='drum'){for(let i=0;i<16;i++){noise(.07,.1+(i/16)*.12,i*.06,{f:180+(i%2)*60,q:.7,a:.005});}tone(98,.8,'sine',.2,1,{to:60});noise(.9,.12,1,{type:'highpass',f:5000,a:.01});}
 else if(k==='swish'){noise(.22,.07,0,{f:500,to:2600,a:.12});}
 else if(k==='fan'){[[392,0],[392,.15],[392,.3],[523,.45]].forEach(([f,t],i)=>brass(f,i===3?1.4:.16,.06,t));[[523,659,784],[659,784,1047]].forEach((ch,j)=>ch.forEach(f=>brass(f,j?1.6:.5,.035,j?1.05:.45)));
  [1047,1319,1568,2093].forEach((f,i)=>bellT(f,1.2,.05,1.05+i*.08));noise(1.6,.05,1.05,{type:'highpass',f:6000,a:.05});tone(65,1.4,'sine',.18,1.05,{a:.01});}}catch(e){}}
// صوت Claude: يقرأ فقط لما المقدّم الصوتي شغّال، أو لما أحد يضغط «اقرأ السؤال». النص يبقى على الشاشة
function speakNow(lines){
 const t=CAP.tts;if(!t)return Promise.resolve(false);
 const arr=lines.filter(l=>l&&l.text).map(l=>{const o={text:String(l.text).slice(0,900)};if(l.mine)o.language='ar';return o;});
 if(!arr.length)return Promise.resolve(false);
 const run=a=>{try{return Promise.resolve(t.speak(a));}catch(e){return Promise.reject(e);}};
 return run(arr).then(()=>true,e=>{const c=e&&e.code;
  if(c==='not_granted'){CAP.tts=null;if(S){S.voice=false;save();}capChanged();return false;}
  if(c==='invalid_argument'&&arr.some(x=>x.language))return run(arr.map(x=>({text:x.text}))).then(()=>true,()=>false);
  return false;});}
const say=lines=>(S&&S.voice&&CAP.tts)?speakNow(lines):Promise.resolve(false);
function hush(){try{if(CAP.tts&&CAP.tts.stop)CAP.tts.stop();}catch(e){}}
function endVoice(){const w=winner();say([{text:w<0?'تعادل! يحسمها سؤال واحد.':`الفايز ${S.teams[w].name}! مبروك!`,mine:true}]);}
// الافتتاحية: الفريقين وجهًا لوجه ثم العد التنازلي
function playIntro(){
 if(reduced()){dealMode=0;return;}
 const t=S.teams,el=document.createElement('div');el.className='intro';el.setAttribute('role','dialog');el.setAttribute('aria-label','بداية اللعبة');
 el.innerHTML=`<div class="iaw">${awning(true)}</div><div class="vs"><div class="vt a" style="${tcs(0)}"><span class="badge">${esc(ini(t[0].name))}</span><b>${esc(t[0].name)}</b>${S.mode==='buzz'?`<small class="vkey">زر ${BLAB[0]}</small>`:''}</div><div class="vsx">ضد</div><div class="vt b" style="${tcs(1)}"><span class="badge">${esc(ini(t[1].name))}</span><b>${esc(t[1].name)}</b>${S.mode==='buzz'?`<small class="vkey">زر ${BLAB[1]}</small>`:''}</div></div><div class="cnt" aria-live="assertive"></div><p class="skip">اضغطوا في أي مكان للتخطي</p>`;
 document.body.appendChild(el);
 const T=[],seq=['3','2','1','يلا!'];let k=0,over=false;
 const done=()=>{if(over)return;over=true;introSkip=null;T.forEach(clearTimeout);el.classList.add('out');setTimeout(()=>el.remove(),420);dealMode=2;render();snd('deal');setTimeout(()=>{dealMode=0;},1900);};
 const step=()=>{const c=el.querySelector('.cnt');if(!c||over)return;c.innerHTML=`<b>${seq[k]}</b>`;snd(k<3?'cd':'go');k++;T.push(setTimeout(k<seq.length?step:done,k<seq.length?660:760));};
 introSkip=done;el.addEventListener('click',done);
 T.push(setTimeout(step,1050));
 say([{text:`حيّاكم في طازة! ${t[0].name} ضد ${t[1].name}. يلا نبدأ!`,mine:true}]);}
// Claude يكتب فئة على الطلب
const PROMPT=t=>`أنت تكتب أسئلة لعبة «طازة»، لعبة أسئلة جماعية للعائلات والأصدقاء في الخليج.
الفئة التي طلبها اللاعبون: «${t}»
قد تكون اسم مسلسل أو أنمي أو فيلم أو لعبة أو أي موضوع. افهمها كما يفهمها جمهور خليجي.

اكتب 6 أسئلة عن هذه الفئة بالضبط، مرتبة حسب النقاط:
- سؤالان بـ200 نقطة: سهلة يعرفها أي متابع.
- سؤالان بـ400 نقطة: متوسطة.
- سؤالان بـ600 نقطة: صعبة لكن يعرفها عشّاق الفئة.

القواعد:
- اكتب فقط معلومات أنت متأكد منها تمامًا. لا تخمّن اسمًا أو رقمًا أو تاريخًا؛ إذا شككت في معلومة فاتركها واختر غيرها.
- كل سؤال واضح وله جواب واحد صحيح، بعربية بسيطة.
- الجواب قصير: من كلمة إلى أربع كلمات، أو رقم.
- لا يكشف أي سؤال أو معلومة جواب سؤال آخر.
- "n" معلومة قصيرة طريفة بعد الجواب في جملة واحدة، أو نص فارغ.
- المحتوى مناسب للعائلة.
- "name" اسم الفئة كما يعرفه الناس بالعربي، حتى 24 حرفًا.

إذا كانت الفئة غير واضحة، أو لا تعرف عنها ما يكفي لست أسئلة أكيدة، أو غير مناسبة للعائلة، فأرجع فقط:
{"ok":false,"why":"سبب قصير"}

وإلا فأرجع JSON فقط، بدون أي نص قبله أو بعده، بهذا الشكل:
{"ok":true,"name":"...","questions":[{"p":200,"q":"...","a":"...","n":"..."}]}`;
function parseJSON(t){
 const s=String(t||'').replace(/```(?:json)?/gi,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');
 if(a<0||b<=a)return null;try{return JSON.parse(s.slice(a,b+1));}catch(e){return null;}}
function toCat(o,topic){
 if(!o||o.ok!==true||!Array.isArray(o.questions))return null;
 const clean=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
 const qs=o.questions.slice(0,12).map(x=>x&&typeof x==='object'?{p:+x.p||0,q:clean(x.q,260),a:clean(x.a,48),n:clean(x.n,180)}:null).filter(x=>x&&x.q.length>=6&&x.a.length>=1);
 const out=[];[200,400,600].forEach(p=>{qs.filter(x=>x.p===p).slice(0,2).forEach(x=>out.push(x));});
 qs.forEach(x=>{if(out.length<6&&!out.includes(x))out.push(x);});
 if(out.length<6)return null;
 out.sort((a,b)=>a.p-b.p);
 return {id:'ai'+Date.now().toString(36),n:clean(o.name,24)||clean(topic,24),q:out.map((x,i)=>[PTS[i],x.q,x.a,x.n])};}
async function aiMake(topic){
 const s=CAP.sample;if(!s||aiBusy)return;
 topic=String(topic||'').replace(/[\u0000-\u001f«»"]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);aiTopic=topic;
 if(topic.length<2){aiMsg='اكتبوا اسم مسلسل أو موضوع أول.';paintAI();return;}
 aiBusy=true;aiProg=0;aiMsg='';paintAI();applyFind();
 const ctl=typeof AbortController==='function'?new AbortController():null;aiCtl=ctl;
 let cat=null,why='';
 try{
  const r=await s(PROMPT(topic),{modelTier:'complex',signal:ctl?ctl.signal:undefined,onText:x=>{const n=Math.min(6,(String(x&&x.text||'').match(/"a"\s*:/g)||[]).length);if(n!==aiProg){aiProg=n;const el=document.getElementById('aitiles');if(el)el.innerHTML=aiTiles();}}});
  const o=parseJSON(r&&r.text);cat=toCat(o,topic);
  if(!cat)why=o&&o.ok===false?'no':'bad';
 }catch(e){const c=e&&e.code;why=c==='not_granted'?'off':c==='rate_limited'?'slow':(ctl&&ctl.signal.aborted)||(e&&e.name==='AbortError')?'stop':'fail';}
 aiBusy=false;aiCtl=null;
 if(cat){
  S.custom=[cat].concat(S.custom||[]).slice(0,12);reg(cat);
  const room=S.picks.length<6&&!S.picks.includes(cat.id);if(room)S.picks.push(cat.id);
  const who=S.picks.indexOf(cat.id)<3?0:1;
  aiMsg=`جاهزة! <b>«${esc(cat.n)}»</b> انضافت لفئاتكم${room?' وانحسبت من اختيار '+esc(S.teams[who].name):''}.`;aiTopic='';aiFresh=cat.id;S.find='';
 }else{
  if(why==='off'){CAP.sample=null;capChanged();}
  aiMsg=why==='no'?`ما يعرف Claude ما يكفي عن «${esc(topic)}» عشان يكتب 6 أسئلة أكيدة. جرّبوا اسمًا أوضح أو موضوعًا ثانيًا.`:why==='slow'?'كثرت الطلبات على Claude. جرّبوا بعد دقيقة.':why==='stop'||why==='off'?'':why==='bad'?'ما ضبطت الأسئلة هالمرة. جرّبوا مرة ثانية.':'ما وصلنا لـClaude هالمرة. جرّبوا بعد شوي.';
 }
 if(MODE()==='tv'&&S.screen==='pick')render();else save();}
// جوال المقدّم، من جهة الشاشة: غرفة باسم الرمز، والشاشة ترسل حالتها كاملة
const RC={open:1,reveal:1,steal:1,pause:1,cancel:1,life:1,award:1,readq:1,tb:1,tbrev:1,tbaward:1,tbclose:1,spgo:1,bok:1,bno:1,fshow:1,frev:1,fmark:1,fdone:1,mplay:1,fdo:1,fdx:1};
const NEEDQ={reveal:1,steal:1,pause:1,cancel:1,life:1,award:1,readq:1,spgo:1,bok:1,bno:1,mplay:1,fdo:1,fdx:1};
function snapshot(){
 const t=S.teams,o={v:1,scr:S.screen==='vedit'?'pick':S.screen,turn:S.turn,tts:!!CAP.tts,mode:S.mode,
  tm:t.map((x,i)=>({n:x.name,s:x.score,u:LIFE.filter(l=>x.used[l.k]).map(l=>l.k),l:(x.life||LDEF).slice(0,3),k:S.stk.t===i?S.stk.n:0})),
  b:S.picks.filter(id=>byId[id]).map(id=>{const c=byId[id];return {id,n:unesc(c.n),pt:c.q.map(q=>q[0]),p:c.q.map((q,i)=>{const w=S.played[id+':'+i];return w===undefined?9:w;})};})};
 if(S.screen==='board'&&S.cur){const cu=S.cur,c=byId[cu.c],q=c.q[cu.i];
  o.cur={k:cu.c+':'+cu.i,c:unesc(c.n),col:colOf(cu.c),p:q[0],q:unesc(qText(cu,q)),a:ansText(cu,q),m:cu.m?{k:cu.m.k,f:cu.m.f||''}:null,mp:!!cu.mplay,md:!!cu.mdone,n:unesc(q[3]||''),ai:!!c.ai,ph:cu.phase,rev:!!cu.rev,up:!!cu.up,pa:!!cu.paused,dbl:!!cu.dbl,two:!!cu.two,pit:!!cu.pit,trap:!!cu.trap,call:!!cu.call,ggl:!!cu.ggl,gam:!!cu.gam,jail:!!cu.jail,hint:!!cu.hint,ex:!!cu.extra,rem:Math.ceil(Math.max(0,cu.endAt?(cu.endAt-Date.now())/1000:cu.rem)),sp:cu.sp||'',it:!!cu.intro,bz:typeof cu.buzz==='number'?cu.buzz:-1,lk:Array.isArray(cu.lock)?cu.lock.slice(0,2):[false,false],win:typeof cu.win==='number'?cu.win:-1,pl:cu.pl||''};if(cu.m&&cu.m.k==='feud'){o.cur.fa=fdAns(q).map(a=>[unesc(a[0]).slice(0,30),+a[1]||0]);o.cur.fd=(cu.fd||[]).slice(0,8);o.cur.fx=cu.fx||0;}}
 if(S.screen==='final'&&S.fin){const f=S.fin,c=byId[f.c],q=c.q[f.i];o.fin={c:unesc(c.n),ph:f.ph,lk:f.lock.slice(0,2),ok:f.ok.slice(0,2),q:f.ph==='bet'?'':unesc(q[1]),a:unesc(q[2]),n:unesc(q[3]||'').slice(0,160),rem:Math.ceil(Math.max(0,f.endAt?(f.endAt-Date.now())/1000:f.rem)),up:!!f.up};}
 if(S.screen==='end'){const m=mvp();if(m)o.mvp={n:m.n,t:m.t,p:m.p};if(Array.isArray(S.lastFin))o.lf=S.lastFin.map(x=>({b:+x.bet||0,ok:!!x.ok}));}
 if(S.screen==='end'){o.w=winner();if(S.tb){const c=byId[S.tb.c],q=c.q[S.tb.i];o.tb={c:unesc(c.n),p:q[0],q:unesc(q[1]),a:unesc(q[2]),n:unesc(q[3]||''),rev:!!S.tb.rev};}}
 return o;}
const bytes=s=>{try{return new TextEncoder().encode(s).length;}catch(e){return s.length*3;}};
function bcast(force){
 if(!RMr||MODE()!=='tv'||!S)return;
 if(!force&&!rmPeers)return;
 clearTimeout(rmT);
 rmT=setTimeout(()=>{
  if(!RMr)return;try{if(typeof RMr.connected==='function'&&!RMr.connected())return;}catch(e){}
  const d=snapshot();let js=JSON.stringify(d);
  if(bytes(js)>3900&&d.cur){d.cur.n='';js=JSON.stringify(d);}
  if(bytes(js)>3900&&d.cur){d.cur.q=d.cur.q.slice(0,240);js=JSON.stringify(d);}
  if(bytes(js)>3900){d.b.forEach(c=>{c.n=c.n.slice(0,12);});js=JSON.stringify(d);}
  if(!force&&js===rmLast)return;rmLast=js;
  RMr.emit('state',d).catch(()=>{});},force?0:120);}
function rmTick(cu,sec){if(RMr&&rmPeers)try{RMr.emit('tick',{k:cu.c+':'+cu.i,s:sec,ph:cu.phase}).catch(()=>{});}catch(e){}}
function onCmd(m){
 if(!m||m.kind==='agent'||!S||MODE()!=='tv')return;
 const d=m.data;if(!d||typeof d!=='object'||!RC[d.a])return;
 const key=S.cur?S.cur.c+':'+S.cur.i:'';
 if(NEEDQ[d.a]&&(!key||d.q!==key))return;
 if(introSkip)introSkip();
 if(S.menu)S.menu=null;
 const str=(v,n)=>v==null?'':String(v).slice(0,n);
 ACT[d.a]({id:str(d.id,40),i:str(d.i,2),t:str(d.t,2),k:str(d.l,8),v:str(d.v,1)});
 bcast(true);}
async function tvJoin(){
 const r=CAP.room;if(!r||RMr||rmJoining||MODE()!=='tv'||!S)return;
 if(!S.code){S.code=String(1000+Math.floor(Math.random()*9000));save();const el=document.getElementById('rmchip');if(el)el.innerHTML=rmChip();}
 rmJoining=true;
 try{
  const nr=await r.join('taza-'+S.code);
  if(MODE()!=='tv'){nr.leave().catch(()=>{});}
  else{RMr=nr;
   nr.presence({role:'tv'}).catch(()=>{});
   nr.on('cmd',onCmd);
   nr.on('hello',m=>{if(m&&!m.sameTab)bcast(true);});
   nr.onPeers(ch=>{const n=((ch&&ch.peers)||[]).filter(p=>p&&!p.sameTab&&p.kind!=='agent'&&p.presence&&p.presence.role==='remote').length;if(n!==rmPeers){const was=rmPeers;rmPeers=n;paintRm();if(n>was)bcast(true);}});
   bcast(true);}
 }catch(e){if(e&&e.code==='not_permitted'){CAP.room=null;capChanged();}}
 rmJoining=false;}
// جوال المقدّم، من جهة الجوال
function rSetStatus(s){rStatus=s;const el=document.getElementById('rstat');if(el){el.className='rstat '+s;el.textContent=s==='live'?'متصل بالشاشة':s==='wait'?'يدوّر على الشاشة':'غير متصل';}}
async function rConnect(code){
 const r=CAP.room;code=String(code||'').replace(/\D/g,'').slice(0,4);
 if(!r){renderRemote();return;}
 if(code.length!==4){rErr='الرمز 4 أرقام.';renderRemote();return;}
 if(code===rCode&&(RJ||rStatus==='wait'))return;
 if(RJ){const x=RJ;RJ=null;x.leave().catch(()=>{});}
 rCode=code;R=null;rErr='';rStatus='wait';renderRemote();
 try{
  const nr=await r.join('taza-'+code);
  if(MODE()!=='remote'||rCode!==code){nr.leave().catch(()=>{});return;}
  RJ=nr;
  nr.presence({role:'remote'}).catch(()=>{});
  nr.on('state',m=>{const d=m&&m.data;if(!m||m.kind==='agent'||!d||typeof d!=='object'||typeof d.scr!=='string'||!Array.isArray(d.tm))return;R=d;rLastAt=Date.now();rStatus='live';renderRemote();});
  nr.on('tick',m=>{const d=m&&m.data;if(!d||!R)return;if(d.k==='fin'){if(R.fin&&typeof R.fin==='object'){R.fin.rem=Math.max(0,+d.s||0);const el=document.getElementById('rrem');if(el)el.textContent=R.fin.rem;}return;}if(!R.cur||d.k!==R.cur.k)return;R.cur.rem=Math.max(0,+d.s||0);const el=document.getElementById('rrem');if(el)el.textContent=R.cur.rem;});
  try{localStorage.setItem(RCK,code);}catch(e){}
  rHello();
 }catch(e){rStatus='off';rErr=e&&e.code==='not_permitted'?'حسابكم ما يقدر يدخل غرفة اللعبة.':'ما قدرنا نتصل. جرّبوا مرة ثانية.';}
 renderRemote();}
function rHello(){if(RJ)RJ.emit('hello',{}).catch(e=>{if(e&&e.code==='not_permitted'){rErr='حسابكم ما يقدر يتحكّم بهذه اللعبة. افتحوها بنفس حساب الشاشة.';renderRemote();}});}
function rAuto(){if(RJ||MODE()!=='remote')return;let c='';try{c=localStorage.getItem(RCK)||'';}catch(e){}if(/^\d{4}$/.test(c))rConnect(c);else renderRemote();}
function renderRemote(){
 const k=sig(document.activeElement),typing=document.activeElement&&document.activeElement.id==='rcode';
 app.innerHTML=remoteView();
 if(typing){const el=document.getElementById('rcode');if(el){el.focus();const n=el.value.length;try{el.setSelectionRange(n,n);}catch(e){}}}
 else if(k){const f=[...app.querySelectorAll('[data-act]')].find(e=>sig(e)===k);if(f)f.focus({preventScroll:true});}}
function remoteView(){
 const head=`${awning(false)}<header class="rhead"><span class="mlogo qwm" aria-label="QAtch"><span>QA</span>tch</span><span class="rstat ${rStatus}" id="rstat">${rStatus==='live'?'متصل بالشاشة':rStatus==='wait'?'يدوّر على الشاشة':'غير متصل'}</span></header>`;
 const back='<button type="button" class="btn ghost" data-act="tvmode">رجوع: شغّلوا اللعبة على هذا الجهاز</button>';
 if(!CAP.room)return head+`<main class="rwrap"><div class="paper"><h2 class="rtitle">جوال المقدّم</h2><p style="margin:0">${CAPD.room?'التحكّم من الجوال يشتغل لما تفتحون رابط اللعبة وانتم مسجّلين دخول بنفس حساب الشاشة.':'لحظة، نجهّز الاتصال…'}</p>${back}</div></main>`;
 if(!RJ&&rStatus!=='wait')return head+`<main class="rwrap"><div class="paper"><h2 class="rtitle">جوال المقدّم</h2><p class="note">اكتبوا الرمز اللي يطلع فوق لوحة اللعبة على الشاشة. بعدها تشوفون الجواب قبل الكل، وتفتحون الأسئلة وتوزّعون النقاط من هنا.</p>
  <form class="rcf" id="rcf" autocomplete="off"><input id="rcode" class="codein" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="${esc(rDraft||rCode)}" placeholder="0000" aria-label="رمز الشاشة"><button type="submit" class="btn go">اتصلوا بالشاشة</button></form>${rErr?`<p class="timeup" role="alert">${esc(rErr)}</p>`:''}${back}</div></main>`;
 if(!R)return head+`<main class="rwrap"><div class="rnote"><p>ندوّر على الشاشة اللي رمزها</p><p class="bigcode" style="color:var(--mango)">${esc(rCode)}</p><p class="sub">تأكدوا إن اللعبة مفتوحة على الشاشة بنفس الحساب، وإن الرمز هو اللي فوق اللوحة.</p>${rErr?`<p class="timeup" role="alert">${esc(rErr)}</p>`:''}<button type="button" class="btn ghost" data-act="rchange">غيّروا الرمز</button></div></main>`;
 return head+`<main class="rwrap">${rLive()}<button type="button" class="btn ghost sm" data-act="rchange">غيّروا الرمز</button></main>`;}
function rLive(){
 const t=Array.isArray(R.tm)?R.tm.slice(0,2):[],turn=R.turn===1?1:0,nm=i=>esc(t[i]&&t[i].n||'');
 const sc=`<div class="rscore">${[0,1].map(i=>`<div class="${i===turn?'on':''}" style="${tcs(i)}"><span>${nm(i)}</span>${(+(t[i]&&t[i].k)||0)>=2?`<i class="rfire">${icon('flame')}<b class="ltr">${Math.min(99,+t[i].k)}</b></i>`:''}<b>${+(t[i]&&t[i].s)||0}</b></div>`).join('')}</div>`;
 if(R.scr==='board'&&R.cur&&typeof R.cur==='object')return sc+rQ(R.cur,t,turn);
 if(R.scr==='final'&&R.fin&&typeof R.fin==='object')return sc+rFinal(R.fin,t);
 if(R.scr==='board')return sc+`<p class="rturn">الدور على ${nm(turn)}. اختاروا سؤال:</p><div class="rboard">${(Array.isArray(R.b)?R.b.slice(0,6):[]).map((c,k)=>`<section class="rrow" style="--cc:${BC[k%BC.length]}"><h4>${esc(c.n||'')}</h4><div class="rtiles">${(Array.isArray(c.p)?c.p.slice(0,6):[]).map((w,i)=>{const pt=(Array.isArray(c.pt)&&+c.pt[i])||PTS[i];return w===9?`<button type="button" class="rt" data-act="rc" data-a="open" data-id="${esc(c.id)}" data-i="${i}" aria-label="${esc(c.n||'')}، ${pt} نقطة">${pt}</button>`:`<span class="rt ${w===0||w===1?'won':'lost'}" style="${w===0||w===1?tcs(w):''}">${pt}</span>`;}).join('')}</div></section>`).join('')}</div>`;
 if(R.scr==='end'){
  if(R.tb&&typeof R.tb==='object'){const b=R.tb;return sc+`<article class="rq" style="--cc:var(--mango)"><div class="rband"><b>سؤال الحسم: ${esc(b.c||'')}</b><span class="pts">${+b.p||0}</span></div><p class="rqq">${esc(b.q||'')}</p><div class="rans"><small>الجواب يظهر لك بس</small><b>${esc(b.a||'')}</b>${b.n?`<p>${esc(b.n)}</p>`:''}</div><div class="racts">${b.rev?`<span class="lab">مين جاوب صح أول؟</span><div class="two">${[0,1].map(i=>`<button type="button" class="btn team" style="${tcs(i)}" data-act="rc" data-a="tbaward" data-t="${i}">${nm(i)}</button>`).join('')}</div><button type="button" class="btn ghost" data-act="rc" data-a="tbaward" data-t="-1">ولا أحد</button>`:'<button type="button" class="btn dark go" data-act="rc" data-a="tbrev">أظهر الجواب على الشاشة</button><button type="button" class="btn ghost" data-act="rc" data-a="tbclose">رجوع</button>'}</div></article>`;}
  const w=R.w===0||R.w===1?R.w:-1;
  const lf=Array.isArray(R.lf)?R.lf:null,mv=R.mvp&&typeof R.mvp==='object'?R.mvp:null;
  return sc+`<div class="rnote" style="--tc:${w<0?'var(--mango)':TC[w]}"><p>${w<0?'تعادل!':'الفايز'}</p><h2>${w<0?'تعادل':nm(w)}</h2>${lf?`<p class="sub">${[0,1].map(i=>lf[i]?`${nm(i)} راهن بـ${+lf[i].b||0} وجاوب ${lf[i].ok?'صح':'غلط'}`:'').filter(Boolean).join('، ')}</p>`:''}${mv&&(mv.t===0||mv.t===1)?`<p class="sub">نجم اللعبة: ${esc(mv.n||'')} من ${nm(mv.t)}، ${+mv.p||0} نقطة</p>`:''}${w<0?'<button type="button" class="btn go" data-act="rc" data-a="tb">سؤال الحسم</button>':''}</div>`;}
 return sc+`<div class="rnote"><p>${R.scr==='pick'?'الشاشة الحين في اختيار الفئات.':'الشاشة في الصفحة الأولى.'} لما تبدأ اللعبة، يطلع لكم التحكّم هنا.</p></div>`;}
function rQ(cu,t,turn){
 const bz=R.mode==='buzz',nm=i=>esc(t[i]&&t[i].n||''),used=(t[turn]&&Array.isArray(t[turn].u))?t[turn].u:[];
 const col=/^#[0-9a-f]{6}$/i.test(cu.col||'')?cu.col:BC[0],p=+cu.p||0,g=cu.sp==='gold'?2:1;
 const lk=Array.isArray(cu.lk)?cu.lk:[false,false],bzT=cu.bz===0||cu.bz===1?cu.bz:-1,win=cu.win===0||cu.win===1?cu.win:-1;
 const at=bz?(bzT>=0?bzT:lk[0]?1:lk[1]?0:turn):(cu.ph==='main'?turn:1-turn),o=1-turn;
 const spn=cu.sp==='gold'?'خانة ذهبية':cu.sp==='steal'?'خانة السرقة':'';
 const lab=bz?(bzT>=0?'الجرس':cu.ph==='main'?'اختيار':'فرصة الرد'):(cu.ph==='main'?'الدور على':'فرصة الرد');
 const band=`<div class="rband"><b>${esc(cu.c||'')}</b><span class="pts">${p*g}</span>${cu.rev||cu.it?'':`<span class="rrem" id="rrem" role="timer">${Math.max(0,+cu.rem||0)}</span>`}</div>`;
 const mk=cu.m&&typeof cu.m==='object'?cu.m.k:'';
 const fdl=mk==='feud'&&Array.isArray(cu.fa)?`<div class="rfd">${cu.fa.map((a,j)=>{const on=cu.rev||(Array.isArray(cu.fd)&&cu.fd.includes(j));return `<button type="button" class="rfs${on?' on':''}" data-act="rc" data-a="fdo" data-i="${j}"${on?' disabled':''}><span class="fn">${j+1}</span><b>${esc(String(a[0]))}</b><span class="fp">${+a[1]||0}</span></button>`;}).join('')}</div>${cu.rev?'':`<button type="button" class="btn ghost" data-act="rc" data-a="fdx">✕ جواب غلط (${+cu.fx||0} من 3)</button>`}`:'';
 const ans=`<div class="rans"><small>${cu.rev?'الجواب ظاهر على الشاشة':mk==='act'?'ورّوا الكلمة للي بيمثّل بس':mk==='draw'?'ورّوا الكلمة للي بيرسم بس':'الجواب يظهر لك بس'}</small>${mk==='flag'&&FLAGS[cu.m.f]?`<div class="rflag">${flagSVG(cu.m.f)}</div>`:''}<b>${esc(cu.a||'')}</b>${cu.n?`<p>${esc(cu.n)}</p>`:''}${cu.ai?'<p>سؤال كتبه Claude.</p>':''}</div>`;
 const mbtn=mk&&mk!=='flag'&&!FMT[mk]&&!cu.rev?`<button type="button" class="btn ghost" data-act="rc" data-a="mplay"${cu.mp?' disabled':''}>${cu.mp?(mk==='eye'||mk==='vid'?'المقطع شغّال على الشاشة…':'الصوت شغّال على الشاشة…'):(mk==='eye'||mk==='vid'?'شغّلوا المقطع على الشاشة':'شغّلوا الصوت على الشاشة')}</button>`:'';
 if(cu.it)return `<article class="rq" style="--cc:${col}">${band}<div class="rsp"><p>مفاجأة!</p><h3>${spn}</h3></div><p class="rqq">${esc(cu.q||'')}</p>${ans}<div class="racts"><button type="button" class="btn dark go" data-act="rc" data-a="spgo">اعرضوا السؤال على الشاشة</button></div></article>`;
 const life=cu.ph==='main'&&!cu.rev&&bzT<0?`<div class="rlife">${LIFE.filter(l=>(t[turn]&&Array.isArray(t[turn].l)?t[turn].l:LDEF).includes(l.k)).map(l=>{const on=cu[l.k==='time'?'ex':l.k];return `<button type="button" class="lb${on?' on':''}" data-act="rc" data-a="life" data-l="${l.k}"${used.includes(l.k)?' disabled':''}>${icon(l.k)}${l.b}</button>`;}).join('')}</div>`:'';
 let ctr;
 if(cu.rev)ctr=`<div class="racts"><span class="lab">${win>=0?'صح! النقاط من نصيب '+nm(win):'مين جاوب صح؟'}</span><div class="two">${[0,1].map(i=>`<button type="button" class="btn team" style="${tcs(i)}" data-act="rc" data-a="award" data-t="${i}">${nm(i)} <span class="ltr">+${p*g*(i===turn&&cu.dbl?2:1)}</span></button>`).join('')}</div>${win>=0?'':'<button type="button" class="btn ghost" data-act="rc" data-a="award" data-t="-1">ولا أحد</button>'}</div>`;
 else if(bz&&bzT>=0)ctr=`<div class="rbz" style="${tcs(bzT)}"><span>ضغطوا الجرس</span><b>${nm(bzT)}</b></div><div class="racts"><div class="two"><button type="button" class="btn dark go" data-act="rc" data-a="bok">صح</button><button type="button" class="btn ghost" data-act="rc" data-a="bno">غلط</button></div></div>`;
 else ctr=`<div class="racts">${mbtn}${bz?`<p class="rwait">${cu.up?'خلص الوقت.':'بانتظار الجرس…'}${lk[0]!==lk[1]?' '+nm(lk[0]?0:1)+' جاوبوا غلط.':''}</p>`:''}<button type="button" class="btn dark go" data-act="rc" data-a="reveal">أظهر الجواب على الشاشة</button>${!bz&&cu.ph==='main'&&mk!=='near'?`<button type="button" class="btn team" style="${tcs(o)}" data-act="rc" data-a="steal">فرصة الرد: ${nm(o)}</button>`:''}${life}<div class="two">${cu.up?'':`<button type="button" class="btn ghost" data-act="rc" data-a="pause">${cu.pa?'كمّل الوقت':'وقّف الوقت'}</button>`}${R.tts?`<button type="button" class="btn ghost" data-act="rc" data-a="readq">${icon('vol')}اقرأ السؤال</button>`:''}</div><button type="button" class="btn ghost" data-act="rc" data-a="cancel">رجوع للوحة</button></div>`;
 return `<article class="rq" style="--cc:${col}">${band}<p class="rwho" style="${tcs(at)}">${lab}: ${nm(at)}${!bz&&cu.ph==='main'&&cu.pl?' ('+esc(cu.pl)+')':''}${cu.dbl?' (دبل النقاط)':''}${cu.two?' (جوابين)':''}${cu.pit?' (الحفرة)':''}${cu.trap?' (الفخ)':''}${cu.gam?' (يا تصيب يا تخيب)':''}${cu.jail?' (في السجن: '+esc(cu.jail)+')':''}${spn?' ('+spn+')':''}</p><p class="rqq">${esc(cu.q||'')}</p>${fdl||ans}${cu.up&&!bz?'<p class="timeup">خلص الوقت!</p>':''}${ctr}</article>`;}
function rFinal(f,t){
 const nm=i=>esc(t[i]&&t[i].n||''),lk=Array.isArray(f.lk)?f.lk:[],ok=Array.isArray(f.ok)?f.ok:[];
 const band=x=>`<div class="rband"><b>رهان الختام: ${esc(f.c||'')}</b>${x||''}</div>`;
 const ans=`<div class="rans"><small>${f.ph==='rev'?'الجواب ظاهر على الشاشة':'الجواب يظهر لك بس'}</small><b>${esc(f.a||'')}</b>${f.n?`<p>${esc(f.n)}</p>`:''}</div>`;
 if(f.ph==='bet')return `<article class="rq" style="--cc:var(--mango)">${band()}<p class="rqq">الفرق تكتب رهاناتها على الشاشة.</p><div class="racts">${[0,1].map(i=>`<p class="rlock" style="${tcs(i)}">${nm(i)}: ${lk[i]?'قفّلوا الرهان':'يكتبون الحين'}</p>`).join('')}${lk[0]&&lk[1]?'<button type="button" class="btn dark go" data-act="rc" data-a="fshow">اعرضوا السؤال</button>':''}</div></article>`;
 if(f.ph==='q')return `<article class="rq" style="--cc:var(--mango)">${band(`<span class="rrem" id="rrem" role="timer">${Math.max(0,+f.rem||0)}</span>`)}<p class="rqq">${esc(f.q||'')}</p>${ans}${f.up?'<p class="timeup">خلص الوقت!</p>':''}<div class="racts"><button type="button" class="btn dark go" data-act="rc" data-a="frev">أظهر الجواب على الشاشة</button></div></article>`;
 return `<article class="rq" style="--cc:var(--mango)">${band()}<p class="rqq">${esc(f.q||'')}</p>${ans}<div class="racts"><span class="lab">مين جاوب صح؟</span>${[0,1].map(i=>`<div class="rfm"><b>${nm(i)}</b><div class="two">${['1','0'].map(v=>`<button type="button" class="btn ${ok[i]===(v==='1')?'dark':'ghost'}" data-act="rc" data-a="fmark" data-t="${i}" data-v="${v}">${v==='1'?'صح':'غلط'}</button>`).join('')}</div></div>`).join('')}<button type="button" class="btn go" data-act="rc" data-a="fdone"${ok[0]==null||ok[1]==null?' disabled':''}>احسبوا النتيجة</button></div></article>`;}


// شرح سريع للمقدّم: يطلع أول مرة بس، ويرجع من القائمة
let TOUR=-1;const TOURK='taza-tour';
const TSTEPS=[
 {ic:'smile',h:'هلا في طازة',b:'سمّوا الفريقين، وكل فريق يختار 3 وسائل مساعدة من 11. بعدها اضغطوا «التالي: اختاروا الفئات» وكل فريق ياخذ 3 فئات.'},
 {ic:'game',h:'على اللوحة',b:'الفريق اللي عليه الدور يختار مربع. لما تبون الجواب اضغطوا <kbd>مسافة</kbd>، وبعدها <kbd>1</kbd> أو <kbd>2</kbd> للفريق اللي جاوب صح، أو <kbd>0</kbd> إذا ما أحد جاوب. <kbd>Esc</kbd> يرجعكم للوحة.'},
 {ic:'phone',h:'جوال المقدّم',b:'افتحوا الرابط في جوال المقدّم واضغطوا «هذا جوال المقدّم»، واكتبوا الرمز اللي فوق اللوحة. يشوف الجواب قبل الكل، ويفتح الأسئلة ويوزّع النقاط من الجوال.'}];
const FSTEPS_T=[
 {ic:'chat',h:'وش قالوا الناس',b:'اللعبة هي الحكم: الأجوبة مخفية على اللوحة، وما فيه زر يكشفها. تكتبون الجواب، واللعبة تقرر إذا كان على اللوحة. 6 جولات، والنقاط تكبر: عادي، ثم دبل، ثم تربل.'},
 {ic:'game',h:'المواجهة',b:'لاعب من كل فريق قدّام الشاشة. أول واحد يضغط الجرس (أو زر <kbd>L</kbd> و<kbd>A</kbd>) يكتب جوابه. الجواب الأول على اللوحة يحسمها، وغيره لازم يتحدّاه الفريق الثاني بجواب أعلى.'},
 {ic:'cross',h:'الجولة',b:'الفريق الفايز يلعب الجولة أو يمرّرها. كل لاعب بدوره عنده 20 ثانية. جواب مو على اللوحة، أو مكرر، أو خلص الوقت = ✕. ثلاث ✕ والفريق الثاني يسرق بجواب واحد.'},
 {ic:'crown',h:'الجولة السريعة',b:'بعد آخر جولة، الفريق المتقدّم يلعب بلاعبين و5 أسئلة. الثاني يبعد عن الشاشة لين يجي دوره. إذا جمعوا 200 نقطة ياخذون +300.'}];
const FSTEPS_S=[
 {ic:'chat',h:'وش قالوا الناس',b:'الأجوبة مخفية على اللوحة، وتجاوبون بصوت عالي بدون كتابة. واحد منكم يكون المقدّم: لما أحد يقول جواب موجود يضغط مكانه، ولو مو موجود يضغط ✕. 6 جولات، والنقاط تكبر: عادي، ثم دبل، ثم تربل.'},
 {ic:'game',h:'المواجهة',b:'لاعب من كل فريق قدّام الشاشة. أول واحد يضغط الجرس (أو زر <kbd>L</kbd> و<kbd>A</kbd>) يقول جوابه، والمقدّم يضغطه على اللوحة. الجواب الأعلى ياخذ الجولة.'},
 {ic:'cross',h:'الجولة',b:'الفريق الفايز يلعب الجولة أو يمرّرها. كل لاعب بدوره يقول جواب في 20 ثانية. جواب مو على اللوحة أو خلص الوقت = ✕. ثلاث ✕ والفريق الثاني يتشاور ويسرق بجواب واحد.'},
 {ic:'phone',h:'المقدّم',b:'أحسن شي المقدّم يفتح «جوال المقدّم» من القائمة: يشوف الأجوبة في جواله بروحه، ويضغطها والشاشة تكشفها قدّام الكل.'},
 FSTEPS_T[3]];
const FSTEPS=FSTEPS_T;
const tSteps=()=>isFeud()?(feudTap()?FSTEPS_S:FSTEPS_T):TSTEPS,tKey=()=>isFeud()?TOURK+'-feud':TOURK;
function tourView(){const ST=tSteps();if(TOUR<0||TOUR>=ST.length)return '';const t=ST[TOUR],last=TOUR===ST.length-1;
 return `<div class="ov sheet tour" role="dialog" aria-modal="true" aria-labelledby="tourh"><div class="card"><div class="qbody"><span class="tico">${icon(t.ic)}</span><h3 class="tstep" id="tourh">${t.h}</h3><p class="tbody">${t.b}</p><div class="tdots" aria-hidden="true">${ST.map((x,i)=>`<i class="${i===TOUR?'on':''}"></i>`).join('')}</div><div class="row" style="justify-content:space-between"><button type="button" class="btn ghost" data-act="tskip">${last?'إغلاق':'تخطّوا الشرح'}</button><button type="button" class="btn ${last?'go':'dark'}" data-act="tnext">${last?'يلا نلعب':'التالي'}</button></div><p class="note" style="margin:12px 0 0">${TOUR+1} من ${ST.length}</p></div></div></div>`;}
function tourDone(){TOUR=-1;try{localStorage.setItem(tKey(),'1');}catch(e){}}
// مشاركة فئة: رمز نصّي ينلصق في جهاز ثاني (الرابط نفسه ما يمر من داخل صفحة اللعبة)
const SHP='TAZA1:';
function b64e(t){return btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function b64d(t){t=String(t).replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return decodeURIComponent(escape(atob(t)));}
function shareCode(x){return SHP+b64e(JSON.stringify({ok:true,name:x.n,questions:x.q.map(r=>({p:+r[0]||0,q:r[1],a:r[2],n:r[3]||''}))}));}
let shOut='',impOpen=false;
function shareBox(){if(!S.custom||!S.custom.length)return '';
 return `<div class="shr"><span class="lab">شاركوا فئة مع ربعكم:</span>${S.custom.slice(0,6).map(x=>`<button type="button" class="chip" data-act="share" data-id="${esc(x.id)}">${icon('copy')} ${esc(x.n)}</button>`).join('')}</div>${shOut?`<textarea class="shcode" id="shcode" readonly aria-label="رمز الفئة">${esc(shOut)}</textarea>`:''}`;}
function impBox(){return `<details class="imp"${impOpen?' open':''}><summary>عندكم رمز فئة من أحد؟</summary><form id="impf" autocomplete="off"><textarea id="impin" placeholder="الصقوا الرمز هنا (يبدأ بـ TAZA1:)" aria-label="رمز الفئة"></textarea><button type="submit" class="btn dark">أضيفوا الفئة</button></form></details>`;}
function impCat(raw){
 impOpen=true;raw=String(raw||'').trim();const i=raw.indexOf(SHP);
 if(i<0){OWNMSG='هذا مو رمز فئة من طازة. الرمز يبدأ بـ TAZA1:';paintAI();return;}
 let o=null;try{o=JSON.parse(b64d(raw.slice(i+SHP.length).replace(/[^A-Za-z0-9_-]/g,'')));}catch(e){o=null;}
 const cat=o&&toCat(o,o.name||'');
 if(!cat){OWNMSG='ما قدرنا نقرأ الرمز. تأكدوا إنكم نسختوه كامل.';paintAI();return;}
 if((S.custom||[]).some(x=>x.n===cat.n&&x.q[0]&&x.q[0][1]===cat.q[0][1])){OWNMSG=`فئة «${esc(cat.n)}» موجودة عندكم من قبل.`;paintAI();return;}
 impOpen=false;S.custom=[cat].concat(S.custom||[]).slice(0,12);reg(cat);
 const room=S.picks.length<6&&!S.picks.includes(cat.id);if(room)S.picks.push(cat.id);
 OWNMSG=`انضافت فئة <b>«${esc(cat.n)}»</b>${room?' وانحسبت من اختياركم':''}.`;aiFresh=cat.id;S.find='';save();render();}


// المقدّم التلقائي: الفريق يكتب جوابه، واللعبة تحكم (مطابقة محلية، وClaude إذا الجواب قريب أو بصيغة ثانية)، وتوزّع النقاط وتمشي لحالها
const HONOR={act:1,draw:1,list:1,ord:1};
let AJ=null,aDraft='';
const AN=t=>String(t==null?'':t).replace(/<[^>]*>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^ء-ي0-9a-z\s]/gi,' ').toLowerCase().replace(/\s+/g,' ').trim();
const ANW=t=>AN(t).split(' ').map(w=>w.length>3?w.replace(/^(وال|بال|فال|كال|لل|ال)/,''):w).filter(Boolean).join(' ');
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let pr=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(pr[j]+1,cur[j-1]+1,pr[j-1]+(a[i-1]===b[j-1]?0:1));pr=cur;}return pr[n];}
function alts(a){a=unesc(String(a||''));const out=[a];a.split(/\s*(?:\/|،|,|؛|\(|\)|\s+أو\s+|\s+و\s+)\s*/).forEach(x=>{if(x&&x.trim())out.push(x.trim());});return out;}
function judgeLocal(inp,ans){const x=ANW(inp);if(!x)return 'no';let best='no';
 for(const al of alts(ans)){const y=ANW(al);if(!y)continue;
  if(x===y)return 'yes';
  if(/^\d+$/.test(y.replace(/\s/g,''))||/^\d+$/.test(x.replace(/\s/g,''))){if(x.replace(/\D/g,'')&&x.replace(/\D/g,'')===y.replace(/\D/g,''))return 'yes';continue;}
  if(y.length>=4&&x.includes(y))return 'yes';
  if(x.length>=4&&y.includes(x)&&x.length>=y.length*.6)return 'yes';
  const sim=1-lev(x,y)/Math.max(x.length,y.length);if(sim>=.82)return 'yes';if(sim>=.5)best='maybe';}
 return best;}
async function judgeAI(q,ans,inp){const s=CAP.sample;if(!s)return null;
 const P=`أنت حَكَم في لعبة أسئلة عربية للجمعات.\nالسؤال: «${unesc(q).slice(0,300)}»\nالجواب الصحيح: «${unesc(ans).slice(0,120)}»\nجواب الفريق: «${String(inp).slice(0,120)}»\nهل جواب الفريق صحيح أو مقبول؟ اقبله إذا كان نفس الشيء بصيغة ثانية أو لهجة أو اسم آخر معروف أو فيه خطأ إملائي بسيط. ارفضه إذا كان ناقص بشكل يغيّر المعنى أو شيء ثاني.\nرد بكلمة وحدة فقط: نعم أو لا.`;
 try{const r=await Promise.race([s(P,{}),new Promise(res=>setTimeout(()=>res(null),9000))]);const t=String(r&&r.text||'');if(/نعم|yes/i.test(t))return true;if(/(^|\s)لا($|\s|\.)|no/i.test(t))return false;}catch(e){}
 return null;}
async function feudAI(q,list,inp){const s=CAP.sample;if(!s)return -1;
 const P=`لعبة «وش قالوا الناس». السؤال: «${unesc(q)}»\nالأجوبة على اللوحة:\n${list.map((a,i)=>(i+1)+'. '+unesc(a[0])).join('\n')}\nجواب الفريق: «${String(inp).slice(0,80)}»\nأي رقم من الأجوبة يطابق جواب الفريق بالمعنى؟ رد برقم واحد فقط، أو 0 إذا ما يطابق أي واحد.`;
 try{const r=await Promise.race([s(P,{}),new Promise(res=>setTimeout(()=>res(null),9000))]);const m=String(r&&r.text||'').match(/\d+/);if(m){const n=+m[0];return n>=1&&n<=list.length?n-1:-1;}}catch(e){}
 return -1;}
const autoOn=()=>S.host==='auto'||isFeud();
// «وش قالوا الناس؟» بدون كتابة: يقولون الجواب بصوت عالي، والمقدّم يضغطه على اللوحة أو من جواله
const feudTap=()=>isFeud()&&S.host!=='auto';
const autoAt=cu=>cu.phase==='main'?S.turn:1-S.turn;
function autoAward(key,t,ms){setTimeout(()=>{const x=S.cur;if(x&&x.c+':'+x.i===key&&x.rev)ACT.award({t:String(t)});},ms||2600);}
function autoRight(cu,t){const key=cu.c+':'+cu.i;cu.win=t;cu.fb='';ACT.reveal();say([{text:'صح! '+S.teams[t].name,mine:true}]);autoAward(key,t);}
function autoWrong(cu,t,said){const key=cu.c+':'+cu.i;snd('none');cu.fb=`«${esc(said)}» غلط`;
 if(cu.phase==='main'&&!(cu.m&&cu.m.k==='near')){cu.paused=false;say([{text:'غلط. فرصة الرد لـ'+S.teams[1-S.turn].name,mine:true}]);ACT.steal();}
 else{ACT.reveal();say([{text:'غلط. ولا أحد ياخذ النقاط',mine:true}]);autoAward(key,-1);}}
function autoBox(cu,q){const t=autoAt(cu),k=qk(q),nm=esc(S.teams[t].name);
 const fb=cu.fb?`<p class="afb" role="status">${cu.fb}</p>`:'';
 if(AJ&&AJ.key===cu.c+':'+cu.i)return fb+`<div class="aj" style="${tcs(t)}" role="status"><span class="spin" aria-hidden="true"></span>نشوف جواب ${nm}: «${esc(AJ.said)}»…</div>`;
 if(cu.up)return fb;
 if(k==='tf')return fb+`<div class="abox" style="${tcs(t)}"><span class="alab">جواب ${nm}:</span><div class="two"><button type="button" class="btn team" data-act="atf" data-v="1">صح</button><button type="button" class="btn team" data-act="atf" data-v="0">غلط</button></div></div>`;
 if(k==='near')return fb+`<div class="abox"><span class="alab">كل فريق يكتب رقمه، وبعدها اكشفوا الجواب واختاروا الأقرب.</span></div>`;
 if(HONOR[k])return fb+`<div class="abox" style="${tcs(t)}"><span class="alab">${k==='list'?'عدّوها':'خمّنوها'}؟ (${nm})</span><div class="two"><button type="button" class="btn team" data-act="ahon" data-v="1">${icon('check')}صح</button><button type="button" class="btn ghost" data-act="ahon" data-v="0">${icon('cross')}ما قدرنا</button></div></div>`;
 return fb+`<form class="abox aform" id="aaf" autocomplete="off" style="${tcs(t)}"><label class="alab" for="aain">${k==='feud'?'وش قالوا '+nm+'؟':'جواب '+nm}</label><div class="arow"><input id="aain" class="ain" maxlength="80" value="${esc(aDraft)}" placeholder="${k==='feud'?'اكتبوا جواب من اللوحة':'اكتبوا الجواب هنا'}" enterkeyhint="send"><button type="submit" class="btn team">جاوبوا</button></div></form>`;}
async function autoSubmit(raw){
 const cu=S.cur;if(!cu||cu.rev||cu.intro||AJ||!autoOn())return;const said=String(raw||'').replace(/\s+/g,' ').trim().slice(0,80);if(!said)return;
 const c=byId[cu.c],q=c.q[cu.i],k=qk(q),key=cu.c+':'+cu.i,t=autoAt(cu);aDraft='';
 if(k==='feud'&&fdOn(cu)){if(cu.wait||cu.phase==='face')return;const L=fdAns(q);let i=fdMatch(said,L);
  if(i<0&&CAP.sample){stopTimer();AJ={key,said};render();i=await feudAI(q[1],L,said);AJ=null;const x=S.cur;if(!x||x.c+':'+x.i!==key||x.rev){render();return;}}
  const x=S.cur,r=x.fd||[];try{sbJudgeLog('feud',x.c,q[1],L.map(y=>y[0]).join(' | '),said,i>=0?'yes':'no');}catch(e){}
  if(x.phase==='steal'){if(i>=0&&!r.includes(i)){x.fd=r.concat([i]);x.fdt=Date.now();x.fb='';fdEnd(x,1-S.turn,'steal');}else{x.fb=i>=0?`«${esc(said)}» انقالت من قبل`:`«${esc(said)}» مو على اللوحة`;fdEnd(x,S.turn,'steal-fail');}return;}
  if(i>=0&&r.includes(i)){fdStrike(x,`«${esc(said)}» انقالت من قبل`);return;}
  if(i>=0){fdHit(x,i);return;}
  fdStrike(x,`«${esc(said)}» مو على اللوحة`);return;}
 if(k==='feud'){const L=fdAns(q),r=cu.fd||[];let i=-1;
  for(let j=0;j<L.length;j++){if(judgeLocal(said,L[j][0])==='yes'){i=j;break;}}
  if(i<0){stopTimer();AJ={key,said};render();i=await feudAI(q[1],L,said);AJ=null;const x=S.cur;if(!x||x.c+':'+x.i!==key||x.rev){render();return;}x.paused=false;}
  const x=S.cur;
  if(i>=0&&r.includes(i)){x.fb=`«${esc(said)}» انقالت من قبل`;snd('none');render();startTimer();return;}
  if(x.phase==='steal'){const ok=i>=0;if(ok){x.fd=(x.fd||[]).concat([i]);}x.fb=ok?'':`«${esc(said)}» مو على اللوحة`;x.win=ok?t:S.turn;ACT.reveal();autoAward(key,ok?t:((x.fd||[]).length?S.turn:-1));return;}
  if(i>=0){x.fb='';ACT.fdo({i:String(i)});if(S.cur&&S.cur.rev){S.cur.win=t;autoAward(key,t);}else{render();startTimer();}return;}
  x.fb=`«${esc(said)}» مو على اللوحة`;ACT.fdx();render();if(!(x.fx>=3))startTimer();return;}
 const a=cu.gen&&cu.gen.a!=null?cu.gen.a:q[2];
 let v=judgeLocal(said,a+(q[5]&&q[5].alt?' / '+q[5].alt:''));try{sbJudgeLog('taza',cu.c,q[1],a,said,v);}catch(e){}
 if(v!=='yes'&&CAP.sample){stopTimer();AJ={key,said};render();const r=await judgeAI(qText(cu,q),a,said);AJ=null;const x=S.cur;if(!x||x.c+':'+x.i!==key||x.rev){render();return;}
  if(r===true)v='yes';else if(r===false)v='no';}
 const x=S.cur;if(!x||x.c+':'+x.i!==key||x.rev)return;
 if(v==='yes')return autoRight(x,t);
 if(v==='maybe'){x.fb=`«${esc(said)}» قريب. شوفوا الجواب وقرّروا بنفسكم`;x.said=said;ACT.reveal();return;}
 autoWrong(x,t,said);}
function autoTimeUp(cu){if(!autoOn()||!cu||cu.rev)return;const key=cu.c+':'+cu.i;setTimeout(()=>{const x=S.cur;if(!x||x.c+':'+x.i!==key||x.rev||AJ)return;
 if(x.m&&x.m.k==='feud'){ACT.reveal();autoAward(key,(x.fd||[]).length?S.turn:-1);return;}
 if(x.m&&(x.m.k==='near'||HONOR[x.m.k]))return;
 ACT.reveal();autoAward(key,-1,3000);},1400);}


// شاشة البداية: قبل أي تسجيل، تختارون اللعبة
let GSEL=false;
const isFeud=()=>S&&S.game==='feud';
const fdMult=q=>FDM[TIER(+q[0]||200)]||1;
const fdBank=cu=>{const q=byId[cu.c]&&byId[cu.c].q[cu.i];if(!q)return 0;const L=fdAns(q);return (cu.fd||[]).reduce((t,j)=>t+(L[j]?+L[j][1]||0:0),0)*fdMult(q);};
function launcher(){
 const nFeud=(byId.fdg&&byId.fdg.q.length)||0;
 return `<main class="launch qsite" aria-labelledby="lh">${qnav('launch')}${ntBanner()}${spBanner('launch')}
 <section class="qhero v3" aria-labelledby="lh"><div class="qhin">
  <h1 class="qh1" id="lh">وش تلعبون <span>الليلة؟</span></h1>
  <p class="qhs">${esc(BRAND.tag&&BRAND.tag!=='وش تلعبون الليلة؟'?BRAND.tag+' ':'')}أربع ألعاب لفريقين على شاشة وحدة. اختاروا وحدة وابدأوا.</p>
  ${!PREVIEW&&!freeAll()&&!paid()&&freeLeft()?'<p class="qfree">أول لعبة عليكم مجانية، وتختارون الفئات اللي تبونها</p>':''}</div></section>
 <section class="qsec qgames" id="games" aria-label="الألعاب">${vsBand()}${contChip()}<div class="lcards">
  ${GCFG.taza.off?'':`<button type="button" class="lcard ltaza" data-act="pickgame" data-g="taza"><span class="lart" aria-hidden="true">${[200,200,400,400,600,600].map(p=>`<i>${p}</i>`).join('')}</span><b>${esc(GCFG.taza.n)}</b><span class="lsh">لوحة فئات وأسئلة 200 لين 600</span><span class="ld">${GCFG.taza.d?esc(GCFG.taza.d):`لوحة أسئلة: كل فريق يختار 3 فئات من ${NC} فئة، من المسلسلات والكورة لين عُمان والألغاز.`}</span><span class="lgo">العبوا<span class="lgn"> ${esc(GCFG.taza.n)}</span></span></button>`}
  ${GCFG.feud.off?'':`<button type="button" class="lcard lfeud" data-act="pickgame" data-g="feud"><span class="lart" aria-hidden="true">${[1,2,3,4,5,6].map(n=>`<i><em>${n}</em></i>`).join('')}</span><b>${esc(GCFG.feud.n)}</b><span class="lsh">خمّنوا أكثر شي قاله الناس</span><span class="ld">${GCFG.feud.d?esc(GCFG.feud.d):`سألنا ${SURVEY} شخص… وانتو خمّنوا وش قالوا. 6 جولات، ونقاطكم على قد الأجوبة اللي تلقونها، والجولات الأخيرة دبل وتربل.`}</span><span class="lgo">العبوا<span class="lgn"> ${esc(GCFG.feud.n)}</span></span></button>`}
  ${GCFG.hrf.off?'':`<button type="button" class="lcard lhrf" data-act="pickgame" data-g="hrf"><span class="lart" aria-hidden="true">${['ح','ر','و','ف','ع','م','ب','ق'].map((x,i)=>`<i class="${i===1||i===4?'a':i===6?'b':''}">${x}</i>`).join('')}</span><b>${esc(GCFG.hrf.n)}</b><span class="lsh">خذوا الحروف ووصّلوا طريقكم</span><span class="ld">${GCFG.hrf.d?esc(GCFG.hrf.d):'لوحة حروف سداسية: كل حرف وراه سؤال جوابه يبدأ فيه. جاوبوا وخذوا الخلايا، وأول فريق يوصّل بين جهتيه يفوز.'}</span><span class="lgo">العبوا<span class="lgn"> ${esc(GCFG.hrf.n)}</span></span></button>`}
  ${GCFG.top.off?'':`<button type="button" class="lcard ltop" data-act="pickgame" data-g="top"><span class="lart" aria-hidden="true">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<i class="${n===1?'a':n===10?'b':''}">${n}</i>`).join('')}</span><b>${esc(GCFG.top.n)}</b><span class="lsh">اكشفوا القائمة المخفية</span><span class="ld">${GCFG.top.d?esc(GCFG.top.d):'قائمة مخفية من 10، مثل «أطول 10 أنهار» أو «أطول 10 سور». الفريقين يتناوبون يخمّنون عناصرها، والأصعب نقاطه أكثر.'}</span><span class="lgo">العبوا<span class="lgn"> ${esc(GCFG.top.n)}</span></span></button>`}
 </div>
 <nav class="qquick v3" aria-label="روابط سريعة">${DAILY_OFF?'':`<button type="button" class="qchip2 t-daily" data-act="daily"><span class="qti">${icon('flame')}</span><b>تحدي اليوم</b><small>${dDone()?'خلّصتوه اليوم':'7 أسئلة، مجاني'}</small></button>`}<button type="button" class="qchip2 t-mine" data-act="mygopen"><span class="qti">${icon('list')}</span><b>ألعابي</b><small>سجلكم وفئاتكم</small></button>${WEB&&!PREVIEW?`<button type="button" class="qchip2 t-plans" data-act="pwopen"><span class="qti">${icon('crown')}</span><b>الباقات</b><small>${paid()?'شغّالة':'ألعاب أو سهرة كاملة'}</small></button>`:''}</nav></section>
 ${!STORE&&!PREVIEW&&!GIFT_OFF?giftBand():''}
 ${STORE?(packs().length?'<section class="qsec"><p class="lacc"><button type="button" class="btn go sm" data-act="pkopen">الحزم والفئات الجديدة</button></p></section>':''):`<section class="qsec" aria-labelledby="levh"><h2 class="qpill" id="levh">رمز فعالية</h2><form class="evf" id="evf" autocomplete="off"><label for="evcode">عندكم رمز من مسابقة أو مناسبة؟ اكتبوه هني.</label><div class="arow"><input id="evcode" class="ain ltr" maxlength="8" placeholder="ABC12" autocapitalize="characters"><button type="submit" class="btn ghost">ادخلوا</button></div><p id="evmsg" class="evmsg" role="alert" hidden></p></form></section>`}
 ${qfoot(nFeud)}</main>`;}
// v66: «كمّلوا لعبتكم» فوق الألعاب لو فيه لعبة طازة/وش قالوا ناقصة
function contChip(){try{const np=Object.keys(S.played||{}).length;if(!(S.picks&&S.picks.length===6&&np&&np<TOT()))return '';const g=isFeud()?'وش قالوا الناس؟':'طازة';
 return `<button type="button" class="qcont" data-act="mygresume"><span class="qti">${icon('list')}</span><span><b>كمّلوا لعبتكم</b><small>${esc(g)}: ${np} من ${TOT()}</small></span><i aria-hidden="true">‹</i></button>`;}catch(e){return '';}}
function qnav(where){const sup=BRAND.sup&&!STORE?BRAND.sup:'';
 return `<header class="qnav"><button type="button" class="qnb" data-act="${where==='launch'?'evtop':'tolaunch'}" aria-label="QAtch، الصفحة الأولى"><span class="qicon sm" aria-hidden="true"><b>QA</b></span><span class="qwm"><span>QA</span>tch</span></button>
 <nav class="qnl" aria-label="القائمة">${where!=='launch'?'<button type="button" class="qlk" data-act="tolaunch">العب</button>':'<button type="button" class="qlk on" data-act="evtop">العب</button>'}<button type="button" class="qlk${where==='daily'?' on':''}" data-act="daily">تحدي اليوم</button><button type="button" class="qlk${where==='myg'?' on':''}" data-act="mygopen">ألعابي</button>${WEB&&!PREVIEW?'<button type="button" class="qlk" data-act="pwopen">الباقات</button>':''}${sup?`<a class="qlk" href="${esc(sup)}" target="_blank" rel="noopener">تواصل معنا</a>`:''}</nav>
 <span class="qend">${balChip()}${WEB&&!PREVIEW?`<button type="button" class="qacc${SBS?' in':''}" data-act="acc">${SBS?`<span class="qav" aria-hidden="true">${icon('smile')}</span>حسابي`:'تسجيل الدخول'}</button>`:''}</span></header>`;}
const SUPMAIL='info@qatch1.app';
function qfoot(nFeud){const L=STORE?[]:BRAND.links,wa=String(BRAND.sup||SUPWA),isWa=/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(wa);
 const mailIc='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 return `<footer class="qfoot"><div class="qfr"><div class="qfb"><span class="qicon sm" aria-hidden="true"><b>QA</b></span><span class="qwm"><span>QA</span>tch</span></div>
 <div class="qfc" aria-label="تواصلوا معنا"><a class="qfbtn" href="${esc(wa)}" target="_blank" rel="noopener">${icon('chat')}<span>${isWa?'واتساب الدعم':'الدعم والتواصل'}</span></a><button type="button" class="qfbtn" data-act="mailopen">${mailIc}<span>راسلونا بالإيميل</span></button></div></div>
 <nav class="qfl" aria-label="روابط">${WEB&&!PREVIEW?'<a href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a><a href="terms.html" target="_blank" rel="noopener">شروط الاستخدام</a>'+(STORE?'':'<a href="refund.html" target="_blank" rel="noopener">سياسة الاسترجاع</a><a href="pricing.html" target="_blank" rel="noopener">الأسعار</a>'):''}${L.map(l=>`<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.n)}</a>`).join('')}${isOwn===true&&!STORE?'<button type="button" class="alink" data-act="toadmin">مركز التحكم</button>':''}${!STORE?`<span class="qstores">${icon('phone')}قريباً على App Store وGoogle Play</span>`:''}</nav>
 <p class="note lfoot">${NQ.toLocaleString('en')} سؤال في 4 ألعاب. أجوبة «وش قالوا الناس؟» ونقاطها تقديرية للعب، مو من استبيان حقيقي.</p>${STORE?'':`<p class="qen" dir="ltr" lang="en">QAtch is an Arabic party trivia game for families and friends: four team games played on one shared screen. Your first game is free; game bundles from $3.99 are one-time payments processed by Paddle.com, our Merchant of Record. <a href="pricing.html">Pricing</a> · <a href="terms.html">Terms of service</a> · <a href="privacy.html">Privacy policy</a> · <a href="refund.html">Refund policy</a> · <a href="mailto:info@qatch1.app">info@qatch1.app</a></p>`}<p class="qcopy" dir="ltr">© 2026 QAtch${STORE?'':' · operated by MOAHMMED BADAR SHAABIN ALI BAIT RASHID, sole trader, Oman'}</p></footer>`;}
function feudRounds(){const id='fdg',c=byId[id];if(!c)return '';const t=S.teams;
 return `<div class="fdrounds">${c.q.map((q,i)=>{const w=S.played[id+':'+i],m=fdMult(q),lab=`الجولة ${i+1}`;
  if(w===undefined)return `<button type="button" class="fdr" data-act="open" data-id="${id}" data-i="${i}" style="--i:${i}" aria-label="${lab}، النقاط ×${m}"><span class="fdrn">${lab}</span><b dir="ltr">×${m}</b><span class="fdrs">${m===1?'نقاط عادية':m===2?'دبل':'تربل'}</span></button>`;
  const g=S.fdg&&S.fdg[i]||0;return w<0?`<span class="fdr lost" style="--i:${i}"><span class="fdrn">${lab}</span><b>0</b><span class="fdrs">ولا أحد</span></span>`:`<span class="fdr won" style="--i:${i};${tcs(w)}"><span class="fdrn">${lab}</span><b class="ltr">+${g}</b><span class="fdrs">${esc(t[w].name)}</span></span>`;}).join('')}</div>`;}


// وش قالوا الناس: المواجهة في بداية كل جولة، والجولة السريعة في النهاية
let FM_GOAL=200,FM_PRIZE=300,FM_T=[20,25];
function faceWinner(f){if(f[0]===0)return 0;if(f[1]===0)return 1;if(f[0]===null||f[1]===null)return null;if(f[0]<0&&f[1]<0)return -1;if(f[0]<0)return 1;if(f[1]<0)return 0;return f[0]<f[1]?0:1;}
// v25: وش قالوا الناس بنظام حقيقي. اللعبة هي الحكم: الأجوبة مخفية، والجواب ينكتب وينحكم، وما فيه زر يكشف اللوحة.
let FD_T=20,FACE_T=10,FD_STEAL=30;
const fdOn=cu=>!!(cu&&isFeud()&&cu.m&&cu.m.k==='feud');
const fdTotal=cu=>cu.phase==='face'?FACE_T:cu.phase==='steal'?FD_STEAL:FD_T;
const fdPl=(t,n)=>{const p=S.players[t];return p&&p.length?p[((n%p.length)+p.length)%p.length]:'';};
const fdStep=t=>Math.max(1,Math.ceil(((S.players[t]||[]).length)/6)),facePl=(cu,t)=>fdPl(t,cu.i*fdStep(t)+(cu.fr||0));
const ansPl=cu=>fdPl(S.turn,cu.i*fdStep(S.turn)+1+(cu.ap||0));
function fdRules(){const tp=feudTap(),say=tp?'يقول جوابه بصوت عالي':'يكتب جوابه';return glenSeg()+`<div class="fld" role="radiogroup" aria-label="طريقة الجواب">طريقة الجواب<div class="seg">${[['human','بالكلام، بدون كتابة'],['auto','كل فريق يكتب جوابه']].map(([v,n])=>`<label><input type="radio" name="host" value="${v}"${(tp?'human':'auto')===v?' checked':''}><span>${n}</span></label>`).join('')}</div><span class="note">${tp?'كل لاعب يقول جوابه بصوت عالي، والجواب الصح ينضغط على الشاشة.':'كل لاعب يكتب جوابه، واللعبة تحكم بنفسها.'}</span></div>${tp?mcSeg():''}
<ol class="fdrules">
<li><b>المواجهة.</b> لاعب من كل فريق قدّام الشاشة. أول واحد يضغط الجرس ${say}، والجواب الأعلى ياخذ الجولة.</li>
<li><b>نلعب أو نمرّر.</b> الفريق الفايز بالمواجهة يقرر.</li>
<li><b>الجولة.</b> كل لاعب بدوره ${tp?'يقول':'يكتب'} جواب في ${FD_T} ثانية. جواب مو على اللوحة، أو مكرر، أو خلص الوقت = ✕.</li>
<li><b>السرقة.</b> بعد ثلاث ✕، الفريق الثاني يتشاور ويجيب جواب واحد. لو على اللوحة ياخذ الحصّالة كلها.</li>
<li><b>الجولة السريعة.</b> بعد 6 جولات (عادي، دبل، تربل)، الفريق المتقدّم يلعب بلاعبين: ${FM_GOAL} نقطة = +${FM_PRIZE}.</li></ol>
<p class="note">${tp?'الأجوبة مخفية على الشاشة لين يضغطها المقدّم.':'اللعبة هي الحكم: الأجوبة مخفية لين تنقال، وما فيه زر يكشفها.'} اكتبوا أسماء اللاعبين فوق، واللعبة تنادي كل واحد بدوره.</p>
<div class="opts">${`<button type="button" class="opt${S.voice?' on':''}" data-act="voice" data-k="voice" role="switch" aria-checked="${!!S.voice}"${cap('tts')}><span class="tgl sm" aria-hidden="true"><span class="knob"></span></span><span><b>المقدّم الصوتي</b><small>Claude يقرأ الأسئلة بصوته</small></span></button>`}</div>`;}
// مطابقة الأجوبة: تطبيع، وحذف «ال» واللواحق، ومرادفات خليجية، ومقارنة كلمة بكلمة
const FSTOP=new Set(['في','من','على','عن','الى','الي','لين','مع','او','و','اللي','شي','شيء','حق','هو','هي','انا','احنا','يا','كل','بس','ما','لا','عشان','علشان','ثم','بعد','قبل','واجد','وايد','يعني','اكيد','مثلا','عند','لما','اذا']);
const FSYN={};[['جح','بطيخ','حبحب','رقي','جحه','بطيخه'],['جوال','تلفون','تليفون','موبايل','هاتف','فون','ايفون'],['ماي','ماء','مويه','مي'],['سياره','موتر','سيارات','موترات'],['تلفزيون','تلفاز','تلفزيونات'],['فلوس','بيزات','بيسات','مال','نقود','بيسه','روبيات'],['شاي','جاي','چاي'],['قهوه','كوفي','كافي','گهوه'],['نوم','انام','نام','نايم','رقاد','ارقد'],['صلاه','اصلي','نصلي','يصلي','صلي'],['زحمه','زحام','ازدحام','زحمات'],['مكيف','تكييف','كنديشن'],['بحر','شاطئ','شاطي','بحار','كورنيش'],['ثلاجه','براد','فريزر'],['عيال','اطفال','ورعان','بزران','بزارين','اولاد','صغار'],['ام','امي','الوالده','الواله','والدتي','ماما'],['ابو','ابوي','الوالد','والدي','بابا'],['دراجه','سيكل','بسكليت','بايك'],['دكتور','طبيب','دختر'],['رز','عيش','ارز'],['خبز','عيش خبز','صمون','رغيف'],['حلا','حلويات','حلو','حلوى','حلاوه'],['سوالف','سالفه','دردشه','هذره'],['جيم','نادي','رياضه'],['نعال','جوتي','حذا','حذاء','جزمه','نعل','كندره'],['فصخ','فسخ','شلح','خلع'],['ليت','نور','لمبه','ضو','اضاءه'],['تعب','مريض','مرض','تعبان'],['ملابس','ثياب','هدوم','لبس'],['اغراض','مقاضي','سوبرماركت','تسوق'],['مدير','مسؤول','المدير'],['شغل','دوام','عمل','وظيفه']].forEach(g=>g.forEach(w=>{FSYN[w]=g[0];}));
function fstem(w){w=w.replace(/^(وال|بال|فال|كال|لل)(?=..)/,'').replace(/^ال(?=..)/,'');if(FSYN[w])return FSYN[w];
 if(w.length>=5)w=w.replace(/(ات|ين|ون|هم|كم|نا|ها|ان)$/,'');
 if(w.length>=4)w=w.replace(/[يهكت]$/,'');
 if(FSYN[w])return FSYN[w];
 if(w.length>=4)w=w.replace(/^[اينت]/,'');
 return FSYN[w]||w;}
const ftoks=x=>AN(unesc(String(x||''))).split(/\s+/).filter(w=>w&&!FSTOP.has(w)).map(fstem).filter(w=>w.length>=2);
function ftm(a,b){if(a===b)return true;const n=Math.min(a.length,b.length),M=Math.max(a.length,b.length);if(n>=4&&lev(a,b)<=1)return true;return n>=3&&(a.startsWith(b)||b.startsWith(a))&&n/M>=.6;}
function fdMatch(said,L){const x=ftoks(said);let best=-1,bs=0,sec=0;
 L.forEach((a,j)=>{let sc=0;[a[0]].concat(a[2]?String(a[2]).split(/\s*\/\s*/):[]).forEach(tx=>{if(!tx)return;let s1=0;if(judgeLocal(said,tx)==='yes')s1=2;else{const A=ftoks(tx);if(A.length&&x.length){const m=A.filter(t=>x.some(y=>ftm(t,y))).length,e=x.filter(y=>A.some(t=>ftm(t,y))).length;s1=m/A.length*(e?1:0);}}if(s1>sc)sc=s1;});
  if(sc>bs){sec=bs;bs=sc;best=j;}else if(sc>sec)sec=sc;});
 return bs>=2||(bs>=.5&&bs>sec)?best:-1;}
function fdFocus(){setTimeout(()=>{const el=document.getElementById('aain')||document.getElementById('fain');if(!el)return;const r=el.getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<0){const f=el.closest('form')||el;try{f.scrollIntoView({block:'center',behavior:reduced()?'auto':'smooth'});}catch(e){}}if(document.activeElement!==el)el.focus({preventScroll:true});},60);}
function fdGo(cu,secs){stopTimer();cu.rem=secs;cu.up=false;cu.paused=false;cu.hold=false;cu.wait=0;lastSec=-1;aDraft='';render();startTimer();fdFocus();}
function fdHit(cu,i){stopTimer();cu.fd=Array.isArray(cu.fd)?cu.fd:[];cu.fd.push(i);cu.fdt=Date.now();cu.ap=(cu.ap||0)+1;cu.fb='';snd('reveal');
 if(cu.fd.length>=fdAns(byId[cu.c].q[cu.i]).length){fdEnd(cu,S.turn,'all');return;}
 fdGo(cu,FD_T);save();bcast(true);}
function fdStrike(cu,msg){stopTimer();cu.fx=Math.min(3,(cu.fx||0)+1);cu.ap=(cu.ap||0)+1;cu.fb=msg||'';cu.xf=1;cu.wait=1;snd('none');render();save();bcast(true);
 const three=cu.fx>=3;
 setTimeout(()=>{if(S.cur!==cu||cu.rev)return;cu.xf=0;
  if(three){cu.phase='steal';cu.fb='';say([{text:'ثلاث غلطات! فرصة السرقة لـ'+S.teams[1-S.turn].name,mine:true}]);}
  fdGo(cu,three?FD_STEAL:FD_T);},1200);}
function fdEnd(cu,w,why){stopTimer();cu.win=w;cu.why=why;cu.wait=0;cu.xf=0;ACT.reveal();save();bcast(true);}
function fdTimeUp(cu){if(AJ||cu.rev)return;
 const el=document.getElementById(cu.phase==='face'?'fain':'aain'),v=el?el.value.trim():'';
 if(cu.phase==='face'){if(!(cu.fq>=0))return;if(v)autoFace(cu.fq,v);else faceSet(cu.fq,-1,'خلص الوقت');return;}
 if(v){autoSubmit(v);return;}
 if(cu.phase==='steal'){cu.fb='خلص وقت السرقة';fdEnd(cu,S.turn,'steal-fail');return;}
 fdStrike(cu,'خلص الوقت');}
function feudBox(cu){const t=S.teams,st=cu.phase==='steal',a=st?1-S.turn:S.turn,nm=esc(t[a].name),pl=st?'':ansPl(cu);
 const fb=cu.fb?`<p class="afb" role="status">${cu.fb}</p>`:'';
 if(feudTap()&&!AJ){if(cu.wait)return fb;const who=st?`${nm}: تشاوروا وقولوا جواب واحد. لو على اللوحة تاخذون الحصّالة كلها (<span class="ltr">${fdBank(cu)}</span>)`:pl?`<b>${esc(pl)}</b> من ${nm}: قول جوابك بصوت عالي`:`${nm}: قولوا جوابكم بصوت عالي`;
  return fb+`<div class="abox tapbox" style="${tcs(a)}"><p class="alab">${who}</p><p class="taphint">لو جوابهم على اللوحة، اضغطوا مكانه. ولو مو موجود اضغطوا ✕.</p></div><div class="acts"><button type="button" class="btn bad" data-act="fdpass">✕ مو على اللوحة</button><button type="button" class="btn ghost" data-act="pause">${cu.paused?'كمّل الوقت':'وقّف الوقت'}</button><button type="button" class="btn ghost" data-act="readq"${cap('tts')}>${icon('vol')}اقرأ السؤال</button></div>`;}
 if(AJ&&AJ.key===cu.c+':'+cu.i)return fb+`<div class="aj" style="${tcs(a)}" role="status"><span class="spin" aria-hidden="true"></span>نشوف «${esc(AJ.said)}»…</div>`;
 if(cu.wait)return fb;
 const lab=st?`${nm}: تشاوروا وجيبوا جواب واحد. لو على اللوحة تاخذون الحصّالة كلها (<span class="ltr">${fdBank(cu)}</span>)`:pl?`دور <b>${esc(pl)}</b> من ${nm}`:`دور ${nm}: جواب واحد`;
 return fb+`<form class="abox aform" id="aaf" autocomplete="off" style="${tcs(a)}"><label class="alab" for="aain">${lab}</label><div class="arow"><input id="aain" class="ain" maxlength="60" value="${esc(aDraft)}" placeholder="اكتب الجواب" enterkeyhint="send"><button type="submit" class="btn team">جاوب</button></div></form><div class="acts"><button type="button" class="btn ghost" data-act="fdpass">${st?'ما عندنا جواب':'ما عندي جواب (✕)'}</button><button type="button" class="btn ghost" data-act="pause">${cu.paused?'كمّل الوقت':'وقّف الوقت'}</button><button type="button" class="btn ghost" data-act="readq"${cap('tts')}>${icon('vol')}اقرأ السؤال</button></div>`;}
function feudEnd(cu){const t=S.teams,w=cu.win===0||cu.win===1?cu.win:S.turn,b=fdBank(cu),last=Object.keys(S.played).length+1>=TOT();
 const why={all:'لقيتوا كل الأجوبة!',steal:'سرقوها!','steal-fail':'السرقة فشلت، والحصّالة ترجع للفريق اللي لعب الجولة.'}[cu.why]||'';
 return `${cu.fb?`<p class="afb">${cu.fb}</p>`:''}<div class="fdend" style="${tcs(w)}"><span>${why}</span><b>${esc(t[w].name)} <span class="ltr">+${b}</span></b></div><div class="acts"><button type="button" class="btn go" data-act="award" data-t="${w}">${last?'للجولة السريعة':'الجولة التالية'}</button></div>`;}
function faceBox(cu,q){const t=S.teams,f=cu.face||[null,null];
 const res=i=>{const v=f[i];return v===null?'':`<span class="fres${v>=0?'':' no'}" style="${tcs(i)}">${esc(t[i].name)}: ${v>=0?'جابوا رقم '+(v+1):'ما جابوا'}</span>`;},rs=`<div class="fress">${res(0)}${res(1)}</div>`;
 if(cu.fw===0||cu.fw===1){const w=cu.fw;return `<div class="fwin" style="${tcs(w)}"><b>${esc(t[w].name)}</b><span>${cu.fauto?'ثلاث مواجهات وما أحد جاب، فالجولة لصاحب الدور.':f[w]===0?'جابوا الجواب الأول!':'جوابهم أعلى!'} تلعبون الجولة ولا تمرّرونها؟</span><div class="two"><button type="button" class="btn team" data-act="fplay" data-v="play">نلعب</button><button type="button" class="btn ghost" data-act="fplay" data-v="pass">نمرّرها لـ${esc(t[1-w].name)}</button></div></div>`;}
 const msg=`<p class="fhint">${cu.fmsg?esc(cu.fmsg):'المواجهة: لاعب من كل فريق قدّام الشاشة. أول واحد يضغط الجرس يجاوب. الجواب الأول على اللوحة يحسمها على طول.'}</p>`;
 if(cu.fq>=0&&feudTap()){const a=cu.fq,pl=facePl(cu,a);return msg+`<div class="abox tapbox" style="${tcs(a)}"><p class="alab">${pl?`<b>${esc(pl)}</b> من ${esc(t[a].name)}`:esc(t[a].name)}: قول جوابك بصوت عالي</p><p class="taphint">لو جوابه على اللوحة، اضغطوا مكانه. ولو مو موجود اضغطوا ✕.</p></div><div class="acts"><button type="button" class="btn bad" data-act="fdx">✕ مو على اللوحة</button><button type="button" class="btn ghost" data-act="pause">${cu.paused?'كمّل الوقت':'وقّف الوقت'}</button></div>${rs}`;}
 if(cu.fq>=0){const a=cu.fq,pl=facePl(cu,a);return msg+`<form class="abox aform" id="faf" autocomplete="off" style="${tcs(a)}"><label class="alab" for="fain">${pl?`<b>${esc(pl)}</b> من ${esc(t[a].name)}`:esc(t[a].name)}: وش قالوا؟</label><div class="arow"><input id="fain" class="ain" maxlength="60" placeholder="اكتب الجواب" enterkeyhint="send"><button type="submit" class="btn team">جاوب</button></div></form>${rs}`;}
 return msg+`<div class="pads">${[0,1].map(i=>{const pl=facePl(cu,i);return `<button type="button" class="pad" style="${tcs(i)}" data-act="fbuzz" data-t="${i}"${f[i]!==null?' disabled':''}>${icon('bell')}<b>${esc(pl||t[i].name)}</b><span>${pl?esc(t[i].name):''}<i class="pkey">${pl?'، ':''}زر ${BLAB[i]}</i></span></button>`;}).join('')}</div>${rs}`;}
function faceSet(t,i,why){const cu=S.cur;if(!cu||cu.phase!=='face'||cu.rev||(t!==0&&t!==1)||cu.face[t]!==null||cu.fw===0||cu.fw===1)return;stopTimer();
 const L=fdAns(byId[cu.c].q[cu.i]);if(i>=L.length)i=-1;cu.fd=Array.isArray(cu.fd)?cu.fd:[];if(i>=0&&cu.fd.includes(i))i=-1;
 cu.face[t]=i;cu.fq=-1;cu.fmsg='';if(i>=0){cu.fd.push(i);cu.fdt=Date.now();snd('reveal');}else{snd('none');}
 const w=faceWinner(cu.face),o=1-t;
 if(w===-1&&(cu.fr||0)>=2){cu.face=[null,null];cu.fauto=1;cu.fw=S.turn;cu.fmsg='';setTimeout(()=>snd('go'),300);render();}
 else if(w===-1){cu.face=[null,null];cu.fz=-1;cu.fr=(cu.fr||0)+1;cu.farm=Date.now()+900;cu.fmsg='ولا أحد جاب جواب من اللوحة. مواجهة ثانية بلاعبين جدد!';render();}
 else if(w===0||w===1){cu.fw=w;setTimeout(()=>snd('go'),300);say([{text:S.teams[w].name+(cu.face[w]===0?' جابوا الجواب الأول':' جوابهم أعلى'),mine:true}]);render();}
 else{cu.fmsg=(why?why+'. ':'')+(i>=0?`${S.teams[t].name} جابوا رقم ${i+1}. الحين ${S.teams[o].name}: جيبوا جواب أعلى منه`:`${S.teams[t].name} ما جابوا. الحين ${S.teams[o].name}: أي جواب على اللوحة ياخذ الجولة`);cu.fq=o;fdGo(cu,FACE_T);}
 save();bcast(true);}
async function autoFace(t,raw){const cu=S.cur;if(!cu||cu.phase!=='face'||AJ||cu.fq!==t)return;const said=String(raw||'').trim().slice(0,60);if(!said)return;
 const q=byId[cu.c].q[cu.i],L=fdAns(q),key=cu.c+':'+cu.i;let i=fdMatch(said,L);
 if(i<0&&CAP.sample){stopTimer();AJ={key,said};render();i=await feudAI(q[1],L,said);AJ=null;if(!S.cur||S.cur.c+':'+S.cur.i!==key){render();return;}}
 faceSet(t,i,i<0?`«${said}» مو على اللوحة`:'');}
// الجولة السريعة
function fmStart(){if(!FM_ON){goEnd();return;}const t=S.teams,w=t[0].score===t[1].score?-1:t[0].score>t[1].score?0:1;if(w<0){goEnd();return;}
 const c=byId.fdg,used=new Set((S.deal&&S.deal.fdg)||[]),seen=qsGet();
 const cand=c.pool.map((q,i)=>({i,s:(canPlay()||S.pg)?(seen[qh(q)]||0):0,r:(canPlay()||S.pg)?Math.random():i})).filter(x=>!used.has(qh(c.pool[x.i]))).sort((a,b)=>a.s-b.s||a.r-b.r).slice(0,5).map(x=>x.i);
 if(cand.length<5){goEnd();return;}
 cand.forEach(i=>qsMark(c.pool[i]));S.fm={t:w,qs:cand,step:'intro',a:[[null,null,null,null,null],[null,null,null,null,null]],tx:[['','','','',''],['','','','','']],rem:0,shown:0,done:false};S.screen='fm';render();snd('deal');say([{text:'الجولة السريعة لـ'+t[w].name,mine:true}]);}
let fmTimer=null;
function fmQ(k){return byId.fdg.pool[S.fm.qs[k]];}
function fmSum(){const f=S.fm;let n=0;[0,1].forEach(p=>f.a[p].forEach((v,k)=>{if(v>=0){const L=fdAns(fmQ(k));n+=L[v]?+L[v][1]:0;}}));return n;}
function fmGo(p){const f=S.fm;f.step='p'+(p+1);f.rem=FM_T[p];f.endAt=Date.now()+f.rem*1000;clearInterval(fmTimer);
 fmTimer=setInterval(()=>{const x=S.fm;if(!x||x.step!=='p'+(p+1)){clearInterval(fmTimer);return;}x.rem=Math.max(0,(x.endAt-Date.now())/1000);const el=document.getElementById('fmtime');const sec=Math.ceil(x.rem);if(el)el.textContent=sec;if(sec<=5&&sec>0&&sec!==x._ls){x._ls=sec;snd('tick3');}
  if(x.rem<=0){clearInterval(fmTimer);snd('buzz');x.up=true;render();if(autoOn()&&!feudTap())fmJudge(p);}},200);render();snd('go');if(autoOn()&&!feudTap())setTimeout(()=>{const el=document.getElementById('fmi0');if(el)el.focus();},60);}
async function fmJudge(p){const f=S.fm;if(!f||f.judging)return;f.judging=true;render();
 const jobs=f.tx[p].map(async(raw,k)=>{if(f.a[p][k]!==null)return;const said=String(raw||'').trim();if(!said){f.a[p][k]=-1;return;}
  const q=fmQ(k),L=fdAns(q);let i=fdMatch(said,L);
  if(i<0&&CAP.sample)i=await feudAI(q[1],L,said);
  if(p===1&&i>=0&&f.a[0][k]===i)i=-2;f.a[p][k]=i;});
 await Promise.all(jobs);f.judging=false;clearInterval(fmTimer);f.step=p===0?'mid':'show';if(p===0)f.cov=true;f.shown=0;render();if(p===1)fmReveal();}
function fmReveal(){const f=S.fm;if(!f||f.step!=='show')return;const tick=()=>{const x=S.fm;if(!x||x.step!=='show'||x.shown>=5){if(x&&x.step==='show'){x.done=true;render();setTimeout(()=>snd(fmSum()>=FM_GOAL?'fan':'none'),200);}return;}x.shown++;snd('reveal');render();setTimeout(tick,900);};setTimeout(tick,500);}
function fmView(){const f=S.fm,t=S.teams,w=f.t,nm=esc(t[w].name),sum=fmSum();
 const head=`<header class="fmhead" style="${tcs(w)}"><span class="fmtag">الجولة السريعة</span><h2>${nm}</h2><p>لاعبين، 5 أسئلة. اجمعوا <b class="ltr">${FM_GOAL}</b> نقطة مع بعض وتاخذون <b class="ltr">+${FM_PRIZE}</b>.</p>${feudTap()?hostBtn('M'):''}</header>`;
 if(f.step==='intro')return `<main class="fm">${head}<div class="fmcard"><ol class="fmsteps">${feudTap()?'<li>المقدّم يمسك الجهاز ويضغط الأجوبة اللي تنقال، واللاعب يجاوب بصوت عالي بدون ما يشوف الشاشة.</li>':''}<li>اللاعب الأول يجاوب 5 أسئلة في <b class="ltr">${FM_T[0]}</b> ثانية.</li><li>اللاعب الثاني يعطي ظهره للشاشة، ويجاوب نفس الأسئلة في <b class="ltr">${FM_T[1]}</b> ثانية، وما يكرر أجوبة الأول.</li><li>نجمع نقاط الاثنين. لو وصلتوا ${FM_GOAL} فزتوا بالجائزة.</li></ol><div class="row" style="justify-content:center;gap:10px"><button type="button" class="btn go" data-act="fmgo" data-p="0">ابدأ اللاعب الأول</button><button type="button" class="btn ghost" data-act="fmskip">تخطّوا الجولة السريعة</button></div></div></main>`;
 const p=f.step==='p1'?0:f.step==='p2'?1:-1;
 if(f.step==='mid'&&f.cov)return `<main class="fm">${head}<div class="fmcard fmcov"><b class="fmbig">اللاعب الأول خلص</b><p>قبل لا نكشف أجوبته: اللاعب الثاني يبعد عن الشاشة أو يطلع من الغرفة، عشان ما يسمع ولا يشوف.</p><button type="button" class="btn go" data-act="fmshow">اكشفوا أجوبة اللاعب الأول</button></div></main>`;
 if(p>=0||f.step==='mid'){const pp=p>=0?p:0;
  const rows=f.qs.map((_,k)=>{const q=fmQ(k),L=fdAns(q),v=f.a[pp][k],prev=f.a[0][k];
   let ans;
   if(f.step==='mid')ans=v>=0?`<span class="fmv"><b>${esc(L[v][0])}</b><i class="ltr">${L[v][1]}</i></span>`:`<span class="fmv no">—</span>`;
   else if(autoOn()&&!feudTap())ans=`<input class="ain fmin" id="fmi${k}" data-k="${k}" maxlength="50" value="${esc(f.tx[pp][k])}" placeholder="الجواب"${f.judging?' disabled':''}>`;
   else ans=`<div class="fchips">${L.map((a,j)=>`<button type="button" class="fchip${v===j?' on':''}" data-act="fmo" data-k="${k}" data-i="${j}"${pp===1&&prev===j?' disabled title="قالها اللاعب الأول"':''}><em>${j+1}</em>${esc(a[0])}</button>`).join('')}<button type="button" class="fchip no${v===-1?' on':''}" data-act="fmo" data-k="${k}" data-i="-1">✕ ما جاب</button></div>`;
   return `<li class="fmrow"><p class="fmq"><em>${k+1}</em>${esc(unesc(q[1]))}</p>${ans}</li>`;}).join('');
  const bar=f.step==='mid'?`<div class="fmbar"><span>اللاعب الأول جمع <b class="ltr">${sum}</b> نقطة. باقي <b class="ltr">${Math.max(0,FM_GOAL-sum)}</b>.</span><button type="button" class="btn go" data-act="fmgo" data-p="1">ناديوا اللاعب الثاني وابدأ</button></div>`
   :`<div class="fmbar"><span class="fmclock${f.up?' up':''}"><b id="fmtime" class="ltr">${Math.ceil(f.rem)}</b><small>ثانية</small></span><span>اللاعب ${pp?'الثاني':'الأول'}${pp?'، وأجوبة الأول مخفية عنه':''}</span>${f.judging?'<span class="aj"><span class="spin"></span>نحسب الأجوبة…</span>':`<button type="button" class="btn go" data-act="fmdone" data-p="${pp}">${pp?'خلصنا، اكشفوا':'خلص اللاعب الأول'}</button>`}</div>`;
  return `<main class="fm">${head}<div class="fmcard">${bar}<ol class="fmlist">${rows}</ol></div></main>`;}
 const rows=f.qs.map((_,k)=>{const q=fmQ(k),L=fdAns(q),cell=pl=>{const v=f.a[pl][k];if(k>=f.shown)return '<span class="fmv hid"></span>';return v>=0?`<span class="fmv"><b>${esc(L[v][0])}</b><i class="ltr">${L[v][1]}</i></span>`:v===-2?'<span class="fmv no">مكرر</span>':'<span class="fmv no">—</span>';};
  return `<li class="fmrow show"><p class="fmq"><em>${k+1}</em>${esc(unesc(q[1]))}</p><div class="fmpair">${cell(0)}${cell(1)}</div></li>`;}).join('');
 const shownSum=(()=>{let n=0;[0,1].forEach(pl=>f.a[pl].forEach((v,k)=>{if(k<f.shown&&v>=0)n+=+fdAns(fmQ(k))[v][1];}));return n;})(),win=f.done&&sum>=FM_GOAL;
 return `<main class="fm">${head}<div class="fmcard"><div class="fmbar"><span class="fmtotal${win?' win':''}"><small>المجموع</small><b class="ltr">${shownSum}</b><small>من ${FM_GOAL}</small></span>${f.done?`<span class="fmres">${win?`فزتوا! <b class="ltr">+${FM_PRIZE}</b> لـ${nm}`:'ما وصلتوا الـ'+FM_GOAL+' هالمرة'}</span><button type="button" class="btn go" data-act="fmend">شاشة الفايز</button>`:''}</div><div class="fmcols"><span>اللاعب الأول</span><span>اللاعب الثاني</span></div><ol class="fmlist">${rows}</ol></div></main>`;}

function capChanged(){
 app.querySelectorAll('[data-cap]').forEach(e=>{e.hidden=!CAP[e.dataset.cap];});
 if(MODE()==='remote')renderRemote();
 else if(S&&S.screen==='pick')applyFind();}
function initCaps(){
 const W=window.claude;
 if(!W||typeof W.use!=='function'){CAPD.room=CAPD.tts=CAPD.sample=true;if(MODE()==='remote')renderRemote();else if(MODE()==='admin')renderAdmin();cmsInit().then(()=>{if(MODE()==='admin')admLogSub2();});return;}
 cmsInit().then(()=>{if(MODE()==='admin')admLogSub2();});
 const got=(k,f)=>{let p;try{p=Promise.resolve(W.use(k));}catch(e){p=Promise.reject(e);}p.then(x=>{CAP[k]=x||null;CAPD[k]=true;if(x&&f)f(x);capChanged();},()=>{CAPD[k]=true;capChanged();});};
 got('sample');
 got('tts',t=>{if(typeof t.onState==='function')t.onState(st=>{document.body.classList.toggle('talking',!!st&&st.state==='speaking');});});
 got('room',()=>{if(MODE()==='remote')rAuto();else tvJoin();});}
// v27: قاعدة بيانات مبدئية داخل Claude + «مركز التحكم» (#admin) لصاحب اللعبة
// الأسئلة الأصلية تظل في الملف. القاعدة تحفظ التعديلات بس: تعديل سؤال، إخفاؤه، أسئلة جديدة، وفئات جديدة.
// كل فئة لها مستند واحد cms/c_<id>، والسجل مستند لكل يوم log/d_<yyyymmdd>.
const CMS_ICONS=['spark','star','chat','tv','film','ball','crown','book','globe','pin','heart','cutlery','planet','mask','qmark','list','flag','cup','coin','palm','note','gear','eye','paw','mosque','medal','target','smile','scroll','quote'];
let CMSD={},cmsOn=false,cmsErr='',DBX=null,isOwn=null,cmsStamp=0,ADMLOG=[],admLogSub=null;
// v36: أسئلة الفئات المدفوعة تنحفظ في السيرفر (paid_content) وما توصل إلا بكود صالح. تنحفظ عند اللاعب عشان يلعب بدون نت
const PCK='taza-codes',PDK='taza-paid';let PAIDD={};try{const o=JSON.parse(localStorage.getItem(PDK)||'{}');if(o&&typeof o==='object'&&!Array.isArray(o))PAIDD=o;}catch(e){}
const paidCodes=()=>{try{const a=JSON.parse(localStorage.getItem(PCK)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'&&/^[A-Z0-9]{4,12}$/.test(x)):[];}catch(e){return [];}};
const ADM={tab:'home',q:'',g:'',c:'',t:'',st:'',page:0,ed:null,toast:'',bad:0,busy:false,sel:new Set(),imp:null,impTxt:'',exp:'',expTxt:''};
const PTS3=[200,400,600];
function cmsCounts(){NQ=CATS.reduce((s,c)=>s+(c.hidden?0:c.pool.length),0);NC=CATS.filter(c=>!c.hidden).length;NS=CATS.filter(c=>c.g==='gs'||c.g==='ws'||c.g==='an').length;NM=CATS.filter(c=>c.g==='media').length;NF=CATS.filter(c=>['feud','perf','puz','fast'].includes(c.g)).length;}
const cmsTxt=(x,n)=>String(x==null?'':x).replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
function cmsRow(base,e,fmt){
 const m0=base&&base[5]&&typeof base[5]==='object'?Object.assign({},base[5]):fmt?{k:fmt}:null;
 const p=PTS3.includes(+e.p)?+e.p:(base?base[0]:200);
 if(Array.isArray(e.ans)&&e.ans.length){
  const ans=e.ans.slice(0,8).map(x=>{const r=[esc(cmsTxt(x&&x[0],60)),Math.max(1,Math.min(100,Math.round(+(x&&x[1])||0)))],al=cmsTxt(x&&x[2],120);if(al)r.push(esc(al));return r;});
  return [p,esc(cmsTxt(e.q,300)),ans[0][0],'وباقي الأجوبة على اللوحة.','',Object.assign(m0||{},{k:'feud',ans})];}
 const r=[p,esc(cmsTxt(e.q,300)),esc(cmsTxt(e.a,200)),esc(cmsTxt(e.n,300)),esc(cmsTxt(e.h,200))];
 let m1=m0;const al=cmsTxt(e.alt,200);if(al){m1=Object.assign({},m1||{},{alt:esc(al)});}else if(m1&&m1.alt){m1=Object.assign({},m1);delete m1.alt;}
 const im=cmsTxt(e.img,400);if(im&&imgOk(im))m1=Object.assign({},m1||{},{img:im});else if(m1&&m1.img){m1=Object.assign({},m1);delete m1.img;}
 // v70: فيديو برابط، ورسمة أسئلة الصغار
 const vu=cmsTxt(e.vu,400);if(vu&&vidOk(vu))m1=Object.assign({},m1||{},{vu});else if(m1&&m1.vu){m1=Object.assign({},m1);delete m1.vu;}
 if(['shadow','hole','zoom','parade','odd'].includes(fmt)&&e.ke){m1=Object.assign({},m1||{},{k:fmt,e:cmsTxt(e.ke,8)});if(fmt==='parade'){m1.n=Math.max(1,Math.min(9,+e.kn||3));m1.g=cmsTxt(e.kg||'',16);}if(fmt==='odd')m1.x=cmsTxt(e.kx||'',8);if(fmt==='zoom'&&!Array.isArray(m1.o))m1.o=[50,50];}
 if(m1)r.push(m1);else while(r.length>3&&!r[r.length-1])r.pop();
 return r;}
const fdCat=id=>/^fd\d$/.test(id);
function cmsApply(){
 cfgApply();
 if(S&&S.screen==='home'&&!S.cur&&!SECS.includes(S.secs))S.secs=SDEF;
 if(S&&S.screen==='home'&&Array.isArray(S.teams))S.teams.forEach(t=>{if(Array.isArray(t.life)&&t.life.some(k=>LOFF[k])){t.life=t.life.filter(k=>!LOFF[k]);LIFE.forEach(l=>{if(t.life.length<3&&!LOFF[l.k]&&!t.life.includes(l.k))t.life.push(l.k);});}});
 for(let i=CATS.length-1;i>=0;i--){const c=CATS[i];if(!CMS0[c.id]){CATS.splice(i,1);delete byId[c.id];}}
 CATS.forEach(c=>{const b=CMS0[c.id];c.n=b.n;c.t=b.t;c.g=b.g;c.ic=b.ic;delete c.img;if(b.hidden)c.hidden=1;else delete c.hidden;c.pool=b.pool;});
 const CD=Object.assign({},CMSD);if(MODE()!=='admin')Object.keys(PAIDD).forEach(id=>{const p=PAIDD[id],b=CD[id];if(!p||!Array.isArray(p.add))return;CD[id]=Object.assign({},b||{},{add:(b&&Array.isArray(b.add)?b.add:[]).concat(p.add)});});
 Object.keys(CD).forEach(id=>{const d=CD[id];if(!d||typeof d!=='object')return;const m=d.cat&&typeof d.cat==='object'?d.cat:{};let c=byId[id];
  if(!c){if(!m.isNew||!/^u_[a-z0-9]{4,16}$/.test(id))return;c={id,g:'know',n:'فئة جديدة',t:'',ic:'spark',q:[],pool:[],cc:CC[CATS.length%CC.length]};CATS.push(c);byId[id]=c;}
  if(id==='fdg')return;
  if(typeof m.n==='string'&&m.n.trim())c.n=esc(cmsTxt(m.n,40));
  if(typeof m.t==='string')c.t=esc(cmsTxt(m.t,90));
  if(typeof m.g==='string'&&!fdCat(id)&&GROUPS.some(x=>x.k===m.g))c.g=m.g;
  if(typeof m.ic==='string'&&CMS_ICONS.includes(m.ic))c.ic=m.ic;
  if(typeof m.img==='string'&&imgOk(m.img))c.img=m.img;
  if(m.hidden===true)c.hidden=1;else if(m.hidden===false)delete c.hidden;
  const ed=d.ed&&typeof d.ed==='object'?d.ed:{},hid=d.hid&&typeof d.hid==='object'?d.hid:{},add=Array.isArray(d.add)?d.add:[],fmt=c.fmt||(fdCat(id)?'feud':'');
  const out=[];(CMS0[id]?CMS0[id].pool:[]).forEach(q=>{const k=qh(q);if(hid[k])return;const e=ed[k];out.push(e&&typeof e==='object'?cmsRow(q,e,fmt):q);});
  add.forEach(x=>{if(x&&typeof x==='object'&&!x.x&&!x.dr&&x.e&&typeof x.e==='object')out.push(cmsRow(null,x.e,fmt));});
  c.pool=out;if(m.isNew&&!out.length)c.hidden=1;});
 if(byId.fdg)byId.fdg.pool=[].concat(...['fd1','fd2','fd3','fd4','fd5','fd6','fd7','fd8'].map(id=>byId[id]?byId[id].pool:[]));
 const live=S&&S.screen!=='home'&&S.screen!=='pick'&&Array.isArray(S.picks)?S.picks:[];
 cmsOrder();
 CATS.forEach(c=>{if(!live.includes(c.id))c.q=c.pool;});
 try{hrfCms();topCms();}catch(e){}
 // v70: قائمة الصغار من مركز التحكم (cat.kid)
 try{if(!KIDS0)KIDS0=KIDS.slice();{const kd=id=>CMSD[id]&&CMSD[id].cat?CMSD[id].cat.kid:undefined;const nk=KIDS0.filter(id=>kd(id)!==false);Object.keys(CMSD).forEach(id=>{if(kd(id)===true&&byId[id]&&!nk.includes(id))nk.push(id);});KIDS.length=0;nk.forEach(id=>KIDS.push(id));}}catch(e){}
 cmsCounts();cmsStamp++;}
async function cmsInit(){const W=window.claude;let db=null;if(WEB){db=sbDB();paidLoad();}else{try{db=await W.use('db');}catch(e){db=null;}}DBX=db||null;CAPD.db=true;
 if(DBX){const tm=setTimeout(()=>{if(!cmsOn){cmsErr='slow';cmsRender();}},10000);
  try{DBX.collection('cms').onSnapshot(snap=>{const o={};let cf={},ev={},sp={},nt={},pk={};snap.docs.forEach(d=>{if(!d.exists)return;if(/^c_/.test(d.id))o[d.id.slice(2)]=d.data();else if(/^ev_/.test(d.id))ev[d.id.slice(3)]=d.data();else if(/^sp_/.test(d.id))sp[d.id.slice(3)]=d.data();else if(/^nt_/.test(d.id))nt[d.id.slice(3)]=d.data();else if(/^pk_/.test(d.id))pk[d.id.slice(3)]=d.data();else if(d.id==='cfg')cf=d.data()||{};});CMSD=o;CFGD=cf;EVD=ev;SPD=sp;NTD=nt;PKD=pk;if(!snap.metadata||!snap.metadata.fromCache){clearTimeout(tm);cmsErr='';}cmsOn=true;cmsApply();try{iapSetup();}catch(e2){}cmsRender();},e=>{clearTimeout(tm);cmsErr=(e&&e.code)||'err';cmsRender();});}catch(e){cmsErr='err';}}
 if(WEB){isOwn=SBS?await sbIsAdmin():false;if(isOwn){try{AROLE=await sbFetch('/rest/v1/rpc/admin_role',{method:'POST',body:'{}'});}catch(e){AROLE=null;}await myxLoad();draftsLoad();}}else{try{const u=await W.use('user');if(u&&typeof u.isOwner==='function'){const v=await u.isOwner();isOwn=v===true?true:v===false?false:null;}}catch(e){isOwn=null;}}
 cmsRender();}
function cmsRender(){if(MODE()==='host'){render();return;}if(MODE()==='admin'){if(!ADM.ed)renderAdmin();}else if(MODE()==='tv'&&S&&!S.cur&&!S.menu&&['home','pick','board'].includes(S.screen))render();}
let cmsQ=Promise.resolve();
function cmsSave(id,mut,log){if(!DBX){admToast('القاعدة مب متصلة',1);return Promise.resolve(false);}
 ADM.busy=true;document.querySelectorAll('.aed button[type=submit]').forEach(b=>{b.disabled=true;});
 const run=cmsQ.then(async()=>{const cur=CMSD[id]?JSON.parse(JSON.stringify(CMSD[id])):{};const nd=mut(cur)||cur;nd.at=Date.now();
  if(reviewMe()){await draftSave('c_'+id,nd,log);CMSD[id]=nd;cmsApply();if(log){try{await cmsLog(log);}catch(e){}}ADM.busy=false;admToast('انرسل للمدير العام، ويطلع للاعبين بعد موافقته');return true;}
  await DBX.collection('cms').doc('c_'+id).set(nd);CMSD[id]=nd;cmsApply();
  if(log){try{await cmsLog(log);}catch(e){}}
  ADM.busy=false;admToast('انحفظ، ويطلع في اللعبة على طول');return true;})
 .catch(e=>{ADM.busy=false;document.querySelectorAll('.aed button[type=submit]').forEach(b=>{b.disabled=false;});const c=e&&e.code;admToast(c==='invalid_argument'?'ما عندك صلاحية تعدّل، أو البيانات غلط':c==='quota_exceeded'?'مساحة القاعدة امتلت':'ما انحفظ، جرّب مرة ثانية',1);return false;});
 cmsQ=run.then(()=>{},()=>{});return run;}
async function cmsLog(e){if(reviewMe()&&e&&e.a!=='approve'&&e.a!=='reject')e=Object.assign({},e,{n:(e.n?e.n+' ':'')+'(ينتظر الموافقة)'});const d=new Date(),day=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),ref=DBX.collection('log').doc('d_'+day);
 const s=await ref.get();const old=s.exists&&s.data()&&Array.isArray(s.data().e)?s.data().e.slice(-299):[];
 old.push(Object.assign({t:Date.now(),by:admWho()},e));await ref.set({day,e:old});}
function admToast(m,bad){if(!bad&&Date.now()-DRAFTT<4000)m='انرسل للمدير العام، ويطلع بعد موافقته';ADM.toast=m;ADM.bad=bad?1:0;const host=document.querySelector('.adm');if(host){const o=document.getElementById('admtoast');if(o)o.remove();const el=document.createElement('p');el.className='atoast'+(bad?' bad':'');el.id='admtoast';el.setAttribute('role','status');el.textContent=m;host.appendChild(el);}clearTimeout(admToast.t);admToast.t=setTimeout(()=>{ADM.toast='';const el=document.getElementById('admtoast');if(el)el.remove();},3500);}
function admLogSub2(){if(admLogSub||!DBX)return;try{admLogSub=DBX.collection('log').orderBy('day','desc').limit(14).onSnapshot(s=>{const a=[];s.docs.forEach(d=>{const x=d.data();if(x&&Array.isArray(x.e))x.e.forEach(y=>{if(y&&typeof y==='object')a.push(y);});});a.sort((x,y)=>(+y.t||0)-(+x.t||0));ADMLOG=a.slice(0,300);if(ADM.tab==='log'||ADM.tab==='home')renderAdmin();},()=>{});}catch(e){}}
// كل الأسئلة مع حالتها، لصفحات الإدارة
let admCache={st:-1,items:[]};
function admItems(){if(admCache.st===cmsStamp)return admCache.items;const out=[];
 CATS.forEach(c=>{if(c.id==='fdg')return;const d=CMSD[c.id]||{},ed=d.ed||{},hid=d.hid||{},fmt=c.fmt||(fdCat(c.id)?'feud':'');
  (CMS0[c.id]?CMS0[c.id].pool:[]).forEach(q=>{const k=qh(q),e=ed[k];out.push({c:c.id,k,row:e?cmsRow(q,e,fmt):q,base:q,st:e?'edit':'base',hid:!!hid[k],del:hid[k]===2});});
  (Array.isArray(d.add)?d.add:[]).forEach(x=>{if(x&&x.e&&x.id)out.push({c:c.id,k:'a:'+x.id,row:cmsRow(null,x.e,fmt),base:null,st:x.dr?'draft':'new',hid:!!x.x});});});
 admCache={st:cmsStamp,items:out};return out;}
function admIssues(){const it=admItems().filter(x=>!x.hid&&byId[x.c]&&!byId[x.c].hidden),out=[];
 const seenQ={};it.forEach(x=>{const n=nrmQ(x.row[1]).trim(),fm=byId[x.c].fmt||(fdCat(x.c)?'feud':''),dk=fm+'#'+n+(fm&&fm!=='feud'?'|'+nrmQ(x.row[2]).trim():'');if(!n){out.push({x,m:'سؤال بدون نص'});return;}if(!String(x.row[2]||'').trim())out.push({x,m:'سؤال بدون جواب'});
  const o=seenQ[dk];if(o&&(o.st!=='base'||x.st!=='base'))out.push({x:x.st!=='base'?x:o,m:'السؤال مكرر في «'+unesc(byId[(x.st!=='base'?o:x).c].n)+'»'});if(!o||o.st==='base')seenQ[dk]=x;
  const a=x.row[5]&&x.row[5].ans;if(Array.isArray(a)){const sum=a.reduce((s,y)=>s+(+y[1]||0),0);if(a.length<4||a.length>8)out.push({x,m:'وش قالوا الناس: عدد الأجوبة لازم من 4 لين 8'});if(sum!==100)out.push({x,m:'وش قالوا الناس: مجموع النقاط '+sum+' بدل 100'});}});
 CATS.forEach(c=>{if(c.hidden||c.id==='fdg'||c.ai||c.media)return;const d=CMSD[c.id];if(!d)return;const n=[0,0,0];c.pool.forEach(q=>n[TIER(q[0])]++);
  if(n.some(v=>v<2))out.push({cat:c.id,m:`الفئة تحتاج سؤالين على الأقل من كل مستوى عشان اللعبة تسحب منها (الحين: 200: ${n[0]}، 400: ${n[1]}، 600: ${n[2]})`});});
 Object.keys(CMSD).forEach(id=>{const d=CMSD[id];if(!d||!CMS0[id])return;const ks=new Set(CMS0[id].pool.map(qh));const orphan=Object.keys(d.ed||{}).concat(Object.keys(d.hid||{})).filter(k=>!ks.has(k)).length;if(orphan)out.push({cat:id,m:`${orphan} تعديل محفوظ على أسئلة انشالت أو تغيّرت في نسخة أحدث من اللعبة`});});
 return out;}
const ADM_ST={base:'أصلي',edit:'معدّل',new:'جديد',draft:'مسودة'};
const admCatOpts=(sel,all)=>CATS.filter(c=>c.id!=='fdg'&&(all||!fdCat(c.id))).map(c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${c.n}${c.hidden?' (مخفية)':''}</option>`).join('');
const admGroupOpts=sel=>GROUPS.map(g=>`<option value="${esc(g.k)}"${g.k===sel?' selected':''}>${esc(g.n)}</option>`).join('');
const admTime=t=>{try{return new Date(+t).toLocaleString('ar',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});}catch(e){return '';}};
// v71: أقسام المركز (دالة عشان تنقرا من أي مكان)
function admNav(){return [['المحتوى',[['home','الرئيسية','spark'],['cats','الفئات','list'],['qs','بنك الأسئلة','book'],['feud','وش قالوا الناس','chat'],['hrf','أسئلة حروف','target'],['top','قوائم توب 10','list'],['daily','تحدي اليوم','flame'],['review','المراجعة','target'],['groups','الأقسام','tag']]],
  ['البيع',[['orders','الطلبات','coin'],['codes','أكواد الفئات','tag'],['discounts','أكواد الخصم','coin'],['packs','حزم المتجر','medal'],['events','الفعاليات','crown'],['sponsors','الرعايات','medal'],['notes','الإشعارات','note']]],
  ['اللاعبين',[['support','البلاغات','flag'],['judge','سجل التحكيم','target'],['users','المستخدمين','smile'],['reports','التقارير','list']]],
  ['الفريق',[['team','الفريق والمهام','smile'],['approve','بانتظار موافقتك','shield']]],
  ['الإعدادات',[['set','إعدادات اللعب','gear'],['admins','المديرين','shield'],['preview','معاينة اللعبة','eye'],['tools','استيراد وتصدير','swap'],['log','سجل العمليات','list']]]];}
function renderAdmin(){const a=document.activeElement,id=a&&a.id,ss=a&&typeof a.selectionStart==='number'?a.selectionStart:null,had=!!document.querySelector('.aed');app.innerHTML=adminView();
 if(id){const n=document.getElementById(id);if(n){n.focus({preventScroll:true});if(ss!=null)try{n.setSelectionRange(ss,ss);}catch(e){}}}
 else if(ADM.ed&&!had){const f=app.querySelector('.aed input:not([type=radio]):not([type=checkbox]),.aed textarea,.aed select');if(f)f.focus({preventScroll:true});}}
function adminView(){
 const W=window.claude,head=`<header class="ahead"><div class="abrand"><b>مركز التحكم</b><span dir="ltr">QAtch</span></div><button type="button" class="btn ghost sm" data-act="admexit">رجوع للعبة</button></header>`;
 const box=(t,p,more)=>`<main class="adm"><div class="aonly">${head}<div class="apanel"><h2>${t}</h2><p>${p}</p>${more||''}</div></div></main>`;
 if(!CAPD.db)return box('لحظة…','نتصل بقاعدة البيانات.');
 if(WEB){if(!SBS||isOwn===false)return admLoginView();if(isOwn==null)return box('لحظة…','نتأكد من حسابك.');}
 if(!DBX)return box('القاعدة مب متاحة','قاعدة البيانات تشتغل لما تكونون مسجّلين دخول في Claude. سجّلوا دخول وافتحوا الرابط من جديد.');
 if(isOwn===false)return box('هذي الصفحة لصاحب اللعبة بس','تقدرون تلعبون عادي، بس التعديل على الأسئلة لصاحب اللعبة.');
 if(!cmsOn)return box(cmsErr?'القاعدة ما ترد':'لحظة…',cmsErr?'ما قدرنا نوصل لقاعدة البيانات للحين. تأكدوا من الاتصال، والصفحة بتكمل لحالها لما ترد.':'نحمّل التعديلات المحفوظة.');
 const iss=admIssues();
 // v70: المركز مقسوم لمجموعات، وعلى الجوال قائمة منسدلة بدل الشريط الطويل
 const NAVG=admNav();
 const nav=[].concat(...NAVG.map(g=>g[1]));
 const navOk=nav.filter(n=>tabOk(n[0]));if(!tabOk(ADM.tab))ADM.tab=navOk[0]?navOk[0][0]:'home';
 const side=`<aside class="anav" aria-label="أقسام مركز التحكم">${WEB&&AROLE?`<p class="arole">${esc(ROLES[AROLE]||'')}</p>`:''}<label class="anavsel"><span>القسم</span><select id="admnav" class="asel">${NAVG.map(([gn,L])=>{const ok=L.filter(n=>tabOk(n[0]));return ok.length?`<optgroup label="${gn}">${ok.map(([t,n])=>`<option value="${t}"${ADM.tab===t?' selected':''}>${n}${t==='review'&&iss.length?' ('+iss.length+')':''}${t==='approve'&&draftN()?' ('+draftN()+')':''}</option>`).join('')}</optgroup>`:'';}).join('')}</select></label>${NAVG.map(([gn,L])=>{const ok=L.filter(n=>tabOk(n[0]));return ok.length?`<p class="angh">${gn}</p>`+ok.map(([t,n,ic])=>`<button type="button" class="anb${ADM.tab===t?' on':''}" data-act="adm" data-do="tab" data-t="${t}"${ADM.tab===t?' aria-current="page"':''}>${icon(ic)}<span>${n}</span>${t==='review'&&iss.length?`<em>${iss.length}</em>`:''}${t==='approve'&&draftN()?`<em>${draftN()}</em>`:''}</button>`).join(''):'';}).join('')}${WEB?'':'<p class="anote">هذي نسخة Claude: البيانات محفوظة داخلها. الإحصائيات والمستخدمين والبلاغات في نسخة الموقع.</p>'}</aside>`;
 const body=ADM.tab==='cats'?admCats():ADM.tab==='qs'?admQs(false):ADM.tab==='feud'?admQs(true):ADM.tab==='daily'?admDaily():ADM.tab==='orders'?admOrders():ADM.tab==='hrf'?admHrf():ADM.tab==='top'?admTop():ADM.tab==='review'?admReview(iss):ADM.tab==='log'?admLogView():ADM.tab==='set'?admSettings():ADM.tab==='groups'?admGroups():ADM.tab==='tools'?admTools()+admBackupBlock():ADM.tab==='events'?admEvents():ADM.tab==='reports'?admReports():ADM.tab==='sponsors'?admSponsors():ADM.tab==='notes'?admNotes():ADM.tab==='codes'?admCodes():ADM.tab==='discounts'?admDiscounts():ADM.tab==='packs'?admPacks():ADM.tab==='support'?admSupport():ADM.tab==='judge'?admJudge():ADM.tab==='admins'?admAdmins():ADM.tab==='team'?admTeam():ADM.tab==='approve'?admApprove():ADM.tab==='users'?admUsers():ADM.tab==='preview'?admPreviewPage():admHome(iss);
 return `<main class="adm">${head}<div class="agrid">${side}<section class="amain">${body}</section></div>${ADM.ed?admEditor():''}${ADM.toast?`<p class="atoast${ADM.bad?' bad':''}" id="admtoast" role="status">${esc(ADM.toast)}</p>`:''}</main>`;}
function admHome(iss){const it=admItems(),vis=CATS.filter(c=>!c.hidden&&c.id!=='fdg'),hidC=CATS.filter(c=>c.hidden&&c.id!=='fdg').length;
 const nEd=it.filter(x=>x.st==='edit').length,nNew=it.filter(x=>x.st==='new').length,nHid=it.filter(x=>x.hid).length,nFd=byId.fdg?byId.fdg.pool.length:0;
 const stat=(n,l,act)=>`<button type="button" class="astat" ${act||'disabled'}><b class="ltr">${n}</b><span>${l}</span></button>`;
 return `<h1 class="atitle">الرئيسية</h1>${reviewMe()?`<p class="anote ainfo">تعديلاتك على المحتوى والإعدادات تروح للمدير العام أول، وتطلع للاعبين بعد موافقته. تشوفها أنت على طول هني.${(()=>{const me=sbUid(),n=Object.keys(DRAFTS).filter(k=>DRAFTS[k].uid===me).length;return n?' عندك '+n+' تعديل ينتظر الموافقة.':'';})()}</p>${(()=>{const me=sbUid(),L=Object.keys(DRAFTS).filter(k=>DRAFTS[k].uid===me).map(k=>DRAFTS[k]).sort((a,b)=>b.at-a.at);return L.length?`<div class="ablock"><h2>تعديلاتك اللي تنتظر الموافقة</h2><div class="alist">${L.map(d=>`<div class="aitem"><span class="am"><b>${esc(draftLbl(d.doc,d))}</b><small>${esc(admTime(+d.at||0))}${draftWhat(d)?'، '+esc(draftWhat(d)):''}</small></span><em class="chip">تنتظر</em></div>`).join('')}</div></div>`:'';})()}`:''}<p class="asub">الأرقام هذي من المحتوى الحقيقي في اللعبة الحين، بعد تعديلاتك.</p>
 <div class="astats">${stat(NQ,'سؤال في طازة')}${stat(vis.length,'فئة ظاهرة')}${stat(hidC,'فئة مخفية','data-act="adm" data-do="tab" data-t="cats"')}${stat(nFd,'سؤال «وش قالوا الناس»','data-act="adm" data-do="tab" data-t="feud"')}${stat(nEd,'سؤال معدّل','data-act="adm" data-do="qst" data-s="edit"')}${stat(nNew,'سؤال جديد','data-act="adm" data-do="qst" data-s="new"')}${stat(nHid,'سؤال مخفي','data-act="adm" data-do="qst" data-s="hid"')}${stat(iss.length,'شي يحتاج مراجعة','data-act="adm" data-do="tab" data-t="review"')}</div>
 <div class="arow2"><div class="ablock"><h2>إجراءات سريعة</h2><div class="aquick"><button type="button" class="btn go" data-act="adm" data-do="newq">سؤال جديد</button><button type="button" class="btn ghost" data-act="adm" data-do="newfd">سؤال «وش قالوا الناس»</button><button type="button" class="btn ghost" data-act="adm" data-do="newcat">فئة جديدة</button></div></div>
 <div class="ablock"><h2>آخر التعديلات</h2>${ADMLOG.length?`<ul class="alog">${ADMLOG.slice(0,6).map(admLogLi).join('')}</ul>`:'<p class="aempty">ما فيه تعديلات للحين.</p>'}</div></div>
${admAlertsBlock(iss)}${admRecent()}${admChart()}
 ${admStatsBlock()}`;}
function admCats(){if(WEB&&isOwn&&!ADMSTAT)admLoadStats();const f=ADM.q?nrmQ(ADM.q).trim():'';
 const cs=ADM.cs||'',rows=CATS.filter(c=>{if(c.id==='fdg'||(ADM.g&&c.g!==ADM.g)||(f&&!nrmQ(unesc(c.n)+' '+unesc(c.t||'')).includes(f)))return false;const m=CMSD[c.id]&&CMSD[c.id].cat||{};
  return !cs||(cs==='vis'&&!c.hidden)||(cs==='hid'&&c.hidden)||(cs==='ed'&&CMSD[c.id]&&!m.isNew)||(cs==='new'&&m.isNew)||(cs==='feat'&&m.feat)||(cs==='season'&&(m.from||m.until))||(cs==='few'&&c.pool.length<6);});
 const gname=k=>{const g=GROUPS.find(x=>x.k===k);return g?esc(g.n):'';};
 return `<div class="atop"><h1 class="atitle">الفئات</h1><button type="button" class="btn go" data-act="adm" data-do="newcat">فئة جديدة</button></div>
 <div class="afilters"><input id="admq" class="ain" type="search" value="${esc(ADM.q)}" placeholder="ابحث باسم الفئة" aria-label="ابحث في الفئات"><select id="admg" class="asel" aria-label="القسم"><option value="">كل الأقسام</option>${admGroupOpts(ADM.g)}</select><select id="admcs" class="asel" aria-label="الحالة"><option value="">كل الحالات</option>${[['vis','ظاهرة'],['hid','مخفية'],['ed','فيها تعديل'],['new','جديدة'],['feat','مميزة'],['season','موسمية'],['few','أقل من 6 أسئلة']].map(([v,n])=>`<option value="${v}"${ADM.cs===v?' selected':''}>${n}</option>`).join('')}</select></div>
 <p class="acount">${rows.length} فئة</p><div class="alist">${rows.map(c=>{const n=[0,0,0];c.pool.forEach(q=>n[TIER(q[0])]++);const d=CMSD[c.id];
  return `<button type="button" class="aitem" data-act="adm" data-do="opencat" data-c="${esc(c.id)}"><span class="aic">${icon(c.ic)}</span><span class="am"><b>${c.n}</b><small>${gname(c.g)}، ${c.pool.length} سؤال (200: ${n[0]}، 400: ${n[1]}، 600: ${n[2]})${(()=>{const u=catUse();return u?'، انلعبت '+(u[c.id]||0)+' مرة':'';})()}${d&&d.at?'، آخر تعديل '+esc(admTime(d.at)):''}</small></span>${d&&d.cat&&d.cat.feat?'<em class="chip ed">مميزة</em>':''}${d&&d.cat&&(d.cat.from||d.cat.until)?'<em class="chip">موسمية</em>':''}${c.hidden?'<em class="chip off">مخفية</em>':''}${d&&d.cat&&d.cat.isNew?'<em class="chip new">جديدة</em>':d?'<em class="chip ed">فيها تعديل</em>':''}</button>`;}).join('')}</div>`;}
function admQs(feud){const f=ADM.q?nrmQ(ADM.q).trim():'';
 let it=admItems().filter(x=>feud?fdCat(x.c):!fdCat(x.c));
 if(!feud&&ADM.g)it=it.filter(x=>byId[x.c]&&byId[x.c].g===ADM.g);
 if(ADM.c&&(feud?fdCat(ADM.c):!fdCat(ADM.c)))it=it.filter(x=>x.c===ADM.c);
 if(ADM.t!=='')it=it.filter(x=>TIER(x.row[0])===+ADM.t);
 if(ADM.st==='hard'){const L=admJL()||[],m={};L.forEach(z=>{const k=z.cat+'|'+z.qtext;m[k]=m[k]||[0,0];m[k][0]++;if(z.verdict!=='yes')m[k][1]++;});const K=x=>x.c+'|'+unesc(x.row[1]);it=it.filter(x=>!x.del&&m[K(x)]&&m[K(x)][1]).sort((a,b)=>m[K(b)][1]-m[K(a)][1]);}
 else if(ADM.st==='del')it=it.filter(x=>x.del);else{it=it.filter(x=>!x.del);if(ADM.st==='hid')it=it.filter(x=>x.hid);else if(ADM.st)it=it.filter(x=>x.st===ADM.st&&!x.hid);}
 if(f)it=it.filter(x=>nrmQ(x.row[1]+' '+x.row[2]+' '+(x.row[5]&&Array.isArray(x.row[5].ans)?x.row[5].ans.map(a=>a[0]).join(' '):'')).includes(f));
 const PER=40,pages=Math.max(1,Math.ceil(it.length/PER));if(ADM.page>=pages)ADM.page=pages-1;const pg=it.slice(ADM.page*PER,ADM.page*PER+PER);
 const cats=feud?CATS.filter(c=>fdCat(c.id)):null;
 return `<div class="atop"><h1 class="atitle">${feud?'وش قالوا الناس':'بنك الأسئلة'}</h1><button type="button" class="btn go" data-act="adm" data-do="${feud?'newfd':'newq'}">${feud?'سؤال «وش قالوا الناس»':'سؤال جديد'}</button></div>
 <div class="afilters"><input id="admq" class="ain" type="search" value="${esc(ADM.q)}" placeholder="${feud?'ابحث في السؤال أو الأجوبة':'ابحث في السؤال أو الجواب'}" aria-label="بحث">
 ${feud?'':`<select id="admg" class="asel" aria-label="القسم"><option value="">كل الأقسام</option>${admGroupOpts(ADM.g)}</select>`}
 <select id="admc" class="asel" aria-label="الفئة"><option value="">كل الفئات</option>${feud?cats.map(c=>`<option value="${esc(c.id)}"${c.id===ADM.c?' selected':''}>${c.n}</option>`).join(''):CATS.filter(c=>c.id!=='fdg'&&!fdCat(c.id)&&(!ADM.g||c.g===ADM.g)).map(c=>`<option value="${esc(c.id)}"${c.id===ADM.c?' selected':''}>${c.n}</option>`).join('')}</select>
 <select id="admt" class="asel" aria-label="${feud?'الجولة':'النقاط'}"><option value="">${feud?'كل الجولات':'كل النقاط'}</option>${PTS3.map((p,i)=>`<option value="${i}"${ADM.t===String(i)?' selected':''}>${feud?['×1','×2','×3'][i]:p}</option>`).join('')}</select>
 <select id="adms" class="asel" aria-label="الحالة"><option value="">كل الحالات</option>${[['base','أصلي'],['edit','معدّل'],['new','جديد'],['draft','مسودة'],['hid','مخفي'],['del','محذوف']].concat(WEB?[['hard','الأكثر غلط في اللعب']]:[]).map(([v,n])=>`<option value="${v}"${ADM.st===v?' selected':''}>${n}</option>`).join('')}</select></div>
 <p class="acount">${it.length} سؤال${pages>1?`، صفحة ${ADM.page+1} من ${pages}`:''} <button type="button" class="alink" data-act="adm" data-do="selpage">حدّد الصفحة</button></p>
 ${ADM.sel.size?`<div class="abulk" role="region" aria-label="إجراءات جماعية"><b>${ADM.sel.size} محدد</b><button type="button" class="btn ghost sm" data-act="adm" data-do="bhide">أخفها</button><button type="button" class="btn ghost sm" data-act="adm" data-do="bshow">أظهرها</button><select id="admmv" class="asel" aria-label="انقل إلى فئة"><option value="">انقل إلى…</option>${feud?CATS.filter(z=>fdCat(z.id)).map(z=>`<option value="${esc(z.id)}">${z.n}</option>`).join(''):admCatOpts('',false)}</select><button type="button" class="btn ghost sm" data-act="adm" data-do="bmove">انقل</button><button type="button" class="btn ghost sm danger" data-act="adm" data-do="bdel">احذف الجديدة</button><button type="button" class="alink" data-act="adm" data-do="selnone">إلغاء التحديد</button></div>`:''}
 <div class="alist">${pg.map(x=>{const c=byId[x.c],a=x.row[5]&&Array.isArray(x.row[5].ans)?x.row[5].ans:null;
  const sk=admSelKey(x);return `<div class="arq"><input type="checkbox" class="acb" data-sk="${esc(sk)}"${ADM.sel.has(sk)?' checked':''} aria-label="حدّد السؤال"><button type="button" class="aitem q" data-act="adm" data-do="openq" data-c="${esc(x.c)}" data-k="${esc(x.k)}"><span class="ap ltr">${feud?['×1','×2','×3'][TIER(x.row[0])]:x.row[0]}</span><span class="am"><b>${x.row[1]}</b><small>${a?a.map(y=>y[0]+' '+y[1]).join('، '):'الجواب: '+x.row[2]}</small><small class="ac">${c?c.n:''}</small></span>${x.del?'<em class="chip off">محذوف</em>':x.hid?'<em class="chip off">مخفي</em>':x.st!=='base'?`<em class="chip ${x.st==='new'?'new':x.st==='draft'?'dr':'ed'}">${ADM_ST[x.st]}</em>`:''}</button></div>`;}).join('')||'<p class="aempty">ما فيه أسئلة بهذا البحث.</p>'}</div>
 ${pages>1?`<div class="apager"><button type="button" class="btn ghost sm" data-act="adm" data-do="page" data-n="-1"${ADM.page?'':' disabled'}>السابق</button><button type="button" class="btn ghost sm" data-act="adm" data-do="page" data-n="1"${ADM.page<pages-1?'':' disabled'}>التالي</button></div>`:''}`;}
function admReview(iss){return `<h1 class="atitle">المراجعة</h1><p class="asub">فحص تلقائي للمحتوى بعد تعديلاتك: أسئلة بدون جواب، أسئلة مكررة، مجموع نقاط وش قالوا الناس، وفئات ناقصة ما تقدر اللعبة تسحب منها.</p>
 ${(()=>{const old=admItems().filter(x=>!x.hid&&!x.del&&byId[x.c]&&!byId[x.c].hidden&&(byId[x.c].g==='fresh'||OLDRX.test(unesc(x.row[1])+' '+unesc(x.row[2])))).slice(0,80);return old.length?`<details class="ablock aold"><summary>${old.length>=80?'80+':old.length} سؤال ممكن معلومته تتغيّر مع الوقت (أخبار، أو فيه «حالياً» أو سنة). تأكد منها كل فترة.</summary><div class="alist">${old.map(x=>`<button type="button" class="aitem q" data-act="adm" data-do="openq" data-c="${esc(x.c)}" data-k="${esc(x.k)}"><span class="am"><b>${x.row[1]}</b><small>الجواب: ${x.row[2]}</small><small class="ac">${byId[x.c].n}</small></span></button>`).join('')}</div></details>`:'';})()}
 ${iss.length?`<div class="alist">${iss.map(i=>i.x?`<button type="button" class="aitem warn" data-act="adm" data-do="openq" data-c="${esc(i.x.c)}" data-k="${esc(i.x.k)}"><span class="am"><b>${esc(i.m)}</b><small>${i.x.row[1]}</small><small class="ac">${byId[i.x.c]?byId[i.x.c].n:''}</small></span></button>`:`<button type="button" class="aitem warn" data-act="adm" data-do="opencat" data-c="${esc(i.cat)}"><span class="am"><b>${esc(i.m)}</b><small class="ac">${byId[i.cat]?byId[i.cat].n:esc(i.cat)}</small></span></button>`).join('')}</div>`:'<p class="aempty ok">كل شي سليم. ما فيه شي يحتاج مراجعة.</p>'}`;}
const ADM_ACT={approve:'وافق على تعديل',reject:'رفض تعديل',pk:'حزمة متجر',disc:'كود خصم',backup:'نسخة احتياطية',restore:'استرجاع نسخة',sp:'رعاية',nt:'إشعار',code:'أكواد',cfg:'غيّر',ev:'حفظ فعالية',evdel:'حذف فعالية',draft:'حفظ مسودة',del2:'حذف سؤال أصلي',delcat:'حذف فئة',edit:'عدّل سؤال',add:'أضاف سؤال',hide:'أخفى سؤال',show:'أظهر سؤال',restore:'رجّع سؤال لأصله',del:'حذف سؤال جديد',cat:'عدّل فئة',newcat:'سوّى فئة'};
function admLogLi(e){const c=byId[e.c]||(e.c==='_hrf'?{n:'أسئلة حروف'}:e.c==='_top'?{n:'قوائم توب 10'}:null);return `<li><span class="lt">${esc(admTime(e.t))}</span><b>${esc(ADM_ACT[e.a]||String(e.a||''))}</b>${e.by?`<span class="lby ltr">${esc(e.by)}</span>`:''}${c?`<span class="lc">${c.n}</span>`:''}${e.b||e.n?`<span class="ld">${e.b?`<s>${esc(String(e.b).slice(0,120))}</s>`:''}${e.n?`<span>${esc(String(e.n).slice(0,120))}</span>`:''}</span>`:''}</li>`;}
function admLogView(){const f=ADM.lq?nrmQ(ADM.lq).trim():'';const L=ADMLOG.filter(e=>(!ADM.la||e.a===ADM.la)&&(!ADM.lby||e.by===ADM.lby||e.by2===ADM.lby)&&(!f||nrmQ([e.b,e.n,e.by,byId[e.c]?unesc(byId[e.c].n):'',ADM_ACT[e.a]].join(' ')).includes(f)));
 return `<h1 class="atitle">سجل العمليات</h1><p class="asub">كل تعديل على المحتوى، مع القيمة القديمة والجديدة. يحتفظ بآخر 14 يوم.</p><div class="afilters"><input id="admlq" class="ain" type="search" value="${esc(ADM.lq||'')}" placeholder="ابحث في السجل" aria-label="ابحث في السجل"><select id="admla" class="asel" aria-label="نوع العملية"><option value="">كل العمليات</option>${Object.keys(ADM_ACT).map(k=>`<option value="${k}"${ADM.la===k?' selected':''}>${esc(ADM_ACT[k])}</option>`).join('')}</select><select id="admlby" class="asel" aria-label="منو سوّاها"><option value="">كل الأشخاص</option>${[...new Set(ADMLOG.map(e=>e.by).filter(Boolean).concat(ADM.lby?[ADM.lby]:[]))].sort().map(b=>`<option value="${esc(b)}"${ADM.lby===b?' selected':''}>${esc(b)}</option>`).join('')}</select></div>${ADM.lby?`<p class="asub">شغل <b class="ltr">${esc(ADM.lby)}</b>: ${L.length} عملية في آخر 14 يوم${(()=>{const c={};L.forEach(e=>{const k=ADM_ACT[e.a]||e.a;c[k]=(c[k]||0)+1;});return Object.keys(c).length?' ('+Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,5).map(k=>k+' '+c[k]).join('، ')+')':'';})()}.</p>`:''}${L.length?`<ul class="alog big">${L.map(admLogLi).join('')}</ul>`:'<p class="aempty">ما فيه عمليات بهذا البحث.</p>'}`;}
// المحرر: سؤال، سؤال «وش قالوا الناس»، أو فئة
function admFind(c,k){return admItems().find(x=>x.c===c&&x.k===k)||null;}
function admEditor(){const E=ADM.ed;let inner='';
 if(E.kind==='ev'){inner=admEvEditor();}
 else if(E.kind==='sp'||E.kind==='nt'){inner=admDocEditor();}
 else if(E.kind==='pk'){inner=admPackEditor();}
 else if(E.kind==='cat'){const c=E.c?byId[E.c]:null,isNew=!c;
  inner=`<h2>${isNew?'فئة جديدة':'تعديل الفئة'}</h2><form id="admcf" class="aform" autocomplete="off">
  <label>اسم الفئة<input name="n" class="ain" maxlength="40" required value="${c?esc(unesc(c.n)):''}"></label>
  <label>وصف قصير<input name="t" class="ain" maxlength="90" value="${c?esc(unesc(c.t||'')):''}"></label>
  ${c&&fdCat(c.id)?'':`<label>القسم<select name="g" class="asel">${admGroupOpts(c?c.g:(ADM.g||'know'))}</select></label>`}
  <fieldset class="aicons"><legend>الأيقونة</legend>${CMS_ICONS.map(ic=>`<label class="aicn"><input type="radio" name="ic" value="${ic}"${(c?c.ic:'spark')===ic?' checked':''}><span>${icon(ic)}</span></label>`).join('')}</fieldset>
  ${c?`<label class="achk"><input type="checkbox" name="hidden"${(CMSD[c.id]&&CMSD[c.id].cat&&CMSD[c.id].cat.hidden)||(CMS0[c.id]&&CMS0[c.id].hidden&&!(CMSD[c.id]&&CMSD[c.id].cat&&CMSD[c.id].cat.hidden===false))?' checked':''}> مخفية: ما تطلع للاعبين في شاشة اختيار الفئات</label>`:''}${c?`<label class="achk"><input type="checkbox" name="kid"${KIDS.includes(c.id)?' checked':''}> تطلع في قسم «للأطفال» وفي العشوائي لما يكون فيه أطفال</label>`:''}
  ${(()=>{const m=c&&CMSD[c.id]&&CMSD[c.id].cat||{};return `<label class="achk"><input type="checkbox" name="feat"${m.feat?' checked':''}> مميزة: تطلع أول قسمها</label><label class="achk"><input type="checkbox" name="lock"${m.lock?' checked':''}> مدفوعة: مقفلة وتنفتح بكود (من صفحة أكواد الفئات)</label>${imgField('img','صورة الفئة (بدل الأيقونة)',m.img)}<div class="anums"><label>ترتيبها في القسم (رقم أصغر = أول)<input name="o" type="number" min="0" max="999" class="ain ltr" value="${m.o!=null&&m.o!==''?esc(String(m.o)):''}"></label><label>تظهر من تاريخ (موسمية)<input name="from" type="date" class="ain ltr" value="${esc(m.from||'')}"></label><label>لين تاريخ<input name="until" type="date" class="ain ltr" value="${esc(m.until||'')}"></label></div>`;})()}
  ${isNew?'<p class="anote">بعد ما تسويها، ضيف لها أسئلة: سؤالين على الأقل من كل مستوى (200 و400 و600) عشان اللعبة تقدر تسحب منها.</p>':''}
  <div class="aacts"><button type="submit" class="btn go"${ADM.busy?' disabled':''}>${isNew?'سوّ الفئة':'احفظ'}</button>${c&&!fdCat(c.id)?'<button type="button" class="btn ghost" data-act="adm" data-do="copycat">انسخ الفئة</button>':''}${c&&/^u_/.test(c.id)?'<button type="button" class="btn ghost danger" data-act="adm" data-do="delcat">احذف الفئة</button>':''}<button type="button" class="btn ghost" data-act="adm" data-do="close">إلغاء</button></div></form>`;}
 else{const x=E.k?admFind(E.c,E.k):null,c=byId[E.c],feud=E.kind==='feud',r=x?x.row:null;
  const a=feud?(E.ans||(r&&r[5]&&Array.isArray(r[5].ans)?r[5].ans.map(y=>[unesc(y[0]),y[1],y[2]?unesc(y[2]):'']):[['',30,''],['',25,''],['',20,''],['',15,''],['',10,'']])):null;
  const sum=a?a.reduce((s,y)=>s+(+y[1]||0),0):0;
  inner=`<h2>${x?(feud?'تعديل سؤال «وش قالوا الناس»':'تعديل السؤال'):(feud?'سؤال «وش قالوا الناس» جديد':'سؤال جديد')}</h2>
  ${x?`<p class="astate">${x.hid?'<em class="chip off">مخفي</em>':''}<em class="chip ${x.st==='new'?'new':x.st==='edit'?'ed':''}">${ADM_ST[x.st]}</em>${c?` في «${c.n}»`:''}</p>`:''}
  ${x&&WEB?(()=>{const st=qStat(x.c,x.row[1]);return st&&st.n?`<p class="anote">انجاوب ${st.n} مرة في اللعب، ونسبة الصح ${Math.round(st.y/st.n*100)}%</p>`:'';})():''}<form id="${feud?'admff':'admf'}" class="aform" autocomplete="off">
  ${x?'':`<label>الفئة<select name="c" class="asel" required>${feud?CATS.filter(z=>fdCat(z.id)).map(z=>`<option value="${esc(z.id)}"${z.id===E.c?' selected':''}>${z.n}</option>`).join(''):admCatOpts(E.c,false)}</select></label>`}
  <label>السؤال<textarea name="q" class="ain" maxlength="300" rows="2" required>${r?esc(unesc(r[1])):''}</textarea></label>
  ${feud?`<fieldset class="afd"><legend>الأجوبة (من 4 لين 8، الأعلى أول، والمجموع 100)</legend><ol class="afdl">${a.map((y,i)=>`<li><input name="at${i}" class="ain fdt" maxlength="60" value="${esc(y[0])}" placeholder="الجواب ${i+1}" aria-label="الجواب ${i+1}"><input name="ap${i}" class="ain fdp ltr" type="number" min="1" max="100" value="${+y[1]||''}" aria-label="نقاط الجواب ${i+1}"><input name="aa${i}" class="ain fda" maxlength="120" value="${esc(y[2]||'')}" placeholder="بدائل: موتر / سيارة" aria-label="بدائل الجواب ${i+1}">${a.length>4?`<button type="button" class="btn ghost sm" data-act="adm" data-do="fdrm" data-i="${i}" aria-label="شيل الجواب ${i+1}">✕</button>`:''}</li>`).join('')}</ol>
   <p class="afdsum${sum===100?' ok':''}" id="admsum">المجموع: <b class="ltr">${sum}</b> من 100</p>${a.length<8?'<button type="button" class="btn ghost sm" data-act="adm" data-do="fdadd">زيد جواب</button>':''}</fieldset>
   <label>الجولة<select name="p" class="asel">${PTS3.map((p,i)=>`<option value="${p}"${(r?r[0]:200)===p?' selected':''}>${['عادي ×1 (الجولة 1 و2)','دبل ×2 (الجولة 3 و4)','تربل ×3 (الجولة 5 و6)'][i]}</option>`).join('')}</select></label>`
  :`<label>الجواب<input name="a" class="ain" maxlength="200" required value="${r?esc(unesc(r[2])):''}"></label>
   <label>النقاط<select name="p" class="asel">${PTS3.map((p,i)=>`<option value="${p}"${(r?r[0]:200)===p?' selected':''}>${p} (${LVL[i]})</option>`).join('')}</select></label>
   <label>شرح يطلع بعد الجواب (اختياري)<input name="n" class="ain" maxlength="300" value="${r&&r[3]?esc(unesc(r[3])):''}"></label>
   <label>أجوبة مقبولة ثانية (اختياري، تنفصل بـ /)<input name="alt" class="ain" maxlength="200" value="${r&&r[5]&&r[5].alt?esc(unesc(r[5].alt)):''}" placeholder="مثلاً: موتر / سيارة"></label>
   <label>تلميح (اختياري)<input name="h" class="ain" maxlength="200" value="${r&&r[4]?esc(unesc(r[4])):''}"></label>
   ${imgField('img','صورة تطلع مع السؤال (اختياري)',r&&r[5]&&r[5].img)}
   <label>فيديو يطلع مع السؤال (اختياري: رابط https لملف mp4 أو webm)<input name="vu" class="ain ltr" maxlength="400" value="${r&&r[5]&&r[5].vu?esc(r[5].vu):''}" placeholder="https://…/clip.mp4"></label>
   ${c&&['shadow','hole','zoom','parade','odd'].includes(c.fmt)?`<fieldset class="akid"><legend>رسمة سؤال الصغار</legend><p class="asub">${({shadow:'الإيموجي اللي يطلع ظله',hole:'الإيموجي اللي ورا الثقب',zoom:'الإيموجي اللي يكبر',parade:'الإيموجي اللي يعدّونه، وكم مرة يمر، وإيموجيات ثانية تمر معه',odd:'الإيموجي اللي يتكرر، والإيموجي الغريب بينهم'})[c.fmt]}</p>
    <div class="anums"><label>الإيموجي<input name="ke" class="ain" maxlength="8" required value="${r&&r[5]&&r[5].e?esc(r[5].e):''}"></label>${c.fmt==='parade'?`<label>كم مرة يمر<input name="kn" type="number" min="1" max="9" class="ain" value="${r&&r[5]&&r[5].n?r[5].n:3}"></label><label>إيموجيات ثانية<input name="kg" class="ain" maxlength="16" value="${r&&r[5]&&r[5].g?esc(r[5].g):''}"></label>`:''}${c.fmt==='odd'?`<label>الغريب<input name="kx" class="ain" maxlength="8" required value="${r&&r[5]&&r[5].x?esc(r[5].x):''}"></label>`:''}</div></fieldset>`:c&&c.fmt?`<p class="anote">هذي الفئة لها طريقة لعب خاصة (${esc(c.fmt)})، والتعديل هنا على النص بس.</p>`:''}`}
  <div class="aacts"><button type="submit" class="btn go"${ADM.busy?' disabled':''}>${x&&x.st==='draft'?'احفظ المسودة':x?'احفظ':'انشر'}</button>
  ${!x?'<button type="button" class="btn ghost" data-act="adm" data-do="savedraft">احفظ مسودة</button>':''}${x&&x.st==='draft'?'<button type="button" class="btn ghost" data-act="adm" data-do="pub">انشره</button>':''}
  <button type="button" class="btn ghost" data-act="adm" data-do="pv">معاينة</button>
  ${x&&x.del?'<button type="button" class="btn ghost" data-act="adm" data-do="show">رجّعه</button>':x&&x.st!=='new'&&x.st!=='draft'?'<button type="button" class="btn ghost danger" data-act="adm" data-do="delbase">احذفه</button>':''}
  ${x&&x.del?'':x?(x.hid?'<button type="button" class="btn ghost" data-act="adm" data-do="show">أظهره</button>':'<button type="button" class="btn ghost" data-act="adm" data-do="hide">أخفه عن اللاعبين</button>'):''}
  ${x&&x.st==='edit'?'<button type="button" class="btn ghost" data-act="adm" data-do="restore">رجّعه لأصله</button>':''}
  ${x&&(x.st==='new'||x.st==='draft')?'<button type="button" class="btn ghost danger" data-act="adm" data-do="del">احذفه</button>':''}
  ${x?'<button type="button" class="btn ghost" data-act="adm" data-do="dup">انسخه</button>':''}
  <button type="button" class="btn ghost" data-act="adm" data-do="close">إلغاء</button></div>
  ${x&&x.st==='edit'&&x.base?`<p class="anote">الأصل: ${x.base[1]} ← ${x.base[2]}</p>`:''}<div id="admpv"></div></form>`;}
 return `<div class="ov sheet adm-ov" role="dialog" aria-modal="true" aria-label="المحرر"><div class="card aed">${inner}</div></div>`;}
function admReadAns(f){const a=[];for(let i=0;i<8;i++){const t=f.elements['at'+i];if(!t)break;a.push([t.value,+(f.elements['ap'+i]||{}).value||0,(f.elements['aa'+i]||{}).value||'']);}return a;}
function admSubmit(f){const g=n=>f.elements[n]?f.elements[n].value:'',ck=n=>!!(f.elements[n]&&f.elements[n].checked);
 if(f.id==='admlogin'){admDoLogin('in',f);return;}
 if(f.id==='admsf'){if(ADM.busy)return;const secs=String(g('secs')).split(/[^\d]+/).map(Number).filter(v=>v>=10&&v<=300);if(!secs.length){admToast('اكتب وقت واحد على الأقل بين 10 و300 ثانية',1);return;}
  const life={};LIFE0.forEach(l=>{life[l.k]={on:ck('lon_'+l.k),b:cmsTxt(g('lb_'+l.k),24)};});if(LIFE0.filter(l=>life[l.k].on).length<3){admToast('خلّ 3 وسائل مساعدة مفعّلة على الأقل، لأن كل فريق يختار 3',1);return;}
  const trial=Array.isArray(TRIAL_CFG)?TRIAL_CFG:[];
  const prices={};['g1','g2','g5','g10','night'].forEach(k=>{const v=+g('pr_'+k);if(v>0&&v<1000)prices[k]=Math.round(v*1000)/1000;});
  const pdTok=String(g('pdTok')||'').trim(),pdP={};let pdBad='';['g1','g2','g5','g10','night'].forEach(k=>{const v=String(g('pdp_'+k)||'').trim();if(!v)return;if(/^pri_[a-z0-9]{10,40}$/.test(v))pdP[k]=v;else pdBad=v;});
  if(AROLE&&AROLE!=='super')pdBad='';
  if(pdBad){admToast('رقم السعر في Paddle يبدأ بـ pri_ ، تأكد من: '+pdBad.slice(0,30),1);return;}
  if((!AROLE||AROLE==='super')&&pdTok&&!/^(test|live)_[A-Za-z0-9]{10,60}$/.test(pdTok)){admToast('الـ token يبدأ بـ test_ أو live_ (مو المفتاح السري)',1);return;}
  const pdEnv=g('pdEnv')==='production'?'production':'sandbox';
  if((!AROLE||AROLE==='super')&&ck('pdOn')&&(!pdTok||!Object.keys(pdP).length)){admToast('عشان تشغّل الدفع بالبطاقة: حط الـ token ورقم سعر واحد على الأقل',1);return;}
  if((!AROLE||AROLE==='super')&&pdTok&&((pdEnv==='production')!==/^live_/.test(pdTok))){admToast('البيئة الحقيقية تحتاج token يبدأ بـ live_، والتجربة test_',1);return;}
  const pdOwn=!AROLE||AROLE==='super',nc={paddle:pdOwn?{on:ck('pdOn'),env:pdEnv,token:pdTok,prices:pdP}:(CFGD&&CFGD.paddle),prices,trial,secs,sdef:+g('sdef'),steal:+g('steal'),surp:ck('surp'),final:ck('final'),life,fdT:+g('fdT'),faceT:+g('faceT'),fdSteal:+g('fdSteal'),fdm:[+g('fdm0'),+g('fdm1'),+g('fdm2')],fmOn:ck('fmOn'),fmGoal:+g('fmGoal'),fmPrize:+g('fmPrize'),fmT:[+g('fmT0'),+g('fmT1')]};
  if(['taza','feud','hrf','top'].every(k=>ck('goff_'+k))){admToast('لازم لعبة وحدة على الأقل تظهر',1);return;}
  const lk=[0,1,2].map(i=>({n:cmsTxt(g('bln'+i),20),u:String(g('blu'+i)).trim()})).filter(x=>x.u);if(lk.some(x=>!httpsOk(x.u))||(g('bsup').trim()&&!httpsOk(g('bsup')))){admToast('الروابط لازم تبدأ بـ https://',1);return;}
  Object.assign(nc,{games:Object.fromEntries(['taza','feud','hrf','top'].map(k=>[k,{n:cmsTxt(g('gn_'+k),30),d:cmsTxt(g('gd_'+k),200),off:ck('goff_'+k)}])),freeOff:!ck('freeOn'),dailyOff:!ck('dailyOn'),giftOff:!ck('giftOn'),startT:+g('startT'),stealOn:ck('stealOn'),sound0:ck('sound0'),survey:+g('survey'),brand:{tag:cmsTxt(g('btag'),60),sup:g('bsup').trim(),links:lk}});
  cfgSave(d=>Object.assign(d,nc),'إعدادات اللعب');return;}
 if(f.id==='admhf'){admHrfSubmit(f);return;}
 if(f.id==='admtf'){admTopSubmit(f);return;}
 if(f.id==='admef'){admEvSubmit(f);return;}
 if(f.id==='admspf'||f.id==='admntf'){admDocSubmit(f);return;}
 if(f.id==='admpkf'){admPackSubmit(f);return;}
 if(f.id==='admdcf'){admDiscSubmit(f);return;}
 if(f.id==='admaddf'){const em=g('email').trim(),rv=ck('rev')&&g('role')!=='super';admRpc('admin_upsert',{p_email:em,p_role:g('role'),p_disabled:false},'انضاف المدير',rv?'':'adm').then(ok=>{if(ok){f.reset();if(rv)admRpc('admin_set_extra',{p_email:em,p_tabs:null,p_review:true},'انضاف المدير، وتعديلاته تحتاج موافقتك','adm');}});return;}
 if(f.id==='admtabf'){const tb=[...f.querySelectorAll('input[name=tb]:checked')].map(x=>x.value),all=f.querySelectorAll('input[name=tb]').length;if(!tb.length){admToast('اختار قسم واحد على الأقل',1);return;}admRpc('admin_set_extra',{p_email:f.dataset.email,p_tabs:tb.length===all?null:tb,p_review:f.dataset.rev==='1'},'انحفظت أقسامه','adm').then(ok=>{if(ok){ADM.tabsFor='';}});return;}
 if(f.id==='admtkf'){const tt=g('tt').trim();if(!tt)return;admTask('POST','',{title:tt.slice(0,140),note:g('tn').trim().slice(0,600)||null,assignee:g('ta')||null,due:/^\d{4}-\d{2}-\d{2}$/.test(g('td'))?g('td'):null,created_by:sbUid()},'انضافت المهمة').then(()=>f.reset());return;}
 if(f.id==='admcodef'){const cats=[...f.querySelectorAll('input[name=cat]:checked')].map(x=>x.value),ph=clampN(g('pass'),0,8784,0),gm=clampN(g('games'),0,1000,0);if(!cats.length&&!ph&&!gm){admToast('اختر فئة، أو ألعاب، أو باقة',1);return;}const n=clampN(g('n'),1,200,1),mx=g('max')?clampN(g('max'),1,1000000,null):null,until=/^\d{4}-\d{2}-\d{2}$/.test(g('until'))?g('until'):null;
  const rows=[...Array(n)].map(()=>({code:evCode()+evCode().slice(0,3),cats,pass_hours:ph,games:gm,max_uses:mx,until,note:cmsTxt(g('note'),120)||null}));
  sbFetch('/rest/v1/codes',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(rows)}).then(()=>{admToast('انسوت '+n+' أكواد');admQuery('codes','/rest/v1/codes?select=*&order=created_at.desc',true);cmsLog({a:'code',n:n+' كود'}).catch(()=>{});}).catch(e=>admToast(e&&e.code==='invalid_argument'?'ما عندك صلاحية':'ما انسوت',1));return;}
 if(f.id==='admgf'){const groups=Object.assign({},CFGD.groups||{});GROUPS.forEach(x=>{const n=cmsTxt(g('gn_'+x.k),40);if(n)groups[x.k]={n,s:cmsTxt(g('gs_'+x.k),120)};});cfgSave(d=>{d.groups=groups;return d;},'الأقسام');return;}
 const E=ADM.ed;if(!E||ADM.busy)return;
 if(f.id==='admcf'){const n=cmsTxt(g('n'),40);if(!n){admToast('اكتب اسم الفئة',1);return;}
  const m={n,t:cmsTxt(g('t'),90),ic:(f.querySelector('input[name=ic]:checked')||{}).value||'spark'};if(f.elements.g)m.g=g('g');
  if(f.elements.feat){m.feat=!!f.elements.feat.checked;m.lock=!!(f.elements.lock&&f.elements.lock.checked);m.img=cmsTxt(g('img'),400);if(m.img&&!imgOk(m.img)){admToast('رابط الصورة لازم يبدأ بـ https وينتهي بصيغة صورة',1);return;}const o=g('o');m.o=o===''?null:clampN(o,0,999,null);const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';m.from=dt(g('from'));m.until=dt(g('until'));if(m.from&&m.until&&m.from>m.until){admToast('تاريخ البداية بعد النهاية',1);return;}}
  if(E.c){const c=byId[E.c];m.hidden=!!(f.elements.hidden&&f.elements.hidden.checked);if(f.elements.kid)m.kid=!!f.elements.kid.checked;const before=unesc(c.n);
   cmsSave(E.c,d=>{d.cat=Object.assign({},d.cat||{},m);return d;},{a:'cat',c:E.c,b:before,n:n+(m.hidden?' (مخفية)':'')}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});}
  else{const id='u_'+Math.random().toString(36).slice(2,9).replace(/[^a-z0-9]/g,'x');m.isNew=true;m.hidden=false;
   cmsSave(id,d=>{d.cat=m;d.add=[];return d;},{a:'newcat',c:id,n}).then(ok=>{if(ok){ADM.ed=null;ADM.tab='qs';ADM.g=m.g||'';ADM.c=id;ADM.page=0;renderAdmin();}});}
  return;}
 const feud=f.id==='admff',cid=E.k?E.c:g('c');if(!byId[cid]){admToast('اختر الفئة',1);return;}
 const e={q:cmsTxt(g('q'),300),p:+g('p')||200};if(!e.q){admToast('اكتب السؤال',1);return;}
 if(feud){const a=admReadAns(f).map(y=>[cmsTxt(y[0],60),Math.round(+y[1]||0),cmsTxt(y[2],120)]);
  if(a.length<4||a.length>8||a.some(y=>!y[0]||y[1]<1)){admToast('كل جواب يحتاج نص ونقاط، ومن 4 لين 8 أجوبة',1);return;}
  const sum=a.reduce((s,y)=>s+y[1],0);if(sum!==100){admToast('مجموع النقاط لازم 100، الحين '+sum,1);return;}
  a.sort((x,y)=>y[1]-x[1]);e.ans=a;}
 else{e.a=cmsTxt(g('a'),200);e.n=cmsTxt(g('n'),300);e.h=cmsTxt(g('h'),200);e.alt=cmsTxt(g('alt'),200);e.img=cmsTxt(g('img'),400);if(e.img&&!imgOk(e.img)){admToast('رابط الصورة لازم يبدأ بـ https وينتهي بصيغة صورة',1);return;}e.vu=cmsTxt(g('vu'),400).trim();if(e.vu&&!vidOk(e.vu)){admToast('رابط الفيديو لازم يبدأ بـ https وينتهي بـ mp4 أو webm',1);return;}if(f.elements.ke){e.ke=cmsTxt(g('ke'),8).trim();if(!e.ke){admToast('اكتب الإيموجي',1);return;}if(f.elements.kn)e.kn=clampN(g('kn'),1,9,3);if(f.elements.kg)e.kg=cmsTxt(g('kg'),16).trim();if(f.elements.kx){e.kx=cmsTxt(g('kx'),8).trim();if(!e.kx){admToast('اكتب الإيموجي الغريب',1);return;}}}if(!e.a){admToast('اكتب الجواب',1);return;}}
 const nTxt=e.q+' ← '+(feud?e.ans.map(y=>y[0]+' '+y[1]).join('، '):e.a);
 if(!E.k){const aid=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const dr=ADM.draft?1:0;ADM.draft=0;cmsSave(cid,d=>{d.add=(Array.isArray(d.add)?d.add:[]).concat([dr?{id:aid,e,dr:1}:{id:aid,e}]);return d;},{a:dr?'draft':'add',c:cid,n:nTxt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 const x=admFind(E.c,E.k);if(!x)return;const bTxt=unesc(x.row[1])+' ← '+(feud&&x.row[5]&&x.row[5].ans?x.row[5].ans.map(y=>unesc(y[0])+' '+y[1]).join('، '):unesc(x.row[2]));
 cmsSave(E.c,d=>{if(x.st==='new'||x.st==='draft'){d.add=(d.add||[]).map(y=>y&&'a:'+y.id===E.k?Object.assign({},y,{e}):y);}else{d.ed=Object.assign({},d.ed||{});d.ed[E.k]=e;}return d;},{a:'edit',c:E.c,k:E.k,b:bTxt,n:nTxt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});}
function cfgSave(mut,what){if(!DBX){admToast('القاعدة مب متصلة',1);return Promise.resolve(false);}ADM.busy=true;
 const run=cmsQ.then(async()=>{const cur=JSON.parse(JSON.stringify(CFGD||{}));const nd=mut(cur)||cur;nd.at=Date.now();if(reviewMe()){await draftSave('cfg',nd,{a:'cfg',n:what,t:Date.now()});try{await cmsLog({a:'cfg',n:what});}catch(e){}CFGD=nd;cmsApply();ADM.busy=false;renderAdmin();admToast('انرسل للمدير العام، ويطلع للاعبين بعد موافقته');return true;}await DBX.collection('cms').doc('cfg').set(nd);CFGD=nd;cmsApply();try{await cmsLog({a:'cfg',n:what});}catch(e){}ADM.busy=false;renderAdmin();admToast('انحفظت '+what);return true;})
 .catch(e=>{ADM.busy=false;admToast(e&&e.code==='invalid_argument'?'ما عندك صلاحية تعدّل':'ما انحفظ، جرّب مرة ثانية',1);return false;});cmsQ=run.then(()=>{},()=>{});return run;}
async function admDoLogin(kind,f){const email=String(f.elements.email.value||'').trim(),pw=String(f.elements.pw.value||'');if(!email||pw.length<6){ADM.login={email,msg:'اكتب الإيميل وكلمة مرور 6 أحرف أو أكثر',bad:1};renderAdmin();return;}
 ADM.login={email,busy:1};renderAdmin();const r=await sbAuth(kind,email,pw);
 if(r.err){ADM.login={email,msg:r.err,bad:1};renderAdmin();return;}
 if(r.confirm){ADM.login={email,msg:'وصلك إيميل تأكيد. افتح الرابط اللي فيه، وبعدها ارجع هني وسجّل دخول.'};renderAdmin();return;}
 ADM.login=null;isOwn=await sbIsAdmin();if(isOwn){try{AROLE=await sbFetch('/rest/v1/rpc/admin_role',{method:'POST',body:'{}'});}catch(e){AROLE=null;}await myxLoad();draftsLoad();}admStatAt=0;ADMSTAT=null;if(isOwn){admLogSub=null;admLogSub2();}renderAdmin();}
function admAct(d){const t=d.do;
 // v69: صفحات «حروف» و«توب 10»
 if(t==='opaid'){admOrderSet(d.id,{status:'paid'});return;}
 if(t==='ocancel'){admOrderSet(d.id,{status:'cancel'});return;}
 if(t==='ocode'){admOrderCode(d.id);return;}
 if(t==='ocopy'){admOrderCopy(d.c,d.r);return;}
 if(t==='dswap'){const k=d.k;cfgSave(c=>{c.dailyNo=(Array.isArray(c.dailyNo)?c.dailyNo:[]).filter(x=>x!==k).concat(k).slice(-200);return c;},'تبديل سؤال في تحدي اليوم').then(renderAdmin);return;}
 if(t==='dreset'){cfgSave(c=>{c.dailyNo=[];return c;},'رجّع أسئلة تحدي اليوم').then(renderAdmin);return;}
 if(t==='hL'){ADM.hL=d.l;ADM.hed=null;renderAdmin();return;}
 if(t==='hedit'){ADM.hed=d.k;renderAdmin();const f=document.getElementById('admhf');if(f)f.scrollIntoView({block:'center'});return;}
 if(t==='hnew'){ADM.hed='new';renderAdmin();return;}
 if(t==='hx'){ADM.hed=null;renderAdmin();return;}
 if(t==='hhide'||t==='hshow'){const k=d.k,on=t==='hhide';cmsSave('_hrf',cur=>{cur.hid=cur.hid||{};if(on)cur.hid[k]=1;else delete cur.hid[k];return cur;},{a:on?'hide':'show',c:'_hrf',x:k}).then(renderAdmin);return;}
 if(t==='tg'){ADM.tg=d.g;ADM.ted=null;renderAdmin();return;}
 if(t==='tedit'){ADM.ted=d.id;renderAdmin();window.scrollTo(0,0);return;}
 if(t==='tnew'){ADM.ted='new';renderAdmin();window.scrollTo(0,0);return;}
 if(t==='tx'){ADM.ted=null;renderAdmin();return;}
 if(t==='thide'||t==='tshow'){const id=d.id,on=t==='thide';cmsSave('_top',cur=>{cur.hid=cur.hid||{};if(on)cur.hid[id]=1;else delete cur.hid[id];return cur;},{a:on?'hide':'show',c:'_top',x:id}).then(renderAdmin);return;}
 if(t==='signup'){const f=document.getElementById('admlogin');if(f)admDoLogin('up',f);return;}
 if(t==='logout'){sbLogout().then(()=>{ADM.login=null;renderAdmin();});return;}
 if(t==='cfgreset'){cfgSave(dd=>{const k={groups:dd.groups,gnew:dd.gnew,gorder:dd.gorder};return k;},'الإعدادات الافتراضية');return;}
 if(t==='gnew'){const k='g_'+Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,'x');cfgSave(dd=>{dd.gnew=(Array.isArray(dd.gnew)?dd.gnew:[]).concat([{k}]);dd.groups=Object.assign({},dd.groups||{},{[k]:{n:'قسم جديد',s:''}});dd.gorder=GROUPS.map(x=>x.k).concat([k]);return dd;},'قسم جديد');return;}
 if(t==='gup'||t==='gdn'){const o=GROUPS.map(x=>x.k),i=o.indexOf(d.k),j=t==='gup'?i-1:i+1;if(i<0||j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];cfgSave(dd=>{dd.gorder=o;return dd;},'ترتيب الأقسام');return;}
 if(t==='impcheck'){const el=document.getElementById('admimp');ADM.impTxt=el?el.value:'';ADM.imp=admParse(ADM.impTxt);renderAdmin();return;}
 if(t==='impgo'){admImport();return;}
 if(t==='exp'){ADM.expTxt=admExportTxt();ADM.exp='1';renderAdmin();return;}
 if(t==='expsave'){(async()=>{let dl=null;try{dl=window.claude&&await window.claude.use('downloads');}catch(e){}if(!dl){admToast('التنزيل مب متاح هنا. انسخ النص بدله',1);return;}try{await dl.save({filename:'taza-questions.tsv',data:'\ufeff'+ADM.expTxt});}catch(e){admToast('ما تم التنزيل',1);}})();return;}
 if(t==='expcopy'){const el=document.getElementById('admexp');if(el){el.select();try{navigator.clipboard.writeText(el.value).then(()=>admToast('انتسخ'),()=>{document.execCommand&&document.execCommand('copy');admToast('انتسخ');});}catch(e){admToast('حدّد النص وانسخه',1);}}return;}
 if(t==='selpage'){document.querySelectorAll('.acb').forEach(b=>ADM.sel.add(b.dataset.sk));renderAdmin();return;}
 if(t==='selnone'){ADM.sel.clear();renderAdmin();return;}
 if(t==='bhide'||t==='bshow'||t==='bdel'){admBulk(t.slice(1));return;}
 if(t==='bmove'){const el=document.getElementById('admmv');admBulk('move',el?el.value:'');return;}
 if(t==='tab'){ADM.tab=d.t;ADM.ed=null;ADM.page=0;ADM.q='';if(d.t!=='qs'&&d.t!=='feud'){ADM.c='';ADM.t='';ADM.st='';}else{ADM.c='';}renderAdmin();window.scrollTo(0,0);return;}
 if(t==='qst'){ADM.tab='qs';ADM.st=d.s;ADM.q='';ADM.g='';ADM.c='';ADM.t='';ADM.page=0;renderAdmin();return;}
 if(t==='page'){ADM.page=Math.max(0,ADM.page+(+d.n||0));renderAdmin();window.scrollTo(0,0);return;}
 if(t==='close'){ADM.ed=null;renderAdmin();return;}
 if(t==='opencat'){ADM.ed={kind:'cat',c:d.c};renderAdmin();return;}
 if(t==='newcat'){ADM.ed={kind:'cat',c:null};renderAdmin();return;}
 if(t==='openq'){ADM.ed={kind:fdCat(d.c)?'feud':'q',c:d.c,k:d.k};renderAdmin();return;}
 if(t==='newq'){ADM.ed={kind:'q',c:ADM.c&&!fdCat(ADM.c)?ADM.c:'',k:null};renderAdmin();return;}
 if(t==='newfd'){ADM.ed={kind:'feud',c:ADM.c&&fdCat(ADM.c)?ADM.c:'fd1',k:null};renderAdmin();return;}
 if(t==='spnew'||t==='ntnew'){ADM.ed={kind:t.slice(0,2),id:null};renderAdmin();return;}
 if(t==='pknew'){ADM.ed={kind:'pk',id:null};renderAdmin();return;}
 if(t==='pkopen'){ADM.ed={kind:'pk',id:d.id};renderAdmin();return;}
 if(t==='pkdel'&&ADM.ed&&ADM.ed.id){docSave('pk_'+ADM.ed.id,null,PKD,ADM.ed.id,{a:'pk',b:'حذف'});return;}
 if(t==='spopen'||t==='ntopen'){ADM.ed={kind:t.slice(0,2),id:d.id};renderAdmin();return;}
 if(t==='docdel'&&ADM.ed&&ADM.ed.id){const E=ADM.ed,sp=E.kind==='sp';docSave((sp?'sp_':'nt_')+E.id,null,sp?SPD:NTD,E.id,{a:sp?'sp':'nt',b:'حذف'});return;}
 if(t==='logby'){ADM.tab='log';ADM.lby=d.email||'';ADM.la='';ADM.lq='';renderAdmin();window.scrollTo(0,0);return;}
 if(t==='admtabs'){ADM.tabsFor=ADM.tabsFor===d.email?'':d.email;renderAdmin();return;}
 if(t==='dapok'||t==='dapno'){admDraftDo(d.id,t==='dapok');return;}
 if(t==='tkdel'){admTask('DELETE','?id=eq.'+encodeURIComponent(d.id),null,'انحذفت المهمة');return;}
 if(t==='admdis'){admRpc('admin_upsert',{p_email:d.email,p_role:d.role,p_disabled:d.v==='1'},d.v==='1'?'انوقف':'انفعّل','adm');return;}
 if(t==='admrm'){admRpc('admin_remove',{p_user:d.u},'انشال','adm');return;}
 if(t==='codetog'||t==='codedel'){const q='/rest/v1/codes?code=eq.'+encodeURIComponent(d.c);(t==='codedel'?sbFetch(q,{method:'DELETE'}):sbFetch(q,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({active:d.v==='1'})})).then(()=>admQuery('codes','/rest/v1/codes?select=*&order=created_at.desc',true)).catch(()=>admToast('ما زبط',1));return;}
 if(t==='repdone'){sbFetch('/rest/v1/reports?id=eq.'+(+d.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status:'done'})}).then(()=>admQuery('rp'+(ADM.rst||'open'),'/rest/v1/reports?select=*&order=created_at.desc&limit=500&status=eq.'+(ADM.rst||'open'),true)).catch(()=>admToast('ما زبط',1));return;}
 if(t==='jaccept'){const key='jl'+(ADM.jv||'no'),L=ADMQ[key]&&Array.isArray(ADMQ[key].data)?ADMQ[key].data:[],r=L.find(x=>String(x.id)===String(d.id));if(!r)return;const x=admItems().find(y=>y.c===r.cat&&unesc(y.row[1])===r.qtext);if(!x){admToast('ما لقيت السؤال، يمكن انحذف أو تغيّر',1);return;}
  if(fdCat(x.c)){ADM.ed={kind:'feud',c:x.c,k:x.k};renderAdmin();admToast('ضيف «'+r.given+'» كبديل للجواب المناسب، واحفظ');return;}
  const e=admEOf(x);e.alt=(e.alt?e.alt+' / ':'')+cmsTxt(r.given,60);cmsSave(x.c,dd=>{if(x.st==='new'||x.st==='draft')dd.add=(dd.add||[]).map(y=>y&&'a:'+y.id===x.k?Object.assign({},y,{e}):y);else{dd.ed=Object.assign({},dd.ed||{});dd.ed[x.k]=e;}return dd;},{a:'edit',c:x.c,k:x.k,n:'قبول «'+r.given+'»'}).then(ok=>{if(ok)sbFetch('/rest/v1/judge_logs?id=eq.'+(+r.id),{method:'DELETE'}).then(()=>admQuery(key,'/rest/v1/judge_logs?select=*&order=created_at.desc&limit=300'+((ADM.jv||'no')==='all'?'':'&verdict=eq.'+(ADM.jv||'no')),true)).catch(()=>{});});return;}
 if(t==='print'){printReport();return;}
 if(t==='dctog'||t==='dcdel'){const q='/rest/v1/discounts?code=eq.'+encodeURIComponent(d.c);(t==='dcdel'?sbFetch(q,{method:'DELETE'}):sbFetch(q,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({active:d.v==='1'})})).then(()=>admQuery('disc','/rest/v1/discounts?select=*&order=created_at.desc',true)).catch(()=>admToast('ما زبط',1));return;}
 if(t==='backup'){admBackup();return;}
 if(t==='restorego'){admRestoreGo();return;}
 if(t==='restorex'){ADMX.restore=null;renderAdmin();return;}
 if(t==='ugames'){ADM.uid=ADM.uid===d.u?null:d.u;if(ADM.uid)admQuery('ug'+d.u,'/rest/v1/rpc/admin_user_games?p_user='+encodeURIComponent(d.u),true);renderAdmin();return;}
 if(t==='uban'){admRpc('admin_set_ban',{p_user:d.u,p_banned:d.v==='1'},d.v==='1'?'انوقف الحساب':'انرفع الإيقاف').then(()=>admQuery('usr'+(ADM.uq||''),'/rest/v1/rpc/admin_users?p_q='+encodeURIComponent(ADM.uq||''),true));return;}
 if(t==='pvreset'){try{localStorage.removeItem('taza-preview');}catch(e){}const fr=document.getElementById('admpvf');if(fr)fr.src=fr.src;return;}
 if(t==='pv'){const f=document.querySelector('.aed form'),o=document.getElementById('admpv');if(f&&o)o.innerHTML=admPreview(f);return;}
 if(t==='evnew'){ADM.ed={kind:'ev',e:null};renderAdmin();return;}
 if(t==='evopen'){ADM.ed={kind:'ev',e:d.e};renderAdmin();return;}
 if(t==='savedraft'){ADM.draft=1;const f=document.querySelector('.aed form');if(f)admSubmit(f);return;}
 if(t==='copycat'||t==='delcat'){const c=byId[ADM.ed&&ADM.ed.c];if(!c)return;
  if(t==='delcat'){if(!/^u_/.test(c.id)){admToast('الفئات الأصلية تنخفي بس',1);return;}if(!DBX)return;cmsQ=cmsQ.then(async()=>{await DBX.collection('cms').doc('c_'+c.id).delete();delete CMSD[c.id];cmsApply();try{await cmsLog({a:'delcat',b:unesc(c.n)});}catch(e){}ADM.ed=null;renderAdmin();admToast('انحذفت الفئة');}).catch(()=>admToast('ما انحذفت',1));return;}
  const id='u_'+Math.random().toString(36).slice(2,9).replace(/[^a-z0-9]/g,'x'),its=admItems().filter(x=>x.c===c.id&&!x.hid&&!x.del&&x.st!=='draft'),adds=its.map(x=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),e:admEOf(x)}));
  if(fdCat(c.id)){admToast('فئات وش قالوا الناس ما تنتسخ',1);return;}
  cmsSave(id,dd=>{dd.cat={isNew:true,n:(unesc(c.n)+' (نسخة)').slice(0,40),t:unesc(c.t||''),g:c.g,ic:CMS_ICONS.includes(c.ic)?c.ic:'spark',hidden:false};dd.add=adds;return dd;},{a:'newcat',c:id,n:'نسخة من '+unesc(c.n)}).then(ok=>{if(ok){ADM.ed={kind:'cat',c:id};renderAdmin();}});return;}
 const E=ADM.ed;if(!E)return;
 if(t==='evdel'&&E.kind==='ev'&&E.e){const nm=(EVD[E.e]||{}).name||'';evSave(E.e,null,{a:'evdel',b:nm}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 if(t==='evcat'&&E.kind==='ev'){const f=document.getElementById('admef');if(!f)return;const g=n=>f.elements[n]?f.elements[n].value:'';const nm=cmsTxt(g('name'),40)||'فعالية';
  const id='u_'+Math.random().toString(36).slice(2,9).replace(/[^a-z0-9]/g,'x');
  const keep={name:g('name'),type:g('type'),game:(f.querySelector('input[name=game]:checked')||{}).value||'taza',teams:[g('t0'),g('t1')],cats:[0,1,2,3,4,5].map(i=>g('c'+i)),code:g('code'),until:g('until'),on:!!(f.elements.on&&f.elements.on.checked)};
  cmsSave(id,dd=>{dd.cat={isNew:true,n:('أسئلة '+nm).slice(0,40),t:'فئة خاصة بالفعالية',g:'know',ic:'crown',hidden:true};dd.add=[];return dd;},{a:'newcat',c:id,n:'فئة خاصة: '+nm}).then(ok=>{if(!ok)return;const j=keep.cats.findIndex(x=>!x);if(j>=0)keep.cats[j]=id;else keep.cats[5]=id;E.draft=keep;renderAdmin();admToast('انسوت الفئة، وتقدر تضيف أسئلتها من بنك الأسئلة');});return;}
 if(t==='fdadd'||t==='fdrm'){const f=document.getElementById('admff');if(!f)return;const keepQ=f.elements.q.value,keepP=f.elements.p?f.elements.p.value:'';let a=admReadAns(f);
  if(t==='fdadd'&&a.length<8)a.push(['',0]);if(t==='fdrm'&&a.length>4)a.splice(+d.i,1);E.ans=a;renderAdmin();const f2=document.getElementById('admff');if(f2){f2.elements.q.value=keepQ;if(keepP&&f2.elements.p)f2.elements.p.value=keepP;}return;}
 const x=E.k?admFind(E.c,E.k):null;if(!x)return;const txt=unesc(x.row[1]);
 if(t==='hide'||t==='show'){const h=t==='hide';cmsSave(E.c,dd=>{if(x.st==='new'||x.st==='draft')dd.add=(dd.add||[]).map(y=>y&&'a:'+y.id===E.k?Object.assign({},y,{x:h?1:0}):y);else{dd.hid=Object.assign({},dd.hid||{});if(h)dd.hid[E.k]=1;else delete dd.hid[E.k];}return dd;},{a:t,c:E.c,k:E.k,n:txt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 if(t==='restore'){cmsSave(E.c,dd=>{dd.ed=Object.assign({},dd.ed||{});delete dd.ed[E.k];return dd;},{a:'restore',c:E.c,k:E.k,b:txt,n:unesc(x.base[1])}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 if(t==='dup'){const e=admEOf(x);e.q=e.q;const aid=Date.now().toString(36)+Math.random().toString(36).slice(2,5);cmsSave(E.c,dd=>{dd.add=(Array.isArray(dd.add)?dd.add:[]).concat([{id:aid,e}]);return dd;},{a:'add',c:E.c,n:'نسخة: '+e.q}).then(ok=>{if(ok){ADM.ed={kind:E.kind,c:E.c,k:'a:'+aid};renderAdmin();}});return;}
 if(t==='pub'){cmsSave(E.c,dd=>{dd.add=(dd.add||[]).map(y=>y&&'a:'+y.id===E.k?Object.assign({},y,{dr:0}):y);return dd;},{a:'add',c:E.c,n:'نشر: '+txt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 if(t==='delbase'){cmsSave(E.c,dd=>{dd.hid=Object.assign({},dd.hid||{});dd.hid[E.k]=2;return dd;},{a:'del2',c:E.c,b:txt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});return;}
 if(t==='del'&&(x.st==='new'||x.st==='draft')){cmsSave(E.c,dd=>{dd.add=(dd.add||[]).filter(y=>!(y&&'a:'+y.id===E.k));return dd;},{a:'del',c:E.c,b:txt}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});}}
function admInput(el){
 if(el.dataset&&el.dataset.rev!=null&&el.type==='checkbox'){const tb=el.dataset.tabs?el.dataset.tabs.split(','):null;admRpc('admin_set_extra',{p_email:el.dataset.rev,p_tabs:tb,p_review:el.checked},el.checked?'تعديلاته صارت تحتاج موافقتك':'صار ينشر على طول','adm');return true;}
 if(el.dataset&&el.dataset.tst&&el.tagName==='SELECT'){admTask('PATCH','?id=eq.'+encodeURIComponent(el.dataset.tst),{status:el.value,updated_at:new Date().toISOString()},'تغيّرت الحالة');return true;}
 if(el.id==='admtmine'){ADM.tmine=el.checked;renderAdmin();return true;}
 if(el.classList&&el.classList.contains('acb')){if(el.checked)ADM.sel.add(el.dataset.sk);else ADM.sel.delete(el.dataset.sk);renderAdmin();return true;}
 if(el.dataset&&el.dataset.role&&el.tagName==='SELECT'){admRpc('admin_upsert',{p_email:el.dataset.email,p_role:el.value,p_disabled:false},'تغيّر الدور','adm');return true;}
 if(el.id==='admuq'){ADM.uq=el.value.slice(0,60);clearTimeout(admInput.t);admInput.t=setTimeout(renderAdmin,350);return true;}
 if(el.id==='admpvs'){ADM.pvs=el.value;renderAdmin();return true;}
 if(el.id==='admpvg'){ADM.pvg=el.value;try{localStorage.removeItem('taza-preview');}catch(e){}renderAdmin();return true;}
 if(el.id==='admper'){ADM.per=el.value;renderAdmin();return true;}
 if(el.id==='admpf'||el.id==='admpt'){ADM[el.id==='admpf'?'pf':'pt']=el.value;renderAdmin();return true;}
 if(el.id==='admrst'){ADM.rst=el.value;renderAdmin();return true;}
 if(el.id==='admnav'){ADM.tab=el.value;ADM.ed=null;ADM.page=0;ADM.q='';renderAdmin();window.scrollTo(0,0);return true;}
 if(el.id==='admost'){ADM.ost=el.value;renderAdmin();return true;}
 if(el.id==='admhq'||el.id==='admtq'){ADM[el.id==='admhq'?'hq':'tq']=el.value;const pos=el.selectionStart;renderAdmin();const n=document.getElementById(el.id);if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(e){}}return true;}
 if(el.id==='admjv'){ADM.jv=el.value;renderAdmin();return true;}
 if(el.id==='admlq'){ADM.lq=el.value.slice(0,60);clearTimeout(admInput.t);admInput.t=setTimeout(renderAdmin,180);return true;}
 if(el.id==='admlby'){ADM.lby=el.value;renderAdmin();return true;}if(el.id==='admla'){ADM.la=el.value;renderAdmin();return true;}
 if(el.id==='admcs'){ADM.cs=el.value;renderAdmin();return true;}
 if(el.id==='admimp'){ADM.impTxt=el.value;return true;}
 if(el.id==='admmv')return true;
 if(el.id==='admq'){ADM.q=el.value.slice(0,60);ADM.page=0;clearTimeout(admInput.t);admInput.t=setTimeout(renderAdmin,180);return true;}
 if(el.id==='admg'){ADM.g=el.value;ADM.c='';ADM.page=0;renderAdmin();return true;}
 if(el.id==='admc'){ADM.c=el.value;ADM.page=0;renderAdmin();return true;}
 if(el.id==='admt'){ADM.t=el.value;ADM.page=0;renderAdmin();return true;}
 if(el.id==='adms'){ADM.st=el.value;ADM.page=0;renderAdmin();return true;}
 if(el.classList&&el.classList.contains('fdp')){const f=el.form;if(f){const s=admReadAns(f).reduce((a,y)=>a+(+y[1]||0),0),o=document.getElementById('admsum');if(o){o.innerHTML='المجموع: <b class="ltr">'+s+'</b> من 100';o.classList.toggle('ok',s===100);}}return true;}
 return false;}

// v28: إعدادات اللعب، الأقسام، أدوات جماعية، استيراد وتصدير. كلها في مستند cms/cfg، والقيم الافتراضية = قوانين اللعبة الحالية.
const GROUPS0=GROUPS.map(g=>Object.assign({},g)),LIFE0=LIFE.map(l=>Object.assign({},l));
let CFGD={};const LOFF={};
const clampN=(v,a,b,d)=>{v=Math.round(+v);return Number.isFinite(v)&&v>=a&&v<=b?v:d;};
function cfgApply(){const c=CFGD&&typeof CFGD==='object'?CFGD:{};
 let secs=Array.isArray(c.secs)?c.secs.map(v=>clampN(v,10,300,0)).filter(Boolean).slice(0,4):[];secs=[...new Set(secs)].sort((a,b)=>a-b);SECS=secs.length?secs:[30,60,90];
 SDEF=SECS.includes(+c.sdef)?+c.sdef:(SECS.includes(60)?60:SECS[0]);
 STEAL=clampN(c.steal,5,120,20);SURP0=c.surp!==false;FINAL0=c.final!==false;
 LIFE.length=0;LIFE0.forEach(l=>{const o=c.life&&c.life[l.k]||{};LIFE.push({k:l.k,b:typeof o.b==='string'&&o.b.trim()?cmsTxt(o.b,24):l.b});LOFF[l.k]=o.on===false;});
 FD_T=clampN(c.fdT,5,120,20);FACE_T=clampN(c.faceT,3,60,10);FD_STEAL=clampN(c.fdSteal,5,120,30);
 FDM=[0,1,2].map(i=>clampN(Array.isArray(c.fdm)?c.fdm[i]:0,1,10,i+1));
 FM_ON=c.fmOn!==false;FM_GOAL=clampN(c.fmGoal,50,500,200);FM_PRIZE=clampN(c.fmPrize,0,1000,300);FM_T=[clampN(Array.isArray(c.fmT)?c.fmT[0]:0,5,120,20),clampN(Array.isArray(c.fmT)?c.fmT[1]:0,5,120,25)];
 // الأقسام: تعديل أسماء، أقسام جديدة، وترتيب
 const gs=GROUPS0.map(g=>Object.assign({},g));(Array.isArray(c.gnew)?c.gnew:[]).forEach(g=>{if(g&&/^g_[a-z0-9]{3,12}$/.test(g.k)&&!gs.some(x=>x.k===g.k))gs.push({k:g.k,n:'قسم جديد',s:''});});
 const go=c.groups&&typeof c.groups==='object'?c.groups:{};gs.forEach(g=>{const o=go[g.k];if(o&&typeof o==='object'){if(typeof o.n==='string'&&o.n.trim())g.n=cmsTxt(o.n,40);if(typeof o.s==='string')g.s=cmsTxt(o.s,120);}});
 const ord=Array.isArray(c.gorder)?c.gorder:[];gs.sort((a,b)=>{const x=ord.indexOf(a.k),y=ord.indexOf(b.k);return (x<0?999:x)-(y<0?999:y);});
 GROUPS.length=0;gs.forEach(g=>GROUPS.push(g));cfgApply2(c);}
// أدوات جماعية واستيراد وتصدير
const admSelKey=x=>x.c+'|'+x.k;
function admEOf(x){const r=x.row,a=r[5]&&Array.isArray(r[5].ans)?r[5].ans.map(y=>[unesc(y[0]),+y[1],y[2]?unesc(y[2]):'']):null;const e={q:unesc(r[1]),p:+r[0]||200};
 if(a)e.ans=a;else{e.a=unesc(r[2]);if(r[3])e.n=unesc(r[3]);if(r[4])e.h=unesc(r[4]);if(r[5]&&r[5].alt)e.alt=unesc(r[5].alt);if(r[5]&&r[5].img)e.img=r[5].img;if(r[5]&&r[5].vu)e.vu=r[5].vu;if(r[5]&&r[5].e){e.ke=r[5].e;if(r[5].n)e.kn=r[5].n;if(r[5].g)e.kg=r[5].g;if(r[5].x)e.kx=r[5].x;}}return e;}
async function admBulk(kind,target){const keys=[...ADM.sel];if(!keys.length)return;const its=admItems().filter(x=>ADM.sel.has(admSelKey(x)));
 if(kind==='move'){if(!byId[target]){admToast('اختر الفئة',1);return;}const bad=its.find(x=>fdCat(x.c)!==fdCat(target));if(bad){admToast('أسئلة وش قالوا الناس تنتقل بين فئات وش قالوا الناس بس',1);return;}}
 const by={};its.forEach(x=>{(by[x.c]=by[x.c]||[]).push(x);});let ok=true;
 if(kind==='move'){const adds=its.filter(x=>x.c!==target).map(x=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),e:admEOf(x)}));
  if(adds.length)ok=await cmsSave(target,d=>{d.add=(Array.isArray(d.add)?d.add:[]).concat(adds);return d;},{a:'add',c:target,n:'نقل '+adds.length+' سؤال'});if(!ok)return;}
 for(const cid of Object.keys(by)){if(kind==='move'&&cid===target)continue;const xs=by[cid];
  ok=await cmsSave(cid,d=>{xs.forEach(x=>{if(x.st==='new'){if(kind==='del'||kind==='move')d.add=(d.add||[]).filter(y=>!(y&&'a:'+y.id===x.k));else d.add=(d.add||[]).map(y=>y&&'a:'+y.id===x.k?Object.assign({},y,{x:kind==='hide'?1:0}):y);}
   else{d.hid=Object.assign({},d.hid||{});if(kind==='hide'||kind==='move')d.hid[x.k]=1;else if(kind==='show')delete d.hid[x.k];}});return d;},{a:kind==='move'?'hide':kind==='show'?'show':kind==='del'?'del':'hide',c:cid,n:xs.length+' سؤال'+(kind==='move'?' (نقل إلى «'+unesc(byId[target].n)+'»)':'')});if(!ok)return;}
 ADM.sel.clear();renderAdmin();}
function admParse(txt){const out=[],err=[];const lines=String(txt||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).slice(0,500);
 const catBy=s=>{s=String(s||'').trim();if(byId[s]&&s!=='fdg')return byId[s];const n=nrmQ(s).trim();return CATS.find(c=>c.id!=='fdg'&&nrmQ(unesc(c.n)).trim()===n)||null;};
 lines.forEach((l,i)=>{const f=l.split(/\t|\s*\|\s*/);if(i===0&&/فئ|category/i.test(f[0])&&/سؤال|question/i.test(l))return;
  const c=catBy(f[0]);if(!c){err.push(`سطر ${i+1}: ما لقيت فئة «${f[0]||''}»`);return;}
  const p=PTS3.includes(+f[1])?+f[1]:0;if(!p){err.push(`سطر ${i+1}: النقاط لازم 200 أو 400 أو 600`);return;}
  const q=cmsTxt(f[2],300);if(!q){err.push(`سطر ${i+1}: السؤال فاضي`);return;}
  if(fdCat(c.id)){const ans=String(f[3]||'').split(/\s*[;؛]\s*/).map(s=>{const m=s.match(/^(.+?)\s*[:=]\s*(\d+)$/);return m?[cmsTxt(m[1],60),+m[2]]:null;}).filter(Boolean);
   const sum=ans.reduce((s,y)=>s+y[1],0);if(ans.length<4||ans.length>8||sum!==100){err.push(`سطر ${i+1}: وش قالوا الناس يحتاج 4 لين 8 أجوبة بصيغة جواب:نقاط ومجموعها 100`);return;}
   ans.sort((a,b)=>b[1]-a[1]);out.push({c:c.id,e:{q,p,ans}});return;}
  const a=cmsTxt(f[3],200);if(!a){err.push(`سطر ${i+1}: الجواب فاضي`);return;}
  const e={q,p,a};if(f[4])e.n=cmsTxt(f[4],300);if(f[5])e.alt=cmsTxt(f[5],200);out.push({c:c.id,e});});
 return {out,err,n:lines.length};}
async function admImport(){const P=ADM.imp;if(!P||!P.out.length)return;const by={};P.out.forEach(x=>{(by[x.c]=by[x.c]||[]).push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),e:x.e});});
 for(const cid of Object.keys(by)){const ok=await cmsSave(cid,d=>{d.add=(Array.isArray(d.add)?d.add:[]).concat(by[cid]);return d;},{a:'add',c:cid,n:'استيراد '+by[cid].length+' سؤال'});if(!ok)return;}
 const n=P.out.length;ADM.imp=null;ADM.impTxt='';renderAdmin();admToast('انضاف '+n+' سؤال');}
function admExportTxt(){const rows=['الفئة\tالنقاط\tالسؤال\tالجواب\tالشرح\tأجوبة مقبولة\tالحالة'];
 admItems().forEach(x=>{const r=x.row,a=r[5]&&Array.isArray(r[5].ans)?r[5].ans.map(y=>unesc(y[0])+':'+y[1]).join('; '):unesc(r[2]);
  rows.push([x.c,r[0],unesc(r[1]),a,r[3]&&!(r[5]&&r[5].ans)?unesc(r[3]):'',r[5]&&r[5].alt?unesc(r[5].alt):'',x.hid?'مخفي':ADM_ST[x.st]].map(v=>String(v).replace(/[\t\r\n]+/g,' ')).join('\t'));});
 // v70: أسئلة حروف وقوائم توب 10 في نفس الملف
 try{const hid=(CMSD['_hrf']||{}).hid||{};HLET.forEach(L=>(hrfData().HQ[L]||[]).forEach((q,i)=>rows.push(['حروف: '+L,'',q[0],q[1],'','',hid[L+'|'+i]?'مخفي':'منشور'].map(v=>String(v).replace(/[\t\r\n]+/g,' ')).join('\t'))));
  topLists().forEach(l=>rows.push(['توب 10','',l.t,l.a.map((y,i)=>(i+1)+'. '+y[0]).join('; '),'',l.a.map(y=>y[1]).filter(Boolean).join('; '),l.x?'مخفي':'منشور'].map(v=>String(v).replace(/[\t\r\n]+/g,' ')).join('\t')));}catch(e){}
 return rows.join('\n');}
function admSettings(){const c=CFGD||{},num=(n,v,a,b,l,u)=>`<label class="anum">${l}<span><input name="${n}" type="number" class="ain ltr" min="${a}" max="${b}" value="${v}" inputmode="numeric">${u?`<em>${u}</em>`:''}</span></label>`;
 return `<h1 class="atitle">إعدادات اللعب</h1><p class="asub">القيم الحالية هي قوانين اللعبة. أي تغيير يطبّق على الألعاب الجديدة بعد الحفظ. «رجّع الافتراضي» يرجّع كل شي مثل ما كان.</p>
 <form id="admsf" class="aform aset" autocomplete="off">
 <fieldset><legend>طازة</legend>
  <label>أوقات السؤال اللي يختار منها اللاعبين (ثواني، مفصولة بفاصلة)<input name="secs" class="ain ltr" value="${SECS.join(', ')}"></label>
  ${num('sdef',SDEF,10,300,'الوقت الافتراضي','ثانية')}${num('steal',STEAL,5,120,'وقت السرقة','ثانية')}
  <label class="achk"><input type="checkbox" name="surp"${SURP0?' checked':''}> أسئلة المفاجأة مفعّلة في اللعبة الجديدة</label>
  <label class="achk"><input type="checkbox" name="final"${FINAL0?' checked':''}> الجولة الأخيرة مفعّلة في اللعبة الجديدة</label></fieldset>
 <fieldset><legend>أسعار الألعاب في الموقع (دولار، لازم تطابق Paddle)</legend><p class="asub">أسعار التطبيق تنحط في App Store وGoogle Play.</p><div class="anums">${[['g1','لعبة واحدة'],['g2','لعبتين'],['g5','5 ألعاب'],['g10','10 ألعاب'],['night','سهرة بدون حد']].map(([k,l])=>`<label>${l}<input name="pr_${k}" type="number" step="0.01" min="0.1" max="999" class="ain ltr" value="${PRICES[k]}"></label>`).join('')}</div></fieldset>
 <fieldset${AROLE&&AROLE!=='super'?' disabled':''}><legend>الدفع بالبطاقة (Paddle)</legend>${AROLE&&AROLE!=='super'?'<p class="anote">إعدادات الدفع يغيّرها المدير العام بس.</p>':''}<p class="asub">لما يكون شغّال، زر «ادفع الآن» في الموقع يفتح صفحة الدفع، والألعاب تنضاف لحساب اللاعب بروحها بعد الدفع. اللاعب لازم يكون مسجّل دخول. الأسعار اللي يدفعها اللاعب تنحدد في Paddle نفسه.</p>
 <label class="ack"><input type="checkbox" name="pdOn"${PADDLE.on?' checked':''}> شغّل الدفع بالبطاقة</label>
 <div class="anums"><label>البيئة<select name="pdEnv" class="asel"><option value="sandbox"${PADDLE.env!=='production'?' selected':''}>تجربة (Sandbox)</option><option value="production"${PADDLE.env==='production'?' selected':''}>حقيقي</option></select></label><label>Client-side token<input name="pdTok" class="ain ltr" maxlength="70" placeholder="test_… أو live_…" value="${esc(PADDLE.token)}"></label></div>
 <div class="anums">${[['g1','لعبة واحدة'],['g2','لعبتين'],['g5','5 ألعاب'],['g10','10 ألعاب'],['night','سهرة بدون حد']].map(([k,l])=>`<label>${l} (Price ID)<input name="pdp_${k}" class="ain ltr" maxlength="50" placeholder="pri_…" value="${esc(PADDLE.prices[k]||'')}"></label>`).join('')}</div></fieldset>
 <fieldset><legend>اللعبة المجانية وتحدي اليوم والهدايا</legend><label class="achk"><input type="checkbox" name="freeOn"${FREE_OFF?'':' checked'}> أول لعبة مجانية لكل لاعب جديد (يختار الفئات اللي يبيها، وبعدها يحتاج باقة)</label><label class="achk"><input type="checkbox" name="dailyOn"${DAILY_OFF?'':' checked'}> «تحدي اليوم» شغّال (7 أسئلة مجانية كل يوم)</label><label class="achk"><input type="checkbox" name="giftOn"${GIFT_OFF?'':' checked'}> «اهدوا أحبابكم» يطلع في الموقع (ما يطلع في تطبيق المتجر أصلاً)</label></fieldset>
 <fieldset><legend>وسائل المساعدة</legend>${LIFE0.map(l=>{const cur=LIFE.find(x=>x.k===l.k);return `<div class="alife"><label class="achk"><input type="checkbox" name="lon_${l.k}"${LOFF[l.k]?'':' checked'}> مفعّلة</label><input name="lb_${l.k}" class="ain" maxlength="24" value="${esc(unesc(cur?cur.b:l.b))}" aria-label="اسم الوسيلة"><small>${esc(LD[l.k]||'')}</small></div>`;}).join('')}</fieldset>
 <fieldset><legend>وش قالوا الناس</legend>${num('fdT',FD_T,5,120,'وقت كل جواب','ثانية')}${num('faceT',FACE_T,3,60,'وقت المواجهة','ثانية')}${num('fdSteal',FD_STEAL,5,120,'وقت التشاور للسرقة','ثانية')}
  <div class="anums">${num('fdm0',FDM[0],1,10,'مضاعف الجولة 1 و2','×')}${num('fdm1',FDM[1],1,10,'مضاعف الجولة 3 و4','×')}${num('fdm2',FDM[2],1,10,'مضاعف الجولة 5 و6','×')}</div></fieldset>
 <fieldset><legend>الجولة السريعة</legend><label class="achk"><input type="checkbox" name="fmOn"${FM_ON?' checked':''}> مفعّلة بعد الجولة السادسة</label>
  <div class="anums">${num('fmGoal',FM_GOAL,50,500,'النقاط المطلوبة','نقطة')}${num('fmPrize',FM_PRIZE,0,1000,'المكافأة','نقطة')}${num('fmT0',FM_T[0],5,120,'وقت اللاعب الأول','ثانية')}${num('fmT1',FM_T[1],5,120,'وقت اللاعب الثاني','ثانية')}</div></fieldset>
 <fieldset><legend>عام</legend>
  ${['taza','feud','hrf','top'].map(k=>`<div class="anums"><label>اسم لعبة ${{taza:'طازة',feud:'وش قالوا الناس',hrf:'حروف',top:'توب 10'}[k]}<input name="gn_${k}" class="ain" maxlength="30" value="${esc(GCFG[k].n)}"></label><label>وصفها في الشاشة الأولى (اختياري)<input name="gd_${k}" class="ain" maxlength="200" value="${esc(GCFG[k].d)}"></label></div><label class="achk"><input type="checkbox" name="goff_${k}"${GCFG[k].off?' checked':''}> أخفها من الشاشة الأولى</label>`).join('')}
  <label>مين يبدأ اللعبة<select name="startT" class="asel">${['الفريق الأول','الفريق الثاني','عشوائي'].map((n,i)=>`<option value="${i}"${START_T===i?' selected':''}>${n}</option>`).join('')}</select></label>
  <label class="achk"><input type="checkbox" name="stealOn"${STEAL_ON?' checked':''}> السرقة مفعّلة في طازة (إذا غلط الفريق، الثاني يجاوب)</label>
  <label class="achk"><input type="checkbox" name="sound0"${SOUND0?' checked':''}> الأصوات شغّالة في اللعبة الجديدة</label>
  ${num('survey',SURVEY,10,10000,'«سألنا كم شخص» في وش قالوا الناس','شخص')}
  <label>الجملة تحت الشعار في الشاشة الأولى<input name="btag" class="ain" maxlength="60" value="${esc(BRAND.tag)}"></label>
  <label>رابط الدعم أو التواصل (يبدأ بـ https)<input name="bsup" class="ain ltr" maxlength="300" value="${esc(BRAND.sup)}" placeholder="https://"></label>
  <div class="anums">${[0,1,2].map(i=>{const l=BRAND.links[i]||{};return `<label>حساب ${i+1}: الاسم<input name="bln${i}" class="ain" maxlength="20" value="${esc(l.n||'')}" placeholder="انستقرام"></label><label>الرابط<input name="blu${i}" class="ain ltr" maxlength="300" value="${esc(l.u||'')}" placeholder="https://"></label>`;}).join('')}</div></fieldset>
 <div class="aacts"><button type="submit" class="btn go">احفظ الإعدادات</button><button type="button" class="btn ghost" data-act="adm" data-do="cfgreset">رجّع الافتراضي</button></div></form>`;}
function admGroups(){const cnt=k=>CATS.filter(c=>c.g===k&&c.id!=='fdg').length;
 return `<div class="atop"><h1 class="atitle">الأقسام</h1><button type="button" class="btn go" data-act="adm" data-do="gnew">قسم جديد</button></div><p class="asub">الأقسام اللي تتجمع فيها الفئات في شاشة الاختيار. غيّر الاسم أو الوصف أو الترتيب، وانقل الفئات للقسم من صفحة الفئات.</p>
 <form id="admgf" class="aform" autocomplete="off"><div class="agl">${GROUPS.map((g,i)=>`<div class="agr"><div class="agord"><button type="button" class="btn ghost sm" data-act="adm" data-do="gup" data-k="${esc(g.k)}"${i?'':' disabled'} aria-label="فوق">↑</button><button type="button" class="btn ghost sm" data-act="adm" data-do="gdn" data-k="${esc(g.k)}"${i<GROUPS.length-1?'':' disabled'} aria-label="تحت">↓</button></div><div class="agf"><input name="gn_${esc(g.k)}" class="ain" maxlength="40" value="${esc(unesc(g.n))}" aria-label="اسم القسم"><input name="gs_${esc(g.k)}" class="ain" maxlength="120" value="${esc(unesc(g.s||''))}" placeholder="وصف القسم" aria-label="وصف القسم"></div><small>${cnt(g.k)} فئة</small></div>`).join('')}</div>
 <div class="aacts"><button type="submit" class="btn go">احفظ الأقسام</button></div></form>`;}
function admTools(){const P=ADM.imp;
 return `<h1 class="atitle">استيراد وتصدير</h1>
 <div class="ablock"><h2>استيراد أسئلة</h2><p class="asub">الصق من Excel مباشرة (كل عمود في خانة)، أو اكتب كل سؤال في سطر والخانات مفصولة بـ | بهذا الترتيب:<br><b>الفئة | النقاط | السؤال | الجواب | الشرح (اختياري) | أجوبة مقبولة ثانية (اختياري)</b><br>الفئة: اسمها أو معرّفها. لـ«وش قالوا الناس» اكتب الأجوبة كذا: <b class="ltr">شاي:40; قهوة:25; ...</b> ومجموعها 100. الحد 500 سطر في المرة.</p>
 <textarea id="admimp" class="ain atxt" rows="7" placeholder="ولايات ومعالم | 200 | وش أعلى قمة في عُمان؟ | جبل شمس">${esc(ADM.impTxt||'')}</textarea>
 <div class="aacts"><button type="button" class="btn ghost" data-act="adm" data-do="impcheck">افحص</button>${P&&P.out.length?`<button type="button" class="btn go" data-act="adm" data-do="impgo">استورد ${P.out.length} سؤال</button>`:''}</div>
 ${P?`<p class="acount">${P.out.length} سؤال جاهز${P.err.length?`، و${P.err.length} سطر فيه مشكلة`:''}.</p>${P.err.length?`<ul class="aerr">${P.err.slice(0,30).map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}`:''}</div>
 <div class="ablock"><h2>تصدير كل الأسئلة</h2><p class="asub">نسخة كاملة بصيغة تنلصق في Excel أو Google Sheets، ونفس الصيغة ترجع تنستورد.</p>
 <div class="aacts"><button type="button" class="btn ghost" data-act="adm" data-do="exp">جهّز التصدير</button>${ADM.exp?`<button type="button" class="btn go" data-act="adm" data-do="expsave">نزّل الملف</button><button type="button" class="btn ghost" data-act="adm" data-do="expcopy">انسخ</button>`:''}</div>
 ${ADM.exp?`<textarea id="admexp" class="ain atxt" rows="6" readonly>${esc(ADM.expTxt)}</textarea>`:''}</div>`;}

// v29: الفعاليات والأكواد، المعاينة، ترتيب الفئات والمواسم، المسودات، الحذف، بدائل وش قالوا الناس، الإعدادات العامة، والرسم البياني
let PADDLE={on:false,env:'sandbox',token:'',prices:{}},FREE_OFF=false,DAILY_OFF=false,GIFT_OFF=false,DAILY_NO=new Set(),KIDS0=null;let TRIAL_CFG=null,PRICES={g1:3.99,g2:6.49,g5:12.99,g10:22.99,night:8.99};let EVD={},GCFG={taza:{n:'طازة',d:'',off:false},feud:{n:'وش قالوا الناس؟',d:'',off:false},hrf:{n:'حروف',d:'',off:false},top:{n:'توب 10',d:'',off:false}},START_T=0,STEAL_ON=true,SOUND0=true,SURVEY=100,BRAND={tag:'وش تلعبون الليلة؟',sup:SUPWA,links:[]};
const IDX0={};CATS.forEach((c,i)=>{IDX0[c.id]=i;});
const EV_TYPES=['عرس','خطوبة','عيد ميلاد','تخرج','رمضان','العيد','اليوم الوطني','فعالية شركة','جمعة عائلية','مسابقة مدرسة','فعالية عامة'];
const httpsOk=u=>/^https:\/\/[^\s<>"']{3,300}$/.test(String(u||'').trim());
function cfgApply2(c){const g=c.games&&typeof c.games==='object'?c.games:{};
 const GDEF={taza:'طازة',feud:'وش قالوا الناس؟',hrf:'حروف',top:'توب 10'};
 ['taza','feud','hrf','top'].forEach(k=>{const o=g[k]||{};GCFG[k]={n:typeof o.n==='string'&&o.n.trim()&&o.n.trim()!=='صراع العائلات'&&!/\u0645\u0639 \u0639\u0632\u064a\u0632/.test(o.n)?cmsTxt(o.n,30):GDEF[k],d:typeof o.d==='string'?cmsTxt(o.d,200):'',off:o.off===true};});
 if(['taza','feud','hrf','top'].every(k=>GCFG[k].off))GCFG.taza.off=false;
 // v70: تشغيل وإيقاف من الإعدادات
 FREE_OFF=c.freeOff===true;DAILY_OFF=c.dailyOff===true;GIFT_OFF=c.giftOff===true;DAILY_NO=new Set(Array.isArray(c.dailyNo)?c.dailyNo.map(String).slice(-200):[]);
 START_T=[0,1,2].includes(+c.startT)?+c.startT:0;STEAL_ON=c.stealOn!==false;SOUND0=c.sound0!==false;SURVEY=clampN(c.survey,10,10000,100);
 {const pd=c.paddle&&typeof c.paddle==='object'?c.paddle:{},pp={};['g1','g2','g5','g10','night'].forEach(k=>{const v=pd.prices&&pd.prices[k];if(typeof v==='string'&&/^pri_[a-z0-9]{10,40}$/.test(v))pp[k]=v;});PADDLE={on:pd.on===true,env:pd.env==='production'?'production':'sandbox',token:typeof pd.token==='string'&&/^(test|live)_[A-Za-z0-9]{10,60}$/.test(pd.token)?pd.token:'',prices:pp};}
 if(c.prices&&typeof c.prices==='object')Object.keys(PRICES).forEach(k=>{const v=+c.prices[k];if(v>0&&v<1000)PRICES[k]=v;});TRIAL_CFG=Array.isArray(c.trial)?c.trial.filter(x=>typeof x==='string').slice(0,6):null;const b=c.brand&&typeof c.brand==='object'?c.brand:{};BRAND={tag:typeof b.tag==='string'&&b.tag.trim()?cmsTxt(b.tag,60):'وش تلعبون الليلة؟',sup:httpsOk(b.sup)?String(b.sup).trim():SUPWA,links:(Array.isArray(b.links)?b.links:[]).filter(x=>x&&httpsOk(x.u)).slice(0,4).map(x=>({u:String(x.u).trim(),n:cmsTxt(x.n,20)||'رابط'}))};}
const dayStr=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
function seasonOut(m){const t=dayStr(Date.now());return (m.from&&t<m.from)||(m.until&&t>m.until);}
function cmsOrder(){const pos=c=>{const d=CMSD[c.id],m=d&&d.cat||{};return [m.feat?0:1,Number.isFinite(+m.o)&&m.o!==''&&m.o!=null?+m.o:9999,IDX0[c.id]!=null?IDX0[c.id]:9000+CATS.indexOf(c)];};
 const arr=CATS.slice().sort((a,b)=>{const x=pos(a),y=pos(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2];});CATS.length=0;arr.forEach(c=>CATS.push(c));
 CATS.forEach(c=>{const m=(CMSD[c.id]&&CMSD[c.id].cat)||{};c.feat=!!m.feat;c.lock=!!m.lock;if((m.from||m.until)&&seasonOut(m))c.hidden=1;if(m.lock&&!unlocked().includes(c.id))c.hidden=1;});}
// الفعاليات في اللعبة
function evFind(code){code=String(code||'').trim().toUpperCase();if(!code)return null;const t=dayStr(Date.now());
 return Object.keys(EVD).map(id=>Object.assign({id},EVD[id])).find(e=>e&&e.on!==false&&String(e.code||'').toUpperCase()===code&&(!e.until||t<=e.until))||null;}
async function evJoin(code){const e=evFind(code);
 if(!e&&WEB&&!STORE&&String(code||'').trim().length>=4){const rr=await codeRedeem(code);const msg=document.getElementById('evmsg');if(rr==='limit'){if(msg){msg.textContent='محاولات كثيرة. جرّبوا بعد ربع ساعة.';msg.className='evmsg';msg.hidden=false;}return;}if(rr){const m=codeApply(rr);if(msg){msg.textContent=m||'تم.';msg.className='evmsg ok';msg.hidden=false;}return;}}const msg=document.getElementById('evmsg');
 if(!e){if(msg){msg.textContent=DBX?'الرمز مب صحيح أو الفعالية خلصت.':'رموز الفعاليات تشتغل لما تكونون مسجّلين دخول في Claude.';msg.hidden=false;}return;}
 S.game=e.game==='feud'?'feud':'taza';const tn=Array.isArray(e.teams)?e.teams:[];[0,1].forEach(i=>{if(tn[i])S.teams[i].name=cmsTxt(tn[i],30);});
 if(S.game==='taza'){const cs=(Array.isArray(e.cats)?e.cats:[]).filter(id=>byId[id]&&id!=='fdg'&&!fdCat(id)&&byId[id].pool.length);S.picks=cs.slice(0,6);}else S.picks=[];
 S.ev={id:e.id,n:cmsTxt(e.name,60),t:cmsTxt(e.type,30),logo:imgOk(e.logo)?e.logo:'',color:colOk(e.color)?e.color:''};GSEL=true;TOUR=-1;S.screen='home';save();render();window.scrollTo(0,0);}
const evBanner=()=>S.ev&&S.ev.n?`<div class="evbar" role="status"${S.ev.color?` style="--evc:${S.ev.color}"`:''}>${S.ev.logo&&imgOk(S.ev.logo)?`<img src="${esc(S.ev.logo)}" alt="">`:''}<b>${esc(S.ev.t||'فعالية')}: ${esc(S.ev.n)}</b><span>${S.game==='taza'&&S.picks.length===6?'الفئات جاهزة. اضغطوا «ابدأ» ثم «ابدأ اللعب».':'كل شي جاهز لكم.'}</span><button type="button" class="btn ghost sm" data-act="evleave">طلّعوا من الفعالية</button></div>`:'';
// المعاينة
function admPreview(f){const g=n=>f.elements[n]?f.elements[n].value:'';const E=ADM.ed,c=byId[E.k?E.c:g('c')]||byId[E.c];const feud=f.id==='admff';
 if(feud){const a=admReadAns(f).filter(y=>String(y[0]).trim());return `<div class="apv"><p class="apvh">معاينة</p><div class="apvq"><span class="apvc">${c?c.n:''}</span><b>${esc(g('q'))}</b></div><ol class="apvb">${a.map((y,i)=>`<li><em>${i+1}</em><span>${esc(y[0])}</span><b class="ltr">${+y[1]||0}</b></li>`).join('')}</ol></div>`;}
 return `<div class="apv"><p class="apvh">معاينة</p><div class="apvq"><span class="apvc">${c?c.n:''} <em class="ltr">${esc(g('p'))}</em></span><b>${esc(g('q'))}</b>${g('h')?`<small>تلميح: ${esc(g('h'))}</small>`:''}</div><details><summary>اكشف الجواب</summary><p class="apva">${esc(g('a'))}</p>${g('n')?`<p class="apvn">${esc(g('n'))}</p>`:''}${g('alt')?`<p class="apvn">يقبل بعد: ${esc(g('alt'))}</p>`:''}</details></div>`;}
// صفحة الفعاليات
function admEvents(){const list=Object.keys(EVD).map(id=>Object.assign({id},EVD[id])).sort((a,b)=>(+b.at||0)-(+a.at||0));const t=dayStr(Date.now());
 return `<div class="atop"><h1 class="atitle">الفعاليات والأكواد</h1><button type="button" class="btn go" data-act="adm" data-do="evnew">فعالية جديدة</button></div>
 <p class="asub">جهّز لعبة خاصة لعرس أو شركة أو جمعة: أسماء الفريقين، والفئات، وأسئلة خاصة. الجماعة يكتبون الرمز في أول شاشة باللعبة، وتجهز لهم كلها. الرمز يشتغل للي مسجّلين دخول في Claude.</p>
 ${list.length?`<div class="alist">${list.map(e=>{const live=e.on!==false&&(!e.until||t<=e.until);return `<button type="button" class="aitem" data-act="adm" data-do="evopen" data-e="${esc(e.id)}"><span class="aic">${icon('crown')}</span><span class="am"><b>${esc(e.name||'فعالية')}</b><small>${esc(e.type||'')}، ${e.game==='feud'?esc(GCFG.feud.n):esc(GCFG.taza.n)}${e.until?'، لين '+esc(e.until):''}</small></span><em class="chip ltr evcode">${esc(e.code||'')}</em>${live?'<em class="chip new">شغّالة</em>':'<em class="chip off">موقفة</em>'}</button>`;}).join('')}</div>`:'<p class="aempty">ما فيه فعاليات للحين.</p>'}`;}
function admEvEditor(){const E=ADM.ed,e=E.draft?Object.assign({},E.draft):E.e?Object.assign({},EVD[E.e]||{}):{name:'',type:EV_TYPES[0],game:'taza',teams:['',''],cats:[],code:evCode(),on:true,until:''};
 const cats=(Array.isArray(e.cats)?e.cats:[]).concat(['','','','','','']).slice(0,6);const opts=sel=>`<option value="">بدون</option>`+CATS.filter(c=>c.id!=='fdg'&&!fdCat(c.id)).map(c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${c.n}${c.hidden?' (مخفية)':''} (${c.pool.length})</option>`).join('');
 return `<h2>${E.e?'تعديل الفعالية':'فعالية جديدة'}</h2><form id="admef" class="aform" autocomplete="off">
 <label>اسم الفعالية<input name="name" class="ain" maxlength="60" required value="${esc(e.name||'')}" placeholder="مثلاً: عرس سالم ومريم"></label>
 <label>نوع المناسبة<select name="type" class="asel">${EV_TYPES.map(x=>`<option${x===e.type?' selected':''}>${x}</option>`).join('')}</select></label>
 <fieldset class="aicons"><legend>اللعبة</legend><label class="achk"><input type="radio" name="game" value="taza"${e.game!=='feud'?' checked':''}> ${esc(GCFG.taza.n)}</label><label class="achk"><input type="radio" name="game" value="feud"${e.game==='feud'?' checked':''}> ${esc(GCFG.feud.n)}</label></fieldset>
 <div class="anums"><label>الفريق الأول<input name="t0" class="ain" maxlength="30" value="${esc((e.teams||[])[0]||'')}" placeholder="أهل العريس"></label><label>الفريق الثاني<input name="t1" class="ain" maxlength="30" value="${esc((e.teams||[])[1]||'')}" placeholder="أهل العروس"></label></div>
 <fieldset class="afd"><legend>فئات طازة (6 فئات، 3 لكل فريق)</legend><div class="anums">${cats.map((id,i)=>`<label>الفئة ${i+1}<select name="c${i}" class="asel">${opts(id)}</select></label>`).join('')}</div>
  <button type="button" class="btn ghost sm" data-act="adm" data-do="evcat">سوّ فئة أسئلة خاصة لهذي الفعالية</button><p class="anote">الفئة الخاصة تكون مخفية عن باقي اللاعبين، وتطلع بس في هذي الفعالية. ضيف لها أسئلتها من بنك الأسئلة.</p></fieldset>
 <div class="anums"><label>رمز الدخول<input name="code" class="ain ltr evin" maxlength="8" required value="${esc(e.code||'')}" pattern="[A-Za-z0-9]{4,8}"></label><label>شغّالة لين (اختياري)<input name="until" type="date" class="ain ltr" value="${esc(e.until||'')}"></label></div>
 ${imgField('logo','شعار الفعالية أو العميل',e.logo)}
 <label class="acolor">لون الفعالية<input name="color" type="color" value="${colOk(e.color)?esc(e.color):'#0E5C55'}"></label>
 <label class="achk"><input type="checkbox" name="on"${e.on!==false?' checked':''}> الفعالية شغّالة</label>
 <div class="aacts"><button type="submit" class="btn go"${ADM.busy?' disabled':''}>احفظ</button>${E.e?'<button type="button" class="btn ghost danger" data-act="adm" data-do="evdel">احذف الفعالية</button>':''}<button type="button" class="btn ghost" data-act="adm" data-do="close">إلغاء</button></div></form>`;}
function evCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}
function evSave(id,doc,log){if(!DBX){admToast('القاعدة مب متصلة',1);return Promise.resolve(false);}ADM.busy=true;
 const run=cmsQ.then(async()=>{if(doc)await DBX.collection('cms').doc('ev_'+id).set(doc);else await DBX.collection('cms').doc('ev_'+id).delete();if(doc)EVD[id]=doc;else delete EVD[id];try{await cmsLog(log);}catch(e){}ADM.busy=false;admToast(doc?'انحفظت الفعالية':'انحذفت الفعالية');return true;})
 .catch(e=>{ADM.busy=false;admToast(e&&e.code==='invalid_argument'?'ما عندك صلاحية تعدّل':'ما انحفظ، جرّب مرة ثانية',1);return false;});cmsQ=run.then(()=>{},()=>{});return run;}
function admEvSubmit(f){const g=n=>f.elements[n]?f.elements[n].value:'';const E=ADM.ed;const name=cmsTxt(g('name'),60),code=String(g('code')).trim().toUpperCase();
 if(!name){admToast('اكتب اسم الفعالية',1);return;}if(!/^[A-Z0-9]{4,8}$/.test(code)){admToast('الرمز من 4 لين 8 حروف إنجليزية أو أرقام',1);return;}
 const id=E.e||('e'+Date.now().toString(36));if(Object.keys(EVD).some(k=>k!==id&&String(EVD[k].code||'').toUpperCase()===code)){admToast('الرمز مستخدم في فعالية ثانية',1);return;}
 const game=(f.querySelector('input[name=game]:checked')||{}).value==='feud'?'feud':'taza';const cats=[0,1,2,3,4,5].map(i=>g('c'+i)).filter(x=>x&&byId[x]);
 if(game==='taza'&&cats.length&&cats.length!==6){admToast('اختر 6 فئات، أو خلّها فاضية والجماعة يختارون بنفسهم',1);return;}
 if(new Set(cats).size!==cats.length){admToast('فيه فئة مكررة',1);return;}
 const until=/^\d{4}-\d{2}-\d{2}$/.test(g('until'))?g('until'):'';
 const logo=cmsTxt(g('logo'),400);if(logo&&!imgOk(logo)){admToast('رابط الشعار لازم يبدأ بـ https وينتهي بصيغة صورة',1);return;}
 const doc={logo,color:colOk(g('color'))?g('color'):'',name,type:EV_TYPES.includes(g('type'))?g('type'):EV_TYPES[0],game,teams:[cmsTxt(g('t0'),30),cmsTxt(g('t1'),30)],cats,code,on:!!(f.elements.on&&f.elements.on.checked),until,at:Date.now()};
 evSave(id,doc,{a:'ev',n:name+' ('+code+')'}).then(ok=>{if(ok){ADM.ed=null;renderAdmin();}});}
// الرسم البياني في الرئيسية
function admChart(){const rows=GROUPS.map(g=>({n:g.n,v:CATS.filter(c=>c.g===g.k&&!c.hidden).reduce((s,c)=>s+c.pool.length,0)})).filter(r=>r.v).sort((a,b)=>b.v-a.v);const mx=Math.max(1,...rows.map(r=>r.v));
 return `<div class="ablock"><h2>الأسئلة حسب القسم</h2><div class="achart" role="img" aria-label="عدد الأسئلة في كل قسم">${rows.map(r=>`<div class="acr"><span class="acn">${esc(unesc(r.n))}</span><span class="acb2"><i style="width:${(r.v/mx*100).toFixed(1)}%"></i></span><b class="ltr">${r.v}</b></div>`).join('')}</div></div>`;}
const OLDRX=/حالي|حاليا|حالياً|الحين|هالسنة|هذا العام|هذي السنة|آخر (بطولة|نسخة|موسم)|202[0-5]/;

// v30: قاعدة بيانات مستقلة (Supabase) لما اللعبة تشتغل برا Claude، مثل GitHub Pages
const SUPA_URL='https://dvquegdnwtwatfvvbtlj.supabase.co',SUPA_KEY='sb_publishable_GcZw0K8aSYXOb5d7j_pZeQ_ziF2-0Ea',SBK='taza-sb-session';
const WEB=!(window.claude&&typeof window.claude.use==='function');
let SBS=null;try{SBS=JSON.parse(localStorage.getItem(SBK)||'null');}catch(e){SBS=null;}
function sbSetSession(s){SBS=s&&s.access_token?{access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(+s.expires_in||3600),email:(s.user&&(s.user.email||(s.user.phone?'+'+String(s.user.phone).replace(/^\+/,''):'')))||(SBS&&SBS.email)||''}:null;try{if(SBS)localStorage.setItem(SBK,JSON.stringify(SBS));else localStorage.removeItem(SBK);}catch(e){}}
let sbRef=null;
async function sbRefresh(){if(!SBS||!SBS.refresh_token)return;if(SBS.expires_at&&Date.now()/1000<SBS.expires_at-60)return;if(sbRef)return sbRef;
 sbRef=(async()=>{try{const r=await fetch(SUPA_URL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:SBS.refresh_token})});if(r.ok)sbSetSession(await r.json());else if(r.status===400||r.status===401)sbSetSession(null);}catch(e){}sbRef=null;})();return sbRef;}
// v82: لو صار خطأ عند لاعب، ينسجل (بدون بيانات شخصية) ويطلع للمدير في «التقارير». بحد أقصى 5 لكل فتحة صفحة.
const CERR={n:0,seen:new Set()};
function cerrSend(msg,src,line){try{
 if(!WEB||PREVIEW||CERR.n>=5)return;
 let test=false;try{test=localStorage.getItem('qatch-cerr-test')==='1';}catch(e){}
 if(!test&&/^(127\.|localhost|\[::1\])/.test(location.hostname))return;
 msg=String(msg==null?'':msg).replace(/\s+/g,' ').trim().slice(0,300);
 if(!msg||/ResizeObserver|^Script error\.?$|Failed to fetch|NetworkError|Load failed|AbortError|The user aborted/i.test(msg))return;
 const k=msg+'|'+(+line||0);if(CERR.seen.has(k))return;CERR.seen.add(k);CERR.n++;
 let pg='';try{pg=MODE()+(S&&S.screen?':'+S.screen:'');}catch(e){}
 sbFetch('/rest/v1/client_errors',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({msg,src:String(src||'').replace(/^https?:\/\/[^/]+/,'').split('?')[0].slice(0,200),line:Math.max(0,Math.min(1e7,+line||0)),page:pg.slice(0,40),ua:String(navigator.userAgent||'').slice(0,160)})}).catch(()=>{});
}catch(e){}}
window.addEventListener('error',e=>{if(e&&e.message)cerrSend(e.message,e.filename,e.lineno);});
window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;cerrSend('promise: '+(r&&r.message?r.message:String(r)),'',0);});
async function sbFetch(path,opt){opt=opt||{};
 if(opt.method&&opt.method!=='GET'&&!opt.noDraft&&DRAFT_REST.test(path)&&reviewMe()){await draftRest(path,opt);return null;}
 await sbRefresh();const h={apikey:SUPA_KEY};if(SBS)h.Authorization='Bearer '+SBS.access_token;if(opt.body)h['Content-Type']='application/json';
 let r;try{r=await fetch(SUPA_URL+path,Object.assign({},opt,{headers:Object.assign(h,opt.headers||{})}));}catch(e){throw {code:'unavailable',message:'network'};}
 if(!r.ok){let m='';try{const j=await r.json();m=j.message||j.msg||j.error_description||'';}catch(e){}throw {code:r.status===401||r.status===403?'invalid_argument':r.status===413?'quota_exceeded':r.status>=500?'unavailable':'invalid_argument',message:m,status:r.status};}
 const t=await r.text();return t?JSON.parse(t):null;}
// نفس واجهة قاعدة Claude (doc / collection / get / set / delete / onSnapshot) عشان باقي الكود ما يتغيّر
function sbDB(){const meta={fromCache:false,hasPendingWrites:false};
 const mk=(path,data)=>({id:path.split('/').pop(),exists:data!=null,data:()=>data==null?undefined:data,metadata:meta});
 const doc=path=>({id:path.split('/').pop(),path,
  async get(){const r=await sbFetch('/rest/v1/docs?select=data&path=eq.'+encodeURIComponent(path));return mk(path,r&&r[0]?r[0].data:null);},
  async set(d){if(/^cms\//.test(path)&&reviewMe()){await draftDoc(path,d);return;}await sbFetch('/rest/v1/docs?on_conflict=path',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({path,data:d})});},
  async update(d){const s=await this.get();await this.set(Object.assign({},s.data()||{},d));},
  async delete(){if(/^cms\//.test(path)&&reviewMe()){await draftDoc(path,null);return;}await sbFetch('/rest/v1/docs?path=eq.'+encodeURIComponent(path),{method:'DELETE'});}});
 function coll(cp,ord,lim){const o={path:cp,doc:id=>doc(cp+'/'+id),orderBy:(f,d)=>coll(cp,[f,d||'asc'],lim),limit:n=>coll(cp,ord,n)};
  o.get=async()=>{let q='/rest/v1/docs?select=path,data&coll=eq.'+encodeURIComponent(cp);if(ord)q+='&order=data->>'+encodeURIComponent(ord[0])+'.'+(ord[1]==='desc'?'desc':'asc');q+='&limit='+(lim||1000);
   const r=(await sbFetch(q))||[];const docs=r.map(x=>mk(x.path,x.data));return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:meta};};
  o.onSnapshot=(next,err)=>{let dead=false,last=null,t=null,fails=0;const run=async()=>{if(dead)return;try{const s=await o.get();fails=0;const k=JSON.stringify(s.docs.map(d=>[d.id,d.data()]));if(k!==last){last=k;next(s);}}catch(e){fails++;if(last===null&&fails===1&&err)err(e);}
    if(!dead)t=setTimeout(run,document.hidden?60000:(MODE()==='admin'?15000:45000));};run();return ()=>{dead=true;clearTimeout(t);};};
  return o;}
 return {doc,collection:coll};}
async function sbIsAdmin(){if(!SBS)return false;try{const r=await sbFetch('/rest/v1/rpc/is_admin',{method:'POST',body:'{}'});return r===true;}catch(e){return e&&e.status===401?false:null;}}
async function sbAuth(kind,email,pw){const url=kind==='up'?'/auth/v1/signup':'/auth/v1/token?grant_type=password';
 const r=await fetch(SUPA_URL+url,{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password:pw})}).catch(()=>null);
 if(!r)return {err:'ما قدرنا نتصل بالسيرفر. تأكد من الإنترنت.'};let j={};try{j=await r.json();}catch(e){}
 if(!r.ok)return {err:/invalid login|invalid_credentials/i.test(JSON.stringify(j))?'الإيميل أو كلمة المرور غلط.':/already registered|already exists/i.test(JSON.stringify(j))?'هذا الإيميل مسجّل. سجّل دخول بدل.':/password/i.test(j.msg||j.message||'')?'كلمة المرور لازم 6 أحرف أو أكثر.':/confirm/i.test(JSON.stringify(j))?'أكّد إيميلك أول من الرابط اللي وصلك.':'ما زبط: '+String(j.msg||j.message||j.error_description||r.status).slice(0,80)};
 if(j.access_token){sbSetSession(j);return {ok:1};}
 return {ok:1,confirm:1};}
async function sbLogout(){try{if(SBS)await fetch(SUPA_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+SBS.access_token}});}catch(e){}sbSetSession(null);isOwn=false;}
// تسجيل الألعاب (للإحصائيات الحقيقية). برا Claude بس، ومن غير أي بيانات شخصية
// v70: أسماء الألعاب في التقارير، وتسجيل «حروف» و«توب 10» مثل طازة
const GLBL={taza:'طازة',feud:'وش قالوا الناس',hrf:'حروف',top:'توب 10',daily:'تحدي اليوم'},GLBLS={taza:'طازة',feud:'قالوا',hrf:'حروف',top:'توب 10',daily:'اليومي'};
function sbLogX(game,sc,t0,fin,q){if(!WEB||PREVIEW||!t0)return;const t=S.teams,w=sc[0]===sc[1]?-1:sc[0]>sc[1]?0:1;
 const row={game,cats:[],score0:Math.round(sc[0])||0,score1:Math.round(sc[1])||0,winner:w,duration_s:Math.max(0,Math.min(86400,Math.round((Date.now()-t0)/1000))),finished:!!fin,team0:ucut(t[0].name,30),team1:ucut(t[1].name,30),questions:q||0};
 sbFetch('/rest/v1/game_sessions',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(row)}).catch(()=>{});}
function sbLogGame(fin){if(!WEB||PREVIEW||!S||!S.t0)return;const t=S.teams,w=t[0].score===t[1].score?-1:t[0].score>t[1].score?0:1;
 const row={game:isFeud()?'feud':'taza',event_code:S.ev&&S.ev.id?String((EVD[S.ev.id]||{}).code||'').slice(0,12):null,cats:(S.picks||[]).slice(0,8),score0:Math.round(t[0].score)||0,score1:Math.round(t[1].score)||0,winner:w,duration_s:Math.max(0,Math.min(86400,Math.round((Date.now()-S.t0)/1000))),finished:!!fin,team0:ucut(t[0].name,30),team1:ucut(t[1].name,30),questions:Math.min(200,Object.keys(S.played||{}).length)};
 S.t0=0;save();sbFetch('/rest/v1/game_sessions',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(row)}).catch(()=>{});}
let ADMSTAT=null,admStatAt=0;
async function admLoadStats(){if(!WEB||!isOwn||Date.now()-admStatAt<30000)return;admStatAt=Date.now();
 try{const r=await sbFetch('/rest/v1/game_sessions?select=game,cats,created_at,finished,winner,duration_s&order=created_at.desc&limit=5000');ADMSTAT=r||[];}catch(e){ADMSTAT={err:1};}if(MODE()==='admin'&&['home','cats'].includes(ADM.tab)&&!ADM.ed)renderAdmin();}
function admStatsBlock(){if(!WEB)return '<div class="ablock"><h2>إحصائيات اللعب</h2><p class="aempty">الإحصائيات تنحسب في النسخة المستقلة (برا Claude). افتح مركز التحكم من رابط اللعبة على GitHub.</p></div>';
 if(!ADMSTAT){admLoadStats();return '<div class="ablock"><h2>إحصائيات اللعب</h2><p class="aempty">نحمّل…</p></div>';}
 if(ADMSTAT.err)return '<div class="ablock"><h2>إحصائيات اللعب</h2><p class="aempty">ما قدرنا نجيب الإحصائيات الحين.</p></div>';
 const R=ADMSTAT,now=Date.now(),day=864e5,cnt=ms=>R.filter(x=>now-Date.parse(x.created_at)<ms).length,fin=R.filter(x=>x.finished).length,fd=R.filter(x=>x.game==='feud').length;
 const top={};R.forEach(x=>(x.cats||[]).forEach(c=>{if(c!=='fdg')top[c]=(top[c]||0)+1;}));const tops=Object.keys(top).sort((a,b)=>top[b]-top[a]).slice(0,8),mx=Math.max(1,...tops.map(k=>top[k]));
 const days=[...Array(14)].map((_,i)=>{const d0=new Date(now-(13-i)*day);const k=dayStr(d0);return {k,v:R.filter(x=>dayStr(Date.parse(x.created_at))===k).length};}),dm=Math.max(1,...days.map(d=>d.v));
 const avg=R.length?Math.round(R.reduce((s,x)=>s+(+x.duration_s||0),0)/R.length/60):0;
 const st=(n,l)=>`<div class="astat"><b class="ltr">${n}</b><span>${l}</span></div>`;
 return `<div class="ablock"><h2>إحصائيات اللعب</h2><div class="astats">${st(R.length,'لعبة انلعبت')}${st(cnt(day),'اليوم')}${st(cnt(7*day),'هالأسبوع')}${st(cnt(30*day),'هالشهر')}${st(R.length?Math.round(fin/R.length*100)+'%':'0%','كمّلوا للنهاية')}${st(['taza','feud','hrf','top'].map(g=>R.filter(x=>(x.game||'taza')===g).length).join(' / '),'طازة / قالوا / حروف / توب 10')}${st(avg+' د','متوسط مدة اللعبة')}</div>
 <h2>الألعاب آخر 14 يوم</h2><div class="adays" role="img" aria-label="عدد الألعاب كل يوم">${days.map(d=>`<span title="${d.k}: ${d.v}"><i style="height:${Math.max(2,d.v/dm*100)}%"></i><em>${d.v||''}</em></span>`).join('')}</div>
 ${tops.length?`<h2>أكثر الفئات لعباً</h2><div class="achart">${tops.map(k=>`<div class="acr"><span class="acn">${byId[k]?unesc(byId[k].n):esc(k)}</span><span class="acb2"><i style="width:${(top[k]/mx*100).toFixed(1)}%"></i></span><b class="ltr">${top[k]}</b></div>`).join('')}</div>`:''}</div>`;}
function admLoginView(){const L=ADM.login||{};return `<main class="adm"><div class="aonly"><header class="ahead"><div class="abrand"><b>مركز التحكم</b><span dir="ltr">QAtch</span></div><button type="button" class="btn ghost sm" data-act="admexit">رجوع للعبة</button></header>
 <div class="apanel"><h2>${SBS?'حسابك مب مدير':'دخول الإدارة'}</h2>${SBS?`<p>انت داخل بإيميل <b class="ltr">${esc(SBS.email||'')}</b>، بس هذا الحساب ما عنده صلاحية الإدارة. صاحب اللعبة يضيفه من قاعدة البيانات.</p><div class="aacts" style="justify-content:center"><button type="button" class="btn ghost" data-act="adm" data-do="logout">طلّع من الحساب</button></div>`
 :`<form id="admlogin" class="aform" autocomplete="on"><label>الإيميل<input name="email" type="email" class="ain ltr" required autocomplete="email" value="${esc(L.email||'')}"></label><label>كلمة المرور<input name="pw" type="password" class="ain ltr" required minlength="6" autocomplete="current-password"></label>
 <div class="aacts" style="justify-content:center"><button type="submit" class="btn go"${L.busy?' disabled':''}>دخول</button><button type="button" class="btn ghost" data-act="adm" data-do="signup"${L.busy?' disabled':''}>سوّ حساب جديد</button></div>${L.msg?`<p class="${L.bad?'timeup':'anote'}" role="alert">${esc(L.msg)}</p>`:''}</form>`}</div></div></main>`;}

// v31: الصلاحيات، التقارير، الرعايات، الإشعارات، أكواد فتح الفئات، البلاغات، سجل التحكيم (النسخة المستقلة)
let SPD={},NTD={},AROLE=null,ADMX={};
const ROLES={super:'مدير عام',content:'مدير محتوى',game:'مدير ألعاب',event:'مدير فعاليات',marketing:'مدير تسويق',support:'دعم'};
const ROLE_TABS={content:['home','team','cats','qs','feud','hrf','top','daily','review','groups','tools','judge','support','preview','log'],game:['home','team','set','preview','log'],event:['home','team','events','codes','preview','log'],marketing:['home','team','sponsors','notes','codes','discounts','packs','orders','preview','log'],support:['home','team','support','reports','users','orders','log']};
const TAB_ALW=['home','team','log','preview'];
const tabOk=t=>{if(!WEB||AROLE==='super'||!AROLE)return true;if(!(ROLE_TABS[AROLE]||[]).includes(t))return false;return !Array.isArray(MYX.tabs)||!MYX.tabs.length||TAB_ALW.includes(t)||MYX.tabs.includes(t);};
// v71: إعدادات الشخص نفسه (الأقسام المسموحة وهل تعديلاته تحتاج موافقة) ومسودات الموافقة
let MYX={tabs:null,review:false},DRAFTS={},DRAFTAT=0;
function sbUid(){try{return JSON.parse(atob(SBS.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||'';}catch(e){return '';}}
const reviewMe=()=>WEB&&!!AROLE&&AROLE!=='super'&&MYX.review===true;
async function myxLoad(){MYX={tabs:null,review:false};if(!WEB||!SBS||!AROLE||AROLE==='super')return;try{const r=await sbFetch('/rest/v1/admins?select=tabs,review&user_id=eq.'+encodeURIComponent(sbUid()));if(r&&r[0])MYX={tabs:Array.isArray(r[0].tabs)?r[0].tabs:null,review:r[0].review===true};}catch(e){}}
const draftId=doc=>doc+'~'+(sbUid()||'x').slice(0,8);
const draftN=()=>AROLE==='super'||!WEB?Object.keys(DRAFTS).length:0;
function draftsLoad(){return (async()=>{if(!WEB||!DBX||!AROLE)return;try{const r=await DBX.collection('draft').get();const D={};r.docs.forEach(x=>{const v=x.data();if(v&&(v.doc||v.op==='rest'))D[x.id]=v;});DRAFTS=D;DRAFTAT=Date.now();
  if(reviewMe()){const me=sbUid();Object.keys(D).forEach(k=>{const v=D[k];if(v.uid!==me)return;if(v.doc==='cfg')CFGD=v.data;else if(/^c_/.test(v.doc))CMSD[v.doc.slice(2)]=v.data;});cmsApply();}}catch(e){}
 if(MODE()==='admin'&&!ADM.ed)renderAdmin();})();}
async function draftSave(doc,nd,log){const id=draftId(doc),o=DRAFTS[id]||{};const base=doc==='cfg'?(CFGD&&CFGD.at)||0:(CMSD[doc.slice(2)]&&CMSD[doc.slice(2)].at)||0;
 const v={doc,data:nd,base:o.base!=null?o.base:base,logs:(o.logs||[]).concat(log?[Object.assign({t:Date.now()},log)]:[]).slice(-40),by:(SBS&&SBS.email)||'',uid:sbUid(),at:Date.now()};
 await DBX.collection('draft').doc(id).set(v);DRAFTS[id]=v;DRAFTT=Date.now();}
// v71b: الموافقة لكل الأقسام: أي كتابة على محتوى اللعبة أو الأكواد والخصومات والطلبات من موظف «يحتاج موافقة» تصير مسودة
const DRAFT_REST=/^\/rest\/v1\/(codes|discounts|paid_content|orders\?|rpc\/paid_(protect|unprotect))/;let DRAFTT=0;
async function draftDoc(path,d){const doc=path.slice(4),id=draftId(doc),o=DRAFTS[id]||{};const v={doc,op:d==null?'del':'set',data:d,base:o.base||0,logs:o.logs||[],by:(SBS&&SBS.email)||'',uid:sbUid(),at:Date.now()};
 await sbFetch('/rest/v1/docs?on_conflict=path',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({path:'draft/'+id,data:v})});DRAFTS[id]=v;DRAFTT=Date.now();}
async function draftRest(path,opt){const id='r'+Date.now().toString(36)+'~'+(sbUid()||'x').slice(0,8);const v={op:'rest',doc:'',path,method:opt.method,body:typeof opt.body==='string'?opt.body.slice(0,20000):null,prefer:opt.headers&&opt.headers.Prefer||'',logs:[],by:(SBS&&SBS.email)||'',uid:sbUid(),at:Date.now()};
 await sbFetch('/rest/v1/docs?on_conflict=path',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({path:'draft/'+id,data:v})});DRAFTS[id]=v;DRAFTT=Date.now();}
const DOCP={sp_:'رعاية',nt_:'إشعار',pk_:'حزمة متجر',ev_:'فعالية'};
function draftLbl(doc,d){if(d&&d.op==='rest'){const t=(d.path.match(/^\/rest\/v1\/(rpc\/)?([a-z_]+)/)||[])[2]||'';const T={codes:'الأكواد',discounts:'أكواد الخصم',orders:'الطلبات',paid_content:'الأسئلة المدفوعة',paid_protect:'حماية أسئلة مدفوعة',paid_unprotect:'فك حماية أسئلة مدفوعة'}[t]||t;return T+': '+({POST:'إضافة',PATCH:'تعديل',DELETE:'حذف'}[d.method]||d.method);}
 if(doc==='cfg')return 'إعدادات اللعب';if(doc==='c__hrf')return 'أسئلة حروف';if(doc==='c__top')return 'قوائم توب 10';
 const pk=Object.keys(DOCP).find(k=>doc.indexOf(k)===0);if(pk){const x=d&&d.data||{};return DOCP[pk]+(x.name||x.title||x.t||x.n?': '+String(x.name||x.title||x.t||x.n).slice(0,60):'')+(d&&d.op==='del'?' (حذف)':'');}
 if(/^c_/.test(doc))return (byId[doc.slice(2)]?unesc(byId[doc.slice(2)].n):doc.slice(2))+(d&&d.op==='del'?' (حذف)':'');return doc;}
function draftWhat(d){if(d.op!=='rest'||!d.body)return '';let b;try{b=JSON.parse(d.body);}catch(e){return '';}const o=Array.isArray(b)?b[0]:b;if(!o||typeof o!=='object')return '';
 const N={code:'الكود',games:'ألعاب',pass_hours:'ساعات',cats:'فئات',kind:'النوع',value:'القيمة',active:'شغّال',max_uses:'أقصى استخدام',until:'لين',status:'الحالة',note:'ملاحظة',p_cat:'الفئة'};
 return Object.keys(o).filter(k=>N[k]&&o[k]!=null&&o[k]!=='').slice(0,8).map(k=>N[k]+': '+(Array.isArray(o[k])?o[k].join('، '):String(o[k])).slice(0,60)).join('، ')+(Array.isArray(b)&&b.length>1?'، و'+(b.length-1)+' غيره':'');}
const UNK='taza-unlock';const unlocked=()=>{try{const a=JSON.parse(localStorage.getItem(UNK)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}};
const live=m=>m&&m.on!==false&&!seasonOut(m);
function sbEvent(kind,ref){if(!WEB||PREVIEW)return;fetch(SUPA_URL+'/rest/v1/ad_events',{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({kind,ref:String(ref).slice(0,60)}),keepalive:true}).catch(()=>{});}
const seenOnce=new Set();function viewOnce(kind,ref){const k=kind+ref;if(seenOnce.has(k))return;seenOnce.add(k);sbEvent(kind,ref);}
function sbJudgeLog(game,c,q,expected,given,verdict){if(!WEB||PREVIEW)return;fetch(SUPA_URL+'/rest/v1/judge_logs',{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({game,cat:String(c||'').slice(0,40),qtext:unesc(String(q||'')).slice(0,300),expected:unesc(String(expected||'')).slice(0,300),given:String(given||'').slice(0,80),verdict}),keepalive:true}).catch(()=>{});}
// العرض في اللعبة
function spFor(place){return Object.keys(SPD).map(id=>Object.assign({id},SPD[id])).filter(s=>s.place===place&&live(s)&&(!s.game||s.game==='all'||s.game===(isFeud()?'feud':'taza')));}
function spBanner(place){if(STORE)return '';const s=spFor(place)[0];if(!s)return '';viewOnce('ad_view',s.id);
 return `<div class="spbar">${s.logo&&httpsOk(s.logo)?`<img src="${esc(s.logo)}" alt="" loading="lazy">`:''}<span><small>برعاية</small><b>${esc(s.name||'')}</b>${s.text?`<em>${esc(s.text)}</em>`:''}</span>${s.link&&httpsOk(s.link)?`<a href="${esc(s.link)}" target="_blank" rel="noopener sponsored" data-sp="${esc(s.id)}">زوروهم</a>`:''}</div>`;}
function ntBanner(){if(STORE)return '';let gone=[];try{gone=JSON.parse(localStorage.getItem('taza-nt')||'[]');}catch(e){}const n=Object.keys(NTD).map(id=>Object.assign({id},NTD[id])).filter(x=>live(x)&&!gone.includes(x.id)).sort((a,b)=>(+b.at||0)-(+a.at||0))[0];if(!n)return '';viewOnce('note_view',n.id);
 return `<div class="ntbar" role="status"><b>${esc(n.title||'')}</b>${n.body?`<span>${esc(n.body)}</span>`:''}${n.link&&httpsOk(n.link)?`<a href="${esc(n.link)}" target="_blank" rel="noopener" data-nt="${esc(n.id)}">التفاصيل</a>`:''}<button type="button" class="btn ghost sm" data-act="ntx" data-id="${esc(n.id)}" aria-label="سكّر الإشعار">✕</button></div>`;}
async function codeRedeem(code){if(!WEB||STORE)return null;code=String(code||'').trim().toUpperCase();try{const r=await sbFetch('/rest/v1/rpc/redeem_code_v3',{method:'POST',body:JSON.stringify({p_code:code})});if(!r||typeof r!=='object')return null;if(Array.isArray(r.cats)&&r.cats.length){const k=paidCodes();if(!k.includes(code)){k.push(code);try{localStorage.setItem(PCK,JSON.stringify(k.slice(-20)));}catch(e){}}await paidLoad(1);}return r;}catch(e){return e&&e.message==='rate_limited'?'limit':null;}}
async function paidLoad(quiet){if(!WEB||STORE||PREVIEW||MODE()==='admin')return;const k=paidCodes();if(!k.length)return;let r;try{r=await sbFetch('/rest/v1/rpc/paid_fetch',{method:'POST',body:JSON.stringify({p_codes:k})});}catch(e){return;}
 if(!r||typeof r!=='object'||Array.isArray(r))return;const o={};Object.keys(r).forEach(id=>{if(/^[A-Za-z0-9_]{1,40}$/.test(id)&&r[id]&&typeof r[id]==='object')o[id]=r[id];});PAIDD=o;try{localStorage.setItem(PDK,JSON.stringify(o));}catch(e){}cmsApply();if(!quiet)cmsRender();}
// بلاغ عن سؤال (v66b: في الألعاب الأربع، بأسباب واضحة، ورسالة تأكيد، وبلاغ واحد لكل سؤال من هذا الجهاز)
let REPQ=null,REPOK='',REPT=0;const REPK='qatch-reported';
const REPR=[['wrong','الجواب غلط'],['unclear','السؤال مو واضح'],['typo','فيه خطأ إملائي'],['old','المعلومة قديمة'],['other','شي ثاني']];
function repSeen(){try{const a=JSON.parse(localStorage.getItem(REPK)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
const repKey=o=>o?String(o.cat)+'|'+String(o.qtext).slice(0,80):'';
function repBtn(k){if(!WEB||PREVIEW)return '';return `<button type="button" class="qrep" data-act="qreport" data-k="${k}" aria-label="بلّغوا عن مشكلة في هذا السؤال">${icon('flag')}<span>بلّغوا</span></button>`;}
function repFrom(k){try{
 if(k==='h'&&typeof HF!=='undefined'&&HF&&HF.cur){const cu=HF.cur,q=(HQ[cu.L]||[])[cu.k];if(q)return {cat:'hrf:'+cu.L,qtext:q[0],answer:q[1],g:'حروف'};}
 if(k==='t'&&typeof TP!=='undefined'&&TP&&TP.ids){const l=TOPL.find(x=>x.id===TP.ids[TP.ri]);if(l)return {cat:'top:'+l.id,qtext:l.t,answer:l.a.map(x=>x[0]).join('، '),g:'توب 10'};}
 const cu=S.cur,q=cu&&byId[cu.c]&&byId[cu.c].q[cu.i];if(q)return {cat:cu.c,qtext:unesc(q[1]),answer:isFeud()?fdAns(q).map(x=>x[0]).join('، '):unesc(q[2]),g:isFeud()?'وش قالوا الناس':'طازة'};}catch(e){}return null;}
function qReportView(){if(!REPQ)return '';const done=repSeen().includes(repKey(REPQ));
 return `<div class="ov sheet qrepov" role="dialog" aria-modal="true" aria-labelledby="qreph"><div class="card aed qrepsh acsh"><div class="shh"><h2 id="qreph">${icon('flag')}بلّغوا عن السؤال</h2><button type="button" class="btn ghost sm" data-act="qrepx" aria-label="سكّروا">✕</button></div>
 <p class="qrepq">«${esc(String(REPQ.qtext).slice(0,160))}»</p>
 ${done?'<p class="anote">بلّغتوا عن هذا السؤال قبل، وبنراجعه. شكراً لكم.</p><div class="aacts"><button type="button" class="btn go" data-act="qrepx">تمام</button></div>':`<form id="qrepf" class="aform" autocomplete="off"><fieldset class="qrepr"><legend>وش المشكلة؟</legend>${REPR.map(([v,n],i)=>`<label><input type="radio" name="reason" value="${v}"${i?'':' checked'}><span>${n}</span></label>`).join('')}</fieldset>
 <label class="fld">تبون تقولون شي؟ (اختياري)<input name="note" class="ain" maxlength="200" placeholder="مثلًا: الجواب الصح هو…"></label>
 <div class="aacts"><button type="submit" class="btn go">أرسلوا البلاغ</button><button type="button" class="btn ghost" data-act="qrepx">إلغاء</button></div></form>`}</div></div>`;}
function repToast(m){REPOK=m;clearTimeout(REPT);try{announce(m);}catch(e){}render();REPT=setTimeout(()=>{REPOK='';render();},3800);}
function qrepToast(){return REPOK?`<div class="qtoast" role="status">${esc(REPOK)}</div>`:'';}
async function qReportSend(f){const o=REPQ;if(!o)return;const rv=(f.elements.reason&&f.elements.reason.value)||'other',note=cmsTxt(f.elements.note.value,200);
 // جدول البلاغات يقبل wrong / typo / old / other، فـ«مو واضح» تنحفظ other مع ملاحظة
 const reason=rv==='unclear'?'other':rv,nt=(rv==='unclear'?'السؤال مو واضح. ':'')+(o.g&&String(o.cat).includes(':')?'['+o.g+'] ':'')+note;
 REPQ=null;render();
 try{await sbFetch('/rest/v1/reports',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({cat:String(o.cat).slice(0,40),qtext:String(o.qtext).slice(0,300),answer:String(o.answer||'').slice(0,200),reason,note:nt.slice(0,300)})});
  try{const a=repSeen();a.push(repKey(o));localStorage.setItem(REPK,JSON.stringify(a.slice(-300)));}catch(e){}
  repToast('وصل بلاغكم، شكراً! بنراجع السؤال ونصلّحه.');}
 catch(e){repToast('ما وصل البلاغ. تأكدوا من النت وجرّبوا مرة ثانية.');}}
// صفحات الإدارة
const ADMQ={};async function admQuery(key,path,force){const o=ADMQ[key];if(!force&&o&&(o.busy||Date.now()-o.at<20000))return o.data;ADMQ[key]={busy:1,at:Date.now(),data:o?o.data:null};
 try{const d=await sbFetch(path);ADMQ[key]={at:Date.now(),data:d};}catch(e){ADMQ[key]={at:Date.now(),data:{err:e&&e.message||1}};}if(MODE()==='admin'&&!ADM.ed)renderAdmin();return ADMQ[key].data;}
const webOnly=t=>`<h1 class="atitle">${t}</h1><p class="aempty">هذا القسم يشتغل في النسخة المستقلة (برا Claude)، لأنه يحتاج سيرفر وقاعدة بيانات خاصة. افتح مركز التحكم من رابط اللعبة على GitHub.</p>`;
const loading='<p class="aempty">نحمّل…</p>',qerr='<p class="aempty">ما قدرنا نجيب البيانات. جرّب بعد شوي.</p>';
function csvLink(name,rows){const txt='﻿'+rows.map(r=>r.map(v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(',')).join('\n');
 if(WEB){try{return `<a class="btn ghost sm" download="${name}" href="${URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}))}">نزّل CSV</a>`;}catch(e){}}return '';}
function admAdmins(){if(!WEB)return webOnly('المديرين والصلاحيات');if(AROLE!=='super')return '<p class="aempty">هذا القسم للمدير العام بس.</p>';
 const d=ADMQ.adm?ADMQ.adm.data:null;if(!d||!ADMQ.adm||Date.now()-ADMQ.adm.at>20000)admQuery('adm','/rest/v1/rpc/admin_list');
 return `<h1 class="atitle">المديرين والصلاحيات</h1><p class="asub">كل مدير يشوف ويعدّل الأقسام اللي يسمح فيها دوره بس، والقاعدة نفسها تمنع الباقي. الشخص لازم يسوي حساب من صفحة الدخول أول، بعدها تضيفه هني بإيميله.</p>
 <form id="admaddf" class="aform afinline" autocomplete="off"><input name="email" type="email" class="ain ltr" required placeholder="الإيميل" aria-label="الإيميل"><select name="role" class="asel" aria-label="الدور">${Object.keys(ROLES).map(k=>`<option value="${k}"${k==='content'?' selected':''}>${ROLES[k]}</option>`).join('')}</select><label class="ack"><input type="checkbox" name="rev" checked> تعديلاته تحتاج موافقتي</label><button type="submit" class="btn go">أضف</button></form>
 <div class="arolehelp">${Object.keys(ROLES).map(k=>`<span><b>${ROLES[k]}</b>: ${k==='super'?'كل شي':(ROLE_TABS[k]||[]).length+' أقسام'}${k==='support'?'، قراءة بس':''}</span>`).join('')}</div>
 ${!d?loading:d.err?qerr:`<div class="alist">${d.map(a=>`<div class="aitem arow3"><span class="am"><b class="ltr">${esc(a.email||'')}</b><small>${a.last_sign_in?'آخر دخول '+esc(admTime(Date.parse(a.last_sign_in))):'ما دخل للحين'}${a.disabled?'، موقوف':''}</small></span><select class="asel" data-role="${esc(a.user_id)}" data-email="${esc(a.email||'')}" aria-label="الدور">${Object.keys(ROLES).map(k=>`<option value="${k}"${k===a.role?' selected':''}>${ROLES[k]}</option>`).join('')}</select>${a.role!=='super'?`<label class="ack sm"><input type="checkbox" data-rev="${esc(a.email||'')}" data-tabs="${esc((a.tabs||[]).join(','))}"${a.review?' checked':''}> يحتاج موافقة</label><button type="button" class="btn ghost sm" data-act="adm" data-do="admtabs" data-email="${esc(a.email||'')}">${a.tabs&&a.tabs.length?'أقسامه: '+a.tabs.length:'كل أقسام دوره'}</button>`:''}<button type="button" class="btn ghost sm" data-act="adm" data-do="logby" data-email="${esc(a.email||'')}">شغله</button><button type="button" class="btn ghost sm" data-act="adm" data-do="admdis" data-email="${esc(a.email||'')}" data-role="${esc(a.role)}" data-v="${a.disabled?0:1}">${a.disabled?'فعّله':'أوقفه'}</button><button type="button" class="btn ghost sm danger" data-act="adm" data-do="admrm" data-u="${esc(a.user_id)}">شيله</button></div>${ADM.tabsFor===a.email&&a.role!=='super'?admTabsPanel(a):''}`).join('')}</div>`}`;}
function admTabsPanel(a){const all=(ROLE_TABS[a.role]||[]).filter(t=>!TAB_ALW.includes(t)),on=a.tabs&&a.tabs.length?a.tabs:all;
 return `<form id="admtabf" class="aform atabs" data-email="${esc(a.email||'')}" data-rev="${a.review?1:0}"><p class="asub">اختار الأقسام اللي يشوفها <span class="ltr">${esc(a.email||'')}</span> من أقسام «${esc(ROLES[a.role]||'')}». الرئيسية والفريق والسجل تطلع له دايم.</p><div class="achecks">${all.map(t=>`<label class="ack"><input type="checkbox" name="tb" value="${t}"${on.includes(t)?' checked':''}> ${esc(admTabName(t))}</label>`).join('')}</div><div class="aacts"><button type="submit" class="btn go sm">احفظ الأقسام</button><button type="button" class="btn ghost sm" data-act="adm" data-do="admtabs" data-email="">سكّر</button></div></form>`;}
// v71: «بانتظار موافقتك»: تعديلات الموظفين اللي تحتاج موافقة المدير العام
function admApprove(){if(!WEB)return webOnly('بانتظار موافقتك');if(AROLE!=='super')return '<p class="aempty">هذا القسم للمدير العام بس.</p>';
 if(Date.now()-DRAFTAT>30000)draftsLoad();
 const L=Object.keys(DRAFTS).map(id=>Object.assign({id},DRAFTS[id])).sort((a,b)=>(+b.at||0)-(+a.at||0));
 return `<h1 class="atitle">بانتظار موافقتك</h1><p class="asub">الموظفين اللي عليهم «يحتاج موافقة» تعديلاتهم توصل هني أول، وما يشوفها اللاعبين لين توافق.</p>
 ${L.length?`<div class="alist">${L.map(d=>{const curAt=!d.doc?0:d.doc==='cfg'?(CFGD&&CFGD.at)||0:(CMSD[d.doc.slice(2)]&&CMSD[d.doc.slice(2)].at)||0;const moved=d.base&&curAt&&curAt!==d.base;
  return `<div class="aitem adraft"><span class="am"><b>${esc(draftLbl(d.doc,d))}</b>${draftWhat(d)?`<small class="ltr2">${esc(draftWhat(d))}</small>`:''}<small><span class="ltr">${esc(d.by||'')}</span>، ${esc(admTime(+d.at||0))}، ${(d.logs||[]).length} تعديل</small>${moved?'<small class="awarn">انتبه: الملف تغيّر بعد ما بدأ الموظف يعدّل. لو وافقت، نسخته تحل محل التعديلات اللي صارت بعدها.</small>':''}<ul class="alog">${(d.logs||[]).slice(-12).reverse().map(admLogLi).join('')}</ul></span>
  <span class="aacts"><button type="button" class="btn go sm" data-act="adm" data-do="dapok" data-id="${esc(d.id)}">وافق وانشر</button><button type="button" class="btn ghost sm danger" data-act="adm" data-do="dapno" data-id="${esc(d.id)}">ارفض</button></span></div>`;}).join('')}</div>`:'<p class="aempty ok">ما فيه شي ينتظر موافقتك.</p>'}`;}
async function admDraftDo(id,ok){const d=DRAFTS[id];if(!d||!DBX)return;ADM.busy=true;
 try{if(ok){if(d.op==='rest'){await sbFetch(d.path,{method:d.method,headers:{Prefer:d.prefer||'return=minimal'},body:d.body||undefined,noDraft:1});Object.keys(ADMQ).forEach(k=>{ADMQ[k].at=0;});}
  else if(d.op==='del'){await DBX.collection('cms').doc(d.doc).delete();if(/^c_/.test(d.doc))delete CMSD[d.doc.slice(2)];}
  else{const nd=Object.assign({},d.data,{at:Date.now()});await DBX.collection('cms').doc(d.doc).set(nd);if(d.doc==='cfg')CFGD=nd;else if(/^c_/.test(d.doc))CMSD[d.doc.slice(2)]=nd;else if(d.doc.indexOf('sp_')===0)SPD[d.doc.slice(3)]=nd;else if(d.doc.indexOf('nt_')===0)NTD[d.doc.slice(3)]=nd;}cmsApply();}
  await DBX.collection('draft').doc(id).delete();delete DRAFTS[id];
  try{await cmsLog({a:ok?'approve':'reject',c:/^c_[^_]/.test(d.doc)?d.doc.slice(2):'',n:draftLbl(d.doc,d)+' من '+(d.by||''),by2:d.by||''});}catch(e){}
  ADM.busy=false;admToast(ok?'انتشر، ويطلع في اللعبة على طول':'انرفض وانحذف');}
 catch(e){ADM.busy=false;admToast('ما زبط، جرّب مرة ثانية',1);}renderAdmin();}

// v71: «الفريق والمهام»: أعضاء الإدارة ومهام بينهم
const TKST={todo:'لازم تنسوى',doing:'شغّالين عليها',done:'خلصت'};
function admTeamQ(force){if(!WEB)return;if(force||!ADMQ.team||Date.now()-ADMQ.team.at>60000)admQuery('team','/rest/v1/rpc/team_list',force);if(force||!ADMQ.tasks||Date.now()-ADMQ.tasks.at>20000)admQuery('tasks','/rest/v1/team_tasks?select=*&order=created_at.desc&limit=500',force);}
function admTeam(){if(!WEB)return webOnly('الفريق والمهام');admTeamQ();
 const T=ADMQ.team&&Array.isArray(ADMQ.team.data)?ADMQ.team.data:[],K=ADMQ.tasks?ADMQ.tasks.data:null,me=sbUid(),em={};T.forEach(x=>{em[x.user_id]=x.email;});
 const today=dayStr(Date.now());let L=Array.isArray(K)?K:[];if(ADM.tmine)L=L.filter(x=>x.assignee===me);
 const card=x=>{const late=x.due&&x.status!=='done'&&x.due<today,mine=x.assignee===me,can=AROLE==='super'||x.created_by===me||mine;
  return `<div class="atask${late?' late':''}${mine?' mine':''}"><b>${esc(x.title)}</b>${x.note?`<p>${esc(x.note)}</p>`:''}<small>${x.assignee?'على: <span class="ltr">'+esc(em[x.assignee]||'عضو سابق')+'</span>':'ما أحد ماسكها'}${x.due?'، لين '+esc(x.due)+(late?' (تأخرت)':''):''}</small>
  <span class="atkb">${can?`<select class="asel sm" data-tst="${x.id}" aria-label="الحالة">${Object.keys(TKST).map(k=>`<option value="${k}"${k===x.status?' selected':''}>${TKST[k]}</option>`).join('')}</select>`:`<em class="chip">${TKST[x.status]}</em>`}${AROLE==='super'||x.created_by===me?`<button type="button" class="btn ghost sm danger" data-act="adm" data-do="tkdel" data-id="${x.id}">احذفها</button>`:''}</span></div>`;};
 return `<h1 class="atitle">الفريق والمهام</h1><p class="asub">كل اللي يديرون اللعبة معك، ومهام توزعها عليهم. كل واحد يقدر يغيّر حالة مهامه.</p>
 <div class="ateam">${T.length?T.map(x=>`<button type="button" class="atm${x.user_id===me?' me':''}" data-act="adm" data-do="logby" data-email="${esc(x.email||'')}" title="شوف شغله في السجل"><b class="ltr">${esc(x.email||'')}</b><small>${esc(ROLES[x.role]||x.role)}، شوف شغله</small></button>`).join(''):(ADMQ.team&&ADMQ.team.data&&ADMQ.team.data.err?'<p class="aempty">ما قدرنا نجيب الفريق. تأكد إن تحديث قاعدة البيانات انضاف.</p>':loading)}</div>
 <h2 class="ah2">مهمة جديدة</h2><form id="admtkf" class="aform" autocomplete="off"><input name="tt" class="ain" required maxlength="140" placeholder="وش المطلوب؟ مثل: جهّز فئة البحرين قبل 16 ديسمبر" aria-label="المهمة">
 <div class="arow"><select name="ta" class="asel" aria-label="على منو"><option value="">على منو؟</option>${T.map(x=>`<option value="${esc(x.user_id)}">${esc(x.email||'')}</option>`).join('')}</select><input name="td" type="date" class="ain ltr" aria-label="لين متى"></div>
 <textarea name="tn" class="ain" maxlength="600" rows="2" placeholder="تفاصيل (اختياري)" aria-label="تفاصيل"></textarea><button type="submit" class="btn go">أضف المهمة</button></form>
 <div class="afilters"><label class="ack"><input type="checkbox" id="admtmine"${ADM.tmine?' checked':''}> مهامي بس</label></div>
 ${K==null?loading:K.err?'<p class="aempty">ما قدرنا نجيب المهام. تأكد إن تحديث قاعدة البيانات انضاف.</p>':`<div class="aboard">${Object.keys(TKST).map(st=>{const l=L.filter(x=>x.status===st);return `<section class="acol"><h3>${TKST[st]} <span class="ltr">${l.length}</span></h3>${l.map(card).join('')||'<p class="aempty">ما فيه.</p>'}</section>`;}).join('')}</div>`}`;}
async function admTask(method,q,body,msg){try{await sbFetch('/rest/v1/team_tasks'+q,{method,headers:{Prefer:'return=minimal'},body:body?JSON.stringify(body):undefined});if(msg)admToast(msg);}catch(e){admToast(e&&e.code==='invalid_argument'?'ما عندك صلاحية على هذي المهمة':'ما زبط، جرّب مرة ثانية',1);}admTeamQ(true);}
// أقسام المديرين (للشاشة حق الصلاحيات)
const admTabName=t=>{let n=t;admNav().forEach(g=>g[1].forEach(x=>{if(x[0]===t)n=x[1];}));return n;};
function periodQ(){const p=ADM.per||'month',now=Date.now(),day=864e5;let from=null,to=null;
 if(p==='today'){const d=new Date();d.setHours(0,0,0,0);from=d.toISOString();}else if(p==='week')from=new Date(now-7*day).toISOString();else if(p==='month')from=new Date(now-30*day).toISOString();else if(p==='year')from=new Date(now-365*day).toISOString();
 else if(p==='custom'){if(/^\d{4}-\d{2}-\d{2}$/.test(ADM.pf||''))from=ADM.pf+'T00:00:00Z';if(/^\d{4}-\d{2}-\d{2}$/.test(ADM.pt||''))to=ADM.pt+'T23:59:59Z';}
 return (from?'&created_at=gte.'+encodeURIComponent(from):'')+(to?'&created_at=lte.'+encodeURIComponent(to):'');}
function perSel(){return `<div class="afilters"><select id="admper" class="asel" aria-label="الفترة">${[['today','اليوم'],['week','آخر أسبوع'],['month','آخر شهر'],['year','آخر سنة'],['custom','فترة مخصصة'],['all','كل الوقت']].map(([v,n])=>`<option value="${v}"${(ADM.per||'month')===v?' selected':''}>${n}</option>`).join('')}</select>${ADM.per==='custom'?`<input id="admpf" type="date" class="ain ltr" value="${esc(ADM.pf||'')}" aria-label="من"><input id="admpt" type="date" class="ain ltr" value="${esc(ADM.pt||'')}" aria-label="لين">`:''}</div>`;}
function admReports(){if(!WEB)return webOnly('التقارير');const key='rep'+(ADM.per||'month')+(ADM.pf||'')+(ADM.pt||'');const d=ADMQ[key]?ADMQ[key].data:null;if(!ADMQ[key]||Date.now()-ADMQ[key].at>20000)admQuery(key,'/rest/v1/game_sessions?select=*&order=created_at.desc&limit=5000'+periodQ());
 let body=loading;if(d&&d.err)body=qerr;else if(d){const n=d.length,fin=d.filter(x=>x.finished).length,avg=n?Math.round(d.reduce((s,x)=>s+(+x.duration_s||0),0)/n/60):0;
  const hours=Array(24).fill(0);d.forEach(x=>{hours[new Date(x.created_at).getHours()]++;});const hm=Math.max(1,...hours);
  const cat={};d.forEach(x=>(x.cats||[]).forEach(c=>{cat[c]=(cat[c]||0)+1;}));const tops=Object.keys(cat).filter(c=>c!=='fdg').sort((a,b)=>cat[b]-cat[a]).slice(0,10);
  const ev={};d.forEach(x=>{if(x.event_code)ev[x.event_code]=(ev[x.event_code]||0)+1;});
  const rows=[['التاريخ','اللعبة','الفريق الأول','الفريق الثاني','النتيجة','الفائز','المدة (دقيقة)','كمّلوا','الفئات','رمز الفعالية']].concat(d.map(x=>[x.created_at,GLBL[x.game]||'طازة',x.team0||'',x.team1||'',(x.score0||0)+' - '+(x.score1||0),x.winner===0?(x.team0||'الأول'):x.winner===1?(x.team1||'الثاني'):'تعادل',Math.round((+x.duration_s||0)/60),x.finished?'نعم':'لا',(x.cats||[]).join(' '),x.event_code||'']));
  body=`<div class="astats"><div class="astat"><b class="ltr">${n}</b><span>لعبة</span></div><div class="astat"><b class="ltr">${n?Math.round(fin/n*100):0}%</b><span>كمّلوا للنهاية</span></div><div class="astat"><b class="ltr">${avg} د</b><span>متوسط المدة</span></div><div class="astat"><b class="ltr">${d.filter(x=>x.game==='feud').length}</b><span>وش قالوا الناس</span></div></div>
  <div class="aacts">${csvLink('taza-games.csv',rows)}<button type="button" class="btn ghost sm" data-act="adm" data-do="print">اطبع أو احفظ PDF</button></div>
  <h2 class="ah2">أوقات الذروة</h2><div class="adays hrs" role="img" aria-label="الألعاب حسب الساعة">${hours.map((v,h)=>`<span title="${h}:00 (${v})"><i style="height:${Math.max(2,v/hm*100)}%"></i><em>${h%3===0?h:''}</em></span>`).join('')}</div>
  ${tops.length?`<h2 class="ah2">أداء الفئات</h2><div class="achart">${tops.map(k=>`<div class="acr"><span class="acn">${byId[k]?unesc(byId[k].n):esc(k)}</span><span class="acb2"><i style="width:${(cat[k]/cat[tops[0]]*100).toFixed(1)}%"></i></span><b class="ltr">${cat[k]}</b></div>`).join('')}</div>`:''}
  ${Object.keys(ev).length?`<h2 class="ah2">الفعاليات</h2><div class="achart">${Object.keys(ev).map(k=>`<div class="acr"><span class="acn ltr">${esc(k)}</span><span class="acb2"><i style="width:100%"></i></span><b class="ltr">${ev[k]}</b></div>`).join('')}</div>`:''}
  <h2 class="ah2">آخر المباريات</h2><div class="atable" role="table">${d.slice(0,60).map(x=>`<div class="atr" role="row"><span>${esc(admTime(Date.parse(x.created_at)))}</span><span>${GLBLS[x.game]||'طازة'}</span><span>${esc(x.team0||'الأول')} <b class="ltr">${x.score0||0}</b> - <b class="ltr">${x.score1||0}</b> ${esc(x.team1||'الثاني')}</span><span>${Math.round((+x.duration_s||0)/60)} د${x.finished?'':' (ما كمّلوا)'}</span></div>`).join('')||'<p class="aempty">ما فيه ألعاب في هذي الفترة.</p>'}</div>`;}
 return `<h1 class="atitle">التقارير</h1><p class="asub">كل لعبة تنلعب في النسخة المستقلة تنحفظ هني بدون أي بيانات شخصية: اللعبة، والفريقين، والنتيجة، والمدة، والفئات.</p>${perSel()}${body}${admErrBlock()}`;}
// v82: أخطاء عند اللاعبين (آخر 30 يوم)، مجمّعة حسب نص الخطأ
function admErrBlock(){const key='cerr';const q=ADMQ[key];if(!q||Date.now()-q.at>30000)admQuery(key,'/rest/v1/client_errors?select=*&order=created_at.desc&limit=500');
 const d=q?q.data:null;let inner='<p class="aempty">نحمّل…</p>';
 if(d&&d.err)inner='<p class="aempty">ما قدرنا نجيب الأخطاء.</p>';
 else if(d){if(!d.length)inner='<p class="aempty">ما فيه أي أخطاء عند اللاعبين. ممتاز.</p>';else{const g={};d.forEach(x=>{const k=x.msg+'|'+(x.line||0);if(!g[k])g[k]={x,n:0,pages:new Set(),last:x.created_at};g[k].n++;if(x.page)g[k].pages.add(x.page);});
  const rows=Object.values(g).sort((a,b)=>b.n-a.n).slice(0,25);
  inner=`<p class="anote">آخر 30 يوم: ${d.length} مرة، ${rows.length} نوع. أرسل لي النص لو تكرر خطأ.</p><div class="atable" role="table">${rows.map(r=>`<div class="atr" role="row"><span class="ltr" style="overflow-wrap:anywhere">${esc(r.x.msg)}${r.x.line?' <small>(سطر '+(+r.x.line)+')</small>':''}</span><span><b class="ltr">${r.n}</b> مرة</span><span>${esc([...r.pages].slice(0,3).join('، '))}</span><span>${esc(admTime(Date.parse(r.last)))}</span></div>`).join('')}</div>`;}}
 return `<h2 class="ah2">أخطاء عند اللاعبين</h2>${inner}`;}
function admDocList(kind){const D=kind==='sp'?SPD:NTD;return Object.keys(D).map(id=>Object.assign({id},D[id])).sort((a,b)=>(+b.at||0)-(+a.at||0));}
function admEvCounts(kinds){const key='ae';const d=ADMQ[key]?ADMQ[key].data:null;if(WEB&&(!ADMQ[key]||Date.now()-ADMQ[key].at>30000))admQuery(key,'/rest/v1/ad_events?select=kind,ref&order=created_at.desc&limit=20000');const c={};(Array.isArray(d)?d:[]).forEach(x=>{if(kinds.includes(x.kind)){c[x.ref]=c[x.ref]||{};c[x.ref][x.kind]=(c[x.ref][x.kind]||0)+1;}});return c;}
function admSponsors(){const L=admDocList('sp'),c=admEvCounts(['ad_view','ad_click']);const PL={start:'قبل بداية اللعبة',end:'شاشة النتائج',launch:'الشاشة الأولى'};
 return `<div class="atop"><h1 class="atitle">الرعايات والإعلانات</h1><button type="button" class="btn go" data-act="adm" data-do="spnew">رعاية جديدة</button></div><p class="asub">شعار الراعي ونصه يطلعون للاعبين في المكان اللي تختاره، وتنحسب مرات الظهور والضغط في النسخة المستقلة.</p>
 ${L.length?`<div class="alist">${L.map(s=>`<button type="button" class="aitem" data-act="adm" data-do="spopen" data-id="${esc(s.id)}"><span class="am"><b>${esc(s.name||'')}</b><small>${esc(PL[s.place]||'')}${s.until?'، لين '+esc(s.until):''}${s.value?'، القيمة '+esc(s.value):''}</small></span><small class="ltr">${(c[s.id]&&c[s.id].ad_view)||0} ظهور، ${(c[s.id]&&c[s.id].ad_click)||0} ضغطة</small>${live(s)?'<em class="chip new">شغّالة</em>':'<em class="chip off">موقفة</em>'}</button>`).join('')}</div>`:'<p class="aempty">ما فيه رعايات للحين.</p>'}`;}
function admNotes(){const L=admDocList('nt'),c=admEvCounts(['note_view','note_click']);
 return `<div class="atop"><h1 class="atitle">الإشعارات</h1><button type="button" class="btn go" data-act="adm" data-do="ntnew">إشعار جديد</button></div><p class="asub">رسالة تطلع للاعبين في الشاشة الأولى لما يفتحون اللعبة، مثل «نزلت حزمة رمضان». كل لاعب يقدر يسكّرها، وتنحسب مرات الظهور والضغط.</p>
 ${L.length?`<div class="alist">${L.map(n=>`<button type="button" class="aitem" data-act="adm" data-do="ntopen" data-id="${esc(n.id)}"><span class="am"><b>${esc(n.title||'')}</b><small>${esc(n.body||'')}</small></span><small class="ltr">${(c[n.id]&&c[n.id].note_view)||0} شافوه، ${(c[n.id]&&c[n.id].note_click)||0} ضغطوا</small>${live(n)?'<em class="chip new">شغّال</em>':'<em class="chip off">موقف</em>'}</button>`).join('')}</div>`:'<p class="aempty">ما فيه إشعارات للحين.</p>'}`;}
function admDocEditor(){const E=ADM.ed,sp=E.kind==='sp',D=sp?SPD:NTD,x=E.id?Object.assign({},D[E.id]||{}):{on:true,place:'start',game:'all'};
 const dates=`<div class="anums"><label>من تاريخ<input name="from" type="date" class="ain ltr" value="${esc(x.from||'')}"></label><label>لين تاريخ<input name="until" type="date" class="ain ltr" value="${esc(x.until||'')}"></label></div><label class="achk"><input type="checkbox" name="on"${x.on!==false?' checked':''}> شغّال</label>`;
 return `<h2>${sp?(E.id?'تعديل الرعاية':'رعاية جديدة'):(E.id?'تعديل الإشعار':'إشعار جديد')}</h2><form id="${sp?'admspf':'admntf'}" class="aform" autocomplete="off">${sp?`
 <label>اسم الشركة<input name="name" class="ain" maxlength="40" required value="${esc(x.name||'')}"></label><label>نص قصير (اختياري)<input name="text" class="ain" maxlength="80" value="${esc(x.text||'')}"></label>
 <label>رابط الشعار (صورة تبدأ بـ https)<input name="logo" class="ain ltr" maxlength="300" value="${esc(x.logo||'')}" placeholder="https://"></label><label>رابط الموقع (اختياري)<input name="link" class="ain ltr" maxlength="300" value="${esc(x.link||'')}" placeholder="https://"></label>
 <div class="anums"><label>مكان الظهور<select name="place" class="asel">${[['start','قبل بداية اللعبة'],['end','شاشة النتائج'],['launch','الشاشة الأولى']].map(([v,n])=>`<option value="${v}"${x.place===v?' selected':''}>${n}</option>`).join('')}</select></label><label>اللعبة<select name="game" class="asel">${[['all','الكل'],['taza','طازة'],['feud','وش قالوا الناس']].map(([v,n])=>`<option value="${v}"${(x.game||'all')===v?' selected':''}>${n}</option>`).join('')}</select></label><label>قيمة الرعاية (للسجل)<input name="value" class="ain" maxlength="20" value="${esc(x.value||'')}"></label></div>`
 :`<label>العنوان<input name="title" class="ain" maxlength="60" required value="${esc(x.title||'')}"></label><label>النص<input name="body" class="ain" maxlength="160" value="${esc(x.body||'')}"></label><label>رابط (اختياري، يبدأ بـ https)<input name="link" class="ain ltr" maxlength="300" value="${esc(x.link||'')}"></label>`}
 ${dates}<div class="aacts"><button type="submit" class="btn go">احفظ</button>${E.id?'<button type="button" class="btn ghost danger" data-act="adm" data-do="docdel">احذف</button>':''}<button type="button" class="btn ghost" data-act="adm" data-do="close">إلغاء</button></div></form>`;}
function admDocSubmit(f){const E=ADM.ed,sp=E.kind==='sp',g=n=>f.elements[n]?String(f.elements[n].value).trim():'';const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';
 const urls=sp?[g('logo'),g('link')]:[g('link')];if(urls.some(u=>u&&!httpsOk(u))){admToast('الروابط لازم تبدأ بـ https://',1);return;}
 const doc=sp?{name:cmsTxt(g('name'),40),text:cmsTxt(g('text'),80),logo:g('logo'),link:g('link'),place:['start','end','launch'].includes(g('place'))?g('place'):'start',game:['all','taza','feud'].includes(g('game'))?g('game'):'all',value:cmsTxt(g('value'),20)}:{title:cmsTxt(g('title'),60),body:cmsTxt(g('body'),160),link:g('link')};
 if(!(doc.name||doc.title)){admToast('اكتب الاسم أو العنوان',1);return;}Object.assign(doc,{from:dt(g('from')),until:dt(g('until')),on:!!(f.elements.on&&f.elements.on.checked),at:Date.now()});
 const id=E.id||((sp?'s':'n')+Date.now().toString(36));docSave((sp?'sp_':'nt_')+id,doc,sp?SPD:NTD,id,{a:sp?'sp':'nt',n:doc.name||doc.title});}
function docSave(path,doc,M,id,log){if(!DBX)return;ADM.busy=true;cmsQ=cmsQ.then(async()=>{if(doc)await DBX.collection('cms').doc(path).set(doc);else await DBX.collection('cms').doc(path).delete();if(doc)M[id]=doc;else delete M[id];try{await cmsLog(log);}catch(e){}ADM.busy=false;ADM.ed=null;renderAdmin();admToast(doc?'انحفظ':'انحذف');}).catch(e=>{ADM.busy=false;admToast(e&&e.code==='invalid_argument'?'ما عندك صلاحية':'ما انحفظ',1);});}
function admCodes(){if(!WEB)return webOnly('أكواد فتح الفئات');const d=ADMQ.codes?ADMQ.codes.data:null;if(!ADMQ.codes||Date.now()-ADMQ.codes.at>20000)admQuery('codes','/rest/v1/codes?select=*&order=created_at.desc');
 const locked=CATS.filter(c=>{const m=CMSD[c.id]&&CMSD[c.id].cat;return m&&m.lock;});
 return `<div class="atop"><h1 class="atitle">أكواد الفئات والباقات</h1></div><p class="asub">قفّل فئات (من صفحة الفئات: «مدفوعة، تنفتح بكود»)، وبعدها سوّ أكواد تفتحها. اللاعب يكتب الكود في الشاشة الأولى، والسيرفر يتأكد منه ويعدّ كم مرة انستخدم. ${locked.length?`الفئات المقفلة الحين: ${locked.map(c=>c.n).join('، ')}.`:'ما فيه فئات مقفلة للحين.'}</p>
 <form id="admcodef" class="aform" autocomplete="off"><fieldset class="aicons acats"><legend>الفئات اللي يفتحها الكود</legend>${(locked.length?locked:CATS.filter(c=>c.id!=='fdg'&&!fdCat(c.id))).slice(0,80).map(c=>`<label class="achk"><input type="checkbox" name="cat" value="${esc(c.id)}"${locked.includes(c)?' checked':''}> ${c.n}</label>`).join('')}</fieldset>
 <div class="anums"><label>كم لعبة يضيف للرصيد<input name="games" type="number" min="0" max="1000" value="0" class="ain ltr"></label><label>يفتح سهرة أو مدة<select name="pass" class="asel"><option value="0">لا، فئات بس</option><option value="24">باقة السهرة (24 ساعة)</option><option value="168">أسبوع</option><option value="720">شهر (30 يوم)</option></select></label><label>كم كود<input name="n" type="number" min="1" max="200" value="1" class="ain ltr"></label><label>حد الاستخدام لكل كود (فاضي = بدون حد)<input name="max" type="number" min="1" class="ain ltr"></label><label>ينتهي في (اختياري)<input name="until" type="date" class="ain ltr"></label><label>ملاحظة (مثلاً اسم الزبون)<input name="note" class="ain" maxlength="120"></label></div>
 <div class="aacts"><button type="submit" class="btn go">سوّ الأكواد</button></div></form>
 ${!d?loading:d.err?qerr:`<div class="aacts">${csvLink('taza-codes.csv',[['الكود','الفئات','الاستخدام','الحد','ينتهي','شغّال','ملاحظة']].concat(d.map(x=>[x.code,(x.cats||[]).join(' '),x.uses,x.max_uses||'',x.until||'',x.active?'نعم':'لا',x.note||''])))}</div><div class="alist">${d.map(x=>`<div class="aitem arow3"><em class="chip ltr evcode">${esc(x.code)}</em><span class="am"><b>${x.games?x.games+(x.games==1?' لعبة':' ألعاب')+(x.pass_hours||(x.cats||[]).length?' + ':''):''}${x.pass_hours?'باقة '+(x.pass_hours===24?'السهرة':x.pass_hours===168?'أسبوع':x.pass_hours===720?'شهر':x.pass_hours+' ساعة')+((x.cats||[]).length?' + ':''):''}${(x.cats||[]).map(c=>byId[c]?byId[c].n:esc(c)).join('، ')}</b><small>انستخدم ${x.uses}${x.max_uses?' من '+x.max_uses:''}${x.until?'، ينتهي '+esc(x.until):''}${x.note?'، '+esc(x.note):''}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="codetog" data-c="${esc(x.code)}" data-v="${x.active?0:1}">${x.active?'أوقفه':'فعّله'}</button><button type="button" class="btn ghost sm danger" data-act="adm" data-do="codedel" data-c="${esc(x.code)}">احذفه</button></div>`).join('')||'<p class="aempty">ما فيه أكواد للحين.</p>'}</div>`}`;}
// v69: اسم مفهوم لبلاغات حروف وتوب 10 (cat = hrf:<حرف> أو top:<id>)
function repCatName(c){c=String(c||'');if(byId[c])return esc(byId[c].n);if(c.startsWith('hrf:'))return 'حروف، حرف «'+esc(c.slice(4))+'»';
 if(c.startsWith('top:')){let t='';try{const l=TOPL.find(x=>x.id===c.slice(4));if(l)t=l.t;}catch(e){}return 'توب 10'+(t?': '+esc(t):'');}return esc(c);}
// v69: مركز التحكم: أسئلة «حروف» (cms/c__hrf) وقوائم «توب 10» (cms/c__top)
function hfLetterOk(L,a){const n=String(a||'').trim().replace(/^ال/,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');const l=L.replace(/[أإآ]/g,'ا');return n.startsWith(l)||(l==='ا'&&/^[اأإآء]/.test(String(a).trim().replace(/^ال/,'')));}
function admHrf(){const L=ADM.hL||'ا',d=CMSD['_hrf']||{},hid=d.hid||{},ed=d.ed||{},hq=ADM.hq?nrmQ(ADM.hq).trim():'',list=HQ[L]||[],base=(HQ0&&HQ0[L]?HQ0[L].length:list.length);
 const E=ADM.hed,cur=E!=null&&E!=='new'?list[+String(E).split('|')[1]]:null;
 const form=E!=null?`<form id="admhf" class="aform ablock" autocomplete="off"><h2>${E==='new'?'سؤال جديد لحرف «'+L+'»':'تعديل سؤال'}</h2>
 <label class="fld">السؤال<input name="q" class="ain" maxlength="200" required value="${cur?esc(cur[0]):''}"></label>
 <label class="fld">الجواب (لازم يبدأ بحرف «${L}» بعد شيل «ال»)<input name="a" class="ain" maxlength="60" required value="${cur?esc(cur[1]):''}"></label>
 <input type="hidden" name="k" value="${esc(String(E))}"><p class="anote" id="hferr" role="alert"></p>
 <div class="aacts"><button type="submit" class="btn go">احفظ</button><button type="button" class="btn ghost" data-act="adm" data-do="hx">إلغاء</button></div></form>`:'';
 return `<div class="atop"><h1 class="atitle">أسئلة حروف</h1><button type="button" class="btn go" data-act="adm" data-do="hnew">${icon('plus')}سؤال جديد</button></div>
 <p class="asub">${HLET.length} حرف، ${HLET.reduce((n,x)=>n+(HQ[x]||[]).length,0)} سؤال. الجواب لازم يبدأ بحرف الخلية. الأسئلة ما تنحذف عشان ما تتلخبط الألعاب المحفوظة: تقدر تخفيها.</p>
 <input id="admhq" class="ain" type="search" placeholder="دوّر في كل أسئلة حروف…" value="${esc(ADM.hq||'')}" aria-label="بحث في أسئلة حروف">
 ${hq?`<div class="alist">${HLET.flatMap(x=>(HQ[x]||[]).map((q,i)=>({x,q,i}))).filter(o=>nrmQ(o.q[0]+' '+o.q[1]).includes(hq)).slice(0,100).map(o=>`<div class="aitem${hid[o.x+'|'+o.i]?' off':''}"><span class="ap">${o.x}</span><span class="am"><b>${esc(o.q[0])}</b><small>${esc(o.q[1])}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="hL" data-l="${o.x}">افتح الحرف</button></div>`).join('')||'<p class="aempty">ما لقينا شي.</p>'}</div>`:''}
 <div class="hletters" role="group" aria-label="اختاروا الحرف">${HLET.map(x=>`<button type="button" class="hlb${x===L?' on':''}" data-act="adm" data-do="hL" data-l="${x}" aria-pressed="${x===L}">${x}<small>${(HQ[x]||[]).length}</small></button>`).join('')}</div>
 ${form}
 <div class="alist">${list.map((q,i)=>{const k=L+'|'+i,h=!!hid[k];return `<div class="aitem${h?' off':''}"><span class="ap">${i+1}</span><span class="am"><b>${esc(q[0])}</b><small>${esc(q[1])}${ed[k]?' · معدّل':''}${i>=base?' · مضاف':''}${h?' · مخفي':''}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="hedit" data-k="${k}">عدّل</button><button type="button" class="btn ghost sm" data-act="adm" data-do="${h?'hshow':'hhide'}" data-k="${k}">${h?'أظهر':'أخفِ'}</button></div>`;}).join('')}</div>`;}
function admHrfSubmit(f){const L=ADM.hL||'ا',q=cmsTxt(f.elements.q.value,200).trim(),a=cmsTxt(f.elements.a.value,60).trim(),k=f.elements.k.value,er=document.getElementById('hferr');
 if(!q||!a){if(er)er.textContent='اكتبوا السؤال والجواب.';return;}
 if(!hfLetterOk(L,a)){if(er)er.textContent='الجواب لازم يبدأ بحرف «'+L+'».';return;}
 if(nrmQ(q).includes(nrmQ(a))){if(er)er.textContent='الجواب مكتوب داخل السؤال.';return;}
 cmsSave('_hrf',cur=>{if(k==='new'){cur.add=Array.isArray(cur.add)?cur.add:[];cur.add.push({L,q,a,at:Date.now()});}else{cur.ed=cur.ed||{};cur.ed[k]=[q,a];}return cur;},{a:k==='new'?'add':'edit',c:'_hrf',x:k==='new'?L:k}).then(ok=>{if(ok){ADM.hed=null;renderAdmin();}});}
function admTop(){const g=ADM.tg||'all',d=CMSD['_top']||{},hid=d.hid||{},E=ADM.ted,cur=E&&E!=='new'?TOPL.find(l=>l.id===E):null;
 const tq=ADM.tq?nrmQ(ADM.tq).trim():'',L=TOPL.filter(l=>(g==='all'||l.g===g)&&(!tq||nrmQ(l.t+' '+l.a.map(y=>y[0]+' '+y[1]).join(' ')).includes(tq)));
 const form=E?`<form id="admtf" class="aform ablock" autocomplete="off"><h2>${E==='new'?'قائمة جديدة':'تعديل قائمة'}</h2>
 <label class="fld">عنوان القائمة<input name="tt" class="ain" maxlength="90" required value="${cur?esc(cur.t):''}" placeholder="مثلًا: أكبر 10 دول مساحة"></label>
 <label class="fld">الموضوع<select name="tgr" class="asel">${TOPG.filter(x=>x[0]!=='all').map(([k,n])=>`<option value="${k}"${(cur?cur.g:g)===k?' selected':''}>${n}</option>`).join('')}</select></label>
 <label class="ack"><input type="checkbox" name="trk"${!cur||cur.r?' checked':''}> مرتّبة (الأول أكثر نقاط)</label>
 <label class="fld">الأجوبة: كل جواب في سطر، من 5 لين 13. تقدرون تكتبون أسماء ثانية بعد «|» مفصولة بـ«/»<textarea name="tans" class="ain" rows="10" required placeholder="روسيا | روسيا الاتحادية&#10;كندا">${cur?cur.a.map(x=>esc(x[0])+(x[1]?' | '+esc(x[1]):'')).join('\n'):''}</textarea></label>
 <input type="hidden" name="lid" value="${esc(E)}"><p class="anote" id="tferr" role="alert"></p>
 <div class="aacts"><button type="submit" class="btn go">احفظ</button><button type="button" class="btn ghost" data-act="adm" data-do="tx">إلغاء</button></div></form>`:'';
 return `<div class="atop"><h1 class="atitle">قوائم توب 10</h1><button type="button" class="btn go" data-act="adm" data-do="tnew">${icon('plus')}قائمة جديدة</button></div>
 <p class="asub">${TOPL.filter(l=>!l.x).length} قائمة ظاهرة. خلّوا القوائم معلومات ثابتة ما تتغيّر (مو «آخر فايز»).</p>
 <input id="admtq" class="ain" type="search" placeholder="دوّر في العناوين والأجوبة…" value="${esc(ADM.tq||'')}" aria-label="بحث في قوائم توب 10">
 <div class="hletters" role="group" aria-label="الموضوع">${TOPG.map(([k,n])=>`<button type="button" class="hlb wide${k===g?' on':''}" data-act="adm" data-do="tg" data-g="${k}" aria-pressed="${k===g}">${n}</button>`).join('')}</div>
 ${form}
 <div class="alist">${L.map(l=>{const h=!!hid[l.id];return `<div class="aitem${h?' off':''}"><span class="ap">${l.a.length}</span><span class="am"><b>${esc(l.t)}</b><small>${esc((TOPG.find(x=>x[0]===l.g)||['',''])[1])}${l.r?' · مرتّبة':''}${/^u/.test(l.id)?' · مضافة':''}${h?' · مخفية':''}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="tedit" data-id="${esc(l.id)}">عدّل</button><button type="button" class="btn ghost sm" data-act="adm" data-do="${h?'tshow':'thide'}" data-id="${esc(l.id)}">${h?'أظهر':'أخفِ'}</button></div>`;}).join('')}</div>`;}
function admTopSubmit(f){const id=f.elements.lid.value,t=cmsTxt(f.elements.tt.value,90).trim(),g=f.elements.tgr.value,r=f.elements.trk.checked,er=document.getElementById('tferr');
 const a=String(f.elements.tans.value||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>{const [m,alt]=x.split('|');return [cmsTxt(m,40).trim(),cmsTxt(alt||'',120).trim()];}).filter(x=>x[0]);
 if(!t){if(er)er.textContent='اكتبوا عنوان القائمة.';return;}
 if(a.length<5||a.length>13){if(er)er.textContent='لازم من 5 لين 13 جواب (كتبتوا '+a.length+').';return;}
 const seen=new Set();for(const x of a){const n=nrmQ(x[0]);if(seen.has(n)){if(er)er.textContent='الجواب «'+x[0]+'» مكرر.';return;}seen.add(n);}
 const L={id:id==='new'?'u'+Date.now().toString(36):id,g:TOPG.some(x=>x[0]===g&&g!=='all')?g:'gen',r,t,a};
 cmsSave('_top',cur=>{if(id==='new'){cur.add=Array.isArray(cur.add)?cur.add:[];cur.add.push(L);}else if(/^u/.test(id)&&Array.isArray(cur.add)&&cur.add.some(x=>x.id===id)){cur.add=cur.add.map(x=>x.id===id?L:x);}else{cur.ed=cur.ed||{};cur.ed[id]=L;}return cur;},{a:id==='new'?'add':'edit',c:'_top',x:L.id}).then(ok=>{if(ok){ADM.ted=null;renderAdmin();}});}
// v70: تحدي اليوم: أسئلة اليوم وبكرة، وتبديل أي سؤال (DAILY_NO في الإعدادات)
function admDaily(){const t0=dToday(),t1=new Date(Date.parse(t0+'T12:00:00Z')+864e5).toISOString().slice(0,10);
 const day=(d,lbl)=>{let set=[];try{set=dailySet(d);}catch(e){}return `<div class="ablock"><h2>${lbl} <small class="ltr">${d}</small></h2>${set.length?`<div class="alist">${set.map((x,i)=>`<div class="aitem"><span class="ap">${i+1}</span><span class="am"><b>${esc(x.q)}</b><small>الجواب: ${esc(x.a)} · ${byId[x.c]?byId[x.c].n:esc(x.c)} · ${x.p}</small><small class="dopts">${x.opts.map(o=>esc(o)).join(' · ')}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="dswap" data-k="${esc(x.k)}">بدّل السؤال</button></div>`).join('')}</div>`:'<p class="aempty">ما قدرنا نجهّز الأسئلة.</p>'}</div>`;};
 return `<div class="atop"><h1 class="atitle">تحدي اليوم</h1>${DAILY_NO.size?`<button type="button" class="btn ghost" data-act="adm" data-do="dreset">رجّع الأسئلة المستبدلة (${DAILY_NO.size})</button>`:''}</div>
 <p class="asub">${DAILY_OFF?'<b>التحدي موقّف الحين.</b> تشغّله من «إعدادات اللعب». ':''}نفس الـ7 أسئلة تطلع للكل في اليوم. «بدّل السؤال» يشيله ويطلع غيره، وتبديل سؤال اليوم يغيّر الأسئلة للي ما بدأوا للحين بس.</p>
 ${day(t0,'أسئلة اليوم')}${day(t1,'أسئلة بكرة')}`;}
// v70: صفحة الطلبات: طلبات الموقع (شراء وهدايا) من الواتساب
const OSTAT={new:'جديد',paid:'انلدفع',sent:'انرسل الكود',cancel:'ملغي'};
function admOrders(){if(!WEB)return webOnly('الطلبات');const st=ADM.ost||'new',key='ord'+st;const d=ADMQ[key]?ADMQ[key].data:null;if(!ADMQ[key]||Date.now()-ADMQ[key].at>20000)admQuery(key,'/rest/v1/orders?select=*&order=created_at.desc&limit=500'+(st==='all'?'':'&status=eq.'+st));
 const tot=Array.isArray(d)?d.filter(o=>o.status!=='cancel').reduce((n,o)=>n+(+o.price||0),0):0;
 return `<div class="atop"><h1 class="atitle">الطلبات</h1><select id="admost" class="asel" aria-label="الحالة">${['new','paid','sent','cancel','all'].map(k=>`<option value="${k}"${st===k?' selected':''}>${k==='all'?'الكل':OSTAT[k]}</option>`).join('')}</select></div>
 <p class="asub">كل طلب شراء أو هدية من الموقع ينحفظ هني مع رقمه (نفس الرقم اللي يوصلك في الواتساب). بعد ما يدفع: «سوّ الكود» يطلع كود ألعاب، انسخه وأرسله له.</p>
 ${!d?'<p class="aempty">نحمّل…</p>':d.err?'<p class="aempty">ما قدرنا نحمّل الطلبات. تأكد إن تحديث قاعدة البيانات انطبق.</p>':`<p class="asub">${d.length} طلب · المجموع ${money(tot)}</p><div class="alist">${d.map(o=>{const b=BUNDLES.find(x=>x.k===o.item);return `<div class="aitem"><span class="ap ltr">${esc(o.ref)}</span><span class="am"><b>${o.kind==='gift'?'🎁 هدية: ':''}${b?bName(b):esc(o.item)} · ${money(+o.price||0)}</b><small>${esc(OSTAT[o.status]||o.status)} · ${esc(admTime(Date.parse(o.created_at)))}${o.note?' · '+esc(o.note):''}</small>${o.code?`<small>الكود: <b class="ltr">${esc(o.code)}</b></small>`:''}</span>
 ${o.status==='new'?`<button type="button" class="btn ghost sm" data-act="adm" data-do="opaid" data-id="${o.id}">انلدفع</button>`:''}
 ${!o.code&&o.status!=='cancel'?`<button type="button" class="btn go sm" data-act="adm" data-do="ocode" data-id="${o.id}">سوّ الكود</button>`:''}
 ${o.code?`<button type="button" class="btn ghost sm" data-act="adm" data-do="ocopy" data-c="${esc(o.code)}" data-r="${esc(o.ref)}">انسخ رسالة الكود</button>`:''}
 ${o.status==='new'?`<button type="button" class="btn ghost sm" data-act="adm" data-do="ocancel" data-id="${o.id}">ألغِ</button>`:''}</div>`;}).join('')||'<p class="aempty">ما فيه طلبات هني.</p>'}</div>`}`;}
async function admOrderSet(id,patch){try{await sbFetch('/rest/v1/orders?id=eq.'+(+id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(Object.assign({updated_at:new Date().toISOString()},patch))});Object.keys(ADMQ).filter(k=>/^ord/.test(k)).forEach(k=>delete ADMQ[k]);renderAdmin();return true;}catch(e){admToast('ما انحفظ. تأكد من صلاحياتك.',1);return false;}}
async function admOrderCode(id){const all=Object.keys(ADMQ).filter(k=>/^ord/.test(k)).flatMap(k=>Array.isArray(ADMQ[k].data)?ADMQ[k].data:[]),o=all.find(x=>String(x.id)===String(id));if(!o)return;const b=BUNDLES.find(x=>x.k===o.item);if(!b){admToast('نوع الطلب مب معروف',1);return;}
 const code=evCode()+evCode().slice(0,3),row={code,cats:[],pass_hours:b.k==='night'?24:0,games:b.k==='night'?0:b.n,max_uses:1,until:null,note:'طلب '+o.ref};
 try{await sbFetch('/rest/v1/codes',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify([row])});}catch(e){admToast('ما انسوى الكود',1);return;}
 cmsLog({a:'code',n:'كود للطلب '+o.ref}).catch(()=>{});await admOrderSet(id,{code,status:'sent'});admOrderCopy(code,o.ref);}
function admOrderCopy(code,ref){const t=`هلا! شكراً لطلبكم من QAtch (رقم الطلب ${ref}). كودكم: ${code}\nافتحوا الباقات في اللعبة واكتبوا الكود في خانة الكود.`;try{navigator.clipboard.writeText(t);admToast('انسخت رسالة الكود. الصقها له في الواتساب.');}catch(e){admToast(code);}}
function admSupport(){if(!WEB)return webOnly('البلاغات');const st=ADM.rst||'open',key='rp'+st;const d=ADMQ[key]?ADMQ[key].data:null;if(!ADMQ[key]||Date.now()-ADMQ[key].at>20000)admQuery(key,'/rest/v1/reports?select=*&order=created_at.desc&limit=500&status=eq.'+st);
 const R={wrong:'الجواب غلط',typo:'خطأ إملائي',old:'معلومة قديمة',other:'شي ثاني'};
 return `<h1 class="atitle">البلاغات والملاحظات</h1><p class="asub">اللاعبين يبلّغون عن أي سؤال بعد ما ينكشف جوابه. افتح السؤال وصلّحه، وبعدها علّم البلاغ إنه انحل.</p><div class="afilters"><select id="admrst" class="asel" aria-label="الحالة"><option value="open"${st==='open'?' selected':''}>مفتوحة</option><option value="done"${st==='done'?' selected':''}>انحلّت</option></select></div>
 ${!d?loading:d.err?qerr:`<div class="alist">${d.map(r=>{const it=admItems().find(x=>x.c===r.cat&&unesc(x.row[1])===r.qtext);return `<div class="aitem arow3 warn"><span class="am"><b>${esc(R[r.reason]||'')}: ${esc(r.qtext||'')}</b><small>الجواب: ${esc(r.answer||'')}${r.note?'، الملاحظة: '+esc(r.note):''}</small><small class="ac">${repCatName(r.cat)}، ${esc(admTime(Date.parse(r.created_at)))}</small></span>${it?`<button type="button" class="btn ghost sm" data-act="adm" data-do="openq" data-c="${esc(it.c)}" data-k="${esc(it.k)}">افتح السؤال</button>`:''}${r.status==='open'?`<button type="button" class="btn ghost sm" data-act="adm" data-do="repdone" data-id="${r.id}">انحل</button>`:''}</div>`;}).join('')||'<p class="aempty">ما فيه بلاغات.</p>'}</div>`}`;}
function admJudge(){if(!WEB)return webOnly('سجل التحكيم');const v=ADM.jv||'no',key='jl'+v;const d=ADMQ[key]?ADMQ[key].data:null;if(!ADMQ[key]||Date.now()-ADMQ[key].at>20000)admQuery(key,'/rest/v1/judge_logs?select=*&order=created_at.desc&limit=300'+(v==='all'?'':'&verdict=eq.'+v));
 return `<h1 class="atitle">سجل التحكيم</h1><p class="asub">كل جواب حكمت عليه اللعبة في النسخة المستقلة. لو رفضت جواب صحيح، اضغط «اقبله»، وينضاف للأجوبة المقبولة للسؤال، وتقبله اللعبة بعدين.</p>
 <div class="afilters"><select id="admjv" class="asel" aria-label="القرار"><option value="no"${v==='no'?' selected':''}>المرفوضة</option><option value="yes"${v==='yes'?' selected':''}>المقبولة</option><option value="all"${v==='all'?' selected':''}>الكل</option></select></div>
 ${!d?loading:d.err?qerr:`<div class="alist">${d.map(r=>`<div class="aitem arow3"><span class="am"><b>«${esc(r.given||'')}» ${r.verdict==='yes'?'انقبل':'انرفض'}</b><small>${esc(r.qtext||'')}</small><small class="ac">الجواب: ${esc(r.expected||'')}، ${r.game==='feud'?'وش قالوا الناس':'طازة'}، ${esc(admTime(Date.parse(r.created_at)))}</small></span>${r.verdict!=='yes'?`<button type="button" class="btn ghost sm" data-act="adm" data-do="jaccept" data-id="${r.id}">اقبله</button>`:''}</div>`).join('')||'<p class="aempty">ما فيه شي هني.</p>'}</div>`}`;}
async function admRpc(fn,body,okMsg,refresh){try{const r=await sbFetch('/rest/v1/rpc/'+fn,{method:'POST',body:JSON.stringify(body)});const M={no_user:'ما لقيت حساب بهذا الإيميل. خلّه يسوي حساب من صفحة الدخول أول.',self:'ما تقدر تغيّر دورك أو توقف نفسك.',bad_role:'الدور غلط.'};if(typeof r==='string'&&r!=='ok'){admToast(M[r]||r,1);return false;}admToast(okMsg);if(refresh)admQuery(refresh,refresh==='adm'?'/rest/v1/rpc/admin_list':'',true);return true;}catch(e){admToast('ما زبط: '+(e&&e.message||''),1);return false;}}

// v32: رفع الصور (Supabase Storage)، صورة للسؤال والفئة، شعار الفعالية وألوانها، وطباعة التقارير PDF
const vidOk=u=>httpsOk(u)&&/\.(mp4|webm|m4v)(\?|$)/i.test(u);
const imgOk=u=>httpsOk(u)&&/\.(png|jpe?g|webp|gif)(\?|$)/i.test(u)||(httpsOk(u)&&String(u).startsWith(SUPA_URL+'/storage/'));
const colOk=c=>/^#[0-9a-fA-F]{6}$/.test(String(c||''));
async function sbUpload(file){if(!WEB)throw {message:'الرفع يشتغل في النسخة المستقلة بس'};if(!file)throw {message:'ما فيه ملف'};
 if(file.size>5*1024*1024)throw {message:'الحد 5 ميجا'};if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type))throw {message:'لازم صورة PNG أو JPG أو WEBP أو GIF'};
 await sbRefresh();const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'}[file.type],path='img/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)+'.'+ext;
 const r=await fetch(SUPA_URL+'/storage/v1/object/media/'+path,{method:'POST',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+(SBS&&SBS.access_token||''),'Content-Type':file.type,'x-upsert':'false'},body:file}).catch(()=>null);
 if(!r||!r.ok)throw {message:r&&r.status===403?'ما عندك صلاحية ترفع':'ما انرفعت الصورة'};return SUPA_URL+'/storage/v1/object/public/media/'+path;}
async function admUpload(inp){const tgt=document.querySelector(`[name="${inp.dataset.up}"]`),f=inp.files&&inp.files[0];inp.value='';if(!tgt||!f)return;admToast('نرفع الصورة…');
 try{const u=await sbUpload(f);tgt.value=u;const pv=document.getElementById('upv_'+inp.dataset.up);if(pv)pv.innerHTML=`<img src="${esc(u)}" alt="">`;admToast('انرفعت الصورة');}catch(e){admToast(e&&e.message||'ما انرفعت',1);}}
function imgField(name,label,val){return `<label>${label} (رابط https أو ارفع)<input name="${name}" class="ain ltr" maxlength="400" value="${esc(val||'')}" placeholder="https://"></label>${WEB?`<label class="aup">ارفع صورة من جهازك<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-up="${name}"></label>`:''}<span class="aupv" id="upv_${name}">${val&&imgOk(val)?`<img src="${esc(val)}" alt="">`:''}</span>`;}
function printReport(){document.body.classList.add('printing');setTimeout(()=>{try{window.print();}catch(e){}setTimeout(()=>document.body.classList.remove('printing'),500);},50);}

// v33: حسابات اللاعبين، صفحة المستخدمين، ومعاينة اللعبة كاملة من مركز التحكم
const ACC={open:0,msg:'',bad:0,games:null,prof:null,busy:0,del:0};
// v73: الأسئلة اللي انلعبت تتبع حساب اللاعب: نسحبها لما يدخل، ندمجها مع الجهاز، ونرفعها بعد كل لعبة
const SEENS={t:0,busy:false};
function seenLocal(){const g=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v;}catch(e){return d;}};
 const q=g(QSK,{}),h=g('qatch-hrf-seen',{}),t=g('qatch-top-seen',[]);return {qs:q&&typeof q==='object'&&!Array.isArray(q)?q:{},hrf:h&&typeof h==='object'&&!Array.isArray(h)?h:{},top:Array.isArray(t)?t:[]};}
function seenMerge(a,b){a=a||{};b=b||{};const qs={},A=a.qs&&typeof a.qs==='object'?a.qs:{},B=b.qs&&typeof b.qs==='object'?b.qs:{};
 [A,B].forEach(o=>Object.keys(o).forEach(k=>{const v=+o[k]||0;if(/^[\w-]{1,24}$/.test(k)&&v>(qs[k]||0))qs[k]=v;}));
 const ks=Object.keys(qs);if(ks.length>4000)ks.sort((x,y)=>qs[x]-qs[y]).slice(0,ks.length-3500).forEach(x=>{delete qs[x];});
 const lst=(x,y,cap)=>{x=Array.isArray(x)?x:[];y=Array.isArray(y)?y:[];return x.filter(v=>!y.includes(v)).concat(y).slice(-cap);};
 const hrf={},HA=a.hrf&&typeof a.hrf==='object'?a.hrf:{},HB=b.hrf&&typeof b.hrf==='object'?b.hrf:{};
 Object.keys(HA).concat(Object.keys(HB)).forEach(L=>{if(L.length<=2&&!hrf[L])hrf[L]=lst(HA[L],HB[L],120).filter(v=>Number.isInteger(v)&&v>=0);});
 return {qs,hrf,top:lst(a.top,b.top,200).filter(v=>typeof v==='string'&&v.length<=40)};}
function seenWrite(m){try{localStorage.setItem(QSK,JSON.stringify(m.qs));localStorage.setItem('qatch-hrf-seen',JSON.stringify(m.hrf));localStorage.setItem('qatch-top-seen',JSON.stringify(m.top));}catch(e){}}
const seenOn=()=>WEB&&!!SBS&&!PREVIEW&&MODE()==='tv';
function seenSync(push){return (async()=>{if(!seenOn()||SEENS.busy)return;SEENS.busy=true;
 try{const r=await sbFetch('/rest/v1/player_seen?select=data');const srv=r&&r[0]&&r[0].data||{};const loc=seenLocal(),m=seenMerge(srv,loc);seenWrite(m);if(JSON.stringify(m.qs)!==JSON.stringify(loc.qs)&&S&&S.screen==='pick'&&!document.querySelector('input:focus'))render();
  const same=JSON.stringify(seenMerge(srv,{}))===JSON.stringify(m);
  if(push||!same)await sbFetch('/rest/v1/player_seen?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:sbUid(),data:m,updated_at:new Date().toISOString()})});}
 catch(e){}SEENS.busy=false;})();}
function seenSoon(){if(!seenOn())return;clearTimeout(SEENS.t);SEENS.t=setTimeout(()=>seenSync(true),4000);}
async function accLoad(){if(!WEB||!SBS)return;seenSync(false);try{const p=await sbFetch('/rest/v1/profiles?select=*');ACC.prof=p&&p[0]||null;SRVC=ACC.prof&&+ACC.prof.credits||0;if(ACC.prof&&ACC.prof.pass_until){const t=Date.parse(ACC.prof.pass_until)||0;if(t>(+passGet().srv||0))passSet({srv:t});}if(!ACC.prof){await sbFetch('/rest/v1/profiles',{method:'POST',headers:{Prefer:'return=minimal'},body:'{}'}).catch(()=>{});ACC.prof={banned:false};}
 else sbFetch('/rest/v1/profiles?user_id=eq.'+encodeURIComponent(ACC.prof.user_id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({last_seen:new Date().toISOString()})}).catch(()=>{});
 if(ACC.prof&&ACC.prof.banned){await sbLogout();ACC.msg='هذا الحساب موقوف. تواصل مع صاحب اللعبة.';ACC.bad=1;}
 ACC.games=await sbFetch('/rest/v1/game_sessions?select=game,team0,team1,score0,score1,winner,created_at,finished,duration_s&order=created_at.desc&limit=30')||[];}catch(e){}}
function accView(){if(!ACC.open||!WEB)return '';const g=ACC.games;
 return `<div class="ov sheet" role="dialog" aria-modal="true" aria-label="حسابي"><div class="card aed acsh"><h2>${ACC.newpw&&SBS?'كلمة مرور جديدة':SBS?'حسابي':'سجّل دخول'}</h2>${ACC.newpw&&SBS?newPwView():SBS?`
 <p class="anote">داخل بحساب <bdi dir="ltr"><b>${esc(SBS.email||'')}</b></bdi>. ألعابك تنحفظ في حسابك وتقدر تشوفها من أي جهاز.</p>
 <form id="accnamef" class="aform afinline"><input name="dn" class="ain" maxlength="30" value="${esc(ACC.prof&&ACC.prof.display_name||'')}" placeholder="اسمك في اللعبة" aria-label="اسمك"><button type="submit" class="btn ghost sm">احفظ الاسم</button></form>
 <h3 class="ah2">ألعابي</h3>${!g?'<p class="aempty">نحمّل…</p>':g.length?`<div class="atable">${g.map(x=>`<div class="atr"><span>${esc(admTime(Date.parse(x.created_at)))}</span><span>${GLBLS[x.game]||'طازة'}</span><span>${esc(x.team0||'')} <b class="ltr">${x.score0||0}</b> - <b class="ltr">${x.score1||0}</b> ${esc(x.team1||'')}</span><span>${Math.round((+x.duration_s||0)/60)} د</span></div>`).join('')}</div>`:'<p class="aempty">ما لعبت وانت داخل للحين.</p>'}
 ${ACC.del?`<div class="adelbox" role="alert"><h3 class="ah2">تبي تحذف حسابك نهائياً؟</h3><p>بينحذف حسابك كله: طريقة الدخول (الإيميل أو رقم الجوال)، واسمك، ورصيدك، وكل ألعابك المحفوظة. ما نقدر نرجعها بعد الحذف.</p><div class="aacts"><button type="button" class="btn danger" data-act="accdelyes"${ACC.busy?' disabled':''}>إيه، احذف حسابي</button><button type="button" class="btn ghost" data-act="accdelno">لا، خلّه</button></div></div>`:''}
 <div class="aacts"><button type="button" class="btn ghost" data-act="accout">طلّع من الحساب</button><button type="button" class="btn go" data-act="accx">تم</button></div>
 <p class="adelrow"><button type="button" class="alink adel" data-act="accdel">احذف حسابي</button> · <a class="alink" href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a></p>`
 :`<p class="anote">الحساب اختياري. تقدرون تلعبون بدونه، بس مع الحساب تنحفظ ألعابكم.</p>${authOptions(1)}${gateMsg()}${provBtns().length?'<p class="gor">أو بالإيميل</p>':''}${emailForm('<button type="button" class="btn ghost" data-act="accx">إلغاء</button>')}`}
 ${ACC.msg?`<p class="${ACC.bad?'timeup':'anote'}" role="alert">${esc(ACC.msg)}</p>`:''}</div></div>`;}
// v89: نموذج الإيميل واحد في صفحة البداية وفي «حسابي»، ومعه «نسيت كلمة المرور؟»
function emailForm(cancel){return `<form id="accf" class="aform" autocomplete="on"><label>الإيميل<input name="email" type="email" class="ain ltr" required autocomplete="email" value="${esc(ACC.em||'')}"></label><label>كلمة المرور<input name="pw" type="password" class="ain ltr" minlength="6" autocomplete="current-password"></label>
 <div class="aacts acin"><button type="submit" class="btn go"${ACC.busy?' disabled':''}>دخول</button><button type="button" class="btn ghost" data-act="accup"${ACC.busy?' disabled':''}>سوّ حساب جديد</button>${cancel}</div>
 <p class="grow"><button type="button" class="alink" data-act="accforgot"${ACC.busy?' disabled':''}>نسيت كلمة المرور؟</button></p></form>`;}
function newPwView(){return `<form id="newpwf" class="aform" autocomplete="on"><p class="anote">اختار كلمة مرور جديدة لحسابك <bdi dir="ltr"><b>${esc(SBS&&SBS.email||'')}</b></bdi>.</p><label>كلمة المرور الجديدة<input name="pw" type="password" class="ain ltr" required minlength="6" autocomplete="new-password"></label><div class="aacts"><button type="submit" class="btn go"${ACC.busy?' disabled':''}>احفظ كلمة المرور</button></div></form>`;}
async function accForgot(){const f=document.getElementById('accf');const email=String(f&&f.elements.email.value||'').trim();ACC.em=email;
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ACC.msg='اكتب إيميلك فوق، وبعدها اضغط «نسيت كلمة المرور؟».';ACC.bad=1;render();return;}
 ACC.busy=1;render();let ok=false,lim=false;try{const r=await fetch(SUPA_URL+'/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify({email})});ok=r.ok;lim=r.status===429;}catch(e){}
 ACC.busy=0;ACC.bad=!ok;ACC.msg=ok?'إذا الإيميل مسجّل عندنا، بيوصلك الحين رابط تغيّر فيه كلمة المرور. شوف البريد المزعج (Spam) بعد.':lim?'طلبت رابط قبل شوي. استنى دقايق وجرّب مرة ثانية.':'ما قدرنا نرسل الرابط الحين. جرّب بعد شوي.';render();}
async function newPwSave(f){const pw=String(f.elements.pw.value||'');if(pw.length<6){ACC.msg='كلمة المرور لازم 6 أحرف أو أكثر.';ACC.bad=1;render();return;}
 ACC.busy=1;render();let ok=false;try{await sbRefresh();const r=await fetch(SUPA_URL+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPA_KEY,Authorization:'Bearer '+(SBS&&SBS.access_token||''),'Content-Type':'application/json'},body:JSON.stringify({password:pw})});ok=r.ok;}catch(e){}
 ACC.busy=0;if(!ok){ACC.msg='ما قدرنا نحفظ كلمة المرور. اطلب رابط جديد وجرّب مرة ثانية.';ACC.bad=1;render();return;}
 ACC.newpw=0;ACC.msg='انحفظت كلمة المرور الجديدة. أنت الحين داخل بحسابك.';ACC.bad=0;render();}
async function accAuth(kind){const f=document.getElementById('accf');if(!f)return;const email=String(f.elements.email.value||'').trim(),pw=String(f.elements.pw.value||'');ACC.em=email;if(!email||pw.length<6){ACC.msg='اكتب الإيميل وكلمة مرور 6 أحرف أو أكثر';ACC.bad=1;render();return;}
 ACC.busy=1;render();const r=await sbAuth(kind,email,pw);ACC.busy=0;if(r.err){ACC.msg=r.err;ACC.bad=1;render();return;}
 if(r.confirm){ACC.msg='وصلك إيميل تأكيد. افتح الرابط اللي فيه، وبعدها سجّل دخول.';ACC.bad=0;render();return;}
 ACC.msg='';ACC.games=null;if(GATE.on){authAfter();return;}render();await accLoad();isOwn=await sbIsAdmin();render();}
// صفحة المستخدمين
function admUsers(){if(!WEB)return webOnly('المستخدمين');const key='usr'+(ADM.uq||'');const d=ADMQ[key]?ADMQ[key].data:null;
 if(!ADMQ[key]||Date.now()-ADMQ[key].at>20000)admQuery(key,'/rest/v1/rpc/admin_users?p_q='+encodeURIComponent(ADM.uq||''));
 const det=ADM.uid&&ADMQ['ug'+ADM.uid]?ADMQ['ug'+ADM.uid].data:null;
 return `<h1 class="atitle">المستخدمين</h1><p class="asub">اللي سوّوا حساب في اللعبة. الحساب اختياري، فأغلب اللعب يكون بدون حساب، وينحسب في التقارير بدون اسم.</p>
 <div class="afilters"><input id="admuq" class="ain" type="search" value="${esc(ADM.uq||'')}" placeholder="ابحث بالإيميل أو الاسم" aria-label="بحث"></div>
 ${!d?loading:d.err?qerr:`<p class="acount">${d.length} مستخدم</p><div class="alist">${d.map(u=>`<div class="aitem arow3${u.banned?' warn':''}"><span class="am"><b class="ltr">${esc(u.email||'')}</b><small>${u.display_name?esc(u.display_name)+'، ':''}سجّل ${esc(admTime(Date.parse(u.created_at)))}${u.last_sign_in?'، آخر دخول '+esc(admTime(Date.parse(u.last_sign_in))):''}، ${u.games} لعبة${u.is_admin?'، مدير':''}${u.banned?'، موقوف':''}</small></span>
 <button type="button" class="btn ghost sm" data-act="adm" data-do="ugames" data-u="${esc(u.user_id)}">ألعابه</button>${AROLE==='super'&&!u.is_admin?`<button type="button" class="btn ghost sm${u.banned?'':' danger'}" data-act="adm" data-do="uban" data-u="${esc(u.user_id)}" data-v="${u.banned?0:1}">${u.banned?'ارفع الإيقاف':'أوقفه'}</button>`:''}
 ${ADM.uid===u.user_id?`<div class="aufull">${!det?loading:det.err?qerr:det.length?`<div class="atable">${det.map(x=>`<div class="atr"><span>${esc(admTime(Date.parse(x.created_at)))}</span><span>${GLBLS[x.game]||'طازة'}</span><span>${esc(x.team0||'')} <b class="ltr">${x.score0||0}</b> - <b class="ltr">${x.score1||0}</b> ${esc(x.team1||'')}</span><span>${Math.round((+x.duration_s||0)/60)} د</span></div>`).join('')}</div>`:'<p class="aempty">ما لعب للحين.</p>'}</div>`:''}</div>`).join('')}</div>`}`;}
// المعاينة الكاملة: نسخة من اللعبة داخل إطار، بحفظ منفصل وبدون تسجيل إحصائيات
function admPreviewPage(){const sz=ADM.pvs||'tv',W={tv:'100%',tab:'820px',ph:'390px'}[sz],H={tv:'720px',tab:'1000px',ph:'780px'}[sz];
 const src=location.pathname+'?preview=1'+(ADM.pvg?'&pg='+ADM.pvg:'');
 return `<h1 class="atitle">معاينة اللعبة</h1><p class="asub">نسخة كاملة من اللعبة تقدر تلعب فيها وتشوف كل الشاشات بتعديلاتك. لعبها هني ما يأثر على الألعاب الحقيقية ولا ينحسب في الإحصائيات.</p>
 <div class="afilters"><select id="admpvs" class="asel" aria-label="المقاس"><option value="tv"${sz==='tv'?' selected':''}>شاشة كبيرة</option><option value="tab"${sz==='tab'?' selected':''}>آيباد</option><option value="ph"${sz==='ph'?' selected':''}>جوال</option></select>
 <select id="admpvg" class="asel" aria-label="ابدأ من"><option value="">الشاشة الأولى</option><option value="taza"${ADM.pvg==='taza'?' selected':''}>طازة</option><option value="feud"${ADM.pvg==='feud'?' selected':''}>وش قالوا الناس</option></select><button type="button" class="btn ghost sm" data-act="adm" data-do="pvreset">من البداية</button></div>
 <div class="apvf"><iframe id="admpvf" title="معاينة اللعبة" src="${esc(src)}" style="width:${W};height:${H}" loading="lazy"></iframe></div>`;}

// v34: تحسينات مركز التحكم: تنبيهات في الرئيسية، استخدام الفئات، إحصائيات كل سؤال، اسم المدير في السجل، ونسخة احتياطية واسترجاع
function admWho(){return WEB?(SBS&&SBS.email||''):'المالك';}
function admJL(){if(!WEB||!isOwn)return null;const o=ADMQ.jlall;if(!o||Date.now()-o.at>60000)admQuery('jlall','/rest/v1/judge_logs?select=cat,qtext,verdict&order=created_at.desc&limit=5000');return o&&Array.isArray(o.data)?o.data:null;}
function qStat(c,qtext){const L=admJL();if(!L)return null;const t=unesc(qtext);let n=0,y=0;L.forEach(x=>{if(x.cat===c&&x.qtext===t){n++;if(x.verdict==='yes')y++;}});return {n,y};}
function catUse(){const d=ADMSTAT;if(!Array.isArray(d))return null;const m={};d.forEach(x=>(x.cats||[]).forEach(c=>{m[c]=(m[c]||0)+1;}));return m;}
function admAlerts(iss){const out=[];if(iss&&iss.length)out.push({n:iss.length,t:'شي في المحتوى يحتاج مراجعة',go:'review'});
 if(WEB&&isOwn){const rp=ADMQ.rpopen&&Array.isArray(ADMQ.rpopen.data)?ADMQ.rpopen.data:null;if(!ADMQ.rpopen||Date.now()-ADMQ.rpopen.at>60000)admQuery('rpopen','/rest/v1/reports?select=id&status=eq.open&limit=500');if(rp&&rp.length)out.push({n:rp.length,t:'بلاغ مفتوح من اللاعبين',go:'support'});
  const cd=ADMQ.codes&&Array.isArray(ADMQ.codes.data)?ADMQ.codes.data:null;if(!ADMQ.codes)admQuery('codes','/rest/v1/codes?select=*&order=created_at.desc');
  if(cd){const soon=dayStr(Date.now()+7*864e5),t=dayStr(Date.now());const n=cd.filter(x=>x.active&&((x.until&&x.until<=soon&&x.until>=t)||(x.max_uses&&x.uses>=x.max_uses))).length;if(n)out.push({n,t:'كود قرب يخلص أو خلص استخدامه',go:'codes'});}
  const L=admJL();if(L){const n=L.filter(x=>x.verdict==='no').length;if(n)out.push({n,t:'جواب رفضته اللعبة، شوف إذا فيها صح',go:'judge'});}
  // v71: موافقات ومهامي
  if(AROLE==='super'&&draftN())out.push({n:draftN(),t:'تعديل من الفريق ينتظر موافقتك',go:'approve'});
  {const K=ADMQ.tasks&&Array.isArray(ADMQ.tasks.data)?ADMQ.tasks.data:null;if(!ADMQ.tasks||Date.now()-ADMQ.tasks.at>60000)admQuery('tasks','/rest/v1/team_tasks?select=*&order=created_at.desc&limit=500');const me=sbUid();if(K){const n=K.filter(x=>x.assignee===me&&x.status!=='done').length;if(n)out.push({n,t:'مهمة عليك من الفريق',go:'team'});}}
  // v70: طلبات جديدة تنتظر
  const od=ADMQ.ordnew&&Array.isArray(ADMQ.ordnew.data)?ADMQ.ordnew.data:null;if(!ADMQ.ordnew||Date.now()-ADMQ.ordnew.at>60000)admQuery('ordnew','/rest/v1/orders?select=id&status=eq.new&limit=500');if(od&&od.length)out.push({n:od.length,t:'طلب جديد من الموقع ينتظر الكود',go:'orders'});}
 // v70: أسئلة الأخبار قدمت (الفئات اللي لها تاريخ f مثل «ديسمبر 2026»)
 {const AM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],now=new Date(),nm=now.getFullYear()*12+now.getMonth();const old=CATS.filter(c=>!c.hidden&&typeof c.f==='string'&&(()=>{const m=c.f.match(/(\S+)\s+(\d{4})/);if(!m)return false;const i=AM.indexOf(m[1]);if(i<0)return false;return nm-(+m[2]*12+i)>=(c.id==='now'?1:3);})());if(old.length)out.push({n:old.length,t:'فئة أخبار قدمت وتحتاج أسئلة جديدة: '+old.map(c=>unesc(c.n)).join('، '),go:'cats'});}
 const soon=dayStr(Date.now()+7*864e5),t=dayStr(Date.now());const sp=Object.keys(SPD).filter(k=>{const s=SPD[k];return s.on!==false&&s.until&&s.until>=t&&s.until<=soon;}).length;if(sp)out.push({n:sp,t:'رعاية تخلص خلال أسبوع',go:'sponsors'});
 const ev=Object.keys(EVD).filter(k=>{const e=EVD[k];return e.on!==false&&e.until&&e.until>=t&&e.until<=soon;}).length;if(ev)out.push({n:ev,t:'فعالية تخلص خلال أسبوع',go:'events'});
 return out;}
function admAlertsBlock(iss){const a=admAlerts(iss).filter(x=>tabOk(x.go));return `<div class="ablock"><h2>تحتاج تدخلك</h2>${a.length?`<div class="alist">${a.map(x=>`<button type="button" class="aitem warn" data-act="adm" data-do="tab" data-t="${x.go}"><span class="ap ltr">${x.n}</span><span class="am"><b>${esc(x.t)}</b></span></button>`).join('')}</div>`:'<p class="aempty ok">ما فيه شي يحتاج تدخلك الحين.</p>'}</div>`;}
function admRecent(){if(!WEB||!Array.isArray(ADMSTAT)||!ADMSTAT.length)return '';const d=ADMSTAT.slice(0,6);
 return `<div class="ablock"><h2>آخر الألعاب</h2><div class="atable">${d.map(x=>`<div class="atr"><span>${esc(admTime(Date.parse(x.created_at)))}</span><span>${GLBLS[x.game]||'طازة'}</span><span>${x.cats&&x.cats.length&&x.cats[0]!=='fdg'?esc(x.cats.slice(0,3).map(c=>byId[c]?unesc(byId[c].n):c).join('، ')):'—'}</span><span>${Math.round((+x.duration_s||0)/60)} د${x.finished?'':' (ما كمّلوا)'}</span></div>`).join('')}</div></div>`;}
// نسخة احتياطية: كل مستندات المحتوى (تعديلات، إعدادات، فعاليات، رعايات، إشعارات) في ملف واحد
async function admBackupData(){if(!DBX)throw 0;const s=await DBX.collection('cms').get();const docs={};s.docs.forEach(d=>{if(d.exists)docs[d.id]=d.data();});return {app:'taza',v:1,at:new Date().toISOString(),by:admWho(),docs};}
async function admBackup(){try{const b=await admBackupData(),txt=JSON.stringify(b),name='taza-backup-'+dayStr(Date.now())+'.json';
 if(WEB){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);}
 else{const dl=await window.claude.use('downloads').catch(()=>null);if(!dl){admToast('التنزيل مب متاح هنا',1);return;}await dl.save({filename:name,data:txt});}
 try{await cmsLog({a:'backup',n:Object.keys(b.docs).length+' مستند',by:admWho()});}catch(e){}admToast('نزلت النسخة الاحتياطية');}catch(e){admToast('ما قدرنا نسوي النسخة',1);}}
async function admRestore(file){let b;try{b=JSON.parse(await file.text());}catch(e){admToast('الملف مب نسخة احتياطية صحيحة',1);return;}
 if(!b||b.app!=='taza'||!b.docs||typeof b.docs!=='object'){admToast('الملف مب نسخة احتياطية من طازة',1);return;}
 const ids=Object.keys(b.docs).filter(id=>/^(c_|ev_|sp_|nt_)[A-Za-z0-9_:.~@+-]{1,100}$|^cfg$/.test(id)).slice(0,2000);ADMX.restore={b,ids};renderAdmin();}
async function admRestoreGo(){const R=ADMX.restore;if(!R||!DBX)return;ADMX.restore=null;admToast('نسترجع '+R.ids.length+' مستند…');let ok=0;
 for(const id of R.ids){try{await DBX.collection('cms').doc(id).set(R.b.docs[id]);ok++;}catch(e){}}
 try{await cmsLog({a:'restore',n:ok+' من '+R.ids.length+' مستند ('+String(R.b.at||'').slice(0,10)+')',by:admWho()});}catch(e){}
 admToast('انسترجع '+ok+' من '+R.ids.length+' مستند. حدّث الصفحة عشان تشوف كل شي.');}
function admBackupBlock(){const R=ADMX.restore;return `<div class="ablock"><h2>نسخة احتياطية</h2><p class="asub">ملف فيه كل تعديلاتك: الأسئلة والفئات والإعدادات والفعاليات والرعايات والإشعارات. خذ نسخة كل فترة، وتقدر ترجّعها لو صار شي.</p>
 <div class="aacts"><button type="button" class="btn go" data-act="adm" data-do="backup">نزّل نسخة احتياطية</button><label class="btn ghost aupbtn">استرجع من نسخة<input type="file" accept="application/json,.json" data-restore="1" hidden></label></div>
 ${R?`<div class="aconfirm" role="alert"><b>استرجاع نسخة ${esc(String(R.b.at||'').slice(0,16).replace('T',' '))}${R.b.by?' من '+esc(R.b.by):''}</b><span>بيكتب ${R.ids.length} مستند فوق اللي موجود الحين. اللي مب في النسخة يظل مثل ما هو.</span><div class="aacts"><button type="button" class="btn go danger" data-act="adm" data-do="restorego">إيه، استرجع</button><button type="button" class="btn ghost" data-act="adm" data-do="restorex">لا</button></div></div>`:''}</div>`;}

// v35: أكواد الخصم. خانة خاصة في اللعبة، وصفحة في الإدارة. الكود ينحفظ عند اللاعب، ويتطبّق لما ينربط الدفع
const DSK='taza-discount';
const discSaved=()=>{try{return JSON.parse(localStorage.getItem(DSK)||'null');}catch(e){return null;}};
const discTxt=d=>d.kind==='percent'?`خصم ${+d.value}%`:`خصم ${+d.value} ر.ع`;
async function discCheck(code){const msg=document.getElementById('dcmsg');const show=(t,ok)=>{if(msg){msg.textContent=t;msg.className='evmsg'+(ok?' ok':'');msg.hidden=false;}};
 code=String(code||'').trim().toUpperCase();if(!/^[A-Z0-9]{3,16}$/.test(code)){show('الكود حروف إنجليزية وأرقام، من 3 لين 16.');return;}
 if(!WEB){show('أكواد الخصم تشتغل في نسخة اللعبة على موقعها.');return;}
 let r=null;try{r=await sbFetch('/rest/v1/rpc/check_discount',{method:'POST',body:JSON.stringify({p_code:code})});}catch(e){show('ما قدرنا نتأكد من الكود. تأكد من الإنترنت.');return;}
 if(!r||!r.ok){show({none:'الكود مب صحيح.',off:'الكود موقوف.',early:'الكود للحين ما بدأ.',expired:'الكود خلص وقته.',used:'الكود خلص استخدامه.',limit:'محاولات كثيرة. جرّب بعد ربع ساعة.'}[r&&r.why]||'الكود مب صحيح.');return;}
 const d={code:r.code,kind:r.kind,value:+r.value,until:r.until||'',at:Date.now()};try{localStorage.setItem(DSK,JSON.stringify(d));}catch(e){}
 show(`الكود صالح: ${discTxt(d)}${d.until?'، لين '+d.until:''}. انحفظ لك ويتطبّق على مشترياتك.`,1);const el=document.getElementById('dccur');if(el)el.innerHTML=discCur();}
const discCur=()=>{const d=discSaved();return d?`<span class="dcok">عندك كود <b class="ltr">${esc(d.code)}</b>: ${esc(discTxt(d))} <button type="button" class="alink" data-act="dcclear">شيله</button></span>`:'';};
function discForm(){if(PREVIEW)return '';return `<form class="evf dcf" id="dcf" autocomplete="off"><label for="dccode">كود خصم</label><div class="arow"><input id="dccode" class="ain ltr" maxlength="16" placeholder="SAVE20" autocapitalize="characters"><button type="submit" class="btn ghost">طبّق</button></div><p id="dcmsg" class="evmsg" role="alert" hidden></p><p id="dccur" class="dccur">${discCur()}</p></form>`;}
function admDiscounts(){if(!WEB)return webOnly('أكواد الخصم');const d=ADMQ.disc?ADMQ.disc.data:null;if(!ADMQ.disc||Date.now()-ADMQ.disc.at>20000)admQuery('disc','/rest/v1/discounts?select=*&order=created_at.desc');
 const t=dayStr(Date.now()),st=x=>!x.active?'موقوف':x.until&&x.until<t?'خلص وقته':x.starts&&x.starts>t?'ما بدأ':x.max_uses&&x.uses>=x.max_uses?'خلص استخدامه':'شغّال';
 return `<h1 class="atitle">أكواد الخصم</h1><p class="asub">اللاعب يكتب الكود في خانة «كود خصم» في الشاشة الأولى. السيرفر يتأكد إنه صالح ويقول له قيمة الخصم، والكود ينحفظ عنده. الخصم ينخصم فعلياً لما نربط الدفع، وساعتها ينحسب الاستخدام.</p>
 <form id="admdcf" class="aform" autocomplete="off"><div class="anums"><label>الكود (فاضي = يتولّد)<input name="code" class="ain ltr" maxlength="16" placeholder="SAVE20"></label><label>نوع الخصم<select name="kind" class="asel"><option value="percent">نسبة %</option><option value="amount">مبلغ $</option></select></label><label>القيمة<input name="value" type="number" step="0.001" min="0.001" class="ain ltr" required></label><label>كم كود (للتوليد)<input name="n" type="number" min="1" max="200" value="1" class="ain ltr"></label></div>
 <div class="anums"><label>حد الاستخدام (فاضي = بدون حد)<input name="max" type="number" min="1" class="ain ltr"></label><label>يبدأ من (اختياري)<input name="starts" type="date" class="ain ltr"></label><label>ينتهي في (اختياري)<input name="until" type="date" class="ain ltr"></label><label>ملاحظة<input name="note" class="ain" maxlength="120" placeholder="مثلاً: عرض رمضان"></label></div>
 <div class="aacts"><button type="submit" class="btn go">سوّ كود الخصم</button></div></form>
 ${!d?loading:d.err?qerr:`<div class="aacts">${csvLink('taza-discounts.csv',[['الكود','النوع','القيمة','تحققوا منه','الاستخدام','الحد','يبدأ','ينتهي','الحالة','ملاحظة']].concat(d.map(x=>[x.code,x.kind==='percent'?'نسبة':'مبلغ',x.value,x.checks,x.uses,x.max_uses||'',x.starts||'',x.until||'',st(x),x.note||''])))}</div>
 <div class="alist">${d.map(x=>`<div class="aitem arow3"><em class="chip ltr evcode">${esc(x.code)}</em><span class="am"><b>${esc(discTxt(x))}</b><small>${esc(st(x))}، تحققوا منه ${x.checks} مرة، انستخدم ${x.uses}${x.max_uses?' من '+x.max_uses:''}${x.until?'، ينتهي '+esc(x.until):''}${x.note?'، '+esc(x.note):''}</small></span><button type="button" class="btn ghost sm" data-act="adm" data-do="dctog" data-c="${esc(x.code)}" data-v="${x.active?0:1}">${x.active?'أوقفه':'فعّله'}</button><button type="button" class="btn ghost sm danger" data-act="adm" data-do="dcdel" data-c="${esc(x.code)}">احذفه</button></div>`).join('')||'<p class="aempty">ما فيه أكواد خصم للحين.</p>'}</div>`}`;}
function admDiscSubmit(f){const g=n=>f.elements[n]?String(f.elements[n].value).trim():'';const kind=g('kind')==='amount'?'amount':'percent',value=+g('value');
 if(!(value>0)||(kind==='percent'&&value>100)){admToast(kind==='percent'?'النسبة من 1 لين 100':'اكتب مبلغ الخصم',1);return;}
 const dt=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?v:null,starts=dt(g('starts')),until=dt(g('until'));if(starts&&until&&starts>until){admToast('تاريخ البداية بعد النهاية',1);return;}
 let code=g('code').toUpperCase();if(code&&!/^[A-Z0-9]{3,16}$/.test(code)){admToast('الكود حروف إنجليزية وأرقام، من 3 لين 16',1);return;}
 const n=code?1:clampN(g('n'),1,200,1),mx=g('max')?clampN(g('max'),1,1000000,null):null;
 const rows=[...Array(n)].map((_,i)=>({code:code||('D'+evCode()+evCode().slice(0,2)),kind,value,max_uses:mx,starts,until,note:cmsTxt(g('note'),120)||null}));
 sbFetch('/rest/v1/discounts',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(rows)}).then(()=>{admToast(n>1?'انسوت '+n+' أكواد':'انسوى الكود');f.reset();admQuery('disc','/rest/v1/discounts?select=*&order=created_at.desc',true);cmsLog({a:'disc',n:(code||n+' كود')+'، '+discTxt({kind,value})}).catch(()=>{});})
 .catch(e=>admToast(e&&e.status===409?'الكود موجود من قبل':e&&e.code==='invalid_argument'?'ما عندك صلاحية':'ما انسوى',1));}

// v37: إحساس التطبيق (اهتزاز، زر الرجوع، الشاشة ما تطفي)، صورة النتيجة للمشاركة، وحزم المتجر والشراء داخل التطبيق
const CAPN=()=>(window.Capacitor&&window.Capacitor.Plugins)||{};
const COARSE=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(e){return false;}})();
const HAPK={ding:'ok',fire:'ok',gold:'ok',fan:'ok',buzz:'bad',none:'bad',bell:'heavy',steal:'heavy',lock:'light',pop:'light',tick3:'light',go:'light',deal:'light'};
function hap(k){try{const H=CAPN().Haptics;
  if(H){if(k==='ok')H.notification({type:'SUCCESS'});else if(k==='bad')H.notification({type:'ERROR'});else H.impact({style:k==='heavy'?'HEAVY':'LIGHT'});return;}
  if(COARSE&&navigator.vibrate)navigator.vibrate(k==='bad'?[35,45,35]:k==='ok'?[18,40,18]:k==='heavy'?40:12);}catch(e){}}
function hapK(k){if(MODE()==='admin')return;const h=HAPK[k];if(h)hap(h);}

// الشاشة ما تطفي وانتو تلعبون
let WL=null;
function wakeSync(){const want=MODE()==='tv'&&S&&(S.screen==='board'||S.screen==='final')&&!document.hidden;
 try{if(want&&!WL&&navigator.wakeLock){WL='p';navigator.wakeLock.request('screen').then(l=>{WL=l;l.addEventListener('release',()=>{if(WL===l)WL=null;});},()=>{WL=null;});}
  else if(!want&&WL&&WL!=='p'){const l=WL;WL=null;l.release().catch(()=>{});}}catch(e){WL=null;}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&WL&&WL!=='p')WL=null;wakeSync();});

// زر الرجوع في أندرويد: يسكّر اللي مفتوح، أو يرجع خطوة، وما يطلع من اللعبة فجأة
function hwBack(){
 if((DLY.on||MYG.on)&&!SHR.open&&!IAP.open&&!ACC.open&&!PW.open){ACT.tolaunch();return;}
 if(SHR.open){ACT.shrx();return;}if(IAP.open){ACT.pkx();return;}if(ACC.open){ACT.accx();return;}if(REPQ){ACT.qrepx();return;}
 const k=()=>JSON.stringify([S.screen,S.menu,!!S.cur,S.cur&&S.cur.phase,TOUR,GSEL,!!S.tb,!!(VE&&VE.sel>=0)]),b=k();
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 if(k()!==b)return;
 if(S.screen==='top'&&typeof TP!=='undefined'){if(TP.ask)ACT.tpquitno();else if(TP.ph==='play')ACT.tpquit();else ACT.tolaunch();return;}
 if(S.screen==='hrf'){if(HF.ask)ACT.hquitno();else if(HF.cur)ACT.hnone();else if(HF.ph==='board')ACT.hquit();else ACT.tolaunch();return;}
 if(S.screen==='board'&&!S.cur){ACT.menu();return;}
 if(S.screen==='pick'||S.screen==='end'){ACT.home();return;}
 if(S.screen==='home'&&GSEL){ACT.tolaunch();return;}
 const A=CAPN().App;if(A&&A.minimizeApp)A.minimizeApp();}
try{const A=CAPN().App;if(A&&A.addListener)A.addListener('backButton',hwBack);}catch(e){}
// v60: زر الرجوع في المتصفح وسط اللعبة كان يطلّعكم من الصفحة كلها. الحين يرجع خطوة داخل اللعبة (نفس زر الرجوع في أندرويد)
function inGame(){return MODE()==='tv'&&S&&(S.screen==='board'||S.screen==='hrf'&&HF&&HF.ph==='board'||S.screen==='top'&&typeof TP!=='undefined'&&TP&&TP.ph==='play');}
function dlgFocus(){try{const ds=app.querySelectorAll('[role=dialog][aria-modal=true]'),d=ds[ds.length-1];if(!d||d.contains(document.activeElement))return;const f=d.querySelector('[autofocus]')||d.querySelector('button:not([disabled]),a[href]');if(f)f.focus({preventScroll:true});}catch(e){}}
function backGuard(){try{if(inGame()&&!(history.state&&history.state.qg))history.pushState({qg:1},'',location.href);}catch(e){}}
window.addEventListener('popstate',()=>{if(!S||MODE()!=='tv')return;if(S.screen==='board'||S.screen==='hrf'||S.screen==='top'){const was=S.screen;try{if(S.screen==='board'&&!S.cur&&!S.menu)ACT.menu();else hwBack();}catch(e){}if(S.screen===was||inGame())backGuard();}});

// صورة النتيجة للستوري والواتساب
const SHR={open:0,url:'',busy:0,msg:''};
function cssVar(n,f){try{return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||f;}catch(e){return f;}}
function fitTxt(c,t,max,w,font){let s=max;c.font=font.replace('#',s);while(s>28&&c.measureText(t).width>w){s-=4;c.font=font.replace('#',s);}return s;}
async function resultCard(){const t=S.teams,w=winner(),m=mvp(),W=1080,H=1920;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const FD="800 #px Changa, 'IBM Plex Sans Arabic', 'Readex Pro', sans-serif",FB="600 #px 'IBM Plex Sans Arabic', 'Readex Pro', sans-serif";
 try{await Promise.all(['800 90px Changa','600 40px "IBM Plex Sans Arabic"','400 90px Righteous'].map(f=>document.fonts.load(f)));}catch(e){}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0E0B1F');g.addColorStop(1,'#17123A');c.fillStyle=g;c.fillRect(0,0,W,H);
 const rg=(x,y,r,col)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,W,H);};rg(W,0,900,'rgba(255,63,164,.22)');rg(0,H,900,'rgba(41,227,255,.18)');
 const col=[cssVar('--t0','#29E3FF'),cssVar('--t1','#FF3FA4')],gold='#FFD23F';
 // لوجو QAtch: مربع وردي مضيء وحروف QA زرقاء
 const ix=W/2-90,iy=120,isz=180;const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);};
 c.fillStyle='#17123A';rr(ix,iy,isz,isz,40);c.fill();
 c.save();c.shadowColor='#FF3FA4';c.shadowBlur=22;c.strokeStyle='#FF3FA4';c.lineWidth=5;rr(ix+18,iy+18,isz-36,isz-36,28);c.stroke();c.restore();
 c.save();c.direction='ltr';c.textAlign='center';c.textBaseline='middle';c.font="400 78px Righteous, 'Readex Pro', sans-serif";c.shadowColor='#29E3FF';c.shadowBlur=24;c.fillStyle='#29E3FF';c.fillText('QA',W/2,iy+isz/2+4);c.restore();
 c.direction='rtl';c.textAlign='center';c.textBaseline='alphabetic';
 c.save();c.direction='ltr';c.font="400 92px Righteous, 'Readex Pro', sans-serif";const wa=c.measureText('QA').width,wb=c.measureText('tch').width,wx=W/2-(wa+wb)/2;c.textAlign='left';c.shadowBlur=26;c.shadowColor='#29E3FF';c.fillStyle='#29E3FF';c.fillText('QA',wx,430);c.shadowColor='rgba(255,255,255,.4)';c.fillStyle='#FFFFFF';c.fillText('tch',wx+wa,430);c.restore();
 c.fillStyle='rgba(234,244,241,.75)';c.font=FB.replace('#',40);c.fillText(isFeud()?(GCFG.feud.n||'وش قالوا الناس؟'):(GCFG.taza.n||'طازة'),W/2,500);
 c.fillStyle='rgba(189,182,224,.85)';c.font=FB.replace('#',40);c.fillText(w<0?'تعادل!':'الفايز',W/2,640);
 const wn=w<0?'تعادل':t[w].name;c.save();c.fillStyle=w<0?gold:col[w];c.shadowColor=w<0?gold:col[w];c.shadowBlur=30;fitTxt(c,wn,150,W-140,FD);c.fillText(wn,W/2,800);c.restore();
 // النتيجتين
 [0,1].forEach(i=>{const y=1000+i*230;c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.roundRect?c.roundRect(110,y,W-220,190,40):c.rect(110,y,W-220,190);c.fill();
  c.fillStyle=col[i];c.beginPath();c.arc(W-180,y+95,22,0,Math.PI*2);c.fill();
  c.textAlign='right';c.fillStyle='#EAF4F1';fitTxt(c,t[i].name,58,W-560,FD);c.fillText(t[i].name,W-230,y+116);
  c.textAlign='left';c.direction='ltr';c.fillStyle=i===w?col[i]:'#EAF4F1';c.font=FD.replace('#',84);c.fillText(fmtSc(t[i].score),170,y+124);c.direction='rtl';c.textAlign='center';});
 if(m&&t[m.t]){c.fillStyle=gold;c.font=FB.replace('#',42);const s='نجم اللعبة: '+m.n+'، '+m.p+' نقطة';fitTxt(c,s,42,W-160,FB);c.fillText(s,W/2,1560);}
 try{const ww=w<0?0:w,u=inviteURL(isFeud()?'feud':'taza',t[ww].name,t[ww].score),q=QR.encode(u,'M'),n=q.size,sz=260,cell=sz/(n+8),qx=140,qy=1610;
  c.fillStyle='#FFFFFF';rr(qx,qy,sz,sz,26);c.fill();c.fillStyle='#0E0B1F';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.mods[y][x])c.fillRect(qx+(x+4)*cell,qy+(y+4)*cell,cell+.6,cell+.6);
  c.textAlign='right';c.fillStyle='#FFFFFF';c.font=FD.replace('#',62);c.fillText('تقدرون تغلبونا؟',W-140,1715);c.fillStyle='rgba(234,244,241,.72)';c.font=FB.replace('#',38);c.fillText('صوّروا الرمز والعبوا QAtch',W-140,1785);c.textAlign='center';}
 catch(e){c.fillStyle='rgba(234,244,241,.55)';c.font=FB.replace('#',38);c.fillText('العبوها مع ربعكم: '+siteURL().replace(/^https:\/\//,'').replace(/\/$/,''),W/2,1790);}
 return await new Promise(r=>cv.toBlob(b=>r(b),'image/png'));}
function blobB64(b){return new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.onerror=j;f.readAsDataURL(b);});}
async function shareImg(){if(SHR.busy)return;SHR.busy=1;const btn=document.getElementById('shimg');if(btn)btn.disabled=true;
 try{const blob=await resultCard(),name='taza-result.png',txt=shareText();const C=CAPN();
  if(C.Share&&C.Filesystem){const r=await C.Filesystem.writeFile({path:name,data:await blobB64(blob),directory:'CACHE'});await C.Share.share({title:'نتيجة طازة',text:txt,files:[r.uri]});return;}
  let f=null;try{f=new File([blob],name,{type:'image/png'});}catch(e){}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:txt});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(SHR.url)URL.revokeObjectURL(SHR.url);SHR.url=URL.createObjectURL(blob);SHR.open=1;render();}
 catch(e){}finally{SHR.busy=0;const b2=document.getElementById('shimg');if(b2)b2.disabled=false;}}
function shrView(){if(!SHR.open)return '';return `<div class="ov sheet" role="dialog" aria-modal="true" aria-label="صورة النتيجة"><div class="card aed shrcard"><h2>صورة النتيجة</h2><img class="shrimg" src="${SHR.url}" alt="صورة فيها نتيجة اللعبة"><p class="anote">${WEB?'نزّلوها وشاركوها في الستوري أو الواتساب.':'اضغطوا على الصورة مطوّل واحفظوها، أو صوّروا الشاشة.'}</p><div class="aacts">${WEB?`<a class="btn go" href="${SHR.url}" download="taza-result.png">نزّل الصورة</a>`:''}<button type="button" class="btn ghost" data-act="shrx">تم</button></div></div></div>`;}

// حزم المتجر: الفئات المدفوعة تنباع بالشراء من داخل التطبيق (Apple وGoogle). الموقع يظل يستخدم الأكواد.
let PKD={};
const IAP={open:0,ready:false,prods:{},busy:'',msg:'',bad:0,reg:{}};
function packs(){return Object.keys(PKD).map(id=>Object.assign({id},PKD[id])).filter(p=>p&&p.on!==false&&/^[a-z0-9_.]{3,100}$/.test(p.pid||'')&&Array.isArray(p.cats)&&p.cats.some(c=>byId[c])).sort((a,b)=>(+a.o||0)-(+b.o||0));}
const iapSt=()=>window.CdvPurchase&&window.CdvPurchase.store||null;
function iapPlat(){const C=window.CdvPurchase;const ios=window.Capacitor&&typeof window.Capacitor.getPlatform==='function'?window.Capacitor.getPlatform()==='ios':/iPhone|iPad|iPod/.test(navigator.userAgent);return ios?C.Platform.APPLE_APPSTORE:C.Platform.GOOGLE_PLAY;}
let iapStarted=false;
function iapSetup(){if(!STORE)return;const st=iapSt();if(!st)return;const L=packs();const C=window.CdvPurchase,pl=iapPlat();
 const pp=BUNDLES.map(b=>[b.pid,C.ProductType.CONSUMABLE]).concat([[PLAN.month,C.ProductType.PAID_SUBSCRIPTION]]).filter(x=>!IAP.reg[x[0]]);if(pp.length){st.register(pp.map(x=>({id:x[0],type:x[1],platform:pl})));pp.forEach(x=>IAP.reg[x[0]]=1);}
 const nw=L.filter(p=>!IAP.reg[p.pid]);if(nw.length){st.register(nw.map(p=>({id:p.pid,type:C.ProductType.NON_CONSUMABLE,platform:pl})));nw.forEach(p=>IAP.reg[p.pid]=1);}
 if(iapStarted){if(nw.length&&st.update)st.update();return;}iapStarted=true;
 st.when().productUpdated(()=>iapSync()).approved(t=>{try{(t.products||[]).forEach(p=>{const b=BUNDLES.find(x=>x.pid===p.id);if(!b)return;if(b.k==='night'?grantNight(t.transactionId):grantGames(b.n,t.transactionId)){PW.busy='';PW.msg=b.k==='night'?'السهرة شغّالة لين '+passTxt(passUntil())+'.':'انضاف لرصيدكم '+bName(b)+'.';PW.bad=0;}});}catch(e){}t.verify();}).verified(r=>r.finish()).finished(()=>iapSync());
 if(st.error)st.error(e=>{if(PW.busy){PW.busy='';PW.msg='صار خطأ في المتجر. ما انخصم منكم شي.';PW.bad=1;render();return;}if(!IAP.busy)return;IAP.busy='';IAP.msg='صار خطأ في المتجر. جرّبوا مرة ثانية.';IAP.bad=1;render();});
 Promise.resolve(st.initialize([pl])).then(()=>{IAP.ready=true;iapSync();}).catch(()=>{IAP.msg='ما قدرنا نتصل بالمتجر الحين.';IAP.bad=1;render();});}
function iapSync(){const st=iapSt();if(!st)return;const u=unlocked();let ch=false;
 BUNDLES.map(b=>b.pid).concat([PLAN.month]).forEach(id=>{const pr=st.get(id);if(pr)IAP.prods[id]={price:(pr.pricing&&pr.pricing.price)||'',ok:!!(pr.canPurchase||pr.getOffer&&pr.getOffer())};});
 if(PW.busy==='month'&&subOn()){PW.busy='';PW.msg='باقة الشهر شغّالة.';PW.bad=0;}
 packs().forEach(p=>{const pr=st.get(p.pid);if(pr)IAP.prods[p.pid]={price:(pr.pricing&&pr.pricing.price)||'',ok:!!(pr.canPurchase||pr.getOffer&&pr.getOffer())};
  if(st.owned(p.pid)){IAP.prods[p.pid]=Object.assign(IAP.prods[p.pid]||{},{own:true});p.cats.forEach(c=>{if(byId[c]&&!u.includes(c)){u.push(c);ch=true;}});
   if(IAP.busy===p.pid){IAP.busy='';IAP.msg='انفتحت «'+p.n+'». تلقون فئاتها في شاشة اختيار الفئات.';IAP.bad=0;}}});
 if(ch){try{localStorage.setItem(UNK,JSON.stringify(u));}catch(e){}cmsApply();}render();}
document.addEventListener('deviceready',()=>iapSetup(),false);
function pkView(){if(!IAP.open)return '';const L=packs(),st=iapSt();
 return `<div class="ov sheet" role="dialog" aria-modal="true" aria-label="الحزم"><div class="card aed pkcard"><h2>الحزم</h2><p class="anote">كل حزمة تفتح فئات جديدة للأبد على هذا الحساب في المتجر.</p>
 ${!st?'<p class="timeup">الشراء يشتغل في تطبيق طازة من App Store أو Google Play.</p>':''}
 <div class="pklist">${L.map(p=>{const pr=IAP.prods[p.pid]||{},own=pr.own||p.cats.every(c=>unlocked().includes(c));return `<section class="pkitem${own?' own':''}"><div class="pkh"><b>${esc(p.n||'')}</b><small>${p.cats.filter(c=>byId[c]).length} فئة</small></div>${p.d?`<p>${esc(p.d)}</p>`:''}<p class="pkcats">${p.cats.filter(c=>byId[c]).slice(0,8).map(c=>esc(unesc(byId[c].n))).join('، ')}</p>
  ${own?'<p class="pkown">'+icon('check')+'مفتوحة</p>':`<button type="button" class="btn go" data-act="pkbuy" data-id="${esc(p.pid)}"${!st||!IAP.ready||!pr.ok||IAP.busy?' disabled':''}>${IAP.busy===p.pid?'لحظة…':pr.price?'اشترِ بـ '+esc(pr.price):st?'نحمّل السعر…':'اشترِ'}</button>`}</section>`;}).join('')||'<p class="aempty">ما فيه حزم للحين.</p>'}</div>
 ${IAP.msg?`<p class="${IAP.bad?'timeup':'anote'}" role="alert">${esc(IAP.msg)}</p>`:''}
 <div class="aacts">${st?`<button type="button" class="btn ghost" data-act="pkrestore"${IAP.busy?' disabled':''}>استرجعوا مشترياتكم</button>`:''}<button type="button" class="btn ghost" data-act="pkx">تم</button></div></div></div>`;}

// مركز التحكم: حزم المتجر
function admPacks(){const L=Object.keys(PKD).map(id=>Object.assign({id},PKD[id])).sort((a,b)=>(+a.o||0)-(+b.o||0));
 return `<div class="atop"><h1 class="atitle">حزم المتجر</h1><button type="button" class="btn go" data-act="adm" data-do="pknew">حزمة جديدة</button></div><p class="asub">الحزم تنباع داخل تطبيق الآيفون والأندرويد. سوّ المنتج أول في App Store Connect وGoogle Play Console كمنتج يُشترى مرة وحدة (Non-Consumable)، وحط نفس رقم المنتج هني. الفئات اللي في الحزمة لازم تكون «مدفوعة» من صفحة الفئات. في الموقع تظل الأكواد هي طريقة الفتح.</p>
 ${L.length?`<div class="alist">${L.map(p=>`<button type="button" class="aitem" data-act="adm" data-do="pkopen" data-id="${esc(p.id)}"><span class="am"><b>${esc(p.n||'')}</b><small class="ltr">${esc(p.pid||'')}</small></span><small>${(p.cats||[]).length} فئة</small>${p.on!==false?'<em class="chip new">شغّالة</em>':'<em class="chip off">موقفة</em>'}</button>`).join('')}</div>`:'<p class="aempty">ما فيه حزم للحين.</p>'}`;}
function admPackEditor(){const E=ADM.ed,x=E.id?Object.assign({},PKD[E.id]||{}):{on:true,cats:[]};
 const locked=CATS.filter(c=>{const m=CMSD[c.id]&&CMSD[c.id].cat;return m&&m.lock;}),sel=new Set(x.cats||[]);
 return `<h2>${E.id?'تعديل الحزمة':'حزمة جديدة'}</h2><form id="admpkf" class="aform" autocomplete="off"><label>اسم الحزمة<input name="n" class="ain" maxlength="40" required value="${esc(x.n||'')}"></label><label>وصف قصير (اختياري)<input name="d" class="ain" maxlength="140" value="${esc(x.d||'')}"></label>
 <div class="anums"><label>رقم المنتج في المتجر<input name="pid" class="ain ltr" maxlength="100" required pattern="[a-z0-9_.]{3,100}" value="${esc(x.pid||'')}" placeholder="pack_ramadan"></label><label>الترتيب<input name="o" type="number" min="0" max="999" class="ain ltr" value="${x.o!=null?esc(String(x.o)):''}"></label></div>
 <fieldset><legend>الفئات (المدفوعة بس)</legend>${locked.length?locked.map(c=>`<label class="achk"><input type="checkbox" name="cat" value="${esc(c.id)}"${sel.has(c.id)?' checked':''}> ${esc(unesc(c.n))}</label>`).join(''):'<p class="aempty">ما فيه فئات مدفوعة. علّم فئة «مدفوعة» من صفحة الفئات أول.</p>'}</fieldset>
 <label class="achk"><input type="checkbox" name="on"${x.on!==false?' checked':''}> شغّالة</label>
 <div class="aacts"><button type="submit" class="btn go">احفظ</button>${E.id?'<button type="button" class="btn ghost danger" data-act="adm" data-do="pkdel">احذف</button>':''}<button type="button" class="btn ghost" data-act="adm" data-do="close">إلغاء</button></div></form>`;}
function admPackSubmit(f){const E=ADM.ed,g=n=>f.elements[n]?String(f.elements[n].value).trim():'';const pid=g('pid').toLowerCase();
 if(!/^[a-z0-9_.]{3,100}$/.test(pid)){admToast('رقم المنتج: حروف إنجليزية صغيرة وأرقام و_ و. بس',1);return;}
 if(Object.keys(PKD).some(k=>k!==E.id&&PKD[k].pid===pid)){admToast('رقم المنتج مستخدم في حزمة ثانية',1);return;}
 const cats=[...f.querySelectorAll('input[name=cat]:checked')].map(i=>i.value).filter(c=>byId[c]);if(!cats.length){admToast('اختر فئة وحدة على الأقل',1);return;}
 const o=g('o'),doc={n:cmsTxt(g('n'),40),d:cmsTxt(g('d'),140),pid,cats,o:o===''?null:clampN(o,0,999,null),on:!!(f.elements.on&&f.elements.on.checked),at:Date.now()};if(!doc.n){admToast('اكتب اسم الحزمة',1);return;}
 const id=E.id||('p'+Date.now().toString(36));docSave('pk_'+id,doc,PKD,id,{a:'pk',n:doc.n});}
// v39: شاشة دخول أول ما تنفتح اللعبة: Apple، وGoogle، ورقم الجوال (رمز SMS). وفيها «العب بدون حساب» لأن Apple ما تقبل تطبيق يجبر على الدخول وهو ما يحتاجه.
const GCOL=new Set(),GOPEN=new Set();let GALL=false;
// v66: الأقسام اللي فتحتوها تبقى مفتوحة المرة الجاية ('*' = كلها مفتوحة)
try{const g=localStorage.getItem('qatch-gopen');if(g==='*')GALL=true;else if(g)JSON.parse(g).forEach(k=>GOPEN.add(String(k)));}catch(e){}
function gopenSave(){try{if(!GALL)localStorage.setItem('qatch-gopen',JSON.stringify([...GOPEN].slice(0,40)));}catch(e){}}
const AUTH_SEEN='qatch-auth-seen',AUTH_SCHEME='com.qatchgame.app://auth';
const GATE={on:false,step:'start',phone:'',cc:'+968',busy:0,msg:'',bad:0,cfg:null};
const NATIVE=()=>!!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform());
function gateNeeded(){if(!WEB||!STORE||PREVIEW||SBS)return false;try{return !localStorage.getItem(AUTH_SEEN);}catch(e){return false;}}
GATE.on=MODE()==='tv'&&gateNeeded();
function gateDone(){try{localStorage.setItem(AUTH_SEEN,'1');}catch(e){}GATE.on=false;GATE.step='start';GATE.msg='';}
async function authCfg(){if(GATE.cfg)return GATE.cfg;try{const r=await fetch(SUPA_URL+'/auth/v1/settings',{headers:{apikey:SUPA_KEY}});if(r.ok){const j=await r.json();GATE.cfg={google:!!(j.external&&j.external.google),apple:!!(j.external&&j.external.apple),phone:!!(j.external&&j.external.phone)};}}catch(e){}return GATE.cfg;}
const PNAME={google:'Google',apple:'Apple',phone:'رقم الجوال'};
async function authOff(p){const c=await authCfg();if(c&&!c[p]){GATE.msg='الدخول بـ'+PNAME[p]+' مب مفعّل للحين. جرّب طريقة ثانية، أو العب بدون حساب.';GATE.bad=1;render();return true;}return false;}
async function oauthStart(p){if(GATE.busy)return;if(await authOff(p))return;
 const back=NATIVE()?AUTH_SCHEME:location.origin+location.pathname+location.search,u=SUPA_URL+'/auth/v1/authorize?provider='+p+'&redirect_to='+encodeURIComponent(back);
 const B=CAPN().Browser;if(NATIVE()&&B){try{await B.open({url:u,presentationStyle:'popover'});}catch(e){}}else location.href=u;}
async function authFromHash(h){const q=new URLSearchParams(String(h||'').replace(/^#/,''));
 if(q.get('error')||q.get('error_description'))return {err:'ما كمل الدخول. جرّب مرة ثانية.'};
 const at=q.get('access_token');if(!at)return null;let user=null;
 try{const r=await fetch(SUPA_URL+'/auth/v1/user',{headers:{apikey:SUPA_KEY,Authorization:'Bearer '+at}});if(r.ok)user=await r.json();}catch(e){}
 // v66: نحفظ رمز Apple عشان نلغيه عند حذف الحساب (شرط Apple 5.1.1)
 try{const prt=q.get('provider_refresh_token')||q.get('provider_token');const prov=user&&user.app_metadata&&user.app_metadata.provider;if(prt&&prov==='apple')localStorage.setItem('qatch-apple-rt',JSON.stringify({t:prt,k:q.get('provider_refresh_token')?'refresh_token':'access_token'}));}catch(e){}
 sbSetSession({access_token:at,refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in')||3600,expires_at:+q.get('expires_at')||0,user});
 if(q.get('type')==='recovery'){ACC.open=1;ACC.newpw=1;ACC.msg='';}return {ok:1};}
async function authAfter(){gateDone();ACC.msg='';ACC.games=null;render();await accLoad();isOwn=await sbIsAdmin();render();}
function authBack(r){if(r&&r.ok)authAfter();else if(r&&r.err){if(!SBS)GATE.on=true;GATE.msg=r.err;GATE.bad=1;render();}}
// رجوع من Google أو Apple: في الموقع التوكن يجي في الرابط، وفي التطبيق يجي عن طريق رابط التطبيق
if(WEB&&/(^|[#&])(access_token|error_description)=/.test(location.hash)){const h=location.hash;try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}authFromHash(h).then(authBack);}
try{const A=CAPN().App;if(A&&A.addListener)A.addListener('appUrlOpen',ev=>{const u=String(ev&&ev.url||'');if(u.indexOf(AUTH_SCHEME)!==0)return;const B=CAPN().Browser;if(B&&B.close)B.close().catch(()=>{});const i=u.indexOf('#');authFromHash(i>=0?u.slice(i):'').then(authBack);});}catch(e){}

// رقم الجوال
const CCS=[['+968','عُمان'],['+971','الإمارات'],['+966','السعودية'],['+965','الكويت'],['+974','قطر'],['+973','البحرين']];
function normPhone(cc,n){const c=String(cc||'+968').replace(/\D/g,'');let d=String(n||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g,'').replace(/^00/,'');if(d.startsWith(c)&&d.length>=c.length+7)d=d.slice(c.length);d=d.replace(/^0+/,'');return d.length>=7&&d.length<=12?'+'+c+d:'';}
async function authPost(path,body){let r;try{r=await fetch(SUPA_URL+path,{method:'POST',headers:{apikey:SUPA_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});}catch(e){return {err:'ما فيه اتصال. تأكد من الإنترنت.'};}
 let j={};try{j=await r.json();}catch(e){}if(r.ok)return {ok:1,j};
 const m=String(j.msg||j.message||j.error_description||j.error||'').toLowerCase();
 if(r.status===429||/rate|seconds/.test(m))return {err:'استنى شوي قبل لا تطلب رمز ثاني.'};
 if(/provider|disabled|unsupported/.test(m))return {err:'الدخول برقم الجوال مب مفعّل للحين. جرّب طريقة ثانية.'};
 if(/expired|invalid|token/.test(m))return {err:'الرمز غلط أو خلص وقته. تأكد منه أو اطلب رمز جديد.'};
 return {err:'ما قدرنا نكمّل الحين. جرّب مرة ثانية.'};}
async function phoneSend(f){if(GATE.busy)return;const cc=f?String(f.elements.cc.value):GATE.cc,ph=f?normPhone(cc,f.elements.ph.value):GATE.phone;
 if(!ph){GATE.msg='اكتب رقم جوال صحيح.';GATE.bad=1;render();return;}
 GATE.cc=cc;GATE.phone=ph;GATE.busy=1;GATE.msg='';render();const r=await authPost('/auth/v1/otp',{phone:ph,create_user:true});GATE.busy=0;
 if(r.err){GATE.msg=r.err;GATE.bad=1;render();return;}GATE.step='code';GATE.msg='';render();setTimeout(()=>{const i=document.querySelector('#otpf [name=code]');if(i)i.focus();},60);}
async function phoneVerify(f){if(GATE.busy)return;const code=String(f.elements.code.value||'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g,'');
 if(code.length<6){GATE.msg='الرمز 6 أرقام.';GATE.bad=1;render();return;}
 GATE.busy=1;GATE.msg='';render();const r=await authPost('/auth/v1/verify',{type:'sms',phone:GATE.phone,token:code});GATE.busy=0;
 if(r.err||!r.j||!r.j.access_token){GATE.msg=r.err||'ما قدرنا نتأكد من الرمز.';GATE.bad=1;render();return;}
 sbSetSession(r.j);authAfter();}

const APPLE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M16.4 12.7c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.9-3.1-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3.1.7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.7zM14.1 5.6c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3z"/></svg>';
const GOOGLE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>';
const PHONE_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
// v83: نسخة المتاجر: سؤال عمر محايد قبل الحساب (سياسة العائلات في Google Play وCOPPA). أقل من 13: يلعبون بدون حساب، وما نجمع منهم أي بيانات.
const AGEK='qatch-age';
function ageGet(){try{return localStorage.getItem(AGEK)||'';}catch(e){return '';}}
function ageView(){return `<div class="gage" role="group" aria-labelledby="gageh"><p class="glab" id="gageh">كم عمرك؟</p><div class="gagebtns"><button type="button" class="btn ghost gbtn" data-act="ageset" data-v="u13">أقل من 13 سنة</button><button type="button" class="btn ghost gbtn" data-act="ageset" data-v="13">13 سنة أو أكثر</button></div></div>`;}
// v89: نعرض بس طرق الدخول المفعّلة في Supabase (من /auth/v1/settings)، والإيميل دايم موجود
function provBtns(){const c=GATE.cfg;const all=[['apple','gapple',APPLE_SVG,'المتابعة مع Apple'],['google','ggoogle',GOOGLE_SVG,'المتابعة مع Google'],['phone','gphonebtn',PHONE_SVG,'المتابعة برقم الجوال']];
 if(!c){if(!GATE.cfgq){GATE.cfgq=1;authCfg().then(x=>{if(x)render();});}return [];}return all.filter(a=>c[a[0]]);}
const MAIL_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
function authOptions(inAcc){
 if(STORE&&!SBS){const ag=ageGet();if(!ag)return ageView();if(ag==='u13')return `<p class="gnote gkid">تقدرون تلعبون كل الألعاب بدون حساب. اطلبوا من أحد الكبار لو تبون تشترون شي.</p>`;}
 if(GATE.step==='phone')return `<form id="phf" class="gform" autocomplete="on"><label class="glab" for="ph">رقم جوالك</label><div class="gphone" dir="ltr"><select name="cc" class="ain" aria-label="رمز الدولة">${CCS.map(([c,n])=>`<option value="${c}"${c===GATE.cc?' selected':''}>${n} ${c}</option>`).join('')}</select><input id="ph" name="ph" class="ain" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="9xxxxxxx" required value="${esc(GATE.phone?GATE.phone.replace(GATE.cc,''):'')}"></div><p class="gnote">بنرسل لك رمز من 6 أرقام في رسالة نصية.</p><button type="submit" class="btn go gbtn"${GATE.busy?' disabled':''}>${GATE.busy?'نرسل…':'أرسل الرمز'}</button><button type="button" class="alink gback" data-act="gback">رجوع</button></form>`;
 if(GATE.step==='code')return `<form id="otpf" class="gform" autocomplete="on"><label class="glab" for="otp">اكتب الرمز اللي وصلك على <bdi dir="ltr"><b>${esc(GATE.phone)}</b></bdi></label><input id="otp" name="code" class="ain gotp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9٠-٩]{6}" placeholder="••••••" dir="ltr" required><button type="submit" class="btn go gbtn"${GATE.busy?' disabled':''}>${GATE.busy?'نتأكد…':'تأكيد'}</button><p class="grow"><button type="button" class="alink" data-act="gresend"${GATE.busy?' disabled':''}>أرسل الرمز مرة ثانية</button> · <button type="button" class="alink" data-act="gphone">غيّر الرقم</button></p></form>`;
 if(GATE.step==='email'&&!inAcc)return `${emailForm('<button type="button" class="btn ghost" data-act="gback">رجوع</button>')}${ACC.msg?`<p class="${ACC.bad?'timeup':'anote'} gmsg" role="alert">${esc(ACC.msg)}</p>`:''}`;
 const pb=provBtns().map(([p,cls,svg,t])=>`<button type="button" class="gbtn ${cls}" data-act="${p==='phone'?'gphone':cls}">${svg}<span>${t}</span></button>`).join('');
 return `<div class="gopts">${pb}${inAcc?'':`<button type="button" class="gbtn gmailbtn" data-act="gemail">${MAIL_SVG}<span>المتابعة بالإيميل</span></button>`}</div>`;}
function gateMsg(){return GATE.msg?`<p class="${GATE.bad?'timeup':'anote'} gmsg" role="alert">${esc(GATE.msg)}</p>`:'';}
function gateView(){return `<main class="gate" aria-labelledby="gth"><div class="gcard"><div class="qbrand"><span class="qicon" aria-hidden="true"><b>QA</b></span><h1 class="logo qwm" id="gth" aria-label="QAtch"><span>QA</span>tch</h1></div>
 <p class="gsub">${STORE&&ageGet()==='u13'?'أهلًا فيكم! اختاروا لعبتكم وابدأوا.':STORE?'سجّل دخولك عشان ينحفظ سجل ألعابك على كل أجهزتك. المشتريات داخل التطبيق تنحفظ في جهازك وترجع لو حدّثت التطبيق.':'سجّل دخولك عشان تنحفظ ألعابك ومشترياتك على كل أجهزتك.'}</p>${authOptions()}${gateMsg()}
 <button type="button" class="gskip" data-act="gskip">العب بدون حساب</button>
 <p class="gfoot">بالدخول توافق على <a href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a> و<a href="${isIOSApp()?'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/':'terms.html'}" target="_blank" rel="noopener">شروط الاستخدام</a>.</p></div></main>`;}

// v40: لعبة التجربة (نفس الفئات ونفس الأسئلة عند الكل) والباقات (تختارون فئاتكم، والأسئلة جديدة كل مرة وما تتكرر)
const PASSK='qatch-pass',HOUR=3600e3;
const TRIAL0=(()=>{const tz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){return '';}})();const m={'Asia/Riyadh':'ksac','Asia/Kuwait':'kwc','Asia/Dubai':'uaec','Asia/Qatar':'qatc','Asia/Bahrain':'bahc'};return [!tz||tz==='Asia/Muscat'?'om':m[tz]||'gcc','foot','food','geo','sci','riddle'];})();
function passGet(){try{const o=JSON.parse(localStorage.getItem(PASSK)||'{}');return o&&typeof o==='object'?o:{};}catch(e){return {};}}
function passSet(o){try{localStorage.setItem(PASSK,JSON.stringify(Object.assign(passGet(),o)));}catch(e){}natPut('qatch-pass');}
function passUntil(){const p=passGet();return Math.max(+p.until||0,+p.srv||0);}
function trialCats(){const ok=id=>byId[id]&&!byId[id].hidden&&!fdCat(id)&&id!=='fdg';const pref=(S&&S.kids?KTRIAL:[]).concat(Array.isArray(TRIAL_CFG)?TRIAL_CFG:[]).concat(TRIAL0).filter((id,i,a)=>ok(id)&&a.indexOf(id)===i);
 return pref.concat(CATS.filter(c=>ok(c.id)&&!c.emo&&!c.media&&!pref.includes(c.id)).map(c=>c.id)).slice(0,6);}
function passTxt(t){const d=new Date(t);return d.toLocaleDateString('ar-OM-u-nu-latn',{day:'numeric',month:'long'})+'، الساعة '+d.toLocaleTimeString('ar-OM-u-nu-latn',{hour:'numeric',minute:'2-digit'});}
// باقة السهرة: رصيد يُستهلك؛ كل شراء يضيف 24 ساعة لعب بدون حد
const PLAN={night:'qatch_night',month:'qatch_monthly'};
// v42: متجر الألعاب: باقات بعدد الألعاب (1، 2، 5، 10) وسهرة بدون حد، وخانة كود (خصم أو ألعاب)، و«ادفع الآن»
const PW={open:0,msg:'',bad:0,busy:'',sel:'g5',disc:null,why:0};
const CREDK='qatch-credits';let SRVC=0;
const BUNDLES=[{k:'g10',n:10,pid:'qatch_games_10',c:'b10',best:1},{k:'g5',n:5,pid:'qatch_games_5',c:'b5'},{k:'g2',n:2,pid:'qatch_games_2',c:'b2'},{k:'g1',n:1,pid:'qatch_games_1',c:'b1'},{k:'night',n:0,pid:PLAN.night,c:'bnt'}];
function credGet(){try{const o=JSON.parse(localStorage.getItem(CREDK)||'{}');return o&&typeof o==='object'?o:{};}catch(e){return {};}}
function credSet(o){try{localStorage.setItem(CREDK,JSON.stringify(Object.assign(credGet(),o)));}catch(e){}natPut('qatch-credits');}
// v66: داخل التطبيق، iOS ممكن يمسح localStorage. ننسخ الرصيد والسهرة والمجانية في Preferences ونرجّعها لو انمسحت
function natPut(k){try{const P=CAPN().Preferences;if(P&&P.set)P.set({key:k,value:localStorage.getItem(k)||''}).catch(()=>{});}catch(e){}}
async function natRestore(){let P;try{P=CAPN().Preferences;}catch(e){}if(!P||!P.get)return;let ch=0;for(const k of ['qatch-credits','qatch-pass','qatch-free1','qatch-age']){try{const r=await P.get({key:k});if(r&&r.value&&!localStorage.getItem(k)){localStorage.setItem(k,r.value);ch=1;}else if(!(r&&r.value)&&localStorage.getItem(k))natPut(k);}catch(e){}}if(ch)try{render();}catch(e){}}
setTimeout(()=>{try{natRestore();}catch(e){}},0);
function credits(){return Math.max(0,+credGet().n||0)+(SBS?Math.max(0,SRVC):0);}
function passOn(){return passUntil()>Date.now()||subOn();}
function subOn(){const st=iapSt();try{return !!(STORE&&st&&IAP.reg[PLAN.month]&&st.owned(PLAN.month));}catch(e){return false;}}
function freeAll(){return !WEB||PREVIEW||isOwn===true;}
function paid(){return freeAll()||passOn()||credits()>0;}
// v53: أول لعبة مجانية يختارون فيها اللي يبونه، وبعدها لازم باقة
const FREEK='qatch-free1';
function freeLeft(){if(freeAll())return false;if(FREE_OFF)return false;try{return !localStorage.getItem(FREEK);}catch(e){return true;}}
function canPlay(){return paid()||freeLeft();}
function useFree(){try{localStorage.setItem(FREEK,String(Date.now()));}catch(e){}natPut('qatch-free1');}
function openWhy(){PW.open=1;PW.why=1;PW.msg='';PW.bad=0;iapSetup();render();}
function grantGames(n,tx){const c=credGet(),seen=Array.isArray(c.tx)?c.tx:[];if(tx&&seen.includes(tx))return false;credSet({n:Math.max(0,+c.n||0)+n,tx:seen.concat(tx?[tx]:[]).slice(-40)});return true;}
function grantNight(tx){const p=passGet(),seen=Array.isArray(p.tx)?p.tx:[];if(tx&&seen.includes(tx))return false;passSet({until:Math.max(Date.now(),passUntil())+24*HOUR,tx:seen.concat(tx?[tx]:[]).slice(-30)});return true;}
// تبدأ لعبة مدفوعة: لو ما فيه سهرة شغّالة نخصم لعبة من الرصيد (رصيد الجهاز أول، وبعدها رصيد الحساب)
function spendGame(){if(freeAll()||passOn())return true;const c=credGet();if((+c.n||0)>0){credSet({n:c.n-1});return true;}
 if(SBS&&SRVC>0){SRVC--;sbFetch('/rest/v1/rpc/use_credit',{method:'POST',body:'{}'}).then(v=>{if(typeof v==='number'&&v>=0)SRVC=v;}).catch(()=>{});return true;}return false;}
const fmtOMR=v=>(Math.round(v*1000)/1000).toLocaleString('en',{maximumFractionDigits:3});
// v91: أسعار الموقع بالدولار عشان تطابق Paddle، ومعها تقريبًا بعملة البلد
const money=v=>{const r=Math.round((+v||0)*100)/100;return '$'+(Number.isInteger(r)?String(r):r.toFixed(2));};
// v70: كل طلب من الموقع ينحفظ في جدول orders عشان يطلع في «الطلبات» بمركز التحكم
function orderLog(ref,kind,b,price,note){if(!WEB||STORE||PREVIEW)return;try{sbFetch('/rest/v1/orders',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({ref:String(ref).slice(0,20),kind,item:b.k,price:Math.round((+price||0)*1000)/1000,note:cmsTxt(String(note||'')+(SBS&&SBS.email?(note?' · ':'')+'حساب: '+SBS.email:''),300)||null})}).catch(()=>{});}catch(e){}}
function bName(b){return b.k==='night'?'سهرة بدون حد':b.n===1?'لعبة واحدة':b.n===2?'لعبتين':b.n+' ألعاب';}
function bSub(b){if(STORE)return b.k==='night'?'24 ساعة، العبوا قد ما تبون':b.n>1?b.n+' ألعاب، تستخدمونها وقت ما تبون':'لعبة وحدة';const t=b.k==='night'?'24 ساعة، العبوا قد ما تبون':b.n>1?money(PRICES[b.k]/b.n)+' للعبة':'جرّبوا الباقة';const l=locPrice(PRICES[b.k]||0);return l?t+' · الباقة كلها تقريبًا '+l:t;}
function bPrice(b){if(STORE){const p=IAP.prods[b.pid];return p&&p.price?p.price:'';}return money(PRICES[b.k]||0);}
// v47: الأسعار بالريال العُماني؛ لغير عُمان نوضّح العملة
const TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){return '';}})(),INOM=!TZ||TZ==='Asia/Muscat';
// v91: الأسعار بالدولار، والتقريب بعملة البلد (أسعار الربط الثابتة مقابل الدولار)
const LOCC={'Asia/Muscat':[0.3845,'ر.ع.'],'Asia/Riyadh':[3.75,'ر.س'],'Asia/Dubai':[3.6725,'د.إ'],'Asia/Qatar':[3.64,'ر.ق'],'Asia/Bahrain':[0.376,'د.ب'],'Asia/Kuwait':[0.307,'د.ك']}[TZ||'Asia/Muscat']||null;
function locPrice(usd){if(!LOCC||!(usd>0))return '';const v=usd*LOCC[0],r=v>=10?Math.round(v):Math.round(v*10)/10;return r+' '+LOCC[1];}
function bTotal(b){let v=PRICES[b.k]||0;const d=PW.disc;if(d&&!STORE)v=d.kind==='percent'?v*(1-d.value/100):Math.max(0,v-d.value);return v;}
function trialNote(){if(paid())return '';return freeLeft()?`<div class="trialbar" role="note"><div><b>لعبتكم الأولى علينا</b><span>العبوا لعبة كاملة ببلاش: طازة بالفئات اللي تختارونها، أو وش قالوا الناس؟، أو حروف. بعدها تقدرون تشترون ألعاب أو سهرة.</span></div><button type="button" class="btn ghost sm" data-act="pwopen">الباقات</button></div>`:`<div class="trialbar" role="note"><div><b>خلصت لعبتكم المجانية</b><span>عشان تلعبون مرة ثانية، اشتروا ألعاب أو سهرة بدون حد.</span></div><button type="button" class="btn go sm" data-act="pwopen">اشتروا ألعاب</button></div>`;}
function passChip(){if(!WEB||freeAll())return '';const u=passUntil();if(u>Date.now())return `<p class="passchip">السهرة شغّالة لين ${esc(passTxt(u))}</p>`;const n=credits();return n?`<p class="passchip">رصيدكم ${n===1?'لعبة وحدة':n===2?'لعبتين':n+' ألعاب'}. كل لعبة تبدأونها تنخصم من الرصيد.</p>`:'';}
function isIOSApp(){try{return !!(window.Capacitor&&Capacitor.getPlatform&&Capacitor.getPlatform()==='ios');}catch(e){return false;}}
function balChip(){if(!WEB||PREVIEW||freeAll())return '';const u=passUntil(),n=credits();
 return `<button type="button" class="qbal${n||u>Date.now()?' on':''}" data-act="pwopen" aria-label="رصيد الألعاب، اشتروا ألعاب">${icon('game')}<b>${u>Date.now()?'سهرة':!n&&freeLeft()?'1':n}</b><span>${u>Date.now()?'شغّالة':!n&&freeLeft()?'مجانية':n===1?'لعبة':'ألعاب'}</span><em>+</em></button>`;}
const GF={open:0,tab:'give',sel:'g2',msg:'',bad:0,busy:0},GIFTK='qatch-gifts';
const CRED={open:0},MAILS={open:0,msg:''};
function mailView(){const su=encodeURIComponent('QAtch: '),gm='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(SUPMAIL)+'&su='+su;
 return `<div class="ov sheetov" role="dialog" aria-modal="true" aria-labelledby="mlh"><div class="sheet shop mailsh"><button type="button" class="x" data-act="mailx" aria-label="سكّروا">✕</button><h2 id="mlh">راسلونا بالإيميل</h2>
 <p class="mladdr" dir="ltr">${SUPMAIL}</p>
 <div class="mlbtns"><a class="btn go" href="mailto:${SUPMAIL}?subject=${su}" target="_top">افتحوه في تطبيق البريد</a><a class="btn ghost" href="${gm}" target="_blank" rel="noopener">افتحوه في Gmail</a><button type="button" class="btn ghost" data-act="mailcopy">انسخوا الإيميل</button></div>
 <p class="aimsg" role="status">${MAILS.msg}</p><p class="sub">نرد عليكم بأسرع وقت. وللرد الأسرع، راسلونا واتساب.</p></div></div>`;}
function credView(){const W=wimgs(),rows=Object.keys(W).filter(id=>wikOk(W[id].u)&&W[id].f&&byId[id]).map(id=>`<li><b>${byId[id].n}</b>: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(W[id].f)}" target="_blank" rel="noopener" dir="ltr">${esc(W[id].f.replace(/_/g,' '))}</a></li>`).join('');
 return `<div class="ov sheetov" role="dialog" aria-modal="true" aria-labelledby="crh"><div class="sheet shop cred"><button type="button" class="x" data-act="credx" aria-label="سكّروا">✕</button><h2 id="crh">مصادر الصور</h2><p class="sub">صور الفئات من <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">ويكيميديا كومنز</a>، وكلها برخص حرّة (مثل CC BY-SA). اسم المصوّر ورخصة كل صورة في صفحتها. الرسمات بالإيموجي من خطوط الجهاز نفسه.</p>${rows?`<ul class="credl">${rows}</ul>`:'<p class="sub">ما انحملت صور للحين.</p>'}</div></div>`;}
function giftList(){try{const L=JSON.parse(localStorage.getItem(GIFTK)||'[]');return Array.isArray(L)?L.filter(g=>g&&typeof g.ref==='string').slice(0,30):[];}catch(e){return [];}}
function giftSave(L){try{localStorage.setItem(GIFTK,JSON.stringify(L.slice(0,30)));}catch(e){}}
// v64: عرض وسائل المساعدة في الصفحة الرئيسية
const LCOL={hint:'#3d6fd8',dbl:'#c9922f',time:'#2f8f86',swap:'#7a54d6',two:'#4f8a3a',pit:'#a0643a',trap:'#c4a020',call:'#2e7d4f',ggl:'#2f5fa8',gam:'#b3264a',jail:'#4a4a52'};
function lifeBand(){return `<section class="qsec lifeband" aria-labelledby="lbh"><div class="lbtx"><h2 id="lbh">وسائل <span>المساعدة</span></h2><p>كل فريق يختار ${LDEF.length} وسائل من ${LIFE.length} قبل اللعبة. استخدموها صح، وقلبوا النتيجة!</p></div><div class="lbgrid">${LIFE.map(l=>`<div class="lbc" style="--lc:${LCOL[l.k]||'#555'}"><span class="lbi" aria-hidden="true">${icon(l.k)}</span><div><b>${l.b}</b><small>${LD[l.k]||''}</small></div></div>`).join('')}</div></section>`;}
function giftBand(){return `<section class="qsec giftband" aria-labelledby="gfh"><div class="gfart" aria-hidden="true"><span class="gfbox"><b>🎁</b></span><i></i><i></i><i></i></div><div class="gftx"><h2 id="gfh">اهدوا أحبابكم</h2><p>اشتروا كود ألعاب وارسلوه لأي أحد تحبونه: عيد، تخرّج، أو بس عشان تسهرون مع بعض.</p><div class="row"><button type="button" class="btn go" data-act="giftopen">${icon('gift')}قسم الهدايا</button><button type="button" class="btn ghost" data-act="giftopen" data-tab="take">عندي كود هدية</button></div></div></section>`;}
function giftView(){if(!GF.open)return '';const L=giftList(),t=GF.tab;
 const tabs=`<div class="gftabs" role="tablist">${[['give','اهدوا ألعاب'],['take','استلموا هديتكم'],['mine','هداياي'+(L.length?' ('+L.length+')':'')]].map(([k,n])=>`<button type="button" role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-act="gftab" data-tab="${k}">${n}</button>`).join('')}</div>`;
 let body='';
 if(t==='give'){const b=BUNDLES.find(x=>x.k===GF.sel)||BUNDLES[2];
  body=`<p class="sub">اختاروا الهدية، واكتبوا اسم اللي بتهدونه ورسالة قصيرة لو تبون. بعد الدفع نرسل لكم <b>كود الهدية</b>، وترسلونه له؛ يكتبه في «استلموا هديتكم» وتنضاف الألعاب عنده.</p>
  <div class="bundles gfb" role="radiogroup" aria-label="الهدية">${['g1','g2','g5','g10','night'].map(k=>BUNDLES.find(x=>x.k===k)).filter(Boolean).concat(BUNDLES.filter(x=>!['g1','g2','g5','g10','night'].includes(x.k))).map(x=>(x.k==='night'?'<p class="bor" aria-hidden="true"><span>أو</span></p>':'')+`<button type="button" role="radio" aria-checked="${x.k===b.k}" class="bund ${x.c}${x.k===b.k?' on':''}" data-act="gfsel" data-k="${x.k}"><span class="bn"><b>${bName(x)}</b></span><b dir="ltr">${money(PRICES[x.k]||0)}</b></button>`).join('')}</div>
  <label class="fld">اسم اللي بتهدونه (اختياري)<input id="gfto" maxlength="30" autocomplete="off" placeholder="مثلًا: أم خالد"></label>
  <label class="fld">رسالة الهدية (اختياري)<input id="gfmsg" maxlength="80" autocomplete="off" placeholder="مثلًا: عيدكم مبارك، والعبوها بالعيد!"></label>
  <button type="button" class="shpay gfpay" data-act="gfbuy"${GF.busy?' disabled':''}><span>اطلبوا الهدية</span><b dir="ltr">${money(PRICES[b.k]||0)}</b></button>
  <p class="shwa">الطلب ينفتح في واتساب برقم طلب، ونرد عليكم بطريقة الدفع. الهدية تنحفظ في «هداياي».</p>`;}
 else if(t==='take')body=`<p class="sub">وصلكم كود هدية؟ اكتبوه هني وتنضاف لكم الألعاب على هذا الجهاز${SBS&&SBS.email?' وحسابكم':''}.</p>
  <form class="gfform" id="gftake"><label class="fld">كود الهدية<input name="code" maxlength="24" autocomplete="off" autocapitalize="characters" dir="ltr" placeholder="QATCH-XXXX"></label><button type="submit" class="btn go"${GF.busy?' disabled':''}>${GF.busy?'لحظة…':'فعّلوا الهدية'}</button></form>`;
 else body=L.length?`<ul class="gflist">${L.map(g=>`<li><div><b>${esc(g.name)}</b>${g.to?' لـ '+esc(g.to):''}<small dir="ltr">${esc(g.ref)}</small></div><label class="fld">الكود اللي وصلكم<input data-gfcode="${esc(g.ref)}" value="${esc(g.code||'')}" maxlength="24" dir="ltr" autocomplete="off" placeholder="بعد الدفع"></label><div class="row"><button type="button" class="btn go sm" data-act="gfcopy" data-ref="${esc(g.ref)}">انسخوا رسالة الهدية</button><button type="button" class="btn ghost sm" data-act="gfdel" data-ref="${esc(g.ref)}">احذفوها</button></div></li>`).join('')}</ul>`:`<p class="sub">ما طلبتوا هدايا للحين من هذا الجهاز.</p><button type="button" class="btn go" data-act="gftab" data-tab="give">اهدوا ألعاب</button>`;
 return `<div class="ov sheetov" role="dialog" aria-modal="true" aria-labelledby="gfth"><div class="sheet shop gift"><button type="button" class="x" data-act="gfx" aria-label="سكّروا">✕</button><div class="gfhead">${icon('gift')}<h2 id="gfth">قسم الهدايا</h2></div>${tabs}${body}<p class="aimsg${GF.bad?' bad':''}" role="status">${GF.msg}</p></div></div>`;}
function giftBuy(){const b=BUNDLES.find(x=>x.k===GF.sel);if(!b)return;const to=((document.getElementById('gfto')||{}).value||'').trim().slice(0,30),msg=((document.getElementById('gfmsg')||{}).value||'').trim().slice(0,80);
 const ref='G'+Date.now().toString(36).toUpperCase().slice(-6),txt=`السلام عليكم، أبي أشتري «${bName(b)}» هدية في QAtch بـ ${money(PRICES[b.k]||0)} رقم الطلب: ${ref}${to?'. الهدية لـ '+to:''}`;
 giftSave([{ref:ref,k:b.k,name:bName(b),to:to,msg:msg,at:Date.now(),code:''}].concat(giftList()));
 orderLog(ref,'gift',b,PRICES[b.k]||0,to?'الهدية لـ '+to:'');
 const sup=String(BRAND.sup||'');if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(sup)){const u=new URL(sup);u.searchParams.set('text',txt);window.open(u.toString(),'_blank','noopener');}else if(sup)window.open(sup,'_blank','noopener');
 GF.tab='mine';GF.msg='فتحنا لكم الواتساب برسالة الطلب. لما يوصلكم الكود اكتبوه هني، وانسخوا رسالة الهدية وارسلوها.';GF.bad=0;render();}
function giftCopy(ref){const L=giftList(),g=L.find(x=>x.ref===ref);if(!g)return;if(!g.code){GF.msg='اكتبوا الكود اللي وصلكم أول.';GF.bad=1;render();return;}
 const url=(hostBase?String(hostBase()).replace(/host\.html$/,''):'https://qatch1.app/');
 const txt=`${g.to?g.to+'، ':''}وصلتك هدية من QAtch: ${g.name} 🎁${g.msg?'\n'+g.msg:''}\nافتح ${url} واضغط «عندي كود هدية» واكتب الكود: ${g.code}`;
 const done=()=>{GF.msg='انتسخت رسالة الهدية. ارسلوها في الواتساب أو أي مكان.';GF.bad=0;render();};
 if(navigator.share){navigator.share({text:txt}).then(done).catch(()=>{});return;}
 try{navigator.clipboard.writeText(txt).then(done,()=>{GF.msg=txt;GF.bad=0;render();});}catch(e){GF.msg=txt;GF.bad=0;render();}}
async function giftRedeem(code){code=String(code||'').trim().toUpperCase();if(code.length<4){GF.msg='اكتبوا الكود كامل.';GF.bad=1;render();return;}
 GF.busy=1;GF.msg='';render();let r=null;try{r=await sbFetch('/rest/v1/rpc/redeem_code_v3',{method:'POST',body:JSON.stringify({p_code:code})});}catch(e){r=e&&e.message==='rate_limited'?'limit':undefined;}GF.busy=0;
 if(r==='limit'){GF.msg='محاولات كثيرة. انتظروا دقيقة وجرّبوا مرة ثانية.';GF.bad=1;render();return;}
 if(r===undefined){GF.msg='ما فيه اتصال الحين، أو الكود مب صحيح. جرّبوا مرة ثانية.';GF.bad=1;render();return;}
 if(!r){GF.msg='الكود مب صحيح، أو انستخدم قبل.';GF.bad=1;render();return;}
 GF.msg='🎁 '+(codeApply(r)||'انضافت الهدية.');GF.bad=0;render();}
function pwView(){if(!PW.open)return '';if(PW.why){
 return `<div class="ov sheet" role="dialog" aria-modal="true" aria-label="خلصت لعبتكم المجانية"><div class="card aed shop trialwhy"><h2>خلصت لعبتكم المجانية</h2><p class="twl">إن شاء الله استانستوا! عشان تلعبون مرة ثانية، اختاروا باقة: لعبة وحدة، أو أكثر، أو سهرة بدون حد.</p><p class="twl">وتحدي اليوم يظل ببلاش كل يوم.</p><div class="twb"><button type="button" class="btn go" data-act="pwshow">شوفوا الباقات</button><button type="button" class="btn ghost" data-act="pwx">بعدين</button></div></div></div>`;}
const st=iapSt(),b=BUNDLES.find(x=>x.k===PW.sel)||BUNDLES[1],tot=bTotal(b),u=passUntil(),n=credits();
 return `<div class="ov sheet" role="dialog" aria-modal="true" aria-label="اشتروا ألعاب"><div class="card aed shop"><div class="shh"><h2>اشتروا ألعاب</h2><button type="button" class="btn ghost sm" data-act="pwx" aria-label="سكّروا">✕ سكّروا</button></div>
 ${u>Date.now()||n?`<p class="anote">${u>Date.now()?'السهرة شغّالة لين '+esc(passTxt(u))+'.':'رصيدكم الحين: '+n+(n===1?' لعبة':' ألعاب')+'.'}</p>`:''}
 <p class="shwhat">اللعبة الوحدة = لوحة كاملة في أي لعبة من الأربع، وأسئلتها جديدة ما تكررت عليكم.${!STORE?' الأسعار بالدولار الأمريكي'+(LOCC?'، واللي بعملتكم تقريبي.':'.'):''}</p>
 <div class="bundles" role="radiogroup" aria-label="الباقات">${['g1','g2','g5','g10','night'].map(k=>BUNDLES.find(x=>x.k===k)).filter(Boolean).concat(BUNDLES.filter(x=>!['g1','g2','g5','g10','night'].includes(x.k))).map(x=>(x.k==='night'?'<p class="bor" aria-hidden="true"><span>أو</span></p>':'')+`<button type="button" class="bund ${x.c}${x.k===PW.sel?' on':''}" role="radio" aria-checked="${x.k===PW.sel}" data-act="pwsel" data-k="${x.k}"><span class="bn"><b>${bName(x)}</b><small>${bSub(x)}</small></span>${x.best?'<em>الأوفر</em>':''}<span class="bp" dir="ltr">${esc(bPrice(x))}</span></button>`).join('')}</div>
 ${STORE?'':`<form id="pwcodef" class="shcode" autocomplete="off"><input name="code" class="ain ltr" maxlength="16" placeholder="كود خصم أو كود ألعاب" aria-label="كود خصم أو كود ألعاب" autocapitalize="characters" value="${PW.disc?esc(PW.disc.code):''}"><button type="submit" class="btn ghost"${PW.busy?' disabled':''}>${PW.busy==='code'?'لحظة…':'أضف'}</button></form>${PW.disc?`<p class="shdisc">كود <b dir="ltr">${esc(PW.disc.code)}</b>: خصم ${PW.disc.kind==='percent'?fmtOMR(PW.disc.value)+'%':money(PW.disc.value)} <button type="button" class="alink" data-act="pwnodisc">شيلوه</button></p>`:''}`}
 ${PW.msg?`<p class="${PW.bad?'timeup':'anote'}" role="alert">${esc(PW.msg)}</p>`:''}
 <button type="button" class="shpay" data-act="pwpay"${PW.busy||(STORE&&(!st||!IAP.ready))?' disabled':''}><span>${PW.busy==='pay'?'لحظة…':'ادفع الآن'}</span><b dir="ltr">${STORE?esc(bPrice(b)||'…'):(PW.disc&&tot<(PRICES[b.k]||0)?`<s>${money(PRICES[b.k])}</s> `:'')+money(tot)}</b></button>
 ${!STORE&&!paddleOn(b)?'<p class="shwa">«ادفع الآن» يفتح لكم طلب جاهز في واتساب، ونرسل لكم كود الألعاب تكتبونه هني.</p>':''}
 ${STORE&&!st?'<p class="timeup">الشراء يشتغل في تطبيق QAtch من App Store أو Google Play.</p>':''}
 ${STORE&&st?`<p class="shfoot"><button type="button" class="alink" data-act="pwrestore"${PW.busy?' disabled':''}>استرجعوا مشترياتكم</button> · <a class="alink" href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a> · <a class="alink" href="${isIOSApp()?'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/':'terms.html'}" target="_blank" rel="noopener">شروط الاستخدام</a></p>`:''}
 ${!STORE&&WEB?'<p class="shfoot">لو كنتوا داخلين بحسابكم، الألعاب تنحفظ فيه وتلعبونها من أي جهاز.</p>':''}</div></div>`;}
async function pwRedeem(code){code=String(code||'').trim().toUpperCase();if(code.length<3){PW.msg='اكتبوا الكود كامل.';PW.bad=1;render();return;}
 PW.busy='code';PW.msg='';render();let d=null;
 try{d=await sbFetch('/rest/v1/rpc/check_discount',{method:'POST',body:JSON.stringify({p_code:code})});}catch(e){d=undefined;}
 if(d&&d.ok){PW.busy='';PW.disc={code:d.code,kind:d.kind,value:+d.value};PW.msg='';PW.bad=0;render();return;}
 let r=null;try{r=code.length>=4?await sbFetch('/rest/v1/rpc/redeem_code_v3',{method:'POST',body:JSON.stringify({p_code:code})}):null;}catch(e){r=undefined;}PW.busy='';
 if(d===undefined&&r===undefined){PW.msg='ما فيه اتصال الحين. جرّبوا بعدين.';PW.bad=1;render();return;}
 if(!r){PW.msg=d&&d.why==='expired'?'الكود انتهى.':d&&d.why==='used'?'الكود خلص عدد استخدامه.':d&&d.why==='early'?'الكود للحين ما بدأ.':d&&d.why==='off'?'الكود موقوف.':d&&d.why==='limit'?'محاولات كثيرة. جرّب بعد ربع ساعة.':'الكود مب صحيح.';PW.bad=1;render();return;}
 PW.msg=codeApply(r)||'تم.';PW.bad=0;render();}
function codeApply(r){let m='';if(r&&r.again&&!(Array.isArray(r.cats)&&r.cats.length))return 'استخدمتوا هذا الكود من قبل في حسابكم، وما ينضاف مرة ثانية.';if(Array.isArray(r.cats)&&r.cats.length){const u=unlocked();r.cats.forEach(c=>{if(!u.includes(c))u.push(c);});try{localStorage.setItem(UNK,JSON.stringify(u));}catch(e){}cmsApply();m='انفتحت لكم '+r.cats.length+' فئة. ';}
 if(+r.games>0){if(r.saved&&typeof r.credits==='number')SRVC=r.credits;else grantGames(+r.games);m+='انضاف لرصيدكم '+(r.games==1?'لعبة وحدة':r.games==2?'لعبتين':r.games+' ألعاب')+'. ';}
 if(+r.pass_hours>0){const t=r.until?Date.parse(r.until):Date.now()+r.pass_hours*HOUR;passSet({srv:Math.max(+passGet().srv||0,t)});m+='الباقة شغّالة لين '+passTxt(passUntil())+'.';}return m.trim();}
// v74: الدفع بالبطاقة عن طريق Paddle (الموقع بس، مو التطبيق). الألعاب تنضاف من السيرفر (paddle-webhook) بعد ما يأكد Paddle الدفع.
let PDL={st:'',p:null,base:null,t:0};
// v88: نسخة التجربة (Sandbox) تشتغل بس على جهاز فتح ?paddletest=1 (وتنطفي بـ ?paddletest=0)، عشان الزوار ما يشترون ببطاقات التجربة
function paddleTest(){try{const q=new URLSearchParams(location.search).get('paddletest');if(q==='1')localStorage.setItem('qatch-paddle-test','1');else if(q==='0')localStorage.removeItem('qatch-paddle-test');return localStorage.getItem('qatch-paddle-test')==='1';}catch(e){return false;}}
const PTEST=paddleTest();
const paddleOn=b=>WEB&&!STORE&&!PREVIEW&&PADDLE.on&&!!PADDLE.token&&(PADDLE.env==='production'||PTEST)&&!!(b&&PADDLE.prices[b.k]);
function paddleLoad(){if(window.Paddle&&window.Paddle.Checkout)return Promise.resolve(window.Paddle);if(PDL.p)return PDL.p;
 PDL.p=new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='https://cdn.paddle.com/paddle/v2/paddle.js';sc.async=true;sc.onload=()=>window.Paddle?res(window.Paddle):rej(new Error('no paddle'));sc.onerror=()=>{PDL.p=null;rej(new Error('load'));};document.head.appendChild(sc);});return PDL.p;}
function paddleEvent(e){const n=e&&e.name;if(n==='checkout.completed'){PDL.st='wait';PW.busy='';PW.msg='تم الدفع! نضيف الألعاب لحسابكم…';PW.bad=0;render();paddleWait();}
 else if(n==='checkout.closed'&&PDL.st==='open'){PDL.st='';PW.busy='';PW.msg='سكّرتوا صفحة الدفع. ما انخصم منكم شي.';PW.bad=0;render();}
 else if(n==='checkout.error'){PDL.st='';PW.busy='';PW.msg='صار خطأ في صفحة الدفع. جرّبوا مرة ثانية.';PW.bad=1;render();}}
function paddleBal(){return (+SRVC||0)*1+'|'+(+(passGet().srv||0));}
function paddleWait(){clearTimeout(PDL.t);let n=0;const tick=()=>{n++;accLoad().then(()=>{if(paddleBal()!==PDL.base){PDL.st='';PW.msg='وصلت! انضافت الألعاب لحسابكم. يلا العبوا 🎉';PW.bad=0;render();return;}
  if(n<12){PDL.t=setTimeout(tick,3000);}else{PDL.st='';PW.msg='الدفع وصل، والألعاب بتنضاف خلال دقايق. لو ما انضافت راسلونا برقم العملية من إيميل Paddle.';PW.bad=0;render();}}).catch(()=>{if(n<12)PDL.t=setTimeout(tick,3000);});};PDL.t=setTimeout(tick,2500);}
function paddlePay(b){if(!SBS){PW.msg='سجّلوا دخول أول، عشان الألعاب تنحفظ في حسابكم وتقدرون تلعبونها من أي جهاز.';PW.bad=1;render();if(ACT.acc)ACT.acc();return;}
 if(PW.disc){PW.disc=null;PW.msg='أكواد الخصم حقتنا ما تمشي مع الدفع بالبطاقة. اضغطوا «ادفع الآن» مرة ثانية للسعر الكامل، أو اطلبوا بالواتساب.';PW.bad=1;render();return;}
 PW.busy='pay';PW.msg='';render();
 paddleLoad().then(P=>{try{if(PADDLE.env==='sandbox'&&P.Environment)P.Environment.set('sandbox');}catch(e){}
  if(!PDL.init||PDL.init!==PADDLE.token){P.Initialize({token:PADDLE.token,eventCallback:paddleEvent});PDL.init=PADDLE.token;}
  PDL.base=paddleBal();PDL.st='open';
  const ref='P'+Date.now().toString(36).toUpperCase().slice(-6);
  P.Checkout.open({items:[{priceId:PADDLE.prices[b.k],quantity:1}],customData:{user_id:sbUid(),bundle:b.k,ref},customer:/@/.test(SBS.email||'')?{email:SBS.email}:undefined,settings:{displayMode:'overlay',locale:'ar',theme:'dark',allowLogout:false}});
  PW.busy='';render();})
 .catch(()=>{PW.busy='';PW.msg='ما قدرنا نفتح صفحة الدفع. تأكدوا من الإنترنت وجرّبوا مرة ثانية.';PW.bad=1;render();});}
function pwPay(){const b=BUNDLES.find(x=>x.k===PW.sel);if(!b||PW.busy)return;
 if(STORE){const st=iapSt();if(!st)return;const pr=st.get(b.pid),off=pr&&pr.getOffer&&pr.getOffer();if(!off){PW.msg='الباقة مب متوفرة في المتجر الحين.';PW.bad=1;render();return;}PW.busy='pay';PW.msg='';render();
  Promise.resolve(off.order()).then(err=>{if(!err)return;const C=window.CdvPurchase;PW.busy='';if(!(C&&C.ErrorCode&&err.code===C.ErrorCode.PAYMENT_CANCELLED)){PW.msg='ما كمل الشراء. ما انخصم منكم شي.';PW.bad=1;}render();}).catch(()=>{PW.busy='';render();});return;}
 if(paddleOn(b)){paddlePay(b);return;}
 // الموقع: ما فيه بوابة دفع للحين، فنرسل الطلب للدعم (واتساب لو الرابط واتساب)
 const tot=money(bTotal(b)),ref='Q'+Date.now().toString(36).toUpperCase().slice(-6),txt=`السلام عليكم، أبي أشتري «${bName(b)}» في QAtch بـ ${tot} رقم الطلب: ${ref}${PW.disc?' (كود الخصم '+PW.disc.code+')':''}${SBS&&SBS.email?'. حسابي: '+SBS.email:''}`;
 orderLog(ref,'buy',b,bTotal(b),PW.disc?'كود خصم '+PW.disc.code:'');
 const sup=String(BRAND.sup||'');if(/^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//.test(sup)){const u=new URL(sup);u.searchParams.set('text',txt);window.open(u.toString(),'_blank','noopener');PW.msg='فتحنا لكم الواتساب برسالة الطلب. بنرسل لكم كود الألعاب بعد الدفع، وتكتبونه هني.';PW.bad=0;render();return;}
 if(sup){window.open(sup,'_blank','noopener');PW.msg='تواصلوا معنا وبنرسل لكم كود الألعاب بعد الدفع. اكتبوه في خانة الكود.';PW.bad=0;render();return;}
 PW.msg='الدفع الإلكتروني يتفعّل قريباً. للحين تقدرون تشترون كود ألعاب من صاحب اللعبة وتكتبونه هني.';PW.bad=0;render();}


// v43: «تحدي اليوم»: 7 أسئلة اختيار من متعدد، نفسها عند كل الناس اليوم (حسب تاريخ مسقط)، ونتيجة تنشارك، وسلسلة أيام. مجاني وما ينخصم من الرصيد.
const DLYK='qatch-daily',DLYS='qatch-daily-stats',DLY_N=7,DLY_T=20,DLY_TIERS=[200,200,400,400,400,600,600];
const DLY={on:false,i:0,phase:'intro',picked:-1,t0:0,timer:0,set:null,res:null};
const MYG={on:false};
function dToday(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Muscat'}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}}
function dHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function dRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function dEligible(c){return c&&!c.hidden&&!c.emo&&!c.media&&!c.gen&&!c.lock&&!fdCat(c.id)&&c.id!=='fdg'&&(c.pool||c.q||[]).length>=8;}
function dQok(q){return Array.isArray(q)&&typeof q[1]==='string'&&typeof q[2]==='string'&&!q[4]&&!qk(q)&&q[2].length<=34&&q[1].length<=180;}
function dQKind(t){t=' '+unesc(String(t||'')).replace(/[؟?،,.«»"()]/g,' ').replace(/\s+/g,' ')+' ';
 if(/ (من|مين|منو) (هو|هي|هم|اللي|الذي|التي|اللاعب|المدرب|الفنان|الشاعر|الممثل|الكاتب|أول|اول)? /.test(t)&&!/ من (أي|اي|وين) /.test(t))return 'who';
 if(/ (وين|أين|اين) /.test(t))return 'where';
 if(/ (متى|أي سنة|اي سنة|في أي عام|أي عام) /.test(t))return 'when';
 if(/ (كم) /.test(t))return 'num';
 const m=t.match(/ (أي|اي|أيّ|بأي|لأي|وش|ما|ماذا) (اسم )?([^ ]+) /);if(m)return 'a:'+m[3].replace(/^ال/,'');
 return '?';}
function dailySet(date){const rnd=dRng(dHash('qatch:'+date)),cats=CATS.filter(dEligible).sort((a,b)=>a.id<b.id?-1:1),out=[],used=new Set();let guard=0;
 while(out.length<DLY_N&&guard++<400&&cats.length){const c=cats[Math.floor(rnd()*cats.length)];if(used.has(c.id))continue;const pool=(c.pool||c.q).filter(q=>dQok(q)&&!DAILY_NO.has(c.id+':'+qh(q))),tier=DLY_TIERS[out.length];
  const cand=pool.filter(q=>+q[0]===tier);const q=(cand.length?cand:pool)[Math.floor(rnd()*(cand.length||pool.length))];if(!q)continue;
  const ans=unesc(q[2]),isN=x=>/^\s*\d+\s*[-:]\s*\d+\s*$/.test(x)?2:/^[\d٠-٩.,٫\s%]+$/.test(x)?1:0,cls=isN(ans),qk=dQKind(q[1]);
  // الخيارات الغلط من أجوبة أسئلة من نفس النوع (مين، وين، أي دولة…) عشان ما يبان الصح من شكله
  const kin=cls?pool:pool.filter(x=>dQKind(x[1])===qk),all=[...new Set(kin.filter(x=>unesc(x[2])!==ans).map(x=>unesc(x[2])))],same=all.filter(x=>isN(x)===cls),near=same.filter(x=>x.length>=ans.length*.4&&x.length<=ans.length*2.2+3);const nv=x=>+String(x).replace(/[^\d.]/g,''),av=nv(ans),mag=cls===1&&av>0?same.filter(x=>{const v=nv(x);return v>0&&v>=av/3&&v<=av*3+3&&(av>=1000)===(v>=1000);}):null;
  let others=cls===1?(mag&&mag.length>=3?mag:null):near.length>=3?near:same.length>=3?same:null;
  if(!others&&!cls&&qk!=='?')continue;
  if(!others&&cls===2){const sc=['1-0','2-0','2-1','3-1','1-1','3-2','0-0','4-1','3-0'].filter(x=>x!==ans.replace(/\s/g,''));others=sc;}
  else if(!others&&cls===1&&/^\d+$/.test(ans.trim())){const v=+ans,yr=v>=1000&&v<=2100,st=yr?3:Math.max(1,Math.round(v*.1));others=[v-2*st,v-st,v+st,v+2*st,v+3*st].filter(x=>x>=0&&x!==v&&(!yr||x<=new Date().getFullYear())).map(String);}
  if(!others)others=cls?all:all.filter(x=>!isN(x));if(others.length<3)continue;
  const wrong=[];while(wrong.length<3){const w=others[Math.floor(rnd()*others.length)];if(!wrong.includes(w))wrong.push(w);}
  const opts=wrong.concat([ans]);for(let i=opts.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]];}
  used.add(c.id);out.push({k:c.id+':'+qh(q),c:c.id,q:unesc(q[1]),a:ans,n:q[3]?unesc(q[3]):'',opts,ok:opts.indexOf(ans),p:tier});}
 return out;}
function dGet(){try{const o=JSON.parse(localStorage.getItem(DLYK)||'{}');return o&&o.date===dToday()?o:{date:dToday(),ans:[]};}catch(e){return {date:dToday(),ans:[]};}}
function dPut(o){try{localStorage.setItem(DLYK,JSON.stringify(o));}catch(e){}}
function dStats(){try{const o=JSON.parse(localStorage.getItem(DLYS)||'{}');return o&&typeof o==='object'?o:{};}catch(e){return {};}}
function dDone(){const g=dGet();return g.ans.length>=DLY_N;}
function dScore(ans){return ans.reduce((s,x)=>s+(x.ok?100+Math.round(Math.max(0,DLY_T-x.s)*2.5):0),0);}
function dStreak(){const st=dStats();if(!st.last)return 0;const y=new Date(Date.parse(dToday()+'T12:00:00Z')-864e5).toISOString().slice(0,10);return st.last===dToday()||st.last===y?(+st.streak||0):0;}
function dFinish(){const g=dGet(),st=dStats(),today=dToday();if(st.last===today)return;const y=new Date(Date.parse(today+'T12:00:00Z')-864e5).toISOString().slice(0,10);
 const streak=st.last===y?(+st.streak||0)+1:1,score=dScore(g.ans),right=g.ans.filter(x=>x.ok).length;
 try{localStorage.setItem(DLYS,JSON.stringify({last:today,streak,best:Math.max(+st.best||0,streak),played:(+st.played||0)+1,top:Math.max(+st.top||0,score),hist:(Array.isArray(st.hist)?st.hist:[]).concat([{d:today,s:score,r:right}]).slice(-60)}));}catch(e){}
 if(WEB)sbFetch('/rest/v1/game_sessions',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({game:'daily',daily_date:today,score0:score,questions:DLY_N,finished:true,duration_s:Math.round(g.ans.reduce((s,x)=>s+x.s,0))})}).catch(()=>{});}
function dGrid(ans){return ans.map(x=>x.ok?(x.s<=6?'🟩':'🟨'):'🟥').join('');}
function dShareTxt(){const g=dGet(),r=g.ans.filter(x=>x.ok).length;return `تحدي اليوم في QAtch ${dToday()}\n${dGrid(g.ans)}\n${r}/${DLY_N}، ${dScore(g.ans)} نقطة${dStreak()>1?'، سلسلة '+dStreak()+' أيام 🔥':''}\nتقدرون تجيبون أكثر؟ نفس الأسئلة للكل اليوم:\n${siteURL()}`;}
function dLeft(){const now=new Date(),parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Muscat',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now),v=k=>+(parts.find(p=>p.type===k)||{}).value||0;const s=86400-(v('hour')*3600+v('minute')*60+v('second'));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');}
function dTick(){clearInterval(DLY.timer);DLY.timer=setInterval(()=>{if(!DLY.on){clearInterval(DLY.timer);return;}
 if(DLY.phase==='q'){const left=Math.max(0,DLY_T-(Date.now()-DLY.t0)/1000),el=document.getElementById('dtime'),bar=document.getElementById('dbar');if(el){el.textContent=Math.ceil(left);el.parentElement.classList.toggle('hurry',left<=5);}if(bar)bar.style.transform='scaleX('+(left/DLY_T)+')';if(left<=0)dAnswer(-1);}
 else if(DLY.phase==='done'){const el=document.getElementById('dleft');if(el)el.textContent=dLeft();}},250);}
function dAnswer(k){if(DLY.phase!=='q')return;const it=DLY.set[DLY.i],s=Math.min(DLY_T,(Date.now()-DLY.t0)/1000),g=dGet();if(g.ans.length!==DLY.i)return;
 g.ans.push({ok:k===it.ok,s:Math.round(s*10)/10,k});dPut(g);DLY.picked=k;DLY.phase='a';snd(k===it.ok?'ding':'buzz');render();}
function dailyOpen(){DLY.on=true;MYG.on=false;DLY.set=dailySet(dToday());const g=dGet();DLY.i=g.ans.length;DLY.phase=g.ans.length>=DLY_N?'done':g.ans.length?'a2':'intro';if(DLY.phase==='a2'){DLY.phase='q';DLY.t0=Date.now();}dTick();render();scrollTo(0,0);}
function dailyView(){const set=DLY.set||[],g=dGet(),st=dStats(),streak=dStreak(),dots=`<ol class="ddots" aria-label="التقدّم">${set.map((x,i)=>{const a=g.ans[i];return `<li class="${a?(a.ok?'ok':'no'):i===DLY.i&&DLY.phase!=='done'?'cur':''}"><span class="vh">السؤال ${i+1}${a?(a.ok?' صح':' غلط'):''}</span></li>`;}).join('')}</ol>`;
 const dateTxt=new Date(dToday()+'T12:00:00Z').toLocaleDateString('ar-OM',{weekday:'long',day:'numeric',month:'long'});let body='';
 if(!set.length)body='<p class="anote">ما قدرنا نجهّز تحدي اليوم. جرّبوا بعدين.</p>';
 else if(DLY.phase==='intro')body=`<div class="dintro"><span class="dbig">${icon('flame')}</span><h2>7 أسئلة، و20 ثانية لكل سؤال</h2><p>نفس الأسئلة عند كل الناس اليوم. كل ما جاوبتوا أسرع، زادت نقاطكم. وكل يوم تحدي جديد الساعة 12 بالليل بتوقيت مسقط.</p>${streak?`<p class="dstreak">${icon('flame')}سلسلتكم ${streak} ${streak===1?'يوم':'أيام'}. لا تقطعونها!</p>`:''}<button type="button" class="btn go dgo" data-act="dstart">ابدأوا التحدي</button><p class="dfine">مجاني، وما ينخصم من رصيد ألعابكم.</p></div>`;
 else if(DLY.phase==='q'||DLY.phase==='a'){const it=set[DLY.i],c=byId[it.c],a=g.ans[DLY.i],shown=DLY.phase==='a';
  body=`<div class="dlyq"><div class="dqh"><span class="dcat" style="--cc:${c?c.cc:'#29E3FF'}">${c?icon(c.ic):''}${c?esc(unesc(c.n)):''}</span><span class="dnum">${DLY.i+1} من ${DLY_N}</span>${shown?'':`<span class="dtime" aria-live="off"><b id="dtime">${DLY_T}</b>ث</span>`}</div>
  ${shown?'':'<div class="dtrack" aria-hidden="true"><i id="dbar"></i></div>'}<h2 class="dqt">${esc(it.q)}</h2>
  <div class="dopts" role="group" aria-label="الخيارات">${it.opts.map((o,k)=>`<button type="button" class="dopt${shown?(k===it.ok?' right':k===a.k?' wrong':' dim'):''}" data-act="dpick" data-k="${k}"${shown?' disabled':''}><span>${'أبجد'[k]}</span>${esc(o)}</button>`).join('')}</div>
  ${shown?`<div class="dres ${a.ok?'ok':'no'}" role="status"><b>${a.ok?'صح! +'+(100+Math.round(Math.max(0,DLY_T-a.s)*2.5)):a.k<0?'خلص الوقت':'غلط'}</b>${a.ok?'':`<span>الجواب: ${esc(it.a)}</span>`}${it.n?`<small>${esc(it.n)}</small>`:''}</div><button type="button" class="btn go dgo" data-act="dnext">${DLY.i+1<DLY_N?'السؤال اللي بعده':'شوفوا النتيجة'}</button>`:''}</div>`;}
 else{const r=g.ans.filter(x=>x.ok).length,score=dScore(g.ans);
  body=`<div class="ddone"><p class="dgrid" aria-label="${r} صح من ${DLY_N}">${g.ans.map((x,i)=>`<span style="--n:${i}">${dGrid([x])}</span>`).join('')}</p><h2>${r===DLY_N?'كاملة! ما فاتكم سؤال':r>=5?'ممتاز!':r>=3?'مب بطال!':'بكرة أحسن!'}</h2><p class="dscore"><b>${score}</b> نقطة، ${r} من ${DLY_N} صح</p>
  <div class="dstats"><div><b>${streak}</b><span>السلسلة</span></div><div><b>${+st.best||streak}</b><span>أطول سلسلة</span></div><div><b>${+st.played||1}</b><span>أيام لعبتوها</span></div><div><b>${+st.top||score}</b><span>أعلى نقاط</span></div></div>
  <div class="aacts dacts"><button type="button" class="btn go" data-act="dshare">${icon('medal')}شاركوا نتيجتكم</button><button type="button" class="btn ghost" data-act="pickgame" data-g="taza">العبوا مع الربع</button></div>
  <p class="dnext">التحدي الجاي بعد <b id="dleft" dir="ltr">${dLeft()}</b></p></div>`;}
 return `${qnav('daily')}<main class="daily qsite" aria-labelledby="dh"><div class="dhead"><h1 id="dh">تحدي اليوم</h1><p class="sub">${esc(dateTxt)}</p>${dots}</div>${body}</main>`;}
// صفحة «ألعابي»
function mygView(){const g=dGet(),st=dStats(),np=Object.keys(S.played||{}).length,live=S.picks.length===6&&np&&np<TOT(),n=credits(),u=passUntil();
 const games=ACC.games;
 return `${qnav('myg')}<main class="myg qsite" aria-labelledby="mh"><div class="dhead"><h1 id="mh">ألعابي</h1><p class="sub">لعبتكم الحالية، وتحدي اليوم، ورصيدكم، وسجل ألعابكم.</p></div>
 ${live?`<section class="qsec"><h2 class="qpill">تكملون؟</h2><div class="mrow"><div><b>${esc(S.teams[0].name)} <span class="ltr">${fmtSc(S.teams[0].score)} : ${fmtSc(S.teams[1].score)}</span> ${esc(S.teams[1].name)}</b><span>باقي ${TOT()-np} سؤال في اللوحة</span></div><button type="button" class="btn go" data-act="mygresume">كمّلوا اللعبة</button></div></section>`:''}
 <section class="qsec"><h2 class="qpill">تحدي اليوم</h2><div class="mrow"><div><b>${dDone()?'خلّصتوه اليوم: '+g.ans.filter(x=>x.ok).length+' من '+DLY_N:'للحين ما لعبتوه اليوم'}</b><span>${dStreak()?'سلسلتكم '+dStreak()+' '+(dStreak()===1?'يوم':'أيام')+'، وأطولها '+(+st.best||0):'7 أسئلة كل يوم، نفسها عند الكل'}</span></div><button type="button" class="btn ${dDone()?'ghost':'go'}" data-act="daily">${dDone()?'شوفوا النتيجة':'العبوا التحدي'}</button></div></section>
 ${WEB&&!freeAll()?`<section class="qsec"><h2 class="qpill">رصيدكم</h2><div class="mrow"><div><b>${u>Date.now()?'السهرة شغّالة لين '+esc(passTxt(u)):n?(n===1?'لعبة وحدة':n===2?'لعبتين':n+' ألعاب'):'ما عندكم ألعاب'}</b><span>${n||u>Date.now()?'كل لعبة تبدأونها تنخصم من الرصيد.':(freeLeft()?'عندكم لعبة وحدة مجانية، العبوها بأي لعبة من الأربع.':'خلصت لعبتكم المجانية. اشتروا ألعاب أو سهرة عشان تكمّلون.')}</span></div><button type="button" class="btn ghost" data-act="pwopen">اشتروا ألعاب</button></div></section>`:''}
 <section class="qsec"><h2 class="qpill">سجل ألعابكم</h2>${!WEB?'<p class="anote">السجل يشتغل في الموقع والتطبيق.</p>':!SBS?'<div class="mrow"><div><b>سجّلوا دخول عشان تنحفظ ألعابكم</b><span>وتشوفونها من أي جهاز.</span></div><button type="button" class="btn go" data-act="acc">تسجيل الدخول</button></div>':games==null?'<p class="anote">نحمّل…</p>':!games.length?'<p class="anote">للحين ما فيه ألعاب محفوظة. العبوا وبتطلع هني.</p>':`<ul class="mlist">${games.map(x=>`<li><span class="mg">${x.game==='feud'?'وش قالوا الناس':x.game==='daily'?'تحدي اليوم':'طازة'}</span><b>${x.game==='daily'?x.score0+' نقطة':esc(x.team0||'الفريق الأول')+' '+x.score0+' : '+x.score1+' '+esc(x.team1||'الفريق الثاني')}</b><small>${new Date(x.created_at).toLocaleDateString('ar-OM',{day:'numeric',month:'short'})}</small></li>`).join('')}</ul>`}</section>
 ${qfoot(0)}</main>`;}

function ovs(){return ownView()+(ACC.open?accView():'')+(IAP.open?pkView():'')+(SHR.open?shrView():'')+(PW.open?pwView():'')+(GF.open?giftView():'')+(CRED.open?credView():'')+(MAILS.open?mailView():'');}

// v44: الحركة والسلاسة: دخول ناعم بين الشاشات، تموّج تحت الإصبع، عدّاد نقاط يطلع بالتدريج، وإحساس نابض للأزرار. كله يتوقف لو الجهاز مختار «تقليل الحركة».
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
let SCRKEY='',PREVSC={};
function scrKey(){return [MODE(),GATE.on,DLY.on?'d'+(DLY.phase==='done'||DLY.phase==='intro'?DLY.phase:'q'+DLY.i):'',MYG.on,GSEL,S.screen,isFeud()].join('|');}
let PREVSEL=[],PREVBUND='',PREVBAL='',PREVSHEET=false,SCRT=0;
function mCount(el,a,b){const d=Math.min(900,320+Math.abs(b-a)*1.1),t0=performance.now();el.classList.remove('bump','up','down');void el.offsetWidth;el.classList.add('bump',b>a?'up':'down');
 const step=now=>{if(!el.isConnected)return;const p=Math.min(1,(now-t0)/d),e=1-Math.pow(1-p,3);el.textContent=Math.round(a+(b-a)*e);if(p<1)requestAnimationFrame(step);else el.textContent=b;};requestAnimationFrame(step);}
function motionAfter(){if(MODE()==='admin')return;const k=scrKey(),changed=k!==SCRKEY,first=!SCRKEY;SCRKEY=k;
 if(changed){if(!RM()){app.classList.remove('scr-in');void app.offsetWidth;app.classList.add('scr-in');clearTimeout(SCRT);SCRT=setTimeout(()=>app.classList.remove('scr-in'),1300);}
  if(!S.cur)PREVSC={};}
 if(!RM()){const sel=(S.picks||[]).slice();if(!changed)sel.filter(id=>!PREVSEL.includes(id)).forEach(id=>{const el=document.querySelector('.qgrp .cat[data-id="'+id+'"]');if(el)el.classList.add('justsel');});PREVSEL=sel;
  const bo=document.querySelector('.bund.on'),bk=bo?bo.dataset.k:'';if(bo&&PREVBUND&&bk!==PREVBUND)bo.classList.add('justsel');PREVBUND=bk;
  const qb=document.querySelector('.qbal'),bv=qb?qb.textContent:'';if(qb&&PREVBAL&&bv!==PREVBAL)qb.classList.add('justsel');PREVBAL=bv;
  const sh=document.querySelector('.ov.sheet');if(sh&&!PREVSHEET)sh.classList.add('sheet-in');PREVSHEET=!!sh;}
 const ds=document.querySelector('.dscore b');if(ds&&changed&&!RM()){const v=+ds.textContent||0;if(v>0){ds.textContent='0';setTimeout(()=>mCount(ds,0,v),350);}}}
// تموّج من مكان الضغطة
const RPL_SEL='.btn,.qtab,.bund,.dopt,.qlk,.qacc,.qbal,.chip,.gbtn,.shpay,.lcard,.qgrp .cat,.tile,.fdr,.lch,.qcol,.alink.adel';
document.addEventListener('pointerdown',e=>{if(RM()||e.button>0)return;const b=e.target.closest(RPL_SEL);if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
 const r=b.getBoundingClientRect();let w=b.querySelector(':scope>.rplw');if(!w){w=document.createElement('span');w.className='rplw';w.setAttribute('aria-hidden','true');if(getComputedStyle(b).position==='static')b.style.position='relative';b.appendChild(w);}
 const s=document.createElement('i'),d=Math.max(r.width,r.height)*2.4;s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;w.appendChild(s);setTimeout(()=>s.remove(),700);},{passive:true});
// ميلان خفيف للبطاقات تحت الماوس (بس للماوس، مو اللمس)
const FINE=(()=>{try{return matchMedia('(hover:hover) and (pointer:fine)').matches;}catch(e){return false;}})();
if(FINE)document.addEventListener('pointermove',e=>{if(RM())return;const c=e.target.closest('.qtab,.lcard,.qgrp .cat,.plan');document.querySelectorAll('.tilt').forEach(x=>{if(x!==c){x.classList.remove('tilt');x.style.removeProperty('--rx');x.style.removeProperty('--ry');}});
 if(!c)return;const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;c.classList.add('tilt');c.style.setProperty('--rx',(-py*7).toFixed(2)+'deg');c.style.setProperty('--ry',(px*9).toFixed(2)+'deg');c.style.setProperty('--gx',((px+.5)*100).toFixed(0)+'%');c.style.setProperty('--gy',((py+.5)*100).toFixed(0)+'%');},{passive:true});

render=(r0=>function(){r0.apply(this,arguments);try{wakeSync();}catch(e){}try{motionAfter();}catch(e){}})(render);

const ACT={
 adm(d){admAct(d);},
 dcclear(){try{localStorage.removeItem(DSK);}catch(e){}const el=document.getElementById('dccur');if(el)el.innerHTML='';const m=document.getElementById('dcmsg');if(m)m.hidden=true;},
 acc(){ACC.open=1;ACC.msg='';ACC.bad=0;render();if(SBS)accLoad().then(()=>render());},
 shimg(){shareImg();},
 shrx(){SHR.open=0;render();},
 pkopen(){IAP.open=1;IAP.msg='';iapSetup();if(IAP.ready)iapSync();else render();},
 pkx(){IAP.open=0;IAP.msg='';render();},
 pkbuy(d){const st=iapSt();if(!st||IAP.busy)return;const pr=st.get(d.id),off=pr&&pr.getOffer&&pr.getOffer();if(!off){IAP.msg='الحزمة مب متوفرة في المتجر الحين.';IAP.bad=1;render();return;}IAP.busy=d.id;IAP.msg='';render();
  Promise.resolve(off.order()).then(err=>{if(!err)return;const C=window.CdvPurchase;IAP.busy='';if(!(C&&C.ErrorCode&&err.code===C.ErrorCode.PAYMENT_CANCELLED)){IAP.msg='ما كمل الشراء. ما انخصم منكم شي.';IAP.bad=1;}render();}).catch(()=>{IAP.busy='';render();});},
 pkrestore(){const st=iapSt();if(!st||IAP.busy)return;IAP.busy='restore';IAP.msg='';render();Promise.resolve(st.restorePurchases()).then(()=>{IAP.busy='';IAP.msg='رجّعنا مشترياتكم.';IAP.bad=0;iapSync();}).catch(()=>{IAP.busy='';IAP.msg='ما قدرنا نرجّع المشتريات الحين.';IAP.bad=1;render();});},
 accx(){ACC.open=0;ACC.msg='';ACC.del=0;GATE.step='start';GATE.msg='';render();},
 gapple(){oauthStart('apple');},
 ggoogle(){oauthStart('google');},
 async gphone(){if(await authOff('phone'))return;GATE.step='phone';GATE.msg='';render();setTimeout(()=>{const i=document.getElementById('ph');if(i)i.focus();},60);},
 gback(){GATE.step='start';GATE.msg='';ACC.msg='';render();},
 gresend(){phoneSend(null);},
 gskip(){gateDone();render();},
 gemail(){GATE.step='email';GATE.msg='';ACC.msg='';render();setTimeout(()=>{const i=document.querySelector('#accf [name=email]');if(i)i.focus();},60);},
 accforgot(){accForgot();},
 gcol(d){const el=document.getElementById('g-'+d.id),shut=el?el.classList.contains('shut'):GCOL.has(d.id);if(shut){GCOL.delete(d.id);GOPEN.add(d.id);}else{GCOL.add(d.id);GOPEN.delete(d.id);}gopenSave();render();},
 evtop(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},
 evfocus(){const i=document.getElementById('evcode');if(i){i.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(()=>i.focus({preventScroll:true}),350);}},
 pwopen(){PW.open=1;PW.why=0;PW.msg='';iapSetup();if(IAP.ready)iapSync();else render();},
 ownnew(){ACT.vnew();},
 ownedit(d){if(S.vcats.some(c=>c.id===d.id)){ACT.vedit(d);return;}const x=(S.custom||[]).find(c=>c.id===d.id&&c.own);if(!x)return;VE={id:x.id,n:x.n,slots:x.q.map(r=>Object.assign(vSlot(),{q:String(r[1]||''),ans:String(r[2]||''),note:r[3]||''})),sel:-1,busy:{},err:'',trash:[],added:[],confirmDel:false};S.screen='vedit';render();window.scrollTo(0,0);},
 ownx(){OWN.open=0;render();},
 owndel(){const id=OWN.id;if(!id)return;S.custom=(S.custom||[]).filter(x=>x.id!==id);S.picks=S.picks.filter(x=>x!==id);delete byId[id];OWN.open=0;OWNMSG='انحذفت الفئة.';save();render();},
 pwx(){PW.open=0;PW.why=0;PW.msg='';render();},
 gojump(){const g=document.getElementById('games');if(g)g.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});const b=g&&g.querySelector('.lcard');if(b)setTimeout(()=>b.focus({preventScroll:true}),400);},
 credopen(){CRED.open=1;render();},credx(){CRED.open=0;render();},
 // v65: زر الإيميل: mailto ما يفتح شي لو ما فيه تطبيق بريد (أو داخل Claude)، فنعرض الإيميل مع خيارات
 mailopen(){MAILS.open=1;MAILS.msg='';render();},mailx(){MAILS.open=0;render();},
 mailcopy(){const done=()=>{MAILS.msg='انتسخ الإيميل. الصقوه في أي تطبيق بريد.';render();};try{navigator.clipboard.writeText(SUPMAIL).then(done,()=>{MAILS.msg='انسخوه من فوق: '+SUPMAIL;render();});}catch(e){MAILS.msg='انسخوه من فوق: '+SUPMAIL;render();}},
 // v62: قسم الهدايا (الموقع بس): تشترون كود ألعاب لغيركم، أو تستلمون هدية
 giftopen(d){if(STORE)return;GF.open=1;GF.tab=d&&d.tab||'give';GF.msg='';GF.bad=0;render();},
 gfx(){GF.open=0;GF.msg='';render();},
 gftab(d){GF.tab=['give','take','mine'].includes(d.tab)?d.tab:'give';GF.msg='';GF.bad=0;render();},
 gfsel(d){if(BUNDLES.some(b=>b.k===d.k))GF.sel=d.k;render();},
 gfbuy(){giftBuy();},
 gfcopy(d){giftCopy(d.ref);},
 gfdel(d){const L=giftList().filter(g=>g.ref!==d.ref);giftSave(L);render();},
 pwshow(){PW.why=0;render();},
 daily(){if(DAILY_OFF)return;dailyOpen();},
 dstart(){if(!DLY.set||!DLY.set.length)return;DLY.phase='q';DLY.t0=Date.now();DLY.i=dGet().ans.length;render();},
 dpick(d){dAnswer(+d.k);},
 dnext(){const n=dGet().ans.length;if(n>=DLY_N){DLY.phase='done';dFinish();snd('fan');}else{DLY.i=n;DLY.phase='q';DLY.t0=Date.now();}render();scrollTo(0,0);},
 async dshare(){const t=dShareTxt();try{if(navigator.share){await navigator.share({text:t});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(t);}catch(e){}const b=document.querySelector('[data-act=dshare]');if(b)b.textContent='انسخت النتيجة، الصقوها وين ما تبون';},
 mygopen(){MYG.on=true;DLY.on=false;render();scrollTo(0,0);if(WEB&&SBS&&ACC.games==null)accLoad().then(()=>{if(MYG.on)render();});},
 lifeopen(){LIFEOPEN=true;render();},
 mygresume(){MYG.on=false;ACT.resume();},
 split(){const all=[...document.querySelectorAll('[data-players]')].flatMap(i=>String(i.value||'').split(/[،,\n]+/)).map(x=>x.trim().slice(0,22)).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,80);const m=document.getElementById('splitmsg');
  if(all.length<2){if(m)m.textContent='اكتبوا اسمين على الأقل، مفصولة بفاصلة.';const i=document.querySelector('[data-players]');if(i)i.focus();return;}
  for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]];}S.players=[all.filter((x,i)=>i%2===0),all.filter((x,i)=>i%2===1)];if(S.pi)S.pi=[0,0];save();render();const m2=document.getElementById('splitmsg');if(m2)m2.textContent='تقسّموا: '+S.players[0].length+' ضد '+S.players[1].length+'. اضغطوا مرة ثانية لقرعة جديدة.';snd('deal');},
 pwsel(d){if(BUNDLES.some(b=>b.k===d.k)){PW.sel=d.k;PW.msg='';render();}},
 pwpay(){pwPay();},
 pwnodisc(){PW.disc=null;render();},
 pwbuy(d){const st=iapSt();if(!st||PW.busy||!PLAN[d.k])return;const pr=st.get(PLAN[d.k]),off=pr&&pr.getOffer&&pr.getOffer();if(!off){PW.msg='الباقة مب متوفرة في المتجر الحين.';PW.bad=1;render();return;}PW.busy=d.k;PW.msg='';render();
  Promise.resolve(off.order()).then(err=>{if(!err)return;const C=window.CdvPurchase;PW.busy='';if(!(C&&C.ErrorCode&&err.code===C.ErrorCode.PAYMENT_CANCELLED)){PW.msg='ما كمل الشراء. ما انخصم منكم شي.';PW.bad=1;}render();}).catch(()=>{PW.busy='';render();});},
 pwrestore(){const st=iapSt();if(!st||PW.busy)return;PW.busy='restore';PW.msg='';render();Promise.resolve(st.restorePurchases()).then(()=>{PW.busy='';iapSync();PW.msg=paid()?'رجّعنا باقتكم.':'ما لقينا باقة شغّالة على هذا الحساب.';PW.bad=!paid();render();}).catch(()=>{PW.busy='';PW.msg='ما قدرنا نرجّع المشتريات الحين.';PW.bad=1;render();});},
 accdel(){ACC.del=1;ACC.msg='';render();},
 accdelno(){ACC.del=0;render();},
 async accdelyes(){if(!SBS||ACC.busy)return;ACC.busy=1;render();let r=null;
  try{const a=JSON.parse(localStorage.getItem('qatch-apple-rt')||'null');if(a&&a.t){await sbFetch('/functions/v1/apple-revoke',{method:'POST',body:JSON.stringify({token:a.t,hint:a.k})}).catch(()=>{});}}catch(e){}
  try{r=await sbFetch('/rest/v1/rpc/delete_my_account',{method:'POST',body:'{}'});}catch(e){r=null;}ACC.busy=0;
  if(r&&r.ok){try{localStorage.removeItem('qatch-apple-rt');}catch(e){}sbSetSession(null);isOwn=false;ACC.del=0;ACC.games=null;ACC.prof=null;ACC.msg='انحذف حسابك وكل بياناته.';ACC.bad=0;render();return;}
  ACC.msg=r&&r.why==='admin'?'حسابات المديرين ما تنحذف من هني. شيل صلاحية الإدارة أول من مركز التحكم.':'ما قدرنا نحذف الحساب الحين. جرّب مرة ثانية.';ACC.bad=1;render();},
 accout(){sbLogout().then(()=>{ACC.games=null;ACC.prof=null;render();});},
 accup(){accAuth('up');},
 ntx(d){let g=[];try{g=JSON.parse(localStorage.getItem('taza-nt')||'[]');}catch(e){}if(!g.includes(d.id))g.push(d.id);try{localStorage.setItem('taza-nt',JSON.stringify(g.slice(-50)));}catch(e){}render();},
 qreport(d){if(!WEB||PREVIEW)return;const o=repFrom(d&&d.k||'q');if(!o)return;REPQ=o;render();},
 qrepx(){REPQ=null;render();},
 vsx(){VS=null;render();},
 invite(d){let txt='';try{if(d.g==='hrf'){const w=HF.win>=0?HF.win:0;txt=inviteText('hrf',hfName(w),HF.wins[w],`فاز «${hfName(w)}» في حروف ${HF.wins[w]}–${HF.wins[1-w]} 🏆`);}
  else if(d.g==='top'){const [a,b]=TP.sc,w=a===b?0:a>b?0:1;txt=inviteText('top',tpName(w),TP.sc[w],`نتيجة توب 10: ${tpName(0)} ${a}، و${tpName(1)} ${b}. ${a===b?'تعادل!':'الفايز '+tpName(w)+' 🏆'}`);}
  else txt=shareText();}catch(e){txt=inviteText('taza','',0,'العبوا QAtch معنا');}shareInvite(txt);},
 evleave(){S.ev=null;save();render();},
 admexit(){location.hash='';},
 toadmin(){location.hash='admin';},
 pickgame(d){S.game=d.g==='feud'?'feud':'taza';GSEL=true;LIFEOPEN=false;try{TOUR=localStorage.getItem(tKey())?-1:0;}catch(e){TOUR=-1;}save();render();window.scrollTo(0,0);},
 tolaunch(){GSEL=false;S.menu=null;render();window.scrollTo(0,0);},
 fstart(){if(!byId.fdg)return;S.game='feud';S.picks=['fdg'];const t0=S.t0;ACT.start();if(S.t0!==t0&&feudTap())HOSTQR={open:false,pend:'F',kind:'F',note:''};},
 go(){S.game='taza';if(S.picks.includes('fdg'))S.picks=[];S.screen='pick';render();window.scrollTo(0,0);},
 resume(){S.screen='board';render();},
 back(){S.screen='home';render();window.scrollTo(0,0);},
 nclue(){const cu=S.cur;if(!cu||cu.rev||!cu.m||cu.m.k!=='clue')return;const n=clues(byId[cu.c].q[cu.i]).length;cu.cl=Math.min(n,clueVis(cu,n)+1);cu.clv=cu.cl;snd('pop');paintStage();save();},
 rnd(){if(S.screen!=='pick')return;const n=S.picks.length;if(n>=6)return;const left=(n<3?3:6)-n,pool=CATS.filter(c=>!c.hidden&&!c.ai&&c.g!=='vid'&&!S.picks.includes(c.id)&&(!S.kids||KIDS.includes(c.id)));
  for(let j=0;j<left&&pool.length;j++)S.picks.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0].id);snd('pop');render();},
 pick(d){if(!byId[d.id])return;const k=S.picks.indexOf(d.id);if(k>=0)S.picks.splice(k,1);else if(S.picks.length<6)S.picks.push(d.id);render();},
 clr(){S.picks=[];render();},
 jump(d){let el=document.getElementById('g-'+d.id);if(el&&(el.hidden||el.classList.contains('shut'))){if(el.hidden)S.find='';GCOL.delete(d.id);GOPEN.add(d.id);render();el=document.getElementById('g-'+d.id);}if(el)el.scrollIntoView({block:'start'});},
 start(){if(isFeud()){if(S.picks.length!==1||S.picks[0]!=='fdg')return;}else if(S.picks.length!==6)return;S.fdg={};newDeal();const sn=seen();S.picks.forEach(id=>{sn[id]=1;});try{localStorage.setItem(SEEN,JSON.stringify(sn));}catch(e){}
  S.teams.forEach(x=>{x.score=0;x.used={};});S.t0=Date.now();S.played={};S.turn=START_T===2?(Math.random()<.5?0:1):START_T;S.cur=null;S.tb=null;S.tbSeen=[];S.find='';S.screen='board';
  S.gid=Date.now();S.rec=0;S.pp={};S.pi=[0,0];S.fin=null;S.lastFin=null;S.sp={};S.stk={t:-1,n:0};S.bst={t:-1,n:0};
  if(S.surp&&!isFeud()){const cand=[];S.picks.forEach(id=>{for(let i=S.short?1:2;i<PERC();i++)cand.push(id+':'+i);});const a=cand[Math.floor(Math.random()*cand.length)];S.sp[a]='gold';const rest=cand.filter(k=>k.split(':')[0]!==a.split(':')[0]);const b=rest[Math.floor(Math.random()*rest.length)];if(b)S.sp[b]='steal';}
 dealMode=reduced()?0:1;render();window.scrollTo(0,0);playIntro();},
 open(d){
  if(S.screen!=='board'||S.cur||!S.picks.includes(d.id))return;const i=+d.i;if(!(i>=0&&i<PERC())||S.played[d.id+':'+i]!==undefined)return;
  const tile=app.querySelector(`.tile[data-id="${d.id}"][data-i="${i}"]`),r=tile&&!reduced()?tile.getBoundingClientRect():null;
  const sp=S.sp[d.id+':'+i]==='gold'||S.sp[d.id+':'+i]==='steal'?S.sp[d.id+':'+i]:'';
  const mq=byId[d.id].q[i][5],mm=mmOf(mq);
  S.cur={c:d.id,i:i,phase:'main',rem:S.secs,paused:false,dbl:false,hint:false,extra:false,rev:false,up:false,hold:!sp&&(mm&&!FMT[mm.k]?mm.k!=='flag':!!(S.voice&&CAP.tts)),endAt:0,sp:sp,intro:!!sp,buzz:-1,lock:[false,false],win:-1,pl:curPl(S.turn),m:mm,gen:mm&&mm.k==='eye'?genEye(mq):null,mplay:false,mdone:false};lastSec=-1;popIn=!r;qsMark(byId[d.id].q[i]);
  if(isFeud()&&S.cur.m&&S.cur.m.k==='feud'){Object.assign(S.cur,{phase:'face',face:[null,null],fw:null,fq:-1,fz:-1,fr:0,ap:0,fx:0,farm:Date.now()+1200,hold:false});}
  aDraft='';AJ=null;document.querySelectorAll('.stamp').forEach(e=>e.remove());render();if(r)zoomFrom(r);
  if(sp){snd(sp);say([{text:'مفاجأة! '+SPN[sp].n+'. '+SPN[sp].d(byId[d.id].q[i][0]),mine:true}]);return;}
  snd('pop');qBegin();},
 spgo(){const cu=S.cur;if(!cu||!cu.intro)return;cu.intro=false;cu.hold=cu.m&&!FMT[cu.m.k]?cu.m.k!=='flag':!!(S.voice&&CAP.tts);render();qBegin();},
 mplay(){const cu=S.cur;if(!cu||!cu.m||cu.intro||cu.mplay||cu.m.k==='flag'||FMT[cu.m.k]||(cu.m.k==='eye'&&cu.rev))return;mediaGo(false);},
 buzz(d){const cu=S.cur,t=+d.t;if(S.mode!=='buzz'||!cu||cu.rev||cu.intro||cu.up||cu.buzz>=0||(t!==0&&t!==1)||cu.lock[t])return;
  stopTimer();hush();if(cu.mplay&&cu.m&&cu.m.k==='vid'){const vp=document.getElementById('vplay');if(vp){try{vp.pause();}catch(e){}}}cu.hold=false;cu.buzz=t;snd('bell');render();say([{text:S.teams[t].name+'!',mine:true}]);},
 bok(){const cu=S.cur;if(!cu||cu.buzz<0||cu.rev)return;const t=cu.buzz,key=cu.c+':'+cu.i;cu.win=t;ACT.reveal();
  setTimeout(()=>{const x=S.cur;if(x&&x.c+':'+x.i===key&&x.rev&&x.win===t)ACT.award({t:String(t)});},2600);},
 bno(){const cu=S.cur;if(!cu||cu.buzz<0||cu.rev)return;const t=cu.buzz;cu.lock[t]=true;cu.buzz=-1;snd('none');
  if(cu.lock[0]&&cu.lock[1]){ACT.reveal();return;}
  cu.phase='steal';cu.rem=STEAL;cu.up=false;cu.paused=false;lastSec=-1;render();startTimer();say([{text:line('no')+' فرصة لـ'+S.teams[1-t].name,mine:true}]);},
 reveal(){const cu=S.cur;if(!cu||cu.rev)return;stopTimer();const c=byId[cu.c],q=c.q[cu.i],z=cu.m&&cu.m.k==='flag'?flagScale(cu,q):1,pre=cu.m&&zkOf(cu.m)?zCss(cu,q):'';if(cu.m&&(cu.m.k==='eye'||cu.m.k==='vid'))mediaStop();cu.rev=true;cu.hold=false;cu.mplay=false;flipIn=true;snd('reveal');render();
  if(z!==1){const fz=document.getElementById('fz');if(fz){fz.style.transform='scale('+z+')';fz.classList.add('full');requestAnimationFrame(()=>requestAnimationFrame(()=>{fz.style.transform='scale(1)';}));}}
  if(pre){const fz=document.getElementById('fz');if(fz){fz.classList.remove('full');fz.style.cssText=pre;requestAnimationFrame(()=>requestAnimationFrame(()=>{fz.classList.add('full');fz.style.cssText=zCss(cu,q);}));}}
  say([{text:'الجواب: '+ansText(cu,q),mine:!c.ai}]);},
 fdo(d){const cu=S.cur;if(cu&&!cu.rev&&cu.phase==='face'&&feudTap()&&cu.fq>=0){faceSet(cu.fq,+d.i);save();bcast(true);return;}if(!cu||cu.rev||!cu.m||cu.m.k!=='feud'||cu.phase==='face')return;if(fdOn(cu)){const L=fdAns(byId[cu.c].q[cu.i]),i=+d.i,r=cu.fd||[];if(!(i>=0&&i<L.length)||r.includes(i)||cu.wait||AJ)return;if(cu.phase==='steal'){cu.fd=r.concat([i]);fdEnd(cu,1-S.turn,'steal');}else fdHit(cu,i);return;}const L=fdAns(byId[cu.c].q[cu.i]),i=+d.i;if(!(i>=0&&i<L.length))return;cu.fd=Array.isArray(cu.fd)?cu.fd:[];if(cu.fd.includes(i))return;cu.fd.push(i);cu.fdt=Date.now();snd('reveal');
  if(cu.fd.length===L.length){ACT.reveal();return;}paintStage();save();bcast(true);},
 fdx(){const cu=S.cur;if(cu&&!cu.rev&&cu.phase==='face'&&feudTap()&&cu.fq>=0){faceSet(cu.fq,-1,'مو على اللوحة');save();bcast(true);return;}if(!cu||cu.rev||!cu.m||cu.m.k!=='feud'||cu.phase==='face')return;if(fdOn(cu)){if(cu.wait||AJ)return;if(cu.phase==='steal')fdEnd(cu,S.turn,'steal-fail');else fdStrike(cu,'');return;}cu.fx=Math.min(3,(cu.fx||0)+1);snd('none');cu.xf=1;paintStage();clearTimeout(cu._xt);setTimeout(()=>{const c=S.cur;if(c===cu){cu.xf=0;const el=document.getElementById('stage');if(el)el.classList.remove('xflash');}},900);
  if(cu.fx>=3&&cu.phase==='main')setTimeout(()=>{if(S.cur===cu&&!cu.rev&&cu.phase==='main')ACT.steal();},950);save();bcast(true);},
 atf(d){const cu=S.cur;if(!cu||cu.rev||!autoOn())return;const q=byId[cu.c].q[cu.i],ok=(d.v==='1')===(unesc(q[2]).trim()==='صح'),t=autoAt(cu);if(ok)autoRight(cu,t);else autoWrong(cu,t,d.v==='1'?'صح':'غلط');},
 ahon(d){const cu=S.cur;if(!cu||cu.rev||!autoOn())return;const t=autoAt(cu);if(d.v==='1')autoRight(cu,t);else autoWrong(cu,t,'ما قدرنا');},
 hostm(d){S.host=d.v==='auto'?'auto':'human';if(S.host==='auto'&&CAP.tts&&!S.voice)S.voice=true;save();render();},
 ffo(d){faceSet(+d.t,+d.i);},
 fplay(d){const cu=S.cur;if(!cu||cu.phase!=='face'||!(cu.fw===0||cu.fw===1))return;const ctrl=d.v==='pass'?1-cu.fw:cu.fw;S.turn=ctrl;cu.phase='main';cu.fx=0;cu.ap=0;cu.fb='';cu.hold=false;cu.up=false;cu.pl='';lastSec=-1;
  say([{text:(d.v==='pass'?'مرّروها. ':'')+'الجولة على '+S.teams[ctrl].name,mine:true}]);const L=fdAns(byId[cu.c].q[cu.i]);if((cu.fd||[]).length>=L.length){fdEnd(cu,ctrl,'all');return;}fdGo(cu,FD_T);save();bcast(true);},
 fbuzz(d){const cu=S.cur,t=+d.t;if(!fdOn(cu)||cu.phase!=='face'||cu.rev||AJ||cu.fq>=0||cu.fw===0||cu.fw===1||(t!==0&&t!==1)||cu.face[t]!==null||Date.now()<(cu.farm||0))return;
  cu.fq=t;if(!(cu.fz>=0))cu.fz=t;cu.fmsg='';snd('bell');say([{text:(facePl(cu,t)||S.teams[t].name)+'!',mine:true}]);fdGo(cu,FACE_T);},
 fdpass(){const cu=S.cur;if(!fdOn(cu)||cu.rev||cu.wait||AJ||cu.phase==='face')return;if(cu.phase==='steal'){cu.fb='ما عندهم جواب';fdEnd(cu,S.turn,'steal-fail');}else fdStrike(cu,'ما عندهم جواب');},
 fmshow(){const f=S.fm;if(!f||f.step!=='mid'||!f.cov)return;f.cov=false;snd('reveal');render();},
 fmgo(d){if(S.screen!=='fm'||!S.fm)return;const p=+d.p;if(p===0&&S.fm.step!=='intro')return;if(p===1&&S.fm.step!=='mid')return;S.fm.up=false;fmGo(p);},
 fmo(d){const f=S.fm;if(!f||!(f.step==='p1'||f.step==='p2'))return;const p=f.step==='p1'?0:1,k=+d.k,i=+d.i;if(!(k>=0&&k<5))return;if(p===1&&i>=0&&f.a[0][k]===i)return;f.a[p][k]=f.a[p][k]===i?null:i;if(i>=0)snd('cd');render();},
 fmdone(d){const f=S.fm;if(!f)return;const p=+d.p;if(f.step!=='p'+(p+1))return;clearInterval(fmTimer);
  if(autoOn()&&!feudTap()){fmJudge(p);return;}f.a[p]=f.a[p].map(v=>v===null?-1:v);f.step=p===0?'mid':'show';if(p===0)f.cov=true;f.shown=0;render();if(p===1)fmReveal();},
 fmskip(){if(S.screen!=='fm')return;clearInterval(fmTimer);S.fm=null;goEnd();render();setTimeout(()=>{snd('fan');endVoice();},400);},
 fmend(){const f=S.fm;if(!f||!f.done)return;const t=f.t,before=S.teams[t].score;if(fmSum()>=FM_GOAL)S.teams[t].score+=FM_PRIZE;S.fm=null;goEnd();render();setTimeout(()=>{snd('fan');endVoice();},400);},
 steal(){const cu=S.cur;if(!cu||cu.rev||cu.phase!=='main'||(cu.m&&cu.m.k==='near'))return;if(!STEAL_ON){ACT.reveal();return;}stopTimer();cu.phase='steal';cu.rem=STEAL;cu.paused=false;cu.up=false;cu.hold=false;lastSec=-1;render();startTimer();say([{text:'فرصة الرد لـ'+S.teams[1-S.turn].name,mine:true}]);},
 pause(){const cu=S.cur;if(!cu||cu.rev||cu.up||cu.mplay)return;if(cu.paused){cu.paused=false;render();startTimer();}else{stopTimer();cu.paused=true;render();}},
 cancel(){stopTimer();hush();mediaStop();S.cur=null;render();},
 lpick(d){const tm=S.teams[+d.t];if(S.screen!=='home'||!tm||!LIFE.some(l=>l.k===d.k)||LOFF[d.k])return;const j=tm.life.indexOf(d.k);if(j>=0){if(tm.life.length<2)return;tm.life.splice(j,1);}else{tm.life.push(d.k);if(tm.life.length>3)tm.life.shift();}save();render();const b=document.querySelector(`[data-act=lpick][data-t="${+d.t}"][data-k="${d.k}"]`);if(b)b.focus({preventScroll:true});},
 life(d){const cu=S.cur,tm=S.teams[S.turn];if(!LIFE.some(l=>l.k===d.k)||!(tm.life||LDEF).includes(d.k)||!cu||cu.phase!=='main'||cu.rev||cu.mplay||tm.used[d.k]||lifeNo(cu,d.k))return;tm.used[d.k]=true;
  if(d.k==='swap'){swapQ(cu);return;}
  if(d.k==='two')cu.two=true;
  if(d.k==='pit')cu.pit=true;
  if(d.k==='call'||d.k==='ggl'){const add=d.k==='call'?30:15;cu[d.k]=true;if(cu.endAt)cu.endAt+=add*1000;else cu.rem+=add;say([{text:d.k==='call'?'اتصلوا بصديق! عندكم نص دقيقة زيادة':'جوجلوها! عندكم 15 ثانية تدوّرون',mine:true}]);}
  if(d.k==='gam')cu.gam=true;
  if(d.k==='jail'){const L=S.players[1-S.turn]||[],n=L.length?L[(S.pi[1-S.turn]||0)%L.length]:'';cu.jail=n;say([{text:'في السجن: '+n+' (ما يشارك في هالسؤال)',mine:true}]);}
  if(d.k==='trap'){cu.trap=true;cu.dbl=false;ACT.steal();say([{text:'الفخ! '+S.teams[1-S.turn].name+' يجاوبون، ولو غلطوا تنخصم منهم '+byId[cu.c].q[cu.i][0]+' نقطة',mine:true}]);return;}
  if(d.k==='hint')cu.hint=true;
  if(d.k==='dbl')cu.dbl=true;
  if(d.k==='time'){cu.extra=true;if(cu.endAt)cu.endAt+=30000;else cu.rem+=30;}
  const run=!!timer;stopTimer();render();if(run)startTimer();},
 award(d){const cu=S.cur;if(!cu||!cu.rev)return;const t=+d.t;if(t!==-1&&t!==0&&t!==1)return;mediaStop();
  const q=byId[cu.c].q[cu.i];let p=isFeud()?fdBank(cu):q[0];if(cu.sp==='gold')p*=2;if(t===S.turn&&cu.dbl)p*=2;if(t===S.turn&&cu.gam)p*=3;if(isFeud()&&t>=0){S.fdg=S.fdg||{};S.fdg[cu.i]=p;}
  const before=t>=0?S.teams[t].score:0;let took=0,oBefore=0;
  if(t>=0){S.teams[t].score+=p;
   if(cu.sp==='steal'){const ot=S.teams[1-t];oBefore=ot.score;took=Math.min(q[0],Math.max(0,ot.score));ot.score-=took;}
   if(t===S.turn&&cu.pl){const k=t+'|'+cu.pl;S.pp[k]=(S.pp[k]||0)+p;}}
  // v62: الحفرة (صح = تنخصم من الثاني) والفخ (ولا أحد = تنخصم من الفريق اللي انعطى السؤال)
  let pen=0,pt=-1,pB=0;const pitHit=cu.pit&&t===S.turn,trapHit=cu.trap&&t===-1;if(pitHit)pt=1-t;if(trapHit)pt=1-S.turn;const gamHit=cu.gam&&t!==S.turn&&pt<0;if(gamHit)pt=S.turn;
  if(pt>=0){const o=S.teams[pt];pB=o.score;pen=Math.min(gamHit?q[0]*2:q[0],Math.max(0,o.score));o.score-=pen;}
  if(S.players[S.turn].length)S.pi[S.turn]=(S.pi[S.turn]+1)%S.players[S.turn].length;
  const was=S.stk.t>=0?{t:S.stk.t,n:S.stk.n}:null;
  if(t>=0){S.stk=S.stk.t===t?{t:t,n:S.stk.n+1}:{t:t,n:1};if(S.stk.n>S.bst.n)S.bst={t:t,n:S.stk.n};}else S.stk={t:-1,n:0};
  const hot=t>=0&&S.stk.n>=3?S.stk.n:0,out=was&&was.n>=3&&was.t!==S.stk.t?was:null;
  S.played[cu.c+':'+cu.i]=t;stopTimer();S.cur=null;S.turn=1-S.turn;
  const done=Object.keys(S.played).length>=TOT(),toFinal=done&&S.final&&!isFeud();
  if(done&&!toFinal){if(isFeud()){setTimeout(()=>{if(S.screen==='board'&&!S.cur)fmStart();},t>=0?2200:1400);}else goEnd();}
  render();
  const ln=line(t>=0?'ok':'no');
  if(t>=0){snd('ding');if(hot)setTimeout(()=>snd('fire'),260);countUp(t,before,S.teams[t].score);stamp('+'+p,hot?'ولّعت! '+hot+' ورا بعض':ln+' '+S.teams[t].name,TC[t],true,hot>0);
   if(took){const ot=1-t,el=app.querySelector(`.tm[data-t="${ot}"] .sc`);if(el)el.textContent=fmtSc(oBefore);setTimeout(()=>{snd('steal');countUp(ot,oBefore,S.teams[ot].score);if(!S.cur&&S.screen==='board')stamp('−'+took,'انسرقت من '+S.teams[ot].name,TC[ot],true);},1350);}}
  else{snd('none');stamp('ولا أحد',ln,'#9fb5aa',false);}
  if(pen){const el=app.querySelector(`.tm[data-t="${pt}"] .sc`);if(el)el.textContent=fmtSc(pB);setTimeout(()=>{snd('steal');countUp(pt,pB,S.teams[pt].score);if(!S.cur&&S.screen==='board')stamp('−'+pen,(trapHit?'وقعوا في الفخ: ':gamHit?'ما صابت: ':'طاحوا في الحفرة: ')+S.teams[pt].name,TC[pt],true);},took?2600:1350);}
  if(toFinal)setTimeout(()=>{if(S.screen==='board'&&!S.cur&&Object.keys(S.played).length>=TOT())startFinal();},took?2900:1600);
  else if(done&&!isFeud())setTimeout(()=>{snd('fan');endVoice();},t>=0?950:550);
  else say([{text:(t>=0?`${ln} ${p} نقطة لـ${S.teams[t].name}`:ln)+(hot?`. ولّعت! ${nQ(hot)} ورا بعض`:'')+(out?`. وانطفت نار ${S.teams[out.t].name}`:''),mine:true}]);},
 tb(){if(S.screen!=='end'||S.tb)return;const used=new Set(S.picks.concat(S.tbSeen||[]));let pool=CATS.filter(c=>!used.has(c.id)&&!c.media);if(!pool.length){S.tbSeen=[];pool=CATS.filter(c=>!S.picks.includes(c.id)&&!c.media);}
  const c=pool[Math.floor(Math.random()*pool.length)];S.tbSeen=(S.tbSeen||[]).concat(c.id);S.tb={c:c.id,i:hardPick(c),rev:false};qsMark(c.q[S.tb.i]);popIn=true;render();say([{text:'سؤال الحسم! '+spk(c,c.q[S.tb.i]),mine:true}]);},
 tbrev(){if(!S.tb||S.tb.rev)return;S.tb.rev=true;flipIn=true;snd('reveal');render();say([{text:'الجواب: '+unesc(byId[S.tb.c].q[S.tb.i][2]),mine:true}]);},
 tbaward(d){if(!S.tb||!S.tb.rev)return;const t=+d.t;if(t!==-1&&t!==0&&t!==1)return;const p=byId[S.tb.c].q[S.tb.i][0];S.tb=null;
  if(t>=0){S.teams[t].score+=p;goEnd();render();snd('ding');stamp('+'+p,S.teams[t].name,TC[t],true);setTimeout(()=>{snd('fan');endVoice();},900);}else{render();snd('none');}},
 tbclose(){S.tb=null;render();},
 menu(){S.menu='main';render();},
 close(){if(VE&&VE.confirmDel){VE.confirmDel=false;render();return;}S.menu=null;render();},
 adj(d){S.teams[+d.t].score+=+d.v;render();},
 snd(){S.sound=!S.sound;if(S.sound)unlock();render();},
 fs(){const d=document,el=d.documentElement;try{const on=d.fullscreenElement||d.webkitFullscreenElement;const r=on?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(r&&r.catch)r.catch(()=>{});}catch(e){}},
 voice(){S.voice=!S.voice;unlock();render();if(S.voice)speakNow([{text:'تمام! أنا مقدّمكم الليلة، وبقرأ لكم كل سؤال.',mine:true}]);else hush();},
 readq(){const cu=S.cur;if(!cu||cu.intro)return;const c=byId[cu.c];speakNow([{text:spk(c,c.q[cu.i]),mine:!c.ai}]);},
 opt(d){if(d.k==='surp'||d.k==='final'||d.k==='kids'){S[d.k]=!S[d.k];save();render();}},
 gofinal(){if(S.screen!=='board')return;startFinal();},
 // v60: لو انقفلت الصفحة بعد آخر خانة، اللوحة تعطيكم زر تكمّلون منه
 boardon(){if(S.screen!=='board'||S.cur||Object.keys(S.played).length<TOT())return;if(isFeud())fmStart();else if(S.final)startFinal();else goEnd();},
 flock(d){const f=S.fin,i=+d.t;if(!f||f.ph!=='bet'||(i!==0&&i!==1)||f.lock[i])return;
  const el=app.querySelector(`[data-bet="${i}"]`),raw=digits(el?el.value:f.draft[i]),v=raw===''?NaN:parseInt(raw,10),mx=maxBet(i);
  if(!(v>=0&&v<=mx)){const er=document.getElementById('ferr'+i);if(er)er.textContent=`اكتبوا رقمًا من 0 إلى ${mx}.`;if(el)el.focus();return;}
  f.bets[i]=v;f.lock[i]=true;f.draft[i]='';snd('lock');render();},
 fshow(){const f=S.fin;if(!f||f.ph!=='bet'||!f.lock[0]||!f.lock[1])return;f.ph='q';f.rem=FS;f.up=false;popIn=true;render();snd('pop');
  const c=byId[f.c],go=()=>{const x=S.fin;if(x&&x.ph==='q'&&!x.endAt&&!x.up&&x.rem===FS)fStart();};
  if(S.voice&&CAP.tts){speakNow([{text:spk(c,c.q[f.i]),mine:!c.ai}]).then(go);setTimeout(go,16000);}else go();},
 frev(){const f=S.fin;if(!f||f.ph!=='q')return;stopTimer();f.ph='rev';flipIn=true;snd('reveal');render();const c=byId[f.c];say([{text:'الجواب: '+unesc(c.q[f.i][2]),mine:!c.ai}]);},
 fmark(d){const f=S.fin,i=+d.t;if(!f||f.ph!=='rev'||(i!==0&&i!==1)||(d.v!=='1'&&d.v!=='0'))return;f.ok[i]=d.v==='1';render();},
 fdone(){const f=S.fin;if(!f||f.ph!=='rev'||f.ok[0]==null||f.ok[1]==null)return;
  S.lastFin=[0,1].map(i=>{const b=+f.bets[i]||0,before=S.teams[i].score;S.teams[i].score=Math.max(0,before+(f.ok[i]?b:-b));return {bet:b,ok:!!f.ok[i],before:before};});
  S.fin=null;goEnd();render();rollFin();snd('drum');setTimeout(()=>{snd('fan');endVoice();},1500);},
 shres(){const txt=shareText(),btn=document.getElementById('share');
  const ok=()=>{if(btn)btn.innerHTML=icon('copy')+'انسخت النتيجة';};
  const fb=()=>{try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const r=document.execCommand('copy');ta.remove();if(r)ok();}catch(e){}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,fb);else fb();}catch(e){fb();}},
 rminfo(){S.menu='remote';render();},
 toremote(){location.hash='remote';},
 tour(){S.menu=null;S.screen=S.screen==='home'?'home':S.screen;TOUR=0;if(S.screen!=='home'){S.screen='home';}render();},
 tnext(){TOUR++;if(TOUR>=tSteps().length)tourDone();render();},
 tskip(){tourDone();render();},
 share(d){const x=(S.custom||[]).find(c=>c.id===d.id);if(!x)return;shOut=shareCode(x);const done=ok=>{aiMsg=ok?`نسخنا رمز «${esc(x.n)}». أرسلوه لربعكم، ويلصقونه في «عندكم رمز فئة من أحد؟».`:`انسخوا الرمز اللي تحت وأرسلوه لربعكم.`;paintAI();const el=document.getElementById('shcode');if(el&&!ok){el.focus();el.select();}};
  try{navigator.clipboard.writeText(shOut).then(()=>done(true),()=>done(false));}catch(e){done(false);}},
 tvmode(){location.hash='';},
 aistop(){if(aiCtl)aiCtl.abort();},
 aifrom(){const q=(S.find||'').trim();if(q)aiMake(q);},
 rc(d){if(!RJ||!R||!RC[d.a])return;const m={a:d.a};if(R.cur&&R.cur.k)m.q=R.cur.k;if(d.id)m.id=d.id;if(d.i)m.i=d.i;if(d.t)m.t=d.t;if(d.l)m.l=d.l;if(d.v)m.v=d.v;
  try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
  RJ.emit('cmd',m).catch(e=>{rErr=e&&e.code==='not_permitted'?'حسابكم ما يقدر يتحكّم بهذه اللعبة. افتحوها بنفس حساب الشاشة.':'ما وصل الأمر للشاشة. جرّبوا مرة ثانية.';renderRemote();});},
 rchange(){if(RJ){const x=RJ;RJ=null;x.leave().catch(()=>{});}R=null;rCode='';rDraft='';rStatus='off';rErr='';renderRemote();const el=document.getElementById('rcode');if(el){el.value='';el.focus();}},
 finish(){stopTimer();hush();S.cur=null;S.menu=null;S.fin=null;goEnd();render();snd('fan');endVoice();},
 newq(){S.menu='confirm';render();},
 endq(){S.menu='endconfirm';render();},
 reset(){stopTimer();hush();const n=S.teams.map(x=>x.name),keep={secs:S.secs,host:S.host,sound:S.sound,voice:S.voice,custom:S.custom,code:S.code,mode:S.mode,surp:S.surp,final:S.final,players:S.players,vcats:S.vcats};S=def();n.forEach((x,i)=>{S.teams[i].name=x;});Object.assign(S,keep);render();},
 vnew(){VE={id:'',n:'',slots:[0,1,2,3,4,5].map(vSlot),sel:-1,busy:{},err:'',trash:[],added:[],confirmDel:false};S.screen='vedit';render();window.scrollTo(0,0);},
 vedit(d){const x=S.vcats.find(c=>c.id===d.id);if(!x)return;VE={id:x.id,n:x.n,slots:x.q.map(r=>{const m=r[5],o=Object.assign(vSlot(),{q:r[1],ans:r[2],note:r[3]||''});if(m&&m.k==='vid')Object.assign(o,{t:'vid',v:m.v,fname:typeof m.fn==='string'?m.fn.slice(0,60):'',dur:Math.max(0,+m.d||0),a:Math.max(0,+m.a||0),b:Math.max(0,+m.b||0),mode:vMode(m.mode)});else if(m&&m.k==='pic')Object.assign(o,{t:'pic',p:m.v,pmode:pMode(m.mode)});return o;}),sel:-1,busy:{},err:'',trash:[],added:[],confirmDel:false};S.screen='vedit';render();window.scrollTo(0,0);},
 vcut(d){const e=VE,i=+d.i;if(!e||!(i>=0&&i<6)||!e.slots[i].v)return;e.sel=i;render();},
 vsetA(){const e=VE;if(!e||e.sel<0)return;const p=document.getElementById('vcutp'),x=e.slots[e.sel];if(!p)return;const t=+p.currentTime.toFixed(2),dur=x.dur||p.duration;
  x.a=t;if(!(x.b>t+.3)||x.b-t>VSEG)x.b=+Math.min(isFinite(dur)&&dur>t+.3?dur:t+20,t+20).toFixed(2);vTimes();},
 vsetB(){const e=VE;if(!e||e.sel<0)return;const p=document.getElementById('vcutp'),x=e.slots[e.sel];if(!p)return;const t=+p.currentTime.toFixed(2);
  if(t<=x.a+.3){vTimes('النهاية لازم تكون بعد البداية.');return;}
  x.b=t-x.a>VSEG?+(x.a+VSEG).toFixed(2):t;vTimes(t-x.a>VSEG?`قصّرناه إلى ${VSEG} ثانية.`:'');},
 vtry(){const e=VE;if(!e||e.sel<0)return;const p=document.getElementById('vcutp'),x=e.slots[e.sel];if(!p)return;const run=url=>{if(!url||!p.isConnected)return;mediaStop();playSeg(p,url,x.a,x.b,()=>{});};const u=vCached(x.v);if(u)run(u);else vidURL(x.v).then(run);},
 vnudge(d){const p=document.getElementById('vcutp'),v=+d.v;if(!p||!isFinite(v)||Math.abs(v)>10)return;if(p._seg)p._seg();try{p.pause();}catch(err){}const dur=isFinite(p.duration)&&p.duration>0?p.duration:Infinity;try{p.currentTime=Math.min(Math.max(0,p.currentTime+v),dur);}catch(err){}},
 vcutok(){const e=VE;if(!e)return;const p=document.getElementById('vcutp');if(p){if(p._seg)p._seg();try{p.pause();}catch(err){}}mediaStop();vFocus=e.sel>=0?`[data-act="vcut"][data-i="${e.sel}"]`:'';e.sel=-1;render();},
 vsave(){const e=VE;if(!e)return;
  e.slots.forEach((x,i)=>{const qi=app.querySelector(`[data-vq="${i}"]`),ai=app.querySelector(`[data-va="${i}"]`);if(qi)x.q=qi.value;if(ai)x.ans=ai.value;});
  const ne=document.getElementById('vname');if(ne)e.n=ne.value;
  const clean=(v,n)=>String(v||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
  if(Object.keys(e.busy).length){e.err='استنّوا لين تنحفظ كل الصور والمقاطع.';render();return;}
  if(!clean(e.n,24)){e.err='اكتبوا اسم للفئة.';render();const el=document.getElementById('vname');if(el)el.focus();return;}
  const miss=e.slots.findIndex(x=>!(x.t==='txt'?clean(x.q,200):x.t==='pic'?x.p:x.v)||!clean(x.ans,60));
  if(miss>=0){const x=e.slots[miss],what=x.t==='pic'&&!x.p?'اختاروا صورة':x.t==='vid'&&!x.v?'اختاروا فيديو':x.t==='txt'&&!clean(x.q,200)?'اكتبوا السؤال':'اكتبوا الجواب';e.err=`السؤال ${miss+1} ناقص: ${what}.`;render();const el=app.querySelector(x.t==='txt'&&!clean(x.q,200)?`[data-vq="${miss}"]`:`[data-va="${miss}"]`);if(el)el.focus();return;}
  const media=e.slots.some(x=>x.t!=='txt'),wasV=/^vc/.test(e.id),wasA=/^ai/.test(e.id);
  if(media&&!wasV&&S.vcats.length>=VMAX){e.err=`عندكم ${VMAX} فئات فيها صور أو فيديو، وهذا الحد. احذفوا وحدة أو خلّوا الأسئلة نص.`;render();return;}
  const id=media?(wasV?e.id:'vc'+Date.now().toString(36)):(wasA?e.id:'ai'+Date.now().toString(36)),isNew=!e.id,name=clean(e.n,24);
  const qs=e.slots.map((x,i)=>{const q=clean(x.q,200),a=clean(x.ans,60),n=clean(x.note,160);
   if(x.t==='pic')return [PTS[i],q||PQ,a,n,'',{k:'pic',v:x.p,mode:pMode(x.pmode)}];
   if(x.t==='vid')return [PTS[i],q||VQ,a,n,'',{k:'vid',v:x.v,a:+(+x.a||0).toFixed(2),b:+(+x.b||0).toFixed(2),mode:vMode(x.mode),fn:clean(x.fname,60),d:+(+x.dur||0).toFixed(2)}];
   return [PTS[i],q,a,''];});
  // فئة صارت نص بس تنتقل لفئاتكم العادية (تنشارك برمز)، واللي فيها صور أو فيديو تبقى في هذا الجهاز
  if(e.id&&e.id!==id){S.vcats=S.vcats.filter(c=>c.id!==e.id);S.custom=(S.custom||[]).filter(c=>c.id!==e.id);delete byId[e.id];S.picks=S.picks.map(p=>p===e.id?id:p);}
  if(media){const cat={id:id,n:name,q:qs};S.vcats=[cat].concat(S.vcats.filter(c=>c.id!==id)).slice(0,VMAX);regV(cat);}
  else{const cat={id:id,n:name,own:1,q:qs};S.custom=[cat].concat((S.custom||[]).filter(x=>x.id!==id)).slice(0,12);reg(cat);}
  VE=null;const used=usedKeys();e.trash.concat(e.added).forEach(k=>{if(!used.has(k))idbDel(k);});
  const room=isNew&&canPlay()&&S.picks.length<6&&!S.picks.includes(id);if(room)S.picks.push(id);
  OWNMSG=`انحفظت فئة <b>«${esc(name)}»</b>${room?' وانحسبت من اختياركم':''}.${media?'':' تقدرون تشاركونها من «شاركوا فئة مع ربعكم».'}`;
  aiFresh=id;S.find='';S.screen='pick';save();render();const b=document.getElementById('ownbox');if(b)b.scrollIntoView({block:'center'});},
 vcancel(){mediaStop();vDiscard();S.screen='pick';render();const b=document.getElementById('ownbox');if(b)b.scrollIntoView({block:'center'});},
 vdel(){if(!VE||!VE.id)return;VE.confirmDel=true;render();},
 vdelno(){if(VE){VE.confirmDel=false;vFocus='[data-act="vdel"]';render();}},
 vdelok(){const e=VE;if(!e||!e.id)return;VE=null;S.vcats=S.vcats.filter(c=>c.id!==e.id);S.custom=(S.custom||[]).filter(c=>c.id!==e.id);delete byId[e.id];S.picks=S.picks.filter(id=>id!==e.id);OWNMSG='انحذفت الفئة.';save();
  const used=usedKeys();e.slots.flatMap(x=>[x.v,x.p]).concat(e.trash,e.added).forEach(k=>{if(k&&!used.has(k))idbDel(k);});
  S.screen='pick';render();const b=document.getElementById('ownbox');if(b)b.scrollIntoView({block:'center'});},
 again(){S.teams.forEach(x=>{x.score=0;x.used={};});S.played={};S.stk={t:-1,n:0};S.bst={t:-1,n:0};S.picks=[];S.cur=null;S.tb=null;S.tbSeen=[];S.fin=null;S.sp={};S.pp={};S.pi=[0,0];S.lastFin=null;S.turn=0;if(isFeud()){S.picks=['fdg'];S.screen='home';ACT.start();return;}S.screen='pick';render();window.scrollTo(0,0);},
 home(){S.tb=null;S.screen='home';render();window.scrollTo(0,0);}};
app.addEventListener('click',e=>{
 unlock();actx();const el=e.target;
 {const sl=el.closest&&el.closest('a[data-sp],a[data-nt]');if(sl)sbEvent(sl.dataset.sp?'ad_click':'note_click',sl.dataset.sp||sl.dataset.nt);}
 if(MODE()==='admin'&&el.classList&&el.classList.contains('adm-ov'))return;
 if(el.classList&&el.classList.contains('sheet')){if(el.classList.contains('tour'))ACT.tskip();else ACT.close();return;}
 const b=el.closest?el.closest('[data-act]'):null;
 if(!b||b.disabled)return;const k=b.dataset.act;
 // v60: ضغطة مزدوجة بعد إعطاء النقاط كانت تفتح الخانة اللي تحت الزر في الشاشة الجاية
 if(TAPLOCK.has(k)&&Date.now()<tapUntil)return;if(TAPSET.has(k))tapUntil=Date.now()+450;
 const f=ACT[k];if(f)f(b.dataset);});
var tapUntil=0;const TAPSET=new Set(['award','tbaward','hwin','hnone','fdo','fdx','fdpass','fdone']),TAPLOCK=new Set(['open','hcell','award','tbaward','hwin','hnone','fdo','fdx','fdpass','pick','jump']);
const dropZone=e=>VE&&S.screen==='vedit'&&e.target.closest?e.target.closest('[data-drop]'):null;
window.addEventListener('dragover',e=>{if(!VE||S.screen!=='vedit')return;e.preventDefault();const d=dropZone(e);if(e.dataTransfer)e.dataTransfer.dropEffect=d?'copy':'none';app.querySelectorAll('.vslot.over').forEach(x=>{if(x!==d)x.classList.remove('over');});if(d)d.classList.add('over');});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)app.querySelectorAll('.vslot.over').forEach(x=>x.classList.remove('over'));});
window.addEventListener('drop',e=>{if(!VE||S.screen!=='vedit')return;e.preventDefault();app.querySelectorAll('.vslot.over').forEach(x=>x.classList.remove('over'));const d=dropZone(e);if(!d)return;const fs=[...((e.dataTransfer&&e.dataTransfer.files)||[])],i=+d.dataset.drop;if(fs[0]&&/^image\//.test(fs[0].type||'')){VE.slots[i].t='pic';vSetPic(i,fs[0]);return;}vFiles(i,fs);});
app.addEventListener('submit',e=>{
 e.preventDefault();unlock();const f=e.target;
 if(f.id&&/^adm/.test(f.id)){admSubmit(f);return;}
 if(f.id==='gftake'){giftRedeem(f.code.value);return;}
 if(f.id==='qrepf'){qReportSend(f);return;}
 if(f.id==='ownf'){ownSave(f);return;}
 if(f.id==='dcf'){const el=document.getElementById('dccode');discCheck(el?el.value:'');return;}
 if(f.id==='accf'){accAuth('in');return;}
 if(f.id==='newpwf'){newPwSave(f);return;}
 if(f.id==='phf'){phoneSend(f);return;}
 if(f.id==='otpf'){phoneVerify(f);return;}
 if(f.id==='pwcodef'){pwRedeem(f.elements.code.value);return;}
 if(f.id==='accnamef'){const dn=cmsTxt(f.elements.dn.value,30);sbFetch('/rest/v1/profiles?user_id=eq.'+encodeURIComponent((ACC.prof&&ACC.prof.user_id)||''),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({display_name:dn})}).then(()=>{if(ACC.prof)ACC.prof.display_name=dn;ACC.msg='انحفظ الاسم';ACC.bad=0;render();}).catch(()=>{ACC.msg='ما انحفظ';ACC.bad=1;render();});return;}
 if(f.id==='evf'){const el=document.getElementById('evcode');evJoin(el?el.value:'');return;}
 if(f.id==='aif'){const el=document.getElementById('aiin');aiMake(el?el.value:'');}
 else if(f.id==='faf'){const el=document.getElementById('fain'),cu=S.cur;if(cu&&cu.fq>=0)autoFace(cu.fq,el?el.value:'');}
 else if(f.id==='aaf'){const el=document.getElementById('aain');autoSubmit(el?el.value:'');}
 else if(f.id==='rcf'){const el=document.getElementById('rcode');rConnect(el?el.value:'');}
 else if(f.id==='impf'){const el=document.getElementById('impin');impCat(el?el.value:'');}});
app.addEventListener('input',e=>{
 {const t=e.target;if(t&&t.dataset&&t.dataset.gmax){const c=gcut(t.value,+t.dataset.gmax);if(c!==t.value)t.value=c;}}
 {const g=e.target&&e.target.dataset&&e.target.dataset.gfcode;if(g){const L=giftList(),x=L.find(y=>y.ref===g);if(x){x.code=String(e.target.value||'').trim().toUpperCase().slice(0,24);giftSave(L);}return;}}
 const el=e.target;
 if(MODE()==='admin'&&admInput(el))return;
 if(el.id==='aain'){aDraft=el.value;return;}
 if(el.classList&&el.classList.contains('fmin')&&S.fm){const k=+el.dataset.k,p=S.fm.step==='p2'?1:0;S.fm.tx[p][k]=el.value;return;}
 if(el.id==='find'){S.find=el.value;applyFind();save();return;}
 if(el.id==='aiin'){aiTopic=el.value;return;}
 if(VE&&S.screen==='vedit'){const d=el.dataset||{};if(el.id==='vname'){VE.n=el.value;return;}if(d.vq!==undefined||d.va!==undefined){const x=VE.slots[+(d.vq!==undefined?d.vq:d.va)];if(d.vq!==undefined)x.q=el.value;else x.ans=el.value;const r=vReady(VE),w=document.getElementById('vready');if(w)w.textContent=r+' من 6 جاهزة';if(VE.err){VE.err='';const fe=app.querySelector('.vferr');if(fe)fe.remove();}return;}}
 if(el.id==='rcode'){const v=el.value.replace(/\D/g,'').slice(0,4);if(v!==el.value)el.value=v;rDraft=v;if(v.length===4)rConnect(v);return;}
 if(el.dataset&&el.dataset.players!==undefined){const i=+el.dataset.players;S.players[i]=el.value.split(/[،,\n]+/).map(x=>x.trim().slice(0,22)).filter(Boolean).slice(0,40);S.pi[i]=0;save();return;}
 if(el.dataset&&el.dataset.bet!==undefined&&S.fin){const i=+el.dataset.bet,neg=/[-−]/.test(el.value),v=digits(el.value).slice(0,6);if(el.value!==v)el.value=v;S.fin.draft[i]=v;const er=document.getElementById('ferr'+i);if(er)er.textContent=neg?'الرهان ما يكون بالسالب. اكتبوا رقمًا من 0.':'';save();return;}
 if(el.dataset&&el.dataset.team!==undefined){const i=+el.dataset.team;S.teams[i].name=gcut(el.value.trim(),22)||(i?'الفريق الثاني':'الفريق الأول');save();}});
app.addEventListener('change',e=>{const tg=e.target;if(MODE()==='admin'&&tg.dataset&&tg.dataset.up){admUpload(tg);return;}if(MODE()==='admin'&&tg.dataset&&tg.dataset.restore){const f=tg.files&&tg.files[0];tg.value='';if(f)admRestore(f);return;}if(VE&&S.screen==='vedit'){if(tg.dataset&&tg.dataset.vfile!==undefined){const fs=[...(tg.files||[])];tg.value='';vFiles(+tg.dataset.vfile,fs);return;}if(/^vm[0-5]$/.test(tg.name||'')){VE.slots[+tg.name.slice(2)].mode=vMode(tg.value);return;}if(tg.dataset&&tg.dataset.pfile!==undefined){const f=tg.files&&tg.files[0];tg.value='';if(f)vSetPic(+tg.dataset.pfile,f);return;}if(/^pm[0-5]$/.test(tg.name||'')){VE.slots[+tg.name.slice(2)].pmode=pMode(tg.value);return;}if(/^vt[0-5]$/.test(tg.name||'')){const x=VE.slots[+tg.name.slice(2)],t=OWNT.some(o=>o[0]===tg.value)?tg.value:'txt';x.t=t;vFocus=`[name=vt${tg.name.slice(2)}]:checked`;render();return;}}if(e.target.name==='secs'){const sv=+e.target.value;if(!(e.target.type==='radio'&&sv>=10&&sv<=300))return;S.secs=sv;save();}if(e.target.name==='host'){ACT.hostm({v:e.target.value});return;}if(e.target.name==='glen'){S.short=e.target.value==='short';save();render();return;}if(e.target.name==='mode'){S.mode=e.target.value==='buzz'?'buzz':'turn';save();const n=document.getElementById('modenote');if(n)n.textContent=modeNote();}});
document.addEventListener('pointerdown',e=>{const pk=e.target.closest&&e.target.closest('[data-peek]');if(!pk)return;e.preventDefault();pk.classList.add('show');
 const off=()=>{pk.classList.remove('show');removeEventListener('pointerup',off);removeEventListener('pointercancel',off);};addEventListener('pointerup',off);addEventListener('pointercancel',off);});
document.addEventListener('click',e=>{const pk=e.target.closest&&e.target.closest('[data-peek]');if(pk&&e.detail===0){pk.classList.add('show');clearTimeout(pk._t);pk._t=setTimeout(()=>pk.classList.remove('show'),2500);}});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-peek]'))e.preventDefault();});
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('[data-peek]'))e.preventDefault();});
document.addEventListener('keydown',e=>{
 if(PW.open&&e.key==='Escape'){e.preventDefault();ACT.pwx();return;}
 if(GF.open&&e.key==='Escape'){e.preventDefault();ACT.gfx();return;}
 if(CRED.open&&e.key==='Escape'){e.preventDefault();ACT.credx();return;}
 if(MAILS.open&&e.key==='Escape'){e.preventDefault();ACT.mailx();return;}
 if(REPQ&&e.key==='Escape'){e.preventDefault();ACT.qrepx();return;}
 if(OWN.open&&e.key==='Escape'){e.preventDefault();ACT.ownx();return;}
 if(MODE()==='admin'){if(e.key==='Escape'&&ADM.ed){e.preventDefault();ADM.ed=null;renderAdmin();}return;}
 if(S&&S.fin&&e.key==='Enter'&&e.target.dataset&&e.target.dataset.bet!==undefined){e.preventDefault();ACT.flock({t:e.target.dataset.bet});return;}
 if(S&&VE&&S.screen==='vedit'&&e.key==='Escape'&&MODE()==='tv'){if(VE.confirmDel){e.preventDefault();ACT.vdelno();}else if(VE.sel>=0){e.preventDefault();ACT.vcutok();}return;}
 if(S&&MODE()==='tv'&&TOUR>=0&&S.screen==='home'&&GSEL&&e.key==='Escape'){e.preventDefault();ACT.tskip();return;}
 if(!S||MODE()!=='tv'||e.target.tagName==='INPUT')return;
 if(introSkip){if(e.key===' '||e.key==='Enter'||e.key==='Escape'){e.preventDefault();introSkip();}return;}
 if(S.menu){if(e.key==='Escape')ACT.close();return;}
 const onBtn=!!(e.target.closest&&e.target.closest('button'));
 if(S.screen==='final'&&S.fin){if((e.key===' '||e.key==='Enter')&&!onBtn){if(S.fin.ph==='q'){e.preventDefault();ACT.frev();}else if(S.fin.ph==='bet'&&S.fin.lock[0]&&S.fin.lock[1]){e.preventDefault();ACT.fshow();}}return;}
 if(S.tb){
  if((e.key===' '||e.key==='Enter')&&!S.tb.rev&&!onBtn){e.preventDefault();ACT.tbrev();}
  else if(S.tb.rev&&(e.key==='0'||e.key==='1'||e.key==='2')){e.preventDefault();ACT.tbaward({t:e.key==='0'?-1:+e.key-1});}
  else if(e.key==='Escape'&&!S.tb.rev)ACT.tbclose();
  return;}
 const cu=S.cur;if(!cu)return;
 if(cu.intro){if((e.key===' '||e.key==='Enter')&&!onBtn){e.preventDefault();ACT.spgo();}else if(e.key==='Escape')ACT.cancel();return;}
 if(cu.m&&!cu.rev&&e.code==='KeyP'){e.preventDefault();ACT.mplay();return;}
 if(S.mode==='buzz'&&!cu.rev&&cu.buzz<0&&(e.code==='KeyL'||e.code==='KeyA')){e.preventDefault();ACT.buzz({t:e.code==='KeyL'?'0':'1'});return;}
 if(fdOn(cu)){if(cu.phase==='face'&&!cu.rev&&cu.fq<0&&(e.code==='KeyL'||e.code==='KeyA')){e.preventDefault();ACT.fbuzz({t:e.code==='KeyL'?'0':'1'});}else if(cu.rev&&(e.key===' '||e.key==='Enter')&&!onBtn){e.preventDefault();ACT.award({t:String(cu.win)});}return;}
 if(cu.m&&cu.m.k==='feud'&&!cu.rev&&/^[1-8]$/.test(e.key)){e.preventDefault();ACT.fdo({i:String(+e.key-1)});return;}
 if(cu.m&&cu.m.k==='feud'&&!cu.rev&&(e.code==='KeyX'||e.key==='x'||e.key==='X')){e.preventDefault();ACT.fdx();return;}
 if((e.key===' '||e.key==='Enter')&&!cu.rev&&!onBtn&&cu.phase!=='face'){e.preventDefault();ACT.reveal();}
 else if(cu.rev&&(e.key==='0'||e.key==='1'||e.key==='2')){e.preventDefault();ACT.award({t:e.key==='0'?-1:+e.key-1});}
 else if(e.key==='Escape'&&!cu.rev)ACT.cancel();});
window.addEventListener('hashchange',()=>{
 const m=MODE();if(m===curMode){if(m==='host'){HOSTR=0;window.scrollTo(0,0);render();}return;}curMode=m;window.scrollTo(0,0);
 if(m!=='tv'){stopTimer();hush();if(S&&S.cur&&!S.cur.rev){S.cur.paused=true;S.cur.hold=false;}if(introSkip)introSkip();if(RMr){const x=RMr;RMr=null;rmPeers=0;x.leave().catch(()=>{});}}
 if(m!=='remote'&&RJ){const x=RJ;RJ=null;x.leave().catch(()=>{});R=null;rStatus='off';rErr='';}
 if(m==='host'){document.title='QAtch: بطاقة المقدّم';HOSTR=0;render();return;}
 if(m==='remote'){document.title='QAtch: جوال المقدّم';renderRemote();if(CAP.room)rAuto();}
 else if(m==='admin'){document.title='مركز التحكم: QAtch';ADM.ed=null;renderAdmin();admLogSub2();}
 else{document.title='QAtch';render();if(CAP.room)tvJoin();}});
setInterval(()=>{
 if(MODE()==='tv'){if(RMr&&rmPeers)bcast(true);}
 else if(RJ){if(rStatus!=='live'||Date.now()-rLastAt>9000)rHello();if(rStatus==='live'&&Date.now()-rLastAt>16000)rSetStatus('wait');}},4000);
const H=window.claude&&window.claude.hot;
if(H&&typeof H.snapshot==='function')H.snapshot(()=>{if(S&&S.cur&&S.cur.endAt)S.cur.rem=Math.max(0,(S.cur.endAt-Date.now())/1000);if(S&&S.fin&&S.fin.endAt)S.fin.rem=Math.max(0,(S.fin.endAt-Date.now())/1000);return S;});
// v40: لعبة التجربة: فئاتها ثابتة، واختيار الفئات يحتاج باقة
['pick','rnd','clr','vnew','vedit','go','fstart','again'].forEach(k=>{const f=ACT[k];if(!f)return;ACT[k]=function(){if(!canPlay()){openWhy();return;}return f.apply(this,arguments);};});
{const s0=ACT.start;ACT.start=function(){const pd=paid();if(!pd&&!freeLeft()){openWhy();return;}const t0=S.t0,r=s0.apply(this,arguments);if(S.t0!==t0){S.pg=true;if(pd)spendGame();else S.freeRun=1;}return r;};}
// v60: اللعبة المجانية تنحسب أول ما تنعطى نقاط، مو أول ما تفتحون اللوحة (اللي يجرّب الإعدادات ويطلع ما يخسرها)
{const ge=goEnd;goEnd=function(){try{if(S&&S.freeRun&&Object.keys(S.played||{}).length){S.freeRun=0;useFree();}}catch(e){}return ge.apply(this,arguments);};}
function freeHook(keys){keys.forEach(k=>{const f=ACT[k];if(!f)return;ACT[k]=function(){const r=f.apply(this,arguments);try{if(S&&S.freeRun&&S.screen!=='hrf'){S.freeRun=0;useFree();save();}if(S&&S.screen==='hrf'&&typeof HF!=='undefined'&&HF&&HF.freeRun){HF.freeRun=0;useFree();hfSave();}}catch(e){}return r;};});}
freeHook(['award','tbaward','fdo','fdpass','fdx']);
pick=(p0=>function(){const tp=!canPlay();return p0().replace(/(<main class="wrap pick qsite">[\s\S]*?<\/header>)/,m=>(tp?m.replace('<main class="wrap pick qsite">','<main class="wrap pick qsite trialp">'):m)+trialNote());})(pick);
home=(h0=>function(){return h0().replace('<main class="home qsite setup1">',m=>'<div class="qnote">'+(paid()?passChip():trialNote())+'</div>'+m);})(home);
{const tl=ACT.tolaunch;ACT.tolaunch=function(){DLY.on=false;MYG.on=false;return tl.apply(this,arguments);};const pg=ACT.pickgame;ACT.pickgame=function(){DLY.on=false;MYG.on=false;return pg.apply(this,arguments);};}
const boot=d=>{S=load(d);curMode=MODE();if(curMode==='remote'){document.title='QAtch: جوال المقدّم';renderRemote();}else if(curMode==='admin'){document.title='مركز التحكم: QAtch';renderAdmin();}else{try{if(!localStorage.getItem(TOURK)&&S.screen==='home')TOUR=0;}catch(e){}render();if(S.screen==='final'&&S.fin&&S.fin.ph==='q'&&!S.fin.up)fStart();}initCaps();if(curMode==='tv')setTimeout(vGC,4000);
 if(PREVIEW){TOUR=-1;const pg=(location.search.match(/pg=(taza|feud)/)||[])[1];if(pg&&S.screen==='home'&&!GSEL)setTimeout(()=>{ACT.pickgame({g:pg});TOUR=-1;render();},300);}
 if(WEB&&SBS&&!PREVIEW)accLoad().then(()=>{if(ACC.bad)render();});};
if(H&&typeof H.ready==='function')H.ready(boot);else boot((H&&H.data)||{});
app.addEventListener('keydown',e=>{const el=e.target;if(!el.classList||!el.classList.contains('fmin')||e.key!=='Enter')return;e.preventDefault();const k=+el.dataset.k,nx=document.getElementById('fmi'+(k+1));if(nx)nx.focus();else{const f=S.fm;if(f&&(f.step==='p1'||f.step==='p2'))ACT.fmdone({p:f.step==='p1'?'0':'1'});}});
// v47: في «وش قالوا الناس؟» لما تتغيّر المرحلة (جرس، نلعب/نمرّر، ✕، سرقة) نخلي أزرارها قدّام العين بدون نزول
let FDVK='';
render=(r0=>function(){const r=r0.apply(this,arguments);try{const cu=S&&S.cur;if(MODE()!=='tv'||!isFeud()||!cu||cu.rev){FDVK='';return r;}
 const k=[cu.c,cu.i,cu.phase,cu.fq,cu.fw,(cu.x||0),cu.wait?1:0].join(':');if(k===FDVK)return r;FDVK=k;
 requestAnimationFrame(()=>{const el=document.querySelector('.pads')||document.querySelector('[data-act="fplay"]')||document.querySelector('.tapbox')||document.querySelector('.aform');if(!el)return;const g=el.closest('.acts')||el,b=g.getBoundingClientRect();if(b.bottom>innerHeight-8||b.top<0)(g.nextElementSibling&&g.nextElementSibling.classList.contains('acts')?g.nextElementSibling:g).scrollIntoView({block:'end',behavior:RM()?'auto':'smooth'});});}catch(e){}return r;})(render);
// v47: لو طلعتوا من التطبيق أو قفلتوا الشاشة وسؤال مفتوح، الوقت يوقف لين ترجعون
document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState!=='hidden'||MODE()!=='tv')return;const cu=S&&S.cur;if(cu&&!cu.rev&&!cu.up&&!cu.paused&&!cu.mplay&&ACT.pause){ACT.pause();save();}}catch(e){}});
// للاختبارات فقط: يوصّل للحالة من Playwright (المتغيرات let/const ما تبان من page.evaluate)
function __qa(){return {S:S,byId:byId,nrmQ:nrmQ,BUNDLES:BUNDLES,trialCats:trialCats};}
ACT.ageset=d=>{const v=d&&d.v==='u13'?'u13':'13';try{localStorage.setItem(AGEK,v);}catch(e){}if(typeof natPut==='function')natPut(AGEK);render();};
// v84: «مصادر الصور» شلناها من أسفل الصفحة؛ تنفتح من رابط في صفحة الشروط (privacy.html#credits ← ./#credits)
function credHash(){try{if(location.hash==='#credits'){CRED.open=1;history.replaceState(null,'',location.pathname+location.search);render();}}catch(e){}}
setTimeout(credHash,0);window.addEventListener('hashchange',credHash);
}
