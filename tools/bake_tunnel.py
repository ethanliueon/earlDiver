# (9.16.0, owner: the tunnel was "just a rectangle, it's just slanted, the rock around it is just a flat texture... the
# things above the light is just a black shadow"; "I want to see the best work you can try") The tunnel behind the
# doorway as a cutaway through the seamount, a rock-cut passage of the kind cut for the kings at Thebes (the Valley of
# the Kings' tombs: stairs down from the door, a sloping corridor, a doorway, a chamber, a well shaft cut across the way
# to stop robbers and floods, a lower corridor; Wikimedia Commons "KV17 plan", "Tomb of Seti I corridor"). Its walls are
# plastered, carved and painted: two registers of figures in sunk relief with faded paint (tools/egypt_relief.py, after
# the painted reliefs of Seti I's temple at Abydos), a kheker frieze, the plaster fallen away in patches to the rough
# basalt behind. Round the passage the seamount's own rock in section: columnar basalt, its joints and cross-fractures,
# rough where the cutters broke it, fading into the dark (the game draws a dark fill under it, so the world's ground
# never shows). Five air pockets in the roof, each a carved dome lit from within by its old fire, a little soot; a
# niche with a lamp halfway down the shaft; the roof fallen in one stretch, its blocks piled on the floor.
# The passage's shape (floor and roof every 0.25 m, the fires, the stands) is written to assets/temple/tunnel.json,
# which js/tunnel.js reads: one shape for the picture and for the swimming.
# Usage: python3 tools/bake_tunnel.py -> assets/temple/tunnel.webp, tunnel.json (32 px to the metre)
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
import sys; sys.path.insert(0, 'tools')
from egypt_relief import Carver, noise, shade, ao, paint_over, water, STONE, BASALT, PAINT

PPM = 32; LEN = 110.0
S0, S1 = -9.0, LEN + 9.0                     # the picture runs from s = S1 (its left, west) to S0 (its right, east)
Y0, Y1 = -13.5, 26.0                         # metres from the east end's floor, down positive
NX, NY = int((S1 - S0) * PPM), int((Y1 - Y0) * PPM)
s = S1 - (np.arange(NX) + 0.5) / PPM         # each column's distance west of the east end
y = Y0 + (np.arange(NY) + 0.5) / PPM
SS, YY = np.meshgrid(s, y)
rng = np.random.default_rng(57)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# ---- the shape (s from the east end; floor and roof in metres down from the east end's floor)
def base_floor(s):
    f = np.zeros_like(s, dtype=float)
    f = np.where(s > 3, np.minimum(3.0, 0.375 * np.ceil(np.clip(s - 3, 0, 8))), f)           # the stair: eight steps of 37.5 cm
    f = np.where(s > 11, 3.0 + (s - 11) * 0.1, f)                                           # the sloping gallery
    f = np.where(s > 34, 5.3, f)                                                            # the doorway and the chamber
    f = np.where(s > 50.4, 5.3 + (s - 50.4) * 0.05, f)                                      # the passage of the fall
    f = np.where(s > 68, 6.18 + 11.0, f)                                                    # the well shaft
    f = np.where(s > 72, 17.18 + (s - 72) * 0.06, f)                                        # the lower corridor
    return f
def smooth_floor(s):   # the stair's slope without its steps: the registers follow it
    return np.where((s > 3) & (s <= 11), (s - 3) * 0.375, base_floor(s))
RUBBLE = (56.0, 64.0)
def floor_fn(s):
    f = base_floor(s); r = np.clip(1 - np.abs(s - sum(RUBBLE) / 2) / ((RUBBLE[1] - RUBBLE[0]) / 2), 0, 1)
    return f - 1.1 * r ** 0.7                                                               # the fallen blocks' mound
