# (9.2.0, owner) The dark pass's colours: every olive in the stylesheets (a dull green-grey or khaki: green above blue,
# little saturation) moved into the talk plate's palette at the same lightness, so nothing gets harder or easier to read:
# the darks to deep blue-black, the middles to worn warm grey. Saturated greens (a state that means something) are left.
# Usage: python3 tools/deep_recolour.py css/olive.css css/style.css   (it prints what it changed)
import re, sys, colorsys
def lum(r, g, b): return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
def target(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if not (g > b + 6 and g >= r - 8) or s > 0.42: return None                         # only the olives and khakis
    L = lum(r, g, b)
    cast = (0.84, 0.98, 1.22) if L < 0.22 else (1.04, 1.0, 0.93)                         # deep blue-black / warm grey
    k = L / lum(*(255 * c for c in cast)) * 255
    return tuple(max(0, min(255, round(c * k))) for c in cast)
def fix(text):
    n = 0
    def hx(m):
        nonlocal n; h = m.group(1); t = target(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        if not t: return m.group(0)
        n += 1; return '#%02x%02x%02x' % t
    def rg(m):
        nonlocal n; t = target(*map(int, m.group(2, 3, 4)))
        if not t: return m.group(0)
        n += 1; return f'{m.group(1)}({t[0]}, {t[1]}, {t[2]}'
    text = re.sub(r'#([0-9a-fA-F]{6})\b', hx, text)
    text = re.sub(r'(rgba?)\((\d+),\s*(\d+),\s*(\d+)', rg, text)
    return text, n
for p in sys.argv[1:]:
    s = open(p).read(); s2, n = fix(s); open(p, 'w').write(s2); print(p, n, 'colours moved')
