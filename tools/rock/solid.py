# (10.0.0, owner: the temple's rock "like you got a finger and just smudge it on a white window"; "make your own game
# engine, even") The rock builder's small renderer. Stone is a SOLID here, never an outline with wobble and blur: every
# piece is a convex polyhedron (the meeting of flat cut planes, as a block bounded by its beds, its joints and its
# breaks is), drawn straight on (x right, y down, z toward the eye) into a depth buffer, so every face is a real plane
# with its own shade, every arris a real corner, and the alpha is hard where the stone ends. Then light: one sun from a
# given direction, a cast shadow marched through the depth buffer, shade in the recesses, and a surface by rock type.
import itertools
import numpy as np
from scipy import ndimage

def unit(v):
    v = np.asarray(v, float); return v / np.linalg.norm(v)
LIGHT = unit((-0.5, -0.68, 0.53))      # the temple bakes' own light: from the upper left, in front
_TRI = {}
def _triples(k):
    if k not in _TRI: _TRI[k] = np.array(list(itertools.combinations(range(k), 3)))
    return _TRI[k]

class Poly:
    """A convex solid: every point p with n_i . p <= d_i. `tone` scales its rock's colour, `mat` names the rock."""
    __slots__ = ('n', 'd', 'tone', 'mat', '_v', 'fid')
    def __init__(self, n, d, tone=1.0, mat=0):
        self.n = np.asarray(n, float).reshape(-1, 3); self.d = np.asarray(d, float).reshape(-1); self.tone = tone; self.mat = mat; self._v = None; self.fid = None
    def copy(self):
        q = Poly(self.n.copy(), self.d.copy(), self.tone, self.mat); q.fid = self.fid; return q
    def verts(self):
        """Its corners: every meeting of three planes that lies inside all the others."""
        if self._v is None:
            k = len(self.d)
            if k < 4: self._v = np.zeros((0, 3)); return self._v
            T = _triples(k); A = self.n[T]; b = self.d[T]
            det = np.linalg.det(A); ok = np.abs(det) > 1e-7
            if not ok.any(): self._v = np.zeros((0, 3)); return self._v
            x = np.linalg.solve(A[ok], b[ok][..., None])[..., 0]
            x = x[(x @ self.n.T <= self.d + 1e-6).all(1)]
            self._v = x
        return self._v
    def empty(self):
        v = self.verts(); return len(v) < 4 or np.ptp(v, axis=0).min() < 1e-4
    def centre(self):
        return self.verts().mean(0)
    def cut(self, n, d):
        """Keep the side n . p <= d."""
        self.n = np.vstack([self.n, np.asarray(n, float)]); self.d = np.append(self.d, d); self._v = None; return self
    def cut_through(self, n, p):
        n = unit(n); return self.cut(n, float(n @ np.asarray(p, float)))
    def knock(self, n, depth):
        """Knock a piece off in direction n: a flat break `depth` metres in from the furthest corner that way."""
        n = unit(n); v = self.verts()
        if len(v) < 4: return self
        return self.cut(n, float((v @ n).max()) - depth)
    def shrink(self, g):
        self.d = self.d - g * np.linalg.norm(self.n, axis=1); self._v = None; return self
    def move(self, t=None, R=None, about=None):
        """Turn it by the rotation R about a point, then shift it by t."""
        if R is not None:
            c = self.centre() if about is None else np.asarray(about, float)
            self.d = self.d - self.n @ c; self.n = self.n @ R.T; self.d = self.d + self.n @ c
        if t is not None: self.d = self.d + self.n @ np.asarray(t, float)
        self._v = None; return self

def rot(ax, ay, az):
    """A rotation from three small turns (radians) about x, y and z."""
    cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx

def box(c, size, R=None, tone=1.0, mat=0):
    R = np.eye(3) if R is None else R; c = np.asarray(c, float); h = np.asarray(size, float) / 2
    n = np.vstack([R.T, -R.T]); d = n @ c + np.concatenate([h, h])
    return Poly(n, d, tone, mat)

