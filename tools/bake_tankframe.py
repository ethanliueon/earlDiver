# (9.6.1, owner: "bake it into a PNG"; the tank's surround was two flat grey rectangles and a row of dots) The tank
# room's window frame, baked: a heavy band of dark painted steel round the glass, its outer edge rounded over into the
# bulkhead, a flat face carrying hex bolts, then a step down over a black rubber gasket to the glass. Lit from the top
# left, as the terminal housing (tools/bake_terminal.py) and the hatches. Laid out so it can be drawn round a tank of any
# size: corners of B and edges whose middle repeats every P (one bolt in each), which js/tankroom.js tankFrame stretches
# a little so a whole number of bolts fits each side.
# Out: assets/ui/deep/tankframe.png at 2x (B 44, P 96 there; 22 and 48 on screen)
# Usage: python3 tools/bake_tankframe.py
import numpy as np
from PIL import Image
from scipy import ndimage

B, P, NX, NY, SS = 44, 96, 4, 3, 3
W, H = 2 * B + NX * P, 2 * B + NY * P
M, N = W * SS, H * SS
yy, xx = (np.mgrid[0:N, 0:M] + 0.5) / SS
rng = np.random.default_rng(11)

def rrect_sd(x0, y0, x1, y1, r):
    cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - r, (y1 - y0) / 2 - r
    qx, qy = np.abs(xx - cx) - hx, np.abs(yy - cy) - hy
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r

def tiled_noise(sig, amp):
    """noise that repeats every P along both axes, so the edges' tiles join"""
    t = rng.random((P * SS, P * SS))
    t = ndimage.gaussian_filter(t, sig * SS, mode='wrap')
    t = (t - t.mean()) / (t.std() + 1e-9)
    return np.tile(t, (N // (P * SS) + 2, M // (P * SS) + 2))[:N, :M] * amp

outer = rrect_sd(1, 1, W - 1, H - 1, 10)        # the frame's outer edge
glass = rrect_sd(B, B, W - B, H - B, 3)          # the glass's opening
step = rrect_sd(B - 9, B - 9, W - B + 9, H - B + 9, 6)   # the face's inner edge, where it steps down to the gasket
d = -outer                                       # distance in from the outer edge
# heights: rounded over from the bulkhead (0) to the face (3), the face flat, the step down to the gasket (1.1), a
# little rubber bead on the gasket, then the glass (0)
h = np.clip(d / 12, 0, 1) ** 0.55 * 3.0
gk = np.clip(-step / 9, 0, 1)                    # 0 on the face's edge, 1 at the glass
h = np.where(step > 0, h, 3.0 - np.clip(-step / 2.5, 0, 1) * 1.9 + np.sin(gk * np.pi) * 0.35)
h = np.where(glass > 0, h, 0.0)
h = h + tiled_noise(1.2, 0.05) * (outer < 0)
gy, gx = np.gradient(ndimage.gaussian_filter(h, SS * 0.7))
nx, ny = -gx * 2.4, -gy * 2.4; nz = np.ones_like(h); n = np.sqrt(nx * nx + ny * ny + 1); nx, ny, nz = nx / n, ny / n, nz / n
L = np.array([-0.5, -0.6, 0.62]); L = L / np.linalg.norm(L)
dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
spec = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1) ** 18

# the paint: dark warm grey (deep_metal), rubbed to bare steel on the rounded edge and the step's nose, rust in a few
# flaked areas weeping down from the bolts
paint = np.array([0.255, 0.245, 0.228]); bare = np.array([0.50, 0.48, 0.44]); rust = np.array([0.36, 0.22, 0.13])
rub = np.clip(1 - np.abs(d - 4) / 4, 0, 1) * 0.55 + np.clip(1 - np.abs(step) / 2.2, 0, 1) * 0.5
rub = np.clip(rub * (0.6 + 0.6 * np.clip(tiled_noise(2.0, 1) + 0.3, 0, 1)), 0, 1) * (step > 0)
alb = paint * (1 - rub[..., None]) + bare * rub[..., None]
alb = alb * (1 + tiled_noise(0.8, 0.07)[..., None])
rubber = (step <= 0) & (glass > 0)
alb[rubber] = np.array([0.075, 0.072, 0.068])
col = alb * (0.28 + 0.92 * dif[..., None]) + spec[..., None] * 0.10 * (~rubber)[..., None]

# the bolts: one in the middle of every P along each side's face, one at each corner's diagonal
mid = (B - 9) / 2 + 1.5                           # the face's middle line, in from the outer edge
bolts = [(mid, mid), (W - mid, mid), (mid, H - mid), (W - mid, H - mid)]
bolts += [(B + P * (i + 0.5), mid) for i in range(NX)] + [(B + P * (i + 0.5), H - mid) for i in range(NX)]
bolts += [(mid, B + P * (i + 0.5)) for i in range(NY)] + [(W - mid, B + P * (i + 0.5)) for i in range(NY)]
rust_mask = np.zeros((N, M))
for k, (cx, cy) in enumerate(bolts):
    dx, dy = xx - cx, yy - cy
    r = np.hypot(dx, dy)
    # a washer, then a hex head turned a little differently on each (the same turn on the repeating edges' bolts)
    turn = 0.35 if k >= 4 else 0.1 + 0.2 * k
    a = np.arctan2(dy, dx) - turn
    hexr = 4.6 / np.cos(((a % (np.pi / 3)) - np.pi / 6))
    washer = r < 6.4
    head = r < hexr * 0.92
    bh = np.where(head, 1.0 + 0.4 * np.clip(1 - r / 4.2, 0, 1), np.where(washer, 0.45, 0))
    # the head's own light: its facets lit by where they face
    face_l = np.clip(0.55 - 0.45 * np.cos(np.round((a + turn) / (np.pi / 3)) * (np.pi / 3) - np.arctan2(-0.6, -0.5)), 0.1, 1)
    c_head = np.array([0.46, 0.44, 0.40]) * (0.45 + 0.7 * face_l)[..., None]
    c_wash = np.array([0.30, 0.29, 0.27]) * (0.55 + 0.45 * np.clip(-(dx + dy) / 6.4 * 0.7 + 0.6, 0, 1))[..., None]
    col = np.where(head[..., None], c_head, np.where(washer[..., None], c_wash, col))
    # its shadow cast down and right onto the face
    sh = (~washer) & (np.hypot(dx - 1.6, dy - 1.9) < 6.6)
    col = np.where(sh[..., None], col * 0.62, col)
    # rust weeping down from under the washer
    rust_mask += np.exp(-(dx / 2.2) ** 2) * np.clip((dy - 4) / 3, 0, 1) * np.exp(-np.clip(dy - 5, 0, None) / 9) * (1 + 0.5 * k % 3)
rust_mask = np.clip(rust_mask * 0.22 * (0.6 + 0.8 * np.clip(tiled_noise(0.7, 1) + 0.4, 0, 1)), 0, 0.5) * (step > 0)
col = col * (1 - rust_mask[..., None]) + rust * (0.35 + 0.5 * dif[..., None]) * rust_mask[..., None]
# the gasket's inner shadow onto nothing (the glass is cut out) and the frame's soft fall-off into the bulkhead
alpha = np.clip(d * 1.0, 0, 1) * (glass > 0)
img = np.dstack([np.clip(col, 0, 1), alpha])
Image.fromarray((img * 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS).save('assets/ui/deep/tankframe.png', optimize=True)
print('tankframe.png', W, H, 'B', B, 'P', P)
