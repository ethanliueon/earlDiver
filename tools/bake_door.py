# (9.15.2; docs/PLAN_TUNNEL.md step 3) The doorway below Dave's Haul: the seamount's east wall is sheer there (about 50 m
# down for a metre across), so the door is cut into a buttress of the same rock standing out of the cliff, its face
# turned to the viewer, as the Old One's face comes out of its stone. An Egyptian rock-cut doorway: two dressed jambs
# with signs incised in a column each (protection, the guardian cobra, the eye; the road, walking, the night: the game's
# own hieroglyph font), a torus roll and a cavetto cornice over the lintel, fluted, with the winged sun disc carved in
# low relief at its middle; the opening a deep dark recess with its right reveal catching a little light, the sill's top
# silted. The buttress: fractured basalt as the Old One's rock (tools/bake_oldone_rock.py), ragged on its open side, its
# underside in shade, fading into the cliff on its west side. References: rock-cut tomb doorways at Beni Hasan and the
# Theban tombs, the cavetto cornice and winged disc over temple gates (Edfu, Karnak; Wikimedia Commons "Cavetto
# cornice", "Winged sun Edfu"). A height field lit from the upper left; true colour (the light map and the water do the
# rest). The mesh of living light over the opening is drawn live (js/temple.js drawDoor), never baked.
# Usage: python3 tools/bake_door.py -> assets/temple/door.png (96 px to the metre; the sill's middle at DOOR_ORIGIN)
import json, os, re, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from scipy.spatial import cKDTree
from fontTools.ttLib import TTFont

PPM = 96
X0, X1, Y0, Y1 = -4.2, 3.4, -6.0, 2.6            # metres from the sill's middle (x east, y down)
NX, NY = int((X1 - X0) * PPM), int((Y1 - Y0) * PPM)
xs = X0 + (np.arange(NX) + 0.5) / PPM; ys = Y0 + (np.arange(NY) + 0.5) / PPM; X, Y = np.meshgrid(xs, ys)
rng = np.random.default_rng(23)
def noise(scale, seed, octaves=4):          # scale in metres
    r = np.random.default_rng(seed); out = np.zeros((NY, NX)); a = 1.0; tot = 0
    for o in range(octaves):
        s = scale / 2 ** o; g = r.random((int((Y1 - Y0) / s) + 3, int((X1 - X0) / s) + 3))
        out += a * ndimage.zoom(g, (NY / g.shape[0] * 1.03, NX / g.shape[1] * 1.03), order=3)[:NY, :NX]; tot += a; a *= 0.5
    return out / tot

# ---- the buttress: columnar basalt as the cliff round it at this depth (tools/bake_cliff.cjs, columns to 1,600 m), each
# column upright with two faces showing (one to the light, one away), broken off at its own height, a cross-joint here
# and there; the open side the last columns, the underside their broken feet in shade. West, it fades into the cliff.
cols = []; x = X0
while x < 2.95:
    w = min(rng.uniform(0.35, 0.95), 3.22 - x); cols.append(dict(x0=x, x1=x + w, f=rng.uniform(0.3, 0.7), f2=rng.uniform(0.0, 1.0), top=-5.6 + rng.uniform(-0.3, 0.5) + max(0, x - 1.2) * 0.35,
        foot=1.15 + (2.6 - x) * 0.25 + rng.uniform(-0.12, 0.18), tone=rng.uniform(0.9, 1.07), joints=sorted(rng.uniform(-5, 2, rng.integers(0, 3))), tl=rng.uniform(-0.35, 0.35)))
    x += w
