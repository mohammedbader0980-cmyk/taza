// ينسخ ملفات الموقع إلى www عشان Capacitor يحطها داخل التطبيق.
// التطبيق يشتغل بنفس index.html، والكود يعرف إنه داخل تطبيق متجر ويخفي البيع والأكواد ومركز التحكم.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync, existsSync, cpSync } from 'node:fs';
const out = 'www';
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out);
for (const f of ['index.html', 'privacy.html', 'terms.html', 'refund.html', 'pricing.html']) copyFileSync(f, `${out}/${f}`);
// سياسة الحماية (CSP) للموقع بس: داخل التطبيق Capacitor يحقن كوده الخاص، فنشيلها هنا.
writeFileSync(`${out}/index.html`, readFileSync('index.html', 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, ''));
cpSync('fonts', `${out}/fonts`, { recursive: true }); // الخطوط داخل التطبيق، ما تتحمّل من Google
console.log('www ready');
