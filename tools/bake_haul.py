# (10.0.0, owner: Dave's Haul "looks jolly and flat and yellow and bright"; brass and yellow are retired) Dave's Haul as
# what it is in the story: the squid hunters' camp on its seamount terrace at about 1,200 m. A rough habitat built from
# salvage, modelled as solids, lit, ray-cast once and baked (the method of tools/bake_collar.py), never drawn as shapes.
#
# References. Animals and growth, from iNaturalist (downloaded to a scratch folder, never into the game):
#  - Humboldt squid, Dosidicus gigas (observations 237660152, 72826262, 146654): a long tube of a mantle, the rhomboid
#    fin over its last two fifths, a small head, eight arms about half the mantle's length and two longer tentacles;
#    dead, it goes pale lilac-white with brick-red blotches. The hunters' catch hangs like that, by the tail.
#  - glass sponges, Hexactinellida (4378142, 55566378, 55425101): a pale barrel standing alone; cream lobed tubes in a
#    clump, each with its round mouth. Bamboo coral, Isididae (330206109, 144875041): a few sparse whips that fork.
#    Venus flytrap anemone, Actinoscyphia (264602812): a stalk and a folded disc. No seaweed: nothing green at 1,200 m.
# The hardware (Wikimedia Commons refused this machine's requests on the day, so these are from memory of the things and
# are to be checked against pictures when Commons answers: Category:Conshelf, Category:SEALAB, Category:Hyperbaric
# chambers, Category:Dried squid): recompression chambers and SEALAB I (a cylinder with dished ends, ring stiffeners,
# thick bolted porthole flanges, a round door with a wheel and dogs, on saddles), an observation bell (a sphere with a
# bolted equator and a lifting lug), squid hung on lines to dry at Yobuko and Iwami, a yard's timber cribbing.
#
# What is in it, west to east (x in metres east of world.js DAVE.x, y up from the terrace):
#  - the drying rack: two bent lengths of old pipe, guyed with chain, a wire between them, five squid hung by the tail
#    on hooks (baked apart, assets/haul/squid.png, so the game can let them swing), a cut-down drum under them, a
#    grapnel, a tyre; a caged work lamp on the west post;
#  - the bell: an old observation sphere on three pipe legs, welded to the hull by a short flanged neck, slate paint
#    mostly gone, a dead window, a net thrown over it with its floats hanging;
#  - the hull: a salvaged pressure cylinder on timber cribbing and a steel trestle, chained down to the rock, two-tone
#    paint with a dark boot-top, a kill tally brushed on it between the windows, a pipe run with its valve; ring
#    stiffeners with their rivets, plates patched on with lumpy weld (one slate blue off another boat, one in oxide
#    primer, one new), two bolted portholes (one with bars welded over it), a cupola hatch, a vent pipe;
#  - the great one: a giant squid lashed along the hull's shoulder under the sign, its rhomboid fin standing off the
#    plating, arms hung down the side, the two tentacles nearly to the ground;
#  - the sign on the roof: three planks on two pipe posts, DAVE'S HAUL painted by hand with a brush (the world's own
#    painted signs keep their capitals), a gooseneck lamp over it;
#  - the airlock: a trunk turned toward the viewer, its bolted flange, the hatch with hinge, dogs and handwheel, a prop
#    under it, a caged lamp over it, a tyre fender on its chain;
#  - the yard: a board of bleached planks with a lamp over it, racked with band guns (the Squid Gun's make: teak, black grip, pale rubbers, a barbed shaft) and two pole
#    spears, crates of planks, a fish box with a squid slumped over it, a coil of line, steel trawl floats.
# Growth in colonies on the things it grows on (glass sponges and whips on the hull's west crown, by the rack's foot,
# under the trunk); rust in a few big flaked areas and many specks, weeping from seams; silt on what faces up.
# Palette: deep blue-black, warm grey worn steel, bone, rust, faded slate paint. No yellow, brass, gold or olive.
# Light from the upper right (the open water's side) and a little in front, a cold ambient; cast shadows from the depth buffer. True colour:
# the game's depth veil and light map do the rest. Its feet run below the terrace: the game cuts it at the real floor.
# Usage: python3 tools/bake_haul.py [--quick] [--preview out.png]
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

QUICK = '--quick' in sys.argv
PPM, SS = 80, (1 if QUICK else 2)
K = PPM * SS                                  # render pixels to the metre
ZB = 60.0


def unit(v):
    v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)


def rot(yaw=0.0, pitch=0.0, roll=0.0):         # yaw about y, pitch about x, roll about z (the viewer's axis)
    cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch), np.cos(roll), np.sin(roll)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    Rz = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx


# materials: albedo, how much it rusts, shine, whether silt settles on it, light of its own
MATS = {}
def mat(name, alb, rust=0.0, spec=0.04, silt=1.0, emit=0.0, bump=0.0):
    MATS[name] = dict(id=len(MATS), alb=np.array(alb, float), rust=rust, spec=spec, silt=silt, emit=emit, bump=bump); return MATS[name]['id']
STEEL = mat('steel', (0.40, 0.39, 0.365), rust=0.9, spec=0.07, bump=0.45)
PIPE = mat('pipe', (0.31, 0.30, 0.285), rust=1.0, spec=0.08, silt=0.5, bump=0.12)             # old drill pipe and scaffold tube
HULL = mat('hull', (0.43, 0.42, 0.395), rust=1.0, spec=0.06, bump=1.0)       # the main cylinder: bare, old bone paint left on it
BELL = mat('bell', (0.41, 0.41, 0.39), rust=0.9, spec=0.06, bump=1.0)       # the sphere: slate paint left on it
P_SLATE = mat('p_slate', (0.26, 0.31, 0.35), rust=0.45, spec=0.05, bump=0.8)  # a plate off another boat
P_OXIDE = mat('p_oxide', (0.32, 0.215, 0.18), rust=0.5, spec=0.03, bump=0.8)   # a plate in oxide primer
P_NEW = mat('p_new', (0.50, 0.50, 0.48), rust=0.25, spec=0.12, bump=0.6)      # the newest plate
WELD = mat('weld', (0.30, 0.30, 0.31), rust=0.5, spec=0.16)
BOLT = mat('bolt', (0.40, 0.36, 0.31), rust=0.8, spec=0.10)
DARK = mat('dark', (0.22, 0.235, 0.25), rust=0.5, spec=0.06, bump=0.6)       # the hatch's old dark paint
RUBBER = mat('rubber', (0.05, 0.05, 0.05), spec=0.02)
TIMBER = mat('timber', (0.33, 0.30, 0.255), spec=0.0, bump=0.3)
PALEWD = mat('palewood', (0.43, 0.41, 0.365), spec=0.0, bump=0.3, silt=0.5)       # boards bleached grey
ENDG = mat('endgrain', (0.21, 0.18, 0.145), spec=0.0)
ROPE = mat('rope', (0.10, 0.095, 0.09), spec=0.02, silt=0.4)
WIRE = mat('wire', (0.26, 0.23, 0.20), rust=0.6, spec=0.08, silt=0.2)
TWINE = mat('twine', (0.46, 0.42, 0.33), spec=0.0, silt=0.2)
CHAIN = mat('chain', (0.27, 0.21, 0.17), rust=0.7, spec=0.08, silt=0.5)
TYRE = mat('tyre', (0.055, 0.055, 0.058), spec=0.03, silt=1.2)
FLOAT_A = mat('float_a', (0.56, 0.54, 0.47), rust=0.55, spec=0.10)          # steel trawl floats, bone paint
FLOAT_B = mat('float_b', (0.24, 0.30, 0.36), rust=0.55, spec=0.10)          # and slate
SQUID = mat('squid', (0.60, 0.575, 0.56), spec=0.16, silt=0.0)
SQUIDG = mat('squidg', (0.47, 0.42, 0.41), spec=0.14, silt=0.3)             # the great one on the roof: more of its red left
SQEYE = mat('sqeye', (0.04, 0.04, 0.05), spec=0.5, silt=0.0)
BOARD = mat('board', (0.115, 0.12, 0.125), spec=0.0, silt=0.6, bump=0.3)      # the sign's planks, once painted dark
GLASS = mat('glass', (0.62, 0.61, 0.54), spec=0.3, silt=0.0, emit=0.85)
DEADGL = mat('deadglass', (0.06, 0.08, 0.10), spec=0.5, silt=0.0)
LENS = mat('lens', (0.80, 0.80, 0.74), spec=0.3, silt=0.0, emit=1.0)
LAMP = mat('lamp', (0.20, 0.20, 0.20), rust=0.4, spec=0.08)
SPONGE = mat('sponge', (0.70, 0.66, 0.56), spec=0.0, silt=0.15)
WHIP = mat('whip', (0.66, 0.55, 0.49), spec=0.0, silt=0.0)
ANEM = mat('anem', (0.42, 0.33, 0.30), spec=0.05, silt=0.0)
TEAK = mat('teak', (0.30, 0.215, 0.15), spec=0.03, silt=0.3)
BLACK = mat('black', (0.045, 0.045, 0.05), spec=0.05, silt=0.3)
BAND = mat('band', (0.50, 0.45, 0.36), spec=0.0, silt=0.0)
TUB = mat('tub', (0.30, 0.31, 0.31), rust=1.0, spec=0.05, bump=1.2)
BYID = {v['id']: v for v in MATS.values()}


