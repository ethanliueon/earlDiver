# (10.12.0, the sheet of old-style assets; owner: "elevate them to the level of daves haul") The wrecks: a small steel
# freighter, sunk upright and settled into the sediment, modelled as a solid and baked with the Haul's ray-caster
# (through tools/bake_bell_cage.py's View), seen from a little above so her deck shows: raked stem, sheer rising to a
# raised forecastle, a counter stern, two cargo hatches (boards gone from one), a foremast with a boom fallen across
# the hatch, a mainmast snapped and leaning, a three-tier house aft with dark windows and bridge wings, a funnel
# leaning, rails with lengths torn away, a torn breach in her side with the plates bent out, her anchor chain run down
# into the mud; rust by the ray-caster's own rules, silt on everything that faces up, deep growth in colonies.
# The picture fills the frame the game's painter drew in (js/render_places.js drawWreck; bow at -x): 1.3 L wide from
# -0.7 L, 4.9 H high from 4.4 H above the floor line, H = 0.13 L, so both wrecks (36 m and 70 m) use it and the deep
# wreck's tooth and bell still find her deck from the picture. Modelled at L = 24 units.
# References: none could be fetched (Wikimedia Commons refuses requests from here): from memory of small coasters and
# of wreck photographs; to be checked against photographs.
#   python3 tools/bake_wreck.py [--preview out.png]   -> assets/wreck/ship.webp
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
import bake_bell_cage as BC
from bake_bell_cage import View, render, links, coral, plumose, mat, MATS, unit, UP, AX, FR
M = lambda n: MATS[n]['id']
WH = mat('w_hull', (0.25, 0.225, 0.2), rust=1.0, spec=0.05, bump=1.0)
WT = mat('w_top', (0.40, 0.39, 0.36), rust=0.95, spec=0.05, bump=0.7)            # the house: white once
WD = mat('w_deck', (0.27, 0.26, 0.24), rust=0.8, spec=0.04, bump=0.5)
WF = mat('w_funnel', (0.16, 0.15, 0.15), rust=0.7, spec=0.05, bump=0.5); WB = mat('w_band', (0.36, 0.14, 0.12), rust=0.6, spec=0.05, bump=0.5)
WH2 = mat('w_hull2', (0.15, 0.125, 0.11), rust=0.6, spec=0.03, bump=1.0)
DARK = mat('w_dark', (0.012, 0.014, 0.016), spec=0.0, silt=0.0)
MUD = mat('w_mud', (0.62, 0.62, 0.62), spec=0.0, bump=0.4, silt=0.0)
BC.BYID = {v['id']: v for v in MATS.values()}
L = 24.0; H = 0.13 * L; PITCH = np.radians(13)
BOW, STERN, ZC, HB, Y0 = -0.56 * L, 0.5 * L, -2.0, 2.0, -0.15 * H - 0.6

def deck(x):
    d = 2.55 + 0.9 * max(0.0, (-4 - x) / 9.4) ** 2 + 0.35 * max(0.0, (x - 6) / 6) ** 2
    return d + (0.62 if x < -9.6 else 0.0)                                    # the raised forecastle
def beam(x): return HB * min(1.0, max(0.05, (x - BOW) / 3.4) ** 0.55) * min(1.0, max(0.3, (STERN + 0.2 - x) / 1.2) ** 0.4)

