# (10.0.7, owner: "It's just a rectangle for their name. It's just rectangles for the replies... more ornate, organic,
# flowing to the box instead of just rectangles... look part of the design and intentional") The talk plate's name tab and
# reply tabs as parts of the plate itself, made from the owner's own painted pieces (assets/ui/talk: box, name, btn,
# btn_down, baked by tools/bake_talk.py):
#   name_flow.webp   the name plate's upper part kept as he painted it (its rim, its kelp-root corners); below, its
#                    sides run down and flare outward in a long concave sweep into the plate's top rim, so the rim
#                    climbs out of the plate, goes over the name and comes back down as one edge. Its foot is open:
#                    the tab's board runs into the plate's.
#   reply_flow.webp, reply_flow_down.webp   the same the other way up: the reply plate's lower part kept (pressed: the
#                    sunk one), its sides flaring up into the plate's bottom rim, hung from it as a pendant.
# The swept rim is the plate's own: a strip of its rim laid along the outline by distance in from the edge and distance
# along it, so its bright bar, groove and hairline follow the curve. Each picture carries a short run of the plate's rim
# either side of its feet, faded out, so it lies exactly over the plate's real rim and no seam shows.
# Prints the numbers css/kit2.css uses. Usage: python3 tools/bake_talk_flow.py
import numpy as np, cv2
from PIL import Image, ImageFilter
from scipy import ndimage
from scipy.spatial import cKDTree
OUT = 'assets/ui/talk/'
load = lambda n: np.asarray(Image.open(OUT + n + '.webp').convert('RGBA')).astype(float)
box = load('box')
RIM = 24                                   # the rim's depth in from its edge: rough edge, bright bar, groove, hairline
EDGE = 5.5                                 # where the plate's alpha crosses a half, in from the picture's border
top_strip = box[0:RIM + 8, 430:1050].copy()                 # the top rim, row = distance in from the border
bot_strip = box[::-1][0:RIM + 8, 430:1050].copy()           # the bottom rim, the same way
BOARD = box[130:220, 500:1000, :3].reshape(-1, 3).mean(0)

