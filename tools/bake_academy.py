# (10.0.6, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs") The
# Academy as a modelled, lit, baked solid, made the way tools/bake_haul.py made the Haul (its ray-caster and materials
# are imported from there). What it is has not changed (8.2.2): the scholars' place on the shelf at 170 m, four glass
# domes on a trussed deck, a different room in each seen through the panes (specimens, the library, the dive room,
# bunks), an entry trunk with its hatch between the first two; and its ruin after the squid. It was a flat painting in
# code (js/origins_art.js academyArt). The Hunters' camp is salvage; this is an institution: formal, cared for, older
# and finer. Its livery is bone glazing bars on slate plinths; nothing is patched, the glass is kept scraped.
#
# References. Growth, from iNaturalist (downloaded to a scratch folder, never into the game):
#  - violescent sea-whip, Paramuricea clavata (observations 220585221, 144501370): a fan branching in one plane, its
#    branches thick and knobbly with polyps; red-purple under a strobe, a dull maroon-grey in the water's own light.
#    Here: two small fans on the deck's west end and one under the truss.
#  - Mediterranean feather star, Antedon mediterranea (184153671, 68935829): ten thin feathered arms from a small
#    centre, banded pale and rust, gripping by a tuft of cirri. Here: one on the entry trunk, one on a lamp standard.
#  - the Haul's glass sponge clump and the hut's plumose anemones are used as they are (tools/bake_haul.py colony,
#    tools/bake_hut.py plumose), a few, low down and at the ends: the scholars scrape the rest off.
# The hardware: Wikimedia Commons refused this machine's request on the day (HTTP 429), so the hardware is modelled
# from memory of the things and is to be checked against pictures when Commons answers (Category:Palm House, Kew
# Gardens; Category:Conshelf; Category:Underwater habitats; Category:Standard diving dress; Category:Warren truss
# bridges): a Victorian glasshouse's dome (curved wrought ribs, straight glazing bars between them, a node plate at
# every crossing, a lantern on the crown), a habitat's entry trunk (a drum with a bolted flange, a round door with
# hinge, dogs and handwheel), a Warren truss, standard diving dress hung to dry (canvas suit, corselet, weighted boots).
#
# What is in it (x in metres east of its middle, y up from the deck's top; the viewer looks straight at its side):
#  - the deck: a plated platform on a riveted fascia girder and a Warren truss with gusset plates, a second truss
#    behind it; two air banks strapped under it, a pipe run with its valve, the dive room's wet trunk with its ladder;
#  - four domes, each its own design: specimens (14 ribs, a ventilator), the great dome of the library (20 ribs, a
#    lantern with round lights and a finial), the dive room (12 heavy ribs on a tall riveted plinth), bunks (10 ribs,
#    curtains drawn in some panes). Ribs are curved; the hoops between them are straight bars, so every pane is flat;
#  - the rooms, lit by one hanging lamp each (bone): shelves of jars, a tall tank with something long kept in it, a
#    skeleton hung from the roof; bookcases, a gallery with more above, the ladder, the long table, a globe, a chart
#    on its stand; diving dress on a rail, helmets on a shelf, cylinders racked, a bench; bunks, a locker, a kettle;
#  - the entry trunk turned to the viewer in front of the first two domes' join: flange, round slate door, hinge,
#    dogs, handwheel, a caged lamp over it; lamp standards at the joins; crates and a sample bench on the deck.
# The ruin is the same model after the squid: the library's crown stove in, the dive room torn open on its west
# side, the bunks crushed, ribs broken and bent, the glass gone but for shards and a few cracked panes, the rooms
# thrown over, silt drifted in, what floats pressed up under the roofs, Dave's note pinned to the hatch with a knife.
#
# Layers. People are inside the domes, so the one render is split by depth: everything behind the domes' middles is
# `back`, everything in front of them above the deck is `front` (the near ribs, the plinths, the glass, the trunk).
# The game draws back, the students, front, then Pryce on the deck. Legs are baked apart, as long as any slope needs,
# and the game cuts each at the real floor.
# Palette: slate, warm grey worn steel, bone, rust. No yellow, orange, amber or brass; the lamps bone.
# Light from above and a little in front (the surface), a cool ambient; the rooms by their own lamps.
# Usage: python3 tools/bake_academy.py [--quick] [--preview out.png] [--ruin]   (prints the numbers js/academy.js must match)
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
from bake_haul import (Scene, mat, MATS, BYID, rot, unit, sag, bezier, lamp_head, colony, K, PPM, SS, STEEL, PIPE, WELD, BOLT, DARK, RUBBER,
                       TIMBER, PALEWD, ENDG, WIRE, TWINE, CHAIN, BOARD, GLASS, DEADGL, LENS, LAMP, BLACK, SPONGE, WHIP)

RIB = mat('rib', (0.57, 0.555, 0.49), rust=0.34, spec=0.07, silt=0.5)          # glazing bars, bone paint
SLATE = mat('slate', (0.235, 0.265, 0.295), rust=0.3, spec=0.06, bump=0.5, silt=0.7)   # plinths, the trunk, the fascia: slate paint, kept up
SLATE2 = mat('slate2', (0.175, 0.20, 0.225), rust=0.35, spec=0.07, bump=0.4, silt=0.6)  # the door, a shade darker
DECK = mat('deck', (0.33, 0.335, 0.33), rust=0.5, spec=0.04, bump=0.4, silt=1.2)
TRUSS = mat('truss', (0.36, 0.355, 0.335), rust=0.8, spec=0.06, silt=0.6, bump=0.2)
FLOORM = mat('floorm', (0.36, 0.33, 0.28), spec=0.02, silt=0.0)                 # the rooms' boarded floors
WOOD = mat('wood', (0.215, 0.18, 0.145), spec=0.05, silt=0.0, bump=0.2)        # bookcases and benches, dark and waxed
BOOKS = [mat('book%d' % i, c, spec=0.03, silt=0.0) for i, c in enumerate(((0.36, 0.17, 0.14), (0.17, 0.23, 0.30), (0.56, 0.52, 0.42), (0.14, 0.14, 0.15), (0.30, 0.31, 0.27), (0.42, 0.30, 0.22)))]
PAPER = mat('paper', (0.74, 0.71, 0.60), spec=0.0, silt=0.0)
CHART = mat('chart', (0.70, 0.67, 0.55), spec=0.0, silt=0.0)
JAR = mat('jar', (0.50, 0.58, 0.53), spec=0.45, silt=0.0)                      # specimen jars: spirit gone a little green
JARLID = mat('jarlid', (0.62, 0.60, 0.52), spec=0.1, silt=0.0)
SPEC = mat('spec', (0.34, 0.29, 0.24), spec=0.1, silt=0.0)                     # what is kept in them
BONE = mat('bone', (0.72, 0.69, 0.60), spec=0.06, silt=0.1)
CANVAS = mat('canvas', (0.43, 0.40, 0.33), spec=0.0, silt=0.0, bump=0.3)     # diving dress
HELM = mat('helm', (0.47, 0.47, 0.45), rust=0.15, spec=0.22, silt=0.0)         # helmets and corselets: tinned steel, never copper
BOOT = mat('boot', (0.10, 0.095, 0.09), spec=0.04, silt=0.0)
CYLM = mat('cylm', (0.52, 0.52, 0.49), rust=0.2, spec=0.14, silt=0.0)
LINEN = mat('linen', (0.66, 0.64, 0.57), spec=0.0, silt=0.0)
BLANKET = mat('blanket', (0.20, 0.25, 0.31), spec=0.0, silt=0.0)
ENAMEL = mat('enamel', (0.16, 0.19, 0.22), spec=0.3, silt=0.0)
GLOBE = mat('globe', (0.24, 0.31, 0.36), spec=0.16, silt=0.0)
BULB = mat('bulb', (0.92, 0.89, 0.77), spec=0.2, silt=0.0, emit=1.0)             # the rooms' lamps, bone
PORTL = mat('portl', (0.80, 0.78, 0.67), spec=0.3, silt=0.0, emit=0.8)          # the lantern's round lights and the trunk's
SILT = mat('siltm', (0.40, 0.385, 0.34), spec=0.0, silt=0.0)
FAN = mat('fan', (0.30, 0.17, 0.20), spec=0.02, silt=0.0)                      # sea fans: a dull maroon in the water's own light
FEATH = mat('feath', (0.52, 0.40, 0.31), spec=0.02, silt=0.0)                  # feather stars, banded pale and rust
ANEMW = mat('anemw2', (0.74, 0.73, 0.68), spec=0.04, silt=0.0)
ANEMC = mat('anemc2', (0.62, 0.57, 0.50), spec=0.05, silt=0.0)
KNIFE = mat('knife', (0.33, 0.25, 0.18), spec=0.05, silt=0.0)
BYID.update({v['id']: v for v in MATS.values()})

AX, UP, FR = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
RUIN = '--ruin' in sys.argv
BOX = (-17.0, 17.0, -2.8, 7.2)
FLOOR = 0.2                                              # the rooms' floors over the deck: the students' feet
DOOR_X = -5.95
DOMES = [dict(cx=-9.0, R=3.2, pl=0.38, n=14, ph=0.31, hoops=(22, 45, 66), crown=79, lamp=(0.1, 2.25), kind='spec'),
         dict(cx=-1.6, R=4.5, pl=0.5, n=20, ph=0.27, hoops=(15, 32, 50, 67), crown=80, lamp=(-0.9, 3.25), kind='lib'),
         dict(cx=6.4, R=3.6, pl=0.6, n=12, ph=0.4, hoops=(26, 52), crown=76, lamp=(0.5, 2.6), kind='dive'),
         dict(cx=12.2, R=2.6, pl=0.38, n=10, ph=0.18, hoops=(30, 60), crown=76, lamp=(0.2, 1.8), kind='bunk')]
for d in DOMES: d['C'] = np.array([d['cx'], d['pl'], 0.0])


def on(d, phi, th, off=0.0):
    """a point on a dome: phi round the vertical from east (toward the viewer at 90 degrees), th up from its base"""
    return d['C'] + (d['R'] + off) * np.array([np.cos(th) * np.cos(phi), np.sin(th), np.cos(th) * np.sin(phi)])


def hurt(d, P):
    """the ruin: where a dome was hit (0..1) and which way its steel went, for points P (n, 3)"""
    P = np.atleast_2d(np.asarray(P, float)); C = d['C']; k = d['kind']; z = np.zeros(len(P))
    if not RUIN: return z, np.zeros_like(P)
    if k == 'lib': Q, rad, v = C + [1.4, 4.0, 0.9], 3.5, np.array([-0.22, -1.0, -0.15]) * 2.5       # the crown stove in from above
    elif k == 'spec': Q, rad, v = C + [2.3, 2.0, 0.6], 1.7, np.array([-0.8, -0.35, -0.3]) * 0.8     # a side pushed in
    elif k == 'dive': Q, rad, v = C + [-2.7, 1.9, 1.3], 2.7, np.array([-0.8, -0.55, 0.35]) * 1.5    # torn open and dragged out west
    else:
        w = np.clip((P[:, 1] - C[1]) / d['R'], 0, 1); mv = np.stack([0.9 * w, -0.55 * (P[:, 1] - C[1]), z], -1); return 0.3 + 0.45 * w, mv   # crushed flat
    w = np.clip(1 - (np.linalg.norm(P - Q, axis=1) / rad) ** 2, 0, 1) ** 1.6
    return w, w[:, None] * v


def bar(S, pts, r, m, var=0.0):
    """a rolled bar through points: straight lengths of tube, a ball at each joint (a string of balls reads as rope)"""
    pts = np.asarray(pts, float)
    for a, b in zip(pts[:-1], pts[1:]):
        L = np.linalg.norm(b - a) / 2
        if L > 1e-6: S.cyl((a + b) / 2, b - a, r, L, m, caps=False, var=var, warp=0.5)
    for q in pts: S.sphere(q, r, m, var, 0.5)


