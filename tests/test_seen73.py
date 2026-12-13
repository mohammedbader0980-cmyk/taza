# v73: الأسئلة اللي انلعبت تتبع حساب اللاعب: جهاز ثاني ما يعطيه نفس الأسئلة
import asyncio, subprocess, time, json, os, sys, base64
from urllib.parse import urlparse
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8873/index.html'
fails = []; SRV = {'data': None}; POSTS = []; GETS = []
UID = 'dddddddd-4444-4444-4444-444444444444'
TOK = 'h.' + base64.urlsafe_b64encode(json.dumps({'sub': UID}).encode()).decode().rstrip('=') + '.s'
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def handler(route):
    req = route.request; p = urlparse(req.url).path
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/rest/v1/player_seen':
        if req.method == 'GET': GETS.append(1); return await j([{'data': SRV['data']}] if SRV['data'] else [])
        b = json.loads(req.post_data); POSTS.append(b); SRV['data'] = b['data']; return await route.fulfill(status=201, body='')
    if p == '/rest/v1/profiles': return await j([{'user_id': UID, 'credits': 0, 'banned': False}])
    if p == '/rest/v1/rpc/is_admin': return await j(False)
    return await j([])
def init(signed):
    s = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}));"
    if signed: s += "localStorage.setItem('taza-sb-session',JSON.stringify({access_token:'%s',refresh_token:'r',expires_at:9999999999,user:{email:'p@x.com'}}));" % TOK
    return s + "}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8873', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def dev(signed, extra=''):
                c = await b.new_context(viewport={'width': 1280, 'height': 900}); await c.add_init_script(init(signed) + extra)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://**.wikipedia.org/**', lambda r: r.abort()); await c.route('https://upload.wikimedia.org/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(BASE); await p.wait_for_timeout(1500); return c, p
            # account already has history from another device
            SRV['data'] = {'qs': {'zzold1': 1700000000000}, 'hrf': {'ب': [0, 1]}, 'top': ['area']}
            ca, a = await dev(True, "try{localStorage.setItem('taza-qs',JSON.stringify({loc1:1765000000000}));localStorage.setItem('qatch-top-seen','[\"mtn\"]')}catch(e){}")
            loc = await a.evaluate("({q:JSON.parse(localStorage.getItem('taza-qs')),h:JSON.parse(localStorage.getItem('qatch-hrf-seen')||'{}'),t:JSON.parse(localStorage.getItem('qatch-top-seen'))})")
            check('zzold1' in loc['q'] and 'loc1' in loc['q'], f'signing in merges the account history with this device ({list(loc["q"])})')
            check(loc['h'].get('ب') == [0, 1] and loc['t'] == ['area', 'mtn'], f'حروف and توب 10 history merge too ({loc["h"]}, {loc["t"]})')
            check(POSTS and 'loc1' in POSTS[-1]['data']['qs'] and POSTS[-1]['user_id'] == UID, 'the merged history goes back to the account')
            # play a question of «om» on device A
            n0 = len(POSTS)
            k = await a.evaluate("(()=>{const b=Object.keys(JSON.parse(localStorage.getItem('taza-qs')||'{}'));qsMark(__qa().byId.om.pool[0]);return Object.keys(JSON.parse(localStorage.getItem('taza-qs'))).find(x=>!b.includes(x));})()")
            await a.wait_for_timeout(4800)
            check(len(POSTS) > n0 and k in POSTS[-1]['data']['qs'], 'after playing, the question is saved to the account')
            await ca.close()
            # device B: empty, same account
            cb, bb = await dev(True)
            has = await bb.evaluate(f"!!JSON.parse(localStorage.getItem('taza-qs')||'{{}}')['{k}']")
            check(has, 'a second device gets the played question from the account')
            ok = await bb.evaluate("(()=>{const c=__qa().byId.om,q0=c.pool[0];for(let i=0;i<30;i++){if(dealCat(c,true).includes(q0))return false;}return true;})()")
            check(ok, 'the second device never deals that question again while fresh ones are left')
            await bb.click('[data-act=pickgame][data-g=taza]'); await bb.wait_for_timeout(300)
            if await bb.locator('[data-act=go]').count(): await bb.click('[data-act=go]'); await bb.wait_for_timeout(600)
            t = await bb.inner_text('.cat[data-id=om] .qc') if await bb.locator('.cat[data-id=om] .qc').count() else ''
            check('باقي' in t, f'the category card says how many fresh questions are left ({t})')
            await cb.close()
            # not signed in: nothing is sent
            g0, p0 = len(GETS), len(POSTS)
            cc, cg = await dev(False)
            await cg.evaluate("qsMark(__qa().byId.om.pool[1])"); await cg.wait_for_timeout(4500)
            check(len(GETS) == g0 and len(POSTS) == p0, 'without an account nothing is sent (history stays on the device)')
            await cc.close(); await b.close()
            check(not errs, f'no page errors ({errs[:2]})')
    finally:
        srv.terminate()
    print('FAILS: ' + ('none' if not fails else str(len(fails))))
asyncio.run(run())
