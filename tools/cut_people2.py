#!/usr/bin/env python3
# (8.3.1, owner) the repainted, rougher cast (tools/people_src/cast2_*.webp, made from docs/CAST_PROMPTS.md) cut into
# assets/people/raw2/<name>.png: the flat grey ground is flooded away from the sheet's edge, each figure is one connected
# piece (the names under them are small pieces and dropped), its edge feathered. Grading and edits happen after this
# (tools/finish_people.py). Run: python3 tools/cut_people2.py
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '..', 'assets', 'people', 'raw2'); os.makedirs(OUT, exist_ok=True)
SHEETS = [('cast2_main.webp', ['margaret', 'tomas', 'kade', 'ellis', 'june', 'pryce', 'keeper'], 3.6), ('cast2_more.webp', ['ossie', 'dave2', 'mother', 'crew', 'hunter', 'student'], 3.6), ('cast2_crab.webp', ['crab'], 5)]
for fn, names, tol in SHEETS:
    im = Image.open(os.path.join(D, 'people_src', fn)).convert('RGB'); a = np.asarray(im).astype(np.int16); H, W = a.shape[:2]
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[:, :6].reshape(-1, 3)]), 0)
    near = (np.abs(a - bg).sum(-1) < tol * 1.7).astype(np.uint8) * 255      # looks like the ground
    m = Image.fromarray(near); m = m.filter(ImageFilter.MedianFilter(3))    # the ground's paper grain is not figure
    for seed in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 2), (W // 2, H - 2), (2, H // 2), (W - 3, H // 2)]:
        if m.getpixel(seed) == 255: ImageDraw.floodfill(m, seed, 128)
    fg = (np.asarray(m) != 128)                                             # everything the flood did not reach
    lab = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9)); boxes = []; n = 0  # opened: specks and the lettering go
    la = np.asarray(lab).copy()
    ys, xs = np.nonzero(la == 255)
    while len(ys):
        n += 1; ImageDraw.floodfill(lab, (int(xs[0]), int(ys[0])), n); la = np.asarray(lab); yy, xx = np.nonzero(la == n)
        if len(yy) > 9000: boxes.append((len(yy), n, max(0, xx.min() - 8), max(0, yy.min() - 8), min(W, xx.max() + 9), min(H, yy.max() + 9)))
        ys, xs = np.nonzero(la == 255)
        if n > 120: break
    boxes = [b[1:] for b in sorted(boxes, reverse=True)[:len(names)]]  # the figures are the largest pieces
    rows = sorted(boxes, key=lambda b: (round(b[2] / (H / 2.2)), b[1])); assert len(rows) == len(names), (fn, len(rows))
    for name, (k, x0, y0, x1, y1) in zip(names, rows):
        grow = np.asarray(Image.fromarray(((la[y0:y1, x0:x1] == k) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 0   # the opened piece, grown back to take its own wisps of hair
        al = Image.fromarray(((fg[y0:y1, x0:x1] & grow) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        al = np.clip((np.asarray(al).astype(np.float32) - 70) / 150, 0, 1)   # pulled in a hair, so no grey fringe
        cnt = (al > 0.5).sum(1); half = len(cnt) // 2; thin = np.nonzero(cnt[half:] < cnt[half:].max() * 0.3)[0]; foot = half + int(thin[0]) if len(thin) else len(cnt); al[foot:] = 0   # nothing under the bust (the name printed there is a thin row; the bust is wide)
        out = np.dstack([np.asarray(im)[y0:y1, x0:x1], (al * 255).astype(np.uint8)]); Image.fromarray(out, 'RGBA').save(os.path.join(OUT, name + '.png')); print(name, x1 - x0, y1 - y0)
