# (10.0.0, owner: the island's palm and sand "look flat and cartoon"; "design all the assets with detail and intention")
# The coconut island's pictures, made in advance: the palm (its trunk, and every frond as its own piece so each can stir
# about its root), the dry sand's body, and the things lying on the sand. render.js drawIsland and paintIsleSand lay
# them in; nothing of them is worked out per frame.
#
# References looked at first (iNaturalist, Cocos nucifera, research grade; downloaded to a scratch folder, never into
# the game):
#   observation 219857752 (Steve Maldonado Silvestrini, CC BY): a palm leaning out of a beach, the trunk sweeping low
#     then turning up, the crown a dense ball, rippled dry sand
#   observation 250499675 (Nadia Kiyatkina, CC BY-NC): a palm leaning far over the water on a grey day: the crown's
#     silhouette, the lower fronds hanging, the slim ringed trunk
#   observation 200400028 (nancyluna44, CC BY-NC): crowns from below: leaflets hanging as combed curtains from arching
#     midribs, the lit upper faces pale, the nut clusters on their stalks under the leaf bases, the brown sheath
#   observation 64444824 (David Anderson, CC BY): a wind-torn palm: ragged fronds, dead ones hanging against the trunk
#   observation 42780720 (Maya, CC BY-NC): a cluster of nuts on its stalk, each three-sided, with its dark cap
#   observation 133043510 (Jenny): a beached nut, husk grey and split to fibres, goose barnacles, roots
#   observation 177535293 (Daniel Austin, CC BY-NC): a nut sprouting in the sand, three stiff young leaves
#   observation 181100600 (Will Sweet): a weathered grey husk lying in dry wrack
#   observation 136493146 (austinpalm, CC BY-NC): wind-rippled dry sand, pale, with scuffs
#
# What is made (assets/isle):
#   palm_trunk.png   the trunk from its roots to the leaf bases, with the fibre sheath; sand banked on its foot
#   palm_parts.png   an atlas: every frond in its own frame (root at the frame's pivot, pointing up), the nut clusters
#   palm.json        where each piece goes: pivot, angle from upright, order (behind or in front of the trunk), sway
#   sand.png         the dry sand's body: a strip 16 m long that tiles sideways, its top row the surface
#   things.png, things.json   what lies on the sand: an old nut, a sprouting nut, driftwood, a fallen frond, shells, wrack
# Usage: python3 tools/bake_isle.py [outdir]   (default assets/isle)
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/isle'; os.makedirs(OUT, exist_ok=True)
PPM = 72            # pixels to the metre in the finished palm pictures
SS = 3              # painted three times as large, then brought down: every edge soft, nothing ruled
PM = PPM * SS


def fbm(shape, scales, seed, wrap=False):
    """soft noise, a few sizes laid over one another, in -1..1"""
    rng = np.random.default_rng(seed); out = np.zeros(shape, np.float32); tot = 0
    for s, a in scales:
        n = gaussian_filter(rng.standard_normal(shape).astype(np.float32), s, mode='wrap' if wrap else 'reflect')
        n /= (n.std() + 1e-6); out += n * a; tot += a
    return np.clip(out / tot / 2.2, -1, 1)


