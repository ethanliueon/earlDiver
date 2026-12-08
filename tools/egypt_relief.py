# (9.16.0, owner: "your textures look kind of flat... the designs on the walls... not just an outline on the wall, and
# they're a bit too strong... a bit more faded and possibly have a bit of color") Shared pieces for the old temple's
# stone, used by tools/bake_tunnel.py and tools/bake_sunken.py. References: painted relief in the temple of Seti I at
# Abydos (Wikimedia Commons, "Painted Relief of Seti I receiving the sign of life from Thot"): a figure is the stone
# itself shaped, rounded at its edges and softly modelled inside, seen by light and shade, never a drawn line; its paint
# lies in flat fields (red ochre skin, Egyptian blue wigs and signs, yellow, white), faded and lost in patches.
import json, os, re, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from fontTools.ttLib import TTFont

HG = json.loads(re.search(r'export const HG = (\{.*?\});', open('js/hiero.js').read()).group(1))
_tmp = os.path.join(tempfile.gettempdir(), 'hiero_relief.ttf')
if not os.path.exists(_tmp): f = TTFont('assets/fonts/hiero.woff2'); f.flavor = None; f.save(_tmp)
def font(px): return ImageFont.truetype(_tmp, max(4, int(px)))
L = np.array([-0.5, -0.68, 0.53]); L = L / np.linalg.norm(L)
# the old paint, faded: red ochre, Egyptian blue, yellow ochre, a chalk white, a malachite green
PAINT = [np.array(c, float) for c in ((150, 74, 54), (72, 102, 128), (178, 146, 84), (206, 202, 190), (92, 118, 96))]
STONE = np.array([150, 150, 146.0])     # (9.16.0) cool pale limestone plaster: grey, never gold
BASALT = np.array([62, 63, 66.0])
WATER = np.array([36, 42, 58.0])        # the cool tint the water lays on everything close (blue, never green: warm light on a green tint made olive)

def noise(shape, ppm, scale, seed, octaves=4):
    NY, NX = shape; r = np.random.default_rng(seed); out = np.zeros(shape); a = 1.0; tot = 0
    for o in range(octaves):
        s = scale / 2 ** o; g = r.random((int(NY / ppm / s) + 3, int(NX / ppm / s) + 3))
        out += a * ndimage.zoom(g, (NY / g.shape[0] * 1.03, NX / g.shape[1] * 1.03), order=3)[:NY, :NX]; tot += a; a *= 0.5
    return out / tot

class Carver:
    """Collects figures drawn from the hieroglyph font into one mask, each with its own paint (or none)."""
    def __init__(self, shape):
        self.shape = shape; self.m = Image.new('L', (shape[1], shape[0]), 0); self.p = Image.new('L', (shape[1], shape[0]), 0)
        self.dm, self.dp = ImageDraw.Draw(self.m), ImageDraw.Draw(self.p)
    def sign(self, name, x, y, px, paint=0, anchor='ms'):
        if name not in HG: return
        f = font(px); self.dm.text((x, y), HG[name], font=f, fill=255, anchor=anchor)
        if paint: self.dp.text((x, y), HG[name], font=f, fill=paint, anchor=anchor)
    def relief(self, ppm, depth=0.035, soft=0.03):
        """(9.16.0) Raised relief, as most painted temple walls are. The font draws many figures as line art (a seated god is
        an outline), so each figure is first filled into a solid body: the body stands softly out of the wall, its edge
        rounded over `soft` metres and gently domed, and the font's own lines become fine carved detail inside it (raised
        lines alone read as an outline drawn on the wall). Returns (height, body mask, paint index over the whole body)."""
        m = np.asarray(self.m) > 127
        body = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=max(1, int(ppm * 0.03))))
        din = ndimage.distance_transform_edt(body) / ppm
        rise = np.clip(din / soft, 0, 1); rise = rise * rise * (3 - 2 * rise)
        dome = np.clip(din / (soft * 4), 0, 1) ** 0.5
        detail = ndimage.gaussian_filter((m & body).astype(float), 0.8) * (din > soft * 0.8)
        h = depth * (0.7 * rise + 0.3 * dome) * body - depth * 0.35 * detail
        lab, nl = ndimage.label(body); pin = np.asarray(self.p)
        pv = ndimage.maximum(pin, lab, index=np.arange(1, nl + 1)) if nl else []
        look = np.zeros(nl + 1, int); look[1:] = np.asarray(pv, int); pidx = look[lab]
        return ndimage.gaussian_filter(h, max(0.8, ppm * 0.012)), body, pidx

