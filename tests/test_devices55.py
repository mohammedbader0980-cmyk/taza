# v55: iPhone / iPad / Android sizes, phones in landscape, old Safari fallbacks, Android safe areas
import asyncio, os, re, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8849/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
css = html[html.index('<style>'):html.index('</style>')]
check('viewport-fit=cover' in html, 'viewport-fit=cover (safe areas on iPhone and Android)')
check(css.count('env(safe-area-inset') == len(re.findall(r'var\(--safe-area-inset-(?:top|left|bottom|right),env\(safe-area-inset', css)) > 0, 'every env(safe-area-inset-*) has Capacitor\'s --safe-area-inset-* first (Android WebView < 140)')
decls = re.findall(r'([a-z-]+):[^;{}]*color-mix\(', css)
fb = len(re.findall(r'(?:^|[;{])([a-z-]+):((?:(?!color-mix)[^;{}])*);\1:[^;{}]*color-mix\(', css))
check(fb >= len([d for d in decls if not d.startswith('--')]) * 0.9, f'plain-colour fallbacks before color-mix for old Safari ({fb}/{len(decls)})')
check('@supports not (overflow:clip)' in css and '@supports not (color:color-mix' in css, 'old Safari fallbacks for overflow:clip and color-mix custom properties')
INIT = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8849', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(w, h):
                c = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=True, has_touch=True)
                await c.add_init_script(INIT)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(BASE); await p.wait_for_timeout(900); return p
            for name, w, h in [('iPhone SE landscape', 667, 375), ('iPhone 16 landscape', 852, 393), ('Android landscape', 915, 412)]:
                p = await page(w, h)
                await p.click('[data-act=pickgame][data-g=taza]'); await p.click('[data-act=go]'); await p.wait_for_timeout(400)
                d = await p.evaluate("(()=>{const n=document.querySelector('.qnav'),k=document.querySelector('.pdock');return [n.getBoundingClientRect().height,k.getBoundingClientRect().height]})()")
                check(d[0] <= 60 and d[1] < h * 0.3, f'{name}: pick screen keeps room for categories (one-line sticky bar {round(d[0])}px, dock {round(d[1])}px)')
                await p.locator('[data-act=rnd]').first.click(); await p.wait_for_timeout(150); await p.locator('[data-act=rnd]').first.click()
                await p.click('[data-act=start]'); await p.wait_for_timeout(700); await p.keyboard.press('Escape'); await p.wait_for_timeout(500)
                sh = await p.evaluate('document.documentElement.scrollHeight')
                check(sh <= h + 2, f'{name}: whole طازة board fits without scrolling ({sh}/{h})')
                cols = await p.evaluate("getComputedStyle(document.querySelector('.board')).gridTemplateColumns.split(' ').length")
                check(cols == 6, f'{name}: 6 categories in one row')
                p2 = await page(w, h)
                await p2.click('.lcard.lhrf'); await p2.click('#hform button[type=submit]'); await p2.wait_for_timeout(300); await p2.keyboard.press('Escape'); await p2.wait_for_timeout(150); await p2.click('.hx[data-i="6"]'); await p2.wait_for_timeout(300)
                bq = await p2.locator('.hq').bounding_box(); bb = await p2.locator('.hbw').bounding_box()
                check(bq and bb and (bq['x'] + bq['width'] <= bb['x'] + 4 or bb['x'] + bb['width'] <= bq['x'] + 4), f'{name}: حروف question sits beside the board')
                await p.context.close(); await p2.context.close()
            for name, w, h in [('iPhone SE', 375, 667), ('iPad mini', 744, 1133), ('iPad Pro landscape', 1376, 1032), ('Android small', 360, 800)]:
                p = await page(w, h)
                for g in ['taza', 'feud']:
                    await p.click(f'[data-act=pickgame][data-g={g}]'); await p.wait_for_timeout(300)
                    check(not await p.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{name}: {g} setup has no sideways scroll')
                    await p.click('[data-act=tolaunch]') if await p.locator('[data-act=tolaunch]').count() else await p.goto(BASE)
                    await p.wait_for_timeout(300)
                await p.context.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, f'no page errors {errs[:2]}')
    print('FAILS:', fails or 'none')
asyncio.run(run())
