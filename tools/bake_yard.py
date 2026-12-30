# (10.0.2, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs"; the
# shipyard "would also need a revamp") June's shipyard: the work barge moored off the Margaret's bow where the subs are
# built and refitted. It was a flat painting in code with a bright red hull (js/barge_draw.js bargePictureProc). Here it
# is modelled as solids, lit, ray-cast once and baked, with the Haul's own renderer (tools/bake_haul.py Scene), seen a
# little from above as the Margaret is (tools/bake_margaret.py K = 0.24), so the deck shows and things stand ON it.
#
# References.
#  Growth, from iNaturalist (downloaded to a scratch folder, never into the game), looked at:
#   - gutweed, Ulva intestinalis (observations 24443174, 135635905): a patch of limp green ribbons that fans downward
#     from where it is rooted, brightest at the waterline; here kept dull, in a few colonies along the boot-top;
#   - acorn barnacles, Semibalanus balanoides (80051799, 86341842): a grey-buff crust in sheets, each a small ring;
#   - blue mussels, Mytilus edulis (15059017, 526547): blue-black shells in tight clumps at and under the waterline of
#     a pier's post, barnacles on them.
#  The hardware. NOT SEEN: Wikimedia Commons answered one search on the day (it listed "Floating Sheerleg, Hoo Ness -
#  geograph.org.uk - 3812397", "Floating Crane Detail" and "TAKLIFT 4 IMO 8010506 Floating Sheerleg, Port of Rotterdam
#  pic1-5") and then refused every further search and every picture (HTTP 429, too many requests), so the barge is
#  modelled from what such things are known to be, not from pictures looked at. They, and Commons' categories Crane
#  barges, Sheerlegs, Deck barges, Slipways, Boat cradles and Chain hoists, are what to check it against:
#   - a deck barge: a flat steel pontoon with raked (swim) ends, a half-pipe rubbing strake, plating dished between
#     its frames, doubler plates welded over old damage, double bitts, tyres hung on chain and rope, her name brushed
#     big on the side;
#   - sheer legs: two tubes hinged at the deck and joined at the head, raked over the load, held back by a luffing
#     tackle to a winch; the hoist a wire tackle between a head block and a hook block with a forged swivel hook;
#   - a slipway cradle: a bogie on flanged wheels on rails, timber-lined saddles for a round hull;
#   - a welding bay: an oxygen and an acetylene bottle chained on a hand truck, twin hose, a steel trestle table.
#
# What is in it, west to east (x in metres east of world.js yardX(), y up from the waterline, z toward the viewer):
#  - the pontoon: 13 m, raked ends, slate paint worn to steel, a dark boot-top, SHIPYARD brushed on her side in bone
#    (the world's own painted signs keep their capitals), two doublers (one slate off another boat, one in oxide
#    primer), a half-pipe strake, four tyres at their own heights, weed, barnacles and mussels in colonies below;
#  - the west end: double bitts, a stack of hull plate on dunnage (a cut chalked on the top one);
#  - the cradle: empty, on its rails, a spine girder carrying three timber-lined saddle chocks for a round
#    hull, a lashing chain left lying (a row of sleepers and posts had read as a fence: lesson kept);
#  - the sheer legs: hinged by the winch, raked west over the cradle, the hook block hanging low on its wire falls, the
#    luffing tackle back to the hand winch, a caged work lamp on the near leg;
#  - the tin shed, open to the viewer: a bench with a vice along the back wall, a shadow board of tools (one gone),
#    a pendant lamp, a chain fall on the lintel, a gooseneck lamp at its closed end;
#  - the welding bay before it: the two bottles on their truck, the hose, a trestle table with a rolled patch plate
#    clamped on it and the mask, a spare propeller stood against it; the east bitts and a coil of hawser.
# Palette: slate, warm grey worn steel, bone, rust, weathered timber. No red, yellow, orange, amber or brass; the lamps
# are bone. Day: one soft sun from the upper left and a little in front (the Margaret's), the sky's cool fill. Night:
# the same solid under a little moonlight, lit by its three lamps (a second picture). Lessons kept (CLAUDE.md): a few
# discrete dents, never noise for bump; rust runs from seams and feet; nothing thin on an open rail; growth in colonies.
# Out: assets/yard/yard.webp, yard_night.webp, and the numbers js/barge_draw.js BARGE must hold (printed).
# Usage: python3 tools/bake_yard.py [--quick] [--preview out.png]
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
from bake_haul import unit, rot, sag, bezier

QUICK = '--quick' in sys.argv
PPM, SS = 96, (1 if QUICK else 2)
K = PPM * SS; BH.K = K                         # the Haul's Scene reads its module's own scale
PITCH = np.arctan(0.24); CP, SP = np.cos(PITCH), np.sin(PITCH)
RP = np.array([[1, 0, 0], [0, CP, -SP], [0, SP, CP]])          # world to view: seen from a little above
HB = 2.1                                       # her half beam; the near side is z = +HB and lands true on the picture
OFF = np.array([0, 0, HB])
D = 0.9 / CP                                   # the deck, so that its near edge is 0.9 m over the water in the picture
XE, XK, KEEL = 6.5, 5.0, -1.15                 # the deck's ends, the flat bottom's ends, the bottom
AX, UP, FR = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
def V(p): return RP @ (np.asarray(p, float) - OFF)
def Wd(Pv): return Pv @ RP + OFF               # view points (rows) back to the world
def scr(p): q = V(p); return q[0], q[1]

MATS = {}
def mat(name, alb, rust=0.0, spec=0.04, bump=0.0, emit=0.0):
    MATS[name] = dict(id=len(MATS), alb=np.array(alb, float), rust=rust, spec=spec, bump=bump, emit=emit); return MATS[name]['id']
HULL = mat('hull', (0.36, 0.35, 0.33), rust=1.0, spec=0.05, bump=1.0)
STRAKE = mat('strake', (0.25, 0.25, 0.245), rust=1.0, spec=0.07, bump=0.5)
STEEL = mat('steel', (0.37, 0.365, 0.35), rust=0.8, spec=0.08, bump=0.4)
DKSTEEL = mat('dksteel', (0.20, 0.205, 0.21), rust=0.6, spec=0.08, bump=0.3)
PIPE = mat('pipe', (0.27, 0.285, 0.30), rust=0.8, spec=0.09, bump=0.15)       # the legs: tube, old slate paint
PLATE = mat('plate', (0.27, 0.285, 0.30), rust=0.55, spec=0.10, bump=0.2)       # new hull plate: blue-grey mill scale
P_SLATE = mat('p_slate', (0.20, 0.25, 0.30), rust=0.4, spec=0.05, bump=0.8)
P_OXIDE = mat('p_oxide', (0.30, 0.20, 0.165), rust=0.45, spec=0.03, bump=0.8)
WELD = mat('weld', (0.27, 0.27, 0.28), rust=0.6, spec=0.14)
BOLT = mat('bolt', (0.33, 0.30, 0.27), rust=0.8, spec=0.10)
RAIL = mat('rail', (0.33, 0.33, 0.33), rust=0.9, spec=0.14)
TIMBER = mat('timber', (0.31, 0.275, 0.225), spec=0.0, bump=0.3)
PALEWD = mat('palewood', (0.47, 0.44, 0.385), spec=0.0, bump=0.3)
OILWD = mat('oilwood', (0.20, 0.175, 0.145), spec=0.03, bump=0.3)             # the bench, black with oil
TIN = mat('tin', (0.44, 0.445, 0.43), rust=0.75, spec=0.10)
TIN_IN = mat('tin_in', (0.37, 0.37, 0.355), rust=0.4, spec=0.03)
ROOF = mat('roof', (0.40, 0.405, 0.395), rust=1.0, spec=0.10)
RUBBER = mat('rubber', (0.045, 0.045, 0.048), spec=0.03)
TYRE = mat('tyre', (0.06, 0.06, 0.063), spec=0.04)
ROPE = mat('rope', (0.40, 0.36, 0.28), spec=0.0)
TARROPE = mat('tarrope', (0.11, 0.10, 0.09), spec=0.02)
WIRE = mat('wire', (0.24, 0.23, 0.22), rust=0.4, spec=0.12)
CHAIN = mat('chain', (0.22, 0.19, 0.165), rust=0.7, spec=0.08)
BITT = mat('bitt', (0.24, 0.245, 0.25), rust=0.7, spec=0.16, bump=0.2)
BOT_O = mat('bot_o', (0.13, 0.15, 0.17), rust=0.45, spec=0.10, bump=0.2)       # the oxygen bottle: old dark slate
BOT_SH = mat('bot_sh', (0.60, 0.585, 0.53), rust=0.3, spec=0.10)               # its shoulder, bone
BOT_A = mat('bot_a', (0.235, 0.215, 0.20), rust=0.5, spec=0.08, bump=0.2)      # the acetylene bottle: brown-grey
DRUM_A = mat('drum_a', (0.19, 0.235, 0.275), rust=0.7, spec=0.08, bump=1.0)
DRUM_B = mat('drum_b', (0.34, 0.33, 0.31), rust=1.0, spec=0.06, bump=1.0)
LAMP = mat('lamp', (0.18, 0.18, 0.185), rust=0.4, spec=0.10)
LENS = mat('lens', (0.74, 0.735, 0.68), spec=0.4, emit=1.0)
GLASS = mat('glass', (0.11, 0.14, 0.165), spec=0.6, emit=0.5)                  # the shed's window: dark by day
ENAMEL = mat('enamel', (0.50, 0.50, 0.47), rust=0.5, spec=0.2)
ZINC = mat('zinc', (0.52, 0.53, 0.52), spec=0.05)
WEED = mat('weed', (0.115, 0.15, 0.08), spec=0.06)
MUSSEL = mat('mussel', (0.055, 0.065, 0.085), spec=0.22)
BARN = mat('barn', (0.33, 0.315, 0.275), spec=0.0)
CANVAS = mat('canvas', (0.33, 0.325, 0.29), spec=0.0, bump=0.3)
TOOL = mat('tool', (0.30, 0.30, 0.30), rust=0.3, spec=0.25)
BLACK = mat('black', (0.05, 0.05, 0.055), spec=0.08)
PROP = mat('prop', (0.30, 0.30, 0.29), rust=0.6, spec=0.16, bump=0.2)
BYID = {v['id']: v for v in MATS.values()}


