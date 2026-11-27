// ينسخ ملفات الموقع إلى www عشان Capacitor يحطها داخل التطبيق.
// التطبيق يشتغل بنفس index.html، والكود يعرف إنه داخل تطبيق متجر ويخفي البيع والأكواد ومركز التحكم.
import { mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
const out = 'www';
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out);
for (const f of ['index.html', 'privacy.html']) copyFileSync(f, `${out}/${f}`);
console.log('www ready');
