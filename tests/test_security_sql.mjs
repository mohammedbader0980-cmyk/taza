// Runs every migration in a local in-memory Postgres (PGlite) and checks the security rules.
// Never touches the live project. Needs: npm i --no-save @electric-sql/pglite
// Run: node tests/test_security_sql.mjs   (prints FAILS: none when green)
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(process.env.PGLITE_FROM ? join(process.env.PGLITE_FROM, 'x.js') : join(ROOT, 'x.js'));
const { PGlite } = await import(pathToFileURL(req.resolve('@electric-sql/pglite')).href);
const db = new PGlite();
const fails = [];
const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };

// Minimal Supabase stand-ins: roles, auth, storage.
await db.exec(`
create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, created_at timestamptz default now(), last_sign_in_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id bigint generated always as identity, bucket_id text);
alter table storage.objects enable row level security;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
`);
const dir = join(ROOT, 'supabase', 'migrations');
for (const f of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
  try { await db.exec(readFileSync(join(dir, f), 'utf8')); check(true, 'migration ' + f); }
  catch (e) { check(false, 'migration ' + f + ': ' + e.message); }
}

const ADMIN = '11111111-1111-1111-1111-111111111111', USER = '22222222-2222-2222-2222-222222222222';
await db.exec(`
insert into auth.users(id, email) values ('${ADMIN}', 'a@x.com'), ('${USER}', 'u@x.com');
insert into public.admins(user_id, role) values ('${ADMIN}', 'super');
insert into public.codes(code, cats) values ('GOOD1', array['u_paid1']), ('OLD1', array['u_paid2']);
update public.codes set until = current_date - 1 where code = 'OLD1';
insert into public.discounts(code, kind, value) values ('SAVE20', 'percent', 20);
insert into public.paid_content(cat, data) values ('u_paid1', '{"add":[{"e":{"p":200,"q":"س","a":"ج"}}]}'), ('u_paid2', '{"add":[]}');
insert into public.docs(path, data) values ('cms/c_x', '{}'), ('log/d_1', '{}');
insert into public.game_sessions(game, user_id) values ('taza', '${USER}'), ('taza', '${ADMIN}');
`);

// Call as a given role, IP and user.
async function as(role, ip, uid, sql, params) {
  await db.exec('reset role');
  await db.query(`select set_config('request.headers', $1, false), set_config('request.jwt.claim.sub', $2, false)`,
    [JSON.stringify(ip ? { 'cf-connecting-ip': ip } : {}), uid || '']);
  await db.exec(`set role ${role}`);
  try { return { rows: (await db.query(sql, params || [])).rows }; } catch (e) { return { err: e.message }; } finally { await db.exec('reset role'); }
}
const redeem = (ip, code, uid) => as(uid ? 'authenticated' : 'anon', ip, uid, 'select public.redeem_code($1) r', [code]);
const disc = (ip, code) => as('anon', ip, null, 'select public.check_discount($1) r', [code]);
const paid = (ip, codes) => as('anon', ip, null, 'select public.paid_fetch($1) r', [codes]);