class Yard(BH.Scene):
    """the Haul's scene, looked at from a little above: every solid is given in the world and turned into the view"""
    clipf = None
    def ellip(s, c, r, m, R=None, var=0.0, warp=1.0, cut=None):
        R = np.eye(3) if R is None else R
        super().ellip(V(c), r, m, RP @ R, var, warp, None if cut is None else (lambda Pv: cut(Wd(Pv))))
    def sphere(s, c, r, m, var=0.0, warp=1.0): super().sphere(V(c), r, m, var, warp)
    def cyl(s, c, a, r, L, m, caps=True, var=0.0, mask=None, warp=1.0, lift=0.0):
        mk = None if mask is None else (lambda sax, n, Pv: mask(sax, n @ RP, Wd(Pv)))
        super().cyl(V(c), RP @ unit(a), r, L, m, caps, var, mk, warp, lift)
    def box(s, c, h, m, R=None, bev=0.02, var=0.0, warp=1.0):
        R = np.eye(3) if R is None else R; super().box(V(c), h, m, RP @ R, bev, var, warp)
    def put(s, sl, hit, z, n, m, var=0.0):
        if s.clipf is not None:
            px = s.x0 + (np.arange(sl[1].start, sl[1].stop) + 0.5) / K; py = s.y1 - (np.arange(sl[0].start, sl[0].stop) + 0.5) / K
            PX, PY = np.meshgrid(px, py); hit = hit & s.clipf(Wd(np.stack([PX, PY, z], -1)))
        super().put(sl, hit, z, n, m, var)
    def trough(s, c, a, r, L, m, var=0.0, mask=None):
        """the inside of a length of tube, seen past its near wall: a saddle's lining (the ray's far root, the normal turned in)"""
        c = V(c); a = RP @ unit(a); ex = abs(a[0]) * L + r * np.sqrt(max(0, 1 - a[0] ** 2)); ey = abs(a[1]) * L + r * np.sqrt(max(0, 1 - a[1] ** 2))
        w = s.win(c[0] - ex, c[0] + ex, c[1] - ey, c[1] + ey, 1.0)
        if w is None: return
        sl, PX, PY = w; wx, wy, wz = PX - c[0], PY - c[1], BH.ZB - c[2]; da = -a[2]
        wa = wx * a[0] + wy * a[1] + wz * a[2]; qx, qy, qz = wx - wa * a[0], wy - wa * a[1], wz - wa * a[2]
        dp = np.array([0, 0, -1.0]) - da * a; qa = dp @ dp; qb = 2 * (qx * dp[0] + qy * dp[1] + qz * dp[2]); qc = qx * qx + qy * qy + qz * qz - r * r
        disc = qb * qb - 4 * qa * qc; ok = disc >= 0; t = (-qb + np.sqrt(np.where(ok, disc, 0))) / (2 * qa)
        sax = wa + t * da; hit = ok & (np.abs(sax) <= L); P = np.stack([PX, PY, BH.ZB - t], -1); n = -(P - (c + sax[..., None] * a)) / r
        if mask is not None: hit = hit & mask(sax, n @ RP, Wd(P))
        s.put(sl, hit, (BH.ZB - t).astype(np.float32), n.astype(np.float32), m, var)


class clip:
    def __init__(s, S, f): s.S, s.f = S, f
    def __enter__(s): s.S.clipf = s.f
    def __exit__(s, *a): s.S.clipf = None


def arc(c, R, f0, f1, n=24):                     # points of an arc in the plane across her (y-z), f from straight down
    f = np.radians(np.linspace(f0, f1, n)); c = np.asarray(c, float)
    return np.stack([np.full(n, c[0]), c[1] - R * np.cos(f), c[2] + R * np.sin(f)], -1)


def lamp_head(S, p, look, r=0.11):
    """a caged work lamp: its housing at p, its glass looking along `look`; gives the glass's place in the world"""
    p = np.asarray(p, float); look = unit(look)
    S.cyl(p, look, r, 0.09, LAMP); S.ring(p - look * 0.05, look, r + 0.008, 0.014, LAMP); lens = p + look * 0.095
    S.cyl(lens, look, r * 0.8, 0.012, LENS)
    a = unit(np.cross(look, [0, 0, 1.0])); b = np.cross(look, a)
    for f in (0.15, 0.82, 1.48):
        o = np.cos(np.pi * f) * a + np.sin(np.pi * f) * b; S.sweep([lens + o * r * 0.9, lens + o * r * 0.86 + look * 0.09, lens + o * r * 0.42 + look * 0.145], 0.008, WIRE, warp=0.15)
    S.ring(lens + look * 0.145, look, r * 0.42, 0.008, WIRE, warp=0.15)
    return lens + look * 0.02


def tyre(S, x, y, R, rg, chain=False):
    c = np.array([x, y, HB + 0.11 + 0.075]); hole = 0.56 * R
    S.ellip(c, (R, R, 0.13), TYRE, var=rg.uniform(-0.3, 0.3), cut=lambda P: (P[..., 0] - x) ** 2 + (P[..., 1] - y) ** 2 > hole ** 2)
    S.ring(c - FR * 0.03, FR, hole + 0.045, 0.06, TYRE, var=0.25)
    top = np.array([x + rg.uniform(-0.06, 0.06), D + 0.05, HB + 0.02])
    if chain: S.chain([top, [x, y + R + 0.02, HB + 0.2], [x, y + hole * 0.9, HB + 0.22]], CHAIN, link=0.1, wire=0.014)
    else:
        for sg in (-1, 1): S.sweep([top, [x + sg * 0.03, y + R + 0.03, HB + 0.22], [x + sg * 0.05, y + hole + 0.02, HB + 0.25], [x + sg * 0.04, y + hole - 0.04, HB + 0.16]], 0.02, TARROPE, var=rg.uniform(-0.3, 0.3))


def bitts(S, x, z, rg):
    S.box((x, D + 0.02, z), (0.42, 0.02, 0.17), BITT, bev=0.01)
    for sg in (-1, 1):
        S.cyl((x + sg * 0.2, D + 0.23, z), UP, 0.085, 0.2, BITT, var=rg.uniform(-0.3, 0.3)); S.cyl((x + sg * 0.2, D + 0.44, z), UP, 0.118, 0.022, BITT)
        S.tube((x + sg * 0.2 - 0.14, D + 0.3, z), (x + sg * 0.2 + 0.14, D + 0.3, z), 0.022, BITT)


def timber(S, c, h, R=None, m=TIMBER, var=0.0): S.box(c, h, m, R, bev=0.012, var=var)