class Scene:
    def __init__(s, x0, x1, y0, y1, seed=11):
        s.x0, s.x1, s.y0, s.y1 = x0, x1, y0, y1
        s.W, s.H = int(round((x1 - x0) * K)), int(round((y1 - y0) * K))
        s.depth = np.full((s.H, s.W), -1e9, np.float32); s.nrm = np.zeros((s.H, s.W, 3), np.float32)
        s.mat = np.full((s.H, s.W), -1, np.int16); s.var = np.zeros((s.H, s.W), np.float32)
        s.rng = np.random.default_rng(seed)
        # nothing ruled: every primitive is looked up through a slow wander of a centimetre or so
        s.wx = s.noise(0.6) * 0.010 + s.noise(0.16) * 0.0018; s.wy = s.noise(0.6) * 0.010 + s.noise(0.16) * 0.0018

    def noise(s, wl, aniso=1.0):
        """smooth noise of about `wl` metres, unit spread; aniso > 1 stretches it along x"""
        gx, gy = max(3, int(s.W / (wl * aniso * K) * 2) + 3), max(3, int(s.H / (wl * K) * 2) + 3)
        g = s.rng.standard_normal((gy, gx)).astype(np.float32)
        z = ndimage.zoom(g, (s.H / (gy - 2), s.W / (gx - 2)), order=3)[:s.H, :s.W]
        if z.shape != (s.H, s.W): z = np.pad(z, ((0, s.H - z.shape[0]), (0, s.W - z.shape[1])), mode='edge')
        return z / (z.std() + 1e-9)

    def win(s, xa, xb, ya, yb, warp=1.0):
        i0, i1 = max(0, int((xa - s.x0) * K) - 3), min(s.W, int((xb - s.x0) * K) + 4)
        j0, j1 = max(0, int((s.y1 - yb) * K) - 3), min(s.H, int((s.y1 - ya) * K) + 4)
        if i0 >= i1 or j0 >= j1: return None
        px = s.x0 + (np.arange(i0, i1) + 0.5) / K; py = s.y1 - (np.arange(j0, j1) + 0.5) / K
        PX, PY = np.meshgrid(px, py); sl = (slice(j0, j1), slice(i0, i1))
        if warp: PX = PX + warp * s.wx[sl]; PY = PY + warp * s.wy[sl]
        return sl, PX, PY

    def put(s, sl, hit, z, n, m, var=0.0):
        d = s.depth[sl]; sel = hit & (z > d)
        if not sel.any(): return
        d[sel] = z[sel]; s.nrm[sl][sel] = n[sel]; s.mat[sl][sel] = m; s.var[sl][sel] = var

    # ---- the solids (rays come straight down -z: an orthographic side view)
    def ellip(s, c, r, m, R=None, var=0.0, warp=1.0, cut=None):
        """an ellipsoid, radii r along the axes of R; `cut(P)` may refuse parts of it (a dome, a bowl)"""
        c = np.asarray(c, float); r = np.broadcast_to(np.asarray(r, float), (3,)); R = np.eye(3) if R is None else R
        ex = np.sqrt(((R[0] * r) ** 2).sum()); ey = np.sqrt(((R[1] * r) ** 2).sum())
        w = s.win(c[0] - ex, c[0] + ex, c[1] - ey, c[1] + ey, warp)
        if w is None: return
        sl, PX, PY = w
        o = np.stack([PX - c[0], PY - c[1], np.full(PX.shape, ZB - c[2])], -1)
        ol = (o @ R) / r; dl = (np.array([0, 0, -1.0]) @ R) / r
        a = dl @ dl; b = 2 * (ol @ dl); cc = (ol * ol).sum(-1) - 1; disc = b * b - 4 * a * cc; ok = disc >= 0
        t = (-b - np.sqrt(np.where(ok, disc, 0))) / (2 * a)
        pl = ol + t[..., None] * dl; n = (pl / r) @ R.T; n /= (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)
        z = ZB - t
        if cut is not None: ok = ok & cut(np.stack([PX, PY, z], -1))
        s.put(sl, ok, z.astype(np.float32), n.astype(np.float32), m, var)

    def sphere(s, c, r, m, var=0.0, warp=1.0):
        c = np.asarray(c, float); w = s.win(c[0] - r, c[0] + r, c[1] - r, c[1] + r, warp)
        if w is None: return
        sl, PX, PY = w; dx, dy = PX - c[0], PY - c[1]; q = r * r - dx * dx - dy * dy; ok = q >= 0
        dz = np.sqrt(np.where(ok, q, 0)); n = np.stack([dx, dy, dz], -1) / r
        s.put(sl, ok, (c[2] + dz).astype(np.float32), n.astype(np.float32), m, var)

    def cyl(s, c, a, r, L, m, caps=True, var=0.0, mask=None, warp=1.0, lift=0.0):
        """a cylinder: centre c, axis a, radius r, half length L. mask(sax, n, P) keeps part of its wall (a plate on it)"""
        c = np.asarray(c, float); a = unit(a); rr = r + lift
        ex = abs(a[0]) * L + rr * np.sqrt(max(0, 1 - a[0] ** 2)); ey = abs(a[1]) * L + rr * np.sqrt(max(0, 1 - a[1] ** 2))
        w = s.win(c[0] - ex, c[0] + ex, c[1] - ey, c[1] + ey, warp)
        if w is None: return
        sl, PX, PY = w
        wx, wy, wz = PX - c[0], PY - c[1], ZB - c[2]; da = -a[2]
        wa = wx * a[0] + wy * a[1] + wz * a[2]
        qx, qy, qz = wx - wa * a[0], wy - wa * a[1], wz - wa * a[2]
        dp = np.array([0, 0, -1.0]) - da * a; qa = dp @ dp
        best = np.full(PX.shape, np.inf); bn = np.zeros(PX.shape + (3,))
        if qa > 1e-9:
            qb = 2 * (qx * dp[0] + qy * dp[1] + qz * dp[2]); qc = qx * qx + qy * qy + qz * qz - rr * rr
            disc = qb * qb - 4 * qa * qc; ok = disc >= 0; t = (-qb - np.sqrt(np.where(ok, disc, 0))) / (2 * qa)
            sax = wa + t * da; hit = ok & (np.abs(sax) <= L) & (t > 0)
            P = np.stack([PX, PY, ZB - t], -1); n = (P - (c + sax[..., None] * a)) / rr
            if mask is not None: hit = hit & mask(sax, n, P)
            best = np.where(hit, t, best); bn[hit] = n[hit]
        if caps and abs(da) > 1e-9 and mask is None:
            for sg in (1, -1):
                t = (sg * L - wa) / da; P = np.stack([PX, PY, ZB - t], -1); q = P - (c + sg * L * a)
                hit = ((q * q).sum(-1) <= rr * rr) & (t > 0) & (t < best)
                best = np.where(hit, t, best); bn[hit] = sg * a
        hit = np.isfinite(best)
        s.put(sl, hit, (ZB - np.where(hit, best, 0)).astype(np.float32), bn.astype(np.float32), m, var)

    def box(s, c, h, m, R=None, bev=0.02, var=0.0, warp=1.0):
        """a box, half sizes h along the axes of R, its edges knocked off by `bev`"""
        c = np.asarray(c, float); h = np.asarray(h, float); R = np.eye(3) if R is None else R
        ex = np.abs(R[0]) @ h; ey = np.abs(R[1]) @ h
        w = s.win(c[0] - ex, c[0] + ex, c[1] - ey, c[1] + ey, warp)
        if w is None: return
        sl, PX, PY = w
        o = np.stack([PX - c[0], PY - c[1], np.full(PX.shape, ZB - c[2])], -1); ol = o @ R; dl = np.array([0, 0, -1.0]) @ R
        tn = np.full(PX.shape, -np.inf); tf = np.full(PX.shape, np.inf); ax = np.zeros(PX.shape, int)
        for i in range(3):
            if abs(dl[i]) < 1e-7: tn = np.where(np.abs(ol[..., i]) <= h[i], tn, np.inf); continue
            t1 = (-h[i] - ol[..., i]) / dl[i]; t2 = (h[i] - ol[..., i]) / dl[i]; ta, tb = np.minimum(t1, t2), np.maximum(t1, t2)
            ax = np.where(ta > tn, i, ax); tn = np.maximum(tn, ta); tf = np.minimum(tf, tb)
        hit = (tn <= tf) & (tn > 0) & np.isfinite(tn); tn = np.where(hit, tn, 0)
        pl = ol + tn[..., None] * dl; nl = np.zeros(PX.shape + (3,))
        for i in range(3): nl[..., i] = np.where(ax == i, -np.sign(dl[i]) if abs(dl[i]) > 1e-7 else 0, 0)
        if bev > 0:
            for j in range(3):
                e = h[j] - np.abs(pl[..., j]); wgt = np.clip(1 - e / bev, 0, 1) ** 2 * (ax != j)
                nl[..., j] += np.sign(pl[..., j]) * wgt * 0.9
            # a corner worn round: where two edges are near, the silhouette is eaten a little
        n = nl @ R.T; n /= (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)
        s.put(sl, hit, (ZB - tn).astype(np.float32), n.astype(np.float32), m, var)

    def sweep(s, pts, r, m, var=0.0, warp=1.0, step=0.4):
        """spheres swept along a line of points, the radius its own at each (a tube, a rope, an arm, a weld bead)"""
        pts = np.asarray(pts, float); r = np.broadcast_to(np.asarray(r, float), (len(pts),))
        seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        if cum[-1] <= 0: s.sphere(pts[0], r[0], m, var, warp); return
        n = int(np.ceil(cum[-1] / max(0.004, r.mean() * step))) + 1; u = np.linspace(0, cum[-1], n)
        P = np.stack([np.interp(u, cum, pts[:, k]) for k in range(3)], -1); rr = np.interp(u, cum, r)
        for p, q in zip(P, rr): s.sphere(p, q, m, var, warp)

    def tube(s, p0, p1, r, m, var=0.0, warp=1.0):
        p0, p1 = np.asarray(p0, float), np.asarray(p1, float); a = p1 - p0; L = np.linalg.norm(a) / 2
        if L < 1e-6: return
        s.cyl((p0 + p1) / 2, a, r, L, m, True, var, None, warp); s.sphere(p0, r, m, var, warp); s.sphere(p1, r, m, var, warp)

    def ring(s, c, axis, R, r, m, var=0.0, warp=1.0, a0=0.0, a1=2 * np.pi):
        axis = unit(axis); p = unit(np.cross(axis, [0.31, 0.9, 0.17])); q = np.cross(axis, p)
        n = max(12, int(np.ceil((a1 - a0) * R / (r * 0.35))))
        for f in np.linspace(a0, a1, n, endpoint=(a1 - a0) < 6.28): s.sphere(np.asarray(c) + R * (np.cos(f) * p + np.sin(f) * q), r, m, var, warp)

    def chain(s, pts, m=CHAIN, link=0.13, wire=0.019, var=0.0):
        """real links along a line of points: ovals, every other one turned edge on"""
        pts = np.asarray(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        n = max(1, int(cum[-1] / (link * 0.72)))
        for k in range(n):
            u = (k + 0.5) / n * cum[-1]; c = np.array([np.interp(u, cum, pts[:, j]) for j in range(3)])
            u2 = min(cum[-1], u + 0.02); t = unit(np.array([np.interp(u2, cum, pts[:, j]) for j in range(3)]) - c + 1e-9)
            side = unit(np.cross(t, [0, 0, 1.0]) if k % 2 == 0 else np.cross(t, np.cross(t, [0, 0, 1.0]) + [0.01, 0, 0]))
            f = np.linspace(0, 2 * np.pi, 15)
            loop = c + np.outer(np.cos(f) * link * 0.5, t) + np.outer(np.sin(f) * link * 0.27, side)
            s.sweep(loop, wire, m, var + s.rng.uniform(-0.3, 0.3))


def sag(p0, p1, drop, n=24):
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float); u = np.linspace(0, 1, n)
    P = p0 + np.outer(u, p1 - p0); P[:, 1] -= drop * 4 * u * (1 - u); return P


def bezier(pts, n=24):
    pts = np.asarray([np.asarray(p, float) for p in pts]); u = np.linspace(0, 1, n); m = len(pts) - 1; out = np.zeros((n, 3))
    from math import comb
    for i, p in enumerate(pts): out += np.outer(comb(m, i) * u ** i * (1 - u) ** (m - i), p)
    return out


# ============================================================ the squid (one, hung by the tail from a hook at `top`)
def squid(S, top, L, yaw=0.0, lean=0.0, seed=0, hook=True):
    """a dead Humboldt squid hanging by the tail: mantle length L; yaw turns it about the line, lean swings its arms"""
    rg = np.random.default_rng(100 + seed); top = np.asarray(top, float)
    R = rot(yaw=yaw); X = R[:, 0]; Z = R[:, 2]
    def P(x, y, z=0.0): return top + X * x + np.array([0, -y, 0]) + Z * z
    if hook:                                                     # an S hook over the wire, a turn of cord through the tail
        S.sweep([P(0, -0.13), P(0.03, -0.16), P(0.045, -0.12), P(0.02, -0.07), P(0, -0.03), P(-0.03, 0.0), P(-0.01, 0.045), P(0.02, 0.03)], 0.011, WIRE)
        S.sweep([P(0.0, 0.02), P(0.02, 0.06), P(-0.015, 0.09), P(0.01, 0.06)], 0.008, TWINE)
    # the fin first, behind the mantle: one rhomboid across the tail, its point up at the hook, its side corners
    # hanging limp a little below its middle (Dosidicus: about 45 % of the mantle long, 60 % wide)
    fl, fw = 0.46 * L, 0.31 * L; fc = P(0, 0.03 + fl * 0.5, -0.025 * L)
    def kite(Pw):
        q = Pw - fc; xl = q @ X; yl = -q[..., 1] + fl * 0.5 - 0.3 * np.abs(xl)        # yl: down from the fin's point; the corners droop
        t = yl / fl; tc = np.clip(t, 0, 1); half = np.where(t < 0.6, fw * (tc / 0.6) ** 0.85, fw * ((1 - tc) / 0.4) ** 0.7)
        edge = 0.012 * L * np.sin(xl * 60 / L + seed) * (t > 0.6)                      # the limp lower edge is not straight
        return (t > 0) & (t < 1) & (np.abs(xl) < half + edge)
    S.ellip(fc, (fw * 1.6, fl * 1.2, 0.02 * L + 0.006), SQUID, R, var=rg.uniform(0.0, 0.5), cut=kite)
    # the mantle: a tube, slim at the tail, fullest two thirds down, drawn in a little at its open edge
    u = np.linspace(0, 1, 40); rad = L * (0.02 + 0.113 * np.sin(np.clip(u * 1.25, 0, 1) * np.pi * 0.5) ** 0.9) * (1 - 0.1 * np.clip((u - 0.85) / 0.15, 0, 1) ** 2)
    bow = np.sin(u * np.pi) * 0.015 * L
    S.sweep([P(bow[k] + lean * 0.04 * u[k] ** 2, 0.04 + u[k] * L, 0) for k in range(40)], rad, SQUID, var=rg.uniform(-0.3, 0.3), step=0.2)
    # the head, a little out of the mantle, its two big eyes
    hy = 0.04 + L * 1.03; hx = lean * 0.04
    S.ellip(P(hx, hy + 0.05 * L, 0), (0.088 * L, 0.105 * L, 0.085 * L), SQUID, R, var=0.25)
    for sg in (-1, 1):
        S.sphere(P(hx + sg * 0.068 * L, hy + 0.05 * L, 0.045 * L), 0.04 * L, SQUID, var=0.6); S.sphere(P(hx + sg * 0.074 * L, hy + 0.05 * L, 0.058 * L), 0.03 * L, SQEYE)
    # eight arms, limp, fanned a little apart, their tips curling; two tentacles longer, their clubs
    ay = hy + 0.13 * L
    for k in range(8):
        f = (k - 3.5) / 3.5; al = L * rg.uniform(0.46, 0.62); zz = np.cos(k * 2.1) * 0.035 * L
        sway = lean * 0.1 + rg.uniform(-0.03, 0.03); curl = rg.uniform(-1, 1) * 0.07 * L
        v = np.linspace(0, 1, 18)
        pts = [P(hx + f * 0.06 * L + (f * 0.11 * L + sway * L) * q ** 1.4 + curl * q ** 4, ay + al * q - abs(curl) * 0.5 * q ** 6, zz * (1 + q)) for q in v]
        S.sweep(pts, L * (0.03 * (1 - v) ** 0.9 + 0.005), SQUID, var=rg.uniform(-0.3, 0.3), step=0.25)
    for sg in (-1, 1):
        al = L * rg.uniform(0.82, 0.98); v = np.linspace(0, 1, 22); sw = lean * 0.14 + rg.uniform(-0.04, 0.04)
        pts = [P(hx + sg * 0.03 * L + (sg * 0.07 * L + sw * L) * q ** 1.3, ay + al * q, 0.04 * L) for q in v]
        S.sweep(pts, L * (0.013 - 0.005 * v + 0.017 * np.exp(-((v - 0.86) / 0.1) ** 2)), SQUID, var=-0.2, step=0.25)


