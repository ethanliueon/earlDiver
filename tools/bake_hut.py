# (10.0.2, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs")
# Margaret's hut as a modelled, lit, baked solid, made the way tools/bake_haul.py made the Haul (its ray-caster and
# materials are imported from there). What it is has not changed: the owner's photograph of a spherical habitat pod in a
# cradle on skids (belt band, round door with a lever, bolted porthole, lamps on stalks), standing in the kelp at about
# 30 m under her own boat. It was a flat painting in code (js/origins_art.js hutArt). Margaret lives here: a home, not a
# base, and at 30 m by day it is lit, so it is grown over with shallow-water life where the Haul has only glass sponge.
#
# References. Growth, from iNaturalist (downloaded to a scratch folder, never into the game):
#  - plumose anemone, Metridium farcimen (observations 63939062, 31567661): a smooth pale column and a full white
#    frilled crown; they stand in groups on anything hard. Here: on the pod's west crown, the rack and the sign post.
#  - giant kelp, Macrocystis pyrifera (111020045, 26702067): the holdfast is a cone of branching root-like haptera, the
#    stipes thin and round. Here: holdfasts on the skid's end and the pod's crown, their stipes cut back to stubs
#    (the world's own kelp sways round the hut; a baked blade would stand still beside it).
#  - giant acorn barnacle, Balanus nubilus (294299623, 3707767): squat grey-white cones with a dark mouth, crowded
#    together. Here: on the skids, the legs and the cribbing, in clusters, low down.
#  - lacy crust bryozoan, Membranipora membranacea (109715280, 137571419): a thin pale lace in round patches. Here: pale
#    patches in the paint's worn areas.  Purple urchin, Strongylocentrotus purpuratus (26303739): its bare test, among
#    the shells in her catch bag.
# The hardware: Wikimedia Commons refused this machine's requests on the day (HTTP 429, "too many requests", for the
# API and for Special:FilePath; en.wikipedia.org is not reachable from here at all), so the hardware is from memory of
# the things and is to be checked against pictures when Commons answers (Category:Underwater habitats, Hydrolab,
# Tektite habitat, Conshelf, SEALAB, Category:Diving bells, Category:Lobster traps): Hydrolab and the Conshelf II
# "deep cabin" (a small pressure vessel on a legged base, a round hatch, bolted viewports, umbilicals to the surface),
# a bolted spherical bell (equator band, meridian welds, a lifting lug), the half-round lath lobster pot with its
# netted ends and funnel eye, a yard's timber cribbing.
#
# The ground here slopes (the shelf rises east, about a metre in four; it differs with the world's seed), so nothing is
# baked standing on a floor. Each piece is its own picture with its feet run on down, and the game stands it on the
# real sand and cuts it there (js/hut.js):
#  - pod.webp: the pod in its cradle. A sphere 3.2 m across: old bone paint mostly gone, a slate belt band with its
#    two rows of bolts, meridian welds and a polar cap, three plates patched on (slate off a boat, oxide primer, a new
#    one), the round door on its bolted coaming turned to the viewer with its small lit window, lever, hinge and
#    dogs, a bolted porthole on the east shoulder, a lifting lug, the hose and cable going up toward the boat, two
#    lamps on bent pipe stalks (bone glass), the arm her slate hangs from. The cradle: a saddle ring on four splayed
#    legs with gussets, two skids turned up at the ends, tie rods with turnbuckles to the belt. On it: two gas bottles
#    strapped to the west legs, a plank porch east of the door with a crate of stock, a small box and two clay pots
#    she keeps anemones in. The game turns this picture about the skid's east end while it is "down on its bad leg".
#  - crib_sag.png, crib_fixed.png: the cribbing under the skid's west end, as deep as any slope needs. Sagging: the
#    top baulk split and slumped, a piece kicked out. Fixed: the pale new timber he brought, wedged under the skid.
#  - rack.webp: her pots on a levelled plank staging west of the pod: three half-round lath pots with netted ends,
#    floats in a net bag on the post, a coil of line, a bucket; a back board behind them.
#  - post.webp: a post up the slope with MARGARET'S brushed on two planks (the world's own painted signs keep their
#    capitals) and an arrow toward the pod; the drying line's far end is tied to it.
#  - line.png: what hangs on the line, each in its own cell so the game can let it swing: a pair of fins by their
#    straps, a mesh catch bag of shells, a hank of line, a string of three small floats.
#  - slate.png: her slate in its wooden frame (the game chalks what is owed on it and hangs it from the lamp arm).
#  - bits.png: what lies in the sand at her feet, bedded by the game at the real floor: clam valves, a clump of mussel
#    shells, an urchin's test among pebbles.
# Palette: slate, warm grey worn steel, bone, rust, weathered paint. No yellow, orange, amber or brass; the lamps bone.
# Light from above and a little to the east and front (the surface), an open cool ambient; cast shadows from the depth
# buffer. True colour: the game's depth veil and light map do the rest.
# Usage: python3 tools/bake_hut.py [--quick] [--preview out.png]     (prints the numbers js/hut.js HUT must match)
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
from bake_haul import (Scene, mat, MATS, BYID, rot, unit, sag, bezier, lamp_head, K, PPM, SS, STEEL, PIPE, P_SLATE, P_OXIDE, P_NEW,
                       WELD, BOLT, DARK, RUBBER, TIMBER, PALEWD, ENDG, WIRE, TWINE, CHAIN, FLOAT_A, FLOAT_B, BOARD, GLASS, LENS, LAMP, BLACK)

POD = mat('pod', (0.42, 0.41, 0.39), rust=0.75, spec=0.06, bump=1.0)            # the sphere: bare warm grey steel, old bone paint left on it
BELT = mat('belt', (0.24, 0.29, 0.335), rust=0.4, spec=0.05, bump=0.6)         # the belt band, slate paint
DOOR = mat('door', (0.20, 0.235, 0.265), rust=0.55, spec=0.07, bump=0.5)        # the hatch, the same slate, kept up better
NEWWD = mat('newwood', (0.60, 0.53, 0.42), spec=0.0, bump=0.3, silt=0.15)      # the timber he brought: not yet grey
ANEMW = mat('anemw', (0.74, 0.73, 0.68), spec=0.04, silt=0.0)                  # plumose anemones
ANEMC = mat('anemc', (0.62, 0.57, 0.50), spec=0.05, silt=0.0)                  # their columns
BARN = mat('barn', (0.47, 0.455, 0.42), spec=0.0, silt=0.2)                    # barnacles
KELP = mat('kelp', (0.25, 0.215, 0.12), spec=0.10, silt=0.0)                   # holdfasts and cut stipes
CLAY = mat('clay', (0.39, 0.265, 0.21), spec=0.0, silt=0.6)                    # her pots for anemones
MESH = mat('mesh', (0.40, 0.375, 0.30), spec=0.0, silt=0.0)                    # netting: twine knotted in diamonds over the dark inside
SHELL = mat('shell', (0.70, 0.66, 0.60), spec=0.08, silt=0.1)
SLATEB = mat('slateb', (0.075, 0.085, 0.095), spec=0.03, silt=0.0)            # the slate's face
HEMP = mat('hemp', (0.40, 0.355, 0.27), spec=0.0, silt=0.2)                    # her lines are hemp, not the Haul's tarred rope
FIN = mat('fin', (0.115, 0.14, 0.16), spec=0.10, silt=0.0)                     # old rubber fins
TIN = mat('tin', (0.36, 0.37, 0.37), rust=0.9, spec=0.08, bump=0.4)            # a galvanised bucket, the gas bottles' bands
BOTL = mat('bottle', (0.50, 0.49, 0.45), rust=0.7, spec=0.09, bump=0.3)        # gas bottles, bone paint
WINDOW = mat('window', (0.84, 0.81, 0.70), spec=0.3, silt=0.0, emit=0.92)        # her two lit windows, bone
MUSSEL = mat('mussel', (0.10, 0.115, 0.15), spec=0.16, silt=0.25)               # mussel shells, blue-black
TEST = mat('test', (0.50, 0.52, 0.47), spec=0.02, silt=0.2)                    # an urchin's bare test
PEBBLE = mat('pebble', (0.36, 0.355, 0.34), spec=0.03, silt=0.8)
BYID.update({v['id']: v for v in MATS.values()})

AX, UP, FR = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
CY, PR = 1.93, 1.6                                  # the pod: its centre above the skids' underside, its radius
C0 = np.array([0, CY, 0.0])


def on_pod(lon, lat, off=0.0):
    """a point on the sphere: lon from the viewer's axis toward east, lat up, both in degrees"""
    lo, la = np.radians(lon), np.radians(lat)
    return C0 + (PR + off) * np.array([np.sin(lo) * np.cos(la), np.sin(la), np.cos(lo) * np.cos(la)])


