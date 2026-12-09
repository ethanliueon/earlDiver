# (9.20.0) The tank room's catch bag as a real net bag, baked once (the pass's step 4; owner: "really put some detail
# and effort" into the two rooms). It was a bright green filled outline with straight lines ruled across it.
# A surface of revolution whose outline is the one tankroom.js drawBag clips the catch to (so the fish still sit inside):
# knotted diamond mesh in the cast net's hemp twine (tools/bake_castnet.py), each knot a little off true (a regular mesh
# reads as a machine's moire), the far side's mesh dim behind the catch and the near side's over it, lit from the room's
# lamp above, the neck gathered by a tarred drawstring wound twice with its two tails hanging, a galvanised ring for the
# hook. Five sizes, as the bag grows with what it holds (bagH = 84 + 22 n, n to 4).
# Out: assets/ui/tank/bag{n}_back.png, bag{n}_front.png at 3 px per CSS px, drawn at the bag's place (hook x - 8, y + 8)
# with their origin OX, OY (the canvas's neck point). Reference looks: mesh catch bags and keep nets of knotted twine.
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'assets/ui/tank'; os.makedirs(OUT, exist_ok=True)
SC = 3; SS = 3                      # 3 px per CSS px in the file, drawn at 3x again and reduced
BW = 136; CW, CH = 200, 236; OX, OY = 100, 22   # the canvas in CSS px, the neck point in it
TW = (182, 168, 132)                 # the twine: hemp, as the cast net's
rng = np.random.default_rng(920)

def bez(p0, p1, p2, s): return ((1 - s) ** 2) * p0 + 2 * (1 - s) * s * p1 + s * s * p2

def profile(bh):
    # the right half of drawBag's outline: (8,0) -> ctrl (0.62bw, 0.35bh) -> (0.34bw, bh) -> ctrl (0, bh+16) -> (0, bh+16)
    a = [bez(np.array([8.0, 0]), np.array([BW * 0.62, bh * 0.35]), np.array([BW * 0.34, bh]), s) for s in np.linspace(0, 1, 60)]
    b = [bez(np.array([BW * 0.34, bh]), np.array([BW * 0.17, bh + 14]), np.array([0.0, bh + 16]), s) for s in np.linspace(0, 1, 30)[1:]]
    P = np.array(a + b)
    seg = np.hypot(np.diff(P[:, 0]), np.diff(P[:, 1])); s = np.concatenate([[0], np.cumsum(seg)])
    return P, s

def at(P, s, q):  # radius and y at arc length q
    r = np.interp(q, s, P[:, 0]); y = np.interp(q, s, P[:, 1]); return r * 0.94, y