# ============================================================ the model
def build(S):
    rg = S.rng; info = {'lamps': []}

    # ---------------- the pontoon: a flat box, its ends raked up from the bottom to a headlog
    def rake(P):
        ax = np.abs(P[..., 0]); ymin = KEEL + np.clip((ax - XK) / (XE - XK), 0, 1) ** 0.85 * (0.42 - KEEL)
        return P[..., 1] > ymin + 0.012 * np.sin(P[..., 0] * 9)
    with clip(S, rake): S.box((0, (D + KEEL) / 2, 0), (XE, (D - KEEL) / 2, HB), HULL, bev=0.035, warp=0.35)   # (a long straight thing wobbled a centimetre reads as melted: a third of the Haul's wander)
    S.cyl((0, D - 0.15, HB + 0.005), AX, 0.075, XE - 0.12, STRAKE, var=0.1, warp=0.35)                      # the half-pipe rubbing strake
    for xs in (-4.2, -1.9, 0.75, 3.3): S.sphere((xs, D - 0.15, HB + 0.07), 0.03, WELD)            # its butt welds
    S.box((0, D + 0.035, HB - 0.03), (XE - 0.04, 0.035, 0.028), STRAKE, bev=0.01, warp=0.35)                 # a toe bar along the deck's edge
    S.box((0, D + 0.035, -HB + 0.03), (XE - 0.04, 0.035, 0.028), STRAKE, bev=0.01, warp=0.35)
    seams = (-5.15, -3.72, -1.22, 1.33, 3.62, 5.15)
    for xs in seams:                                                                              # the side's plate seams, hand-welded
        ys = np.arange(D - 0.24, KEEL + 0.05, -0.012); ys = ys[ys > KEEL + np.clip((abs(xs) - XK) / (XE - XK), 0, 1) * (0.42 - KEEL) + 0.03]
        xj = xs + ndimage.gaussian_filter1d(rg.standard_normal(len(ys)), 10) * 0.012
        S.sweep(np.stack([xj, ys, np.full(len(ys), HB + 0.002)], -1), 0.011 + rg.uniform(0, 0.007, len(ys)), WELD)
    xs = np.arange(-XK, XK, 0.012); S.sweep(np.stack([xs, -0.52 + ndimage.gaussian_filter1d(rg.standard_normal(len(xs)), 14) * 0.012, np.full(len(xs), HB + 0.002)], -1), 0.01 + rg.uniform(0, 0.006, len(xs)), WELD)

    def doubler(xa, xb, ya, yb, m, seed):                                                         # a plate welded over old damage: no edge square, a lumpy bead round it
        r2 = np.random.default_rng(seed); ph = r2.uniform(0, 6.28, 8)
        ex = lambda v, k: 0.022 * np.sin(v * 3.1 + ph[k]) + 0.009 * np.sin(v * 9.3 + ph[k + 1])
        def inside(P): x, y = P[..., 0], P[..., 1]; return (x > xa + ex(y, 0)) & (x < xb + ex(y, 2)) & (y > ya + ex(x, 4)) & (y < yb + ex(x, 6))
        with clip(S, inside): S.box(((xa + xb) / 2, (ya + yb) / 2, HB + 0.006), ((xb - xa) / 2 + 0.05, (yb - ya) / 2 + 0.05, 0.012), m, bev=0.006, var=r2.uniform(-0.2, 0.2))
        t = np.linspace(0, 1, 80); per = []
        for (x0_, y0_, x1_, y1_, kx, ky) in ((xa, ya, xb, ya, None, 4), (xb, ya, xb, yb, 2, None), (xb, yb, xa, yb, None, 6), (xa, yb, xa, ya, 0, None)):
            for q in t:
                x = x0_ + (x1_ - x0_) * q; y = y0_ + (y1_ - y0_) * q
                if kx is not None: x += ex(y, kx)
                if ky is not None: y += ex(x, ky)
                per.append([x, y, HB + 0.014])
        S.sweep(np.array(per), 0.011 + r2.uniform(0, 0.008, len(per)), WELD)
    doubler(-4.75, -3.45, 0.02, 0.6, P_SLATE, 3); doubler(3.35, 4.3, -0.42, 0.3, P_OXIDE, 5)
    for ax_ in (-2.3, 2.75): S.box((ax_, -0.82, HB + 0.03), (0.17, 0.05, 0.03), ZINC, bev=0.015)  # anodes

    tyre(S, -5.62, 0.36, 0.37, rg, chain=True); tyre(S, -2.45, 0.2, 0.33, rg); tyre(S, 2.42, 0.31, 0.36, rg); tyre(S, 5.42, 0.4, 0.31, rg, chain=True)

    # ---------------- growth below the waterline, in colonies
    for (cx, n, ln, seed) in ((-4.9, 16, 0.42, 1), (-3.0, 9, 0.28, 2), (-0.6, 13, 0.36, 3), (1.7, 8, 0.25, 4), (3.9, 15, 0.45, 5), (5.5, 9, 0.3, 6)):
        r2 = np.random.default_rng(300 + seed)
        for k in range(n):                                                                        # gutweed: limp ribbons fanning down from a root at the boot-top
            x0_ = cx + r2.normal(0, 0.16); l = ln * r2.uniform(0.45, 1.0); fan = (x0_ - cx) * 0.9 + r2.uniform(-0.08, 0.08); v = np.linspace(0, 1, 12)
            pts = np.stack([x0_ + fan * v ** 1.4 * l / ln + 0.035 * np.sin(v * 5 + k) * v, -0.02 - r2.uniform(0, 0.1) - l * v, HB + 0.03 + 0.03 * np.sin(v * 3 + k) + 0.02], -1)
            S.sweep(pts, 0.014 * (1 - 0.6 * v) * r2.uniform(0.7, 1.3), WEED, var=r2.uniform(-0.6, 0.6))
    for (cx, cy, n, seed) in ((-3.9, -0.62, 26, 1), (0.35, -0.86, 34, 2), (4.72, -0.3, 22, 3), (-5.75, -0.2, 14, 4)):
        r2 = np.random.default_rng(400 + seed)
        for k in range(n):                                                                        # mussels: tight clumps, shells every way
            p = np.array([cx + r2.normal(0, 0.16), cy + r2.normal(0, 0.09), HB + 0.03 + r2.uniform(0, 0.05)])
            if p[1] < KEEL + np.clip((abs(p[0]) - XK) / (XE - XK), 0, 1) * (0.42 - KEEL) + 0.05: continue
            S.ellip(p, (0.05 * r2.uniform(0.7, 1.2), 0.026, 0.03), MUSSEL, rot(roll=r2.uniform(0, 3.1)), var=r2.uniform(-0.5, 0.8))

    for (cx, cy, n, sx_, sy_, seed) in ((-4.3, -0.16, 90, 0.34, 0.09, 1), (-1.5, -0.2, 120, 0.5, 0.1, 2), (1.2, -0.13, 60, 0.26, 0.07, 3), (2.95, -0.22, 100, 0.33, 0.11, 4), (5.0, -0.12, 50, 0.2, 0.06, 5), (-0.2, -0.62, 40, 0.2, 0.08, 6)):
        r2 = np.random.default_rng(500 + seed)
        for k in range(n):                                                                        # acorn barnacles: a crust of small pale cones, packed, thinning at the colony's edge
            p = np.array([cx + r2.normal(0, sx_), cy + r2.normal(0, sy_), HB + 0.008])
            if p[1] > -0.02: continue
            rr = r2.uniform(0.011, 0.024); S.ellip(p, (rr, rr * 0.9, rr * 0.8), BARN, var=r2.uniform(-0.8, 0.5)); S.sphere(p + [0, 0, rr * 0.62], rr * 0.42, MUSSEL)
    # ---------------- the west end: bitts, hull plate on dunnage, cribbing, a drum
    bitts(S, -5.95, 1.72, rg)
    S.sweep([[-6.2, D + 0.33, 1.72], [-6.05, D + 0.36, 1.86], [-5.75, D + 0.35, 1.84], [-5.62, D + 0.33, 1.7], [-5.75, D + 0.3, 1.58], [-6.05, D + 0.29, 1.6], [-6.2, D + 0.3, 1.74], [-6.26, D + 0.2, 1.9], [-6.3, D + 0.06, 2.02], [-6.34, D - 0.1, HB + 0.05], [-6.36, D - 0.42, HB + 0.07]], 0.024, ROPE, var=-0.2)   # a turn of old line, its tail over the side
    for xd in (-5.55, -4.25): timber(S, (xd, D + 0.045, 0.72), (0.07, 0.045, 0.62), var=rg.uniform(-0.3, 0.3))
    top = D + 0.09
    for k in range(7):
        hx, hz = 1.02 - 0.05 * (k % 3) + rg.uniform(-0.03, 0.03), 0.52 + rg.uniform(-0.03, 0.03)
        S.box((-4.9 + rg.uniform(-0.07, 0.07), top + 0.011, 0.72 + rg.uniform(-0.05, 0.05)), (hx, 0.011, hz), PLATE, rot(yaw=rg.uniform(-0.035, 0.035)), bev=0.004, var=rg.uniform(-0.5, 0.5), warp=0.3); top += 0.0235
    info['plate'] = [-4.9, top, 0.72]

    # ---------------- the cradle on its rails: a spine girder on flanged wheels, three timber-lined saddles for a round hull
    CZ = -0.3; RG = 0.6                                                                            # its centre line; half the rails' gauge
    for sg in (-1, 1):
        S.box((-3.35, D + 0.05, CZ + sg * RG), (2.9, 0.05, 0.03), RAIL, bev=0.01, warp=0.3)
        for xe in (-0.42, -6.28): S.box((xe, D + 0.16, CZ + sg * RG), (0.035, 0.1, 0.05), DKSTEEL, bev=0.01)      # end stops
        for xc in np.arange(-6.0, -0.5, 0.92): S.box((xc + rg.uniform(-0.05, 0.05), D + 0.012, CZ + sg * RG), (0.07, 0.012, 0.09), STEEL, bev=0.004); S.sphere((xc, D + 0.03, CZ + sg * RG + 0.06), 0.014, BOLT)   # the rail's chairs
    BY = D + 0.1 + 0.15                                                                             # the wheels' axles
    for xw in (-5.25, -2.15):
        S.tube((xw, BY, CZ - RG - 0.08), (xw, BY, CZ + RG + 0.08), 0.035, DKSTEEL)
        for sg in (-1, 1):
            S.cyl((xw, BY, CZ + sg * RG), FR, 0.15, 0.035, RAIL, var=-0.3); S.cyl((xw, BY, CZ + sg * (RG - 0.045)), FR, 0.185, 0.009, RAIL, var=-0.5); S.cyl((xw, BY, CZ + sg * RG + 0.04), FR, 0.05, 0.014, BOLT)
        S.box((xw + 0.23, D + 0.135, CZ + RG), (0.11, 0.035, 0.05), PALEWD, rot(roll=0.42), bev=0.006)   # a wedge under the near wheel
    S.box((-3.7, BY + 0.06, CZ), (2.0, 0.11, 0.13), STEEL, bev=0.015, var=-0.1, warp=0.4)                    # the spine
    SR = 1.0; SC = BY + 0.2 + SR; SA = 50.0; SL = 0.22                                             # the saddles: radius, the height of their centre, how far round they go, half their width
    ang = lambda P: np.degrees(np.arctan2(P[..., 2] - CZ, SC - P[..., 1]))
    def sad(sax, n, P): return np.abs(ang(P)) < SA
    tipy = SC - SR * np.cos(np.radians(SA)); tipz = SR * np.sin(np.radians(SA))
    for xs_ in (-5.25, -3.7, -2.15):
        S.box((xs_, BY + 0.13, CZ), (0.09, 0.07, RG + 0.34), STEEL, bev=0.012)                    # the cross bearer
        S.cyl((xs_, SC, CZ), AX, SR + 0.035, SL, STEEL, caps=False, mask=sad, var=rg.uniform(-0.2, 0.2))      # the saddle's steel, from outside
        S.trough((xs_, SC, CZ), AX, SR + 0.035, SL, STEEL, mask=sad)
        S.trough((xs_, SC, CZ), AX, SR - 0.03, SL - 0.035, PALEWD, mask=lambda sax, n, P: np.abs(ang(P)) < SA - 3, var=rg.uniform(-0.3, 0.3))   # its timber lining
        for sg in (-1, 1):                                                                        # a web plate under each horn, cut back to the bearer: the saddle's profile
            zc = CZ + sg * (tipz - 0.04); y0_, y1_ = BY + 0.06, tipy + 0.02
            def web(P, xs_=xs_, y0_=y0_, y1_=y1_): return np.abs(P[..., 0] - xs_) < 0.2 + 0.3 * np.clip((y1_ - P[..., 1]) / (y1_ - y0_), 0, 1) ** 1.3
            with clip(S, web): S.box((xs_, (y0_ + y1_) / 2, zc), (0.52, (y1_ - y0_) / 2, 0.014), STEEL, bev=0.006, var=0.15 * sg)
            S.cyl((xs_, tipy + 0.02, zc), AX, 0.035, SL + 0.01, DKSTEEL)                           # the horn's capping tube
            for dx in (-0.14, 0.14): S.sphere((xs_ + dx, (y0_ + y1_) / 2 + 0.05, zc + 0.02), 0.02, BOLT)
    info['saddle'] = [SC, SR, CZ]
    S.chain(np.array([[-2.95, BY + 0.2, CZ + 0.16], [-2.9, BY + 0.05, CZ + 0.5], [-2.86, D + 0.04, CZ + RG + 0.42], [-2.6, D + 0.03, CZ + RG + 0.62], [-2.25, D + 0.03, CZ + RG + 0.55]]), CHAIN, link=0.09, wire=0.012)   # a lashing chain let go, lying where it fell

    # ---------------- the sheer legs: hinged by the winch, raked west over the cradle
    FX, AP = 0.25, np.array([-3.35, D + 4.45, CZ + 0.3]); LZ = 1.82
    feet = [np.array([FX, D + 0.16, CZ + 0.3 + sg * LZ]) for sg in (1, -1)]
    for f in feet:
        S.box((f[0], D + 0.02, f[2]), (0.3, 0.02, 0.2), STEEL, bev=0.01)
        for dz in (-0.11, 0.11): S.box((f[0], D + 0.15, f[2] + dz), (0.15, 0.14, 0.014), STEEL, bev=0.01)
        S.cyl(f, FR, 0.045, 0.15, BOLT); S.tube(f, AP + (f - AP) * 0.012, 0.085, PIPE, var=rg.uniform(-0.2, 0.2))
        S.cyl(f + (AP - f) * 0.03, AP - f, 0.1, 0.09, STEEL, caps=False)                         # the foot's sleeve
    for q, r_ in ((0.3, 0.04), (0.62, 0.04)): S.tube(feet[0] + (AP - feet[0]) * q, feet[1] + (AP - feet[1]) * q, r_, PIPE, var=-0.2)   # the ties
    S.tube(feet[0] + (AP - feet[0]) * 0.3, feet[1] + (AP - feet[1]) * 0.62, 0.022, PIPE); S.tube(feet[1] + (AP - feet[1]) * 0.3, feet[0] + (AP - feet[0]) * 0.62, 0.022, PIPE)
    for dz in (-0.07, 0.07): S.box(AP + [0, -0.03, dz], (0.11, 0.17, 0.012), STEEL, rot(roll=-0.62), bev=0.008)    # the head: two cheeks, a pin
    S.cyl(AP, FR, 0.04, 0.16, BOLT)

    def block(c, r, m_cheek=DKSTEEL, n=1, hook=False, roll=0.0):
        """a wire block: sheaves between two cheek plates, a pin, straps; hung from `c` (its top eye)"""
        c = np.asarray(c, float); R = rot(roll=roll); dn = R @ np.array([0, -1.0, 0]); ctr = c + dn * (r + 0.07); w = 0.026 * n + 0.012
        S.ring(c + dn * 0.03, FR, 0.035, 0.012, BOLT)                                              # the eye and shackle
        for k in range(n): S.cyl(ctr + FR * (k - (n - 1) / 2) * 0.05, FR, r, 0.017, RAIL, var=-0.4); S.cyl(ctr + FR * (k - (n - 1) / 2) * 0.05, FR, r - 0.02, 0.021, WIRE, var=-0.6)
        for sg in (-1, 1):
            S.ellip(ctr + FR * sg * (w + 0.008), (r * 0.95, r * 1.5, 0.01), m_cheek, R, var=0.1 * sg); S.cyl(ctr + FR * sg * (w + 0.02), FR, 0.03, 0.008, BOLT)
        S.tube(ctr - FR * (w + 0.03), ctr + FR * (w + 0.03), 0.016, BOLT)
        low = ctr + dn * (r * 1.5)
        if hook:                                                                                  # the swivel and the forged hook, its latch
            S.cyl(low + dn * 0.03, dn, 0.03, 0.05, BOLT); S.sphere(low + dn * 0.09, 0.04, DKSTEEL)
            e1 = R @ np.array([1.0, 0, 0]); t = np.linspace(0, 1, 26); a_ = np.radians(-95 + 265 * t); h0 = low + dn * 0.27
            pts = [low + dn * 0.1, low + dn * 0.17] + [h0 + 0.105 * (np.cos(q) * e1 - np.sin(q) * dn) * (1 + 0.12 * tt) for q, tt in zip(a_, t)]
            rr = np.concatenate([[0.026, 0.03], 0.02 + 0.022 * np.sin(np.clip(t * 1.25, 0, 1) * np.pi) ** 0.8]); rr[-3:] = [0.017, 0.012, 0.008]
            S.sweep(np.array(pts), rr, DKSTEEL, var=0.2, step=0.25); S.sweep([low + dn * 0.2 - e1 * 0.02, h0 - e1 * 0.11 - dn * 0.015], 0.008, BOLT)
            return h0
        S.ring(low + dn * 0.02, FR, 0.03, 0.011, BOLT); return low + dn * 0.05

    # the hoist: a two-sheave block under the head, four parts of wire, the hook block hanging low over the cradle
    hb = block(AP + [0, -0.3, 0], 0.13, n=2); S.sweep([AP + [0, -0.12, 0], AP + [0, -0.3, 0]], 0.02, BOLT)
    HK = np.array([AP[0] + 0.02, SC + 0.28, AP[2]])                                                 # the hook block's top eye... hung so its hook clears the saddles
    low = block(HK + [0, 0.46, 0], 0.115, n=2, hook=True)
    for dx, dz in ((-0.1, -0.025), (-0.04, 0.025), (0.04, -0.025), (0.1, 0.025)):
        S.tube(AP + [dx * 1.05, -0.56, dz], HK + [dx, 0.33, dz], 0.008, WIRE, warp=0.15)
    info['hook'] = [round(float(v), 3) for v in scr(low)]
    # the hauling part: from the head block down the near leg to a lead sheave at its foot, and to the winch
    WN = np.array([1.5, D + 0.5, CZ + 0.3])
    lead = feet[0] + (AP - feet[0]) * 0.07 + [0.0, 0.1, -0.2]
    S.tube(AP + [0.13, -0.48, 0.03], lead, 0.008, WIRE, warp=0.15); S.cyl(lead, FR, 0.085, 0.016, RAIL, var=-0.4); S.cyl(lead, FR, 0.03, 0.03, BOLT)
    S.tube(lead + [0.02, -0.08, 0], WN + [-0.2, 0.12, 0.1], 0.008, WIRE, warp=0.15)
    # the luffing tackle: a block at the head, a block shackled to a deck eye by the shed, three parts of wire, the fall to the winch
    AN = np.array([2.02, D + 0.1, CZ + 0.3]); dirv = unit(AN - AP); roll = np.arctan2(dirv[0], -dirv[1])
    S.ring(AN, FR, 0.05, 0.016, BOLT); S.box(AN + [0, -0.07, 0], (0.16, 0.02, 0.12), STEEL, bev=0.008)
    ub = AP + dirv * 0.16; b1 = block(ub, 0.1, n=2, roll=roll); lbt = AN - dirv * 0.62
    S.cyl(lbt + dirv * 0.17, FR, 0.1, 0.03, RAIL, var=-0.4); S.cyl(lbt + dirv * 0.17, FR, 0.03, 0.05, BOLT)
    for sg in (-1, 1): S.ellip(lbt + dirv * 0.17 + FR * sg * 0.045, (0.095, 0.15, 0.01), DKSTEEL, rot(roll=roll))
    S.sweep([lbt + dirv * 0.32, AN], 0.016, BOLT)
    for off in (-0.06, 0.0, 0.06):
        nrm_ = np.array([-dirv[1], dirv[0], 0]); S.tube(ub + dirv * 0.42 + nrm_ * off, lbt + dirv * 0.06 + nrm_ * off * 0.9, 0.008, WIRE, warp=0.15)
    S.tube(lbt + dirv * 0.1 + [0, 0.09, 0], WN + [0.05, 0.18, -0.1], 0.008, WIRE, warp=0.15)
    info['lamps'].append(lamp_head(S, feet[0] + (AP - feet[0]) * 0.47 + [0.0, 0.02, 0.14], unit([-0.5, -0.82, 0.1])))
    S.sweep(sag(feet[0] + (AP - feet[0]) * 0.46 + [0.05, 0.0, 0.1], feet[0] + (AP - feet[0]) * 0.1 + [0.03, 0, 0.09], 0.05, 14), 0.009, BLACK)   # its cable down the leg

    # ---------------- the hand winch
    S.box(WN + [0, -0.44, 0], (0.48, 0.035, 0.36), STEEL, bev=0.012)
    for sg in (-1, 1):
        S.box(WN + [0, -0.17, sg * 0.3], (0.3, 0.26, 0.016), DKSTEEL, bev=0.01, var=0.1); S.cyl(WN + [0, 0, sg * 0.24], FR, 0.27, 0.012, STEEL, var=-0.2)
    S.cyl(WN, FR, 0.17, 0.23, WIRE, var=-0.2); S.tube(WN + [0, 0, -0.36], WN + [0, 0, 0.4], 0.028, BOLT)
    S.cyl(WN + [0.0, 0, 0.335], FR, 0.2, 0.014, DKSTEEL); [S.sphere(WN + [0.2 * np.cos(a), 0.2 * np.sin(a), 0.335], 0.018, DKSTEEL) for a in np.arange(0, 6.28, 0.3)]   # the gear
    S.cyl(WN + [0.27, -0.2, 0.335], FR, 0.075, 0.014, DKSTEEL); S.tube(WN + [0.27, -0.2, 0.3], WN + [0.27, -0.2, 0.44], 0.018, BOLT)
    S.tube(WN + [0.27, -0.2, 0.43], WN + [0.5, 0.02, 0.43], 0.016, DKSTEEL); S.tube(WN + [0.5, 0.02, 0.42], WN + [0.5, 0.02, 0.56], 0.022, OILWD)   # the crank and its grip
    S.tube(WN + [-0.3, -0.4, 0.33], WN + [-0.42, 0.14, 0.35], 0.014, DKSTEEL); S.sphere(WN + [-0.42, 0.14, 0.35], 0.03, BLACK)   # the brake's lever

    # ---------------- the tin shed, open to the viewer
    X0, X1, Z0, Z1 = 2.25, 5.95, -1.98, -0.08; EF, EB = D + 1.98, D + 2.36; XC = (X0 + X1) / 2; XP = 4.9      # the closed end starts at XP
    S.box((XC, (D + EB) / 2, Z0), ((X1 - X0) / 2, (EB - D) / 2, 0.015), TIN_IN, bev=0.0)                     # the back wall, from inside
    S.box((XC, D + 0.02, (Z0 + Z1) / 2), ((X1 - X0) / 2, 0.02, (Z1 - Z0) / 2), TIMBER, bev=0.005, var=-0.4)  # a boarded floor
    for xp in (X0, XP, X1): S.box((xp, (D + EF) / 2, Z1), (0.05, (EF - D) / 2, 0.05), TIMBER, bev=0.012, var=rg.uniform(-0.3, 0.3))   # posts
    for xp in (X0, X1): S.box((xp, (D + EB) / 2 - 0.1, (Z0 + Z1) / 2), (0.018, (EB - D) / 2 - 0.1, (Z1 - Z0) / 2), TIN, bev=0.0)   # the end walls, edge on
    S.box((XC, EF - 0.06, Z1), ((X1 - X0) / 2 + 0.04, 0.07, 0.045), TIMBER, bev=0.012, var=0.2)             # the lintel
    S.box(((XP + X1) / 2, (D + EF) / 2 - 0.06, Z1 + 0.01), ((X1 - XP) / 2, (EF - D) / 2 - 0.06, 0.014), TIN, bev=0.0)   # the closed end's front
    wc = np.array([(XP + X1) / 2 + 0.02, D + 1.3, Z1 + 0.03])                                                # its window: four panes
    S.box(wc, (0.33, 0.27, 0.02), TIMBER, bev=0.01, var=0.4); S.box(wc + [0, 0, 0.012], (0.28, 0.22, 0.012), GLASS, bev=0.0)
    S.box(wc + [0, 0, 0.02], (0.014, 0.22, 0.012), TIMBER, bev=0.004, var=0.4); S.box(wc + [0, 0, 0.02], (0.28, 0.014, 0.012), TIMBER, bev=0.004, var=0.4)
    info['window'] = [round(float(v), 3) for v in scr(wc)] + [0.28, 0.22]
    sl = np.arctan2(EB - EF, Z1 - Z0 + 0.0); Rr = rot(pitch=sl)                                              # the roof falls to the front
    S.box((XC, (EF + EB) / 2 + 0.05, (Z0 + Z1) / 2 + 0.06), ((X1 - X0) / 2 + 0.2, 0.012, (Z1 - Z0) / 2 / np.cos(sl) + 0.2), ROOF, Rr, bev=0.0, warp=0.5)
    for xr in np.linspace(X0 + 0.05, X1 - 0.05, 6): S.box((xr, (EF + EB) / 2 - 0.02, (Z0 + Z1) / 2 + 0.05), (0.03, 0.05, (Z1 - Z0) / 2 / np.cos(sl) + 0.12), TIMBER, Rr, bev=0.008, var=rg.uniform(-0.3, 0.3))   # rafters
    S.box((X0 + 0.5, EF + 0.13, Z1 + 0.22), (0.45, 0.03, 0.16), ROOF, rot(pitch=sl + 0.1, roll=0.04), bev=0.0, var=-0.3)   # a sheet laid over a hole and weighted
    S.box((X0 + 0.55, EF + 0.2, Z1 + 0.2), (0.12, 0.05, 0.09), TIMBER, rot(yaw=0.4), bev=0.01)
    # the bench along the back wall: oiled planks on trestle legs, a shelf under, the vice, tins, a tool box
    BT = D + 0.88; BX0, BX1, BZ0, BZ1 = X0 + 0.22, XP - 0.18, Z0 + 0.04, Z0 + 0.7
    S.box(((BX0 + BX1) / 2, BT - 0.03, (BZ0 + BZ1) / 2), ((BX1 - BX0) / 2, 0.03, (BZ1 - BZ0) / 2), OILWD, bev=0.01)
    S.box(((BX0 + BX1) / 2, D + 0.3, (BZ0 + BZ1) / 2 - 0.05), ((BX1 - BX0) / 2 - 0.08, 0.015, (BZ1 - BZ0) / 2 - 0.08), OILWD, bev=0.006, var=-0.3)
    for xl in (BX0 + 0.08, (BX0 + BX1) / 2, BX1 - 0.08):
        S.box((xl, (D + BT) / 2 - 0.03, BZ1 - 0.06), (0.04, (BT - D) / 2 - 0.03, 0.04), TIMBER, bev=0.01, var=-0.3)
    S.box(((BX0 + BX1) / 2, D + 0.62, BZ1 - 0.05), ((BX1 - BX0) / 2, 0.05, 0.016), OILWD, bev=0.006, var=0.2)                # the apron
    vx = BX0 + 0.42                                                                                                       # the vice: its body, two jaws, the screw and its bar
    S.box((vx, BT + 0.07, BZ1 - 0.12), (0.1, 0.07, 0.07), DKSTEEL, bev=0.02); S.box((vx - 0.03, BT + 0.17, BZ1 - 0.12), (0.035, 0.05, 0.085), DKSTEEL, bev=0.012)
    S.box((vx + 0.09, BT + 0.17, BZ1 - 0.12), (0.03, 0.05, 0.085), DKSTEEL, bev=0.012); S.tube((vx + 0.1, BT + 0.11, BZ1 - 0.12), (vx + 0.3, BT + 0.11, BZ1 - 0.12), 0.016, BOLT)
    S.tube((vx + 0.3, BT + 0.2, BZ1 - 0.12), (vx + 0.31, BT + 0.0, BZ1 - 0.1), 0.009, BOLT)
    for (cx, r_, h_, m_) in ((BX0 + 1.05, 0.06, 0.08, ENAMEL), (BX0 + 1.21, 0.045, 0.06, DKSTEEL), (BX0 + 1.3, 0.07, 0.11, TIN)): S.cyl((cx, BT + h_, BZ0 + 0.3), UP, r_, h_, m_, var=rg.uniform(-0.3, 0.3))
    S.box((BX1 - 0.42, BT + 0.09, BZ0 + 0.32), (0.26, 0.09, 0.12), P_SLATE, bev=0.015); S.sweep(bezier([[BX1 - 0.58, BT + 0.18, BZ0 + 0.32], [BX1 - 0.5, BT + 0.26, BZ0 + 0.32], [BX1 - 0.34, BT + 0.26, BZ0 + 0.32], [BX1 - 0.26, BT + 0.18, BZ0 + 0.32]], 12), 0.009, BOLT)
    for (cx, hh, m_) in ((BX0 + 0.3, 0.1, P_OXIDE), (BX0 + 0.62, 0.13, TIN), (BX0 + 1.5, 0.09, DKSTEEL), (BX0 + 1.9, 0.12, TIMBER)): S.box((cx, D + 0.315 + hh, BZ0 + 0.33), (0.13, hh, 0.14), m_, bev=0.012, var=rg.uniform(-0.3, 0.3))   # what is kept under it
    # the shadow board: a painted outline for every tool, one hook empty (the shading paints the outlines)
    TB = dict(x0=BX0 + 0.72, x1=BX1 - 0.05, y0=BT + 0.3, y1=BT + 0.95, z=Z0 + 0.035)
    S.box(((TB['x0'] + TB['x1']) / 2, (TB['y0'] + TB['y1']) / 2, TB['z']), ((TB['x1'] - TB['x0']) / 2, (TB['y1'] - TB['y0']) / 2, 0.012), PALEWD, bev=0.006)
    zt = TB['z'] + 0.025; info['outlines'] = []
    def spanner(x, y, ln, a, real=True):
        d = np.array([np.sin(a), -np.cos(a), 0]); p0 = np.array([x, y, zt]); p1 = p0 + d * ln
        info['outlines'].append(('spanner', p0.tolist(), p1.tolist()))
        if real: S.tube(p0, p1, 0.011, TOOL); S.ring(p0, FR, 0.026, 0.01, TOOL); S.ring(p1, FR, 0.02, 0.009, TOOL); S.sphere(p0 + [0, 0.035, 0.0], 0.008, BOLT)
    tx = TB['x0'] + 0.1
    for k, ln in enumerate((0.42, 0.36, 0.3, 0.25, 0.2)): spanner(tx + k * 0.115, TB['y1'] - 0.07, ln, 0.0, real=(k != 3))
    hx = tx + 0.78                                                                                                       # a hammer, a hacksaw, tongs
    S.tube((hx, TB['y1'] - 0.12, zt), (hx, TB['y1'] - 0.5, zt), 0.013, TIMBER); S.box((hx, TB['y1'] - 0.1, zt), (0.07, 0.028, 0.025), TOOL, bev=0.01); info['outlines'].append(('hammer', [hx, TB['y1'] - 0.1, zt], [hx, TB['y1'] - 0.5, zt]))
    sx = hx + 0.2; S.sweep([[sx, TB['y1'] - 0.2, zt], [sx, TB['y1'] - 0.08, zt], [sx + 0.36, TB['y1'] - 0.08, zt], [sx + 0.36, TB['y1'] - 0.2, zt]], 0.009, TOOL); S.tube((sx, TB['y1'] - 0.2, zt), (sx + 0.36, TB['y1'] - 0.2, zt), 0.004, BOLT)
    S.box((sx - 0.03, TB['y1'] - 0.24, zt), (0.025, 0.06, 0.014), TIMBER, rot(roll=0.25), bev=0.008)
    gx = sx + 0.12
    for sg in (-1, 1): S.sweep([[gx + sg * 0.03, TB['y1'] - 0.3, zt], [gx - sg * 0.012, TB['y1'] - 0.38, zt], [gx + sg * 0.045, TB['y1'] - 0.58, zt]], 0.008, TOOL)
    S.sphere((gx, TB['y1'] - 0.37, zt + 0.004), 0.012, BOLT)
    # a pendant lamp on its flex, an enamel shade
    LP = np.array([BX0 + 1.75, EF + 0.02, Z0 + 0.95]); S.tube(LP + [0, 0.3, 0], LP + [0, 0.08, 0], 0.006, BLACK)
    S.ellip(LP + [0, 0.0, 0], (0.16, 0.09, 0.16), ENAMEL, cut=lambda P: P[..., 1] > LP[1] - 0.005); S.sphere(LP + [0, -0.03, 0], 0.045, LENS)
    info['lamps'].append(LP + [0, -0.05, 0])
    # a chain fall on the lintel: its body, the load chain to its hook, the hand chain's loop
    CF = np.array([X0 + 0.55, EF - 0.14, Z1 + 0.09]); S.ring(CF + [0, 0.03, 0], FR, 0.035, 0.011, BOLT); S.cyl(CF + [0, -0.09, 0], FR, 0.075, 0.05, DKSTEEL); S.cyl(CF + [0, -0.09, 0.06], FR, 0.085, 0.008, STEEL)
    S.chain([CF + [0.02, -0.16, 0], CF + [0.02, -0.92, 0]], CHAIN, link=0.05, wire=0.007)
    hp = CF + [0.02, -0.95, 0]; t = np.linspace(0, 1, 14); a_ = np.radians(-90 + 250 * t)
    S.sweep([hp] + [hp + [0.0, -0.08, 0] + 0.045 * np.array([np.cos(q), np.sin(q), 0]) for q in a_], np.concatenate([[0.014], np.linspace(0.014, 0.006, 14)]), DKSTEEL)
    lp = np.array([[-0.06, -0.12], [-0.075, -0.7], [-0.07, -1.18], [-0.1, -1.3], [-0.15, -1.22], [-0.14, -0.7], [-0.12, -0.13]])
    S.chain(np.stack([CF[0] + lp[:, 0], CF[1] + lp[:, 1], np.full(len(lp), CF[2] + 0.07)], -1), CHAIN, link=0.04, wire=0.005)
    # a gooseneck lamp on the east post, over the welding bay
    gn = bezier([[X1, EF - 0.25, Z1 + 0.06], [X1 + 0.02, EF + 0.3, Z1 + 0.2], [X1 - 0.25, EF + 0.42, Z1 + 0.5], [X1 - 0.5, EF + 0.2, Z1 + 0.75]], 20); S.sweep(gn, 0.016, LAMP)
    info['lamps'].append(lamp_head(S, gn[-1], unit([-0.25, -0.9, 0.35])))
    # the spare propeller against the closed end: three blades, steel in primer
    PC = np.array([4.52, D + 0.5, 1.62]); lean = rot(pitch=-0.28)
    S.cyl(PC, lean @ FR, 0.105, 0.09, PROP); S.ellip(PC + lean @ (FR * 0.1), (0.09, 0.09, 0.1), PROP, lean); S.cyl(PC + lean @ (FR * 0.19), lean @ FR, 0.03, 0.03, BOLT)
    for k in range(3):
        a = np.radians(-28 + 120 * k); d = lean @ np.array([np.cos(a), np.sin(a), 0])
        S.ellip(PC + d * 0.31, (0.175, 0.28, 0.022), PROP, lean @ rot(roll=a - np.pi / 2) @ rot(yaw=0.5), var=rg.uniform(-0.3, 0.3))

    # ---------------- the welding bay before the shed
    # the trestle table: a plate top on angle legs, a rolled patch plate clamped to it, the mask, the torch
    TX, TZ, TH = 3.5, 1.02, D + 0.8
    S.box((TX, TH - 0.012, TZ), (0.62, 0.012, 0.38), PLATE, bev=0.004, var=-0.4)
    for sx_ in (-0.55, 0.55):
        for sz_ in (-0.32, 0.32): S.box((TX + sx_, (D + TH) / 2, TZ + sz_), (0.022, (TH - D) / 2, 0.022), STEEL, bev=0.006, var=-0.2)
        S.tube((TX + sx_, D + 0.25, TZ - 0.32), (TX + sx_, D + 0.25, TZ + 0.32), 0.013, STEEL)
    S.tube((TX - 0.55, D + 0.25, TZ + 0.32), (TX + 0.55, D + 0.25, TZ + 0.32), 0.013, STEEL); S.tube((TX - 0.55, D + 0.25, TZ + 0.32), (TX + 0.55, TH - 0.06, TZ + 0.32), 0.011, STEEL)
    pcx = TX - 0.12; S.cyl((pcx, TH + 0.9, TZ - 0.02), AX, 0.9, 0.36, PLATE, caps=False, var=0.3, mask=lambda sax, n, P: np.abs(np.degrees(np.arctan2(P[..., 2] - (TZ - 0.02), (TH + 0.9) - P[..., 1])) - 6) < 17 + 1.2 * np.sin(P[..., 0] * 23))   # a rolled patch for a hull
    S.trough((pcx, TH + 0.9, TZ - 0.02), AX, 0.9, 0.36, PLATE, var=0.5, mask=lambda sax, n, P: np.abs(np.degrees(np.arctan2(P[..., 2] - (TZ - 0.02), (TH + 0.9) - P[..., 1])) - 6) < 17 + 1.2 * np.sin(P[..., 0] * 23))
    info['patch'] = [pcx, TH, TZ - 0.02]
    gc = np.array([TX + 0.42, TH, TZ + 0.3])                                                              # a G-clamp on the table's edge
    S.sweep([gc + [0, 0.06, 0.05], gc + [0, 0.06, 0.12], gc + [0, -0.1, 0.12], gc + [0, -0.1, 0.03]], 0.014, DKSTEEL); S.tube(gc + [0, -0.09, 0.03], gc + [0, -0.02, 0.03], 0.009, BOLT); S.tube(gc + [-0.04, -0.12, 0.03], gc + [0.04, -0.12, 0.03], 0.006, BOLT)
    mk = np.array([TX + 0.33, TH + 0.1, TZ - 0.08]); S.ellip(mk, (0.12, 0.15, 0.11), BLACK, rot(roll=0.5, yaw=0.5), cut=lambda P: P[..., 1] > TH + 0.005); S.box(mk + [-0.02, 0.03, 0.105], (0.055, 0.028, 0.006), GLASS, rot(roll=0.5, yaw=0.5), bev=0.0)   # the mask
    # the bottles on their truck: oxygen tall, acetylene short and stout, caps, the two gauges, a chain round them
    GX, GZ = 5.05, 1.25
    for (dx, r_, h_, m_, sh) in ((-0.15, 0.105, 1.36, BOT_O, BOT_SH), (0.13, 0.135, 1.0, BOT_A, BOT_A)):
        c0 = np.array([GX + dx, D + 0.1, GZ]); S.cyl(c0 + [0, h_ / 2, 0], UP, r_, h_ / 2, m_, var=rg.uniform(-0.2, 0.2))
        S.ellip(c0 + [0, h_, 0], (r_, r_ * 1.25, r_), sh, cut=lambda P, y0_=c0[1] + h_: P[..., 1] > y0_ - 0.002); S.cyl(c0 + [0, h_ + r_ * 1.2 + 0.03, 0], UP, 0.035, 0.05, BOLT)
        S.tube(c0 + [0, h_ + r_ * 1.2 + 0.05, 0], c0 + [0.0, h_ + r_ * 1.2 + 0.05, 0.11], 0.016, BOLT)
        for gk, gdx in enumerate((-0.05, 0.05)): S.cyl(c0 + [gdx, h_ + r_ * 1.2 + 0.1 + 0.02 * gk, 0.13], FR, 0.04, 0.014, DKSTEEL); S.cyl(c0 + [gdx, h_ + r_ * 1.2 + 0.1 + 0.02 * gk, 0.146], FR, 0.032, 0.003, BOT_SH)
    S.box((GX, D + 0.06, GZ), (0.34, 0.015, 0.17), DKSTEEL, bev=0.006)                                    # the truck: its toe plate, frame, wheels, handles
    for sg in (-1, 1): S.sweep([[GX + sg * 0.3, D + 0.08, GZ - 0.15], [GX + sg * 0.3, D + 1.2, GZ - 0.17], [GX + sg * 0.3, D + 1.36, GZ - 0.3]], 0.016, DKSTEEL); S.cyl((GX + sg * 0.36, D + 0.13, GZ - 0.16), AX, 0.13, 0.03, RUBBER); S.cyl((GX + sg * 0.385, D + 0.13, GZ - 0.16), AX, 0.06, 0.012, STEEL)
    S.tube((GX - 0.3, D + 0.75, GZ - 0.16), (GX + 0.3, D + 0.75, GZ - 0.16), 0.012, DKSTEEL)
    S.chain(sag([GX - 0.3, D + 0.86, GZ + 0.02], [GX + 0.3, D + 0.84, GZ + 0.02], 0.04, 10) + [0, 0, 0.13], CHAIN, link=0.05, wire=0.007)
    # the twin hose: off the gauges, down, in loose turns on the deck, up to the torch on the table
    hz = GZ + 0.36
    hose = bezier([[GX - 0.12, D + 1.6, GZ + 0.14], [GX - 0.5, D + 1.1, GZ + 0.4], [GX - 0.35, D + 0.05, hz], [GX - 0.9, D + 0.035, hz + 0.25], [GX - 1.5, D + 0.035, hz + 0.1], [GX - 1.25, D + 0.035, hz - 0.3], [GX - 0.7, D + 0.035, hz - 0.2], [GX - 0.85, D + 0.04, hz + 0.05], [TX + 0.75, D + 0.3, TZ + 0.3], [TX + 0.55, TH + 0.12, TZ + 0.2], [TX + 0.2, TH + 0.03, TZ + 0.18]], 90)
    S.sweep(hose, 0.014, RUBBER, var=0.5); S.sweep(hose + [0.012, 0.004, 0.022], 0.012, BLACK)
    S.tube(hose[-1], hose[-1] + [-0.26, 0.0, -0.03], 0.012, BOLT); S.sweep([hose[-1] + [-0.26, 0.0, -0.03], hose[-1] + [-0.33, 0.035, -0.03], hose[-1] + [-0.36, 0.08, -0.03]], [0.009, 0.008, 0.006], BOLT)   # the torch

    # ---------------- the east end: bitts, a coil of hawser; two drums and timber behind the winch
    bitts(S, 6.0, 1.7, rg)
    for k in range(5): S.ring((6.02 + 0.012 * (k % 2), D + 0.03 + k * 0.052, 0.55), UP, 0.25 - 0.012 * (k % 3), 0.027, ROPE, var=rg.uniform(-0.3, 0.3))
    S.sweep(bezier([[6.2, D + 0.27, 0.6], [6.3, D + 0.3, 1.0], [6.3, D + 0.05, 1.35], [6.2, D + 0.3, 1.62], [6.1, D + 0.36, 1.72]], 20), 0.026, ROPE, var=-0.1)
    for sg in (-1, 1): S.ring((6.0 + sg * 0.2, D + 0.3 + 0.03 * sg, 1.7), UP, 0.11, 0.025, ROPE, var=0.1 * sg)
    # deck fittings that stain: pad eyes, a manhole cover with its ring of studs
    for (px_, pz_) in ((-0.9, 1.9), (3.0, 1.92), (-3.9, 1.93)): S.ring((px_, D + 0.03, pz_), AX, 0.04, 0.012, BOLT)
    mh = np.array([-1.35, D + 0.012, 1.25]); S.cyl(mh, UP, 0.3, 0.012, DKSTEEL, var=0.2)
    for a in np.arange(0, 6.28, 0.52): S.sphere(mh + [0.26 * np.cos(a), 0.012, 0.26 * np.sin(a)], 0.018, BOLT)
    S.tube(mh + [-0.08, 0.02, 0], mh + [0.08, 0.02, 0], 0.012, BOLT)
    return info


