# (10.10.0, owner: money is coins; then, of the first coin: "the coin design needs improving i feel. just a simple
# hatchetfish perhaps dark or something is good should look rusty and old, no circle or line") The money's coin: an
# old hand-struck coin, not quite round, its metal gone dark brown with rust in uneven patches and pits, a worn rim, and
# on its face only the hatchetfish of the loading screen (assets/loading/hatchetfish.png), struck in and dark, its eye a
# small boss: no cartouche, no ring, no bar, no beads. Lit from the upper left as a height field.
#   python3 tools/bake_money.py   -> assets/ui/coin/money.png (one coin, the mark that stands where "$" stood) and
#                                    money_stack.png (a small stack, for the HUD's belly and wherever money is pictured)
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
N = 256; yy, xx = np.mgrid[0:N, 0:N].astype(float)
def noise(cell, seed, oct=3):
    r = np.random.default_rng(seed); out = np.zeros((N, N)); amp = 1.0; tot = 0
    for o in range(oct):
        n = max(2, int(N / cell * 2 ** o) + 2); out += amp * ndimage.zoom(r.random((n, n)), N / (n - 1), order=3)[:N, :N]; tot += amp; amp *= 0.5
    return out / tot
def coin(seed):
    rg = np.random.default_rng(seed); th = np.arctan2(yy - 128, xx - 128); rr = np.hypot(xx - 128, yy - 128)
    R = 112 + 2.6 * np.sin(th * 3 + rg.uniform(0, 6)) + 1.6 * np.sin(th * 7 + rg.uniform(0, 6)) + 1.1 * np.sin(th * 13 + rg.uniform(0, 6))      # hand-struck: not quite round
    disc = np.clip((R - rr) / 1.5, 0, 1)
    n1, n2, n3 = noise(46, seed + 1), noise(12, seed + 2), noise(3, seed + 3, 2)
    src = Image.open('assets/loading/hatchetfish.png').convert('RGBA'); fw = 150; fh = round(src.height * fw / src.width)
    al = np.zeros((N, N)); ox, oy = (N - fw) // 2 + 2, (N - fh) // 2; al[oy:oy + fh, ox:ox + fw] = np.asarray(src.resize((fw, fh), Image.LANCZOS)).astype(float)[..., 3] / 255
    fish = ndimage.gaussian_filter(al, 1.2); ex, ey = ox + fw * 0.823, oy + fh * 0.262; eye = np.exp(-((xx - ex) ** 2 + (yy - ey) ** 2) / (2 * 3.4 ** 2))
    rim = np.clip((rr - (R - 15)) / 6, 0, 1) * disc                                                                                                   # the rim, worn down in places
    pits = np.clip((n3 - 0.68) * 6, 0, 1) * np.clip((n2 - 0.42) * 4, 0, 1)
    H = rim * 2.4 * (0.6 + 0.8 * n1) - fish * 2.6 + eye * 2.2 + (n2 - 0.5) * 1.5 + (n3 - 0.5) * 0.8 - pits * 1.6 - (1 - disc) * 6
    gy, gx = np.gradient(ndimage.gaussian_filter(H, 0.9)); lit = np.clip(0.8 - gx * 0.3 - gy * 0.34, 0.25, 1.45)
    base = np.array([0.43, 0.32, 0.205]); rust = np.array([0.50, 0.265, 0.15]); dark = np.array([0.085, 0.07, 0.06]); pale = np.array([0.66, 0.55, 0.38])      # bright enough to read at icon size on a dark board
    rk = np.clip((n1 - 0.45) * 3.2 + (n2 - 0.5) * 1.4, 0, 1)                                                                                           # rust in a few broad uneven patches
    col = base[None, None] * (1 - rk[..., None]) + rust[None, None] * rk[..., None]
    col = col * (0.85 + 0.3 * n3[..., None]) + pale[None, None] * (rim * np.clip((n2 - 0.5) * 3, 0, 1) * 0.35)[..., None]                               # the rim's high places rubbed paler
    fk = np.clip(fish * 1.25 - eye * 0.9, 0, 1); col = col * (1 - fk[..., None] * 0.9) + dark[None, None] * fk[..., None] * 0.9
    col = col * (1 - pits[..., None] * 0.6) * lit[..., None]
    return np.dstack([np.clip(col, 0, 1), disc])
def put(dst, src, x, y):
    h, w = src.shape[:2]; a = src[..., 3:4]; dst[y:y + h, x:x + w, :3] = dst[y:y + h, x:x + w, :3] * (1 - a) + src[..., :3] * a; dst[y:y + h, x:x + w, 3:4] = np.maximum(dst[y:y + h, x:x + w, 3:4], a)
def save(a, path, size):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA'); bb = im.getbbox(); im = im.crop(bb); s = max(im.size); sq = Image.new('RGBA', (s, s), (0, 0, 0, 0)); sq.alpha_composite(im, ((s - im.width) // 2, (s - im.height) // 2)); sq.resize((size, size), Image.LANCZOS).save(path, optimize=True)
os.makedirs('assets/ui/coin', exist_ok=True)
c = coin(5)
# one coin: face on, with a little of its edge showing below and a soft shadow
one = np.zeros((300, 300, 4)); edge = c.copy(); edge[..., :3] *= 0.42; put(one, edge, 22, 28); put(one, c, 22, 20)
save(one, 'assets/ui/coin/money.png', 128)
# a small stack lying flat (each coin squashed, its edge under it), and one leaning on it face on
def flat(cn, k=0.36):
    im = Image.fromarray((np.clip(cn, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((N, int(N * k)), Image.LANCZOS); return np.asarray(im).astype(float) / 255
st = np.zeros((380, 400, 4))
for i, sd in enumerate((11, 17, 23, 29)):
    f = flat(coin(sd)); e = f.copy(); e[..., :3] *= 0.4; x = 128 + int(np.random.default_rng(sd).uniform(-7, 7)); y = 262 - i * 24
    for d in range(16, 0, -2): put(st, e, x, y + d)
    put(st, f, x, y)
lean = np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((210, 210), Image.LANCZOS)).astype(float) / 255; le = lean.copy(); le[..., :3] *= 0.42
put(st, le, 12, 70); put(st, lean, 12, 62)
save(st, 'assets/ui/coin/money_stack.png', 160)
print('money baked')