// 1) redeem_code
let r = await redeem('1.1.1.1', 'good1');
check(r.rows && JSON.stringify(r.rows[0].r) === '["u_paid1"]', 'redeem: right code works');
for (let i = 0; i < 8; i++) { r = await redeem('1.1.1.1', 'NOPE' + i); }
check(r.rows && r.rows[0].r === null, 'redeem: 8th wrong code still just returns null');
r = await redeem('1.1.1.1', 'NOPE9');
check(r.err === 'rate_limited', 'redeem: 9th attempt in 15 min is blocked');
r = await redeem('1.1.1.1', 'GOOD1');
check(r.err === 'rate_limited', 'redeem: blocked IP cannot redeem a right code either');
r = await redeem('2.2.2.2', 'GOOD1');
check(r.rows && JSON.stringify(r.rows[0].r) === '["u_paid1"]', 'redeem: other IP not affected');
const uses = (await db.query(`select uses from public.codes where code='GOOD1'`)).rows[0].uses;
check(uses === 2, 'redeem: blocked attempts do not count a use (uses=' + uses + ')');
for (let i = 0; i < 8; i++) await redeem('3.3.3.' + i, 'BAD' + i, USER);
r = await redeem('4.4.4.4', 'BAD9', USER);
check(r.err === 'rate_limited', 'redeem: same user from new IPs is still blocked');
const raw = (await db.query(`select count(*)::int n from taza_private.attempts where key like '%1.1.1.1%'`)).rows[0].n;
check(raw === 0, 'attempts keep only a hash, never the raw IP');
await db.exec(`update taza_private.attempts set at = now() - interval '16 minutes'`);
r = await redeem('1.1.1.1', 'GOOD1');
check(r.rows && JSON.stringify(r.rows[0].r) === '["u_paid1"]', 'redeem: works again after the window');
// redeem_code_v3 / v2 (what the QAtch app calls): same limit, same result shape as before
const v3 = (ip, code) => as('anon', ip, null, 'select public.redeem_code_v3($1) r', [code]);
const v2 = (ip, code) => as('anon', ip, null, 'select public.redeem_code_v2($1) r', [code]);
r = await v3('5.5.5.5', 'GOOD1');
check(r.rows && r.rows[0].r && JSON.stringify(r.rows[0].r.cats) === '["u_paid1"]' && 'games' in r.rows[0].r, 'v3: right code works with the same result shape');
for (let i = 0; i < 8; i++) r = await v3('5.5.5.5', 'NOPE' + i);
check(r.rows && r.rows[0].r === null, 'v3: wrong code still just returns null');
r = await v3('5.5.5.5', 'GOOD1');
check(r.err === 'rate_limited', 'v3: blocked after 8 wrong codes');
r = await v2('5.5.5.5', 'GOOD1');
check(r.err === 'rate_limited', 'v2: shares the same limit');
r = await v2('6.6.6.6', 'GOOD1');
check(r.rows && r.rows[0].r && JSON.stringify(r.rows[0].r.cats) === '["u_paid1"]', 'v2: other IP not affected');
await db.exec(`update taza_private.attempts set at = now() - interval '16 minutes'`);
// global cap across many IPs
await db.exec(`insert into taza_private.attempts(key, kind) select 'ip:x' || g, 'redeem' from generate_series(1, 600) g`);
r = await redeem('9.9.9.9', 'GOOD1');
check(r.err === 'rate_limited', 'redeem: global cap stops guessing spread over many IPs');
await db.exec(`delete from taza_private.attempts`);

// 2) check_discount
r = await disc('5.5.5.5', 'save20');
check(r.rows && r.rows[0].r.ok === true && r.rows[0].r.code === 'SAVE20', 'discount: right code works');
for (let i = 0; i < 8; i++) r = await disc('5.5.5.5', 'XX' + i + 'Y');
check(r.rows && r.rows[0].r.why === 'none', 'discount: wrong code says none');
r = await disc('5.5.5.5', 'SAVE20');
check(r.rows && r.rows[0].r.ok === false && r.rows[0].r.why === 'limit', 'discount: blocked after 8 wrong codes (why=limit)');
r = await disc('6.6.6.6', 'SAVE20');
check(r.rows && r.rows[0].r.ok === true, 'discount: other IP not affected');

// 3) paid_fetch
r = await paid('7.7.7.7', ['GOOD1']);
check(r.rows && r.rows[0].r.u_paid1 && r.rows[0].r.u_paid1.add.length === 1 && !r.rows[0].r.u_paid2, 'paid: valid code returns only its categories');
r = await paid('7.7.7.7', ['OLD1']);
check(r.rows && r.rows[0].r.u_paid2, 'paid: code past its until still returns what it unlocked');
await db.exec(`update public.codes set active = false where code = 'OLD1'`);
r = await paid('7.7.7.7', ['OLD1']);
check(r.rows && JSON.stringify(r.rows[0].r) === '{}', 'paid: switched-off code returns nothing');
r = await paid('7.7.7.7', ['WRONG1']);
check(r.rows && JSON.stringify(r.rows[0].r) === '{}', 'paid: wrong code returns nothing');
r = await paid('7.7.7.7', []);
check(r.rows && JSON.stringify(r.rows[0].r) === '{}', 'paid: no codes returns nothing');
r = await as('anon', '7.7.7.7', null, 'select * from public.paid_content');
check(r.err || r.rows.length === 0, 'paid: anon cannot read the table');
r = await as('authenticated', '7.7.7.7', USER, 'select * from public.paid_content');
check(r.err || r.rows.length === 0, 'paid: normal user cannot read the table');
r = await as('authenticated', '7.7.7.7', ADMIN, 'select * from public.paid_content');
check(r.rows && r.rows.length === 2, 'paid: admin reads the table');
r = await as('anon', '7.7.7.7', null, 'select * from taza_private.attempts');
check(!!r.err, 'attempts table not reachable by anon');
r = await as('anon', '7.7.7.7', null, `select taza_private.rl_fail('redeem')`);
check(!!r.err, 'rate limit helpers not callable by anon');

// paid_protect / paid_unprotect
await db.exec(`insert into public.docs(path, data) values ('cms/c_u_paid3', '{"cat":{"lock":true,"isNew":true},"add":[{"e":{"q":"a"}},{"e":{"q":"b"},"dr":1},{"e":{"q":"c"},"x":1},{"e":{"q":"d"}}]}');
  update public.codes set cats = cats || array['u_paid3'] where code = 'GOOD1';`);
