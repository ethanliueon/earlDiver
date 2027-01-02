# (10.20.0) The kinds of coral, each grown from the owner's photographs of 1 January 2027 (docs/v9_record/v10/coral_refs):
# sea fans (his pale fans on sand, the pink fan on the wall, the red fan), branching stony coral (the staghorn field, the
# pale finger corals), brain and boulder corals, soft tree corals (the red and magenta trees, the pink "cauliflower"
# trees), a barrel sponge, tube sponges, a wire bush, an anemone, blade coral. Colours are the living thing's, a little
# under the photographs' (those are lit by a strobe); the sea's own veil mutes them further with depth.
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from core import Piece, vnoise, SS, crop

def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-9)
def mix(a, b, t): return np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t

# ---------- a sea fan: a flat net of fine branches, grown toward the open water of its own outline ----------
def fan(seed, base=(0.45, 0.30, 0.42), tip=(0.86, 0.84, 0.74), w=440, h=460, spread=1.15, lobes=3, dense=1.0, polyp=(0.95, 0.93, 0.85)):
    P = Piece(w, h, seed); rng = P.rng; cx, by = w / 2 + rng.uniform(-20, 20), h - 14; R = h - 50
    lob = [(rng.uniform(-spread, spread) * 0.8, rng.uniform(0.28, 0.5), rng.uniform(0.75, 1.0)) for _ in range(lobes)]   # each lobe: its direction, its breadth, its reach
    A = []
    while len(A) < int(3200 * dense):
        th = rng.uniform(-spread, spread); reach = max(rr * np.exp(-((th - t0) / bw) ** 2) for t0, bw, rr in lob); r = R * np.sqrt(rng.uniform(0.02, 1))
        if r < R * reach * (0.92 + 0.08 * rng.random()): A.append((cx + np.sin(th) * r * 0.95, by - np.cos(th) * r))
    A = np.array(A); nodes = [np.array([cx, by])]; par = [-1]
    for t0, bw, rr in [(0, 1, 1)] + lob:                                                                  # a short trunk, then one main stem into each lobe, so the net has somewhere to start from
        j = 0 if t0 == 0 else tr0; steps = 5 if t0 == 0 else int(R * rr * 0.3 / 4)
        for k in range(steps):
            th = t0 * min(1, (k + 1) / 6) + rng.normal(0, 0.05); nodes.append(nodes[j] + np.array([np.sin(th), -np.cos(th)]) * 4.0); par.append(j); j = len(nodes) - 1
        if t0 == 0: tr0 = j
    dummy = 0; alive = np.ones(len(A), bool); D, DI, DK = 4.0, 30.0, 5.0
    for it in range(420):
        if not alive.any(): break
        N = np.array(nodes); tr = cKDTree(N); d, j = tr.query(A[alive]); idx = np.where(alive)[0]; pull = {}
        for a_i, dd, jj in zip(idx, d, j):
            if dd < DI: pull.setdefault(jj, []).append(unit(A[a_i] - N[jj]))
        if not pull: break
        for jj, vs in pull.items():
            v = unit(np.sum(vs, axis=0) + rng.normal(0, 0.12, 2)); nodes.append(N[jj] + v * D); par.append(jj)
        N = np.array(nodes); d2, _ = cKDTree(N).query(A); alive &= d2 > DK
    n = len(nodes); kids = [[] for _ in range(n)]
    for i in range(1, n): kids[par[i]].append(i)
    size = np.ones(n)
    for i in range(n - 1, 0, -1): size[par[i]] += size[i]
    dead = np.zeros(n, bool)                                                                             # a stem does not grow a comb of barbs: a twig of a few steps on a stout branch is dropped
    for i in range(1, n):
        if size[i] <= 6 and size[par[i]] > 40: dead[i] = True
        if dead[par[i]]: dead[i] = True
    kids = [[k for k in ks if not dead[k]] for ks in kids]
    rad = np.zeros(n)
    for i in range(n - 1, -1, -1): rad[i] = 1.5 if not kids[i] else min(9.0, (sum(rad[k] ** 3.2 for k in kids[i])) ** (1 / 3.2))
    dep = np.zeros(n)
    for i in range(1, n): dep[i] = dep[par[i]] + 1
    bow = vnoise((h, w), 60, rng, 2) * 26                                                               # the fan is not flat: it bows toward and away from the eye
    for i in range(1, n):
        if dead[i]: continue
        a, b = nodes[par[i]], nodes[i]; t = min(1, dep[i] / (dep.max() * 0.55)); c = mix(base, tip, t ** 0.7) * rng.uniform(0.93, 1.05)
        za = bow[int(np.clip(a[1], 0, h - 1)), int(np.clip(a[0], 0, w - 1))]; zb = bow[int(np.clip(b[1], 0, h - 1)), int(np.clip(b[0], 0, w - 1))]
        P.tube((a[0], a[1], za), (b[0], b[1], zb), rad[par[i]] if rad[par[i]] < rad[i] * 1.6 else rad[i] * 1.25, rad[i], c)
    # its holdfast: a low spreading foot on the rock
    for k in range(7): P.ball(cx + rng.uniform(-11, 11), by + rng.uniform(-2, 5), 0, rng.uniform(5, 9), mix(base, (0.3, 0.26, 0.24), 0.5))
    im = P.finish(grain=0.25, grain_cell=1.2, ao=0.3, spec=0.05, speck=(0.05, 0.5, polyp))
    # (owner: "Make it bolder") the web between the branches: a living fan is a net with tissue and polyps across it, and at the
    # game's size bare branches are hairlines. A thin skin of its own colour lies in the meshes, uneven, open at the rim.
    A = np.asarray(im).astype(float) / 255; al = A[..., 3]; web = ndimage.gaussian_filter(al, 7) ; web = np.clip((web - 0.16) / 0.25, 0, 1) * (0.66 + 0.26 * vnoise(al.shape, 18, rng, 2))
    wc = mix(base, tip, 0.45) * 0.92; out = np.zeros_like(A); out[..., 3] = al + web * (1 - al); k = (al / np.maximum(out[..., 3], 1e-6))[..., None]; out[..., :3] = A[..., :3] * k + wc[None, None] * (1 - k)
    from PIL import Image as _I
    return crop(_I.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), 'RGBA'))

