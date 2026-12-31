# (10.0.6, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs") Two of
# the story's things as modelled, lit, baked solids, made the way tools/bake_haul.py made the Haul (its ray-caster and
# its materials are imported from there). Both were flat paintings in code (js/origins_art.js bellArt, cageArt,
# floodArt). What each is, where it is, how big it is and every place the game uses on it are unchanged.
#
# 1. The Station's landing (assets/landing): the working bell of Station 7, where Finn welds on his umbilical. The
#    owner's photograph: a diving bell in its tube frame with the stage hung under it, a teal lamp low on one corner.
#    - bell.webp: a six-post tube frame (old bone paint, gone at every joint) with three rings and a lifting spider to
#      its shackle; inside it the bell, a cylinder with a domed head in flaked grey-green paint, a big 7 brushed on it
#      (the world's own painted signs), three bolted ports with a dim light inside, ring seams, a mating trunk under
#      it; a bank of gas bottles strapped upright on the frame's east face and another behind; the spare umbilical
#      coiled on two horns on the west post; a gas panel on the middle ring with its gauges, valves and pipes, and the
#      fitting Finn's hose is pinned to; repair sleeves welded on the east post where he works, his chipping hammer and
#      brush hung by them; the lamp on its bracket (muted teal glass). The stage hangs under it on four chains: a steel
#      tray of grating with a toe board along its back, a toolbox, a rod canister and a coil of lead on it, zinc blocks
#      on its edge, the clump weight slung beneath.
#    - left.png: what is left on the stage when Finn is gone: his stinger and its lead, and his gloves.
# 2. Kade's cage (assets/cage), hanging in open water at 666 m: a shark cage of welded tube and round bar.
#    - back.webp: the far face and the two ends, the roof with its two float cylinders strapped under it (slate paint),
#      a dead caged lamp, the chequer-plate floor, a ballast block and a tail of chain under it, the four-leg chain
#      bridle to its master ring; two bars of the far face bowed inward, a number plate brushed ST.7.
#    - front_open.webp, front_shut.webp: the near face, drawn by the game after whoever is inside: corner posts, rails,
#      bars (one a newer rod welded in), and the door: swung out toward the viewer on its three hinges, or shut, with
#      a chain round its stile and the jamb and a padlock on it.
#    - chain.png: a length of the chain it hangs on, which the game lays end to end up out of sight.
#    - flood.webp: the flood Kade's people hang over it on the same chain: a welded lighting truss on a two-leg sling,
#      four lamp heads on yokes turned down and inward, seen from a little under (it is over the viewer), the cable
#      looped along it and up the chain.
#
# References. Growth, from iNaturalist (looked at in a scratch folder, never downloaded into the game):
#  - Desmophyllum pertusum (Lophelia), the cold-water coral that grows on rigs' legs (observations 231833916,
#    106141470): off-white zig-zag branches, each ending in a flared cup. Here: small thickets on the bell's crown, the
#    spider and the frame's top ring, and two tufts on the cage's roof.
#  - Metridium senile, the plumose anemone (120116880): a smooth pale column and a full white feathery crown. Here: a
#    few on the bell's shoulder and hanging from the clump weight.
#  No seaweed and nothing green: the landing is at about 285 m, the cage at 666 m.
# The hardware: Wikimedia Commons answered HTTP 429 ("too many requests") to this machine on the day, as it has for the
# Haul, the hut and the yard, so the hardware is modelled from memory and is to be checked against pictures when
# Commons answers (Category:Diving bells, Category:Shark cages, Category:Saturation diving): a closed bell in its
# bumper frame with a clump weight and a diver's stage, bottles of emergency gas strapped round it, a shark cage of
# galvanised tube and bar with floats under its roof, a touring lighting truss.
#
# Both are seen a little from above (the flood a little from under), so a roof, a floor and a ring have a face and
# the far side of a frame stands clear of the near side; the cage is turned a hair about the vertical for the same
# reason. Light from above and in front; true colour: the game's depth veil and light map do the rest.
# Palette: slate, warm grey worn steel, bone, rust. No yellow, orange, amber or brass; the bell's lamp a muted teal.
# Usage: python3 tools/bake_bell_cage.py [--quick] [--preview out.png]    (prints the numbers js/landing.js BELL and
#        js/cage.js CAGE, FLOOD must match)
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
from bake_haul import mat, MATS, unit, rot, bezier, STEEL, PIPE, P_SLATE, P_OXIDE, P_NEW, WELD, BOLT, DARK, RUBBER, WIRE, TWINE, CHAIN, FLOAT_B, LAMP, BLACK, DEADGL

QUICK = '--quick' in sys.argv
PPM, SS = 96, (1 if QUICK else 2)
K = PPM * SS; BH.K = K                                  # the Haul's Scene reads its module's own scale

FRAMEW = mat('framew', (0.37, 0.365, 0.345), rust=1.0, spec=0.07, bump=0.2, silt=0.5)      # the bell's frame: tube, old bone paint
BELLG = mat('bellg', (0.40, 0.39, 0.37), rust=0.85, spec=0.06, bump=1.0, silt=0.6)          # the bell: steel, grey-green paint left on it
GALV = mat('galv', (0.315, 0.32, 0.32), rust=1.0, spec=0.10, bump=0.15, silt=0.4)           # the cage: galvanised tube gone dull
BAR = mat('bar', (0.32, 0.325, 0.32), rust=0.9, spec=0.10, silt=0.2)                        # its round bars
PLATE = mat('plate', (0.27, 0.28, 0.285), rust=0.9, spec=0.08, bump=0.5, silt=0.9)          # floor plate
GRATE = mat('grate', (0.31, 0.31, 0.30), rust=0.8, spec=0.06, silt=0.3)                     # the stage's grating
BOT_A = mat('bot_a', (0.52, 0.51, 0.46), rust=0.55, spec=0.10, bump=0.2, silt=0.3)          # gas bottles: bone
BOT_B = mat('bot_b', (0.19, 0.24, 0.285), rust=0.55, spec=0.10, bump=0.2, silt=0.3)         # and slate
HOSE = mat('hose', (0.075, 0.08, 0.085), spec=0.14, silt=0.3)
GAUGE = mat('gauge', (0.66, 0.65, 0.58), spec=0.25, silt=0.0)
PORTG = mat('portg', (0.50, 0.60, 0.53), spec=0.3, silt=0.0, emit=0.55)                    # the bell's ports: a dim light inside
TEAL = mat('teal', (0.50, 0.78, 0.68), spec=0.3, silt=0.0, emit=1.0)                       # the landing's lamp
FLENS = mat('flens', (0.90, 0.92, 0.90), spec=0.3, silt=0.0, emit=1.0)                     # the flood's glass
FLOATC = mat('floatc', (0.50, 0.495, 0.455), rust=0.6, spec=0.10, bump=1.0, silt=0.2)        # the cage's floats: old bone-grey paint, dented
ZINC = mat('zinc', (0.55, 0.56, 0.55), spec=0.04, silt=0.3)
IRON = mat('iron', (0.16, 0.155, 0.15), rust=0.9, spec=0.05, bump=1.0, silt=0.7)            # cast weights
CORAL = mat('coral', (0.72, 0.69, 0.62), spec=0.03, silt=0.0)
ANEMW = mat('anemw', (0.74, 0.73, 0.68), spec=0.04, silt=0.0)
ANEMC = mat('anemc', (0.60, 0.55, 0.49), spec=0.05, silt=0.0)
LEATHER = mat('leather', (0.56, 0.54, 0.48), spec=0.02, silt=0.2)
LOCK = mat('lock', (0.30, 0.30, 0.295), rust=0.5, spec=0.16, silt=0.0)
SIGNP = mat('signp', (0.15, 0.17, 0.19), rust=0.5, spec=0.05, silt=0.2)                    # the number plate, dark slate
BYID = {v['id']: v for v in MATS.values()}
PAINT = {FRAMEW: (0.63, 0.615, 0.55), BELLG: (0.46, 0.54, 0.505)}                         # what paint is left on what
AX, UP, FR = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])


class View(BH.Scene):
    """the Haul's scene looked at from a little above (or under) and turned a hair: every solid is given in the world"""
    def __init__(s, box, seed, pitch=0.0, yaw=0.0):
        super().__init__(*box, seed=seed); cp, sp, cy, sy = np.cos(pitch), np.sin(pitch), np.cos(yaw), np.sin(yaw)
        s.RV = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    def V(s, p): return s.RV @ np.asarray(p, float)
    def Wd(s, Pv): return Pv @ s.RV
    def scr(s, p): q = s.V(p); return [round(float(q[0]), 3), round(float(q[1]), 3)]
    def ellip(s, c, r, m, R=None, var=0.0, warp=1.0, cut=None):
        R = np.eye(3) if R is None else R
        super().ellip(s.V(c), r, m, s.RV @ R, var, warp, None if cut is None else (lambda Pv: cut(s.Wd(Pv))))
    def sphere(s, c, r, m, var=0.0, warp=1.0): super().sphere(s.V(c), r, m, var, warp)
    def cyl(s, c, a, r, L, m, caps=True, var=0.0, mask=None, warp=1.0, lift=0.0):
        mk = None if mask is None else (lambda sax, n, Pv: mask(sax, n @ s.RV, s.Wd(Pv)))
        super().cyl(s.V(c), s.RV @ unit(a), r, L, m, caps, var, mk, warp, lift)
    def box(s, c, h, m, R=None, bev=0.02, var=0.0, warp=1.0):
        R = np.eye(3) if R is None else R; super().box(s.V(c), h, m, s.RV @ R, bev, var, warp if warp != 1.0 else 0.3)
    def rod(s, p0, p1, r, m, var=0.0, warp=None):         # a tube between two points, its ends round; a thin one wanders less (a bar is not a noodle)
        s.tube(np.asarray(p0, float), np.asarray(p1, float), r, m, var, min(0.4, r / 0.12) if warp is None else warp)