def finish(img, grain_seed, grain=0.05, mottle=0.07):
    """down to size, then a matte tooth: a soft mottle and a fine grain over the colour, so no fill is flat"""
    w, h = img.size; im = img.resize((max(1, w // SS), max(1, h // SS)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); sh = a.shape[:2]
    m = 1 + fbm(sh, [(6, 1), (2.2, 0.6)], grain_seed) * mottle + fbm(sh, [(0.6, 1)], grain_seed + 1) * grain
    a[..., :3] = np.clip(a[..., :3] * m[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def mix(a, b, k): return tuple(int(round(a[i] + (b[i] - a[i]) * k)) for i in range(3))
def jit(c, rng, v=0.08, h=6): k = 1 + (rng.random() - 0.5) * 2 * v; return tuple(int(np.clip(c[i] * k + (rng.random() - 0.5) * h, 0, 255)) for i in range(3))


# ------------------------------------------------------------------------------------------------ the fronds
G_DARK, G_MID, G_LIT, G_SHEEN = (50, 62, 46), (80, 92, 62), (118, 126, 90), (160, 166, 140)      # muted: a grey-green, never a tropical one
DRY, DRY_D, STRAW = (150, 126, 84), (104, 84, 56), (184, 166, 120)
RIB, RIB_LIT = (104, 104, 70), (150, 148, 108)


def frond(phi, L, droop, seed, age=0.3, far=False, dead=False, twist=0.6):
    """One frond in the world's frame (gravity down), then turned so its root points up, and cut to its own frame.
    phi: its root's angle from upright (to the right positive). age 0..1: older fronds hang more, are more torn and dry.
    Returns (picture, pivot x, pivot y) in finished pixels."""
    rng = np.random.default_rng(seed)
    R = int((L + 1.6) * PM); C = R; size = 2 * R
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    sg = 1 if phi >= 0 else -1
    # the midrib: it leaves the crown at phi and gives to its own weight, more toward the tip
    N = 90; th = np.zeros(N + 1); P = np.zeros((N + 1, 2)); kink = rng.random() < (0.5 if dead else 0.12 * age) and 0.45 + rng.random() * 0.3
    for i in range(N + 1):
        u = i / N; th[i] = phi + sg * droop * u ** 1.55 + math.sin(u * 5 + seed) * 0.03
        if kink and u > kink: th[i] += sg * (0.55 if dead else 0.3)                    # a midrib broken by wind hangs from the break
        if dead: th[i] = th[i] * (1 - u * 0.15) + sg * math.pi * 0.98 * u * 0.15
        if i: P[i] = P[i - 1] + np.array([math.sin(th[i]), -math.cos(th[i])]) * (L / N)
    Pp = P * PM + C
    side_far = -1 if sg > 0 else 1      # which side of the midrib lies away from the viewer: its leaflets go down first, darker
    nl = int(58 * L / 4.0)
    def leaflets(side, back):
        for j in range(nl):
            u = 0.075 + (j + rng.random() * 0.6) / nl * 0.92; i = min(N - 1, int(u * N)); p = Pp[i] + (Pp[i + 1] - Pp[i]) * (u * N - i)
            if rng.random() < 0.035 + 0.1 * age + (0.25 if dead else 0): continue                   # torn away
            prof = math.sin(math.pi * min(1, ((u - 0.075) / 0.925) ** 0.62)) ** 0.8
            ln = (0.2 + 0.8 * prof) * (0.92 + rng.random() * 0.2) * (1.02 if not dead else 0.6) * (L / 4.2 + 0.1)
            if rng.random() < 0.05 + 0.12 * age: ln *= 0.35 + rng.random() * 0.4                         # snapped short
            dv = np.array([math.sin(th[i]), -math.cos(th[i])]); nv = np.array([dv[1], -dv[0]]) * side
            beta = math.radians(62 + rng.normal() * 7 - 22 * u)                                          # they lean toward the tip, more so near it
            d0 = dv * math.cos(beta) + nv * math.sin(beta) * (twist if side == side_far else 1)
            gk = (1.1 + 1.6 * age + rng.random() * 0.5) * (2.6 if dead else 1) * (0.7 + 0.5 * prof)      # how much its own weight hangs it
            pts = [p.copy()]; M = 7; cur = p.copy(); dirs = []
            for m in range(M):
                v = (m + 0.5) / M; dd = d0 + np.array([0.0, 1.0]) * gk * v ** 1.35; dd /= np.linalg.norm(dd); dirs.append(dd)
                cur = cur + dd * ln * PM / M; pts.append(cur.copy())
            w0 = (0.021 + rng.random() * 0.008) * PM * (0.6 if dead else 1)
            Lp, Rp, Mp = [], [], []
            for m, q in enumerate(pts):
                v = m / M; dd = dirs[min(m, M - 1)]; nn = np.array([-dd[1], dd[0]]); w = w0 * (min(1, v / 0.12 + 0.35)) * (1 - v) ** 0.55
                Lp.append(tuple(q + nn * w)); Rp.append(tuple(q - nn * w)); Mp.append(tuple(q))
            flat = abs(dirs[1][0])                                                                        # a leaflet lying out flat takes the sky's light; one hanging is in its own shade
            if dead: base = jit(mix((92, 80, 64), (142, 126, 100), 0.2 + 0.6 * rng.random()), rng, 0.12)                     # weathered grey-brown, not orange
            else:
                base = mix(G_DARK, G_MID, 0.25 + 0.55 * flat + 0.2 * rng.random()); base = mix(base, G_LIT, 0.35 * flat * (0 if back else 1))
                if back: base = mix(base, (40, 54, 40), 0.42)
                base = jit(base, rng, 0.1, 5)
                if rng.random() < 0.04 + 0.1 * age: base = mix(base, DRY, 0.55)                           # one gone yellow-brown among the green
            if far: base = mix(mix(base, (70, 84, 78), 0.3), (34, 44, 40), 0.28)
            d.polygon(Lp + Rp[::-1], fill=base + (255,))
            if not dead and not back:                                                                     # the fold: the half turned to the light
                lit = mix(base, G_SHEEN if flat > 0.5 else G_LIT, 0.34 + 0.25 * flat)
                if far: lit = mix(lit, base, 0.5)
                d.polygon(Lp[:M] + Mp[:M][::-1], fill=lit + (255,))
            d.line(Mp[:M], fill=mix(base, (30, 38, 26), 0.35) + (255,), width=1)
            if not dead and rng.random() < 0.05 + 0.3 * age:                                               # a dried, frayed tip
                k0 = M - 1 - int(rng.random() * 2); d.polygon(Lp[k0:] + Rp[k0:][::-1], fill=jit(mix(mix(DRY, STRAW, rng.random() * 0.4), base, 0.35), rng, 0.1) + (255,))
    leaflets(side_far, True)
    # the midrib itself: stout and pale at the leaf base, a whip at the tip; its lit edge toward the sky
    for i in range(N):
        u = i / N; w = (0.052 * (1 - u) ** 0.8 + 0.008) * PM * (0.8 if dead else 1)
        c = mix(DRY_D, DRY, 0.4) if dead else mix(RIB, G_MID, 0.5 * u)
        if far: c = mix(c, (44, 54, 46), 0.4)
        d.line([tuple(Pp[i]), tuple(Pp[i + 1])], fill=c + (255,), width=max(2, int(w * 2)))
    if not dead and not far:
        for i in range(N):
            u = i / N; w = (0.052 * (1 - u) ** 0.8 + 0.008) * PM; dv = np.array([math.sin(th[i]), -math.cos(th[i])]); up = np.array([dv[1], -dv[0]]); up = up if up[1] < 0 else -up
            d.line([tuple(Pp[i] + up * w * 0.55), tuple(Pp[i + 1] + up * w * 0.55)], fill=RIB_LIT + (255,), width=max(1, int(w * 0.5)))
    # the leaf base: a broad boat-shaped stalk clasping the crown
    bw = 0.07 * PM; b0 = Pp[0]; dv = np.array([math.sin(phi), -math.cos(phi)]); nv = np.array([-dv[1], dv[0]])
    basec = mix(DRY_D, DRY, 0.3) if dead else mix(RIB, (92, 80, 54), 0.55)
    if far: basec = mix(basec, (44, 54, 46), 0.4)
    d.polygon([tuple(b0 - dv * 0.12 * PM + nv * bw), tuple(b0 + dv * 0.75 * PM + nv * bw * 0.3), tuple(b0 + dv * 0.75 * PM - nv * bw * 0.3), tuple(b0 - dv * 0.12 * PM - nv * bw)], fill=basec + (255,))
    leaflets(-side_far, False)
    # turned so the root points up, and cut to what is painted
    im = im.rotate(math.degrees(phi), resample=Image.BICUBIC, center=(C, C))
    bb = im.getbbox(); pad = SS * 2; bb = (max(0, bb[0] - pad) // SS * SS, max(0, bb[1] - pad) // SS * SS, min(size, bb[2] + pad), min(size, bb[3] + pad))
    out = finish(im.crop(bb), seed + 7, 0.05, 0.08 if not far else 0.04)
    return out, (C - bb[0]) / SS, (C - bb[1]) / SS


def spear(seed):
    """the unopened leaf at the crown's heart: a stiff pale lance, its leaflets still pressed together"""
    rng = np.random.default_rng(seed); W, H = int(0.6 * PM), int(2.1 * PM); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cx, by = W // 2, H - int(0.1 * PM); L = 1.75 * PM
    n = 30; mid = [(cx + math.sin(i / n * 1.1) * 0.05 * PM, by - L * i / n) for i in range(n + 1)]; wd = lambda v: 0.05 * PM * math.sin(math.pi * min(1, v * 0.9 + 0.1)) ** 0.6 * (1 - v) ** 0.35
    Lp = [(x - wd(i / n), y) for i, (x, y) in enumerate(mid)]; Rp = [(x + wd(i / n), y) for i, (x, y) in enumerate(mid)]
    d.polygon(Lp + Rp[::-1], fill=(96, 108, 70, 255)); d.polygon(Lp + mid[::-1], fill=(148, 154, 104, 255))
    for k in range(9): f = rng.random(); i0 = int(rng.random() * (n - 8)); d.line([(Lp[i][0] * f + Rp[i][0] * (1 - f), Lp[i][1]) for i in range(i0, i0 + 8)], fill=(70, 84, 56, 160), width=1)
    bb = im.getbbox(); bb = (bb[0] // SS * SS, bb[1] // SS * SS, bb[2] + SS, bb[3] + SS)
    return finish(im.crop(bb), seed, 0.05, 0.07), (cx - bb[0]) / SS, (by - bb[1]) / SS


def nut(d, cx, cy, r, rng, col, ang=0.0):
    """one nut: three-sided, taller than wide, its dark cap at the stalk end, lit from the upper left"""
    pts = []
    for k in range(40):
        a = k / 40 * math.tau; rr = r * (1 + 0.06 * math.cos(3 * a + 0.4) + 0.14 * math.cos(a) ** 2 * 0 + 0.02 * rng.normal()); x = math.cos(a) * rr * 0.86; y = math.sin(a) * rr * 1.08
        pts.append((cx + x * math.cos(ang) - y * math.sin(ang), cy + x * math.sin(ang) + y * math.cos(ang)))
    d.polygon(pts, fill=mix(col, (30, 26, 18), 0.45) + (255,))
    for k, (sx, sy, sc, t) in enumerate([(-0.07, -0.07, 0.9, 0.0), (-0.16, -0.18, 0.66, 0.16)]):      # two soft planes of light, no shine: a husk is matt (shaded as a ball it read as a bubble)
        q = [(cx + (px - cx) * sc + sx * r, cy + (py - cy) * sc + sy * r) for px, py in pts]; d.polygon(q, fill=mix(col, (190, 184, 150), t) + (255,))
    # the ridge between two of its three faces, and the cap
    d.line([(cx - math.sin(ang) * -r * 0.9 + r * 0.12, cy - r * 0.95 * math.cos(ang)), (cx + r * 0.2, cy + r * 0.9)], fill=mix(col, (30, 26, 18), 0.3) + (150,), width=max(1, int(r * 0.07)))
    cxx, cyy = cx + math.sin(ang) * r * 0.95, cy - math.cos(ang) * r * 0.95
    d.ellipse([cxx - r * 0.36, cyy - r * 0.2, cxx + r * 0.36, cyy + r * 0.22], fill=(62, 50, 32, 255))


def nut_cluster(seed, n, flip):
    rng = np.random.default_rng(seed); S2 = int(1.5 * PM); im = Image.new('RGBA', (S2, S2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); px, py = S2 // 2, int(0.12 * PM)
    # the stalk: out from between the leaf bases and down, forked to each nut
    tip = (px + flip * 0.3 * PM, py + 0.42 * PM)
    d.line([(px, py), (px + flip * 0.2 * PM, py + 0.12 * PM), tip], fill=(116, 102, 60, 255), width=int(0.045 * PM), joint='curve')
    spots = []
    for k in range(n):
        a = rng.random() * math.tau; rr = (0.1 + 0.2 * rng.random()) * PM; spots.append((tip[0] + math.cos(a) * rr * 0.9, tip[1] + 0.16 * PM + math.sin(a) * rr * 0.8 + k * 0.02 * PM))
    spots.sort(key=lambda s: s[1])
    for (x, y) in spots:
        d.line([tip, (x, y - 0.1 * PM)], fill=(124, 110, 66, 255), width=int(0.02 * PM))
    for k, (x, y) in enumerate(spots):
        ripe = rng.random(); col = mix((92, 98, 62), (120, 100, 68), ripe ** 1.3)
        nut(d, x, y, (0.105 + 0.02 * rng.random()) * PM, rng, jit(col, rng, 0.08), (rng.random() - 0.5) * 0.7 + flip * 0.2)
    bb = im.getbbox(); bb = (bb[0] // SS * SS, bb[1] // SS * SS, bb[2] + SS, bb[3] + SS)
    return finish(im.crop(bb), seed, 0.05, 0.08), (px - bb[0]) / SS, (py - bb[1]) / SS


SAND_TOP, SAND_DRY = np.array([216, 207, 184], np.float32), np.array([203, 192, 166], np.float32)     # the sand strip's own two top colours (sand() below)
def sand_col(H, W, depth01, seed):
    """the beach's colour for sand heaped on a thing's foot: the lit crust at its top edge, the dry sand under it"""
    c = SAND_TOP * (1 - depth01[..., None]) + SAND_DRY * depth01[..., None]
    return c * (1 + 0.05 * fbm((H, W), [(1.0, 1), (5, 0.6)], seed))[..., None]


# ------------------------------------------------------------------------------------------------ the trunk
TH, LEAN = 7.2, -2.6     # as the palm stood before (render.js): its crown 7.2 m up, 2.6 m out to the west
def trunk_pt(u): return (LEAN * (0.5 * u + 0.5 * (1 - (1 - u) ** 2)), -TH * u)      # it sweeps out low and turns up, as leaning palms do


def trunk():
    x0, x1, y0, y1 = -3.7, 1.3, -8.3, 0.75                    # metres about its foot
    W, H = int((x1 - x0) * PM), int((y1 - y0) * PM); X = lambda x: (x - x0) * PM; Y = lambda y: (y - y0) * PM
    n = 2400; us = np.linspace(-0.03, 1.06, n); cl = np.array([trunk_pt(u) for u in us]); arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(cl, axis=0).T))])
    tan = np.gradient(cl, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]; nor = np.stack([-tan[:, 1], tan[:, 0]], 1)     # to the right of its climb
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); wx = xx / PM + x0; wy = yy / PM + y0
    _, idx = cKDTree(cl).query(np.stack([wx.ravel(), wy.ravel()], 1)); idx = idx.reshape(H, W)
    s = (wx - cl[idx, 0]) * nor[idx, 0] + (wy - cl[idx, 1]) * nor[idx, 1]; a = arc[idx]; u = us[idx]
    A = arc[-1]
    hw = 0.118 + 0.16 * np.exp(-a / 0.34) + 0.02 * np.exp(-a / 1.6) + 0.012 * np.sin(a * 2.1 + 1) * 0 + 0.018 * np.clip((u - 0.9) / 0.1, 0, 1)     # the swollen foot, the slim stem, a little stouter under the crown
    hw = hw * (1 + 0.035 * np.sin(a * 5.3) + 0.03 * np.sin(a * 13.1 + 2))
    nn = np.clip(s / hw, -1.2, 1.2); inside = (np.abs(nn) < 1) & (u > -0.02) & (u < 1.03)
    # leaf scars: close rings that sag across the stem and never run true; closer and fresher toward the crown
    ringn = fbm((H, W), [(9, 1), (30, 0.8)], 3)
    sp = 0.085 - 0.045 * np.clip(u, 0, 1)
    ph = a / sp + 0.9 * nn * nn + ringn * 1.3 + 0.5 * np.sin(a * 3.1) * nn
    fr = ph - np.floor(ph)
    ring = np.exp(-((fr - 0.5) / 0.16) ** 2)                 # the scar's shadowed lip
    lip = np.exp(-((fr - 0.74) / 0.12) ** 2)                 # and the lit swell under it
    rk = 0.45 + 0.55 * np.clip(fbm((H, W), [(14, 1), (40, 1)], 5) + 0.55, 0, 1)
    # upright cracks in the old bark, and stains run down from the crown
    cr = fbm((H, W), [(1.4, 1)], 8); ys = gaussian_filter(np.random.default_rng(9).standard_normal((H, W)).astype(np.float32), (26, 1.6)); ys /= ys.std()
    crack = np.clip(ys - 1.25, 0, 1.5) * (0.6 + 0.4 * cr)
    lich = np.clip(fbm((H, W), [(22, 1), (7, 0.7)], 11) * 2.2 - 0.55, 0, 1) * np.clip(1.2 - u * 1.1, 0, 1)        # pale lichen in patches, on the lower stem
    stain = np.clip(fbm((H, W), [(40, 1), (10, 0.4)], 12) + 0.1, 0, 1) * np.clip((u - 0.55) / 0.45, 0, 1)
    # the light: sky and sun from the upper left on a round stem
    nz = np.sqrt(np.clip(1 - nn * nn, 0, 1)); lam = np.clip(-nn * 0.58 + nz * 0.62 + 0.12, 0, 1.2); lam = 0.34 + 0.9 * lam ** 1.25
    base = np.zeros((H, W, 3), np.float32); c0 = np.array([146, 136, 120], np.float32); c1 = np.array([112, 100, 84], np.float32)
    kb = np.clip(np.exp(-a / 0.9) + 0.25 * np.clip((u - 0.8) / 0.2, 0, 1), 0, 1)[..., None]
    base[:] = c0 * (1 - kb) + c1 * kb
    base *= (1 - 0.3 * ring * rk)[..., None]; base *= (1 + 0.13 * lip * rk)[..., None]; base *= (1 - 0.3 * crack)[..., None]
    base = base * (1 - lich[..., None] * 0.55) + np.array([176, 178, 160], np.float32) * lich[..., None] * 0.55
    base *= (1 - 0.3 * stain)[..., None]
    base *= lam[..., None]
    base *= (1 + 0.09 * fbm((H, W), [(2.5, 1), (0.8, 0.7)], 14))[..., None]
    img = np.zeros((H, W, 4), np.float32); img[..., :3] = np.clip(base, 0, 255); img[..., 3] = inside * 255
    im = Image.fromarray(img.astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(im); rng = np.random.default_rng(21)
    top = trunk_pt(1.0); tx, ty = X(top[0]), Y(top[1])
    # the roots: a mat of thin dark roots at the foot, running into the sand
    for k in range(46):
        sx = X((rng.random() - 0.5) * 0.52); ln = (0.1 + rng.random() * 0.25) * PM; aa = (rng.random() - 0.5) * 1.5; c = jit((84, 68, 50), rng, 0.2)
        d.line([(sx, Y(-0.12 - rng.random() * 0.1)), (sx + math.sin(aa) * ln * 0.5, Y(0.02)), (sx + math.sin(aa) * ln, Y(0.02) + ln * 0.5)], fill=c + (255,), width=max(2, int((0.012 + rng.random() * 0.012) * PM)), joint='curve')
    # the fibre sheath under the leaf bases: brown matting wrapped round the stem's head, frayed, old leaf stubs through it
    for k in range(260):
        uu = 0.905 + rng.random() * 0.115; p = trunk_pt(min(uu, 1.02)); off = (rng.random() - 0.5) * 0.5; ln = (0.1 + rng.random() * 0.2) * PM; aa = (rng.random() - 0.5) * 1.1 + (0.5 if rng.random() < 0.5 else -0.5)
        c = jit(mix((92, 70, 46), (140, 112, 74), rng.random() ** 2), rng, 0.15); c = mix(c, (36, 28, 20), 0.5 * max(0, off * 2.2))
        x = X(p[0] + off * (0.6 + 0.9 * (uu - 0.9) / 0.11)); y = Y(p[1])
        d.line([(x, y), (x + math.sin(aa) * ln, y - math.cos(aa) * ln * 0.6)], fill=c + (255,), width=max(1, int(0.012 * PM)))
    for k in range(9):                                        # stubs of leaf bases cut or fallen: grey boat-shaped ends
        uu = 0.9 + k * 0.012; p = trunk_pt(uu); sd = -1 if k % 2 else 1; bx, by = X(p[0] + sd * (0.14 + 0.02 * k)), Y(p[1])
        ln = (0.16 + rng.random() * 0.14) * PM; aa = sd * (0.7 + rng.random() * 0.5); c = jit((118, 104, 78), rng, 0.12)
        q = [(bx - 0.03 * PM, by), (bx + math.sin(aa) * ln - 0.012 * PM, by - math.cos(aa) * ln), (bx + math.sin(aa) * ln + 0.02 * PM, by - math.cos(aa) * ln + 0.01 * PM), (bx + 0.035 * PM, by + 0.02 * PM)]
        d.polygon(q, fill=c + (255,)); d.line(q[:2], fill=mix(c, (200, 190, 160), 0.4) + (255,), width=max(1, int(0.008 * PM)))
    # sand banked on its foot, in the sand's own colour, so it stands in the beach and not on it
    sa = np.asarray(im).astype(np.float32)
    bank = np.clip(1 - np.abs(wx + 0.05) / 0.9, 0, 1) ** 1.7 * 0.17 + 0.012 * fbm((H, W), [(14, 1)], 30) * np.clip(1 - np.abs(wx) / 1.0, 0, 1)
    k = np.clip((wy + bank) / 0.012, 0, 1)                    # a small firm mound: its top a clean edge, nothing soft
    sand = sand_col(H, W, np.clip((wy + bank) / 0.07, 0, 1), 31)
    sa[..., :3] = sa[..., :3] * (1 - k[..., None]) + sand * k[..., None]
    sa[..., 3] = np.maximum(sa[..., 3] * (1 - k), k * 255 * np.clip((0.07 - wy) / 0.06, 0, 1))         # under the beach's own line it gives way to the beach
    im = finish(Image.fromarray(np.clip(sa, 0, 255).astype(np.uint8), 'RGBA'), 40, 0.045, 0.05)
    return im, -x0 * PPM, -y0 * PPM, top


def palm():
    tr, tpx, tpy, top = trunk(); tr.save(f'{OUT}/palm_trunk.png')
    rng = np.random.default_rng(77); parts = []
    # the crown, from the photographs: young fronds standing nearly upright in the middle, the grown ones arching out and
    # their tips falling, the old ones hanging below level, two dead ones against the trunk. `order` < 0 is behind the trunk
    spec = []
    piv = lambda phi: (0.13 * math.sin(phi) + rng.normal() * 0.03, -0.3 * math.cos(phi) + 0.06 + rng.normal() * 0.03)       # the leaf bases climb the stem's head in a spiral: the upright young ones highest, the old ones lowest (rooted at one point the crown was a star)
    for i, phi in enumerate([-2.3, -1.62, -1.05, -0.38, 0.36, 0.8, 1.5, 2.15, 2.55]):                    # behind
        age = min(1, abs(phi) / 2.4); ox, oy = piv(phi); spec.append(dict(phi=phi + rng.normal() * 0.09, L=3.2 + rng.random() * 1.3, droop=0.4 + 0.8 * age + rng.random() * 0.3, age=age * 0.8, far=True, order=-20 + i, ox=ox, oy=oy))
    for i, phi in enumerate([2.78, -2.72, -2.9]):                                                         # dead, hanging against the trunk
        spec.append(dict(phi=phi, L=2.5 + rng.random() * 0.9, droop=0.25, age=1, dead=True, order=-5 + i, ox=0.1 * (1 if phi > 0 else -1), oy=0.34))
    near = [-2.5, 2.2, -1.95, 1.62, -1.22, 1.32, -0.82, 0.55, -0.2]                                       # in front: the hanging ones first, the upright last
    for i, phi in enumerate(near):
        age = min(1, abs(phi) / 2.4); ox, oy = piv(phi); spec.append(dict(phi=phi + rng.normal() * 0.08, L=(3.3 + rng.random() * 1.3) * (0.82 if age < 0.15 else 1), droop=0.35 + 0.9 * age + rng.random() * 0.3, age=age * 0.85, order=10 + i, ox=ox, oy=oy))
    pics = []
    for k, sp in enumerate(spec):
        im, pvx, pvy = frond(sp['phi'], sp['L'], sp['droop'], 100 + k * 13, sp['age'], sp.get('far', False), sp.get('dead', False), 0.45 + rng.random() * 0.4)
        pics.append((im, pvx, pvy, dict(a=round(sp['phi'], 3), order=sp['order'], ox=round(sp['ox'], 3), oy=round(sp['oy'], 3), sway=round((0.5 if sp.get('dead') else 1) * (0.6 + 0.6 * min(1, abs(sp['phi']) / 2)), 2))))
    im, pvx, pvy = spear(900); pics.append((im, pvx, pvy, dict(a=0.1, order=9, ox=0.0, oy=-0.2, sway=0.5)))
    for k, (ox, oy, n, flip, order) in enumerate([(-0.2, 0.3, 6, -1, 13.5), (0.16, 0.34, 5, 1, 12.5), (0.02, 0.42, 4, -1, -1)]):
        im, pvx, pvy = nut_cluster(500 + k, n, flip); pics.append((im, pvx, pvy, dict(a=0, order=order, ox=ox, oy=oy, sway=0.15)))
    # packed in rows
    AW = 1536; x = y = rowh = 0; cells = []
    for im, pvx, pvy, meta in sorted(pics, key=lambda p: -p[0].size[1]):
        w, h = im.size
        if x + w + 2 > AW: x = 0; y += rowh + 2; rowh = 0
        cells.append((im, x, y)); meta.update(x=x, y=y, w=w, h=h, px=round(pvx, 1), py=round(pvy, 1)); parts.append(meta); x += w + 2; rowh = max(rowh, h)
    atlas = Image.new('RGBA', (AW, y + rowh), (0, 0, 0, 0))
    for im, cx, cy in cells: atlas.paste(im, (cx, cy))
    atlas.save(f'{OUT}/palm_parts.png', optimize=True)
    parts.sort(key=lambda m: m['order'])
    json.dump(dict(ppm=PPM, trunk=dict(px=round(tpx, 1), py=round(tpy, 1), w=tr.size[0], h=tr.size[1]), top=[round(top[0], 3), round(top[1], 3)], parts=parts), open(f'{OUT}/palm.json', 'w'))
    print('palm: trunk', tr.size, 'atlas', atlas.size, len(parts), 'parts')


# ------------------------------------------------------------------------------------------------ the sand
SP = 64                 # the sand strip's pixels to the metre
def sand():
    W, H = 1024, 224                                           # 16 m along, 3.5 m down; it tiles sideways
    yy = (np.mgrid[0:H, 0:W][0]).astype(np.float32) / SP       # metres under the surface
    top = SAND_TOP; dry = SAND_DRY; deep = np.array([170, 157, 132], np.float32)
    lay = fbm((H, W), [(40, 1), (14, 0.5)], 61, True)          # the beds wander: nothing in the sand lies level
    yb = yy + lay * 0.22
    k1 = np.clip(yb / 0.09, 0, 1)[..., None]; k2 = np.clip((yb - 0.25) / 2.2, 0, 1)[..., None] ** 0.8
    col = (top * (1 - k1) + dry * k1) * (1 - k2) + deep * k2
    # laid down in thin beds: long faint streaks of darker heavy grains and paler shell sand, broken and never ruled
    rng = np.random.default_rng(62); st = rng.standard_normal((H, W)).astype(np.float32); st = gaussian_filter(st, (1.1, 26), mode='wrap'); st /= st.std()
    st2 = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), (2.6, 60), mode='wrap'); st2 /= st2.std()
    patch = np.clip(fbm((H, W), [(30, 1)], 63, True) + 0.45, 0, 1)
    col *= (1 + (0.022 * st + 0.02 * st2) * patch * np.clip(yy / 0.12, 0, 1))[..., None]
    # damp and dry in soft patches, and the grain itself: mostly pale quartz, some dark grains, some bright shell
    col *= (1 + 0.05 * fbm((H, W), [(22, 1), (7, 0.6)], 64, True))[..., None]
    g = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 0.55, mode='wrap'); g /= g.std(); col *= (1 + 0.045 * g)[..., None]
    r = rng.random((H, W)); col *= (1 - 0.3 * (r < 0.012))[..., None]; col += (38 * (r > 0.992))[..., None]
    warm = fbm((H, W), [(50, 1)], 65, True)[..., None]; col *= 1 + warm * np.array([0.02, 0.0, -0.03], np.float32)
    # the crust: a paler lit skin with scuffs and small pits in shadow just under it
    pit = np.clip(gaussian_filter(rng.standard_normal((1, W)).astype(np.float32), (0, 5), mode='wrap') * 3.2, 0, 1) * np.exp(-((yy - 0.05) / 0.035) ** 2)
    col *= (1 - 0.16 * pit)[..., None]
    im = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8), 'RGB').convert('RGBA'); d = ImageDraw.Draw(im)
    # what is buried in it: shell fragments, small pebbles, flecks of old weed, root hairs
    def wrapd(fn):
        for ox in (-W, 0, W): fn(ox)
    for k in range(64):
        x, y = rng.random() * W, (0.08 + rng.random() ** 1.5 * 2.6) * SP; rr = (0.012 + rng.random() * 0.03) * SP; a0 = rng.random() * math.tau; c = jit((226, 220, 204), rng, 0.08)
        wrapd(lambda ox: d.arc([x + ox - rr, y - rr * 0.7, x + ox + rr, y + rr * 0.7], math.degrees(a0), math.degrees(a0) + 110 + rng.random() * 90, fill=c + (255,), width=max(1, int(rr * 0.4))))
    for k in range(30):
        x, y = rng.random() * W, (0.1 + rng.random() ** 1.3 * 2.8) * SP; rx, ry = (0.012 + rng.random() * 0.03) * SP, (0.008 + rng.random() * 0.018) * SP; c = jit((132, 128, 120), rng, 0.18)
        pts = [(x + math.cos(t) * rx * (1 + 0.2 * math.sin(3 * t + k)), y + math.sin(t) * ry * (1 + 0.15 * math.cos(2 * t + k))) for t in np.linspace(0, math.tau, 14)]
        wrapd(lambda ox: (d.polygon([(px + ox, py + ry * 0.3) for px, py in pts], fill=(120, 108, 90, 150)), d.polygon([(px + ox, py) for px, py in pts], fill=c + (255,)), d.polygon([(x + ox + (px - x) * 0.55 - rx * 0.2, y + (py - y) * 0.5 - ry * 0.3) for px, py in pts], fill=mix(c, (220, 216, 204), 0.4) + (255,))))
    for k in range(14):
        x, y = rng.random() * W, (0.06 + rng.random() ** 2 * 1.2) * SP; ln = (0.02 + rng.random() * 0.05) * SP; a0 = (rng.random() - 0.5) * 1.2 + (math.pi / 2 if rng.random() < 0.6 else 0)
        wrapd(lambda ox: d.line([(x + ox, y), (x + ox + math.cos(a0) * ln * 0.5 + rng.normal() * 2, y + math.sin(a0) * ln * 0.5), (x + ox + math.cos(a0) * ln, y + math.sin(a0) * ln)], fill=jit((132, 114, 86), rng, 0.15) + (120,), width=1))
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(0.35))).astype(np.float32)
    a[..., 3] = 255 * np.clip((3.3 - yy) / 1.5, 0, 1)          # it gives way to the ground under it toward its foot
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f'{OUT}/sand.png', optimize=True)
    print('sand', (W, H))


