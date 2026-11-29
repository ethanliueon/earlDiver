#!/usr/bin/env python3
"""(7.9.20, owner) The west headland's rock face, painted once (the game only scales it). From photographs of real sea
cliffs (St Malo's zoned shore, the boulder-footed cliffs of west Cornwall): beds of rock dipping a little, cut by joints
into blocks, each block lit on its upper face and shadowed under its lip; the shore's zones by height: green algae at
the waterline, a scatter of barnacles, the black lichen band just above (Verrucaria), ochre and grey lichens higher, and
dry, weathered stone at the top. Under the water the rock darkens and carries encrusting growth.

A tile 512 px wide (seamless left to right) and 1600 px tall: 40 px a metre, its top row 14 m above the water and its
bottom row 26 m below. Laid in pinned to the world (render.js paintCliff).

    python3 tools/cliff_tex.py            -> assets/textures/cliff_rock.png
"""
import os
import numpy as np
from PIL import Image, ImageFilter

W, H, PPM, TOP = 512, 1600, 40, -14.0
rng = np.random.default_rng(79020)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'textures', 'cliff_rock.png')

def pnoise(sx, sy, octaves=4, fall=0.5):
    """value noise, periodic across the width"""
    out = np.zeros((H, W)); amp = 1.0; tot = 0
    for o in range(octaves):
        gx = max(2, int(W / sx * 2 ** o)); gy = max(2, int(H / sy * 2 ** o))
        grid = rng.random((gy + 1, gx))
        grid = np.concatenate([grid, grid[:, :1]], axis=1)
        img = Image.fromarray((grid * 255).astype(np.uint8)).resize((W + W // gx, H), Image.BICUBIC).crop((0, 0, W, H))
        out += amp * (np.asarray(img, np.float32) / 255 - 0.5); tot += amp; amp *= fall
    return out / tot

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
wy = TOP + yy / PPM  # world depth of each row (negative = above the water)

# ---- broken rock: big angular blocks (a periodic Voronoi, squashed along the beds), each its own tilted face lit by its
# own angle, with soft relief inside it; only between the big blocks a dark recess (a few pixels, soft), never a line
# round every piece ----
from scipy.spatial import cKDTree
def pieces(n, sx, sy, seed, warp):
    r = np.random.default_rng(seed)
    pts = np.stack([r.uniform(0, W, n), r.uniform(-60, H + 60, n)], 1)
    allp = np.concatenate([pts, pts + [W, 0], pts - [W, 0]])
    tree = cKDTree(allp * [1 / sx, 1 / sy])
    q = np.stack([xx.ravel() / sx, (yy.ravel() + pnoise(70, 50, 3).ravel() * warp) / sy], 1)
    d, idx = tree.query(q, k=2)
    return (idx[:, 0] % n).reshape(H, W), (d[:, 1] - d[:, 0]).reshape(H, W), r
big, gapB, rb = pieces(300, 1.0, 0.42, 79021, 34)
small, gapS, rs = pieces(1800, 1.0, 0.6, 79022, 12)
nb = rb.normal(0, 1, (300, 3)); nb[:, 2] = np.abs(nb[:, 2]) * 2.0 + 1.0; nb /= np.linalg.norm(nb, axis=1, keepdims=True)
ns = rs.normal(0, 1, (1800, 3)); ns[:, 2] = np.abs(ns[:, 2]) * 4 + 2.5; ns /= np.linalg.norm(ns, axis=1, keepdims=True)
light = np.array([-0.5, -0.7, 0.5]); light /= np.linalg.norm(light)
h = 0.6 * pnoise(40, 20, 4) + 0.4 * pnoise(10, 7, 3)                         # soft relief inside the faces
gx = np.gradient(h, axis=1) * 40; gy = np.gradient(h, axis=0) * 40
rel = np.clip(-(gx * light[0] + gy * light[1]) * 0.8, -0.3, 0.3)
shade = (nb[big] @ light) * 0.72 + (ns[small] @ light) * 0.28
depth = rb.uniform(-1, 1, 300)[big]                                           # some blocks stand proud, some sit back
rec = np.clip(1 - gapB / 5.5, 0, 1) ** 1.6                                    # the recess between big blocks: soft, a few px
upper = np.clip(np.gradient(gapB, axis=0) * 2, 0, 1) * np.clip(1 - gapB / 10, 0, 1)  # a lit lip on the block below a joint
grain = pnoise(6, 6, 3) * 0.08 + pnoise(24, 18, 3) * 0.06
L = 0.30 + 0.50 * shade + 0.06 * depth + 0.10 * rel - 0.40 * rec + 0.10 * upper + grain
L = np.clip(L, 0.05, 1.15)

# base colour: weathered stone, warm grey with ochre in places
base = np.stack([np.full((H, W), 128.0), np.full((H, W), 118.0), np.full((H, W), 103.0)], -1)
ochre = np.clip(pnoise(80, 70, 3) * 3, 0, 1)[..., None]
base = base * (1 - 0.35 * ochre) + np.array([138, 116, 84]) * 0.35 * ochre
col = base * L[..., None] / 0.6

def mix(c, target, k):
    k = np.clip(k, 0, 1)[..., None]; return c * (1 - k) + np.array(target, np.float32) * k

n1 = pnoise(40, 20, 3); n2 = pnoise(14, 10, 3)
# ---- the zones, by height above or below the water (irregular edges, never ruled) ----
dry = np.clip((-wy - 5.5) / 6, 0, 1)                                # the top: paler, sun-bleached
col = mix(col, [168, 160, 142], dry * 0.45 * (0.7 + 0.3 * n2))
lich = np.clip((n1 * 3 + 0.3), 0, 1) * np.clip(1 - np.abs(-wy - 4.2) / 2.4, 0, 1)  # ochre and grey lichens, patchy
col = mix(col, [150, 136, 92], lich * 0.55 * (n2 > -0.05))
col = mix(col, [140, 142, 132], np.clip(n2 * 4, 0, 1) * np.clip(1 - np.abs(-wy - 6.5) / 3, 0, 1) * 0.4)
btop = 2.5 + n1 * 1.6                                               # the black band's ragged upper edge
black = np.clip((btop - (-wy)) / 0.35, 0, 1) * np.clip((-wy - 0.12) / 0.25, 0, 1)
col = mix(col, [40, 39, 35], black * (0.82 + 0.1 * n2))
barn = (np.abs(wy + 0.12) < 0.3) & (pnoise(2.2, 2.2, 1) > 0.36)     # barnacles: pale specks just above the waterline
col = np.where(barn[..., None], mix(col, [176, 170, 150], np.full((H, W), 0.7)), col)
alg = np.clip(1 - np.abs(wy - 0.1) / 0.4, 0, 1) * np.clip(n2 * 2 + 0.7, 0, 1)  # green algae at the waterline
col = mix(col, [84, 98, 58], alg * 0.75)
under = np.clip((wy - 0.6) / 4, 0, 1)                                # below: darker, damp, with encrusting growth
col = col * (1 - 0.3 * under[..., None])
crust = np.clip(n1 * 3.5 - 0.4, 0, 1) * np.clip((wy - 1.5) / 3, 0, 1)
col = mix(col, [112, 82, 74], crust * 0.4)
kelpdark = np.clip(1 - np.abs(wy - 2.5) / 2.2, 0, 1) * np.clip(n2 * 3, 0, 1)
col = mix(col, [58, 54, 36], kelpdark * 0.35)

img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), 'RGB').filter(ImageFilter.GaussianBlur(0.5))
img.save(OUT, optimize=True)
print('wrote', OUT, img.size)