def member(S, d, pts, r, m, seed, var=0.0):
    """one bar of a dome's frame. Whole, it is one tube; in the ruin it is moved with the blow, and broken where it was worst"""
    pts = np.asarray(pts, float)
    if not RUIN: bar(S, pts, r, m, var); return
    rg = np.random.default_rng(seed); w, mv = hurt(d, pts); n = len(pts)
    nz = ndimage.gaussian_filter1d(rg.standard_normal(n), max(1.5, n / 7.0)); nz /= (np.abs(nz).max() + 1e-9)
    Q = pts + mv + (w * 0.22)[:, None] * rg.standard_normal(3) * np.array([1, 0.6, 1])
    keep = w < 0.42 + 0.3 * nz
    if rg.random() < 0.1 + 0.25 * w.max(): keep &= np.arange(n) < rg.integers(n // 3, n)                 # some simply snapped part way
    i = 0
    while i < n:
        if not keep[i]: i += 1; continue
        j = i
        while j + 1 < n and keep[j + 1]: j += 1
        if j > i:
            seg = Q[i:j + 1].copy()
            if j < n - 1 and len(seg) > 3: seg[-1] += rg.uniform(-0.16, 0.16, 3) + [0, -0.12, 0]; seg[-2] += rg.uniform(-0.05, 0.05, 3)   # a broken end is bent
            if i > 0 and len(seg) > 3: seg[0] += rg.uniform(-0.16, 0.16, 3) + [0, -0.1, 0]
            bar(S, seg, r, m, var - 0.2)
        i = j + 1


class Fr:
    """a thing's own frame: built upright at its foot, stood (or thrown over) by `M`"""
    def __init__(s, S, o, M=None): s.S, s.o, s.M = S, np.asarray(o, float), (np.eye(3) if M is None else M)
    def P(s, v): return s.o + s.M @ np.asarray(v, float)
    def box(s, c, h, m, R=None, **kw): s.S.box(s.P(c), h, m, s.M if R is None else s.M @ R, **kw)
    def cyl(s, c, a, r, L, m, **kw): s.S.cyl(s.P(c), s.M @ np.asarray(a, float), r, L, m, **kw)
    def sph(s, c, r, m, **kw): s.S.sphere(s.P(c), r, m, **kw)
    def ell(s, c, r, m, R=None, **kw): s.S.ellip(s.P(c), r, m, s.M if R is None else s.M @ R, **kw)
    def sweep(s, pts, r, m, **kw): s.S.sweep([s.P(p) for p in pts], r, m, **kw)
    def tube(s, a, b, r, m, **kw): s.S.tube(s.P(a), s.P(b), r, m, **kw)
    def ring(s, c, ax, R, r, m, **kw): s.S.ring(s.P(c), s.M @ np.asarray(ax, float), R, r, m, **kw)


def stand(S, x, z, w, h, roll=0.0, dx=0.0, yaw=0.0, lift=0.0):
    """where a thing of width w and height h stands: upright at (x, floor, z), or in the ruin rolled over and let down onto the floor"""
    if not RUIN or roll == 0.0: return Fr(S, (x, FLOOR + (lift if not RUIN else 0), z), rot(yaw=yaw))
    roll = np.sign(roll) * (np.pi / 2 + 0.07 * np.sin(x * 7.3))                                    # thrown over, it lies on the floor (a thing leaning on nothing is wrong)
    c, s_ = np.cos(roll), np.sin(roll); low = min(px * s_ + py * c for px in (-w / 2, w / 2) for py in (0, h))
    return Fr(S, (x + dx, FLOOR - low + 0.03, z), rot(roll=roll, yaw=yaw))


# ============================================================ the rooms' furniture (each built at its own foot)
def bookcase(F, w, h, seed, depth=0.19, fill=1.0, jars=False):
    rg = np.random.default_rng(seed); rows = max(2, int(round(h / 0.42))); rh = (h - 0.12) / rows
    F.box((0, h / 2, -depth), (w / 2, h / 2, 0.02), WOOD, var=-0.5)
    for sx in (-1, 1): F.box((sx * (w / 2 - 0.025), h / 2, 0), (0.025, h / 2, depth), WOOD, bev=0.008, var=0.1)
    F.box((0, h - 0.025, 0), (w / 2 + 0.03, 0.03, depth + 0.03), WOOD, bev=0.01, var=0.3); F.box((0, 0.05, 0), (w / 2, 0.05, depth), WOOD, bev=0.008)
    for k in range(rows):
        y0 = 0.1 + k * rh; F.box((0, y0 - 0.012, 0), (w / 2 - 0.02, 0.014, depth), WOOD, bev=0.005, var=0.2)
        x = -w / 2 + 0.06
        while x < w / 2 - 0.09:
            if jars:
                r = rg.uniform(0.045, 0.085); hh = min(rh - 0.1, rg.uniform(0.16, 0.3))
                if rg.random() < 0.86 * fill:
                    F.cyl((x + r, y0 + hh / 2, 0.02), UP, r, hh / 2, JAR, var=rg.uniform(-0.6, 0.6)); F.cyl((x + r, y0 + hh + 0.012, 0.02), UP, r * 0.92, 0.014, JARLID, var=rg.uniform(-0.4, 0.3))
                    if r > 0.06: q = rg.uniform(-1, 1); F.sweep([(x + r + q * 0.02, y0 + 0.03, 0.02 + r), (x + r - q * 0.03, y0 + hh * 0.45, 0.022 + r), (x + r + q * 0.025, y0 + hh * 0.8, 0.02 + r)], [0.014, 0.022, 0.01], SPEC, var=rg.uniform(-0.5, 0.5))
                x += r * 2 + rg.uniform(0.015, 0.05)
            else:
                bw = rg.uniform(0.022, 0.06); bh = (rh - 0.07) * rg.uniform(0.62, 1.0)
                if rg.random() < 0.94 * fill:
                    lean = rg.uniform(-0.03, 0.03) if rg.random() < 0.85 else rg.uniform(0.1, 0.22)
                    F.box((x + bw / 2 + lean * bh / 2, y0 + bh / 2, 0.01), (bw / 2 - 0.002, bh / 2, depth * 0.8), BOOKS[rg.integers(0, len(BOOKS))], rot(roll=-lean), bev=0.006, var=rg.uniform(-0.6, 0.6), warp=0.3)
                    x += bw + abs(lean) * bh * 0.5
                else: x += rg.uniform(0.08, 0.2)
    return w, h


def table(F, w, d=0.4, h=0.78):
    F.box((0, h - 0.03, 0), (w / 2, 0.03, d), WOOD, bev=0.012, var=0.25)
    for sx in (-1, 1):
        for sz in (-1, 1): F.box((sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (d - 0.06)), (0.035, (h - 0.06) / 2, 0.035), WOOD, bev=0.01)
    F.box((0, 0.22, 0), (w / 2 - 0.1, 0.02, 0.025), WOOD, bev=0.006, var=-0.2)


def chair(F, face=1):
    F.box((0, 0.45, 0), (0.2, 0.02, 0.2), WOOD, bev=0.008, var=0.2)
    for sx in (-1, 1):
        for sz in (-1, 1): F.box((sx * 0.17, 0.22, sz * 0.17), (0.02, 0.22, 0.02), WOOD, bev=0.006)
    F.box((-face * 0.18, 0.72, 0), (0.02, 0.27, 0.19), WOOD, bev=0.008, var=-0.1)


def hang_lamp(S, d, lit=True):
    """a room's lamp: a rod down from the crown, an enamel shade, a bone globe under it"""
    C = d['C']; lx, ly = d['lamp']; p = C + [lx, ly, 0.0]; top = C[1] + np.sqrt(max(0.1, d['R'] ** 2 - lx * lx)) - 0.05
    if RUIN:
        w, mv = hurt(d, [p + [0, 0.8, 0]])
        if w[0] > 0.2: return None
    S.tube(p + [0, 0.2, 0], (p[0], top, 0), 0.016, DARK)
    S.ellip(p + [0, 0.08, 0], (0.3, 0.17, 0.3), ENAMEL, cut=lambda P: P[..., 1] > p[1] + 0.05); S.cyl(p + [0, 0.2, 0], UP, 0.06, 0.05, ENAMEL)
    S.sphere(p, 0.105, BULB if lit else DEADGL)
    return [round(float(p[0]), 3), round(float(p[1]), 3)]


def room_spec(S, d):
    cx, R = d['cx'], d['R']; rg = np.random.default_rng(71)
    bookcase(stand(S, cx - 1.75, -1.7, 1.3, 1.75, roll=1.25, dx=0.5), 1.3, 1.75, 5, jars=True, fill=0.2 if RUIN else 1)
    bookcase(stand(S, cx + 1.7, -1.6, 1.1, 1.35, roll=-1.45, dx=-0.3), 1.1, 1.35, 6, jars=True, fill=0.15 if RUIN else 1)
    # the tall tank on its pedestal, and what is kept in it
    F = stand(S, cx - 0.35, -1.2, 0.6, 2.0, roll=-1.5, dx=-0.2)
    F.box((0, 0.2, 0), (0.36, 0.2, 0.33), SLATE, bev=0.02); F.cyl((0, 1.14, 0), UP, 0.29, 0.74, JAR, var=0.3); F.cyl((0, 1.92, 0), UP, 0.31, 0.04, JARLID); F.cyl((0, 0.42, 0), UP, 0.31, 0.03, JARLID, var=-0.3)
    if not RUIN: F.sweep(bezier([(0.1, 0.5, 0.29), (0.26, 0.85, 0.3), (-0.3, 1.1, 0.3), (0.24, 1.42, 0.3), (-0.06, 1.74, 0.29)], 26), np.concatenate([np.linspace(0.02, 0.05, 13), np.linspace(0.05, 0.028, 13)]), SPEC, var=-0.2)
    # the bench: a microscope, a tray, jars
    F = stand(S, cx + 0.75, -0.9, 1.5, 0.8, roll=1.35, dx=0.2); table(F, 1.5, 0.34)
    if not RUIN:
        F.box((-0.45, 0.8, 0), (0.1, 0.02, 0.09), BLACK); F.tube((-0.5, 0.8, 0), (-0.47, 1.06, 0), 0.02, BLACK); F.tube((-0.47, 1.06, 0), (-0.38, 0.9, 0), 0.026, HELM); F.sph((-0.47, 1.07, 0), 0.03, BLACK)
        F.box((0.1, 0.795, 0.05), (0.2, 0.012, 0.13), HELM, var=-0.2)
        for k, x in enumerate((0.42, 0.56, 0.66)): F.cyl((x, 0.78 + 0.1 + 0.02 * k, -0.05), UP, 0.05, 0.1 + 0.02 * k, JAR, var=rg.uniform(-0.4, 0.4)); F.cyl((x, 0.99 + 0.04 * k, -0.05), UP, 0.046, 0.012, JARLID)
    # a skeleton hung from the roof on two wires: a skull, the spine, its ribs
    sk = np.array([cx + 0.2, 3.1, -1.5]) if not RUIN else np.array([cx - 1.2, FLOOR + 0.28, -0.5])
    u = np.linspace(0, 1, 30); sp = np.stack([sk[0] - 1.0 + 2.1 * u, sk[1] + 0.07 * np.sin(u * 3.0) - (0.1 * u if RUIN else 0), np.full(30, sk[2])], -1)
    S.sweep(sp, 0.034 - 0.02 * u, BONE, var=0.1); S.ellip(sp[0] + [-0.2, -0.02, 0], (0.27, 0.13, 0.12), BONE, var=0.2); S.sweep([sp[0] + [-0.44, -0.09, 0], sp[0] + [-0.1, -0.13, 0]], [0.012, 0.03], BONE)
    for k in range(3, 17): b = sp[k]; ln = 0.3 * np.sin((k - 2) / 15 * np.pi) ** 0.6; S.sweep(bezier([b, b + [0.03, -ln * 0.5, 0.12], b + [0.07, -ln, 0.04]], 7), 0.012, BONE, var=rg.uniform(-0.3, 0.3))
    for k in (20, 24, 27): b = sp[k]; S.sweep([b, b + [0.08, 0.16 * (1 - u[k]) + 0.04, 0]], [0.012, 0.004], BONE)
    if not RUIN:
        for k in (4, 22): S.tube(sp[k], sp[k] + [0, 0.9, 0], 0.006, WIRE)


def room_lib(S, d):
    cx, R = d['cx'], d['R']; rg = np.random.default_rng(72)
    fl = 0.25 if RUIN else 1
    bookcase(stand(S, cx - 3.05, -1.9, 1.3, 2.0, roll=0, dx=0), 1.3, 2.0, 11, fill=fl); bookcase(stand(S, cx - 1.55, -2.3, 1.55, 2.25, roll=1.42, dx=0.6), 1.55, 2.25, 12, fill=fl)
    bookcase(stand(S, cx + 0.1, -2.6, 1.5, 2.25, roll=0, dx=0), 1.5, 2.25, 13, fill=fl); bookcase(stand(S, cx + 2.35, -2.2, 1.2, 1.7, roll=-1.5, dx=-0.5), 1.2, 1.7, 14, fill=fl)
    # the gallery: a boarded front (a rail's balusters would read as a fence), brackets under it, more shelves above
    gy = 2.62
    if not RUIN:
        S.box((cx - 1.3, gy - 0.05, -2.0), (2.3, 0.05, 0.75), WOOD, bev=0.01, var=0.2); S.box((cx - 1.3, gy + 0.3, -1.27), (2.3, 0.3, 0.02), WOOD, bev=0.01, var=-0.3)
        for x in np.arange(cx - 3.5, cx + 0.95, 0.56): S.box((x + rg.uniform(-0.01, 0.01), gy + 0.3, -1.245), (0.02, 0.25, 0.012), WOOD, bev=0.006, var=0.2)
        S.box((cx - 1.3, gy + 0.62, -1.26), (2.34, 0.03, 0.05), WOOD, bev=0.012, var=0.3)
        for x in (cx - 3.3, cx - 1.3, cx + 0.7): S.sweep(bezier([(x, gy - 0.1, -1.3), (x, gy - 0.5, -1.35), (x, gy - 0.7, -1.9)], 10), 0.03, DARK)
        bookcase(Fr(S, (cx - 2.3, gy, -2.35)), 1.5, 1.35, 15); bookcase(Fr(S, (cx - 0.55, gy, -2.4)), 1.6, 1.5, 16)
        # the ladder up to it, leaning
        for sx in (-0.19, 0.19): S.tube((cx + 1.15 + sx, FLOOR, -0.95), (cx + 0.82 + sx, gy + 0.25, -1.25), 0.022, PALEWD, var=0.2)
        for k in range(1, 10): q = k / 10.4; S.tube((cx + 1.15 - 0.19 - 0.33 * q, FLOOR + (gy + 0.05) * q, -0.95 - 0.3 * q), (cx + 1.15 + 0.19 - 0.33 * q, FLOOR + (gy + 0.05) * q, -0.95 - 0.3 * q), 0.016, PALEWD, var=rg.uniform(-0.3, 0.3))
    else:                                                    # the gallery came down: its front lies across the floor, the ladder over it
        F = Fr(S, (cx - 1.0, FLOOR + 0.2, -1.2), rot(roll=0.16)); F.box((0, 0, 0), (2.2, 0.05, 0.5), WOOD, bev=0.01, var=0.1); F.box((0.3, 0.2, 0.3), (1.9, 0.02, 0.3), WOOD, rot(pitch=1.1), bev=0.01, var=-0.2)
        F2 = Fr(S, (cx + 0.6, FLOOR + 0.5, -0.8), rot(roll=-0.5))
        for sx in (-0.19, 0.19): F2.tube((sx, -0.2, 0), (sx, 2.3, 0), 0.022, PALEWD)
        for k in range(8): F2.tube((-0.19, 0.1 + k * 0.28, 0), (0.19, 0.1 + k * 0.28, 0), 0.016, PALEWD)
    # the long table: a chart spread on it, books, a reading lamp is not needed (the room's own hangs over it)
    F = stand(S, cx + 0.55, -0.75, 2.4, 0.8, roll=-1.3, dx=0.9); table(F, 2.4, 0.42)
    if not RUIN:
        F.box((-0.3, 0.786, 0.0), (0.62, 0.006, 0.3), CHART, bev=0.0); F.cyl((0.42, 0.81, -0.1), FR, 0.03, 0.34, PAPER)
        for k in range(4): F.box((0.82 + rg.uniform(-0.02, 0.02), 0.8 + 0.045 * k, 0.05), (0.15, 0.022, 0.11), BOOKS[(k * 2 + 1) % 6], rot(yaw=rg.uniform(-0.3, 0.3)), bev=0.006, var=rg.uniform(-0.4, 0.4))
        F.box((-1.0, 0.81, 0.1), (0.13, 0.008, 0.1), PAPER, rot(roll=0.0), bev=0.0); F.box((-0.74, 0.81, 0.1), (0.13, 0.008, 0.1), PAPER, bev=0.0)
    chair(stand(S, cx - 0.75, -0.3, 0.4, 0.98, roll=1.5, dx=-0.3), 1); chair(stand(S, cx + 1.9, -0.35, 0.4, 0.98, roll=-1.6, dx=0.5), -1)
    # the globe on its turned stand, in a meridian ring
    F = stand(S, cx + 3.0, -1.2, 0.8, 1.5, roll=-1.2, dx=0.2)
    F.cyl((0, 0.04, 0), UP, 0.24, 0.04, WOOD); F.sweep([(0, 0.08, 0), (0, 0.3, 0), (0, 0.5, 0), (0, 0.72, 0)], [0.07, 0.035, 0.06, 0.03], WOOD, var=0.2)
    F.sph((0, 1.1, 0), 0.34, GLOBE); F.ring((0, 1.1, 0), unit([0.25, 0.1, 1.0]), 0.375, 0.016, HELM); F.tube((0, 0.72, 0), (0, 0.76, 0), 0.03, HELM)
    # a chart on its stand
    F = stand(S, cx - 3.6, -0.75, 1.0, 1.8, roll=1.1, dx=0.5, yaw=0.5)
    F.box((0, 1.22, 0), (0.5, 0.4, 0.015), CHART, bev=0.0); F.box((0, 1.64, 0.0), (0.53, 0.025, 0.025), WOOD); F.box((0, 0.8, 0.0), (0.53, 0.025, 0.025), WOOD)
    for sx in (-0.4, 0.4): F.tube((sx, 0, 0.05), (sx * 0.8, 1.75, -0.02), 0.02, WOOD)
    F.tube((0, 0, -0.5), (0, 1.5, -0.03), 0.02, WOOD)
    if RUIN:                                                 # the lantern lies where it came down; books in heaps where they slid
        S.cyl((cx + 1.1, FLOOR + 0.62, -0.5), unit([1, 0.22, 0.3]), 0.72, 0.34, SLATE, var=-0.1); S.cyl((cx + 1.45, FLOOR + 0.7, -0.4), unit([1, 0.22, 0.3]), 0.8, 0.04, RIB)
        for k in range(70):
            x = cx + rg.uniform(-3.4, 3.0); z = rg.uniform(-2.2, -0.2); S.box((x, FLOOR + rg.uniform(0.03, 0.2), z), (rg.uniform(0.09, 0.15), rg.uniform(0.015, 0.03), 0.1), BOOKS[rg.integers(0, 6)], rot(roll=rg.uniform(-0.5, 0.5), yaw=rg.uniform(-1, 1)), bev=0.006, var=rg.uniform(-0.6, 0.4), warp=0.3)


def dress(F, k):
    """a standard diving dress hung to dry by its corselet: canvas, shoulders wider than its waist, the arms hanging clear, two legs, weighted boots"""
    rg = np.random.default_rng(80 + k)
    F.ell((0, -0.2, 0), (0.27, 0.13, 0.13), CANVAS, var=rg.uniform(-0.2, 0.2))
    F.sweep([(0, -0.2, 0), (0, -0.5, 0.01), (0, -0.78, 0), (0, -0.98, 0)], [0.19, 0.17, 0.15, 0.17], CANVAS, var=rg.uniform(-0.3, 0.3), step=0.25)
    F.cyl((0, -0.07, 0), UP, 0.21, 0.045, HELM, var=-0.1); F.cyl((0, 0.0, 0), UP, 0.13, 0.035, HELM); F.cyl((0, -0.6, 0.15), FR, 0.05, 0.02, BOOT)
    for sx in (-1, 1):
        F.sweep([(sx * 0.1, -1.0, 0), (sx * 0.13, -1.4, 0.02), (sx * (0.15 + rg.uniform(-0.02, 0.03)), -1.74, 0.0)], [0.1, 0.09, 0.08], CANVAS, var=rg.uniform(-0.3, 0.3), step=0.25)
        F.ell((sx * 0.16, -1.82, 0.05), (0.09, 0.07, 0.15), BOOT)
        F.sweep([(sx * 0.27, -0.2, 0), (sx * 0.37, -0.55, 0.02), (sx * (0.42 + rg.uniform(-0.03, 0.03)), -0.98, 0.03)], [0.08, 0.068, 0.055], CANVAS, var=rg.uniform(-0.4, 0.2), step=0.25)
        F.ell((sx * 0.43, -1.04, 0.03), (0.05, 0.06, 0.04), RUBBER)
    F.tube((0, 0.03, 0), (0, 0.2, 0), 0.012, WIRE)


def helmet(F, c, turn=0.4):
    c = np.asarray(c, float); F.sph(c, 0.19, HELM, var=0.1); F.cyl(c - [0, 0.17, 0], UP, 0.2, 0.035, HELM, var=-0.2)
    f = unit([np.sin(turn), 0.05, np.cos(turn)]); F.cyl(c + f * 0.165, f, 0.085, 0.03, HELM, var=0.3); F.cyl(c + f * 0.19, f, 0.062, 0.012, DEADGL)
    s2 = unit([np.sin(turn + 1.3), 0.0, np.cos(turn + 1.3)]); F.cyl(c + s2 * 0.17, s2, 0.055, 0.02, HELM); F.cyl(c + s2 * 0.185, s2, 0.038, 0.01, DEADGL)


def room_dive(S, d):
    cx, R = d['cx'], d['R']; rg = np.random.default_rng(73)
    # the rail and the board behind it, four dresses
    if not RUIN:
        S.box((cx - 1.6, 1.4, -1.9), (1.5, 1.15, 0.03), WOOD, var=-0.2); S.tube((cx - 3.0, 2.42, -1.6), (cx - 0.2, 2.42, -1.6), 0.03, PIPE)
        for x in (cx - 3.0, cx - 0.2): S.tube((x, 2.42, -1.6), (x, 2.42, -1.9), 0.025, PIPE)
        for k, x in enumerate((cx - 2.55, cx - 1.6, cx - 0.65)): dress(Fr(S, (x + rg.uniform(-0.03, 0.03), 2.22, -1.6), rot(yaw=rg.uniform(-0.25, 0.25))), k)
        # helmets on a shelf above the cylinders
        S.box((cx + 1.6, 2.02, -1.75), (0.95, 0.025, 0.24), WOOD, bev=0.008); S.box((cx + 1.6, 1.3, -1.97), (0.98, 1.05, 0.02), PALEWD, var=-0.2)
        for k, x in enumerate((cx + 0.95, cx + 1.6, cx + 2.25)): helmet(Fr(S, (0, 0, 0)), (x, 2.27, -1.75), turn=(0.5, -0.2, 0.9)[k])
    else:
        for k, (x, rl) in enumerate(((cx - 2.3, 1.4), (cx - 0.9, -1.7), (cx + 0.3, 1.1))): dress(Fr(S, (x, FLOOR + 0.22, -1.0 + 0.2 * k), rot(roll=rl)), k)
        helmet(Fr(S, (0, 0, 0)), (cx - 1.5, FLOOR + 0.22, -0.4), turn=1.2); helmet(Fr(S, (0, 0, 0)), (cx + 1.9, FLOOR + 0.24, -0.9), turn=-0.6)
        S.box((cx - 1.6, FLOOR + 0.1, -1.7), (1.3, 0.03, 0.5), PALEWD, rot(roll=0.05), var=-0.3)
    # cylinders stood in a rack with a back board
    for k in range(5):
        x = cx + 0.82 + k * 0.4; F = stand(S, x, -1.6, 0.3, 1.2, roll=(1.3, -1.5, 1.5, -1.2, 1.57)[k], dx=(k - 2) * 0.25)
        F.cyl((0, 0.55, 0), UP, 0.135, 0.5, CYLM, var=rg.uniform(-0.5, 0.5)); F.ell((0, 1.05, 0), (0.135, 0.1, 0.135), CYLM); F.cyl((0, 1.17, 0), UP, 0.035, 0.05, BLACK); F.cyl((0, 0.72, 0), UP, 0.14, 0.03, SLATE)
    if not RUIN:
        S.box((cx + 1.62, 0.62, -1.4), (1.05, 0.03, 0.03), WOOD, bev=0.01); S.box((cx + 1.62, 0.34, -1.4), (1.05, 0.03, 0.03), WOOD, bev=0.01)
    # a bench, a coil of hose on it; the wet trunk's rim in the floor with its ladder's top
    F = stand(S, cx - 1.9, -0.75, 1.3, 0.5, roll=1.45, dx=0.4); F.box((0, 0.42, 0), (0.65, 0.03, 0.2), WOOD, bev=0.01)
    for sx in (-0.55, 0.55): F.box((sx, 0.2, 0), (0.03, 0.2, 0.18), WOOD, bev=0.008)
    if not RUIN:
        for k in range(4): F.ring((0.1, 0.48 + 0.035 * k, 0), UP, 0.17 - 0.01 * (k % 2), 0.022, RUBBER, var=0.3 * k)
    S.cyl((cx + 0.2, FLOOR + 0.07, -0.6), UP, 0.5, 0.07, STEEL, var=-0.2); S.cyl((cx + 0.2, FLOOR + 0.1, -0.6), UP, 0.42, 0.05, BLACK)
    for sx in (-0.2, 0.2): S.sweep(bezier([(cx + 0.2 + sx, FLOOR, -1.0), (cx + 0.2 + sx, FLOOR + 1.0, -1.02), (cx + 0.2 + sx, FLOOR + 1.02, -0.75), (cx + 0.2 + sx, FLOOR + 0.1, -0.72)], 16), 0.02, HELM)


def room_bunk(S, d):
    cx, R = d['cx'], d['R']; rg = np.random.default_rng(74)
    F = stand(S, cx - 0.85, -1.0, 2.0, 1.75, roll=-1.3, dx=0.2)
    for sx in (-0.98, 0.98):
        for sz in (-0.4, 0.4): F.box((sx, 0.87, sz), (0.03, 0.87, 0.03), WOOD, bev=0.008)
    for by in (0.42, 1.25):
        F.box((0, by, 0), (0.98, 0.035, 0.42), WOOD, bev=0.008, var=0.1); F.box((0, by + 0.1, 0), (0.93, 0.07, 0.38), LINEN, bev=0.05, var=-0.1)
        F.box((0.25, by + 0.13, 0.02), (0.62, 0.075, 0.39), BLANKET, bev=0.05, var=rg.uniform(-0.3, 0.3)); F.ell((-0.7, by + 0.2, 0), (0.2, 0.07, 0.25), LINEN, var=0.3)
    for k in range(4): F.tube((0.98, 0.5 + k * 0.22, 0.4), (0.98, 0.5 + k * 0.22, -0.4), 0.014, WOOD)
    F = stand(S, cx + 1.1, -1.0, 0.6, 1.5, roll=1.5, dx=-0.1); F.box((0, 0.75, 0), (0.3, 0.75, 0.24), SLATE, bev=0.015, var=0.2); F.box((0.02, 0.75, 0.245), (0.005, 0.7, 0.004), BLACK, bev=0); F.sph((0.09, 0.8, 0.25), 0.018, HELM)
    F = stand(S, cx + 0.25, -0.6, 0.5, 0.5, roll=0.9, dx=0.2); F.box((0, 0.22, 0), (0.26, 0.22, 0.22), TIMBER, bev=0.012, var=0.2)
    if not RUIN: F.ell((0, 0.56, 0), (0.12, 0.11, 0.12), ENAMEL); F.sweep([(0.1, 0.55, 0), (0.2, 0.6, 0), (0.23, 0.66, 0)], [0.025, 0.018, 0.012], ENAMEL); F.ring((0, 0.68, 0), FR, 0.07, 0.01, BLACK); F.cyl((-0.17, 0.48, 0.08), UP, 0.035, 0.04, PAPER)


ROOMS = {'spec': room_spec, 'lib': room_lib, 'dive': room_dive, 'bunk': room_bunk}


# ============================================================ growth (sparse: the scholars scrape)
def sea_fan(S, at, h, seed, z=FR):
    """a sea fan: one plane of thick knobbly branches from a short stem"""
    rg = np.random.default_rng(900 + seed); at = np.asarray(at, float)
    def grow(p, a, ln, r, lvl):
        q = p + ln * np.array([np.sin(a), np.cos(a), rg.uniform(-0.06, 0.06)]); n = max(4, int(ln / 0.03))
        pts = p + np.outer(np.linspace(0, 1, n), q - p) + np.outer(np.sin(np.linspace(0, 3, n)) * 0.015, [1, 0, 0])
        S.sweep(pts, r * (1 + 0.25 * rg.random(n)), FAN, var=rg.uniform(-0.5, 0.5), step=0.5)
        if lvl < 4:
            for sg in (-1, 1):
                if rg.random() < 0.88: grow(q, a + sg * rg.uniform(0.25, 0.6), ln * rg.uniform(0.62, 0.85), r * 0.8, lvl + 1)
    grow(at, rg.uniform(-0.15, 0.15), h * 0.3, h * 0.03, 0)


def feather_star(S, at, r, seed, up=UP):
    """a feather star: ten thin arms from a small centre, curling at their tips, pinnules along them"""
    rg = np.random.default_rng(950 + seed); at = np.asarray(at, float); up = unit(up); a = unit(np.cross(up, FR) + 1e-6)
    S.sphere(at + up * 0.03, r * 0.1, FEATH)
    for k in range(10):
        f = (k / 9 - 0.5) * 2.6 + rg.uniform(-0.1, 0.1); ln = r * rg.uniform(0.7, 1.1); o = np.sin(f) * a + np.cos(f) * up + FR * rg.uniform(-0.3, 0.4)
        tip = at + o * ln; mid = at + o * ln * 0.5 + up * ln * 0.15; pts = bezier([at, mid, tip, tip - o * ln * 0.12 + a * np.sign(f + 1e-3) * ln * 0.12], 14)
        S.sweep(pts, np.linspace(r * 0.035, r * 0.012, 14), FEATH, var=rg.uniform(-0.6, 0.6))
        for j in range(2, 13, 2):
            t = unit(pts[j + 1] - pts[j]); sd = unit(np.cross(t, FR))
            for sg in (-1, 1): S.sweep([pts[j], pts[j] + sd * sg * r * 0.11 + t * r * 0.04], [r * 0.014, r * 0.004], FEATH, var=rg.uniform(-0.9, 0.2))


def plumose(S, at, h, seed):
    rg = np.random.default_rng(300 + seed); at = np.asarray(at, float); v = np.linspace(0, 1, 10); bend = rg.uniform(-0.12, 0.12) * h
    col = [at + UP * h * 0.72 * q + AX * bend * q * q for q in v]; S.sweep(col, h * (0.2 - 0.05 * np.sin(v * np.pi) + 0.06 * v), ANEMC, var=rg.uniform(-0.3, 0.3), step=0.3)
    top = col[-1]; cr = h * 0.4
    for k in range(50):
        a, b = rg.uniform(0, 2 * np.pi), rg.uniform(-0.35, 1.0); o = (np.cos(a) * AX + np.sin(a) * FR) * np.cos(b) * cr + UP * (np.sin(b) * cr * 0.55 + cr * 0.15)
        S.sphere(top + o, cr * rg.uniform(0.1, 0.2), ANEMW, var=rg.uniform(-0.9, 0.5))


# ============================================================ the scene
def build(S):
    rg = S.rng; info = {'lamps': [], 'rooms': [], 'ports': []}
    ZF = 5.3                                                     # the deck's near edge
    # ---------------- the deck, its fascia girder, the truss under it (and the one behind)
    S.box((0, -0.09, 0), (16.6, 0.09, ZF), DECK, bev=0.01)
    for zz, m in ((ZF, SLATE), (-ZF, TRUSS)):
        S.box((0, -0.36, zz), (16.62, 0.34, 0.05), m, bev=0.012, var=0.0); S.box((0, -0.05, zz), (16.66, 0.05, 0.12), m, bev=0.012, var=0.25); S.box((0, -0.68, zz), (16.66, 0.045, 0.12), m, bev=0.012, var=-0.15)
    xs = -16.4
    while xs < 16.5:                                             # the girder's stiffeners, never quite evenly, and its two rows of rivets
        S.box((xs, -0.36, ZF + 0.07), (0.028, 0.27, 0.035), SLATE, bev=0.008, var=rg.uniform(-0.2, 0.3)); xs += rg.uniform(1.5, 2.2)
    for x in np.arange(-16.5, 16.55, 0.17):
        S.sphere((x + rg.uniform(-0.01, 0.01), -0.12, ZF + 0.05), 0.021, BOLT, var=rg.uniform(-0.3, 0.3)); S.sphere((x + rg.uniform(-0.01, 0.01), -0.6, ZF + 0.05), 0.021, BOLT, var=rg.uniform(-0.3, 0.3))
    nodes = np.arange(-15.8, 15.81, 2.635); yb = -2.28
    for zz in (ZF - 0.25, -ZF + 0.25):
        S.tube((-15.8, yb, zz), (15.8, yb, zz), 0.115, TRUSS, var=0.1 if zz > 0 else -0.3)
        for i in range(len(nodes) - 1):
            xa, xb = nodes[i], nodes[i + 1]; up = i % 2 == 0
            S.tube((xa, -0.72 if up else yb, zz), (xb, yb if up else -0.72, zz), 0.078, TRUSS, var=rg.uniform(-0.3, 0.3))
        for i, x in enumerate(nodes):                              # gussets where the members meet, bolted
            y = yb if i % 2 else -0.74; S.box((x, y + (0.12 if i % 2 else -0.1), zz + 0.1), (0.3, 0.2, 0.018), TRUSS, bev=0.012, var=-0.25)
            if zz > 0:
                for (bx, by) in ((-0.2, 0.0), (0.2, 0.0), (-0.1, 0.12), (0.1, 0.12), (0, -0.1)): S.sphere((x + bx, y + (0.12 if i % 2 else -0.1) + by * (1 if i % 2 else -1), zz + 0.125), 0.024, BOLT)
    for i, x in enumerate(nodes):                                # the ties across between the two trusses, seen end on, and their lateral braces
        if i % 2: S.tube((x, yb, -ZF + 0.25), (x, yb, ZF - 0.25), 0.07, TRUSS, var=-0.2)
        if i % 2 and i + 2 < len(nodes): S.tube((x, yb, -ZF + 0.25), (nodes[i + 2], yb, ZF - 0.25), 0.045, TRUSS, var=-0.4)
    # under the deck: two air banks in their straps, a pipe run with a gate valve, the dive room's wet trunk and its ladder
    for (xa, xb, zz) in ((-12.6, -7.4, 2.2), (-3.4, 0.9, 1.6)):
        c = ((xa + xb) / 2, -1.2, zz); S.cyl(c, AX, 0.4, (xb - xa) / 2, CYLM, caps=False, var=-0.2)
        for xe, sg in ((xa, -1), (xb, 1)): S.ellip((xe, -1.2, zz), (0.22, 0.4, 0.4), CYLM, var=-0.2)
        for x in np.arange(xa + 0.5, xb - 0.2, 1.45): S.cyl((x, -1.2, zz), AX, 0.415, 0.04, SLATE, caps=False); S.tube((x, -0.8, zz), (x, -0.2, zz), 0.03, TRUSS)
        S.tube((xb - 0.25, -0.85, zz + 0.1), (xb - 0.25, -0.7, zz + 0.1), 0.035, STEEL); S.ring((xb - 0.25, -0.68, zz + 0.1), UP, 0.07, 0.012, STEEL)
    run = [(x, -0.98 + 0.012 * np.sin(x * 1.7), ZF - 0.7) for x in np.arange(-15.5, 14.6, 0.25)]
    S.sweep(run, 0.05, PIPE, var=0.0, step=0.3)
    for x in (-13.2, -5.1, 3.9, 11.6): S.tube((x, -0.98, ZF - 0.7), (x, -0.72, ZF - 0.7), 0.018, STEEL); S.box((x, -0.98, ZF - 0.7), (0.035, 0.07, 0.07), STEEL, bev=0.01, var=-0.2)
    S.cyl((1.9, -0.98, ZF - 0.7), AX, 0.085, 0.11, STEEL, var=0.2); S.tube((1.9, -0.98, ZF - 0.7), (1.9, -0.98, ZF - 0.45), 0.02, STEEL); S.ring((1.9, -0.98, ZF - 0.43), FR, 0.1, 0.015, SLATE)
    tx = DOMES[2]['cx'] + 0.2
    S.cyl((tx, -1.25, 0.6), UP, 0.72, 1.25, SLATE, caps=False, var=-0.1)
    for yy in (-0.75, -2.42): S.cyl((tx, yy, 0.6), UP, 0.78, 0.05, STEEL, var=0.1)
    for f in np.arange(-70, 71, 14): a = np.radians(f); S.sphere((tx + 0.78 * np.sin(a), -2.42, 0.6 + 0.78 * np.cos(a)), 0.024, BOLT)
    for sx in (-0.2, 0.2): S.tube((tx + sx, -0.8, 1.36), (tx + sx, -2.75, 1.36), 0.022, HELM)
    for yy in np.arange(-1.0, -2.7, -0.27): S.tube((tx - 0.2, yy, 1.36), (tx + 0.2, yy, 1.36), 0.016, HELM)
    # the heads of the legs: a sleeve on the bottom chord where each leg comes up (the legs themselves are baked apart)
    info['legs'] = [-13.6, -7.0, -0.4, 6.2, 12.8]
    for x in info['legs']: S.cyl((x, -2.4, 0), UP, 0.34, 0.42, TRUSS, var=-0.2); S.cyl((x, -2.02, 0), UP, 0.4, 0.04, STEEL); S.box((x, -2.3, 0), (0.5, 0.06, ZF - 0.3), TRUSS, bev=0.02, var=-0.4)

    # ---------------- the domes
    for di, d in enumerate(DOMES):
        C, R, n = d['C'], d['R'], d['n']; kind = d['kind']; cx = d['cx']; thc = np.radians(d['crown'])
        # the room's floor and the plinth: a riveted curb, slate, with a bone cap rail
        S.cyl((cx, FLOOR / 2, 0), UP, R - 0.06, FLOOR / 2, FLOORM)
        S.cyl((cx, d['pl'] / 2, 0), UP, R + 0.05, d['pl'] / 2, SLATE, caps=False, var=0.1 * di - 0.1)
        S.cyl((cx, d['pl'], 0), UP, R + 0.09, 0.04, RIB, caps=False, var=-0.05); S.cyl((cx, 0.03, 0), UP, R + 0.1, 0.03, SLATE2, caps=False)
        rows = (d['pl'] * 0.3, d['pl'] * 0.75) if d['pl'] > 0.45 else (d['pl'] * 0.5,)
        for f in np.arange(-88, 89, 4.2 * 3.2 / R):
            a = np.radians(f + rg.uniform(-0.3, 0.3))
            for yy in rows: S.sphere((cx + (R + 0.055) * np.sin(a), yy, (R + 0.055) * np.cos(a)), 0.022, BOLT, var=rg.uniform(-0.3, 0.3))
        if kind == 'dive':                                         # the wet room's plinth is banded, with a drain
            S.cyl((cx, d['pl'] * 0.52, 0), UP, R + 0.07, 0.03, SLATE2, caps=False)
        # the frame: curved ribs from the plinth to the crown ring, straight bars between them at each hoop, a plate at every crossing
        phis = [2 * np.pi * (i + d['ph']) / n for i in range(n)]
        heavy = 0.046 if kind == 'dive' else 0.036
        for i, phi in enumerate(phis):
            th = np.linspace(0, thc, int(R * 16)); pts = np.array([on(d, phi, t, 0.0) for t in th])
            member(S, d, pts, heavy if (kind != 'lib' or i % 2 == 0) else 0.027, RIB, 1000 * di + i, var=rg.uniform(-0.2, 0.2))
            S.box(on(d, phi, 0.02, 0.03), (0.08, 0.07, 0.08), RIB, rot(yaw=-phi), bev=0.015, var=-0.2)                  # its shoe on the cap rail
        for j, hd in enumerate(d['hoops']):
            th = np.radians(hd)
            for i in range(n):
                a, b = on(d, phis[i], th), on(d, phis[(i + 1) % n], th)
                member(S, d, np.linspace(a, b, 6), 0.023, RIB, 2000 * di + 50 * j + i, var=rg.uniform(-0.25, 0.15))
                w, mv = hurt(d, [a])
                if w[0] < 0.3:
                    nn = unit(a + mv[0] - C) if not RUIN else unit(a - C); p = a + mv[0]
                    S.cyl(p + nn * 0.025, nn, 0.07, 0.014, RIB, var=-0.15); S.sphere(p + nn * 0.04, 0.019, BOLT)
        # the crown ring, and what stands on it
        ring = np.array([on(d, f, thc) for f in np.linspace(0, 2 * np.pi, 40)]); member(S, d, ring, 0.04, RIB, 3000 + di)
        top = C + [0, R * np.sin(thc), 0]; rc = R * np.cos(thc); wt, mvt = hurt(d, [top]); top = top + mvt[0]
        if wt[0] < 0.25:
            if kind == 'lib':                                      # the great dome's lantern: a drum with round lights, a cornice, a shallow cap, a finial
                S.cyl(top + [0, 0.32, 0], UP, rc * 0.92, 0.34, SLATE, var=0.1); S.cyl(top + [0, 0.02, 0], UP, rc + 0.06, 0.045, RIB); S.cyl(top + [0, 0.67, 0], UP, rc + 0.05, 0.04, RIB)
                for f in np.arange(-66, 67, 33):
                    a = np.radians(f); nn = np.array([np.sin(a), 0, np.cos(a)]); p = top + [0, 0.33, 0] + nn * rc * 0.92
                    S.cyl(p, nn, 0.15, 0.03, RIB, var=-0.1); S.cyl(p + nn * 0.02, nn, 0.105, 0.02, DEADGL if RUIN else PORTL)
                    if abs(f) < 60 and not RUIN: info['ports'].append([round(float(p[0]), 3), round(float(p[1]), 3), 0.105])
                S.ellip(top + [0, 0.7, 0], (rc + 0.02, 0.36, rc + 0.02), SLATE, cut=lambda P, y0=top[1] + 0.7: P[..., 1] > y0, var=-0.1)
                S.sweep([top + [0, 1.04, 0], top + [0, 1.25, 0], top + [0, 1.42, 0], top + [0, 1.75, 0]], [0.06, 0.03, 0.05, 0.012], RIB); S.sphere(top + [0, 1.36, 0], 0.075, RIB)
                info['vent'] = [round(float(top[0]) + 0.0, 3), round(float(top[1]) + 1.75, 3)]
            elif kind == 'spec':                                   # a ventilator: a short drum, a domed cowl
                S.cyl(top + [0, 0.2, 0], UP, rc * 0.7, 0.22, SLATE); S.cyl(top + [0, 0.02, 0], UP, rc + 0.05, 0.04, RIB); S.ellip(top + [0, 0.42, 0], (rc * 0.95, 0.24, rc * 0.95), RIB, cut=lambda P, y0=top[1] + 0.4: P[..., 1] > y0)
                S.sphere(top + [0, 0.7, 0], 0.05, RIB)
            elif kind == 'dive':                                   # a flat riveted crown plate, a lifting eye
                S.cyl(top + [0, 0.03, 0], UP, rc + 0.06, 0.05, SLATE)
                for f in np.arange(-80, 81, 20): a = np.radians(f); S.sphere(top + [(rc - 0.04) * np.sin(a), 0.085, (rc - 0.04) * np.cos(a)], 0.024, BOLT)
                S.ring(top + [0, 0.2, 0], FR, 0.11, 0.028, STEEL)
            else:
                S.ellip(top + [0, 0.0, 0], (rc + 0.04, 0.2, rc + 0.04), SLATE, cut=lambda P, y0=top[1]: P[..., 1] > y0); S.tube(top + [0.1, 0.15, 0], top + [0.1, 0.75, 0], 0.05, PIPE); S.cyl(top + [0.1, 0.78, 0], UP, 0.1, 0.02, STEEL)
        # the room, and its lamp
        ROOMS[kind](S, d); lp = hang_lamp(S, d, lit=not RUIN)
        if lp and not RUIN: info['rooms'].append(lp)
        if RUIN:                                                   # silt drifted in over the floor, glass and small wreckage in it; what floats is up under the roof
            r2 = np.random.default_rng(600 + di)
            for k in range(7): x = cx + r2.uniform(-0.85, 0.85) * R; S.ellip((x, FLOOR + 0.02, r2.uniform(-0.5, 0.9) * R * 0.5), (r2.uniform(0.5, 1.2), r2.uniform(0.1, 0.3), 0.8), SILT, var=r2.uniform(-0.4, 0.3), warp=2.0)
            for k in range(26):
                x = cx + r2.uniform(-0.9, 0.9) * R; q = r2.uniform(0.05, 0.16); S.box((x, FLOOR + r2.uniform(0.05, 0.3), r2.uniform(0.0, 1.2)), (q, 0.012, q * 0.6), (RIB, PALEWD, JAR, WOOD)[k % 4], rot(roll=r2.uniform(-1.2, 1.2), yaw=r2.uniform(-1, 1), pitch=r2.uniform(-0.6, 0.6)), bev=0.004, var=r2.uniform(-0.6, 0.4))
            if kind in ('spec', 'dive'):                           # these two kept some roof: the things that float are pressed up under it
                for k in range(9):
                    f = r2.uniform(0.25, np.pi - 0.25) * (1 if k % 3 else -1); th = np.radians(r2.uniform(48, 72)); p = on(d, f, th, -0.14)
                    w, _ = hurt(d, [p])
                    if w[0] > 0.05: continue
                    if k % 3 == 0: S.box(p, (r2.uniform(0.3, 0.6), 0.02, 0.07), PALEWD, rot(roll=r2.uniform(-0.5, 0.5), yaw=r2.uniform(-1, 1)), bev=0.008, var=r2.uniform(-0.3, 0.3))
                    elif k % 3 == 1: S.sphere(p, 0.11, BH.FLOAT_A if k % 2 else BH.FLOAT_B, var=r2.uniform(-0.3, 0.3))
                    else: S.box(p, (0.13, 0.02, 0.1), BOOKS[k % 6], rot(roll=r2.uniform(-0.6, 0.6)), bev=0.006)

    # ---------------- the entry trunk, in the notch where the first two domes join, turned toward the viewer so its drum shows
    ty = 1.5; TR = 1.08; TL = 3.0; yaw = -0.36; T = Fr(S, (DOOR_X - np.sin(yaw) * (TL + 0.06), ty, 0.5), rot(yaw=yaw)); tc = T.P((0, 0, 0))
    T.cyl((0, 0, TL / 2), FR, TR, TL / 2, SLATE, var=0.15)
    for zz in (0.7, 1.75, 2.75):
        T.cyl((0, 0, zz), FR, TR + 0.045, 0.05, SLATE2, caps=False)
        for f in np.arange(-170, 171, 10): a = np.radians(f); T.sph(((TR + 0.03) * np.sin(a), (TR + 0.03) * np.cos(a), zz + 0.09), 0.02, BOLT)
    T.cyl((0, 0, TL), FR, TR + 0.1, 0.06, SLATE2, var=0.25)                                              # the bolted flange
    for k in range(18): f = 2 * np.pi * (k + 0.4) / 18; T.cyl((1.08 * np.cos(f), 1.08 * np.sin(f), TL + 0.06), FR, 0.04, 0.02, BOLT, var=rg.uniform(-0.3, 0.3)); T.sph((1.08 * np.cos(f), 1.08 * np.sin(f), TL + 0.085), 0.024, BOLT)
    T.cyl((0, 0, TL + 0.07), FR, 0.86, 0.05, RIB, var=-0.25); T.ell((0, 0, TL + 0.1), (0.8, 0.8, 0.13), SLATE, var=0.25)           # the door: a bone rim, dished slate
    T.cyl((0, 0, TL + 0.22), FR, 0.07, 0.07, STEEL); T.ring((0, 0, TL + 0.33), FR, 0.27, 0.026, STEEL, var=0.3)                  # hub and handwheel
    for f in (0.5, 2.07, 3.64, 5.2): T.tube((0, 0, TL + 0.33), (0.27 * np.cos(f), 0.27 * np.sin(f), TL + 0.33), 0.018, STEEL)
    for k in range(6):                                           # dogs round the door
        f = 2 * np.pi * (k + 0.5) / 6; T.box((0.88 * np.cos(f), 0.88 * np.sin(f), TL + 0.14), (0.1, 0.035, 0.03), STEEL, rot(roll=f), bev=0.012, var=-0.2); T.sph((0.95 * np.cos(f), 0.95 * np.sin(f), TL + 0.17), 0.03, BOLT)
    for sy in (-0.35, 0.35):                                     # the hinge, on the west side
        T.box((-0.88, sy, TL + 0.13), (0.2, 0.05, 0.03), STEEL, bev=0.012); T.cyl((-1.08, sy, TL + 0.13), UP, 0.045, 0.09, STEEL)
    T.cyl((0.42, 0.42, TL + 0.2), FR, 0.11, 0.03, RIB); T.cyl((0.42, 0.42, TL + 0.22), FR, 0.075, 0.02, DEADGL if RUIN else PORTL)   # the door's small light
    face = T.P((0, 0, TL + 0.2)); pl = T.P((0.42, 0.42, TL + 0.22))
    if not RUIN: info['ports'].append([round(float(pl[0]), 3), round(float(pl[1]), 3), 0.075])
    info['hatch'] = [round(float(face[0]), 3), round(float(face[1]), 3)]
    for zz in (0.9, 2.4):                                        # its two cradles on the deck
        T.box((0, 0.22 - ty, zz), (0.95, 0.22, 0.09), SLATE2, bev=0.02, var=-0.2)
        T.cyl((0, 0, zz), FR, TR + 0.04, 0.09, SLATE2, caps=False, mask=lambda sax, n, P: n[..., 1] < -0.5)
    T.box((0, 0.13 - ty, TL + 0.45), (0.7, 0.13, 0.14), DECK, bev=0.015, var=0.2); T.box((0, 0.31 - ty, TL + 0.3), (0.6, 0.05, 0.12), DECK, bev=0.012)   # two steps up to the door
    # the lamp over the door on a gooseneck, and two lamp standards at the other joins: a cast post, a caged bone glass
    if not RUIN:
        S.sweep(bezier([T.P((0.2, TR, TL - 0.4)), T.P((0.25, TR + 0.75, TL - 0.3)), T.P((0.1, TR + 0.85, TL + 0.2)), T.P((0.02, TR + 0.55, TL + 0.3))], 26), 0.03, PIPE)
        info['lamps'].append(lamp_head(S, T.P((0.02, TR + 0.5, TL + 0.3)), unit([0.0, -1.0, 0.25])))
    for k, x in enumerate((2.85, -12.9)):
        w = (0.5 if k == 0 else -0.7) if RUIN else 0.0; M = rot(roll=w); F = Fr(S, (x, 0, 4.4), M)
        F.cyl((0, 0.06, 0), UP, 0.17, 0.06, SLATE2); F.sweep([(0, 0.1, 0), (0, 0.4, 0), (0, 0.6, 0), (0, 1.9, 0)], [0.09, 0.06, 0.075, 0.04], SLATE, step=0.3); F.cyl((0, 1.93, 0), UP, 0.1, 0.03, RIB)
        F.sph((0, 2.1, 0), 0.13, DEADGL if RUIN else BULB)
        for f in np.arange(0, 3.2, 0.785): F.sweep([(0.1 * np.cos(f), 1.95, 0.1 * np.sin(f)), (0.15 * np.cos(f), 2.1, 0.15 * np.sin(f)), (0.05 * np.cos(f), 2.27, 0.05 * np.sin(f))], 0.009, WIRE); F.sweep([(-0.1 * np.cos(f), 1.95, -0.1 * np.sin(f)), (-0.15 * np.cos(f), 2.1, -0.15 * np.sin(f)), (-0.05 * np.cos(f), 2.27, -0.05 * np.sin(f))], 0.009, WIRE)
        F.cyl((0, 2.29, 0), UP, 0.07, 0.02, RIB)
        if not RUIN: info['lamps'].append([round(x, 3), 2.1, 0.0, -1.0])
    # on the deck: sample crates by the specimen room, a collecting bench with its jars, bottles in a rack by the trunk, a hose reel by the dive room
    from bake_hut import crate
    if not RUIN:
        crate(S, (-15.2, 0.3, 4.2), (0.42, 0.3, 0.34), 3); crate(S, (-14.45, 0.24, 4.4), (0.34, 0.24, 0.3), 4); crate(S, (-15.0, 0.82, 4.2), (0.33, 0.21, 0.28), 5)
        F = Fr(S, (-11.3, 0, 4.6)); F.box((0, 0.5, 0), (0.75, 0.03, 0.25), PALEWD, bev=0.01); F.box((0, 0.2, 0), (0.7, 0.02, 0.2), PALEWD, bev=0.01, var=-0.2)
        for sx in (-0.66, 0.66): F.box((sx, 0.25, 0), (0.035, 0.25, 0.22), PALEWD, bev=0.01, var=0.2)
        for k, x in enumerate((-0.5, -0.28, 0.0, 0.3)): F.cyl((x, 0.53 + 0.1 + 0.02 * (k % 2), 0), UP, 0.075, 0.1 + 0.02 * (k % 2), JAR, var=rg.uniform(-0.4, 0.4)); F.cyl((x, 0.75 + 0.04 * (k % 2), 0), UP, 0.07, 0.014, JARLID)
        F.box((0.52, 0.6, 0), (0.14, 0.07, 0.12), SLATE2, bev=0.02)
        S.box((-7.9, 0.62, 4.75), (0.5, 0.62, 0.03), PALEWD, var=-0.3)                                                    # the bottle rack's back board
        for k in range(3): S.cyl((-8.2 + k * 0.3, 0.55, 4.95), UP, 0.12, 0.5, CYLM, var=rg.uniform(-0.4, 0.4)); S.ellip((-8.2 + k * 0.3, 1.05, 4.95), (0.12, 0.09, 0.12), CYLM); S.cyl((-8.2 + k * 0.3, 1.16, 4.95), UP, 0.03, 0.04, BLACK)
        S.box((-7.9, 0.75, 5.1), (0.5, 0.025, 0.02), SLATE2, bev=0.008)
        F = Fr(S, (3.6, 0, 4.9)); F.box((0, 0.35, -0.1), (0.05, 0.35, 0.05), SLATE2, bev=0.015)
        for k in range(5): F.ring((0, 0.62, 0.0 + 0.045 * k), FR, 0.3 - 0.012 * (k % 2), 0.028, RUBBER, var=0.3 * (k % 3))
        F.cyl((0, 0.62, 0.1), FR, 0.1, 0.16, SLATE2)
    else:                                                        # the yard thrown about: a crate stove in, cylinders rolled, a length of rib across the deck
        crate(S, (-14.6, 0.26, 4.3), (0.4, 0.26, 0.32), 3); S.cyl((-3.6, 0.13, 4.9), unit([1, 0, 0.3]), 0.12, 0.5, CYLM, var=-0.3); S.cyl((0.9, 0.13, 4.7), unit([1, 0, -0.5]), 0.12, 0.5, CYLM, var=0.2)
        S.sweep(bezier([(-9.5, 0.06, 4.6), (-8.4, 0.5, 4.7), (-7.4, 0.06, 4.9)], 30), 0.046, RIB, var=-0.3); S.sweep(bezier([(4.6, 0.05, 4.4), (5.6, 0.3, 4.8), (7.2, 0.05, 5.0), (7.9, 0.4, 4.9)], 40), 0.05, RIB, var=-0.2)
        for k in range(5): S.ellip((rg.uniform(-14, 12), 0.02, 4.6), (rg.uniform(0.6, 1.5), rg.uniform(0.06, 0.16), 0.5), SILT, var=rg.uniform(-0.3, 0.3), warp=2.0)
        # Dave's note on the hatch, pinned with a knife driven in (straight: nothing is set at a slant)
        T.box((0.05, -0.5, TL + 0.24), (0.18, 0.14, 0.004), PAPER, bev=0.0, var=-0.1, warp=1.5); T.cyl((0.05, -0.4, TL + 0.31), unit([0.1, 0.35, 1.0]), 0.022, 0.09, KNIFE); T.cyl((0.045, -0.415, TL + 0.25), unit([0.1, 0.35, 1.0]), 0.014, 0.02, HELM)
        nt = T.P((0.05, -0.5, TL + 0.24)); info['note'] = [round(float(nt[0]), 3), round(float(nt[1]), 3)]
    # ---------------- growth, sparse and in colonies: at the ends, low down, under the deck
    sea_fan(S, (-16.1, -0.02, 4.4), 1.1, 1); sea_fan(S, (-15.75, -0.02, 4.9), 0.7, 2); sea_fan(S, (9.3, -2.2, ZF - 0.2), 0.9, 3); colony(S, (-16.3, 0.02, 3.6), 0.5, 4, 11)
    colony(S, (-10.4, -2.2, ZF - 0.2), 0.42, 3, 12, whips=1); plumose(S, (-1.2, -0.01, 5.15), 0.24, 1); plumose(S, (-0.9, -0.01, 5.2), 0.17, 2); plumose(S, (-1.45, -0.01, 5.2), 0.13, 3)
    feather_star(S, T.P((0.5, TR - 0.1, 1.5)), 0.3, 1, up=unit([0.4, 1, 0])); feather_star(S, (13.4, 0.0, 5.0), 0.26, 2)
    return info


# ============================================================ glass (worked out, never ray-cast: every pane is flat)
def panes(S, d, back=False):
    """for every pixel of a dome's face: is it glass, which pane, where in the pane, the pane's own normal"""
    C, R, n = d['C'], d['R'], d['n']
    PX = S.x0 + (np.arange(S.W)[None, :] + 0.5) / K - C[0]; PY = S.y1 - (np.arange(S.H)[:, None] + 0.5) / K - C[1]
    q = R * R - PX * PX - PY * PY; ins = (q > 0) & (PY > 0.03); z = np.sqrt(np.where(ins, q, 0)) * (-1 if back else 1)
    th = np.arcsin(np.clip(PY / R, 0, 1)) + np.zeros_like(PX); phi = np.arctan2(z, PX + np.zeros_like(PY)) % (2 * np.pi)
    u = (phi / (2 * np.pi) * n - d['ph']) % n; pi_ = np.floor(u).astype(int); u = u - pi_
    edges = np.radians([0] + list(d['hoops']) + [d['crown']]); pj = np.clip(np.digitize(th, edges) - 1, 0, len(edges) - 2); ins &= th < edges[-1]
    v = (th - edges[pj]) / (edges[pj + 1] - edges[pj]); thc = (edges[pj] + edges[pj + 1]) / 2; phc = 2 * np.pi * (pi_ + 0.5 + d['ph']) / n
    nrm = np.stack([np.cos(thc) * np.cos(phc), np.sin(thc), np.cos(thc) * np.sin(phc)], -1)
    wdt = 2 * np.pi * R * np.cos(th) / n; hgt = R * (edges[pj + 1] - edges[pj]); edge = np.minimum(np.minimum(u, 1 - u) * wdt, np.minimum(v, 1 - v) * hgt)
    hsh = np.random.default_rng(77 + int(abs(d['cx']) * 10) + (500 if back else 0)).random((n + 1, len(edges), 4))
    P3 = np.stack([PX + C[0] + 0 * PY, PY + C[1] + 0 * PX, z], -1)
    return ins, hsh[pi_, pj], u, v, nrm, edge, P3


def glass_front(S, d, rgba, noise):
    """the near glass over a dome: clear where it faces us, catching the surface's light where it turns up or away, a film left in the corners the scraper misses"""
    ins, h, u, v, nrm, edge, P3 = panes(S, d)
    if not ins.any(): return
    Ld = unit([0.25, 0.8, 0.55]); Hh = unit(Ld + [0, 0, 1.0]); nz, ny = np.clip(nrm[..., 2], 0, 1), nrm[..., 1]
    sm = (P3 - d['C']) / d['R']; spec = np.clip(sm @ Hh, 0, 1) ** 60 * 0.4 + np.clip(nrm @ Hh, 0, 1) ** 90 * (0.35 + 0.5 * h[..., 0])
    a = 0.07 + 0.30 * (1 - nz) ** 2.2 + 0.12 * np.clip(ny, 0, 1) ** 2 + 0.05 * (h[..., 1] - 0.5) + spec
    sky = np.clip(0.2 + 0.65 * ny + 0.3 * (h[..., 2] - 0.5), 0, 1)[..., None]
    col = np.array([0.09, 0.15, 0.20]) * (1 - sky) + np.array([0.50, 0.62, 0.68]) * sky + spec[..., None] * 0.5
    film = np.clip(1 - edge / (0.1 + 0.08 * h[..., 3]), 0, 1) ** 1.5 * np.clip(0.75 + 0.5 * noise, 0, 1) + np.clip(1 - v * 6, 0, 1) * 0.25      # what the scraper leaves: along the bars, most along each pane's foot
    a = a + film * 0.3; col = col * (1 - 0.6 * film[..., None]) + np.array([0.27, 0.31, 0.29]) * 0.6 * film[..., None]
    if d['kind'] == 'bunk' and not RUIN:                         # curtains drawn inside some panes: linen in folds
        cur = (h[..., 0] < 0.3) & (nrm[..., 1] < 0.6); fold = 0.5 + 0.5 * np.sin(u * 31 + 5 * h[..., 1] + 1.2 * np.sin(v * 3))
        cc = np.array([0.36, 0.37, 0.36]) * (0.8 + 0.2 * fold)[..., None] * (0.55 + 0.45 * nz)[..., None]; col = np.where(cur[..., None], cc, col); a = np.where(cur, 0.96, a)
    if RUIN:
        w, _ = hurt(d, P3.reshape(-1, 3)); w = w.reshape(ins.shape); st = h[..., 0]
        jag = 0.05 + 0.16 * np.abs(np.sin(u * 19 + h[..., 1] * 9) * np.sin(v * 13 + h[..., 2] * 7)) + 0.1 * np.clip(noise, 0, 2) * (h[..., 3] > 0.3)    # shards left standing in the bars
        shard = (st > 0.62) & (st < 0.9) & (edge < jag); whole = st >= 0.9
        ang = np.arctan2(v - 0.3 - 0.4 * h[..., 1], (u - 0.3 - 0.4 * h[..., 2]) * 1.0); rr = np.hypot(v - 0.3 - 0.4 * h[..., 1], u - 0.3 - 0.4 * h[..., 2])
        crack = (np.abs(((ang * 5 / (2 * np.pi) + h[..., 3] * 3 + 0.25 * np.sin(rr * 9 + h[..., 1] * 6)) % 1) - 0.5) < 0.005 / (rr + 0.1)) & whole & (rr < 0.3 + 0.35 * h[..., 0])
        a = np.where(whole, a + 0.1 + 0.3 * crack, np.minimum(a - film * 0.3, 0.3) + 0.06); col = np.where(crack[..., None], np.array([0.42, 0.50, 0.53]), np.where(whole[..., None], col * 0.8, np.array([0.10, 0.16, 0.20]) + 0.1 * sky))
        ins = ins & (shard | whole) & (w < 0.08)
    a = np.clip(a, 0.04, 0.97) * ins
    rgba[..., :3] = np.where(ins[..., None], col, rgba[..., :3]); rgba[..., 3] = np.maximum(rgba[..., 3], a)


def glass_back(S, d, rgba, rooms):
    """the far glass, and the lit air of the room in front of it"""
    ins, h, u, v, nrm, edge, P3 = panes(S, d, back=True)
    a = (0.2 + 0.08 * (h[..., 1] - 0.5) + np.clip(1 - edge / 0.1, 0, 1) * 0.12) * ins; col = np.array([0.07, 0.115, 0.15]) + 0.03 * h[..., 2:3]
    if RUIN: a = a * (h[..., 0] > 0.9) * 0.8
    else:
        lp = d['C'] + [d['lamp'][0], d['lamp'][1], 0]; r = np.hypot(P3[..., 0] - lp[0], P3[..., 1] - lp[1]); hz = np.clip(1 / (1 + (r / (d['R'] * 0.42)) ** 2), 0, 1) * ins
        col = col * (1 - hz[..., None] * 0.75) + np.array([0.60, 0.585, 0.49]) * hz[..., None] * 0.75; a = np.clip(a + hz * 0.34, 0, 0.9) * ins
    rgba[..., :3] = np.where(ins[..., None], col, rgba[..., :3]); rgba[..., 3] = np.maximum(rgba[..., 3], a)


# ============================================================ light and weather
def shade(S, lamps=()):
    H, W = S.H, S.W; hit = S.mat >= 0; mid = np.clip(S.mat, 0, None)
    tab = lambda key: np.array([BYID[i][key] for i in range(len(BYID))])
    alb = tab('alb')[mid] * (1 + 0.16 * S.var[..., None]); rusty = tab('rust')[mid] * hit; siltk = tab('silt')[mid]; spc = tab('spec')[mid]; emit = tab('emit')[mid]; bmp = tab('bump')[mid]
    nrm = S.nrm.astype(np.float64); depth = S.depth
    n_big, n_mid, n_fine, n_grit = S.noise(1.6), S.noise(0.45), S.noise(0.12), S.noise(0.03)
    PYm = S.y1 - (np.arange(H)[:, None] + 0.5) / K + np.zeros((1, W)); PXm = S.x0 + (np.arange(W)[None, :] + 0.5) / K + np.zeros((H, 1))
    hgt = n_fine * 0.0007 + n_grit * 0.00025; dent = np.zeros((H, W), np.float32)
    for _ in range(int((S.x1 - S.x0) * (S.y1 - S.y0) * (0.5 if RUIN else 0.12))):          # a kept place has few dents
        cx, cy, rr, dd = S.rng.uniform(S.x0, S.x1), S.rng.uniform(S.y0, S.y1), S.rng.uniform(0.12, 0.4), S.rng.uniform(0.006, 0.02)
        i0, i1, j0, j1 = max(0, int((cx - rr * 2.5 - S.x0) * K)), min(W, int((cx + rr * 2.5 - S.x0) * K)), max(0, int((S.y1 - cy - rr * 2.5) * K)), min(H, int((S.y1 - cy + rr * 2.5) * K))
        if i1 > i0 and j1 > j0: yy, xx = np.mgrid[j0:j1, i0:i1]; dent[j0:j1, i0:i1] -= dd * np.exp(-(((xx / K + S.x0 - cx) / rr) ** 2 + ((S.y1 - yy / K - cy) / (rr * S.rng.uniform(0.6, 1.4))) ** 2))
    hgt = hgt + dent * (bmp >= 0.4)
    gy, gx = np.gradient(hgt * K); nrm[..., 0] -= gx * bmp; nrm[..., 1] += gy * bmp
    grain = S.noise(0.02, aniso=14); vgr = S.noise(0.02, aniso=1 / 14); tim = np.isin(S.mat, [TIMBER, BOARD, PALEWD, FLOORM])
    grain = np.where(np.isin(S.mat, [PALEWD]), vgr, grain)
    alb = np.where(tim[..., None], alb * (1 + 0.12 * grain[..., None] + 0.05 * n_fine[..., None]), alb)
    fl = S.mat == FLOORM; alb = np.where(fl[..., None], alb * (1 - 0.3 * (np.abs((PXm * 5.5) % 1 - 0.5) < 0.03))[..., None], alb)
    eg = S.mat == ENDG; alb = np.where(eg[..., None], alb * (1 + 0.1 * np.sin(np.hypot(PXm % 0.24 - 0.12, PYm % 0.2 - 0.1) * 190 + n_fine * 2)[..., None]), alb)
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # charts: ink contours of a sea floor, a neat border; the globe: its lands in bone on slate seas
    ch = S.mat == CHART
    if ch.any():
        f = S.noise(0.35) * 1.3 + S.noise(0.12) * 0.25; ln = (np.abs((f * 3.2) % 1 - 0.5) < 0.06) | (np.abs(S.noise(0.5)) < 0.02)
        alb = np.where(ch[..., None], alb * (1 - 0.62 * ln[..., None]) * (1 + 0.05 * n_mid[..., None]), alb)
    gb = S.mat == GLOBE; land = np.clip((S.noise(0.22) + 0.4 * S.noise(0.07) - 0.25) * 6, 0, 1); alb = np.where(gb[..., None], alb * (1 - land[..., None]) + np.array([0.60, 0.57, 0.47]) * land[..., None], alb)
    cv = S.mat == CANVAS; alb = np.where(cv[..., None], alb * (1 + 0.04 * n_mid[..., None]), alb)
    ft = S.mat == FEATH; alb = np.where(ft[..., None], alb * (0.8 + 0.5 * (np.sin((PXm + PYm) * 160) > 0.2))[..., None], alb)
    fn = S.mat == FAN; alb = np.where(fn[..., None], alb * (1 + 0.3 * np.clip(n_grit, -1, 1.5))[..., None], alb)
    # rust: it runs from seams, bolts and beads and gathers low and under things; here held back, the place was kept
    dz = np.where(hit, depth, -50.0)
    stepe = np.clip((ndimage.maximum_filter(dz, size=max(3, int(0.03 * K))) - dz) / 0.05, 0, 1) * hit
    src = ((S.mat == BOLT) | (S.mat == WELD)).astype(np.float32) + stepe * 0.4
    weep = np.zeros((H, W), np.float32); acc = np.zeros(W, np.float32); dec = np.exp(-1 / ((0.3 if RUIN else 0.2) * K)); jit = 0.75 + 0.5 * S.rng.random(W).astype(np.float32); jit = ndimage.gaussian_filter1d(jit, 1.2)
    for j in range(H): acc = acc * dec * (0.985 + 0.015 * jit) + src[j] * jit; weep[j] = acc; acc = acc * hit[j]
    weep = np.clip(ndimage.gaussian_filter(weep, (K * 0.01, K * 0.006)) * 0.2 / (0.02 * K) * (0.8 + 0.2 * np.clip(S.noise(0.07, aniso=0.2), -1, 1)), 0, 1)
    under = np.clip(-nrm[..., 1], 0, 1); n_run = S.noise(0.5, aniso=0.4); n_run2 = S.noise(0.1, aniso=0.3)
    fl0 = n_big * 0.9 + n_run * 0.5 + under * 1.0 - (1.75 if RUIN else 2.05)
    flake = np.clip(fl0 * 2.6 + n_run2 * 0.4 + n_fine * 0.25, 0, 1) ** 0.8; core = np.clip(fl0 * 2.0 - 0.5 + n_fine * 0.3, 0, 1)
    speck = np.clip((n_grit * 0.6 + n_fine * 0.7 + n_mid * 0.5 - 2.0) * 2.0, 0, 1)
    rust = np.clip(flake * 0.95 + speck * 0.45 + np.clip(weep * 1.5 - 0.22, 0, 1) * 0.6, 0, 1) * rusty
    # the paint is worn through to the steel on what sticks out (edges, rivet heads), never in blots
    wear = np.clip((ndimage.gaussian_filter(nrm[..., 2], K * 0.01) - nrm[..., 2]) * -6 + n_fine * 0.25 - 0.55, 0, 1) * np.isin(S.mat, [SLATE, SLATE2, RIB])
    alb = alb * (1 - 0.5 * wear[..., None]) + np.array([0.40, 0.39, 0.37]) * 0.5 * wear[..., None]
    RC = np.array([0.31, 0.17, 0.10]); RD = np.array([0.15, 0.08, 0.055]); rcol = RC + (RD - RC) * np.clip(core * 0.9 + 0.25 * n_fine, 0, 1)[..., None]
    alb = alb * (1 - rust[..., None]) + rcol * rust[..., None]
    nrm[..., 0] -= np.gradient(rust * 0.006 * K, axis=1) * 0.7; nrm[..., 1] += np.gradient(rust * 0.006 * K, axis=0) * 0.7
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    sp = S.mat == SPONGE; alb = np.where(sp[..., None], alb * (1 - 0.18 * np.clip(n_grit, 0, 2)[..., None]), alb)
    # which pixels are inside a lit room (the far half of a dome, and whatever stands in it)
    room = np.zeros((H, W), bool); lamp_l = np.zeros((H, W, 3))
    P3 = np.stack([PXm, PYm, depth], -1)
    for d in DOMES:
        rel = P3 - d['C']; rr = np.linalg.norm(rel, axis=-1); inn = hit & (PYm > FLOOR * 0.5) & ((rr < d['R'] - 0.1) | ((rr < d['R'] + 0.15) & (depth < 0.02)))
        room |= inn
        if lamps:
            lp = d['C'] + [d['lamp'][0], d['lamp'][1], 0.0]; Lv = lp - P3; dist = np.linalg.norm(Lv, axis=-1) + 1e-6; Lv = Lv / dist[..., None]
            lit = (0.25 + 0.75 * np.clip((nrm * Lv).sum(-1), 0, 1)) / (1 + (dist / (d['R'] * 0.62)) ** 2) * 2.1
            lamp_l = np.where(inn[..., None], lit[..., None] * np.array([1.0, 0.955, 0.83]), lamp_l)
    # silt on whatever faces up outside (a fine pale dust; thick in the ruin), none in a kept room
    up = np.clip(nrm[..., 1], 0, 1)
    silt = np.clip((up - 0.45) * 2.0, 0, 1) * (0.55 + 0.45 * np.clip(n_fine + n_mid * 0.5, -1, 1)) * siltk * (0.62 if RUIN else 0.36) * (~room if not RUIN else 1)
    if RUIN: silt = np.clip(silt + np.clip((up - 0.3) * 1.2, 0, 1) * 0.35 * room, 0, 0.8)
    alb = alb * (1 - silt[..., None]) + np.array([0.40, 0.385, 0.34]) * silt[..., None]
    # contact shade from the depth, and cast shadow: the depth buffer marched toward the light
    occ = np.clip((ndimage.maximum_filter(dz, size=int(0.14 * K)) - dz) / 0.4, 0, 1); occ = ndimage.gaussian_filter(occ, K * 0.012) * 0.5
    occ2 = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean() if hit.any() else 0), K * 0.25) - dz) / 1.6, 0, 1) * 0.3 * hit
    Ld = unit([0.25, 0.8, 0.55])
    q = 2 if SS == 2 else 1; dzs = dz[::q, ::q]; Ks = K / q; sh = np.zeros(dzs.shape, np.float32); n_st = int(2.4 * Ks)
    for i in range(2, n_st, 1):
        t = i / Ks; ox, oy = int(round(Ld[0] * t * Ks)), int(round(-Ld[1] * t * Ks))
        if ox == 0 and oy == 0: continue
        shifted = np.full(dzs.shape, -50.0, np.float32)
        ys0, ys1 = max(0, -oy), min(dzs.shape[0], dzs.shape[0] - oy); xs0, xs1 = max(0, -ox), min(dzs.shape[1], dzs.shape[1] - ox)
        if ys1 <= ys0 or xs1 <= xs0: continue
        shifted[ys0:ys1, xs0:xs1] = dzs[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
        dd = shifted - (dzs + Ld[2] * t); sh = np.maximum(sh, ((dd > 0.03) & (dd < 1.9)) * np.float32(1 - 0.25 * t / 2.4))
    sh = ndimage.gaussian_filter(sh, 2.2); sh = np.repeat(np.repeat(sh, q, 0), q, 1)[:H, :W] if q > 1 else sh
    sh = np.where(room, sh * 0.35, sh)                                                            # glazing bars throw only thin shade into a room
    dif = np.clip(nrm @ Ld, 0, 1) * (1 - 0.6 * sh); Hh = unit(Ld + np.array([0, 0, 1.0])); spec = np.clip(nrm @ Hh, 0, 1) ** 26 * (1 - sh)
    AMB = np.array([0.24, 0.275, 0.305]); sky = np.clip(nrm[..., 1] * 0.5 + 0.5, 0, 1) * 0.16; fill = np.clip(nrm[..., 2], 0, 1) * 0.26; bounce = np.clip(-nrm[..., 1], 0, 1) * 0.09
    ext = AMB + 0.9 * dif[..., None] + sky[..., None] + fill[..., None] + bounce[..., None]
    if lamps: ext = np.where(room[..., None], ext * 0.5 + lamp_l, ext)
    else: ext = np.where(room[..., None], ext * 0.9, ext)
    col = alb * ext * (1 - occ[..., None]) * (1 - occ2[..., None]) + (spec * spc)[..., None]
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.1, 0, 1) * hit; col = col * (1 - 0.4 * edge[..., None])
    rim = np.clip(1 - nrm[..., 2], 0, 1) ** 3; col = col * (1 - 0.25 * rim[..., None])
    col = np.clip(col, 0, 1) ** 1.06 * 1.2
    em = emit > 0
    if em.any(): col = np.where(em[..., None], alb * emit[..., None] * np.clip(0.7 + 0.3 * nrm[..., 2:3] ** 2, 0, 1) + spec[..., None] * 0.2, col)
    return np.dstack([np.clip(col, 0, 1), hit.astype(float)]), PYm