def bake(n):
    bh = 84 + 22 * n; P, s = profile(bh); S = s[-1]
    W, H = CW * SC * SS, CH * SC * SS; k = SC * SS
    back = Image.new('RGBA', (W, H), (0, 0, 0, 0)); front = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    db, df = ImageDraw.Draw(back), ImageDraw.Draw(front)
    # the bag's inside: a dim see-through dark behind the catch, so the catch reads as in the bag, not on the wall
    poly = []
    for q in np.linspace(0, S, 80): r, y = at(P, s, q); poly.append(((OX + r) * k, (OY + y) * k))
    for q in np.linspace(S, 0, 80): r, y = at(P, s, q); poly.append(((OX - r) * k, (OY + y) * k))
    inside = Image.new('L', (W, H), 0); ImageDraw.Draw(inside).polygon(poly, fill=150); inside = inside.filter(ImageFilter.GaussianBlur(6 * k))
    shade = Image.new('RGBA', (W, H), (8, 10, 9, 255)); shade.putalpha(inside); back.alpha_composite(shade)
    NU = 16; M = 16.0                                  # meshes round, a mesh's length down the bag (CSS px)
    D = 2 * math.pi / NU
    jit = {}
    def node(i, kk):
        key = (i, kk)
        if key not in jit: jit[key] = (rng.normal(0, 0.07) * D, rng.normal(0, 0.9))
        return jit[key]
    def pt(theta, q, dq=0.0):
        r, y = at(P, s, q); y = y + dq
        x = r * math.sin(theta); z = r * math.cos(theta)
        return x, y + z * 0.10, z, r
    kmax = int(S / (M / 2)) + 1
    def strand(fam, i):
        pts = []
        for kk in range(0, kmax + 1):
            q = min(S, kk * M / 2)
            th = (i + fam * kk / 2) * D                  # family +1 or -1: the diamonds
            jth, jq = node(int(round(2 * (i + fam * kk / 2))) % (2 * NU), kk)   # the same knot for both strands through it
            pts.append((th + jth, q + jq))
        return pts
    def draw_seg(a, b, front_pass):
        (t0, q0), (t1, q1) = a, b
        for j in range(6):
            u0, u1 = j / 6, (j + 1) / 6
            ta, qa = t0 + (t1 - t0) * u0, q0 + (q1 - q0) * u0; tb, qb = t0 + (t1 - t0) * u1, q0 + (q1 - q0) * u1
            xa, ya, za, ra = pt(ta, qa); xb, yb, zb, rb = pt(tb, qb)
            zf = (za + zb) / 2; isf = zf >= 0
            if isf != front_pass: continue
            nrm = (zf / max(1e-3, (ra + rb) / 2))         # -1 far .. 1 near
            light = 0.62 + 0.3 * max(0, nrm) - 0.28 * ((ya + yb) / 2 / (bh + 16))
            if not isf: light *= 0.42
            c = tuple(int(max(0, min(255, v * light))) for v in TW) + (int(235 if isf else 170),)
            w = (1.15 if isf else 0.95) * k
            (df if isf else db).line([((OX + xa) * k, (OY + ya) * k), ((OX + xb) * k, (OY + yb) * k)], fill=c, width=int(round(w)))
    for front_pass in (False, True):
        for fam in (1, -1):
            for i in range(NU):
                st = strand(fam, i)
                for a, b in zip(st, st[1:]): draw_seg(a, b, front_pass)
        # the knots, where two strands cross: a small dark-cored lump
        for kk in range(1, kmax + 1):
            q = min(S, kk * M / 2)
            for i in range(NU):
                ni = (2 * i + (kk % 2)) % (2 * NU); jth, jq = node(ni, kk); th = ni / 2 * D + jth
                x, y, z, r = pt(th, min(S, q + jq))
                if (z >= 0) != front_pass or r < 6: continue
                nrm = z / max(1e-3, r); light = 0.58 + 0.32 * max(0, nrm) - 0.25 * (y / (bh + 16)); light *= 1 if front_pass else 0.42
                rr = (1.7 if front_pass else 1.3) * k; cx, cy = (OX + x) * k, (OY + y) * k
                d = df if front_pass else db
                d.ellipse([cx - rr, cy - rr * 0.8, cx + rr, cy + rr * 0.8], fill=tuple(int(v * light * 0.8) for v in TW) + (240,))
                d.ellipse([cx - rr * 0.5, cy - rr * 0.6, cx + rr * 0.2, cy - rr * 0.05], fill=tuple(int(min(255, v * light * 1.15)) for v in TW) + (200,))
    # the neck: the mesh gathered into folds, a tarred drawstring wound twice round it, its two tails hanging
    tar = (46, 38, 30)
    for j in range(2):
        yy = (OY + 4 + j * 4.2) * k; hw = (13 - j) * k
        df.ellipse([OX * k - hw, yy - 2.6 * k, OX * k + hw, yy + 2.6 * k], outline=tar + (255,), width=int(2.6 * k))
        df.arc([OX * k - hw, yy - 2.6 * k, OX * k + hw, yy + 2.6 * k], 200, 330, fill=(96, 82, 64, 255), width=int(0.9 * k))
    for sgn in (-1, 1):
        x0 = OX + sgn * 6; x0 = OX + sgn * 12; pts = [(x0, OY + 6), (x0 + sgn * 3, OY + 12), (x0 + sgn * 3.5, OY + 18), (x0 + sgn * 5, OY + 22)]   # off the knot to each side
        df.line([(px * k, py * k) for px, py in pts], fill=tar + (255,), width=int(2.2 * k), joint='curve')
        ex, ey = pts[-1]; df.ellipse([(ex - 1.8) * k, (ey - 1) * k, (ex + 1.8) * k, (ey + 2.4) * k], fill=(70, 60, 48, 255))   # the frayed end
    for f in range(7):   # the gathered folds above the string
        fx = OX - 9 + f * 3; df.line([(fx * k, (OY - 1) * k), ((fx + rng.normal(0, 0.6)) * k, (OY + 3) * k)], fill=tuple(int(v * 0.75) for v in TW) + (255,), width=int(1.2 * k))
    # the galvanised ring the hook goes through
    rcx, rcy, rr = OX * k, (OY - 6) * k, 6.5 * k
    df.ellipse([rcx - rr, rcy - rr, rcx + rr, rcy + rr], outline=(70, 72, 70, 255), width=int(2.6 * k))
    df.arc([rcx - rr, rcy - rr, rcx + rr, rcy + rr], 190, 300, fill=(176, 178, 172, 255), width=int(1.2 * k))
    for im, nm in ((back, 'back'), (front, 'front')):
        im = im.resize((CW * SC, CH * SC), Image.LANCZOS)
        im.save(f'{OUT}/bag{n}_{nm}.png', optimize=True)

if __name__ == '__main__':
    for n in range(5): bake(n)
    print('catch bags baked', OX, OY)
