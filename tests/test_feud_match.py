"""كل جواب في «وش قالوا الناس؟» (وكل صيغة بديلة له) لازم ينطابق مع خانته هو، مو خانة ثانية."""
import asyncio, subprocess, sys, time, json
from playwright.async_api import async_playwright
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAUNCH = {'executable_path': os.environ['CHROME'], 'args': ['--no-sandbox']} if os.environ.get('CHROME') else {}
HOOK = r"""
window.__fdcheck=()=>{const out=[],seen=new Set();let n=0,qs=0;
 const lists=[];CATS.forEach(c=>{(c.q||[]).forEach((q,i)=>lists.push([c.id+'#'+i,q]));(c.pool||[]).forEach((q,i)=>lists.push([c.id+'@'+i,q]));});
 lists.forEach(([id,q])=>{const L=fdAns(q);if(!L.length)return;const key=JSON.stringify(L);if(seen.has(key))return;seen.add(key);qs++;
  L.forEach((a,j)=>{[a[0]].concat(a[2]?String(a[2]).split(/\s*\/\s*/):[]).forEach(tx=>{if(!tx)return;n++;const g=fdMatch(tx,L);
   if(g!==j)out.push({id,q:String(q[0]).slice(0,60),said:tx,want:a[0],got:g<0?'(no match)':L[g][0]});});});});
 return {qs,n,out};};
"""
async def run():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8813', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(.8)
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(**LAUNCH); c = await b.new_context()
            await c.route('**/fonts.googleapis.com/**', lambda r: r.abort())
            await c.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='[]'))
            async def inject(route):
                resp = await route.fetch(); html = await resp.text()
                i = html.rindex('</script>'); i = html.rindex('}', 0, i)
                await route.fulfill(response=resp, body=html[:i] + HOOK + html[i:])
            await c.route('**/index.html', inject)
            pg = await c.new_page(); await pg.goto('http://127.0.0.1:8813/index.html'); await pg.wait_for_timeout(800)
            r = await pg.evaluate('window.__fdcheck()')
            print(f"feud questions {r['qs']}, answers+alternatives tested {r['n']}, mismatches {len(r['out'])}")
            for x in r['out']: print('FAIL', json.dumps(x, ensure_ascii=False))
            print('PASS' if r['qs'] >= 50 else 'FAIL', 'feud questions found')
            print('FAILS:', 'none' if not r['out'] and r['qs'] >= 50 else len(r['out']))
            if r['out'] or r['qs'] < 50: sys.exit(1)
            await b.close()
    finally:
        srv.terminate()
asyncio.run(run())