# ============================================================ the scene
def build(S, hung=True):
    rg = S.rng
    AX = np.array([1.0, 0, 0]); UP = np.array([0, 1.0, 0]); FR = np.array([0, 0, 1.0])
    HY, HR, HX0, HX1 = 3.0, 1.75, -4.2, 3.6                       # the hull's axis height, radius, ends
    info = {}

    # ---------------- the hull
    S.cyl(((HX0 + HX1) / 2, HY, 0), AX, HR, (HX1 - HX0) / 2, HULL, caps=False)
    S.ellip((HX0, HY, 0), (0.78, HR, HR), HULL); S.ellip((HX1, HY, 0), (0.7, HR, HR), HULL)
    for xr in (-3.35, -0.75, 1.9, HX0 + 0.03, HX1 - 0.03):       # ring stiffeners, and the seams where the dished ends are welded on
        big = abs(xr - HX0) > 0.1 and abs(xr - HX1) > 0.1
        if big:
            S.cyl((xr, HY, 0), AX, HR + 0.065, 0.04, STEEL, var=rg.uniform(-0.2, 0.2)); S.cyl((xr, HY, 0), AX, HR + 0.02, 0.1, STEEL, caps=False, var=0.1)
            for sg in (-1, 1):
                for f in np.arange(-80, 100, 7.5):
                    a = np.radians(f + rg.uniform(-0.8, 0.8)); S.sphere((xr + sg * 0.075, HY + (HR + 0.022) * np.sin(a), (HR + 0.022) * np.cos(a)), 0.02, BOLT)
        else:
            f = np.radians(np.arange(-95, 96, 1.2)); S.sweep(np.stack([xr + rg.uniform(-0.006, 0.006, len(f)), HY + (HR + 0.004) * np.sin(f), (HR + 0.004) * np.cos(f)], -1), 0.018 + rg.uniform(0, 0.01, len(f)), WELD)
    # the long seams, one to a bay, each at its own height (plates were never lined up)
    for (xa, xb, ang) in ((HX0, -3.4, 38), (-3.3, -0.8, 57), (-0.7, 1.85, 31), (1.95, HX1, 49)):
        xs = np.arange(xa + 0.03, xb - 0.02, 0.012); a = np.radians(ang) + ndimage.gaussian_filter1d(rg.standard_normal(len(xs)), 12) * 0.02
        S.sweep(np.stack([xs, HY + (HR + 0.003) * np.sin(a), (HR + 0.003) * np.cos(a)], -1), 0.012 + rg.uniform(0, 0.008, len(xs)), WELD)

    # plates patched on, their edges never square, a lumpy bead all round
    def patch(xa, xb, a0, a1, m, lift=0.022, seed=0):
        r2 = np.random.default_rng(seed); ph = r2.uniform(0, 6.28, 6)
        def edge(v, k): return 0.05 * np.sin(v * 2.3 + ph[k]) + 0.02 * np.sin(v * 6.1 + ph[k + 1]) + 0.008 * np.sin(v * 17 + ph[k])
        def msk(sax, n, P):
            x = P[..., 0]; an = np.degrees(np.arctan2(n[..., 1], n[..., 2]))
            return (x > xa + edge(an * 0.06, 0)) & (x < xb + edge(an * 0.06, 2)) & (an > a0 + edge(x * 2, 1) * 40) & (an < a1 + edge(x * 2, 3) * 40)
        S.cyl(((xa + xb) / 2, HY, 0), AX, HR, (xb - xa) / 2 + 0.08, m, caps=False, mask=msk, lift=lift, var=r2.uniform(-0.2, 0.2))
        pts = []
        for an in np.arange(a0, a1, 0.7): pts.append((xa + edge(an * 0.06, 0), an))
        for x in np.arange(xa, xb, 0.012): pts.append((x, a1 + edge(x * 2, 3) * 40))
        for an in np.arange(a1, a0, -0.7): pts.append((xb + edge(an * 0.06, 2), an))
        for x in np.arange(xb, xa, -0.012): pts.append((x, a0 + edge(x * 2, 1) * 40))
        pts = np.array(pts); a = np.radians(pts[:, 1]); rr = HR + lift * 0.6
        S.sweep(np.stack([pts[:, 0], HY + rr * np.sin(a), rr * np.cos(a)], -1), 0.017 + r2.uniform(0, 0.013, len(pts)), WELD, var=0.2)
    patch(2.2, 3.42, -33, 19, P_SLATE, seed=1); patch(-0.52, 0.2, -58, -14, P_OXIDE, seed=2); patch(-1.52, -0.98, 33, 66, P_NEW, seed=3)
    patch(-1.5, -0.95, -80, -48, P_NEW, lift=0.018, seed=4)

    # the two portholes: a thick flange, its bolts, the glass (the game's light is laid on it); bars welded over the west one
    info['ports'] = []
    for k, px in enumerate((-2.0, 0.8)):
        an = np.radians(9.9); n = np.array([0, np.sin(an), np.cos(an)]); c = np.array([px, HY, 0]) + n * (HR + 0.02); t1 = AX; t2 = np.cross(n, t1)
        S.cyl(c, n, 0.45, 0.065, STEEL, var=0.25); S.cyl(c + n * 0.03, n, 0.33, 0.07, DARK); S.cyl(c + n * 0.035, n, 0.275, 0.07, GLASS)
        for j in range(10):
            f = 2 * np.pi * (j + 0.3 * k) / 10; bp = c + 0.39 * (np.cos(f) * t1 + np.sin(f) * t2) + n * 0.065
            S.cyl(bp, n, 0.034, 0.02, BOLT, var=rg.uniform(-0.3, 0.3)); S.sphere(bp + n * 0.02, 0.02, BOLT)
        if k == 0:
            for dx in (-0.12, 0.1): S.sweep([c + t1 * dx + t2 * 0.43 + n * 0.07, c + t1 * (dx + 0.01) + n * 0.15, c + t1 * dx - t2 * 0.43 + n * 0.07], 0.019, STEEL, var=-0.3)
            for dx in (-0.12, 0.1):
                for sg in (-1, 1): S.sphere(c + t1 * dx + t2 * 0.43 * sg + n * 0.07, 0.035, WELD)
        info['ports'].append([round(float(c[0]), 3), round(float(c[1]), 3), 0.275])

    # rungs welded up the side to the cupola, each a bent bar, no two quite alike
    for f in np.arange(-34, 80, 9.6):
        a = np.radians(f + rg.uniform(-0.8, 0.8)); nn = np.array([0, np.sin(a), np.cos(a)]); xa, xb = -2.97 + rg.uniform(-0.02, 0.02), -2.5 + rg.uniform(-0.02, 0.02)
        pa, pb = np.array([xa, HY, 0]) + nn * HR, np.array([xb, HY, 0]) + nn * HR
        S.sweep([pa, pa + nn * 0.1, pa + nn * 0.125 + [0.04, 0, 0], pb + nn * 0.125 - [0.04, 0, 0], pb + nn * 0.1, pb], 0.016, PIPE, var=rg.uniform(-0.3, 0.3)); S.sphere(pa, 0.03, WELD); S.sphere(pb, 0.03, WELD)
    # a pipe run along the shoulder: in through the hull at its west end, clamped down, a gate valve, away over the east dome
    a = np.radians(62); nn = np.array([0, np.sin(a), np.cos(a)]); rr = HR + 0.085
    run = [np.array([-0.3, HY, 0]) + nn * (HR - 0.03), np.array([-0.3, HY, 0]) + nn * rr, np.array([-0.18, HY, 0]) + nn * (rr + 0.02)]
    run += [np.array([x, HY, 0]) + nn * (rr + 0.012 * np.sin(x * 2.3)) for x in np.arange(0.0, 3.3, 0.1)]
    a2 = np.radians(40); run += [np.array([3.75, HY + 1.35, 1.05]), np.array([4.05, HY + 1.02, 0.95]), np.array([4.15, HY + 0.9, 0.75])]
    S.sweep(np.array(run), 0.045, PIPE, var=0.1, step=0.25)
    for x in (0.25, 1.55, 2.75): S.box(np.array([x, HY, 0]) + nn * (rr - 0.02), (0.03, 0.075, 0.075), STEEL, rot(pitch=-(np.pi / 2 - a)), bev=0.012, var=-0.2)
    vc = np.array([0.95, HY, 0]) + nn * rr; S.cyl(vc, AX, 0.075, 0.1, STEEL, var=0.2); S.tube(vc, vc + nn * 0.22, 0.02, STEEL); S.ring(vc + nn * 0.23, nn, 0.1, 0.016, STEEL, var=0.3)
    for sg in (-1, 1): S.cyl(vc + AX * sg * 0.11, AX, 0.085, 0.015, STEEL)
    # the cupola hatch on the crown, its lid and wheel
    S.cyl((-2.72, HY + HR + 0.12, 0), UP, 0.4, 0.2, STEEL, var=0.1); S.cyl((-2.72, HY + HR + 0.3, 0), UP, 0.47, 0.035, STEEL, var=-0.1)
    for f in np.arange(0, 180.1, 22.5): S.sphere((-2.72 + 0.43 * np.cos(np.radians(f)), HY + HR + 0.34, 0.43 * np.sin(np.radians(f))), 0.022, BOLT)
    S.ellip((-2.72, HY + HR + 0.335, 0), (0.36, 0.1, 0.36), DARK); S.cyl((-2.72, HY + HR + 0.46, 0), UP, 0.03, 0.05, STEEL)
    S.ring((-2.72, HY + HR + 0.5, 0), UP, 0.17, 0.02, STEEL)
    for f in (0.3, 1.87, 3.44, 5.0): S.tube((-2.72, HY + HR + 0.5, 0), (-2.72 + 0.17 * np.cos(f), HY + HR + 0.5, 0.17 * np.sin(f)), 0.013, STEEL)
    # the vent: a pipe out of the roof, an elbow, a rain cap that was a tin
    S.sweep([(-1.72, HY + 1.5, -0.35), (-1.72, HY + 2.3, -0.35), (-1.74, HY + 2.56, -0.34), (-1.84, HY + 2.7, -0.32), (-2.06, HY + 2.76, -0.3)], 0.08, PIPE, var=-0.2, step=0.2)
    S.cyl((-1.72, HY + 1.72, -0.35), UP, 0.13, 0.03, STEEL); S.cyl((-2.08, HY + 2.76, -0.3), AX, 0.095, 0.028, STEEL, var=0.2)
    info['vent'] = [-2.14, round(HY + 2.78, 3)]

    trophy(S, HY, HR)

    # ---------------- the cribbing and saddles it lies on, and the chains that hold it to the rock
    def timber_x(cx, cy, cz, half, t=0.14, seed=0):          # a baulk lying along x
        r2 = np.random.default_rng(seed); S.box((cx, cy, cz), (half, t, t), TIMBER, rot(roll=r2.uniform(-0.012, 0.012)), bev=0.035, var=r2.uniform(-0.5, 0.5), warp=0.8)
    def timber_z(cx, cy, t=0.14, seed=0):                    # one lying toward the viewer: its end grain
        r2 = np.random.default_rng(seed); S.box((cx, cy, 0), (t, t, 1.25 + r2.uniform(-0.1, 0.12)), ENDG, rot(roll=r2.uniform(-0.03, 0.03)), bev=0.04, var=r2.uniform(-0.5, 0.5), warp=0.8)
    def sad(sax, n, P): return n[..., 1] < -0.52
    for i, cx in enumerate((-3.25, -0.15, 2.8)):
        S.cyl((cx, HY, 0), AX, HR, 0.2, STEEL, caps=False, mask=sad, lift=0.035, var=-0.25)   # the strap under the belly
        if i == 1:                                           # the middle one is a welded trestle off some slipway: splayed legs, a tie, pads
            S.box((cx, 1.07, 0.3), (0.55, 0.1, 0.9), STEEL, bev=0.02, var=-0.5)
            for sg in (-1, 1):
                S.tube((cx + sg * 0.36, 1.0, 0.75), (cx + sg * 0.9, -0.52, 0.8), 0.075, PIPE, var=rg.uniform(-0.3, 0.2)); S.tube((cx + sg * 0.3, 1.0, -0.4), (cx + sg * 0.75, -0.52, -0.6), 0.075, PIPE, var=-0.4); S.box((cx + sg * 0.9, -0.5, 0.8), (0.24, 0.05, 0.2), STEEL, bev=0.012, var=-0.5)
                S.box((cx + sg * 0.34, 0.84, 0.8), (0.13, 0.12, 0.012), STEEL, rot(roll=sg * 0.34), bev=0.008, var=-0.4)   # gussets
            S.tube((cx - 0.72, 0.02, 0.8), (cx + 0.73, 0.05, 0.8), 0.04, PIPE, var=-0.2)
            S.tube((cx - 0.5, 0.75, 0.84), (cx + 0.74, -0.3, 0.84), 0.028, PIPE, var=0.1)
            continue
        tops = (0.82, 0.54, 0.26, -0.02, -0.3)
        for lay, cy in enumerate(tops[::-1]):
            if lay % 2 == 0:
                timber_x(cx + rg.uniform(-0.08, 0.08), cy, 1.02, 0.84 + rg.uniform(-0.1, 0.14), seed=i * 10 + lay); timber_x(cx, cy, -0.9, 0.9, seed=i * 10 + lay + 5)
            else:
                for dx in ((-0.55, 0.02, 0.57) if i == 0 else (-0.5, 0.52)): timber_z(cx + dx + rg.uniform(-0.05, 0.05), cy, seed=i * 10 + lay + 20 + int(dx * 10))
        S.box((cx, 1.01, 0), (0.62, 0.05, 1.3), STEEL, bev=0.015, var=-0.2)             # the saddle's foot plate
        for sg in (-1, 1): S.box((cx + sg * 0.46, 1.12, 0.95), (0.11, 0.06, 0.12), TIMBER, rot(roll=sg * 0.22), bev=0.02, var=0.3, warp=0.8)   # wedges driven in
    for cx, gx in ((-3.82, -3.6), (2.34, 2.5)):
        f = np.radians(np.arange(118, -52, -3.0)); r = HR + 0.03
        over = np.stack([np.full(len(f), cx), HY + r * np.sin(f), r * np.cos(f)], -1)
        S.chain(np.vstack([over, sag(over[-1], (gx, 0.36, 2.15), 0.03, 8)[1:]]))
        S.tube((gx - 0.01, 0.36, 2.15), (gx, -0.02, 2.2), 0.03, STEEL); S.ring((gx - 0.01, 0.4, 2.15), FR, 0.055, 0.017, STEEL)   # the bottle screw
        S.tube((gx, -0.02, 2.2), (gx + 0.02, -0.5, 2.22), 0.022, STEEL, var=-0.3); S.ring((gx, -0.06, 2.2), AX, 0.06, 0.018, STEEL)

    # ---------------- the bell: an old observation sphere welded on by a neck
    BC = np.array([-6.2, 2.5, 0.1]); BR = 1.2
    S.sphere(BC, BR, BELL)
    S.cyl((-5.0, 2.78, 0.05), AX, 0.52, 0.42, STEEL, caps=False, var=0.1); S.cyl((-4.92, 2.78, 0.05), AX, 0.68, 0.045, STEEL, var=-0.1)
    for f in np.arange(-85, 90, 15):
        a = np.radians(f + 4); S.sphere((-4.865, 2.78 + 0.6 * np.sin(a), 0.05 + 0.6 * np.cos(a)), 0.03, BOLT)
    f = np.radians(np.arange(-100, 101, 1.5)); S.sweep(np.stack([np.full(len(f), -5.33) + 0.06 * (1 - np.cos(f)), 2.78 + 0.53 * np.sin(f), 0.05 + 0.53 * np.cos(f)], -1), 0.02 + rg.uniform(0, 0.012, len(f)), WELD)
    S.cyl(BC, UP, BR + 0.055, 0.045, STEEL, var=-0.15)                                  # the bolted equator
    for f in np.arange(-86, 87, 6.5):
        a = np.radians(f)
        for sg in (-1, 1): S.sphere(BC + np.array([(BR + 0.025) * np.sin(a), sg * 0.07, (BR + 0.025) * np.cos(a)]), 0.021, BOLT)
    n = unit([-0.36, 0.3, 0.88]); c = BC + n * (BR - 0.01); t1 = unit(np.cross(UP, n)); t2 = np.cross(n, t1)        # its window, dead
    S.cyl(c, n, 0.36, 0.06, STEEL, var=0.2); S.cyl(c + n * 0.02, n, 0.25, 0.065, DARK); S.cyl(c + n * 0.025, n, 0.21, 0.065, DEADGL)
    for j in range(8):
        f2 = 2 * np.pi * (j + 0.5) / 8; bp = c + 0.305 * (np.cos(f2) * t1 + np.sin(f2) * t2) + n * 0.06; S.cyl(bp, n, 0.03, 0.018, BOLT); S.sphere(bp + n * 0.018, 0.018, BOLT)
    S.box(BC + [0, BR + 0.1, 0], (0.035, 0.16, 0.16), STEEL, bev=0.02); S.ring(BC + [0, BR + 0.25, 0], AX, 0.075, 0.024, STEEL)   # the lifting lug, its shackle
    for (dx, dz) in ((-0.78, 0.55), (0.7, 0.6), (-0.05, -0.9)):                         # three pipe legs, pads in the silt
        top = BC + [dx * 0.9, -BR * 0.72, dz * 0.9]; foot = np.array([BC[0] + dx * 1.45, -0.5, 0.1 + dz * 1.4])
        S.tube(top, foot, 0.062, PIPE, var=-0.1); S.cyl(top + unit(top - BC) * 0.02, unit(top - BC), 0.14, 0.025, STEEL)
        S.sweep([top + (foot - top) * 0.55, BC + [0, -BR - 0.05, 0.0]], 0.03, PIPE, var=-0.3)
    info['bell'] = [float(BC[0]), float(BC[1]), BR]

    # the net thrown over it: knotted diamond mesh, drawn to the lug, hugging the crown, hanging off the shoulders in folds
    NU, NV = 46, 26
    def netp(i, j):
        lon = np.radians(-118 + 236 * i / NU + 2.5 * np.sin(j * 1.3 + i)); v = j / NV
        fold = 0.07 * np.sin(i * 1.55 + 0.6 * np.sin(i * 0.37)) + 0.03 * np.sin(i * 3.1 + j * 0.2)
        if v < 0.5:                                         # on the sphere: from near the pole down to a little under the equator
            lat = np.radians(78 - (78 + 14) * (v / 0.5)); r = BR + 0.02 + fold * 0.25 * (v / 0.5) ** 2
            return BC + [r * np.cos(lat) * np.sin(lon), r * np.sin(lat), r * np.cos(lat) * np.cos(lon)]
        lat = np.radians(-14); r = BR + 0.02 + fold * 0.25; q = (v - 0.5) / 0.5
        hang = (0.95 + 0.25 * np.sin(i * 0.5 + 1)) * q; rr = r * np.cos(lat) * (1 + fold * 1.1 * q - 0.1 * q * q)
        return BC + [rr * np.sin(lon) + 0.02 * np.sin(j + i), r * np.sin(lat) - hang, rr * np.cos(lon)]
    for i in range(NU):
        for j in range(NV):
            if (i + j) % 2: continue
            p = netp(i, j)
            if p[2] < BC[2] - 0.2: continue                 # the far side is behind the sphere
            for di in (-1, 1):
                if 0 <= i + di <= NU and j + 1 <= NV: S.tube(p, netp(i + di, j + 1), 0.0085, TWINE, var=rg.uniform(-0.4, 0.4), warp=0.5)
            S.sphere(p, 0.014, TWINE, var=-0.3)             # the knot
    for i in range(0, NU + 1, 2):                           # drawn together at the lug
        p = netp(i, 0)
        if p[2] > BC[2] - 0.2: S.tube(p, BC + [0, BR + 0.2, 0.05], 0.008, TWINE)
    for i in (3, 9, 16, 24, 31, 38, 43):                    # its floats, on short cords off the foot rope
        p = netp(i, NV)
        if p[2] < BC[2] - 0.1: continue
        dl = rg.uniform(0.1, 0.24); S.tube(p, p - [0, dl, 0], 0.008, TWINE); S.ellip(p - [0, dl + 0.085, 0], (0.075, 0.1, 0.075), FLOAT_A if i % 3 else FLOAT_B, var=rg.uniform(-0.3, 0.3))
    S.sweep([netp(i, NV) for i in range(NU + 1) if netp(i, NV)[2] > BC[2] - 0.2], 0.015, ROPE)

    # ---------------- the drying rack
    def pipe(pts, r, var=0.0): S.sweep(bezier(pts, 40), r, PIPE, var=var, step=0.25)
    PW = np.array([-10.45, 4.72, 0.3]); PE = np.array([-7.5, 4.62, 0.3])
    pipe([(-10.55, -0.55, 0.3), (-10.62, 1.6, 0.3), (-10.38, 3.2, 0.3), PW], 0.07, -0.15)
    pipe([(-7.42, -0.55, 0.3), (-7.4, 1.4, 0.3), (-7.6, 3.1, 0.3), PE], 0.062, 0.1)
    for p, r in ((PW, 0.07), (PE, 0.062)): S.cyl(p + [0, -0.3, 0], UP, r + 0.02, 0.035, STEEL, var=0.3); S.ring(p + [0, -0.06, 0.0], FR, 0.05, 0.016, STEEL)
    S.cyl((-10.55, 2.0, 0.3), UP, 0.085, 0.07, STEEL, var=0.3)                           # a coupling where two lengths were screwed together
    S.chain(sag(PW + [0, -0.08, 0], (-11.25, -0.5, 0.45), 0.25, 30))                     # the guy
    S.chain(sag(PE + [0, -0.3, 0], (-6.95, -0.5, 1.3), 0.12, 24), link=0.11, wire=0.016)
    line = sag(PW + [0, -0.06, 0], PE + [0, -0.06, 0], 0.2, 60); S.sweep(line, 0.011, WIRE)
    S.sweep(sag(PE + [0, -0.06, 0], BC + [0, BR + 0.27, 0], 0.14, 30), 0.011, WIRE)
    def line_y(x): return float(np.interp(x, line[:, 0], line[:, 1]))
    info['hooks'] = []
    for k, (x, L, yaw, lean) in enumerate(((-10.0, 0.86, 0.35, 0.25), (-9.42, 1.22, -0.2, -0.1), (-8.9, 0.72, 0.6, 0.45), (-8.42, 1.02, -0.45, -0.3), (-7.92, 0.8, 0.15, 0.15))):
        top = (x, line_y(x) - 0.135, 0.3); info['hooks'].append([x, round(top[1] + 0.13, 3), L, yaw, lean])
        if hung: squid(S, top, L, yaw, lean, seed=k)
    # the lamp on the west post: an arm, a caged head turned down on the catch
    S.sweep(bezier([PW + [0, -0.5, 0], PW + [0.02, 0.45, 0.05], PW + [0.35, 0.5, 0.15], PW + [0.5, 0.22, 0.2]], 20), 0.028, PIPE, var=-0.2)
    info['lamps'] = [lamp_head(S, PW + [0.5, 0.2, 0.2], unit([0.55, -0.8, 0.25]))]
    # under the catch: a drum cut down for a tub, a grapnel against the post, a tyre lying by the east post
    S.cyl((-9.0, -0.02, 0.5), UP, 0.46, 0.42, TUB, caps=False, var=0.1); S.ring((-9.0, 0.4, 0.5), UP, 0.46, 0.022, TUB, var=0.3)
    for yy in (0.13, -0.12): S.ring((-9.0, yy, 0.5), UP, 0.467, 0.016, TUB, var=-0.2, a0=0, a1=2 * np.pi)
    gp = np.array([-10.2, -0.4, 0.75])
    S.tube(gp, gp + [-0.2, 1.5, -0.3], 0.03, CHAIN, var=-0.2); S.ring(gp + [-0.2, 1.56, -0.3], FR, 0.07, 0.018, CHAIN)
    for f in (0.3, 1.9, 3.5, 5.0):
        d = np.array([np.cos(f) * 0.9, 0, np.sin(f)]); S.sweep(bezier([gp + [0, 0.05, 0], gp + d * 0.3 + [0, -0.12, 0], gp + d * 0.42 + [0, 0.1, 0], gp + d * 0.4 + [0, 0.3, 0]], 14), np.linspace(0.03, 0.012, 14), CHAIN, var=-0.2)
    S.ellip((-6.95, -0.2, 1.05), (0.44, 0.16, 0.44), TYRE, cut=lambda P: (P[..., 0] + 6.95) ** 2 + (P[..., 2] - 1.05) ** 2 > 0.2 ** 2)

    # ---------------- the sign: four planks on two pipe posts, a gooseneck lamp over it
    top = HY + HR
    for x in (-0.85, 2.28):
        S.tube((x, top - 0.25, 0.0), (x + rg.uniform(-0.02, 0.02), top + 1.12, 0.0), 0.05, PIPE, var=-0.2); S.cyl((x, top - 0.02, 0), UP, 0.12, 0.025, STEEL)
        S.sweep([(x, top + 0.6, 0.0), (x + (0.45 if x < 0 else -0.45), top - 0.05, -0.5)], 0.028, PIPE, var=-0.3)   # its stay, back to the crown
    SB = dict(x0=-1.3, x1=3.3, y0=top + 0.24, y1=top + 1.06, z=0.1); ph = (SB['y1'] - SB['y0']) / 3
    for k in range(3):
        xa = SB['x0'] + rg.uniform(-0.09, 0.06); xb = SB['x1'] + rg.uniform(-0.07, 0.11); cy = SB['y0'] + ph * (k + 0.5)
        S.box(((xa + xb) / 2, cy, SB['z']), ((xb - xa) / 2, ph / 2 - 0.007, 0.022), BOARD, rot(roll=rg.uniform(-0.004, 0.004)), bev=0.012, var=rg.uniform(-0.5, 0.5), warp=0.8)
        for x in (-0.85, 2.28): S.sphere((x + rg.uniform(-0.015, 0.015), cy + rg.uniform(-0.03, 0.03), SB['z'] + 0.025), 0.022, BOLT)
    info['sign'] = SB
    gn = bezier([(2.28, top + 1.1, 0.0), (2.3, top + 1.62, 0.05), (1.8, top + 1.8, 0.3), (1.25, top + 1.62, 0.42)], 30); S.sweep(gn, 0.026, PIPE, var=-0.2)
    info['lamps'].append(lamp_head(S, gn[-1], unit([-0.42, -0.84, -0.2])))

    # ---------------- the airlock: a trunk turned toward the viewer, its flange, hatch, wheel
    TH = np.radians(28); A = unit([np.cos(TH), 0, np.sin(TH)]); U = UP; V = unit(np.cross(A, U))
    if V[0] > 0: V = -V
    t0 = np.array([3.78, HY, 0.2]); TL = 0.95; tc = t0 + A * TL; TR = 0.95
    S.cyl(tc, A, TR, TL, HULL, caps=False)
    for k in (-0.45, 0.35): S.cyl(tc + A * k, A, TR + 0.04, 0.035, STEEL, caps=False, var=0.1)
    f = np.radians(np.arange(0, 360, 2.0)); S.sweep(tc[None] + A[None] * TL + TR * (np.cos(f)[:, None] * U + np.sin(f)[:, None] * V), 0.03 + rg.uniform(0, 0.012, len(f)), WELD)
    fc = tc + A * (TL + 0.075); S.cyl(fc, A, 1.2, 0.075, STEEL, var=-0.05); face = fc + A * 0.075
    for k in range(16):
        f = 2 * np.pi * (k + 0.5) / 16; bp = face + 1.07 * (np.cos(f) * U + np.sin(f) * V)
        S.cyl(bp + A * 0.02, A, 0.052, 0.024, BOLT, var=rg.uniform(-0.3, 0.3)); S.sphere(bp + A * 0.048, 0.032, BOLT)
    S.ring(face + A * 0.01, A, 0.84, 0.042, RUBBER)
    hc = face + A * 0.06; S.cyl(hc, A, 0.8, 0.05, DARK); hf = hc + A * 0.05
    S.ring(hf + A * 0.005, A, 0.72, 0.024, DARK)
    S.ellip(hf, (0.5, 0.5, 0.07), DARK, np.stack([U, V, A], -1), var=0.2)                # the hatch is dished
    S.cyl(hf - V * 0.78 + A * 0.03, U, 0.075, 0.24, STEEL); S.cyl(hf - V * 0.6 + A * 0.03, V, 0.05, 0.14, STEEL, var=0.2)   # the hinge, on the hull side
    for f in (0.25, 0.75, 1.25, 1.75):
        d = np.cos(np.pi * f) * U + np.sin(np.pi * f) * V; S.cyl(face + d * 0.9 + A * 0.05, d, 0.036, 0.11, STEEL); S.sphere(face + d * 0.99 + A * 0.05, 0.05, STEEL, var=0.3)
    S.cyl(hf + A * 0.1, A, 0.045, 0.1, P_NEW); wc = hf + A * 0.2; S.ring(wc, A, 0.33, 0.034, P_NEW, var=0.2)
    for f in (0, 0.5, 1, 1.5):
        d = np.cos(np.pi * f + 0.5) * U + np.sin(np.pi * f + 0.5) * V; S.tube(wc, wc + d * 0.33, 0.022, P_NEW, var=0.2)
    S.sphere(wc, 0.06, P_NEW)
    info['hatch'] = [round(float(wc[0]), 3), round(float(wc[1]), 3)]
    # a prop under the trunk, a brace back to the hull
    pt = tc + A * 0.5 - U * TR; S.tube(pt + [0, 0.05, 0], pt + [0.08, -TR - 2.6, 0.1], 0.065, PIPE, var=-0.2); S.cyl(pt + [0, -0.03, 0], UP, 0.16, 0.03, STEEL)
    S.sweep([pt + [0.04, -1.3, 0.05], (3.3, 1.75, 0.6)], 0.035, PIPE, var=-0.3)
    # the lamp over the hatch, on its stalk off the trunk
    lt = tc + A * 0.55 + U * TR; S.sweep(bezier([lt, lt + [0.0, 0.5, 0.05], lt + [0.2, 0.72, 0.15], lt + [0.42, 0.62, 0.25]], 20), 0.028, PIPE, var=-0.2)
    info['lamps'].append(lamp_head(S, lt + [0.42, 0.6, 0.25], unit([0.5, -0.8, 0.33])))
    # a tyre fender on its chain, against the hull's east shoulder
    an = np.radians(-28); tn = np.array([0, np.sin(an), np.cos(an)]); tcn = np.array([2.95, HY, 0]) + tn * (HR + 0.15)
    Rt = np.stack([AX, np.cross(tn, AX), tn], -1)
    S.ellip(tcn, (0.43, 0.43, 0.15), TYRE, Rt, cut=lambda P: (((P - tcn) @ AX) ** 2 + ((P - tcn) @ np.cross(tn, AX)) ** 2) > 0.215 ** 2)
    S.ring(tcn - tn * 0.02, tn, 0.235, 0.07, TYRE, var=0.2)
    f = np.radians(np.arange(47, -15, -3.0)); S.chain(np.stack([np.full(len(f), 2.95), HY + (HR + 0.03) * np.sin(f), (HR + 0.03) * np.cos(f)], -1), link=0.1, wire=0.015)
    S.box((2.95, HY + (HR + 0.03) * np.sin(np.radians(49)), (HR + 0.03) * np.cos(np.radians(49))), (0.03, 0.07, 0.07), STEEL, rot(pitch=-np.radians(41)), bev=0.01)

    # ---------------- the yard: the gun rack, the crates, the floats
    gx0, gx1, gz = 6.75, 8.22, 0.55
    for x in (gx0, gx1): S.tube((x, -0.55, gz), (x + rg.uniform(-0.015, 0.015), 2.0, gz), 0.045, PIPE, var=-0.1)
    xb0 = gx0 + 0.05
    while xb0 < gx1 - 0.08:                                  # the back board: bleached planks, no two a width or a length
        wv = min(rg.uniform(0.17, 0.26), gx1 - 0.04 - xb0); S.box((xb0 + wv / 2, 1.18 + rg.uniform(-0.04, 0.04), gz + 0.04), (wv / 2 - 0.006, 0.7 + rg.uniform(-0.05, 0.06), 0.016), PALEWD, rot(roll=rg.uniform(-0.006, 0.006)), bev=0.012, var=rg.uniform(-0.5, 0.5), warp=0.8); xb0 += wv
    for yy in (0.62, 1.72): S.tube((gx0 - 0.06, yy, gz), (gx1 + 0.08, yy + rg.uniform(-0.02, 0.02), gz), 0.03, PIPE, var=0.1)
    S.sweep([(gx0, 1.6, gz), (gx0 + 0.02, 0.9, gz - 0.7), (gx0, -0.5, gz - 1.0)], 0.03, PIPE, var=-0.3)
    for k, x in enumerate((7.0, 7.33, 7.66, 7.98)): band_gun(S, (x + rg.uniform(-0.02, 0.02), 0.6 + rg.uniform(-0.03, 0.03), gz + 0.085), rg.uniform(-0.04, 0.04), k)
    ys = bezier([(gx1, 1.95, gz), (gx1 + 0.02, 2.6, gz + 0.05), (gx1 - 0.3, 2.9, gz + 0.15), (gx1 - 0.55, 2.68, gz + 0.22)], 20); S.sweep(ys, 0.026, PIPE, var=-0.2)
    info['lamps'].append(lamp_head(S, ys[-1], unit([-0.45, -0.85, 0.2])))
    for (xa, xb, zz) in ((8.5, 8.3, 0.74), (8.66, 8.38, 0.68)):                          # two pole spears leaned on its end
        a, b = np.array([xa, -0.5, zz]), np.array([xb, 2.5 if xa < 8.6 else 2.25, gz + 0.1]); S.tube(a, b, 0.018, WIRE, var=-0.2)
        d = unit(b - a); sd = unit(np.cross(d, FR)); S.sweep([b, b + d * 0.2], [0.016, 0.004], WIRE); S.sweep([b + d * 0.12, b + d * 0.03 + sd * 0.045], [0.004, 0.011], WIRE)
    def crate(cx, cy, cz, hx, hy, hz, seed):
        r2 = np.random.default_rng(seed); n = max(3, int(round(hy * 2 / 0.19))); ph2 = hy * 2 / n; rl = r2.uniform(-0.012, 0.012)
        S.box((cx, cy, cz - 0.02), (hx - 0.02, hy - 0.01, hz - 0.01), ENDG, rot(roll=rl), bev=0.01, var=-1.5, warp=0.3)        # the dark inside, seen through the gaps
        for k in range(n): S.box((cx + r2.uniform(-0.012, 0.012), cy - hy + ph2 * (k + 0.5), cz), (hx + r2.uniform(-0.012, 0.012), ph2 / 2 - r2.uniform(0.003, 0.008), hz), TIMBER, rot(roll=rl + r2.uniform(-0.006, 0.006)), bev=0.014, var=r2.uniform(-0.55, 0.55), warp=0.3)
        for sg in (-1, 1): S.box((cx + sg * (hx - 0.075), cy, cz + hz + 0.012), (0.06, hy + 0.01, 0.016), TIMBER, rot(roll=rl), bev=0.01, var=r2.uniform(-0.2, 0.5), warp=0.3)
        S.box((cx, cy + hy + 0.016, cz), (hx + 0.03, 0.018, hz + 0.03), TIMBER, rot(roll=rl), bev=0.01, var=r2.uniform(-0.2, 0.4), warp=0.3)
    crate(9.12, 0.14, 0.35, 0.58, 0.5, 0.5, 1); crate(10.2, 0.0, 0.25, 0.46, 0.43, 0.45, 2); crate(9.02, 1.02, 0.35, 0.43, 0.34, 0.4, 3)
    S.box((10.18, 0.6, 0.27), (0.4, 0.13, 0.3), TUB, bev=0.03, var=0.2); S.box((10.18, 0.735, 0.27), (0.43, 0.02, 0.33), TUB, bev=0.015, var=0.4)   # the fish box
    for k in range(4): S.ring((8.98 + 0.01 * k, 1.42 + k * 0.058, 0.35), UP, 0.2 - 0.012 * (k % 2), 0.031, ROPE, var=rg.uniform(-0.3, 0.3))   # a coil of line
    S.sweep(bezier([(9.17, 1.44, 0.4), (9.3, 1.5, 0.75), (9.42, 1.2, 0.8), (9.4, 0.75, 0.86)], 20), 0.028, ROPE)
    for (x, y, z, r, m) in ((10.78, -0.12, 0.5, 0.2, FLOAT_A), (10.6, -0.16, 0.95, 0.17, FLOAT_B), (10.88, 0.14, 0.72, 0.15, FLOAT_A)):
        S.sphere((x, y, z), r, m, var=rg.uniform(-0.2, 0.2)); S.box((x, y + r, z), (0.02, 0.04, 0.05), STEEL, bev=0.01); S.ring((x, y + r + 0.05, z), FR, 0.035, 0.012, STEEL)
    squid_slumped(S, (10.05, 0.78, 0.5))

    # ---------------- growth, in colonies on the things it grows on
    colony(S, (-3.95, HY + HR * 0.93, 0.35), 0.55, 9, 1, whips=3)          # the hull's west crown
    colony(S, (-4.55, HY + HR * 0.55, 0.9), 0.3, 5, 2, whips=0)
    colony(S, (-10.5, -0.2, 0.5), 0.4, 7, 3, whips=2, ground=True)         # the rack's west foot
    colony(S, (4.65, -0.22, 1.0), 0.45, 6, 4, whips=2, ground=True)        # under the trunk, by the prop
    colony(S, (-6.2, 2.5 + 1.2 * 0.6, 0.1 - 1.2 * 0.75), 0.2, 3, 5, whips=1)
    colony(S, (0.45, 1.02, 1.1), 0.22, 4, 6, whips=0)                      # on a cribbing baulk
    for (x, y, z, h) in ((-4.4, HY + HR * 0.72, 0.75, 0.0), (9.3, 1.38, 0.55, 0.0), (-9.38, 0.42, 0.75, 0.0)): anemone(S, (x, y, z), 7 + int(x) % 3)
    # the cable that goes up the slope: out from under the hull's west end, along the ground behind everything
    S.sweep(bezier([(-4.6, 1.9, -0.6), (-5.2, 0.2, -1.2), (-7.5, -0.42, -1.3), (-11.6, -0.3, -1.2)], 60), 0.035, ROPE)
    return info


