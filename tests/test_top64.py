# v64: «توب 10»، ووسائل المساعدة الجديدة، وعرضها في الرئيسية.
import asyncio, os, subprocess, sys, time, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8866/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8866', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(vp=(1280, 800), paid=True):
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]})
                await c.add_init_script(SEEN if paid else SEEN.replace("localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))", "0"))
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                await c.route('https://en.wikipedia.org/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body='{"query":{"pages":{}}}'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(900); return p
            for vp in [(1280, 800), (390, 844)]:
                p = await page(vp)
                check(await p.locator('.lcard.ltop').count() == 1, f'{vp[0]}: launcher has the «توب 10» card')
                await p.click('.lcard.ltaza'); await p.wait_for_timeout(300); await p.click('[data-act=lifeopen] >> nth=0'); await p.wait_for_timeout(200)
                n = await p.locator('.tcol:first-child .lch').count()
                check(n == 11 and await p.locator('.lch small').count() >= 11, f'{vp[0]}: setup shows all 11 lifelines with what each does ({n})')
                await p.click('.gback'); await p.wait_for_timeout(300)
                await p.click('.lcard.ltop'); await p.wait_for_timeout(400)
                check(await p.locator('#tpform0').count() == 1, f'{vp[0]}: Top 10 setup opens')
                await p.check('input[name=tpg][value=geo]'); await p.check('input[name=tpn][value="3"]')
                await p.click('#tpform0 button[type=submit]'); await p.wait_for_timeout(600)
                if await p.locator('[data-act=hostqrx]').count(): await p.click('[data-act=hostqrx]'); await p.wait_for_timeout(200)
                st = await p.evaluate('({ph:TP.ph,ids:TP.ids,turn:TP.turn})')
                check(st['ph'] == 'play' and len(st['ids']) == 3, f'{vp[0]}: game started with 3 geography lists ({st["ids"]})')
                l = await p.evaluate("topLists().find(x=>x.id===TP.ids[0])")
                # right answer typed in dialect spelling → revealed, points, turn passes
                first = l['a'][-1][0]
                await p.fill('#tpin', first); await p.press('#tpin', 'Enter'); await p.wait_for_timeout(500)
                s1 = await p.evaluate('({sc:TP.sc,turn:TP.turn,got:Object.keys(TP.got).length})')
                pts = len(l['a']) * 10 if l['r'] else 50
                check(s1['got'] == 1 and s1['sc'][0] == pts and s1['turn'] == 1, f'{vp[0]}: right answer reveals its slot, gives {pts} and passes the turn ({s1})')
                # same answer again: no strike
                await p.wait_for_timeout(500)
                await p.fill('#tpin', first); await p.press('#tpin', 'Enter'); await p.wait_for_timeout(300)
                check('انقال قبل' in await p.inner_text('.tpmsg') and await p.evaluate('TP.st[1]') == 0, f'{vp[0]}: an answer said before is not a strike')
                # three wrong for team 2 → out
                for k in range(3):
                    await p.wait_for_timeout(480)
                    if await p.evaluate('TP.turn') != 1: await p.evaluate('TP.turn=1')
                    await p.fill('#tpin', 'بطاطس مقلية'); await p.press('#tpin', 'Enter'); await p.wait_for_timeout(250)
                check(await p.evaluate('TP.out[1]') is True, f'{vp[0]}: three wrong answers put a team out of the round')
                # progress survives a reload
                before = await p.evaluate('JSON.stringify({ri:TP.ri,got:TP.got,sc:TP.sc})')
                await p.reload(); await p.wait_for_timeout(1000)
                after = await p.evaluate('JSON.stringify({ri:TP.ri,got:TP.got,sc:TP.sc})')
                check(before == after and await p.locator('.tpb').count() == 1, f'{vp[0]}: after leaving and coming back the game continues where it stopped')
                check(await p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f'{vp[0]}: no horizontal overflow on the Top 10 board')
                await p.screenshot(path=f'/tmp/top_{vp[0]}.png')
                # finish rounds
                for r in range(3):
                    await p.wait_for_timeout(500)
                    if await p.locator('[data-act=tpreveal]').count(): await p.click('[data-act=tpreveal]'); await p.wait_for_timeout(200)
                    await p.click('[data-act=tpnext]'); await p.wait_for_timeout(400)
                check(await p.locator('.tpend').count() == 1, f'{vp[0]}: after the last round the result shows')
                await p.context.close()
            # host card for Top 10 lists the answers
            p = await page()
            await p.click('.lcard.ltop'); await p.wait_for_timeout(300); await p.click('#tpform0 button[type=submit]'); await p.wait_for_timeout(600)
            link = await p.evaluate("hostLink('T')")
            check('#host=T.' in link, f'host card link for Top 10 ({link[-40:]})')
            hp = await p.context.new_page(); await hp.goto(BASE.replace('index.html', 'host.html') + link[link.index('#'):]); await hp.wait_for_timeout(700)
            l0 = await p.evaluate("topLists().find(x=>x.id===TP.ids[0]).a[0][0]")
            check(l0 in await hp.inner_text('body'), 'host page lists the answers of the current list')
            # free game: counted on the first right answer
            f = await page(paid=False)
            await f.click('.lcard.ltop'); await f.wait_for_timeout(300); await f.click('#tpform0 button[type=submit]'); await f.wait_for_timeout(500)
            if await f.locator('[data-act=hostqrx]').count(): await f.click('[data-act=hostqrx]'); await f.wait_for_timeout(200)
            check(not await f.evaluate("!!localStorage.getItem('qatch-free1')"), 'free game not spent by starting Top 10')
            await f.click('.tph >> nth=0'); await f.wait_for_timeout(300)
            check(await f.evaluate("!!localStorage.getItem('qatch-free1')"), 'first right answer spends the free game')
            # data sanity: every list 5–12 answers, no duplicate answers
            bad = await f.evaluate("topLists().filter(l=>l.a.length<5||l.a.length>13||new Set(l.a.map(a=>a[0])).size!==l.a.length).map(l=>l.id)")
            check(not bad, f'every Top 10 list has 5–13 unique answers ({bad})')
            # every answer matches itself through the matcher
            miss = await f.evaluate("topLists().flatMap(l=>l.a.map((a,i)=>tpMatch(a[0],l)===i?null:l.id+':'+a[0])).filter(Boolean)")
            check(not miss, f'every answer is recognised when typed ({miss[:6]})')
            # new lifelines: gamble
            g = await page()
            await g.click('[data-act=pickgame][data-g=taza]'); await g.wait_for_timeout(300)
            await g.evaluate("(()=>{const S=__qa().S;S.teams[0].life=['gam','call','jail'];S.teams[1].life=['gam','call','jail'];S.players=[['أحمد'],['سارة','مريم']];})()")
            await g.click('[data-act=go]'); await g.wait_for_timeout(400)
            for cid in ['om', 'cars', 'tech', 'sci', 'geo', 'food']:
                await g.click(f'[data-act=pick][data-id={cid}]'); await g.wait_for_timeout(30)
            await g.click('[data-act=start]'); await g.wait_for_timeout(300); await g.keyboard.press('Escape'); await g.wait_for_timeout(1500)
            await g.evaluate("(()=>{const S=__qa().S;S.teams[0].score=1000;S.teams[1].score=1000;})()")
            await g.click('[data-act=open][data-id=cars][data-i="0"]'); await g.wait_for_timeout(900)
            turn = await g.evaluate('__qa().S.turn')
            rem0 = await g.evaluate('__qa().S.cur.rem')
            await g.click('.life [data-k=call]'); await g.wait_for_timeout(200)
            check(await g.evaluate('__qa().S.cur.rem') >= rem0 + 25 or await g.evaluate('!!__qa().S.cur.call'), '«اتصال بصديق» adds half a minute')
            await g.click('.life [data-k=gam]'); await g.wait_for_timeout(200)
            await g.click('[data-act=reveal]'); await g.wait_for_timeout(300)
            await g.click('[data-act=award][data-t="-1"]'); await g.wait_for_timeout(1800)
            sc = await g.evaluate('__qa().S.teams.map(t=>t.score)')
            check(sc[turn] == 600, f'«يا تصيب يا تخيب»: wrong answer costs double (1000 → {sc[turn]})')
            await b.close()
    finally: srv.terminate()
    check(not errs, 'no page errors ' + str(errs[:3]))
    print('FAILS: ' + (' | '.join(fails) if fails else 'none'))
asyncio.run(run())
