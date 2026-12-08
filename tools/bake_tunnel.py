# (9.15.3; docs/PLAN_TUNNEL.md step 8) The tunnel behind the doorway, seen in cross-section: a corridor 110 m long and 5 m
# high cut through the seamount, sloping gently down to the west, its far wall dressed and carved as an Egyptian tomb
# corridor's: a dado at the foot, two registers of signs in sunk relief (large figures with columns of smaller signs
# between them, as the walls of the Valley of the Kings' corridors are written), register lines, a kheker frieze under
# the roof; a few signs keep a trace of their old paint (red ochre, Egyptian blue) in the groove; the face flaked away in
# patches, cracked, silted on every ledge; a few blocks fallen on the floor. Five air pockets are cut up into the roof,
# each a dome with a stone ledge and a bowl on it where an old fire burns (the flame and the water line are live, in
# js/tunnel.js), the dome's stone blackened with soot above it. The cut rock above the roof and under the floor fades out
# so the world's own rock (drawn round it) shows. References: KV corridors (KV9, KV11, KV17; Wikimedia Commons "KV17
# corridor", "Tomb of Ramesses VI corridor"), the kheker frieze, sunk relief with paint traces (Medinet Habu). The signs are
# the game's own hieroglyph font. A height field lit from the upper left; true colour; the game's light and water veil
# do the rest.
# Usage: python3 tools/bake_tunnel.py -> assets/temple/tunnel.webp (40 px to the metre, the floor line at row FY, the
# east end at the picture's right edge)
import json, os, re, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from fontTools.ttLib import TTFont

PPM = 40
LEN, HT, POCK, PW, PH = 110.0, 5.0, [16, 36, 58, 80, 98], 3.4, 1.8      # keep in step with js/tunnel.js TUN
TOP, BOT = HT + PH + 0.5, 0.7                                         # metres of picture above and below the floor line
NX, NY = int(LEN * PPM), int((TOP + BOT) * PPM); FY = int(TOP * PPM)
u = np.arange(NX)[None, :] / PPM                                       # metres from the WEST end (picture's left)
v = (np.arange(NY)[:, None] - FY) / PPM                                # metres from the floor line, down positive
U = np.broadcast_to(u, (NY, NX)); V = np.broadcast_to(v, (NY, NX))
rng = np.random.default_rng(31)
def noise(scale, seed, octaves=4):
    r = np.random.default_rng(seed); out = np.zeros((NY, NX)); a = 1.0; tot = 0
    for o in range(octaves):
        s = scale / 2 ** o; g = r.random((int(NY / PPM / s) + 3, int(NX / PPM / s) + 3))
        out += a * ndimage.zoom(g, (NY / g.shape[0] * 1.03, NX / g.shape[1] * 1.03), order=3)[:NY, :NX]; tot += a; a *= 0.5
    return out / tot
# ---- the corridor's section: floor line v = 0, roof v = -HT, pockets as domes (east end at u = LEN: pockets are measured from the east)
roof = np.full((1, NX), -HT)
for pc in POCK:
    c = LEN - pc; d = np.abs(u - c) / (PW / 2)
    roof = np.minimum(roof, np.where(d < 1, -HT - PH * np.sqrt(np.clip(1 - d ** 2, 0, 1)) ** 0.8, -HT))