def trophy(S, HY, HR):
    """the great one: a giant squid lashed along the hull's shoulder under the sign, its fin lying down the plating, its arms
    hung down the side, the two long tentacles nearly to the ground"""
    rg = np.random.default_rng(321); ph = np.radians(38)
    def on(x, a, off): return np.array([x, HY + (HR + off) * np.sin(a), (HR + off) * np.cos(a)])
    xt, xm = -1.35, 1.2; u = np.linspace(0, 1, 60); rad = 0.03 + 0.25 * np.sin(np.clip(u * 1.2, 0, 1) * np.pi * 0.5) ** 0.9; rad *= 1 - 0.1 * np.clip((u - 0.85) / 0.15, 0, 1) ** 2
    AXv = np.array([1.0, 0, 0]); T = np.array([0, np.cos(ph), -np.sin(ph)]); N = np.array([0, np.sin(ph), np.cos(ph)]); fc = on(xt + 0.5, ph, 0.07)
    def kite(Pw):                                           # the fin: one stiff rhomboid across the tail, standing a little off the plating at its corners
        q = Pw - fc; xl = q @ AXv; tl = q @ T; t = np.clip((xl + 0.56) / 1.15, 0, 1)
        half = np.where(t < 0.6, 0.6 * (t / 0.6) ** 0.85, 0.6 * ((1 - t) / 0.4) ** 0.7) + 0.02 * np.sin(xl * 21)
        return (t > 0) & (t < 1) & (np.abs(tl) < half)
    S.ellip(fc, (1.4, 1.3, 0.04), SQUIDG, np.stack([AXv, T, N], -1), var=0.35, cut=kite)
    S.sweep([on(xt + (xm - xt) * q, ph + 0.03 * np.sin(q * 4), rad[k] * 0.8) for k, q in enumerate(u)], rad, SQUIDG, var=0.0, step=0.2)
    hc = on(xm + 0.26, ph - 0.02, 0.17); S.ellip(hc, (0.21, 0.17, 0.17), SQUIDG, var=0.2)
    S.sphere(hc + [0.02, -0.02, 0.1], 0.09, SQUIDG, var=0.5); S.sphere(hc + [0.03, -0.025, 0.14], 0.066, SQEYE)   # an eye the size of a plate
    for k in range(8):                                       # the arms: over the shoulder and down the side, each its own way
        ln = rg.uniform(1.25, 1.85); x0 = xm + 0.45 + 0.02 * k; fan = (k - 2.5) * 0.085 + rg.uniform(-0.03, 0.03); a0 = ph + rg.uniform(-0.12, 0.1); v = np.linspace(0, 1, 40)
        pts = [on(x0 + 0.25 * q ** 0.5 + fan * ln * q + 0.05 * np.sin(q * 5 + k), a0 - (ln / HR) * q ** 1.15, 0.07 * (1 - q) + 0.02) for q in v]
        S.sweep(pts, 0.078 * (1 - v) ** 0.85 + 0.012, SQUIDG, var=rg.uniform(-0.4, 0.3), step=0.25)
    for sg in (0, 1):                                        # the tentacles: down the side, off the turn of the hull, hanging, their clubs
        x0 = xm + 0.62 + sg * 0.3; v = np.linspace(0, 1, 30); a1 = np.radians(-52 - 8 * sg)
        hug = [on(x0 + 0.2 * q + 0.05 * np.sin(q * 6 + sg), ph + (a1 - ph) * q, 0.035) for q in v]; end = hug[-1]
        drop = [end + [0.05 * np.sin(q * 3 + sg) + 0.12 * q, -q * (1.15 + 0.25 * sg), -0.12 * q] for q in v[1:]]
        w = np.linspace(0, 1, 59); S.sweep(hug + drop, 0.034 - 0.014 * w + 0.04 * np.exp(-((w - 0.9) / 0.07) ** 2), SQUIDG, var=-0.2, step=0.25)
    for xl, post in ((-0.72, -0.85), (0.86, 2.28)):          # lashed down: a turn of rope round the mantle, away over the crown to a sign post's foot
        r = float(np.interp((xl - xt) / (xm - xt), u, rad)); c = on(xl, ph, r * 0.8); S.ring(c, [1.0, 0, 0], r + 0.012, 0.022, ROPE)
        f = np.linspace(ph + 0.25, np.radians(92), 20); S.sweep([on(xl + (post - xl) * q, a, 0.03 + 0.2 * (1 - q) ** 3) for q, a in zip(np.linspace(0, 1, 20), f)], 0.02, ROPE)


