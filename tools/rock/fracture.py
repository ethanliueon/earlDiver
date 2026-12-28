# (10.0.0, owner) How the rock builder breaks stone. A rock mass is cut into blocks by what cuts real rock: bedding
# planes at a dip, and sets of joints across them (Commons: "Jointed limestone (Columbus Limestone, Middle Devonian;
# lakeshore outcrop near Marblehead Lighthouse) 2" and "5": two joint sets nearly square to the beds, spaced unevenly;
# "East face of Kirtlington quarry": beds of very different thickness, the thin ones broken small). Basalt is cut into
# polygonal columns with cross joints ("Islande Jokulsargljufur orgues 2": prisms of five to seven sides, snapped at
# different heights, their fallen lengths in the talus). A built wall is courses of squared stones. Every piece is a
# convex solid (solid.Poly); blocks are then split, knocked, spalled, turned a little, or left out.
import numpy as np
from .solid import Poly, box, rot, unit, noise

def split(p, n, pt, gap=0.012):
    """Break a block in two along the plane through pt with normal n."""
    n = unit(n); d = float(n @ np.asarray(pt, float)); a = p.copy().cut(n, d - gap / 2); b = p.copy().cut(-n, -d - gap / 2)
    return [q for q in (a, b) if not q.empty()]

def shatter(p, rng, levels=1, gap=0.012, flat=0.35):
    """Break a block by cracks through its middle, each near upright or near level (rock breaks along its grain)."""
    out = [p]
    for _ in range(levels):
        nxt = []
        for q in out:
            if q.empty(): continue
            v = q.verts(); c = v.mean(0) + (rng.random(3) - 0.5) * np.ptp(v, axis=0) * 0.3
            a = rng.normal(0, 0.35) + (np.pi / 2 if rng.random() < flat else 0)
            nxt += split(q, (np.cos(a), np.sin(a), rng.normal(0, 0.25)), c, gap)
        out = nxt
    return out

def knock_corners(p, rng, n=3, amount=0.08, front=True):
    """Corners knocked off and faces spalled: each a flat break, a different size and slant."""
    v = p.verts()
    if len(v) < 4: return p
    size = float(np.ptp(v, axis=0)[:2].min())
    for _ in range(n):
        d = np.array([rng.choice([-1, 1]) * rng.uniform(0.4, 1), rng.choice([-1, 1]) * rng.uniform(0.4, 1), rng.uniform(0.2, 1.0) if front else rng.normal(0, 0.6)])
        if rng.random() < 0.35: d[rng.integers(2)] *= 0.15                      # an edge taken off along its length, not a corner
        p.knock(d, min(amount, size * 0.45) * rng.uniform(0.3, 1.0) * np.abs(unit(d)).sum())
    return p