def build(S):
    rg = S.rng
    x = BOW
    while x < STERN:                                                                 # the hull in thin slices: sheer, a raked stem, a counter
        fine = x < BOW + 2.5 or x > STERN - 2.2; st = 0.04 if fine else 0.1
        d = deck(x); y0 = Y0 + max(0.0, (BOW + 2.3 - x)) * 1.75 + max(0.0, x - (STERN - 2.0)) ** 1.5 * 0.95; hb = beam(x)
        if d - y0 > 0.1:
            S.box((x, (d + y0) / 2, ZC), (st * 1.3, (d - y0) / 2, hb), WH, bev=0.03, var=0.08 * np.sin(x * 0.7), warp=0.08)
            S.box((x, d + 0.01, ZC), (st * 1.3, 0.02, hb - 0.12), WD, bev=0.006, warp=0.08)
            if y0 < 0.78: S.box((x, (0.8 + y0) / 2, ZC), (st * 1.3, (0.8 - y0) / 2, hb + 0.012), WH2, bev=0.01, var=0.1 * np.sin(x * 1.9), warp=0.08)   # her boot-topping, fouled
        x += st
    zs = lambda x: ZC + beam(x)                                                      # the near side's face
    for yk in (0.55, 1.35):                                                          # strake seams, and a rubbing band under the sheer
        S.sweep([np.array([xx, yk + 0.25 * (deck(xx) - 2.55) + 0.02 * np.sin(xx * 1.3), zs(xx) + 0.004]) for xx in np.linspace(BOW + 2.2, STERN - 1.6, 60)], 0.012, WH, var=-0.3, step=0.3)
    S.sweep([np.array([xx, deck(xx) - 0.16, zs(xx) + 0.02]) for xx in np.linspace(BOW + 0.5, STERN - 0.4, 90)], 0.035, WH, var=0.25, step=0.3)
    for xx in np.arange(BOW + 2.6, STERN - 1.6, 0.8): S.rod((xx, 0.1, zs(xx) + 0.002), (xx, deck(xx) - 0.25, zs(xx) + 0.002), 0.01, WH, var=-0.2)   # frames through the plating
    # ---- the breach: a hole torn in her side, plates bent outward round it
    bx, by = 1.2, 1.05
    for k in range(16): S.box((bx + rg.normal(0, 0.42), by + rg.normal(0, 0.3), zs(bx) + 0.006), (rg.uniform(0.18, 0.42), rg.uniform(0.07, 0.2), 0.012), DARK, R=BH.rot(roll=rg.uniform(-1.2, 1.2)), bev=0.0)
    for k in range(3): S.rod((bx - 0.5 + k * 0.5, by - 0.6, zs(bx) - 0.1), (bx - 0.45 + k * 0.5, by + 0.6, zs(bx) - 0.1), 0.03, WH2)   # her frames, bare in the hole
    for k in range(7):
        a = k / 7 * 2 * np.pi + rg.uniform(-0.2, 0.2); px, py = bx + np.cos(a) * 0.85, by + np.sin(a) * 0.55
        S.box((px, py, zs(bx) + 0.07), (rg.uniform(0.12, 0.22), rg.uniform(0.1, 0.2), 0.012), WH, R=BH.rot(yaw=np.cos(a) * 0.6, pitch=-np.sin(a) * 0.6, roll=rg.uniform(-0.5, 0.5)), bev=0.004, var=0.3)
    # ---- the forecastle: windlass, bitts, the anchor's chain out of its hawse and down into the mud
    S.cyl((BOW + 2.3, deck(BOW + 2.3) + 0.2, ZC), FR, 0.2, 0.55, M('lock'), var=0.1); S.box((BOW + 2.3, deck(BOW + 2.3) + 0.12, ZC), (0.3, 0.12, 0.8), M('plate'), bev=0.03)
    hx = BOW + 1.75; S.ring((hx, deck(hx) - 0.5, zs(hx) + 0.02), FR, 0.13, 0.04, M('lock'))
    links(S, [(hx, deck(hx) - 0.55, zs(hx) + 0.06), (hx + 0.12, 1.2, zs(hx) + 0.3), (hx + 0.1, 0.1, zs(hx) + 0.5), (hx + 0.7, -0.25, zs(hx) + 0.8)], link=0.16, wire=0.028)
    for xx in (BOW + 3.2, BOW + 3.5): S.cyl((xx, deck(xx) + 0.14, ZC + 1.2), UP, 0.06, 0.14, M('lock')); S.cyl((xx, deck(xx) + 0.29, ZC + 1.2), UP, 0.085, 0.02, M('lock'))
    # ---- two hatches: coamings, boards on one, the other open and dark with three boards left
    for hxc, hw, open_ in ((-7.3, 1.55, False), (-1.4, 1.8, True)):
        d = deck(hxc); S.box((hxc, d + 0.16, ZC), (hw, 0.16, 1.15), M('plate'), bev=0.02, var=0.1)
        if open_:
            S.box((hxc, d + 0.325, ZC), (hw - 0.08, 0.006, 1.07), DARK, bev=0.0)
            for k, bxk in enumerate((-1.2, -0.75, 1.0)): S.box((hxc + bxk, d + 0.35, ZC + 0.02 * k), (0.2, 0.02, 1.1), M('timber'), R=BH.rot(yaw=0.05 * (k - 1)), bev=0.008, var=0.2 * (k - 1))
        else:
            for bxk in np.arange(-hw + 0.2, hw, 0.4): S.box((hxc + bxk, d + 0.35, ZC), (0.19, 0.022, 1.1), M('timber'), bev=0.008, var=rg.uniform(-0.25, 0.25))
            S.rod((hxc - hw, d + 0.39, ZC + 0.5), (hxc + hw, d + 0.39, ZC + 0.5), 0.018, M('steel'))
    # ---- the foremast with its crosstree; one boom in its crutch, one fallen across the open hatch
    fm = np.array([-4.5, deck(-4.5), ZC]); S.rod(fm, fm + UP * 7.6, 0.11, M('pipe'), var=0.1); S.rod(fm + UP * 5.6 - FR * 0.9, fm + UP * 5.6 + FR * 0.9, 0.04, M('pipe'))
    S.box(fm + UP * 0.45, (0.4, 0.45, 0.4), M('plate'), bev=0.04, var=0.1)                                            # its tabernacle and winches
    for sx in (-1, 1): S.cyl(fm + UP * 0.35 + AX * sx * 0.75, FR, 0.17, 0.3, M('lock'), var=0.1 * sx)
    S.rod(fm + UP * 1.1, np.array([-7.6, deck(-7.6) + 1.0, ZC + 0.2]), 0.06, M('pipe'), var=0.15)                     # forward boom, stowed
    S.rod(fm + UP * 1.0 + AX * 0.2, np.array([0.6, deck(0.6) + 0.42, ZC + 1.3]), 0.06, M('pipe'), var=-0.1)           # after boom, fallen
    for end in ((BOW + 1.0, deck(BOW + 1.0) + 0.3, ZC), (-7.6, deck(-7.6) + 1.05, ZC + 0.2)): S.sweep(BH.sag(fm + UP * 7.4, np.array(end), 0.5, 22), 0.011, M('wire'), step=0.3)   # stays left, slack
    # ---- the mainmast, snapped: its stump, and its top leaning on the house
    mm = np.array([3.4, deck(3.4), ZC]); S.rod(mm, mm + UP * 2.6, 0.1, M('pipe')); S.rod(mm + UP * 2.5 + AX * 0.1, np.array([6.6, deck(6.6) + 3.7, ZC + 0.4]), 0.085, M('pipe'), var=-0.15)
    # ---- the house aft: three tiers stepping in, dark windows, bridge wings, a door hanging open
    d0 = deck(8.0); tiers = ((5.6, 10.6, 1.75, d0, 1.2), (6.1, 10.0, 1.5, d0 + 1.2, 1.15), (6.5, 9.0, 1.25, d0 + 2.35, 1.1))
    for i, (xa, xb, hz, yb, th) in enumerate(tiers):
        S.box(((xa + xb) / 2, yb + th / 2, ZC), ((xb - xa) / 2, th / 2, hz), WT, bev=0.03, var=0.08 * i, warp=0.1)
        S.box(((xa + xb) / 2, yb + th + 0.02, ZC), ((xb - xa) / 2 + 0.12, 0.03, hz + 0.12), WD, bev=0.01, var=-0.1)   # each deck's edge overhanging
        n = int((xb - xa) / 0.62)
        for k in range(n):
            wx = xa + 0.45 + k * (xb - xa - 0.9) / max(1, n - 1)
            if i == 2: S.box((wx, yb + th * 0.58, ZC + hz + 0.004), (0.2, 0.2, 0.01), DARK, bev=0.0)                   # the wheelhouse's square windows
            elif rg.random() > 0.15: S.cyl((wx, yb + th * 0.6, ZC + hz + 0.004), FR, 0.11, 0.012, DARK); S.ring((wx, yb + th * 0.6, ZC + hz + 0.01), FR, 0.12, 0.022, M('lock'))   # portholes
    S.box((5.75, d0 + 0.52, ZC + 1.77), (0.21, 0.5, 0.01), DARK, bev=0.0); S.box((5.47, d0 + 0.52, ZC + 1.95), (0.2, 0.5, 0.012), WT, R=BH.rot(yaw=1.0), bev=0.006, var=-0.2)   # a doorway, its door swung out
    S.box((6.2, d0 + 2.38, ZC + 1.9), (0.5, 0.03, 0.5), WD, bev=0.01)                                                 # the bridge wing
    for sx in (5.72, 6.68): S.rod((sx, d0 + 2.4, ZC + 2.38), (sx, d0 + 2.85, ZC + 2.38), 0.018, M('pipe'))
    S.rod((5.72, d0 + 2.85, ZC + 2.38), (6.68, d0 + 2.85, ZC + 2.38), 0.018, M('pipe'))
    fb = np.array([9.7, d0 + 2.35, ZC]); ft = fb + np.array([0.55, 2.5, 0.0])                                         # the funnel, leaning aft, its band
    S.rod(fb, ft, 0.5, WF, var=0.1, warp=0.05); S.ring(fb + (ft - fb) * 0.72, unit(ft - fb), 0.5, 0.06, WB)
    S.ring(ft + unit(ft - fb) * 0.42, unit(ft - fb), 0.42, 0.05, WF); S.sphere(ft + unit(ft - fb) * 0.3, 0.4, DARK)
    for vx in (7.4, 8.3): S.rod((vx, d0 + 3.45, ZC - 0.4), (vx, d0 + 4.0, ZC - 0.4), 0.09, WT); S.sphere((vx, d0 + 4.08, ZC - 0.32), 0.14, WT)   # ventilators
    S.rod((7.8, d0 + 3.45, ZC + 0.3), (7.75, d0 + 5.2, ZC + 0.3), 0.03, M('pipe'))                                    # the signal mast
    # ---- boat davits aft, one boat gone, one hanging by a fall
    for dx in (10.9, 11.5): S.sweep(BH.bezier([(dx, deck(dx), ZC + 1.6), (dx, deck(dx) + 1.2, ZC + 1.6), (dx, deck(dx) + 1.5, ZC + 2.1), (dx, deck(dx) + 1.35, ZC + 2.35)], 14), 0.04, M('pipe'), step=0.3)
    # ---- rails along the near side, with lengths torn away
    prev = None
    for xx in np.arange(BOW + 0.6, STERN - 0.3, 0.55):
        gone = (-3.2 < xx < -0.2) or (2.2 < xx < 4.2) or (7.0 < xx < 8.0)
        p = np.array([xx, deck(xx), zs(xx) - 0.08]); top = p + UP * 0.48 + AX * (rg.normal(0, 0.03))
        if not gone:
            S.rod(p, top, 0.014, M('pipe'))
            if prev is not None: S.rod(prev, top, 0.012, M('pipe')); S.rod(prev - UP * 0.24, top - UP * 0.24, 0.009, M('pipe'))
            prev = top
        else:
            if prev is not None and rg.random() < 0.6: S.rod(prev, prev + np.array([0.35, -0.42, 0.3]), 0.012, M('pipe'))   # a length bent down over the side
            prev = None
    # ---- growth in colonies, and the mud she lies in
    k = 0
    for (cx, n) in ((-12.2, 4), (-8.6, 3), (-4.4, 5), (0.4, 3), (5.9, 4), (9.6, 5), (11.4, 3)):
        for j in range(n):
            xx = cx + rg.normal(0, 0.5); k += 1
            if j % 2: coral(S, (xx, deck(xx) + 0.02, zs(xx) - rg.uniform(0.1, 0.5)), rg.uniform(0.3, 0.5), k)
            else: plumose(S, (xx, deck(xx) + 0.02, zs(xx) - rg.uniform(0.1, 0.6)), rg.uniform(0.22, 0.36), k)
    for j in range(5): plumose(S, fm + UP * (5.62) + FR * rg.uniform(-0.8, 0.8), rg.uniform(0.2, 0.3), 60 + j)        # on the crosstree
    for j in range(4): coral(S, (rg.uniform(6.6, 8.9), d0 + 3.47, ZC + rg.uniform(0.2, 1.1)), rg.uniform(0.3, 0.45), 80 + j)
    for j in range(6): xx = rg.uniform(-9, 9); plumose(S, (xx, rg.uniform(0.8, 1.8), zs(xx) + 0.01), rg.uniform(0.18, 0.28), 100 + j, d=unit(FR + UP * 0.6))