def arc(c, axis, ref, R, a0, a1, n=24):
    """points on a circle about `axis`, angles measured from `ref` (so a hoop stands the way it is meant to)"""
    axis = unit(axis); p = unit(np.asarray(ref, float) - (np.asarray(ref, float) @ axis) * axis); q = np.cross(axis, p)
    f = np.linspace(a0, a1, n); return np.asarray(c, float) + R * (np.outer(np.cos(f), p) + np.outer(np.sin(f), q))


# ============================================================ growth
def plumose(S, at, h, seed, d=UP):
    """a plumose anemone: a smooth column, a little waisted, and a full frilled crown made of many small lobes"""
    rg = np.random.default_rng(300 + seed); at = np.asarray(at, float); d = unit(d); side = unit(np.cross(d, FR) + 1e-6)
    v = np.linspace(0, 1, 10); bend = rg.uniform(-0.12, 0.12) * h
    col = [at + d * h * 0.72 * q + side * bend * q * q for q in v]; r = h * (0.2 - 0.05 * np.sin(v * np.pi) + 0.06 * v)
    S.sweep(col, r, ANEMC, var=rg.uniform(-0.3, 0.3), step=0.3)
    top = col[-1]; cr = h * 0.4
    for k in range(60):
        a, b = rg.uniform(0, 2 * np.pi), rg.uniform(-0.35, 1.0)
        o = (np.cos(a) * side + np.sin(a) * FR) * np.cos(b) * cr + d * (np.sin(b) * cr * 0.55 + cr * 0.15)
        S.sphere(top + o, cr * rg.uniform(0.1, 0.2), ANEMW, var=rg.uniform(-0.9, 0.5))


def barnacles(S, at, n, spread, seed, out=FR):
    """a cluster of acorn barnacles: squat cones crowded together, each with its dark mouth"""
    rg = np.random.default_rng(400 + seed); at = np.asarray(at, float); out = unit(out)
    a = unit(np.cross(out, [0.2, 1, 0.1])); b = np.cross(out, a)
    for k in range(n):
        f = rg.uniform(0, 2 * np.pi); q = spread * rg.uniform(0, 1) ** 1.2 * 0.8; r = rg.uniform(0.018, 0.05) * (1 - 0.4 * q / spread)
        p = at + (np.cos(f) * a + np.sin(f) * b * 0.7) * q
        S.ellip(p, (r, r, r * 0.75), BARN, var=rg.uniform(-0.9, 0.3)); S.sphere(p + out * r * 0.68, r * 0.24, DARK)


def holdfast(S, at, size, seed, stubs=3, d=UP):
    """a kelp holdfast: a cone of branching root-like haptera gripping what it sits on, its stipes cut back to stubs"""
    rg = np.random.default_rng(500 + seed); at = np.asarray(at, float); d = unit(d); a = unit(np.cross(d, FR) + 1e-6)
    for k in range(22):
        f = rg.uniform(0, 2 * np.pi); o = np.cos(f) * a + np.sin(f) * FR; ln = size * rg.uniform(0.6, 1.1)
        top = at + d * size * rg.uniform(0.35, 0.7) + o * size * 0.08
        mid = at + d * size * 0.3 + o * ln * 0.55; foot = at + o * ln - d * size * 0.06
        S.sweep(bezier([top, mid, foot], 9), np.linspace(size * 0.085, size * 0.04, 9), KELP, var=rg.uniform(-0.5, 0.5), step=0.35)
    for k in range(stubs):
        ln = size * rg.uniform(0.9, 2.6); lean = rg.uniform(-0.35, 0.35); b0 = at + d * size * 0.55
        S.sweep(bezier([b0, b0 + d * ln * 0.5 + a * lean * ln * 0.2, b0 + d * ln + a * lean * ln], 10), np.linspace(size * 0.075, size * 0.05, 10), KELP, var=rg.uniform(-0.3, 0.6))


# ============================================================ small made things
def crate(S, c, h, seed, m=TIMBER):
    """a crate of planks (the Haul's), the dark inside seen through the gaps, battens on its face, a lid"""
    cx, cy, cz = c; hx, hy, hz = h; r2 = np.random.default_rng(seed); n = max(3, int(round(hy * 2 / 0.17))); ph2 = hy * 2 / n; rl = r2.uniform(-0.01, 0.01)
    S.box((cx, cy, cz - 0.02), (hx - 0.02, hy - 0.01, hz - 0.01), ENDG, rot(roll=rl), bev=0.01, var=-1.5, warp=0.3)
    for k in range(n): S.box((cx + r2.uniform(-0.01, 0.01), cy - hy + ph2 * (k + 0.5), cz), (hx + r2.uniform(-0.01, 0.01), ph2 / 2 - r2.uniform(0.003, 0.008), hz), m, rot(roll=rl + r2.uniform(-0.006, 0.006)), bev=0.014, var=r2.uniform(-0.55, 0.55), warp=0.3)
    for sg in (-1, 1): S.box((cx + sg * (hx - 0.065), cy, cz + hz + 0.012), (0.05, hy + 0.01, 0.016), m, rot(roll=rl), bev=0.01, var=r2.uniform(-0.2, 0.5), warp=0.3)
    S.box((cx, cy + hy + 0.016, cz), (hx + 0.03, 0.018, hz + 0.03), m, rot(roll=rl), bev=0.01, var=r2.uniform(-0.2, 0.4), warp=0.3)


def lobster_pot(S, c, yaw, seed, L=0.5, R=0.37):
    """a half-round lath pot: three bent hoops on a slatted base, laths along it with gaps, netted ends, a funnel eye"""
    rg = np.random.default_rng(600 + seed); c = np.asarray(c, float); M = rot(yaw=yaw); a = M[:, 0]; w = M[:, 2]
    S.box(c + UP * 0.02, (L + 0.02, 0.022, R + 0.02), PALEWD, M, bev=0.01, var=rg.uniform(-0.4, 0.3))                      # the base
    def keep(sax, n, P): return P[..., 1] > c[1] + 0.03
    S.cyl(c + UP * 0.03, a, R - 0.03, L - 0.01, MESH, caps=False, mask=keep, var=rg.uniform(-0.2, 0.2))                      # the netting under the laths
    for sg in (-1, 1):                                                                                                   # the netted ends
        e = c + UP * 0.03 + a * sg * (L - 0.012)
        S.ellip(e, (0.012, R - 0.03, R - 0.03), MESH, M, cut=lambda P: P[..., 1] > c[1] + 0.03, var=-0.2)
        S.sweep(arc(e + a * sg * 0.02, a, UP, 0.105, 0, 2 * np.pi, 26) + UP * 0.13, 0.014, HEMP)                           # the eye's ring
        S.ellip(e + a * sg * 0.012 + UP * 0.13, (0.012, 0.092, 0.092), BLACK, M)
    for u in (-1, 0, 1):                                                                                                 # hoops
        f = np.linspace(0, np.pi, 22); S.sweep(c + UP * 0.03 + a * u * (L - 0.015) + R * (np.outer(np.cos(f), w) + np.outer(np.sin(f), UP)), 0.019, TIMBER, var=rg.uniform(-0.3, 0.3))
    for k, f in enumerate(np.linspace(0.1, np.pi - 0.1, 9)):                                                           # laths, none quite true
        if k == 2 + seed % 4 and seed % 2: continue                                                                          # one lath gone from an old pot
        o = np.cos(f) * w + np.sin(f) * UP; p = c + UP * 0.03 + o * (R + 0.012)
        S.box(p + a * rg.uniform(-0.01, 0.01), (L + rg.uniform(0.0, 0.03), 0.01, 0.04), PALEWD, np.stack([a, o, np.cross(a, o)], -1), bev=0.006, var=rg.uniform(-0.6, 0.5))


def net_bag(S, top, r, seed, fill=(), cord=0.3):
    """a mesh bag hanging from a cord: a sack full in the middle, gathered at the neck, a few things showing through"""
    rg = np.random.default_rng(700 + seed); top = np.asarray(top, float); c = top - UP * (cord + r * 1.25)
    S.sweep([top, top - UP * cord], 0.008, HEMP)
    v = np.linspace(0, 1, 14); S.sweep([top - UP * (cord + r * 2.4 * q) for q in v], r * (0.12 + 0.95 * np.sin(np.clip(v * 1.15, 0, 1) * np.pi) ** 0.7), MESH, var=0.1, step=0.2)
    for (dx, dy, dz, rr, m) in fill: S.sphere(c + [dx * r, dy * r, r * 0.55 + dz * r], rr * r, m, var=rg.uniform(-0.4, 0.4))
    S.ring(top - UP * (cord + 0.02), UP, r * 0.16, 0.012, HEMP)


