# break-ui: worst realistic data on every game screen at 320 / 390 / 768 / 1280.
# Team names at the 22-char limit (Arabic, emoji clusters, Latin), 40 players per team, huge and negative scores.
# Fails when something sticks out of the screen, or text spills out of / is cut inside its box without an ellipsis.
import asyncio, subprocess, time, os, sys, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8882/index.html'
SHOT = os.environ.get('SHOTS', '')
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
T0 = 'عيال عمّي ناصر الحارثي'          # 22 chars, real family-team name
T1 = '👨‍👩‍👧‍👦🔥 بنات الخالة الحلوين'   # emoji clusters first
T2 = 'The Al-Balushi Family!'          # Latin inside RTL
PL = '، '.join(['عبدالرحمن بن سليمان ' + str(i) for i in range(40)])
PL1 = '، '.join(['ع'] + ['Jo', 'محمد عبدالعزيز الرواحي'] * 19)
DET = r"""(()=>{const W=innerWidth,out=[];const tag=e=>e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 const scroller=e=>{let p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/(auto|scroll)/.test(s.overflowX)||(/(hidden|clip)/.test(s.overflowX)))return true;p=p.parentElement;}return false;};
 for(const e of document.querySelectorAll('#app *')){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.opacity==='0')continue;
  if((r.right>W+2||r.left<-2)&&!scroller(e))out.push('OFFSCREEN '+tag(e)+' '+Math.round(r.left)+'..'+Math.round(r.right));
  const leaf=![...e.children].some(k=>k.getBoundingClientRect().width>0)&&e.textContent.trim();
  if(leaf&&e.scrollWidth>e.clientWidth+2&&cs.display!=='inline'&&cs.textOverflow!=='ellipsis'&&!/(auto|scroll)/.test(cs.overflowX)&&e.tagName!=='INPUT')
    out.push((/(hidden|clip)/.test(cs.overflowX)?'CUT ':'SPILL ')+tag(e)+' «'+e.textContent.trim().slice(0,24)+'» '+e.scrollWidth+'>'+e.clientWidth);}
 return [...new Set(out)].slice(0,12);})()"""
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8882', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def page(w, h):
                c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 800); await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(BASE); await p.wait_for_timeout(1000); return p
            async def look(p, name, w):
                await p.wait_for_timeout(250)
                r = await p.evaluate(DET)
                check(not r, f'{w}px {name}: nothing sticks out or gets cut {r}')
                if SHOT: await p.screenshot(path=f'{SHOT}/{w}_{name}.png', full_page=False)
            async def esc(p):
                for _ in range(2):
                    await p.keyboard.press('Escape'); await p.wait_for_timeout(150)
                for s in ['[data-act=hostqrx]', '[data-act=tourx]', '[data-act=skiptour]']:
                    if await p.locator(s).count():
                        try: await p.click(s, timeout=800)
                        except Exception: pass
            async def names(p, a, bb, n0, n1, pl=True):
                await p.fill(f'#{a}', T0 if pl else T2); await p.fill(f'#{bb}', T1)
                if pl and await p.locator('main .pin').count() >= 2:
                    await p.locator('main .pin').nth(0).fill(PL); await p.locator('main .pin').nth(1).fill(PL1)
            async def game(p, g):
                await p.evaluate(f"(()=>{{const b=[...document.querySelectorAll('[data-act=pickgame][data-g={g}]')].find(x=>x.offsetParent);b.click();}})()")
                await p.wait_for_timeout(400)
            async def startbtn(p):
                await p.evaluate("(()=>{const bs=[...document.querySelectorAll('main .btn.go')].filter(b=>b.offsetParent);bs[bs.length-1].click();})()")
                await p.wait_for_timeout(500)
            for w, h in [(320, 640), (390, 844), (768, 1024), (1280, 800)]:
                # ---------- طازة ----------
                p = await page(w, h)
                await look(p, 'launcher', w)
                await game(p, 'taza')
                await names(p, 'n0', 'n1', T0, T1)
                await look(p, 'taza-setup', w)
                await p.click('[data-act=go]'); await p.wait_for_timeout(400)
                await look(p, 'pick', w)
                for _ in range(3):
                    if await p.locator('.pdock [data-act=rnd]').count(): await p.click('.pdock [data-act=rnd]'); await p.wait_for_timeout(120)
                await p.click('[data-act=start]'); await p.wait_for_timeout(300); await esc(p); await p.wait_for_timeout(1500); await esc(p)
                await p.evaluate("(()=>{const S=__qa().S;S.teams[0].score=128400;S.teams[1].score=-12600;render();})()")
                await look(p, 'taza-board', w)
                await p.locator('[data-act=open]').first.click(); await p.wait_for_timeout(600); await esc(p)
                await look(p, 'taza-question', w)
                await p.evaluate("(()=>{const S=__qa().S;S.screen='end';render();})()"); await p.wait_for_timeout(500)
                await look(p, 'taza-end', w)
                await p.close()
                # ---------- وش قالوا الناس ----------
                p = await page(w, h)
                await game(p, 'feud')
                await names(p, 'n0', 'n1', T0, T1)
                await startbtn(p); await p.wait_for_timeout(3500); await esc(p)
                await p.evaluate("(()=>{const S=__qa().S;S.teams[0].score=99999;S.teams[1].score=-1500;render();})()")
                await look(p, 'feud-round', w)
                await p.close()
                # ---------- حروف ----------
                p = await page(w, h)
                await game(p, 'hrf')
                await names(p, 'hn0', 'hn1', T0, T1, False)
                await startbtn(p); await esc(p); await p.wait_for_timeout(600); await esc(p)
                await look(p, 'hrf-board', w)
                await p.close()
                # ---------- توب 10 ----------
                p = await page(w, h)
                await game(p, 'top')
                await names(p, 'tn0', 'tn1', T2, T1, False)
                await startbtn(p); await esc(p); await p.wait_for_timeout(600)
                await look(p, 'top-board', w)
                await p.close()
                # ---------- الجوال (الريموت) والمتجر ----------
                if w <= 390:
                    p = await page(w, h)
                    await p.goto(BASE + '#remote'); await p.wait_for_timeout(900)
                    await look(p, 'remote', w)
                    await p.close()
                p = await page(w, h)
                await p.evaluate("(()=>{try{localStorage.removeItem('qatch-pass');}catch(e){}})()")
                await p.reload(); await p.wait_for_timeout(900)
                if await p.locator('[data-act=plans]').count(): await p.locator('[data-act=plans]').first.click(); await p.wait_for_timeout(500)
                await look(p, 'shop', w)
                await p.close()
            check(not errs, f'no page errors {errs[:3]}')
            await b.close()
    finally:
        srv.terminate()
    print('FAILS:', fails or 'none')
asyncio.run(run())