def lamp_head(S, p, look):
    """a caged work lamp: its housing at p, its glass looking along `look`; gives the glass's place"""
    S.cyl(p, look, 0.12, 0.1, LAMP); S.ring(p - look * 0.06, look, 0.125, 0.016, LAMP); lens = p + look * 0.105
    S.cyl(lens, look, 0.095, 0.012, LENS)
    a = unit(np.cross(look, [0, 0, 1.0])); b = np.cross(look, a)
    for f in (0.15, 0.82, 1.48):
        o = np.cos(np.pi * f) * a + np.sin(np.pi * f) * b; S.sweep([lens + o * 0.105, lens + o * 0.1 + look * 0.1, lens + o * 0.05 + look * 0.16], 0.01, WIRE)
    S.ring(lens + look * 0.16, look, 0.05, 0.01, WIRE)
    q = lens + look * 0.02; lk = unit([look[0], look[1], 0]); return [round(float(q[0]), 3), round(float(q[1]), 3), round(float(lk[0]), 2), round(float(lk[1]), 2)]


def band_gun(S, foot, lean, seed):
    """the hunters' band gun stood muzzle up in the rack: a teak stock about a metre long, a black pistol grip and guard, three pale rubbers with their wishbones, the barbed shaft standing out of the muzzle"""
    rg = np.random.default_rng(40 + seed); foot = np.asarray(foot, float); R = rot(roll=lean, yaw=rg.uniform(-0.3, 0.3))
    def P(x, y, z=0.0): return foot + R @ np.array([x, y, z])
    S.box(P(0, 0.52), (0.03, 0.47, 0.024), TEAK, R, bev=0.014, var=rg.uniform(-0.4, 0.4))
    S.box(P(0.0, 0.97), (0.045, 0.05, 0.032), TEAK, R, bev=0.018, var=0.3)                  # the muzzle block
    S.box(P(0.075, 0.2), (0.034, 0.1, 0.022), BLACK, R @ rot(roll=0.5), bev=0.016)           # the pistol grip
    S.ring(P(0.06, 0.36), R[:, 2], 0.05, 0.011, BLACK)                                       # the guard
    S.box(P(0, 0.04), (0.045, 0.045, 0.03), BLACK, R, bev=0.016)                             # the butt pad
    for k, dz in enumerate((-0.025, 0.0, 0.025)):
        ln = 0.5 + 0.06 * k; S.tube(P(0.04, 0.95, dz), P(0.04, 0.95 - ln, dz), 0.011, BAND, var=rg.uniform(-0.3, 0.3)); S.sphere(P(0.04, 0.95 - ln, dz), 0.014, WIRE)
    S.tube(P(-0.038, 0.3), P(-0.04, 1.26), 0.011, WIRE); S.sweep([P(-0.04, 1.26), P(-0.04, 1.38)], [0.011, 0.003], WIRE)
    S.sweep([P(-0.04, 1.31), P(-0.085, 1.21)], [0.005, 0.011], WIRE)