# ============================================================ the pod in its cradle
def build_pod(S):
    rg = S.rng; info = {}
    S.sphere(C0, PR, POD)
    # the belt band and its two rows of bolts
    S.cyl(C0, UP, PR + 0.034, 0.2, BELT, caps=False)
    for sg in (-1, 1):
        f = np.radians(np.arange(-88, 89, 1.4)); S.sweep(np.stack([(PR + 0.02) * np.sin(f), np.full(len(f), CY + sg * 0.205), (PR + 0.02) * np.cos(f)], -1), 0.016 + rg.uniform(0, 0.008, len(f)), WELD)
        for lon in np.arange(-84, 85, 6.0):
            lo = np.radians(lon + rg.uniform(-0.5, 0.5)); S.sphere((np.sin(lo) * (PR + 0.04), CY + sg * 0.135, np.cos(lo) * (PR + 0.04)), 0.021, BOLT)
    # meridian welds, each a little off true, and the polar cap's
    for lon in (-71, -33, 9, 47, 79):
        for (la0, la1) in ((8.5, 61), (-8.5, -88)):
            la = np.linspace(la0, la1, 90); lo = lon + ndimage.gaussian_filter1d(rg.standard_normal(90), 9) * 1.2
            S.sweep([on_pod(a, b, 0.002) for a, b in zip(lo, la)], 0.012 + rg.uniform(0, 0.007, 90), WELD)
    lo = np.linspace(-180, 180, 200); S.sweep([on_pod(a, 61 + 0.6 * np.sin(a * 0.11), 0.002) for a in lo], 0.013 + rg.uniform(0, 0.007, 200), WELD)
    # plates patched on, their edges never square, a lumpy bead all round
    def patch(lo0, lo1, la0, la1, m, seed):
        r2 = np.random.default_rng(seed); ph = r2.uniform(0, 6.28, 6)
        def e(v, k): return 2.2 * np.sin(v * 0.11 + ph[k]) + 0.9 * np.sin(v * 0.31 + ph[k + 1])
        def cut(P):
            q = (P - C0) / (PR + 0.02); la = np.degrees(np.arcsin(np.clip(q[..., 1], -1, 1))); lo = np.degrees(np.arctan2(q[..., 0], q[..., 2]))
            return (lo > lo0 + e(la, 0)) & (lo < lo1 + e(la, 2)) & (la > la0 + e(lo, 1)) & (la < la1 + e(lo, 3))
        S.ellip(C0, PR + 0.02, m, cut=cut, var=r2.uniform(-0.2, 0.2))
        n = 60; ed = [(lo0 + e(la, 0), la) for la in np.linspace(la0, la1, n)] + [(lo, la1 + e(lo, 3)) for lo in np.linspace(lo0, lo1, n)] + [(lo1 + e(la, 2), la) for la in np.linspace(la1, la0, n)] + [(lo, la0 + e(lo, 1)) for lo in np.linspace(lo1, lo0, n)]
        S.sweep([on_pod(a, b, 0.016) for a, b in ed], 0.013 + r2.uniform(0, 0.009, len(ed)), WELD)
    patch(-64, -40, 20, 47, P_SLATE, 3); patch(15, 38, -47, -20, P_OXIDE, 4); patch(-31, -17, -55, -38, P_NEW, 5)

    # ---------------- the door, turned to the viewer: coaming, bolted flange, the hatch with its window, lever, hinge, dogs
    DX = -0.4; dc = np.array([DX, CY, 0.0])
    S.cyl(dc + FR * 1.46, FR, 0.68, 0.17, STEEL, var=0.1)
    S.cyl(dc + FR * 1.575, FR, 0.775, 0.028, STEEL, var=-0.1)
    for k in range(18):
        f = 2 * np.pi * (k + 0.5) / 18 + rg.uniform(-0.03, 0.03); S.sphere(dc + [0.725 * np.cos(f), 0.725 * np.sin(f), 1.605], 0.027, BOLT)
    S.ellip(dc + FR * 1.63, (0.61, 0.61, 0.11), DOOR)
    S.ring(dc + FR * 1.64, FR, 0.6, 0.022, STEEL)                                                 # the hatch's rim
    wc = dc + [0.0, 0.25, 1.75]; S.ring(wc, FR, 0.165, 0.032, STEEL)                             # its window
    for k in range(8): f = 2 * np.pi * k / 8 + 0.2; S.sphere(wc + [0.165 * np.cos(f), 0.165 * np.sin(f), 0.022], 0.016, BOLT)
    S.cyl(wc + FR * 0.004, FR, 0.14, 0.008, WINDOW); info['win'] = [round(float(wc[0]), 3), round(float(wc[1]), 3), 0.14]
    hub = dc + [0.02, -0.17, 1.745]; S.cyl(hub, FR, 0.075, 0.035, STEEL); S.sphere(hub + FR * 0.04, 0.05, BOLT)      # the lever: a long bar off the hub, a grip
    S.tube(hub + FR * 0.05, hub + [0.36, -0.13, 0.07], 0.021, STEEL, var=0.3); S.tube(hub + [0.36, -0.13, 0.07], hub + [0.44, -0.16, 0.075], 0.034, RUBBER)
    for sg in (-1, 1):                                                                           # the hinge, on the west side
        hy = CY + sg * 0.27; S.cyl((DX - 0.8, hy, 1.6), UP, 0.045, 0.085, STEEL); S.box((DX - 0.62, hy, 1.66), (0.2, 0.04, 0.025), STEEL, bev=0.012, var=0.2)
        S.sphere((DX - 0.5, hy, 1.7), 0.02, BOLT); S.sphere((DX - 0.66, hy, 1.69), 0.02, BOLT)
    for f in (35, 140, 215, 325):                                                                # dogs
        a = np.radians(f); p = dc + [0.6 * np.cos(a), 0.6 * np.sin(a), 1.665]; S.box(p, (0.075, 0.03, 0.026), STEEL, rot(roll=a), bev=0.012, var=0.3); S.sphere(p + [0.035 * np.cos(a), 0.035 * np.sin(a), 0.03], 0.02, BOLT)
    S.sweep(bezier([dc + [-0.5, 0.86, 1.36], dc + [-0.5, 0.95, 1.52], dc + [0.3, 0.95, 1.52], dc + [0.3, 0.86, 1.36]], 22), 0.02, STEEL, var=0.3)   # a grab bar over the door
    info['door'] = [DX, CY]

    # ---------------- the porthole on the east shoulder
    d = unit(on_pod(40, 22) - C0); pc = C0 + d * PR
    S.cyl(pc + d * 0.01, d, 0.33, 0.07, STEEL, var=0.1); a = unit(np.cross(d, UP)); b = np.cross(d, a)
    for k in range(12): f = 2 * np.pi * (k + 0.5) / 12; S.sphere(pc + d * 0.085 + (np.cos(f) * a + np.sin(f) * b) * 0.275, 0.022, BOLT)
    S.cyl(pc + d * 0.088, d, 0.205, 0.006, WINDOW); S.sweep(arc(pc + d * 0.09, d, UP, 0.212, 0, 2 * np.pi, 40), 0.02, STEEL)
    g = pc + d * 0.09; info['port'] = [round(float(g[0]), 3), round(float(g[1]), 3), 0.2]

    # ---------------- on top: the lifting lug, the hose and cable going up toward the boat
    S.box((0, CY + PR + 0.03, 0), (0.2, 0.05, 0.07), STEEL, bev=0.02); S.ring((0, CY + PR + 0.19, 0), FR, 0.115, 0.036, STEEL)
    S.ring((0.03, CY + PR + 0.4, 0), AX, 0.075, 0.02, CHAIN)                                      # an old shackle left in it
    st = on_pod(24, 71); dn = unit(st - C0); S.cyl(st + dn * 0.05, dn, 0.12, 0.06, STEEL); S.cyl(st + dn * 0.15, dn, 0.07, 0.07, DARK)
    for k in range(6): f = 2 * np.pi * k / 6; aa = unit(np.cross(dn, FR)); bb = np.cross(dn, aa); S.sphere(st + dn * 0.115 + (np.cos(f) * aa + np.sin(f) * bb) * 0.09, 0.016, BOLT)
    top = S.y1 + 0.1; hose = bezier([st + dn * 0.2, st + dn * 0.75, (0.72, CY + PR + 1.2, 0.5), (0.5, CY + PR + 1.9, 0.5), (0.58, top, 0.5)], 60)
    S.sweep(hose, 0.036, RUBBER, var=0.5)
    cab = hose + np.stack([0.045 * np.sin(np.linspace(0, 9, 60)), np.zeros(60), 0.045 * np.cos(np.linspace(0, 9, 60))], -1); S.sweep(cab, 0.015, BLACK)
    for k in (8, 21, 35, 50): S.ring(hose[k], unit(hose[k + 1] - hose[k]), 0.045, 0.011, HEMP)     # lashed together with twine
    info['hose'] = [round(float(hose[-1][0]), 3), round(float(S.y1), 3)]

    # ---------------- the lamps on their stalks, and the arm the slate hangs from
    def stalk(pts, r=0.042): S.sweep(bezier(pts, 44), r, PIPE, var=0.2, step=0.25)
    info['lamps'] = []
    b0 = np.array([-1.57, CY - 0.02, 0.42]); S.box(b0 + [-0.03, 0, 0], (0.07, 0.1, 0.08), STEEL, bev=0.02)
    stalk([b0, (-2.08, CY + 0.2, 0.5), (-2.12, CY + 1.2, 0.5), (-2.1, CY + 1.92, 0.5), (-1.72, CY + 1.98, 0.56)])
    info['lamps'].append(lamp_head(S, np.array([-1.63, CY + 1.9, 0.58]), unit([0.55, -0.82, 0.14])))
    arm = [np.array([-2.08, CY + 0.98, 0.5]), np.array([-2.86, CY + 1.03, 0.5])]; S.tube(arm[0], arm[1], 0.03, PIPE); S.sphere(arm[1], 0.04, STEEL)
    S.sweep([arm[0] + [0, -0.3, 0], arm[0] + [-0.34, 0.02, 0]], 0.018, PIPE)                       # its little brace
    info['arm'] = [[-2.7, round(CY + 1.02, 3)], [-2.24, round(CY + 0.99, 3)]]
    b1 = np.array([1.56, CY + 0.02, 0.36]); S.box(b1 + [0.03, 0, 0], (0.07, 0.1, 0.08), STEEL, bev=0.02)
    stalk([b1, (2.1, CY + 0.2, 0.42), (2.16, CY + 1.0, 0.44), (2.12, CY + 1.78, 0.46), (1.8, CY + 1.86, 0.52)])
    info['lamps'].append(lamp_head(S, np.array([1.7, CY + 1.79, 0.54]), unit([-0.5, -0.85, 0.14])))
    tie = np.array([2.15, CY + 1.22, 0.44]); S.ring(tie, UP, 0.05, 0.014, HEMP); S.ring(tie + UP * 0.03, UP, 0.05, 0.014, HEMP); info['tie'] = [round(float(tie[0]) + 0.04, 3), round(float(tie[1]), 3)]

    # ---------------- the cradle: saddle ring, four splayed legs with gussets, two skids turned up at their ends, tie rods
    RY = 0.74; S.ring((0, RY, 0), UP, 1.09, 0.068, PIPE, var=0.1)
    for sx in (-1, 1):
        for sz in (-1, 1):
            top = np.array([sx * 0.84, RY, sz * 0.7]); foot = np.array([sx * 1.2, 0.13, sz * 0.98])
            S.tube(top, foot, 0.058, PIPE, var=rg.uniform(-0.3, 0.3)); S.box(foot + [-sx * 0.1, 0.1, 0], (0.13, 0.1, 0.014), STEEL, rot(roll=sx * 0.3), bev=0.008, var=0.2)
            S.sphere(top, 0.075, WELD)
    for sz in (-1, 1):
        S.tube((-1.94, 0.1, sz * 0.98), (1.94, 0.1, sz * 0.98), 0.105, STEEL, var=0.15 * sz)                      # the runner, and its two turned-up ends
        for sg in (-1, 1): S.sweep(bezier([(sg * 1.9, 0.1, sz * 0.98), (sg * 2.1, 0.1, sz * 0.98), (sg * 2.2, 0.22, sz * 0.98), (sg * 2.24, 0.44, sz * 0.98)], 30), 0.105, STEEL, var=0.15 * sz, step=0.08)
    for x in (-1.75, 1.75): S.tube((x, 0.11, -0.98), (x, 0.11, 0.98), 0.05, PIPE)                 # cross tubes between the skids
    S.tube((-0.84, RY, 0.7), (0.3, 0.16, 0.98), 0.036, PIPE, var=0.3)                            # one diagonal brace, the other long gone
    for lon in (-52, 12, 58):                                                                    # tie rods up to lugs under the belt, a turnbuckle in each
        lug = on_pod(lon, -9.5, 0.05); lo = np.radians(lon); low = np.array([1.09 * np.sin(lo), RY + 0.05, 1.09 * np.cos(lo)])
        S.tube(low, lug, 0.016, WIRE); m = (low + lug) / 2; S.tube(m - unit(lug - low) * 0.07, m + unit(lug - low) * 0.07, 0.03, STEEL); S.sphere(lug, 0.04, STEEL)
    # two gas bottles strapped to the west legs, bone paint, their valves east
    for k, (y, z, m) in enumerate(((0.36, 1.16, BOTL), (0.61, 1.1, BOTL))):
        c = np.array([-1.0, y, z]); S.cyl(c, AX, 0.125, 0.5, m, caps=False, var=0.3 * k - 0.1); S.ellip(c - AX * 0.5, (0.07, 0.125, 0.125), m, var=0.3 * k - 0.1); S.ellip(c + AX * 0.5, (0.1, 0.125, 0.125), m, var=0.3 * k - 0.1)
        S.cyl(c + AX * 0.62, AX, 0.035, 0.05, STEEL); S.box(c + AX * 0.69, (0.03, 0.05, 0.03), TIN, bev=0.01); S.cyl(c - AX * 0.02, AX, 0.129, 0.05, DARK, caps=False)
    for x in (-1.3, -0.72): S.sweep(arc((x, 0.48, 1.13), AX, UP, 0.27, -2.4, 2.4, 30) * [1, 1.0, 0.56] + [0, 0, 0.5], 0.014, TIN)   # the straps round both
    # the porch east of the door: a plank deck on two brackets off the skid, a crate of her stock, a box, two clay pots of anemones
    PY = 0.5
    for k, z in enumerate((1.1, 1.3, 1.5, 1.7)): S.box((1.1 + 0.01 * k, PY, z), (0.88 + 0.02 * (k % 2), 0.028, 0.095), PALEWD, bev=0.012, var=rg.uniform(-0.5, 0.5), warp=0.6)
    S.box((1.1, PY - 0.07, 1.79), (0.9, 0.055, 0.02), TIMBER, bev=0.012, var=0.2, warp=0.6)                     # its edge board
    for x in (0.42, 1.78): S.tube((x, PY - 0.05, 1.7), (x, 0.12, 1.02), 0.03, PIPE); S.tube((x, PY - 0.05, 1.7), (x, PY - 0.05, 1.0), 0.03, PIPE)
    crate(S, (1.4, PY + 0.03 + 0.31, 1.45), (0.36, 0.31, 0.3), 21); crate(S, (0.72, PY + 0.03 + 0.17, 1.5), (0.22, 0.17, 0.24), 22, PALEWD)
    info['crate'] = [1.4, round(PY + 0.36, 3)]
    for k, (x, hh) in enumerate(((0.36, 0.2), (1.9, 0.16))):
        b = np.array([x, PY + 0.03, 1.68]); S.sweep([b, b + UP * hh], [hh * 0.42, hh * 0.6], CLAY, var=0.2 * k, step=0.15); S.ring(b + UP * hh, UP, hh * 0.6, 0.016, CLAY)
        plumose(S, b + UP * hh * 0.9, 0.26 - 0.05 * k, 30 + k)
    S.sweep(bezier([(1.72, PY + 0.66, 1.72), (1.8, PY + 0.75, 1.82), (1.95, PY + 0.3, 1.86), (1.9, PY - 0.3, 1.84)], 20), 0.016, HEMP)   # a line left over the crate's corner

    # ---------------- what has grown on it, in colonies
    for k, (lon, lat, h) in enumerate(((-56, 50, 0.44), (-40, 62, 0.3), (-66, 66, 0.36), (-30, 50, 0.2), (-47, 76, 0.24), (-76, 52, 0.22), (-22, 64, 0.15))):
        p = on_pod(lon, lat, -0.02); plumose(S, p, h, k, unit(p - C0 + [0, 0.6, 0]))
    holdfast(S, on_pod(58, 66, -0.03), 0.2, 1, stubs=3, d=unit(on_pod(58, 66) - C0 + [0, 0.8, 0]))
    holdfast(S, (2.02, 0.2, 1.02), 0.17, 2, stubs=2); holdfast(S, (-1.55, 0.17, 1.0), 0.13, 3, stubs=1)
    barnacles(S, (-1.86, 0.11, 1.07), 16, 0.2, 1); barnacles(S, (0.2, 0.1, 1.07), 11, 0.26, 2); barnacles(S, (-1.14, 0.3, 1.05), 7, 0.1, 3)
    barnacles(S, on_pod(-20, -62, 0.0), 12, 0.2, 4, out=unit(on_pod(-20, -62) - C0)); barnacles(S, (1.17, 0.2, 1.04), 6, 0.09, 5)
    return info


