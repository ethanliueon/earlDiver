# (9.3.0, owner: the collar "looks very cheap"; "no one knows what a docking collar looks like. It just needs to look
# 2.5D... 3D type look... intentional, have perspective. It should not have any geometric shapes to it"; references in
# docs/v9_record: owner_69952_1, the Aquarius habitat on its deck (heavy cylinders, chunky fittings, pipes, fogged blue
# with distance), owner_69952_2, a habitat held in an open tube frame) Station 7's docking collar as a real solid,
# rendered once by a small ray-caster and baked (never drawn as flat shapes):
#  - a short heavy trunk out of the module's dome, its axis turned toward the viewer so its end is seen in perspective;
#  - a thick flange ring with sixteen bolts, a weld bead where trunk and flange meet;
#  - the hatch standing proud of the flange on a dark rubber seal, its hinge across the top, four locking dogs round its
#    edge and a handwheel on a stem with four spokes;
#  - two tube-frame struts from the flange back to the dome, a gusset at each foot;
#  - a caged lamp on a short stalk from the upper strut, its lens turned down to the approach (the lens's light is the
#    game's, live: the picture gives only the glass);
#  - worn steel in the station's own warm grey, the hatch painted darker, rust weeping from the bolts, silt on the tops.
# Light from the top left and a little in front; the ambient a cold blue, as the water's. Contact shading from the depth.
# Out: assets/station/collar.png and its place (printed; js/station_draw.js COLLAR_PIC holds the same numbers).
# Usage: python3 tools/bake_collar.py
import numpy as np
from PIL import Image
from scipy import ndimage

PPM, SS = 150, 2                          # pixels to the metre, and the supersampling
X0, X1, Y0, Y1 = -2.25, 1.55, -2.0, 2.45  # the picture's box in metres round the collar's centre (y up)
W, H = int((X1 - X0) * PPM * SS), int((Y1 - Y0) * PPM * SS)
xs = X0 + (np.arange(W) + 0.5) / (PPM * SS); ys = Y1 - (np.arange(H) + 0.5) / (PPM * SS)
PX, PY = np.meshgrid(xs, ys)
ZBIG = 50.0
depth = np.full((H, W), -1e9); nrm = np.zeros((H, W, 3)); mat = np.full((H, W), -1, int)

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

# materials: 0 steel, 1 hatch paint, 2 rubber, 3 bolt, 4 lamp housing, 5 lens glass, 6 cage wire
T_C = np.array([-0.50, 0, 0]) - A * 0.0; T_L = 0.40
trunk_c = np.array([-0.62, 0, 0])
cylinder(trunk_c, A, 0.74, T_L, 0, caps=False)
for k in (-0.22, 0.12): ring(trunk_c + A * k, A, 0.745, 0.032, 0, 80)          # two stiffener bands on the trunk
fl_c = trunk_c + A * (T_L + 0.085)
ring(trunk_c + A * T_L, A, 0.74, 0.04, 0, 80)                                     # the weld bead
cylinder(fl_c, A, 1.02, 0.085, 0)                                                 # the flange
face = fl_c + A * 0.085
for k in range(16):
    f = 2 * np.pi * (k + 0.5) / 16; bp = face + 0.9 * (np.cos(f) * U + np.sin(f) * V)
    cylinder(bp + A * 0.02, A, 0.05, 0.022, 3); sphere(bp + A * 0.045, 0.032, 3)   # a hex nut and the bolt's end
ring(face + A * 0.01, A, 0.69, 0.04, 2, 80)                                       # the rubber seal
h_c = face + A * 0.06
cylinder(h_c, A, 0.66, 0.05, 1)                                                   # the hatch
hf = h_c + A * 0.05
ring(hf + A * 0.005, A, 0.6, 0.022, 1, 70)                                        # a raised lip on the hatch
cylinder(hf + U * 0.64 + A * 0.03, V, 0.075, 0.2, 0)                              # the hinge barrel across the top
cylinder(hf + U * 0.5 + A * 0.02, U, 0.05, 0.12, 0)                               # its strap down onto the hatch
for f in (0.25, 0.75, 1.25, 1.75):                                                # the locking dogs at the diagonals
    dvec = np.cos(np.pi * f) * U + np.sin(np.pi * f) * V
    cylinder(face + dvec * 0.74 + A * 0.05, dvec, 0.034, 0.1, 0)
cylinder(hf + A * 0.07, A, 0.045, 0.07, 0)                                        # the handwheel's stem
wc = hf + A * 0.14
ring(wc, A, 0.27, 0.028, 0, 72)                                                   # the wheel
for f in (0, 0.5, 1, 1.5):
    dvec = np.cos(np.pi * f + 0.4) * U + np.sin(np.pi * f + 0.4) * V
    tube(wc, wc + dvec * 0.27, 0.018, 0)                                          # its spokes
sphere(wc, 0.05, 0)
# the struts back to the dome (the module's dome ends at -0.8 m; its surface ~1.4 m up there), with gussets
top0 = fl_c + U * 0.98 - A * 0.05; bot0 = fl_c - U * 0.98 - A * 0.05
top1 = np.array([-1.95, 1.3, 0.0]); bot1 = np.array([-1.95, -1.3, 0.0])
tube(top0, top1, 0.065, 0); tube(bot0, bot1, 0.065, 0)
for p, sg in ((top1, 1), (bot1, -1)): cylinder(p - unit([0, sg * 0.55, 0.85]) * 0.03, [0, sg * 0.55, 0.85], 0.15, 0.03, 0)  # their feet: pads welded onto the hull, facing out
# the caged lamp: a stalk up from the upper strut, the housing turned down toward the approach
mid = top0 + (top1 - top0) * 0.32
lamp_up = mid + np.array([0, 0.42, 0])
tube(mid, lamp_up, 0.03, 0)
LA = unit([0.75, -0.55, 0.38])                                                    # where the lamp looks
lc = lamp_up + LA * 0.02
cylinder(lc, LA, 0.13, 0.11, 4)                                                   # the housing
lens = lc + LA * 0.115
cylinder(lens, LA, 0.1, 0.012, 5)                                                 # the glass
pL = unit(np.cross(LA, [0, 0, 1])); qL = np.cross(LA, pL)
for f in (0.2, 0.87, 1.53):                                                       # the cage: three bent wires over the glass
    o = np.cos(np.pi * f) * pL + np.sin(np.pi * f) * qL
    tube(lens + o * 0.11, lens + o * 0.07 + LA * 0.16, 0.011, 6)
