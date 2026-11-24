// v10: أقسام جديدة: تحديات، إسلامي، كورة ورياضة، دول وجغرافيا
GROUPS.splice(GROUPS.findIndex(g=>g.k==='media'),0,{k:'fun',n:'تحديات',s:'تمثيل ورسم وتخمين، حماس الجمعة'});
GROUPS.splice(GROUPS.findIndex(g=>g.k==='gen'),0,{k:'isla',n:'إسلامي',s:''},{k:'sport',n:'كورة ورياضة',s:''},{k:'world',n:'دول وجغرافيا',s:''});
[['isl','isla'],['foot','sport'],['sports','sport'],['geo','world'],['caps','world'],['flags','world'],['money','world'],['flagz','world']].forEach(([id,g])=>{const c=CATS.find(x=>x.id===id);if(c)c.g=g;});