def circ(c, axis, ref, R, a0, a1, n=24):
    """points on a circle about `axis`, angles from `ref`"""
    axis = unit(axis); p = unit(np.asarray(ref, float) - (np.asarray(ref, float) @ axis) * axis); q = np.cross(axis, p)
    f = np.linspace(a0, a1, n); return np.asarray(c, float) + R * (np.outer(np.cos(f), p) + np.outer(np.sin(f), q))


def bead(S, pts, r=0.014, seed=0):
    """a weld bead: lumpy, never one clean line; rust weeps from it"""
    rg = np.random.default_rng(900 + seed); pts = np.asarray(pts, float)
    S.sweep(pts, r * (0.8 + 0.6 * rg.random(len(pts))), WELD, var=rg.uniform(-0.3, 0.3), step=0.3)


def joint(S, p, r, seed=0):
    """where one tube is welded to another: a low lumpy collar of bead (many small lumps: a few big ones read as a bunch of grapes)"""
    rg = np.random.default_rng(700 + seed); p = np.asarray(p, float)
    for k in range(16): d = unit(rg.normal(0, 1, 3)); S.sphere(p + d * r * rg.uniform(0.55, 0.8), r * rg.uniform(0.26, 0.4), WELD, var=rg.uniform(-0.4, 0.4))


def tack(S, p, seed=0):
    """a tack of weld where a bar meets a rail: two or three small lumps"""
    rg = np.random.default_rng(800 + seed); p = np.asarray(p, float)
    for k in range(3): S.sphere(p + rg.normal(0, 1, 3) * 0.012, rg.uniform(0.012, 0.02), WELD, var=rg.uniform(-0.4, 0.4))


def coral(S, at, size, seed, d=UP):
    """a small thicket of Lophelia: zig-zag branches that fork, each ending in a flared cup with its dark mouth"""
    rg = np.random.default_rng(300 + seed); at = np.asarray(at, float); d = unit(d)
    def branch(p, dv, ln, r, lev):
        k = unit(np.cross(dv, rg.normal(0, 1, 3))); mid = p + dv * ln * 0.5 + k * ln * 0.16; end = p + dv * ln
        S.sweep([p, mid, end], [r, r * 0.9, r * 0.85], CORAL, var=rg.uniform(-0.5, 0.4), step=0.3)
        if lev == 0 or rg.random() < 0.2:
            S.sphere(end + dv * r * 0.5, r * 1.55, CORAL, var=rg.uniform(-0.2, 0.5)); S.sphere(end + dv * r * 1.3 + FR * r * 0.5, r * 0.9, DARK); return
        for sg in (-1, 1):
            k2 = unit(np.cross(dv, rg.normal(0, 1, 3))); branch(end, unit(dv + k2 * sg * rg.uniform(0.6, 1.0) + d * 0.25), ln * rg.uniform(0.62, 0.85), r * 0.9, lev - 1)
    for s in range(int(rg.integers(2, 4))):
        branch(at + rg.normal(0, 1, 3) * size * 0.08, unit(d + rg.normal(0, 1, 3) * 0.45), size * rg.uniform(0.3, 0.45), size * 0.05, int(rg.integers(2, 4)))


def plumose(S, at, h, seed, d=UP):
    """a plumose anemone: a smooth column, a little waisted, and a full frilled crown of many small lobes"""
    rg = np.random.default_rng(400 + seed); at = np.asarray(at, float); d = unit(d); side = unit(np.cross(d, FR) + 1e-6)
    v = np.linspace(0, 1, 10); bend = rg.uniform(-0.12, 0.12) * h
    col = [at + d * h * 0.72 * q + side * bend * q * q for q in v]; r = h * (0.2 - 0.05 * np.sin(v * np.pi) + 0.06 * v)
    S.sweep(col, r, ANEMC, var=rg.uniform(-0.3, 0.3), step=0.3); top = col[-1]; cr = h * 0.4
    for k in range(60):
        a, b = rg.uniform(0, 2 * np.pi), rg.uniform(-0.35, 1.0)
        o = (np.cos(a) * side + np.sin(a) * FR) * np.cos(b) * cr + d * (np.sin(b) * cr * 0.55 + cr * 0.15)
        S.sphere(top + o, cr * rg.uniform(0.1, 0.2), ANEMW, var=rg.uniform(-0.9, 0.5))


def links(S, pts, link=0.1, wire=0.015, m=CHAIN): S.chain(np.asarray(pts, float), m, link=link, wire=wire)


def shackle(S, p, size=0.07, m=LOCK):
    """a bow shackle hanging at p: the bow and its pin"""
    p = np.asarray(p, float); S.sweep(circ(p - UP * size * 0.2, FR, AX, size, -0.5, np.pi + 0.5, 14), size * 0.2, m); S.rod(p + [-size, size * 0.42, 0], p + [size, size * 0.42, 0], size * 0.17, m)


def bottle(S, foot, h, r, m, seed):
    """a gas bottle stood upright: body, shoulder, neck, valve under its guard"""
    rg = np.random.default_rng(600 + seed); foot = np.asarray(foot, float); v = rg.uniform(-0.3, 0.3)
    S.cyl(foot + UP * h * 0.5, UP, r, h * 0.5, m, var=v); S.ellip(foot + UP * h, (r, r * 0.7, r), m, var=v + 0.15, cut=lambda P: P[..., 1] > foot[1] + h - 0.005)
    S.cyl(foot + UP * (h + r * 0.75), UP, r * 0.3, r * 0.2, STEEL); S.box(foot + UP * (h + r * 1.1), (r * 0.42, r * 0.16, r * 0.2), BOLT, bev=0.006); S.sphere(foot + UP * (h + r * 1.1) + AX * r * 0.5, r * 0.2, BOLT)
    S.ring(foot + UP * (h + r * 0.95), UP, r * 0.62, r * 0.09, STEEL, warp=0.3)
    return foot + UP * (h + r * 1.1)


def lamp(S, p, look, r, lens_mat, cage=True):
    """a work lamp: its housing at p, its glass looking along `look`; gives the glass's place in the picture"""
    p = np.asarray(p, float); look = unit(look)
    S.cyl(p, look, r, r * 0.8, LAMP); S.ring(p - look * r * 0.45, look, r * 1.04, r * 0.12, LAMP); lens = p + look * r * 0.86
    S.cyl(lens, look, r * 0.8, 0.012, lens_mat); a = unit(np.cross(look, FR) + 1e-6); b = np.cross(look, a)
    if cage:
        for f in (0.15, 0.82, 1.48):
            o = np.cos(np.pi * f) * a + np.sin(np.pi * f) * b; S.sweep([lens + o * r * 0.9, lens + o * r * 0.86 + look * r * 0.8, lens + o * r * 0.42 + look * r * 1.3], 0.008, WIRE, warp=0.2)
        S.ring(lens + look * r * 1.3, look, r * 0.42, 0.008, WIRE, warp=0.2)
    return S.scr(lens + look * 0.02)


# ============================================================ the landing
RF, A0 = 1.3, 12.0                                      # the frame: six posts on a circle, turned so no two stand in line
Y_BOT, Y_MID, Y_TOP, Y_POST = 1.7, 3.15, 4.7, 4.95       # its three rings and the posts' tops, over the stage's deck
BR, BY0, BY1 = 0.86, 2.0, 4.0                            # the bell: radius, the foot and the head of its cylinder


def post(i, y=0.0, r=RF): a = np.radians(A0 + 60 * i); return np.array([r * np.cos(a), y, r * np.sin(a)])
def on_bell(lon, y, off=0.0): lo = np.radians(lon); return np.array([(BR + off) * np.sin(lo), y, (BR + off) * np.cos(lo)])
def edge(i, j, t, y, inset=0.0):
    p = post(i, y) + (post(j, y) - post(i, y)) * t; n = unit([p[0], 0, p[2]]); return p - n * inset