def build(piece, strip, body_h, fw, fh, keep_h, fade_w=26, tail=34, lift=1.0):
    """piece: his plate, upright, whose top part (keep_h rows) is kept. Returns the tab standing on a rim that runs
    left and right of it, the rim's edge at row body_h (the picture goes on RIM + tail rows below it)."""
    ph, pw = piece.shape[:2]; pa = piece[..., 3] / 255
    mid = pa[min(ph - 1, keep_h + 4)] > 0.5; xs = np.where(mid)[0]; xl, xr = xs[0], xs[-1]     # his plate's two sides
    pad = fw + fade_w; W = pw + 2 * pad; H = body_h + RIM + tail; B = 80                       # B: the plate, carried on past the picture's edges
    M = np.zeros((H + B, W + 2 * B), bool); ox = B + pad
    M[:keep_h + 14, ox:ox + pw] = pa[:keep_h + 14] > 0.5                                       # his own outline, above
    M[keep_h:body_h, ox + xl:ox + xr + 1] = True                                               # the sides run straight down
    M[body_h:, :] = True                                                                       # the plate
    yy, xx = np.mgrid[0:H + B, 0:W + 2 * B]
    for sx, sgn in ((ox + xl, -1), (ox + xr, 1)):                                              # the two flares: the box between side and rim, less a quarter of an ellipse out in the water
        cx, cy = sx + sgn * fw, body_h - fh
        inbox = (yy >= cy) & (yy < body_h) & ((xx - sx) * sgn >= 0) & ((xx - sx) * sgn <= fw)
        # a superellipse: flatter along the rim, so the sweep is long and lies down slowly
        out = (np.abs(xx - cx) / fw) ** 2.0 + (np.abs(yy - cy) / fh) ** 1.75 < 1
        M |= inbox & ~out
    M = ndimage.binary_opening(M, iterations=1) | M
    Ms = ndimage.gaussian_filter(M.astype(float), 1.6) > 0.5                                   # no stair-steps on the sweep
    din = ndimage.distance_transform_edt(Ms); dout = ndimage.distance_transform_edt(~Ms)
    r = din - dout + EDGE                                                                      # row of the rim strip under each pixel
    cs, _ = cv2.findContours(Ms.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=len)[:, 0, :].astype(float); seg = np.hypot(*(np.diff(c, axis=0, append=c[:1]).T)); arc = np.concatenate([[0], np.cumsum(seg)[:-1]])
    band = (r >= 0) & (r < RIM + 6); by, bx = np.where(band)
    _, idx = cKDTree(c).query(np.c_[bx, by]); s = arc[idx] % (strip.shape[1] - 1)
    rr = np.clip(r[by, bx], 0, strip.shape[0] - 1.001); r0 = rr.astype(int); fr = (rr - r0)[:, None]
    s0 = s.astype(int); fs = (s - s0)[:, None]
    samp = lambda a, b: strip[a, b]
    col = (samp(r0, s0) * (1 - fs) + samp(r0, s0 + 1) * fs) * (1 - fr) + (samp(r0 + 1, s0) * (1 - fs) + samp(r0 + 1, s0 + 1) * fs) * fr
    out = np.zeros((H + B, W + 2 * B, 4)); out[..., :3] = BOARD * lift; out[..., 3] = np.where(Ms, 247, 0)
    k = np.clip((RIM + 6 - rr) / 6, 0, 1)[:, None]                                             # the rim's inner edge eases into the board
    cur = out[by, bx]; cur[:, :3] = col[:, :3] * k + cur[:, :3] * (1 - k); cur[:, 3] = np.where(rr < 9, col[:, 3], np.maximum(col[:, 3], 247 * (1 - k[:, 0]) + col[:, 3] * k[:, 0])); out[by, bx] = cur
    # a little of the board's own mottling, so the made part is not flat beside his
    tex = box[90:90 + 160, 420:420 + 700, :3]; tex = tex - ndimage.gaussian_filter(tex, (9, 9, 0)); th, tw = tex.shape[:2]
    out[..., :3] += np.where((r >= RIM + 6)[..., None], 1, 0) * tex[yy % th, xx % tw] * 0.8
    # his own upper part over it, crossfaded into the made part
    f = np.clip((keep_h - np.arange(ph)) / 12.0, 0, 1)[:, None]                                # 1 above, 0 by keep_h
    region = out[:ph, ox:ox + pw]; a_his = pa * f
    hk = f * np.ones((1, pw)); hk = hk[..., None]
    region[..., :3] = piece[..., :3] * hk + region[..., :3] * (1 - hk); region[..., 3] = piece[..., 3] * hk[..., 0] + region[..., 3] * (1 - hk[..., 0])
    # the outline as a path the roots can follow: for each foot, from under the plate's rim beside it (u = 0), round the
    # sweep and up the side to his own corner (u = 1); d is how far in from the edge
    gyy, gxx = np.gradient(ndimage.gaussian_filter(din - dout, 2.5)); N = len(c)
    def run(i0, i1):
        fwd = (i1 - i0) % N; idxs = (i0 + np.arange(fwd + 1)) % N if fwd <= N - fwd else (i0 - np.arange(N - fwd + 1)) % N
        pts = c[idxs]; nx = gxx[pts[:, 1].astype(int), pts[:, 0].astype(int)]; ny = gyy[pts[:, 1].astype(int), pts[:, 0].astype(int)]
        nn = np.hypot(nx, ny) + 1e-6; nrm = np.c_[nx / nn, ny / nn]; nrm = ndimage.gaussian_filter1d(nrm, 6, axis=0)
        def P(u, d): k = int(np.clip(u, 0, 1) * (len(pts) - 1)); q = pts[k] + nrm[k] * d; return (q[0] - B, q[1])
        return P
    near = lambda x, y: int(np.argmin((c[:, 0] - x) ** 2 + (c[:, 1] - y) ** 2))
    feet = [run(near(ox + xl - fw - 40, body_h), near(ox + xl + 60, 0)), run(near(ox + xr + fw + 40, body_h), near(ox + xr - 60, 0))]
    solid = Ms[:H, B:B + W].copy()
    out = out[:H, B:B + W]
    xa = np.arange(W); side = np.clip(np.minimum(xa, W - 1 - xa) / fade_w, 0, 1); side = side * side * (3 - 2 * side)
    ya = np.arange(H); foot = np.clip((H - 1 - ya) / tail, 0, 1); foot = foot * foot * (3 - 2 * foot)
    # below the rim the picture goes on only in the mouth (the board running into the plate's), easing out at its sides
    mouth = np.clip((xa - (pad + xl - 6)) / 30, 0, 1) * np.clip(((pad + xr + 6) - xa) / 30, 0, 1)
    under = (r[:H, B:B + W] >= RIM + 6) & (ya[:, None] > body_h)
    out[..., 3] *= side[None, :] * np.where(under, foot[:, None] * mouth[None, :], 1)
    return np.clip(out, 0, 255).astype(np.uint8), dict(W=W, H=H, edge=body_h, pad=pad, xl=pad + xl, xr=pad + xr, pw=pw, feet=feet, solid=solid, fw=fw)

