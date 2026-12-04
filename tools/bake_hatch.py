# (9.6.1, owner: the tank room "keep it, but make things... more realistic. Make things more look 3D... Remove the
# gradients. Change the colors") The round watertight hatch between the sub's rooms, rendered once as a solid (the small
# ray-caster of tools/bake_collar.py) and baked: a heavy frame plate with a ring of twenty bolts, the door standing proud
# of it with a raised lip, two hinges on its left, six locking dogs round its edge; and its handwheel apart (three
# spokes, a hub, a stem), so the game can still turn it. Painted steel in the talk plate's warm grey, worn at the edges.
# Out: assets/ui/deep/hatch.png, hatch_wheel.png (both 512 px; the door's radius is 0.92 of the picture's 1.25 half-width)
# Usage: python3 tools/bake_hatch.py
import numpy as np
from PIL import Image
from scipy import ndimage

ZBIG = 50.0
def unit(v): v = np.asarray(v, float); return v / np.linalg.norm(v)
TH = np.radians(30)                        # the collar's axis turned 30 degrees toward the viewer
A = unit([np.cos(TH), 0, np.sin(TH)]); U = np.array([0, 1.0, 0]); V = unit(np.cross(A, U))   # V: across the face
if V[0] > 0: V = -V

def put(mask, z, n, m):
    sel = mask & (z > depth); depth[sel] = z[sel]; nrm[sel] = n[sel]; mat[sel] = m

def cylinder(c, a, r, L, m, caps=True):
    """a capped cylinder: centre c, axis a (unit), radius r, half length L; rays come from +z down -z (orthographic)"""
    c = np.asarray(c, float); a = unit(a)
    ext = r + L
    bx = (PX > c[0] - ext - 0.05) & (PX < c[0] + ext + 0.05) & (PY > c[1] - ext - 0.05) & (PY < c[1] + ext + 0.05)
    if not bx.any(): return
    px, py = PX[bx], PY[bx]
    wx, wy, wz = px - c[0], py - c[1], ZBIG - c[2]; d = np.array([0, 0, -1.0])
    wa = wx * a[0] + wy * a[1] + wz * a[2]; da = d @ a
    wpx, wpy, wpz = wx - wa * a[0], wy - wa * a[1], wz - wa * a[2]
    dp = d - da * a
    qa = dp @ dp; qb = 2 * (wpx * dp[0] + wpy * dp[1] + wpz * dp[2]); qc = wpx ** 2 + wpy ** 2 + wpz ** 2 - r * r
    best_t = np.full(px.shape, np.inf); bn = np.zeros(px.shape + (3,))
    if qa > 1e-9:
        disc = qb * qb - 4 * qa * qc; ok = disc >= 0; sq = np.sqrt(np.where(ok, disc, 0))
        t = (-qb - sq) / (2 * qa); s = wa + t * da; hit = ok & (np.abs(s) <= L) & (t > 0)
        P = np.stack([px, py, ZBIG - t], -1); ax = c + s[:, None] * a
        n = (P - ax) / r
        best_t = np.where(hit, t, best_t); bn[hit] = n[hit]
    if caps and abs(da) > 1e-9:
        for sgn in (1, -1):
            t = (sgn * L - wa) / da; P = np.stack([px, py, ZBIG - t], -1); q = P - (c + sgn * L * a)
            hit = (np.einsum('ij,ij->i', q, q) <= r * r) & (t > 0) & (t < best_t)
            best_t = np.where(hit, t, best_t); bn[hit] = sgn * a
    hit = np.isfinite(best_t)
    zz = np.full(PX.shape, -1e9); nn = np.zeros(PX.shape + (3,)); mm = np.zeros(PX.shape, bool)
    idx = np.where(bx); sel = (idx[0][hit], idx[1][hit])
    zz[sel] = ZBIG - best_t[hit]; nn[sel] = bn[hit]; mm[sel] = True
    put(mm, zz, nn, m)

def sphere(c, r, m):
    c = np.asarray(c, float)
    bx = (np.abs(PX - c[0]) < r + 0.02) & (np.abs(PY - c[1]) < r + 0.02)
    dx, dy = PX[bx] - c[0], PY[bx] - c[1]; q = r * r - dx * dx - dy * dy; ok = q >= 0
    dz = np.sqrt(np.where(ok, q, 0)); z = c[2] + dz
    zz = np.full(PX.shape, -1e9); nn = np.zeros(PX.shape + (3,)); mm = np.zeros(PX.shape, bool)
    idx = np.where(bx); sel = (idx[0][ok], idx[1][ok])
    zz[sel] = z[ok]; nn[sel] = np.stack([dx[ok], dy[ok], dz[ok]], -1) / r; mm[sel] = True
    put(mm, zz, nn, m)

def ring(c, axis, R, r, m, n=64):          # a torus, as spheres swept round (close enough to merge into one smooth band)
    n = max(n, int(np.ceil(2 * np.pi * R / (r * 0.3)))); axis = unit(axis); p = unit(np.cross(axis, [0.3, 1, 0.1])); q = np.cross(axis, p)
    for k in range(n):
        f = 2 * np.pi * k / n; sphere(np.asarray(c) + R * (np.cos(f) * p + np.sin(f) * q), r, m)

