# (7.13.4, owner) The anglerfish plate, cut from the owner's ChatGPT painting (tools/hud_ref/angler_plate_ref.webp: the
# plate normal above, marked below, 613 px lower). Everything that changes is taken out and drawn by the game
# (hud_plate.js): the portrait, the bars' fills, every figure, the name, the heart, the + studs and the pearl. The painted
# pieces the game draws are cut out beside it: the two rope bars, the + stud and the pearl. The red of the mark is the
# marked half minus the normal half, laid on with 'lighter'. Usage: python3 tools/bake_angler_plate2.py
import numpy as np, cv2
from PIL import Image
SRC, OUT = 'tools/hud_ref/angler_plate_ref.webp', 'assets/hud/'
full = np.array(Image.open(SRC).convert('RGB')).astype(np.float32)
X0, Y0, X1, Y1, DY = 24, 30, 1214, 432, 613            # the crop round the plate; the marked half's offset
top = full[Y0:Y1, X0:X1].copy(); red = full[Y0 + DY:Y1 + DY, X0:X1].copy()
H, W = top.shape[:2]
P = lambda x, y: (x - X0, y - Y0)                       # a place in the painting -> in the crop
L = top.mean(2)
# ---- what the game draws over it, taken out ----
fix = np.zeros((H, W), np.uint8)
def box(x0, y0, x1, y1, thr=95):
  (a, b), (c, d) = P(x0, y0), P(x1, y1); m = L[b:d, a:c] > thr; fix[b:d, a:c] |= (m | (thr < 0)).astype(np.uint8)  # (thr < 0: the whole box, letters and their painted shadows)
box(898, 184, 1012, 220, -1); box(898, 240, 958, 274, -1)        # air time, health
box(1094, 192, 1160, 234, -1)                                # the level
box(1060, 234, 1126, 252, 60)                            # the experience fill
box(470, 348, 646, 396, -1); box(836, 348, 924, 396, -1)         # money, pearls
box(108, 322, 202, 378, 80)                              # the name
box(346, 240, 374, 270, 60)                              # the heart
for cx, cy, r in [(327, 370, 25), (732, 370, 25), (800, 370, 24)]:  # the + studs, the pearl
  x, y = P(cx, cy); cv2.circle(fix, (x, y), r, 1, -1)
fix = cv2.dilate(fix, np.ones((5, 5), np.uint8), iterations=1)
img = np.clip(top, 0, 255).astype(np.uint8)
img = cv2.inpaint(img, fix * 255, 7, cv2.INPAINT_TELEA).astype(np.float32)
# the bars: the whole track dark, as its empty end is
for y0, y1 in [(182, 213), (239, 270)]:
  (a, b), (c, d) = P(386, y0), P(882, y1); seg = img[b:d, c - 120:c - 8]
  reps = int(np.ceil((c - a) / seg.shape[1])) + 1; tile = np.concatenate([seg if i % 2 == 0 else seg[:, ::-1] for i in range(reps)], 1)
  img[b:d, a:c] = tile[:, :c - a]
# ---- the porthole: a hollow, the portrait shows through it ----
pcx, pcy = P(183, 224); PR = 107
# ---- alpha: the black round it clear; the glass nearly solid; the lure's line and bulb by their light ----
# the body: the glass round the plate's middle, its holes filled; the lure's thin line opened away from it
yy0, xx0 = np.mgrid[0:H, 0:W]; lureZone = (xx0 < P(250, 0)[0]) & (yy0 < 150)  # the lure's glow is light on black, never glass
solid = np.where(lureZone, (L >= 14) & (xx0 > 140), L >= 4).astype(np.uint8); solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n, lab = cv2.connectedComponents(solid); body = lab == lab[P(600, 300)[1], P(600, 300)[0]]
ff = (~body).astype(np.uint8); n, lab = cv2.connectedComponents(ff); edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
body = ~np.isin(lab, edge) | body                         # holes (the porthole, the eye) belong to the body
body = cv2.dilate(body.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
body |= (np.hypot(xx0 - P(183, 224)[0], yy0 - P(183, 224)[1]) < 107 + 13) & (L >= 6)  # the porthole's ring, all round
a = np.where(body, 0.94, np.clip(top.max(2) / 255, 0, 1))  # light on black: as much cover as it has light, so it never darkens the water
a = cv2.GaussianBlur(a.astype(np.float32), (3, 3), 0.8)
yy, xx = np.mgrid[0:H, 0:W]; hole = np.hypot(xx - pcx, yy - pcy) < PR; a[hole] = 0
rgb = np.clip(img / np.maximum(a[..., None], 1e-3), 0, 255); rgb[a < 0.01] = 0
Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA').save(OUT + 'angler_plate2.png', optimize=True)
# ---- the mark: what the red adds ----
d = np.clip(red - top, 0, 255); keep = np.ones((H, W), bool); keep[hole] = False
for y0, y1 in [(180, 216), (237, 273)]: (a0, b0), (c0, d0) = P(384, y0), P(884, y1); keep[b0:d0, a0:c0] = False
keep &= ~cv2.dilate(fix, np.ones((7, 7), np.uint8)).astype(bool) | (np.hypot(xx - P(330, 122)[0], yy - P(330, 122)[1]) < 30)
d[~keep] = 0; d = cv2.GaussianBlur(d, (5, 5), 1.2); d[d.max(2) < 6] = 0
da = np.clip(d.max(2) / 255 * 1.0, 0, 1)
Image.fromarray(np.dstack([np.clip(d / np.maximum(da[..., None], 1e-3), 0, 255), da * 255]).astype(np.uint8), 'RGBA').save(OUT + 'angler_marked2.png', optimize=True)
# ---- the painted pieces ----
def cut(x0, y0, x1, y1, name, mask=None):
  c = full[y0:y1, x0:x1].copy(); al = np.ones(c.shape[:2], np.float32) if mask is None else mask(c)
  Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA').save(OUT + name, optimize=True)
lum = lambda c: np.clip((c.mean(2) - 14) / 30, 0, 1)
cut(386, 183, 690, 211, 'bar_air.png', lum)               # the air's rope, its torn front at the right
cut(386, 240, 746, 269, 'bar_hp.png', lum)                # health's
def disk(cx, cy, r, name):
  c = full[cy - r:cy + r, cx - r:cx + r].copy(); yy2, xx2 = np.mgrid[0:2 * r, 0:2 * r]; dd = np.hypot(xx2 - r + 0.5, yy2 - r + 0.5)
  al = np.clip(r - 1.2 - dd, 0, 1).astype(np.float32); Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA').save(OUT + name, optimize=True)
disk(327, 370, 24, 'plus_stud.png'); disk(800, 370, 22, 'pearl_hud.png')
print('crop', W, H, 'porthole', pcx, pcy, PR)
