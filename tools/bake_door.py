# (10.0.29, owner: rock is built, never smudged; "less things geometric... look part of the design and intentional")
# The doorway below Dave's Haul, rebuilt with the rock builder (tools/rock). The seamount's east wall is sheer there, so
# the door is cut in a buttress of columnar basalt standing out of the cliff, its face to the viewer. Before (9.15.2,
# git history) the buttress was a height field of upright planks ruled off straight down its east side and faded soft
# into the cliff on its west: now every column is a prism with its own sides, snapped into lengths, and the buttress
# ENDS BY BREAKING all round (top, foot, both sides), the ranks behind reaching further out, darker. The doorway is
# dressed out of the same dark rock (a rock-cut door is the living rock, tooled), lit in the same scene so the columns
# shade it: two jambs with signs incised (protection, the cobra, the eye, life; the road, walking, the night, the star),
# a torus roll, a fluted cavetto cornice with the winged sun; its edges worn and wandering, a crack through the lintel,
# a corner of the cornice gone; the opening a real recess with splayed reveals (the lit one on the right) and a step.
# References as 9.15.2 (rock-cut tomb doorways at Beni Hasan and Thebes; the cavetto and winged disc at Edfu) and the
# rock builder's own (columnar basalt: "Islande Jokulsargljufur orgues 2", "Le Serre de Pal").
# Usage: python3 tools/bake_door.py -> assets/temple/door.png (96 px to the metre; the sill's middle at 403.2, 576:
# js/temple.js DOOR, unchanged)
import json, os, re, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from fontTools.ttLib import TTFont
sys.path.insert(0, 'tools')
import rock
from rock import fracture as F

PPM, SS = 96, 2
X0, X1, Y0, Y1 = -4.2, 3.4, -6.0, 2.6            # metres from the sill's middle (x east, y down)
sc = rock.Scene(X0, Y0, X1 - X0, Y1 - Y0, PPM, SS, ('basalt',)); DR = sc.mat_id('masonry'); CORE = sc.mat_id('core')
X, Y = sc.grid(); H, W = X.shape; K = PPM * SS
rng = np.random.default_rng(29)
def noise(scale_m, seed, octaves=3): return rock.noise((H, W), scale_m * K, seed, octaves)

OW, OH, JW = 1.0, 3.15, 0.72                      # the opening's half width and height; a jamb's width
TR0, TR1, CV0, CV1 = -OH - 0.16, -OH - 0.3, -OH - 0.3, -OH - 1.15
# ---- the buttress: where it ends, by rank (0 the face, deeper ranks further out and darker)
wob = lambda s, n=40: np.cumsum(np.random.default_rng(s).normal(0, 0.16, n))
tw, fw, ew, ww = wob(1), wob(2), wob(3), wob(4)
def top_line(x, out): return -5.3 - out * 0.5 + 0.22 * tw[int((x + 6) * 3.1) % 40] + max(0, x - 1.4) * 0.75 - max(0, -1.6 - x) * 0.55
def foot_line(x, out): return 0.95 + out * 0.5 + 0.2 * fw[int((x + 6) * 3.0) % 40] - max(0, x - 1.7) * 0.9 + max(0, 1.2 - x) * 0.42   # an outcrop: its underside runs back down to the cliff (west), never a slab hanging in the water
def east_edge(y, out): return 2.5 + out * 0.45 + 0.18 * ew[int((y + 8) * 2.2) % 40] - 0.04 * (y + 2)
def west_edge(y, out): return -9.0
cols = F.columns(X0 - 0.4, X1 + 0.4, lambda x: -7.0, 3.4, rng, r=0.2, rows=6, lean=0.03, top_rough=0.25, seg=(0.5, 2.6), z0=0.0, mat=0)
box_x, box_t, box_b = OW + JW - 0.06, CV1 + 0.1, 0.1     # the frame's box: the columns are cut away inside it
kept = 0
for p in cols:
    c = p.centre(); out = np.clip(-c[2] / 0.34 - 0.5, 0, 4.5) * 0.4                # how far behind the face this column stands
    v = p.verts(); ymin, ymax = v[:, 1].min(), v[:, 1].max()
    if c[0] > east_edge(c[1], out) or c[0] < west_edge(c[1], out) or ymin < top_line(c[0], out) - 0.25 or ymax > foot_line(c[0], out) + 0.25: continue
    p.tone *= (1 - 0.10 * min(out / 0.4, 4.5)) * 1.42                                 # the cliff round it is a lighter grey than the builder's basalt
    near = min(east_edge(c[1], out) - c[0], c[0] - west_edge(c[1], out), ymin - top_line(c[0], out) + 0.25, foot_line(c[0], out) + 0.25 - ymax)
    if near < 0.5 and rng.random() < 0.6: F.knock_corners(p, rng, int(rng.integers(1, 3)), 0.09)
    parts = [p]
    if v[:, 0].max() > -box_x and v[:, 0].min() < box_x and ymax > box_t and ymin < box_b:    # split round the frame's box
        parts = [p.copy().cut((1, 0, 0), -box_x), p.copy().cut((-1, 0, 0), -box_x), p.copy().cut((-1, 0, 0), box_x).cut((1, 0, 0), box_x).cut((0, 1, 0), box_t), p.copy().cut((-1, 0, 0), box_x).cut((1, 0, 0), box_x).cut((0, -1, 0), -box_b)]
    for q in parts:
        if not q.empty(): sc.add(q); kept += 1
