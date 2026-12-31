# (10.1.1, owner: the faces' fault "is their structure - perfect nose bridges, attractive lips, no blemishes"; "can you try
# your best?") The cast's last pass, after weather.py: each person's PROFILE is moved a little, and each gets the marks a
# life leaves. Every portrait is a side view facing right, so its structure is its front outline: the places on it (nose
# bridge, tip, under the nose, both lips, chin, brow) are read off the outline itself between the eye and the chin
# (weather.py's W), and each person has a short recipe of pushes (a smooth local shove of the picture, a few pixels, the
# paint moving with the outline) and marks (a mole, a scar, pocks, a notch in a brow). A person's two faces get the same.
# Idempotent: reads tools/people_src/pre_shape (the pictures as weather.py left them), writes assets/people.
#   python3 tools/portraits/shape.py [sheet.png]
import numpy as np, sys, os, zlib
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
sys.path.insert(0, os.path.dirname(__file__))
from weather import W
SRC = 'tools/people_src/pre_shape'; OUT = 'assets/people'; GAIN = 1.18

def marks_of(al, E, C):
    h = float(np.hypot(C[0] - E[0], C[1] - E[1])); H, Wd = al.shape
    f = np.zeros(H)
    for y in range(H):
        xs = np.nonzero(al[y, int(E[0] - 0.1 * h):] > 0.5)[0]; f[y] = int(E[0] - 0.1 * h) + (xs.max() if len(xs) else 0)
    f = gaussian_filter(f, 1.0)
    seg = lambda a, b: (int(E[1] + a * h), int(E[1] + b * h))
    def ext(a, b, fn): y0, y1 = seg(a, b); y = y0 + int(fn(f[y0:y1])); return np.array([f[y], y])
    tip = ext(0.12, 0.62, np.argmax); ty = (tip[1] - E[1]) / h
    sub = ext(ty + 0.03, ty + 0.2, np.argmin); sy = (sub[1] - E[1]) / h
    up = ext(sy + 0.02, sy + 0.17, np.argmax); uy = (up[1] - E[1]) / h
    cy = (C[1] - E[1]) / h
    lo = ext(uy + 0.05, min(uy + 0.2, cy - 0.12), np.argmax)
    chin = ext(cy - 0.2, cy + 0.02, np.argmax)
    by = int((E[1] + 0.06 * h + tip[1]) / 2); bridge = np.array([f[by], by])
    wy = int(E[1] - 0.13 * h); brow = np.array([f[wy], wy])
    cheek = np.array([E[0] - 0.3 * h, E[1] + 0.5 * h]); temple = np.array([E[0] - 0.35 * h, E[1] - 0.05 * h])
    return dict(h=h, tip=tip, sub=sub, up=up, lo=lo, chin=chin, bridge=bridge, brow=brow, cheek=cheek, temple=temple, eye=np.array(E, float), f=f)

def push(a, c, d, r):   # shove what is round c by d, falling off over r (a liquify push): out(p) = in(p - d w(p))
    H, Wd = a.shape[:2]; y, x = np.mgrid[0:H, 0:Wd].astype(float)
    w = np.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / (2 * r * r))
    pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
    o = np.stack([map_coordinates(pm[..., k], [y - d[1] * w, x - d[0] * w], order=1, mode='nearest') for k in range(4)], -1)
    o[..., :3] /= np.maximum(o[..., 3:4], 1e-4); o[..., :3] = np.clip(o[..., :3], 0, 1); return o

def local(a, p, r=3):
    x, y = int(p[0]), int(p[1]); b = a[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1]; w = b[..., 3:4] + 1e-6; return (b[..., :3] * w).sum((0, 1)) / w.sum()
def dab(a, p, rx, ry, col, k, rng, ang=0.0):   # a small painted touch, broken at its edge
    H, Wd = a.shape[:2]; y, x = np.mgrid[0:H, 0:Wd].astype(float); ca, sa = np.cos(ang), np.sin(ang)
    u = (x - p[0]) * ca + (y - p[1]) * sa; v = -(x - p[0]) * sa + (y - p[1]) * ca
    m = np.clip(1.25 - np.sqrt((u / rx) ** 2 + (v / ry) ** 2), 0, 1) ** 0.8 * np.clip(0.75 + 0.5 * gaussian_filter(rng.normal(0, 1, (H, Wd)), 0.8) * 2, 0.2, 1.1)
    m = (m * k * (a[..., 3] > 0.8))[..., None]; a[..., :3] = a[..., :3] * (1 - m) + np.array(col) * m
