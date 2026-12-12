# «بالكلام، بدون كتابة»: الافتراضي في اللعبتين. طازة: أظهر الجواب ثم مين جاوب صح.
# وش قالوا الناس: الجرس، ثم المقدّم يضغط مكان الجواب أو ✕، ونلعب، وثلاث ✕، والسرقة.
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8831/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
INIT = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def acts(p):
    return await p.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent).map(e=>e.dataset.act+(e.disabled?'(x)':''))")
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8831', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page():
                c = await b.new_context(viewport={'width': 1280, 'height': 800})
                await c.add_init_script(INIT)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(1000); return c, p
            # طازة
            c, p = await page()
            await p.locator('[data-act="pickgame"]').first.click(); await p.wait_for_timeout(300)
            check(await p.locator('input[name=host][value=human]').is_checked(), 'taza: no-typing is the default')
            await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
            for k in ('now', 'y26', 'gulf', 'stars', 'wc', 'om'):
                await p.locator(f'[data-act="pick"][data-id="{k}"]').click(); await p.wait_for_timeout(60)
            await p.locator('[data-act="start"]').click(); await p.wait_for_timeout(1500)
            await p.locator('[data-act="open"]').first.click(); await p.wait_for_timeout(1500)
            check(await p.locator('#aain').count() == 0, 'taza: no answer box')
            await p.locator('[data-act="reveal"]').first.click(); await p.wait_for_timeout(1000)
            txt = await p.locator('.acts').first.inner_text()
            check('مين جاوب صح' in txt and 'ولا أحد' in txt, 'taza: who got it right + nobody')
            await p.locator('[data-act="award"][data-t="0"]').click(); await p.wait_for_timeout(1200)
            sc = await p.evaluate("JSON.parse(localStorage.getItem('taza-v1')||localStorage.getItem('taza')||'{}')")
            check(await p.locator('[data-act="open"]').count() > 0, 'taza: back to the board after awarding')
            await c.close()
            # وش قالوا الناس
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="feud"]').first.click(); await p.wait_for_timeout(400)
            check(await p.locator('input[name=host][value=human]').is_checked(), 'feud: no-typing is the default')
            await p.locator('[data-act="fstart"]').click(); await p.wait_for_timeout(600)
            await p.locator('.hqcard').wait_for(timeout=8000)
            check(await p.locator('.hqcard').count() == 1, 'feud talk mode: host card appears after the intro')
            await p.keyboard.press('Escape'); await p.wait_for_timeout(300)
            await p.locator('[data-act="open"]').first.click(); await p.wait_for_timeout(2000)
            a = await acts(p)
            check('fdo' not in a and 'fdo(x)' in a, 'feud: slots locked before the buzzer')
            await p.locator('[data-act="fbuzz"]').first.click(); await p.wait_for_timeout(500)
            check(await p.locator('#fain').count() == 0 and await p.locator('[data-act="fdx"]').count() == 1, 'feud: face-off has ✕, no answer box')
            await p.locator('[data-act="fdo"][data-i="0"]').click(); await p.wait_for_timeout(900)
            check(await p.locator('[data-act="fplay"]').count() == 2, 'feud: top answer wins the face-off')
            await p.locator('[data-act="fplay"][data-v="play"]').click(); await p.wait_for_timeout(900)
            check(await p.locator('#aain').count() == 0 and await p.locator('[data-act="fdpass"]').count() == 1, 'feud: round has ✕, no answer box')
            await p.locator('[data-act="fdo"][data-i="1"]').click(); await p.wait_for_timeout(900)
            led = await p.locator('.fdled').inner_text()
            check(led.strip() not in ('000', ''), 'feud: tapped answer adds points')
            for _ in range(3):
                await p.locator('[data-act="fdpass"]').click(); await p.wait_for_timeout(1700)
            check('تشاوروا' in await p.locator('.tapbox').inner_text(), 'feud: three ✕ → steal')
            await p.locator('[data-act="fdo"][data-i="2"]').click(); await p.wait_for_timeout(1500)
            check(await p.locator('[data-act="award"]').count() == 1, 'feud: steal ends the round')
            await c.close()
            # الكتابة لسا موجودة لمن يبيها
            c, p = await page()
            await p.locator('[data-act="pickgame"][data-g="feud"]').first.click(); await p.wait_for_timeout(400)
            await p.locator('input[name=host][value=auto]').check(); await p.wait_for_timeout(300)
            await p.locator('[data-act="fstart"]').click(); await p.wait_for_timeout(1200)
            await p.locator('[data-act="open"]').first.click(); await p.wait_for_timeout(2000)
            await p.locator('[data-act="fbuzz"]').first.click(); await p.wait_for_timeout(500)
            check(await p.locator('#fain').count() == 1, 'feud: typing mode still shows the answer box')
            await c.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:2]))
    print('FAILS:', ', '.join(fails) if fails else 'none')
asyncio.run(run())