# ============================================================ the cribbing under the skid's west end (two states)
def build_crib(S, fixed):
    rg = np.random.default_rng(71)
    def tx(cx, cy, half, m=TIMBER, t=0.1, roll=0.0, seed=0, z=0.98):
        r2 = np.random.default_rng(seed); S.box((cx, cy, z), (half, t, t + 0.02), m, rot(roll=roll + r2.uniform(-0.012, 0.012)), bev=0.03, var=r2.uniform(-0.5, 0.5), warp=0.8)
    def tz(cx, cy, t=0.1, seed=0, roll=0.0):
        r2 = np.random.default_rng(seed); S.box((cx, cy, 0.6), (t + 0.012, t, 0.62 + r2.uniform(-0.04, 0.06)), ENDG, rot(roll=roll + r2.uniform(-0.03, 0.03)), bev=0.035, var=r2.uniform(-0.5, 0.5), warp=0.8)
    y = -0.215
    for k in range(8):                                               # old grey baulks, laid crosswise layer on layer, on down into the sand
        cy = y - 0.1 - 0.2 * k
        if k % 2 == 0: tx(-1.54, cy, 0.6 + 0.03 * (k % 3), seed=k)
        else:
            for j, x in enumerate((-1.98, -1.53, -1.09)): tz(x + 0.02 * ((k + j) % 3 - 1), cy, t=0.1 + 0.012 * ((j + k) % 2), seed=k + 20 * j)
    if fixed:                                                        # the timber he brought: pale, sawn square, a wedge driven under the skid
        tx(-1.5, -0.105, 0.57, NEWWD, t=0.1, seed=40); S.box((-1.02, -0.03, 0.98), (0.14, 0.028, 0.08), NEWWD, rot(roll=-0.16), bev=0.01, var=-0.3)
    else:                                                            # the top baulk split under the weight and slumped; a piece of it kicked out
        tx(-1.78, -0.31, 0.24, t=0.085, roll=0.2, seed=41); tx(-1.3, -0.33, 0.2, t=0.08, roll=-0.27, seed=42)
        tx(-2.3, -0.52, 0.27, t=0.085, roll=-0.95, seed=43, z=1.15)
    barnacles(S, (-1.42, -0.52, 1.09), 9, 0.14, 11); barnacles(S, (-1.8, -0.9, 1.25), 7, 0.1, 12)
    return {}