inside = (V < 0) & (V > roof)
wall_cut = (V >= 0) & (V < 0.35)                                           # the floor's cut edge, fading below
roof_cut = (V <= roof) & (V > roof - 0.3)
# ---- the far wall's carving
tmp = os.path.join(tempfile.gettempdir(), 'hiero_tun.ttf'); f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(tmp)
HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
gimg = Image.new('L', (NX, NY), 0); dg = ImageDraw.Draw(gimg)
paint = Image.new('L', (NX, NY), 0); dp = ImageDraw.Draw(paint)           # 1 = ochre, 2 = blue traces
FIG = ['god', 'man', 'mummy', 'ba', 'vulture', 'owl', 'cobra', 'scarab', 'boat', 'ka']
SM = ['ankh', 'djed', 'sa', 'wedjat', 'sun', 'star', 'water', 'nun', 'shen', 'nfr', 'hotep', 'reed', 'bread', 'house', 'road', 'night', 'sky', 'heart', 'fish', 'eye', 'pool', 'mouth']
REG = [(-0.75, -2.55), (-2.65, -4.35)]                                    # the two registers (bottom, top) in v
fbig, fsm = ImageFont.truetype(tmp, int(1.35 * PPM)), ImageFont.truetype(tmp, int(0.42 * PPM))
x = 1.2
while x < LEN - 1.5:
    if any(abs(x - (LEN - pc)) < PW / 2 + 0.4 for pc in POCK) and rng.random() < 0.0: pass
    for (vb, vt) in REG:
        if rng.random() < 0.55:   # a large figure, standing on the register line
            nm = FIG[rng.integers(len(FIG))]; px, py = x * PPM, (vb - 0.08) * PPM + FY
            if nm in HG: dg.text((px, py), HG[nm], font=fbig, fill=255, anchor='ms')
            pv = rng.random()
            if pv < 0.25: dp.text((px, py), HG[nm], font=fbig, fill=1, anchor='ms')
            elif pv < 0.38: dp.text((px, py), HG[nm], font=fbig, fill=2, anchor='ms')
        else:                      # a column of small signs, read top to bottom
            n = int((vb - vt) / 0.5); col = [SM[rng.integers(len(SM))] for _ in range(n)]
            for k, nm in enumerate(col):
                px, py = x * PPM, (vt + 0.1 + k * 0.5) * PPM + FY
                if nm in HG: dg.text((px, py), HG[nm], font=fsm, fill=255, anchor='mt')
                if rng.random() < 0.18: dp.text((px, py), HG[nm], font=fsm, fill=1 + int(rng.random() < 0.4), anchor='mt')
    x += rng.uniform(1.0, 1.6)
sign = ndimage.gaussian_filter(np.asarray(gimg).astype(float) / 255, 0.9)
pnt = np.asarray(paint)
# kheker frieze under the roof: tall bundles, each a stem with two knots and a rounded top
kh = np.zeros((NY, NX)); kv0, kv1 = -4.42, -4.92
ph_ = (u % 0.34) / 0.34
kshape = (np.abs(ph_ - 0.5) < 0.22 - 0.08 * (np.abs(V - (kv0 + kv1) / 2) < 0.05)) & (V < kv0) & (V > kv1 + 0.06 * np.cos((ph_ - 0.5) * 6))
kh[kshape] = 1
for kn in (-4.58, -4.74): kh[(np.abs(V - kn) < 0.025) & kshape] = 0.4
# register and dado lines (grooves)
lines = np.zeros((NY, NX))
for lv in (-0.7, -2.6, -4.38): lines += np.clip(1 - np.abs(V - lv) / 0.025, 0, 1)
dado = (V > -0.62) & (V < 0)
# ---- heights
wear = noise(0.4, 3, 3); fine = noise(0.05, 4, 2); big = noise(3.0, 5, 3)
flake = np.clip((noise(1.6, 6, 3) - 0.7) * 7, 0, 1) * (V < -0.1)        # patches where the dressed face came away
h = 0.02 * wear + 0.006 * fine - 0.05 * sign - 0.03 * lines + 0.03 * kh - 0.012 * dado
h = h * (1 - flake) + flake * (-0.022 + 0.03 * noise(0.12, 7, 3))   # a shallow scar of rough stone, never a stain
crack = np.zeros((NY, NX))
for _ in range(14):                                                        # long cracks wandering down the wall
    cx = rng.uniform(1, LEN - 1); cy = -HT; pts = []
    while cy < 0: pts.append((cx * PPM, cy * PPM + FY)); cx += rng.normal(0, 0.12); cy += rng.uniform(0.1, 0.3)
    ci = Image.new('L', (NX, NY), 0); ImageDraw.Draw(ci).line(pts, fill=255, width=2); crack = np.maximum(crack, np.asarray(ci) / 255 * (rng.random() < 0.7))
