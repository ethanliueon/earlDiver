# (9.17.1, owner: the temple "feels a bit too geometric... doesnt look very realistic"; "try really hard to improve it")
# What stands in front of the temple's walls, so the side view reads as a room and not a diagram. All height fields lit
# from the upper left in true colour, then a faint cool water tint as the walls have (tools/egypt_relief.py):
#   drift.png     silt banked against the foot of the walls, 10 m long and tiling: a low mound whose top wanders and
#                 swells, ripples along it, its crown catching the light, darker in its hollows; bedded below the floor
#   jar_lying.png a broken storage jar on its side (New Kingdom amphora: ovoid body, two handles, a pointed foot; its neck
#                 snapped off), faded painted bands, silt in its belly
#   jar_stand.png a squat storage jar standing, its rim chipped, a cracked lid beside it
#   sherds.png    a scatter of broken pottery and chips of plaster in the silt
#   block.png     a dressed block fallen from the roof, one face still carrying a strip of the painted frieze
#   near_rock.png a dark mass of broken rock for the foreground: out of focus, a faint rim where the fires catch it
# References: storage jars and amphorae from Deir el-Medina and Amarna (Wikimedia Commons, "Ancient Egyptian amphora",
# "Storage jar Amarna"); silt drifts in flooded tombs (photographs of KV63 and the flooded Osireion at Abydos).
# Usage: python3 tools/bake_temple_dressing.py -> assets/temple/dress/*.png
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, 'tools')
import egypt_relief as ER

OUT = 'assets/temple/dress'; os.makedirs(OUT, exist_ok=True)
L = np.array([-0.5, -0.68, 0.53]); L /= np.linalg.norm(L)
SAND = np.array([150, 144, 128.0]); CLAY = np.array([150, 104, 74.0]); STONE = ER.STONE
def lit(h, ppm, k=1.0):
    gy, gx = np.gradient(ndimage.gaussian_filter(h, 0.8) * ppm * k)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return np.clip((n * L).sum(2), 0, 1)