def noise(shape, cell, seed, octaves=3, aniso=(1.0, 1.0)):
    """Value noise, 0..1: `cell` is the largest blot's size in pixels; aniso stretches it (y, x)."""
    H, W = shape; r = np.random.default_rng(seed); out = np.zeros(shape, np.float32); a = 1.0; tot = 0.0
    for o in range(octaves):
        cy, cx = max(1.0, cell * aniso[0] / 2 ** o), max(1.0, cell * aniso[1] / 2 ** o)
        g = r.random((int(H / cy) + 3, int(W / cx) + 3)).astype(np.float32)
        z = ndimage.zoom(g, (cy, cx), order=1)[:H, :W]
        if z.shape != (H, W): z = np.pad(z, ((0, H - z.shape[0]), (0, W - z.shape[1])), mode='edge')
        out += a * z; tot += a; a *= 0.5
    return out / tot

def scallops(shape, cell, seed, slope=0.22, bowl=0.16):
    """A broken face: the lower envelope of many shallow bowls, each tilted its own way, so the face is scallops that
    meet in sharp ridges (as stone breaks: no fracture is one perfect plane, and none is a soft lump). Heights in
    cells, 0 at the highest ridge and negative below; `cell` is a scallop's size in pixels."""
    H, W = shape; r = np.random.default_rng(seed); nj, ni = int(H / cell) + 5, int(W / cell) + 5
    sy = (np.arange(nj)[:, None] - 2 + r.random((nj, ni))) * cell; sx = (np.arange(ni)[None, :] - 2 + r.random((nj, ni))) * cell
    gy = r.normal(0, slope, (nj, ni)); gx = r.normal(0, slope, (nj, ni)); a = r.random((nj, ni)) * 0.25
    out = np.full(shape, np.inf, np.float32); Y = np.arange(H, dtype=np.float32)[:, None]; X = np.arange(W, dtype=np.float32)[None, :]
    cj = (np.arange(H) // cell).astype(int) + 2; ci = (np.arange(W) // cell).astype(int) + 2
    for dj in (-2, -1, 0, 1, 2):
        for di in (-2, -1, 0, 1, 2):
            J = np.clip(cj + dj, 0, nj - 1)[:, None]; I = np.clip(ci + di, 0, ni - 1)[None, :]
            dy = (Y - sy[J, I]) / cell; dx = (X - sx[J, I]) / cell
            np.minimum(out, (a[J, I] + gy[J, I] * dy + gx[J, I] * dx + bowl * (dx * dx + dy * dy)).astype(np.float32), out=out)
    return out - out.max()

# ---- the rocks. Colours are what the temple's bakes use (tools/egypt_relief.py STONE, BASALT), so pieces sit in it.
# grain: fine roughness (m); pits: solution pits; groove: runnels down the face; hackle: small steps across a broken
# face (a fracture is never one perfect plane); facet: the broken face's scallops (how deep for their size, size m); round: how far (m) weather has taken the arrises off; var: how much one
# face differs from the next; mottle: slow blotches that cross blocks, so no block is a tile of one flat colour.
ROCKS = {
    # jointed bedded limestone: pale, its arrises rounded a little, pitted, runnels where water ran
    # (Commons: "Jointed limestone (Columbus Limestone...) 2", "East face of Kirtlington quarry", "Warton Crag Quarry")
    'limestone': dict(col=(150, 150, 146), facet=(0.35, 0.5), grain=0.004, pits=0.012, groove=0.006, hackle=0.008, round=0.030, var=0.07, mottle=0.16),
    # basalt: dark, hard, sharp; faces smooth with a hackly break (Commons: "Islande Jokulsargljufur orgues 2",
    # "Le Serre de Pal"; underwater: "Rockfall - Oceanographer Canyon")
    'basalt': dict(col=(64, 65, 68), facet=(0.7, 0.42), grain=0.003, pits=0.003, groove=0.0, hackle=0.012, round=0.006, var=0.10, mottle=0.14),
    # dressed masonry: the temple's pale limestone, tooled faces, arrises worn
    'masonry': dict(col=(150, 150, 146), grain=0.003, pits=0.006, groove=0.002, hackle=0.003, round=0.018, var=0.05, mottle=0.10),
    # what lies behind the blocks, seen only down a joint or where a block is gone
    'core': dict(col=(30, 31, 34), grain=0.004, pits=0.0, groove=0.0, hackle=0.015, round=0.0, var=0.0, mottle=0.2),
    'silt': dict(col=(128, 124, 114), grain=0.002, pits=0.0, groove=0.0, hackle=0.0, round=0.0, var=0.0, mottle=0.10),
}
SILT = np.array([128, 124, 114.0])

class Scene:
    """A picture w x h metres from (x0, y0), `ppm` pixels a metre, drawn `ss` times finer and brought down at the end."""
    def __init__(self, x0, y0, w, h, ppm, ss=2, rocks=('limestone',)):
        self.x0, self.y0, self.ppm, self.ss = x0, y0, ppm, ss
        self.w, self.h = int(round(w * ppm)), int(round(h * ppm)); self.W, self.H = self.w * ss, self.h * ss; self.k = ppm * ss
        self.z = np.full((self.H, self.W), -np.inf, np.float32); self.nrm = np.zeros((self.H, self.W, 3), np.float32); self.nrm[..., 2] = 1
        self.tone = np.ones((self.H, self.W), np.float32); self.mat = np.zeros((self.H, self.W), np.uint8); self.face = np.zeros((self.H, self.W), np.uint16)
        self.recv = np.zeros((self.H, self.W), bool)      # a receiver takes shadow and shade but is not part of the picture
        self.rocks = list(rocks); self._fid = 1
    def mat_id(self, name):
        if name not in self.rocks: self.rocks.append(name)
        return self.rocks.index(name)
    def grid(self):
        xs = self.x0 + (np.arange(self.W) + 0.5) / self.k; ys = self.y0 + (np.arange(self.H) + 0.5) / self.k
        return np.meshgrid(xs, ys)
    def add(self, p):
        v = p.verts()
        if len(v) < 4: return
        k = self.k
        i0 = max(0, int(np.floor((v[:, 0].min() - self.x0) * k))); i1 = min(self.W, int(np.ceil((v[:, 0].max() - self.x0) * k)) + 1)
        j0 = max(0, int(np.floor((v[:, 1].min() - self.y0) * k))); j1 = min(self.H, int(np.ceil((v[:, 1].max() - self.y0) * k)) + 1)
        if i1 <= i0 or j1 <= j0: return
        X = (self.x0 + (np.arange(i0, i1) + 0.5) / k)[None, :]; Y = (self.y0 + (np.arange(j0, j1) + 0.5) / k)[:, None]
        n, d = p.n, p.d; fr = n[:, 2] > 1e-4; bk = n[:, 2] < -1e-4; sd = ~(fr | bk)
        if not fr.any(): return
        zf = (d[fr, None, None] - n[fr, 0, None, None] * X - n[fr, 1, None, None] * Y) / n[fr, 2, None, None]
        which = zf.argmin(0); zfm = np.take_along_axis(zf, which[None], 0)[0]
        cov = np.ones(zfm.shape, bool)
        if bk.any(): cov &= zfm > ((d[bk, None, None] - n[bk, 0, None, None] * X - n[bk, 1, None, None] * Y) / n[bk, 2, None, None]).max(0)
        for q in np.nonzero(sd)[0]: cov &= (n[q, 0] * X + n[q, 1] * Y) <= d[q]
        sl = (slice(j0, j1), slice(i0, i1)); cov &= zfm > self.z[sl]
        if not cov.any(): return
        nf = n[fr] / np.linalg.norm(n[fr], axis=1, keepdims=True)
        self.z[sl][cov] = zfm[cov]; self.nrm[sl][cov] = nf[which[cov]]; self.tone[sl][cov] = p.tone; self.mat[sl][cov] = p.mat
        fid = self._fid if p.fid is None else p.fid                             # pieces split from one block keep its faces' look: an uncracked split leaves no seam
        self.face[sl][cov] = (fid + np.nonzero(fr)[0][which[cov]] * 7) % 65521; self.recv[sl][cov] = False; self._fid += 13
    def add_all(self, polys):
        for p in polys: self.add(p)
    def add_field(self, z, mask, mat, tone=1.0, recv=False):
        """A surface given as heights (at the scene's fine size): silt, a back wall. Its normals come from its slope."""
        z = np.asarray(z, np.float32); m = mask & (z > self.z)
        if not m.any(): return
        gy, gx = np.gradient(z * self.k); nn = np.dstack([-gx, -gy, np.ones_like(z)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
        self.z[m] = z[m]; self.nrm[m] = nn[m]; self.tone[m] = tone if np.isscalar(tone) else tone[m]; self.mat[m] = mat; self.face[m] = 0; self.recv[m] = recv
    def down(self, a):
        """Fine to final size: the mean of each ss x ss square."""
        s = self.ss
        if s == 1: return a
        sh = (self.h, s, self.w, s) + a.shape[2:]; return a.reshape(sh).mean(axis=(1, 3))
    def render(self, light=LIGHT, amb=0.40, dif=0.72, shadow=1.3, shadow_k=0.82, ao=(0.9, 0.55), silt=0.0, seed=0, floor_dark=None, inner=None):
        """Light the solids. Returns dict: rgb (h, w, 3) 0..255, a (h, w) 0..1 hard coverage (antialiased only by the
        fine drawing), z (h, w), and shade (h, w): the shadow and recess shade alone, for whatever the caller lays
        behind (a receiver). shadow: how far (m) a shadow is followed; silt: how much silt has settled on what faces up."""
        k = self.k; H, W = self.H, self.W; cov = np.isfinite(self.z); solid = cov & ~self.recv
        if not cov.any(): raise ValueError('nothing drawn')
        zmin = float(self.z[cov].min()); zf = np.where(cov, self.z, zmin - 0.35).astype(np.float32)
        n = self.nrm.copy()
        # each rock's surface: a height laid on the planes (it moves no outline; the outline is the cut planes' own)
        hd = np.zeros((H, W), np.float32); rnd = np.zeros((H, W), np.float32); alb = np.zeros((H, W, 3), np.float32)
        g1 = noise((H, W), 0.035 * k, seed + 1, 2); g2 = noise((H, W), 0.5 * k, seed + 2, 3); g3 = noise((H, W), 0.14 * k, seed + 3, 2)
        pit = np.clip((noise((H, W), 0.07 * k, seed + 4, 2) - 0.62) * 6, 0, 1); grv = noise((H, W), 0.09 * k, seed + 5, 2, aniso=(9, 1))
        hk = noise((H, W), 0.22 * k, seed + 6, 2, aniso=(0.6, 2.2)); mot = noise((H, W), 1.6 * k, seed + 7, 3); und = noise((H, W), 0.4 * k, seed + 9, 2)
        arris = np.zeros((H, W), np.float32)
        fv = (np.random.default_rng(seed + 8).random(65536).astype(np.float32) - 0.5)[self.face]
        for i, name in enumerate(self.rocks):
            R = ROCKS[name]; m = self.mat == i
            if not m.any(): continue
            h = R['grain'] * (g1 - 0.5) * 2 + R['grain'] * 2.5 * (g3 - 0.5) - R['pits'] * pit - R['groove'] * np.clip(grv - 0.55, 0, 1) * 4
            h = h + R['hackle'] * 1.6 * (und - 0.5)                                                # no break is a perfect plane: every face rolls a little
            h = h + R['hackle'] * (np.floor((hk + fv * 0.5) * 7) / 7 - hk * 0.6)                  # small steps across a break, set differently on every face
            if R.get('facet'):
                fa, fc = R['facet']; sf = scallops((H, W), fc * k, seed + 20 + i) * fa * fc                # metres
                sf = sf + scallops((H, W), max(3.0, fc * k * 0.3), seed + 40 + i) * fa * fc * 0.3 * 0.8    # and the small breaks on the big ones: a hand's width
                h = h + sf; zf = np.where(m, zf + sf, zf)
            hd[m] = h[m]; rnd[m] = R['round']; arris[m] = R.get('arris', 0.1)
            a = np.array(R['col'], np.float32) * (1 + R['var'] * 2 * fv[..., None]) * (1 - R['mottle'] + 2 * R['mottle'] * mot[..., None]) * (0.94 + 0.12 * g2[..., None])
            alb[m] = a[m]
        alb *= self.tone[..., None]
        # weather: an arris is taken off where the surface stands above its own neighbourhood (convex edges only: a
        # crease stays sharp, and the outline is untouched)
        z = zf.copy(); rmax = float(rnd.max())
        if rmax > 0:
            zs = ndimage.gaussian_filter(zf, max(0.6, rmax * k)); worn = np.clip(zf - zs, 0, None) * (rnd / rmax) * 0.85
            z = zf - worn
            gy, gx = np.gradient(ndimage.gaussian_filter(z, 0.8) * k); lim = 2.5; gx = np.clip(gx, -lim, lim); gy = np.clip(gy, -lim, lim)
            ng = np.dstack([-gx, -gy, np.ones_like(z)]); ng /= np.linalg.norm(ng, axis=2, keepdims=True)
            wt = np.clip(worn / 0.004, 0, 1)[..., None] * 0.8; n = n * (1 - wt) + ng * wt
        gy, gx = np.gradient(hd * k); n[..., 0] -= gx * 1.2; n[..., 1] -= gy * 1.2
        n /= np.linalg.norm(n, axis=2, keepdims=True)
        # the cast shadow: step toward the light through the depth buffer; whatever stands higher than the ray shades
        L = unit(light); sh = np.zeros((H, W), np.float32)
        lxy = float(np.hypot(L[0], L[1]))
        if shadow > 0 and lxy > 1e-3 and L[2] > 0.05:
            ux, uy, rise = L[0] / lxy, L[1] / lxy, L[2] / lxy; t = 1.2 / k
            while t < shadow:
                ox, oy = int(round(ux * t * k)), int(round(uy * t * k))
                if ox or oy:
                    src = np.full((H, W), -np.inf, np.float32)
                    ys0, ys1 = max(0, -oy), min(H, H - oy); xs0, xs1 = max(0, -ox), min(W, W - ox)
                    if ys1 <= ys0 or xs1 <= xs0: break
                    src[ys0:ys1, xs0:xs1] = z[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
                    np.maximum(sh, np.clip((src - z - t * rise - 0.006) / (0.012 + 0.05 * t), 0, 1), out=sh)
                t *= 1.12 if t * k > 6 else 1.0; t += 1.0 / k
        ndl = np.clip(n @ L.astype(np.float32), 0, 1)
        # shade in the recesses: how far a point lies below its surroundings, near and wide
        occ = np.ones((H, W), np.float32)
        for r_m, kk in ((0.06, ao[0] * 5.0), (0.32, ao[1] * 2.2)):
            occ *= np.clip(1 - np.clip(ndimage.gaussian_filter(zf, max(0.7, r_m * k)) - zf, 0, None) * kk, 0.25, 1)
        # an arris is where stone was last broken or is most rubbed: a little paler than the face; a crease is dirtier
        cv = zf - ndimage.gaussian_filter(zf, max(0.7, 0.02 * k)); cv = np.where(solid, cv, 0)
        alb *= (1 + arris * np.clip(cv / 0.012, -1.2, 1.0) * (0.6 + 0.8 * g3))[..., None]
        if silt > 0:    # silt lies on what faces up and stays in the sheltered places (as on the canyon's rockfall)
            sm = np.clip((-n[..., 1] - 0.35) * 2.2, 0, 1) * (0.45 + 0.55 * g2) * silt
            sm = np.clip(sm + silt * 0.35 * (1 - occ) * 2, 0, 0.92)[..., None]
            alb = alb * (1 - sm) + SILT.astype(np.float32) * (0.9 + 0.2 * g3[..., None]) * sm
        L2 = unit((0.62, -0.15, 0.55)).astype(np.float32)                                       # what comes back off the water and the floor: faces turned from the sun still differ
        lit = (amb * (0.78 + 0.22 * -n[..., 1]) + 0.10 * np.clip(n @ L2, 0, 1) + dif * ndl * (1 - shadow_k * sh)) * occ
        if inner is not None:    # a light inside an opening (a passage's fires): what faces the opening is lit by it, and it dies a little way onto the rock's face
            ix, iy, ik, isd = inner; up = lambda a: np.repeat(np.repeat(a.astype(np.float32), self.ss, 0), self.ss, 1)
            Li = np.dstack([up(ix), up(iy), np.full((H, W), 0.5, np.float32)]); Li /= np.linalg.norm(Li, axis=2, keepdims=True)
            lit = lit + ik * np.clip((n * Li).sum(2), 0, 1) * np.exp(-np.clip(up(isd), 0, None) / 1.4) * (0.55 + 0.45 * occ)
        rgb = alb * lit[..., None]
        if floor_dark is not None: rgb *= floor_dark[..., None]
        a = solid.astype(np.float32); ad = self.down(a); rd = self.down(rgb * a[..., None]) / np.maximum(ad, 1e-4)[..., None]
        shade = self.down((1 - shadow_k * sh) * occ)
        return dict(rgb=np.clip(rd, 0, 255), a=ad, z=self.down(zf), shade=shade)
