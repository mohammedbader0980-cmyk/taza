# v71: فريق الإدارة: أقسام لكل شخص، تعديلات تحتاج موافقة المدير العام، ومهام الفريق
import asyncio, subprocess, time, json, os, sys, base64
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8871/index.html'
fails = []; DOCS = {}; TASKS = []; RPC = []
SUP = 'aaaaaaaa-1111-1111-1111-111111111111'; STF = 'bbbbbbbb-2222-2222-2222-222222222222'; MKT = 'cccccccc-3333-3333-3333-333333333333'; DISC = []
def jwt(sub): return 'h.' + base64.urlsafe_b64encode(json.dumps({'sub': sub}).encode()).decode().rstrip('=') + '.s'
TOK = {jwt(SUP): ('super', SUP), jwt(STF): ('content', STF), jwt(MKT): ('marketing', MKT)}
STAFF = {'tabs': ['hrf'], 'review': True}
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def handler(route):
    req = route.request; u = urlparse(req.url); q = parse_qs(u.query); p = u.path
    who = TOK.get(req.headers.get('authorization', '')[7:])
    async def j(o, st=200): await route.fulfill(status=st, content_type='application/json', body=json.dumps(o))
    if p == '/auth/v1/token':
        b = json.loads(req.post_data or '{}'); em = b.get('email', 'o@x.com')
        return await j({'access_token': jwt(STF if em.startswith('s') else MKT if em.startswith('m') else SUP), 'refresh_token': 'r', 'expires_in': 3600, 'user': {'email': em}})
    if p == '/rest/v1/rpc/is_admin': return await j(bool(who))
    if p == '/rest/v1/rpc/admin_role': return await j(who[0] if who else None)
    if p == '/rest/v1/admins': return await j([STAFF] if who and who[1] == STF else [{'tabs': None, 'review': True}] if who and who[1] == MKT else [])
    if p == '/rest/v1/discounts':
        if req.method == 'POST':
            if who and who[1] != SUP: return await j({'message': 'denied'}, 403)
            bb = json.loads(req.post_data); DISC.extend(bb if isinstance(bb, list) else [bb]); return await route.fulfill(status=201, body='')
        return await j(DISC)
    if p == '/rest/v1/rpc/admin_list': return await j([{'user_id': SUP, 'email': 'o@x.com', 'role': 'super', 'disabled': False, 'tabs': None, 'review': False},
                                                       {'user_id': STF, 'email': 's@x.com', 'role': 'content', 'disabled': False, 'tabs': STAFF['tabs'], 'review': STAFF['review']}])
    if p == '/rest/v1/rpc/team_list': return await j([{'user_id': SUP, 'email': 'o@x.com', 'role': 'super'}, {'user_id': STF, 'email': 's@x.com', 'role': 'content'}])
    if p.startswith('/rest/v1/rpc/admin_'): RPC.append((p.split('/')[-1], json.loads(req.post_data))); return await j('ok')
    if p == '/rest/v1/team_tasks':
        if req.method == 'GET': return await j(TASKS)
        if req.method == 'POST': b = json.loads(req.post_data); b.update(id=len(TASKS) + 1, status='todo', created_at='2026-12-13T00:00:00Z'); TASKS.append(b); return await route.fulfill(status=201, body='')
        tid = int(q['id'][0][3:])
        if req.method == 'PATCH': [t.update(json.loads(req.post_data)) for t in TASKS if t['id'] == tid]; return await route.fulfill(status=204, body='')
        if req.method == 'DELETE': TASKS[:] = [t for t in TASKS if t['id'] != tid]; return await route.fulfill(status=204, body='')
    if p == '/rest/v1/docs':
        if req.method == 'GET':
            rows = [{'path': k, 'data': v} for k, v in DOCS.items()]
            if 'coll' in q: rows = [r for r in rows if r['path'].split('/')[0] == q['coll'][0][3:]]
            if 'path' in q: rows = [r for r in rows if r['path'] == q['path'][0][3:]]
            return await j(rows)
        if req.method == 'POST':
            b = json.loads(req.post_data)
            if b['path'].startswith('cms/') and who and who[1] in (STF, MKT): return await j({'message': 'denied'}, 403)
            DOCS[b['path']] = b['data']; return await route.fulfill(status=201, body='')
        if req.method == 'DELETE': DOCS.pop(q['path'][0][3:], None); return await route.fulfill(status=204, body='')
    return await j([])
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('qatch-auth-seen','1')}catch(e){}"
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8871', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
            async def login(email, w=1280):
                c = await b.new_context(viewport={'width': w, 'height': 900}); await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', handler); await c.route('https://en.wikipedia.org/**', lambda r: r.abort())
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e))); await p.goto(BASE + '#admin'); await p.wait_for_timeout(900)
                await p.fill('#admlogin [name=email]', email); await p.fill('#admlogin [name=pw]', 'secret123'); await p.click('#admlogin button[type=submit]'); await p.wait_for_timeout(1500)
                return c, p
            DOCS['log/d_20261213'] = {'day': 20261213, 'e': [{'t': 1765600000000, 'by': 's@x.com', 'a': 'add', 'n': 'سؤال 1'}, {'t': 1765600001000, 'by': 'm@x.com', 'a': 'disc', 'n': 'كود'}, {'t': 1765600002000, 'by': 's@x.com', 'a': 'edit', 'n': 'سؤال 2'}]}
            # ---- staff with «يحتاج موافقة» and only «أسئلة حروف»
            cs, st = await login('s@x.com')
            tabs = await st.eval_on_selector_all('.anav .anb', 'L=>L.map(x=>x.dataset.t)')
            check('hrf' in tabs and 'team' in tabs and 'cats' not in tabs and 'qs' not in tabs and 'top' not in tabs, f'per-person sections: staff sees only حروف plus home/team/log ({tabs})')
            check('تروح للمدير العام' in await st.inner_text('.adm'), 'staff home says their edits wait for approval')
            await st.click('[data-t=hrf]'); await st.wait_for_timeout(300)
            await st.click('[data-do=hL][data-l="ب"]'); await st.wait_for_timeout(200)
            await st.click('[data-do=hnew]'); await st.wait_for_timeout(200)
            await st.fill('#admhf [name=q]', 'حيوان بحري ضخم يتنفس هوا؟'); await st.fill('#admhf [name=a]', 'البال'); await st.click('#admhf button[type=submit]'); await st.wait_for_timeout(800)
            dk = [k for k in DOCS if k.startswith('draft/c__hrf~')]
            check(len(dk) == 1 and 'cms/c__hrf' not in DOCS, f'staff edit goes to a draft, not to the live game ({list(DOCS)})')
            check(dk and any(x.get('a') == 'البال' for x in DOCS[dk[0]]['data'].get('add', [])) and DOCS[dk[0]]['by'] == 's@x.com', 'draft holds the new question and who made it')
            check('للمدير العام' in await st.inner_text('.adm'), 'staff sees «انرسل للمدير العام»')
            await cs.close()
            # ---- super admin approves
            co, ow = await login('o@x.com')
            check('ينتظر موافقتك' in await ow.inner_text('.adm'), 'owner home alerts: an edit waits for approval')
            check(await ow.locator('[data-t=approve] em').count() == 1, 'sidebar badge on «بانتظار موافقتك»')
            await ow.click('[data-t=approve]'); await ow.wait_for_timeout(400)
            txt = await ow.inner_text('.adm')
            check('أسئلة حروف' in txt and 's@x.com' in txt, 'approval page lists the file and the staff member')
            await ow.click('[data-do=dapok]'); await ow.wait_for_timeout(900)
            check(any(x.get('a') == 'البال' for x in DOCS.get('cms/c__hrf', {}).get('add', [])) and not [k for k in DOCS if k.startswith('draft/')], 'approve publishes to the game and removes the draft')
            check(await ow.evaluate("hrfData().HQ['ب'].some(x=>x[1]==='البال')"), 'approved question is in the حروف pool')
            # reject
            DOCS['draft/cfg~bbbbbbbb'] = {'doc': 'cfg', 'data': {'freeOff': True, 'at': 1}, 'base': 0, 'logs': [{'a': 'cfg', 'n': 'إعدادات', 't': 1}], 'by': 's@x.com', 'uid': STF, 'at': 2}
            await ow.evaluate('draftsLoad()'); await ow.wait_for_timeout(500)
            await ow.click('[data-do=dapno]'); await ow.wait_for_timeout(700)
            check('draft/cfg~bbbbbbbb' not in DOCS and 'cms/cfg' not in DOCS, 'reject deletes the draft and changes nothing')
            # admins page: add with review, per-person sections
            await ow.click('[data-t=admins]'); await ow.wait_for_timeout(500)
            await ow.fill('#admaddf [name=email]', 'n@x.com'); await ow.select_option('#admaddf [name=role]', 'content'); await ow.click('#admaddf button[type=submit]'); await ow.wait_for_timeout(900)
            check(any(f == 'admin_set_extra' and a['p_email'] == 'n@x.com' and a['p_review'] is True for f, a in RPC), 'adding a staff member turns on «يحتاج موافقة» by default')
            await ow.click('[data-do=admtabs][data-email="s@x.com"]'); await ow.wait_for_timeout(300)
            n = await ow.locator('#admtabf input[name=tb]').count()
            check(n >= 8, f'sections panel lists the role\'s sections ({n})')
            await ow.check('#admtabf input[value=top]'); await ow.click('#admtabf button[type=submit]'); await ow.wait_for_timeout(700)
            last = [a for f, a in RPC if f == 'admin_set_extra'][-1]
            check(last['p_email'] == 's@x.com' and sorted(last['p_tabs']) == ['hrf', 'top'] and last['p_review'] is True, f'saving sections keeps review and sends the chosen sections ({last})')
            await ow.click('[data-rev="s@x.com"]'); await ow.wait_for_timeout(600)
            last = [a for f, a in RPC if f == 'admin_set_extra'][-1]
            check(last['p_review'] is False and last['p_tabs'] == ['hrf'], 'unticking «يحتاج موافقة» keeps the sections')
            # team tasks
            await ow.click('[data-t=team]'); await ow.wait_for_timeout(700)
            check('s@x.com' in await ow.inner_text('.ateam'), 'team page lists the members')
            await ow.fill('#admtkf [name=tt]', 'جهّز فئة البحرين'); await ow.select_option('#admtkf [name=ta]', STF); await ow.fill('#admtkf [name=td]', '2026-12-01'); await ow.click('#admtkf button[type=submit]'); await ow.wait_for_timeout(900)
            check(TASKS and TASKS[0]['assignee'] == STF and TASKS[0]['created_by'] == SUP, 'task saved with assignee and creator')
            check(await ow.locator('.atask.late').count() == 1, 'overdue task is marked')
            await co.close()
            # staff sees and moves their task
            cs, st = await login('s@x.com', 390)
            check('مهمة عليك' in await st.inner_text('.adm'), 'staff home alerts: a task is on you')
            await st.select_option('#admnav', 'team'); await st.wait_for_timeout(800)
            await st.select_option('[data-tst="1"]', 'doing'); await st.wait_for_timeout(700)
            check(TASKS[0]['status'] == 'doing', 'staff changes the status of their task')
            ov = await st.evaluate('document.documentElement.scrollWidth-innerWidth')
            check(ov <= 1, f'team page fits a phone ({ov}px overflow)')
            await cs.close()
            # ---- marketing staff with review: a discount code and a notice become drafts too
            cm, mk = await login('m@x.com')
            await mk.click('[data-t=discounts]'); await mk.wait_for_timeout(500)
            await mk.fill('#admdcf [name=code]', 'EID50'); await mk.fill('#admdcf [name=value]', '50'); await mk.click('#admdcf button[type=submit]'); await mk.wait_for_timeout(900)
            rk = [k for k in DOCS if k.startswith('draft/r')]
            check(not DISC and len(rk) == 1 and DOCS[rk[0]]['method'] == 'POST' and 'EID50' in DOCS[rk[0]]['body'], f'approval for all sections: a discount code waits for approval ({rk})')
            await mk.click('[data-t=home]'); await mk.wait_for_timeout(400)
            check('أكواد الخصم' in await mk.inner_text('.adm') and 'تنتظر' in await mk.inner_text('.adm'), 'staff home lists their pending edits')
            await cm.close()
            co, ow = await login('o@x.com')
            await ow.click('[data-t=approve]'); await ow.wait_for_timeout(400)
            check('EID50' in await ow.inner_text('.adm'), 'approval page shows the code details')
            await ow.click('[data-do=dapok]'); await ow.wait_for_timeout(900)
            check(DISC and DISC[0].get('code') == 'EID50' and not [k for k in DOCS if k.startswith('draft/')], 'approving replays the discount as the owner')
            # log by person
            await ow.click('[data-t=team]'); await ow.wait_for_timeout(600)
            await ow.click('.atm[data-email="s@x.com"]'); await ow.wait_for_timeout(500)
            n = await ow.locator('.alog li').count(); v = await ow.input_value('#admlby'); txt = await ow.inner_text('.adm')
            check(v == 's@x.com' and n >= 2 and 'm@x.com' not in await ow.inner_text('.alog'), f'clicking a member opens the log filtered to their work ({v}, {n})')
            check('شغل' in txt and 'عملية' in txt, 'log shows a summary of that person\'s work')
            await ow.select_option('#admlby', ''); await ow.wait_for_timeout(300)
            check(await ow.locator('.alog li').count() > n, 'clearing the person filter shows everyone again')
            await co.close()
            await b.close()
            check(not errs, f'no page errors ({errs[:2]})')
    finally:
        srv.terminate()
    print('FAILS: ' + ('none' if not fails else str(len(fails))))
asyncio.run(run())
