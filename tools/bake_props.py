# (10.11.0, the sheet of old-style assets, docs/v9_record/v10/asset_sheet_10_9_0.png; owner: "elevate them to the level
# of daves haul") The story's small things that were flat shapes filled with gradients (js/origins_art.js propArt,
# potArt), modelled as solids and baked with the Haul's ray-caster (through tools/bake_bell_cage.py's View): Margaret's
# lath pot, the baulk of timber for her hut, her logbook, Ossie's boots and his spanner, the pot's float and the cast
# mooring clump. Each picture is the size its painter's was (metres from js/origins_art.js PROP and POT, its foot at
# the picture's foot, its middle at the picture's middle), so nothing that places them moved.
# References: none could be fetched (Wikimedia Commons refuses requests from here): from memory of lath lobster pots,
# work boots, an open-ended spanner, a trawl float in its net and a cast-iron sinker; to be checked against photographs.
#   python3 tools/bake_props.py [--preview out.png]     -> assets/props/<name>.webp
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
import bake_bell_cage as BC
from bake_bell_cage import View, render, shackle, links, circ, mat, MATS, unit, UP, AX, FR
M = lambda n: MATS[n]['id']
LATH = mat('lath', (0.40, 0.355, 0.29), spec=0.0, bump=0.3, silt=0.25)          # weathered oak lath, grey-brown
PAGE = mat('page', (0.62, 0.59, 0.50), spec=0.0, silt=0.0)
CLOTH = mat('bookcloth', (0.17, 0.20, 0.215), spec=0.02, bump=0.3, silt=0.1)    # slate book cloth
FLOATR = mat('floatr', (0.36, 0.15, 0.13), rust=0.3, spec=0.10, bump=1.0, silt=0.1)   # the float: old red, chalked
BOOT = mat('boot', (0.15, 0.155, 0.15), spec=0.14, bump=0.2, silt=0.2)                 # black rubber gone grey with salt
BC.BYID = {v['id']: v for v in MATS.values()}
SIZE = {'timber': (2.4, 0.42), 'log': (0.6, 0.42), 'boots': (0.9, 0.56), 'spanner': (0.56, 0.2), 'float': (0.6, 0.74), 'clump': (0.66, 0.6), 'pot': (0.95, 0.55)}
Rz = lambda a: BH.rot(roll=a)

def timber(S):
    rg = S.rng; S.box((0, 0.145, 0), (1.14, 0.125, 0.125), M('timber'), bev=0.018, var=0.1, warp=0.25)
    for sx in (-1, 1): S.box((sx * 1.143, 0.145, 0), (0.004, 0.118, 0.118), M('endgrain'), bev=0.01)
    for x in (-0.78, 0.1, 0.86): S.cyl((x, 0.145, 0.128), FR, 0.028, 0.012, M('bolt')); S.cyl((x, 0.145, 0.14), FR, 0.014, 0.012, M('iron'))          # drift bolts, rust-headed
    for x in (-0.45, 0.5): S.ring((x, 0.145, 0), AX, 0.19, 0.014, M('rope'), warp=0.3)                                                                  # the lashings she slung it by
    S.sweep(BH.bezier([(-0.45, 0.30, 0.1), (-0.3, 0.36, 0.14), (-0.05, 0.31, 0.13), (0.1, 0.285, 0.12)], 14), 0.013, M('rope'), step=0.3)

def log(S):
    R = BH.rot(yaw=0.35, roll=-0.05); c = np.array([0.0, 0.055, 0.0])
    S.box(c, (0.225, 0.034, 0.16), PAGE, R=R, bev=0.004); S.box(c + [0, 0.036, 0], (0.232, 0.006, 0.166), CLOTH, R=R, bev=0.004, var=0.1); S.box(c - [0, 0.036, 0], (0.232, 0.006, 0.166), CLOTH, R=R, bev=0.004)
    S.box(c + R @ np.array([-0.226, 0, 0]), (0.008, 0.04, 0.166), CLOTH, R=R, bev=0.004)                                                                 # the spine
    S.box(c + R @ np.array([0.04, 0.044, 0.02]), (0.12, 0.002, 0.045), PAGE, R=R, bev=0.001)                                                             # its paper label
    S.sweep([c + R @ np.array([0.1, 0.04, -0.17]), c + R @ np.array([0.1, 0.05, 0.0]), c + R @ np.array([0.1, 0.04, 0.17]), c + R @ np.array([0.1, -0.04, 0.17])], 0.006, M('twine'))   # tied shut with twine

