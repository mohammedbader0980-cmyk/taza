"""حزمة رمضان: القسم يطلع في اختيار الفئات بفئاته الثمان، ولعبة كاملة من فئات رمضان تبدأ وتفتح أسئلتها بدون أخطاء."""
import asyncio, subprocess, sys, time, os, re
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# كل أسئلة «أجواء رمضان»: اللوحة تسحب منها عشوائياً، فنقارن مع الكل
_src=open(os.path.join(ROOT,'src','data_cats_y8_ramadan.js'),encoding='utf-8').read()
RMD1_Q=re.findall(r"\[[246]00,'([^']+)'",_src[_src.index("{id:'rmd1'"):_src.index("{id:'rmd2'")])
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
                await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}));localStorage.setItem('taza-tour-feud','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort())
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(BASE); await pg.wait_for_timeout(1000)
                await pg.locator('[data-act="pickgame"]').first.click(); await pg.wait_for_timeout(200)
                await pg.locator('[data-act="go"]').click(); await pg.wait_for_timeout(300)
                check(await pg.locator('[data-act="jump"][data-id="rmd"]').count()==1,f'@{w}: Ramadan section in the picker')
                found=[k for k in RMD if await pg.locator(f'[data-act="pick"][data-id="{k}"]').count()==1]
                check(found==RMD,f'@{w}: all 8 Ramadan categories listed'+('' if found==RMD else f' (missing {sorted(set(RMD)-set(found))})'))
                check(await pg.locator('[data-act="pick"][data-id="rmd1"] .cart').count()>=1 and '🌙' in await pg.locator('[data-act="pick"][data-id="rmd1"] .cart').text_content(),f'@{w}: v62 Ramadan card shows its crescent picture')
                over=await pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
                check(not over,f'@{w}: no horizontal overflow in picker')
                for k in ('rmd1','rmd2','rmd3','rmd4','rmd5','rmdt'):
                    await pg.locator(f'[data-act="pick"][data-id="{k}"]').click(); await pg.wait_for_timeout(60)
                await pg.locator('[data-act="start"]').click(); await pg.wait_for_timeout(400)
                tiles=pg.locator('[data-act="open"][data-id^="rmd"]')
                check(await tiles.count()==36,f'@{w}: board has 36 Ramadan tiles')
                await pg.locator('[data-act="open"][data-id="rmd1"]').first.click(); await pg.wait_for_timeout(400)
                t=await pg.inner_text('#app')
                check(len(RMD1_Q)==18 and any(q in t for q in RMD1_Q),f'@{w}: a Ramadan question opens')
                await c.close()
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:',errs if errs else 'none'); print('FAILS:',fails if fails else 'none')
    if errs or fails: sys.exit(1)
asyncio.run(run())
