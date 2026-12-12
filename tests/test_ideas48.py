# v48: لعبة قصيرة، «سوّوا فئتكم» على الموقع، وقسم الأطفال
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8833/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');}catch(e){}"
PAID = "try{localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8833', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
            # لعبة قصيرة: طازة 18 سؤال، وتبقى بعد إعادة التحميل
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('input[name=glen][value=short]').check(); await p.wait_for_timeout(300)
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            for k in ('om', 'sci', 'geo', 'food', 'cars', 'tech'):
                await p.locator(f'[data-act="pick"][data-id="{k}"]').first.click(); await p.wait_for_timeout(40)
            await p.locator('[data-act="start"]').click(); await p.wait_for_timeout(1600)
            n = await p.locator('[data-act="open"]').count()
            check(n == 18 and '18' in await p.locator('.prog').inner_text(), f'short taza: 18 questions ({n})')
            tiers = await p.evaluate("[...document.querySelectorAll('[data-act=open][data-id=om]')].map(e=>e.textContent.trim())")
            check(tiers == ['200', '400', '600'], f'short taza: one question per level {tiers}')
            await p.reload(); await p.wait_for_timeout(1500)
            if await p.locator('[data-act="resume"]').count(): await p.locator('[data-act="resume"]').first.click(); await p.wait_for_timeout(800)
            check(await p.locator('[data-act="open"]').count() == 18, 'short taza: same board after reload')
            await c.close()
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="feud"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('input[name=glen][value=short]').check(); await p.wait_for_timeout(300)
            await p.locator('[data-act="fstart"]').click(); await p.wait_for_timeout(1200)
            check(await p.locator('[data-act="open"]').count() == 3, 'short feud: 3 rounds')
            await c.close()
            # «سوّوا فئتكم» على الموقع
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            check(await p.locator('#ownbox').is_visible(), 'own category box shows on the web')
            await p.locator('[data-act="ownnew"]').click(); await p.wait_for_timeout(300)
            await p.locator('#vname').fill('شلّة الجامعة')
            for i in range(6):
                await p.locator(f'[data-vq="{i}"]').fill(f'سؤال رقم {i+1} عن الشلة؟')
                if i < 5: await p.locator(f'[data-va="{i}"]').fill(f'جواب {i+1}')
            await p.locator('[data-act=vsave]').click(); await p.wait_for_timeout(300)
            check('ناقص' in await p.locator('.vferr').inner_text(), 'own: missing answer is reported')
            await p.locator('[data-va="5"]').fill('جواب 6')
            await p.locator('[data-act=vsave]').click(); await p.wait_for_timeout(500)
            check(await p.locator('.vedit').count() == 0, 'own: saved and closed')
            own = await p.evaluate("__qa().S.custom.filter(x=>x.own).map(x=>x.n)")
            check(own == ['شلّة الجامعة'], f'own: stored {own}')
            check(await p.evaluate("__qa().S.picks.length") == 1, 'own: added to the picks')
            check(await p.locator('#g-ai .cat').count() == 1, 'own: shows in «فئاتكم»')
            await p.locator('[data-act="share"]').first.click(); await p.wait_for_timeout(300)
            code = await p.locator('#shcode').input_value()
            check(code.startswith('TAZA1:'), 'own: share code made')
            await p.locator('[data-act="ownedit"]').first.click(); await p.wait_for_timeout(200)
            await p.locator('[data-act="vdel"]').click(); await p.wait_for_timeout(200); await p.locator('[data-act="vdelok"]').click(); await p.wait_for_timeout(300)
            check(await p.evaluate("__qa().S.custom.length") == 0, 'own: delete works')
            await p.locator('.imp summary').click(); await p.locator('#impin').fill(code); await p.locator('#impf [type=submit]').click(); await p.wait_for_timeout(400)
            check(await p.evaluate("__qa().S.custom.length") == 1, 'import by code works on the web')
            await c.close()
            # قسم الأطفال
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="opt"][data-k="kids"]').click(); await p.wait_for_timeout(200)
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            first = await p.evaluate("document.querySelector('.qgrp:not(.mine)').id")
            check(first == 'g-kid', f'kids: kids section first after «فئاتكم» ({first})')
            await p.locator('[data-act="rnd"]').first.click(); await p.wait_for_timeout(200)
            await p.locator('[data-act="rnd"]').first.click(); await p.wait_for_timeout(200)
            picks = await p.evaluate("__qa().S.picks")
            kids = ['kvoc','kvcn','kanm','sbob','tomj','mbean','kshd','kcnt','kodd','khol','kzm','cn','pix','poke','mine','nin','majed','grend','animals','bird','ins','ocn','space','riddle','act7','let5','emof']
            check(len(picks) == 6 and all(x in kids for x in picks), f'kids: random picks from the kids list {picks}')
            await c.close()
            c, p = await page(paid=False)
            await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
            await p.locator('[data-act="opt"][data-k="kids"]').click(); await p.wait_for_timeout(200)
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            check(await p.locator('.shop').count() == 0 and await p.locator('#g-kid').count() == 1, 'kids: first free game opens the kids picker')
            await c.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:2]))
    print('FAILS:', ', '.join(fails) if fails else 'none')
asyncio.run(run())
