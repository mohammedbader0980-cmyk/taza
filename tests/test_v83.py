# v83: store builds ask a neutral age question before any account option; under 13 plays without an account
import asyncio, subprocess, time, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8888/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8888', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8)
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def ctx():
                c = await b.new_context(viewport={'width': 390, 'height': 844})
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{}'))
                await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                return c
            # store build, first open
            c = await ctx(); p = await c.new_page(); await p.goto(BASE + '?store=1'); await p.wait_for_timeout(1200)
            t = await p.inner_text('main')
            sign = await p.locator('[data-act^=auth], [data-act=gapple], [data-act=ggoogle], [data-act=gphone], .gsign').count()
            check('كم عمرك؟' in t, 'store build: the age question shows first')
            ages = await p.evaluate("[...document.querySelectorAll('[data-act=ageset]')].map(b=>[b.className,Math.round(b.getBoundingClientRect().width)])")
            check(len(ages) == 2 and ages[0] == ages[1], f'both answers look the same (neutral) {ages}')
            check(sign == 0 and 'Apple' not in t and 'Google' not in t, 'no sign-in option before the age answer')
            check(await p.locator('[data-act=gskip]').count() == 1, '«العب بدون حساب» is always there')
            await p.click('[data-act=ageset][data-v=u13]'); await p.wait_for_timeout(300)
            t = await p.inner_text('main')
            check('Apple' not in t and 'Google' not in t and 'رقم الجوال' not in t and 'بدون حساب' in t, 'under 13: no account options, play without an account')
            await p.reload(); await p.wait_for_timeout(1000)
            t = await p.inner_text('main')
            check('كم عمرك؟' not in t and 'Apple' not in t, 'the answer is remembered')
            await c.close()
            c = await ctx(); p = await c.new_page(); await p.goto(BASE + '?store=1'); await p.wait_for_timeout(1200)
            await p.click('[data-act=ageset][data-v="13"]'); await p.wait_for_timeout(300)
            t = await p.inner_text('main')
            check('Apple' in t or 'Google' in t or 'رقم' in t or 'الإيميل' in t, '13 or older: the sign-in options appear')
            await c.close()
            # website: no age question
            c = await ctx(); p = await c.new_page(); await p.goto(BASE); await p.wait_for_timeout(1200)
            t = await p.inner_text('main')
            check('كم عمرك؟' not in t, 'website: no age question')
            await c.close()
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