def squid_slumped(S, at):
    """one off the line, lying over the fish box, its arms down the side"""
    at = np.asarray(at, float); u = np.linspace(0, 1, 30); L = 0.8
    S.sweep([at + [-0.55 + 0.6 * q, 0.07 * np.sin(q * 3) + 0.02, 0] for q in u], L * (0.02 + 0.1 * np.sin(np.clip(u * 1.1, 0, 1) * np.pi * 0.5) ** 0.8), SQUID, var=0.1, step=0.22)
    S.ellip(at + [-0.45, 0.05, 0.05], (0.17, 0.035, 0.11), SQUID, rot(roll=0.15))
    S.ellip(at + [0.12, 0.0, 0.02], (0.07, 0.06, 0.06), SQUID); S.sphere(at + [0.13, 0.02, 0.07], 0.022, SQEYE)
    rg = np.random.default_rng(77)
    for k in range(7):
        ln = rg.uniform(0.3, 0.5); zz = (k - 3) * 0.02 + 0.05
        S.sweep(bezier([at + [0.17, -0.01, zz], at + [0.3 + 0.012 * k, 0.0, zz], at + [0.36 + 0.012 * k, -0.1, zz + 0.02], at + [0.36 + 0.015 * k + rg.uniform(-0.03, 0.03), -ln, zz + 0.03]], 14), np.linspace(0.017, 0.004, 14), SQUID, var=rg.uniform(-0.3, 0.3))


