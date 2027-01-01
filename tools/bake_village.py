# (10.11.1, the sheet of old-style assets; owner: "elevate them to the level of daves haul") The island's three huts
# and the Listener's tent, modelled as solids and baked with the Haul's ray-caster (through tools/bake_bell_cage.py's
# View), seen from a little above. Each hut is its own: boards of uneven width nailed upright, each its own weathered
# tone; corrugated sheet roofs seen from the eave side, sheets of different ages overlapping, the eave's edge uneven;
# stilts that run 0.7 m below the ground line (the game cuts the picture off at the real sand, origins.js).
# Left: the net shed (a net and floats hung on its wall). Middle: June's (a slate-blue door, a lit bone window, a
# stovepipe, an oar, steps). Right: the low hut patched with tin, stones holding its roof down. A drying line between.
# The tent: an A of patched canvas on a ridge pole over crossed poles, guyed to pegs, its flap tied back on a lamp.
# The pictures are the sizes their painters' were (js/origins_art.js VILLAGE 9.4 x 5.0 m, ground 4.3 m down, the huts
# on the footprints the game shades under; TENT 3.4 x 2.7 m, its foot at the bottom); the bake prints ridge3 and peak.
# References: none could be fetched (Wikimedia Commons refuses requests from here): from memory of board-and-tin
# fishing huts on posts and a canvas ridge tent; to be checked against photographs.
#   python3 tools/bake_village.py [--preview out.png]   -> assets/isle/village.webp, tent.webp
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
import bake_bell_cage as BC
from bake_bell_cage import View, render, mat, MATS, unit, UP, AX, FR
M = lambda n: MATS[n]['id']
BRD = [mat('v_brd%d' % i, c, spec=0.0, bump=0.35, silt=0.0) for i, c in enumerate([(0.40, 0.37, 0.31), (0.33, 0.31, 0.27), (0.46, 0.43, 0.37), (0.29, 0.28, 0.25), (0.38, 0.33, 0.27)])]
TIN = [mat('v_tin%d' % i, c, rust=r, spec=0.10, bump=0.3, silt=0.0) for i, (c, r) in enumerate([((0.44, 0.45, 0.44), 0.5), ((0.36, 0.36, 0.35), 0.9), ((0.42, 0.31, 0.25), 1.0), ((0.50, 0.50, 0.48), 0.25)])]
DOORB = mat('v_door', (0.15, 0.2, 0.245), spec=0.03, bump=0.4, silt=0.0)          # June's door: slate blue, worn
WIN = mat('v_win', (0.86, 0.82, 0.68), spec=0.1, silt=0.0, emit=0.95)            # a lit window: bone
DARK = mat('v_dark', (0.03, 0.03, 0.03), spec=0.0, silt=0.0)
CANV = mat('v_canvas', (0.62, 0.58, 0.47), spec=0.0, bump=0.25, silt=0.0); CANV2 = mat('v_canvas2', (0.52, 0.5, 0.42), spec=0.0, bump=0.25, silt=0.0)
GLOW = mat('v_glow', (0.95, 0.66, 0.34), spec=0.0, silt=0.0, emit=0.9)            # the lamp inside the tent (owner: its amber is fine)
STONE = mat('v_stone', (0.42, 0.41, 0.38), spec=0.0, bump=0.8, silt=0.0)
CLOTH = [mat('v_cl%d' % i, c, spec=0.0, silt=0.0) for i, c in enumerate([(0.56, 0.54, 0.47), (0.40, 0.29, 0.25), (0.45, 0.48, 0.46)])]
BC.BYID = {v['id']: v for v in MATS.values()}
PITCH = np.radians(9)