def over(top, under):
    a = top[..., 3:4] + under[..., 3:4] * (1 - top[..., 3:4]); c = (top[..., :3] * top[..., 3:4] + under[..., :3] * under[..., 3:4] * (1 - top[..., 3:4])) / np.maximum(a, 1e-6)
    return np.dstack([c, a])


def down(img):
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA')
    return im.resize((img.shape[1] // SS, img.shape[0] // SS), Image.LANCZOS) if SS > 1 else im


def render_academy():
    S = Scene(*BOX, seed=41 if not RUIN else 43); info = build(S)
    img, PYm = shade(S, lamps=() if RUIN else info['rooms'])
    hit = img[..., 3] > 0; frontm = hit & (S.depth > 0.0) & (PYm > 0.0); backm = hit & ~frontm
    fs = img * frontm[..., None]; bs = img * backm[..., None]
    # behind every near bar the far picture is carried on a few pixels, so that no seam of water shows round a bar
    idx = ndimage.distance_transform_edt(~backm, return_distances=True, return_indices=True); dist, (iy, ix) = idx
    fillm = frontm & (dist <= 5 * SS); bs[fillm] = bs[iy[fillm], ix[fillm]]
    gf = np.zeros_like(img); gb = np.zeros_like(img); nz = S.noise(0.2)
    for d in DOMES: glass_front(S, d, gf, nz); glass_back(S, d, gb, info['rooms'])
    return down(over(bs, gb)), down(over(fs, gf)), info


def render_leg():
    """one leg, as long as any slope needs: two columns with flanged joints, braced between, open. It has no foot: the slope is steep, the legs are piles driven into it, and the game's own rock takes them in"""
    L = 20.0; S = Scene(-1.2, 1.2, -L, 0.2, seed=51); rg = S.rng
    for sx in (-0.62, 0.62):
        S.tube((sx, 0.2, 0), (sx, -L, 0), 0.15, TRUSS, var=0.1 * sx); y = -rg.uniform(1.2, 2.0)
        while y > -L: S.cyl((sx, y, 0), UP, 0.2, 0.045, STEEL, var=rg.uniform(-0.2, 0.2)); y -= rg.uniform(2.3, 3.4)
    y = -0.5; k = 0
    while y > -L + 0.5:
        hgt = rg.uniform(1.7, 2.3); sg = 1 if k % 2 else -1
        S.tube((-0.62 * sg, y, 0.05), (0.62 * sg, y - hgt, 0.05), 0.06, TRUSS, var=rg.uniform(-0.3, 0.3)); S.tube((-0.62, y - hgt, 0), (0.62, y - hgt, 0), 0.05, TRUSS, var=-0.2)
        for sx in (-0.62, 0.62): S.box((sx * 0.86, y - hgt + 0.02, 0.12), (0.13, 0.13, 0.014), TRUSS, bev=0.01, var=-0.3)
        y -= hgt; k += 1
    sea_fan(S, (0.66, -3.1, 0.14), 0.6, 21); colony(S, (-0.62, -7.6, 0.1), 0.3, 3, 22); feather_star(S, (0.3, -11.2, 0.1), 0.22, 23); colony(S, (0.5, -15.5, 0.1), 0.28, 2, 24)
    img, _ = shade(S); leg = down(img)
    return leg, L


if __name__ == '__main__':
    back, front, info = render_academy()
    out = {'ppm': PPM, 'box': BOX, 'floor': FLOOR, 'door': DOOR_X, 'domes': [[d['cx'], d['R'], d['pl']] for d in DOMES], **info}
    nm = 'ruin_' if RUIN else ''
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', back.size, (24, 46, 66, 255)); pv.alpha_composite(back); pv.alpha_composite(front); p = sys.argv[sys.argv.index('--preview') + 1]
        pv.convert('RGB').save(p); bk = Image.new('RGBA', back.size, (24, 46, 66, 255)); bk.alpha_composite(back); bk.convert('RGB').save(p.replace('.png', '_back.png'))
    else:
        os.makedirs('assets/academy', exist_ok=True)
        back.save(f'assets/academy/{nm}back.webp', quality=90, method=6); front.save(f'assets/academy/{nm}front.webp', quality=90, method=6)
        if not RUIN: leg, L = render_leg(); leg.save('assets/academy/leg.webp', quality=90, method=6); out['leg'] = [2.4, L + 0.2, 0.2]
    print(json.dumps(out))
