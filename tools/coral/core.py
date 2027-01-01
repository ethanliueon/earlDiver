# (10.20.0, owner: "we just dont want cheap code rendered geometric things") The coral builder's core. A piece of coral is
# grown as the living thing grows (branches that fork and thicken toward the root, a maze of ridges over a dome, polyps
# in clusters) and drawn as a solid: every branch is a run of small spheres written into a depth buffer with its own
# colour, and the finished buffer is lit once from the upper left, its hollows shaded, its skin given the grain of its
# kind. Nothing is a flat stroke. Pictures are made at twice their size and brought down.
import numpy as np
from scipy import ndimage
from PIL import Image

SS = 2
def vnoise(shape, cell, rng, oct=3):
    out = np.zeros(shape); amp = 1.0; tot = 0.0
    for _ in range(oct):
        k = max(1, int(cell)); n = rng.random((shape[0] // k + 3, shape[1] // k + 3))
        big = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize(((shape[1] // k + 3) * k, (shape[0] // k + 3) * k), Image.BICUBIC)).astype(float) / 255
        out += big[:shape[0], :shape[1]] * amp; tot += amp; amp *= 0.5; cell = max(1, cell / 2)
    return out / tot

class Piece:
    def __init__(self, w, h, seed=1):
        self.W, self.H = int(w * SS), int(h * SS); self.rng = np.random.default_rng(seed)
        self.Z = np.full((self.H, self.W), -1e9); self.C = np.zeros((self.H, self.W, 3)); self.G = np.zeros((self.H, self.W))   # depth, colour, gloss / wetness
    def ball(self, x, y, z, r, col, gloss=0.0, flat=1.0):
        x *= SS; y *= SS; z *= SS; r *= SS
        x0, x1 = int(max(0, x - r - 1)), int(min(self.W, x + r + 2)); y0, y1 = int(max(0, y - r - 1)), int(min(self.H, y + r + 2))
        if x1 <= x0 or y1 <= y0: return
        yy, xx = np.mgrid[y0:y1, x0:x1]; d2 = (xx - x) ** 2 + (yy - y) ** 2; m = d2 < r * r
        zz = z + np.sqrt(np.maximum(r * r - d2, 0)) * flat; Zw = self.Z[y0:y1, x0:x1]; up = m & (zz > Zw)
        Zw[up] = zz[up]; self.C[y0:y1, x0:x1][up] = col; self.G[y0:y1, x0:x1][up] = gloss
    def tube(self, p0, p1, r0, r1, c0, c1=None, gloss=0.0, flat=1.0):
        p0 = np.asarray(p0, float); p1 = np.asarray(p1, float); c0 = np.asarray(c0, float); c1 = c0 if c1 is None else np.asarray(c1, float)
        L = np.linalg.norm(p1[:2] - p0[:2]) + abs(p1[2] - p0[2]); n = max(2, int(L / max(0.35, 0.3 * min(r0, r1))) + 1)
        for i in range(n):
            t = i / (n - 1); p = p0 + (p1 - p0) * t; self.ball(p[0], p[1], p[2], r0 + (r1 - r0) * t, c0 + (c1 - c0) * t, gloss, flat)
    def finish(self, grain=0.5, grain_cell=2.0, ao=0.55, spec=0.18, light=(-0.38, -0.74, 0.56), translucent=0.0, speck=None, melt=0.0):
        Z, C = self.Z, self.C; m = Z > -1e8; rng = self.rng
        if melt:                                                                                         # lobes grown into one mass: the depth is smoothed inside the shape, so balls become swellings (balls left whole read as bubbles)
            w = ndimage.gaussian_filter(m.astype(float), melt * SS); zz = ndimage.gaussian_filter(np.where(m, Z, 0.0), melt * SS) / np.maximum(w, 1e-6); Z = np.where(m, zz, Z); self.Z = Z
            cw = ndimage.gaussian_filter(np.where(m[..., None], C, 0.0), (melt * SS, melt * SS, 0)) / np.maximum(w, 1e-6)[..., None]; C = np.where(m[..., None], cw, C); self.C = C
        Zf = np.where(m, Z, 0.0); lo = ndimage.minimum_filter(np.where(m, Z, 1e9), 5); Zs = np.where(m, Z, np.where(lo < 1e8, lo, 0))   # the silhouette keeps a slope
        Zs = ndimage.gaussian_filter(Zs, 0.8)
        if grain: Zs = Zs + (vnoise(Z.shape, grain_cell * SS, rng, 2) - 0.5) * grain * SS * 2
        gy, gx = np.gradient(Zs); n = np.sqrt(gx * gx + gy * gy + 1); nx, ny, nz = -gx / n, -gy / n, 1 / n
        l = np.asarray(light, float); l /= np.linalg.norm(l); dif = np.clip(nx * l[0] + ny * l[1] + nz * l[2], 0, 1)
        wrap = np.clip((nx * l[0] + ny * l[1] + nz * l[2]) * 0.5 + 0.5, 0, 1)                       # light wrapping round soft flesh
        h = l + np.array([0, 0, 1.0]); h /= np.linalg.norm(h); sp = np.clip(nx * h[0] + ny * h[1] + nz * h[2], 0, 1) ** 26
        wide = ndimage.gaussian_filter(np.where(m, Z, ndimage.gaussian_filter(Zf, 6 * SS)), 5 * SS); occ = np.clip((wide - Z) / (7.0 * SS), 0, 1)   # hollows: lower than what is round them
        shade = (0.64 + 0.62 * (dif * (1 - translucent) + wrap * translucent)) * (1 - ao * 0.6 * occ)      # lit from above through water: the shade side is never black (dim pieces were lost on a phone)
        col = C * shade[..., None] + (sp * (spec + self.G))[..., None] * np.array([1.0, 0.98, 0.92])
        col *= (0.93 + 0.14 * vnoise(Z.shape, 9 * SS, rng, 2))[..., None]                                 # uneven tone: nothing alive is one colour
        if speck is not None:                                                                            # polyps: small pale or dark points, in the skin
            dens, size, tone = speck; pts = rng.random(Z.shape) < dens / (SS * SS); pts = ndimage.gaussian_filter(pts.astype(float), size * SS) ; pts = np.clip(pts / (pts.max() + 1e-9) * 2.2, 0, 1) * m
            col = col * (1 - pts[..., None] * 0.75) + np.asarray(tone)[None, None] * pts[..., None] * 0.75 * (0.5 + 0.6 * shade[..., None])
        g = col.mean(axis=2, keepdims=True); col = np.clip(g + (col - g) * 1.38, 0, 1) * 1.08       # (owner: "Make it bolder") a coral is 40-70 px in the game: it is lit and coloured to read at that size                # a little more colour than paint laid flat: the sea's veil takes it back
        a = ndimage.gaussian_filter(m.astype(float), 0.6)
        out = np.dstack([np.clip(col, 0, 1), a]); im = Image.fromarray((out * 255).astype(np.uint8), 'RGBA')
        return im.resize((self.W // SS, self.H // SS), Image.LANCZOS)

def crop(im, pad=3):
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 12); return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), im.height))
