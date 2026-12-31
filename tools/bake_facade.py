# (10.0.29, owner: rock is built, never smudged; "less things geometric") Sunken Sand's front, rebuilt with the rock
# builder (tools/rock). Before (9.15.4-9.17, tools/bake_sunken.py in git history) it was one flat height field: towers
# ruled with a straightedge, a cliff drawn as stripes that faded out soft at the picture's edges, a terrace with a
# zigzag foot. Now: a mass of the seamount's columnar basalt that ENDS BY BREAKING all round, rank behind rank; a
# terrace of bedded rock, its front broken; and on it a pylon BUILT of squared blocks (Philae, Edfu): two battered
# towers with their torus rolls and cavetto cornices, the east tower's outer top corner fallen (its blocks lie on the
# terrace), the gate between with its cornice and winged sun, signs incised down its jambs, the way in a real recess
# with splayed reveals. The towers' faces stay plain: the owner's two paintings hang there (js/tunnel.js drawFacade).
# References: the first pylon at Philae and the pylon at Edfu (Wikimedia Commons, as 9.15.4); the rock builder's own.
# Usage: python3 tools/bake_facade.py -> assets/temple/facade.webp (24 px to the metre, the gateway's sill at 432, 576:
# js/tunnel.js FAC, unchanged) and facade_pts.json (where the guardian's light lies in the carving)
import json, os, re, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from fontTools.ttLib import TTFont
sys.path.insert(0, 'tools')
import rock, egypt_relief as ER
from rock import fracture as F

