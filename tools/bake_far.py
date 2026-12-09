# (9.24.0) The baked distance pictures per water (the pass's step 6; PLAN_V9_MASTER part 7): far silhouettes in the haze
# of the far seabed (render.js drawFar). The owner turned the far seabed into haze in 9.3.1 ("very blocky and
# cartoon-like... a flat color"), so these are haze too: soft-edged shapes with no outline, a little darker than the
# water, fading toward their feet, only in the lit waters (deeper, the far is lost in the dark and nothing would show).
#   shelf    (about 40-250 m): coral heads of many sizes, sea fans standing edge-on and face-on, low rock outcrops
#   twilight (about 200-700 m): leaning pinnacles, broken spires, long sea whips, a few stalked sponges
# Each a strip 2048 x 360 that tiles sideways (shapes that cross the right edge come round on the left), white in alpha:
# render.js tints it to the water. Usage: python3 tools/bake_far.py -> assets/far/shelf.png, twilight.png
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'assets/far'; os.makedirs(OUT, exist_ok=True)
W, H, S = 2048, 360, 2

def strip(seed, make):
    rng = np.random.default_rng(seed)
    im = Image.new('L', (W * S, H * S), 0); d = ImageDraw.Draw(im)
    def poly(pts, v=255):
        for ox in (-W * S, 0, W * S): d.polygon([(x + ox, y) for x, y in pts], fill=v)
    def line(pts, w, v=255):
        for ox in (-W * S, 0, W * S): d.line([(x + ox, y) for x, y in pts], fill=v, width=max(1, int(w)), joint='curve')
    make(rng, poly, line)
    im = im.filter(ImageFilter.GaussianBlur(2.2 * S)).resize((W, H), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    yy = np.mgrid[0:H, 0:W][0] / H
    a = a * (0.55 + 0.45 * np.clip((0.95 - yy) / 0.5, 0, 1))          # their feet lost in the haze
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = 255; out[..., 3] = np.clip(a * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def blob(rng, cx, base, w, h, n=28):
    pts = []
    for i in range(n + 1):
        t = i / n * math.pi; r = 1 + 0.12 * math.sin(t * 5 + rng.uniform(0, 6)) + 0.06 * rng.normal()
        pts.append((cx + math.cos(t) * w * r, base - math.sin(t) * h * r))
    return pts

def shelf(rng, poly, line):
    base = H * S * 0.98
    x = 0
    while x < W * S:
        kind = rng.random()
        if kind < 0.55:   # a coral head: a low dome with lumps
            w = rng.uniform(30, 110) * S; h = w * rng.uniform(0.45, 0.8); poly(blob(rng, x, base, w, h))
            for _ in range(rng.integers(1, 4)): ww = w * rng.uniform(0.25, 0.45); poly(blob(rng, x + rng.uniform(-w, w) * 0.6, base - h * rng.uniform(0.3, 0.7), ww, ww * 0.7))
        elif kind < 0.8:  # a sea fan: a stem and a spread of branches
            hgt = rng.uniform(60, 150) * S; stem = [(x, base), (x + rng.normal(0, 6) * S, base - hgt * 0.3)]; line(stem, 4 * S)
            for b in range(rng.integers(9, 16)):
                a = -math.pi / 2 + rng.uniform(-0.9, 0.9); L = hgt * rng.uniform(0.5, 0.75); sx, sy = stem[-1]
                line([(sx, sy), (sx + math.cos(a) * L * 0.5 + rng.normal(0, 4) * S, sy + math.sin(a) * L * 0.5), (sx + math.cos(a) * L, sy + math.sin(a) * L)], 2.2 * S)
        else:             # a low outcrop of rock
            w = rng.uniform(80, 200) * S; h = rng.uniform(25, 60) * S
            pts = [(x - w, base)] + [(x - w + w * 2 * i / 7 + rng.normal(0, 8) * S, base - h * (0.5 + 0.5 * math.sin(i / 7 * math.pi)) * rng.uniform(0.7, 1.15)) for i in range(8)] + [(x + w, base)]
            poly(pts)
        x += rng.uniform(40, 150) * S

def twilight(rng, poly, line):
    base = H * S * 0.98
    x = 0
    while x < W * S:
        kind = rng.random()
        if kind < 0.45:   # a pinnacle, leaning, its sides wandering and broken, its top snapped off
            w = rng.uniform(20, 55) * S; h = rng.uniform(140, 320) * S; lean = rng.normal(0, 0.12) * h; n = 16
            left, right = [], []
            for i in range(n + 1):
                q = i / n; ww = w * (1 - 0.75 * q) * (1 + 0.12 * rng.normal()) ; y = base - h * q; lx = x + lean * q
                left.append((lx - ww + rng.normal(0, 2.5) * S, y)); right.append((lx + ww + rng.normal(0, 2.5) * S, y))
            top = [(right[-1][0] - w * 0.1, right[-1][1] + rng.uniform(4, 16) * S), (left[-1][0] + w * 0.15, left[-1][1] - rng.uniform(0, 8) * S)]
            poly(left + top + right[::-1])
        elif kind < 0.75: # sea whips: long thin stems, a gentle curve
            for _ in range(rng.integers(2, 5)):
                h = rng.uniform(120, 260) * S; bend = rng.normal(0, 30) * S; ox = rng.normal(0, 14) * S
                line([(x + ox, base), (x + ox + bend * 0.3, base - h * 0.5), (x + ox + bend, base - h)], 2.4 * S)
        else:             # a stalked sponge: a thin stalk, a cup
            h = rng.uniform(60, 130) * S; line([(x, base), (x + rng.normal(0, 4) * S, base - h)], 3 * S)
            cw = rng.uniform(12, 24) * S; vase = []
            for i in range(13): q = i / 12; r = cw * (0.25 + 0.75 * math.sin(q * math.pi * 0.62)); vase.append((x - r, base - h - cw * 1.6 * q))
            poly(vase + [(x + px2 - x and (2 * x - px2), py2) for px2, py2 in vase[::-1]])   # a vase, its lip rounded
        x += rng.uniform(70, 200) * S

if __name__ == '__main__':
    strip(31, shelf).save(f'{OUT}/shelf.png', optimize=True)
    strip(47, twilight).save(f'{OUT}/twilight.png', optimize=True)
    print('far strips baked')
