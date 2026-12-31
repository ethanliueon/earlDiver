# (9.17.1, owner: the temple "feels a bit too geometric... doesnt look very realistic"; "try really hard to improve it")
# What stands in front of the temple's walls, so the side view reads as a room and not a diagram. All height fields lit
# from the upper left in true colour, then a faint cool water tint as the walls have (tools/egypt_relief.py):
#   drift.png     silt banked against the foot of the walls, 10 m long and tiling: a low mound whose top wanders and
#                 swells, ripples along it, its crown catching the light, darker in its hollows; bedded below the floor
#   jar_lying.png a broken storage jar on its side (New Kingdom amphora: ovoid body, two handles, a pointed foot; its neck
#                 snapped off), faded painted bands, silt in its belly
#   jar_stand.png a squat storage jar standing, its rim chipped, a cracked lid beside it
#   sherds.png    a scatter of broken pottery and chips of plaster in the silt
#   block.png     a dressed block fallen from the roof; (10.0.0) a solid from tools/rock, its corners broken (the frieze strip is gone)
#   near_heap.png (10.0.0) a heap of fallen basalt blocks for the foreground, built as solids and lit (tools/rock talus): sharp, opaque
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
# (10.0.29) CLAY: fired clay long under water, a dull grey-brown (150, 104, 74 was a terracotta that read as orange in firelight)
SAND = np.array([150, 144, 128.0]); CLAY = np.array([126, 106, 92.0]); STONE = ER.STONE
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
# (10.1.3; the last of the rock work) Rebuilt as a bank of settled silt, not a textured strip: fine sediment lies smooth, so
# the bank is broad soft swells leaning out from the wall with a few slumps, lit as a surface; and what a tomb's floor holds
# lies in it, half buried: angular chips of the wall's limestone, each a tilted facet with its own shade and a shadow on the
# silt, silt lying on what faces up, in a few uneven groups (never sprinkled). No ripples (a sine of ripples was a ruled
# pattern; still water lays none), no cross-hatch of noise. Seen: silt in flooded tombs (KV63, the Osireion at Abydos).
PPM = 100; W, H = 1000, 200; FLOOR = 140
xs = np.arange(W) / PPM; yy = (np.arange(H)[:, None] - FLOOR) / PPM            # metres below the floor line
top = -0.6 - 0.45 * (tile_noise((1, W), PPM, 3.0, 2, 3)[0] - 0.5) * 2 - 0.15 * (tile_noise((1, W), PPM, 0.8, 3, 2)[0] - 0.5) * 2   # (9.17.1) 0.3-1.0 m of silt
top = np.minimum(top, -0.05)                                                       # the top of the silt (negative is above the floor)
d = np.clip(yy - top[None, :], 0, None)                                           # how far down the bank's face
swell = tile_noise((H, W), PPM, 1.6, 4, 2) - 0.5; slump = np.clip(tile_noise((H, W), PPM, 0.7, 14, 2) - 0.62, 0, 1)
h = 0.55 * np.sqrt(np.clip(d, 0, 1.0)) + 0.16 * swell * np.clip(d / 0.3, 0, 1) - 0.22 * slump * np.clip(d / 0.2, 0, 1)   # out toward the eye
r = np.random.default_rng(31); stone = np.zeros((H, W)); smask = np.zeros((H, W)); tone = np.ones((H, W)); Y, X = np.mgrid[0:H, 0:W]
groups = [(r.uniform(0, W), r.uniform(0.25, 0.75)) for _ in range(5)]
for gx, gy in groups:
    for _ in range(int(r.integers(3, 9))):
        cx = (gx + r.normal(0, 60)) % W; cy = FLOOR + (top[int(cx) % W] + 0.12 + abs(r.normal(0, 0.22)) + gy * 0.3) * PPM; R = PPM * r.uniform(0.03, 0.11) * (1 if r.random() < 0.85 else 1.9)
        n = int(r.integers(5, 8)); ang = (np.arange(n) + r.uniform(-0.3, 0.3, n)) * 2 * math.pi / n; rad = R * r.uniform(0.72, 1.0, n); tx, ty = r.normal(0, 0.5, 2); ra = r.uniform(0, math.pi); rk = r.uniform(0.25, 0.6)   # corners spread round it: never a sliver
        for wrap in (-W, 0, W):
            dx = X - cx - wrap; dy = Y - cy
            if abs(cx + wrap - W / 2) > W / 2 + 2 * R: continue
            m = np.ones((H, W), bool)
            for k in range(n):   # a convex chip: inside every edge
                a0, a1 = ang[k], ang[(k + 1) % n]; p0 = (rad[k] * math.cos(a0), rad[k] * 0.7 * math.sin(a0)); p1 = (rad[(k + 1) % n] * math.cos(a1), rad[(k + 1) % n] * 0.7 * math.sin(a1))
                m &= ((p1[0] - p0[0]) * (dy - p0[1]) - (p1[1] - p0[1]) * (dx - p0[0])) >= 0
            bury = np.clip(1 - (dy / (R * 0.7) + 0.2), 0, 1)                      # its foot is under the silt
            m &= bury > 0.12
            ridge = (dx * math.cos(ra) + dy * math.sin(ra)) / R                    # two faces meeting along a ridge, each tilted its own way
            hh = (R / PPM) * (0.55 + 0.3 * (tx * dx + ty * dy) / R - rk * np.abs(ridge)) * np.clip(bury * 1.6, 0, 1)
            stone = np.where(m & (hh > stone), hh, stone); smask = np.maximum(smask, m); tone = np.where(m, r.uniform(0.86, 1.02), tone)
