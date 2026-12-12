# تصليحات جلسة المختبرين (v47): التجربة، أسماء اللاعبين، تأكيد الإنهاء، الإيقاف، الجرس على الجوال، تحدي اليوم، تكرار الأجوبة.
import asyncio, os, subprocess, sys, time, re
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8832/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');}catch(e){}"
PAID = "try{localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8832', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(paid=True, vp=(1280, 800), mob=False):
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, is_mobile=mob, has_touch=mob)
                await c.add_init_script(SEEN + (PAID if paid else ''))
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(1000); return c, p
            # 1) التجربة: فئة مقفلة تطلع شرح، مو الدفع
            c, p = await page(paid=False)
            await p.evaluate("localStorage.setItem('qatch-free1','1')"); await p.reload(); await p.wait_for_timeout(900)
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(400)
            check(await p.locator('.trialwhy').count() == 1 and await p.locator('[data-act="pwpay"], .shop .bnd').count() == 0, 'free game used: explains first, not straight to payment')
            await p.locator('.trialwhy [data-act="pwx"]').click(); await p.wait_for_timeout(200)
            check(await p.locator('.ov.sheet').count() == 0, '«بعدين» closes it')
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="pwshow"]').click(); await p.wait_for_timeout(300)
            txt = await p.locator('.shop').inner_text()
            check('سكّروا' in txt, 'shop: close button says سكّروا')
            best = await p.locator('[data-act="pwsel"][data-k="g10"]').inner_text()
            check('الأوفر' in best, 'shop: best-value badge is on the cheapest per game')
            await p.keyboard.press('Escape'); await p.wait_for_timeout(200)
            check(await p.locator('.shop').count() == 0, 'shop: Escape closes it')
            await c.close()
            # 2) أسماء كثيرة بدون قص، وتأكيد إنهاء اللعبة
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            names = '، '.join(f'لاعب رقم {i}' for i in range(1, 15))
            await p.locator('[data-players="0"]').fill(names); await p.locator('[data-players="0"]').dispatch_event('input'); await p.wait_for_timeout(200)
            n = await p.evaluate("__qa().S.players[0].length")
            check(n == 14, f'players: 14 names kept (got {n})')
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            for k in ('om', 'otr', 'hist', 'wly', 'okl', 'food'):
                await p.locator(f'[data-act="pick"][data-id="{k}"]').first.click(); await p.wait_for_timeout(50)
            await p.locator('[data-act="start"]').click(); await p.wait_for_timeout(1500)
            dup = await p.evaluate("""(()=>{const {S,byId,nrmQ}=__qa(),seen={},d=[];S.picks.forEach(id=>byId[id].q.forEach(q=>{const a=nrmQ(q[2]).trim();if(a.length<3||/^[\\d\\s-]+$/.test(a))return;if(seen[a])d.push(a);seen[a]=1;}));return d;})()""")
            check(not dup, 'board: no answer twice across Omani categories ' + str(dup[:3]))
            await p.locator('[data-act="menu"]').first.click(); await p.wait_for_timeout(200)
            await p.locator('[data-act="endq"]').click(); await p.wait_for_timeout(200)
            check('تنهون اللعبة' in await p.locator('.ov.sheet').inner_text(), 'end game asks first')
            await p.locator('.ov.sheet [data-act="menu"]').click(); await p.wait_for_timeout(200)
            check(await p.evaluate("__qa().S.screen") == 'board', 'end game: «لا، نكمّل» keeps the game')
            await c.close()
            # 3) وش قالوا الناس على جوال صغير: الجرس قدام العين، وزر الإيقاف، والوقت يوقف لو طلعوا
            c, p = await page(vp=(360, 780), mob=True)
            await p.locator('[data-act="pickgame"][data-g="feud"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="fstart"]').click(); await p.wait_for_timeout(600)
            await p.wait_for_timeout(2500)
            check(await p.locator('.hqcard').count() == 0, 'v60: host card does not pop up by itself on a phone (no one can scan their own screen)')
            await p.locator('[data-act="open"]').first.click(); await p.wait_for_timeout(2600)
            await p.wait_for_timeout(800)
            r = await p.locator('[data-act="fbuzz"]').first.bounding_box()
            check(r and r['y'] + r['height'] <= 780 + 12, f'phone: buzzer visible without scrolling ({r and round(r["y"])})')
            check(not await p.locator('.pad .pkey').first.is_visible(), 'phone: no «زر L» on touch')
            await p.locator('[data-act="fbuzz"]').first.click(); await p.wait_for_timeout(400)
            await p.locator('[data-act="fdo"][data-i="0"]').click(); await p.wait_for_timeout(900)
            await p.locator('[data-act="fplay"][data-v="play"]').click(); await p.wait_for_timeout(900)
            check(await p.locator('[data-act="pause"]').count() == 1, 'feud: pause button in the round')
            await p.evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))")
            await p.wait_for_timeout(200)
            check(await p.evaluate("!!(__qa().S.cur&&__qa().S.cur.paused)"), 'feud: timer pauses when the app goes to the background')
            await c.close()
            # 4) تحدي اليوم: خيارات من نفس النوع
            c, p = await page()
            bad = await p.evaluate("""(()=>{const out=[];['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04'].forEach(d=>dailySet(d).forEach(x=>{const n=x.opts.filter(o=>/^[\\d\\s.,%-]+$/.test(o)).length;if(n&&n<4)out.push(x.q);if(new Set(x.opts).size!==4)out.push('dup '+x.q);}));return out;})()""")
            check(not bad, 'daily: options never mix numbers with words ' + str(bad[:2]))
            await c.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:2]))
    print('FAILS:', ', '.join(fails) if fails else 'none')
asyncio.run(run())