def build_bell(S):
    rg = S.rng; info = {}
    # ---- the far half of the frame first: its posts and ring sides stand behind the bell
    for i in range(6):
        S.rod(post(i, Y_BOT - 0.12), post(i, Y_POST), 0.047, FRAMEW, var=rg.uniform(-0.2, 0.2)); S.sphere(post(i, Y_POST), 0.055, FRAMEW)
        for k, y in enumerate((Y_BOT, Y_MID, Y_TOP)):
            S.rod(post(i, y), post((i + 1) % 6, y), 0.04 if k != 1 else 0.034, FRAMEW, var=rg.uniform(-0.2, 0.2)); joint(S, post(i, y), 0.06, seed=i * 3 + k)
        S.rod(post(i, Y_POST - 0.03), [0.13 * np.cos(np.radians(A0 + 60 * i)), 5.3, 0.13 * np.sin(np.radians(A0 + 60 * i))], 0.03, FRAMEW, var=rg.uniform(-0.2, 0.2))     # the lifting spider
    for (i, j) in ((3, 4), (4, 5)):                       # a brace across two far bays
        S.rod(post(i, Y_BOT), post(j, Y_MID), 0.026, FRAMEW); S.rod(post(i, Y_MID), post(j, Y_TOP), 0.026, FRAMEW)
    # the spider's hub, its eye and shackle, the lifting wire and the main umbilical lashed to it
    S.cyl((0, 5.31, 0), UP, 0.15, 0.06, STEEL); S.cyl((0, 5.39, 0), UP, 0.09, 0.03, STEEL); S.box((0, 5.5, 0), (0.07, 0.1, 0.018), STEEL, bev=0.01); shackle(S, (0, 5.66, 0), 0.075)
    top = 6.4; S.rod((0, 5.7, 0), (0, top, 0), 0.02, WIRE, warp=0.3)
    um = bezier([(0.28, 4.42, 0.25), (0.5, 4.95, 0.35), (0.34, 5.35, 0.2), (0.075, 5.7, 0.04)], 30); S.sweep(um, 0.036, HOSE, step=0.25); S.rod((0.075, 5.7, 0.04), (0.075, top, 0.04), 0.036, HOSE, warp=0.3)
    for y in (5.86, 6.2): S.cyl((0.04, y, 0.02), UP, 0.062, 0.022, TWINE)                                   # lashings
    info['wire'] = S.scr((0, 5.9, 0))
    # ---- the bank of bottles behind, on the far west face
    for k, t in enumerate((0.25, 0.5, 0.75)):
        f = edge(3, 4, t, Y_BOT + 0.06, 0.16); bottle(S, f, 1.42, 0.105, BOT_B if k == 1 else BOT_A, seed=k)
    for y in (2.3, 2.95): S.rod(edge(3, 4, 0.1, y, 0.02), edge(3, 4, 0.9, y, 0.02), 0.022, STEEL)
    # ---- the bell: a cylinder with a domed head, its seams, the trunk under it
    S.cyl((0, (BY0 + BY1) / 2, 0), UP, BR, (BY1 - BY0) / 2, BELLG, caps=True)
    S.ellip((0, BY1, 0), (BR, 0.5, BR), BELLG, cut=lambda P: P[..., 1] > BY1 - 0.01)
    for y, rr in ((BY1 + 0.004, 0.02), (3.02, 0.014), (BY0 + 0.1, 0.016)):
        f = np.radians(np.arange(-105, 106, 1.2)); S.sweep(np.stack([(BR + 0.004) * np.sin(f), y + rg.uniform(-0.005, 0.005, len(f)), (BR + 0.004) * np.cos(f)], -1), rr + rg.uniform(0, 0.008, len(f)), WELD)
    S.cyl((0, BY0 - 0.02, 0), UP, BR + 0.05, 0.05, STEEL)                                                  # the skirt's flange, its bolts
    for f in np.arange(-84, 90, 9.0): S.sphere(on_bell(f + rg.uniform(-0.8, 0.8), BY0 - 0.02, 0.07), 0.022, BOLT)
    S.cyl((0, BY0 - 0.2, 0), UP, 0.52, 0.16, DARK); S.cyl((0, BY0 - 0.37, 0), UP, 0.58, 0.035, STEEL)        # the mating trunk and its lower flange
    for f in np.arange(-80, 90, 14.0): S.sphere((0.6 * np.sin(np.radians(f)), BY0 - 0.37, 0.6 * np.cos(np.radians(f))), 0.02, BOLT)
    for lon in (-52, 30):                                                                                  # two saddles hold it in the frame
        S.rod(on_bell(lon, 2.5, 0.0), post(2 if lon < 0 else 1, Y_MID - 0.3) * 0.97, 0.03, FRAMEW); S.rod(on_bell(lon, 3.8, 0.0), post(2 if lon < 0 else 1, Y_TOP - 0.3) * 0.97, 0.03, FRAMEW)
    S.cyl((0, BY1 + 0.5, 0), UP, 0.2, 0.05, STEEL); S.cyl((0.28, 4.4, 0.25), unit([0.4, 1, 0.3]), 0.075, 0.07, STEEL)   # the crown plate; the penetrator the umbilical leaves by
    # a plate patched on low on the east side, its bead all round
    def pmask(sax, n, P):
        an = np.degrees(np.arctan2(n[..., 0], n[..., 2])); y = P[..., 1]
        return (an > 44 + 3 * np.sin(y * 9)) & (an < 78 + 2 * np.sin(y * 13 + 1)) & (y > 2.22 + 0.02 * np.sin(an * 0.3)) & (y < 2.86 + 0.025 * np.sin(an * 0.2 + 2))
    S.cyl((0, 2.55, 0), UP, BR, 0.5, P_SLATE, caps=False, mask=pmask, lift=0.02)
    bead(S, [on_bell(a, 2.86, 0.02) for a in np.arange(44, 79, 1.5)], 0.013, 1); bead(S, [on_bell(a, 2.22, 0.02) for a in np.arange(44, 79, 1.5)], 0.013, 2); bead(S, [on_bell(44, y, 0.02) for y in np.arange(2.22, 2.87, 0.02)], 0.013, 3)
    # three ports: a thick bolted flange, the glass, a dim light inside
    info['ports'] = []
    for lon, y, r in ((-30, 3.5, 0.15), (17, 3.42, 0.125), (-22, 2.5, 0.135)):
        n = on_bell(lon, 0, 0) / BR; c = on_bell(lon, y, 0.0)
        S.cyl(c + n * 0.02, n, r * 1.62, 0.05, STEEL, var=0.15); S.cyl(c + n * 0.06, n, r * 1.08, 0.03, DARK); S.cyl(c + n * 0.075, n, r, 0.02, PORTG)
        a = unit(np.cross(n, UP)); b = np.cross(n, a)
        for q in range(10): f = q / 10 * 2 * np.pi + 0.2; S.sphere(c + n * 0.075 + (np.cos(f) * a + np.sin(f) * b) * r * 1.36, 0.02, BOLT)
        info['ports'].append(S.scr(c + n * 0.1) + [round(r * 0.96, 3)])
    # ---- growth on the crown and shoulder (in colonies, on what they grow on)
    coral(S, (-0.2, BY1 + 0.5, 0.1), 0.5, 1); coral(S, (0.02, 5.36, 0.1), 0.34, 2); coral(S, post(2, Y_TOP + 0.03) + [0.25, 0, -0.05], 0.36, 3); coral(S, post(0, Y_TOP + 0.03) + [-0.3, 0, 0.12], 0.26, 4)
    for k, (lon, y, h) in enumerate(((-58, 4.25, 0.24), (-44, 4.36, 0.17), (-66, 4.12, 0.14), (52, 4.3, 0.16))):
        p = np.array([0.62 * BR * np.sin(np.radians(lon)), y, 0.62 * BR * np.cos(np.radians(lon))]); plumose(S, p, h, k, d=unit([p[0] * 0.6, 1, p[2] * 0.6]))
    # ---- the near bank of bottles, on the east front face, in two steel bands
    info['bottles'] = []
    for k, t in enumerate((0.3, 0.62)):
        f = edge(0, 1, t, Y_BOT + 0.06, 0.14); v = bottle(S, f, 1.5, 0.108, BOT_B if k == 0 else BOT_A, seed=10 + k)
        S.sweep([v + [0, 0.02, 0], v + [-0.1, 0.2, 0.02], v + [-0.3, 0.32, 0.05], edge(1, 2, 0.12, 3.02, 0.0)], 0.014, STEEL)   # its pipe to the panel
    for y in (2.25, 2.95):
        S.rod(edge(0, 1, 0.08, y, 0.0), edge(0, 1, 0.92, y, 0.0), 0.022, STEEL)
        for t in (0.3, 0.62): c = edge(0, 1, t, y, 0.14); S.cyl(c, UP, 0.118, 0.03, STEEL, caps=False, var=0.2); S.sphere(c + FR * 0.118 + AX * 0.03, 0.018, BOLT)
    # ---- the near frame: three posts and the ring sides between them (drawn over the bell)
    for i in (0, 1, 2):
        S.rod(post(i, Y_BOT - 0.12), post(i, Y_POST), 0.047, FRAMEW, var=rg.uniform(-0.2, 0.2))
    # the gas panel on the middle ring: a steel box, two gauges, three valves, and the fitting his hose is pinned to
    pc = edge(1, 2, 0.26, Y_MID + 0.17, -0.07); ex = unit(post(1) - post(2)); nz = unit(np.cross(ex, UP)); Rb = np.stack([ex, UP, nz], -1)
    S.box(pc, (0.25, 0.19, 0.05), DARK, Rb, bev=0.012)
    for k, dx in enumerate((-0.12, 0.08)):
        g = pc + ex * dx + UP * 0.07 + nz * 0.055; S.cyl(g, nz, 0.066, 0.02, STEEL); S.cyl(g + nz * 0.012, nz, 0.054, 0.012, GAUGE); S.rod(g + nz * 0.026, g + nz * 0.026 + (ex * (0.03 - 0.05 * k) + UP * 0.03), 0.005, BLACK, warp=0)
    for dx in (-0.16, -0.03, 0.12):
        g = pc + ex * dx - UP * 0.09 + nz * 0.06; S.rod(g - nz * 0.02, g + nz * 0.03, 0.012, BOLT); S.ring(g + nz * 0.035, nz, 0.034, 0.008, BOLT, warp=0.2); S.sphere(g + nz * 0.04, 0.012, BOLT)
    S.sweep([pc - ex * 0.2 + UP * 0.19, pc - ex * 0.26 + UP * 0.6, on_bell(-20, 4.08, 0.03)], 0.014, STEEL); S.sweep([pc + ex * 0.02 + UP * 0.19, pc + ex * 0.02 + UP * 0.55, on_bell(4, 4.06, 0.03)], 0.014, STEEL)
    hp = pc + ex * 0.2 - UP * 0.2 + nz * 0.04; S.rod(pc + ex * 0.2 - UP * 0.13 + nz * 0.04, hp, 0.024, BOLT); S.cyl(hp - UP * 0.02, UP, 0.034, 0.025, STEEL); info['hose'] = S.scr(hp - UP * 0.05)
    # the spare umbilical coiled on two horns on the west post
    cp = post(2, 3.72); out = unit([cp[0], 0, cp[2]]); sd = unit(np.cross(UP, out))
    for dy in (0.0, -0.5): S.rod(cp + UP * dy, cp + UP * dy + out * 0.26 + UP * 0.05, 0.022, STEEL); S.sphere(cp + UP * dy + out * 0.26 + UP * 0.05, 0.032, STEEL)
    for k in range(6):
        f = np.linspace(0, 2 * np.pi, 40); o = out * (0.06 + 0.032 * k); w = 0.2 + 0.012 * ((k * 7) % 5); hgt = 0.62 + 0.03 * ((k * 3) % 4)
        loop = cp + o + UP * (0.03 - hgt * 0.5 * (1 - np.cos(f))[:, None] * 1.0) + np.outer(np.sin(f) * w, sd)
        S.sweep(loop, 0.034, HOSE, var=-0.2 + 0.1 * k, step=0.3)
    S.sweep([cp + out * 0.16 + UP * 0.02, cp + out * 0.2 - UP * 0.3 + sd * 0.02, cp + out * 0.18 - UP * 0.6], 0.012, TWINE)     # a turn of line holds it
    # repair sleeves welded on the east post where he works, and what hangs by them
    for k, y in enumerate((3.75, 2.24)):
        c = post(0, y); S.cyl(c, UP, 0.064, 0.13, P_NEW if k == 0 else P_OXIDE, var=0.1)
        for sg in (-1, 1): bead(S, circ(c + UP * sg * 0.13, UP, FR, 0.058, -1.9, 1.9, 16), 0.014, 20 + k * 2 + (sg > 0))
    hk = post(0, 3.2) + [-0.06, 0, 0.06]
    S.sweep([hk, hk + [0.0, -0.2, 0.03]], 0.006, TWINE); S.rod(hk + [0.0, -0.2, 0.03], hk + [0.02, -0.52, 0.03], 0.014, DARK); S.box(hk + [0.02, -0.55, 0.03], (0.09, 0.022, 0.018), STEEL, rot(roll=0.1), bev=0.006)   # his chipping hammer
    S.sweep([hk + [-0.14, 0.0, 0.0], hk + [-0.16, -0.16, 0.03]], 0.006, TWINE); S.box(hk + [-0.16, -0.3, 0.03], (0.028, 0.14, 0.014), DARK, bev=0.006); S.box(hk + [-0.16, -0.39, 0.045], (0.034, 0.05, 0.012), WIRE, bev=0.003)   # and wire brush
    # the lamp on its bracket, low on the west corner (muted teal glass)
    lp = post(2, Y_BOT + 0.14) + [0.16, 0.05, 0.16]; S.rod(post(2, Y_BOT + 0.3), lp, 0.02, STEEL); info['lamp'] = lamp(S, lp, unit([-0.25, -0.45, 0.86]), 0.085, TEAL)
    # near ring sides last, so they cross in front of everything inside
    for (i, j) in ((0, 1), (1, 2)):
        for k, y in enumerate((Y_BOT, Y_MID, Y_TOP)): S.rod(post(i, y), post(j, y), 0.04 if k != 1 else 0.034, FRAMEW, var=rg.uniform(-0.2, 0.2))
    for i in (0, 1, 2):
        for k, y in enumerate((Y_BOT, Y_MID, Y_TOP)): joint(S, post(i, y) + unit([post(i)[0], 0, post(i)[2]]) * 0.02, 0.055, seed=50 + i * 3 + k)
        S.sphere(post(i, Y_POST), 0.055, FRAMEW)
    # ---- the stage, hung on four chains: a tray of grating, a toe board along its back, what is kept on it
    SX, SZ = 1.5, 0.6
    S.box((0, -0.05, 0), (SX - 0.04, 0.035, SZ - 0.04), GRATE, bev=0.004)
    for sg in (-1, 1): S.box((0, -0.06, sg * SZ), (SX, 0.06, 0.025), STEEL, bev=0.012); S.box((sg * SX, -0.06, 0), (0.025, 0.06, SZ), STEEL, bev=0.012)
    for x in np.arange(-1.2, 1.21, 0.6): S.box((x, -0.14, 0), (0.03, 0.04, SZ - 0.03), STEEL, bev=0.01)    # bearers under it
    S.box((0, 0.1, -SZ + 0.02), (SX - 0.02, 0.1, 0.012), FRAMEW, bev=0.006)                                  # the toe board along the back
    for x in np.arange(-1.3, 1.31, 0.52): S.sphere((x + rg.uniform(-0.03, 0.03), 0.04, -SZ + 0.04), 0.016, BOLT)
    for x in (-0.95, 0.4): S.box((x, -0.07, SZ + 0.04), (0.11, 0.035, 0.022), ZINC, bev=0.012); S.sphere((x - 0.06, -0.07, SZ + 0.065), 0.012, BOLT); S.sphere((x + 0.06, -0.07, SZ + 0.065), 0.012, BOLT)
    for sx in (-1, 1):
        for sz in (-1, 1):
            foot = np.array([sx * (SX - 0.03), 0.0, sz * (SZ - 0.03)]); S.box(foot + UP * 0.07, (0.02, 0.09, 0.05), STEEL, bev=0.01)
            i = {(1, 1): 0, (-1, 1): 2, (-1, -1): 3, (1, -1): 5}[(sx, sz)]; links(S, [foot + UP * 0.14, post(i, Y_BOT - 0.12)], link=0.1, wire=0.015)
    S.box((-1.12, 0.12, -0.2), (0.25, 0.12, 0.14), P_SLATE, bev=0.012); S.box((-1.12, 0.245, -0.2), (0.26, 0.014, 0.15), DARK, bev=0.006); S.sweep(circ((-1.12, 0.27, -0.2), FR, AX, 0.07, 0.2, np.pi - 0.2, 10), 0.01, STEEL); S.box((-1.12, 0.16, -0.055), (0.03, 0.03, 0.008), BOLT, bev=0.004)   # the toolbox
    S.cyl((-0.72, 0.18, -0.32), UP, 0.065, 0.18, PIPE)                                                      # a rod canister, rods standing in it
    for k in range(7): S.rod((-0.72 + rg.uniform(-0.04, 0.04), 0.3, -0.32 + rg.uniform(-0.04, 0.04)), (-0.72 + rg.uniform(-0.07, 0.07), 0.5 + rg.uniform(0, 0.06), -0.32 + rg.uniform(-0.05, 0.05)), 0.006, WIRE, warp=0.2)
    for k in range(4): S.ring((1.14, 0.03 + 0.045 * k, -0.2), unit([0.05 * (k % 2), 1, 0.04]), 0.2 - 0.008 * k, 0.024, HOSE, var=-0.2 + 0.12 * k, warp=0.4)   # a coil of lead
    # the clump weight slung under it on two chains
    S.cyl((0.1, -0.84, 0), UP, 0.3, 0.17, IRON); S.ellip((0.1, -1.0, 0), (0.3, 0.12, 0.3), IRON, cut=lambda P: P[..., 1] < -1.0); S.cyl((0.1, -0.68, 0), UP, 0.2, 0.03, IRON, var=0.3); S.cyl((0.1, -0.63, 0), UP, 0.03, 0.04, STEEL); S.ring((0.1, -0.56, 0), FR, 0.055, 0.016, STEEL)
    for sx in (-1, 1): links(S, [(0.1 + sx * 0.6, -0.16, 0.0), (0.1 + sx * 0.04, -0.55, 0.0)], link=0.09, wire=0.014)
    plumose(S, (-0.12, -0.66, 0.12), 0.17, 9, d=unit([-0.3, 1, 0.2])); coral(S, (0.36, -0.66, 0.1), 0.2, 6)
    info['deck'] = S.scr((0, 0, 0))[1]; info['seven'] = S.scr(on_bell(-3, 2.36, 0.0))
    return info


