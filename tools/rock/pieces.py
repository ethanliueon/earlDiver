# (10.0.0, owner) The rock builder's pieces: what the game asks of it. Each returns a picture whose alpha is hard
# (stone, or nothing), deterministic by seed:
#   talus()        a heap of fallen blocks: angular pieces of many sizes dropped one at a time, each sliding until the
#                  slope under it will hold it and then lying to that slope, the bigger ones running further; silt
#                  on what faces up and banked round the foot (Commons: "Islande Jokulsargljufur orgues 2" for the
#                  prisms' talus, "Rockfall - Oceanographer Canyon" for a fall under water: slabs lying on one
#                  another, silt on every top, black gaps between; "Blockhalde Kahleberg" for the size mix)
#   boulder()      one free-standing block: a big fragment, cracked through, a corner come away, chips at its foot
#   broken_wall()  a wall that ends by breaking: rock or masonry that stops along its own joints, stepping back bed
#                  by bed, the last blocks cracked and slipped, the rock behind showing darker, its fall at its foot
#   niche()        a rough arch cut into rock: the opening's edge is flat chisel faces meeting in corners, each seen
#                  leaning back with its own shade, the roof's faces dark, the sill's lit
#                  (Commons: "Selseleh (Silsilis). Vue des grottes taillees a l'entree des anciennes carrieres",
#                  "El Kab (Elethyia). Vue de l'interieur de la grotte principale": openings hewn square in bedded
#                  rock, their edges broken back along the beds)
#   passage()      the rock round a rock-cut passage in section: the same hewing along a whole outline given as a
#                  mask, with the shadow the rock throws on whatever lies behind
import numpy as np
from scipy import ndimage
from .solid import Scene, Poly, box, rot, unit, noise, LIGHT, ROCKS
from . import fracture as F

BACKLIGHT = unit((-0.35, -0.8, -0.2))   # for a heap between the eye and the fires: its tops lit, its near faces in their own shade

def _rgba(res):
    return np.dstack([res['rgb'], res['a'] * 255]).astype(np.uint8)

