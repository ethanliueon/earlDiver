# (9.17.0, owner: "make a mock-up of the same style as this" (wall 05); walls 09 and 10 had come back looking generated:
# modern shading, three-quarter views, scientific detail) Mock-ups for the two sea walls built from the approved walls
# themselves, so ChatGPT starts from the finished set's look: the frieze, the borders, the dado, the ground lines and the
# plaster taken from wall 05, the people cut from walls 05 and 06 (the woman adoring, the king adoring, Osiris enthroned),
# and only the sea's creatures drawn new, as an Egyptian painter drew fish (Nebamun's marsh, the Old Kingdom fish
# catalogues, Hatshepsut's sea of Punt): strict profile, flat fields of colour, a thin dark outline, scales as rows of
# marks, an eye as a ring; never shaded, never turned. The game's own animals: the giant squid, the hatchetfish (the
# game's name), the viperfish, the anglerfish (the Old One's kind).
# Usage: python3 tools/mural/mockup_sea.py -> docs/v9_record/mural_pack/09_sea_squid, 10_sea_deep
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

BACK, PACK = 'docs/v9_record/mural_back', 'docs/v9_record/mural_pack'
W05 = Image.open(f'{BACK}/05_hall_judgement.png').convert('RGB'); W06 = Image.open(f'{BACK}/06_hall_winged.png').convert('RGB')
LINE = (96, 44, 30); PL = (236, 224, 200)
INK = dict(red=(176, 74, 50), red2=(150, 56, 38), blue=(58, 98, 150), green=(80, 128, 100), yellow=(214, 172, 80), silver=(170, 182, 190),
           dark=(58, 60, 72), brown=(124, 72, 46), white=(240, 234, 220), black=(32, 30, 32))
SS = 3

def base():
    """Wall 05's frame (frieze, side borders, dado) with its middle cleared to plain plaster, its own texture kept faintly."""
    a = np.asarray(W05).astype(float).copy(); H, W, _ = a.shape
    inner = (slice(100, 885), slice(42, 1494))
    hh, ww = 785, 1452; rng = np.random.default_rng(3)   # fresh plaster (wall 05's own showed its figures through)
    a[inner] = np.array(PL) + (ndimage.gaussian_filter(rng.normal(0, 1, (hh, ww)), 18) * 60 + ndimage.gaussian_filter(rng.normal(0, 1, (hh, ww)), 1.2) * 4)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def ground(im, y):   # wall 05's register line, laid across at y
    strip = W05.crop((42, 405, 1494, 423)); im.paste(strip, (42, y - 9))
def cut(src, box, flip=False):
    """A figure lifted off its plaster: whatever differs from the plaster round it, holes filled, the largest shapes kept."""
    c = src.crop(box); a = np.asarray(c).astype(float)
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0)
    m = np.sqrt(((a - bg) ** 2).sum(2)) > 34
    m = ndimage.binary_closing(m, iterations=3); m = ndimage.binary_fill_holes(m)
    lab, n = ndimage.label(m); sizes = ndimage.sum(m, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s_ in enumerate(sizes) if s_ > 0.02 * m.sum()])
    alpha = Image.fromarray((ndimage.gaussian_filter(keep.astype(float), 0.8) * 255).astype(np.uint8))
    c = c.convert('RGBA'); c.putalpha(alpha)
    return c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c
def put(im, fig, x, foot):   # x: the figure's centre; foot: its ground line
    im.paste(fig, (int(x - fig.width / 2), int(foot - fig.height)), fig)
def rules(im, x0, y0, x1, y1, n):   # an empty block of ruled text columns, as the approved walls draw them
    d = ImageDraw.Draw(im); w = (x1 - x0) / n
    for i in range(n + 1): d.line([(x0 + i * w, y0), (x0 + i * w, y1)], fill=LINE, width=2)
    d.line([(x0, y0), (x1, y0)], fill=LINE, width=2); d.line([(x0, y1), (x1, y1)], fill=LINE, width=2)

