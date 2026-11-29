#!/usr/bin/env python3
"""(7.9.24, owner) The seabed's graded textures: from sand to bare rock in steps, so where the ground steepens the
material changes by small solid patches, never a blend and never a jump. Each a seamless 512 px tile (3.2 m), near
white so it shades the floor's own colour by multiplying, as assets/textures/seabed.png does; the sand of the first
step is that same seabed.png, so the steps belong to it.

  1  sand with a few pebbles          4  packed cobbles, little sand between
  2  sand and gravel                  5  rock, sand caught in its hollows and cracks
  3  gravel and cobbles               6  bare rock, fractured

Stones are drawn as stones are seen from the side half buried: a rounded top lit from above, a shaded underside and a
contact shadow on the sand; rock is broken faces, each lit by its own angle, with dark joints.

    python3 tools/seabed_grades.py        -> assets/textures/seabed_g1.png ... seabed_g6.png
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree

N = 512
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, '..', 'assets', 'textures')
SAND = np.asarray(Image.open(os.path.join(TEX, 'seabed.png')).convert('L'), np.float32) / 255

def pnoise(rng, scale, octaves=3, fall=0.5):
    out = np.zeros((N, N)); amp = 1.0; tot = 0
    for o in range(octaves):
        g = max(2, int(N / scale * 2 ** o)); grid = rng.random((g, g))
        t = np.tile(grid, (3, 3)); img = Image.fromarray((t * 255).astype(np.uint8)).resize((N * 3, N * 3), Image.BICUBIC).crop((N, N, 2 * N, 2 * N))
        out += amp * (np.asarray(img, np.float32) / 255 - 0.5); tot += amp; amp *= fall
    return out / tot

def rock(rng, n):
    """broken rock faces in 0..1 lightness (near white), seamless"""
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    pts = rng.random((n, 2)) * N
    allp = np.concatenate([pts + [dx, dy] for dx in (-N, 0, N) for dy in (-N, 0, N)])
    warp = pnoise(rng, 90, 3) * 26
    q = np.stack([((xx + warp) % N).ravel(), ((yy + warp * 0.7) % N).ravel() * 1.6], 1)
    tree = cKDTree(allp * [1, 1.6]); d, idx = tree.query(q, k=2)
    cell = (idx[:, 0] % n).reshape(N, N); gap = (d[:, 1] - d[:, 0]).reshape(N, N)
    nrm = rng.normal(0, 1, (n, 3)); nrm[:, 2] = np.abs(nrm[:, 2]) * 2 + 1.2; nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
    light = np.array([-0.45, -0.7, 0.55]); light /= np.linalg.norm(light)
    shade = nrm[cell] @ light
    joint = np.clip(1 - gap / 3.0, 0, 1) ** 1.8 * (rng.random(n)[cell] < 0.55)  # (only some edges open as joints; the rest are faces meeting)
    lip = np.clip(np.gradient(gap, axis=0) * 1.5, 0, 1) * np.clip(1 - gap / 8, 0, 1)
    return np.clip(0.64 + 0.22 * shade - 0.30 * joint + 0.06 * lip + pnoise(rng, 8, 3) * 0.12 + pnoise(rng, 40, 3) * 0.10, 0.2, 1.0)

from scipy.ndimage import distance_transform_edt
def stones(img, rng, count, r0, r1, tone=0.62, embed=0.35):
    """half-buried stones, shaded by their own volume: an irregular, slightly angular outline; darker than the sand;
    lit across the top and darkening toward the underside and the edges (its roundness from the distance to its own
    edge), no outline and no shine; a soft contact shadow below on the sand. Wrapped so the tile stays seamless"""
    out = img.copy(); shadow = np.zeros((N, N), np.float32)
    for _ in range(count):
        r = r0 + (r1 - r0) * rng.random() ** 1.6; w = r * (1.0 + rng.random() * 0.8); h = r * (0.55 + rng.random() * 0.35)
        k = 7 + int(rng.random() * 4); ang = np.sort(rng.random(k) * 2 * np.pi); rad = 0.8 + rng.random(k) * 0.35
        bw, bh = int(w * 2.6) + 6, int(h * 2.6) + 6; cxl, cyl = bw / 2, bh / 2
        pts = [(cxl + np.cos(a) * w * q, cyl + min(np.sin(a) * h * q, h * (1 - embed))) for a, q in zip(ang, rad)]
        m = Image.new('L', (bw, bh), 0); ImageDraw.Draw(m).polygon(pts, fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
        if m.max() <= 0: continue
        dist = distance_transform_edt(m > 0.5); dn = np.clip(dist / max(1.0, h * 0.7), 0, 1)
        ys = (np.arange(bh)[:, None] - (cyl - h)) / max(1.0, 2 * h)                       # 0 at the top of the stone, 1 at the bottom
        t = tone + (rng.random() - 0.5) * 0.16
        shade = (t + 0.16 * (0.55 - ys)) * (0.80 + 0.20 * np.sqrt(dn)) + rng.normal(0, 0.015, (bh, bw))
        sm = np.zeros((bh, bw), np.float32); sm[min(bh - 1, int(h * 0.6)):, :] = 0; sm = np.roll(m, int(h * 0.45) + 1, axis=0) * 0.8   # the stone's shadow, a little below it
        x0, y0 = int(rng.random() * N), int(rng.random() * N)
        yi = (np.arange(bh) + y0) % N; xi = (np.arange(bw) + x0) % N
        sub = out[np.ix_(yi, xi)]; out[np.ix_(yi, xi)] = sub * (1 - m) + shade * m
        shadow[np.ix_(yi, xi)] = np.maximum(shadow[np.ix_(yi, xi)], sm * (1 - m))
    sh = np.asarray(Image.fromarray((shadow * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
    return out * (1 - 0.28 * sh)

def save(a, k):
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'L').convert('RGB').save(os.path.join(TEX, f'seabed_g{k}.png'), optimize=True); print('wrote seabed_g%d.png' % k)

rng = np.random.default_rng(79024)
g1 = stones(SAND, rng, 22, 3, 9); save(g1, 1)
g2 = stones(stones(SAND, rng, 260, 1.5, 4.5, 0.78, 0.25), rng, 30, 4, 10); save(g2, 2)
g3 = stones(stones(SAND * 0.97, rng, 220, 2, 5, 0.76), rng, 70, 7, 20); save(g3, 3)
g4 = stones(stones(SAND * 0.93, rng, 120, 3, 7, 0.74), rng, 150, 9, 26, 0.72, 0.2); save(g4, 4)
R = rock(rng, 70)
pockets = np.clip(pnoise(rng, 70, 3) * 4 + 0.15, 0, 1) * np.clip(1 - (R - 0.35) * 1.4, 0, 1)  # sand settles in the low dark hollows
g5 = R * (1 - pockets) + SAND * pockets; g5 = stones(g5, rng, 18, 3, 9, 0.72); save(g5, 5)
g6 = rock(rng, 55); save(g6, 6)