def save(name, col, alpha):
    col = ER.water(col, 0.12)
    Image.fromarray(np.dstack([np.clip(col, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), 'RGBA').save(f'{OUT}/{name}.png'); print(name, col.shape[1], col.shape[0])
def tile_noise(shape, ppm, scale, seed, octaves=4):   # wraps left to right, so the drift tiles
    H, W = shape; r = np.random.default_rng(seed); out = np.zeros(shape); a = 1.0; tot = 0
    for o in range(octaves):
        s = scale / 2 ** o; nx = max(2, int(round(W / ppm / s))); ny = max(2, int(H / ppm / s) + 3)
        g = r.random((ny, nx)); g = np.concatenate([g, g[:, :3]], 1)
        z = ndimage.zoom(g, (H / ny, (W * (nx + 3) / nx) / (nx + 3)), order=3, mode='grid-wrap')[:H, :W]
        out += a * z; tot += a; a *= 0.5
    return out / tot

# ---- the drift: 10 m long, 1.6 m tall picture; the floor line 1.0 m from its top
PPM = 100; W, H = 1000, 200; FLOOR = 140
xs = np.arange(W) / PPM; yy = (np.arange(H)[:, None] - FLOOR) / PPM            # metres below the floor line
top = -0.6 - 0.45 * (tile_noise((1, W), PPM, 3.0, 2, 3)[0] - 0.5) * 2 - 0.15 * (tile_noise((1, W), PPM, 0.8, 3, 2)[0] - 0.5) * 2   # (9.17.1) 0.3-1.0 m of silt
top = np.minimum(top, -0.05)                                                       # the top of the silt (negative is above the floor)
inside = yy > top[None, :]
d = np.clip(yy - top[None, :], 0, None)
h = np.sqrt(np.clip(d, 0, 0.6)) * 0.5 + 0.02 * np.sin(xs[None, :] * 2 * math.pi / 0.22 + 3 * tile_noise((H, W), PPM, 1.0, 4, 2)) * np.exp(-d / 0.15) \
    + 0.03 * tile_noise((H, W), PPM, 0.1, 5, 2)
shade = lit(h, PPM, 1.2)
col = SAND[None, None, :] * (0.55 + 0.55 * shade)[..., None] * (0.9 + 0.18 * tile_noise((H, W), PPM, 0.4, 6, 3))[..., None]
col = col * (1 - 0.35 * np.clip((yy - 0.05) / 0.5, 0, 1))[..., None]             # darker down in the bank
alpha = np.clip((yy - top[None, :]) / 0.03, 0, 1)
save('drift', col, alpha)

# ---- storage jars, turned solids: the profile of a New Kingdom amphora (a pointed foot, an ovoid body widest a little
# below the middle, a rounded shoulder, two loop handles from the shoulder to the neck, a narrow neck and a rolled rim),
# shaded as a body of revolution; the painted bands faint and broken; one lying on its side with its neck snapped off
def amphora(Hm, PPM, seed, broken=False):
    rng = np.random.default_rng(seed); W = int(Hm * 0.62 * PPM) + 30; H = int(Hm * PPM) + 20
    xs_ = (np.arange(W) - W / 2) / PPM; ys_ = (np.arange(H) - 10) / PPM; X, Y = np.meshgrid(xs_, ys_)
    t = Y / Hm                                                                         # 0 at the rim, 1 at the foot
    def prof(t):
        body = 0.215 * np.sin(np.clip((t - 0.17) / 0.86, 0, 1) * math.pi) ** 0.75 * (1 - 0.25 * np.clip((t - 0.6) / 0.4, 0, 1))
        neck = np.where(t < 0.17, 0.058 + 0.02 * np.exp(-((t - 0.02) / 0.03) ** 2), 0)
        return np.maximum(body, neck) * Hm * np.where(t > 0.97, np.clip((1.02 - t) / 0.05, 0, 1), 1)
    r = prof(t); dr = np.gradient(r, axis=0) * PPM
    m = (np.abs(X) < r) & (t >= 0) & (t <= 1.0)
    if broken: m &= t > 0.1 + 0.05 * (ER.noise(X.shape, PPM, 0.04, seed, 2) - 0.5) * 2    # the neck snapped off raggedly
    q = np.clip(X / np.maximum(r, 1e-4), -1, 1); z = np.sqrt(1 - q ** 2)
    n = np.dstack([q, -dr * z, z]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    shade = np.clip((n * L).sum(2), 0, 1)
    clay = CLAY * (0.86 + 0.22 * ER.noise(X.shape, PPM, 0.12, seed, 3))[..., None]
    wear = ER.noise(X.shape, PPM, 0.06, seed + 1, 2)
    for tb, w, c in ((0.36, 0.012, (70, 44, 36)), (0.4, 0.008, (70, 44, 36)), (0.5, 0.02, (84, 104, 124)), (0.62, 0.01, (70, 44, 36))):
        bm = m & (np.abs(t - tb) < w) & (wear > 0.4); clay = np.where(bm[..., None], clay * 0.5 + np.array(c, float) * 0.5, clay)
    col = clay * (0.32 + 0.82 * shade)[..., None]
    if broken:   # the dark inside seen through the break
        inner = m & (t < 0.16) & (np.abs(X) < r * 0.7); col = np.where(inner[..., None], np.array([30, 22, 18.0]), col)
    alpha = m.astype(float)
    from PIL import ImageDraw
    hi = Image.new('L', (W, H), 0); hd = ImageDraw.Draw(hi); hc = Image.new('L', (W, H), 0)
    if not broken:
        for sgn in (-1, 1):   # the handles: loops from the shoulder up to the neck
            x0 = W / 2 + sgn * 0.06 * Hm * PPM; x1 = W / 2 + sgn * 0.17 * Hm * PPM; y0 = 10 + 0.1 * Hm * PPM; y1 = 10 + 0.24 * Hm * PPM
            hd.arc([min(x0, x1) - 0.03 * Hm * PPM, y0, max(x0, x1) + 0.03 * Hm * PPM, y1], 180 if sgn < 0 else 270, 90 if sgn < 0 else 180, fill=255, width=max(3, int(0.034 * Hm * PPM)))
    hm = np.asarray(hi) > 0
    col = np.where((hm & ~m)[..., None], CLAY * 0.7, col); alpha = np.maximum(alpha, hm & ~m)
    silt = np.clip((t - 0.82) / 0.18, 0, 1) * m; col = col * (1 - 0.5 * silt[..., None]) + SAND * 0.5 * silt[..., None]
    return col, ndimage.gaussian_filter(alpha, 0.7)
c, a_ = amphora(0.95, 160, 11); save('jar_stand', c, a_)
c, a_ = amphora(1.1, 160, 12, broken=True)
im = Image.fromarray(np.dstack([np.clip(c, 0, 255), a_ * 255]).astype(np.uint8), 'RGBA').rotate(-78, expand=True, resample=Image.BICUBIC)   # lying, the foot down a little in the silt
arr = np.asarray(im).astype(float); save('jar_lying', arr[..., :3] / np.maximum(arr[..., 3:] / 255, 1e-3) * (arr[..., 3:] > 0) / 1.0 if False else arr[..., :3], arr[..., 3] / 255)

# ---- sherds: a scatter of broken pottery and plaster chips, 2 m wide
PPM = 160; W, H = 320, 60; rng = np.random.default_rng(21)
col = np.zeros((H, W, 3)); alpha = np.zeros((H, W))
for k in range(26):
    cx, cy = rng.uniform(10, W - 10), rng.uniform(H * 0.45, H - 6); s = rng.uniform(4, 13); a0 = rng.uniform(0, 6.28)
    pts = [(cx + math.cos(a0 + q) * s * rng.uniform(0.5, 1.1), cy + math.sin(a0 + q) * s * 0.45 * rng.uniform(0.5, 1.1)) for q in (0, 1.6, 2.9, 4.4)]
    from PIL import ImageDraw
    mi = Image.new('L', (W, H), 0); ImageDraw.Draw(mi).polygon(pts, fill=255); mk = np.asarray(mi) > 0
    c = (CLAY if rng.random() < 0.7 else STONE * 0.95) * rng.uniform(0.7, 1.05)
    top_half = (np.arange(H)[:, None] < cy) & mk
    col[mk] = c * 0.75; col[top_half] = c * 1.05; alpha[mk] = 1
save('sherds', col, ndimage.gaussian_filter(alpha, 0.6))

# ---- a fallen block, lying a little tilted, its top a thin lit strip, the corners knocked off, one face still carrying a
# faded strip of the painted frieze (1.3 x 0.6 m)
PPM = 160; W, H = 240, 130; rng = np.random.default_rng(31)
u = np.arange(W) / PPM; v = np.arange(H) / PPM; U, V = np.meshgrid(u, v)
tilt = -0.06; Vt = V - tilt * (U - 0.7)
blk = (U > 0.06) & (U < 1.4) & (Vt > 0.1) & (Vt < 0.78)
for cx, cy, sx, sy in ((0.06, 0.1, 1, 1), (1.4, 0.1, -1, 1), (0.06, 0.78, 1, -1), (1.4, 0.78, -1, -1)):
    k = rng.uniform(0.05, 0.12); blk &= ~((sx * (U - cx) + sy * (Vt - cy)) < k)     # every corner knocked off
blk &= ~((U > 0.9) & (Vt < 0.1 + 0.18 * ER.noise(U.shape, PPM, 0.08, 33, 2)) & (U - 0.9 > (Vt - 0.1) * 2.5))   # a broken bite out of the top
topf = blk & (Vt < 0.17)
wear = ER.noise(U.shape, PPM, 0.1, 32, 3)
col = np.where(topf[..., None], STONE * 1.0, STONE * 0.74) * (0.88 + 0.2 * wear[..., None])
frieze = blk & (Vt > 0.3) & (Vt < 0.44)
cols = [np.array(c, float) for c in ((70, 110, 92), (160, 70, 50), (60, 96, 140), (196, 160, 80))]
for i in range(13):
    m = frieze & (U > 0.12 + i * 0.1) & (U < 0.19 + i * 0.1) & (wear > 0.4)
    col = np.where(m[..., None], col * 0.55 + cols[i % 4] * 0.45, col)
col = col * (1 - 0.35 * np.clip((Vt - 0.6) / 0.18, 0, 1))[..., None]
save('block', col, ndimage.gaussian_filter(blk.astype(float), 0.6))

# ---- (9.17.1) the foreground, out of focus: a low lumpy heap of rubble rising from below (7 m x 3 m) and a ragged lip of rock
# hanging from above (8 m x 2.5 m); nearly black, a faint warm rim where the fires catch their edges; blurred hard (near the eye)
def nearmass(name, Wm, Hm, below, seed):
    PPM = 40; W, H = int(Wm * PPM), int(Hm * PPM); rng = np.random.default_rng(seed)
    x = np.arange(W) / PPM
    prof = np.zeros(W)
    for k in range(int(Wm * 1.3)):   # lumps: boulders of mixed size
        c = rng.uniform(0.6, Wm - 0.6); r = rng.uniform(0.4, 1.3); hgt = rng.uniform(0.5, 1.0) * Hm * (1 - abs(c - Wm / 2) / (Wm / 2)) ** 0.5
        prof = np.maximum(prof, hgt * np.sqrt(np.clip(1 - ((x - c) / r) ** 2, 0, 1)))
    prof += 0.06 * (ER.noise((1, W), PPM, 0.3, seed, 3)[0] - 0.5)
    yy = np.arange(H)[:, None] / PPM; m = (Hm - yy) < prof[None, :] if below else yy < prof[None, :]
    col = np.zeros((H, W, 3)) + np.array([14, 15, 18.0]) * (0.8 + 0.5 * ER.noise((H, W), PPM, 0.6, seed + 1, 3))[..., None]
    edge = ndimage.binary_dilation(~m, iterations=3) & m
    col = col + np.array([70, 54, 40.0]) * ndimage.gaussian_filter(edge.astype(float), 1.5)[..., None] * (0.35 if below else 0.2)
    if not below: m = m[::1]
    save(name, col, ndimage.gaussian_filter(m.astype(float), 4.0))
nearmass('near_heap', 7.0, 3.0, True, 41)
nearmass('near_lip', 8.0, 2.5, False, 42)
