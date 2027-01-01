# (10.8.0) The pass for brass and gold left in the canvas painters (the pass of 1 January 2027: "gold, brass and orange on
# items"; CLAUDE.md: olive, bronze and brass are retired, and yellow and gold read the same on a phone). Every colour
# whose hue is a yellow-brown (28 to 52 degrees) with real strength is brought most of the way to the kit's warm grey
# worn steel at the same lightness: a trace of its warmth is kept, so old brass still reads as a different metal from
# steel, but nothing reads as gold. The twin of tools/deep_metal.py. Usage: python3 tools/brass_metal.py file.js[:from-to] ...
import re, sys, colorsys
KEEP = 0.22  # how much of the colour's own strength is left
def brass(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return 28 / 360 <= h <= 52 / 360 and s > 0.3 and 0.1 < l < 0.86
def grey(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    r2, g2, b2 = colorsys.hls_to_rgb(34 / 360, l, min(s, 0.55) * KEEP)
    return tuple(max(0, min(255, round(c * 255))) for c in (r2, g2, b2))
def fix(t):
    n = [0]
    def hx(m):
        h = m.group(1); c = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        if not brass(*c): return m.group(0)
        n[0] += 1; return '#%02x%02x%02x' % grey(*c)
    def rg(m):
        c = tuple(map(int, m.group(2, 3, 4)))
        if not brass(*c): return m.group(0)
        n[0] += 1; w = grey(*c); return f'{m.group(1)}({w[0]},{m.group(5)}{w[1]},{m.group(5)}{w[2]}'
    t = re.sub(r'#([0-9a-fA-F]{6})\b', hx, t); t = re.sub(r'(rgba?)\((\d+),(\s*)(\d+),\s*(\d+)', lambda m: rg2(m, n), t); return t, n[0]
def rg2(m, n):
    c = (int(m.group(2)), int(m.group(4)), int(m.group(5)))
    if not brass(*c): return m.group(0)
    n[0] += 1; w = grey(*c); sp = m.group(3); return f'{m.group(1)}({w[0]},{sp}{w[1]},{sp}{w[2]}'
for arg in sys.argv[1:]:
    p, _, rng = arg.partition(':'); L = open(p).read().split('\n'); a, b = (map(int, rng.split('-')) if rng else (1, len(L)))
    tot = 0
    for i in range(a - 1, min(b, len(L))): L[i], k = fix(L[i]); tot += k
    open(p, 'w').write('\n'.join(L)); print(p, rng or 'all', tot, 'colours moved')
