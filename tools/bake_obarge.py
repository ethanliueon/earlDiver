# (10.11.0, the sheet of old-style assets: "Ossie's barge (a flat side view)"; owner: "elevate them to the level of
# daves haul") Ossie's barge, modelled as a solid and baked with the Haul's ray-caster (through
# tools/bake_bell_cage.py's View), seen from a little above as the Margaret and the yard are: a flat-bottomed steel
# work barge with raked ends, her oxide paint flaked to rust, a rubbing strake, four tyre fenders on chains, two welded
# doublers, weed and barnacles at the waterline; on deck a tin shed with its door and one window, two posts with a
# drying line and gear hung on it, a hand winch, bitts, crates and drums, a coil of rope and a stack of pots.
# The picture is the size its painter's was (20 m by 6 m, the waterline 3.3 m down, the deck's near edge 0.95 m over the
# water: js/origins_art.js OBARGE), so Ossie's deck and everything placed by it are where they were.
# References: none could be fetched (Wikimedia Commons refuses requests from here): from memory of harbour work barges.
#   python3 tools/bake_obarge.py [--preview out.png]   -> assets/obarge/barge.webp
import sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
import bake_bell_cage as BC
from bake_bell_cage import View, render, shackle, links, mat, MATS, unit, UP, AX, FR
M = lambda n: MATS[n]['id']
HULLP = mat('ob_hull', (0.33, 0.165, 0.135), rust=0.95, spec=0.05, bump=1.0, silt=0.0)      # oxide red, flaked
FOUL = mat('ob_foul', (0.13, 0.125, 0.105), rust=0.4, spec=0.03, bump=1.0, silt=0.0)
DECK = mat('ob_deck', (0.37, 0.36, 0.335), rust=0.6, spec=0.05, bump=0.5, silt=0.0)
TIN = mat('ob_tin', (0.40, 0.405, 0.39), rust=0.8, spec=0.10, bump=0.3, silt=0.0)
WEED = mat('ob_weed', (0.10, 0.135, 0.075), spec=0.06, silt=0.0); BARN = mat('ob_barn', (0.30, 0.29, 0.255), spec=0.0, silt=0.0)
BC.BYID = {v['id']: v for v in MATS.values()}
PITCH = np.radians(13); CP = np.cos(PITCH)
HL, HB = 8.7, 2.1                       # her half length and half beam; the near side is z = 0
D = 0.95 / CP                           # the deck, so that its near edge is 0.95 m over the water in the picture
KEEL = -1.35 / CP
BOX = (-10.0, 10.0, -2.7, 3.3)