# ------------------------------------------------------------------------------------------------ things on the sand
TP = 96                 # things are seen close: pixels to the metre
TS = TP * SS
SAND_C = (204, 193, 168)


def bedded(im, ground, seed, reach=0.5, lift=0.05):
    """A thing stands in the beach, not on it: under the sand's line it is cut away, and a low firm heap of sand lies
    against its foot, its top a clean edge, shaded where the thing stands over it (the light is from the upper left).
    `ground`: the sand's line in the picture (px at SS)."""
    a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xs = np.where((a[..., 3] > 40).any(0))[0]
    if not len(xs): return im
    cx = (xs[0] + xs[-1]) / 2; hwid = (xs[-1] - xs[0]) / 2 + reach * TS
    env = np.clip(1 - np.abs(xx - cx) / hwid, 0, 1)
    drift = env ** 1.4 * lift * TS * (1 + 0.45 * fbm((H, W), [(40, 1)], seed)) + 0.006 * TS * fbm((H, W), [(10, 1)], seed + 1) * np.clip(env * 4, 0, 1)
    dep = yy - (ground - drift)
    k = np.clip(dep / (0.004 * TS), 0, 1)
    sand = sand_col(H, W, np.clip(dep / (0.05 * TS), 0, 1), seed + 2)
    sh = gaussian_filter((a[..., 3] / 255).astype(np.float32), 0.025 * TS); sh = np.roll(sh, (int(0.012 * TS), int(0.05 * TS)), (0, 1))
    sand *= (1 - 0.3 * np.clip(sh * 1.5, 0, 1))[..., None]
    out = a.copy(); out[..., :3] = a[..., :3] * (1 - k[..., None]) + sand * k[..., None]
    out[..., 3] = np.maximum(a[..., 3] * (1 - k), k * 255 * np.clip((ground + 0.02 * TS - yy) / (0.02 * TS), 0, 1) * np.clip(env * 6, 0, 1))
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGBA')


