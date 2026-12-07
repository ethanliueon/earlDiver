# (9.13.4, owner: "high effort design is needed from you for asset design", "look at statues of osiris etc."; the
# Osiris statue test of the plan) A colossal Osiris for Sunken Sand, modelled as a solid and rendered once by a small
# ray-marcher (signed distances), never flat shapes. References: the Louvre's standing Osiris (N 3506; Wikimedia
# Commons, "Osiris - Musee du Louvre Antiquites egyptiennes N 3506"), the granite colossi raised from Thonis-Heracleion
# (the owner's temple pictures, docs/v9_record/owner_temple_*). What it has, from them:
#  - the mummy-wrapped body, one smooth column from shoulders to feet, the feet together on a block;
#  - the arms crossed high on the chest, fists together, the crook in one hand (its hook out over the shoulder) and the
#    flail in the other (three strands hanging over the other shoulder);
#  - the false beard, plaited, curling forward at its tip; a broad collar's edge at the neck;
#  - the atef crown: the tall white crown (a bulb rising to a knob) with an ostrich plume up each side, curving out.
# The sea has had it: the surface pitted and worn (noise), one plume snapped off short, the nose chipped, two cracks
# across the body, silt lying on every upward face, a few colonies of growth on the tops, sunk to the shins in a sand
# drift (the world drawn in front of its foot). Grey-pink granite, speckled. Turned three-quarters to the viewer.
# Lit from above and a little front-left, true colour: the game's water veil and light map do the rest.
# Usage: python3 tools/bake_statue_osiris.py   -> assets/temple/osiris.png
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

PPM, SS = 96, 2                               # pixels to the metre, supersampling
X0, X1, Y0, Y1 = -1.6, 1.6, 0.9, 8.9          # the picture's box in metres (y up; feet at 0, the drift to ~2)
W, H = int((X1 - X0) * PPM * SS), int((Y1 - Y0) * PPM * SS)
xs = X0 + (np.arange(W) + 0.5) / (PPM * SS); ys = Y1 - (np.arange(H) + 0.5) / (PPM * SS)
PX, PY = np.meshgrid(xs, ys)
ROT = np.radians(28)                          # turned toward the viewer's left
rng = np.random.default_rng(7)
# ---- value noise in 3D (a random lattice, smooth-interpolated)
G = rng.random((48, 48, 48)).astype(np.float32)
def vnoise(p, f):
    q = p * f; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (t[..., 0] if dx else 1 - t[..., 0]) * (t[..., 1] if dy else 1 - t[..., 1]) * (t[..., 2] if dz else 1 - t[..., 2])
                out = out + w * G[(i[..., 0] + dx) % 48, (i[..., 1] + dy) % 48, (i[..., 2] + dz) % 48]
    return out
def fbm(p, f, o=3):
    s, a, n = 0, 0.5, 0
    for _ in range(o): s = s + a * vnoise(p, f); n += a; f *= 2.03; a *= 0.5
    return s / n
# ---- distances
def length(v): return np.sqrt((v * v).sum(-1))
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def ellipsoid(p, c, r):
    q = (p - c) / r; k0 = length(q); k1 = length(q / r); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def capsule(p, a, b, r):
    pa, ba = p - a, np.asarray(b) - a; h = np.clip((pa * ba).sum(-1) / (ba * ba).sum(), 0, 1)
    return length(pa - h[..., None] * ba) - r