def mole(a, p, s, rng): c = local(a, p); dab(a, p, s, s * 0.8, c * 0.42, 0.9, rng, rng.uniform(0, 3))
def scar(a, p, L, ang, rng, k=0.34):   # an old scar: a pale thread a shade off the skin, wandering, broken, a hair of shade along one side
    n = max(4, int(L / 2.2)); t = np.linspace(-0.5, 0.5, n); wob = np.cumsum(rng.normal(0, 0.6, n)); wob -= np.linspace(wob[0], wob[-1], n)
    for i, ti in enumerate(t):
        if rng.random() < 0.22: continue
        q = np.array([p[0] + np.cos(ang) * ti * L - np.sin(ang) * wob[i], p[1] + np.sin(ang) * ti * L + np.cos(ang) * wob[i]])
        c = local(a, q, 4); wd = (1.1 + 0.7 * np.sin((ti + 0.5) * np.pi)) * rng.uniform(0.8, 1.3)
        dab(a, q + np.array([np.sin(ang), -np.cos(ang)]) * 1.3, 2.2, wd, c * 0.8, k * 0.55, rng, ang)
        dab(a, q, 2.2, wd, np.clip(c * 1.17 + np.array([0.018, 0.006, 0.004]), 0, 1), k, rng, ang)
def pocks(a, p, r, n, rng):
    for _ in range(n):
        q = p + rng.normal(0, r, 2); c = local(a, q); s = rng.uniform(0.9, 1.6)
        dab(a, q, s, s, c * 0.7, 0.55, rng); dab(a, q + np.array([0.9, 0.9]), s * 0.8, s * 0.6, np.clip(c * 1.16, 0, 1), 0.35, rng)
def notch(a, p, L, ang, rng):   # a bare line through a brow: skin where hair was
    c = local(a, p + np.array([0, -0.16 * 60]), 2) if False else None
    for ti in np.linspace(-0.5, 0.5, max(3, int(L / 1.6))):
        q = np.array([p[0] + np.cos(ang) * ti * L, p[1] + np.sin(ang) * ti * L]); dab(a, q, 1.5, 1.2, notch.col, 0.85, rng, ang)

# (10.1.2, owner: "they still have very sharp jawlines") the jaw's edge is found, not guessed: from the chin back toward the
# ear, in each column the row where skin falls off fastest into the neck's shade. Along it the paint is blurred and the two
# sides are brought toward each other, so the line stops being a cut and becomes a turn of flesh. k: 0 none, 1 gone soft.
def jaw_soft(a, E, C, h, k):
    if k <= 0: return a
    lum = gaussian_filter(a[..., :3].mean(-1) * a[..., 3], 1.4); H, Wd = lum.shape; pts = []
    x0, x1 = int(C[0] - 0.78 * h), int(C[0] - 0.06 * h)
    for x in range(max(2, x0), min(Wd - 2, x1)):
        t = (C[0] - x) / (0.78 * h); ye = C[1] + 0.02 * h - t * 0.36 * h   # about where a jaw runs, chin to under the ear
        y0, y1 = int(ye - 0.14 * h), int(ye + 0.14 * h); col = lum[max(1, y0):min(H - 2, y1), x]
        if len(col) < 6: continue
        g = col[3:] - col[:-3]; j = int(np.argmin(g)); pts.append((x, max(1, y0) + j + 1.5, -g[j]))
    if len(pts) < 8: return a
    P = np.array(pts); ys = gaussian_filter(np.array([np.median(P[max(0, i - 4):i + 5, 1]) for i in range(len(P))]), 2.0)
    m = np.zeros((H, Wd)); yy = np.arange(H)[:, None]
    for (x, _, gs), y in zip(P, ys): m[:, int(x)] = np.exp(-((yy[:, 0] - y) / (0.05 * h)) ** 2) * min(1.0, gs / 0.05)
    m = gaussian_filter(m, 1.5) * k * (a[..., 3] > 0.9); m = np.clip(m, 0, 0.9)[..., None]
    soft = np.stack([gaussian_filter(a[..., c], 0.05 * h) for c in range(3)], -1)
    a[..., :3] = a[..., :3] * (1 - m) + soft * m; return a