def strands(arr, paths, seed, solid):
    """Kelp roots in the owner's manner: embossed strands lit from above with a dark shade under each, thick where they
    leave the rim and drawn out to a point, never even. paths: [(points, radius)], drawn over arr (RGBA uint8) in place,
    only where the plate is (a root lies on the plate; it does not hang out over the water)."""
    rnd = np.random.default_rng(seed); S = 3; H, W = arr.shape[:2]
    hf = np.zeros((H * S, W * S), np.float32)
    for pts, rad in paths:
        P = np.array(pts, float); n = len(P)
        t = np.linspace(0, n - 1, int(60 * n)); i = np.clip(t.astype(int), 0, n - 2); f = (t - i)[:, None]
        g = lambda k: P[np.clip(k, 0, n - 1)]
        p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2)
        C = 0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f ** 2 + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)
        u = np.linspace(0, 1, len(C)); wob = ndimage.gaussian_filter1d(rnd.normal(0, 1, (len(C), 2)), 30); wob = wob / (np.abs(wob).max() + 1e-6) * 2.0
        C = C + wob * np.sin(np.pi * u)[:, None]
        swell = 1 + 0.16 * np.sin(u * rnd.uniform(9, 14) + rnd.uniform(0, 6)) + 0.08 * np.sin(u * rnd.uniform(22, 30))
        rr = rad * np.clip(1 - u, 0, 1) ** 0.55 * swell * np.clip(u * 14 + 0.55, 0, 1)
        for (x, y), r_ in zip(C, rr):
            if r_ < 0.45: continue
            R = r_ * S; x0, y0 = int(x * S - R - 2), int(y * S - R - 2); x1, y1 = int(x * S + R + 3), int(y * S + R + 3)
            if x0 < 0 or y0 < 0 or x1 >= W * S or y1 >= H * S: continue
            gy, gx = np.mgrid[y0:y1, x0:x1]; d2 = (gx - x * S) ** 2 + (gy - y * S) ** 2
            cap = np.sqrt(np.clip(R * R - d2, 0, None)); hf[y0:y1, x0:x1] = np.maximum(hf[y0:y1, x0:x1], cap)
    m = np.clip(hf / (0.5 * S), 0, 1); hs = ndimage.gaussian_filter(hf, 1.2)
    gy, gx = np.gradient(hs); nz = 1.0 / np.sqrt(gx * gx + gy * gy + 1); sh = (-gy * 0.85 - gx * 0.15) * nz + 0.5 * nz       # lit from above, a little from the left
    small = lambda a: a.reshape(H, S, W, S).mean((1, 3))
    al = small(m) * solid; sh = small(sh * m) / np.clip(small(m), 1e-3, None)
    k = np.clip((sh - 0.12) / 0.8, 0, 1)[..., None]
    dark, mid, lite = np.array([16, 21, 18.]), np.array([58, 64, 60.]), np.array([104, 110, 105.])
    col = np.where(k < 0.5, dark + (mid - dark) * (k * 2), mid + (lite - mid) * (k * 2 - 1)) + ndimage.gaussian_filter(rnd.normal(0, 9.0, (H, W)), 1.0)[..., None]
    shade = np.clip(ndimage.gaussian_filter(np.roll(al, 3, axis=0), 1.6) * 1.1, 0, 0.8) * solid                    # the shade it throws on the board under it
    out = arr.astype(float)
    out[..., :3] *= (1 - shade[..., None] * (1 - al[..., None]))
    out[..., :3] = col * al[..., None] + out[..., :3] * (1 - al[..., None])
    out[..., 3] = np.maximum(out[..., 3], np.maximum(al, shade * 0.9) * 255)
    arr[:] = np.clip(out, 0, 255).astype(np.uint8)