def tube(p0, p1, r, m):
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float); a = p1 - p0; L = np.linalg.norm(a) / 2
    cylinder((p0 + p1) / 2, a, r, L, m); sphere(p0, r, m); sphere(p1, r, m)


def setup(half, n):
    global PX, PY, depth, nrm, mat, W, H
    W = H = n; xs = np.linspace(-half, half, n); PX, PY = np.meshgrid(xs, -xs)
    depth = np.full((H, W), -1e9); nrm = np.zeros((H, W, 3)); mat = np.full((H, W), -1, int)

def shade(alb_of, name, half):
    hit = mat >= 0
    Ld = unit([-0.5, 0.62, 0.6]); Hh = unit(Ld + np.array([0, 0, 1]))
    dif = np.clip(np.einsum('ijk,k->ij', nrm, Ld), 0, 1); spec = np.clip(np.einsum('ijk,k->ij', nrm, Hh), 0, 1) ** 24
    alb = np.zeros((H, W, 3))
    for k, v in alb_of.items(): alb[mat == k] = v
    rng = np.random.default_rng(5); mott = ndimage.gaussian_filter(rng.random((H, W)), 6); mott = (mott - mott.mean()) / mott.std() * 0.05
    alb = alb * (1 + mott[..., None])
    dz = np.where(hit, depth, depth[hit].min() - 0.3)
    occ = ndimage.gaussian_filter(np.clip((ndimage.maximum_filter(dz, size=int(0.06 * W)) - dz) / 0.2, 0, 1), 3) * 0.5
    fill = np.clip(nrm[..., 2], 0, 1) * 0.3
    col = alb * (np.array([0.2, 0.22, 0.25]) + 0.95 * dif[..., None] + fill[..., None]) * (1 - occ[..., None]) + spec[..., None] * 0.08
    edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.06, 0, 1) * hit
    col = col * (1 - 0.4 * edge[..., None])
    img = np.dstack([np.clip(col, 0, 1), hit.astype(float)])
    Image.fromarray((img * 255).astype(np.uint8), 'RGBA').resize((512, 512), Image.LANCZOS).save('assets/ui/deep/' + name, optimize=True)

Z = np.array([0, 0, 1.0]); X = np.array([1.0, 0, 0]); Y = np.array([0, 1.0, 0])
# the door
setup(1.25, 1536)
cylinder([0, 0, 0], Z, 1.18, 0.05, 0)                                   # the frame plate
ring([0, 0, 0.05], Z, 1.18, 0.03, 0, 120)                               # its rolled edge
for k in range(20):
    f = 2 * np.pi * (k + 0.5) / 20; p = np.array([np.cos(f) * 1.06, np.sin(f) * 1.06, 0.07])
    cylinder(p, Z, 0.045, 0.02, 3); sphere(p + Z * 0.02, 0.03, 3)
cylinder([0, 0, 0.09], Z, 0.92, 0.04, 1)                                # the door
ring([0, 0, 0.13], Z, 0.86, 0.035, 1, 140)                              # its raised lip
cylinder([0, 0, 0.12], Z, 0.6, 0.02, 1)                                 # a stiffening plate on its face
for sy in (0.48, -0.48):                                                # the hinges, on its left
    cylinder([-0.97, sy, 0.12], Y, 0.07, 0.16, 0); cylinder([-0.84, sy, 0.12], X, 0.05, 0.12, 0)
for f in (0.25, 0.75, 1.25, 1.75, 0.0, 1.0):                            # the dogs round its edge
    if f in (1.0,): continue
    d = np.array([np.cos(np.pi * f), np.sin(np.pi * f), 0]); cylinder(d * 0.95 + Z * 0.13, d, 0.035, 0.08, 0); sphere(d * 1.03 + Z * 0.13, 0.04, 0)
sphere([0, 0, 0.14], 0.07, 0)                                           # the wheel's boss on the door
shade({0: (0.34, 0.335, 0.31), 1: (0.27, 0.265, 0.25), 3: (0.48, 0.46, 0.42)}, 'hatch.png', 1.25)
# the wheel, apart (the same scale: 0.6 of the picture's half-width is 0.6 here too)
setup(0.6, 1024)
ring([0, 0, 0.2], Z, 0.45, 0.045, 0, 160)
for k in range(3):
    f = 2 * np.pi * k / 3 - np.pi / 2; tube([0, 0, 0.2], [np.cos(f) * 0.45, np.sin(f) * 0.45, 0.2], 0.026, 0)
cylinder([0, 0, 0.2], Z, 0.085, 0.05, 0); sphere([0, 0, 0.25], 0.05, 0)
shade({0: (0.44, 0.43, 0.4)}, 'hatch_wheel.png', 0.6)
print('hatch.png, hatch_wheel.png')