# ============================================================ paint laid by hand, in the picture's plane
def strokes(S, lines, widths, seed=5, wob=1.0):
    """round-brush strokes through world points: they wobble, swell and thin"""
    rg = np.random.default_rng(seed); img = Image.new('L', (S.W, S.H), 0); d = ImageDraw.Draw(img)
    for pts, wdt in zip(lines, widths):
        pts = np.array([scr(p) for p in pts]); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        n = max(2, int(cum[-1] * K / 1.2)); u = np.linspace(0, cum[-1], n); xs = np.interp(u, cum, pts[:, 0]); ys = np.interp(u, cum, pts[:, 1])
        w = ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 6)) * wdt * 0.45 * wob; press = 1 + 0.16 * np.sin(np.linspace(0.3, 2.8, n)) + ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 4)) * 0.3 * wob
        for k in range(n):
            r = wdt * 0.5 * press[k] * K; cx, cy = (xs[k] + w[k] * 0.3 - S.x0) * K, (S.y1 - ys[k] - w[k] * 0.3) * K; d.ellipse([cx - r, cy - r * 0.85, cx + r, cy + r * 0.85], fill=255)
    return np.asarray(img, np.float32) / 255.0


GL = {'H': (0.7, [[(0, 0), (0.02, 1)], [(0.7, 0.02), (0.68, 1)], [(0.02, 0.52), (0.69, 0.5)]]),
      'A': (0.78, [[(0, 0), (0.37, 1.0)], [(0.39, 1.0), (0.78, 0)], [(0.17, 0.36), (0.63, 0.35)]]),
      'D': (0.66, [[(0, 0), (0.02, 1)], [(0.02, 1), (0.36, 0.95), (0.6, 0.72), (0.66, 0.48), (0.58, 0.22), (0.34, 0.04), (0, 0)]]),
      'S': (0.6, [[(0.58, 0.84), (0.44, 0.97), (0.22, 1.0), (0.05, 0.86), (0.06, 0.66), (0.28, 0.53), (0.5, 0.42), (0.6, 0.24), (0.5, 0.06), (0.28, 0.0), (0.02, 0.14)]]),
      'I': (0.1, [[(0.05, 0), (0.06, 1)]]),
      'P': (0.6, [[(0, 0), (0.02, 1)], [(0.02, 1), (0.36, 0.98), (0.56, 0.85), (0.6, 0.68), (0.52, 0.52), (0.32, 0.45), (0.03, 0.46)]]),
      'Y': (0.72, [[(0, 1), (0.36, 0.5)], [(0.72, 1), (0.36, 0.5)], [(0.36, 0.5), (0.35, 0)]]),
      'R': (0.64, [[(0, 0), (0.02, 1)], [(0.02, 1), (0.36, 0.98), (0.55, 0.85), (0.58, 0.69), (0.5, 0.54), (0.3, 0.47), (0.03, 0.48)], [(0.3, 0.47), (0.64, 0)]])}