def jointed(x0, x1, y0, y1, rng, bed=(0.45, 1.7), joint=(0.7, 3.4), dip=0.07, depth=0.5, z0=0.0, flush=0.012, gap=0.018,
            tilt=0.035, skew=0.22, mat=0, tone=0.06, ledge=0.03, sets=None, dip_var=0.02):
    """A rock mass between x0..x1, y0..y1 cut into blocks: beds of uneven thickness at a dip (each bed's own dip a
    little different, so beds thicken and pinch), and in every bed its own joints, uneven, leaning, never lined up
    with the bed above (the long thin beds break smaller). The front of every block lies near z0, each a little
    proud or back and turned a hair, so no two faces take the light alike. Returns the blocks."""
    xm = (x0 + x1) / 2; out = []
    ys = [y0 - 2.0]; slopes = [dip + rng.normal(0, 0.015)]
    while ys[-1] < y1 + 2.0 + abs(dip) * (x1 - x0):
        t = rng.uniform(*bed) * (0.45 if rng.random() < 0.18 else 1.0); ys.append(ys[-1] + t); slopes.append(dip + rng.normal(0, dip_var))
    for b in range(len(ys) - 1):
        ya, yb, sa, sb = ys[b], ys[b + 1], slopes[b], slopes[b + 1]; th = yb - ya
        if max(ya, yb) + 0.4 * abs(x1 - x0) * abs(dip) + 1 < y0 or min(ya, yb) - abs(x1 - x0) * abs(dip) - 1 > y1: continue
        lz = rng.normal(0, ledge) - (ledge * 1.5 if th < bed[0] * 1.2 else 0)   # a bed stands proud or back as a whole (the thin weak ones weather back): ledges, lit above, shaded under
        bz = rng.normal(0, 0.06)                                               # the bed's strike is not square to the eye: its top or its underside shows where a block is gone
        bt = 1 + rng.normal(0, tone)                                           # one tone to a bed, not to a block (a tone to each block is crazy paving)
        xs = [x0 - 4.0 + rng.uniform(0, 2)]; js = []
        while xs[-1] < x1 + 4.0: xs.append(xs[-1] + np.clip(rng.lognormal(np.log((joint[0] * joint[1]) ** 0.5 * min(1.0, 0.45 + th * 0.6)), 0.5), joint[0] * 0.6, joint[1] * 1.4))
        for xj in xs:    # a joint leans; with `sets` it belongs to one of the rock's joint sets (each a lean), so blocks are rhombs and wedges, never bricks
            js.append(unit((1.0, (sets[int(rng.integers(len(sets)))] if sets else 0.0) + rng.normal(0, skew * 0.6), rng.normal(0, skew))))
        for j in range(len(xs) - 1):
            xa, xb = xs[j], xs[j + 1]
            if xb < x0 - 1 or xa > x1 + 1: continue
            cx, cy = (xa + xb) / 2, (ya + yb) / 2 + (sa + sb) / 2 * ((xa + xb) / 2 - xm)
            n = [(sa, -1.0, bz), (-sb, 1.0, -bz), js[j + 1], -js[j]]
            d = [sa * xm - ya + bz * z0, yb - sb * xm - bz * z0, float(js[j + 1] @ (xb, cy, z0)), float(-js[j] @ (xa, cy, z0))]
            fn = unit((rng.normal(0, tilt), rng.normal(0, tilt), 1.0)); zf = z0 + lz + rng.normal(0, flush)
            n += [fn, (0, 0, -1.0)]; d += [float(fn @ (cx, cy, zf)), depth - z0]
            p = Poly(np.array(n, float), np.array(d, float), bt * (1 + rng.normal(0, tone * 0.35)), mat); p.shrink(gap / 2)
            if not p.empty(): out.append(p)
    return out

def masonry(x0, x1, y0, y1, rng, course=(0.5, 0.62), length=(0.8, 1.7), depth=0.6, z0=0.0, gap=0.02, mat=0):
    """A built wall: level courses of squared stones, each course its own height, the upright joints never over one
    another, every stone a hair proud or back, its arrises a little chipped."""
    out = []; y = y1
    while y > y0 - 1:
        h = rng.uniform(*course); x = x0 - rng.uniform(0, length[1])
        while x < x1 + length[1]:
            w = rng.uniform(*length)
            p = box((x + w / 2, y - h / 2, z0 - depth / 2 + rng.normal(0, 0.006)), (w, h, depth), rot(rng.normal(0, 0.006), rng.normal(0, 0.006), 0), 1 + rng.normal(0, 0.035), mat).shrink(gap / 2)
            for _ in range(int(rng.integers(0, 3))): knock_corners(p, rng, 1, 0.035)
            out.append(p); x += w
        y -= h
    return out