ring(lens + LA * 0.16, LA, 0.07, 0.011, 6, 30)
ring(lc - LA * 0.05, LA, 0.135, 0.016, 4, 40)                                     # a band round the housing

hit = mat >= 0
# shading
Ld = unit([-0.5, 0.62, 0.6]); Hh = unit(Ld + np.array([0, 0, 1]))
dif = np.clip(np.einsum('ijk,k->ij', nrm, Ld), 0, 1)
spec = np.clip(np.einsum('ijk,k->ij', nrm, Hh), 0, 1) ** 28
up = np.clip(nrm[..., 1], 0, 1)
ALB = {0: (0.50, 0.485, 0.44), 1: (0.31, 0.31, 0.30), 2: (0.06, 0.06, 0.06), 3: (0.56, 0.54, 0.49), 4: (0.24, 0.235, 0.22), 5: (0.55, 0.50, 0.40), 6: (0.40, 0.39, 0.36)}
alb = np.zeros((H, W, 3))
for k, v in ALB.items(): alb[mat == k] = v
rng = np.random.default_rng(3)
def noise(sig):
    n = ndimage.gaussian_filter(rng.random((H, W)), sig); return (n - n.mean()) / (n.std() + 1e-9)
mott = noise(SS * 6) * 0.06 + noise(SS * 1.5) * 0.03
alb = alb * (1 + mott[..., None])
# rust: weeping down from each bolt and the hinge, and in patches low on the flange
rust = np.zeros((H, W))
def topx(p): return (int((p[0] - X0) * PPM * SS), int((Y1 - p[1]) * PPM * SS))
for k in range(16):
    f = 2 * np.pi * (k + 0.5) / 16; bp = face + 0.9 * (np.cos(f) * U + np.sin(f) * V); cx, cy = topx(bp)
    ln = int(rng.uniform(0.12, 0.35) * PPM * SS); w = max(1, int(0.018 * PPM * SS))
    rust[cy:cy + ln, max(0, cx - w):cx + w] += np.linspace(0.9, 0.0, max(1, min(ln, H - cy)))[:, None][: rust[cy:cy + ln].shape[0]]
rust = ndimage.gaussian_filter(rust, SS * 1.2) * (mat == 0) + np.clip(noise(SS * 10) - 1.1, 0, 1) * 0.6 * (mat <= 1)
RC = np.array([0.36, 0.2, 0.11])
alb = alb * (1 - np.clip(rust, 0, 0.8)[..., None]) + RC * np.clip(rust, 0, 0.8)[..., None]
# silt on what faces up
silt = np.clip((up - 0.55) * 2.5, 0, 1) * (0.5 + 0.5 * np.clip(noise(SS * 3), -1, 1)) * (mat != 5)
alb = alb * (1 - 0.35 * silt[..., None]) + np.array([0.52, 0.5, 0.44]) * 0.35 * silt[..., None]
# contact shading from the depth: a point with nearer things just round it is in their shade
dz = np.where(hit, depth, depth[hit].min() - 0.3)
occ = np.clip((ndimage.maximum_filter(dz, size=int(0.12 * PPM * SS)) - dz) / 0.35, 0, 1)
occ = ndimage.gaussian_filter(occ, SS * 2) * 0.55
AMB = np.array([0.20, 0.24, 0.28])
fill = np.clip(nrm[..., 2], 0, 1) * 0.32                                         # a soft fill from the viewer's side (the water's own light)
col = alb * (AMB + 0.95 * dif[..., None] + fill[..., None]) * (1 - occ[..., None]) + spec[..., None] * np.where(mat[..., None] == 5, 0.5, 0.06)
col = np.where((mat == 5)[..., None], np.array([0.5, 0.44, 0.32]) * (0.5 + 0.5 * dif[..., None]) + spec[..., None] * 0.4, col)  # the glass, dark amber
# matched to the module it is welded to (its painted steel in the water: matte, a little green-grey, darker than bare)
col = col * np.array([0.74, 0.77, 0.74]) + np.array([0.035, 0.045, 0.04])
# an edge line where one part stands in front of another, as a painter would close the form
edge = np.clip((ndimage.maximum_filter(dz, size=3) - dz) / 0.12, 0, 1) * hit
col = col * (1 - 0.45 * edge[..., None])
alpha = hit.astype(float)
img = np.dstack([np.clip(col, 0, 1), alpha])
im = Image.fromarray((img * 255).astype(np.uint8), 'RGBA').resize((W // SS, H // SS), Image.LANCZOS)
im.save('assets/station/collar.png', optimize=True)
lp = lens + LA * 0.02
print(f'collar.png {im.size}: box x {X0}..{X1}, y {Y0}..{Y1} m round the collar centre, {PPM} px/m; lens at ({lp[0]:.3f}, {lp[1]:.3f}) m, looking ({LA[0]:.2f}, {LA[1]:.2f})')