lean = 0.035 * (Y + 2)                                                    # the columns lean a little, all together
XL = X + lean + 0.05 * (noise(1.4, 21, 2) - 0.5)
ci = np.zeros(X.shape, int)
for k, c in enumerate(cols): ci[(XL >= c['x0'])] = k
C = lambda key: np.array([c[key] for c in cols])[ci]
x0c, x1c, fc = C('x0'), C('x1'), C('f')
wc = x1c - x0c; u = (XL - x0c) / wc                                     # 0..1 across the column
topc = C('top') + C('tl') * (u - 0.5) * np.minimum(wc, 0.6) + 0.06 * (noise(0.12, 2, 2) - 0.5) + 0.12 * np.clip(1 - np.minimum(u, 1 - u) / 0.12, 0, 1) ** 2   # broken off roughly, its corners knocked off (never a point)
footc = C('foot') - C('tl') * (u - 0.5) * np.minimum(wc, 0.6) * 0.6 + 0.08 * (noise(0.12, 3, 2) - 0.5) - 0.1 * np.clip(1 - np.minimum(u, 1 - u) / 0.12, 0, 1) ** 2
inside = (Y > topc) & (Y < footc)
# the faces: one turned to the light, one away, the arris between them softened; a narrow third face on some columns
third = (C('f2') > 0.6) & (u > 0.82)
sx_ = np.clip((u - fc) / 0.08, -1, 1)
facet = -0.32 * (sx_ < 0) * np.clip(-sx_ * 1.5, 0, 1) + 0.3 * np.clip(sx_ * 1.5, 0, 1) + np.where(third, 0.25, 0)
facet = np.where(np.abs(sx_) < 1, sx_ * 0.3, facet)
edge = np.minimum(u, 1 - u) * wc                                          # to the column's joint, metres
joint_brk = noise(0.9, 4, 3)
seam = np.clip(edge / 0.022, 0, 1)
seam = 1 - (1 - seam) * np.clip((joint_brk - 0.25) / 0.15, 0, 1)           # the joints broken here and there, never ruled all the way
cj = np.ones(X.shape)
for k, c in enumerate(cols):                                             # cross-joints: a thin break across one column, curving
    m = ci == k
    for jy in c['joints']: cj[m] = np.minimum(cj[m], np.clip(np.abs(Y[m] - jy - 0.08 * np.sin(u[m] * 3.1) - (u[m] - 0.5) * c['tl'] * 0.3) / 0.018, 0, 1))
