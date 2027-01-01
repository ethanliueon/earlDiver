# (9.20.0) The HUD plate's small parts brought into the kit (the pass's step 3; PLAN_V9_MASTER part 3f). The owner's
# anglerfish plate is kept; only its small parts change:
#  - the + stud (assets/hud/plus_stud.png): it was a flat olive disc with a white cross, an app's button. Now a domed
#    rivet head in the kit's warm-grey worn steel, lit from the upper left as a height field, its cross a raised forged
#    bar with bevelled sides, pitted, seated in a dark ring. Made once from a height map, never drawn as flat shapes.
#  - the banknotes on the belly (in assets/hud/angler_plate2.png): a cartoon bundle in its own dark box. The box is
#    filled from the belly's own dark on either side, and a stack of worn notes is painted in its place: seen from above
#    and a little in front, the top note's face in a muted grey-green with an engraved border, fine wavy lines and an
#    oval medallion, a dog-eared corner, the stack's paper edges uneven, a bone paper band round the middle, a soft
#    shadow under it. Painted at six times the size and reduced.
# Reference looks: banded stacks of used banknotes (a bank strap round the middle; the edges never line up).
# Run after tools/bake_angler_plate2.py (it writes the plate this changes). The originals stay in tools/ui_src.
import os, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HUD = 'assets/hud'; SRC = 'tools/ui_src'
rng = np.random.default_rng(9200)

def keep(name):
    os.makedirs(SRC, exist_ok=True); dst = f'{SRC}/{name}_orig.png'
    if not os.path.exists(dst): shutil.copy(f'{HUD}/{name}.png', dst)
    return Image.open(dst).convert('RGBA')