# (10.1.2, owner: June's lips "are still very defined and curvy") the mouth's paint is let go: blurred a little, its colour
# brought most of the way to the skin beside it, so it is a mouth and not a drawn pair of lips
def lips_plain(a, M, h, k, rng):
    if k <= 0: return a
    c = (M['up'] + M['lo']) / 2 + np.array([-0.1 * h, 0]); H, Wd = a.shape[:2]; y, x = np.mgrid[0:H, 0:Wd].astype(float)
    m = np.exp(-(((x - c[0]) / (0.17 * h)) ** 2 + ((y - c[1]) / (0.085 * h)) ** 2)) * (a[..., 3] > 0.9)
    m = np.clip(m * 1.3, 0, 1)[..., None] * k; skin = local(a, M['cheek'] + np.array([0.12 * h, 0.1 * h]), 5)
    soft = np.stack([gaussian_filter(a[..., ch], 0.016 * h) for ch in range(3)], -1); lum = soft.mean(-1, keepdims=True); sl = skin.mean()
    flat = skin * np.clip(lum / sl, 0.72, 1.06)   # the mouth's light and shade kept, its own colour dropped, its darkest line lifted
    a[..., :3] = a[..., :3] * (1 - m) + (0.25 * soft + 0.75 * flat) * m; return a
# (10.1.2, owner: "finn has a light patch on his hair") a box where anything that is not skin is hair, and hair is his black
HAIRFIX = {'tomas': (276, 66, 332, 152, (232, 60)), 'tomas_b': (282, 66, 352, 158, (232, 60))}
def hair_fix(a, name):
    if name not in HAIRFIX: return a
    x0, y0, x1, y1, (sx, sy) = HAIRFIX[name]; hair = local(a, (sx, sy), 6); box = a[y0:y1, x0:x1, :3]; r, b = box[..., 0], box[..., 2]; lum = box.mean(-1)
    skin = ((r - b) > 0.07) & (lum > 0.24); m = gaussian_filter((~skin).astype(float), 1.0); yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0]
    edge = np.clip(np.minimum.reduce([xx + 1, yy + 1, (x1 - x0) - xx]) / 6.0, 0, 1); m = (m * edge * (m > 0.5))[..., None]
    tex = np.clip(lum / max(np.median(lum[~skin]) if (~skin).any() else 0.1, 0.02), 0.8, 1.12)[..., None]
    box[:] = box * (1 - m) + hair * tex * m; return a

