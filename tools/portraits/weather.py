# (10.0.16, owner: the faces "look ai generated still... too perfect", the grade "made them look like a filter"; "tone down or
# increase some tone on some parts to make them look less conventionally the same") The last pass over the cast, after all.py
# and rim_lift.py: run ONCE per bake (it works on assets/people in place; a second run would double it).
#   python3 tools/portraits/weather.py [src_dir] [out_dir]
# 1. the grade is backed off a little: hard flat patches soften, contrast and strength come down a touch, a fine grain.
# 2. each face is made its own, in tone only (no shape is moved: a warped nose never read): skin stops being one even colour
#    (broad uneven blots of a little darker, redder or greyer skin, different for everybody), and each person gets what their
#    life would give them: windburn on the nose and cheek, tired eyes, a sallow or ashen cast, stubble shade, age blots.
#    The jaw's clean line is let down into the neck's shade on everybody.
# 3. June's forelock: its tips had gone orange (hair thinned over skin); they are hair again.
# Places are an eye and a chin per picture, read off a sheet by hand; everything is soft and kept to the skin.
import numpy as np, sys, os, zlib
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_opening, label
SRC = sys.argv[1] if len(sys.argv) > 1 else 'assets/people'; OUT = sys.argv[2] if len(sys.argv) > 2 else SRC
#        eye         chin        ruddy tired sallow stubble blots ashen
W = {
 'crew':       ((357, 114), (361, 205), .25, .25, 0, .45, .5, .2),
 'dave2':      ((360, 131), (381, 250), .9, .3, 0, 0, .9, 0),
 'ellis':      ((326, 155), (342, 261), .15, .55, 0, .2, .35, .3),
 'ellis_b':    ((322, 178), (327, 291), .15, .7, 0, .2, .35, .4),
 'hunter':     ((312, 150), (307, 239), .7, .2, 0, .3, .6, 0),
 'june':       ((314, 142), (325, 228), .45, .75, .15, 0, .5, 0),
 'june_b':     ((322, 120), (333, 211), .55, .9, .15, 0, .5, 0),
 'kade':       ((259, 115), (266, 206), .1, .35, .6, .75, .5, .2),
 'kade_b':     ((259, 145), (264, 237), .1, .45, .6, .75, .5, .2),
 'keeper':     ((266, 112), (283, 228), .6, .4, .2, 0, 1., 0),
 'margaret':   ((274, 162), (276, 250), .3, .8, .45, 0, 1., 0),
 'margaret_b': ((270, 145), (275, 234), .4, .7, .45, 0, 1., 0),
 'mother':     ((266, 112), (272, 201), .2, .8, .6, 0, .8, 0),
 'ossie':      ((326, 129), (321, 246), 1., .4, 0, .3, 1., 0),
 'parker':     ((303, 129), (309, 229), .2, .5, .5, .3, 1., .3),
 'parker_b':   ((300, 140), (294, 246), .2, .5, .5, .3, 1., .3),
 'pryce':      ((296, 129), (294, 223), .5, .6, .5, .15, .6, 0),
 'pryce_b':    ((309, 129), (303, 223), .5, .7, .5, .15, .6, 0),
 'student':    ((344, 130), (339, 224), .6, .3, .3, 0, .5, 0),
 'tomas':      ((290, 127), (299, 218), .8, .2, 0, .5, .6, 0),
 'tomas_b':    ((292, 127), (301, 218), .8, .5, 0, .5, .6, 0),
}
FORELOCK = {'june': (358, 84, 400, 184)}   # a box in front of the profile where anything painted is hair
def noise(shape, sg, rng): n = gaussian_filter(rng.normal(0, 1, shape), sg); return n / (n.std() + 1e-9)
def skin_of(rgb, al, E, C):
    h = np.hypot(C[0] - E[0], C[1] - E[1]); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; lum = rgb.mean(-1)
    m = (r > g) & (g >= b * 0.98) & (r - b > 0.035) & ((r - b) / np.maximum(lum, 0.05) > 0.3) & (lum > 0.13) & (al > 0.6)
    y, x = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    m &= (np.hypot((x - (E[0] - 0.35 * h)) / 1.25, y - (E[1] + 0.35 * h)) < 1.55 * h)       # the head and neck only, never a coat or a hand
    m = binary_opening(m, np.ones((3, 3))); lb, n = label(m)
    if n: m = lb == lb[int(E[1] + 0.3 * h), int(E[0] - 0.12 * h)] if lb[int(E[1] + 0.3 * h), int(E[0] - 0.12 * h)] else m
    return gaussian_filter(m.astype(float), 1.6), h