class Pen:   # flat Egyptian drawing at 3x, reduced: filled shapes with a dark outline
    def __init__(self, W, H): self.im = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def P(self, pts): return [(x * SS, y * SS) for x, y in pts]
    def poly(self, pts, fill, w=2.2): self.d.polygon(self.P(pts), fill=fill, outline=LINE, width=int(w * SS))
    def line(self, pts, fill, w): self.d.line(self.P(pts), fill=fill, width=max(1, int(w * SS)), joint='curve')
    def ell(self, cx, cy, rx, ry, fill, w=2.2): self.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=fill, outline=LINE if w else None, width=int(w * SS))
    def band(self, pts, w0, w1, fill):   # a tapering band along a path (an arm, a tentacle)
        L = []; R = []; n = len(pts)
        for i, (x, y) in enumerate(pts):
            x2, y2 = pts[min(n - 1, i + 1)]; x1, y1 = pts[max(0, i - 1)]; dx, dy = x2 - x1, y2 - y1; l = math.hypot(dx, dy) or 1
            w = (w0 + (w1 - w0) * i / (n - 1)) / 2; L.append((x - dy / l * w, y + dx / l * w)); R.append((x + dy / l * w, y - dx / l * w))
        self.poly(L + R[::-1], fill)
        return L, R
    def done(self, im, x=0, y=0):
        p = self.im.resize((self.im.width // SS, self.im.height // SS), Image.LANCZOS); im.paste(p, (x, y), p)

def curve(x0, y0, x1, y1, bend, n=24, wave=0.0, ph=0.0):
    pts = []
    for i in range(n):
        t = i / (n - 1); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + bend * math.sin(t * math.pi) + wave * math.sin(t * 6.0 + ph) * t
        pts.append((x, y))
    return pts

def squid(p, x, y, L, f=1, big=True):
    """A squid in strict profile, swimming tail first as squid do: the mantle a long tapering cone with the two fins at its
    tip, the head with a ring eye, eight arms as flat bands with rows of sucker marks, two long tentacles ending in clubs."""
    u = L / 10.0; hx = x + 6.2 * u * f   # the head's join
    # arms first (behind the head's outline), trailing back as it jets forward
    for k in range(8 if big else 4):
        ph = k * 0.7; ty = y + (k - 3.5) * 0.28 * u
        pts = curve(hx + 0.8 * u * f, y + (k - 3.5) * 0.12 * u, hx + (4.2 + 0.25 * (k % 3)) * u * f, ty + (k - 3.5) * 0.18 * u, 0.25 * u * (1 if k % 2 else -1), wave=0.18 * u, ph=ph)
        Lp, Rp = p.band(pts, 0.55 * u, 0.12 * u, INK['red'])
        if big:
            for i in range(2, len(pts) - 2, 2): p.ell(pts[i][0], pts[i][1] + 0.12 * u, 0.06 * u, 0.06 * u, INK['yellow'], w=0.8)
    for s in (-1, 1):   # the two tentacles, longer, ending in clubs
        pts = curve(hx + 0.8 * u * f, y + s * 0.2 * u, hx + 6.8 * u * f, y + s * 1.4 * u, 0.5 * u * s, n=30, wave=0.25 * u, ph=1 + s)
        p.band(pts, 0.32 * u, 0.2 * u, INK['red2']); cx, cy = pts[-1]; p.ell(cx, cy, 0.55 * u, 0.28 * u, INK['red2'])
        for i in range(-2, 3): p.ell(cx + i * 0.2 * u, cy + 0.12 * u, 0.06 * u, 0.06 * u, INK['yellow'], w=0.7)
    # mantle: a long cone, its point at the tail
    tail = x - 3.8 * u * f
    p.poly([(hx, y - 1.05 * u), (tail + 1.2 * u * f, y - 0.55 * u), (tail, y), (tail + 1.2 * u * f, y + 0.55 * u), (hx, y + 1.05 * u)], INK['red'])
    for s in (-1, 1):   # the fins: two flat lobes at the tail
        p.poly([(tail + 0.4 * u * f, y + s * 0.2 * u), (tail + 1.9 * u * f, y + s * 1.6 * u), (tail + 2.9 * u * f, y + s * 0.5 * u)], INK['red2'])
    for i in range(1, 6): p.line([(hx - i * 1.0 * u * f, y - (1.05 - i * 0.09) * u), (hx - i * 1.0 * u * f, y + (1.05 - i * 0.09) * u)], LINE, 0.8)   # rows of painted bands down the mantle
    # head and eye
    p.poly([(hx - 0.3 * u * f, y - 1.0 * u), (hx + 1.0 * u * f, y - 0.6 * u), (hx + 1.0 * u * f, y + 0.6 * u), (hx - 0.3 * u * f, y + 1.0 * u)], INK['red'])
    p.ell(hx + 0.35 * u * f, y - 0.2 * u, 0.42 * u, 0.42 * u, INK['white']); p.ell(hx + 0.35 * u * f, y - 0.2 * u, 0.2 * u, 0.2 * u, INK['black'], w=0)

def fish_body(p, pts_top, pts_bot, fill, rows=4, dots=None):
    p.poly(pts_top + pts_bot[::-1], fill)
def hatchet(p, x, y, s, f=1):
    """The hatchetfish: a deep thin silver body like a hatchet's blade, a huge ring eye looking up, a row of light organs
    along the keel (painted as small blue discs, as the Egyptians painted any row of spots), small clear fins."""
    pts = [(x - 0.9 * s * f, y - 0.35 * s), (x + 0.4 * s * f, y - 0.5 * s), (x + 0.95 * s * f, y - 0.2 * s), (x + 0.95 * s * f, y + 0.05 * s),
           (x + 0.5 * s * f, y + 0.75 * s), (x - 0.2 * s * f, y + 0.85 * s), (x - 0.8 * s * f, y + 0.25 * s), (x - 1.0 * s * f, y - 0.05 * s)]
    p.poly([(x - 1.0 * s * f, y - 0.1 * s), (x - 1.5 * s * f, y - 0.4 * s), (x - 1.42 * s * f, y + 0.25 * s)], INK['silver'])   # tail
    p.poly(pts, INK['silver'])
    p.poly([(x - 0.1 * s * f, y - 0.45 * s), (x + 0.2 * s * f, y - 0.85 * s), (x + 0.35 * s * f, y - 0.45 * s)], INK['silver'])   # dorsal fin
    for i in range(7): p.ell(x + (-0.65 + i * 0.2) * s * f, y + (0.3 + 0.07 * i - 0.012 * i * i) * s + 0.25 * s, 0.05 * s, 0.05 * s, INK['blue'], w=0.8)
    for i in range(4): p.line([(x + (-0.6 + i * 0.3) * s * f, y - 0.3 * s), (x + (-0.55 + i * 0.3) * s * f, y + 0.4 * s)], LINE, 0.6)
    p.ell(x + 0.55 * s * f, y - 0.12 * s, 0.2 * s, 0.2 * s, INK['white']); p.ell(x + 0.58 * s * f, y - 0.16 * s, 0.1 * s, 0.1 * s, INK['black'], w=0)
def viper(p, x, y, L, f=1):
    """The viperfish: a long dark eel-like body, a head with the jaw hanging open and the long fangs outside it."""
    u = L / 10.0; pts = curve(x - 5 * u * f, y + 0.4 * u, x + 3.2 * u * f, y, -0.8 * u, n=36)
    p.band(pts, 0.25 * u, 1.05 * u, INK['dark'])
    hx, hy = x + 3.2 * u * f, y
    p.poly([(hx - 0.3 * u * f, hy - 0.55 * u), (hx + 1.7 * u * f, hy - 0.45 * u), (hx + 1.85 * u * f, hy - 0.3 * u), (hx + 0.2 * u * f, hy + 0.05 * u)], INK['dark'])   # the upper jaw
    p.poly([(hx - 0.3 * u * f, hy + 0.5 * u), (hx + 1.6 * u * f, hy + 1.0 * u), (hx + 1.7 * u * f, hy + 0.8 * u), (hx + 0.2 * u * f, hy + 0.1 * u)], INK['dark'])   # the lower, hanging open
    for i in range(3): p.poly([(hx + (0.6 + i * 0.4) * u * f, hy - 0.4 * u), (hx + (0.7 + i * 0.4) * u * f, hy + 0.25 * u), (hx + (0.78 + i * 0.4) * u * f, hy - 0.4 * u)], INK['white'], w=1)
    p.poly([(hx + 1.5 * u * f, hy + 0.85 * u), (hx + 1.8 * u * f, hy - 0.4 * u), (hx + 1.62 * u * f, hy + 0.85 * u)], INK['white'], w=1)
    p.ell(hx + 0.2 * u * f, hy - 0.25 * u, 0.22 * u, 0.22 * u, INK['white']); p.ell(hx + 0.22 * u * f, hy - 0.25 * u, 0.1 * u, 0.1 * u, INK['black'], w=0)
    for i in range(6, 30, 3): p.ell(pts[i][0], pts[i][1] + 0.28 * u * (0.25 + i / 36), 0.07 * u, 0.07 * u, INK['blue'], w=0.7)
    p.poly([(pts[0][0], pts[0][1]), (pts[0][0] - 0.7 * u * f, pts[0][1] - 0.35 * u), (pts[0][0] - 0.7 * u * f, pts[0][1] + 0.35 * u)], INK['dark'])
def angler(p, x, y, s, f=1):
    """The anglerfish: a round dark body, a wide mouth turned up with long thin teeth, the rod from its brow with the lure
    painted as a pale disc (the Egyptians painted a light as a disc, as the sun)."""
    p.poly([(x - 0.95 * s * f, y), (x - 1.45 * s * f, y - 0.35 * s), (x - 1.4 * s * f, y + 0.4 * s)], INK['brown'])
    p.ell(x, y, 0.95 * s, 0.78 * s, INK['brown'])
    p.poly([(x + 0.3 * s * f, y - 0.15 * s), (x + 1.0 * s * f, y - 0.35 * s), (x + 0.98 * s * f, y + 0.35 * s), (x + 0.3 * s * f, y + 0.3 * s)], INK['red2'])
    for i in range(5): p.poly([(x + (0.45 + i * 0.12) * s * f, y - (0.2 + 0.03 * i) * s), (x + (0.5 + i * 0.12) * s * f, y + 0.08 * s), (x + (0.55 + i * 0.12) * s * f, y - (0.2 + 0.03 * i) * s)], INK['white'], w=0.8)
    p.line([(x + 0.1 * s * f, y - 0.72 * s), (x + 0.6 * s * f, y - 1.45 * s), (x + 1.15 * s * f, y - 1.2 * s)], LINE, 2.2)
    p.ell(x + 1.2 * s * f, y - 1.08 * s, 0.17 * s, 0.17 * s, INK['white'])
    p.ell(x + 0.15 * s * f, y - 0.35 * s, 0.17 * s, 0.17 * s, INK['white']); p.ell(x + 0.17 * s * f, y - 0.35 * s, 0.08 * s, 0.08 * s, INK['black'], w=0)
    p.poly([(x - 0.4 * s * f, y - 0.7 * s), (x - 0.1 * s * f, y - 1.05 * s), (x + 0.1 * s * f, y - 0.72 * s)], INK['brown'])
    for k in range(3): p.line([(x + (-0.6 + 0.3 * k) * s * f, y + 0.6 * s), (x + (-0.5 + 0.3 * k) * s * f, y + 0.95 * s)], LINE, 1.5)
def water(p, x0, x1, y, h):   # the water as the Egyptians painted it: a blue band of zigzag lines
    p.d.rectangle([x0 * SS, y * SS, x1 * SS, (y + h) * SS], fill=INK['blue'])
    for r in range(3):
        yy = y + h * (0.25 + 0.25 * r); pts = []
        for k in range(int((x1 - x0) / 12) + 1): pts.append((x0 + k * 12, yy + (4 if k % 2 else -4)))
        p.line(pts, (190, 210, 230), 1.6)

def wall_squid():
    im = base(); ground(im, 412); p = Pen(1536, 1024)
    rules(im, 1110, 118, 1480, 400, 8)                       # the text, upper right
    water(p, 50, 1490, 380, 26)
    squid(p, 380, 240, 560, 1)                                # the great squid, jetting right across the upper register
    for i, x in enumerate((120, 400, 680)): squid(p, x, 480, 150, 1, big=False)   # a row of small squid below it, all one way
    p.done(im)
    woman = cut(W05, (55, 460, 240, 887), flip=True); king = cut(W06, (80, 385, 330, 897), flip=True)
    for x in (1010, 1180): put(im, woman, x, 885)            # the people adoring it, facing left toward it
    put(im, king, 1370, 885)
    W04 = Image.open(f'{BACK}/04_chamber_gods.png').convert('RGB'); table = cut(W04, (660, 540, 1072, 888)); put(im, table, 520, 885)   # the offering table from wall 04, before them
    os.makedirs(f'{PACK}/09_sea_squid', exist_ok=True); im.save(f'{PACK}/09_sea_squid/mockup.png'); print('09')
def wall_deep():
    im = base(); ground(im, 412); p = Pen(1536, 1024)
    rules(im, 1110, 118, 1480, 400, 8)
    for i, x in enumerate((180, 420, 660, 900)): hatchet(p, x, 255, 95, 1)   # the hatchetfish in a row, all one way
    water(p, 50, 1490, 380, 26)
    viper(p, 470, 620, 420, 1); angler(p, 1010, 700, 100, 1)
    p.done(im)
    king = cut(W06, (80, 385, 330, 897)); osiris = cut(W06, (1150, 375, 1465, 890))
    put(im, king, 190, 885); put(im, osiris, 1330, 885)
    os.makedirs(f'{PACK}/10_sea_deep', exist_ok=True); im.save(f'{PACK}/10_sea_deep/mockup.png'); print('10')
if __name__ == '__main__':
    wall_squid(); wall_deep()