# ============================================================ her pots, on a levelled staging down the sand
def build_rack(S):
    rg = S.rng; info = {}
    for k, z in enumerate((-0.42, -0.2, 0.02, 0.24, 0.46)): S.box((0.01 * k, -0.035, z), (1.34 + 0.03 * (k % 2), 0.03, 0.105), PALEWD, bev=0.012, var=rg.uniform(-0.5, 0.5), warp=0.6)
    S.box((0, -0.11, 0.56), (1.3, 0.06, 0.03), TIMBER, bev=0.015, var=0.1, warp=0.6)                                # the deck's edge board
    for x in (-1.12, 1.12):
        S.box((x, -1.0, 0.48), (0.06, 1.0, 0.06), TIMBER, rot(roll=0.012 * np.sign(x)), bev=0.02, var=rg.uniform(-0.3, 0.3), warp=0.8)      # front legs, on down into the sand
        S.box((x * 1.04, 0.05, -0.5), (0.06, 2.05, 0.06), TIMBER, rot(roll=-0.01 * np.sign(x)), bev=0.02, var=rg.uniform(-0.3, 0.3), warp=0.8)   # back posts, taller
    S.box((0.02, -0.75, 0.5), (1.28, 0.045, 0.02), TIMBER, rot(roll=0.42), bev=0.012, var=-0.2, warp=0.6)           # a brace nailed across the legs
    for k, y in enumerate((1.56, 1.88)): S.box((0.01 * k, y, -0.58), (1.24 + 0.04 * (k % 2), 0.14, 0.02), PALEWD if k % 2 else TIMBER, rot(roll=rg.uniform(-0.01, 0.01)), bev=0.012, var=rg.uniform(-0.5, 0.4), warp=0.6)   # the back board
    lobster_pot(S, (-0.66, 0.0, 0.05), 0.95, 1); lobster_pot(S, (0.42, 0.0, 0.0), -0.62, 2); lobster_pot(S, (-0.16, 0.425, 0.0), 0.4, 3)      # the third sits on the two under it
    S.sweep(bezier([(-0.5, 0.78, 0.4), (-1.0, 0.6, 0.62), (-1.3, 0.2, 0.64), (-1.22, -0.3, 0.66)], 22), 0.014, HEMP)                       # a pot's line trailing off the deck
    # floats in a net bag hung off the east post, a coil of line on the west one, a bucket on the deck
    pk = np.array([1.2, 1.98, -0.38]); S.tube(pk + [-0.06, 0, -0.1], pk + [0, 0, 0.16], 0.02, STEEL)
    net_bag(S, pk + [0, 0, 0.14], 0.3, 1, fill=((-0.35, 0.25, 0, 0.5, FLOAT_A), (0.3, 0.1, 0.1, 0.46, FLOAT_B), (-0.1, -0.45, 0.1, 0.52, FLOAT_A), (0.3, -0.75, 0, 0.4, FLOAT_B)), cord=0.2)
    pw = np.array([-1.2, 1.75, -0.38]); S.tube(pw + [0.06, 0, -0.1], pw + [0, 0.02, 0.16], 0.02, STEEL)
    for k in range(5): S.sweep(arc(pw + [0.012 * k - 0.02, -0.26, 0.1 + 0.022 * k], FR, UP, 0.24 - 0.012 * (k % 2), 0, 2 * np.pi, 34) * [1, 1.0, 1] + [0, -0.0, 0], 0.02, HEMP, var=rg.uniform(-0.4, 0.4))
    S.sweep([pw + [0, -0.03, 0.14], pw + [0.02, -0.26, 0.2], pw + [-0.02, -0.5, 0.2]], 0.014, HEMP)
    b = np.array([1.14, 0.0, 0.36]); S.sweep([b, b + UP * 0.27], [0.11, 0.14], TIN, var=0.1, step=0.12); S.ring(b + UP * 0.27, UP, 0.14, 0.012, TIN)
    S.sweep(arc(b + UP * 0.27, FR, AX, 0.14, 0.15, np.pi - 0.15, 20), 0.008, WIRE)                                                        # its bail
    plumose(S, (-1.17, 2.1, -0.5), 0.2, 9); plumose(S, (-1.05, 2.1, -0.5), 0.13, 10)
    barnacles(S, (-1.12, -0.5, 0.56), 9, 0.13, 21); barnacles(S, (1.12, -0.95, 0.56), 8, 0.12, 22); holdfast(S, (0.2, -0.03, 0.58), 0.1, 7, stubs=1)
    info['w'] = 1.36
    return info


# ============================================================ the sign post up the slope
def build_post(S):
    rg = S.rng; info = {}
    S.box((0, 0.9, 0), (0.065, 2.6, 0.065), TIMBER, rot(roll=-0.02), bev=0.02, var=0.1, warp=0.9)
    SB = dict(x0=-1.42, x1=0.34, y0=2.42, y1=3.08)
    for k, (y, hx, cx) in enumerate(((2.92, 0.98, -0.62), (2.58, 0.9, -0.56))): S.box((cx, y, 0.09), (hx, 0.155, 0.022), BOARD, rot(roll=(-0.012, 0.016)[k]), bev=0.012, var=(-0.2, 0.3)[k], warp=0.8)
    for (x, y) in ((-0.02, 2.96), (0.03, 2.86), (-0.03, 2.62), (0.02, 2.53), (-1.3, 2.93), (-1.2, 2.57)): S.sphere((x, y, 0.115), 0.016, BOLT)
    tie = np.array([-0.03, 2.25, 0.02]); S.ring(tie, UP, 0.085, 0.015, HEMP); S.ring(tie + UP * 0.035, UP, 0.085, 0.015, HEMP); info['tie'] = [-0.09, 2.26]
    S.sweep([(0.05, 2.3, 0.05), (0.2, 2.25, 0.09), (0.24, 2.1, 0.1)], 0.01, HEMP); S.sphere((0.24, 1.97, 0.1), 0.13, FLOAT_B, var=0.2); S.ring((0.24, 1.97, 0.1), UP, 0.13, 0.012, HEMP)   # a float tied to its head
    plumose(S, (0.0, 3.5, 0.0), 0.2, 14); barnacles(S, (0.0, 0.5, 0.07), 10, 0.14, 31); barnacles(S, (0.02, 1.25, 0.07), 5, 0.07, 32)
    info['sign'] = SB
    return info


