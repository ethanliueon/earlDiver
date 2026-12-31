# (10.1.3) The grey two-window boat's end-on view (assets/subs/grey2_f.webp): the owner's sheet has no front view of her, so
# it is made from his own side view of her, not painted from nothing: his plating (its rust and wear) laid flat on the
# disc of her nose, her two plate seams drawn as the rings they are end-on with their rivets, lit as a dome from the
# sheet's upper left, with what stands off her seen end-on: the two windows' rubber rims at her sides, the rail's two
# posts on her back, her skids' feet, the tips of her upright fins and the red lamp behind.
#   python3 tools/bake_grey2_front.py
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
S = np.asarray(Image.open('assets/subs/grey2.webp').convert('RGBA')).astype(float) / 255; H, W = S.shape[:2]; al = S[..., 3]
cols = np.arange(W); ys = np.arange(H)[:, None]
solid = al > 0.6
# her hull's upper and lower edge along the nose (forward of the lamp box), so its axis and half-depth
x0 = 975; top = np.array([np.argmax(solid[:, x]) for x in range(x0, W)]); bot = np.array([H - 1 - np.argmax(solid[::-1, x]) for x in range(x0, W)])
ok = solid[:, x0:].any(0); half = np.where(ok, (bot - top) / 2.0, 0); cy = float(np.median(((top + bot) / 2.0)[ok][:40]))
# the hull's full half-depth amidships (between the windows and the lamp), without rail or skid
xm = 860; colm = solid[:, xm]; R = (H - 1 - np.argmax(colm[::-1]) - np.argmax(colm)) / 2.0 - 9; R = min(R, 107.0)
half = gaussian_filter(half, 2.0); half[0] = max(half[0], R * 0.985)
OW, OH = 260, H; ax, ay = OW / 2.0, cy
yy, xx = np.mgrid[0:OH, 0:OW].astype(float); dx, dy = xx - ax, yy - ay; r = np.hypot(dx, dy); th = np.arctan2(-dy, dx)
# his paint, laid flat and never bent (wrapped round the axis it smeared into marbling): her plating above the lamp box
# fills the upper half of the nose and her plating below it the lower, each a little enlarged, meeting in a soft band
TONE = float(np.percentile(S[40:110, 860:945, :3].mean(-1), 60))   # her lit plating's tone
def patch(y0, y1):   # between her seams: a seam is a ring end-on, never a chord
    P = np.concatenate([S[y0:y1, 858:945, :3], S[y0:y1, 961:995, :3]], 1); P = P * (TONE / max(P.mean(), 0.05)); return np.asarray(Image.fromarray((P * 255).astype('uint8')).resize((int(2 * R) + 4, int(R) + 16), Image.LANCZOS)).astype(float) / 255
up, lo = patch(int(cy - R) + 6, int(cy) - 24), patch(int(cy) + 26, int(cy + R) - 4)
hull = np.zeros((OH, OW, 3)); X0 = int(ax - R) - 2
t0 = int(ay - R) - 2; hull[t0:t0 + up.shape[0], X0:X0 + up.shape[1]] = up
low = np.zeros_like(hull); b0 = int(ay) - 14; low[b0:b0 + lo.shape[0], X0:X0 + lo.shape[1]] = lo
mixk = np.clip((yy - (ay - 22)) / 44.0, 0, 1)[..., None]; mixk = mixk * mixk * (3 - 2 * mixk); hull = hull * (1 - mixk) + low * mixk
base = np.median(S[40:100, 860:945, :3].reshape(-1, 3), 0); hull = np.where(hull.sum(-1, keepdims=True) > 0.05, hull, base)
lum = hull.mean(-1, keepdims=True); hull = hull / np.maximum(gaussian_filter(lum[..., 0], 30)[..., None], 0.05) * TONE; g_ = hull.mean(-1, keepdims=True); hull = g_ * np.array([0.955, 1.0, 1.045]) + (hull - g_) * 0.55   # his grey's own cast   # his own top-to-keel shading taken out: the dome brings its own
# her plate seams are rings end-on: two, where the side view shows them along the nose, each a dark line with rivets by it
for rs in (R * 0.93, R * 0.52):
    ring = np.clip(1 - np.abs(r - rs) / 1.4, 0, 1) * 0.42; hull *= (1 - ring)[..., None]
    for i in range(int(rs * 0.42)):
        a_ = i * 2 * np.pi / int(rs * 0.42) + 0.2 * np.sin(i * 7.1); px, py = ax + (rs - 5) * np.cos(a_), ay + (rs - 5) * np.sin(a_)
        hull *= (1 - 0.42 * np.clip(1.5 - np.hypot(xx - px, yy - py), 0, 1))[..., None]