def columns(x0, x1, y_top, y_bot, rng, r=0.3, rows=3, lean=0.0, top_rough=1.2, seg=(0.5, 2.2), z0=0.0, mat=0):
    """Columnar basalt seen from the side: prisms whose plan is a Voronoi cell (so they pack with no gap and each has
    its own five to seven sides), every column snapped into lengths by cross joints and ending at its own height.
    y_top may be a function of x (the broken line the colonnade ends along). Returns the column pieces."""
    sites = []
    for row in range(-1, rows + 1):
        x = x0 - 3 * r + (row % 2) * r * 0.9
        while x < x1 + 3 * r:
            sites.append((x + rng.normal(0, r * 0.22), z0 - r * (0.9 + 1.6 * row) + rng.normal(0, r * 0.2))); x += r * 1.8 * rng.uniform(0.85, 1.2)
    S = np.array(sites); out = []; ytf = y_top if callable(y_top) else (lambda x: y_top)
    for i, (sx, sz) in enumerate(S):
        if sz > z0 or sz < z0 - r * (0.9 + 1.6 * (rows - 1)) - r * 0.5 or sx < x0 - r or sx > x1 + r: continue
        dd = np.hypot(S[:, 0] - sx, S[:, 1] - sz); nb = np.argsort(dd)[1:10]
        ln = lean + rng.normal(0, 0.012); n = []; d = []
        for j in nb:
            v = np.array([S[j, 0] - sx, 0.0, S[j, 1] - sz]); m = np.array([(S[j, 0] + sx) / 2, 0.0, (S[j, 1] + sz) / 2]); L = np.linalg.norm(v)
            nn = np.array([v[0] / L, -ln * v[0] / L, v[2] / L]); n.append(nn); d.append(float(nn @ m) - 0.012)   # the cell's wall, leaning with the column
        n.append((0, 0, 1.0)); d.append(z0 + 2 * r)                               # no flat front: a column shows its own sides
        top = ytf(sx) + abs(rng.normal(0, top_rough)) * (0.25 + 0.75 * (rng.random() < 0.5)); y = y_bot; tone = 1 + rng.normal(0, 0.07)
        while y > top:
            h = rng.uniform(*seg); ya = max(top, y - h)
            ta = unit((rng.normal(0, 0.12), -1.0, rng.normal(0, 0.18))); tb = unit((rng.normal(0, 0.05), 1.0, rng.normal(0, 0.08)))
            if ya == top: ta = unit((rng.normal(0, 0.35), -1.0, rng.uniform(-0.1, 0.7)))       # the snapped end: a slanting break, often seen from the front
            p = Poly(np.array(n + [ta, tb], float), np.array(d + [float(ta @ (sx, ya, sz)), float(tb @ (sx, y, sz)) - 0.015], float), tone * (1 + rng.normal(0, 0.03)), mat)
            if not p.empty(): out.append(p)
            y = ya
    return out

def fragment(rng, size, squared=0.0, mat=0, tone=1.0):
    """A fallen piece, centred on the origin: a slabby block whose every side is a flat break (never a ball, never a
    blob). `squared` near 1 keeps it a dressed stone with a broken end; near 0 it is all breaks."""
    kindr = rng.random()
    if kindr < 0.3: a, b, c = size, size * rng.uniform(0.22, 0.42), size * rng.uniform(0.5, 0.9)        # a slab
    elif kindr < 0.5: a, b, c = size, size * rng.uniform(0.35, 0.55), size * rng.uniform(0.3, 0.5)      # a long prism
    else: a, b, c = size, size * rng.uniform(0.55, 0.9), size * rng.uniform(0.5, 0.85)                  # a block
    p = box((0, 0, 0), (a, b, c), None, tone, mat); sq = rng.random() < squared
    for _ in range(int(rng.integers(1, 3)) if sq else int(rng.integers(3, 6))):                         # the breaks that gave it its shape
        d = rng.normal(0, 1, 3); d /= np.linalg.norm(d); p.knock(d, min(a, b, c) * rng.uniform(0.15, 0.3 if sq else 0.6))
    for _ in range(int(rng.integers(3, 8))):                                                            # and the chips off its arrises since
        d = rng.normal(0, 1, 3); d /= np.linalg.norm(d); p.knock(d, min(a, b, c) * rng.uniform(0.03, 0.12))
    return p

def sample(field, x0, y0, ppm, x, y):
    """Read a field given on a pixel grid (origin x0, y0; ppm) at metre points."""
    j = np.clip(((np.asarray(y) - y0) * ppm - 0.5).round().astype(int), 0, field.shape[0] - 1); i = np.clip(((np.asarray(x) - x0) * ppm - 0.5).round().astype(int), 0, field.shape[1] - 1)
    return field[j, i]

