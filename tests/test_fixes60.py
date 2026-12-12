# v60: تصليحات لجنة المراجعة (10 مراجعين): المتجر، الثبات، المبيعات، الوصول، المحتوى.
import asyncio, os, subprocess, sys, time, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8860/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');}catch(e){}"
PAID = "try{localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
CATS6 = ['om', 'cars', 'tech', 'sci', 'geo', 'food']
def lum(rgb):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4
    r, g, b = rgb
    return .2126 * ch(r) + .7152 * ch(g) + .0722 * ch(b)
def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + .05) / (lb + .05)
def rgb(s):
    return tuple(int(float(x)) for x in s[s.index('(') + 1:s.index(')')].split(',')[:3])
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8860', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(url=BASE, paid=True, vp=(1280, 800), mob=False, tz=None):
                kw = {'viewport': {'width': vp[0], 'height': vp[1]}, 'is_mobile': mob, 'has_touch': mob}
                if tz: kw['timezone_id'] = tz
                c = await b.new_context(**kw)
                await c.add_init_script(SEEN + (PAID if paid else ''))
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(url); await p.wait_for_timeout(1000); return p
            async def start_taza(p, cats=CATS6):
                await p.click('[data-act=pickgame][data-g=taza]'); await p.wait_for_timeout(300)
                await p.click('[data-act=go]'); await p.wait_for_timeout(400)
                if await p.locator('[data-act=clr]').count(): await p.click('[data-act=clr]'); await p.wait_for_timeout(150)
                for cid in cats:
                    await p.click(f'[data-act=pick][data-id={cid}]'); await p.wait_for_timeout(40)
                await p.click('[data-act=start]'); await p.wait_for_timeout(300); await p.keyboard.press('Escape'); await p.wait_for_timeout(1500)

            # ---- store build: nothing that points outside the store ----
            s = await page(BASE + '?store=1')
            check(await s.locator('.spb, .ntb, a[data-sp], a[data-nt]').count() == 0, 'store: no sponsor banners or notices on the launcher')
            check(await s.locator('[data-act=evfocus], #evf').count() == 0, 'store: no event-code tab or form')
            await s.locator('[data-act=pwopen]').first.click(); await s.wait_for_timeout(300)
            subs = ' '.join(await s.locator('.bund small').all_inner_texts())
            check('ر.ع' not in subs and 'تقريب' not in subs, f'store: bundle subtitles carry no web OMR prices ({subs[:60]})')
            check(await s.locator('.shop a[href*="apple.com"]').count() == 0, 'store (not iOS): terms link is our own, not Apple EULA')
            # host link from a store build points to the host-only page
            u = await s.evaluate("hostBase()")
            check(u.endswith('/host.html'), f'store: host card link goes to host.html ({u})')

            # ---- web: shop copy, local currency wording, free game on the launcher ----
            w = await page(paid=False, tz='Asia/Riyadh')
            check(await w.locator('.qfree').count() == 1, 'launcher says the first game is free')
            check('مجانية' in await w.inner_text('.qbal'), 'balance chip says «1 مجانية» instead of 0')
            await w.click('.qbal'); await w.wait_for_timeout(300)
            subs = ' '.join(await w.locator('.bund small').all_inner_texts())
            check('الباقة كلها تقريبًا' in subs, f'web: local price is labelled as the whole bundle ({subs[:80]})')
            check(await w.locator('.shwhat').count() == 1 and await w.locator('.shwa').count() == 1, 'shop explains what one game is and how WhatsApp payment works')
            # Gulf section second for a Saudi player, Saudi categories first
            await w.click('[data-act=pwx]'); await w.wait_for_timeout(200)
            await w.click('[data-act=pickgame][data-g=taza]'); await w.wait_for_timeout(300); await w.click('[data-act=go]'); await w.wait_for_timeout(400)
            chips = await w.locator('[data-act=jump]').evaluate_all('e=>e.map(x=>x.dataset.id)')
            check(chips[:2] == ['fresh', 'ksa'] or (len(chips) > 1 and 'ksa' in chips and chips.index('ksa') <= 2), f'Riyadh: «السعودية» section near the top ({chips[:4]})')
            first = await w.locator('#g-ksa [data-act=pick]').first.get_attribute('data-id')
            check(first.startswith('ksa'), f'Riyadh: Saudi categories first in the Gulf section ({first})')

            # ---- free game counted on first award; end-screen offer ----
            f = await page(paid=False)
            await start_taza(f)
            check(not await f.evaluate("!!localStorage.getItem('qatch-free1')"), 'free game not spent by opening the board')
            await f.click('[data-act=open][data-id=cars][data-i="0"]'); await f.wait_for_timeout(900)
            await f.click('[data-act=reveal]'); await f.wait_for_timeout(300); await f.click('[data-act=award][data-t="0"]')
            # double tap: the tile under the button must not open in the next 450 ms
            await f.wait_for_timeout(60)
            await f.mouse.click(640, 400); await f.wait_for_timeout(100)
            check(await f.evaluate('!__qa().S.cur'), 'tap right after awarding does not open the next tile')
            check(await f.evaluate("!!localStorage.getItem('qatch-free1')"), 'first award spends the free game')
            await f.wait_for_timeout(1300)
            await f.click('[data-act=menu]'); await f.wait_for_timeout(200); await f.click('[data-act=endq]'); await f.wait_for_timeout(200); await f.click('[data-act=finish]'); await f.wait_for_timeout(1500)
            check(await f.locator('.endoffer').count() == 1, 'end screen of the free game offers the bundles')

            # ---- back button inside a game ----
            g = await page()
            await start_taza(g)
            await g.go_back(); await g.wait_for_timeout(500)
            check(g.url.startswith(BASE) and await g.evaluate('__qa().S.screen') == 'board', f'browser Back in a game stays in the app ({g.url[-30:]})')
            check(await g.evaluate('!!__qa().S.menu'), 'Back opens the game menu')

            # ---- reload after the last tile: a button to go on ----
            await g.evaluate("(()=>{const S=__qa().S;S.menu=null;S.picks.forEach(id=>{for(let i=0;i<6;i++)S.played[id+':'+i]=-1;});localStorage.setItem('taza-state',JSON.stringify(S));})()")
            keys = await g.evaluate("Object.keys(localStorage)")
            await g.evaluate("(()=>{for(const k of Object.keys(localStorage)){try{const v=JSON.parse(localStorage.getItem(k));if(v&&v.picks&&v.played){const S=__qa().S;v.played=S.played;v.menu=null;v.cur=null;localStorage.setItem(k,JSON.stringify(v));}}catch(e){}}})()")
            await g.reload(); await g.wait_for_timeout(1200)
            check(await g.locator('[data-act=boardon]').count() == 1, 'full board after reload shows a «continue» button')
            await g.click('[data-act=boardon]'); await g.wait_for_timeout(800)
            check(await g.evaluate('__qa().S.screen') != 'board' or await g.evaluate('!!__qa().S.cur'), 'the button moves the game on')

            # ---- Feud face-off: pause, and dark text on the buzzers ----
            h = await page(vp=(1920, 1080))
            await h.click('[data-act=pickgame][data-g=feud]'); await h.wait_for_timeout(300); await h.click('[data-act=fstart]'); await h.wait_for_timeout(3500)
            await h.locator('.hqcard').wait_for(timeout=8000); await h.click('[data-act=hostqrx]'); await h.wait_for_timeout(300)
            await h.locator('[data-act=open]').first.click(); await h.wait_for_timeout(2800)
            pad = h.locator('.pad').first
            if await pad.count():
                fg = rgb(await pad.locator('b').evaluate('e=>getComputedStyle(e).color')); bg = rgb(await pad.evaluate('e=>getComputedStyle(e).backgroundColor'))
                check(contrast(fg, bg) >= 4.5, f'buzzer text contrast {contrast(fg, bg):.1f}:1')
                await pad.click(); await h.wait_for_timeout(400)
                check(await h.locator('.tapbox ~ .acts [data-act=pause], .acts [data-act=pause]').count() >= 1, 'face-off after a buzz has «وقّف الوقت»')
            else:
                check(False, 'feud face-off pads found')

            # ---- phone: host card does not pop up by itself ----
            m = await page(vp=(390, 844), mob=True)
            await m.click('[data-act=pickgame][data-g=hrf]'); await m.wait_for_timeout(300)
            await m.click('#hform button[type=submit]'); await m.wait_for_timeout(600)
            check(await m.locator('.hqcard').count() == 0 and await m.locator('.hqbtn').count() >= 1, 'phone: no automatic host card, button stays')

            # ---- kids: حروف skips hard letters ----
            k = await page()
            await k.evaluate("__qa().S.kids=true")
            await k.click('[data-act=pickgame][data-g=hrf]'); await k.wait_for_timeout(300)
            await k.click('#hform button[type=submit]'); await k.wait_for_timeout(600)
            L = await k.evaluate('HF.L')
            check(not set(L) & set('ظضذغث'), f'kids: no hard letters on the حروف board ({"".join(L)})')

            # ---- privacy and terms ----
            pv = await page(BASE.replace('index.html', 'privacy.html'))
            t = await pv.inner_text('body')
            check('حروف' in t and 'id="terms"' in await pv.content() and 'judge' not in t and 'تكتبوه' in t or 'كتبتوه' in t, 'privacy lists حروف, typed answers and has a terms section')
            await b.close()
    finally: srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:3]))
    print('FAILS: ' + (' | '.join(fails) if fails else 'none'))
asyncio.run(run())
