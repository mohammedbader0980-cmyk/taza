import asyncio, subprocess, time, json
from urllib.parse import urlparse
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8807/index.html'
fails=[]; CALLS=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
MOCK=r"""
window.__owned=new Set();
window.CdvPurchase={Platform:{APPLE_APPSTORE:'ios-appstore',GOOGLE_PLAY:'android-playstore'},ProductType:{NON_CONSUMABLE:'non consumable',CONSUMABLE:'consumable',PAID_SUBSCRIPTION:'paid subscription'},ErrorCode:{PAYMENT_CANCELLED:6777006},
 store:(()=>{const reg={},h={};let n=0;const st={register(a){a.forEach(p=>reg[p.id]=p);window.__reg=Object.assign({},reg)},when(){const o={};['productUpdated','approved','verified','finished'].forEach(k=>o[k]=f=>{h[k]=f;return o});return o},error(f){h.error=f},
 initialize(){setTimeout(()=>h.productUpdated&&h.productUpdated(),10);return Promise.resolve([])},update(){},
 get(id){if(!reg[id])return;return {id,pricing:{price:id==='qatch_night'?'0.990 ر.ع.':'2.990 ر.ع.'},canPurchase:true,getOffer(){return {order(){return new Promise(r=>setTimeout(()=>{if(reg[id].type!=='consumable')__owned.add(id);const t={products:[{id}],transactionId:'tx'+(++n),verify(){h.verified&&h.verified({finish(){h.finished&&h.finished()}})}};h.approved&&h.approved(t);r(undefined)},50))}}}}},
 owned(id){return __owned.has(id)},restorePurchases(){return Promise.resolve()}};return st})()};
"""
async def handler(route):
    req=route.request; p=urlparse(req.url).path; CALLS.append((req.method,p,req.post_data))
    async def j(o,st=200): await route.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if p=='/rest/v1/rpc/redeem_code_v2':
        b=json.loads(req.post_data)
        if b['p_code']=='NIGHT1': return await j({'cats':[],'pass_hours':24,'until':None})
        return await j(None)
    return await j([])
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8807','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(url=BASE,mock=False,w=1440,h=900):
                c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1')}catch(e){}"+(MOCK if mock else ''))
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1000); return pg
            async def taza_q(pg,cid='om',i='0'):
                await pg.click('[data-act=start]'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)
                await pg.click(f'[data-act=open][data-id={cid}][data-i="{i}"]'); await pg.wait_for_timeout(900)
                return (await pg.inner_text('.ov .card .qbody')).split('\n')[0]
            async def closeq(pg):
                await pg.click('[data-act=reveal]'); await pg.wait_for_timeout(400); await pg.click('[data-act=award][data-t="0"]'); await pg.wait_for_timeout(1300)
            async def to_pick(pg):
                await pg.click('[data-act=pickgame][data-g=taza]'); await pg.wait_for_timeout(300); await pg.click('[data-act=go]'); await pg.wait_for_timeout(400)
            a=await page(); await to_pick(a)
            check(await a.locator('.trialbar').count()==1,'trial banner on pick screen')
            sel=await a.evaluate("[...document.querySelectorAll('.tray .slot, .tray [data-id]')].map(e=>e.dataset.id).filter(Boolean)")
            check(set(['om','foot','food','geo','sci','riddle']).issubset(set(sel)),f'trial categories preselected {sel}')
            await a.click('[data-act=pick][data-id=cars]'); await a.wait_for_timeout(300)
            check(await a.locator('.pwcard').count()==1,'picking another category opens plans')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_plans.png'))
            await a.click('[data-act=pwx]'); await a.wait_for_timeout(200)
            qa=await taza_q(a)
            b2=await page(); await to_pick(b2); qb=await taza_q(b2)
            check(qa==qb and qa,f'same trial question for different players: {qa[:40]}')
            # replay: same questions again
            await closeq(b2)
            await b2.click('[data-act=menu]'); await b2.wait_for_timeout(200); await b2.click('[data-act=finish]'); await b2.wait_for_timeout(1500)
            await b2.click('[data-act=home]'); await b2.wait_for_timeout(300); await b2.click('[data-act=go]'); await b2.wait_for_timeout(300)
            qb2=await taza_q(b2); check(qb2==qa,'trial replay gives the same questions')
            # redeem pass on web
            await closeq(b2); await b2.click('[data-act=menu]'); await b2.wait_for_timeout(200); await b2.click('[data-act=finish]'); await b2.wait_for_timeout(1500)
            await b2.click('[data-act=home]'); await b2.wait_for_timeout(300)
            await b2.click('[data-act=pwopen]'); await b2.wait_for_timeout(300)
            await b2.fill('#pwcodef [name=code]','BAD1'); await b2.click('#pwcodef button'); await b2.wait_for_timeout(300)
            check('مب صحيح' in await b2.inner_text('.pwcard'),'bad code message')
            await b2.fill('#pwcodef [name=code]','night1'); await b2.click('#pwcodef button'); await b2.wait_for_timeout(400)
            check('الباقة شغّالة' in await b2.inner_text('.pwcard'),'pass code activates plan')
            await b2.click('[data-act=pwx]'); await b2.wait_for_timeout(200)
            check(await b2.locator('.trialbar').count()==0 and await b2.locator('.passchip').count()==1,'home shows active plan instead of trial banner')
            await b2.click('[data-act=go]'); await b2.wait_for_timeout(300)
            await b2.click('[data-act=clr]') if await b2.locator('[data-act=clr]').count() else None; await b2.wait_for_timeout(200)
            for cid in ['om','cars','tech','sci','geo','food']:
                if await b2.locator(f'.tray [data-id={cid}]').count()==0: await b2.click(f'[data-act=pick][data-id={cid}]'); await b2.wait_for_timeout(50)
            check(await b2.locator('.pwcard').count()==0,'paid users choose categories freely')
            qp=await taza_q(b2); check(qp!=qa,f'paid game gives a new question: {qp[:40]}')
            # feud trial same for everyone
            f1=await page(); await f1.click('[data-act=pickgame][data-g=feud]'); await f1.wait_for_timeout(300); await f1.click('[data-act=fstart]'); await f1.wait_for_timeout(500); await f1.keyboard.press('Escape'); await f1.wait_for_timeout(1500)
            await f1.locator('[data-act=open]').first.click(); await f1.wait_for_timeout(900); t1=await f1.inner_text('.ov .card .qbody')
            f2=await page(); await f2.click('[data-act=pickgame][data-g=feud]'); await f2.wait_for_timeout(300); await f2.click('[data-act=fstart]'); await f2.wait_for_timeout(500); await f2.keyboard.press('Escape'); await f2.wait_for_timeout(1500)
            await f2.locator('[data-act=open]').first.click(); await f2.wait_for_timeout(900); t2=await f2.inner_text('.ov .card .qbody')
            check(t1.split('\n')[0]==t2.split('\n')[0],'feud trial round is the same for everyone')
            # store: buy night pass
            s=await page(BASE+'?store=1',True,390,844); await s.click('[data-act=pickgame][data-g=taza]'); await s.wait_for_timeout(300)
            await s.click('[data-act=pwopen]'); await s.wait_for_timeout(400)
            reg=await s.evaluate('Object.keys(window.__reg||{})'); check('qatch_night' in reg and 'qatch_monthly' in reg,'store registers plan products')
            txt=await s.inner_text('.pwcard'); check('0.990' in txt and '2.990' in txt,'store prices shown'); check(await s.locator('#pwcodef').count()==0,'no code field in store build')
            await s.screenshot(path=os.path.join(ROOT,'tests','out_plans_store.png'))
            await s.click('[data-act=pwbuy][data-k=night]'); await s.wait_for_timeout(500)
            check('باقة السهرة شغّالة' in await s.inner_text('.pwcard'),'night pass purchase activates 24h')
            u=json.loads(await s.evaluate("localStorage.getItem('qatch-pass')"))['until']; check(abs(u/1000-time.time()-86400)<120,'pass lasts 24 hours')
            await s.click('[data-act=pwx]'); await s.wait_for_timeout(200); await s.click('[data-act=go]'); await s.wait_for_timeout(300); await s.click('[data-act=pick][data-id=cars]'); await s.wait_for_timeout(200)
            check(await s.locator('.pwcard').count()==0,'after purchase categories are free to choose')
    finally: srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
