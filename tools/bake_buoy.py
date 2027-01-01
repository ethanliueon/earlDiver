# (10.9.0, owner: "im not sure what these bouys are but if they are ours than these dont match design quality criteria...
# elevate them to the level of daves haul") B-01, the Margaret's own mooring buoy, modelled as a solid and baked with the
# Haul's ray-caster (tools/bake_haul.py, through tools/bake_bell_cage.py's View): a riveted steel can of two rolled
# strakes with a lap seam and three rubbing bands, domed at head and foot, its paint the deep red gone to rust; a
# top mark of four tube legs to a small table with a ring half way and a caged lamp; two lifting eyes on the head; a
# dark number plate on four bolts (the game writes her number on it); below the water, a skirt of weed, mussels and
# barnacles in colonies, and a two-leg chain bridle from lugs on the foot down to a ring, where the game's own chain
# takes over (js/buoy_draw.js).
# References: none could be fetched (Wikimedia Commons refused requests again on 1 January 2027): modelled from memory of
# steel can buoys and ships' mooring buoys, to be checked against the owner's photographs.
#   python3 tools/bake_buoy.py            writes assets/buoy/buoy.webp and prints the numbers js/buoy_draw.js BUOY needs
#   python3 tools/bake_buoy.py --preview out.png
import sys, os, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_haul as BH
import bake_bell_cage as BC
from bake_bell_cage import View, render, strokes, shackle, links, circ, mat, MATS, unit, UP, AX, FR, STEEL, BOLT, WELD, LOCK, CHAIN, WIRE, LAMP, FLENS, SIGNP

REDP = mat('buoyred', (0.34, 0.125, 0.115), rust=0.95, spec=0.05, bump=1.0, silt=0.0)      # her paint: the deep red, chalked and rusted
BAND = mat('buoyband', (0.25, 0.10, 0.095), rust=1.0, spec=0.07, bump=0.3, silt=0.0)      # the rubbing bands, knocked to bare steel
FOUL = mat('buoyfoul', (0.15, 0.135, 0.11), rust=0.4, spec=0.03, bump=1.0, silt=0.0)      # below the water: antifouling long gone, slimed
WEED = mat('bweed', (0.10, 0.135, 0.075), spec=0.06, silt=0.0)
MUSSEL = mat('bmussel', (0.055, 0.065, 0.085), spec=0.2, silt=0.0)
BARN = mat('bbarn', (0.40, 0.385, 0.34), spec=0.0, silt=0.0)
OLDP = mat('buoyold', (0.285, 0.26, 0.235), rust=1.0, spec=0.04, bump=1.0, silt=0.0)       # the old buoy nobody ties to: her paint long gone
BC.BYID = {v['id']: v for v in MATS.values()}

R, Y_TOP, Y_BOT, WL = 0.56, 0.62, -0.78, 0.0          # the can: its radius, its shoulders; the waterline
BOX = (-0.95, 0.95, -1.62, 1.9)

def on(lon, y, off=0.0): a = np.radians(lon); return np.array([(R + off) * np.sin(a), y, (R + off) * np.cos(a)])