# the recipes, by person (both faces). Pushes: (place, dx, dy, radius) in parts of the eye-to-chin length h; +x is forward.
R = {
 'margaret': dict(push=[('bridge', .050, 0, .085), ('tip', -.01, .035, .08), ('up', -.030, 0, .06), ('lo', -.034, .005, .06), ('chin', .022, .01, .1)], mole=[('cheek', .12, .12, 2.0), ('cheek', -.1, -.2, 1.3)]),
 'tomas':    dict(push=[('bridge', .058, -.01, .06), ('bridge', -.034, .1, .05), ('tip', .0, .03, .07), ('lo', -.02, 0, .05), ('chin', .035, 0, .1)], scar=[('cheek', .02, .0, .16, 1.0)], mole=[('cheek', .2, -.05, 1.3)]),
 'kade':     dict(push=[('tip', .012, .055, .085), ('bridge', .034, .02, .075), ('up', -.032, 0, .055), ('lo', -.028, 0, .055), ('brow', .03, 0, .09)], scar=[('cheek', .1, -.05, .3, 1.15)], pocks=[('cheek', -.05, .12, .09, 7)]),
 'june':     dict(push=[('tip', -.012, -.035, .07), ('bridge', .028, .02, .055), ('lo', -.036, 0, .05), ('up', -.026, 0, .045), ('chin', -.03, 0, .09)], mole=[('cheek', .16, .02, 1.5), ('up', -.1, -.02, 1.2), ('cheek', -.18, .2, 1.2)], scar=[('brow', -.1, .02, .1, 1.3)]),
 'dave2':    dict(push=[('bridge', .060, -.01, .065), ('bridge', -.040, .12, .055), ('tip', .02, .02, .09), ('brow', .035, 0, .1)], scar=[('cheek', .12, -.12, .36, 0.9)], notch=(.15, 1.0), pocks=[('cheek', .0, .0, .1, 8)]),
 'ossie':    dict(push=[('tip', .055, .03, .11), ('tip', .0, .03, .07), ('lo', .03, .01, .06), ('bridge', -.02, 0, .06)], pocks=[('tip', -.1, -.02, .06, 9), ('cheek', .05, -.05, .1, 6)], mole=[('cheek', .15, .1, 2.2)]),
 'ellis':    dict(push=[('brow', .04, 0, .1), ('bridge', -.03, 0, .07), ('tip', .02, .02, .1), ('lo', .028, 0, .06), ('chin', -.03, 0, .1)], scar=[('cheek', .08, .05, .2, 0.4)], mole=[('cheek', .2, -.2, 1.4)]),
 'pryce':    dict(push=[('tip', .045, .045, .09), ('bridge', .03, 0, .07), ('chin', -.055, 0, .12), ('up', .02, 0, .05), ('lo', -.03, 0, .05)], mole=[('cheek', .1, .15, 1.6), ('cheek', -.2, -.1, 1.2)], pocks=[('cheek', .05, .0, .08, 5)]),
 'parker':   dict(push=[('bridge', .055, .02, .09), ('tip', .02, .06, .09), ('up', -.03, 0, .06), ('chin', -.02, .04, .12), ('lo', -.02, .01, .05)], mole=[('cheek', .18, .05, 2.4), ('temple', .1, .0, 1.6)], scar=[('temple', .12, .12, .18, 1.5)]),
 'keeper':   dict(push=[('tip', .05, .04, .11), ('bridge', .03, 0, .07), ('brow', .03, 0, .09)], mole=[('cheek', .2, .0, 2.0)], pocks=[('tip', -.1, 0, .05, 6)]),
 'mother':   dict(push=[('up', -.034, 0, .06), ('lo', -.03, .01, .06), ('tip', -.01, .04, .08), ('bridge', .03, 0, .07), ('chin', .02, .03, .1)], mole=[('cheek', .14, .16, 1.8), ('up', -.12, .0, 1.3)]),
 'crew':     dict(push=[('bridge', .05, -.01, .06), ('bridge', -.035, .11, .05), ('chin', .04, 0, .1), ('brow', .03, 0, .09)], scar=[('cheek', .15, -.15, .3, 1.2)], notch=(.12, 1.1)),
 'hunter':   dict(push=[('tip', .03, .03, .1), ('bridge', .035, 0, .06), ('lo', .025, 0, .05), ('chin', -.03, 0, .1)], pocks=[('cheek', .0, .05, .1, 9)], scar=[('chin', -.1, -.12, .12, 0.3)]),
 'student':  dict(push=[('up', .034, 0, .055), ('lo', -.034, 0, .05), ('chin', -.05, 0, .11), ('tip', .0, -.03, .07), ('bridge', .025, 0, .05)], pocks=[('cheek', .05, .1, .09, 8), ('chin', -.15, -.1, .05, 4)], mole=[('cheek', .2, -.1, 1.3)]),
}
# (10.1.3, owner: "some look very blurry") the faces painted smooth (the crewman, Ellis, the student) are given back an edge:
# an unsharp mask on the head only, kept under what would bring up grain
CRISP = dict(crew=.9, ellis=.75, student=.6, hunter=.4)
def crisp(a, E, h, k):
    if k <= 0: return a
    H, Wd = a.shape[:2]; y, x = np.mgrid[0:H, 0:Wd].astype(float); m = np.exp(-(((x - E[0] + 0.3 * h) / (1.1 * h)) ** 2 + ((y - E[1] - 0.3 * h) / (1.2 * h)) ** 2) ** 2)[..., None] * k
    den = np.stack([gaussian_filter(a[..., c], 0.7) for c in range(3)], -1); wide = np.stack([gaussian_filter(a[..., c], 2.6) for c in range(3)], -1)
    a[..., :3] = np.clip(a[..., :3] + (den - wide) * 1.1 * m, 0, 1); return a