def roots(m, flip, seed):
    """The roots that tie a tab to the plate, three to a foot: one leaves the plate's rim beside the foot and follows the
    sweep round and up the side into his own corner roots; one leaves it lower and runs on across the mouth where the
    plate's rim was; a short one peels off the side into the board. flip: the picture is turned over afterwards (a reply)."""
    rnd = np.random.default_rng(seed); H = m['H']; E = m['edge']; paths = []
    Y = (lambda y: H - 1 - y) if flip else (lambda y: y)
    for P, sg, sx in ((m['feet'][0], 1, m['xl']), (m['feet'][1], -1, m['xr'])):
        j = lambda a=2.0: rnd.uniform(-a, a); q = lambda u, d: (lambda p: (p[0], Y(p[1])))(P(u, d))
        d0 = RIM + 1
        paths.append(([q(0.04 + j(0.02), d0), q(0.2, d0 + 4 + j()), q(0.36, d0 + 2 + j()), q(0.52, d0 + 5 + j()), q(0.68, d0 + 3 + j()), q(0.82, d0 + 6 + j()), q(0.93, d0 + 4 + j())], 4.1))
        a = q(0.16 + j(0.02), d0 + 1); b = q(0.3, d0 + 9 + j())
        yb = Y(E + RIM - 1)
        paths.append(([a, b, (sx + sg * (30 + j(5)), yb + j(3)), (sx + sg * (58 + j(5)), yb + (6 + j(2)) * (1 if not flip else -1)), (sx + sg * (88 + j(5)), yb + j(3))], 3.2))
        paths.append(([q(0.5 + j(0.03), d0 + 2), q(0.6, d0 + 13 + j()), q(0.66, d0 + 30 + j(3)), (q(0.7, d0 + 30)[0] + sg * (44 + j(6)), q(0.7, d0 + 30)[1] + j(4))], 2.6))
    return paths

def calm_middle(arr, L):
    """The middle of each picture is stretched to the tab's width, the ends are not: where they meet, stretched mottling
    beside unstretched showed as a faint upright seam. The board between the two ends is run level from one to the
    other (the rim keeps its texture)."""
    H, W = arr.shape[:2]; f = arr.astype(float); a = f[..., 3] > 200
    L_ = f[..., :3].mean(2); board = a & (L_ < 46) & (ndimage.uniform_filter(L_, 5) < 44)
    t = np.linspace(0, 1, W - 2 * L)[None, :, None]; l0 = f[:, L - 8:L, :3].mean(1)[:, None]; r0 = f[:, W - L:W - L + 8, :3].mean(1)[:, None]
    flat = l0 * (1 - t) + r0 * t; mid = f[:, L:W - L, :3]; k = board[:, L:W - L, None] * np.clip(np.minimum(np.arange(W - 2 * L), np.arange(W - 2 * L)[::-1]) / 10.0, 0, 1)[None, :, None]
    f[:, L:W - L, :3] = mid * (1 - k) + flat * k
    e = 26; kk = np.clip((np.arange(e) / e), 0, 1)[None, :, None]                                   # and the ends ease into it
    for sl, flip in ((slice(L - e, L), False), (slice(W - L, W - L + e), True)):
        seg = f[:, sl, :3]; lv = ndimage.gaussian_filter1d(seg, 6, axis=1); w = (kk[:, ::-1] if flip else kk) * board[:, sl, None] * 0.8
        f[:, sl, :3] = seg * (1 - w) + lv * w
    arr[:] = np.clip(f, 0, 255).astype(np.uint8)

def save(arr, name, L):
    calm_middle(arr, L)
    Image.fromarray(arr, 'RGBA').filter(ImageFilter.GaussianBlur(0.4)).save(OUT + name + '.webp', quality=92, method=6)

name = load('name')
arr, m = build(name, top_strip, body_h=104, fw=112, fh=52, keep_h=46)
strands(arr, roots(m, False, 7), 7, m['solid'])
save(arr, 'name_flow', 242); print('name_flow', {k: v for k, v in m.items() if k not in ('feet', 'solid')})
for src, dst in (('btn', 'reply_flow'), ('btn_down', 'reply_flow_down')):
    b = load(src)[::-1]                                         # upside down: its lower part becomes the kept "top"
    arr, m2 = build(b, bot_strip, body_h=118, fw=58, fh=48, keep_h=62, lift=1.12 if src == 'btn' else 0.8)
    arr = np.ascontiguousarray(arr[::-1])                       # turned the right way up first: the roots are lit from above like everything else
    strands(arr, roots(m2, True, 11), 11, np.ascontiguousarray(m2['solid'][::-1]))
    save(arr, dst, 187); print(dst, {k: v for k, v in m2.items() if k not in ('feet', 'solid')})
