#!/usr/bin/env python3
"""(7.10.0, owner) The HUD's anglerfish plate, cut once from the owner's painted picture (tools/hud_src/angler_plate_src.png:
the plate twice on black, plain above, marked below). Everything that changes in play is taken out and drawn live by
hud.js: the portrait (the porthole is left empty), the eye, the bars and their figures, the level and its bar, the
name, the money and the pearls with their + studs. What is left is the painted skin, its rims, the lure, the porthole's
ring and the empty belly plate under it.

  angler_plate.png   the plate, translucent (the skin laid on at 0.74, its lit rims stronger), porthole hollow
  angler_marked.png  the marked state's red light alone (the head lit by the eye, the rim glowing), to lay on with
                     'lighter' as the mark fades in

Coordinates below are in the source picture's pixels; hud.js keeps the same numbers (PLATE in hud.js) and scales them.

    python3 tools/bake_angler_plate.py
"""
import os
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'hud_src', 'angler_plate_src.png')
OUT = os.path.join(HERE, '..', 'assets', 'hud')
X0, Y0, X1, Y1 = 20, 30, 1240, 432          # the plain plate's box (the chevron under the jaw is left out)
DY = 613                                     # the marked plate sits this far below the plain one
PC, PR = (182, 230), 108                     # the porthole: centre and inner radius
EYE = (334, 127)

src = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
top = src[Y0:Y1, X0:X1].copy(); bot = src[Y0 + DY:Y1 + DY, X0:X1].copy()
H, W = top.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
gx, gy = xx + X0, yy + Y0                    # source coordinates of each pixel

# ---- the silhouette: anything lighter than the black ground, holes filled, specks dropped ----
lum = top.max(axis=2)
nolure = ~(((gy < 84) | ((gx < 112) & (gy < 160))) & ~(((gx - PC[0]) ** 2 + (gy - PC[1]) ** 2) < (PR + 14) ** 2))   # the lure's corner is kept apart:
m = (lum > 9) & nolure                                                                                 # filling holes there would fill the
m = ndi.binary_closing(m, iterations=3)                                                                # space under its stalk
m = ndi.binary_fill_holes(m)
lab, n = ndi.label(m); sizes = ndi.sum(m, lab, range(1, n + 1))
m = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 400])
# the lure: its stalk and bulb as painted (their own lighter pixels), the bulb's glow kept soft by its own light
lureA = np.clip((lum - 40) / 60, 0, 1) * (~nolure)   # the stalk and the bulb's core; its glow is drawn live
m_lure = lureA > 0

# ---- what is drawn live: taken out and painted over with the skin round it ----
clean = top.copy(); rect = np.zeros((H, W), np.uint8)
rng = np.random.default_rng(71000)
mott = ndi.gaussian_filter(rng.normal(0, 1, (H, W)), 1.4) * 2.4 + ndi.gaussian_filter(rng.normal(0, 1, (H, W)), 6) * 3.0
def span(x0, y0, x1, y1):
    """a box filled from the skin just above and just below it, smoothed far along its length and kept to the skin's
    own darkness (never pulled sideways from a rim, never a bright fin edge carried down a column)"""
    a0, a1, b0, b1 = y0 - Y0, y1 - Y0, x0 - X0, x1 - X0
    def ref(rows):
        v = np.median(rows, axis=0); L = v.max(axis=1); cap = np.percentile(L, 45)
        v = np.where((L > cap)[:, None], v * (cap / np.maximum(L, 1))[:, None], v)
        return ndi.gaussian_filter1d(v, 22, axis=0, mode='nearest')
    up = ref(top[a0 - 5:a0 - 1, b0:b1]); dn = ref(top[a1 + 1:a1 + 5, b0:b1])
    t = np.linspace(0, 1, a1 - a0)[:, None, None]; t = t * t * (3 - 2 * t)
    fill = up[None] * (1 - t) + dn[None] * t + mott[a0:a1, b0:b1, None]
    e = np.minimum(np.arange(b1 - b0), np.arange(b1 - b0)[::-1]); fw = np.clip(e / 7.0, 0, 1)[None, :, None]   # its ends feathered into the skin
    clean[a0:a1, b0:b1] = fill * fw + clean[a0:a1, b0:b1] * (1 - fw)
    rect[a0:a1, b0:b1] = 255