def settle(rng, x0, x1, ground, n, size=(0.12, 0.9), centre=None, spread=None, lanes=4, lane_w=0.32, z0=0.0, repose=0.72,
           squared=0.0, mat=0, tone=(0.85, 1.1), power=2.2):
    """Drop n angular pieces onto the ground between x0 and x1 and return them where they came to rest. `ground` is
    the floor's depth (y, down) at x: a number or a function. A piece falls at a place drawn round `centre`, slides
    downhill while the slope under it is steeper than `repose` (the tangent of the angle a heap of broken rock holds,
    about 36 degrees; a big piece keeps going on a gentler slope, so the big ones gather at the foot), then turns to lie
    along the slope and beds a little into what is under it. Sizes follow a power law: a few big, many small."""
    dx = 0.03; xs = np.arange(x0, x1 + dx, dx); gf = ground if callable(ground) else (lambda x: np.full(np.shape(x), float(ground)))
    P = np.tile(np.asarray(gf(xs), float), (lanes, 1)); centre = (x0 + x1) / 2 if centre is None else centre; spread = (x1 - x0) / 5 if spread is None else spread
    sizes = np.sort(size[0] + (size[1] - size[0]) * rng.random(n) ** power)[::-1]; out = []
    order = np.argsort(np.arange(n) + rng.normal(0, n * 0.25, n))                 # the big ones mostly first, not strictly
    for s in sizes[order]:
        p = F.fragment(rng, s, squared, mat, rng.uniform(*tone))
        lane = int(rng.integers(lanes)); x = float(np.clip(rng.normal(centre, spread), x0 + s, x1 - s))
        hold = repose * (1.0 - 0.35 * (s - size[0]) / max(1e-6, size[1] - size[0]))
        for _ in range(60):
            i0, i1 = np.searchsorted(xs, [x - s * 0.5, x + s * 0.5]); i1 = min(len(xs) - 1, i1)
            sl = (P[lane, i1] - P[lane, i0]) / max(dx, xs[i1] - xs[i0])
            if abs(sl) <= hold: break
            x = float(np.clip(x + np.sign(sl) * s * 0.5, x0 + s * 0.6, x1 - s * 0.6))
            if x <= x0 + s * 0.61 or x >= x1 - s * 0.61: break
        p.move(R=rot(rng.normal(0, 0.5), rng.normal(0, 0.6), np.arctan(sl) * rng.uniform(0.6, 1.1) + rng.normal(0, 0.16)), about=(0, 0, 0))
        v = p.verts()
        if len(v) < 4: continue
        zc = z0 - (lane + 0.5 + rng.uniform(-0.3, 0.3)) * lane_w
        ty = float((np.interp(v[:, 0] + x, xs, P[lane]) - v[:, 1]).min()) + s * rng.uniform(0.03, 0.10)
        p.move(t=(x, ty, zc)); out.append(p)
        # what it covers is the new ground, in its own lane and in those its depth reaches
        i0, i1 = np.searchsorted(xs, [x + v[:, 0].min(), x + v[:, 0].max()]); xx = xs[i0:i1]
        if len(xx) == 0: continue
        up = p.n[:, 1] < -1e-3; dn = p.n[:, 1] > 1e-3
        for l2 in range(lanes):
            zl = z0 - (l2 + 0.5) * lane_w
            if abs(zl - zc) > (np.ptp(v[:, 2]) / 2 + lane_w * 0.4): continue
            rest = p.d[:, None] - p.n[:, 0:1] * xx[None, :] - p.n[:, 2:3] * zl
            top = (rest[up] / p.n[up, 1:2]).max(0); bot = (rest[dn] / p.n[dn, 1:2]).min(0); flat = ((p.n[~(up | dn), 0:1] * xx[None, :] + p.n[~(up | dn), 2:3] * zl) <= p.d[~(up | dn), None]).all(0)
            okk = (bot > top) & flat; P[l2, i0:i1] = np.where(okk, np.minimum(P[l2, i0:i1], top), P[l2, i0:i1])
    return out

def silt_bank(sc, base, rng_seed, x_rise=0.25, z_far=-1.6, slope=2.6, wander=0.12):
    """Silt banked round the foot of whatever stands in the scene: a low bank whose top wanders, rising toward the
    eye, so what stands nearest shows its foot and what stands behind is buried to the shins."""
    X, Y = sc.grid(); k = sc.k
    top = (base if np.isscalar(base) else base(X[0])) - x_rise + wander * (noise((1, sc.W), 1.4 * k, rng_seed, 3)[0] - 0.5) * 2
    z = z_far + (Y - top[None, :]) * slope + 0.02 * (noise((sc.H, sc.W), 0.3 * k, rng_seed + 1, 2) - 0.5)
    sc.add_field(z, Y > top[None, :], sc.mat_id('silt'))

def talus(w=6.0, h=2.4, kind='basalt', seed=1, ppm=64, n=110, size=(0.10, 0.95), light=LIGHT, silt=0.5, squared=0.0, lanes=5,
          mix=None, bank=True, ss=2, amb=0.40, dif=0.72):
    """A rubble heap w x h metres, its foot on the picture's bottom edge. mix=(kind2, share) adds a second rock."""
    rng = np.random.default_rng(seed); sc = Scene(0, 0, w, h, ppm, ss, (kind,))
    base = h - 0.12; ps = settle(rng, 0.2, w - 0.2, base, n, size, w / 2, w / 6.5, lanes, 0.34, 0.0, squared=squared)
    if mix:
        m2 = sc.mat_id(mix[0])
        for p in ps:
            if rng.random() < mix[1]: p.mat = m2
    sc.add_all(ps)
    sc.add_all(settle(rng, 0.1, w - 0.1, base, n, (0.03, size[0]), w / 2, w / 4.5, lanes, 0.34, 0.0, squared=squared, power=1.0))   # the small stuff: chips between and round the blocks
    if bank: silt_bank(sc, base, seed + 50, 0.16, z_far=-lanes * 0.34 * 0.55, slope=2.2)
    return _rgba(sc.render(light=light, silt=silt, seed=seed, amb=amb, dif=dif))