# ---------- branching stony coral: it forks in the round, every branch thinner than its parent, turning up to the light ----------
def staghorn(seed, base=(0.58, 0.46, 0.28), tip=(0.96, 0.90, 0.68), w=460, h=360, r0=13.0, fork=(2, 3), up=0.12, table=False, tipcol=None):
    P = Piece(w, h, seed); rng = P.rng; by = h - 10
    def perp(d):
        a = unit(np.cross(d, unit(rng.normal(0, 1, 3)))); return a
    def rot(d, ax, ang): return unit(d * np.cos(ang) + np.cross(ax, d) * np.sin(ang) + ax * np.dot(ax, d) * (1 - np.cos(ang)))
    def nubs(p, q, r, c):                                                                                 # corallites: the small raised cups that cover every branch
        L = np.linalg.norm(q - p); d = unit(q - p)
        for _ in range(int(L * r * 0.16)):
            t = rng.random(); ax = perp(d); s = p + (q - p) * t + ax * r * 0.82; P.ball(s[0], s[1], s[2], r * rng.uniform(0.2, 0.34), c * rng.uniform(0.98, 1.1))
    def grow(p, d, r, gen):
        L = r * rng.uniform(4.2, 7.5) + 12; segs = 3
        for s in range(segs):
            d = unit(d + np.array([0, -up, 0]) + rng.normal(0, 0.1, 3)); q = p + d * L / segs; t = 1 - r / r0; c = mix(base, tip, np.clip(t * 1.15, 0, 1) ** 1.6)
            P.tube(p, q, r, r * 0.93, c); nubs(p, q, r, c); p = q; r *= 0.93
        if r < 2.6 or gen > 7:
            P.ball(p[0], p[1], p[2], r * 1.02, mix(tip, tipcol, 0.8) if tipcol is not None else np.asarray(tip) * 1.03); return
        k = rng.integers(fork[0], fork[1] + 1); ax0 = perp(d)
        for i in range(k):
            ax = rot(ax0, d, i * 2 * np.pi / k + rng.uniform(-0.5, 0.5)); grow(p, rot(d, ax, rng.uniform(0.5, 1.05)), r * rng.uniform(0.62, 0.8), gen + 1)
    if table:                                                                                            # a table: a short stalk, a plate of fused branches seen a little from above, a carpet of short twigs standing on it
        cx = w / 2; ty = by - 58; RX, RZ = w * 0.44, 70.0; P.tube((cx, by, 0), (cx + rng.uniform(-6, 6), ty + 8, 0), 24, 17, np.asarray(base) * 0.8)
        for k in range(8): P.ball(cx + rng.uniform(-22, 22), by + rng.uniform(-2, 5), 0, rng.uniform(9, 15), np.asarray(base) * 0.75)
        edge = lambda a: 1 + 0.10 * np.sin(a * 3 + 1.3) + 0.07 * np.sin(a * 7 + 0.4)                     # the plate's rim wanders
        for k in range(1500):
            a = rng.uniform(0, 2 * np.pi); rr = np.sqrt(rng.random()) * edge(a); x = cx + np.cos(a) * RX * rr; z = np.sin(a) * RZ * rr; y = ty - 0.24 * z + 5 * (rr ** 2)
            P.ball(x, y + 4, z, rng.uniform(4.5, 7), np.asarray(base) * (0.62 + 0.2 * rr), flat=0.7)                                # the plate, darker beneath and toward its middle
            if rng.random() < 0.72:
                hh = rng.uniform(7, 17) * (0.7 + 0.5 * rr); P.tube((x, y, z), (x + rng.uniform(-2.5, 2.5), y - hh, z), 2.7, 1.7, mix(base, tip, 0.45), mix(tip, tipcol if tipcol is not None else tip, 0.75))
    else:
        for i in range(rng.integers(2, 4)):
            grow(np.array([w / 2 + rng.uniform(-26, 26), by, rng.uniform(-8, 8)]), unit([rng.uniform(-0.9, 0.9), -1, rng.uniform(-0.4, 0.4)]), r0 * rng.uniform(0.8, 1.0), 0)
        for k in range(9): P.ball(w / 2 + rng.uniform(-40, 40), by + rng.uniform(-3, 6), rng.uniform(-6, 6), rng.uniform(8, 15), np.asarray(base) * 0.85)
    return crop(P.finish(grain=0.5, grain_cell=1.4, ao=0.6, spec=0.06))

