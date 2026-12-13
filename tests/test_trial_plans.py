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
    if p=='/rest/v1/rpc/check_discount':
        b=json.loads(req.post_data)
        if b['p_code']=='SAVE20': return await j({'ok':True,'code':'SAVE20','kind':'percent','value':20,'until':None})
        return await j({'ok':False,'why':'none'})
    if p=='/rest/v1/rpc/redeem_code_v3':
        b=json.loads(req.post_data)
        if b['p_code']=='NIGHT1': return await j({'cats':[],'pass_hours':24,'games':0,'until':None,'credits':None,'saved':False})
        if b['p_code']=='GAMES2': return await j({'cats':[],'pass_hours':0,'games':2,'until':None,'credits':None,'saved':False})
        return await j(None)
    return await j([])
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8807','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(url=BASE,mock=False,w=1440,h=900):
                c=await b.new_context(viewport={'width':w,'height':h}); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1')}catch(e){}"+(MOCK if mock else ''))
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
            # v53: أول لعبة مجانية يختارون فيها اللي يبونه
            a=await page(); await to_pick(a)
            check('لعبتكم الأولى علينا' in await a.inner_text('.trialbar'),'first-game banner on pick screen')
            await a.click('[data-act=clr]') if await a.locator('[data-act=clr]').count() else None; await a.wait_for_timeout(200)
            for cid in ['om','cars','tech','sci','geo','food']:
                await a.click(f'[data-act=pick][data-id={cid}]'); await a.wait_for_timeout(50)
            check(await a.locator('.shop').count()==0,'first game: free choice of categories, no shop')
            check(await a.locator('.trialp').count()==0,'first game: categories not dimmed')
            sel=await a.evaluate("__qa().S.picks"); check(sorted(sel)==sorted(['om','cars','tech','sci','geo','food']),f'picked {sel}')
            qa=await taza_q(a,'cars')
            check(not await a.evaluate("!!localStorage.getItem('qatch-free1')"),'v60: free game not used just by opening the board')
            await closeq(a)
            check(await a.evaluate("!!localStorage.getItem('qatch-free1')"),'v60: free game used after the first scored question')
            await a.wait_for_timeout(100); await a.click('[data-act=menu]'); await a.wait_for_timeout(200); await a.click('[data-act=endq]'); await a.wait_for_timeout(200); await a.click('[data-act=finish]'); await a.wait_for_timeout(1500)
            await a.click('[data-act=home]'); await a.wait_for_timeout(300)
            check('خلصت لعبتكم المجانية' in await a.inner_text('.trialbar'),'home says the free game is used')
            await a.click('[data-act=go]'); await a.wait_for_timeout(300)
            check(await a.locator('.trialwhy').count()==1,'second game blocked: sheet opens')
            check(await a.locator('[data-act=start]').count()==0,'second game: no start button reachable')
            await a.click('[data-act=pwshow]'); await a.wait_for_timeout(200)
            check(await a.locator('.shop .bundles').count()==1,'sheet leads to the bundles')
            await a.screenshot(path=os.path.join(ROOT,'tests','out_shop_trial.png'))
            # redeem pass on web
            b2=a
            await b2.fill('#pwcodef [name=code]','BAD1'); await b2.click('#pwcodef button'); await b2.wait_for_timeout(300)
            check('مب صحيح' in await b2.inner_text('.shop'),'bad code message')
            await b2.fill('#pwcodef [name=code]','night1'); await b2.click('#pwcodef button'); await b2.wait_for_timeout(400)
            check('الباقة شغّالة' in await b2.inner_text('.shop'),'pass code activates plan')
            await b2.click('[data-act=pwx]'); await b2.wait_for_timeout(200)
            check(await b2.locator('.trialbar').count()==0 and await b2.locator('.passchip').count()==1,'home shows active plan instead of trial banner')
            await b2.click('[data-act=go]'); await b2.wait_for_timeout(300)
            await b2.click('[data-act=clr]') if await b2.locator('[data-act=clr]').count() else None; await b2.wait_for_timeout(200)
            for cid in ['om','cars','tech','sci','geo','food']:
                if await b2.locator(f'.tray [data-id={cid}]').count()==0: await b2.click(f'[data-act=pick][data-id={cid}]'); await b2.wait_for_timeout(50)
            check(await b2.locator('.shop').count()==0,'paid users choose categories freely')
            qp=await taza_q(b2,'cars'); check(qp!=qa,f'paid game gives a new question: {qp[:40]}')
            # feud: first game free, then blocked
            f1=await page(); await f1.click('[data-act=pickgame][data-g=feud]'); await f1.wait_for_timeout(300); await f1.click('[data-act=fstart]'); await f1.wait_for_timeout(500)
            check(await f1.locator('.trialwhy').count()==0 and await f1.evaluate("__qa().S.freeRun===1"),'feud first game is free (counted on the first award)')
            f2=await page(); await f2.evaluate("localStorage.setItem('qatch-free1','1')"); await f2.reload(); await f2.wait_for_timeout(900)
            await f2.click('[data-act=pickgame][data-g=feud]'); await f2.wait_for_timeout(300); await f2.click('[data-act=fstart]'); await f2.wait_for_timeout(400)
            check(await f2.locator('.trialwhy').count()==1,'feud after the free game opens the sheet')
            # store: buy bundles
            s=await page(BASE+'?store=1',True,390,844); await s.click('[data-act=pickgame][data-g=taza]'); await s.wait_for_timeout(300)
            await s.click('[data-act=pwopen]'); await s.wait_for_timeout(400)
            reg=await s.evaluate('Object.keys(window.__reg||{})'); check(all(k in reg for k in ['qatch_games_1','qatch_games_5','qatch_games_10','qatch_night']),'store registers bundle products')
            txt=await s.inner_text('.shop'); check('0.990' in txt,'store prices shown'); check(await s.locator('#pwcodef').count()==0,'no code field in store build')
            await s.screenshot(path=os.path.join(ROOT,'tests','out_shop_store.png'))
            await s.click('[data-act=pwsel][data-k=g2]'); await s.click('[data-act=pwpay]'); await s.wait_for_timeout(500)
            check('لعبتين' in await s.inner_text('.shop'),'buying 2 games adds credits')
            cr=json.loads(await s.evaluate("localStorage.getItem('qatch-credits')"))['n']; check(cr==2,f'local credits = 2 ({cr})')
            await s.click('[data-act=pwx]'); await s.wait_for_timeout(200); await s.click('[data-act=go]'); await s.wait_for_timeout(300)
            for cid in ['om','cars','tech','sci','geo','food']: await s.click(f'[data-act=pick][data-id={cid}]'); await s.wait_for_timeout(40)
            check(await s.locator('.shop').count()==0,'credits allow free category choice')
            await s.click('[data-act=start]'); await s.wait_for_timeout(400)
            cr=json.loads(await s.evaluate("localStorage.getItem('qatch-credits')"))['n']; check(cr==1,f'starting a game spends one credit ({cr})')
            # night pass
            s2=await page(BASE+'?store=1',True,390,844); await s2.click('[data-act=pickgame][data-g=taza]'); await s2.wait_for_timeout(300); await s2.click('[data-act=pwopen]'); await s2.wait_for_timeout(300)
            await s2.click('[data-act=pwsel][data-k=night]'); await s2.click('[data-act=pwpay]'); await s2.wait_for_timeout(500)
            check('السهرة شغّالة' in await s2.inner_text('.shop'),'night pass purchase activates 24h')
            u=json.loads(await s2.evaluate("localStorage.getItem('qatch-pass')"))['until']; check(abs(u/1000-time.time()-86400)<120,'pass lasts 24 hours')
            # web: discount and games code, pay now
            w=await page(); await w.click('[data-act=pickgame][data-g=taza]'); await w.wait_for_timeout(300)
            check(await w.locator('.qbal').count()==1,'balance chip in header')
            await w.click('.qbal'); await w.wait_for_timeout(300)
            await w.click('[data-act=pwsel][data-k=g5]'); await w.fill('#pwcodef [name=code]','save20'); await w.click('#pwcodef button'); await w.wait_for_timeout(400)
            pay=await w.inner_text('.shpay'); check('4 ر.ع.' in pay and 'SAVE20' in await w.inner_text('.shop'),f'discount applied to total: {pay}')
            await w.screenshot(path=os.path.join(ROOT,'tests','out_shop_web.png'))
            await w.evaluate("window.open=(u)=>{window.__wo=String(u);return null}")
            await w.click('[data-act=pwpay]'); await w.wait_for_timeout(300)
            pu=await w.evaluate('window.__wo||""')
            check('wa.me/96877834673' in pu and 'SAVE20' in __import__('urllib.parse').parse.unquote(pu),f'pay now opens WhatsApp support with the order: {pu[:60]}')
            check('الواتساب' in await w.inner_text('.shop'),'shop says the code comes after payment on WhatsApp')
            await w.fill('#pwcodef [name=code]','games2'); await w.click('#pwcodef button'); await w.wait_for_timeout(400)
            check('انضاف لرصيدكم لعبتين' in await w.inner_text('.shop'),'games code adds 2 games')
            await w.click('[data-act=pwx]'); await w.wait_for_timeout(200); check('2' in await w.inner_text('.qbal'),'header shows 2 games')
    finally: srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