POCKETS = [(18.0, 3.2, 1.7), (29.0, 3.2, 1.7), (43.0, 4.4, 2.2), (82.0, 3.2, 1.7), (98.0, 3.2, 1.7)]   # s, width, height
def roof_fn(s):
    f = smooth_floor(s)
    r = np.where(s <= 3, -5.0, f - 5.0)
    r = np.where((s > 3) & (s <= 11), (s - 3) * 0.375 - 4.6, r)
    r = np.where((s > 34) & (s <= 35.4), 5.3 - 3.6, r)                                      # the doorway's lintel
    r = np.where((s > 35.4) & (s <= 49), 5.3 - 7.5, r)                                      # the chamber, high
    r = np.where((s > 49) & (s <= 50.4), 5.3 - 3.6, r)                                      # its far doorway
    fall = np.clip(1 - np.abs(s - 60) / 3.6, 0, 1)
    r = np.where((s > 50.4) & (s <= 68), r + 2.1 * fall ** 0.8, r)                          # the roof come down
    r = np.where((s > 68) & (s <= 72), 6.18 - 5.0, r)                                       # the shaft keeps the upper roof
    for (pc, pw, ph) in POCKETS:
        d = np.abs(s - pc) / (pw / 2); r = np.where(d < 1, r - ph * np.sqrt(np.clip(1 - d * d, 0, 1)) ** 0.8, r)
    return r
F = floor_fn(SS); R = roof_fn(SS); FS = smooth_floor(SS)
inside = (YY < F) & (YY > R)
# (10.0.0, owner: the rock's edges "like you got a finger and just smudge it on a white window": an outline pushed about by
# noise and blurred; "make your own game engine, even") The rock round the passage is built as solids by tools/rock: the
# seamount's rock cut into blocks by its beds and joints, the passage hewn out of them in flat chisel faces that lean
# back and take their own shade (the roof's dark, the floor's lit), pieces gone where the roof fell, and the fall itself
# a heap of angular blocks settled on the floor. The picture's outline is the hewn rock's own; the shape the game swims
# in (tunnel.json) is unchanged, and the rock never stands inside it. ONE STANDARD FOR HOW A WALL ENDS: it breaks, or the
# light stops reaching it and it goes to black; never soft, never see-through (this picture is solid from edge to edge).
import rock
cut = (YY < base_floor(SS)) & (YY > R)                                                      # the passage as it was cut: the fall's heap lies in it
XB = (np.arange(NX) + 0.5) / PPM                                                             # the builder's x runs with the picture's columns (west at the left)
loose = np.clip(1 - np.abs(SS - 60) / 5.0, 0, 1) * (YY < F - 1.0)                             # the roof over the fall: shattered, slipped, pieces gone
loose = np.maximum(loose, np.clip((noise((NY, NX), PPM, 5.0, 93, 2) - 0.68) * 5, 0, 1) * 0.6).astype(np.float32)
hr = np.random.default_rng(571)
gx_ = lambda xb: base_floor(S1 - np.asarray(xb, float)) - Y0
heap = rock.settle(hr, S1 - RUBBLE[1] - 0.6, S1 - RUBBLE[0] + 0.6, gx_, 80, (0.14, 0.7), S1 - 60, 2.1, 2, 0.22, -0.06, squared=0.25, tone=(0.9, 1.25))
heap += rock.settle(hr, S1 - RUBBLE[1] - 0.6, S1 - RUBBLE[0] + 0.6, gx_, 90, (0.04, 0.14), S1 - 60, 2.4, 2, 0.22, -0.06, power=1.0)
RK = rock.passage(cut, 0.0, 0.0, PPM, 'basalt', 57, depth=0.55, reach=7.5, loose=loose, extra=heap, silt=0.22, facet=(0.3, 1.0))
sdist = RK['sd']; wallm = RK['wall']                                                         # metres from the passage; where the caller's wall may show
dist_out = np.clip(sdist, 0, None)
# the old rock's random draws, kept so the carved figures behind the paintings stay where they were
rng.uniform(0.8, 3.2, 120)
for _ in range(170):
    rng.uniform(S0, S1); rng.uniform(Y0, Y1); rng.uniform(1.0, 2.1)
    for k in range(int(rng.uniform(8, 30))): rng.normal(0, 0.05)
