# v52: «دول الخليج» (15 فئة) + السعر بعملة البلد تقريبًا + فئة التجربة حسب البلد
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8835/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
INIT = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
CASES = [('Asia/Riyadh', 'ر.س', 'ksac'), ('Asia/Kuwait', 'د.ك', 'kwc'), ('Asia/Dubai', 'د.إ', 'uaec'), ('Asia/Qatar', 'ر.ق', 'qatc'), ('Asia/Bahrain', 'د.ب', 'bahc'), ('Asia/Muscat', None, 'om')]
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8835', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            for tz, sym, cat in CASES:
                c = await b.new_context(viewport={'width': 1280, 'height': 800}, timezone_id=tz)
                await c.add_init_script(INIT)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(900)
                await p.locator('[data-act="pwopen"]').first.click(); await p.wait_for_timeout(400)
                if await p.locator('[data-act="pwshow"]').count(): await p.locator('[data-act="pwshow"]').click(); await p.wait_for_timeout(300)
                subs = ' '.join(await p.locator('.bund small').all_inner_texts())
                note = ' '.join(await p.locator('.shop .anote, .shop .shwhat').all_inner_texts())
                if sym:
                    check(sym in subs and 'تقريبًا' in subs, f'{tz}: bundles show approx {sym}')
                    check('تقريبي' in note and 'بالدولار' in note, f'{tz}: note says prices are in USD and the local one is approximate')
                else:
                    check('ر.ع.' in subs and 'تقريبًا' in subs and 'بالدولار' in note, f'{tz}: v91 Oman sees USD with approx OMR')
                prices = ' '.join(await p.locator('.bund .bp').all_inner_texts())
                check('$3.99' in prices and '$22.99' in prices, f'{tz}: v91 prices in USD match Paddle ({prices[:60]})')
                if tz == 'Asia/Riyadh':
                    await p.locator('[data-act="pwx"]').first.click() if await p.locator('[data-act="pwx"]').count() else None
                    await p.keyboard.press('Escape'); await p.wait_for_timeout(200)
                    n = await p.evaluate("(()=>{const q=__qa();return ['ksaf','ksas','ksac','kwf','kws','kwc','uaef','uaes','uaec','qatf','qats','qatc','bahf','bahc','rstr'].filter(id=>q.byId[id]&&q.byId[id].q.length>=18).length})()")
                    check(n == 15, f'15 Gulf categories with 18+ questions each ({n})')
                    await p.goto(BASE + '?x=1'); await p.wait_for_timeout(900)
                    await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
                    if await p.locator('[data-act="opt"][data-k="surp"].on').count(): await p.locator('[data-act="opt"][data-k="surp"]').click()
                    await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
                    check([await p.locator(f'#g-{k} .cat').count() for k in ('ksa','kw','uae','qat','bah')] == [8, 8, 8, 7, 6], 'v68: each Gulf country has its own section like «عُمان» (8/8/8/7/6)')
                await c.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, f'no page errors {errs[:2]}')
    print('FAILS:', fails or 'none')
asyncio.run(run())
