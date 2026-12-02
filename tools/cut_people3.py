#!/usr/bin/env python3
# (8.3.3, owner) the third pass on three faces (tools/people_src/cast3_main.webp) and their second expressions
# (cast3_alt.webp: Kade with the smile gone, Finn eager, Margaret with her eyes down), three busts a sheet. These sheets'
# ground is not quite flat (it darkens downwards, with a grain), so the ground is measured row by row in the gaps between
# the busts and each bust is whatever stands off it, flooded from its own gap. Out: assets/people/raw2/<name>.png, finished
# afterwards by tools/finish_people.py. Run: python3 tools/cut_people3.py
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', 'assets', 'people', 'raw2')
for fn, names in [('cast3_main.webp', ['kade', 'tomas', 'margaret']), ('cast3_alt.webp', ['kade_b', 'tomas_b', 'margaret_b'])]:
    im = Image.open(os.path.join(D, 'people_src', fn)).convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
    gaps = np.concatenate([a[:, int(W * f) - 12:int(W * f) + 12] for f in (0.318, 0.648, 0.985)], 1)   # columns no bust reaches
    bg = np.median(gaps, 1)[:, None, :]; d = np.abs(a - bg).sum(-1)
    near = Image.fromarray(((d < 16) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    for f in (0.318, 0.648, 0.985, 0.003):
        for yy in (4, H // 2, H - 5):
            if near.getpixel((int(W * f), yy)) == 255: ImageDraw.floodfill(near, (int(W * f), yy), 128)
    fg = np.asarray(near) != 128
    fg = np.asarray(Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))) > 0
    for name, (f0, f1) in zip(names, [(0, 0.318), (0.318, 0.648), (0.648, 1)]):
        x0, x1 = int(W * f0), int(W * f1); m = fg[:, x0:x1]; ys, xs = np.nonzero(m); y0, y1 = ys.min(), ys.max() + 1; xa, xb = xs.min(), xs.max() + 1
        al = Image.fromarray((m[y0:y1, xa:xb] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)); al = np.clip((np.asarray(al).astype(np.float32) - 80) / 140, 0, 1)
        out = np.dstack([np.asarray(im)[y0:y1, x0 + xa:x0 + xb], (al * 255).astype(np.uint8)]); Image.fromarray(out, 'RGBA').save(os.path.join(OUT, name + '.png')); print(name, xb - xa, y1 - y0)
