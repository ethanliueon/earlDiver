# (9.7.0, owner: "it's never a gradient, it's always an effect... it doesn't look like particles, it looks like power")
# A mock-up clip: one item in all six rarities, each with its own effect following the item's own shape, so the owner can
# judge the ladder moving before anything goes into the game. Pinpricks are sharp points, sparks thin tapered slivers
# (philosophy 3); runes are engraved strokes cut into the item, the light running along them.
# Usage: python3 tools/rarity_effects_mock.py <item.png> <out.mp4>   (the item picture from the game's own painter)
import sys, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
TW, TH, FPS, N = 420, 300, 30, 120                    # a tile, frames per second, frames (a 4 s loop)
BOARD = np.array([12, 16, 24], float)
TIERS = [('COMMON', (186, 188, 184)), ('RARE', (128, 176, 112)), ('UNIQUE', (169, 135, 198)),
         ('EXOTIC', (132, 160, 255)), ('LEGENDARY', (150, 212, 240)), ('MYTHICAL', (206, 228, 255))]
FONT = '/tmp/claude-0/-home-user-earldiver/b41c1f7e-0b97-5070-b71a-d1c24bdba339/scratchpad/alegsc700.ttf'
rng = np.random.default_rng(3)

item = Image.open(SRC).convert('RGBA'); bb = item.getbbox(); item = item.crop(bb); item.thumbnail((300, 180), Image.LANCZOS)
ia = np.asarray(item).astype(float) / 255; ih, iw = ia.shape[:2]
ox, oy = (TW - iw) // 2, (TH - ih) // 2 + 12
A = np.zeros((TH, TW)); A[oy:oy + ih, ox:ox + iw] = ia[..., 3]
RGB = np.zeros((TH, TW, 3)); RGB[oy:oy + ih, ox:ox + iw] = ia[..., :3]
inside = A > 0.5
edge = inside & ~ndimage.binary_erosion(inside, iterations=2)
ey, ex = np.nonzero(edge)
yy, xx = np.mgrid[0:TH, 0:TW].astype(float)

# runes: a few angular glyphs cut into the item (a stem with short branches, like old marks), kept well inside it
deep = ndimage.binary_erosion(inside, iterations=9)
dy_, dx_ = np.nonzero(deep)
runes = []
cyc = np.nonzero(deep.any(axis=0))[0]; xs = np.linspace(cyc.min() + 40, cyc.max() - 30, 3)
for k, cx in enumerate(xs):
    col_ = np.nonzero(deep[:, int(cx)])[0]; cy = int(col_.mean()) if len(col_) else TH // 2
    s = 12; kind = k % 3
    if kind == 0: pts = [[(cx, cy - s), (cx, cy + s)], [(cx, cy - s * 0.4), (cx + s * 0.5, cy), (cx, cy + s * 0.4), (cx - s * 0.5, cy), (cx, cy - s * 0.4)]]
    elif kind == 1: pts = [[(cx, cy - s), (cx, cy + s)], [(cx - s * 0.6, cy - s * 0.2), (cx, cy - s * 0.75), (cx + s * 0.6, cy - s * 0.2)], [(cx - s * 0.6, cy + s * 0.5), (cx, cy - 0.0), (cx + s * 0.6, cy + s * 0.5)]]
    else: pts = [[(cx - s * 0.5, cy - s), (cx - s * 0.5, cy + s)], [(cx + s * 0.5, cy - s), (cx + s * 0.5, cy + s)], [(cx - s * 0.5, cy - s * 0.3), (cx + s * 0.5, cy + s * 0.3)]]
    runes.append(pts)
def stroke_mask(pts_list, w=1):
    im = Image.new('L', (TW, TH), 0); d = ImageDraw.Draw(im)
    for seg in pts_list: d.line(seg, fill=255, width=w, joint='curve')
    return np.asarray(im) / 255.0