h -= 0.04 * crack
gy, gx = np.gradient(ndimage.gaussian_filter(h, 0.7) * PPM * 1.2)
n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
L = np.array([-0.5, -0.68, 0.53]); L /= np.linalg.norm(L)
dif = np.clip((n * L).sum(2), 0, 1); ao = np.clip(1 - (ndimage.gaussian_filter(h, 5) - h) * 7, 0.5, 1)
stone = np.dstack([130 + 16 * wear, 122 + 14 * wear, 108 + 12 * wear]) * (0.9 + 0.18 * big)[..., None]
stone = stone * (1 - 0.04 * flake[..., None])
col = stone * (1 - 0.3 * sign[..., None])
col = np.where((pnt == 1)[..., None] & (sign[..., None] > 0.2), col * 0.7 + np.array([150, 70, 46]) * 0.3, col)       # red ochre in the groove
col = np.where((pnt == 2)[..., None] & (sign[..., None] > 0.2), col * 0.72 + np.array([60, 96, 120]) * 0.28, col)      # Egyptian blue
col = np.where(dado[..., None], col * 0.82, col)
col = col * (0.4 + 0.72 * dif)[..., None] * ao[..., None]
silt = np.clip(-n[..., 1] - 0.3, 0, 1) * 0.5 + np.clip((V + 0.35) / 0.35, 0, 1) * 0.55 * (V < 0)   # on every ledge, and banked at the foot
col = col * (1 - silt[..., None]) + np.array([112, 104, 88]) * silt[..., None] * (0.6 + 0.4 * dif)[..., None]
# soot over each fire: the dome's stone blackened above where the bowl stands
for pc in POCK:
    c = LEN - pc; sd = np.exp(-(((U - c) / 0.9) ** 2) - (((V - (-HT - PH + 0.3)) / 0.9) ** 2))
    col = col * (1 - 0.7 * sd[..., None])
    led = (np.abs(U - c) < 0.55) & (V > -HT - 0.62) & (V < -HT - 0.5)        # the ledge the bowl stands on
    col = np.where(led[..., None], np.array([96, 90, 80]) * (0.8 + 0.3 * wear[..., None]), col)
    bowl = (np.abs(U - c) < 0.24 - 0.5 * np.clip(V - (-HT - 0.74), 0, 0.2)) & (V > -HT - 0.74) & (V < -HT - 0.62)
    col = np.where(bowl[..., None], np.array([70, 64, 56]) * (0.8 + 0.4 * np.clip((V - (-HT - 0.74)) / 0.12, 0, 1))[..., None], col)
# fallen blocks on the floor, in front of the wall
fb = np.zeros((NY, NX), bool); fbk = np.zeros((NY, NX))
for _ in range(6):   # each a dressed block come down from the roof: its lit top, its face, a chipped corner, sunk in the silt
    c = rng.uniform(4, LEN - 4); w = rng.uniform(0.7, 1.4); hh = rng.uniform(0.4, 0.75)
    blk = (np.abs(U - c) < w / 2) & (V > -hh + 0.1 * np.clip((U - c) / w + 0.5, 0, 1) * (rng.random() < 0.5)) & (V < 0.0)
    chip = ((U - (c + w / 2)) - (V + hh) > -0.16)   # the top east corner knocked off
    blk &= ~chip; fb |= blk
    topk = blk & (V < -hh + 0.07 + 0.1)
    fbk = np.where(blk, np.where(topk, 1.18, 0.86 - 0.25 * np.clip((V + hh) / hh, 0, 1) * 0 + 0.1 * np.clip(-(U - c) / w, 0, 0.5)), fbk)
bl = 0.88 + 0.18 * noise(0.25, 9, 2)
blkcol = np.dstack([128 * bl, 120 * bl, 104 * bl]) * fbk[..., None]
blkcol = blkcol * (1 - 0.35 * np.clip((V + 0.18) / 0.18, 0, 1))[..., None]          # silt banked against its foot shades it
col = np.where(fb[..., None], blkcol, col)
# the cut edges: the floor's section dark under the line, the roof's thickness, fading out into the world's rock
cutc = np.array([52, 50, 46]) * (0.8 + 0.3 * noise(0.2, 11, 2))[..., None]
col = np.where(wall_cut[..., None] | roof_cut[..., None], cutc, col)
alpha = np.where(inside | fb, 1.0, 0.0)
alpha = np.where(wall_cut, np.clip(1 - V / 0.35, 0, 1), alpha)
alpha = np.where(roof_cut, np.clip(1 - (roof - V) / 0.3, 0, 1), alpha)
# the ends: the corridor runs on past both (the far end opens into the hall, the near end is the door)
img = np.dstack([np.clip(col, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
os.makedirs('assets/temple', exist_ok=True)
Image.fromarray(img, 'RGBA').save('assets/temple/tunnel.webp', quality=88, method=6)
print('baked assets/temple/tunnel.webp', NX, 'x', NY, 'FY', FY)