def boulder(size=1.6, kind='limestone', seed=1, ppm=96, silt=0.4, ss=2):
    """One free-standing boulder about `size` metres long, bedded in silt, chips fallen at its foot."""
    rng = np.random.default_rng(seed); w, h = size * 1.7, size * 1.05; sc = Scene(0, 0, w, h, ppm, ss, (kind,))
    base = h - 0.08; b = box((0, 0, 0), (size, size * rng.uniform(0.55, 0.7), size * rng.uniform(0.6, 0.8)))
    for _ in range(int(rng.integers(7, 11))):                                     # the breaks that shaped it
        d = rng.normal(0, 1, 3); d[1] -= 0.25; b.knock(d, size * rng.uniform(0.08, 0.3))
    for _ in range(int(rng.integers(16, 26))):                                    # and the many small ones: chips and spalls along its arrises
        d = rng.normal(0, 1, 3); d[2] += 0.4; b.knock(d, size * rng.uniform(0.012, 0.06))
    b.move(R=rot(rng.normal(0, 0.25), rng.normal(0, 0.4), rng.normal(0, 0.14)), about=(0, 0, 0))
    v = b.verts(); b.move(t=(w / 2 - v[:, 0].mean(), base - v[:, 1].max() + size * 0.06, -size * 0.5))
    parts = F.split(b, (1.0, rng.normal(0, 0.3), rng.normal(0, 0.3)), b.centre() + (size * rng.uniform(-0.2, 0.2), 0, 0), 0.02)   # cracked through
    if len(parts) == 2 and rng.random() < 0.8:      # and one part broken again, its upper piece slipped a little
        q = F.split(parts[1], (rng.normal(0, 0.3), 1.0, rng.normal(0, 0.3)), parts[1].centre(), 0.02)
        if len(q) == 2: q[0].move(t=(size * 0.02, size * 0.015, size * 0.01), R=rot(0, 0, rng.normal(0, 0.03)))
        parts = [parts[0]] + q
    sc.add_all(parts)
    sc.add_all(settle(rng, 0.05, w - 0.05, base, 22, (0.04, size * 0.16), w / 2, w / 3.2, 3, 0.2, 0.0))
    silt_bank(sc, base, seed + 9, 0.07, z_far=-size * 0.45, slope=2.0, wander=0.05)
    return _rgba(sc.render(silt=silt, seed=seed))

def _mass(kind, x0, x1, y0, y1, rng, depth, z0, mat):
    if kind == 'masonry': return F.masonry(x0, x1, y0, y1, rng, depth=depth, z0=z0, mat=mat)
    if kind == 'basalt': return F.jointed(x0, x1, y0, y1, rng, bed=(0.5, 2.0), joint=(0.6, 2.6), dip=0.03, depth=depth, z0=z0, skew=0.32, mat=mat)
    return F.jointed(x0, x1, y0, y1, rng, bed=(0.25, 1.3), depth=depth, z0=z0, mat=mat)

