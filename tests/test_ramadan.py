"""حزمة رمضان: القسم يطلع في اختيار الفئات بفئاته الثمان، ولعبة كاملة من فئات رمضان تبدأ وتفتح أسئلتها بدون أخطاء."""
import asyncio, subprocess, sys, time, os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8805/index.html'
RMD=['rmd1','rmd2','rmd3','rmd4','rmd5','rmda','rmdt','rmdf']
fails=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def run():
    srv=subprocess.Popen([sys.executable,'-m','http.server','8805','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            for w,h in ((360,740),(1280,800)):
                c=await b.new_context(viewport={'width':w,'height':h})
                await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort())
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(BASE); await pg.wait_for_timeout(1000)
                await pg.locator('[data-act="pickgame"]').first.click(); await pg.wait_for_timeout(200)
                await pg.locator('[data-act="go"]').click(); await pg.wait_for_timeout(300)
                check(await pg.locator('[data-act="jump"][data-id="rmd"]').count()==1,f'@{w}: Ramadan section in the picker')
                found=[k for k in RMD if await pg.locator(f'[data-act="pick"][data-id="{k}"]').count()==1]
                check(found==RMD,f'@{w}: all 8 Ramadan categories listed'+('' if found==RMD else f' (missing {sorted(set(RMD)-set(found))})'))
                check(await pg.locator('[data-act="pick"][data-id="rmd1"] svg').count()>=1,f'@{w}: crescent icon renders')
                over=await pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
                check(not over,f'@{w}: no horizontal overflow in picker')
                for k in ('rmd1','rmd2','rmd3','rmd4','rmd5','rmdt'):
                    await pg.locator(f'[data-act="pick"][data-id="{k}"]').click(); await pg.wait_for_timeout(60)
                await pg.locator('[data-act="start"]').click(); await pg.wait_for_timeout(400)
                tiles=pg.locator('[data-act="open"][data-id^="rmd"]')
                check(await tiles.count()==36,f'@{w}: board has 36 Ramadan tiles')
                await pg.locator('[data-act="open"][data-id="rmd1"]').first.click(); await pg.wait_for_timeout(400)
                t=await pg.inner_text('#app')
                check('المسحراتي' in t or 'المدفع' in t or 'التمر' in t or 'شعبان' in t or 'شوال' in t or 'الهلال' in t or 'الحارة' in t or 'الإفطار' in t or 'الصايم' in t or 'رؤية' in t,f'@{w}: a Ramadan question opens')
                await c.close()
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:',errs if errs else 'none'); print('FAILS:',fails if fails else 'none')
    if errs or fails: sys.exit(1)
asyncio.run(run())
