# (10.0.0, owner: "the Station... not geometric"; "growth on them"; its docking collar was already a real solid and the
# Station it hung on was grey slabs and cylinders painted in code) Station 7 as seen from the water, built the collar's
# way: every part a solid in one scene (tools/solids.py), seen a little from above so decks and frames show their
# tops, lit once from the collar's own side, worn, grown over and baked to one picture.
# References (downloaded to a scratch folder, never into the game). Said plainly: the photographs of real habitats
# could NOT be fetched this time (Wikimedia Commons' picture host is not reachable from here and its search was
# refusing); only the file list of Category:Conshelf came back ("Conshelf II - Starfish (Wiki).jpg", "Conshelf II -
# Deep Lab (Wiki).jpg", "Conshelf III.jpg", "Precontinent II - Unteransicht.jpg"), so the habitat's build is from the
# owner's two pictures below and from what those habitats and offshore jackets are known to be, not from pictures
# looked at. The owner should send pictures if a closer likeness is wanted.
#  - the owner's own two pictures for the collar (docs/v9_record owner_69952_1, the Aquarius habitat: heavy cylinders,
#    chunky fittings, pipe runs, saddles on a base frame, fogged blue with distance; owner_69952_2, a habitat held in an
#    open tube frame);
#  - iNaturalist photographs, looked at (photos 203123552 and 237791978, Metridium senile: a smooth pale column and
#    a crown of very many fine frills, drawn in it is a smooth dome; 102699790 and 341192797, M. farcimen, hanging
#    drawn-out in crowds under an overhang; 411806352 and 178249140, Desmophyllum pertusum: small flared cups on
#    branching stems; Halipteris sea whips), for the growth;
#  - what an offshore jacket is made of (tubular legs with thicker cans at the nodes, X and single bracing, horizontal
#    frames, sacrificial anodes on stand-offs, a riser clamped to a leg, mudmats and pile sleeves at the feet, clump
#    weights for the guys).
# What it is: a 30 m jacket of four tubular legs (turned a little, so all four show), on it a deck of two I-beams
# with cross beams and plates; two pressure modules in saddles with bolted flanges and domed heads either side of an
# observation sphere with its big bolted viewport (where Kade stands; the glass itself is the game's, live); a bank of
# gas bottles and a lattice mast with its lamp on the west roof, a tank, a hatch trunk and a ladder on the east; pipe
# and cable runs along the fronts; a handrail with a broken length; a drum and a sample basket hung under the deck;
# guys to clump weights; an instrument lander at the feet (the silt is the game's own floor, drawn in front). Deep growth in colonies (anemones under the
# beams and at the nodes, encrusting sponges, sea whips, pale crust), rust in a few big flaked areas and specks.
# The collar (tools/bake_collar.py) is still its own picture, laid over the east head by js/station_draw.js, and its
# mirror, plated over, on the west.
# Out: assets/station/station.webp and the numbers js/station_draw.js STATION_PIC holds (printed).
# Usage: python3 tools/bake_station.py [preview]      (preview: half the supersampling, for looking)
import sys, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
sys.path.insert(0, 'tools')
from solids import Scene, unit, noise, bump, cast_shadow, contact, warp

PREVIEW = 'preview' in sys.argv
PPM, SS = 48, (1 if PREVIEW else 2)
X0, X1, Y0, Y1 = -17.5, 17.5, -1.6, 39.4      # the picture's box: metres along the station, metres above the tower's foot
S = Scene(X0, X1, Y0, Y1, PPM, SS, np.radians(10))
c_, s_ = S.c, S.s
Yw = lambda su: su / c_                         # the world height of a point on the middle plane that lands at su
R = 1.6; AX = Yw(31.9); YD = Yw(30.0)           # the modules' radius and axis; the deck's top
rng = np.random.default_rng(11)
U = lambda a, b: rng.uniform(a, b)

STEEL, DARK, RUBBER, BOLT, GLASS, PAINT, CONC, SILT, CABLE, ANODE, B_BONE, B_COL, B_SPG, B_SPG2, B_WHIP, LAMP, LENS, IRON = range(18)
P_HULLW, P_HULLE, P_SPH, P_DECK, P_ROOF, P_FRONT, P_RAIL, P_MAST, P_UNDER, P_TOWER, P_GUY, P_FOOT, P_BIO, P_PORT = range(1, 15)
COLONIES = []                                   # where growth was put (world points), for the crust painted round it

# ---------------------------------------------------------------- growth ----
def anemone(base, d, h, r, shut=False):
    """a plumose anemone (Metridium): a smooth column, a frilled crown of lobes at its end"""
    base = np.asarray(base, float); d = unit(d); tip = base + d * h
    if shut:                                                                        # drawn in: a low smooth dome
        S.spheroid(base, d, r * 0.6, r * 0.85, B_COL, half=True); return
    S.chain([base - d * 0.03, base + d * h * 0.6 + np.array([U(-.03, .03), 0, 0]), tip], [r * 0.85, r * 0.6, r * 0.6], B_COL)
    p = unit(np.cross(d, [0.31, 0.2, 0.93])); q = np.cross(d, p)
    S.spheroid(tip + d * r * 0.12, d, r * 0.5, r * 1.3, B_BONE)                     # the disc
    for i in range(int(40 + r * 160)):                                              # the frill: many small lobes, most of them round the rim, falling back over the column
        a, f = U(0, 6.283), U(0.3, 1) ** 0.5; rr = r * 1.38 * f
        S.sph(tip + d * r * (0.42 - 0.62 * f * f) + (np.cos(a) * p + np.sin(a) * q) * rr, r * U(0.13, 0.24), B_BONE)

def sponge(base, nrm_, size, mat=None):
    """an encrusting sponge: low overlapping lumps hugging the surface, never balls"""
    base = np.asarray(base, float); nrm_ = unit(nrm_); p = unit(np.cross(nrm_, [0.2, 0.9, 0.4])); q = np.cross(nrm_, p)
    mat = mat if mat is not None else (B_SPG if U(0, 1) < 0.6 else B_SPG2)
    for i in range(int(U(5, 9))):
        o = (p * U(-1, 1) + q * U(-1, 1)) * size * 0.9; rr = size * U(0.3, 0.7)
        S.spheroid(base + o - nrm_ * rr * 0.12, nrm_ + np.array([U(-.3, .3), U(-.3, .3), U(-.3, .3)]), rr * U(0.18, 0.36), rr, mat)

def whip(base, d, ln, r0=0.034):
    """a sea whip: one thin tapering stem, bent a little its own way"""
    base = np.asarray(base, float); d = unit(d); side = unit(np.cross(d, [U(-1, 1), U(-1, 1), U(-1, 1)])); bend = U(0.12, 0.4) * ln
    n = 9; pts = [base + d * ln * f + side * bend * f * f + np.array([0, 0.05 * ln * f * f, 0]) for f in np.linspace(0, 1, n)]
    S.chain(pts, np.linspace(r0, r0 * 0.35, n), B_WHIP)