def broken_wall(w=7.0, h=5.0, kind='limestone', seed=1, ppm=48, at=0.5, rake=0.3, jag=0.3, fall=True, silt=0.35, ss=2, columns=False):
    """A wall that ends by breaking. The wall fills the picture's left and runs on past its left, top and bottom
    edges (cut straight there: it goes on); toward the right it stops along its own joints, at about `at` of the width,
    raking back by `rake` (m per m of height) and stepping bed by bed (`jag`: how far a step may jump). The face breaks
    first, so the ranks behind it reach further out, each darker and in the shadow of the one before; a built wall's
    second rank is its rubble core. What fell lies at the foot. Mirror the picture for a wall ending to the left."""
    rng = np.random.default_rng(seed); sc = Scene(0, 0, w, h, ppm, ss, (kind,)); m0 = 0; base = h - 0.1
    def edger(r2, step):
        sy = np.cumsum(r2.uniform(step[0], step[1], 60)); sx = np.cumsum(r2.normal(0, jag, 60)); sx -= sx[np.searchsorted(sy, h / 2)]
        return lambda y, out=0.0: w * at + out + rake * (y - h / 2) + sx[np.searchsorted(sy, np.clip(y, 0, sy[-2]))]
    if columns:
        front = F.columns(-1, w * at + 1.2, lambda x: -1.0 if x < w * at - 1.4 else (h * 0.12 + (x - (w * at - 1.4)) * h * 0.3), base + 0.5, rng, mat=m0)
        sc.add_all(front)
    else:
        mas = kind == 'masonry'; core = sc.mat_id('limestone') if mas else m0
        ranks = ((0.0, 0.5, 0.0, 1.0, kind), (-0.5, 0.5, 0.55, 0.86, 'rubble' if mas else kind), (-1.0, 0.4, 1.0, 0.74, 'rubble' if mas else kind))
        for layer, (zz, dp, out, tn, kd) in enumerate(ranks):
            r2 = np.random.default_rng(seed * 7 + layer); edge = edger(r2, (0.45, 0.7) if mas else (0.5, 1.6))
            blocks = F.jointed(-1, w + 1, -1, h + 1, r2, bed=(0.22, 0.5), joint=(0.25, 0.7), dip=0.0, depth=dp, z0=zz, flush=0.04, tilt=0.12, mat=core, ledge=0.02) if kd == 'rubble' else _mass(kd, -1, w + 1, -1, h + 1, r2, dp, zz, m0)
            for p in blocks:
                c = p.centre(); e = edge(c[1], out); p.tone *= tn
                if c[0] > e: continue
                near = e - c[0]
                if near < 1.3:                                                # the last blocks before the break: cracked, chipped, slipped, some gone
                    if r2.random() < 0.14 * (1.3 - near): continue
                    parts = F.shatter(p, r2, 1 if r2.random() < 0.55 else 2) if r2.random() < (0.3 if mas else 0.6) else [p]
                    for q in parts:
                        if near < 0.7 and r2.random() < 0.2: continue
                        F.knock_corners(q, r2, int(r2.integers(1, 4)), 0.11)
                        if near < 0.8: q.move(t=(r2.uniform(0, 0.04), r2.uniform(0, 0.03), r2.uniform(-0.02, 0.05)), R=rot(r2.normal(0, 0.02), r2.normal(0, 0.03), r2.normal(0, 0.025)))
                        sc.add(q)
                else:
                    if r2.random() < 0.25: F.knock_corners(p, r2, 1, 0.05)
                    sc.add(p)
    if fall:
        gx = w * at + 0.6
        sc.add_all(settle(rng, w * at - 1.0, w - 0.15, base, 80, (0.06, 0.7), gx + 0.9, (w - gx) / 3.2, 4, 0.3, 0.3, squared=0.75 if kind == 'masonry' else 0.0, mat=m0))
        silt_bank(sc, base, seed + 31, 0.1, z_far=-1.2, slope=2.4)
    return _rgba(sc.render(silt=silt, seed=seed))