h = h + 0.022 * (tile_noise((H, W), PPM, 0.16, 21, 3) - 0.5) + 0.012 * (tile_noise((H, W), PPM, 0.05, 22, 2) - 0.5)   # (10.2.3, owner: "a bit smoothed out") settled silt is lumpy close to: small clots and pits, never a sheet
h2 = h + stone
shade = lit(h2, PPM, 1.25)
sh = ndimage.shift(smask.astype(float), (5, 7), order=1, mode='grid-wrap'); sh = ndimage.gaussian_filter(sh, 2.2) * (1 - smask)   # each chip's shadow on the silt
fine = tile_noise((H, W), PPM, 0.5, 6, 3); grain = np.random.default_rng(7).normal(0, 1, (H, W))
col = SAND[None, None, :] * (0.5 + 0.62 * shade)[..., None] * (0.93 + 0.14 * fine)[..., None] * (1 + 0.018 * grain)[..., None]
dust = np.clip(1 - ndimage.gaussian_filter(np.abs(np.gradient(h2 * PPM)[0]), 1.0) * 0.5, 0.25, 1) * 0.55        # silt lies on what faces up
scol = (0.55 * STONE + 0.45 * SAND)[None, None, :] * tone[..., None] * (0.4 + 0.78 * shade)[..., None]
scol = scol * (1 - dust[..., None]) + col * dust[..., None]
col = np.where(smask[..., None] > 0, scol, col * (1 - 0.26 * sh)[..., None])
col = col * (1 - 0.35 * np.clip((yy - 0.05) / 0.5, 0, 1))[..., None]             # darker down in the bank
alpha = np.clip((yy - top[None, :]) / 0.03, 0, 1)
save('drift', col, alpha)
# (10.2.3, owner: the silt "should look hard to see, like mist at the bottom") the fine silt that never quite settles: a low
# haze hanging over the bank, thickest just above its top and thinning upward over about a metre, in uneven wisps (two
# sizes of cloud), never a band. A tile of its own, slid slowly over the bank by the game so it is never still.
mh = (yy - top[None, :])                                                           # metres below the bank's top (negative: above it)
fall = np.exp(-np.clip(-mh, 0, None) / 0.42) * np.clip(1 - mh / 0.5, 0, 1)         # dense at the top line, gone a metre up, fading into the bank below
cl = np.clip(tile_noise((H, W), PPM, 1.3, 31, 3) * 1.9 - 0.62, 0, 1) * (0.55 + 0.45 * tile_noise((H, W), PPM, 0.35, 32, 2))
ma = np.clip((0.25 + 0.75 * cl) * fall * 0.85, 0, 0.62); ma = ndimage.gaussian_filter(ma, 2.0, mode=['nearest', 'wrap']) * np.clip(np.arange(H)[:, None] / 45.0, 0, 1)   # it thins to nothing before the picture's top, and wraps end to end
mg = np.random.default_rng(9).normal(0, 1, (H, W))
mcol = SAND[None, None, :] * (0.78 + 0.1 * tile_noise((H, W), PPM, 0.6, 33, 2))[..., None] * (1 + 0.02 * mg)[..., None]
save('drift_mist', mcol, ma * (1 + 0.06 * mg))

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

# ---- (10.0.0, owner: shapes "like you got a finger and just smudge it") a fallen block, built as a solid by tools/rock:
# a dressed stone broken from the roof, its corners knocked off by flat breaks, a smaller piece and chips beside it,
# each face with its own shade; hard-edged (it was a rotated rectangle with a blurred alpha). 1.5 x 0.8 m.
import rock
PPM = 160; rng = np.random.default_rng(31); sc = rock.Scene(0, 0, 1.5, 0.8, PPM, 2, ('masonry',))
big = rock.fragment(rng, 1.15, squared=1.0); big.move(R=rock.rot(0.12, -0.25, -0.07), about=(0, 0, 0)); v = big.verts(); big.move(t=(0.72 - v[:, 0].mean(), 0.74 - v[:, 1].max(), -0.5)); sc.add(big)
sc.add_all(rock.settle(rng, 0.05, 1.45, 0.74, 14, (0.04, 0.2), 0.9, 0.4, 2, 0.2, -0.05, squared=0.5))
res = sc.render(silt=0.3, seed=31); save('block', res['rgb'], res['a'])
# ---- (10.0.0, owner: "the dark rubble heaps... like you got a finger and just smudge it on a white window") the foreground
# heap is a real one, built by tools/rock: angular blocks of the seamount's basalt, many sizes, each dropped and left to
# slide until the slope holds it. It stands between the eye and the fires, so it is lit from behind and above: its tops
# catch the light, its near faces are in their own shade (dark, never black, never blurred), and its outline is the
# blocks' own. 7 m x 3 m at 80 px to the metre (js/tunnel.js DPPM); the game's light map does the rest. The lip of
# rock that hung from above (near_lip) is not drawn by the game and is no longer baked.
arr = rock.talus(w=7.0, h=3.0, kind='basalt', seed=41, ppm=80, n=80, size=(0.16, 1.1), light=rock.BACKLIGHT, silt=0.3, lanes=5, bank=False, amb=0.42, dif=0.85)
assert arr[:4, :, 3].max() == 0 and arr[:, :4, 3].max() == 0 and arr[:, -4:, 3].max() == 0, 'the heap must end inside its picture'
col = ER.water(arr[..., :3].astype(float), 0.12)
Image.fromarray(np.dstack([np.clip(col, 0, 255), arr[..., 3]]).astype(np.uint8), 'RGBA').save(f'{OUT}/near_heap.png'); print('near_heap', arr.shape[1], arr.shape[0])