def build_left(S):
    """what is left on the stage: his stinger with a rod still in it, its lead looped beside it, his gloves"""
    S.rod((-0.2, 0.035, 0), (0.04, 0.035, 0), 0.03, BLACK); S.cyl((0.06, 0.035, 0), AX, 0.036, 0.03, HOSE); S.box((0.12, 0.04, 0), (0.04, 0.018, 0.016), BOLT, rot(roll=0.2), bev=0.004)
    S.rod((0.14, 0.045, 0), (0.37, 0.02, 0.02), 0.006, WIRE, warp=0)
    S.sweep(bezier([(-0.2, 0.035, 0), (-0.34, 0.03, 0.05), (-0.3, 0.025, -0.1), (-0.12, 0.022, -0.14), (0.0, 0.022, -0.1), (-0.1, 0.022, -0.02), (-0.36, 0.022, -0.04)], 40), 0.02, HOSE, step=0.3)
    for k, (x, r) in enumerate(((0.22, 0.25), (0.3, -0.2))):
        R = rot(yaw=r); S.ellip((x, 0.03 + 0.022 * k, -0.12 + 0.03 * k), (0.085, 0.028, 0.05), LEATHER, R, var=0.2 * k)
        for q in range(4): S.ellip(np.array([x, 0.03 + 0.022 * k, -0.12 + 0.03 * k]) + R @ np.array([0.1, 0, -0.036 + 0.024 * q]), (0.04, 0.016, 0.012), LEATHER, R, var=0.2 * k - 0.1)


