# v55: fallbacks for Safari < 16.2 (no color-mix). Before every declaration that uses color-mix(),
# insert the same declaration with each mix replaced by its dominant colour. New browsers use the
# color-mix line that follows; old Safari drops it and keeps the fallback.
import re
def _split_top(s):
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return [x.strip() for x in out]
def _dominant(args):
    parts = _split_top(args)
    if len(parts) < 3: return None
    def cp(x):
        m = re.search(r'\s(-?[\d.]+)%\s*$', x)
        return (x[:m.start()].strip(), float(m.group(1))) if m else (x.strip(), None)
    (a, pa), (b, pb) = cp(parts[1]), cp(parts[2])
    if pa is None and pb is None: pa = 50
    if pa is None: pa = 100 - pb
    return a if pa >= 50 else b
def _resolve(v):
    for _ in range(20):
        i = v.rfind('color-mix(')
        if i < 0: return v
        j, depth = i + len('color-mix('), 1
        while j < len(v) and depth:
            depth += {'(': 1, ')': -1}.get(v[j], 0); j += 1
        dom = _dominant(v[i + len('color-mix('):j - 1])
        if dom is None: return None
        v = v[:i] + dom + v[j:]
    return None
def add_fallbacks(css):
    res, cur, par, n = [], '', 0, 0
    for ch in css:
        if ch == '(': par += 1
        elif ch == ')': par -= 1
        if par == 0 and ch in ';{}':
            if ch in ';}' and 'color-mix(' in cur and ':' in cur:
                prop, val = cur.split(':', 1)
                fb = _resolve(val)
                if fb is not None and prop.strip() and not prop.strip().startswith('--'):
                    imp = ''
                    res.append(prop + ':' + fb + ';'); n += 1
            res.append(cur + ch); cur = ''
        else:
            cur += ch
    res.append(cur)
    return ''.join(res), n
