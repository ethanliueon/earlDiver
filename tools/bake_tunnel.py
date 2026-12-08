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
# (9.17.3, owner: "the rock beside it is just cut out... its just the shape and realism of it... kind of blocky") no ruled
# line in the cut: the passage's outline is smoothed so every corner, lintel and step nosing is worn round, then pushed in
# and out unevenly (more along the roof, where the rock was broken out, with a few bites gone from it), so floor, roof,
# steps and domes wander as hewn rock does. The game's swimming shape (tunnel.json) keeps the plain lines: the change is
# under 0.3 m and he keeps 0.42 m from them.
sd = (ndimage.distance_transform_edt(inside) - ndimage.distance_transform_edt(~inside)) / PPM
sd = ndimage.gaussian_filter(sd, 0.14 * PPM)
roofside = np.clip((F - YY) / np.maximum(F - R, 0.5), 0, 1)                                   # 0 at the floor, 1 at the roof
wob = 0.11 * (noise((NY, NX), PPM, 0.9, 91, 3) - 0.5) * 2 + 0.045 * (noise((NY, NX), PPM, 0.18, 92, 2) - 0.5) * 2
bites = np.clip((noise((NY, NX), PPM, 0.7, 93, 3) - 0.66) * 3.5, 0, 1) * roofside ** 3 * 0.32  # pieces broken from the roof
inside = sd + wob * (0.5 + roofside) + bites > 0
dist_out = ndimage.distance_transform_edt(~inside) / PPM                                     # metres from the passage
# ---- the rock in section: the seamount's rock in beds, as the game's own ground is drawn inside (render.js groundDark):
# layers of uneven thickness that wander, swell and pinch out, each its own shade, their partings broken here and there,
# a few long fractures across them; dark, so it stays behind the passage (crazy-paving blocks and ruled columns failed)
warp = 1.6 * (noise((NY, NX), PPM, 14.0, 3, 3) - 0.5) + 1.1 * (noise((NY, NX), PPM, 4.0, 20, 3) - 0.5) + 0.25 * (noise((NY, NX), PPM, 0.8, 21, 2) - 0.5)   # (9.17.3, owner: "blocky") beds that bend and pinch, never ruled stripes
bedv = YY + warp + 0.04 * SS
edges = np.cumsum(np.concatenate([[Y0 - 3], rng.uniform(0.8, 3.2, 120)]))
bi = np.clip(np.searchsorted(edges, bedv) - 1, 0, len(edges) - 2); b0, b1 = edges[bi], edges[bi + 1]
ub = (bedv - b0) / (b1 - b0)
seam = 1 - 0.3 * (1 - np.clip(np.minimum(ub, 1 - ub) * (b1 - b0) / 0.06, 0, 1)) * np.clip((noise((NY, NX), PPM, 2.5, 4, 3) - 0.42) / 0.12, 0, 1)   # partings faint and broken
tone = rng.uniform(0.86, 1.1, len(edges))[bi] * (0.82 + 0.36 * noise((NY, NX), PPM, 3.0, 22, 3))   # mottled within a bed, so none reads as a stripe
frac = np.zeros((NY, NX)); fi = Image.new('L', (NX, NY), 0); fd = ImageDraw.Draw(fi)
for _ in range(170):
    x0 = rng.uniform(S0, S1); y0 = rng.uniform(Y0, Y1); a0 = rng.uniform(1.0, 2.1); pts = []
    for k in range(int(rng.uniform(8, 30))): pts.append(((S1 - x0) * PPM, (y0 - Y0) * PPM)); x0 += np.cos(a0) * 0.25 + rng.normal(0, 0.05); y0 += np.sin(a0) * 0.25
    fd.line(pts, fill=255, width=1)
