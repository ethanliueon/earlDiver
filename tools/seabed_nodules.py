#!/usr/bin/env python3
"""(7.33.0, owner, with a photograph of a nodule field: "polymetallic nodules ... as the basis where it would otherwise
be bare") The abyssal plain's ground: pale silt strewn with dark manganese nodules, in dense drifts with bare lanes
between them. One seamless 512 px tile (3.2 m), near white where the silt is so it shades the floor's own colour by
multiplying, as the graded textures do (tools/seabed_grades.py). Nodules are drawn larger than life (10-35 cm; real ones
are fist-sized and would be a pixel from the sub): each an uneven lump of two to four rounds, nearly black, its top
faintly lit, a soft shadow on the silt under it.

    python3 tools/seabed_nodules.py        -> assets/textures/seabed_nod.png
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N = 512
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, '..', 'assets', 'textures')
rng = np.random.default_rng(733)

def tile_noise(scale):
    g = rng.random((N // scale, N // scale)).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC)
    a = np.asarray(im, np.float32) / 255
    return (a + np.roll(a, N // 2, 0) + np.roll(a, N // 2, 1)) / 3

silt = 0.90 + 0.06 * (tile_noise(8) - 0.5) + 0.05 * (tile_noise(64) - 0.5) + 0.03 * (rng.random((N, N)).astype(np.float32) - 0.5)
dens = tile_noise(128); dens = (dens - dens.min()) / (dens.max() - dens.min())
S = 3; big = Image.new('L', (N * S, N * S), 0); sh = Image.new('L', (N * S, N * S), 0); hi = Image.new('L', (N * S, N * S), 0)
db, ds, dh = ImageDraw.Draw(big), ImageDraw.Draw(sh), ImageDraw.Draw(hi)
placed = []
for _ in range(2600):
    x, y = rng.random() * N, rng.random() * N
    if rng.random() > max(0.0, dens[int(y) % N, int(x) % N] * 1.7 - 0.45): continue
    r = 6 + rng.random() ** 1.7 * 22
    if any((x - px) ** 2 + (y - py) ** 2 < ((r + pr) * 0.62) ** 2 for px, py, pr in placed[-260:]): continue
    placed.append((x, y, r))
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            cx, cy = (x + ox) * S, (y + oy) * S
            if cx < -90 or cy < -90 or cx > N * S + 90 or cy > N * S + 90: continue
            lobes = [(cx + (rng.random() - 0.5) * r * S * 0.7, cy + (rng.random() - 0.5) * r * S * 0.5, r * S * (0.55 + rng.random() * 0.4)) for _ in range(int(2 + rng.random() * 3))]
            for lx, ly, lr in lobes:
                ds.ellipse([lx - lr * 1.05, ly - lr * 0.45 + lr * 0.5, lx + lr * 1.15, ly + lr * 0.95], fill=150)
            for lx, ly, lr in lobes:
                db.ellipse([lx - lr, ly - lr * 0.8, lx + lr, ly + lr * 0.8], fill=255)
                dh.ellipse([lx - lr * 0.6, ly - lr * 0.72, lx + lr * 0.5, ly - lr * 0.2], fill=255)
big = np.asarray(big.resize((N, N), Image.LANCZOS), np.float32) / 255
sh = np.asarray(sh.filter(ImageFilter.GaussianBlur(5 * S)).resize((N, N), Image.LANCZOS), np.float32) / 255
hi = np.asarray(hi.filter(ImageFilter.GaussianBlur(2.2 * S)).resize((N, N), Image.LANCZOS), np.float32) / 255
rough = 0.5 + 0.5 * (rng.random((N, N)).astype(np.float32) - 0.5)
nod = 0.19 + 0.09 * hi + 0.16 * (rough - 0.5) + 0.05 * (tile_noise(4) - 0.5)
out = silt * (1 - 0.42 * sh) * (1 - big) + nod * big
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).convert('RGB').save(os.path.join(TEX, 'seabed_nod.png'), optimize=True)
print('seabed_nod.png', len(placed), 'nodules')
