# (10.0.0, owner: big set objects are "modelled, lit, baked", never flat shapes; "one tool for the game") A small solid
# renderer for the bakes, grown out of tools/bake_collar.py's ray-caster: a picture is a box of the world seen from the
# side, straight on or a little from above (`pitch`), every pixel one ray. Solids are laid into a depth buffer one at a
# time (cylinders, spheres, spheroids, boxes, rings, chains of tube), each only inside its own box of pixels, and the
# buffers (depth, normal, material, part) are then shaded by the bake that asked for them.
#   s = Scene(x0, x1, y0, y1, ppm, ss, pitch)      the picture's box in metres (y up), pixels to the metre, supersampling
#   s.cyl(p0, p1, r, mat) ...                      points are in the world (x along, y up, z toward the viewer)
#   with s.frame(yaw, origin): ...                 a thing turned about the vertical
#   s.U(x, su, z)                                  the world point at depth z that lands at height su in the picture
# Used by tools/bake_station.py.
import numpy as np
from contextlib import contextmanager
from scipy import ndimage

def unit(v):
    v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

class Scene:
    def __init__(s, x0, x1, y0, y1, ppm, ss=2, pitch=0.0):
        s.x0, s.x1, s.y0, s.y1, s.ppm, s.ss = x0, x1, y0, y1, ppm, ss; s.k = ppm * ss
        s.W, s.H = int(round((x1 - x0) * s.k)), int(round((y1 - y0) * s.k))
        s.depth = np.full((s.H, s.W), -1e9, np.float32); s.nrm = np.zeros((s.H, s.W, 3), np.float32)
        s.mat = np.full((s.H, s.W), -1, np.int16); s.part = np.zeros((s.H, s.W), np.int16)
        s.c, s.s = np.cos(pitch), np.sin(pitch)
        s.P = np.array([[1, 0, 0], [0, s.c, -s.s], [0, s.s, s.c]])      # world to view: seen from a little above
        s.M = np.eye(3); s.o = np.zeros(3); s.cur = 0

    # ---- frames ----
    def U(s, x, su, z=0.0): return np.array([x, (su + z * s.s) / s.c, z])
    def V(s, p): return s.P @ (s.M @ np.asarray(p, float) + s.o)
    def D(s, d): return s.P @ (s.M @ np.asarray(d, float))
    def su(s, p): return s.V(p)[1]
    @contextmanager
    def frame(s, yaw=0.0, origin=(0, 0, 0)):
        M0, o0 = s.M, s.o; c, n = np.cos(yaw), np.sin(yaw)
        s.M = M0 @ np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]); s.o = M0 @ np.asarray(origin, float) + o0
        try: yield
        finally: s.M, s.o = M0, o0

    # ---- the pixels a solid can touch ----
    def _box(s, cx, cy, ex, ey):
        i0 = max(0, int(np.floor((cx - ex - s.x0) * s.k)) - 1); i1 = min(s.W, int(np.ceil((cx + ex - s.x0) * s.k)) + 1)
        j0 = max(0, int(np.floor((s.y1 - cy - ey) * s.k)) - 1); j1 = min(s.H, int(np.ceil((s.y1 - cy + ey) * s.k)) + 1)
        if i1 <= i0 or j1 <= j0: return None
        px = s.x0 + (np.arange(i0, i1) + 0.5) / s.k; py = s.y1 - (np.arange(j0, j1) + 0.5) / s.k
        DX, DY = np.meshgrid(px - cx, py - cy)
        return (slice(j0, j1), slice(i0, i1)), DX, DY

    def _put(s, sl, hit, z, n, mat):
        d = s.depth[sl]; sel = hit & (z > d)
        if not sel.any(): return
        d[sel] = z[sel]; s.nrm[sl][sel] = n[sel]; s.mat[sl][sel] = mat; s.part[sl][sel] = s.cur

    # ---- solids (view space underneath) ----
    def sph(s, c, r, mat, view=False):
        c = np.asarray(c, float) if view else s.V(c); b = s._box(c[0], c[1], r, r)
        if b is None: return
        sl, dx, dy = b; q = r * r - dx * dx - dy * dy; hit = q >= 0; dz = np.sqrt(np.where(hit, q, 0))
        s._put(sl, hit, c[2] + dz, np.stack([dx, dy, dz], -1) / r, mat)

    def spheroid(s, c, axis, a, r, mat, half=False, view=False):
        """a body of revolution: r across, a along its axis; `half` keeps only the side the axis points to (a domed head)"""
        c = np.asarray(c, float) if view else s.V(c); ax = unit(axis) if view else unit(s.D(axis)); e = max(a, r)
        b = s._box(c[0], c[1], e, e)
        if b is None: return
        sl, dx, dy = b; m = (r / a) ** 2 - 1; ee = dx * ax[0] + dy * ax[1]
        A = 1 + m * ax[2] ** 2; B = 2 * m * ee * ax[2]; C = dx * dx + dy * dy + m * ee * ee - r * r
        disc = B * B - 4 * A * C; hit = disc >= 0; dz = (-B + np.sqrt(np.where(hit, disc, 0))) / (2 * A)
        qa = ee + dz * ax[2]
        if half:
            hit &= qa >= 0
        n = np.stack([dx + m * qa * ax[0], dy + m * qa * ax[1], dz + m * qa * ax[2]], -1); n /= (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)
        s._put(sl, hit, c[2] + dz, n, mat)

    def cyl(s, p0, p1, r, mat, caps=True, view=False):
        p0 = np.asarray(p0, float) if view else s.V(p0); p1 = np.asarray(p1, float) if view else s.V(p1)
        c = (p0 + p1) / 2; L = np.linalg.norm(p1 - p0) / 2
        if L < 1e-6: return
        a = (p1 - p0) / (2 * L); ex = abs(a[0]) * L + r; ey = abs(a[1]) * L + r
        b = s._box(c[0], c[1], ex, ey)
        if b is None: return
        sl, dx, dy = b; e = dx * a[0] + dy * a[1]
        best = np.full(dx.shape, -1e9); n = np.zeros(dx.shape + (3,)); A = 1 - a[2] ** 2
        if A > 1e-9:
            B = -2 * e * a[2]; C = dx * dx + dy * dy - e * e - r * r; disc = B * B - 4 * A * C; ok = disc >= 0
            dz = (-B + np.sqrt(np.where(ok, disc, 0))) / (2 * A); qa = e + dz * a[2]; hit = ok & (np.abs(qa) <= L)
            best = np.where(hit, dz, best)
            n[hit] = (np.stack([dx - qa * a[0], dy - qa * a[1], dz - qa * a[2]], -1) / r)[hit]
        if caps and abs(a[2]) > 1e-6:
            sg = np.sign(a[2]); dz = (sg * L - e) / a[2]; q2 = dx * dx + dy * dy + dz * dz - (sg * L) ** 2
            hit = (q2 <= r * r) & (dz > best); best = np.where(hit, dz, best); n[hit] = sg * a
        s._put(sl, best > -1e8, c[2] + best, n, mat)

    def box(s, c, eu, ev, hu, hv, hw, mat, view=False):
        """a block: centre, two of its directions (the third is their cross), three half sizes"""
        c = np.asarray(c, float) if view else s.V(c)
        eu = unit(eu) if view else unit(s.D(eu)); ev = np.asarray(ev, float) if view else s.D(ev)
        ev = unit(ev - (ev @ eu) * eu); ew = np.cross(eu, ev); E = (eu, ev, ew); h = (hu, hv, hw)
        ex = sum(abs(E[i][0]) * h[i] for i in range(3)); ey = sum(abs(E[i][1]) * h[i] for i in range(3))
        b = s._box(c[0], c[1], ex, ey)
        if b is None: return
        sl, dx, dy = b; hi = np.full(dx.shape, 1e9); lo = np.full(dx.shape, -1e9); ok = np.ones(dx.shape, bool); n = np.zeros(dx.shape + (3,))
        for i in range(3):
            sv = dx * E[i][0] + dy * E[i][1]
            if abs(E[i][2]) < 1e-6: ok &= np.abs(sv) <= h[i]; continue
            a1 = (-h[i] - sv) / E[i][2]; a2 = (h[i] - sv) / E[i][2]; top = np.maximum(a1, a2); lo = np.maximum(lo, np.minimum(a1, a2))
            upd = top < hi; hi = np.where(upd, top, hi); n[upd] = np.sign(E[i][2]) * E[i]
        s._put(sl, ok & (lo <= hi), c[2] + hi, n, mat)

    def cap(s, p0, p1, r, mat, view=False):       # a length of tube with round ends
        s.cyl(p0, p1, r, mat, caps=False, view=view); s.sph(p0, r, mat, view=view); s.sph(p1, r, mat, view=view)

    def chain(s, pts, r, mat, view=False):        # a bent tube through points; r one number or one per point
        pts = [np.asarray(p, float) for p in pts]; rr = np.broadcast_to(np.asarray(r, float), (len(pts),))
        for i in range(len(pts) - 1):
            if abs(rr[i] - rr[i + 1]) < 1e-6: s.cyl(pts[i], pts[i + 1], rr[i], mat, caps=False, view=view)
            else:
                n = max(2, int(np.linalg.norm(pts[i + 1] - pts[i]) / (min(rr[i], rr[i + 1]) * 0.45)))
                for f in np.linspace(0, 1, n, endpoint=False): s.sph(pts[i] + (pts[i + 1] - pts[i]) * f, rr[i] + (rr[i + 1] - rr[i]) * f, mat, view=view)
        for p, q in zip(pts, rr): s.sph(p, q, mat, view=view)

    def ring(s, c, axis, R, r, mat, arc=(0, 2 * np.pi), view=False, ref=(0.3, 1, 0.1)):   # a torus, or an arc of one
        axis = unit(axis); p = unit(np.cross(axis, ref)); q = np.cross(axis, p); c = np.asarray(c, float)
        n = max(8, int(np.ceil(abs(arc[1] - arc[0]) * R / (r * 0.35))))
        for f in np.linspace(arc[0], arc[1], n, endpoint=abs(arc[1] - arc[0]) < 6.28):
            s.sph(c + R * (np.cos(f) * p + np.sin(f) * q), r, mat, view=view)