def boots(S):
    for bx, yaw, lean in ((-0.2, 0.5, 0.07), (0.17, -0.25, -0.05)):
        R = BH.rot(yaw=yaw); f = lambda v: np.array([bx, 0, 0]) + R @ np.asarray(v, float)
        S.box(f((0.03, 0.022, 0)), (0.15, 0.022, 0.058), M('tyre'), R=R, bev=0.012)                                                                     # the sole and its heel
        S.ellip(f((0.06, 0.085, 0)), (0.125, 0.062, 0.058), BOOT, R=R, var=0.1); S.ellip(f((0.135, 0.07, 0)), (0.06, 0.05, 0.055), BOOT, R=R, var=0.2)   # the foot and its toe cap
        top = f((-0.05 + lean, 0.46, 0)); S.sweep([f((-0.055, 0.09, 0)), f((-0.06 + lean * 0.4, 0.28, 0)), top], [0.066, 0.06, 0.064], BOOT, var=0.05, step=0.25)   # the shaft, creased at the ankle
        S.ring(top, unit(top - f((-0.06 + lean * 0.4, 0.28, 0))), 0.064, 0.009, M('tyre'), warp=0.2)                                                   # its rolled top
        S.ring(f((-0.058, 0.17, 0)), UP, 0.066, 0.006, M('tyre'), warp=0.3)

def spanner(S):
    R = BH.rot(yaw=0.0, roll=0.12); c = np.array([0.0, 0.07, 0.0]); f = lambda v: c + R @ np.asarray(v, float)
    S.box(f((0, 0, 0)), (0.165, 0.024, 0.009), M('steel'), R=R, bev=0.007, var=0.1)
    for sx, r in ((-1, 0.05), (1, 0.042)):                                                                                                               # the two open jaws, one a size up
        S.ring(f((sx * 0.2, 0, 0)), FR, r, 0.021, M('steel'), a0=(0.55 if sx > 0 else np.pi + 0.55), a1=(2 * np.pi - 0.55 if sx > 0 else 3 * np.pi - 0.55), warp=0.2)
    S.sweep([f((-0.02, 0.03, 0.01)), f((0.02, 0.05, 0.012)), f((0.08, 0.1, 0.0))], 0.006, M('chain'))                                                   # the link of chain it was caught in

def float_(S):
    c = np.array([0.0, 0.29, 0.0]); r = 0.23
    S.sphere(c, r, FLOATR, var=0.15)
    S.ring(c, UP, r + 0.004, 0.012, M('rope'), warp=0.3)                                                                                                 # its rope net: a girdle, four legs, a becket top and bottom
    for a in (0.5, 2.1, 3.6, 5.2): ax = np.array([np.cos(a), 0, np.sin(a)]); S.ring(c, ax, r + 0.004, 0.009, M('rope'), warp=0.3)
    S.ring(c + UP * (r + 0.035), FR, 0.035, 0.011, M('rope'), warp=0.3); S.sphere(c - UP * (r + 0.01), 0.022, M('rope'))
    S.sweep(BH.bezier([c + UP * (r + 0.07), c + [0.03, r + 0.16, 0.02], c + [-0.02, r + 0.26, 0.0], c + [0.01, r + 0.4, 0.0]], 12), 0.011, M('rope'), step=0.3)

