// أسئلة الحلقات اليومية: يحوّل ملف JSON فيه أسئلة حلقة إلى مسودات في مركز التحكم (Supabase، الجدول docs، المسار cms/c_<id>).
// المسودات ما تطلع للاعبين لين المالك يضغط «نشر» في مركز التحكم، وتوصل للموقع وتطبيقات المتجر بدون تحديث.
//
// node scripts/episode-drafts.mjs episode.json          يتحقق ويطبع SQL (ينفّذ بأداة Supabase أو من SQL Editor)
// node scripts/episode-drafts.mjs episode.json --json   يطبع شكل المستند بس (للاختبارات)
//
// شكل الملف:
// {"id":"u_asha3","name":"شارع الأعشى 3","tagline":"أسئلة كل حلقة أول بأول","icon":"tv","episode":5,
//  "questions":[{"p":200,"q":"…؟","a":"…","n":"شرح اختياري"}, …]}
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ICONS = ['spark','star','chat','tv','film','ball','crown','book','globe','pin','heart','cutlery','planet','mask','qmark','list','flag','cup','coin','palm','note','gear','eye','paw','mosque','medal','target','smile','scroll','quote'];
const norm = s => String(s).replace(/[ً-ْـ]/g, '').replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[«»"'؟?!.,،:؛()\-–]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

export function check(ep, existingQuestions = []) {
  const errs = [];
  if (!/^u_[a-z0-9]{4,16}$/.test(ep.id || '')) errs.push(`id لازم يكون مثل u_asha3 (حروف إنجليزية صغيرة وأرقام، 4 إلى 16): ${ep.id}`);
  if (!ep.name || String(ep.name).length > 40) errs.push('name لازم يكون موجود و40 حرف أو أقل');
  if (ep.icon && !ICONS.includes(ep.icon)) errs.push(`icon مو من القائمة: ${ep.icon}`);
  if (!Number.isInteger(ep.episode) || ep.episode < 1) errs.push('episode لازم رقم الحلقة');
  const qs = Array.isArray(ep.questions) ? ep.questions : [];
  if (qs.length < 6) errs.push('أقل شي 6 أسئلة');
  const seen = new Set(existingQuestions.map(norm));
  const lv = { 200: 0, 400: 0, 600: 0 };
  qs.forEach((x, i) => {
    const t = `سؤال ${i + 1}`;
    if (![200, 400, 600].includes(x.p)) { errs.push(`${t}: النقاط لازم 200 أو 400 أو 600`); return; }
    lv[x.p]++;
    if (!x.q || !x.a) errs.push(`${t}: السؤال أو الجواب فاضي`);
    if (String(x.q).length > 300 || String(x.a).length > 200) errs.push(`${t}: طويل زيادة`);
    const nq = norm(x.q), na = norm(x.a);
    if (na.length >= 3 && !/^\d+$/.test(na) && (' ' + nq + ' ').includes(' ' + na + ' ')) errs.push(`${t}: الجواب «${x.a}» مكتوب في السؤال`);
    if (seen.has(nq)) errs.push(`${t}: مكرر: ${x.q}`);
    seen.add(nq);
  });
  // كل حلقة تكمّل لوحة: سؤالين من كل مستوى، عشان الفئة تنلعب من أول دفعة تنتشر
  if (qs.length >= 3 && Object.values(lv).some(v => v < 2)) errs.push('لازم سؤالين على الأقل من كل مستوى (200 و400 و600)');
  return errs;
}

export function doc(ep, now = Date.now()) {
  const add = ep.questions.map((x, i) => ({
    id: (now + i).toString(36) + 'e' + ep.episode,
    e: { p: x.p, q: x.q, a: x.a, n: (x.n ? x.n + ' ' : '') + `(الحلقة ${ep.episode})` },
    dr: 1,
  }));
  return { cat: { isNew: true, n: ep.name, t: ep.tagline || 'أسئلة كل حلقة أول بأول', g: 'rmd', ic: ep.icon || 'tv', hidden: false }, add, at: now };
}

const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
export function sql(ep, now = Date.now()) {
  const d = doc(ep, now), p = 'cms/c_' + ep.id, adds = lit(JSON.stringify(d.add)) + '::jsonb';
  // مستند جديد: الفئة + المسودات. مستند موجود: نضيف المسودات اللي مو موجودة بس، وما نلمس اسم الفئة أو إعداداتها.
  return `insert into public.docs(path, data) values (${lit(p)}, ${lit(JSON.stringify(d))}::jsonb)
on conflict (path) do update set
  data = public.docs.data || jsonb_build_object(
    'add', coalesce(public.docs.data->'add', '[]'::jsonb) || (
      select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(${adds}) x
      where not exists (select 1 from jsonb_array_elements(coalesce(public.docs.data->'add', '[]'::jsonb)) y where y->'e'->>'q' = x->'e'->>'q')),
    'at', ${now}),
  updated_at = now();`;
}

// أسئلة اللعبة الحالية، عشان ما نكرر سؤال موجود
function gameQuestions() {
  try {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    return [...html.matchAll(/\[[246]00,'((?:[^'\\]|\\.)*)'/g)].map(m => m[1]);
  } catch { return []; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error('الاستخدام: node scripts/episode-drafts.mjs episode.json [--json]'); process.exit(2); }
  const ep = JSON.parse(fs.readFileSync(file, 'utf8'));
  const errs = check(ep, gameQuestions());
  if (errs.length) { errs.forEach(e => console.error('✗ ' + e)); process.exit(1); }
  console.log(process.argv.includes('--json') ? JSON.stringify(doc(ep), null, 1) : sql(ep));
}
