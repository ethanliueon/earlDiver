# (10.19.1, owner: "yes trash can yes") The bag's Throw away mark: a small bin of forged sheet iron in the kit's warm
# grey, made as the close mark is (tools/bake_close.py): a height map lit from the top left, no plate behind it.
# A tapered pail of riveted sheet with three pressed ribs, a rolled rim, a lid that overhangs it and a bent-bar handle.
# Usage: python3 tools/bake_bin.py  ->  assets/ui/deep/bin.png
import numpy as np
from PIL import Image
from scipy import ndimage

N, SS = 132, 3; M = N * SS; rng = np.random.default_rng(4)
yy, xx = np.mgrid[0:M, 0:M].astype(float) / SS
def noise(scale, amp):
    k = max(1, int(scale * SS)); n = rng.random((M // k + 2, M // k + 2))
    return np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((M, M), Image.BICUBIC)).astype(float) / 255 * amp
cx = N / 2
# the pail: wider at the top, its sides a little uneven
top, bot = 44.0, 116.0; t = np.clip((yy - top) / (bot - top), 0, 1)
half = 33.0 - 8.5 * t + (noise(14, 1.2) - 0.6)
inb = (yy >= top) & (yy <= bot)
edge = np.minimum(np.minimum(half - np.abs(xx - cx), yy - top + 3), bot - yy)
body = np.clip(edge / 2.4, 0, 1) * inb
h = body * (2.2 + 1.5 * np.sqrt(np.clip(1 - ((xx - cx) / (half + 1e-6)) ** 2, 0, 1)))        # a turned side: highest down its middle
for rx in (-0.52, 0.0, 0.52):                                                                # three pressed ribs, following the taper
    d = np.abs(xx - (cx + rx * half)); rib = np.clip(1 - d / 2.6, 0, 1) * ((t > 0.14) & (t < 0.9)); h += rib * 0.9 * body
# the rolled rim, the lid overhanging it, the handle
rim = np.clip(1 - np.abs(yy - (top + 2.5)) / 3.4, 0, 1) * (np.abs(xx - cx) < 35.5) * np.clip((35.5 - np.abs(xx - cx)) / 2, 0, 1); h = np.maximum(h, rim * 4.6)
lidy = 38.5; lid = np.clip(1 - np.abs(yy - lidy) / 4.6, 0, 1) ** 0.6 * np.clip((41.0 - np.abs(xx - cx)) / 2.5, 0, 1); h = np.maximum(h, lid * 5.6)
r = np.hypot((xx - cx) / 1.25, yy - 32.0); hd = np.clip(1 - np.abs(r - 9.5) / 2.3, 0, 1) * (yy < 34.5); h = np.maximum(h, hd * 4.8)
h += noise(3, 0.22) * (h > 0.5) + noise(1.4, 0.1) * (h > 0.5)                                # the hammer
mask = np.clip(h * 2.2, 0, 1)
gy, gx = np.gradient(h * SS); nz = 1.0; n = np.sqrt(gx * gx + gy * gy + nz); nx, ny, nz2 = -gx / n, -gy / n, nz / n
lx, ly, lz = -0.55, -0.62, 0.56; l = np.sqrt(lx * lx + ly * ly + lz * lz); dif = np.clip((nx * lx + ny * ly + nz2 * lz) / l, 0, 1)
hx, hy, hz = lx / l, ly / l, lz / l + 1; hn = np.sqrt(hx * hx + hy * hy + hz * hz); spec = np.clip((nx * hx + ny * hy + nz2 * hz) / hn, 0, 1) ** 22
base = np.array([0.50, 0.475, 0.44]); rust = np.array([0.36, 0.25, 0.19])
rk = np.clip((noise(9, 1) - 0.62) * 4, 0, 1) * np.clip((t - 0.45) * 2, 0, 1)                   # a little rust low down, in patches
col = base[None, None] * (1 - rk[..., None]) + rust[None, None] * rk[..., None]
col = col * (0.32 + 0.95 * dif[..., None]) + spec[..., None] * 0.22
# rivets down each side
for sy in (54, 72, 90, 106):
    for sgn in (-1, 1):
        tt = (sy - top) / (bot - top); px = cx + sgn * (33.0 - 8.5 * tt - 4.2); d = np.hypot(xx - px, yy - sy)
        col += (np.clip(1 - d / 1.9, 0, 1) ** 2)[..., None] * 0.16; col -= (np.clip(1 - np.hypot(xx - px - 0.9, yy - sy - 0.9) / 2.2, 0, 1) ** 2)[..., None] * 0.1 * (d > 1.2)[..., None]
out = np.dstack([np.clip(col, 0, 1), mask]); sh = ndimage.gaussian_filter(np.roll(np.roll(mask, 3 * SS, 0), 2 * SS, 1), 2.2 * SS) * 0.5
a = np.maximum(mask, sh * (1 - mask)); out[..., :3] *= (mask / np.maximum(a, 1e-6))[..., None]; out[..., 3] = a
im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((N, N), Image.LANCZOS); im.save('assets/ui/deep/bin.png', optimize=True); print('bin baked')
