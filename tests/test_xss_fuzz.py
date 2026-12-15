# Security: every text that comes from the database (control-center content, orders, reports, logs, team, users)
# is filled with HTML/script attack strings; then every game screen and every control-center page is opened.
# Passes when no injected script runs, no injected element appears, and no link uses javascript:.
import asyncio, subprocess, time, json, os, sys
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8871/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
P = '"\'><img src=x id=xssi onerror="window.__x=(window.__x||0)+1"><svg onload="window.__x=(window.__x||0)+1">'
JS = 'javascript:window.__x=(window.__x||0)+1'
U = '00000000-0000-0000-0000-000000000001'
E = {'q': P, 'a': P, 'n': P, 'h': P, 'alt': P, 'img': JS, 'vu': JS, 'ke': P, 'kg': P, 'kx': P, 'p': 200}
FE = {'q': P, 'ans': [[P, 40, P], [P, 30], [P, 20], [P, 10]], 'p': 200}
DOCS = {
  'cms/c_u_xsstest': {'cat': {'isNew': True, 'n': P, 't': P, 'g': 'know', 'img': JS, 'kid': True}, 'add': [{'id': 'a1', 'e': dict(E, p=p)} for p in (200, 200, 400, 400, 600, 600)]},
  'cms/c_fd1': {'add': [{'id': 'f1', 'e': FE}]},
  'cms/c__hrf': {'add': [{'L': 'ب', 'q': P, 'a': 'ب' + P}]},
  'cms/c__top': {'add': [{'id': 'tx', 't': P, 'a': [[P, P], [P], [P], [P], [P]], 'g': P}]},
  'cms/cfg': {'news': P, 'title': P, 'dailyNo': 1, 'prices': {'g1': P}, 'paddle': {'on': False}},
  'cms/sp_s1': {'name': P, 'text': P, 'logo': JS, 'link': JS, 'place': 'start', 'game': 'all', 'on': True, 'value': P},
  'cms/sp_s2': {'name': P, 'text': P, 'logo': JS, 'link': JS, 'place': 'end', 'game': 'all', 'on': True},
  'cms/sp_s3': {'name': P, 'text': P, 'logo': JS, 'link': JS, 'place': 'launch', 'game': 'all', 'on': True},
  'cms/nt_n1': {'title': P, 'body': P, 'link': JS, 'on': True},
  'cms/ev_e1': {'name': P, 'teams': [P, P], 'cats': [], 'code': 'XSS1', 'logo': JS, 'color': 'red;background:url(javascript:1)', 'on': True, 'msg': P},
  'cms/pk_p1': {'n': P, 'd': P, 'pid': 'pack_x', 'cats': ['u_xsstest'], 'on': True},
  'log/d_20261215': {'day': 20261215, 'e': [{'t': 1, 'by': P, 'a': P, 'n': P, 'b': P}]},
  'draft/c_u_xsstest~abcdefgh': {'doc': 'c_u_xsstest', 'data': {'cat': {'n': P}}, 'by': P, 'who': P, 'log': {'a': P, 'n': P}, 'at': 1},
}
ROW = {'id': 1, 'user_id': U, 'email': P, 'display_name': P, 'note': P, 'item': P, 'ref': P, 'title': P, 'cat': P, 'qtext': P,
       'answer': P, 'given': P, 'expected': P, 'team0': P, 'team1': P, 'code': 'XSSA', 'cats': [P], 'kind': 'buy', 'status': 'new',
       'reason': 'other', 'verdict': 'maybe', 'game': 'taza', 'created_at': '2026-12-15T10:00:00Z', 'updated_at': '2026-12-15T10:00:00Z',
       'price': 1, 'uses': 0, 'checks': 0, 'max_uses': None, 'until': None, 'active': True, 'value': 10, 'role': 'content',
       'assignee': U, 'created_by': U, 'due': None, 'score0': 1, 'score1': 2, 'winner': 0, 'finished': True, 'duration_s': 60,
       'questions': 3, 'banned': False, 'games': 1, 'pass_hours': 0, 'last_sign_in': None, 'is_admin': False, 'tabs': None,
       'review': False, 'disabled': False, 'total': P, 'currency': P, 'qty': 1, 'event_code': P, 'kind2': P}
