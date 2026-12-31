# (9.15.4; docs/PLAN_TUNNEL.md step 9) Sunken Sand, the rock-cut temple at the tunnel's far end, in the west wall at the
# trench's mouth (about 1,560 m). Three pictures, all height fields lit from the upper left in true colour (the game's
# light and water do the rest), the signs the game's own hieroglyph font:
#  hall.webp    the inner hall's far wall in section (as the tunnel's: 34 m long, 12 m high): a dado, a tall register of
#               great figures with columns of signs between, a register of boats and offerings, a frieze of the winged
#               vulture's feathers under the roof, two domes cut up into the roof where old fires burn (sooted), the
#               great doorway out at the west end and the low door to the tunnel at the east, fallen stone, silt.
#  column.png   a papyrus-bundle column (Karnak, Luxor; the owner's temple pictures 1 and 3): bulging foot on a round
#               base, the shaft carved with a band of signs and bound by five bands under an open papyrus capital and
#               its square abacus; worn and silted, 10 m.
#  facade.webp  the temple's front seen from the trench: a pylon (Philae, Edfu; the owner's picture 2) of two battered
#               towers with torus edges and cavetto cornices, great figures and columns of signs cut in them, the
#               flagpole niches, the gateway with its own cornice and winged sun, on a terrace of rock broken off below
#               and fading into the cliff of columnar basalt round it. The four colossi in front of it are the Osiris
#               statue (tools/bake_statue_osiris.py), drawn by js/temple.js.
# Usage: python3 tools/bake_sunken.py -> assets/temple/hall.webp, column.png, facade.webp
import json, os, re, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from fontTools.ttLib import TTFont

