// v74: يفحص دالة ويبهوك Paddle: التوقيع، التوقيت، الباقة من رقم السعر، وعدم التكرار.
// التشغيل: node --experimental-strip-types tests/test_paddle_webhook.mjs
import { handle, verifySig } from '../supabase/functions/paddle-webhook/index.ts';
import { createHmac } from 'node:crypto';
const fails = []; const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
const SECRET = 'pdl_ntfset_test_secret', NOW = 1765600000, UID = '11111111-2222-3333-4444-555555555555';
const env = { secret: SECRET, url: 'https://db.test', service: 'svc' };
const sign = (body, ts = NOW, secret = SECRET) => `ts=${ts};h1=${createHmac('sha256', secret).update(ts + ':' + body).digest('hex')}`;
const ev = (o = {}) => JSON.stringify({ event_type: 'transaction.completed', data: Object.assign({ id: 'txn_01abc', status: 'completed', currency_code: 'USD', custom_data: { user_id: UID }, details: { totals: { grand_total: '1300' } }, items: [{ price: { id: 'pri_g5' }, quantity: 1 }] }, o) });
const granted = new Map(); const calls = []; const orders = []; let CFGENV;
const f = async (u, o = {}) => {
  calls.push(u);
  if (u.includes('/rest/v1/docs')) return new Response(JSON.stringify([{ data: { paddle: Object.assign({ prices: { g1: 'pri_g1', g5: 'pri_g5', night: 'pri_n' } }, CFGENV ? { env: CFGENV } : {}) } }]), { status: 200 });
  if (u.endsWith('/rest/v1/orders')) { orders.push(JSON.parse(o.body)); return new Response('', { status: 201 }); }
  if (u.endsWith('/rpc/paddle_grant')) { const b = JSON.parse(o.body); const r = granted.has(b.p_tx) ? 'dup' : 'ok'; granted.set(b.p_tx, b); return new Response(JSON.stringify(r), { status: 200 }); }
  return new Response('[]', { status: 404 });
};
const req = (body, sig) => new Request('https://x/paddle-webhook', { method: 'POST', body, headers: sig ? { 'paddle-signature': sig } : {} });

let b = ev(); let r = await handle(req(b, sign(b)), env, f, NOW); let j = await r.json();
check(r.status === 200 && j.results[0] === 'ok', 'a signed completed payment adds the games');
check(granted.get('txn_01abc').p_item === 'g5' && granted.get('txn_01abc').p_user === UID, 'the bundle comes from the price id (5 games), not from the browser');
r = await handle(req(b, sign(b)), env, f, NOW); j = await r.json();
check(j.results[0] === 'dup', 'the same payment sent twice is added once');
r = await handle(req(b, sign(b, NOW, 'wrong')), env, f, NOW);
check(r.status === 401, 'a wrong signature is refused');
r = await handle(req(b), env, f, NOW);
check(r.status === 401, 'no signature is refused');
r = await handle(req(b, sign(b, NOW - 1000)), env, f, NOW);
check(r.status === 401, 'an old (replayed) notification is refused');
const tampered = b.replace('pri_g5', 'pri_g1');
r = await handle(req(tampered, sign(b)), env, f, NOW);
check(r.status === 401, 'a changed body with the old signature is refused');
b = ev({ id: 'txn_02', items: [{ price: { id: 'pri_unknown' }, quantity: 1 }] });
r = await handle(req(b, sign(b)), env, f, NOW); j = await r.json();
check(j.results[0] === 'unknown_price' && !granted.has('txn_02'), 'an unknown price adds nothing');
check(orders.some(x => x.status === 'new' && x.note.includes('txn_02') && x.ref.length <= 20), 'an unknown price is logged as a new order for the owner');
b = ev({ id: 'txn_03', custom_data: {} });
r = await handle(req(b, sign(b)), env, f, NOW); j = await r.json();
check(j.ignored === 'no_user' && !granted.has('txn_03'), 'a payment without a player account adds nothing');
check(orders.some(x => x.note.includes('txn_03')), 'a payment without an account is logged as a new order');
b = JSON.stringify({ event_type: 'transaction.created', data: { id: 'txn_04' } });
r = await handle(req(b, sign(b)), env, f, NOW); j = await r.json();
check(j.ignored === 'transaction.created', 'other events are ignored');
b = ev({ id: 'txn_05', items: [{ price: { id: 'pri_n' }, quantity: 2 }] });
r = await handle(req(b, sign(b)), env, f, NOW);
check(granted.get('txn_05').p_item === 'night' && granted.get('txn_05').p_qty === 2, 'night pass with quantity 2 is sent as 2 nights');
check(await verifySig(`ts=${NOW};h1=bad;h1=${createHmac('sha256', SECRET).update(NOW + ':x').digest('hex')}`, 'x', SECRET, NOW), 'a second h1 (secret rotation) is accepted');

// v90: سرّين (تجربة + حقيقي)، والإشعار لازم يطابق البيئة المختارة في الإعدادات
const LIVE = 'pdl_ntfset_live_secret', env2 = Object.assign({}, env, { secretLive: LIVE });
CFGENV = 'production';
b = ev({ id: 'txn_L1' }); r = await handle(req(b, sign(b, NOW, LIVE)), env2, f, NOW); j = await r.json();
check(r.status === 200 && j.results && j.results[0] === 'ok' && granted.has('txn_L1'), 'v90: a live-signed payment adds games when the game is on live');
b = ev({ id: 'txn_T1' }); r = await handle(req(b, sign(b)), env2, f, NOW); j = await r.json();
check(j.ignored === 'env_mismatch' && !granted.has('txn_T1'), 'v90: a sandbox (test card) payment adds nothing when the game is on live');
CFGENV = 'sandbox';
b = ev({ id: 'txn_L2' }); r = await handle(req(b, sign(b, NOW, LIVE)), env2, f, NOW); j = await r.json();
check(j.ignored === 'env_mismatch' && !granted.has('txn_L2') && orders.some(x => x.note.includes('txn_L2')), 'v90: a real payment while the game is on sandbox is logged for the owner, not lost');
b = ev({ id: 'txn_T2' }); r = await handle(req(b, sign(b)), env2, f, NOW); j = await r.json();
check(j.results && j.results[0] === 'ok', 'v90: sandbox payments still work while the game is on sandbox');
CFGENV = undefined;
console.log('FAILS: ' + (fails.length ? fails.length : 'none'));
