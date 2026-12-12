# أكواد الفئات: رسالة «محاولات كثيرة»، وأسئلة الفئة المدفوعة تجي من السيرفر بعد الكود وتنحفظ للعب بدون نت
import asyncio, subprocess, time, json
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8804/index.html'
fails=[]; CALLS=[]; FLAG={'paidfail':False}
DOCS={'cms/c_u_paid1':{'cat':{'isNew':True,'lock':True,'n':'فئة مدفوعة','g':'know'}}}
PAID={'u_paid1':{'add':[{'e':{'p':p,'q':f'سؤال مدفوع {p} رقم {i}','a':f'جواب {p}{i}'}} for p in (200,400,600) for i in (1,2)]}}
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
async def handler(route):
    req=route.request; u=urlparse(req.url); q=parse_qs(u.query); p=u.path
    body=json.loads(req.post_data) if req.post_data else {}
    CALLS.append((p,body))
    async def j(o,st=200): await route.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if p=='/rest/v1/rpc/is_admin': return await j(False)
    if p=='/rest/v1/rpc/redeem_code_v3':
        c=body.get('p_code')
        if c=='LIMIT1': return await j({'code':'P0001','message':'rate_limited'},400)
        return await j({'cats':['u_paid1'],'pass_hours':0,'games':0,'until':None,'credits':None,'saved':False} if c=='GOOD1' else None)
    if p=='/rest/v1/rpc/paid_fetch':
        if FLAG['paidfail']: return await j({'message':'boom'},500)
        return await j(PAID if 'GOOD1' in body.get('p_codes',[]) else {})
    if p=='/rest/v1/rpc/check_discount':
        return await j({'ok':False,'why':'limit'} if body.get('p_code')=='LIMIT' else {'ok':False,'why':'none'})
    if p=='/rest/v1/docs':
        rows=[{'path':k,'data':v} for k,v in DOCS.items()]
        if 'coll' in q: rows=[r for r in rows if r['path'].split('/')[0]==q['coll'][0][3:]]
        return await j(rows)
    return await j([])
async def in_pick(pg):
    await pg.click('[data-act=pickgame][data-g=taza]'); await pg.wait_for_timeout(300); await pg.click('[data-act=go]'); await pg.wait_for_timeout(400)
    return await pg.locator('[data-act=pick][data-id=u_paid1]').count()
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8804','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def ctx():
                c=await b.new_context(viewport={'width':390,'height':844}); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}));localStorage.setItem('taza-tour-feud','1')}catch(e){}")
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler); return c
            async def page(c,url=BASE):
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1300); return pg
            c=await ctx(); w=await page(c)
            check(not any(p=='/rest/v1/rpc/paid_fetch' for p,_ in CALLS),'no paid fetch without a code')
            check(await in_pick(await page(await ctx()))==0,'locked category hidden before the code')
            check('سؤال مدفوع' not in open(os.path.join(ROOT,'index.html'),encoding='utf-8').read(),'paid questions are not inside index.html')
            # too many tries
            await w.fill('#evcode','LIMIT1'); await w.press('#evcode','Enter'); await w.wait_for_timeout(500)
            check('محاولات كثيرة' in await w.inner_text('#evmsg'),'rate limited code shows «محاولات كثيرة»')
            # good code
            await w.fill('#evcode','GOOD1'); await w.press('#evcode','Enter'); await w.wait_for_timeout(800)
            check('انفتحت' in await w.inner_text('#evmsg'),'right code opens the category')
            pc=[b for p,b in CALLS if p=='/rest/v1/rpc/paid_fetch']
            check(bool(pc) and pc[-1].get('p_codes')==['GOOD1'],f'paid questions fetched with the code {pc[-1:] }')
            check(await w.evaluate("JSON.parse(localStorage.getItem('taza-codes')||'[]')")==['GOOD1'],'code remembered')
            # reload with server down: cached questions still there (offline play)
            FLAG['paidfail']=True; w2=await page(c)
            check(await in_pick(w2)==1,'paid category with its server questions shows in pick, even with the server down (cached)')
            FLAG['paidfail']=False
            # discount rate limit message
            w3=await page(await ctx())
            await w3.click('[data-act=pwopen] >> nth=0'); await w3.wait_for_timeout(200)
            await w3.fill('#pwcodef [name=code]','LIMIT'); await w3.click('#pwcodef button'); await w3.wait_for_timeout(600)
            check('محاولات كثيرة' in await w3.inner_text('.shop'),'rate limited discount shows «محاولات كثيرة» (shop code box)')
            # store build never calls paid_fetch
            n0=len(CALLS); sc=await ctx(); await page(sc,BASE+'?store=1')
            check(not any(p=='/rest/v1/rpc/paid_fetch' for p,_ in CALLS[n0:]),'store build does not call paid_fetch')
            # control center does not mix paid questions into the editable docs
            n0=len(CALLS); await page(c,BASE+'#admin')
            check(not any(p=='/rest/v1/rpc/paid_fetch' for p,_ in CALLS[n0:]),'control center does not call paid_fetch')
            await b.close()
    finally: srv.terminate()
    check(not errs,'no page errors '+str(errs[:3]))
    print('FAILS: '+(' | '.join(fails) if fails else 'none'))
asyncio.run(run())