# ---------- brain coral: a dome, its whole skin one maze of ridges with a groove along each ----------
def brain(seed, ridge=(0.76, 0.64, 0.32), valley=(0.30, 0.31, 0.18), w=420, h=270, cell=9.0):
    P = Piece(w, h, seed); rng = P.rng; W, H = P.W, P.H; yy, xx = np.mgrid[0:H, 0:W].astype(float)
    a, b = W * 0.47, H * 1.12; cx, by = W / 2, H - 8 * SS; sink = 0.26                                   # a dome sitting in the rock: its widest part is under the ground
    out = 1 + 0.04 * (vnoise((H, W), 50 * SS, rng, 2) - 0.5) * 2                                          # the dome is lumpy, never a drawn half-circle
    u = (xx - cx) / (a * out); v = (by - yy) / (b * out) + sink; rr = u * u + v * v; m = (rr < 1) & (yy < by + 8 * SS * (vnoise((H, W), 14 * SS, rng, 2) - 0.5))
    dome = np.sqrt(np.clip(1 - rr, 0, 1)) * a * 0.75
    # the maze is laid on the dome, so it is drawn out toward the edges as the skin turns away
    su = np.arcsin(np.clip(u, -1, 1)) * a * 1.25; sv = np.arcsin(np.clip(v, -1, 1)) * b * 1.2
    T = rng.normal(0, 1, (H * 5, W * 3)); T = ndimage.gaussian_filter(T, cell * SS * 0.42) - ndimage.gaussian_filter(T, cell * SS * 0.9); T /= T.std()
    pat = ndimage.map_coordinates(T, [np.clip(sv + H * 2, 0, H * 5 - 1), np.clip(su + W * 1.5, 0, W * 3 - 1)], order=1)
    rg = np.tanh(pat * 2.6); top = np.clip((pat - 0.75) / 0.5, 0, 1)                                       # ridges and valleys; the fine groove along a ridge's crest
    bump = rg * 3.2 - top * 2.0
    P.Z[m] = (dome + bump * SS)[m]; k = np.clip(rg * 0.5 + 0.5, 0, 1)[..., None]
    col = np.asarray(valley)[None, None] * (1 - k) + np.asarray(ridge)[None, None] * k; col = col * (1 - 0.35 * top[..., None])
    col *= (0.86 + 0.28 * vnoise((H, W), 30 * SS, rng, 2))[..., None]
    P.C[m] = col[m]
    return crop(P.finish(grain=0.3, grain_cell=1.0, ao=0.5, spec=0.05))