def build(S, old=False):
    rg = S.rng; info = {}; REDP = OLDP if old else globals()['REDP']; BAND = OLDP if old else globals()['BAND']
    # ---- the can: two strakes, domed ends, the part under the water fouled
    S.cyl((0, (Y_TOP + WL - 0.1) / 2, 0), UP, R, (Y_TOP - WL + 0.1) / 2, REDP, caps=False, var=0.1)
    S.cyl((0, (WL - 0.1 + Y_BOT) / 2, 0), UP, R, (WL - 0.1 - Y_BOT) / 2, FOUL, caps=False, var=-0.1)
    S.ellip((0, Y_TOP, 0), (R, 0.2, R), REDP, var=0.2, cut=lambda P: P[..., 1] > Y_TOP - 0.004)
    S.ellip((0, Y_BOT, 0), (R, 0.24, R), FOUL, var=-0.2, cut=lambda P: P[..., 1] < Y_BOT + 0.004)
    for y, m, r in ((Y_TOP - 0.03, BAND, 0.03), (0.2, BAND, 0.026), (-0.36, FOUL, 0.026), (Y_BOT + 0.03, FOUL, 0.03)): S.ring((0, y, 0), UP, R + 0.006, r, m, warp=0.25)
    # the lap seam up her side and a row of rivets each side of it; rivets under each band
    for lon in (-38,): 
        S.box(on(lon, (Y_TOP + Y_BOT) / 2, 0.004), (0.035, (Y_TOP - Y_BOT) / 2 - 0.05, 0.008), BAND, R=BH.rot(yaw=np.radians(lon)), bev=0.004)
        for y in np.arange(Y_BOT + 0.12, Y_TOP - 0.08, 0.085):
            for d in (-5.5, 5.5): S.sphere(on(lon + d, y + rg.uniform(-0.006, 0.006), 0.004), 0.014, REDP if y > WL - 0.1 else FOUL, var=0.3)
    for y, m in ((Y_TOP - 0.1, REDP), (0.13, REDP), (0.27, REDP), (-0.29, FOUL), (-0.43, FOUL)):
        for lon in np.arange(-84, 85, 12.0): S.sphere(on(lon + rg.uniform(-1, 1), y, 0.003), 0.012, m, var=0.3)
    # ---- the number plate, stood off the plating on four bolts
    py = 0.40
    if not old:
        S.box(on(14, py, 0.022), (0.235, 0.105, 0.006), SIGNP, R=BH.rot(yaw=np.radians(14)), bev=0.004)
        for sx in (-1, 1):
            for sy in (-1, 1): S.sphere(on(14 + sx * 21, py + sy * 0.078, 0.03), 0.013, BOLT)
    info['plate'] = S.scr(on(14, py, 0.03))
    # ---- the head: two lifting eyes, the top mark on four legs, its ring, its table and the caged lamp
    for lon in (-70, 110): p = on(lon, Y_TOP + 0.1, -0.26); S.box(p - UP * 0.03, (0.05, 0.035, 0.012), STEEL, R=BH.rot(yaw=np.radians(lon + 90)), bev=0.004); S.ring(p + UP * 0.05, unit([np.cos(np.radians(lon)), 0, -np.sin(np.radians(lon))]), 0.055, 0.016, STEEL, warp=0.2)
    TY = 1.42; feet = [on(a, Y_TOP + 0.09, -0.12) for a in (35, 125, 215, 305)]; tops = [np.array([0.11 * np.sin(np.radians(a)), TY, 0.11 * np.cos(np.radians(a))]) for a in (35, 125, 215, 305)]
    for f, t in zip(feet, tops): S.rod(f, t, 0.02, STEEL, var=0.1); S.cyl(f - UP * 0.02, UP, 0.04, 0.012, STEEL); BC.joint(S, t, 0.03, seed=int(f[0] * 50) % 7)
    mid = [f + (t - f) * 0.5 for f, t in zip(feet, tops)]; rr = float(np.hypot(mid[0][0], mid[0][2]))
    S.ring((0, mid[0][1], 0), UP, rr + 0.012, 0.014, STEEL, warp=0.2)
    S.cyl((0, TY + 0.012, 0), UP, 0.17, 0.014, STEEL, var=0.2)
    for a in (80, 170, 260, 350): S.sphere((0.14 * np.sin(np.radians(a)), TY + 0.03, 0.14 * np.cos(np.radians(a))), 0.012, BOLT)
    S.cyl((0, TY + 0.07, 0), UP, 0.07, 0.045, LAMP, var=0.1); S.cyl((0, TY + 0.165, 0), UP, 0.055, 0.05, LAMP if old else FLENS); S.cyl((0, TY + 0.225, 0), UP, 0.066, 0.012, LAMP)
    for a in (20, 110, 200, 290): o = np.array([0.075 * np.sin(np.radians(a)), 0, 0.075 * np.cos(np.radians(a))]); S.sweep([np.array([0, TY + 0.1, 0]) + o, np.array([0, TY + 0.23, 0]) + o, np.array([0, TY + 0.29, 0]) + o * 0.2], 0.007, WIRE, warp=0.2)
    S.sphere((0, TY + 0.3, 0), 0.016, WIRE)
    info['lamp'] = S.scr((0, TY + 0.165, 0.06))
    # ---- the foot: two lugs, a two-leg chain bridle to a ring
    ring = np.array([0.0, -1.34, 0.0]); lugs = [np.array([sx * 0.3, Y_BOT - 0.2, 0.0]) for sx in (-1, 1)]
    for L in lugs: S.box(L + UP * 0.03, (0.012, 0.06, 0.05), STEEL, bev=0.004); shackle(S, L - UP * 0.05, 0.045)
    for L in lugs: links(S, [L - UP * 0.1, (L + ring) / 2 + [0, -0.03, 0.02], ring + UP * 0.07 + [np.sign(L[0]) * 0.03, 0, 0]], link=0.085, wire=0.013)
    S.ring(ring, FR, 0.075, 0.018, LOCK, warp=0.2)
    info['ring'] = S.scr(ring - UP * 0.075)
    # ---- what lives on her: barnacles in colonies about the waterline and the lower band, mussels in clumps low down, weed in tufts
    for k in range(7):
        lon0, y0, n = rg.uniform(-80, 80), rg.choice([WL - 0.08, WL - 0.14, -0.36, -0.5, Y_BOT + 0.1]) + rg.uniform(-0.03, 0.03), int(rg.integers(5, 14))
        for j in range(n):
            lon, y, s = lon0 + rg.normal(0, 7), y0 + rg.normal(0, 0.035), rg.uniform(0.012, 0.026)
            if y > WL - 0.03: continue
            S.ellip(on(lon, y, s * 0.35), (s, s * 0.8, s), BARN, var=rg.uniform(-0.3, 0.3))
    for k in range(5):
        lon0, y0, n = rg.uniform(-75, 75), rg.uniform(Y_BOT - 0.05, -0.42), int(rg.integers(6, 15))
        for j in range(n):
            lon, y = lon0 + rg.normal(0, 8), y0 + rg.normal(0, 0.05); s = rg.uniform(0.022, 0.04); ang = rg.uniform(-0.6, 0.6)
            S.ellip(on(lon, y, s * 0.3), (s * 0.45, s, s * 0.4), MUSSEL, R=BH.rot(yaw=np.radians(lon), roll=ang), var=rg.uniform(-0.3, 0.3))
    for k in range(9):
        lon0 = rg.uniform(-85, 85); y0 = rg.choice([WL - 0.1, -0.3, Y_BOT + 0.02, Y_BOT - 0.14])
        for j in range(int(rg.integers(3, 7))):
            lon = lon0 + rg.normal(0, 5); p0 = on(lon, y0 + rg.normal(0, 0.02), 0.0) if y0 > Y_BOT - 0.05 else np.array([rg.uniform(-0.4, 0.4), y0, rg.uniform(0.0, 0.3)])
            ln = rg.uniform(0.1, 0.3); sw = rg.uniform(-0.09, 0.09)
            S.sweep(BH.bezier([p0, p0 + [sw * 0.4, -ln * 0.4, 0.05], p0 + [sw, -ln * 0.8, 0.06], p0 + [sw * 1.5, -ln, 0.04]], 10), np.linspace(0.012, 0.004, 10), WEED, var=rg.uniform(-0.3, 0.3), step=0.3)
    return info