# ---- the doorway, dressed out of the rock: its edges wander (worn), never ruled
wx = 0.022 * (noise(0.5, 31, 2) - 0.5) * 2; wy = 0.022 * (noise(0.5, 32, 2) - 0.5) * 2
Xw, Yw = X + wx, Y + wy; aX = np.abs(Xw)
fine = noise(0.06, 6, 2); wear = noise(0.3, 7, 3); big = noise(1.3, 9, 2)
opening = (aX < OW) & (Yw > -OH) & (Y < 0.0)
jamb = (aX >= OW) & (aX < OW + JW) & (Yw > CV1) & (Y < 0.14)
flare = np.clip((CV0 - Yw) / (CV0 - CV1), 0, 1)
cav = (Yw <= CV0) & (Yw > CV1 - 0.12) & (aX < OW + JW + 0.06 + 0.26 * flare ** 2)
torus = (Yw <= TR0) & (Yw > TR1) & (aX < OW + JW + 0.05)
lint = (aX < OW) & (Yw <= -OH) & (Yw > CV0)
sill = (aX < OW + JW + 0.12) & (Yw >= -0.02) & (Yw < 0.26)
hd = 0.20 + 0.035 * (wear - 0.5) + 0.006 * fine + 0.03 * (big - 0.5)
hd = np.where(torus, hd + 0.07 * np.sqrt(np.clip(1 - ((Yw - (TR0 + TR1) / 2) / ((TR0 - TR1) / 2)) ** 2, 0, 1)), hd)
hd = np.where(cav, hd + 0.30 * flare ** 2 + 0.011 * np.cos(Xw * 2 * np.pi / 0.22) * (Yw > CV1), hd)
hd = np.where(cav & (Yw <= CV1), hd + 0.34, hd)
sy = (CV0 + CV1) / 2 + 0.05                                                           # the winged sun, low relief
disc = np.clip(1 - np.hypot(Xw, Yw - sy) / 0.2, 0, 1); wu = np.clip((aX - 0.22) / 1.15, 0, 1)
wtop = sy - 0.13 + 0.03 * wu; wbot = sy + 0.17 - 0.27 * wu ** 1.3
wing = (aX > 0.21) & (aX < 1.37) & (Yw > wtop) & (Yw < wbot); tier = np.clip((Yw - wtop) / np.maximum(wbot - wtop, 1e-3), 0, 1)
feath = np.where(tier < 0.38, 0.85, np.where(tier < 0.66, 0.7 + 0.3 * (0.5 + 0.5 * np.cos(aX * 2 * np.pi / 0.09)), 0.55 + 0.45 * (0.5 + 0.5 * np.cos(aX * 2 * np.pi / 0.14))))
feath = feath - 0.35 * (np.abs(tier - 0.38) < 0.04) - 0.35 * (np.abs(tier - 0.66) < 0.04)
ure = (np.abs(aX - 0.27) < 0.05) & (Yw > sy - 0.02) & (Yw < sy + 0.2)
hd = np.where(cav, hd + 0.05 * np.clip(disc * 4, 0, 1) + 0.035 * wing * feath + 0.035 * ure, hd)
tmp = os.path.join(tempfile.gettempdir(), 'hiero_door.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
gimg = Image.new('L', (W, H), 0); dg = ImageDraw.Draw(gimg); font = ImageFont.truetype(tmp, int(0.5 * K))
for side, signs in ((-1, ['sa', 'cobra', 'wedjat', 'ankh']), (1, ['road', 'legs', 'night', 'star'])):
    for k, nm in enumerate(signs):
        if nm in HG: dg.text(((side * (OW + JW / 2) - X0) * K, (-OH + 0.35 + k * 0.72 - Y0) * K), HG[nm], font=font, fill=255, anchor='mt')
sign = ndimage.gaussian_filter(np.asarray(gimg).astype(float) / 255, 2.0) * np.clip((noise(0.35, 8, 3) - 0.24) * 8, 0, 1)   # worn away in places
hd = hd - 0.045 * sign
# a crack down through the cornice and the lintel into the east jamb, and old spalls off the arrises
cx = 0.55 + 0.1 * np.sin(Y * 2.3) + 0.06 * (noise(0.4, 41, 2) - 0.5) * 2 + (Y + OH) * 0.16
crack = np.clip(1 - np.abs(X - cx) / (0.012 + 0.01 * wear), 0, 1) * (Y < -OH + 1.5) * np.clip((noise(0.8, 42, 2) - 0.2) * 6, 0, 1)
hd = hd - 0.08 * crack
spall = np.clip((noise(0.22, 43, 2) - 0.6) * 7, 0, 1)
edge_d = ndimage.distance_transform_edt(jamb | cav | torus | lint | sill) / K
hd = hd - 0.07 * spall * np.clip(1 - edge_d / 0.09, 0, 1)
chip = (X > OW + JW - 0.2) & (Yw < CV0 - 0.2) & ((X - (OW + JW - 0.2)) * 1.3 + (Yw - (CV0 - 0.2)) * -0.9 > 0.05 + 0.05 * (wear - 0.5))
chip2 = (X < -OW - JW + 0.16) & (Y > -0.6) & ((-X - (OW + JW - 0.16)) * 1.1 + (Y + 0.6) * 0.7 > 0.3 + 0.06 * (wear - 0.5))   # the west jamb's foot knocked off
dressed = (jamb | cav | torus | lint | sill) & ~chip & ~chip2
# the opening: splayed reveals falling back 1.1 m over a hand's width and a half (so the east reveal takes the light),
# a soffit, and a worn step up at the sill
back = -1.1
rv = np.minimum(np.clip((OW - aX) / 0.2, 0, 1), np.clip((Yw + OH) / 0.2, 0, 1))
zo = 0.2 + (back - 0.2) * rv ** 0.8
step = np.clip((Y + 0.2) / 0.2, 0, 1) * (Y < 0.0); zo = np.maximum(zo, np.where(Y > -0.22, -0.45 + 0.02 * fine, -9))
field = np.where(opening, zo, hd).astype(np.float32)
tone_d = (0.60 + 0.07 * (big - 0.5) + 0.05 * (wear - 0.5)) * (1 - 0.35 * sign) * (1 - 0.4 * crack)     # the same dark rock, tooled: a little paler than the columns
sc.add_field(np.where(dressed | opening, field, -9).astype(np.float32), dressed & ~opening, DR, tone=tone_d.astype(np.float32))
sc.add_field(np.where(opening, field, -9).astype(np.float32), opening, DR, tone=(tone_d * np.clip(0.6 - 0.56 * rv ** 0.7, 0.04, 1)).astype(np.float32))   # inside: the reveals, then the dark
res = sc.render(silt=0.32, seed=29, shadow=3.2)
rgb, a = res['rgb'], res['a']
# growth in a few colonies on the broken rock, never on the dressed faces; a pale drift of silt on the sill and the step
Xd = X0 + (np.arange(rgb.shape[1]) + 0.5) / PPM; Yd = Y0 + (np.arange(rgb.shape[0]) + 0.5) / PPM; Xd, Yd = np.meshgrid(Xd, Yd)
dn = lambda m: sc.down(m.astype(np.float32))
grow = (rock.noise(rgb.shape[:2], 0.28 * PPM, 14, 3) > 0.72) & (rock.noise(rgb.shape[:2], 1.5 * PPM, 15, 2) > 0.58) & (dn(dressed | opening) < 0.05)
rgb = np.where(grow[..., None], rgb * 0.6 + np.array([46, 47, 40]) * 0.4, rgb)
img = np.dstack([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)
Image.fromarray(img, 'RGBA').save('assets/temple/door.png')
print('baked assets/temple/door.png', img.shape[1], 'x', img.shape[0], 'origin px', (-X0 * PPM, -Y0 * PPM), 'pieces', kept)