def paint(S, info):
    rg = np.random.default_rng(7); out = {}
    # SHIPYARD on her side, a hand high, brushed: no two letters quite the same height
    lines = []; x = -1.62; h = 0.46 / CP; y0 = 0.19 / CP
    for ch in 'SHIPYARD':
        wch, st = GL[ch]; jy = rg.uniform(-0.025, 0.025) * h; jh = h * rg.uniform(0.95, 1.05)
        for s2 in st: lines.append([(x + px * jh, y0 + jy + py * jh, HB) for px, py in s2])
        x += wch * jh + 0.135
    for (xd, ln) in ((-0.62, 0.11), (0.93, 0.07)): lines.append([(xd, y0 + 0.02, HB), (xd + 0.004, y0 - ln, HB)])       # the paint ran
    a = strokes(S, lines, [0.078] * (len(lines) - 2) + [0.018, 0.018]); a = ndimage.gaussian_filter(a, K * 0.004)
    dry = np.clip(0.9 + 0.2 * S.noise(0.02, aniso=10) + 0.15 * S.noise(0.2), 0, 1); worn = np.clip((S.noise(0.5) * 0.5 + S.noise(0.1) * 0.35 + 1.15) * 1.3, 0, 1)
    out['sign'] = a * dry * worn * 0.95
    # chalk: a cut line and a number on the top plate; a tick on the rolled patch
    px_, py_, pz_ = info['plate']; ch = [[(px_ - 0.7, py_, pz_ - 0.2), (px_ + 0.5, py_, pz_ - 0.26)], [(px_ + 0.15, py_, pz_ + 0.3), (px_ + 0.36, py_, pz_ + 0.3), (px_ + 0.2, py_, pz_ - 0.1)],
          [(px_ + 0.5, py_, pz_ + 0.28), (px_ + 0.62, py_, pz_ + 0.3), (px_ + 0.66, py_, pz_ + 0.14), (px_ + 0.5, py_, pz_ + 0.1), (px_ + 0.5, py_, pz_ + 0.28)], [(px_ + 0.58, py_, pz_ + 0.12), (px_ + 0.56, py_, pz_ - 0.1)]]
    out['chalk'] = ndimage.gaussian_filter(strokes(S, ch, [0.016] * len(ch), seed=3, wob=0.4), K * 0.002) * np.clip(0.75 + 0.3 * S.noise(0.03), 0, 1)
    # the shadow board's outlines, a hand wider than the tools
    ol = []; ow = []
    for kind, p0, p1 in info['outlines']:
        ol.append([p0, p1]); ow.append(0.04 if kind == 'spanner' else 0.036)
        if kind == 'spanner': ol.append([p0, (p0[0] + 0.001, p0[1], p0[2])]); ow.append(0.085); ol.append([p1, (p1[0] + 0.001, p1[1], p1[2])]); ow.append(0.07)
        else: ol.append([(p0[0] - 0.08, p0[1], p0[2]), (p0[0] + 0.08, p0[1], p0[2])]); ow.append(0.075)
    out['outline'] = ndimage.gaussian_filter(strokes(S, ol, ow, seed=9, wob=0.25), K * 0.003)
    return out


