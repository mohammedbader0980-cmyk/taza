import asyncio, subprocess, time, json
from urllib.parse import urlparse
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# CHROME=/path/to/chrome لو تبي متصفح معيّن، وإلا يستخدم Chromium حق Playwright
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8802/index.html'
fails=[]; CALLS=[]; ADMIN={'v':False}
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def handler(route):
    req=route.request; p=urlparse(req.url).path; CALLS.append((req.method,p))
    async def j(o,st=200): await route.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if p=='/auth/v1/token': return await j({'access_token':'tok','refresh_token':'r','expires_in':3600,'user':{'email':'p@x.com'}})
    if p=='/auth/v1/logout': return await route.fulfill(status=204,body='')
    if p=='/rest/v1/rpc/is_admin': return await j(ADMIN['v'])
    if p=='/rest/v1/rpc/admin_role': return await j(None)
    if p=='/rest/v1/rpc/delete_my_account': return await j({'ok':False,'why':'admin'} if ADMIN['v'] else {'ok':True})
    if p=='/rest/v1/profiles':
        if req.method=='GET': return await j([{'user_id':'u9','display_name':'سالم','banned':False}])
        return await route.fulfill(status=204,body='')
    if p=='/rest/v1/game_sessions': return await j([])
    if p=='/rest/v1/docs': return await j([])
    return await j([])
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8802','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(url,w=1440,h=900):
                c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}));localStorage.setItem('taza-tour-feud','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1200); return pg
            web=await page(BASE)
            check(await web.locator('#dcf').count()==0,'v60 web: discount box lives in the shop, not on the launcher')
            check(await web.locator('a[href="#admin"]').count()==0 and 'الإدارة' not in await web.inner_text('footer'),'web: no public admin link in the footer')
            check(await web.locator('.qfbtn').count()==2,'web: footer shows WhatsApp and email support buttons')
            t=await web.inner_text('body')
            check('صراع' not in t,'no old feud name on launcher'); check('وش قالوا الناس' in t,'new feud name shown')
            check(await web.locator('a[href="privacy.html"]').count()>=1,'privacy link on launcher')
            st=await page(BASE+'?store=1')
            check(await st.locator('#dcf').count()==0,'store: no discount form')
            check(await st.locator('a[href="#admin"]').count()==0,'store: no admin link')
            check(await st.locator('#evf').count()==0,'v60 store: no event-code form (codes are web only)')
            check(await st.locator('a[href="privacy.html"]').count()>=1,'store: privacy link')
            check(not any(p=='/rest/v1/rpc/redeem_code' for _,p in CALLS),'store: unlock codes never sent')
            sa=await page(BASE+'?store=1#admin')
            check(await sa.locator('#admlogin').count()==0 and await sa.locator('.adm').count()==0,'store: #admin does not open control center')
            # account deletion (phone size)
            ph=await page(BASE+'?store=1',390,844)
            await ph.click('[data-act=acc]'); await ph.wait_for_timeout(300)
            await ph.fill('#accf [name=email]','p@x.com'); await ph.fill('#accf [name=pw]','secret123'); await ph.click('#accf button[type=submit]'); await ph.wait_for_timeout(1200)
            check(await ph.locator('[data-act=accdel]').count()==1,'delete account button visible')
            await ph.click('[data-act=accdel]'); await ph.wait_for_timeout(300)
            check(await ph.locator('.adelbox').count()==1,'delete confirm shown')
            await ph.screenshot(path=os.path.join(ROOT,'tests','out_del_confirm.png'))
            await ph.click('[data-act=accdelno]'); await ph.wait_for_timeout(200)
            check(await ph.locator('.adelbox').count()==0,'cancel hides confirm')
            await ph.click('[data-act=accdel]'); await ph.click('[data-act=accdelyes]'); await ph.wait_for_timeout(800)
            check(any(p=='/rest/v1/rpc/delete_my_account' for _,p in CALLS),'delete rpc called')
            check('انحذف حسابك' in await ph.inner_text('body'),'deleted message')
            check(await ph.evaluate("localStorage.getItem('taza-sb-session')") is None,'session cleared')
            check(await ph.locator('#accf').count()==1,'back to login form')
            await ph.screenshot(path=os.path.join(ROOT,'tests','out_del_done.png'))
            # admin refusal
            ADMIN['v']=True; ad=await page(BASE,390,844)
            await ad.click('[data-act=acc]'); await ad.fill('#accf [name=email]','a@x.com'); await ad.fill('#accf [name=pw]','secret123'); await ad.click('#accf button[type=submit]'); await ad.wait_for_timeout(1200)
            await ad.click('[data-act=accdel]'); await ad.click('[data-act=accdelyes]'); await ad.wait_for_timeout(800)
            check('حسابات المديرين' in await ad.inner_text('body'),'admin deletion refused with message')
            # feud game title
            fd=await page(BASE+'?store=1'); await fd.click('[data-act=pickgame][data-g=feud]'); await fd.wait_for_timeout(400)
            check('صراع' not in await fd.inner_text('body'),'feud home has no old name')
    finally:
        srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