# ============================================================ the cage
CP_, CYAW = np.radians(7.0), np.radians(11.0)
HX, HZ, YT, YB = 1.45, 0.85, 1.72, -1.78                 # the cage's half width and depth, its top and bottom rails
FLOOR = -1.69 / np.cos(CP_)                               # the floor plate's top: 1.69 m under the middle in the picture
RING_Y = 3.6 / np.cos(CP_)                                # the bridle's master ring
DX0, DX1, DTOP = -0.483, 0.483, 0.92                      # the door's opening, its head


def cage_back(S):
    rg = S.rng; info = {}
    # the bridle: four chain legs from the roof's corners to the master ring, each on its shackle
    ring = np.array([0, RING_Y, 0]); S.ring(ring, FR, 0.13, 0.03, LOCK, warp=0.3)
    for sx in (-1, 1):
        for sz in (-1, 1):
            c = np.array([sx * HX, YT, sz * HZ]); S.box(c + UP * 0.1 - AX * sx * 0.06, (0.05, 0.08, 0.014), GALV, bev=0.01); shackle(S, c + UP * 0.2 - AX * sx * 0.06, 0.05)
            links(S, [c + UP * 0.24 - AX * sx * 0.06, ring - UP * 0.15 + [sx * 0.03, 0, sz * 0.02]], link=0.11, wire=0.017)
    info['ring'] = S.scr(ring); info['chain'] = S.scr(ring + UP * 0.12)
    # the far face: posts, rails, bars (two bowed inward by something), the number plate
    for sx in (-1, 1): S.rod((sx * HX, YB, -HZ), (sx * HX, YT, -HZ), 0.05, GALV, var=rg.uniform(-0.2, 0.2))
    for y, r in ((YT, 0.05), (YB, 0.05), (0.46, 0.03), (-0.73, 0.03)): S.rod((-HX, y, -HZ), (HX, y, -HZ), r, GALV, var=rg.uniform(-0.2, 0.2))
    for i in range(1, 8):
        x = -HX + i * 2 * HX / 8; bow = {4: -1, 5: 1}.get(i, 0)                                   # two bars forced apart and inward, between the rails
        if bow: S.sweep(bezier([(x, -0.73, -HZ), (x, -0.55, -HZ), (x + bow * 0.17, -0.3, -HZ + 0.22), (x + bow * 0.19, 0.05, -HZ + 0.2), (x, 0.3, -HZ), (x, 0.46, -HZ)], 30), 0.02, BAR, step=0.3); S.rod((x, 0.46, -HZ), (x, YT, -HZ), 0.02, BAR); S.rod((x, YB, -HZ), (x, -0.73, -HZ), 0.02, BAR)
        else: S.rod((x + rg.uniform(-0.01, 0.01), YB, -HZ), (x + rg.uniform(-0.01, 0.01), YT, -HZ), 0.02, BAR, var=rg.uniform(-0.3, 0.3))
        tack(S, (x, YT - 0.05, -HZ + 0.02), i); tack(S, (x, 0.46, -HZ + 0.03), i + 20)
    S.box((-0.85, 0.46, -HZ + 0.04), (0.3, 0.11, 0.008), SIGNP, bev=0.004); info['sign'] = S.scr((-0.85, 0.46, -HZ + 0.05))
    for sx in (-1, 1): S.sphere((-0.85 + sx * 0.26, 0.46, -HZ + 0.05), 0.014, BOLT)
    # the two ends: rails and bars
    for sx in (-1, 1):
        for y, r in ((YT, 0.05), (YB, 0.05), (0.46, 0.03), (-0.73, 0.03)): S.rod((sx * HX, y, -HZ), (sx * HX, y, HZ), r, GALV, var=rg.uniform(-0.2, 0.2))
        for k in range(1, 4): z = -HZ + k * 2 * HZ / 4; S.rod((sx * HX, YB, z), (sx * HX, YT, z), 0.02, BAR, var=rg.uniform(-0.3, 0.3))
    # the roof: cross members, a sheet of plate over its middle, the two floats strapped under it, the dead lamp
    for x in (-0.95, -0.2, 0.2, 0.95): S.rod((x, YT, -HZ), (x, YT, HZ), 0.03, GALV, var=rg.uniform(-0.2, 0.2))
    S.box((0, YT + 0.035, 0), (0.9, 0.008, HZ - 0.08), PLATE, bev=0.004)
    for sx in (-1, 1):
        c = np.array([sx * 0.76, YT - 0.25, -0.1]); S.cyl(c, AX, 0.185, 0.46, FLOATC, caps=False, var=0.1 * sx)
        for e in (-1, 1): S.ellip(c + AX * e * 0.46, (0.11, 0.185, 0.185), FLOATC, var=0.1 * sx + 0.1)
        for e in (-0.27, 0.27):
            S.cyl(c + AX * e, AX, 0.195, 0.022, STEEL, caps=False, var=0.2); S.sphere(c + AX * e + FR * 0.195 - UP * 0.03, 0.016, BOLT)
            for sz in (-1, 1): S.rod(c + AX * e + FR * sz * 0.19, (c[0] + e, YT, c[2] + sz * 0.19), 0.012, STEEL)
    lp = np.array([-0.87, YT + 0.13, 0.3]); S.cyl(lp - UP * 0.07, UP, 0.07, 0.03, LAMP); lamp(S, lp, UP, 0.07, DEADGL)
    # the floor: chequer plate inside the rails, a ballast block bolted under it, a tail of chain
    S.box((0, FLOOR - 0.02, 0), (HX - 0.04, 0.02, HZ - 0.04), PLATE, bev=0.006)
    for x in (-0.9, 0.0, 0.9): S.box((x, FLOOR - 0.07, 0), (0.03, 0.035, HZ - 0.03), STEEL, bev=0.008)
    S.box((0.35, YB - 0.2, 0.1), (0.4, 0.11, 0.3), IRON, bev=0.04)
    for sx in (-1, 1): S.rod((0.35 + sx * 0.3, YB - 0.05, 0.3), (0.35 + sx * 0.3, YB - 0.32, 0.3), 0.016, BOLT)
    S.ring((-0.6, YB - 0.1, 0.2), AX, 0.05, 0.014, LOCK); links(S, [(-0.6, YB - 0.14, 0.2), (-0.62, YB - 0.33, 0.2), (-0.56, YB - 0.5, 0.2)], link=0.09, wire=0.013)
    info['floor'] = round(-S.scr((0, FLOOR, 0))[1], 3)
    # a little growth on the roof, and weld at every joint
    coral(S, (1.05, YT + 0.05, -0.5), 0.3, 11); coral(S, (-0.3, YT + 0.05, -0.6), 0.2, 12); plumose(S, (0.6, YB - 0.31, 0.2), 0.12, 13, d=unit([0.2, -1, 0.3]))
    for sx in (-1, 1):
        for y in (YT, YB, 0.46, -0.73): joint(S, (sx * HX, y, -HZ), 0.06 if abs(y) > 1 else 0.04, seed=int(sx * 7 + y * 10))
    return info


