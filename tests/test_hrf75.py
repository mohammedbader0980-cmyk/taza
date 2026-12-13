# v75: حروف ما تكون عُمانية بزيادة: حد لأسئلة عُمان في كل لوحة، والأسئلة العامة الجديدة موجودة
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def check(c, m):
    print(('PASS ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
async def run():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None, args=['--no-sandbox'])
        for tz in ['Asia/Muscat', 'Asia/Riyadh']:
            c = await b.new_context(timezone_id=tz); pg = await c.new_page(); await pg.route('https://**', lambda r: r.abort())
            await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(1200)
            r = await pg.evaluate("""(()=>{let mx5=0,mx4=0,mx6=0,tot=0,cells=0;for(let i=0;i<200;i++){for(const [n,lim] of [[4,1],[5,2],[6,2]]){const pl=hfMakePlan(n,1)[0];const c=pl.filter(x=>hfIsOm(x.L,x.k[0])).length;if(n===4)mx4=Math.max(mx4,c);if(n===5)mx5=Math.max(mx5,c);if(n===6)mx6=Math.max(mx6,c);tot+=c;cells+=pl.length;}}
              const H=hrfData().HQ;let n=0;for(const k in H)n+=H[k].length;return {mx4,mx5,mx6,share:tot/cells,n,hasNew:H['ظ'].some(q=>q[1]==='ظلم')&&H['خ'].some(q=>q[1]==='خلاط')};})()""")
            if tz == 'Asia/Muscat':
                check(r['mx4'] <= 1 and r['mx5'] <= 2 and r['mx6'] <= 2, f'Oman player: at most 1 Oman question on 4×4 and 2 on 5×5/6×6 ({r})')
                check(r['share'] < 0.05, f'Oman questions are under 5% of a board ({r["share"]:.3f})')
                check(r['n'] >= 790 and r['hasNew'], f'the new general questions are in (total {r["n"]})')
            else:
                check(r['mx5'] == 0, 'players outside Oman get no Oman questions')
            await c.close()
        await b.close()
    print('FAILS: ' + ('none' if not fails else str(len(fails))))
asyncio.run(run())