r = await as('authenticated', '8.8.8.8', USER, `select public.paid_protect('u_paid3') n`);
check(!!r.err, 'protect: normal user cannot run it');
r = await as('anon', '8.8.8.8', null, `select public.paid_protect('u_paid3') n`);
check(!!r.err, 'protect: anon cannot run it');
r = await as('authenticated', '8.8.8.8', ADMIN, `select public.paid_protect('u_paid3') n`);
check(r.rows && r.rows[0].n === 2, 'protect: moves the 2 published questions');
let doc = (await db.query(`select data from public.docs where path='cms/c_u_paid3'`)).rows[0].data;
check(doc.add.length === 2 && doc.add.every(e => e.dr || e.x) && doc.cat.lock === true, 'protect: public doc keeps only drafts/deleted and the category settings');
r = await as('anon', '8.8.8.8', null, `select data from public.docs where path='cms/c_u_paid3'`);
check(r.rows && r.rows.length === 1 && !JSON.stringify(r.rows[0].data).includes('"q": "a"') && !JSON.stringify(r.rows[0].data).includes('"q":"a"'), 'protect: anon no longer sees the published questions');
r = await paid('8.8.8.9', ['GOOD1']);
check(r.rows && r.rows[0].r.u_paid3 && r.rows[0].r.u_paid3.add.length === 2, 'protect: questions come back through paid_fetch with the code');
r = await as('authenticated', '8.8.8.8', ADMIN, `select public.paid_unprotect('u_paid3') n`);
check(r.rows && r.rows[0].n === 2, 'unprotect: moves them back');
doc = (await db.query(`select data from public.docs where path='cms/c_u_paid3'`)).rows[0].data;
check(doc.add.length === 4, 'unprotect: doc has all 4 entries again');
check((await db.query(`select count(*)::int n from public.paid_content where cat='u_paid3'`)).rows[0].n === 0, 'unprotect: paid row removed');

// 4) one permissive SELECT policy per role, same access
const pol = (await db.query(`select tablename t, r role, count(*)::int n from pg_policies, unnest(roles) r
  where schemaname='public' and permissive='PERMISSIVE' and cmd in ('SELECT','ALL') group by 1,2 having count(*) > 1`)).rows;
check(pol.length === 0, 'no table has two permissive SELECT policies for one role ' + JSON.stringify(pol));
const cnt = async (role, uid, sql) => { const x = await as(role, '8.8.8.8', uid, sql); return x.err ? 'err' : x.rows.length; };
check(await cnt('anon', null, 'select * from public.docs') === 2, 'docs: anon sees cms only');
check(await cnt('authenticated', USER, 'select * from public.docs') === 2, 'docs: user sees cms only');
check(await cnt('authenticated', ADMIN, 'select * from public.docs') === 3, 'docs: admin sees all');
check(await cnt('authenticated', USER, 'select * from public.game_sessions') === 1, 'game_sessions: user sees own only');
check(await cnt('authenticated', ADMIN, 'select * from public.game_sessions') === 2, 'game_sessions: admin sees all');
check(await cnt('anon', null, 'select * from public.game_sessions') === 0, 'game_sessions: anon sees none');
check(await cnt('authenticated', USER, 'select * from public.codes') === 0, 'codes: user sees none');
check(await cnt('authenticated', ADMIN, 'select * from public.codes') === 2, 'codes: admin sees all');
check(await cnt('authenticated', USER, 'select * from public.discounts') === 0, 'discounts: user sees none');
check(await cnt('authenticated', ADMIN, 'select * from public.discounts') === 1, 'discounts: admin sees all');
let w = await as('authenticated', '8.8.8.8', USER, `insert into public.codes(code, cats) values ('HACK1', array['x'])`);
check(!!w.err, 'codes: user cannot insert');
w = await as('authenticated', '8.8.8.8', ADMIN, `insert into public.codes(code, cats) values ('NEW01', array['x'])`);
check(!w.err, 'codes: admin can insert');
w = await as('authenticated', '8.8.8.8', ADMIN, `update public.discounts set note='x' where code='SAVE20' returning code`);
check(!w.err && w.rows.length === 1, 'discounts: admin can update');
w = await as('authenticated', '8.8.8.8', USER, `delete from public.discounts returning code`);
check(w.err || w.rows.length === 0, 'discounts: user cannot delete');

console.log('FAILS: ' + (fails.length ? fails.join(' | ') : 'none'));
process.exit(fails.length ? 1 : 0);