def passage(inside, x0, y0, ppm, kind='basalt', seed=1, depth=0.55, reach=7.0, ss=2, loose=None, extra=None, bed=(0.5, 1.9),
            joint=(0.8, 3.6), dip=0.05, facet=(0.18, 0.8), taper=(0.25, 0.6), over=(0.0, 0.07), light=LIGHT, silt=0.0, back='core', render=None, flat=False, lit_within=0.55):
    """The rock round a rock-cut opening, in section. `inside` is the opening's true shape as a mask at `ppm` from
    (x0, y0) (the shape the game swims in: the rock is never drawn inside it, and stands back from it by at most the
    overbreak). The rock is jointed blocks to `reach` metres from the opening, hewn along the outline (fracture.hew);
    `loose` (a field on the same grid, 0..1) says where pieces have fallen out and the rock is shattered; `extra` is
    more solids for the same scene (fallen blocks, so they take and throw the same shadows). Behind the blocks lies
    the dark core of the rock; over the opening lies a receiver at the back wall's depth, so the result's `shade` says
    where the rock's shadow falls on the wall the caller paints. Returns the render's dict, plus `sd` (m from the
    opening, positive in rock)."""
    rng = np.random.default_rng(seed); Hh, Ww = inside.shape; w, h = Ww / ppm, Hh / ppm
    sd = (ndimage.distance_transform_edt(~inside) - ndimage.distance_transform_edt(inside)).astype(np.float32) / ppm
    sds = ndimage.gaussian_filter(sd, 0.06 * ppm)                                # the direction a face is cut in: steady over a hand's width
    sc = Scene(x0, y0, w, h, ppm, ss, (kind,)); mats = 0
    blocks = F.jointed(x0, x0 + w, y0, y0 + h, rng, bed=bed, joint=joint, dip=dip, depth=depth, z0=0.0, mat=mats,
                       **(dict(flush=0, tilt=0, ledge=0, gap=0) if flat else dict(flush=0.02, tilt=0.06, ledge=0.03, sets=(-0.3, 0.1, 0.42), dip_var=0.03, skew=0.26)))
    keep = []
    for p in blocks:
        c = p.centre(); s = float(F.sample(sd, x0, y0, ppm, c[0], c[1]))
        if s > reach + 2: continue
        lz = float(F.sample(loose, x0, y0, ppm, c[0], c[1])) if loose is not None else 0.0
        if lz > 0.15 and s < 2.5:                                                 # shattered ground: broken small, pieces slipped or gone
            for q in F.shatter(p, rng, 2 if lz > 0.5 else 1):
                if rng.random() < 0.18 * lz and s < 1.2: continue
                F.knock_corners(q, rng, 2, 0.08); q.move(t=(rng.normal(0, 0.012), rng.uniform(0, 0.03) * lz, rng.uniform(-0.03, 0.05) * lz), R=rot(rng.normal(0, 0.02), rng.normal(0, 0.03), rng.normal(0, 0.03) * lz)); keep.append(q)
        elif flat: keep.append(p)
        else:    # the mass itself is broken rock, not laid stones: some blocks cracked across, most with a corner or an arris gone
            parts = F.shatter(p, rng, 1, gap=0.02, flat=0.2) if rng.random() < 0.16 and s > 1.0 else [p]   # (not at the cut: slivers there fray the outline)
            for q in parts:
                if rng.random() < 0.45 and s > 1.0: F.knock_corners(q, rng, int(rng.integers(1, 3)), 0.09)
                keep.append(q)
    keep = F.hew(keep, sds, x0, y0, ppm, rng, depth, 0.0, taper, over, facet, loose=0.03)
    sc.add_all(keep)
    if extra: sc.add_all(extra)
    X, Y = sc.grid(); up = lambda a: np.repeat(np.repeat(a, ss, 0), ss, 1)
    ins = up(inside); zb = np.full((sc.H, sc.W), -depth - 0.03, np.float32)
    far = up(sd > 0.4)                                           # the core begins behind the deepest overbreak; nearer, the caller's wall shows (res['wall'])
    sc.add_field(zb + 0.03 * (noise((sc.H, sc.W), 0.25 * sc.k, seed + 70, 2) - 0.5), far, sc.mat_id(back))
    sc.add_field(zb, ~far, sc.mat_id(back), recv=True)
    gy, gx = np.gradient(ndimage.gaussian_filter(sd, 0.15 * ppm)); gl = np.maximum(np.hypot(gx, gy), 1e-6); gx, gy = gx / gl, gy / gl
    res = sc.render(light=light, silt=silt, seed=seed, inner=None if flat else (-gx, -gy, lit_within, sd), **(render or {})); res['sd'] = sd; res['wall'] = sd <= 0.4
    return res

