import asyncio, subprocess, time, json
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# CHROME=/path/to/chrome لو تبي متصفح معيّن، وإلا يستخدم Chromium حق Playwright
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8803/index.html'
fails=[]; DOCS={'cms/c_got':{'cat':{'lock':True}},'cms/c_friends':{'cat':{'lock':True}},
 'cms/pk_p1':{'n':'حزمة المسلسلات','d':'فئات مسلسلات زيادة','pid':'pack_tv','cats':['got','friends'],'on':True,'o':1}}
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
MOCK=r"""
window.__owned=new Set(JSON.parse(localStorage.getItem('__own')||'[]'));
window.CdvPurchase={Platform:{APPLE_APPSTORE:'ios-appstore',GOOGLE_PLAY:'android-playstore'},ProductType:{NON_CONSUMABLE:'non consumable'},ErrorCode:{PAYMENT_CANCELLED:6777006},
 store:(()=>{const reg={},h={};const st={register(a){a.forEach(p=>reg[p.id]=p);window.__reg=Object.keys(reg)},when(){const o={};['productUpdated','approved','verified','finished'].forEach(k=>o[k]=f=>{h[k]=f;return o});return o},error(f){h.error=f},
 initialize(p){window.__plat=p;setTimeout(()=>h.productUpdated&&h.productUpdated(),10);return Promise.resolve([])},update(){},
 get(id){if(!reg[id])return;return {id,pricing:{price:'1.990 ر.ع.'},canPurchase:!__owned.has(id),getOffer(){return {order(){return new Promise(r=>setTimeout(()=>{if(window.__cancel){r({code:6777006});return;}__owned.add(id);const t={verify(){h.verified&&h.verified({finish(){h.finished&&h.finished()}})}};h.approved&&h.approved(t);r(undefined)},50))}}}}},
 owned(id){return __owned.has(id)},restorePurchases(){window.__restored=1;return Promise.resolve()}};return st})()};
"""
async def handler(route):
    req=route.request; u=urlparse(req.url); q=parse_qs(u.query); p=u.path; admin=req.headers.get('authorization','')=='Bearer tok'
    async def j(o,st=200): await route.fulfill(status=st,content_type='application/json',body=json.dumps(o))
    if p=='/auth/v1/token': return await j({'access_token':'tok','refresh_token':'r','expires_in':3600,'user':{'email':'o@x.com'}})
    if p=='/rest/v1/rpc/is_admin': return await j(admin)
    if p=='/rest/v1/rpc/admin_role': return await j('super' if admin else None)
    if p=='/rest/v1/docs':
        if req.method=='GET':
            rows=[{'path':k,'data':v} for k,v in DOCS.items()]
            if 'coll' in q: rows=[r for r in rows if r['path'].split('/')[0]==q['coll'][0][3:]]
            if 'path' in q: rows=[r for r in rows if r['path']==q['path'][0][3:]]
            return await j(rows)
        if req.method=='POST': b=json.loads(req.post_data); DOCS[b['path']]=b['data']; return await route.fulfill(status=201,body='')
        if req.method=='DELETE': DOCS.pop(q['path'][0][3:],None); return await route.fulfill(status=204,body='')
    return await j([])
