# (9.2.0) The dark pass for painted metal in the canvas painters: every olive (a dull green-grey or khaki) in the given
# lines moved to the talk plate's warm grey at the same lightness (metal stays metal: no blue-black here, that is for
# boards). Light bone colours are left alone. Usage: python3 tools/deep_metal.py file.js[:from-to] ...
import re, sys
def lum(r, g, b): return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
def olive(r, g, b): return g > b + 8 and g >= r - 8 and lum(r, g, b) < 0.62 and max(r, g, b) - min(r, g, b) < 110
def warm(r, g, b):
    cast = (1.04, 1.0, 0.93); k = lum(r, g, b) / lum(*(255 * c for c in cast)) * 255
    return tuple(max(0, min(255, round(c * k))) for c in cast)
def fix(t):
    n = [0]
    def hx(m):
        h = m.group(1); c = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        if not olive(*c): return m.group(0)
        n[0] += 1; return '#%02x%02x%02x' % warm(*c)
    def rg(m):
        c = tuple(map(int, m.group(2, 3, 4)))
        if not olive(*c): return m.group(0)
        n[0] += 1; w = warm(*c); return f'{m.group(1)}({w[0]},{w[1]},{w[2]}'
    t = re.sub(r'#([0-9a-fA-F]{6})\b', hx, t); t = re.sub(r'(rgba?)\((\d+),\s*(\d+),\s*(\d+)', rg, t); return t, n[0]
for arg in sys.argv[1:]:
    p, _, rng = arg.partition(':'); L = open(p).read().split('\n'); a, b = (map(int, rng.split('-')) if rng else (1, len(L)))
    tot = 0
    for i in range(a - 1, min(b, len(L))): L[i], k = fix(L[i]); tot += k
    open(p, 'w').write('\n'.join(L)); print(p, rng or 'all', tot, 'colours moved')
