# (10.0.0, owner: the boat is on the list of things to be improved; she was flat vector shapes with a yellow "SELL"
# plate, the oldest art in the game) The Margaret as a real small working boat, modelled as solids, lit and baked once
# (the method of tools/bake_collar.py, bake_hatch.py, bake_chamber.py), never drawn as flat shapes.
#
# References (looked at before modelling; downloaded to a scratch folder, never into the game). Wikimedia Commons:
#   "Diving support boat Svärdet in the South Harbor, Lysekil 1 / 2" (a small steel dive tender: dark hull, pale house,
#     tyre fenders on rope, pipe ladder over the side, the clutter of a working deck);
#   "Old Fishing Trawler (3520416076)" and "The Old Boat of Caol 26" (how old paint fails on a hull: rust weeping from
#     every scupper and fitting, chalked topsides, the weed and slime line, a boot-top that sags);
#   "Fishing boat leaving Mingary Pier", "Fishing boat off Gourock", "Fishing boat, Sound of Luing" and "A fishing
#     trawler returns to Exmouth" (geograph.org.uk; small trawlers in profile: the raked stem and flared bow, the sheer,
#     the wheelhouse aft of amidships with its overhanging roof, the mast with its yard and radar, the stack, the stern
#     gallows);
#   "Aquanaut Explorer, 1987" (a dive boat's stern frame and winch).
#
# The plan, in steps:
#  1 a small renderer: every part is a surface sampled densely and splatted into a depth buffer (position, normal,
#    colour, material), seen in a cabinet projection: the picture's x and y are the game's own boat units for anything on
#    her near side, and what is further from the viewer is lifted a little (K), so the deck, the roof and the far rail
#    show and she reads as a solid seen from slightly above, while every hotspot on her near side stays to the unit;
#    the same samples go into a second buffer seen from the sun, for cast shadows;
#  2 the model: a lofted steel hull (raked stem, flare, bow bulwark), a planked timber deck, the timber wheelhouse with
#    its windows, door and overhanging roof, stack, mast, the stern A-frame with its rams, block and winch, the far rail,
#    a pipe davit, a hold hatch, fish boxes, a coil of rope, the windlass and the hawse, tyre fenders, the
#    boarding ladder, the lifebuoy;
#  3 paint and wear laid in the picture's own plane: plating seams and dished plates, the Sell port in her side (a
#    shell door with its frame, its word painted on it), her name sign-written on the bow, the boot-top,
#    the weed line, rust weeping down from scuppers and fittings, chalked and chipped paint, grime where water sits;
#  4 light: one soft sun from the upper left and a little in front, the sky's cool fill, the sea's dull bounce from
#    below, cast shadows, contact shade, a painter's edge where one part stands before another;
#  5 out: assets/boat/margaret.png, margaret_lit.png (her lamp-lit glass for the night), margaret_m.png (the two
#    patches of lettering turned over for when she is drawn mirrored) and their places (printed; js/earl_draw.js
#    BOAT_PIC holds the same numbers).
# Usage: python3 tools/bake_margaret.py            (DRAFT=1 for a quick half-size look in /tmp)
import os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage

DRAFT = bool(os.environ.get('DRAFT'))
PXU = 10                                   # pixels to the boat unit in the finished picture (a unit is 0.14 m)
SS = 1 if DRAFT else 2                     # supersampling
S = PXU * SS
X0, X1, G0, G1 = -62.0, 66.0, -62.0, 12.0  # the picture's box in boat units (x toward the stern, y down: the game's own)
W, H = int((X1 - X0) * S), int((G1 - G0) * S)
B, K = 14.0, 0.24                          # her half beam; how much a unit of distance from the viewer lifts a thing
VIEW = np.array([0, K, 1.0]); VIEW /= np.linalg.norm(VIEW)
SUN = np.array([-0.42, 0.74, 0.52]); SUN /= np.linalg.norm(SUN)
DENS = 1.7 * S                             # samples to the unit along a surface
rng = np.random.default_rng(11)

depth = np.full(H * W, -1e9, np.float32); nrm = np.zeros((H * W, 3), np.float32); alb = np.zeros((H * W, 3), np.float32)
mat = np.full(H * W, -1, np.int16); posy = np.zeros(H * W, np.float32)
# the sun's own view, for shadows
LE1 = np.cross([0, 1.0, 0], SUN); LE1 /= np.linalg.norm(LE1); LE2 = np.cross(SUN, LE1)
SL, LR = (5 if DRAFT else 9), 96.0
LW = int(2 * LR * SL); ldepth = np.full(LW * LW, -1e9, np.float32)

# materials
HULL, DECK, WALL, ROOF, STEEL, TIMBER, DARK, RUBBER, ROPE, GLASS, GALV, CANVAS, WIRE, TRIM = range(14)

def wob(P):
    """nothing is ruled: every point is carried a little by a slow wander, so long edges waver as worked steel and timber do"""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    o = np.empty_like(P)
    o[..., 0] = x + 0.07 * np.sin(y * 0.41 + z * 0.3 + 1.3) + 0.04 * np.sin(y * 1.13 + 0.4)
    o[..., 1] = y + 0.09 * np.sin(x * 0.23 + z * 0.37 + 0.7) + 0.05 * np.sin(x * 0.71 + 2.1) + 0.03 * np.sin(x * 1.9 + z)
    o[..., 2] = z + 0.08 * np.sin(x * 0.31 + y * 0.29)
    return o

def zput(buf, idx, val):
    o = np.argsort(val, kind='stable'); buf[idx[o]] = val[o]

def emit(P, N, C, m):
    P = P.reshape(-1, 3).astype(np.float32); N = N.reshape(-1, 3).astype(np.float32)
    C = np.asarray(C, np.float32); C = np.broadcast_to(C.reshape(-1, 3), P.shape) if C.size == 3 else np.broadcast_to(C, C.shape[:-1] + (3,)).reshape(-1, 3)
    ok = np.isfinite(P).all(1); P, N, C = P[ok], N[ok], C[ok]
    P = wob(P)
    # the sun's buffer
    a = ((P @ LE1 + LR) * SL).astype(np.int64); b = ((P @ LE2 + LR) * SL).astype(np.int64); d = (P @ SUN).astype(np.float32)
    okl = (a >= 0) & (a < LW) & (b >= 0) & (b < LW); li = b[okl] * LW + a[okl]; dl = d[okl]
    s = dl > ldepth[li]; zput(ldepth, li[s], dl[s])
    # the picture
    sx = P[:, 0]; gy = -(P[:, 1] + K * (B - P[:, 2]))
    ix = ((sx - X0) * S).astype(np.int64); iy = ((gy - G0) * S).astype(np.int64)
    ok = (ix >= 0) & (ix < W) & (iy >= 0) & (iy < H)
    idx = iy[ok] * W + ix[ok]; z = P[ok, 2]; N = N[ok]; C = C[ok]; py = P[ok, 1]
    s = z > depth[idx]; idx, z, N, C, py = idx[s], z[s], N[s], C[s], py[s]
    o = np.argsort(z, kind='stable'); idx = idx[o]
    N = N[o]; fl = (N @ VIEW) < 0; N[fl] = -N[fl]                      # every normal is turned to the viewer
    depth[idx] = z[o]; nrm[idx] = N; alb[idx] = C[o]; mat[idx] = m; posy[idx] = py[o]

def surf(F, lu, lv, col, m, ur=(0, 1), vr=(0, 1)):
    """a surface F(u, v) -> points; lu, lv its rough lengths in units (they set how densely it is sampled)"""
    nu, nv = max(3, int(lu * DENS)), max(3, int(lv * DENS))
    U, V = np.meshgrid(np.linspace(ur[0], ur[1], nu), np.linspace(vr[0], vr[1], nv), indexing='ij')
    P = F(U, V)
    du = np.gradient(P, axis=0); dv = np.gradient(P, axis=1); N = np.cross(du, dv)
    N /= (np.linalg.norm(N, axis=-1, keepdims=True) + 1e-12)
    C = col(P, U, V) if callable(col) else col
    emit(P, N, C, m)

def V3(x, y, z): return np.stack(np.broadcast_arrays(x, y, z), -1).astype(np.float64)
def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

def quad(o, a, b, col, m):
    o, a, b = (np.asarray(v, float) for v in (o, a, b))
    surf(lambda U, V_: o + U[..., None] * a + V_[..., None] * b, np.linalg.norm(a), np.linalg.norm(b), col, m)

def box(c, h, col, m, R=None, skip=()):
    c = np.asarray(c, float); R = np.eye(3) if R is None else np.asarray(R, float)
    ax = [R[:, 0] * h[0], R[:, 1] * h[1], R[:, 2] * h[2]]
    for i in range(3):
        j, k = (i + 1) % 3, (i + 2) % 3
        for sg in (1, -1):
            if (i, sg) in skip: continue
            quad(c + sg * ax[i] - ax[j] - ax[k], 2 * ax[j], 2 * ax[k], col, m)

def beam(p0, p1, w, h, col, m, up=(0, 0, 1)):
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float); a = unit(p1 - p0); e1 = unit(np.cross(a, up)); e2 = np.cross(a, e1)
    box((p0 + p1) / 2, (np.linalg.norm(p1 - p0) / 2, w / 2, h / 2), col, m, R=np.stack([a, e1, e2], 1))