# ---------- boulder coral: lobes and knobs grown into one mass, its skin finely pitted ----------
def boulder(seed, col=(0.66, 0.56, 0.74), w=520, h=280, knob=1.0):
    P = Piece(w, h, seed); rng = P.rng; by = h - 8; cx = w / 2
    for k in range(rng.integers(5, 8)):                                                                   # a few big lobes of different heights, then knobs over them
        x = cx + rng.uniform(-0.26, 0.26) * w; r = rng.uniform(0.09, 0.17) * w; y = by - r * rng.uniform(0.45, 0.95); z = rng.uniform(-30, 30); c = np.asarray(col) * rng.uniform(0.88, 1.08)
        P.ball(x, y, z, r, c, flat=0.9)
        for j in range(int(26 * knob)):
            a = rng.uniform(-np.pi, 0); e = rng.uniform(-1, 1); rr = r * rng.uniform(0.14, 0.3); P.ball(x + np.cos(a) * r * 0.86 * np.sqrt(1 - e * e * 0.5), y + np.sin(a) * r * 0.86, z + e * r * 0.55 + r * 0.4, rr, c * rng.uniform(0.95, 1.1), flat=0.9)
    return crop(P.finish(grain=0.7, grain_cell=1.1, ao=0.75, spec=0.03, speck=(0.10, 0.45, np.asarray(col) * 0.45), melt=5.0))

# ---------- a soft tree coral: a pale, half-clear trunk full of white needles, its arms ending in crowded heads of polyps ----------
def softtree(seed, flesh=(0.90, 0.74, 0.72), head=(0.86, 0.16, 0.24), w=420, h=440, open_=False, needle=(0.98, 0.95, 0.92)):
    P = Piece(w, h, seed); rng = P.rng; by = h - 10; flesh = np.asarray(flesh); head = np.asarray(head)
    def rot2(d, ang): c, s_ = np.cos(ang), np.sin(ang); return unit([d[0] * c - d[1] * s_, d[0] * s_ + d[1] * c, d[2] + rng.uniform(-0.25, 0.25)])
    def cluster(p, r):                                                                                   # a head: many small polyps packed on a knob, each a bead with a paler mouth
        for k in range(int(r * r * 0.9)):
            v = unit(rng.normal(0, 1, 3)); q = p + v * r * rng.uniform(0.5, 1.0) * np.array([1.25, 0.9, 1]); pr = rng.uniform(1.3, 2.3); c = head * rng.uniform(0.78, 1.15); P.ball(q[0], q[1], q[2], pr, c, gloss=0.05)
            if rng.random() < 0.5: P.ball(q[0] + v[0] * pr * 0.5, q[1] + v[1] * pr * 0.5, q[2] + pr * 0.8, pr * 0.42, mix(c, (1, 0.9, 0.85), 0.6))
    def grow(p, d, r, gen):
        L = r * rng.uniform(2.6, 4.4) + (16 if open_ else 6)
        for s_ in range(3):
            d = unit(d + np.array([0, -0.10, 0]) + rng.normal(0, 0.09, 3)); q = p + d * L / 3; P.tube(p, q, r * rng.uniform(0.92, 1.1), r * 0.94, mix(flesh, head, 0.10 * gen) * rng.uniform(0.94, 1.05), gloss=0.0)
            if gen >= 1 and rng.random() < (0.25 if open_ else 0.7): cluster(q + unit(rng.normal(0, 1, 3)) * r * 0.9, r * 0.9 + 4)      # heads crowd the arms too, not only their ends
            for k in range(int(L * r * 0.16)):                                                            # the white needles that stiffen it, lying along the flesh
                t = rng.random(); s0 = p + (q - p) * t + np.array([rng.uniform(-r, r) * 0.7, 0, r * 0.75]); P.tube(s0, s0 + d * rng.uniform(4, 9), 0.7, 0.45, needle)
            p = q; r *= 0.94
        if r < (2.6 if open_ else 5.0) or gen > (7 if open_ else 5): cluster(p, r * (2.6 if open_ else 3.2) + 4); return
        k = rng.integers(2, 4)
        for i in range(k): grow(p, rot2(d, (i - (k - 1) / 2) * rng.uniform(0.6, 1.0) + rng.uniform(-0.2, 0.2)), r * rng.uniform(0.6, 0.76), gen + 1)
        if not open_ and rng.random() < 0.6: cluster(p + np.array([0, 0, r]), r * 1.6)
    grow(np.array([w / 2.0, by, 0.0]), unit([rng.uniform(-0.15, 0.15), -1, 0]), 21.0 if open_ else 18.0, 0)
    for k in range(6): P.ball(w / 2 + rng.uniform(-16, 16), by + rng.uniform(-2, 4), 0, rng.uniform(9, 14), mix(flesh, (0.7, 0.55, 0.3), 0.5))
    return crop(P.finish(grain=0.7, grain_cell=1.6, ao=0.55, spec=0.03, translucent=0.6))