# ---- shading helpers ----
def noise(shape, sig, rng):
    """smooth noise, mean 0 and deviation 1; made small and enlarged when the grain is coarse"""
    f = max(1, int(sig // 3))
    if f == 1: n = ndimage.gaussian_filter(rng.random(shape), sig, mode='wrap')
    else:
        sm = ndimage.gaussian_filter(rng.random((shape[0] // f + 2, shape[1] // f + 2)), sig / f, mode='wrap')
        n = ndimage.zoom(sm, f, order=1)[:shape[0], :shape[1]]
    return ((n - n.mean()) / (n.std() + 1e-9)).astype(np.float32)

def bump(nrm, h, k):
    """lean the normals by a height field's slope (screen space): dents, pits, plating dished between its frames"""
    gy, gx = np.gradient(h); n = nrm.copy(); n[..., 0] -= gx * k; n[..., 1] += gy * k
    return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)

def cast_shadow(depth, L, k, reach=3.5, steps=34, red=2, bias=0.05, soft=0.12):
    """what stands between a point and the light, found by walking the depth buffer toward the light"""
    d = depth[::red, ::red]; kk = k / red; H, W = d.shape; sh = np.zeros(d.shape, np.float32)
    for dist in np.geomspace(0.06, reach, steps):
        ox, oy = int(round(L[0] * dist * kk)), int(round(-L[1] * dist * kk))
        if ox == 0 and oy == 0: continue
        src = np.full(d.shape, -1e9, np.float32)
        ya, yb = max(0, -oy), min(H, H - oy); xa, xb = max(0, -ox), min(W, W - ox)
        if yb <= ya or xb <= xa: continue
        src[ya:yb, xa:xb] = d[ya + oy:yb + oy, xa + ox:xb + ox]
        sh = np.maximum(sh, np.clip((src - (d + L[2] * dist) - bias) / soft, 0, 1))
    sh = ndimage.gaussian_filter(sh, 1.2)
    return ndimage.zoom(sh, red, order=1)[:depth.shape[0], :depth.shape[1]]

def contact(depth, hit, k, size=0.12, span=0.35):
    """contact shading from the depth: a point with nearer things just round it is in their shade"""
    dz = np.where(hit, depth, depth[hit].min() - 0.3)
    occ = np.clip((ndimage.maximum_filter(dz, size=max(3, int(size * k))) - dz) / span, 0, 1)
    return ndimage.gaussian_filter(occ, k * 0.012), dz

def warp(img, amp_px, sig, rng):
    """the hand's wobble: every pixel moved a hair by a smooth field, so that no edge is ruled"""
    H, W = img.shape[:2]; wx = noise((H, W), sig, rng) * amp_px; wy = noise((H, W), sig, rng) * amp_px
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    return np.dstack([ndimage.map_coordinates(img[..., c], [yy + wy, xx + wx], order=1, mode='constant') for c in range(img.shape[2])])