def shade(H, ppm, k=1.0, extra_nx=None):
    gy, gx = np.gradient(ndimage.gaussian_filter(H, 0.7) * ppm * k)
    nx = -gx if extra_nx is None else -gx + extra_nx
    n = np.dstack([nx, -gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    dif = np.clip((n * L).sum(2), 0, 1)
    return dif, n

def ao(H, ppm, k=6.0, r=0.25):
    """Shade in what lies below its surroundings (recesses, grooves, the foot of a wall), so the stone has depth."""
    return np.clip(1 - (ndimage.gaussian_filter(H, r * ppm) - H) * k, 0.35, 1)

def paint_over(col, inside, pidx, wear):
    """Faded flat fields of old paint on the carved figures, lost where the wear mask says (never a full colouring)."""
    for i, c in enumerate(PAINT):
        m = (pidx == i + 1) & inside & (wear > 0.34)
        k = np.where(m, 0.58 * np.clip((wear - 0.34) / 0.14, 0, 1), 0)[..., None]
        col = col * (1 - k) + c * k * (col.mean(2, keepdims=True) / 150)
    return col

def water(col, k=0.14):
    return col * (1 - k) + WATER * k

def rock_beds(SS, YY, ppm, rng, s0, s1, y0, y1):
    """(9.16.0) The seamount's rock in section, as the game's ground is drawn inside: beds of uneven thickness that wander,
    swell and pinch out, each its own shade, their partings faint and broken, a few long fractures across them. SS runs
    left to right in metres (any sign), YY down. Returns (height, colour)."""
    shape = SS.shape
    warp = 1.6 * (noise(shape, ppm, 14.0, 3, 3) - 0.5) + 1.1 * (noise(shape, ppm, 4.0, 20, 3) - 0.5) + 0.25 * (noise(shape, ppm, 0.8, 21, 2) - 0.5)   # (9.17.3) beds that bend and pinch, never ruled stripes
    bedv = YY + warp + 0.04 * SS
    edges = np.cumsum(np.concatenate([[y0 - 6], rng.uniform(0.8, 3.2, int((y1 - y0) / 0.8) + 40)]))
    bi = np.clip(np.searchsorted(edges, bedv) - 1, 0, len(edges) - 2); b0, b1 = edges[bi], edges[bi + 1]
    ub = (bedv - b0) / (b1 - b0)
    seam = 1 - 0.35 * (1 - np.clip(np.minimum(ub, 1 - ub) * (b1 - b0) / 0.06, 0, 1)) * np.clip((noise(shape, ppm, 2.5, 4, 3) - 0.5) / 0.12, 0, 1)
    tone = rng.uniform(0.86, 1.1, len(edges))[bi] * (0.82 + 0.36 * noise(shape, ppm, 3.0, 22, 3))   # mottled within a bed, so no bed reads as a stripe
    fi = Image.new('L', (shape[1], shape[0]), 0); fd = ImageDraw.Draw(fi)
    sx = lambda v: (v - SS[0, 0]) / (SS[0, -1] - SS[0, 0]) * (shape[1] - 1)
    for _ in range(int(abs(s1 - s0) * abs(y1 - y0) / 25) + 4):
        x0 = rng.uniform(min(s0, s1), max(s0, s1)); yy = rng.uniform(y0, y1); a0 = rng.uniform(1.0, 2.1); pts = []
        for k in range(int(rng.uniform(8, 30))): pts.append((sx(x0), (yy - y0) * ppm)); x0 += np.cos(a0) * 0.25 + rng.normal(0, 0.05); yy += np.sin(a0) * 0.25
        fd.line(pts, fill=255, width=1)
    frac = ndimage.gaussian_filter(np.asarray(fi) / 255.0, 0.7)
    h = 0.08 * noise(shape, ppm, 1.6, 5, 4) + 0.025 * noise(shape, ppm, 0.22, 6, 2) - 0.04 * (1 - seam) - 0.05 * frac + 0.04 * np.sin(ub * np.pi)
    c = BASALT * tone[..., None] * (0.82 + 0.25 * noise(shape, ppm, 2.5, 14, 3))[..., None] * (0.62 + 0.38 * seam)[..., None] * (1 - 0.3 * frac)[..., None]
    return h, c

def blocks(U, V, ppm, rng, course=(0.85, 1.15), length=(1.2, 2.6)):
    """(9.16.0) A built wall's dressed blocks: courses of their own heights, each block its own length and shade, the
    joints thin and broken, the arrises a little worn. Returns (height, tone)."""
    shape = U.shape; vs = np.cumsum(np.concatenate([[V.min() - 1], rng.uniform(*course, int((V.max() - V.min()) / course[0]) + 4)]))
    ci = np.clip(np.searchsorted(vs, V) - 1, 0, len(vs) - 2); cv0, cv1 = vs[ci], vs[ci + 1]
    off = rng.uniform(0, length[1], len(vs))[ci]; Uo = U + off
    us = np.cumsum(np.concatenate([[U.min() - length[1] * 2], rng.uniform(*length, int((U.max() - U.min()) / length[0]) + 8)]))
    bi = np.clip(np.searchsorted(us, Uo) - 1, 0, len(us) - 2); bu0, bu1 = us[bi], us[bi + 1]
    dj = np.minimum(np.minimum(Uo - bu0, bu1 - Uo), np.minimum(V - cv0, cv1 - V))
    broken = np.clip((noise(shape, ppm, 1.5, 31, 3) - 0.3) / 0.15, 0, 1)
    joint = (1 - np.clip(dj / 0.02, 0, 1)) * broken
    h = -0.02 * joint - 0.012 * (1 - np.clip(dj / 0.07, 0, 1))
    tone = np.random.default_rng(int(rng.integers(1 << 30))).uniform(0.92, 1.07, (len(vs), len(us)))[ci, bi]
    return h, tone
