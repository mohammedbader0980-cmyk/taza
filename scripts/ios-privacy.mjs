// يضيف ملف الخصوصية حق Apple لمشروع Xcode بدون Ruby ولا sudo.
// آمن لو انعاد: إذا الملف مضاف من قبل (حتى يدويًا من Xcode) ما يكرره.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const NAME='PrivacyInfo.xcprivacy',REF='51A7C4000000000000000001',BUILD='51A7C4000000000000000002';

// يرجع نص project.pbxproj بعد إضافة الملف لهدف App
export function addPrivacy(src){
  let p=src;
  const fail=w=>{throw new Error('ما لقينا '+w+' في project.pbxproj، أضف الملف من Xcode: كليك يمين على مجلد App ثم Add Files');};
  const put=(at,txt)=>{p=p.slice(0,at)+txt+p.slice(at);};
  // الكائن id = { ... } في قسمه (مو مجرد ذكره في قائمة)
  const obj=id=>{const m=new RegExp('^[ \\t]*'+id+'(?: /\\*[^\\n]*?\\*/)? = \\{','m').exec(p);if(!m)fail('العنصر '+id);const e=p.indexOf('\n\t\t};',m.index);if(e<0)fail('نهاية العنصر '+id);return [m.index,e];};
  // أول سطر داخل قائمة key = ( ... ) في الكائن
  const list=(id,key)=>{const [a,b]=obj(id),m=new RegExp('\\b'+key+' = \\(\\r?\\n').exec(p.slice(a,b));if(!m)fail(key);return a+m.index+m[0].length;};
  const target=/([0-9A-F]{24}) \/\* App \*\/ = \{\s*isa = PBXNativeTarget;[\s\S]*?buildPhases = \(([\s\S]*?)\);/.exec(p);
  if(!target)fail('هدف App');
  const res=/([0-9A-F]{24}) \/\* Resources \*\//.exec(target[2]);if(!res)fail('Resources');
  const old=/([0-9A-F]{24}) \/\* PrivacyInfo\.xcprivacy \*\/ = \{isa = PBXFileReference;/.exec(p),ref=old?old[1]:REF;
  if(!old){
    const g=/([0-9A-F]{24}) \/\* App \*\/ = \{\s*isa = PBXGroup;/.exec(p);if(!g)fail('مجلد App');
    put(list(g[1],'children'),`\t\t\t\t${ref} /* ${NAME} */,\n`);
    const e=p.indexOf('/* End PBXFileReference section */');if(e<0)fail('PBXFileReference');
    put(e,`\t\t${ref} /* ${NAME} */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = ${NAME}; sourceTree = "<group>"; };\n`);
  }
  const [a,b]=obj(res[1]);
  if(!p.slice(a,b).includes(NAME)){
    put(list(res[1],'files'),`\t\t\t\t${BUILD} /* ${NAME} in Resources */,\n`);
    if(!p.includes(BUILD+' /* '+NAME+' in Resources */ = {')){
      const e=p.indexOf('/* End PBXBuildFile section */');if(e<0)fail('PBXBuildFile');
      put(e,`\t\t${BUILD} /* ${NAME} in Resources */ = {isa = PBXBuildFile; fileRef = ${ref} /* ${NAME} */; };\n`);
    }
  }
  return p;
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  const root=join(dirname(fileURLToPath(import.meta.url)),'..'),f=join(root,'ios/App/App',NAME),x=join(root,'ios/App/App.xcodeproj/project.pbxproj');
  if(!existsSync(f))copyFileSync(join(root,'scripts',NAME),f);
  const a=readFileSync(x,'utf8'),b=addPrivacy(a);
  if(a!==b)writeFileSync(x,b);
  console.log(a===b?'✓ ملف الخصوصية مضاف من قبل':'✓ انضاف ملف الخصوصية للمشروع');
}