def build(S):
    rg = S.rng; zc = -HB
    # ---- the hull (10.11.1, owner: "its geometric and square"): no longer two boxes. Her deck lifts a little toward
    # each end (sheer, outside where Ossie walks), her ends rake in under the water from a short headlog, her bilge is
    # turned, her side shows its strakes and frames, her rubbing strake is bent where she has been leant on.
    import os as _os
    SG = float(_os.environ.get('RAKE_SIGN', '1'))
    sheer = lambda x: 0.2 * max(0.0, (abs(x) - 5.6) / (HL - 5.6)) ** 2
    RK, YB = 2.7, -0.22                                        # the rake's run, and how far under water the headlog's foot is
    for x in np.arange(-HL + 0.14, HL - 0.13, 0.1):             # the topsides, in short lengths that follow the sheer
        d = D + sheer(x); S.box((x, (d - 0.3) / 2, zc), (0.14, (d + 0.3) / 2, HB), HULLP, bev=0.03, var=0.1, warp=0.1)
        S.box((x, d + 0.012, zc), (0.14, 0.02, HB - 0.06), DECK, bev=0.008, var=0.05, warp=0.1)
    S.box((0, KEEL / 2 + 0.1, zc), (HL - RK + 0.1, -KEEL / 2 + 0.1, HB - 0.04), FOUL, bev=0.22, var=-0.1, warp=0.12)                                               # her bottom, the bilge turned
    ang = np.arctan2(YB - KEEL, RK); ln = np.hypot(RK, YB - KEEL) / 2
    for sx in (-1, 1):
        mid = np.array([sx * (HL - RK / 2), (KEEL + YB) / 2, zc]); nrm = np.array([-sx * np.sin(ang), np.cos(ang), 0.0])
        S.box(mid + nrm * 0.46, (ln, 0.46, HB - 0.05), FOUL, R=BH.rot(roll=SG * sx * ang), bev=0.12, var=-0.05, warp=0.12)                                 # the raked end
        S.box((sx * (HL - 0.06), (D + 0.2 + YB) / 2, zc), (0.09, (D + 0.2 - YB) / 2, HB + 0.02), M('steel'), bev=0.05, var=-0.1, warp=0.15)                 # the headlog
    strake = [np.array([x, D - 0.12 + sheer(x) + (0.05 * np.exp(-((x - 3.1) / 0.5) ** 2)) - 0.04 * np.exp(-((x + 4.6) / 0.7) ** 2), 0.03 + 0.03 * np.exp(-((x - 3.1) / 0.5) ** 2)]) for x in np.linspace(-HL, HL, 70)]
    S.sweep(strake, 0.055, M('steel'), var=0.1, step=0.3)                                                                                                   # the rubbing strake, bent in two places
    S.sweep([np.array([x, 0.33 + 0.012 * np.sin(x * 1.7), 0.004]) for x in np.linspace(-HL + 0.2, HL - 0.2, 40)], 0.011, HULLP, var=-0.25, step=0.3)          # the seam between her two strakes
    for x in np.arange(-HL + 1.15, HL - 0.5, 1.16): S.rod((x, -0.5, 0.003), (x + rg.uniform(-0.02, 0.02), D - 0.2, 0.003), 0.013, HULLP, var=rg.uniform(-0.3, -0.1))   # frames showing through the plating
    for x, r in ((-7.3, 0.34), (0.9, 0.26)): S.ellip((x, 0.38, 0.0), (r, r * 0.7, 0.025), HULLP, var=-0.35)                                                  # two old dents, hammered part-way back
    for x, w in ((-3.6, 1.1), (4.9, 0.8)): S.box((x, D * 0.42, 0.012), (w, 0.3, 0.012), M('p_slate') if x < 0 else M('plate'), bev=0.008, var=0.2)             # two doublers off other boats
    for x in np.arange(-HL + 0.5, HL, 0.62): S.sphere((x + rg.uniform(-0.02, 0.02), D - 0.3, 0.006), 0.022, HULLP, var=0.3)                                  # a row of rivet heads under the strake
    for x in (-6.4, -2.0, 2.6, 6.8):                                                                                                                          # tyre fenders on chain
        S.ring((x, D * 0.36, 0.13), FR, 0.3, 0.11, M('tyre'), warp=0.3); links(S, [(x, D * 0.36 + 0.3, 0.12), (x + 0.03, D - 0.02, 0.06), (x, D + 0.06, -0.12)], link=0.09, wire=0.013)
    # ---- on deck
    sx0 = -5.9; S.box((sx0, D + 0.78, zc + 0.2), (1.25, 0.78, 1.1), TIN, bev=0.02, var=0.1, warp=0.15)                                                      # the tin shed
    S.box((sx0, D + 1.62, zc + 0.2), (1.42, 0.05, 1.3), TIN, R=BH.rot(roll=0.09), bev=0.01, var=-0.15, warp=0.15)                                           # its roof, a sheet on a slant
    S.box((sx0 - 0.45, D + 0.7, zc + 1.31), (0.36, 0.68, 0.012), M('timber'), bev=0.008, var=-0.2); S.sphere((sx0 - 0.2, D + 0.78, zc + 1.33), 0.03, M('bolt'))   # the door
    S.box((sx0 + 0.62, D + 1.0, zc + 1.31), (0.27, 0.22, 0.012), M('deadglass'), bev=0.006); S.box((sx0 + 0.62, D + 1.0, zc + 1.318), (0.3, 0.02, 0.008), M('timber'), bev=0.004); S.box((sx0 + 0.62, D + 1.0, zc + 1.318), (0.02, 0.24, 0.008), M('timber'), bev=0.004)
    S.cyl((sx0 + 0.8, D + 1.8, zc + 0.6), UP, 0.07, 0.22, M('pipe')); S.cyl((sx0 + 0.8, D + 2.03, zc + 0.6), UP, 0.1, 0.025, M('pipe'))                      # a stove pipe with its cap
    p0, p1 = np.array([-2.6, D, zc + 0.3]), np.array([5.6, D, zc + 0.3])                                                                                     # two posts and a drying line
    for p in (p0, p1): S.rod(p, p + UP * 1.8, 0.055, M('timber'), var=0.1, warp=0.1); S.rod(p + UP * 1.1, p + UP * 0.1 + AX * (0.8 if p is p0 else -0.8), 0.035, M('timber'), warp=0.1)
    line = BH.sag(p0 + UP * 1.75, p1 + UP * 1.75, 0.34, 26); S.sweep(line, 0.012, M('rope'), step=0.3)
    for k in (5, 9, 13, 18, 21):                                                                                                                              # what hangs on it: a float, mesh bags, a coil
        q = line[k]
        if k in (5, 18): S.sweep([q, q - UP * 0.2], 0.006, M('twine')); S.sphere(q - UP * 0.36, 0.16, M('float_b'), var=0.2)
        elif k == 13: S.ring(q - UP * 0.22, FR, 0.2, 0.03, M('rope'), warp=0.3)
        else: S.sweep([q, q - UP * 0.55 + AX * 0.03], [0.03, 0.09], M('twine'), step=0.3); S.ellip(q - UP * 0.62, (0.12, 0.16, 0.1), M('twine'), var=0.2)
    wx = 1.2; S.cyl((wx, D + 0.32, zc + 0.9), FR, 0.2, 0.3, M('steel'), var=0.1)                                                                            # a hand winch: drum, cheeks, crank
    for dz in (-0.32, 0.32): S.box((wx, D + 0.26, zc + 0.9 + dz), (0.3, 0.26, 0.02), M('plate'), bev=0.03)
    S.sweep([(wx, D + 0.32, zc + 1.24), (wx + 0.02, D + 0.6, zc + 1.28), (wx + 0.02, D + 0.6, zc + 1.42)], 0.018, M('lock'))
    for x in (-8.1, -7.6, 7.5, 8.0): S.cyl((x, D + 0.2, -0.32), UP, 0.075, 0.2, M('lock')); S.cyl((x, D + 0.41, -0.32), UP, 0.11, 0.025, M('lock'))          # bitts
    for (x, z, h, m, sd) in ((3.0, -0.8, 0.28, 'teak', 1), (3.7, -0.9, 0.22, 'palewood', 2), (3.25, -0.85, 0.2, 'timber', 3)):                                 # crates, one on another
        y = D + h + (0.56 + 0.2 if sd == 3 else 0); S.box((x, y, z), (0.36 if sd != 3 else 0.3, h, 0.3), M(m), R=BH.rot(yaw=0.1 * sd), bev=0.012, var=0.1 * sd)
    for x, m in ((7.0, 'bot_b'), (6.35, 'bot_a')): S.cyl((x, D + 0.44, zc + 0.5), UP, 0.29, 0.44, M(m), var=0.1); [S.ring((x, D + yy, zc + 0.5), UP, 0.295, 0.016, M(m), warp=0.2) for yy in (0.28, 0.6)]   # two drums
    for k in range(4): S.ring((-0.9, D + 0.04 + k * 0.05, -0.75), UP, 0.3 - k * 0.012, 0.03, M('rope'), warp=0.35)                                           # a coil of warp
    for k in range(3): S.box((-3.6 + (k % 2) * 0.05, D + 0.16 + k * 0.3, -0.9), (0.42, 0.14, 0.26), M('teak'), bev=0.05, var=0.15 * k)                       # a stack of pots, seen end on
    # ---- what lives on her below the water
    for k in range(16):
        x0, n = rg.uniform(-HL + 0.4, HL - 0.4), int(rg.integers(5, 13))
        for j in range(n): s = rg.uniform(0.015, 0.03); S.ellip((x0 + rg.normal(0, 0.22), rg.uniform(-0.45, -0.04), s * 0.3), (s, s * 0.8, s), BARN, var=rg.uniform(-0.3, 0.3))
    for k in range(9):                                                                                                                                       # mussels, blue-black, in a few thick beds
        x0, y0, n = rg.uniform(-HL + RK + 0.6, HL - RK - 0.6), rg.uniform(-1.0, -0.3), int(rg.integers(14, 30))
        for j in range(n): sz = rg.uniform(0.025, 0.05); S.ellip((x0 + rg.normal(0, 0.3), y0 + rg.normal(0, 0.14), sz * 0.3), (sz, sz * 0.55, sz * 0.6), M('black'), R=BH.rot(roll=rg.uniform(0, 3)), var=rg.uniform(-0.2, 0.4))
    for k in range(70):
        y0 = rg.choice([-0.05, -0.35, -0.8, -1.1]); x0 = rg.uniform(-HL + 0.3, HL - 0.3) if y0 > -0.2 else rg.uniform(-HL + RK + 0.3, HL - RK - 0.3); ln = rg.uniform(0.15, 0.6); sw = rg.uniform(-0.16, 0.16)
        S.sweep(BH.bezier([(x0, y0, 0.01), (x0 + sw * 0.4, y0 - ln * 0.4, 0.05), (x0 + sw, y0 - ln, 0.05)], 8), np.linspace(0.016, 0.005, 8), WEED, var=rg.uniform(-0.3, 0.3), step=0.3)

if __name__ == '__main__':
    S = View(BOX, 91, pitch=PITCH); build(S); im = render(S, worn=0.4)
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', im.size, (190, 198, 200, 255)); sea = Image.new('RGBA', (im.width, im.height - int(3.3 * BC.PPM)), (52, 92, 104, 255)); pv.paste(sea, (0, int(3.3 * BC.PPM))); pv.alpha_composite(im); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/obarge', exist_ok=True); im.save('assets/obarge/barge.webp', quality=92, method=6)
    print('barge baked', im.size)