frac = ndimage.gaussian_filter(np.asarray(fi) / 255.0, 0.7)
rockH = 0.08 * noise((NY, NX), PPM, 1.6, 5, 4) + 0.025 * noise((NY, NX), PPM, 0.22, 6, 2) - 0.04 * (1 - seam) - 0.05 * frac + 0.04 * np.sin(ub * np.pi)
cutband = np.clip(1 - dist_out / 0.6, 0, 1) * (~inside)                                      # the cutters' broken edge round the passage
rockH += cutband * 0.1 * (noise((NY, NX), PPM, 0.3, 7, 3) - 0.5)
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
H = np.where(inside, wallH, rockH - 0.15)
# ---- light and colour
dif, n = shade(H, PPM, 1.1)
occ = ao(H, PPM, 5.0, 0.3)
plaster = STONE * (0.88 + 0.16 * noise((NY, NX), PPM, 3.0, 13, 3))[..., None] * (0.94 + 0.08 * wear)[..., None]
rockc = BASALT * tone[..., None] * (0.82 + 0.25 * noise((NY, NX), PPM, 2.5, 14, 3))[..., None] * (0.62 + 0.38 * seam)[..., None] * (1 - 0.3 * frac)[..., None]
behind = STONE * 0.84 * (0.88 + 0.22 * noise((NY, NX), PPM, 0.4, 19, 3))[..., None]           # the rough cut stone under the plaster: darker, not black
col = np.where(inside[..., None], plaster * (1 - plaster_gone[..., None]) + behind * plaster_gone[..., None], rockc)
col = np.where(inside[..., None], paint_over(col, fig, pidx, wear), col)
col = col * (1 - 0.18 * (np.dstack([lines] * 3) > 0.3))
stain = np.clip((noise((NY, NX), PPM, 0.5, 15, 2) - 0.55) * 4, 0, 1) * np.clip(np.sin(SS * 3.1 + 0.4 * noise((NY, NX), PPM, 1, 16, 2) * 6) * 0.5 + 0.5, 0, 1) ** 6
col = col * (1 - 0.1 * (stain * inside)[..., None])                                         # mineral streaks run down from the roof
damp = np.clip(1 - (F - YY) / 1.2, 0, 1) * inside; col = col * (1 - 0.22 * damp[..., None])   # damp and dirt low on the walls
col = col * (0.42 + 0.7 * dif)[..., None] * occ[..., None]
silt = (inside & (F - YY < 0.25 + 0.15 * noise((NY, NX), PPM, 0.8, 17, 2))).astype(float)
col = col * (1 - 0.6 * silt[..., None]) + np.array([128, 124, 114]) * 0.6 * silt[..., None]
# the pockets: lit from within (their stone the palest here), a smudge of soot over the flame, a carved rim, a ledge and bowl
FIRES = []
for (pc, pw, ph) in POCKETS:
    fl = float(smooth_floor(np.array([pc]))[0]); rbase = fl - (7.5 if 35.4 < pc < 49 else 5.0); top = rbase - ph
    dome = inside & (np.abs(SS - pc) < pw / 2) & (YY < rbase)
    soot = np.exp(-(((SS - pc) / 0.45) ** 2) - (((YY - (top + 0.25)) / 0.35) ** 2)) * dome
    col = col * (1 - 0.35 * soot[..., None])
    rim = (~inside) & (np.abs(SS - pc) < pw / 2 + 0.15) & (dist_out < 0.16) & (YY < rbase + 0.1)
    col = np.where(rim[..., None], col * 0.6 + np.array([150, 148, 142]) * 0.4, col)
    led = (np.abs(SS - pc) < 0.5) & (YY > rbase - 0.66) & (YY < rbase - 0.54)
    col = np.where(led[..., None], np.array([118, 116, 110.0]), col)
    bowl = (np.abs(SS - pc) < 0.22 - 0.5 * np.clip(YY - (rbase - 0.78), 0, 0.2)) & (YY > rbase - 0.78) & (YY < rbase - 0.66)
    col = np.where(bowl[..., None], np.array([70, 66, 60.0]), col)
    FIRES.append({'s': pc, 'y': round(rbase - 0.78, 3), 'wy': round(rbase - 0.42, 3), 'half': round(pw / 2 * 0.86, 3), 'big': 1.0 if pw < 4 else 1.3})
# a lamp in a niche halfway down the shaft's far wall
nx_, ny_ = 70.0, 11.6
niche = (np.abs(SS - nx_) < 0.32) & (YY > ny_ - 0.75) & (YY < ny_) & inside
col = np.where(niche[..., None], col * 0.45, col)
FIRES.append({'s': nx_, 'y': ny_ - 0.05, 'big': 0.7})
STANDS = [1.6, 13.0, 24.0, 39.0, 46.0, 53.2, 76.0, 90.0, 105.0]   # (9.17.1) two in the gallery: it was the one dark stretch
for st in STANDS: FIRES.append({'s': st, 'y': round(float(floor_fn(np.array([st]))[0]) - 1.88, 3), 'big': 2.0, 'stand': 1})
# fallen blocks on the mound: dressed stones broken from the roof, lying anyhow
blk = np.zeros((NY, NX), bool); bf = np.zeros((NY, NX))
for _ in range(16):
    c = rng.uniform(RUBBLE[0] + 0.5, RUBBLE[1] - 0.5); w = rng.uniform(0.5, 1.2); h = rng.uniform(0.35, 0.7); a = rng.uniform(-0.5, 0.5)
    fy = float(floor_fn(np.array([c]))[0]) + rng.uniform(-0.1, 0.25)
    u_ = (SS - c) * np.cos(a) + (YY - (fy - h / 2)) * np.sin(a); w_ = -(SS - c) * np.sin(a) + (YY - (fy - h / 2)) * np.cos(a)
    b = (np.abs(u_) < w / 2) & (np.abs(w_) < h / 2) & (np.abs(u_) + np.abs(w_) < w / 2 + h / 2 - 0.08)
    blk |= b; bf = np.where(b, np.where(w_ < -h / 2 + 0.08, 1.2, np.where(u_ < 0, 1.0, 0.8)), bf)
col = np.where(blk[..., None], STONE * 0.85 * bf[..., None] * (0.9 + 0.15 * wear[..., None]), col)
col = water(col, 0.14)
# alpha: the passage and its blocks solid; the rock solid near it, fading into the dark within 5-7 m
alpha = np.where(inside | blk, 1.0, np.clip(1 - (dist_out - 4.0 - 2.5 * noise((NY, NX), PPM, 2.0, 94, 3)) / 3.0, 0, 1))   # (9.17.3) the rock fades into the dark raggedly, never along an outline
alpha = np.where((SS < -6) | (SS > LEN + 6), alpha * np.clip(1 - (np.maximum(-6 - SS, SS - LEN - 6)) / 3, 0, 1), alpha)
img = np.dstack([np.clip(col, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
Image.fromarray(img, 'RGBA').save('assets/temple/tunnel.webp', quality=86, method=6)
# the shape for the game: floor and roof every 0.25 m from the east end, and the fires
ss = np.arange(0, LEN + 0.001, 0.25)
json.dump({'len': LEN, 'step': 0.25, 'floor': [round(float(v), 3) for v in floor_fn(ss)], 'roof': [round(float(v), 3) for v in roof_fn(ss)],
           'fires': FIRES, 'stands': STANDS, 'pic': {'ppm': PPM, 's1': S1, 'y0': Y0}}, open('assets/temple/tunnel.json', 'w'))
print('baked tunnel', NX, 'x', NY, 'fires', len(FIRES))