def husk_nut(seed, sprout=False, barnacles=False):
    """an old nut on the beach: the husk gone grey and split to fibres (observations 133043510, 181100600); one sprouting
    (177535293): three stiff young leaves from the stalk end, each a single pleated blade"""
    rng = np.random.default_rng(seed); W, H = int(1.5 * TS), int((1.5 if sprout else 0.75) * TS); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, gy = W // 2, H - int(0.2 * TS); rx, ry = 0.17 * TS, 0.13 * TS; cy = gy - ry * 0.55
    if sprout:
        for k, (aa, ln, cv) in enumerate([(-0.5, 0.78, -0.25), (0.12, 0.95, 0.1), (0.62, 0.62, 0.35)]):
            pts = []; p = np.array([cx - rx * 0.2 + k * rx * 0.2, cy - ry * 0.7]); th = aa
            for m in range(13): pts.append(p.copy()); th += cv / 12 + 0.02 * rng.normal(); p = p + np.array([math.sin(th), -math.cos(th)]) * ln * TS / 12
            Lp, Rp = [], []
            for m, q in enumerate(pts):
                v = m / 12; w = 0.075 * TS * math.sin(math.pi * min(1, v * 1.15 + 0.08)) ** 0.7 * (1 - v * 0.3); dd = pts[min(m + 1, 12)] - pts[max(m - 1, 0)]; dd /= np.linalg.norm(dd); nn = np.array([-dd[1], dd[0]])
                Lp.append(tuple(q + nn * w)); Rp.append(tuple(q - nn * w))
            c = jit(mix(G_MID, (150, 148, 84), 0.25 + 0.2 * k), rng, 0.06)
            d.polygon(Lp + Rp[::-1], fill=mix(c, G_DARK, 0.35) + (255,)); d.polygon(Lp + [tuple(q) for q in pts][::-1], fill=c + (255,))
            for f in (0.3, 0.62):                               # the pleats
                d.line([tuple(np.array(Lp[m]) * f + np.array(pts[m]) * (1 - f)) for m in range(1, 12)], fill=mix(c, G_SHEEN, 0.35) + (255,), width=max(1, SS // 2))
            d.line([tuple(q) for q in pts], fill=mix(c, (40, 50, 30), 0.5) + (255,), width=max(1, SS // 2))
            if k == 2: d.polygon(Lp[9:] + Rp[9:][::-1], fill=jit(DRY, rng, 0.1) + (255,))          # one tip dried
    pts = [(cx + math.cos(t) * rx * (1 + 0.07 * math.cos(3 * t + 0.5)) + rng.normal() * 1.5, cy + math.sin(t) * ry * (1 + 0.05 * math.sin(2 * t))) for t in np.linspace(0, math.tau, 48)]
    base = (138, 126, 108) if not sprout else (132, 112, 84)
    d.polygon(pts, fill=mix(base, (40, 34, 26), 0.5) + (255,))
    for sc, t in [(0.9, 0.0), (0.7, 0.25), (0.42, 0.5)]: d.polygon([(cx + (px - cx) * sc - rx * 0.12 * (1 - sc) * 3, cy + (py - cy) * sc - ry * 0.14 * (1 - sc) * 3) for px, py in pts], fill=mix(base, (214, 206, 188), t) + (255,))
    for k in range(120):                                       # the husk's fibres: along the nut, split, some lifting off it
        t = rng.random() * math.tau; r0 = rng.random() ** 0.5; x, y = cx + math.cos(t) * rx * r0 * 0.95, cy + math.sin(t) * ry * r0 * 0.95; ln = (0.03 + rng.random() * 0.09) * TS; aa = (rng.random() - 0.5) * 0.5
        c = mix(base, (60, 50, 38) if rng.random() < 0.6 else (220, 212, 194), 0.35 + 0.3 * rng.random())
        d.line([(x - math.cos(aa) * ln / 2, y - math.sin(aa) * ln / 2), (x + math.cos(aa) * ln / 2, y + math.sin(aa) * ln / 2 + rng.normal() * 2)], fill=c + (220,), width=max(1, SS // 2))
    for k in range(26):                                        # frayed ends at the stalk end
        x, y = cx + rx * (0.8 + rng.random() * 0.2), cy + (rng.random() - 0.5) * ry * 1.2; ln = (0.04 + rng.random() * 0.1) * TS; aa = (rng.random() - 0.5) * 1.6
        d.line([(x, y), (x + math.cos(aa) * ln * 0.6, y + math.sin(aa) * ln * 0.6 + 2), (x + math.cos(aa) * ln, y + math.sin(aa) * ln + ln * 0.3)], fill=jit((112, 94, 70), rng, 0.2) + (230,), width=max(1, SS // 2), joint='curve')
    if barnacles:                                              # goose barnacles from its time at sea: pale plates on dark stalks, dried
        for k in range(7):
            x, y = cx - rx * (0.2 + rng.random() * 0.7), cy - ry * (0.5 + rng.random() * 0.5); aa = -0.8 + rng.random() * 0.9; ln = (0.03 + rng.random() * 0.03) * TS
            ex, ey = x + math.sin(aa) * ln, y - math.cos(aa) * ln
            d.line([(x, y), (ex, ey)], fill=(58, 46, 40, 255), width=max(2, int(0.008 * TS)))
            q = [(ex - 0.012 * TS, ey), (ex + math.sin(aa) * 0.035 * TS, ey - math.cos(aa) * 0.035 * TS), (ex + 0.014 * TS, ey + 0.004 * TS)]
            d.polygon(q, fill=jit((214, 216, 220), rng, 0.05) + (255,)); d.line([q[0], q[1]], fill=(120, 124, 136, 255), width=1)
    return bedded(im, gy, seed + 3, 0.35, 0.05), gy


def driftwood(seed):
    """a bleached branch, silver grey, checked along its grain, a broken fork, one end in the sand"""
    rng = np.random.default_rng(seed); W, H = int(2.6 * TS), int(0.9 * TS); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); gy = H - int(0.2 * TS)
    def limb(p0, a0, ln, w0, w1, bend, n=40):
        pts = []; p = np.array(p0, float); th = a0
        for m in range(n + 1): pts.append(p.copy()); th += bend / n + 0.012 * rng.normal(); p = p + np.array([math.cos(th), math.sin(th)]) * ln / n
        Lp, Rp = [], []
        for m, q in enumerate(pts):
            v = m / n; w = (w0 + (w1 - w0) * v) * (1 + 0.1 * math.sin(v * 17 + seed) + 0.05 * rng.normal()); dd = pts[min(m + 1, n)] - pts[max(m - 1, 0)]; dd /= np.linalg.norm(dd); nn = np.array([-dd[1], dd[0]])
            Lp.append(q + nn * w); Rp.append(q - nn * w)
        d.polygon([tuple(q) for q in Lp] + [tuple(q) for q in Rp][::-1], fill=(96, 94, 90, 255))
        for f, c in [(0.72, (150, 148, 142)), (0.4, (186, 184, 176)), (0.16, (208, 206, 198))]:      # round: lit along its upper side
            d.polygon([tuple(Lp[m] * (0.5 + f / 2) + Rp[m] * (0.5 - f / 2) + np.array([0, -w0 * 0.12])) for m in range(n + 1)] + [tuple(Lp[m] * 0.92 + Rp[m] * 0.08) for m in range(n, -1, -1)] if False else
                      [tuple(Rp[m] * (0.5 + f / 2) + Lp[m] * (0.5 - f / 2)) for m in range(n + 1)] + [tuple(Rp[m] * 0.96 + Lp[m] * 0.04) for m in range(n, -1, -1)], fill=c + (255,))
        for k in range(int(ln / TS * 60)):                      # checks along the grain, a few knots
            m = int(rng.random() * (n - 3)); f = rng.random(); q0 = Lp[m] * f + Rp[m] * (1 - f); q1 = Lp[m + 2] * f + Rp[m + 2] * (1 - f) + rng.normal(size=2)
            d.line([tuple(q0), tuple(q1)], fill=((70, 68, 64, 150) if rng.random() < 0.6 else (226, 224, 214, 130)), width=1)
        return pts, Lp, Rp
    pts, Lp, Rp = limb((0.25 * TS, gy + 0.03 * TS), -0.16, 2.0 * TS, 0.075 * TS, 0.035 * TS, 0.24)
    k = 22; limb(tuple(pts[k]), -0.95, 0.5 * TS, 0.035 * TS, 0.014 * TS, 0.3, 16)                     # the fork, snapped
    k = 31; limb(tuple(pts[k]), 0.5, 0.22 * TS, 0.024 * TS, 0.012 * TS, -0.2, 10)
    e = pts[-1]; d.ellipse([e[0] - 0.02 * TS, e[1] - 0.036 * TS, e[0] + 0.016 * TS, e[1] + 0.036 * TS], fill=(120, 110, 96, 255)); d.ellipse([e[0] - 0.01 * TS, e[1] - 0.02 * TS, e[0] + 0.008 * TS, e[1] + 0.02 * TS], fill=(84, 74, 62, 255))
    return bedded(im, gy, seed + 3, 0.3, 0.06), gy


def fallen_frond(seed):
    """a dead frond where it fell: the midrib lying along the sand, weathered grey-brown, its leaflets dry and folded
    back along it toward the tip, some crumpled, the far ones sanded over"""
    rng = np.random.default_rng(seed); W, H = int(3.4 * TS), int(0.8 * TS); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); gy = H - int(0.2 * TS)
    n = 60; pts = [np.array([0.2 * TS + 2.9 * TS * m / n, gy - (0.012 + 0.06 * math.sin(m / n * math.pi) ** 1.5 + 0.01 * math.sin(m * 0.7)) * TS]) for m in range(n + 1)]
    def blades(front):
        for j in range(54):
            u = 0.12 + (j + rng.random()) / 54 * 0.86; m = min(n - 1, int(u * n)); p = pts[m]
            if rng.random() < 0.2: continue
            ln = (0.2 + 0.5 * math.sin(math.pi * u) ** 0.7) * TS * (0.55 + rng.random() * 0.6)
            aa = (0.16 + rng.random() * 0.42) * (1 if front else -1) * (0.55 if not front else 1); sag = (0.5 + rng.random() * 0.9) * (1 if front else 0.3)
            q = [p.copy()]; th = aa
            for s2 in range(7): th += sag / 7 * (1 if front else -0.3) + 0.05 * rng.normal(); q.append(q[-1] + np.array([math.cos(th), math.sin(th)]) * ln / 7)
            q = [np.array([x[0], min(x[1], gy + 0.03 * TS)]) for x in q]
            c = jit(mix((96, 82, 62), (150, 134, 106), rng.random() ** 1.3), rng, 0.1); c = mix(c, (58, 48, 38), 0.45) if not front else c
            w0 = (0.014 + rng.random() * 0.008) * TS; Lp, Rp = [], []
            for k2, x in enumerate(q):
                v = k2 / 7; w = w0 * min(1, v / 0.15 + 0.4) * (1 - v) ** 0.5; dd = q[min(k2 + 1, 7)] - q[max(k2 - 1, 0)]; dd /= (np.linalg.norm(dd) + 1e-6); nn = np.array([-dd[1], dd[0]])
                Lp.append(tuple(x + nn * w)); Rp.append(tuple(x - nn * w))
            d.polygon(Lp + Rp[::-1], fill=c + (255,))
            if front: d.polygon(Rp[:6] + [tuple(x) for x in q[:6]][::-1], fill=mix(c, (196, 184, 158), 0.35) + (255,))
    blades(False)
    for m in range(n): w = (0.042 * (1 - m / n) ** 0.8 + 0.01) * TS; d.line([tuple(pts[m]), tuple(pts[m + 1])], fill=(98, 84, 64, 255), width=max(2, int(w * 2)))
    for m in range(n): w = (0.042 * (1 - m / n) ** 0.8 + 0.01) * TS; d.line([tuple(pts[m] - np.array([0, w * 0.5])), tuple(pts[m + 1] - np.array([0, w * 0.5]))], fill=(158, 144, 116, 255), width=max(1, int(w * 0.5)))
    b = pts[0]; d.polygon([(b[0] - 0.14 * TS, b[1] - 0.06 * TS), (b[0] + 0.34 * TS, b[1] - 0.04 * TS), (b[0] + 0.34 * TS, b[1] + 0.035 * TS), (b[0] - 0.12 * TS, b[1] + 0.075 * TS)], fill=(112, 98, 76, 255))
    d.line([(b[0] - 0.14 * TS, b[1] - 0.06 * TS), (b[0] + 0.34 * TS, b[1] - 0.04 * TS)], fill=(166, 152, 124, 255), width=max(1, SS))
    blades(True)
    return bedded(im, gy, seed + 3, 0.25, 0.045), gy


def shell(seed, kind):
    rng = np.random.default_rng(seed); W, H = int(0.5 * TS), int(0.4 * TS); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); gy = H - int(0.16 * TS); cx = W // 2
    if kind == 'cockle':                                       # half a cockle, hollow side down: a ribbed fan
        r = 0.055 * TS; hx, hy = cx, gy - 0.004 * TS; pts = [(hx + math.cos(t) * r * 1.15, hy - abs(math.sin(t)) * r * 0.95) for t in np.linspace(math.pi, 0, 24)]
        d.polygon(pts + [(hx, hy + r * 0.15)], fill=(196, 186, 170, 255))
        for k in range(11): t = math.pi * (k + 0.5) / 11; d.line([(hx, hy), (hx + math.cos(t) * r * 1.1, hy - abs(math.sin(t)) * r * 0.9)], fill=((228, 222, 210, 255) if k % 2 else (150, 138, 122, 255)), width=max(1, SS // 2))
        d.arc([hx - r * 0.8, hy - r * 0.62, hx + r * 0.8, hy + r * 0.62], 190, 350, fill=(160, 140, 124, 200), width=1)
    elif kind == 'whelk':                                      # a worn spire, its lip broken, the columella showing
        L = 0.1 * TS; pts = []
        for t in np.linspace(0, 1, 30): w = L * 0.36 * math.sin(math.pi * min(1, t * 1.25)) ** 0.8 * (1 - 0.3 * t); pts.append((cx - L / 2 + L * t, gy - L * 0.2 - w))
        pts2 = [(x, 2 * (gy - L * 0.2) - y) for x, y in pts][::-1]
        d.polygon(pts + pts2, fill=(178, 164, 144, 255)); d.polygon([(x, y + L * 0.06) for x, y in pts] + [(x, gy - L * 0.2) for x, y in pts][::-1], fill=(214, 204, 188, 255))
        for k in range(5): t = 0.16 + k * 0.15; x = cx - L / 2 + L * t; w = L * 0.36 * math.sin(math.pi * min(1, t * 1.25)) ** 0.8; d.arc([x - L * 0.07, gy - L * 0.2 - w, x + L * 0.07, gy - L * 0.2 + w], 280, 80, fill=(120, 106, 90, 255), width=max(1, SS // 2))
        d.polygon([(cx - L * 0.38, gy - L * 0.24), (cx - L * 0.1, gy - L * 0.3), (cx - L * 0.06, gy - L * 0.08), (cx - L * 0.36, gy - L * 0.1)], fill=(70, 58, 48, 255))
    else:                                                      # a flat pale fragment, edge-on
        r = 0.05 * TS; d.polygon([(cx - r, gy), (cx - r * 0.5, gy - r * 0.34), (cx + r * 0.6, gy - r * 0.42), (cx + r * 1.1, gy - r * 0.05), (cx + r * 0.9, gy + r * 0.1)], fill=(222, 216, 204, 255)); d.line([(cx - r * 0.5, gy - r * 0.34), (cx + r * 0.6, gy - r * 0.42)], fill=(246, 242, 232, 255), width=max(1, SS // 2))
    return bedded(im, gy, seed + 3, 0.1, 0.012), gy


def wrack(seed):
    """the tide's line: dry weed in a dark tangle, a few bleached stems, a feather's shaft, half sanded over"""
    rng = np.random.default_rng(seed); W, H = int(1.5 * TS), int(0.5 * TS); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); gy = H - int(0.2 * TS)
    for k in range(150):
        x = W / 2 + rng.normal() * 0.3 * TS; y = gy - abs(rng.normal()) * 0.035 * TS * (1 - min(1, abs(x - W / 2) / (0.6 * TS))) - 0.004 * TS; ln = (0.04 + rng.random() * 0.14) * TS; aa = rng.normal() * 0.35; curl = rng.normal() * 1.4
        q = [np.array([x, y])]; th = aa
        for m in range(5): th += curl / 5; q.append(q[-1] + np.array([math.cos(th), math.sin(th) * 0.5]) * ln / 5)
        c = jit(mix((46, 40, 30), (92, 78, 52), rng.random() ** 2), rng, 0.2) if rng.random() < 0.88 else jit((176, 166, 140), rng, 0.1)
        d.line([tuple(p) for p in q], fill=c + (255,), width=max(1, int((0.006 + rng.random() * 0.012) * TS)), joint='curve')
    return bedded(im, gy, seed + 3, 0.2, 0.02), gy


def things():
    made = [('nut', *husk_nut(801, barnacles=True)), ('sprout', *husk_nut(802, sprout=True)), ('wood', *driftwood(803)), ('frond', *fallen_frond(804)),
            ('cockle', *shell(805, 'cockle')), ('whelk', *shell(806, 'whelk')), ('chip', *shell(807, 'chip')), ('wrack', *wrack(808)), ('wrack2', *wrack(809)), ('nut2', *husk_nut(810))]
    AW = 1024; x = y = rowh = 0; meta = {}; cells = []
    for name, im, gy in made:
        bb = im.getbbox(); bb = (bb[0] // SS * SS, bb[1] // SS * SS, min(im.size[0], (bb[2] // SS + 1) * SS), min(im.size[1], (bb[3] // SS + 1) * SS))
        out = finish(im.crop(bb), hash(name) % 1000, 0.045, 0.05); w, h = out.size
        if x + w + 2 > AW: x = 0; y += rowh + 2; rowh = 0
        cells.append((out, x, y)); meta[name] = dict(x=x, y=y, w=w, h=h, gy=round((gy - bb[1]) / SS, 1)); x += w + 2; rowh = max(rowh, h)
    atlas = Image.new('RGBA', (AW, y + rowh), (0, 0, 0, 0))
    for im, cx, cy in cells: atlas.paste(im, (cx, cy))
    bb = atlas.getbbox(); atlas = atlas.crop((0, 0, bb[2], bb[3])); atlas.save(f'{OUT}/things.png', optimize=True)
    json.dump(dict(ppm=TP, things=meta), open(f'{OUT}/things.json', 'w'))
    print('things', atlas.size, list(meta))


if __name__ == '__main__':
    which = sys.argv[2] if len(sys.argv) > 2 else 'all'
    if which in ('all', 'palm'): palm()
    if which in ('all', 'sand'): sand()
    if which in ('all', 'things'): things()