async def run():
    srv=subprocess.Popen(['python3','-m','http.server','8803','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH)
            async def page(url,w=1440,h=900,mock=False,touch=False):
                c=await b.new_context(viewport={'width':w,'height':h},has_touch=touch); await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}));localStorage.setItem('taza-tour-feud','1')}catch(e){}"+(MOCK if mock else ''))
                await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
                pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(url); await pg.wait_for_timeout(1300); return pg
            web=await page(BASE)
            check(await web.locator('[data-act=pkopen]').count()==0,'web: no packs button')
            st=await page(BASE+'?store=1',390,844,mock=True,touch=True)
            check(await st.locator('[data-act=pkopen]').count()==1,'store: packs button')
            await st.click('[data-act=pkopen]'); await st.wait_for_timeout(300)
            txt=await st.inner_text('.pkcard'); check('حزمة المسلسلات' in txt and '1.990' in txt,'pack listed with store price')
            check('pack_tv' in (await st.evaluate('window.__reg')),'product registered')
            await st.screenshot(path=os.path.join(ROOT,'tests','out_packs.png'))
            # cancel
            await st.evaluate('window.__cancel=1'); await st.click('[data-act=pkbuy]'); await st.wait_for_timeout(300)
            check(await st.locator('.pkitem.own').count()==0 and await st.locator('[data-act=pkbuy]:not([disabled])').count()==1,'cancelled purchase leaves pack locked')
            await st.evaluate('window.__cancel=0'); await st.click('[data-act=pkbuy]'); await st.wait_for_timeout(400)
            check(await st.locator('.pkitem.own').count()==1,'bought pack shows as open')
            check('انفتحت' in await st.inner_text('.pkcard'),'purchase success message')
            unl=await st.evaluate("JSON.parse(localStorage.getItem('taza-unlock')||'[]')"); check('got' in unl and 'friends' in unl,'categories unlocked')
            await st.click('[data-act=pkrestore]'); await st.wait_for_timeout(200); check(await st.evaluate('window.__restored')==1,'restore called')
            await st.click('[data-act=pkx]'); await st.click('[data-act=pickgame][data-g=taza]'); await st.wait_for_timeout(300); await st.click('[data-act=go]'); await st.wait_for_timeout(400)
            check(await st.locator('[data-act=pick][data-id=got]').count()==1,'bought category appears in pick')
            # store, not owned: locked cat hidden
            st2=await page(BASE+'?store=1',390,844,mock=True)
            await st2.click('[data-act=pickgame][data-g=taza]'); await st2.wait_for_timeout(300); await st2.click('[data-act=go]'); await st2.wait_for_timeout(400)
            check(await st2.locator('[data-act=pick][data-id=got]').count()==0,'locked category hidden before purchase')
            # end screen + share image
            g=await page(BASE,1440,900)
            await g.click('[data-act=pickgame][data-g=taza]'); await g.wait_for_timeout(300); await g.click('[data-act=go]'); await g.wait_for_timeout(300)
            for cid in ['om','sci','geo','food','cars','tech']: await g.click(f'[data-act=pick][data-id={cid}]'); await g.wait_for_timeout(30)
            await g.click('[data-act=start]'); await g.wait_for_timeout(300); await g.keyboard.press('Escape'); await g.wait_for_timeout(1600)
            await g.click('[data-act=open][data-id=om][data-i="0"]'); await g.wait_for_timeout(700); await g.click('[data-act=reveal]'); await g.wait_for_timeout(500); await g.click('[data-act=award][data-t="0"]'); await g.wait_for_timeout(1300)
            await g.click('[data-act=menu]'); await g.wait_for_timeout(200); await g.click('[data-act=endq]'); await g.wait_for_timeout(200); await g.click('[data-act=finish]'); await g.wait_for_timeout(1200)
            check(await g.locator('#shimg').count()==1,'share image button on end screen')
            await g.click('#share'); await g.wait_for_timeout(300); check('انسخت' in await g.inner_text('#share'),'copy result works again (was broken by duplicate handler)')
            await g.click('#shimg'); await g.wait_for_timeout(1500)
            nw=await g.evaluate("(()=>{const i=document.querySelector('.shrimg');return i?[i.naturalWidth,i.naturalHeight]:null})()")
            check(nw==[1080,1920],f'share card rendered {nw}')
            await g.screenshot(path=os.path.join(ROOT,'tests','out_share_modal.png'))
            src=await g.evaluate("document.querySelector('.shrimg').src")
            data=await g.evaluate("async u=>{const b=await (await fetch(u)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}",src)
            import base64; open(os.path.join(ROOT,'tests','out_share_card.png'),'wb').write(base64.b64decode(data.split(',')[1]))
            await g.click('[data-act=shrx]'); await g.wait_for_timeout(200); check(await g.locator('.shrimg').count()==0,'share modal closes')
            # admin packs page
            ad=await page(BASE+'#admin'); await ad.fill('#admlogin [name=email]','o@x.com'); await ad.fill('#admlogin [name=pw]','secret123'); await ad.click('#admlogin button[type=submit]'); await ad.wait_for_timeout(1300)
            await ad.click('[data-act=adm][data-do=tab][data-t=packs]'); await ad.wait_for_timeout(400)
            check('حزمة المسلسلات' in await ad.inner_text('main, body'),'admin lists packs')
            await ad.click('[data-act=adm][data-do=pknew]'); await ad.wait_for_timeout(300)
            await ad.fill('#admpkf [name=n]','حزمة رمضان'); await ad.fill('#admpkf [name=pid]','pack_tv'); await ad.check('#admpkf input[name=cat][value=got]'); await ad.click('#admpkf button[type=submit]'); await ad.wait_for_timeout(400)
            check(len([k for k in DOCS if k.startswith('cms/pk_')])==1,'duplicate product id refused')
            await ad.fill('#admpkf [name=pid]','pack_ramadan'); await ad.click('#admpkf button[type=submit]'); await ad.wait_for_timeout(800)
            new=[v for k,v in DOCS.items() if k.startswith('cms/pk_') and v.get('pid')=='pack_ramadan']
            check(new and new[0]['cats']==['got'],'new pack saved')
            # back button logic via Escape fallback is exercised in-app; haptics no-op on desktop
    finally:
        srv.terminate()
    print('ERRORS:',errs or 'none'); print('FAILS:',fails or 'none')
asyncio.run(run())
