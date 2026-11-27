# يولّد style_v19a.css: يحوّل الألوان الثابتة في طبقات CSS القديمة لألوان نيون QAtch.
# قواعد @media (prefers-color-scheme:dark) تنطبق دايماً (اللعبة داكنة دايماً).
# شغّله بعد أي تعديل على الطبقات القديمة: python3 gen_neon.py
import re
FILES=['style_v3.css','style_v4.css','style_v5.css','style_v6.css','style_v7.css','style_v8.css','style_v10.css','style_v17.css','style_v18.css']
TEXT={ # color:
 '#0A2523':'#FFFFFF','#14281F':'#FFFFFF','#2A1700':'#0E0B1F','#3A1203':'#0E0B1F','#3B524E':'#BDB6E0','#43585A':'#A49CCB','#4B5F55':'#BDB6E0',
 '#F4F1EA':'#FFFFFF','#A6BDB8':'#BDB6E0','#A3C6B6':'#BDB6E0','#C9D8D4':'#D8D3F0','#0E7C72':'#29E3FF','#9A2820':'#FF8A8A','#FFB4AE':'#FF9DA0',
 '#F2B456':'#29E3FF','#D98A1F':'#29E3FF','#0B5F58':'#29E3FF','#0B8278':'#29E3FF','#0E5C55':'#29E3FF','#C99A2E':'#FFD23F','#C98A12':'#FFD23F',
 '#6B7A78':'#A49CCB','#C0392B':'#FF6B6B','#C23B3B':'#FF6B6B','#111':'#FFFFFF','#0B2A27':'#FFFFFF','#24584A':'#BDB6E0',
}
BG={ # background, border, shadow, outline, fill, stroke
 '#FFF':'#1A1533','#FFFFFF':'#1A1533','#FBFDFC':'#1A1533','#FFF4DE':'#1A1533','#EEE8D8':'#2A2350','#D9D0B8':'#2A2350',
 '#0E3532':'#1A1533','#155049':'#2A2350','#0B3430':'#221B44','#082724':'#17123A','#061514':'#0E0B1F','#020C0B':'#09071A','#0D2F2C':'#17123A',
 '#0B3A2D':'#0E0B1F','#072319':'#09071A','#143A2C':'#1A1533','#0F2D22':'#17123A','#0B2219':'#0E0B1F','#24584A':'#2A2350',
 '#0B5F58':'#3A3270','#0B8278':'#29E3FF','#25B3A3':'#29E3FF','#0E5C55':'#3A3270',
 '#F2B456':'#9AF4FF','#D98A1F':'#29E3FF','#FFD48A':'#9AF4FF','#FFE3A8':'#CFFAFF','#F2C35B':'#9AF4FF','#C99A2E':'#29E3FF','#C98A12':'#29E3FF',
 '#FF8A3D':'#29E3FF','#FF5A1F':'#29E3FF','#FFB070':'#9AF4FF','#FFD23D':'#9AF4FF',
 '#9A2820':'#FF6B6B','#FF7A70':'#FF6B6B','#E5484D':'#FF6B6B','#C0392B':'#FF6B6B',
 '#0A2523':'#0E0B1F','#6B7A78':'#A49CCB',
}
HEX=re.compile(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b')
def norm(h):
    h=h.upper()
    return h
def mapdecl(d,allofit):
    if ':' not in d: return None
    prop,val=d.split(':',1); p=prop.strip().lower()
    if p.startswith('--'): return None
    if 'mask' in p: return None
    table=TEXT if p in ('color','-webkit-text-fill-color','caret-color','text-decoration-color') else BG
    changed=False
    def sub(m):
        nonlocal changed
        k=norm(m.group(0))
        if k in table: changed=True; return table[k]
        return m.group(0)
    nv=HEX.sub(sub,val)
    def subr(m):
        nonlocal changed
        r,g,b,a=int(m.group(1)),int(m.group(2)),int(m.group(3)),m.group(4)
        key=(r,g,b)
        if table is TEXT:
            t={(10,37,35):(255,255,255),(8,33,31):(255,255,255)}.get(key)
        else:
            t={(10,37,35):(255,255,255),(8,33,31):(9,7,22),(244,250,248):(26,21,51),(16,44,41):(26,21,51),(2,12,11):(9,7,22),(10,60,55):(0,0,0),(13,47,44):(23,18,58),(6,21,20):(14,11,31)}.get(key)
            if key==(255,255,255) and p.startswith('background') and float(a)>=.5: t=(26,21,51)
        if not t: return m.group(0)
        changed=True; return 'rgba(%d,%d,%d,%s)'%(t[0],t[1],t[2],a)
    nv=re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)',subr,nv)
    if changed or allofit: return prop.strip()+':'+nv.strip()
    return None
def rules(css):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    i=0;n=len(css)
    while i<n:
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip()
        if head.startswith('@'):
            depth=1;k=j+1
            while k<n and depth:
                if css[k]=='{': depth+=1
                elif css[k]=='}': depth-=1
                k+=1
            yield ('media',head,css[j+1:k-1]); i=k
        else:
            k=css.find('}',j); yield ('rule',head,css[j+1:k]); i=k+1
out=['/* مولّد تلقائياً من gen_neon.py: لا تعدّله بيدك */']
def emit(sel,body,allofit,wrap=None):
    if sel.strip().startswith(':root') or 'printing' in sel or '@font-face' in sel or 'keyframes' in sel: return
    decls=[x for x in (mapdecl(d,allofit) for d in body.split(';')) if x]
    if not decls: return
    r=sel+'{'+';'.join(decls)+'}'
    out.append(wrap+'{'+r+'}' if wrap else r)
for f in FILES:
    for kind,head,body in rules(open(f,encoding='utf-8').read()):
        if kind=='rule': emit(head,body,False)
        else:
            if 'keyframes' in head or 'font-face' in head or head.startswith('@supports') and 'clip' in head: continue
            dark='prefers-color-scheme' in head and 'dark' in head
            light='prefers-color-scheme' in head and 'light' in head
            if light: continue
            for k2,h2,b2 in rules(body):
                if k2!='rule': continue
                if dark: emit(h2,b2,True)
                else: emit(h2,b2,False,head)
open('style_v19a.css','w',encoding='utf-8').write('\n'.join(out)+'\n')
print(len(out),'rules')