# ---------------- the stud ----------------
def stud(N=48, S=8):
    n = N * S; y, x = np.mgrid[0:n, 0:n].astype(np.float32); c = (n - 1) / 2
    dx, dy = (x - c) / (n / 2), (y - c) / (n / 2); r = np.hypot(dx, dy)
    R0 = 0.80                                     # the head's radius (the ring round it to ~0.96)
    head = np.clip(1 - (r / R0) ** 2, 0, None) ** 0.5 * 0.55          # a low dome
    # the cross: two bars, bevelled (a flat top with sloping sides)
    arm, half = 0.50, 0.125
    def bar(u, v): return np.clip((half - np.abs(v)) / 0.07, 0, 1) * np.clip((arm - np.abs(u)) / 0.07, 0, 1)
    cross = np.maximum(bar(dx, dy), bar(dy, dx))
    def bar_g(u, v, g=0.07): return np.clip((half + g - np.abs(v)) / 0.05, 0, 1) * np.clip((arm + g - np.abs(u)) / 0.05, 0, 1)
    h = head + cross * 0.22
    # wear: pits and fine scratches on the steel, a little hammered unevenness
    noise = rng.normal(0, 1, (n // 4, n // 4)).astype(np.float32)
    noise = np.asarray(Image.fromarray(((noise + 3) * 40).clip(0, 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)).astype(np.float32) / 255 - 0.47
    h = h + noise * 0.025
    pits = (rng.random((n, n)) < 0.0012).astype(np.float32); pits = np.asarray(Image.fromarray((pits * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S * 0.6))).astype(np.float32) / 255
    h = h - pits * 0.12
    gy, gx = np.gradient(h * n * 0.9)
    nx, ny, nz = -gx, -gy, np.ones_like(h) * (n * 0.012); L = np.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / L, ny / L, nz / L
    lx, ly, lz = -0.55, -0.62, 0.56; ll = np.sqrt(lx * lx + ly * ly + lz * lz); lx, ly, lz = lx / ll, ly / ll, lz / ll
    dif = np.clip(nx * lx + ny * ly + nz * lz, 0, 1)
    hx, hy, hz = lx, ly, lz + 1; hl = np.sqrt(hx * hx + hy * hy + hz * hz)
    spec = np.clip((nx * hx + ny * hy + nz * hz) / hl, 0, 1) ** 28
    base = np.array([112, 106, 96], np.float32)                           # the kit's warm grey steel
    cr = np.array([214, 204, 178], np.float32)                            # the cross bone-pale: worn bright on its top, so the + reads at a glance
    col = base[None, None] * (1 - cross[..., None]) + cr[None, None] * cross[..., None]
    shade = 0.28 + 0.95 * dif
    rgb = col * shade[..., None] + spec[..., None] * 120
    # grime in the cross's corners and round the head's foot
    grime = np.clip((r - 0.62) / 0.18, 0, 1) * 0.45 + (1 - cross) * np.clip(0.2 - np.minimum(np.abs(dx), np.abs(dy)), 0, 0.2) * 1.2
    rgb = rgb * (1 - grime[..., None] * 0.5)
    # a dark groove round the cross, where grime sits, so it stands clear of the head
    near = np.maximum(bar_g(dx, dy), bar_g(dy, dx)) * (1 - cross)
    rgb = rgb * (1 - near[..., None] * 0.62)
    rust = np.clip(noise * 6 - 0.9, 0, 1) * np.clip((r - 0.45) / 0.3, 0, 1) * (1 - cross)
    rgb = rgb * (1 - rust[..., None] * 0.5) + np.array([96, 52, 30], np.float32) * rust[..., None] * 0.5
    a = np.clip((R0 - r) / 0.03, 0, 1)
    # the seat: a dark ring round the head, its outer edge catching a little light
    ring = np.clip((0.96 - r) / 0.03, 0, 1) * (1 - a)
    ringc = np.array([22, 21, 19], np.float32) + np.clip(-(dx * 0.6 + dy * 0.7), 0, 1)[..., None] * np.clip((r - 0.9) / 0.06, 0, 1)[..., None] * 60
    out = np.zeros((n, n, 4), np.float32)
    out[..., :3] = rgb * a[..., None] + ringc * ring[..., None]
    out[..., 3] = np.clip(a + ring, 0, 1) * 255
    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA').resize((N, N), Image.LANCZOS)
    return im

# ---------------- the notes ----------------
def notes(W, H, S=6):
    w, h = W * S, H * S
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # the stack's footprint: the top face, then the front edges under it
    fx0, fx1 = int(0.06 * w), int(0.94 * w); top0, top1 = int(0.08 * h), int(0.58 * h); bot = int(0.92 * h)
    # the shadow it casts on the glass
    sh = Image.new('L', (w, h), 0); ImageDraw.Draw(sh).rounded_rectangle([fx0 + 2 * S, top0 + 6 * S, fx1 + 3 * S, bot + 3 * S], radius=6 * S, fill=170)
    sh = sh.filter(ImageFilter.GaussianBlur(4 * S)); shadow = Image.new('RGBA', (w, h), (0, 0, 0, 255)); shadow.putalpha(sh); im.alpha_composite(shadow)
    d = ImageDraw.Draw(im)
    # the front edges: one note at a time from the bottom, each a little off the others, paper edge with its print showing
    k = 9; edge_h = (bot - top1) / k
    for i in range(k):
        yb = bot - i * edge_h; yt = yb - edge_h * 1.05; ox = int(rng.integers(-3, 4)) * S; ow = int(rng.integers(-3, 3)) * S
        shade = 0.55 + 0.45 * (i / (k - 1))
        paper = np.array([150, 160, 140]) * shade; dark = paper * 0.55
        d.rectangle([fx0 + ox, yt, fx1 + ox + ow, yb], fill=tuple(int(v) for v in dark) + (255,))
        d.rectangle([fx0 + ox, yt, fx1 + ox + ow, yb - edge_h * 0.45], fill=tuple(int(v) for v in paper) + (255,))
        if rng.random() < 0.5:   # a note further out than the rest, its corner a little curled
            cx = fx1 + ox + ow; d.polygon([(cx, yt), (cx + 3 * S, yt + edge_h * 0.3), (cx + 2 * S, yb), (cx, yb)], fill=tuple(int(v * 0.9) for v in paper) + (255,))
    # the top note's face
    face = Image.new('RGBA', (w, h), (0, 0, 0, 0)); fd = ImageDraw.Draw(face)
    tx0, tx1, ty0, ty1 = fx0 + 1 * S, fx1 - 1 * S, top0, top1
    fd.rectangle([tx0, ty0, tx1, ty1], fill=(128, 142, 122, 255))
    fa = np.asarray(face).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); inside = fa[..., 3] > 0
    u = (xx - tx0) / (tx1 - tx0); v = (yy - ty0) / (ty1 - ty0)
    # the paper's light: brighter toward the upper left, a soft fold across it, grime at the edges
    light = 1.06 - 0.22 * u - 0.12 * v
    fold = 1 - 0.10 * np.exp(-((u - 0.63 - 0.08 * v) / 0.025) ** 2)
    edgeg = 1 - 0.35 * np.clip(1 - np.minimum.reduce([u, 1 - u, v * 2.2, (1 - v) * 2.2]) / 0.12, 0, 1)
    paperN = np.asarray(Image.fromarray((rng.random((h // 3, w // 3)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255
    tone = light * fold * edgeg * (0.92 + 0.12 * paperN)
    base = np.array([124, 138, 116], np.float32)
    col = base[None, None] * tone[..., None]
    ink = np.zeros((h, w), np.float32)
    # the engraved border: a frame of two fine lines, and fine hatching between them
    bu, bv = 0.06, 0.14
    frame = (np.abs(u - bu) < 0.006) | (np.abs(u - (1 - bu)) < 0.006) | (np.abs(v - bv) < 0.016) | (np.abs(v - (1 - bv)) < 0.016)
    band = ((u < bu) | (u > 1 - bu) | (v < bv) | (v > 1 - bv)) & (np.sin((xx + yy) / (1.2 * S)) > 0.55)
    ink += frame * 0.8 + band * 0.35
    # the wavy lines (guilloche) on the left half
    for j in range(7):
        ph = j * 0.9; cy = 0.28 + j * 0.075
        ink += (np.abs(v - (cy + 0.04 * np.sin(u * 38 + ph))) < 0.012) * ((u > 0.1) & (u < 0.5)) * 0.45
    # the medallion: an oval ring on the right, a dim head inside it
    mu, mv = (u - 0.74) / 0.13, (v - 0.5) / 0.30; mr = np.hypot(mu, mv)
    ink += (np.abs(mr - 1) < 0.09) * 0.8 + (np.abs(mr - 0.84) < 0.05) * 0.4
    head = (np.hypot((u - 0.745) / 0.05, (v - 0.42) / 0.13) < 1) | (np.hypot((u - 0.75) / 0.09, (v - 0.78) / 0.11) < 1)
    ink += head * (mr < 0.8) * 0.45
    # corner figures: small dark blocks (too small to read, as on a real note at this size)
    for (cu, cv) in [(0.12, 0.27), (0.12, 0.73), (0.9, 0.27)]:
        ink += (np.abs(u - cu) < 0.035) * (np.abs(v - cv) < 0.07) * 0.5
    col = col * (1 - np.clip(ink, 0, 1)[..., None] * 0.55) + np.array([40, 52, 44], np.float32) * np.clip(ink, 0, 1)[..., None] * 0.2
    fa[..., :3] = col; fa[..., 3] = inside * 255
    # the dog-eared corner (upper right): the paper folded back, its paler back showing, a little shadow under the fold
    fo = 0.075; fv = fo * (tx1 - tx0) / (ty1 - ty0)          # a square fold in pixels
    line = (u - (1 - fo)) / fo * fv                              # the fold's line, from (1-fo, 0) to (1, fv)
    tri = (u > 1 - fo) & (v < line); fa[..., 3] = np.where(tri, 0, fa[..., 3])
    flap = (u >= 1 - fo) & (v <= fv) & (v >= line)
    fk = 0.86 + 0.14 * np.clip((v - line) / max(fv, 1e-3), 0, 1)
    fa[..., :3] = np.where(flap[..., None], np.array([168, 172, 152], np.float32) * fk[..., None] * (0.92 + 0.08 * paperN[..., None]), fa[..., :3])
    under = (u < 1 - fo) & (u > 1 - fo - 0.04) & (v < fv) ; fa[..., :3] = np.where(under[..., None], fa[..., :3] * 0.8, fa[..., :3])
    face = Image.fromarray(np.clip(fa, 0, 255).astype(np.uint8), 'RGBA'); im.alpha_composite(face)
    d = ImageDraw.Draw(im)
    # the bank band: bone paper round the middle, over the face and down the front edges; rounded across its width,
    # rubbed and grimy, a printed stripe along it, its shadow on the notes either side
    bx0, bx1 = int(0.35 * w), int(0.445 * w)
    d.rectangle([bx0 - S, top0, bx1 + S, bot], fill=(20, 22, 18, 90))
    ba = np.asarray(im).astype(np.float32).copy(); yy2, xx2 = np.mgrid[0:h, 0:w].astype(np.float32)
    bu2 = (xx2 - bx0) / (bx1 - bx0); inb = (bu2 >= 0) & (bu2 <= 1) & (yy2 >= top0 - S) & (yy2 <= bot)
    round_ = 0.78 + 0.3 * np.sin(np.clip(bu2, 0, 1) * np.pi) - 0.1 * np.clip(bu2, 0, 1)
    onEdge = yy2 > top1
    bcol = np.array([184, 172, 142], np.float32)[None, None] * (round_ * np.where(onEdge, 0.72, 1.0) * (0.9 + 0.14 * np.asarray(Image.fromarray((rng.random((h // 4, w // 4)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float32) / 255))[..., None]
    stripe = (np.abs(bu2 - 0.5) < 0.12) & ~onEdge
    bcol = np.where(stripe[..., None], bcol * np.array([0.78, 0.74, 0.7], np.float32), bcol)
    ba[..., :3] = np.where(inb[..., None], bcol, ba[..., :3]); ba[..., 3] = np.where(inb, 255, ba[..., 3])
    im = Image.fromarray(np.clip(ba, 0, 255).astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(im)
    d.line([bx0, top1, bx1, top1], fill=(96, 88, 72, 255), width=S)
    out = im.resize((W, H), Image.LANCZOS)
    return out

def plate():
    im = keep('angler_plate2'); a = np.asarray(im).astype(np.float32).copy()
    X0, X1, Y0, Y1 = 347, 435, 311, 375        # the old box
    L = a[:, X0 - 6:X0 - 2].mean(axis=1); R = a[:, X1 + 2:X1 + 6].mean(axis=1)
    for x in range(X0, X1):
        t = (x - X0) / (X1 - X0); a[Y0:Y1, x] = L[Y0:Y1] * (1 - t) + R[Y0:Y1] * t
    a[Y0:Y1, X0:X1, :3] += rng.normal(0, 1.4, (Y1 - Y0, X1 - X0, 1))
    pl = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    # (10.10.0, owner: money is coins) the small stack of coins (tools/bake_money.py) where the notes were
    # (10.19.1, owner: "Coin after number", and yes for the HUD) nothing is painted here now: the sum starts where the stack was and the
    # coin mark is drawn after it by js/hud_plate.js, wherever the figure ends
    pl.save(f'{HUD}/angler_plate2.png', optimize=True)
    # (10.10.0) the marked plate's overlay still carried a faint ghost of the old bundle of notes over the belly: cleared there
    mk = keep('angler_marked2'); ma = np.asarray(mk).copy(); ma[Y0 - 4:Y1 + 4, X0 - 4:X1 + 4, 3] = 0; Image.fromarray(ma, 'RGBA').save(f'{HUD}/angler_marked2.png', optimize=True)

if __name__ == '__main__':
    keep('plus_stud'); stud().save(f'{HUD}/plus_stud.png', optimize=True)
    plate(); print('hud parts baked')
