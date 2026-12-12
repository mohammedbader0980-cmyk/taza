import asyncio, subprocess, sys, time, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# CHROME=/path/to/chrome لو تبي متصفح معيّن، وإلا يستخدم Chromium حق Playwright
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8803/index.html'
fails=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def run():
    srv=subprocess.Popen([sys.executable,'-m','http.server','8803','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(url,init=''):
                c=await b.new_context(viewport={'width':1280,'height':800})
                await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}));localStorage.setItem('taza-tour-feud','1')}catch(e){}"+init)
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1000); return pg
            async def game(pg):
                # launcher -> طازة -> pick 6 categories -> start: the board header and its menu hold the full-screen buttons
                await pg.locator('[data-act="pickgame"]').first.click(); await pg.wait_for_timeout(200)
                await pg.locator('[data-act="go"]').click(); await pg.wait_for_timeout(200)
                for k in ('now','y26','gulf','stars','wc','om'):
                    await pg.locator(f'[data-act="pick"][data-id="{k}"]').click(); await pg.wait_for_timeout(80)
                await pg.locator('[data-act="start"]').click(); await pg.wait_for_timeout(400)
            pg=await page(BASE); await game(pg)
            top=pg.locator('header [data-act="fs"]')
            check(await top.count()==1,'board header shows full-screen button')
            await top.click(); await pg.wait_for_timeout(400)
            check(await pg.evaluate("!!document.fullscreenElement"),'header button enters full screen')
            await pg.locator('header [data-act="fs"]').click(); await pg.wait_for_timeout(400)
            check(await pg.evaluate("!document.fullscreenElement"),'second click leaves full screen')
            await pg.locator('header [data-act="menu"]').click(); await pg.wait_for_timeout(200)
            m=pg.locator('.ov [data-act="fs"]')
            check(await m.count()==1,'menu shows full-screen button')
            await m.click(); await pg.wait_for_timeout(400)
            check(await pg.evaluate("!!document.fullscreenElement"),'menu button enters full screen')
            # where the browser has no full-screen API, the button is hidden instead of doing nothing
            pg2=await page(BASE,"Object.defineProperty(Document.prototype,'fullscreenEnabled',{get:()=>false});Object.defineProperty(Document.prototype,'webkitFullscreenEnabled',{get:()=>false});")
            await game(pg2); await pg2.locator('header [data-act="menu"]').click(); await pg2.wait_for_timeout(200)
            check(await pg2.locator('[data-act="fs"]').count()==0,'no full-screen button where unsupported')
            # native app is already full screen: no button
            pg3=await page(BASE+'?store=1',"window.Capacitor={isNativePlatform:()=>true};")
            await game(pg3); await pg3.locator('header [data-act="menu"]').click(); await pg3.wait_for_timeout(200)
            check(await pg3.locator('[data-act="fs"]').count()==0,'no full-screen button in native app')
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:',errs if errs else 'none'); print('FAILS:',fails if fails else 'none')
    if errs or fails: sys.exit(1)
asyncio.run(run())