# ---------- a barrel sponge: a great ribbed cup, rough as bark, open at the top ----------
def barrel(seed, col=(0.58, 0.30, 0.26), w=300, h=340):
    P = Piece(w, h, seed); rng = P.rng; W, H = P.W, P.H; yy, xx = np.mgrid[0:H, 0:W].astype(float); cx = W / 2; top, bot = H * 0.14, H - 8 * SS
    top = top + (vnoise((H, W), 22 * SS, rng, 2)[0][None, :] - 0.5) * 26 * SS                                # a ragged, uneven lip
    t = np.clip((yy - top) / (bot - top), 0, 1); half = W * (0.30 + 0.16 * np.sin(np.pi * (0.12 + 0.75 * t)) - 0.05 * t) * (1 + 0.05 * (vnoise((H, W), 40 * SS, rng, 2) - 0.5))
    u = (xx - cx) / half; m = (np.abs(u) < 1) & (yy > top) & (yy < bot)
    ang = np.arcsin(np.clip(u, -1, 1)); ribs = np.sin(ang * 7 + 7.0 * vnoise((H, W), 60 * SS, rng, 2) + 1.5 * t)                 # ribs that run up it and wander
    z = np.sqrt(np.clip(1 - u * u, 0, 1)) * half * 0.8 + (np.abs(ribs) ** 0.5 * np.sign(ribs)) * 13 * SS + (vnoise((H, W), 7 * SS, rng, 3) - 0.5) * 16 * SS
    P.Z[m] = z[m]; c = np.asarray(col)[None, None] * (0.8 + 0.3 * (ribs[..., None] * 0.5 + 0.5)) * (0.85 + 0.3 * vnoise((H, W), 12 * SS, rng, 2))[..., None]; P.C[m] = c[m]
    # the mouth: a rim, and the dark inside seen a little from above
    ry = H * 0.055; e = ((xx - cx) / (W * 0.27)) ** 2 + ((yy - top - ry * 1.3) / ry) ** 2; e = e * (0.8 + 0.5 * vnoise((H, W), 16 * SS, rng, 2)); mo = (e < 1) & m; rim = (e < 1.5) & ~mo & m
    P.C[rim] = P.C[rim] * 1.12
    P.Z[mo] = W * 0.1 + (1 - e[mo]) * -30; P.C[mo] = np.asarray(col) * (0.10 + 0.25 * np.clip((yy - top) / ry, 0, 1)[mo])[..., None]
    return crop(P.finish(grain=0.9, grain_cell=1.8, ao=0.5, spec=0.02))