def mud(S):
    # the mud she lies in, baked apart in a pale grey so the game lays it in the floor's own colour for the depth:
    # long low swells, higher where the current banks it at her ends
    rg = np.random.default_rng(5)
    for xx in np.arange(BOW - 1.0, STERN + 1.6, 1.5):
        hgt = 0.2 + 0.16 * rg.random() + 0.5 * np.exp(-((xx - BOW - 0.6) / 1.8) ** 2) + 0.36 * np.exp(-((xx - STERN) / 1.6) ** 2)
        S.ellip((xx + rg.uniform(-0.3, 0.3), -0.3, ZC + HB + 0.5), (rg.uniform(2.6, 3.8), 0.3 + hgt, 0.9), MUD, var=rg.uniform(-0.08, 0.08), warp=0.25)

if __name__ == '__main__':
    box = (-0.7 * L, 0.6 * L, -0.5 * H, 4.4 * H)
    S = View(box, 57, pitch=PITCH); build(S); im = render(S, worn=0.45)
    Sm = View(box, 58, pitch=PITCH); mud(Sm); mu = render(Sm, worn=0.0)
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', im.size, (40, 58, 70, 255)); pv.alpha_composite(im); pv.alpha_composite(mu); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/wreck', exist_ok=True); im.save('assets/wreck/ship.webp', quality=90, method=6); mu.save('assets/wreck/mud.webp', quality=88, method=6)
    print('wreck baked', im.size)
