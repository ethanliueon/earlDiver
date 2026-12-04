# (9.2.0) The one close mark: a small forged cross on a dark plate, in the talk plate's design (PLAN_V9: "the close
# mark a small forged cross in the frame's corner"). It replaces the rust-red tile with the bone X (6.4.1): red is for
# danger and what cannot be undone, and closing a panel is neither.
# Made as solid things are made here: a height map (the plate's bevelled rim, two hammered bars crossing, a domed rivet
# where they cross), lit from the top left, the cross casting its shadow on the plate. The board is the panel kit's own
# paint (assets/ui/deep/tile.png); the metal the talk plate's warm grey.
# Usage: python3 tools/bake_close.py  ->  assets/ui/deep/close.png (+ close-down.png, pressed)
import numpy as np
from PIL import Image, ImageFilter

N, SS = 160, 3                     # the picture, and how much finer it is drawn before being brought down
M = N * SS
rng = np.random.default_rng(9)
yy, xx = np.mgrid[0:M, 0:M].astype(float) / SS

def blur(a, r):
    from scipy import ndimage
    return ndimage.gaussian_filter(a, r * SS)

def noise(scale, amp):
    n = rng.random((M // max(1, int(scale * SS)) + 2, M // max(1, int(scale * SS)) + 2))
    return np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((M, M), Image.BICUBIC)).astype(float) / 255 * amp

# the plate: a rounded square, its rim a bevel 9 px wide
INSET, RAD, RIM = 7.0, 13.0, 6.5
qx = np.abs(xx - N / 2) - (N / 2 - INSET - RAD); qy = np.abs(yy - N / 2) - (N / 2 - INSET - RAD)
sd = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - RAD   # <0 inside
plate = np.clip(-sd * 1.2, 0, 1)
rimk = np.clip(-sd / RIM, 0, 1)
h_plate = np.where(rimk < 1, np.sin(rimk * np.pi) * 0.9, 0) + noise(5, 0.08) * plate

# the cross: two flat bars of forged stock, chamfered edges, ends cut square and drawn down a little by the hammer,
# a small domed rivet where they cross (a first try with flared round ends read as crossed bones)
def bar(x0, y0, x1, y1):
    vx, vy = x1 - x0, y1 - y0; L = np.hypot(vx, vy); ux, uy = vx / L, vy / L
    t = ((xx - x0) * ux + (yy - y0) * uy) / L
    d = np.abs((xx - x0) * -uy + (yy - y0) * ux)
    w = 10.2 - 2.0 * np.abs(2 * t - 1) ** 4 + noise(11, 0.5)              # drawn down toward the ends, an uneven hand
    across = np.clip((w - d) / 2.2, 0, 1)                                  # the chamfer along each side
    along = np.clip(np.minimum(t, 1 - t) * L / 2.0, 0, 1)                  # and at the square-cut ends
    return np.minimum(across, along) * 3.0
A, B = 41.0, 119.0
h1 = bar(A, A, B, B); h2 = bar(B, A, A, B)
h_cross = np.maximum(h1, h2)
hammer = noise(3, 0.22) + noise(1.5, 0.10)                                # hammer marks on the faces, fine
h_cross = np.where(h_cross > 2.9, h_cross + hammer, h_cross)
rv = np.hypot(xx - N / 2, yy - N / 2); boss = np.clip(1 - (rv / 7.5) ** 2, 0, 1)
h_cross = np.maximum(h_cross, np.sqrt(boss) * 1.6 + 3.0 * (boss > 0))
cross = np.clip(h_cross * 3, 0, 1)

def shade(h, kd=1.0):
    gy, gx = np.gradient(h * SS)
    nx, ny, nz = -gx, -gy, np.ones_like(h) * 1.0
    n = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / n, ny / n, nz / n
    lx, ly, lz = -0.55, -0.62, 0.56; l = np.sqrt(lx * lx + ly * ly + lz * lz)
    dif = np.clip((nx * lx + ny * ly + nz * lz) / l, 0, 1)
    hx, hy, hz = lx / l, ly / l, lz / l + 1; hn = np.sqrt(hx * hx + hy * hy + hz * hz)
    spec = np.clip((nx * hx + ny * hy + nz * hz) / hn, 0, 1) ** 24
    return dif * kd, spec

def build(pressed=False):
    tile = np.asarray(Image.open('assets/ui/deep/tile.png').convert('RGB').crop((300, 420, 300 + N, 420 + N)).resize((M, M), Image.BICUBIC)).astype(float) / 255
    # the board, a touch deeper than a panel's (it is a socket the cross sits in)
    board = tile * (0.78 if not pressed else 0.66)
    # the rim: the talk plate's warm grey, worn
    dif, spec = shade(h_plate)
    metal = np.array([0.50, 0.48, 0.44]) * (0.86 + noise(2, 0.2)[..., None] - 0.1)
    rim = metal * (0.32 + 0.95 * dif[..., None]) + spec[..., None] * 0.18
    inrim = (rimk < 1)[..., None]
    img = np.where(inrim, rim, board)
    # the inner lip's shadow (the board lies below the rim)
    lip = np.clip(1 - np.abs(-sd - RIM) / 2.2, 0, 1) * (-sd > RIM)
    img = img * (1 - 0.55 * lip[..., None])
    # the cross's shadow on the board, cast down and right
    off = int(4.5 * SS); sh = np.zeros_like(cross); sh[off:, off:] = cross[:-off, :-off]
    sh = blur(sh, 2.6) * (0.75 if not pressed else 0.45)
    img = img * (1 - sh[..., None] * (~inrim[..., 0])[..., None])
    # the cross itself: blackened forged iron, its high faces worn to bare grey
    dif, spec = shade(h_cross, 1.0)
    wear = np.clip(1 - np.abs(h_cross - 2.4) / 0.7, 0, 1) * (0.35 + noise(2, 0.65))   # the chamfers rubbed bright
    iron = np.array([0.37, 0.355, 0.335]) * (1 - wear[..., None]) + np.array([0.74, 0.70, 0.63]) * wear[..., None]
    iron = iron * (0.93 + noise(1.5, 0.14)[..., None] - 0.07)
    lit = iron * (0.26 + 1.05 * dif[..., None]) + spec[..., None] * 0.26
    if pressed: lit = lit * 0.86
    # its outline: a dark line where iron meets board
    edge = np.clip(1 - np.abs(h_cross - 0.15) / 0.25, 0, 1) * (h_cross < 0.6)
    img = np.where((cross > 0)[..., None], lit * cross[..., None] + img * (1 - cross[..., None]), img)
    img = img * (1 - 0.6 * edge[..., None])
    # rust in the creases where the bars cross the rivet
    rust = np.clip(1 - np.abs(rv - 8.2) / 1.2, 0, 1) * (cross > 0.5) * noise(2, 1.0)
    img = img * (1 - rust[..., None] * 0.35) + np.array([0.34, 0.18, 0.10]) * rust[..., None] * 0.35
    # the plate's own outer shadow line
    out_line = np.clip(1 - np.abs(sd) / 1.4, 0, 1)
    img = img * (1 - 0.7 * out_line[..., None])
    a = np.clip(plate + out_line * 0.9, 0, 1)
    rgba = np.dstack([np.clip(img, 0, 1), a])
    im = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((N, N), Image.LANCZOS)
    return im

build().save('assets/ui/deep/close.png', optimize=True)
build(True).save('assets/ui/deep/close-down.png', optimize=True)
print('close.png, close-down.png')
