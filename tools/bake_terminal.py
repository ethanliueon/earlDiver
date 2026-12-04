# (9.5.0, PLAN_V9 / docs/V9_RECORD.md section 9: "every website is shown inside the same old computer frame in the
# dark look, so you always know you are looking at a screen in the world, not a web page in an app") The one terminal
# housing round every shop's site, baked as a nine-slice: a heavy frame of worn dark painted steel, its edges rounded
# over, stepping down in a deep recessed lip to the glass; four slotted screws in the corners; a small power lamp's
# socket centred in the wider foot (the lamp's light is the page's, live). From a height map lit from the top left, as
# the close mark (tools/bake_close.py). Out: assets/ui/deep/terminal.png (slices 44 48 60 48 at 1x; drawn at half size)
# Usage: python3 tools/bake_terminal.py
import numpy as np
from PIL import Image
from scipy import ndimage

W, H, SS = 420, 320, 3                   # the picture (2x of what is shown) and supersampling
T, R, B, L = 44, 48, 60, 48              # the frame's sides in its pixels: top, right, bottom (the wider foot), left
M, N = W * SS, H * SS
yy, xx = (np.mgrid[0:N, 0:M] + 0.5) / SS
rng = np.random.default_rng(4)

def rrect_sd(x0, y0, x1, y1, r):
    """signed distance to a rounded rectangle (negative inside)"""
    cx, cy, hx, hy = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 - r, (y1 - y0) / 2 - r
    qx, qy = np.abs(xx - cx) - hx, np.abs(yy - cy) - hy
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r

outer = rrect_sd(2, 2, W - 2, H - 2, 30)
inner = rrect_sd(L, T, W - R, H - B, 12)                 # the glass's opening
lip = rrect_sd(L - 10, T - 10, W - R + 10, H - B + 10, 18)
def noise(sig, amp):
    return ndimage.gaussian_filter(rng.random((N, M)), sig * SS) * amp
# heights: the housing's face (flat, its outer edge rounded over), then a step down into the recessed lip, then the glass
h = np.clip(-outer / 9, 0, 1) ** 0.6 * 3.0
h = np.where(lip > 0, h, 2.1 + np.clip(-(lip) / 6, 0, 1) * 0.0 - np.clip((-lip) / 10, 0, 1) * 1.1)
h = np.where(inner > 0, h, 0.0)
h = h + noise(1.5, 0.35) * (outer < 0)
frame = (outer < 0) & (inner > 0)
gy, gx = np.gradient(ndimage.gaussian_filter(h, SS * 0.8))
nx, ny, nz = -gx * 2.2, -gy * 2.2, np.ones_like(h); n = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2); nx, ny, nz = nx / n, ny / n, nz / n
Lx, Ly, Lz = -0.5, -0.6, 0.62; Ln = np.sqrt(Lx * Lx + Ly * Ly + Lz * Lz)
dif = np.clip((nx * Lx + ny * Ly + nz * Lz) / Ln, 0, 1)
base = np.array([0.30, 0.29, 0.27])                     # the talk plate's metal, painted darker
wear = np.clip(noise(3, 3.0) - 1.15, 0, 1) * 0.6          # paint rubbed through on the edges and corners
edge_wear = np.clip(1 - np.abs(outer + 2) / 4, 0, 1) + np.clip(1 - np.abs(lip) / 3, 0, 1)
bare = np.clip(wear + edge_wear * 0.35, 0, 1)
alb = base * (1 - bare[..., None]) + np.array([0.52, 0.50, 0.46]) * bare[..., None]
alb = alb * (0.92 + noise(1, 0.6)[..., None] - 0.15)
col = alb * (0.3 + 0.95 * dif[..., None])
# the lip's inner shadow onto the glass edge and the glass's own dark rim
col = col * (1 - 0.5 * np.clip(1 - (inner) / 4, 0, 1)[..., None] * (inner > 0)[..., None])
# screws in the four corners and the lamp's socket in the foot
def screw(cx, cy, r):
    global col
    d = np.hypot(xx - cx, yy - cy); m = d < r
    sh = np.clip(1 - d / r, 0, 1); lit = 0.35 + 0.5 * np.clip((-(xx - cx) - (yy - cy)) / r, -1, 1) * 0.5 + 0.25 * sh
    col[m] = (np.array([0.5, 0.48, 0.44]) * lit[m][:, None])
    slot = m & (np.abs((xx - cx) * 0.5 + (yy - cy) * 0.85) < r * 0.16)
    col[slot] = col[slot] * 0.35
    ring = (d >= r) & (d < r + 1.2); col[ring] = col[ring] * 0.5
for cx, cy in ((22, 22), (W - 22, 22), (22, H - 26), (W - 22, H - 26)): screw(cx, cy, 6.5)
d = np.hypot(xx - W / 2, yy - (H - B / 2 + 6)); sock = d < 7; col[sock] = col[sock] * 0.35; col[(d >= 7) & (d < 8.5)] *= 1.25
alpha = np.clip(-outer * 1.0, 0, 1) * (inner > 0)
img = np.dstack([np.clip(col, 0, 1), alpha])
Image.fromarray((img * 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS).save('assets/ui/deep/terminal.png', optimize=True)
print('terminal.png', W, H, 'slices', T, R, B, L)
