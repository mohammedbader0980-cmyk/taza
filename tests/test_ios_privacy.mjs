// يتأكد إن ios-privacy.mjs يضيف ملف الخصوصية للمشروع الحقيقي حق Capacitor، بدون تكرار
import {addPrivacy} from '../scripts/ios-privacy.mjs';
import {readFileSync,existsSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';import {join} from 'node:path';
const f=[],ok=(c,n)=>{if(!c)f.push(n);};const req=createRequire(import.meta.url);
const d=mkdtempSync(join(tmpdir(),'cap'));
execSync(`tar xzf node_modules/@capacitor/cli/assets/ios-spm-template.tar.gz -C ${d}`);
const src=readFileSync(join(d,'App/App.xcodeproj/project.pbxproj'),'utf8');
ok(!src.includes('PrivacyInfo'),'القالب فيه الملف أصلًا');
const parse=t=>{const p=join(d,'t.pbxproj');writeFileSync(p,t);const x=req('xcode').project(p);x.parseSync();return x.hash.project.objects;};
const check=(t,n)=>{const o=parse(t);
 const refs=Object.entries(o.PBXFileReference).filter(([k,v])=>v.path&&/PrivacyInfo/.test(v.path));ok(refs.length===1,n+': مرجع واحد');
 const id=refs[0]&&refs[0][0],g=Object.values(o.PBXGroup).find(v=>v.path==='App'&&v.children);ok(g&&g.children.filter(c=>c.value===id).length===1,n+': داخل مجلد App');
 const bf=Object.entries(o.PBXBuildFile).filter(([k,v])=>v.fileRef===id);ok(bf.length===1,n+': ملف بناء واحد');
 const r=Object.values(o.PBXResourcesBuildPhase).find(v=>v.files);ok(r&&bf[0]&&r.files.filter(c=>c.value===bf[0][0]).length===1,n+': داخل Resources مرة وحدة');};
const a=addPrivacy(src);check(a,'جديد');ok(addPrivacy(a)===a,'الإعادة ما تغيّر شي');
// مضاف يدويًا من Xcode بأرقام ثانية
const m=a.replaceAll('51A7C4000000000000000001','AAAAAAAAAAAAAAAAAAAAAAA1').replaceAll('51A7C4000000000000000002','AAAAAAAAAAAAAAAAAAAAAAA2');
ok(addPrivacy(m)===m,'المضاف يدويًا ما يتكرر');
let threw=false;try{addPrivacy('x');}catch(e){threw=true;}ok(threw,'مشروع غريب يعطي خطأ واضح');
for(const p of ['scripts/ios-setup.sh','.github/workflows/ios.yml'])ok(!/xcodeproj --no-document|ruby -e|gem install/.test(readFileSync(p,'utf8')),p+' ما يحتاج Ruby');
console.log('FAILS:',f.length?f:'none');process.exit(f.length?1:0);