def hut(S, cx, w, fl, wh, dep, rise, tins, seed, door=None, lean=0.0):
    rg = np.random.default_rng(seed); x0, x1 = cx - w / 2, cx + w / 2
    for px in np.linspace(x0 + 0.12, x1 - 0.12, 3 if w < 2.4 else 4):                                              # stilts, none quite upright, and a brace
        for pz in (-0.12, -dep + 0.15): S.rod((px + rg.uniform(-0.04, 0.04), -0.75, pz), (px, fl, pz), 0.065, M('timber'), var=rg.uniform(-0.2, 0.2))
    S.rod((x0 + 0.14, 0.05, -0.1), (x0 + w * 0.42, fl - 0.05, -0.1), 0.035, M('timber'), var=-0.1)
    S.box((cx, fl, -dep / 2 + 0.08), (w / 2 + 0.1, 0.05, dep / 2 + 0.16), M('timber'), bev=0.02, var=-0.1, warp=0.3)      # the floor's edge beam and its lip of deck
    S.box((cx, fl + wh / 2, -dep / 2), (w / 2 - 0.03, wh / 2, dep / 2 - 0.03), DARK, bev=0.0)                            # what is behind the boards
    px = x0
    while px < x1 - 0.02:                                                                                            # boards nailed upright
        bw = min(x1 - px, rg.uniform(0.11, 0.2)); top = fl + wh + rise * 0.25 - (rg.uniform(0, 0.06) if rg.random() < 0.25 else 0)
        if not (door and door[0] - 0.02 < px + bw / 2 < door[1] + 0.02) and not (rg.random() < 0.04):
            S.box((px + bw / 2, (fl + top) / 2, rg.uniform(-0.006, 0.006)), (bw / 2 - 0.004, (top - fl) / 2, 0.014), BRD[int(rg.integers(0, len(BRD)))], R=BH.rot(roll=lean + rg.normal(0, 0.006)), bev=0.006, var=rg.uniform(-0.3, 0.3), warp=0.3)
        px += bw
    yr, ye, zr, ze = fl + wh + rise, fl + wh - 0.08, -dep * 0.55, 0.34                                               # the roof: corrugated sheets from ridge to eave
    xs = np.arange(x0 - 0.22, x1 + 0.22, 0.085); k = 0; sheet = 0; nxt = 0
    for i, xx in enumerate(xs):
        if i >= nxt: sheet = tins[int(rg.integers(0, len(tins)))]; k = rg.uniform(-0.05, 0.09); v = rg.uniform(-0.25, 0.2); nxt = i + int(rg.integers(7, 11))
        t = 1.0 + k; S.rod((xx, yr, zr), (xx, yr + (ye - yr) * t, zr + (ze - zr) * t), 0.05, sheet, var=v + rg.uniform(-0.04, 0.04), warp=0.1)
    S.rod((x0 - 0.25, yr + 0.03, zr), (x1 + 0.25, yr + 0.03, zr), 0.06, tins[0], var=-0.2)                           # the ridge capping
    return dict(x0=x0, x1=x1, yr=yr, ye=ye, zr=zr, ze=ze, fl=fl, rg=rg)

def door_of(S, xa, xb, fl, h, m, brace=True):
    n = 3; bw = (xb - xa) / n
    for i in range(n): S.box((xa + bw * (i + 0.5), fl + h / 2, 0.012), (bw / 2 - 0.006, h / 2, 0.016), m, bev=0.006, var=0.12 * (i - 1))
    if brace:
        for yy in (0.2, 0.8): S.box(((xa + xb) / 2, fl + h * yy, 0.034), ((xb - xa) / 2 - 0.02, 0.045, 0.012), m, bev=0.006, var=-0.15)
        S.rod((xa + 0.05, fl + h * 0.24, 0.036), (xb - 0.05, fl + h * 0.76, 0.036), 0.03, m, var=-0.2)
    S.sphere((xb - 0.09, fl + h * 0.5, 0.05), 0.022, M('lock'))

def steps(S, cx, fl, w=0.62, n=3):
    top = np.array([cx, fl, 0.12]); foot = np.array([cx, -0.72, 0.12 + (fl + 0.72) * 0.55])
    for sx in (-1, 1): S.rod(top + AX * sx * w / 2, foot + AX * sx * w / 2, 0.035, M('timber'), var=-0.1)
    for i in range(n + 2): p = top + (foot - top) * ((i + 0.6) / (n + 2.4)); S.box(p, (w / 2 + 0.04, 0.02, 0.09), M('palewood'), bev=0.008, var=0.1 * (i % 2))

