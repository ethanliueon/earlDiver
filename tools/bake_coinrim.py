# (9.2.1, owner: "the rim's lining should literally draw the line. You're not drawing something over top... you're
# literally reshaping the rim... we're changing the design of the coin"; "bake it into a PNG") The action coins' outline,
# baked once: a disc whose edge folds in at 12, 3, 6 and 9 o'clock in four thin fang notches (one wall nearly straight
# in, the other slanted and bowed, a small rounded point; the shape the owner approved), and the coin's rim built from
# that one outline, so the band and its lining run down into every notch and back out as one continuous edge. Nothing
# is cut out of a finished coin and nothing is traced over it.
#   mask.png       the coin's shape (alpha): the face, its picture and everything on it are shaped by it
#   band.png       the rim: a dark worn band along the whole outline, a soft bevel lit from the top left (the wall of a
#                  notch turned to the light catches it, the other is in shade), from a distance field of the outline
#   line_full.png  the rim's lining (alpha), a thin line at a fixed distance inside the outline, notches included
#   line_top.png   the same, only over the top of the coin (the unlit coin's worn line), its ends faded
#   shadow.png     the shape, softened, for its shadow on the water
# Geometry in units of the coin's radius R (the old coin: face to R, its dark band stroked across R, 0.085 R wide):
# the outline sits at 1.0425 R so the coin's size on screen is unchanged. js/coins.js SLOT_* reads the same numbers.
# Usage: python3 tools/bake_coinrim.py
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

N, RP = 1024, 352.0                     # the picture, and R in its pixels (the picture spans +-1.45 R)
SS = 3                                  # drawn finer, then brought down
OUT = 'assets/ui/coin/'
RO = 1.0425                             # the outline's radius
DEP, A0, A1, F, M = 0.22, 0.026, 0.088, 0.018, 1.004   # the fang (as js/coins.js slotPath had it, owner-approved)

def quad(p0, c, p1, n=24):
    t = np.linspace(0, 1, n)[:, None]; p0, c, p1 = map(np.array, (p0, c, p1))
    return list(map(tuple, (1 - t) ** 2 * p0 + 2 * (1 - t) * t * c + t ** 2 * p1))

def fang(a):
    """the notch pointing along angle a, as a polygon in R units (canvas coordinates: y down)"""
    out, m, tip, f = 1.45, RO - 0.004, 1 - DEP, F                    # the mouth eased right at the outline
    pts = [(out, -A0 - f), (m + f, -A0 - f)]
    pts += quad((m + f, -A0 - f), (m - f * 0.3, -A0 - f * 0.3), (m - f, -A0))
    pts += quad((m - f, -A0), (tip + (m - tip) * 0.5, -A0 * 0.55), (tip + 0.014, -0.004))
    pts += quad((tip + 0.014, -0.004), (tip - 0.006, 0.006), (tip + 0.022, 0.016))
    pts += quad((tip + 0.022, 0.016), (tip + (m - tip) * 0.48, A1 * 0.18), (m - f * 1.6, A1))
    pts += quad((m - f * 1.6, A1), (m - f * 0.2, A1 + f * 0.5), (m + f, A1 + f * 0.6))
    pts += [(out, A1 + f * 0.6)]
    c, s = np.cos(a), np.sin(a)
    return [(x * c - y * s, x * s + y * c) for x, y in pts]

W = N * SS; C = W / 2; S = RP * SS
def px(p): return (C + p[0] * S, C + p[1] * S)
img = Image.new('L', (W, W), 0); d = ImageDraw.Draw(img)
d.ellipse([C - RO * S, C - RO * S, C + RO * S, C + RO * S], fill=255)
for a in (0, np.pi / 2, np.pi, np.pi * 1.5): d.polygon([px(p) for p in fang(a)], fill=0)
inside = np.asarray(img) > 127

# distance inside the outline, in R units, and the direction toward the outline (for the bevel's light)
dist = ndimage.distance_transform_edt(inside) / S
gy, gx = np.gradient(ndimage.gaussian_filter(dist, SS * 1.2))
nrm = np.hypot(gx, gy) + 1e-9; ox, oy = -gx / nrm, -gy / nrm        # the outward direction at each point
yy, xx = (np.mgrid[0:W, 0:W] - C) / S; ang = np.arctan2(yy, xx) % (2 * np.pi)

def save(arr_rgba, name):
    im = Image.fromarray(np.clip(arr_rgba * 255, 0, 255).astype(np.uint8), 'RGBA').resize((N, N), Image.LANCZOS)
    im.save(OUT + name, optimize=True)

edge_aa = np.clip(dist * S, 0, 1)                                    # one pixel of softening on the edge itself
# mask
mask = np.zeros((W, W, 4)); mask[..., :3] = 1; mask[..., 3] = edge_aa * inside; save(mask, 'mask.png')
# the band: 0..0.085 R in from the outline, its profile a low round bevel; lit from the top left
BW = 0.085
t = np.clip(dist / BW, 0, 1)
band_a = inside * edge_aa * np.clip((BW + 0.004 - dist) / 0.008, 0, 1)
facing = np.clip(-(ox * 0.62 + oy * 0.78), -1, 1)                   # +1 where the outline faces the top left
rise = np.clip(1 - t * 2.2, 0, 1)                                    # the outer part of the band turns over (its bevel)
base = np.array([0.083, 0.076, 0.062])                               # the old band's #15130f, a touch lifted
lightc = np.array([0.42, 0.40, 0.36])
k = np.clip(rise * (0.15 + 0.55 * np.clip(facing, 0, 1)), 0, 1)[..., None]
shade = np.clip(rise * 0.5 * np.clip(-facing, 0, 1), 0, 1)[..., None]
rng = np.random.default_rng(5); grain = ndimage.gaussian_filter(rng.random((W, W)), SS * 0.8)
grain = (grain - grain.mean()) / (grain.std() + 1e-9) * 0.008
rgb = base * (1 - k) + lightc * k; rgb = rgb * (1 - shade * 0.6) + grain[..., None]
band = np.dstack([np.clip(rgb, 0, 1), band_a]); save(band, 'band.png')
# the lining: a line 0.028 R wide whose middle is 0.092 R in from the outline (the old line at 0.95 R)
LD, LW = 0.092, 0.028
line = inside * np.clip(1 - np.abs(dist - LD) / (LW / 2), 0, 1) ** 0.8
lf = np.zeros((W, W, 4)); lf[..., :3] = 1; lf[..., 3] = line; save(lf, 'line_full.png')
# the top only: as lip() drew it, from 1.12 pi to 1.88 pi round the top, its ends faded over a tenth of pi
a0, a1, fd = np.pi * 1.12, np.pi * 1.88, np.pi * 0.1
w = np.clip(np.minimum(ang - a0, a1 - ang) / fd + 0.5, 0, 1)
lt = lf.copy(); lt[..., 3] = line * w; save(lt, 'line_top.png')
# the shadow: the shape, softened
sh = ndimage.gaussian_filter(inside.astype(float), S * 0.03)
sd = np.zeros((W, W, 4)); sd[..., 3] = sh; save(sd, 'shadow.png')
print('mask, band, line_full, line_top, shadow at', N, 'px, R =', RP, 'px')