JAW = dict(tomas=.85, june=.85, kade=.8, crew=.8, ellis=.7, student=.7, hunter=.6, pryce=.6, dave2=.3, margaret=.5, mother=.5, parker=.5, keeper=.3, ossie=.3)
LIPS = dict(june=.75, tomas=.3, kade=.25, student=.25)
def shape(name, a, dbg=None):
    base = name.split('_')[0]; rec = R.get(name) or R.get(base)
    if not rec or name not in W: return a
    E, C = W[name][0], W[name][1]; M = marks_of(a[..., 3], E, C); h = M['h']; rng = np.random.default_rng(zlib.crc32(base.encode()) + 5)
    if dbg is not None: dbg.update(M)
    for k, dx, dy, r in rec.get('push', []): a = push(a, M[k], (dx * h * GAIN, dy * h * GAIN), r * h)
    M2 = marks_of(a[..., 3], E, C); M2['cheek'] = M['cheek']; M2['temple'] = M['temple']
    a = jaw_soft(a, E, C, h, JAW.get(base, 0)); a = lips_plain(a, M2, h, LIPS.get(base, 0), rng); a = hair_fix(a, name); a = crisp(a, E, h, CRISP.get(base, 0))
    P = lambda k, ox, oy: M2[k] + np.array([ox, oy]) * h
    for k, ox, oy, s in rec.get('mole', []): mole(a, P(k, ox, oy), s, rng)
    for k, ox, oy, L, ang in rec.get('scar', []): scar(a, P(k, ox, oy), L * h, ang, rng)
    for k, ox, oy, r, n in rec.get('pocks', []): pocks(a, P(k, ox, oy), r * h, n, rng)
    if 'notch' in rec:   # through the brow's outer half, found as the darkest run above the eye
        L, ang = rec['notch']; ex, ey = int(E[0]), int(E[1]); col = a[ey - int(.3 * h):ey - int(.02 * h), ex - int(.25 * h):ex + int(.05 * h), :3]
        lum = col.mean(-1); iy, ix = np.unravel_index(np.argmin(gaussian_filter(lum, 1.5)), lum.shape); p = np.array([ex - int(.25 * h) + ix - 0.04 * h, ey - int(.3 * h) + iy], float)
        notch.col = np.clip(local(a, M2['cheek'], 4) * 1.05, 0, 1); notch(a, p, L * h, ang, rng)
    return a
if __name__ == '__main__':
    tiles = []
    for f in sorted(os.listdir(SRC)):
        n = f[:-4]; a = np.asarray(Image.open(os.path.join(SRC, f)).convert('RGBA')).astype(float) / 255; d = {}
        o = shape(n, a.copy(), d); Image.fromarray((np.clip(o, 0, 1) * 255 + 0.5).astype('uint8'), 'RGBA').save(os.path.join(OUT, f))
        if len(sys.argv) > 1 and n in W:
            E = W[n][0]; h = np.hypot(W[n][1][0] - E[0], W[n][1][1] - E[1]); bx = (int(E[0] - 1.0 * h), int(E[1] - 0.75 * h), int(E[0] + 0.7 * h), int(E[1] + 1.45 * h))
            bg = np.array([0.05, 0.07, 0.1]); t = []
            for im in (a, o):
                c = im[..., :3] * im[..., 3:4] + bg * (1 - im[..., 3:4]); t.append(Image.fromarray((c * 255).astype('uint8')).crop(bx).resize((300, 388), Image.LANCZOS))
            tiles.append(t); print(n)
    if tiles:
        S = Image.new('RGB', (len(tiles) * 300 // 2 * 2 // 1, 0)) if False else None
        cols = 7; rows = (len(tiles) + cols - 1) // cols; S = Image.new('RGB', (cols * 604, rows * 392), (10, 12, 16))
        for i, (b, c) in enumerate(tiles): S.paste(b, ((i % cols) * 604, (i // cols) * 392)); S.paste(c, ((i % cols) * 604 + 300, (i // cols) * 392))
        S.save(sys.argv[1])