def sign_paint(S, SB):
    """MARGARET'S brushed on the planks by hand (the Haul's brush): strokes that wobble, thin out and run dry, an arrow under it"""
    rg = np.random.default_rng(6); img = Image.new('L', (S.W, S.H), 0); d = ImageDraw.Draw(img)
    def X(x): return (x - S.x0) * K
    def Y(y): return (S.y1 - y) * K
    def stroke(pts, wdt):
        pts = np.asarray(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
        n = max(2, int(cum[-1] * K / 1.2)); u = np.linspace(0, cum[-1], n); xs = np.interp(u, cum, pts[:, 0]); ys = np.interp(u, cum, pts[:, 1])
        wob = ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 6)) * wdt * 0.45; press = 1 + 0.16 * np.sin(np.linspace(0.3, 2.8, n)) + ndimage.gaussian_filter1d(rg.standard_normal(n), max(2, n / 4)) * 0.3
        for k in range(n):
            r = wdt * 0.5 * press[k] * K; cx, cy = X(xs[k] + wob[k] * 0.3), Y(ys[k] + wob[k] * 0.3); d.ellipse([cx - r, cy - r * 0.82, cx + r, cy + r * 0.82], fill=255)
    GL = {'M': (0.86, [[(0, 0), (0.03, 1)], [(0.03, 1), (0.43, 0.3)], [(0.43, 0.3), (0.83, 1)], [(0.83, 1), (0.86, 0)]]),
          'A': (0.78, [[(0, 0), (0.37, 1.0)], [(0.39, 1.0), (0.78, 0)], [(0.17, 0.36), (0.63, 0.35)]]),
          'R': (0.66, [[(0, 0), (0.02, 1)], [(0.02, 1), (0.4, 0.97), (0.6, 0.8), (0.56, 0.6), (0.36, 0.5), (0.02, 0.5)], [(0.3, 0.5), (0.66, 0)]]),
          'G': (0.72, [[(0.66, 0.82), (0.5, 0.97), (0.28, 1.0), (0.08, 0.84), (0.0, 0.5), (0.08, 0.16), (0.3, 0.0), (0.54, 0.04), (0.7, 0.2), (0.7, 0.46), (0.4, 0.46)]]),
          'E': (0.54, [[(0.02, 1), (0, 0)], [(0.02, 1), (0.54, 0.99)], [(0.01, 0.52), (0.44, 0.52)], [(0, 0), (0.54, 0.01)]]),
          'T': (0.64, [[(0, 1), (0.64, 0.99)], [(0.32, 1), (0.31, 0)]]),
          "'": (0.12, [[(0.08, 1.02), (0.03, 0.74)]]),
          'S': (0.6, [[(0.58, 0.84), (0.44, 0.97), (0.22, 1.0), (0.05, 0.86), (0.06, 0.66), (0.28, 0.53), (0.5, 0.42), (0.6, 0.24), (0.5, 0.06), (0.28, 0.0), (0.02, 0.14)]])}
    x = -1.5; y = 2.83; h = 0.185
    for ch in "MARGARET'S":
        wch, strokes = GL[ch]; jy = rg.uniform(-0.03, 0.03) * h; jh = h * rg.uniform(0.94, 1.06)
        for s2 in strokes: stroke([(x + px * jh, y + jy + py * jh) for px, py in s2], 0.029)
        x += wch * jh + 0.032
    stroke([(-0.3, 2.585), (-1.1, 2.575)], 0.036); stroke([(-0.93, 2.665), (-1.12, 2.575), (-0.94, 2.49)], 0.034)       # the arrow, toward the pod
    stroke([(-0.52, 2.5), (-0.516, 2.44)], 0.014)                                                                       # the paint ran
    a = np.asarray(img, np.float32) / 255.0; a = ndimage.gaussian_filter(a, K * 0.003)
    dry = np.clip(0.9 + 0.22 * S.noise(0.02, aniso=10) + 0.15 * S.noise(0.2), 0, 1); worn = np.clip((S.noise(0.5) * 0.5 + S.noise(0.1) * 0.35 + 1.3) * 1.4, 0, 1)
    return a * dry * worn * 0.97


# ============================================================ what hangs on the line (each in its own cell, its hook at the top middle)
def build_hung(S, k):
    rg = np.random.default_rng(80 + k); top = np.array([0, -0.02, 0.0])
    S.sweep([top + [0, 0.05, 0], top + [0.012, -0.02, 0], top - UP * 0.1], 0.009, HEMP)
    if k == 0:                                                       # a pair of fins tied by their straps, blades down
        for sg, yaw, ln in ((-1, 0.5, 0.62), (1, -0.35, 0.58)):
            M = rot(yaw=yaw, roll=sg * 0.07); c = top + [sg * 0.075, -0.2, sg * 0.03]
            S.ellip(c, (0.07, 0.12, 0.05), FIN, M, var=0.2 * sg)                                               # the foot pocket
            S.ring(c + UP * 0.1, M[:, 0], 0.05, 0.012, FIN)                                                    # the heel strap
            def blade(P, c=c, M=M, ln=ln): q = (P - c) @ M; t = -q[..., 1] / ln; return (t > 0.05) & (t < 1) & (np.abs(q[..., 0]) < 0.06 + 0.07 * np.clip(t, 0, 1) ** 0.6 - 0.05 * np.clip((t - 0.9) / 0.1, 0, 1))
            S.ellip(c - M[:, 1] * ln * 0.5, (0.16, ln * 0.62, 0.016), FIN, M, cut=blade, var=0.2 * sg)
            for o in (-0.085, 0.085): S.sweep([c + M @ np.array([o * 0.6, -0.08, 0.012]), c + M @ np.array([o * 1.35, -ln * 0.93, 0.012])], 0.012, FIN, var=-0.5)   # the side rails
    elif k == 1:                                                     # her catch bag: knotted mesh, shells and an urchin's test in it
        net_bag(S, top - UP * 0.08, 0.2, 2, fill=((-0.3, -0.3, 0, 0.42, SHELL), (0.3, -0.5, 0.1, 0.36, SHELL), (0.0, -0.75, 0.1, 0.4, BARN), (0.2, 0.1, 0, 0.3, SHELL)), cord=0.14)
    elif k == 2:                                                     # a hank of line
        for j in range(6): S.sweep(arc(top + [0.01 * j - 0.03, -0.42, 0.012 * j], FR, UP, 0.085 - 0.004 * (j % 2), 0, 2 * np.pi, 30) * [1, 1, 1] + [0, 0, 0], 0.016, HEMP, var=rg.uniform(-0.4, 0.4))
        for j in range(6): pts = arc(top + [0.008 * j - 0.02, -0.42, 0.012 * j], FR, UP, 0.085, 0, 2 * np.pi, 30); pts[:, 1] = top[1] - 0.42 + (pts[:, 1] - (top[1] - 0.42)) * 3.3; S.sweep(pts, 0.016, HEMP, var=rg.uniform(-0.4, 0.4))
        S.sweep(arc(top + [0, -0.3, 0.04], UP, FR, 0.06, 0, 2 * np.pi, 20) * [1.5, 1, 1], 0.014, HEMP, var=0.5)                         # the turns that hold it
        S.sweep(arc(top + [0, -0.34, 0.04], UP, FR, 0.06, 0, 2 * np.pi, 20) * [1.5, 1, 1], 0.014, HEMP, var=0.3)
    else:                                                            # three small floats on one cord
        S.sweep([top - UP * 0.1, top - UP * 0.8], 0.008, HEMP)
        for j, (y, r, m) in enumerate(((0.26, 0.085, FLOAT_A), (0.46, 0.075, FLOAT_B), (0.66, 0.09, FLOAT_A))): S.ellip(top - UP * y + [0.01 * (j - 1), 0, 0], (r, r * 1.15, r), m, var=rg.uniform(-0.3, 0.3))
        S.sphere(top - UP * 0.8, 0.02, HEMP)


def build_bits(S, k):
    """what lies in the sand at her feet (the game beds each at the real floor): clam valves, a clump of mussel shells, an urchin's test among pebbles"""
    rg = np.random.default_rng(90 + k)
    if k == 0:
        for (x, z, r, roll) in ((-0.12, 0.0, 0.085, 0.2), (0.07, 0.05, 0.065, -0.5), (0.19, -0.02, 0.05, 0.9)):
            S.ellip((x, 0.01, z), (r, r * 0.42, r * 0.8), SHELL, rot(roll=roll), var=rg.uniform(-0.4, 0.3), cut=lambda P: P[..., 1] > -0.02)
        S.ellip((-0.02, 0.0, 0.1), (0.05, 0.012, 0.04), ENDG, rot(roll=0.1)); S.ellip((-0.02, 0.012, 0.1), (0.055, 0.014, 0.045), SHELL, rot(roll=0.1), var=-0.6, cut=lambda P: np.hypot(P[..., 0] + 0.02, (P[..., 2] - 0.1) * 1.2) > 0.034)   # one valve lying open side up
    elif k == 1:
        for j in range(7):
            x, z = rg.uniform(-0.16, 0.16), rg.uniform(-0.05, 0.08); ln = rg.uniform(0.05, 0.085)
            S.ellip((x, 0.012 + 0.012 * (j % 3), z), (ln, ln * 0.4, ln * 0.5), MUSSEL, rot(roll=rg.uniform(-0.9, 0.9), yaw=rg.uniform(-0.6, 0.6)), var=rg.uniform(-0.5, 0.5))
        barnacles(S, (0.02, 0.05, 0.08), 4, 0.05, 40)
    else:
        S.ellip((0.02, 0.035, 0.0), (0.07, 0.048, 0.07), TEST, var=0.1); S.ellip((0.02, 0.083, 0.0), (0.02, 0.006, 0.02), ENDG)
        for (x, z, r) in ((-0.15, 0.03, 0.045), (-0.07, 0.07, 0.03), (0.16, 0.04, 0.05), (0.24, -0.01, 0.03)): S.ellip((x, r * 0.3, z), (r, r * 0.62, r * 0.8), PEBBLE, rot(roll=rg.uniform(-0.3, 0.3)), var=rg.uniform(-0.5, 0.5))


