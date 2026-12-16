# v62: قسم الهدايا، وسائل «الحفرة» و«الفخ»، ورسمات الفئات.
import asyncio, os, subprocess, sys, time, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8864/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8864', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(url=BASE, vp=(1280, 800), redeem=None):
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]})
                await c.add_init_script(SEEN + "window.__opened=[];window.open=(u)=>{window.__opened.push(String(u));return null;};")
                async def sb(r):
                    if 'redeem_code_v3' in r.request.url:
                        body = json.loads(r.request.post_data or '{}')
                        if body.get('p_code') == 'GIFT-OK': return await r.fulfill(status=200, content_type='application/json', body=json.dumps({'games': 2}))
                        return await r.fulfill(status=200, content_type='application/json', body='null')
                    await r.fulfill(status=200, content_type='application/json', body='[]')
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', sb)
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(url); await p.wait_for_timeout(900); return p

            # ---- gifts ----
            p = await page()
            check(await p.locator('.giftband').count() == 1, 'launcher has «اهدوا أحبابكم»')
            await p.click('.giftband [data-act=giftopen]:not([data-tab])'); await p.wait_for_timeout(300)
            check(await p.locator('.gift .gftabs [role=tab]').count() == 3, 'gift sheet has 3 tabs')
            await p.click('.gfb [data-k=g5]'); await p.fill('#gfto', 'أم خالد'); await p.fill('#gfmsg', 'عيدكم مبارك')
            await p.click('[data-act=gfbuy]'); await p.wait_for_timeout(300)
            op = await p.evaluate('window.__opened')
            check(op and 'wa.me' in op[0] and 'هدية' in __import__('urllib.parse').parse.unquote(op[0]), 'gift order opens WhatsApp with «هدية» in the message')
            check(await p.locator('.gflist li').count() == 1, 'order saved in «هداياي»')
            await p.fill('[data-gfcode]', 'abc-123'); await p.wait_for_timeout(100)
            await p.context.grant_permissions(['clipboard-read', 'clipboard-write'])
            await p.evaluate("navigator.share=undefined")
            await p.click('[data-act=gfcopy]'); await p.wait_for_timeout(400)
            clip = await p.evaluate("navigator.clipboard.readText()")
            check('ABC-123' in clip and 'أم خالد' in clip and 'عندي كود هدية' in clip, 'gift message has the code, name and how to use it')
            await p.click('[data-act=gftab][data-tab=take]'); await p.wait_for_timeout(200)
            await p.fill('#gftake [name=code]', 'gift-ok'); await p.click('#gftake button'); await p.wait_for_timeout(600)
            check('🎁' in await p.inner_text('.gift .aimsg'), 'a good gift code is redeemed')
            await p.keyboard.press('Escape'); await p.wait_for_timeout(200)
            check(await p.locator('.gift').count() == 0, 'Escape closes the gift sheet')
            s = await page(BASE + '?store=1')
            check(await s.locator('.giftband').count() == 0, 'store build has no gift section (codes are web only)')

            # ---- category art ----
            await p.click('[data-act=pickgame][data-g=taza]'); await p.wait_for_timeout(300); await p.click('[data-act=go]'); await p.wait_for_timeout(500)
            n_art = await p.locator('.qgrp .cat .cart').count(); n_all = await p.locator('.qgrp .cat').count()
            check(n_all > 100 and n_art >= n_all - 2, f'category cards have pictures ({n_art}/{n_all})')
            missing = await p.evaluate("[...document.querySelectorAll('.qgrp .cat')].filter(e=>!e.querySelector('.cart,.cimg')).map(e=>e.dataset.id).filter(id=>!/^(ai|vc|u_)/.test(id))")
            check(not missing, f'every built-in category has art ({missing[:8]})')

            # ---- real photos from Wikimedia Commons (mocked) ----
            import base64, io
            from PIL import Image
            buf = io.BytesIO(); Image.new('RGB', (480, 320), (200, 120, 40)).save(buf, 'PNG'); png = buf.getvalue()
            ctxw = await b.new_context(viewport={'width': 1280, 'height': 800})
            await ctxw.add_init_script(SEEN)
            await ctxw.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
            async def wiki(r):
                from urllib.parse import urlparse, parse_qs
                q = parse_qs(urlparse(r.request.url).query); ts = q['titles'][0].split('|')
                pages = {}
                for i, t in enumerate(ts):
                    if t == 'Kabsa': pages[str(-i-1)] = {'title': t, 'thumbnail': {'source': 'https://upload.wikimedia.org/wikipedia/en/x/xx/Poster.jpg'}, 'pageimage': 'Poster.jpg'}
                    else: pages[str(i+1)] = {'title': t, 'thumbnail': {'source': f'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/T{i}.jpg/480px-T{i}.jpg'}, 'pageimage': f'T{i}.jpg'}
                await r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'query': {'pages': pages}}))
            await ctxw.route('https://en.wikipedia.org/w/api.php**', wiki)
            await ctxw.route('https://upload.wikimedia.org/**', lambda r: r.fulfill(status=200, content_type='image/png', body=png))
            wp = await ctxw.new_page(); wp.on('pageerror', lambda e: errs.append(str(e)))
            await wp.goto(BASE); await wp.wait_for_timeout(800)
            await wp.click('[data-act=pickgame][data-g=taza]'); await wp.wait_for_timeout(300); await wp.click('[data-act=go]'); await wp.wait_for_timeout(2000)
            n = await wp.locator('.cart.hasimg .cwi').count()
            check(n > 50, f'category cards show real photos from Commons ({n})')
            check(await wp.locator('[data-id=ksaf] .cwi').count() == 0, 'a non-free (en.wikipedia) image is refused and the drawing stays')
            await wp.reload(); await wp.wait_for_timeout(1000)
            if await wp.locator('.qgrp .cat').count() == 0:
                await wp.click('[data-act=pickgame][data-g=taza]'); await wp.wait_for_timeout(300); await wp.click('[data-act=go]'); await wp.wait_for_timeout(400)
            check(await wp.locator('.cart.hasimg .cwi').count() > 50, 'photos come from the cache on the next visit')
            await wp.evaluate("(()=>{const w=localStorage.getItem('qatch-wimg2');localStorage.clear();localStorage.setItem('qatch-wimg2',w);})()"); await wp.reload(); await wp.wait_for_timeout(900)
            check(await wp.locator('[data-act=credopen]').count() == 0, 'the footer has no «مصادر الصور» button any more')
            await wp.evaluate("localStorage.setItem('qatch-auth-seen','1')")
            await wp.goto(wp.url.split('#')[0].split('?')[0] + '#credits'); await wp.wait_for_timeout(1200)
            check('#credits' not in wp.url, 'the #credits link is removed from the address after opening')
            check(await wp.locator('.cred .credl li').count() > 50 and 'commons.wikimedia.org/wiki/File:' in (await wp.locator('.cred .credl a').first.get_attribute('href')), '«مصادر الصور» credits every photo with its Commons page')
            await ctxw.close()

            # ---- lifelines: الحفرة ----
            g = await page()
            await g.click('[data-act=pickgame][data-g=taza]'); await g.wait_for_timeout(300)
            await g.click('[data-act=lifeopen] >> nth=0'); await g.wait_for_timeout(200)
            check(await g.locator('[data-act=lpick][data-k=pit]').count() >= 1 and await g.locator('[data-act=lpick][data-k=trap]').count() >= 1, 'setup offers «الحفرة» and «الفخ»')
            await g.evaluate("(()=>{const S=__qa().S;S.teams[0].life=['pit','trap','hint'];S.teams[1].life=['pit','trap','hint'];})()")
            await g.click('[data-act=go]'); await g.wait_for_timeout(400)
            for cid in ['om', 'cars', 'tech', 'sci', 'geo', 'food']:
                await g.click(f'[data-act=pick][data-id={cid}]'); await g.wait_for_timeout(30)
            await g.click('[data-act=start]'); await g.wait_for_timeout(300); await g.keyboard.press('Escape'); await g.wait_for_timeout(1500)
            await g.evaluate("(()=>{const S=__qa().S;S.teams[0].score=1000;S.teams[1].score=1000;})()")
            await g.click('[data-act=open][data-id=cars][data-i="0"]'); await g.wait_for_timeout(900)
            turn = await g.evaluate('__qa().S.turn')
            await g.click('.life [data-k=pit]'); await g.wait_for_timeout(200)
            await g.click('[data-act=reveal]'); await g.wait_for_timeout(300)
            await g.click(f'[data-act=award][data-t="{turn}"]'); await g.wait_for_timeout(1800)
            sc = await g.evaluate('__qa().S.teams.map(t=>t.score)')
            check(sc[turn] == 1200 and sc[1 - turn] == 800, f'«الحفرة»: right answer gives +200 and takes 200 from the other team ({sc})')
            # ---- الفخ ----
            await g.wait_for_timeout(600)
            await g.click('[data-act=open][data-id=tech][data-i="0"]'); await g.wait_for_timeout(900)
            turn = await g.evaluate('__qa().S.turn')
            await g.click('.life [data-k=trap]'); await g.wait_for_timeout(300)
            check(await g.evaluate("__qa().S.cur.phase") == 'steal', '«الفخ» hands the question to the other team')
            await g.click('[data-act=reveal]'); await g.wait_for_timeout(300)
            before = await g.evaluate('__qa().S.teams.map(t=>t.score)')
            await g.click('[data-act=award][data-t="-1"]'); await g.wait_for_timeout(1800)
            sc = await g.evaluate('__qa().S.teams.map(t=>t.score)')
            check(sc[1 - turn] == before[1 - turn] - 200 and sc[turn] == before[turn], f'«الفخ»: nobody right → the trapped team loses 200 ({before} → {sc})')
            await b.close()
    finally: srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:3]))
    print('FAILS: ' + (' | '.join(fails) if fails else 'none'))
asyncio.run(run())
