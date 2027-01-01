# (10.10.0, owner: money is coins, so the chest's old coins become "a fossil fish... fossil of a hatchetfish") The
# fossil: what every chest gives a few of and the Old One's table takes. A chip of pale bedded limestone, broken to an
# uneven outline with a bevelled lower edge, and in it the hatchetfish of the loading screen
# (assets/loading/hatchetfish.png) as a fossil: its outline pressed dark into the stone, the skull and the big round
# eye socket, the spine, the neural spines and ribs fanning to its deep belly, the tail's rays; everything a little
# raised and lit from the upper left like the rest of the kit. An uneven slab, so at icon size it is never taken for a
# round coin or a pearl.   python3 tools/bake_fossil.py   -> assets/ui/fossil/fossil.png (256 x 256)
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
N = 256; rg = np.random.default_rng(23)
yy, xx = np.mgrid[0:N, 0:N].astype(float)
def noise(cell, seed, oct=3):
    r = np.random.default_rng(seed); out = np.zeros((N, N)); amp = 1.0; tot = 0
    for o in range(oct):
        n = max(2, int(N / cell * 2 ** o) + 2); g = r.random((n, n)); out += amp * ndimage.zoom(g, N / (n - 1), order=3)[:N, :N]; tot += amp; amp *= 0.5
    return out / tot
# ---- the slab: an uneven broken chip, wider than tall
ang = np.sort(rg.uniform(0, 2 * np.pi, 11) * 0 + np.linspace(0, 2 * np.pi, 11, endpoint=False) + rg.normal(0, 0.16, 11))
pts = [(128 + (112 + rg.normal(0, 9)) * np.cos(a) * (1.0 if np.cos(a) > 0 else 0.96), 124 + (80 + rg.normal(0, 8)) * np.sin(a)) for a in ang]
m = Image.new('L', (N * 2, N * 2), 0); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in pts], fill=255)
slab = np.asarray(m.resize((N, N), Image.LANCZOS)).astype(float) / 255
side = np.clip(ndimage.shift(slab, (9, 3), order=1) - slab, 0, 1)                        # its thickness, seen under and to the right
# ---- the fish
src = Image.open('assets/loading/hatchetfish.png').convert('RGBA'); fw = 168; fh = round(src.height * fw / src.width)
fa = np.asarray(src.resize((fw, fh), Image.LANCZOS)).astype(float) / 255; al = np.zeros((N, N)); ox, oy = (N - fw) // 2 + 2, (N - fh) // 2 - 2; al[oy:oy + fh, ox:ox + fw] = fa[..., 3]
body = al > 0.5; d_in = ndimage.distance_transform_edt(body)
bone = np.zeros((N, N))
bone = np.maximum(bone, np.clip(1.6 - np.abs(d_in - 1.6), 0, 1) * body * 0.75)          # its outline, pressed into the stone
cols = np.nonzero(body.any(0))[0]; xa, xb = cols.min(), cols.max(); L = xb - xa
top = np.array([np.nonzero(body[:, x])[0].min() if body[:, x].any() else 0 for x in range(N)]); bot = np.array([np.nonzero(body[:, x])[0].max() if body[:, x].any() else 0 for x in range(N)])
sp = lambda x: top[x] + 0.36 * (bot[x] - top[x])                                          # the spine: a third of the way down the body
head0 = int(xa + 0.70 * L); tail0 = int(xa + 0.16 * L)
im = Image.new('L', (N * 2, N * 2), 0); dr = ImageDraw.Draw(im)
dr.line([(x * 2, sp(x) * 2) for x in range(tail0, head0 + 2)], fill=255, width=5)
for x in range(tail0 + 3, head0 - 2, 6):                                                   # neural spines up and back, ribs down to the belly, each its own length
    k = rg.uniform(0.72, 0.96); dr.line([(x * 2, sp(x) * 2), ((x - 4) * 2, (sp(x) - (sp(x) - top[x] - 3) * k) * 2)], fill=220, width=2)
    k = rg.uniform(0.7, 0.95); dr.line([(x * 2, sp(x) * 2), ((x - 2) * 2, (sp(x) + (bot[x] - sp(x) - 4) * k) * 2)], fill=220, width=2)