def village(S):
    # ---- the net shed
    H = hut(S, -3.155, 2.25, 0.45, 2.0, 2.0, 0.5, [TIN[1], TIN[2], TIN[1]], 5, door=(-3.95, -3.2))
    door_of(S, -3.95, -3.2, 0.45, 1.75, BRD[3]); steps(S, -3.57, 0.45)
    rg = H['rg']; nx0, nx1, ny1 = -2.95, -2.12, 2.25                                                                 # the net hung from two nails, its mesh sagging
    for i in range(9):
        u = i / 8; xa = nx0 + (nx1 - nx0) * u; S.sweep(BH.bezier([(xa, ny1 - 0.1 * np.sin(u * np.pi), 0.05), (xa + 0.1, 1.6, 0.07), (xa - 0.08 + 0.16 * u, 0.95, 0.06)], 10), 0.007, M('twine'), step=0.3)
    for j in range(6):
        yy = 2.1 - j * 0.2; S.sweep(BH.bezier([(nx0, yy, 0.06), ((nx0 + nx1) / 2, yy - 0.12, 0.075), (nx1, yy + 0.02, 0.06)], 10), 0.007, M('twine'), step=0.3)
    for fx, fy, fm in ((-2.8, 1.02, 'float_b'), (-2.5, 0.9, 'float_a'), (-2.25, 1.0, 'float_b')): S.sphere((fx, fy, 0.14), 0.1, M(fm), var=0.2)
    # ---- June's
    J = hut(S, -0.03, 2.5, 0.55, 2.25, 2.3, 0.6, [TIN[0], TIN[3], TIN[0], TIN[1]], 9, door=(-0.95, -0.15))
    door_of(S, -0.95, -0.15, 0.55, 1.9, DOORB); steps(S, -0.55, 0.55, n=4)
    wx, wy = 0.62, 1.75; S.box((wx, wy, 0.02), (0.3, 0.27, 0.012), WIN, bev=0.004)                                  # her window, lit
    for a, b in (((wx - 0.33, wy, 0.04), (0.035, 0.31, 0.014)), ((wx + 0.33, wy, 0.04), (0.035, 0.31, 0.014)), ((wx, wy + 0.29, 0.04), (0.36, 0.035, 0.014)), ((wx, wy - 0.29, 0.045), (0.4, 0.04, 0.03)), ((wx, wy, 0.04), (0.018, 0.27, 0.01)), ((wx, wy, 0.04), (0.3, 0.018, 0.01))): S.box(a, b, M('palewood'), bev=0.006, var=-0.1)
    px = 0.75; t = 0.55; py = J['yr'] + (J['ye'] - J['yr']) * t; pz = J['zr'] + (J['ze'] - J['zr']) * t
    S.cyl((px, py + 0.4, pz), UP, 0.065, 0.42, M('pipe')); S.cyl((px, py + 0.86, pz), UP, 0.11, 0.03, M('pipe')); S.cyl((px, py + 0.8, pz), UP, 0.03, 0.04, M('pipe'))   # the stovepipe and its cap
    S.rod((1.02, 0.6, 0.16), (1.14, 2.55, 0.05), 0.022, M('palewood'), var=0.1); S.box((1.15, 2.72, 0.05), (0.07, 0.22, 0.012), M('palewood'), R=BH.rot(roll=-0.06), bev=0.02, var=0.15)   # an oar leant by the wall
    # ---- the low hut
    L = hut(S, 2.65, 2.1, 0.35, 1.7, 1.9, 0.42, [TIN[2], TIN[1], TIN[2]], 14, door=(2.95, 3.55), lean=0.012)
    door_of(S, 2.95, 3.55, 0.35, 1.5, BRD[1]); steps(S, 3.25, 0.35, w=0.5, n=2)
    for (tx, ty, tw, th, tm) in ((1.95, 1.45, 0.3, 0.42, TIN[3]), (2.45, 0.8, 0.26, 0.3, TIN[2]), (2.3, 1.75, 0.2, 0.2, TIN[1])): S.box((tx, ty, 0.03), (tw, th, 0.008), tm, R=BH.rot(roll=0.03), bev=0.004, var=0.1)   # tin nailed over the gaps
    for sx, tt in ((1.9, 0.5), (2.55, 0.72), (3.3, 0.4), (3.55, 0.8)):
        r = L['rg'].uniform(0.09, 0.15); S.ellip((sx, L['yr'] + (L['ye'] - L['yr']) * tt + 0.09, L['zr'] + (L['ze'] - L['zr']) * tt), (r, r * 0.6, r * 0.8), STONE, var=L['rg'].uniform(-0.3, 0.3))   # stones on the roof
    # ---- the drying line between June's and the low hut
    a, b = np.array([1.2, 2.3, 0.3]), np.array([1.62, 1.72, 0.3]); line = BH.sag(a, b, 0.07, 14); S.sweep(line, 0.008, M('rope'), step=0.3)
    for k, (i, hh) in enumerate(((3, 0.32), (7, 0.42), (11, 0.26))): S.box(line[i] - UP * hh / 2, (0.055, hh / 2, 0.006), CLOTH[k], R=BH.rot(roll=0.05 * (k - 1)), bev=0.004, warp=1.5)
    S.box((3.95, 0.12 - 0.4, 0.5), (0.17, 0.14, 0.14), M('teak'), R=BH.rot(yaw=0.4), bev=0.01)                       # a crate in the sand
    return [round(float(v), 3) for v in S.scr((2.65, L['yr'] + 0.06, L['zr']))]

