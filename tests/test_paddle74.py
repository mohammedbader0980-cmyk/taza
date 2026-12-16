# v74: الدفع بالبطاقة عن طريق Paddle (Paddle.js مزيّف هني، بدون فلوس حقيقية)
import asyncio, subprocess, time, json, os, sys, base64
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8874/index.html'
fails = []; DOCS = {}; ST = {'credits': 0}; RPC = []
UID = 'eeeeeeee-5555-5555-5555-555555555555'
TOK = 'h.' + base64.urlsafe_b64encode(json.dumps({'sub': UID}).encode()).decode().rstrip('=') + '.s'
PCFG = {'on': True, 'env': 'sandbox', 'token': 'test_abcdefghijklmnop12', 'prices': {'g1': 'pri_01g1aaaaaaaaaa', 'g5': 'pri_01g5bbbbbbbbbb', 'night': 'pri_01nightcccccc'}}
FAKE = """window.__pd={init:null,env:null,open:null};window.Paddle={Environment:{set:e=>{__pd.env=e;}},Initialize:o=>{__pd.init=o;},
Checkout:{open:o=>{__pd.open=o;setTimeout(()=>{__pd.init.eventCallback({name:'checkout.loaded'});if(!window.__pdcancel)__pd.init.eventCallback({name:'checkout.completed',data:{transaction_id:'txn_x'}});else __pd.init.eventCallback({name:'checkout.closed'});},300);}}};"""
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def handler(route):
    req = route.request; u = urlparse(req.url); q = parse_qs(u.query); p = u.path
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/rest/v1/profiles': return await j([{'user_id': UID, 'credits': ST['credits'], 'banned': False}]) if req.method == 'GET' else await route.fulfill(status=204, body='')
    if p == '/rest/v1/docs':
        if req.method == 'GET':
            rows = [{'path': k, 'data': v} for k, v in DOCS.items()]
            if 'coll' in q: rows = [r for r in rows if r['path'].split('/')[0] == q['coll'][0][3:]]
            if 'path' in q: rows = [r for r in rows if r['path'] == q['path'][0][3:]]
            return await j(rows)
        b = json.loads(req.post_data); DOCS[b['path']] = b['data']; return await route.fulfill(status=201, body='')
    if p == '/rest/v1/rpc/is_admin': return await j(req.headers.get('authorization', '') == 'Bearer adm')
    if p == '/rest/v1/rpc/admin_role': return await j('super' if req.headers.get('authorization', '') == 'Bearer adm' else None)
    if p == '/auth/v1/token': return await j({'access_token': 'adm', 'refresh_token': 'r', 'expires_in': 3600, 'user': {'email': 'o@x.com'}})
    if p == '/rest/v1/orders': RPC.append('order'); return await route.fulfill(status=201, body='')
    return await j([])
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8874', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def dev(signed, extra='', nontest=False):
                s = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-free1','1');"
                if not nontest: s += "localStorage.setItem('qatch-paddle-test','1');"
                if signed: s += "localStorage.setItem('taza-sb-session',JSON.stringify({access_token:'%s',refresh_token:'r',expires_at:9999999999,email:'p@x.com'}));" % TOK
                c = await b.new_context(viewport={'width': 1280, 'height': 900}); await c.add_init_script(s + extra + "}catch(e){}")
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler)
                await c.route('https://cdn.paddle.com/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
                await c.route('https://**.wikipedia.org/**', lambda r: r.abort()); await c.route('https://upload.wikimedia.org/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(BASE); await p.wait_for_timeout(1500); return c, p
            async def shop(p, k):
                await p.evaluate("document.querySelector('.qbal,[data-act=pwopen]').click()"); await p.wait_for_timeout(400)
                await p.click(f'[data-act=pwsel][data-k={k}]'); await p.wait_for_timeout(200); await p.click('[data-act=pwpay]')
            DOCS['cms/cfg'] = {'paddle': PCFG}
            # v88: sandbox only on a device that opted in (?paddletest=1); other visitors keep the WhatsApp order
            c, p = await dev(True, nontest=True); await shop(p, 'g5'); await p.wait_for_timeout(800)
            check(await p.evaluate('!window.__pd||!__pd.open') and await p.locator('.shop .shwa').count() == 1, 'sandbox card payment hidden from visitors who did not open the test link')
            await c.close(); RPC.clear()
            # signed out: asked to sign in, no checkout
            c, p = await dev(False); await shop(p, 'g5'); await p.wait_for_timeout(800)
            check('سجّلوا دخول' in await p.inner_text('body') and await p.evaluate('!window.__pd||!__pd.open'), 'without an account the shop asks to sign in first')
            await c.close()
            # signed in: checkout opens with the right price and the account id
            c, p = await dev(True)
            async def credit():
                await asyncio.sleep(1.2); ST['credits'] = 5
            asyncio.ensure_future(credit())
            await shop(p, 'g5'); await p.wait_for_timeout(900)
            o = await p.evaluate('__pd.open')
            check(o and o['items'][0]['priceId'] == 'pri_01g5bbbbbbbbbb' and o['customData']['user_id'] == UID, f'checkout opens with the 5-games price and the player account ({o and o["items"]})')
            check(await p.evaluate('__pd.env') == 'sandbox' and await p.evaluate('__pd.init.token') == 'test_abcdefghijklmnop12', 'sandbox mode and the client token are used')
            check(o and o.get('customer', {}).get('email') == 'p@x.com' and o['settings']['locale'] == 'ar', 'email filled in and Arabic checkout')
            await p.wait_for_timeout(6000)
            txt = await p.inner_text('.shop') if await p.locator('.shop').count() else await p.inner_text('body')
            check('انضافت الألعاب' in txt, f'after payment the shop says the games arrived ({txt[-120:]})')
            check(await p.evaluate("__qa().S&&true") and 'order' not in RPC, 'no WhatsApp order is made when paying by card')
            await c.close()
            # closing the checkout
            c, p = await dev(True, "window.__pdcancel=1;"); await shop(p, 'g1'); await p.wait_for_timeout(1200)
            check('ما انخصم منكم شي' in await p.inner_text('.shop'), 'closing the payment page says nothing was charged')
            await c.close()
            # a bundle with no Paddle price still uses WhatsApp
            c, p = await dev(True); await shop(p, 'g2'); await p.wait_for_timeout(800)
            check('order' in RPC and await p.evaluate('!window.__pd||!__pd.open'), 'a bundle without a Paddle price falls back to the WhatsApp order')
            await c.close()
            # store build never uses Paddle
            c = await b.new_context(viewport={'width': 400, 'height': 800}); await c.add_init_script("localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('taza-tour','1')")
            await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); hit = []
            await c.route('https://cdn.paddle.com/**', lambda r: (hit.append(1), r.abort()))
            p = await c.new_page(); await p.goto(BASE + '?store=1'); await p.wait_for_timeout(1200)
            await p.evaluate("(()=>{const b=document.querySelector('.qbal,[data-act=pwopen]');b&&b.click();})()"); await p.wait_for_timeout(400)
            await p.evaluate("(()=>{const s=document.querySelector('[data-act=pwsel][data-k=g5]');s&&s.click();const y=document.querySelector('[data-act=pwpay]');if(y){y.disabled=false;y.click();}})()"); await p.wait_for_timeout(800)
            check(not hit and await p.evaluate('!window.Paddle'), 'the store app never loads card payment')
            await c.close()
            # admin settings save the Paddle fields and refuse a secret key
            c = await b.new_context(viewport={'width': 1280, 'height': 900}); await c.add_init_script("localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('taza-tour','1')")
            await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://**.wikipedia.org/**', lambda r: r.abort())
            a = await c.new_page(); a.on('pageerror', lambda e: errs.append(str(e))); await a.goto(BASE + '#admin'); await a.wait_for_timeout(900)
            await a.fill('#admlogin [name=email]', 'o@x.com'); await a.fill('#admlogin [name=pw]', 'secret123'); await a.click('#admlogin button[type=submit]'); await a.wait_for_timeout(1500)
            await a.click('[data-t=set]'); await a.wait_for_timeout(500)
            await a.fill('#admsf [name=pdTok]', 'pdl_sdbx_apikey_secretsecret'); await a.click('#admsf button[type=submit]'); await a.wait_for_timeout(600)
            check(DOCS['cms/cfg']['paddle']['token'] == PCFG['token'], 'a secret API key is refused in the token box')
            await a.fill('#admsf [name=pdTok]', 'test_newtoken1234567890'); await a.fill('#admsf [name=pdp_g10]', 'pri_01g10ddddddddd'); await a.click('#admsf button[type=submit]'); await a.wait_for_timeout(900)
            pd = DOCS['cms/cfg']['paddle']
            check(pd['token'] == 'test_newtoken1234567890' and pd['prices'].get('g10') == 'pri_01g10ddddddddd' and pd['on'] is True, f'settings save the Paddle token and price ids ({pd})')
            await c.close(); await b.close()
            check(not errs, f'no page errors ({errs[:2]})')
    finally:
        srv.terminate()
    print('FAILS: ' + ('none' if not fails else str(len(fails))))
asyncio.run(run())
