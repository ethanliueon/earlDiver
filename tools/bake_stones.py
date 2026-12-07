# (9.15.1, owner: Margaret's errand, "carved stones she wants to sell"; docs/PLAN_TUNNEL.md) The three carved stones on the
# old reef wall: broken blocks of limestone from the sunken island, each with a few hieroglyphs cut into its face
# (incised, as Egyptian sunk relief: the signs are grooves below the face, never pasted on), the face worn and pitted,
# its edges chipped, silt on its top, a colony of growth on one corner, bedded in the sand to its foot. A height field
# lit from the upper left, true colour (the game's water veil and light do the rest). The signs are the game's own
# (assets/fonts/hiero.woff2, js/hiero.js), chosen for what they mean: life and stability, the sea and its fish, the
# island's name ring. References: sunk-relief limestone blocks (Wikimedia Commons, "Sunk relief", "Limestone relief
# fragment"); weathering as the game's other stone (tools/bake_statue_osiris.py).
# Usage: python3 tools/bake_stones.py   -> assets/temple/stone0.png, stone1.png, stone2.png (400 px to the metre)
import json, os, re, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage
from fontTools.ttLib import TTFont

PPM = 400
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
tmp = os.path.join(tempfile.gettempdir(), 'hiero_bake.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
STONES = [  # width, height (m), the signs in their order, laid in columns (the Egyptian way, read top to bottom)
    (0.62, 0.42, [['ankh', 'djed'], ['sun', 'water']], 3),
    (0.52, 0.48, [['wedjat', 'fish'], ['boat', 'nun']], 5),
    (0.7, 0.38, [['cartouche'], ['ka', 'ba', 'akh']], 9),
]
def noise(shape, scale, seed, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros(shape); a = 1; tot = 0
    for o in range(octaves):
        g = r.random((max(2, int(shape[0] / scale * 2 ** o)) + 2, max(2, int(shape[1] / scale * 2 ** o)) + 2))
        out += a * ndimage.zoom(g, (shape[0] / g.shape[0] * 1.02, shape[1] / g.shape[1] * 1.02), order=3)[:shape[0], :shape[1]]; tot += a; a *= 0.5
    return out / tot
os.makedirs('assets/temple', exist_ok=True)
for idx, (wm, hm, cols, seed) in enumerate(STONES):
    rng = np.random.default_rng(seed)
    W, H = int(wm * PPM) + 80, int(hm * PPM) + 90
    top = int(0.06 * PPM)                                   # the top face seen a little from above
    # the block's outline: a front face and a top band, every corner knocked off, the edges wandering
    x0, x1, y0, y1 = 40, W - 40, 30 + top, H - 40
    corners = [(x0 + rng.integers(6, 20), y0), (x0 + rng.integers(20, 45), y0 - top), (x1 - rng.integers(10, 40), y0 - top - rng.integers(-3, 4)), (x1, y0 + rng.integers(0, 10)),
               (x1 - rng.integers(0, 8), y1), (x0 + rng.integers(0, 10), y1)]
    pts = []   # every edge wanders: points along it, each pushed in or out a little, more where the stone is broken
    for (ax, ay), (bx, by) in zip(corners, corners[1:] + corners[:1]):
        n = max(3, int(np.hypot(bx - ax, by - ay) / 14))
        for k in range(n):
            t = k / n; nx, ny = -(by - ay), bx - ax; nl = np.hypot(nx, ny) or 1
            off = -abs(rng.normal(0, 1.1)) - (rng.random() < 0.1) * rng.uniform(3, 8)   # stone only loses material at a break: never a spike outward
            pts.append((ax + (bx - ax) * t + nx / nl * off, ay + (by - ay) * t + ny / nl * off))
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    d = ImageDraw.Draw(m)
    for _ in range(6):   # angular chips knocked out of the edges and corners: small broken triangles, never round bites
        ex, ey = (rng.choice([x0, x1]), rng.integers(y0 - top, y1)) if rng.random() < 0.6 else (rng.integers(x0, x1), rng.choice([y0 - top, y1]))
        r = rng.integers(6, 16); a0 = rng.uniform(0, 6.28)
        d.polygon([(ex + np.cos(a0 + q) * r * rng.uniform(0.5, 1.2), ey + np.sin(a0 + q) * r * rng.uniform(0.5, 1.2)) for q in (0, 2.1, 4.2)], fill=0)
    mask = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(float) / 255
    topm = np.zeros((H, W)); yy = np.mgrid[0:H, 0:W][0]; topm[(yy < y0 + 2)] = 1; topm = ndimage.gaussian_filter(topm, 2.5) * mask   # the top turns softly into the face
    # the signs, cut into the face in columns
    g = Image.new('L', (W, H), 0); dg = ImageDraw.Draw(g); fs = int(min(0.16 * PPM, (y1 - y0 - 30) / max(len(c) for c in cols)))
    font = ImageFont.truetype(tmp, fs)
    ncol = len(cols); colw = (x1 - x0 - 60) / ncol
    for ci, col in enumerate(cols):
        cx = x0 + 30 + colw * (ci + 0.5)
        for ri, name in enumerate(col):
            ch = HG.get(name, ''); cy = y0 + 18 + ri * fs * 1.05
            if ch: dg.text((cx, cy), ch, font=font, fill=255, anchor='mt')
        if ci < ncol - 1: dg.line((x0 + 30 + colw * (ci + 1), y0 + 14, x0 + 30 + colw * (ci + 1), y1 - 16), fill=150, width=3)   # the column rule
    sign = np.asarray(g.filter(ImageFilter.GaussianBlur(1.6))).astype(float) / 255
    sign *= (noise((H, W), 22, seed + 4, 3) > 0.3)        # worn away in places
    # height: the face's wear, the grooves of the signs, the top falling back
    h = 0.6 * noise((H, W), 30, seed, 4) + 0.18 * noise((H, W), 6, seed + 1, 2) - 1.4 * sign * (1 - topm) + 0.5 * topm
    h = h * mask
    gy, gx = np.gradient(ndimage.gaussian_filter(h, 0.8) * 6)
    n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([-0.55, -0.65, 0.52]); L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(2), 0, 1)
    ao = np.clip(1 - (ndimage.gaussian_filter(h, 5) - h) * 1.6, 0.5, 1)
    stone = np.array([178, 168, 146]) * (0.82 + 0.3 * noise((H, W), 40, seed + 2, 3))[..., None]
    stone = stone * (1 - 0.35 * sign[..., None])           # the grooves hold old dirt
    silt = topm * (0.6 + 0.4 * noise((H, W), 10, seed + 3, 2))
    col = stone * (1 - silt[..., None] * 0.6) + np.array([150, 140, 116]) * silt[..., None] * 0.6
    # (9.15.1) the low stone darkened where it lay in the silt: a soft stain rising unevenly from the foot, and a few
    # faint patches of crust in it, never speckles (dots read as camouflage)
    lowk = np.clip((yy - (y0 + 0.55 * (y1 - y0)) - 30 * noise((H, W), 40, seed + 7, 2)) / (0.4 * (y1 - y0)), 0, 1)
    col = col * (1 - 0.28 * lowk[..., None])
    crust = np.clip((ndimage.gaussian_filter(noise((H, W), 18, seed + 8, 3), 2) - 0.6) * 6, 0, 1) * lowk
    col = col * (1 - 0.3 * crust[..., None]) + np.array([60, 58, 44]) * 0.3 * crust[..., None]
    col = col * (0.4 + 0.68 * dif)[..., None] * ao[..., None]
    # (9.15.1) the held-up picture: the stone alone, its foot broken off clean where it was bedded
    out = np.zeros((H, W, 4)); out[..., :3] = col; out[..., 3] = mask * 255
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(f'assets/temple/stone{idx}_held.png')
    # bedded in sand (the world's picture): a low drift over its foot, a mound that thins to nothing at its ends and
    # fades downward into the ground, never a block
    xs = np.arange(W); drift = y1 - 14 + 5 * np.sin(xs / 23 + seed) + 3 * np.sin(xs / 9 + seed * 2)
    half = (x1 - x0) / 2 + 22; u = np.clip(np.abs(xs - W / 2) / half, 0, 1)
    rise = (1 - u ** 2) * 10                                   # the mound's crown is highest against the stone
    top_s = drift + 10 - rise                                   # the sand's surface line
    below = yy - top_s[None, :]
    scol = np.array([150, 138, 110]) * (0.85 + 0.2 * noise((H, W), 8, seed + 9, 2))[..., None]
    scol = scol * (0.75 + 0.25 * np.clip(1 - below / 14, 0, 1))[..., None]   # the crown catches the light
    sa = np.clip(below / 3, 0, 1) * np.clip(1 - u, 0, 1) ** 0.7 * np.clip((H - 4 - yy) / 18, 0, 1)
    out[..., :3] = out[..., :3] * (1 - sa[..., None]) + scol * sa[..., None]
    out[..., 3] = np.maximum(out[..., 3] * np.clip((H - 4 - yy) / 18, 0, 1) ** 0.2, 255 * sa)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').save(f'assets/temple/stone{idx}.png')
    print(f'stone{idx}', W, 'x', H)
