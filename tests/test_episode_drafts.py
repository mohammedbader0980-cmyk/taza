"""أسئلة الحلقات اليومية: scripts/episode-drafts.mjs يرفض الأسئلة الغلط، والمسودات ما تطلع للاعبين لين تنتشر من مركز التحكم."""
import asyncio, subprocess, sys, time, os, json, tempfile
from urllib.parse import urlparse
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH={'executable_path':os.environ['CHROME'],'args':['--no-sandbox']} if os.environ.get('CHROME') else {}
BASE='http://127.0.0.1:8807/index.html'
fails=[]
def check(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
GOOD={'id':'u_tstshow','name':'مسلسل تجربة','icon':'tv','episode':3,'questions':[
 {'p':200,'q':'وش اسم القرية اللي رجع لها البطل في الحلقة؟','a':'وادي النخيل'},
 {'p':200,'q':'مين اللي استقبله أول ما وصل؟','a':'خاله سالم'},
 {'p':400,'q':'وش الهدية اللي جابها لأمه؟','a':'خاتم ذهب'},
 {'p':400,'q':'كم سنة غاب عن أهله؟','a':'7'},
 {'p':600,'q':'وش السر اللي انكشف آخر الحلقة؟','a':'الأرض مرهونة'},
 {'p':600,'q':'وين اتفقوا يتقابلون الحلقة الجاية؟','a':'عند البرج القديم'}]}
def node(obj,*args):
    with tempfile.NamedTemporaryFile('w',suffix='.json',delete=False,encoding='utf-8') as f: json.dump(obj,f,ensure_ascii=False); fn=f.name
    r=subprocess.run(['node',os.path.join(ROOT,'scripts','episode-drafts.mjs'),fn,*args],capture_output=True,text=True,encoding='utf-8')
    os.unlink(fn); return r
async def run():
    r=node(GOOD); check(r.returncode==0 and 'insert into public.docs' in r.stdout and "cms/c_u_tstshow" in r.stdout,'good episode makes SQL')
    check("on conflict (path) do update" in r.stdout and "'cat'" not in r.stdout.split('do update')[1],'existing category settings are never overwritten')
    bad=json.loads(json.dumps(GOOD)); bad['questions'][0]['a']='القرية'; r=node(bad); check(r.returncode==1 and 'مكتوب في السؤال' in r.stderr,'answer leaking into question is refused')
    bad=json.loads(json.dumps(GOOD)); bad['id']='Asha 3'; r=node(bad); check(r.returncode==1,'bad category id is refused')
    bad=json.loads(json.dumps(GOOD)); bad['questions']=[q for q in bad['questions'] if q['p']!=600]; r=node(bad); check(r.returncode==1 and 'كل مستوى' in r.stderr,'missing level is refused')
    d=json.loads(node(GOOD,'--json').stdout)
    check(all(x['dr']==1 for x in d['add']) and len(d['add'])==6,'all questions saved as drafts')
    # 3 منشورة و3 مسودة: اللاعب يشوف المنشورة بس
    for i,x in enumerate(d['add']):
        if i%2==0: x['dr']=0
    rows=[{'path':'cms/c_u_tstshow','data':d}]
    srv=subprocess.Popen([sys.executable,'-m','http.server','8807','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    time.sleep(.8); errs=[]
    async def handler(route):
        p=urlparse(route.request.url); body='[]'
        if p.path=='/rest/v1/docs' and 'coll=eq.cms' in p.query: body=json.dumps(rows,ensure_ascii=False)
        await route.fulfill(status=200,content_type='application/json',body=body)
    try:
        async with async_playwright() as pw:
            b=await pw.chromium.launch(**LAUNCH); c=await b.new_context(viewport={'width':1280,'height':800})
            await c.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}))}catch(e){}")
            await c.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
            pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); await pg.goto(BASE); await pg.wait_for_timeout(1500)
            await pg.locator('[data-act="pickgame"]').first.click(); await pg.wait_for_timeout(200)
            await pg.locator('[data-act="go"]').click(); await pg.wait_for_timeout(400)
            card=pg.locator('[data-act="pick"][data-id="u_tstshow"]')
            check(await card.count()==1,'series category shows in the picker')
            t=await card.inner_text() if await card.count() else ''
            check('مسلسل تجربة' in t and '3' in t,'only the 3 published questions count')
            # كل الأسئلة مسودات: الفئة ما تطلع للاعبين أبد
            for x in d['add']: x['dr']=1
            c2=await b.new_context(viewport={'width':1280,'height':800})
            await c2.add_init_script("try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+864e5}))}catch(e){}")
            await c2.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await c2.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**',handler)
            pg2=await c2.new_page(); pg2.on('pageerror',lambda e:errs.append(str(e))); await pg2.goto(BASE); await pg2.wait_for_timeout(1500)
            await pg2.locator('[data-act="pickgame"]').first.click(); await pg2.wait_for_timeout(200)
            await pg2.locator('[data-act="go"]').click(); await pg2.wait_for_timeout(400)
            check(await pg2.locator('[data-act="pick"][data-id="u_tstshow"]').count()==0,'all-draft series stays hidden from players')
            await b.close()
    finally:
        srv.terminate()
    print('ERRORS:',errs if errs else 'none'); print('FAILS:',fails if fails else 'none')
    if errs or fails: sys.exit(1)
asyncio.run(run())