# ---------- tube sponges: a cluster of open tubes of different heights from one foot ----------
def tubes(seed, col=(0.74, 0.72, 0.26), w=260, h=330):
    P = Piece(w, h, seed); rng = P.rng; by = h - 10
    for k in range(rng.integers(4, 7)):
        x = w / 2 + rng.uniform(-60, 60); z = rng.uniform(-30, 30); L = rng.uniform(0.35, 0.92) * (h - 40); r = rng.uniform(13, 21); lean = rng.uniform(-0.22, 0.22); c = np.asarray(col) * rng.uniform(0.85, 1.1); p = np.array([x, by, z])
        for s_ in range(8):
            q = p + np.array([lean * L / 8 + rng.uniform(-2, 2), -L / 8, 0]); rr = r * (0.8 + 0.28 * np.sin(np.pi * (s_ + 1) / 9)); P.tube(p, q, rr, rr, c * (0.9 + 0.02 * s_)); p = q
        for a in np.linspace(0, 2 * np.pi, 40): P.ball(p[0] + np.cos(a) * r * 0.86, p[1] + np.sin(a) * r * 0.30 - 2, z + np.sin(a) * 3 + r, 3.0, c * 1.12)      # the lip
        for a in np.linspace(0, 2 * np.pi, 26):
            for f in (0.25, 0.55): P.ball(p[0] + np.cos(a) * r * f, p[1] + np.sin(a) * r * 0.2 - 1, z + r * 1.05, 4, c * 0.12)                                   # the dark bore
    for k in range(7): P.ball(w / 2 + rng.uniform(-60, 60), by + rng.uniform(-2, 5), rng.uniform(-10, 20), rng.uniform(10, 18), np.asarray(col) * 0.7)
    return crop(P.finish(grain=0.8, grain_cell=1.5, ao=0.55, spec=0.04))

# ---------- a wire bush: black coral, long springy wires from one root, each its own curve ----------
def wires(seed, col=(0.13, 0.12, 0.13), w=380, h=400, n=46):
    P = Piece(w, h, seed); rng = P.rng; by = h - 8
    for k in range(n):
        a = rng.normal(-0.25, 0.55); L = rng.uniform(0.5, 1.0) * (h - 30); p = np.array([w / 2 + rng.uniform(-8, 8), by, rng.uniform(-10, 10)]); d = np.array([np.sin(a), -np.cos(a), 0]); bend = rng.uniform(-0.05, 0.05); r = rng.uniform(1.2, 1.9)
        for s_ in range(24):
            d = unit(d + np.array([bend * (1 + s_ * 0.08), 0.004 * s_, 0]) + rng.normal(0, 0.012, 3)); q = p + d * L / 24; P.tube(p, q, r, r * 0.97, np.asarray(col) * rng.uniform(0.9, 1.5)); p = q; r *= 0.97
    for k in range(6): P.ball(w / 2 + rng.uniform(-12, 12), by + rng.uniform(-2, 4), 0, rng.uniform(6, 10), (0.2, 0.18, 0.17))
    return crop(P.finish(grain=0.15, ao=0.3, spec=0.2, speck=(0.04, 0.5, (0.5, 0.48, 0.42))))

# ---------- an anemone: a short stout column and a crown of soft arms, each paler at its tip ----------
def anemone(seed, column=(0.50, 0.21, 0.24), arm=(0.80, 0.72, 0.58), tipc=(0.98, 0.94, 0.86), w=300, h=230):
    P = Piece(w, h, seed); rng = P.rng; by = h - 8; cx = w / 2; top = by - 46
    for s_ in range(12): t = s_ / 11; P.ball(cx, by - t * 46, 0, 56 * (0.86 + 0.16 * np.sin(np.pi * t)) , np.asarray(column) * (0.85 + 0.2 * t), flat=0.8)
    for k in range(300):
        a = rng.uniform(0, 2 * np.pi); rr = np.sqrt(rng.random()) * 50; p = np.array([cx + np.cos(a) * rr, top - 6 + np.sin(a) * rr * 0.25, np.sin(a) * rr + 20]); d = unit([np.cos(a) * 1.3 * rr / 50 + rng.uniform(-0.3, 0.3), -1, np.sin(a) * 0.6]); L = rng.uniform(46, 96); r = rng.uniform(3.6, 5.2); sw = rng.uniform(-0.12, 0.12)
        for s_ in range(9):
            d = unit(d + np.array([sw + 0.10 * np.sign(d[0]) * (s_ / 8), 0.16, 0])); q = p + d * L / 9; P.tube(p, q, r, r * 0.89, mix(arm, tipc, (s_ / 8) ** 2), gloss=0.05); p = q; r *= 0.89
        P.ball(p[0], p[1], p[2], r * 1.5, tipc, gloss=0.1)
    return crop(P.finish(grain=0.15, ao=0.55, spec=0.10, translucent=0.5))