def colony(S, at, spread, n, seed, whips=0, ground=False):
    """a clump of glass sponge: lobed tubes leaning out from one root, each with its mouth; bamboo whips among them"""
    rg = np.random.default_rng(200 + seed); at = np.asarray(at, float)
    for k in range(n):
        f = (k / max(1, n - 1) - 0.5) * 1.9 + rg.uniform(-0.15, 0.15); h = spread * rg.uniform(0.35, 0.95) * (1 - 0.35 * abs(f)); zz = rg.uniform(-0.12, 0.2)
        base = at + [np.sin(f) * spread * 0.35, -0.03, zz]; tip = base + [np.sin(f) * h * 0.55, h * np.cos(f * 0.6), 0.04]
        v = np.linspace(0, 1, 10); pts = base + np.outer(v, tip - base) + np.outer(np.sin(v * 3) * 0.02 * rg.uniform(-1, 1), [1, 0, 0])
        rad = spread * (0.07 + 0.11 * v ** 0.7) * rg.uniform(0.8, 1.25); S.sweep(pts, rad, SPONGE, var=rg.uniform(-0.4, 0.4), step=0.3)
        d = unit(tip - base); S.ellip(tip + d * rad[-1] * 0.55, (rad[-1] * 0.62, rad[-1] * 0.3, rad[-1] * 0.62), DARK, np.stack([unit(np.cross(d, [0, 0, 1.0])), d, [0, 0, 1.0]], -1))   # its mouth
    for k in range(whips):
        b = at + [rg.uniform(-0.4, 0.4) * spread, 0, rg.uniform(-0.05, 0.15)]; hh = spread * rg.uniform(1.5, 2.4); bend = rg.uniform(-0.25, 0.25)
        v = np.linspace(0, 1, 24); main = np.stack([b[0] + bend * hh * v ** 2, b[1] + hh * v, np.full(24, b[2])], -1); S.sweep(main, np.linspace(0.016, 0.006, 24), WHIP)
        for q in rg.uniform(0.25, 0.7, 2):
            s0 = main[int(q * 23)]; sg = rg.choice([-1, 1]); ln = hh * rg.uniform(0.25, 0.45)
            S.sweep(bezier([s0, s0 + [sg * ln * 0.35, ln * 0.2, 0], s0 + [sg * ln * 0.5, ln * 0.95, 0]], 12), np.linspace(0.011, 0.005, 12), WHIP)


def anemone(S, at, n):
    """a flytrap anemone: a short stalk, a folded disc, its fringe"""
    at = np.asarray(at, float); rg = np.random.default_rng(int(abs(at[0]) * 100))
    S.sweep([at, at + [0.02, 0.2, 0]], [0.03, 0.045], ANEM); S.ellip(at + [0.02, 0.24, 0], (0.095, 0.05, 0.08), ANEM)
    for k in range(n * 2):
        f = k / (n * 2 - 1) * np.pi; S.sweep([at + [0.02 + 0.09 * np.cos(f), 0.25, 0.03], at + [0.02 + 0.15 * np.cos(f), 0.29 + 0.05 * np.sin(f) + rg.uniform(0, 0.02), 0.04]], [0.009, 0.003], WHIP)


# ============================================================ light and weather
def shade(S, sign=None, tally=None):
    H, W = S.H, S.W; hit = S.mat >= 0; mid = np.clip(S.mat, 0, None)
    tab = lambda key: np.array([BYID[i][key] for i in range(len(BYID))])
    alb = tab('alb')[mid] * (1 + 0.16 * S.var[..., None]); rusty = tab('rust')[mid] * hit; siltk = tab('silt')[mid]; spc = tab('spec')[mid]; emit = tab('emit')[mid]; bmp = tab('bump')[mid]
    nrm = S.nrm.astype(np.float64); depth = S.depth
    n_big, n_mid, n_fine, n_grit = S.noise(1.6), S.noise(0.45), S.noise(0.12), S.noise(0.03)
    PYm = S.y1 - (np.arange(H)[:, None] + 0.5) / K + np.zeros((1, W)); PXm = S.x0 + (np.arange(W)[None, :] + 0.5) / K + np.zeros((H, 1))
    # dents between the frames, pitting: the normals pushed about by a slow height and a fine one
    hgt = n_mid * 0.0035 + n_fine * 0.0011 + n_grit * 0.00035
    dent = np.zeros((H, W), np.float32)                      # a few real dents, each its own size
    for _ in range(int((S.x1 - S.x0) * (S.y1 - S.y0) * 0.5)):
        cx, cy, rr, dd = S.rng.uniform(S.x0, S.x1), S.rng.uniform(S.y0, S.y1), S.rng.uniform(0.12, 0.42), S.rng.uniform(0.008, 0.03)
        i0, i1, j0, j1 = max(0, int((cx - rr * 2.5 - S.x0) * K)), min(W, int((cx + rr * 2.5 - S.x0) * K)), max(0, int((S.y1 - cy - rr * 2.5) * K)), min(H, int((S.y1 - cy + rr * 2.5) * K))
        if i1 > i0 and j1 > j0: yy, xx = np.mgrid[j0:j1, i0:i1]; dent[j0:j1, i0:i1] -= dd * np.exp(-(((xx / K + S.x0 - cx) / rr) ** 2 + ((S.y1 - yy / K - cy) / (rr * S.rng.uniform(0.6, 1.4))) ** 2))
    hgt = hgt + dent * (bmp >= 1.0)
    gy, gx = np.gradient(hgt * K); nrm[..., 0] -= gx * bmp * 1.0; nrm[..., 1] += gy * bmp * 1.0
    # timber: grain along the baulk (stretched noise), checks
    grain = S.noise(0.02, aniso=14); tim = np.isin(S.mat, [TIMBER, BOARD, TEAK, PALEWD])
    vgr = S.noise(0.02, aniso=1 / 14); grain = np.where(S.mat == PALEWD, vgr, grain)        # upright boards: the grain runs up
    alb = np.where(tim[..., None], alb * (1 + 0.13 * grain[..., None] + 0.06 * n_fine[..., None]), alb)
    eg = S.mat == ENDG; alb = np.where(eg[..., None], alb * (1 + 0.2 * np.sin(np.hypot(PXm % 0.28 - 0.14, PYm % 0.28 - 0.14) * 190 + n_fine * 2)[..., None] * 0.5), alb)
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # old paint left on the hull (bone) and the bell (slate): large islands with eaten edges, gone where rust is worst
    def islands(seedn, thr): return np.clip((seedn - thr) * 3.5 + n_fine * 0.5 + n_grit * 0.25, 0, 1)
    hul = (S.mat == HULL); keep = np.clip((n_big * 0.55 + n_mid * 0.5 + 0.7) * 2.6 + n_fine * 0.2, 0, 1) * hul
    line = -0.34 + 0.035 * S.noise(1.1) + 0.012 * n_mid                               # the boot-top's edge, brushed by hand, on the normal's height
    boot = np.clip((line - nrm[..., 1]) * 30, 0, 1)
    pcol = np.array([0.56, 0.545, 0.485])[None, None, :] * (1 - boot[..., None]) + np.array([0.13, 0.15, 0.17])[None, None, :] * boot[..., None]
    alb = alb * (1 - 0.86 * keep[..., None]) + pcol * 0.86 * keep[..., None]
    n_big2 = S.noise(1.2); p2 = islands(n_big2 * 0.8 + n_mid * 0.5, -0.1) * (S.mat == BELL)
    alb = alb * (1 - 0.85 * p2[..., None]) + np.array([0.24, 0.31, 0.37]) * 0.85 * p2[..., None]
    # the sign's letters, brushed on (see sign_paint)
    if sign is not None:
        on = (S.mat == BOARD); alb = np.where(on[..., None], alb * (1 - sign[..., None]) + np.array([0.66, 0.63, 0.54]) * (1 + 0.1 * grain[..., None]) * sign[..., None], alb)
    if tally is not None: alb = np.where(((S.mat == HULL) | (S.mat == P_SLATE))[..., None], alb * (1 - tally[..., None]) + np.array([0.64, 0.62, 0.54]) * tally[..., None], alb); rusty = rusty * (1 - 0.8 * tally)
    # rust: a few big flaked areas (low on things, under seams), many specks, weeping down from bolts and beads
    dz = np.where(hit, depth, -50.0)
    stepe = np.clip((ndimage.maximum_filter(dz, size=max(3, int(0.03 * K))) - dz) / 0.05, 0, 1) * hit       # just under or beside something proud of it
    src = ((S.mat == BOLT) | (S.mat == WELD)).astype(np.float32) + stepe * 0.5
    weep = np.zeros((H, W), np.float32); acc = np.zeros(W, np.float32); dec = np.exp(-1 / (0.5 * K)); jit = 0.75 + 0.5 * S.rng.random(W).astype(np.float32); jit = ndimage.gaussian_filter1d(jit, 1.2)
    for j in range(H): acc = acc * dec * (0.985 + 0.015 * jit) + src[j] * jit; weep[j] = acc; acc = acc * hit[j]
    weep = np.clip(ndimage.gaussian_filter(weep, (K * 0.01, K * 0.006)) * 0.2 / (0.02 * K) * (0.8 + 0.2 * np.clip(S.noise(0.07, aniso=0.2), -1, 1)), 0, 1)
    under = np.clip(-nrm[..., 1], 0, 1)
    n_run = S.noise(0.5, aniso=0.4); n_run2 = S.noise(0.1, aniso=0.3)             # rust runs down: its areas are taller than wide
    fl0 = n_big * 0.95 + n_run * 0.5 + under * 0.9 + np.clip(0.9 - PYm, 0, 1) * 0.5 - 1.55
    flake = np.clip(fl0 * 2.6 + n_run2 * 0.4 + n_fine * 0.25, 0, 1) ** 0.8; core = np.clip(fl0 * 2.0 - 0.5 + n_fine * 0.3, 0, 1)
    speck = np.clip((n_grit * 0.6 + n_fine * 0.7 + n_mid * 0.5 - 2.0) * 2.0, 0, 1)                   # specks in drifts, not everywhere
    rust = np.clip(flake * 0.95 + speck * 0.5 + weep * 1.0, 0, 1) * rusty
    RC = np.array([0.29, 0.16, 0.095]); RD = np.array([0.14, 0.075, 0.05]); rcol = RC + (RD - RC) * np.clip(core * 0.9 + 0.25 * n_fine, 0, 1)[..., None]
    alb = alb * (1 - rust[..., None]) + rcol * rust[..., None]
    nrm[..., 0] -= np.gradient(rust * 0.006 * K, axis=1) * 0.7; nrm[..., 1] += np.gradient(rust * 0.006 * K, axis=0) * 0.7       # flaked rust stands a little proud
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # the dead squid's skin: pale, with brick-red blotches where the colour cells died open, darker toward the tail
    sq = (S.mat == SQUID) | (S.mat == SQUIDG); blot = np.clip(ndimage.gaussian_filter(n_mid * 0.7 + n_fine * 0.45, K * 0.015) * 0.9 + 0.1, 0, 1) * 0.5 + np.clip(n_grit - 0.9, 0, 1) * 0.35
    alb = np.where(sq[..., None], alb * (1 - 0.8 * blot[..., None]) + np.array([0.31, 0.16, 0.15]) * 0.8 * blot[..., None], alb)
    # sponge: pores
    sp = S.mat == SPONGE; alb = np.where(sp[..., None], alb * (1 - 0.18 * np.clip(n_grit, 0, 2)[..., None]), alb)
    # tyres and rubber take a grey bloom; silt on whatever faces up, thicker in hollows
    up = np.clip(nrm[..., 1], 0, 1)
    silt = np.clip((up - 0.5) * 2.2, 0, 1) * (0.55 + 0.45 * np.clip(n_fine + n_mid * 0.5, -1, 1)) * siltk * 0.5
    silt = np.clip(silt + np.clip(0.25 - PYm, 0, 0.6) * 0.5 * siltk * hit, 0, 0.85)                           # and round everything's feet
    alb = alb * (1 - silt[..., None]) + np.array([0.40, 0.385, 0.34]) * silt[..., None]
    # contact shade from the depth, and cast shadow: the depth buffer marched toward the lamp
    occ = np.clip((ndimage.maximum_filter(dz, size=int(0.14 * K)) - dz) / 0.4, 0, 1)
    occ = ndimage.gaussian_filter(occ, K * 0.012) * 0.5
    occ2 = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean() if hit.any() else 0), K * 0.25) - dz) / 1.2, 0, 1) * 0.35 * hit   # the broad shade of big things over small
    Ld = unit([0.46, 0.66, 0.59])                           # from the open water's side, so the hatch's face is lit
    q = 2 if SS == 2 else 1; dzs = dz[::q, ::q]; Ks = K / q; sh = np.zeros(dzs.shape, np.float32); n_st = int(2.6 * Ks / 1.0)
    for i in range(2, n_st, 1):
        t = i / Ks; ox, oy = int(round(Ld[0] * t * Ks)), int(round(-Ld[1] * t * Ks))
        if ox == 0 and oy == 0: continue
        shifted = np.full(dzs.shape, -50.0, np.float32)
        ys0, ys1 = max(0, -oy), min(dzs.shape[0], dzs.shape[0] - oy); xs0, xs1 = max(0, -ox), min(dzs.shape[1], dzs.shape[1] - ox)
        shifted[ys0:ys1, xs0:xs1] = dzs[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
        d = shifted - (dzs + Ld[2] * t); sh = np.maximum(sh, ((d > 0.03) & (d < 1.6)) * np.float32(1 - 0.25 * t / 2.6))
    sh = ndimage.gaussian_filter(sh, 1.6); sh = np.repeat(np.repeat(sh, q, 0), q, 1)[:H, :W] if q > 1 else sh
    dif = np.clip(nrm @ Ld, 0, 1) * (1 - 0.72 * sh)
    Hh = unit(Ld + np.array([0, 0, 1.0])); spec = np.clip(nrm @ Hh, 0, 1) ** 26 * (1 - sh)
    AMB = np.array([0.19, 0.225, 0.265]); fill = np.clip(nrm[..., 2], 0, 1) * 0.3; bounce = np.clip(-nrm[..., 1], 0, 1) * 0.07
    col = alb * (AMB + 0.98 * dif[..., None] + fill[..., None] + bounce[..., None]) * (1 - occ[..., None]) * (1 - occ2[..., None]) + (spec * spc)[..., None]
    # the forms close inside themselves: a part darkens toward where it turns away or stands before another (never an inked line)
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.1, 0, 1) * hit; col = col * (1 - 0.4 * edge[..., None])
    rim = np.clip(1 - nrm[..., 2], 0, 1) ** 3; col = col * (1 - 0.25 * rim[..., None])
    col = np.clip(col, 0, 1) ** 1.14 * 1.1
    # what gives light: the windows (grimed, brighter at the heart) and the lamps' glass
    em = emit > 0
    if em.any():
        g = (S.mat == GLASS); grime = np.clip(0.62 + 0.38 * np.clip(nrm[..., 2], 0, 1) ** 2 + 0.06 * n_fine - 0.18 * np.clip(S.noise(0.25, aniso=0.5), 0, 1.5), 0.35, 1)   # dirt run down the glass
        col = np.where(em[..., None], alb * emit[..., None] * np.where(g, grime, 1.0)[..., None] + spec[..., None] * 0.2, col)
    return np.dstack([np.clip(col, 0, 1), hit.astype(float)])