def cage_front(S, shut):
    rg = S.rng; info = {}
    for sx in (-1, 1): S.rod((sx * HX, YB, HZ), (sx * HX, YT, HZ), 0.056, GALV, var=rg.uniform(-0.2, 0.2))
    for y in (YT, YB): S.rod((-HX, y, HZ), (HX, y, HZ), 0.056, GALV, var=rg.uniform(-0.2, 0.2))
    for y in (0.46, -0.73):
        S.rod((-HX, y, HZ), (DX0, y, HZ), 0.03, GALV); S.rod((DX1, y, HZ), (HX, y, HZ), 0.03, GALV)
    S.rod((DX0, DTOP, HZ), (DX1, DTOP, HZ), 0.032, GALV)                                              # the door's head
    for x in (DX0, DX1): S.rod((x, YB, HZ), (x, YT, HZ), 0.028, GALV, var=0.1)                          # its jambs
    for i in range(1, 9):
        x = -HX + i * 2 * HX / 9
        if DX0 - 0.02 < x < DX1 + 0.02:
            S.rod((x, DTOP, HZ), (x, YT, HZ), 0.02, BAR); continue                                    # short bars over the door
        tack(S, (x, YT - 0.055, HZ + 0.02), i + 40); tack(S, (x, 0.46 - 0.02, HZ + 0.03), i + 60); tack(S, (x, -0.73 - 0.02, HZ + 0.03), i + 80)
        new = i == 7; S.rod((x + rg.uniform(-0.008, 0.008), YB, HZ), (x + rg.uniform(-0.008, 0.008), YT, HZ), 0.02 if not new else 0.024, P_NEW if new else BAR, var=rg.uniform(-0.3, 0.3))
        if new:
            for y in (YT - 0.05, YB + 0.05, 0.46, -0.73): joint(S, (x, y, HZ + 0.02), 0.04, seed=int(y * 10))
    for sx in (-1, 1):
        for y in (YT, YB): joint(S, (sx * HX, y, HZ), 0.065, seed=int(sx * 3 + y))
        for y in (0.46, -0.73): joint(S, (sx * HX, y, HZ), 0.04, seed=int(sx * 5 + y * 3))
    for x in (-0.9, 0.95): S.box((x, YB, HZ + 0.06), (0.11, 0.035, 0.022), ZINC, bev=0.012); S.sphere((x - 0.06, YB, HZ + 0.085), 0.012, BOLT); S.sphere((x + 0.06, YB, HZ + 0.085), 0.012, BOLT)
    # the door: a leaf of flat stiles and rails with two bars, on three hinges at its west jamb
    ang = 0.0 if shut else np.radians(128); d = np.array([np.cos(ang), 0, np.sin(ang)]); nrm = np.array([-np.sin(ang), 0, np.cos(ang)]); h0 = np.array([DX0, 0, HZ + 0.045])
    def L(u, y, off=0.0): return h0 + d * u + UP * y + nrm * off
    Wd, y0, y1 = DX1 - DX0, YB + 0.09, DTOP - 0.07
    for u in (0.03, Wd - 0.03): S.rod(L(u, y0), L(u, y1), 0.026, GALV, var=0.15)
    for y in (y0, y1, -0.42): S.rod(L(0.03, y), L(Wd - 0.03, y), 0.026, GALV, var=0.15)
    for u in (Wd * 0.34, Wd * 0.66): S.rod(L(u, y0), L(u, y1), 0.02, BAR, var=rg.uniform(-0.3, 0.3))
    for y in (y0 + 0.25, -0.42, y1 - 0.25):                                                           # hinges: a barrel on the jamb, a strap onto the leaf
        S.cyl(h0 + UP * y - d * 0.0 - FR * 0.0, UP, 0.03, 0.07, LOCK); S.box(L(0.1, y, 0.012), (0.09, 0.03, 0.008), LOCK, np.stack([d, UP, nrm], -1), bev=0.004); S.sphere(L(0.14, y, 0.024), 0.011, BOLT)
    S.box(L(Wd - 0.08, -0.42, 0.02), (0.07, 0.05, 0.01), LOCK, np.stack([d, UP, nrm], -1), bev=0.004)        # the hasp's plate on the leaf
    if shut:
        S.box((DX1 + 0.03, -0.42, HZ + 0.07), (0.07, 0.035, 0.008), LOCK, bev=0.004); S.ring((DX1 + 0.01, -0.42, HZ + 0.085), UP, 0.02, 0.008, LOCK)
        # a chain round the stile and the jamb, and the padlock on it
        loop = [(DX1 - 0.09, -0.12, HZ + 0.1), (DX1 + 0.06, -0.1, HZ + 0.1), (DX1 + 0.1, -0.2, HZ + 0.03), (DX1 + 0.05, -0.3, HZ + 0.11), (DX1 - 0.1, -0.27, HZ + 0.11), (DX1 - 0.12, -0.18, HZ + 0.05), (DX1 - 0.09, -0.12, HZ + 0.1)]
        links(S, loop, link=0.085, wire=0.014); links(S, [(DX1 + 0.02, -0.3, HZ + 0.12), (DX1 + 0.0, -0.5, HZ + 0.12)], link=0.085, wire=0.014)
        pl = np.array([DX1 + 0.0, -0.66, HZ + 0.12]); S.sweep(circ(pl + UP * 0.07, FR, AX, 0.042, -0.2, np.pi + 0.2, 12), 0.012, LOCK); S.box(pl, (0.062, 0.058, 0.026), LOCK, bev=0.012, var=-0.3); S.cyl(pl - UP * 0.01 + FR * 0.027, FR, 0.012, 0.004, BLACK)
    else:
        S.sweep([L(Wd - 0.08, -0.42, 0.03), L(Wd - 0.06, -0.52, 0.04), L(Wd - 0.08, -0.62, 0.03)], 0.01, LOCK)                # the hasp hanging open
    return info


def chain_tile(S, pitch, n):
    for k in range(-2, n + 2):
        c = np.array([0, (k + 0.5) * pitch, 0]); f = np.linspace(0, 2 * np.pi, 17); side = AX if k % 2 == 0 else FR
        S.sweep(c + np.outer(np.cos(f) * 0.068, UP) + np.outer(np.sin(f) * 0.036, side), 0.019, CHAIN, var=0.25 * np.sin(k * 2.4), warp=0.0)


# ============================================================ the flood
def build_flood(S, lamps):
    rg = S.rng; info = {'lamps': []}; X0, X1, YA, YB_ = -1.6, 1.6, 0.0, -0.34
    S.rod((X0, YA, 0), (X1, YA, 0), 0.042, GALV); S.rod((X0, YB_, 0.1), (X1, YB_, 0.1), 0.036, GALV); S.rod((X0, YB_, -0.3), (X1, YB_, -0.3), 0.036, GALV)   # a three-chord truss
    xs = np.linspace(X0, X1, 9)
    for k, x in enumerate(xs):
        for z in (0.1, -0.3): S.rod((x, YA, 0), (x, YB_, z), 0.022, GALV); joint(S, (x, YA, 0), 0.04, seed=k); joint(S, (x, YB_, z), 0.035, seed=k + 20)
        S.rod((x, YB_, 0.1), (x, YB_, -0.3), 0.02, GALV)
        if k < 8: S.rod((x, YB_ if k % 2 else YA, 0.1 if k % 2 else 0), (xs[k + 1], YA if k % 2 else YB_, 0 if k % 2 else 0.1), 0.018, GALV)
    hub = np.array([0, 0.46, 0]); S.cyl(hub, UP, 0.06, 0.06, LOCK); S.ring(hub - UP * 0.08, FR, 0.05, 0.014, LOCK)                # the clamp on the chain, the sling's two legs
    for sx in (-1, 1): S.sweep([hub - UP * 0.1, (sx * 1.56, YA + 0.06, 0)], 0.013, WIRE, warp=0.2); shackle(S, (sx * 1.56, YA + 0.1, 0), 0.04)
    cab = bezier([hub + [0.06, 0.05, 0.05], (0.5, 0.25, 0.1), (-0.6, 0.05, 0.14), (-0.95, YB_ - 0.02, 0.14)], 30); S.sweep(cab, 0.022, HOSE, step=0.3)   # the cable: down the chain, slung along under the truss
    S.sweep(np.concatenate([BH.sag((-0.95, YB_ - 0.02, 0.14), (0.0, YB_ - 0.02, 0.14), 0.07, 14), BH.sag((0.0, YB_ - 0.02, 0.14), (1.2, YB_ - 0.02, 0.14), 0.09, 14)]), 0.02, HOSE, step=0.3)
    for i, (lx, ly) in enumerate(lamps):
        tilt = (i - 1.5) * -0.16; look = unit([np.sin(tilt) * -1.0, -1, 0.16]); glass = np.array([lx, ly / S.RV[1, 1], -0.1]); glass[1] = (ly - S.RV[1, 2] * glass[2]) / S.RV[1, 1]
        R = 0.2; back = glass - look * 0.3; side = unit(np.cross(look, FR)); top = np.array([glass[0] - look[0] * 0.3, YB_, -0.1])
        S.cyl(top - UP * 0.05, UP, 0.03, 0.06, LOCK); stem = top - UP * 0.1                                                        # the stem off the truss, the yoke, its two pivots
        S.sweep([back + side * (R + 0.04) + look * 0.12, stem + side * (R + 0.04) * 0.9, stem - side * (R + 0.04) * 0.9, back - side * (R + 0.04) + look * 0.12], 0.018, LOCK)
        for sg in (-1, 1): S.rod(back + side * sg * (R + 0.05) + look * 0.12, back + side * sg * (R - 0.02) + look * 0.12, 0.022, LOCK)
        for q in range(8):                                                                                                         # the housing: a stepped cone with cooling fins, wider at the glass
            u = q / 7; S.cyl(back + look * (0.02 + 0.26 * u), look, R * (0.55 + 0.45 * u), 0.02, LAMP, var=-0.2 if q % 2 else 0.25)
        S.cyl(back + look * 0.15, look, R * 0.72, 0.14, LAMP); S.cyl(back - look * 0.02, look, R * 0.42, 0.03, LAMP)
        S.cyl(glass - look * 0.01, look, R * 1.07, 0.022, STEEL, var=0.3); S.cyl(glass + look * 0.006, look, R * 0.93, 0.012, FLENS)
        for f in np.arange(0.3, 6.2, 1.05): a2 = unit(np.cross(look, AX)); S.sphere(glass + look * 0.012 + (np.cos(f) * side + np.sin(f) * a2) * R * 1.0, 0.012, BOLT)
        S.sweep([(top[0], YB_ - 0.04, 0.14), back - look * 0.06 + UP * 0.08, back - look * 0.05], 0.014, HOSE)                     # its drop of cable
        info['lamps'].append(S.scr(glass))
    info['hub'] = S.scr(hub)
    return info


