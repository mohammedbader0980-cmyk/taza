const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');const HQ=new Function(src+';return HQ;')();
const norm=s=>s.trim().replace(/^ال/,'').replace(/^[أإآ]/,'ا');let bad=0,n=0,seen=new Set();
for(const [L,qs] of Object.entries(HQ)){if(qs.length<8){console.log('few',L,qs.length);bad++;}
 for(const [q,a] of qs){n++;const f=norm(a)[0];if(f!==L){console.log('BAD',L,a);bad++;}
  if(q.includes(a)){console.log('LEAK',L,a);bad++;}const k=q;if(seen.has(k)){console.log('DUP',q);bad++;}seen.add(k);}}
console.log('letters',Object.keys(HQ).length,'questions',n,'problems',bad);