def sign_paint(S, SB):
    """DAVE'S HAUL brushed on the planks by hand: round-brush strokes that wobble, thin out and run dry, a couple of drips"""
    rg = np.random.default_rng(5); img = Image.new('L', (S.W, S.H), 0); d = ImageDraw.Draw(img)
    def X(x): return (x - S.x0) * K
    def Y(y): return (S.y1 - y) * K
    def stroke(pts, wdt):
        pts = np.asarray(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        n = max(2, int(cum[-1] * K / 1.2)); u = np.linspace(0, cum[-1], n); xs = np.interp(u, cum, pts[:, 0]); ys = np.interp(u, cum, pts[:, 1])
        wob = ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 6)) * wdt * 0.45; press = 1 + 0.16 * np.sin(np.linspace(0.3, 2.8, n)) + ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 4)) * 0.3
        for k in range(n):
            r = wdt * 0.5 * press[k] * K; cx, cy = X(xs[k] + wob[k] * 0.3), Y(ys[k] + wob[k] * 0.3); d.ellipse([cx - r, cy - r * 0.82, cx + r, cy + r * 0.82], fill=255)
    # letters as strokes in a unit box (x 0..1 wide by its own measure, y 0..1 up)
    GL = {'H': (0.7, [[(0, 0), (0.02, 1)], [(0.7, 0.02), (0.68, 1)], [(0.02, 0.52), (0.69, 0.5)]]),
          'A': (0.78, [[(0, 0), (0.37, 1.0)], [(0.39, 1.0), (0.78, 0)], [(0.17, 0.36), (0.63, 0.35)]]),
          'U': (0.7, [[(0, 1), (0.01, 0.34), (0.1, 0.08), (0.34, 0.0), (0.58, 0.08), (0.69, 0.34), (0.7, 1)]]),
          'L': (0.56, [[(0.02, 1), (0, 0.02)], [(0, 0.02), (0.56, 0)]]),
          'D': (0.66, [[(0, 0), (0.02, 1)], [(0.02, 1), (0.36, 0.95), (0.6, 0.72), (0.66, 0.48), (0.58, 0.22), (0.34, 0.04), (0, 0)]]),
          'V': (0.72, [[(0, 1), (0.36, 0)], [(0.36, 0), (0.72, 1)]]),
          'E': (0.54, [[(0.02, 1), (0, 0)], [(0.02, 1), (0.54, 0.99)], [(0.01, 0.52), (0.44, 0.52)], [(0, 0), (0.54, 0.01)]]),
          "'": (0.12, [[(0.08, 1.02), (0.03, 0.74)]]),
          'S': (0.6, [[(0.58, 0.84), (0.44, 0.97), (0.22, 1.0), (0.05, 0.86), (0.06, 0.66), (0.28, 0.53), (0.5, 0.42), (0.6, 0.24), (0.5, 0.06), (0.28, 0.0), (0.02, 0.14)]])}
    def word(txt, x, y, h, wdt, gap):
        for ch in txt:
            if ch == ' ': x += h * 0.4; continue
            wch, strokes = GL[ch]; jy = rg.uniform(-0.03, 0.03) * h; jh = h * rg.uniform(0.95, 1.05)
            for s2 in strokes: stroke([(x + px * jh, y + jy + py * jh) for px, py in s2], wdt)
            x += wch * jh + gap
        return x
    hh = SB['y1'] - SB['y0']
    xe = word("DAVE'S HAUL", SB['x0'] + 0.2, SB['y0'] + hh * 0.2, hh * 0.6, 0.082, 0.085)
    for (x, y0, ln) in ((SB['x0'] + 2.62, SB['y0'] + hh * 0.2, 0.12), (SB['x0'] + 0.92, SB['y0'] + hh * 0.2, 0.07)):       # the paint ran
        stroke([(x, y0), (x + 0.004, y0 - ln)], 0.02)
    a = np.asarray(img, np.float32) / 255.0; a = ndimage.gaussian_filter(a, K * 0.004)
    dry = np.clip(0.9 + 0.22 * S.noise(0.02, aniso=10) + 0.15 * S.noise(0.2), 0, 1)      # the brush ran dry along the grain; the sea has had the rest
    worn = np.clip((S.noise(0.5) * 0.5 + S.noise(0.1) * 0.35 + 1.25) * 1.4, 0, 1)
    return a * dry * worn * 0.97


def tally_paint(S):
    """the hunters' count on the hull's east shoulder: fives, the fifth stroke across, the last group not full"""
    rg = np.random.default_rng(9); img = Image.new('L', (S.W, S.H), 0); d = ImageDraw.Draw(img)
    def ln(x0, y0, x1, y1, w):
        n = 30
        for k in range(n):
            u = k / (n - 1); x = x0 + (x1 - x0) * u + rg.uniform(-0.004, 0.004); y = y0 + (y1 - y0) * u; r = w * (0.8 + 0.4 * np.sin(u * 3.0)) * K / 2
            d.ellipse([(x - S.x0) * K - r, (S.y1 - y) * K - r, (x - S.x0) * K + r, (S.y1 - y) * K + r], fill=255)
    x = -0.05
    for g in range(5):
        y = 2.42 + rg.uniform(-0.02, 0.02) - 0.004 * g; n = 4 if g < 4 else 2
        for k in range(n): ln(x + k * 0.055, y, x + k * 0.055 + rg.uniform(-0.012, 0.012), y - 0.2 + rg.uniform(-0.02, 0.02), 0.02)
        if g < 4: ln(x - 0.04, y - 0.17, x + 0.2, y - 0.03, 0.02)
        x += 0.3 + rg.uniform(-0.02, 0.03)
    a = ndimage.gaussian_filter(np.asarray(img, np.float32) / 255.0, K * 0.003)
    return a * np.clip(0.95 + 0.2 * S.noise(0.08), 0, 1)


def render(S, sign=None, tally=None):
    img = shade(S, sign, tally); H, W = S.H, S.W
    im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
    return im.resize((W // SS, H // SS), Image.LANCZOS) if SS > 1 else im


if __name__ == '__main__':
    BOX = (-11.7, 11.2, -0.62, 6.6)
    S = Scene(*BOX); info = build(S, hung=False)
    haul = render(S, sign_paint(S, info['sign']), tally_paint(S))
    # the squid on the line, baked apart: each in its own cell of one strip, its hook at the cell's top middle
    CW, CH = 1.3, 2.5; cells = []
    strip = Image.new('RGBA', (int(CW * PPM) * len(info['hooks']), int(CH * PPM)))
    for k, (x, y, L, yaw, lean) in enumerate(info['hooks']):
        Q = Scene(-CW / 2, CW / 2, -CH + 0.2, 0.2, seed=30 + k); squid(Q, (0, -0.135, 0), L, yaw, lean, seed=k)
        strip.paste(render(Q), (int(CW * PPM) * k, 0)); cells.append([x, y])
    out = {'ppm': PPM, 'box': BOX, 'lamps': info['lamps'], 'ports': info['ports'], 'vent': info['vent'], 'hatch': info['hatch'],
           'squid': {'cell': [CW, CH], 'hookY': 0.2, 'at': cells}}
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', haul.size, (16, 22, 30, 255)); pv.alpha_composite(haul)
        for k, (x, y) in enumerate(cells):
            cell = strip.crop((int(CW * PPM) * k, 0, int(CW * PPM) * (k + 1), int(CH * PPM)))
            pv.alpha_composite(cell, (int(round((x - CW / 2 - BOX[0]) * PPM)), int(round((BOX[3] - y - 0.2) * PPM))))
        pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/haul', exist_ok=True)
        haul.save('assets/haul/haul.webp', quality=92, method=6); strip.save('assets/haul/squid.png', optimize=True)
    print(json.dumps(out))