def build_slate(S):
    """her slate: a dark slab in a wooden frame with two screw eyes; the game chalks on it"""
    S.box((0, 0, 0), (0.34, 0.23, 0.012), SLATEB, bev=0.0, warp=0.4)
    for (c, h) in (((0, 0.245, 0.008), (0.375, 0.034, 0.022)), ((0, -0.245, 0.008), (0.375, 0.034, 0.022)), ((-0.355, 0, 0.008), (0.034, 0.25, 0.022)), ((0.355, 0, 0.008), (0.034, 0.25, 0.022))):
        S.box(c, h, PALEWD, bev=0.012, var=S.rng.uniform(-0.4, 0.4), warp=0.5)
    for x in (-0.26, 0.26): S.ring((x, 0.3, 0.0), FR, 0.025, 0.008, WIRE)


# ============================================================ light and weather (the Haul's, for a shallow daylit home)
def shade(S, sign=None, under_pod=False):
    H, W = S.H, S.W; hit = S.mat >= 0; mid = np.clip(S.mat, 0, None)
    tab = lambda key: np.array([BYID[i][key] for i in range(len(BYID))])
    alb = tab('alb')[mid] * (1 + 0.16 * S.var[..., None]); rusty = tab('rust')[mid] * hit; siltk = tab('silt')[mid]; spc = tab('spec')[mid]; emit = tab('emit')[mid]; bmp = tab('bump')[mid]
    nrm = S.nrm.astype(np.float64); depth = S.depth
    n_big, n_mid, n_fine, n_grit = S.noise(1.6), S.noise(0.45), S.noise(0.12), S.noise(0.03)
    PYm = S.y1 - (np.arange(H)[:, None] + 0.5) / K + np.zeros((1, W)); PXm = S.x0 + (np.arange(W)[None, :] + 0.5) / K + np.zeros((H, 1))
    # a few real dents, each its own size (never noise for a hull's bump: that reads as fur), and fine pitting
    hgt = n_fine * 0.0008 + n_grit * 0.0003
    dent = np.zeros((H, W), np.float32)
    for _ in range(int((S.x1 - S.x0) * (S.y1 - S.y0) * 0.45)):
        cx, cy, rr, dd = S.rng.uniform(S.x0, S.x1), S.rng.uniform(S.y0, S.y1), S.rng.uniform(0.12, 0.4), S.rng.uniform(0.006, 0.022)
        i0, i1, j0, j1 = max(0, int((cx - rr * 2.5 - S.x0) * K)), min(W, int((cx + rr * 2.5 - S.x0) * K)), max(0, int((S.y1 - cy - rr * 2.5) * K)), min(H, int((S.y1 - cy + rr * 2.5) * K))
        if i1 > i0 and j1 > j0: yy, xx = np.mgrid[j0:j1, i0:i1]; dent[j0:j1, i0:i1] -= dd * np.exp(-(((xx / K + S.x0 - cx) / rr) ** 2 + ((S.y1 - yy / K - cy) / (rr * S.rng.uniform(0.6, 1.4))) ** 2))
    hgt = hgt + dent * (bmp >= 1.0)
    gy, gx = np.gradient(hgt * K); nrm[..., 0] -= gx * bmp; nrm[..., 1] += gy * bmp
    # timber: grain along the baulk, checks; end grain in rings
    grain = S.noise(0.02, aniso=14); tim = np.isin(S.mat, [TIMBER, BOARD, PALEWD, NEWWD])
    alb = np.where(tim[..., None], alb * (1 + 0.13 * grain[..., None] + 0.06 * n_fine[..., None]), alb)
    eg = S.mat == ENDG; alb = np.where(eg[..., None], alb * (1 + 0.2 * np.sin(np.hypot(PXm % 0.24 - 0.12, PYm % 0.2 - 0.1) * 190 + n_fine * 2)[..., None] * 0.5), alb)
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # old bone paint left on the pod: large islands with eaten edges, more of it kept high up and gone low down
    pod = (S.mat == POD); keep = pod.astype(np.float32)       # (its loss is worked out below, with the rust: it goes where rust runs and in a few big areas low down)
    if sign is not None:
        onb = (S.mat == BOARD); alb = np.where(onb[..., None], alb * (1 - sign[..., None]) + np.array([0.68, 0.655, 0.57]) * (1 + 0.1 * grain[..., None]) * sign[..., None], alb)
    # netting: twine knotted in diamonds over the dark inside (a little off true, so it never moires)
    ms = S.mat == MESH
    if ms.any():
        u = (PXm + 0.004 * n_fine) / 0.05; v = (PYm + 0.004 * n_mid) / 0.05; dgm = np.minimum(np.abs(((u + v) % 1) - 0.5), np.abs(((u - v) % 1) - 0.5))
        tw = np.clip(1 - dgm / 0.11, 0, 1) ** 1.2; alb = np.where(ms[..., None], np.array([0.085, 0.10, 0.105]) * (1 - tw[..., None]) + alb * tw[..., None], alb)
    # rust: it runs from seams, bolts and beads and gathers low and under things; a few flaked areas, many specks
    dz = np.where(hit, depth, -50.0)
    stepe = np.clip((ndimage.maximum_filter(dz, size=max(3, int(0.03 * K))) - dz) / 0.05, 0, 1) * hit
    src = ((S.mat == BOLT) | (S.mat == WELD)).astype(np.float32) + stepe * 0.5
    weep = np.zeros((H, W), np.float32); acc = np.zeros(W, np.float32); dec = np.exp(-1 / (0.26 * K)); jit = 0.75 + 0.5 * S.rng.random(W).astype(np.float32); jit = ndimage.gaussian_filter1d(jit, 1.2)
    for j in range(H): acc = acc * dec * (0.985 + 0.015 * jit) + src[j] * jit; weep[j] = acc; acc = acc * hit[j]
    weep = np.clip(ndimage.gaussian_filter(weep, (K * 0.01, K * 0.006)) * 0.2 / (0.02 * K) * (0.8 + 0.2 * np.clip(S.noise(0.07, aniso=0.2), -1, 1)), 0, 1)
    under = np.clip(-nrm[..., 1], 0, 1)
    n_run = S.noise(0.5, aniso=0.4); n_run2 = S.noise(0.1, aniso=0.3)
    fl0 = n_big * 0.9 + n_run * 0.5 + under * 1.1 - 1.85
    flake = np.clip(fl0 * 2.6 + n_run2 * 0.4 + n_fine * 0.25, 0, 1) ** 0.8; core = np.clip(fl0 * 2.0 - 0.5 + n_fine * 0.3, 0, 1)
    speck = np.clip((n_grit * 0.6 + n_fine * 0.7 + n_mid * 0.5 - 2.0) * 2.0, 0, 1)
    wp = np.clip(weep * 1.5 - 0.1, 0, 1); big = np.clip((n_big * 0.8 + under * 1.3 + S.noise(0.9) * 0.5 - 1.05) * 3 + n_fine * 0.3 + n_grit * 0.15, 0, 1)
    keep = keep * np.clip(1.1 - wp * 1.5 - big - np.clip(n_grit * 0.5 + n_fine * 0.5 - 1.1, 0, 1), 0, 1)
    alb = alb * (1 - 0.9 * keep[..., None]) + np.array([0.69, 0.67, 0.59]) * (1 + 0.04 * n_mid[..., None]) * 0.9 * keep[..., None]
    lace = np.clip((S.noise(0.3) * 0.8 + n_fine * 0.35 - 1.2) * 3, 0, 1) * pod * (0.7 + 0.3 * np.sign(np.sin(PXm * 310) * np.sin(PYm * 310)))   # the lacy crust, in round patches
    alb = alb * (1 - 0.4 * lace[..., None]) + np.array([0.66, 0.66, 0.62]) * 0.4 * lace[..., None]
    rusty = rusty * np.where(pod, 1 - 0.75 * keep, 1.0)                                              # paint still on keeps the rust off
    rust = np.clip(flake * 0.95 + speck * 0.45 + np.clip(weep * 1.5 - 0.22, 0, 1) * 0.62, 0, 1) * rusty
    RC = np.array([0.31, 0.17, 0.10]); RD = np.array([0.15, 0.08, 0.055]); rcol = RC + (RD - RC) * np.clip(core * 0.9 + 0.25 * n_fine, 0, 1)[..., None]
    alb = alb * (1 - rust[..., None]) + rcol * rust[..., None]
    nrm[..., 0] -= np.gradient(rust * 0.006 * K, axis=1) * 0.7; nrm[..., 1] += np.gradient(rust * 0.006 * K, axis=0) * 0.7
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # the anemones' crowns: paler at the tips; barnacles: ridged plates
    aw = S.mat == ANEMW; alb = np.where(aw[..., None], alb * (0.86 + 0.14 * np.clip(nrm[..., 1] + 0.4, 0, 1))[..., None], alb)
    bn = S.mat == BARN; alb = np.where(bn[..., None], alb * (1 - 0.14 * np.clip(n_grit, -1, 2))[..., None], alb)
    # the film that grows on whatever faces up in lit water: a dull grey-green, in patches; pale sand in the hollows of flat things
    up = np.clip(nrm[..., 1], 0, 1)
    film = np.clip((up - 0.3) * 1.5, 0, 1) * (0.75 + 0.25 * np.clip(n_fine * 0.6 + n_mid * 0.7, -1, 1)) * siltk * 0.42
    film = np.clip(film, 0, 0.75)
    alb = alb * (1 - film[..., None]) + np.array([0.29, 0.325, 0.285]) * film[..., None]
    sand = np.clip((up - 0.82) * 5, 0, 1) * np.clip(n_fine + 0.3, 0, 1) * siltk * 0.35; alb = alb * (1 - sand[..., None]) + np.array([0.60, 0.57, 0.48]) * sand[..., None]
    # contact shade from the depth, and cast shadow: the depth buffer marched toward the light
    occ = np.clip((ndimage.maximum_filter(dz, size=int(0.14 * K)) - dz) / 0.4, 0, 1)
    occ = ndimage.gaussian_filter(occ, K * 0.012) * 0.5
    occ2 = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean() if hit.any() else 0), K * 0.25) - dz) / 1.2, 0, 1) * 0.35 * hit
    Ld = unit([0.3, 0.8, 0.52])                             # from the surface, a little east and in front
    q = 2 if SS == 2 else 1; dzs = dz[::q, ::q]; Ks = K / q; sh = np.zeros(dzs.shape, np.float32); n_st = int(2.6 * Ks)
    for i in range(2, n_st, 1):
        t = i / Ks; ox, oy = int(round(Ld[0] * t * Ks)), int(round(-Ld[1] * t * Ks))
        if ox == 0 and oy == 0: continue
        shifted = np.full(dzs.shape, -50.0, np.float32)
        ys0, ys1 = max(0, -oy), min(dzs.shape[0], dzs.shape[0] - oy); xs0, xs1 = max(0, -ox), min(dzs.shape[1], dzs.shape[1] - ox)
        if ys1 <= ys0 or xs1 <= xs0: continue
        shifted[ys0:ys1, xs0:xs1] = dzs[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
        d = shifted - (dzs + Ld[2] * t); sh = np.maximum(sh, ((d > 0.03) & (d < 1.9)) * np.float32(1 - 0.25 * t / 2.6))
    sh = ndimage.gaussian_filter(sh, 2.2); sh = np.repeat(np.repeat(sh, q, 0), q, 1)[:H, :W] if q > 1 else sh
    if under_pod: sh = np.maximum(sh, np.clip(1.0 - np.abs(PXm + 1.5) / 1.3, 0, 1) * 0.85)       # the cribbing stands in the pod's shade
    dif = np.clip(nrm @ Ld, 0, 1) * (1 - 0.6 * sh)                                               # water scatters the light: shadows are open
    Hh = unit(Ld + np.array([0, 0, 1.0])); spec = np.clip(nrm @ Hh, 0, 1) ** 26 * (1 - sh)
    AMB = np.array([0.25, 0.285, 0.31]); sky = np.clip(nrm[..., 1] * 0.5 + 0.5, 0, 1) * 0.16; fill = np.clip(nrm[..., 2], 0, 1) * 0.26; bounce = np.clip(-nrm[..., 1], 0, 1) * 0.1
    col = alb * (AMB + 0.9 * dif[..., None] + sky[..., None] + fill[..., None] + bounce[..., None] * np.array([1.0, 0.95, 0.8])) * (1 - occ[..., None]) * (1 - occ2[..., None]) + (spec * spc)[..., None]
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.1, 0, 1) * hit; col = col * (1 - 0.4 * edge[..., None])
    rim = np.clip(1 - nrm[..., 2], 0, 1) ** 3; col = col * (1 - 0.25 * rim[..., None])
    col = np.clip(col, 0, 1) ** 1.06 * 1.22
    em = emit > 0                                           # what gives light: the two windows (grimed, brighter at the heart) and the lamps' glass, bone
    if em.any():
        g = (S.mat == WINDOW); grime = np.clip(0.62 + 0.38 * np.clip(nrm[..., 2], 0, 1) ** 2 + 0.06 * n_fine - 0.18 * np.clip(S.noise(0.25, aniso=0.5), 0, 1.5), 0.35, 1)
        col = np.where(em[..., None], alb * emit[..., None] * np.where(g, grime, 1.0)[..., None] + spec[..., None] * 0.2, col)
    return np.dstack([np.clip(col, 0, 1), hit.astype(float)])


