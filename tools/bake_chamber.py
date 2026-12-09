# (9.20.0) The chamber room's pressure chamber, baked once (the pass's step 4; owner: the chambers "as steel pressure
# vessels... bolted caps, gauges, valve wheels", "really put some detail and effort"). It was flat shapes: a teal
# rectangle, a black box for a head, two white bands, a blue tap.
# Reference: the SubCAS chambers fisheries scientists bring deep fish up in (the game's own comment, tankroom.js): a
# thick clear acrylic tube between two heavy end plates, held by tie rods with nuts at each end, a gauge on the top
# plate. Modelled here in the chamber's own box (tankroom.js CW 254 x CH 420; the tube x 38-216, y 92-402) and lit from
# the room's lamp above and in front: the end plates warm-grey cast steel, brushed and pitted, rust at the foot; a bolted
# lip on each plate; four tie rods (two in front, two at the sides behind the tube); the feed pipe's valve with a
# handwheel on the top plate; a drain cock on the bottom plate; the acrylic's thick edges and its highlights.
# Out: assets/ui/tank/chamber_back.png (behind the water: the tube's far wall and the far rods) and chamber_front.png
# (over it: near rods, glass, plates), 3 px per unit. The live gauge, its readout and the number stay drawn in code.
import os
import numpy as np
from PIL import Image

OUT = 'assets/ui/tank'; os.makedirs(OUT, exist_ok=True)
CW, CH, S = 254, 420, 3
W, H = CW * S, CH * S
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / S + 0.5 / S
rng = np.random.default_rng(4207)
CX, R = 127.0, 89.0
L = np.array([-0.45, -0.55, 0.70]); L /= np.linalg.norm(L)
HV = L + np.array([0, 0, 1.0]); HV /= np.linalg.norm(HV)

