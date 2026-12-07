# (9.13.6, owner: the Old One "is a giant of the game's own Anglerfish legend... only its face and eyes show, its body
# in the rock"; the legend stays the owner's drawing) The rock the Old One lies in: the cave's west wall as a relief of
# worn basalt columns (as the hoard's, origins_art.js hoardArt), with a ragged mouth in it out of which the legend's
# face pushes: everything of the drawing behind the eye (the body, the spines, the tail, the belly) is under the stone,
# the face, the jaws and the lure's root come out. The mouth's edge is a thick lip, its underside in shade, so the face
# sits inside the stone, never pasted on it. A height field, lit from the upper left; true colour (the game's light
# map and water do the rest). Placed in the drawing's own units (its length L): render.js draws it over the legend.
# Usage: python3 tools/bake_oldone_rock.py -> assets/oldone/rock.png (and prints its box in L units)
import numpy as np, os
from PIL import Image
from scipy import ndimage
PX = 30                                       # pixels per 1/30 of L... the picture is 0.8 * 30 * ... set by N below
X0, X1, Y0, Y1 = -0.66, 0.9, -0.95, 0.66      # the box, in the drawing's length (x right, y down; the fish's centre 0,0)
NX = 900; NY = int(NX * (Y1 - Y0) / (X1 - X0))
xs = np.linspace(X0, X1, NX); ys = np.linspace(Y0, Y1, NY); X, Y = np.meshgrid(xs, ys)
rng = np.random.default_rng(11)
def noise(sx, sy, oct=4, seed=0):
    out = np.zeros_like(X); a = 1.0; tot = 0
    r = np.random.default_rng(seed)
    for o in range(oct):
        g = r.random((int(8 * 2 ** o * sy) + 3, int(8 * 2 ** o * sx) + 3))
        g = ndimage.zoom(g, (NY / g.shape[0] * 1.02, NX / g.shape[1] * 1.02), order=3)[:NY, :NX]
        out += a * g; tot += a; a *= 0.5
    return out / tot
# the mouth: open for y between its top and bottom, right of a ragged line just behind the eye (eye at 0.285, -0.17)
def xo(y):
    mid = 0.13 + 0.55 * ((y + 0.12) / 0.6) ** 2     # bulging back at the eye's height, closing in above and below
    return mid
rag = (noise(1, 3, 3, 1) - 0.5) * 0.09
top, bot = -0.66, 0.47
edge_x = xo(Y) + rag
inside = (X > edge_x) & (Y > top + (noise(3, 1, 3, 2)[...] - 0.5) * 0.05) & (Y < bot + (noise(3, 1, 3, 3) - 0.5) * 0.05)
inside |= (X > 0.78)                                  # the open cave to the east
rock = ~inside
# distance from the mouth's edge, for the lip
dist = ndimage.distance_transform_edt(rock) / NX * (X1 - X0)
# the height: basalt columns (long vertical ridges, broken), worn lumps, and the lip rising toward the mouth
cols = noise(14, 1.2, 3, 4); lumps = noise(4, 4, 4, 5); fine = noise(30, 30, 2, 6)
h = 0.5 * cols + 0.35 * lumps + 0.06 * fine
lip = np.exp(-dist / 0.04) * 0.9 - np.exp(-dist / 0.012) * 0.5     # a rounded lip, falling away at the very edge
h = h + lip
h[~rock] = 0
gy, gx = np.gradient(h * 22.0)
L = np.array([-0.55, -0.7, 0.45]); L = L / np.linalg.norm(L)
nz = np.ones_like(h); n = np.stack([-gx, -gy, nz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
dif = np.clip((n * L).sum(-1), 0, 1)
ao = np.clip(1 - (ndimage.gaussian_filter(h, 6) - h) * 2.2, 0.45, 1)
base = np.stack([62 + 26 * lumps, 58 + 22 * lumps, 54 + 18 * lumps], -1) * (0.85 + 0.3 * cols)[..., None]
silt = np.clip(-n[..., 1] - 0.25, 0, 1) * 0.6                     # silt on the up-facing ledges
col = base * (0.35 + 0.75 * dif)[..., None] * ao[..., None]
col = col * (1 - silt[..., None]) + np.array([118, 110, 92]) * silt[..., None] * (0.5 + 0.5 * dif)[..., None]
# the shadow the lip throws into the mouth onto the face
shadow = ndimage.gaussian_filter(rock.astype(float), 10)
alpha = np.where(rock, 1.0, np.clip(shadow * 0.85 - 0.05, 0, 0.6))
col = np.where(rock[..., None], col, np.zeros_like(col) + 6)
# the far sides fade into the cave's own wall
fade = np.clip((X - X0) / 0.08, 0, 1) * np.clip((Y - Y0) / 0.06, 0, 1) * np.clip((Y1 - Y) / 0.06, 0, 1)
alpha = alpha * np.where(X > 0.7, np.clip((X1 - X) / 0.12, 0, 1), 1) * fade + (1 - fade) * rock * 0.0
img = np.dstack([np.clip(col, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
os.makedirs('assets/oldone', exist_ok=True)
Image.fromarray(img, 'RGBA').save('assets/oldone/rock.png')
print('baked assets/oldone/rock.png', NX, 'x', NY, 'box', (X0, X1, Y0, Y1))
