#!/usr/bin/env python3
"""Assemble /home/claude/taza/index.html from the source pieces in this folder."""
import re, pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent / 'index.html'

def read(name):
    return (SRC / name).read_text(encoding='utf-8')

# data: base block plus the new categories, each group's additions placed after that group
data = read('data_base.js')
more = read('data_more.js')
blocks = {}
for part in re.split(r'^//@@', more, flags=re.M):
    part = part.strip()
    if not part:
        continue
    key, body = part.split('\n', 1)
    blocks[key.strip()] = body.strip()

data = data.replace("{k:'an',n:'أنمي',s:''}", "{k:'an',n:'أنمي وكرتون',s:'كل أنمي فئة بروحه'}")
data = data.replace("{k:'fresh',n:'أخبار 2026',s:'تتحدّث مع الأخبار'},", "{k:'fresh',n:'أخبار 2026',s:'تتحدّث مع الأخبار'},{k:'media',n:'صوت ومقاطع',s:'فئات تسمعونها وتشوفونها على الشاشة'},")
assert "k:'media'" in data
for key, anchor in (('gs', "{id:'paper',"), ('ws', "{id:'conan',"), ('an', "{id:'om',")):
    assert data.count(anchor) == 1, anchor
    data = data.replace(anchor, blocks[key].rstrip() + '\n' + anchor)
tail = ']]}\n];'
assert data.rstrip().endswith(tail), data[-40:]
data = data.rstrip()[:-len(tail)] + ']]},\n' + blocks['gen'].rstrip().rstrip(',') + '\n];'

# question pools: extra questions per category, appended after each category's original six
pool_files = sorted(SRC.glob('data_pool_*.js'))
data = data + '\nconst ADDQ={};\n' + '\n'.join(f.read_text(encoding='utf-8').strip() for f in pool_files) + '\nCATS.forEach(c=>{const a=ADDQ[c.id];if(a)c.q=c.q.concat(a);});\n'
# v10: new sections and categories (each file pushes whole categories into CATS)
cat_files = sorted(SRC.glob('data_cats_*.js'))
data = data + '\n'.join(f.read_text(encoding='utf-8').strip() for f in cat_files) + '\n'

# icons: base set plus the new ones
icons = read('icons_base.js').rstrip()
assert icons.endswith("'};"), icons[-20:]
icons = icons[:-2] + ',\n' + read('icons_more.js').strip().rstrip(',') + '};'

css = (SRC.parent / 'fonts' / 'fonts.css').read_text(encoding='utf-8') + '\n' + read('style_v3.css') + '\n' + read('style_v4.css') + '\n' + read('style_v5.css') + '\n' + read('style_v6.css') + '\n' + read('style_v7.css') + '\n' + read('style_v8.css') + '\n' + read('style_v10.css') + '\n' + read('style_v17.css') + '\n' + read('style_v18.css') + '\n' + read('style_v19a.css') + '\n' + read('style_v19.css') + '\n' + read('style_v20.css') + '\n' + read('style_v21.css') + '\n' + read('style_v22.css')
app_src = read('app.js').rstrip()
assert app_src.endswith('\n}'), 'app.js must end with a lone }'
# v54: «حروف» (data + engine) goes inside the app block, before its last }
app_src = app_src[:-1] + read('data_hrf.js').strip() + '\n' + read('hrf.js').strip() + '\n' + read('data_top.js').strip() + '\n' + read('top.js').strip() + '\n' + read('qr.js').strip() + '\n' + read('host.js').strip() + '\n}'
js = app_src.replace('/*__DATA__*/', data).replace('/*__ICONS__*/', icons)
assert '/*__' not in js

head = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0E0B1F">
<title>QAtch</title>
<meta name="description" content="QAtch: ألعاب أسئلة عربية للجمعات العائلية على شاشة وحدة: طازة، وش قالوا الناس؟، حروف، توب 10. أول لعبة مجانية.">
<link rel="preload" href="fonts/changa-arabic-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
'''
# v55 (devices): Android WebView < 140 gives wrong env(safe-area-inset-*) values in edge-to-edge apps;
# Capacitor 8 injects the right ones as --safe-area-inset-*. Prefer them, fall back to env().
import re as _re
css = _re.sub(r'env\((safe-area-inset-(?:top|right|bottom|left))(\s*,[^()]*)?\)', lambda m: 'var(--' + m.group(1) + ',env(' + m.group(1) + (m.group(2) or '') + '))', css)
# v66: hover effects stuck on after a tap on phones. Move :hover selectors of plain
# one-line rules into @media (hover:hover); other selectors in the same list stay as they were.
def _hoverwrap(css):
    out=[];n=0
    for ln in css.split('\n'):
        t=ln.strip()
        if ':hover' in t and not t.startswith('@') and t.count('{')==1 and t.endswith('}') and 'hover:hover' not in t:
            sel,body=t.split('{',1)
            parts=[x for x in sel.split(',')]
            hv=[x for x in parts if ':hover' in x];rest=[x for x in parts if ':hover' not in x]
            ln=(','.join(rest)+'{'+body+'\n' if rest else '')+'@media (hover:hover){'+','.join(hv)+'{'+body+'}';n+=1
        out.append(ln)
    return '\n'.join(out),n
css,_nhv=_hoverwrap(css)
from cssfallback import add_fallbacks
css, _nfb = add_fallbacks(css)
# Safari < 16 has no overflow:clip; hidden still stops sideways scrolling there
css += '\n@supports not (overflow:clip){html,body{overflow-x:hidden}}'
html = head + css.strip() + '\n</style>\n</head>\n<body>\n<div id="app"><main class="wrap seo" style="max-width:720px;margin:0 auto;padding:32px 20px;line-height:1.8">\n<h1>QAtch: ألعاب أسئلة للجمعات العائلية</h1>\n<p>جاري تحميل اللعبة… QAtch لعبة أسئلة عربية تلعبونها على شاشة وحدة (تلفزيون، آيباد، لابتوب أو جوال) بفريقين. أكثر من 280 فئة و5,600 سؤال.</p>\n<h2>الألعاب</h2>\n<ul><li>طازة: لوحة فئات وأسئلة بنقاط 200 و400 و600 ووسائل مساعدة.</li><li>وش قالوا الناس؟ خمّنوا أشهر الأجوبة.</li><li>حروف: لوحة خلايا بالحروف، كل جواب يبدأ بحرف الخلية.</li><li>توب 10: خمّنوا قوائم العشرة الأوائل.</li></ul>\n<p>أول لعبة مجانية والتحدي اليومي مجاني دايمًا. باقات الألعاب تبدأ من 3.99 دولار. <a href="pricing.html">الأسعار</a></p>\n<p><a href="privacy.html#terms">شروط الاستخدام</a> · <a href="privacy.html">سياسة الخصوصية</a> · <a href="privacy.html#refund">سياسة الاسترجاع</a> · <a href="mailto:info@qatch1.app">info@qatch1.app</a></p>\n<div lang="en" dir="ltr"><h2>QAtch: Arabic party trivia games</h2><p>Four trivia games for family gatherings, played by two teams on one shared screen. First game free; game bundles from $3.99 (one-time payments). <a href="pricing.html">Pricing</a> · <a href="privacy.html#terms">Terms</a> · <a href="privacy.html">Privacy</a> · <a href="privacy.html#refund">Refunds</a> · <a href="mailto:info@qatch1.app">Contact</a></p></div>\n</main></div>\n<script>\n' + js.strip() + '\n</script>\n</body>\n</html>\n'
OUT.write_text(html, encoding='utf-8')
# v60: host.html = the same app locked to the host card (no shop, prices or links); the QR points here
(SRC.parent / 'host.html').write_text(html.replace('<script>\n', '<script>\nwindow.HOSTONLY=1;\n', 1).replace('<title>QAtch', '<title>QAtch: بطاقة المقدّم', 1), encoding='utf-8')
(SRC / 'check.js').write_text(js, encoding='utf-8')
print('wrote', OUT, len(html.encode('utf-8')), 'bytes')
