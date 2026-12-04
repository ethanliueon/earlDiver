# (9.7.0, owner: "design your own ornamentation sheet... so I can see your work or use it to prompt GPT"; the motif is
# his: "kelp roots, barnacles, rope work, coral", all combined) The panel kit's ornament, modelled and baked: every piece
# is built as a height field from real shapes (a bevelled steel bar, three-strand tarred rope wound round it, barnacles
# as cones of plates with their crater and slit, a kelp holdfast's branching roots gripping the bar and climbing over
# each other, cold-water coral growing from a corner), then lit from above and toward the viewer (no fixed side: the
# owner, 9.7), with crevices shaded and each part casting a short shadow on what it lies over.
# References looked at: kelp holdfasts (Macrocystis, Laminaria haptera: forked, finger-thick, gripping and overlapping),
# acorn barnacles (Semibalanus: six wall plates, a crater, the two-part lid), three-strand laid rope, Lophelia and
# Primnoa (branching cold-water corals with knobbed polyps).
# Each one: one job (owner's motifs, Claude's split): the steel bar is the frame, rope lashes it at intervals, the
# holdfast grips the corners, barnacles sit at the corners and joints, coral grows only on the legendary corner.
# Out: assets/ui/orn/*.png at 4x (corner_l 256, corner_m 160, corner_s 96, edge 512x64, joint, tab_l/tab_r, plates,
# close, slot), and docs/v9_record/mine_ornament_sheet.png (the sheet, for the owner).
# Usage: python3 tools/bake_ornament.py
import numpy as np
from PIL import Image
from scipy import ndimage

OUT = 'assets/ui/orn/'
SS = 2                                   # drawn at twice the size, then brought down
rng = np.random.default_rng(97)
STEEL, ROPE, BARN, BARNIN, ROOT, CORAL, BOSS, RIVET, RED, GREY, WELL = range(1, 12)
COL = {STEEL: (0.38, 0.365, 0.34), ROPE: (0.22, 0.17, 0.12), BARN: (0.47, 0.46, 0.42), BARNIN: (0.17, 0.16, 0.15),
       ROOT: (0.30, 0.24, 0.15), CORAL: (0.6, 0.54, 0.52), BOSS: (0.40, 0.385, 0.36), RIVET: (0.52, 0.50, 0.47),
       RED: (0.20, 0.045, 0.042), GREY: (0.15, 0.15, 0.155), WELL: (0.05, 0.06, 0.08)}
SPEC = {STEEL: 0.22, BOSS: 0.2, RIVET: 0.35, RED: 0.08, GREY: 0.08, WELL: 0.0, BARN: 0.05, CORAL: 0.06, ROPE: 0.02, ROOT: 0.06, BARNIN: 0.0}