def tent(S):
    rg = S.rng; pk, hw, dep = 2.28, 1.3, 1.6; ang = np.arctan2(pk, hw); sl = np.hypot(pk, hw)
    for sx, m in ((-1, CANV), (1, CANV2)):                                                                            # the two falls of canvas, sagging between ridge and peg
        mid = np.array([sx * hw / 2, pk / 2, -dep / 2]); S.box(mid, (sl / 2, 0.012, dep / 2), m, R=BH.rot(roll=-sx * ang), bev=0.006, var=0.1, warp=2.2)
    for y in np.arange(0.05, pk - 0.02, 0.1):                                                                        # the back, closed and dark; the near end's left flap, laced shut
        wd = hw * (1 - y / pk); S.box((-0.14 * wd, y, -dep + 0.04), (wd * 0.8, 0.06, 0.01), DARK, bev=0.0)
        if wd > 0.16: S.box((-(wd + 0.1) / 2, y, 0.0), ((wd - 0.1) / 2 + 0.01, 0.062, 0.01), CANV, bev=0.003, var=0.12 * np.sin(y * 5.0), warp=1.6)
    S.sphere((-0.05, 0.4, -dep * 0.7), 0.055, GLOW); S.cyl((-0.05, 0.47, -dep * 0.7), UP, 0.04, 0.02, M('lock')); S.cyl((-0.05, 0.31, -dep * 0.7), UP, 0.045, 0.03, M('lock'))                                                                    # the lamp
    S.rod((0, pk, -dep - 0.12), (0, pk + 0.01, 0.2), 0.03, M('timber'))                                               # the ridge pole
    for sx in (-1, 1): S.rod((sx * hw * 0.98, 0.0, 0.05), (-sx * 0.16, pk + 0.28, 0.05), 0.03, M('timber'), var=0.1 * sx)   # crossed poles at the door
    S.ring((0, pk - 0.02, 0.05), AX, 0.06, 0.014, M('rope'), warp=0.3)
    S.rod((0.12, pk - 0.2, 0.04), (hw * 0.5, pk * 0.48, 0.06), 0.06, CANV2, var=-0.1, warp=1.2); S.rod((hw * 0.5, pk * 0.48, 0.06), (hw * 0.86, 0.12, 0.06), 0.085, CANV2, var=-0.15, warp=1.2)   # the right flap rolled and tied back
    S.ring((hw * 0.52, pk * 0.46, 0.06), unit(np.array([hw, -pk, 0])), 0.085, 0.012, M('rope'), warp=0.3)
    for (px, py, pz, w, h, m) in ((-0.62, 1.05, -0.9, 0.16, 0.12, CANV2), (-0.95, 0.5, -1.5, 0.12, 0.16, CANV2)):   # patches sewn on the near fall
        S.box((px, py, pz), (w, 0.006, h), m, R=BH.rot(roll=ang), bev=0.003, var=-0.2)
    for sx, ex in ((-1, -1.5), (1, 1.72)):                                                                            # guys to pegs
        p0 = np.array([sx * hw * 0.5, pk * 0.5, 0.0]); p1 = np.array([ex, 0.03, 0.2]); S.rod(p0, p1, 0.007, M('rope')); S.rod(p1 + [sx * 0.05, -0.12, 0], p1 + [-sx * 0.03, 0.12, 0], 0.022, M('palewood'))
    S.box((0, 0.02, -dep / 2), (hw * 0.94, 0.02, dep / 2), CANV2, bev=0.01, var=-0.35)                               # the ground sheet
    return [round(float(v), 3) for v in S.scr((0, pk + 0.02, 0.2))]

if __name__ == '__main__':
    S = View((-4.7, 4.7, -0.7, 4.3), 41, pitch=PITCH); r3 = village(S); vil = render(S, worn=0.35)
    T = View((-1.6, 1.8, 0.0, 2.7), 43, pitch=PITCH, yaw=np.radians(-15)); pk = tent(T); ten = render(T, worn=0.2)
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', (vil.width + ten.width + 30, vil.height), (196, 200, 196, 255)); pv.alpha_composite(vil); pv.alpha_composite(ten, (vil.width + 20, vil.height - ten.height - 67)); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        vil.save('assets/isle/village.webp', quality=92, method=6); ten.save('assets/isle/tent.webp', quality=92, method=6)
    print('village', vil.size, 'ridge3 (picture m)', [round(r3[0] + 4.7, 2), round(4.3 - r3[1], 2)], '| tent', ten.size, 'peak', [round(pk[0] + 1.6, 2), round(2.7 - pk[1], 2)])
