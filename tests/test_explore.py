"""فحص طويل (اختياري): يدخل كل قسم (طازة، وش قالوا الناس، الإدارة، جوال المقدّم، نسخة المتجر)
ويضغط ويكتب ويضغط أزرار عشوائياً، ويدوّر على أخطاء، وتمرير جانبي، وكلمات undefined/NaN/null، وشاشات معلّقة.
python3 tests/test_explore.py [عدد الخطوات=300] [اسم قسم]   (الكامل ياخذ حوالي 15 دقيقة)"""
import asyncio, subprocess, json, re, sys, random, os, time
from urllib.parse import urlparse
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STEPS = int(sys.argv[1]) if len(sys.argv) > 1 else 300
ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
PORT = 8812
BASE = f'http://127.0.0.1:{PORT}/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m, flush=True)
    if not c: fails.append(m)

FAILMODE={'on':False}
async def handler(route):
    req = route.request; p = urlparse(req.url).path
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/auth/v1/token': return await j({'access_token': 'tok', 'refresh_token': 'r', 'expires_in': 3600, 'user': {'id': 'u1', 'email': 'o@x.com'}})
    if p == '/auth/v1/user': return await j({'id': 'u1', 'email': 'o@x.com'})
    if p == '/auth/v1/logout': return await route.fulfill(status=204, body='')
    if p == '/rest/v1/rpc/is_admin': return await j(True)
    if p == '/rest/v1/rpc/admin_role': return await j('super')
    if FAILMODE['on'] and p.startswith('/rest/v1/') and p not in ('/rest/v1/rpc/is_admin', '/rest/v1/rpc/admin_role'): return await j({'message': 'boom'}, 500)
    if p in ('/rest/v1/rpc/admin_list', '/rest/v1/rpc/admin_users', '/rest/v1/rpc/admin_user_games'): return await j([])
    # same reply shapes as the real functions
    if p == '/rest/v1/rpc/check_discount': return await j({'ok': True, 'code': 'SAVE20', 'kind': 'percent', 'value': 20, 'until': None})
    if p in ('/rest/v1/rpc/redeem_code_v3', '/rest/v1/rpc/redeem_code_v2'): return await j({'cats': [], 'pass_hours': 0, 'games': 2, 'until': None, 'credits': 2, 'saved': True})
    if p == '/rest/v1/rpc/paid_fetch': return await j({})
    if p == '/rest/v1/rpc/use_credit': return await j(1)
    if p.startswith('/rest/v1/rpc/'): return await j({'ok': True})
    if req.method in ('POST', 'PATCH', 'DELETE'): return await route.fulfill(status=201, content_type='application/json', body='[]')
    return await j([])

OVERFLOW_JS = """() => {
  const W = innerWidth, out = [];
  for (const el of document.querySelectorAll('#app *')) {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.visibility === 'hidden') continue;
    let p = el.parentElement, sc = false;
    while (p && p.id !== 'app') { const o = getComputedStyle(p).overflowX; if (o !== 'visible') { sc = true; break; } p = p.parentElement; }
    if (sc) continue;
    if (r.right > W + 2 || r.left < -2) out.push((el.className || el.tagName) + ' [' + (el.innerText||'').slice(0,20) + '] ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  return out.slice(0, 4);
}"""
BAD_TEXT_JS = r"""() => { const t = document.getElementById('app').innerText; const m = t.match(/\b(undefined|NaN|null|\[object Object\])\b/); return m ? t.slice(Math.max(0, m.index - 40), m.index + 30) : ''; }"""
LIST_JS = """() => [...document.querySelectorAll('[data-act], form button[type=submit], input:not([type=hidden]):not([type=file]), textarea, select')]
  .filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && r.height && !e.disabled && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; })
  .map((e, i) => ({ i, k: e.dataset.act ? 'act:' + e.dataset.act : (e.tagName === 'BUTTON' ? 'submit:' + (e.form && e.form.id || '?') : e.tagName.toLowerCase() + ':' + (e.type || '') + ':' + (e.name || e.id || '')) }))"""
WORDS = ['الشاي', 'قهوة', 'تمر', 'السيارة', 'البحر', 'رمضان', 'مسقط', 'كرة', 'الهاتف', 'ميسي', '١٢', '2026', 'x', 'ا', 'التمر والقهوة']
SKIP = {'act:fs'}
DO_JS = """({i, val, r}) => {
  const els = [...document.querySelectorAll('[data-act], form button[type=submit], input:not([type=hidden]):not([type=file]), textarea, select')]
    .filter(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width && b.height && !e.disabled && cs.visibility !== 'hidden' && cs.pointerEvents !== 'none'; });
  const e = els[i]; if (!e) return 'none';
  if (e.tagName === 'SELECT') { if (e.options.length) { e.selectedIndex = Math.floor(r * e.options.length); e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); } return 'sel'; }
  if ((e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') && val) { e.focus(); e.value = val; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); return 'typed'; }
  if (e.tagName === 'INPUT' && !val && !['checkbox','radio'].includes(e.type)) return 'skip';
  e.click(); return 'click';
}"""