# ============================================================ light and weather
def strokes(S, lines, widths, seed=5):
    """letters brushed by hand: lines in picture metres, drawn a little unsteady, the brush running dry"""
    im = Image.new('L', (S.W, S.H), 0); d = ImageDraw.Draw(im); rg = np.random.default_rng(seed)
    for pts, w in zip(lines, widths):
        pts = np.asarray(pts, float); u = np.linspace(0, 1, max(8, len(pts) * 8)); cum = np.linspace(0, 1, len(pts))
        xs = np.interp(u, cum, pts[:, 0]) + ndimage.gaussian_filter1d(rg.normal(0, 1, len(u)), 3) * w * 0.3
        ys = np.interp(u, cum, pts[:, 1]) + ndimage.gaussian_filter1d(rg.normal(0, 1, len(u)), 3) * w * 0.3
        d.line([((x - S.x0) * K, (S.y1 - y) * K) for x, y in zip(xs, ys)], fill=255, width=max(2, int(w * K)), joint='curve')
    m = ndimage.gaussian_filter(np.asarray(im, np.float32) / 255, 1.0)
    return np.clip(m * (0.86 + 0.3 * S.noise(0.05)) - np.clip(S.noise(0.12, aniso=3) - 0.8, 0, 1) * 0.8, 0, 1)


def shade(S, stencil=None, on=(), fog=0.0, worn=0.0):
    H, W = S.H, S.W; hit = S.mat >= 0; mid = np.clip(S.mat, 0, None)
    tab = lambda key: np.array([BYID[i][key] for i in range(len(BYID))])
    alb = tab('alb')[mid] * (1 + 0.16 * S.var[..., None]); rusty = tab('rust')[mid] * hit; siltk = tab('silt')[mid]; spc = tab('spec')[mid]; emit = tab('emit')[mid]; bmp = tab('bump')[mid]
    nrm = S.nrm.astype(np.float64); depth = S.depth
    n_big, n_mid, n_fine, n_grit = S.noise(1.6), S.noise(0.45), S.noise(0.12), S.noise(0.03)
    PYm = S.y1 - (np.arange(H)[:, None] + 0.5) / K + np.zeros((1, W)); PXm = S.x0 + (np.arange(W)[None, :] + 0.5) / K + np.zeros((H, 1))
    # a few real dents, each its own size (never noise for a hull's bump: that reads as fur), and fine pitting
    hgt = n_fine * 0.0008 + n_grit * 0.0003; dent = np.zeros((H, W), np.float32)
    for _ in range(int((S.x1 - S.x0) * (S.y1 - S.y0) * 0.45)):
        cx, cy, rr, dd = S.rng.uniform(S.x0, S.x1), S.rng.uniform(S.y0, S.y1), S.rng.uniform(0.1, 0.34), S.rng.uniform(0.006, 0.02)
        i0, i1, j0, j1 = max(0, int((cx - rr * 2.5 - S.x0) * K)), min(W, int((cx + rr * 2.5 - S.x0) * K)), max(0, int((S.y1 - cy - rr * 2.5) * K)), min(H, int((S.y1 - cy + rr * 2.5) * K))
        if i1 > i0 and j1 > j0: yy, xx = np.mgrid[j0:j1, i0:i1]; dent[j0:j1, i0:i1] -= dd * np.exp(-(((xx / K + S.x0 - cx) / rr) ** 2 + ((S.y1 - yy / K - cy) / (rr * S.rng.uniform(0.6, 1.4))) ** 2))
    hgt = hgt + dent * (bmp >= 1.0)
    gy, gx = np.gradient(hgt * K); nrm[..., 0] -= gx * bmp; nrm[..., 1] += gy * bmp
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    # the stage's grating: bearing bars with the dark between them, seen on whatever of it faces up
    gr = (S.mat == GRATE) & (nrm[..., 1] > 0.5); alb = np.where(gr[..., None], alb * (0.5 + 0.5 * (np.sin(PXm * 2 * np.pi / 0.06) > -0.2))[..., None], alb)
    # rust: it runs from seams, bolts and beads and gathers low and under things; a few flaked areas, many specks
    dz = np.where(hit, depth, -50.0)
    stepe = np.clip((ndimage.maximum_filter(dz, size=max(3, int(0.03 * K))) - dz) / 0.05, 0, 1) * hit
    src = ((S.mat == BOLT) | (S.mat == WELD)).astype(np.float32) + stepe * 0.5
    weep = np.zeros((H, W), np.float32); acc = np.zeros(W, np.float32); dec = np.exp(-1 / (0.3 * K)); jit = 0.75 + 0.5 * S.rng.random(W).astype(np.float32); jit = ndimage.gaussian_filter1d(jit, 1.2)
    for j in range(H): acc = acc * dec * (0.985 + 0.015 * jit) + src[j] * jit; weep[j] = acc; acc = acc * hit[j]
    weep = np.clip(ndimage.gaussian_filter(weep, (K * 0.01, K * 0.006)) * 0.2 / (0.02 * K) * (0.8 + 0.2 * np.clip(S.noise(0.07, aniso=0.2), -1, 1)), 0, 1)
    under = np.clip(-nrm[..., 1], 0, 1)
    n_run = S.noise(0.5, aniso=0.4); n_run2 = S.noise(0.1, aniso=0.3)
    fl0 = n_big * 0.9 + n_run * 0.5 + under * 1.0 - 1.7 + worn
    flake = np.clip(fl0 * 2.6 + n_run2 * 0.4 + n_fine * 0.25, 0, 1) ** 0.8; core = np.clip(fl0 * 2.0 - 0.5 + n_fine * 0.3, 0, 1)
    speck = np.clip((n_grit * 0.6 + n_fine * 0.7 + n_mid * 0.5 - 2.0) * 2.0, 0, 1)
    # old paint: kept in large islands with eaten edges, gone where rust runs (every joint) and in a few big areas
    wp = np.clip(weep * 1.5 - 0.1, 0, 1); big = np.clip((n_big * 0.8 + under * 1.1 + S.noise(0.9) * 0.5 - 0.95) * 3 + n_fine * 0.3 + n_grit * 0.15, 0, 1)
    gone = np.clip(wp * 1.5 + big + np.clip(n_grit * 0.5 + n_fine * 0.5 - 1.0, 0, 1) - 0.1, 0, 1)
    for m, pc in PAINT.items():
        keep = (S.mat == m) * (1 - gone); alb = alb * (1 - 0.9 * keep[..., None]) + np.array(pc) * (1 + 0.05 * n_mid[..., None]) * 0.9 * keep[..., None]
        rusty = rusty * np.where(S.mat == m, 1 - 0.7 * keep, 1.0)
    if stencil is not None:
        onm = np.isin(S.mat, list(on)); st = stencil * onm * (1 - 0.2 * gone); alb = alb * (1 - st[..., None]) + np.array([0.70, 0.685, 0.61]) * st[..., None]; rusty = rusty * (1 - 0.92 * st)
    rust = np.clip(flake * 0.95 + speck * 0.45 + np.clip(weep * 1.5 - 0.2, 0, 1) * 0.66, 0, 1) * rusty
    RC = np.array([0.30, 0.165, 0.10]); RD = np.array([0.145, 0.08, 0.055]); rcol = RC + (RD - RC) * np.clip(core * 0.9 + 0.25 * n_fine, 0, 1)[..., None]
    alb = alb * (1 - rust[..., None]) + rcol * rust[..., None]
    nrm[..., 0] -= np.gradient(rust * 0.006 * K, axis=1) * 0.7; nrm[..., 1] += np.gradient(rust * 0.006 * K, axis=0) * 0.7
    nrm /= (np.linalg.norm(nrm, axis=-1, keepdims=True) + 1e-9)
    aw = S.mat == ANEMW; alb = np.where(aw[..., None], alb * (0.86 + 0.14 * np.clip(nrm[..., 1] + 0.4, 0, 1))[..., None], alb)
    # silt on whatever faces up, thicker in hollows (nothing stands on a floor here: no drift at any foot)
    up = np.clip(nrm[..., 1], 0, 1)
    silt = np.clip(np.clip((up - 0.5) * 2.2, 0, 1) * (0.55 + 0.45 * np.clip(n_fine + n_mid * 0.5, -1, 1)) * siltk * 0.5, 0, 0.8)
    alb = alb * (1 - silt[..., None]) + np.array([0.40, 0.39, 0.35]) * silt[..., None]
    # contact shade from the depth, and cast shadow: the depth buffer marched toward the light
    occ = np.clip((ndimage.maximum_filter(dz, size=int(0.14 * K)) - dz) / 0.4, 0, 1); occ = ndimage.gaussian_filter(occ, K * 0.012) * 0.5
    occ2 = np.clip((ndimage.gaussian_filter(np.where(hit, depth, depth[hit].mean() if hit.any() else 0), K * 0.2) - dz) / 1.2, 0, 1) * 0.3 * hit
    Ld = unit([0.3, 0.74, 0.6])
    q = 2 if SS == 2 else 1; dzs = dz[::q, ::q]; Ks = K / q; sh = np.zeros(dzs.shape, np.float32); n_st = int(2.4 * Ks)
    for i in range(2, n_st, 1):
        t = i / Ks; ox, oy = int(round(Ld[0] * t * Ks)), int(round(-Ld[1] * t * Ks))
        if ox == 0 and oy == 0: continue
        shifted = np.full(dzs.shape, -50.0, np.float32)
        ys0, ys1 = max(0, -oy), min(dzs.shape[0], dzs.shape[0] - oy); xs0, xs1 = max(0, -ox), min(dzs.shape[1], dzs.shape[1] - ox)
        if ys1 <= ys0 or xs1 <= xs0: continue
        shifted[ys0:ys1, xs0:xs1] = dzs[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
        d = shifted - (dzs + Ld[2] * t); sh = np.maximum(sh, ((d > 0.03) & (d < 1.9)) * np.float32(1 - 0.25 * t / 2.4))
    sh = ndimage.gaussian_filter(sh, 2.0); sh = np.repeat(np.repeat(sh, q, 0), q, 1)[:H, :W] if q > 1 else sh
    dif = np.clip(nrm @ Ld, 0, 1) * (1 - 0.62 * sh)
    Hh = unit(Ld + np.array([0, 0, 1.0])); spec = np.clip(nrm @ Hh, 0, 1) ** 26 * (1 - sh)
    AMB = np.array([0.21, 0.24, 0.275]); fill = np.clip(nrm[..., 2], 0, 1) * 0.3; bounce = np.clip(-nrm[..., 1], 0, 1) * 0.07
    col = alb * (AMB + 0.95 * dif[..., None] + fill[..., None] + bounce[..., None]) * (1 - occ[..., None]) * (1 - occ2[..., None]) + (spec * spc)[..., None]
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.1, 0, 1) * hit; col = col * (1 - 0.4 * edge[..., None])
    rim = np.clip(1 - nrm[..., 2], 0, 1) ** 3; col = col * (1 - 0.25 * rim[..., None])
    if fog and hit.any():                                   # the far side of a thing is seen through more water: a shade darker and cooler
        zf = np.clip((dz[hit].max() - dz) / 2.2, 0, 1) * fog; col = col * (1 - zf[..., None]) + np.array([0.035, 0.05, 0.065]) * zf[..., None] * hit[..., None]
    col = np.clip(col, 0, 1) ** 1.1 * 1.14
    em = emit > 0
    if em.any():
        g = (S.mat == PORTG); grime = np.clip(0.55 + 0.45 * np.clip(nrm[..., 2], 0, 1) ** 2 + 0.07 * n_fine - 0.2 * np.clip(S.noise(0.2, aniso=0.5), 0, 1.5), 0.3, 1)
        col = np.where(em[..., None], alb * emit[..., None] * np.where(g, grime, 1.0)[..., None] + spec[..., None] * 0.2, col)
    return np.dstack([np.clip(col, 0, 1), hit.astype(float)])