def niche(w=4.0, h=3.6, nw=1.5, nh=1.9, kind='limestone', seed=1, ppm=64, depth=0.6, arch=0.5, ss=2, sill=1.0, open_back=False):
    """A rough arch cut into a rock face w x h metres: nw x nh, its head an arch rising `arch` of its half width, its
    sill `sill` metres above the picture's foot. With open_back the inside is left clear (alpha 0)."""
    x = (np.arange(int(round(w * ppm))) + 0.5) / ppm; y = (np.arange(int(round(h * ppm))) + 0.5) / ppm; X, Y = np.meshgrid(x, y)
    cx = w / 2; yb = h - sill; ys = yb - nh + arch * nw / 2
    ins = (np.abs(X - cx) < nw / 2) & (Y < yb) & ((Y > ys) | (((X - cx) / (nw / 2)) ** 2 + ((Y - ys) / (arch * nw / 2)) ** 2 < 1))
    res = passage(ins, 0, 0, ppm, kind, seed, depth=depth, reach=9, ss=ss, bed=(0.35, 1.2), joint=(0.6, 2.4), back=kind)
    rgb, a = res['rgb'], res['a']
    if not open_back:    # the niche's own back: the same rock hewn flat, in the roof's shadow
        rng = np.random.default_rng(seed + 5); sc = Scene(0, 0, w, h, ppm, ss, (kind,))
        for p in F.jointed(0, w, 0, h, rng, bed=(0.3, 0.9), joint=(0.5, 1.6), depth=0.2, z0=-depth, flush=0.02, tilt=0.07, gap=0.02):
            F.knock_corners(p, rng, 2, 0.05); sc.add(p)
        bk = sc.render(seed=seed + 5, shadow=0)['rgb'] * (res['shade'] * 0.9)[..., None]
        rgb = rgb * a[..., None] + bk * (1 - a[..., None]); a = np.ones_like(a)
    return np.dstack([rgb, a * 255]).astype(np.uint8)

def recess(inside, x0, y0, ppm, kind='limestone', seed=1, depth=0.3, ss=2, back_tone=0.8):
    """A recess cut into a wall that is already painted: returns (rgb, a) holding ONLY the cut itself, its leaning
    chisel faces and its back in their shadow, with a hard alpha, to lay over the caller's wall (whose own face is
    left as it is). `inside` is the recess's shape as a mask."""
    res = passage(inside, x0, y0, ppm, kind, seed, depth=depth, reach=2, ss=ss, flat=True, back=kind, facet=(0.1, 0.3), taper=(0.3, 0.7), over=(0.0, 0.04), bed=(0.3, 0.9), joint=(0.4, 1.4))
    rng = np.random.default_rng(seed + 5); h, w = inside.shape; sc = Scene(x0, y0, w / ppm, h / ppm, ppm, ss, (kind,))
    for p in F.jointed(x0, x0 + w / ppm, y0, y0 + h / ppm, rng, bed=(0.2, 0.6), joint=(0.3, 0.9), depth=0.2, z0=-depth, flush=0.015, tilt=0.08, gap=0.012): sc.add(p)
    bk = sc.render(seed=seed + 5, shadow=0)['rgb'] * (res['shade'] * back_tone)[..., None]
    cutf = (res['z'] < -0.006) & (res['a'] > 0.5) & (res['sd'] < 0.5)             # the leaning faces only: the wall's own face stays the caller's
    rgb = np.where(cutf[..., None], res['rgb'], bk); a = (cutf | (res['a'] < 0.5) & (res['sd'] < 0.35)).astype(np.float32)
    return rgb, a
