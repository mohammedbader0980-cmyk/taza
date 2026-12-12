// v22: ترتيب الفئات. ما فيه فئات جديدة: دمجنا الفئات المرقّمة في وحدة، ووزّعنا الكل على أقسام أوضح.
(()=>{
 const find=id=>CATS.find(c=>c.id===id);
 // 1) دمج الفئات المكررة بالرقم: كل أسئلتها تصير في فئة وحدة
 const MERGE=[['rev1',['rev2'],'كلمات معكوسة'],['tf1',['tf2'],'صح ولا غلط'],['lst1',['lst2'],'عدّوها'],['near1',['near2','near3'],'الأقرب يفوز'],
  ['zom1',['zom2'],'ركّز شوي'],['ord1',['ord2'],'رتّبها'],['blr1',['blr2'],'وضّح شوي']];
 MERGE.forEach(([keep,drops,name])=>{const k=find(keep);if(!k)return;drops.forEach(id=>{const d=find(id);if(!d)return;k.q=k.q.concat(d.q);CATS.splice(CATS.indexOf(d),1);});k.n=name;});
 // أسئلة تكررت بعد الدمج مع فئات ثانية
 {const n=find('near1');if(n)n.q=n.q.filter(q=>!/كم عظمة في (يد|جسم)|كم ولاية في الولايات المتحدة/.test(q[1]));}
 // 2) الأقسام وترتيبها
 const G=[
  ['fresh','أخبار 2026','تتحدّث مع الأخبار',['now','y26','gulf','stars','wc']],
  ['omn','عُمان','ولايات وتاريخ وتراث وأكل وأمثال، والكرة والدراما العُمانية',['om','wly','otr','oth','okl','omth','omf','omd','omp']],
  ['kidm','عالم الصغار','صور تتحرك، وأصوات تقلّدونها، وظلال وألغاز للأطفال',['kvoc','kvcn','kanm','kshd','kcnt','kodd','khol','kzm','kabc','kclr','kstr','kjob']],
  ['rmd','رمضان','أجواء الشهر وسفرته وعاداته، والعيد والقرنقشوه',['rmd1','rmd2','rmd3','rmd4','rmd5','rmda','rmdt','rmdf']],
  ['feud','سألنا الناس','سألنا 100 شخص… وانتو خمّنوا وش قالوا',['fd1','fd2','fd3','fd4','fd5','fd6','fd7','fd8']],
  ['perf','تمثيل ورسم','واحد يمثّل أو يرسم، والباقي يخمّنون',['act1','act2','act3','act4','act5','act6','act7','drw1','drw2','drw3']],
  ['puz','ألغاز وحروف','مين أنا، حروف، بدون نقاط، وإيموجي',['who1','who2','who3','who4','who5','let1','let2','let3','let4','let5','und1','und2','und3','und4','und5','rev1','emop','emos','emof']],
  ['fast','تخمين وسرعة','صح ولا غلط، الأقرب، رتّبها، والصور المقرّبة',['tf1','near1','lst1','ord1','zom1','blr1','mth']],
  ['media','صوت ومقاطع','فئات تسمعونها وتشوفونها على الشاشة',['sfx','mel','eye']],
  ['ksa','السعودية','مدنها وتاريخها وتراثها وأكلها وكورتها ومشاهيرها',['ksac','ksam','ksah','ksat','ksaf','ksak','ksas','ksap']],
  ['kw','الكويت','مدنها وتاريخها وتراث الغوص وأكلها وكورتها ومشاهيرها',['kwc','kwm','kwh','kwt','kwf','kwk','kws','kwp']],
  ['uae','الإمارات','مدنها وتاريخها وتراثها وأكلها وكورتها ومشاهيرها',['uaec','uaem','uaeh','uaet','uaef','uaek','uaes','uaep']],
  ['qat','قطر','مدنها وتاريخها وتراثها وأكلها وكورتها ومشاهيرها',['qatc','qatm','qath','qatt','qatf','qatk','qats']],
  ['bah','البحرين','تاريخها وتراثها وأكلها وكورتها ومشاهيرها',['bahc','bahh','baht','bahf','bahk','bahs']],
  ['gulf','الخليج وثقافتنا','تاريخنا وأكلنا ولهجتنا وأمثالنا، والصقور والهجن وألعاب زمان والشعر النبطي',['gcc','hist','food','dial','prov','sea','arab','lit','cof','rstr','sqr','hjn','shbg','bkh','ars','nbt']],
  ['know','معلومات عامة','ألغاز وأرقام وتقنية وماركات',['riddle','num','nick','inv','eng','tech','code','social','brands','cars','mus','wfood','comp','avia']],
  ['life','البيت والحياة','المطبخ والحلويات والفواكه، واللبس والأجهزة والبيت',['ktch','swt','frt','fash','gadg','hmf']],
  ['scin','علوم وطبيعة','من جسم الإنسان لين الفضاء',['sci','space','body','med','chem','phy','animals','bird','ins','ocn','wthr','enrg','dino','plnt','volc']],
  ['world','دول وتاريخ','عواصم وأعلام وعملات، وتاريخ العالم',['geo','caps','flags','flagw','flagz','money','arc','wnd','ctry','lang','trv','whist','ww','art','anc']],
  ['isla','إسلامي','القرآن والأنبياء والسيرة والصحابة',['qrn','anb','sira','shb','isl','ihist','hjj','asma','adhk','fiqh']],
  ['sport','كورة ورياضة','الكورة وكأس العالم والنجوم والرياضات الثانية',['foot','wch','epl','cr7','lm10','sports','oly','nba','f1','tns','box','bdor','ucl','wwe']],
  ['clb','أندية خليجية وعالمية','الهلال والنصر والاتحاد والأهلي والسد والعين، وأندية أوروبا',['hil','nsr','itt','ahl','ain','sadd','kwsc','rma','fcb','lfc','mun','fcbay','ita','eur2']],
  ['gs','مسلسلات خليجية وعربية','من درب الزلق لين شارع الأعشى',['darb','tash','freej','bomb','kwd','msr','asha','ghm','khy','asf','rsh','mnw','dfq','sbm','shk','bab','hajan','zeer','haiba','dayaa']],
  ['ws','مسلسلات عالمية','كل مسلسل فئة بروحه',['friends','breaking','prison','got','paper','squid','stranger','wed','peaky','sherlock','ertu','osman','kpop','trk','qshow']],
  ['flm','أفلام','من هوليوود لين الكوميديا المصرية',['movies','egc','hp','mcu','dc','gflm','bly']],
  ['an','أنمي وكرتون','كل أنمي فئة بروحه',['sbob','tomj','mbean','majed','grend','tayeb','conan','dball','poke','op','naruto','hunter','aot','demon','jjk','dn','bl','cn','pix']],
  ['vg','ألعاب فيديو','من ماريو لين فورتنايت',['games','nin','mine','bat','oldtoy']]];
 // v60: اللاعب من دول الخليج (حسب توقيت جهازه) يشوف قسم «دول الخليج» ثاني قسم، وفئات بلده أول
 {let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  const pre={'Asia/Riyadh':'ksa','Asia/Kuwait':'kw','Asia/Dubai':'uae','Asia/Qatar':'qat','Asia/Bahrain':'bah'}[tz];
  // v68: كل دولة لها قسم مثل عُمان؛ قسم بلد اللاعب يطلع ثاني قسم
  if(pre){const i=G.findIndex(g=>g[0]===pre);if(i>1){const g=G.splice(i,1)[0];G.splice(1,0,g);}}}
 const order=[];
 G.forEach(([k,n,s,ids])=>{ids.forEach(id=>{const c=find(id);if(c&&!order.includes(c)){c.g=k;order.push(c);}});});
 // أي فئة ما انذكرت تبقى في قسم قريب منها بدل ما تضيع
 CATS.forEach(c=>{if(!order.includes(c)){if(!G.some(g=>g[0]===c.g))c.g=c.fmt?'puz':'know';order.push(c);}});
 CATS.length=0;order.forEach(c=>CATS.push(c));
 GROUPS.length=0;G.forEach(([k,n,s])=>GROUPS.push({k,n,s}));
})();
// لعبة «وش قالوا الناس» الكاملة: فئة مخفية تجمع أسئلة الفئات الثلاث، وتنسحب منها 6 جولات (×1 ×1 ×2 ×2 ×3 ×3)
(()=>{const src=['fd1','fd2','fd3','fd4','fd5','fd6','fd7','fd8'].map(id=>CATS.find(c=>c.id===id)).filter(Boolean);
 if(src.length)CATS.push({id:'fdg',g:'_feud',fmt:'feud',media:1,hidden:1,n:'وش قالوا الناس',ic:'chat',t:'سألنا 100 شخص…',q:[].concat(...src.map(c=>c.q))});})();
