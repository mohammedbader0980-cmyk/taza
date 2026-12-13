# v69: مركز التحكم: صفحات «أسئلة حروف» و«قوائم توب 10»، والتعديل يوصل اللعبة
import asyncio, subprocess, time, json, os, sys
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8869/index.html'
fails = []; DOCS = {}
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def handler(route):
    req = route.request; u = urlparse(req.url); q = parse_qs(u.query); p = u.path; admin = req.headers.get('authorization', '') == 'Bearer tok'
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/auth/v1/token': return await j({'access_token': 'tok', 'refresh_token': 'r', 'expires_in': 3600, 'user': {'email': 'o@x.com'}})
    if p == '/rest/v1/rpc/is_admin': return await j(admin)
    if p == '/rest/v1/rpc/admin_role': return await j('super' if admin else None)
    if p == '/rest/v1/docs':
        if req.method == 'GET':
            rows = [{'path': k, 'data': v} for k, v in DOCS.items()]
            if 'coll' in q: rows = [r for r in rows if r['path'].split('/')[0] == q['coll'][0][3:]]
            if 'path' in q: rows = [r for r in rows if r['path'] == q['path'][0][3:]]
            return await j(rows)
        if req.method == 'POST': b = json.loads(req.post_data); DOCS[b['path']] = b['data']; return await route.fulfill(status=201, body='')
    if p == '/rest/v1/orders' and req.method == 'POST': ORDERS.append(json.loads(req.post_data)); return await route.fulfill(status=201, body='')
    if p == '/rest/v1/game_sessions' and req.method == 'POST': SESS.append(json.loads(req.post_data)); return await route.fulfill(status=201, body='')
    return await j([])
