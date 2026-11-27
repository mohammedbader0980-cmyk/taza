import asyncio, subprocess, time, json
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8806/index.html'
fails=[]; CALLS=[]; CFG={'google':True,'apple':True,'phone':True}
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def handler(route):
    req=route.request; u=urlparse(req.url); p=u.path; CALLS.append((req.method,p,req.post_data))
    async def j(o,st=200): await route.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if p=='/auth/v1/settings': return await j({'external':CFG})
    if p=='/auth/v1/otp':
        b=json.loads(req.post_data); return await j({}) if b['phone']=='+96891234567' else await j({'msg':'error'},400)
    if p=='/auth/v1/verify':
        b=json.loads(req.post_data)
        if b['token']=='123456': return await j({'access_token':'tokp','refresh_token':'r','expires_in':3600,'user':{'phone':'96891234567'}})
        return await j({'msg':'Token has expired or is invalid'},403)
    if p=='/auth/v1/user': return await j({'email':'g@gmail.com'})
    if p=='/rest/v1/rpc/is_admin': return await j(False)
    if p=='/rest/v1/profiles' and req.method=='GET': return await j([{'user_id':'u1','display_name':'','banned':False}])
    return await j([])
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8806','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def ctx(w=390,h=844):
                c=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True); await c.add_init_script("try{localStorage.setItem('taza-tour','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler); return c
            c=await ctx(); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(BASE); await pg.wait_for_timeout(1000)
            check(await pg.locator('.gate').count()==1,'gate shows on first open')
            check(all([await pg.locator(f'[data-act={a}]').count()==1 for a in ('gapple','ggoogle','gphone','gskip')]),'apple, google, phone, skip buttons')
            await pg.screenshot(path=os.path.join(ROOT,'tests','out_gate1.png'))
            # phone flow
            await pg.click('[data-act=gphone]'); await pg.wait_for_timeout(300)
            check(await pg.locator('#phf').count()==1,'phone form')
            await pg.fill('#ph','12'); await pg.click('#phf button[type=submit]'); await pg.wait_for_timeout(200)
            check('رقم جوال صحيح' in await pg.inner_text('.gate'),'invalid number message')
            await pg.fill('#ph','0091234567'.replace('00','9',1)); 
            await pg.fill('#ph','٩١٢٣٤٥٦٧'); await pg.click('#phf button[type=submit]'); await pg.wait_for_timeout(500)
            sent=[json.loads(x[2]) for x in CALLS if x[1]=='/auth/v1/otp']
            check(sent and sent[-1]['phone']=='+96891234567','arabic digits normalized to +96891234567')
            check(await pg.locator('#otpf').count()==1,'code form')
            await pg.screenshot(path=os.path.join(ROOT,'tests','out_gate2.png'))
            await pg.fill('#otp','111111'); await pg.click('#otpf button[type=submit]'); await pg.wait_for_timeout(400)
            check('الرمز غلط' in await pg.inner_text('.gate'),'wrong code message')
            await pg.fill('#otp','123456'); await pg.click('#otpf button[type=submit]'); await pg.wait_for_timeout(1000)
            check(await pg.locator('.gate').count()==0 and await pg.locator('.launch').count()==1,'after verify: launcher')
            sess=json.loads(await pg.evaluate("localStorage.getItem('taza-sb-session')")); check(sess['email']=='+96891234567','session saved with phone')
            await pg.reload(); await pg.wait_for_timeout(800); check(await pg.locator('.gate').count()==0,'no gate after login')
            await pg.click('[data-act=acc]'); await pg.wait_for_timeout(300); check('+96891234567' in await pg.inner_text('.aed'),'account shows phone')
            # skip
            c2=await ctx(); p2=await c2.new_page(); await p2.goto(BASE); await p2.wait_for_timeout(800)
            await p2.click('[data-act=gskip]'); await p2.wait_for_timeout(300); check(await p2.locator('.launch').count()==1,'skip goes to launcher')
            await p2.reload(); await p2.wait_for_timeout(800); check(await p2.locator('.gate').count()==0,'skip remembered')
            await p2.click('[data-act=acc]'); await p2.wait_for_timeout(300)
            check(await p2.locator('.aed [data-act=ggoogle]').count()==1 and await p2.locator('#accf').count()==1,'account modal offers google/apple/phone and email')
            # google redirect
            c3=await ctx(); p3=await c3.new_page(); await p3.goto(BASE); await p3.wait_for_timeout(800)
            async with p3.expect_request(lambda r:'/auth/v1/authorize' in r.url) as ri:
                await p3.click('[data-act=ggoogle]')
            q=parse_qs(urlparse((await ri.value).url).query); check(q.get('provider')==['google'] and q['redirect_to'][0].startswith('http://127.0.0.1:8806/index.html'),'google redirects to supabase authorize with return url')
            # return with tokens
            c4=await ctx(); p4=await c4.new_page(); p4.on('pageerror',lambda e:errs.append(str(e)))
            await p4.goto(BASE+'#access_token=tokg&refresh_token=rg&expires_in=3600&token_type=bearer'); await p4.wait_for_timeout(1200)
            check(await p4.locator('.gate').count()==0,'oauth return skips gate'); check('access_token' not in p4.url,'token removed from url')
            s4=json.loads(await p4.evaluate("localStorage.getItem('taza-sb-session')")); check(s4['access_token']=='tokg' and s4['email']=='g@gmail.com','oauth session saved with email')
            # disabled provider
            CFG['apple']=False; c5=await ctx(); p5=await c5.new_page(); await p5.goto(BASE); await p5.wait_for_timeout(800)
            await p5.click('[data-act=gapple]'); await p5.wait_for_timeout(500); check('مب مفعّل' in await p5.inner_text('.gate'),'disabled provider message')
            # store build also gates; admin/remote don't
            c6=await ctx(1440,900); p6=await c6.new_page(); await p6.goto(BASE+'#admin'); await p6.wait_for_timeout(800); check(await p6.locator('.gate').count()==0,'admin has no gate')
    finally: srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