class Piece:
    def __init__(self, w, h):
        self.W, self.H = w * SS, h * SS
        self.h = np.zeros((self.H, self.W)); self.m = np.zeros((self.H, self.W), int)
        self.yy, self.xx = np.mgrid[0:self.H, 0:self.W].astype(float)

    # --- the base shapes (they set the height: max) ---
    def bar(self, x0, y0, x1, y1, hgt=10, mat=STEEL, r=3):
        """a bevelled bar between two points (in piece pixels), its width the distance across"""
        x0, y0, x1, y1 = [v * SS for v in (x0, y0, x1, y1)]
        w = (y1 - y0) if (x1 - x0) > (y1 - y0) else (x1 - x0)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; hx, hy = (x1 - x0) / 2, (y1 - y0) / 2
        qx, qy = np.abs(self.xx - cx) - hx + r * SS, np.abs(self.yy - cy) - hy + r * SS
        d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r * SS   # rounded box
        across = np.clip(-d / (w * 0.5), 0, 1)
        prof = hgt * SS * np.clip(across / 0.32, 0, 1) ** 0.9                  # a chamfer up to a flat face
        prof = prof - hgt * SS * 0.22 * np.exp(-((across - 0.72) / 0.05) ** 2)  # a cut line along the face
        prof = prof * (1 + 0.04 * ndimage.gaussian_filter(rng.standard_normal(self.h.shape), 2 * SS)) * (d < 0)
        win = prof > self.h; self.h[win] = prof[win]; self.m[win & (d < 0)] = mat

    def plate(self, x0, y0, x1, y1, hgt=6, mat=RED, rim=STEEL, rw=5, r=6):
        """a flat plate (a button's board) sunk inside a bevelled rim"""
        self.bar(x0, y0, x1, y1, hgt=hgt + 3, mat=rim, r=r)
        X0, Y0, X1, Y1 = [v * SS for v in (x0 + rw, y0 + rw, x1 - rw, y1 - rw)]
        cx, cy, hx, hy = (X0 + X1) / 2, (Y0 + Y1) / 2, (X1 - X0) / 2, (Y1 - Y0) / 2
        qx, qy = np.abs(self.xx - cx) - hx + 3 * SS, np.abs(self.yy - cy) - hy + 3 * SS
        d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - 3 * SS
        inside = d < 0
        self.h[inside] = hgt * SS * 0.55 + 0.6 * SS * ndimage.gaussian_filter(rng.standard_normal(self.h.shape), 3 * SS)[inside]
        self.m[inside] = mat
        # (the board's own light: brighter toward its middle, as VFO's red plates are)
        cxn, cyn = np.abs(self.xx - cx) / (hx + 1), np.abs(self.yy - cy) / (hy + 1)
        self.glow = getattr(self, 'glow', np.zeros_like(self.h)); self.glow[inside] = np.clip(1 - np.maximum(cxn, cyn * 0.9) ** 2, 0, 1)[inside]

    def shape(self, mask, hgt=8, bevel=5, mat=STEEL, glow=False, over=False):
        """any outline (a boolean mask at piece pixels x SS), raised with a bevel of its own"""
        d = ndimage.distance_transform_edt(mask)
        prof = hgt * SS * np.clip(d / (bevel * SS), 0, 1) ** 0.8
        win = mask & ((prof >= self.h) | over); self.h[win] = prof[win]; self.m[win] = mat
        if glow:
            self.glow = getattr(self, 'glow', np.zeros_like(self.h))
            g = np.clip(d / (d.max() + 1e-6), 0, 1); self.glow[mask] = np.maximum(self.glow[mask], g[mask])

    def poly(self, pts):
        from PIL import ImageDraw
        im = Image.new('L', (self.W, self.H), 0); ImageDraw.Draw(im).polygon([(x * SS, y * SS) for x, y in pts], fill=255)
        return np.asarray(im) > 127

    # --- what lies on top (it adds to the height under it, so it rides over what is there) ---
    def stack(self, prof, mat, thr=0.15):
        on = prof > thr * SS
        self.h[on] = self.h[on] + prof[on]; self.m[on] = mat

    def tube(self, pts, r0, r1, mat, twist=0.0, knob=0.0, flat=False):
        """a tapering tube along a polyline (piece pixels); twist > 0 lays three strands round it (rope); knob > 0
        raises small polyps along it (coral)"""
        P = np.zeros_like(self.h); pts = np.array(pts, float) * SS; n = len(pts)
        L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]); tot = L[-1] or 1
        for i in range(n - 1):
            (ax, ay), (bx, by) = pts[i], pts[i + 1]
            ra, rb = (r0 + (r1 - r0) * L[i] / tot) * SS, (r0 + (r1 - r0) * L[i + 1] / tot) * SS
            pad = max(ra, rb) * 1.6 + 2
            x0, x1 = int(max(0, min(ax, bx) - pad)), int(min(self.W, max(ax, bx) + pad + 1))
            y0, y1 = int(max(0, min(ay, by) - pad)), int(min(self.H, max(ay, by) + pad + 1))
            if x1 <= x0 or y1 <= y0: continue
            X, Y = self.xx[y0:y1, x0:x1], self.yy[y0:y1, x0:x1]
            dx, dy = bx - ax, by - ay; ll = dx * dx + dy * dy or 1
            t = np.clip(((X - ax) * dx + (Y - ay) * dy) / ll, 0, 1)
            px, py = ax + t * dx, ay + t * dy; d = np.hypot(X - px, Y - py); r = ra + (rb - ra) * t
            s = (L[i] + t * (L[i + 1] - L[i]))
            if twist:   # three strands: the tube's cross-section lumpy, the lumps marching along it on a slant
                nx, ny = -dy / np.sqrt(ll), dx / np.sqrt(ll); side = (X - px) * nx + (Y - py) * ny
                ph = 2 * np.pi * (s / (twist * SS) + side / (r * 2.2 + 1e-6) * 0.5)
                r = r * (0.86 + 0.14 * np.abs(np.sin(ph * 1.5)))
            prof = np.sqrt(np.clip(r * r - d * d, 0, None))
            if flat:   # a forged strip: a flat face with chamfered edges and a cut line along it, not a round pipe
                u = np.clip(d / (r + 1e-6), 0, 1)
                prof = r * 0.75 * np.clip((1 - u) / 0.3, 0, 1) ** 0.8 * (u < 1)
                prof = prof - r * 0.16 * np.exp(-((u - 0.45) / 0.07) ** 2) * (u < 1)
            if mat == ROOT:   # a holdfast's root is flattened where it grips, lumpy and fibrous along its length
                nx, ny = -dy / np.sqrt(ll), dx / np.sqrt(ll); side = (X - px) * nx + (Y - py) * ny
                prof = prof * 0.7 * (1 + 0.16 * np.sin(s / (2.3 * SS) + side / (r + 1e-6) * 2.0) + 0.1 * np.sin(s / (7 * SS)))
                prof = prof - 0.12 * r * (np.abs(np.sin(side / (r + 1e-6) * 4.5)) ** 6)
            if twist:
                nx, ny = -dy / np.sqrt(ll), dx / np.sqrt(ll); side = (X - px) * nx + (Y - py) * ny
                ph = 2 * np.pi * (s / (twist * SS) * 3 + side / (r + 1e-6) * 0.9)
                prof = prof - r * 0.35 * np.abs(np.cos(ph)) ** 10 * (d < r)        # the dark lay between strands
            if knob:
                k = np.clip(np.sin(s / (knob * SS) * 2 * np.pi) ** 8, 0, 1) * r * 0.7
                prof = prof + k * (d < r)
            P[y0:y1, x0:x1] = np.maximum(P[y0:y1, x0:x1], prof)
        self.stack(P, mat)

    def barnacle(self, cx, cy, R, hgt=None):
        """an acorn barnacle: a rough cone of wall plates on a wide scalloped foot, a small diamond opening on top"""
        cx, cy, R = cx * SS, cy * SS, R * SS; hgt = (hgt or R / SS * 1.0) * SS
        X, Y = self.xx - cx, self.yy - cy; r = np.hypot(X, Y); a = np.arctan2(Y, X) + rng.random() * 6.28
        rough = ndimage.gaussian_filter(rng.standard_normal(self.h.shape), 0.9 * SS)
        R2 = R * (1 + 0.035 * np.cos(6 * a) + 0.07 * np.sin(2 * a + 1) + 0.06 * rough)
        u = r / R2
        wall = hgt * np.clip((1 - u) / 0.7, 0, 1) ** 0.75 * (1 + 0.05 * np.cos(14 * a) + 0.04 * rough)
        ang = 0.6 + rng.random()
        dia = (np.abs(X * np.cos(ang) + Y * np.sin(ang)) / (R * 0.30) + np.abs(-X * np.sin(ang) + Y * np.cos(ang)) / (R * 0.16)) < 1
        prof = np.where(dia, wall * 0.62, wall) * (u < 1)
        self.stack(prof, BARN, thr=0.3)
        self.m[dia & (prof > 0.3 * SS)] = BARNIN

    def rivet(self, cx, cy, R=3.5):
        cx, cy, R = cx * SS, cy * SS, R * SS; d = np.hypot(self.xx - cx, self.yy - cy)
        self.stack(np.sqrt(np.clip(R * R - d * d, 0, None)) * 0.8, RIVET)

    def boss(self, cx, cy, s, hgt=13):
        """a square steel boss plate where two bars meet, its edges bevelled, four rivets"""
        self.bar(cx - s, cy - s, cx + s, cy + s, hgt=hgt, mat=BOSS, r=s * 0.35)
        for ox, oy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): self.rivet(cx + ox * s * 0.62, cy + oy * s * 0.62, s * 0.13)

    def lash(self, cx, cy, across, along, turns=4, r=3.2, vertical=False):
        """a rope whipping round a bar: turns of rope crossing it on a slant, side by side"""
        for k in range(turns):
            off = (k - (turns - 1) / 2) * r * 2.05
            if vertical: pts = [(cx - across * 0.62, cy + off - r * 0.6), (cx + across * 0.62, cy + off + r * 0.6)]
            else: pts = [(cx + off - r * 0.6, cy - across * 0.62), (cx + off + r * 0.6, cy + across * 0.62)]
            seg = np.linspace(0, 1, 8)[:, None]; P0, P1 = np.array(pts[0]), np.array(pts[1])
            path = P0 + (P1 - P0) * seg
            self.tube(path, r, r, ROPE, twist=r * 2.6)

    def holdfast(self, cx, cy, reach, spread=(0, 90), n=7, r0=4.2, seed=1, grow=1.0):
        """a kelp holdfast: forked roots (haptera) out of one knot, gripping, crossing, curling at the tips"""
        g = np.random.default_rng(seed)
        def branch(x, y, ang, length, r, depth):
            pts = [(x, y)]; a = ang; seglen = 3.0
            steps = int(length / seglen); bend = g.normal(0, 0.035)
            for i in range(steps):
                a += bend + g.normal(0, 0.09); x += np.cos(a) * seglen; y += np.sin(a) * seglen; pts.append((x, y))
                if depth < 2 and i == int(steps * g.uniform(0.3, 0.55)):
                    branch(x, y, a + g.choice([-1, 1]) * g.uniform(0.35, 0.7), length * g.uniform(0.45, 0.65), r * 0.62, depth + 1)
            # the tip curls down to grip
            for _ in range(4): a += 0.35 * np.sign(bend or 1); x += np.cos(a) * 2; y += np.sin(a) * 2; pts.append((x, y))
            self.tube(pts, r, max(1.2, r * 0.55), ROOT)
        angs = np.linspace(np.radians(spread[0]), np.radians(spread[1]), n)
        for i, a in enumerate(angs):
            branch(cx, cy, a + g.normal(0, 0.08), reach * g.uniform(0.6, 1.0) * grow, r0 * g.uniform(0.8, 1.1), 0)
        d = np.hypot(self.xx - cx * SS, self.yy - cy * SS); R = r0 * 1.5 * SS   # the knot
        self.stack(np.sqrt(np.clip(R * R - d * d, 0, None)) * 0.9, ROOT)

    def coral(self, cx, cy, ang, length, seed=3):
        g = np.random.default_rng(seed)
        def grow(x, y, a, L, r, depth):
            pts = [(x, y)]; steps = int(L / 3)
            for i in range(steps):
                a += g.normal(0, 0.1); x += np.cos(a) * 3; y += np.sin(a) * 3; pts.append((x, y))
                if depth < 3 and i in (int(steps * 0.4), int(steps * 0.75)):
                    grow(x, y, a + g.choice([-1, 1]) * g.uniform(0.4, 0.9), L * 0.55, r * 0.72, depth + 1)
            self.tube(pts, r, r * 0.6, CORAL, knob=3.6)
            dd = np.hypot(self.xx - x * SS, self.yy - y * SS); R = r * 1.5 * SS   # a polyp at the tip
            self.stack(np.sqrt(np.clip(R * R - dd * dd, 0, None)), CORAL)
        for k in range(3): grow(cx, cy, ang + (k - 1) * 0.55, length * (1 - abs(k - 1) * 0.25), 3.0, 0)

    # --- light it ---
    def render(self):
        h = ndimage.gaussian_filter(self.h, 0.6 * SS)
        gy, gx = np.gradient(h)
        nx, ny, nz = -gx * 1.1, -gy * 1.1, np.ones_like(h); n = np.sqrt(nx * nx + ny * ny + 1); nx, ny, nz = nx / n, ny / n, nz / n
        L = np.array([0.0, -0.62, 0.78]); L /= np.linalg.norm(L)                 # from above, toward the viewer
        dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
        H = (2 * dif * nz - L[2]); spec = np.clip(H, 0, 1) ** 24
        cav = ndimage.gaussian_filter(h, 4 * SS) - h; ao = np.clip(1 - np.clip(cav, 0, None) / (4.5 * SS), 0.25, 1)
        sh = np.zeros_like(h)                                                    # each part's shadow below it
        for k in range(1, 6):
            sh = np.maximum(sh, np.clip((np.roll(h, k * SS, axis=0) - h - k * SS * 0.8) / (4 * SS), 0, 1))
        col = np.zeros(h.shape + (3,)); sp = np.zeros(h.shape)
        for mid, c in COL.items():
            msk = self.m == mid; col[msk] = c; sp[msk] = SPEC[mid]
        grain = ndimage.gaussian_filter(rng.standard_normal(h.shape), 0.8 * SS) * 0.06 + ndimage.gaussian_filter(rng.standard_normal(h.shape), 6 * SS) * 0.08
        col = col * (1 + grain[..., None])
        # (9.7.0, owner: "the steel is too clean... more microdetails") pits, scratches, salt and rust runs
        steel0 = np.isin(self.m, [STEEL, BOSS, RIVET])
        g2 = np.random.default_rng(int(self.W * 7 + self.H))
        pits = (g2.random(h.shape) > 0.9965) & steel0
        pitd = ndimage.gaussian_filter(pits.astype(float), 0.7 * SS) * 9
        scr = np.zeros(h.shape)
        from PIL import ImageDraw as _D
        sim = Image.new('L', (self.W, self.H), 0); sd = _D.Draw(sim)
        for _ in range(int(self.W * self.H / (9000 * SS * SS))):
            x, y = g2.random() * self.W, g2.random() * self.H; a = g2.normal(0, 0.35) + (0 if g2.random() < 0.6 else 1.57); L = g2.uniform(4, 16) * SS
            sd.line([(x, y), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=int(g2.uniform(60, 160)), width=1)
        scr = np.asarray(sim) / 255.0 * steel0
        salt = np.clip(cav / (2.5 * SS), 0, 1) * np.clip(ndimage.gaussian_filter(g2.random(h.shape), 0.8 * SS) * 4 - 1.7, 0, 1)
        src = np.isin(self.m, [ROPE, RIVET, BARN, ROOT]).astype(float)
        run = src.copy()
        for k in range(1, 18):                                  # rust weeping down from rope, rivets, roots, barnacles
            run = np.maximum(run, np.roll(src, k * SS, axis=0) * (1 - k / 18) * (ndimage.gaussian_filter(g2.random(h.shape), 2 * SS) > 0.5))
        run = ndimage.gaussian_filter(run, 0.8 * SS) * steel0
        col = col * (1 - 0.55 * pitd[..., None]) * (1 - 0.18 * scr[..., None])
        col = col + np.array([0.12, 0.12, 0.11]) * scr[..., None] * 0.6
        col = col * (1 - run[..., None] * 0.45) + np.array([0.30, 0.15, 0.07]) * run[..., None] * 0.45
        col = col * (1 - salt[..., None] * 0.5) + np.array([0.62, 0.62, 0.58]) * salt[..., None] * 0.5
        # wear: steel rubbed bright on its ridges, rust in the crevices round the roots and barnacles
        steel = np.isin(self.m, [STEEL, BOSS])
        ridge = np.clip(-ndimage.laplace(ndimage.gaussian_filter(h, SS)) * 0.6, 0, 1)
        col[steel] = col[steel] * (1 - ridge[steel, None] * 0.0) + np.array([0.55, 0.53, 0.49]) * ridge[steel, None] * 0.6
        rustk = np.clip(cav / (4 * SS), 0, 1) * steel * np.clip(ndimage.gaussian_filter(rng.random(h.shape), 3 * SS) * 3 - 1.2, 0, 1)
        col = col * (1 - rustk[..., None] * 0.6) + np.array([0.33, 0.18, 0.1]) * rustk[..., None] * 0.6
        lit = col * (0.22 + 1.0 * dif[..., None]) * ao[..., None] * (1 - 0.45 * sh[..., None]) + spec[..., None] * sp[..., None]
        if hasattr(self, 'glow'):
            gl = self.glow * (self.m == RED); lit = lit + np.array([0.26, 0.035, 0.03]) * gl[..., None] ** 1.5
            gg = self.glow * (self.m == GREY); lit = lit + np.array([0.06, 0.06, 0.065]) * gg[..., None] ** 1.5
            gw = self.glow * (self.m == WELL); lit = lit + np.array([0.13, 0.135, 0.15]) * gw[..., None] ** 2.2
        a = np.clip(self.h / (0.6 * SS), 0, 1)
        img = np.dstack([np.clip(lit, 0, 1), a])
        im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA')
        return im.resize((self.W // SS, self.H // SS), Image.LANCZOS)


def corner(size, coral=False, seed=1):
    """the top-left corner: two frame strips meeting at a boss, a kelp holdfast gripping it, a cluster of barnacles;
    coral grows from it on the legendary"""
    s = size; P = Piece(s, s); bw = s * 0.095; o = s * 0.3   # (room outside the frame for what grows off it)
    P.bar(o, o, s, o + bw, hgt=9); P.bar(o, o, o + bw, s, hgt=9)
    bc = o + bw / 2; P.boss(bc, bc, bw * 1.5, hgt=11)
    big, small = s > 200, s < 120
    if not small:
        P.lash(s * 0.8, bc, bw * 1.2, 0, turns=3, r=max(1.5, s * 0.011))
        P.lash(bc, s * 0.8, bw * 1.2, 0, turns=3, r=max(1.5, s * 0.011), vertical=True)
    if coral: P.coral(bc - bw * 0.4, bc - bw * 0.4, np.radians(225), s * 0.3, seed=seed + 5)
    if big:
        P.holdfast(bc + bw * 0.5, bc + bw * 0.5, s * 0.2, spread=(-20, 110), n=11, r0=max(1.4, s * 0.016), seed=seed)
    elif not small:   # bold and few, so it reads when small
        P.holdfast(bc + bw * 0.5, bc + bw * 0.5, s * 0.17, spread=(-5, 95), n=4, r0=s * 0.03, seed=seed)
    g = np.random.default_rng(seed + 11)
    cl = ((0.36, 0.0, 0.045), (0.42, 0.012, 0.03), (0.465, -0.01, 0.02), (0.0, 0.38, 0.04), (0.012, 0.44, 0.026)) if big else \
         ((0.36, 0.0, 0.06), (0.43, 0.01, 0.04)) if not small else ((0.3, 0.0, 0.07),)
    for (fx, fy, fr) in cl:
        P.barnacle(o + s * fx + bw * 0.5 + g.normal(0, 0.6), o + s * fy + bw * 0.5 + g.normal(0, 0.6), s * fr)
    return P.render()


def edge(L=512, Hh=64):
    """a length of the frame's edge that repeats: the bar, one rope whipping in its middle, a stray barnacle"""
    P = Piece(L, Hh); bw = 256 * 0.095; y0 = (Hh - bw) / 2
    P.bar(-20, y0, L + 20, y0 + bw, hgt=9)
    P.lash(L * 0.5, Hh / 2, bw * 1.2, 0, turns=3, r=3.0)
    P.barnacle(L * 0.2, y0 + bw * 0.3, 5); P.barnacle(L * 0.215, y0 + bw * 0.7, 3.3)
    return P.render()


def joint(s=128):
    """where an inner divider meets the frame (a T), lashed, with a small holdfast"""
    P = Piece(s, s); bw = s * 0.22; c = s / 2
    P.bar(0, c - bw / 2, s, c + bw / 2); P.bar(c - bw / 2, c, c + bw / 2, s)
    P.boss(c, c, bw * 0.75, hgt=12)
    P.holdfast(c, c + bw * 0.4, s * 0.34, spread=(40, 140), n=3, r0=2.4, seed=7)
    P.barnacle(c + bw * 1.1, c - bw * 0.3, 4.5)
    return P.render()


def tab(w=256, h=96):
    """a title tab's end: the plate stepping down into a lashed knot"""
    P = Piece(w, h); P.plate(10, 18, w + 20, h - 18, hgt=6, mat=GREY, rim=STEEL, rw=6, r=10)
    P.lash(30, h / 2, h - 36, 8, turns=3, r=3.4, vertical=False)
    P.barnacle(20, 26, 5)
    return P.render()


def button(w=480, h=128, mat=RED, seed=2):
    P = Piece(w, h); P.plate(4, 6, w - 4, h - 6, hgt=7, mat=mat, rim=STEEL, rw=8, r=12)
    if mat == RED: P.barnacle(w - 34, 22, 6); P.barnacle(w - 50, 18, 3.8)
    return P.render()


def close(s=128):
    """the close mark: two steel bars crossed and lashed at the crossing"""
    P = Piece(s, s); c = s / 2
    for sgn in (1, -1):
        pts = [(c - s * 0.32, c - sgn * s * 0.32), (c + s * 0.32, c + sgn * s * 0.32)]
        P.tube(np.linspace(pts[0], pts[1], 12), s * 0.07, s * 0.07, STEEL)
    for k in range(3):
        off = (k - 1) * 6.4
        P.tube(np.linspace((c - 13 + off, c - 13 - off * 0.2), (c + 13 + off, c + 13 - off * 0.2), 6), 3.2, 3.2, ROPE, twist=8)
    return P.render()


def slot(s=160):
    """an empty slot: a square socket in a steel rim, a barnacle at one corner"""
    P = Piece(s, s); P.plate(6, 6, s - 6, s - 6, hgt=5, mat=GREY, rim=STEEL, rw=9, r=10)
    P.barnacle(s - 22, s - 22, 6); P.barnacle(s - 36, s - 16, 3.5)
    return P.render()


def divider(L=512, Hh=64):
    """an inner line across a card: the frame's own forged strip, each end curling into a small scroll (as the corners)"""
    P = Piece(L, Hh); c = Hh / 2; g = np.random.default_rng(5)
    pts = [(x, c + ndimage.gaussian_filter1d(g.normal(0, 1, 1), 1)[0] * 0) for x in np.linspace(34, L - 34, 60)]
    P.tube(pts, 4.5, 4.5, STEEL, flat=True)
    scroll(P, 36, c, np.pi * 0.85, 10, 1.1, 3.2, hand=1); scroll(P, 36, c, -np.pi * 0.85, 10, 1.1, 3.2, hand=-1)
    scroll(P, L - 36, c, np.pi * 0.15, 10, 1.1, 3.2, hand=-1); scroll(P, L - 36, c, -np.pi * 0.15, 10, 1.1, 3.2, hand=1)
    P.barnacle(62, c - 3, 5); P.barnacle(L - 70, c + 2, 4.2)
    return P.render()


def tabtop(w=360, h=96, mat=RED):
    """a tab standing on a panel's top edge (or hanging under a divider when flipped): sloped sides, a rim"""
    P = Piece(w, h); outer = P.poly([(26, 6), (w - 26, 6), (w - 4, h - 2), (4, h - 2)])
    P.shape(outer, hgt=9, bevel=7, mat=STEEL)
    inner = P.poly([(34, 15), (w - 34, 15), (w - 16, h - 2), (16, h - 2)])
    P.shape(inner, hgt=6, bevel=3, mat=mat, glow=True, over=True)
    return P.render()


def pressed(w=480, h=128, mat=RED):
    """the same plate pressed: sunk, its light gone flatter"""
    P = Piece(w, h); P.plate(4, 6, w - 4, h - 6, hgt=4, mat=mat, rim=STEEL, rw=8, r=12)
    P.glow = getattr(P, 'glow', np.zeros_like(P.h)) * 0.45
    return P.render()


def well(s=240):
    """an item's tile: a sunken dark well in a thin rim, lit softly from within so the thing in it reads"""
    P = Piece(s, int(s * 1.0)); P.plate(4, 4, s - 4, s - 4, hgt=4, mat=WELL, rim=GREY, rw=4, r=5)   # a darker, thinner rim than a panel's: the thing in it leads
    X0, Y0 = 4 * SS, 4 * SS; d = np.hypot((P.xx - P.W / 2) / (P.W * 0.42), (P.yy - P.H * 0.45) / (P.H * 0.42))
    P.glow = np.clip(1 - d, 0, 1) * (P.m == WELL)
    return P.render()


def moneybox(w=480, h=104):
    P = Piece(w, h); P.plate(4, 4, w - 4, h - 4, hgt=6, mat=WELL, rim=STEEL, rw=6, r=4)
    for x, y in ((14, 14), (w - 14, 14), (14, h - 14), (w - 14, h - 14)): P.rivet(x, y, 4)
    return P.render()


def closeplate(s=128):
    """the close mark on its own small square steel plate (as VFO's), the crossed bars lashed"""
    P = Piece(s, s); P.plate(4, 4, s - 4, s - 4, hgt=6, mat=WELL, rim=STEEL, rw=7, r=6); c = s / 2
    for sgn in (1, -1):
        pts = [(c - s * 0.26, c - sgn * s * 0.26), (c + s * 0.26, c + sgn * s * 0.26)]
        P.tube(np.linspace(pts[0], pts[1], 12), s * 0.06, s * 0.06, STEEL)
    for k in range(3):
        off = (k - 1) * 5.6
        P.tube(np.linspace((c - 11 + off, c - 11 - off * 0.2), (c + 11 + off, c + 11 - off * 0.2), 6), 2.8, 2.8, ROPE, twist=7)
    return P.render()


def scroll(P, cx, cy, ang, r0, turns, w, hand=1):
    """a forged scroll: a short stem out of the frame's corner curling into a tapering spiral (iron scrollwork)"""
    pts = []; a = ang; x, y = cx, cy
    for i in range(10): x += np.cos(a) * r0 * 0.25; y += np.sin(a) * r0 * 0.25; pts.append((x, y))
    n = int(40 * turns); R = r0
    for i in range(n):
        a += hand * (2 * np.pi * turns) / n; R *= 0.985; x += np.cos(a) * R * 0.16; y += np.sin(a) * R * 0.16; pts.append((x, y))
    P.tube(pts, w, w * 0.45, STEEL)


def panel_frame(W, H, size='m', legendary=False, seed=1):
    """the whole frame of one panel of W x H (pixels at 2x), baked as one piece: nothing pasted on"""
    M = {'s': 30, 'm': 44, 'l': 56}[size]; P = Piece(W, H); g = np.random.default_rng(seed)
    bw = {'s': 7, 'm': 10, 'l': 13}[size]
    x0, y0, x1, y1 = M, M, W - M, H - M
    def wander(pts):
        n = len(pts); off = ndimage.gaussian_filter1d(g.normal(0, 1, n), 6) * 0.9
        return [(px + (off[i] if abs(py - y0) > 2 and abs(py - y1) > 2 else 0), py + (off[i] if abs(px - x0) > 2 and abs(px - x1) > 2 else 0)) for i, (px, py) in enumerate(pts)]
    # the strip all round, one tube with a flat, worn section (a rounded rectangle path)
    rr = 12; path = []
    def arc(cx, cy, a0, a1):
        for t in np.linspace(a0, a1, 8): path.append((cx + np.cos(t) * rr, cy + np.sin(t) * rr))
    def line(ax, ay, bx, by):
        n = max(2, int(np.hypot(bx - ax, by - ay) / 6))
        for t in np.linspace(0, 1, n): path.append((ax + (bx - ax) * t, ay + (by - ay) * t))
    line(x0 + rr, y0, x1 - rr, y0); arc(x1 - rr, y0 + rr, -np.pi / 2, 0); line(x1, y0 + rr, x1, y1 - rr); arc(x1 - rr, y1 - rr, 0, np.pi / 2)
    line(x1 - rr, y1, x0 + rr, y1); arc(x0 + rr, y1 - rr, np.pi / 2, np.pi); line(x0, y1 - rr, x0, y0 + rr); arc(x0 + rr, y0 + rr, np.pi, 1.5 * np.pi)
    path.append(path[0]); path = wander(path)
    P.tube(path, bw * 0.5, bw * 0.5, STEEL, flat=True)
    P.h = np.minimum(P.h, ndimage.maximum_filter(P.h, 3) * 0.0 + P.h)          # (keep)
    # the corners: a pair of forged scrolls curling off each, the crook bound with rope, growth in it
    for (cx, cy, ax, ay) in ((x0, y0, -1, -1), (x1, y0, 1, -1), (x0, y1, -1, 1), (x1, y1, 1, 1)):
        base = np.arctan2(ay, ax); k = {'s': 0.6, 'm': 0.85, 'l': 1.1}[size]   # (owner: smaller corner ornaments, more of them)
        if size != 's':   # two scrolls, one leaving along each side, curling back over the corner (wrought-iron scrollwork)
            for sgn in (-1, 1):
                a0 = base + sgn * 0.95
                scroll(P, cx - ax * 1, cy - ay * 1, a0, 9 * k, 1.15, bw * 0.4, hand=sgn * (-1 if ax * ay > 0 else 1))
        P.boss(cx, cy, bw * 0.75, hgt=9) if size == 's' else P.rivet(cx, cy, bw * 0.45)
        if size in ('m', 'l'):
            hb = np.degrees(base) + 180                                  # the roots run back along the two strips
            P.holdfast(cx - ax * bw * 0.4, cy - ay * bw * 0.4, {'m': 18, 'l': 26}[size], spread=(hb - 55, hb + 55),
                       n={'m': 4, 'l': 6}[size], r0={'m': 2.4, 'l': 2.8}[size], seed=seed * 10 + int(ax + 2 * ay + 5))
        for j in range(int(g.integers(1, 4 if size == 'l' else 3))):           # barnacles settled along the strip by the corner
            along = g.uniform(16, 34); side = g.choice([0, 1])
            bx = cx - ax * along if side == 0 else cx; by = cy if side == 0 else cy - ay * along
            for q in range(int(g.integers(1, 3))):   # in small clusters, touching
                P.barnacle(bx + g.normal(0, 2.5), by + g.normal(0, 2.0), g.uniform(3.2, 5.2) * (1.15 if size == 'l' else 1) * (0.7 if q else 1))
        if legendary and ax < 0 and ay < 0: P.coral(cx + 2, cy + 2, np.radians(225), 38 * k, seed=seed + 5)
    # (owner: "increase their quantity") along every side, small ornaments at uneven intervals: a pair of little scrolls
    # leaving the strip's outer edge, now and then a barnacle pair or a small tuft of roots gripping it
    if size != 's':
        for (ax_, ay_, bx_, by_, ox, oy) in ((x0, y0, x1, y0, 0, -1), (x0, y1, x1, y1, 0, 1), (x0, y0, x0, y1, -1, 0), (x1, y0, x1, y1, 1, 0)):
            L = np.hypot(bx_ - ax_, by_ - ay_); n = max(1, int(L / 130))
            ts = np.sort(g.uniform(0.15, 0.85, n)) if n > 1 else [0.5 + g.normal(0, 0.06)]
            for t in ts:
                cx_, cy_ = ax_ + (bx_ - ax_) * t, ay_ + (by_ - ay_) * t; out = np.arctan2(oy, ox)
                kind = g.random()
                if kind < 0.55:
                    for sgn in (-1, 1): scroll(P, cx_ + ox * bw * 0.3, cy_ + oy * bw * 0.3, out + sgn * 1.15, 5.5, 1.0, bw * 0.28, hand=sgn)
                elif kind < 0.8:
                    for q in range(2): P.barnacle(cx_ + (g.normal(0, 4) if oy else 0), cy_ + (g.normal(0, 4) if ox else 0), g.uniform(2.6, 4.2))
                else:
                    P.holdfast(cx_, cy_, 11, spread=(np.degrees(out) - 70, np.degrees(out) + 70), n=3, r0=1.8, seed=int(g.integers(1, 999)))
    # rope lashed at uneven places along the long sides, each at its own slant
    for (ax_, ay_, bx_, by_) in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)):
        L = np.hypot(bx_ - ax_, by_ - ay_); nl = 1 if L < 400 else 2
        for t in g.uniform(0.22, 0.78, nl):
            cx_, cy_ = ax_ + (bx_ - ax_) * t, ay_ + (by_ - ay_) * t
            P.lash(cx_, cy_, bw * 1.6, 0, turns=int(g.integers(2, 4)), r=bw * 0.24, vertical=(ax_ == bx_))
    return P.render()


if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True)
    parts = {
        'corner_l': corner(256, seed=1), 'corner_m': corner(160, seed=2), 'corner_s': corner(96, seed=3),
        'corner_leg': corner(256, coral=True, seed=4), 'edge': edge(), 'joint': joint(), 'tab': tab(),
        'btn_red': button(mat=RED), 'btn_grey': button(mat=GREY), 'close': close(), 'slot': slot(),
        'btn_red_down': pressed(mat=RED), 'btn_grey_down': pressed(mat=GREY), 'divider': divider(), 'tab_red': tabtop(mat=RED),
        'tab_grey': tabtop(mat=GREY), 'well': well(), 'money': moneybox(), 'closeplate': closeplate(),
    }
    for k, im in parts.items(): im.save(OUT + k + '.png', optimize=True)
    print('baked', ', '.join(parts))