ORDERS = []; SESS = []
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8869', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(url):
                c = await b.new_context(viewport={'width': 1280, 'height': 900}); await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(url); await p.wait_for_timeout(1000); return p
            ad = await page(BASE + '#admin')
            await ad.fill('#admlogin [name=email]', 'o@x.com'); await ad.fill('#admlogin [name=pw]', 'secret123'); await ad.click('#admlogin button[type=submit]'); await ad.wait_for_timeout(1300)
            check(await ad.locator('[data-t=hrf]').count() == 1 and await ad.locator('[data-t=top]').count() == 1, 'control center has «أسئلة حروف» and «قوائم توب 10»')
            # حروف: add, validation, edit, hide
            await ad.click('[data-t=hrf]'); await ad.wait_for_timeout(300)
            await ad.click('[data-do=hL][data-l="ب"]'); await ad.wait_for_timeout(200)
            n0 = await ad.locator('.alist .aitem').count()
            await ad.click('[data-do=hnew]'); await ad.wait_for_timeout(200)
            await ad.fill('#admhf [name=q]', 'طير يصيدونه بالصقور في البر؟'); await ad.fill('#admhf [name=a]', 'حبارى'); await ad.click('#admhf button[type=submit]'); await ad.wait_for_timeout(300)
            check('لازم يبدأ' in await ad.inner_text('#hferr'), 'حروف: an answer with the wrong first letter is refused')
            await ad.fill('#admhf [name=q]', 'حيوان بحري ضخم يتنفس هوا ويطلع ماي من راسه؟'); await ad.fill('#admhf [name=a]', 'البال'); await ad.click('#admhf button[type=submit]'); await ad.wait_for_timeout(700)
            d = DOCS.get('cms/c__hrf', {})
            check(any(x.get('L') == 'ب' and x.get('a') == 'البال' for x in d.get('add', [])), 'حروف: new question saved in the database')
            check(await ad.locator('.alist .aitem').count() == n0 + 1, 'حروف: list grows by one')
            await ad.click('.alist .aitem >> nth=0 >> [data-do=hhide]'); await ad.wait_for_timeout(600)
            check(DOCS['cms/c__hrf'].get('hid', {}).get('ب|0') == 1, 'حروف: hiding a question saves it as hidden')
            await ad.click('.alist .aitem >> nth=1 >> [data-do=hedit]'); await ad.wait_for_timeout(200)
            await ad.fill('#admhf [name=q]', 'سؤال معدّل: مدينة سعودية ساحلية على الخليج؟'); await ad.fill('#admhf [name=a]', 'بقيق'); await ad.click('#admhf button[type=submit]'); await ad.wait_for_timeout(600)
            check(DOCS['cms/c__hrf'].get('ed', {}).get('ب|1') == ['سؤال معدّل: مدينة سعودية ساحلية على الخليج؟', 'بقيق'], 'حروف: edit saved in place')
            # توب 10: add, validation, hide
            await ad.click('[data-t=top]'); await ad.wait_for_timeout(300)
            t0 = await ad.locator('.alist .aitem').count()
            await ad.click('[data-do=tnew]'); await ad.wait_for_timeout(200)
            await ad.fill('#admtf [name=tt]', 'أطول أنهار العالم'); await ad.fill('#admtf [name=tans]', 'النيل\nالأمازون'); await ad.click('#admtf button[type=submit]'); await ad.wait_for_timeout(300)
            check('من 5 لين 13' in await ad.inner_text('#tferr'), 'توب 10: fewer than 5 answers refused')
            await ad.fill('#admtf [name=tans]', 'النيل\nالأمازون | امازون\nاليانغتسي\nالمسيسيبي\nينيسي'); await ad.click('#admtf button[type=submit]'); await ad.wait_for_timeout(700)
            add = DOCS.get('cms/c__top', {}).get('add', [])
            check(len(add) == 1 and add[0]['t'] == 'أطول أنهار العالم' and add[0]['a'][1] == ['الأمازون', 'امازون'], 'توب 10: new list saved with its alternative names')
            check(await ad.locator('.alist .aitem').count() == t0 + 1, 'توب 10: list grows by one')
            first = await ad.locator('.alist .aitem >> nth=0 >> [data-do=thide]').get_attribute('data-id')
            await ad.click('.alist .aitem >> nth=0 >> [data-do=thide]'); await ad.wait_for_timeout(600)
            check(DOCS['cms/c__top'].get('hid', {}).get(first) == 1, 'توب 10: hiding a list saves it')
            await ad.close()
            # the game sees the changes
            g = await page(BASE)
            await g.wait_for_timeout(800)
            hq = await g.evaluate("(()=>{const D=hrfData(),a=D.HQ['ب'];return {last:a[a.length-1],one:a[1],hid:D.HQHID['ب|0']===1}})()")
            check(hq['last'] == ['حيوان بحري ضخم يتنفس هوا ويطلع ماي من راسه؟', 'البال'] and hq['one'][1] == 'بقيق' and hq['hid'], f'game: حروف has the added, edited and hidden questions ({hq["last"]})')
            ok = await g.evaluate("!hfOkQ('ب',0)&&hfOkQ('ب',hrfData().HQ['ب'].length-1)")
            check(ok, 'game: a hidden حروف question is never dealt, the new one can be')
            tl = await g.evaluate(f"(()=>{{const L=topLists();return {{n:L.some(l=>l.t==='أطول أنهار العالم'&&!l.x),h:L.find(l=>l.id==={json.dumps(first)}).x===1}}}})()")
            check(tl['n'] and tl['h'], 'game: new Top 10 list is in play and the hidden one is out')
            fd = await g.evaluate("__qa().byId.fdg.pool.length")
            check(fd >= 180, f'«وش قالوا الناس» full game keeps all 180 rounds after the database loads ({fd})')

            # v70: settings switch games and features; kids list; orders; daily challenge never breaks
            g.set_default_timeout(15000)
            days = await g.evaluate("(()=>{const bad=[];const d0=Date.parse('2026-12-01T12:00:00Z');for(let i=0;i<400;i++){const d=new Date(d0+i*864e5).toISOString().slice(0,10);try{if(dailySet(d).length!==7)bad.push(d)}catch(e){bad.push(d+' '+e.message)}}return bad})()")
            check(not days, f'daily challenge builds 7 questions on each of the next 400 days ({days[:3]})')
            await g.close()
            DOCS['cms/cfg'] = {'games': {'hrf': {'n': 'حروف الخليج', 'd': '', 'off': False}, 'top': {'n': 'توب 10', 'd': '', 'off': True}}, 'freeOff': True, 'giftOff': True, 'dailyOff': True}
            DOCS['cms/c_sqr'] = {'cat': {'kid': True}}
            c2 = await b.new_context(viewport={'width': 1280, 'height': 900}); await c2.add_init_script("localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('taza-tour','1')")
            await c2.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c2.route('https://en.wikipedia.org/**', lambda r: r.abort())
            h = await c2.new_page(); h.on('pageerror', lambda e: errs.append(str(e))); await h.goto(BASE); await h.wait_for_timeout(1500)
            t = await h.inner_text('#games')
            check('حروف الخليج' in t and await h.locator('.lcard.ltop').count() == 0, 'settings: renamed حروف and hid توب 10 on the launcher')
            check(await h.locator('.giftband').count() == 0 and await h.locator('.qchip2.t-daily').count() == 0, 'settings: gifts and daily challenge switched off')
            check(await h.evaluate('freeLeft()') is False and await h.locator('.qfree').count() == 0, 'settings: the free first game can be switched off')
            check(await h.evaluate("__qa().byId.sqr&&(()=>{return document.querySelector('#app')&&true})()") is not None, 'page loads with the new settings')
            await h.evaluate("localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}));localStorage.setItem('qatch-gopen','*')"); await h.reload(); await h.wait_for_timeout(1500)
            await h.click('.lcard.ltaza'); await h.wait_for_timeout(300); await h.click('[data-act=go]'); await h.wait_for_timeout(500)
            check(await h.locator('#g-kid [data-act=pick][data-id=sqr]').count() == 1, 'category editor «تطلع في قسم للأطفال» puts a category in the kids section')
            # orders are recorded when someone orders on the website
            await h.evaluate("localStorage.removeItem('qatch-pass')"); await h.reload(); await h.wait_for_timeout(1200)
            await h.evaluate("document.querySelector('[data-act=pwopen]')&&document.querySelector('[data-act=pwopen]').click()"); await h.wait_for_timeout(400)
            if await h.locator('[data-act=pwsel]').count(): await h.locator('[data-act=pwsel]').first.click(); await h.wait_for_timeout(200)
            if await h.locator('[data-act=pwpay]').count(): await h.locator('[data-act=pwpay]').first.click(); await h.wait_for_timeout(600)
            check(len(ORDERS) >= 1 and ORDERS[-1]['ref'].startswith('Q') and ORDERS[-1]['kind'] == 'buy', f'a website order is saved for the «الطلبات» page ({ORDERS[-1:]})')
            await c2.close()
            check(not errs, f'no page errors ({errs[:2]})')
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
