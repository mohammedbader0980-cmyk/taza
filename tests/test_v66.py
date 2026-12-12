# v66: fixes from the specialists' review (part 1: bugs, store, look; part 2: page layout).
import asyncio, os, subprocess, sys, time, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8867/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
# fake native Preferences that survive a reload (kept in sessionStorage)
PREFS = """window.Capacitor={isNativePlatform:()=>false,Plugins:{Preferences:{
 set:async o=>{sessionStorage.setItem('pref:'+o.key,o.value)},
 get:async o=>({value:sessionStorage.getItem('pref:'+o.key)})}}};"""
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8867', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(vp=(1280, 800), url=BASE, extra='', sb=None):
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]})
                await c.add_init_script(SEEN + extra)
                async def dflt(r): await r.fulfill(status=200, content_type='application/json', body='[]')
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', sb or dflt)
                await c.route('https://en.wikipedia.org/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"query":{"pages":{}}}'))
                await c.route('https://fonts.googleapis.com/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(url); await p.wait_for_timeout(900); return p

            # ---------- part 1 ----------
            p = await page()
            html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
            check('fonts.googleapis' not in html and 'fonts/changa-arabic-800-normal.woff2' in html, 'fonts ship with the app (no Google Fonts request)')
            ok = await p.evaluate("document.fonts.load('800 40px Changa','قطة').then(f=>f.length>0)")
            check(ok, 'Changa loads from the local fonts folder')
            check(html.count('@media (hover:hover)') >= 30, 'hover effects only on devices that can hover')

            # حروف: browser back stays in the game and asks
            await p.click('.lcard.lhrf'); await p.wait_for_timeout(300)
            await p.click('#hform button[type=submit]'); await p.wait_for_timeout(500)
            if await p.locator('[data-act=hostqrx]').count(): await p.click('[data-act=hostqrx]'); await p.wait_for_timeout(200)
            check(await p.evaluate('inGame()'), 'حروف board counts as in-game')
            await p.go_back(); await p.wait_for_timeout(400)
            check(p.url.startswith(BASE) and await p.evaluate("__qa().S.screen==='hrf'&&HF.ask===true"), 'حروف: browser Back stays and asks «تبون تطلعون؟»')
            await p.click('[data-act=hquitno]'); await p.wait_for_timeout(500)
            await p.evaluate('hwBack()'); await p.wait_for_timeout(200)
            check(await p.evaluate('HF.ask===true'), 'حروف: Android back on the board asks first')
            await p.click('[data-act=hquitno]'); await p.wait_for_timeout(500)

            # توب 10: browser back
            await p.evaluate('hwBack()'); await p.wait_for_timeout(200); await p.click('[data-act=hquitok]'); await p.wait_for_timeout(400)
            await p.click('.lcard.ltop'); await p.wait_for_timeout(300)
            await p.click('#tpform0 button[type=submit]'); await p.wait_for_timeout(500)
            if await p.locator('[data-act=hostqrx]').count(): await p.click('[data-act=hostqrx]'); await p.wait_for_timeout(200)
            await p.go_back(); await p.wait_for_timeout(400)
            check(p.url.startswith(BASE) and await p.evaluate("__qa().S.screen==='top'&&TP.ask===true"), 'توب 10: first Back asks to quit (did nothing before)')
            await p.click('[data-act=tpquitno]'); await p.wait_for_timeout(500)
            await p.go_back(); await p.wait_for_timeout(400)
            check(p.url.startswith(BASE), 'توب 10: a second Back still stays in the app')

            # countdown and group titles
            
            col = await p.evaluate("(()=>{const d=document.createElement('div');d.className='cnt';d.innerHTML='<b>3</b>';document.body.appendChild(d);const c=getComputedStyle(d.querySelector('b')).color;d.remove();return c})()")
            check(col == 'rgb(255, 210, 63)', f'«يلا!» countdown is yellow and readable ({col})')
            cv = await p.evaluate("(()=>{const d=document.createElement('section');d.className='qgrp';document.body.appendChild(d);const v=getComputedStyle(d).contentVisibility;d.remove();return v})()")
            check(cv in ('visible', ''), f'category group titles are not clipped ({cv})')

            # gift: rate limit message
            async def limited(r):
                if 'redeem_code_v3' in r.request.url: await r.fulfill(status=400, content_type='application/json', body='{"message":"rate_limited"}')
                else: await r.fulfill(status=200, content_type='application/json', body='[]')
            g = await page(sb=limited)
            await g.click('.giftband [data-act=giftopen]:not([data-tab])'); await g.wait_for_timeout(300); await g.click('[data-act=gftab][data-tab=take]'); await g.wait_for_timeout(200)
            await g.fill('#gftake [name=code]', 'abcd-1234'); await g.click('#gftake button'); await g.wait_for_timeout(500)
            check('محاولات كثيرة' in await g.inner_text('.gift'), 'gift redeem shows «محاولات كثيرة» when rate limited')
            await g.close()

            # purchases survive iOS clearing localStorage (Preferences copy)
            n = await page(extra=PREFS)
            await n.evaluate("grantGames(3,'tx1');useFree()"); await n.wait_for_timeout(200)
            await n.evaluate("localStorage.removeItem('qatch-credits');localStorage.removeItem('qatch-free1')")
            await n.reload(); await n.wait_for_timeout(900)
            st = await n.evaluate("({c:credGet().n,f:!!localStorage.getItem('qatch-free1')})")
            check(st['c'] == 3 and st['f'], f'bought games and the used free game come back after storage is wiped ({st})')
            await n.close()

            # host page: a new code in the same tab shows the new card
            h = await page((390, 844), BASE.replace('index.html', 'host.html') + '#host=T.' + (await p.evaluate("topLists()[0].id")))
            t1 = await h.inner_text('body')
            await h.evaluate("location.hash='#host=T.'+topLists()[5].id"); await h.wait_for_timeout(500)
            t2 = await h.inner_text('body')
            l5 = await h.evaluate("topLists()[5].t")
            check(t1 != t2 and l5 in t2, 'host page: opening a new code in the same tab shows the new answers')
            await h.close()

            check(not errs, f'no page errors ({errs[:3]})')
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