def hew(polys, sd, x0, y0, ppm, rng, depth=0.5, z0=0.0, taper=(0.25, 0.6), over=(0.0, 0.07), facet=(0.18, 0.8), spall=0.06, loose=0.0):
    """Cut an opening out of blocks, as a passage is hewn through rock. `sd` is the distance (m) to the opening's true
    outline on a pixel grid, positive in the rock. A block the outline crosses is divided ALONG the outline into
    lengths of `facet` metres (uncracked: the divisions leave no seam on its face), and each length is cut by its own
    flat face through the outline: the face leans back (taper), so it is seen from the front with its own shade, and
    is set a little into the rock (over: the cutters' overbreak; now and then a `spall`, where more came away; never
    into the opening). The outline is therefore flat chisel faces meeting in corners, and the rock's joints run out
    to it. `loose` is the chance a length at the edge has fallen out."""
    gy, gx = np.gradient(sd * ppm); out = []; reach = depth * taper[1] + 0.34
    sdn = int(rng.integers(1 << 30)); n_t = noise(sd.shape, 0.9 * ppm, sdn, 2); n_o = noise(sd.shape, 0.6 * ppm, sdn + 1, 2)   # the cut changes slowly along the outline: one man's stretch of work, then the next
    def grad(c):
        g = np.array([float(sample(gx, x0, y0, ppm, c[0], c[1])), float(sample(gy, x0, y0, ppm, c[0], c[1]))]); gl = np.linalg.norm(g)
        return g / gl if gl > 1e-3 else None
    for p in polys:
        v = p.verts()
        if len(v) < 4: continue
        s = sample(sd, x0, y0, ppm, v[:, 0], v[:, 1])
        if s.min() > reach: out.append(p); continue
        if s.max() < -0.02: continue
        if p.fid is None: p.fid = int(rng.integers(1, 60000))
        parts = [p]
        for _ in range(7):
            nxt = []; again = False
            for q in parts:
                w = q.verts()
                if len(w) < 4: continue
                sw = sample(sd, x0, y0, ppm, w[:, 0], w[:, 1])
                if sw.min() > reach: nxt.append(q); continue
                c = w[np.argmin(np.abs(sw))] * 0.5 + w.mean(0) * 0.5; g = grad(c)
                if g is None: nxt.append(q); continue
                t = np.array([-g[1], g[0], 0.0]); along = w @ t
                if np.ptp(along) > rng.uniform(*facet):
                    a = rng.normal(0, 0.1); tt = np.array([t[0] * np.cos(a) - t[1] * np.sin(a), t[0] * np.sin(a) + t[1] * np.cos(a), rng.normal(0, 0.08)])
                    cut_at = w[np.argmin(along)] + t * np.ptp(along) * rng.uniform(0.35, 0.65)
                    nxt += split(q, tt, cut_at, 0.0); again = True
                else: nxt.append(q)
            parts = nxt
            if not again: break
        for q in parts:
            w = q.verts()
            if len(w) < 4: continue
            sw = sample(sd, x0, y0, ppm, w[:, 0], w[:, 1])
            if sw.min() > reach: out.append(q); continue
            c = w.mean(0); sc = float(sample(sd, x0, y0, ppm, c[0], c[1])); g = grad(c)
            if g is None: continue
            if loose and rng.random() < loose and sc < 0.45: continue
            u_t = float(np.clip((sample(n_t, x0, y0, ppm, c[0], c[1]) - 0.3) / 0.4, 0, 1)); u_o = float(np.clip((sample(n_o, x0, y0, ppm, c[0], c[1]) - 0.3) / 0.4, 0, 1))
            o = over[0] + (over[1] - over[0]) * u_o + rng.uniform(0, 0.015) + (rng.uniform(0.1, 0.26) if rng.random() < spall else 0.0); tp = taper[0] + (taper[1] - taper[0]) * u_t + rng.normal(0, 0.03)
            a = rng.normal(0, 0.07); gr = np.array([g[0] * np.cos(a) - g[1] * np.sin(a), g[0] * np.sin(a) + g[1] * np.cos(a)])   # each face a little off true
            bx, by = c[0] - (sc - o) * g[0], c[1] - (sc - o) * g[1]
            q.cut_through((-gr[0], -gr[1], tp), (bx, by, z0 - depth))
            q.cut_through((-g[0], -g[1], 0.0), (c[0] - sc * g[0], c[1] - sc * g[1], 0))                # and never past the true outline
            if not q.empty(): out.append(q)
    return out