# ---- the passage's back wall: plaster on the rock, registers and a frieze above the floor's line, carved and painted
v = YY - FS                                                                                   # metres above the passage's line (negative is up)
car = Carver((NY, NX))
FIG = ['god', 'man', 'mummy', 'ba', 'vulture', 'owl', 'cobra', 'ka', 'akh', 'scarab', 'boat']
SM = ['ankh', 'djed', 'sa', 'wedjat', 'sun', 'star', 'water', 'nun', 'shen', 'nfr', 'hotep', 'reed', 'bread', 'house', 'road', 'night', 'sky', 'heart', 'fish', 'eye', 'pool']
def colpx(sv): return (S1 - sv) * PPM
def rowpx(yv): return (yv - Y0) * PPM
x = 1.0
while x < LEN - 1:
    fsx = float(smooth_floor(np.array([x]))[0]); rfx = float(roof_fn(np.array([x]))[0]); ht = fsx - rfx
    if 68 <= x <= 72 or 56 <= x <= 64 or 34 <= x <= 35.6 or 49 <= x <= 50.6 or ht < 4.2: x += 0.8; continue
    regs = [(-0.85, -2.6), (-2.7, -4.35)] if not (35.4 < x < 49) else [(-0.85, -4.0), (-4.2, -6.6)]
    for (vb, vt) in regs:
        if rng.random() < 0.55:
            big = (vb - vt) * 0.92; car.sign(FIG[rng.integers(len(FIG))], colpx(x), rowpx(fsx + vb - 0.05), big * PPM, paint=int(rng.integers(0, 6)))
        else:
            n = int((vb - vt) / 0.52)
            for k in range(n): car.sign(SM[rng.integers(len(SM))], colpx(x), rowpx(fsx + vt + 0.08 + k * 0.52), 0.42 * PPM, paint=int(rng.integers(0, 6)) if rng.random() < 0.5 else 0, anchor='mt')
    x += rng.uniform(1.0, 1.7)
reliefH, fig, pidx = car.relief(PPM, depth=0.07, soft=0.05)
lines = sum(np.clip(1 - np.abs(v - lv) / 0.025, 0, 1) for lv in (-0.78, -2.65, -4.4))
lines = lines * ((v > -4.6) & ~((SS > 35.4) & (SS < 49)))
ph_ = (SS % 0.34) / 0.34
kh = ((np.abs(ph_ - 0.5) < 0.2) & (v < -4.45) & (v > -4.85) & ~((SS > 35.4) & (SS < 49))).astype(float)
low = np.clip(1 - (F - YY) / 1.6, 0, 1)                                                     # damp undermines the plaster low on the walls
pg = noise((NY, NX), PPM, 3.0, 8, 4) + 0.25 * low + 0.12 * (noise((NY, NX), PPM, 0.5, 9, 3) - 0.5)
plaster_gone = np.clip((pg - 0.69) * 9, 0, 1)                                                # a few large ragged scars, never spots
fallzone = np.clip(1 - np.abs(SS - 60) / 5.5, 0, 1) * np.clip((noise((NY, NX), PPM, 1.0, 18, 3) - 0.35) * 4, 0, 1); plaster_gone = np.maximum(plaster_gone, fallzone)
wear = noise((NY, NX), PPM, 0.35, 10, 3); fine = noise((NY, NX), PPM, 0.06, 11, 2)
wallH = 0.004 * fine + 0.01 * wear + reliefH - 0.02 * lines + 0.015 * kh
wallH = wallH * (1 - plaster_gone) + plaster_gone * (-0.035 + 0.05 * noise((NY, NX), PPM, 0.3, 12, 3))   # the rough stone behind, a little recessed: its lip catches the light
cracks = np.zeros((NY, NX)); ci_ = Image.new('L', (NX, NY), 0); dc = ImageDraw.Draw(ci_)
for _ in range(26):
    cx = rng.uniform(0, LEN); cy = float(roof_fn(np.array([cx]))[0]); pts = []
    fl = float(floor_fn(np.array([cx]))[0])
    while cy < fl: pts.append((colpx(cx), rowpx(cy))); cx += rng.normal(0, 0.12); cy += rng.uniform(0.1, 0.3)
    if len(pts) > 1: dc.line(pts, fill=255, width=2)