def noise(scale, seed):
    r = np.random.default_rng(seed).random((max(2, H // scale), max(2, W // scale))).astype(np.float32)
    return np.asarray(Image.fromarray((r * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
N1, N2, N3 = noise(6, 1), noise(24, 2), noise(2, 3)
streak = np.asarray(Image.fromarray((np.random.default_rng(5).random((4, W)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255

def shade(nx, ny, nz, base, spec=0.35, rough=24):
    dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    sp = np.clip(nx * HV[0] + ny * HV[1] + nz * HV[2], 0, 1) ** rough
    return base * (0.25 + 0.85 * dif)[..., None] + (sp * 255 * spec)[..., None]

steel = np.array([100, 97, 92], np.float32)
def worn(rgb, mask_y0, mask_y1):
    # brushed, pitted, grime and rust weeping toward the bottom of each part
    rgb = rgb * (0.9 + 0.14 * streak[..., None]) * (0.97 + 0.05 * N1[..., None])
    pits = (N3 > 0.975).astype(np.float32); rgb = rgb * (1 - pits[..., None] * 0.18)
    low = np.clip((yy - mask_y0) / max(1, mask_y1 - mask_y0), 0, 1)
    rust = np.clip((N2 - 0.55) * 4, 0, 1) * low * 0.7
    rgb = rgb * (1 - rust[..., None] * 0.55) + np.array([104, 56, 30], np.float32) * rust[..., None] * 0.55
    return rgb

def cyl_part(y0, y1, r, cx=CX):
    """a vertical cylinder's front face between y0 and y1, seen nearly level: mask, normals"""
    dx = (xx - cx) / r; m = (np.abs(dx) <= 1) & (yy >= y0) & (yy <= y1)
    nx = np.clip(dx, -1, 1); nz = np.sqrt(np.clip(1 - nx * nx, 0, 1))
    return m, nx, np.zeros_like(nx), nz

front = np.zeros((H, W, 4), np.float32); back = np.zeros((H, W, 4), np.float32)
def put(img, m, rgb, a=1.0):
    m = m.astype(np.float32) * a
    img[..., :3] = img[..., :3] * (1 - m[..., None]) + rgb * m[..., None]
    img[..., 3] = np.maximum(img[..., 3], m * 255)

# ---- the far side (back layer): the tube's far wall, a little darker, and the two side rods behind it ----
mt, nx, ny, nz = cyl_part(92, 400, R)
far = np.array([20, 34, 36], np.float32) * (0.8 + 0.25 * nz[..., None])
put(back, mt, far, 0.55)
def rod(img, x0, y0, y1, r, dim=1.0):
    dx = (xx - x0) / r; m = (np.abs(dx) <= 1) & (yy >= y0) & (yy <= y1)
    nxr = np.clip(dx, -1, 1); nzr = np.sqrt(np.clip(1 - nxr ** 2, 0, 1))
    rgb = shade(nxr, np.zeros_like(nxr), nzr, steel * 1.05, 0.5, 30) * dim
    thread = (np.abs(((yy - y0) * 1.6) % 1.0 - 0.5) < 0.18) & ((yy < y0 + 14) | (yy > y1 - 14))   # threads near the nuts
    rgb = rgb * (1 - thread[..., None] * 0.35)
    rgb = worn(rgb, y0, y1); put(img, m, rgb)
for sx in (-1, 1): rod(back, CX + sx * 93, 90, 404, 3.6, 0.55)

# ---- the near side (front layer) ----
# the acrylic: thick edges (the tube's wall seen edge-on, a dull green-grey), two long highlights, a faint reflection
edge = np.clip((np.abs(xx - CX) - (R - 9)) / 9, 0, 1) * mt
put(front, edge > 0, np.array([70, 96, 90], np.float32) * (0.75 + 0.35 * (1 - edge[..., None])), 0.42)
for hx, hw, ha in ((47.0, 3.2, 0.30), (55.0, 1.3, 0.16), (203.0, 1.6, 0.12)):
    hl = np.exp(-((xx - hx) / hw) ** 2) * mt * (0.75 + 0.25 * np.sin(yy * 0.05))
    m = hl > 0.02; rgbh = np.full((H, W, 3), 236, np.float32)
    front[..., :3] = front[..., :3] * (1 - (hl * ha)[..., None]) + rgbh * (hl * ha)[..., None]
    front[..., 3] = np.maximum(front[..., 3], hl * ha * 255)
# the two front tie rods
for sx in (-1, 1): rod(front, CX + sx * 44, 88, 404, 3.4)

def plate(y0, y1, r, rim_y, rim_h, rim_r):
    """an end plate: a short cylinder with a level top ellipse, and a bolted lip"""
    m, nx, ny, nz = cyl_part(y0, y1, r)
    rgb = shade(nx, ny, nz, steel, 0.3, 18); rgb = worn(rgb, y0, y1); put(front, m, rgb)
    # its top face, a thin ellipse seen from a little above
    et = ((xx - CX) / r) ** 2 + ((yy - y0) / 6.0) ** 2 <= 1
    tg = np.clip((yy - (y0 - 6)) / 12, 0, 1)[..., None]   # the top face darker toward its far edge
    put(front, et, steel * (0.82 + 0.3 * tg) * (0.96 + 0.06 * N1[..., None]))
    # the lip: a wider ring with hex nuts where the tie rods end
    ml, nxl, nyl, nzl = cyl_part(rim_y, rim_y + rim_h, rim_r)
    put(front, ml, worn(shade(nxl, nyl, nzl, steel * 0.92, 0.4, 22), rim_y, rim_y + rim_h))
    put(front, ml & (np.abs(yy - rim_y - 0.6) < 0.7), np.array([176, 170, 158], np.float32) * (0.5 + 0.5 * nzl[..., None]), 0.45)   # its lit top edge
    for ang in np.radians([-150, -110, -70, -44, -20, 0, 20, 44, 70, 110, 150]):
        bx = CX + rim_r * 0.97 * np.sin(ang); vis = np.cos(ang)
        if vis <= 0.1: continue
        w = 3.0 * vis + 0.9
        mb = (np.abs(xx - bx) <= w) & (yy >= rim_y - 2.4) & (yy <= rim_y + rim_h * 0.45)
        fx = np.clip((xx - bx) / w, -1, 1)
        facet = np.where(np.abs(fx) < 0.33, 1.0, np.where(fx < 0, 1.18, 0.7))     # a hex nut's three faces
        put(front, mb, steel[None, None] * (0.8 + 0.25 * vis) * facet[..., None] * (0.92 + 0.1 * N1[..., None]))
        put(front, mb & (yy < rim_y - 1.6), np.array([168, 162, 150], np.float32), 0.7)   # the nut's lit top

plate(44, 90, 99, 84, 9, 105)       # the top plate and its lip
plate(394, 412, 99, 392, 7, 105)    # the bottom plate
# the gauge's seat and the readout's window are drawn by code; a dark recess for the readout keeps it sunk in the plate
# the feed pipe's valve on the top plate: a valve body and a handwheel seen from a little above
vx = 149.0
mv, nxv, nyv, nzv = cyl_part(26, 44, 6.5, vx); put(front, mv, worn(shade(nxv, nyv, nzv, steel * 0.95, 0.4, 20), 26, 44))
for (ry, rx, rr) in ((24.0, 17.0, 3.4),):
    d = np.sqrt(((xx - vx) / rx) ** 2 + ((yy - ry) / rr) ** 2); ring = np.abs(d - 1) < 0.24
    put(front, ring, np.array([92, 86, 78], np.float32) * (0.8 + 0.4 * (yy < ry)[..., None]))
    for k in range(3):   # spokes
        a = k * np.pi / 3; sp = np.abs((xx - vx) * np.sin(a) - (yy - ry) * (rx / rr) * np.cos(a)) < 1.3
        put(front, sp & (d < 1), np.array([84, 78, 70], np.float32))
    put(front, ((xx - vx) ** 2 / 9 + (yy - ry) ** 2 / 2.2) <= 1, np.array([150, 144, 132], np.float32))
# the drain cock on the bottom plate, to one side
md = (np.abs(xx - 184) <= 5) & (yy >= 408) & (yy <= 418); put(front, md, steel * 0.85)
mdh = (np.abs(yy - 413) <= 1.6) & (xx >= 184) & (xx <= 199); put(front, mdh, steel * 0.7)
# a stencilled line on the top plate: its test pressure, as a maker marks a vessel (the world's own stencil keeps capitals)

for img, nm in ((back, 'back'), (front, 'front')):
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGBA')
    im.save(f'{OUT}/chamber_{nm}.png', optimize=True)
print('chamber baked')