def smooth(pts, n=None, closed=False):
    """a Catmull-Rom curve through the points, evenly resampled"""
    pts = np.asarray(pts, float)
    P = np.vstack([pts[-1:], pts, pts[:2]]) if closed else np.vstack([pts[:1], pts, pts[-1:]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        t = np.linspace(0, 1, 24, endpoint=False)[:, None]
        out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    out = np.vstack(out + ([] if closed else [pts[-1:]]))
    if closed: out = np.vstack([out, out[:1]])
    sl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]
    n = n or max(8, int(sl[-1] * 6))
    q = np.linspace(0, sl[-1], n)
    return np.stack([np.interp(q, sl, out[:, k]) for k in range(out.shape[1])], 1)

def sphere(c, r, col, m):
    c = np.asarray(c, float)
    surf(lambda U, V_: c + r * V3(np.sin(U * np.pi) * np.cos(V_ * 2 * np.pi), np.cos(U * np.pi), np.sin(U * np.pi) * np.sin(V_ * 2 * np.pi)), np.pi * r, 2 * np.pi * r, col, m)

def tube(path, r, col, m, caps=True, flat=1.0, ref=None):
    """a round (or flattened) section swept along a path; r a number or one per path point"""
    path = np.asarray(path, float); n = len(path)
    sl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; L = sl[-1]
    rr = np.broadcast_to(np.asarray(r, float), (n,))
    T = np.gradient(path, axis=0); T /= (np.linalg.norm(T, axis=1, keepdims=True) + 1e-12)
    ref = np.asarray(ref if ref is not None else ([0, 0, 1.0] if abs(T[n // 2, 2]) < 0.9 else [0, 1.0, 0]), float)
    E1 = np.cross(T, ref); E1 /= (np.linalg.norm(E1, axis=1, keepdims=True) + 1e-12); E2 = np.cross(T, E1)
    rmax = float(rr.max())
    nu, nv = max(3, int(L * DENS)), max(8, int(2 * np.pi * rmax * DENS))
    u = np.linspace(0, L, nu); c = np.stack([np.interp(u, sl, path[:, k]) for k in range(3)], 1)
    e1 = np.stack([np.interp(u, sl, E1[:, k]) for k in range(3)], 1); e2 = np.stack([np.interp(u, sl, E2[:, k]) for k in range(3)], 1)
    ru = np.interp(u, sl, rr)
    v = np.linspace(0, 2 * np.pi, nv, endpoint=False)
    nn = np.cos(v)[None, :, None] * e1[:, None, :] + flat * np.sin(v)[None, :, None] * e2[:, None, :]
    P = c[:, None, :] + ru[:, None, None] * nn
    Nn = np.cos(v)[None, :, None] * e1[:, None, :] * flat + np.sin(v)[None, :, None] * e2[:, None, :]
    Nn /= np.linalg.norm(Nn, axis=-1, keepdims=True)
    C = col(P, u[:, None] + 0 * v[None, :], v[None, :] + 0 * u[:, None]) if callable(col) else col
    emit(P, Nn, C, m)
    if caps:
        if callable(col): c0 = c1 = np.asarray(col(path[:1][None], np.zeros((1, 1)), np.zeros((1, 1)))).reshape(-1, 3)[0]
        else: c0 = c1 = col
        sphere(path[0], rr[0] * min(1, flat + 0.3), c0, m); sphere(path[-1], rr[-1] * min(1, flat + 0.3), c1, m)

def ring(c, axis, R, r, col, m, flat=1.0):
    axis = unit(axis); p = unit(np.cross(axis, [0.31, 0.2, 1])); q = np.cross(axis, p)
    f = np.linspace(0, 2 * np.pi, max(24, int(2 * np.pi * R * 5)))
    tube(np.asarray(c, float) + R * (np.cos(f)[:, None] * p + np.sin(f)[:, None] * q), r, col, m, caps=False, flat=flat, ref=axis)

def lathe(o, axis, prof, col, m, ref=(0, 0, 1)):
    """prof: (distance along the axis, radius) points, joined straight"""
    o = np.asarray(o, float); a = unit(axis); e1 = unit(np.cross(a, ref if abs(a @ unit(ref)) < 0.9 else (0, 1, 0))); e2 = np.cross(a, e1)
    prof = np.asarray(prof, float); sl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]
    rmax = prof[:, 1].max()
    def F(U, V_):
        hh = np.interp(U * sl[-1], sl, prof[:, 0]); rr = np.interp(U * sl[-1], sl, prof[:, 1]); f = V_ * 2 * np.pi
        return o + hh[..., None] * a + rr[..., None] * (np.cos(f)[..., None] * e1 + np.sin(f)[..., None] * e2)
    surf(F, sl[-1], 2 * np.pi * rmax, col, m)

def plate(poly, z0, z1, col, m, edge=None):
    """a flat plate standing in the picture's plane: poly in (x, Y) model coordinates, from z0 back to z1 forward"""
    poly = np.asarray(poly, float); x0, y0 = poly.min(0); x1, y1 = poly.max(0)
    nx, ny = max(2, int((x1 - x0) * DENS)), max(2, int((y1 - y0) * DENS))
    im = Image.new('L', (nx, ny), 0)
    ImageDraw.Draw(im).polygon([((p[0] - x0) / (x1 - x0) * nx, (p[1] - y0) / (y1 - y0) * ny) for p in poly], fill=255)
    mk = np.asarray(im) > 127; jj, ii = np.nonzero(mk)
    P = V3(x0 + (ii + 0.5) / nx * (x1 - x0), y0 + (jj + 0.5) / ny * (y1 - y0), z1)
    emit(P, np.broadcast_to([0, 0, 1.0], P.shape), col(P, None, None) if callable(col) else col, m)
    cl = np.vstack([poly, poly[:1]])
    for a, b in zip(cl[:-1], cl[1:]):
        if np.linalg.norm(b - a) < 1e-6: continue
        quad([a[0], a[1], z0], [b[0] - a[0], b[1] - a[1], 0], [0, 0, z1 - z0], edge if edge is not None else col, m)

def fbm(shape, sig, seed):
    r = np.random.default_rng(seed); out = np.zeros(shape, np.float32)
    for k, s in enumerate(sig):
        n = ndimage.gaussian_filter(r.random(shape).astype(np.float32), s * SS, mode='reflect'); n = (n - n.mean()) / (n.std() + 1e-9)
        out += n / (k + 1)
    return out / np.abs(out).max()

def hsh(a):                                 # a cheap fixed scatter in 0..1 for per-plank and per-part variation
    return np.modf(np.sin(np.asarray(a, float) * 127.1 + 311.7) * 43758.5453)[0] % 1.0

# ---------------------------------------------------------------- the hull's lines
def deck_gy(x):                             # js/earl_draw.js deckLine: where he walks, in the picture
    x = np.asarray(x, float); xa = np.maximum(-56, x)
    tt = (-72 + np.sqrt(5184 + 16 * (56 + xa))) / 8
    fwd = -16 + 11 * tt - 5.5 * tt * tt
    aft = -10.5 - np.minimum(26, x - 20) / 26
    return np.where(x >= 20, aft, fwd)
XS, XT = -58.2, 46.0                        # the stem head and the transom
def centre_gy(x):                           # her profile on the centre line, as the old picture had it: stem, forefoot, keel
    x = np.asarray(x, float); out = np.empty_like(x)
    a = x < -30
    # the stem: x(t) = -56 + 20 t + 6 t^2, y(t) = -16 + 38 t - 16 t^2 (the old quadratic), run on straight above the deck
    xa = np.clip(x[a], XS, -30); tq = (-20 + np.sqrt(np.maximum(0, 400 + 24 * (56 + xa)))) / 12
    tq = np.where(xa < -56, (xa + 56) / 20.0, tq)
    out[a] = np.where(xa < -56, -16 + 38 * tq, -16 + 38 * tq - 16 * tq * tq)
    xb = x[~a]; tb = (80 - np.sqrt(np.maximum(0, 6400 - 20 * (xb + 30)))) / 10   # the keel: x = -30 + 80 t - 5 t^2
    out[~a] = 6 + 5 * tb - 8 * tb * tb
    return out
def half_beam(x):
    x = np.asarray(x, float); s = np.clip((-4 - x) / (-4 - XS), 0, 1)
    b = B * (1 - s ** 2.15)
    b = b * (1 - 0.07 * np.clip((x - 24) / 22, 0, 1) ** 2) * np.sqrt(1 - np.clip((x - 40.6) / 5.9, 0, 1) ** 2.2)   # her stern is round in plan
    return np.maximum(b, 0.3)
def bulwark(x):                             # the bow's bulwark, rising from just forward of where he can walk
    s = np.clip((-46.8 - np.asarray(x, float)) / 5.5, 0, 1); return 4.3 * s * s * (3 - 2 * s)
def deck_Y(x): return -deck_gy(x) - K * (B - half_beam(x))
def keel_Y(x): return -centre_gy(x) - K * B
def hull_pt(x, t):
    """the near side of the shell: x along her, t from the keel (0) to the top of the plating (1)"""
    yk = keel_Y(x); yt = np.maximum(deck_Y(x) + bulwark(x), yk + 0.02)
    s = np.clip((-4 - x) / (-4 - XS), 0, 1)
    e = 0.27 + 0.6 * s ** 1.4 - 0.05 * np.clip((x - 20) / 26, 0, 1)
    return x, yk + (yt - yk) * t, half_beam(x) * np.power(np.clip(t, 1e-5, 1), e)
_tt = np.linspace(0.12, 1, 400)
def hull_at(x, gy):
    """the point of her near side shown at (x, gy) in the picture"""
    X, Y, Z = hull_pt(np.full_like(_tt, x), _tt); g = -(Y + K * (B - Z)); i = int(np.argmin(np.abs(g - gy)))
    return np.array([x, Y[i], Z[i]])
def Ys(gy, z): return -gy - K * (B - z)     # the model height that shows at gy for a thing z from the centre line

C_HULL = (0.15, 0.175, 0.215)
def stern_x(t): return XT - 3.4 * (1 - np.clip(t, 0, 1)) ** 1.7         # the stern rakes in under the counter (it was a ruled upright)
def hull_side(sg):
    def F(U, V_):
        t = V_ ** 1.6; x = XS + (stern_x(t) - XS) * U
        X, Y, Z = hull_pt(x, t); return V3(X, Y, sg * Z)
    surf(F, 112, 30, C_HULL, HULL)
hull_side(1); hull_side(-1)
# the stern's plate, seen only as the turn of her quarter
def transom(U, V_):
    t = V_ ** 1.6; X, Y, Z = hull_pt(stern_x(t), t); return V3(X, Y, Z * (2 * U - 1))
surf(transom, 28, 20, C_HULL, HULL)

# ---------------------------------------------------------------- the deck: laid planks, a margin plank round it
def deck_col(P, U, V_):
    x, z = P[..., 0], P[..., 2]
    row = np.floor(z / 1.05 + 0.5); f = np.abs(z / 1.05 + 0.5 - row - 0.5) * 2          # 0 mid-plank .. 1 at a seam
    shift = hsh(row) * 23.0; butt = np.abs(((x + shift) / 23.0) % 1.0 - 0.5) * 23.0    # the planks' butt joints, staggered
    tone = 0.84 + 0.3 * hsh(row * 3.1 + np.floor((x + shift) / 23.0) * 7.7)
    c = np.array([0.47, 0.44, 0.385])[None, None, :] * tone[..., None]
    seam = np.clip((f - 0.78) / 0.22, 0, 1) + (butt < 0.09)
    c = c * (1 - 0.62 * np.clip(seam, 0, 1))[..., None]
    edge = np.abs(z) > half_beam(x) - 1.25                                             # the margin plank, darker and oiled
    return np.where(edge[..., None], np.array([0.30, 0.265, 0.22]) * (0.85 + 0.3 * hsh(np.floor(x / 9.0)))[..., None], c)
def deck(U, V_):
    x = -57.0 + (XT - 0.1 + 57.0) * U; w = 2 * V_ - 1; b = half_beam(x) - 0.12
    return V3(x, deck_Y(x) + 0.32 * (1 - w * w) - 0.02, w * b)
surf(deck, 104, 29, deck_col, DECK)
def deck_top(x, z): return deck_Y(x) + 0.32 * (1 - (z / max(0.5, half_beam(x))) ** 2)

# a timber rubbing strake under the deck's edge on her near side, and the capping on the bow's bulwark
C_TIM = (0.33, 0.27, 0.215); C_TIMD = (0.235, 0.20, 0.17)
xs = np.linspace(-55.5, XT, 260)
tube(V3(xs, deck_Y(xs) - 0.62 + 0.0 * xs, half_beam(xs) + 0.12), 0.42, C_TIMD, TIMBER, flat=0.6, caps=False)
for sg in (1, -1):
    xb = np.linspace(XS + 0.2, -46.9, 70)
    tube(V3(xb, deck_Y(xb) + bulwark(xb) + 0.02, sg * half_beam(xb)), 0.3, C_TIM, TIMBER, flat=0.65, caps=False)

# ---------------------------------------------------------------- the far rail: pipe stanchions, a timber cap, a wire
C_GALV = (0.50, 0.50, 0.475)
rail_x = [-45.5, -38.2, -31.4, -23.6, -16.1, -8.9, 23.8, 30.6, 37.9, 44.6]
for x in rail_x:
    z = -(half_beam(x) - 0.55); y0 = deck_top(x, z)
    tube(V3([x, x + 0.05], [y0, y0 + 6.3], [z, z]), 0.2, C_GALV, GALV)
xr = np.linspace(-46.2, 45.2, 200); zr = -(half_beam(xr) - 0.55)
tube(V3(xr, deck_Y(xr) + 6.45 + 0.1 * np.sin(xr * 0.21), zr), 0.34, C_TIM, TIMBER, flat=0.6, ref=(0, 1, 0))
tube(V3(xr, deck_Y(xr) + 3.3 + 0.06 * np.sin(xr * 0.9 + 1), zr), 0.075, (0.2, 0.2, 0.2), WIRE, caps=False)

# ---------------------------------------------------------------- the wheelhouse
WX0, WX1, WZ = -8.6, 22.0, 8.6
W_TOP = Ys(-30.5, WZ)
C_WALL = (0.66, 0.635, 0.56)
def wall_near(U, V_):
    x = WX0 + (WX1 - WX0) * U; yb = deck_Y(x) + 0.15; y = yb + (W_TOP - yb) * V_
    x = x + np.where(U < 0.2, (1 - U / 0.2) * (-0.9 * V_ + 0.5), 0)                    # the front leans forward a little, as she did
    return V3(x, y, WZ)
surf(wall_near, 31, 19, C_WALL, WALL)
quad([WX0, deck_Y(0.0), -WZ], [WX1 - WX0, 0, 0], [0, W_TOP - deck_Y(0.0), 0], C_WALL, WALL)   # the far wall (hidden, but it casts)
quad([WX0, deck_Y(0.0), -WZ], [0, 0, 2 * WZ], [0, W_TOP - deck_Y(0.0), 0], C_WALL, WALL)
quad([WX1, deck_Y(0.0), -WZ], [0, 0, 2 * WZ], [0, W_TOP - deck_Y(0.0), 0], C_WALL, WALL)
# a timber sill along the foot of the wall and a belt under the windows
tube(V3(np.linspace(WX0 - 0.1, WX1 + 0.1, 40), deck_Y(np.linspace(WX0, WX1, 40)) + 0.45, WZ + 0.15), 0.42, C_TIMD, TIMBER, flat=0.6)
# the roof: a cambered lid that overhangs all round, a thick timber edge, tarred canvas on top
RX0, RX1, RZ = -11.4, 24.0, 10.2
R_BOT = W_TOP - 0.05
C_ROOF = (0.40, 0.40, 0.375)
def roof_col(P, U, V_):
    x, z = P[..., 0], P[..., 2]
    lap = np.abs(((x + 3.0) / 7.3) % 1.0 - 0.5) < 0.012                                # the canvas laid in widths, lapped and tacked
    return np.array(C_ROOF)[None, None, :] * (1 - 0.25 * lap)[..., None] * (0.9 + 0.2 * hsh(np.floor((x + 3.0) / 7.3)))[..., None]
def roof_top(U, V_):
    x = RX0 + (RX1 - RX0) * U; w = 2 * V_ - 1
    return V3(x, R_BOT + 0.95 + 1.25 * (1 - w * w) + 0.25 * np.sin(U * np.pi), w * RZ)
surf(roof_top, 36, 25, roof_col, ROOF)
def roof_edge(U, V_):
    x = RX0 + (RX1 - RX0) * U
    return V3(x, R_BOT + (0.95 + 0.25 * np.sin(U * np.pi)) * V_, RZ + 0.0 * x)
surf(roof_edge, 36, 1.2, C_TIMD, TRIM)
quad([RX0, R_BOT, -RZ], [RX1 - RX0, 0, 0], [0, 0, 2 * RZ], C_TIMD, TRIM)               # its underside (it casts the eave's shadow)
def roof_Y(x, z): return R_BOT + 0.95 + 1.25 * (1 - (z / RZ) ** 2) + 0.25 * np.sin((x - RX0) / (RX1 - RX0) * np.pi)
# a grab rail along the roof's near and far edges, on short stanchions
for zr_ in (RZ - 1.3, -(RZ - 1.3)):
    xg = np.linspace(RX0 + 2.5, RX1 - 9.5, 60)
    tube(V3(xg, roof_Y(xg, zr_) + 1.75 + 0.06 * np.sin(xg * 0.8), zr_), 0.17, C_GALV, GALV)
    for x in (RX0 + 2.6, -3.1, 3.7, 9.4, RX1 - 9.6):
        tube(V3([x, x], [roof_Y(x, zr_), roof_Y(x, zr_) + 1.75], [zr_, zr_]), 0.14, C_GALV, GALV, caps=False)
# the searchlight on the roof's front: a drum on a yoke, its glass forward
sl_c = np.array([-7.6, roof_Y(-7.6, 2.0) + 2.3, 2.0])
tube(V3([-7.6, -7.6], [roof_Y(-7.6, 2.0), sl_c[1] - 0.9], [2.0, 2.0]), 0.22, C_GALV, GALV)
lathe(sl_c + np.array([1.1, 0, 0]), [-1, 0.12, 0], [(0, 0.0), (0, 1.0), (0.3, 1.25), (1.9, 1.25), (2.2, 1.05), (2.2, 0.0)], (0.2, 0.21, 0.215), STEEL)
ring(sl_c + np.array([-1.05, 0.13, 0]), [-1, 0.12, 0], 1.12, 0.16, C_GALV, GALV)
# a boat hook lying along the roof inside its rail
tube(V3([-6.5, 15.5], [roof_Y(-6.5, RZ - 2.6) + 0.22, roof_Y(15.5, RZ - 2.3) + 0.22], [RZ - 2.6, RZ - 2.3]), 0.17, (0.41, 0.34, 0.25), TIMBER)
bk = np.array([-11.6, deck_top(-11.6, 6.6), 6.6])
lathe(bk, [0, 1, 0], [(0, 0.0), (0, 0.8), (1.9, 1.05), (1.95, 1.12), (1.9, 0.98), (0.2, 0.75)], C_GALV, GALV)
tube(smooth(V3([bk[0] - 1.05, bk[0] - 0.9, bk[0] + 0.3, bk[0] + 1.05], [bk[1] + 1.9, bk[1] + 2.5, bk[1] + 2.75, bk[1] + 1.9], [bk[2]] * 4), 20), 0.07, (0.25, 0.25, 0.25), WIRE, caps=False)
# the lifebuoy on the wall: old cork in painted canvas, a grab line round it in four bights
LB = np.array([-4.5, Ys(-15.4, WZ + 0.6), WZ + 0.6])
def buoy_col(P, U, V_):
    a = np.arctan2(P[..., 1] - LB[1], P[..., 0] - LB[0]); band = np.abs(((a + 0.4) / (np.pi / 2)) % 1.0 - 0.5) < 0.11
    return np.where(band[..., None], np.array([0.30, 0.185, 0.15]), np.array([0.68, 0.655, 0.575]))
ring(LB, [0, 0, 1], 1.85, 0.62, buoy_col, CANVAS)
for k in range(4):
    f = np.linspace(k * np.pi / 2 + 0.4 + 0.12, (k + 1) * np.pi / 2 + 0.4 - 0.12, 14); sag = 0.35 * np.sin(np.linspace(0, np.pi, 14))
    tube(V3(LB[0] + (2.5 + sag) * np.cos(f), LB[1] + (2.5 + sag) * np.sin(f), LB[2] + 0.35), 0.09, (0.5, 0.45, 0.36), ROPE, caps=False)
# the navigation lamp at the wall's forward top corner, in its screen board
box([WX0 - 0.1, W_TOP - 1.9, WZ + 0.45], (1.1, 0.75, 0.45), (0.12, 0.13, 0.14), DARK)

# ---------------------------------------------------------------- the stack: a tapered funnel raked aft, banded, sooted
ST = np.array([13.2, roof_Y(13.2, -1.5) - 0.2, -1.5]); ST_AX = unit([0.13, 1, 0]); ST_H = 10.6
def stack_col(P, U, V_):
    h = (P[..., 1] - ST[1]) / ST_H; n = 0.012 * np.sin(P[..., 0] * 2.3 + P[..., 2] * 1.7)
    c = np.full(P.shape, 1.0) * np.array([0.25, 0.255, 0.26])
    c = np.where(((h + n > 0.62) & (h + n < 0.78))[..., None], np.array([0.60, 0.575, 0.50]), c)      # a faded bone band
    return c * (1 - 0.75 * np.clip((h - 0.84) / 0.12, 0, 1))[..., None]                                 # soot at the lip
lathe(ST, ST_AX, [(0, 2.45), (0.5, 2.4), (0.55, 2.05), (ST_H * 0.9, 1.6), (ST_H * 0.92, 1.78), (ST_H, 1.75), (ST_H, 1.45), (ST_H - 1.5, 1.4)], stack_col, STEEL)
STACK_TOP = ST + ST_AX * ST_H
# a small pipe beside it (the galley's flue), with its cowl
fl = np.array([17.6, roof_Y(17.6, 3.0), 3.0])
tube(V3([fl[0], fl[0], fl[0] + 0.2], [fl[1] - 0.2, fl[1] + 3.4, fl[1] + 4.1], [fl[2]] * 3), 0.33, (0.24, 0.24, 0.24), STEEL)
lathe(fl + np.array([0.2, 4.0, 0]), [0, 1, 0], [(0, 0.34), (0.1, 0.8), (0.75, 0.05)], (0.22, 0.2, 0.19), STEEL)

# ---------------------------------------------------------------- the mast: yard, whips, the scanner's seat, stays
MX = 4.0; M_BASE = roof_Y(MX, 0.0); M_TOP = Ys(-55.2, 0.0)
C_MAST = (0.56, 0.54, 0.485)
ym = np.linspace(M_BASE - 0.2, M_TOP, 30)
tube(V3(MX + 0.0 * ym, ym, 0.0 * ym), np.linspace(0.56, 0.3, 30), C_MAST, TIMBER)
lathe([MX, M_BASE - 0.1, 0], [0, 1, 0], [(0, 1.3), (0.35, 1.25), (0.5, 0.75), (1.4, 0.62)], C_GALV, GALV)        # its boot on the roof
tube(V3(np.linspace(-1.2, 9.2, 20), Ys(-46.0, 0.0) + 0.05 * np.sin(np.linspace(0, 3, 20)), 0.0), np.r_[np.linspace(0.16, 0.26, 10), np.linspace(0.26, 0.16, 10)], C_MAST, TIMBER)   # the yard
tube(V3([9.0, 9.3, 10.0], [Ys(-46.0, 0), Ys(-51.5, 0), Ys(-57.5, 0)], [0, 0, 0]), [0.11, 0.08, 0.05], (0.16, 0.16, 0.16), WIRE)   # whips
tube(V3([-1.0, -1.2, -1.6], [Ys(-46.0, 0), Ys(-50.0, 0), Ys(-53.6, 0)], [0, 0, 0]), [0.11, 0.08, 0.05], (0.16, 0.16, 0.16), WIRE)
# the radar's seat: a bracket and the scanner's gearbox (the bar that turns on it is the game's, live)
box([MX, Ys(-47.75, 0.9), 0.9], (1.55, 0.75, 0.9), (0.60, 0.585, 0.53), CANVAS)
beam([MX - 0.2, Ys(-45.6, 0.2), 0.2], [MX + 1.2, Ys(-47.0, 0.9), 0.9], 0.3, 0.3, C_GALV, GALV)
lathe([MX, Ys(-48.5, 0.9), 0.9], [0, 1, 0], [(0, 0.42), (0.45, 0.36)], (0.3, 0.3, 0.3), STEEL)
# the masthead lantern
lathe([MX, M_TOP, 0], [0, 1, 0], [(0, 0.34), (0.15, 0.5), (0.9, 0.5), (1.05, 0.2), (1.3, 0.1)], (0.62, 0.6, 0.52), GLASS)
# stays: one to the stem head, one each to the roof's fore and after ends; thin, and never black
for a, b_, rr_ in (([MX, Ys(-53.0, 0), 0], [XS + 0.6, deck_Y(XS + 0.6) + 4.3, 0.0], 0.055), ([MX, Ys(-51.0, 0), 0], [RX0 + 1.0, roof_Y(RX0 + 1.0, 0.0), 0.0], 0.05),
                   ([MX, Ys(-51.0, 0), 0], [RX1 - 1.2, roof_Y(RX1 - 1.2, 0.0), 0.0], 0.05)):
    a, b_ = np.array(a, float), np.array(b_, float); q = np.linspace(0, 1, 30)[:, None]; sag = np.sin(q * np.pi) * np.linalg.norm(b_ - a) * 0.012
    tube(a + (b_ - a) * q - np.array([0, 1.0, 0]) * sag, rr_, (0.26, 0.265, 0.27), WIRE, caps=False)

# ---------------------------------------------------------------- the stern A-frame, its rams, the block, the winch
C_FRAME = (0.39, 0.39, 0.38)
HX, HG = 56.0, -40.5                                                     # the frame's head, as the old picture had it
HEAD = np.array([HX, Ys(HG, 0.0), 0.0])
for sg in (1, -1):
    foot = np.array([37.6, deck_top(37.6, sg * 9.4), sg * 9.4]); top = HEAD + np.array([0, 0, sg * 3.3])
    lathe(foot + [0, -0.05, 0], [0, 1, 0], [(0, 1.7), (0.25, 1.7), (0.3, 1.2), (0.9, 1.0)], C_FRAME, STEEL)       # the foot's pad and boss
    beam(foot + [0, 0.6, 0], top, 1.75, 1.3, C_FRAME, STEEL, up=(0, 0, 1))
    # the ram: its barrel from the deck by the transom, its rod to a lug half way up the leg
    r0 = np.array([43.3, deck_top(43.3, sg * 8.6) + 0.3, sg * 8.6]); r1 = foot + (top - foot) * 0.5 + np.array([0.5, -0.4, sg * 0.2]); rm = r0 + (r1 - r0) * 0.58
    tube(np.stack([r0, rm]), 0.62, (0.27, 0.275, 0.28), STEEL); tube(np.stack([rm, r1]), 0.3, (0.62, 0.62, 0.6), GALV)
    lathe(r0 + [0, -0.3, 0], [0, 1, 0], [(0, 1.1), (0.3, 1.0), (0.35, 0.6)], C_FRAME, STEEL)
tube(V3([HX, HX], [HEAD[1], HEAD[1]], [-4.0, 4.0]), 0.95, C_FRAME, STEEL)                                         # the head's cross tube
for q in (0.3, 0.62):                                                    # two cross braces between the legs
    y_ = deck_top(37.6, 0) + 0.6 + (HEAD[1] - deck_top(37.6, 0) - 0.6) * q; x_ = 37.6 + (HX - 37.6) * q; zz = 9.4 + (3.3 - 9.4) * q
    tube(V3([x_, x_], [y_, y_], [-zz, zz]), 0.42, C_FRAME, STEEL, caps=False)
# the block: hung by a shackle under the head, pear-shaped cheeks, the sheave between them
SHX, SHG, SHR = 56.9, -36.1, 1.45
shc = np.array([SHX, Ys(SHG, 0.0), 0.0])
ring([HX + 0.5, HEAD[1] - 1.45, 0], [1, 0, 0.0], 0.62, 0.17, (0.2, 0.2, 0.2), STEEL)
ck = smooth([(SHX - 0.3, shc[1] + 2.7), (SHX + 0.6, shc[1] + 2.45), (SHX + 1.2, shc[1] + 0.9), (SHX + 0.95, shc[1] - 0.75), (SHX + 0.1, shc[1] - 1.25), (SHX - 0.9, shc[1] - 0.8), (SHX - 1.25, shc[1] + 0.8), (SHX - 0.85, shc[1] + 2.35)], 60, closed=True)
C_BLOCK = (0.5, 0.49, 0.455)
plate(ck, 0.5, 0.74, C_BLOCK, STEEL); plate(ck, -0.74, -0.5, C_BLOCK, STEEL)
def sheave_col(P, U, V_):
    r = np.hypot(P[..., 0] - shc[0], P[..., 1] - shc[1]); return np.where((r < SHR * 0.62)[..., None], np.array([0.3, 0.3, 0.3]), np.array([0.15, 0.15, 0.155]))
lathe(shc + [0, 0, -0.46], [0, 0, 1], [(0, 0), (0, SHR), (0.3, SHR), (0.36, SHR * 0.84), (0.56, SHR * 0.84), (0.62, SHR), (0.92, SHR), (0.92, 0)], sheave_col, STEEL, ref=(0, 1, 0))
lathe(shc + [0, 0, 0.72], [0, 0, 1], [(0, 0.5), (0.2, 0.45), (0.28, 0.25)], (0.22, 0.22, 0.22), STEEL, ref=(0, 1, 0))
lathe(np.array([SHX + 0.1, shc[1] + 1.95, 0.72]), [0, 0, 1], [(0, 0.26), (0.14, 0.22)], (0.22, 0.22, 0.22), STEEL, ref=(0, 1, 0))
# the winch: a bedplate bolted to the deck, the drum between its flanges, bearing pedestals, a gear case and motor aft
WXC = 28.4; wy = deck_top(WXC, 0.0); wc = np.array([WXC, wy + 2.75, 0.0])
box([WXC + 0.4, wy + 0.22, 0], (3.6, 0.22, 3.6), (0.25, 0.25, 0.25), STEEL)
def wire_col(P, U, V_): return np.array([0.20, 0.20, 0.205])[None, None, :] * (0.75 + 0.35 * (np.sin(P[..., 2] * 16.0) > 0.2))[..., None]
lathe(wc + [0, 0, -2.5], [0, 0, 1], [(0, 0.0), (0, 2.25), (0.3, 2.25), (0.34, 1.62), (4.66, 1.62), (4.7, 2.25), (5.0, 2.25), (5.0, 0.0)], wire_col, STEEL, ref=(0, 1, 0))
lathe(wc + [0, 0, 2.5], [0, 0, 1], [(0, 0.8), (0.5, 0.7), (0.62, 0.3)], (0.36, 0.36, 0.35), STEEL, ref=(0, 1, 0))
ped = [(WXC - 1.5, wy + 0.4), (WXC - 0.55, wy + 2.9), (WXC, wy + 3.35), (WXC + 0.55, wy + 2.9), (WXC + 1.5, wy + 0.4)]
plate(ped, 2.75, 3.1, (0.3, 0.3, 0.3), STEEL); plate(ped, -3.1, -2.75, (0.3, 0.3, 0.3), STEEL)
box([WXC + 2.6, wy + 1.5, -1.4], (1.1, 1.1, 1.5), (0.285, 0.29, 0.30), STEEL)
lathe([WXC + 2.6, wy + 1.5, 0.1], [0, 0, 1], [(0, 0.9), (2.2, 0.9), (2.4, 0.6), (2.4, 0.0)], (0.24, 0.245, 0.25), STEEL, ref=(0, 1, 0))
# the hoist wire: off the top of the drum, over the sheave
w0 = wc + np.array([-0.3, 1.66, 0.3]); w1 = shc + np.array([-SHR * 0.72, SHR * 0.66, 0]); q = np.linspace(0, 1, 40)[:, None]
tube(w0 + (w1 - w0) * q - np.array([0, 1.0, 0]) * np.sin(q * np.pi) * 0.22, 0.11, (0.13, 0.13, 0.135), WIRE, caps=False)
# a pair of bitts on the quarter
for dx in (0, 1.9):
    lathe([41.4 + dx, deck_top(41.4, -6.5), -6.5], [0, 1, 0], [(0, 0.75), (0.2, 0.7), (0.25, 0.46), (1.7, 0.46), (1.8, 0.66), (2.05, 0.6), (2.1, 0.0)], (0.25, 0.25, 0.255), STEEL)

# ---------------------------------------------------------------- the fore deck
# the hold's hatch: a timber coaming, a tarpaulin over the boards battened down, its bights of lashing
hx0, hx1, hz = -20.5, -11.4, 5.4; hy = deck_top(-16, 0)
box([(hx0 + hx1) / 2, hy + 0.75, 0], ((hx1 - hx0) / 2, 0.75, hz), C_TIMD, TIMBER)
def tarp(U, V_):
    x = hx0 - 0.25 + (hx1 - hx0 + 0.5) * U; z = (2 * V_ - 1) * (hz + 0.25)
    sagg = 0.42 * np.sin(U * np.pi) ** 0.6 * np.sin(V_ * np.pi) ** 0.6
    return V3(x, hy + 1.5 + sagg + 0.07 * np.sin(x * 2.3 + z * 1.1) + 0.05 * np.sin(z * 2.9 - x), z)
surf(tarp, 10, 12, lambda P, U, V_: np.array([0.235, 0.26, 0.265])[None, None, :] * (0.85 + 0.25 * np.sin(P[..., 0] * 1.7 + np.sin(P[..., 2] * 0.9) * 2) ** 2)[..., None], CANVAS)
for x in (hx0 + 1.6, hx1 - 1.7):
    tube(V3([x, x + 0.1], [hy + 1.72, hy + 1.78], [-hz - 0.3, hz + 0.3]), 0.2, C_TIM, TIMBER, flat=0.6)
# two fish boxes, one on the other's corner, slatted
def slat_col(base):
    def f(P, U, V_):
        y = P[..., 1]; g = np.abs((y * 1.15) % 1.0 - 0.5) > 0.42
        return np.array(base)[None, None, :] * (0.88 + 0.24 * hsh(np.floor(y * 1.15) + np.floor(P[..., 0] * 0.4)))[..., None] * (1 - 0.6 * g)[..., None]
    return f
by = deck_top(-39, -3.0)
box([-39.6, by + 1.75, -3.2], (2.9, 1.75, 2.3), slat_col((0.43, 0.385, 0.31)), TIMBER)
box([-34.1, by + 1.25, -2.4], (1.95, 1.25, 1.9), slat_col((0.37, 0.335, 0.275)), TIMBER)
box([-39.6, by + 3.55, -3.2], (2.95, 0.07, 2.35), (0.36, 0.32, 0.26), TIMBER)
# a coil of warp flaked down on the deck by the boxes, its end led away
def rope_col(P, U, V_): return np.array([0.56, 0.50, 0.385])[None, None, :] * (0.7 + 0.45 * (np.sin(U * 26.0 + V_ * 1.0) > 0))[..., None]
f = np.linspace(0, 2 * np.pi * 4.6, 260); rr_ = 0.75 + 0.36 * f / (2 * np.pi)
cx_, cz_ = -29.2, 3.6
tube(V3(cx_ + rr_ * np.cos(f), deck_top(cx_, cz_) + 0.27 + 0.12 * (f / (2 * np.pi) % 2 > 1) + 0.03 * np.sin(f * 3), cz_ + rr_ * np.sin(f)), 0.27, rope_col, ROPE)
f = np.linspace(0, 2 * np.pi * 2.4, 140); rr_ = 0.95 + 0.4 * f / (2 * np.pi)
tube(V3(cx_ + 0.2 + rr_ * np.cos(f + 1), deck_top(cx_, cz_) + 0.8 + 0.03 * np.sin(f * 2), cz_ + rr_ * np.sin(f + 1)), 0.27, rope_col, ROPE)
# the davit: a pipe bent over in a swan neck on the far side, a wooden block and its fall made up on a cleat
DV = np.array([-23.5, deck_top(-23.5, -9.6), -9.6])
dpath = smooth([DV + [0, -0.1, 0], DV + [0, 5, 0], DV + [-0.1, 9.6, 0.3], DV + [-1.1, 12.6, 1.2], DV + [-3.3, 14.3, 2.6], DV + [-5.9, 14.3, 4.2], DV + [-7.3, 13.7, 5.0]], 60)
tube(dpath, np.linspace(0.62, 0.46, 60), C_GALV, GALV)
lathe(DV, [0, 1, 0], [(0, 1.25), (0.3, 1.2), (0.4, 0.85), (1.6, 0.78)], C_FRAME, STEEL)
tip = dpath[-1]
tube(V3([tip[0], tip[0] + 0.05], [tip[1] - 0.2, tip[1] - 2.4], [tip[2], tip[2]]), 0.1, (0.5, 0.45, 0.36), ROPE, caps=False)
bl = smooth([(tip[0] - 0.1, tip[1] - 2.3), (tip[0] + 0.62, tip[1] - 2.9), (tip[0] + 0.7, tip[1] - 4.0), (tip[0] + 0.05, tip[1] - 4.75), (tip[0] - 0.65, tip[1] - 4.0), (tip[0] - 0.6, tip[1] - 2.9)], 40, closed=True)
plate(bl, tip[2] - 0.35, tip[2] + 0.35, (0.36, 0.29, 0.22), TIMBER)
hk = smooth([[tip[0], tip[1] - 4.7, tip[2]], [tip[0], tip[1] - 5.5, tip[2]], [tip[0] + 0.5, tip[1] - 6.3, tip[2]], [tip[0], tip[1] - 6.8, tip[2]], [tip[0] - 0.55, tip[1] - 6.3, tip[2]]], 30)
tube(hk, np.linspace(0.17, 0.1, 30), (0.2, 0.2, 0.2), STEEL)
fall = smooth([[tip[0] + 0.3, tip[1] - 2.6, tip[2]], [tip[0] + 2.2, tip[1] - 6.5, tip[2] - 2.5], [DV[0] + 0.6, DV[1] + 4.0, DV[2] + 0.5], [DV[0] + 0.5, DV[1] + 3.0, DV[2] + 0.55]], 50)
tube(fall, 0.1, (0.5, 0.45, 0.36), ROPE, caps=False)
tube(V3([DV[0] + 0.55, DV[0] + 0.55], [DV[1] + 2.3, DV[1] + 3.7], [DV[2] + 0.75, DV[2] + 0.75]), 0.16, (0.2, 0.2, 0.2), STEEL)
# the windlass in the bows: a warping drum and a gypsy on one shaft between two cheeks, the chain led to the hawse
wl = np.array([-48.6, deck_top(-48.6, 0) + 1.45, 0.0])
lathe(wl + [0, 0, -2.6], [0, 0, 1], [(0, 0.0), (0, 1.0), (0.5, 0.72), (1.2, 0.72), (1.7, 1.0), (1.75, 0.5), (2.6, 0.5), (2.65, 1.15), (3.1, 0.8), (3.5, 0.8), (3.95, 1.15), (4.0, 0.5), (5.2, 0.5), (5.2, 0)], (0.255, 0.255, 0.26), STEEL, ref=(0, 1, 0))
for z in (-0.85, 1.6):
    plate([(wl[0] - 1.1, wl[1] - 1.45), (wl[0] - 0.5, wl[1] + 0.5), (wl[0] + 0.5, wl[1] + 0.5), (wl[0] + 1.1, wl[1] - 1.45)], z - 0.14, z + 0.14, (0.3, 0.3, 0.3), STEEL)
# a samson post at the stem head
tube(V3([-53.6, -53.7], [deck_Y(-53.6) + 0.2, deck_Y(-53.6) + 6.4], [0, 0]), 0.5, C_TIMD, TIMBER)
tube(V3([-53.65, -53.65], [deck_Y(-53.6) + 5.0, deck_Y(-53.6) + 5.0], [-1.2, 1.2]), 0.22, (0.2, 0.2, 0.2), STEEL)

# ---------------------------------------------------------------- things on her near side
# the hawse pipe's bolster on the bow (her anchor is down: the game hangs the chain from here)
ha = hull_at(-50.0, -11.3)
ring(ha + [0, 0, 0.42], [0.05, 0.2, 1], 0.9, 0.34, (0.31, 0.31, 0.31), STEEL)
lathe(ha + [0, 0, 0.1], [0.05, 0.2, 1], [(0, 0.0), (0.2, 0.85)], (0.03, 0.03, 0.035), DARK, ref=(0, 1, 0))
# tyre fenders on their lanyards
def tyre_col(P, U, V_): return np.array([0.075, 0.075, 0.08])[None, None, :] * (0.8 + 0.5 * (np.sin(U * 9.0) > 0.55))[..., None]
for x, gyc in ((-20.0, -5.6), (2.0, -5.2), (22.0, -5.5)):
    hp = hull_at(x, gyc); c = hp + [0, 0, 0.75]
    ring(c, [0.0, 0.12, 1], 1.55, 0.72, tyre_col, RUBBER)
    top = np.array([x + 0.1, deck_Y(x) - 0.2, half_beam(x) + 0.5])
    tube(smooth([c + [0.2, 1.5, 0.5], c + [0.25, 2.6, 0.45], top + [0, 0.1, 0.05], top + [0, 0.7, -0.6]], 24), 0.12, (0.42, 0.38, 0.3), ROPE, caps=False)
    tube(smooth([c + [-0.25, 1.5, 0.5], c + [-0.1, 2.5, 0.45], top + [-0.1, 0.1, 0.05]], 16), 0.12, (0.42, 0.38, 0.3), ROPE, caps=False)
# the boarding ladder: galvanised pipe hooked over the deck's edge, timber treads, its feet in the water
LX = 9.0
for sg in (-1, 1):
    pts = []
    for gy in (2.6, 0.5, -2.5, -5.5, -8.5, -10.6): pts.append(hull_at(LX + sg * 1.3, gy) + [0, 0, 0.75])
    xk = LX + sg * 1.3; yd = deck_Y(xk); zb = half_beam(xk)
    pts += [[xk, yd + 0.9, zb + 0.5], [xk, yd + 1.55, zb - 0.4], [xk, yd + 1.3, zb - 1.5], [xk, yd + 0.25, zb - 1.9]]
    tube(smooth(np.array(pts, float), 80), 0.25, C_GALV, GALV)
for gy in np.arange(-10.2, 2.4, 1.72):
    a = hull_at(LX - 1.3, gy) + [0, 0, 0.75]; b_ = hull_at(LX + 1.3, gy) + [0, 0, 0.75]
    tube(np.stack([a, b_]), 0.24, (0.40, 0.345, 0.27), TIMBER, caps=False, flat=0.6)
# the Sell port's fittings (the door and its frame are cut and painted further down): hinges forward, dogs aft, a sill
SX0, SX1, SG0, SG1 = 28.6, 35.4, -9.9, -2.6
for gy in (SG0 + 1.3, SG1 - 1.3):
    p = hull_at(SX0 - 0.3, gy) + [0, 0, 0.42]
    tube(np.stack([p + [0, -0.6, 0], p + [0, 0.6, 0]]), 0.3, (0.26, 0.26, 0.26), STEEL)
    tube(np.stack([p + [0.1, 0, -0.05], p + [0.75, 0, -0.1]]), 0.2, (0.26, 0.26, 0.26), STEEL, flat=0.5)
for gy in (SG0 + 1.1, SG1 - 1.1):
    p = hull_at(SX1 + 0.3, gy) + [0, 0, 0.45]
    tube(np.stack([p + [-0.5, 0.08, 0], p + [0.4, -0.1, 0]]), 0.19, (0.3, 0.3, 0.3), STEEL)
    sphere(p + [0.4, -0.1, 0.05], 0.27, (0.3, 0.3, 0.3), STEEL)
xs_ = np.linspace(SX0 - 0.7, SX1 + 0.7, 20)
tube(np.stack([hull_at(x, SG1 + 0.8) + [0, 0, 0.35] for x in xs_]), 0.5, (0.27, 0.27, 0.275), STEEL, flat=0.4, caps=False, ref=(0, 1, 0))
hp = hull_at(SX1 - 1.25, SG1 - 2.2) + [0, 0, 0.3]
tube(smooth([hp + [0, 0.8, 0], hp + [0.1, 0.75, 0.55], hp + [0.1, -0.75, 0.55], hp + [0, -0.8, 0]], 24), 0.17, (0.2, 0.2, 0.21), STEEL)
# the cabin door's handle and hinges
for gy in (-22.9, -13.3):
    tube(V3([17.0, 18.3], [Ys(gy, WZ + 0.3)] * 2, [WZ + 0.3] * 2), 0.2, (0.2, 0.2, 0.205), STEEL, flat=0.5)
tube(smooth(V3([20.5, 20.55, 20.55, 20.5], [Ys(-18.4, WZ), Ys(-18.2, WZ), Ys(-16.2, WZ), Ys(-16.0, WZ)], [WZ + 0.2, WZ + 0.7, WZ + 0.7, WZ + 0.2]), 20), 0.15, (0.42, 0.42, 0.41), GALV)
ring([19.0, Ys(-20.5, WZ + 0.25), WZ + 0.25], [0, 0, 1], 1.32, 0.26, (0.36, 0.36, 0.35), STEEL)

# ================================================================ paint and wear, laid in the picture's plane
depth = depth.reshape(H, W); nrm = nrm.reshape(H, W, 3); alb = alb.reshape(H, W, 3); mat = mat.reshape(H, W); posy = posy.reshape(H, W)
hit = mat >= 0
# pinholes between samples are closed from their neighbours
for _ in range(2):
    hole = ~hit & (ndimage.uniform_filter(hit.astype(np.float32), 3) > 0.6)
    if not hole.any(): break
    ii = ndimage.distance_transform_edt(~hit, return_distances=False, return_indices=True)
    for a in (depth, nrm, alb, mat, posy): a[hole] = a[ii[0][hole], ii[1][hole]]
    hit = mat >= 0
GX = X0 + (np.arange(W) + 0.5) / S; GY = G0 + (np.arange(H) + 0.5) / S
PXg, PYg = np.meshgrid(GX, GY)

def px(x, gy): return ((x - X0) * S, (gy - G0) * S)
def canvas(): im = Image.new('L', (W, H), 0); return im, ImageDraw.Draw(im)
def arr(im, blur=0):
    a = np.asarray(im, np.float32) / 255
    return ndimage.gaussian_filter(a, blur * SS) if blur else a
def rrect(d, x0, g0, x1, g1, r, fill=255, wob_=0.0, seed=0):
    """a rounded rectangle whose sides wander a little (nothing ruled)"""
    r_ = np.random.default_rng(seed); pts = []
    for (cx, cy, a0) in ((x1 - r, g0 + r, -90), (x1 - r, g1 - r, 0), (x0 + r, g1 - r, 90), (x0 + r, g0 + r, 180)):
        for a in np.linspace(a0, a0 + 90, 7):
            pts.append((cx + r * np.cos(np.radians(a)) + r_.normal(0, wob_), cy + r * np.sin(np.radians(a)) + r_.normal(0, wob_)))
    d.polygon([px(*p) for p in pts], fill=fill)

n_big = fbm((H, W), (14, 5), 1); n_mid = fbm((H, W), (3.2, 1.3), 2); n_fine = fbm((H, W), (0.6, 0.25), 3); n_str = ndimage.gaussian_filter(rng.random((H, W)).astype(np.float32), (9 * SS, 0.5 * SS)); n_str = (n_str - n_str.mean()) / n_str.std()
bump = np.zeros((H, W), np.float32)
isH, isW = mat == HULL, mat == WALL
dgy = PYg - deck_gy(PXg)                                                  # how far below the deck's edge a hull pixel is

# ---- the hull's plating: strakes lapped along her, butts staggered, the plates dished between the frames
st1 = 5.2 + 0.25 * np.sin(PXg * 0.11); st2 = 11.4 + 0.3 * np.sin(PXg * 0.07 + 1)
strake = (dgy > st1).astype(np.float32) + (dgy > st2)
bump += isH * (0.055 * ndimage.gaussian_filter((strake % 2).astype(np.float32), 0.5 * S / 10))
butt_x = PXg + strake * 4.7 + 1.3; butts = np.abs((butt_x / 10.4) % 1.0 - 0.5) * 10.4
bump -= isH * 0.07 * np.exp(-(butts / 0.14) ** 2)
bump += isH * 0.055 * np.cos(PXg * 2 * np.pi / 3.45 + 0.6) * np.clip(1 - np.abs(dgy - 6) / 16, 0.4, 1)     # dished between frames
bump += isH * 0.05 * n_big
# ---- a doubler welded over a thin place, and two patches painted over later with another tin
im, d = canvas(); rrect(d, 12.6, -7.2, 18.3, -3.4, 0.6, wob_=0.05, seed=50); doubler = arr(im, 0.1)
bump += isH * (0.16 * doubler + 0.1 * np.clip(doubler - ndimage.gaussian_filter(doubler, 0.35 * S / 10 * SS), 0, 1))
im, d = canvas()
for k, (x, g, w, h) in enumerate(((-33.0, -6.0, 9.5, 3.6), (-9.5, -8.6, 7.0, 4.4), (37.0, -8.5, 6.5, 4.5))): rrect(d, x, g, x + w, g + h, 1.2, wob_=0.22, seed=60 + k)
repaint = arr(im, 0.25) * np.clip(0.75 + 0.6 * fbm((H, W), (1.5,), 9), 0, 1)
# ---- the Sell port: a shell door in a welded frame, standing a little proud, its word stencilled on it
im, d = canvas(); rrect(d, SX0 - 0.55, SG0 - 0.55, SX1 + 0.55, SG1 + 0.55, 1.5, wob_=0.03, seed=5); frame_o = arr(im, 0.12)
im, d = canvas(); rrect(d, SX0, SG0, SX1, SG1, 1.15, wob_=0.03, seed=6); door_m = arr(im, 0.1)
im, d = canvas(); rrect(d, SX0 + 0.75, SG0 + 0.75, SX1 - 0.75, SG1 - 0.75, 0.7, wob_=0.03, seed=7); panel_m = arr(im, 0.22)
bump += isH * (0.3 * frame_o - 0.14 * door_m)
# ---- the wheelhouse: tongue-and-groove boards upright, the windows and the door let into them
pl_x = PXg + 0.12 * np.sin(PYg * 0.6); groove = np.abs((pl_x / 1.42 + 0.31) % 1.0 - 0.5) * 1.42
bump -= isW * 0.09 * np.exp(-(groove / 0.11) ** 2)
WINS = [(-5.6, -26.6, 5.5, 6.0), (1.75, -26.6, 5.5, 6.0), (9.1, -26.6, 5.5, 6.0)]
im, d = canvas(); im2, d2 = canvas()
for k, (x, g, w, h) in enumerate(WINS):
    rrect(d, x - 0.75, g - 0.75, x + w + 0.75, g + h + 0.75, 1.0, wob_=0.03, seed=20 + k); rrect(d2, x, g, x + w, g + h, 0.75, wob_=0.025, seed=30 + k)
win_f = arr(im, 0.1); win_g = arr(im2, 0.06)
DX0, DX1, DG0, DG1 = 16.9, 21.2, -24.2, -11.2
im, d = canvas(); rrect(d, DX0 - 0.45, DG0 - 0.45, DX1 + 0.45, DG1 + 0.6, 0.6, wob_=0.02, seed=40); door_f = arr(im, 0.08)
im, d = canvas(); rrect(d, DX0, DG0, DX1, DG1 + 0.6, 0.45, wob_=0.02, seed=41); door_w = arr(im, 0.07)
im, d = canvas(); rrect(d, DX0 + 0.6, -17.4, DX1 - 0.6, -12.2, 0.3, wob_=0.02, seed=42); door_p = arr(im, 0.15)
im, d = canvas(); d.ellipse([*px(19 - 1.05, -20.5 - 1.05), *px(19 + 1.05, -20.5 + 1.05)], fill=255); port_g = arr(im, 0.05)
bump += isW * (0.3 * win_f - 0.5 * win_g + 0.26 * door_f - 0.2 * door_w - 0.09 * door_p)
belt = np.exp(-((PYg + 19.4 - 0.05 * np.sin(PXg * 0.5)) / 0.32) ** 4) * (1 - door_f) * (PXg < DX0 - 0.4)
bump += isW * 0.2 * belt * (1 - win_f)
glass = (isW & (win_g > 0.5)) | (isW & (port_g > 0.5))

# ---- lettering: her name sign-written on the bow, SELL painted on the port (the world's painted signs keep capitals)
def font(px_h, weight='800'):
    from fontTools.ttLib import TTFont
    tmp = os.path.join(tempfile.gettempdir(), f'alegreya_sc_{weight}.ttf')
    if not os.path.exists(tmp):
        f_ = TTFont(os.path.join(os.path.dirname(__file__), '..', 'assets', 'fonts', f'alegreya-sc-latin-{weight}-normal.woff2')); f_.flavor = None; f_.save(tmp)
    return ImageFont.truetype(tmp, int(px_h))
def letters(text, x, g_base, cap_h, spacing, weight, mirror=False, squeeze=1.0, follow=None, centre=False):
    """each letter set by hand along the line: g_base the baseline, follow(x) lets the line ride the sheer"""
    f_ = font(cap_h * S / 0.66, weight); im = Image.new('L', (W, H), 0); boxes = []
    if centre: x = x - (sum((f_.getbbox(ch)[2] - f_.getbbox(ch)[0]) * squeeze / S for ch in text) + spacing * (len(text) - 1)) / 2
    xx = x
    for ch in (text[::-1] if mirror else text):                          # drawn turned about, the letters run the other way and each is turned over
        l, t_, r, b_ = f_.getbbox(ch); wch = (r - l) * squeeze / S
        gb = g_base + (follow(xx + wch / 2) if follow else 0)
        cell = Image.new('L', (r - l + 8, int(cap_h * S * 2.2)), 0); dc = ImageDraw.Draw(cell)
        dc.text((4 - l, int(cap_h * S * 1.6)), ch, font=f_, fill=255, anchor='ls')
        if squeeze != 1.0: cell = cell.resize((max(2, int(cell.size[0] * squeeze)), cell.size[1]), Image.LANCZOS)   # a sign-writer's narrow letter
        if mirror: cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
        im.paste(cell, (int(px(xx, 0)[0]) - 4, int(px(0, gb)[1] - cap_h * S * 1.6)), cell)
        boxes.append((xx, wch)); xx += wch + spacing
    return np.asarray(im, np.float32) / 255, (x - 0.6, xx + 0.2)
name_follow = lambda x: (deck_gy(x) - deck_gy(-37.0)) * 0.85
def lettering(mirror):
    nm, nb = letters('MARGARET', -47.2, -7.7, 2.55, 0.5, '800', mirror, follow=name_follow)
    sl_, sb = letters('SELL', (SX0 + SX1) / 2, SG0 + 3.75, 2.45, 0.3, '800', mirror, squeeze=0.8, centre=True)
    return nm, nb, sl_, sb

# ---- weathering fields shared by both paintings
def streaks(spots, seed):
    """rust and dirt weeping straight down from a list of (x, gy, length, width, strength)"""
    r_ = np.random.default_rng(seed); a = np.zeros((H, W), np.float32)
    for (x, g, ln, wd, st) in spots:
        cx, cy = px(x, g); n = int(ln * S); w = max(1.0, wd * S)
        for j in range(n):
            f_ = j / n; ww = w * (1 - 0.6 * f_); xo = cx + 0.25 * S * np.sin(j * 0.04 + x) * f_
            x0_, x1_ = int(xo - ww), int(xo + ww) + 1; yy = int(cy + j)
            if 0 <= yy < H and x0_ >= 0 and x1_ < W: a[yy, x0_:x1_] += st * (1 - f_) ** 1.3
    return ndimage.gaussian_filter(a, (0.5 * SS, 0.9 * SS))
r_ = np.random.default_rng(7)
scup = [(-38.5, 0.9), (-24.0, 1.0), (-11.5, 0.6), (5.2, 0.8), (16.0, 1.0), (40.3, 0.9)]
im, d = canvas()
for x, st in scup: rrect(d, x - 0.5 - 0.5 * st, deck_gy(x) + 1.5, x + 0.4 + 0.5 * st, deck_gy(x) + 2.05 + 0.1 * st, 0.25, wob_=0.04, seed=int(x + 60))
scup_m = arr(im, 0.08) * isH
spots = [(x + r_.uniform(-0.4, 0.4), deck_gy(x) + 2.1, r_.uniform(4, 9) * st, r_.uniform(0.25, 0.5), st) for x, st in scup for _ in range(2)]
spots += [(-50.0, -10.3, 7.5, 0.6, 1.0), (-50.5, -10.3, 4.0, 0.3, 0.7)]                                                     # the hawse
spots += [(SX0 + 0.3, SG1 + 1.1, 3.0, 0.35, 0.9), (SX1 - 0.6, SG1 + 1.1, 2.2, 0.3, 0.7), (SX0 - 0.2, SG0 + 1.9, 2.5, 0.25, 0.6), (SX1 + 0.3, SG0 + 1.6, 2.6, 0.22, 0.6)]
spots += [(LX - 1.3, -9.6, 3.2, 0.25, 0.6), (LX + 1.3, -9.6, 4.2, 0.25, 0.6)] + [(x, -3.0, 2.4, 0.5, 0.5) for x in (-20, 2, 22)]
spots += [(r_.uniform(-44, 44), r_.uniform(-9, -4), r_.uniform(1.5, 4), r_.uniform(0.12, 0.3), r_.uniform(0.3, 0.7)) for _ in range(16)]
rust_h = streaks(spots, 1) * (0.55 + 0.45 * np.clip(n_mid + 0.5, 0, 1)) * isH
wspots = [(x + dx, g + h + 0.8, r_.uniform(2.5, 6), 0.22, 0.6) for (x, g, w, h) in WINS for dx in (-0.6, w + 0.6)]
wspots += [(DX0 - 0.3, -22.9, 3.5, 0.2, 0.55), (DX0 - 0.3, -13.3, 1.6, 0.2, 0.5), (-4.5, -13.0, 1.6, 0.6, 0.35), (WX0 + 0.5, -27.5, 6, 0.3, 0.4)]
wspots += [(r_.uniform(WX0, WX1), -30.0, r_.uniform(1.5, 5), r_.uniform(0.15, 0.4), r_.uniform(0.2, 0.5)) for _ in range(12)]
rust_w = streaks(wspots, 2) * isW

def shade(mirror):
    nm, nb, sl_, sb = lettering(mirror)
    A = alb.copy()
    # --- the hull's paint: a slate blue-black gone chalky, a bone boot-top that sags, oxide below, weed at the waterline
    chalk = np.clip(0.5 + 0.9 * n_big + 0.35 * n_mid, 0, 1)
    c = np.array(C_HULL)[None, None, :] * (0.82 + 0.5 * chalk[..., None]) + np.array([0.035, 0.035, 0.03]) * chalk[..., None]
    c = c * (1 - 0.8 * repaint[..., None]) + np.array([0.20, 0.215, 0.235]) * 0.8 * repaint[..., None]
    c = c * (1 - 0.5 * doubler[..., None]) + np.array([0.21, 0.19, 0.18]) * 0.5 * doubler[..., None]
    wl = 0.2 * np.sin(PXg * 0.13 + 0.4) + 0.1 * np.sin(PXg * 0.47) + 0.12 * n_big                                # the painted lines wander
    boot = np.clip((PYg - (-2.45 + wl)) / 0.12, 0, 1) * np.clip(((-0.85 + wl) - PYg) / 0.12, 0, 1)
    boot = boot * np.clip(0.72 + 0.9 * n_mid + 0.7 * n_big + 0.5 * n_fine, 0.12, 1)                  # worn through in places, never an even stripe
    c = c * (1 - boot[..., None]) + np.array([0.58, 0.56, 0.5]) * (0.8 + 0.25 * n_mid[..., None]) * boot[..., None]
    anti = np.clip((PYg - (-0.85 + wl)) / 0.12, 0, 1)
    c = c * (1 - anti[..., None]) + (np.array([0.36, 0.185, 0.145]) * (0.85 + 0.3 * n_mid[..., None]) + np.array([0.02, 0.07, 0.05]) * np.clip(n_big, 0, 1)[..., None]) * anti[..., None]
    grm = np.clip(0.35 * n_str + 0.25, 0, 0.5) * np.clip(1 - np.abs(dgy - 5) / 9, 0, 1)
    c = c * (1 - 0.35 * grm[..., None]) + np.array([0.33, 0.33, 0.31]) * 0.35 * grm[..., None] * np.clip(n_str, 0, 1)[..., None]
    # the Sell port: its frame bare-ish worn steel, the door a paler worn grey so the word reads
    fr = np.clip(frame_o - door_m, 0, 1)
    c = c * (1 - fr[..., None]) + np.array([0.30, 0.305, 0.31]) * (0.85 + 0.3 * n_mid[..., None]) * fr[..., None]
    c = c * (1 - door_m[..., None]) + np.array([0.60, 0.585, 0.52]) * (0.86 + 0.2 * n_mid[..., None] + 0.12 * n_big[..., None]) * door_m[..., None]
    # lettering: bone paint, worn thin and chipped where the plating works
    wear_l = np.clip(0.93 + 0.55 * np.minimum(n_mid, 0) + 0.5 * np.minimum(n_fine, 0), 0, 1)
    k = (nm * wear_l)[..., None]; c = c * (1 - k) + np.array([0.70, 0.675, 0.59]) * k
    k = (sl_ * np.clip(wear_l + 0.12, 0, 1))[..., None]; c = c * (1 - k) + np.array([0.075, 0.085, 0.105]) * k
    # chips to red lead and bare steel, mostly low on the topsides and along the seams
    chip = np.clip((n_fine * 0.6 + n_mid * 0.7 - 0.62 + 0.25 * np.exp(-(butts / 0.5) ** 2)) * 5, 0, 1) * (1 - anti) * (1 - boot * 0.5)
    c = c * (1 - 0.8 * chip[..., None]) + np.array([0.34, 0.19, 0.13]) * 0.8 * chip[..., None]
    # scuppers and their weeping, rust from fittings
    c = c * (1 - 0.7 * scup_m[..., None])
    rk = np.clip(rust_h * 0.9, 0, 0.85)[..., None]; c = c * (1 - rk) + np.array([0.40, 0.215, 0.115]) * (0.8 + 0.3 * n_fine[..., None]) * rk
    # salt bloom above the waterline, then the weed: a ragged dark green-black band, slime below it
    salt = np.exp(-((PYg + 3.6 + wl + 0.5 * n_mid) / 1.1) ** 2) * 0.16 * np.clip(0.5 + n_mid, 0, 1)
    c = c + salt[..., None] * np.array([0.5, 0.5, 0.47])
    weed_top = -0.95 + wl + 0.45 * n_mid + 0.25 * n_fine
    weed = np.clip((PYg - weed_top) / 0.25, 0, 1) * np.clip((1.9 + 1.2 * n_mid - PYg) / 1.4, 0, 1) * np.clip(0.75 + 0.5 * n_big, 0.3, 1)
    c = c * (1 - 0.7 * weed[..., None]) + np.array([0.075, 0.115, 0.07]) * 0.7 * weed[..., None]
    barn = (n_fine > 0.42) & (PYg > 0.6) & (n_mid > -0.1)
    c = np.where(barn[..., None], c * 0.6 + np.array([0.33, 0.33, 0.3]) * 0.4, c)
    A = np.where(isH[..., None], c, A)
    # --- the wheelhouse: bone paint gone thin on the boards, grey timber showing low down and at the corners
    thin = np.clip((0.4 * n_big + 0.55 * n_mid + 0.12 * n_str + 0.9 * np.clip((PYg + 16.5) / 5.5, 0, 1) + 0.5 * np.clip((WX0 + 2.5 - PXg) / 2.5, 0, 1) - 0.5) * 3.2, 0, 1)
    c = np.array(C_WALL)[None, None, :] * (0.9 + 0.16 * n_big[..., None] + 0.06 * n_str[..., None]) * (0.93 + 0.14 * hsh(np.floor(pl_x / 1.42 + 0.31)))[..., None]
    c = c * (1 - 0.7 * thin[..., None]) + np.array([0.37, 0.355, 0.32]) * 0.7 * thin[..., None]
    trim_c = np.array([0.185, 0.21, 0.25]) * (0.85 + 0.3 * n_mid[..., None])                         # the frames and the door: the hull's own slate
    fw = np.clip(win_f - win_g, 0, 1)[..., None]; c = c * (1 - fw) + trim_c * fw
    c = c * (1 - door_f[..., None]) + trim_c * 0.8 * door_f[..., None]
    c = c * (1 - door_w[..., None]) + trim_c * (1.12 + 0.12 * n_big[..., None]) * door_w[..., None]
    kick = door_w * np.clip((PYg + 13.4) / 1.5, 0, 1)                                                # the door's foot, kicked bare
    c = c * (1 - 0.55 * kick[..., None]) + np.array([0.34, 0.31, 0.27]) * 0.55 * kick[..., None]
    c = c * (1 - 0.35 * (belt * (1 - win_f))[..., None])
    rk = np.clip(rust_w, 0, 0.6)[..., None]; c = c * (1 - rk) + np.array([0.36, 0.25, 0.17]) * rk
    grime = np.clip((PYg + 13.6) / 2.4, 0, 1)[..., None] * 0.3; c = c * (1 - grime) + np.array([0.2, 0.21, 0.19]) * grime
    A = np.where(isW[..., None], c, A)
    # --- every other part: a slow mottle, and what the weather does by material
    A = A * np.where((isH | isW)[..., None], 1.0, (1 + 0.14 * n_mid + 0.1 * n_big + 0.05 * n_fine)[..., None])
    steel = (mat == STEEL) | (mat == GALV)
    rs = np.clip((n_mid * 0.8 + n_fine * 0.5 + n_big * 0.5 - 0.35) * 2.4, 0, 1) * steel * np.where(mat == GALV, 0.5, 0.85)
    A = A * (1 - rs[..., None]) + np.array([0.38, 0.21, 0.12]) * rs[..., None]
    tb = ((mat == TIMBER) | (mat == DECK) | (mat == TRIM)); gr = np.clip(0.5 + n_mid, 0, 1) * tb * 0.25               # timber silvers
    A = A * (1 - gr[..., None]) + np.array([0.44, 0.43, 0.4]) * gr[..., None]
    # --- bumps turn the normal in the picture's plane; a raised edge shades what lies in its lee
    N = nrm.copy()
    bg = ndimage.gaussian_filter(bump, 0.3 * SS)
    gyb, gxb = np.gradient(bg, 1 / S)
    N[..., 0] -= gxb * 1.6; N[..., 1] += gyb * 1.6
    N /= (np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9)
    lee = np.zeros((H, W), np.float32); dx_, dy_ = SUN[0] / np.hypot(SUN[0], SUN[1]), -SUN[1] / np.hypot(SUN[0], SUN[1])
    for k in range(1, 9):
        s_ = k * 0.1; sh_ = ndimage.shift(bg, (-dy_ * s_ * S, -dx_ * s_ * S), order=1, mode='nearest')
        lee = np.maximum(lee, np.clip((sh_ - bg - s_ * 0.45) / 0.08, 0, 1))
    lee = ndimage.gaussian_filter(lee, 0.5 * SS) * (isH | isW)
    # --- cast shadows from the sun's buffer
    Pw = np.stack([PXg, posy, depth], -1); Pw = wob(Pw) * 0 + Pw                                      # (positions were stored already wandered)
    a_ = ((Pw @ LE1 + LR) * SL); b__ = ((Pw @ LE2 + LR) * SL); dd = Pw @ SUN
    ld = ldepth.reshape(LW, LW); ldm = ndimage.maximum_filter(ld, 2)
    lit = np.ones((H, W), np.float32)
    ai = np.clip(a_.astype(np.int64), 0, LW - 1); bi = np.clip(b__.astype(np.int64), 0, LW - 1)
    occl = ld[bi, ai] - dd
    lit = 1 - np.clip((occl - 0.55) / 0.5, 0, 1)
    lit = ndimage.gaussian_filter(np.where(hit, lit, 1.0).astype(np.float32), 1.3 * SS)
    lit = np.minimum(lit, 1 - 0.75 * lee)
    # --- contact shade from the depth, and from the bumps' hollows
    dz = np.where(hit, depth, -40.0).astype(np.float32)
    occ = np.clip((ndimage.maximum_filter(dz, size=int(1.4 * S)) - dz - 0.25) / 5.0, 0, 1)
    occ = ndimage.gaussian_filter(occ, 0.45 * S) * 0.5
    cav = np.clip((ndimage.gaussian_filter(bg, 0.5 * S) - bg) * 2.2, 0, 0.35) * (isH | isW)
    # dirt gathers where the contact shade is
    dirt = np.clip(occ * 1.3 + cav * 1.2, 0, 0.6)[..., None] * (~glass)[..., None]
    A = A * (1 - 0.45 * dirt) + np.array([0.11, 0.115, 0.10]) * 0.45 * dirt
    # --- light: a soft sun, the sky's cool fill from above, the sea's dull bounce from below
    dif = np.clip(N @ SUN, 0, 1) * lit
    up = N[..., 1]
    sky = np.array([0.40, 0.445, 0.50]) * (0.62 + 0.38 * up)[..., None]
    sea = np.array([0.13, 0.21, 0.23]) * np.clip(-up + 0.35, 0, 1)[..., None] + np.array([0.10, 0.16, 0.18]) * (np.clip((PYg + 0.5) / 2.0, 0, 1) * isH)[..., None]   # and under water she is lit by the water
    Hh = unit(SUN + VIEW); spec = np.clip(N @ Hh, 0, 1) ** 22 * lit
    sp_k = np.select([mat == GALV, mat == STEEL, mat == HULL, mat == RUBBER, mat == WIRE], [0.14, 0.09, 0.07, 0.05, 0.1], 0.02)
    col = A * (sky + sea + np.array([1.0, 0.965, 0.90]) * 0.86 * dif[..., None]) * (1 - occ - cav)[..., None] + (spec * sp_k)[..., None]
    # --- the glass: dark, the sky lying in it unevenly, a hint of the room behind; never a ruled glint
    gv = np.zeros((H, W), np.float32)
    for (x, g, w, h) in WINS: gv = np.maximum(gv, np.clip(1 - (PYg - g) / h, 0, 1) * ((PXg > x - 1) & (PXg < x + w + 1)))
    gcol = np.array([0.055, 0.075, 0.09]) + np.array([0.30, 0.37, 0.42]) * (np.clip(gv * 0.9 + 0.35 * n_big + 0.2 * n_mid - 0.25, 0, 1) ** 1.6)[..., None]
    gcol = gcol * (1 - 0.5 * np.clip(lee * 1.5 + cav * 2, 0, 1))[..., None] * (0.55 + 0.45 * lit)[..., None]
    col = np.where((isW & (win_g > 0.5))[..., None], gcol, col)
    pcol = np.array([0.07, 0.085, 0.095]) + np.array([0.17, 0.16, 0.13]) * np.clip(0.5 + 0.6 * n_mid + 0.4 * n_big, 0, 1)[..., None]   # the door's port: a lamp inside
    col = np.where((isW & (port_g > 0.5))[..., None], pcol, col)
    # --- a painter's edge where one part stands in front of another
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz - 0.12) / 0.9, 0, 1) * hit
    col = col * (1 - 0.4 * edge[..., None])
    # --- the grade: matte, a little cool in the darks, nothing bright
    col = np.clip(col, 0, None); col = col / (1 + 0.28 * col)
    lum = col @ np.array([0.3, 0.55, 0.15]); col = col * 0.93 + lum[..., None] * 0.07
    col = col * (1 + 0.035 * n_fine[..., None])
    return np.clip(col * 1.16, 0, 1), (nb, sb)

def save(col, alpha, name, box_=None):
    img = np.dstack([col, alpha])
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
    if box_: im = im.crop(box_)
    im.save(name, optimize=True); return im

OUT = '/tmp/margaret_draft' if DRAFT else os.path.join(os.path.dirname(__file__), '..', 'assets', 'boat')
os.makedirs(OUT, exist_ok=True)
alpha = hit.astype(np.float32)
col, (nb, sb) = shade(False)
im = save(col, alpha, os.path.join(OUT, 'margaret.png'))
# her lit glass, for the night: the lamp inside, uneven, brightest low where the lamp stands
lamp = np.zeros((H, W), np.float32)
pool = np.exp(-(((PXg - 8.2) / 7.5) ** 2 + ((PYg + 22.6) / 4.2) ** 2))                     # the lamp hangs aft of the wheel: its pool falls off forward and up
for k, (x, g, w, h) in enumerate(WINS):
    v = (win_g > 0.5) * ((PXg > x - 1) & (PXg < x + w + 1)) * (0.42 + 0.58 * pool)
    if k == 0: v = v * (0.45 + 0.55 * np.clip((PYg - (g + 2.5 + 0.12 * np.sin(PXg * 2.1))) / 0.25, 0, 1))   # a blind drawn half down
    lamp = np.maximum(lamp, v)
spoke = np.abs(np.hypot(PXg - 4.4, PYg + 20.9) - 1.9) < 0.22                                  # the wheel's rim against the light
lamp = lamp * (1 - 0.45 * (spoke & (PYg < -20.5))) * (0.88 + 0.14 * n_mid + 0.1 * n_big)
lamp = np.maximum(lamp, (port_g > 0.5) * 0.8) * isW
lcol = np.array([1.0, 0.72, 0.43])[None, None, :] * np.ones((H, W, 1))
save(lcol, lamp, os.path.join(OUT, 'margaret_lit.png'))
if not DRAFT:
    colm, _ = shade(True)
    patches = []
    for (xa, xb), (ga, gb) in ((nb, (-12.6, -5.6)), (sb, (SG0 + 0.9, SG0 + 4.2))):
        bx = (int((xa - X0) * PXU), int((ga - G0) * PXU), int((xb - X0) * PXU), int((gb - G0) * PXU)); patches.append(bx)
    full = Image.fromarray((np.dstack([colm, alpha]) * 255).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
    keep = Image.new('RGBA', full.size, (0, 0, 0, 0))
    for bx in patches: keep.paste(full.crop(bx), bx[:2])
    keep.save(os.path.join(OUT, 'margaret_m.png'), optimize=True)
print(f'margaret.png {im.size}: box x {X0}..{X1}, y {G0}..{G1} boat units, {PXU} px a unit')
print(f'stack top (smoke) at x {STACK_TOP[0]:.2f}, y {-(STACK_TOP[1] + K * (B - STACK_TOP[2])):.2f}; sheave at ({SHX}, {SHG}) r {SHR}; windows {WINS}')
