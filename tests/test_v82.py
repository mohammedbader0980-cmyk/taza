# v82: team names count what the player sees (emoji = 1), player errors are logged once each (max 5) and shown in «التقارير»
import asyncio, subprocess, time, json, os, sys
from urllib.parse import urlparse
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8887/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}));localStorage.setItem('qatch-cerr-test','1')}catch(e){}"
ERRS = []; SESS = []
async def handler(route):
    req = route.request; p = urlparse(req.url).path; admin = req.headers.get('authorization', '') == 'Bearer tok'
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/auth/v1/token': return await j({'access_token': 'tok', 'refresh_token': 'r', 'expires_in': 3600, 'user': {'email': 'o@x.com'}})
    if p == '/rest/v1/rpc/is_admin': return await j(admin)
    if p == '/rest/v1/rpc/admin_role': return await j('super' if admin else None)
    if p == '/rest/v1/client_errors':
        if req.method == 'POST': ERRS.append(json.loads(req.post_data)); return await route.fulfill(status=201, body='')
        return await j([{'id': 1, 'created_at': '2026-12-15T19:00:00Z', 'msg': 'TypeError: x is undefined', 'line': 120, 'page': 'tv:board', 'ua': 'Safari'},
                        {'id': 2, 'created_at': '2026-12-15T18:00:00Z', 'msg': 'TypeError: x is undefined', 'line': 120, 'page': 'tv:q', 'ua': 'Chrome'}])
    if p == '/rest/v1/game_sessions' and req.method == 'POST': SESS.append(json.loads(req.post_data)); return await route.fulfill(status=201, body='')
    return await j([])
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8887', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8)
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(url):
                c = await b.new_context(viewport={'width': 1280, 'height': 900}); await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                p = await c.new_page(); await p.goto(url); await p.wait_for_timeout(1000); return p
            g = await page(BASE)
            # ---- team names ----
            await g.evaluate("(()=>{const b=[...document.querySelectorAll('[data-act=pickgame][data-g=taza]')].find(x=>x.offsetParent);b.click();})()"); await g.wait_for_timeout(400)
            name = '👨‍👩‍👧‍👦🔥 بنات الخالة الحلوين'   # 21 visible characters
            await g.fill('#n1', ''); await g.type('#n1', name); await g.wait_for_timeout(200)
            v = await g.evaluate("[document.getElementById('n1').value, __qa().S.teams[1].name]")
            check(v[0] == name and v[1] == name, f'an emoji-first 21-character team name is kept whole ({v})')
            await g.type('#n1', ' والبنات'); await g.wait_for_timeout(200)
            n = await g.evaluate("[...new Intl.Segmenter('ar',{granularity:'grapheme'}).segment(document.getElementById('n1').value)].length")
            check(n == 22, f'typing past the limit stops at 22 visible characters ({n})')
            u = await g.evaluate("ucut('👨‍👩‍👧‍👦👨‍👩‍👧‍👦👨‍👩‍👧‍👦',30)")
            check(len(u.encode('utf-16-le')) // 2 <= 30 and u == '👨‍👩‍👧‍👦👨‍👩‍👧‍👦', 'names sent to the server fit 30 units without breaking an emoji')
            # ---- error log ----
            await g.evaluate("setTimeout(()=>{throw new Error('boom-test')},0)"); await g.wait_for_timeout(400)
            await g.evaluate("setTimeout(()=>{throw new Error('boom-test')},0)"); await g.wait_for_timeout(400)
            check(len([e for e in ERRS if 'boom-test' in e['msg']]) == 1, f'a player error is logged once, not twice ({len(ERRS)})')
            e0 = ERRS[0] if ERRS else {}
            check(set(e0.keys()) == {'msg', 'src', 'line', 'page', 'ua'} and e0.get('page', '').startswith('tv'), f'only the error, screen and browser are sent ({list(e0.keys())})')
            for i in range(8):
                await g.evaluate(f"setTimeout(()=>{{throw new Error('other-{i}')}},0)"); await g.wait_for_timeout(120)
            check(len(ERRS) == 5, f'at most 5 errors per page load ({len(ERRS)})')
            await g.evaluate("(()=>{Promise.reject(new Error('Failed to fetch'));})()"); await g.wait_for_timeout(300)
            check(len(ERRS) == 5, 'network drops are not logged')
            await g.close()
            # ---- control center ----
            ad = await page(BASE + '#admin')
            await ad.fill('#admlogin [name=email]', 'o@x.com'); await ad.fill('#admlogin [name=pw]', 'secret123'); await ad.click('#admlogin button[type=submit]'); await ad.wait_for_timeout(1300)
            await ad.click('[data-t=reports]'); await ad.wait_for_timeout(1200)
            await ad.click('[data-t=home]'); await ad.wait_for_timeout(200); await ad.click('[data-t=reports]'); await ad.wait_for_timeout(600)
            t = await ad.inner_text('main')
            check('أخطاء عند اللاعبين' in t and 'TypeError: x is undefined' in t and '2' in t, '«التقارير» lists player errors grouped with their count')
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