tmp = os.path.join(tempfile.gettempdir(), 'hiero_sunk.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
L = np.array([-0.5, -0.68, 0.53]); L /= np.linalg.norm(L)
os.makedirs('assets/temple', exist_ok=True)
def noiseF(NY, NX, ppm):
    def noise(scale, seed, octaves=4):
        r = np.random.default_rng(seed); out = np.zeros((NY, NX)); a = 1.0; tot = 0
        for o in range(octaves):
            s = scale / 2 ** o; g = r.random((int(NY / ppm / s) + 3, int(NX / ppm / s) + 3))
            out += a * ndimage.zoom(g, (NY / g.shape[0] * 1.03, NX / g.shape[1] * 1.03), order=3)[:NY, :NX]; tot += a; a *= 0.5
        return out / tot
    return noise
def shade(h, ppm, k=1.2):
    gy, gx = np.gradient(ndimage.gaussian_filter(h, 0.7) * ppm * k)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return np.clip((n * L).sum(2), 0, 1), n
def text(draw, xy, nm, font, anchor='ms'):
    if nm in HG: draw.text(xy, HG[nm], font=font, fill=255, anchor=anchor)
FIG = ['god', 'man', 'mummy', 'ba', 'vulture', 'owl', 'cobra', 'ka', 'akh']
SM = ['ankh', 'djed', 'sa', 'wedjat', 'sun', 'star', 'water', 'nun', 'shen', 'nfr', 'hotep', 'reed', 'bread', 'house', 'road', 'night', 'sky', 'heart', 'fish', 'eye', 'pool']

# ================= the hall's far wall =================
# (9.16.0, owner: cool, never cosy; "your textures look kind of flat"; the carvings "not just an outline... a bit more
# faded... a bit of color") the hall in section as the tunnel is: its far wall of dressed limestone blocks (courses, worn
# joints, a shade to each block), great figures and offerings in raised relief with faded paint (tools/egypt_relief.py,
# after the painted reliefs of Seti I's temple at Abydos), the feather frieze, scars where the face spalled; the two
# domes lit from inside by their fires, a little soot; the doorways framed; and the seamount's rock in section round it,
# fading into the dark. Its frame is written to assets/temple/hall.json for js/tunnel.js.
import sys; sys.path.insert(0, 'tools')
import egypt_relief as ER
PPM = 32; LEN, HT = 34.0, 12.0; DOMES = [11.0, 23.0]; DW, DH = 4.6, 2.2
U0, U1, V0, V1 = -7.0, LEN + 7.0, -(HT + DH + 6.0), 5.0
NX, NY = int((U1 - U0) * PPM), int((V1 - V0) * PPM)
rng = np.random.default_rng(41)
U, V = np.meshgrid(U0 + (np.arange(NX) + 0.5) / PPM, V0 + (np.arange(NY) + 0.5) / PPM)
roof = np.full(U.shape, -HT)
for dc in DOMES:
    d = np.abs(U - dc) / (DW / 2); roof = np.minimum(roof, np.where(d < 1, -HT - DH * np.sqrt(np.clip(1 - d ** 2, 0, 1)) ** 0.8, -HT))
inside = (U > 0) & (U < LEN) & (V < 0) & (V > roof)
# (10.0.0, owner: the rock's edges "like you got a finger and just smudge it on a white window") the rock round the hall
# is built as solids by tools/rock, as the tunnel's is: jointed blocks hewn along the hall's true outline in flat chisel
# faces with their own shade, the domes cut the same way. How it ends: the light stops (solid to the picture's edge,
# darkening to the game's fill); never soft, never see-through. The floor line stays (the silt covers it).
import rock
RK = rock.passage(inside, 0.0, 0.0, PPM, 'basalt', 41, depth=0.6, reach=7.5, silt=0.15, facet=(0.3, 1.0))
dist_out = np.clip(RK['sd'], 0, None)
rockH, rockC = ER.rock_beds(U, V, PPM, rng, U0, U1, V0, V1)
bh, btone = ER.blocks(U, V, PPM, rng)
car = ER.Carver(U.shape); colx = lambda u: (u - U0) * PPM; rowy = lambda v: (v - V0) * PPM
x = 4.6
while x < LEN - 3.5:
    if rng.random() < 0.6: car.sign(['god', 'man', 'mummy', 'ba', 'vulture', 'owl', 'cobra', 'ka', 'akh'][rng.integers(9)], colx(x), rowy(-1.2), 3.4 * PPM, paint=int(rng.integers(0, 6))); x += rng.uniform(2.6, 3.2)
    else:
        for k in range(7): car.sign(['ankh', 'djed', 'sa', 'wedjat', 'sun', 'star', 'water', 'nun', 'shen', 'nfr', 'hotep', 'reed', 'bread', 'house', 'road', 'night', 'sky', 'heart', 'fish', 'eye', 'pool'][rng.integers(21)], colx(x), rowy(-5.2 + k * 0.6), 0.55 * PPM, paint=int(rng.integers(0, 6)) if rng.random() < 0.5 else 0, anchor='mt')
        x += rng.uniform(1.0, 1.4)
x = 4.4
while x < LEN - 3.5:
    car.sign(['boat', 'boat', 'god', 'bread', 'pot', 'ba', 'sun'][rng.integers(7)], colx(x), rowy(-6.3), 2.0 * PPM, paint=int(rng.integers(0, 6))); x += rng.uniform(2.2, 2.8)
reliefH, fig, pidx = car.relief(PPM, depth=0.08, soft=0.06)
lines = sum(np.clip(1 - np.abs(V - lv) / 0.03, 0, 1) for lv in (-0.9, -5.6, -9.0, -10.1))
feather = ((V < -10.15) & (V > -11.6)) * (0.5 + 0.5 * np.cos(U * 2 * np.pi / 0.32)) * np.clip((V + 11.6) / 1.4, 0, 1)
wear = ER.noise(U.shape, PPM, 0.35, 10, 3); fine = ER.noise(U.shape, PPM, 0.06, 11, 2)
spall = np.clip((ER.noise(U.shape, PPM, 2.5, 8, 4) + 0.2 * np.clip(1 - (-V) / 1.6, 0, 1) - 0.72) * 9, 0, 1)
wallH = 0.004 * fine + 0.01 * wear + bh + reliefH - 0.02 * lines + 0.015 * feather
wallH = wallH * (1 - spall) + spall * (-0.03 + 0.04 * ER.noise(U.shape, PPM, 0.3, 12, 3))
H = wallH
dif, n = ER.shade(H, PPM, 1.1); occ = ER.ao(H, PPM, 5.0, 0.3)
stone = ER.STONE * (0.9 + 0.14 * ER.noise(U.shape, PPM, 3.0, 13, 3))[..., None] * btone[..., None] * (0.95 + 0.07 * wear)[..., None]
col = stone * (1 - 0.12 * spall[..., None])                                                # (10.0.0) the wall runs on behind the rock's broken edge (a band of another colour there drew the true outline as a ruled line)
col = np.where(inside[..., None], ER.paint_over(col, fig, pidx, wear), col)
col = col * (1 - 0.15 * (np.dstack([lines] * 3) > 0.3))
damp = np.clip(1 - (-V) / 1.4, 0, 1) * inside; col = col * (1 - 0.22 * damp[..., None])
col = col * (0.42 + 0.7 * dif)[..., None] * occ[..., None]
silt = (inside & (-V < 0.3 + 0.15 * ER.noise(U.shape, PPM, 0.8, 17, 2))).astype(float)
col = col * (1 - 0.6 * silt[..., None]) + np.array([128, 124, 114]) * 0.6 * silt[..., None]
for dc in DOMES:   # each dome lit from within by its fire: pale stone, a smudge of soot, the ledge and bowl; (10.0.0) its mouth is the rock's own hewn edge (tools/rock), no drawn rim
    top = -HT - DH; soot = np.exp(-(((U - dc) / 0.6) ** 2) - (((V - (top + 0.3)) / 0.45) ** 2)) * inside; col = col * (1 - 0.35 * soot[..., None])
    led = (np.abs(U - dc) < 0.8) & (V > -HT - 0.66) & (V < -HT - 0.5); col = np.where(led[..., None], np.array([118, 116, 110.0]), col)
    bowl = (np.abs(U - dc) < 0.36 - 0.5 * np.clip(V - (-HT - 0.84), 0, 0.2)) & (V > -HT - 0.84) & (V < -HT - 0.66); col = np.where(bowl[..., None], np.array([70, 66, 60.0]), col)
for (dcx, dhw, dht) in ((2.2, 1.7, 8.0), (LEN - 1.6, 1.1, 4.0)):   # the doorways, each in its dressed frame with a lit reveal
    fr = (np.abs(U - dcx) < dhw + 0.45) & (V > -dht - 0.55) & (V < 0) & ~((np.abs(U - dcx) < dhw) & (V > -dht)) & inside
    lit = np.where(U < dcx - dhw, 1.15, np.where(U > dcx + dhw, 0.82, np.where(V < -dht, 1.1, 1.0)))
    col = np.where(fr[..., None], ER.STONE * 0.78 * lit[..., None] * (0.88 + 0.12 * fine)[..., None] * occ[..., None], col)
    op = (np.abs(U - dcx) < dhw) & (V > -dht) & (V < 0); rv = op & (U > dcx + dhw - 0.3)
    inner = np.dstack([10 + 0 * U, 12 + 0 * U, 15 + 0 * U]) + (14 * np.clip(1 - (U - (dcx - dhw)) / (2 * dhw), 0, 1) * np.clip((V + dht) / dht, 0, 1))[..., None]
    col = np.where(op[..., None], np.where(rv[..., None], np.array([44, 44, 44]) * (0.6 + 0.4 * np.clip((V + dht) / dht, 0, 1))[..., None], inner), col)
col = col * (0.5 + 0.5 * RK['shade'])[..., None]                                          # (10.0.0) the rock's shade on the wall behind it, then the rock
ra = RK['a'][..., None]; col = RK['rgb'] * ra + col * (1 - ra)
col = ER.water(col, 0.14)
far = np.clip((RK['sd'] - 1.5) / 5.0, 0, 1); far = far * far * (3 - 2 * far)                  # the light stops: to the fill js/tunnel.js lays under the picture
col = col * (1 - far[..., None]) + np.array([9, 11, 14.0]) * far[..., None]
Image.fromarray(np.dstack([np.clip(col, 0, 255), np.full(U.shape, 255.0)]).astype(np.uint8), 'RGBA').save('assets/temple/hall.webp', quality=88, method=6)
json.dump({'ppm': PPM, 'u0': U0, 'v0': V0}, open('assets/temple/hall.json', 'w'))
print('hall', NX, NY)

# ================= the papyrus column =================
PPM = 48; CH, CW = 10.0, 3.0
NX, NY = int(CW * PPM), int((CH + 0.3) * PPM)
noise = noiseF(NY, NX, PPM)
xs = (np.arange(NX) - NX / 2) / PPM; ys = CH - np.arange(NY) / PPM        # y: metres up from the floor
X, Y = np.meshgrid(xs, ys)
R = np.where(Y < 0.5, 0.95, 0.72 + 0.14 * np.exp(-((Y - 0.9) / 0.7) ** 2) - 0.03 * (Y - 0.5) / 7)   # the round base, the bulging foot, the slight taper
cap0, cap1 = 7.3, 9.3
bell = np.clip((Y - cap0) / (cap1 - cap0), 0, 1); R = np.where(Y > cap0, 0.66 + 0.75 * bell ** 1.6, R)
R = np.where(Y > cap1, 0.95, R); R = np.where(Y > cap1 + 0.55, 0, R)       # the square abacus on top
shape = np.abs(X) < R
xn = np.clip(X / np.maximum(R, 1e-3), -1, 1); zc = np.sqrt(1 - xn ** 2)
nx_, nz_ = xn, zc
flute = np.where((Y > 1.6) & (Y < cap0), 0.05 * np.cos(np.arcsin(xn) * 8), 0)   # the bundle's stems as soft ribs
bands = sum(np.exp(-((Y - (6.4 + i * 0.16)) / 0.04) ** 2) for i in range(5))
gimg = Image.new('L', (NX, NY), 0); dg = ImageDraw.Draw(gimg); fs = ImageFont.truetype(tmp, int(0.5 * PPM)); rng = np.random.default_rng(5)
for k in range(8): text(dg, (NX / 2, (CH - 5.8 + k * 0.6) * PPM), SM[rng.integers(len(SM))], fs, 'mt')
text(dg, (NX / 2, (CH - 2.6) * PPM), 'cartouche', ImageFont.truetype(tmp, int(1.0 * PPM)), 'mt')
sign = ndimage.gaussian_filter(np.asarray(gimg).astype(float) / 255, 0.9) * (np.abs(X) < R * 0.6)
leaf = np.where(Y > cap0, 0.5 + 0.5 * np.cos(np.arcsin(xn) * 10 + (Y - cap0) * 0.0), 0) * (Y < cap1)
lam = np.clip(-0.55 * nx_ + 0.6 * nz_ + 0.15, 0, 1)
lam = lam * (1 - 0.35 * sign) * (1 + flute * 2) * (1 - 0.2 * leaf)
lam = np.where(Y > cap1, np.where(np.abs(X) < 0.95, 0.7, 0), lam)       # the abacus: a flat lit face
wear = noise(0.4, 9, 3)
base = np.dstack([150 + 16 * wear, 150 + 16 * wear, 146 + 15 * wear])
col = base * (0.35 + 0.8 * lam)[..., None] * (1 - 0.3 * bands)[..., None]
silt = np.clip((1.2 - Y) / 1.2, 0, 1) * 0.5; col = col * (1 - silt[..., None]) + np.array([128, 124, 114]) * silt[..., None]
col = ER.water(col * (0.8 + 0.12 * ER.noise(col.shape[:2], PPM, 0.6, 33, 3))[..., None], 0.16)   # (9.16.0) worn and seen through the water as the walls are (it stood out new and white)
alpha = shape.astype(float)
Image.fromarray(np.dstack([np.clip(col, 0, 255), ndimage.gaussian_filter(alpha, 0.6) * 255]).astype(np.uint8), 'RGBA').save('assets/temple/column.png')
print('column', NX, NY)

# (10.0.29) the façade is built by tools/bake_facade.py with the rock builder; its height-field painter that stood here is in git history.

# ================= (9.15.5, owner: "it should be lit up like an ancient Egypt pyramid still") the fire-stand =================
# A tall stone stand for the temple's old fires (Egyptian offering stands and the bronze fire bowls of the temples):
# a square plinth, a round foot, a shaft of bound papyrus stems swelling a little and narrowing under a lotus collar,
# and on it a shallow bronze bowl with a rolled lip, soot on its inside rim. 1.9 m; the flame is live (js/tunnel.js).
PPM = 64; BH, BW = 1.95, 1.3
NX, NY = int(BW * PPM), int((BH + 0.05) * PPM)
noise = noiseF(NY, NX, PPM)
xs = (np.arange(NX) - NX / 2) / PPM; ys = BH - np.arange(NY) / PPM
X, Y = np.meshgrid(xs, ys)
R = np.where(Y < 0.12, 0.34, np.where(Y < 0.22, 0.24, 0.115 + 0.03 * np.sin(np.clip((Y - 0.22) / 1.25, 0, 1) * np.pi)))   # plinth, foot, swelling shaft
R = np.where((Y > 1.47) & (Y < 1.62), 0.115 + 0.12 * np.clip((Y - 1.47) / 0.15, 0, 1) ** 1.5, R)                                      # the lotus collar opening out
bowl = (Y >= 1.62) & (Y < 1.86); R = np.where(bowl, 0.3 + 0.28 * np.sqrt(np.clip((Y - 1.62) / 0.24, 0, 1)), R)           # the bronze bowl
R = np.where((Y >= 1.86) & (Y < 1.9), 0.6, R); R = np.where(Y >= 1.9, 0, R)                                             # its rolled lip
square = Y < 0.12; shape = np.where(square, np.abs(X) < 0.34, np.abs(X) < R)
xn = np.clip(X / np.maximum(R, 1e-3), -1, 1); zc = np.sqrt(1 - xn ** 2)
lam = np.where(square, np.where(X < -0.2, 0.9, 0.62), np.clip(-0.55 * xn + 0.6 * zc + 0.15, 0, 1))
stems = np.where((Y > 0.22) & (Y < 1.47), 0.06 * np.cos(np.arcsin(xn) * 6), 0)
ties = sum(np.exp(-((Y - (1.38 + i * 0.03)) / 0.008) ** 2) for i in range(3))
wear = noise(0.2, 21, 3)
stone = np.dstack([150 + 16 * wear, 150 + 16 * wear, 146 + 15 * wear])
bronze = np.dstack([92 + 20 * wear, 70 + 14 * wear, 46 + 10 * wear])
isb = (Y >= 1.62)
col = np.where(isb[..., None], bronze, stone) * (0.35 + 0.8 * lam * (1 + stems))[..., None] * (1 - 0.3 * ties)[..., None]
col = np.where((isb & (Y > 1.84))[..., None], col * 0.55, col)                                                         # soot under the lip
silt = np.clip((0.3 - Y) / 0.3, 0, 1) * 0.4; col = col * (1 - silt[..., None]) + np.array([128, 124, 114]) * silt[..., None]
col = ER.water(col * 0.82, 0.16)
Image.fromarray(np.dstack([np.clip(col, 0, 255), ndimage.gaussian_filter(shape.astype(float), 0.6) * 255]).astype(np.uint8), 'RGBA').save('assets/temple/brazier.png')
print('brazier', NX, NY)