PPM, SS = 24, 2; FW, FH = 36.0, 30.0
X0, Y0 = -FW / 2, -24.0
sc = rock.Scene(X0, Y0, FW, FH, PPM, SS, ('basalt',)); MAS = sc.mat_id('masonry'); LIME = sc.mat_id('limestone')
X, Y = sc.grid(); H, W = X.shape; K = PPM * SS
rng = np.random.default_rng(77)
def noise(scale_m, seed, octaves=3): return rock.noise((H, W), scale_m * K, seed, octaves)
wob = lambda s, n=64, a=0.5: np.cumsum(np.random.default_rng(s).normal(0, a, n)) - np.cumsum(np.random.default_rng(s).normal(0, a, n))[n // 2]
tw, fw, ew, ww = wob(1), wob(2), wob(3), wob(4)
# ---- the cliff: columnar basalt, ending by breaking; the ranks behind reach further and are darker
def top_line(x, out): return -22.2 - out + 0.5 * tw[int((x + 20) * 1.3) % 64] + 0.012 * x * x
def foot_line(x, out): return 4.6 + out * 0.6 + 0.35 * fw[int((x + 20) * 1.2) % 64] - 0.012 * x * x
def east_edge(y, out): return 16.3 + out + 0.5 * ew[int((y + 26) * 0.9) % 64]
def west_edge(y, out): return -16.3 - out + 0.5 * ww[int((y + 26) * 0.9) % 64]
kept = 0
for p in F.columns(X0 - 1, -X0 + 1, lambda x: -26.0, 7.0, rng, r=0.5, rows=4, lean=0.02, top_rough=0.4, seg=(1.2, 5.5), z0=-0.4, mat=0):
    c = p.centre(); out = np.clip((-0.4 - c[2]) / 0.8 - 0.5, 0, 3) * 0.55; v = p.verts(); ymin, ymax = v[:, 1].min(), v[:, 1].max()
    if c[0] > east_edge(c[1], out) or c[0] < west_edge(c[1], out) or ymin < top_line(c[0], out) - 0.6 or ymax > foot_line(c[0], out) + 0.6: continue
    p.tone *= (1 - 0.12 * out / 0.55) * 1.3
    if rng.random() < 0.25: F.knock_corners(p, rng, 1, 0.15)
    sc.add(p); kept += 1
# ---- the terrace: bedded rock standing forward of the cliff, its front and ends broken
for p in F.jointed(-17.6, 17.6, 0.0, 4.2, rng, bed=(0.5, 1.2), joint=(1.2, 4.0), dip=0.012, depth=2.4, z0=2.6, mat=LIME, ledge=0.05):
    c = p.centre(); v = p.verts()
    if abs(c[0]) > 17.3 + 0.5 * ew[int(c[1] * 3 + 9) % 64] - c[1] * 0.5 or v[:, 1].max() > 2.3 + 0.9 * fw[int((c[0] + 20) * 0.7) % 64] + 0.4: continue
    p.cut((0, -1, 0), 0.0); p.tone *= 0.8
    if p.empty() or np.ptp(p.verts()[:, 1]) < 0.2: continue
    if c[1] > 1.2 or abs(c[0]) > 15.5: F.knock_corners(p, rng, int(rng.integers(1, 4)), 0.14)
    if not p.empty(): sc.add(p)
# ---- the pylon, built: squared blocks inside each battered tower; the gate between
TT, CX, BOT, TOP = -20.0, 7.6, 6.0, 5.1
bat = (BOT - TOP) / -TT
GT, DW, DH = -13.5, 1.8, 8.5
GZ = 1.8    # the gate stands a hand proud of the towers it is built between
def carve(p, xa, xb, ya, yb):
    v = p.verts()
    if v[:, 0].max() <= xa or v[:, 0].min() >= xb or v[:, 1].max() <= ya or v[:, 1].min() >= yb: return [p]
    return [q for q in (p.copy().cut((1, 0, 0), xa), p.copy().cut((-1, 0, 0), -xb), p.copy().cut((-1, 0, 0), -xa).cut((1, 0, 0), xb).cut((0, 1, 0), ya), p.copy().cut((-1, 0, 0), -xa).cut((1, 0, 0), xb).cut((0, -1, 0), -yb)) if not q.empty()]
def gone(cx, x, y):          # the east tower's outer top corner has fallen; a few stones are out of the west tower's top
    if cx > 0: return (x - cx) * 0.75 - (y - TT) * 1.0 > 2.7 + 0.5 * ew[int((x + y) * 1.7) % 64]
    return False
fallen = []
for cx in (-CX, CX):
    r2 = np.random.default_rng(13 + int(cx))
    for p in F.masonry(cx - BOT - 0.5, cx + BOT + 0.5, TT, 0.0, r2, course=(1.0, 1.45), length=(1.8, 3.8), depth=1.5, z0=1.5, gap=0.03, mat=MAS):
        p.cut((1, -bat, 0), cx + BOT).cut((-1, -bat, 0), BOT - cx).cut((0, -1, 0), -TT).cut((0, 1, 0), 0.0)
        if p.empty(): continue
        c = p.centre()
        if gone(cx, c[0], c[1]): continue
        edge = BOT + bat * c[1] - abs(c[0] - cx)
        if edge < 1.0 and r2.random() < 0.35: F.knock_corners(p, r2, int(r2.integers(1, 3)), 0.12)
        if cx > 0 and (c[0] - cx) * 0.75 - (c[1] - TT) > 1.4 and r2.random() < 0.5:                      # beside the break: cracked, slipped
            for q in F.shatter(p, r2, 1):
                qc = q.centre()
                if (qc[0] - cx) * 0.75 - (qc[1] - TT) > 2.0: continue                                      # (10.0.30) a fragment out past the break has nothing under it: one hung in the water over the fallen corner
                q.move(t=(r2.uniform(0, 0.05), r2.uniform(0, 0.04), 0), R=rock.rot(0, 0, r2.normal(0, 0.02))); sc.add(q)
            continue
        for q in carve(p, -DW, DW, -DH, 0.5): sc.add(q)
for p in F.masonry(-3.4, 3.4, GT, 0.0, np.random.default_rng(31), course=(0.8, 1.05), length=(1.2, 2.2), depth=1.6, z0=GZ, gap=0.03, mat=MAS):
    p.cut((1, 0, 0), 3.3).cut((-1, 0, 0), 3.3).cut((0, -1, 0), -GT).cut((0, 1, 0), 0.0)
    if p.empty(): continue
    for q in carve(p, -DW, DW, -DH, 0.5): sc.add(q)
# what fell from the east tower lies on the terrace at its foot (clear of the statue and the fires)
sc.add_all(rock.settle(np.random.default_rng(5), 10.2, 14.2, 0.0, 16, (0.25, 1.25), 12.4, 0.9, 3, 0.5, 2.5, squared=0.85, mat=MAS))
# ---- dressed and carved work, as surfaces over the blocks: torus rolls, cavetto cornices, the gate's jamb faces and signs
wx = 0.05 * (noise(1.2, 31, 2) - 0.5) * 2; Xw, Yw = X + wx, Y + 0.05 * (noise(1.2, 32, 2) - 0.5) * 2      # worn edges wander
wear = noise(0.9, 3, 3); fine = noise(0.12, 4, 2); big = noise(5.0, 5, 3)
fld = np.full((H, W), -9.0, np.float32); msk = np.zeros((H, W), bool)
for cx in (-CX, CX):
    hw = BOT + bat * Yw; ed = hw - np.abs(Xw - cx)
    brk = ((Xw - cx) * 0.75 - (Yw - TT) > 2.2 + 1.5 * (noise(0.7, 44, 2) - 0.5)) if cx > 0 else np.zeros((H, W), bool)
    tor = (ed > -0.05) & (ed < 0.4) & (Yw > TT) & (Y < 0) & ~brk
    fld = np.where(tor, 1.5 + 0.16 * np.sqrt(np.clip(1 - ((ed - 0.17) / 0.22) ** 2, 0, 1)), fld); msk |= tor
    fl = np.clip((TT - Yw) / 1.6, 0, 1); cav = (np.abs(Xw - cx) < TOP + 0.6 * fl) & (Yw <= TT) & (Yw > TT - 1.6) & ~brk
    lab, nl = ndimage.label(cav)                                                                           # (10.0.30) one piece only: the break's noise left a crumb of cornice hanging in the water past it
    if nl > 1: cav = lab == (1 + int(np.argmax(ndimage.sum(cav, lab, range(1, nl + 1)))))
    fld = np.where(cav, 1.55 + 0.55 * fl ** 2 + 0.025 * np.cos((Xw - cx) * 2 * np.pi / 0.5) * (fl < 0.9) + 0.03 * (wear - 0.5), fld); msk |= cav
fl = np.clip((GT - Yw) / 1.2, 0, 1); gc = (np.abs(Xw) < 3.5 + 0.4 * fl) & (Yw <= GT) & (Yw > GT - 1.2)
sy_ = GT - 0.6; disc = np.clip(1 - np.hypot(Xw, Yw - sy_) / 0.4, 0, 1); aX = np.abs(Xw)
wing = (aX > 0.4) & (aX < 3.0) & (np.abs(Yw - sy_) < 0.3 * (1 - (aX - 0.4) / 2.6) + 0.05)
fld = np.where(gc, GZ + 0.05 + 0.42 * fl ** 2 + 0.07 * np.clip(disc * 4, 0, 1) + 0.05 * wing * (0.6 + 0.4 * np.cos(aX * 2 * np.pi / 0.2)), fld); msk |= gc
# the gate's jambs: a dressed face a finger proud of the blocks, signs incised down it, worn away in places
tmp = os.path.join(tempfile.gettempdir(), 'hiero_fac.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1)); names = [n for n in ('sa', 'cobra', 'wedjat', 'ankh', 'road', 'legs', 'night', 'star', 'sun', 'water', 'god', 'man') if n in HG]
gimg = Image.new('L', (W, H), 0); dg = ImageDraw.Draw(gimg); font = ImageFont.truetype(tmp, int(0.85 * K))
for side in (-1, 1):
    for k in range(9): dg.text(((side * 2.55 - X0) * K, (-DH - 0.2 + k * 0.95 + 0.6 - Y0) * K), HG[names[(k * 5 + (side > 0) * 3) % len(names)]], font=font, fill=255, anchor='mt')
sign = ndimage.gaussian_filter(np.asarray(gimg).astype(float) / 255, 1.3) * np.clip((noise(1.0, 8, 3) - 0.3) * 8, 0, 1)
jf = (aX > DW) & (aX < 3.25) & (Yw > GT + 0.1) & (Y < 0)
fld = np.where(jf, GZ + 0.03 + 0.02 * (wear - 0.5) - 0.06 * sign, fld); msk |= jf
# the way in: splayed reveals falling back 2.4 m, the east one taking the light; a worn sill
op = (aX < DW) & (Yw > -DH) & (Y < 0)
rv = np.minimum(np.clip((DW - aX) / 0.45, 0, 1), np.clip((Yw + DH) / 0.45, 0, 1)); zo = GZ + (0.2 - GZ) * rv ** 0.8
zo = np.maximum(zo, np.where(Y > -0.3, GZ - 0.5, -9))
tone = (0.97 + 0.08 * (big - 0.5) + 0.06 * (wear - 0.5)) * (1 - 0.3 * sign)
sc.add_field(fld, msk & ~op, MAS, tone=tone.astype(np.float32))
sc.add_field(zo.astype(np.float32), op, MAS, tone=(tone * np.clip(0.75 - 0.72 * rv ** 0.7, 0.03, 1)).astype(np.float32))
res = sc.render(silt=0.3, seed=77, shadow=4.0)
rgb, a = res['rgb'], res['a']
# growth in a few colonies on the broken rock only; the water's cool tint, as the rest of the temple
dn = lambda m: sc.down(m.astype(np.float32)); Xd = X0 + (np.arange(rgb.shape[1]) + 0.5) / PPM; Yd = Y0 + (np.arange(rgb.shape[0]) + 0.5) / PPM; Xd, Yd = np.meshgrid(Xd, Yd)
pyl = (np.abs(np.abs(Xd) - CX) < 6.3) & (Yd < 0) | (np.abs(Xd) < 3.6) & (Yd < 0) & (Yd > GT - 1.3)
grow = (rock.noise(rgb.shape[:2], 1.1 * PPM, 14, 3) > 0.7) & (rock.noise(rgb.shape[:2], 5.0 * PPM, 15, 2) > 0.56) & ~pyl
rgb = np.where(grow[..., None], rgb * 0.62 + np.array([44, 46, 40]) * 0.38, rgb)
rgb = ER.water(rgb, 0.14)
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8), 'RGBA').save('assets/temple/facade.webp', quality=90, method=6)
sd = dn(sign); ys_, xs_ = np.nonzero(sd > 0.4); pick = np.random.default_rng(9).choice(len(xs_), size=min(200, len(xs_)), replace=False)
pts = [[round(float(Xd[ys_[i], xs_[i]]), 2), round(float(Yd[ys_[i], xs_[i]]), 2)] for i in pick]
json.dump(pts, open('assets/temple/facade_pts.json', 'w'))
print('facade', rgb.shape[1], rgb.shape[0], 'sill at', -X0 * PPM, -Y0 * PPM, 'columns', kept, 'points', len(pts))