def render(S, **kw):
    img = shade(S, **kw); im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
    return im.resize((S.W // SS, S.H // SS), Image.LANCZOS) if SS > 1 else im


def seven(c, h):                                           # a 7, brushed: its bar, its leg, the short stroke across it
    x, y = c; return [[(x - h * 0.3, y + h * 0.5), (x + h * 0.32, y + h * 0.48)], [(x + h * 0.32, y + h * 0.48), (x + h * 0.02, y + h * 0.02), (x - h * 0.1, y - h * 0.5)], [(x - h * 0.16, y), (x + h * 0.2, y + h * 0.02)]]


def st7(c, h):                                             # ST.7 on the cage's plate, in strokes
    x, y = c; w = h * 0.62; g = h * 0.3; x0 = x - (w * 3 + g * 2 + h * 0.2) / 2
    S_ = [(x0 + w, y + h * 0.4), (x0 + w * 0.5, y + h * 0.5), (x0, y + h * 0.3), (x0 + w * 0.5, y), (x0 + w, y - h * 0.3), (x0 + w * 0.5, y - h * 0.5), (x0, y - h * 0.4)]
    x1 = x0 + w + g; T1 = [(x1, y + h * 0.5), (x1 + w, y + h * 0.5)]; T2 = [(x1 + w / 2, y + h * 0.5), (x1 + w / 2, y - h * 0.5)]
    x2 = x1 + w + g * 0.6; dot = [(x2, y - h * 0.46), (x2 + h * 0.03, y - h * 0.44)]; x3 = x2 + h * 0.2 + g * 0.5
    return [S_, T1, T2, dot] + seven((x3 + w * 0.45, y), h)


BELL_BOX = (-2.3, 2.3, -1.3, 5.95)                         # the landing's picture in metres: x from the bell's axis, y up from the stage's deck
CAGE_BOX = (-2.2, 2.2, -2.3, 3.95)                         # the cage's: from its middle
FLOOD_BOX = (-1.9, 1.9, -1.4, 0.6)                         # the flood's: from where its chain crosses its top chord
FLOOD_LAMPS = [(-1.38, -0.8), (-0.48, -0.92), (0.48, -0.92), (1.38, -0.8)]
LEFT_BOX = (-0.45, 0.45, -0.02, 0.2)
PITCH_PX = 9                                                # the chain's links: one every 9 px

# (10.0.20) the bell stood beside the Station a third darker than it (median 43 against 66 in 255) and its 7 hardly
# read: its tones are lifted on one curve to the Station's lightness, darks and highlights kept, alpha untouched
def lift_bell(im, g=0.78):
    import numpy as np
    from PIL import Image
    a = np.asarray(im.convert('RGBA')).astype(np.float32); a[..., :3] = 255.0 * (a[..., :3] / 255.0) ** g
    return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')

if __name__ == '__main__':
    out = {'ppm': PPM}; pics = {}
    S = View(BELL_BOX, 31, pitch=np.radians(7)); bi = build_bell(S); pics['bell'] = render(S, stencil=strokes(S, seven(bi['seven'], 0.62), [0.075, 0.075, 0.055]), on=(BELLG,), fog=0.3)
    out['bell'] = {'w': BELL_BOX[1] - BELL_BOX[0], 'h': BELL_BOX[3] - BELL_BOX[2], 'cx': -BELL_BOX[0], 'stage': round(BELL_BOX[3] - bi['deck'], 3),
                   **{k: [round(bi[k][0] - BELL_BOX[0], 3), round(BELL_BOX[3] - bi[k][1], 3)] for k in ('lamp', 'hose', 'wire')}, 'ports': [[round(x - BELL_BOX[0], 3), round(BELL_BOX[3] - y, 3), r] for x, y, r in bi['ports']]}
    S = View(LEFT_BOX, 32, pitch=np.radians(7)); build_left(S); pics['left'] = render(S); out['left'] = {'w': 0.9, 'h': 0.22, 'foot': 0.2}
    S = View(CAGE_BOX, 33, pitch=CP_, yaw=CYAW); ci = cage_back(S); pics['back'] = render(S, stencil=strokes(S, st7(ci['sign'], 0.13), [0.022] * 7, seed=8), on=(SIGNP,), fog=0.5, worn=0.3)
    for nm, sh in (('front_open', False), ('front_shut', True)): S = View(CAGE_BOX, 34, pitch=CP_, yaw=CYAW); cage_front(S, sh); pics[nm] = render(S, worn=0.3)
    out['cage'] = {'w': 4.4, 'h': 6.25, 'cx': 2.2, 'top': round(CAGE_BOX[3] - 1.75, 3), 'bw': 3.1, 'bh': 3.5, 'ring': round(CAGE_BOX[3] - ci['chain'][1], 3), 'ringX': round(ci['chain'][0], 3), 'floor': ci['floor']}
    pitch = PITCH_PX / PPM; S = View((-0.12, 0.12, 0, pitch * 8), 35); chain_tile(S, pitch, 8); pics['chain'] = render(S); out['chain'] = {'w': 0.24, 'h': round(pitch * 8, 4)}
    S = View(FLOOD_BOX, 36, pitch=np.radians(-9)); fi = build_flood(S, FLOOD_LAMPS); pics['flood'] = render(S)
    out['flood'] = {'w': FLOOD_BOX[1] - FLOOD_BOX[0], 'h': FLOOD_BOX[3] - FLOOD_BOX[2], 'cx': -FLOOD_BOX[0], 'cy': FLOOD_BOX[3], 'lamps': [[round(x - FLOOD_BOX[0], 3), round(FLOOD_BOX[3] - y, 3)] for x, y in fi['lamps']]}
    if '--preview' in sys.argv:                            # everything on one sheet, on dark water
        pv = Image.new('RGBA', (int(15.6 * PPM), int(8.6 * PPM)), (14, 24, 34, 255)); x = 10
        pv.alpha_composite(pics['bell'], (x, 10)); pv.alpha_composite(pics['left'], (x + 30, int(7.8 * PPM))); x += pics['bell'].width
        for a, b in (('back', 'front_open'), ('back', 'front_shut')):
            pv.alpha_composite(pics['flood'], (x + int((2.2 - 1.9) * PPM), int((0.25 + 0.6 - 0.6) * PPM) + 10)) if b == 'front_shut' else None
            for yy in range(0, int(1.6 * PPM), pics['chain'].height): pv.alpha_composite(pics['chain'], (x + int((2.2 - 0.12) * PPM), yy))
            oy = int(1.1 * PPM); pv.alpha_composite(pics[a], (x, oy)); pv.alpha_composite(pics[b], (x, oy)); x += pics[a].width
        pv.alpha_composite(pics['flood'], (x - int(8.6 * PPM), int(6.9 * PPM)))
        pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/landing', exist_ok=True); os.makedirs('assets/cage', exist_ok=True)
        pics['bell'] = lift_bell(pics['bell'])
        pics['bell'].save('assets/landing/bell.webp', quality=92, method=6); pics['left'].save('assets/landing/left.png', optimize=True)
        for nm in ('back', 'front_open', 'front_shut', 'flood'): pics[nm].save(f'assets/cage/{nm}.webp', quality=92, method=6)
        pics['chain'].save('assets/cage/chain.png', optimize=True)
    print(json.dumps(out))