def clump(S):
    # a cast-iron sinker: a block wider at its foot with rounded shoulders, the mould's seam across it, a forged eye
    S.box((0, 0.17, 0), (0.27, 0.17, 0.2), M('iron'), bev=0.085, var=0.1, warp=0.5); S.box((0, 0.05, 0), (0.285, 0.05, 0.215), M('iron'), bev=0.03, var=-0.1, warp=0.4)
    S.ellip((0, 0.335, 0), (0.17, 0.05, 0.13), M('iron'), var=0.2)
    S.box((0, 0.2, 0.2), (0.27, 0.006, 0.01), M('iron'), bev=0.003)                                                                                      # the seam
    S.ring((0, 0.43, 0), FR, 0.055, 0.019, M('lock'), warp=0.2); S.ring((0.03, 0.51, 0), AX, 0.04, 0.013, M('chain'), warp=0.2)

def pot(S):
    # a lath pot: a half-round crate of laths on three bows over a slatted base, a netted eye at its end, ballast, a bridle
    L, Rr, y0 = 0.36, 0.2, 0.035
    S.box((0, y0, 0), (L, 0.014, Rr), LATH, bev=0.006, var=0.1)
    arc = lambda x, n=18: [np.array([x, y0 + Rr * np.sin(a), Rr * np.cos(a)]) for a in np.linspace(0, np.pi, n)]
    for x in (-L, 0, L): S.sweep(arc(x), 0.015, LATH, var=0.1, step=0.3)
    for k, a in enumerate(np.linspace(0.14, np.pi - 0.14, 9)):
        if k == 6: continue                                                                                                                                 # one lath gone
        y, z = y0 + Rr * np.sin(a) * 1.04, Rr * np.cos(a) * 1.04; S.rod((-L - 0.012, y, z), (L + 0.012, y, z), 0.0095, LATH, var=S.rng.uniform(-0.25, 0.25), warp=0.15)
    S.ring((L + 0.004, y0 + Rr * 0.5, 0), AX, 0.075, 0.008, M('twine'), warp=0.3)                                                                        # the eye in its net end
    for a in np.arange(0.2, np.pi, 0.45): S.sweep([np.array([L + 0.004, y0 + Rr * np.sin(a), Rr * np.cos(a)]) * [1, 1, 0.98], np.array([L + 0.004, y0 + Rr * 0.5 + 0.075 * np.sin(a), 0.075 * np.cos(a)])], 0.004, M('twine'))
    S.box((-0.12, y0 + 0.04, 0.02), (0.09, 0.03, 0.06), M('iron'), bev=0.02, var=0.2)                                                                    # ballast
    S.sweep(BH.bezier([(-L, y0 + Rr, 0), (-0.2, y0 + Rr + 0.1, 0.03), (0.0, y0 + Rr + 0.2, 0.0)], 12), 0.008, M('rope'), step=0.3); S.sweep(BH.bezier([(L, y0 + Rr, 0), (0.2, y0 + Rr + 0.1, 0.03), (0.0, y0 + Rr + 0.2, 0.0)], 12), 0.008, M('rope'), step=0.3)

BUILD = {'timber': timber, 'log': log, 'boots': boots, 'spanner': spanner, 'float': float_, 'clump': clump, 'pot': pot}
if __name__ == '__main__':
    pics = {}
    for i, (nm, fn) in enumerate(BUILD.items()):
        w, h = SIZE[nm]; S = View((-w / 2, w / 2, 0.0, h), 70 + i, pitch=np.radians(9), yaw=np.radians(-38 if nm == 'pot' else 0)); fn(S); pics[nm] = render(S, worn=0.5)
    if '--preview' in sys.argv:
        W = sum(p.width for p in pics.values()) + 20 * len(pics); pv = Image.new('RGBA', (W, 120), (62, 102, 114, 255)); x = 10
        for p in pics.values(): pv.alpha_composite(p, (x, 110 - p.height)); x += p.width + 20
        pv = pv.resize((pv.width * 2, pv.height * 2), Image.LANCZOS); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/props', exist_ok=True)
        for nm, p in pics.items(): p.save(f'assets/props/{nm}.webp', quality=93, method=6)
    print('props baked:', ', '.join(f'{k} {v.size}' for k, v in pics.items()))
