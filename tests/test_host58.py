# v58: «بطاقة المقدّم» — رمز QR على الشاشة يفتح أجوبة اللعبة في جوال المقدّم، وتطابق اللي على الشاشة
import asyncio, os, subprocess, sys, time, urllib.parse
import numpy as np, cv2
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8851/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
INIT = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
def decode(png):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE)
    for d in (cv2.QRCodeDetectorAruco(), cv2.QRCodeDetector()):
        t, _, _ = d.detectAndDecode(img)
        if t: return t
    return ''
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8851', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def ctx(w, h, mob=False):
                c = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
                await c.add_init_script(INIT)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); return p
            def local(u):
                return BASE.replace('index.html', 'host.html') + u[u.index('#'):]
            # ---- حروف ----
            tv = await ctx(1280, 800); await tv.goto(BASE); await tv.wait_for_timeout(900)
            await tv.click('.lcard.lhrf'); await tv.click('#hform button[type=submit]'); await tv.wait_for_timeout(500)
            check(await tv.locator('.hqcard .qrsvg').count() == 1, 'حروف: host QR shows when the match starts')
            u = decode(await tv.locator('.hqbox').screenshot())
            check(u.startswith('https://mohammedbader0980-cmyk.github.io/taza/host.html#host=H.'), f'حروف: QR decodes to the host link ({u[:60]}…, {len(u)} chars)')
            await tv.click('[data-act=hostqrx]'); await tv.wait_for_timeout(200)
            check(await tv.locator('.hqcard').count() == 0 and await tv.locator('.hmid .hqbtn').count() == 1, 'closes, and a «بطاقة المقدّم» button stays on the board')
            L = await tv.evaluate('HF.L')
            ph = await ctx(390, 844, True); await ph.goto(local(u)); await ph.wait_for_timeout(900)
            check(await ph.locator('.hostpg').count() == 1 and await ph.locator('.gate').count() == 0, 'host page opens on the phone without sign-in')
            check(await ph.locator('.qnav, .shop, .qbal, [data-act=pwopen]').count() == 0, 'v60: host.html shows only the host card (no shop, prices or nav)')
            check(await ph.locator('.hrs [role=tab]').count() == 3, f'v60: one card holds every round of a best-of-3 ({await ph.locator(".hrs [role=tab]").count()} tabs)')
            for bad in ('#host=H', '#host=H.99.zz.1.abc', '#host=H.5.%E0%A4%A', '#host=F.'):
                bp = await ctx(390, 844, True); await bp.goto(BASE.replace('index.html', 'host.html') + bad); await bp.wait_for_timeout(700)
                check('الرابط ناقص' in await bp.inner_text('body'), f'v60: broken link {bad} says «الرابط ناقص»')
            hl = await ph.locator('.hlL').all_inner_texts()
            check(sorted(hl) == sorted(L), 'host card lists exactly the letters on the board')
            await tv.click('.hx[data-i="3"]'); await tv.wait_for_timeout(200)
            tvq = await tv.inner_text('.hqt'); letter = L[3]
            await tv.click('[data-act=hrev]'); tva = (await tv.inner_text('.hqa b')).strip()
            card = ph.locator('.hl', has=ph.locator('.hlL', has_text=letter)).first
            check(tvq in await card.locator('.hcq').inner_text() and tva == (await card.locator('.hans').inner_text()).strip(), f'حرف {letter}: host sees the same question and answer ({tva})')
            await tv.click('[data-act=hskip]'); await tv.wait_for_timeout(150)
            alt = await tv.inner_text('.hqt')
            check(alt in await card.locator('.halt').inner_text(), 'the backup question on screen is the one on the host card')
            # same letter twice on a 6×6 board still gets different questions
            await tv.click('[data-act=hnone]')
            # ---- وش قالوا الناس؟ (بالكلام) ----
            f = await ctx(1280, 800); await f.goto(BASE); await f.wait_for_timeout(900)
            await f.click('[data-act=pickgame][data-g=feud]'); await f.wait_for_timeout(300); await f.click('[data-act=fstart]'); await f.wait_for_timeout(600)
            check(await f.locator('.hqcard').count() == 0, 'feud: host card waits while the «ضد» intro plays')
            await f.mouse.click(640, 400); await f.wait_for_timeout(900)
            check(await f.locator('.hqcard .qrsvg').count() == 1, 'feud (talk mode): host QR shows right after the intro')
            fu = decode(await f.locator('.hqbox').screenshot())
            check('#host=F.' in fu, f'feud: QR decodes ({len(fu)} chars)')
            await f.click('[data-act=hostqrx]'); await f.wait_for_timeout(1200)
            tq = await f.evaluate("(()=>{const q=__qa().byId.fdg.pool.find(x=>__qa().S.deal.fdg[0]);return document.querySelector('.qtext, .q, h2')?document.querySelector('.qtext, .q, h2').innerText:''})()")
            r1 = await f.evaluate("(()=>{const qh=q=>{const x=q[1]+'|'+q[2];let h=7;for(let i=0;i<x.length;i++)h=(h*31+x.charCodeAt(i))|0;return (h>>>0).toString(36)};const s=__qa().S,p=__qa().byId.fdg.pool;return s.deal.fdg.map(h=>{const q=p.find(x=>qh(x)===h);return q?q[1]:''})})()")
            fp = await ctx(390, 844, True); await fp.goto(local(fu)); await fp.wait_for_timeout(900)
            qs = await fp.locator('.hcq').all_inner_texts()
            check(qs == r1 and len(qs) in (3, 6), f'host card has the same {len(qs)} rounds in order')
            n1 = await fp.locator('.hc').first.locator('.hca li').count()
            check(n1 >= 4, f'round 1 lists its numbered answers ({n1})')
            check(await f.locator('.bar .hqbtn, .band .hqbtn').count() >= 1, 'feud board keeps a «بطاقة المقدّم» button')
            await f.locator('.bar .hqbtn, .band .hqbtn').first.click(); await f.wait_for_timeout(300)
            check(decode(await f.locator('.hqbox').screenshot()) == fu, 'the button reopens the same card')
            # typed-answer mode: no host card (the game checks answers itself)
            a = await ctx(1280, 800); await a.evaluate("1"); await a.goto(BASE); await a.wait_for_timeout(900)
            await a.click('[data-act=pickgame][data-g=feud]'); await a.wait_for_timeout(300)
            if await a.locator('input[name=host][value=auto]').count():
                await a.click('input[name=host][value=auto]', force=True)
                await a.click('[data-act=fstart]'); await a.wait_for_timeout(800)
                check(await a.locator('.hqcard').count() == 0, 'typed-answer mode does not pop the host card')
            # «بدون مقدّم»: البطاقة ما تطلع بروحها، والزر موجود
            n = await ctx(1280, 800); await n.goto(BASE); await n.wait_for_timeout(900)
            await n.click('.lcard.lhrf'); await n.wait_for_timeout(300)
            check(await n.locator('input[name=mc][value="1"]').is_checked(), 'حروف setup: «فيه مقدّم بجواله» is the default')
            await n.fill('#hn0', 'الصقور'); await n.evaluate("document.querySelector('input[name=mc][value=\"0\"]').click()"); await n.wait_for_timeout(200)
            check(await n.input_value('#hn0') == 'الصقور', 'switching the host option keeps the typed team name')
            await n.click('#hform button[type=submit]'); await n.wait_for_timeout(500)
            check(await n.locator('.hqcard').count() == 0 and await n.locator('.hmid .hqbtn').count() == 1, 'حروف without host: no card pops up, button still there')
            g = await ctx(1280, 800); await g.goto(BASE); await g.wait_for_timeout(900)
            await g.click('[data-act=pickgame][data-g=feud]'); await g.wait_for_timeout(300)
            check(await g.locator('input[name=mc]').count() == 2, 'feud talk mode shows the «المقدّم» choice')
            await g.click('input[name=mc][value="0"]', force=True); await g.wait_for_timeout(200)
            await g.click('[data-act=fstart]'); await g.wait_for_timeout(600); await g.mouse.click(640, 400); await g.wait_for_timeout(1200)
            check(await g.locator('.hqcard').count() == 0 and await g.locator('.bar .hqbtn').count() == 1, 'feud without host: no card pops up, button still there')
            g = await ctx(1280, 800); await g.goto(BASE); await g.wait_for_timeout(900); await g.click('[data-act=pickgame][data-g=feud]'); await g.wait_for_timeout(300)
            await g.locator('input[name=host][value=auto]').check(); await g.wait_for_timeout(300)
            check(await g.locator('input[name=mc]').count() == 0, 'typed-answer mode hides the host choice')
            # broken link
            x = await ctx(390, 844, True); await x.goto(BASE + '#host=Q.zz'); await x.wait_for_timeout(700)
            check('ناقص' in await x.inner_text('.hostpg'), 'a broken host link explains itself')
            await b.close()
    finally:
        srv.terminate()
    check(not errs, f'no page errors {errs[:2]}')
    print('FAILS:', fails or 'none')
asyncio.run(run())