cracks = np.asarray(ci_) / 255.0
wallH -= 0.03 * cracks * (1 - plaster_gone)
H = wallH
# ---- light and colour
dif, n = shade(H, PPM, 1.1)
occ = ao(H, PPM, 5.0, 0.3)
plaster = STONE * (0.88 + 0.16 * noise((NY, NX), PPM, 3.0, 13, 3))[..., None] * (0.94 + 0.08 * wear)[..., None]
behind = STONE * 0.84 * (0.88 + 0.22 * noise((NY, NX), PPM, 0.4, 19, 3))[..., None]           # the rough cut stone under the plaster: darker, not black
col = plaster * (1 - plaster_gone[..., None]) + behind * plaster_gone[..., None]              # (10.0.0) the wall runs on behind the rock's broken edge (a band of another colour there drew the true outline as a ruled line)
col = np.where(cut[..., None], paint_over(col, fig, pidx, wear), col)
col = col * (1 - 0.18 * (np.dstack([lines] * 3) > 0.3))
stain = np.clip((noise((NY, NX), PPM, 0.5, 15, 2) - 0.55) * 4, 0, 1) * np.clip(np.sin(SS * 3.1 + 0.4 * noise((NY, NX), PPM, 1, 16, 2) * 6) * 0.5 + 0.5, 0, 1) ** 6
col = col * (1 - 0.1 * (stain * inside)[..., None])                                         # mineral streaks run down from the roof
damp = np.clip(1 - (F - YY) / 1.2, 0, 1) * inside; col = col * (1 - 0.22 * damp[..., None])   # damp and dirt low on the walls
col = col * (0.42 + 0.7 * dif)[..., None] * occ[..., None]
silt = (inside & (base_floor(SS) - YY < 0.25 + 0.15 * noise((NY, NX), PPM, 0.8, 17, 2))).astype(float)
col = col * (1 - 0.6 * silt[..., None]) + np.array([128, 124, 114]) * 0.6 * silt[..., None]
# the pockets: lit from within (their stone the palest here), a smudge of soot over the flame, a ledge and bowl; (10.0.0) its mouth is the rock's own hewn edge (tools/rock), no drawn rim
FIRES = []
for (pc, pw, ph) in POCKETS:
    fl = float(smooth_floor(np.array([pc]))[0]); rbase = fl - (7.5 if 35.4 < pc < 49 else 5.0); top = rbase - ph
    dome = inside & (np.abs(SS - pc) < pw / 2) & (YY < rbase)
    soot = np.exp(-(((SS - pc) / 0.45) ** 2) - (((YY - (top + 0.25)) / 0.35) ** 2)) * dome
    col = col * (1 - 0.35 * soot[..., None])
    led = (np.abs(SS - pc) < 0.5) & (YY > rbase - 0.66) & (YY < rbase - 0.54)
    col = np.where(led[..., None], np.array([118, 116, 110.0]), col)
    bowl = (np.abs(SS - pc) < 0.22 - 0.5 * np.clip(YY - (rbase - 0.78), 0, 0.2)) & (YY > rbase - 0.78) & (YY < rbase - 0.66)
    col = np.where(bowl[..., None], np.array([70, 66, 60.0]), col)
    FIRES.append({'s': pc, 'y': round(rbase - 0.78, 3), 'wy': round(rbase - 0.42, 3), 'half': round(pw / 2 * 0.86, 3), 'big': 1.0 if pw < 4 else 1.3})
