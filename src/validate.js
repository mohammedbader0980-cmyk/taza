// Checks the question bank: levels per category, duplicates, answers that leak into the question text.
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/check.js', 'utf8');
const a = src.indexOf('const GROUPS=');
const b = src.indexOf('const IC=');
if (a < 0 || b < 0) throw new Error('data block not found');
const { CATS, GROUPS } = new Function(src.slice(a, b) + '\nreturn {CATS, GROUPS};')();
CATS.splice(0, CATS.length, ...CATS.filter(c => !c.hidden));
const GK = new Set(GROUPS.map(g => g.k));
const FMTS = new Set(['act', 'draw', 'let', 'undot', 'rev', 'clue', 'zoom', 'blur', 'near', 'list', 'tf', 'ord', 'feud', 'shadow', 'parade', 'odd', 'hole']);
const norm = s => String(s).replace(/[ً-ْـ]/g, '').replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[«»"'؟?!.,،:؛()\-–]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
let problems = 0, total = 0, crosses = 0;
const seenQ = new Map();
const rows = [];
const ids = new Set();
for (const c of CATS) {
  if (ids.has(c.id)) { console.log(`DUP ID ${c.id}`); problems++; }
  ids.add(c.id);
  if (!GK.has(c.g)) { console.log(`NO SECTION ${c.id}: ${c.g}`); problems++; }
  if (c.fmt && !FMTS.has(c.fmt)) { console.log(`BAD FORMAT ${c.id}: ${c.fmt}`); problems++; }
  const t = [0, 0, 0];
  const answers = new Map();
  for (const q of c.q) {
    total++;
    if (![200, 400, 600].includes(q[0])) { console.log(`BAD POINTS ${c.id}: ${q[0]} ${q[1]}`); problems++; continue; }
    t[q[0] / 200 - 1]++;
    if (!q[1] || !q[2]) { console.log(`EMPTY ${c.id}: ${q[1]} => ${q[2]}`); problems++; }
    const nq = norm(q[1]);
    if (!c.media && seenQ.has(nq)) { console.log(`DUP QUESTION ${c.id} & ${seenQ.get(nq)}: ${q[1]}`); problems++; }
    seenQ.set(nq, c.id);
    const na = norm(q[2]);
    if (c.id !== 'eye' && c.fmt !== 'tf' && answers.has(na) && na.length > 1) { console.log(`DUP ANSWER ${c.id}: ${q[2]} (${answers.get(na)} / ${q[1]})`); problems++; }
    answers.set(na, q[1]);
    if (!c.media && !c.emo && na.length >= 3 && !/^\d+$/.test(na) && (' ' + nq + ' ').includes(' ' + na + ' ')) { console.log(`LEAK ${c.id}: «${q[2]}» in «${q[1]}»`); problems++; }
    if (q[1].length > 170) console.log(`LONG ${c.id}: ${q[1].length} chars: ${q[1].slice(0, 60)}…`);
    if (c.emo && !/\p{Extended_Pictographic}/u.test(q[1])) { console.log(`NO EMOJI ${c.id}: ${q[1]}`); problems++; }
    const m = q[5] && typeof q[5] === 'object' ? q[5] : {};
    const k = m.k || c.fmt;
    if ((k === 'zoom' || k === 'blur') && !/\p{Extended_Pictographic}/u.test(m.e || '')) { console.log(`NO EMOJI ${c.id}: ${q[2]}`); problems++; }
    if (k === 'let' && (!m.l || norm(q[2]).replace(/^ال/, '')[0] !== norm(m.l)[0])) { console.log(`LETTER ${c.id}: «${m.l}» vs «${q[2]}»`); problems++; }
    if (k === 'clue' && q[1].split('|').length < 3) { console.log(`FEW CLUES ${c.id}: ${q[2]}`); problems++; }
    if (k === 'clue' && q[1].split('|').slice(0, -1).some(x => (' ' + norm(x) + ' ').includes(' ' + na + ' '))) { console.log(`EARLY CLUE ${c.id}: ${q[2]}`); problems++; }
    if (k === 'tf' && q[2] !== 'صح' && q[2] !== 'غلط') { console.log(`TF ANSWER ${c.id}: ${q[2]}`); problems++; }
    if (k === 'ord' && !(Array.isArray(m.it) && m.it.length >= 3)) { console.log(`ORDER ITEMS ${c.id}: ${q[2]}`); problems++; }
    if (k === 'feud' && !(Array.isArray(m.ans) && m.ans.length >= 4 && m.ans.length <= 8 && m.ans.every(a => Array.isArray(a) && typeof a[0] === 'string' && a[0] && +a[1] > 0) && m.ans[0][0] === q[2] && m.ans.reduce((t, a) => t + a[1], 0) === 100)) { console.log(`FEUD ANSWERS ${c.id}: ${q[1]}`); problems++; }
    if (k === 'near' && !/^[\d.]+$/.test(q[2])) { console.log(`NOT A NUMBER ${c.id}: ${q[2]}`); problems++; }
    if (k === 'undot' && norm(q[2]) === norm(q[2]).replace(/[بتثنيجخذزشضظغفقة]/g, '')) { console.log(`NO DOTS ${c.id}: ${q[2]}`); problems++; }
    if (c.fmt === 'clue' || c.fmt === 'let') { if (na.length >= 3 && !/^\d+$/.test(na) && (' ' + nq + ' ').includes(' ' + na + ' ')) { console.log(`LEAK ${c.id}: «${q[2]}» in «${q[1]}»`); problems++; } }
  }
  // A question whose text gives away another answer in the same category spoils a game where both tiles are dealt.
  if (!c.media && !c.emo) {
    const qs = c.q.map(q => ({ q: q[1], nq: ' ' + norm(q[1]) + ' ', na: norm(q[2]), a: q[2] }));
    for (const x of qs) for (const y of qs) {
      if (x === y || y.na.length < 4 || /^[\d\s-]+$/.test(y.na)) continue;
      if (x.nq.includes(' ' + y.na + ' ')) { console.log(`CROSS ${c.id}: «${y.a}» shows in «${x.q}»`); crosses++; }
    }
  }
  if (Math.min(...t) < 2) { console.log(`TOO FEW in a level ${c.id}: ${t}`); problems++; }
  rows.push(`${c.id}:${t.join('/')}`);
}
console.log(rows.join('  '));
console.log(`categories ${CATS.length}, questions ${total}, problems ${problems}, cross-reveals ${crosses}`);
if (process.argv.includes('--strict')) problems += crosses;
process.exitCode = problems ? 1 : 0;