def colony(at, nrm_, spread, n_an=0, n_sp=0, n_wh=0, size=1.0, hang=None, along=None):
    """growth in one place: a few big, more small ones close by; `along` strings it out one way (under a beam)"""
    cur = S.cur; S.cur = P_BIO; at = np.asarray(at, float); nrm_ = unit(nrm_); p = unit(np.cross(nrm_, [0.2, 0.9, 0.45])); q = np.cross(nrm_, p)
    if along is not None: p = unit(along); q = unit(np.cross(nrm_, p))
    COLONIES.append((S.M @ at + S.o, spread * 1.6))
    place = lambda k: at + p * rng.normal(0, spread) + q * rng.normal(0, spread * (0.25 if along is not None else 1))
    for i in range(n_sp): sponge(place(i), nrm_, 0.2 * size * U(0.6, 1.4))
    for i in range(n_an):
        big = i < max(1, n_an // 3); r = (U(0.17, 0.25) if big else U(0.08, 0.14)) * size
        dd = (np.asarray(hang, float) + np.array([U(-.12, .12), 0, U(-.1, .1)])) if hang is not None else nrm_ + np.array([U(-.25, .25), U(-.1, .2), U(-.25, .25)])
        anemone(place(i), dd, r * U(0.8, 1.5), r, shut=(not big and U(0, 1) < 0.25))
    for i in range(n_wh):
        whip(place(i) * 0.35 + at * 0.65, nrm_ + np.array([U(-.35, .35), U(0.1, 0.5), U(-.35, .35)]), U(0.6, 1.7) * size)
    S.cur = cur

# ------------------------------------------------------------ small parts ----
def bolts_x(x, rb, n, r=0.032, ln=0.13, ph=0.0):
    for k in range(n):
        a = ph + 6.2832 * k / n; p = np.array([x, AX + rb * np.sin(a), rb * np.cos(a)])
        if np.cos(a) > -0.35: S.cyl(p - [ln, 0, 0], p + [ln, 0, 0], r, BOLT)

def flange(x):
    for sg in (-1, 1): S.cyl([x + sg * 0.012, AX, 0], [x + sg * 0.09, AX, 0], R + 0.15, STEEL)
    bolts_x(x, R + 0.085, 30, ph=U(0, 0.2))

def handwheel(c, axis, Rw, view=False):
    axis = unit(axis); S.ring(c, axis, Rw, Rw * 0.11, DARK, view=view)
    p = unit(np.cross(axis, [0.3, 1, 0.2])); q = np.cross(axis, p); c = np.asarray(c, float); ph = U(0, 1.5)
    for f in range(3):
        a = ph + f * 2.094; S.cap(c, c + (np.cos(a) * p + np.sin(a) * q) * Rw, Rw * 0.075, DARK, view=view)
    S.sph(c, Rw * 0.22, DARK, view=view)

def ibeam_x(xa, xb, ytop, z, h=0.6, w=0.32, tf=0.05, tw=0.045, mat=STEEL):
    xc, hx = (xa + xb) / 2, (xb - xa) / 2
    S.box([xc, ytop - tf / 2, z], [1, 0, 0], [0, 1, 0], hx, tf / 2, w / 2, mat)
    S.box([xc, ytop - h + tf / 2, z], [1, 0, 0], [0, 1, 0], hx, tf / 2, w / 2, mat)
    S.box([xc, ytop - h / 2, z], [1, 0, 0], [0, 1, 0], hx, h / 2, tw / 2, mat)

def sag(p0, p1, drop, n=14):
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
    return [p0 + (p1 - p0) * f - np.array([0, drop * np.sin(np.pi * f), 0]) for f in np.linspace(0, 1, n)]

# ------------------------------------------------------------- the deck ----
def deck():
    S.cur = P_DECK
    for z in (2.2, -2.2):
        ibeam_x(-11, 11, YD, z)
        for x in (-10.2, -8.7, -7.1, -5.3, -3.9, -2.2, -0.6, 1.1, 2.6, 4.4, 5.9, 7.7, 9.1, 10.4):    # web stiffeners, unevenly set
            S.box([x + U(-.15, .15), YD - 0.3, z], [1, 0, 0], [0, 1, 0], 0.018, 0.26, 0.15, STEEL)
    XB = [-10.9, -8.3, -5.6, -2.9, -0.1, 2.8, 5.6, 8.2, 10.9]
    for x in XB: S.box([x, YD - 0.24, 0], [1, 0, 0], [0, 1, 0], 0.09, 0.2, 2.1, DARK)                # cross beams
    for i in range(len(XB) - 1):                                                                       # the plates, one half gone at the west end
        xa, xb = XB[i] + 0.03, XB[i + 1] - 0.03; lift = U(-0.012, 0.014)
        if i == 0: S.box([(xa + xb) / 2, YD + 0.015, -1.2], [1, 0, 0], [0, 1, 0], (xb - xa) / 2, 0.02, 0.9, STEEL)
        else: S.box([(xa + xb) / 2, YD + 0.015 + lift, 0], [1, U(-.004, .004), 0], [0, 1, 0], (xb - xa) / 2, 0.02, 2.12, STEEL)
    for x in (-11.02, 11.02): S.box([x, YD - 0.3, 0], [1, 0, 0], [0, 1, 0], 0.06, 0.3, 2.3, STEEL)   # end channels

# ---------------------------------------------------------- the modules ----
def saddle(x):
    yt = AX - 0.9
    S.box([x, (YD + yt) / 2, 0], [1, 0, 0], [0, 1, 0], 0.045, (yt - YD) / 2, 1.5, STEEL)             # the web
    S.box([x, (YD + yt) / 2, 1.5], [1, 0, 0], [0, 1, 0], 0.17, (yt - YD) / 2, 0.03, STEEL)           # its face plate
    S.box([x, YD + 0.06, 0], [1, 0, 0], [0, 1, 0], 0.3, 0.035, 1.66, DARK)                           # the base plate
    for sg in (-1, 1):                                                                                 # raking gussets either side
        S.box([x + sg * 0.2, YD + 0.3, 1.52], [sg * 0.55, 0.83, 0], [0, 0, 1], 0.26, 0.02, 0.02, STEEL)
    S.cyl([x - 0.075, AX, 0], [x + 0.075, AX, 0], R + 0.028, DARK)                                    # the hold-down strap
    a = np.radians(-38); S.cyl([x - 0.11, AX + (R + 0.07) * np.sin(a), (R + 0.07) * np.cos(a)], [x + 0.11, AX + (R + 0.07) * np.sin(a), (R + 0.07) * np.cos(a)], 0.05, BOLT)  # its tensioner

def module(sg, part, flanges, ribs, saddles):
    S.cur = part
    S.cyl([2.2 * sg, AX, 0], [8.25 * sg, AX, 0], R, STEEL)
    S.spheroid([8.25 * sg, AX, 0], [sg, 0, 0], 1.05, R, STEEL, half=True)                            # the domed head
    S.cyl([8.22 * sg, AX, 0], [8.3 * sg, AX, 0], R + 0.035, STEEL)                                    # the weld where head meets shell
    S.cyl([1.2 * sg, AX, 0], [2.2 * sg, AX, 0], 1.12, STEEL)                                          # the neck into the sphere
    flange(2.2 * sg + sg * 0.1)
    S.cyl([1.62 * sg, AX, 0], [1.7 * sg, AX, 0], 1.2, DARK)
    for x in flanges: flange(x)
    for x in ribs: S.cyl([x - 0.04, AX, 0], [x + 0.04, AX, 0], R + 0.055, STEEL)
    for x in saddles: saddle(x)

ZV0 = None                                       # the axis's depth in the view

def porthole(x):
    S.cur = P_PORT
    c = np.array([x, 31.9 + 0.25, ZV0 + np.sqrt(R * R - 0.25 ** 2)])
    S.cyl(c + [0, 0, -0.14], c + [0, 0, 0.07], 0.43, STEEL, view=True)                               # the boss
    S.cyl(c + [0, 0, 0.05], c + [0, 0, 0.085], 0.33, GLASS, view=True)
    S.ring(c + [0, 0, 0.085], [0, 0, 1], 0.345, 0.042, DARK, view=True)                               # the retaining ring
    ph = U(0, 0.7)
    for k in range(8):
        a = ph + k * 0.7854; S.sph(c + [0.405 * np.cos(a), 0.405 * np.sin(a), 0.07], 0.024, BOLT, view=True)

def sphere():
    S.cur = P_SPH; C = np.array([0, AX, 0]); Cv = S.V(C)
    S.cyl([0, YD, 0], [0, AX - 1.45, 0], 1.18, DARK)                                                  # the skirt it stands on
    for a in np.radians([20, 65, 115, 160]): S.box([1.3 * np.cos(a), YD + 0.25, 1.3 * np.sin(a)], [np.cos(a), 0, np.sin(a)], [0, 1, 0], 0.3, 0.25, 0.025, STEEL)
    S.sph(C, 1.95, STEEL)
    S.ring(C, [0, 1, 0], 1.955, 0.028, STEEL)                                                          # its welds: the girth, two meridians
    for ax in ([0.77, 0, 0.64], [-0.77, 0, 0.64]): S.ring(C, ax, 1.955, 0.026, STEEL)
    # the big viewport, face on: a coaming out of the sphere, a heavy flange, the clamp ring and its bolts
    S.cyl(Cv + [0, 0, 1.1], Cv + [0, 0, 1.99], 1.47, STEEL, view=True)
    S.cyl(Cv + [0, 0, 1.97], Cv + [0, 0, 2.06], 1.55, DARK, view=True)
    S.cyl(Cv + [0, 0, 2.04], Cv + [0, 0, 2.1], 1.4, STEEL, view=True)
    S.cyl(Cv + [0, 0, 2.08], Cv + [0, 0, 2.11], 1.17, GLASS, view=True)
    S.ring(Cv + [0, 0, 2.11], [0, 0, 1], 1.185, 0.05, DARK, view=True)
    for k in range(22):
        a = 0.1 + 6.2832 * k / 22; p = Cv + [1.3 * np.cos(a), 1.3 * np.sin(a), 2.1]
        S.cyl(p, p + [0, 0, 0.035], 0.05, BOLT, view=True); S.sph(p + [0, 0, 0.035], 0.033, BOLT, view=True)
    for a in np.radians([35, 145, 215, 325]):                                                          # four clamps biting the flange
        p = Cv + [1.5 * np.cos(a), 1.5 * np.sin(a), 2.02]; S.box(p, [np.cos(a), np.sin(a), 0], [0, 0, 1], 0.13, 0.07, 0.09, STEEL, view=True)
    # the hatch on top
    S.cyl(C + [0, 1.7, 0], C + [0, 2.28, 0], 0.5, STEEL); S.cyl(C + [0, 2.26, 0], C + [0, 2.35, 0], 0.6, DARK)
    S.spheroid(C + [0, 2.35, 0], [0, 1, 0], 0.17, 0.53, STEEL, half=True)
    S.cyl(C + [0, 2.5, 0], C + [0, 2.66, 0], 0.035, DARK); handwheel(C + [0, 2.66, 0], [0, 1, 0], 0.2)
    S.cyl(C + [-0.62, 2.36, -0.2], C + [-0.62, 2.36, 0.2], 0.06, STEEL)                               # its hinge
    for sx in (-1, 1):                                                                                 # lifting eyes on the shoulders
        d = unit([sx * 0.62, 0.74, 0.26]); S.ring(C + d * 2.0, np.cross(d, [0, 0, 1]), 0.13, 0.04, STEEL)
    colony(C + unit([0.75, 0.6, 0.25]) * 1.95, [0.75, 0.6, 0.25], 0.2, n_an=3, n_sp=2, size=0.7)

# ------------------------------------------------------------ the roofs ----
def roof_west():
    S.cur = P_ROOF
    for x in (-8.45, -5.95): S.box([x, AX + 1.62, -0.05], [1, 0, 0], [0, 1, 0], 0.05, 0.2, 0.9, DARK)   # the bottle rack's cradles
    rows = [(-0.52, 1.9, 3.5), (-0.06, 1.9, 3.3), (0.4, 1.9, 3.5), (-0.29, 2.27, 3.5), (0.17, 2.27, 3.15)]
    for z, y, ln in rows:
        xa = -8.95; xb = xa + ln; yy = AX + y
        S.cyl([xa, yy, z], [xb, yy, z], 0.21, PAINT, caps=False)
        S.spheroid([xa, yy, z], [-1, 0, 0], 0.15, 0.21, PAINT, half=True); S.spheroid([xb, yy, z], [1, 0, 0], 0.2, 0.21, PAINT, half=True)
        S.cyl([xb + 0.15, yy, z], [xb + 0.33, yy, z], 0.05, DARK); S.sph([xb + 0.36, yy, z], 0.07, DARK)      # the neck and its valve
        S.cyl([xb + 0.36, yy, z], [xb + 0.36, yy + 0.13, z], 0.018, DARK); S.cyl([xb + 0.31, yy + 0.13, z], [xb + 0.41, yy + 0.13, z], 0.03, DARK)
        for x in (-8.45, -5.95): S.cyl([x - 0.035, yy, z], [x + 0.035, yy, z], 0.222, DARK)                # its straps
    S.chain([[-5.0, AX + 2.28, 0.17], [-5.02, AX + 2.05, 0.3], [-5.05, AX + 1.9, 0.4], [-5.12, AX + 1.82, 0.6], [-5.38, AX + 1.62, 0.5]], 0.03, DARK)   # the manifold down
    S.chain([[-5.1, AX + 1.9, -0.52], [-5.08, AX + 2.02, -0.3], [-5.05, AX + 1.98, -0.06], [-5.05, AX + 1.9, 0.4]], 0.025, DARK)
    arc = [[-5.38, AX + (R + 0.05) * np.sin(a), (R + 0.05) * np.cos(a)] for a in np.radians(np.arange(72, -47, -8))]
    S.chain(arc + [[-5.38, YD + 0.02, 1.3]], 0.04, STEEL)                                               # the gas line over the hull and into the deck
    for a in np.radians([40, -20]): S.cyl([-5.44, AX + (R + 0.05) * np.sin(a), (R + 0.05) * np.cos(a)], [-5.32, AX + (R + 0.05) * np.sin(a), (R + 0.05) * np.cos(a)], 0.06, DARK)
    colony([-9.0, AX + 2.1, 0.1], [-0.6, 0.8, 0.2], 0.22, n_wh=4, n_sp=3, size=0.9)
    colony([-7.3, AX + 2.5, -0.1], [0, 1, 0.1], 0.3, n_an=4, n_sp=2, size=0.75)

def roof_east():
    S.cur = P_ROOF; yy = AX + R + 0.6; z = -0.1
    for x in (3.9, 6.0): S.box([x, AX + R + 0.02, z], [1, 0, 0], [0, 1, 0], 0.06, 0.22, 0.6, DARK)
    S.cyl([3.5, yy, z], [6.4, yy, z], 0.5, STEEL, caps=False)                                           # the tank
    for sg, x in ((-1, 3.5), (1, 6.4)): S.spheroid([x, yy, z], [sg, 0, 0], 0.26, 0.5, STEEL, half=True)
    for x in (3.9, 6.0): S.cyl([x - 0.05, yy, z], [x + 0.05, yy, z], 0.515, DARK)
    S.cyl([5.1, yy + 0.45, z], [5.1, yy + 0.66, z], 0.1, DARK); S.cyl([5.1, yy + 0.64, z], [5.1, yy + 0.7, z], 0.13, STEEL)   # its filler
    # the hatch trunk the ladder climbs to
    S.cyl([7.2, AX + 1.45, 0], [7.2, AX + 1.98, 0], 0.4, STEEL); S.cyl([7.2, AX + 1.96, 0], [7.2, AX + 2.03, 0], 0.48, DARK)
    S.cyl([7.2, AX + 2.03, 0], [7.2, AX + 2.08, 0], 0.42, STEEL); S.cyl([7.2, AX + 2.08, 0], [7.2, AX + 2.2, 0], 0.03, DARK); handwheel([7.2, AX + 2.2, 0], [0, 1, 0], 0.17)
    colony([6.55, yy + 0.2, 0.25], [0.7, 0.5, 0.5], 0.2, n_sp=4, n_an=2, size=0.8)

def ladder():
    S.cur = P_FRONT
    path = lambda x: [np.array(p, float) for p in ([x, YD + 0.02, 1.92], [x, AX + 0.7, 1.92], [x, AX + 1.3, 1.6], [x, AX + 1.82, 0.95], [x, AX + 1.97, 0.5])]
    pa, pb = path(7.0), path(7.42)
    S.chain(pa, 0.027, STEEL); S.chain(pb, 0.027, STEEL)
    seg = np.cumsum([0] + [np.linalg.norm(pa[i + 1] - pa[i]) for i in range(len(pa) - 1)]); at = lambda P_, d: [np.interp(d, seg, [p[j] for p in P_]) for j in range(3)]
    for i, d in enumerate(np.arange(0.3, seg[-1] - 0.1, 0.31)):
        if i == 5: continue                                                                             # a rung gone
        a, b = np.array(at(pa, d)), np.array(at(pb, d))
        if i == 2: S.chain([a, (a + b) / 2 - [0, 0.06, 0], b - [0, 0.02, 0]], 0.016, STEEL)             # one bent under a boot
        else: S.cap(a, b, 0.016, STEEL)
    for x in (7.0, 7.42): S.cap([x, AX + 0.25, 1.92], [x, AX + 0.25, 1.55], 0.02, STEEL)                # stand-offs to the hull

def front_east():
    S.cur = P_FRONT
    def on(a_deg, off): a = np.radians(a_deg); return AX + (R + off) * np.sin(a), (R + off) * np.cos(a)
    # the larger pipe: down over the hull from the tank, along the front, humped over the flange, a valve, down to the deck
    ya, za = on(-27, 0.1); pts = [[2.56, AX + R + 0.45, -0.1]] + [[2.56, *on(a, 0.1)] for a in range(78, -28, -9)]
    pts += [[2.72, ya - 0.03, za], [5.22, ya + 0.01, za], [5.34, ya, za + 0.16], [5.7, ya, za + 0.16], [5.82, ya - 0.01, za], [6.62, ya, za], [6.78, ya - 0.14, za + 0.12], [6.8, YD + 0.3, 1.86], [6.8, YD + 0.02, 1.86]]
    S.chain(pts, 0.072, STEEL)
    S.chain([[3.5, AX + R + 0.6, -0.1], [3.1, AX + R + 0.62, -0.1], [2.7, AX + R + 0.55, -0.1], [2.56, AX + R + 0.45, -0.1]], 0.072, STEEL)
    S.sph([6.2, ya, za], 0.115, DARK); S.cyl([6.2, ya, za], [6.2, ya + 0.02, za + 0.24], 0.03, DARK); handwheel([6.2, ya + 0.02, za + 0.24], [0, 0.1, 1], 0.13)
    for x in (5.22, 5.82, 2.72): S.cyl([x - 0.04, ya, za], [x + 0.04, ya, za], 0.095, DARK)             # couplings
    # the smaller one, to a junction box; cables on from there
    yb, zb = on(-17, 0.07); pts = [[2.44, *on(a, 0.07)] for a in range(60, -18, -9)] + [[2.54, yb - 0.02, zb], [4.42, yb + 0.012, zb]]
    S.chain(pts, 0.045, STEEL)
    S.box([4.62, yb, zb + 0.03], [1, 0, 0], [0, 1, 0], 0.2, 0.15, 0.08, DARK)
    for sx in (-1, 1):
        for sy in (-1, 1): S.sph([4.62 + sx * 0.15, yb + sy * 0.1, zb + 0.11], 0.02, BOLT)
    for dz, dr in ((0.06, 0.07), (0.1, 0.16)):
        S.chain(sag([4.82, yb - 0.05, zb + dz], [6.95, yb + 0.1, zb + 0.2], dr, 10), 0.024, CABLE)
    for x in (2.95, 4.05, 5.05, 6.02): S.box([x + U(-.05, .05), ya + 0.02, za - 0.06], [1, 0, 0], [0, 1, 0], 0.03, 0.11, 0.08, DARK)   # stand-off brackets
    S.cyl([6.7, YD + 0.02, 1.86], [6.9, YD + 0.02, 1.86], 0.11, DARK)

def front_west():
    S.cur = P_FRONT; a = np.radians(-50); y, z = AX + (R + 0.06) * np.sin(a), (R + 0.06) * np.cos(a)
    S.box([-5.35, y - 0.03, z + 0.03], [1, 0, 0], [0, 1, 0.4], 2.85, 0.012, 0.075, DARK)                # a cable tray
    for x in (-8.0, -6.7, -5.1, -3.6, -2.75): S.box([x, y + 0.03, z - 0.02], [1, 0, 0], [0, 1, 0], 0.025, 0.07, 0.07, DARK)
    for i, dz in enumerate((0.03, 0.075, 0.12)):
        xs = np.linspace(-8.15, -2.55, 16); pts = [[x, y + 0.012 + 0.012 * np.sin(x * 2.1 + i * 2), z + dz + 0.01 * np.cos(x * 1.3 + i)] for x in xs]
        if i == 2:                                                                                      # one has slipped its cleats and hangs to the deck
            pts = [p for p in pts if p[0] < -6.9] + sag([-6.9, y, z + dz], [-5.7, y, z + dz], 0.55, 9) + [p for p in pts if p[0] > -5.7]
        S.chain(pts, 0.022, CABLE)

def handrail():
    S.cur = P_RAIL; z = 2.12; r = 0.028
    def run(xs, top=True, mid=True, drop=None):
        for x in xs: S.cyl([x, YD, z], [x, YD + 1.05, z], r, STEEL); S.cyl([x, YD, z], [x, YD + 0.07, z], 0.055, DARK); S.sph([x, YD + 1.05, z], r * 1.15, STEEL)
        for hgt, want in ((1.05, top), (0.55, mid)):
            if not want: continue
            for i in range(len(xs) - 1):
                if drop == (i, hgt): continue
                S.chain(sag([xs[i], YD + hgt, z], [xs[i + 1], YD + hgt, z], U(0.0, 0.02), 5), r * 0.9, STEEL)
    run([-8.9, -7.0, -5.2, -3.5, -2.7], drop=(1, 0.55)); run([2.7, 4.3, 5.9, 6.6], drop=(1, 0.55))
    # the west end: a stanchion knocked over toward the sea, its top rail hanging from the next one
    S.cyl([-10.7, YD, z], [-10.95, YD + 1.0, z + 0.1], r, STEEL); S.cyl([-10.7, YD, z], [-10.7, YD + 0.07, z], 0.055, DARK)
    S.chain([[-8.9, YD + 1.05, z], [-9.3, YD + 0.85, z + 0.02], [-9.75, YD + 0.42, z + 0.03], [-9.95, YD + 0.06, z + 0.03]], r * 0.9, STEEL)

def mast():
    S.cur = P_MAST; x0 = -2.5; y0 = AX + R - 0.03; y1 = Yw(37.72)
    S.cyl([x0, y0 - 0.05, 0], [x0, y0 + 0.05, 0], 0.36, DARK)
    ch = lambda i, y: np.array([x0 + (0.24 - 0.17 * (y - y0) / (y1 - y0)) * np.cos(2.094 * i + 1.57), y, (0.24 - 0.17 * (y - y0) / (y1 - y0)) * np.sin(2.094 * i + 1.57)])
    for i in range(3): S.cap(ch(i, y0), ch(i, y1), 0.03, STEEL)
    ys = np.linspace(y0 + 0.15, y1 - 0.1, 11)
    for j in range(len(ys) - 1):
        for i in range(3):
            S.cap(ch(i, ys[j]), ch((i + 1) % 3, ys[j + 1]), 0.015, STEEL)
            if j % 3 == 0: S.cap(ch(i, ys[j]), ch((i + 1) % 3, ys[j]), 0.015, STEEL)
    ya = Yw(37.1)
    S.cap([x0 - 0.78, ya, 0], [x0 + 0.72, ya + 0.02, 0], 0.03, STEEL)                                   # the cross-arm
    S.cap([x0 - 0.74, ya, 0], [x0 - 0.74, ya + 0.3, 0], 0.016, DARK); S.sph([x0 - 0.74, ya + 0.36, 0], 0.085, RUBBER)   # a hydrophone
    S.box([x0 + 0.62, ya - 0.2, 0.02], [1, 0, 0], [0, 1, 0], 0.12, 0.16, 0.08, DARK)                    # a junction box under the arm
    S.chain([[x0 + 0.62, ya - 0.36, 0.02], [x0 + 0.5, ya - 0.7, 0.1], [x0 + 0.2, ya - 1.2, 0.2], [x0 + 0.12, ya - 2.4, 0.24], [x0 + 0.2, y0 + 0.5, 0.3], [x0 + 0.34, y0 + 0.05, 0.34]], 0.017, CABLE)
    S.cyl([x0, y1 - 0.02, 0], [x0, y1 + 0.03, 0], 0.15, DARK); S.cyl([x0, y1 + 0.03, 0], [x0, y1 + 0.3, 0], 0.1, LAMP)
    lc = np.array([x0, Yw(38.15), 0]); S.spheroid(lc, [0, 1, 0], 0.13, 0.095, LENS)
    for a in (0.3, 2.4, 4.5):                                                                           # the lamp's cage
        d = np.array([np.cos(a), 0, np.sin(a)]); S.chain([lc + d * 0.12 - [0, 0.1, 0], lc + d * 0.13 + [0, 0.05, 0], lc + d * 0.06 + [0, 0.17, 0], lc + [0, 0.19, 0]], 0.011, DARK)
    S.ring(lc - [0, 0.1, 0], [0, 1, 0], 0.125, 0.014, DARK)
    for xe, ze in ((-4.3, 0.3), (-0.95, 0.2)):                                                          # two stays
        S.chain(sag([x0, Yw(36.4), 0], [xe, AX + (R if xe < -2 else 1.75), ze], 0.07, 8), 0.011, CABLE)
    colony([x0 + 0.3, ya + 0.03, 0], [0.1, 1, 0], 0.12, n_wh=2, n_sp=1, size=0.55)

def under_deck():
    S.cur = P_UNDER; yb = YD - 0.6
    # the drum: hung on two straps from the cross beams
    x, z = 6.05, 1.25; yt = yb - 0.28
    S.cyl([x, yt - 1.55, z], [x, yt, z], 0.55, STEEL); S.cyl([x, yt - 0.04, z], [x, yt + 0.05, z], 0.62, DARK)
    S.spheroid([x, yt - 1.55, z], [0, -1, 0], 0.24, 0.55, STEEL, half=True)
    for dy in (-0.42, -1.2): S.cyl([x, yt + dy - 0.035, z], [x, yt + dy + 0.035, z], 0.575, DARK)
    for sx in (-0.42, 0.42): S.box([x + sx, yb - 0.1, z], [1, 0, 0], [0, 1, 0], 0.03, 0.2, 0.1, DARK)
    S.cyl([x + 0.5, yt - 0.9, z], [x + 0.72, yt - 0.9, z], 0.08, DARK)
    S.chain(sag([x + 0.72, yt - 0.9, z], [8.0, yb - 0.02, 1.9], 0.5, 9), 0.03, CABLE)
    colony([x - 0.1, yt - 1.78, z + 0.1], [0, -1, 0.15], 0.2, n_an=3, n_sp=2, hang=[0, -1, 0.05], size=0.85)
    # the sample basket: a wire frame on four hangers, jars in it
    xa, xb, za, zb = 2.05, 3.55, 0.75, 1.75; yt = yb - 0.55; y0 = yt - 0.7
    top = [[xa, yt, za], [xb, yt, za], [xb, yt, zb], [xa, yt, zb]]; bot = [[xa + 0.1, y0, za + 0.06], [xb - 0.1, y0, za + 0.06], [xb - 0.1, y0, zb - 0.06], [xa + 0.1, y0, zb - 0.06]]
    for q in (top, bot):
        for i in range(4): S.cap(q[i], q[(i + 1) % 4], 0.02, STEEL)
    for i in range(4):
        S.cap(top[i], bot[i], 0.018, STEEL); S.cap(top[i], [top[i][0] + (0.12 if i in (0, 3) else -0.12), yb, top[i][2]], 0.011, CABLE)
    for f in (0.25, 0.5, 0.75):
        S.cap([xa + (xb - xa) * f, yt, zb], [xa + 0.1 + (xb - xa - 0.2) * f, y0, zb - 0.06], 0.012, STEEL)
        S.cap([xa + 0.1 + (xb - xa - 0.2) * f, y0, za + 0.06], [xa + 0.1 + (xb - xa - 0.2) * f, y0, zb - 0.06], 0.012, STEEL)
    for xj, h in ((2.5, 0.44), (2.84, 0.36), (3.2, 0.48)):
        S.cyl([xj, y0 + 0.02, 1.2], [xj, y0 + h, 1.2], 0.11, PAINT); S.cyl([xj, y0 + h, 1.2], [xj, y0 + h + 0.06, 1.2], 0.085, DARK)
    # a hook on a line, west of the tower
    S.chain([[-4.3, yb, 1.9], [-4.33, yb - 0.9, 1.92], [-4.27, yb - 1.9, 1.9], [-4.3, yb - 2.5, 1.9]], 0.016, CABLE)
    S.ring([-4.3, yb - 2.66, 1.9], [0, 0, 1], 0.13, 0.03, IRON, arc=(-0.4, 3.9))
    # growth under the near beam, in four places and nowhere else
    for x, sp, na, ns, sz in ((-9.9, 0.55, 7, 4, 1.0), (-4.4, 0.4, 4, 2, 0.8), (1.5, 0.3, 2, 2, 0.65), (9.6, 0.6, 6, 3, 0.95)):
        colony([x, yb - 0.02, 2.2], [0, -1, 0.1], sp, n_an=na, n_sp=ns, hang=[0, -1, 0.04], along=[1, 0, 0], size=sz)

# ------------------------------------------------------------ the tower ----
YAW = np.radians(12)
H_TOP = YD - 0.6 - 0.36 - 0.14
LEV = np.concatenate([[0], np.cumsum([6.3, 5.6, 5.0, 4.6, 4.2, 3.6])]); LEV = LEV / LEV[-1] * H_TOP
CORN = [(1, 1), (1, -1), (-1, -1), (-1, 1)]                 # leg 0 near right, 1 far right, 2 far left, 3 near left
half = lambda y: 3.3 - 1.0 * y / H_TOP
leg = lambda i, y: np.array([CORN[i][0] * half(y), y, CORN[i][1] * half(y)])
def legw(i, y): c, n = np.cos(YAW), np.sin(YAW); p = leg(i, y); return np.array([c * p[0] + n * p[2], p[1], -n * p[0] + c * p[2]])

gY = lambda z, su=0.06: (su + z * s_) / c_          # the ground's height at depth z: seen edge on, as the game's floor is
def footY(i): return gY(legw(i, gY(legw(i, 0)[2]))[2])

def tower():
    S.cur = P_TOWER
    with S.frame(YAW):
        for i in range(4):
            S.cyl(leg(i, footY(i) - 1.4), leg(i, H_TOP), 0.21, STEEL)
            for y in LEV[1:]: S.cyl(leg(i, y - 0.5), leg(i, y + 0.4), 0.245, STEEL, caps=True)          # the cans at the nodes
            S.cyl(leg(i, H_TOP - 0.02), leg(i, H_TOP + 0.06), 0.3, DARK)
        for li, y in enumerate(LEV[1:]):
            for i in range(4): S.cyl(leg(i, y), leg((i + 1) % 4, y), 0.135 if li == 5 else 0.1, STEEL)
            if li in (1, 3): S.cyl(leg(0, y), leg(2, y), 0.075, STEEL)                                  # a plan diagonal
        for b in range(6):
            for f in range(4):
                a, bb = f, (f + 1) % 4
                if b < 2:
                    S.cyl(leg(a, LEV[b]), leg(bb, LEV[b + 1]), 0.085, STEEL); S.cyl(leg(bb, LEV[b]), leg(a, LEV[b + 1]), 0.085, STEEL)
                    m = (leg(a, LEV[b]) + leg(bb, LEV[b + 1])) / 2; d = unit(leg(bb, LEV[b + 1]) - leg(a, LEV[b])); S.cyl(m - d * 0.3, m + d * 0.3, 0.11, STEEL)
                elif (b + f) % 2: S.cyl(leg(a, LEV[b]), leg(bb, LEV[b + 1]), 0.08, STEEL)
                else: S.cyl(leg(bb, LEV[b]), leg(a, LEV[b + 1]), 0.08, STEEL)
        # the feet: a pile sleeve, a mudmat, raking gussets
        S.cur = P_FOOT
        for i in range(4):
            c0 = leg(i, footY(i)); S.cyl(c0 + [0, -1.4, 0], c0 + [0, 1.0, 0], 0.34, DARK); S.cyl(c0 + [0, 0.98, 0], c0 + [0, 1.06, 0], 0.4, STEEL)
            S.box(c0 + [0, 0.02, 0], [1, 0, 0], [0, 1, 0], 1.0, 0.06, 1.0, DARK)
            for a in np.radians([0, 90, 180, 270]):
                d = np.array([np.cos(a), 0, np.sin(a)]); p0, p1 = c0 + d * 0.3 + [0, 0.9, 0], c0 + d * 0.92 + [0, 0.1, 0]
                S.box((p0 + p1) / 2, p1 - p0, np.cross(p1 - p0, np.cross(d, [0, 1, 0])), np.linalg.norm(p1 - p0) / 2, 0.17, 0.02, STEEL)
        S.cur = P_TOWER
        # anodes on stand-offs, some eaten to lumps
        for i, b, side in ((0, 0, 1), (0, 2, 1), (3, 1, -1), (3, 3, -1), (0, 4, 1), (1, 1, 1), (2, 2, -1), (3, 0, -1)):
            y = (LEV[b] + LEV[b + 1]) / 2 + U(-0.8, 0.8); p = leg(i, y) + [side * 0.36, 0, 0.1]
            for dy in (-0.3, 0.3): S.cyl(leg(i, y + dy), p + [0, dy, 0], 0.025, DARK)
            if U(0, 1) < 0.6: S.box(p, [0.04 * side, 1, 0], [1, 0, 0], 0.42, 0.06, 0.055, ANODE)
            else:
                for k in range(5): S.spheroid(p + [U(-.02, .02), U(-0.36, 0.36), U(-.02, .02)], [0, 1, 0], U(0.09, 0.16), U(0.04, 0.07), ANODE)
        # growth in colonies: thick at some nodes and along some braces, bare steel between; more of it low down
        colony(leg(0, LEV[1]) + [0.2, -0.15, 0.2], [0.6, -0.4, 0.6], 0.42, n_an=8, n_sp=5, n_wh=2)
        colony(leg(3, LEV[2]) + [0.6, -0.1, 0.2], [0, -1, 0.3], 0.7, n_an=9, n_sp=4, hang=[0, -1, 0.05], along=[1, 0, 0], size=1.05)
        colony(leg(0, LEV[3]) + [0.25, 0.1, 0.1], [0.8, 0.3, 0.4], 0.3, n_wh=8, n_sp=4, n_an=3, size=1.0)
        colony(leg(3, LEV[4]) + [-0.2, 0, 0.2], [-0.6, 0.2, 0.7], 0.3, n_sp=4, n_an=5, size=0.85)
        colony(leg(1, LEV[2]) + [-0.2, -0.1, 0.2], [-0.3, -0.6, 0.7], 0.4, n_an=6, n_sp=3, n_wh=3)
        colony(leg(2, LEV[3]) + [0.2, 0, 0.25], [0.3, 0.2, 0.9], 0.3, n_wh=5, n_sp=3, n_an=2, size=0.9)
        colony(leg(2, LEV[1]) + [0.3, -0.1, 0.25], [0.2, -0.5, 0.8], 0.4, n_an=5, n_sp=3)
        colony((leg(3, LEV[1]) + leg(0, LEV[1])) / 2 + [-0.9, -0.1, 0], [0, -1, 0.2], 0.75, n_an=8, n_sp=3, hang=[0, -1, 0.05], along=[1, 0, 0], size=0.95)
        colony((leg(3, LEV[0]) + leg(0, LEV[1])) / 2 + [0, 0, 0.12], [0, 0.2, 1], 0.3, n_sp=6, n_an=3, size=1.0)
        colony(leg(0, LEV[5]) + [-0.6, -0.12, 0], [0, -1, 0.2], 0.4, n_an=5, n_sp=2, hang=[0, -1, 0.05], along=[1, 0, 0], size=0.75)
        colony(leg(3, footY(3) + 1.2) + [0.1, 0.05, 0.3], [0.2, 0.8, 0.5], 0.3, n_an=5, n_sp=4, n_wh=2, size=0.95)
        colony(leg(3, (LEV[0] + LEV[1]) * 0.55) + [0.05, 0, 0.22], [0.1, 0.1, 1], 0.5, n_an=6, n_sp=5, n_wh=3, along=[0, 1, 0], size=0.9)
        colony(leg(0, (LEV[1] + LEV[2]) * 0.5) + [0, 0, 0.22], [0.2, 0.1, 1], 0.45, n_sp=5, n_wh=4, n_an=2, along=[0, 1, 0], size=0.85)
        colony(leg(0, (LEV[3] + LEV[4]) * 0.52) + [-0.1, 0, 0.2], [-0.5, 0.2, 0.8], 0.3, n_an=4, n_sp=3, size=0.8)
    # a rope somebody tied round a brace and cut: a turn, a bight hanging, a frayed end
    a_, b_ = legw(3, LEV[3]) + [0.9, 0.0, -0.1], legw(3, LEV[3]) + [2.6, -0.05, -0.55]
    S.chain(sag(a_ + [0, 0.12, 0.1], b_ + [0, 0.12, 0.1], 1.3, 12) + [b_ + [0.1, -0.5, 0.1], b_ + [0.16, -1.5, 0.12], b_ + [0.1, -2.3, 0.1]], 0.026, CABLE)
    for p_ in (a_, b_): S.ring(p_, [1, 0, -0.3], 0.13, 0.03, CABLE)
    # the cap: two girders across the top frame carry the deck beams; four long knees out to the deck's ends
    for x in (-1.9, 1.9): S.box([x, YD - 0.6 - 0.18, 0], [1, 0, 0], [0, 1, 0], 0.13, 0.18, 2.75, DARK)
    for i, xe, ze in ((0, 7.6, 2.2), (3, -7.6, 2.2), (1, 7.6, -2.2), (2, -7.6, -2.2)):
        S.cyl(legw(i, LEV[5]), [xe, YD - 0.62, ze], 0.1, STEEL); S.box([xe, YD - 0.66, ze], [1, 0, 0], [0, 1, 0], 0.28, 0.04, 0.16, DARK)
    # the riser and its cable up the near right leg, clamped as it goes
    off = np.array([0.34, 0, 0.3]); ys = np.linspace(0.9, H_TOP - 0.3, 14)
    S.chain([legw(0, 0.5) + off + [0.5, -0.4, 0.3], legw(0, 0.5) + off + [0.12, 0.1, 0.08]] + [legw(0, y) + off + [0.012 * np.sin(y * 1.7), 0, 0] for y in ys] + [legw(0, H_TOP) + off + [0.4, 0.3, -0.1], [4.6, YD - 0.7, 1.6], [5.5, YD - 0.75, 1.3]], 0.07, STEEL)
    S.chain([legw(0, y) + off + [0.13 + 0.02 * np.sin(y * 2.3), 0, 0.04] for y in np.linspace(0.6, H_TOP - 0.2, 30)], 0.028, CABLE)
    for y in ys[1::2]:
        S.cyl(legw(0, y - 0.07), legw(0, y + 0.07), 0.25, DARK); S.box(legw(0, y) + off * 0.6, off, [0, 1, 0], 0.26, 0.06, 0.05, DARK); S.cyl(legw(0, y) + off - [0, 0.06, 0], legw(0, y) + off + [0, 0.06, 0], 0.095, DARK)

def guys_and_feet():
    S.cur = P_GUY
    for xa, za, xe, ye, ze, yaw, big in ((8.6, 2.2, 15.3, 1.0, 1.5, 0.14, 1), (-8.6, 2.2, -15.2, 1.0, 1.7, -0.2, 1), (8.6, -2.2, 13.3, 0.85, -2.7, -0.3, 0), (-8.6, -2.2, -12.9, 0.85, -2.5, 0.25, 0)):
        g0 = gY(ze); p0 = np.array([xa, YD - 0.45, za]); p1 = np.array([xe, g0 + ye + 0.42, ze]); pts = sag(p0, p1, 1.1, 26)
        S.chain(pts, 0.03, CABLE)
        d = unit(pts[-3] - pts[-2]); S.cyl(pts[-3] + d * 0.5, pts[-3] + d * 1.15, 0.062, DARK); S.sph(pts[-3] + d * 0.5, 0.075, DARK); S.sph(pts[-3] + d * 1.15, 0.075, DARK)   # the bottle screw
        S.ring(p1 - [0, 0.1, 0], [0, 0, 1], 0.17, 0.045, IRON); S.ring(p1 + [0, 0.12, 0], [1, 0, 0], 0.11, 0.035, IRON)                       # the eye in the block, the shackle
        S.box([p0[0], YD - 0.5, za], [1, 0, 0], [0, 1, 0], 0.2, 0.14, 0.03, DARK)
        with S.frame(yaw, [xe, g0, ze]):
            S.cur = P_FOOT; hw_ = 1.05 if big else 0.85; tl = U(-0.05, 0.05)
            S.box([0, ye / 2 - 0.9, 0], [1, tl, 0], [-tl, 1, 0.03], hw_, ye / 2 + 0.9, 0.78, CONC)                # the clump: cast in two lifts, settled a little off true
            S.box([0.04, ye * 0.3 - 0.9, 0.02], [1, tl, 0], [-tl, 1, 0.03], hw_ + 0.035, ye * 0.3 + 0.9, 0.81, CONC)
            S.box([0, ye + 0.03, 0], [1, tl, 0], [-tl, 1, 0.03], 0.3, 0.05, 0.3, DARK)                             # the plate its eye is welded to
            colony([-0.45 if xe > 0 else 0.45, ye + 0.0, 0.25], [0, 1, 0.1], 0.3, n_an=4 if big else 2, n_sp=3, size=0.95 if big else 0.8)
            S.cur = P_GUY
        for f, n in ((0.38, 4), (0.71, 5)):                                                                                                     # tufts hanging off the wire
            if big or f < 0.5:
                at = pts[int(f * 25)]; S.cur = P_BIO
                for k in range(n + 4): whip(at + [U(-.4, .4), 0, 0], [U(-.12, .12), -1, U(-.1, .1)], U(0.2, 0.75) * (1 if k % 3 else 0.5), 0.02)
                COLONIES.append((at, 0.6)); S.cur = P_GUY
    S.cur = P_FOOT
    # a spare clump, broken, lying by the west block
    with S.frame(-0.5, [-13.5, gY(1.3), 1.3]): S.box([0, 0.0, 0], [1, 0.3, 0], [-0.3, 1, 0], 0.7, 0.42, 0.5, CONC)
    # the instrument lander between the feet
    x, z = -0.5, 1.1; LG = gY(z)
    with S.frame(0.0, [0, LG, 0]): lander(x, z)
    for (dx, dy, dz, tw) in ((0, 0.06, 0, 0.05), (0.62, 0.06, 0.05, -0.1), (0.3, 0.24, 0.02, 0.2)):                     # ballast pigs, stacked and forgotten
        with S.frame(tw, [2.3 + dx, gY(1.5) + dy, 1.5 + dz]): S.box([0, 0, 0], [1, 0, 0], [0, 1, 0], 0.27, 0.085, 0.11, IRON)

def lander(x, z):
    for zz in (z - 0.55, z + 0.55): S.cap([x - 1.1, 0.12, zz], [x + 1.15, 0.12, zz], 0.07, STEEL); S.cap([x + 1.15, 0.12, zz], [x + 1.4, 0.3, zz], 0.07, STEEL)
    for xx in (x - 0.8, x + 0.8): S.cap([xx, 0.14, z - 0.55], [xx, 0.14, z + 0.55], 0.05, STEEL)
    S.cyl([x, 0.18, z], [x, 1.0, z], 0.62, STEEL); S.cyl([x, 0.98, z], [x, 1.07, z], 0.71, DARK)
    for k in range(14): a = 0.2 + k * 0.4488; S.sph([x + 0.655 * np.cos(a), 1.08, z + 0.655 * np.sin(a)], 0.035, BOLT)
    S.spheroid([x, 1.07, z], [0, 1, 0], 0.36, 0.6, STEEL, half=True)
    S.ring([x, 1.5, z], [0, 0, 1], 0.1, 0.03, IRON)
    for yy in (0.4, 0.75): S.cyl([x, yy - 0.03, z], [x, yy + 0.03, z], 0.64, DARK)
    S.cyl([x + 0.82, 0.2, z + 0.2], [x + 0.82, 1.35, z + 0.2], 0.045, DARK); S.cyl([x + 0.82, 1.35, z + 0.2], [x + 0.82, 1.6, z + 0.2], 0.075, RUBBER)   # its transponder
    S.cap([x + 0.6, 0.5, z + 0.1], [x + 0.82, 0.5, z + 0.2], 0.03, DARK)
    r0 = legw(0, 0.5) + [0.84, -0.9 - gY(z), 0.6]
    S.chain([[x + 0.6, 0.6, z + 0.25], [x + 0.95, 0.2, z + 0.5], [x + 1.6, 0.06, z + 0.75], [x + 2.4, 0.07, z + 0.4], [x + 3.2, 0.05, z + 0.7], r0 + [-0.5, 0.42, 0.2], r0 + [0, 0.45, 0]], 0.035, CABLE)
    colony([x - 0.25, 1.3, z + 0.3], [-0.3, 0.7, 0.6], 0.2, n_an=3, n_sp=2, size=0.8)

# ---------------------------------------------------------------- build ----
ZV0 = S.V([0, AX, 0])[2]
deck()
module(-1, P_HULLW, [-5.6], [], [-7.2, -4.0])
module(1, P_HULLE, [5.5], [], [3.9, 7.72])
for x in (-8, -6.4, -4.8, -3.2, 3.1, 4.7, 6.3): porthole(x)
sphere(); roof_west(); roof_east(); ladder(); front_east(); front_west(); handrail(); mast(); under_deck(); tower(); guys_and_feet()
print('solids laid', S.W, 'x', S.H)

# ================================================================ painting ====
H, W, k = S.H, S.W, S.k
mat, part, depth = S.mat, S.part, S.depth
hit = mat >= 0
XS = (X0 + (np.arange(W) + 0.5) / k).astype(np.float32)[None, :]; YS = (Y1 - (np.arange(H) + 0.5) / k).astype(np.float32)[:, None]
N = lambda sig: noise((H, W), sig, rng)
n_big, n_mid, n_fine, n_pit = N(k * 0.5), N(k * 0.13), N(k * 0.04), N(max(0.8, k * 0.011))
n_mid2 = N(k * 0.2)
isin = lambda *ms: np.isin(mat, ms)
steelish = isin(STEEL, DARK, BOLT, IRON, LAMP); bio = isin(B_BONE, B_COL, B_SPG, B_SPG2, B_WHIP)
hull = np.isin(part, (P_HULLW, P_HULLE, P_SPH)) & (mat == STEEL)
UPV = np.array([0, c_, s_], np.float32)                                        # the world's up, seen from the camera
contact_occ, dz = contact(depth, hit, k, 0.14, 0.35)
slope = np.sqrt(np.clip(1 - S.nrm[..., 2] ** 2, 0, 1)) / np.maximum(S.nrm[..., 2], 0.08)            # how fast a surface falls away from the eye: a deck seen edge on is not in shade
contact_occ = np.clip(contact_occ - slope * 0.07 / 0.35, 0, 1) * np.clip((S.nrm[..., 2] - 0.2) / 0.3, 0, 1)

ALB = {STEEL: (0.43, 0.415, 0.38), DARK: (0.27, 0.268, 0.255), RUBBER: (0.07, 0.07, 0.07), BOLT: (0.5, 0.485, 0.44), GLASS: (0.06, 0.075, 0.08), PAINT: (0.66, 0.65, 0.6),
       CONC: (0.47, 0.46, 0.43), SILT: (0.40, 0.41, 0.39), CABLE: (0.13, 0.13, 0.125), ANODE: (0.62, 0.62, 0.6), B_BONE: (0.72, 0.69, 0.62), B_COL: (0.5, 0.42, 0.36),
       B_SPG: (0.47, 0.43, 0.37), B_SPG2: (0.36, 0.3, 0.27), B_WHIP: (0.74, 0.62, 0.52), LAMP: (0.24, 0.235, 0.22), LENS: (0.5, 0.56, 0.56), IRON: (0.2, 0.19, 0.18)}
alb = np.zeros((H, W, 3), np.float32)
for m_, v in ALB.items(): alb[mat == m_] = v
mix = lambda a, col, w: a * (1 - w[..., None]) + np.asarray(col, np.float32) * w[..., None]

# the hulls were painted once: a pale grey coat, flaked off in ragged areas down to dark steel, a rust lip round each flake
coat = np.clip((n_mid2 * 0.8 + n_big * 0.8 + n_fine * 0.12 + 0.62) * 6, 0, 1) * hull
alb = mix(alb, (0.53, 0.525, 0.49), coat * 0.85)
lip = np.clip(1 - np.abs(coat - 0.5) * 2.2, 0, 1) * hull
# the gas bottles' white: mostly there, scabbed
scab = np.clip((n_mid2 * 0.9 + n_fine * 0.5 - 0.75) * 4, 0, 1) * (mat == PAINT)
alb = mix(alb, (0.36, 0.3, 0.25), scab * 0.85)
# the name, stencilled long ago on the west module (the world's own lettering keeps its capitals), worn through
def stencil(text, x_m, su_m, cap_m):
    from fontTools.ttLib import TTFont
    f = TTFont('assets/fonts/alegreya-sc-latin-700-normal.woff2'); f.flavor = None; buf = io.BytesIO(); f.save(buf); buf.seek(0)
    font = ImageFont.truetype(buf, int(cap_m * k * 1.45)); im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    x = (x_m - X0) * k
    for ch in text:                                                           # set letter by letter, a little spaced
        d.text((x, (Y1 - su_m) * k), ch, font=font, fill=255, anchor='ls'); x += d.textlength(ch, font=font) + cap_m * k * 0.1
    return np.asarray(im, np.float32) / 255
name = ndimage.gaussian_filter(stencil('STATION 7', -8.5, 30.96, 0.5), 0.6 * SS)
name *= np.clip((n_mid * 0.55 + n_fine * 0.45 + 1.15) * 2.2, 0.25, 1) * (part == P_HULLW) * (mat == STEEL)
alb = mix(alb, (0.8, 0.78, 0.71), name * 0.82)

# plain mottle on everything made
mott = 1 + 0.07 * n_big + 0.05 * n_mid + 0.035 * n_pit
alb = np.where((~bio)[..., None], alb * mott[..., None], alb * (1 + 0.1 * n_fine + 0.06 * n_mid)[..., None])

# ---- rust: a few big flaked areas, specks in drifts, weeping under fittings, gathered where parts meet ----
ZONES = [(-7.4, 33.0, 1.3, 0.6), (4.2, 32.9, 1.1, 0.5), (0.9, 30.5, 0.9, 0.6), (8.6, 31.2, 0.8, 0.9), (-2.3, 32.4, 0.5, 0.9), (-9.6, 29.35, 1.4, 0.4), (3.4, 29.3, 1.6, 0.35),
         (2.9, 19.5, 0.5, 2.2), (-2.4, 9.0, 0.5, 2.6), (-3.6, 22.5, 0.5, 1.5), (3.6, 4.0, 0.5, 1.8), (6.0, 27.6, 0.7, 0.7), (-0.5, 0.75, 0.8, 0.4), (5.0, 34.2, 0.9, 0.4), (-7.0, 34.1, 1.3, 0.35)]
zone = np.zeros((H, W), np.float32)
for zx, zy, rx, ry in ZONES:
    d2 = ((XS - zx) / rx) ** 2 + ((YS - zy) / ry) ** 2; zone = np.maximum(zone, np.clip(1 - d2, 0, 1))
flake = np.clip((zone * 1.5 + n_mid * 0.5 + n_fine * 0.3 - 0.95) * 3.5, 0, 1) * steelish
speck = np.clip((n_pit * 0.5 + n_fine * 0.75 - 1.85) * 5, 0, 1) * np.clip(n_big * 0.9 + 0.1, 0, 1) * steelish
crev = contact_occ * np.clip(n_mid * 0.6 + n_fine * 0.3 + 0.25, 0, 1) * steelish
weep = np.zeros((H, W), np.float32)
def weeps(points, lmin, lmax, wd, chance=1.0):
    for (x, su) in points:
        if U(0, 1) > chance: continue
        ix, iy = int((x - X0) * k), int((Y1 - su) * k)
        if not (0 <= ix < W and 0 <= iy < H): continue
        ln = int(U(lmin, lmax) * k); w = max(1, int(wd * k * U(0.6, 1.3))); src = part[min(H - 1, iy + 2), ix]
        y1 = min(H, iy + ln); col = np.linspace(1, 0, y1 - iy) ** 1.4
        seg = weep[iy:y1, max(0, ix - w):ix + w + 1]; seg += col[:, None] * (part[iy:y1, max(0, ix - w):ix + w + 1] == src)
weeps([(x + dx, 31.9 + 0.25 - 0.4) for x in (-8, -6.4, -4.8, -3.2, 3.1, 4.7, 6.3) for dx in (-0.12, 0.1)], 0.3, 1.0, 0.03, 0.55)
weeps([(x, 31.9 - 1.55) for x in (-1.25, -0.6, 0.3, 1.0)], 0.2, 0.5, 0.04, 0.8)
weeps([(sg * x + dx, 31.9 - 0.3) for sg, x in ((-1, 5.6), (1, 5.5), (-1, 2.3), (1, 2.3)) for dx in (-0.12, 0.12)], 0.4, 1.0, 0.035, 0.75)
weeps([(x, 29.05) for x in np.arange(-10.6, 10.8, 0.9)], 0.0, 0.1, 0.05, 0.3)
weep = ndimage.gaussian_filter(weep, (k * 0.02, k * 0.012)) * (0.55 + 0.45 * np.clip(n_mid, -1, 1)) * steelish
rust = np.clip(flake + speck * 0.9 + crev * 0.45 + weep * 0.6 + lip * 0.4 * np.clip(n_fine + 0.4, 0, 1), 0, 1)
alb = mix(alb, (0.38, 0.215, 0.12), np.clip(rust * 1.25, 0, 0.92))
alb = mix(alb, (0.17, 0.1, 0.07), np.clip((flake - 0.55) * 1.8, 0, 0.8) * np.clip(n_fine * 0.7 + 0.5, 0, 1))      # the pits at a flake's heart
alb = mix(alb, (0.24, 0.2, 0.17), (mat == ANODE) * np.clip(n_fine * 0.6 + n_pit * 0.5, 0, 0.6))

# ---- a pale crust (tube worms, barnacles, bryozoans) only round the colonies; a brown film on what faces down ----
crz = np.zeros((H, W), np.float32)
for p, rad in COLONIES:
    v = S.P @ p; d2 = ((XS - v[0]) / rad) ** 2 + ((YS - v[1]) / rad) ** 2; crz = np.maximum(crz, np.clip(1 - d2, 0, 1))
crust = np.clip((crz * (1.15 + n_pit * 0.5 + n_fine * 0.7) - 0.85) * 4, 0, 1) * hit * (~bio) * (mat != GLASS)
alb = mix(alb, (0.7, 0.68, 0.6), crust * 0.75)
upw = S.nrm @ UPV
film = np.clip(-upw - 0.25, 0, 1) * np.clip(n_mid * 0.7 + 0.6, 0, 1) * (~bio) * hit
alb = mix(alb, (0.27, 0.235, 0.2), film * 0.45)

# ---- relief: dents and pitting, flakes sunk into the coat, lumps on the grown things ----
hgt = np.zeros((H, W), np.float32)
hgt += np.where(hull, n_big * 2.2 + n_mid * 0.5 - coat * 0.35, 0) + np.where(steelish & ~hull, n_mid * 0.6 + n_fine * 0.2, 0)
hgt += -flake * 1.6 + speck * 0.4 + crust * 0.7
hgt += np.where(mat == CONC, n_mid * 2.0 + n_fine * 1.2 + n_pit * 0.5, 0) + np.where(mat == SILT, n_big * 5 + n_mid2 * 2.2 + n_fine * 0.4, 0)
hgt += np.where(bio, n_fine * 1.1 + n_pit * 0.2, 0) + np.where(mat == ANODE, n_fine * 1.5 + n_pit * 0.8, 0) + np.where(mat == PAINT, -scab * 0.8 + n_mid * 0.3, 0)
nrm = bump(S.nrm, ndimage.gaussian_filter(hgt, 0.5 * k / 48), 0.6 * k / 96)

# ---- silt on whatever faces up ----
upw2 = nrm @ UPV
silt = np.clip((upw - 0.5) * 2.4, 0, 1) * (0.5 + 0.5 * np.clip(n_mid + 0.3 * n_fine, -1, 1)) * hit * (~bio) * ~isin(GLASS, LENS, SILT)
alb = mix(alb, (0.5, 0.5, 0.46), silt * 0.55)

# ---- light: the collar's own (from the upper left and a little in front), a cold fill, shade cast and gathered ----
Ld = unit([-0.5, 0.62, 0.6]).astype(np.float32); Hh = unit(Ld + np.array([0, 0, 1])).astype(np.float32)
dif = np.clip(nrm @ Ld, 0, 1); wrap = np.clip((nrm @ Ld) * 0.6 + 0.4, 0, 1)
dif = np.where(bio | (mat == SILT), wrap, dif)
spec = np.clip(nrm @ Hh, 0, 1) ** 26 * np.where(steelish | (mat == PAINT), 0.05, 0.0) + np.clip(nrm @ Hh, 0, 1) ** 40 * np.where(isin(GLASS, LENS), 0.35, 0)
shadow = cast_shadow(np.where(hit, depth, -1e9).astype(np.float32), Ld, k, reach=4.5, steps=36, red=2 if SS > 1 else 1)
print('shadows cast')
occ = contact_occ * 0.6
AMB = np.array([0.2, 0.24, 0.28], np.float32)
fill = np.clip(nrm[..., 2], 0, 1) * 0.3 + np.clip(upw2, 0, 1) * 0.1
lightk = (0.98 * dif * (1 - 0.82 * shadow) + fill)[..., None] + AMB
col = alb * lightk * (1 - occ[..., None]) + spec[..., None]
col = np.where((mat == GLASS)[..., None], np.array([0.05, 0.075, 0.085], np.float32) * (0.6 + 0.8 * dif[..., None]) + spec[..., None], col)
col = np.where((mat == LENS)[..., None], np.array([0.42, 0.5, 0.5], np.float32) * (0.5 + 0.5 * dif[..., None]) + spec[..., None], col)
# rubbed bare where a made edge turns (not on grown things), and a darker line where one part stands before another
g0 = np.gradient(S.nrm[..., 0]); g1 = np.gradient(S.nrm[..., 1])
turn = np.clip((np.abs(g0[0]) + np.abs(g0[1]) + np.abs(g1[0]) + np.abs(g1[1])) * (k / 96) - 0.5, 0, 1)
step = np.clip((ndimage.maximum_filter(dz, size=3) - dz - slope * 1.6 / k) / 0.12, 0, 1) * hit
col = col * (1 + 0.22 * (turn * (step < 0.2) * steelish * np.clip(n_fine + 0.6, 0, 1))[..., None])
col = col * (1 - 0.42 * step[..., None])
# matched to the collar's steel in the water
col = col * np.array([0.74, 0.77, 0.74], np.float32) + np.array([0.035, 0.045, 0.04], np.float32)
# the far side sinks into the water: fog by how far back a thing stands
Zw = c_ * depth - s_ * YS
fog = np.clip((0.6 - Zw) / 4.2, 0, 1) * 0.5 * hit
col = mix(col, (0.1, 0.155, 0.2), fog)

alpha = hit.astype(np.float32)
img = np.dstack([np.clip(col, 0, 1) * alpha[..., None], alpha]).astype(np.float32)             # premultiplied
if not PREVIEW:
    wr = np.random.default_rng(5); img = warp(img, 1.5 * SS / 2, k * 0.75, wr); img = warp(img, 0.65 * SS / 2, k * 0.17, wr)
if SS > 1: img = img.reshape(H // SS, SS, W // SS, SS, 4).mean(axis=(1, 3))
a = np.clip(img[..., 3:4], 1e-4, 1); out = np.dstack([np.clip(img[..., :3] / a, 0, 1), np.clip(img[..., 3], 0, 1)])
im = Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')
dst = sys.argv[sys.argv.index('preview') + 1] if PREVIEW and len(sys.argv) > sys.argv.index('preview') + 1 else 'assets/station/station.webp'
im.save(dst, quality=92, method=6) if dst.endswith('.webp') else im.save(dst)
lv = S.V([-2.5, Yw(38.15), 0])
print(f'{dst} {im.size}: box x {X0}..{X1}, up {Y0}..{Y1} m from the foot, {PPM} px/m; the mast lamp at ({lv[0]:.2f}, {lv[1]:.2f})')
