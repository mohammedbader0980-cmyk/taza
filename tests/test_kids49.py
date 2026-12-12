# v49: «عالم الصغار»: ظل مين، عدّوا اللي يمرّون، وين الغريب، من ورا الثقب
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8834/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
INIT = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8834', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            for vp, mob in [((1280, 800), False), ((360, 740), True)]:
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, is_mobile=mob, has_touch=mob)
                await c.add_init_script(INIT)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(1000)
                await p.locator('[data-act="pickgame"][data-g="taza"]').first.click(); await p.wait_for_timeout(300)
                if await p.locator('[data-act="opt"][data-k="surp"].on').count(): await p.locator('[data-act="opt"][data-k="surp"]').click()
                await p.locator('[data-act="go"]').click(); await p.wait_for_timeout(300)
                check(await p.locator('#g-kidm').count() == 0 and await p.locator('#g-kid .cat').count() >= 8, f'{vp[0]}: one kids section «للأطفال» holds the 8 «عالم الصغار» categories')
                for cid in ('kvoc', 'kvcn', 'kanm'):
                    check(await p.locator(f'#g-kid [data-act="pick"][data-id="{cid}"]').count() == 1, f'{vp[0]}: {cid} in «عالم الصغار»')
                for cid in ('tomj', 'mbean'):
                    check(await p.locator(f'#g-an [data-act="pick"][data-id="{cid}"]').count() == 1 and await p.locator(f'#g-kid [data-act="pick"][data-id="{cid}"]').count() == 0, f'{vp[0]}: v60 {cid} in cartoons only (adult trivia, not kids)')
                for cid in ('sbob',):
                    check(await p.locator(f'#g-an [data-act="pick"][data-id="{cid}"]').count() == 1 and await p.locator(f'#g-kid [data-act="pick"][data-id="{cid}"]').count() == 1, f'{vp[0]}: {cid} in cartoons and kids sections')
                for k in ('kshd', 'kcnt', 'kodd', 'khol', 'kzm', 'cn'):
                    await p.locator(f'[data-act="pick"][data-id="{k}"]').first.click(); await p.wait_for_timeout(40)
                await p.locator('[data-act="start"]').click(); await p.wait_for_timeout(1600)
                for k, q, a in [('kshd', '.kshd', '.shdst.rv'), ('kcnt', '.ptrack span', '.pgrid .hit'), ('kodd', '.oddg .odd', '.oddst.rv .odd'), ('khol', '.hmask', '.holest.rv')]:
                    await p.locator(f'[data-act="open"][data-id="{k}"]').first.click(); await p.wait_for_timeout(900)
                    check(await p.locator(q).count() >= 1, f'{vp[0]} {k}: shows its picture')
                    box = await p.locator('#stage').bounding_box()
                    check(box and box['x'] >= -1 and box['x'] + box['width'] <= vp[0] + 1, f'{vp[0]} {k}: fits the screen width')
                    if k == 'kcnt':
                        n = await p.locator('.ptrack span').count(); check(n >= 6, f'{vp[0]} kcnt: parade has {n} items')
                    if k == 'kodd':
                        n = await p.locator('.oddg span').count(); check(n in (9, 16, 25), f'{vp[0]} kodd: grid of {n}')
                    await p.locator('[data-act="reveal"]').first.click(); await p.wait_for_timeout(700)
                    check(await p.locator(a).count() >= 1, f'{vp[0]} {k}: reveal shows the answer picture')
                    if k == 'kcnt':
                        hits = await p.locator('.pgrid .hit').count(); want = await p.locator('.parst .stl b').inner_text()
                        check(str(hits) == want.strip(), f'{vp[0]} kcnt: highlighted {hits} = answer {want}')
                    await p.locator('[data-act="award"][data-t="0"]').click(); await p.wait_for_timeout(1300)
                await c.close()
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:2]))
    print('FAILS:', ', '.join(fails) if fails else 'none')
asyncio.run(run())
