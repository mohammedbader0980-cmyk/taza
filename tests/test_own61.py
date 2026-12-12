# v61: «سوّوا فئتكم» وحدة: كل سؤال نص أو صورة أو فيديو، في نفس الفئة.
import asyncio, os, subprocess, sys, time, tempfile, shutil
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'http://127.0.0.1:8861/index.html'
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
SEEN = "try{localStorage.setItem('taza-tour','1');localStorage.setItem('taza-tour-feud','1');localStorage.setItem('qatch-auth-seen','1');localStorage.setItem('qatch-gopen','*');localStorage.setItem('qatch-setmore','1');localStorage.setItem('qatch-pass',JSON.stringify({until:9999999999999}))}catch(e){}"
def fixtures(d):
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (1600, 1000), (41, 227, 255)); ImageDraw.Draw(im).rectangle([600, 350, 1000, 650], fill=(255, 63, 164)); im.save(os.path.join(d, 'pic.png'))
    v = os.path.join(d, 'clip.mp4')
    if shutil.which('ffmpeg'):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=15', '-t', '4', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', v], check=False)
    return os.path.join(d, 'pic.png'), (v if os.path.exists(v) else None)
async def run():
    tmp = tempfile.mkdtemp(); pic, vid = fixtures(tmp)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8861', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8); errs = []
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
            for vp in [(1280, 800), (390, 844)]:
                c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]})
                await c.add_init_script(SEEN)
                await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
                p = await c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
                await p.goto(BASE); await p.wait_for_timeout(900)
                await p.click('[data-act=pickgame][data-g=taza]'); await p.wait_for_timeout(300); await p.click('[data-act=go]'); await p.wait_for_timeout(400)
                check(await p.locator('#vbox').count() == 0 and await p.locator('#ownbox').count() == 1, f'{vp[0]}: one «سوّوا فئتكم» box, no separate video box')
                await p.click('[data-act=ownnew]'); await p.wait_for_timeout(300)
                check(await p.locator('.vedit [name=vt0]').count() == 3, f'{vp[0]}: each question can be نص / صورة / فيديو')
                await p.fill('#vname', 'شلّتنا')
                # 0,1: text — 2,3: picture — 4,5: video (or text if no ffmpeg)
                for i in (0, 1):
                    await p.fill(f'[data-vq="{i}"]', f'سؤال نص {i+1}؟'); await p.fill(f'[data-va="{i}"]', f'جواب {i+1}')
                for i in (2, 3):
                    await p.check(f'[name=vt{i}][value=pic]'); await p.wait_for_timeout(150)
                    await p.set_input_files(f'[data-pfile="{i}"]', pic); await p.wait_for_timeout(900)
                    await p.fill(f'[data-va="{i}"]', f'صورة {i+1}')
                await p.check('[name=pm3][value=zoom]')
                for i in (4, 5):
                    if vid:
                        await p.check(f'[name=vt{i}][value=vid]'); await p.wait_for_timeout(150)
                        await p.set_input_files(f'[data-vfile="{i}"]', vid); await p.wait_for_timeout(1500)
                        if await p.locator('[data-act=vcutok]').count(): await p.click('[data-act=vcutok]'); await p.wait_for_timeout(200)
                    else:
                        await p.fill(f'[data-vq="{i}"]', 'سؤال؟')
                    await p.fill(f'[data-va="{i}"]', f'مقطع {i+1}')
                imgs = await p.locator('.pprev img').evaluate_all('e=>e.map(x=>x.naturalWidth)')
                check(len(imgs) == 2 and all(w > 0 for w in imgs), f'{vp[0]}: picture previews show ({imgs})')
                check(await p.evaluate("document.querySelector('.vedit').scrollWidth<=innerWidth+1"), f'{vp[0]}: editor has no horizontal overflow')
                await p.click('[data-act=vsave]'); await p.wait_for_timeout(600)
                st = await p.evaluate("(()=>{const S=__qa().S;return {v:S.vcats.map(c=>c.q.map(r=>r[5]?r[5].k:'txt')),c:S.custom.length,p:S.picks}})()")
                kinds = st['v'][0] if st['v'] else []
                check(kinds[:4] == ['txt', 'txt', 'pic', 'pic'] and (not vid or kinds[4:] == ['vid', 'vid']), f'{vp[0]}: one category holds text, pictures and video ({kinds})')
                check(await p.locator('#g-ai .cat').count() == 1 and await p.locator('#g-vid').count() == 0, f'{vp[0]}: shows once in «فئاتكم»')
                # long pictures stay small in storage
                size = await p.evaluate("(()=>new Promise(res=>{const k=__qa().S.vcats[0].q[2][5].v,r=indexedDB.open('taza-media',1);r.onsuccess=()=>{const q=r.result.transaction('clips','readonly').objectStore('clips').get(k);q.onsuccess=()=>res(q.result?q.result.size:0);q.onerror=()=>res(0);};r.onerror=()=>res(0);}))()")
                check(0 < size < 400000, f'{vp[0]}: picture stored shrunk as JPEG ({size} bytes)')
                # play the picture question
                cid = await p.evaluate("__qa().S.vcats[0].id")
                await p.evaluate("(()=>{const S=__qa().S;S.picks=S.picks.filter(x=>x!==S.vcats[0].id);})()")
                for x in ['cars', 'tech', 'sci', 'geo', 'food']:
                    await p.click(f'[data-act=pick][data-id={x}]'); await p.wait_for_timeout(30)
                await p.click(f'[data-act=pick][data-id={cid}]'); await p.wait_for_timeout(100)
                await p.click('[data-act=start]'); await p.wait_for_timeout(300); await p.keyboard.press('Escape'); await p.wait_for_timeout(1500)
                await p.click(f'[data-act=open][data-id={cid}][data-i="3"]'); await p.wait_for_timeout(1200)
                try: await p.wait_for_function("(()=>{const i=document.querySelector('.picst img');return i&&i.complete&&i.naturalWidth>0})()", timeout=4000)
                except Exception: pass
                w = await p.evaluate("(()=>{const i=document.querySelector('.picst img');return i?i.naturalWidth:0})()")
                check(w > 0, f'{vp[0]}: picture question shows its picture ({w})')
                tf = await p.evaluate("(()=>{const f=document.getElementById('fz');return f?f.style.transform:''})()")
                check('scale' in tf, f'{vp[0]}: «مقرّبة وتبعد» zooms the picture ({tf})')
                await c.close()
            await b.close()
    finally:
        srv.terminate(); shutil.rmtree(tmp, ignore_errors=True)
    check(not errs, 'no page errors ' + str(errs[:3]))
    print('FAILS: ' + (' | '.join(fails) if fails else 'none'))
asyncio.run(run())
