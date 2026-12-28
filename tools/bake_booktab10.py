# (10.0.0, owner: "the journal's tabs geometric") the book's three side tabs, cut by hand: each a strip of bookcloth
# glued under the cover, its free end cut with scissors (two unequal corners, edges that wander, a little narrower
# toward the end), sewn round by hand (stitches of uneven length that stray a hair off their line, one or two worked
# loose), the cloth's weave showing, rubbed pale along the edges where fingers take it and darker where it leaves the
# book. Three of each, no two alike: the tab in use is the pages' paper-coloured cloth, the others the cover's
# blue-black. They replace one capsule with a ruled row of dashes, used three times.
# Usage: python3 tools/bake_booktab10.py  ->  assets/ui/book/tab10_off_{1,2,3}.png, tab10_on_{1,2,3}.png (300 x 128)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, SS = 300, 128, 3  # drawn three times over and brought down, so the cut edge is smooth

def outline(rs, n=900):
    """The tab's edge as points: straight at the book (left), the free end at the right."""
    ph = rs.uniform(0, 6.28, 6)
    top0, bot0 = 9 + rs.uniform(-1.5, 1.5), H - 11 + rs.uniform(-1.5, 1.5)   # where it leaves the book
    taper = rs.uniform(2.5, 5.0)                                              # narrower toward the end
    rt, rb = rs.uniform(26, 40), rs.uniform(14, 24)                           # the two corners, never a pair
    if rs.rand() < 0.5: rt, rb = rb, rt
    xr = W - 12 + rs.uniform(-2, 2)
    wob = lambda u, k: 0.7 * np.sin(u * 0.03 + ph[k]) + 0.35 * np.sin(u * 0.083 + ph[k + 1] * 1.7)
    pts = []
    for x in np.linspace(-6, xr - rt, 160): pts.append((x, top0 + taper * max(0, x) / W + wob(x, 0)))
    yt = top0 + taper * (xr - rt) / W
    for a in np.linspace(-np.pi / 2, 0, 50):                                  # a cut corner: flatter than a compass would draw it
        pts.append((xr - rt + rt * np.cos(a), yt + rt + rt * np.sin(a)))
    yb = bot0 - taper * (xr - rb) / W
    for y in np.linspace(yt + rt, yb - rb, 60): pts.append((xr + wob(y, 2) * 0.6, y))
    for a in np.linspace(0, np.pi / 2, 50):
        pts.append((xr - rb + rb * np.cos(a), yb - rb + rb * np.sin(a)))
    for x in np.linspace(xr - rb, -6, 160): pts.append((x, bot0 - taper * max(0, x) / W + wob(x, 4)))
    return np.array(pts)

def inset(pts, d):
    """The same outline moved inward by d (for the stitch line), by its own normals."""
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)]); q = np.linspace(0, s[-1], 700)
    p = np.stack([np.interp(q, s, pts[:, 0]), np.interp(q, s, pts[:, 1])], 1)      # evenly spaced, so the normals turn smoothly
    t = np.gradient(p, axis=0); n = np.stack([-t[:, 1], t[:, 0]], 1); n /= np.maximum(1e-6, np.linalg.norm(n, axis=1))[:, None]
    k = np.ones(9) / 9; n = np.stack([np.convolve(n[:, 0], k, 'same'), np.convolve(n[:, 1], k, 'same')], 1)
    return (p + n * d)[6:-6]

def bake(seed, dark, light, stitch, wear, name):
    rs = np.random.RandomState(seed)
    pts = outline(rs)
    m = Image.new('L', (W * SS, H * SS), 0); ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in pts], fill=255)
    mask = np.asarray(m.resize((W, H), Image.LANCZOS)).astype(float) / 255
    # the cloth: a plain weave (warp and weft a little unlike), slubs, a soft unevenness of dye
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    weave = 0.5 + 0.22 * np.sin(xx * 2.1 + 0.6 * np.sin(yy * 0.07)) * np.sin(yy * 2.3 + 0.5 * np.sin(xx * 0.05))
    grain = np.asarray(Image.fromarray((rs.rand(H, W) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(float) / 255
    dye = np.asarray(Image.fromarray((rs.rand(H // 8 + 1, W // 8 + 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(float) / 255
    t = 0.42 + 0.26 * (weave - 0.5) + 0.20 * (grain - 0.5) + 0.07 * (dye - 0.5)
    # how far inside the edge each point is (for the rubbed edge and the turn of the cloth)
    inside = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float) / 255
    edge = np.clip((1 - inside) * 2.2, 0, 1) * mask
    t += wear * edge * (0.55 + 0.45 * dye)                 # rubbed pale along the edge, unevenly
    t -= 0.16 * np.clip(1 - xx / 70, 0, 1)                 # in the cover's shade where it leaves the book
    t += 0.05 * np.clip(1 - yy / 26, 0, 1) - 0.07 * np.clip((yy - (H - 34)) / 34, 0, 1)   # light from above
    rgb = dark[None, None, :] * (1 - np.clip(t, 0, 1))[..., None] + light[None, None, :] * np.clip(t, 0, 1)[..., None]
    img = Image.fromarray(np.dstack([rgb, np.full((H, W), 255.0)]).astype(np.uint8), 'RGBA')
    # the sewing: one thread round, a stitch at a time
    d = ImageDraw.Draw(img, 'RGBA'); line = inset(pts, 10.5)
    seg = np.linalg.norm(np.diff(line, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)]); at = lambda q: (np.interp(q, s, line[:, 0]), np.interp(q, s, line[:, 1]))
    q = rs.uniform(0, 6)
    while q < s[-1] - 6:
        ln, gap = rs.uniform(7.5, 10.0), rs.uniform(4.5, 6.0)
        if rs.rand() < 0.035: q += ln + gap; continue     # a stitch gone
        (x0, y0), (x1, y1) = at(q), at(min(s[-1], q + ln)); j = rs.uniform(-0.45, 0.45, 4)
        if rs.rand() < 0.04: j[3] += rs.choice([-1.4, 1.4])  # one worked loose
        d.line([(x0 + j[0], y0 + j[1] + 1.0), (x1 + j[2], y1 + j[3] + 1.0)], fill=(0, 0, 0, 46), width=2)   # its shadow in the cloth
        d.line([(x0 + j[0], y0 + j[1]), (x1 + j[2], y1 + j[3])], fill=tuple(int(v) for v in stitch) + (int(rs.uniform(105, 150)),), width=2)
        q += ln + gap
    a = np.asarray(img).astype(float)
    # a soft shadow under it on the water side, and the cut edge a shade darker (the cloth's thickness)
    sh = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)).transform((W, H), Image.AFFINE, (1, 0, -1, 0, 1, -3))).astype(float) / 255
    rim = np.clip((mask - np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))).astype(float) / 255), 0, 1)
    a[..., :3] *= (1 - 0.35 * rim)[..., None]
    alpha = np.maximum(mask, 0.45 * sh * (1 - mask))
    a[..., :3] = a[..., :3] * (mask / np.maximum(alpha, 1e-6))[..., None]
    a[..., 3] = alpha * 255
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA').save(name, optimize=True); print(name)

for i in (1, 2, 3):
    bake(100 + i * 7, np.array([14, 18, 26.0]), np.array([78, 86, 98.0]), (94, 102, 112), 0.22, f'assets/ui/book/tab10_off_{i}.png')
    bake(200 + i * 7, np.array([120, 100, 70.0]), np.array([232, 218, 182.0]), (112, 92, 62), 0.14, f'assets/ui/book/tab10_on_{i}.png')
