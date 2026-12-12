import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8808/index.html'
fails=[]; POSTS=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def handler(route):
    req=route.request
    if req.method=='POST' and 'game_sessions' in req.url: POSTS.append(json.loads(req.post_data))
    await route.fulfill(status=200,content_type='application/json',body='[]')
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8808','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(w=1440,h=900,mob=False):
                c=await b.new_context(viewport={'width':w,'height':h},is_mobile=mob,has_touch=mob); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(BASE); await pg.wait_for_timeout(900); return pg
            a=await page()
            check(await a.locator('.qchip2.t-daily').count()==1,'daily tab on launcher')
            await a.click('.qchip2.t-daily'); await a.wait_for_timeout(300)
            check(await a.locator('.dintro').count()==1,'daily intro')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_d_intro.png'))
            await a.click('[data-act=dstart]'); await a.wait_for_timeout(300)
            q1=await a.inner_text('.dqt'); opts1=await a.locator('.dopt').all_inner_texts()
            check(len(opts1)==4 and len(set(opts1))==4,'4 distinct options')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_d_q.png'))
            bb=await page(390,844,True); await bb.click('.qchip2.t-daily'); await bb.wait_for_timeout(300); await bb.click('[data-act=dstart]'); await bb.wait_for_timeout(300)
            check(await bb.inner_text('.dqt')==q1 and await bb.locator('.dopt').all_inner_texts()==opts1,'same question and options for everyone')
            for i in range(7):
                await a.click('.dopt >> nth=0'); await a.wait_for_timeout(150)
                if i==0: await a.screenshot(path=os.path.join(ROOT,'tests','out_d_a.png')); check(await a.locator('.dres').count()==1,'feedback after answer')
                await a.click('[data-act=dnext]'); await a.wait_for_timeout(150)
            check(await a.locator('.ddone').count()==1,'done screen after 7')
            g=await a.inner_text('.dgrid'); check(len(g.strip())==7,f'emoji grid {g}')
            check(any(p.get('game')=='daily' for p in POSTS),'daily result saved')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_d_done.png'))
            await a.reload(); await a.wait_for_timeout(800); await a.click('.qchip2.t-daily'); await a.wait_for_timeout(300)
            check(await a.locator('.ddone').count()==1,'cannot replay today')
            st=json.loads(await a.evaluate("localStorage.getItem('qatch-daily-stats')")); check(st['streak']==1 and st['played']==1,'streak 1')
            # timeout counts as wrong
            bb2=await page(); await bb2.click('.qchip2.t-daily'); await bb2.wait_for_timeout(200); await bb2.click('[data-act=dstart]')
            await bb2.evaluate("1"); await bb2.wait_for_timeout(21500)
            check('خلص الوقت' in await bb2.inner_text('.dres'),'timeout marks wrong')
            # my games
            await a.click('[data-act=tolaunch]'); await a.wait_for_timeout(300)
            await a.click('.qchip2.t-mine'); await a.wait_for_timeout(300)
            t=await a.inner_text('.myg'); check('ألعابي' in t and 'خلّصتوه اليوم' in t,'my games page shows daily status')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_myg.png'))
            await a.click('[data-act=tolaunch]'); await a.wait_for_timeout(300); check(await a.locator('.qhero').count()==1,'back to launcher')
    finally: srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