ALL = {}
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(**LAUNCH)
            async def page(url, w, h):
                c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500)
                await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}));localStorage.setItem('taza-tour-feud','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**', lambda r: r.abort()); await c.route('**/fonts.gstatic.com/**', lambda r: r.abort())
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler)
                await c.route('https://en.wikipedia.org/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"query":{"pages":{}}}'))  # v63: category photos (offline here)
                pg = await c.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:300]))
                pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'status of 500' not in m.text else None)
                pg.on('dialog', lambda d: asyncio.ensure_future(d.accept('نعم') if d.type == 'prompt' else d.accept()))
                pg.on('popup', lambda p: asyncio.ensure_future(p.close()))
                await pg.goto(url); await pg.wait_for_timeout(900)
                return c, pg, errs

            async def enter_taza(pg):
                await pg.locator('[data-act="pickgame"]').first.click(); await pg.wait_for_timeout(200)
                await pg.locator('[data-act="go"]').click(); await pg.wait_for_timeout(200)
                for k in ('now', 'y26', 'gulf', 'stars', 'wc', 'om'):
                    await pg.locator(f'[data-act="pick"][data-id="{k}"]').click(); await pg.wait_for_timeout(60)
                await pg.locator('[data-act="start"]').click(); await pg.wait_for_timeout(300)
            async def enter_feud(pg):
                await pg.locator('[data-act="pickgame"][data-g="feud"]').first.click(); await pg.wait_for_timeout(200)
                await pg.locator('[data-act="fstart"]').click(); await pg.wait_for_timeout(400)
            async def enter_admin(pg):
                await pg.fill('#admlogin [name=email]', 'o@x.com'); await pg.fill('#admlogin [name=pw]', 'secret123')
                await pg.click('#admlogin button[type=submit]'); await pg.wait_for_timeout(1300)
            async def enter_none(pg): pass

            scen = [('taza', '', enter_taza), ('feud', '', enter_feud), ('admin', '#admin', enter_admin), ('admin-err', '#admin', enter_admin), ('remote', '#remote', enter_none),
                    ('store-taza', '?store=1', enter_taza), ('store-feud', '?store=1', enter_feud)]
            sizes = [(360, 740), (1280, 800), (320, 640), (440, 900)]
            for name, suf, enter in scen:
                if ONLY and ONLY not in name: continue
                for si, (w, h) in enumerate(sizes):
                    for seed in ((1, 2) if w in (360, 1280) else (1,)):
                        rnd = random.Random(f'{name}{w}{seed}')
                        FAILMODE['on'] = name.endswith('-err')
                        c, pg, errs = await page(BASE + suf, w, h)
                        try:
                            await enter(pg)
                        except Exception as e:
                            check(False, f'{name}@{w}: could not enter: {str(e)[:150]}'); await c.close(); continue
                        seen = set(); over = []; bad = []; stuck = 0
                        for step in range(STEPS):
                            items = [x for x in await pg.evaluate(LIST_JS) if x['k'] not in SKIP]
                            if not items:
                                stuck += 1
                                if stuck > 3: break
                                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100); continue
                            stuck = 0
                            r = rnd.random()
                            if r < 0.08:
                                await pg.keyboard.press(rnd.choice(['l', 'a', 'Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight', '1', '2', '3']))
                            else:
                                new = [x for x in items if x['k'] not in seen]
                                x = rnd.choice(new if new and rnd.random() < .65 else items); seen.add(x['k'])
                                try:
                                    typ = x['k'].split(':')[1] if x['k'].count(':') >= 2 else ''
                                    val = ''
                                    if typ == 'number': val = str(rnd.choice([0, 1, 5, 100, 999999, -3]))
                                    elif x['k'].startswith(('input', 'textarea')) and typ not in ('checkbox', 'radio', 'color', 'date', 'datetime-local', 'time', 'range'): val = rnd.choice(WORDS)
                                    press_enter = rnd.random() < .6
                                    did = await pg.evaluate(DO_JS, {'i': x['i'], 'val': val, 'r': rnd.random()})
                                    if did == 'typed' and press_enter: await pg.keyboard.press('Enter')
                                except Exception as ex:
                                    if 'Timeout' not in str(ex) and 'detached' not in str(ex) and 'not attached' not in str(ex) and 'navigat' not in str(ex):
                                        errs.append('drive: ' + str(ex)[:150])
                            await pg.wait_for_timeout(40)
                            if step % 15 == 14:
                                if w <= 440:
                                    o = await pg.evaluate(OVERFLOW_JS)
                                    if o: over.append(o)
                                t = await pg.evaluate(BAD_TEXT_JS)
                                if t: bad.append(t)
                        ALL.setdefault(name, set()).update(seen)
                        errs_u = list(dict.fromkeys(errs))
                        tag = f'{name}@{w} seed{seed}'
                        check(not errs_u, f'{tag}: no errors' + ('' if not errs_u else f' {errs_u[:4]}'))
                        check(not over, f'{tag}: no overflow' + ('' if not over else f' {list(dict.fromkeys(map(str, over)))[:3]}'))
                        check(not bad, f'{tag}: no undefined/NaN/null text' + ('' if not bad else f' {list(dict.fromkeys(bad))[:3]}'))
                        check(stuck <= 3, f'{tag}: never stuck')
                        await c.close()
            await b.close()
    finally:
        srv.terminate()
    for k, v in ALL.items(): print(f'COVER {k}: {len(v)} controls')
    acts = set().union(*ALL.values()) if ALL else set()
    print('ACTS covered:', len([a for a in acts if a.startswith('act:')]))
    print('FAILS:', fails if fails else 'none')
    if fails: sys.exit(1)

asyncio.run(run())