def box(p, c, b, r=0.0):
    q = np.abs(p - c) - (np.asarray(b) - r); return length(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def column(p, y0, y1, rx0, rx1, rz0, rz1, cz=0.0):   # an elliptic column tapering between y0 and y1
    t = np.clip((p[..., 1] - y0) / (y1 - y0), 0, 1); rx = rx0 + (rx1 - rx0) * t; rz = rz0 + (rz1 - rz0) * t
    d2 = np.sqrt((p[..., 0] / rx) ** 2 + ((p[..., 2] - cz) / rz) ** 2) - 1
    dxz = d2 * np.minimum(rx, rz); dy = np.maximum(y0 - p[..., 1], p[..., 1] - y1)
    return np.maximum(dxz, dy)
def curve_tube(p, pts, r):                    # a tube along a poly-line (the crook, the plumes, the beard)
    d = 1e9
    for a, b in zip(pts[:-1], pts[1:]): d = np.minimum(d, capsule(p, np.array(a), np.array(b), r))
    return d
HOOK = [(0.1, 4.72, -0.7), (-0.12, 4.97, -0.7), (-0.4, 5.3, -0.6), (-0.6, 5.55, -0.46), (-0.72, 5.72, -0.34), (-0.86, 5.74, -0.28), (-0.92, 5.6, -0.27), (-0.88, 5.48, -0.28)]
FLAIL = [(-0.1, 4.7, -0.72), (0.12, 4.93, -0.72), (0.4, 5.28, -0.6), (0.6, 5.55, -0.45)]
def plume(p, side, top):                      # an ostrich plume: a flat feather blade, its broad face to the front,
    # hugging the crown and curling out at its top
    pts = [(side * 0.36, 6.55, 0.06), (side * 0.42, 7.1, 0.07), (side * 0.45, 7.7, 0.08), (side * 0.46, top, 0.09), (side * 0.4, top + 0.12, 0.09)]
    sc = np.array([1.0, 1.0, 3.0])
    d = curve_tube(p * sc, [(x, y, z * 3.0) for x, y, z in pts], 0.17) / 3.0
    return d + 0.004 * np.sin((np.abs(p[..., 0]) - 0.3) * 90)   # the feather's flutes run along it
def scene(P, detail=True):
    # into the statue's own frame (turned about y)
    c, s = np.cos(ROT), np.sin(ROT); p = np.stack([P[..., 0] * c - P[..., 2] * s, P[..., 1], P[..., 0] * s + P[..., 2] * c], -1)
    # one continuous mummy profile, half-widths from the Louvre figure (ankle, calf, knee, hip, waist, chest, shoulder)
    yk = np.array([0.3, 1.0, 1.7, 2.4, 3.2, 4.0, 4.7, 5.15, 5.42, 5.62]); rk = np.array([0.34, 0.4, 0.42, 0.5, 0.55, 0.62, 0.74, 0.84, 0.74, 0.22])
    rx = np.interp(p[..., 1], yk, rk); rz = rx * 0.68
    dxz = (np.sqrt((p[..., 0] / rx) ** 2 + (p[..., 2] / rz) ** 2) - 1) * np.minimum(rx, rz)
    body = np.maximum(dxz, np.maximum(0.3 - p[..., 1], p[..., 1] - 5.62))
    d = smin(body, ellipsoid(p, np.array([0, 5.22, 0.0]), np.array([0.88, 0.34, 0.54])), 0.12)
    feet = box(p, np.array([0, 0.3, -0.14]), (0.36, 0.28, 0.5), 0.1)
    d = smin(d, feet, 0.12)
    d = np.minimum(d, box(p, np.array([0, -0.1, 0]), (0.62, 0.22, 0.7), 0.05))                      # the block
    # the arms crossed high on the chest, fists together under the beard
    # the hands come out of the shroud at the breastbone, the right over the left (the reference's), no forearms shown
    arms = np.minimum(capsule(p, np.array([-0.32, 4.86, -0.52]), np.array([-0.1, 4.95, -0.6]), 0.1), capsule(p, np.array([0.32, 4.86, -0.52]), np.array([0.1, 4.95, -0.6]), 0.1))
    fists = smin(ellipsoid(p, np.array([-0.08, 4.98, -0.62]), np.array([0.12, 0.17, 0.1])), ellipsoid(p, np.array([0.08, 4.92, -0.66]), np.array([0.12, 0.17, 0.1])), 0.05)
    d = smin(d, np.minimum(arms, fists), 0.07)
    d = np.minimum(d, curve_tube(p, HOOK, 0.045))                                                 # the crook
    fl = curve_tube(p, FLAIL, 0.04)
    for k in range(3):                                                                              # the flail's three strands, hanging
        x0, y0 = 0.6 + 0.04 * k, 5.55
        fl = np.minimum(fl, curve_tube(p, [(x0, y0, -0.45 + 0.03 * k), (x0 + 0.1, y0 - 0.2, -0.4 + 0.03 * k), (x0 + 0.14, y0 - 0.5, -0.34 + 0.03 * k)], 0.032))
    d = np.minimum(d, fl)
    # neck, head and face: brow, eye hollows, nose (its tip chipped off), lips; the plaited beard curling forward
    d = smin(d, capsule(p, np.array([0, 5.6, 0.02]), np.array([0, 5.95, 0.0]), 0.24), 0.1)
    head = smin(ellipsoid(p, np.array([0, 6.22, 0.0]), np.array([0.34, 0.44, 0.37])), np.minimum(ellipsoid(p, np.array([-0.34, 6.24, 0.02]), np.array([0.06, 0.12, 0.08])), ellipsoid(p, np.array([0.34, 6.24, 0.02]), np.array([0.06, 0.12, 0.08]))), 0.03)
    nose = ellipsoid(p, np.array([0, 6.18, -0.35]), np.array([0.055, 0.11, 0.065]))
    nose = np.maximum(nose, -(p[..., 2] + 0.415))
    brow = ellipsoid(p, np.array([0, 6.34, -0.31]), np.array([0.24, 0.035, 0.05]))
    lips = ellipsoid(p, np.array([0, 5.98, -0.33]), np.array([0.09, 0.028, 0.04]))
    face = smin(head, np.minimum(np.minimum(nose, brow), lips), 0.04)
    eyes = np.minimum(ellipsoid(p, np.array([-0.12, 6.27, -0.33]), np.array([0.075, 0.03, 0.04])), ellipsoid(p, np.array([0.12, 6.27, -0.33]), np.array([0.075, 0.03, 0.04])))
    face = np.maximum(face, -eyes)
    d = smin(d, face, 0.05)
    beard = curve_tube(p, [(0, 5.92, -0.29), (0, 5.62, -0.36), (0, 5.4, -0.42), (0, 5.3, -0.5)], 0.075) + 0.004 * np.sin(p[..., 1] * 110)   # plaited, finely
    d = smin(d, beard, 0.03)
    # the atef crown: the white crown's bulb rising to a knob, a plume each side (the right one snapped off short)
    crown = smin(ellipsoid(p, np.array([0, 7.25, 0.02]), np.array([0.36, 1.05, 0.36])), ellipsoid(p, np.array([0, 8.3, 0.02]), np.array([0.13, 0.14, 0.13])), 0.1)
    crown = np.maximum(crown, -(p[..., 1] - 6.4))
    d = smin(d, crown, 0.05)
    d = smin(d, np.minimum(plume(p, -1, 8.2), np.maximum(plume(p, 1, 8.2), p[..., 1] - 7.2)), 0.06)
    # the broad collar: rings cut round the neck, on the chest's front only
    rr = np.sqrt(p[..., 0] ** 2 + ((p[..., 1] - 5.75) * 1.15) ** 2)
    rings = 1e9
    for R0 in (0.42, 0.52, 0.62, 0.72): rings = np.minimum(rings, np.abs(rr - R0) - 0.012)
    rings = np.maximum(rings, np.maximum(p[..., 2] + 0.2, p[..., 1] - 5.62))
    d = np.maximum(d, -rings)
    if detail:   # the sea's wear: pitting and rounding, two cracks across the body
        q = p * np.array([1, 1, 1]) + 3.0
        d = d + 0.03 * (fbm(q, 0.9, 2) - 0.5) + 0.004 * (vnoise(q, 20.0) - 0.5)
        for (yy, k) in ((3.4, 0.18), (2.3, -0.12)):
            cr = np.abs(p[..., 1] - yy - k * p[..., 0] - 0.06 * np.sin(p[..., 0] * 9)) - 0.012
            d = np.maximum(d, -np.maximum(cr, length(p[..., [0, 2]]) - 1.2) )
    return d
# ---- march: rays along +z (orthographic), from in front
P0 = np.stack([PX, PY, np.full_like(PX, -3.0)], -1)
t = np.zeros(PX.shape); hit = np.zeros(PX.shape, bool); alive = np.ones(PX.shape, bool)
for it in range(110):
    idx = np.where(alive)
    if idx[0].size == 0: break
    P = P0[idx] + np.stack([np.zeros_like(t[idx]), np.zeros_like(t[idx]), t[idx]], -1)
    dd = scene(P)
    t[idx] += dd * 0.8
    done = dd < 0.002; far = t[idx] > 6.0
    hit[idx[0][done], idx[1][done]] = True
    alive[idx[0][done | far], idx[1][done | far]] = False
print('marched', hit.sum())
Pz = P0 + np.stack([np.zeros_like(t), np.zeros_like(t), t], -1)
hi = np.where(hit); Ph = Pz[hi]
e = 0.004
N = np.stack([scene(Ph + [e, 0, 0]) - scene(Ph - [e, 0, 0]), scene(Ph + [0, e, 0]) - scene(Ph - [0, e, 0]), scene(Ph + [0, 0, e]) - scene(Ph - [0, 0, e])], -1)
N /= np.maximum(length(N)[..., None], 1e-6)
# ambient occlusion: a few steps out along the normal
ao = np.ones(len(Ph))
for k, h in enumerate((0.05, 0.12, 0.25, 0.45)):
    ao -= (h - np.maximum(scene(Ph + N * h, detail=False), 0)) * (0.9 / (k + 1)) / h * 0.25
ao = np.clip(ao, 0.25, 1)
L = np.array([-0.35, 0.85, -0.4]); L /= np.linalg.norm(L)
dif = np.clip((N * L).sum(-1), 0, 1); up = np.clip(N[:, 1], 0, 1)
# granite: grey with a little pink, speckled dark and pale, darker in the grooves
c, s = np.cos(ROT), np.sin(ROT); pl = np.stack([Ph[:, 0] * c - Ph[:, 2] * s, Ph[:, 1], Ph[:, 0] * s + Ph[:, 2] * c], -1)
sp = vnoise(pl + 9, 95.0); sp2 = vnoise(pl + 2, 60.0); big = fbm(pl + 5, 0.8, 3)
base = np.array([128, 116, 110]) * (0.86 + 0.28 * big)[:, None]
base = base * (1 - 0.18 * np.clip((sp - 0.55) / 0.3, 0, 1))[:, None] + 22 * np.clip((sp2 - 0.7) / 0.25, 0, 1)[:, None]
# silt on every upward face, growth in a few colonies on the tops (never sprinkled)
silt = np.clip((up - 0.45) / 0.4, 0, 1) * (0.55 + 0.45 * fbm(pl + 11, 3.0, 2))
col = base * (1 - silt[:, None] * 0.7) + np.array([150, 140, 118]) * (silt[:, None] * 0.7)
grow_m = (fbm(pl + 21, 1.6, 3) > 0.6) & (up > 0.35)
gv = vnoise(pl + 31, 22.0)
col = np.where(grow_m[:, None], col * 0.4 + np.array([88, 80, 58]) * 0.6 * (0.7 + 0.6 * gv)[:, None], col)
shade = 0.32 + 0.68 * dif
col = col * (shade * ao)[:, None] + 10 * up[:, None]
img = np.zeros((H, W, 4)); img[hi[0], hi[1], :3] = np.clip(col, 0, 255); img[hi[0], hi[1], 3] = 255
# ---- the sand drift over his shins: a mound across the picture's foot, rippled, its top edge uneven
yy = PY; xx = PX
top = 1.55 + 0.28 * np.exp(-(xx / 1.2) ** 2) + 0.05 * np.sin(xx * 4.3) + 0.03 * np.sin(xx * 9.7 + 1)
sand = yy < top
sk = np.clip((top - yy) / 0.35, 0, 1)
P3 = np.stack([xx, yy, np.zeros_like(xx)], -1)
gr = vnoise(P3 + 4, 60.0); lo = fbm(P3 + 8, 2.5, 3)
scol = np.stack([138 + 24 * lo + 10 * gr, 126 + 22 * lo + 9 * gr, 102 + 16 * lo + 7 * gr], -1) * (0.82 + 0.18 * sk)[..., None]
img[sand, :3] = scol[sand]; img[sand, 3] = 255
# a soft shade cast on the sand at the statue's foot
cast = ndimage.gaussian_filter((img[..., 3] > 0).astype(float) * (yy > top), 18) * sand
img[..., :3] *= (1 - 0.35 * np.clip(cast * 3, 0, 1))[..., None]
# down to size; the drift fades out at its sides
im = Image.fromarray(img.astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
a = np.asarray(im).astype(float); xn = np.linspace(-1, 1, a.shape[1]); side = np.clip((1 - np.abs(xn)) / 0.25, 0, 1)
low = (np.linspace(Y1, Y0, a.shape[0]) < 2.0)[:, None]
a[..., 3] = np.where(low, a[..., 3] * side[None, :], a[..., 3])
import os; os.makedirs('assets/temple', exist_ok=True)
Image.fromarray(a.astype(np.uint8), 'RGBA').save('assets/temple/osiris.png')
print('baked assets/temple/osiris.png', a.shape[1], 'x', a.shape[0])