# ---------- blade coral: broad flattened blades that fork like antlers, pale at their rounded ends ----------
def blades(seed, base=(0.52, 0.40, 0.20), tip=(0.94, 0.84, 0.52), w=460, h=330):
    P = Piece(w, h, seed); rng = P.rng; by = h - 8
    def grow(p, d, r, gen):
        L = rng.uniform(34, 60)
        for s_ in range(4):
            d = unit(d + np.array([0, -0.08, 0]) + rng.normal(0, 0.06, 3) * [1, 1, 0.3]); q = p + d * L / 4; t = np.clip(gen / 3.5 + s_ / 14, 0, 1); P.tube(p, q, r, r * 0.97, mix(base, tip, t ** 1.5), flat=0.45); p = q; r *= 0.97
        if gen >= 3 or r < 9: P.ball(p[0], p[1], p[2], r * 1.08, tip, flat=0.45); return
        for sgn in (-1, 1):
            a = sgn * rng.uniform(0.3, 0.62); c, s2 = np.cos(a), np.sin(a); grow(p, unit([d[0] * c - d[1] * s2, d[0] * s2 + d[1] * c, d[2] + rng.uniform(-0.3, 0.3)]), r * rng.uniform(0.74, 0.88), gen + 1)
    for k in range(rng.integers(4, 7)): grow(np.array([w / 2 + rng.uniform(-70, 70), by, rng.uniform(-40, 40)]), unit([rng.uniform(-0.6, 0.6), -1, 0]), rng.uniform(15, 21), 0)
    return crop(P.finish(grain=0.6, grain_cell=1.3, ao=0.7, spec=0.04, speck=(0.06, 0.4, np.asarray(base) * 0.7)))