if __name__ == '__main__':
    S = View(BOX, 41, pitch=np.radians(6)); info = build(S); im = render(S, worn=0.55)
    out = {'ppm': BC.PPM, 'w': round(BOX[1] - BOX[0], 3), 'h': round(BOX[3] - BOX[2], 3), 'cx': -BOX[0], 'wl': BOX[3],
           **{k: [round(info[k][0] - BOX[0], 3), round(BOX[3] - info[k][1], 3)] for k in ('plate', 'lamp', 'ring')}}
    S2 = View(BOX, 57, pitch=np.radians(6)); build(S2, old=True); old = render(S2, worn=1.0)
    if '--preview' in sys.argv:
        pv = Image.new('RGBA', (im.width * 2 + 30, im.height + 20), (196, 202, 200, 255)); wl = int(BOX[3] * BC.PPM) + 10
        sea = Image.new('RGBA', (pv.width, pv.height - wl), (52, 92, 104, 255)); pv.paste(sea, (0, wl))
        pv.alpha_composite(im, (10, 10)); pv.alpha_composite(old, (im.width + 20, 10)); pv.convert('RGB').save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        os.makedirs('assets/buoy', exist_ok=True); im.save('assets/buoy/buoy.webp', quality=93, method=6); old.save('assets/buoy/old.webp', quality=93, method=6)
    print(json.dumps(out))