hull *= (1 - 0.5 * np.clip(1 - np.abs(r - 5) / 1.2, 0, 1))[..., None]                       # the boss at her nose
# the dome's light: a sphere cap flattened toward the eye, lit from the upper left as the sheet is
z = np.sqrt(np.clip(1 - (r / (R + 1)) ** 2, 0, 1)); n = np.stack([dx / (R + 1), dy / (R + 1), z * 0.9 + 0.1], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
L = np.array([-0.45, -0.62, 0.64]); lam = np.clip((n * L).sum(-1), 0, 1)
shade = 0.3 + 1.0 * lam ** 1.5 + 0.22 * np.clip(1 - np.hypot(dx + R * 0.38, dy + R * 0.42) / (R * 0.5), 0, 1) ** 2; shade *= 0.4 + 0.6 * np.clip((R - r) / 26.0, 0, 1) ** 0.5     # the limb turns away into dark
col = hull * shade[..., None]; a = np.clip(R - r + 0.5, 0, 1)
out = np.zeros((OH, OW, 4)); 
def lay(c, m): 
    m = np.clip(m, 0, 1); out[..., :3] = out[..., :3] * (1 - m[..., None]) + np.asarray(c) * m[..., None]; out[..., 3] = np.maximum(out[..., 3], m)
dark = base * 0.16; rub = np.array([0.07, 0.075, 0.08]); steel = base * 0.8
# behind her: the upright fins' tips and the red lamp on the upper one (they stand a little past her back and keel)
fin = lambda y0, y1: np.clip(4.5 - np.abs(dx), 0, 1) * np.clip(yy - y0, 0, 1) * np.clip(y1 - yy, 0, 1)
lay(steel * 0.8, fin(ay - R - 13, ay)); lay(steel * 0.6, fin(ay, ay + R + 12))
lay([0.62, 0.13, 0.1], np.clip(4.2 - np.hypot(dx, yy - (ay - R - 15)), 0, 1))
# her skids: two feet under her, a strut up to the hull from each
for sgn in (-1, 1):
    fx = ax + sgn * R * 0.42; lay(dark * 1.3, np.clip(3.2 - np.abs(xx - fx - sgn * (yy - (ay + R * 0.8)) * 0.18), 0, 1) * np.clip(yy - (ay + R * 0.78), 0, 1) * np.clip(OH - 5 - yy, 0, 1))
    lay(dark * 1.6, np.clip(1 - np.maximum(np.abs(xx - fx - sgn * 4) / 9 - 1, np.abs(yy - (OH - 5)) / 3 - 1), 0, 1))
# the rail on her back, end-on: two posts and the bar's end between
for sgn in (-1, 1): lay(dark * 1.5, np.clip(2.4 - np.abs(xx - ax - sgn * 15), 0, 1) * np.clip(yy - (ay - R - 21), 0, 1) * np.clip(ay - R + 8 - yy, 0, 1))
lay(dark * 1.8, np.clip(1 - np.maximum(np.abs(dx) / 17 - 1, np.abs(yy - (ay - R - 20)) / 2.6 - 1), 0, 1))
# the windows' rims at her sides, seen edge-on: a dark rubber lip standing off the hull, the glass a sliver of light
for sgn in (-1, 1):
    ex = ax + sgn * (R - 1); m = np.clip(1.6 - np.hypot((xx - ex) / 7.5, (yy - ay) / 46), 0, 1) * np.clip(sgn * (xx - ax) - R * 0.86, 0, 1)
    lay(rub * 1.4, m * (r > R - 4)); 
lay(col, a)
for sgn in (-1, 1):
    ex = ax + sgn * (R - 5); m = np.clip(1.5 - np.hypot((xx - ex) / 6.5, (yy - ay) / 44) * 1.5, 0, 1); lay(rub * (1.2 + 0.5 * (sgn < 0)), m * 0.92)
    lay([0.42, 0.5, 0.52], np.clip(1.2 - np.hypot((xx - ex - sgn * 1.5) / 1.6, (yy - ay + 8) / 26) * 1.2, 0, 1) * 0.5)
# the lamp box on her starboard bow shows as a dark block low on that side; the nose's boss at the axis
lay(rub * 1.5, np.clip(1 - np.maximum(np.abs(xx - (ax + R * 0.63)) / 9 - 1, np.abs(yy - (ay + R * 0.1)) / 12 - 1), 0, 1) * 0.0)
edge = np.clip(1 - np.abs(r - R + 1) / 1.6, 0, 1) * 0.55; out[..., :3] *= (1 - edge * (out[..., 3] > 0.5))[..., None]   # the sheet's dark edge line
g = np.random.default_rng(3).normal(0, 0.012, (OH, OW)); out[..., :3] = np.clip(out[..., :3] + g[..., None] * out[..., 3:4], 0, 1)
Image.fromarray((out * 255 + 0.5).astype('uint8'), 'RGBA').save('assets/subs/grey2_f.webp', quality=92, method=6)
print('grey2_f', OW, OH, 'hull breadth', round(2 * R), 'axis y', round(cy, 1))