def render(S, **kw):
    img = shade(S, **kw); im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
    return im.resize((S.W // SS, S.H // SS), Image.LANCZOS) if SS > 1 else im


BOXES = {'pod': (-3.1, 2.6, -0.2, 6.1), 'crib': (-2.8, -0.7, -2.0, 0.1), 'rack': (-1.6, 1.8, -2.0, 2.5), 'post': (-1.8, 0.6, -1.7, 3.9), 'slate': (-0.42, 0.42, -0.3, 0.36)}
BW, BH = 0.7, 0.24                                      # a cell of the things in the sand, the sand's line 0.06 over its foot
CW, CH = 0.8, 1.2                                        # a hung thing's cell, its hook 0.1 under the cell's top

if __name__ == '__main__':
    out = {'ppm': PPM, 'cy': CY, 'r': PR, 'box': BOXES, 'cell': [CW, CH, 0.1], 'bit': [BW, BH, 0.06]}; pics = {}
    ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None      # one piece, enlarged, for looking at
    if ONLY:
        S = Scene(*BOXES[ONLY if ONLY in BOXES else 'crib'], seed=21)
        sg = sign_paint(S, build_post(S)['sign']) if ONLY == 'post' else None
        if ONLY == 'pod': build_pod(S)
        elif ONLY == 'rack': build_rack(S)
        elif ONLY == 'slate': build_slate(S)
        elif ONLY != 'post': build_crib(S, ONLY == 'crib_fixed')
        im = render(S, sign=sg); pv = Image.new('RGBA', im.size, (38, 84, 100, 255)); pv.alpha_composite(im); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1]); sys.exit(0)
    S = Scene(*BOXES['pod'], seed=21); out['pod'] = build_pod(S); pics['pod'] = render(S)
    for nm, fx in (('crib_sag', False), ('crib_fixed', True)): S = Scene(*BOXES['crib'], seed=22); build_crib(S, fx); pics[nm] = render(S, under_pod=True)
    S = Scene(*BOXES['rack'], seed=23); out['rack'] = build_rack(S); pics['rack'] = render(S)
    S = Scene(*BOXES['post'], seed=24); out['post'] = build_post(S); pics['post'] = render(S, sign=sign_paint(S, out['post']['sign']))
    S = Scene(*BOXES['slate'], seed=25); build_slate(S); pics['slate'] = render(S)
    strip = Image.new('RGBA', (int(CW * PPM) * 4, int(CH * PPM)))
    for k in range(4): S = Scene(-CW / 2, CW / 2, -CH + 0.1, 0.1, seed=30 + k); build_hung(S, k); strip.paste(render(S), (int(CW * PPM) * k, 0))
    pics['line'] = strip
    bits = Image.new('RGBA', (int(BW * PPM) * 3, int(BH * PPM)))
    for k in range(3): S = Scene(-BW / 2, BW / 2, -0.06, BH - 0.06, seed=40 + k); build_bits(S, k); bits.paste(render(S), (int(BW * PPM) * k, 0))
    pics['bits'] = bits
    if '--preview' in sys.argv:                          # everything on one sheet, on the water's colour at 30 m
        pv = Image.new('RGBA', (int(13.5 * PPM), int(8.4 * PPM)), (38, 84, 100, 255))
        def at(nm, x, y, st=None): im = pics[nm]; b = BOXES[st or nm]; pv.alpha_composite(im, (int((x + b[0] + 6.6) * PPM), int((6.3 - y - b[3]) * PPM)))
        at('crib_fixed', 0, 0, 'crib'); at('pod', 0, 0); at('rack', -5.0, -0.4); at('post', 5.4, 0.3)
        pv.alpha_composite(pics['slate'], (int((6.6 - 2.47 - 0.42) * PPM), int((6.3 - CY - 0.45) * PPM))); pv.alpha_composite(strip, (int(8.3 * PPM), int(6.9 * PPM)))
        pv.alpha_composite(pics['crib_sag'], (int(10.4 * PPM), int(6.2 * PPM)))
        pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/hut', exist_ok=True)
        for nm, im in pics.items():
            if nm in ('pod', 'rack', 'post'): im.save(f'assets/hut/{nm}.webp', quality=92, method=6)
            else: im.save(f'assets/hut/{nm}.png', optimize=True)
    print(json.dumps(out))