RUNE = stroke_mask([seg for r in runes for seg in r], 2)
# the light running along each rune's strokes: a parameter along each stroke
RUNE_T = np.zeros((TH, TW))
for r in runes:
    for i, seg in enumerate(r):
        m = stroke_mask([seg], 3) > 0.3; (x0, y0), (x1, y1) = seg[0], seg[-1]
        L = np.hypot(x1 - x0, y1 - y0) or 1
        t = ((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / (L * L)
        RUNE_T[m] = (np.clip(t[m], 0, 1) + i * 0.37) % 1

def pin(img, x, y, col, a, r=1.2):
    """a sharp pinprick: a bright point with a very short fall-off"""
    d = np.hypot(xx - x, yy - y); k = np.exp(-(d / r) ** 2) * a
    img += k[..., None] * col

def sliver(img, x, y, ang, L, col, a):
    """a thin tapered sliver: bright at its head, thinning to nothing behind"""
    ux, uy = np.cos(ang), np.sin(ang)
    t = (xx - x) * ux + (yy - y) * uy; n = np.abs(-(xx - x) * uy + (yy - y) * ux)
    on = (t < 0) & (t > -L); w = 0.9 * (1 + t / L)
    k = np.where(on, np.exp(-(n / np.maximum(w, 0.2)) ** 2) * (1 + t / L) ** 1.5, 0) * a
    img += k[..., None] * col

# fixed pinprick spots along the edge, each with its own phase (exotic and up)
spots = [(ex[j], ey[j], rng.random()) for j in rng.choice(len(ex), 26, replace=False)]
# slivers for the mythical: each rises from a point on the item and loops
slv = [(dx_[j], dy_[j], rng.random(), rng.uniform(-0.25, 0.25)) for j in rng.choice(len(dx_), 22, replace=False)]

def tile(tier, f):
    t = f / N; img = BOARD[None, None, :] * np.ones((TH, TW, 3)) / 255
    base = RGB.copy()
    name, col = TIERS[tier]; c = np.array(col) / 255
    if tier >= 5:   # mythical: deep blue rising and falling from within the item
        pulse = 0.5 + 0.5 * np.sin(2 * np.pi * t)
        rim = np.clip(ndimage.distance_transform_edt(inside), 0, 6); rimk = (np.exp(-rim / 2.2) * inside)[..., None]
        base = base + rimk * np.array([0.15, 0.3, 0.85]) * (0.5 + 0.5 * pulse)
    if tier == 1:   # rare: a faint sheen passing along the item
        band = np.exp(-(((xx + yy * 0.5) - (ox - 80 + (iw + 200) * t)) / 30) ** 2)
        base = base + 0.3 * band[..., None] * np.array([0.8, 1.0, 0.8])
    if tier == 2:   # unique: an oily violet shimmer crossing it
        ph = np.sin((xx * 0.05 + yy * 0.08) - 2 * np.pi * t) * np.sin(xx * 0.021 - yy * 0.03 + 2 * np.pi * t * 0.5)
        base = base + 0.24 * np.clip(ph, 0, 1)[..., None] * np.array([0.7, 0.45, 0.95])
    if tier >= 4:   # legendary and mythical: runes cut in, the light running along their strokes
        cut = RUNE[..., None] * 0.5; base = base * (1 - cut) + cut * 0.04
        run = np.clip(1 - np.abs(((RUNE_T - t * (2 if tier == 5 else 1)) % 1) - 0.5) * 6, 0, 1) ** 2 * (RUNE > 0.2)
        lit = (0.55 + 0.45 * (tier == 5)) * (RUNE * 0.6 + run)
        glow_c = np.array([0.6, 0.85, 1.0]) if tier == 4 else np.array([0.75, 0.9, 1.0])
        base = base + lit[..., None] * glow_c * 0.9
    img = img * (1 - A[..., None]) + base * A[..., None]
    if tier >= 3:   # pinpricks along the edges, each flashing on its own phase
        pc = np.array([0.52, 0.63, 1.0]) if tier == 3 else np.array([0.6, 0.85, 1.0])
        for (x, y, p) in spots[: 20 if tier == 3 else 26]:
            k = max(0, np.sin(2 * np.pi * (t * (1 if tier < 5 else 2) + p))) ** 3
            pin(img, x, y, pc, 2.2 * k, 1.3)
    if tier == 5:   # intense slivers rising from it
        for (x, y, p, drift) in slv:
            q = (t * 1.5 + p) % 1; a = np.sin(np.pi * q) ** 1.5
            sx, sy = x + drift * 40 * q, y - 70 * q
            sliver(img, sx, sy, -np.pi / 2 + drift, 14, np.array([0.7, 0.88, 1.0]), 1.6 * a)
    out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(out); fnt = ImageFont.truetype(FONT, 24)
    w = d.textlength(name, font=fnt); d.text(((TW - w) / 2, 14), name, font=fnt, fill=col)
    return out

tmp = os.environ.get('FRAMES') or tempfile.mkdtemp()
for f in range(N):
    sheet = Image.new('RGB', (TW * 3, TH * 2), (6, 8, 12))
    for k in range(6): sheet.paste(tile(k, f), ((k % 3) * TW, (k // 3) * TH))
    sheet.save(f'{tmp}/f{f:04d}.png')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{tmp}/f%04d.png',
                '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', OUT], check=True)
Image.open(f'{tmp}/f{N // 3:04d}.png').save(OUT.replace('.mp4', '.png'))
print('ok', OUT)