async def handler(route):
    req = route.request; u = urlparse(req.url); q = parse_qs(u.query); p = u.path; admin = req.headers.get('authorization', '') == 'Bearer tok'
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/auth/v1/token': return await j({'access_token': 'tok', 'refresh_token': 'r', 'expires_in': 3600, 'user': {'id': U, 'email': 'o@x.com'}})
    if p == '/auth/v1/user': return await j({'id': U, 'email': 'o@x.com'})
    if p == '/rest/v1/rpc/is_admin': return await j(admin)
    if p == '/rest/v1/rpc/admin_role': return await j('super' if admin else None)
    if p in ('/rest/v1/rpc/admin_list', '/rest/v1/rpc/admin_users', '/rest/v1/rpc/team_list', '/rest/v1/rpc/admin_user_games'): return await j([ROW])
    if p == '/rest/v1/rpc/paid_fetch': return await j({})
    if p == '/rest/v1/docs':
        if req.method == 'GET':
            rows = [{'path': k, 'data': v, 'updated_by': U, 'updated_at': '2026-12-15T10:00:00Z'} for k, v in DOCS.items()]
            if 'coll' in q: rows = [r for r in rows if r['path'].split('/')[0] == q['coll'][0][3:]]
            if 'path' in q: rows = [r for r in rows if r['path'] == q['path'][0][3:]]
            return await j(rows)
        return await route.fulfill(status=201, body='')
    if p == '/rest/v1/admins': return await j([{'tabs': None, 'review': False}])
    if p.startswith('/rest/v1/') and req.method == 'GET': return await j([ROW])
    return await j([])
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def bad(p):
    return await p.evaluate("""(()=>{const n=window.__x||0,i=document.querySelectorAll('#xssi,svg[onload],img[onerror]').length,
      j=[...document.querySelectorAll('a[href],iframe[src],img[src],video[src],source[src]')].filter(e=>/^\\s*javascript:/i.test(e.getAttribute('href')||e.getAttribute('src')||'')).length;return {n,i,j};})()""")
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8871', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(url, w=1280, h=900):
                c = await b.new_context(viewport={'width': w, 'height': h}); await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                await c.route('**/x', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(url); await p.wait_for_timeout(1500); return p
            # game side
            g = await page(BASE)
            r = await bad(g); check(r == {'n': 0, 'i': 0, 'j': 0}, f'game home: no injected script/element/javascript link {r}')
            names = await g.evaluate("Object.values(__qa().byId).filter(c=>c.id==='u_xsstest').map(c=>c.n)")
            check(len(names) == 1 and '&lt;' in names[0], 'game: the attack category loaded, with its name escaped')
            # visit the main game screens through state
            for scr in ['pick', 'board']:
                try:
                    await g.evaluate(f"""(()=>{{try{{const S=__qa().S;S.picks=['u_xsstest','fd1',...Object.values(__qa().byId).filter(c=>!c.hidden&&c.id!=='u_xsstest'&&c.id!=='fd1').slice(0,4).map(c=>c.id)];S.screen='{scr}';render();}}catch(e){{}}}})()""")
                    await g.wait_for_timeout(500)
                except Exception: pass
                r = await bad(g); check(r == {'n': 0, 'i': 0, 'j': 0}, f'game {scr}: nothing injected {r}')
            # open each question of the attack category
            n = await g.evaluate("(__qa().byId.u_xsstest||{q:[]}).q.length")
            for i in range(n):
                try:
                    await g.evaluate(f"(()=>{{try{{const S=__qa().S;S.cur={{c:'u_xsstest',i:{i},t:0,p:200}};S.screen='q';render();}}catch(e){{}}}})()"); await g.wait_for_timeout(250)
                    await g.evaluate("(()=>{try{const S=__qa().S;S.cur&&(S.cur.rev=1);S.screen='a';render();}catch(e){}})()"); await g.wait_for_timeout(250)
                except Exception: pass
            r = await bad(g); check(r == {'n': 0, 'i': 0, 'j': 0}, f'game question/answer screens: nothing injected {r}')
            for h in ['#hrf', '#top', '#daily', '#host']:
                p2 = await page(BASE + h); await p2.wait_for_timeout(600)
                r = await bad(p2); check(r == {'n': 0, 'i': 0, 'j': 0}, f'{h}: nothing injected {r}'); await p2.close()
            ph = await page(BASE + '#remote', 390, 844); r = await bad(ph); check(r == {'n': 0, 'i': 0, 'j': 0}, f'phone remote: nothing injected {r}'); await ph.close()
            # control: the detector catches a real injection
            ctl = await page(BASE)
            await ctl.evaluate("d=>{const x=document.createElement('div');x.innerHTML=d;document.body.appendChild(x);}", P); await ctl.wait_for_timeout(400)
            r = await bad(ctl); check(r['i'] > 0, f'control: the detector sees an injected element {r}'); await ctl.close()
            # control center: every page
            ad = await page(BASE + '#admin')
            await ad.fill('#admlogin [name=email]', 'o@x.com'); await ad.fill('#admlogin [name=pw]', 'secret123'); await ad.click('#admlogin button[type=submit]'); await ad.wait_for_timeout(1500)
            tabs = await ad.evaluate("admNav().flatMap(g=>g[1].map(t=>t[0]))")
            bad_tabs = []
            for t in tabs:
                try:
                    loc = ad.locator(f'[data-t="{t}"]').first
                    if await loc.count() == 0: bad_tabs.append(t + ':missing'); continue
                    await loc.click(); await ad.wait_for_timeout(450)
                except Exception as e: bad_tabs.append(t + ':err'); continue
                r = await bad(ad)
                if r != {'n': 0, 'i': 0, 'j': 0}: bad_tabs.append(f'{t}:{r}')
            check(not bad_tabs, f'control center: all {len(tabs)} pages render attack data safely {bad_tabs}')
            # open editors for the attack items
            opened = 0
            for t, do in [('sponsors', 'spopen'), ('notes', 'ntopen'), ('packs', 'pkopen'), ('events', 'evopen'), ('cats', 'opencat'), ('qs', 'openq'), ('top', 'tedit'), ('hrf', 'hedit'), ('admins', 'admtabs'), ('users', 'ugames')]:
                loc = ad.locator(f'[data-t="{t}"]').first
                if await loc.count() == 0: continue
                await loc.click(); await ad.wait_for_timeout(400)
                btns = ad.locator(f'[data-do="{do}"]')
                k = min(await btns.count(), 4)
                for i in range(k):
                    try:
                        await btns.nth(i).click(timeout=1500); await ad.wait_for_timeout(300); opened += 1
                        r = await bad(ad)
                        if r != {'n': 0, 'i': 0, 'j': 0}: check(False, f'editor {t}/{do}#{i}: injected {r}')
                        c = ad.locator('[data-do="close"]').first
                        if await c.count(): await c.click(timeout=1500); await ad.wait_for_timeout(200)
                    except Exception: pass
            check(opened >= 6, f'opened {opened} editors with attack data')
            r = await bad(ad); check(r == {'n': 0, 'i': 0, 'j': 0}, f'control center editors: nothing injected {r}')
            check(not [e for e in errs if 'xss' in e.lower()], f'no errors from attack data {errs[:3]}')
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