# ---------- a giant kelp frond (10.21.0, owner: "too many parallel kelp... it's just kind of horizontal. It doesn't look natural";
# "make them like a PNG"): two or three stipes twined up from one holdfast, a gas bladder at every blade's foot, and blades
# of different lengths that all stream one way with the current and droop, crowded toward the top where the frond is young.
# Never a ladder: no two blades leave at the same angle, they come in uneven groups, and a stretch of stipe is bare. ----------
def kelp(seed, hm, ppm=40, cur=1):
    H = int(hm * ppm) + 30; Wd = 330; P = Piece(Wd, H, seed); rng = P.rng; by = H - 6; cx = Wd / 2
    stipe = np.array([0.34, 0.30, 0.17]); b0 = np.array([0.38, 0.36, 0.21]); b1 = np.array([0.58, 0.55, 0.33]); bulb = np.array([0.54, 0.50, 0.29])   # dull olive-brown, never yellow (a first bake was bright gold)
    def blade(p, side, L, wmax, z, young=False):
        a = side * np.radians(rng.uniform(18, 62)) if not young else side * np.radians(rng.uniform(4, 28)); droop = rng.uniform(0.9, 1.9) * (0.5 if young else 1); wav = rng.uniform(0, 6.28); n = max(8, int(L / 4)); tone = rng.uniform(0.82, 1.12)
        q = np.array([p[0], p[1], z]); P.ball(q[0] + np.sin(a) * 3, q[1] - np.cos(a) * 3, z + 1, rng.uniform(2.6, 3.6), bulb * tone, gloss=0.08)      # the bladder
        for i in range(n):
            s_ = i / (n - 1); ang = a + side * droop * s_ ** 1.5 + 0.22 * np.sin(wav + s_ * 7)                   # it leaves upward and falls away down the current, rippling
            d = np.array([np.sin(ang), -np.cos(ang), 0.0]); nq = q + d * (L / n); r = wmax * 0.5 * (np.sin(np.pi * (0.06 + 0.94 * s_)) ** 0.75) * (1 + 0.12 * np.sin(wav * 2 + s_ * 19)) + 0.7
            P.tube(q, nq, r, r, mix(b0, b1, 0.25 + 0.75 * s_) * tone, flat=0.22); q = nq
    nst = 1 if hm <= 5 else int(rng.integers(2, 4)); z0 = 0; curl = [1.5, 5.0, 12.0, 3.0, 18.0, 8.0][seed % 6]
    for si in range(nst):
        # (owner: "they're all the same curviness") a frond's own curl, from nearly straight to strongly bowed
        ph = rng.uniform(0, 6.28); A = curl * rng.uniform(0.6, 1.3); lam = rng.uniform(170, 460); top = by - (H - 40) * (1.0 if si == 0 else rng.uniform(0.62, 0.95)); x0 = cx + rng.uniform(-7, 7)
        def at(y): t = (by - y); return x0 + A * np.sin(t / lam * 6.28 + ph) * min(1, t / 60) + cur * 0.02 * t
        y = by; pts = []
        while y > top: pts.append((at(y), y)); y -= 5
        for (xa, ya), (xb, yb) in zip(pts[:-1], pts[1:]): P.tube((xa, ya, z0), (xb, yb, z0), 2.3, 2.3, stipe * rng.uniform(0.9, 1.08))
        # blades: in uneven groups, with bare lengths between; few low down, crowded at the top
        y = by - rng.uniform(25, 60)
        while y > top + 10:
            u = (by - y) / max(1, by - top); grp = int(rng.integers(1, 3)) if rng.random() < 0.28 + 0.42 * u else 0    # (owner: "a bit too thick and dark") fewer blades, and slimmer
            for k in range(grp):
                yy_ = y - k * rng.uniform(3, 9); side = cur if rng.random() < 0.78 else -cur; L = rng.uniform(46, 112) * (0.75 if side != cur else 1) * (0.8 + 0.3 * u)
                blade((at(yy_), yy_), side, L, rng.uniform(5, 8.5), z0 + rng.uniform(-6, 6))
            y -= rng.uniform(16, 38) * (1.6 - 0.8 * u)
        for k in range(int(rng.integers(4, 7))): blade((at(top + 4 + k * 3), top + 4 + k * 3), cur if rng.random() < 0.6 else -cur, rng.uniform(36, 74), rng.uniform(4.5, 7), z0 + rng.uniform(-4, 4), young=True)   # the growing tip
        z0 -= 9
    for k in range(16):                                                                                  # the holdfast: a tangle of rootlike haptera gripping the rock
        a = rng.uniform(-1.4, 1.4); L = rng.uniform(8, 22); P.tube((cx + rng.uniform(-5, 5), by - rng.uniform(2, 12), 0), (cx + np.sin(a) * L, by + 2 + rng.uniform(0, 4), rng.uniform(-6, 6)), 2.6, 1.3, stipe * rng.uniform(0.8, 1.0))
    im = P.finish(grain=0.55, grain_cell=2.2, ao=0.35, spec=0.05, translucent=0.55)
    A = np.asarray(im).copy()                                                                           # (owner: "the bottom of the kelp stock doesn't fade into the sand") its foot thins away over the last half metre: it is stood a little into the seabed
    ramp = np.clip((A.shape[0] - np.arange(A.shape[0])) / 22.0, 0, 1) ** 1.3; A[..., 3] = (A[..., 3] * ramp[:, None]).astype(np.uint8)
    from PIL import Image as _I2
    im = _I2.fromarray(A, 'RGBA'); a = A[..., 3]; ys = np.where(a.max(axis=1) > 12)[0]; return im.crop((0, max(0, ys.min() - 2), im.width, im.height))