def weather(name, a):
    rng = np.random.default_rng(zlib.crc32(name.split('_')[0].encode())); o = a.copy(); rgb = o[..., :3]; al = a[..., 3]
    # 1. the grade backed off
    for c in range(3): rgb[..., c] = gaussian_filter(rgb[..., c], 0.55)
    rgb[:] = 0.16 + (rgb - 0.16) * 0.94; gr = rgb.mean(-1, keepdims=True); rgb[:] = gr + (rgb - gr) * 0.94
    if name in W:
        E, C, ruddy, tired, sallow, stub, blots, ashen = W[name]; sk, h = skin_of(rgb, al, E, C)
        y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(float)
        def zone(cx, cy, sx, sy): return np.exp(-(((x - E[0] - cx * h) / (sx * h)) ** 2 + ((y - E[1] - cy * h) / (sy * h)) ** 2) / 2)
        brk = np.clip(0.75 + 0.3 * noise(al.shape, 2.2, rng), 0.35, 1.2)                  # every zone is broken up, as paint is: never an airbrushed spot
        dark = np.zeros(al.shape); red = np.zeros(al.shape); grey = np.zeros(al.shape); yel = np.zeros(al.shape)
        # the whole skin uneven: broad blots and smaller ones
        n1 = noise(al.shape, 0.16 * h, rng); n2 = noise(al.shape, 0.055 * h, rng); n3 = noise(al.shape, 0.2 * h, rng)
        dark += blots * (0.05 * n1 + 0.035 * n2); red += blots * 0.045 * np.maximum(n3, -0.25)   # never greener: skin taken off red reads as mould
        spots = np.clip(noise(al.shape, 0.035 * h, rng) - 1.55, 0, 1.2) * blots * (blots > 0.75)   # age and sun blots, the old only
        dark += 0.12 * spots; yel += 0.05 * spots
        nose = zone(0.24, 0.36, 0.11, 0.1) + 0.8 * zone(-0.2, 0.44, 0.2, 0.13) + 0.4 * zone(-0.62, 0.3, 0.09, 0.14)  # nose, cheek, ear
        red += ruddy * 0.16 * nose * brk; dark += ruddy * 0.05 * nose * brk
        eye = zone(-0.04, 0.15, 0.17, 0.06)
        dark += tired * 0.17 * eye * brk; grey += tired * 0.2 * eye; red -= tired * 0.03 * eye
        grey += sallow * 0.14
        grey += ashen * 0.12
        ex, ey = (C[0] - E[0]) / h, (C[1] - E[1]) / h
        jaw = zone(ex - 0.3, ey - 0.13, 0.36, 0.13) + 0.7 * zone(ex - 0.02, ey - 0.25, 0.14, 0.12)       # along the jaw and round the mouth
        dark += stub * 0.1 * jaw * brk; grey += stub * 0.22 * jaw
        fall = zone(ex - 0.42, ey + 0.02, 0.5, 0.1)                                        # everybody: the jaw's clean line goes down into the neck's shade
        dark += 0.1 * fall
        dark -= 0.8 * (dark * sk).sum() / max(sk.sum(), 1)   # the face keeps its brightness: tone is moved about, not taken away
        k = sk[..., None]; lum = rgb.mean(-1, keepdims=True)
        v = rgb * (1 - np.clip(dark, -0.12, 0.4))[..., None]
        v[..., 0] *= 1 + red * 0.55; v[..., 1] *= 1 - red * 0.25; v[..., 2] *= 1 - red * 0.35
        v[..., 2] *= 1 - yel
        g2 = v.mean(-1, keepdims=True) * np.array([1.05, 1.0, 0.94]); v = g2 + (v - g2) * (1 - np.clip(grey, 0, 0.8))[..., None]
        rgb[:] = rgb * (1 - k) + v * k
    if name in FORELOCK:
        x0, y0, x1, y1 = FORELOCK[name]; box = rgb[y0:y1, x0:x1]; g = box.mean(-1, keepdims=True)
        box[:] = np.minimum(g * 0.62, 0.16) * np.array([0.95, 0.97, 1.08])
    lum = rgb.mean(-1); g = gaussian_filter(rng.normal(0, 1, al.shape), 0.6) * 0.02; rgb += g[..., None] * (0.4 + lum[..., None])
    o[..., :3] = np.clip(rgb, 0, 1); return o
if __name__ == "__main__":
    for f in sorted(os.listdir(SRC)):
        n = f[:-4]
        if not f.endswith('.png') or n == 'crab': continue
        a = np.asarray(Image.open(os.path.join(SRC, f)).convert('RGBA')).astype(float) / 255
        Image.fromarray((weather(n, a) * 255 + 0.5).astype('uint8'), 'RGBA').save(os.path.join(OUT, f)); print(n)