for a in np.linspace(-0.85, 0.85, 9):                                                      # the tail's rays
    x0, y0 = tail0, sp(tail0); dr.line([(x0 * 2, y0 * 2), ((x0 - 26 * np.cos(a)) * 2, (y0 + 26 * np.sin(a)) * 2)], fill=200, width=2)
lines = np.asarray(im.resize((N, N), Image.LANCZOS)).astype(float) / 255
bone = np.maximum(bone, lines * ndimage.binary_dilation(body, iterations=2))
skull = body & (xx > head0); bone = np.maximum(bone, skull * 0.8 * np.clip(d_in / 3, 0, 1))
ex, ey, er = ox + fw * 0.823, oy + fh * 0.262, fw * 0.058; rr = np.hypot(xx - ex, yy - ey)
bone = np.where(rr < er, 0.08, bone); bone = np.maximum(bone, np.clip(1.5 - np.abs(rr - er), 0, 1) * 0.95)   # the eye: an empty socket in a ring of bone
jaw = Image.new('L', (N * 2, N * 2), 0); ImageDraw.Draw(jaw).line([((ex + er * 0.6) * 2, (ey + er * 1.9) * 2), ((xb - 3) * 2, (ey + er * 1.1) * 2)], fill=255, width=3)
bone = np.where(np.asarray(jaw.resize((N, N), Image.LANCZOS)) > 90, np.minimum(bone, 0.15), bone)           # the gape
bone *= slab; stain = ndimage.gaussian_filter(body.astype(float), 2.2) * 0.22 * slab
# ---- stone, and light
n1, n2, n3 = noise(40, 3), noise(9, 4), noise(2.5, 5, 2)
bed = 0.5 + 0.5 * np.sin((yy + 14 * n1 + xx * 0.08) * 0.42)                                # faint bedding
Hh = slab * 3.0 + bone * 1.5 + (n2 - 0.5) * 1.6 + (n3 - 0.5) * 0.7 - ndimage.gaussian_filter(1 - slab, 2.5) * 5 * slab
gy, gx = np.gradient(ndimage.gaussian_filter(Hh, 0.8)); lit = np.clip(0.78 - gx * 0.26 - gy * 0.3, 0.3, 1.3)
stone = np.stack([0.60 + 0.07 * (n1 - 0.5) + 0.03 * (bed - 0.5), 0.565 + 0.07 * (n1 - 0.5) + 0.03 * (bed - 0.5), 0.49 + 0.06 * (n1 - 0.5) + 0.02 * (bed - 0.5)], -1)
stone *= (1 - 0.22 * stain)[..., None] * (0.93 + 0.14 * n3)[..., None]
dark = np.array([0.17, 0.125, 0.09]); rgb = stone * (1 - bone[..., None] * 0.88) + dark * bone[..., None] * 0.88
rgb *= lit[..., None]
sidec = np.array([0.30, 0.275, 0.235]) * (0.8 + 0.3 * n2)[..., None]
a = np.clip(slab + side, 0, 1); rgb = np.where((slab > 0.5)[..., None], rgb, sidec)
sh = ndimage.gaussian_filter(np.clip(ndimage.shift(a, (7, 4), order=1), 0, 1), 4) * 0.5                        # a soft shadow under it
outa = np.clip(a + sh * (1 - a), 0, 1); rgb = np.where((a > 0.02)[..., None], rgb, 0.0)
os.makedirs('assets/ui/fossil', exist_ok=True)
Image.fromarray(np.dstack([np.clip(rgb, 0, 1) * 255, outa * 255]).astype(np.uint8), 'RGBA').save('assets/ui/fossil/fossil.png', optimize=True)
print('fossil baked')