# ============================================================ light and weather
def shade(S, pt, info, night=False):
    H, W = S.H, S.W; hit = S.mat >= 0; mid = np.clip(S.mat, 0, None)
    tab = lambda key: np.array([BYID[i][key] for i in range(len(BYID))])
    alb = tab('alb')[mid] * (1 + 0.16 * S.var[..., None]); rusty = tab('rust')[mid] * hit; spc = tab('spec')[mid]; emit = tab('emit')[mid]; bmp = tab('bump')[mid]
    nv = S.nrm.astype(np.float64); depth = S.depth
    PYm = S.y1 - (np.arange(H)[:, None] + 0.5) / K + np.zeros((1, W)); PXm = S.x0 + (np.arange(W)[None, :] + 0.5) / K + np.zeros((H, 1))
    Wp = Wd(np.stack([PXm, PYm, np.where(hit, depth, 0)], -1)); wx, wy, wz = Wp[..., 0], Wp[..., 1], Wp[..., 2]
    n_big, n_mid, n_fine, n_grit = S.noise(1.6), S.noise(0.45), S.noise(0.12), S.noise(0.03)
    nw0 = nv @ RP
    side = (S.mat == HULL) & (nw0[..., 1] < 0.5); deck = (S.mat == HULL) & ~side
    isin = lambda *m: np.isin(S.mat, m)

    # ---- form: plating dished between its frames, a few real dents, the tin's corrugations
    hgt = np.zeros((H, W), np.float32)
    hgt += side * (0.0022 * np.cos(wx * 2 * np.pi / 0.62) ** 2)                                       # the frames show through the side
    dent = np.zeros((H, W), np.float32)
    for _ in range(int((S.x1 - S.x0) * (S.y1 - S.y0) * 0.32)):
        cx, cy, rr, dd = S.rng.uniform(S.x0, S.x1), S.rng.uniform(S.y0, S.y1), S.rng.uniform(0.1, 0.36), S.rng.uniform(0.006, 0.022)
        i0, i1, j0, j1 = max(0, int((cx - rr * 2.5 - S.x0) * K)), min(W, int((cx + rr * 2.5 - S.x0) * K)), max(0, int((S.y1 - cy - rr * 2.5) * K)), min(H, int((S.y1 - cy + rr * 2.5) * K))
        if i1 > i0 and j1 > j0: yy, xx = np.mgrid[j0:j1, i0:i1]; dent[j0:j1, i0:i1] -= dd * np.exp(-(((xx / K + S.x0 - cx) / rr) ** 2 + ((S.y1 - yy / K - cy) / (rr * S.rng.uniform(0.6, 1.4))) ** 2))
    hgt = hgt + dent * (bmp >= 1.0) + n_fine * 0.0004 * (bmp > 0)
    gy, gx = np.gradient(hgt * K); nv[..., 0] -= gx * np.maximum(bmp, side) * 1.0; nv[..., 1] += gy * np.maximum(bmp, side) * 1.0
    tin = isin(TIN, TIN_IN, ROOF); along = np.where(np.abs(nw0[..., 0]) > 0.6, wz, wx)                # corrugated iron: the waves run up the wall and down the roof
    ph = along * 2 * np.pi / 0.076; cw = np.cos(ph) * 0.55 * tin
    nv[..., 0] -= cw * (np.abs(nw0[..., 0]) <= 0.6)
    lap = np.clip(1 - np.abs(((wx + 0.13) % 0.76) - 0.38 + 0.38 - 0.38) / 0.012, 0, 1) * tin         # where one sheet laps the next
    nv /= (np.linalg.norm(nv, axis=-1, keepdims=True) + 1e-9); nw = nv @ RP

    # ---- paint and material
    # the side: slate paint in islands over steel; a dark boot-top brushed by hand; slime, a pale tide mark, barnacles
    # (never islands from blobby noise: that is camouflage) one coat, scraped in long strokes where she has lain alongside
    # things, rubbed through under the strake and beside each seam, chipped in specks
    scr_h = S.noise(0.035, aniso=22); scr_b = S.noise(0.3, aniso=7)
    scrape = np.clip((scr_h * 0.8 + scr_b * 0.9 - 1.25) * 1.6, 0, 1) * np.clip(1.25 - np.abs(wy - 0.4) / 0.42, 0.15, 1)
    sdist = np.min(np.stack([np.abs(wx - q) for q in (-5.15, -3.72, -1.22, 1.33, 3.62, 5.15)]), 0)
    keep = np.clip(1 - scrape - 0.5 * np.exp(-(sdist / 0.05) ** 2) * (0.5 + 0.5 * n_fine) - np.clip((wy - (D - 0.34)) / 0.1, 0, 1) * (0.55 + 0.3 * n_fine) - 0.35 * np.clip(n_grit * 0.7 + n_fine * 0.6 - 1.3, 0, 1), 0, 1) * side
    bline = 0.17 + 0.03 * S.noise(1.1) + 0.01 * n_mid; boot = np.clip((bline - wy) * 40, 0, 1)
    pcol = np.array([0.25, 0.285, 0.32])[None, None] * (1 + 0.07 * n_mid[..., None]) * (1 - boot[..., None]) + np.array([0.07, 0.078, 0.088])[None, None] * boot[..., None]
    alb = alb * (1 - 0.88 * keep[..., None]) + pcol * 0.88 * keep[..., None]
    sg = pt['sign'] * side * np.clip(keep * 0.5 + 0.62, 0, 1); alb = alb * (1 - sg[..., None]) + np.array([0.64, 0.615, 0.53]) * sg[..., None]
    rusty = rusty * (1 - 0.7 * sg)
    # the deck: worn plate, brighter where boots go, seams welded, chalk on the new plate
    dk = np.array([0.37, 0.368, 0.355]) * (1 + 0.1 * n_mid[..., None] + 0.05 * n_fine[..., None])
    walk = np.clip(np.exp(-((wz - 1.5) / 0.38) ** 2) * (0.6 + 0.5 * n_mid) * np.clip((wx + 4.3) / 0.8, 0, 1) * np.clip((5.9 - wx) / 0.6, 0, 1), 0, 1) * 0.55
    dk = dk * (1 - walk[..., None]) + np.array([0.47, 0.47, 0.46]) * walk[..., None]
    alb = np.where(deck[..., None], dk, alb)
    dseam = np.zeros((H, W))
    for xs in (-5.15, -2.6, -0.1, 2.45, 5.15): dseam = np.maximum(dseam, np.exp(-((wx - xs - 0.02 * np.sin(wz * 5 + xs)) / 0.014) ** 2))
    for zs in (-0.72, 0.75): dseam = np.maximum(dseam, np.exp(-((wz - zs - 0.015 * np.sin(wx * 3 + zs)) / 0.02) ** 2))
    dseam = dseam * deck; alb = alb * (1 - 0.45 * dseam[..., None])
    ck = pt['chalk'] * (S.mat == PLATE) * (nw0[..., 1] > 0.6); alb = alb * (1 - 0.8 * ck[..., None]) + np.array([0.74, 0.73, 0.69]) * 0.8 * ck[..., None]
    # mill scale on new plate: blue-grey, lighter scuffs
    pl = (S.mat == PLATE); alb = np.where(pl[..., None], alb * (1 + 0.12 * n_mid[..., None] + 0.06 * n_grit[..., None]), alb)
    # the shadow board: an outline of dark paint for every tool
    ob = pt['outline'] * (S.mat == PALEWD) * (np.abs(nw0[..., 2]) > 0.6) * (wz < -1.5); alb = alb * (1 - 0.72 * ob[..., None]) + np.array([0.13, 0.15, 0.17]) * 0.72 * ob[..., None]
    # timber: grain along the baulk, weathered silver on top
    g_x = S.noise(0.02, aniso=14); g_v = S.noise(0.02, aniso=1 / 14); tim = isin(TIMBER, PALEWD, OILWD)
    horiz = np.abs(nw0[..., 2]) > 0.75
    grain = np.where(horiz & (S.mat != PALEWD), g_x, g_v)
    alb = np.where(tim[..., None], alb * (1 + 0.13 * grain[..., None] + 0.06 * n_fine[..., None]), alb)
    alb = np.where((tim & (S.mat != OILWD))[..., None], alb * (1 - 0.25 * np.clip(nw0[..., 1], 0, 1)[..., None]) + np.array([0.44, 0.43, 0.40]) * 0.25 * np.clip(nw0[..., 1], 0, 1)[..., None], alb)
    # tin: sheets of slightly different tone, zinc gone grey
    sheet = np.floor((wx + 0.13) / 0.76); tone = 0.06 * np.sin(sheet * 12.9898) ; alb = np.where(tin[..., None], alb * (1 + tone[..., None] + 0.05 * n_mid[..., None]), alb)
    # rope: its lay
    rp = isin(ROPE, TARROPE); alb = np.where(rp[..., None], alb * (1 + 0.16 * np.sin((PXm + PYm) * K * 0.9 / SS)[..., None]), alb)
    # the wire wound on the winch's drum, the tyres' tread
    wr = (S.mat == WIRE); alb = np.where(wr[..., None], alb * (1 + 0.14 * np.sin(wz * 330)[..., None]), alb)

    # ---- rust: it runs from seams, bolts and steps down what stands, lies where water stands on what is flat, eats low edges
    dz = np.where(hit, depth, -50.0)
    stepe = np.clip((ndimage.maximum_filter(dz, size=max(3, int(0.03 * K))) - dz) / 0.05, 0, 1) * hit
    upk = np.clip(nw[..., 1], 0, 1); wall = 1 - np.clip(np.abs(nw[..., 1]) * 1.6, 0, 1)
    src = (isin(BOLT, WELD)).astype(np.float32) + stepe * 0.45 + lap * 0.5
    weep = np.zeros((H, W), np.float32); acc = np.zeros(W, np.float32); dec = np.exp(-1 / (0.42 * K)); jit = ndimage.gaussian_filter1d(0.7 + 0.6 * S.rng.random(W).astype(np.float32), 1.2)
    for j in range(H): acc = acc * dec * (0.985 + 0.015 * jit) + src[j] * jit; weep[j] = acc; acc = acc * hit[j]
    weep = np.clip(ndimage.gaussian_filter(weep, (K * 0.01, K * 0.005)) * 0.15 / (0.02 * K) * (0.8 + 0.2 * np.clip(S.noise(0.07, aniso=0.2), -1, 1)), 0, 1) * wall
    n_run = S.noise(0.5, aniso=0.4); n_run2 = S.noise(0.1, aniso=0.3)
    low = np.clip((0.42 - wy) * 0.9, 0, 0.45) * side * (wy > -0.1)                                         # the side rusts toward the water
    roofm = (S.mat == ROOF); eave = np.clip((wz + 0.55) / 0.5, 0, 1) * roofm; lapn = np.exp(-((((wx + 0.13) % 0.76) - 0.38) / 0.09) ** 2) * roofm
    fl0 = (n_big * 0.55 + n_run * 0.6) * (1 - 0.6 * roofm) + np.clip(-nw[..., 1], 0, 1) * 0.9 + low - 1.5 + (0.5 + 0.75 * eave * (0.6 + 0.4 * S.noise(0.12, aniso=0.25)) + 0.8 * lapn * (0.5 + 0.5 * S.noise(0.3, aniso=0.2))) * roofm + 0.5 * (S.mat == DRUM_B)
    flake = np.clip(fl0 * 2.6 + n_run2 * 0.4 + n_fine * 0.25, 0, 1) ** 0.8 * (1 - 0.6 * upk * deck); core = np.clip(fl0 * 2.0 - 0.5 + n_fine * 0.3, 0, 1)
    speck = np.clip((n_grit * 0.6 + n_fine * 0.7 + n_mid * 0.5 - 2.0) * 2.0, 0, 1)
    foot = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean()), K * 0.05) - dz) / 0.12, 0, 1) * deck     # round the feet of what stands on the deck
    pond = np.clip((S.noise(0.9) * 0.7 + n_mid * 0.5 - 0.95) * 2.2, 0, 1) * deck * (1 - walk * 1.5)
    rust = np.clip(flake * 0.95 + speck * 0.5 + weep * 1.0 + pond * 0.35 + foot * 0.3 + dseam * 0.3, 0, 1) * rusty * (1 - 0.9 * ((wy < -0.03) & side))
    RC = np.array([0.27, 0.155, 0.095]); RD = np.array([0.13, 0.072, 0.05]); rcol = RC + (RD - RC) * np.clip(core * 0.9 + 0.25 * n_fine, 0, 1)[..., None]
    alb = alb * (1 - rust[..., None]) + rcol * rust[..., None]
    nv[..., 0] -= np.gradient(rust * 0.006 * K, axis=1) * 0.6; nv[..., 1] += np.gradient(rust * 0.006 * K, axis=0) * 0.6
    nv /= (np.linalg.norm(nv, axis=-1, keepdims=True) + 1e-9); nw = nv @ RP
    # ---- the waterline: a pale tide mark, slime below it, barnacle crust in sheets, weed's own variety
    tide = np.exp(-((wy - 0.13 - 0.03 * n_mid) / 0.05) ** 2) * side * (0.5 + 0.5 * n_fine); alb = alb * (1 - 0.3 * tide[..., None]) + np.array([0.5, 0.5, 0.47]) * 0.3 * tide[..., None]
    slime = np.clip((0.07 + 0.03 * n_mid - wy) / 0.09, 0, 1) * np.clip((wy + 0.95) / 0.8, 0.12, 1) * side * (0.7 + 0.3 * np.clip(S.noise(0.08, aniso=0.25), -1, 1))
    alb = alb * (1 - 0.7 * slime[..., None]) + np.array([0.085, 0.10, 0.07]) * 0.7 * slime[..., None]
    wd = (S.mat == WEED); alb = np.where(wd[..., None], alb * (1 + 0.15 * n_fine[..., None]) * np.clip(1.25 + (wy * 1.2)[..., None], 0.55, 1.3), alb)
    ms = (S.mat == MUSSEL); alb = np.where(ms[..., None], alb + np.array([0.3, 0.3, 0.27]) * np.clip(n_grit - 1.0, 0, 1)[..., None] * 0.6, alb)
    # grime: where water sits against something, in the deck's corners; oil under the winch and the drums
    grime = np.clip(foot * 0.8 + 0.12 * np.clip(n_big, 0, 1), 0, 0.6) * deck; alb = alb * (1 - 0.3 * grime[..., None])
    oil = (np.exp(-(((wx - 1.45) / 0.55) ** 2 + ((wz - 0.3) / 0.5) ** 2)) + np.exp(-(((wx - 1.1) / 0.5) ** 2 + ((wz + 1.2) / 0.35) ** 2)) * 0.8) * deck * (0.6 + 0.4 * n_mid); alb = alb * (1 - 0.5 * np.clip(oil, 0, 1)[..., None])

    # ---- contact shade and the broad shade of big things
    occ = np.clip((ndimage.maximum_filter(dz, size=int(0.14 * K)) - dz) / 0.4, 0, 1); occ = ndimage.gaussian_filter(occ, K * 0.012) * 0.5
    occ2 = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean()), K * 0.25) - dz) / 1.2, 0, 1) * 0.3 * hit
    inshed = (wx > 2.2) & (wx < 6.0) & (wz < -0.12) & (wy > D) & hit                                       # under its roof
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.1, 0, 1) * hit; rim = np.clip(1 - nv[..., 2], 0, 1) ** 3

    def shadow(Lv, reach=3.2):
        q = 2 if SS == 2 else 1; dzs = dz[::q, ::q]; Ks = K / q; sh = np.zeros(dzs.shape, np.float32); n_st = int(reach * Ks)
        for i in range(2, n_st, 1):
            t = i / Ks; ox, oy = int(round(Lv[0] * t * Ks)), int(round(-Lv[1] * t * Ks))
            if ox == 0 and oy == 0: continue
            shifted = np.full(dzs.shape, -50.0, np.float32)
            ys0, ys1 = max(0, -oy), min(dzs.shape[0], dzs.shape[0] - oy); xs0, xs1 = max(0, -ox), min(dzs.shape[1], dzs.shape[1] - ox)
            if ys1 <= ys0 or xs1 <= xs0: continue
            shifted[ys0:ys1, xs0:xs1] = dzs[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
            d = shifted - (dzs + Lv[2] * t); sh = np.maximum(sh, ((d > 0.03) & (d < 1.3)) * np.float32(1 - 0.45 * t / reach))
        sh = ndimage.gaussian_filter(sh, 1.6); return np.repeat(np.repeat(sh, q, 0), q, 1)[:H, :W] if q > 1 else sh

    if not night:
        Lw = unit([-0.42, 0.74, 0.52]); Lv = RP @ Lw; sh = shadow(Lv)
        dif = np.clip(nv @ Lv, 0, 1) * (1 - 0.7 * sh); Hh = unit(Lv + np.array([0, 0, 1.0])); spec = np.clip(nv @ Hh, 0, 1) ** 26 * (1 - sh)
        SUN = np.array([1.0, 0.95, 0.86]) * 1.5; SKY = np.array([0.36, 0.42, 0.50]); SEA = np.array([0.07, 0.10, 0.11])
        amb = SKY * (0.45 + 0.55 * np.clip(nw[..., 1] * 0.5 + 0.5, 0, 1))[..., None] * (1 - 0.3 * inshed[..., None]) + np.array([0.52, 0.50, 0.45]) * (inshed * np.clip(nw[..., 2] * 0.75 + 0.25 + 0.5 * np.clip(nw[..., 1], 0, 1), 0, 1) * np.clip(1.35 - (wy - D) / 2.0, 0.35, 1))[..., None] + SEA * np.clip(-nw[..., 1], 0, 1)[..., None] + np.clip(nv[..., 2], 0, 1)[..., None] * 0.07
        col = alb * (amb + SUN * dif[..., None]) * (1 - occ[..., None]) * (1 - occ2[..., None]) + (spec * spc)[..., None] * 0.8
        gl = (S.mat == GLASS); col = np.where(gl[..., None], alb * (0.5 + 0.9 * np.clip(0.5 - 0.5 * nv[..., 1] + 0.25 * n_mid, 0, 1))[..., None] + np.array([0.10, 0.13, 0.16]) * 0.6, col)   # the sky in the glass
        ln = (S.mat == LENS); col = np.where(ln[..., None], alb * (0.45 + 0.5 * dif + 0.2)[..., None], col)
        col = col * (1 - 0.38 * edge[..., None]) * (1 - 0.22 * rim[..., None]); col = np.clip(col, 0, 1) ** 1.08 * 1.04
    else:
        # the night: a little moon from the same side, and the yard's three lamps, bone
        Lw = unit([-0.42, 0.74, 0.52]); Lv = RP @ Lw; sh = shadow(Lv)
        MOON = np.array([0.075, 0.095, 0.135]); col = alb * (MOON * (0.5 + 0.9 * np.clip(nv @ Lv, 0, 1) * (1 - 0.7 * sh) + 0.4 * np.clip(nw[..., 1], 0, 1))[..., None] * (1 - 0.6 * inshed[..., None]))
        BONE = np.array([1.0, 0.93, 0.80])
        for k, (Lp, look, pw, r0, cone) in enumerate(info['lights']):
            dv = Wp - np.asarray(Lp); dist = np.linalg.norm(dv, axis=-1) + 1e-6; dh = dv / dist[..., None]
            ndl = np.clip(-(nw * dh).sum(-1), 0, 1); spot = np.clip(((dh @ unit(look)) - cone) / (1 - cone) * 1.6, 0, 1) ** 1.2; att = 1 / (1 + (dist / r0) ** 2)
            if k == 1: spot = spot * np.clip(inshed + np.clip((wz + 0.1) * -4 + 1, 0, 1) * (wx > 2.0) * (wx < 6.2) * (wz < 1.0), 0, 1)       # the pendant lights the shed and a little of the deck before it
            lsh = shadow(RP @ unit(np.asarray(Lp) - np.array([info['lcen'][k][0], D + 0.6, info['lcen'][k][1]])), reach=1.2) * 0.6 if k != 1 else 0
            col = col + alb * BONE * (pw * ndl * spot * att * (1 - 0.75 * lsh))[..., None] + (spc * pw * spot * att * np.clip(nv[..., 2], 0, 1) ** 8 * 0.4)[..., None]
        col = col * (1 - occ[..., None]) * (1 - occ2[..., None] * 0.6)
        gl = (S.mat == GLASS); grime = np.clip(0.75 + 0.2 * n_fine - 0.25 * np.clip(S.noise(0.2, aniso=0.4), 0, 1.5), 0.3, 1)
        col = np.where(gl[..., None], np.array([0.78, 0.735, 0.62]) * (0.62 * grime)[..., None], col)
        ln = (S.mat == LENS); col = np.where(ln[..., None], np.array([1.0, 0.97, 0.88]), col)
        col = col * (1 - 0.3 * edge[..., None] * ~ln[..., None]); col = np.clip(col, 0, 1) ** 0.94
    return np.dstack([np.clip(col, 0, 1), hit.astype(float)])


def render(S, pt, info, night=False):
    img = shade(S, pt, info, night); im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
    return im.resize((S.W // SS, S.H // SS), Image.LANCZOS) if SS > 1 else im


if __name__ == '__main__':
    BOX = (-7.3, 7.3, -1.45, 6.05)
    S = Yard(*BOX); info = build(S); pt = paint(S, info)
    L = [np.asarray(p, float) for p in info['lamps']]
    # where each lamp is, which way it looks, its strength, its reach, how wide its cone; and the middle of what it lights (for its shadows)
    info['lights'] = [(L[0], [-0.45, -0.85, -0.25], 5.5, 1.7, 0.45), (L[1], [0, -1, 0.25], 2.2, 1.5, -0.3), (L[2], [-0.25, -0.9, 0.35], 5.0, 2.2, 0.05)]
    info['lcen'] = [(-2.6, 0.2), (3.6, -1.0), (4.6, 1.0)]
    day = render(S, pt, info, False); night = render(S, pt, info, True)
    out = {'ppm': PPM, 'box': BOX, 'W': round(BOX[1] - BOX[0], 3), 'H': round(BOX[3] - BOX[2], 3), 'WL': BOX[3],
           'lamps': [[round(float(v), 3) for v in scr(p)] for p in L], 'hook': info['hook'], 'window': info['window'], 'deck': round(float(scr((0, D, 1.56))[1]), 3)}
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', (day.width, day.height * 2 + 8), (150, 170, 190, 255)); bg = Image.new('RGBA', day.size, (150, 172, 192, 255)); bg.alpha_composite(day); pv.paste(bg, (0, 0))
        bn = Image.new('RGBA', day.size, (14, 18, 28, 255)); bn.alpha_composite(night); pv.paste(bn, (0, day.height + 8))
        pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/yard', exist_ok=True)
        day.save('assets/yard/yard.webp', quality=92, method=6); night.save('assets/yard/yard_night.webp', quality=92, method=6)
    print(json.dumps(out))