span(334, 181, 1012, 230); span(346, 238, 1012, 283)      # O2, the air bar, its time; the heart, the health bar, its figure
def flat(x0, y0, x1, y1, ring=14, feather=12):
    """a box filled with the skin's own even tone round it (the tail's skin is even: a gradient there showed as a patch)"""
    a0, a1, b0, b1 = y0 - Y0, y1 - Y0, x0 - X0, x1 - X0
    zone = top[a0 - ring:a1 + ring, b0 - ring:b1 + ring].reshape(-1, 3); L = zone.max(axis=1); lo, hi = np.percentile(L, [15, 55])
    tone = np.median(zone[(L >= lo) & (L <= hi)], axis=0)
    fill = tone[None, None, :] + mott[a0:a1, b0:b1, None]
    ey = np.minimum(np.arange(a1 - a0), np.arange(a1 - a0)[::-1]); ex = np.minimum(np.arange(b1 - b0), np.arange(b1 - b0)[::-1])
    fw = np.clip(np.minimum(ey[:, None], ex[None, :]) / feather, 0, 1)[..., None]
    clean[a0:a1, b0:b1] = fill * fw + clean[a0:a1, b0:b1] * (1 - fw)
    rect[a0:a1, b0:b1] = 255
flat(1052, 186, 1178, 280)                                # Lv 24 and its small bar
span(300, 351, 928, 404)                                  # the money row: +, notes, sum, +, pearl, count
# the eye and the name along the jaw: small, filled from round about
small = np.zeros((H, W), np.uint8)
small[((gx - EYE[0]) ** 2 + (gy - EYE[1]) ** 2) < 19 ** 2] = 255
rr = np.hypot(gx - PC[0], gy - PC[1]); ang = np.degrees(np.arctan2(gy - PC[1], gx - PC[0]))
small[(rr > PR + 14) & (rr < PR + 42) & (ang > 70) & (ang < 128)] = 255
bgr = np.clip(clean[..., ::-1], 0, 255).astype(np.uint8)
clean = cv2.inpaint(bgr, small, 7, cv2.INPAINT_TELEA)[..., ::-1].astype(np.float32)
clean = np.where(small[..., None] > 0, clean + mott[..., None] * 0.8, clean)
rect = np.maximum(rect, small)

# ---- translucency: the plate was painted on black, so colour = seen / alpha; the skin at 0.74, rims stronger ----
A_SKIN = 0.74
cl = clean.max(axis=2)
alpha = np.clip(A_SKIN + (cl - 40) / 260, A_SKIN, 1.0)
rgb = np.clip(clean / alpha[..., None], 0, 255)               # the colour the paint has where it is laid on
soft = ndi.gaussian_filter(m.astype(np.float32), 0.8)
alpha = np.maximum(alpha * soft, lureA * np.clip(cl / 120, 0.25, 1))
# the porthole hollow (the portrait is drawn under the plate, its ring painted over it)
hole = np.clip((rr - (PR - 3)) / 3, 0, 1)
alpha *= hole
Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'angler_plate.png'), optimize=True)

# ---- the marked light: how much redder the marked plate is than the plain one, smoothed; its own eye left out ----
red = lambda a: a[..., 0] - (a[..., 1] + a[..., 2]) / 2
k = np.clip(red(bot) - red(top) - 4, 0, None)
k = ndi.gaussian_filter(k, 2.0) * m
keepw = (rect == 0).astype(np.float32); keepw[(gx > 326) & (gx < 1016) & (gy > 172) & (gy < 292)] = 0; keepw[((gx - EYE[0]) ** 2 + (gy - EYE[1]) ** 2) < 21 ** 2] = 0
kk = ndi.gaussian_filter(k * keepw, 34) / np.maximum(ndi.gaussian_filter(keepw, 34), 1e-3)
k = np.where(keepw > 0, k, kk)
k = k / max(1e-3, np.percentile(k[k > 0], 99.5))
k = np.clip(k, 0, 1)
col = np.array([214, 58, 34], np.float32)
over = np.dstack([np.full_like(k, col[0]), np.full_like(k, col[1]), np.full_like(k, col[2]), k * 255])   # the light's strength in its alpha (the HUD's canvas is see-through)
Image.fromarray(over.astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'angler_marked.png'), optimize=True)
print('wrote angler_plate.png', (W, H), 'and angler_marked.png')