# a lamp in a niche halfway down the shaft's far wall
nx_, ny_ = 70.0, 11.6
# (10.0.0) the niche is cut into the wall (tools/rock recess): chisel faces leaning in, its back in their shadow (it was a dark rectangle)
nm = (np.abs(SS - nx_) < 0.34) & (YY > ny_ - 0.8) & (YY < ny_) & ((YY > ny_ - 0.62) | (((SS - nx_) / 0.34) ** 2 + ((YY - (ny_ - 0.62)) / 0.18) ** 2 < 1))
nj, ni = np.nonzero(nm); j0, j1, i0, i1 = nj.min() - 40, nj.max() + 40, ni.min() - 40, ni.max() + 40
ncol = np.zeros((NY, NX, 3)); na = np.zeros((NY, NX)); ncol[j0:j1, i0:i1], na[j0:j1, i0:i1] = rock.recess(nm[j0:j1, i0:i1], i0 / PPM, j0 / PPM, PPM, 'limestone', 77, depth=0.32)
FIRES.append({'s': nx_, 'y': ny_ - 0.05, 'big': 0.7})
STANDS = [1.6, 13.0, 24.0, 39.0, 46.0, 53.2, 76.0, 90.0, 105.0]   # (9.17.1) two in the gallery: it was the one dark stretch
for st in STANDS: FIRES.append({'s': st, 'y': round(float(floor_fn(np.array([st]))[0]) - 1.88, 3), 'big': 2.0, 'stand': 1})
# (10.0.0) the rock's shadow and recess shade fall on the wall behind it; then the rock itself, and the niche
col = col * (0.5 + 0.5 * RK['shade'])[..., None]                                             # (the wall is lit by the fires in front of it: the rock's shadow on it is a shade, not a black band)
col = np.where(na[..., None] > 0.5, ncol * 0.9, col)
ra = RK['a'][..., None]; col = RK['rgb'] * ra + col * (1 - ra)
col = water(col, 0.14)
# (10.0.0) how the rock ends: the light stops. Solid everywhere; from 4-7 m out it darkens to the fill the game lays
# under the picture (js/tunnel.js, rgb 9 11 14), unevenly, so there is no edge to see and nothing to see through.
FILL = np.array([9, 11, 14.0])
far = np.clip((sdist - 1.5) / 5.0, 0, 1)                                                     # by distance alone: a noisy fade read as smoke lying on the rock
far = np.maximum(far, np.clip((np.maximum(-6 - SS, SS - LEN - 6)) / 3, 0, 1)); far = far * far * (3 - 2 * far)
col = col * (1 - far[..., None]) + FILL * far[..., None]
img = np.dstack([np.clip(col, 0, 255), np.full((NY, NX), 255.0)]).astype(np.uint8)
Image.fromarray(img, 'RGBA').save('assets/temple/tunnel.webp', quality=88, method=6)
# how far the fall's heap stands from the floor the game holds him on (it should stay near it)
hm = (RK['z'] > -0.5) & (RK['a'] > 0.5) & (YY < base_floor(SS)) & (YY > R + 0.3); sel = (s > 57) & (s < 63) & hm.any(0)
top = np.argmax(hm, axis=0) / PPM + Y0; print('heap top above the game floor (m, negative is above): min %.2f mean %.2f' % (float((top - floor_fn(s))[sel].min()), float((top - floor_fn(s))[sel].mean())))
# the shape for the game: floor and roof every 0.25 m from the east end, and the fires
ss = np.arange(0, LEN + 0.001, 0.25)
json.dump({'len': LEN, 'step': 0.25, 'floor': [round(float(v), 3) for v in floor_fn(ss)], 'roof': [round(float(v), 3) for v in roof_fn(ss)],
           'fires': FIRES, 'stands': STANDS, 'pic': {'ppm': PPM, 's1': S1, 'y0': Y0}}, open('assets/temple/tunnel.json', 'w'))
print('baked tunnel', NX, 'x', NY, 'fires', len(FIRES))
