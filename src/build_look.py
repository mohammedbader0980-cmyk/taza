#!/usr/bin/env python3
"""نسخة تجربة من اللعبة الكاملة بالشكل «الرمّاني»: يقرا index.html المبني ويكتب look/index.html. ما يغيّر الأصل."""
import re, pathlib
SRC=pathlib.Path(__file__).resolve().parent;ROOT=SRC.parent;OUT=ROOT/'look'
h=(ROOT/'index.html').read_text(encoding='utf-8')
h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n','',h)
i=h.index('<style>');j=h.index('</style>',i);css=h[i+7:j]
k=h.index('<script>\n',j);l=h.rindex('</script>');js=h[k+9:l]
MAP={'0E0B1F':'6F1F34','120E2A':'6B1D31','151033':'66192C','1A1442':'5F172A','1A1533':'4E1324','17123A':'571528','14112A':'4A1020','14102E':'4E1324','221B44':'641A30','2A2350':'7D2740','2A1F5C':'7D2740','3A3270':'963049','09071A':'2B0A14',
'BDB6E0':'F0C6C6','A49CCB':'E2B0B2','D8D3F0':'F8DEDC','E6E1FF':'FBE9E6','8F87BD':'D6A2A6','8F88BC':'D6A2A6','9A93C0':'D6A2A6',
'29E3FF':'FFD798','9AF4FF':'FFE9C4','CFFAFF':'FFF3DF','5CEBFF':'FFE2B0','FF3FA4':'D9485F','C23CF0':'C14A55','FF7BC2':'FFA59C','FFB0DA':'FFC9C0','B69CFF':'FFC9A0'}
RGB={'41,227,255':'255,215,152','255,63,164':'217,72,95','14,11,31':'78,19,36','26,21,51':'78,19,36','9,7,22':'43,10,20','23,18,58':'82,21,40'}
DARK={'0E0B1F','1A1533','14112A','09071A'}
def recolor(s):
    def f(m):
        c=m.group(1).upper()
        if c in DARK:
            p=re.search(r'([\w-]+)\s*:[^:;{}]*$',s[max(0,m.start()-90):m.start()])
            if p and p.group(1) in ('color','fill','caret-color','--ink2'): return '#2B0C12'
        return '#'+MAP[c] if c in MAP else m.group(0)
    s=re.sub(r'#([0-9a-fA-F]{6})\b',f,s)
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),',lambda m:'rgba('+RGB.get(','.join(m.groups()),','.join(m.groups()))+',',s)
css=recolor(css);js=recolor(js)
# أي كحلي أو بنفسجي باقي في الستايل يتحول رمّاني بنفس الغمق
import colorsys
def warm(m):
    x=m.group(1);r,g,b=[int(x[i:i+2],16)/255 for i in (0,2,4)];hu,li,sa=colorsys.rgb_to_hls(r,g,b)
    if not(225/360<=hu<=300/360 and sa>.12): return m.group(0)
    q=colorsys.hls_to_rgb(343/360,li,min(sa,.6));return '#%02X%02X%02X'%tuple(round(v*255) for v in q)
css=re.sub(r'#([0-9a-fA-F]{6})\b',warm,css)
def r(a,b,n=1):
    global js
    assert a in js,a[:80]
    js=js.replace(a,b) if n==0 else js.replace(a,b,n)
r('window.claude','window.__noc',0)
r("tcs=i=>'--tc:'+TC[i]","tcs=i=>'--tc:'+TC[i]+';--ms:var(--ms'+i+')'")
# الرسومات بدل artOf والويكي القديمة
for fn in ('artOf','wikLoad','wikPaint'): r('function '+fn+'(','function _old_'+fn+'(')
r('<h3 class="lbl"><span class="ic">${icon(c.ic)}</span>','<h3 class="lbl">${artOf(c)}')
r('class="tile" style="--i:${i}" data-act="open"','class="tile v${TIER(q[0])}" style="--i:${i}" data-act="open"')
r('<section class="qhero v3" aria-labelledby="lh">','<section class="qhero v3" aria-labelledby="lh">${lkHero()}')
for g,a in (('taza','taza'),('feud','nas'),('hrf','hrf'),('top','top')): r('data-act="pickgame" data-g="%s"><span class="lart"'%g,'data-act="pickgame" data-g="%s">${lkArt(\'%s\')}<span class="lart"'%(g,a))
r('<nav class="qquick v3"','${lkTonight()}<nav class="qquick v3"')
r('autocomplete="off"></label><input class="pin"','autocomplete="off"></label>${lkPick(i)}<input class="pin"')
r("${TROPHY}<p class=\"tag\">","${w<0||!LK?TROPHY:`<div class=\"endm\">${LK.mas(LKM[w])}</div>`}<p class=\"tag\">")
r("""<div class="acts">${w<0?'<button type="button" class="btn go" data-act="tb">""","""${lkAwards()}<div class="acts">${w<0?'<button type="button" class="btn go" data-act="tb">""")
i0=js.index('const gs=[AIG].concat(');i1=js.index(';',i0)+1
js=js[:i1]+"if(!S.vcats.length&&!S.custom.length)gs.push(gs.shift());"+js[i1:]
for p in ('privacy','terms','refund','pricing'): js=js.replace('href="%s.html'%p,'href="https://qatch1.app/%s.html'%p)
lk=(SRC/'look/look.js').read_text(encoding='utf-8').replace('/*__DRAW__*/',(SRC/'look/draw.js').read_text(encoding='utf-8'))
js=js.rstrip();assert js.endswith('\n}')
js="try{if(!localStorage.getItem('qatch-pass'))localStorage.setItem('qatch-pass',JSON.stringify({until:Date.now()+9e10}));localStorage.setItem('qatch-auth-seen','1')}catch(e){}\n"+js[:-1]+lk+'\nrender();\n}'
body=re.sub(r'<div id="app">.*?</main></div>','<div id="app"></div>',h[j+8:k],flags=re.S)
head=h[:i].replace('#0E0B1F','#6F1F34').replace('<title>QAtch</title>','<title>QAtch الشكل الجديد</title>\n<meta name="claude:search" content="Full playable trial of the QAtch Arabic party trivia game in its new pomegranate look: four games, all categories, team mascots, shop, gifts and daily challenge.">')
head=re.sub(r'<link rel="preload"[^>]*>\n','',head)
OUT.mkdir(exist_ok=True)
(OUT/'index.html').write_text(head+'<style>'+css+(SRC/'look/look.css').read_text(encoding='utf-8')+'</style>'+body+'<script>\n'+js+'\n</script>\n</body>\n</html>\n',encoding='utf-8')
(OUT/'check.js').write_text(js,encoding='utf-8')
print('wrote look/index.html')