# the faces' own marks: curved fracture bands across each column (as basalt columns break, in small steps), spalls where a
# chunk came away (a sharp lit upper lip, the scar in shade below), weathering in patches across neighbours
band = 0.5 + 0.5 * np.sin((Y + 0.06 * np.sin(u * 3.1) + ci * 0.37) * 2 * np.pi / rng.uniform(0.22, 0.3))
spall = np.clip((noise(0.9, 22, 2) - 0.66) * 9, 0, 1)
lumps = noise(1.2, 5, 4); fine = noise(0.08, 6, 2)
h = 0.16 * lumps + 0.03 * fine + 0.012 * band - 0.07 * spall - 0.08 * (1 - seam) - 0.05 * (1 - cj) - 0.04 * np.clip(1 - edge / 0.06, 0, 1)
facet_n = facet
# ---- the doorway: jambs, lintel band, torus roll, cavetto cornice, the opening
OW, OH = 1.0, 3.15                       # the opening's half width and height
JW = 0.72                                # each jamb's width
LT, TR0, TR1, CV0, CV1 = -OH, -OH - 0.16, -OH - 0.3, -OH - 0.3, -OH - 1.15   # lintel's foot; torus band; cavetto band (y up is negative)
opening = (np.abs(X) < OW) & (Y > -OH) & (Y < 0)
jamb = (np.abs(X) >= OW) & (np.abs(X) < OW + JW) & (Y > CV1 + 0.0) & (Y < 0.12)
flare = np.clip((CV0 - Y) / (CV0 - CV1), 0, 1)                          # 0 at the cavetto's foot, 1 at its top
cav = (Y <= CV0) & (Y > CV1 - 0.12) & (np.abs(X) < OW + JW + 0.06 + 0.26 * flare ** 2)
torus = (Y <= TR0) & (Y > TR1) & (np.abs(X) < OW + JW + 0.05)
dressed = jamb | cav | torus
sill = (np.abs(X) < OW + JW + 0.1) & (Y >= -0.02) & (Y < 0.24)
# ---- heights: the rock (basalt blocks, cracks, lumps), the dressed stone smooth and standing a little proud
wear = noise(0.25, 7, 3)
hd = 0.22 + 0.04 * wear + 0.008 * fine                                  # dressed stone: flat, worn a little
hd = np.where(torus, hd + 0.07 * np.sqrt(np.clip(1 - ((Y - (TR0 + TR1) / 2) / ((TR0 - TR1) / 2)) ** 2, 0, 1)), hd)   # the roll, round in section
hd = np.where(cav, hd + 0.32 * flare ** 2 + 0.012 * np.cos(X * 2 * np.pi / 0.22) * (Y > CV1), hd)                   # the gorge sweeping out, fluted upright
hd = np.where(cav & (Y <= CV1), hd + 0.36, hd)                                                                      # its flat top band
# the winged sun disc, low relief in the cornice's middle
sy = (CV0 + CV1) / 2 + 0.05
disc = np.clip(1 - np.hypot(X, Y - sy) / 0.2, 0, 1)
ax_ = np.abs(X); wu = np.clip((ax_ - 0.22) / 1.15, 0, 1)                 # 0 at the disc, 1 at the wing's tip
wtop = sy - 0.13 + 0.03 * wu                                              # the top edge nearly straight
wbot = sy + 0.17 - 0.27 * wu ** 1.3                                       # the lower edge rising to the point
wing = (ax_ > 0.21) & (ax_ < 1.37) & (Y > wtop) & (Y < wbot)
tier = np.clip((Y - wtop) / np.maximum(wbot - wtop, 1e-3), 0, 1)        # 0 at the top edge, 1 at the lower edge
feath = np.where(tier < 0.38, 0.85, np.where(tier < 0.66, 0.7 + 0.3 * (0.5 + 0.5 * np.cos(ax_ * 2 * np.pi / 0.09)), 0.55 + 0.45 * (0.5 + 0.5 * np.cos(ax_ * 2 * np.pi / 0.14))))
feath = feath - 0.35 * (np.abs(tier - 0.38) < 0.04) - 0.35 * (np.abs(tier - 0.66) < 0.04)   # the rows' edges cut in
ure = (np.abs(ax_ - 0.27) < 0.05) & (Y > sy - 0.02) & (Y < sy + 0.2)       # the two cobras hanging from the disc
hd = np.where(cav, hd + 0.06 * np.clip(disc * 4, 0, 1) + 0.04 * wing * feath + 0.04 * ure, hd)
# the signs, incised down each jamb
tmp = os.path.join(tempfile.gettempdir(), 'hiero_door.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
gimg = Image.new('L', (NX, NY), 0); dg = ImageDraw.Draw(gimg); fs = int(0.5 * PPM); font = ImageFont.truetype(tmp, fs)
for side, signs in ((-1, ['sa', 'cobra', 'wedjat', 'ankh']), (1, ['road', 'legs', 'night', 'star'])):
    cxp = (side * (OW + JW / 2) - X0) * PPM
    for k, nm in enumerate(signs):
        cyp = (-OH + 0.35 + k * 0.72 - Y0) * PPM
        if nm in HG: dg.text((cxp, cyp), HG[nm], font=font, fill=255, anchor='mt')
sign = ndimage.gaussian_filter(np.asarray(gimg).astype(float) / 255, 1.2) * (noise(0.3, 8, 3) > 0.28)
hd = hd - 0.05 * sign
# a corner of the cornice broken away (east end), and chips off the jambs' edges
chip = (X > OW + JW - 0.15) & (Y < CV0 - 0.25) & (Y > CV1 - 0.2) & ((X - (OW + JW - 0.15)) * 1.3 + (Y - (CV0 - 0.25)) * -0.9 > 0.05)
dressed = dressed & ~chip
H_ = np.where(dressed, hd, h)
H_ = np.where(sill, 0.3 + 0.02 * fine + 0.03 * wear, H_)
H_ = np.where(opening, -0.6, H_)
mask = (inside | dressed | sill) & ~opening
# ---- light
gy, gx = np.gradient(ndimage.gaussian_filter(H_, 0.8) * PPM * 0.9)
n = np.dstack([-gx + np.where(dressed | sill | opening, 0, facet_n), -gy, np.ones_like(H_)]); n /= np.linalg.norm(n, axis=2, keepdims=True)   # the column's own faces
L = np.array([-0.5, -0.68, 0.53]); L /= np.linalg.norm(L)
dif = np.clip((n * L).sum(2), 0, 1)
ao = np.clip(1 - (ndimage.gaussian_filter(H_, 8) - H_) * 2.4, 0.42, 1)
tone = C('tone')
weath = noise(2.0, 23, 3)
rock = np.dstack([96 + 30 * lumps, 92 + 26 * lumps, 86 + 22 * lumps]) * (tone * (0.72 + 0.28 * seam * cj) * (0.85 + 0.25 * weath) * (1 - 0.18 * spall))[..., None]
dcol = np.dstack([128 + 18 * wear, 120 + 16 * wear, 106 + 14 * wear])
col = np.where(dressed[..., None] | sill[..., None], dcol, rock)
col = col * (1 - 0.3 * sign[..., None])                                 # old dirt in the grooves
col = col * (0.34 + 0.78 * dif)[..., None] * ao[..., None]
silt = np.clip(-n[..., 1] - 0.3, 0, 1) * 0.55 + sill * np.clip((0.1 - Y) / 0.12, 0, 1) * 0.5
col = col * (1 - silt[..., None]) + np.array([122, 114, 96]) * silt[..., None] * (0.55 + 0.45 * dif)[..., None]
# growth in a few colonies on the rough rock, never on the dressed faces: small dark crusts and pale tube-worm flecks
col_grow = (noise(0.3, 14, 3) > 0.74) & inside & ~dressed & (noise(1.5, 15, 2) > 0.6)
col = np.where(col_grow[..., None], col * 0.55 + np.array([58, 56, 44]) * 0.45, col)
# the underside's shade and the cornice's shadow on the jambs (the light is above)
under = np.clip((Y - (footc - 0.8)) / 0.8, 0, 1) * inside
col = col * (1 - 0.45 * under[..., None])
shadow = ndimage.gaussian_filter((cav & (Y <= CV1 + 0.25)).astype(float), 6) * 0.0
# ---- the opening: a deep recess; its right reveal turned to the light, its soffit dark, a faint floor
op = np.zeros((NY, NX, 3)) + np.array([6, 8, 10])
rev = opening & (X > OW - 0.16)
op = np.where(rev[..., None], np.array([34, 33, 30]) * (0.6 + 0.4 * np.clip((Y + OH) / OH, 0, 1))[..., None] * (0.8 + 0.3 * wear)[..., None], op)
flo = opening & (Y > -0.18)
op = np.where(flo[..., None], np.array([22, 21, 19]) * (1 - (np.abs(X) / OW) * 0.4)[..., None], op)
col = np.where(opening[..., None], op, col)
# ---- alpha: the buttress solid; its west side fades into the cliff (drawn there as the floor's own rock)
west = np.clip((X - X0) / 1.4, 0, 1)
alpha = np.where(mask | opening, 1.0, 0.0) * np.where(opening, 1.0, west)
alpha = ndimage.gaussian_filter(alpha, 0.8)
img = np.dstack([np.clip(col, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
os.makedirs('assets/temple', exist_ok=True)
Image.fromarray(img, 'RGBA').save('assets/temple/door.png')
print('baked assets/temple/door.png', NX, 'x', NY, 'origin px', (-X0 * PPM, -Y0 * PPM), 'opening', OW, OH)
