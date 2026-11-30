// (7.15.0, owner; docs/PLAN_FISH.md) The painter's kit: an animal's picture painted once, from what the real animal looks
// like, as the new renderer wants it: colour only (no outline and no painted shading: the light is real, it comes from
// the shader), on its own silhouette, with a relief made from that silhouette (the body a lens thickest through its
// middle third, the fins sheets that are fleshy only where they leave it, scales as fine bumps, fin rays as ridges).
// Each painter below is one species, drawn from photographs' proportions and markings; PAINTED maps species ids to them.
// A species without a painter is made from its old drawing (a3d.js), flatter but turning and lit all the same.

// the canvas and the helpers a painter draws with
// (7.16.4) A closed (or open) smooth line THROUGH its points (Catmull-Rom as beziers). The old curve only ran between the points'
// midpoints, so every shape sat inside its listed outline and fins stood apart from their bodies (owner).
function smooth(ctx, q, close = true) { const n = q.length, at = (i) => close ? q[(i % n + n) % n] : q[Math.max(0, Math.min(n - 1, i))], T = 1 / 6.5;
  ctx.moveTo(q[0][0], q[0][1]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const sb = b[2] ? 0 : T, sc = c[2] ? 0 : T; /* (7.18.1, owner: "too rounded") a point marked sharp ([u, v, 1]) is a corner: no rounding through it (a keel's step, a fin's tip, a jaw's angle) */
    ctx.bezierCurveTo(b[0] + (c[0] - a[0]) * sb, b[1] + (c[1] - a[1]) * sb, c[0] - (d[0] - b[0]) * sc, c[1] - (d[1] - b[1]) * sc, c[0], c[1]); } if (close) ctx.closePath(); }
function canvasKit(seed0 = 7, W = 1024, H = 768) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const P = (u, v) => [u * W, v * H];
  let seed = seed0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // a smooth closed curve through the points
  const path = (pts, close = true) => { x.beginPath(); smooth(x, pts.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; }), close); };
  const fill = (pts, col) => { path(pts); x.fillStyle = col; x.fill(); };
  const lin = (u0, v0, u1, v1, stops) => { const g = x.createLinearGradient(...P(u0, v0), ...P(u1, v1)); for (const [k, col] of stops) g.addColorStop(k, col); return g; };
  const rad = (u, v, r, stops) => { const g = x.createRadialGradient(...P(u, v), 0, ...P(u, v), r * W); for (const [k, col] of stops) g.addColorStop(k, col); return g; };
  const inside = (pts, fn) => { x.save(); path(pts); x.clip(); fn(); x.restore(); };
  // a marking with an edge of another colour (a clownfish's white band in its black line)
  const patch = (pts, col, edge, lw) => { if (edge) { path(pts); x.strokeStyle = edge; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } path(pts); x.fillStyle = col; x.fill(); };
  // a fin's rays: fine lines fanned from its root (two points) to its edge (two points)
  const rays = (pts, a0, a1, b0, b1, n, col, lw = 1.4) => inside(pts, () => { x.strokeStyle = col; x.lineWidth = lw; for (let i = 0; i < n; i++) { const k = i / (n - 1); x.beginPath(); x.moveTo(...P(a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k)); x.lineTo(...P(b0[0] + (b1[0] - b0[0]) * k, b0[1] + (b1[1] - b0[1]) * k)); x.stroke(); } });
  // a fin's dark or pale margin, inside its own edge
  const margin = (pts, col, lw) => inside(pts, () => { path(pts); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); });
  // scales: rows of small crescents, only a hint (the relief makes them catch the light)
  const scales = (body, u0, v0, du, dv, alpha = 0.1, col = '#05071a') => inside(body, () => { x.globalAlpha = alpha; x.strokeStyle = col; x.lineWidth = 1.1; const r = du * W * 0.56;
    for (let rr = 0; v0 + rr * dv < 0.95; rr++) for (let q = 0; u0 + q * du < 0.92; q++) { x.beginPath(); x.arc(...P(u0 + q * du + (rr % 2) * du / 2, v0 + rr * dv), r, -0.9, 0.9); x.stroke(); } x.globalAlpha = 1; });
  // the eye: a dark pupil, a narrow coloured ring, the cornea's glint
  const eye = (u, v, r, iris = '#b0782a', rim = '#1a1208') => { const [ex, ey] = P(u, v); x.fillStyle = rim; x.beginPath(); x.arc(ex, ey, r + 3, 0, 7); x.fill();
    const g = x.createRadialGradient(ex, ey, r * 0.5, ex, ey, r + 2); g.addColorStop(0, '#0a0806'); g.addColorStop(0.6, '#0a0806'); g.addColorStop(0.7, iris); g.addColorStop(1, rim); x.fillStyle = g; x.beginPath(); x.arc(ex, ey, r + 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(ex - r * 0.3, ey - r * 0.35, r * 0.2, 0, 7); x.fill(); };
  // (7.16.1, owner) a row of light organs as they are on the animal: never a ruled line of equal dots. They follow the
  // body's own curve (vOf), stand in small groups with gaps between, differ in size, waver a little off the line, grow
  // smaller toward both ends, and are painted only on the body (never out in the water). Returns them for the relief
  const lights = (body, u0, u1, vOf, n, r, col, out, o = {}) => inside(body, () => { const grp = o.group || 3, jit = o.jitter ?? 0.012; let u = u0, i = 0;
    while (u < u1) { const k = (u - u0) / (u1 - u0), taper = Math.min(1, Math.min(k, 1 - k) * 6 + 0.35), rr = r * taper * (0.7 + rnd() * 0.6), v = vOf(u) + (rnd() - 0.5) * jit;
      x.fillStyle = col; x.beginPath(); x.arc(...P(u, v), rr, 0, 7); x.fill(); out.push([u, v, rr / W * 1.5]);
      i++; u += (u1 - u0) / n * (0.6 + rnd() * 0.8) * (i % grp === 0 ? 1.9 + rnd() : 1); } });
  return { W, H, c, x, P, rnd, path, fill, lin, rad, inside, patch, rays, margin, scales, eye, lights };
}

// the relief from the picture and the body's outline: { albedo, normal, zAt, aAt, aspect }
function relief(c, BODY, o = {}) {
  const W = c.width, H = c.height, x = c.getContext('2d'), P = (u, v) => [u * W, v * H], TH = o.thick ?? 0.38, SC = o.scales || [0.3, 0.2, 0.011, 0.015, 0.3], EY = o.eye || [0.2, 0.45], GL = o.glow || []; // glow: the light organs [u, v, radius], which give their own light
  const dw = 256, dh = 192, m = document.createElement('canvas'); m.width = dw; m.height = dh; const mx = m.getContext('2d'); mx.scale(dw / W, dh / H);
  const body2 = (ctx) => { ctx.beginPath(); smooth(ctx, BODY.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); ctx.closePath(); };
  mx.fillStyle = '#fff'; body2(mx); mx.fill();
  const md = mx.getImageData(0, 0, dw, dh).data, inside = new Uint8Array(dw * dh); for (let i = 0; i < dw * dh; i++) inside[i] = md[i * 4 + 3] > 127 ? 1 : 0;
  // distance to the body's edge (two sweeps), then a dome: a plate with rounded edges, thickest ahead of the middle
  const distTo = (zero) => { const D = new Float32Array(dw * dh).fill(1e6); for (let i = 0; i < dw * dh; i++) if (zero(i)) D[i] = 0;
    for (let pass = 0; pass < 2; pass++) { for (let yy = 0; yy < dh; yy++) for (let xx = 0; xx < dw; xx++) { const i = yy * dw + xx; let d = D[i]; if (xx > 0) d = Math.min(d, D[i - 1] + 1); if (yy > 0) d = Math.min(d, D[i - dw] + 1); if (xx > 0 && yy > 0) d = Math.min(d, D[i - dw - 1] + 1.414); if (xx < dw - 1 && yy > 0) d = Math.min(d, D[i - dw + 1] + 1.414); D[i] = d; }
      for (let yy = dh - 1; yy >= 0; yy--) for (let xx = dw - 1; xx >= 0; xx--) { const i = yy * dw + xx; let d = D[i]; if (xx < dw - 1) d = Math.min(d, D[i + 1] + 1); if (yy < dh - 1) d = Math.min(d, D[i + dw] + 1); if (xx < dw - 1 && yy < dh - 1) d = Math.min(d, D[i + dw + 1] + 1.414); if (xx > 0 && yy < dh - 1) d = Math.min(d, D[i + dw - 1] + 1.414); D[i] = d; } }
    return D; };
  // a lens, not a ball: thickest through the middle third, thinning evenly to the back's and belly's edges; a fin is thick
  // and fleshy where it leaves the body and thins quickly to a sheet, so the body runs into its fins without a step
  const D = distTo((i) => !inside[i]), Dout = distTo((i) => inside[i]);
  let Dm = 1; for (let i = 0; i < dw * dh; i++) if (D[i] > Dm) Dm = D[i];
  const ad = x.getImageData(0, 0, W, H).data, alphaS = new Float32Array(dw * dh), Z = new Float32Array(dw * dh), ZMAX = o.zmax ?? 0.05, ZEDGE = o.zedge ?? 0.011;
  for (let yy = 0; yy < dh; yy++) for (let xx = 0; xx < dw; xx++) { const i = yy * dw + xx, a = ad[(Math.floor((yy + 0.5) * H / dh) * W + Math.floor((xx + 0.5) * W / dw)) * 4 + 3] / 255; alphaS[i] = a;
    const k = Math.min(1, D[i] / (Dm * 0.9)), dome = Math.pow(Math.sin(k * Math.PI / 2), 0.85), ux = xx / dw, front = 0.72 + 0.28 * Math.exp(-Math.pow((ux - TH) / 0.3, 2));
    Z[i] = inside[i] ? ZEDGE + (ZMAX - ZEDGE) * dome * front : a > 0.3 ? 0.003 + (ZEDGE - 0.003) * Math.exp(-Dout[i] / 5) : 0; }
  for (let it = 0; it < 5; it++) { const T = Z.slice(); for (let yy = 1; yy < dh - 1; yy++) for (let xx = 1; xx < dw - 1; xx++) { const i = yy * dw + xx; Z[i] = (T[i] * 4 + T[i - 1] + T[i + 1] + T[i - dw] + T[i + dw]) / 8; } }
  const at = (A) => (u, v) => { const fx = Math.max(0, Math.min(dw - 1.001, u * dw - 0.5)), fy = Math.max(0, Math.min(dh - 1.001, v * dh - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, i = y0 * dw + x0;
    return (A[i] * (1 - tx) + A[i + 1] * tx) * (1 - ty) + (A[i + dw] * (1 - tx) + A[i + dw + 1] * tx) * ty; };
  const zAt = at(Z), aAt = at(alphaS);
  // the normal map (512 x 384): the dome's slope, the scales as fine bumps on the body, the rays as ridges on the fins;
  // its fourth channel says how wet-bright each part is (scales shine, fins hardly, the eye most)
  const nw = 512, nh = 384, nc = document.createElement('canvas'); nc.width = nw; nc.height = nh; const nx = nc.getContext('2d'), id = nx.createImageData(nw, nh), nd = id.data;
  const hgt = (u, v) => { let h = zAt(u, v); const ins = h > 0.0125;
    if (ins) { const r = (v - SC[1]) / SC[3], q = (u - SC[0]) / SC[2] - (Math.floor(r) % 2) * 0.5, fx = q - Math.floor(q) - 0.5, fy = r - Math.floor(r) - 0.5; h += 0.0006 * (o.scaleK ?? 1) /* (7.18.15) scaleK 0: a skin with no scales at all (jelly) */ * Math.max(0, 1 - (fx * fx + fy * fy) * 3.2) * (u > SC[4] ? 1 : 0.25); }
    else h += 0.0007 * Math.sin((u * 0.35 + v) * 330) * (aAt(u, v) > 0.5 ? 1 : 0);
    return h; };
  for (let yy = 0; yy < nh; yy++) for (let xx = 0; xx < nw; xx++) { const u = (xx + 0.5) / nw, v = (yy + 0.5) / nh, e = 1 / nw;
    const dzdu = (hgt(u + e, v) - hgt(u - e, v)) / (2 * e), dzdv = (hgt(u, v + e) - hgt(u, v - e)) / (2 * e) / 0.75;
    // local x runs toward the head (u falls), local y up (v falls)
    let n0 = dzdu, n1 = dzdv, n2 = 1; const l = Math.hypot(n0, n1, n2); n0 /= l; n1 /= l; n2 /= l;
    const k = (yy * nw + xx) * 4, ins = zAt(u, v) > 0.0125, de = Math.hypot(u - EY[0], (v - EY[1]) * H / W);
    nd[k] = (n0 * 0.5 + 0.5) * 255; nd[k + 1] = (n1 * 0.5 + 0.5) * 255; nd[k + 2] = (n2 * 0.5 + 0.5) * 255; let gl = de < 0.02 ? 0.86 : ins ? (o.gloss ?? 0.55) : 0.12; /* (7.17.5) o.gloss: how wet the body's skin shines (a black angler's is glassy) */ for (const [gu, gv, gr] of GL) if (Math.hypot(u - gu, (v - gv) * H / W) < gr) { gl = 1; break; } nd[k + 3] = gl * 255; }
  nx.putImageData(id, 0, 0);
  // (WebGL 1 only smooths a picture at every size when its sides are powers of two)
  const sq = (src, n) => { const o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d').drawImage(src, 0, 0, n, n); return o; };
  return { albedo: sq(c, 1024), normal: sq(nc, 512), zAt, aAt, aspect: H / W, glow: GL };
}

// ---------------------------------------------------------------- the emperor angelfish (Pomacanthus imperator), adult
// Deep oval body; yellow lines slanting up toward the back over blue-violet; the black mask over the eye and the black
// shoulder patch each edged in bright blue; a pale face; an orange tail; the dark anal fin lined with blue.
function paintAngelfish() {
  const { W, H, c, x, P, rnd, path } = canvasKit(7);
  const BODY = [[0.060, 0.530], [0.085, 0.470], [0.130, 0.385], [0.200, 0.290], [0.300, 0.215], [0.420, 0.185], [0.540, 0.190], [0.660, 0.235], [0.745, 0.320], [0.800, 0.420], [0.815, 0.500], [0.800, 0.585], [0.745, 0.690], [0.650, 0.775], [0.530, 0.825], [0.400, 0.830], [0.280, 0.790], [0.180, 0.710], [0.110, 0.620], [0.072, 0.570]];
  const DORSAL = [[0.250, 0.250], [0.330, 0.160], [0.450, 0.105], [0.580, 0.080], [0.700, 0.085], [0.800, 0.125], [0.870, 0.200], [0.885, 0.265], [0.850, 0.330], [0.800, 0.400], [0.700, 0.270], [0.540, 0.200], [0.400, 0.195]];
  const ANAL = [[0.380, 0.825], [0.460, 0.890], [0.580, 0.930], [0.700, 0.925], [0.800, 0.880], [0.870, 0.800], [0.880, 0.735], [0.845, 0.670], [0.800, 0.600], [0.720, 0.720], [0.600, 0.805], [0.480, 0.830]];
  const TAIL = [[0.790, 0.440], [0.850, 0.400], [0.930, 0.365], [0.975, 0.400], [0.990, 0.500], [0.975, 0.600], [0.930, 0.640], [0.850, 0.600], [0.790, 0.560]];
  const PELV = [[0.270, 0.790], [0.300, 0.860], [0.350, 0.945], [0.385, 0.900], [0.380, 0.830], [0.330, 0.800]];
  // ---- fins first, the body over their roots ----
  path(TAIL); { const g = x.createLinearGradient(...P(0.79, 0.5), ...P(0.99, 0.5)); g.addColorStop(0, '#d98a14'); g.addColorStop(0.5, '#eda21c'); g.addColorStop(1, '#f4b83a'); x.fillStyle = g; x.fill(); }
  path(DORSAL); x.fillStyle = '#1b2a70'; x.fill();
  path(ANAL); { const g = x.createLinearGradient(...P(0.6, 0.6), ...P(0.75, 0.93)); g.addColorStop(0, '#10173f'); g.addColorStop(1, '#141e58'); x.fillStyle = g; x.fill(); }
  path(PELV); x.fillStyle = '#16205a'; x.fill();
  // the anal fin's fine blue lines, following its sweep; its outer edge bright
  x.save(); path(ANAL); x.clip(); x.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const k = i / 8; x.strokeStyle = `rgba(52,128,226,${0.75 - k * 0.25})`; x.lineWidth = 2.2 - k * 0.6; x.beginPath(); const y0 = 0.905 - k * 0.20;
    x.moveTo(...P(0.42, y0 - 0.045)); x.bezierCurveTo(...P(0.56, y0 + 0.035), ...P(0.74, y0 + 0.035), ...P(0.875, y0 - 0.14)); x.stroke(); }
  x.restore();
  path(ANAL); x.strokeStyle = 'rgba(70,150,240,0.9)'; x.lineWidth = 3; x.save(); x.clip(); x.stroke(); x.restore();
  // ---- the body ----
  path(BODY); { const g = x.createLinearGradient(...P(0.1, 0.5), ...P(0.8, 0.5)); g.addColorStop(0, '#2a3a86'); g.addColorStop(0.35, '#22307c'); g.addColorStop(1, '#1b2668'); x.fillStyle = g; x.fill(); }
  // the yellow lines: over the body and on up into the dorsal fin, each wavering a little in place and width
  x.save(); x.beginPath(); { smooth(x, BODY.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); }
  { smooth(x, DORSAL.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip();
  x.lineCap = 'round';
  // (owner, from photographs) the lines slant: each rises toward the back, a little more steeply as it goes, on up into
  // the dorsal fin; evenly spaced, each wavering only slightly
  for (let i = 0; i < 19; i++) { const k = i / 18, y0 = 1.06 - k * 0.80 + (rnd() - 0.5) * 0.004, wv = 0.0010 + rnd() * 0.0012; /* (7.15.0) about nineteen, bold enough to stay lines at tank size (thirty thin ones blurred to grey) */
    for (const [col, lw] of [['rgba(226,170,20,0.55)', 15.0], ['#f1c723', 11.0], ['rgba(255,226,96,0.55)', 4.0]]) { x.strokeStyle = col; x.lineWidth = lw * (0.88 + 0.24 * Math.sin(i * 1.7));
      x.beginPath(); for (let s = 0; s <= 40; s++) { const t = s / 40, u = 0.28 + t * 0.64, v = y0 - 0.30 * t - 0.16 * t * t + Math.sin(t * 6 + i * 2.1) * wv; if (s === 0) x.moveTo(...P(u, v)); else x.lineTo(...P(u, v)); } x.stroke(); } }
  x.restore();
  // the dorsal's pale edge
  x.save(); path(DORSAL); x.clip(); x.strokeStyle = 'rgba(214,232,244,0.95)'; x.lineWidth = 7; x.beginPath(); x.moveTo(...P(0.27, 0.225)); x.bezierCurveTo(...P(0.40, 0.095), ...P(0.74, 0.03), ...P(0.878, 0.215)); x.quadraticCurveTo(...P(0.895, 0.27), ...P(0.85, 0.335)); x.stroke(); /* the outer edge only */ x.strokeStyle = 'rgba(60,140,230,0.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.33, 0.185)); x.bezierCurveTo(...P(0.5, 0.1), ...P(0.75, 0.085), ...P(0.87, 0.24)); x.stroke(); x.restore();
  // the breast and belly under the lines: dark blue-black
  x.save(); path(BODY); x.clip();
  { const g = x.createRadialGradient(...P(0.21, 0.80), 0, ...P(0.21, 0.80), W * 0.19); g.addColorStop(0, 'rgba(8,10,30,1)'); g.addColorStop(0.7, 'rgba(10,13,36,0.95)'); g.addColorStop(1, 'rgba(10,13,36,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  // the face: pale blue-grey from the snout to behind the cheek, greener over the forehead
  const FACE = [[0.050, 0.540], [0.080, 0.455], [0.130, 0.370], [0.215, 0.265], [0.300, 0.230], [0.330, 0.330], [0.330, 0.470], [0.300, 0.600], [0.240, 0.700], [0.170, 0.700], [0.100, 0.620]];
  path(FACE); { const g = x.createLinearGradient(...P(0.06, 0.5), ...P(0.33, 0.45)); g.addColorStop(0, '#e6eef0'); g.addColorStop(0.55, '#cfdde4'); g.addColorStop(1, '#b9c9d6'); x.fillStyle = g; x.fill(); }
  { const g = x.createRadialGradient(...P(0.22, 0.27), 0, ...P(0.22, 0.27), W * 0.11); g.addColorStop(0, 'rgba(196,196,96,0.85)'); g.addColorStop(1, 'rgba(196,196,96,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  // the mask: a black band from the crown down through the eye and under the throat, a bright blue line down each side
  const MASK = [[0.185, 0.290], [0.235, 0.265], [0.262, 0.360], [0.262, 0.470], [0.240, 0.580], [0.200, 0.690], [0.150, 0.700], [0.170, 0.600], [0.188, 0.480], [0.180, 0.380]];
  for (const [col, lw] of [['#2f8ee8', 11], ['#0b0d15', 0]]) { path(MASK); if (lw) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(); } else { x.fillStyle = col; x.fill(); } }
  // the shoulder patch: black, blue-edged, above the pectoral's root
  const PATCH = [[0.330, 0.330], [0.400, 0.345], [0.440, 0.430], [0.430, 0.540], [0.380, 0.610], [0.325, 0.585], [0.340, 0.470]];
  for (const [col, lw] of [['#2f8ee8', 10], ['#0c0e18', 0]]) { path(PATCH); if (lw) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(); } else { x.fillStyle = col; x.fill(); } }
  // scales: rows of small crescents, darker along each lower edge; they catch the light through the relief, here only a hint
  x.globalAlpha = 0.10; x.strokeStyle = '#05071a'; x.lineWidth = 1.1;
  for (let r = 0; r < 44; r++) for (let q = 0; q < 46; q++) { const u = 0.33 + q * 0.0108 + (r % 2) * 0.0054, v = 0.20 + r * 0.0148; x.beginPath(); x.arc(...P(u, v), 6.2, -0.9, 0.9); x.stroke(); }
  x.globalAlpha = 1;
  // the mouth: small, pale-lipped, at the snout's tip
  x.strokeStyle = 'rgba(40,46,70,0.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.062, 0.545)); x.quadraticCurveTo(...P(0.085, 0.552), ...P(0.104, 0.540)); x.stroke();
  // the gill cover's edge and the cheek spine
  x.strokeStyle = 'rgba(60,80,120,0.5)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.292, 0.36)); x.quadraticCurveTo(...P(0.325, 0.5), ...P(0.262, 0.655)); x.stroke();
  x.restore();
  // the eye: in the mask; a dark pupil, a narrow warm ring, the cornea's glint
  { const [ex, ey] = P(0.216, 0.415), r = 17; x.fillStyle = '#1a1208'; x.beginPath(); x.arc(ex, ey, r + 3, 0, 7); x.fill();
    const g = x.createRadialGradient(ex, ey, r * 0.5, ex, ey, r + 2); g.addColorStop(0, '#0a0806'); g.addColorStop(0.62, '#0a0806'); g.addColorStop(0.7, '#b0782a'); g.addColorStop(1, '#3c2810'); x.fillStyle = g; x.beginPath(); x.arc(ex, ey, r + 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(ex - 5, ey - 6, 3.4, 0, 7); x.fill(); }
  // the tail's and pelvic's rays, the dorsal's too: fine darker lines along each fin
  x.save(); path(TAIL); x.clip(); x.strokeStyle = 'rgba(150,84,8,0.45)'; x.lineWidth = 1.4; for (let i = 0; i < 22; i++) { const k = i / 21; x.beginPath(); x.moveTo(...P(0.79, 0.445 + k * 0.11)); x.lineTo(...P(0.995, 0.36 + k * 0.28)); x.stroke(); } x.restore();
  return relief(c, BODY, { zmax: 0.052, thick: 0.36, eye: [0.216, 0.415], scales: [0.33, 0.20, 0.0108, 0.0148, 0.31] });
}

// ---------------------------------------------------------------- the ocellaris clownfish (Amphiprion ocellaris)
// A small oval fish, bright orange; three white bands, each in a thin black line: one behind the eye, a wide one at the
// middle bulging forward, one at the tail's root; every fin rounded, orange, with a black margin.
function paintClownfish() {
  const K = canvasKit(11), { x, P, path, fill, lin, rad, inside, patch, rays, margin, scales, eye } = K;
  const BODY = [[0.070, 0.500], [0.100, 0.430], [0.170, 0.350], [0.280, 0.290], [0.420, 0.270], [0.560, 0.290], [0.680, 0.340], [0.780, 0.430], [0.810, 0.500], [0.780, 0.570], [0.680, 0.650], [0.550, 0.700], [0.420, 0.720], [0.280, 0.700], [0.170, 0.640], [0.100, 0.570]];
  const DORSAL = [[0.250, 0.310], [0.320, 0.215], [0.430, 0.190], [0.495, 0.235], [0.555, 0.175], [0.655, 0.160], [0.740, 0.215], [0.770, 0.340], [0.620, 0.300], [0.430, 0.280]];
  const ANAL = [[0.540, 0.700], [0.590, 0.800], [0.690, 0.825], [0.765, 0.745], [0.770, 0.620], [0.660, 0.660]];
  const PELV = [[0.330, 0.705], [0.345, 0.815], [0.430, 0.850], [0.465, 0.730]];
  const TAIL = [[0.790, 0.440], [0.860, 0.385], [0.940, 0.370], [0.985, 0.440], [0.992, 0.500], [0.985, 0.560], [0.940, 0.630], [0.860, 0.615], [0.790, 0.560]];
  const ORG = '#e8731a', ORGD = '#c9560f', INK = '#0d0a08';
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.79, 0.45], [0.79, 0.55], [0.99, 0.37], [0.99, 0.63], 20], [DORSAL, [0.3, 0.3], [0.74, 0.33], [0.3, 0.2], [0.76, 0.17], 26], [ANAL, [0.56, 0.69], [0.76, 0.64], [0.6, 0.82], [0.77, 0.76], 12], [PELV, [0.34, 0.71], [0.45, 0.73], [0.35, 0.84], [0.44, 0.85], 8]]) {
    fill(f, lin(0.2, 0.5, 0.99, 0.5, [[0, ORG], [1, '#ef8a2a']])); rays(f, a0, a1, b0, b1, n, 'rgba(150,60,8,0.4)'); margin(f, INK, 15); }
  fill(BODY, lin(0.1, 0.27, 0.1, 0.72, [[0, ORGD], [0.3, ORG], [0.75, '#ee8226'], [1, '#f09a3e']])); // a little darker along the back, paler under
  inside(BODY, () => { x.fillStyle = rad(0.45, 0.5, 0.42, [[0, 'rgba(255,150,60,0.25)'], [1, 'rgba(255,150,60,0)']]); x.fillRect(0, 0, K.W, K.H); });
  // the three bands (the middle one runs up into the dorsal fin)
  inside(BODY.concat(), () => {
    patch([[0.205, 0.270], [0.290, 0.250], [0.318, 0.400], [0.312, 0.560], [0.275, 0.730], [0.200, 0.700], [0.232, 0.520], [0.218, 0.390]], '#f4f1e8', INK, 13);
    patch([[0.735, 0.340], [0.815, 0.400], [0.820, 0.600], [0.735, 0.660], [0.752, 0.500]], '#f4f1e8', INK, 12); });
  { const MID = [[0.468, 0.180], [0.585, 0.200], [0.592, 0.450], [0.575, 0.740], [0.468, 0.750], [0.452, 0.610], [0.410, 0.500], [0.452, 0.390]];
    x.save(); x.beginPath(); for (const S of [BODY, DORSAL]) { smooth(x, S.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip(); patch(MID, '#f4f1e8', INK, 13); x.restore(); }
  scales(BODY, 0.30, 0.27, 0.0125, 0.017, 0.08, '#5a2206');
  inside(BODY, () => { x.strokeStyle = 'rgba(120,50,10,0.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.072, 0.515)); x.quadraticCurveTo(...P(0.095, 0.53), ...P(0.118, 0.512)); x.stroke(); // the mouth
    x.strokeStyle = 'rgba(140,60,12,0.4)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.215, 0.36)); x.quadraticCurveTo(...P(0.245, 0.5), ...P(0.20, 0.63)); x.stroke(); });
  eye(0.150, 0.445, 15, '#c8651a', '#1a0d06');
  return relief(K.c, BODY, { zmax: 0.062, thick: 0.4, eye: [0.150, 0.445], scales: [0.30, 0.27, 0.0125, 0.017, 0.28] });
}

// ---------------------------------------------------------------- the blue tang (Paracanthurus hepatus)
// A flat oval body of royal blue; the black "palette": a broad band from the eye along the back to the tail, with a loop
// swinging down behind the pectoral fin that leaves an oval of blue inside it; a yellow tail, a wedge between black edges.
function paintBlueTang() {
  const K = canvasKit(23), { x, P, path, fill, lin, rad, inside, rays, margin, scales, eye } = K;
  const BODY = [[0.060, 0.520], [0.100, 0.440], [0.180, 0.340], [0.300, 0.262], [0.450, 0.232], [0.600, 0.258], [0.720, 0.340], [0.800, 0.450], [0.822, 0.500], [0.800, 0.560], [0.720, 0.670], [0.600, 0.748], [0.450, 0.778], [0.300, 0.750], [0.180, 0.672], [0.100, 0.585]];
  const DORSAL = [[0.215, 0.325], [0.300, 0.205], [0.450, 0.168], [0.620, 0.192], [0.760, 0.290], [0.812, 0.425], [0.700, 0.335], [0.500, 0.245], [0.320, 0.272]];
  const ANAL = [[0.360, 0.760], [0.450, 0.838], [0.620, 0.812], [0.760, 0.712], [0.812, 0.578], [0.700, 0.672], [0.500, 0.765]];
  const TAIL = [[0.800, 0.450], [0.870, 0.400], [0.975, 0.325], [0.952, 0.500], [0.975, 0.675], [0.870, 0.602], [0.800, 0.552]];
  const INK = '#0a0e24';
  fill(TAIL, '#f0c41c'); rays(TAIL, [0.8, 0.46], [0.8, 0.54], [0.975, 0.33], [0.975, 0.67], 18, 'rgba(150,104,6,0.4)');
  inside(TAIL, () => { x.strokeStyle = INK; x.lineWidth = 30; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(0.79, 0.5 + s * 0.062)); x.quadraticCurveTo(...P(0.88, 0.5 + s * 0.115), ...P(0.985, 0.5 + s * 0.19)); x.stroke(); } });
  for (const f of [DORSAL, ANAL]) { fill(f, lin(0.2, 0.5, 0.82, 0.5, [[0, '#1d50c4'], [1, '#1a3fa6']])); margin(f, INK, 17); }
  rays(DORSAL, [0.25, 0.31], [0.8, 0.42], [0.3, 0.2], [0.77, 0.29], 30, 'rgba(8,20,70,0.3)'); rays(ANAL, [0.38, 0.76], [0.8, 0.59], [0.45, 0.84], [0.77, 0.71], 22, 'rgba(8,20,70,0.3)');
  fill(BODY, lin(0.1, 0.23, 0.1, 0.78, [[0, '#1a48b8'], [0.45, '#2060d8'], [1, '#2a70e0']]));
  inside(BODY, () => { x.fillStyle = rad(0.5, 0.55, 0.36, [[0, 'rgba(70,140,255,0.35)'], [1, 'rgba(70,140,255,0)']]); x.fillRect(0, 0, K.W, K.H);
    // the palette
    x.strokeStyle = INK; x.lineCap = 'round'; x.lineJoin = 'round';
    x.lineWidth = 50; x.beginPath(); x.moveTo(...P(0.175, 0.418)); x.bezierCurveTo(...P(0.30, 0.300), ...P(0.58, 0.270), ...P(0.810, 0.470)); x.stroke();
    x.lineWidth = 36; x.beginPath(); x.moveTo(...P(0.335, 0.330)); x.bezierCurveTo(...P(0.280, 0.520), ...P(0.420, 0.640), ...P(0.560, 0.600)); x.bezierCurveTo(...P(0.670, 0.570), ...P(0.740, 0.510), ...P(0.790, 0.480)); x.stroke();
    // the pale-yellow tip of the breast below the pectoral, and the face a shade lighter
    x.fillStyle = rad(0.13, 0.55, 0.1, [[0, 'rgba(70,130,235,0.5)'], [1, 'rgba(70,130,235,0)']]); x.fillRect(0, 0, K.W, K.H); });
  scales(BODY, 0.26, 0.24, 0.0105, 0.0145, 0.07, '#020618');
  inside(BODY, () => { x.strokeStyle = 'rgba(6,14,50,0.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.062, 0.535)); x.quadraticCurveTo(...P(0.08, 0.545), ...P(0.098, 0.532)); x.stroke(); });
  // the white spine in its yellow socket at the tail's root
  x.fillStyle = '#f0c41c'; x.beginPath(); x.ellipse(...P(0.772, 0.505), 26, 9, 0, 0, 7); x.fill(); x.fillStyle = '#f6f4ea'; x.beginPath(); x.ellipse(...P(0.776, 0.505), 16, 3.5, 0, 0, 7); x.fill();
  eye(0.175, 0.418, 16, '#d8b02a', '#05060e');
  return relief(K.c, BODY, { zmax: 0.046, thick: 0.4, eye: [0.175, 0.418], scales: [0.26, 0.24, 0.0105, 0.0145, 0.24] });
}

// ---------------------------------------------------------------- the yellow tang (Zebrasoma flavescens)
// A disc of clear yellow with a long snout and tall sail-like dorsal and anal fins; a white spine at the tail's root.
function paintYellowTang() {
  const K = canvasKit(31), { x, P, path, fill, lin, rad, inside, rays, margin, scales, eye } = K;
  const BODY = [[0.045, 0.535], [0.100, 0.470], [0.160, 0.400], [0.240, 0.330], [0.360, 0.282], [0.500, 0.272], [0.640, 0.310], [0.740, 0.400], [0.802, 0.480], [0.802, 0.545], [0.740, 0.625], [0.640, 0.705], [0.500, 0.742], [0.360, 0.730], [0.240, 0.682], [0.150, 0.605], [0.095, 0.575]];
  const DORSAL = [[0.215, 0.345], [0.275, 0.165], [0.420, 0.082], [0.580, 0.080], [0.720, 0.160], [0.802, 0.300], [0.805, 0.460], [0.660, 0.330], [0.450, 0.285]];
  const ANAL = [[0.340, 0.722], [0.420, 0.902], [0.580, 0.932], [0.720, 0.862], [0.802, 0.722], [0.805, 0.560], [0.660, 0.685], [0.480, 0.735]];
  const TAIL = [[0.790, 0.470], [0.860, 0.420], [0.960, 0.378], [0.946, 0.512], [0.960, 0.646], [0.860, 0.604], [0.790, 0.554]];
  const Y = '#f2cc1a', YD = '#dcae0e';
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.79, 0.48], [0.79, 0.55], [0.96, 0.38], [0.96, 0.645], 18], [DORSAL, [0.24, 0.34], [0.8, 0.45], [0.3, 0.13], [0.8, 0.3], 34], [ANAL, [0.36, 0.72], [0.8, 0.57], [0.44, 0.92], [0.8, 0.72], 26]]) {
    fill(f, lin(0.2, 0.08, 0.2, 0.93, [[0, '#f6d832'], [0.5, Y], [1, '#f6d832']])); rays(f, a0, a1, b0, b1, n, 'rgba(160,112,4,0.34)'); }
  fill(BODY, lin(0.1, 0.27, 0.1, 0.74, [[0, YD], [0.35, Y], [1, '#f8de48']]));
  inside(BODY, () => { x.fillStyle = rad(0.47, 0.5, 0.3, [[0, 'rgba(255,240,150,0.35)'], [1, 'rgba(255,240,150,0)']]); x.fillRect(0, 0, K.W, K.H); // the paler flank
    x.strokeStyle = 'rgba(130,90,6,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.047, 0.545)); x.quadraticCurveTo(...P(0.062, 0.552), ...P(0.078, 0.542)); x.stroke();
    x.strokeStyle = 'rgba(150,104,6,0.35)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.232, 0.40)); x.quadraticCurveTo(...P(0.262, 0.52), ...P(0.215, 0.63)); x.stroke(); });
  scales(BODY, 0.27, 0.28, 0.0098, 0.0135, 0.06, '#6a4802');
  x.fillStyle = '#fbfaf2'; x.beginPath(); x.ellipse(...P(0.768, 0.512), 19, 4, 0, 0, 7); x.fill(); // the spine
  eye(0.176, 0.432, 15, '#e8c020', '#0a0806');
  return relief(K.c, BODY, { zmax: 0.040, thick: 0.42, eye: [0.176, 0.432], scales: [0.27, 0.28, 0.0098, 0.0135, 0.25] });
}

// species id -> its painter and how it swims; the pectoral fin's root on the picture and its colour
export const PAINTED = {
  1: { paint: paintClownfish, swim: 'row', pec: [0.305, 0.585, [0.93, 0.50, 0.14]] },
  2: { paint: paintBlueTang, swim: 'row', pec: [0.285, 0.560, [0.82, 0.78, 0.30]] },
  3: { paint: paintYellowTang, swim: 'row', pec: [0.275, 0.560, [0.95, 0.82, 0.20]] },
  6: { paint: paintAngelfish, swim: 'row', pec: [0.310, 0.600, [0.86, 0.80, 0.42]] },
};
// How each kind moves: [the wave's size at the tail, at the head, how many waves lie along the body, beats a second at
// full pace]. 'row': rowing with the pectorals, the body nearly still (wrasses, tangs, angelfish, damsels); 'tail': the
// back half only (most fish); 'stiff': a rigid body and a fast narrow tail (tunas, jacks, billfish); 'eel': the whole
// body; 'box': a rigid box sculled by small fins
export const SWIM = { row: [0.040, 0.0, 4.2, 1.3], tail: [0.070, 0.008, 5.0, 1.6], stiff: [0.045, 0.0, 3.2, 2.6], eel: [0.115, 0.05, 9.0, 1.0], box: [0.012, 0.0, 3.0, 1.0], flat: [0.05, 0.012, 7.0, 1.0] /* (7.19.0) a flatfish: a wave through the flat of its body */, ribbon: [0.022, 0.004, 6.0, 0.7] /* (7.19.0) a ribbon fish: the body held nearly straight, the back fin doing the swimming */ };
const FAM_SWIM = { disc: 'row', tang: 'row', damsel: 'row', wrasse: 'row', parrot: 'row', trigger: 'row', puffer: 'box', tuna: 'stiff', jack: 'stiff', needle: 'tail', goby: 'tail' };
const KIND_SWIM = { eel: 'eel', gloweel: 'eel', oarfish: 'eel', billfish: 'stiff', box: 'box', mola: 'box', frog: 'box', stone: 'box', blob: 'box' };
export const swimOf = (sp) => (PAINTED[sp.id] ? PAINTED[sp.id].swim : sp.v.s === 'fish' ? FAM_SWIM[sp.v.fam] || 'tail' : KIND_SWIM[sp.v.s] || 'tail');

// ---------------------------------------------------------------- Sloane's viperfish (Chauliodus sloani), and the legend
// (Australian Museum, WHOI) A very slender body of dark iridescent silver-blue, its flank a honeycomb of six-sided
// pigmented cells, each with a tiny light organ; two rows of photophores along the underside; a huge mouth with hinged
// fangs too long to fit inside it (the lower pair pass in front of the eye); the first dorsal ray drawn out to half the
// body's length, arching forward over the head, a light at its tip. The legend: longer fangs, more lights, a cold sheen.
function paintViperfish(legend) {
  const K = canvasKit(legend ? 41 : 37, 1024, 384), { x, P, path, fill, lin, rad, inside, rays, eye, W, H } = K, glow = [];
  const BODY = [[0.036, 0.520], [0.050, 0.440], [0.090, 0.350], [0.160, 0.318], [0.300, 0.350], [0.550, 0.405], [0.750, 0.448], [0.880, 0.478], [0.918, 0.498], [0.880, 0.530], [0.750, 0.566], [0.550, 0.618], [0.320, 0.672], [0.180, 0.700], [0.100, 0.668], [0.055, 0.590]];
  const DORSAL = [[0.198, 0.335], [0.212, 0.190], [0.268, 0.235], [0.282, 0.345]], PELV = [[0.500, 0.622], [0.528, 0.800], [0.572, 0.775], [0.562, 0.612]], ANAL = [[0.775, 0.555], [0.800, 0.680], [0.868, 0.615], [0.882, 0.525]], ADIP = [[0.800, 0.452], [0.822, 0.372], [0.862, 0.404], [0.864, 0.476]];
  const TAIL = [[0.905, 0.445], [0.992, 0.285], [0.962, 0.498], [0.992, 0.712], [0.905, 0.548]];
  const FIN = 'rgb(118,138,150)'; // (solid: a see-through fill came out as a dot screen)
  // (7.16.1, owner) the legend's crest: a tall sail of long uneven spines down its back, a dark membrane slung between
  // them, each spine a pale needle; no other animal in the game carries one
  if (legend) { const top = (u) => 0.335 + Math.max(0, u - 0.2) * 0.205, sp = []; let sd = 17; const r2 = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let u = 0.285; u < 0.80; u += 0.030 + r2() * 0.016) { const k = (u - 0.285) / 0.515, hgt = (0.30 - 0.20 * k) * (0.62 + r2() * 0.5) * (1 - 0.5 * Math.pow(k, 3)); sp.push([u, top(u), u + 0.030 + hgt * 0.10, top(u) - hgt]); }
    x.fillStyle = 'rgb(46,34,72)'; x.beginPath(); x.moveTo(...P(sp[0][0], sp[0][1] + 0.02)); for (const [u, v, tu, tv] of sp) { x.lineTo(...P(tu, tv)); x.lineTo(...P(u + 0.022, v - (v - tv) * 0.42)); } x.lineTo(...P(sp[sp.length - 1][0] + 0.03, sp[sp.length - 1][1] + 0.02)); x.closePath(); x.fill();
    for (const [u, v, tu, tv] of sp) { x.fillStyle = 'rgb(206,198,226)'; x.beginPath(); x.moveTo(...P(u - 0.004, v + 0.02)); x.lineTo(...P(tu, tv)); x.lineTo(...P(u + 0.004, v + 0.02)); x.closePath(); x.fill(); } }
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.91, 0.46], [0.91, 0.54], [0.99, 0.3], [0.99, 0.7], 16], [DORSAL, [0.2, 0.33], [0.28, 0.34], [0.21, 0.2], [0.27, 0.24], 7], [PELV, [0.5, 0.62], [0.56, 0.61], [0.53, 0.79], [0.57, 0.77], 7], [ANAL, [0.78, 0.555], [0.88, 0.525], [0.8, 0.675], [0.87, 0.61], 9], [ADIP, [0.8, 0.45], [0.86, 0.475], [0.82, 0.375], [0.86, 0.405], 4]]) { fill(f, FIN); rays(f, a0, a1, b0, b1, n, 'rgba(40,56,66,0.55)', 1.2); }
  // the long first dorsal ray, arching forward over the head, its tip a light
  x.strokeStyle = 'rgba(176,196,204,0.95)'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.204, 0.335)); x.bezierCurveTo(...P(0.215, 0.02), ...P(0.130, -0.02), ...P(legend ? 0.030 : 0.050, legend ? 0.150 : 0.130)); x.stroke();
  { const [lu, lv] = legend ? [0.030, 0.150] : [0.050, 0.130]; x.fillStyle = '#bff6ea'; x.beginPath(); x.arc(...P(lu, lv), legend ? 8 : 6, 0, 7); x.fill(); glow.push([lu, lv, 0.012]); }
  fill(BODY, lin(0.1, 0.32, 0.1, 0.71, [[0, '#0c141c'], [0.3, '#22384a'], [0.55, '#35566a'], [0.8, '#1a2a36'], [1, '#0b1118']]));
  inside(BODY, () => {
    x.fillStyle = lin(0.05, 0.5, 0.92, 0.5, [[0, 'rgba(90,140,170,0.25)'], [0.5, legend ? 'rgba(140,96,214,0.42)' : 'rgba(90,140,170,0.10)'], [1, 'rgba(60,90,120,0.2)']]); x.fillRect(0, 0, W, H);
    // the honeycomb: six-sided cells along the flank, a dark line round each, a pin of light in each
    const s = 15; x.lineWidth = 1.3;
    for (let r = 0; r < 22; r++) for (let q = 0; q < 62; q++) { const cx = 150 + q * s * 0.87 * 1.0 + (r % 2) * s * 0.435, cy = 110 + r * s * 0.75; if (cx > 930) continue;
      x.strokeStyle = 'rgba(6,10,16,0.5)'; x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, px = cx + Math.cos(a) * s * 0.5, py = cy + Math.sin(a) * s * 0.5; if (k === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.closePath(); x.stroke();
      if ((q + r * 3) % (legend ? 3 : 5) === 0) { x.fillStyle = 'rgba(150,230,220,0.55)'; x.fillRect(cx - 1, cy - 1, 2, 2); } }
    // the gill cover and the jaw's dark gape
    x.strokeStyle = 'rgba(4,8,12,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.168, 0.345)); x.quadraticCurveTo(...P(0.195, 0.52), ...P(0.158, 0.69)); x.stroke();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.strokeStyle = 'rgba(0,0,0,0.86)'; x.lineWidth = 9; x.beginPath(); x.moveTo(...P(0.040, 0.520)); x.quadraticCurveTo(...P(0.090, 0.585), ...P(0.150, 0.560)); x.stroke(); x.restore(); }); /* (7.18.12, owner) the gape is open to the water */
  // the photophores: two rows under the body from throat to tail, uneven as they are in life
  { const belly = (u) => 0.700 - Math.max(0, u - 0.18) * 0.245 - (u < 0.25 ? (0.25 - u) * 0.25 : 0);
    K.lights(BODY, 0.115, 0.885, (u) => belly(u) - 0.040, legend ? 46 : 32, legend ? 3.6 : 2.9, '#9af2e2', glow, { group: 4, jitter: 0.010 });
    K.lights(BODY, 0.135, 0.870, (u) => belly(u) - 0.012, legend ? 38 : 26, legend ? 3.0 : 2.5, '#9af2e2', glow, { group: 3, jitter: 0.008 }); }
  // the fangs: glassy needles, the lower ones rising past the eye, the upper ones down across the jaw
  const fang = (u, v, du, dv, w) => { x.fillStyle = 'rgba(226,232,226,0.96)'; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.4 - w * 0.5, v + dv * 0.6), ...P(u + du, v + dv)); x.quadraticCurveTo(...P(u + du * 0.4 + w, v + dv * 0.55), ...P(u + w, v)); x.closePath(); x.fill(); };
  const fl = legend ? 1.3 : 1;
  // (from photographs) few and uneven: two long lower fangs that pass in front of the eye, shorter ones behind them; the
  // upper ones shorter, set between the lower ones so none hides another
  for (const [u, k] of [[0.044, 1], [0.064, 0.82], [0.092, 0.36], [0.118, 0.24]]) fang(u, 0.548, 0.010, -0.34 * k * fl, 0.0046);
  for (const [u, k] of [[0.054, 0.62], [0.078, 0.74], [0.106, 0.3]]) fang(u, 0.468, 0.006, 0.26 * k * fl, 0.0040);
  eye(0.112, 0.418, 12, '#c8d4d8', '#06090c');
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.25, eye: [0.112, 0.418], scales: [0.15, 0.3, 0.0128, 0.03, 0.14], glow });
}

// ---------------------------------------------------------------- the black dragonfish (Idiacanthus), the legend
// (Australian Museum, Fishes of Australia) A body like a black ribbon, about a twentieth as deep as it is long; a big
// head with barbed fangs; a chin barbel twice the head's length ending in a pale light; small lights scattered over it
// and two rows of larger ones along each side; a red light under the eye; the dorsal and anal fins far back, a small tail.
function paintDragonfish() {
  const K = canvasKit(53, 1024, 320), { x, P, path, fill, lin, inside, rays, eye, W, H } = K, glow = [];
  const BODY = [[0.022, 0.440], [0.040, 0.325], [0.092, 0.255], [0.160, 0.275], [0.240, 0.345], /* (7.16.1, owner) the legend's head and jaws made heavy, so its fangs can be seen one by one */ [0.450, 0.372], [0.700, 0.398], [0.900, 0.428], [0.948, 0.448], [0.900, 0.478], [0.700, 0.508], [0.450, 0.540], [0.240, 0.575], [0.150, 0.665], [0.080, 0.650], [0.034, 0.565]];
  const DORSAL = [[0.560, 0.385], [0.640, 0.300], [0.800, 0.300], [0.905, 0.380], [0.900, 0.432], [0.700, 0.402]], ANAL = [[0.620, 0.525], [0.700, 0.620], [0.830, 0.610], [0.905, 0.520], [0.900, 0.476], [0.720, 0.505]];
  const TAIL = [[0.940, 0.420], [0.990, 0.330], [0.975, 0.450], [0.990, 0.570], [0.940, 0.480]];
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.94, 0.43], [0.94, 0.47], [0.99, 0.34], [0.99, 0.56], 10], [DORSAL, [0.58, 0.39], [0.9, 0.43], [0.64, 0.3], [0.9, 0.38], 30], [ANAL, [0.63, 0.52], [0.9, 0.48], [0.7, 0.62], [0.9, 0.52], 26]]) { fill(f, 'rgb(58,50,60)'); rays(f, a0, a1, b0, b1, n, 'rgba(150,136,150,0.6)', 1.4); }
  // the chin barbel: a long thread hanging from the jaw, a pale light at its end
  x.strokeStyle = 'rgba(96,86,92,1)'; x.lineWidth = 6.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.075, 0.640)); x.bezierCurveTo(...P(0.080, 0.84), ...P(0.150, 0.94), ...P(0.262, 0.900)); x.stroke();
  x.fillStyle = '#e4f4ea'; x.beginPath(); x.ellipse(...P(0.268, 0.898), 15, 8, -0.2, 0, 7); x.fill(); glow.push([0.268, 0.898, 0.017]);
  fill(BODY, lin(0.1, 0.3, 0.1, 0.61, [[0, '#08070a'], [0.4, '#1c181c'], [0.7, '#141114'], [1, '#060507']]));
  inside(BODY, () => { x.fillStyle = lin(0.03, 0.4, 0.95, 0.4, [[0, 'rgba(110,80,60,0.20)'], [0.4, 'rgba(70,60,90,0.14)'], [1, 'rgba(60,50,70,0.10)']]); x.fillRect(0, 0, W, H); // a bronze cast on the head, violet along the body
    /* (the gape is painted with the fangs, below) */
    x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.186, 0.300)); x.quadraticCurveTo(...P(0.215, 0.46), ...P(0.180, 0.640)); x.stroke(); });
  // two rows of larger lights along each side (uneven, in groups, only on the body), and small ones scattered
  K.lights(BODY, 0.235, 0.925, (u) => 0.492 - (u - 0.16) * 0.045 + Math.max(0, 0.3 - u) * 0.12, 40, 3.6, '#8fd8f0', glow, { group: 4, jitter: 0.012 });
  K.lights(BODY, 0.255, 0.900, (u) => 0.528 - (u - 0.16) * 0.075 + Math.max(0, 0.3 - u) * 0.16, 30, 3.0, '#8fd8f0', glow, { group: 3, jitter: 0.010 });
  inside(BODY, () => { let sd = 91; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 60; i++) { const u = 0.05 + rnd() * 0.86, v = 0.34 + rnd() * 0.2; x.fillStyle = 'rgba(150,210,230,0.5)'; x.fillRect(...P(u, v), 1.6, 1.6); } });
  // (7.16.1, owner) the red light sits behind the jaws, at the cheek under and behind the eye
  x.fillStyle = '#ff4a30'; x.beginPath(); x.ellipse(...P(0.196, 0.470), 13, 7, 0.25, 0, 7); x.fill(); glow.push([0.196, 0.470, 0.015, [255, 74, 48]]);
  // (7.16.1, owner) the fangs defined: the mouth's dark behind them, each a separate curved needle with a lit edge, few
  // and uneven, the longest at the front of the lower jaw
  inside(BODY, () => { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.86)'; x.beginPath(); x.moveTo(...P(0.024, 0.450)); x.quadraticCurveTo(...P(0.100, 0.372), ...P(0.170, 0.470)); x.quadraticCurveTo(...P(0.100, 0.612), ...P(0.030, 0.545)); x.closePath(); x.fill(); x.restore(); }); /* (7.18.12, owner) open to the water */
  const fang = (u, v, du, dv, w) => { x.fillStyle = '#e9ece2'; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.3 - w * 0.4, v + dv * 0.6), ...P(u + du, v + dv)); x.quadraticCurveTo(...P(u + du * 0.5 + w, v + dv * 0.5), ...P(u + w, v)); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(60,66,70,0.9)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(u + w, v)); x.quadraticCurveTo(...P(u + du * 0.5 + w, v + dv * 0.5), ...P(u + du, v + dv)); x.stroke(); };
  for (const [u, k] of [[0.040, 1], [0.074, 0.5], [0.108, 0.72], [0.140, 0.38]]) fang(u, 0.575, 0.010, -0.30 * k, 0.0046); /* slender, with the mouth's dark between them: wide ones ran together into a zigzag */
  for (const [u, k] of [[0.057, 0.55], [0.091, 0.8], [0.124, 0.45]]) fang(u, 0.392, 0.007, 0.235 * k, 0.0042);
  eye(0.112, 0.332, 10, '#8c8478', '#020203');
  return relief(K.c, BODY, { zmax: 0.024, zedge: 0.005, thick: 0.10, eye: [0.112, 0.332], scales: [0.2, 0.3, 0.02, 0.05, 0.99], glow });
}
PAINTED[102] = { paint: () => paintViperfish(false), swim: 'tail', pec: null };
PAINTED[2102] = { paint: () => paintViperfish(true), swim: 'tail', pec: null };
PAINTED[2103] = { paint: paintDragonfish, swim: 'eel', pec: null };

// ---------------------------------------------------------------- the bluestreak cleaner wrasse (Labroides dimidiatus)
// A slim little fish: pale, nearly white at the head, turning clear blue toward the tail; one black stripe from the snout
// through the eye, widening all the way back until it fills the tail's middle.
function paintCleanerWrasse() {
  const K = canvasKit(61, 1024, 384), { x, P, fill, lin, inside, rays, scales, eye, W, H } = K;
  const BODY = [[0.040, 0.500], [0.075, 0.415], [0.160, 0.345], [0.320, 0.305], [0.520, 0.315], [0.700, 0.365], [0.830, 0.440], [0.860, 0.500], [0.830, 0.560], [0.700, 0.635], [0.520, 0.685], [0.320, 0.695], [0.160, 0.655], [0.075, 0.585]];
  const DORSAL = [[0.240, 0.320], [0.300, 0.215], [0.520, 0.195], [0.740, 0.270], [0.820, 0.420], [0.700, 0.360], [0.480, 0.305]], ANAL = [[0.500, 0.690], [0.560, 0.790], [0.740, 0.735], [0.820, 0.580], [0.700, 0.640]];
  const TAIL = [[0.840, 0.430], [0.930, 0.330], [0.985, 0.345], [0.975, 0.500], [0.985, 0.655], [0.930, 0.670], [0.840, 0.570]];
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.85, 0.44], [0.85, 0.56], [0.985, 0.34], [0.985, 0.66], 16], [DORSAL, [0.26, 0.31], [0.8, 0.41], [0.3, 0.22], [0.76, 0.28], 28], [ANAL, [0.52, 0.69], [0.8, 0.59], [0.57, 0.78], [0.75, 0.73], 16]]) { fill(f, lin(0.2, 0.5, 0.99, 0.5, [[0, '#cfe2ea'], [0.5, '#7fb6e6'], [1, '#3f86dc']])); rays(f, a0, a1, b0, b1, n, 'rgba(30,70,130,0.3)', 1.2); }
  fill(BODY, lin(0.04, 0.5, 0.86, 0.5, [[0, '#f2efe0'], [0.3, '#e2ecee'], [0.6, '#8fc2ea'], [1, '#3a82dc']]));
  inside(BODY, () => { x.fillStyle = lin(0.1, 0.3, 0.1, 0.7, [[0, 'rgba(20,50,90,0.22)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(255,255,255,0.18)']]); x.fillRect(0, 0, W, H); });
  // the stripe: one tapering band, thin at the snout, broad at the tail, on over the tail fin
  x.save(); x.beginPath(); for (const S of [BODY, TAIL]) { smooth(x, S.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip();
  x.fillStyle = '#0b0d14'; x.beginPath(); x.moveTo(...P(0.040, 0.492)); x.bezierCurveTo(...P(0.30, 0.440), ...P(0.62, 0.400), ...P(0.990, 0.395)); x.lineTo(...P(0.990, 0.605)); x.bezierCurveTo(...P(0.62, 0.590), ...P(0.30, 0.530), ...P(0.040, 0.510)); x.closePath(); x.fill(); x.restore();
  scales(BODY, 0.2, 0.31, 0.012, 0.03, 0.06, '#10305a');
  eye(0.118, 0.462, 10, '#d8c060', '#08090c');
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.35, eye: [0.118, 0.462], scales: [0.2, 0.31, 0.012, 0.03, 0.18] });
}
// ---------------------------------------------------------------- the copperband butterflyfish (Chelmon rostratus)
// A tall silver-white disc with a long snout like forceps; four copper-orange bars down it, each in a thin dark line, the
// first through the eye; a black eye-spot ringed pale high on the rear of the dorsal fin; a black band at the tail's root.
function paintCopperband() {
  const K = canvasKit(67), { x, P, path, fill, lin, inside, patch, rays, scales, eye, W, H } = K;
  const BODY = [[0.030, 0.560], [0.085, 0.525], [0.150, 0.470], [0.220, 0.360], [0.330, 0.250], [0.480, 0.205], [0.640, 0.245], [0.760, 0.360], [0.810, 0.470], [0.815, 0.540], [0.770, 0.650], [0.660, 0.770], [0.500, 0.820], [0.340, 0.790], [0.220, 0.690], [0.140, 0.610], [0.080, 0.590]];
  const DORSAL = [[0.250, 0.320], [0.330, 0.150], [0.500, 0.085], [0.680, 0.110], [0.810, 0.230], [0.840, 0.400], [0.800, 0.470], [0.660, 0.270], [0.480, 0.215]], ANAL = [[0.400, 0.810], [0.500, 0.915], [0.680, 0.900], [0.810, 0.790], [0.840, 0.620], [0.800, 0.545], [0.680, 0.760]];
  const TAIL = [[0.810, 0.455], [0.880, 0.420], [0.975, 0.400], [0.985, 0.505], [0.975, 0.610], [0.880, 0.590], [0.810, 0.555]];
  fill(TAIL, '#e9eeee'); rays(TAIL, [0.82, 0.46], [0.82, 0.55], [0.98, 0.4], [0.98, 0.61], 18, 'rgba(90,110,120,0.3)');
  for (const f of [DORSAL, ANAL]) fill(f, lin(0.3, 0.5, 0.84, 0.5, [[0, '#eef0ec'], [0.6, '#f0d8a6'], [1, '#e9b060']]));
  rays(DORSAL, [0.27, 0.31], [0.8, 0.46], [0.33, 0.16], [0.83, 0.3], 30, 'rgba(120,90,40,0.25)'); rays(ANAL, [0.42, 0.81], [0.8, 0.55], [0.5, 0.91], [0.83, 0.7], 26, 'rgba(120,90,40,0.25)');
  fill(BODY, lin(0.1, 0.2, 0.1, 0.82, [[0, '#dfe6e4'], [0.5, '#f4f6f2'], [1, '#fbfbf6']]));
  // the bars: over body and fins together
  x.save(); x.beginPath(); for (const S of [BODY, DORSAL, ANAL]) { smooth(x, S.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip();
  for (const [u0, w, lean] of [[0.195, 0.036, 0.04], [0.345, 0.062, 0.02], [0.530, 0.070, 0.0], [0.705, 0.060, -0.02]]) patch([[u0 + lean, 0.05], [u0 + w + lean, 0.05], [u0 + w * 1.05, 0.5], [u0 + w - lean, 0.95], [u0 - lean, 0.95], [u0 - w * 0.05, 0.5]], '#e58a2c', 'rgba(40,30,24,0.85)', 7);
  x.fillStyle = '#0c0d10'; x.fillRect(...P(0.792, 0.40), 0.022 * W, 0.2 * H); x.restore();
  // the eye-spot on the dorsal fin
  x.fillStyle = '#dfeaf0'; x.beginPath(); x.arc(...P(0.700, 0.200), 32, 0, 7); x.fill(); x.fillStyle = '#0a0b0e'; x.beginPath(); x.arc(...P(0.700, 0.200), 25, 0, 7); x.fill();
  scales(BODY, 0.24, 0.22, 0.0115, 0.0155, 0.06, '#5a6a6c');
  inside(BODY, () => { x.strokeStyle = 'rgba(60,50,40,0.7)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.032, 0.562)); x.lineTo(...P(0.085, 0.556)); x.stroke(); });
  eye(0.212, 0.470, 13, '#e0a040', '#1a120a');
  return relief(K.c, BODY, { zmax: 0.040, thick: 0.45, eye: [0.212, 0.470], scales: [0.24, 0.22, 0.0115, 0.0155, 0.22] });
}
PAINTED[16] = { paint: paintCleanerWrasse, swim: 'row', pec: [0.250, 0.540, [0.80, 0.88, 0.92]] };
PAINTED[7] = { paint: paintCopperband, swim: 'row', pec: [0.300, 0.600, [0.94, 0.92, 0.84]] };

// ================================================================ families: one shape, each species' own colours and marks
// (7.16.2, owner) To repaint every animal at the same standard, a family's body and fins are drawn once (from the real
// family's proportions) and each species brings what makes it itself: its colours, bands, patches and fin edges.

// ---------------------------------------------------------------- clownfishes (Amphiprion, Premnas)
// o: org [back, flank, belly], fin, margin (the fins' dark edge, or null), bands ['head','mid','tail'], bandK (width),
// bandCol, edge, skunk (a white line along the back), dusk (a dark flank, as an old tomato clownfish has)
function paintClown(o) {
  const K = canvasKit(o.seed || 11), { x, P, fill, lin, rad, inside, patch, rays, margin, scales, eye } = K;
  const BODY = [[0.070, 0.500], [0.100, 0.430], [0.170, 0.350], [0.280, 0.290], [0.420, 0.270], [0.560, 0.290], [0.680, 0.340], [0.780, 0.430], [0.810, 0.500], [0.780, 0.570], [0.680, 0.650], [0.550, 0.700], [0.420, 0.720], [0.280, 0.700], [0.170, 0.640], [0.100, 0.570]];
  const DORSAL = [[0.250, 0.310], [0.320, 0.215], [0.430, 0.190], [0.495, 0.235], [0.555, 0.175], [0.655, 0.160], [0.740, 0.215], [0.770, 0.340], [0.620, 0.300], [0.430, 0.280]];
  const ANAL = [[0.540, 0.700], [0.590, 0.800], [0.690, 0.825], [0.765, 0.745], [0.770, 0.620], [0.660, 0.660]], PELV = [[0.330, 0.705], [0.345, 0.815], [0.430, 0.850], [0.465, 0.730]];
  const TAIL = [[0.790, 0.440], [0.860, 0.385], [0.940, 0.370], [0.985, 0.440], [0.992, 0.500], [0.985, 0.560], [0.940, 0.630], [0.860, 0.615], [0.790, 0.560]];
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.79, 0.45], [0.79, 0.55], [0.99, 0.37], [0.99, 0.63], 20], [DORSAL, [0.3, 0.3], [0.74, 0.33], [0.3, 0.2], [0.76, 0.17], 26], [ANAL, [0.56, 0.69], [0.76, 0.64], [0.6, 0.82], [0.77, 0.76], 12], [PELV, [0.34, 0.71], [0.45, 0.73], [0.35, 0.84], [0.44, 0.85], 8]]) {
    fill(f, o.fin); rays(f, a0, a1, b0, b1, n, 'rgba(60,24,8,0.35)'); if (o.margin) margin(f, o.margin, o.marginW || 15); }
  fill(BODY, lin(0.1, 0.27, 0.1, 0.72, [[0, o.org[0]], [0.3, o.org[1]], [1, o.org[2]]]));
  inside(BODY, () => { x.fillStyle = rad(0.45, 0.5, 0.42, [[0, 'rgba(255,220,180,0.16)'], [1, 'rgba(255,220,180,0)']]); x.fillRect(0, 0, K.W, K.H);
    if (o.dusk) { x.fillStyle = rad(0.56, 0.5, 0.3, [[0, `rgba(30,10,8,${o.dusk})`], [0.7, `rgba(30,10,8,${o.dusk * 0.6})`], [1, 'rgba(30,10,8,0)']]); x.fillRect(0, 0, K.W, K.H); } });
  const bk = o.bandK ?? 1, squeeze = (pts, cu) => pts.map(([u, v]) => [cu + (u - cu) * bk, v]), col = o.bandCol || '#f4f1e8', both = (fn) => { x.save(); x.beginPath(); for (const S of [BODY, DORSAL]) { smooth(x, S.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip(); fn(); x.restore(); };
  const B = o.bands || [];
  if (B.includes('head')) inside(BODY, () => patch(squeeze([[0.205, 0.270], [0.290, 0.250], [0.318, 0.400], [0.312, 0.560], [0.275, 0.730], [0.200, 0.700], [0.232, 0.520], [0.218, 0.390]], 0.26), col, o.edge, o.edgeW || 13));
  if (B.includes('tail')) inside(BODY, () => patch(squeeze([[0.735, 0.340], [0.815, 0.400], [0.820, 0.600], [0.735, 0.660], [0.752, 0.500]], 0.775), col, o.edge, o.edgeW || 12));
  if (B.includes('mid')) both(() => patch(squeeze(o.midStraight ? [[0.480, 0.180], [0.560, 0.190], [0.565, 0.740], [0.485, 0.750]] : [[0.468, 0.180], [0.585, 0.200], [0.592, 0.450], [0.575, 0.740], [0.468, 0.750], [0.452, 0.610], [0.410, 0.500], [0.452, 0.390]], 0.52), col, o.edge, o.edgeW || 13));
  if (o.skunk) both(() => { x.strokeStyle = col; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.085, 0.455)); x.bezierCurveTo(...P(0.200, 0.300), ...P(0.500, 0.215), ...P(0.790, 0.400)); x.stroke(); });
  scales(BODY, 0.30, 0.27, 0.0125, 0.017, 0.08, '#3a1206');
  inside(BODY, () => { x.strokeStyle = 'rgba(70,26,8,0.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.072, 0.515)); x.quadraticCurveTo(...P(0.095, 0.53), ...P(0.118, 0.512)); x.stroke(); });
  eye(0.150, 0.445, 15, o.iris || '#c8651a', '#1a0d06');
  return relief(K.c, BODY, { zmax: 0.062, thick: 0.4, eye: [0.150, 0.445], scales: [0.30, 0.27, 0.0125, 0.017, 0.28] });
}
// ---------------------------------------------------------------- surgeonfishes (Acanthurus)
// One oval, flat-sided body with a low dorsal and anal fin all along it and a blade at the tail's root. o: base (the body's
// gradient stops), fin (dorsal and anal: [colour, margin]), tail (fn), marks (fn, clipped to the body), iris
function paintSurgeon(o) {
  const K = canvasKit(o.seed || 23), { x, P, fill, lin, inside, rays, margin, scales, eye } = K;
  const BODY = [[0.060, 0.520], [0.100, 0.440], [0.180, 0.340], [0.300, 0.262], [0.450, 0.232], [0.600, 0.258], [0.720, 0.340], [0.800, 0.450], [0.822, 0.500], [0.800, 0.560], [0.720, 0.670], [0.600, 0.748], [0.450, 0.778], [0.300, 0.750], [0.180, 0.672], [0.100, 0.585]];
  const DORSAL = [[0.215, 0.325], [0.300, 0.205], [0.450, 0.168], [0.620, 0.192], [0.760, 0.290], [0.812, 0.425], [0.700, 0.335], [0.500, 0.245], [0.320, 0.272]];
  const ANAL = [[0.360, 0.760], [0.450, 0.838], [0.620, 0.812], [0.760, 0.712], [0.812, 0.578], [0.700, 0.672], [0.500, 0.765]];
  const TAIL = [[0.800, 0.450], [0.870, 0.400], [0.975, 0.325], [0.952, 0.500], [0.975, 0.675], [0.870, 0.602], [0.800, 0.552]];
  o.tail(K, TAIL);
  fill(DORSAL, o.dorsal[0]); if (o.dorsal[1]) margin(DORSAL, o.dorsal[1], o.dorsal[2] || 14); fill(ANAL, o.anal[0]); if (o.anal[1]) margin(ANAL, o.anal[1], o.anal[2] || 14);
  rays(DORSAL, [0.25, 0.31], [0.8, 0.42], [0.3, 0.2], [0.77, 0.29], 30, 'rgba(10,14,30,0.25)'); rays(ANAL, [0.38, 0.76], [0.8, 0.59], [0.45, 0.84], [0.77, 0.71], 22, 'rgba(10,14,30,0.25)');
  fill(BODY, lin(0.1, 0.23, 0.1, 0.78, o.base));
  inside(BODY, () => o.marks(K));
  scales(BODY, 0.26, 0.24, 0.0105, 0.0145, 0.07, '#020618');
  if (o.over) o.over(K, { BODY, DORSAL, ANAL, TAIL });
  inside(BODY, () => { x.strokeStyle = 'rgba(6,8,20,0.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.062, 0.535)); x.quadraticCurveTo(...P(0.08, 0.545), ...P(0.098, 0.532)); x.stroke(); });
  x.fillStyle = o.spine || '#f6f4ea'; x.beginPath(); x.ellipse(...P(0.776, 0.505), 16, 3.5, 0, 0, 7); x.fill();
  eye(0.175, 0.418, 16, o.iris || '#d8b02a', '#05060e');
  return relief(K.c, BODY, { zmax: 0.046, thick: 0.4, eye: [0.175, 0.418], scales: [0.26, 0.24, 0.0105, 0.0145, 0.24] });
}
const tailPlain = (col, ray, edge) => (K, T) => { K.fill(T, col); K.rays(T, [0.8, 0.46], [0.8, 0.54], [0.975, 0.33], [0.975, 0.67], 18, ray); if (edge) K.margin(T, edge, 16); };
// the species
PAINTED[208] = { paint: () => paintClown({ seed: 12, org: ['#b8300f', '#d8421c', '#ea6a34'], fin: '#d8421c', margin: 'rgba(60,14,8,0.8)', marginW: 8, bands: ['head'], edge: '#0d0a08', dusk: 0.42, iris: '#b84818' }), swim: 'row', pec: [0.305, 0.585, [0.9, 0.36, 0.16]] }; // tomato clownfish: one band, a dusky flank
PAINTED[209] = { paint: () => paintClown({ seed: 13, org: ['#5e0e18', '#84182a', '#9a2632'], fin: '#7a1422', margin: 'rgba(30,6,10,0.85)', marginW: 9, bands: ['head', 'mid', 'tail'], bandK: 0.55, midStraight: true, bandCol: '#f2ead2', edge: 'rgba(30,6,10,0.9)', edgeW: 7, iris: '#a03020' }), swim: 'row', pec: [0.305, 0.585, [0.62, 0.14, 0.18]] }; // maroon clownfish: three narrow bands
PAINTED[207] = { paint: () => paintClown({ seed: 14, org: ['#e08a62', '#f0a47c', '#f6bf9a'], fin: '#f4b894', margin: null, bands: ['head'], bandK: 0.5, bandCol: '#fbf8f0', edge: null, skunk: true, iris: '#d89060' }), swim: 'row', pec: [0.305, 0.585, [0.96, 0.74, 0.6]] }; // pink skunk clownfish: the white line down its back
PAINTED[199] = { paint: () => paintSurgeon({ seed: 24, base: [[0, '#3f8ad2'], [0.5, '#56a2e4'], [1, '#6ab0ea']], dorsal: ['#f2cf1e', '#f6f4ea', 9], anal: ['#f2f0e6', '#0a0e24', 7], tail: (K, T) => { K.fill(T, '#f2f0e6'); K.rays(T, [0.8, 0.46], [0.8, 0.54], [0.975, 0.33], [0.975, 0.67], 18, 'rgba(40,50,70,0.3)'); K.margin(T, '#0a0e24', 18); },
  marks: (K) => { const { x, P, W, H } = K; x.fillStyle = '#080a14'; x.beginPath(); x.moveTo(...P(0.03, 0.2)); x.lineTo(...P(0.215, 0.2)); x.quadraticCurveTo(...P(0.270, 0.45), ...P(0.200, 0.640)); x.lineTo(...P(0.03, 0.66)); x.closePath(); x.fill(); // the black face
    x.fillStyle = '#f6f4ea'; x.beginPath(); x.moveTo(...P(0.03, 0.60)); x.quadraticCurveTo(...P(0.140, 0.560), ...P(0.235, 0.640)); x.lineTo(...P(0.235, 0.80)); x.lineTo(...P(0.03, 0.80)); x.closePath(); x.fill(); // the white throat
    x.fillStyle = '#f2cf1e'; x.beginPath(); x.ellipse(...P(0.790, 0.500), 0.035 * W, 0.075 * H, 0, 0, 7); x.fill(); }, iris: '#8a6a20' }), swim: 'row', pec: [0.285, 0.560, [0.9, 0.84, 0.3]] }; // powder blue tang
PAINTED[200] = { paint: () => paintSurgeon({ seed: 25, base: [[0, '#0e0c0c'], [0.5, '#1a1514'], [1, '#221a18']], dorsal: ['#14100f', '#e8eef2', 6], anal: ['#14100f', '#e8eef2', 6], tail: (K, T) => { const { x, P } = K; K.fill(T, '#14100f'); K.inside(T, () => { x.fillStyle = '#f07a1c'; x.fillRect(...P(0.865, 0.2), 0.062 * K.W, 0.6 * K.H); }); K.margin(T, '#e8eef2', 7); },
  marks: (K) => { const { x, P, W, H } = K; x.fillStyle = '#f07a1c'; x.beginPath(); x.moveTo(...P(0.560, 0.500)); x.bezierCurveTo(...P(0.640, 0.380), ...P(0.760, 0.440), ...P(0.770, 0.500)); x.bezierCurveTo(...P(0.760, 0.560), ...P(0.640, 0.620), ...P(0.560, 0.500)); x.fill(); // the orange teardrop
    x.strokeStyle = '#f07a1c'; x.lineWidth = 7; x.beginPath(); x.moveTo(...P(0.30, 0.262)); x.quadraticCurveTo(...P(0.55, 0.215), ...P(0.79, 0.43)); x.stroke(); x.beginPath(); x.moveTo(...P(0.36, 0.755)); x.quadraticCurveTo(...P(0.58, 0.775), ...P(0.79, 0.575)); x.stroke(); // the line at each fin's root
    x.fillStyle = '#e8eef2'; x.beginPath(); x.ellipse(...P(0.105, 0.560), 0.030 * W, 0.016 * H, 0.5, 0, 7); x.fill(); }, iris: '#6a5030' }), swim: 'row', pec: [0.285, 0.560, [0.3, 0.26, 0.24]] }; // Achilles tang
PAINTED[202] = { paint: () => paintSurgeon({ seed: 26, base: [[0, '#c6ccb0'], [0.5, '#dfe4cc'], [1, '#f0f0e2']], dorsal: ['#d0d6ba', null], anal: ['#e6e8d6', null], tail: tailPlain('#d6dabe', 'rgba(70,80,60,0.3)', null),
  marks: (K) => { const { x, P } = K; x.strokeStyle = '#0c0d10'; x.lineCap = 'round'; for (const [u, w, lean] of [[0.172, 11, 0.02], [0.300, 12, 0.012], [0.420, 12, 0.005], [0.545, 12, 0], [0.665, 11, -0.006], [0.770, 9, -0.01]]) { x.lineWidth = w; x.beginPath(); x.moveTo(...P(u + lean, 0.2)); x.quadraticCurveTo(...P(u - lean * 0.5, 0.5), ...P(u + lean, 0.8)); x.stroke(); } }, iris: '#c8c08a' }), swim: 'row', pec: [0.285, 0.560, [0.86, 0.88, 0.76]] }; // convict surgeonfish: six bars

// ---------------------------------------------------------------- butterflyfishes (Chaetodon, Forcipiger, Heniochus)
// A tall thin disc with a pointed snout, the dorsal and anal fins running round its rear into one outline. o: base (body
// gradient), fin [front colour, rear colour], tail, marks(K, parts) painted over body and fins together, over(K) on top,
// eyeBand (the dark bar through the eye, nearly every species has one), snout (how far the snout is drawn out)
function paintButterfly(o) {
  const K = canvasKit(o.seed || 67), { x, P, fill, lin, inside, rays, scales, eye, W, H } = K, sn = o.snout || 0;
  const BODY = [[0.060 - sn, 0.560], [0.105 - sn * 0.5, 0.525], [0.150, 0.470], [0.220, 0.360], [0.330, 0.250], [0.480, 0.205], [0.640, 0.245], [0.760, 0.360], [0.810, 0.470], [0.815, 0.540], [0.770, 0.650], [0.660, 0.770], [0.500, 0.820], [0.340, 0.790], [0.220, 0.690], [0.140, 0.610], [0.100 - sn * 0.5, 0.590]];
  const DORSAL = [[0.250, 0.320], [0.330, 0.150], [0.500, 0.085], [0.680, 0.110], [0.810, 0.230], [0.840, 0.400], [0.800, 0.470], [0.660, 0.270], [0.480, 0.215]], ANAL = [[0.400, 0.810], [0.500, 0.915], [0.680, 0.900], [0.810, 0.790], [0.840, 0.620], [0.800, 0.545], [0.680, 0.760]];
  const TAIL = [[0.810, 0.455], [0.880, 0.420], [0.975, 0.400], [0.985, 0.505], [0.975, 0.610], [0.880, 0.590], [0.810, 0.555]];
  if (o.under) o.under(K);
  fill(TAIL, o.tail || '#e9eeee'); rays(TAIL, [0.82, 0.46], [0.82, 0.55], [0.98, 0.4], [0.98, 0.61], 18, 'rgba(70,70,60,0.3)');
  for (const f of [DORSAL, ANAL]) fill(f, lin(0.3, 0.5, 0.84, 0.5, [[0, o.fin[0]], [1, o.fin[1]]]));
  rays(DORSAL, [0.27, 0.31], [0.8, 0.46], [0.33, 0.16], [0.83, 0.3], 30, 'rgba(60,50,20,0.22)'); rays(ANAL, [0.42, 0.81], [0.8, 0.55], [0.5, 0.91], [0.83, 0.7], 26, 'rgba(60,50,20,0.22)');
  fill(BODY, lin(0.1, 0.2, 0.84, 0.6, o.base));
  x.save(); x.beginPath(); for (const S of [BODY, DORSAL, ANAL]) { smooth(x, S.map(([u, v, sh]) => { const q0 = P(u, v); if (sh) q0[2] = sh; return q0; })); } x.clip();
  o.marks(K);
  if (o.eyeBand !== false) { x.strokeStyle = o.eyeBand || '#0c0d10'; x.lineWidth = o.eyeBandW || 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.300, 0.230)); x.quadraticCurveTo(...P(0.200, 0.440), ...P(0.215, 0.700)); x.stroke(); }
  x.restore();
  scales(BODY, 0.24, 0.22, 0.0115, 0.0155, 0.06, '#3a3a30');
  if (o.over) o.over(K);
  inside(BODY, () => { x.strokeStyle = 'rgba(50,40,30,0.7)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.062 - sn, 0.562)); x.lineTo(...P(0.105 - sn * 0.4, 0.556)); x.stroke(); });
  eye(0.212, 0.470, 13, o.iris || '#d8b050', '#0a0806');
  return relief(K.c, BODY, { zmax: 0.040, thick: 0.45, eye: [0.212, 0.470], scales: [0.24, 0.22, 0.0115, 0.0155, 0.22] });
}
const spot = (K, u, v, r, ring) => { const { x, P } = K; if (ring) { x.fillStyle = ring; x.beginPath(); x.arc(...P(u, v), r + 7, 0, 7); x.fill(); } x.fillStyle = '#0a0b0e'; x.beginPath(); x.arc(...P(u, v), r, 0, 7); x.fill(); };
const hatch = (K, u0, u1, slope, n, col, lw) => { const { x, P } = K; x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = u0 + (u1 - u0) * i / (n - 1); x.beginPath(); x.moveTo(...P(u - slope * 0.35, 0.15)); x.lineTo(...P(u + slope * 0.35, 0.85)); x.stroke(); } };
PAINTED[8] = { paint: () => paintButterfly({ seed: 68, base: [[0, '#f4f4ee'], [0.55, '#f2efe2'], [0.75, '#f2c82a'], [1, '#eeb41c']], fin: ['#f2d23a', '#eeb41c'], tail: '#f0c22a',
  marks: (K) => { hatch(K, 0.30, 0.66, -0.55, 8, 'rgba(40,40,44,0.75)', 5); hatch(K, 0.36, 0.86, 0.6, 7, 'rgba(40,40,44,0.7)', 5); spot(K, 0.730, 0.215, 22, null); },
  under: (K) => { const { x, P } = K; x.strokeStyle = '#eeb41c'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.74, 0.14)); x.quadraticCurveTo(...P(0.88, 0.06), ...P(0.985, 0.10)); x.stroke(); } }), swim: 'row', pec: [0.300, 0.600, [0.95, 0.93, 0.8]] }; // threadfin: two sets of slanting lines, a yellow rear, the thread from its dorsal
PAINTED[194] = { paint: () => paintButterfly({ seed: 69, base: [[0, '#e8b838'], [0.6, '#e6a428'], [1, '#d88a1c']], fin: ['#eab030', '#d88a1c'], tail: '#eebc34', eyeBandW: 44,
  marks: (K) => { const { x, P } = K; hatch(K, 0.34, 0.80, 0.5, 9, 'rgba(120,60,20,0.5)', 6); x.fillStyle = '#f6f4ec'; x.beginPath(); x.moveTo(...P(0.265, 0.21)); x.quadraticCurveTo(...P(0.300, 0.45), ...P(0.262, 0.72)); x.lineTo(...P(0.325, 0.72)); x.quadraticCurveTo(...P(0.365, 0.45), ...P(0.33, 0.20)); x.closePath(); x.fill(); // the white band behind the mask
    x.strokeStyle = '#0c0d10'; x.lineWidth = 30; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.355, 0.50)); x.quadraticCurveTo(...P(0.40, 0.30), ...P(0.56, 0.17)); x.stroke(); spot(K, 0.800, 0.505, 24, null); } }), swim: 'row', pec: [0.300, 0.600, [0.95, 0.8, 0.4]] }; // raccoon: the mask, the white band behind it, a black bar up to the dorsal
PAINTED[195] = { paint: () => paintButterfly({ seed: 70, snout: 0.05, base: [[0, '#f4d21e'], [1, '#f0c016']], fin: ['#f4d21e', '#f0c016'], tail: 'rgba(214,224,226,0.95)', eyeBand: false,
  marks: (K) => { const { x, P, W, H } = K; x.fillStyle = '#0c0d10'; x.beginPath(); x.moveTo(...P(0, 0.552)); x.lineTo(...P(0.250, 0.500)); x.quadraticCurveTo(...P(0.300, 0.360), ...P(0.290, 0.200)); x.lineTo(...P(0, 0.2)); x.closePath(); x.fill(); // the head's upper half black
    x.fillStyle = '#eef0ee'; x.beginPath(); x.moveTo(...P(0, 0.556)); x.lineTo(...P(0.250, 0.504)); x.quadraticCurveTo(...P(0.285, 0.62), ...P(0.235, 0.74)); x.lineTo(...P(0, 0.74)); x.closePath(); x.fill(); // the lower half silver
    spot(K, 0.790, 0.660, 15, null); }, iris: '#3a3020' }), swim: 'row', pec: [0.300, 0.600, [0.96, 0.86, 0.3]] }; // longnose: a forceps of a snout, the head black above and silver below
PAINTED[196] = { paint: () => paintButterfly({ seed: 71, base: [[0, '#e9ebe4'], [1, '#f6f6f0']], fin: ['#e4e6de', '#c9ccc2'], tail: '#e4e6de',
  marks: (K) => { const { x, P } = K; x.strokeStyle = '#0c0d10'; x.lineCap = 'round'; for (const [u, w, lean] of [[0.400, 34, 0.03], [0.585, 36, 0.0]]) { x.lineWidth = w; x.beginPath(); x.moveTo(...P(u + lean, 0.06)); x.quadraticCurveTo(...P(u - lean, 0.5), ...P(u + lean, 0.94)); x.stroke(); } x.lineWidth = 30; x.beginPath(); x.moveTo(...P(0.700, 0.10)); x.quadraticCurveTo(...P(0.800, 0.5), ...P(0.700, 0.90)); x.stroke(); hatch(K, 0.30, 0.74, 0.5, 9, 'rgba(60,60,60,0.22)', 3); } }), swim: 'row', pec: [0.300, 0.600, [0.94, 0.94, 0.9]] }; // banded: black bars on white
PAINTED[197] = { paint: () => paintButterfly({ seed: 72, base: [[0, '#dcdcd0'], [0.6, '#ecebdc'], [1, '#f2ecc8']], fin: ['#e6e2c2', '#e8d890'], tail: '#e9e6d0', eyeBandW: 22,
  marks: (K) => { hatch(K, 0.30, 0.62, -0.5, 9, 'rgba(60,60,64,0.5)', 3.5); hatch(K, 0.36, 0.84, 0.55, 8, 'rgba(60,60,64,0.45)', 3.5); spot(K, 0.715, 0.330, 36, '#f6f4ea'); } }), swim: 'row', pec: [0.300, 0.600, [0.94, 0.93, 0.84]] }; // foureye: the false eye near its tail
PAINTED[198] = { paint: () => paintButterfly({ seed: 73, base: [[0, '#f4f4ee'], [1, '#f6f6f0']], fin: ['#f4f4ee', '#f0c62a'], tail: '#f0c62a', eyeBand: false,
  marks: (K) => { const { x, P } = K; x.fillStyle = '#0c0d10'; x.beginPath(); x.moveTo(...P(0.330, 0.02)); x.lineTo(...P(0.430, 0.02)); x.lineTo(...P(0.440, 0.98)); x.lineTo(...P(0.290, 0.98)); x.closePath(); x.fill(); x.beginPath(); x.moveTo(...P(0.545, 0.02)); x.lineTo(...P(0.650, 0.02)); x.lineTo(...P(0.850, 0.98)); x.lineTo(...P(0.660, 0.98)); x.closePath(); x.fill(); // two broad slanting bands
    x.fillStyle = '#0c0d10'; x.beginPath(); x.ellipse(...P(0.205, 0.415), 30, 14, -0.5, 0, 7); x.fill(); },
  under: (K) => { const { x, P } = K; x.fillStyle = '#f4f4ee'; x.beginPath(); x.moveTo(...P(0.400, 0.12)); x.quadraticCurveTo(...P(0.560, -0.02), ...P(0.900, 0.010)); x.quadraticCurveTo(...P(0.620, 0.06), ...P(0.470, 0.150)); x.closePath(); x.fill(); } }), swim: 'row', pec: [0.300, 0.600, [0.95, 0.95, 0.9]] }; // pennant coralfish: the long white pennant, two black bands, a yellow rear

// (7.17.3, owner: deep first) THE BARRELEYES. After MBARI's footage and Deep-Sea Guide (Macropinna microstoma): a dark
// brown body in large scales, a clear fluid-filled dome over the head with two tube eyes inside capped by green lenses,
// two nares above a very small mouth (they look like eyes; they are nostrils), very large dark pelvic fins held out, the
// dorsal and anal fins set far back. The dome cannot be see-through here, so it is painted as glass: what lies inside,
// then a pale film and the light on its curve.
//   o.legend: the Barreleye (owner: a legend goes far): a taller dome with light adrift inside it, lenses that burn, a lit
//   sole along the belly and pelvic fins trailing into threads; o.sole: the mirrorbelly's flat lit sole; o.cols: the body
function paintBarreleye(o = {}) {
  const leg = !!o.legend, K = canvasKit(o.seed || 91, 1024, 512), { x, P, path, fill, lin, rad, inside, rays, scales, W, H } = K, glow = [];
  const dk = leg ? 0.05 : 0, [c0, c1, c2] = o.cols || ['#2a1e16', '#5c4838', '#33261d'];
  const BODY = [[0.058, 0.565], [0.078, 0.455], [0.115, 0.335 - dk], [0.190, 0.262 - dk * 1.5], [0.285, 0.258 - dk * 1.4], [0.365, 0.315 - dk * 0.4], [0.500, 0.335], [0.660, 0.385], [0.800, 0.445], [0.885, 0.482],
    [0.885, 0.560], [0.780, 0.622], [0.600, o.sole ? 0.735 : 0.700], [0.420, o.sole ? 0.760 : 0.742], [0.260, o.sole ? 0.752 : 0.722], [0.140, 0.682], [0.072, 0.625]];
  const DOME = [[0.070, 0.500], [0.082, 0.440], [0.118, 0.332 - dk], [0.190, 0.262 - dk * 1.5], [0.285, 0.258 - dk * 1.4], [0.366, 0.316 - dk * 0.4], [0.372, 0.440], [0.270, 0.505], [0.150, 0.520]];
  const DORSAL = [[0.600, 0.372], [0.655, 0.215], [0.762, 0.300], [0.790, 0.445]], ANAL = [[0.690, 0.662], [0.752, 0.800], [0.822, 0.712], [0.838, 0.592]];
  const TAIL = [[0.868, 0.470], [0.986, 0.262], [0.946, 0.520], [0.986, 0.800], [0.868, 0.572]];
  const PELV = leg ? [[0.400, 0.728], [0.385, 0.900], [0.470, 0.985], [0.640, 0.960], [0.690, 0.860], [0.570, 0.722]] : [[0.410, 0.728], [0.425, 0.930], [0.545, 0.975], [0.640, 0.885], [0.565, 0.722]];
  const FIN = o.fin || '#2e2018';
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.87, 0.48], [0.87, 0.56], [0.985, 0.27], [0.985, 0.79], 18], [DORSAL, [0.61, 0.38], [0.78, 0.44], [0.66, 0.22], [0.76, 0.30], 11], [ANAL, [0.70, 0.66], [0.83, 0.60], [0.75, 0.79], [0.82, 0.71], 10], [PELV, [0.42, 0.73], [0.56, 0.725], [0.43, 0.94], [0.64, 0.90], 14]]) { fill(f, FIN); rays(f, a0, a1, b0, b1, n, 'rgba(10,6,4,0.34)', 1.3); }
  if (leg) { x.strokeStyle = 'rgba(70,52,44,0.95)'; x.lineCap = 'round'; for (const [u, v, du, dv, w] of [[0.44, 0.955, 0.10, 0.045, 2.6], [0.52, 0.975, 0.16, 0.02, 2.2], [0.60, 0.955, 0.20, -0.015, 2.0], [0.66, 0.89, 0.17, -0.03, 1.8]]) { x.lineWidth = w; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + du * 0.5, v + dv + 0.02), ...P(u + du, v + dv)); x.stroke(); } } // the legend's pelvic fins run out into threads
  fill(BODY, lin(0.4, 0.26, 0.4, 0.76, [[0, c0], [0.45, c1], [0.8, c2], [1, c0]]));
  scales(BODY, 0.36, 0.30, 0.040, 0.050, 0.34, '#0c0806'); // large scales, as the guide has them
  inside(BODY, () => { x.fillStyle = lin(0.3, 0.3, 0.3, 0.8, [[0, 'rgba(0,0,0,0.22)'], [0.4, 'rgba(0,0,0,0)'], [1, leg ? 'rgba(60,120,110,0.22)' : 'rgba(0,0,0,0.18)']]); x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(8,5,4,0.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.375, 0.33)); x.quadraticCurveTo(...P(0.405, 0.52), ...P(0.355, 0.715)); x.stroke(); }); // the gill cover's edge
  // inside the dome: the dark of the head, the two tube eyes standing in it (the near one whole, the far one behind it)
  inside(DOME, () => { x.fillStyle = lin(0.2, 0.25, 0.2, 0.52, [[0, '#101a16'], [0.6, '#0a100e'], [1, '#1a1410']]); x.fillRect(0, 0, W, H);
    if (leg) { x.fillStyle = rad(0.225, 0.36, 0.20, [[0, 'rgba(120,255,170,0.34)'], [0.5, 'rgba(60,200,140,0.14)'], [1, 'rgba(40,160,120,0)']]); x.fillRect(0, 0, W, H); }
    const tube = (u, v, r, dim) => { const top = v - 0.135 - dk; x.fillStyle = dim ? '#0e1814' : '#16241d'; x.beginPath(); x.moveTo(...P(u - r * 0.8, v)); x.lineTo(...P(u - r, top)); x.lineTo(...P(u + r, top)); x.lineTo(...P(u + r * 0.8, v)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(60,110,84,0.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(u - r, top)); x.lineTo(...P(u - r * 0.8, v)); x.stroke();
      const [ex, ey] = P(u, top), g = x.createRadialGradient(ex - r * W * 0.25, ey - 3, 1, ex, ey, r * W * 1.05); g.addColorStop(0, dim ? '#7ad890' : '#d8ffc0'); g.addColorStop(0.45, dim ? '#2a9a50' : '#48d868'); g.addColorStop(1, '#0c4a22');
      x.fillStyle = g; x.beginPath(); x.ellipse(ex, ey, r * W * 1.05, r * W * 0.62, 0, 0, 7); x.fill(); if (leg || !dim) glow.push([u, top, leg ? r * 0.95 : 0, [130, 255, 160]]); };
    tube(0.288, 0.470, 0.026, true); tube(0.222, 0.480, 0.034, false);
    if (leg) { let sd = 23; const r2 = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 16; i++) { const u = 0.105 + r2() * 0.24, v = 0.25 - dk + r2() * 0.20, r = 1.6 + r2() * 2.2; x.fillStyle = '#c8ffd8'; x.beginPath(); x.arc(...P(u, v), r, 0, 7); x.fill(); glow.push([u, v, r / W * 1.5, [150, 255, 190]]); } } }); // (the legend) light adrift in the dome
  // the glass: a pale film over what is inside, the light along its crown, one short streak; the line where it meets the head
  inside(DOME, () => { x.fillStyle = lin(0.2, 0.2, 0.2, 0.52, [[0, 'rgba(190,230,220,0.20)'], [0.5, 'rgba(170,210,200,0.07)'], [1, 'rgba(150,190,180,0.14)']]); x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(236,252,246,0.62)'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.118, 0.372 - dk)); x.bezierCurveTo(...P(0.160, 0.268 - dk * 1.5), ...P(0.270, 0.262 - dk * 1.5), ...P(0.345, 0.326 - dk * 0.5)); x.stroke();
    x.strokeStyle = 'rgba(236,252,246,0.35)'; x.lineWidth = 7; x.beginPath(); x.moveTo(...P(0.150, 0.345 - dk)); x.quadraticCurveTo(...P(0.185, 0.305 - dk), ...P(0.225, 0.298 - dk)); x.stroke(); });
  x.strokeStyle = 'rgba(14,9,7,0.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.072, 0.502)); x.quadraticCurveTo(...P(0.200, 0.540), ...P(0.372, 0.440)); x.stroke();
  // the nares (not eyes) above the small mouth
  for (const [u, v] of [[0.094, 0.538], [0.128, 0.545]]) { x.fillStyle = 'rgba(190,170,150,0.55)'; x.beginPath(); x.arc(...P(u, v), 7.5, 0, 7); x.fill(); x.fillStyle = '#080605'; x.beginPath(); x.arc(...P(u, v), 5, 0, 7); x.fill(); }
  x.strokeStyle = '#070504'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.060, 0.580)); x.quadraticCurveTo(...P(0.085, 0.600), ...P(0.112, 0.592)); x.stroke();
  if (o.sole || leg) K.lights(BODY, 0.20, 0.80, (u) => (o.sole ? 0.742 : 0.722) - Math.max(0, u - 0.45) * 0.30 - 0.012, leg ? 34 : 22, leg ? 3.4 : 2.8, leg ? '#b8ffd0' : '#bfe8f0', glow, { group: 4, jitter: 0.006 });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.006, thick: 0.46, eye: [0.222, 0.345 - dk], scales: [0.36, 0.30, 0.040, 0.050, 0.16], glow: glow.filter((g) => g[2] > 0) });
}
PAINTED[511] = { paint: () => paintBarreleye(), swim: 'row', pec: [0.415, 0.640, [0.20, 0.14, 0.10]] };
PAINTED[534] = { paint: () => paintBarreleye({ seed: 93, cols: ['#3a3836', '#8a8a86', '#56544f'], fin: '#3c3a38' }), swim: 'row', pec: [0.415, 0.640, [0.26, 0.25, 0.24]] };
PAINTED[535] = { paint: () => paintBarreleye({ seed: 95, sole: true, cols: ['#3a2c22', '#8a7660', '#b8aa94'], fin: '#3a2c22' }), swim: 'row', pec: [0.415, 0.640, [0.24, 0.18, 0.13]] };
PAINTED[104] = { paint: () => paintBarreleye({ seed: 97, legend: true, cols: ['#1e2420', '#3e5a50', '#22302a'], fin: '#1c2622' }), swim: 'row', pec: [0.415, 0.640, [0.13, 0.18, 0.16]] };

// THE FANGTOOTH (7.17.5, owner: redone from a photograph, not from memory). Reference: Wikimedia Commons, "Anoplogaster
// cornuta 2012" (a fresh specimen, side on), with the Australian Museum's and MBARI's descriptions. What the photograph
// shows: the head is a tall box, two fifths of the fish, and the body is NOT an egg: from the nape it runs down in an even
// taper to a narrow tail stalk. The mouth is cut steeply from the snout down and back to below the gill cover; the jaw bones
// are pale straps round its dark; the gill cover is braced by pale struts fanning from behind the eye. The eye is large and
// set high and forward. The teeth are thin needles (the front lower pair the longest), far finer than a cartoon's. The
// dorsal fin is long and low, its ray tips free of the web; the tail is small and forked, its ends frayed. Skin granular,
// red-brown over near-black.
// The Fangtooth, the legend (owner: its own animal, not this one enlarged): everything bony on it has overgrown. A crest of
// long free spines stands from the nape to the tail stalk (the real fin's free tips, run wild); the skull is plated and
// ridged; the lower jaw is a heavy sled thrust past the snout; the flank is armoured in rows of keeled plates that follow
// the lateral line's own slope, the line a seam between two rows, burning a dull ember; the tail is long and torn.
function paintFangtooth(o = {}) {
  const leg = !!o.legend, K = canvasKit(leg ? 113 : 109), { x, P, path, fill, lin, rad, inside, rays, eye, rnd, W, H } = K, glow = [];
  const BODY = leg
    ? [[0.105, 0.470], [0.118, 0.300], [0.180, 0.200], [0.300, 0.150], [0.420, 0.150], [0.550, 0.225], [0.690, 0.355], [0.800, 0.448], [0.862, 0.486],
       [0.862, 0.566], [0.780, 0.622], [0.630, 0.725], [0.470, 0.815], [0.340, 0.880], [0.210, 0.905], [0.090, 0.860], [0.030, 0.760], [0.022, 0.660], [0.060, 0.600]]
    : [[0.050, 0.500], [0.066, 0.360], [0.110, 0.250], [0.200, 0.196], [0.360, 0.184], [0.450, 0.200], [0.570, 0.262], [0.700, 0.372], [0.800, 0.452], [0.862, 0.492],
       [0.862, 0.566], [0.780, 0.622], [0.620, 0.722], [0.450, 0.802], [0.330, 0.862], [0.215, 0.884], [0.105, 0.838], [0.052, 0.720], [0.042, 0.610]];
  const back = (u) => leg ? (u < 0.42 ? 0.150 : 0.150 + (u - 0.42) * (u < 0.55 ? 0.58 : 0.94) - (u < 0.55 ? 0 : 0.047)) : (u < 0.45 ? 0.200 - (0.45 - u) * 0.06 : 0.200 + (u - 0.45) * (u < 0.57 ? 0.52 : 0.86) - (u < 0.57 ? 0 : 0.041));
  const TAIL = leg ? [[0.848, 0.482], [0.925, 0.350], [0.998, 0.235], [0.968, 0.400], [0.990, 0.468], [0.948, 0.525], [0.992, 0.590], [0.965, 0.670], [0.996, 0.820], [0.920, 0.700], [0.848, 0.570]]
    : [[0.848, 0.488], [0.935, 0.380], [0.990, 0.345], [0.962, 0.455], [0.985, 0.500], [0.950, 0.528], [0.984, 0.560], [0.960, 0.605], [0.990, 0.700], [0.930, 0.670], [0.848, 0.570]];
  const ANAL = [[0.650, 0.660], [0.705, 0.790], [0.770, 0.745], [0.785, 0.585]], PELV = [[0.445, 0.760], [0.470, 0.890], [0.530, 0.868], [0.530, 0.730]]; /* (7.17.7) roots well inside the body */
  const FIN = leg ? '#2a1c18' : '#3a2620', RAY = leg ? '#9a8674' : '#8a705c';
  for (const [f, a0, a1, b0, b1, n] of [[TAIL, [0.85, 0.495], [0.85, 0.56], [0.99, 0.25], [0.99, 0.80], 20], [ANAL, [0.68, 0.70], [0.79, 0.615], [0.71, 0.785], [0.77, 0.745], 8], [PELV, [0.46, 0.80], [0.52, 0.775], [0.475, 0.885], [0.53, 0.865], 6]]) { fill(f, FIN); rays(f, a0, a1, b0, b1, n, 'rgba(150,120,98,0.45)', 1.5); }
  // the dorsal fin: a low web, each ray's tip standing free of it (the legend's: long bare spines, none alike, the web torn low between them)
  { let sd = leg ? 31 : 17; const r2 = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), sp = [], u0 = leg ? 0.300 : 0.430, u1 = leg ? 0.800 : 0.730;
    for (let u = u0; u < u1; u += (leg ? 0.034 : 0.024) + r2() * 0.012) { const k = (u - u0) / (u1 - u0), h = leg ? (0.075 + 0.105 * Math.sin(Math.min(1, k * 1.25) * Math.PI)) * (0.72 + r2() * 0.5) : (0.030 + 0.045 * Math.sin(k * Math.PI)) * (0.85 + r2() * 0.3); sp.push([u, back(u) + 0.016, u + h * (leg ? 0.42 : 0.55), back(u) - h]); }
    x.fillStyle = FIN; x.beginPath(); x.moveTo(...P(sp[0][0], sp[0][1])); for (const [u, v, tu, tv] of sp) { x.lineTo(...P(u + (tu - u) * (leg ? 0.45 : 0.78), v + (tv - v) * (leg ? 0.45 : 0.78))); x.lineTo(...P(u + 0.020, v + (tv - v) * (leg ? 0.26 : 0.62))); } x.lineTo(...P(sp[sp.length - 1][0] + 0.03, sp[sp.length - 1][1])); x.closePath(); x.fill();
    for (const [u, v, tu, tv] of sp) { x.fillStyle = RAY; const w = leg ? 0.0055 : 0.0026; x.beginPath(); x.moveTo(...P(u - w, v)); x.lineTo(...P(tu, tv)); x.lineTo(...P(u + w, v)); x.closePath(); x.fill(); } }
  fill(BODY, lin(0.4, 0.15, 0.4, 0.90, [[0, '#1c120e'], [0.3, leg ? '#3a241c' : '#4a2a1e'], [0.65, '#24160f'], [1, '#100a08']]));
  const jx = leg ? -0.025 : 0, jy = leg ? 0.03 : 0; // (the legend's jaw corner and lower jaw sit lower and further out)
  const sn = leg ? [0.110, 0.490] : [0.052, 0.515], cr = [0.305 + jx, 0.790 + jy], lj = leg ? [0.026, 0.672] : [0.046, 0.640];
  const UP = [sn, [0.200 + jx * 0.5, 0.540 + jy * 0.5], [cr[0] + 0.012, cr[1] + 0.005]], LO = [[lj[0] + 0.004, lj[1] + 0.03], [0.165 + jx, 0.835 + jy], [cr[0] + 0.010, cr[1] + 0.030]], qp = ([a, b, c], k) => { const q = 1 - k; return [q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]]; };
  inside(BODY, () => {
    // granular skin; red-brown mottling over the upper flank (the photograph's colour)
    for (let i = 0; i < 380; i++) { const u = 0.36 + rnd() * 0.5, v = 0.2 + rnd() * 0.45, r = 6 + rnd() * 16; x.fillStyle = `rgba(${120 + (rnd() * 40 | 0)},${56 + (rnd() * 20 | 0)},${36 + (rnd() * 14 | 0)},${(0.05 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(u * W, v * H, r, r * 0.6, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 6000; i++) { const u = 0.02 + rnd() * 0.86, v = 0.14 + rnd() * 0.77; x.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.26)' : 'rgba(170,130,104,0.15)'; x.fillRect(u * W, v * H, 1.5 + rnd() * 1.5, 1.3 + rnd() * 1.3); }
    // the lateral line, an open groove bridged at uneven gaps; its slope is the flank's own (the plates below follow it)
    const lat = (u) => 0.372 + (u - 0.42) * 0.300;
    if (leg) { // the armour: rows of keeled plates laid ALONG the lateral line's slope, the line the seam between two rows; hide-coloured, a shade lighter only on the keel
      for (let r = -3; r <= 4; r++) for (let q = 0; q < 13; q++) { if (rnd() < 0.07) continue; const u = 0.440 + q * 0.034 + ((r + 4) % 2) * 0.017 + (rnd() - 0.5) * 0.008, off = (r < 0 ? r + 0.5 : r + 0.5) * 0.060, v = lat(u) + off * (1 - q * 0.045) + (rnd() - 0.5) * 0.008, sz = 0.030 * (1 - q * 0.04) * (0.8 + rnd() * 0.4), sl = 0.300;
        if (v < back(u) + 0.02) continue;
        const pt = (du, dv) => P(u + du, v + dv + du * sl);
        x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.moveTo(...pt(-sz * 0.55, 0.004)); x.lineTo(...pt(0, -sz * 0.95 + 0.004)); x.lineTo(...pt(sz * 1.2, 0.004)); x.lineTo(...pt(0, sz * 0.95 + 0.004)); x.closePath(); x.fill();
        x.fillStyle = (q + r) % 3 ? '#3c261d' : '#452c21'; x.beginPath(); x.moveTo(...pt(-sz * 0.5, 0)); x.lineTo(...pt(0, -sz * 0.8)); x.lineTo(...pt(sz * 1.0, 0)); x.lineTo(...pt(0, sz * 0.74)); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(112,80,62,0.8)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...pt(-sz * 0.38, 0)); x.lineTo(...pt(sz * 1.08, 0)); x.stroke(); } }
    { let u = 0.43; while (u < 0.845) { const l = 0.016 + rnd() * 0.03; x.strokeStyle = leg ? 'rgba(130,44,22,0.95)' : 'rgba(0,0,0,0.6)'; x.lineWidth = leg ? 4.5 : 3.5; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(u, lat(u))); x.lineTo(...P(u + l, lat(u + l))); x.stroke(); u += l + 0.007 + rnd() * 0.012; } }
    // the head: a paler, redder box (bone close under thin skin)
    x.fillStyle = rad(0.20, 0.50, 0.26, [[0, 'rgba(150,84,56,0.50)'], [0.6, 'rgba(120,62,42,0.30)'], [1, 'rgba(90,44,30,0)']]); x.fillRect(0, 0, W, H);
    // the gill cover's struts, fanning from behind the eye; the cover's hind edge
    const ex = leg ? 0.175 : 0.128, ey = leg ? 0.335 : 0.352;
    for (const [tu, tv, w] of [[0.340, 0.800, 5], [0.385, 0.690, 5], [0.405, 0.560, 4.5], [0.400, 0.420, 4], [0.360, 0.300, 3.5]]) { x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = w + 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(ex + 0.06, ey + 0.05)); x.lineTo(...P(tu + jx * 0.3, tv + jy + 0.01)); x.stroke(); x.strokeStyle = 'rgba(196,150,118,0.62)'; x.lineWidth = w * 0.6; x.beginPath(); x.moveTo(...P(ex + 0.06, ey + 0.04)); x.lineTo(...P(tu + jx * 0.3, tv + jy)); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(...P(0.380, 0.215)); x.quadraticCurveTo(...P(0.445, 0.520), ...P(0.345, 0.850 + jy)); x.stroke();
    // ridges over the crown and brow (the legend's: heavier, with a row of knobs on each)
    for (const [a, b, c, w] of [[[ex - 0.04, ey - 0.07], [ex + 0.06, ey - 0.15], [ex + 0.22, ey - 0.15], 4.5], [[ex + 0.03, ey - 0.055], [ex + 0.12, ey - 0.09], [ex + 0.25, ey - 0.07], 4], [[ex - 0.055, ey + 0.02], [ex - 0.03, ey - 0.06], [ex + 0.02, ey - 0.11], 3.5]]) {
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = w + 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(a[0], a[1] + 0.01)); x.quadraticCurveTo(...P(b[0], b[1] + 0.01), ...P(c[0], c[1] + 0.01)); x.stroke();
      x.strokeStyle = 'rgba(186,142,112,0.6)'; x.lineWidth = w * (leg ? 0.9 : 0.6); x.beginPath(); x.moveTo(...P(...a)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke();
      if (leg) { x.fillStyle = 'rgba(150,114,90,0.9)'; for (let k = 0.12; k < 0.95; k += 0.13 + rnd() * 0.05) { const q = 1 - k, u = q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], v = q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]; x.beginPath(); x.arc(u * W, v * H - 2, 3 + rnd() * 2.2, 0, 7); x.fill(); } } }
    // the mouth: its dark, cut steeply down and back from the snout to below the gill cover
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.86)'; x.beginPath(); x.moveTo(...P(...sn)); x.quadraticCurveTo(...P(0.215 + jx * 0.5, 0.560 + jy * 0.5), ...P(...cr)); x.quadraticCurveTo(...P(0.170 + jx, 0.800 + jy), ...P(...lj)); x.quadraticCurveTo(...P(lj[0] + 0.02, (lj[1] + sn[1]) / 2), ...P(...sn)); x.closePath(); x.fill(); x.restore(); /* (7.18.12, owner) the open mouth is open: the water shows through it; a thin dark veil is left for its depth */
    x.fillStyle = '#050303'; x.beginPath(); x.ellipse(...P(ex - 0.045, ey + 0.065), 5, 3.5, 0.5, 0, 7); x.fill(); }); // the nostril
  if (leg) { K.lights(BODY, 0.44, 0.84, (u) => 0.372 + (u - 0.42) * 0.300, 28, 3.3, '#ff9a62', glow, { group: 3, jitter: 0.003 }); for (const g of glow) g[3] = [255, 140, 86]; }
  // the teeth: thin glassy needles with the mouth's dark between; below, the front pair long, then short; above, two at the snout and small ones back along the strap
  const fang = (u, v, du, dv, w, col = 'rgba(232,226,208,0.96)') => { x.fillStyle = col; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.3 - w * 0.4, v + dv * 0.6), ...P(u + du, v + dv)); x.quadraticCurveTo(...P(u + du * 0.5 + w, v + dv * 0.5), ...P(u + w, v)); x.closePath(); x.fill(); };
  // (7.17.6, owner: "its teeth must fit on it") every tooth is rooted ON its jaw bone, at a place along the strap, and the
  // straps are painted after the teeth so each root sits in the bone, never afloat in the mouth
  inside(BODY, () => {
    for (const [k, l, w] of leg ? [[0.03, 0.150, 0.0064], [0.12, 0.172, 0.0066], [0.24, 0.096, 0.0052], [0.38, 0.070, 0.0046], [0.54, 0.050, 0.0042], [0.70, 0.036, 0.0038]] : [[0.04, 0.112, 0.0048], [0.13, 0.128, 0.0050], [0.26, 0.060, 0.0040], [0.42, 0.040, 0.0036], [0.60, 0.028, 0.0034]]) { const [u, v] = qp(LO, k); fang(u, v, -0.006 + k * 0.012, -l, w); }
    for (const [k, l, w] of leg ? [[0.03, 0.105, 0.0054], [0.13, 0.078, 0.0046], [0.30, 0.052, 0.0042], [0.50, 0.040, 0.0038], [0.72, 0.028, 0.0036]] : [[0.04, 0.085, 0.0044], [0.14, 0.060, 0.0040], [0.30, 0.036, 0.0034], [0.50, 0.028, 0.0032], [0.72, 0.020, 0.0030]]) { const [u, v] = qp(UP, k); fang(u, v, 0.003 + k * 0.006, l, w); }
    // the jaw bones: pale straps round the mouth's dark (the upper running down and back, the lower along the chin)
    for (const [a, b, c, w, col] of [[...UP, leg ? 15 : 12, 'rgba(176,128,98,1)'], [...LO, leg ? 22 : 13, 'rgba(150,106,80,1)']]) {
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = w + 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(a[0], a[1] + 0.008)); x.quadraticCurveTo(...P(b[0], b[1] + 0.008), ...P(c[0], c[1] + 0.008)); x.stroke();
      x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(...P(...a)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke();
      x.strokeStyle = 'rgba(230,190,160,0.35)'; x.lineWidth = w * 0.25; x.beginPath(); x.moveTo(...P(a[0], a[1] - 0.006)); x.quadraticCurveTo(...P(b[0], b[1] - 0.006), ...P(c[0], c[1] - 0.006)); x.stroke(); }
  });
  eye(leg ? 0.175 : 0.128, leg ? 0.335 : 0.352, leg ? 19 : 24, leg ? '#c88a5a' : '#7e96a6', '#070505');
  return relief(K.c, BODY, { zmax: 0.080, zedge: 0.007, thick: 0.46, eye: [leg ? 0.175 : 0.128, leg ? 0.335 : 0.352], scales: [0.44, 0.24, 0.016, 0.02, 0.05], glow });
}
PAINTED[510] = { paint: () => paintFangtooth(), swim: 'tail', pec: [0.415, 0.620, [0.30, 0.20, 0.15]] };
PAINTED[101] = { paint: () => paintFangtooth({ legend: true }), swim: 'tail', pec: [0.440, 0.560, [0.15, 0.11, 0.09]] };

// THE HUMPBACK ANGLERFISH (7.17.5, owner: redone from the owner's reference photograph of a female, with the Australian
// Museum's description of Melanocetus johnsonii; the Anglerfish, the legend, keeps its own body). What the reference shows:
// the head is most of the animal and the lower jaw is its largest part, a heavy scoop thrust forward and UP past the upper
// jaw, so the mouth opens upward; behind the head the body pinches quickly to a small tail. Wet, glassy black skin, lumpy,
// with small warts and lines of pale pores, and deep pleats running back from the jaw along the throat. Long teeth curved
// inward, translucent, amber at the tips, uneven, on both jaws. A small pale eye set high. A stiff rod from between the
// eyes, leaning forward, a small dark bulb at its tip. The fins are thin and smoky brown with every ray clear.
function paintHumpback() {
  const K = canvasKit(127), { x, P, path, fill, lin, rad, inside, rays, rnd, W, H } = K, glow = [];
  const BODY = [[0.150, 0.330], [0.200, 0.215], [0.300, 0.140], [0.430, 0.125], [0.545, 0.180], [0.640, 0.300], [0.720, 0.420], [0.790, 0.470], [0.826, 0.484],
    [0.826, 0.548], [0.770, 0.580], [0.690, 0.680], [0.580, 0.800], [0.440, 0.880], [0.290, 0.905], [0.160, 0.870], [0.070, 0.770], [0.030, 0.620], [0.034, 0.470], [0.060, 0.385], [0.100, 0.420]];
  const DORSAL = [[0.560, 0.290], [0.640, 0.130], [0.740, 0.170], [0.790, 0.300], [0.760, 0.490]], ANAL = [[0.640, 0.660], [0.700, 0.800], [0.770, 0.760], [0.780, 0.560]]; /* (7.17.7) every fin's root lies well inside the body's outline */
  const TAIL = [[0.790, 0.492], [0.900, 0.340], [0.972, 0.330], [0.994, 0.450], [0.990, 0.590], [0.965, 0.700], [0.895, 0.690], [0.790, 0.540]];
  // thin smoky fins: a brown film, darker at the root, every ray a clear pale line
  for (const [f, a0, a1, b0, b1, n, g0, g1] of [[TAIL, [0.815, 0.49], [0.815, 0.55], [0.992, 0.34], [0.985, 0.69], 10, [0.81, 0.5], [0.99, 0.5]], [DORSAL, [0.60, 0.24], [0.775, 0.45], [0.645, 0.135], [0.79, 0.30], 14, [0.70, 0.42], [0.70, 0.14]], [ANAL, [0.665, 0.70], [0.785, 0.59], [0.70, 0.795], [0.77, 0.76], 5, [0.72, 0.62], [0.74, 0.80]]]) {
    fill(f, lin(g0[0], g0[1], g1[0], g1[1], [[0, '#2a1f1a'], [0.35, '#5e4a3c'], [1, '#8a735e']])); rays(f, a0, a1, b0, b1, n, 'rgba(206,184,160,0.75)', 2.2); rays(f, a0, a1, b0, b1, n * 2 - 1, 'rgba(30,20,16,0.35)', 1.0); }
  // the rod: stiff, from between the eyes, leaning forward; a small dark bulb with one pale point of light
  x.strokeStyle = '#1c1512'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.262, 0.165)); x.lineTo(...P(0.118, 0.040)); x.stroke();
  x.strokeStyle = 'rgba(120,100,88,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.258, 0.155)); x.lineTo(...P(0.122, 0.036)); x.stroke();
  { const [bx, by] = P(0.104, 0.030); x.fillStyle = '#2a1e18'; x.beginPath(); x.ellipse(bx, by, 27, 22, -0.7, 0, 7); x.fill(); const g = x.createRadialGradient(bx - 3, by - 2, 0.5, bx - 3, by - 2, 16); g.addColorStop(0, '#f6fff4'); g.addColorStop(0.55, '#b4e6d4'); g.addColorStop(1, 'rgba(70,120,108,0)'); x.fillStyle = g; x.beginPath(); x.arc(bx - 3, by - 2, 16, 0, 7); x.fill(); glow.push([0.101, 0.027, 0.0150, [196, 238, 220]]); } /* (7.17.6, owner) the bulb larger, and it is the light: it glows by itself here and is its point of light in the sea */
  fill(BODY, lin(0.4, 0.12, 0.4, 0.91, [[0, '#0d0a09'], [0.35, '#1f1815'], [0.7, '#15100e'], [1, '#090706']]));
  inside(BODY, () => {
    // lumpy skin: broad soft swellings, then warts, then lines of pale pores (along the jaw, over the cheek, along the flank)
    for (let i = 0; i < 46; i++) { const u = 0.08 + rnd() * 0.66, v = 0.16 + rnd() * 0.70, r = 0.03 + rnd() * 0.05; x.fillStyle = rad(u, v, r, [[0, 'rgba(70,58,52,0.22)'], [1, 'rgba(70,58,52,0)']]); x.beginPath(); x.arc(...P(u, v), r * W, 0, 7); x.fill(); }
    for (let i = 0; i < 520; i++) { const u = 0.05 + rnd() * 0.74, v = 0.14 + rnd() * 0.75, r = 1.4 + rnd() * 2.6; x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.arc(u * W + 1, v * H + 1.5, r, 0, 7); x.fill(); x.fillStyle = 'rgba(86,72,64,0.5)'; x.beginPath(); x.arc(u * W, v * H, r * 0.8, 0, 7); x.fill(); }
    for (const [a, b, c, n] of [[[0.060, 0.420], [0.110, 0.700], [0.300, 0.855], 15], [[0.230, 0.300], [0.380, 0.330], [0.470, 0.470], 11], [[0.500, 0.300], [0.640, 0.410], [0.790, 0.500], 13], [[0.170, 0.250], [0.300, 0.190], [0.450, 0.200], 10]])
      for (let i = 0; i < n; i++) { const k = (i + 0.3 + rnd() * 0.4) / n, q = 1 - k, u = q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], v = q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]; x.fillStyle = 'rgba(176,160,146,0.55)'; x.beginPath(); x.arc(u * W, v * H, 1.6 + rnd() * 1.2, 0, 7); x.fill(); }
    // the throat's pleats: deep folds fanning back and down from the jaw's corner
    for (const [b, c, w] of [[[0.420, 0.560], [0.520, 0.800], 8], [[0.380, 0.640], [0.440, 0.860], 8], [[0.330, 0.700], [0.340, 0.895], 7], [[0.270, 0.740], [0.240, 0.890], 6], [[0.470, 0.500], [0.610, 0.720], 7]]) { x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.330, 0.500)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke(); x.strokeStyle = 'rgba(92,78,70,0.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.338, 0.500)); x.quadraticCurveTo(...P(b[0] + 0.010, b[1]), ...P(c[0] + 0.012, c[1])); x.stroke(); }
    // the mouth, opening upward: from the upper jaw's tip back to the corner, down round the scoop of the lower jaw
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.86)'; x.beginPath(); x.moveTo(...P(0.152, 0.335)); x.quadraticCurveTo(...P(0.290, 0.330), ...P(0.345, 0.480)); x.quadraticCurveTo(...P(0.250, 0.640), ...P(0.110, 0.560)); x.quadraticCurveTo(...P(0.060, 0.480), ...P(0.066, 0.400)); x.quadraticCurveTo(...P(0.105, 0.430), ...P(0.152, 0.335)); x.closePath(); x.fill(); x.restore(); /* (7.18.12, owner) open to the water */
    // the lips: the upper jaw's edge, and the lower jaw's thick rim
    x.strokeStyle = 'rgba(70,58,52,0.9)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.152, 0.332)); x.quadraticCurveTo(...P(0.292, 0.326), ...P(0.350, 0.480)); x.stroke();
    x.lineWidth = 10; x.beginPath(); x.moveTo(...P(0.062, 0.395)); x.quadraticCurveTo(...P(0.050, 0.490), ...P(0.108, 0.566)); x.quadraticCurveTo(...P(0.250, 0.650), ...P(0.350, 0.486)); x.stroke(); });
  // the teeth: long, curved inward, translucent, amber toward the tip, uneven, with gaps (above: hanging down and back; below: rising and leaning in)
  const tooth = (u, v, du, dv, w, bend) => { const [x0, y0] = P(u, v), [x1, y1] = P(u + du, v + dv), g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(214,206,186,0.95)'); g.addColorStop(0.6, 'rgba(206,176,128,0.92)'); g.addColorStop(1, 'rgba(170,120,60,0.9)');
    x.fillStyle = g; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.5 + bend - w * 0.3, v + dv * 0.5), ...P(u + du, v + dv)); x.quadraticCurveTo(...P(u + du * 0.5 + bend + w * 1.1, v + dv * 0.45), ...P(u + w, v)); x.closePath(); x.fill(); };
  for (const [u, v, l] of [[0.172, 0.338, 0.070], [0.204, 0.336, 0.115], [0.236, 0.342, 0.060], [0.266, 0.356, 0.100], [0.296, 0.384, 0.052], [0.322, 0.424, 0.070]]) tooth(u, v, 0.014, l, 0.0048, 0.010);
  for (const [u, v, l] of [[0.066, 0.430, 0.105], [0.070, 0.500, 0.070], [0.100, 0.556, 0.140], [0.142, 0.592, 0.080], [0.186, 0.610, 0.150], [0.232, 0.604, 0.085], [0.276, 0.578, 0.115], [0.314, 0.532, 0.060]]) tooth(u, v, 0.022, -l, 0.0052, 0.018);
  // the eye: small, pale, set high
  { const [ex, ey] = P(0.300, 0.268); x.fillStyle = '#050404'; x.beginPath(); x.arc(ex, ey, 12, 0, 7); x.fill(); x.fillStyle = '#9aa6a4'; x.beginPath(); x.arc(ex, ey, 8.5, 0, 7); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(ex, ey, 4.2, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(ex - 2.5, ey - 3, 1.7, 0, 7); x.fill(); }
  return relief(K.c, BODY, { zmax: 0.115, zedge: 0.007, thick: 0.62, eye: [0.300, 0.268], scales: [0.5, 0.3, 0.02, 0.02, 0.0], gloss: 0.84, glow });
}
PAINTED[513] = { paint: paintHumpback, swim: 'tail', pec: [0.520, 0.520, [0.42, 0.34, 0.27]] };

// THE ANGLERFISH, the legend (7.17.6, owner: its own animal beside the humpback above, less round, its light a pale bone
// green and never electric blue, its lure between a pearl and a pinhead, and the lit parts truly lit). The humpback is a
// globe with a scoop of a jaw; this is a wedge: an angular plated brow, a hump under a crest of thick back-swept spines,
// a long undershot jaw whose needle fangs stand OUTSIDE the mouth as a cage (they clear the eye), a long arched rod over
// the head ending in a bulb that trails three lit threads, a second light on a branching barbel under the chin (as the
// netdevils carry), lines of light pores down the flank, a longer tail stalk and a wide torn fan of a tail.
function paintAnglerLegend() {
  const K = canvasKit(141), { x, P, path, fill, lin, rad, inside, rays, rnd, W, H } = K, glow = [], LC = [200, 238, 218];
  const BODY = [[0.205, 0.365], [0.222, 0.280], [0.290, 0.222], [0.400, 0.160], [0.520, 0.158], [0.620, 0.220], [0.700, 0.335], [0.770, 0.430], [0.840, 0.470], [0.872, 0.484],
    [0.872, 0.546], [0.800, 0.582], [0.720, 0.665], [0.640, 0.790], [0.520, 0.878], [0.380, 0.898], [0.250, 0.858], [0.150, 0.768], [0.088, 0.640], [0.066, 0.520], [0.096, 0.452], [0.150, 0.468]];
  const DORSAL = [[0.640, 0.236], [0.700, 0.110], [0.800, 0.180], [0.836, 0.440]], ANAL = [[0.700, 0.692], [0.760, 0.812], [0.830, 0.730], [0.832, 0.586]];
  const TAIL = [[0.856, 0.476], [0.930, 0.300], [0.998, 0.250], [0.974, 0.400], [0.996, 0.500], [0.972, 0.610], [0.994, 0.760], [0.925, 0.722], [0.856, 0.556]];
  for (const [f, a0, a1, b0, b1, n, g0, g1] of [[TAIL, [0.858, 0.49], [0.858, 0.55], [0.995, 0.26], [0.99, 0.75], 12, [0.855, 0.5], [0.995, 0.5]], [DORSAL, [0.65, 0.24], [0.83, 0.44], [0.70, 0.115], [0.80, 0.18], 12, [0.74, 0.42], [0.74, 0.12]], [ANAL, [0.705, 0.69], [0.83, 0.59], [0.76, 0.805], [0.83, 0.73], 6, [0.76, 0.62], [0.78, 0.81]]]) {
    fill(f, lin(g0[0], g0[1], g1[0], g1[1], [[0, '#1c1614'], [0.4, '#3e342e'], [1, '#6a5c50']])); rays(f, a0, a1, b0, b1, n, 'rgba(190,176,158,0.6)', 2.0); }
  // the crest: thick spines swept back over the brow and the hump, none alike
  { let sd = 47; const r2 = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), top = (u) => u < 0.40 ? 0.222 - (u - 0.29) * 0.56 : u < 0.52 ? 0.160 : 0.158 + (u - 0.52) * 0.62;
    for (let u = 0.305; u < 0.615; u += 0.040 + r2() * 0.018) { const h = 0.060 + r2() * 0.075, lean = 0.030 + r2() * 0.035, w = 0.010 + r2() * 0.004; x.fillStyle = '#4a4038'; x.beginPath(); x.moveTo(...P(u - w, top(u) + 0.022)); x.quadraticCurveTo(...P(u + lean * 0.2, top(u) - h * 0.6), ...P(u + lean, top(u) - h)); x.quadraticCurveTo(...P(u + lean * 0.7 + w, top(u) - h * 0.4), ...P(u + w * 1.3, top(u) + 0.022)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(150,136,120,0.6)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...P(u - w * 0.4, top(u) + 0.01)); x.quadraticCurveTo(...P(u + lean * 0.2, top(u) - h * 0.6), ...P(u + lean, top(u) - h)); x.stroke(); } }
  // the rod: long, arched forward over the head; its bulb (a light, of a middling size) and three lit threads trailing from it
  x.strokeStyle = '#231c18'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.300, 0.212)); x.bezierCurveTo(...P(0.292, -0.010), ...P(0.150, -0.020), ...P(0.124, 0.110)); x.stroke();
  x.strokeStyle = 'rgba(120,106,94,0.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.295, 0.200)); x.bezierCurveTo(...P(0.288, -0.004), ...P(0.154, -0.014), ...P(0.128, 0.104)); x.stroke();
  for (const [du, dv, l] of [[-0.030, 0.085, 2.6], [0.004, 0.105, 2.2], [0.034, 0.075, 2.0]]) { x.strokeStyle = 'rgba(150,170,160,0.75)'; x.lineWidth = l * 0.7; x.beginPath(); x.moveTo(...P(0.120, 0.150)); x.quadraticCurveTo(...P(0.120 + du * 0.3, 0.150 + dv * 0.6), ...P(0.120 + du, 0.150 + dv)); x.stroke(); x.fillStyle = '#eafff2'; x.beginPath(); x.arc(...P(0.120 + du, 0.150 + dv), l + 0.6, 0, 7); x.fill(); glow.push([0.120 + du, 0.150 + dv, 0.0042, LC]); }
  { const [bx, by] = P(0.120, 0.132); x.fillStyle = '#2a2420'; x.beginPath(); x.ellipse(bx, by, 25, 23, 0, 0, 7); x.fill(); const g = x.createRadialGradient(bx - 4, by - 4, 1, bx, by, 21); g.addColorStop(0, '#f8fff6'); g.addColorStop(0.5, '#cdeedd'); g.addColorStop(1, '#5e8a7c'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, 20, 0, 7); x.fill(); glow.push([0.120, 0.132, 0.0195, LC]); }
  // the chin barbel: a short trunk that forks, a light at each tip
  x.lineCap = 'round'; for (const [a, b, c, w] of [[[0.150, 0.760], [0.125, 0.850], [0.130, 0.930], 5], [[0.130, 0.880], [0.090, 0.910], [0.062, 0.965], 3], [[0.130, 0.900], [0.150, 0.950], [0.190, 0.975], 3], [[0.128, 0.840], [0.090, 0.850], [0.058, 0.880], 2.6]]) { x.strokeStyle = '#2a221d'; x.lineWidth = w; x.beginPath(); x.moveTo(...P(...a)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke(); x.fillStyle = '#eafff2'; x.beginPath(); x.arc(...P(...c), w * 0.55 + 2.2, 0, 7); x.fill(); glow.push([c[0], c[1], 0.0052, LC]); }
  fill(BODY, lin(0.4, 0.15, 0.4, 0.90, [[0, '#0e0b0a'], [0.35, '#231b17'], [0.7, '#17110f'], [1, '#0a0807']]));
  inside(BODY, () => {
    for (let i = 0; i < 40; i++) { const u = 0.10 + rnd() * 0.70, v = 0.18 + rnd() * 0.68, r = 0.03 + rnd() * 0.05; x.fillStyle = rad(u, v, r, [[0, 'rgba(74,62,54,0.22)'], [1, 'rgba(74,62,54,0)']]); x.beginPath(); x.arc(...P(u, v), r * W, 0, 7); x.fill(); }
    for (let i = 0; i < 480; i++) { const u = 0.07 + rnd() * 0.78, v = 0.16 + rnd() * 0.73, r = 1.4 + rnd() * 2.8; x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.arc(u * W + 1, v * H + 1.5, r, 0, 7); x.fill(); x.fillStyle = 'rgba(90,76,66,0.5)'; x.beginPath(); x.arc(u * W, v * H, r * 0.8, 0, 7); x.fill(); }
    // the brow: angular plates of bone under the skin, their seams dark, their upper edges catching light
    for (const pts of [[[0.225, 0.290], [0.300, 0.228], [0.370, 0.250], [0.330, 0.330], [0.250, 0.345]], [[0.372, 0.250], [0.450, 0.185], [0.520, 0.205], [0.480, 0.300], [0.392, 0.320]], [[0.335, 0.335], [0.392, 0.325], [0.470, 0.305], [0.470, 0.400], [0.380, 0.430]]]) { path(pts); x.fillStyle = 'rgba(56,46,40,0.55)'; x.fill(); path(pts); x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 4; x.stroke(); x.strokeStyle = 'rgba(128,112,98,0.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(...pts[0])); x.lineTo(...P(...pts[1])); x.lineTo(...P(...pts[2])); x.stroke(); }
    // the throat's pleats and the gill cover's edge
    for (const [b, c, w] of [[[0.470, 0.660], [0.560, 0.840], 8], [[0.420, 0.720], [0.470, 0.880], 8], [[0.360, 0.760], [0.360, 0.895], 7], [[0.300, 0.770], [0.260, 0.860], 6]]) { x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.400, 0.590)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke(); x.strokeStyle = 'rgba(96,82,72,0.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.408, 0.590)); x.quadraticCurveTo(...P(b[0] + 0.010, b[1]), ...P(c[0] + 0.012, c[1])); x.stroke(); }
    x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 4; x.beginPath(); x.moveTo(...P(0.560, 0.230)); x.quadraticCurveTo(...P(0.640, 0.500), ...P(0.560, 0.800)); x.stroke();
    // the mouth's dark: long, under the brow, the lower jaw running out past the upper
    x.fillStyle = '#030202'; x.beginPath(); x.moveTo(...P(0.208, 0.368)); x.quadraticCurveTo(...P(0.330, 0.420), ...P(0.410, 0.570)); x.quadraticCurveTo(...P(0.250, 0.680), ...P(0.092, 0.560)); x.quadraticCurveTo(...P(0.080, 0.500), ...P(0.100, 0.462)); x.quadraticCurveTo(...P(0.150, 0.480), ...P(0.208, 0.368)); x.closePath(); x.fill(); });
  // the fangs, rooted on the lips: below, long thin needles that rise outside the upper jaw (a cage, clear of the eye); above, shorter ones hanging between them; glassy, amber at the tips
  const UPL = [[0.208, 0.366], [0.330, 0.416], [0.412, 0.570]], LOL = [[0.090, 0.540], [0.250, 0.690], [0.412, 0.578]], qp = ([a, b, c], k) => { const q = 1 - k; return [q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]]; };
  const tooth = (u, v, du, dv, w, bend) => { const [x0, y0] = P(u, v), [x1, y1] = P(u + du, v + dv), g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(218,212,194,0.96)'); g.addColorStop(0.65, 'rgba(210,184,140,0.93)'); g.addColorStop(1, 'rgba(176,128,66,0.9)');
    x.fillStyle = g; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.5 + bend - w * 0.3, v + dv * 0.5), ...P(u + du, v + dv)); x.quadraticCurveTo(...P(u + du * 0.5 + bend + w * 1.1, v + dv * 0.45), ...P(u + w, v)); x.closePath(); x.fill(); };
  for (const [k, l] of [[0.06, 0.105], [0.20, 0.160], [0.34, 0.080], [0.50, 0.125], [0.68, 0.065], [0.84, 0.045]]) { const [u, v] = qp(UPL, k); tooth(u, v, -0.010, l, 0.0048, -0.008); }
  for (const [k, l] of [[0.03, 0.215], [0.13, 0.135], [0.24, 0.250], [0.36, 0.120], [0.48, 0.190], [0.61, 0.095], [0.74, 0.120], [0.87, 0.055]]) { const [u, v] = qp(LOL, k); tooth(u, v, 0.012, -l, 0.0050, 0.014); }
  inside(BODY, () => { x.strokeStyle = 'rgba(74,62,54,1)'; x.lineCap = 'round'; x.lineWidth = 8; x.beginPath(); x.moveTo(...P(...UPL[0])); x.quadraticCurveTo(...P(...UPL[1]), ...P(...UPL[2])); x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(...P(...LOL[0])); x.quadraticCurveTo(...P(...LOL[1]), ...P(...LOL[2])); x.stroke(); }); // the lips over the roots
  // the lines of light pores: one down the flank from the gill cover, one arc under the eye; uneven, in small groups
  K.lights(BODY, 0.585, 0.850, (u) => 0.470 + (u - 0.585) * 0.150, 16, 3.6, '#d6f4e4', glow, { group: 3, jitter: 0.012 });
  K.lights(BODY, 0.440, 0.560, (u) => 0.560 + (u - 0.44) * 0.90, 6, 3.2, '#d6f4e4', glow, { group: 2, jitter: 0.010 });
  for (const g of glow) if (!g[3]) g[3] = LC;
  { const [ex, ey] = P(0.350, 0.300); x.fillStyle = '#050404'; x.beginPath(); x.arc(ex, ey, 14, 0, 7); x.fill(); x.fillStyle = '#b8b09a'; x.beginPath(); x.arc(ex, ey, 10, 0, 7); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(ex, ey, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(ex - 3, ey - 3.5, 2, 0, 7); x.fill(); }
  return relief(K.c, BODY, { zmax: 0.105, zedge: 0.007, thick: 0.58, eye: [0.350, 0.300], scales: [0.5, 0.3, 0.02, 0.02, 0.0], gloss: 0.82, glow });
}
// (7.17.7, owner) NOT used: the Anglerfish goes back to its own old drawing (its shape and teeth as they were; the app's
// icon is that animal). This painter stays only as a record of what was tried and turned down.
// PAINTED[100] = { paint: paintAnglerLegend, swim: 'tail', pec: [0.600, 0.560, [0.34, 0.29, 0.24]] };

// (7.17.7, owner) An old drawing kept as it is, its skin worked over: SKINS[id](x, W, H, rnd) paints fine detail over the
// drawing, and a3d.js lays it only on the animal's own dark hide (never on its teeth, eye, fins' pale rays, lights or
// glow), so the shape, the teeth and the lights stay exactly the drawing's.
export const SKINS = {
  // the Anglerfish: a lumpy, wet black hide (after the owner's photograph of a humpback anglerfish): soft swellings, warts
  // each with its own small light on top, lines of pale pores, short folds, fine scratches
  100: (x, W, H, rnd) => {
    for (let i = 0; i < 70; i++) { const u = rnd() * W, v = rnd() * H, r = W * (0.02 + rnd() * 0.035), g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, 'rgba(96,82,74,0.26)'); g.addColorStop(1, 'rgba(96,82,74,0)'); x.fillStyle = g; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); }
    for (let i = 0; i < 1500; i++) { const u = rnd() * W, v = rnd() * H, r = 1.6 + rnd() * 3.4; x.fillStyle = 'rgba(0,0,0,0.55)'; x.beginPath(); x.arc(u + 1.2, v + 1.8, r, 0, 7); x.fill(); x.fillStyle = 'rgba(104,90,80,0.55)'; x.beginPath(); x.arc(u, v, r * 0.8, 0, 7); x.fill(); x.fillStyle = 'rgba(170,156,142,0.24)'; x.beginPath(); x.arc(u - r * 0.25, v - r * 0.3, r * 0.3, 0, 7); x.fill(); }
    x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = rnd() * W, v = rnd() * H, l = W * (0.03 + rnd() * 0.06), a = 1.0 + rnd() * 1.2; x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 3 + rnd() * 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a) * l * 0.5 + 8, v + Math.sin(a) * l * 0.5, u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); x.strokeStyle = 'rgba(120,104,92,0.3)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(u + 3, v); x.quadraticCurveTo(u + Math.cos(a) * l * 0.5 + 11, v + Math.sin(a) * l * 0.5, u + Math.cos(a) * l + 3, v + Math.sin(a) * l); x.stroke(); }
    for (let k = 0; k < 9; k++) { const u0 = rnd() * W, v0 = rnd() * H, a = rnd() * 6.28, n = 7 + (rnd() * 8 | 0); for (let i = 0; i < n; i++) { const d = i * (9 + rnd() * 5); x.fillStyle = 'rgba(176,164,150,0.30)'; x.beginPath(); x.arc(u0 + Math.cos(a) * d + Math.sin(i * 0.5) * 6, v0 + Math.sin(a) * d + Math.cos(i * 0.4) * 6, 1.4 + rnd() * 1.2, 0, 7); x.fill(); } }
    x.strokeStyle = 'rgba(150,136,122,0.22)'; x.lineWidth = 0.9; for (let i = 0; i < 260; i++) { const u = rnd() * W, v = rnd() * H; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 6 + rnd() * 16, v + (rnd() - 0.5) * 6); x.stroke(); }
  },
};

// ===================================================================================================================
// (7.18.0, owner: every fish through the new renderer, each from a reference photograph looked at first; deep first)
// ONE PAINTER FOR A BODY SHAPE. paintShape lays a shape down in the same order every time (fins, then the body over their
// roots, then what is on the skin, then lights, teeth, eye) so a family is a short description, not a page of drawing:
//   body  its outline (nose at the left; the curve passes through the points)      H   the picture's height (1024 wide)
//   fins  [{ p: outline (roots well INSIDE the body), c: colour, r: [root a, root b, edge a, edge b, rays], rc, rw }]
//   base  the body's colours from back to belly ([[0..1, colour]...], between top and bot)
//   under(K, glow) before the body · marks(K, glow) clipped to the body · over(K, glow) after it (teeth, barbels)
//   scl   painted scales [u0, v0, du, dv, alpha, colour] · grain [count, dark alpha, pale alpha] fine skin grain
//   eye   [u, v, radius px, iris, rim] · rs: the relief's scales · zmax, thick, gloss: how round and how wet
// References (iNaturalist taxon photographs, each looked at; licences and authors are kept beside them in the scratchpad's
// refs/licences.txt, never in the game) are named at each family.
function paintShape(o) {
  const K = canvasKit(o.seed || 7, 1024, o.H || 768), { x, P, fill, lin, inside, rays, scales, eye, rnd, W, H } = K, glow = [];
  for (const f of o.fins || []) { fill(f.p, f.c || o.fin || '#333'); if (f.r) rays(f.p, f.r[0], f.r[1], f.r[2], f.r[3], f.r[4], f.rc || 'rgba(0,0,0,0.3)', f.rw || 1.3); }
  if (o.under) o.under(K, glow);
  fill(o.body, Array.isArray(o.base) ? lin(0.5, o.top ?? 0.15, 0.5, o.bot ?? 0.85, o.base) : o.base);
  inside(o.body, () => { if (o.grain) for (let i = 0; i < o.grain[0]; i++) { x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${o.grain[1]})` : `rgba(210,200,186,${o.grain[2]})`; x.fillRect(rnd() * W, rnd() * H, 1.5 + rnd() * 1.6, 1.3 + rnd() * 1.4); } if (o.marks) o.marks(K, glow); });
  if (o.scl) scales(o.body, ...o.scl);
  if (o.over) o.over(K, glow);
  if (o.eye) fishEye(K, ...o.eye);
  return relief(K.c, o.body, { zmax: o.zmax ?? 0.06, zedge: 0.006, thick: o.thick ?? 0.4, eye: o.eye ? [o.eye[0], o.eye[1]] : [0.2, 0.45], scales: o.rs || [0.3, 0.3, 0.014, 0.018, 0.1], gloss: o.gloss, glow });
}
// small things many families share
// (7.18.1, owner: "cartoon eyes: a black disc with a white dot") AN EYE AS IT IS ON THE ANIMAL: a dark socket, an iris that is
// metal (silver, gold, grey: streaked from the pupil outward, darker at its rim), a large pupil that is deep blue-black and
// sits a little forward, the lens seen inside it as a dim grey-blue crescent, the brow's shadow across the top, and only a
// dull, small, stretched catch of light (never a white dot)
const fishEye = (K, u, v, r, iris = '#c9d2d4', rim = '#0a0c0e', o = {}) => { const { x, P, rnd } = K, [ex, ey] = P(u, v), pr = r * (o.pupil ?? 0.6);
  x.fillStyle = rim; x.beginPath(); x.ellipse(ex, ey, r + 3.5, r + 3, 0, 0, 7); x.fill();
  const g = x.createRadialGradient(ex, ey, pr * 0.9, ex, ey, r); g.addColorStop(0, '#2a2e30'); g.addColorStop(0.18, iris); g.addColorStop(0.7, iris); g.addColorStop(1, '#1a1c1e'); x.fillStyle = g; x.beginPath(); x.arc(ex, ey, r, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(ex, ey, r, 0, 7); x.clip(); x.lineWidth = Math.max(0.8, r * 0.05);
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + rnd() * 0.12; x.strokeStyle = i % 3 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.20)'; x.beginPath(); x.moveTo(ex + Math.cos(a) * pr, ey + Math.sin(a) * pr); x.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,0.38)'; x.beginPath(); x.ellipse(ex, ey - r * 0.95, r * 1.2, r * 0.62, 0, 0, 7); x.fill(); x.restore(); // the brow's shadow
  const px = ex - r * 0.07, py = ey + r * 0.02; x.fillStyle = '#04070a'; x.beginPath(); x.ellipse(px, py, pr, pr * 0.96, 0, 0, 7); x.fill();
  const lg = x.createRadialGradient(px + pr * 0.28, py + pr * 0.32, 0, px + pr * 0.28, py + pr * 0.32, pr * 0.9); lg.addColorStop(0, 'rgba(96,120,134,0.42)'); lg.addColorStop(1, 'rgba(96,120,134,0)'); x.fillStyle = lg; x.beginPath(); x.ellipse(px, py, pr, pr * 0.96, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(214,226,230,0.30)'; x.beginPath(); x.ellipse(px - pr * 0.34, py - pr * 0.42, pr * 0.26, pr * 0.10, -0.6, 0, 7); x.fill(); };
// (7.18.1, owner: "a stick smile", "a leaf cut out of its skin") A MOUTH IS TWO JAWS, a little open: the upper jaw from the snout
// (a) and the lower from the chin's tip (b) meet at the corner (c); between them the mouth's dark; the upper jaw's bone a
// pale strap along its edge, the lower jaw's edge paler too. bend bows both jaws (0 straight). The corner is never above
// the line a-c's own run, so nothing curls up into a smile. teeth: [[which jaw 0/1, place 0..1, length, half width]...]
const jaws = (K, a, b, c, o = {}) => { const { x, P } = K, bd = o.bend ?? 0.012, mu = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - bd], ml = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + bd], w = o.w ?? 5;
  // (7.18.2, owner) an open mouth is OPEN: the gap between the jaws is cut out of the picture, so the water shows through it in the game (it is never a black patch on the fish)
  x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(...a)); x.quadraticCurveTo(...P(...mu), ...P(...c)); x.quadraticCurveTo(...P(...ml), ...P(...b)); x.closePath(); x.fill(); x.restore();
  for (const [j, k, l, hw] of o.teeth || []) { const [tu, tv] = j ? qAt(b, ml, c, k) : qAt(a, mu, c, k); needle(K, tu, tv, (o.lean ?? 0.004) * (j ? 1 : -1), j ? -l : l, hw); }
  strokeQ(K, a, mu, c, o.bone || 'rgba(150,140,128,0.9)', w); strokeQ(K, [a[0], a[1] - 0.004], [mu[0], mu[1] - 0.006], [c[0], c[1] - 0.004], 'rgba(240,236,226,0.22)', w * 0.3);
  strokeQ(K, b, ml, c, o.bone2 || o.bone || 'rgba(120,112,102,0.9)', w * 1.15); };
// (7.18.2, owner: "thin, spindly fins: not a smooth thick shape; jagged, almost clear") A FIN AS IT IS ON A DEEP-SEA FISH: separate
// fine rays fanned from its root (a0..a1) to its edge (b0..b1), each its own length (tips uneven and free), a little bowed,
// with only a faint clear web slung low between them (the water shows through it), its edge notched between the rays
const rayFin = (K, a0, a1, b0, b1, n, o = {}) => { const { x, P, rnd } = K, R = [], col = o.col || [214, 222, 222], web = o.web ?? 0.20, free = o.free ?? 0.22;
  for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0.5, l = (o.len ? o.len(k) : 1) * (0.80 + rnd() * 0.26), r = [a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k], e = [b0[0] + (b1[0] - b0[0]) * k, b0[1] + (b1[1] - b0[1]) * k]; R.push([r, [r[0] + (e[0] - r[0]) * l, r[1] + (e[1] - r[1]) * l]]); }
  x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${web})`; x.beginPath(); x.moveTo(...P(...R[0][0])); for (let i = 0; i < n; i++) { const [r, t] = R[i], w = [r[0] + (t[0] - r[0]) * (1 - free), r[1] + (t[1] - r[1]) * (1 - free)]; x.lineTo(...P(...w)); if (i < n - 1) { const [r2, t2] = R[i + 1], m = [(w[0] + r2[0] + (t2[0] - r2[0]) * (1 - free)) / 2, (w[1] + r2[1] + (t2[1] - r2[1]) * (1 - free)) / 2], c = [(r[0] + r2[0]) / 2, (r[1] + r2[1]) / 2]; x.lineTo(...P(m[0] + (c[0] - m[0]) * 0.22, m[1] + (c[1] - m[1]) * 0.22)); } }
  x.lineTo(...P(...R[n - 1][0])); x.closePath(); x.fill();
  x.lineCap = 'round'; for (const [r, t] of R) { const bow = (rnd() - 0.5) * 0.02, m = [(r[0] + t[0]) / 2 + (t[1] - r[1]) * bow * 4, (r[1] + t[1]) / 2 - (t[0] - r[0]) * bow * 4]; x.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${o.ray ?? 0.78})`; x.lineWidth = o.w ?? 1.7; x.beginPath(); x.moveTo(...P(...r)); x.quadraticCurveTo(...P(...m), ...P(...t)); x.stroke(); } };
// where a body's outline lies at u: its upper (side -1) or lower (side 1) edge, from the listed points
const edgeAt = (body, u, side) => { let best = null; for (let i = 0; i < body.length; i++) { const p = body[i], q = body[(i + 1) % body.length]; if ((p[0] - u) * (q[0] - u) > 0 || p[0] === q[0]) continue; const v = p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); if (best === null || (side > 0 ? v > best : v < best)) best = v; } return best ?? 0.5; };
const strokeQ = (K, a, b, c, col, w) => { const { x, P } = K; x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(...a)); x.quadraticCurveTo(...P(...b), ...P(...c)); x.stroke(); };
const qAt = (a, b, c, k) => { const q = 1 - k; return [q * q * a[0] + 2 * q * k * b[0] + k * k * c[0], q * q * a[1] + 2 * q * k * b[1] + k * k * c[1]]; };
const needle = (K, u, v, du, dv, w, col = 'rgba(226,224,208,0.95)') => { const { x, P } = K; x.fillStyle = col; x.beginPath(); x.moveTo(...P(u - w, v)); x.quadraticCurveTo(...P(u + du * 0.4, v + dv * 0.6), ...P(u + du, v + dv)); x.lineTo(...P(u + w, v)); x.closePath(); x.fill(); };
const organ = (K, glow, u, v, r, col = '#bfe8f0', rgb = null) => { const { x, P, W } = K; x.fillStyle = col; x.beginPath(); x.arc(...P(u, v), r, 0, 7); x.fill(); glow.push(rgb ? [u, v, r / W * 1.5, rgb] : [u, v, r / W * 1.5]); };

// THE SLIM, BIG-EYED FISH OF THE MID-WATER (one body, told apart by what the photographs show):
//   lanternfish (Myctophum punctatum, Benthosema glaciale): a blunt head a quarter of the fish, a very large eye right at
//     the snout, a big mouth to behind the eye, silver flanks in clear scale rows under a dark back, a large forked tail,
//     and light organs as separate pearls low on the flank and belly, in groups, never one ruled row
//   bristlemouth (Cyclothone): thin and dark, a very small eye, a long jaw of fine bristles, fins far back
//   deep-sea smelts, owlfish (Bathylagus): short and stubby, black, the eye enormous, the skin in a net of big scale pockets
//   argentine (Argentina silus): long, silver and pink, a pointed snout, a large eye; slickhead: a dark naked head, soft
// o: head 0 pointed .. 1 blunt · eyeR px · jaw: how far back the mouth runs · deep: the body's depth (1 = lanternfish)
//    cols [back, flank, belly] · net: scale pockets drawn as a dark net · rows: scale rows · org: 'lantern' | 'head' | 'bristle'
function paintTorpedo(o = {}) {
  const d = o.deep ?? 1, hd = o.head ?? 1, V = (v) => 0.5 + (v - 0.5) * d, sn = 0.045 + (1 - hd) * 0.02;
  const body = [[sn, 0.50], [sn + 0.012 + 0.01 * hd, 0.36 + 0.05 * (1 - hd)], [0.110, 0.26 + 0.07 * (1 - hd)], [0.200, 0.215], [0.330, 0.215], [0.480, 0.26], [0.640, 0.345], [0.780, 0.425], [0.870, 0.458],
    [0.870, 0.552], [0.780, 0.598], [0.640, 0.678], [0.480, 0.752], [0.330, 0.792], [0.200, 0.788], [0.110, 0.735 - 0.05 * (1 - hd)], [sn + 0.014, 0.63 - 0.04 * (1 - hd)]].map(([u, v]) => [u, V(v)]);
  const back = o.back ?? 0, fa = o.fin || 'rgb(86,96,104)', F = (pts) => pts.map(([u, v]) => [u + back, V(v)]);
  const fins = [{ p: [[0.845, V(0.475)], [0.985, V(0.20), 1], [0.940, 0.505], [0.985, V(0.81), 1], [0.845, V(0.535)]], c: fa, r: [[0.86, V(0.47)], [0.86, V(0.54)], [0.985, V(0.21)], [0.985, V(0.80)], 16], rc: 'rgba(20,26,30,0.4)' },
    { p: F([[0.385, 0.30], [0.440, 0.06], [0.555, 0.10], [0.590, 0.36]]), c: fa, r: [[0.40 + back, V(0.28)], [0.58 + back, V(0.34)], [0.44 + back, V(0.07)], [0.55 + back, V(0.11)], 11], rc: 'rgba(20,26,30,0.4)' },
    { p: F([[0.505, 0.70], [0.560, 0.925], [0.680, 0.845], [0.745, 0.60]]), c: fa, r: [[0.52 + back, V(0.71)], [0.73 + back, V(0.62)], [0.56 + back, V(0.915)], [0.68 + back, V(0.84)], 12], rc: 'rgba(20,26,30,0.4)' },
    { p: F([[0.385, 0.74], [0.430, 0.945], [0.485, 0.905], [0.480, 0.72]]), c: fa, r: [[0.40 + back, V(0.75)], [0.47 + back, V(0.73)], [0.43 + back, V(0.935)], [0.485 + back, V(0.90)], 6], rc: 'rgba(20,26,30,0.4)' }];
  if (o.adipose !== false) fins.push({ p: F([[0.690, 0.40], [0.722, 0.295], [0.752, 0.33], [0.765, 0.43]]), c: fa });
  const [cb, cf, cv] = o.cols || ['#1a2430', '#8a949c', '#c8ccce'], ex = 0.118 + (o.eyeX || 0), ey = V(0.43), er = o.eyeR ?? 30, jw = o.jaw ?? 0.19;
  return paintShape({ seed: o.seed, H: 420, body, fins, base: [[0, cb], [0.34, cb], [0.52, cf], [0.86, cv], [1, cf]], top: V(0.21), bot: V(0.80), grain: [1600, 0.16, 0.10], zmax: 0.055, thick: 0.46, gloss: o.gloss,
    rs: o.net ? [0.24, V(0.24), 0.05, 0.062, 0.3] : [0.22, V(0.24), 0.026, 0.034, 0.22], eye: [ex, ey, er, o.iris || '#c9d2d4', '#0a0c0e'],
    marks: (K, glow) => { const { x, P, W, H, rnd } = K;
      if (o.net) { x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 2.2; for (let r = 0; r < 9; r++) for (let q = 0; q < 16; q++) { const u = 0.23 + q * 0.043 + (r % 2) * 0.0215, v = V(0.24 + r * 0.068); x.beginPath(); x.arc(...P(u, v), 0.031 * W, -1.05, 1.05); x.stroke(); } } // big scale pockets, a dark net (Bathylagus)
      else if (o.rows !== false) { x.strokeStyle = 'rgba(8,14,20,0.30)'; x.lineWidth = 1.2; for (let r = 0; r < 12; r++) for (let q = 0; q < 30; q++) { const u = 0.23 + q * 0.0215 + (r % 2) * 0.0108, v = V(0.25 + r * 0.047); x.beginPath(); x.arc(...P(u, v), 0.0125 * W, -0.95, 0.95); x.stroke(); } }
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.205, V(0.24))); x.quadraticCurveTo(...P(0.245, 0.5), ...P(0.200, V(0.775))); x.stroke(); // the gill cover's edge
      if (o.headDark) { x.fillStyle = o.headDark; x.beginPath(); x.moveTo(...P(0, 0)); x.lineTo(...P(0.205, 0)); x.quadraticCurveTo(...P(0.245, 0.5), ...P(0.200, 1)); x.lineTo(...P(0, 1)); x.closePath(); x.fill(); }
      // the mouth: from the snout back under the eye (a lanternfish's and a bristlemouth's reach behind it)
      { const br = o.org === 'bristle', A = [sn + 0.006, V(0.515)], B = [sn + 0.012, V(0.560)], C = [sn + jw, V(0.640)], T = []; if (br) for (let k = 0.06; k < 0.96; k += 0.05) { T.push([0, k, 0.030, 0.0012]); T.push([1, k + 0.02, 0.026, 0.0012]); } // (a bristlemouth's fine bristles on both jaws)
        jaws(K, A, B, C, { w: br ? 3.2 : 4.2, bend: 0.006, teeth: T, bone: o.jawCol || 'rgba(170,164,152,0.85)' }); }
      // light organs, where the photographs have them: separate pearls in groups, low on the head and flank, a few higher
      if (o.org === 'lantern' || o.org === 'head') { const pr = (u, v, r = 4.4) => organ(K, glow, u, V(v), r * (0.85 + rnd() * 0.3), '#cfeef4');
        for (const [u, v] of [[0.165, 0.66], [0.185, 0.705], [0.150, 0.60]]) pr(u, v, 4.0);                       // on the cheek and gill cover
        for (const [u, v] of [[0.225, 0.762], [0.262, 0.772], [0.300, 0.776], [0.338, 0.778], [0.378, 0.774]]) pr(u, v); // along the breast
        for (const [u, v] of [[0.430, 0.752], [0.462, 0.742], [0.496, 0.732]]) pr(u, v);                           // before the anal fin
        for (const [u, v] of [[0.560, 0.700], [0.592, 0.688], [0.624, 0.674], [0.690, 0.642], [0.722, 0.626], [0.752, 0.610]]) pr(u, v, 4.0); // over the anal fin, in two groups
        for (const [u, v] of [[0.812, 0.586], [0.836, 0.574]]) pr(u, v, 3.8);                                      // at the tail's root
        for (const [u, v] of [[0.300, 0.560], [0.420, 0.600], [0.520, 0.560]]) pr(u, v, 3.6);                      // the few set higher on the flank
        if (o.org === 'head') { organ(K, glow, ex - 0.045, ey - 0.02, 12, '#e8fbff'); organ(K, glow, ex - 0.040, ey + 0.085, 8, '#d8f4fa'); } } }, // the headlightfish's lamps in front of the eye
  });
}
PAINTED[98] = { paint: () => paintTorpedo({ seed: 201, org: 'lantern', eyeR: 37, jaw: 0.2, cols: ['#161c22', '#8a8478', '#c8c2b4'] }), swim: 'tail', pec: [0.235, 0.62, [0.42, 0.46, 0.50]] };
PAINTED[450] = { paint: () => paintTorpedo({ seed: 203, org: 'lantern', cols: ['#0e1216', '#5a6066', '#8e9498'], eyeR: 27, deep: 0.94 }), swim: 'tail', pec: [0.235, 0.62, [0.30, 0.33, 0.36]] };
PAINTED[532] = { paint: () => paintTorpedo({ seed: 205, org: 'head', cols: ['#161c26', '#6e7880', '#aab0b4'], eyeR: 32 }), swim: 'tail', pec: [0.235, 0.62, [0.36, 0.40, 0.44]] };
PAINTED[327] = { paint: () => paintTorpedo({ seed: 207, org: 'bristle', head: 0.35, eyeR: 9, jaw: 0.21, deep: 0.62, back: 0.12, rows: false, adipose: false, cols: ['#2a2622', '#5a5248', '#7a7064'], fin: 'rgb(74,70,64)', iris: '#8a8a84' }), swim: 'tail', pec: [0.245, 0.60, [0.30, 0.28, 0.25]] };
PAINTED[525] = { paint: () => paintTorpedo({ seed: 209, org: 'bristle', head: 0.3, eyeR: 7, jaw: 0.22, deep: 0.58, back: 0.12, rows: false, adipose: false, cols: ['#0e0c0c', '#1e1a1a', '#2a2424'], fin: 'rgb(34,30,30)', iris: '#6a6a66' }), swim: 'tail', pec: [0.245, 0.60, [0.14, 0.12, 0.12]] };
PAINTED[516] = { paint: () => paintTorpedo({ seed: 211, net: true, eyeR: 46, jaw: 0.07, deep: 1.12, eyeX: 0.02, cols: ['#0c0c10', '#22222a', '#34343c'], fin: 'rgb(40,40,48)', iris: '#9aa6b0' }), swim: 'tail', pec: [0.245, 0.62, [0.16, 0.16, 0.19]] };
PAINTED[518] = { paint: () => paintTorpedo({ seed: 213, net: true, eyeR: 42, jaw: 0.07, deep: 1.06, eyeX: 0.02, cols: ['#14100e', '#2e2622', '#3e3630'], fin: 'rgb(52,44,40)', iris: '#a8a69a' }), swim: 'tail', pec: [0.245, 0.62, [0.20, 0.17, 0.15]] };
PAINTED[517] = { paint: () => paintTorpedo({ seed: 215, head: 0.45, eyeR: 30, jaw: 0.08, deep: 0.74, cols: ['#3a3834', '#8e8a80', '#c6c2b6'], fin: 'rgb(110,106,98)' }), swim: 'tail', pec: [0.240, 0.60, [0.46, 0.44, 0.40]] };
PAINTED[519] = { paint: () => paintTorpedo({ seed: 217, head: 0.2, eyeR: 33, jaw: 0.075, deep: 0.72, eyeX: 0.012, cols: ['#6a7068', '#d8c4c0', '#eee6e2'], fin: 'rgb(150,150,140)', iris: '#e2e4dc' }), swim: 'tail', pec: [0.240, 0.60, [0.62, 0.60, 0.56]] };
PAINTED[338] = { paint: () => paintTorpedo({ seed: 219, head: 0.6, eyeR: 24, jaw: 0.13, deep: 0.92, back: 0.14, rows: true, adipose: false, headDark: 'rgba(8,6,8,0.62)', cols: ['#2a2428', '#4a4046', '#5a5056'], fin: 'rgb(40,34,38)', iris: '#9a98a0' }), swim: 'tail', pec: [0.245, 0.62, [0.20, 0.17, 0.19]] };
PAINTED[520] = { paint: () => paintTorpedo({ seed: 221, head: 0.55, eyeR: 25, jaw: 0.14, deep: 0.96, back: 0.14, rows: true, adipose: false, headDark: 'rgba(10,6,4,0.66)', cols: ['#30241e', '#54423a', '#665248'], fin: 'rgb(46,36,30)', iris: '#a09a92' }), swim: 'tail', pec: [0.245, 0.62, [0.22, 0.18, 0.15]] };

// THE LOVELY HATCHETFISH, Argyropelecus aculeatus (7.18.2, owner: one fish at a time, with real effort; painted from the
// iNaturalist photograph of a fresh specimen, side on, kept in the scratchpad's refs/). What that photograph shows:
//   outline  the lower jaw is the front of the fish, thrust forward and up, the mouth a steep open cut behind it; the back
//            climbs to a hump and then runs STRAIGHT down to a short tail stalk; the belly drops from the chin to a deep,
//            slanted, nearly flat keel, ends in an upright step, and a second slanted edge climbs from there to the stalk
//   skin     the back's rim is black; the upper flank is pewter mirror in fine upright plates, brightest behind the head;
//            the lower half darkens in tall uneven bars; the keel itself is black
//   organs   set IN that black, a close row of large pale windows, each a tall rounded tombstone of grey-violet glass,
//            uneven in size and lean, growing toward the rear; five more climb the slanted edge under the tail and a few
//            sit under the stalk; two stand higher, above the breast. They are glass, not sockets and not teeth
//   head     a large eye turned upward, dark with a rust-brown iris; clear bony plates over the cheek; a pale lower lip;
//            fine needle teeth on both jaws; the gill cover a pale upright strap
//   fins     clear, with fine rays: a fan of a tail, a soft dorsal behind a short bony blade, a small anal fin
function paintHatchetLovely() {
  const K = canvasKit(235), { x, P, path, fill, lin, rad, inside, rays, rnd, W, H } = K, glow = [];
  const BODY = [[0.070, 0.460, 1], [0.100, 0.400], [0.140, 0.350, 1], [0.190, 0.260], [0.330, 0.150], [0.480, 0.130, 1], [0.640, 0.250], [0.780, 0.360, 1], [0.870, 0.338], [0.874, 0.440, 1],
    [0.750, 0.445], [0.580, 0.545, 1], [0.570, 0.790, 1], [0.480, 0.845], [0.380, 0.830], [0.275, 0.780], [0.190, 0.690, 1], [0.130, 0.585], [0.088, 0.520]];
  const CLEAR = 'rgb(150,158,162)', RAY = 'rgba(232,236,236,0.55)';
  const TAIL = [[0.858, 0.350], [0.940, 0.250], [0.990, 0.205, 1], [0.972, 0.330], [0.992, 0.392], [0.965, 0.430], [0.990, 0.520, 1], [0.930, 0.500], [0.858, 0.436]];
  const DORSAL = [[0.500, 0.150], [0.560, 0.045], [0.640, 0.110], [0.720, 0.330]], BLADE = [[0.440, 0.150], [0.470, 0.040, 1], [0.505, 0.150]], ANAL = [[0.600, 0.520], [0.640, 0.640], [0.720, 0.585], [0.750, 0.435]];
  // the fins as the photograph has them: spindly, clear, their rays free at the tips (the tail a ragged fan, the dorsal a row of
  // fine rays behind the blade, the anal fin short)
  rayFin(K, [0.862, 0.352], [0.862, 0.436], [1.000, 0.190], [1.000, 0.540], 19, { len: (k) => 0.72 + 0.28 * Math.abs(k - 0.5) * 2, w: 1.5 });
  rayFin(K, [0.505, 0.160], [0.725, 0.330], [0.590, 0.020], [0.800, 0.250], 13, { len: (k) => 1 - 0.55 * k, w: 1.5 });
  rayFin(K, [0.605, 0.530], [0.748, 0.440], [0.625, 0.670], [0.790, 0.560], 11, { len: (k) => 1 - 0.4 * k, w: 1.4 });
  for (const [u, l] of [[0.455, 0.10], [0.468, 0.14], [0.482, 0.09]]) { x.strokeStyle = 'rgba(206,214,214,0.75)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...P(u, 0.150)); x.lineTo(...P(u + 0.012, 0.150 - l)); x.stroke(); } // fine spines over the blade
  fill(BLADE, '#20262a');
  fill(BODY, lin(0.4, 0.13, 0.4, 0.85, [[0, '#07090b'], [0.07, '#0c0f12'], [0.16, '#8e9698'], [0.40, '#a9b0b0'], [0.56, '#5d6468'], [0.74, '#25292d'], [1, '#050607']]));
  inside(BODY, () => {
    // the mirror: fine upright plates, each its own tone; brightest in a patch behind the head, tarnished elsewhere
    for (let i = 0; i < 150; i++) { const u = 0.26 + i * 0.0041 + (rnd() - 0.5) * 0.002, sh = rnd(); x.strokeStyle = sh < 0.5 ? `rgba(18,22,26,${(0.10 + rnd() * 0.22).toFixed(3)})` : `rgba(236,240,238,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2.4; x.beginPath(); x.moveTo(...P(u + 0.012, 0.13)); x.lineTo(...P(u - 0.012, 0.86)); x.stroke(); }
    x.fillStyle = rad(0.42, 0.30, 0.2, [[0, 'rgba(240,244,242,0.42)'], [0.6, 'rgba(240,244,242,0.14)'], [1, 'rgba(240,244,242,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const u = 0.25 + rnd() * 0.58, v = 0.18 + rnd() * 0.5, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.6 ? `rgba(16,18,22,${(0.05 + rnd() * 0.09).toFixed(3)})` : `rgba(206,196,176,${(0.05 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 0.55, r, 0.15, 0, 7); x.fill(); }
    // the back's black rim, following the straight slope
    x.strokeStyle = 'rgba(4,5,6,0.9)'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(0.19, 0.262)); x.lineTo(...P(0.33, 0.152)); x.lineTo(...P(0.48, 0.132)); x.lineTo(...P(0.78, 0.362)); x.lineTo(...P(0.87, 0.34)); x.stroke();
    // the lower half: tall dark bars rising from the keel, none alike
    for (let i = 0; i < 15; i++) { const u = 0.215 + i * 0.0245 + (rnd() - 0.5) * 0.006, top = 0.40 + rnd() * 0.16, w = 0.010 + rnd() * 0.010, g = x.createLinearGradient(0, top * H, 0, 0.80 * H); g.addColorStop(0, 'rgba(6,7,9,0)'); g.addColorStop(0.5, 'rgba(6,7,9,0.62)'); g.addColorStop(1, 'rgba(6,7,9,0.96)'); x.fillStyle = g; x.beginPath(); x.moveTo(...P(u - w * 0.4, top)); x.lineTo(...P(u + w * 0.4, top)); x.lineTo(...P(u + w * 1.3 - 0.01, 0.86)); x.lineTo(...P(u - w * 1.3 - 0.01, 0.86)); x.closePath(); x.fill(); }
    // the keel's black, along the slanted bottom, up the step and along the second slant under the tail
    x.fillStyle = '#040506'; path([[0.170, 0.650], [0.275, 0.705], [0.380, 0.735], [0.480, 0.745], [0.585, 0.700], [0.585, 0.90], [0.170, 0.90]]); x.fill();
    path([[0.566, 0.520, 1], [0.760, 0.412], [0.880, 0.408], [0.880, 0.47], [0.570, 0.62]]); x.fill();
    // the light organs: tall rounded windows of grey-violet glass standing in the black, uneven, larger toward the rear
    const win = (u, vb, w, h, lean) => { const [bx, by] = P(u, vb), ww = w * W, hh = h * H, sk = lean * hh; x.save(); x.translate(bx, by);
      x.beginPath(); x.moveTo(-ww / 2, 0); x.lineTo(-ww / 2 + sk, -hh + ww / 2); x.quadraticCurveTo(sk, -hh - ww * 0.35, ww / 2 + sk, -hh + ww / 2); x.lineTo(ww / 2, 0); x.quadraticCurveTo(0, ww * 0.3, -ww / 2, 0); x.closePath();
      const g = x.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#4c4a58'); g.addColorStop(0.45, '#8a879a'); g.addColorStop(0.85, '#c9c5d6'); g.addColorStop(1, '#8f8ca2'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(2,2,3,0.9)'; x.lineWidth = 2.2; x.stroke();
      x.fillStyle = 'rgba(244,244,250,0.34)'; x.beginPath(); x.ellipse(-ww * 0.16 + sk * 0.4, -hh * 0.42, ww * 0.11, hh * 0.26, 0.1, 0, 7); x.fill(); x.restore();
      glow.push([u, vb - h * 0.30, Math.max(0.0028, w * 0.16), [168, 186, 232]]); }; /* (a small point low in each window is its light; the window itself stays glass, never a white bulb) */
    const keel = (u) => u < 0.275 ? 0.690 + (u - 0.19) * 1.06 : u < 0.38 ? 0.780 + (u - 0.275) * 0.476 : u < 0.48 ? 0.830 + (u - 0.38) * 0.15 : 0.845 - (u - 0.48) * 0.61;
    { let u = 0.214; for (let i = 0; i < 12; i++) { const w = 0.021 + i * 0.0011 + rnd() * 0.004; win(u + w / 2, keel(u + w / 2) - 0.010, w * 0.92, 0.058 + i * 0.0048 + rnd() * 0.012, (rnd() - 0.5) * 0.10); u += w + 0.0035 + rnd() * 0.002; } }
    for (const [u, v, w, h] of [[0.600, 0.545, 0.022, 0.060], [0.628, 0.528, 0.021, 0.056], [0.655, 0.512, 0.020, 0.050], [0.682, 0.497, 0.018, 0.044], [0.708, 0.482, 0.016, 0.038]]) win(u, v + 0.004, w, h, -0.08 + rnd() * 0.06);
    for (const [u, v, w, h] of [[0.780, 0.448, 0.016, 0.030], [0.802, 0.446, 0.015, 0.028], [0.824, 0.444, 0.014, 0.026]]) win(u, v, w, h, 0);
    for (const [u, v, w, h] of [[0.318, 0.560, 0.022, 0.050], [0.350, 0.625, 0.022, 0.050]]) win(u, v, w, h, 0.06);
    // the head: darker, with clear bony plates over the cheek (pale panels in dark seams) and the gill cover's pale upright strap
    x.fillStyle = lin(0.07, 0.4, 0.31, 0.4, [[0, 'rgba(8,9,11,0.72)'], [0.75, 'rgba(8,9,11,0.50)'], [1, 'rgba(8,9,11,0)']]); x.fillRect(0, 0, W * 0.33, H);
    for (const pts of [[[0.150, 0.420], [0.235, 0.415], [0.250, 0.520], [0.175, 0.560]], [[0.180, 0.575], [0.255, 0.535], [0.262, 0.640], [0.215, 0.690]], [[0.112, 0.470], [0.148, 0.432], [0.170, 0.552], [0.138, 0.572]]]) { path(pts); x.fillStyle = 'rgba(176,182,180,0.30)'; x.fill(); path(pts); x.strokeStyle = 'rgba(2,3,4,0.8)'; x.lineWidth = 2.6; x.stroke(); x.strokeStyle = 'rgba(232,236,232,0.28)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(pts[0][0] + 0.006, pts[0][1] + 0.008)); x.lineTo(...P(pts[1][0] - 0.006, pts[1][1] + 0.008)); x.stroke(); }
    x.strokeStyle = 'rgba(3,4,5,0.9)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.286, 0.205)); x.quadraticCurveTo(...P(0.318, 0.46), ...P(0.262, 0.745)); x.stroke();
    x.strokeStyle = 'rgba(214,220,216,0.50)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.296, 0.215)); x.quadraticCurveTo(...P(0.328, 0.46), ...P(0.272, 0.740)); x.stroke();
    // the mouth: a steep open cut. Its dark, then the lower jaw's heavy bone from the chin up to the pale lip at its tip, the
    // upper jaw's strap from the snout down and back to the corner, and fine needle teeth standing on both
    const TIP = [0.078, 0.462], SN = [0.140, 0.356], COR = [0.172, 0.560], CH = [0.132, 0.582];
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(...TIP)); x.quadraticCurveTo(...P(0.118, 0.400), ...P(...SN)); x.quadraticCurveTo(...P(0.172, 0.450), ...P(...COR)); x.quadraticCurveTo(...P(0.120, 0.530), ...P(...TIP)); x.closePath(); x.fill(); x.restore(); // (owner) the open mouth is cut out: the water shows through it
    for (let k = 0.10; k < 0.92; k += 0.085) { const [u, v] = qAt(SN, [0.172, 0.450], COR, k); needle(K, u - 0.002, v, -0.011, 0.016 + (k * 7 % 1) * 0.008, 0.0017, 'rgba(232,232,220,0.9)'); }
    for (let k = 0.08; k < 0.92; k += 0.075) { const [u, v] = qAt(TIP, [0.120, 0.530], COR, k); needle(K, u + 0.002, v, 0.010, -0.018 - (k * 5 % 1) * 0.008, 0.0017, 'rgba(232,232,220,0.9)'); }
    x.lineCap = 'round'; x.strokeStyle = '#1a1e20'; x.lineWidth = 12; x.beginPath(); x.moveTo(...P(...CH)); x.quadraticCurveTo(...P(0.092, 0.545), ...P(...TIP)); x.stroke(); x.strokeStyle = 'rgba(150,156,154,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(CH[0] - 0.004, CH[1] - 0.006)); x.quadraticCurveTo(...P(0.090, 0.540), ...P(TIP[0] + 0.003, TIP[1] + 0.006)); x.stroke();
    x.strokeStyle = '#1e2224'; x.lineWidth = 9; x.beginPath(); x.moveTo(...P(...SN)); x.quadraticCurveTo(...P(0.180, 0.450), ...P(COR[0] + 0.004, COR[1])); x.stroke(); x.strokeStyle = 'rgba(170,176,172,0.5)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(SN[0] + 0.006, SN[1] + 0.004)); x.quadraticCurveTo(...P(0.186, 0.450), ...P(COR[0] + 0.009, COR[1] - 0.004)); x.stroke();
    x.fillStyle = '#d8cdb8'; x.beginPath(); x.ellipse(...P(TIP[0] + 0.006, TIP[1] + 0.004), 9, 6, -0.9, 0, 7); x.fill(); // the pale lip at the lower jaw's tip
    x.fillStyle = '#020202'; x.beginPath(); x.ellipse(...P(0.150, 0.372), 5, 3.5, -0.6, 0, 7); x.fill(); }); // the nostril
  fishEye(K, 0.212, 0.330, 34, '#4e3424', '#050607', { pupil: 0.74 });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.006, thick: 0.3, eye: [0.212, 0.330], scales: [0.3, 0.2, 0.03, 0.05, 0.05], gloss: 0.82, glow });
}
PAINTED[484] = { paint: paintHatchetLovely, swim: 'row', pec: [0.300, 0.560, [0.62, 0.65, 0.66]] };
// (7.18.2, owner: the other two hatchetfish were rushed copies; they go back to their old drawings until each is painted from
// its own photograph, one at a time)
// (7.18.3) both painted again below, each from its own photograph

// (7.18.3) The Silver Hatchetfish (99), from its own photograph (iNaturalist, Argyropelecus aculeatus, alive in open water).
//   outline  the deepest of the three: the belly hangs far below a short narrow stalk; the back a hump, peaked before the
//            middle; the keel ends in a square step armed with small spines (its name: aculeatus, spiny)
//   body     tarnished silver only above; from the middle down, broad black bars run together into a dark bronze-black belly
//   organs   spoon-shaped: a dark neck widening down into a pale pewter oval, hung in a row along the keel, each its own
//            size; a short arc of them under the anal slope; three under the stalk. Dull glass, the light a point low in each
//   head     black bone, the eye a tube turned upward with a warm amber rim; the mouth nearly upright, a tan lip at the
//            lower jaw's tip, needle teeth on both jaws
//   fins     a tall ragged crest of free spines on the hump, a wispy clear tail from a black root
function paintHatchetSilver() {
  const K = canvasKit(99), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.070, 0.451, 1], [0.096, 0.392], [0.129, 0.342, 1], [0.197, 0.237], [0.325, 0.154], [0.481, 0.128, 1], [0.658, 0.264], [0.795, 0.318], [0.848, 0.312, 1], [0.850, 0.410, 1],
    [0.736, 0.420], [0.618, 0.511], [0.560, 0.577, 1], [0.560, 0.780, 1], [0.462, 0.832], [0.305, 0.791], [0.207, 0.707, 1], [0.129, 0.577], [0.080, 0.498]];
  rayFin(K, [0.842, 0.318], [0.842, 0.405], [0.990, 0.200], [0.990, 0.520], 18, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.4 });
  rayFin(K, [0.520, 0.160], [0.720, 0.300], [0.580, 0.060], [0.770, 0.230], 12, { len: (k) => 1 - 0.55 * k, w: 1.4 });
  rayFin(K, [0.585, 0.540], [0.730, 0.425], [0.620, 0.660], [0.780, 0.520], 11, { len: (k) => 1 - 0.4 * k, w: 1.4 });
  // the crest: free spines of uneven height on the hump, a thin clear web between the first few
  fill([[0.405, 0.150], [0.440, 0.040, 1], [0.470, 0.060], [0.500, 0.140]], 'rgba(120,118,112,0.40)');
  for (const [u, l, du] of [[0.400, 0.085, 0.020], [0.420, 0.120, 0.022], [0.442, 0.105, 0.020], [0.462, 0.125, 0.026], [0.482, 0.090, 0.030], [0.500, 0.070, 0.034]]) { x.strokeStyle = 'rgba(214,210,200,0.8)'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(...P(u, 0.152)); x.lineTo(...P(u + du, 0.152 - l)); x.stroke(); }
  fill(BODY, lin(0.4, 0.12, 0.4, 0.84, [[0, '#080706'], [0.06, '#0e0d0c'], [0.14, '#8c8c88'], [0.34, '#aeaeaa'], [0.50, '#55524e'], [0.66, '#1c1a18'], [1, '#050404']]));
  inside(BODY, () => {
    for (let i = 0; i < 150; i++) { const u = 0.27 + i * 0.0040 + (rnd() - 0.5) * 0.002, sh = rnd(); x.strokeStyle = sh < 0.5 ? `rgba(20,18,16,${(0.10 + rnd() * 0.24).toFixed(3)})` : `rgba(238,236,228,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2.4; x.beginPath(); x.moveTo(...P(u + 0.016, 0.12)); x.lineTo(...P(u - 0.014, 0.60)); x.stroke(); }
    x.fillStyle = rad(0.44, 0.27, 0.19, [[0, 'rgba(244,242,236,0.44)'], [0.6, 'rgba(244,242,236,0.14)'], [1, 'rgba(244,242,236,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const u = 0.25 + rnd() * 0.56, v = 0.16 + rnd() * 0.36, r = 7 + rnd() * 24; x.fillStyle = rnd() < 0.6 ? `rgba(20,16,12,${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(196,176,140,${(0.05 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 0.55, r, 0.15, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(5,4,4,0.92)'; x.lineWidth = 10; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(0.197, 0.239)); x.lineTo(...P(0.325, 0.156)); x.lineTo(...P(0.481, 0.130)); x.lineTo(...P(0.658, 0.266)); x.lineTo(...P(0.795, 0.320)); x.lineTo(...P(0.848, 0.314)); x.stroke();
    // broad black bars, wide at the foot, running together below; between their tops the silver shows in narrow tongues
    for (let i = 0; i < 9; i++) { const u = 0.285 + i * 0.033 + (rnd() - 0.5) * 0.008, top = 0.34 + rnd() * 0.14, w = 0.018 + rnd() * 0.012, g = x.createLinearGradient(0, top * H, 0, 0.70 * H); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(0.35, 'rgba(8,7,6,0.72)'); g.addColorStop(1, 'rgba(8,7,6,0.98)'); x.fillStyle = g; x.beginPath(); x.moveTo(...P(u - w * 0.25, top)); x.lineTo(...P(u + w * 0.3, top + 0.01)); x.lineTo(...P(u + w * 1.2 - 0.012, 0.86)); x.lineTo(...P(u - w * 1.2 - 0.012, 0.86)); x.closePath(); x.fill(); }
    x.fillStyle = '#060505'; path([[0.180, 0.610], [0.305, 0.665], [0.462, 0.700], [0.570, 0.640], [0.570, 0.90], [0.180, 0.90]]); x.fill();
    path([[0.556, 0.500, 1], [0.618, 0.452], [0.736, 0.372], [0.860, 0.365], [0.860, 0.43], [0.556, 0.60]]); x.fill();
    // a bronze sheen low on the belly's black
    x.fillStyle = rad(0.40, 0.70, 0.16, [[0, 'rgba(120,96,64,0.20)'], [1, 'rgba(120,96,64,0)']]); x.fillRect(0, 0, W, H);
    // the organs: a dark neck widening into a pale pewter oval (a spoon hung bowl down)
    const spoon = (u, vb, w, h, lean) => { const [bx, by] = P(u, vb), ww = w * W, hh = h * H, sk = lean * hh; x.save(); x.translate(bx, by);
      x.fillStyle = '#131110'; x.beginPath(); x.moveTo(-ww * 0.18 + sk, -hh); x.lineTo(ww * 0.18 + sk, -hh); x.lineTo(ww * 0.42, -hh * 0.45); x.lineTo(-ww * 0.42, -hh * 0.45); x.closePath(); x.fill();
      x.beginPath(); x.ellipse(0, -hh * 0.30, ww * 0.5, hh * 0.34, 0, 0, 7); const g = x.createLinearGradient(0, -hh * 0.64, 0, 0.04 * hh); g.addColorStop(0, '#5b5a56'); g.addColorStop(0.5, '#a3a39c'); g.addColorStop(0.85, '#cfcfc6'); g.addColorStop(1, '#7c7a72'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(3,2,2,0.92)'; x.lineWidth = 2.2; x.stroke();
      x.fillStyle = 'rgba(250,250,244,0.30)'; x.beginPath(); x.ellipse(-ww * 0.14, -hh * 0.38, ww * 0.12, hh * 0.13, 0.2, 0, 7); x.fill(); x.restore();
      glow.push([u, vb - h * 0.20, Math.max(0.0028, w * 0.16), [176, 196, 226]]); };
    const keel = (u) => u < 0.305 ? 0.707 + (u - 0.207) * 0.857 : u < 0.462 ? 0.791 + (u - 0.305) * 0.261 : 0.832 - (u - 0.462) * 0.53;
    { let u = 0.226; for (let i = 0; i < 11; i++) { const w = 0.024 + (i % 3) * 0.002 + rnd() * 0.004; spoon(u + w / 2, keel(u + w / 2) - 0.012, w * 0.9, 0.070 + Math.sin(i * 0.7 + 1) * 0.012 + rnd() * 0.012, (rnd() - 0.5) * 0.10); u += w + 0.004 + rnd() * 0.002; if (u > 0.535) break; } }
    for (let i = 0; i < 5; i++) { const u = 0.590 + i * 0.027; spoon(u, 0.548 - (u - 0.575) * 0.75, 0.021 - i * 0.001, 0.052 - i * 0.004, -0.08); }
    for (let i = 0; i < 3; i++) spoon(0.770 + i * 0.022, 0.418, 0.015, 0.030, 0);
    for (const [u, v, w, h] of [[0.320, 0.560, 0.022, 0.054], [0.352, 0.620, 0.022, 0.054]]) spoon(u, v, w, h, 0.06);
    // spines at the step's foot and under the keel's end
    needle(K, 0.556, 0.772, 0.020, 0.040, 0.0030, 'rgba(196,190,176,0.9)'); needle(K, 0.548, 0.790, 0.006, 0.046, 0.0026, 'rgba(196,190,176,0.85)'); needle(K, 0.560, 0.585, 0.022, 0.030, 0.0024, 'rgba(196,190,176,0.8)');
    // the head: black bone; cheek plates dull pewter in dark seams; the gill cover's strap
    x.fillStyle = lin(0.07, 0.4, 0.30, 0.4, [[0, 'rgba(8,7,6,0.94)'], [0.7, 'rgba(8,7,6,0.80)'], [1, 'rgba(8,7,6,0)']]); x.fillRect(0, 0, W * 0.32, H);
    for (const pts of [[[0.146, 0.440], [0.238, 0.425], [0.252, 0.540], [0.170, 0.572]], [[0.180, 0.590], [0.256, 0.556], [0.262, 0.660], [0.222, 0.700]], [[0.104, 0.468], [0.140, 0.432], [0.160, 0.556], [0.130, 0.572]]]) { path(pts); x.fillStyle = 'rgba(170,168,158,0.40)'; x.fill(); path(pts); x.strokeStyle = 'rgba(3,2,2,0.84)'; x.lineWidth = 2.6; x.stroke(); x.strokeStyle = 'rgba(236,232,220,0.26)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(pts[0][0] + 0.006, pts[0][1] + 0.008)); x.lineTo(...P(pts[1][0] - 0.006, pts[1][1] + 0.008)); x.stroke(); }
    x.strokeStyle = 'rgba(4,3,3,0.92)'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.280, 0.190)); x.quadraticCurveTo(...P(0.312, 0.46), ...P(0.262, 0.745)); x.stroke();
    x.strokeStyle = 'rgba(216,212,200,0.46)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.290, 0.200)); x.quadraticCurveTo(...P(0.322, 0.46), ...P(0.272, 0.740)); x.stroke();
    // the mouth, nearly upright, cut out; teeth rooted on the jaw bones; a tan lip
    const TIP = [0.078, 0.452], SN = [0.130, 0.350], COR = [0.158, 0.560], CH = [0.122, 0.566];
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(...TIP)); x.quadraticCurveTo(...P(0.112, 0.396), ...P(...SN)); x.quadraticCurveTo(...P(0.160, 0.450), ...P(...COR)); x.quadraticCurveTo(...P(0.112, 0.524), ...P(...TIP)); x.closePath(); x.fill(); x.restore();
    for (let k = 0.10; k < 0.92; k += 0.085) { const [u, v] = qAt(SN, [0.160, 0.450], COR, k); needle(K, u - 0.002, v, -0.011, 0.014 + (k * 7 % 1) * 0.008, 0.0016, 'rgba(232,230,216,0.9)'); }
    for (let k = 0.08; k < 0.92; k += 0.08) { const [u, v] = qAt(TIP, [0.112, 0.524], COR, k); needle(K, u + 0.002, v, 0.010, -0.016 - (k * 5 % 1) * 0.008, 0.0016, 'rgba(232,230,216,0.9)'); }
    x.lineCap = 'round'; x.strokeStyle = '#1a1816'; x.lineWidth = 13; x.beginPath(); x.moveTo(...P(...CH)); x.quadraticCurveTo(...P(0.088, 0.530), ...P(...TIP)); x.stroke(); x.strokeStyle = 'rgba(160,152,136,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(CH[0] - 0.004, CH[1] - 0.006)); x.quadraticCurveTo(...P(0.086, 0.526), ...P(TIP[0] + 0.003, TIP[1] + 0.006)); x.stroke();
    x.strokeStyle = '#1e1c1a'; x.lineWidth = 9; x.beginPath(); x.moveTo(...P(...SN)); x.quadraticCurveTo(...P(0.168, 0.450), ...P(COR[0] + 0.004, COR[1])); x.stroke(); x.strokeStyle = 'rgba(176,170,156,0.5)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(SN[0] + 0.006, SN[1] + 0.004)); x.quadraticCurveTo(...P(0.174, 0.450), ...P(COR[0] + 0.009, COR[1] - 0.004)); x.stroke();
    x.strokeStyle = '#b89268'; x.lineWidth = 5; x.beginPath(); x.moveTo(...P(TIP[0] + 0.002, TIP[1] + 0.002)); x.lineTo(...P(TIP[0] + 0.016, TIP[1] + 0.022)); x.stroke(); // the tan lip along the jaw's tip
    x.fillStyle = '#020202'; x.beginPath(); x.ellipse(...P(0.142, 0.368), 5, 3.5, -0.6, 0, 7); x.fill(); });
  fishEye(K, 0.210, 0.318, 35, '#7a5630', '#060504', { pupil: 0.76 });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.006, thick: 0.3, eye: [0.210, 0.318], scales: [0.3, 0.2, 0.03, 0.05, 0.05], gloss: 0.8, glow });
}
PAINTED[99] = { paint: paintHatchetSilver, swim: 'row', pec: [0.300, 0.570, [0.6, 0.6, 0.58]] };

// (7.18.3) The Giant Hatchetfish (449), from its own photograph (iNaturalist, Argyropelecus gigas, a preserved specimen on a
// white ground beside a centimetre scale). Not the Lovely one stretched: a longer blade, the deep part only its front half
//   outline  a steep head, the back rising in one straight line to a peak at mid-length, then a long straight fall to a
//            narrow stalk; the belly keel nearly level, ending in a square step, the anal slope long behind it
//   body     blue-steel mirror in close upright ribs, a black rim along the whole back, the head violet-black
//   organs   a long row of tall windows in the keel's black, pink-violet glass, wider and squarer than the Lovely's; a
//            second, lower row along the anal slope; four small ones under the stalk
//   head     the eye large, turned up; two long spines down from the cheek's edge; the mouth steep, both jaws with needle
//            teeth, two of the lower ones long
//   fins     a tall clear blade before a low dorsal of fine rays; a forked tail of free rays
function paintHatchetGiant() {
  const K = canvasKit(449), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.452, 1], [0.092, 0.392], [0.129, 0.340, 1], [0.197, 0.261], [0.325, 0.201], [0.511, 0.183, 1], [0.707, 0.314], [0.873, 0.457, 1], [0.878, 0.548, 1],
    [0.765, 0.567], [0.589, 0.653], [0.530, 0.679, 1], [0.530, 0.757, 1], [0.373, 0.744], [0.236, 0.713], [0.190, 0.675, 1], [0.138, 0.614], [0.080, 0.509]];
  rayFin(K, [0.866, 0.462], [0.866, 0.545], [1.000, 0.330], [1.000, 0.680], 21, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5 });
  rayFin(K, [0.560, 0.225], [0.760, 0.360], [0.610, 0.120], [0.800, 0.300], 12, { len: (k) => 1 - 0.6 * k, w: 1.4 });
  rayFin(K, [0.600, 0.640], [0.760, 0.565], [0.620, 0.730], [0.790, 0.640], 13, { len: (k) => 1 - 0.45 * k, w: 1.4 });
  // the blade: a tall thin plate of clear bone, its front edge a spine
  fill([[0.455, 0.200], [0.492, 0.060, 1], [0.520, 0.075], [0.560, 0.215]], 'rgba(150,160,170,0.42)');
  x.strokeStyle = 'rgba(214,222,226,0.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.458, 0.198)); x.lineTo(...P(0.492, 0.062)); x.stroke();
  for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(214,222,226,0.35)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(0.475 + i * 0.017, 0.200)); x.lineTo(...P(0.497 + i * 0.008, 0.070 + i * 0.012)); x.stroke(); }
  fill(BODY, lin(0.4, 0.18, 0.4, 0.76, [[0, '#06070b'], [0.08, '#0b0d14'], [0.17, '#8894a2'], [0.42, '#aab4be'], [0.62, '#69727e'], [0.80, '#20232c'], [1, '#050508']]));
  inside(BODY, () => {
    // the mirror's ribs: close upright plates leaning back a little, as the photograph's; a bright field behind the head
    for (let i = 0; i < 170; i++) { const u = 0.27 + i * 0.0036 + (rnd() - 0.5) * 0.002, sh = rnd(); x.strokeStyle = sh < 0.5 ? `rgba(16,20,30,${(0.10 + rnd() * 0.24).toFixed(3)})` : `rgba(232,238,244,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 0.9 + rnd() * 2.2; x.beginPath(); x.moveTo(...P(u - 0.014, 0.17)); x.quadraticCurveTo(...P(u + 0.012, 0.45), ...P(u - 0.004, 0.78)); x.stroke(); }
    x.fillStyle = rad(0.40, 0.36, 0.2, [[0, 'rgba(236,242,248,0.40)'], [0.6, 'rgba(236,242,248,0.12)'], [1, 'rgba(236,242,248,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const u = 0.26 + rnd() * 0.6, v = 0.22 + rnd() * 0.42, r = 7 + rnd() * 24; x.fillStyle = rnd() < 0.6 ? `rgba(14,16,26,${(0.05 + rnd() * 0.09).toFixed(3)})` : `rgba(190,196,214,${(0.05 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 0.5, r, 0.12, 0, 7); x.fill(); }
    // the black rim of the back and the dark tall bars rising from the keel
    x.strokeStyle = 'rgba(4,4,8,0.92)'; x.lineWidth = 11; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(0.197, 0.262)); x.lineTo(...P(0.325, 0.203)); x.lineTo(...P(0.511, 0.185)); x.lineTo(...P(0.707, 0.316)); x.lineTo(...P(0.873, 0.459)); x.stroke();
    for (let i = 0; i < 17; i++) { const u = 0.225 + i * 0.019 + (rnd() - 0.5) * 0.005, top = 0.50 + rnd() * 0.12, w = 0.006 + rnd() * 0.006, g = x.createLinearGradient(0, top * H, 0, 0.74 * H); g.addColorStop(0, 'rgba(6,6,10,0)'); g.addColorStop(0.5, 'rgba(6,6,10,0.6)'); g.addColorStop(1, 'rgba(6,6,10,0.96)'); x.fillStyle = g; x.beginPath(); x.moveTo(...P(u - w * 0.4, top)); x.lineTo(...P(u + w * 0.4, top)); x.lineTo(...P(u + w * 1.4, 0.78)); x.lineTo(...P(u - w * 1.4, 0.78)); x.closePath(); x.fill(); }
    x.fillStyle = '#040407'; path([[0.170, 0.632], [0.236, 0.655], [0.373, 0.672], [0.540, 0.680], [0.540, 0.80], [0.170, 0.80]]); x.fill();
    path([[0.528, 0.640, 1], [0.600, 0.596], [0.765, 0.520], [0.885, 0.510], [0.885, 0.58], [0.528, 0.70]]); x.fill();
    // the organs: windows of pink-violet glass, squarer than the Lovely's, each with a dark cap and a small light low in it
    const win = (u, vb, w, h, lean) => { const [bx, by] = P(u, vb), ww = w * W, hh = h * H, sk = lean * hh; x.save(); x.translate(bx, by);
      x.beginPath(); x.moveTo(-ww / 2, 0); x.lineTo(-ww / 2 + sk, -hh + ww * 0.3); x.quadraticCurveTo(sk, -hh - ww * 0.18, ww / 2 + sk, -hh + ww * 0.3); x.lineTo(ww / 2, 0); x.quadraticCurveTo(0, ww * 0.22, -ww / 2, 0); x.closePath();
      const g = x.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#3c3648'); g.addColorStop(0.35, '#8c8298'); g.addColorStop(0.72, '#d6c6d4'); g.addColorStop(0.9, '#c79ab4'); g.addColorStop(1, '#7c6684'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(2,2,4,0.92)'; x.lineWidth = 2.4; x.stroke();
      x.fillStyle = 'rgba(248,244,250,0.30)'; x.beginPath(); x.ellipse(-ww * 0.15 + sk * 0.4, -hh * 0.5, ww * 0.10, hh * 0.24, 0.1, 0, 7); x.fill(); x.restore();
      glow.push([u, vb - h * 0.22, Math.max(0.0028, w * 0.16), [206, 170, 226]]); };
    const keel = (u) => u < 0.236 ? 0.675 + (u - 0.19) * 0.83 : u < 0.373 ? 0.713 + (u - 0.236) * 0.226 : 0.744 + (u - 0.373) * 0.083;
    { let u = 0.205; for (let i = 0; i < 12; i++) { const w = 0.0225 + rnd() * 0.004; win(u + w / 2, keel(u + w / 2) - 0.009, w * 0.90, 0.060 + Math.sin(i * 0.5) * 0.014 + rnd() * 0.010, (rnd() - 0.5) * 0.08); u += w + 0.0032 + rnd() * 0.002; if (u > 0.505) break; } }
    for (let i = 0; i < 8; i++) { const u = 0.556 + i * 0.0255; win(u, 0.668 - (u - 0.545) * 0.455, 0.020 - i * 0.0006, 0.046 - i * 0.0022 + rnd() * 0.006, -0.10 + rnd() * 0.06); }
    for (let i = 0; i < 4; i++) win(0.782 + i * 0.022, 0.560 - i * 0.004, 0.015, 0.026 - i * 0.002, 0);
    for (const [u, v, w, h] of [[0.300, 0.560, 0.021, 0.046], [0.332, 0.610, 0.021, 0.046]]) win(u, v, w, h, 0.06);
    // the head: violet-black, cheek plates in dark seams, the gill cover's pale upright strap, two long cheek spines
    x.fillStyle = lin(0.06, 0.4, 0.30, 0.4, [[0, 'rgba(10,8,18,0.94)'], [0.7, 'rgba(10,8,18,0.80)'], [1, 'rgba(10,8,18,0)']]); x.fillRect(0, 0, W * 0.32, H);
    for (const pts of [[[0.140, 0.440], [0.232, 0.440], [0.246, 0.540], [0.160, 0.570]], [[0.168, 0.585], [0.250, 0.556], [0.258, 0.640], [0.208, 0.665]], [[0.098, 0.470], [0.134, 0.438], [0.154, 0.560], [0.124, 0.580]]]) { path(pts); x.fillStyle = 'rgba(176,184,204,0.50)'; x.fill(); path(pts); x.strokeStyle = 'rgba(2,2,4,0.82)'; x.lineWidth = 2.6; x.stroke(); x.strokeStyle = 'rgba(226,232,238,0.26)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(pts[0][0] + 0.006, pts[0][1] + 0.008)); x.lineTo(...P(pts[1][0] - 0.006, pts[1][1] + 0.008)); x.stroke(); }
    x.strokeStyle = 'rgba(3,3,6,0.92)'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.268, 0.235)); x.quadraticCurveTo(...P(0.304, 0.46), ...P(0.262, 0.690)); x.stroke();
    x.strokeStyle = 'rgba(206,214,222,0.50)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.278, 0.245)); x.quadraticCurveTo(...P(0.314, 0.46), ...P(0.272, 0.686)); x.stroke();
    needle(K, 0.236, 0.470, 0.004, 0.105, 0.0030, 'rgba(10,10,16,0.95)'); needle(K, 0.252, 0.480, 0.010, 0.085, 0.0026, 'rgba(10,10,16,0.95)');
    needle(K, 0.238, 0.474, 0.004, 0.096, 0.0010, 'rgba(210,216,226,0.55)');
    // the mouth, cut out; needle teeth rooted on both jaw bones, two long ones on the lower jaw; the bones over the roots
    const TIP = [0.068, 0.455], SN = [0.130, 0.346], COR = [0.160, 0.568], CH = [0.122, 0.596];
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(...TIP)); x.quadraticCurveTo(...P(0.108, 0.392), ...P(...SN)); x.quadraticCurveTo(...P(0.162, 0.450), ...P(...COR)); x.quadraticCurveTo(...P(0.110, 0.532), ...P(...TIP)); x.closePath(); x.fill(); x.restore();
    for (let k = 0.10; k < 0.92; k += 0.075) { const [u, v] = qAt(SN, [0.162, 0.450], COR, k); needle(K, u - 0.002, v, -0.011, 0.015 + (k * 7 % 1) * 0.008, 0.0016, 'rgba(234,234,224,0.9)'); }
    { let i = 0; for (let k = 0.08; k < 0.92; k += 0.07, i++) { const [u, v] = qAt(TIP, [0.110, 0.532], COR, k), big = i === 2 || i === 5 ? 2.1 : 1; needle(K, u + 0.002, v, 0.010 * big, (-0.017 - (k * 5 % 1) * 0.007) * big, 0.0016 * (big > 1 ? 1.3 : 1), 'rgba(234,234,224,0.92)'); } }
    x.lineCap = 'round'; x.strokeStyle = '#16171e'; x.lineWidth = 13; x.beginPath(); x.moveTo(...P(...CH)); x.quadraticCurveTo(...P(0.082, 0.548), ...P(...TIP)); x.stroke(); x.strokeStyle = 'rgba(146,152,166,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(CH[0] - 0.004, CH[1] - 0.006)); x.quadraticCurveTo(...P(0.080, 0.542), ...P(TIP[0] + 0.003, TIP[1] + 0.006)); x.stroke();
    x.strokeStyle = '#1a1b22'; x.lineWidth = 9; x.beginPath(); x.moveTo(...P(...SN)); x.quadraticCurveTo(...P(0.170, 0.450), ...P(COR[0] + 0.004, COR[1])); x.stroke(); x.strokeStyle = 'rgba(166,172,184,0.5)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(SN[0] + 0.006, SN[1] + 0.004)); x.quadraticCurveTo(...P(0.176, 0.450), ...P(COR[0] + 0.009, COR[1] - 0.004)); x.stroke();
    x.fillStyle = '#cfc6c4'; x.beginPath(); x.ellipse(...P(TIP[0] + 0.007, TIP[1] + 0.006), 5, 3, -0.9, 0, 7); x.fill();
    x.fillStyle = '#020202'; x.beginPath(); x.ellipse(...P(0.140, 0.366), 5, 3.5, -0.6, 0, 7); x.fill(); });
  fishEye(K, 0.206, 0.352, 31, '#3a3a52', '#040408', { pupil: 0.74 });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.28, eye: [0.206, 0.352], scales: [0.3, 0.2, 0.03, 0.05, 0.05], gloss: 0.84, glow });
}
PAINTED[449] = { paint: paintHatchetGiant, swim: 'row', pec: [0.290, 0.560, [0.62, 0.66, 0.72]] };

// (7.18.3) The Pacific Barreleye (511), painted again from its photograph (iNaturalist, Macropinna microstoma, alive, lit by
// a submersible). The first painting was wrong: a cap of glass on a slim fish. The animal is short, deep and dark, and the
// clear dome is the whole top and front of its head.
//   outline  a stout dark body, blunt in front, with a short deep stalk
//   dome     a clear shield over everything above the mouth, from the snout back past the eyes: truly part-clear here (the
//            water shows through); inside it two barrel eyes standing upright, dark tubes capped with a bright green lens,
//            pale torn membranes behind them
//   face     under the dome a pale blue snout; two dark pits that look like eyes are its nostrils; a very small mouth with
//            pale lips and no teeth to see (the real animal's are minute)
//   body     near-black brown in large scales, each a dark pocket with a dull bronze edge
//   fins     big olive paddles low on the body (the pectoral swims), a dark rounded dorsal far back, a broad pale tail
function paintBarreleyePacific() {
  const K = canvasKit(511), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.566, 1], [0.082, 0.510], [0.118, 0.425], [0.170, 0.335], [0.270, 0.272], [0.380, 0.258], [0.520, 0.270], [0.660, 0.318], [0.770, 0.405], [0.812, 0.418, 1],
    [0.812, 0.545, 1], [0.760, 0.562], [0.640, 0.650], [0.480, 0.704], [0.330, 0.706], [0.200, 0.676], [0.112, 0.628], [0.070, 0.592]];
  const OLIVE = [104, 106, 74], PALE = [150, 186, 206];
  // the tail: broad, pale, nearly clear; the dorsal dark and rounded; small anal fin; the pelvic paddles
  rayFin(K, [0.800, 0.425], [0.800, 0.540], [0.985, 0.250], [0.985, 0.720], 22, { len: (k) => 0.80 + 0.20 * Math.abs(k - 0.5) * 2, w: 1.5, col: PALE, web: 0.30, free: 0.14 });
  rayFin(K, [0.610, 0.305], [0.735, 0.385], [0.640, 0.130], [0.800, 0.250], 13, { len: (k) => 0.75 + 0.25 * Math.sin(k * 3.14), w: 1.6, col: [58, 50, 44], web: 0.62, free: 0.16, ray: 0.9 });
  rayFin(K, [0.660, 0.630], [0.752, 0.565], [0.690, 0.760], [0.800, 0.660], 9, { len: (k) => 1 - 0.4 * k, w: 1.4, col: [70, 66, 56], web: 0.40, free: 0.2 });
  rayFin(K, [0.470, 0.690], [0.560, 0.675], [0.520, 0.900], [0.720, 0.830], 12, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.5, col: OLIVE, web: 0.36, free: 0.18 });
  fill(BODY, lin(0.4, 0.26, 0.4, 0.71, [[0, '#0d0a08'], [0.25, '#1c1510'], [0.6, '#241a12'], [0.85, '#30241a'], [1, '#18110c']]));
  inside(BODY, () => {
    // large scales: dark pockets in rows, a dull bronze edge on the rear of each, none quite alike
    for (let r = 0; r < 9; r++) for (let i = 0; i < 16; i++) { const u = 0.40 + i * 0.027 + (r % 2) * 0.0135 + (rnd() - 0.5) * 0.010, v = 0.285 + r * 0.050 + (rnd() - 0.5) * 0.014 + (u - 0.4) * 0.05; const [cx, cy] = P(u, v), rx = 13 + rnd() * 7, ry = 17 + rnd() * 9;
      x.fillStyle = `rgba(6,4,3,${(0.30 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
      x.strokeStyle = `rgba(${150 + (rnd() * 40 | 0)},${112 + (rnd() * 30 | 0)},${70 + (rnd() * 20 | 0)},${(0.10 + rnd() * 0.20).toFixed(3)})`; x.lineWidth = 1.6 + rnd(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -1.2, 1.2); x.stroke(); }
    x.fillStyle = rad(0.52, 0.40, 0.2, [[0, 'rgba(140,104,66,0.16)'], [1, 'rgba(140,104,66,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lin(0.4, 0.26, 0.4, 0.36, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H);
    // the dome and the face: first thinned to part-clear glass, then what is inside is painted solid
    const DOME = [[0.088, 0.500], [0.118, 0.425], [0.170, 0.335], [0.270, 0.272], [0.380, 0.258], [0.428, 0.270], [0.440, 0.400], [0.400, 0.500], [0.300, 0.540], [0.180, 0.530]];
    const FACE = [[0.060, 0.566], [0.088, 0.500], [0.180, 0.530], [0.300, 0.540], [0.330, 0.620], [0.250, 0.690], [0.200, 0.676], [0.112, 0.628], [0.070, 0.592]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(DOME); x.fillStyle = 'rgba(0,0,0,0.62)'; x.fill(); x.restore();
    path(DOME); x.fillStyle = lin(0.1, 0.27, 0.4, 0.52, [[0, 'rgba(150,196,206,0.30)'], [0.5, 'rgba(110,168,180,0.22)'], [1, 'rgba(70,120,130,0.30)']]); x.fill();
    path(FACE); x.fillStyle = lin(0.06, 0.5, 0.33, 0.62, [[0, '#8fb4c2'], [0.45, '#6f98a6'], [0.8, '#3d5258'], [1, '#241c16']]); x.fill();
    inside(DOME, () => {
      // pale torn membranes and the brain's white behind the eyes
      for (let i = 0; i < 26; i++) { const u = 0.335 + rnd() * 0.085, v = 0.29 + rnd() * 0.19, a = rnd() * 3; x.strokeStyle = `rgba(236,236,224,${(0.12 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.5; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + Math.cos(a) * 0.03, v + Math.sin(a) * 0.03), ...P(u + Math.cos(a + 0.9) * 0.05, v + Math.sin(a + 0.9) * 0.045)); x.stroke(); }
      x.fillStyle = rad(0.395, 0.345, 0.07, [[0, 'rgba(244,240,226,0.75)'], [0.5, 'rgba(226,210,180,0.35)'], [1, 'rgba(226,210,180,0)']]); x.fillRect(0, 0, W, H);
      x.fillStyle = lin(0.40, 0.3, 0.445, 0.3, [[0, 'rgba(120,84,50,0)'], [1, 'rgba(120,84,50,0.75)']]); x.fillRect(0, 0, W, H); /* the body's brown showing through the dome's rear */
      // the barrel eyes: the far one first, smaller and dimmer
      const barrel = (u, v, s, dim) => { const [cx, cy] = P(u, v), rx = 44 * s, ry = 30 * s, h = 96 * s; x.save(); x.translate(cx, cy); x.rotate(-0.16);
        const g = x.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, '#07090a'); g.addColorStop(0.35, '#1d2a26'); g.addColorStop(0.6, '#101816'); g.addColorStop(1, '#040505'); x.fillStyle = g;
        x.beginPath(); x.moveTo(-rx, 0); x.quadraticCurveTo(-rx * 0.95, h * 0.6, -rx * 0.55, h); x.quadraticCurveTo(0, h + ry * 0.6, rx * 0.55, h); x.quadraticCurveTo(rx * 0.95, h * 0.6, rx, 0); x.closePath(); x.fill();
        x.fillStyle = 'rgba(120,150,130,0.10)'; x.beginPath(); x.ellipse(-rx * 0.25, h * 0.5, rx * 0.16, h * 0.42, 0, 0, 7); x.fill(); /* (a soft sheen down the tube; ruled rings made it a tin can) */
        const l = x.createRadialGradient(-rx * 0.25, -ry * 0.5, 2, 0, -ry * 0.1, rx * 1.05); l.addColorStop(0, dim ? '#a8d6a4' : '#d6f6c4'); l.addColorStop(0.4, dim ? '#5c9e78' : '#74c28c'); l.addColorStop(0.85, '#2c6650'); l.addColorStop(1, '#143428'); x.fillStyle = l;
        x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -ry * 0.25, rx * 0.96, ry * 1.25, 0, 3.14, 6.29); x.fill();
        x.strokeStyle = 'rgba(8,20,16,0.7)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 3.14); x.stroke();
        x.fillStyle = 'rgba(246,255,240,0.5)'; x.beginPath(); x.ellipse(-rx * 0.34, -ry * 0.75, rx * 0.26, ry * 0.2, -0.3, 0, 7); x.fill(); x.restore(); };
      barrel(0.222, 0.372, 0.74, true); barrel(0.292, 0.376, 1, false);
      // light on the dome's curve: a thin bright line inside its rim and a soft sheen
      x.strokeStyle = 'rgba(226,246,250,0.50)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(0.128, 0.428)); x.quadraticCurveTo(...P(0.190, 0.300), ...P(0.340, 0.276)); x.stroke();
      x.strokeStyle = 'rgba(226,246,250,0.16)'; x.lineWidth = 12; x.beginPath(); x.moveTo(...P(0.150, 0.430)); x.quadraticCurveTo(...P(0.205, 0.325), ...P(0.320, 0.298)); x.stroke(); });
    // the dome's lower edge where it meets the face, and its rear edge against the body
    x.strokeStyle = 'rgba(20,34,38,0.55)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.088, 0.500)); x.quadraticCurveTo(...P(0.190, 0.545), ...P(0.300, 0.540)); x.stroke();
    x.strokeStyle = 'rgba(236,226,200,0.32)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.428, 0.272)); x.quadraticCurveTo(...P(0.452, 0.400), ...P(0.400, 0.502)); x.stroke();
    // the face: mottled pale blue flesh, the nostril pits (a dark hollow in a pale ring), fine pores
    inside(FACE, () => { for (let i = 0; i < 60; i++) { const u = 0.07 + rnd() * 0.24, v = 0.50 + rnd() * 0.17, r = 4 + rnd() * 12; x.fillStyle = rnd() < 0.5 ? `rgba(20,40,48,${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(206,232,236,${(0.05 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r, r * 0.7, rnd() * 3, 0, 7); x.fill(); }
      x.fillStyle = lin(0.06, 0.60, 0.06, 0.70, [[0, 'rgba(10,10,10,0)'], [1, 'rgba(10,8,6,0.6)']]); x.fillRect(0, 0, W, H); });
    for (const [u, v, r] of [[0.150, 0.545, 13], [0.118, 0.528, 8]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(200,226,232,0.55)'; x.beginPath(); x.ellipse(cx, cy, r * 1.35, r * 1.1, -0.3, 0, 7); x.fill(); x.fillStyle = '#0a1216'; x.beginPath(); x.ellipse(cx + 1, cy + 1, r * 0.85, r * 0.7, -0.3, 0, 7); x.fill(); }
    // the mouth: very small, a little open (cut out), pale lips on both jaws
    const TIP = [0.062, 0.566], COR = [0.118, 0.598];
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(0.058, 0.560)); x.quadraticCurveTo(...P(0.094, 0.566), ...P(...COR)); x.quadraticCurveTo(...P(0.086, 0.590), ...P(0.060, 0.580)); x.closePath(); x.fill(); x.restore();
    strokeQ(K, [0.062, 0.556], [0.094, 0.560], [0.121, 0.596], '#c9dce0', 5); strokeQ(K, [0.064, 0.586], [0.088, 0.598], [0.120, 0.602], '#aac4ca', 5.5);
    strokeQ(K, [0.121, 0.598], [0.132, 0.604], [0.140, 0.618], 'rgba(16,26,30,0.6)', 2.5); });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.62, scales: [0.42, 0.2, 0.03, 0.06, 0.05], gloss: 0.7, glow });
}
PAINTED[511] = { paint: paintBarreleyePacific, swim: 'row', pec: [0.400, 0.630, [0.42, 0.44, 0.26]] };
// (7.18.3) the glasshead and the mirrorbelly were the wrong first barreleye recoloured: back to their old drawings until each is
// painted from its own photograph
delete PAINTED[534]; delete PAINTED[535];

// (7.18.3) The Spotted Lanternfish (98), painted alone from its photograph (iNaturalist, Myctophum punctatum, a fresh
// specimen on blue). It replaces the rushed torpedo.
//   outline  a slim fish with a big blunt head: the snout short and rounded, the back nearly straight, a slender stalk
//   head     the eye huge, pale silver with a wide pupil, set right at the snout; the mouth long, its corner under the
//            eye's rear edge, the jaws thin straps with a fine brush of teeth; a silvered gill cover
//   body     blue-black back in rows of scales that catch blue; the flank brown, each scale a dark-edged diamond; the
//            belly tarnished silver in patches
//   lights   small pearl dots, each under a dark hood, in the species' own places: a row low on the breast, a row along
//            the anal fin's base in two groups, two at the tail's root, and a few climbing the flank singly
//   fins     a tall clear triangle of a dorsal, a long clear anal, a forked tail, all fine rays; a small adipose flap
function paintLanternSpotted() {
  const K = canvasKit(98, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.500], [0.050, 0.436], [0.100, 0.372], [0.218, 0.338], [0.420, 0.330], [0.643, 0.366], [0.780, 0.392], [0.836, 0.380, 1],
    [0.838, 0.492, 1], [0.770, 0.500], [0.690, 0.540], [0.558, 0.606], [0.388, 0.650], [0.218, 0.668], [0.100, 0.642], [0.050, 0.572]];
  rayFin(K, [0.826, 0.388], [0.826, 0.488], [0.990, 0.190], [0.990, 0.690], 20, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, web: 0.16 });
  rayFin(K, [0.415, 0.345], [0.555, 0.360], [0.500, 0.070], [0.640, 0.330], 13, { len: (k) => 1 - 0.72 * k, w: 1.5, web: 0.16 });
  rayFin(K, [0.560, 0.590], [0.700, 0.525], [0.600, 0.830], [0.760, 0.560], 16, { len: (k) => 1 - 0.75 * k, w: 1.4, web: 0.14 });
  rayFin(K, [0.405, 0.635], [0.440, 0.630], [0.440, 0.800], [0.520, 0.740], 7, { len: (k) => 1 - 0.3 * k, w: 1.3, web: 0.14 });
  fill([[0.705, 0.385], [0.735, 0.340], [0.752, 0.392]], 'rgba(170,176,180,0.45)'); // the adipose flap
  fill(BODY, lin(0.4, 0.33, 0.4, 0.66, [[0, '#080b12'], [0.16, '#121a2a'], [0.36, '#3a2c24'], [0.62, '#5e4a3a'], [0.84, '#8f8676'], [1, '#4a443c']]));
  inside(BODY, () => {
    // scales: a lattice of diamonds, each with a dark rear edge and a faint light on its face; blue on the back's rows
    for (let r = 0; r < 12; r++) for (let i = 0; i < 44; i++) { const u = 0.19 + i * 0.0152 + (r % 2) * 0.0076 + (rnd() - 0.5) * 0.002, v = 0.335 + r * 0.0285 + (rnd() - 0.5) * 0.004 + (u - 0.2) * 0.02; const [cx, cy] = P(u, v), rx = 8.6, ry = 8.2, back = r < 4;
      x.fillStyle = back ? `rgba(${40 + (rnd() * 40 | 0)},${86 + (rnd() * 60 | 0)},${150 + (rnd() * 70 | 0)},${(rnd() < 0.35 ? 0.34 : 0.08).toFixed(2)})` : `rgba(214,196,170,${(0.03 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.moveTo(cx - rx, cy); x.lineTo(cx, cy - ry); x.lineTo(cx + rx, cy); x.lineTo(cx, cy + ry); x.closePath(); x.fill();
      x.strokeStyle = `rgba(6,5,5,${(0.30 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(cx, cy - ry); x.lineTo(cx + rx, cy); x.lineTo(cx, cy + ry); x.stroke(); }
    // tarnished silver low on the belly and on the breast, in uneven patches; worn dark blotches on the flank
    for (let i = 0; i < 46; i++) { const u = 0.10 + rnd() * 0.5, v = 0.57 + rnd() * 0.09, r = 8 + rnd() * 26; x.fillStyle = `rgba(206,204,190,${(0.05 + rnd() * 0.13).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.5, (rnd() - 0.5) * 0.3, 0, 7); x.fill(); }
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.62, v = 0.36 + rnd() * 0.22, r = 6 + rnd() * 20; x.fillStyle = `rgba(10,8,8,${(0.05 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.6, (rnd() - 0.5) * 0.4, 0, 7); x.fill(); }
    // the lateral line: a thin broken dark seam
    for (let i = 0; i < 30; i++) { const u = 0.24 + i * 0.0195; if (rnd() < 0.2) continue; x.strokeStyle = 'rgba(8,7,7,0.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(u, 0.468 + (u - 0.24) * 0.01)); x.lineTo(...P(u + 0.013, 0.468 + (u - 0.227) * 0.01)); x.stroke(); }
    // the head: dark crown, silvered gill cover with a bony edge, the cheek under the eye
    x.fillStyle = lin(0.04, 0.4, 0.24, 0.4, [[0, 'rgba(16,18,24,0.85)'], [0.7, 'rgba(16,18,24,0.6)'], [1, 'rgba(16,18,24,0)']]); x.fillRect(0, 0, W * 0.25, H);
    const GILL = [[0.158, 0.400], [0.212, 0.392], [0.232, 0.500], [0.214, 0.628], [0.160, 0.640], [0.170, 0.520]];
    path(GILL); x.fillStyle = lin(0.16, 0.4, 0.23, 0.63, [[0, 'rgba(110,122,136,0.34)'], [0.5, 'rgba(190,190,180,0.36)'], [1, 'rgba(110,102,92,0.30)']]); x.fill(); path(GILL); x.strokeStyle = 'rgba(6,6,8,0.75)'; x.lineWidth = 2.4; x.stroke();
    strokeQ(K, [0.214, 0.398], [0.240, 0.500], [0.216, 0.624], 'rgba(236,236,226,0.35)', 1.6);
    for (let i = 0; i < 5; i++) strokeQ(K, [0.176, 0.44 + i * 0.036], [0.196, 0.445 + i * 0.038], [0.222, 0.46 + i * 0.03], 'rgba(10,10,12,0.28)', 1.2);
    // the lights: a pearl under a dark hood
    const pearl = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#060607'; x.beginPath(); x.ellipse(cx, cy - R * 0.25, R * 1.35, R * 1.3, 0, 0, 7); x.fill();
      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.2, R * 0.1, cx, cy, R); g.addColorStop(0, '#f0f4f2'); g.addColorStop(0.6, '#a8b8c4'); g.addColorStop(1, '#56646e'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy + R * 0.1, R, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [150, 196, 236]]); };
    for (const [u, v, r] of [[0.118, 0.640, 0.0050], [0.150, 0.652, 0.0046], [0.186, 0.660, 0.0052], [0.226, 0.662, 0.0046], [0.262, 0.658, 0.0050],
      [0.330, 0.652, 0.0046], [0.362, 0.648, 0.0050], [0.398, 0.642, 0.0044], [0.436, 0.634, 0.0048],
      [0.566, 0.594, 0.0046], [0.590, 0.584, 0.0050], [0.612, 0.574, 0.0044], [0.636, 0.562, 0.0048], [0.658, 0.552, 0.0042], [0.684, 0.536, 0.0046],
      [0.722, 0.512, 0.0042], [0.744, 0.504, 0.0044], [0.766, 0.498, 0.0040], [0.806, 0.486, 0.0046], [0.822, 0.470, 0.0042],
      [0.248, 0.520, 0.0048], [0.292, 0.590, 0.0044], [0.380, 0.560, 0.0046], [0.498, 0.560, 0.0044], [0.520, 0.510, 0.0046], [0.540, 0.462, 0.0042], [0.668, 0.470, 0.0044]]) pearl(u + (rnd() - 0.5) * 0.004, v + (rnd() - 0.5) * 0.004, r);
    // the snout's small nostril and the light organ before the eye
    x.fillStyle = '#020203'; x.beginPath(); x.ellipse(...P(0.056, 0.462), 4, 3, 0, 0, 7); x.fill(); pearl(0.066, 0.492, 0.0040); });
  fishEye(K, 0.120, 0.496, 45, '#8a9298', '#07080a', { pupil: 0.64 });
  // the mouth: long, a little open, the corner under the eye's rear edge; thin jaw straps; a fine brush of teeth
  jaws(K, [0.041, 0.536], [0.050, 0.590], [0.178, 0.624], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(98,96,92,0.96)', bone2: 'rgba(78,74,70,0.96)',
    teeth: [...Array(11)].map((_, i) => [0, 0.08 + i * 0.075, 0.009 + (i % 3) * 0.002, 0.0011]).concat([...Array(11)].map((_, i) => [1, 0.06 + i * 0.075, 0.010 + (i % 2) * 0.003, 0.0011])) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.5, eye: [0.120, 0.496], scales: [0.4, 0.2, 0.015, 0.028, 0.2], gloss: 0.75, glow });
}
PAINTED[98] = { paint: paintLanternSpotted, swim: 'tail', pec: [0.235, 0.600, [0.62, 0.66, 0.68]] };

// (7.18.3) The Glacier Lanternfish (450), painted alone from its photograph (iNaturalist, Benthosema glaciale, alive in the
// dark). Not the spotted one again: shorter and deeper in front, smoke-grey and half clear, its mouth hanging open
//   outline  a deep head on a body that tapers at once to a thin stalk; the lower jaw dropped like a scoop
//   head     a small bright eye with a blue-black pupil; the cheek and gill cover broken mirror, the brightest thing on it
//   body     smoke grey, the muscle blocks showing through as faint chevrons; no scale lattice to see
//   lights   white pinpoints: an uneven row along the belly, a looser one above it, singles on the flank; three pale
//            bars across the stalk before the tail
//   fins     dusky, fine-rayed, nearly clear; the tail pale
function paintLanternGlacier() {
  const K = canvasKit(450, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.474, 1], [0.070, 0.400], [0.130, 0.335], [0.240, 0.300], [0.420, 0.305], [0.620, 0.368], [0.800, 0.424, 1],
    [0.800, 0.520, 1], [0.660, 0.560], [0.480, 0.640], [0.300, 0.682], [0.190, 0.676], [0.110, 0.676], [0.040, 0.644, 1]];
  const SMOKE = [150, 156, 170];
  rayFin(K, [0.790, 0.430], [0.790, 0.516], [0.985, 0.250], [0.985, 0.700], 20, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.5, col: [206, 212, 216], web: 0.22 });
  rayFin(K, [0.430, 0.315], [0.560, 0.355], [0.470, 0.110], [0.660, 0.300], 13, { len: (k) => 1 - 0.6 * k, w: 1.4, col: SMOKE, web: 0.20 });
  rayFin(K, [0.500, 0.625], [0.660, 0.555], [0.530, 0.860], [0.740, 0.620], 15, { len: (k) => 1 - 0.7 * k, w: 1.3, col: SMOKE, web: 0.18 });
  rayFin(K, [0.360, 0.668], [0.395, 0.660], [0.380, 0.830], [0.470, 0.770], 7, { len: (k) => 1 - 0.3 * k, w: 1.2, col: SMOKE, web: 0.16 });
  fill(BODY, lin(0.4, 0.30, 0.4, 0.68, [[0, '#0b0c12'], [0.25, '#23242e'], [0.55, '#3a3a46'], [0.8, '#4a4a54'], [1, '#22222a']]));
  inside(BODY, () => {
    // muscle blocks: faint chevrons pointing forward, uneven; a dim silver film along the mid flank
    for (let i = 0; i < 34; i++) { const u = 0.27 + i * 0.0158 + (rnd() - 0.5) * 0.003, mid = 0.47 + (u - 0.27) * 0.012, a = 0.08 + rnd() * 0.12; x.strokeStyle = `rgba(190,196,214,${a.toFixed(3)})`; x.lineWidth = 1.2 + rnd(); x.beginPath(); x.moveTo(...P(u + 0.020, mid - 0.16)); x.lineTo(...P(u, mid)); x.lineTo(...P(u + 0.020, mid + 0.17)); x.stroke(); }
    x.fillStyle = lin(0.3, 0.42, 0.3, 0.54, [[0, 'rgba(196,200,214,0)'], [0.5, 'rgba(196,200,214,0.16)'], [1, 'rgba(196,200,214,0)']]); x.fillRect(W * 0.24, 0, W, H);
    for (let i = 0; i < 50; i++) { const u = 0.22 + rnd() * 0.58, v = 0.32 + rnd() * 0.34, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.6 ? `rgba(6,6,10,${(0.05 + rnd() * 0.12).toFixed(3)})` : `rgba(170,170,190,${(0.03 + rnd() * 0.06).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, (rnd() - 0.5) * 0.4, 0, 7); x.fill(); }
    x.fillStyle = lin(0.4, 0.30, 0.4, 0.40, [[0, 'rgba(0,0,2,0.75)'], [1, 'rgba(0,0,2,0)']]); x.fillRect(0, 0, W, H);
    // the dark gut seen through the belly wall
    x.fillStyle = rad(0.33, 0.60, 0.11, [[0, 'rgba(4,4,6,0.7)'], [1, 'rgba(4,4,6,0)']]); x.fillRect(0, 0, W, H);
    // the head: dark, and over the cheek and gill cover broken mirror: shards of different brightness in dark seams
    x.fillStyle = lin(0.04, 0.4, 0.26, 0.4, [[0, 'rgba(8,8,12,0.7)'], [0.8, 'rgba(8,8,12,0.4)'], [1, 'rgba(8,8,12,0)']]); x.fillRect(0, 0, W * 0.27, H);
    for (const [pts, b] of [[[[0.168, 0.385], [0.232, 0.372], [0.250, 0.470], [0.196, 0.492]], 0.95], [[[0.196, 0.500], [0.252, 0.480], [0.258, 0.580], [0.214, 0.628]], 0.7], [[[0.150, 0.500], [0.190, 0.500], [0.206, 0.618], [0.168, 0.600]], 0.55], [[[0.236, 0.360], [0.262, 0.372], [0.266, 0.468], [0.254, 0.468]], 0.8], [[[0.120, 0.520], [0.146, 0.506], [0.160, 0.588], [0.138, 0.574]], 0.4]]) {
      x.beginPath(); pts.forEach(([u, v], i) => (i ? x.lineTo(...P(u, v)) : x.moveTo(...P(u, v)))); x.closePath(); const g = x.createLinearGradient(...P(pts[0][0], pts[0][1]), ...P(pts[2][0], pts[2][1])); g.addColorStop(0, `rgba(238,242,246,${b})`); g.addColorStop(0.5, `rgba(150,160,174,${b * 0.8})`); g.addColorStop(1, `rgba(226,226,214,${b * 0.9})`); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(4,4,6,0.9)'; x.lineWidth = 2; x.stroke(); }
    for (let i = 0; i < 16; i++) { const u = 0.165 + rnd() * 0.09, v = 0.385 + rnd() * 0.23; x.strokeStyle = 'rgba(6,6,10,0.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + (rnd() - 0.5) * 0.03, v + rnd() * 0.04)); x.stroke(); }
    // the lights: white pinpoints, never evenly spaced
    const pin = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = 'rgba(2,2,4,0.8)'; x.beginPath(); x.arc(cx, cy, R * 1.5, 0, 7); x.fill(); x.fillStyle = '#eef2f6'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); glow.push([u, v, r * 0.9, [206, 222, 246]]); };
    { let u = 0.150; while (u < 0.78) { const v = u < 0.30 ? 0.668 : u < 0.48 ? 0.672 - (u - 0.30) * 0.19 : u < 0.66 ? 0.638 - (u - 0.48) * 0.45 : 0.557 - (u - 0.66) * 0.27; pin(u, v - 0.014 + (rnd() - 0.5) * 0.006, 0.0030 + rnd() * 0.0014); u += 0.022 + rnd() * 0.024 + (rnd() < 0.2 ? 0.03 : 0); } }
    { let u = 0.290; while (u < 0.62) { pin(u, 0.585 - (u - 0.29) * 0.16 + (rnd() - 0.5) * 0.012, 0.0026 + rnd() * 0.0012); u += 0.035 + rnd() * 0.04; } }
    for (const [u, v] of [[0.275, 0.500], [0.345, 0.520], [0.455, 0.470], [0.540, 0.455], [0.210, 0.640], [0.140, 0.640]]) pin(u, v, 0.0030);
    for (let i = 0; i < 3; i++) { const u = 0.744 + i * 0.016; x.strokeStyle = 'rgba(226,230,236,0.85)'; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, 0.450 + i * 0.004)); x.lineTo(...P(u + 0.003, 0.506)); x.stroke(); glow.push([u, 0.478, 0.0034, [206, 222, 246]]); }
    x.fillStyle = '#020203'; x.beginPath(); x.ellipse(...P(0.072, 0.430), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.128, 0.428, 30, '#b9c4d2', '#05060a', { pupil: 0.6 });
  // the mouth, hanging open: the upper jaw a thin strap from the snout to the corner, the lower a scoop dropped below the head
  jaws(K, [0.052, 0.488], [0.044, 0.642], [0.208, 0.622], { bend: 0.016, w: 4, lean: 0.002, bone: 'rgba(170,172,180,0.95)', bone2: 'rgba(206,208,214,0.95)',
    teeth: [...Array(12)].map((_, i) => [0, 0.06 + i * 0.07, 0.010 + (i % 3) * 0.003, 0.0011]).concat([...Array(12)].map((_, i) => [1, 0.05 + i * 0.07, 0.011 + (i % 2) * 0.004, 0.0011])) });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.5, eye: [0.128, 0.428], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.7, glow });
}
PAINTED[450] = { paint: paintLanternGlacier, swim: 'tail', pec: [0.262, 0.600, [0.5, 0.52, 0.56]] };

// (7.18.4) The Bristlemouth (327), painted alone from its photograph (iNaturalist, Cyclothone, a fresh specimen in a tray).
//   outline  a thin dart: a low pointed head that is mostly mouth, the body one long even taper, the stalk long
//   head     a very small eye far forward; the jaws long thin straps reaching well behind it, set with a close brush of
//            bristles (its name); the gill cover dark
//   body     pale and half clear, peppered all over with dark pigment specks, thickest on the back; the black lining of
//            the gut shows through the front half as a dark streak low in the body
//   lights   very small: a row of dark cups, each with a pale grain, along the belly's edge, unevenly spaced
//   fins     dorsal and anal standing opposite each other well back, both of fine rays with dark dashes at their roots;
//            a small forked tail from a dark root
function paintBristlemouth() {
  const K = canvasKit(327, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.522, 1], [0.090, 0.456], [0.170, 0.406], [0.300, 0.386], [0.480, 0.386], [0.640, 0.420], [0.800, 0.468], [0.862, 0.476, 1],
    [0.862, 0.546, 1], [0.740, 0.556], [0.600, 0.582], [0.480, 0.606], [0.330, 0.622], [0.200, 0.626], [0.110, 0.604], [0.046, 0.562, 1]];
  const RAY = [196, 196, 186];
  rayFin(K, [0.852, 0.482], [0.852, 0.542], [0.985, 0.360], [0.985, 0.680], 16, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.14 });
  rayFin(K, [0.548, 0.400], [0.690, 0.438], [0.600, 0.270], [0.760, 0.420], 13, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.14 });
  rayFin(K, [0.560, 0.588], [0.800, 0.552], [0.590, 0.730], [0.840, 0.580], 18, { len: (k) => 1 - 0.75 * k, w: 1.3, col: RAY, web: 0.12 });
  fill(BODY, lin(0.4, 0.38, 0.4, 0.63, [[0, '#3a342e'], [0.2, '#7a7468'], [0.55, '#a39c8e'], [0.85, '#8a8376'], [1, '#4c463e']]));
  inside(BODY, () => {
    // the muscle's faint blocks, then the pepper: specks of dark pigment, small and crowded on the back, sparser low
    for (let i = 0; i < 46; i++) { const u = 0.20 + i * 0.0143, mid = 0.50 + (u - 0.2) * 0.02; x.strokeStyle = `rgba(60,54,48,${(0.06 + rnd() * 0.08).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.014, mid - 0.11)); x.lineTo(...P(u, mid)); x.lineTo(...P(u + 0.014, mid + 0.11)); x.stroke(); }
    for (let i = 0; i < 2600; i++) { const u = 0.05 + rnd() * 0.81, t = Math.pow(rnd(), 1.5), v = 0.385 + t * 0.24, r = 0.7 + rnd() * 1.9; x.fillStyle = `rgba(20,16,14,${(0.25 + rnd() * 0.5).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd()), r, rnd() * 3, 0, 7); x.fill(); }
    x.fillStyle = lin(0.4, 0.385, 0.4, 0.45, [[0, 'rgba(14,12,10,0.6)'], [1, 'rgba(14,12,10,0)']]); x.fillRect(0, 0, W, H);
    // the gut's black lining through the body wall: a long dark streak, ragged above, ending near mid length
    x.fillStyle = 'rgba(6,5,6,0.92)'; path([[0.150, 0.520], [0.220, 0.500], [0.320, 0.515], [0.420, 0.545], [0.490, 0.585], [0.420, 0.606], [0.300, 0.616], [0.190, 0.612]]); x.fill();
    for (let i = 0; i < 12; i++) { const u = 0.19 + rnd() * 0.26; x.fillStyle = 'rgba(6,5,6,0.7)'; x.beginPath(); x.ellipse(...P(u, 0.508 + (u - 0.2) * 0.12), 10 + rnd() * 12, 4 + rnd() * 4, 0.1, 0, 7); x.fill(); }
    // the head: dark, the gill cover a darker plate with a pale worn edge
    x.fillStyle = lin(0.04, 0.5, 0.2, 0.5, [[0, 'rgba(10,9,9,0.82)'], [0.75, 'rgba(10,9,9,0.6)'], [1, 'rgba(10,9,9,0)']]); x.fillRect(0, 0, W * 0.21, H);
    path([[0.148, 0.440], [0.182, 0.432], [0.196, 0.520], [0.180, 0.606], [0.150, 0.600], [0.156, 0.520]]); x.fillStyle = 'rgba(4,4,5,0.75)'; x.fill();
    strokeQ(K, [0.184, 0.436], [0.204, 0.520], [0.184, 0.602], 'rgba(206,200,186,0.35)', 1.6);
    // dark dashes along the roots of the dorsal and anal fins
    for (let i = 0; i < 11; i++) { const u = 0.552 + i * 0.0125; x.strokeStyle = 'rgba(8,7,7,0.85)'; x.lineWidth = 3; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...P(u, 0.404 + (u - 0.552) * 0.27)); x.lineTo(...P(u + 0.007, 0.406 + (u - 0.545) * 0.27)); x.stroke(); }
    for (let i = 0; i < 20; i++) { const u = 0.560 + i * 0.012; x.strokeStyle = 'rgba(8,7,7,0.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(u, 0.578 - (u - 0.56) * 0.15)); x.lineTo(...P(u + 0.007, 0.577 - (u - 0.553) * 0.15)); x.stroke(); }
    x.fillStyle = lin(0.80, 0.5, 0.862, 0.5, [[0, 'rgba(8,7,7,0)'], [1, 'rgba(8,7,7,0.85)']]); x.fillRect(W * 0.8, 0, W * 0.07, H);
    // the lights: a dark cup with a pale grain, along the belly's edge
    const cup = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#040405'; x.beginPath(); x.arc(cx, cy, R * 1.6, 0, 7); x.fill(); x.fillStyle = '#cfd6da'; x.beginPath(); x.arc(cx, cy + R * 0.3, R * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [150, 190, 230]]); };
    { let u = 0.120; while (u < 0.84) { const v = u < 0.2 ? 0.596 + (u - 0.12) * 0.25 : u < 0.48 ? 0.616 - (u - 0.2) * 0.06 : u < 0.74 ? 0.598 - (u - 0.48) * 0.18 : 0.550 - (u - 0.74) * 0.06; cup(u, v - 0.006, 0.0024 + rnd() * 0.0008); u += 0.020 + rnd() * 0.018 + (rnd() < 0.15 ? 0.03 : 0); } }
    for (const [u, v] of [[0.100, 0.548], [0.140, 0.574], [0.176, 0.560]]) cup(u, v, 0.0024); });
  fishEye(K, 0.088, 0.492, 10, '#8e9296', '#050506', { pupil: 0.62 });
  jaws(K, [0.040, 0.524], [0.047, 0.560], [0.190, 0.572], { bend: 0.004, w: 3.2, lean: 0.001, bone: 'rgba(120,112,100,0.96)', bone2: 'rgba(96,90,80,0.96)',
    teeth: [...Array(26)].map((_, i) => [0, 0.04 + i * 0.036, 0.007 + (i % 4) * 0.002, 0.0008]).concat([...Array(26)].map((_, i) => [1, 0.03 + i * 0.036, 0.008 + (i % 3) * 0.003, 0.0008])) });
  return relief(K.c, BODY, { zmax: 0.042, zedge: 0.007, thick: 0.5, eye: [0.088, 0.492], scales: [0.3, 0.2, 0.02, 0.03, 0.04], gloss: 0.6, glow });
}
PAINTED[327] = { paint: paintBristlemouth, swim: 'tail', pec: [0.205, 0.590, [0.6, 0.6, 0.56]] };

// (7.18.4) The Veiled Anglemouth (525), painted alone from its photograph (iNaturalist, Cyclothone microdon, a specimen over
// a millimetre rule). Its own animal beside the pale bristlemouth: dark brown throughout, heavier in the head.
//   outline  a long blunt head a quarter of its length, its top straight; the body thin behind it; the lower jaw longest
//   head     nearly black, the eye a pinprick; the mouth's corner set far back and low so the gape angles down (its name);
//            close bristles on both jaws
//   body     umber brown, darker below; a paler band high on the flank, and along the midline a row of short dark
//            dashes, one to each muscle block; the skin a thin dark veil, torn pale in places
//   lights   dull grains in black cups along the belly
//   fins     a long low anal fin and a short dorsal, smoky; a dark forked tail
function paintAnglemouth() {
  const K = canvasKit(525, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.036, 0.548, 1], [0.060, 0.470], [0.120, 0.420], [0.250, 0.398], [0.420, 0.408], [0.620, 0.440], [0.800, 0.474], [0.864, 0.478, 1],
    [0.864, 0.540, 1], [0.760, 0.548], [0.600, 0.566], [0.440, 0.592], [0.290, 0.612], [0.200, 0.640], [0.120, 0.632], [0.040, 0.590, 1]];
  const RAY = [122, 112, 100];
  rayFin(K, [0.854, 0.482], [0.854, 0.538], [0.980, 0.380], [0.980, 0.660], 15, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.5, col: [70, 62, 56], web: 0.30, ray: 0.9 });
  rayFin(K, [0.520, 0.424], [0.640, 0.446], [0.560, 0.310], [0.700, 0.430], 11, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.16 });
  rayFin(K, [0.500, 0.580], [0.800, 0.546], [0.520, 0.700], [0.830, 0.580], 22, { len: (k) => 1 - 0.7 * k, w: 1.3, col: RAY, web: 0.14 });
  fill(BODY, lin(0.4, 0.40, 0.4, 0.63, [[0, '#1a130e'], [0.22, '#5a4634'], [0.42, '#3e2e22'], [0.75, '#22180f'], [1, '#0e0a07']]));
  inside(BODY, () => {
    for (let i = 0; i < 50; i++) { const u = 0.25 + i * 0.0122 + (rnd() - 0.5) * 0.003, mid = 0.498 + (u - 0.25) * 0.02; x.strokeStyle = `rgba(150,124,96,${(0.05 + rnd() * 0.10).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.012, mid - 0.09)); x.lineTo(...P(u, mid)); x.lineTo(...P(u + 0.012, mid + 0.09)); x.stroke();
      if (rnd() < 0.88) { x.strokeStyle = 'rgba(8,6,5,0.85)'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u - 0.003, mid + (rnd() - 0.5) * 0.004)); x.lineTo(...P(u + 0.004 + rnd() * 0.003, mid)); x.stroke(); } }
    // the veil of skin: dark, torn here and there to the pale muscle under it
    for (let i = 0; i < 26; i++) { const u = 0.26 + rnd() * 0.58, v = 0.41 + rnd() * 0.07, r = 8 + rnd() * 22; x.fillStyle = `rgba(176,150,120,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.35, (rnd() - 0.5) * 0.2, 0, 7); x.fill(); }
    for (let i = 0; i < 900; i++) { const u = 0.05 + rnd() * 0.81, v = 0.40 + rnd() * 0.23, r = 0.6 + rnd() * 1.4; x.fillStyle = `rgba(8,6,5,${(0.2 + rnd() * 0.4).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), r, 0, 7); x.fill(); }
    x.fillStyle = lin(0.03, 0.5, 0.27, 0.5, [[0, 'rgba(6,5,5,0.92)'], [0.8, 'rgba(6,5,5,0.75)'], [1, 'rgba(6,5,5,0)']]); x.fillRect(0, 0, W * 0.28, H);
    strokeQ(K, [0.222, 0.412], [0.246, 0.520], [0.216, 0.632], 'rgba(150,130,108,0.30)', 1.6); strokeQ(K, [0.100, 0.440], [0.160, 0.426], [0.214, 0.420], 'rgba(150,130,108,0.16)', 1.4);
    const cup = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#030303'; x.beginPath(); x.arc(cx, cy, R * 1.6, 0, 7); x.fill(); x.fillStyle = '#a8a69a'; x.beginPath(); x.arc(cx, cy + R * 0.3, R * 0.75, 0, 7); x.fill(); glow.push([u, v, r * 0.75, [140, 176, 220]]); };
    { let u = 0.110; while (u < 0.84) { const v = u < 0.2 ? 0.620 + (u - 0.11) * 0.16 : u < 0.29 ? 0.634 - (u - 0.2) * 0.3 : u < 0.6 ? 0.606 - (u - 0.29) * 0.15 : 0.560 - (u - 0.6) * 0.085; cup(u, v - 0.007, 0.0023 + rnd() * 0.0008); u += 0.019 + rnd() * 0.02 + (rnd() < 0.15 ? 0.03 : 0); } } });
  fishEye(K, 0.076, 0.492, 7, '#6e6a64', '#030303', { pupil: 0.62 });
  jaws(K, [0.038, 0.550], [0.042, 0.588], [0.212, 0.612], { bend: 0.003, w: 3.2, lean: 0.001, bone: 'rgba(88,76,64,0.97)', bone2: 'rgba(66,56,48,0.97)',
    teeth: [...Array(30)].map((_, i) => [0, 0.03 + i * 0.032, 0.007 + (i % 5) * 0.002, 0.0008]).concat([...Array(30)].map((_, i) => [1, 0.03 + i * 0.032, 0.008 + (i % 3) * 0.003, 0.0008])) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.5, eye: [0.076, 0.492], scales: [0.3, 0.2, 0.02, 0.03, 0.04], gloss: 0.6, glow });
}
PAINTED[525] = { paint: paintAnglemouth, swim: 'tail', pec: [0.235, 0.600, [0.36, 0.32, 0.28]] };

// (7.18.4) The California Headlightfish (532), painted alone from its photograph (iNaturalist, Diaphus theta, fresh, lying
// in a hand). A lanternfish, but stout and mirror-sided, with the organ that names it.
//   outline  a short heavy body, the head blunt and high, the back arched, a short thick stalk
//   head     the eye large; before and under it the "headlight": a pale gland wrapped round the front of the eye, the
//            brightest light on the fish; the mouth big, a little open, fine teeth
//   body     black above; the flank big mirror scales in rows, steel blue and silver, many lost so black skin shows in
//            diamond gaps
//   lights   round pearls low on the breast and along the anal fin, a few climbing the flank
//   fins     short, dusky, fine-rayed; a small forked tail
function paintHeadlight() {
  const K = canvasKit(532, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.500], [0.060, 0.420], [0.110, 0.340], [0.220, 0.290], [0.400, 0.286], [0.600, 0.340], [0.760, 0.410], [0.830, 0.416, 1],
    [0.832, 0.530, 1], [0.740, 0.546], [0.600, 0.620], [0.420, 0.690], [0.250, 0.706], [0.120, 0.670], [0.062, 0.590]];
  const RAY = [150, 156, 160];
  rayFin(K, [0.820, 0.424], [0.820, 0.524], [0.985, 0.250], [0.985, 0.700], 18, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.20 });
  rayFin(K, [0.400, 0.300], [0.540, 0.330], [0.450, 0.130], [0.640, 0.300], 13, { len: (k) => 1 - 0.6 * k, w: 1.5, col: RAY, web: 0.20 });
  rayFin(K, [0.540, 0.640], [0.720, 0.552], [0.570, 0.820], [0.780, 0.600], 14, { len: (k) => 1 - 0.7 * k, w: 1.4, col: RAY, web: 0.18 });
  rayFin(K, [0.390, 0.690], [0.430, 0.680], [0.420, 0.840], [0.510, 0.780], 7, { len: (k) => 1 - 0.3 * k, w: 1.3, col: RAY, web: 0.16 });
  fill(BODY, lin(0.4, 0.29, 0.4, 0.70, [[0, '#040508'], [0.2, '#0b0e14'], [0.5, '#181c24'], [1, '#0a0b0e']]));
  inside(BODY, () => {
    // mirror scales in slanting rows; about a third are lost, leaving the black skin in their place
    for (let r = 0; r < 11; r++) for (let i = 0; i < 30; i++) { const u = 0.21 + i * 0.0215 + (r % 2) * 0.0107, v = 0.345 + r * 0.033 + (u - 0.2) * 0.03; if (rnd() < 0.16 || r < (rnd() < 0.5 ? 1 : 0)) continue; const [cx, cy] = P(u, v), rx = 14, ry = 15, b = rnd();
      const g = x.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); g.addColorStop(0, b < 0.5 ? '#dfe7ee' : '#8ea6c2'); g.addColorStop(0.55, b < 0.3 ? '#6f86a6' : '#b9c4cf'); g.addColorStop(1, '#3d4a5c'); x.fillStyle = g; x.globalAlpha = 0.7 + rnd() * 0.3;
      x.beginPath(); x.moveTo(cx - rx, cy); x.quadraticCurveTo(cx - rx * 0.2, cy - ry * 1.05, cx + rx, cy); x.quadraticCurveTo(cx - rx * 0.2, cy + ry * 1.05, cx - rx, cy); x.fill(); x.globalAlpha = 1;
      x.strokeStyle = 'rgba(4,5,8,0.7)'; x.lineWidth = 1.2; x.stroke(); }
    x.fillStyle = lin(0.4, 0.29, 0.4, 0.40, [[0, 'rgba(2,3,5,0.9)'], [1, 'rgba(2,3,5,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lin(0.4, 0.62, 0.4, 0.71, [[0, 'rgba(2,3,5,0)'], [1, 'rgba(2,3,5,0.8)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const u = 0.22 + rnd() * 0.58, v = 0.36 + rnd() * 0.3, r = 6 + rnd() * 18; x.fillStyle = `rgba(4,5,8,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.4, r * 0.6, (rnd() - 0.5) * 0.4, 0, 7); x.fill(); }
    // the head: black, a steel sheen on the gill cover, its edge a bony line
    x.fillStyle = lin(0.05, 0.5, 0.24, 0.5, [[0, 'rgba(4,5,8,0.95)'], [0.85, 'rgba(4,5,8,0.85)'], [1, 'rgba(4,5,8,0)']]); x.fillRect(0, 0, W * 0.25, H);
    const GILL = [[0.168, 0.360], [0.212, 0.350], [0.232, 0.480], [0.212, 0.650], [0.166, 0.640], [0.176, 0.500]];
    path(GILL); x.fillStyle = lin(0.16, 0.36, 0.23, 0.64, [[0, 'rgba(96,116,140,0.40)'], [0.5, 'rgba(170,184,198,0.42)'], [1, 'rgba(70,80,96,0.3)']]); x.fill(); strokeQ(K, [0.214, 0.354], [0.242, 0.490], [0.214, 0.646], 'rgba(214,224,232,0.4)', 1.8);
    const pearl = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#030304'; x.beginPath(); x.ellipse(cx, cy - R * 0.25, R * 1.35, R * 1.3, 0, 0, 7); x.fill();
      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.2, R * 0.1, cx, cy, R); g.addColorStop(0, '#eef4f6'); g.addColorStop(0.6, '#9fb6c8'); g.addColorStop(1, '#4c5c6c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy + R * 0.1, R, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [150, 200, 240]]); };
    for (const [u, v] of [[0.130, 0.662], [0.166, 0.682], [0.204, 0.694], [0.246, 0.698], [0.292, 0.696], [0.346, 0.690], [0.384, 0.684], [0.432, 0.674], [0.552, 0.632], [0.580, 0.618], [0.604, 0.606], [0.634, 0.590], [0.662, 0.576], [0.704, 0.556], [0.730, 0.548], [0.790, 0.530], [0.812, 0.520],
      [0.262, 0.540], [0.300, 0.620], [0.400, 0.580], [0.470, 0.610], [0.498, 0.540], [0.520, 0.470], [0.640, 0.480]]) pearl(u + (rnd() - 0.5) * 0.005, v + (rnd() - 0.5) * 0.005 - 0.008, 0.0050 + rnd() * 0.0012);
    // the headlight: a pale gland curled round the front and underside of the eye
    x.strokeStyle = '#020203'; x.lineWidth = 18; x.lineCap = 'round'; x.beginPath(); x.arc(...P(0.130, 0.445), 46, 2.0, 4.2); x.stroke();
    const hg = x.createLinearGradient(...P(0.075, 0.38), ...P(0.11, 0.55)); hg.addColorStop(0, '#f2f6f2'); hg.addColorStop(0.5, '#c6d6dc'); hg.addColorStop(1, '#7a8c98'); x.strokeStyle = hg; x.lineWidth = 11; x.beginPath(); x.arc(...P(0.130, 0.445), 47, 2.1, 4.1); x.stroke();
    for (let k = 0; k < 6; k++) { const a = 2.15 + k * 0.38; glow.push([0.130 + Math.cos(a) * 47 / W, 0.445 + Math.sin(a) * 47 / H, 0.0075, [206, 232, 246]]); }
    x.fillStyle = '#020203'; x.beginPath(); x.ellipse(...P(0.070, 0.452), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.130, 0.445, 36, '#aab4bc', '#040507', { pupil: 0.6 });
  jaws(K, [0.050, 0.520], [0.056, 0.556], [0.178, 0.628], { bend: 0.006, w: 4.2, lean: 0.001, bone: 'rgba(86,90,98,0.97)', bone2: 'rgba(66,70,78,0.97)',
    teeth: [...Array(12)].map((_, i) => [0, 0.07 + i * 0.07, 0.009 + (i % 3) * 0.002, 0.0011]).concat([...Array(12)].map((_, i) => [1, 0.06 + i * 0.07, 0.010 + (i % 2) * 0.003, 0.0011])) });
  return relief(K.c, BODY, { zmax: 0.058, zedge: 0.008, thick: 0.55, eye: [0.130, 0.445], scales: [0.4, 0.2, 0.02, 0.03, 0.2], gloss: 0.85, glow });
}
PAINTED[532] = { paint: paintHeadlight, swim: 'tail', pec: [0.245, 0.600, [0.45, 0.48, 0.52]] };

// (7.18.4) The Northern Smoothtongue (517), painted alone from its photograph (iNaturalist, Leuroglossus schmidti, lying on
// a board). A deep-sea smelt: a slim silver dart.
//   outline  a long pointed snout, the deepest point a third back, then one long taper to a thin stalk
//   head     a big round eye; a small mouth at the very tip, the lower jaw a little longer, minute teeth; a bright gill cover
//   body     silver foil, thin dark back; the muscle blocks stand out as a clean herringbone of fine dark seams
//   fins     small and clear: a short dorsal at mid length, a short anal far back, a forked tail
function paintSmoothtongue() {
  const K = canvasKit(517, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.036, 0.516, 1], [0.090, 0.462], [0.180, 0.420], [0.320, 0.398], [0.480, 0.410], [0.660, 0.446], [0.810, 0.480], [0.866, 0.484, 1],
    [0.866, 0.540, 1], [0.780, 0.548], [0.640, 0.580], [0.480, 0.606], [0.320, 0.616], [0.180, 0.598], [0.090, 0.566], [0.040, 0.536, 1]];
  const RAY = [200, 204, 204];
  rayFin(K, [0.856, 0.488], [0.856, 0.538], [0.985, 0.370], [0.985, 0.660], 16, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.16 });
  rayFin(K, [0.440, 0.412], [0.530, 0.424], [0.480, 0.280], [0.600, 0.400], 10, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.16 });
  rayFin(K, [0.680, 0.572], [0.790, 0.548], [0.700, 0.680], [0.830, 0.570], 11, { len: (k) => 1 - 0.7 * k, w: 1.3, col: RAY, web: 0.14 });
  rayFin(K, [0.470, 0.604], [0.500, 0.600], [0.500, 0.710], [0.560, 0.670], 6, { len: (k) => 1 - 0.3 * k, w: 1.2, col: RAY, web: 0.14 });
  fill(BODY, lin(0.4, 0.40, 0.4, 0.62, [[0, '#1c2228'], [0.12, '#5a6670'], [0.3, '#c2c8ca'], [0.6, '#e2e4e0'], [0.85, '#b4b8b6'], [1, '#6a6e6c']]));
  inside(BODY, () => {
    for (let i = 0; i < 58; i++) { const u = 0.21 + i * 0.0112 + (rnd() - 0.5) * 0.002, mid = 0.505 + (u - 0.21) * 0.012, hh = 0.105 * (1 - (u - 0.21) * 0.9); x.strokeStyle = `rgba(40,46,52,${(0.30 + rnd() * 0.25).toFixed(3)})`; x.lineWidth = 1.3; x.lineJoin = 'miter'; x.beginPath(); x.moveTo(...P(u + 0.020, mid - hh)); x.lineTo(...P(u, mid - hh * 0.25)); x.lineTo(...P(u + 0.010, mid)); x.lineTo(...P(u, mid + hh * 0.3)); x.lineTo(...P(u + 0.018, mid + hh)); x.stroke();
      x.strokeStyle = 'rgba(250,250,246,0.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.023, mid - hh)); x.lineTo(...P(u + 0.003, mid - hh * 0.25)); x.lineTo(...P(u + 0.013, mid)); x.stroke(); }
    for (let i = 0; i < 46; i++) { const u = 0.1 + rnd() * 0.74, v = 0.42 + rnd() * 0.18, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(60,70,84,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(214,196,150,${(0.04 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.5, (rnd() - 0.5) * 0.2, 0, 7); x.fill(); }
    x.fillStyle = lin(0.4, 0.398, 0.4, 0.44, [[0, 'rgba(10,14,20,0.85)'], [1, 'rgba(10,14,20,0)']]); x.fillRect(0, 0, W, H);
    // the head: snout bones dusky, the gill cover a bright plate in two leaves
    x.fillStyle = lin(0.03, 0.5, 0.16, 0.5, [[0, 'rgba(60,66,72,0.6)'], [1, 'rgba(60,66,72,0)']]); x.fillRect(0, 0, W * 0.17, H);
    for (const pts of [[[0.158, 0.448], [0.196, 0.440], [0.212, 0.510], [0.170, 0.520]], [[0.170, 0.526], [0.212, 0.516], [0.204, 0.590], [0.168, 0.584]]]) { path(pts); x.fillStyle = 'rgba(244,246,242,0.55)'; x.fill(); path(pts); x.strokeStyle = 'rgba(30,36,42,0.6)'; x.lineWidth = 1.6; x.stroke(); }
    x.fillStyle = '#0a0c0e'; x.beginPath(); x.ellipse(...P(0.070, 0.492), 3.5, 2.5, 0, 0, 7); x.fill(); });
  fishEye(K, 0.124, 0.496, 23, '#d0d4d2', '#0a0c0e', { pupil: 0.55 });
  jaws(K, [0.038, 0.516], [0.036, 0.536], [0.082, 0.542], { bend: 0.002, w: 2.6, lean: 0.0006, bone: 'rgba(120,126,128,0.96)', bone2: 'rgba(150,154,152,0.96)', teeth: [...Array(5)].map((_, i) => [1, 0.12 + i * 0.16, 0.005, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.5, eye: [0.124, 0.496], scales: [0.3, 0.2, 0.02, 0.03, 0.04], gloss: 0.9 });
}
PAINTED[517] = { paint: paintSmoothtongue, swim: 'tail', pec: [0.225, 0.580, [0.7, 0.72, 0.72]] };

// (7.18.4) The Stout Blacksmelt (516), painted alone from its photograph (iNaturalist, Pseudobathylagus milleri, four from a
// trawl, in a tray). They come up skinned: the big scales fall away and the pale flesh shows; so it is painted.
//   outline  a heavy blunt head, the body deepest just behind it and falling quickly to a thin stalk: a tadpole
//   head     black; the eye enormous, a third of the head, dark glass with a thin pale ring; a small mouth low on the
//            blunt snout, the lips thin, fine teeth on the lower jaw
//   body     where scales remain, black pockets with a dull edge, mostly along the back and belly; between them bare
//            flesh, grey-rose and wet, the muscle seams showing; the gut's black through the belly
//   fins     ragged, dusky, fine rays; a small forked tail
function paintBlacksmeltStout() {
  const K = canvasKit(516, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.500], [0.058, 0.400], [0.110, 0.310], [0.220, 0.270], [0.360, 0.290], [0.540, 0.380], [0.720, 0.450], [0.846, 0.468, 1],
    [0.846, 0.530, 1], [0.720, 0.545], [0.560, 0.600], [0.400, 0.680], [0.260, 0.706], [0.130, 0.680], [0.066, 0.600]];
  const RAY = [120, 116, 116];
  rayFin(K, [0.836, 0.472], [0.836, 0.528], [0.985, 0.330], [0.985, 0.680], 16, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.2 });
  rayFin(K, [0.420, 0.325], [0.520, 0.375], [0.470, 0.180], [0.600, 0.340], 10, { len: (k) => 1 - 0.55 * k, w: 1.4, col: RAY, web: 0.2 });
  rayFin(K, [0.580, 0.590], [0.740, 0.540], [0.610, 0.760], [0.790, 0.570], 15, { len: (k) => 1 - 0.7 * k, w: 1.4, col: RAY, web: 0.18 });
  rayFin(K, [0.440, 0.660], [0.475, 0.645], [0.470, 0.800], [0.560, 0.740], 7, { len: (k) => 1 - 0.3 * k, w: 1.3, col: RAY, web: 0.16 });
  fill(BODY, lin(0.4, 0.27, 0.4, 0.71, [[0, '#1c181a'], [0.2, '#6e6466'], [0.5, '#968a88'], [0.8, '#5e5456'], [1, '#141012']]));
  inside(BODY, () => {
    for (let i = 0; i < 36; i++) { const u = 0.26 + i * 0.0165 + (rnd() - 0.5) * 0.003, mid = 0.48 + (u - 0.26) * 0.03, hh = 0.19 * (1 - (u - 0.26) * 1.25); x.strokeStyle = `rgba(50,38,42,${(0.10 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1.2 + rnd(); x.beginPath(); x.moveTo(...P(u + 0.026 + rnd() * 0.006, mid - hh)); x.quadraticCurveTo(...P(u + 0.004, mid - hh * 0.4), ...P(u, mid)); x.quadraticCurveTo(...P(u + 0.004, mid + hh * 0.4), ...P(u + 0.026 + rnd() * 0.006, mid + hh)); x.stroke(); }
    for (let i = 0; i < 50; i++) { const u = 0.24 + rnd() * 0.58, v = 0.32 + rnd() * 0.32, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.5 ? `rgba(226,206,200,${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(96,60,66,${(0.05 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, (rnd() - 0.5) * 0.4, 0, 7); x.fill(); }
    // the scales that are left: big black pockets, thick along the back and the belly, a few stragglers on the flank
    for (let r = 0; r < 10; r++) for (let i = 0; i < 22; i++) { const u = 0.25 + i * 0.030 + (r % 2) * 0.015, v = 0.300 + r * 0.045 + (u - 0.25) * 0.10, edge = Math.min(r, 9 - r); if (rnd() < [0.04, 0.22, 0.72, 0.95, 0.97][Math.min(4, edge)]) continue; const [cx, cy] = P(u + (rnd() - 0.5) * 0.006, v + (rnd() - 0.5) * 0.008), rx = 16 + rnd() * 4, ry = 14 + rnd() * 5;
      x.fillStyle = `rgba(10,8,10,${(0.75 + rnd() * 0.25).toFixed(3)})`; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(120,112,120,0.4)'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -1.1, 1.1); x.stroke(); }
    x.fillStyle = rad(0.34, 0.63, 0.14, [[0, 'rgba(6,5,6,0.9)'], [0.6, 'rgba(6,5,6,0.5)'], [1, 'rgba(6,5,6,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lin(0.04, 0.5, 0.26, 0.5, [[0, 'rgba(6,6,8,0.96)'], [0.86, 'rgba(6,6,8,0.9)'], [1, 'rgba(6,6,8,0)']]); x.fillRect(0, 0, W * 0.27, H);
    strokeQ(K, [0.226, 0.290], [0.262, 0.480], [0.226, 0.690], 'rgba(150,140,150,0.35)', 2); strokeQ(K, [0.196, 0.330], [0.224, 0.480], [0.198, 0.660], 'rgba(120,112,124,0.18)', 1.6);
    for (let i = 0; i < 30; i++) { const u = 0.06 + rnd() * 0.17, v = 0.30 + rnd() * 0.38; x.fillStyle = `rgba(110,104,120,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), 6 + rnd() * 14, 4 + rnd() * 8, rnd() * 3, 0, 7); x.fill(); }
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.064, 0.452), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.138, 0.440, 52, '#20242c', '#020203', { pupil: 0.78 });
  { const { x: c2 } = K; c2.strokeStyle = 'rgba(206,210,220,0.5)'; c2.lineWidth = 2.2; c2.beginPath(); c2.arc(...K.P(0.138, 0.440), 52, 0, 7); c2.stroke(); }
  jaws(K, [0.052, 0.560], [0.060, 0.586], [0.120, 0.612], { bend: 0.003, w: 3.4, lean: 0.0008, bone: 'rgba(70,66,74,0.97)', bone2: 'rgba(96,90,98,0.97)', teeth: [...Array(7)].map((_, i) => [1, 0.1 + i * 0.12, 0.006, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.6, eye: [0.138, 0.440], scales: [0.4, 0.2, 0.02, 0.04, 0.1], gloss: 0.8 });
}
PAINTED[516] = { paint: paintBlacksmeltStout, swim: 'tail', pec: [0.250, 0.600, [0.3, 0.28, 0.3]] };

// (7.18.4) The Goiter Blacksmelt (518), painted alone from its photograph (iNaturalist, Bathylagus euryops, fresh, over a
// rule). Kept its skin: a blue-silver fish under a black net.
//   outline  a round blunt head with a swollen throat (the goiter), a long even body, a blunt thick stalk
//   head     the eye huge and black with a narrow steel ring; a tiny mouth under the snout
//   body     pale steel-blue foil; every scale pocket edged black, so the flank is a net of dark arcs, heavier low down
//            where the pockets hang open and ragged
//   fins     small and dark, fine rays
function paintBlacksmeltGoiter() {
  const K = canvasKit(518, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.480], [0.062, 0.390], [0.120, 0.320], [0.240, 0.296], [0.420, 0.310], [0.620, 0.350], [0.780, 0.400], [0.860, 0.420, 1],
    [0.862, 0.540, 1], [0.780, 0.570], [0.620, 0.630], [0.440, 0.676], [0.300, 0.690], [0.190, 0.720], [0.110, 0.690], [0.060, 0.580]];
  const RAY = [70, 76, 86];
  rayFin(K, [0.850, 0.426], [0.850, 0.536], [0.980, 0.320], [0.980, 0.660], 15, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.3, ray: 0.9 });
  rayFin(K, [0.440, 0.318], [0.540, 0.340], [0.480, 0.190], [0.620, 0.320], 10, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.26, ray: 0.9 });
  rayFin(K, [0.640, 0.620], [0.790, 0.562], [0.670, 0.760], [0.830, 0.600], 13, { len: (k) => 1 - 0.65 * k, w: 1.5, col: RAY, web: 0.24, ray: 0.9 });
  fill(BODY, lin(0.4, 0.30, 0.4, 0.70, [[0, '#10161e'], [0.14, '#5c7088'], [0.4, '#a3b6c6'], [0.7, '#8094a8'], [1, '#2c3440']]));
  inside(BODY, () => {
    for (let r = 0; r < 12; r++) for (let i = 0; i < 26; i++) { const u = 0.24 + i * 0.0255 + (r % 2) * 0.0127 + (rnd() - 0.5) * 0.004, v = 0.315 + r * 0.034 + (u - 0.24) * 0.03 + (rnd() - 0.5) * 0.006, low = r > 6; const [cx, cy] = P(u, v), rx = 14 + rnd() * 3, ry = 12 + rnd() * 3;
      x.strokeStyle = `rgba(6,8,12,${(low ? 0.7 + rnd() * 0.3 : 0.35 + rnd() * 0.4).toFixed(3)})`; x.lineWidth = low ? 2.2 + rnd() * 1.8 : 1.3 + rnd(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -1.25, 1.25); x.stroke();
      if (low && rnd() < 0.5) { x.fillStyle = `rgba(6,8,12,${(0.3 + rnd() * 0.4).toFixed(3)})`; x.beginPath(); x.moveTo(cx + rx * 0.3, cy - ry); x.quadraticCurveTo(cx + rx * 1.2, cy, cx + rx * 0.3, cy + ry); x.quadraticCurveTo(cx + rx * 0.7, cy, cx + rx * 0.3, cy - ry); x.fill(); }
      if (rnd() < 0.3) { x.fillStyle = `rgba(232,240,246,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(cx - rx * 0.2, cy, rx * 0.6, ry * 0.7, 0, 0, 7); x.fill(); } }
    x.fillStyle = lin(0.4, 0.296, 0.4, 0.36, [[0, 'rgba(4,6,10,0.9)'], [1, 'rgba(4,6,10,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lin(0.04, 0.5, 0.25, 0.5, [[0, 'rgba(8,10,16,0.88)'], [0.8, 'rgba(8,10,16,0.7)'], [1, 'rgba(8,10,16,0)']]); x.fillRect(0, 0, W * 0.26, H);
    const GILL = [[0.196, 0.340], [0.236, 0.336], [0.256, 0.500], [0.236, 0.690], [0.196, 0.700], [0.206, 0.520]]; path(GILL); x.fillStyle = 'rgba(120,150,180,0.34)'; x.fill(); strokeQ(K, [0.238, 0.340], [0.264, 0.500], [0.238, 0.686], 'rgba(206,222,236,0.4)', 1.8);
    x.fillStyle = rad(0.15, 0.66, 0.07, [[0, 'rgba(120,140,160,0.30)'], [1, 'rgba(120,140,160,0)']]); x.fillRect(0, 0, W, H); /* the swollen throat catches a little light */
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.066, 0.440), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.140, 0.450, 47, '#161a22', '#010102', { pupil: 0.8 });
  { const c2 = K.x; c2.strokeStyle = 'rgba(150,176,200,0.6)'; c2.lineWidth = 2.4; c2.beginPath(); c2.arc(...K.P(0.140, 0.450), 47, 0, 7); c2.stroke(); }
  jaws(K, [0.054, 0.540], [0.060, 0.562], [0.112, 0.590], { bend: 0.002, w: 3.2, lean: 0.0008, bone: 'rgba(60,70,84,0.97)', bone2: 'rgba(84,96,110,0.97)', teeth: [...Array(6)].map((_, i) => [1, 0.12 + i * 0.14, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.6, eye: [0.140, 0.450], scales: [0.4, 0.2, 0.02, 0.04, 0.2], gloss: 0.85 });
}
PAINTED[518] = { paint: paintBlacksmeltGoiter, swim: 'tail', pec: [0.262, 0.610, [0.24, 0.27, 0.32]] };

// (7.18.4) Baird's Slickhead (520), painted alone from its photograph (iNaturalist, Alepocephalus bairdii, on a measuring
// board). A big black fish with a naked head.
//   outline  heavy and long-bodied: a blunt sloping head, the back level, dorsal and anal fins set far back opposite one
//            another, a deep stalk and a broad tail
//   head     smooth, scaleless and slick (its name): blue-black with a soft sheen, fine pore lines, a large eye, a mouth
//            that reaches the eye's front edge with small teeth on the jaws' edges
//   body     black-brown in big scales, each a dark shield with a worn pale edge; many edges chipped
//   fins     dark, stiff rays, ragged ends
function paintSlickheadBaird() {
  const K = canvasKit(520, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.530, 1], [0.070, 0.440], [0.140, 0.360], [0.260, 0.320], [0.460, 0.316], [0.660, 0.336], [0.790, 0.400], [0.862, 0.416, 1],
    [0.862, 0.570, 1], [0.790, 0.590], [0.660, 0.660], [0.460, 0.700], [0.280, 0.704], [0.150, 0.676], [0.070, 0.610], [0.044, 0.566, 1]];
  const RAY = [40, 38, 40];
  rayFin(K, [0.850, 0.422], [0.850, 0.566], [0.990, 0.270], [0.990, 0.730], 20, { len: (k) => 0.65 + 0.35 * Math.abs(k - 0.5) * 2, w: 2, col: RAY, web: 0.5, ray: 0.95, free: 0.3 });
  rayFin(K, [0.640, 0.340], [0.790, 0.404], [0.690, 0.180], [0.860, 0.360], 16, { len: (k) => 1 - 0.5 * k, w: 1.8, col: RAY, web: 0.45, ray: 0.95, free: 0.3 });
  rayFin(K, [0.640, 0.656], [0.790, 0.586], [0.680, 0.830], [0.860, 0.640], 16, { len: (k) => 1 - 0.5 * k, w: 1.8, col: RAY, web: 0.45, ray: 0.95, free: 0.3 });
  rayFin(K, [0.440, 0.696], [0.480, 0.690], [0.470, 0.810], [0.550, 0.760], 7, { len: (k) => 1 - 0.3 * k, w: 1.6, col: RAY, web: 0.4, ray: 0.95 });
  fill(BODY, lin(0.4, 0.32, 0.4, 0.70, [[0, '#0a0809'], [0.3, '#221b1c'], [0.6, '#2c2324'], [1, '#100c0d']]));
  inside(BODY, () => {
    for (let r = 0; r < 12; r++) for (let i = 0; i < 28; i++) { const u = 0.255 + i * 0.0225 + (r % 2) * 0.0112 + (rnd() - 0.5) * 0.004, v = 0.335 + r * 0.032 + (rnd() - 0.5) * 0.006; const [cx, cy] = P(u, v), rx = 13 + rnd() * 3, ry = 11 + rnd() * 3;
      { const b = rnd() * 18 | 0; x.fillStyle = `rgba(${26 + b},${21 + b},${21 + b},${(0.5 + rnd() * 0.5).toFixed(3)})`; }; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
      { const b = rnd() * 36 | 0; x.strokeStyle = `rgba(${124 + b},${112 + b},${102 + b},${(rnd() < 0.2 ? 0.10 : 0.34 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 1.0; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -1.2 + rnd() * 0.5, 1.2 - rnd() * 0.5); x.stroke(); } }
    x.fillStyle = lin(0.4, 0.316, 0.4, 0.40, [[0, 'rgba(0,0,0,0.8)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H);
    // the slick head: no scales; blue-black, a soft sheen across the crown and cheek, pore lines, the gill cover's edge
    const HEAD = [[0.040, 0.530], [0.070, 0.440], [0.140, 0.360], [0.250, 0.322], [0.272, 0.500], [0.250, 0.690], [0.150, 0.676], [0.070, 0.610], [0.044, 0.566]];
    path(HEAD); x.fillStyle = lin(0.04, 0.34, 0.26, 0.68, [[0, '#0c0d12'], [0.5, '#181a22'], [1, '#09090c']]); x.fill();
    inside(HEAD, () => { x.fillStyle = rad(0.17, 0.42, 0.10, [[0, 'rgba(120,140,176,0.26)'], [1, 'rgba(120,140,176,0)']]); x.fillRect(0, 0, W, H); x.fillStyle = rad(0.20, 0.60, 0.07, [[0, 'rgba(120,140,176,0.16)'], [1, 'rgba(120,140,176,0)']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.arc(...P(0.075 + i * 0.011, 0.435 - i * 0.0062 + Math.sin(i) * 0.004), 1.6, 0, 7); x.fill(); }
      for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.arc(...P(0.090 + i * 0.012, 0.628 + i * 0.004 + Math.sin(i * 2) * 0.003), 1.6, 0, 7); x.fill(); } });
    strokeQ(K, [0.250, 0.326], [0.280, 0.500], [0.250, 0.688], 'rgba(130,134,150,0.28)', 2); strokeQ(K, [0.212, 0.380], [0.236, 0.500], [0.214, 0.640], 'rgba(120,130,160,0.2)', 1.6);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.074, 0.470), 4.5, 3.2, 0, 0, 7); x.fill(); });
  fishEye(K, 0.150, 0.456, 34, '#39404c', '#020203', { pupil: 0.7 });
  jaws(K, [0.042, 0.534], [0.046, 0.566], [0.132, 0.596], { bend: 0.004, w: 4.4, lean: 0.001, bone: 'rgba(40,46,60,0.98)', bone2: 'rgba(54,60,76,0.98)',
    teeth: [...Array(9)].map((_, i) => [0, 0.08 + i * 0.1, 0.007, 0.001]).concat([...Array(9)].map((_, i) => [1, 0.07 + i * 0.1, 0.008, 0.001])) });
  return relief(K.c, BODY, { zmax: 0.062, zedge: 0.008, thick: 0.6, eye: [0.150, 0.456], scales: [0.3, 0.2, 0.02, 0.04, 0.05], gloss: 0.85 });
}
PAINTED[520] = { paint: paintSlickheadBaird, swim: 'tail', pec: [0.280, 0.600, [0.12, 0.11, 0.12]] };

// (7.18.4) The Stoplight Loosejaw (320), painted alone from its photograph (iNaturalist, Malacosteus niger, a wet specimen
// on white). Named for two things, both shown: its lights and its jaw.
//   outline  a short blunt head on a smooth body that keeps its depth, then narrows fast; dorsal and anal fins crowded
//            right against a small tail
//   jaw      the lower jaw is a bare frame longer than the skull, with no floor of skin: it hangs open below the head, a
//            thin bone with long curved fangs, joined to the throat only by a cord. The water shows through the frame.
//   head     the eye large and glassy; under it the red light, a teardrop of deep red (the stoplight); behind the eye a
//            small pale green one
//   body     scaleless, slick blue-black with a wet shine and violet in the highlights
function paintLoosejaw() {
  const K = canvasKit(320, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.110, 0.400, 1], [0.124, 0.330], [0.180, 0.290], [0.300, 0.276], [0.500, 0.290], [0.700, 0.330], [0.800, 0.372], [0.864, 0.400, 1],
    [0.864, 0.452, 1], [0.800, 0.492], [0.700, 0.540], [0.520, 0.560], [0.340, 0.552], [0.250, 0.520], [0.200, 0.470], [0.150, 0.450], [0.116, 0.430]];
  const RAY = [60, 60, 96];
  rayFin(K, [0.856, 0.404], [0.856, 0.450], [0.970, 0.330], [0.970, 0.540], 12, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.34, ray: 0.9 });
  rayFin(K, [0.740, 0.346], [0.850, 0.396], [0.790, 0.230], [0.900, 0.350], 14, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9, free: 0.34 });
  rayFin(K, [0.720, 0.534], [0.850, 0.456], [0.770, 0.660], [0.900, 0.500], 16, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9, free: 0.34 });
  rayFin(K, [0.560, 0.556], [0.590, 0.552], [0.600, 0.700], [0.680, 0.640], 6, { len: (k) => 1 - 0.3 * k, w: 1.3, col: RAY, web: 0.2 });
  // the loose jaw: drawn outside the body: the bone from its hinge under the gill cover forward and down to the chin tip
  const HINGE = [0.250, 0.520], TIPJ = [0.040, 0.596], BEND = [0.130, 0.600];
  strokeQ(K, [0.236, 0.500], [0.170, 0.520], [0.070, 0.588], 'rgba(40,40,70,0.55)', 2); /* the cord from the throat to the chin */
  for (let k = 0.06, i = 0; k < 0.86; k += 0.062, i++) { const [u, v] = qAt(TIPJ, BEND, HINGE, k), big = i === 1 || i === 3 || i === 6 ? 2.2 : 1; needle(K, u, v + 0.002, 0.012 * big, -(0.024 + (i % 3) * 0.007) * big, 0.0016 * (big > 1 ? 1.35 : 1), 'rgba(226,226,214,0.94)'); }
  strokeQ(K, TIPJ, BEND, HINGE, '#141428', 9); strokeQ(K, [TIPJ[0] + 0.004, TIPJ[1] - 0.006], [BEND[0], BEND[1] - 0.008], [HINGE[0] - 0.004, HINGE[1] - 0.008], 'rgba(150,150,206,0.45)', 2);
  x.fillStyle = '#141428'; x.beginPath(); x.ellipse(...P(TIPJ[0] + 0.004, TIPJ[1]), 9, 7, 0.3, 0, 7); x.fill();
  fill(BODY, lin(0.4, 0.276, 0.4, 0.56, [[0, '#05050c'], [0.25, '#15153a'], [0.5, '#0e0e28'], [1, '#040409']]));
  inside(BODY, () => {
    // the wet shine: long broken highlights high on the flank, violet in the brightest; a second faint one low
    for (let i = 0; i < 26; i++) { const u = 0.22 + rnd() * 0.56, v = 0.315 + (u - 0.22) * 0.07 + (rnd() - 0.5) * 0.03, l = 0.03 + rnd() * 0.10; x.strokeStyle = rnd() < 0.3 ? `rgba(196,170,255,${(0.16 + rnd() * 0.3).toFixed(3)})` : `rgba(120,130,236,${(0.10 + rnd() * 0.22).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + l * 0.5, v - 0.006 + rnd() * 0.012), ...P(u + l, v + l * 0.07)); x.stroke(); }
    for (let i = 0; i < 12; i++) { const u = 0.3 + rnd() * 0.4, v = 0.47 + rnd() * 0.04, l = 0.02 + rnd() * 0.06; x.strokeStyle = `rgba(90,96,200,${(0.06 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 3; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + 0.004)); x.stroke(); }
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.62, v = 0.3 + rnd() * 0.24, r = 6 + rnd() * 18; x.fillStyle = `rgba(2,2,6,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, (rnd() - 0.5) * 0.3, 0, 7); x.fill(); }
    // head bones under thin skin: the cheek struts fanning back from the eye, the gill cover's edge
    for (let i = 0; i < 6; i++) strokeQ(K, [0.176, 0.400 + i * 0.006], [0.215, 0.410 + i * 0.016], [0.246, 0.400 + i * 0.024], 'rgba(120,124,216,0.22)', 1.4);
    strokeQ(K, [0.250, 0.300], [0.276, 0.410], [0.250, 0.518], 'rgba(130,134,226,0.36)', 2);
    // the lights: the red teardrop under the eye, the small green one behind it
    { const [cx, cy] = P(0.168, 0.418); x.fillStyle = '#020204'; x.beginPath(); x.ellipse(cx, cy, 24, 14, 0.25, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 5, cy - 2, 1, cx, cy, 20); g.addColorStop(0, '#ff8a70'); g.addColorStop(0.4, '#d62a22'); g.addColorStop(1, '#5a0a0c'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - 20, cy - 2); x.quadraticCurveTo(cx - 4, cy - 13, cx + 18, cy + 3); x.quadraticCurveTo(cx - 2, cy + 12, cx - 20, cy - 2); x.fill(); glow.push([0.168, 0.418, 0.011, [255, 60, 44]]); glow.push([0.160, 0.416, 0.007, [255, 60, 44]]); }
    { const [cx, cy] = P(0.212, 0.372); x.fillStyle = '#020204'; x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill(); x.fillStyle = '#6fbf8a'; x.beginPath(); x.arc(cx, cy + 1, 4.2, 0, 7); x.fill(); glow.push([0.212, 0.372, 0.004, [130, 230, 170]]); }
    // the upper jaw: a bone strap along the head's lower edge with fangs hanging from it
    const UA = [0.112, 0.404], UB = [0.160, 0.452], UC = [0.246, 0.506];
    for (let k = 0.08, i = 0; k < 0.9; k += 0.085, i++) { const [u, v] = qAt(UA, UB, UC, k), big = i === 0 || i === 2 ? 2 : 1; needle(K, u, v - 0.002, -0.004, (0.022 + (i % 3) * 0.006) * big, 0.0015 * (big > 1 ? 1.3 : 1), 'rgba(226,226,214,0.94)'); }
    strokeQ(K, UA, UB, UC, '#1a1a36', 8); strokeQ(K, [UA[0] + 0.004, UA[1] - 0.006], [UB[0] + 0.004, UB[1] - 0.008], [UC[0], UC[1] - 0.008], 'rgba(150,150,216,0.4)', 1.8);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.124, 0.356), 4, 3, 0, 0, 7); x.fill(); });
  // the fangs of the upper jaw hang below the head's edge, over open water
  { const UA = [0.112, 0.404], UB = [0.160, 0.452], UC = [0.246, 0.506]; for (let k = 0.08, i = 0; k < 0.9; k += 0.085, i++) { const [u, v] = qAt(UA, UB, UC, k), big = i === 0 || i === 2 ? 2 : 1; needle(K, u, v - 0.002, -0.004, (0.022 + (i % 3) * 0.006) * big, 0.0015 * (big > 1 ? 1.3 : 1), 'rgba(226,226,214,0.94)'); } strokeQ(K, UA, UB, UC, '#1a1a36', 6); }
  fishEye(K, 0.170, 0.352, 30, '#3c4470', '#020206', { pupil: 0.7 });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.6, eye: [0.170, 0.352], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0, glow });
}
PAINTED[320] = { paint: paintLoosejaw, swim: 'tail', pec: [0.290, 0.500, [0.2, 0.2, 0.36]] };

// (7.18.4) The Boa Dragonfish (528), painted alone from its photograph (iNaturalist, Stomias boa, curled in a tray over a
// rule). A snake of a fish.
//   outline  very long and thin, hardly tapering; a small blunt head; dorsal and anal fins opposite each other right at
//            the tail, which is tiny
//   head     small eye; jaws to behind the eye with long fangs that cross outside the lips; from the chin a barbel: a
//            pale stalk ending in a swollen bulb with three short threads
//   body     bronze-black; the skin is laid out in six-sided scale marks, row on row, each cell with a dull gold sheen
//            (the photograph's honeycomb); two rows of tiny lights along the belly, close but uneven
function paintBoaDragon() {
  const K = canvasKit(528, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.470, 1], [0.052, 0.400], [0.090, 0.366], [0.160, 0.356], [0.400, 0.366], [0.700, 0.392], [0.880, 0.430], [0.930, 0.448, 1],
    [0.930, 0.500, 1], [0.880, 0.520], [0.700, 0.560], [0.400, 0.584], [0.160, 0.576], [0.090, 0.560], [0.050, 0.530, 1]];
  const RAY = [150, 132, 104];
  rayFin(K, [0.924, 0.452], [0.924, 0.498], [0.990, 0.360], [0.990, 0.600], 10, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.2 });
  rayFin(K, [0.800, 0.412], [0.910, 0.444], [0.850, 0.180], [0.960, 0.400], 16, { len: (k) => 1 - 0.6 * k, w: 1.4, col: RAY, web: 0.18, free: 0.34 });
  rayFin(K, [0.790, 0.540], [0.910, 0.504], [0.840, 0.800], [0.960, 0.560], 16, { len: (k) => 1 - 0.6 * k, w: 1.4, col: RAY, web: 0.18, free: 0.34 });
  rayFin(K, [0.560, 0.574], [0.580, 0.572], [0.600, 0.800], [0.660, 0.740], 5, { len: (k) => 1 - 0.2 * k, w: 1.3, col: RAY, web: 0.14 });
  // the barbel: stalk, bulb, three threads
  strokeQ(K, [0.060, 0.540], [0.050, 0.680], [0.092, 0.800], 'rgba(196,186,160,0.85)', 2.6);
  { const [bx, by] = P(0.094, 0.812); x.fillStyle = '#d8d2bc'; x.beginPath(); x.ellipse(bx, by, 7, 10, -0.4, 0, 7); x.fill(); x.fillStyle = 'rgba(60,50,40,0.5)'; x.beginPath(); x.ellipse(bx + 1, by - 3, 3, 4, -0.4, 0, 7); x.fill(); glow.push([0.094, 0.812, 0.006, [206, 226, 236]]);
    for (const a of [0.9, 1.5, 2.1]) strokeQ(K, [0.094, 0.830], [0.094 + Math.cos(a) * 0.012, 0.86], [0.094 + Math.cos(a) * 0.026, 0.83 + Math.sin(a) * 0.09], 'rgba(206,198,176,0.7)', 1.2); }
  fill(BODY, lin(0.4, 0.36, 0.4, 0.58, [[0, '#060504'], [0.3, '#1c1610'], [0.6, '#241b12'], [1, '#080605']]));
  inside(BODY, () => {
    // the honeycomb: six-sided cells in rows, each with its own dull sheen, the seams dark
    const cw = 0.0125, ch = 0.040; for (let r = 0; r < 7; r++) for (let i = 0; i < 68; i++) { const u = 0.115 + i * cw + (r % 2) * cw / 2, v = 0.372 + r * ch * 0.75 + (u - 0.115) * 0.075; const [cx, cy] = P(u, v), a = cw * W * 0.5, b = ch * H * 0.5, sh = rnd();
      x.beginPath(); x.moveTo(cx, cy - b); x.lineTo(cx + a, cy - b * 0.5); x.lineTo(cx + a, cy + b * 0.5); x.lineTo(cx, cy + b); x.lineTo(cx - a, cy + b * 0.5); x.lineTo(cx - a, cy - b * 0.5); x.closePath();
      x.fillStyle = sh < 0.25 ? `rgba(196,160,96,${(0.16 + rnd() * 0.22).toFixed(3)})` : sh < 0.6 ? `rgba(120,96,64,${(0.10 + rnd() * 0.16).toFixed(3)})` : `rgba(20,16,12,${(0.1 + rnd() * 0.3).toFixed(3)})`; x.fill(); x.strokeStyle = 'rgba(4,3,3,0.75)'; x.lineWidth = 1.1; x.stroke(); }
    x.fillStyle = lin(0.4, 0.36, 0.4, 0.42, [[0, 'rgba(2,2,2,0.85)'], [1, 'rgba(2,2,2,0)']]); x.fillRect(0, 0, W, H); x.fillStyle = lin(0.4, 0.53, 0.4, 0.59, [[0, 'rgba(2,2,2,0)'], [1, 'rgba(2,2,2,0.8)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = lin(0.03, 0.5, 0.13, 0.5, [[0, 'rgba(8,6,5,0.95)'], [0.7, 'rgba(8,6,5,0.85)'], [1, 'rgba(8,6,5,0)']]); x.fillRect(0, 0, W * 0.14, H);
    strokeQ(K, [0.110, 0.366], [0.126, 0.470], [0.110, 0.566], 'rgba(176,150,110,0.35)', 1.6);
    const dot = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#020202'; x.beginPath(); x.arc(cx, cy, R * 1.6, 0, 7); x.fill(); x.fillStyle = '#c8ccd2'; x.beginPath(); x.arc(cx, cy + R * 0.2, R * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [150, 190, 236]]); };
    for (const [v0, st] of [[0.556, 0.0118], [0.520, 0.0165]]) { let u = 0.120; while (u < 0.91) { dot(u, v0 + (u < 0.4 ? (u - 0.12) * 0.03 : 0.0084 - (u - 0.4) * 0.11) + (rnd() - 0.5) * 0.006, 0.0020 + rnd() * 0.0007); u += st * (0.8 + rnd() * 0.5) + (rnd() < 0.08 ? 0.02 : 0); } }
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.050, 0.420), 3, 2.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.072, 0.428, 9, '#8a7a5c', '#030303', { pupil: 0.62 });
  jaws(K, [0.040, 0.474], [0.046, 0.520], [0.112, 0.540], { bend: 0.006, w: 3.4, lean: 0.002, bone: 'rgba(70,56,40,0.97)', bone2: 'rgba(92,76,56,0.97)',
    teeth: [[0, 0.06, 0.060, 0.0016], [0, 0.22, 0.034, 0.0013], [0, 0.40, 0.044, 0.0014], [0, 0.58, 0.026, 0.0012], [0, 0.76, 0.02, 0.0011], [1, 0.05, 0.070, 0.0016], [1, 0.20, 0.036, 0.0013], [1, 0.34, 0.05, 0.0014], [1, 0.52, 0.03, 0.0012], [1, 0.70, 0.022, 0.0011]] });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.6, eye: [0.072, 0.428], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.9, glow });
}
PAINTED[528] = { paint: paintBoaDragon, swim: 'eel', pec: [0.135, 0.560, [0.5, 0.44, 0.34]] };

// (7.18.4) The Highfin Dragonfish (487), painted alone from its photograph (iNaturalist, Bathophilus nigerrimus, on black
// with a scale bar). The stout one of its family.
//   outline  a thick sausage of a body, the head as deep as the trunk, cut off square in front by an upright mouth; dorsal
//            and anal fins bunched at the tail
//   head     a small eye high up; the jaws nearly vertical, long bare fangs standing out of them; a thread of a barbel
//            from the chin, longer than the head, ending in a pale grain
//   body     velvet black, scuffed: pale grey abrasions and flecks, a few larger torn patches; a line of faint lights low
//   fins     the pelvic fins sit high on the flank (its name) and with the pectorals are a few very long loose threads
function paintHighfinDragon() {
  const K = canvasKit(487, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.360, 1], [0.090, 0.320], [0.200, 0.300], [0.420, 0.290], [0.640, 0.320], [0.790, 0.390], [0.850, 0.420, 1],
    [0.850, 0.470, 1], [0.790, 0.510], [0.640, 0.590], [0.420, 0.630], [0.220, 0.620], [0.110, 0.590], [0.064, 0.540, 1]];
  const RAY = [176, 180, 184];
  rayFin(K, [0.842, 0.424], [0.842, 0.468], [0.970, 0.330], [0.970, 0.570], 12, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.14, free: 0.4 });
  rayFin(K, [0.720, 0.356], [0.836, 0.416], [0.770, 0.200], [0.900, 0.360], 13, { len: (k) => 1 - 0.4 * k, w: 1.6, col: RAY, web: 0.12, free: 0.45 });
  rayFin(K, [0.700, 0.560], [0.836, 0.474], [0.760, 0.740], [0.900, 0.540], 13, { len: (k) => 1 - 0.4 * k, w: 1.6, col: RAY, web: 0.12, free: 0.45 });
  // long loose threads: the pelvic rays from high on the flank, the pectoral rays from behind the gill
  for (const [a, b, c] of [[[0.470, 0.420], [0.560, 0.200], [0.700, 0.130]], [[0.474, 0.424], [0.600, 0.250], [0.760, 0.210]], [[0.478, 0.430], [0.620, 0.330], [0.800, 0.280]], [[0.250, 0.560], [0.300, 0.760], [0.420, 0.860]], [[0.254, 0.560], [0.340, 0.730], [0.500, 0.800]]]) strokeQ(K, a, b, c, 'rgba(206,210,214,0.7)', 1.5);
  strokeQ(K, [0.074, 0.548], [0.060, 0.720], [0.130, 0.860], 'rgba(196,200,204,0.75)', 1.6); { const [bx, by] = P(0.132, 0.866); x.fillStyle = '#e2e6e6'; x.beginPath(); x.arc(bx, by, 4.5, 0, 7); x.fill(); glow.push([0.132, 0.866, 0.004, [206, 226, 240]]); }
  fill(BODY, lin(0.4, 0.29, 0.4, 0.63, [[0, '#030303'], [0.3, '#101012'], [0.6, '#151517'], [1, '#040404']]));
  inside(BODY, () => {
    for (let i = 0; i < 900; i++) { const u = 0.07 + rnd() * 0.78, v = 0.3 + rnd() * 0.33, r = 0.6 + rnd() * 1.8; x.fillStyle = `rgba(190,192,196,${(0.05 + rnd() * 0.22).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 2), r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 13; i++) { const u = 0.12 + rnd() * 0.7, v = 0.32 + rnd() * 0.28, r = 3 + rnd() * 9, n = 6 + (rnd() * 5 | 0); x.fillStyle = `rgba(176,178,182,${(0.06 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.5 + rnd() * 0.8); const [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    for (let i = 0; i < 24; i++) { const u = 0.15 + rnd() * 0.6, v = 0.32 + rnd() * 0.26, l = 0.02 + rnd() * 0.07; x.strokeStyle = `rgba(120,122,128,${(0.06 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + (rnd() - 0.5) * 0.02)); x.stroke(); }
    strokeQ(K, [0.200, 0.306], [0.226, 0.460], [0.196, 0.612], 'rgba(150,152,160,0.3)', 1.8);
    for (let i = 0; i < 5; i++) strokeQ(K, [0.110, 0.400 + i * 0.03], [0.150, 0.410 + i * 0.034], [0.196, 0.400 + i * 0.044], 'rgba(150,152,160,0.16)', 1.3);
    const dot = (u, v, r) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, R * 1.7, 0, 7); x.fill(); x.fillStyle = '#b9c2cc'; x.beginPath(); x.arc(cx, cy, R * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [150, 190, 236]]); };
    { let u = 0.130; while (u < 0.80) { dot(u, (u < 0.42 ? 0.586 + (u - 0.13) * 0.11 : 0.618 - (u - 0.42) * 0.29) - 0.022 + (rnd() - 0.5) * 0.008, 0.0024 + rnd() * 0.001); u += 0.022 + rnd() * 0.022; } }
    { const [cx, cy] = P(0.136, 0.420); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, cy, 9, 7, 0, 0, 7); x.fill(); x.fillStyle = '#c8d0d8'; x.beginPath(); x.ellipse(cx, cy + 1, 5, 3.6, 0, 0, 7); x.fill(); glow.push([0.136, 0.420, 0.005, [170, 206, 240]]); } /* the light under the eye */
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.080, 0.340), 3.5, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.124, 0.368, 13, '#59606a', '#020203', { pupil: 0.64 });
  // the upright mouth: both jaws nearly vertical, the corner low and behind; long bare fangs
  jaws(K, [0.062, 0.366], [0.066, 0.536], [0.150, 0.560], { bend: 0.020, w: 4.2, lean: 0.006, bone: 'rgba(120,122,128,0.97)', bone2: 'rgba(150,152,158,0.97)',
    teeth: [[0, 0.08, 0.050, 0.0016], [0, 0.20, 0.070, 0.0018], [0, 0.34, 0.044, 0.0015], [0, 0.48, 0.060, 0.0016], [0, 0.62, 0.034, 0.0013], [0, 0.78, 0.026, 0.0012], [1, 0.06, 0.056, 0.0016], [1, 0.18, 0.040, 0.0014], [1, 0.30, 0.066, 0.0018], [1, 0.46, 0.04, 0.0014], [1, 0.62, 0.03, 0.0012], [1, 0.78, 0.022, 0.0011]] });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.7, eye: [0.124, 0.368], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5, glow });
}
PAINTED[487] = { paint: paintHighfinDragon, swim: 'tail', pec: [0.250, 0.560, [0.1, 0.1, 0.1]] };

// (7.18.4) The Black Swallower (106), painted from what the animal is known for (photographs: iNaturalist, Chiasmodon niger,
// one floating with its meal; museum specimens). A slim black fish that has eaten something bigger than itself.
//   outline  a narrow body with a long head; under it hangs the stomach, stretched into a great thin-walled sack
//   sack     truly part-clear: the water shows through its wall; inside it the meal, a fish folded double, dark and
//            blurred, its eye and ribs just made out; fine vessels over the wall; the wall thicker and darker where it
//            joins the body
//   head     a long gape to well behind the eye; teeth long, thin and hooked back, in an uneven row, the front ones fangs
//   body     scaleless brown-black with a dull sheen; two dorsal fins, a long anal fin, all thin rays; a forked tail
function paintSwallower() {
  const K = canvasKit(106, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.400, 1], [0.070, 0.350], [0.150, 0.320], [0.300, 0.310], [0.520, 0.324], [0.720, 0.352], [0.860, 0.372, 1],
    [0.860, 0.420, 1], [0.740, 0.428], [0.660, 0.450], [0.630, 0.600], [0.560, 0.740], [0.440, 0.800], [0.320, 0.770], [0.250, 0.660], [0.230, 0.500], [0.150, 0.470], [0.050, 0.440, 1]];
  const SACK = [[0.232, 0.455], [0.330, 0.440], [0.500, 0.440], [0.662, 0.446], [0.630, 0.600], [0.560, 0.740], [0.440, 0.800], [0.320, 0.770], [0.250, 0.660]];
  const RAY = [110, 96, 86];
  rayFin(K, [0.852, 0.376], [0.852, 0.418], [0.985, 0.270], [0.985, 0.520], 14, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.22 });
  rayFin(K, [0.300, 0.318], [0.420, 0.322], [0.330, 0.210], [0.460, 0.300], 10, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.2, free: 0.32 });
  rayFin(K, [0.470, 0.326], [0.760, 0.360], [0.500, 0.190], [0.800, 0.340], 24, { len: (k) => 1 - 0.55 * k, w: 1.4, col: RAY, web: 0.2, free: 0.32 });
  rayFin(K, [0.670, 0.446], [0.800, 0.424], [0.700, 0.570], [0.830, 0.440], 16, { len: (k) => 1 - 0.6 * k, w: 1.4, col: RAY, web: 0.2, free: 0.32 });
  fill(BODY, lin(0.4, 0.31, 0.4, 0.46, [[0, '#050403'], [0.35, '#1e1612'], [0.7, '#2a1f18'], [1, '#120d0a']]));
  inside(BODY, () => {
    for (let i = 0; i < 26; i++) { const u = 0.16 + rnd() * 0.66, v = 0.335 + (u - 0.16) * 0.06 + (rnd() - 0.5) * 0.02, l = 0.02 + rnd() * 0.08; x.strokeStyle = `rgba(150,124,100,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.06)); x.stroke(); }
    for (let i = 0; i < 40; i++) { const u = 0.1 + rnd() * 0.74, v = 0.32 + rnd() * 0.12, r = 5 + rnd() * 14; x.fillStyle = `rgba(2,2,2,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    // the sack: thinned to part-clear, then its own colour, the meal inside, the vessels, the sheen
    x.save(); x.globalCompositeOperation = 'destination-out'; path(SACK); x.fillStyle = 'rgba(0,0,0,0.50)'; x.fill(); x.restore();
    inside(SACK, () => {
      x.fillStyle = lin(0.4, 0.44, 0.4, 0.80, [[0, 'rgba(40,26,22,0.9)'], [0.18, 'rgba(120,84,76,0.55)'], [0.6, 'rgba(170,130,120,0.36)'], [1, 'rgba(120,90,86,0.5)']]); x.fillRect(0, 0, W, H);
      // the meal: a fish bent double, seen dimly: its back along the sack's floor, its head tucked up at the front
      x.fillStyle = 'rgba(22,16,16,0.80)'; path([[0.300, 0.560], [0.360, 0.500], [0.480, 0.490], [0.590, 0.520], [0.600, 0.620], [0.540, 0.710], [0.440, 0.750], [0.340, 0.720], [0.290, 0.640]]); x.fill();
      x.fillStyle = 'rgba(120,90,84,0.5)'; path([[0.350, 0.580], [0.440, 0.550], [0.540, 0.570], [0.550, 0.630], [0.470, 0.680], [0.380, 0.660]]); x.fill();
      for (let i = 0; i < 12; i++) strokeQ(K, [0.360 + i * 0.016, 0.530 + Math.sin(i) * 0.01], [0.372 + i * 0.016, 0.60], [0.356 + i * 0.016, 0.70 + Math.cos(i) * 0.015], 'rgba(200,180,170,0.14)', 1.2);
      { const [cx, cy] = P(0.330, 0.600); x.fillStyle = 'rgba(206,200,190,0.45)'; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); x.fillStyle = 'rgba(6,6,8,0.8)'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); }
      // vessels branching down the wall
      for (let i = 0; i < 9; i++) { let u = 0.27 + i * 0.045 + rnd() * 0.02, v = 0.46; for (let k = 0; k < 7; k++) { const u2 = u + (rnd() - 0.5) * 0.03, v2 = v + 0.03 + rnd() * 0.03; x.strokeStyle = `rgba(110,40,44,${(0.35 - k * 0.04).toFixed(3)})`; x.lineWidth = 2.2 - k * 0.25; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); if (rnd() < 0.4) { x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + (rnd() - 0.5) * 0.05, v + 0.04)); x.stroke(); } u = u2; v = v2; } }
      x.strokeStyle = 'rgba(244,226,220,0.34)'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.275, 0.640)); x.quadraticCurveTo(...P(0.330, 0.760), ...P(0.450, 0.775)); x.stroke();
      x.strokeStyle = 'rgba(244,226,220,0.18)'; x.lineWidth = 16; x.beginPath(); x.moveTo(...P(0.560, 0.520)); x.quadraticCurveTo(...P(0.600, 0.600), ...P(0.560, 0.700)); x.stroke(); });
    // the head: long, dark; the gill cover's edge; cheek struts
    x.fillStyle = lin(0.03, 0.4, 0.24, 0.4, [[0, 'rgba(5,4,4,0.9)'], [0.8, 'rgba(5,4,4,0.7)'], [1, 'rgba(5,4,4,0)']]); x.fillRect(0, 0, W * 0.25, H * 0.5);
    strokeQ(K, [0.214, 0.322], [0.240, 0.400], [0.222, 0.490], 'rgba(160,132,108,0.36)', 1.8);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.058, 0.372), 3.5, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.110, 0.366, 17, '#6c5a48', '#030303', { pupil: 0.62 });
  jaws(K, [0.040, 0.404], [0.050, 0.436], [0.200, 0.462], { bend: 0.006, w: 3.6, lean: 0.006, bone: 'rgba(70,54,44,0.97)', bone2: 'rgba(96,76,62,0.97)',
    teeth: [[0, 0.04, 0.034, 0.0013], [0, 0.12, 0.022, 0.0011], [0, 0.2, 0.03, 0.0012], [0, 0.3, 0.02, 0.001], [0, 0.4, 0.026, 0.0011], [0, 0.5, 0.018, 0.001], [0, 0.62, 0.022, 0.001], [0, 0.74, 0.016, 0.001], [0, 0.86, 0.014, 0.001],
      [1, 0.03, 0.040, 0.0014], [1, 0.1, 0.024, 0.0011], [1, 0.18, 0.034, 0.0012], [1, 0.28, 0.02, 0.001], [1, 0.38, 0.028, 0.0011], [1, 0.5, 0.02, 0.001], [1, 0.62, 0.022, 0.001], [1, 0.76, 0.016, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.008, thick: 0.7, eye: [0.110, 0.366], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.75 });
}
PAINTED[106] = { paint: paintSwallower, swim: 'tail', pec: [0.236, 0.440, [0.3, 0.26, 0.22]] };


// a long body from its thickness along its length ([u, half height] pairs), about a centre line; and a low fin as a ribbon along it
const tubeBody = (pr, cv = () => 0.5) => [...pr.map(([u, h]) => [u, cv(u) - h]), ...pr.slice().reverse().map(([u, h]) => [u, cv(u) + h])];
const halfAt = (pr, u) => { for (let i = 1; i < pr.length; i++) if (u <= pr[i][0]) { const k = (u - pr[i - 1][0]) / (pr[i][0] - pr[i - 1][0] || 1); return pr[i - 1][1] + (pr[i][1] - pr[i - 1][1]) * k; } return pr[pr.length - 1][1]; };
const ribbon = (pr, side, u0, u1, hgt, cv = () => 0.5, n = 9) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, h = halfAt(pr, u), k = Math.sin(Math.PI * Math.min(1, (i / n) * 1.15)); a.push([u, cv(u) + side * (h * 0.55)]); b.push([u + 0.012, cv(u) + side * (h + hgt * (0.25 + 0.75 * k))]); } return [...a, ...b.reverse()]; };

// THE GRENADIERS (rat-tails; Albatrossia pectoralis, Coryphaenoides armatus and C. rupestris, from photographs): a heavy
// rounded head, a blunt snout that overhangs a small mouth set underneath, a very large eye, one tall narrow first dorsal
// fin, and then the body simply runs out: a long even taper to a point, with a low fin above and below that meet at the tip
// (no tail fin at all). Grey to brown, the scales rough.
//   o.legend: the Grenadier (its own animal): an armoured skull with a ridge of knobs, a far longer whip of a tail that ends
//   in a lit thread, a tall first dorsal of free spines, and a row of lights along its belly
function paintGrenadier(o = {}) {
  const L = !!o.legend, pr = L ? [[0.030, 0.0], [0.045, 0.20], [0.090, 0.33], [0.160, 0.39], [0.240, 0.37], [0.330, 0.27], [0.450, 0.17], [0.600, 0.10], [0.780, 0.05], [0.930, 0.02], [0.990, 0.004]]
    : [[0.030, 0.0], [0.050, 0.10], [0.095, 0.24], [0.170, 0.32], [0.250, 0.32], [0.340, 0.25], [0.460, 0.17], [0.600, 0.11], [0.760, 0.06], [0.900, 0.025], [0.975, 0.005]];
  const cv = (u) => 0.50 + (u < 0.25 ? (0.25 - u) * 0.10 : 0), body = tubeBody(pr, cv), [cb, cf, cv2] = o.cols || ['#4a4640', '#8a8478', '#a8a296'], fa = o.fin || 'rgb(70,66,60)';
  const fins = [{ p: ribbon(pr, -1, 0.34, 0.97, 0.05, cv), c: fa }, { p: ribbon(pr, 1, 0.30, 0.97, 0.06, cv), c: fa },
    L ? { p: [[0.235, 0.20], [0.250, -0.02], [0.275, 0.10], [0.290, -0.04], [0.310, 0.12], [0.330, 0.02], [0.345, 0.26]], c: '#3a342e' } : { p: [[0.240, 0.24], [0.262, 0.03], [0.300, 0.10], [0.325, 0.30]], c: fa, r: [[0.245, 0.24], [0.32, 0.29], [0.262, 0.04], [0.30, 0.10], 7], rc: 'rgba(0,0,0,0.35)' },
    { p: [[0.250, 0.78], [0.268, 0.99], [0.300, 0.94], [0.305, 0.74]], c: fa }];
  const ex = L ? 0.150 : 0.142, ey = cv(0.14) - (L ? 0.10 : 0.075), mo = [[0.082, cv(0.08) + 0.215], [0.125, cv(0.12) + 0.250], [0.185, cv(0.18) + 0.292]]; /* short, underneath, running back and down: never a smile */
  return paintShape({ seed: o.seed, H: 460, body, fins, base: [[0, cb], [0.45, cf], [0.85, cv2], [1, cf]], top: 0.15, bot: 0.86, grain: [2600, 0.2, 0.12], zmax: 0.07, thick: 0.5, rs: [0.2, 0.2, 0.02, 0.03, 0.26],
    eye: [ex, ey, L ? 34 : 40, L ? '#d8c48a' : '#d4d8d6', '#080808'],
    marks: (K, glow) => { const { x, P, W, H, rnd } = K;
      x.strokeStyle = 'rgba(0,0,0,0.26)'; x.lineWidth = 1.2; for (let i = 0; i < 520; i++) { const u = 0.2 + rnd() * 0.75, v = 0.2 + rnd() * 0.6; x.beginPath(); x.moveTo(u * W, v * H); x.lineTo(u * W + 6, v * H - 2 + rnd() * 4); x.stroke(); } // rough, keeled scales: short ticks all leaning back
      strokeQ(K, [0.255, cv(0.25) - 0.30], [0.300, 0.5], [0.250, cv(0.25) + 0.30], 'rgba(0,0,0,0.5)', 4); // the gill cover
      jaws(K, mo[0], [mo[0][0] + 0.008, mo[0][1] + 0.035], mo[2], { w: 4.5, bend: 0.004, bone: 'rgba(170,162,148,0.85)' }); // the mouth, underneath: two jaws, a little open
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.ellipse(...P(0.078, cv(0.08) + 0.03), 6, 4, 0, 0, 7); x.fill(); // the nostril
      if (L) { for (const [a, b, c] of [[[0.06, cv(0.06) - 0.10], [0.14, cv(0.14) - 0.36], [0.26, cv(0.26) - 0.30]], [[0.07, cv(0.07) + 0.02], [0.16, cv(0.16) - 0.22], [0.25, cv(0.25) - 0.12]]]) { strokeQ(K, a, b, c, 'rgba(0,0,0,0.55)', 9); strokeQ(K, a, b, c, 'rgba(150,140,120,0.55)', 3.4); x.fillStyle = 'rgba(176,164,140,0.9)'; for (let k = 0.1; k < 0.95; k += 0.12 + rnd() * 0.05) { const [u, v] = qAt(a, b, c, k); x.beginPath(); x.arc(u * W, v * H - 3, 3.4 + rnd() * 2.4, 0, 7); x.fill(); } }
        K.lights(body, 0.24, 0.93, (u) => cv(u) + halfAt(pr, u) * 0.72, 30, 3.4, '#bff0d6', glow, { group: 4, jitter: 0.008 }); for (const g of glow) g[3] = [170, 236, 206]; } },
    over: (K, glow) => { if (L) { strokeQ(K, [0.985, 0.50], [1.02, 0.44], [0.998, 0.36], 'rgba(120,150,140,0.9)', 2); organ(K, glow, 0.996, 0.36, 5, '#dcfff0', [170, 236, 206]); } const { x, P } = K; x.strokeStyle = 'rgba(60,56,50,0.9)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(0.095, cv(0.09) + 0.29)); x.lineTo(...P(0.088, cv(0.09) + 0.40)); x.stroke(); }, // the chin barbel
  });
}
PAINTED[333] = { paint: () => paintGrenadier({ seed: 301, cols: ['#3e3a36', '#7c766c', '#9a9488'] }), swim: 'eel', pec: [0.270, 0.56, [0.30, 0.28, 0.25]] };
PAINTED[334] = { paint: () => paintGrenadier({ seed: 303, cols: ['#2a2420', '#54483e', '#6a5c50'], fin: 'rgb(40,34,30)' }), swim: 'eel', pec: [0.270, 0.56, [0.20, 0.17, 0.15]] };
PAINTED[109] = { paint: () => paintGrenadier({ seed: 305, cols: ['#5a5852', '#a4a298', '#c4c2b8'], fin: 'rgb(88,86,80)' }), swim: 'eel', pec: [0.270, 0.56, [0.40, 0.39, 0.36]] };
PAINTED[490] = { paint: () => paintGrenadier({ seed: 307, cols: ['#4a4038', '#8a7a6c', '#b4a698'], fin: 'rgb(64,54,48)' }), swim: 'eel', pec: [0.270, 0.56, [0.32, 0.27, 0.24]] };
PAINTED[2109] = { paint: () => paintGrenadier({ seed: 309, legend: true, cols: ['#2c2a26', '#5e5a50', '#807a6c'], fin: 'rgb(44,40,36)' }), swim: 'eel', pec: [0.280, 0.58, [0.22, 0.20, 0.18]] };

// THE EELS AND EEL-SHAPED FISH (Synaphobranchus kaupii, Nemichthys scolopaceus and others, from photographs): one long
// even body with a low fin above and below running to the tail's point. What tells them apart: the snipe eel is a thread
// with two long thin jaws that curve apart like a bird's bill and a large eye; the cutthroat eels are stout with a pointed
// snout and a mouth to behind the eye; the cusk-eels are deep and soft in front with a blunt head and taper quickly.
//   o.pr the thickness along the body · o.beak: long jaws that part · o.jaw: how far back the mouth runs · o.eyeR
function paintEel(o = {}) {
  const pr = o.pr || [[0.030, 0.0], [0.050, 0.10], [0.110, 0.15], [0.220, 0.16], [0.500, 0.13], [0.760, 0.08], [0.930, 0.03], [0.990, 0.004]];
  const cv = o.cv || ((u) => 0.5), body = tubeBody(pr, cv), [cb, cf, cv2] = o.cols || ['#3a3a38', '#6a6a66', '#8a8a84'], fa = o.fin || 'rgb(60,60,58)';
  const fins = [{ p: ribbon(pr, -1, o.d0 ?? 0.22, 0.985, o.fh ?? 0.07, cv, 12), c: fa }, { p: ribbon(pr, 1, o.a0 ?? 0.34, 0.985, o.fh ?? 0.07, cv, 12), c: fa }];
  const ex = o.eyeX ?? 0.085, eh = halfAt(pr, ex), ey = cv(ex) - eh * 0.35, jw = o.jaw ?? 0.10;
  return paintShape({ seed: o.seed, H: o.H || 300, body, fins, base: [[0, cb], [0.5, cf], [1, cv2]], top: 0.3, bot: 0.7, grain: [1400, 0.18, 0.10], zmax: 0.05, thick: 0.6, gloss: o.gloss ?? 0.7, rs: [0.2, 0.3, 0.02, 0.03, o.scaly ?? 0.04],
    eye: o.eyeR === 0 ? null : [ex, ey, o.eyeR ?? 14, o.iris || '#b8bcb8', '#060606'],
    under: (K) => { if (o.beak) { strokeQ(K, [0.050, cv(0.05) - 0.03], [0.020, cv(0.02) - 0.10], [-0.012, cv(0) - 0.30], fa, 4); strokeQ(K, [0.050, cv(0.05) + 0.05], [0.020, cv(0.02) + 0.14], [-0.008, cv(0) + 0.34], fa, 4); } }, // the bill's two jaws, curving apart
    marks: (K, glow) => { const { x, P, W, H, rnd } = K;
      if (!o.beak && jw > 0) jaws(K, [pr[0][0] + 0.006, cv(0.03) + eh * 0.16], [pr[0][0] + 0.012, cv(0.03) + eh * 0.34], [pr[0][0] + jw, cv(0.1) + eh * 0.56], { w: 3.6, bend: 0.004, bone: 'rgba(170,164,152,0.8)' }); /* the mouth runs back and DOWN from the snout (a line that curls up at its end reads as a smile) */
      strokeQ(K, [(o.gillX ?? 0.17), cv(0.17) - 0.10], [(o.gillX ?? 0.17) + 0.02, cv(0.18)], [(o.gillX ?? 0.17), cv(0.17) + 0.10], 'rgba(0,0,0,0.45)', 3);
      if (o.pores) for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(210,210,200,0.5)'; x.beginPath(); x.arc(...P(0.20 + i * 0.03, cv(0.5) - 0.01 + Math.sin(i) * 0.008), 1.8, 0, 7); x.fill(); } // the lateral line's pores
      if (o.weave) { x.strokeStyle = 'rgba(0,0,0,0.34)'; x.lineWidth = 1.3; for (let i = 0; i < 90; i++) { const u = 0.16 + i * 0.009; x.beginPath(); x.moveTo(...P(u, 0.30)); x.lineTo(...P(u + 0.03, 0.70)); x.stroke(); x.beginPath(); x.moveTo(...P(u + 0.03, 0.30)); x.lineTo(...P(u, 0.70)); x.stroke(); } } // scales laid crosswise like woven cane
      if (o.marks) o.marks(K, glow); },
  });
}
const EEL_STOUT = [[0.030, 0.0], [0.050, 0.11], [0.110, 0.19], [0.220, 0.21], [0.480, 0.17], [0.740, 0.10], [0.920, 0.035], [0.988, 0.004]];
const EEL_THREAD = [[0.050, 0.0], [0.062, 0.05], [0.090, 0.085], [0.150, 0.06], [0.400, 0.035], [0.700, 0.020], [0.990, 0.004]];
const EEL_CUSK = [[0.035, 0.0], [0.050, 0.17], [0.100, 0.27], [0.190, 0.31], [0.300, 0.28], [0.480, 0.19], [0.680, 0.11], [0.860, 0.045], [0.985, 0.005]];
PAINTED[460] = { paint: () => paintEel({ seed: 321, pr: EEL_STOUT, jaw: 0.13, eyeR: 15, cols: ['#3c3c3e', '#6c6c70', '#9a9a9c'], pores: true }), swim: 'eel', pec: [0.200, 0.50, [0.3, 0.3, 0.31]] };
PAINTED[542] = { paint: () => paintEel({ seed: 323, pr: EEL_STOUT, jaw: 0.13, eyeR: 14, cols: ['#3a3028', '#62544a', '#7c6e62'], fin: 'rgb(50,42,36)', weave: true }), swim: 'eel', pec: [0.200, 0.50, [0.26, 0.22, 0.19]] };
PAINTED[329] = { paint: () => paintEel({ seed: 325, pr: EEL_THREAD, beak: true, eyeR: 15, eyeX: 0.092, fh: 0.035, d0: 0.16, a0: 0.20, gillX: 0.135, cols: ['#2a2422', '#54463e', '#6e5e54'], fin: 'rgb(60,50,44)' }), swim: 'eel', pec: null };
PAINTED[523] = { paint: () => paintEel({ seed: 327, pr: EEL_THREAD, beak: true, eyeR: 12, eyeX: 0.092, fh: 0.03, d0: 0.30, a0: 0.26, gillX: 0.135, cols: ['#0e0e12', '#1e1e24', '#2a2a30'], fin: 'rgb(24,24,28)' }), swim: 'eel', pec: null };
PAINTED[461] = { paint: () => paintEel({ seed: 329, H: 360, pr: [[0.060, 0.0], [0.075, 0.07], [0.130, 0.16], [0.300, 0.22], [0.560, 0.22], [0.800, 0.14], [0.950, 0.02]], beak: true, eyeR: 6, eyeX: 0.120, fh: 0.10, d0: 0.42, a0: 0.42, gillX: 0.2, cols: ['#0e0a0a', '#1e1616', '#281e1e'], fin: 'rgb(30,22,22)' }), swim: 'eel', pec: null };
PAINTED[459] = { paint: () => paintEel({ seed: 331, pr: [[0.020, 0.0], [0.040, 0.05], [0.100, 0.13], [0.200, 0.18], [0.420, 0.15], [0.700, 0.08], [0.990, 0.004]], jaw: 0.07, eyeR: 15, eyeX: 0.105, d0: 0.30, fh: 0.03, a0: 0.36, cols: ['#8e8a82', '#c4bfb4', '#dedad0'], fin: 'rgb(140,136,128)', scaly: 0.24, pores: true }), swim: 'eel', pec: [0.215, 0.50, [0.62, 0.6, 0.56]] };
PAINTED[330] = { paint: () => paintEel({ seed: 333, pr: [[0.030, 0.0], [0.045, 0.08], [0.100, 0.17], [0.240, 0.22], [0.460, 0.19], [0.720, 0.10], [0.985, 0.004]], jaw: 0.06, eyeR: 14, eyeX: 0.095, d0: 0.99, a0: 0.42, fh: 0.06, cols: ['#4a4038', '#7e7064', '#a09284'], fin: 'rgb(70,60,52)', scaly: 0.2,
  marks: (K) => { const { x, P } = K; x.fillStyle = '#2a2420'; for (let i = 0; i < 9; i++) { const u = 0.30 + i * 0.05; x.beginPath(); x.moveTo(...P(u, 0.50 - 0.20 + i * 0.006)); x.lineTo(...P(u + 0.012, 0.50 - 0.30 + i * 0.01)); x.lineTo(...P(u + 0.020, 0.50 - 0.19 + i * 0.006)); x.closePath(); x.fill(); } } }), swim: 'eel', pec: [0.215, 0.50, [0.4, 0.34, 0.3]] }; // its short separate back spines
PAINTED[332] = { paint: () => paintEel({ seed: 335, H: 380, pr: EEL_CUSK, jaw: 0.12, eyeR: 7, eyeX: 0.105, d0: 0.20, a0: 0.34, fh: 0.05, cols: ['#b4a696', '#d2c6b8', '#e6dcd0'], fin: 'rgb(170,158,146)', gloss: 0.5 }), swim: 'eel', pec: [0.225, 0.52, [0.72, 0.66, 0.6]] };
PAINTED[489] = { paint: () => paintEel({ seed: 337, H: 380, pr: EEL_CUSK, jaw: 0.13, eyeR: 9, eyeX: 0.105, d0: 0.20, a0: 0.34, fh: 0.05, cols: ['#3a302a', '#64564c', '#7e7064'], fin: 'rgb(54,46,40)', gloss: 0.5 }), swim: 'eel', pec: [0.225, 0.52, [0.3, 0.26, 0.22]] };
PAINTED[539] = { paint: () => paintEel({ seed: 339, H: 400, pr: [[0.035, 0.0], [0.050, 0.20], [0.100, 0.31], [0.180, 0.34], [0.280, 0.29], [0.450, 0.18], [0.650, 0.10], [0.850, 0.04], [0.985, 0.005]], jaw: 0.13, eyeR: 9, eyeX: 0.11, d0: 0.20, a0: 0.34, fh: 0.045, cols: ['#a89c8e', '#c8bcae', '#ddd2c6'], fin: 'rgb(160,150,138)', gloss: 0.45,
  marks: (K) => { const { x, P } = K; x.fillStyle = '#6a5e52'; x.beginPath(); x.moveTo(...P(0.205, 0.44)); x.lineTo(...P(0.262, 0.40)); x.lineTo(...P(0.212, 0.50)); x.closePath(); x.fill(); } }), swim: 'eel', pec: [0.225, 0.54, [0.7, 0.64, 0.58]] }; // the spine on its gill cover
PAINTED[540] = { paint: () => paintEel({ seed: 341, H: 380, pr: EEL_CUSK, jaw: 0.0, eyeR: 0, d0: 0.20, a0: 0.34, fh: 0.05, cols: ['#bcae9e', '#d6cabc', '#e8ded2'], fin: 'rgb(176,164,150)', gloss: 0.45,
  marks: (K) => { strokeQ(K, [0.060, 0.66], [0.100, 0.74], [0.150, 0.71], 'rgba(60,48,40,0.7)', 3.5); const { x, P } = K; for (const [u, v] of [[0.062, 0.47], [0.082, 0.43]]) { x.fillStyle = 'rgba(60,48,40,0.6)'; x.beginPath(); x.ellipse(...P(u, v), 5, 3.5, 0, 0, 7); x.fill(); } } }), swim: 'eel', pec: [0.225, 0.52, [0.74, 0.68, 0.62]] }; // no eyes to be seen: nostrils, and the mouth tucked under
PAINTED[541] = { paint: () => paintEel({ seed: 343, H: 400, pr: [[0.030, 0.0], [0.048, 0.19], [0.100, 0.30], [0.200, 0.34], [0.330, 0.30], [0.520, 0.20], [0.720, 0.11], [0.900, 0.04], [0.985, 0.005]], jaw: 0.14, eyeR: 12, eyeX: 0.108, d0: 0.22, a0: 0.36, fh: 0.05, cols: ['#8a7868', '#b4a290', '#cfc0b0'], fin: 'rgb(120,104,90)', gloss: 0.5, scaly: 0.14 }), swim: 'eel', pec: [0.235, 0.54, [0.56, 0.5, 0.44]] };
PAINTED[547] = { paint: () => paintEel({ seed: 345, H: 340, pr: [[0.035, 0.0], [0.050, 0.14], [0.110, 0.21], [0.220, 0.22], [0.500, 0.17], [0.780, 0.10], [0.985, 0.006]], jaw: 0.09, eyeR: 9, eyeX: 0.10, d0: 0.20, a0: 0.34, fh: 0.045, cols: ['#d8b8ae', '#ecd2ca', '#f4e4de'], fin: 'rgb(214,184,176)', gloss: 0.5 }), swim: 'eel', pec: [0.215, 0.52, [0.86, 0.74, 0.7]] };
PAINTED[544] = { paint: () => paintEel({ seed: 347, H: 380, pr: [[0.030, 0.0], [0.048, 0.18], [0.100, 0.27], [0.190, 0.29], [0.330, 0.24], [0.560, 0.14], [0.800, 0.06], [0.985, 0.005]], jaw: 0.07, eyeR: 13, eyeX: 0.125, d0: 0.99, a0: 0.30, fh: 0.07, cols: ['#6a4a3c', '#96705e', '#b08a78'], fin: 'rgb(60,40,34)', gloss: 0.6,
  marks: (K) => { const { x, P, W, H, lin } = K; x.fillStyle = lin(0.02, 0.5, 0.11, 0.5, [[0, 'rgba(220,214,204,0.62)'], [1, 'rgba(220,214,204,0)']]); x.fillRect(0, 0, W * 0.12, H); } }), swim: 'eel', pec: [0.225, 0.52, [0.42, 0.3, 0.25]] }; // the snout of clear jelly

// THE GULPERS (Eurypharynx pelecanoides and Saccopharynx ampullaceus, from photographs): the jaws are the animal. They hinge
// far behind the head and hang as a black pouch several times the skull's depth; the eye is a pinpoint at the very tip of
// the snout; behind the pouch the body is a short stretch and then a whip, many times longer, ending in a small light.
//   o.swallower: Saccopharynx: a smaller mouth set with curved teeth, a thicker body · o.legend: the Gulper Eel (its own
//   animal): the pouch far larger, ribbed with pale struts and lit from inside along them, the whip longer, the tail's
//   light a cluster
function paintGulper(o = {}) {
  const L = !!o.legend, S = !!o.swallower, cv = (u) => 0.30 + (u > 0.3 ? Math.sin((u - 0.3) * 4.2) * 0.07 : 0), pr = [[0.040, 0.0], [0.060, 0.035], [0.120, 0.05], [0.250, S ? 0.075 : 0.055], [0.360, S ? 0.06 : 0.04], [0.600, 0.02], [0.850, 0.010], [0.985, 0.003]];
  const neck = tubeBody(pr, cv), pd = L ? 0.66 : S ? 0.30 : 0.50, pw = L ? 0.33 : S ? 0.20 : 0.27, [cb, cf] = o.cols || ['#0e0c0c', '#201c1c'];
  const POUCH = [[0.045, 0.31], [0.150, 0.33], [pw + 0.04, 0.36], [pw + 0.05, 0.36 + pd * 0.5], [pw - 0.03, 0.36 + pd], [pw - 0.12, 0.36 + pd * 0.86], [0.110, 0.36 + pd * 0.55], [0.050, 0.40]];
  return paintShape({ seed: o.seed, H: 520, body: neck, fins: [{ p: ribbon(pr, -1, 0.26, 0.98, 0.022, cv, 12), c: '#1a1616' }, { p: ribbon(pr, 1, 0.32, 0.98, 0.022, cv, 12), c: '#1a1616' }],
    base: [[0, cb], [1, cf]], top: 0.2, bot: 0.45, grain: [900, 0.3, 0.08], zmax: 0.03, thick: 0.6, gloss: 0.8, rs: [0.2, 0.3, 0.02, 0.03, 0.0], eye: [0.056, cv(0.05) - 0.012, 5, '#b8c0c0', '#000'],
    under: (K, glow) => { const { x, P, path, W, H, lin } = K; path(POUCH); x.fillStyle = lin(0.1, 0.33, 0.1, 0.36 + pd, [[0, '#191414'], [0.6, '#0c0a0a'], [1, '#1c1616']]); x.fill();
      x.save(); path(POUCH); x.clip();
      for (let i = 0; i < (L ? 9 : 6); i++) { const k = i / (L ? 8 : 5), a = [0.06 + k * 0.03, 0.34], c = [0.07 + k * (pw - 0.06), 0.36 + pd * (0.5 + 0.48 * Math.sin(k * Math.PI))], b = [(a[0] + c[0]) / 2 - 0.03, (a[1] + c[1]) / 2]; strokeQ(K, a, b, c, 'rgba(0,0,0,0.6)', 6); strokeQ(K, a, b, c, L ? 'rgba(150,120,110,0.5)' : 'rgba(70,60,58,0.5)', 1.8); // the pouch's folds (the legend's: pale struts)
        if (L) for (let q = 0.25; q < 0.95; q += 0.17) { const [u, v] = qAt(a, b, c, q); organ(K, glow, u, v, 2.6, '#ffc8d8', [255, 150, 180]); } }
      x.restore();
      strokeQ(K, [0.047, 0.315], [0.16, 0.325], [pw + 0.045, 0.362], S ? 'rgba(120,100,96,0.7)' : 'rgba(60,50,48,0.8)', 4); strokeQ(K, [0.050, 0.405], [0.10, 0.36 + pd * 0.5], [pw - 0.03, 0.36 + pd], 'rgba(60,50,48,0.8)', 4); // the two long jaw bones
      if (S) for (let k = 0.08; k < 0.9; k += 0.085) { const [u, v] = qAt([0.047, 0.315], [0.16, 0.325], [pw + 0.045, 0.362], k); needle(K, u, v + 0.004, 0.006, 0.05, 0.0026); } },
    over: (K, glow) => { const n = L ? 5 : 1; for (let i = 0; i < n; i++) organ(K, glow, 0.984 - i * 0.012, cv(0.985) + (i % 2 ? 0.014 : -0.006) * i, L ? 4.6 - i * 0.5 : 5, '#ffd0dc', S ? [255, 180, 138] : [255, 150, 180]); },
  });
}
PAINTED[512] = { paint: () => paintGulper({ seed: 351 }), swim: 'eel', pec: null };
PAINTED[524] = { paint: () => paintGulper({ seed: 353, swallower: true, cols: ['#0a0808', '#181212'] }), swim: 'eel', pec: null };
PAINTED[105] = { paint: () => paintGulper({ seed: 355, legend: true, cols: ['#100c0e', '#221a1e'] }), swim: 'eel', pec: null };

// ---- (7.18.5 on) painters made one at a time go here, at the end, so they replace the rushed families above ----
// (7.18.5) The deep eels, each painted alone from its photograph (iNaturalist; the bobtail from a museum drawing). They share
// only being long: every one has its own head, its own skin and its own way of ending.
// a long fringe of fin along an edge: fine rays leaning back, their tips free (the back and belly fins of an eel)
const fringe = (K, pts, h, o = {}) => { const { x, P, rnd } = K, col = o.col || [150, 150, 150], n = o.n || 90, lean = o.lean ?? 0.012; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t = i / (n - 1) * (pts.length - 1), j = Math.min(pts.length - 2, t | 0), f = t - j, u = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, v = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f, hh = (typeof h === 'function' ? h(i / (n - 1)) : h) * (0.75 + rnd() * 0.45);
    x.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${(o.a ?? 0.7) * (0.6 + rnd() * 0.4)})`; x.lineWidth = o.w ?? 1.3; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + lean + (rnd() - 0.5) * 0.004, v - hh)); x.stroke(); }
  if (o.web) { x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${o.web})`; x.beginPath(); x.moveTo(...P(pts[0][0], pts[0][1])); for (const q of pts) x.lineTo(...P(q[0], q[1])); for (let i = pts.length - 1; i >= 0; i--) { const k = i / (pts.length - 1); x.lineTo(...P(pts[i][0] + lean, pts[i][1] - (typeof h === 'function' ? h(k) : h) * 0.7)); } x.closePath(); x.fill(); } };

//   Cutthroat Eel (460, Synaphobranchus kaupii, swimming over the sea floor): a plain strong eel, slate grey-brown above
//   and paler below, the snout long and pointed, the mouth cut back far behind a small eye; the gill slits meet under the
//   throat (the cut throat: one dark slash); the fins' edges black, the whole fin a low dark-rimmed fringe to the tail's tip
function paintCutthroat() {
  const K = canvasKit(460, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500, 1], [0.080, 0.440], [0.160, 0.400], [0.300, 0.386], [0.550, 0.404], [0.800, 0.450], [0.975, 0.500, 1],
    [0.800, 0.552], [0.550, 0.600], [0.300, 0.616], [0.160, 0.600], [0.085, 0.566], [0.036, 0.530, 1]];
  fringe(K, [[0.300, 0.390], [0.550, 0.408], [0.800, 0.454], [0.970, 0.498]], (k) => 0.085 * (1 - k * 0.7), { col: [34, 34, 40], n: 150, a: 0.9, web: 0.5, lean: 0.016 });
  fringe(K, [[0.360, 0.612], [0.550, 0.596], [0.800, 0.548], [0.970, 0.502]], (k) => -0.075 * (1 - k * 0.7), { col: [34, 34, 40], n: 140, a: 0.9, web: 0.5, lean: 0.016 });
  fill(BODY, lin(0.4, 0.386, 0.4, 0.616, [[0, '#2c2e36'], [0.3, '#5c5e68'], [0.62, '#8a8a90'], [0.88, '#b8b4b0'], [1, '#77746f']]));
  inside(BODY, () => {
    for (let i = 0; i < 70; i++) { const u = 0.2 + rnd() * 0.75, v = 0.40 + rnd() * 0.2, r = 5 + rnd() * 16; x.fillStyle = rnd() < 0.5 ? `rgba(20,22,30,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(214,208,200,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.5, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { const u = 0.24 + i * 0.0118; x.fillStyle = 'rgba(20,22,28,0.5)'; x.beginPath(); x.arc(...P(u, 0.495 + (u - 0.24) * 0.008 + Math.sin(i * 1.7) * 0.003), 1.3, 0, 7); x.fill(); } /* the lateral line's pores */
    x.fillStyle = lin(0.02, 0.5, 0.2, 0.5, [[0, 'rgba(30,32,40,0.7)'], [1, 'rgba(30,32,40,0)']]); x.fillRect(0, 0, W * 0.2, H);
    strokeQ(K, [0.176, 0.520], [0.200, 0.585], [0.150, 0.604], 'rgba(8,8,10,0.9)', 3.2); /* the cut throat */
    x.fillStyle = '#060608'; x.beginPath(); x.ellipse(...P(0.046, 0.480), 3, 2.2, 0, 0, 7); x.fill(); });
  fishEye(K, 0.098, 0.474, 9, '#9aa0a8', '#08080a', { pupil: 0.6 });
  jaws(K, [0.030, 0.502], [0.038, 0.528], [0.150, 0.552], { bend: 0.003, w: 3, lean: 0.001, bone: 'rgba(60,62,70,0.97)', bone2: 'rgba(120,118,116,0.97)', teeth: [...Array(16)].map((_, i) => [i % 2, 0.05 + i * 0.055, 0.008, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.006, thick: 0.7, eye: [0.098, 0.474], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8 });
}
PAINTED[460] = { paint: paintCutthroat, swim: 'eel', pec: [0.200, 0.540, [0.2, 0.2, 0.24]] };

//   Snipe Eel (329, Nemichthys scolopaceus, washed up): a black thread of an animal. The jaws are a long thin beak whose
//   two halves curve apart and can never close, rough with tiny hooked teeth; a round eye with a bright amber ring at the
//   beak's root; a short brown head; then a body like a bootlace running out into a hair
function paintSnipeEel() {
  const K = canvasKit(329, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.190, 0.470, 1], [0.215, 0.440], [0.260, 0.430], [0.330, 0.446], [0.500, 0.470], [0.750, 0.490], [0.990, 0.502, 1],
    [0.750, 0.518], [0.500, 0.536], [0.330, 0.556], [0.260, 0.566], [0.215, 0.552], [0.192, 0.520, 1]];
  // the beak, painted outside the body: two thin curved rods diverging to hair tips, set with minute hooks
  strokeQ(K, [0.200, 0.474], [0.100, 0.470], [0.012, 0.404], '#16120f', 4.2); strokeQ(K, [0.200, 0.474], [0.110, 0.470], [0.030, 0.418], 'rgba(150,130,110,0.4)', 1.1);
  strokeQ(K, [0.200, 0.516], [0.110, 0.530], [0.020, 0.600], '#16120f', 4); strokeQ(K, [0.200, 0.516], [0.110, 0.526], [0.040, 0.580], 'rgba(150,130,110,0.35)', 1.1);
  for (let k = 0.06; k < 0.98; k += 0.03) { const a = qAt([0.200, 0.476], [0.100, 0.472], [0.012, 0.406], k), b = qAt([0.200, 0.514], [0.110, 0.528], [0.020, 0.598], k); needle(K, a[0], a[1] + 0.004, 0.004, 0.012, 0.0007, 'rgba(214,206,190,0.8)'); needle(K, b[0], b[1] - 0.004, 0.004, -0.012, 0.0007, 'rgba(214,206,190,0.8)'); }
  fringe(K, [[0.300, 0.442], [0.500, 0.468], [0.750, 0.489], [0.985, 0.501]], (k) => 0.030 * (1 - k * 0.8), { col: [70, 60, 54], n: 150, a: 0.7, lean: 0.010 });
  fringe(K, [[0.300, 0.560], [0.500, 0.538], [0.750, 0.519], [0.985, 0.503]], (k) => -0.034 * (1 - k * 0.8), { col: [70, 60, 54], n: 150, a: 0.7, lean: 0.010 });
  fill(BODY, lin(0.4, 0.43, 0.4, 0.566, [[0, '#090706'], [0.4, '#2e211b'], [0.7, '#3d2c24'], [1, '#120d0b']]));
  inside(BODY, () => {
    for (let i = 0; i < 24; i++) { const u = 0.22 + rnd() * 0.6, v = 0.455 + (rnd() - 0.5) * 0.02 + (u - 0.22) * 0.04, l = 0.02 + rnd() * 0.08; x.strokeStyle = `rgba(190,160,140,${(0.08 + rnd() * 0.18).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.05)); x.stroke(); }
    for (let i = 0; i < 80; i++) { const u = 0.27 + i * 0.009; x.fillStyle = 'rgba(206,190,170,0.3)'; x.beginPath(); x.arc(...P(u, 0.498 + (u - 0.27) * 0.005), 0.9, 0, 7); x.fill(); }
    x.fillStyle = rad(0.26, 0.50, 0.06, [[0, 'rgba(120,70,60,0.35)'], [1, 'rgba(120,70,60,0)']]); x.fillRect(0, 0, W, H);
    strokeQ(K, [0.272, 0.440], [0.290, 0.500], [0.270, 0.560], 'rgba(8,6,5,0.7)', 2.2); });
  fishEye(K, 0.226, 0.488, 15, '#c98a3a', '#050404', { pupil: 0.58 });
  return relief(K.c, BODY, { zmax: 0.022, zedge: 0.005, thick: 0.8, eye: [0.226, 0.488], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85 });
}
PAINTED[329] = { paint: paintSnipeEel, swim: 'eel', pec: [0.290, 0.520, [0.2, 0.16, 0.14]] };

//   Sawtooth Eel (523, Serrivomer beanii, wet on a sorting belt): glossy black-brown. Its beak is straight and closes: two
//   long blades, the upper with a saw of teeth down the middle of the mouth's roof (seen as a serrated edge); a small eye;
//   the body deepest behind the head and tapering to a point; the throat pleated
function paintSawtoothEel() {
  const K = canvasKit(523, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.020, 0.500, 1], [0.120, 0.474], [0.200, 0.440], [0.290, 0.400], [0.420, 0.392], [0.640, 0.424], [0.850, 0.470], [0.985, 0.500, 1],
    [0.850, 0.530], [0.640, 0.580], [0.420, 0.616], [0.290, 0.610], [0.200, 0.572], [0.120, 0.530], [0.024, 0.512, 1]];
  fringe(K, [[0.420, 0.394], [0.640, 0.426], [0.850, 0.472], [0.980, 0.499]], (k) => 0.060 * (1 - k * 0.8), { col: [50, 40, 36], n: 130, a: 0.85, web: 0.3, lean: 0.014 });
  fringe(K, [[0.400, 0.616], [0.640, 0.578], [0.850, 0.528], [0.980, 0.501]], (k) => -0.070 * (1 - k * 0.8), { col: [50, 40, 36], n: 130, a: 0.85, web: 0.3, lean: 0.014 });
  fill(BODY, lin(0.4, 0.39, 0.4, 0.62, [[0, '#060504'], [0.3, '#1a120e'], [0.6, '#241812'], [1, '#080605']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.2 + rnd() * 0.7, v = 0.42 + (u - 0.2) * 0.06 + (rnd() - 0.5) * 0.03, l = 0.03 + rnd() * 0.12; x.strokeStyle = `rgba(226,214,206,${(0.10 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + l * 0.5, v - 0.008), ...P(u + l, v + l * 0.08)); x.stroke(); }
    for (let i = 0; i < 9; i++) strokeQ(K, [0.150 + i * 0.012, 0.520 + i * 0.008], [0.210 + i * 0.010, 0.560 + i * 0.006], [0.300, 0.590 + i * 0.002], 'rgba(120,96,84,0.22)', 1.2); /* throat pleats */
    strokeQ(K, [0.286, 0.404], [0.306, 0.500], [0.286, 0.606], 'rgba(150,124,110,0.3)', 1.8); });
  fishEye(K, 0.214, 0.470, 10, '#6c7c8a', '#030303', { pupil: 0.62 });
  jaws(K, [0.020, 0.500], [0.024, 0.511], [0.236, 0.530], { bend: 0.002, w: 3.2, lean: 0.001, bone: 'rgba(40,30,26,0.98)', bone2: 'rgba(60,46,40,0.98)', teeth: [...Array(34)].map((_, i) => [0, 0.04 + i * 0.027, 0.006 + (i % 3) * 0.002, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.7, eye: [0.214, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[523] = { paint: paintSawtoothEel, swim: 'eel', pec: [0.310, 0.540, [0.12, 0.1, 0.09]] };

//   Bobtail Snipe Eel (461, Cyema atrum, from the museum drawing): the short one: a velvet-black dart. A needle beak, a
//   speck of an eye, a body that widens steadily backward, and the back and belly fins standing out behind into two
//   points with a notch between them, like the feathers of an arrow
function paintBobtail() {
  const K = canvasKit(461, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.250, 0.492, 1], [0.300, 0.468], [0.420, 0.446], [0.580, 0.424], [0.700, 0.440], [0.800, 0.474], [0.870, 0.500, 1],
    [0.800, 0.526], [0.700, 0.560], [0.580, 0.576], [0.420, 0.554], [0.300, 0.532], [0.252, 0.510, 1]];
  strokeQ(K, [0.262, 0.492], [0.150, 0.490], [0.040, 0.474], '#0c0a0a', 3.4); strokeQ(K, [0.262, 0.508], [0.150, 0.512], [0.046, 0.522], '#0c0a0a', 3.2);
  for (let k = 0.05; k < 0.98; k += 0.045) { const a = qAt([0.262, 0.494], [0.150, 0.492], [0.040, 0.476], k), b = qAt([0.262, 0.506], [0.150, 0.510], [0.046, 0.520], k); needle(K, a[0], a[1] + 0.003, 0.003, 0.010, 0.0007, 'rgba(206,200,196,0.8)'); needle(K, b[0], b[1] - 0.003, 0.003, -0.010, 0.0007, 'rgba(206,200,196,0.8)'); }
  // the arrow's feathers: the back fin and the belly fin, each a fan of rays lengthening to a point behind the body
  rayFin(K, [0.500, 0.440], [0.850, 0.494], [0.560, 0.350], [0.970, 0.300], 44, { len: (k) => 0.3 + 0.7 * k, w: 1.3, col: [74, 68, 78], web: 0.75, ray: 0.95, free: 0.12 });
  rayFin(K, [0.500, 0.560], [0.850, 0.506], [0.560, 0.650], [0.970, 0.700], 44, { len: (k) => 0.3 + 0.7 * k, w: 1.3, col: [74, 68, 78], web: 0.75, ray: 0.95, free: 0.12 });
  fill(BODY, lin(0.4, 0.40, 0.4, 0.60, [[0, '#050405'], [0.5, '#17141a'], [1, '#060506']]));
  inside(BODY, () => {
    for (let i = 0; i < 700; i++) { const u = 0.26 + rnd() * 0.54, v = 0.4 + rnd() * 0.2; x.fillStyle = `rgba(120,112,130,${(0.04 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), 0.6 + rnd(), 0, 7); x.fill(); }
    for (let i = 0; i < 32; i++) { const u = 0.36 + i * 0.0135; x.strokeStyle = 'rgba(90,84,100,0.16)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.012, 0.42)); x.lineTo(...P(u, 0.5)); x.lineTo(...P(u + 0.012, 0.58)); x.stroke(); }
    x.fillStyle = rad(0.5, 0.47, 0.16, [[0, 'rgba(110,100,130,0.16)'], [1, 'rgba(110,100,130,0)']]); x.fillRect(0, 0, W, H); });
  fishEye(K, 0.286, 0.494, 5, '#5c5866', '#020202', { pupil: 0.6 });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.55, eye: [0.286, 0.494], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.4 });
}
PAINTED[461] = { paint: paintBobtail, swim: 'eel', pec: [0.330, 0.520, [0.1, 0.09, 0.1]] };

//   Basketwork Eel (542, Diastobranchus capensis, a specimen on white): a thick purple-brown eel with a heavy head. Its
//   skin is the name: short scale marks set at right angles to each other in little blocks, like woven cane; a pale blue
//   eye; jaws to behind the eye with small close teeth; a low fin with a dark edge all the way round the tail's tip
function paintBasketwork() {
  const K = canvasKit(542, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490, 1], [0.070, 0.420], [0.140, 0.372], [0.280, 0.350], [0.500, 0.372], [0.760, 0.430], [0.975, 0.500, 1],
    [0.760, 0.572], [0.500, 0.636], [0.280, 0.660], [0.150, 0.640], [0.075, 0.590], [0.034, 0.530, 1]];
  fringe(K, [[0.330, 0.354], [0.500, 0.374], [0.760, 0.432], [0.970, 0.498]], (k) => 0.075 * (1 - k * 0.6), { col: [44, 22, 30], n: 150, a: 0.9, web: 0.55, lean: 0.016 });
  fringe(K, [[0.420, 0.648], [0.500, 0.634], [0.760, 0.570], [0.970, 0.502]], (k) => -0.075 * (1 - k * 0.6), { col: [44, 22, 30], n: 130, a: 0.9, web: 0.55, lean: 0.016 });
  fill(BODY, lin(0.4, 0.35, 0.4, 0.66, [[0, '#2a141c'], [0.3, '#5a3440'], [0.6, '#7a4c56'], [0.9, '#8a6468'], [1, '#4a2c34']]));
  inside(BODY, () => {
    // the weave: little blocks of three or four short strokes, alternately along and across
    for (let r = 0; r < 14; r++) for (let i = 0; i < 70; i++) { const u = 0.19 + i * 0.0115 + (rnd() - 0.5) * 0.002, v = 0.36 + r * 0.0225 + (u - 0.19) * 0.085 * (1 - r / 7) + (rnd() - 0.5) * 0.004, along = (i + r) % 2 === 0, [cx, cy] = P(u, v);
      x.strokeStyle = rnd() < 0.5 ? `rgba(30,12,18,${(0.35 + rnd() * 0.3).toFixed(3)})` : `rgba(196,150,150,${(0.14 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.1;
      for (let k = -1; k <= 1; k++) { x.beginPath(); if (along) { x.moveTo(cx - 4.5, cy + k * 2.4); x.lineTo(cx + 4.5, cy + k * 2.4); } else { x.moveTo(cx + k * 2.6, cy - 3.6); x.lineTo(cx + k * 2.6, cy + 3.6); } x.stroke(); } }
    for (let i = 0; i < 50; i++) { const u = 0.2 + rnd() * 0.7, v = 0.38 + rnd() * 0.26, r = 6 + rnd() * 18; x.fillStyle = rnd() < 0.5 ? `rgba(24,8,14,${(0.05 + rnd() * 0.12).toFixed(3)})` : `rgba(226,180,176,${(0.03 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.6, 0, 0, 7); x.fill(); }
    x.fillStyle = lin(0.02, 0.5, 0.2, 0.5, [[0, 'rgba(40,18,26,0.8)'], [1, 'rgba(40,18,26,0)']]); x.fillRect(0, 0, W * 0.2, H);
    for (let i = 0; i < 7; i++) strokeQ(K, [0.110 + i * 0.008, 0.560 + i * 0.006], [0.150 + i * 0.006, 0.600 + i * 0.004], [0.210, 0.630], 'rgba(20,8,12,0.3)', 1.2);
    strokeQ(K, [0.196, 0.366], [0.220, 0.500], [0.196, 0.650], 'rgba(20,8,12,0.55)', 2.2);
    x.fillStyle = '#080406'; x.beginPath(); x.ellipse(...P(0.046, 0.460), 3.2, 2.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.098, 0.446, 12, '#9ab4cc', '#0a0608', { pupil: 0.56 });
  jaws(K, [0.030, 0.494], [0.040, 0.528], [0.170, 0.556], { bend: 0.005, w: 3.6, lean: 0.001, bone: 'rgba(70,36,46,0.97)', bone2: 'rgba(150,110,112,0.97)', teeth: [...Array(22)].map((_, i) => [i % 2, 0.05 + i * 0.04, 0.009 + (i % 3) * 0.002, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.7, eye: [0.098, 0.446], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.7 });
}
PAINTED[542] = { paint: paintBasketwork, swim: 'eel', pec: [0.215, 0.540, [0.3, 0.16, 0.2]] };

//   Halosaur (459, Aldrovandia affinis, a specimen over a rule): pale lilac-grey with big scales. The snout is a long flat
//   shovel reaching well past a small mouth underneath; the head's underside and gill cover are ink blue-black; one
//   short fin of a few rays on the back, set forward; then the body runs out into a long dark whip
function paintHalosaur() {
  const K = canvasKit(459, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.020, 0.520, 1], [0.090, 0.488], [0.160, 0.440], [0.260, 0.416], [0.420, 0.424], [0.620, 0.460], [0.800, 0.490], [0.990, 0.506, 1],
    [0.800, 0.520], [0.620, 0.560], [0.420, 0.612], [0.260, 0.626], [0.170, 0.606], [0.100, 0.560], [0.026, 0.534, 1]];
  rayFin(K, [0.330, 0.420], [0.400, 0.424], [0.350, 0.250], [0.470, 0.380], 9, { len: (k) => 1 - 0.55 * k, w: 1.6, col: [150, 150, 170], web: 0.24 });
  fringe(K, [[0.460, 0.604], [0.620, 0.558], [0.800, 0.519], [0.985, 0.507]], (k) => -0.070 * (1 - k * 0.85), { col: [40, 44, 70], n: 140, a: 0.85, web: 0.4, lean: 0.014 });
  rayFin(K, [0.330, 0.620], [0.360, 0.618], [0.350, 0.760], [0.420, 0.720], 6, { len: (k) => 1 - 0.3 * k, w: 1.3, col: [150, 150, 170], web: 0.2 });
  fill(BODY, lin(0.4, 0.416, 0.4, 0.626, [[0, '#6c6878'], [0.3, '#a8a2ae'], [0.7, '#c4b8be'], [1, '#8a8088']]));
  inside(BODY, () => {
    for (let r = 0; r < 8; r++) for (let i = 0; i < 44; i++) { const u = 0.24 + i * 0.0165 + (r % 2) * 0.008, v = 0.432 + r * 0.026 + (u - 0.24) * 0.10 * (1 - r / 4) + (rnd() - 0.5) * 0.004, [cx, cy] = P(u, v); if (rnd() < 0.12) continue; x.strokeStyle = `rgba(60,56,80,${(0.25 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, 8.5, 5.4, 0, -1.2, 1.2); x.stroke(); if (rnd() < 0.3) { x.fillStyle = `rgba(240,232,236,${(0.1 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 2, cy, 5, 3.4, 0, 0, 7); x.fill(); } }
    x.fillStyle = lin(0.5, 0.5, 0.99, 0.5, [[0, 'rgba(20,24,50,0)'], [0.5, 'rgba(20,24,50,0.55)'], [1, 'rgba(14,16,36,0.95)']]); x.fillRect(W * 0.5, 0, W * 0.5, H); /* the whip darkens to ink */
    // the head: the snout's flat blade pale and glassy, the underside and gill cover ink blue-black
    path([[0.090, 0.530], [0.160, 0.520], [0.230, 0.500], [0.250, 0.560], [0.240, 0.624], [0.170, 0.606], [0.100, 0.560]]); x.fillStyle = 'rgba(14,16,40,0.88)'; x.fill();
    x.fillStyle = lin(0.02, 0.5, 0.16, 0.5, [[0, 'rgba(206,214,226,0.5)'], [1, 'rgba(206,214,226,0)']]); x.fillRect(0, 0, W * 0.17, H);
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(30,30,60,0.6)'; x.beginPath(); x.arc(...P(0.040 + i * 0.013, 0.512 - i * 0.004), 1.4, 0, 7); x.fill(); }
    strokeQ(K, [0.236, 0.424], [0.262, 0.520], [0.240, 0.622], 'rgba(220,216,230,0.4)', 1.6); });
  fishEye(K, 0.150, 0.484, 13, '#b8bcc8', '#0a0a12', { pupil: 0.6 });
  jaws(K, [0.092, 0.540], [0.100, 0.556], [0.160, 0.572], { bend: 0.002, w: 2.8, lean: 0.0006, bone: 'rgba(30,30,56,0.97)', bone2: 'rgba(60,60,90,0.97)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.6, eye: [0.150, 0.484], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.8 });
}
PAINTED[459] = { paint: paintHalosaur, swim: 'eel', pec: [0.262, 0.540, [0.5, 0.5, 0.58]] };

//   Deep-sea Spiny Eel (330, Notacanthus chemnitzii, held up fresh): a thick pale fish, flattened side to side. A round
//   blunt nose overhangs a small mouth set underneath; the eye pale blue-white with a dark pupil; skin pale grey-rose,
//   freckled rust; along the back no fin but a row of short separate spines, each leaning back; the belly fin a long low
//   fringe; the tail a point
function paintSpinyEel() {
  const K = canvasKit(330, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.470], [0.044, 0.400], [0.100, 0.340], [0.220, 0.310], [0.420, 0.330], [0.660, 0.400], [0.860, 0.470], [0.985, 0.510, 1],
    [0.860, 0.540], [0.660, 0.610], [0.420, 0.670], [0.220, 0.680], [0.110, 0.640], [0.050, 0.560]];
  for (let i = 0; i < 11; i++) { const u = 0.300 + i * 0.052, v = edgeAt(BODY, u, -1) + 0.006; needle(K, u, v, 0.016, -0.046 + i * 0.002, 0.0034, 'rgba(120,110,112,0.95)'); needle(K, u + 0.002, v, 0.012, -0.036 + i * 0.002, 0.0012, 'rgba(226,220,220,0.6)'); }
  fringe(K, [[0.360, 0.676], [0.660, 0.608], [0.860, 0.538], [0.980, 0.512]], (k) => -0.075 * (1 - k * 0.8), { col: [140, 124, 130], n: 150, a: 0.75, web: 0.3, lean: 0.016 });
  fill(BODY, lin(0.4, 0.31, 0.4, 0.68, [[0, '#6e6468'], [0.25, '#b0a4a6'], [0.6, '#d0c6c4'], [0.9, '#beb2b0'], [1, '#857a7a']]));
  inside(BODY, () => {
    for (let r = 0; r < 14; r++) for (let i = 0; i < 80; i++) { const u = 0.16 + i * 0.0102 + (r % 2) * 0.005, v = 0.325 + r * 0.026 + (u - 0.16) * 0.13 * (1 - r / 6.5); if (rnd() < 0.25) continue; x.strokeStyle = `rgba(90,78,84,${(0.10 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 0.9; x.beginPath(); x.ellipse(...P(u, v), 5, 5, 0, -1.2, 1.2); x.stroke(); }
    for (let i = 0; i < 260; i++) { const u = 0.04 + rnd() * 0.9, v = 0.32 + rnd() * 0.36, r = 0.8 + rnd() * 2.6; x.fillStyle = `rgba(${150 + (rnd() * 30 | 0)},70,50,${(0.12 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 40; i++) { const u = 0.1 + rnd() * 0.8, v = 0.34 + rnd() * 0.3, r = 8 + rnd() * 22; x.fillStyle = `rgba(60,50,60,${(0.03 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    const GILL = [[0.176, 0.400], [0.220, 0.410], [0.236, 0.520], [0.214, 0.640], [0.174, 0.624], [0.186, 0.520]]; path(GILL); x.fillStyle = 'rgba(70,60,76,0.5)'; x.fill(); strokeQ(K, [0.222, 0.412], [0.246, 0.520], [0.216, 0.638], 'rgba(30,24,34,0.7)', 2.2);
    x.fillStyle = rad(0.07, 0.42, 0.07, [[0, 'rgba(244,238,236,0.35)'], [1, 'rgba(244,238,236,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = '#1a1418'; x.beginPath(); x.ellipse(...P(0.048, 0.450), 3.5, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.112, 0.430, 19, '#cfdcea', '#1a1820', { pupil: 0.46 });
  jaws(K, [0.046, 0.552], [0.056, 0.572], [0.118, 0.566], { bend: 0.002, w: 3, lean: 0.0006, bone: 'rgba(120,104,108,0.97)', bone2: 'rgba(150,134,136,0.97)', teeth: [...Array(8)].map((_, i) => [0, 0.1 + i * 0.1, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.007, thick: 0.4, eye: [0.112, 0.430], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.75 });
}
PAINTED[330] = { paint: paintSpinyEel, swim: 'eel', pec: [0.250, 0.540, [0.6, 0.54, 0.56]] };

// (7.18.5) The cusk-eels and the vent fish, each painted alone from its photograph or museum drawing (iNaturalist). All
// taper to a point with the fins running round it; what tells them apart is the head.
//   Rattail Cusk (489, Bassozetus compressus, a museum drawing): a deep flat-sided head with a big mouth under a blunt
//   snout, a small eye, a long pectoral fin; dark grey-brown in fine scales; the body one long wedge to a hair's point
function paintRattailCusk() {
  const K = canvasKit(489, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.480], [0.044, 0.400], [0.100, 0.330], [0.200, 0.300], [0.330, 0.320], [0.600, 0.400], [0.850, 0.470], [0.985, 0.506, 1],
    [0.850, 0.530], [0.600, 0.580], [0.330, 0.650], [0.200, 0.672], [0.110, 0.650], [0.050, 0.590]];
  fringe(K, [[0.250, 0.304], [0.600, 0.402], [0.850, 0.472], [0.980, 0.505]], (k) => 0.070 * (1 - k * 0.85), { col: [36, 32, 30], n: 170, a: 0.9, web: 0.5, lean: 0.016 });
  fringe(K, [[0.330, 0.648], [0.600, 0.578], [0.850, 0.528], [0.980, 0.507]], (k) => -0.070 * (1 - k * 0.85), { col: [36, 32, 30], n: 150, a: 0.9, web: 0.5, lean: 0.016 });
  fill(BODY, lin(0.4, 0.30, 0.4, 0.67, [[0, '#14110f'], [0.3, '#3a322c'], [0.6, '#4c4239'], [1, '#1c1815']]));
  inside(BODY, () => {
    for (let r = 0; r < 18; r++) for (let i = 0; i < 90; i++) { const u = 0.21 + i * 0.0088 + (r % 2) * 0.0044, v = 0.315 + r * 0.020 + (u - 0.21) * 0.25 * (1 - r / 8.5); if (rnd() < 0.2) continue; const b = rnd() * 30 | 0; x.strokeStyle = `rgba(${120 + b},${106 + b},${92 + b},${(0.10 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 0.9; x.beginPath(); x.ellipse(...P(u, v), 4.2, 4, 0, -1.2, 1.2); x.stroke(); }
    for (let i = 0; i < 50; i++) { const u = 0.1 + rnd() * 0.8, v = 0.32 + rnd() * 0.32, r = 8 + rnd() * 22; x.fillStyle = `rgba(6,5,4,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // the head: bare bone ridges under thin skin, pores along the cheek, a big gill cover with a soft flap
    x.fillStyle = lin(0.02, 0.5, 0.24, 0.5, [[0, 'rgba(14,11,10,0.7)'], [1, 'rgba(14,11,10,0)']]); x.fillRect(0, 0, W * 0.24, H);
    strokeQ(K, [0.060, 0.400], [0.130, 0.350], [0.210, 0.330], 'rgba(150,134,116,0.22)', 2); strokeQ(K, [0.110, 0.520], [0.160, 0.500], [0.214, 0.520], 'rgba(150,134,116,0.2)', 1.8);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,0.7)'; x.beginPath(); x.arc(...P(0.070 + i * 0.016, 0.530 + Math.sin(i * 1.3) * 0.006), 1.8, 0, 7); x.fill(); }
    strokeQ(K, [0.222, 0.320], [0.262, 0.480], [0.222, 0.656], 'rgba(8,6,5,0.8)', 2.6); strokeQ(K, [0.228, 0.330], [0.268, 0.480], [0.228, 0.646], 'rgba(170,150,130,0.25)', 1.4);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.046, 0.440), 4, 3, 0, 0, 7); x.fill(); });
  rayFin(K, [0.236, 0.480], [0.240, 0.540], [0.400, 0.440], [0.380, 0.640], 12, { len: (k) => 0.7 + 0.3 * Math.sin(k * 3.14), w: 1.4, col: [150, 136, 120], web: 0.2 });
  fishEye(K, 0.110, 0.420, 12, '#6e665e', '#040404', { pupil: 0.6 });
  jaws(K, [0.036, 0.520], [0.050, 0.580], [0.190, 0.590], { bend: 0.010, w: 4, lean: 0.001, bone: 'rgba(70,60,52,0.97)', bone2: 'rgba(96,84,72,0.97)', teeth: [...Array(20)].map((_, i) => [i % 2, 0.05 + i * 0.045, 0.007, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.4, eye: [0.110, 0.420], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.7 });
}
PAINTED[489] = { paint: paintRattailCusk, swim: 'eel', pec: null };

//   Bony-eared Assfish (539, Acanthonus armatus, seen from a submersible): a tadpole. A huge soft swollen head, pale
//   blue-grey and almost clear at its edges, with a tiny eye and a spine on the gill cover and on the snout (its name);
//   behind it a thin dark body that seems too small for it
function paintAssfish() {
  const K = canvasKit(539, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500], [0.050, 0.380], [0.110, 0.280], [0.220, 0.250], [0.320, 0.290], [0.400, 0.400], [0.560, 0.440], [0.800, 0.480], [0.985, 0.506, 1],
    [0.800, 0.530], [0.560, 0.560], [0.400, 0.600], [0.320, 0.700], [0.220, 0.740], [0.110, 0.710], [0.054, 0.620]];
  const HEAD = [[0.040, 0.500], [0.050, 0.380], [0.110, 0.280], [0.220, 0.250], [0.320, 0.290], [0.390, 0.400], [0.400, 0.500], [0.390, 0.600], [0.320, 0.700], [0.220, 0.740], [0.110, 0.710], [0.054, 0.620]];
  fringe(K, [[0.420, 0.410], [0.560, 0.442], [0.800, 0.482], [0.980, 0.505]], (k) => 0.055 * (1 - k * 0.8), { col: [40, 46, 60], n: 150, a: 0.85, web: 0.4, lean: 0.014 });
  fringe(K, [[0.420, 0.592], [0.560, 0.558], [0.800, 0.528], [0.980, 0.507]], (k) => -0.055 * (1 - k * 0.8), { col: [40, 46, 60], n: 150, a: 0.85, web: 0.4, lean: 0.014 });
  needle(K, 0.330, 0.330, 0.050, -0.070, 0.006, 'rgba(206,220,232,0.9)'); needle(K, 0.060, 0.400, -0.040, -0.030, 0.005, 'rgba(206,220,232,0.85)');
  fill(BODY, lin(0.4, 0.44, 0.4, 0.56, [[0, '#0e1016'], [0.5, '#232834'], [1, '#0c0e12']]));
  inside(BODY, () => {
    for (let i = 0; i < 34; i++) { const u = 0.42 + i * 0.016; x.strokeStyle = 'rgba(110,124,150,0.16)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.012, 0.44)); x.lineTo(...P(u, 0.5)); x.lineTo(...P(u + 0.012, 0.56)); x.stroke(); }
    // the head: soft and swollen; thinned at its rim so the water shows; mottled blue-grey jelly, veins, the skull dim inside
    x.save(); x.globalCompositeOperation = 'destination-out'; path(HEAD); x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 34; x.stroke(); x.restore();
    path(HEAD); x.fillStyle = rad(0.21, 0.48, 0.24, [[0, '#7088a4'], [0.5, '#56708e'], [0.85, '#3c5270'], [1, '#2a3a52']]); x.globalAlpha = 0.9; x.fill(); x.globalAlpha = 1;
    inside(HEAD, () => {
      for (let i = 0; i < 70; i++) { const u = 0.05 + rnd() * 0.34, v = 0.27 + rnd() * 0.46, r = 6 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(206,226,244,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(20,30,50,${(0.04 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r, r * 0.7, rnd() * 3, 0, 7); x.fill(); }
      x.fillStyle = rad(0.23, 0.46, 0.11, [[0, 'rgba(14,20,34,0.55)'], [1, 'rgba(14,20,34,0)']]); x.fillRect(0, 0, W, H); /* the skull's shadow */
      for (let i = 0; i < 7; i++) { let u = 0.12 + rnd() * 0.2, v = 0.30 + rnd() * 0.1; for (let k = 0; k < 6; k++) { const u2 = u + (rnd() - 0.5) * 0.05, v2 = v + 0.03 + rnd() * 0.04; x.strokeStyle = `rgba(30,44,80,${(0.3 - k * 0.04).toFixed(3)})`; x.lineWidth = 1.8 - k * 0.2; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); u = u2; v = v2; } }
      x.strokeStyle = 'rgba(226,240,250,0.32)'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.090, 0.340)); x.quadraticCurveTo(...P(0.160, 0.275), ...P(0.260, 0.285)); x.stroke();
      for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(10,16,30,0.6)'; x.beginPath(); x.arc(...P(0.070 + i * 0.022, 0.590 + Math.sin(i) * 0.012), 2.2, 0, 7); x.fill(); } });
    strokeQ(K, [0.330, 0.330], [0.370, 0.500], [0.330, 0.690], 'rgba(20,30,50,0.6)', 2.4);
    x.fillStyle = '#04060a'; x.beginPath(); x.ellipse(...P(0.060, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.130, 0.430, 8, '#4c5c74', '#03050a', { pupil: 0.66 });
  jaws(K, [0.046, 0.560], [0.058, 0.620], [0.200, 0.640], { bend: 0.008, w: 3.6, lean: 0.001, bone: 'rgba(60,80,110,0.97)', bone2: 'rgba(90,112,140,0.97)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.06, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.080, zedge: 0.008, thick: 0.8, eye: [0.130, 0.430], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[539] = { paint: paintAssfish, swim: 'eel', pec: [0.390, 0.540, [0.3, 0.36, 0.46]] };

//   Faceless Cusk (540, Typhlonus nasus, a museum drawing): it has no face to see. The head is a smooth swollen dome with
//   no eye at all (they lie deep under the skin), two nostril pits, and the mouth out of sight underneath; big loose
//   scales in pale net pattern on a grey-brown body; a round dark pectoral fin
function paintFaceless() {
  const K = canvasKit(540, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500], [0.036, 0.400], [0.080, 0.310], [0.170, 0.270], [0.300, 0.290], [0.520, 0.360], [0.800, 0.450], [0.985, 0.510, 1],
    [0.800, 0.550], [0.520, 0.640], [0.300, 0.700], [0.180, 0.700], [0.110, 0.670], [0.060, 0.640], [0.040, 0.590]];
  fringe(K, [[0.300, 0.292], [0.520, 0.362], [0.800, 0.452], [0.980, 0.509]], (k) => 0.060 * (1 - k * 0.8), { col: [70, 62, 56], n: 160, a: 0.85, web: 0.4, lean: 0.016 });
  fringe(K, [[0.340, 0.690], [0.520, 0.638], [0.800, 0.548], [0.980, 0.511]], (k) => -0.060 * (1 - k * 0.8), { col: [70, 62, 56], n: 150, a: 0.85, web: 0.4, lean: 0.016 });
  fill(BODY, lin(0.4, 0.27, 0.4, 0.70, [[0, '#4c443e'], [0.3, '#8a8078'], [0.6, '#a69c92'], [1, '#5c544c']]));
  inside(BODY, () => {
    for (let r = 0; r < 12; r++) for (let i = 0; i < 40; i++) { const u = 0.26 + i * 0.0185 + (r % 2) * 0.0092 + (rnd() - 0.5) * 0.003, v = 0.300 + r * 0.034 + (u - 0.26) * 0.22 * (1 - r / 5.5) + (rnd() - 0.5) * 0.004; const [cx, cy] = P(u, v); x.strokeStyle = `rgba(40,34,30,${(0.3 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.3; x.beginPath(); x.ellipse(cx, cy, 10, 8, 0, -1.25, 1.25); x.stroke(); if (rnd() < 0.35) { x.fillStyle = `rgba(230,222,210,${(0.06 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 3, cy, 6, 5, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.7, v = 0.3 + rnd() * 0.36, r = 8 + rnd() * 22; x.fillStyle = `rgba(30,24,20,${(0.04 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // the dome: smooth pale skin, wrinkled where it folds under; nothing where an eye would be but a faint grey bruise
    const DOME = [[0.030, 0.500], [0.036, 0.400], [0.080, 0.310], [0.170, 0.270], [0.250, 0.290], [0.262, 0.480], [0.230, 0.690], [0.110, 0.670], [0.060, 0.640], [0.040, 0.590]];
    path(DOME); x.fillStyle = rad(0.13, 0.42, 0.2, [[0, '#c6beb4'], [0.6, '#a0968c'], [1, '#70675f']]); x.fill();
    inside(DOME, () => { x.fillStyle = rad(0.120, 0.420, 0.03, [[0, 'rgba(60,62,76,0.30)'], [1, 'rgba(60,62,76,0)']]); x.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) strokeQ(K, [0.040 + i * 0.006, 0.560 + i * 0.012], [0.100, 0.600 + i * 0.012], [0.200, 0.640 + i * 0.006], 'rgba(50,42,38,0.22)', 1.2);
      for (let i = 0; i < 30; i++) { const u = 0.04 + rnd() * 0.2, v = 0.3 + rnd() * 0.3, r = 6 + rnd() * 18; x.fillStyle = rnd() < 0.5 ? `rgba(240,234,224,${(0.04 + rnd() * 0.08).toFixed(3)})` : `rgba(60,50,46,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r, r * 0.7, rnd() * 3, 0, 7); x.fill(); }
      for (const [u, v] of [[0.050, 0.440], [0.066, 0.470]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(240,234,224,0.5)'; x.beginPath(); x.ellipse(cx, cy, 7, 6, 0, 0, 7); x.fill(); x.fillStyle = '#0e0b0a'; x.beginPath(); x.ellipse(cx, cy, 4, 3.2, 0, 0, 7); x.fill(); } });
    strokeQ(K, [0.250, 0.292], [0.290, 0.480], [0.232, 0.690], 'rgba(30,24,20,0.7)', 2.4);
    // the mouth, underneath: only its corner shows, a short dark curve below the dome
    strokeQ(K, [0.060, 0.640], [0.120, 0.668], [0.180, 0.652], 'rgba(20,14,12,0.8)', 3); strokeQ(K, [0.064, 0.634], [0.120, 0.660], [0.176, 0.646], 'rgba(226,214,200,0.35)', 1.4); });
  { const { x: c2, P: Q } = K; c2.fillStyle = 'rgba(40,34,32,0.85)'; c2.beginPath(); c2.ellipse(...Q(0.330, 0.520), 46, 34, 0.5, 0, 7); c2.fill(); for (let i = 0; i < 11; i++) { c2.strokeStyle = 'rgba(150,136,124,0.4)'; c2.lineWidth = 1.1; c2.beginPath(); c2.moveTo(...Q(0.292, 0.500)); c2.lineTo(...Q(0.350 + Math.cos(i * 0.3 - 1.2) * 0.03, 0.520 + Math.sin(i * 0.3 - 1.2) * 0.08)); c2.stroke(); } }
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.007, thick: 0.6, scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.7 });
}
PAINTED[540] = { paint: paintFaceless, swim: 'eel', pec: null };

//   Giant Cusk-eel (541, Spectrunculus grandis, alive on the sea floor): a big pale ghost: bluish white all over, smooth;
//   a blunt rounded head with a small dark eye in a pale ring, a mouth low down, and under the chin two thin white
//   feelers (its pelvic fins) pointing forward and down; low fins round a blunt tail
function paintGiantCusk() {
  const K = canvasKit(541, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.040, 0.410], [0.090, 0.340], [0.200, 0.310], [0.400, 0.330], [0.660, 0.390], [0.880, 0.450], [0.975, 0.500],
    [0.880, 0.560], [0.660, 0.620], [0.400, 0.670], [0.200, 0.680], [0.100, 0.650], [0.046, 0.580]];
  fringe(K, [[0.280, 0.314], [0.660, 0.392], [0.880, 0.452], [0.972, 0.498]], (k) => 0.050 * (1 - k * 0.5), { col: [150, 164, 180], n: 170, a: 0.7, web: 0.3, lean: 0.016 });
  fringe(K, [[0.380, 0.672], [0.660, 0.618], [0.880, 0.558], [0.972, 0.502]], (k) => -0.050 * (1 - k * 0.5), { col: [150, 164, 180], n: 150, a: 0.7, web: 0.3, lean: 0.016 });
  strokeQ(K, [0.170, 0.670], [0.150, 0.760], [0.100, 0.820], 'rgba(226,234,240,0.85)', 2); strokeQ(K, [0.176, 0.672], [0.170, 0.770], [0.140, 0.840], 'rgba(226,234,240,0.75)', 1.6);
  fill(BODY, lin(0.4, 0.31, 0.4, 0.68, [[0, '#6c7c8c'], [0.3, '#aebccc'], [0.6, '#cdd8e2'], [1, '#8494a4']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.06 + rnd() * 0.88, v = 0.33 + rnd() * 0.34, r = 6 + rnd() * 24; x.fillStyle = rnd() < 0.5 ? `rgba(60,76,96,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(244,248,250,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 70; i++) { const u = 0.24 + i * 0.0102; x.fillStyle = 'rgba(70,86,106,0.4)'; x.beginPath(); x.arc(...P(u, 0.470 + (u - 0.24) * 0.03 + Math.sin(i * 1.3) * 0.002), 1.2, 0, 7); x.fill(); }
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(244,248,250,0.5)'; x.beginPath(); x.arc(...P(0.3 + rnd() * 0.6, 0.36 + rnd() * 0.26), 1.5 + rnd() * 2, 0, 7); x.fill(); } /* pale scars */
    strokeQ(K, [0.210, 0.330], [0.246, 0.490], [0.210, 0.660], 'rgba(60,76,96,0.6)', 2.4); strokeQ(K, [0.160, 0.400], [0.190, 0.500], [0.170, 0.610], 'rgba(60,76,96,0.25)', 1.6);
    for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(40,54,72,0.6)'; x.beginPath(); x.arc(...P(0.056 + i * 0.016, 0.520 + Math.sin(i * 1.2) * 0.006), 1.8, 0, 7); x.fill(); }
    x.fillStyle = '#1a2430'; x.beginPath(); x.ellipse(...P(0.046, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.112, 0.440, 11, '#dfe8f0', '#0c1218', { pupil: 0.62 });
  jaws(K, [0.036, 0.540], [0.048, 0.580], [0.150, 0.596], { bend: 0.004, w: 3.4, lean: 0.001, bone: 'rgba(110,126,144,0.97)', bone2: 'rgba(150,166,184,0.97)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.75, eye: [0.112, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85 });
}
PAINTED[541] = { paint: paintGiantCusk, swim: 'eel', pec: [0.250, 0.540, [0.7, 0.76, 0.82]] };

//   Abyssal Cusk-eel (332, Abyssobrotula galatheae, the museum's specimen on black): the deepest fish known. Straw-pale and
//   half clear; the flesh in long clean bands along the body with the muscle seams ruled across them; a big soft head
//   with loose skin and a speck of an eye; long thread feelers under the throat; fine pale fringes of fin
function paintAbyssalCusk() {
  const K = canvasKit(332, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.480], [0.040, 0.390], [0.090, 0.320], [0.180, 0.290], [0.300, 0.310], [0.540, 0.390], [0.820, 0.470], [0.985, 0.510, 1],
    [0.820, 0.540], [0.540, 0.600], [0.300, 0.660], [0.190, 0.680], [0.100, 0.660], [0.046, 0.590]];
  fringe(K, [[0.240, 0.296], [0.540, 0.392], [0.820, 0.472], [0.980, 0.509]], (k) => 0.060 * (1 - k * 0.8), { col: [226, 206, 160], n: 190, a: 0.6, lean: 0.016 });
  fringe(K, [[0.300, 0.658], [0.540, 0.598], [0.820, 0.538], [0.980, 0.511]], (k) => -0.060 * (1 - k * 0.8), { col: [226, 206, 160], n: 170, a: 0.6, lean: 0.016 });
  for (const [c, d] of [[[0.150, 0.800], [0.090, 0.900]], [[0.170, 0.810], [0.130, 0.930]], [[0.200, 0.790], [0.210, 0.900]]]) strokeQ(K, [0.190, 0.676], c, d, 'rgba(236,220,180,0.75)', 1.4);
  fill(BODY, lin(0.4, 0.29, 0.4, 0.68, [[0, '#8a7448'], [0.3, '#c6ae78'], [0.6, '#dcc894'], [1, '#9a8458']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, 0, W, H); x.restore(); /* half clear all over */
    for (let b = 0; b < 4; b++) { const v0 = 0.36 + b * 0.075; x.strokeStyle = 'rgba(120,92,50,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.25, v0)); x.quadraticCurveTo(...P(0.55, v0 + 0.07 - b * 0.02), ...P(0.97, 0.508)); x.stroke(); x.strokeStyle = 'rgba(250,240,214,0.3)'; x.lineWidth = 5; x.beginPath(); x.moveTo(...P(0.25, v0 + 0.03)); x.quadraticCurveTo(...P(0.55, v0 + 0.09 - b * 0.02), ...P(0.97, 0.510)); x.stroke(); }
    for (let i = 0; i < 64; i++) { const u = 0.26 + i * 0.011; x.strokeStyle = `rgba(110,84,46,${(0.14 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.30)); x.lineTo(...P(u, 0.50)); x.lineTo(...P(u + 0.008, 0.68)); x.stroke(); }
    x.fillStyle = rad(0.30, 0.56, 0.08, [[0, 'rgba(70,40,30,0.5)'], [1, 'rgba(70,40,30,0)']]); x.fillRect(0, 0, W, H); /* the gut */
    // the head: loose pale skin in folds, bone showing through as darker struts
    x.fillStyle = lin(0.02, 0.5, 0.25, 0.5, [[0, 'rgba(236,222,186,0.5)'], [1, 'rgba(236,222,186,0)']]); x.fillRect(0, 0, W * 0.25, H);
    for (let i = 0; i < 8; i++) strokeQ(K, [0.060 + i * 0.012, 0.360 + i * 0.03], [0.130, 0.380 + i * 0.036], [0.214, 0.350 + i * 0.04], 'rgba(120,92,56,0.3)', 1.3);
    strokeQ(K, [0.220, 0.310], [0.262, 0.480], [0.214, 0.670], 'rgba(96,70,40,0.7)', 2.4);
    x.fillStyle = '#2a1c10'; x.beginPath(); x.ellipse(...P(0.046, 0.440), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.104, 0.420, 5, '#6c5a3c', '#0a0806', { pupil: 0.7 });
  jaws(K, [0.036, 0.520], [0.050, 0.580], [0.170, 0.600], { bend: 0.008, w: 3.4, lean: 0.001, bone: 'rgba(150,124,80,0.97)', bone2: 'rgba(190,166,116,0.97)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.06, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.5, eye: [0.104, 0.420], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.75 });
}
PAINTED[332] = { paint: paintAbyssalCusk, swim: 'eel', pec: [0.250, 0.520, [0.86, 0.78, 0.6]] };

//   Pink Vent Fish (547, Thermarces cerberus, on black): the pale eelpout of the hot vents. Flesh white with a rose flush,
//   so clear that the spine shows as a dark line through it; a broad flat head like a tadpole's, thick pale lips, a small
//   black eye, tiny pectoral fins; the body one soft ribbon with a low clear fin round its end
function paintVentFish() {
  const K = canvasKit(547, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500], [0.040, 0.420], [0.090, 0.360], [0.180, 0.340], [0.300, 0.370], [0.560, 0.410], [0.840, 0.440], [0.975, 0.490],
    [0.960, 0.550], [0.840, 0.580], [0.560, 0.610], [0.300, 0.640], [0.180, 0.660], [0.090, 0.640], [0.040, 0.580]];
  fringe(K, [[0.330, 0.374], [0.560, 0.412], [0.840, 0.442], [0.972, 0.490]], (k) => 0.040, { col: [236, 220, 224], n: 170, a: 0.5, web: 0.22, lean: 0.014 });
  fringe(K, [[0.400, 0.630], [0.560, 0.608], [0.840, 0.578], [0.960, 0.550]], (k) => -0.040, { col: [236, 220, 224], n: 150, a: 0.5, web: 0.22, lean: 0.014 });
  fill(BODY, lin(0.4, 0.34, 0.4, 0.66, [[0, '#b89a9e'], [0.3, '#e6d2d2'], [0.6, '#f2e4e0'], [1, '#c2a6a8']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(W * 0.26, 0, W, H); x.restore();
    strokeQ(K, [0.240, 0.470], [0.600, 0.500], [0.965, 0.512], 'rgba(96,50,60,0.45)', 3.4); /* the spine, through the flesh */
    for (let i = 0; i < 70; i++) { const u = 0.26 + i * 0.01; x.strokeStyle = `rgba(170,110,120,${(0.10 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.37)); x.lineTo(...P(u, 0.50)); x.lineTo(...P(u + 0.008, 0.64)); x.stroke(); }
    x.fillStyle = rad(0.34, 0.55, 0.09, [[0, 'rgba(150,60,70,0.4)'], [1, 'rgba(150,60,70,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { const u = 0.05 + rnd() * 0.9, v = 0.36 + rnd() * 0.28, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.5 ? `rgba(226,150,160,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(255,250,246,${(0.05 + rnd() * 0.1).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.210, 0.350], [0.244, 0.500], [0.210, 0.650], 'rgba(150,96,104,0.55)', 2.2);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(120,70,80,0.5)'; x.beginPath(); x.arc(...P(0.060 + i * 0.016, 0.470 - i * 0.008), 1.6, 0, 7); x.fill(); }
    x.fillStyle = '#3a2428'; x.beginPath(); x.ellipse(...P(0.046, 0.462), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.120, 0.450, 8, '#3a3438', '#060405', { pupil: 0.7 });
  jaws(K, [0.034, 0.530], [0.044, 0.566], [0.130, 0.590], { bend: 0.003, w: 6, lean: 0.001, bone: 'rgba(240,214,214,0.97)', bone2: 'rgba(226,196,198,0.97)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.008, thick: 0.7, eye: [0.120, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[547] = { paint: paintVentFish, swim: 'eel', pec: [0.240, 0.540, [0.92, 0.84, 0.84]] };

// (7.18.5) The grenadiers (rattails), each painted alone from its photograph (iNaturalist). A big head, a short trunk and a
// long tail drawn out to a point is the family; each kind has its own head, skin and colour.
// a rattail's scales: rows that follow the body down to the tail's point; each scale a dark-rimmed arc, some catching light
const ratScales = (K, o) => { const { x, P, rnd } = K, { u0, rows, n, top, bot, tip, rx, ry } = o; for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const u = u0 + i * (0.97 - u0) / n + (r % 2) * (0.97 - u0) / n / 2, k = (u - u0) / (0.97 - u0), v0 = top + (tip - top) * k, v1 = bot + (tip - bot) * k, v = v0 + (v1 - v0) * (r + 0.5) / rows, s = Math.max(0.25, 1 - k * 0.8); if (rnd() < (o.loss ?? 0.1)) continue; const [cx, cy] = P(u, v);
  x.strokeStyle = `rgba(${o.dark || '20,18,18'},${(0.25 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx, cy, rx * s, ry * s, 0, -1.25, 1.25); x.stroke();
  if (rnd() < (o.shine ?? 0.3)) { x.fillStyle = `rgba(${o.light || '236,236,230'},${(0.06 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(cx - rx * s * 0.25, cy, rx * s * 0.6, ry * s * 0.7, 0, 0, 7); x.fill(); } } };

//   Roundnose Grenadier (333, Coryphaenoides rupestris, a fresh head and shoulders on black): a round swollen snout like a
//   knuckle, a very large eye with a pale iris, big silver scales with a brown tarnish, a small mouth low under the snout,
//   a short feeler on the chin, a tall first dorsal fin with a stiff front ray
function paintGrenRound() {
  const K = canvasKit(333, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.470], [0.036, 0.400], [0.080, 0.330], [0.170, 0.290], [0.300, 0.290], [0.480, 0.350], [0.720, 0.440], [0.985, 0.510, 1],
    [0.720, 0.540], [0.480, 0.610], [0.320, 0.670], [0.200, 0.680], [0.110, 0.650], [0.056, 0.590], [0.036, 0.530]];
  rayFin(K, [0.250, 0.296], [0.330, 0.306], [0.270, 0.100], [0.420, 0.270], 10, { len: (k) => 1 - 0.6 * k, w: 1.7, col: [150, 150, 150], web: 0.24 });
  fringe(K, [[0.400, 0.330], [0.720, 0.442], [0.980, 0.509]], (k) => 0.030 * (1 - k * 0.6), { col: [120, 120, 120], n: 150, a: 0.6, lean: 0.012 });
  fringe(K, [[0.340, 0.664], [0.480, 0.608], [0.720, 0.538], [0.980, 0.511]], (k) => -0.085 * (1 - k * 0.85), { col: [60, 58, 60], n: 190, a: 0.85, web: 0.3, lean: 0.018 });
  rayFin(K, [0.280, 0.672], [0.310, 0.668], [0.300, 0.830], [0.380, 0.780], 7, { len: (k) => 1 - 0.3 * k, w: 1.4, col: [150, 150, 150], web: 0.2 });
  strokeQ(K, [0.080, 0.626], [0.070, 0.680], [0.090, 0.720], 'rgba(206,206,200,0.85)', 2.2);
  fill(BODY, lin(0.4, 0.29, 0.4, 0.68, [[0, '#3a3836'], [0.25, '#8a8884'], [0.55, '#b8b6b0'], [0.85, '#a09a90'], [1, '#5c5852']]));
  inside(BODY, () => {
    ratScales(K, { u0: 0.24, rows: 10, n: 46, top: 0.30, bot: 0.67, tip: 0.51, rx: 12, ry: 10, shine: 0.45 });
    for (let i = 0; i < 60; i++) { const u = 0.2 + rnd() * 0.7, v = 0.32 + rnd() * 0.34, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.5 ? `rgba(110,84,56,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(20,20,22,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    // the head: the knuckle of a snout pale and smooth, sensory ridges, cheek plates of silver, the gill cover's dark edge
    x.fillStyle = rad(0.075, 0.44, 0.07, [[0, 'rgba(226,224,218,0.5)'], [1, 'rgba(226,224,218,0)']]); x.fillRect(0, 0, W, H);
    for (const pts of [[[0.150, 0.540], [0.214, 0.520], [0.232, 0.600], [0.170, 0.640]], [[0.090, 0.560], [0.146, 0.546], [0.164, 0.636], [0.112, 0.630]]]) { path(pts); x.fillStyle = 'rgba(232,232,226,0.35)'; x.fill(); path(pts); x.strokeStyle = 'rgba(40,38,36,0.55)'; x.lineWidth = 1.6; x.stroke(); }
    strokeQ(K, [0.044, 0.400], [0.100, 0.330], [0.200, 0.310], 'rgba(40,38,36,0.3)', 1.6); strokeQ(K, [0.050, 0.520], [0.120, 0.540], [0.230, 0.510], 'rgba(40,38,36,0.3)', 1.6);
    strokeQ(K, [0.236, 0.300], [0.280, 0.480], [0.236, 0.670], 'rgba(20,18,18,0.8)', 3); strokeQ(K, [0.242, 0.310], [0.286, 0.480], [0.242, 0.660], 'rgba(226,224,218,0.3)', 1.4);
    x.fillStyle = '#0a0a0a'; x.beginPath(); x.ellipse(...P(0.060, 0.452), 4.5, 3.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.150, 0.420, 40, '#cfcabb', '#1a1816', { pupil: 0.5 });
  jaws(K, [0.064, 0.592], [0.076, 0.620], [0.160, 0.632], { bend: 0.003, w: 3.6, lean: 0.001, bone: 'rgba(120,116,110,0.97)', bone2: 'rgba(150,146,138,0.97)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.085, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.6, eye: [0.150, 0.420], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.85 });
}
PAINTED[333] = { paint: paintGrenRound, swim: 'eel', pec: [0.262, 0.500, [0.6, 0.6, 0.6]] };

//   Pacific Grenadier (334, Coryphaenoides acrolepis, alive over the sea floor): slate grey-blue, darker than the others. A
//   pointed snout ending in a hard pale knob, a mid-sized eye, rough scales each with a small ridge (its name: sharp
//   scale), fins blue-black, a pale belly patch behind the throat
function paintGrenPacific() {
  const K = canvasKit(334, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.020, 0.500, 1], [0.060, 0.430], [0.130, 0.350], [0.230, 0.310], [0.340, 0.320], [0.520, 0.380], [0.760, 0.460], [0.985, 0.512, 1],
    [0.760, 0.546], [0.520, 0.610], [0.340, 0.660], [0.220, 0.664], [0.120, 0.630], [0.060, 0.570], [0.030, 0.530]];
  rayFin(K, [0.290, 0.314], [0.360, 0.326], [0.320, 0.150], [0.440, 0.300], 10, { len: (k) => 1 - 0.55 * k, w: 1.7, col: [40, 48, 66], web: 0.5, ray: 0.9 });
  fringe(K, [[0.430, 0.350], [0.760, 0.462], [0.980, 0.511]], (k) => 0.036 * (1 - k * 0.6), { col: [36, 44, 62], n: 150, a: 0.85, web: 0.4, lean: 0.012 });
  fringe(K, [[0.360, 0.656], [0.520, 0.608], [0.760, 0.544], [0.980, 0.513]], (k) => -0.080 * (1 - k * 0.85), { col: [36, 44, 62], n: 190, a: 0.9, web: 0.5, lean: 0.018 });
  strokeQ(K, [0.090, 0.600], [0.086, 0.650], [0.104, 0.690], 'rgba(170,180,196,0.8)', 2);
  fill(BODY, lin(0.4, 0.31, 0.4, 0.66, [[0, '#1a2030'], [0.3, '#414c62'], [0.6, '#5a6478'], [1, '#262c3a']]));
  inside(BODY, () => {
    ratScales(K, { u0: 0.26, rows: 11, n: 52, top: 0.32, bot: 0.66, tip: 0.512, rx: 10, ry: 9, shine: 0.2, dark: '10,12,20', light: '170,186,210' });
    for (let r = 0; r < 9; r++) for (let i = 0; i < 44; i++) { const u = 0.27 + i * 0.0155, k = (u - 0.26) / 0.71, v = 0.34 + (0.512 - 0.34) * k + (0.30 * (1 - k)) * r / 9; x.strokeStyle = 'rgba(190,204,226,0.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.007, v)); x.stroke(); } /* each scale's ridge */
    x.fillStyle = rad(0.27, 0.62, 0.09, [[0, 'rgba(196,204,214,0.35)'], [1, 'rgba(196,204,214,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { const u = 0.2 + rnd() * 0.7, v = 0.33 + rnd() * 0.32, r = 6 + rnd() * 20; x.fillStyle = `rgba(8,10,18,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    // the head: bony ridges running back from the snout's knob, over the eye and along the cheek
    strokeQ(K, [0.026, 0.498], [0.120, 0.400], [0.250, 0.340], 'rgba(150,166,190,0.4)', 2.2); strokeQ(K, [0.030, 0.510], [0.130, 0.530], [0.250, 0.500], 'rgba(150,166,190,0.36)', 2.2);
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(170,186,210,0.4)'; x.beginPath(); x.arc(...P(0.04 + i * 0.008, 0.512 + i * 0.0007), 1.2, 0, 7); x.fill(); }
    strokeQ(K, [0.262, 0.320], [0.300, 0.480], [0.256, 0.656], 'rgba(8,10,18,0.85)', 3);
    { const [cx, cy] = P(0.026, 0.500); x.fillStyle = '#c6ccd2'; x.beginPath(); x.ellipse(cx + 3, cy, 7, 5, 0, 0, 7); x.fill(); }
    x.fillStyle = '#04060a'; x.beginPath(); x.ellipse(...P(0.090, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.172, 0.440, 26, '#8ea0b8', '#060810', { pupil: 0.58 });
  jaws(K, [0.076, 0.566], [0.086, 0.596], [0.190, 0.606], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(50,58,76,0.97)', bone2: 'rgba(76,86,106,0.97)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.07 + i * 0.07, 0.007, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.6, eye: [0.172, 0.440], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.7 });
}
PAINTED[334] = { paint: paintGrenPacific, swim: 'eel', pec: [0.280, 0.500, [0.2, 0.24, 0.32]] };

//   Giant Grenadier (109, Albatrossia pectoralis, alive over rocks): the big soft one. Pale grey-brown and smooth, the
//   scales small and faint; a blunt heavy head with a small dark eye; a dark seam along the middle of the side; the
//   first dorsal small and white, the pectoral and pelvic fins white blades; the long back and belly fins pale blue at
//   their edge
function paintGrenGiant() {
  const K = canvasKit(109, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.480], [0.040, 0.410], [0.090, 0.350], [0.190, 0.320], [0.340, 0.330], [0.560, 0.390], [0.800, 0.460], [0.985, 0.512, 1],
    [0.800, 0.546], [0.560, 0.610], [0.360, 0.656], [0.220, 0.660], [0.120, 0.636], [0.056, 0.580]];
  rayFin(K, [0.250, 0.322], [0.300, 0.328], [0.250, 0.200], [0.340, 0.250], 8, { len: (k) => 1 - 0.3 * k, w: 1.8, col: [232, 236, 240], web: 0.5, ray: 0.9 });
  fringe(K, [[0.340, 0.332], [0.560, 0.392], [0.800, 0.462], [0.980, 0.511]], (k) => 0.050 * (1 - k * 0.7), { col: [170, 196, 226], n: 190, a: 0.7, web: 0.3, lean: 0.016 });
  fringe(K, [[0.380, 0.652], [0.560, 0.608], [0.800, 0.544], [0.980, 0.513]], (k) => -0.080 * (1 - k * 0.85), { col: [170, 196, 226], n: 190, a: 0.75, web: 0.34, lean: 0.018 });
  rayFin(K, [0.250, 0.650], [0.280, 0.652], [0.250, 0.800], [0.320, 0.770], 6, { len: (k) => 1 - 0.3 * k, w: 1.8, col: [232, 236, 240], web: 0.5, ray: 0.9 });
  fill(BODY, lin(0.4, 0.32, 0.4, 0.66, [[0, '#5a544a'], [0.3, '#9c9484'], [0.6, '#b8b0a0'], [1, '#6e675c']]));
  inside(BODY, () => {
    ratScales(K, { u0: 0.24, rows: 16, n: 80, top: 0.33, bot: 0.655, tip: 0.512, rx: 6, ry: 5.4, shine: 0.15, dark: '60,54,46', light: '236,230,216', loss: 0.3 });
    for (let i = 0; i < 80; i++) { const u = 0.06 + rnd() * 0.86, v = 0.34 + rnd() * 0.3, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(50,44,36,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(240,234,220,${(0.03 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.240, 0.470], [0.600, 0.500], [0.975, 0.512], 'rgba(40,34,28,0.5)', 2.6);
    x.fillStyle = lin(0.4, 0.58, 0.4, 0.66, [[0, 'rgba(240,236,226,0)'], [1, 'rgba(240,236,226,0.3)']]); x.fillRect(0, 0, W * 0.6, H);
    strokeQ(K, [0.226, 0.330], [0.262, 0.490], [0.226, 0.650], 'rgba(40,34,28,0.7)', 2.6); strokeQ(K, [0.170, 0.400], [0.200, 0.500], [0.180, 0.610], 'rgba(40,34,28,0.22)', 1.6);
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(30,26,22,0.55)'; x.beginPath(); x.arc(...P(0.056 + i * 0.015, 0.530 + Math.sin(i * 1.2) * 0.006), 1.8, 0, 7); x.fill(); }
    x.fillStyle = '#14100c'; x.beginPath(); x.ellipse(...P(0.050, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.122, 0.440, 16, '#4c5868', '#06080a', { pupil: 0.66 });
  jaws(K, [0.040, 0.540], [0.052, 0.580], [0.160, 0.590], { bend: 0.005, w: 4, lean: 0.001, bone: 'rgba(110,102,90,0.97)', bone2: 'rgba(150,142,128,0.97)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.06, 0.007, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.7, eye: [0.122, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.8 });
}
PAINTED[109] = { paint: paintGrenGiant, swim: 'eel', pec: [0.250, 0.520, [0.9, 0.92, 0.94]] };

//   Abyssal Grenadier (490, Coryphaenoides armatus, alive on a slope): brown with a living sheen: rose and violet along the
//   flank, blue on the gill cover and belly. A pointed snout, a small eye, a tall narrow first dorsal fin, pale scars and
//   spots where parasites have been; the tail a long dark blade
function paintGrenAbyssal() {
  const K = canvasKit(490, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.510, 1], [0.060, 0.450], [0.120, 0.380], [0.220, 0.330], [0.330, 0.330], [0.500, 0.390], [0.760, 0.470], [0.985, 0.514, 1],
    [0.760, 0.550], [0.500, 0.620], [0.330, 0.672], [0.210, 0.672], [0.120, 0.640], [0.060, 0.580], [0.032, 0.540]];
  rayFin(K, [0.286, 0.330], [0.330, 0.336], [0.300, 0.120], [0.390, 0.300], 8, { len: (k) => 1 - 0.6 * k, w: 1.7, col: [120, 110, 120], web: 0.3 });
  fringe(K, [[0.420, 0.362], [0.760, 0.472], [0.980, 0.513]], (k) => 0.034 * (1 - k * 0.6), { col: [50, 40, 48], n: 150, a: 0.85, web: 0.4, lean: 0.012 });
  fringe(K, [[0.350, 0.666], [0.500, 0.618], [0.760, 0.548], [0.980, 0.515]], (k) => -0.090 * (1 - k * 0.85), { col: [50, 40, 48], n: 190, a: 0.9, web: 0.45, lean: 0.018 });
  strokeQ(K, [0.086, 0.612], [0.078, 0.670], [0.096, 0.710], 'rgba(196,176,170,0.8)', 2);
  fill(BODY, lin(0.4, 0.33, 0.4, 0.67, [[0, '#2a1f1c'], [0.3, '#5e4a40'], [0.6, '#7a6254'], [1, '#34272a']]));
  inside(BODY, () => {
    ratScales(K, { u0: 0.25, rows: 11, n: 54, top: 0.335, bot: 0.668, tip: 0.514, rx: 10, ry: 8.5, shine: 0.25, dark: '26,16,16', light: '236,200,200' });
    // the sheen: rose and violet in a long band on the flank, blue low down and on the gill cover
    x.fillStyle = lin(0.3, 0.40, 0.3, 0.56, [[0, 'rgba(226,130,150,0)'], [0.4, 'rgba(226,130,150,0.24)'], [0.7, 'rgba(160,120,220,0.22)'], [1, 'rgba(160,120,220,0)']]); x.fillRect(W * 0.26, 0, W * 0.6, H);
    x.fillStyle = lin(0.3, 0.57, 0.3, 0.67, [[0, 'rgba(90,150,230,0)'], [1, 'rgba(90,150,230,0.24)']]); x.fillRect(W * 0.1, 0, W * 0.5, H);
    for (let i = 0; i < 60; i++) { const u = 0.2 + rnd() * 0.7, v = 0.35 + rnd() * 0.3, r = 6 + rnd() * 20; x.fillStyle = `rgba(14,8,10,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 16; i++) { const u = 0.1 + rnd() * 0.7, v = 0.36 + rnd() * 0.26, r = 1.5 + rnd() * 4; x.fillStyle = `rgba(240,230,226,${(0.4 + rnd() * 0.4).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r, r * 0.8, rnd() * 3, 0, 7); x.fill(); } /* pale scars */
    const GILL = [[0.200, 0.380], [0.250, 0.360], [0.272, 0.500], [0.250, 0.650], [0.200, 0.640], [0.214, 0.500]]; path(GILL); x.fillStyle = 'rgba(80,130,210,0.26)'; x.fill(); strokeQ(K, [0.252, 0.362], [0.286, 0.500], [0.252, 0.648], 'rgba(14,8,10,0.85)', 3);
    strokeQ(K, [0.030, 0.508], [0.110, 0.420], [0.230, 0.350], 'rgba(196,160,150,0.3)', 2); strokeQ(K, [0.034, 0.520], [0.120, 0.540], [0.220, 0.520], 'rgba(196,160,150,0.26)', 2);
    x.fillStyle = '#080506'; x.beginPath(); x.ellipse(...P(0.082, 0.468), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.158, 0.452, 17, '#7c8494', '#060406', { pupil: 0.62 });
  jaws(K, [0.060, 0.572], [0.070, 0.604], [0.180, 0.614], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(80,60,56,0.97)', bone2: 'rgba(110,88,80,0.97)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.06, 0.008, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.6, eye: [0.158, 0.452], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.85 });
}
PAINTED[490] = { paint: paintGrenAbyssal, swim: 'eel', pec: [0.270, 0.510, [0.36, 0.3, 0.32]] };

// (7.18.6) More deep fish, each painted alone from its photograph or museum plate (iNaturalist).
//   Mirrorbelly (535, Opisthoproctus soleatus, a museum plate): a short deep box of a fish in a few very large scales, each
//   a dark-edged shield; the eye a tall barrel standing in the top of the head under clear skin, its green lens looking
//   straight up; the snout short, pale and clear with a tiny mouth; the belly flat as a shoe sole (its name: soleatus),
//   a pale plate that carries its light
function paintMirrorbelly() {
  const K = canvasKit(535, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.600, 1], [0.090, 0.540], [0.140, 0.420], [0.210, 0.300], [0.320, 0.250], [0.520, 0.250], [0.700, 0.300], [0.800, 0.390], [0.840, 0.420, 1],
    [0.840, 0.540, 1], [0.790, 0.600], [0.740, 0.700, 1], [0.500, 0.716], [0.250, 0.716], [0.120, 0.704, 1], [0.070, 0.650]];
  const RAY = [190, 186, 160];
  rayFin(K, [0.832, 0.426], [0.832, 0.536], [0.985, 0.300], [0.985, 0.660], 18, { len: (k) => 0.7 + 0.3 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.24 });
  rayFin(K, [0.560, 0.256], [0.720, 0.316], [0.600, 0.110], [0.800, 0.230], 13, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.6, col: RAY, web: 0.24 });
  rayFin(K, [0.690, 0.700], [0.790, 0.600], [0.740, 0.820], [0.850, 0.680], 10, { len: (k) => 1 - 0.4 * k, w: 1.5, col: RAY, web: 0.22 });
  rayFin(K, [0.560, 0.710], [0.620, 0.708], [0.600, 0.860], [0.740, 0.800], 9, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.22 });
  fill(BODY, lin(0.4, 0.25, 0.4, 0.72, [[0, '#1c1a12'], [0.3, '#4c4832'], [0.6, '#6a6446'], [0.9, '#8a8464'], [1, '#b8b49a']]));
  inside(BODY, () => {
    // the big scales: shields in slanting rows, each with a dark rear edge, a paler face, a worn rim
    for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const u = 0.34 + i * 0.066 + (r % 2) * 0.033, v = 0.300 + r * 0.076 + (rnd() - 0.5) * 0.006; const [cx, cy] = P(u, v), rx = 40, ry = 30;
      x.beginPath(); x.moveTo(cx - rx, cy); x.quadraticCurveTo(cx - rx * 0.1, cy - ry * 1.2, cx + rx, cy); x.quadraticCurveTo(cx - rx * 0.1, cy + ry * 1.2, cx - rx, cy); const g = x.createLinearGradient(cx - rx, cy, cx + rx, cy); const b = rnd() * 24 | 0; g.addColorStop(0, `rgba(${126 + b},${120 + b},${86 + b},0.55)`); g.addColorStop(0.7, `rgba(${70 + b},${66 + b},${44 + b},0.35)`); g.addColorStop(1, 'rgba(10,9,6,0.7)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(8,7,5,0.8)'; x.lineWidth = 2; x.stroke();
      x.strokeStyle = 'rgba(226,220,186,0.22)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx - rx * 0.8, cy - 2); x.quadraticCurveTo(cx - rx * 0.1, cy - ry * 1.0, cx + rx * 0.7, cy - 4); x.stroke(); }
    x.fillStyle = lin(0.4, 0.25, 0.4, 0.33, [[0, 'rgba(6,5,3,0.85)'], [1, 'rgba(6,5,3,0)']]); x.fillRect(0, 0, W, H);
    // the sole: a flat pale plate along the whole belly, its scales small and bright; it carries the light
    path([[0.120, 0.704], [0.250, 0.676], [0.500, 0.672], [0.740, 0.682], [0.740, 0.720], [0.120, 0.720]]); x.fillStyle = lin(0.1, 0.67, 0.1, 0.72, [[0, '#8e8c78'], [1, '#d8d6c4']]); x.fill();
    for (let i = 0; i < 40; i++) { const u = 0.13 + i * 0.0152; x.strokeStyle = 'rgba(40,38,28,0.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, 0.676)); x.lineTo(...P(u + 0.006, 0.716)); x.stroke(); if (i % 3 === 1) glow.push([u, 0.706, 0.004, [190, 220, 236]]); }
    // the head: clear skin and pale bone: thinned so the water shows, then the barrel eye inside, the nostril, the tiny mouth
    const HEAD = [[0.050, 0.600], [0.090, 0.540], [0.140, 0.420], [0.210, 0.300], [0.300, 0.256], [0.330, 0.400], [0.320, 0.560], [0.280, 0.690], [0.120, 0.704], [0.070, 0.650]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(HEAD); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fill(); x.restore();
    path(HEAD); x.fillStyle = lin(0.05, 0.3, 0.33, 0.7, [[0, 'rgba(176,196,176,0.5)'], [0.5, 'rgba(140,160,140,0.4)'], [1, 'rgba(90,100,80,0.5)']]); x.fill();
    inside(HEAD, () => {
      for (let i = 0; i < 7; i++) strokeQ(K, [0.100 + i * 0.02, 0.560 + i * 0.012], [0.200, 0.520 + i * 0.024], [0.310, 0.540 + i * 0.02], 'rgba(40,50,40,0.3)', 1.4); /* gill bones through the skin */
      // the barrel: a dark tube standing upright, a green lens on top
      const [cx, cy] = P(0.236, 0.330), rx = 46, ry = 26, h = 150; x.save(); x.translate(cx, cy);
      const g = x.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, '#0a0c08'); g.addColorStop(0.4, '#2c3424'); g.addColorStop(0.7, '#161a12'); g.addColorStop(1, '#050604'); x.fillStyle = g; x.beginPath(); x.moveTo(-rx, 0); x.quadraticCurveTo(-rx * 1.05, h * 0.6, -rx * 0.6, h); x.quadraticCurveTo(0, h + ry * 0.7, rx * 0.6, h); x.quadraticCurveTo(rx * 1.05, h * 0.6, rx, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(150,170,130,0.14)'; x.beginPath(); x.ellipse(-rx * 0.3, h * 0.5, rx * 0.16, h * 0.4, 0, 0, 7); x.fill();
      const l = x.createRadialGradient(-rx * 0.25, -ry * 0.6, 2, 0, -ry * 0.1, rx * 1.05); l.addColorStop(0, '#e2f6c8'); l.addColorStop(0.45, '#8cc48c'); l.addColorStop(0.85, '#2e6a4e'); l.addColorStop(1, '#143426'); x.fillStyle = l; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -ry * 0.2, rx * 0.96, ry * 1.3, 0, 3.14, 6.29); x.fill();
      x.fillStyle = 'rgba(246,255,240,0.5)'; x.beginPath(); x.ellipse(-rx * 0.34, -ry * 0.8, rx * 0.24, ry * 0.2, -0.3, 0, 7); x.fill(); x.restore();
      x.strokeStyle = 'rgba(226,240,226,0.4)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.150, 0.410)); x.quadraticCurveTo(...P(0.200, 0.300), ...P(0.296, 0.262)); x.stroke(); });
    strokeQ(K, [0.300, 0.258], [0.340, 0.420], [0.284, 0.690], 'rgba(8,8,5,0.8)', 3);
    for (const [u, v, r] of [[0.092, 0.580, 6]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(220,234,220,0.5)'; x.beginPath(); x.ellipse(cx, cy, r * 1.4, r * 1.1, 0, 0, 7); x.fill(); x.fillStyle = '#0a100a'; x.beginPath(); x.ellipse(cx, cy, r * 0.8, r * 0.65, 0, 0, 7); x.fill(); }
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(0.048, 0.598)); x.quadraticCurveTo(...P(0.070, 0.606), ...P(0.092, 0.628)); x.quadraticCurveTo(...P(0.066, 0.624), ...P(0.050, 0.612)); x.closePath(); x.fill(); x.restore();
    strokeQ(K, [0.050, 0.594], [0.074, 0.600], [0.095, 0.626], '#c6d2c2', 4); strokeQ(K, [0.052, 0.616], [0.070, 0.630], [0.094, 0.632], '#a2b2a0', 4.4); });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.45, scales: [0.4, 0.2, 0.03, 0.06, 0.05], gloss: 0.8, glow });
}
PAINTED[535] = { paint: paintMirrorbelly, swim: 'row', pec: [0.360, 0.560, [0.7, 0.68, 0.56]] };

//   Glasshead Barreleye (534, Rhynchohyalus natalensis, a fresh specimen over a scale card): not a box but a slim fish.
//   The snout a long clear rose-pink cone; behind it the eye, a large barrel tipped up and forward, its lens pale blue-
//   white, in a silver socket; the body violet-blue with a rose band low on the side, in mid-sized scales; the tail pale
//   pink and nearly clear
function paintGlasshead() {
  const K = canvasKit(534, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.090, 0.450], [0.160, 0.390], [0.260, 0.340], [0.420, 0.330], [0.620, 0.370], [0.780, 0.430], [0.850, 0.440, 1],
    [0.850, 0.530, 1], [0.780, 0.550], [0.620, 0.620], [0.420, 0.660], [0.280, 0.650], [0.170, 0.600], [0.090, 0.550]];
  const PINK = [236, 190, 196];
  rayFin(K, [0.840, 0.446], [0.840, 0.526], [0.985, 0.300], [0.985, 0.690], 18, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.5, col: PINK, web: 0.26 });
  rayFin(K, [0.560, 0.360], [0.640, 0.380], [0.600, 0.230], [0.700, 0.350], 9, { len: (k) => 1 - 0.5 * k, w: 1.5, col: [150, 140, 170], web: 0.24 });
  rayFin(K, [0.640, 0.612], [0.770, 0.554], [0.670, 0.740], [0.820, 0.600], 11, { len: (k) => 1 - 0.6 * k, w: 1.4, col: PINK, web: 0.2 });
  rayFin(K, [0.480, 0.650], [0.520, 0.644], [0.520, 0.790], [0.600, 0.740], 7, { len: (k) => 1 - 0.3 * k, w: 1.4, col: PINK, web: 0.2 });
  fill(BODY, lin(0.4, 0.33, 0.4, 0.66, [[0, '#1a1630'], [0.25, '#4c3c7c'], [0.5, '#6a4c8c'], [0.72, '#b05c74'], [0.9, '#c9929a'], [1, '#6a4a5a']]));
  inside(BODY, () => {
    for (let r = 0; r < 10; r++) for (let i = 0; i < 34; i++) { const u = 0.30 + i * 0.0172 + (r % 2) * 0.0086, v = 0.350 + r * 0.031 + (u - 0.3) * 0.05; if (rnd() < 0.15) continue; const [cx, cy] = P(u, v); x.strokeStyle = `rgba(14,10,30,${(0.3 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, cy, 9.5, 8.5, 0, -1.25, 1.25); x.stroke(); if (rnd() < 0.35) { x.fillStyle = r < 5 ? `rgba(150,170,255,${(0.08 + rnd() * 0.18).toFixed(3)})` : `rgba(255,206,214,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 2, cy, 6, 5.5, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 16; i++) { const u = 0.3 + rnd() * 0.5, v = 0.36 + (u - 0.3) * 0.06 + rnd() * 0.03, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(190,196,255,${(0.10 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    x.fillStyle = lin(0.78, 0.5, 0.85, 0.5, [[0, 'rgba(236,190,196,0)'], [1, 'rgba(236,190,196,0.6)']]); x.fillRect(W * 0.78, 0, W * 0.08, H);
    // the clear snout: thinned, rose, a pale core and fine vessels; the silver cheek under the eye
    const SN = [[0.040, 0.500], [0.090, 0.450], [0.160, 0.390], [0.200, 0.370], [0.200, 0.590], [0.170, 0.600], [0.090, 0.550]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(SN); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fill(); x.restore();
    path(SN); x.fillStyle = lin(0.04, 0.5, 0.2, 0.5, [[0, 'rgba(246,170,170,0.6)'], [0.6, 'rgba(226,150,160,0.45)'], [1, 'rgba(150,110,150,0.5)']]); x.fill();
    strokeQ(K, [0.050, 0.500], [0.110, 0.480], [0.190, 0.470], 'rgba(255,236,230,0.4)', 4); for (let i = 0; i < 5; i++) strokeQ(K, [0.07 + i * 0.02, 0.48 + i * 0.006], [0.10 + i * 0.02, 0.52], [0.09 + i * 0.024, 0.56], 'rgba(150,50,70,0.3)', 1);
    const CH = [[0.200, 0.520], [0.290, 0.500], [0.320, 0.580], [0.280, 0.640], [0.210, 0.600]]; path(CH); x.fillStyle = lin(0.2, 0.5, 0.32, 0.64, [[0, 'rgba(236,244,250,0.75)'], [0.5, 'rgba(150,196,220,0.6)'], [1, 'rgba(206,214,226,0.6)']]); x.fill(); path(CH); x.strokeStyle = 'rgba(14,10,30,0.6)'; x.lineWidth = 1.6; x.stroke();
    strokeQ(K, [0.330, 0.350], [0.360, 0.500], [0.320, 0.650], 'rgba(14,10,30,0.7)', 2.4);
    // the barrel eye: tipped up and forward; a dark tube, a blue-white lens, a silver rim
    { const [cx, cy] = P(0.262, 0.410), rx = 34, ry = 22, h = 60; x.save(); x.translate(cx, cy); x.rotate(-0.5); x.fillStyle = '#0a0a16'; x.beginPath(); x.moveTo(-rx, 0); x.quadraticCurveTo(-rx, h * 0.7, -rx * 0.5, h); x.quadraticCurveTo(0, h + 10, rx * 0.5, h); x.quadraticCurveTo(rx, h * 0.7, rx, 0); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(206,220,236,0.6)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, rx + 2, ry + 2, 0, 0, 7); x.stroke(); const l = x.createRadialGradient(-rx * 0.3, -ry * 0.4, 2, 0, 0, rx); l.addColorStop(0, '#f4fbff'); l.addColorStop(0.5, '#b6d6ea'); l.addColorStop(1, '#3c6484'); x.fillStyle = l; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = '#060a14'; x.beginPath(); x.ellipse(2, 2, rx * 0.5, ry * 0.5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,0.5)'; x.beginPath(); x.ellipse(-rx * 0.4, -ry * 0.45, 6, 3.5, -0.3, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = '#1a0a14'; x.beginPath(); x.ellipse(...P(0.070, 0.488), 3, 2.4, 0, 0, 7); x.fill(); });
  jaws(K, [0.042, 0.504], [0.050, 0.520], [0.100, 0.540], { bend: 0.001, w: 2.6, lean: 0.0006, bone: 'rgba(206,150,156,0.97)', bone2: 'rgba(226,170,176,0.97)', teeth: [...Array(5)].map((_, i) => [1, 0.14 + i * 0.16, 0.004, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.55, scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.9 });
}
PAINTED[534] = { paint: paintGlasshead, swim: 'row', pec: [0.340, 0.580, [0.8, 0.66, 0.7]] };

//   Velvet Whalefish (531, Barbourisia rufa, fresh on black): bright orange-red all over, the red that is black in the deep.
//   A huge mouth, its corner far behind a tiny eye, both jaws with a file of minute teeth; skin like velvet (small
//   prickles); a pale line of pores along the side; the dorsal and anal fins set right back against a broad tail
function paintVelvetWhale() {
  const K = canvasKit(531, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.470, 1], [0.070, 0.400], [0.140, 0.340], [0.260, 0.310], [0.460, 0.320], [0.680, 0.360], [0.800, 0.410], [0.862, 0.420, 1],
    [0.862, 0.560, 1], [0.800, 0.580], [0.680, 0.640], [0.460, 0.680], [0.280, 0.690], [0.160, 0.680], [0.080, 0.640], [0.036, 0.580, 1]];
  const RED = [226, 60, 40];
  rayFin(K, [0.852, 0.426], [0.852, 0.556], [0.985, 0.300], [0.985, 0.700], 18, { len: (k) => 0.75 + 0.25 * Math.abs(k - 0.5) * 2, w: 1.7, col: RED, web: 0.5, ray: 0.9, free: 0.25 });
  rayFin(K, [0.660, 0.360], [0.800, 0.410], [0.700, 0.210], [0.860, 0.330], 14, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.6, col: RED, web: 0.45, ray: 0.9, free: 0.3 });
  rayFin(K, [0.670, 0.640], [0.800, 0.580], [0.710, 0.800], [0.860, 0.660], 13, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.6, col: RED, web: 0.45, ray: 0.9, free: 0.3 });
  rayFin(K, [0.540, 0.676], [0.580, 0.670], [0.580, 0.800], [0.650, 0.760], 6, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RED, web: 0.4, ray: 0.9 });
  fill(BODY, lin(0.4, 0.31, 0.4, 0.69, [[0, '#8a1c10'], [0.3, '#d8401e'], [0.6, '#f0603a'], [0.9, '#e04a2a'], [1, '#961f12']]));
  inside(BODY, () => {
    for (let i = 0; i < 5000; i++) { const u = 0.04 + rnd() * 0.82, v = 0.31 + rnd() * 0.38, d = rnd() < 0.5; x.fillStyle = d ? `rgba(110,14,8,${(0.10 + rnd() * 0.2).toFixed(3)})` : `rgba(255,170,130,${(0.08 + rnd() * 0.18).toFixed(3)})`; x.fillRect(u * W, v * H, 1.4, 1.4 + rnd()); } /* the velvet's prickles */
    for (let i = 0; i < 60; i++) { const u = 0.1 + rnd() * 0.74, v = 0.33 + rnd() * 0.34, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(120,16,8,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(255,190,150,${(0.04 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 44; i++) { const u = 0.30 + i * 0.0125, v = 0.455 + (u - 0.3) * 0.06; x.fillStyle = 'rgba(255,220,200,0.75)'; x.beginPath(); x.ellipse(...P(u, v + Math.sin(i * 1.4) * 0.003), 3.2, 2, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(110,14,8,0.5)'; x.beginPath(); x.arc(...P(u, v + Math.sin(i * 1.4) * 0.003), 1, 0, 7); x.fill(); }
    strokeQ(K, [0.290, 0.320], [0.330, 0.500], [0.290, 0.686], 'rgba(110,14,8,0.75)', 2.8); strokeQ(K, [0.240, 0.360], [0.270, 0.500], [0.250, 0.650], 'rgba(110,14,8,0.3)', 1.8);
    for (let i = 0; i < 9; i++) strokeQ(K, [0.120 + i * 0.014, 0.600 + i * 0.006], [0.190 + i * 0.008, 0.640 + i * 0.004], [0.280, 0.660], 'rgba(110,14,8,0.25)', 1.2);
    x.fillStyle = '#3a0804'; x.beginPath(); x.ellipse(...P(0.052, 0.440), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.110, 0.420, 8, '#3c2a26', '#0a0403', { pupil: 0.66 });
  jaws(K, [0.030, 0.474], [0.040, 0.576], [0.270, 0.600], { bend: 0.018, w: 4.4, lean: 0.001, bone: 'rgba(170,40,22,0.98)', bone2: 'rgba(200,60,36,0.98)', teeth: [...Array(44)].map((_, i) => [i % 2, 0.03 + i * 0.021, 0.006 + (i % 3) * 0.002, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.6, eye: [0.110, 0.420], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5 });
}
PAINTED[531] = { paint: paintVelvetWhale, swim: 'tail', pec: [0.320, 0.560, [0.9, 0.3, 0.2]] };

//   Red Flabby Whalefish (530, Cetostoma regani; no photograph could be fetched: painted from the published descriptions
//   and museum plates). Unlike the velvet one: a soft loose-skinned fish, dull brown-orange, darker at the fins; the head
//   a great scoop with a mouth like a whale's, eyes shrunk to dots; in place of scales a row of wide hollow pores along
//   the side, each a pit; a curtain of skin under the belly; long low dorsal and anal fins far back
function paintFlabbyWhale() {
  const K = canvasKit(530, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.440, 1], [0.060, 0.380], [0.140, 0.330], [0.300, 0.330], [0.560, 0.380], [0.780, 0.440], [0.870, 0.460, 1],
    [0.870, 0.540, 1], [0.780, 0.560], [0.560, 0.640], [0.340, 0.700], [0.200, 0.720], [0.100, 0.690], [0.040, 0.600, 1]];
  const COL = [120, 50, 30];
  rayFin(K, [0.860, 0.464], [0.860, 0.536], [0.980, 0.380], [0.980, 0.640], 14, { len: (k) => 0.7 + 0.3 * Math.abs(k - 0.5) * 2, w: 1.6, col: COL, web: 0.5, ray: 0.9 });
  rayFin(K, [0.580, 0.386], [0.840, 0.454], [0.640, 0.250], [0.900, 0.400], 26, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.5, col: COL, web: 0.5, ray: 0.9, free: 0.3 });
  rayFin(K, [0.580, 0.632], [0.840, 0.548], [0.640, 0.780], [0.900, 0.610], 26, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.5, col: COL, web: 0.5, ray: 0.9, free: 0.3 });
  fill(BODY, lin(0.4, 0.33, 0.4, 0.72, [[0, '#4a1c10'], [0.3, '#96482a'], [0.6, '#b4623a'], [1, '#5c2414']]));
  inside(BODY, () => {
    // loose skin: long soft folds running back and sagging, darker in their troughs
    for (let i = 0; i < 22; i++) { const v = 0.36 + i * 0.016 + (rnd() - 0.5) * 0.01, u = 0.2 + rnd() * 0.2; x.strokeStyle = `rgba(60,20,10,${(0.12 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.02 + rnd() * 0.03), ...P(u + 0.3 + rnd() * 0.2, v + (0.5 - v) * 0.6)); x.stroke(); }
    for (let i = 0; i < 70; i++) { const u = 0.05 + rnd() * 0.8, v = 0.34 + rnd() * 0.36, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(50,16,8,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(240,170,120,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.7, 0, 0, 7); x.fill(); }
    // the pores of the side: wide hollow pits in a row, each a dark well with a pale lip
    for (let i = 0; i < 17; i++) { const u = 0.300 + i * 0.033, v = 0.440 + (u - 0.3) * 0.11 + Math.sin(i * 1.3) * 0.004, [cx, cy] = P(u, v); x.fillStyle = 'rgba(240,190,150,0.5)'; x.beginPath(); x.ellipse(cx, cy, 9, 7, 0, 0, 7); x.fill(); x.fillStyle = '#1e0a06'; x.beginPath(); x.ellipse(cx + 0.5, cy + 0.5, 6, 4.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 8; i++) { const [cx, cy] = P(0.070 + i * 0.026, 0.400 - Math.sin(i * 0.4) * 0.03); x.fillStyle = '#1e0a06'; x.beginPath(); x.ellipse(cx, cy, 4.5, 3.4, 0, 0, 7); x.fill(); }
    path([[0.220, 0.690], [0.340, 0.660], [0.480, 0.640], [0.460, 0.680], [0.340, 0.704], [0.220, 0.724]]); x.fillStyle = 'rgba(40,12,6,0.5)'; x.fill(); /* the belly's curtain of skin */
    strokeQ(K, [0.270, 0.336], [0.310, 0.520], [0.262, 0.710], 'rgba(40,12,6,0.75)', 2.8);
    x.fillStyle = '#1a0603'; x.beginPath(); x.ellipse(...P(0.048, 0.420), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.100, 0.440, 4.5, '#3a2620', '#080302', { pupil: 0.7 });
  jaws(K, [0.030, 0.446], [0.042, 0.596], [0.250, 0.640], { bend: 0.030, w: 5, lean: 0.001, bone: 'rgba(96,38,22,0.98)', bone2: 'rgba(130,60,36,0.98)', teeth: [...Array(40)].map((_, i) => [i % 2, 0.03 + i * 0.023, 0.006 + (i % 3) * 0.002, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.7, eye: [0.100, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6 });
}
PAINTED[530] = { paint: paintFlabbyWhale, swim: 'tail', pec: [0.300, 0.580, [0.5, 0.22, 0.14]] };

//   Javelin Spookfish (533, Bathylychnops exilis, a museum drawing): a long thin pike of a fish, pale and half clear. A
//   long pointed snout; the eye large, and budding from its lower front edge a second small eye that looks down (the
//   only fish with four); dark blotches at even gaps along the back and the midline; fins small and far back
function paintJavelin() {
  const K = canvasKit(533, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.020, 0.510, 1], [0.080, 0.480], [0.150, 0.440], [0.260, 0.430], [0.500, 0.436], [0.740, 0.450], [0.880, 0.470], [0.900, 0.474, 1],
    [0.900, 0.540, 1], [0.880, 0.544], [0.740, 0.566], [0.500, 0.584], [0.260, 0.590], [0.150, 0.580], [0.080, 0.548], [0.026, 0.524, 1]];
  const RAY = [190, 196, 190];
  rayFin(K, [0.892, 0.478], [0.892, 0.536], [0.990, 0.360], [0.990, 0.660], 16, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.18 });
  rayFin(K, [0.660, 0.446], [0.740, 0.452], [0.690, 0.290], [0.800, 0.420], 11, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.18 });
  rayFin(K, [0.770, 0.562], [0.870, 0.546], [0.790, 0.700], [0.900, 0.580], 11, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.16 });
  rayFin(K, [0.640, 0.574], [0.670, 0.572], [0.670, 0.720], [0.730, 0.670], 6, { len: (k) => 1 - 0.3 * k, w: 1.3, col: RAY, web: 0.16 });
  fill(BODY, lin(0.4, 0.43, 0.4, 0.59, [[0, '#6c6c5e'], [0.3, '#b4b4a2'], [0.6, '#d0d0c0'], [1, '#8c8c7c']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(0, 0, W, H); x.restore();
    for (let i = 0; i < 64; i++) { const u = 0.22 + i * 0.0105; x.strokeStyle = `rgba(80,80,66,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.436)); x.lineTo(...P(u, 0.51)); x.lineTo(...P(u + 0.008, 0.586)); x.stroke(); }
    strokeQ(K, [0.200, 0.500], [0.550, 0.506], [0.895, 0.508], 'rgba(60,60,50,0.45)', 2);
    strokeQ(K, [0.260, 0.540], [0.450, 0.560], [0.640, 0.548], 'rgba(30,30,26,0.5)', 6); /* the gut, a dark tube low in the body */
    for (let i = 0; i < 9; i++) { const u = 0.27 + i * 0.07 + (rnd() - 0.5) * 0.012; for (const v of [0.446, 0.508]) { x.fillStyle = `rgba(30,28,24,${(0.5 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (v > 0.5 ? 0.02 : 0), v + (u - 0.27) * 0.016), 13 + rnd() * 6, 5 + rnd() * 3, 0, 0, 7); x.fill(); } }
    x.fillStyle = lin(0.02, 0.5, 0.16, 0.5, [[0, 'rgba(226,230,220,0.45)'], [1, 'rgba(226,230,220,0)']]); x.fillRect(0, 0, W * 0.16, H);
    strokeQ(K, [0.206, 0.436], [0.226, 0.510], [0.206, 0.588], 'rgba(40,40,34,0.6)', 2);
    x.fillStyle = '#16160f'; x.beginPath(); x.ellipse(...P(0.070, 0.500), 3, 2.2, 0, 0, 7); x.fill(); });
  fishEye(K, 0.172, 0.492, 19, '#aeb6b0', '#0a0a08', { pupil: 0.6 });
  fishEye(K, 0.150, 0.540, 7.5, '#aeb6b0', '#0a0a08', { pupil: 0.6 }); /* the second, downward eye */
  jaws(K, [0.022, 0.512], [0.028, 0.524], [0.110, 0.546], { bend: 0.001, w: 2.6, lean: 0.0006, bone: 'rgba(120,120,104,0.97)', bone2: 'rgba(150,150,134,0.97)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.004, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.7, eye: [0.172, 0.492], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8 });
}
PAINTED[533] = { paint: paintJavelin, swim: 'tail', pec: [0.230, 0.560, [0.7, 0.72, 0.68]] };

//   Jellynose Fish (544, Ateleopus japonicus, a specimen on black): soft and brown. The snout is a rounded knob of jelly,
//   paler and half clear, overhanging a small toothless mouth; a small eye; one tall narrow dark fin standing just behind
//   the head; a single thread from the throat; the body runs back and back into a low dark fringe and a point
function paintJellynose() {
  const K = canvasKit(544, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500], [0.036, 0.440], [0.070, 0.390], [0.140, 0.370], [0.230, 0.390], [0.420, 0.430], [0.700, 0.470], [0.985, 0.512, 1],
    [0.700, 0.550], [0.420, 0.600], [0.240, 0.630], [0.150, 0.630], [0.080, 0.610], [0.040, 0.560]];
  rayFin(K, [0.230, 0.394], [0.270, 0.402], [0.250, 0.150], [0.330, 0.330], 8, { len: (k) => 1 - 0.6 * k, w: 1.8, col: [36, 26, 24], web: 0.7, ray: 0.95 });
  fringe(K, [[0.320, 0.612], [0.420, 0.598], [0.700, 0.548], [0.980, 0.513]], (k) => -0.070 * (1 - k * 0.7), { col: [36, 26, 24], n: 190, a: 0.9, web: 0.55, lean: 0.016 });
  strokeQ(K, [0.150, 0.628], [0.180, 0.720], [0.250, 0.760], 'rgba(170,140,124,0.85)', 1.8);
  fill(BODY, lin(0.4, 0.37, 0.4, 0.63, [[0, '#3a2a24'], [0.3, '#6e5448'], [0.6, '#8a6e60'], [1, '#463430']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.1 + rnd() * 0.85, v = 0.39 + rnd() * 0.24, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(30,18,14,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(226,196,180,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 18; i++) { const v = 0.42 + i * 0.011, u = 0.25 + rnd() * 0.2; x.strokeStyle = `rgba(40,24,20,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.25, v + 0.03), ...P(u + 0.5, v + (0.512 - v) * 0.7)); x.stroke(); } /* soft folds */
    for (let i = 0; i < 60; i++) { const u = 0.24 + i * 0.012; x.fillStyle = 'rgba(226,200,186,0.4)'; x.beginPath(); x.arc(...P(u, 0.490 + (u - 0.24) * 0.03), 1.2, 0, 7); x.fill(); }
    // the jelly nose: thinned and pale, its inside faintly lobed
    const NOSE = [[0.030, 0.500], [0.036, 0.440], [0.070, 0.390], [0.130, 0.372], [0.150, 0.450], [0.130, 0.540], [0.060, 0.560]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(NOSE); x.fillStyle = 'rgba(0,0,0,0.42)'; x.fill(); x.restore();
    path(NOSE); x.fillStyle = rad(0.08, 0.46, 0.09, [[0, 'rgba(236,214,200,0.6)'], [0.7, 'rgba(190,160,146,0.45)'], [1, 'rgba(120,96,86,0.5)']]); x.fill();
    for (let i = 0; i < 5; i++) strokeQ(K, [0.044 + i * 0.016, 0.420 + i * 0.006], [0.060 + i * 0.016, 0.47], [0.050 + i * 0.018, 0.530], 'rgba(96,70,60,0.3)', 1.2);
    strokeQ(K, [0.046, 0.430], [0.080, 0.392], [0.126, 0.380], 'rgba(255,240,230,0.4)', 3);
    strokeQ(K, [0.214, 0.392], [0.240, 0.510], [0.214, 0.626], 'rgba(30,18,14,0.7)', 2.4); });
  fishEye(K, 0.168, 0.456, 10, '#8c8478', '#0a0706', { pupil: 0.6 });
  jaws(K, [0.064, 0.566], [0.074, 0.586], [0.130, 0.584], { bend: 0.001, w: 3.4, lean: 0, bone: 'rgba(150,120,108,0.97)', bone2: 'rgba(120,94,84,0.97)' });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.008, thick: 0.7, eye: [0.168, 0.456], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8 });
}
PAINTED[544] = { paint: paintJellynose, swim: 'eel', pec: [0.240, 0.540, [0.2, 0.15, 0.14]] };

//   Deep-sea Lizardfish (331, Bathysaurus ferox, a fresh head seen from above and in front): a flat wedge of a head like a
//   lizard's, wider than the body; the eyes set on top, each a dull gold disc; the mouth splits the head to behind them
//   and cannot hide its teeth: rows of thin curved needles stand outside both lips even when it is shut; brown, blotched
//   darker, the skin rough; a long round body, a tall dorsal fin, wide pectorals
function paintLizardfish() {
  const K = canvasKit(331, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.520, 1], [0.060, 0.470], [0.130, 0.420], [0.230, 0.390], [0.420, 0.390], [0.660, 0.420], [0.820, 0.450], [0.872, 0.456, 1],
    [0.872, 0.540, 1], [0.820, 0.550], [0.660, 0.590], [0.420, 0.630], [0.240, 0.640], [0.140, 0.626], [0.070, 0.590], [0.030, 0.550, 1]];
  const RAY = [110, 90, 76];
  rayFin(K, [0.862, 0.460], [0.862, 0.536], [0.985, 0.340], [0.985, 0.670], 18, { len: (k) => 0.65 + 0.35 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.34, ray: 0.9 });
  rayFin(K, [0.400, 0.392], [0.540, 0.404], [0.430, 0.200], [0.640, 0.370], 16, { len: (k) => 1 - 0.55 * k, w: 1.6, col: RAY, web: 0.3, ray: 0.9, free: 0.3 });
  rayFin(K, [0.640, 0.592], [0.780, 0.560], [0.670, 0.730], [0.830, 0.600], 13, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9 });
  rayFin(K, [0.430, 0.628], [0.470, 0.622], [0.470, 0.800], [0.560, 0.740], 8, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9 });
  fill(BODY, lin(0.4, 0.39, 0.4, 0.64, [[0, '#1e1410'], [0.3, '#4a3428'], [0.6, '#6a4c3a'], [0.9, '#8a6e58'], [1, '#4a3a2e']]));
  inside(BODY, () => {
    for (let r = 0; r < 10; r++) for (let i = 0; i < 60; i++) { const u = 0.24 + i * 0.0106 + (r % 2) * 0.0053, v = 0.400 + r * 0.024 + (u - 0.24) * 0.05; if (rnd() < 0.2) continue; x.strokeStyle = `rgba(20,12,8,${(0.2 + rnd() * 0.25).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(...P(u, v), 5.4, 5, 0, -1.2, 1.2); x.stroke(); }
    for (let i = 0; i < 26; i++) { const u = 0.14 + rnd() * 0.7, v = 0.40 + rnd() * 0.16, r = 10 + rnd() * 26; x.fillStyle = `rgba(16,9,6,${(0.14 + rnd() * 0.26).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.7, (rnd() - 0.5) * 0.5, 0, 7); x.fill(); }
    for (let i = 0; i < 700; i++) { const u = 0.03 + rnd() * 0.84, v = 0.39 + rnd() * 0.25; x.fillStyle = rnd() < 0.5 ? `rgba(10,6,4,${(0.2 + rnd() * 0.3).toFixed(3)})` : `rgba(206,170,140,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), 0.7 + rnd() * 1.2, 0, 7); x.fill(); }
    // the head: flat plates of bone under rough skin, ridges back from the snout, the gill cover's edge
    strokeQ(K, [0.030, 0.518], [0.110, 0.440], [0.220, 0.400], 'rgba(170,130,100,0.3)', 2); strokeQ(K, [0.090, 0.500], [0.150, 0.470], [0.220, 0.470], 'rgba(10,6,4,0.4)', 2);
    for (let i = 0; i < 6; i++) strokeQ(K, [0.150, 0.500 + i * 0.014], [0.190, 0.506 + i * 0.016], [0.232, 0.500 + i * 0.022], 'rgba(10,6,4,0.3)', 1.3);
    strokeQ(K, [0.236, 0.396], [0.266, 0.510], [0.236, 0.636], 'rgba(10,6,4,0.8)', 2.8);
    x.fillStyle = '#080402'; x.beginPath(); x.ellipse(...P(0.052, 0.496), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.136, 0.456, 15, '#c9a23a', '#0a0604', { pupil: 0.5 });
  // the mouth: long, nearly shut; the needles stand outside the lips on both jaws, uneven, curved back
  jaws(K, [0.026, 0.524], [0.032, 0.546], [0.210, 0.580], { bend: 0.003, w: 3.6, lean: 0.004, bone: 'rgba(60,40,30,0.98)', bone2: 'rgba(96,70,54,0.98)',
    teeth: [...Array(24)].map((_, i) => [0, 0.03 + i * 0.039, 0.016 + (i * 7 % 5) * 0.005, 0.001]).concat([...Array(24)].map((_, i) => [1, 0.03 + i * 0.039, 0.018 + (i * 5 % 4) * 0.006, 0.001])) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.75, eye: [0.136, 0.456], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.6 });
}
PAINTED[331] = { paint: paintLizardfish, swim: 'tail', pec: [0.250, 0.560, [0.4, 0.3, 0.24]] };

//   Highfin Lizardfish (492, Bathysaurus mollis, alive on the abyssal mud): the ghost of the other. Soft, flabby, bluish
//   white with no markings; the same flat head and long toothed mouth but the eye small and dark; a high sail of a dorsal
//   fin and a small soft second fin behind it; broad pale pectorals held out
function paintHighfinLizard() {
  const K = canvasKit(492, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.524, 1], [0.060, 0.480], [0.130, 0.440], [0.240, 0.410], [0.420, 0.404], [0.660, 0.440], [0.840, 0.480], [0.880, 0.488, 1],
    [0.880, 0.540, 1], [0.840, 0.548], [0.660, 0.580], [0.420, 0.620], [0.240, 0.634], [0.140, 0.620], [0.070, 0.588], [0.030, 0.552, 1]];
  const RAY = [206, 220, 236];
  rayFin(K, [0.870, 0.492], [0.870, 0.536], [0.985, 0.390], [0.985, 0.640], 16, { len: (k) => 0.65 + 0.35 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.3 });
  rayFin(K, [0.380, 0.408], [0.520, 0.416], [0.400, 0.120], [0.640, 0.380], 18, { len: (k) => 1 - 0.6 * k, w: 1.6, col: RAY, web: 0.3, free: 0.3 });
  fill([[0.690, 0.446], [0.730, 0.380], [0.770, 0.462]], 'rgba(206,220,236,0.4)');
  rayFin(K, [0.660, 0.582], [0.790, 0.556], [0.690, 0.700], [0.840, 0.590], 12, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.26 });
  rayFin(K, [0.440, 0.618], [0.480, 0.612], [0.470, 0.780], [0.570, 0.720], 8, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.3 });
  fill(BODY, lin(0.4, 0.40, 0.4, 0.634, [[0, '#7a8ea6'], [0.3, '#b8c8da'], [0.6, '#dbe4ee'], [1, '#93a4b8']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.04 + rnd() * 0.84, v = 0.41 + rnd() * 0.22, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(70,90,120,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(250,252,255,${(0.04 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 14; i++) { const v = 0.44 + i * 0.012, u = 0.26 + rnd() * 0.2; x.strokeStyle = `rgba(80,100,130,${(0.08 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.02), ...P(u + 0.42, v + (0.51 - v) * 0.6)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.26 + i * 0.0102; x.fillStyle = 'rgba(70,90,120,0.4)'; x.beginPath(); x.arc(...P(u, 0.500 + (u - 0.26) * 0.02), 1.1, 0, 7); x.fill(); }
    strokeQ(K, [0.030, 0.522], [0.110, 0.458], [0.230, 0.420], 'rgba(70,90,120,0.3)', 2); for (let i = 0; i < 5; i++) strokeQ(K, [0.150, 0.510 + i * 0.014], [0.190, 0.516 + i * 0.016], [0.236, 0.510 + i * 0.02], 'rgba(70,90,120,0.26)', 1.3);
    strokeQ(K, [0.244, 0.414], [0.272, 0.520], [0.244, 0.630], 'rgba(50,70,100,0.7)', 2.6);
    x.fillStyle = '#1a2636'; x.beginPath(); x.ellipse(...P(0.052, 0.504), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.140, 0.470, 9, '#2c3c52', '#04080e', { pupil: 0.66 });
  jaws(K, [0.026, 0.528], [0.032, 0.548], [0.214, 0.576], { bend: 0.002, w: 3.4, lean: 0.004, bone: 'rgba(120,140,166,0.98)', bone2: 'rgba(160,178,200,0.98)',
    teeth: [...Array(22)].map((_, i) => [0, 0.03 + i * 0.043, 0.012 + (i * 7 % 5) * 0.004, 0.001]).concat([...Array(22)].map((_, i) => [1, 0.03 + i * 0.043, 0.014 + (i * 5 % 4) * 0.005, 0.001])) });
  return relief(K.c, BODY, { zmax: 0.042, zedge: 0.007, thick: 0.75, eye: [0.140, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[492] = { paint: paintHighfinLizard, swim: 'tail', pec: [0.260, 0.560, [0.84, 0.88, 0.94]] };

//   Telescopefish (336, Gigantura chuni, a museum photograph): the eyes are two barrels side by side at the very front of
//   the head, pointing straight ahead like field glasses, each with a pale lens; a silver-blue skin without scales, with
//   three or four dark saddles; a mouth of needle teeth; pectoral fins fanned up above the back; and the tail's lower
//   lobe drawn out into a streamer longer than the fish
function paintTelescope() {
  const K = canvasKit(336, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.046, 0.440, 1], [0.070, 0.400], [0.130, 0.380], [0.230, 0.386], [0.340, 0.410], [0.440, 0.440], [0.500, 0.456, 1],
    [0.500, 0.500, 1], [0.440, 0.520], [0.340, 0.550], [0.230, 0.566], [0.130, 0.560], [0.070, 0.530], [0.050, 0.500, 1]];
  const RAY = [150, 170, 226];
  // the tail: a short upper lobe, the lower drawn out into the streamer
  rayFin(K, [0.494, 0.460], [0.494, 0.480], [0.600, 0.340], [0.580, 0.440], 7, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.26 });
  for (let i = 0; i < 6; i++) strokeQ(K, [0.494, 0.486 + i * 0.003], [0.700, 0.560 + i * 0.03 - i * i * 0.004], [0.985, 0.300 + i * 0.016], `rgba(150,170,226,${0.85 - i * 0.1})`, 2.2 - i * 0.25);
  rayFin(K, [0.250, 0.400], [0.310, 0.412], [0.330, 0.130], [0.470, 0.300], 14, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.2, free: 0.3 });
  rayFin(K, [0.330, 0.418], [0.430, 0.444], [0.370, 0.320], [0.480, 0.420], 10, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.2 });
  rayFin(K, [0.360, 0.544], [0.450, 0.518], [0.390, 0.640], [0.490, 0.560], 9, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.2 });
  fill(BODY, lin(0.3, 0.38, 0.3, 0.57, [[0, '#101c40'], [0.3, '#4a66b0'], [0.6, '#9cb4e0'], [0.9, '#c9d6ee'], [1, '#6a7ca8']]));
  inside(BODY, () => {
    for (let i = 0; i < 20; i++) { const u = 0.1 + rnd() * 0.38, v = 0.42 + rnd() * 0.06, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(236,244,255,${(0.14 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.2)); x.stroke(); }
    for (const [u, w] of [[0.200, 0.05], [0.300, 0.04], [0.390, 0.034], [0.460, 0.026]]) { x.fillStyle = 'rgba(6,10,30,0.8)'; path([[u - w, 0.37], [u + w, 0.38], [u + w * 0.6, 0.47 + (u - 0.2) * 0.1], [u - w * 0.5, 0.46 + (u - 0.2) * 0.1]]); x.fill(); }
    for (let i = 0; i < 30; i++) { const u = 0.1 + rnd() * 0.4, v = 0.39 + rnd() * 0.17, r = 5 + rnd() * 14; x.fillStyle = `rgba(6,10,30,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.150, 0.384], [0.170, 0.470], [0.150, 0.560], 'rgba(6,10,30,0.6)', 2.2); });
  // the barrels, pointing forward: the far one behind and above, the near one in front; each a dark tube with a pale lens at its mouth
  for (const [u, v, s] of [[0.074, 0.410, 0.8], [0.066, 0.456, 1]]) { const { x: c, P: Q } = K, [cx, cy] = Q(u, v), len = 46 * s, r = 17 * s; c.save(); c.translate(cx, cy); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#0c1230'); g.addColorStop(0.4, '#34488a'); g.addColorStop(1, '#060a1c'); c.fillStyle = g; c.beginPath(); c.moveTo(len, -r * 0.8); c.lineTo(0, -r); c.quadraticCurveTo(-r * 0.5, 0, 0, r); c.lineTo(len, r * 0.8); c.closePath(); c.fill();
    const l = c.createRadialGradient(-2, -r * 0.3, 1, 0, 0, r); l.addColorStop(0, '#f2f8ff'); l.addColorStop(0.5, '#a8c0e6'); l.addColorStop(1, '#3a5290'); c.fillStyle = l; c.beginPath(); c.ellipse(0, 0, r * 0.55, r, 0, 0, 7); c.fill(); c.fillStyle = '#04060f'; c.beginPath(); c.ellipse(1, 1, r * 0.26, r * 0.5, 0, 0, 7); c.fill(); c.restore(); }
  jaws(K, [0.050, 0.490], [0.054, 0.510], [0.150, 0.530], { bend: 0.003, w: 3, lean: 0.003, bone: 'rgba(40,56,110,0.98)', bone2: 'rgba(70,90,150,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.06 + i * 0.07, 0.012 + (i % 3) * 0.004, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.7, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[336] = { paint: paintTelescope, swim: 'tail', pec: null };

//   Sabertooth Fish (457, Coccorella atlantica, a specimen over a scale): ink blue-black with violet, a few bright scales
//   still clinging; a big head whose eyes are short barrels turned upward; the mouth wide, and from the lower jaw two
//   long sabres that stand up past the upper lip; the fins spiky, their rays free
function paintSabertooth() {
  const K = canvasKit(457, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.070, 0.420], [0.130, 0.360], [0.240, 0.330], [0.420, 0.350], [0.640, 0.400], [0.800, 0.450], [0.864, 0.460, 1],
    [0.864, 0.530, 1], [0.800, 0.540], [0.640, 0.590], [0.420, 0.640], [0.260, 0.660], [0.150, 0.650], [0.080, 0.610], [0.046, 0.560, 1]];
  const RAY = [70, 76, 150];
  rayFin(K, [0.854, 0.464], [0.854, 0.526], [0.985, 0.350], [0.985, 0.650], 16, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.3, ray: 0.9, free: 0.35 });
  rayFin(K, [0.400, 0.350], [0.540, 0.380], [0.440, 0.170], [0.640, 0.340], 13, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.24, ray: 0.9, free: 0.45 });
  rayFin(K, [0.560, 0.612], [0.790, 0.544], [0.600, 0.770], [0.840, 0.600], 22, { len: (k) => 1 - 0.55 * k, w: 1.5, col: RAY, web: 0.24, ray: 0.9, free: 0.45 });
  rayFin(K, [0.400, 0.640], [0.440, 0.634], [0.430, 0.820], [0.520, 0.770], 8, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.24, ray: 0.9, free: 0.4 });
  fill(BODY, lin(0.4, 0.33, 0.4, 0.66, [[0, '#04040e'], [0.3, '#16164a'], [0.6, '#1e1c5c'], [1, '#06061a']]));
  inside(BODY, () => {
    for (let i = 0; i < 22; i++) { const u = 0.26 + rnd() * 0.56, v = 0.37 + (u - 0.26) * 0.12 + rnd() * 0.04, l = 0.03 + rnd() * 0.1; x.strokeStyle = rnd() < 0.4 ? `rgba(190,150,255,${(0.12 + rnd() * 0.26).toFixed(3)})` : `rgba(110,130,255,${(0.10 + rnd() * 0.22).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.12)); x.stroke(); }
    for (let i = 0; i < 11; i++) { const u = 0.26 + rnd() * 0.56, v = 0.40 + rnd() * 0.2; const [cx, cy] = P(u, v); x.fillStyle = `rgba(170,180,226,${(0.2 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); x.ellipse(cx, cy, 6 + rnd() * 6, 4 + rnd() * 4, rnd() * 3, 0, 7); x.fill(); } /* the scales that remain */
    for (let i = 0; i < 40; i++) { const u = 0.3 + i * 0.013; x.strokeStyle = 'rgba(2,2,10,0.5)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.01, 0.36 + (u - 0.3) * 0.16)); x.lineTo(...P(u, 0.5)); x.lineTo(...P(u + 0.01, 0.64 - (u - 0.3) * 0.18)); x.stroke(); }
    strokeQ(K, [0.250, 0.336], [0.290, 0.500], [0.256, 0.656], 'rgba(120,130,255,0.4)', 2); for (let i = 0; i < 6; i++) strokeQ(K, [0.150, 0.500 + i * 0.016], [0.200, 0.510 + i * 0.02], [0.250, 0.500 + i * 0.026], 'rgba(120,130,255,0.2)', 1.3);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.060, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  // the upward barrel eye: a short dark tube leaning back, a pale blue lens on top
  { const { x: c, P: Q } = K, [cx, cy] = Q(0.156, 0.400); c.save(); c.translate(cx, cy); c.rotate(-0.25); c.fillStyle = '#05051a'; c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-30, 44, -14, 54); c.lineTo(14, 54); c.quadraticCurveTo(30, 44, 30, 0); c.closePath(); c.fill(); const l = c.createRadialGradient(-8, -6, 2, 0, 0, 30); l.addColorStop(0, '#eef4ff'); l.addColorStop(0.5, '#93a8e0'); l.addColorStop(1, '#27356e'); c.fillStyle = l; c.beginPath(); c.ellipse(0, 0, 30, 17, 0, 0, 7); c.fill(); c.fillStyle = '#03030c'; c.beginPath(); c.ellipse(2, 1, 15, 8, 0, 0, 7); c.fill(); c.restore(); }
  jaws(K, [0.040, 0.506], [0.050, 0.560], [0.220, 0.600], { bend: 0.010, w: 4, lean: 0.004, bone: 'rgba(30,30,90,0.98)', bone2: 'rgba(50,50,120,0.98)',
    teeth: [[0, 0.06, 0.03, 0.0013], [0, 0.18, 0.022, 0.0011], [0, 0.3, 0.026, 0.0012], [0, 0.44, 0.018, 0.001], [0, 0.6, 0.02, 0.001], [0, 0.76, 0.014, 0.001], [1, 0.05, 0.036, 0.0014], [1, 0.16, 0.110, 0.0026], [1, 0.27, 0.090, 0.0022], [1, 0.4, 0.03, 0.0012], [1, 0.54, 0.022, 0.001], [1, 0.7, 0.016, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.6, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[457] = { paint: paintSabertooth, swim: 'tail', pec: [0.270, 0.560, [0.26, 0.28, 0.6]] };

//   Crested Bigscale (485, Poromitra crassiceps, fresh from a trawl on a grid): a small black fish that is mostly head.
//   The skull is a frame of thin bony crests with hollows between them roofed by skin: ridges over the eye, along the
//   crown and round the cheek, and wide dark pores; a small eye; a steep big mouth; behind it a short body in a few big
//   loose scales, grey where they catch light
function paintBigscale() {
  const K = canvasKit(485, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.480, 1], [0.070, 0.380], [0.130, 0.290], [0.240, 0.250], [0.380, 0.270], [0.560, 0.340], [0.740, 0.420], [0.840, 0.440, 1],
    [0.840, 0.530, 1], [0.740, 0.560], [0.560, 0.640], [0.400, 0.700], [0.260, 0.720], [0.150, 0.700], [0.080, 0.630], [0.056, 0.560, 1]];
  const RAY = [90, 90, 96];
  rayFin(K, [0.830, 0.446], [0.830, 0.526], [0.985, 0.300], [0.985, 0.680], 18, { len: (k) => 0.65 + 0.35 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.24, free: 0.3 });
  rayFin(K, [0.460, 0.300], [0.640, 0.380], [0.500, 0.140], [0.720, 0.340], 14, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.22, free: 0.35 });
  rayFin(K, [0.580, 0.630], [0.740, 0.562], [0.610, 0.790], [0.800, 0.620], 11, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.22, free: 0.35 });
  rayFin(K, [0.420, 0.694], [0.460, 0.684], [0.450, 0.850], [0.540, 0.790], 7, { len: (k) => 1 - 0.3 * k, w: 1.5, col: RAY, web: 0.22 });
  fill(BODY, lin(0.4, 0.25, 0.4, 0.72, [[0, '#050506'], [0.4, '#141416'], [0.7, '#1a1a1e'], [1, '#060607']]));
  inside(BODY, () => {
    for (let r = 0; r < 8; r++) for (let i = 0; i < 12; i++) { const u = 0.40 + i * 0.040 + (r % 2) * 0.020, v = 0.300 + r * 0.050 + (u - 0.4) * 0.12 * (1 - r / 3.5) + (rnd() - 0.5) * 0.006; if (rnd() < 0.14) continue; const [cx, cy] = P(u, v), b = rnd() * 40 | 0;
      x.beginPath(); x.ellipse(cx, cy, 24, 19, 0, 0, 7); const g = x.createLinearGradient(cx - 24, cy - 10, cx + 24, cy + 10); g.addColorStop(0, `rgba(${110 + b},${110 + b},${118 + b},${(0.22 + rnd() * 0.3).toFixed(3)})`); g.addColorStop(1, 'rgba(4,4,5,0.5)'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(0,0,0,0.85)'; x.lineWidth = 1.8; x.beginPath(); x.ellipse(cx, cy, 24, 19, 0, -1.3, 1.3); x.stroke();
      for (let k = 0; k < 4; k++) { x.strokeStyle = 'rgba(190,190,200,0.10)'; x.lineWidth = 0.9; x.beginPath(); x.ellipse(cx, cy, 24 - k * 5, 19 - k * 4, 0, -1.2, 1.2); x.stroke(); } }
    // the head: black skin stretched over a frame of thin crests; between the crests, hollows; wide pores
    const crest = (a, b, c) => { strokeQ(K, a, b, c, 'rgba(0,0,0,0.9)', 5); strokeQ(K, [a[0], a[1] - 0.006], [b[0], b[1] - 0.008], [c[0], c[1] - 0.006], 'rgba(170,174,186,0.5)', 1.7); };
    crest([0.070, 0.400], [0.150, 0.280], [0.340, 0.276]); crest([0.090, 0.430], [0.180, 0.330], [0.330, 0.340]); crest([0.200, 0.330], [0.260, 0.300], [0.330, 0.300]);
    crest([0.110, 0.560], [0.220, 0.540], [0.340, 0.560]); crest([0.090, 0.620], [0.200, 0.660], [0.330, 0.640]); crest([0.330, 0.280], [0.376, 0.480], [0.330, 0.700]); crest([0.270, 0.360], [0.300, 0.480], [0.270, 0.640]);
    for (const [u, v, r] of [[0.120, 0.360, 9], [0.180, 0.310, 8], [0.250, 0.292, 7], [0.150, 0.600, 9], [0.220, 0.610, 8], [0.290, 0.600, 7], [0.300, 0.420, 8], [0.300, 0.520, 8], [0.090, 0.500, 7]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(120,124,136,0.35)'; x.beginPath(); x.ellipse(cx, cy, r * 1.4, r * 1.05, 0, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx + 1, cy + 1, r, r * 0.72, 0, 0, 7); x.fill(); }
    x.fillStyle = rad(0.20, 0.40, 0.12, [[0, 'rgba(110,116,136,0.14)'], [1, 'rgba(110,116,136,0)']]); x.fillRect(0, 0, W, H); });
  fishEye(K, 0.196, 0.440, 20, '#4c5464', '#000', { pupil: 0.66 });
  jaws(K, [0.052, 0.486], [0.060, 0.556], [0.170, 0.640], { bend: 0.012, w: 4.4, lean: 0.002, bone: 'rgba(50,52,60,0.98)', bone2: 'rgba(80,84,94,0.98)', teeth: [...Array(20)].map((_, i) => [i % 2, 0.05 + i * 0.045, 0.008 + (i % 3) * 0.002, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.066, zedge: 0.008, thick: 0.6, eye: [0.196, 0.440], scales: [0.4, 0.2, 0.03, 0.06, 0.05], gloss: 0.7 });
}
PAINTED[485] = { paint: paintBigscale, swim: 'tail', pec: [0.380, 0.600, [0.2, 0.2, 0.22]] };

//   Greater Argentine (519, Argentina silus, two fresh on a measuring board): a firm slim fish like a herring with a huge
//   eye. Rose-gold: the back olive brown, the side pink with a gold-green sheen in broad scales, the belly white; the
//   eye silver with a wide pupil, nearly as deep as the head; a small mouth at the tip of a pointed snout; a small
//   dorsal fin at mid length, a little fatty fin near the tail, a deeply forked dusky tail
function paintArgentine() {
  const K = canvasKit(519, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.510, 1], [0.070, 0.450], [0.150, 0.400], [0.300, 0.380], [0.500, 0.390], [0.700, 0.430], [0.840, 0.470], [0.876, 0.476, 1],
    [0.876, 0.540, 1], [0.840, 0.546], [0.700, 0.590], [0.500, 0.630], [0.300, 0.640], [0.160, 0.620], [0.080, 0.580], [0.036, 0.536, 1]];
  const RAY = [150, 130, 120];
  rayFin(K, [0.866, 0.480], [0.866, 0.536], [0.990, 0.330], [0.990, 0.690], 20, { len: (k) => 0.45 + 0.55 * Math.abs(k - 0.5) * 2, w: 1.6, col: [110, 96, 90], web: 0.3, ray: 0.9 });
  rayFin(K, [0.450, 0.390], [0.540, 0.396], [0.470, 0.230], [0.610, 0.360], 11, { len: (k) => 1 - 0.55 * k, w: 1.5, col: RAY, web: 0.24 });
  fill([[0.770, 0.448], [0.800, 0.400], [0.820, 0.462]], 'rgba(170,150,140,0.5)');
  rayFin(K, [0.730, 0.580], [0.820, 0.552], [0.750, 0.690], [0.850, 0.590], 11, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.22 });
  rayFin(K, [0.520, 0.626], [0.560, 0.620], [0.550, 0.760], [0.630, 0.710], 8, { len: (k) => 1 - 0.3 * k, w: 1.4, col: RAY, web: 0.22 });
  fill(BODY, lin(0.4, 0.38, 0.4, 0.64, [[0, '#4a4030'], [0.14, '#8a7458'], [0.34, '#dba59a'], [0.6, '#e9c2b6'], [0.82, '#f0e6e0'], [1, '#b0a6a2']]));
  inside(BODY, () => {
    for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const u = 0.23 + i * 0.0165 + (r % 2) * 0.0082, v = 0.395 + r * 0.027 + (u - 0.23) * 0.07 * (1 - r / 4); if (rnd() < 0.1) continue; const [cx, cy] = P(u, v); x.strokeStyle = `rgba(110,70,60,${(0.16 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx, cy, 9, 7, 0, -1.25, 1.25); x.stroke();
      if (rnd() < 0.4) { x.fillStyle = r < 4 ? `rgba(190,220,150,${(0.08 + rnd() * 0.16).toFixed(3)})` : `rgba(255,240,236,${(0.10 + rnd() * 0.18).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 2, cy, 6, 4.6, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.64, v = 0.40 + rnd() * 0.2, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.5 ? `rgba(226,170,90,${(0.04 + rnd() * 0.08).toFixed(3)})` : `rgba(120,60,60,${(0.03 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    const GILL = [[0.176, 0.420], [0.218, 0.412], [0.238, 0.510], [0.218, 0.612], [0.178, 0.600], [0.188, 0.510]]; path(GILL); x.fillStyle = lin(0.17, 0.42, 0.24, 0.6, [[0, 'rgba(240,230,220,0.6)'], [0.5, 'rgba(226,190,150,0.5)'], [1, 'rgba(240,236,232,0.6)']]); x.fill(); strokeQ(K, [0.220, 0.414], [0.246, 0.510], [0.220, 0.610], 'rgba(90,60,50,0.6)', 1.8);
    x.fillStyle = lin(0.03, 0.5, 0.12, 0.5, [[0, 'rgba(110,96,80,0.5)'], [1, 'rgba(110,96,80,0)']]); x.fillRect(0, 0, W * 0.12, H);
    x.fillStyle = '#2a1e16'; x.beginPath(); x.ellipse(...P(0.060, 0.492), 3, 2.3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.126, 0.492, 33, '#d8d6cc', '#1a1612', { pupil: 0.5 });
  jaws(K, [0.032, 0.512], [0.036, 0.530], [0.078, 0.546], { bend: 0.001, w: 2.8, lean: 0.0006, bone: 'rgba(150,130,112,0.97)', bone2: 'rgba(190,176,162,0.97)', teeth: [...Array(5)].map((_, i) => [1, 0.14 + i * 0.16, 0.004, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.008, thick: 0.6, eye: [0.126, 0.492], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.9 });
}
PAINTED[519] = { paint: paintArgentine, swim: 'tail', pec: [0.240, 0.580, [0.8, 0.7, 0.66]] };

//   Longnose Lancetfish (271, Alepisaurus ferox, stranded on a beach): a long thin silver body with no scales, steel blue
//   above; over it a sail: an enormous dark-blue dorsal fin, higher than the fish is deep, running most of its length, its
//   rays free and ragged at the tips; a big mouth with two or three great fangs in the roof and the lower jaw; a large eye;
//   a forked tail
function paintLancet() {
  const K = canvasKit(271, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.560, 1], [0.060, 0.520], [0.130, 0.490], [0.240, 0.480], [0.500, 0.490], [0.740, 0.520], [0.870, 0.550], [0.900, 0.554, 1],
    [0.900, 0.600, 1], [0.870, 0.602], [0.740, 0.620], [0.500, 0.640], [0.240, 0.650], [0.140, 0.640], [0.070, 0.610], [0.030, 0.582, 1]];
  const BLUE = [40, 60, 110];
  rayFin(K, [0.892, 0.558], [0.892, 0.596], [0.990, 0.430], [0.990, 0.720], 16, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.5, col: [70, 80, 110], web: 0.3, ray: 0.9 });
  rayFin(K, [0.230, 0.484], [0.760, 0.524], [0.330, 0.060], [0.840, 0.380], 46, { len: (k) => (0.55 + 0.45 * Math.sin(Math.min(1, k * 1.6) * 1.57)) * (1 - 0.5 * Math.max(0, k - 0.6) / 0.4), w: 1.7, col: BLUE, web: 0.6, ray: 0.95, free: 0.2 });
  rayFin(K, [0.700, 0.622], [0.840, 0.606], [0.720, 0.740], [0.870, 0.640], 14, { len: (k) => 1 - 0.5 * k, w: 1.4, col: [90, 100, 130], web: 0.26 });
  rayFin(K, [0.420, 0.642], [0.450, 0.640], [0.450, 0.800], [0.540, 0.740], 8, { len: (k) => 1 - 0.3 * k, w: 1.5, col: [90, 100, 130], web: 0.26 });
  fill(BODY, lin(0.4, 0.48, 0.4, 0.65, [[0, '#182840'], [0.25, '#56708e'], [0.5, '#b8c4cc'], [0.8, '#e0e4e4'], [1, '#8c949a']]));
  inside(BODY, () => {
    for (let i = 0; i < 26; i++) { const u = 0.2 + rnd() * 0.66, v = 0.53 + rnd() * 0.06, l = 0.04 + rnd() * 0.14; x.strokeStyle = `rgba(250,252,252,${(0.12 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.2 + rnd() * 0.68, v = 0.49 + rnd() * 0.15, r = 6 + rnd() * 18; x.fillStyle = `rgba(20,36,60,${(0.03 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.5, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.220, 0.560], [0.560, 0.566], [0.895, 0.578], 'rgba(20,36,60,0.5)', 1.8);
    x.fillStyle = lin(0.02, 0.5, 0.2, 0.5, [[0, 'rgba(24,40,64,0.6)'], [1, 'rgba(24,40,64,0)']]); x.fillRect(0, 0, W * 0.2, H);
    strokeQ(K, [0.212, 0.484], [0.236, 0.566], [0.212, 0.648], 'rgba(14,24,44,0.7)', 2.2);
    x.fillStyle = '#0a1220'; x.beginPath(); x.ellipse(...P(0.052, 0.548), 3.2, 2.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.142, 0.540, 17, '#b4c0cc', '#060a12', { pupil: 0.56 });
  jaws(K, [0.026, 0.564], [0.032, 0.584], [0.190, 0.606], { bend: 0.004, w: 3.4, lean: 0.004, bone: 'rgba(60,80,110,0.98)', bone2: 'rgba(120,140,160,0.98)',
    teeth: [[0, 0.07, 0.016, 0.001], [0, 0.20, 0.060, 0.002], [0, 0.30, 0.046, 0.0018], [0, 0.46, 0.014, 0.001], [0, 0.6, 0.012, 0.001], [0, 0.74, 0.012, 0.001], [1, 0.06, 0.02, 0.001], [1, 0.26, 0.050, 0.0018], [1, 0.40, 0.03, 0.0013], [1, 0.54, 0.024, 0.0012], [1, 0.68, 0.018, 0.001], [1, 0.82, 0.014, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.6, eye: [0.142, 0.540], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[271] = { paint: paintLancet, swim: 'tail', pec: [0.230, 0.600, [0.4, 0.46, 0.56]] };

//   Daggertooth (456, Anotopterus pharao, a head and shoulders on a board): a silver pike with no dorsal fin at all (its
//   name: no back fin). The jaws are long straight blades, the lower longer and ending in a soft fleshy point; the upper
//   jaw's roof carries a row of forward-leaning dagger teeth, the lower only small ones; a small eye far back; the skin
//   bright chrome with dark streaks; one small fatty fin near a forked tail
function paintDaggertooth() {
  const K = canvasKit(456, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500, 1], [0.120, 0.474], [0.230, 0.440], [0.340, 0.430], [0.600, 0.440], [0.820, 0.470], [0.900, 0.484, 1],
    [0.900, 0.540, 1], [0.820, 0.552], [0.600, 0.590], [0.340, 0.604], [0.230, 0.596], [0.120, 0.560], [0.014, 0.530, 1]];
  const RAY = [130, 136, 140];
  rayFin(K, [0.892, 0.488], [0.892, 0.536], [0.990, 0.360], [0.990, 0.670], 16, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.26 });
  fill([[0.800, 0.470], [0.830, 0.410], [0.852, 0.478]], 'rgba(150,156,160,0.5)');
  rayFin(K, [0.740, 0.566], [0.850, 0.548], [0.760, 0.700], [0.880, 0.590], 12, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.22 });
  fill(BODY, lin(0.4, 0.43, 0.4, 0.60, [[0, '#2a3038'], [0.2, '#8a949c'], [0.5, '#dfe4e6'], [0.8, '#c2c8ca'], [1, '#6a7076']]));
  inside(BODY, () => {
    for (let i = 0; i < 40; i++) { const u = 0.24 + rnd() * 0.64, v = 0.45 + rnd() * 0.13, l = 0.03 + rnd() * 0.14; x.strokeStyle = rnd() < 0.5 ? `rgba(20,24,30,${(0.10 + rnd() * 0.22).toFixed(3)})` : `rgba(255,255,255,${(0.14 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.06)); x.stroke(); }
    for (let i = 0; i < 50; i++) { const u = 0.26 + i * 0.0124; x.strokeStyle = 'rgba(40,46,54,0.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.01, 0.44)); x.lineTo(...P(u, 0.515)); x.lineTo(...P(u + 0.01, 0.6)); x.stroke(); }
    x.fillStyle = lin(0.02, 0.5, 0.26, 0.5, [[0, 'rgba(30,36,44,0.75)'], [0.7, 'rgba(30,36,44,0.45)'], [1, 'rgba(30,36,44,0)']]); x.fillRect(0, 0, W * 0.27, H);
    strokeQ(K, [0.040, 0.504], [0.140, 0.486], [0.250, 0.450], 'rgba(206,214,220,0.4)', 1.8); strokeQ(K, [0.262, 0.440], [0.286, 0.520], [0.262, 0.598], 'rgba(14,18,24,0.75)', 2.2);
    { const [cx, cy] = P(0.020, 0.530); x.fillStyle = '#3a4048'; x.beginPath(); x.ellipse(cx + 4, cy, 9, 5, 0.2, 0, 7); x.fill(); } });
  fishEye(K, 0.226, 0.492, 11, '#aab4bc', '#06080a', { pupil: 0.6 });
  jaws(K, [0.032, 0.506], [0.018, 0.528], [0.200, 0.548], { bend: 0.003, w: 3.2, lean: -0.010, bone: 'rgba(50,58,66,0.98)', bone2: 'rgba(90,98,106,0.98)',
    teeth: [...Array(9)].map((_, i) => [0, 0.10 + i * 0.09, 0.030 - i * 0.0016, 0.0016]).concat([...Array(12)].map((_, i) => [1, 0.10 + i * 0.07, 0.008, 0.0009])) });
  return relief(K.c, BODY, { zmax: 0.032, zedge: 0.006, thick: 0.7, eye: [0.226, 0.492], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[456] = { paint: paintDaggertooth, swim: 'tail', pec: [0.290, 0.560, [0.5, 0.54, 0.56]] };

//   Hammerjaw (522, Omosudis lowii, a specimen over a rule): the head is the hammer: deep and heavy, and the lower jaw a
//   thick bar of bone carrying one huge fang on each side with smaller ones round it; the eye large; the body short,
//   silver foil torn in places to clear flesh, narrowing fast; no scales; a frayed tail
function paintHammerjaw() {
  const K = canvasKit(522, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.046, 0.450, 1], [0.070, 0.380], [0.140, 0.330], [0.260, 0.320], [0.420, 0.350], [0.640, 0.410], [0.800, 0.450], [0.864, 0.460, 1],
    [0.864, 0.520, 1], [0.800, 0.526], [0.640, 0.560], [0.420, 0.610], [0.290, 0.650], [0.200, 0.690], [0.110, 0.680], [0.054, 0.620, 1]];
  const RAY = [190, 190, 180];
  rayFin(K, [0.854, 0.464], [0.854, 0.516], [0.985, 0.350], [0.985, 0.640], 16, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.2, free: 0.36 });
  rayFin(K, [0.500, 0.372], [0.580, 0.394], [0.530, 0.260], [0.640, 0.370], 9, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.2 });
  rayFin(K, [0.640, 0.558], [0.790, 0.528], [0.660, 0.680], [0.830, 0.570], 13, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.2 });
  fill(BODY, lin(0.4, 0.32, 0.4, 0.69, [[0, '#3a3a3c'], [0.2, '#9a9a98'], [0.5, '#dcdcd6'], [0.8, '#b6b6ae'], [1, '#6c6a64']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.3 + rnd() * 0.54, v = 0.38 + (u - 0.3) * 0.12 + rnd() * 0.12, r = 8 + rnd() * 24, n = 6 + (rnd() * 4 | 0); x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${(0.12 + rnd() * 0.2).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.5 + rnd() * 0.8), [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); x.restore(); } /* torn foil: the flesh under it is clear */
    for (let i = 0; i < 44; i++) { const u = 0.3 + i * 0.0125; x.strokeStyle = 'rgba(70,66,60,0.28)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.012, 0.34 + (u - 0.3) * 0.2)); x.lineTo(...P(u, 0.49)); x.lineTo(...P(u + 0.012, 0.64 - (u - 0.3) * 0.2)); x.stroke(); }
    for (let i = 0; i < 20; i++) { const u = 0.3 + rnd() * 0.5, v = 0.40 + rnd() * 0.08, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(255,255,250,${(0.14 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.14)); x.stroke(); }
    x.fillStyle = rad(0.36, 0.56, 0.1, [[0, 'rgba(20,18,16,0.7)'], [1, 'rgba(20,18,16,0)']]); x.fillRect(0, 0, W, H); /* the black stomach through the wall */
    // the head: pale bone plates in dark seams; the cheek struts; the gill cover
    for (const pts of [[[0.110, 0.440], [0.200, 0.420], [0.230, 0.520], [0.140, 0.560]], [[0.150, 0.570], [0.236, 0.530], [0.262, 0.620], [0.200, 0.670]], [[0.230, 0.350], [0.280, 0.340], [0.290, 0.500], [0.246, 0.510]]]) { path(pts); x.fillStyle = 'rgba(226,222,206,0.5)'; x.fill(); path(pts); x.strokeStyle = 'rgba(30,28,24,0.7)'; x.lineWidth = 2; x.stroke(); }
    strokeQ(K, [0.286, 0.326], [0.320, 0.490], [0.290, 0.648], 'rgba(30,28,24,0.75)', 2.6);
    x.fillStyle = '#14120e'; x.beginPath(); x.ellipse(...P(0.064, 0.410), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.160, 0.400, 26, '#c9c6b8', '#0c0a08', { pupil: 0.56 });
  // the hammer: a thick lower jaw; one huge fang, smaller ones round it; the upper jaw's teeth small
  jaws(K, [0.048, 0.456], [0.058, 0.610], [0.230, 0.650], { bend: 0.024, w: 5, lean: 0.006, bone: 'rgba(150,146,130,0.98)', bone2: 'rgba(200,196,178,0.98)',
    teeth: [[0, 0.08, 0.03, 0.0013], [0, 0.2, 0.05, 0.0016], [0, 0.34, 0.026, 0.0012], [0, 0.48, 0.03, 0.0012], [0, 0.62, 0.02, 0.001], [0, 0.78, 0.016, 0.001], [1, 0.07, 0.04, 0.0014], [1, 0.20, 0.150, 0.0034], [1, 0.33, 0.06, 0.0018], [1, 0.46, 0.036, 0.0013], [1, 0.6, 0.026, 0.0011], [1, 0.76, 0.02, 0.001]] });
  { const { x: c } = K; c.strokeStyle = 'rgba(200,196,178,0.98)'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(...K.P(0.060, 0.616)); c.quadraticCurveTo(...K.P(0.130, 0.672), ...K.P(0.226, 0.656)); c.stroke(); c.strokeStyle = 'rgba(60,56,48,0.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(...K.P(0.066, 0.628)); c.quadraticCurveTo(...K.P(0.130, 0.680), ...K.P(0.220, 0.664)); c.stroke(); }
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.6, eye: [0.160, 0.400], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.95 });
}
PAINTED[522] = { paint: paintHammerjaw, swim: 'tail', pec: [0.300, 0.580, [0.7, 0.7, 0.66]] };

//   Orange Roughy (74, Hoplostethus atlanticus, alive over rock): a deep oval brick-red fish with a head of bone. The
//   skull is ridged and pitted, with open mucus channels between the ridges (its family: slimeheads); a large eye with a
//   blue-grey cast; the mouth big, steep and black inside; rough small scales; a row of keeled scutes under the belly;
//   fins the same red, spines in front
function paintRoughy() {
  const K = canvasKit(74, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.520, 1], [0.064, 0.420], [0.120, 0.300], [0.230, 0.220], [0.400, 0.200], [0.580, 0.250], [0.740, 0.370], [0.830, 0.440, 1],
    [0.830, 0.540, 1], [0.740, 0.620], [0.600, 0.730], [0.420, 0.790], [0.260, 0.780], [0.140, 0.720], [0.074, 0.630]];
  const RED = [206, 70, 44];
  rayFin(K, [0.820, 0.446], [0.820, 0.534], [0.985, 0.280], [0.985, 0.700], 22, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.8, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.380, 0.206], [0.660, 0.300], [0.420, 0.060], [0.760, 0.230], 20, { len: (k) => 0.7 + 0.3 * Math.sin(Math.min(1, k * 1.4) * 3.14), w: 1.8, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.560, 0.744], [0.740, 0.622], [0.600, 0.900], [0.810, 0.700], 14, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.8, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.400, 0.786], [0.450, 0.780], [0.430, 0.940], [0.540, 0.880], 8, { len: (k) => 1 - 0.3 * k, w: 1.8, col: RED, web: 0.5, ray: 0.9 });
  fill(BODY, lin(0.4, 0.2, 0.4, 0.79, [[0, '#5e1a10'], [0.3, '#b8402a'], [0.6, '#d85a3c'], [0.85, '#c44c34'], [1, '#6e2014']]));
  inside(BODY, () => {
    for (let r = 0; r < 22; r++) for (let i = 0; i < 50; i++) { const u = 0.30 + i * 0.011 + (r % 2) * 0.0055, v = 0.220 + r * 0.026; if (rnd() < 0.15) continue; x.strokeStyle = `rgba(70,14,8,${(0.2 + rnd() * 0.26).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(...P(u, v), 5.6, 8, 0, -1.2, 1.2); x.stroke(); if (rnd() < 0.2) { x.fillStyle = `rgba(255,190,150,${(0.08 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u - 0.002, v), 3.4, 5, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 70; i++) { const u = 0.26 + rnd() * 0.56, v = 0.24 + rnd() * 0.52, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(60,10,6,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(255,170,120,${(0.03 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 13; i++) { const u = 0.300 + i * 0.022, v = 0.778 - Math.abs(i - 5) * 0.004; needle(K, u, v, 0.010, 0.022, 0.006, 'rgba(110,26,14,0.9)'); } /* the belly's scutes */
    // the head of bone: ridges with open channels between them, pitted; darker in the channels
    const ridge = (a, b, c) => { strokeQ(K, a, b, c, 'rgba(60,10,6,0.6)', 5); strokeQ(K, [a[0], a[1] - 0.006], [b[0], b[1] - 0.008], [c[0], c[1] - 0.006], 'rgba(255,170,130,0.4)', 1.8); };
    ridge([0.070, 0.420], [0.150, 0.280], [0.290, 0.240]); ridge([0.100, 0.450], [0.170, 0.340], [0.290, 0.320]); ridge([0.130, 0.600], [0.210, 0.580], [0.300, 0.610]); ridge([0.100, 0.660], [0.200, 0.700], [0.290, 0.700]); ridge([0.290, 0.230], [0.340, 0.480], [0.290, 0.740]); ridge([0.240, 0.380], [0.270, 0.500], [0.250, 0.640]);
    for (let i = 0; i < 90; i++) { const u = 0.07 + rnd() * 0.22, v = 0.26 + rnd() * 0.46; x.fillStyle = 'rgba(50,8,4,0.5)'; x.beginPath(); x.arc(...P(u, v), 1 + rnd() * 1.6, 0, 7); x.fill(); }
    x.fillStyle = '#2a0604'; x.beginPath(); x.ellipse(...P(0.074, 0.450), 4.5, 3.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.186, 0.440, 40, '#6c8494', '#1a0806', { pupil: 0.58 });
  jaws(K, [0.052, 0.530], [0.066, 0.620], [0.190, 0.670], { bend: 0.016, w: 5.5, lean: 0.001, bone: 'rgba(150,44,28,0.98)', bone2: 'rgba(190,70,46,0.98)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.06 + i * 0.05, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.008, thick: 0.5, eye: [0.186, 0.440], scales: [0.4, 0.2, 0.02, 0.04, 0.1], gloss: 0.7 });
}
PAINTED[74] = { paint: paintRoughy, swim: 'row', pec: [0.330, 0.560, [0.84, 0.3, 0.2]] };

//   Splendid Alfonsino (545, Beryx splendens, alive by a ledge): bright rose-red, smooth and clean beside the roughy. A
//   slim oval body in large shining scales, pink silver below; an enormous eye, pale with a dark pupil, set in a short
//   blunt head; a deeply forked tail with long pointed lobes; a tall first dorsal
function paintAlfonsino() {
  const K = canvasKit(545, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.500, 1], [0.070, 0.410], [0.130, 0.320], [0.250, 0.270], [0.420, 0.270], [0.620, 0.340], [0.780, 0.430], [0.840, 0.450, 1],
    [0.840, 0.530, 1], [0.780, 0.550], [0.620, 0.640], [0.420, 0.710], [0.260, 0.710], [0.140, 0.660], [0.074, 0.580]];
  const RED = [236, 80, 90];
  rayFin(K, [0.830, 0.456], [0.830, 0.524], [0.990, 0.200], [0.990, 0.790], 22, { len: (k) => 0.4 + 0.6 * Math.abs(k - 0.5) * 2, w: 1.8, col: RED, web: 0.55, ray: 0.9, free: 0.14 });
  rayFin(K, [0.360, 0.272], [0.560, 0.320], [0.400, 0.080], [0.660, 0.290], 16, { len: (k) => 1 - 0.65 * k, w: 1.7, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.540, 0.670], [0.770, 0.554], [0.580, 0.850], [0.820, 0.610], 20, { len: (k) => 1 - 0.65 * k, w: 1.7, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.380, 0.708], [0.420, 0.704], [0.410, 0.880], [0.520, 0.800], 8, { len: (k) => 1 - 0.3 * k, w: 1.7, col: RED, web: 0.5, ray: 0.9 });
  fill(BODY, lin(0.4, 0.27, 0.4, 0.71, [[0, '#8a1c2c'], [0.25, '#dc4458'], [0.55, '#f07888'], [0.8, '#f6b4b8'], [1, '#c98890']]));
  inside(BODY, () => {
    for (let r = 0; r < 11; r++) for (let i = 0; i < 26; i++) { const u = 0.27 + i * 0.0225 + (r % 2) * 0.0112, v = 0.290 + r * 0.040 + (u - 0.27) * 0.06 * (1 - r / 5); if (rnd() < 0.06) continue; const [cx, cy] = P(u, v); x.strokeStyle = `rgba(120,16,34,${(0.25 + rnd() * 0.25).toFixed(3)})`; x.lineWidth = 1.3; x.beginPath(); x.ellipse(cx, cy, 12.5, 13, 0, -1.25, 1.25); x.stroke(); if (rnd() < 0.35) { x.fillStyle = `rgba(255,236,236,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 3, cy, 8, 9, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 40; i++) { const u = 0.26 + rnd() * 0.56, v = 0.3 + rnd() * 0.38, r = 8 + rnd() * 24; x.fillStyle = `rgba(120,10,30,${(0.03 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.7, 0, 0, 7); x.fill(); }
    const GILL = [[0.200, 0.330], [0.250, 0.320], [0.272, 0.500], [0.250, 0.680], [0.200, 0.660], [0.214, 0.500]]; path(GILL); x.fillStyle = lin(0.2, 0.33, 0.27, 0.68, [[0, 'rgba(255,170,176,0.5)'], [0.5, 'rgba(255,226,226,0.55)'], [1, 'rgba(240,150,160,0.45)']]); x.fill(); strokeQ(K, [0.252, 0.322], [0.284, 0.500], [0.252, 0.678], 'rgba(120,16,34,0.7)', 2.4);
    strokeQ(K, [0.070, 0.410], [0.140, 0.330], [0.240, 0.290], 'rgba(120,16,34,0.35)', 2); strokeQ(K, [0.110, 0.600], [0.160, 0.620], [0.220, 0.610], 'rgba(120,16,34,0.3)', 1.8);
    x.fillStyle = '#4a0a14'; x.beginPath(); x.ellipse(...P(0.066, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.158, 0.440, 46, '#f0d8d2', '#1a0a0c', { pupil: 0.54 });
  jaws(K, [0.052, 0.506], [0.062, 0.560], [0.150, 0.610], { bend: 0.008, w: 4.6, lean: 0.001, bone: 'rgba(200,60,76,0.98)', bone2: 'rgba(236,110,124,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.058, zedge: 0.008, thick: 0.5, eye: [0.158, 0.440], scales: [0.3, 0.2, 0.02, 0.03, 0.04], gloss: 0.7 });
}
PAINTED[545] = { paint: paintAlfonsino, swim: 'tail', pec: [0.290, 0.560, [0.94, 0.4, 0.44]] };

//   Black Scabbardfish (335, Aphanopus carbo, hooked and coming up): a long flat blade of a fish, coppery black with a
//   metal sheen, no scales. A pointed head a sixth of its length, a large eye, and jaws with tall fangs in front, the
//   lower jaw longest; one long low fin of fine rays down the whole back; the body narrows to a stalk no thicker than
//   a finger and a small forked tail
function paintScabbard() {
  const K = canvasKit(335, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.510, 1], [0.070, 0.470], [0.140, 0.440], [0.260, 0.430], [0.560, 0.440], [0.800, 0.470], [0.920, 0.494], [0.936, 0.496, 1],
    [0.936, 0.520, 1], [0.920, 0.522], [0.800, 0.560], [0.560, 0.596], [0.260, 0.604], [0.150, 0.594], [0.080, 0.560], [0.018, 0.530, 1]];
  rayFin(K, [0.930, 0.498], [0.930, 0.518], [0.992, 0.420], [0.992, 0.600], 10, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.4, col: [60, 46, 40], web: 0.4, ray: 0.9 });
  fringe(K, [[0.200, 0.432], [0.560, 0.441], [0.800, 0.471], [0.920, 0.495]], (k) => 0.075 * (1 - k * 0.5) * (0.8 + 0.2 * Math.sin(k * 26)), { col: [70, 54, 46], n: 230, a: 0.9, web: 0.35, lean: 0.010 });
  fringe(K, [[0.620, 0.590], [0.800, 0.558], [0.920, 0.521]], (k) => -0.045 * (1 - k * 0.5), { col: [70, 54, 46], n: 90, a: 0.85, web: 0.3, lean: 0.010 });
  fill(BODY, lin(0.4, 0.43, 0.4, 0.60, [[0, '#0a0706'], [0.3, '#2c1c14'], [0.55, '#4a3020'], [0.8, '#2a1b14'], [1, '#0a0706']]));
  inside(BODY, () => {
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.7, v = 0.455 + (u - 0.2) * 0.04 + rnd() * 0.04, l = 0.04 + rnd() * 0.16; x.strokeStyle = rnd() < 0.4 ? `rgba(236,170,110,${(0.10 + rnd() * 0.24).toFixed(3)})` : `rgba(190,196,214,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.06)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.2 + rnd() * 0.7, v = 0.44 + rnd() * 0.15, r = 6 + rnd() * 18; x.fillStyle = `rgba(4,3,3,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.5, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.200, 0.500], [0.560, 0.530], [0.930, 0.508], 'rgba(4,3,3,0.6)', 1.6);
    strokeQ(K, [0.196, 0.436], [0.222, 0.520], [0.196, 0.600], 'rgba(170,120,80,0.36)', 1.8); for (let i = 0; i < 5; i++) strokeQ(K, [0.120, 0.530 + i * 0.01], [0.160, 0.540 + i * 0.012], [0.194, 0.536 + i * 0.014], 'rgba(170,120,80,0.2)', 1.2);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.060, 0.494), 3, 2.3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.132, 0.492, 15, '#9a8c76', '#040303', { pupil: 0.56 });
  jaws(K, [0.028, 0.514], [0.020, 0.532], [0.150, 0.556], { bend: 0.003, w: 3.2, lean: 0.004, bone: 'rgba(56,36,26,0.98)', bone2: 'rgba(90,60,42,0.98)',
    teeth: [[0, 0.05, 0.044, 0.0015], [0, 0.14, 0.050, 0.0016], [0, 0.24, 0.030, 0.0012], [0, 0.38, 0.02, 0.001], [0, 0.52, 0.018, 0.001], [0, 0.66, 0.016, 0.001], [0, 0.8, 0.012, 0.001], [1, 0.05, 0.03, 0.0013], [1, 0.18, 0.022, 0.0011], [1, 0.32, 0.02, 0.001], [1, 0.46, 0.018, 0.001], [1, 0.6, 0.016, 0.001], [1, 0.76, 0.012, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.35, eye: [0.132, 0.492], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[335] = { paint: paintScabbard, swim: 'eel', pec: [0.214, 0.560, [0.3, 0.22, 0.18]] };

//   Shining Tubeshoulder (486, Sagamichthys abei, a fresh head and shoulders): blue-black with a hard gloss. The eye is
//   enormous, a dark globe with a white crescent of lens at its front edge; the jaws short with fine teeth; just behind
//   the gill cover, on the shoulder, the small dark tube that names it (it squirts glowing fluid); small scales; pale
//   lights low on the flank and a red flush under the belly
function paintTubeshoulder() {
  const K = canvasKit(486, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.046, 0.500, 1], [0.064, 0.410], [0.120, 0.330], [0.240, 0.290], [0.420, 0.300], [0.640, 0.360], [0.800, 0.430], [0.860, 0.444, 1],
    [0.860, 0.530, 1], [0.800, 0.540], [0.640, 0.610], [0.420, 0.670], [0.250, 0.680], [0.140, 0.650], [0.070, 0.590]];
  const RAY = [60, 64, 90];
  rayFin(K, [0.850, 0.448], [0.850, 0.526], [0.985, 0.320], [0.985, 0.670], 18, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.34, ray: 0.9 });
  rayFin(K, [0.580, 0.346], [0.760, 0.412], [0.620, 0.210], [0.830, 0.360], 16, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9 });
  rayFin(K, [0.580, 0.630], [0.770, 0.552], [0.620, 0.780], [0.830, 0.610], 16, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9 });
  fill(BODY, lin(0.4, 0.29, 0.4, 0.68, [[0, '#04050c'], [0.3, '#131630'], [0.6, '#1a1c3a'], [0.9, '#2c1420'], [1, '#0a060a']]));
  inside(BODY, () => {
    for (let r = 0; r < 16; r++) for (let i = 0; i < 60; i++) { const u = 0.27 + i * 0.0098 + (r % 2) * 0.0049, v = 0.300 + r * 0.024 + (u - 0.27) * 0.10 * (1 - r / 7.5); if (rnd() < 0.2) continue; x.strokeStyle = `rgba(0,0,4,${(0.3 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 0.9; x.beginPath(); x.ellipse(...P(u, v), 5, 6, 0, -1.2, 1.2); x.stroke(); if (rnd() < 0.14) { x.fillStyle = `rgba(150,160,236,${(0.10 + rnd() * 0.2).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u - 0.002, v), 3, 4, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 18; i++) { const u = 0.28 + rnd() * 0.5, v = 0.33 + (u - 0.28) * 0.12 + rnd() * 0.03, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(170,180,255,${(0.10 + rnd() * 0.24).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.14)); x.stroke(); }
    x.fillStyle = rad(0.40, 0.68, 0.14, [[0, 'rgba(190,40,40,0.4)'], [1, 'rgba(190,40,40,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const u = 0.3 + rnd() * 0.5, v = 0.50 + rnd() * 0.12 - (u - 0.3) * 0.1, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 3.4, 0, 7); x.fill(); x.fillStyle = '#d6dcf0'; x.beginPath(); x.arc(cx, cy, 1.7, 0, 7); x.fill(); glow.push([u, v, 0.0022, [170, 196, 250]]); }
    // the shoulder tube: a short dark spout pointing back, pale at its lip
    { const [cx, cy] = P(0.290, 0.400); x.fillStyle = '#000'; x.beginPath(); x.moveTo(cx - 6, cy - 9); x.lineTo(cx + 24, cy - 5); x.lineTo(cx + 24, cy + 5); x.lineTo(cx - 6, cy + 9); x.closePath(); x.fill(); x.strokeStyle = 'rgba(170,180,236,0.7)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx + 24, cy, 2.6, 5, 0, 0, 7); x.stroke(); glow.push([0.290 + 24 / W, 0.400, 0.0034, [150, 200, 255]]); }
    strokeQ(K, [0.262, 0.296], [0.300, 0.490], [0.262, 0.676], 'rgba(150,160,236,0.4)', 2.2); for (let i = 0; i < 5; i++) strokeQ(K, [0.090, 0.560 + i * 0.016], [0.160, 0.600 + i * 0.012], [0.250, 0.600 + i * 0.014], 'rgba(150,160,236,0.16)', 1.3);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.062, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.160, 0.440, 50, '#181c30', '#010104', { pupil: 0.8 });
  { const c = K.x, [cx, cy] = K.P(0.160, 0.440); c.strokeStyle = 'rgba(244,246,255,0.9)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 43, 2.5, 4.0); c.stroke(); c.strokeStyle = 'rgba(170,180,236,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 50, 0, 7); c.stroke(); }
  jaws(K, [0.048, 0.506], [0.058, 0.560], [0.150, 0.620], { bend: 0.006, w: 4.2, lean: 0.001, bone: 'rgba(40,44,80,0.98)', bone2: 'rgba(70,74,116,0.98)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.06 + i * 0.05, 0.007, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.6, eye: [0.160, 0.440], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 1.0, glow });
}
PAINTED[486] = { paint: paintTubeshoulder, swim: 'tail', pec: [0.300, 0.580, [0.22, 0.24, 0.4]] };

// (7.18.7) The deep anglerfish, each painted alone from its photograph (iNaturalist). None is the humpback again and none
// the legend: each has its own outline, its own rod and light, its own skin.
// an angler's light: a bulb with a pale core that shines by itself (it goes in the glow list), drawn where the rod ends
const esca = (K, glow, u, v, r, col = [206, 236, 226]) => { const { x, P, W } = K, [cx, cy] = P(u, v), R = r * W; x.fillStyle = 'rgba(20,20,22,0.9)'; x.beginPath(); x.ellipse(cx, cy, R * 1.25, R * 1.15, 0, 0, 7); x.fill();
  const g = x.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, `rgb(${col[0]},${col[1]},${col[2]})`); g.addColorStop(1, `rgb(${col[0] >> 1},${col[1] >> 1},${col[2] >> 1})`); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); glow.push([u, v, r, col]); };
// thick separate tail rays, as a deep angler's are: each a tapering finger, pale toward its tip, a thin web low between them
const fingerTail = (K, a0, a1, b0, b1, n, col, tip) => { const { x, P, rnd } = K; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = i / (n - 1), r = [a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k], l = 0.8 + rnd() * 0.25, e = [r[0] + (b0[0] + (b1[0] - b0[0]) * k - r[0]) * l, r[1] + (b0[1] + (b1[1] - b0[1]) * k - r[1]) * l], m = [(r[0] + e[0]) / 2, (r[1] + e[1]) / 2 + (rnd() - 0.5) * 0.02];
  const g = x.createLinearGradient(...P(...r), ...P(...e)); g.addColorStop(0, col); g.addColorStop(1, tip); x.strokeStyle = g; x.lineWidth = 7 - Math.abs(k - 0.5) * 4; x.beginPath(); x.moveTo(...P(...r)); x.quadraticCurveTo(...P(...m), ...P(...e)); x.stroke(); } };

//   Triplewart Seadevil (323, Cryptopsaras couesii, alive on black): longer than deep, a dark grey sack dusted all over
//   with pale specks like frost; the mouth steep, almost upright; the rod lies forward along the snout, a thin stiff
//   stalk ending in a small bulb with a thread; three fleshy warts stand in a row on the back before the fin (its
//   name); the tail a hand of thick pale fingers
function paintTriplewart() {
  const K = canvasKit(323, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.150, 0.420, 1], [0.180, 0.350], [0.270, 0.300], [0.420, 0.290], [0.580, 0.330], [0.700, 0.410], [0.760, 0.440, 1],
    [0.760, 0.520, 1], [0.700, 0.560], [0.580, 0.660], [0.420, 0.720], [0.280, 0.720], [0.190, 0.680], [0.150, 0.600, 1]];
  fingerTail(K, [0.752, 0.446], [0.752, 0.516], [0.960, 0.260], [0.960, 0.700], 8, '#5c6068', '#e6eaee');
  rayFin(K, [0.620, 0.350], [0.700, 0.410], [0.700, 0.230], [0.790, 0.330], 5, { len: (k) => 1 - 0.3 * k, w: 3, col: [206, 212, 220], web: 0.14 });
  rayFin(K, [0.610, 0.640], [0.700, 0.560], [0.680, 0.760], [0.790, 0.640], 5, { len: (k) => 1 - 0.3 * k, w: 3, col: [206, 212, 220], web: 0.14 });
  // the rod: from the snout, forward and a little up, stiff; a small bulb, one thread
  strokeQ(K, [0.200, 0.340], [0.110, 0.250], [0.040, 0.230], 'rgba(170,176,184,0.9)', 2.6); strokeQ(K, [0.040, 0.230], [0.020, 0.200], [0.030, 0.160], 'rgba(206,214,220,0.7)', 1.2);
  fill(BODY, lin(0.4, 0.29, 0.4, 0.72, [[0, '#101216'], [0.3, '#2e3138'], [0.6, '#3a3d44'], [1, '#16181c']]));
  for (const [u, s] of [[0.500, 1], [0.540, 0.8], [0.575, 0.65]]) { const [cx, cy] = P(u, edgeAt(BODY, u, -1) + 0.004); x.fillStyle = '#4c5058'; x.beginPath(); x.ellipse(cx, cy - 8 * s, 10 * s, 14 * s, 0.2, 0, 7); x.fill(); x.fillStyle = 'rgba(226,232,238,0.5)'; x.beginPath(); x.ellipse(cx - 2, cy - 14 * s, 4 * s, 5 * s, 0, 0, 7); x.fill(); glow.push([u, edgeAt(BODY, u, -1) - 0.02 * s, 0.004 * s, [190, 220, 236]]); }
  inside(BODY, () => {
    for (let i = 0; i < 1500; i++) { const u = 0.15 + rnd() * 0.62, v = 0.29 + rnd() * 0.44, r = 0.6 + rnd() * rnd() * 3.4; x.fillStyle = `rgba(226,232,240,${(0.10 + rnd() * 0.5).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), r, 0, 7); x.fill(); } /* the frost of pale specks */
    for (let i = 0; i < 50; i++) { const u = 0.18 + rnd() * 0.56, v = 0.32 + rnd() * 0.38, r = 8 + rnd() * 26; x.fillStyle = `rgba(4,5,7,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.4, r, 0, 0, 7); x.fill(); }
    x.fillStyle = rad(0.42, 0.40, 0.16, [[0, 'rgba(150,160,176,0.16)'], [1, 'rgba(150,160,176,0)']]); x.fillRect(0, 0, W, H);
    { const [cx, cy] = P(0.520, 0.520); for (let i = 0; i < 10; i++) { const a = -1.0 + i * 0.22; x.strokeStyle = 'rgba(206,212,220,0.55)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44); x.stroke(); } x.fillStyle = '#16181c'; x.beginPath(); x.arc(cx - 4, cy, 9, 0, 7); x.fill(); } /* the small pectoral fan on the flank */
    strokeQ(K, [0.330, 0.320], [0.370, 0.500], [0.330, 0.700], 'rgba(4,5,7,0.6)', 2.4); });
  esca(K, glow, 0.040, 0.230, 0.008);
  fishEye(K, 0.262, 0.396, 7, '#5c6470', '#020203', { pupil: 0.66 });
  jaws(K, [0.166, 0.390], [0.150, 0.590], [0.250, 0.640], { bend: 0.040, w: 5, lean: 0.008, bone: 'rgba(70,74,82,0.98)', bone2: 'rgba(96,100,110,0.98)',
    teeth: [...Array(12)].map((_, i) => [0, 0.06 + i * 0.075, 0.020 + (i * 7 % 4) * 0.008, 0.0012]).concat([...Array(12)].map((_, i) => [1, 0.06 + i * 0.075, 0.022 + (i * 5 % 3) * 0.010, 0.0012])) });
  return relief(K.c, BODY, { zmax: 0.074, zedge: 0.008, thick: 0.7, eye: [0.262, 0.396], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[323] = { paint: paintTriplewart, swim: 'row', pec: null };

//   Atlantic Footballfish (324, Himantolophus groenlandicus, fresh in a tray): a black ball. The skin is studded with
//   round bony plates, each a pale button with a thorn in its middle, set well apart; a blunt face with a wide down-
//   turned mouth and thick lips; the rod short and thick as a finger, pale, carrying a big bulb crowned with a tuft of
//   stout tentacles, their tips lit; a short tail of thick rays, pink at the root
function paintFootballfish() {
  const K = canvasKit(324, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.140, 0.500], [0.160, 0.360], [0.250, 0.250], [0.400, 0.200], [0.560, 0.230], [0.680, 0.330], [0.760, 0.440, 1],
    [0.760, 0.540, 1], [0.690, 0.650], [0.570, 0.760], [0.410, 0.800], [0.260, 0.770], [0.170, 0.670]];
  fingerTail(K, [0.752, 0.446], [0.752, 0.536], [0.940, 0.340], [0.940, 0.640], 8, '#c9a6a6', '#16161a');
  rayFin(K, [0.610, 0.270], [0.690, 0.350], [0.680, 0.170], [0.770, 0.280], 5, { len: (k) => 1 - 0.3 * k, w: 3.4, col: [60, 60, 66], web: 0.3, ray: 0.9 });
  rayFin(K, [0.600, 0.740], [0.690, 0.650], [0.670, 0.830], [0.770, 0.720], 5, { len: (k) => 1 - 0.3 * k, w: 3.4, col: [60, 60, 66], web: 0.3, ray: 0.9 });
  // the rod and its lure: a thick pale stalk, a bulb, a crown of tentacles with lit tips
  strokeQ(K, [0.300, 0.250], [0.230, 0.140], [0.150, 0.110], '#aab0c0', 12); strokeQ(K, [0.296, 0.244], [0.230, 0.132], [0.154, 0.104], 'rgba(236,240,248,0.5)', 3);
  for (const [a, l] of [[3.5, 0.07], [3.9, 0.09], [4.3, 0.08], [4.8, 0.06], [3.0, 0.06], [2.5, 0.05]]) { const ex = 0.130 + Math.cos(a) * l, ey = 0.105 + Math.sin(a) * l * 1.3; strokeQ(K, [0.130, 0.105], [0.130 + Math.cos(a + 0.4) * l * 0.6, 0.105 + Math.sin(a + 0.4) * l * 0.8], [ex, ey], '#8e96a8', 5); const [cx, cy] = P(ex, ey); x.fillStyle = '#eaf6f2'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); glow.push([ex, ey, 0.004, [206, 240, 226]]); }
  fill(BODY, rad(0.42, 0.44, 0.36, [[0, '#1c1c20'], [0.6, '#101013'], [1, '#050506']]));
  inside(BODY, () => {
    for (let i = 0; i < 70; i++) { const u = 0.16 + rnd() * 0.58, v = 0.22 + rnd() * 0.56, r = 10 + rnd() * 30; x.fillStyle = rnd() < 0.4 ? `rgba(120,126,150,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(0,0,0,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    // the plates: placed by hand-like scatter (kept apart), each a pale worn button, a dark ring, a thorn leaning back
    const pl = []; let tries = 0; while (pl.length < 34 && tries++ < 4000) { const u = 0.30 + rnd() * 0.42, v = 0.24 + rnd() * 0.52; if (pl.every(([a, b]) => Math.hypot((a - u) * W, (b - v) * H) > 62)) pl.push([u, v, 13 + rnd() * 8]); }
    for (const [u, v, r] of pl) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.ellipse(cx + 1, cy + 2, r * 0.95, r * 0.85, 0, 0, 7); x.fill(); const n = 7 + (rnd() * 3 | 0), b = rnd() * 30 | 0; x.fillStyle = `rgba(${96 + b},${96 + b},${110 + b},0.7)`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.62 + rnd() * 0.3); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.88) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.88); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,0.6)'; x.lineWidth = 1.4; x.stroke();
      for (let k = 0; k < 5; k++) { const a = rnd() * 6.283; x.strokeStyle = 'rgba(20,20,26,0.4)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.5); x.stroke(); }
      x.fillStyle = 'rgba(214,214,226,0.9)'; x.beginPath(); x.moveTo(cx - 2.5, cy + 1.5); x.lineTo(cx + 7, cy - r * 0.8); x.lineTo(cx + 3, cy + 2.5); x.closePath(); x.fill(); }
    x.fillStyle = rad(0.36, 0.34, 0.2, [[0, 'rgba(150,156,190,0.14)'], [1, 'rgba(150,156,190,0)']]); x.fillRect(0, 0, W, H);
    // the face: thick lips round a wide down-turned mouth (cut out between them), nostril, a very small eye
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(0.150, 0.470)); x.quadraticCurveTo(...P(0.230, 0.450), ...P(0.300, 0.560)); x.quadraticCurveTo(...P(0.220, 0.510), ...P(0.150, 0.530)); x.closePath(); x.fill(); x.restore();
    for (let k = 0.08; k < 0.95; k += 0.11) { const a = qAt([0.150, 0.470], [0.230, 0.450], [0.300, 0.560], k), b = qAt([0.150, 0.530], [0.220, 0.510], [0.300, 0.560], k); needle(K, a[0], a[1], 0.003, 0.022, 0.0016, 'rgba(226,226,214,0.9)'); needle(K, b[0], b[1], 0.003, -0.022, 0.0016, 'rgba(226,226,214,0.9)'); }
    strokeQ(K, [0.146, 0.462], [0.232, 0.438], [0.306, 0.560], '#2a2a32', 13); strokeQ(K, [0.150, 0.452], [0.232, 0.428], [0.300, 0.540], 'rgba(150,154,180,0.4)', 2.4);
    strokeQ(K, [0.148, 0.540], [0.222, 0.524], [0.304, 0.570], '#24242c', 14); strokeQ(K, [0.156, 0.556], [0.222, 0.540], [0.290, 0.580], 'rgba(150,154,180,0.3)', 2.2);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.176, 0.400), 4, 3, 0, 0, 7); x.fill(); });
  { const [cx, cy] = P(0.150, 0.110); x.fillStyle = '#16161a'; x.beginPath(); x.ellipse(cx, cy, 26, 22, 0, 0, 7); x.fill(); } esca(K, glow, 0.146, 0.108, 0.017, [190, 226, 236]);
  fishEye(K, 0.262, 0.372, 6, '#4c4c58', '#000', { pupil: 0.66 });
  return relief(K.c, BODY, { zmax: 0.110, zedge: 0.010, thick: 0.95, eye: [0.262, 0.372], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.7, glow });
}
PAINTED[324] = { paint: paintFootballfish, swim: 'row', pec: [0.520, 0.560, [0.14, 0.14, 0.16]] };

//   Hairy Angler (325, Caulophryne jordani, fresh in a hand): the fin rays are the animal. A brown-black globe with loose
//   wet skin; from its back and its belly stand a dozen or so rays each, enormously long, thin as wire and free of any
//   web, streaming back past the tail (they feel the water); the mouth huge with long thin teeth; a rod with no bulb,
//   only a frayed pale tassel
function paintHairyAngler() {
  const K = canvasKit(325, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.110, 0.440, 1], [0.140, 0.360], [0.220, 0.300], [0.340, 0.280], [0.470, 0.310], [0.560, 0.390], [0.610, 0.450, 1],
    [0.610, 0.520, 1], [0.560, 0.590], [0.470, 0.680], [0.340, 0.720], [0.220, 0.700], [0.140, 0.640], [0.110, 0.560, 1]];
  // the hairs: long free rays from back and belly, each its own length and sag
  for (let i = 0; i < 15; i++) { const k = i / 14, u0 = 0.360 + k * 0.230, v0 = edgeAt(BODY, u0, -1) + 0.008, L = 0.30 + rnd() * 0.16, up = 0.26 - k * 0.14 + rnd() * 0.06; strokeQ(K, [u0, v0], [u0 + L * 0.35, v0 - up], [Math.min(0.992, u0 + L), v0 - up * (0.5 + rnd() * 0.5) + 0.05], `rgba(190,176,160,${0.5 + rnd() * 0.4})`, 1.4 + rnd() * 0.8); }
  for (let i = 0; i < 15; i++) { const k = i / 14, u0 = 0.360 + k * 0.230, v0 = edgeAt(BODY, u0, 1) - 0.008, L = 0.30 + rnd() * 0.16, dn = 0.24 - k * 0.14 + rnd() * 0.06; strokeQ(K, [u0, v0], [u0 + L * 0.35, v0 + dn], [Math.min(0.992, u0 + L), v0 + dn * (0.5 + rnd() * 0.5) - 0.04], `rgba(190,176,160,${0.5 + rnd() * 0.4})`, 1.4 + rnd() * 0.8); }
  fingerTail(K, [0.604, 0.456], [0.604, 0.514], [0.800, 0.380], [0.800, 0.600], 7, '#3a2e26', '#a69686');
  strokeQ(K, [0.190, 0.320], [0.150, 0.200], [0.090, 0.170], 'rgba(150,134,118,0.9)', 2.6);
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.3; strokeQ(K, [0.090, 0.170], [0.090 + Math.cos(a) * 0.02, 0.170 + Math.sin(a) * 0.03], [0.090 + Math.cos(a + 0.3) * 0.045, 0.170 + Math.sin(a + 0.3) * 0.07], 'rgba(226,220,206,0.75)', 1.2); } glow.push([0.088, 0.168, 0.004, [226, 236, 220]]);
  fill(BODY, rad(0.36, 0.48, 0.28, [[0, '#3a2a20'], [0.6, '#22170f'], [1, '#0c0806']]));
  inside(BODY, () => {
    for (let i = 0; i < 24; i++) { const u = 0.2 + rnd() * 0.36, v = 0.32 + rnd() * 0.3, l = 0.03 + rnd() * 0.08, a = rnd() * 3; x.strokeStyle = `rgba(236,220,200,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + Math.cos(a) * l * 0.5, v + Math.sin(a) * l), ...P(u + Math.cos(a + 0.6) * l, v + Math.sin(a + 0.6) * l * 1.4)); x.stroke(); } /* wet skin catching light in folds */
    for (let i = 0; i < 16; i++) { const v = 0.36 + i * 0.022, u = 0.24 + rnd() * 0.1; x.strokeStyle = `rgba(6,4,3,${(0.2 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.4; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.14, v + 0.03 + rnd() * 0.03), ...P(u + 0.3, v + (0.5 - v) * 0.5)); x.stroke(); }
    for (let i = 0; i < 16; i++) { const [cx, cy] = P(0.3 + rnd() * 0.28, 0.34 + rnd() * 0.3); x.fillStyle = '#080504'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.strokeStyle = 'rgba(190,176,160,0.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 10 + rnd() * 12, cy - 14 - rnd() * 14); x.stroke(); } /* small sense hairs on the skin */
    strokeQ(K, [0.290, 0.300], [0.330, 0.500], [0.290, 0.700], 'rgba(6,4,3,0.6)', 2.6); });
  fishEye(K, 0.214, 0.380, 7, '#5a4c40', '#030202', { pupil: 0.66 });
  jaws(K, [0.116, 0.430], [0.112, 0.570], [0.270, 0.620], { bend: 0.034, w: 5, lean: 0.008, bone: 'rgba(60,44,34,0.98)', bone2: 'rgba(90,68,54,0.98)',
    teeth: [...Array(13)].map((_, i) => [0, 0.05 + i * 0.07, 0.030 + (i * 7 % 4) * 0.012, 0.0012]).concat([...Array(13)].map((_, i) => [1, 0.05 + i * 0.07, 0.034 + (i * 5 % 3) * 0.014, 0.0012])) });
  return relief(K.c, BODY, { zmax: 0.090, zedge: 0.010, thick: 0.9, eye: [0.214, 0.380], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.95, glow });
}
PAINTED[325] = { paint: paintHairyAngler, swim: 'row', pec: [0.420, 0.540, [0.2, 0.15, 0.12]] };

//   Whipnose Angler (326, Gigantactis vanhoeffeni; the adult from museum photographs, the fetched picture being a larva): a
//   slim black fish shaped like a tadpole, nothing like the round anglers. The snout runs out to a point and from its very
//   tip springs the rod: a whip three or four times the body's length, with a small slender light and a few threads at
//   its end; small eye; long thin curved teeth on the lower jaw only; a tail of long loose rays
function paintWhipnose() {
  const K = canvasKit(326, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.560, 0.640, 1], [0.600, 0.590], [0.660, 0.560], [0.740, 0.560], [0.820, 0.590], [0.880, 0.640], [0.900, 0.660, 1],
    [0.900, 0.700, 1], [0.880, 0.720], [0.820, 0.770], [0.740, 0.800], [0.660, 0.790], [0.600, 0.740], [0.566, 0.690, 1]];
  rayFin(K, [0.892, 0.664], [0.892, 0.698], [0.990, 0.560], [0.990, 0.820], 9, { len: (k) => 0.7 + 0.3 * Math.abs(k - 0.5) * 2, w: 2.2, col: [120, 120, 130], web: 0.12, free: 0.5 });
  rayFin(K, [0.800, 0.586], [0.870, 0.634], [0.850, 0.500], [0.930, 0.590], 6, { len: (k) => 1 - 0.3 * k, w: 2, col: [120, 120, 130], web: 0.14 });
  rayFin(K, [0.800, 0.776], [0.870, 0.724], [0.850, 0.850], [0.930, 0.770], 6, { len: (k) => 1 - 0.3 * k, w: 2, col: [120, 120, 130], web: 0.14 });
  // the whip: from the snout's tip forward in one long arc across the picture
  { x.strokeStyle = 'rgba(150,150,160,0.9)'; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.562, 0.640)); x.bezierCurveTo(...P(0.440, 0.420), ...P(0.200, 0.100), ...P(0.040, 0.300)); x.stroke(); x.strokeStyle = 'rgba(226,226,236,0.35)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(...P(0.560, 0.636)); x.bezierCurveTo(...P(0.440, 0.414), ...P(0.200, 0.094), ...P(0.040, 0.296)); x.stroke(); }
  for (const [du, dv] of [[-0.020, 0.050], [0.006, 0.060], [-0.030, 0.020]]) strokeQ(K, [0.040, 0.300], [0.040 + du * 0.4, 0.300 + dv * 0.6], [0.040 + du, 0.300 + dv], 'rgba(206,214,220,0.7)', 1.1);
  fill(BODY, lin(0.7, 0.56, 0.7, 0.80, [[0, '#050506'], [0.4, '#18181c'], [0.7, '#1e1e24'], [1, '#060607']]));
  inside(BODY, () => {
    for (let i = 0; i < 500; i++) { const u = 0.56 + rnd() * 0.34, v = 0.56 + rnd() * 0.24; x.fillStyle = `rgba(150,150,166,${(0.04 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), 0.6 + rnd() * 1.2, 0, 7); x.fill(); }
    for (let i = 0; i < 14; i++) { const u = 0.62 + rnd() * 0.22, v = 0.59 + rnd() * 0.05, l = 0.02 + rnd() * 0.06; x.strokeStyle = `rgba(170,174,200,${(0.08 + rnd() * 0.18).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.2)); x.stroke(); }
    strokeQ(K, [0.690, 0.566], [0.714, 0.680], [0.690, 0.790], 'rgba(0,0,0,0.6)', 2.4); });
  esca(K, glow, 0.040, 0.300, 0.007);
  fishEye(K, 0.640, 0.630, 6, '#4c4c58', '#000', { pupil: 0.66 });
  jaws(K, [0.562, 0.646], [0.570, 0.690], [0.670, 0.720], { bend: 0.008, w: 3.6, lean: 0.006, bone: 'rgba(40,40,48,0.98)', bone2: 'rgba(70,70,80,0.98)', teeth: [...Array(9)].map((_, i) => [1, 0.06 + i * 0.1, 0.034 - i * 0.002, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.75, eye: [0.640, 0.630], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.7, glow });
}
PAINTED[326] = { paint: paintWhipnose, swim: 'tail', pec: null };

//   Bulbous Dreamer (536, Oneirodes eschrichtii, a specimen seen face on): black and wet, round as a fist. What the
//   photograph shows is the mouth: very wide, with thick dark lips; over it a short rod that bends forward at an elbow and
//   ends in a pear-shaped bulb, blue-grey, with a small dark tip and two short filaments; a spine above each eye
function paintDreamer() {
  const K = canvasKit(536, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.130, 0.470, 1], [0.160, 0.370], [0.250, 0.290], [0.390, 0.260], [0.530, 0.300], [0.640, 0.390], [0.700, 0.460, 1],
    [0.700, 0.540, 1], [0.640, 0.620], [0.530, 0.720], [0.390, 0.760], [0.250, 0.730], [0.160, 0.650], [0.130, 0.580, 1]];
  fingerTail(K, [0.692, 0.466], [0.692, 0.534], [0.900, 0.380], [0.900, 0.620], 8, '#2a2a30', '#74747e');
  rayFin(K, [0.560, 0.320], [0.650, 0.400], [0.640, 0.230], [0.740, 0.340], 6, { len: (k) => 1 - 0.3 * k, w: 2.8, col: [70, 70, 78], web: 0.26, ray: 0.9 });
  rayFin(K, [0.560, 0.700], [0.650, 0.610], [0.640, 0.800], [0.740, 0.680], 5, { len: (k) => 1 - 0.3 * k, w: 2.8, col: [70, 70, 78], web: 0.26, ray: 0.9 });
  needle(K, 0.300, 0.290, 0.030, -0.070, 0.008, 'rgba(60,60,68,0.95)'); needle(K, 0.304, 0.290, 0.022, -0.054, 0.003, 'rgba(190,190,200,0.5)');
  // the rod: up from the snout, an elbow, then forward to the bulb
  x.strokeStyle = '#3a3a42'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(0.240, 0.300)); x.lineTo(...P(0.200, 0.160)); x.lineTo(...P(0.110, 0.200)); x.stroke(); x.strokeStyle = 'rgba(170,170,190,0.45)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(0.236, 0.296)); x.lineTo(...P(0.198, 0.154)); x.lineTo(...P(0.112, 0.194)); x.stroke();
  for (const [du, dv] of [[-0.040, 0.040], [-0.046, -0.010]]) strokeQ(K, [0.090, 0.208], [0.090 + du * 0.5, 0.208 + dv * 0.3], [0.090 + du, 0.208 + dv], 'rgba(206,214,226,0.7)', 1.4);
  fill(BODY, rad(0.40, 0.46, 0.30, [[0, '#1e1e22'], [0.6, '#111114'], [1, '#050506']]));
  inside(BODY, () => {
    for (let i = 0; i < 26; i++) { const u = 0.2 + rnd() * 0.44, v = 0.30 + rnd() * 0.3, l = 0.03 + rnd() * 0.08, a = rnd() * 3; x.strokeStyle = `rgba(206,210,230,${(0.04 + rnd() * 0.10).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + Math.cos(a) * l * 0.5, v + Math.sin(a) * l), ...P(u + Math.cos(a + 0.5) * l, v + Math.sin(a + 0.5) * l * 1.3)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.16 + rnd() * 0.52, v = 0.28 + rnd() * 0.46, r = 8 + rnd() * 26; x.fillStyle = `rgba(0,0,0,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 9; i++) strokeQ(K, [0.170, 0.640 + i * 0.008], [0.260, 0.690 + i * 0.006], [0.380, 0.700 + i * 0.006], 'rgba(120,120,136,0.14)', 1.4);
    strokeQ(K, [0.350, 0.280], [0.390, 0.500], [0.350, 0.740], 'rgba(0,0,0,0.6)', 2.6); });
  { const { x: c } = K, [cx, cy] = P(0.092, 0.208); c.save(); c.translate(cx, cy); c.rotate(-0.4); const g = c.createRadialGradient(-4, -4, 2, 0, 0, 22); g.addColorStop(0, '#eef4fa'); g.addColorStop(0.5, '#93a6c2'); g.addColorStop(1, '#3a4660'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 17, 23, 0, 0, 7); c.fill(); c.fillStyle = '#14161c'; c.beginPath(); c.ellipse(0, -19, 6, 5, 0, 0, 7); c.fill(); c.restore(); glow.push([0.092, 0.208, 0.013, [176, 206, 240]]); }
  fishEye(K, 0.250, 0.380, 7, '#4c4c58', '#000', { pupil: 0.66 });
  jaws(K, [0.134, 0.450], [0.132, 0.590], [0.330, 0.640], { bend: 0.030, w: 9, lean: 0.006, bone: 'rgba(36,36,42,0.98)', bone2: 'rgba(48,48,56,0.98)',
    teeth: [...Array(11)].map((_, i) => [0, 0.06 + i * 0.08, 0.022 + (i * 7 % 4) * 0.008, 0.0013]).concat([...Array(11)].map((_, i) => [1, 0.06 + i * 0.08, 0.026 + (i * 5 % 3) * 0.010, 0.0013])) });
  return relief(K.c, BODY, { zmax: 0.100, zedge: 0.010, thick: 0.95, eye: [0.250, 0.380], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.95, glow });
}
PAINTED[536] = { paint: paintDreamer, swim: 'row', pec: [0.480, 0.560, [0.14, 0.14, 0.16]] };

//   Kroyer's Deep-sea Angler (538, Ceratias holboelli, a specimen over a rule): the big one, long and black, with skin like
//   wet sandpaper. The mouth stands nearly upright at the front; the rod is the wonder: a long bone that slides in a
//   sheath along the back, standing out behind the head as a thin pale-rose stalk that arches forward to a small dark bulb;
//   two small warts before the fin; and a tail of very long thick black fingers
function paintKroyer() {
  const K = canvasKit(538, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.500, 1], [0.090, 0.420], [0.170, 0.360], [0.300, 0.340], [0.440, 0.380], [0.560, 0.450], [0.660, 0.490], [0.700, 0.496, 1],
    [0.700, 0.560, 1], [0.660, 0.566], [0.560, 0.620], [0.440, 0.700], [0.300, 0.740], [0.170, 0.720], [0.090, 0.660], [0.060, 0.600, 1]];
  fingerTail(K, [0.692, 0.502], [0.692, 0.554], [0.980, 0.380], [0.980, 0.700], 8, '#141418', '#0a0a0c');
  fill([[0.692, 0.500], [0.740, 0.490], [0.760, 0.530], [0.740, 0.570], [0.692, 0.556]], 'rgba(226,230,236,0.8)'); /* the pale root of the tail */
  rayFin(K, [0.560, 0.450], [0.650, 0.488], [0.620, 0.370], [0.720, 0.430], 4, { len: (k) => 1 - 0.2 * k, w: 3.4, col: [30, 30, 36], web: 0.3, ray: 0.95 });
  rayFin(K, [0.560, 0.620], [0.650, 0.568], [0.620, 0.700], [0.720, 0.630], 4, { len: (k) => 1 - 0.2 * k, w: 3.4, col: [30, 30, 36], web: 0.3, ray: 0.95 });
  // the rod: out of the back behind the head, up and forward in an arch, pale rose, to a small dark bulb with a light in it
  { x.strokeStyle = 'rgba(20,20,24,0.95)'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.330, 0.350)); x.quadraticCurveTo(...P(0.380, 0.240), ...P(0.420, 0.200)); x.stroke(); x.strokeStyle = 'rgba(236,196,200,0.95)'; x.lineWidth = 3.6; x.beginPath(); x.moveTo(...P(0.420, 0.200)); x.bezierCurveTo(...P(0.520, 0.100), ...P(0.700, 0.090), ...P(0.720, 0.190)); x.stroke(); }
  fill(BODY, lin(0.4, 0.34, 0.4, 0.74, [[0, '#040405'], [0.4, '#141418'], [0.7, '#1a1a20'], [1, '#050506']]));
  for (const [u, s] of [[0.470, 1], [0.510, 0.8]]) { const [cx, cy] = P(u, edgeAt(BODY, u, -1) + 0.004); x.fillStyle = '#2a2a32'; x.beginPath(); x.ellipse(cx, cy - 7 * s, 9 * s, 12 * s, 0.2, 0, 7); x.fill(); }
  inside(BODY, () => {
    for (let i = 0; i < 2600; i++) { const u = 0.06 + rnd() * 0.64, v = 0.34 + rnd() * 0.4; x.fillStyle = rnd() < 0.6 ? `rgba(110,110,130,${(0.06 + rnd() * 0.18).toFixed(3)})` : `rgba(0,0,0,${(0.2 + rnd() * 0.3).toFixed(3)})`; x.fillRect(u * W, v * H, 1.3, 1.3); } /* the sandpaper skin */
    for (let i = 0; i < 20; i++) { const u = 0.14 + rnd() * 0.44, v = 0.37 + rnd() * 0.1, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(120,110,190,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.3)); x.stroke(); }
    { const [cx, cy] = P(0.420, 0.560); x.fillStyle = 'rgba(190,100,80,0.8)'; x.beginPath(); x.arc(cx + 60, cy + 30, 5, 0, 7); x.fill(); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; x.strokeStyle = 'rgba(110,110,126,0.6)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); x.stroke(); } }
    strokeQ(K, [0.230, 0.350], [0.270, 0.540], [0.230, 0.730], 'rgba(0,0,0,0.6)', 2.6); });
  { const [cx, cy] = P(0.720, 0.196); x.fillStyle = '#0c0c10'; x.beginPath(); x.ellipse(cx, cy, 9, 11, 0, 0, 7); x.fill(); x.fillStyle = '#dfeaf2'; x.beginPath(); x.arc(cx, cy + 5, 3.4, 0, 7); x.fill(); glow.push([0.720, 0.204, 0.0044, [200, 226, 240]]); }
  fishEye(K, 0.150, 0.440, 5, '#3c3c48', '#000', { pupil: 0.66 });
  jaws(K, [0.076, 0.450], [0.062, 0.610], [0.150, 0.660], { bend: 0.036, w: 5, lean: 0.006, bone: 'rgba(40,40,48,0.98)', bone2: 'rgba(60,60,70,0.98)',
    teeth: [...Array(10)].map((_, i) => [0, 0.08 + i * 0.09, 0.016 + (i * 7 % 4) * 0.006, 0.0012]).concat([...Array(10)].map((_, i) => [1, 0.08 + i * 0.09, 0.018 + (i * 5 % 3) * 0.008, 0.0012])) });
  return relief(K.c, BODY, { zmax: 0.074, zedge: 0.008, thick: 0.75, eye: [0.150, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[538] = { paint: paintKroyer, swim: 'row', pec: null };

//   Illuminated Netdevil (537, Linophryne arborifera, a museum specimen in a jar): a short deep head that is nearly all
//   mouth, long thin fangs, the largest in the lower jaw; a horn of bone over each eye; a short rod on the snout with a
//   round bulb; and under the chin its second light, the one that names it: a barbel that divides again and again like
//   a small tree or a root, every twig's tip lit; behind the head the body shrinks to a cone and a narrow tail
function paintNetdevil() {
  const K = canvasKit(537, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.120, 0.400, 1], [0.160, 0.310], [0.260, 0.250], [0.390, 0.250], [0.500, 0.300], [0.600, 0.380], [0.720, 0.420], [0.780, 0.430, 1],
    [0.780, 0.490, 1], [0.720, 0.500], [0.600, 0.540], [0.500, 0.610], [0.390, 0.650], [0.260, 0.640], [0.160, 0.590], [0.120, 0.520, 1]];
  rayFin(K, [0.772, 0.434], [0.772, 0.486], [0.960, 0.360], [0.960, 0.570], 9, { len: (k) => 0.8 + 0.2 * Math.abs(k - 0.5) * 2, w: 2.4, col: [206, 196, 170], web: 0.3, ray: 0.9, free: 0.3 });
  rayFin(K, [0.620, 0.390], [0.700, 0.416], [0.680, 0.320], [0.760, 0.370], 4, { len: (k) => 1 - 0.2 * k, w: 2.4, col: [150, 130, 100], web: 0.3, ray: 0.9 });
  rayFin(K, [0.620, 0.534], [0.700, 0.504], [0.680, 0.610], [0.760, 0.560], 4, { len: (k) => 1 - 0.2 * k, w: 2.4, col: [150, 130, 100], web: 0.3, ray: 0.9 });
  needle(K, 0.330, 0.256, 0.030, -0.080, 0.009, 'rgba(96,76,50,0.95)'); needle(K, 0.334, 0.256, 0.022, -0.062, 0.003, 'rgba(226,210,170,0.5)');
  // the rod and bulb on the snout
  strokeQ(K, [0.190, 0.300], [0.150, 0.200], [0.110, 0.170], '#5a4630', 6); strokeQ(K, [0.188, 0.296], [0.148, 0.196], [0.112, 0.166], 'rgba(226,206,160,0.4)', 1.6);
  // the tree under the chin: a stem that forks and forks; each twig ends in a point of light
  const twig = (u, v, a, l, w, d) => { const u2 = u + Math.cos(a) * l, v2 = v + Math.sin(a) * l * 1.33, mu = (u + u2) / 2 + Math.cos(a + 1.57) * l * 0.18, mv = (v + v2) / 2 + Math.sin(a + 1.57) * l * 0.24; strokeQ(K, [u, v], [mu, mv], [u2, v2], d > 2 ? '#6a543a' : '#a89472', w);
    if (d <= 0) { const [cx, cy] = P(u2, v2); x.fillStyle = '#eef6ee'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); glow.push([u2, v2, 0.003, [206, 240, 220]]); return; }
    const n = d > 2 ? 2 : 2 + (rnd() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) twig(u2, v2, a + (i - (n - 1) / 2) * (0.55 + rnd() * 0.3) + (rnd() - 0.5) * 0.3, l * (0.62 + rnd() * 0.16), Math.max(1, w * 0.68), d - 1); };
  twig(0.200, 0.600, 1.75, 0.075, 5, 4);
  fill(BODY, rad(0.34, 0.42, 0.34, [[0, '#6a4e2c'], [0.6, '#3c2a16'], [1, '#150d06']]));
  inside(BODY, () => {
    for (let i = 0; i < 60; i++) { const u = 0.14 + rnd() * 0.62, v = 0.27 + rnd() * 0.36, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.4 ? `rgba(226,180,110,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(10,6,3,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 14; i++) { const v = 0.30 + i * 0.022, u = 0.30 + rnd() * 0.1; x.strokeStyle = `rgba(10,6,3,${(0.16 + rnd() * 0.24).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.16, v + 0.03), ...P(u + 0.34, v + (0.46 - v) * 0.6)); x.stroke(); }
    for (let i = 0; i < 30; i++) { const u = 0.52 + i * 0.008; x.strokeStyle = 'rgba(10,6,3,0.3)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.39)); x.lineTo(...P(u, 0.46)); x.lineTo(...P(u + 0.008, 0.53)); x.stroke(); }
    // cheek bones under thin skin, the gill opening low behind the head
    for (let i = 0; i < 6; i++) strokeQ(K, [0.260, 0.380 + i * 0.03], [0.330, 0.390 + i * 0.034], [0.400, 0.380 + i * 0.04], 'rgba(226,190,130,0.2)', 1.6);
    strokeQ(K, [0.410, 0.270], [0.450, 0.450], [0.400, 0.640], 'rgba(10,6,3,0.6)', 2.6); });
  esca(K, glow, 0.106, 0.166, 0.012, [220, 236, 206]);
  fishEye(K, 0.250, 0.330, 9, '#7a6240', '#0a0603', { pupil: 0.62 });
  jaws(K, [0.126, 0.390], [0.124, 0.540], [0.330, 0.590], { bend: 0.040, w: 6, lean: 0.010, bone: 'rgba(96,72,44,0.98)', bone2: 'rgba(130,100,64,0.98)',
    teeth: [[0, 0.06, 0.06, 0.0018], [0, 0.16, 0.10, 0.0022], [0, 0.28, 0.05, 0.0016], [0, 0.40, 0.08, 0.002], [0, 0.54, 0.04, 0.0014], [0, 0.68, 0.05, 0.0015], [0, 0.82, 0.03, 0.0012],
      [1, 0.05, 0.07, 0.0018], [1, 0.14, 0.13, 0.0026], [1, 0.26, 0.06, 0.0017], [1, 0.38, 0.11, 0.0024], [1, 0.52, 0.05, 0.0015], [1, 0.66, 0.06, 0.0016], [1, 0.80, 0.03, 0.0012]] });
  return relief(K.c, BODY, { zmax: 0.094, zedge: 0.010, thick: 0.85, eye: [0.250, 0.330], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8, glow });
}
PAINTED[537] = { paint: paintNetdevil, swim: 'row', pec: [0.470, 0.480, [0.36, 0.26, 0.14]] };

//   Wolftrap Angler (452, Lasiognathus saccostoma, the museum's drawing): the upper jaw is the trap. It reaches far out
//   beyond the short lower jaw as two flat blades edged with long hooked teeth that hang down like the bars of a snare;
//   from the head a rod longer than the body, jointed, ending in a light with three bony hooks beyond it (a fishing
//   line with its fly); the body slim and soft behind a narrow head, a horn at the back of the skull
function paintWolftrap() {
  const K = canvasKit(452, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.300, 0.560, 1], [0.340, 0.500], [0.420, 0.460], [0.540, 0.460], [0.680, 0.500], [0.790, 0.540], [0.850, 0.548, 1],
    [0.850, 0.600, 1], [0.790, 0.604], [0.680, 0.650], [0.540, 0.700], [0.430, 0.700], [0.350, 0.670], [0.310, 0.620]];
  rayFin(K, [0.842, 0.552], [0.842, 0.596], [0.980, 0.470], [0.980, 0.690], 9, { len: (k) => 0.85 + 0.15 * Math.abs(k - 0.5) * 2, w: 2.2, col: [150, 150, 150], web: 0.26, free: 0.3 });
  rayFin(K, [0.700, 0.510], [0.780, 0.538], [0.750, 0.420], [0.840, 0.480], 5, { len: (k) => 1 - 0.2 * k, w: 2.2, col: [150, 150, 150], web: 0.26 });
  rayFin(K, [0.700, 0.640], [0.780, 0.606], [0.750, 0.730], [0.840, 0.670], 5, { len: (k) => 1 - 0.2 * k, w: 2.2, col: [150, 150, 150], web: 0.26 });
  needle(K, 0.500, 0.464, 0.040, -0.090, 0.008, 'rgba(70,70,74,0.95)');
  // the trap: the upper jaw's blade running forward past the mouth, its hooked teeth hanging; the short lower jaw under it
  const UA = [0.070, 0.560], UB = [0.200, 0.520], UC = [0.360, 0.600];
  for (let k = 0.03, i = 0; k < 0.86; k += 0.055, i++) { const [u, v] = qAt(UA, UB, UC, k), L = 0.060 + (i * 7 % 4) * 0.022; strokeQ(K, [u, v], [u + 0.010, v + L * 0.7], [u + 0.030, v + L], 'rgba(226,226,214,0.92)', 1.9); }
  strokeQ(K, UA, UB, UC, '#3a3a40', 9); strokeQ(K, [UA[0], UA[1] - 0.008], [UB[0], UB[1] - 0.010], [UC[0], UC[1] - 0.008], 'rgba(190,190,200,0.5)', 2);
  strokeQ(K, [0.220, 0.650], [0.290, 0.660], [0.360, 0.630], '#34343a', 8); for (let i = 0; i < 6; i++) needle(K, 0.236 + i * 0.020, 0.648, -0.004, -0.030, 0.0015, 'rgba(226,226,214,0.9)');
  // the rod: from the crown, forward over the snout, jointed once, to the light; three hooks beyond the light
  x.strokeStyle = '#6a6a72'; x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...P(0.410, 0.462)); x.lineTo(...P(0.300, 0.250)); x.quadraticCurveTo(...P(0.180, 0.100), ...P(0.060, 0.170)); x.stroke();
  for (const [a, l] of [[2.6, 0.05], [3.1, 0.06], [3.6, 0.05]]) { const ex = 0.046 + Math.cos(a) * l, ey = 0.176 + Math.sin(a) * l * 1.5; strokeQ(K, [0.046, 0.176], [0.046 + Math.cos(a) * l * 0.8, 0.176 + Math.sin(a) * l * 0.6], [ex, ey], 'rgba(226,226,214,0.9)', 2); strokeQ(K, [ex, ey], [ex - 0.004, ey + 0.02], [ex + 0.012, ey + 0.024], 'rgba(226,226,214,0.9)', 1.6); }
  fill(BODY, lin(0.5, 0.46, 0.5, 0.70, [[0, '#0c0c0e'], [0.4, '#26262a'], [0.7, '#303036'], [1, '#101012']]));
  inside(BODY, () => {
    for (let i = 0; i < 60; i++) { const u = 0.32 + rnd() * 0.52, v = 0.47 + rnd() * 0.22, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.4 ? `rgba(170,170,186,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(0,0,0,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.8, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 12; i++) { const v = 0.49 + i * 0.016, u = 0.45 + rnd() * 0.08; x.strokeStyle = `rgba(0,0,0,${(0.14 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.14, v + 0.02), ...P(u + 0.3, v + (0.575 - v) * 0.6)); x.stroke(); }
    { const [cx, cy] = P(0.560, 0.590); x.fillStyle = 'rgba(150,150,160,0.4)'; x.beginPath(); x.ellipse(cx + 16, cy, 26, 14, 0.2, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,20,24,0.6)'; x.lineWidth = 1.2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 38, cy - 10 + i * 5); x.stroke(); } }
    strokeQ(K, [0.470, 0.470], [0.500, 0.580], [0.470, 0.690], 'rgba(0,0,0,0.6)', 2.4); });
  esca(K, glow, 0.052, 0.174, 0.009);
  fishEye(K, 0.400, 0.540, 7, '#5c5c68', '#000', { pupil: 0.66 });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.7, eye: [0.400, 0.540], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.7, glow });
}
PAINTED[452] = { paint: paintWolftrap, swim: 'tail', pec: null };

//   Ghostly Seadevil (453, Haplophryne mollis, a specimen over a scale card): an angler with no colour at all. The whole
//   animal is clear as glass tinged with milk: bones, gill arches and the eye's dark ball show through; the only colour is
//   the gut, a blue-black bag; a horn of bone over each eye and at the jaw's corner; a blunt head, a short cone of a
//   body, a pointed clear tail; no real rod, only a small pale knob on the snout
function paintGhostly() {
  const K = canvasKit(453, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.130, 0.480, 1], [0.160, 0.360], [0.260, 0.270], [0.400, 0.250], [0.520, 0.300], [0.620, 0.400], [0.740, 0.460], [0.800, 0.480, 1],
    [0.800, 0.520, 1], [0.740, 0.540], [0.620, 0.600], [0.520, 0.690], [0.400, 0.730], [0.270, 0.720], [0.170, 0.660], [0.130, 0.580, 1]];
  rayFin(K, [0.792, 0.484], [0.792, 0.516], [0.985, 0.440], [0.985, 0.580], 7, { len: (k) => 1 - 0.3 * Math.abs(k - 0.5) * 2, w: 2, col: [226, 230, 226], web: 0.34, free: 0.2 });
  needle(K, 0.300, 0.268, -0.030, -0.090, 0.009, 'rgba(226,230,224,0.7)'); needle(K, 0.360, 0.254, 0.020, -0.070, 0.008, 'rgba(226,230,224,0.6)'); needle(K, 0.200, 0.660, -0.050, 0.050, 0.008, 'rgba(226,230,224,0.6)');
  fill(BODY, rad(0.40, 0.48, 0.34, [[0, '#d8dcd4'], [0.6, '#c2c8c0'], [1, '#a8b0aa']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0, 0, W, H); x.restore(); /* glass: half the picture is given back to the water */
    path(BODY); x.strokeStyle = 'rgba(244,248,244,0.28)'; x.lineWidth = 7; x.stroke(); /* the skin's edge catches light, as a glass rim does */
    // what shows through: the skull's struts, the gill arches as a fan of bows, the spine, the fin's bones
    for (let i = 0; i < 6; i++) strokeQ(K, [0.300, 0.500 + i * 0.012], [0.360 + i * 0.008, 0.560 + i * 0.01], [0.420 + i * 0.01, 0.660 - i * 0.03], 'rgba(120,130,130,0.4)', 2);
    strokeQ(K, [0.180, 0.400], [0.260, 0.320], [0.400, 0.300], 'rgba(110,120,120,0.45)', 3); strokeQ(K, [0.200, 0.560], [0.280, 0.620], [0.400, 0.640], 'rgba(110,120,120,0.4)', 3); strokeQ(K, [0.420, 0.300], [0.460, 0.470], [0.420, 0.650], 'rgba(110,120,120,0.35)', 2.4);
    strokeQ(K, [0.460, 0.440], [0.620, 0.480], [0.795, 0.500], 'rgba(96,106,110,0.6)', 3.4); for (let i = 0; i < 16; i++) { const u = 0.50 + i * 0.018, v = 0.452 + (u - 0.46) * 0.14; x.strokeStyle = 'rgba(96,106,110,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(u, v - 0.03 * (1 - i / 20))); x.lineTo(...P(u + 0.004, v + 0.03 * (1 - i / 20))); x.stroke(); }
    // the gut: the one dark thing, a blue-black bag low in the body, a pale sheen on its wall
    path([[0.440, 0.520], [0.540, 0.500], [0.600, 0.560], [0.560, 0.650], [0.470, 0.670], [0.420, 0.600]]); x.fillStyle = rad(0.50, 0.57, 0.1, [[0, '#2a3470'], [0.6, '#151a40'], [1, '#080a1c']]); x.fill();
    strokeQ(K, [0.450, 0.540], [0.490, 0.515], [0.540, 0.520], 'rgba(170,186,255,0.5)', 3);
    for (let i = 0; i < 40; i++) { const u = 0.16 + rnd() * 0.6, v = 0.28 + rnd() * 0.42, r = 6 + rnd() * 20; x.fillStyle = `rgba(250,252,248,${(0.015 + rnd() * 0.04).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (const [u, v] of [[0.250, 0.470], [0.270, 0.520], [0.230, 0.540]]) { x.fillStyle = 'rgba(60,70,76,0.6)'; x.beginPath(); x.arc(...P(u, v), 6, 0, 7); x.fill(); } /* nostril and pore pits */
    { const [cx, cy] = P(0.150, 0.430); x.fillStyle = '#eef2ee'; x.beginPath(); x.ellipse(cx, cy, 10, 8, 0, 0, 7); x.fill(); glow.push([0.150, 0.430, 0.005, [220, 240, 236]]); } });
  fishEye(K, 0.270, 0.390, 22, '#3c5c7c', '#04060c', { pupil: 0.6 });
  jaws(K, [0.134, 0.470], [0.134, 0.590], [0.250, 0.640], { bend: 0.016, w: 5, lean: 0.004, bone: 'rgba(170,180,176,0.9)', bone2: 'rgba(196,204,200,0.9)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.08 + i * 0.062, 0.016, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.090, zedge: 0.010, thick: 0.85, eye: [0.270, 0.390], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0, glow });
}
PAINTED[453] = { paint: paintGhostly, swim: 'row', pec: [0.470, 0.480, [0.84, 0.86, 0.84]] };

//   Threadfin Dragonfish (447, Echiostoma barbatum, a specimen over a rule): a long violet-black fish. Under the eye a
//   large rose-pink light shaped like a comma; the mouth lined with pink; from the chin a barbel ending in a tuft; the
//   pectoral fin is one very long thread and a few short rays (its name); the flank ruled with fine close rows of
//   points of light; dorsal and anal fins at the tail
function paintThreadfin() {
  const K = canvasKit(447, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.490, 1], [0.060, 0.420], [0.120, 0.380], [0.240, 0.370], [0.500, 0.390], [0.740, 0.440], [0.860, 0.480], [0.890, 0.486, 1],
    [0.890, 0.530, 1], [0.860, 0.536], [0.740, 0.580], [0.500, 0.630], [0.240, 0.640], [0.130, 0.620], [0.064, 0.580], [0.044, 0.540, 1]];
  const RAY = [110, 90, 150];
  rayFin(K, [0.882, 0.490], [0.882, 0.526], [0.985, 0.400], [0.985, 0.620], 12, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.3, ray: 0.9 });
  rayFin(K, [0.740, 0.444], [0.850, 0.478], [0.790, 0.340], [0.890, 0.430], 12, { len: (k) => 1 - 0.4 * k, w: 1.5, col: RAY, web: 0.28, ray: 0.9, free: 0.3 });
  rayFin(K, [0.720, 0.588], [0.850, 0.540], [0.770, 0.700], [0.890, 0.590], 13, { len: (k) => 1 - 0.4 * k, w: 1.5, col: RAY, web: 0.28, ray: 0.9, free: 0.3 });
  strokeQ(K, [0.200, 0.600], [0.330, 0.800], [0.560, 0.860], 'rgba(170,150,206,0.8)', 1.6); for (let i = 0; i < 3; i++) strokeQ(K, [0.204, 0.604], [0.240, 0.680 + i * 0.01], [0.290 + i * 0.01, 0.720], 'rgba(150,130,190,0.6)', 1.2);
  strokeQ(K, [0.070, 0.590], [0.060, 0.720], [0.110, 0.800], 'rgba(170,150,206,0.85)', 2); for (let i = 0; i < 5; i++) strokeQ(K, [0.110, 0.800], [0.116 + i * 0.006, 0.83], [0.100 + i * 0.012, 0.87], 'rgba(226,206,236,0.7)', 1); glow.push([0.110, 0.802, 0.004, [226, 190, 236]]);
  fill(BODY, lin(0.4, 0.37, 0.4, 0.64, [[0, '#07050e'], [0.3, '#22183c'], [0.6, '#2c2048'], [1, '#0a0714']]));
  inside(BODY, () => {
    for (let i = 0; i < 26; i++) { const u = 0.2 + rnd() * 0.64, v = 0.40 + (u - 0.2) * 0.08 + rnd() * 0.04, l = 0.04 + rnd() * 0.12; x.strokeStyle = `rgba(170,140,255,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    for (let i = 0; i < 46; i++) { const u = 0.22 + i * 0.0142; x.strokeStyle = 'rgba(2,1,6,0.5)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.39 + (u - 0.22) * 0.12)); x.lineTo(...P(u, 0.51)); x.lineTo(...P(u + 0.008, 0.63 - (u - 0.22) * 0.14)); x.stroke(); }
    // the lights: close rows of fine points, each row its own uneven spacing; a brighter row along the belly
    for (const [v0, slope, st, r] of [[0.560, -0.07, 0.011, 0.0018], [0.590, -0.09, 0.014, 0.0022], [0.470, 0.03, 0.019, 0.0014]]) { let u = 0.150; while (u < 0.87) { const v = v0 + (u - 0.15) * slope + (rnd() - 0.5) * 0.005, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r * W * 1.6, 0, 7); x.fill(); x.fillStyle = '#d6ccf0'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [176, 160, 246]]); u += st * (0.7 + rnd() * 0.7); } }
    strokeQ(K, [0.210, 0.376], [0.236, 0.510], [0.206, 0.636], 'rgba(150,130,226,0.35)', 2);
    // the rose light under the eye: a comma
    { const [cx, cy] = P(0.120, 0.500); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx + 4, cy, 28, 13, 0.3, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 6, cy - 3, 1, cx, cy, 24); g.addColorStop(0, '#ffe0e6'); g.addColorStop(0.5, '#f090a4'); g.addColorStop(1, '#8a3450'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - 20, cy - 4); x.quadraticCurveTo(cx - 6, cy - 12, cx + 6, cy - 4); x.quadraticCurveTo(cx + 22, cy + 4, cx + 26, cy + 10); x.quadraticCurveTo(cx + 4, cy + 10, cx - 20, cy - 4); x.fill(); glow.push([0.118, 0.498, 0.010, [255, 150, 176]]); }
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.058, 0.450), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.118, 0.438, 13, '#6c5c96', '#030208', { pupil: 0.62 });
  jaws(K, [0.042, 0.494], [0.048, 0.540], [0.196, 0.590], { bend: 0.010, w: 3.6, lean: 0.004, bone: 'rgba(206,110,130,0.95)', bone2: 'rgba(170,84,106,0.95)',
    teeth: [[0, 0.06, 0.03, 0.0013], [0, 0.18, 0.05, 0.0016], [0, 0.3, 0.026, 0.0012], [0, 0.44, 0.034, 0.0013], [0, 0.58, 0.02, 0.001], [0, 0.72, 0.022, 0.001], [0, 0.86, 0.014, 0.001], [1, 0.05, 0.04, 0.0014], [1, 0.16, 0.026, 0.0012], [1, 0.28, 0.05, 0.0016], [1, 0.42, 0.024, 0.0011], [1, 0.56, 0.03, 0.0012], [1, 0.7, 0.018, 0.001], [1, 0.84, 0.014, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.7, eye: [0.118, 0.438], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9, glow });
}
PAINTED[447] = { paint: paintThreadfin, swim: 'tail', pec: null };

//   Snaggletooth (488, Astronesthes niger, a specimen over a rule): the stout dark one of the dragonfish kin. Violet-
//   black; the teeth are what you see: long curved fangs set unevenly, the front ones crossing outside the lips (its
//   name); a short barbel under the chin with a small swollen tip; the dorsal fin stands at mid length, not at the tail,
//   with a little fatty fin behind it; long thin pelvic rays; small lights in two rows low on the body
function paintSnaggletooth() {
  const K = canvasKit(488, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.480, 1], [0.064, 0.400], [0.130, 0.340], [0.260, 0.320], [0.460, 0.340], [0.680, 0.400], [0.820, 0.450], [0.864, 0.456, 1],
    [0.864, 0.520, 1], [0.820, 0.530], [0.680, 0.590], [0.460, 0.650], [0.260, 0.660], [0.140, 0.640], [0.070, 0.590], [0.046, 0.540, 1]];
  const RAY = [120, 100, 170];
  rayFin(K, [0.854, 0.460], [0.854, 0.516], [0.985, 0.350], [0.985, 0.640], 16, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.3, ray: 0.9, free: 0.3 });
  rayFin(K, [0.480, 0.344], [0.620, 0.384], [0.520, 0.180], [0.720, 0.340], 15, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.26, ray: 0.9, free: 0.35 });
  fill([[0.740, 0.420], [0.770, 0.370], [0.790, 0.438]], 'rgba(120,100,170,0.5)');
  rayFin(K, [0.660, 0.600], [0.800, 0.540], [0.700, 0.740], [0.850, 0.600], 14, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.26, ray: 0.9, free: 0.35 });
  for (let i = 0; i < 5; i++) strokeQ(K, [0.440, 0.650], [0.480 + i * 0.016, 0.760], [0.540 + i * 0.03, 0.860 - i * 0.02], 'rgba(150,130,200,0.75)', 1.3);
  strokeQ(K, [0.076, 0.596], [0.080, 0.680], [0.110, 0.730], 'rgba(170,150,206,0.85)', 2.2); { const [cx, cy] = P(0.112, 0.736); x.fillStyle = '#e2d8f0'; x.beginPath(); x.ellipse(cx, cy, 5, 7, -0.4, 0, 7); x.fill(); glow.push([0.112, 0.736, 0.004, [206, 190, 246]]); }
  fill(BODY, lin(0.4, 0.32, 0.4, 0.66, [[0, '#06040c'], [0.3, '#1c1436'], [0.6, '#261c44'], [1, '#090612']]));
  inside(BODY, () => {
    for (let i = 0; i < 26; i++) { const u = 0.22 + rnd() * 0.6, v = 0.36 + (u - 0.22) * 0.12 + rnd() * 0.04, l = 0.04 + rnd() * 0.12; x.strokeStyle = `rgba(160,130,255,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.12)); x.stroke(); }
    for (let r = 0; r < 9; r++) for (let i = 0; i < 34; i++) { const u = 0.26 + i * 0.0172 + (r % 2) * 0.0086, v = 0.345 + r * 0.033 + (u - 0.26) * 0.1 * (1 - r / 4); if (rnd() < 0.3) continue; x.strokeStyle = `rgba(2,1,6,${(0.25 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u, v - 0.014)); x.lineTo(...P(u + 0.008, v)); x.lineTo(...P(u, v + 0.014)); x.stroke(); } /* six-sided scale marks, faint */
    for (const [v0, slope, st, r] of [[0.600, -0.10, 0.020, 0.0024], [0.636, -0.13, 0.024, 0.0026]]) { let u = 0.140; while (u < 0.84) { const v = v0 + (u - 0.14) * slope + (rnd() - 0.5) * 0.006, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r * W * 1.6, 0, 7); x.fill(); x.fillStyle = '#d6ccf0'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [176, 160, 246]]); u += st * (0.7 + rnd() * 0.7); } }
    { const [cx, cy] = P(0.150, 0.500); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, cy, 11, 8, 0.2, 0, 7); x.fill(); x.fillStyle = '#e6dcf6'; x.beginPath(); x.ellipse(cx, cy, 6.5, 4.4, 0.2, 0, 7); x.fill(); glow.push([0.150, 0.500, 0.006, [206, 190, 250]]); }
    strokeQ(K, [0.226, 0.326], [0.256, 0.490], [0.226, 0.656], 'rgba(150,130,226,0.35)', 2.2);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.060, 0.440), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.136, 0.420, 17, '#8a7cb4', '#030208', { pupil: 0.6 });
  jaws(K, [0.042, 0.484], [0.050, 0.540], [0.200, 0.600], { bend: 0.012, w: 4, lean: 0.006, bone: 'rgba(50,36,84,0.98)', bone2: 'rgba(76,60,116,0.98)',
    teeth: [[0, 0.05, 0.080, 0.0022], [0, 0.15, 0.040, 0.0014], [0, 0.26, 0.070, 0.002], [0, 0.40, 0.03, 0.0012], [0, 0.54, 0.044, 0.0014], [0, 0.68, 0.02, 0.001], [0, 0.82, 0.02, 0.001],
      [1, 0.04, 0.060, 0.0018], [1, 0.13, 0.100, 0.0024], [1, 0.25, 0.04, 0.0014], [1, 0.37, 0.074, 0.002], [1, 0.52, 0.03, 0.0012], [1, 0.66, 0.04, 0.0013], [1, 0.8, 0.02, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.65, eye: [0.136, 0.420], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9, glow });
}
PAINTED[488] = { paint: paintSnaggletooth, swim: 'tail', pec: [0.240, 0.580, [0.3, 0.26, 0.5]] };

// (7.18.8) Ordinary kinds for the legends, and the gulpers, each painted alone from its photograph (iNaturalist).
//   West Indian Ocean Coelacanth (515, Latimeria chalumnae, alive under a ledge): a heavy steel-blue fish in big rough
//   scales, splashed with irregular white flecks, no two alike (divers tell the animals apart by them); a deep armoured
//   head with a wide mouth; fins on fleshy lobes like stub limbs: two under the belly, one behind them, two on the back;
//   the tail broad, in three parts, with a small tuft at its very middle
function paintCoelacanth() {
  const K = canvasKit(515, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.060, 0.410], [0.130, 0.330], [0.260, 0.290], [0.460, 0.290], [0.660, 0.330], [0.790, 0.390], [0.850, 0.400, 1],
    [0.850, 0.600, 1], [0.790, 0.610], [0.660, 0.660], [0.460, 0.700], [0.260, 0.700], [0.140, 0.660], [0.066, 0.590]];
  const FIN = [70, 96, 130];
  // the tail: three parts: a broad fan above, one below, the small middle tuft
  rayFin(K, [0.800, 0.396], [0.850, 0.470], [0.900, 0.250], [0.960, 0.440], 16, { len: (k) => 0.85 + 0.15 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.6, ray: 0.9, free: 0.14 });
  rayFin(K, [0.800, 0.604], [0.850, 0.530], [0.900, 0.750], [0.960, 0.560], 16, { len: (k) => 0.85 + 0.15 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.6, ray: 0.9, free: 0.14 });
  fill([[0.846, 0.470], [0.930, 0.476], [0.930, 0.524], [0.846, 0.530]], '#3c5674'); rayFin(K, [0.930, 0.478], [0.930, 0.522], [0.990, 0.440], [0.990, 0.560], 9, { len: (k) => 1, w: 1.8, col: FIN, web: 0.5, ray: 0.9 });
  // lobed fins: a fleshy scaled stalk, then a fan of rays from its end
  const lobe = (bu, bv, a, L, w, fanL) => { const eu = bu + Math.cos(a) * L, ev = bv + Math.sin(a) * L * 1.6, nx = -Math.sin(a) * w, ny = Math.cos(a) * w * 1.6; rayFin(K, [eu - nx, ev - ny], [eu + nx, ev + ny], [eu + Math.cos(a - 0.5) * fanL, ev + Math.sin(a - 0.5) * fanL * 1.6], [eu + Math.cos(a + 0.5) * fanL, ev + Math.sin(a + 0.5) * fanL * 1.6], 12, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.9, col: FIN, web: 0.55, ray: 0.9, free: 0.16 });
    fill([[bu - nx * 1.3, bv - ny * 1.3], [eu - nx, ev - ny], [eu + Math.cos(a) * 0.012, ev + Math.sin(a) * 0.02], [eu + nx, ev + ny], [bu + nx * 1.3, bv + ny * 1.3]], '#34506e'); for (let i = 0; i < 4; i++) { const k = 0.2 + i * 0.22; strokeQ(K, [bu + (eu - bu) * k - nx, bv + (ev - bv) * k - ny], [bu + (eu - bu) * (k + 0.1), bv + (ev - bv) * (k + 0.1)], [bu + (eu - bu) * k + nx, bv + (ev - bv) * k + ny], 'rgba(10,20,34,0.5)', 1.3); } };
  lobe(0.300, 0.680, 1.2, 0.060, 0.016, 0.10); lobe(0.520, 0.690, 1.25, 0.056, 0.015, 0.09); lobe(0.680, 0.650, 1.0, 0.050, 0.014, 0.08); lobe(0.640, 0.330, -1.0, 0.050, 0.014, 0.08);
  rayFin(K, [0.360, 0.292], [0.460, 0.292], [0.380, 0.130], [0.520, 0.250], 9, { len: (k) => 1 - 0.4 * k, w: 2.4, col: FIN, web: 0.5, ray: 0.95 });
  fill(BODY, lin(0.4, 0.29, 0.4, 0.70, [[0, '#101c30'], [0.3, '#2c4466'], [0.6, '#3a5678'], [1, '#16263c']]));
  inside(BODY, () => {
    for (let r = 0; r < 9; r++) for (let i = 0; i < 17; i++) { const u = 0.27 + i * 0.036 + (r % 2) * 0.018, v = 0.315 + r * 0.045 + (rnd() - 0.5) * 0.006; const [cx, cy] = P(u, v); x.strokeStyle = `rgba(6,12,24,${(0.4 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, 20, 15, 0, -1.3, 1.3); x.stroke();
      for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(120,150,190,${(0.10 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.arc(cx - 12 + rnd() * 26, cy - 10 + rnd() * 20, 1 + rnd() * 1.4, 0, 7); x.fill(); } /* the scales' rough beads */ }
    // the white flecks: ragged patches, a few large, many small, never round
    for (let i = 0; i < 46; i++) { const big = rnd() < 0.25, u = 0.08 + rnd() * 0.74, v = 0.31 + rnd() * 0.37, r = big ? 8 + rnd() * 9 : 2.5 + rnd() * 5, n = 8 + (rnd() * 5 | 0); x.fillStyle = `rgba(226,234,242,${(0.34 + rnd() * 0.36).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.45 + rnd() * 0.8), [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    for (let i = 0; i < 50; i++) { const u = 0.1 + rnd() * 0.72, v = 0.3 + rnd() * 0.4, r = 8 + rnd() * 26; x.fillStyle = `rgba(4,8,16,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.8, 0, 0, 7); x.fill(); }
    // the head: plates of bone with pitted faces, the cheek in three pieces, the gill cover a broad flap
    for (const pts of [[[0.110, 0.430], [0.200, 0.400], [0.220, 0.500], [0.130, 0.530]], [[0.130, 0.540], [0.222, 0.510], [0.236, 0.600], [0.160, 0.640]], [[0.210, 0.330], [0.262, 0.320], [0.272, 0.480], [0.226, 0.490]]]) { path(pts); x.fillStyle = 'rgba(90,120,160,0.35)'; x.fill(); path(pts); x.strokeStyle = 'rgba(6,12,24,0.75)'; x.lineWidth = 2.4; x.stroke(); for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(6,12,24,0.5)'; x.beginPath(); x.arc(...P(pts[0][0] + rnd() * 0.08, pts[0][1] + rnd() * 0.09), 1.6, 0, 7); x.fill(); } }
    strokeQ(K, [0.266, 0.300], [0.310, 0.500], [0.266, 0.696], 'rgba(6,12,24,0.8)', 3.4); strokeQ(K, [0.272, 0.310], [0.316, 0.500], [0.272, 0.686], 'rgba(150,180,220,0.3)', 1.6);
    x.fillStyle = '#04080e'; x.beginPath(); x.ellipse(...P(0.064, 0.450), 4.5, 3.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.146, 0.400, 20, '#9ab4c2', '#04080e', { pupil: 0.56 });
  jaws(K, [0.042, 0.506], [0.052, 0.570], [0.170, 0.620], { bend: 0.010, w: 6, lean: 0.001, bone: 'rgba(40,60,90,0.98)', bone2: 'rgba(60,84,116,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.010, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.066, zedge: 0.008, thick: 0.7, eye: [0.146, 0.400], scales: [0.4, 0.2, 0.03, 0.05, 0.1], gloss: 0.7 });
}
PAINTED[515] = { paint: paintCoelacanth, swim: 'row', pec: [0.300, 0.540, [0.26, 0.36, 0.5]] };

//   Smooth-head Blobfish (514, Psychrolutes marcidus, a fresh specimen from above and the side): in the water it is not the
//   sagging face of the jokes but a tadpole of soft flesh: a broad smooth head with a wide low mouth, small dark eyes
//   set apart, loose lilac-grey skin with a pink flush, big rounded pectoral fins like mittens, and a body that
//   narrows quickly to a small fan of a tail
function paintBlobfish() {
  const K = canvasKit(514, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.500], [0.070, 0.390], [0.140, 0.300], [0.280, 0.270], [0.420, 0.310], [0.560, 0.390], [0.720, 0.440], [0.800, 0.450, 1],
    [0.800, 0.540, 1], [0.720, 0.550], [0.560, 0.610], [0.420, 0.690], [0.280, 0.720], [0.150, 0.700], [0.080, 0.620]];
  const FIN = [150, 120, 160];
  rayFin(K, [0.790, 0.456], [0.790, 0.534], [0.960, 0.360], [0.960, 0.640], 14, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.6, ray: 0.8, free: 0.1 });
  rayFin(K, [0.520, 0.370], [0.700, 0.436], [0.560, 0.280], [0.740, 0.370], 16, { len: (k) => 0.7 + 0.3 * Math.sin(k * 3.14), w: 1.8, col: FIN, web: 0.55, ray: 0.8, free: 0.1 });
  rayFin(K, [0.560, 0.612], [0.700, 0.556], [0.600, 0.700], [0.740, 0.620], 12, { len: (k) => 0.7 + 0.3 * Math.sin(k * 3.14), w: 1.8, col: FIN, web: 0.55, ray: 0.8, free: 0.1 });
  fill(BODY, rad(0.34, 0.46, 0.4, [[0, '#b8a4c6'], [0.5, '#9a86b0'], [1, '#6a5880']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.07 + rnd() * 0.72, v = 0.28 + rnd() * 0.44, r = 8 + rnd() * 30; x.fillStyle = rnd() < 0.4 ? `rgba(236,180,206,${(0.04 + rnd() * 0.10).toFixed(3)})` : rnd() < 0.5 ? `rgba(70,50,96,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(240,236,246,${(0.03 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    // loose skin: soft folds over the head and down the body; fine pale vessels
    for (let i = 0; i < 16; i++) { const v = 0.32 + i * 0.024, u = 0.10 + rnd() * 0.1; x.strokeStyle = `rgba(60,40,84,${(0.10 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.03 * Math.sin(i)), ...P(u + 0.5, v + (0.5 - v) * 0.7)); x.stroke(); }
    for (let i = 0; i < 10; i++) { let u = 0.12 + rnd() * 0.4, v = 0.3 + rnd() * 0.3; for (let k = 0; k < 6; k++) { const u2 = u + 0.02 + rnd() * 0.03, v2 = v + (rnd() - 0.5) * 0.05; x.strokeStyle = `rgba(250,220,236,${(0.16 - k * 0.02).toFixed(3)})`; x.lineWidth = 1.4 - k * 0.15; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); u = u2; v = v2; } }
    x.fillStyle = rad(0.24, 0.36, 0.14, [[0, 'rgba(244,236,250,0.22)'], [1, 'rgba(244,236,250,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(50,34,70,0.5)'; x.beginPath(); x.arc(...P(0.090 + i * 0.018, 0.440 - Math.sin(i * 0.3) * 0.04), 2, 0, 7); x.fill(); } /* pores over the lip */
    x.fillStyle = '#2a1c3a'; x.beginPath(); x.ellipse(...P(0.110, 0.420), 4, 3, 0, 0, 7); x.fill(); });
  // the mitten: a big rounded pectoral fin laid on the flank
  { const c = K.x, [cx, cy] = K.P(0.400, 0.560); c.save(); c.translate(cx, cy); c.rotate(0.35); c.fillStyle = 'rgba(120,96,140,0.92)'; c.beginPath(); c.ellipse(60, 0, 86, 56, 0, 0, 7); c.fill(); for (let i = 0; i < 15; i++) { const a = -0.8 + i * 0.115; c.strokeStyle = 'rgba(226,206,236,0.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 142, Math.sin(a) * 70); c.stroke(); } c.strokeStyle = 'rgba(50,34,70,0.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(60, 0, 86, 56, 0, 0, 7); c.stroke(); c.restore(); }
  fishEye(K, 0.200, 0.390, 11, '#3a2c4c', '#0a0612', { pupil: 0.62 });
  jaws(K, [0.062, 0.520], [0.070, 0.560], [0.250, 0.600], { bend: 0.004, w: 8, lean: 0.001, bone: 'rgba(150,126,170,0.98)', bone2: 'rgba(170,146,186,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.090, zedge: 0.010, thick: 0.95, eye: [0.200, 0.390], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[514] = { paint: paintBlobfish, swim: 'row', pec: null };

//   Blob Sculpin (451, Psychrolutes phrictus, alive on rock, facing the camera): a boulder of a head. Grey, mottled pale
//   and dark like lichen on stone, set all over with small fleshy points; the mouth a long down-turned line across the
//   whole face; small eyes high and far apart; pectoral fins like great fans spread to each side; behind the head
//   almost nothing: a short tail and a low fin
function paintBlobSculpin() {
  const K = canvasKit(451, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.070, 0.520], [0.080, 0.380], [0.160, 0.260], [0.320, 0.220], [0.480, 0.260], [0.600, 0.360], [0.740, 0.440], [0.810, 0.456, 1],
    [0.810, 0.540, 1], [0.740, 0.556], [0.600, 0.640], [0.480, 0.740], [0.320, 0.780], [0.170, 0.750], [0.090, 0.650]];
  const FIN = [130, 134, 130];
  rayFin(K, [0.800, 0.460], [0.800, 0.536], [0.970, 0.370], [0.970, 0.630], 14, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2.2, col: FIN, web: 0.55, ray: 0.9, free: 0.12 });
  rayFin(K, [0.440, 0.250], [0.720, 0.430], [0.520, 0.130], [0.780, 0.350], 20, { len: (k) => 0.7 + 0.3 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.5, ray: 0.9, free: 0.14 });
  rayFin(K, [0.600, 0.642], [0.720, 0.566], [0.640, 0.740], [0.770, 0.640], 10, { len: (k) => 0.7 + 0.3 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.5, ray: 0.9, free: 0.14 });
  fill(BODY, rad(0.34, 0.48, 0.42, [[0, '#a2a69e'], [0.5, '#7a7e78'], [1, '#444842']]));
  inside(BODY, () => {
    for (let i = 0; i < 260; i++) { const u = 0.07 + rnd() * 0.74, v = 0.23 + rnd() * 0.54, r = 4 + rnd() * rnd() * 34, d = rnd(); x.fillStyle = d < 0.45 ? `rgba(30,32,30,${(0.06 + rnd() * 0.16).toFixed(3)})` : `rgba(226,230,220,${(0.05 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); const n = 6 + (rnd() * 4 | 0); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.5 + rnd() * 0.7), [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); } /* lichen mottling */
    for (let i = 0; i < 130; i++) { const u = 0.08 + rnd() * 0.6, v = 0.24 + rnd() * 0.5, [cx, cy] = P(u, v), r = 2 + rnd() * 3; x.fillStyle = 'rgba(20,22,20,0.45)'; x.beginPath(); x.arc(cx + 1, cy + 1.5, r, 0, 7); x.fill(); x.fillStyle = 'rgba(214,218,208,0.75)'; x.beginPath(); x.moveTo(cx - r, cy + r * 0.6); x.lineTo(cx, cy - r * 1.4); x.lineTo(cx + r, cy + r * 0.6); x.closePath(); x.fill(); } /* small fleshy points */
    x.fillStyle = rad(0.26, 0.34, 0.16, [[0, 'rgba(236,240,230,0.2)'], [1, 'rgba(236,240,230,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = '#16181a'; x.beginPath(); x.ellipse(...P(0.110, 0.440), 4.5, 3.4, 0, 0, 7); x.fill(); });
  // the fan: one great pectoral fin spread on the flank, its rays thick, its edge scalloped
  { const c = K.x, [cx, cy] = K.P(0.430, 0.560); c.save(); c.translate(cx, cy); c.rotate(0.3); c.fillStyle = 'rgba(96,100,96,0.94)'; c.beginPath(); c.moveTo(0, -30); for (let i = 0; i <= 14; i++) { const a = -1.0 + i * 0.143, r = 150 + (i % 2) * 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.62); } c.lineTo(0, 30); c.closePath(); c.fill(); for (let i = 0; i <= 14; i++) { const a = -1.0 + i * 0.143; c.strokeStyle = 'rgba(214,218,208,0.5)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 152, Math.sin(a) * 152 * 0.62); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(20,22,20,0.3)'; c.beginPath(); c.arc(20 + Math.random() * 0 + (i * 37 % 120), -50 + (i * 53 % 100), 3 + (i % 4), 0, 7); c.fill(); } c.restore(); }
  fishEye(K, 0.210, 0.340, 12, '#5c6468', '#0a0c0c', { pupil: 0.6 });
  jaws(K, [0.072, 0.520], [0.082, 0.570], [0.300, 0.650], { bend: 0.002, w: 9, lean: 0.001, bone: 'rgba(96,100,96,0.98)', bone2: 'rgba(130,134,128,0.98)', teeth: [...Array(16)].map((_, i) => [i % 2, 0.05 + i * 0.058, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.100, zedge: 0.010, thick: 0.95, eye: [0.210, 0.340], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6 });
}
PAINTED[451] = { paint: paintBlobSculpin, swim: 'row', pec: null };

//   Tripod Fish (110, Bathypterois grallator, alive, standing over the mud): a slim pale fish held up off the bottom on
//   three stilts: the two pelvic fins and the lower lobe of the tail each run out into one stiff ray longer than the
//   body; it faces the current with its pectoral fins raised over its back like aerials, their long rays spread; the
//   eyes are specks; the body bluish white, darker along the back
function paintTripod() {
  const K = canvasKit(110, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.200, 0.300, 1], [0.240, 0.270], [0.320, 0.250], [0.460, 0.250], [0.600, 0.270], [0.700, 0.290], [0.740, 0.294, 1],
    [0.740, 0.330, 1], [0.700, 0.336], [0.600, 0.360], [0.460, 0.380], [0.320, 0.380], [0.250, 0.360], [0.206, 0.330, 1]];
  const RAY = [206, 220, 232];
  // the three stilts: stiff, a little bowed, each ending in a small pad
  for (const [a, b, c] of [[[0.400, 0.380], [0.330, 0.640], [0.300, 0.950]], [[0.420, 0.380], [0.400, 0.660], [0.430, 0.950]], [[0.736, 0.326], [0.800, 0.640], [0.860, 0.950]]]) { strokeQ(K, a, b, c, 'rgba(206,220,232,0.92)', 3.2); strokeQ(K, a, b, c, 'rgba(255,255,255,0.4)', 1); const [cx, cy] = P(c[0], c[1]); x.fillStyle = 'rgba(226,236,244,0.9)'; x.beginPath(); x.ellipse(cx, cy, 6, 3, 0, 0, 7); x.fill(); }
  rayFin(K, [0.732, 0.298], [0.732, 0.318], [0.860, 0.200], [0.840, 0.300], 9, { len: (k) => 1 - 0.3 * k, w: 1.6, col: RAY, web: 0.24 });
  rayFin(K, [0.480, 0.252], [0.560, 0.262], [0.500, 0.130], [0.620, 0.230], 10, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.24 });
  rayFin(K, [0.600, 0.360], [0.690, 0.338], [0.620, 0.440], [0.720, 0.370], 9, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.2 });
  // the aerials: the pectoral rays lifted up and forward over the back, long and separate
  for (let i = 0; i < 9; i++) { const a = -2.3 + i * 0.16, L = 0.20 + (i % 3) * 0.03; strokeQ(K, [0.320, 0.300], [0.320 + Math.cos(a) * L * 0.5, 0.300 + Math.sin(a) * L * 0.9], [0.320 + Math.cos(a - 0.2) * L, 0.300 + Math.sin(a - 0.2) * L * 1.33], `rgba(206,220,232,${0.6 + (i % 2) * 0.25})`, 1.5); }
  fill(BODY, lin(0.4, 0.25, 0.4, 0.38, [[0, '#4c5c70'], [0.3, '#9fb0c4'], [0.6, '#d0dae4'], [1, '#8c9cb0']]));
  inside(BODY, () => {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 50; i++) { const u = 0.29 + i * 0.0092 + (r % 2) * 0.0046, v = 0.262 + r * 0.019 + (u - 0.29) * 0.04; if (rnd() < 0.2) continue; x.strokeStyle = `rgba(40,56,76,${(0.2 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 0.9; x.beginPath(); x.ellipse(...P(u, v), 4.6, 6.5, 0, -1.2, 1.2); x.stroke(); }
    for (let i = 0; i < 40; i++) { const u = 0.22 + rnd() * 0.5, v = 0.26 + rnd() * 0.11, r = 5 + rnd() * 16; x.fillStyle = rnd() < 0.5 ? `rgba(30,44,64,${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(250,252,255,${(0.05 + rnd() * 0.1).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.286, 0.256], [0.304, 0.316], [0.286, 0.376], 'rgba(30,44,64,0.6)', 2);
    x.fillStyle = '#16202c'; x.beginPath(); x.ellipse(...P(0.216, 0.300), 2.6, 2, 0, 0, 7); x.fill(); });
  fishEye(K, 0.250, 0.296, 4, '#3c4c60', '#04080c', { pupil: 0.7 });
  jaws(K, [0.202, 0.306], [0.208, 0.326], [0.270, 0.342], { bend: 0.002, w: 2.8, lean: 0.001, bone: 'rgba(110,126,146,0.97)', bone2: 'rgba(150,166,184,0.97)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.7, eye: [0.250, 0.296], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.85 });
}
PAINTED[110] = { paint: paintTripod, swim: 'tail', pec: null };

//   Pelican Eel (512, Eurypharynx pelecanoides, a specimen laid out over a scale): nearly all of it is mouth and tail. The
//   jaws are two thin rods as long as a quarter of the animal, hinged far back, with a black skin pouch slung between
//   them like a pelican's; the skull is a small knob at the very front with two pinprick eyes; behind the hinge the
//   body is a thin black whip that runs out to a hair, with a small pink-red light at its tip
function paintPelican() {
  const K = canvasKit(512, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.300, 1], [0.090, 0.290], [0.200, 0.330], [0.320, 0.390], [0.400, 0.420], [0.600, 0.450], [0.800, 0.490], [0.960, 0.540, 1],
    [0.800, 0.510], [0.600, 0.480], [0.420, 0.470], [0.340, 0.520], [0.260, 0.640], [0.190, 0.720], [0.120, 0.700, 1], [0.070, 0.560], [0.048, 0.400]];
  fringe(K, [[0.400, 0.422], [0.600, 0.452], [0.800, 0.492], [0.950, 0.538]], (k) => 0.030 * (1 - k * 0.9), { col: [60, 50, 60], n: 150, a: 0.7, lean: 0.010 });
  fringe(K, [[0.420, 0.468], [0.600, 0.478], [0.800, 0.508], [0.950, 0.541]], (k) => -0.030 * (1 - k * 0.9), { col: [60, 50, 60], n: 150, a: 0.7, lean: 0.010 });
  strokeQ(K, [0.955, 0.540], [0.975, 0.560], [0.985, 0.600], 'rgba(120,90,100,0.9)', 1.4);
  fill(BODY, lin(0.3, 0.29, 0.3, 0.72, [[0, '#050406'], [0.4, '#16121a'], [0.7, '#1c1620'], [1, '#060507']]));
  inside(BODY, () => {
    // the pouch: thin black skin stretched between the jaw rods, pleated; thinned so a little water shows through its belly
    const POUCH = [[0.070, 0.330], [0.200, 0.350], [0.330, 0.420], [0.330, 0.520], [0.260, 0.640], [0.190, 0.720], [0.120, 0.700], [0.070, 0.560]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(POUCH); x.fillStyle = 'rgba(0,0,0,0.30)'; x.fill(); x.restore();
    for (let i = 0; i < 16; i++) { const k = i / 15; strokeQ(K, [0.080 + k * 0.24, 0.340 + k * 0.07], [0.090 + k * 0.17, 0.520], [0.110 + k * 0.10, 0.700 - Math.abs(k - 0.4) * 0.1], `rgba(120,100,130,${(0.10 + (i % 3) * 0.06).toFixed(2)})`, 1.2 + (i % 2)); }
    x.fillStyle = rad(0.18, 0.56, 0.12, [[0, 'rgba(90,70,110,0.20)'], [1, 'rgba(90,70,110,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) { const u = 0.36 + rnd() * 0.5, v = 0.44 + (u - 0.36) * 0.16 + rnd() * 0.01, l = 0.03 + rnd() * 0.08; x.strokeStyle = `rgba(150,130,170,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.22)); x.stroke(); } });
  // the jaw rods over the pouch's edges: the upper from the skull back to the hinge, the lower from the chin tip back to it
  strokeQ(K, [0.056, 0.310], [0.190, 0.320], [0.336, 0.430], '#2c2430', 6); strokeQ(K, [0.060, 0.302], [0.190, 0.310], [0.330, 0.420], 'rgba(170,150,190,0.4)', 1.5);
  strokeQ(K, [0.124, 0.704], [0.240, 0.640], [0.340, 0.470], '#2c2430', 6); strokeQ(K, [0.130, 0.694], [0.240, 0.626], [0.334, 0.468], 'rgba(170,150,190,0.3)', 1.4);
  for (let k = 0.1; k < 0.9; k += 0.06) { const a = qAt([0.056, 0.310], [0.190, 0.320], [0.336, 0.430], k); needle(K, a[0], a[1] + 0.004, 0.002, 0.010, 0.0008, 'rgba(214,206,220,0.75)'); }
  fishEye(K, 0.068, 0.300, 4, '#5c5068', '#000', { pupil: 0.66 });
  { const [cx, cy] = P(0.985, 0.602); x.fillStyle = '#f0a0a8'; x.beginPath(); x.ellipse(cx, cy, 4, 6, 0.3, 0, 7); x.fill(); glow.push([0.985, 0.602, 0.004, [255, 150, 160]]); }
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.006, thick: 0.6, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5, glow });
}
PAINTED[512] = { paint: paintPelican, swim: 'eel', pec: null };

//   Whiptail Gulper (524, Saccopharynx ampullaceus, wet on a board beside a rule): heavier than the pelican eel and armed.
//   A real head with a great gaping mouth full of thin curved teeth; behind it a belly that hangs swollen and slack (the
//   sack that names the family), glossy black; then a tail four times the body's length, thin as cord, with a pale line
//   of pores along it and a small swollen light near the end
function paintWhiptail() {
  const K = canvasKit(524, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.360, 1], [0.070, 0.300], [0.140, 0.280], [0.240, 0.300], [0.340, 0.360], [0.420, 0.420], [0.600, 0.470], [0.800, 0.510], [0.975, 0.560, 1],
    [0.800, 0.530], [0.600, 0.500], [0.440, 0.490], [0.380, 0.580], [0.300, 0.660], [0.220, 0.650], [0.170, 0.560], [0.100, 0.520], [0.050, 0.470, 1]];
  fringe(K, [[0.420, 0.422], [0.600, 0.472], [0.800, 0.512], [0.970, 0.558]], (k) => 0.024 * (1 - k * 0.9), { col: [60, 60, 70], n: 150, a: 0.7, lean: 0.010 });
  fringe(K, [[0.440, 0.488], [0.600, 0.498], [0.800, 0.528], [0.970, 0.561]], (k) => -0.024 * (1 - k * 0.9), { col: [60, 60, 70], n: 150, a: 0.7, lean: 0.010 });
  fill(BODY, lin(0.3, 0.28, 0.3, 0.66, [[0, '#040405'], [0.4, '#141418'], [0.7, '#1a1a20'], [1, '#050506']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.1 + rnd() * 0.3, v = 0.31 + rnd() * 0.1, l = 0.03 + rnd() * 0.09; x.strokeStyle = `rgba(226,230,244,${(0.10 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + l * 0.5, v - 0.006), ...P(u + l, v + l * 0.3)); x.stroke(); } /* the wet gloss */
    for (let i = 0; i < 12; i++) strokeQ(K, [0.200 + i * 0.014, 0.520 + (i % 3) * 0.01], [0.240 + i * 0.010, 0.600], [0.270 + i * 0.008, 0.650 - i * 0.006], 'rgba(120,120,140,0.16)', 1.3); /* the slack belly's folds */
    x.fillStyle = rad(0.30, 0.56, 0.09, [[0, 'rgba(150,150,180,0.14)'], [1, 'rgba(150,150,180,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const u = 0.44 + i * 0.0114, v = 0.455 + (u - 0.44) * 0.185; x.fillStyle = 'rgba(214,220,236,0.6)'; x.beginPath(); x.arc(...P(u, v), 1.1, 0, 7); x.fill(); }
    strokeQ(K, [0.220, 0.300], [0.250, 0.420], [0.200, 0.560], 'rgba(150,150,176,0.3)', 2);
    { const [cx, cy] = P(0.900, 0.540); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, cy, 10, 6, 0.3, 0, 7); x.fill(); x.fillStyle = '#e6eef6'; x.beginPath(); x.ellipse(cx, cy, 6, 3.4, 0.3, 0, 7); x.fill(); glow.push([0.900, 0.540, 0.005, [206, 230, 250]]); }
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.056, 0.340), 3, 2.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.094, 0.326, 5, '#4c4c5c', '#000', { pupil: 0.66 });
  jaws(K, [0.042, 0.366], [0.054, 0.462], [0.220, 0.500], { bend: 0.030, w: 4.4, lean: 0.006, bone: 'rgba(40,40,50,0.98)', bone2: 'rgba(64,64,76,0.98)',
    teeth: [...Array(16)].map((_, i) => [0, 0.05 + i * 0.057, 0.016 + (i * 7 % 4) * 0.007, 0.001]).concat([...Array(16)].map((_, i) => [1, 0.05 + i * 0.057, 0.018 + (i * 5 % 3) * 0.008, 0.001])) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.006, thick: 0.75, eye: [0.094, 0.326], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0, glow });
}
PAINTED[524] = { paint: paintWhiptail, swim: 'eel', pec: null };

//   Black Dragonfish (103, Idiacanthus atlanticus, the museum plate of a female): a black ribbon half a metre long with a
//   head too small for its teeth. Fangs so long they stand outside the closed mouth; a chin barbel hanging down, thick,
//   ending in a swollen leaf; a small eye with a light behind it; along both the back and the belly a low fin whose
//   every ray stands between two short bony spurs, so the edges look toothed; a small tail
function paintBlackDragon() {
  const K = canvasKit(103, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.470, 1], [0.064, 0.400], [0.100, 0.370], [0.170, 0.380], [0.400, 0.410], [0.700, 0.440], [0.900, 0.470], [0.940, 0.476, 1],
    [0.940, 0.520, 1], [0.900, 0.526], [0.700, 0.560], [0.400, 0.590], [0.170, 0.600], [0.100, 0.590], [0.064, 0.560, 1]];
  rayFin(K, [0.934, 0.480], [0.934, 0.516], [0.990, 0.400], [0.990, 0.600], 10, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.4, col: [90, 90, 100], web: 0.3, ray: 0.9 });
  // the spurred fins: a low fringe, and a short bony spur at the foot of every few rays
  fringe(K, [[0.480, 0.418], [0.700, 0.441], [0.900, 0.471], [0.934, 0.478]], (k) => 0.090 * (0.5 + 0.5 * Math.sin(k * 3.1)), { col: [110, 110, 124], n: 110, a: 0.8, lean: 0.016 });
  fringe(K, [[0.360, 0.592], [0.700, 0.559], [0.900, 0.525], [0.934, 0.518]], (k) => -0.090 * (0.5 + 0.5 * Math.sin(k * 3.1)), { col: [110, 110, 124], n: 130, a: 0.8, lean: 0.016 });
  for (let i = 0; i < 34; i++) { const u = 0.490 + i * 0.013; needle(K, u, 0.420 + (u - 0.48) * 0.122, 0.004, -0.022, 0.0022, 'rgba(206,206,216,0.85)'); } for (let i = 0; i < 42; i++) { const u = 0.370 + i * 0.0132; needle(K, u, 0.592 - (u - 0.36) * 0.128, 0.004, 0.022, 0.0022, 'rgba(206,206,216,0.85)'); }
  // the barbel: thick, hanging, a swollen leaf at its end with a light in it
  strokeQ(K, [0.078, 0.580], [0.070, 0.740], [0.120, 0.860], '#2a2a32', 5); strokeQ(K, [0.074, 0.584], [0.066, 0.740], [0.116, 0.856], 'rgba(170,170,190,0.35)', 1.4);
  { const [cx, cy] = P(0.128, 0.884); x.fillStyle = '#2a2a32'; x.beginPath(); x.ellipse(cx, cy, 9, 17, -0.4, 0, 7); x.fill(); x.fillStyle = '#dfe8f2'; x.beginPath(); x.ellipse(cx + 1, cy + 3, 4, 8, -0.4, 0, 7); x.fill(); glow.push([0.129, 0.892, 0.005, [200, 224, 250]]); }
  fill(BODY, lin(0.4, 0.37, 0.4, 0.60, [[0, '#030304'], [0.4, '#131316'], [0.7, '#18181c'], [1, '#040405']]));
  inside(BODY, () => {
    for (let i = 0; i < 24; i++) { const u = 0.16 + rnd() * 0.7, v = 0.40 + (u - 0.16) * 0.07 + rnd() * 0.03, l = 0.04 + rnd() * 0.12; x.strokeStyle = `rgba(160,164,196,${(0.06 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.08)); x.stroke(); }
    for (const [v0, slope, st] of [[0.560, -0.07, 0.012], [0.585, -0.085, 0.016]]) { let u = 0.150; while (u < 0.92) { const v = v0 + (u - 0.15) * slope + (rnd() - 0.5) * 0.005, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.fillStyle = '#c9d2e6'; x.beginPath(); x.arc(cx, cy, 1.5, 0, 7); x.fill(); glow.push([u, v, 0.0016, [160, 190, 246]]); u += st * (0.7 + rnd() * 0.7); } }
    { const [cx, cy] = P(0.128, 0.470); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, cy, 8, 6, 0, 0, 7); x.fill(); x.fillStyle = '#dfe8f2'; x.beginPath(); x.ellipse(cx, cy, 4.6, 3.2, 0, 0, 7); x.fill(); glow.push([0.128, 0.470, 0.0044, [200, 224, 250]]); }
    strokeQ(K, [0.160, 0.384], [0.178, 0.490], [0.160, 0.598], 'rgba(150,150,176,0.3)', 1.8); });
  fishEye(K, 0.100, 0.440, 8, '#5c5c70', '#000', { pupil: 0.64 });
  jaws(K, [0.052, 0.474], [0.058, 0.540], [0.150, 0.570], { bend: 0.016, w: 3.6, lean: 0.006, bone: 'rgba(40,40,50,0.98)', bone2: 'rgba(64,64,76,0.98)',
    teeth: [[0, 0.06, 0.110, 0.0022], [0, 0.20, 0.060, 0.0016], [0, 0.34, 0.090, 0.002], [0, 0.50, 0.04, 0.0013], [0, 0.66, 0.05, 0.0014], [0, 0.82, 0.03, 0.0012], [1, 0.05, 0.130, 0.0024], [1, 0.18, 0.070, 0.0017], [1, 0.32, 0.100, 0.002], [1, 0.48, 0.05, 0.0014], [1, 0.64, 0.06, 0.0015], [1, 0.8, 0.03, 0.0012]] });
  return relief(K.c, BODY, { zmax: 0.032, zedge: 0.006, thick: 0.7, eye: [0.100, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85, glow });
}
PAINTED[103] = { paint: paintBlackDragon, swim: 'eel', pec: null };

//   Ribbon Sawtail Fish (529, Idiacanthus fasciola; the same museum plates, the Pacific kind): thinner still, a bootlace
//   with a head; dark brown rather than black, with a bronze sheen; the barbel a long thread, three times the head, with a
//   small pale bulb and two side threads; the toothed fins run nearly the whole length (the saw of its name); the fangs
//   fewer and finer
function paintSawtail() {
  const K = canvasKit(529, 1024, 320), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.470, 1], [0.052, 0.420], [0.080, 0.400], [0.140, 0.410], [0.400, 0.430], [0.740, 0.455], [0.940, 0.478], [0.962, 0.482, 1],
    [0.962, 0.516, 1], [0.940, 0.520], [0.740, 0.544], [0.400, 0.566], [0.140, 0.580], [0.080, 0.580], [0.052, 0.550, 1]];
  rayFin(K, [0.958, 0.486], [0.958, 0.512], [0.995, 0.420], [0.995, 0.580], 8, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.3, col: [130, 110, 80], web: 0.3, ray: 0.9 });
  fringe(K, [[0.300, 0.424], [0.740, 0.456], [0.955, 0.481]], (k) => 0.090, { col: [150, 126, 90], n: 180, a: 0.75, lean: 0.012 });
  fringe(K, [[0.240, 0.574], [0.740, 0.543], [0.955, 0.517]], (k) => -0.090, { col: [150, 126, 90], n: 190, a: 0.75, lean: 0.012 });
  for (let i = 0; i < 60; i++) { const u = 0.305 + i * 0.0108; needle(K, u, 0.426 + (u - 0.3) * 0.085, 0.003, -0.030, 0.0018, 'rgba(226,210,176,0.85)'); } for (let i = 0; i < 66; i++) { const u = 0.245 + i * 0.0108; needle(K, u, 0.574 - (u - 0.24) * 0.08, 0.003, 0.030, 0.0018, 'rgba(226,210,176,0.85)'); }
  strokeQ(K, [0.062, 0.570], [0.040, 0.800], [0.130, 0.930], 'rgba(170,146,106,0.9)', 1.8); for (const d of [-0.03, 0.03]) strokeQ(K, [0.130, 0.930], [0.130 + d * 0.5, 0.95], [0.130 + d, 0.99], 'rgba(206,190,150,0.7)', 1.1); { const [cx, cy] = P(0.130, 0.930); x.fillStyle = '#f0e6c8'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); glow.push([0.130, 0.930, 0.004, [236, 226, 190]]); }
  fill(BODY, lin(0.4, 0.40, 0.4, 0.58, [[0, '#0c0806'], [0.4, '#2c1f14'], [0.7, '#3a2a1a'], [1, '#100b07']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.14 + rnd() * 0.78, v = 0.43 + (u - 0.14) * 0.05 + rnd() * 0.03, l = 0.04 + rnd() * 0.14; x.strokeStyle = `rgba(226,180,110,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.06)); x.stroke(); }
    { let u = 0.120; while (u < 0.95) { const v = 0.548 - (u - 0.12) * 0.05 + (rnd() - 0.5) * 0.008, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 2.8, 0, 7); x.fill(); x.fillStyle = '#e6dcc0'; x.beginPath(); x.arc(cx, cy, 1.4, 0, 7); x.fill(); glow.push([u, v, 0.0015, [226, 210, 170]]); u += 0.010 + rnd() * 0.012; } }
    strokeQ(K, [0.130, 0.410], [0.146, 0.494], [0.130, 0.578], 'rgba(206,170,120,0.3)', 1.6); });
  fishEye(K, 0.082, 0.460, 6, '#7a6646', '#000', { pupil: 0.64 });
  jaws(K, [0.042, 0.474], [0.046, 0.530], [0.120, 0.556], { bend: 0.012, w: 3, lean: 0.004, bone: 'rgba(70,50,32,0.98)', bone2: 'rgba(100,76,50,0.98)',
    teeth: [[0, 0.08, 0.080, 0.0016], [0, 0.30, 0.060, 0.0014], [0, 0.52, 0.04, 0.0012], [0, 0.74, 0.03, 0.0011], [1, 0.06, 0.100, 0.0017], [1, 0.26, 0.070, 0.0015], [1, 0.48, 0.05, 0.0012], [1, 0.70, 0.03, 0.0011]] });
  return relief(K.c, BODY, { zmax: 0.024, zedge: 0.005, thick: 0.7, eye: [0.082, 0.460], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9, glow });
}
PAINTED[529] = { paint: paintSawtail, swim: 'eel', pec: null };

//   Shortnose Lancetfish (521, Alepisaurus brevirostris, on a measuring board): not the longnose with a shorter face only:
//   a darker, thinner fish, bronze-brown with a violet sheen, its sail lower and ragged, the rays standing out past the
//   web as bare black wires; the head blunt, the lower jaw heavy, with a pair of fangs in the roof of the mouth; a row
//   of small dark keels low on the side before the tail
function paintLancetShort() {
  const K = canvasKit(521, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.560, 1], [0.064, 0.510], [0.120, 0.480], [0.240, 0.476], [0.500, 0.490], [0.760, 0.524], [0.880, 0.550], [0.906, 0.554, 1],
    [0.906, 0.596, 1], [0.880, 0.600], [0.760, 0.620], [0.500, 0.640], [0.240, 0.650], [0.130, 0.640], [0.070, 0.610], [0.044, 0.590, 1]];
  rayFin(K, [0.898, 0.558], [0.898, 0.592], [0.990, 0.420], [0.990, 0.730], 16, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.6, col: [30, 24, 26], web: 0.4, ray: 0.95, free: 0.3 });
  rayFin(K, [0.200, 0.480], [0.700, 0.516], [0.270, 0.240], [0.780, 0.420], 34, { len: (k) => 0.6 + 0.4 * Math.sin(Math.min(1, k * 1.8) * 1.57) * (1 - 0.4 * k), w: 1.7, col: [30, 24, 30], web: 0.35, ray: 0.95, free: 0.5 });
  rayFin(K, [0.720, 0.622], [0.850, 0.604], [0.740, 0.730], [0.880, 0.640], 12, { len: (k) => 1 - 0.5 * k, w: 1.4, col: [60, 50, 54], web: 0.26, ray: 0.9 });
  rayFin(K, [0.420, 0.644], [0.450, 0.642], [0.450, 0.780], [0.530, 0.730], 7, { len: (k) => 1 - 0.3 * k, w: 1.5, col: [60, 50, 54], web: 0.26, ray: 0.9 });
  fill(BODY, lin(0.4, 0.476, 0.4, 0.65, [[0, '#120c0c'], [0.3, '#4a3430'], [0.55, '#8a7068'], [0.85, '#a89690'], [1, '#4c3e3a']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.2 + rnd() * 0.66, v = 0.50 + rnd() * 0.08, l = 0.04 + rnd() * 0.14; x.strokeStyle = rnd() < 0.5 ? `rgba(190,150,226,${(0.08 + rnd() * 0.2).toFixed(3)})` : `rgba(236,220,206,${(0.08 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.14 + rnd() * 0.74, v = 0.48 + rnd() * 0.16, r = 5 + rnd() * 16; x.fillStyle = `rgba(14,8,8,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.5, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 9; i++) { const u = 0.700 + i * 0.022; needle(K, u, 0.612 - (u - 0.7) * 0.11, 0.012, 0.010, 0.004, 'rgba(14,8,8,0.8)'); }
    strokeQ(K, [0.206, 0.480], [0.230, 0.566], [0.206, 0.648], 'rgba(14,8,8,0.7)', 2.2); for (let i = 0; i < 5; i++) strokeQ(K, [0.110, 0.570 + i * 0.012], [0.160, 0.580 + i * 0.014], [0.204, 0.576 + i * 0.016], 'rgba(14,8,8,0.3)', 1.2);
    x.fillStyle = '#080404'; x.beginPath(); x.ellipse(...P(0.060, 0.540), 3.2, 2.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.130, 0.536, 16, '#a8a096', '#080404', { pupil: 0.56 });
  jaws(K, [0.042, 0.564], [0.046, 0.592], [0.180, 0.616], { bend: 0.006, w: 4, lean: 0.004, bone: 'rgba(60,44,42,0.98)', bone2: 'rgba(110,90,84,0.98)',
    teeth: [[0, 0.08, 0.016, 0.001], [0, 0.24, 0.066, 0.002], [0, 0.36, 0.05, 0.0018], [0, 0.52, 0.014, 0.001], [0, 0.68, 0.012, 0.001], [1, 0.08, 0.024, 0.0012], [1, 0.3, 0.04, 0.0015], [1, 0.46, 0.028, 0.0012], [1, 0.62, 0.02, 0.001], [1, 0.78, 0.014, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.6, eye: [0.130, 0.536], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[521] = { paint: paintLancetShort, swim: 'tail', pec: [0.224, 0.610, [0.3, 0.24, 0.26]] };

//   Tube-eye (328, Stylephorus chordatus, the old museum plate): it hangs head up in the water. A ribbon body, pale
//   bronze with a dark band along the back; the eyes two short barrels set close on top of the head looking forward
//   and up, bright green lenses; under them a mouth that is a small tube which shoots out like a bellows; a tall
//   red-brown fin over the nape; and from the lower tail two rays joined into one whip twice the body's length
function paintTubeEye() {
  const K = canvasKit(328, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.470, 1], [0.090, 0.420], [0.150, 0.400], [0.260, 0.410], [0.400, 0.430], [0.520, 0.452], [0.560, 0.458, 1],
    [0.560, 0.500, 1], [0.520, 0.506], [0.400, 0.530], [0.260, 0.560], [0.150, 0.570], [0.090, 0.550], [0.064, 0.510, 1]];
  // the whip: from the lower tail, one long line out and up across the picture
  { x.strokeStyle = 'rgba(190,170,130,0.9)'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.556, 0.496)); x.bezierCurveTo(...P(0.700, 0.560), ...P(0.900, 0.700), ...P(0.985, 0.300)); x.stroke(); x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(0.556, 0.490)); x.bezierCurveTo(...P(0.700, 0.548), ...P(0.892, 0.680), ...P(0.975, 0.300)); x.stroke(); }
  rayFin(K, [0.554, 0.460], [0.554, 0.480], [0.640, 0.380], [0.630, 0.460], 6, { len: (k) => 1 - 0.3 * k, w: 1.5, col: [190, 170, 130], web: 0.24 });
  rayFin(K, [0.170, 0.402], [0.270, 0.412], [0.160, 0.200], [0.330, 0.330], 12, { len: (k) => 1 - 0.55 * k, w: 1.8, col: [140, 60, 40], web: 0.55, ray: 0.9, free: 0.2 });
  fringe(K, [[0.280, 0.412], [0.400, 0.431], [0.520, 0.453], [0.556, 0.459]], (k) => 0.050 * (1 - k * 0.5), { col: [190, 170, 130], n: 90, a: 0.7, web: 0.2, lean: 0.010 });
  fill(BODY, lin(0.3, 0.40, 0.3, 0.57, [[0, '#2a2016'], [0.25, '#6a5638'], [0.5, '#b8a47a'], [0.8, '#d6c8a2'], [1, '#8a7a56']]));
  inside(BODY, () => {
    strokeQ(K, [0.150, 0.416], [0.360, 0.440], [0.556, 0.466], 'rgba(30,22,14,0.75)', 7);
    for (let i = 0; i < 34; i++) { const u = 0.17 + i * 0.0115; x.strokeStyle = `rgba(60,46,28,${(0.2 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(u + 0.010, 0.42 + (u - 0.17) * 0.1)); x.lineTo(...P(u, 0.48)); x.lineTo(...P(u + 0.010, 0.56 - (u - 0.17) * 0.15)); x.stroke(); }
    for (let i = 0; i < 16; i++) { const u = 0.16 + rnd() * 0.36, v = 0.47 + rnd() * 0.05, l = 0.02 + rnd() * 0.07; x.strokeStyle = `rgba(250,240,214,${(0.12 + rnd() * 0.26).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.05)); x.stroke(); }
    strokeQ(K, [0.150, 0.404], [0.166, 0.490], [0.150, 0.568], 'rgba(30,22,14,0.6)', 2); });
  // the two barrels on top of the head, tipped up and forward; and the tube mouth under them
  for (const [u, v, s] of [[0.108, 0.404, 0.8], [0.094, 0.432, 1]]) { const c = K.x, [cx, cy] = K.P(u, v); c.save(); c.translate(cx, cy); c.rotate(-0.9); c.fillStyle = '#20180e'; c.beginPath(); c.moveTo(-15 * s, 0); c.quadraticCurveTo(-15 * s, 30 * s, -7 * s, 36 * s); c.lineTo(7 * s, 36 * s); c.quadraticCurveTo(15 * s, 30 * s, 15 * s, 0); c.closePath(); c.fill(); const l = c.createRadialGradient(-4 * s, -3 * s, 1, 0, 0, 15 * s); l.addColorStop(0, '#e6f6c8'); l.addColorStop(0.5, '#8cc47c'); l.addColorStop(1, '#2a5a3a'); c.fillStyle = l; c.beginPath(); c.ellipse(0, 0, 15 * s, 9 * s, 0, 0, 7); c.fill(); c.fillStyle = '#081208'; c.beginPath(); c.ellipse(1, 1, 7 * s, 4 * s, 0, 0, 7); c.fill(); c.restore(); }
  strokeQ(K, [0.070, 0.490], [0.040, 0.500], [0.024, 0.530], '#8a7a56', 9); strokeQ(K, [0.070, 0.484], [0.040, 0.492], [0.026, 0.520], 'rgba(236,226,196,0.5)', 2); { const c = K.x; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.ellipse(...K.P(0.022, 0.534), 4, 3, 0.6, 0, 7); c.fill(); c.restore(); }
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.4, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85 });
}
PAINTED[328] = { paint: paintTubeEye, swim: 'eel', pec: null };

//   Abyssal Snailfish (491, Paraliparis, a small one over a rule): a tadpole of clear jelly. The head and belly are one
//   round dark-blue mass (the lining of its body shows through); round it and behind it the flesh is glassy rose, so
//   thin that the spine and the muscle blocks are seen; it tapers to a thread with a low fin round it; no scales; small
//   dark eyes; pectoral fins with a few long free lower rays
function paintSnailfish() {
  const K = canvasKit(491, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.500], [0.070, 0.420], [0.130, 0.360], [0.230, 0.350], [0.330, 0.390], [0.460, 0.440], [0.700, 0.480], [0.960, 0.508, 1],
    [0.700, 0.530], [0.460, 0.570], [0.330, 0.630], [0.230, 0.670], [0.130, 0.660], [0.074, 0.590]];
  fringe(K, [[0.330, 0.392], [0.460, 0.442], [0.700, 0.482], [0.955, 0.507]], (k) => 0.036 * (1 - k * 0.8), { col: [236, 196, 190], n: 150, a: 0.5, web: 0.2, lean: 0.012 });
  fringe(K, [[0.330, 0.628], [0.460, 0.568], [0.700, 0.528], [0.955, 0.509]], (k) => -0.036 * (1 - k * 0.8), { col: [236, 196, 190], n: 150, a: 0.5, web: 0.2, lean: 0.012 });
  for (let i = 0; i < 4; i++) strokeQ(K, [0.270, 0.640], [0.300 + i * 0.016, 0.730], [0.340 + i * 0.03, 0.790 - i * 0.02], 'rgba(236,206,200,0.7)', 1.3);
  fill(BODY, lin(0.4, 0.35, 0.4, 0.67, [[0, '#c9a4a0'], [0.4, '#e8c8c0'], [0.7, '#eed4cc'], [1, '#c2a09c']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.42)'; x.fillRect(0, 0, W, H); x.restore();
    strokeQ(K, [0.300, 0.480], [0.600, 0.500], [0.950, 0.508], 'rgba(110,60,66,0.5)', 2.6);
    for (let i = 0; i < 56; i++) { const u = 0.32 + i * 0.011; x.strokeStyle = `rgba(170,110,110,${(0.12 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.40 + (u - 0.32) * 0.16)); x.lineTo(...P(u, 0.505)); x.lineTo(...P(u + 0.008, 0.62 - (u - 0.32) * 0.17)); x.stroke(); }
    // the dark mass: head and belly, blue-black inside the jelly, soft-edged, a sheen on it
    x.fillStyle = rad(0.200, 0.510, 0.17, [[0, '#191c30'], [0.55, '#10121f'], [0.85, 'rgba(16,18,31,0.6)'], [1, 'rgba(16,18,31,0)']]); x.beginPath(); x.ellipse(...P(0.200, 0.510), 0.15 * W, 0.15 * H, 0, 0, 7); x.fill();
    strokeQ(K, [0.110, 0.440], [0.170, 0.400], [0.260, 0.420], 'rgba(170,180,220,0.22)', 3);
    path(BODY); x.strokeStyle = 'rgba(255,240,236,0.28)'; x.lineWidth = 6; x.stroke();
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(20,24,50,0.6)'; x.beginPath(); x.arc(...P(0.080 + i * 0.014, 0.540 + Math.sin(i * 1.2) * 0.008), 1.8, 0, 7); x.fill(); } });
  fishEye(K, 0.130, 0.450, 9, '#2c345c', '#02030a', { pupil: 0.7 });
  jaws(K, [0.062, 0.520], [0.070, 0.552], [0.150, 0.580], { bend: 0.003, w: 4, lean: 0.001, bone: 'rgba(206,170,170,0.95)', bone2: 'rgba(226,190,190,0.95)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.85, eye: [0.130, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[491] = { paint: paintSnailfish, swim: 'eel', pec: [0.280, 0.560, [0.9, 0.8, 0.78]] };

//   Dealfish (481, Trachipterus arcticus, stranded on sand): a blade of polished silver, flat as a ribbon, deepest behind
//   the head and narrowing all the way back; no scales, a few dark blotches high on the side; along the whole back one
//   red fin, tall in front; no fin beneath; and the tail a small red fan that points up, not back
function paintDealfish() {
  const K = canvasKit(481, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.060, 0.430], [0.120, 0.360], [0.220, 0.340], [0.400, 0.370], [0.640, 0.430], [0.860, 0.490], [0.930, 0.500, 1],
    [0.930, 0.530, 1], [0.860, 0.540], [0.640, 0.590], [0.400, 0.650], [0.220, 0.680], [0.120, 0.660], [0.064, 0.600]];
  const RED = [206, 60, 40];
  rayFin(K, [0.922, 0.502], [0.932, 0.520], [0.940, 0.330], [0.995, 0.380], 10, { len: (k) => 1 - 0.2 * k, w: 1.7, col: RED, web: 0.5, ray: 0.9, free: 0.2 });
  rayFin(K, [0.130, 0.360], [0.920, 0.498], [0.130, 0.160], [0.930, 0.440], 80, { len: (k) => 0.5 + 0.5 * Math.exp(-k * 5) + 0.2 * Math.sin(k * 3.14), w: 1.5, col: RED, web: 0.5, ray: 0.9, free: 0.16 });
  rayFin(K, [0.250, 0.676], [0.280, 0.672], [0.270, 0.820], [0.340, 0.780], 6, { len: (k) => 1 - 0.3 * k, w: 1.6, col: RED, web: 0.5, ray: 0.9 });
  fill(BODY, lin(0.4, 0.34, 0.4, 0.68, [[0, '#7a868e'], [0.25, '#cfd6da'], [0.6, '#f0f2f2'], [0.9, '#c6ccd0'], [1, '#868e94']]));
  inside(BODY, () => {
    for (let i = 0; i < 46; i++) { const u = 0.1 + rnd() * 0.8, v = 0.38 + rnd() * 0.24, l = 0.03 + rnd() * 0.14; x.strokeStyle = rnd() < 0.5 ? `rgba(255,255,255,${(0.14 + rnd() * 0.3).toFixed(3)})` : `rgba(70,84,96,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.14)); x.stroke(); }
    for (let i = 0; i < 80; i++) { const u = 0.2 + i * 0.009; x.strokeStyle = 'rgba(70,84,96,0.14)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.01, 0.36 + (u - 0.2) * 0.18)); x.lineTo(...P(u, 0.51)); x.lineTo(...P(u + 0.01, 0.67 - (u - 0.2) * 0.2)); x.stroke(); }
    for (const [u, v, r] of [[0.260, 0.420, 22], [0.420, 0.450, 18], [0.580, 0.480, 14]]) { x.fillStyle = rad(u, v, r / W * 1.4, [[0, 'rgba(30,36,44,0.7)'], [0.6, 'rgba(30,36,44,0.35)'], [1, 'rgba(30,36,44,0)']]); x.beginPath(); x.ellipse(...P(u, v), r * 1.4, r, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.200, 0.500], [0.560, 0.520], [0.925, 0.516], 'rgba(60,72,84,0.4)', 1.6);
    const GILL = [[0.150, 0.420], [0.196, 0.410], [0.214, 0.520], [0.196, 0.640], [0.150, 0.620], [0.162, 0.520]]; path(GILL); x.fillStyle = 'rgba(250,250,250,0.4)'; x.fill(); strokeQ(K, [0.198, 0.412], [0.224, 0.520], [0.198, 0.638], 'rgba(50,60,70,0.6)', 2);
    x.fillStyle = '#1a2026'; x.beginPath(); x.ellipse(...P(0.060, 0.480), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.116, 0.470, 26, '#e0e2e0', '#0a0c0e', { pupil: 0.5 });
  jaws(K, [0.042, 0.526], [0.050, 0.566], [0.110, 0.590], { bend: 0.006, w: 4, lean: 0.001, bone: 'rgba(150,160,166,0.97)', bone2: 'rgba(196,202,206,0.97)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.2, eye: [0.116, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[481] = { paint: paintDealfish, swim: 'ribbon', flut: 0.022, rip: [3.2, 30], pec: [0.224, 0.560, [0.84, 0.3, 0.2]] };

//   Smooth Oreo (337, Pseudocyttus maculatus, a fresh specimen over a rule): a tall flat diamond of a fish, lavender
//   grey, covered with a honeycomb of dark spots that run together into a net; a very large eye, a small mouth turned
//   upward at the end of a concave face; spiny fins: a ragged crest before a long soft dorsal, the same below; the
//   tail small on a thin stalk
function paintOreo() {
  const K = canvasKit(337, 1024, 832), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.560, 1], [0.090, 0.470], [0.150, 0.380], [0.260, 0.250], [0.400, 0.180, 1], [0.560, 0.240], [0.700, 0.360], [0.790, 0.450], [0.830, 0.470, 1],
    [0.830, 0.530, 1], [0.790, 0.550], [0.700, 0.640], [0.560, 0.770], [0.400, 0.830, 1], [0.250, 0.760], [0.140, 0.660], [0.080, 0.610]];
  const FIN = [96, 86, 120];
  rayFin(K, [0.822, 0.474], [0.822, 0.526], [0.970, 0.380], [0.970, 0.620], 14, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 1.8, col: FIN, web: 0.4, ray: 0.9, free: 0.2 });
  for (let i = 0; i < 6; i++) { const u = 0.330 + i * 0.022; needle(K, u, edgeAt(BODY, u, -1) + 0.008, 0.016, -0.090 + Math.abs(i - 2) * 0.014, 0.004, 'rgba(96,86,120,0.95)'); }
  rayFin(K, [0.450, 0.200], [0.760, 0.420], [0.560, 0.090], [0.840, 0.340], 30, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.6, col: FIN, web: 0.4, ray: 0.9, free: 0.3 });
  rayFin(K, [0.450, 0.812], [0.760, 0.580], [0.560, 0.920], [0.840, 0.660], 30, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.6, col: FIN, web: 0.4, ray: 0.9, free: 0.3 });
  needle(K, 0.330, 0.800, 0.010, 0.080, 0.005, 'rgba(96,86,120,0.95)'); needle(K, 0.360, 0.820, 0.014, 0.070, 0.004, 'rgba(96,86,120,0.95)');
  fill(BODY, lin(0.4, 0.18, 0.4, 0.83, [[0, '#4c4668'], [0.3, '#8a84a8'], [0.6, '#a6a0c0'], [0.85, '#8c88b0'], [1, '#56507a']]));
  inside(BODY, () => {
    // the net: dark spots of many sizes, crowded till they touch, larger low on the body; none round
    for (let i = 0; i < 520; i++) { const u = 0.26 + rnd() * 0.56, v = 0.20 + rnd() * 0.62, r = (4 + rnd() * 9) * (0.7 + (v - 0.2) * 1.1), n = 6 + (rnd() * 3 | 0); x.fillStyle = `rgba(40,34,70,${(0.22 + rnd() * 0.34).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.6 + rnd() * 0.5), [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    x.fillStyle = rad(0.46, 0.44, 0.24, [[0, 'rgba(220,214,244,0.2)'], [1, 'rgba(220,214,244,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = rad(0.40, 0.72, 0.2, [[0, 'rgba(70,90,190,0.22)'], [1, 'rgba(70,90,190,0)']]); x.fillRect(0, 0, W, H);
    // the head: bony, in ridged plates; darker blue-violet; the gill cover's edge
    x.fillStyle = lin(0.05, 0.5, 0.27, 0.5, [[0, 'rgba(50,46,90,0.75)'], [0.8, 'rgba(50,46,90,0.5)'], [1, 'rgba(50,46,90,0)']]); x.fillRect(0, 0, W * 0.28, H);
    for (const pts of [[[0.130, 0.580], [0.210, 0.560], [0.230, 0.650], [0.160, 0.680]], [[0.170, 0.690], [0.236, 0.660], [0.250, 0.730], [0.200, 0.750]], [[0.210, 0.330], [0.262, 0.300], [0.270, 0.420], [0.230, 0.430]]]) { path(pts); x.fillStyle = 'rgba(150,146,196,0.3)'; x.fill(); path(pts); x.strokeStyle = 'rgba(30,26,60,0.7)'; x.lineWidth = 2.2; x.stroke(); }
    strokeQ(K, [0.262, 0.260], [0.300, 0.500], [0.256, 0.750], 'rgba(30,26,60,0.8)', 3);
    x.fillStyle = '#14102a'; x.beginPath(); x.ellipse(...P(0.090, 0.500), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.180, 0.470, 44, '#6a6a96', '#0a0816', { pupil: 0.6 });
  jaws(K, [0.064, 0.552], [0.062, 0.592], [0.120, 0.640], { bend: 0.006, w: 5, lean: 0.001, bone: 'rgba(70,64,110,0.98)', bone2: 'rgba(96,90,136,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.4, eye: [0.180, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.75 });
}
PAINTED[337] = { paint: paintOreo, swim: 'row', pec: [0.300, 0.600, [0.4, 0.36, 0.5]] };

// (7.18.9) The deep sharks and the chimaeras, each painted alone from its photograph (iNaturalist). A shark's fin is flesh,
// not rays: it is painted solid, with a soft dark trailing edge that is nicked and worn, never a clean cut-out.
const sharkFin = (K, pts, c0, c1) => { const { x, P, path, rnd } = K; path(pts); const g = x.createLinearGradient(...P(pts[0][0], pts[0][1]), ...P(pts[Math.floor(pts.length / 2)][0], pts[Math.floor(pts.length / 2)][1])); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fill();
  x.save(); path(pts); x.clip(); for (let i = 0; i < 14; i++) { const a = pts[0], b = pts[Math.floor(pts.length / 2)], k = rnd(); x.strokeStyle = `rgba(0,0,0,${(0.06 + rnd() * 0.1).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(...P(a[0] + (rnd() - 0.5) * 0.06, a[1] + (rnd() - 0.5) * 0.04)); x.lineTo(...P(b[0] + (k - 0.5) * 0.08, b[1] + (rnd() - 0.5) * 0.06)); x.stroke(); } x.restore(); };
// gill slits: dark open cuts, each a little curved, a pale lip on its front edge
const gillSlits = (K, u, v, n, h, gap, lean = 0.006) => { for (let i = 0; i < n; i++) { const uu = u + i * gap, hh = h * (1 - i * 0.06); strokeQ(K, [uu, v - hh / 2], [uu + lean * 1.6, v], [uu, v + hh / 2], 'rgba(0,0,0,0.85)', 2.6); strokeQ(K, [uu - 0.003, v - hh / 2], [uu + lean * 1.6 - 0.003, v], [uu - 0.003, v + hh / 2], 'rgba(190,190,200,0.22)', 1); } };
// shark skin: fine denticles as a grain of tiny specks, lighter and darker, with long soft tonal patches
const sharkSkin = (K, BODY, lightRGB, n = 2600) => { const { x, P, rnd, W, H } = K; for (let i = 0; i < n; i++) { const u = 0.03 + rnd() * 0.94, v = 0.2 + rnd() * 0.6; x.fillStyle = rnd() < 0.5 ? `rgba(${lightRGB},${(0.04 + rnd() * 0.12).toFixed(3)})` : `rgba(0,0,0,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.fillRect(u * W, v * H, 1.2, 1.2); }
  for (let i = 0; i < 60; i++) { const u = 0.05 + rnd() * 0.9, v = 0.25 + rnd() * 0.5, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(${lightRGB},${(0.02 + rnd() * 0.06).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.6, 0, 0, 7); x.fill(); } };

//   Velvet Belly Lanternshark (340, Etmopterus spinax, alive on the sea floor): a slim little shark, brown above with a
//   lilac sheen along the side, and the whole underside from chin to tail root black as velvet, cut off in a clean line
//   (the black carries its lights); long black flank marks run up behind the pelvic fins and along the tail; a large
//   green eye; a pale spine before each of the two back fins; a long low tail
function paintVelvetBelly() {
  const K = canvasKit(340, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.030, 0.490, 1], [0.060, 0.440], [0.130, 0.400], [0.260, 0.380], [0.460, 0.390], [0.660, 0.430], [0.800, 0.470], [0.840, 0.476, 1],
    [0.840, 0.520, 1], [0.800, 0.526], [0.660, 0.560], [0.460, 0.590], [0.260, 0.600], [0.140, 0.590], [0.070, 0.560], [0.034, 0.520, 1]];
  sharkFin(K, [[0.830, 0.480], [0.900, 0.380], [0.985, 0.300, 1], [0.960, 0.420], [0.930, 0.500], [0.960, 0.560, 1], [0.900, 0.540], [0.830, 0.518]], '#3a3038', '#1c161c');
  sharkFin(K, [[0.340, 0.386], [0.380, 0.300], [0.420, 0.290, 1], [0.426, 0.390]], '#4a3e44', '#2a2228'); needle(K, 0.352, 0.384, 0.016, -0.110, 0.004, 'rgba(232,226,214,0.95)');
  sharkFin(K, [[0.620, 0.424], [0.670, 0.320], [0.730, 0.310, 1], [0.730, 0.450]], '#4a3e44', '#2a2228'); needle(K, 0.634, 0.420, 0.018, -0.130, 0.0044, 'rgba(232,226,214,0.95)');
  sharkFin(K, [[0.540, 0.580], [0.580, 0.660], [0.630, 0.640, 1], [0.610, 0.566]], '#1a1418', '#0a080a');
  fill(BODY, lin(0.4, 0.38, 0.4, 0.60, [[0, '#2c2226'], [0.3, '#5c4a4e'], [0.52, '#7a6470'], [0.6, '#0a080a'], [1, '#040304']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '220,200,220');
    x.fillStyle = lin(0.3, 0.44, 0.3, 0.52, [[0, 'rgba(190,150,226,0)'], [0.5, 'rgba(190,150,226,0.26)'], [1, 'rgba(190,150,226,0)']]); x.fillRect(W * 0.14, 0, W * 0.7, H);
    // the velvet: the black underside's clean upper edge, and the long black marks behind the pelvic fins and on the tail
    path([[0.034, 0.520], [0.140, 0.512], [0.300, 0.520], [0.500, 0.528], [0.700, 0.512], [0.840, 0.500], [0.840, 0.62], [0.034, 0.62]]); x.fillStyle = '#050405'; x.fill();
    path([[0.560, 0.530], [0.640, 0.470], [0.720, 0.462], [0.660, 0.500], [0.600, 0.540]]); x.fillStyle = '#050405'; x.fill(); strokeQ(K, [0.700, 0.492], [0.770, 0.486], [0.836, 0.492], '#050405', 6);
    for (let i = 0; i < 160; i++) { const u = 0.06 + rnd() * 0.76, v = 0.53 + rnd() * 0.06; glow.push([u, v, 0.0012, [120, 190, 230]]); x.fillStyle = 'rgba(120,170,206,0.5)'; x.beginPath(); x.arc(...P(u, v), 0.9, 0, 7); x.fill(); } /* its lights: a dust of fine points in the velvet */
    gillSlits(K, 0.196, 0.490, 5, 0.060, 0.012);
    x.fillStyle = '#050405'; x.beginPath(); x.ellipse(...P(0.050, 0.474), 3.2, 2.4, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.250, 0.540], [0.290, 0.640], [0.350, 0.650, 1], [0.320, 0.550]], '#3a3036', '#16121a');
  fishEye(K, 0.110, 0.462, 15, '#5aa880', '#040506', { pupil: 0.56 });
  jaws(K, [0.060, 0.546], [0.066, 0.556], [0.130, 0.560], { bend: 0.001, w: 2.4, lean: 0.001, bone: 'rgba(30,24,26,0.98)', bone2: 'rgba(50,42,44,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.004, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.8, eye: [0.110, 0.462], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[340] = { paint: paintVelvetBelly, swim: 'tail', pec: null };

//   Great Lanternshark (550, Etmopterus princeps, wet on a table under a tape): the big stout one of its kind, and all one
//   colour: brown-black with no black belly line; its skin is set with rough upright denticles that glitter green-gold
//   where the light catches them; a blunt thick head, a small eye for a lanternshark, short stout spines, a heavy tail
function paintGreatLantern() {
  const K = canvasKit(550, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.060, 0.430], [0.130, 0.370], [0.280, 0.340], [0.480, 0.360], [0.680, 0.420], [0.800, 0.460], [0.840, 0.466, 1],
    [0.840, 0.530, 1], [0.800, 0.536], [0.680, 0.590], [0.480, 0.640], [0.280, 0.650], [0.140, 0.630], [0.070, 0.580]];
  sharkFin(K, [[0.830, 0.470], [0.900, 0.360], [0.975, 0.290, 1], [0.950, 0.420], [0.920, 0.510], [0.950, 0.590, 1], [0.890, 0.560], [0.830, 0.528]], '#1c1a14', '#0a0906');
  sharkFin(K, [[0.360, 0.350], [0.400, 0.270], [0.440, 0.262, 1], [0.450, 0.362]], '#22201a', '#0e0d0a'); needle(K, 0.372, 0.348, 0.012, -0.080, 0.005, 'rgba(214,206,186,0.95)');
  sharkFin(K, [[0.630, 0.404], [0.680, 0.300], [0.740, 0.292, 1], [0.740, 0.440]], '#22201a', '#0e0d0a'); needle(K, 0.644, 0.400, 0.014, -0.090, 0.0054, 'rgba(214,206,186,0.95)');
  sharkFin(K, [[0.560, 0.622], [0.600, 0.720], [0.660, 0.700, 1], [0.640, 0.600]], '#1c1a14', '#0a0906');
  fill(BODY, lin(0.4, 0.34, 0.4, 0.65, [[0, '#080705'], [0.3, '#1e1c14'], [0.6, '#26231a'], [1, '#0a0906']]));
  inside(BODY, () => {
    // the glitter: denticles in rows along the body, each a tiny upright point; a share of them catch green-gold light
    for (let r = 0; r < 34; r++) for (let i = 0; i < 150; i++) { const u = 0.07 + i * 0.0052 + (r % 2) * 0.0026, v = 0.345 + r * 0.0092 + (u - 0.07) * 0.02; const g = rnd(); if (g < 0.5) continue; const b = rnd() * 60 | 0; x.fillStyle = g > 0.9 ? `rgba(${170 + b},${190 + b >> 0},${90 + b},${(0.5 + rnd() * 0.4).toFixed(3)})` : `rgba(${90 + b},${96 + b},${60 + b},${(0.14 + rnd() * 0.2).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 2.2); }
    x.fillStyle = rad(0.46, 0.44, 0.22, [[0, 'rgba(160,180,90,0.12)'], [1, 'rgba(160,180,90,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { const u = 0.08 + rnd() * 0.74, v = 0.36 + rnd() * 0.28, r = 8 + rnd() * 24; x.fillStyle = `rgba(0,0,0,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.7, 0, 0, 7); x.fill(); }
    gillSlits(K, 0.220, 0.510, 5, 0.070, 0.013);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.060, 0.480), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.270, 0.590], [0.310, 0.710], [0.380, 0.710, 1], [0.350, 0.596]], '#1c1a14', '#0a0906');
  fishEye(K, 0.126, 0.462, 13, '#4c8c6c', '#030403', { pupil: 0.6 });
  jaws(K, [0.064, 0.566], [0.072, 0.580], [0.150, 0.590], { bend: 0.001, w: 3, lean: 0.001, bone: 'rgba(20,18,14,0.98)', bone2: 'rgba(40,36,28,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.085, 0.005, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.85, eye: [0.126, 0.462], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.8 });
}
PAINTED[550] = { paint: paintGreatLantern, swim: 'tail', pec: null };

//   Viper Dogfish (465, Trigonognathus kabeyai, a specimen and its head close up): a thin black shark with a snake's
//   mouth. The jaws are long narrow triangles that swing forward out of the head; from them stand long thin curved fangs,
//   widely spaced, visible even with the mouth shut; a very large pale-blue eye; a blunt soft snout; pale fin edges and a
//   pale patch above the pectoral fin; small spined back fins
function paintViperDogfish() {
  const K = canvasKit(465, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.470], [0.060, 0.430], [0.110, 0.400], [0.240, 0.390], [0.460, 0.400], [0.680, 0.440], [0.820, 0.476], [0.850, 0.480, 1],
    [0.850, 0.520, 1], [0.820, 0.524], [0.680, 0.550], [0.460, 0.580], [0.250, 0.590], [0.160, 0.580], [0.100, 0.550], [0.060, 0.520]];
  sharkFin(K, [[0.840, 0.484], [0.910, 0.390], [0.985, 0.330, 1], [0.964, 0.440], [0.940, 0.500], [0.960, 0.540, 1], [0.900, 0.530], [0.840, 0.518]], '#16161a', '#060608'); strokeQ(K, [0.944, 0.380], [0.972, 0.360], [0.984, 0.334], 'rgba(226,230,236,0.7)', 3);
  sharkFin(K, [[0.360, 0.396], [0.396, 0.330], [0.430, 0.324, 1], [0.434, 0.400]], '#1c1c20', '#0a0a0c'); needle(K, 0.370, 0.394, 0.012, -0.070, 0.0034, 'rgba(226,226,214,0.95)');
  sharkFin(K, [[0.640, 0.432], [0.680, 0.350], [0.730, 0.344, 1], [0.734, 0.456]], '#1c1c20', '#0a0a0c'); needle(K, 0.652, 0.430, 0.014, -0.090, 0.0036, 'rgba(226,226,214,0.95)');
  fill(BODY, lin(0.4, 0.39, 0.4, 0.59, [[0, '#040405'], [0.4, '#131316'], [0.7, '#18181c'], [1, '#040405']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '150,150,170', 1800);
    x.fillStyle = rad(0.30, 0.500, 0.045, [[0, 'rgba(206,210,220,0.4)'], [1, 'rgba(206,210,220,0)']]); x.fillRect(0, 0, W, H); /* the pale patch above the pectoral fin */
    for (let i = 0; i < 120; i++) { const u = 0.1 + rnd() * 0.7, v = 0.535 + rnd() * 0.05 - Math.max(0, u - 0.5) * 0.1; glow.push([u, v, 0.0011, [120, 190, 230]]); x.fillStyle = 'rgba(120,170,206,0.4)'; x.beginPath(); x.arc(...P(u, v), 0.8, 0, 7); x.fill(); }
    gillSlits(K, 0.204, 0.500, 5, 0.050, 0.011);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.062, 0.452), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.250, 0.550], [0.290, 0.640], [0.340, 0.636, 1], [0.320, 0.556]], '#24242a', '#bcc0c8');
  fishEye(K, 0.118, 0.450, 19, '#a8c4d8', '#040608', { pupil: 0.56 });
  // the jaws: long narrow triangles thrust forward under the snout; fangs long, thin, curved back, widely spaced
  jaws(K, [0.036, 0.520], [0.040, 0.556], [0.170, 0.560], { bend: 0.004, w: 3.4, lean: 0.010, bone: 'rgba(50,50,58,0.98)', bone2: 'rgba(206,210,216,0.9)',
    teeth: [[0, 0.06, 0.036, 0.0014], [0, 0.20, 0.044, 0.0015], [0, 0.34, 0.040, 0.0014], [0, 0.48, 0.034, 0.0013], [0, 0.62, 0.028, 0.0012], [0, 0.76, 0.02, 0.0011], [1, 0.04, 0.046, 0.0015], [1, 0.16, 0.060, 0.0016], [1, 0.30, 0.050, 0.0015], [1, 0.44, 0.040, 0.0014], [1, 0.58, 0.03, 0.0012], [1, 0.72, 0.022, 0.0011]] });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.007, thick: 0.8, eye: [0.118, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[465] = { paint: paintViperDogfish, swim: 'tail', pec: null };

//   Frilled Shark (87, Chlamydoselachus anguineus, alive in the dark): a shark built like an eel, chocolate brown. The head
//   is a snake's, flat, with the mouth at its very end, not underneath, and rows of small three-pronged teeth; green
//   eyes; six gill slits, each edged with a ruffle of red-brown frill, the first running right round the throat like a
//   collar; one small back fin far to the rear over a long anal fin, and a long tail with no lower lobe
function paintFrilled() {
  const K = canvasKit(87, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.480, 1], [0.050, 0.430], [0.110, 0.400], [0.240, 0.396], [0.500, 0.410], [0.720, 0.440], [0.860, 0.470], [0.900, 0.476, 1],
    [0.900, 0.520, 1], [0.860, 0.526], [0.720, 0.560], [0.500, 0.600], [0.240, 0.610], [0.110, 0.590], [0.050, 0.550], [0.032, 0.520, 1]];
  sharkFin(K, [[0.890, 0.480], [0.940, 0.440], [0.990, 0.380, 1], [0.980, 0.470], [0.950, 0.520], [0.890, 0.518]], '#4a3628', '#241a12');
  sharkFin(K, [[0.700, 0.440], [0.740, 0.370], [0.790, 0.372, 1], [0.790, 0.458]], '#4a3628', '#241a12');
  sharkFin(K, [[0.660, 0.570], [0.700, 0.680], [0.800, 0.660, 1], [0.810, 0.540]], '#3c2c20', '#1a120c');
  sharkFin(K, [[0.540, 0.592], [0.570, 0.690], [0.630, 0.680, 1], [0.620, 0.578]], '#3c2c20', '#1a120c');
  fill(BODY, lin(0.4, 0.40, 0.4, 0.61, [[0, '#231810'], [0.3, '#5a4230'], [0.6, '#6e543e'], [1, '#2c2016']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '226,196,160', 2200);
    for (let i = 0; i < 12; i++) { const v = 0.44 + i * 0.012, u = 0.3 + rnd() * 0.2; x.strokeStyle = `rgba(20,12,6,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.014), ...P(u + 0.5, v + (0.5 - v) * 0.6)); x.stroke(); } /* long skin folds along the belly */
    // the frills: six slits, each with a ruffled red-brown edge; the first goes round the throat
    for (let i = 0; i < 6; i++) { const u = 0.190 + i * 0.020, top = i === 0 ? 0.404 : 0.430 + i * 0.004, bot = i === 0 ? 0.606 : 0.580 - i * 0.004; strokeQ(K, [u, top], [u + 0.016, (top + bot) / 2], [u, bot], 'rgba(10,6,4,0.9)', 3);
      for (let k = 0; k < 14; k++) { const t = k / 13, [fu, fv] = qAt([u, top], [u + 0.016, (top + bot) / 2], [u, bot], t); x.fillStyle = `rgba(${104 + (rnd() * 30 | 0)},48,40,${(0.45 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); x.ellipse(...P(fu + 0.005, fv), 3.6, 2.4, rnd() * 3, 0, 7); x.fill(); } }
    x.fillStyle = lin(0.02, 0.5, 0.18, 0.5, [[0, 'rgba(20,12,6,0.5)'], [1, 'rgba(20,12,6,0)']]); x.fillRect(0, 0, W * 0.18, H);
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(10,6,4,0.6)'; x.beginPath(); x.arc(...P(0.050 + i * 0.013, 0.452 - i * 0.003), 1.4, 0, 7); x.fill(); }
    x.fillStyle = '#0a0604'; x.beginPath(); x.ellipse(...P(0.044, 0.470), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.300, 0.590], [0.330, 0.700], [0.390, 0.690, 1], [0.370, 0.594]], '#4a3628', '#241a12');
  fishEye(K, 0.110, 0.462, 10, '#6aa07a', '#040604', { pupil: 0.56 });
  jaws(K, [0.030, 0.486], [0.034, 0.516], [0.170, 0.540], { bend: 0.004, w: 3.4, lean: 0.004, bone: 'rgba(60,44,32,0.98)', bone2: 'rgba(96,74,56,0.98)',
    teeth: [...Array(13)].map((_, i) => [0, 0.05 + i * 0.07, 0.014, 0.0016]).concat([...Array(13)].map((_, i) => [1, 0.05 + i * 0.07, 0.014, 0.0016])) });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.007, thick: 0.85, eye: [0.110, 0.462], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.55 });
}
PAINTED[87] = { paint: paintFrilled, swim: 'eel', pec: null };

//   Goblin Shark (86, Mitsukurina owstoni, fresh in a tub): soft, flabby, the pink-grey of skin with blood under it. Over
//   the mouth a long flat blade of a snout, pale and blunt-edged; under it the jaws, which are slung on loose skin and
//   shoot forward out of the head: both are shown thrust out, set with long thin nail-like teeth; a very small eye;
//   low rounded fins; a long drooping tail with no lower lobe
function paintGoblin() {
  const K = canvasKit(86, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.020, 0.440, 1], [0.110, 0.420], [0.200, 0.380], [0.320, 0.360], [0.520, 0.380], [0.700, 0.430], [0.820, 0.470], [0.850, 0.476, 1],
    [0.850, 0.520, 1], [0.820, 0.524], [0.700, 0.560], [0.520, 0.600], [0.330, 0.620], [0.240, 0.600], [0.190, 0.540], [0.110, 0.470], [0.024, 0.452, 1]];
  sharkFin(K, [[0.840, 0.480], [0.910, 0.440], [0.990, 0.390, 1], [0.985, 0.450], [0.940, 0.540], [0.860, 0.560], [0.840, 0.518]], '#c4a09c', '#8a6a6c');
  sharkFin(K, [[0.400, 0.366], [0.440, 0.290], [0.500, 0.300, 1], [0.510, 0.380]], '#c9a6a2', '#96767a');
  sharkFin(K, [[0.640, 0.414], [0.670, 0.360], [0.720, 0.366, 1], [0.724, 0.440]], '#c9a6a2', '#96767a');
  sharkFin(K, [[0.560, 0.590], [0.600, 0.690], [0.680, 0.670, 1], [0.680, 0.560]], '#b89490', '#806266'); sharkFin(K, [[0.700, 0.556], [0.730, 0.630], [0.790, 0.610, 1], [0.800, 0.530]], '#b89490', '#806266');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.62, [[0, '#8a6c70'], [0.3, '#c9a8a6'], [0.6, '#dcc0bc'], [1, '#a88a8c']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '255,236,232', 1600);
    for (let i = 0; i < 16; i++) { let u = 0.24 + rnd() * 0.5, v = 0.4 + rnd() * 0.16; for (let k = 0; k < 6; k++) { const u2 = u + 0.02 + rnd() * 0.03, v2 = v + (rnd() - 0.5) * 0.04; x.strokeStyle = `rgba(150,60,70,${(0.2 - k * 0.025).toFixed(3)})`; x.lineWidth = 1.5 - k * 0.15; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); u = u2; v = v2; } } /* blood under thin skin */
    for (let i = 0; i < 14; i++) { const v = 0.42 + i * 0.012, u = 0.3 + rnd() * 0.2; x.strokeStyle = `rgba(110,70,76,${(0.08 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.02), ...P(u + 0.46, v + (0.5 - v) * 0.6)); x.stroke(); }
    x.fillStyle = lin(0.02, 0.5, 0.2, 0.5, [[0, 'rgba(240,226,222,0.6)'], [1, 'rgba(240,226,222,0)']]); x.fillRect(0, 0, W * 0.2, H);
    for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(110,70,80,0.4)'; x.beginPath(); x.arc(...P(0.03 + rnd() * 0.17, 0.425 + rnd() * 0.03), 1.1, 0, 7); x.fill(); } /* the snout's sense pores */
    gillSlits(K, 0.300, 0.500, 5, 0.090, 0.014);
    x.fillStyle = '#3a2428'; x.beginPath(); x.ellipse(...P(0.130, 0.440), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.360, 0.580], [0.390, 0.700], [0.460, 0.690, 1], [0.440, 0.590]], '#c4a09c', '#8a6a6c');
  fishEye(K, 0.226, 0.428, 6, '#3c3038', '#0a0608', { pupil: 0.66 });
  // the jaws thrust out: slung below and ahead of the head on a sleeve of loose pink skin; nail teeth, long and uneven
  fill([[0.200, 0.520], [0.150, 0.500], [0.110, 0.520], [0.100, 0.600], [0.160, 0.640], [0.240, 0.600]], '#d6b4b0');
  jaws(K, [0.100, 0.526], [0.104, 0.596], [0.200, 0.580], { bend: 0.018, w: 5, lean: 0.006, bone: 'rgba(206,150,150,0.98)', bone2: 'rgba(190,130,134,0.98)',
    teeth: [...Array(11)].map((_, i) => [0, 0.05 + i * 0.085, 0.030 + (i * 7 % 4) * 0.008, 0.0013]).concat([...Array(11)].map((_, i) => [1, 0.05 + i * 0.085, 0.034 + (i * 5 % 3) * 0.010, 0.0013])) });
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.007, thick: 0.8, eye: [0.226, 0.428], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.7 });
}
PAINTED[86] = { paint: paintGoblin, swim: 'tail', pec: null };

//   Pointy-nosed Blue Chimaera (543, Hydrolagus trolli, alive in a submersible's lights): a ghost shark. Smooth, with no
//   scales, pale blue-grey; a soft pointed nose; a very large eye; over the head and along the side the canals of its
//   sense system show as dark seams, like the stitching of a doll; pectoral fins like wings; a tall first back fin
//   behind one long spine; the body tapering to a whip
function paintBlueChimaera() {
  const K = canvasKit(543, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.510, 1], [0.060, 0.450], [0.130, 0.390], [0.240, 0.360], [0.380, 0.380], [0.560, 0.440], [0.780, 0.490], [0.980, 0.520, 1],
    [0.780, 0.530], [0.560, 0.570], [0.380, 0.630], [0.240, 0.650], [0.140, 0.630], [0.080, 0.590], [0.040, 0.540, 1]];
  sharkFin(K, [[0.260, 0.366], [0.300, 0.180], [0.340, 0.200, 1], [0.400, 0.390]], '#7c94b4', '#3c4c68'); needle(K, 0.268, 0.364, 0.030, -0.230, 0.005, 'rgba(206,220,236,0.95)');
  fringe(K, [[0.420, 0.394], [0.560, 0.442], [0.780, 0.492], [0.975, 0.519]], (k) => 0.040 * (1 - k * 0.8), { col: [70, 90, 120], n: 150, a: 0.8, web: 0.5, lean: 0.012 });
  fringe(K, [[0.560, 0.568], [0.780, 0.528], [0.975, 0.521]], (k) => -0.034 * (1 - k * 0.8), { col: [70, 90, 120], n: 110, a: 0.8, web: 0.5, lean: 0.012 });
  sharkFin(K, [[0.440, 0.600], [0.480, 0.720], [0.560, 0.700, 1], [0.540, 0.580]], '#7c94b4', '#3c4c68');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.65, [[0, '#4c6484'], [0.3, '#8ea6c4'], [0.6, '#b4c6dc'], [1, '#6c82a0']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.04 + rnd() * 0.9, v = 0.37 + rnd() * 0.27, r = 8 + rnd() * 26; x.fillStyle = rnd() < 0.5 ? `rgba(30,50,80,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(240,246,255,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // the seams: the sense canals, drawn as dark lines with short cross ticks; over the snout, round the eye, down the cheek, along the side
    const seam = (a, b, c) => { strokeQ(K, a, b, c, 'rgba(20,34,60,0.7)', 1.8); for (let k = 0.06; k < 0.98; k += 0.07) { const [u, v] = qAt(a, b, c, k); x.strokeStyle = 'rgba(20,34,60,0.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v - 0.008)); x.lineTo(...P(u + 0.002, v + 0.008)); x.stroke(); } };
    seam([0.040, 0.500], [0.090, 0.430], [0.160, 0.400]); seam([0.160, 0.400], [0.220, 0.380], [0.280, 0.400]); seam([0.060, 0.530], [0.130, 0.560], [0.220, 0.560]); seam([0.140, 0.560], [0.150, 0.600], [0.190, 0.630]); seam([0.280, 0.400], [0.300, 0.470], [0.280, 0.540]); seam([0.280, 0.470], [0.600, 0.500], [0.970, 0.520]); seam([0.100, 0.440], [0.120, 0.480], [0.110, 0.530]);
    x.fillStyle = rad(0.07, 0.49, 0.06, [[0, 'rgba(244,248,255,0.4)'], [1, 'rgba(244,248,255,0)']]); x.fillRect(0, 0, W, H);
    strokeQ(K, [0.262, 0.500], [0.276, 0.560], [0.250, 0.620], 'rgba(10,20,40,0.85)', 3); /* its single gill opening */
    x.fillStyle = '#0a1424'; x.beginPath(); x.ellipse(...P(0.060, 0.500), 3, 2.3, 0, 0, 7); x.fill(); });
  // the wing: a broad pointed pectoral fin laid over the flank
  sharkFin(K, [[0.270, 0.560], [0.340, 0.820], [0.420, 0.840, 1], [0.400, 0.600]], '#8ea6c4', '#3c4c68');
  fishEye(K, 0.186, 0.470, 32, '#1c2c3c', '#020408', { pupil: 0.74 });
  { const c = K.x, [cx, cy] = K.P(0.186, 0.470); c.strokeStyle = 'rgba(190,220,236,0.6)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 30, 3.4, 5.4); c.stroke(); }
  jaws(K, [0.066, 0.566], [0.074, 0.580], [0.120, 0.588], { bend: 0.001, w: 4, lean: 0, bone: 'rgba(60,80,110,0.98)', bone2: 'rgba(206,214,226,0.95)' });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.7, eye: [0.186, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[543] = { paint: paintBlueChimaera, swim: 'eel', pec: null };

//   Knifenose Chimaera (462, Rhinochimaera atlantica, on a trawler's deck): the nose is a long flat blade, a third of the
//   animal, pale and soft, tapering to a point; behind it a small face with the mouth far back under the eye; skin pale
//   tan-grey, smooth; broad pectoral wings; a first back fin with a long spine; the body drawn out to a thread
function paintKnifenose() {
  const K = canvasKit(462, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.016, 0.470, 1], [0.120, 0.452], [0.230, 0.420], [0.300, 0.380], [0.400, 0.370], [0.540, 0.410], [0.760, 0.470], [0.985, 0.510, 1],
    [0.760, 0.520], [0.540, 0.560], [0.400, 0.610], [0.310, 0.610], [0.250, 0.570], [0.200, 0.520], [0.120, 0.496], [0.018, 0.482, 1]];
  sharkFin(K, [[0.400, 0.372], [0.440, 0.220], [0.480, 0.240, 1], [0.520, 0.404]], '#a89684', '#5c5044'); needle(K, 0.408, 0.370, 0.030, -0.190, 0.0046, 'rgba(232,224,210,0.95)');
  fringe(K, [[0.540, 0.412], [0.760, 0.472], [0.980, 0.509]], (k) => 0.034 * (1 - k * 0.8), { col: [90, 78, 66], n: 130, a: 0.8, web: 0.5, lean: 0.012 });
  fringe(K, [[0.600, 0.548], [0.760, 0.518], [0.980, 0.511]], (k) => -0.040 * (1 - k * 0.8), { col: [90, 78, 66], n: 110, a: 0.8, web: 0.5, lean: 0.012 });
  sharkFin(K, [[0.520, 0.570], [0.550, 0.680], [0.620, 0.660, 1], [0.610, 0.548]], '#a89684', '#5c5044');
  fill(BODY, lin(0.4, 0.37, 0.4, 0.61, [[0, '#7c6c5c'], [0.3, '#b8a896'], [0.6, '#d2c6b6'], [1, '#948474']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.02 + rnd() * 0.94, v = 0.38 + rnd() * 0.23, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(60,46,34,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(250,244,236,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // the blade: paler, soft, a line of sense pores along its upper and lower edge, fine vessels
    x.fillStyle = lin(0.01, 0.5, 0.24, 0.5, [[0, 'rgba(246,240,232,0.65)'], [0.8, 'rgba(246,240,232,0.3)'], [1, 'rgba(246,240,232,0)']]); x.fillRect(0, 0, W * 0.25, H);
    for (let i = 0; i < 26; i++) { const u = 0.03 + i * 0.008; for (const dv of [-0.012, 0.014]) { x.fillStyle = 'rgba(70,54,40,0.5)'; x.beginPath(); x.arc(...P(u, 0.472 + dv * (0.4 + u * 3) - u * 0.1), 1.1, 0, 7); x.fill(); } }
    strokeQ(K, [0.240, 0.430], [0.500, 0.470], [0.975, 0.510], 'rgba(60,46,34,0.5)', 1.6); strokeQ(K, [0.250, 0.450], [0.290, 0.400], [0.360, 0.400], 'rgba(60,46,34,0.4)', 1.4);
    strokeQ(K, [0.330, 0.490], [0.346, 0.550], [0.320, 0.600], 'rgba(30,22,16,0.85)', 3);
    x.fillStyle = '#2a1e16'; x.beginPath(); x.ellipse(...P(0.226, 0.470), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.340, 0.560], [0.400, 0.800], [0.480, 0.820, 1], [0.460, 0.590]], '#b8a896', '#5c5044');
  fishEye(K, 0.280, 0.450, 20, '#2c3a34', '#040605', { pupil: 0.7 });
  jaws(K, [0.224, 0.540], [0.230, 0.552], [0.270, 0.560], { bend: 0.001, w: 3.4, lean: 0, bone: 'rgba(96,82,70,0.98)', bone2: 'rgba(226,218,206,0.95)' });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.7, eye: [0.280, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85 });
}
PAINTED[462] = { paint: paintKnifenose, swim: 'eel', pec: null };

//   Blackbelly Lanternshark (549, Etmopterus lucifer, wet on a tray): the long thin one: its tail is nearly a third of it.
//   Grey-brown above; the black of the belly runs up the flank as two long pointed streaks, one forward and one back,
//   above the pelvic fins, sharp as ink strokes (the marks tell the lanternsharks apart); a long flat snout
function paintBlackbelly() {
  const K = canvasKit(549, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.020, 0.500, 1], [0.060, 0.460], [0.140, 0.420], [0.260, 0.400], [0.440, 0.410], [0.620, 0.450], [0.760, 0.480], [0.800, 0.484, 1],
    [0.800, 0.520, 1], [0.760, 0.524], [0.620, 0.556], [0.440, 0.590], [0.260, 0.600], [0.150, 0.590], [0.070, 0.560], [0.024, 0.520, 1]];
  sharkFin(K, [[0.790, 0.486], [0.880, 0.400], [0.990, 0.330, 1], [0.970, 0.430], [0.930, 0.500], [0.900, 0.540, 1], [0.850, 0.530], [0.790, 0.518]], '#3c3632', '#14110f');
  sharkFin(K, [[0.340, 0.404], [0.370, 0.330], [0.400, 0.326, 1], [0.410, 0.410]], '#4a423c', '#221e1a'); needle(K, 0.350, 0.402, 0.012, -0.090, 0.0034, 'rgba(226,220,206,0.95)');
  sharkFin(K, [[0.580, 0.440], [0.620, 0.330], [0.670, 0.326, 1], [0.680, 0.466]], '#4a423c', '#221e1a'); needle(K, 0.592, 0.436, 0.016, -0.130, 0.0038, 'rgba(226,220,206,0.95)');
  sharkFin(K, [[0.500, 0.580], [0.530, 0.660], [0.580, 0.650, 1], [0.570, 0.566]], '#16120f', '#080605');
  fill(BODY, lin(0.4, 0.40, 0.4, 0.60, [[0, '#2a2622'], [0.3, '#5a524a'], [0.55, '#746a60'], [0.66, '#0a0807'], [1, '#040303']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '220,210,196', 2000);
    path([[0.024, 0.524], [0.140, 0.520], [0.300, 0.530], [0.480, 0.534], [0.620, 0.520], [0.800, 0.506], [0.800, 0.62], [0.024, 0.62]]); x.fillStyle = '#050404'; x.fill();
    path([[0.520, 0.530], [0.470, 0.476], [0.400, 0.462, 1], [0.470, 0.500], [0.500, 0.534]]); x.fillStyle = '#050404'; x.fill(); /* the forward streak */
    path([[0.520, 0.530], [0.600, 0.480], [0.720, 0.470, 1], [0.620, 0.506], [0.560, 0.534]]); x.fillStyle = '#050404'; x.fill(); /* the rear streak */
    strokeQ(K, [0.700, 0.498], [0.760, 0.494], [0.796, 0.498], '#050404', 5);
    for (let i = 0; i < 150; i++) { const u = 0.05 + rnd() * 0.72, v = 0.536 + rnd() * 0.05 - Math.max(0, u - 0.5) * 0.08; glow.push([u, v, 0.0011, [120, 190, 230]]); x.fillStyle = 'rgba(120,170,206,0.45)'; x.beginPath(); x.arc(...P(u, v), 0.8, 0, 7); x.fill(); }
    gillSlits(K, 0.196, 0.500, 5, 0.050, 0.011);
    x.fillStyle = '#050404'; x.beginPath(); x.ellipse(...P(0.044, 0.490), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.240, 0.550], [0.270, 0.640], [0.320, 0.640, 1], [0.300, 0.556]], '#3c3632', '#14110f');
  fishEye(K, 0.110, 0.474, 14, '#6ab08a', '#040605', { pupil: 0.56 });
  jaws(K, [0.064, 0.552], [0.070, 0.562], [0.130, 0.566], { bend: 0.001, w: 2.4, lean: 0.001, bone: 'rgba(30,26,22,0.98)', bone2: 'rgba(50,44,38,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.004, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.8, eye: [0.110, 0.474], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[549] = { paint: paintBlackbelly, swim: 'tail', pec: null };

//   Cookiecutter Shark (90, Isistius brasiliensis, landed on a deck): a small cigar of a shark, chocolate brown above and
//   paler below (the pale underside is one sheet of light), with a dark collar round the throat that is left unlit;
//   large green-blue eyes set forward; a short blunt nose; thick sucker lips, and in the lower jaw one band of joined
//   triangular teeth like a saw blade; small fins all set far back; a broad paddle tail
function paintCookiecutter() {
  const K = canvasKit(90, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.500], [0.050, 0.450], [0.100, 0.410], [0.220, 0.390], [0.460, 0.390], [0.680, 0.420], [0.820, 0.460], [0.860, 0.466, 1],
    [0.860, 0.530, 1], [0.820, 0.536], [0.680, 0.580], [0.460, 0.610], [0.220, 0.610], [0.100, 0.590], [0.050, 0.550]];
  sharkFin(K, [[0.850, 0.470], [0.920, 0.370], [0.980, 0.340, 1], [0.964, 0.460], [0.970, 0.540], [0.980, 0.640, 1], [0.920, 0.610], [0.850, 0.528]], '#4c3626', '#1c130c');
  sharkFin(K, [[0.640, 0.412], [0.670, 0.360], [0.710, 0.360, 1], [0.716, 0.428]], '#5a4230', '#2a1c12'); sharkFin(K, [[0.740, 0.434], [0.770, 0.380], [0.810, 0.384, 1], [0.814, 0.456]], '#5a4230', '#2a1c12');
  sharkFin(K, [[0.660, 0.584], [0.690, 0.650], [0.740, 0.640, 1], [0.736, 0.566]], '#5a4230', '#2a1c12');
  fill(BODY, lin(0.4, 0.39, 0.4, 0.61, [[0, '#2c1e14'], [0.3, '#5e4634'], [0.55, '#7a5e48'], [0.8, '#a88c72'], [1, '#6a543e']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '236,210,180', 2200);
    path([[0.180, 0.392], [0.230, 0.392], [0.250, 0.500], [0.230, 0.612], [0.180, 0.612], [0.196, 0.500]]); x.fillStyle = 'rgba(20,12,8,0.85)'; x.fill(); /* the dark collar */
    for (let i = 0; i < 240; i++) { const u = 0.06 + rnd() * 0.78, v = 0.53 + rnd() * 0.07; if (u > 0.17 && u < 0.26) continue; glow.push([u, v, 0.0012, [150, 230, 190]]); x.fillStyle = 'rgba(190,230,206,0.4)'; x.beginPath(); x.arc(...P(u, v), 0.9, 0, 7); x.fill(); }
    gillSlits(K, 0.250, 0.510, 5, 0.040, 0.010);
    x.fillStyle = '#0a0604'; x.beginPath(); x.ellipse(...P(0.054, 0.480), 3, 2.3, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.280, 0.570], [0.310, 0.650], [0.360, 0.650, 1], [0.340, 0.580]], '#5a4230', '#2a1c12');
  fishEye(K, 0.104, 0.462, 17, '#5aa894', '#040605', { pupil: 0.56 });
  // the mouth: thick pale sucker lips; the lower jaw's saw: one band of joined triangles
  { const c = K.x, Q = K.P; c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.moveTo(...Q(0.060, 0.560)); c.quadraticCurveTo(...Q(0.090, 0.556), ...Q(0.126, 0.572)); c.quadraticCurveTo(...Q(0.090, 0.580), ...Q(0.060, 0.572)); c.closePath(); c.fill(); c.restore(); c.fillStyle = '#e6e2d6'; c.beginPath(); c.moveTo(...Q(0.062, 0.576)); for (let i = 0; i <= 10; i++) { c.lineTo(...Q(0.064 + i * 0.006, 0.560)); c.lineTo(...Q(0.067 + i * 0.006, 0.576)); } c.closePath(); c.fill(); }
  strokeQ(K, [0.056, 0.556], [0.090, 0.548], [0.130, 0.570], '#c9b49c', 6); strokeQ(K, [0.058, 0.580], [0.090, 0.590], [0.130, 0.576], '#b8a288', 6.5);
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.008, thick: 0.9, eye: [0.104, 0.462], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[90] = { paint: paintCookiecutter, swim: 'tail', pec: null };

//   False Catshark (466, Pseudotriakis microdon, coming at a submersible): a big soft shark, grey-brown, with a broad
//   blunt head and long cat's eyes. Its first back fin is not a fin so much as a ridge: very long, very low, a keel
//   along the middle of the back; the second is tall; a huge mouth with hundreds of tiny teeth; pale pectoral fins
function paintFalseCatshark() {
  const K = canvasKit(466, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.040, 0.430], [0.100, 0.380], [0.240, 0.360], [0.460, 0.370], [0.680, 0.420], [0.820, 0.460], [0.860, 0.466, 1],
    [0.860, 0.520, 1], [0.820, 0.526], [0.680, 0.570], [0.460, 0.620], [0.240, 0.630], [0.110, 0.600], [0.046, 0.550]];
  sharkFin(K, [[0.850, 0.470], [0.910, 0.410], [0.985, 0.350, 1], [0.980, 0.440], [0.950, 0.520], [0.900, 0.560, 1], [0.850, 0.518]], '#5c5248', '#2a241e');
  sharkFin(K, [[0.340, 0.366], [0.440, 0.320], [0.560, 0.326], [0.620, 0.404]], '#6a5e52', '#3a322a'); /* the keel */
  sharkFin(K, [[0.680, 0.418], [0.720, 0.310], [0.780, 0.310, 1], [0.790, 0.452]], '#6a5e52', '#3a322a');
  sharkFin(K, [[0.660, 0.580], [0.700, 0.680], [0.770, 0.660, 1], [0.770, 0.546]], '#5c5248', '#2a241e'); sharkFin(K, [[0.520, 0.610], [0.540, 0.700], [0.600, 0.690, 1], [0.600, 0.596]], '#5c5248', '#2a241e');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.63, [[0, '#3a322a'], [0.3, '#7a6e60'], [0.6, '#968a7c'], [1, '#52483e']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '236,226,210', 2400);
    for (let i = 0; i < 14; i++) { const v = 0.42 + i * 0.013, u = 0.26 + rnd() * 0.2; x.strokeStyle = `rgba(30,24,18,${(0.06 + rnd() * 0.1).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.02), ...P(u + 0.5, v + (0.49 - v) * 0.6)); x.stroke(); }
    gillSlits(K, 0.230, 0.500, 5, 0.080, 0.014);
    x.fillStyle = '#14100c'; x.beginPath(); x.ellipse(...P(0.050, 0.460), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.580], [0.320, 0.720], [0.400, 0.720, 1], [0.380, 0.590]], '#b8ac9c', '#5c5248');
  { const c = K.x, [cx, cy] = K.P(0.130, 0.450); c.fillStyle = '#0a0806'; c.beginPath(); c.ellipse(cx, cy, 26, 11, -0.1, 0, 7); c.fill(); const g = c.createLinearGradient(cx - 22, cy, cx + 22, cy); g.addColorStop(0, '#5c7c5c'); g.addColorStop(0.5, '#a8c49a'); g.addColorStop(1, '#4c6c4c'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, 22, 8, -0.1, 0, 7); c.fill(); c.fillStyle = '#040604'; c.beginPath(); c.ellipse(cx, cy, 13, 4, -0.1, 0, 7); c.fill(); } /* the long cat's eye */
  jaws(K, [0.040, 0.540], [0.048, 0.560], [0.200, 0.580], { bend: 0.003, w: 4, lean: 0.001, bone: 'rgba(60,52,44,0.98)', bone2: 'rgba(110,100,88,0.98)', teeth: [...Array(40)].map((_, i) => [i % 2, 0.03 + i * 0.024, 0.004, 0.0006]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.85, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.7 });
}
PAINTED[466] = { paint: paintFalseCatshark, swim: 'tail', pec: null };

//   Bramble Shark (468, Echinorhinus brucus, alongside a boat): a heavy grey shark with a violet cast, pale below, and
//   scattered over it the thorns of its name: big denticles like the heads of nails, each a pale round boss with a
//   point, some fused into plates, standing well apart; a short broad nose; both back fins small and set far back,
//   close together, over the pelvic fins; no anal fin; a thick tail
function paintBramble() {
  const K = canvasKit(468, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.044, 0.430], [0.110, 0.370], [0.260, 0.340], [0.480, 0.350], [0.680, 0.400], [0.820, 0.450], [0.860, 0.458, 1],
    [0.860, 0.530, 1], [0.820, 0.538], [0.680, 0.590], [0.480, 0.640], [0.260, 0.650], [0.120, 0.620], [0.050, 0.560]];
  sharkFin(K, [[0.850, 0.462], [0.920, 0.370], [0.985, 0.300, 1], [0.970, 0.430], [0.950, 0.520], [0.960, 0.580, 1], [0.900, 0.570], [0.850, 0.528]], '#5c5664', '#2a2630');
  sharkFin(K, [[0.640, 0.390], [0.670, 0.320], [0.710, 0.320, 1], [0.716, 0.410]], '#6a6472', '#3a3640'); sharkFin(K, [[0.730, 0.416], [0.760, 0.350], [0.800, 0.352, 1], [0.806, 0.444]], '#6a6472', '#3a3640');
  sharkFin(K, [[0.640, 0.600], [0.680, 0.700], [0.750, 0.680, 1], [0.746, 0.566]], '#5c5664', '#2a2630');
  fill(BODY, lin(0.4, 0.34, 0.4, 0.65, [[0, '#3a3440'], [0.3, '#6e687a'], [0.6, '#8c8696'], [0.85, '#c4c0c6'], [1, '#8a868e']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '236,232,244', 2200);
    const th = []; let tries = 0; while (th.length < 44 && tries++ < 5000) { const u = 0.10 + rnd() * 0.72, v = 0.36 + rnd() * 0.26; if (th.every(([a, b]) => Math.hypot((a - u) * W, (b - v) * H) > 34 + rnd() * 40)) th.push([u, v, 2.5 + rnd() * rnd() * 7]); }
    for (const [u, v, r] of th) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(20,18,26,0.5)'; x.beginPath(); x.ellipse(cx + 1.5, cy + 2, r * 1.1, r * 0.9, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(190,186,198,0.8)'; x.beginPath(); x.ellipse(cx, cy, r, r * 0.8, rnd(), 0, 7); x.fill(); x.fillStyle = 'rgba(232,230,236,0.85)'; x.beginPath(); x.moveTo(cx - 1.5, cy + 1); x.lineTo(cx + r * 0.9, cy - r * 0.9); x.lineTo(cx + 2, cy + 2); x.closePath(); x.fill(); for (let k = 0; k < 6; k++) { const a = k * 1.05; x.strokeStyle = 'rgba(60,56,70,0.35)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); x.stroke(); } }
    gillSlits(K, 0.230, 0.500, 5, 0.090, 0.014);
    x.fillStyle = '#14121a'; x.beginPath(); x.ellipse(...P(0.054, 0.460), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.590], [0.330, 0.730], [0.410, 0.720, 1], [0.380, 0.600]], '#6e687a', '#2a2630');
  fishEye(K, 0.130, 0.446, 12, '#7aa48c', '#040605', { pupil: 0.56 });
  jaws(K, [0.060, 0.560], [0.068, 0.580], [0.180, 0.592], { bend: 0.003, w: 4, lean: 0.001, bone: 'rgba(70,64,80,0.98)', bone2: 'rgba(190,186,196,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.008, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.9, eye: [0.130, 0.446], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6 });
}
PAINTED[468] = { paint: paintBramble, swim: 'tail', pec: null };

//   Bluntnose Sixgill Shark (89, Hexanchus griseus, alive by night): an old kind of shark. A wide blunt head like a
//   shovel with small pale-green eyes set at its corners; six long gill slits where other sharks have five; pale sandy
//   grey with a paler line along the side; one back fin only, small, far back near the tail; a long tail with a deep
//   notch; the lower teeth broad combs
function paintSixgill() {
  const K = canvasKit(89, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.500], [0.030, 0.440], [0.090, 0.390], [0.240, 0.360], [0.480, 0.370], [0.680, 0.420], [0.800, 0.460], [0.840, 0.466, 1],
    [0.840, 0.524, 1], [0.800, 0.530], [0.680, 0.580], [0.480, 0.630], [0.240, 0.640], [0.110, 0.610], [0.040, 0.560]];
  sharkFin(K, [[0.830, 0.470], [0.910, 0.370], [0.990, 0.290, 1], [0.985, 0.350], [0.960, 0.340, 1], [0.940, 0.470], [0.930, 0.540], [0.880, 0.570, 1], [0.830, 0.520]], '#8a7e6c', '#3c342a');
  sharkFin(K, [[0.660, 0.414], [0.700, 0.330], [0.750, 0.330, 1], [0.756, 0.446]], '#968a78', '#4c4236');
  sharkFin(K, [[0.580, 0.606], [0.620, 0.700], [0.690, 0.680, 1], [0.690, 0.574]], '#8a7e6c', '#3c342a'); sharkFin(K, [[0.720, 0.566], [0.750, 0.640], [0.800, 0.620, 1], [0.800, 0.532]], '#8a7e6c', '#3c342a');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.64, [[0, '#5c5244'], [0.3, '#a09480'], [0.55, '#b8ac98'], [0.8, '#dcd4c6'], [1, '#a09888']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '250,244,232', 2600);
    strokeQ(K, [0.260, 0.480], [0.560, 0.490], [0.836, 0.494], 'rgba(244,238,226,0.5)', 2.4);
    gillSlits(K, 0.196, 0.500, 6, 0.150, 0.014, 0.010);
    for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(40,32,24,0.45)'; x.beginPath(); x.arc(...P(0.040 + i * 0.012, 0.450 - Math.sin(i * 0.3) * 0.02), 1.3, 0, 7); x.fill(); }
    x.fillStyle = '#1a140e'; x.beginPath(); x.ellipse(...P(0.040, 0.480), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.590], [0.320, 0.740], [0.410, 0.740, 1], [0.380, 0.600]], '#a09480', '#3c342a');
  fishEye(K, 0.110, 0.456, 11, '#a8d0a4', '#040604', { pupil: 0.5 });
  jaws(K, [0.040, 0.560], [0.050, 0.584], [0.176, 0.596], { bend: 0.004, w: 4.4, lean: 0.001, bone: 'rgba(96,86,72,0.98)', bone2: 'rgba(206,198,184,0.98)', teeth: [...Array(8)].map((_, i) => [0, 0.08 + i * 0.11, 0.012, 0.0014]).concat([...Array(6)].map((_, i) => [1, 0.10 + i * 0.14, 0.012, 0.0050])) });
  return relief(K.c, BODY, { zmax: 0.054, zedge: 0.008, thick: 0.9, eye: [0.110, 0.456], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6 });
}
PAINTED[89] = { paint: paintSixgill, swim: 'tail', pec: null };

//   Greenland Shark (85, Somniosus microcephalus, alive under ice): a great slow cylinder of a shark. Grey, mottled and
//   scarred like weathered stone, pale scratches and dark blotches; a short round snout; a very small eye, clouded, and
//   hanging from it a pale thread (the parasite most of them carry); fins small for its bulk, without spines; a thick
//   tail stalk and a broad tail
function paintGreenland() {
  const K = canvasKit(85, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.040, 0.420], [0.100, 0.360], [0.240, 0.330], [0.480, 0.340], [0.680, 0.400], [0.800, 0.450], [0.846, 0.458, 1],
    [0.846, 0.536, 1], [0.800, 0.544], [0.680, 0.600], [0.480, 0.660], [0.240, 0.670], [0.110, 0.630], [0.046, 0.560]];
  sharkFin(K, [[0.836, 0.462], [0.910, 0.360], [0.975, 0.310, 1], [0.964, 0.440], [0.950, 0.530], [0.960, 0.620, 1], [0.900, 0.590], [0.836, 0.532]], '#4c4e4a', '#20221f');
  sharkFin(K, [[0.440, 0.340], [0.470, 0.280], [0.520, 0.280, 1], [0.530, 0.352]], '#565852', '#2a2c28'); sharkFin(K, [[0.690, 0.404], [0.720, 0.350], [0.760, 0.352, 1], [0.766, 0.432]], '#565852', '#2a2c28');
  sharkFin(K, [[0.640, 0.612], [0.670, 0.690], [0.730, 0.680, 1], [0.734, 0.580]], '#4c4e4a', '#20221f');
  fill(BODY, lin(0.4, 0.33, 0.4, 0.67, [[0, '#2c2e2a'], [0.3, '#5e605a'], [0.6, '#74766e'], [1, '#3c3e38']]));
  inside(BODY, () => {
    sharkSkin(K, BODY, '226,230,216', 3000);
    for (let i = 0; i < 90; i++) { const u = 0.06 + rnd() * 0.76, v = 0.35 + rnd() * 0.3, r = 4 + rnd() * rnd() * 30, n = 6 + (rnd() * 4 | 0); x.fillStyle = rnd() < 0.6 ? `rgba(16,18,14,${(0.08 + rnd() * 0.2).toFixed(3)})` : `rgba(214,218,204,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.5 + rnd() * 0.7), [cx, cy] = P(u, v); k ? x.lineTo(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    for (let i = 0; i < 40; i++) { const u = 0.08 + rnd() * 0.72, v = 0.36 + rnd() * 0.28, a = rnd() * 3, l = 0.01 + rnd() * 0.04; x.strokeStyle = `rgba(226,230,216,${(0.14 + rnd() * 0.26).toFixed(3)})`; x.lineWidth = 0.9 + rnd(); x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + Math.cos(a) * l, v + Math.sin(a) * l)); x.stroke(); } /* old scratches */
    gillSlits(K, 0.230, 0.510, 5, 0.070, 0.014);
    x.fillStyle = '#0c0e0a'; x.beginPath(); x.ellipse(...P(0.050, 0.460), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.610], [0.320, 0.720], [0.390, 0.720, 1], [0.370, 0.620]], '#565852', '#20221f');
  fishEye(K, 0.130, 0.440, 8, '#9ab0b4', '#1c2426', { pupil: 0.5 });
  strokeQ(K, [0.130, 0.446], [0.136, 0.500], [0.124, 0.560], 'rgba(226,220,196,0.85)', 2); /* the parasite hanging from the eye */
  jaws(K, [0.060, 0.580], [0.070, 0.600], [0.180, 0.610], { bend: 0.002, w: 4.4, lean: 0.001, bone: 'rgba(50,52,46,0.98)', bone2: 'rgba(96,98,90,0.98)', teeth: [...Array(16)].map((_, i) => [i % 2, 0.05 + i * 0.058, 0.006, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.95, eye: [0.130, 0.440], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5 });
}
PAINTED[85] = { paint: paintGreenland, swim: 'tail', pec: null };

// (7.18.10) The game's own undocumented deep species. No photograph exists: each is built from the real animals nearest to
// it (named in its note) and from its journal line, to the same standard as the documented ones.
//   Silvered Mirrorfish (498; from the lookdowns and the deep-sea hatchetfish's mirror): "its flanks are mirrors so
//   perfect that, side-on, it vanishes". A tall thin blade of a fish; the flank not scales but a few large flat facets of
//   polished silver, each catching a different piece of the water, with hairline dark joints; a black rim along the back
//   so nothing shows from above; a large eye; a small steep mouth; the first rays of the back and belly fins drawn out
//   into threads
function paintMirrorfish() {
  const K = canvasKit(498, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.080, 0.540, 1], [0.100, 0.440], [0.170, 0.310], [0.300, 0.200], [0.440, 0.170, 1], [0.580, 0.230], [0.720, 0.360], [0.800, 0.450], [0.840, 0.470, 1],
    [0.840, 0.530, 1], [0.800, 0.550], [0.720, 0.640], [0.580, 0.760], [0.440, 0.810, 1], [0.300, 0.770], [0.170, 0.680], [0.100, 0.600]];
  const RAY = [206, 216, 224];
  rayFin(K, [0.832, 0.474], [0.832, 0.526], [0.985, 0.320], [0.985, 0.680], 18, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.18 });
  rayFin(K, [0.460, 0.184], [0.780, 0.430], [0.560, 0.110], [0.840, 0.380], 26, { len: (k) => 1 - 0.6 * k, w: 1.4, col: RAY, web: 0.16 });
  rayFin(K, [0.460, 0.798], [0.780, 0.570], [0.560, 0.870], [0.840, 0.620], 26, { len: (k) => 1 - 0.6 * k, w: 1.4, col: RAY, web: 0.16 });
  strokeQ(K, [0.450, 0.176], [0.520, 0.060], [0.700, 0.020], 'rgba(214,224,232,0.8)', 1.6); strokeQ(K, [0.450, 0.806], [0.520, 0.920], [0.700, 0.970], 'rgba(214,224,232,0.8)', 1.6);
  fill(BODY, lin(0.4, 0.17, 0.4, 0.81, [[0, '#06080c'], [0.05, '#0a0d12'], [0.1, '#93a3b0'], [0.5, '#dfe6ea'], [0.9, '#a6b4be'], [1, '#56626c']]));
  inside(BODY, () => {
    // the facets: large flat panes laid like leaded glass; each takes one tone of the water round it: deep blue, pale, dark
    const pts = []; for (let i = 0; i < 26; i++) pts.push([0.22 + rnd() * 0.6, 0.2 + rnd() * 0.6]);
    const cw = 640, ch = 480, cell = document.createElement('canvas'); cell.width = cw; cell.height = ch; const cx2 = cell.getContext('2d'), im = cx2.createImageData(cw, ch), tone = pts.map(() => { const t = rnd(); return t < 0.3 ? [122, 150, 178] : t < 0.6 ? [226, 234, 240] : t < 0.85 ? [176, 194, 210] : [96, 124, 152]; });
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const u = i / cw, v = j / ch; let b = 0, bd = 9, sd = 9; for (let k = 0; k < pts.length; k++) { const d = Math.hypot((pts[k][0] - u) * 1.33, pts[k][1] - v); if (d < bd) { sd = bd; bd = d; b = k; } else if (d < sd) sd = d; } const e = Math.max(0, 1 - (sd - bd) / 0.0034), o = (j * cw + i) * 4, g = 0.9 + 0.25 * (v - pts[b][1]) / 0.2; im.data[o] = tone[b][0] * g * (1 - e * 0.7); im.data[o + 1] = tone[b][1] * g * (1 - e * 0.7); im.data[o + 2] = tone[b][2] * g * (1 - e * 0.65); im.data[o + 3] = 120 + e * 60; }
    cx2.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(cell, 0, 0, W, H);
    x.fillStyle = lin(0.4, 0.17, 0.4, 0.26, [[0, 'rgba(4,6,10,0.96)'], [1, 'rgba(4,6,10,0)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) { const u = 0.26 + rnd() * 0.5, v = 0.28 + rnd() * 0.44, l = 0.04 + rnd() * 0.1; x.strokeStyle = `rgba(255,255,255,${(0.2 + rnd() * 0.4).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l * 0.3, v + l)); x.stroke(); }
    // the head: plain dark steel, the gill cover one bright plate
    x.fillStyle = lin(0.07, 0.5, 0.26, 0.5, [[0, 'rgba(20,28,38,0.9)'], [0.8, 'rgba(20,28,38,0.6)'], [1, 'rgba(20,28,38,0)']]); x.fillRect(0, 0, W * 0.27, H);
    const GILL = [[0.190, 0.400], [0.250, 0.380], [0.270, 0.500], [0.250, 0.640], [0.190, 0.620], [0.204, 0.500]]; path(GILL); x.fillStyle = lin(0.19, 0.4, 0.27, 0.64, [[0, 'rgba(120,140,160,0.4)'], [0.5, 'rgba(206,216,226,0.42)'], [1, 'rgba(96,116,136,0.36)']]); x.fill(); strokeQ(K, [0.252, 0.382], [0.280, 0.500], [0.252, 0.638], 'rgba(10,14,20,0.8)', 2.4);
    x.fillStyle = '#04060a'; x.beginPath(); x.ellipse(...P(0.100, 0.490), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.170, 0.470, 34, '#c2ccd4', '#06080c', { pupil: 0.56 });
  jaws(K, [0.084, 0.534], [0.082, 0.572], [0.130, 0.620], { bend: 0.006, w: 4.4, lean: 0.001, bone: 'rgba(60,72,84,0.98)', bone2: 'rgba(120,134,146,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.22, eye: [0.170, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0 });
}
PAINTED[498] = { paint: paintMirrorfish, swim: 'row', pec: [0.290, 0.580, [0.8, 0.84, 0.88]] };

//   Banded Glow Eel (499; from the snipe eels and the bioluminescent bands of some deep worms and squid): "a thin black
//   eel that lights bands along its body in slow, travelling waves". A long black ribbon with a small blunt head; at
//   even gaps along it a collar of pale tissue where the black skin thins: each collar a row of small light organs,
//   not a painted stripe, brighter at its middle; between them the skin is matt
function paintGlowEel() {
  const K = canvasKit(499, 1024, 320), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.030, 0.500], [0.040, 0.440], [0.080, 0.410], [0.160, 0.410], [0.500, 0.430], [0.800, 0.470], [0.985, 0.510, 1],
    [0.800, 0.540], [0.500, 0.580], [0.160, 0.600], [0.080, 0.600], [0.040, 0.570]];
  fringe(K, [[0.200, 0.412], [0.500, 0.432], [0.800, 0.472], [0.980, 0.509]], (k) => 0.060 * (1 - k * 0.7), { col: [40, 40, 44], n: 190, a: 0.85, web: 0.4, lean: 0.012 });
  fringe(K, [[0.240, 0.596], [0.500, 0.578], [0.800, 0.538], [0.980, 0.511]], (k) => -0.060 * (1 - k * 0.7), { col: [40, 40, 44], n: 180, a: 0.85, web: 0.4, lean: 0.012 });
  fill(BODY, lin(0.4, 0.41, 0.4, 0.60, [[0, '#040404'], [0.5, '#141414'], [1, '#050505']]));
  inside(BODY, () => {
    for (let i = 0; i < 1400; i++) { const u = 0.03 + rnd() * 0.95, v = 0.41 + rnd() * 0.19; x.fillStyle = `rgba(110,110,116,${(0.04 + rnd() * 0.1).toFixed(3)})`; x.fillRect(u * W, v * H, 1.2, 1.2); }
    for (let b = 0; b < 13; b++) { const u = 0.150 + b * 0.062 + (rnd() - 0.5) * 0.006, top = edgeAt(BODY, u, -1) + 0.012, bot = edgeAt(BODY, u, 1) - 0.012; x.fillStyle = 'rgba(70,90,84,0.5)'; x.fillRect((u - 0.006) * W, top * H, 0.012 * W, (bot - top) * H);
      const n = 5 + (b % 2); for (let k = 0; k < n; k++) { const v = top + (bot - top) * (k + 0.5) / n, r = 0.0026 * (1 - Math.abs(k - (n - 1) / 2) / n * 0.8), [cx, cy] = P(u + (rnd() - 0.5) * 0.003, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r * W * 1.5, 0, 7); x.fill(); x.fillStyle = '#d2ece0'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r, [170, 236, 210]]); } }
    strokeQ(K, [0.130, 0.414], [0.146, 0.500], [0.130, 0.598], 'rgba(120,120,126,0.3)', 1.6); });
  fishEye(K, 0.076, 0.470, 7, '#5c6462', '#000', { pupil: 0.64 });
  jaws(K, [0.032, 0.506], [0.038, 0.536], [0.120, 0.556], { bend: 0.003, w: 3, lean: 0.002, bone: 'rgba(40,40,44,0.98)', bone2: 'rgba(64,64,70,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.06 + i * 0.07, 0.008, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.028, zedge: 0.005, thick: 0.75, eye: [0.076, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.4, glow });
}
PAINTED[499] = { paint: paintGlowEel, swim: 'eel', pec: null };

//   Canyon Ember-lure Angler (500; from the sea toads and coffinfish that sit on rock, and the anglers' rod): "an
//   anglerfish of the canyon walls whose lure smoulders orange like a coal". A squat, rough fish the colour and texture
//   of the wall it lies on: brown-black, lumped and pitted like basalt, with pale lichen-like flecks; a broad flat head, a
//   wide mouth of short close teeth; a short stiff rod and at its end the ember: a ragged bulb, dark-crusted, glowing
//   orange through cracks
function paintEmberAngler() {
  const K = canvasKit(500, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.110, 0.520, 1], [0.130, 0.420], [0.200, 0.340], [0.330, 0.300], [0.480, 0.320], [0.600, 0.390], [0.700, 0.440], [0.760, 0.450, 1],
    [0.760, 0.540, 1], [0.700, 0.550], [0.600, 0.610], [0.480, 0.700], [0.330, 0.740], [0.200, 0.720], [0.130, 0.640], [0.110, 0.580, 1]];
  fingerTail(K, [0.752, 0.456], [0.752, 0.534], [0.940, 0.370], [0.940, 0.620], 8, '#3a2a1e', '#7a6048');
  rayFin(K, [0.560, 0.370], [0.680, 0.430], [0.620, 0.280], [0.740, 0.370], 7, { len: (k) => 1 - 0.3 * k, w: 2.8, col: [96, 74, 54], web: 0.3, ray: 0.9 });
  rayFin(K, [0.560, 0.640], [0.680, 0.560], [0.620, 0.730], [0.740, 0.630], 6, { len: (k) => 1 - 0.3 * k, w: 2.8, col: [96, 74, 54], web: 0.3, ray: 0.9 });
  strokeQ(K, [0.230, 0.330], [0.200, 0.220], [0.150, 0.170], '#3a2a1e', 7); strokeQ(K, [0.226, 0.326], [0.196, 0.216], [0.150, 0.164], 'rgba(170,130,96,0.4)', 1.6);
  fill(BODY, rad(0.38, 0.50, 0.34, [[0, '#4a3626'], [0.6, '#2c1f15'], [1, '#100b07']]));
  inside(BODY, () => {
    // basalt: lumps (lit above, dark below), pits, and pale flecks like lichen
    for (let i = 0; i < 150; i++) { const u = 0.12 + rnd() * 0.62, v = 0.31 + rnd() * 0.42, r = 5 + rnd() * rnd() * 22, [cx, cy] = P(u, v); x.fillStyle = `rgba(6,4,2,${(0.14 + rnd() * 0.22).toFixed(3)})`; x.beginPath(); x.ellipse(cx + 1.5, cy + r * 0.3, r * 1.1, r * 0.8, rnd() * 3, 0, 7); x.fill(); x.fillStyle = `rgba(150,112,80,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(cx - 1, cy - r * 0.2, r * 0.9, r * 0.6, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 70; i++) { const [cx, cy] = P(0.13 + rnd() * 0.6, 0.32 + rnd() * 0.4); x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.ellipse(cx, cy, 1.5 + rnd() * 3, 1 + rnd() * 2, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { const u = 0.13 + rnd() * 0.6, v = 0.31 + rnd() * 0.3, r = 2 + rnd() * 6, n = 5 + (rnd() * 4 | 0), [cx, cy] = P(u, v); x.fillStyle = `rgba(196,190,160,${(0.16 + rnd() * 0.3).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.4 + rnd() * 0.9); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    x.fillStyle = rad(0.20, 0.34, 0.2, [[0, 'rgba(255,140,60,0.16)'], [1, 'rgba(255,140,60,0)']]); x.fillRect(0, 0, W, H); /* the ember's glow on the brow */
    strokeQ(K, [0.330, 0.310], [0.370, 0.520], [0.330, 0.730], 'rgba(6,4,2,0.6)', 2.6); });
  // the ember: a ragged crusted bulb, the orange showing through its cracks
  { const [cx, cy] = P(0.146, 0.166); x.fillStyle = '#1a100a'; x.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, rr = 20 * (0.75 + rnd() * 0.5); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill();
    for (let k = 0; k < 7; k++) { const a = rnd() * 6.283, l = 8 + rnd() * 12; const g = x.createLinearGradient(cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l); g.addColorStop(0, '#ffd08a'); g.addColorStop(1, '#d2501c'); x.strokeStyle = g; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 6, cy + Math.sin(a) * l * 0.5 + (rnd() - 0.5) * 6); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
    x.fillStyle = '#ffe2b0'; x.beginPath(); x.arc(cx, cy, 4.5, 0, 7); x.fill(); glow.push([0.146, 0.166, 0.013, [255, 150, 70]]); }
  fishEye(K, 0.250, 0.400, 9, '#7a5c3c', '#080503', { pupil: 0.62 });
  jaws(K, [0.114, 0.510], [0.116, 0.590], [0.330, 0.640], { bend: 0.012, w: 7, lean: 0.004, bone: 'rgba(70,50,34,0.98)', bone2: 'rgba(96,72,50,0.98)', teeth: [...Array(34)].map((_, i) => [i % 2, 0.04 + i * 0.028, 0.012 + (i % 3) * 0.004, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.090, zedge: 0.010, thick: 0.9, eye: [0.250, 0.400], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.4, glow });
}
PAINTED[500] = { paint: paintEmberAngler, swim: 'row', pec: [0.470, 0.580, [0.3, 0.22, 0.16]] };

//   Glassbone Hatchetfish (501; from the hatchetfish and the glass catfish): "so clear that its skeleton shows, like a
//   drawing in glass". A hatchet's outline with nothing in it but what must be there: the spine and its ribs drawn fine
//   and pale, the skull's plates, the fin rays' bases, the eye, the dark thread of the gut; the flesh only a tint; along
//   the keel its row of windows, the one solid thing
function paintGlasshatchet() {
  const K = canvasKit(501, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.080, 0.450, 1], [0.110, 0.380], [0.160, 0.320, 1], [0.240, 0.240], [0.380, 0.170], [0.500, 0.160, 1], [0.660, 0.290], [0.790, 0.380, 1], [0.870, 0.370], [0.874, 0.450, 1],
    [0.760, 0.460], [0.600, 0.560, 1], [0.590, 0.780, 1], [0.480, 0.820], [0.360, 0.800], [0.250, 0.740], [0.180, 0.650, 1], [0.130, 0.560], [0.094, 0.500]];
  const RAY = [206, 232, 240];
  rayFin(K, [0.862, 0.376], [0.862, 0.446], [0.995, 0.230], [0.995, 0.560], 18, { len: (k) => 0.7 + 0.3 * Math.abs(k - 0.5) * 2, w: 1.3, col: RAY, web: 0.12 });
  rayFin(K, [0.520, 0.176], [0.740, 0.350], [0.600, 0.050], [0.810, 0.280], 13, { len: (k) => 1 - 0.55 * k, w: 1.3, col: RAY, web: 0.12 });
  rayFin(K, [0.620, 0.550], [0.760, 0.462], [0.640, 0.680], [0.800, 0.570], 11, { len: (k) => 1 - 0.4 * k, w: 1.3, col: RAY, web: 0.12 });
  fill(BODY, '#bcd4de');
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.72)'; x.fillRect(0, 0, W, H); x.restore();
    path(BODY); x.strokeStyle = 'rgba(232,244,248,0.5)'; x.lineWidth = 6; x.stroke();
    // the skeleton: the spine a beaded line; neural spines up, ribs down, each a hair; the fin-ray bases; the skull's struts
    const SP = (k) => qAt([0.300, 0.400], [0.560, 0.380], [0.866, 0.410], k);
    for (let i = 0; i < 30; i++) { const k = i / 29, [u, v] = SP(k); x.fillStyle = 'rgba(232,242,246,0.6)'; x.beginPath(); x.ellipse(...P(u, v), 4.4, 3.2, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(226,240,246,0.36)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.03, edgeAt(BODY, u + 0.03, -1) + 0.03)); x.stroke();
      if (k < 0.62) { x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u - 0.02, (v + edgeAt(BODY, u, 1)) / 2), ...P(u + 0.004, edgeAt(BODY, u, 1) - 0.07)); x.stroke(); } else { x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.02, edgeAt(BODY, u + 0.02, 1) - 0.02)); x.stroke(); } }
    for (const [a, b, c] of [[[0.110, 0.400], [0.180, 0.300], [0.290, 0.250]], [[0.130, 0.540], [0.200, 0.560], [0.290, 0.540]], [[0.290, 0.240], [0.320, 0.420], [0.270, 0.640]], [[0.200, 0.440], [0.240, 0.480], [0.280, 0.470]], [[0.160, 0.600], [0.220, 0.640], [0.270, 0.650]]]) strokeQ(K, a, b, c, 'rgba(226,240,246,0.4)', 1.8);
    strokeQ(K, [0.300, 0.480], [0.400, 0.560], [0.560, 0.540], 'rgba(30,40,50,0.7)', 5); /* the gut */
    // the windows along the keel: solid, as on its kin, but pale ice-blue glass
    const win = (u, vb, w, h) => { const [bx, by] = P(u, vb), ww = w * W, hh = h * H; x.save(); x.translate(bx, by); x.beginPath(); x.moveTo(-ww / 2, 0); x.lineTo(-ww / 2, -hh + ww / 2); x.quadraticCurveTo(0, -hh - ww * 0.3, ww / 2, -hh + ww / 2); x.lineTo(ww / 2, 0); x.closePath(); const g = x.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, '#26323c'); g.addColorStop(0.6, '#5a7482'); g.addColorStop(1, '#8aa6b4'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(8,12,18,0.9)'; x.lineWidth = 2.6; x.stroke(); x.restore(); glow.push([u, vb - h * 0.3, Math.max(0.0028, w * 0.16), [176, 226, 246]]); };
    { let u = 0.220; for (let i = 0; i < 12; i++) { const w = 0.022 + rnd() * 0.005, v = u < 0.36 ? 0.700 + (u - 0.2) * 0.6 : u < 0.48 ? 0.796 + (u - 0.36) * 0.16 : 0.816 - (u - 0.48) * 0.36; win(u + w / 2, v - 0.012, w * 0.62, 0.040 + i * 0.003 + rnd() * 0.012); u += w + 0.006 + rnd() * 0.006; if (u > 0.57) break; } }
    for (let i = 0; i < 5; i++) win(0.622 + i * 0.028, 0.552 - i * 0.017, 0.013 - i * 0.001, 0.040 - i * 0.004); });
  fishEye(K, 0.220, 0.360, 33, '#5c7890', '#04080c', { pupil: 0.7 });
  jaws(K, [0.090, 0.444], [0.086, 0.480], [0.176, 0.570], { bend: 0.020, w: 4, lean: 0.004, bone: 'rgba(220,236,242,0.9)', bone2: 'rgba(236,246,250,0.9)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.06 + i * 0.05, 0.014, 0.0011]) });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.006, thick: 0.3, eye: [0.220, 0.360], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 1.0, glow });
}
PAINTED[501] = { paint: paintGlasshatchet, swim: 'row', pec: [0.300, 0.560, [0.8, 0.9, 0.94]] };

//   Crowned Hagfish (504; from the Pacific and black hagfish): "a hagfish with a crown of long white barbels that taste
//   the water from a metre away". A jawless eel of loose pink-grey skin with no eye to see, only a pale blind patch;
//   down each flank a row of slime pores, each a pale dot; the tail a flat paddle; and round the nostril and mouth, not
//   the six short feelers of its kin but a crown of a dozen long white ones, fanned forward and curling at their tips
function paintCrownHag() {
  const K = canvasKit(504, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.230, 0.500], [0.240, 0.450], [0.290, 0.420], [0.400, 0.410], [0.620, 0.420], [0.840, 0.440], [0.950, 0.460], [0.985, 0.500],
    [0.950, 0.550], [0.840, 0.570], [0.620, 0.590], [0.400, 0.600], [0.290, 0.590], [0.240, 0.550]];
  // the crown: long white barbels from round the mouth, fanned forward, each with its own curl
  for (let i = 0; i < 12; i++) { const a = 2.2 + i * 0.165 + (rnd() - 0.5) * 0.1, L = 0.15 + rnd() * 0.07, bx = 0.236, by = 0.500 + (i - 5.5) * 0.007, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L * 1.9, cu = (rnd() - 0.5) * 0.1;
    strokeQ(K, [bx, by], [bx + Math.cos(a) * L * 0.6, by + Math.sin(a) * L * 1.2 + cu * 0.3], [ex, ey], 'rgba(244,240,236,0.92)', 2.6 - Math.abs(i - 5.5) * 0.15); strokeQ(K, [ex, ey], [ex - 0.014, ey + cu * 0.4], [ex - 0.006, ey + cu], 'rgba(244,240,236,0.8)', 1.3); }
  fringe(K, [[0.800, 0.438], [0.950, 0.461], [0.982, 0.498]], (k) => 0.030, { col: [150, 120, 120], n: 60, a: 0.7, web: 0.4, lean: 0.010 });
  fringe(K, [[0.740, 0.580], [0.950, 0.549], [0.982, 0.502]], (k) => -0.030, { col: [150, 120, 120], n: 70, a: 0.7, web: 0.4, lean: 0.010 });
  fill(BODY, lin(0.4, 0.41, 0.4, 0.60, [[0, '#6a5252'], [0.3, '#a88c8c'], [0.6, '#c4a8a6'], [1, '#806464']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.24 + rnd() * 0.74, v = 0.42 + rnd() * 0.17, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(60,36,40,${(0.03 + rnd() * 0.09).toFixed(3)})` : `rgba(250,236,232,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 20; i++) { const v = 0.43 + i * 0.008, u = 0.3 + rnd() * 0.3; x.strokeStyle = `rgba(70,44,48,${(0.08 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + (rnd() - 0.5) * 0.02), ...P(u + 0.4, v + 0.01)); x.stroke(); } /* loose skin in long wrinkles */
    for (let i = 0; i < 52; i++) { const u = 0.300 + i * 0.0124, v = 0.552 + Math.sin(i * 0.7) * 0.004 - Math.max(0, u - 0.8) * 0.1, [cx, cy] = P(u, v); x.fillStyle = 'rgba(60,36,40,0.5)'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.fillStyle = 'rgba(250,244,240,0.85)'; x.beginPath(); x.arc(cx, cy, 1.7, 0, 7); x.fill(); } /* the slime pores */
    x.fillStyle = rad(0.290, 0.470, 0.022, [[0, 'rgba(244,236,232,0.6)'], [1, 'rgba(244,236,232,0)']]); x.fillRect(0, 0, W, H); /* the blind eye patch */
    x.fillStyle = '#2a1618'; x.beginPath(); x.ellipse(...P(0.240, 0.480), 5, 3.4, 0, 0, 7); x.fill(); /* the single nostril */
    strokeQ(K, [0.236, 0.520], [0.250, 0.534], [0.268, 0.530], 'rgba(40,20,24,0.9)', 3.4); /* the slit mouth: no jaws */
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(230,214,150,0.9)'; x.beginPath(); x.arc(...P(0.244 + i * 0.006, 0.528), 1.4, 0, 7); x.fill(); } /* the tongue's horny teeth just showing */ });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.008, thick: 0.9, scales: [0.1, 0.2, 0.02, 0.03, 0.01], gloss: 0.6 });
}
PAINTED[504] = { paint: paintCrownHag, swim: 'eel', pec: null };

//   Brine-shore Cusk-eel (505; from the cusk-eels and the fish seen at real brine pools): "lives only on the rim of the
//   brine pool, darting in to take what the brine has killed". Pale as salt: a milk-white fish with a lilac cast, its
//   lower half crusted with fine white crystals where it has brushed the brine; the eye reduced to a grey dot under the
//   skin; long sensitive feelers under the chin; the body a soft wedge
function paintBrineCusk() {
  const K = canvasKit(505, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.040, 0.420], [0.100, 0.360], [0.220, 0.340], [0.400, 0.370], [0.640, 0.430], [0.860, 0.480], [0.980, 0.510, 1],
    [0.860, 0.530], [0.640, 0.570], [0.400, 0.620], [0.220, 0.640], [0.110, 0.620], [0.050, 0.570]];
  fringe(K, [[0.300, 0.350], [0.640, 0.432], [0.860, 0.482], [0.975, 0.509]], (k) => 0.050 * (1 - k * 0.7), { col: [216, 206, 222], n: 170, a: 0.6, web: 0.26, lean: 0.014 });
  fringe(K, [[0.340, 0.626], [0.640, 0.568], [0.860, 0.528], [0.975, 0.511]], (k) => -0.050 * (1 - k * 0.7), { col: [216, 206, 222], n: 160, a: 0.6, web: 0.26, lean: 0.014 });
  for (const [c, d] of [[[0.140, 0.740], [0.090, 0.840]], [[0.170, 0.760], [0.160, 0.880]]]) strokeQ(K, [0.180, 0.636], c, d, 'rgba(236,230,240,0.85)', 1.6);
  fill(BODY, lin(0.4, 0.34, 0.4, 0.64, [[0, '#9a8ea6'], [0.3, '#d2cada'], [0.6, '#eae6ee'], [1, '#b4aabc']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.04 + rnd() * 0.92, v = 0.35 + rnd() * 0.28, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(110,90,130,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(255,255,255,${(0.04 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 56; i++) { const u = 0.26 + i * 0.012; x.strokeStyle = `rgba(120,100,140,${(0.08 + rnd() * 0.1).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.36 + (u - 0.26) * 0.2)); x.lineTo(...P(u, 0.49)); x.lineTo(...P(u + 0.008, 0.63 - (u - 0.26) * 0.17)); x.stroke(); }
    // the salt: fine crystals crusted on the lower half and the chin, thickest along the belly's edge; each a tiny bright square
    for (let i = 0; i < 1600; i++) { const u = 0.04 + rnd() * 0.9, t = Math.pow(rnd(), 2.2), v = edgeAt(BODY, u, 1) - 0.004 - t * 0.12, sz = 1 + rnd() * 2.2; x.fillStyle = `rgba(255,255,255,${(0.3 + rnd() * 0.6).toFixed(3)})`; x.save(); x.translate(u * W, v * H); x.rotate(rnd() * 1.57); x.fillRect(-sz / 2, -sz / 2, sz, sz); x.restore(); }
    x.fillStyle = rad(0.110, 0.440, 0.012, [[0, 'rgba(90,90,110,0.6)'], [1, 'rgba(90,90,110,0)']]); x.fillRect(0, 0, W, H); /* the eye, sunk under the skin */
    strokeQ(K, [0.206, 0.346], [0.240, 0.490], [0.206, 0.636], 'rgba(90,70,110,0.55)', 2.2);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(90,70,110,0.5)'; x.beginPath(); x.arc(...P(0.050 + i * 0.015, 0.500 + Math.sin(i * 1.2) * 0.006), 1.7, 0, 7); x.fill(); }
    x.fillStyle = '#4a3c5a'; x.beginPath(); x.ellipse(...P(0.046, 0.450), 3.6, 2.8, 0, 0, 7); x.fill(); });
  jaws(K, [0.036, 0.530], [0.048, 0.566], [0.150, 0.580], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(150,136,166,0.97)', bone2: 'rgba(196,186,206,0.97)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.7, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9 });
}
PAINTED[505] = { paint: paintBrineCusk, swim: 'eel', pec: [0.250, 0.520, [0.9, 0.88, 0.92]] };

//   Silt-walking Tripodfish (507; from the tripod fish and the sea robins, which walk on fin rays): "a tripodfish that
//   walks, stilt by stilt, across the soft floor of the trench". Stockier and mud-coloured; the three stilts shorter and
//   thick, each jointed like a cane with a broad flat pad at its foot, caked with silt; one stilt is lifted mid-step;
//   the head heavy and blunt with a ploughing lower jaw; short stiff feelers where the tripod fish has its aerials
function paintSiltWalker() {
  const K = canvasKit(507, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.140, 0.340], [0.160, 0.280], [0.240, 0.240], [0.400, 0.230], [0.580, 0.260], [0.700, 0.300], [0.760, 0.310, 1],
    [0.760, 0.360, 1], [0.700, 0.370], [0.580, 0.410], [0.400, 0.440], [0.260, 0.440], [0.180, 0.410], [0.146, 0.380]];
  const leg = (a, b, c, lift) => { strokeQ(K, a, b, c, '#6a6052', 7); strokeQ(K, [a[0] - 0.003, a[1]], [b[0] - 0.004, b[1]], [c[0] - 0.003, c[1]], 'rgba(206,196,176,0.5)', 1.6); for (const k of [0.3, 0.55, 0.8]) { const [u, v] = qAt(a, b, c, k); x.fillStyle = '#4c443a'; x.beginPath(); x.ellipse(...P(u, v), 6, 4.4, 0, 0, 7); x.fill(); } const [cx, cy] = P(c[0], c[1]); x.fillStyle = '#857a68'; x.beginPath(); x.ellipse(cx, cy, 17, 6, lift ? -0.5 : 0, 0, 7); x.fill(); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(60,52,42,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(cx - 15 + rnd() * 30, cy - 4 + rnd() * 8, 1 + rnd() * 2, 0, 7); x.fill(); } };
  leg([0.340, 0.436], [0.300, 0.640], [0.270, 0.900], false); leg([0.380, 0.438], [0.440, 0.580], [0.500, 0.760], true); leg([0.756, 0.356], [0.790, 0.620], [0.820, 0.900], false);
  rayFin(K, [0.752, 0.314], [0.752, 0.340], [0.890, 0.220], [0.880, 0.330], 9, { len: (k) => 1 - 0.3 * k, w: 1.8, col: [150, 140, 120], web: 0.3, ray: 0.9 });
  rayFin(K, [0.460, 0.234], [0.560, 0.256], [0.490, 0.110], [0.640, 0.230], 10, { len: (k) => 1 - 0.5 * k, w: 1.8, col: [150, 140, 120], web: 0.3, ray: 0.9 });
  for (let i = 0; i < 6; i++) { const a = -2.0 + i * 0.2; strokeQ(K, [0.270, 0.290], [0.270 + Math.cos(a) * 0.04, 0.290 + Math.sin(a) * 0.08], [0.270 + Math.cos(a - 0.1) * 0.09, 0.290 + Math.sin(a - 0.1) * 0.15], 'rgba(170,160,140,0.85)', 2.4); }
  fill(BODY, lin(0.4, 0.23, 0.4, 0.44, [[0, '#3c352c'], [0.3, '#7a7060'], [0.6, '#968c7a'], [1, '#544c40']]));
  inside(BODY, () => {
    for (let r = 0; r < 8; r++) for (let i = 0; i < 46; i++) { const u = 0.26 + i * 0.011 + (r % 2) * 0.0055, v = 0.250 + r * 0.024 + (u - 0.26) * 0.08; if (rnd() < 0.2) continue; x.strokeStyle = `rgba(40,34,26,${(0.2 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(...P(u, v), 5.6, 7.6, 0, -1.2, 1.2); x.stroke(); }
    for (let i = 0; i < 900; i++) { const u = 0.14 + rnd() * 0.62, t = Math.pow(rnd(), 1.6), v = edgeAt(BODY, u, 1) - t * 0.14; x.fillStyle = `rgba(60,52,42,${(0.2 + rnd() * 0.4).toFixed(3)})`; x.beginPath(); x.arc(...P(u, v), 0.8 + rnd() * 1.6, 0, 7); x.fill(); } /* silt caked on its underside */
    for (let i = 0; i < 40; i++) { const u = 0.16 + rnd() * 0.58, v = 0.24 + rnd() * 0.18, r = 6 + rnd() * 18; x.fillStyle = rnd() < 0.5 ? `rgba(30,26,20,${(0.04 + rnd() * 0.1).toFixed(3)})` : `rgba(226,216,196,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.7, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.262, 0.244], [0.286, 0.340], [0.262, 0.438], 'rgba(30,26,20,0.7)', 2.4);
    x.fillStyle = '#16120e'; x.beginPath(); x.ellipse(...P(0.160, 0.320), 3.4, 2.6, 0, 0, 7); x.fill(); });
  fishEye(K, 0.214, 0.310, 5, '#4c4438', '#080604', { pupil: 0.7 });
  jaws(K, [0.142, 0.350], [0.140, 0.386], [0.236, 0.410], { bend: 0.006, w: 5, lean: 0.001, bone: 'rgba(96,86,72,0.98)', bone2: 'rgba(140,130,112,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.007, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.007, thick: 0.8, eye: [0.214, 0.310], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.5 });
}
PAINTED[507] = { paint: paintSiltWalker, swim: 'tail', pec: null };

//   Steadylight Dragonfish (508; from the barbeled dragonfishes): "every other dragonfish flickers; this one holds its
//   barbel light perfectly still". A heavy-jawed black dragonfish; its chin barbel is not a thread but a thick stiff rod
//   held straight forward and down like a lantern pole, ending in one large clear globe of even white light with a dark
//   collar; no rows of flank lights at all: it shows the one lamp only; a ridge of small plates along the back
function paintSteadylight() {
  const K = canvasKit(508, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.110, 0.400, 1], [0.130, 0.330], [0.200, 0.290], [0.340, 0.290], [0.560, 0.320], [0.760, 0.380], [0.880, 0.420], [0.910, 0.426, 1],
    [0.910, 0.470, 1], [0.880, 0.476], [0.760, 0.510], [0.560, 0.550], [0.340, 0.560], [0.220, 0.540], [0.150, 0.500], [0.116, 0.460, 1]];
  const RAY = [70, 70, 80];
  rayFin(K, [0.902, 0.430], [0.902, 0.466], [0.990, 0.340], [0.990, 0.560], 12, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.5, col: RAY, web: 0.34, ray: 0.9 });
  rayFin(K, [0.740, 0.376], [0.870, 0.418], [0.790, 0.270], [0.910, 0.370], 12, { len: (k) => 1 - 0.4 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9, free: 0.3 });
  rayFin(K, [0.720, 0.520], [0.870, 0.478], [0.770, 0.630], [0.910, 0.530], 13, { len: (k) => 1 - 0.4 * k, w: 1.5, col: RAY, web: 0.3, ray: 0.9, free: 0.3 });
  for (let i = 0; i < 22; i++) { const u = 0.230 + i * 0.023; needle(K, u, edgeAt(BODY, u, -1) + 0.006, 0.010, -0.022, 0.006, 'rgba(40,40,48,0.95)'); }
  // the lantern pole: a thick stiff rod from the chin, straight; a dark collar; the globe
  { x.strokeStyle = '#1c1c22'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.150, 0.500)); x.lineTo(...P(0.060, 0.760)); x.stroke(); x.strokeStyle = 'rgba(150,150,170,0.4)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(0.146, 0.500)); x.lineTo(...P(0.056, 0.756)); x.stroke(); const [cx, cy] = P(0.052, 0.790); x.fillStyle = '#0a0a0e'; x.beginPath(); x.ellipse(cx + 5, cy - 16, 11, 7, -1.2, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 20); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#e6eef8'); g.addColorStop(1, '#93a6c2'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 19, 0, 7); x.fill(); glow.push([0.052, 0.790, 0.016, [232, 244, 255]]); }
  fill(BODY, lin(0.4, 0.29, 0.4, 0.56, [[0, '#030304'], [0.4, '#121216'], [0.7, '#17171c'], [1, '#040405']]));
  inside(BODY, () => {
    for (let i = 0; i < 24; i++) { const u = 0.22 + rnd() * 0.64, v = 0.32 + (u - 0.22) * 0.12 + rnd() * 0.03, l = 0.04 + rnd() * 0.12; x.strokeStyle = `rgba(150,156,190,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.14)); x.stroke(); }
    for (let i = 0; i < 46; i++) { const u = 0.26 + i * 0.0138; x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.010, 0.30 + (u - 0.26) * 0.18)); x.lineTo(...P(u, 0.44)); x.lineTo(...P(u + 0.010, 0.55 - (u - 0.26) * 0.13)); x.stroke(); }
    x.fillStyle = rad(0.13, 0.50, 0.14, [[0, 'rgba(206,220,240,0.16)'], [1, 'rgba(206,220,240,0)']]); x.fillRect(0, 0, W, H); /* its own lamp on its throat */
    strokeQ(K, [0.230, 0.296], [0.256, 0.420], [0.226, 0.540], 'rgba(150,156,190,0.3)', 2); });
  fishEye(K, 0.176, 0.360, 12, '#5c6078', '#000', { pupil: 0.62 });
  jaws(K, [0.112, 0.404], [0.118, 0.456], [0.250, 0.500], { bend: 0.014, w: 5, lean: 0.006, bone: 'rgba(40,40,50,0.98)', bone2: 'rgba(64,64,78,0.98)',
    teeth: [[0, 0.06, 0.070, 0.002], [0, 0.18, 0.040, 0.0015], [0, 0.30, 0.060, 0.0018], [0, 0.44, 0.03, 0.0013], [0, 0.58, 0.04, 0.0014], [0, 0.72, 0.024, 0.0012], [0, 0.86, 0.02, 0.0011], [1, 0.05, 0.080, 0.002], [1, 0.16, 0.050, 0.0016], [1, 0.28, 0.070, 0.0019], [1, 0.42, 0.036, 0.0013], [1, 0.56, 0.044, 0.0014], [1, 0.70, 0.026, 0.0012], [1, 0.84, 0.02, 0.0011]] });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.75, eye: [0.176, 0.360], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8, glow });
}
PAINTED[508] = { paint: paintSteadylight, swim: 'tail', pec: null };

//   Great Pale Snailfish (509; from the hadal snailfishes, the deepest fish there are): "four metres of pale, soft fish,
//   seen only at the bottom of the pit". Built like its small kin but huge: a broad soft head, a body like a tadpole's
//   running out to a ribbon; skin milk-pale, loose and half clear, so the liver shows as a rose shadow and the muscle
//   blocks as faint bands; small black eyes; fine pale feelers round the mouth; it is drawn thick and heavy, not thin
function paintPaleSnail() {
  const K = canvasKit(509, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.490], [0.040, 0.390], [0.110, 0.300], [0.240, 0.270], [0.380, 0.300], [0.540, 0.370], [0.760, 0.440], [0.975, 0.500],
    [0.960, 0.540], [0.760, 0.560], [0.540, 0.620], [0.380, 0.690], [0.240, 0.720], [0.110, 0.690], [0.046, 0.600]];
  fringe(K, [[0.360, 0.296], [0.540, 0.372], [0.760, 0.442], [0.972, 0.500]], (k) => 0.060 * (1 - k * 0.4), { col: [236, 226, 232], n: 190, a: 0.55, web: 0.3, lean: 0.014 });
  fringe(K, [[0.380, 0.690], [0.540, 0.618], [0.760, 0.558], [0.960, 0.540]], (k) => -0.060 * (1 - k * 0.4), { col: [236, 226, 232], n: 180, a: 0.55, web: 0.3, lean: 0.014 });
  for (let i = 0; i < 8; i++) { const a = 2.4 + i * 0.22; strokeQ(K, [0.050, 0.560], [0.050 + Math.cos(a) * 0.02, 0.560 + Math.sin(a) * 0.04], [0.050 + Math.cos(a + 0.2) * 0.05, 0.560 + Math.sin(a + 0.2) * 0.09], 'rgba(244,238,240,0.8)', 1.6); }
  fill(BODY, lin(0.4, 0.27, 0.4, 0.72, [[0, '#b8a8b0'], [0.3, '#e2d8dc'], [0.6, '#f2ecee'], [1, '#c4b6bc']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(0, 0, W, H); x.restore();
    for (let i = 0; i < 56; i++) { const u = 0.34 + i * 0.011; x.strokeStyle = `rgba(150,120,130,${(0.10 + rnd() * 0.1).toFixed(3)})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(u + 0.010, 0.30 + (u - 0.34) * 0.3)); x.lineTo(...P(u, 0.50)); x.lineTo(...P(u + 0.010, 0.69 - (u - 0.34) * 0.26)); x.stroke(); }
    x.fillStyle = rad(0.30, 0.56, 0.11, [[0, 'rgba(206,120,130,0.5)'], [0.7, 'rgba(206,120,130,0.2)'], [1, 'rgba(206,120,130,0)']]); x.fillRect(0, 0, W, H); /* the liver through the wall */
    strokeQ(K, [0.330, 0.470], [0.640, 0.500], [0.965, 0.516], 'rgba(130,96,104,0.35)', 3);
    for (let i = 0; i < 110; i++) { const u = 0.04 + rnd() * 0.92, v = 0.28 + rnd() * 0.42, r = 8 + rnd() * 30; x.fillStyle = rnd() < 0.5 ? `rgba(150,120,136,${(0.03 + rnd() * 0.07).toFixed(3)})` : `rgba(255,255,255,${(0.04 + rnd() * 0.09).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.7, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 16; i++) { const v = 0.32 + i * 0.022, u = 0.08 + rnd() * 0.12; x.strokeStyle = `rgba(130,100,112,${(0.08 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.14, v + 0.03 * Math.sin(i)), ...P(u + 0.3, v + (0.5 - v) * 0.4)); x.stroke(); } /* loose skin folds on the head */
    for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(110,80,92,0.5)'; x.beginPath(); x.arc(...P(0.060 + i * 0.018, 0.440 - Math.sin(i * 0.3) * 0.05), 2.2, 0, 7); x.fill(); }
    path(BODY); x.strokeStyle = 'rgba(255,250,250,0.3)'; x.lineWidth = 7; x.stroke();
    strokeQ(K, [0.270, 0.290], [0.310, 0.500], [0.270, 0.700], 'rgba(110,80,92,0.5)', 2.4); });
  fishEye(K, 0.150, 0.400, 9, '#2a2630', '#060508', { pupil: 0.7 });
  jaws(K, [0.036, 0.520], [0.046, 0.570], [0.200, 0.610], { bend: 0.004, w: 7, lean: 0.001, bone: 'rgba(206,190,196,0.97)', bone2: 'rgba(226,212,218,0.97)', teeth: [...Array(16)].map((_, i) => [i % 2, 0.06 + i * 0.058, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.090, zedge: 0.010, thick: 0.9, eye: [0.150, 0.400], scales: [0.1, 0.2, 0.02, 0.03, 0.01], gloss: 0.55 });
}
PAINTED[509] = { paint: paintPaleSnail, swim: 'eel', pec: [0.300, 0.580, [0.94, 0.9, 0.92]] };

// (7.18.11) Three legends that were still the rushed or wrong first painters, each given a shape of its own. A legend is not
// its ordinary kind grown or recoloured: its outline is different, it carries at least one thing no other animal has, and
// its lights burn. Nothing covers its eye; nothing on it is impossible for a fish.
//   the Barreleye (legend, 104). The Pacific barreleye is a stout dark fish with a clear shield over its face. This one
//   is a lantern: the clear dome has grown into a high glass bell standing well above the line of the back, and it is
//   not empty: motes of living light drift in the fluid round the eyes (the thing no other animal has). The two barrels
//   are huge, their lenses burning green, each ringed with a hoop of small lights; the body behind is long and slim,
//   bottle green in fine scales with a lit seam along the side; the pelvic fins trail as long clear ribbons; the belly's
//   sole is a strip of light
function paintBarreleyeLegend() {
  const K = canvasKit(104, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.560, 1], [0.080, 0.480], [0.110, 0.340], [0.170, 0.200], [0.270, 0.130], [0.380, 0.150], [0.450, 0.260], [0.470, 0.380, 1], [0.600, 0.400], [0.760, 0.440], [0.840, 0.456, 1],
    [0.840, 0.530, 1], [0.760, 0.550], [0.600, 0.610], [0.440, 0.660], [0.300, 0.670], [0.180, 0.650], [0.100, 0.620]];
  const GRN = [120, 190, 150];
  rayFin(K, [0.832, 0.460], [0.832, 0.526], [0.990, 0.300], [0.990, 0.700], 22, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.5, col: GRN, web: 0.2, free: 0.3 });
  rayFin(K, [0.620, 0.404], [0.760, 0.440], [0.660, 0.250], [0.830, 0.380], 14, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 1.5, col: GRN, web: 0.2, free: 0.3 });
  rayFin(K, [0.640, 0.596], [0.760, 0.552], [0.670, 0.720], [0.810, 0.610], 11, { len: (k) => 1 - 0.4 * k, w: 1.4, col: GRN, web: 0.18 });
  // the pelvic ribbons: long clear trailing rays, each ending in a point of light
  for (let i = 0; i < 6; i++) { const ex = 0.640 + i * 0.050, ey = 0.900 + Math.sin(i * 1.3) * 0.04; strokeQ(K, [0.440 + i * 0.008, 0.660], [0.480 + i * 0.03, 0.820], [ex, ey], `rgba(150,220,180,${0.75 - i * 0.07})`, 1.8 - i * 0.12); glow.push([ex, ey, 0.004, [150, 240, 190]]); const [cx, cy] = P(ex, ey); x.fillStyle = '#dcf8e6'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); }
  fill(BODY, lin(0.4, 0.38, 0.4, 0.67, [[0, '#06140e'], [0.3, '#143826'], [0.6, '#1c4c34'], [1, '#08180f']]));
  inside(BODY, () => {
    for (let r = 0; r < 11; r++) for (let i = 0; i < 40; i++) { const u = 0.46 + i * 0.0098 + (r % 2) * 0.0049, v = 0.400 + r * 0.024 + (u - 0.46) * 0.14 * (1 - r / 5); if (rnd() < 0.15) continue; x.strokeStyle = `rgba(2,10,6,${(0.3 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(...P(u, v), 5, 9, 0, -1.2, 1.2); x.stroke(); if (rnd() < 0.2) { x.fillStyle = `rgba(150,236,190,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u - 0.002, v), 3, 6, 0, 0, 7); x.fill(); } }
    // the lit seam along the side: organs in small groups with gaps, larger toward the middle, each on the body's own curve
    { let u = 0.480, i = 0; while (u < 0.830) { const v = 0.492 + (u - 0.48) * 0.02 + Math.sin(u * 19) * 0.011 + (rnd() - 0.5) * 0.008, r = 0.0018 + 0.0034 * Math.sin((u - 0.48) / 0.35 * 3.14) * (0.5 + rnd() * 0.8), [cx, cy] = P(u, v); x.fillStyle = '#020604'; x.beginPath(); x.arc(cx, cy, r * W * 1.5, 0, 7); x.fill(); x.fillStyle = '#c8f6da'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r, [140, 240, 180]]); u += (i % 4 === 3 ? 0.034 : 0.013) + rnd() * 0.006; i++; } }
    // the sole: a strip of pale light along the belly's edge
    for (let i = 0; i < 26; i++) { const u = 0.200 + i * 0.016, v = edgeAt(BODY, u, 1) - 0.012; x.fillStyle = 'rgba(190,240,214,0.8)'; x.beginPath(); x.ellipse(...P(u, v), 5, 3, 0, 0, 7); x.fill(); if (i % 2 === 0) glow.push([u, v, 0.0044, [160, 240, 200]]); }
    // the bell: the whole head given back to the water but for a thin film; then the eyes, the brain's pale lobes, the motes
    const BELL = [[0.066, 0.540], [0.080, 0.480], [0.110, 0.340], [0.170, 0.200], [0.270, 0.132], [0.380, 0.152], [0.450, 0.260], [0.468, 0.380], [0.460, 0.520], [0.380, 0.560], [0.220, 0.570]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(BELL); x.fillStyle = 'rgba(0,0,0,0.74)'; x.fill(); x.restore();
    path(BELL); x.fillStyle = lin(0.1, 0.13, 0.4, 0.56, [[0, 'rgba(150,230,200,0.26)'], [0.5, 'rgba(90,180,150,0.16)'], [1, 'rgba(40,110,90,0.26)']]); x.fill();
    inside(BELL, () => {
      for (let i = 0; i < 20; i++) { const u = 0.36 + rnd() * 0.08, v = 0.30 + rnd() * 0.2, a = rnd() * 3; x.strokeStyle = `rgba(226,246,232,${(0.10 + rnd() * 0.22).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + Math.cos(a) * 0.03, v + Math.sin(a) * 0.03), ...P(u + Math.cos(a + 0.9) * 0.05, v + Math.sin(a + 0.9) * 0.05)); x.stroke(); }
      const barrel = (u, v, s, dim) => { const [cx, cy] = P(u, v), rx = 58 * s, ry = 36 * s, h = 150 * s; x.save(); x.translate(cx, cy); x.rotate(-0.2);
        const g = x.createLinearGradient(-rx, 0, rx, 0); g.addColorStop(0, '#040806'); g.addColorStop(0.35, '#16302a'); g.addColorStop(0.6, '#0c1a16'); g.addColorStop(1, '#020403'); x.fillStyle = g; x.beginPath(); x.moveTo(-rx, 0); x.quadraticCurveTo(-rx * 0.95, h * 0.6, -rx * 0.5, h); x.quadraticCurveTo(0, h + ry * 0.6, rx * 0.5, h); x.quadraticCurveTo(rx * 0.95, h * 0.6, rx, 0); x.closePath(); x.fill();
        const l = x.createRadialGradient(-rx * 0.2, -ry * 0.5, 2, 0, -ry * 0.1, rx * 1.05); l.addColorStop(0, '#f4ffe0'); l.addColorStop(0.35, dim ? '#8ee0a0' : '#aef6a8'); l.addColorStop(0.8, '#2e8a5c'); l.addColorStop(1, '#0e3a26'); x.fillStyle = l; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -ry * 0.25, rx * 0.96, ry * 1.3, 0, 3.14, 6.29); x.fill();
        x.fillStyle = 'rgba(250,255,240,0.55)'; x.beginPath(); x.ellipse(-rx * 0.32, -ry * 0.8, rx * 0.24, ry * 0.2, -0.3, 0, 7); x.fill(); x.restore();
        glow.push([u, v - 0.02 * s, 0.020 * s, [150, 255, 170]]);
        for (let k = 0; k < 11; k++) { const a = 3.3 + k * 0.28, hu = u + Math.cos(a) * 0.062 * s, hv = v + 0.012 * s + Math.sin(a) * 0.030 * s, [hx, hy] = P(hu, hv); x.fillStyle = '#eaffe8'; x.beginPath(); x.arc(hx, hy, 2.6 * s, 0, 7); x.fill(); glow.push([hu, hv, 0.0030 * s, [170, 255, 190]]); } };
      barrel(0.196, 0.330, 0.72, true); barrel(0.296, 0.320, 1, false);
      // the motes: light adrift in the bell's fluid, most near the top; no two the same size
      for (let i = 0; i < 46; i++) { const u = 0.12 + rnd() * 0.32, v = 0.15 + Math.pow(rnd(), 1.6) * 0.34, r = 0.0014 + rnd() * rnd() * 0.004, [cx, cy] = P(u, v); x.fillStyle = `rgba(214,255,226,${(0.5 + rnd() * 0.5).toFixed(2)})`; x.beginPath(); x.ellipse(cx, cy, r * W, r * W * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); x.fill(); glow.push([u, v, r, [170, 255, 200]]); }
      x.strokeStyle = 'rgba(226,255,240,0.55)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(...P(0.122, 0.336)); x.quadraticCurveTo(...P(0.180, 0.180), ...P(0.340, 0.150)); x.stroke();
      x.strokeStyle = 'rgba(226,255,240,0.16)'; x.lineWidth = 14; x.beginPath(); x.moveTo(...P(0.148, 0.340)); x.quadraticCurveTo(...P(0.200, 0.210), ...P(0.330, 0.178)); x.stroke(); });
    strokeQ(K, [0.468, 0.382], [0.486, 0.460], [0.456, 0.524], 'rgba(190,240,214,0.4)', 2.6);
    // the face under the bell: pale green flesh, nostril pits, a small mouth
    const FACE = [[0.060, 0.560], [0.080, 0.490], [0.220, 0.570], [0.380, 0.560], [0.440, 0.660], [0.300, 0.670], [0.180, 0.650], [0.100, 0.620]]; path(FACE); x.fillStyle = lin(0.06, 0.5, 0.44, 0.66, [[0, '#7cb89a'], [0.4, '#4c8a6c'], [0.8, '#1c4c34'], [1, '#0c2418']]); x.fill();
    for (const [u, v, r] of [[0.150, 0.570, 11], [0.118, 0.548, 7]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(190,236,210,0.5)'; x.beginPath(); x.ellipse(cx, cy, r * 1.3, r * 1.05, -0.3, 0, 7); x.fill(); x.fillStyle = '#04120a'; x.beginPath(); x.ellipse(cx + 1, cy + 1, r * 0.8, r * 0.66, -0.3, 0, 7); x.fill(); }
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(0.058, 0.556)); x.quadraticCurveTo(...P(0.096, 0.566), ...P(0.124, 0.600)); x.quadraticCurveTo(...P(0.090, 0.592), ...P(0.062, 0.578)); x.closePath(); x.fill(); x.restore();
    strokeQ(K, [0.060, 0.552], [0.098, 0.560], [0.127, 0.598], '#bfe6cf', 5); strokeQ(K, [0.064, 0.584], [0.092, 0.600], [0.126, 0.604], '#9ccab2', 5.5); });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.6, scales: [0.4, 0.2, 0.03, 0.05, 0.05], gloss: 0.85, glow });
}
PAINTED[104] = { paint: paintBarreleyeLegend, swim: 'row', pec: [0.470, 0.600, [0.3, 0.6, 0.44]] };

//   the Gulper Eel (legend, 105). The pelican eel's pouch is slack black skin. This one's is a net of fire: the pouch is
//   held open like a parachute on a dozen long ribs, and along every rib runs a line of lights, so the open mouth is a
//   lit cage with darkness inside it (the thing no other animal has: it fishes with its own mouth as the lure); the
//   rim is fringed with short lit feelers; behind, a crest of free rays runs the length of the back; the tail divides
//   near its end into three whips, each carrying a rose lamp
function paintGulperLegend() {
  const K = canvasKit(105, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.250, 1], [0.090, 0.230], [0.200, 0.260], [0.330, 0.330], [0.420, 0.380], [0.600, 0.410], [0.760, 0.440], [0.850, 0.470, 1],
    [0.760, 0.470], [0.600, 0.450], [0.440, 0.440], [0.400, 0.540], [0.330, 0.700], [0.230, 0.820], [0.120, 0.800, 1], [0.060, 0.620], [0.036, 0.400]];
  // the crest: free rays along the back, tallest over the hinge
  for (let i = 0; i < 44; i++) { const u = 0.300 + i * 0.012, v = edgeAt(BODY, u, -1) + 0.006, L = 0.11 * Math.sin(Math.min(1, (u - 0.3) / 0.5 + 0.25) * 3.14) + 0.02; strokeQ(K, [u, v], [u + 0.012, v - L * 0.6], [u + 0.040, v - L], `rgba(206,150,170,${0.5 + (i % 3) * 0.14})`, 1.3); }
  // the three whips and their lamps
  for (const [mx, my, ex, ey] of [[0.920, 0.440, 0.975, 0.330], [0.930, 0.500, 0.990, 0.500], [0.920, 0.560, 0.965, 0.670]]) { strokeQ(K, [0.846, 0.470], [mx, my], [ex, ey], 'rgba(120,80,96,0.95)', 2.2); const [cx, cy] = P(ex, ey); x.fillStyle = '#1c0c12'; x.beginPath(); x.ellipse(cx, cy, 11, 14, 0.3, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 10); g.addColorStop(0, '#fff0f2'); g.addColorStop(0.5, '#ff9ab0'); g.addColorStop(1, '#a02c50'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 7.5, 10, 0.3, 0, 7); x.fill(); glow.push([ex, ey, 0.010, [255, 130, 160]]); }
  fill(BODY, lin(0.3, 0.23, 0.3, 0.82, [[0, '#060406'], [0.4, '#180e16'], [0.7, '#1e1220'], [1, '#070508']]));
  inside(BODY, () => {
    // the open pouch: its inside is dark and seen through the far wall; the wall thinned so a little water shows
    const POUCH = [[0.060, 0.290], [0.200, 0.290], [0.340, 0.360], [0.400, 0.440], [0.396, 0.540], [0.330, 0.700], [0.230, 0.820], [0.120, 0.800], [0.060, 0.620], [0.040, 0.400]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(POUCH); x.fillStyle = 'rgba(0,0,0,0.34)'; x.fill(); x.restore();
    x.fillStyle = rad(0.20, 0.54, 0.2, [[0, 'rgba(0,0,0,0.75)'], [0.7, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H);
    // the ribs: from the hinge fanning to the rim; a pale rod, and on it a line of lights that grow toward the rim, in groups
    for (let i = 0; i < 12; i++) { const k = i / 11, hx = 0.390, hy = 0.430, ex = 0.050 + Math.sin(k * 1.9) * 0.20 + k * 0.02, ey = 0.300 + k * 0.52 - Math.sin(k * 3.14) * 0.02, mx = (hx + ex) / 2 + 0.03, my = (hy + ey) / 2 - 0.04 + k * 0.08;
      strokeQ(K, [hx, hy], [mx, my], [ex, ey], 'rgba(150,96,116,0.55)', 2.2);
      let t = 0.16, j = 0; while (t < 0.98) { const [u, v] = qAt([hx, hy], [mx, my], [ex, ey], t), r = 0.0016 + t * 0.0030 + rnd() * 0.0008, [cx, cy] = P(u, v); x.fillStyle = '#0a0408'; x.beginPath(); x.arc(cx, cy, r * W * 1.5, 0, 7); x.fill(); x.fillStyle = t > 0.6 ? '#ffe0e8' : '#f0a8bc'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r, [255, 150, 180]]); t += (j % 3 === 2 ? 0.11 : 0.05) + rnd() * 0.02; j++; } }
    for (let i = 0; i < 20; i++) { const u = 0.44 + rnd() * 0.4, v = 0.40 + (u - 0.44) * 0.16 + rnd() * 0.02, l = 0.03 + rnd() * 0.08; x.strokeStyle = `rgba(190,130,160,${(0.08 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1 + rnd() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.16)); x.stroke(); }
    { let u = 0.440; while (u < 0.840) { const v = 0.432 + (u - 0.44) * 0.085 + (rnd() - 0.5) * 0.004, [cx, cy] = P(u, v); x.fillStyle = '#ffd0dc'; x.beginPath(); x.arc(cx, cy, 1.8, 0, 7); x.fill(); glow.push([u, v, 0.0020, [255, 150, 180]]); u += 0.014 + rnd() * 0.02; } } });
  // the jaw rods over the pouch's edges, and the rim's short lit feelers
  strokeQ(K, [0.046, 0.262], [0.200, 0.266], [0.396, 0.432], '#3a2230', 7); strokeQ(K, [0.050, 0.252], [0.200, 0.256], [0.390, 0.420], 'rgba(226,170,196,0.45)', 1.6);
  strokeQ(K, [0.124, 0.806], [0.300, 0.760], [0.400, 0.450], '#3a2230', 7); strokeQ(K, [0.132, 0.794], [0.296, 0.746], [0.394, 0.452], 'rgba(226,170,196,0.35)', 1.5);
  for (let i = 0; i < 16; i++) { const k = i / 15, [u, v] = qAt([0.040, 0.280], [0.020, 0.540], [0.120, 0.800], k), L = 0.030 + (i % 3) * 0.012; strokeQ(K, [u, v], [u - L * 0.6, v + 0.01], [u - L, v + 0.03 * Math.sin(i)], 'rgba(226,170,196,0.8)', 1.4); const [cx, cy] = P(u - L, v + 0.03 * Math.sin(i)); x.fillStyle = '#ffe8ee'; x.beginPath(); x.arc(cx, cy, 2.4, 0, 7); x.fill(); glow.push([u - L, v + 0.03 * Math.sin(i), 0.0026, [255, 170, 196]]); }
  fishEye(K, 0.066, 0.246, 6, '#a05c78', '#000', { pupil: 0.62 });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.006, thick: 0.6, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6, glow });
}
PAINTED[105] = { paint: paintGulperLegend, swim: 'eel', pec: null };

//   the Grenadier (legend, 2109). The rattails are soft-nosed scavengers. This one is armoured: the snout is drawn out
//   into a long bony ram, flat and edged with thorns like a sawfish's blade turned on its side; the skull is plated,
//   each plate ridged; the eye is very large and shines (a pale mirror behind it); a first back fin like a tall
//   lateen sail on one great spine with a long streamer from its tip; along the side every scale carries a keel, and
//   down the belly's edge hangs a row of lamps on short stalks, larger toward the tail (the thing no other animal
//   has); the chin's feeler ends in a light; the tail runs out twice as long as the body
function paintGrenadierLegend() {
  const K = canvasKit(2109, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.016, 0.420, 1], [0.110, 0.400], [0.170, 0.340], [0.250, 0.290], [0.340, 0.290], [0.480, 0.350], [0.700, 0.430], [0.985, 0.500, 1],
    [0.700, 0.520], [0.480, 0.580], [0.350, 0.640], [0.250, 0.650], [0.170, 0.620], [0.130, 0.560], [0.110, 0.470], [0.018, 0.436, 1]];
  // the sail: one great spine, a lateen web of rays behind it, a streamer from the tip
  needle(K, 0.290, 0.292, 0.040, -0.250, 0.007, 'rgba(206,214,206,0.98)'); rayFin(K, [0.300, 0.290], [0.420, 0.326], [0.335, 0.050], [0.500, 0.290], 14, { len: (k) => 1 - 0.7 * k, w: 1.8, col: [150, 170, 160], web: 0.34, free: 0.2 });
  strokeQ(K, [0.330, 0.044], [0.460, 0.020], [0.620, 0.110], 'rgba(206,226,214,0.8)', 1.6);
  fringe(K, [[0.440, 0.336], [0.700, 0.432], [0.980, 0.499]], (k) => 0.040 * (1 - k * 0.7), { col: [120, 140, 130], n: 170, a: 0.75, web: 0.3, lean: 0.014 });
  fringe(K, [[0.380, 0.628], [0.480, 0.578], [0.700, 0.518], [0.980, 0.501]], (k) => -0.070 * (1 - k * 0.85), { col: [70, 86, 80], n: 200, a: 0.85, web: 0.34, lean: 0.018 });
  // the lamps under the belly: each on a short stalk, larger toward the tail, hanging at its own angle
  for (let i = 0; i < 13; i++) { const u = 0.300 + i * 0.050, v0 = edgeAt(BODY, u, 1) - 0.004, L = 0.050 + i * 0.004, sw = Math.sin(i * 1.7) * 0.012, r = 0.0050 + i * 0.0006; strokeQ(K, [u, v0], [u + sw * 0.5, v0 + L * 0.6], [u + sw, v0 + L], 'rgba(150,170,160,0.9)', 1.6); const [cx, cy] = P(u + sw, v0 + L); x.fillStyle = '#0e1612'; x.beginPath(); x.ellipse(cx, cy - r * W * 0.5, r * W * 1.3, r * W * 1.2, 0, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 1, cy - 1, 1, cx, cy, r * W); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#bff2d8'); g.addColorStop(1, '#3a8a6c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * W, 0, 7); x.fill(); glow.push([u + sw, v0 + L, r, [160, 240, 204]]); }
  strokeQ(K, [0.140, 0.580], [0.120, 0.700], [0.160, 0.790], 'rgba(170,190,180,0.9)', 2.2); { const [cx, cy] = P(0.164, 0.800); x.fillStyle = '#eafff4'; x.beginPath(); x.ellipse(cx, cy, 6, 8, -0.3, 0, 7); x.fill(); glow.push([0.164, 0.800, 0.007, [170, 244, 210]]); }
  fill(BODY, lin(0.4, 0.29, 0.4, 0.65, [[0, '#1c221e'], [0.3, '#4c5850'], [0.6, '#6c7a70'], [1, '#262e2a']]));
  inside(BODY, () => {
    ratScales(K, { u0: 0.30, rows: 9, n: 40, top: 0.30, bot: 0.64, tip: 0.50, rx: 13, ry: 11, shine: 0.3, dark: '8,12,10', light: '206,230,216' });
    for (let r = 0; r < 9; r++) for (let i = 0; i < 40; i++) { const u = 0.30 + i * 0.0168 + (r % 2) * 0.0084, k = (u - 0.30) / 0.67, v = 0.30 + (0.5 - 0.30) * k + (0.34 * (1 - k)) * (r + 0.5) / 9; needle(K, u, v, 0.010 * (1 - k * 0.6), -0.004, 0.0016, 'rgba(206,226,214,0.5)'); } /* every scale's keel */
    for (let i = 0; i < 60; i++) { const u = 0.28 + rnd() * 0.66, v = 0.31 + rnd() * 0.32, r = 6 + rnd() * 20; x.fillStyle = `rgba(4,8,6,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    // the armoured skull: plates with ridges, dark seams; the ram's flat blade with a midrib
    const HEAD = [[0.016, 0.420], [0.110, 0.400], [0.170, 0.340], [0.250, 0.292], [0.290, 0.300], [0.300, 0.470], [0.270, 0.640], [0.170, 0.620], [0.130, 0.560], [0.110, 0.470], [0.018, 0.436]];
    path(HEAD); x.fillStyle = lin(0.02, 0.3, 0.3, 0.64, [[0, '#7c8a80'], [0.5, '#56645a'], [1, '#2a332e']]); x.fill();
    for (const pts of [[[0.176, 0.350], [0.250, 0.304], [0.284, 0.330], [0.276, 0.400], [0.200, 0.410]], [[0.130, 0.480], [0.200, 0.470], [0.224, 0.560], [0.160, 0.590]], [[0.216, 0.470], [0.286, 0.460], [0.280, 0.580], [0.232, 0.570]], [[0.170, 0.600], [0.270, 0.590], [0.262, 0.636], [0.180, 0.620]]]) { path(pts); x.strokeStyle = 'rgba(6,10,8,0.85)'; x.lineWidth = 2.6; x.stroke(); const cu = pts.reduce((s, p) => s + p[0], 0) / pts.length, cv = pts.reduce((s, p) => s + p[1], 0) / pts.length; for (const p of pts) { x.strokeStyle = 'rgba(206,226,214,0.3)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(cu, cv)); x.lineTo(...P(p[0], p[1])); x.stroke(); } }
    strokeQ(K, [0.024, 0.428], [0.080, 0.418], [0.170, 0.380], 'rgba(226,240,230,0.55)', 2.4); strokeQ(K, [0.292, 0.300], [0.320, 0.470], [0.276, 0.640], 'rgba(6,10,8,0.85)', 3.2);
    x.fillStyle = '#060a08'; x.beginPath(); x.ellipse(...P(0.150, 0.400), 4, 3, 0, 0, 7); x.fill(); });
  // the ram's thorns: along both edges of the blade, leaning forward, uneven
  for (let i = 0; i < 9; i++) { const u = 0.030 + i * 0.010, s = 0.5 + i * 0.07; needle(K, u, 0.418 - i * 0.0016, -0.012 * s, -0.030 * s, 0.003, 'rgba(206,220,210,0.95)'); needle(K, u, 0.438 + i * 0.003, -0.012 * s, 0.028 * s, 0.003, 'rgba(206,220,210,0.95)'); }
  // the shining eye: large; a pale mirror behind the pupil; it goes in the glow list, set clear of every plate and spine
  fishEye(K, 0.214, 0.420, 34, '#bfe6d0', '#060a08', { pupil: 0.5 }); { const [cx, cy] = P(0.214, 0.420); const g = x.createRadialGradient(cx, cy, 2, cx, cy, 17); g.addColorStop(0, 'rgba(226,255,240,0.85)'); g.addColorStop(1, 'rgba(120,200,160,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 17, 0, 7); x.fill(); glow.push([0.214, 0.420, 0.012, [190, 255, 220]]); }
  jaws(K, [0.126, 0.560], [0.136, 0.590], [0.250, 0.610], { bend: 0.004, w: 4.4, lean: 0.002, bone: 'rgba(60,72,64,0.98)', bone2: 'rgba(110,126,116,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.012, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.6, eye: [0.214, 0.420], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.8, glow });
}
PAINTED[2109] = { paint: paintGrenadierLegend, swim: 'eel', pec: [0.300, 0.520, [0.5, 0.58, 0.54]] };

// (7.18.12) The rest of the deep sharks, each painted alone (photographs: iNaturalist where one could be fetched; the
// others from the published descriptions of the species, named in each note).
// one outline maker is NOT shared: every shark below lists its own points.
//   Portuguese Dogfish (342, Centroscymnus coelolepis, alive beside a submersible): stocky, chocolate-black, velvety; a
//   short blunt snout; the eye large and it shines back green-white like a cat's in the lamp; two small back fins with
//   spines so short they barely show; short broad pectorals; a thick body to a short tail
function paintPortuguese() {
  const K = canvasKit(342, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.490], [0.050, 0.430], [0.110, 0.370], [0.260, 0.330], [0.480, 0.340], [0.680, 0.400], [0.800, 0.450], [0.846, 0.458, 1],
    [0.846, 0.530, 1], [0.800, 0.538], [0.680, 0.600], [0.480, 0.650], [0.260, 0.660], [0.120, 0.620], [0.056, 0.550]];
  sharkFin(K, [[0.836, 0.462], [0.900, 0.370], [0.965, 0.320, 1], [0.950, 0.440], [0.940, 0.520], [0.950, 0.600, 1], [0.890, 0.580], [0.836, 0.526]], '#1c1612', '#080605');
  sharkFin(K, [[0.400, 0.336], [0.430, 0.280], [0.470, 0.280, 1], [0.480, 0.344]], '#221a14', '#0e0a08'); needle(K, 0.408, 0.336, 0.008, -0.036, 0.004, 'rgba(206,196,176,0.9)');
  sharkFin(K, [[0.650, 0.392], [0.690, 0.320], [0.740, 0.320, 1], [0.746, 0.424]], '#221a14', '#0e0a08'); needle(K, 0.660, 0.390, 0.008, -0.040, 0.004, 'rgba(206,196,176,0.9)');
  sharkFin(K, [[0.620, 0.620], [0.650, 0.700], [0.720, 0.690, 1], [0.720, 0.580]], '#1c1612', '#080605');
  fill(BODY, lin(0.4, 0.33, 0.4, 0.66, [[0, '#0a0706'], [0.3, '#241a14'], [0.6, '#2e221a'], [1, '#0c0907']]));
  inside(BODY, () => { sharkSkin(K, BODY, '190,160,130', 2600); x.fillStyle = rad(0.40, 0.42, 0.2, [[0, 'rgba(150,110,80,0.12)'], [1, 'rgba(150,110,80,0)']]); x.fillRect(0, 0, W, H); gillSlits(K, 0.230, 0.510, 5, 0.060, 0.013); x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.056, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.280, 0.600], [0.300, 0.700], [0.380, 0.700, 1], [0.370, 0.610]], '#221a14', '#080605');
  fishEye(K, 0.130, 0.450, 18, '#c8f0d8', '#0a0806', { pupil: 0.34 }); glow.push([0.130, 0.450, 0.010, [190, 255, 220]]);
  jaws(K, [0.064, 0.570], [0.072, 0.588], [0.170, 0.596], { bend: 0.002, w: 3.6, lean: 0.001, bone: 'rgba(30,22,16,0.98)', bone2: 'rgba(60,46,36,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.006, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.95, eye: [0.130, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.4, glow });
}
PAINTED[342] = { paint: paintPortuguese, swim: 'tail', pec: null };

//   Gulper Shark (467, Centrophorus granulosus, alive over the slope): lean and long, blue-grey with a bronze back, pale
//   below; the eyes are enormous, long ovals of green glass; a long flat snout; each back fin with a strong spine; the
//   pectoral fin's inner corner drawn out into a long point; a tall notched tail
function paintGulperShark() {
  const K = canvasKit(467, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.024, 0.500, 1], [0.060, 0.450], [0.140, 0.410], [0.280, 0.380], [0.480, 0.390], [0.680, 0.430], [0.810, 0.470], [0.846, 0.476, 1],
    [0.846, 0.520, 1], [0.810, 0.526], [0.680, 0.570], [0.480, 0.610], [0.280, 0.620], [0.150, 0.600], [0.070, 0.560], [0.028, 0.520, 1]];
  sharkFin(K, [[0.836, 0.480], [0.900, 0.380], [0.975, 0.290, 1], [0.970, 0.360], [0.950, 0.350, 1], [0.940, 0.480], [0.930, 0.540], [0.880, 0.560, 1], [0.836, 0.516]], '#56646e', '#1e262c');
  sharkFin(K, [[0.360, 0.384], [0.400, 0.280], [0.450, 0.280, 1], [0.470, 0.392]], '#5c6a74', '#2a343a'); needle(K, 0.370, 0.382, 0.018, -0.100, 0.005, 'rgba(226,226,214,0.95)');
  sharkFin(K, [[0.650, 0.424], [0.690, 0.330], [0.740, 0.330, 1], [0.750, 0.452]], '#5c6a74', '#2a343a'); needle(K, 0.662, 0.420, 0.018, -0.090, 0.005, 'rgba(226,226,214,0.95)');
  sharkFin(K, [[0.620, 0.584], [0.650, 0.670], [0.720, 0.660, 1], [0.720, 0.554]], '#56646e', '#1e262c');
  fill(BODY, lin(0.4, 0.38, 0.4, 0.62, [[0, '#3c3a30'], [0.2, '#5c6468'], [0.5, '#7a8a94'], [0.8, '#c2ccd2'], [1, '#8a949a']]));
  inside(BODY, () => { sharkSkin(K, BODY, '236,244,250', 2600); strokeQ(K, [0.260, 0.490], [0.560, 0.494], [0.840, 0.498], 'rgba(30,40,48,0.4)', 1.6); gillSlits(K, 0.226, 0.510, 5, 0.060, 0.012); x.fillStyle = '#0a1014'; x.beginPath(); x.ellipse(...P(0.050, 0.490), 3.2, 2.4, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.270, 0.580], [0.300, 0.690], [0.360, 0.700], [0.460, 0.660, 1], [0.370, 0.600]], '#6a7a84', '#2a343a');
  { const c = K.x, [cx, cy] = K.P(0.124, 0.470); c.fillStyle = '#060a0a'; c.beginPath(); c.ellipse(cx, cy, 30, 15, -0.08, 0, 7); c.fill(); const g = c.createRadialGradient(cx - 6, cy - 3, 2, cx, cy, 26); g.addColorStop(0, '#d6f6d2'); g.addColorStop(0.5, '#6ab48a'); g.addColorStop(1, '#1e4c3a'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, 26, 12, -0.08, 0, 7); c.fill(); c.fillStyle = '#04080a'; c.beginPath(); c.ellipse(cx + 1, cy, 12, 7, -0.08, 0, 7); c.fill(); c.fillStyle = 'rgba(240,255,240,0.5)'; c.beginPath(); c.ellipse(cx - 10, cy - 5, 5, 2.4, -0.3, 0, 7); c.fill(); }
  jaws(K, [0.070, 0.560], [0.078, 0.576], [0.170, 0.584], { bend: 0.002, w: 3.4, lean: 0.001, bone: 'rgba(70,82,92,0.98)', bone2: 'rgba(190,200,208,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.08 + i * 0.07, 0.006, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.9, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.6 });
}
PAINTED[467] = { paint: paintGulperShark, swim: 'tail', pec: null };

//   Birdbeak Dogfish (551, Deania calcea, alive in a submersible's lamp): pale ash grey, slim; the snout is a long flat
//   spatula, thin as a blade and half clear at its edges, a quarter of the head's length and more; a big green eye; the
//   first back fin very long and low with a short spine at its rear, the second tall with a long spine; skin rough with
//   fork-tipped denticles (a fine grain)
function paintBirdbeak() {
  const K = canvasKit(551, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.016, 0.500, 1], [0.090, 0.476], [0.160, 0.440], [0.280, 0.400], [0.480, 0.400], [0.680, 0.440], [0.810, 0.476], [0.846, 0.480, 1],
    [0.846, 0.520, 1], [0.810, 0.524], [0.680, 0.566], [0.480, 0.600], [0.290, 0.610], [0.180, 0.590], [0.100, 0.540], [0.018, 0.512, 1]];
  sharkFin(K, [[0.836, 0.484], [0.900, 0.400], [0.970, 0.320, 1], [0.960, 0.440], [0.940, 0.520], [0.890, 0.560, 1], [0.836, 0.516]], '#8a9296', '#3c4448');
  sharkFin(K, [[0.340, 0.404], [0.420, 0.340], [0.520, 0.340], [0.540, 0.404]], '#949ca0', '#4c5458'); needle(K, 0.520, 0.402, 0.010, -0.060, 0.004, 'rgba(232,232,222,0.95)');
  sharkFin(K, [[0.660, 0.436], [0.700, 0.320], [0.750, 0.320, 1], [0.760, 0.460]], '#949ca0', '#4c5458'); needle(K, 0.672, 0.432, 0.020, -0.120, 0.005, 'rgba(232,232,222,0.95)');
  sharkFin(K, [[0.620, 0.580], [0.650, 0.660], [0.710, 0.650, 1], [0.710, 0.552]], '#8a9296', '#3c4448');
  fill(BODY, lin(0.4, 0.40, 0.4, 0.61, [[0, '#5a6266'], [0.3, '#a2aaae'], [0.6, '#c4cace'], [1, '#868e92']]));
  inside(BODY, () => { sharkSkin(K, BODY, '255,255,255', 3200);
    const SN = [[0.016, 0.500], [0.090, 0.476], [0.160, 0.440], [0.170, 0.540], [0.100, 0.540], [0.018, 0.512]]; x.save(); x.globalCompositeOperation = 'destination-out'; path(SN); x.fillStyle = 'rgba(0,0,0,0.28)'; x.fill(); x.restore(); strokeQ(K, [0.024, 0.504], [0.090, 0.494], [0.160, 0.480], 'rgba(255,255,255,0.4)', 2);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(50,60,66,0.45)'; x.beginPath(); x.arc(...P(0.03 + rnd() * 0.12, 0.486 + rnd() * 0.03), 1, 0, 7); x.fill(); }
    gillSlits(K, 0.240, 0.510, 5, 0.056, 0.012); });
  sharkFin(K, [[0.290, 0.580], [0.310, 0.680], [0.380, 0.680, 1], [0.370, 0.590]], '#949ca0', '#3c4448');
  fishEye(K, 0.196, 0.468, 17, '#7ac098', '#04080a', { pupil: 0.5 });
  jaws(K, [0.150, 0.560], [0.158, 0.574], [0.220, 0.580], { bend: 0.001, w: 3, lean: 0.001, bone: 'rgba(80,90,96,0.98)', bone2: 'rgba(196,202,206,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.005, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.042, zedge: 0.007, thick: 0.9, eye: [0.196, 0.468], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5 });
}
PAINTED[551] = { paint: paintBirdbeak, swim: 'tail', pec: null };

//   Pacific Sleeper Shark (315, Somniosus pacificus, seen from above by a camera sled): a dark slate torpedo, even in
//   colour, smoother and darker than the Greenland shark and without its mottling; a short rounded head, a very small
//   eye; low small fins set far back; a soft thick body with loose skin that folds at the flank; a broad tail
function paintPacificSleeper() {
  const K = canvasKit(315, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500], [0.040, 0.430], [0.110, 0.360], [0.270, 0.320], [0.500, 0.330], [0.690, 0.390], [0.810, 0.450], [0.850, 0.458, 1],
    [0.850, 0.536, 1], [0.810, 0.544], [0.690, 0.610], [0.500, 0.670], [0.270, 0.680], [0.120, 0.640], [0.050, 0.570]];
  sharkFin(K, [[0.840, 0.462], [0.910, 0.350], [0.980, 0.290, 1], [0.965, 0.430], [0.950, 0.540], [0.960, 0.640, 1], [0.900, 0.610], [0.840, 0.532]], '#23272c', '#0c0e10');
  sharkFin(K, [[0.480, 0.330], [0.510, 0.280], [0.560, 0.284, 1], [0.570, 0.346]], '#2a2e34', '#121416'); sharkFin(K, [[0.700, 0.394], [0.730, 0.344], [0.770, 0.350, 1], [0.776, 0.424]], '#2a2e34', '#121416');
  sharkFin(K, [[0.650, 0.626], [0.680, 0.700], [0.740, 0.690, 1], [0.744, 0.590]], '#23272c', '#0c0e10');
  fill(BODY, lin(0.4, 0.32, 0.4, 0.68, [[0, '#101316'], [0.3, '#2c3238'], [0.6, '#3a4148'], [1, '#161a1e']]));
  inside(BODY, () => { sharkSkin(K, BODY, '170,186,200', 2800);
    for (let i = 0; i < 14; i++) { const v = 0.42 + i * 0.014, u = 0.28 + rnd() * 0.2; x.strokeStyle = `rgba(0,0,0,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + 0.03), ...P(u + 0.48, v + (0.5 - v) * 0.6)); x.stroke(); } /* loose skin folding along the flank */
    for (let i = 0; i < 14; i++) { const u = 0.3 + rnd() * 0.44, v = 0.36 + rnd() * 0.08, l = 0.03 + rnd() * 0.1; x.strokeStyle = `rgba(150,170,190,${(0.06 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 2 + rnd() * 5; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.2)); x.stroke(); }
    gillSlits(K, 0.230, 0.520, 5, 0.060, 0.013); x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.050, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.620], [0.310, 0.720], [0.380, 0.716, 1], [0.370, 0.630]], '#2a2e34', '#0c0e10');
  fishEye(K, 0.126, 0.450, 7, '#5c7078', '#020304', { pupil: 0.6 });
  jaws(K, [0.060, 0.590], [0.070, 0.608], [0.180, 0.618], { bend: 0.002, w: 4.4, lean: 0.001, bone: 'rgba(20,24,28,0.98)', bone2: 'rgba(56,62,70,0.98)', teeth: [...Array(16)].map((_, i) => [i % 2, 0.05 + i * 0.058, 0.006, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.95, eye: [0.126, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.55 });
}
PAINTED[315] = { paint: paintPacificSleeper, swim: 'tail', pec: null };

//   Pocket Shark (463, Mollisquama mississippiensis; one specimen is known: painted from its published description and
//   photographs): a shark the length of a hand shaped like a tiny sperm whale: a swollen bulb of a head, a body that
//   narrows behind it; grey-brown, with pale fin edges; above each pectoral fin a pocket in the skin, a dark slit with
//   a pale lip (it squirts glowing fluid); the belly dusted with light organs
function paintPocketShark() {
  const K = canvasKit(463, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.500], [0.056, 0.400], [0.120, 0.320], [0.250, 0.300], [0.380, 0.340], [0.560, 0.400], [0.760, 0.450], [0.840, 0.460, 1],
    [0.840, 0.530, 1], [0.760, 0.540], [0.560, 0.600], [0.380, 0.670], [0.250, 0.700], [0.130, 0.680], [0.066, 0.600]];
  sharkFin(K, [[0.830, 0.464], [0.900, 0.370], [0.970, 0.330, 1], [0.954, 0.450], [0.950, 0.540], [0.966, 0.650, 1], [0.900, 0.610], [0.830, 0.526]], '#4a423c', '#b8b0a6');
  sharkFin(K, [[0.600, 0.410], [0.640, 0.340], [0.690, 0.344, 1], [0.696, 0.432]], '#4a423c', '#b0a89e'); sharkFin(K, [[0.716, 0.438], [0.746, 0.384], [0.786, 0.390, 1], [0.790, 0.456]], '#4a423c', '#b0a89e');
  sharkFin(K, [[0.620, 0.584], [0.650, 0.650], [0.700, 0.640, 1], [0.700, 0.556]], '#4a423c', '#b0a89e');
  fill(BODY, lin(0.4, 0.30, 0.4, 0.70, [[0, '#2a2420'], [0.3, '#5a5048'], [0.6, '#6e6258'], [1, '#342c26']]));
  inside(BODY, () => { sharkSkin(K, BODY, '226,214,200', 2400);
    for (let i = 0; i < 220; i++) { const u = 0.08 + rnd() * 0.7, v = edgeAt(BODY, u, 1) - 0.01 - Math.pow(rnd(), 1.5) * 0.12; glow.push([u, v, 0.0012, [130, 200, 236]]); x.fillStyle = 'rgba(150,196,226,0.5)'; x.beginPath(); x.arc(...P(u, v), 0.9, 0, 7); x.fill(); }
    gillSlits(K, 0.250, 0.520, 5, 0.050, 0.012);
    { const [cx, cy] = P(0.330, 0.500); x.fillStyle = 'rgba(226,214,200,0.6)'; x.beginPath(); x.ellipse(cx, cy, 16, 7, 0.3, 0, 7); x.fill(); x.fillStyle = '#080605'; x.beginPath(); x.ellipse(cx + 1, cy + 1, 12, 3.6, 0.3, 0, 7); x.fill(); glow.push([0.330, 0.500, 0.004, [150, 220, 250]]); } /* the pocket */
    x.fillStyle = rad(0.15, 0.40, 0.1, [[0, 'rgba(226,214,200,0.16)'], [1, 'rgba(226,214,200,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = '#080605'; x.beginPath(); x.ellipse(...P(0.064, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.300, 0.600], [0.320, 0.700], [0.390, 0.700, 1], [0.380, 0.610]], '#4a423c', '#b0a89e');
  fishEye(K, 0.140, 0.470, 13, '#6a9c8a', '#040605', { pupil: 0.56 });
  jaws(K, [0.076, 0.610], [0.086, 0.628], [0.180, 0.634], { bend: 0.002, w: 3.4, lean: 0.001, bone: 'rgba(50,42,36,0.98)', bone2: 'rgba(120,108,96,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.085, 0.006, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.95, eye: [0.140, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5, glow });
}
PAINTED[463] = { paint: paintPocketShark, swim: 'tail', pec: null };

//   Ninja Lanternshark (464, Etmopterus benchleyi; from its published description): the black one. No brown, no flank
//   marks to read: the whole animal is matt jet, so its lights are faint; what shows is pale: a thin white rim round
//   the mouth and round each large eye, and the white of its fin spines; a blunt head, a stout body, large green eyes
function paintNinja() {
  const K = canvasKit(464, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.036, 0.500], [0.050, 0.430], [0.120, 0.380], [0.270, 0.360], [0.470, 0.370], [0.670, 0.420], [0.800, 0.466], [0.840, 0.472, 1],
    [0.840, 0.524, 1], [0.800, 0.530], [0.670, 0.580], [0.470, 0.630], [0.270, 0.640], [0.130, 0.610], [0.056, 0.560]];
  sharkFin(K, [[0.830, 0.476], [0.900, 0.380], [0.980, 0.310, 1], [0.960, 0.430], [0.940, 0.510], [0.950, 0.570, 1], [0.890, 0.560], [0.830, 0.520]], '#0c0c0e', '#030304');
  sharkFin(K, [[0.360, 0.366], [0.390, 0.300], [0.430, 0.296, 1], [0.440, 0.372]], '#101012', '#050506'); needle(K, 0.370, 0.364, 0.012, -0.080, 0.004, 'rgba(240,240,236,0.98)');
  sharkFin(K, [[0.630, 0.412], [0.670, 0.310], [0.730, 0.306, 1], [0.740, 0.446]], '#101012', '#050506'); needle(K, 0.642, 0.408, 0.016, -0.120, 0.0044, 'rgba(240,240,236,0.98)');
  sharkFin(K, [[0.560, 0.612], [0.590, 0.690], [0.650, 0.680, 1], [0.640, 0.590]], '#0c0c0e', '#030304');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.64, [[0, '#020203'], [0.5, '#0c0c0f'], [1, '#030304']]));
  inside(BODY, () => { sharkSkin(K, BODY, '120,120,136', 1600);
    for (let i = 0; i < 70; i++) { const u = 0.08 + rnd() * 0.7, v = edgeAt(BODY, u, 1) - 0.012 - rnd() * 0.06; glow.push([u, v, 0.0010, [110, 170, 220]]); x.fillStyle = 'rgba(110,150,196,0.3)'; x.beginPath(); x.arc(...P(u, v), 0.8, 0, 7); x.fill(); }
    gillSlits(K, 0.220, 0.510, 5, 0.060, 0.012); });
  sharkFin(K, [[0.270, 0.590], [0.300, 0.690], [0.360, 0.690, 1], [0.350, 0.600]], '#101012', '#050506');
  fishEye(K, 0.124, 0.460, 17, '#62b494', '#020203', { pupil: 0.56 }); { const c = K.x; c.strokeStyle = 'rgba(240,240,236,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(...K.P(0.124, 0.460), 21, 0, 7); c.stroke(); }
  jaws(K, [0.060, 0.566], [0.068, 0.582], [0.160, 0.590], { bend: 0.002, w: 3.6, lean: 0.001, bone: 'rgba(236,236,230,0.9)', bone2: 'rgba(226,226,220,0.9)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.085, 0.005, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.9, eye: [0.124, 0.460], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.3, glow });
}
PAINTED[464] = { paint: paintNinja, swim: 'tail', pec: null };

//   Dwarf Lanternshark (548, Etmopterus perryi; from its published description): the smallest shark there is, and it
//   looks it: a long flat head a quarter of its length with an eye too big for it, a thin body, a black belly, one
//   black bar across the tail stalk and one at the tail's root, and a dark line down the middle of the back
function paintDwarfLantern() {
  const K = canvasKit(548, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.020, 0.500, 1], [0.060, 0.460], [0.150, 0.430], [0.290, 0.420], [0.480, 0.430], [0.680, 0.460], [0.810, 0.484], [0.840, 0.488, 1],
    [0.840, 0.520, 1], [0.810, 0.524], [0.680, 0.550], [0.480, 0.580], [0.290, 0.590], [0.160, 0.580], [0.070, 0.550], [0.024, 0.516, 1]];
  sharkFin(K, [[0.830, 0.490], [0.900, 0.420], [0.985, 0.370, 1], [0.970, 0.450], [0.940, 0.510], [0.910, 0.550, 1], [0.830, 0.518]], '#5c4c40', '#1e1814');
  sharkFin(K, [[0.380, 0.424], [0.410, 0.370], [0.440, 0.366, 1], [0.450, 0.430]], '#6a584a', '#2a221c'); needle(K, 0.388, 0.422, 0.010, -0.060, 0.003, 'rgba(232,226,214,0.95)');
  sharkFin(K, [[0.630, 0.452], [0.670, 0.360], [0.720, 0.360, 1], [0.730, 0.472]], '#6a584a', '#2a221c'); needle(K, 0.642, 0.448, 0.014, -0.100, 0.0034, 'rgba(232,226,214,0.95)');
  fill(BODY, lin(0.4, 0.42, 0.4, 0.59, [[0, '#3a2e26'], [0.3, '#7a6656'], [0.56, '#8c7868'], [0.68, '#0c0908'], [1, '#050404']]));
  inside(BODY, () => { sharkSkin(K, BODY, '236,220,200', 1800);
    strokeQ(K, [0.300, 0.428], [0.560, 0.440], [0.830, 0.490], 'rgba(20,14,10,0.7)', 2.4);
    path([[0.024, 0.520], [0.160, 0.530], [0.300, 0.540], [0.500, 0.540], [0.680, 0.526], [0.840, 0.506], [0.840, 0.60], [0.024, 0.60]]); x.fillStyle = '#060504'; x.fill();
    x.fillStyle = '#060504'; x.fillRect(0.740 * W, 0.46 * H, 0.022 * W, 0.08 * H); x.fillRect(0.810 * W, 0.47 * H, 0.020 * W, 0.06 * H);
    for (let i = 0; i < 110; i++) { const u = 0.05 + rnd() * 0.76, v = 0.542 + rnd() * 0.04 - Math.max(0, u - 0.5) * 0.08; glow.push([u, v, 0.0011, [120, 190, 230]]); x.fillStyle = 'rgba(120,170,206,0.45)'; x.beginPath(); x.arc(...P(u, v), 0.8, 0, 7); x.fill(); }
    gillSlits(K, 0.250, 0.500, 5, 0.040, 0.010); x.fillStyle = '#060504'; x.beginPath(); x.ellipse(...P(0.040, 0.494), 2.8, 2.2, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.560], [0.310, 0.630], [0.360, 0.630, 1], [0.350, 0.566]], '#6a584a', '#1e1814');
  fishEye(K, 0.130, 0.476, 20, '#6ab89a', '#040605', { pupil: 0.56 });
  jaws(K, [0.064, 0.548], [0.070, 0.558], [0.130, 0.562], { bend: 0.001, w: 2.4, lean: 0.001, bone: 'rgba(40,32,26,0.98)', bone2: 'rgba(60,50,42,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.004, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.032, zedge: 0.006, thick: 0.8, eye: [0.130, 0.476], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.55, glow });
}
PAINTED[548] = { paint: paintDwarfLantern, swim: 'tail', pec: null };

//   Kitefin Shark (341, Dalatias licha; no photograph could be fetched: from its published description): the largest
//   animal known to glow. A stout cigar, dark chocolate with a violet cast and faint black spots; a very short blunt
//   snout with thick fringed lips; large eyes; no spines on its back fins; and the whole underside, with the edges of the
//   back fins, one sheet of dim blue light
function paintKitefin() {
  const K = canvasKit(341, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.500], [0.046, 0.430], [0.100, 0.370], [0.250, 0.340], [0.480, 0.350], [0.680, 0.400], [0.800, 0.450], [0.846, 0.458, 1],
    [0.846, 0.530, 1], [0.800, 0.538], [0.680, 0.590], [0.480, 0.640], [0.250, 0.650], [0.110, 0.620], [0.052, 0.560]];
  sharkFin(K, [[0.836, 0.462], [0.900, 0.380], [0.970, 0.320, 1], [0.954, 0.440], [0.940, 0.520], [0.950, 0.610, 1], [0.890, 0.580], [0.836, 0.526]], '#2c2026', '#0e0a0c');
  sharkFin(K, [[0.400, 0.346], [0.430, 0.280], [0.480, 0.284, 1], [0.490, 0.354]], '#34262c', '#14101a'); sharkFin(K, [[0.660, 0.394], [0.690, 0.330], [0.740, 0.334, 1], [0.746, 0.424]], '#34262c', '#14101a');
  sharkFin(K, [[0.620, 0.610], [0.650, 0.690], [0.720, 0.680, 1], [0.720, 0.574]], '#2c2026', '#0e0a0c');
  for (const [u, v] of [[0.455, 0.290], [0.470, 0.286], [0.715, 0.340], [0.730, 0.338]]) glow.push([u, v, 0.003, [110, 170, 240]]);
  fill(BODY, lin(0.4, 0.34, 0.4, 0.65, [[0, '#120c10'], [0.3, '#34242a'], [0.6, '#402c34'], [1, '#160e12']]));
  inside(BODY, () => { sharkSkin(K, BODY, '206,170,186', 2600);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(6,4,6,${(0.3 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); x.ellipse(...P(0.1 + rnd() * 0.7, 0.36 + rnd() * 0.2), 2 + rnd() * 4, 1.6 + rnd() * 3, rnd() * 3, 0, 7); x.fill(); }
    x.fillStyle = lin(0.4, 0.52, 0.4, 0.65, [[0, 'rgba(90,140,220,0)'], [1, 'rgba(90,140,220,0.22)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { const u = 0.06 + rnd() * 0.76, v = edgeAt(BODY, u, 1) - 0.008 - Math.pow(rnd(), 1.4) * 0.10; glow.push([u, v, 0.0013, [110, 170, 240]]); x.fillStyle = 'rgba(130,180,236,0.45)'; x.beginPath(); x.arc(...P(u, v), 0.9, 0, 7); x.fill(); }
    gillSlits(K, 0.220, 0.510, 5, 0.064, 0.013); x.fillStyle = '#060406'; x.beginPath(); x.ellipse(...P(0.056, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.270, 0.600], [0.290, 0.700], [0.360, 0.700, 1], [0.350, 0.610]], '#34262c', '#0e0a0c');
  fishEye(K, 0.120, 0.450, 16, '#7ab8a0', '#040506', { pupil: 0.56 });
  jaws(K, [0.056, 0.566], [0.064, 0.590], [0.150, 0.600], { bend: 0.003, w: 7, lean: 0.001, bone: 'rgba(96,70,80,0.98)', bone2: 'rgba(120,90,100,0.98)', teeth: [...Array(8)].map((_, i) => [1, 0.1 + i * 0.1, 0.010, 0.004]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.95, eye: [0.120, 0.450], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5, glow });
}
PAINTED[341] = { paint: paintKitefin, swim: 'tail', pec: null };

//   Prickly Shark (343, Echinorhinus cookei; from its published description, beside the bramble shark's photograph): the
//   bramble shark's Pacific cousin, and unlike it: no big bosses, but a close coat of small star-based thorns all one
//   size, so the skin looks like coarse sandpaper catching the light; grey-brown, paler round the mouth; the same two
//   small back fins close together far to the rear
function paintPrickly() {
  const K = canvasKit(343, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500], [0.040, 0.440], [0.110, 0.380], [0.270, 0.350], [0.490, 0.360], [0.690, 0.410], [0.820, 0.456], [0.860, 0.462, 1],
    [0.860, 0.530, 1], [0.820, 0.536], [0.690, 0.590], [0.490, 0.640], [0.270, 0.650], [0.120, 0.620], [0.050, 0.560]];
  sharkFin(K, [[0.850, 0.466], [0.920, 0.380], [0.980, 0.320, 1], [0.966, 0.440], [0.950, 0.520], [0.956, 0.590, 1], [0.900, 0.570], [0.850, 0.526]], '#4c443c', '#1e1a16');
  sharkFin(K, [[0.660, 0.404], [0.690, 0.340], [0.730, 0.342, 1], [0.736, 0.424]], '#564e44', '#2a241e'); sharkFin(K, [[0.746, 0.428], [0.776, 0.370], [0.816, 0.374, 1], [0.820, 0.452]], '#564e44', '#2a241e');
  sharkFin(K, [[0.660, 0.600], [0.690, 0.690], [0.760, 0.676, 1], [0.756, 0.566]], '#4c443c', '#1e1a16');
  fill(BODY, lin(0.4, 0.35, 0.4, 0.65, [[0, '#2c2620'], [0.3, '#5e5448'], [0.6, '#766a5c'], [0.9, '#a89c8c'], [1, '#6a6054']]));
  inside(BODY, () => { sharkSkin(K, BODY, '236,226,210', 1400);
    for (let i = 0; i < 1500; i++) { const u = 0.05 + rnd() * 0.8, v = 0.355 + rnd() * 0.29, [cx, cy] = P(u, v), r = 1.2 + rnd() * 1.4; x.fillStyle = 'rgba(20,16,12,0.45)'; x.beginPath(); x.arc(cx + 0.8, cy + 1, r, 0, 7); x.fill(); x.fillStyle = `rgba(232,224,208,${(0.4 + rnd() * 0.5).toFixed(2)})`; x.beginPath(); x.moveTo(cx - r, cy + r * 0.5); x.lineTo(cx + r * 0.6, cy - r * 1.3); x.lineTo(cx + r, cy + r * 0.5); x.closePath(); x.fill(); }
    x.fillStyle = rad(0.09, 0.56, 0.07, [[0, 'rgba(236,226,210,0.3)'], [1, 'rgba(236,226,210,0)']]); x.fillRect(0, 0, W, H);
    gillSlits(K, 0.230, 0.510, 5, 0.080, 0.014); x.fillStyle = '#100c08'; x.beginPath(); x.ellipse(...P(0.050, 0.470), 3.6, 2.8, 0, 0, 7); x.fill(); });
  sharkFin(K, [[0.290, 0.600], [0.320, 0.720], [0.400, 0.712, 1], [0.380, 0.610]], '#564e44', '#1e1a16');
  fishEye(K, 0.126, 0.452, 11, '#8aa890', '#040605', { pupil: 0.56 });
  jaws(K, [0.060, 0.566], [0.068, 0.586], [0.180, 0.596], { bend: 0.003, w: 4, lean: 0.001, bone: 'rgba(60,52,44,0.98)', bone2: 'rgba(170,160,144,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.008, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.054, zedge: 0.008, thick: 0.9, eye: [0.126, 0.452], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.5 });
}
PAINTED[343] = { paint: paintPrickly, swim: 'tail', pec: null };

//   Pygmy Shark (552, Euprotomicrus bispinatus; from its published description): a finger of a shark, black, with a
//   round swollen snout and large eyes; its fins are edged in white, clean as chalk lines; the first back fin a tiny
//   flag set far back, the second long and low; the belly shines
function paintPygmy() {
  const K = canvasKit(552, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.500], [0.046, 0.440], [0.100, 0.400], [0.240, 0.390], [0.480, 0.400], [0.700, 0.440], [0.820, 0.474], [0.850, 0.478, 1],
    [0.850, 0.520, 1], [0.820, 0.524], [0.700, 0.560], [0.480, 0.600], [0.240, 0.610], [0.100, 0.600], [0.050, 0.560]];
  const edge = (pts) => { const c = K.x; c.strokeStyle = 'rgba(226,228,226,0.5)'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([u, v], i) => (i ? c.lineTo(...K.P(u, v)) : c.moveTo(...K.P(u, v)))); c.stroke(); };
  sharkFin(K, [[0.840, 0.482], [0.900, 0.410], [0.960, 0.380, 1], [0.950, 0.470], [0.950, 0.530], [0.966, 0.620, 1], [0.900, 0.580], [0.840, 0.516]], '#0e0e10', '#040405'); edge([[0.900, 0.410], [0.960, 0.380], [0.950, 0.470], [0.950, 0.530], [0.966, 0.620], [0.900, 0.580]]);
  sharkFin(K, [[0.560, 0.412], [0.580, 0.372], [0.610, 0.374, 1], [0.616, 0.424]], '#0e0e10', '#040405'); edge([[0.580, 0.372], [0.610, 0.374], [0.616, 0.424]]);
  sharkFin(K, [[0.660, 0.432], [0.700, 0.390], [0.790, 0.400, 1], [0.800, 0.468]], '#0e0e10', '#040405'); edge([[0.700, 0.390], [0.790, 0.400], [0.800, 0.468]]);
  fill(BODY, lin(0.4, 0.39, 0.4, 0.61, [[0, '#030304'], [0.5, '#101014'], [0.8, '#1a1c26'], [1, '#08080c']]));
  inside(BODY, () => { sharkSkin(K, BODY, '140,140,160', 1600);
    for (let i = 0; i < 240; i++) { const u = 0.06 + rnd() * 0.76, v = edgeAt(BODY, u, 1) - 0.008 - Math.pow(rnd(), 1.4) * 0.08; glow.push([u, v, 0.0013, [130, 200, 240]]); x.fillStyle = 'rgba(150,200,236,0.5)'; x.beginPath(); x.arc(...P(u, v), 0.9, 0, 7); x.fill(); }
    gillSlits(K, 0.220, 0.500, 5, 0.036, 0.010); x.fillStyle = rad(0.08, 0.47, 0.06, [[0, 'rgba(150,150,170,0.14)'], [1, 'rgba(150,150,170,0)']]); x.fillRect(0, 0, W, H); });
  sharkFin(K, [[0.250, 0.580], [0.270, 0.660], [0.330, 0.660, 1], [0.320, 0.586]], '#0e0e10', '#040405'); edge([[0.270, 0.660], [0.330, 0.660], [0.320, 0.586]]);
  fishEye(K, 0.110, 0.470, 16, '#78b89c', '#020304', { pupil: 0.56 });
  jaws(K, [0.056, 0.556], [0.062, 0.568], [0.130, 0.574], { bend: 0.001, w: 2.8, lean: 0.001, bone: 'rgba(30,30,36,0.98)', bone2: 'rgba(60,60,70,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.004, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.9, eye: [0.110, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.4, glow });
}
PAINTED[552] = { paint: paintPygmy, swim: 'tail', pec: null };

// (7.18.13) The last deep fish still on a rushed family painter or an old drawing.
//   Smallscale Slickhead (338, Alepocephalus rostratus; no photograph could be fetched: from its published description,
//   beside Baird's slickhead): browner and slimmer than Baird's; the head still naked and dark, but drawn out into a
//   longer, flatter snout; the body in very small close scales (its name), a fine dull grain rather than shields; the
//   fins set back as in its kin; a violet-brown sheen along the back
function paintSlickheadSmall() {
  const K = canvasKit(338, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.510, 1], [0.080, 0.450], [0.170, 0.390], [0.300, 0.360], [0.500, 0.360], [0.690, 0.390], [0.810, 0.440], [0.866, 0.450, 1],
    [0.866, 0.560, 1], [0.810, 0.570], [0.690, 0.620], [0.500, 0.650], [0.310, 0.650], [0.180, 0.620], [0.090, 0.570], [0.034, 0.536, 1]];
  const RAY = [66, 50, 46];
  rayFin(K, [0.856, 0.456], [0.856, 0.556], [0.990, 0.320], [0.990, 0.700], 20, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.8, col: RAY, web: 0.45, ray: 0.95, free: 0.3 });
  rayFin(K, [0.660, 0.386], [0.800, 0.438], [0.700, 0.240], [0.860, 0.390], 16, { len: (k) => 1 - 0.5 * k, w: 1.7, col: RAY, web: 0.4, ray: 0.95, free: 0.3 });
  rayFin(K, [0.640, 0.632], [0.800, 0.572], [0.680, 0.790], [0.860, 0.620], 18, { len: (k) => 1 - 0.5 * k, w: 1.7, col: RAY, web: 0.4, ray: 0.95, free: 0.3 });
  rayFin(K, [0.460, 0.648], [0.500, 0.644], [0.490, 0.770], [0.570, 0.720], 7, { len: (k) => 1 - 0.3 * k, w: 1.6, col: RAY, web: 0.4, ray: 0.95 });
  fill(BODY, lin(0.4, 0.36, 0.4, 0.65, [[0, '#1c1214'], [0.3, '#4a3432'], [0.6, '#5e4640'], [1, '#22161a']]));
  inside(BODY, () => {
    for (let r = 0; r < 26; r++) for (let i = 0; i < 100; i++) { const u = 0.27 + i * 0.006 + (r % 2) * 0.003, v = 0.365 + r * 0.011; if (rnd() < 0.25) continue; x.strokeStyle = `rgba(14,8,8,${(0.2 + rnd() * 0.2).toFixed(3)})`; x.lineWidth = 0.8; x.beginPath(); x.ellipse(...P(u, v), 3, 3.4, 0, -1.2, 1.2); x.stroke(); }
    x.fillStyle = lin(0.4, 0.37, 0.4, 0.46, [[0, 'rgba(150,100,170,0.22)'], [1, 'rgba(150,100,170,0)']]); x.fillRect(W * 0.27, 0, W * 0.6, H);
    for (let i = 0; i < 60; i++) { const u = 0.28 + rnd() * 0.56, v = 0.38 + rnd() * 0.26, r = 6 + rnd() * 20; x.fillStyle = rnd() < 0.6 ? `rgba(8,4,4,${(0.05 + rnd() * 0.12).toFixed(3)})` : `rgba(206,170,150,${(0.03 + rnd() * 0.07).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    const HEAD = [[0.030, 0.510], [0.080, 0.450], [0.170, 0.390], [0.262, 0.364], [0.284, 0.500], [0.262, 0.640], [0.180, 0.620], [0.090, 0.570], [0.034, 0.536]];
    path(HEAD); x.fillStyle = lin(0.03, 0.38, 0.28, 0.64, [[0, '#14101a'], [0.5, '#201a26'], [1, '#0e0b12']]); x.fill();
    inside(HEAD, () => { x.fillStyle = rad(0.17, 0.44, 0.1, [[0, 'rgba(150,140,190,0.22)'], [1, 'rgba(150,140,190,0)']]); x.fillRect(0, 0, W, H); for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.arc(...P(0.060 + i * 0.011, 0.470 - i * 0.005 + Math.sin(i) * 0.004), 1.5, 0, 7); x.fill(); } for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.arc(...P(0.090 + i * 0.012, 0.590 + i * 0.003), 1.5, 0, 7); x.fill(); } });
    strokeQ(K, [0.262, 0.366], [0.292, 0.500], [0.262, 0.638], 'rgba(150,136,170,0.3)', 2);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.066, 0.480), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.172, 0.468, 26, '#3c3a50', '#020203', { pupil: 0.7 });
  jaws(K, [0.032, 0.514], [0.038, 0.538], [0.140, 0.566], { bend: 0.003, w: 3.6, lean: 0.001, bone: 'rgba(40,34,48,0.98)', bone2: 'rgba(60,52,70,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.6, eye: [0.172, 0.468], scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.8 });
}
PAINTED[338] = { paint: paintSlickheadSmall, swim: 'tail', pec: [0.290, 0.580, [0.2, 0.15, 0.15]] };

//   Shiny Loosejaw (526, Aristostomias scintillans, fresh in a hand): the stoplight loosejaw's kin but not its twin. The
//   head is small and glassy black with the bones showing as a frame; under the eye a red light, and behind it a second,
//   white, the size of a pinhead; the loose lower jaw carries a few long widely spaced fangs and from its tip a short
//   barbel; the body behind is soft and pale where the black skin has rubbed away, dark only along the belly, which is
//   thick with small lights (its name: it glitters)
function paintShinyLoosejaw() {
  const K = canvasKit(526, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.110, 0.420, 1], [0.130, 0.360], [0.200, 0.330], [0.320, 0.330], [0.540, 0.360], [0.740, 0.410], [0.860, 0.450], [0.890, 0.456, 1],
    [0.890, 0.500, 1], [0.860, 0.506], [0.740, 0.540], [0.540, 0.570], [0.340, 0.570], [0.250, 0.540], [0.190, 0.490], [0.140, 0.470], [0.114, 0.450]];
  const RAY = [150, 150, 170];
  rayFin(K, [0.882, 0.460], [0.882, 0.496], [0.980, 0.380], [0.980, 0.580], 10, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.2 });
  rayFin(K, [0.760, 0.416], [0.870, 0.452], [0.800, 0.320], [0.910, 0.410], 12, { len: (k) => 1 - 0.4 * k, w: 1.4, col: RAY, web: 0.18, free: 0.34 });
  rayFin(K, [0.740, 0.540], [0.870, 0.504], [0.780, 0.640], [0.910, 0.550], 13, { len: (k) => 1 - 0.4 * k, w: 1.4, col: RAY, web: 0.18, free: 0.34 });
  for (let i = 0; i < 4; i++) strokeQ(K, [0.560, 0.568], [0.600 + i * 0.016, 0.680], [0.660 + i * 0.03, 0.760 - i * 0.02], 'rgba(170,170,190,0.7)', 1.2);
  const HINGE = [0.250, 0.540], TIPJ = [0.050, 0.610], BEND = [0.130, 0.620];
  strokeQ(K, [0.236, 0.516], [0.170, 0.540], [0.080, 0.604], 'rgba(60,60,80,0.55)', 1.8);
  for (const [k, big] of [[0.08, 1.6], [0.22, 2.6], [0.40, 1.4], [0.56, 2.2], [0.74, 1.2]]) { const [u, v] = qAt(TIPJ, BEND, HINGE, k); needle(K, u, v + 0.002, 0.012 * big, -0.030 * big, 0.0018, 'rgba(232,232,222,0.95)'); }
  strokeQ(K, TIPJ, BEND, HINGE, '#16161e', 8); strokeQ(K, [TIPJ[0] + 0.004, TIPJ[1] - 0.006], [BEND[0], BEND[1] - 0.008], [HINGE[0] - 0.004, HINGE[1] - 0.008], 'rgba(170,170,206,0.45)', 1.8);
  strokeQ(K, [0.054, 0.616], [0.050, 0.700], [0.080, 0.760], 'rgba(170,170,190,0.85)', 1.8); { const [cx, cy] = P(0.082, 0.766); x.fillStyle = '#e6eaf2'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); glow.push([0.082, 0.766, 0.004, [206, 220, 250]]); }
  fill(BODY, lin(0.4, 0.33, 0.4, 0.57, [[0, '#2a2a34'], [0.25, '#9a9aa6'], [0.5, '#c4c4cc'], [0.72, '#3a3a46'], [1, '#08080c']]));
  inside(BODY, () => {
    // black skin rubbed away over the flank: ragged dark shreds left on pale flesh
    for (let i = 0; i < 110; i++) { const u = 0.3 + rnd() * 0.58, v = 0.34 + rnd() * 0.14, r = 2 + rnd() * rnd() * 12, n = 7 + (rnd() * 5 | 0), [cx, cy] = P(u, v); x.fillStyle = `rgba(10,10,16,${(0.3 + rnd() * 0.45).toFixed(2)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.4 + rnd() * 0.9); k ? x.lineTo(cx + Math.cos(a) * rr * 2, cy + Math.sin(a) * rr * 0.7) : x.moveTo(cx + Math.cos(a) * rr * 2, cy + Math.sin(a) * rr * 0.7); } x.closePath(); x.fill(); }
    for (let i = 0; i < 44; i++) { const u = 0.3 + i * 0.013; x.strokeStyle = 'rgba(40,40,54,0.26)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.010, 0.35 + (u - 0.3) * 0.16)); x.lineTo(...P(u, 0.46)); x.lineTo(...P(u + 0.010, 0.56 - (u - 0.3) * 0.11)); x.stroke(); }
    // the glitter: the belly crowded with small lights, uneven
    for (let i = 0; i < 150; i++) { const u = 0.26 + rnd() * 0.62, v = edgeAt(BODY, u, 1) - 0.008 - Math.pow(rnd(), 1.6) * 0.06, r = 0.0012 + rnd() * 0.0016, [cx, cy] = P(u, v); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r * W * 1.5, 0, 7); x.fill(); x.fillStyle = '#dfe6f6'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r, [176, 200, 250]]); }
    // the head: glassy black, its bones a pale frame
    const HEAD = [[0.110, 0.420], [0.130, 0.360], [0.200, 0.330], [0.290, 0.332], [0.300, 0.440], [0.260, 0.540], [0.190, 0.490], [0.140, 0.470], [0.114, 0.450]]; path(HEAD); x.fillStyle = '#0a0a10'; x.fill();
    for (const [a, b, c] of [[[0.130, 0.380], [0.200, 0.350], [0.286, 0.350]], [[0.190, 0.440], [0.240, 0.450], [0.290, 0.430]], [[0.200, 0.480], [0.240, 0.500], [0.262, 0.530]], [[0.290, 0.336], [0.310, 0.440], [0.264, 0.538]]]) strokeQ(K, a, b, c, 'rgba(170,170,206,0.4)', 1.6);
    x.fillStyle = rad(0.2, 0.38, 0.07, [[0, 'rgba(150,150,220,0.2)'], [1, 'rgba(150,150,220,0)']]); x.fillRect(0, 0, W, H);
    { const [cx, cy] = P(0.176, 0.440); x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, cy, 17, 10, 0.25, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 4, cy - 2, 1, cx, cy, 14); g.addColorStop(0, '#ff9a80'); g.addColorStop(0.4, '#d8302a'); g.addColorStop(1, '#5a0a0e'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 13, 7, 0.25, 0, 7); x.fill(); glow.push([0.176, 0.440, 0.009, [255, 64, 48]]); }
    { const [cx, cy] = P(0.214, 0.418); x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); x.fillStyle = '#f2f6ff'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); glow.push([0.214, 0.418, 0.003, [226, 236, 255]]); }
    const UA = [0.112, 0.424], UB = [0.160, 0.470], UC = [0.250, 0.536]; for (const [k, big] of [[0.1, 2], [0.3, 1.2], [0.5, 1.8], [0.7, 1]]) { const [u, v] = qAt(UA, UB, UC, k); needle(K, u, v - 0.002, -0.004, 0.026 * big, 0.0016, 'rgba(232,232,222,0.95)'); } strokeQ(K, UA, UB, UC, '#1a1a26', 7); });
  { const UA = [0.112, 0.424], UB = [0.160, 0.470], UC = [0.250, 0.536]; for (const [k, big] of [[0.1, 2], [0.3, 1.2], [0.5, 1.8], [0.7, 1]]) { const [u, v] = qAt(UA, UB, UC, k); needle(K, u, v - 0.002, -0.004, 0.026 * big, 0.0016, 'rgba(232,232,222,0.95)'); } strokeQ(K, UA, UB, UC, '#1a1a26', 5); }
  fishEye(K, 0.170, 0.384, 22, '#404666', '#020206', { pupil: 0.72 });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.6, eye: [0.170, 0.384], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.9, glow });
}
PAINTED[526] = { paint: paintShinyLoosejaw, swim: 'tail', pec: null };

//   Escolar (272, Lepidocybium flavobrunneum, on wet sand): a tuna-shaped hunter of the deep slope, dark brown going to
//   black with age, smooth as oiled leather; its sign is the lateral line, which does not run straight but wanders up
//   and down the side in slow waves; a pointed head with a big eye and a mouth of fangs; small finlets behind the back
//   and belly fins; a strong keel each side of the tail stalk; a tall forked tail
function paintEscolar() {
  const K = canvasKit(272, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.510, 1], [0.080, 0.440], [0.170, 0.380], [0.320, 0.350], [0.520, 0.360], [0.700, 0.410], [0.820, 0.470], [0.870, 0.484, 1],
    [0.870, 0.520, 1], [0.820, 0.534], [0.700, 0.590], [0.520, 0.640], [0.320, 0.650], [0.180, 0.620], [0.090, 0.570], [0.034, 0.534, 1]];
  const FIN = [40, 30, 24];
  sharkFin(K, [[0.860, 0.488], [0.920, 0.380], [0.985, 0.290, 1], [0.960, 0.430], [0.930, 0.502], [0.960, 0.580], [0.985, 0.720, 1], [0.920, 0.630], [0.860, 0.516]], '#2a1e16', '#0c0806');
  rayFin(K, [0.300, 0.354], [0.480, 0.360], [0.320, 0.260], [0.520, 0.340], 16, { len: (k) => 1 - 0.6 * k, w: 1.7, col: FIN, web: 0.5, ray: 0.95, free: 0.2 });
  sharkFin(K, [[0.520, 0.362], [0.560, 0.270], [0.600, 0.290, 1], [0.640, 0.392]], '#2a1e16', '#0c0806'); sharkFin(K, [[0.560, 0.630], [0.600, 0.720], [0.640, 0.700, 1], [0.660, 0.604]], '#2a1e16', '#0c0806');
  for (let i = 0; i < 5; i++) { const u = 0.670 + i * 0.034; sharkFin(K, [[u, edgeAt(BODY, u, -1) + 0.004], [u + 0.012, edgeAt(BODY, u, -1) - 0.030], [u + 0.030, edgeAt(BODY, u + 0.03, -1) + 0.004]], '#2a1e16', '#0c0806'); sharkFin(K, [[u, edgeAt(BODY, u, 1) - 0.004], [u + 0.012, edgeAt(BODY, u, 1) + 0.030], [u + 0.030, edgeAt(BODY, u + 0.03, 1) - 0.004]], '#2a1e16', '#0c0806'); }
  fill(BODY, lin(0.4, 0.35, 0.4, 0.65, [[0, '#0e0906'], [0.3, '#2e2018'], [0.6, '#44322a'], [0.85, '#5c4a40'], [1, '#2a1e18']]));
  inside(BODY, () => {
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.6, v = 0.38 + (u - 0.2) * 0.05 + rnd() * 0.06, l = 0.04 + rnd() * 0.14; x.strokeStyle = `rgba(226,196,170,${(0.06 + rnd() * 0.16).toFixed(3)})`; x.lineWidth = 1.5 + rnd() * 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    for (let i = 0; i < 70; i++) { const u = 0.1 + rnd() * 0.74, v = 0.37 + rnd() * 0.27, r = 6 + rnd() * 22; x.fillStyle = `rgba(6,4,3,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // the wandering lateral line: slow uneven waves along the side, a pale thread with a dark edge
    { x.lineCap = 'round'; for (const [col, w, dy] of [['rgba(6,4,3,0.7)', 3.4, 0.003], ['rgba(206,180,150,0.75)', 1.6, 0]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 120; i++) { const u = 0.240 + i * 0.0051, v = 0.480 + Math.sin(i * 0.21) * 0.040 * (1 - i / 170) + Math.sin(i * 0.083 + 1) * 0.018 + (u - 0.24) * 0.03 + dy; i ? x.lineTo(...P(u, v)) : x.moveTo(...P(u, v)); } x.stroke(); } }
    needle(K, 0.800, 0.490, 0.060, 0.004, 0.006, 'rgba(8,6,5,0.9)'); needle(K, 0.800, 0.516, 0.060, -0.002, 0.005, 'rgba(8,6,5,0.9)'); /* the keels on the stalk */
    const GILL = [[0.196, 0.410], [0.250, 0.400], [0.270, 0.500], [0.250, 0.620], [0.196, 0.600], [0.210, 0.500]]; path(GILL); x.fillStyle = 'rgba(96,74,60,0.4)'; x.fill(); strokeQ(K, [0.252, 0.402], [0.280, 0.500], [0.252, 0.618], 'rgba(6,4,3,0.85)', 2.8);
    x.fillStyle = '#060403'; x.beginPath(); x.ellipse(...P(0.070, 0.480), 3.6, 2.8, 0, 0, 7); x.fill(); });
  fishEye(K, 0.150, 0.470, 22, '#a89270', '#060403', { pupil: 0.56 });
  jaws(K, [0.032, 0.514], [0.038, 0.540], [0.180, 0.566], { bend: 0.005, w: 4, lean: 0.004, bone: 'rgba(50,36,28,0.98)', bone2: 'rgba(90,70,56,0.98)',
    teeth: [[0, 0.06, 0.030, 0.0014], [0, 0.18, 0.020, 0.0012], [0, 0.3, 0.026, 0.0013], [0, 0.44, 0.016, 0.0011], [0, 0.58, 0.016, 0.0011], [0, 0.72, 0.012, 0.001], [0, 0.86, 0.01, 0.001], [1, 0.05, 0.026, 0.0013], [1, 0.16, 0.034, 0.0014], [1, 0.3, 0.02, 0.0012], [1, 0.44, 0.018, 0.0011], [1, 0.6, 0.014, 0.001], [1, 0.76, 0.012, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.75, eye: [0.150, 0.470], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.85 });
}
PAINTED[272] = { paint: paintEscolar, swim: 'tail', pec: [0.280, 0.560, [0.14, 0.1, 0.08]] };

// (7.18.14, owner: "some of my legendaries fall short ... you don't need to completely redesign them, try to improve them")
// The owner's own legends, improved: each keeps what his drawing has (named in its note) and is painted to the standard
// of the fish round it. Reference: the owner's PDF of photographs (Hatchetfish reference photos), page given in each note.
//   the Swallower (legend, 2106; PDF p. 7: the old engraving of Chiasmodon with its meal, and one afloat). KEPT from
//   his drawing: the long thin rod over the snout with an ember at its tip, the crest of dark spines along the back,
//   the great round sack under the body with its meal coiled inside in rings, the tail's long trailing threads.
//   IMPROVED: a real head (long jaws to behind the eye, hooked fangs rooted on the bone, an eye that is not a button);
//   the sack is part-clear, heavy, veined, and its meal is a whole eel wound in a spiral whose own lights have not
//   gone out: a coil of small points seen through the wall (the thing no other animal has: its belly is a lantern)
function paintSwallowerLegend() {
  const K = canvasKit(2106, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.330, 1], [0.090, 0.280], [0.170, 0.250], [0.320, 0.240], [0.540, 0.250], [0.720, 0.280], [0.830, 0.306], [0.860, 0.310, 1],
    [0.860, 0.360, 1], [0.830, 0.364], [0.740, 0.372], [0.680, 0.400], [0.670, 0.540], [0.610, 0.700], [0.500, 0.800], [0.380, 0.810], [0.270, 0.740], [0.220, 0.600], [0.210, 0.440], [0.160, 0.400], [0.070, 0.372, 1]];
  const SACK = [[0.212, 0.392], [0.330, 0.372], [0.520, 0.370], [0.682, 0.392], [0.670, 0.540], [0.610, 0.700], [0.500, 0.800], [0.380, 0.810], [0.270, 0.740], [0.220, 0.600]];
  const RAY = [96, 78, 68];
  // the tail and its trailing threads
  rayFin(K, [0.852, 0.314], [0.852, 0.356], [0.950, 0.230], [0.950, 0.440], 14, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.6, col: RAY, web: 0.3, ray: 0.9 });
  for (const [c, d, a] of [[[0.940, 0.200], [0.995, 0.110], 0.8], [[0.960, 0.340], [0.998, 0.400], 0.7], [[0.940, 0.480], [0.990, 0.600], 0.8]]) strokeQ(K, [0.900, 0.336], c, d, `rgba(150,124,110,${a})`, 1.5);
  // the crest: separate dark spines, uneven, tallest over the shoulder, a thin web low between them; a second soft fin behind
  for (let i = 0; i < 17; i++) { const u = 0.230 + i * 0.020, v = edgeAt(BODY, u, -1) + 0.008, L = 0.050 + 0.075 * Math.sin((i + 1) / 18 * 3.14) + (i % 3) * 0.012; needle(K, u, v, 0.022, -L, 0.0044, 'rgba(34,26,22,0.98)'); needle(K, u + 0.002, v, 0.018, -L * 0.8, 0.0012, 'rgba(170,140,120,0.5)'); }
  rayFin(K, [0.600, 0.256], [0.800, 0.300], [0.640, 0.150], [0.840, 0.270], 20, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.26, ray: 0.9, free: 0.3 });
  rayFin(K, [0.690, 0.392], [0.820, 0.366], [0.720, 0.490], [0.850, 0.400], 14, { len: (k) => 1 - 0.5 * k, w: 1.5, col: RAY, web: 0.24, ray: 0.9, free: 0.3 });
  // the rod: from the snout, up and forward, long and hair-thin; the ember at its tip
  strokeQ(K, [0.100, 0.276], [0.090, 0.130], [0.050, 0.050], 'rgba(150,124,110,0.95)', 2.2);
  fill(BODY, lin(0.4, 0.24, 0.4, 0.40, [[0, '#050403'], [0.35, '#1c1410'], [0.7, '#2a1e18'], [1, '#120c0a']]));
  inside(BODY, () => {
    for (let i = 0; i < 30; i++) { const u = 0.18 + rnd() * 0.64, v = 0.262 + (u - 0.18) * 0.06 + (rnd() - 0.5) * 0.02, l = 0.02 + rnd() * 0.09; x.strokeStyle = `rgba(170,136,110,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.08)); x.stroke(); }
    for (let i = 0; i < 44; i++) { const u = 0.24 + i * 0.0135; x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.246 + (u - 0.24) * 0.06)); x.lineTo(...P(u, 0.31)); x.lineTo(...P(u + 0.008, 0.37)); x.stroke(); }
    // the sack: thinned to part-clear; its wall rose-brown, thick and dark where it joins the body, thin below
    x.save(); x.globalCompositeOperation = 'destination-out'; path(SACK); x.fillStyle = 'rgba(0,0,0,0.52)'; x.fill(); x.restore();
    inside(SACK, () => {
      x.fillStyle = lin(0.4, 0.37, 0.4, 0.81, [[0, 'rgba(36,22,18,0.92)'], [0.14, 'rgba(120,80,70,0.5)'], [0.6, 'rgba(176,130,116,0.32)'], [1, 'rgba(130,92,84,0.5)']]); x.fillRect(0, 0, W, H);
      // the meal: an eel wound in a spiral (his drawing's rings), dark, tapering to its tail at the middle; its lights still burn
      const C = [0.445, 0.590], turns = 2.6, N = 150, sp = (k) => { const a = k * turns * 6.283 + 0.6, r = 0.150 * (1 - k * 0.86); return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 1.22]; };
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { const k = i / N, [u, v] = sp(k), w = (30 - 22 * k) * (pass ? 0.5 : 1), [cx, cy] = P(u, v); x.fillStyle = pass ? 'rgba(96,66,58,0.5)' : 'rgba(16,10,10,0.86)'; x.beginPath(); x.arc(cx - (pass ? 3 : 0), cy - (pass ? 3 : 0), w, 0, 7); x.fill(); }
      { const [hu, hv] = sp(0), [cx, cy] = P(hu, hv); x.fillStyle = 'rgba(214,206,196,0.5)'; x.beginPath(); x.arc(cx + 6, cy - 8, 9, 0, 7); x.fill(); x.fillStyle = 'rgba(4,4,6,0.85)'; x.beginPath(); x.arc(cx + 6, cy - 8, 5.5, 0, 7); x.fill(); } /* the meal's own eye, pressed to the wall */
      { let k = 0.03, i = 0; while (k < 0.9) { const [u, v] = sp(k), r = 0.0034 * (1 - k * 0.6) * (0.7 + rnd() * 0.6), [cx, cy] = P(u + 0.004, v + 0.006); x.fillStyle = '#ffe2c2'; x.beginPath(); x.arc(cx, cy, r * W, 0, 7); x.fill(); glow.push([u + 0.004, v + 0.006, r, [255, 170, 110]]); k += (i % 4 === 3 ? 0.030 : 0.012) + rnd() * 0.006; i++; } }
      x.fillStyle = rad(C[0], C[1], 0.2, [[0, 'rgba(255,150,90,0.16)'], [1, 'rgba(255,150,90,0)']]); x.fillRect(0, 0, W, H); /* the coil's light on the inside of the wall */
      // vessels branching down the wall; the wall's sheen low on its curve
      for (let i = 0; i < 11; i++) { let u = 0.25 + i * 0.040 + rnd() * 0.016, v = 0.395; for (let k = 0; k < 9; k++) { const u2 = u + (rnd() - 0.5) * 0.034, v2 = v + 0.030 + rnd() * 0.030; x.strokeStyle = `rgba(120,40,44,${(0.38 - k * 0.035).toFixed(3)})`; x.lineWidth = 2.4 - k * 0.22; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); if (rnd() < 0.45) { x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + (rnd() - 0.5) * 0.06, v + 0.045)); x.stroke(); } u = u2; v = v2; } }
      x.strokeStyle = 'rgba(250,230,220,0.30)'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(0.262, 0.640)); x.quadraticCurveTo(...P(0.320, 0.770), ...P(0.450, 0.792)); x.stroke();
      x.strokeStyle = 'rgba(250,230,220,0.14)'; x.lineWidth = 16; x.beginPath(); x.moveTo(...P(0.636, 0.470)); x.quadraticCurveTo(...P(0.660, 0.580), ...P(0.600, 0.690)); x.stroke(); });
    // the head: long and dark; bone struts over the cheek; the gill cover's edge; the ember's glow on the brow
    x.fillStyle = lin(0.05, 0.3, 0.24, 0.3, [[0, 'rgba(5,4,4,0.9)'], [0.8, 'rgba(5,4,4,0.6)'], [1, 'rgba(5,4,4,0)']]); x.fillRect(0, 0, W * 0.25, H * 0.44);
    for (let i = 0; i < 5; i++) strokeQ(K, [0.150, 0.300 + i * 0.012], [0.180, 0.310 + i * 0.016], [0.212, 0.304 + i * 0.020], 'rgba(170,136,110,0.2)', 1.4);
    strokeQ(K, [0.216, 0.252], [0.244, 0.320], [0.222, 0.400], 'rgba(170,136,110,0.36)', 2);
    x.fillStyle = rad(0.10, 0.24, 0.1, [[0, 'rgba(255,140,80,0.14)'], [1, 'rgba(255,140,80,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.078, 0.304), 3.6, 2.8, 0, 0, 7); x.fill(); });
  { const [cx, cy] = P(0.050, 0.050); x.fillStyle = '#1c100a'; x.beginPath(); x.ellipse(cx, cy, 13, 15, 0.3, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 11); g.addColorStop(0, '#fff0d8'); g.addColorStop(0.5, '#ff9a5a'); g.addColorStop(1, '#a03a14'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 9, 11, 0.3, 0, 7); x.fill(); glow.push([0.050, 0.050, 0.011, [255, 138, 90]]); }
  fishEye(K, 0.128, 0.296, 17, '#7a5a40', '#030202', { pupil: 0.6 });
  jaws(K, [0.060, 0.334], [0.070, 0.370], [0.206, 0.392], { bend: 0.008, w: 4, lean: 0.008, bone: 'rgba(70,52,42,0.98)', bone2: 'rgba(100,78,62,0.98)',
    teeth: [[0, 0.04, 0.046, 0.0016], [0, 0.12, 0.026, 0.0012], [0, 0.20, 0.040, 0.0015], [0, 0.30, 0.022, 0.0011], [0, 0.40, 0.032, 0.0013], [0, 0.52, 0.02, 0.001], [0, 0.64, 0.024, 0.0011], [0, 0.76, 0.016, 0.001], [0, 0.88, 0.014, 0.001],
      [1, 0.03, 0.054, 0.0017], [1, 0.10, 0.028, 0.0012], [1, 0.18, 0.044, 0.0015], [1, 0.28, 0.022, 0.0011], [1, 0.38, 0.034, 0.0013], [1, 0.50, 0.02, 0.001], [1, 0.62, 0.024, 0.0011], [1, 0.76, 0.016, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.080, zedge: 0.008, thick: 0.75, eye: [0.128, 0.296], scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.75, glow });
}
PAINTED[2106] = { paint: paintSwallowerLegend, swim: 'tail', pec: [0.236, 0.370, [0.3, 0.24, 0.2]] };

//   the Tripod (legend, 2110; PDF p. 8: two animals standing on the mud, and the museum drawing). KEPT from his drawing:
//   the slim brown body on three long stilts, the two great feelers arching forward over the head, the fan of long rays
//   lifted over the back, the pale points of light along the body and the rays. IMPROVED: the body as the museum
//   drawing has it (a flat pike's head with a long mouth, close scales, a real tail whose lowest ray is the third
//   stilt); every long ray tapered and jointed, never a ruled line; each feeler and aerial ends in a small steady light
//   and the stilts' feet are lit pads, so it stands in a ring of its own lamps (the thing no other animal has)
function paintTripodLegend() {
  const K = canvasKit(2110, 1024, 832), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.180, 0.360, 1], [0.230, 0.330], [0.320, 0.310], [0.460, 0.306], [0.600, 0.324], [0.720, 0.350], [0.770, 0.356, 1],
    [0.770, 0.392, 1], [0.720, 0.398], [0.600, 0.424], [0.460, 0.442], [0.330, 0.442], [0.240, 0.420], [0.184, 0.388, 1]];
  const lamp = (u, v, r, col = [190, 232, 244]) => { const [cx, cy] = P(u, v), R = r * W; x.fillStyle = 'rgba(8,12,14,0.8)'; x.beginPath(); x.arc(cx, cy, R * 1.5, 0, 7); x.fill(); const g = x.createRadialGradient(cx - R * 0.2, cy - R * 0.2, 0.5, cx, cy, R); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, `rgb(${col[0]},${col[1]},${col[2]})`); g.addColorStop(1, '#4c7c8c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); glow.push([u, v, r, col]); };
  // a long ray: tapered, in joints, a pale edge; never one stroke
  const ray = (a, b, c, w0, col = '#5c5446') => { const n = 26; for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 1) / n, p0 = qAt(a, b, c, k0), p1 = qAt(a, b, c, k1); x.strokeStyle = col; x.lineWidth = Math.max(0.9, w0 * (1 - k0 * 0.85)); x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(...p0)); x.lineTo(...P(...p1)); x.stroke(); if (i % 3 === 0 && w0 * (1 - k0) > 1.6) { x.fillStyle = 'rgba(20,16,12,0.7)'; x.beginPath(); x.arc(...P(...p0), w0 * (1 - k0 * 0.85) * 0.55, 0, 7); x.fill(); } }
    strokeQ(K, [a[0] - 0.002, a[1]], [b[0] - 0.002, b[1]], [c[0] - 0.002, c[1]], 'rgba(206,196,170,0.3)', 0.9); };
  // the three stilts with lit pads
  for (const [a, b, c] of [[[0.400, 0.440], [0.350, 0.680], [0.330, 0.950]], [[0.430, 0.440], [0.440, 0.690], [0.480, 0.950]], [[0.766, 0.388], [0.820, 0.660], [0.880, 0.950]]]) { ray(a, b, c, 7); const [cx, cy] = P(c[0], c[1]); x.fillStyle = '#6c6454'; x.beginPath(); x.ellipse(cx, cy, 15, 5, 0, 0, 7); x.fill(); lamp(c[0], c[1] - 0.004, 0.0044); }
  // the two great feelers arching forward over the head; the aerials lifted over the back; each ends in a light
  for (const [b, c] of [[[0.200, 0.080], [0.030, 0.130]], [[0.240, 0.130], [0.060, 0.230]]]) { ray([0.330, 0.330], b, c, 4.4); lamp(c[0], c[1], 0.0050); }
  for (let i = 0; i < 7; i++) { const ex = 0.470 + i * 0.062, ey = 0.050 + Math.abs(i - 3) * 0.022; ray([0.360 + i * 0.006, 0.316], [0.400 + i * 0.03, 0.150], [ex, ey], 3.2); lamp(ex, ey, 0.0034 + (i % 2) * 0.0008); }
  rayFin(K, [0.762, 0.360], [0.762, 0.380], [0.900, 0.250], [0.880, 0.360], 9, { len: (k) => 1 - 0.3 * k, w: 1.7, col: [120, 110, 92], web: 0.3, ray: 0.9 });
  rayFin(K, [0.500, 0.310], [0.590, 0.324], [0.520, 0.200], [0.650, 0.290], 10, { len: (k) => 1 - 0.5 * k, w: 1.7, col: [120, 110, 92], web: 0.3, ray: 0.9 });
  rayFin(K, [0.610, 0.420], [0.710, 0.400], [0.640, 0.500], [0.740, 0.440], 9, { len: (k) => 1 - 0.5 * k, w: 1.5, col: [120, 110, 92], web: 0.26, ray: 0.9 });
  fill(BODY, lin(0.4, 0.306, 0.4, 0.442, [[0, '#1e1a14'], [0.3, '#4a4234'], [0.6, '#665c48'], [1, '#2c261e']]));
  inside(BODY, () => {
    for (let r = 0; r < 8; r++) for (let i = 0; i < 56; i++) { const u = 0.29 + i * 0.0088 + (r % 2) * 0.0044, v = 0.316 + r * 0.0165 + (u - 0.29) * 0.05; if (rnd() < 0.15) continue; x.strokeStyle = `rgba(14,10,6,${(0.3 + rnd() * 0.25).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.ellipse(...P(u, v), 4.6, 6.8, 0, -1.2, 1.2); x.stroke(); if (rnd() < 0.16) { x.fillStyle = `rgba(214,200,160,${(0.08 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u - 0.002, v), 2.8, 4.4, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 40; i++) { const u = 0.2 + rnd() * 0.56, v = 0.32 + rnd() * 0.11, r = 5 + rnd() * 16; x.fillStyle = `rgba(8,6,4,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    // its lights: along the side in small uneven groups, following the body
    { let u = 0.300, i = 0; while (u < 0.750) { const v = 0.378 + Math.sin(u * 22) * 0.006 + (rnd() - 0.5) * 0.006, r = 0.0020 + rnd() * 0.0016, [cx, cy] = P(u, v); x.fillStyle = '#04080a'; x.beginPath(); x.arc(cx, cy, r * W * 1.5, 0, 7); x.fill(); x.fillStyle = '#dff4fa'; x.beginPath(); x.arc(cx, cy, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r, [190, 232, 244]]); u += (i % 3 === 2 ? 0.040 : 0.014) + rnd() * 0.008; i++; } }
    strokeQ(K, [0.286, 0.314], [0.306, 0.378], [0.286, 0.440], 'rgba(8,6,4,0.75)', 2.4); strokeQ(K, [0.190, 0.362], [0.236, 0.340], [0.282, 0.330], 'rgba(206,190,150,0.26)', 1.6);
    x.fillStyle = '#080604'; x.beginPath(); x.ellipse(...P(0.198, 0.356), 3, 2.3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.244, 0.356, 7, '#8a7a56', '#040302', { pupil: 0.62 });
  jaws(K, [0.182, 0.366], [0.188, 0.386], [0.270, 0.406], { bend: 0.003, w: 3, lean: 0.002, bone: 'rgba(70,62,48,0.98)', bone2: 'rgba(110,100,80,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.007, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.034, zedge: 0.006, thick: 0.7, eye: [0.244, 0.356], scales: [0.3, 0.2, 0.02, 0.03, 0.05], gloss: 0.75, glow });
}
PAINTED[2110] = { paint: paintTripodLegend, swim: 'tail', pec: null };

//   the Coelacanth (legend, 108; PDF p. 3: one on a slab, two alive on the reef wall). KEPT from his drawing: the deep
//   blue heavy body, the white blotches, the gold eye, a lobed fin at every corner, the three-part tail with its small
//   middle tuft. IMPROVED: an older, heavier animal than the ordinary one: a high armoured nape, a first back fin of
//   stiff spread spines, longer lobes, a broad tail; the scales thick plates set with pale beads; a head of pitted bone
//   plates with a hinge line across the skull (it has one); and its white marks are not paint: they are pale light,
//   scattered like stars, no two alike (the thing no other animal has: divers know each coelacanth by its marks)
function paintCoelacanthLegend() {
  const K = canvasKit(108, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.500, 1], [0.056, 0.400], [0.110, 0.310], [0.200, 0.250], [0.330, 0.230], [0.500, 0.250], [0.680, 0.310], [0.790, 0.380], [0.840, 0.392, 1],
    [0.840, 0.600, 1], [0.790, 0.612], [0.670, 0.680], [0.480, 0.730], [0.280, 0.730], [0.150, 0.690], [0.070, 0.610]];
  const FIN = [64, 92, 130];
  rayFin(K, [0.790, 0.384], [0.842, 0.460], [0.900, 0.200], [0.975, 0.430], 18, { len: (k) => 0.85 + 0.15 * Math.sin(k * 3.14), w: 2.2, col: FIN, web: 0.62, ray: 0.9, free: 0.16 });
  rayFin(K, [0.790, 0.610], [0.842, 0.534], [0.900, 0.800], [0.975, 0.566], 18, { len: (k) => 0.85 + 0.15 * Math.sin(k * 3.14), w: 2.2, col: FIN, web: 0.62, ray: 0.9, free: 0.16 });
  fill([[0.836, 0.462], [0.936, 0.470], [0.936, 0.526], [0.836, 0.534]], '#2c4666'); rayFin(K, [0.934, 0.472], [0.934, 0.524], [0.998, 0.420], [0.998, 0.580], 10, { len: () => 1, w: 2, col: FIN, web: 0.55, ray: 0.9 });
  const lobe = (bu, bv, a, L, w, fanL) => { const eu = bu + Math.cos(a) * L, ev = bv + Math.sin(a) * L * 1.45, nx = -Math.sin(a) * w, ny = Math.cos(a) * w * 1.45; rayFin(K, [eu - nx, ev - ny], [eu + nx, ev + ny], [eu + Math.cos(a - 0.5) * fanL, ev + Math.sin(a - 0.5) * fanL * 1.45], [eu + Math.cos(a + 0.5) * fanL, ev + Math.sin(a + 0.5) * fanL * 1.45], 13, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 2.1, col: FIN, web: 0.58, ray: 0.9, free: 0.18 });
    fill([[bu - nx * 1.4, bv - ny * 1.4], [eu - nx, ev - ny], [eu + Math.cos(a) * 0.014, ev + Math.sin(a) * 0.02], [eu + nx, ev + ny], [bu + nx * 1.4, bv + ny * 1.4]], '#2a4464'); for (let i = 0; i < 5; i++) { const k = 0.15 + i * 0.18; strokeQ(K, [bu + (eu - bu) * k - nx, bv + (ev - bv) * k - ny], [bu + (eu - bu) * (k + 0.1), bv + (ev - bv) * (k + 0.1)], [bu + (eu - bu) * k + nx, bv + (ev - bv) * k + ny], 'rgba(8,16,30,0.55)', 1.4); } };
  lobe(0.290, 0.710, 1.25, 0.080, 0.018, 0.12); lobe(0.500, 0.724, 1.3, 0.072, 0.017, 0.11); lobe(0.680, 0.670, 1.0, 0.064, 0.015, 0.10); lobe(0.650, 0.300, -1.0, 0.064, 0.015, 0.10);
  for (let i = 0; i < 8; i++) { const u = 0.330 + i * 0.022; needle(K, u, edgeAt(BODY, u, -1) + 0.010, 0.030 + i * 0.004, -0.150 + Math.abs(i - 2) * 0.016, 0.0056, 'rgba(60,86,120,0.98)'); needle(K, u + 0.002, edgeAt(BODY, u, -1) + 0.010, 0.024 + i * 0.004, -0.120 + Math.abs(i - 2) * 0.014, 0.0014, 'rgba(190,210,236,0.5)'); }
  rayFin(K, [0.330, 0.236], [0.500, 0.254], [0.360, 0.150], [0.560, 0.200], 9, { len: () => 0.5, w: 1.5, col: FIN, web: 0.5, ray: 0.2 });
  fill(BODY, lin(0.4, 0.23, 0.4, 0.73, [[0, '#0a1424'], [0.3, '#1e3454'], [0.6, '#2c4668'], [1, '#101c30']]));
  inside(BODY, () => {
    for (let r = 0; r < 11; r++) for (let i = 0; i < 18; i++) { const u = 0.26 + i * 0.034 + (r % 2) * 0.017, v = 0.262 + r * 0.045 + (rnd() - 0.5) * 0.006, [cx, cy] = P(u, v); x.fillStyle = `rgba(4,8,18,${(0.16 + rnd() * 0.2).toFixed(2)})`; x.beginPath(); x.ellipse(cx, cy, 19, 16, 0, 0, 7); x.fill(); x.strokeStyle = `rgba(2,6,14,${(0.5 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 2.2; x.beginPath(); x.ellipse(cx, cy, 19, 16, 0, -1.3, 1.3); x.stroke(); x.strokeStyle = 'rgba(120,160,210,0.16)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx - 2, cy, 17, 14, 0, 2.0, 4.3); x.stroke();
      for (let k = 0; k < 8; k++) { x.fillStyle = `rgba(130,164,206,${(0.10 + rnd() * 0.18).toFixed(3)})`; x.beginPath(); x.arc(cx - 12 + rnd() * 24, cy - 10 + rnd() * 20, 0.9 + rnd() * 1.5, 0, 7); x.fill(); } }
    for (let i = 0; i < 60; i++) { const u = 0.1 + rnd() * 0.72, v = 0.26 + rnd() * 0.44, r = 8 + rnd() * 28; x.fillStyle = `rgba(2,6,14,${(0.05 + rnd() * 0.13).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.8, 0, 0, 7); x.fill(); }
    // the stars: pale marks of light, ragged, a few large and many small; each large one a soft core with torn edges
    for (let i = 0; i < 58; i++) { const big = rnd() < 0.34, u = 0.07 + rnd() * 0.76, v = 0.27 + rnd() * 0.42, r = big ? 9 + rnd() * 12 : 2.4 + rnd() * 5, n = 9 + (rnd() * 5 | 0), [cx, cy] = P(u, v); x.fillStyle = `rgba(226,238,250,${(0.4 + rnd() * 0.45).toFixed(3)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.4 + rnd() * 0.9); k ? x.lineTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); if (big) glow.push([u, v, r / W * 0.4, [206, 226, 250]]); }
    // the head: plates of pitted bone, the skull's hinge, the gill cover's broad flap, the throat plates
    for (const pts of [[[0.110, 0.420], [0.200, 0.380], [0.226, 0.490], [0.130, 0.530]], [[0.130, 0.544], [0.226, 0.504], [0.240, 0.610], [0.160, 0.650]], [[0.210, 0.290], [0.266, 0.270], [0.276, 0.470], [0.230, 0.480]], [[0.080, 0.600], [0.150, 0.660], [0.240, 0.680], [0.200, 0.720], [0.110, 0.680]]]) { path(pts); x.fillStyle = 'rgba(86,120,166,0.36)'; x.fill(); path(pts); x.strokeStyle = 'rgba(2,6,14,0.8)'; x.lineWidth = 2.6; x.stroke(); for (let k = 0; k < 18; k++) { x.fillStyle = 'rgba(2,6,14,0.5)'; x.beginPath(); x.arc(...P(pts[0][0] + rnd() * 0.09, pts[0][1] + rnd() * 0.10), 1.7, 0, 7); x.fill(); } }
    strokeQ(K, [0.150, 0.300], [0.170, 0.340], [0.160, 0.400], 'rgba(2,6,14,0.85)', 3); /* the hinge across the skull */
    strokeQ(K, [0.270, 0.256], [0.320, 0.490], [0.270, 0.726], 'rgba(2,6,14,0.85)', 3.6); strokeQ(K, [0.276, 0.266], [0.326, 0.490], [0.276, 0.716], 'rgba(150,186,230,0.3)', 1.6);
    x.fillStyle = '#02060c'; x.beginPath(); x.ellipse(...P(0.062, 0.450), 4.5, 3.4, 0, 0, 7); x.fill(); });
  fishEye(K, 0.146, 0.384, 24, '#d8b84a', '#04080e', { pupil: 0.5 }); glow.push([0.146, 0.384, 0.008, [240, 214, 120]]);
  jaws(K, [0.042, 0.506], [0.054, 0.580], [0.190, 0.640], { bend: 0.012, w: 7, lean: 0.002, bone: 'rgba(34,54,84,0.98)', bone2: 'rgba(56,80,116,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.014, 0.0014]) });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.008, thick: 0.7, eye: [0.146, 0.384], scales: [0.4, 0.2, 0.03, 0.05, 0.1], gloss: 0.7, glow });
}
PAINTED[108] = { paint: paintCoelacanthLegend, swim: 'row', pec: [0.300, 0.560, [0.24, 0.34, 0.5]] };

//   the Blobfish (legend, 107; PDF p. 3: one fresh from above, a painting of two in the water, one held up). KEPT from
//   his drawing, which is the face everyone knows: the great drooping nose, the down-turned mouth under it, two small
//   dark eyes set close and high, the sad pink bulk narrowing to a small grey tail, pale specks and a few soft spikes.
//   IMPROVED: it is jelly: the flesh is part-clear at its edges and round the nose, with folds that sag under their own
//   weight, fine vessels, pores; eyes that are wet and lidded, not buttons; lips with a pale rim; the soft spikes are
//   fleshy tags; a mitten of a fin on the flank; and the pale specks are motes of light held in the jelly (the thing
//   no other animal has)
function paintBlobfishLegend() {
  const K = canvasKit(107, 1024, 832), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.470], [0.080, 0.390], [0.140, 0.300], [0.180, 0.180], [0.290, 0.100], [0.420, 0.090], [0.540, 0.150], [0.640, 0.270], [0.740, 0.360], [0.820, 0.400, 1],
    [0.820, 0.480, 1], [0.740, 0.530], [0.640, 0.660], [0.520, 0.770], [0.380, 0.820], [0.240, 0.800], [0.140, 0.720], [0.100, 0.600], [0.066, 0.540]];
  rayFin(K, [0.810, 0.406], [0.810, 0.476], [0.960, 0.330], [0.960, 0.570], 14, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2.2, col: [130, 118, 120], web: 0.6, ray: 0.8, free: 0.1 });
  for (const [u, l, du] of [[0.360, 0.050, 0.010], [0.450, 0.060, 0.020], [0.540, 0.060, 0.026], [0.620, 0.050, 0.030], [0.700, 0.040, 0.030]]) { const v = edgeAt(BODY, u, -1) + 0.010; needle(K, u, v, du, -l, 0.012, 'rgba(206,150,146,0.9)'); }
  fill(BODY, rad(0.36, 0.40, 0.46, [[0, '#e2c6be'], [0.5, '#c9a59c'], [1, '#8e6c68']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; path(BODY); x.strokeStyle = 'rgba(0,0,0,0.34)'; x.lineWidth = 46; x.stroke(); x.restore(); /* jelly: its rim gives the water back */
    for (let i = 0; i < 120; i++) { const u = 0.08 + rnd() * 0.72, v = 0.12 + rnd() * 0.68, r = 8 + rnd() * 34; x.fillStyle = rnd() < 0.4 ? `rgba(240,180,190,${(0.04 + rnd() * 0.10).toFixed(3)})` : rnd() < 0.5 ? `rgba(110,70,76,${(0.03 + rnd() * 0.08).toFixed(3)})` : `rgba(255,246,240,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.2, r, rnd() * 3, 0, 7); x.fill(); }
    // folds: the flesh sagging in long curved pleats down the body, each a dark crease with a pale lip above it
    for (let i = 0; i < 9; i++) { const u0 = 0.30 + i * 0.045, a = [u0, 0.24 + i * 0.012], b = [u0 + 0.07, 0.48], c = [u0 - 0.02 + i * 0.006, 0.74 - i * 0.02]; strokeQ(K, a, b, c, `rgba(110,66,70,${0.16 + (i % 3) * 0.06})`, 2 + (i % 2) * 1.4); strokeQ(K, [a[0] - 0.008, a[1]], [b[0] - 0.008, b[1]], [c[0] - 0.008, c[1]], 'rgba(255,240,236,0.12)', 2.4); }
    for (let i = 0; i < 12; i++) { let u = 0.14 + rnd() * 0.5, v = 0.16 + rnd() * 0.5; for (let k = 0; k < 7; k++) { const u2 = u + (rnd() - 0.3) * 0.04, v2 = v + 0.02 + rnd() * 0.04; x.strokeStyle = `rgba(170,70,84,${(0.2 - k * 0.022).toFixed(3)})`; x.lineWidth = 1.7 - k * 0.18; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u2, v2)); x.stroke(); u = u2; v = v2; } }
    x.fillStyle = rad(0.34, 0.24, 0.2, [[0, 'rgba(255,244,238,0.26)'], [1, 'rgba(255,244,238,0)']]); x.fillRect(0, 0, W, H);
    // the motes: pale specks of light held in the jelly, sizes uneven, densest high in the body
    for (let i = 0; i < 44; i++) { const u = 0.16 + rnd() * 0.56, v = 0.14 + Math.pow(rnd(), 1.3) * 0.6, r = 0.0012 + rnd() * rnd() * 0.0036, [cx, cy] = P(u, v); x.fillStyle = `rgba(255,236,240,${(0.5 + rnd() * 0.5).toFixed(2)})`; x.beginPath(); x.ellipse(cx, cy, r * W, r * W * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); x.fill(); glow.push([u, v, r, [255, 206, 220]]); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(96,56,60,0.4)'; x.beginPath(); x.arc(...P(0.10 + rnd() * 0.3, 0.3 + rnd() * 0.3), 1.2 + rnd(), 0, 7); x.fill(); }
    // the mitten fin on the flank
    { const [cx, cy] = P(0.470, 0.560); x.save(); x.translate(cx, cy); x.rotate(0.5); x.fillStyle = 'rgba(214,170,166,0.7)'; x.beginPath(); x.ellipse(50, 0, 76, 46, 0, 0, 7); x.fill(); for (let i = 0; i < 13; i++) { const a = -0.8 + i * 0.13; x.strokeStyle = 'rgba(120,76,80,0.35)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 124, Math.sin(a) * 60); x.stroke(); } x.strokeStyle = 'rgba(110,66,70,0.5)'; x.lineWidth = 2; x.beginPath(); x.ellipse(50, 0, 76, 46, 0, 0, 7); x.stroke(); x.restore(); }
    // the face. The mouth: wide, down-turned, a little open (cut out), thick lips with a pale wet rim
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(...P(0.094, 0.640)); x.quadraticCurveTo(...P(0.170, 0.596), ...P(0.262, 0.660)); x.quadraticCurveTo(...P(0.170, 0.622), ...P(0.094, 0.640)); x.closePath(); x.fill(); x.restore();
    strokeQ(K, [0.088, 0.640], [0.170, 0.584], [0.270, 0.664], '#9a6e6c', 11); strokeQ(K, [0.094, 0.630], [0.170, 0.574], [0.262, 0.650], 'rgba(255,236,230,0.4)', 2.4);
    strokeQ(K, [0.094, 0.652], [0.170, 0.634], [0.262, 0.674], '#86605e', 9); strokeQ(K, [0.262, 0.670], [0.290, 0.690], [0.300, 0.720], 'rgba(96,56,60,0.6)', 3);
    // the nose: a soft lobe hanging before the mouth, half clear, a sheen on its curve, a crease where it joins the face
    const NOSE = [[0.060, 0.470], [0.070, 0.400], [0.110, 0.350], [0.160, 0.360], [0.176, 0.450], [0.160, 0.550], [0.110, 0.590], [0.070, 0.560]];
    x.save(); x.globalCompositeOperation = 'destination-out'; path(NOSE); x.fillStyle = 'rgba(0,0,0,0.2)'; x.fill(); x.restore();
    path(NOSE); x.fillStyle = rad(0.10, 0.44, 0.1, [[0, 'rgba(244,214,206,0.9)'], [0.7, 'rgba(206,160,154,0.8)'], [1, 'rgba(150,104,102,0.8)']]); x.fill();
    strokeQ(K, [0.162, 0.362], [0.190, 0.460], [0.160, 0.554], 'rgba(110,66,70,0.6)', 3); strokeQ(K, [0.078, 0.410], [0.100, 0.372], [0.140, 0.368], 'rgba(255,246,240,0.5)', 4);
    for (const [u, v] of [[0.090, 0.530], [0.116, 0.546]]) { x.fillStyle = 'rgba(70,36,40,0.7)'; x.beginPath(); x.ellipse(...P(u, v), 5, 3.4, 0.4, 0, 7); x.fill(); } });
  // the eyes: small, dark and wet, set close and high; a heavy lid over each
  for (const [u, v, r] of [[0.182, 0.296, 25], [0.262, 0.280, 31]]) { fishEye(K, u, v, r, '#2c2022', '#3a2426', { pupil: 0.74 }); const c = K.x, [cx, cy] = K.P(u, v); c.strokeStyle = '#c9a39c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy + 4, r + 3, 3.7, 5.7); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(cx - r * 0.3, cy + r * 0.3, r * 0.2, r * 0.1, 0.3, 0, 7); c.fill(); }
  return relief(K.c, BODY, { zmax: 0.110, zedge: 0.010, thick: 0.95, scaleK: 0, gloss: 0.75, glow });
}
PAINTED[107] = { paint: paintBlobfishLegend, swim: 'row', pec: null };

//   the Oarfish (legend, 54; PDF p. 7: a mounted specimen, one alive with its crest raised, one stranded). KEPT from
//   his drawing: the silver ribbon, the red crest of long rays on the head, the red fin along the whole back, the long
//   red oars under the throat with their paddle ends, the dark dashes on the side, the tail drawn out to threads.
//   IMPROVED: the ribbon has depth and a real head (a steep blunt face, a large eye, a small mouth that folds out, a
//   pale gill cover); the skin is bare silver with wavy dark bars and blue spots as on the animal; the crest's rays are
//   long, separate and tufted, each tipped with a flag of red skin; the oars bend and their paddles are leaf-shaped;
//   and the crest's flags and the paddles carry a dull ember light (the thing no other animal has)
function paintOarfishLegend() {
  const K = canvasKit(54, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.500, 1], [0.056, 0.440], [0.080, 0.400], [0.140, 0.390], [0.300, 0.400], [0.560, 0.430], [0.800, 0.470], [0.940, 0.500, 1],
    [0.800, 0.520], [0.560, 0.540], [0.300, 0.556], [0.150, 0.560], [0.090, 0.550], [0.060, 0.530, 1]];
  const RED = [206, 50, 40];
  // the tail's threads
  for (const [c, d] of [[[0.970, 0.470], [0.998, 0.420]], [[0.975, 0.500], [0.999, 0.505]], [[0.970, 0.530], [0.996, 0.580]]]) strokeQ(K, [0.938, 0.500], c, d, 'rgba(206,60,48,0.8)', 1.4);
  // the fin along the whole back: red, fine rays, taller toward the front
  fringe(K, [[0.150, 0.392], [0.300, 0.402], [0.560, 0.432], [0.800, 0.472], [0.936, 0.499]], (k) => 0.070 * (1 - k * 0.75), { col: RED, n: 260, a: 0.85, web: 0.4, lean: 0.010 });
  // the crest: long separate rays from the crown, up and back, each ending in a flag of red skin with a light in it
  for (let i = 0; i < 11; i++) { const u0 = 0.078 + i * 0.007, L = 0.36 - i * 0.022, ex = u0 + 0.10 + i * 0.030 + L * 0.3, ey = 0.400 - L * 0.9 + i * 0.012; strokeQ(K, [u0, 0.404], [u0 + 0.02 + i * 0.006, 0.400 - L * 0.55], [ex, ey], `rgba(214,56,44,${0.95 - i * 0.03})`, 2.4 - i * 0.12);
    const [cx, cy] = P(ex, ey); x.save(); x.translate(cx, cy); x.rotate(-0.5 + i * 0.05); x.fillStyle = '#d83a2c'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10, -9, 24 - i, -2); x.quadraticCurveTo(10, 7, 0, 0); x.fill(); x.fillStyle = '#ffb49a'; x.beginPath(); x.ellipse(10, -1, 3.4, 1.8, 0, 0, 7); x.fill(); x.restore(); glow.push([ex + 0.008, ey, 0.0034, [255, 110, 80]]); }
  // the oars: two long rays from under the throat, bent back, each ending in a leaf-shaped paddle
  for (const [b, c, s] of [[[0.200, 0.780], [0.420, 0.880], 1], [[0.170, 0.800], [0.330, 0.960], 0.85]]) { strokeQ(K, [0.120, 0.556], b, c, 'rgba(214,56,44,0.95)', 2.6 * s); const [cx, cy] = P(c[0], c[1]); x.save(); x.translate(cx, cy); x.rotate(0.5); x.fillStyle = '#d83a2c'; x.beginPath(); x.moveTo(-4, 0); x.quadraticCurveTo(14 * s, -13 * s, 40 * s, 0); x.quadraticCurveTo(14 * s, 13 * s, -4, 0); x.fill(); x.strokeStyle = 'rgba(120,20,16,0.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-2, 0); x.lineTo(36 * s, 0); x.stroke(); x.fillStyle = '#ffb49a'; x.beginPath(); x.ellipse(18 * s, 0, 6 * s, 2.6 * s, 0, 0, 7); x.fill(); x.restore(); glow.push([c[0] + 0.014, c[1] + 0.012, 0.005 * s, [255, 110, 80]]); }
  fill(BODY, lin(0.4, 0.39, 0.4, 0.56, [[0, '#6c7884'], [0.25, '#cfd6dc'], [0.55, '#eef0f0'], [0.85, '#c2c9ce'], [1, '#7c8690']]));
  inside(BODY, () => {
    // bare silver: long soft glints; wavy dark bars slanting down the side; scattered blue spots
    for (let i = 0; i < 40; i++) { const u = 0.14 + rnd() * 0.76, v = 0.42 + (u - 0.14) * 0.08 + rnd() * 0.08, l = 0.03 + rnd() * 0.12; x.strokeStyle = `rgba(255,255,255,${(0.14 + rnd() * 0.3).toFixed(3)})`; x.lineWidth = 1 + rnd() * 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.1)); x.stroke(); }
    for (let i = 0; i < 46; i++) { const u = 0.17 + i * 0.0165 + (rnd() - 0.5) * 0.006, top = edgeAt(BODY, u, -1) + 0.012, bot = edgeAt(BODY, u, 1) - 0.012, len = 0.5 + rnd() * 0.5; x.strokeStyle = `rgba(40,52,66,${(0.3 + rnd() * 0.35).toFixed(3)})`; x.lineWidth = 1.6 + rnd() * 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u + 0.010, top)); x.quadraticCurveTo(...P(u - 0.006 + rnd() * 0.012, (top + bot) / 2), ...P(u + 0.004, top + (bot - top) * len)); x.stroke(); }
    for (let i = 0; i < 60; i++) { const u = 0.15 + rnd() * 0.7, v = edgeAt(BODY, u, -1) + 0.014 + rnd() * 0.08; x.fillStyle = `rgba(70,110,190,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), 2 + rnd() * 3, 1.6 + rnd() * 2, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.140, 0.480], [0.540, 0.492], [0.936, 0.501], 'rgba(60,74,90,0.4)', 1.6);
    // the head: a steep blunt face in pale plates; the gill cover a bright flap with radiating lines
    x.fillStyle = lin(0.04, 0.5, 0.15, 0.5, [[0, 'rgba(96,110,126,0.5)'], [1, 'rgba(96,110,126,0)']]); x.fillRect(0, 0, W * 0.15, H);
    const GILL = [[0.106, 0.420], [0.138, 0.410], [0.152, 0.480], [0.136, 0.552], [0.104, 0.540], [0.114, 0.480]]; path(GILL); x.fillStyle = 'rgba(250,250,250,0.5)'; x.fill(); for (let i = 0; i < 7; i++) strokeQ(K, [0.110, 0.480], [0.126, 0.440 + i * 0.016], [0.146, 0.426 + i * 0.020], 'rgba(70,84,100,0.35)', 1); strokeQ(K, [0.140, 0.412], [0.160, 0.480], [0.138, 0.550], 'rgba(40,52,66,0.7)', 2);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(40,52,66,0.5)'; x.beginPath(); x.arc(...P(0.058 + i * 0.006, 0.470 - i * 0.008), 1.2, 0, 7); x.fill(); } });
  fishEye(K, 0.086, 0.452, 15, '#d6dce0', '#0a0e14', { pupil: 0.5 });
  // the mouth: small, folded out and down like a short tube, a little open
  { const c = K.x; fill([[0.050, 0.500], [0.036, 0.520], [0.040, 0.552], [0.062, 0.548], [0.066, 0.520]], '#b9c2ca'); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.ellipse(...K.P(0.042, 0.540), 5, 7, 0.3, 0, 7); c.fill(); c.restore(); strokeQ(K, [0.050, 0.502], [0.034, 0.520], [0.038, 0.552], 'rgba(60,74,90,0.7)', 1.6); for (let i = 0; i < 4; i++) needle(K, 0.040 + i * 0.004, 0.530, 0.001, 0.008, 0.0008, 'rgba(240,240,236,0.85)'); }
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.25, eye: [0.086, 0.452], scales: [0.1, 0.2, 0.02, 0.03, 0.01], gloss: 0.8, glow });
}
PAINTED[54] = { paint: paintOarfishLegend, swim: 'ribbon', flut: 0.022, rip: [3.2, 30], pec: null };

// (7.18.15) Eleven deep fish that had been missed, each painted alone from the owner's reference PDF (page in each note).
//   Black Cardinalfish (546, Epigonus telescopus; PDF p. 13): a stout dark fish like a perch: violet-black in large
//   loose scales, a blunt head, a very large eye that shines pale in the lamp, a wide mouth, two short back fins, a
//   forked tail
function paintCardinal() {
  const K = canvasKit(546, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.500, 1], [0.070, 0.410], [0.130, 0.330], [0.260, 0.280], [0.440, 0.280], [0.640, 0.340], [0.790, 0.420], [0.850, 0.436, 1], [0.850, 0.530, 1], [0.790, 0.546], [0.640, 0.630], [0.440, 0.690], [0.260, 0.690], [0.140, 0.650], [0.074, 0.580]];
  const RAY = [70, 60, 76];
  rayFin(K, [0.840, 0.440], [0.840, 0.526], [0.985, 0.280], [0.985, 0.700], 20, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.7, col: RAY, web: 0.4, ray: 0.9, free: 0.25 });
  for (let i = 0; i < 7; i++) { const u = 0.360 + i * 0.022; needle(K, u, edgeAt(BODY, u, -1) + 0.008, 0.020, -0.110 + Math.abs(i - 2) * 0.016, 0.0036, 'rgba(70,60,76,0.95)'); }
  rayFin(K, [0.540, 0.306], [0.680, 0.360], [0.580, 0.190], [0.740, 0.320], 11, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.36, ray: 0.9, free: 0.3 });
  rayFin(K, [0.580, 0.650], [0.700, 0.596], [0.620, 0.780], [0.760, 0.640], 10, { len: (k) => 1 - 0.5 * k, w: 1.6, col: RAY, web: 0.36, ray: 0.9, free: 0.3 });
  rayFin(K, [0.400, 0.688], [0.440, 0.684], [0.430, 0.820], [0.520, 0.770], 7, { len: (k) => 1 - 0.3 * k, w: 1.6, col: RAY, web: 0.36, ray: 0.9 });
  fill(BODY, lin(0.4, 0.28, 0.4, 0.69, [[0, '#08060c'], [0.3, '#1e1826'], [0.6, '#2a2232'], [1, '#0c0a10']]));
  inside(BODY, () => {
    for (let r = 0; r < 10; r++) for (let i = 0; i < 24; i++) { const u = 0.27 + i * 0.0245 + (r % 2) * 0.012 + (rnd() - 0.5) * 0.004, v = 0.300 + r * 0.040 + (rnd() - 0.5) * 0.006; if (rnd() < 0.18) continue; const [cx, cy] = P(u, v), b = rnd() * 30 | 0; x.fillStyle = `rgba(${40 + b},${34 + b},${52 + b},${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(cx, cy, 13, 12, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(2,2,4,0.8)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(cx, cy, 13, 12, 0, -1.3, 1.3); x.stroke(); if (rnd() < 0.2) { x.strokeStyle = 'rgba(190,170,226,0.3)'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(cx - 2, cy, 11, 10, 0, 2.1, 4.2); x.stroke(); } }
    for (let i = 0; i < 50; i++) { const u = 0.26 + rnd() * 0.56, v = 0.3 + rnd() * 0.36, r = 8 + rnd() * 22; x.fillStyle = `rgba(2,2,4,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.7, 0, 0, 7); x.fill(); }
    x.fillStyle = lin(0.04, 0.5, 0.26, 0.5, [[0, 'rgba(6,5,10,0.85)'], [0.8, 'rgba(6,5,10,0.6)'], [1, 'rgba(6,5,10,0)']]); x.fillRect(0, 0, W * 0.27, H);
    for (const pts of [[[0.160, 0.540], [0.220, 0.520], [0.240, 0.610], [0.180, 0.640]], [[0.100, 0.560], [0.150, 0.545], [0.166, 0.630], [0.120, 0.626]]]) { path(pts); x.fillStyle = 'rgba(120,110,150,0.24)'; x.fill(); path(pts); x.strokeStyle = 'rgba(2,2,4,0.7)'; x.lineWidth = 1.8; x.stroke(); }
    strokeQ(K, [0.250, 0.290], [0.290, 0.480], [0.250, 0.680], 'rgba(150,136,190,0.36)', 2.2); x.fillStyle = '#000'; x.beginPath(); x.ellipse(...P(0.070, 0.450), 4, 3, 0, 0, 7); x.fill(); });
  fishEye(K, 0.166, 0.430, 44, '#c8c4b4', '#0a0810', { pupil: 0.56 });
  jaws(K, [0.052, 0.506], [0.062, 0.566], [0.160, 0.630], { bend: 0.008, w: 5, lean: 0.001, bone: 'rgba(40,34,52,0.98)', bone2: 'rgba(70,62,86,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.065, 0.006, 0.0009]) });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.55, eye: [0.166, 0.430], scales: [0.3, 0.2, 0.02, 0.04, 0.2], gloss: 0.75 });
}
PAINTED[546] = { paint: paintCardinal, swim: 'tail', pec: [0.290, 0.580, [0.26, 0.22, 0.3]] };

//   Brownsnout Spookfish (448, Dolichopteryx longipes; PDF p. 17: the museum drawing): a slim clear fish with a long flat
//   snout, a barrel eye turned upward with a second small mirror eye on its side looking down, the gut a dark line; the
//   pectoral fins are longer than half the body, a few fine rays streaming back like whiskers; small fins set far back
function paintBrownsnout() {
  const K = canvasKit(448, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.480, 1], [0.090, 0.456], [0.170, 0.420], [0.260, 0.404], [0.500, 0.410], [0.740, 0.430], [0.850, 0.450], [0.880, 0.454, 1], [0.880, 0.516, 1], [0.850, 0.520], [0.740, 0.540], [0.500, 0.556], [0.260, 0.560], [0.170, 0.550], [0.090, 0.516], [0.034, 0.494, 1]];
  const RAY = [200, 196, 180];
  rayFin(K, [0.872, 0.458], [0.872, 0.512], [0.985, 0.340], [0.985, 0.640], 18, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.18 });
  rayFin(K, [0.660, 0.424], [0.760, 0.434], [0.690, 0.310], [0.810, 0.400], 11, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.16 });
  rayFin(K, [0.740, 0.540], [0.840, 0.522], [0.760, 0.640], [0.870, 0.560], 10, { len: (k) => 1 - 0.5 * k, w: 1.3, col: RAY, web: 0.16 });
  for (let i = 0; i < 6; i++) strokeQ(K, [0.290, 0.530 + i * 0.004], [0.480, 0.620 + i * 0.030], [0.740 - i * 0.03, 0.700 + i * 0.045], `rgba(206,202,186,${0.8 - i * 0.08})`, 1.5); /* the long pectoral rays */
  for (let i = 0; i < 4; i++) strokeQ(K, [0.560, 0.552], [0.620 + i * 0.012, 0.660], [0.700 + i * 0.03, 0.760 + i * 0.02], 'rgba(206,202,186,0.6)', 1.2);
  fill(BODY, lin(0.4, 0.40, 0.4, 0.56, [[0, '#6a5e4a'], [0.3, '#b4a88e'], [0.6, '#d0c6ae'], [1, '#8a7e68']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.34)'; x.fillRect(0, 0, W, H); x.restore();
    for (let i = 0; i < 60; i++) { const u = 0.26 + i * 0.0102; x.strokeStyle = `rgba(90,76,56,${(0.12 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.008, 0.41)); x.lineTo(...P(u, 0.482)); x.lineTo(...P(u + 0.008, 0.556)); x.stroke(); }
    strokeQ(K, [0.250, 0.520], [0.480, 0.540], [0.760, 0.522], 'rgba(30,24,18,0.75)', 5.5); strokeQ(K, [0.240, 0.470], [0.560, 0.480], [0.875, 0.484], 'rgba(70,58,44,0.4)', 1.6);
    x.fillStyle = lin(0.02, 0.5, 0.2, 0.5, [[0, 'rgba(110,84,56,0.75)'], [0.8, 'rgba(110,84,56,0.35)'], [1, 'rgba(110,84,56,0)']]); x.fillRect(0, 0, W * 0.2, H); /* the brown snout */
    strokeQ(K, [0.040, 0.484], [0.100, 0.466], [0.180, 0.440], 'rgba(236,226,200,0.35)', 1.6); strokeQ(K, [0.232, 0.410], [0.250, 0.482], [0.232, 0.556], 'rgba(40,32,24,0.6)', 2); });
  { const c = K.x, [cx, cy] = K.P(0.196, 0.452); c.fillStyle = '#16120c'; c.beginPath(); c.moveTo(cx - 20, cy - 8); c.lineTo(cx - 16, cy + 30); c.lineTo(cx + 16, cy + 30); c.lineTo(cx + 20, cy - 8); c.closePath(); c.fill(); const l = c.createRadialGradient(cx - 5, cy - 12, 1, cx, cy - 8, 20); l.addColorStop(0, '#f0f6dc'); l.addColorStop(0.5, '#a4c08a'); l.addColorStop(1, '#3a5a34'); c.fillStyle = l; c.beginPath(); c.ellipse(cx, cy - 8, 20, 11, 0, 0, 7); c.fill(); c.fillStyle = '#081006'; c.beginPath(); c.ellipse(cx + 1, cy - 7, 10, 5, 0, 0, 7); c.fill(); c.fillStyle = '#0c0a08'; c.beginPath(); c.ellipse(cx + 20, cy + 22, 9, 8, 0, 0, 7); c.fill(); c.fillStyle = '#c9d6dc'; c.beginPath(); c.ellipse(cx + 21, cy + 24, 5, 4.4, 0, 0, 7); c.fill(); }
  jaws(K, [0.032, 0.482], [0.036, 0.494], [0.090, 0.506], { bend: 0.001, w: 2.4, lean: 0.0006, bone: 'rgba(96,74,50,0.97)', bone2: 'rgba(130,106,76,0.97)', teeth: [...Array(6)].map((_, i) => [i % 2, 0.1 + i * 0.14, 0.004, 0.0007]) });
  return relief(K.c, BODY, { zmax: 0.032, zedge: 0.006, thick: 0.7, scales: [0.2, 0.2, 0.02, 0.03, 0.02], gloss: 0.8 });
}
PAINTED[448] = { paint: paintBrownsnout, swim: 'tail', pec: null };

//   Crestfish (482, Lophotus lacepede; PDF p. 20: two landed): a long silver blade like the dealfish, but its head is its
//   own: the forehead juts forward past the mouth as a blunt keel, and from it rises a crest of long red rays; a red fin
//   runs the whole back; the body bare silver, smudged; it carries an ink sac and can cloud the water like a squid (a
//   dark vent near the tail)
function paintCrestfish() {
  const K = canvasKit(482, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.420, 1], [0.090, 0.380], [0.160, 0.376], [0.340, 0.396], [0.600, 0.436], [0.840, 0.480], [0.940, 0.500, 1], [0.940, 0.516, 1], [0.840, 0.530], [0.600, 0.556], [0.340, 0.580], [0.180, 0.590], [0.110, 0.580], [0.080, 0.540], [0.056, 0.470]];
  const RED = [200, 56, 44];
  rayFin(K, [0.934, 0.502], [0.934, 0.514], [0.992, 0.440], [0.992, 0.580], 8, { len: () => 1, w: 1.4, col: RED, web: 0.4, ray: 0.9 });
  for (let i = 0; i < 9; i++) { const u0 = 0.060 + i * 0.010; strokeQ(K, [u0, 0.416 - i * 0.004], [u0 + 0.01 + i * 0.012, 0.230 + i * 0.012], [u0 + 0.10 + i * 0.036, 0.090 + i * 0.026], `rgba(206,60,48,${0.95 - i * 0.04})`, 2.6 - i * 0.14); }
  fringe(K, [[0.150, 0.378], [0.340, 0.398], [0.600, 0.438], [0.840, 0.482], [0.936, 0.501]], (k) => 0.085 * (1 - k * 0.8), { col: RED, n: 250, a: 0.85, web: 0.4, lean: 0.010 });
  fill(BODY, lin(0.4, 0.38, 0.4, 0.59, [[0, '#6a7680'], [0.25, '#c6ced4'], [0.55, '#eceeee'], [0.85, '#bcc4ca'], [1, '#78828c']]));
  inside(BODY, () => {
    for (let i = 0; i < 40; i++) { const u = 0.12 + rnd() * 0.78, v = 0.40 + (u - 0.12) * 0.10 + rnd() * 0.10, l = 0.03 + rnd() * 0.12; x.strokeStyle = rnd() < 0.5 ? `rgba(255,255,255,${(0.14 + rnd() * 0.3).toFixed(3)})` : `rgba(50,60,72,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1 + rnd() * 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + l, v + l * 0.12)); x.stroke(); }
    for (let i = 0; i < 26; i++) { const u = 0.16 + rnd() * 0.7, v = 0.42 + rnd() * 0.12, r = 5 + rnd() * 14; x.fillStyle = `rgba(40,50,62,${(0.06 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.7, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.150, 0.480], [0.560, 0.500], [0.936, 0.508], 'rgba(50,60,72,0.4)', 1.6);
    x.fillStyle = 'rgba(14,12,16,0.75)'; x.beginPath(); x.ellipse(...P(0.860, 0.522), 7, 3.4, 0, 0, 7); x.fill(); /* the ink vent */
    const GILL = [[0.116, 0.420], [0.150, 0.412], [0.166, 0.490], [0.150, 0.570], [0.118, 0.560], [0.126, 0.490]]; path(GILL); x.fillStyle = 'rgba(250,250,250,0.45)'; x.fill(); strokeQ(K, [0.152, 0.414], [0.174, 0.490], [0.152, 0.568], 'rgba(40,50,62,0.7)', 2);
    x.fillStyle = lin(0.04, 0.5, 0.11, 0.5, [[0, 'rgba(80,90,104,0.6)'], [1, 'rgba(80,90,104,0)']]); x.fillRect(0, 0, W * 0.11, H); });
  fishEye(K, 0.104, 0.450, 19, '#d8dcdc', '#0a0e12', { pupil: 0.5 });
  jaws(K, [0.078, 0.530], [0.080, 0.550], [0.118, 0.566], { bend: 0.002, w: 3, lean: 0.001, bone: 'rgba(110,120,130,0.97)', bone2: 'rgba(170,178,186,0.97)', teeth: [...Array(6)].map((_, i) => [i % 2, 0.1 + i * 0.14, 0.005, 0.0008]) });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.22, eye: [0.104, 0.450], scaleK: 0.2, gloss: 0.8 });
}
PAINTED[482] = { paint: paintCrestfish, swim: 'ribbon', flut: 0.022, rip: [3.2, 30], pec: [0.190, 0.540, [0.8, 0.3, 0.24]] };

//   Sea Toad (454, Chaunax; PDF p. 42: three fresh, one face on): a soft round fish that sits on the bottom on its fins.
//   Rose-red to orange, the skin loose and covered in tiny prickles like felt, with pale yellow spots; a huge up-turned
//   mouth; small eyes high on the head; a lure tucked in a pit on the snout; pectoral fins like stubby arms; it can puff
//   itself up
function paintSeaToad() {
  const K = canvasKit(454, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.080, 0.440, 1], [0.110, 0.330], [0.200, 0.250], [0.340, 0.220], [0.480, 0.260], [0.600, 0.350], [0.720, 0.430], [0.800, 0.450, 1], [0.800, 0.530, 1], [0.720, 0.550], [0.600, 0.640], [0.480, 0.740], [0.340, 0.780], [0.200, 0.750], [0.110, 0.650], [0.076, 0.540, 1]];
  const FIN = [214, 96, 70];
  rayFin(K, [0.790, 0.456], [0.790, 0.526], [0.960, 0.360], [0.960, 0.620], 12, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2.4, col: FIN, web: 0.6, ray: 0.9, free: 0.14 });
  rayFin(K, [0.560, 0.330], [0.680, 0.410], [0.620, 0.240], [0.730, 0.340], 9, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 2.2, col: FIN, web: 0.55, ray: 0.9 });
  rayFin(K, [0.580, 0.660], [0.690, 0.570], [0.640, 0.760], [0.740, 0.650], 7, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 2.2, col: FIN, web: 0.55, ray: 0.9 });
  fill(BODY, rad(0.38, 0.46, 0.4, [[0, '#f08a66'], [0.5, '#d8603f'], [1, '#8a2c1e']]));
  inside(BODY, () => {
    for (let i = 0; i < 5200; i++) { const u = 0.08 + rnd() * 0.72, v = 0.22 + rnd() * 0.56; x.fillStyle = rnd() < 0.5 ? `rgba(120,30,18,${(0.10 + rnd() * 0.2).toFixed(3)})` : `rgba(255,206,170,${(0.08 + rnd() * 0.18).toFixed(3)})`; x.fillRect(u * W, v * H, 1.4, 1.6); } /* the felt of prickles */
    for (let i = 0; i < 46; i++) { const u = 0.14 + rnd() * 0.6, v = 0.26 + rnd() * 0.34, r = 4 + rnd() * 9, n = 7 + (rnd() * 4 | 0), [cx, cy] = P(u, v); x.fillStyle = `rgba(246,214,130,${(0.4 + rnd() * 0.35).toFixed(2)})`; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, rr = r * (0.6 + rnd() * 0.5); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }
    for (let i = 0; i < 12; i++) { const v = 0.40 + i * 0.026, u = 0.3 + rnd() * 0.1; x.strokeStyle = `rgba(110,26,16,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1.2 + rnd() * 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.16, v + 0.03), ...P(u + 0.36, v + (0.49 - v) * 0.5)); x.stroke(); }
    x.fillStyle = lin(0.4, 0.62, 0.4, 0.78, [[0, 'rgba(255,230,214,0)'], [1, 'rgba(255,230,214,0.35)']]); x.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(96,20,12,0.6)'; x.beginPath(); x.arc(...P(0.14 + i * 0.022, 0.360 + Math.sin(i * 0.5) * 0.02), 2.2, 0, 7); x.fill(); } /* the open sense canal along the head */
    { const [cx, cy] = P(0.150, 0.330); x.fillStyle = 'rgba(96,20,12,0.7)'; x.beginPath(); x.ellipse(cx, cy, 13, 9, -0.4, 0, 7); x.fill(); x.fillStyle = '#f4dcc0'; x.beginPath(); x.ellipse(cx + 1, cy, 6, 4.4, -0.4, 0, 7); x.fill(); } /* the lure in its pit */
    strokeQ(K, [0.360, 0.240], [0.400, 0.500], [0.360, 0.770], 'rgba(110,26,16,0.5)', 2.4); });
  /* the arm-like pectoral fin: a fleshy elbowed stalk and a fan of rays, laid over the flank */
  { path([[0.400, 0.560], [0.450, 0.552], [0.492, 0.610], [0.506, 0.650], [0.470, 0.664], [0.430, 0.622]]); x.fillStyle = lin(0.40, 0.56, 0.50, 0.66, [[0, '#d0603f'], [1, '#a23c28']]); x.fill(); path([[0.400, 0.560], [0.450, 0.552], [0.492, 0.610], [0.506, 0.650]]); x.strokeStyle = 'rgba(96,20,12,0.5)'; x.lineWidth = 1.6; x.stroke();
    rayFin(K, [0.464, 0.664], [0.510, 0.644], [0.500, 0.800], [0.640, 0.700], 11, { len: (k) => 0.8 + 0.2 * Math.sin(k * 3.14), w: 2.4, col: [226, 110, 82], web: 0.6, ray: 0.9, free: 0.14 }); }
  fishEye(K, 0.250, 0.320, 16, '#7a6a52', '#1a0a06', { pupil: 0.56 });
  jaws(K, [0.086, 0.420], [0.080, 0.560], [0.250, 0.640], { bend: 0.030, w: 9, lean: 0.004, bone: 'rgba(190,80,56,0.98)', bone2: 'rgba(214,104,76,0.98)', teeth: [...Array(26)].map((_, i) => [i % 2, 0.05 + i * 0.036, 0.010, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.100, zedge: 0.010, thick: 0.95, eye: [0.250, 0.320], scaleK: 0, gloss: 0.5 });
}
PAINTED[454] = { paint: paintSeaToad, swim: 'row', pec: null };

//   Pacific Hagfish (111, Eptatretus stoutii; PDF p. 36: one on the mud, one blue-grey, one coiled): a jawless eel of
//   loose skin, purple-brown to slate, with no eye to see (a pale patch); a ring of six short feelers round the nostril
//   and mouth; a row of gill pores and then slime pores low along the whole flank, each a pale dot; a flat paddle tail
function paintHagfish() {
  const K = canvasKit(111, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500], [0.050, 0.450], [0.100, 0.420], [0.220, 0.410], [0.560, 0.416], [0.860, 0.430], [0.950, 0.450], [0.985, 0.500], [0.950, 0.560], [0.860, 0.580], [0.560, 0.596], [0.220, 0.604], [0.100, 0.590], [0.050, 0.550]];
  for (let i = 0; i < 6; i++) { const a = 2.3 + i * 0.34; strokeQ(K, [0.046, 0.500 + (i - 2.5) * 0.012], [0.046 + Math.cos(a) * 0.018, 0.500 + Math.sin(a) * 0.05], [0.046 + Math.cos(a) * 0.034, 0.500 + Math.sin(a) * 0.10], 'rgba(214,190,196,0.9)', 2.6); }
  fringe(K, [[0.800, 0.428], [0.950, 0.451], [0.982, 0.498]], () => 0.034, { col: [120, 96, 110], n: 60, a: 0.7, web: 0.45, lean: 0.010 });
  fringe(K, [[0.700, 0.590], [0.950, 0.559], [0.982, 0.502]], () => -0.034, { col: [120, 96, 110], n: 80, a: 0.7, web: 0.45, lean: 0.010 });
  fill(BODY, lin(0.4, 0.41, 0.4, 0.60, [[0, '#3c2c38'], [0.3, '#7a6072'], [0.6, '#94788a'], [1, '#4a3846']]));
  inside(BODY, () => {
    for (let i = 0; i < 90; i++) { const u = 0.05 + rnd() * 0.92, v = 0.42 + rnd() * 0.17, r = 6 + rnd() * 22; x.fillStyle = rnd() < 0.5 ? `rgba(30,18,28,${(0.04 + rnd() * 0.10).toFixed(3)})` : `rgba(236,214,226,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.8, r * 0.6, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 22; i++) { const v = 0.43 + i * 0.007, u = 0.1 + rnd() * 0.4; x.strokeStyle = `rgba(40,24,36,${(0.08 + rnd() * 0.12).toFixed(3)})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.2, v + (rnd() - 0.5) * 0.02), ...P(u + 0.44, v + 0.006)); x.stroke(); }
    for (let i = 0; i < 12; i++) { const [cx, cy] = P(0.150 + i * 0.016, 0.560); x.fillStyle = 'rgba(20,10,18,0.8)'; x.beginPath(); x.ellipse(cx, cy, 2.6, 3.4, 0, 0, 7); x.fill(); } /* the gill pores */
    for (let i = 0; i < 46; i++) { const u = 0.360 + i * 0.0128, v = 0.566 + Math.sin(i * 0.7) * 0.004 - Math.max(0, u - 0.85) * 0.2, [cx, cy] = P(u, v); x.fillStyle = 'rgba(30,18,28,0.5)'; x.beginPath(); x.arc(cx, cy, 2.8, 0, 7); x.fill(); x.fillStyle = 'rgba(244,236,240,0.85)'; x.beginPath(); x.arc(cx, cy, 1.5, 0, 7); x.fill(); }
    x.fillStyle = rad(0.100, 0.470, 0.020, [[0, 'rgba(236,220,228,0.55)'], [1, 'rgba(236,220,228,0)']]); x.fillRect(0, 0, W, H);
    x.fillStyle = '#180c14'; x.beginPath(); x.ellipse(...P(0.050, 0.484), 4.4, 3, 0, 0, 7); x.fill(); strokeQ(K, [0.046, 0.520], [0.060, 0.534], [0.078, 0.530], 'rgba(24,12,20,0.9)', 3); });
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.008, thick: 0.9, scaleK: 0, gloss: 0.7 });
}
PAINTED[111] = { paint: paintHagfish, swim: 'eel', pec: null };

//   Pacific Viperfish (319, Chauliodus macouni; PDF p. 37): its own animal beside Sloane's: black-brown, shorter and
//   stouter, the hide in six-sided cells under a film of jelly; the lower fangs pass outside the head and reach above
//   the eye; the first back ray a long whip set just behind the head; two rows of small organs low on the flank
function paintViperPacific() {
  const K = canvasKit(319, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.060, 0.470, 1], [0.090, 0.390], [0.150, 0.350], [0.260, 0.350], [0.480, 0.380], [0.700, 0.430], [0.850, 0.468], [0.890, 0.474, 1], [0.890, 0.530, 1], [0.850, 0.536], [0.700, 0.570], [0.480, 0.620], [0.260, 0.650], [0.170, 0.650], [0.120, 0.620], [0.080, 0.560, 1]];
  const RAY = [90, 84, 78];
  rayFin(K, [0.882, 0.478], [0.882, 0.526], [0.985, 0.380], [0.985, 0.630], 16, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.2, free: 0.2 });
  strokeQ(K, [0.262, 0.352], [0.300, 0.150], [0.470, 0.110], 'rgba(120,112,104,0.9)', 2); /* the whip ray */
  rayFin(K, [0.270, 0.352], [0.330, 0.358], [0.300, 0.250], [0.370, 0.330], 6, { len: (k) => 1 - 0.5 * k, w: 1.3, col: RAY, web: 0.2 });
  rayFin(K, [0.760, 0.446], [0.810, 0.458], [0.780, 0.400], [0.830, 0.440], 5, { len: () => 1, w: 1.2, col: RAY, web: 0.3 });
  rayFin(K, [0.720, 0.566], [0.840, 0.538], [0.740, 0.650], [0.860, 0.560], 10, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.2 });
  rayFin(K, [0.470, 0.622], [0.500, 0.616], [0.500, 0.740], [0.570, 0.700], 6, { len: (k) => 1 - 0.3 * k, w: 1.3, col: RAY, web: 0.2 });
  fill(BODY, lin(0.4, 0.35, 0.4, 0.65, [[0, '#0a0908'], [0.3, '#2a2420'], [0.6, '#3a322c'], [1, '#100e0c']]));
  inside(BODY, () => {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 30; i++) { const u = 0.24 + i * 0.022 + (r % 2) * 0.011, v = 0.375 + r * 0.046 + (u - 0.24) * (0.11 - r * 0.036), [cx, cy] = P(u, v), b = rnd() * 22 | 0; x.fillStyle = `rgba(${58 + b},${50 + b},${44 + b},${(0.2 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.52; k ? x.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12) : x.moveTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(4,3,3,0.75)'; x.lineWidth = 1.4; x.stroke(); }
    x.fillStyle = lin(0.05, 0.5, 0.25, 0.5, [[0, 'rgba(8,7,6,0.85)'], [0.8, 'rgba(8,7,6,0.55)'], [1, 'rgba(8,7,6,0)']]); x.fillRect(0, 0, W * 0.26, H);
    for (let i = 0; i < 7; i++) strokeQ(K, [0.150 + i * 0.010, 0.400], [0.185 + i * 0.010, 0.500], [0.160 + i * 0.012, 0.630], 'rgba(96,86,78,0.35)', 1.4);
    for (let row = 0; row < 2; row++) { let u = 0.19; while (u < 0.86) { const v = (row ? 0.600 : 0.635) - Math.max(0, u - 0.26) * (row ? 0.115 : 0.165), r = 0.0022 + rnd() * 0.0008, [cx, cy] = P(u, v); x.fillStyle = '#030303'; x.beginPath(); x.arc(cx, cy, r * W * 1.7, 0, 7); x.fill(); x.fillStyle = '#a8b6c4'; x.beginPath(); x.arc(cx, cy + 1, r * W * 0.8, 0, 7); x.fill(); glow.push([u, v, r * 0.8, [140, 180, 220]]); u += 0.017 + rnd() * 0.012 + (rnd() < 0.14 ? 0.024 : 0); } }
    for (let i = 0; i < 14; i++) { const u = 0.3 + rnd() * 0.5; strokeQ(K, [u, 0.39 + (u - 0.3) * 0.1], [u + 0.04, 0.385 + (u - 0.3) * 0.1], [u + 0.08, 0.398 + (u - 0.3) * 0.1], 'rgba(200,196,186,0.16)', 1); } });
  fishEye(K, 0.132, 0.420, 15, '#9aa2a4', '#040404', { pupil: 0.6 });
  jaws(K, [0.062, 0.474], [0.092, 0.580], [0.190, 0.640], { bend: 0.016, w: 4, lean: 0.002, bone: 'rgba(60,52,46,0.98)', bone2: 'rgba(80,70,62,0.98)', teeth: [[0, 0.10, 0.050, 0.002], [0, 0.26, 0.070, 0.0022], [0, 0.44, 0.028, 0.0014], [0, 0.6, 0.016, 0.001], [0, 0.76, 0.012, 0.001], [1, 0.30, 0.034, 0.0014], [1, 0.52, 0.022, 0.0012], [1, 0.72, 0.014, 0.001]] });
  needle(K, 0.094, 0.578, -0.012, -0.200, 0.0040, 'rgba(232,230,216,0.95)'); needle(K, 0.108, 0.596, 0.000, -0.170, 0.0034, 'rgba(226,224,210,0.95)'); /* the two fangs outside the head */
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.5, eye: [0.132, 0.420], scaleK: 0.3, gloss: 0.85, glow });
}
PAINTED[319] = { paint: paintViperPacific, swim: 'tail', pec: [0.215, 0.610, [0.36, 0.33, 0.3]] };

//   Scaly Dragonfish (321, Stomias; PDF p. 42): a slim dark ribbon with a small blunt head; the body in rows of large
//   six-sided cells that shine green-bronze like oiled metal; one long chin thread ending in a pale bulb with small
//   branches; dorsal and anal fins set opposite each other right at the tail; a paired row of organs under the belly
function paintScalyDragon() {
  const K = canvasKit(321, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.490, 1], [0.074, 0.440], [0.120, 0.420], [0.300, 0.424], [0.600, 0.440], [0.840, 0.470], [0.900, 0.480, 1], [0.900, 0.520, 1], [0.840, 0.530], [0.600, 0.560], [0.300, 0.580], [0.130, 0.580], [0.084, 0.560], [0.056, 0.526, 1]];
  const RAY = [110, 116, 100];
  rayFin(K, [0.894, 0.484], [0.894, 0.516], [0.985, 0.410], [0.985, 0.590], 14, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.3, col: RAY, web: 0.2, free: 0.2 });
  rayFin(K, [0.770, 0.460], [0.870, 0.476], [0.800, 0.360], [0.890, 0.450], 12, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.18 });
  rayFin(K, [0.770, 0.540], [0.870, 0.524], [0.800, 0.640], [0.890, 0.550], 12, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.18 });
  rayFin(K, [0.560, 0.564], [0.585, 0.562], [0.600, 0.670], [0.650, 0.640], 5, { len: () => 1, w: 1.2, col: RAY, web: 0.18 });
  strokeQ(K, [0.070, 0.540], [0.060, 0.680], [0.130, 0.790], 'rgba(96,100,88,0.9)', 1.8);
  { const [cx, cy] = P(0.130, 0.790); x.fillStyle = '#e4ecd6'; x.beginPath(); x.ellipse(cx, cy, 7, 5, 0.6, 0, 7); x.fill(); for (let i = 0; i < 3; i++) strokeQ(K, [0.132, 0.796], [0.150 + i * 0.008, 0.820], [0.160 + i * 0.012, 0.850 - i * 0.02], 'rgba(214,224,200,0.8)', 1.1); glow.push([0.130, 0.790, 0.006, [200, 236, 200]]); }
  fill(BODY, lin(0.4, 0.42, 0.4, 0.58, [[0, '#0a0c0a'], [0.3, '#2a3228'], [0.6, '#3a4234'], [1, '#0e100e']]));
  inside(BODY, () => {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 44; i++) { const u = 0.13 + i * 0.0176 + (r % 2) * 0.0088, v = 0.436 + r * 0.026 + (u - 0.13) * (0.05 - r * 0.02), [cx, cy] = P(u, v), b = rnd(); x.fillStyle = b < 0.3 ? `rgba(150,170,120,${(0.2 + rnd() * 0.3).toFixed(2)})` : b < 0.5 ? `rgba(176,140,90,${(0.14 + rnd() * 0.24).toFixed(2)})` : `rgba(60,70,56,${(0.2 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047; k ? x.lineTo(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 7) : x.moveTo(cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 7); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(4,5,4,0.8)'; x.lineWidth = 1.2; x.stroke(); }
    x.fillStyle = lin(0.04, 0.5, 0.13, 0.5, [[0, 'rgba(6,7,6,0.9)'], [0.7, 'rgba(6,7,6,0.6)'], [1, 'rgba(6,7,6,0)']]); x.fillRect(0, 0, W * 0.14, H);
    strokeQ(K, [0.118, 0.426], [0.136, 0.500], [0.118, 0.576], 'rgba(150,160,130,0.35)', 1.6);
    for (let row = 0; row < 2; row++) { let u = 0.13; while (u < 0.88) { const v = (row ? 0.548 : 0.570) - Math.max(0, u - 0.3) * (row ? 0.058 : 0.085), [cx, cy] = P(u, v); x.fillStyle = '#020302'; x.beginPath(); x.arc(cx, cy, 3.2, 0, 7); x.fill(); x.fillStyle = '#b4c8c4'; x.beginPath(); x.arc(cx, cy + 0.6, 1.5, 0, 7); x.fill(); glow.push([u, v, 0.0018, [150, 200, 210]]); u += 0.0125 + rnd() * 0.006 + (rnd() < 0.1 ? 0.016 : 0); } }
    { const [cx, cy] = P(0.112, 0.520); x.fillStyle = '#020302'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); x.fillStyle = '#d4e4d8'; x.beginPath(); x.arc(cx, cy, 2.6, 0, 7); x.fill(); glow.push([0.112, 0.520, 0.003, [190, 230, 220]]); } });
  fishEye(K, 0.086, 0.468, 10, '#a4aaa0', '#030403', { pupil: 0.6 });
  jaws(K, [0.051, 0.494], [0.058, 0.530], [0.124, 0.552], { bend: 0.004, w: 3, lean: 0.001, bone: 'rgba(60,66,56,0.98)', bone2: 'rgba(84,90,76,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.06 + i * 0.076, i < 4 ? 0.018 : 0.009, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.6, eye: [0.086, 0.468], scaleK: 0.3, gloss: 0.9, glow });
}
PAINTED[321] = { paint: paintScalyDragon, swim: 'eel', pec: [0.150, 0.570, [0.4, 0.44, 0.36]] };

//   Pacific Blackdragon (322, Idiacanthus antrostomus; PDF p. 35: the female): a long black whip of a fish with no
//   scales, velvet skin that swallows light; a small head with long hooked fangs that stand outside the shut mouth; a
//   chin thread with a leaf-shaped tip; a very low back fin running most of the body, each ray with a short spur at its
//   root; fine points of light scattered small along the belly
function paintBlackdragon() {
  const K = canvasKit(322, 1024, 384), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.490, 1], [0.060, 0.446], [0.100, 0.430], [0.240, 0.440], [0.560, 0.456], [0.860, 0.482], [0.930, 0.492, 1], [0.930, 0.512, 1], [0.860, 0.522], [0.560, 0.546], [0.240, 0.566], [0.110, 0.570], [0.070, 0.556], [0.044, 0.526, 1]];
  rayFin(K, [0.926, 0.494], [0.926, 0.510], [0.990, 0.440], [0.990, 0.566], 10, { len: (k) => 0.6 + 0.4 * Math.abs(k - 0.5) * 2, w: 1.2, col: [70, 66, 70], web: 0.2 });
  fringe(K, [[0.330, 0.444], [0.560, 0.457], [0.860, 0.483], [0.926, 0.493]], () => 0.036, { col: [84, 78, 84], n: 150, a: 0.8, web: 0.14, lean: 0.012 });
  fringe(K, [[0.560, 0.545], [0.860, 0.521], [0.926, 0.509]], () => -0.036, { col: [84, 78, 84], n: 96, a: 0.8, web: 0.14, lean: 0.012 });
  for (let i = 0; i < 40; i++) { const u = 0.335 + i * 0.0148; needle(K, u, 0.447 + (u - 0.33) * 0.078, -0.004, -0.014, 0.0014, 'rgba(120,112,118,0.9)'); } /* the spurs */
  strokeQ(K, [0.064, 0.552], [0.050, 0.700], [0.110, 0.800], 'rgba(70,64,70,0.9)', 1.6);
  { const [cx, cy] = P(0.112, 0.806); x.fillStyle = '#d8dcec'; x.beginPath(); x.ellipse(cx, cy, 9, 4, 0.9, 0, 7); x.fill(); glow.push([0.112, 0.806, 0.006, [200, 210, 250]]); }
  fill(BODY, lin(0.4, 0.43, 0.4, 0.57, [[0, '#030303'], [0.4, '#141216'], [0.65, '#1c1a20'], [1, '#050506']]));
  inside(BODY, () => {
    for (let i = 0; i < 2400; i++) { const u = 0.05 + rnd() * 0.88, v = 0.43 + rnd() * 0.14; x.fillStyle = `rgba(90,84,100,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.fillRect(u * W, v * H, 1.2, 1.2); }
    for (let i = 0; i < 60; i++) { const u = 0.12 + i * 0.0135; x.strokeStyle = 'rgba(60,56,66,0.18)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.006, 0.44)); x.lineTo(...P(u, 0.5)); x.lineTo(...P(u + 0.006, 0.565)); x.stroke(); }
    let u = 0.11; while (u < 0.9) { const v = 0.556 - Math.max(0, u - 0.24) * 0.066 + (rnd() - 0.5) * 0.004, [cx, cy] = P(u, v); x.fillStyle = '#c8cce4'; x.beginPath(); x.arc(cx, cy, 1.3 + rnd() * 0.8, 0, 7); x.fill(); glow.push([u, v, 0.0016, [170, 180, 240]]); u += 0.010 + rnd() * 0.010 + (rnd() < 0.12 ? 0.02 : 0); }
    { const [cx, cy] = P(0.100, 0.500); x.fillStyle = '#e8d8e0'; x.beginPath(); x.ellipse(cx, cy, 4.4, 3, 0, 0, 7); x.fill(); glow.push([0.100, 0.500, 0.0034, [240, 200, 220]]); }
    strokeQ(K, [0.100, 0.434], [0.116, 0.500], [0.100, 0.566], 'rgba(110,104,120,0.4)', 1.4); });
  fishEye(K, 0.076, 0.470, 8.5, '#8c90a0', '#020203', { pupil: 0.62 });
  jaws(K, [0.041, 0.494], [0.050, 0.530], [0.112, 0.548], { bend: 0.004, w: 2.8, lean: 0.001, bone: 'rgba(40,38,44,0.98)', bone2: 'rgba(60,56,66,0.98)', teeth: [[0, 0.10, 0.034, 0.0013], [0, 0.30, 0.026, 0.0012], [0, 0.52, 0.016, 0.001], [0, 0.74, 0.012, 0.001], [1, 0.08, 0.040, 0.0013], [1, 0.26, 0.030, 0.0012], [1, 0.46, 0.018, 0.001], [1, 0.68, 0.012, 0.001]] });
  return relief(K.c, BODY, { zmax: 0.026, zedge: 0.006, thick: 0.7, eye: [0.076, 0.470], scaleK: 0, gloss: 0.35, glow });
}
PAINTED[322] = { paint: paintBlackdragon, swim: 'eel', pec: null };

//   Longfin Dragonfish (527, Tactostoma macropus; PDF p. 33): long and slim, black above and bright silver-white below
//   where the skin has rubbed (as they come up), no scales; a big mouth with the jaws curving up at the tip; pelvic
//   fins of long free rays set high on the flank far back; a close double row of violet organs the whole belly long
function paintLongfinDragon() {
  const K = canvasKit(527, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.470, 1], [0.064, 0.430], [0.120, 0.416], [0.300, 0.424], [0.600, 0.444], [0.850, 0.476], [0.910, 0.486, 1], [0.910, 0.520, 1], [0.850, 0.530], [0.600, 0.564], [0.300, 0.586], [0.130, 0.586], [0.080, 0.566], [0.048, 0.524, 1]];
  const RAY = [150, 150, 160];
  rayFin(K, [0.904, 0.490], [0.904, 0.516], [0.988, 0.410], [0.988, 0.600], 14, { len: (k) => 0.55 + 0.45 * Math.abs(k - 0.5) * 2, w: 1.3, col: RAY, web: 0.18, free: 0.2 });
  rayFin(K, [0.760, 0.462], [0.880, 0.480], [0.790, 0.370], [0.900, 0.456], 14, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.16 });
  rayFin(K, [0.740, 0.546], [0.880, 0.524], [0.770, 0.640], [0.900, 0.548], 16, { len: (k) => 1 - 0.6 * k, w: 1.3, col: RAY, web: 0.16 });
  for (let i = 0; i < 8; i++) strokeQ(K, [0.620 + i * 0.004, 0.520], [0.700 + i * 0.006, 0.640 + i * 0.016], [0.800 - i * 0.012, 0.760 + i * 0.020], `rgba(170,170,184,${0.85 - i * 0.07})`, 1.5); /* the long pelvic rays, set on the flank */
  fill(BODY, lin(0.4, 0.416, 0.4, 0.586, [[0, '#050506'], [0.36, '#1a1a20'], [0.5, '#8a8e9a'], [0.7, '#e0e2e8'], [1, '#a0a4b0']]));
  inside(BODY, () => {
    for (let i = 0; i < 70; i++) { const u = 0.1 + rnd() * 0.8, v = 0.48 + rnd() * 0.08 - (u - 0.1) * 0.02, r = 5 + rnd() * 18; x.fillStyle = rnd() < 0.55 ? `rgba(10,10,14,${(0.2 + rnd() * 0.4).toFixed(2)})` : `rgba(250,250,255,${(0.14 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * 2, r * 0.5, 0.05, 0, 7); x.fill(); } /* the black skin rubbed away in strips */
    for (let i = 0; i < 64; i++) { const u = 0.13 + i * 0.012; x.strokeStyle = 'rgba(30,30,40,0.2)'; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u + 0.007, 0.42)); x.lineTo(...P(u, 0.5)); x.lineTo(...P(u + 0.007, 0.585)); x.stroke(); }
    x.fillStyle = lin(0.03, 0.5, 0.14, 0.5, [[0, 'rgba(6,6,8,0.92)'], [0.7, 'rgba(6,6,8,0.7)'], [1, 'rgba(6,6,8,0)']]); x.fillRect(0, 0, W * 0.15, H);
    for (let row = 0; row < 2; row++) { let u = 0.12; while (u < 0.9) { const v = (row ? 0.556 : 0.574) - Math.max(0, u - 0.3) * (row ? 0.064 : 0.086), [cx, cy] = P(u, v); x.fillStyle = '#08060c'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.fillStyle = '#b8a8dc'; x.beginPath(); x.arc(cx, cy + 0.5, 1.5, 0, 7); x.fill(); glow.push([u, v, 0.0017, [170, 150, 240]]); u += 0.0112 + rnd() * 0.005 + (rnd() < 0.08 ? 0.014 : 0); } }
    { const [cx, cy] = P(0.110, 0.506); x.fillStyle = '#040406'; x.beginPath(); x.ellipse(cx, cy, 6, 4.4, 0, 0, 7); x.fill(); x.fillStyle = '#ecd6dc'; x.beginPath(); x.ellipse(cx, cy, 3.4, 2.4, 0, 0, 7); x.fill(); glow.push([0.110, 0.506, 0.003, [240, 200, 210]]); }
    strokeQ(K, [0.124, 0.420], [0.142, 0.500], [0.124, 0.584], 'rgba(170,170,190,0.4)', 1.5); });
  fishEye(K, 0.084, 0.456, 10, '#a0a4b0', '#030304', { pupil: 0.6 });
  jaws(K, [0.040, 0.462], [0.050, 0.520], [0.138, 0.560], { bend: -0.006, w: 3, lean: 0.001, bone: 'rgba(40,40,48,0.98)', bone2: 'rgba(70,70,82,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.05 + i * 0.066, i < 4 ? 0.020 : 0.010, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.030, zedge: 0.006, thick: 0.6, eye: [0.084, 0.456], scaleK: 0, gloss: 0.8, glow });
}
PAINTED[527] = { paint: paintLongfinDragon, swim: 'eel', pec: null };

//   Pearleye (458, Scopelarchus; PDF p. 38): a small soft fish, pale and half clear with the muscle blocks showing and
//   dark dashes of pigment along the mid line and the fin roots; its eyes are tubes looking up, each with a white spot
//   (the pearl) on its side; a long underslung jaw of fine hooked teeth; a small fatty fin before the forked tail
function paintPearleye() {
  const K = canvasKit(458, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.050, 0.500, 1], [0.076, 0.420], [0.130, 0.376], [0.240, 0.366], [0.460, 0.384], [0.680, 0.430], [0.830, 0.466], [0.868, 0.472, 1], [0.868, 0.536, 1], [0.830, 0.540], [0.680, 0.580], [0.460, 0.626], [0.240, 0.640], [0.140, 0.626], [0.080, 0.580]];
  const RAY = [206, 200, 186];
  rayFin(K, [0.860, 0.476], [0.860, 0.532], [0.985, 0.350], [0.985, 0.660], 18, { len: (k) => 0.5 + 0.5 * Math.abs(k - 0.5) * 2, w: 1.4, col: RAY, web: 0.18, free: 0.2 });
  rayFin(K, [0.400, 0.380], [0.490, 0.392], [0.430, 0.260], [0.540, 0.360], 9, { len: (k) => 1 - 0.5 * k, w: 1.4, col: RAY, web: 0.16 });
  rayFin(K, [0.560, 0.606], [0.760, 0.558], [0.590, 0.730], [0.790, 0.590], 20, { len: (k) => 1 - 0.65 * k, w: 1.3, col: RAY, web: 0.14 });
  rayFin(K, [0.400, 0.632], [0.430, 0.628], [0.440, 0.740], [0.500, 0.700], 7, { len: () => 1, w: 1.3, col: RAY, web: 0.16 });
  path([[0.740, 0.444], [0.760, 0.400], [0.790, 0.410], [0.780, 0.454]]); x.fillStyle = 'rgba(206,200,186,0.5)'; x.fill();
  fill(BODY, lin(0.4, 0.37, 0.4, 0.64, [[0, '#6e6250'], [0.25, '#b8ac94'], [0.6, '#d8cfba'], [1, '#9c907a']]));
  inside(BODY, () => {
    x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(W * 0.2, 0, W, H); x.restore();
    for (let i = 0; i < 48; i++) { const u = 0.21 + i * 0.0135, mid = 0.505; x.strokeStyle = `rgba(110,96,74,${(0.16 + rnd() * 0.14).toFixed(3)})`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...P(u + 0.012, mid - 0.13)); x.lineTo(...P(u, mid)); x.lineTo(...P(u + 0.012, mid + 0.13)); x.stroke(); }
    for (let i = 0; i < 34; i++) { if (rnd() < 0.3) continue; const u = 0.22 + i * 0.019 + rnd() * 0.012, v = 0.502 + (rnd() - 0.5) * 0.012 + Math.sin(i * 0.4) * 0.004, r = 1.4 + rnd() * 2.2; x.fillStyle = `rgba(28,22,16,${(0.4 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1.4 + rnd() * 1.6), r, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 900; i++) { const u = 0.08 + rnd() * 0.78, v = 0.37 + Math.pow(rnd(), 2) * 0.2; x.fillStyle = `rgba(30,24,18,${(0.2 + rnd() * 0.4).toFixed(2)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    path([[0.200, 0.540], [0.300, 0.530], [0.400, 0.560], [0.420, 0.606], [0.300, 0.624], [0.210, 0.616]]); x.fillStyle = 'rgba(16,12,10,0.8)'; x.fill(); /* the gut's dark lining */
    x.fillStyle = lin(0.04, 0.5, 0.2, 0.5, [[0, 'rgba(50,40,30,0.6)'], [0.8, 'rgba(50,40,30,0.3)'], [1, 'rgba(50,40,30,0)']]); x.fillRect(0, 0, W * 0.2, H);
    strokeQ(K, [0.186, 0.390], [0.210, 0.500], [0.186, 0.622], 'rgba(60,48,36,0.6)', 1.8); x.fillStyle = lin(0.80, 0.5, 0.868, 0.5, [[0, 'rgba(8,6,6,0)'], [1, 'rgba(8,6,6,0.7)']]); x.fillRect(W * 0.8, 0, W * 0.07, H); });
  { const c = K.x, [cx, cy] = K.P(0.138, 0.440); c.fillStyle = '#100c0a'; c.beginPath(); c.moveTo(cx - 24, cy - 16); c.lineTo(cx - 18, cy + 30); c.lineTo(cx + 22, cy + 30); c.lineTo(cx + 26, cy - 16); c.closePath(); c.fill(); const l = c.createRadialGradient(cx - 6, cy - 20, 1, cx, cy - 16, 26); l.addColorStop(0, '#f4f4e8'); l.addColorStop(0.5, '#a8b4b0'); l.addColorStop(1, '#3c4646'); c.fillStyle = l; c.beginPath(); c.ellipse(cx + 1, cy - 16, 25, 12, 0, 0, 7); c.fill(); c.fillStyle = '#060606'; c.beginPath(); c.ellipse(cx + 2, cy - 15, 13, 6, 0, 0, 7); c.fill(); c.fillStyle = '#f6f4ec'; c.beginPath(); c.ellipse(cx + 20, cy + 10, 7, 9, 0.2, 0, 7); c.fill(); glow.push([0.158, 0.460, 0.004, [236, 236, 220]]); } /* the tube eye and its pearl */
  jaws(K, [0.052, 0.504], [0.060, 0.548], [0.190, 0.600], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(120,106,84,0.97)', bone2: 'rgba(156,142,116,0.97)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.04 + i * 0.052, i % 2 ? 0.016 : 0.008, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.007, thick: 0.5, scales: [0.2, 0.2, 0.02, 0.03, 0.03], gloss: 0.7, glow });
}
PAINTED[458] = { paint: paintPearleye, swim: 'tail', pec: [0.220, 0.590, [0.8, 0.78, 0.72]] };

//   Pancake Batfish (455, Halieutichthys; PDF p. 37: seen from above on sand, which is how it is painted). (7.19.0) Its
//   picture is its upper side and the renderer lays it down (lie): a round flat disc, tan-grey with a net of dark lines
//   and blunt cone tubercles; the eyes close together near the front; an arm-like pectoral fin at each rear corner of
//   the disc, elbowed, ending in a fan; a short stout tail with a banded fan
function paintPancakeBatfish() {
  const K = canvasKit(455, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.500], [0.090, 0.340], [0.200, 0.200], [0.360, 0.150], [0.500, 0.200], [0.580, 0.320], [0.640, 0.430], [0.740, 0.462], [0.860, 0.474, 1], [0.860, 0.526, 1], [0.740, 0.538], [0.640, 0.570], [0.580, 0.680], [0.500, 0.800], [0.360, 0.850], [0.200, 0.800], [0.090, 0.660]];
  const FIN = [176, 150, 116];
  rayFin(K, [0.852, 0.478], [0.852, 0.522], [0.975, 0.400], [0.975, 0.600], 11, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2.4, col: FIN, web: 0.6, ray: 0.9, free: 0.1 });
  for (const s of [-1, 1]) { const V = (v) => 0.5 + s * (v - 0.5); /* the two arms */
    path([[0.560, V(0.700)], [0.600, V(0.680)], [0.660, V(0.730)], [0.690, V(0.790)], [0.660, V(0.810)], [0.610, V(0.770)]]); x.fillStyle = '#8f7654'; x.fill();
    rayFin(K, [0.650, V(0.806)], [0.694, V(0.784)], [0.700, V(0.930)], [0.820, V(0.830)], 10, { len: (k) => 0.82 + 0.18 * Math.sin(k * 3.14), w: 2, col: FIN, web: 0.5, ray: 0.9, free: 0.16 }); }
  fill(BODY, rad(0.34, 0.5, 0.36, [[0, '#b8a280'], [0.7, '#a68e6c'], [1, '#7a6448']]));
  inside(BODY, () => {
    x.strokeStyle = 'rgba(60,44,28,0.5)'; x.lineWidth = 2; for (let i = 0; i < 70; i++) { const u = 0.1 + rnd() * 0.66, v = 0.18 + rnd() * 0.64, n = 5 + (rnd() * 3 | 0), r = 14 + rnd() * 18, [cx, cy] = P(u, v); x.beginPath(); for (let k = 0; k <= n; k++) { const a = k / n * 6.283, rr = r * (0.7 + rnd() * 0.5); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.stroke(); } /* the net of dark lines */
    for (let i = 0; i < 2600; i++) { const u = 0.06 + rnd() * 0.8, v = 0.15 + rnd() * 0.7; x.fillStyle = `rgba(60,44,28,${(0.1 + rnd() * 0.2).toFixed(2)})`; x.fillRect(u * W, v * H, 1.5, 1.5); }
    const cone = (u, v, r) => { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(50,36,22,0.55)'; x.beginPath(); x.ellipse(cx + 1.5, cy + 2.5, r * 1.2, r, 0, 0, 7); x.fill(); const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r); g.addColorStop(0, '#f0e2c4'); g.addColorStop(1, '#b09a74'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
    for (let i = 0; i < 170; i++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 0.33; cone(0.34 + Math.cos(a) * q * 0.8, 0.5 + Math.sin(a) * q, 2.6 + rnd() * 3.6); }
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; cone(0.335 + Math.cos(a) * 0.262, 0.5 + Math.sin(a) * 0.335, 4 + rnd() * 2); } /* a rim of larger ones */
    for (let i = 0; i < 9; i++) cone(0.62 + i * 0.026, 0.5 + (rnd() - 0.5) * 0.01, 3.4);
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(70,52,34,0.4)'; x.fillRect(W * (0.70 + i * 0.04), 0, W * 0.016, H); }
    x.fillStyle = 'rgba(40,28,16,0.8)'; x.beginPath(); x.ellipse(...P(0.082, 0.500), 6, 9, 0, 0, 7); x.fill(); /* the pit of its small lure */ });
  for (const v of [0.440, 0.560]) fishEye(K, 0.160, v, 13, '#b89a5c', '#2a1e12', { pupil: 0.5 });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.006, thick: 0.3, scaleK: 0, gloss: 0.4 });
}
PAINTED[455] = { paint: paintPancakeBatfish, swim: 'box', pec: null, lie: 1.12 };

// (7.19.0, owner) The flatfish. Each is painted from above, its eyed side, and the renderer lays it down on its side
// (lie): on the floor it is a low oval seen a little from above; swimming, its wave runs through its flat body, as a
// flatfish's does.
//   European Plaice (65, Pleuronectes platessa; iNaturalist photographs): a smooth oval, olive-brown, scattered with
//   bright orange-red spots that run out onto the fins; both eyes on the right side, close together, a row of bony
//   knobs running back from between them; a small twisted mouth; the long back and belly fins fringe the whole body,
//   widest at the middle; a rounded tail
function paintPlaice() {
  const K = canvasKit(65, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.520, 1], [0.090, 0.430], [0.180, 0.330], [0.330, 0.270], [0.500, 0.290], [0.650, 0.370], [0.760, 0.450], [0.830, 0.470, 1], [0.830, 0.540, 1], [0.760, 0.560], [0.650, 0.640], [0.500, 0.720], [0.330, 0.740], [0.180, 0.690], [0.090, 0.600]];
  const RAY = [150, 124, 84];
  rayFin(K, [0.822, 0.474], [0.822, 0.536], [0.965, 0.380], [0.965, 0.630], 18, { len: (k) => 0.86 + 0.14 * Math.sin(k * 3.14), w: 2, col: RAY, web: 0.6, ray: 0.9, free: 0.08 });
  fringe(K, [[0.130, 0.376], [0.330, 0.272], [0.500, 0.292], [0.650, 0.372], [0.800, 0.462]], (k) => 0.030 + 0.085 * Math.sin(k * 3.14), { col: RAY, n: 150, a: 0.9, web: 0.6, lean: 0.016 });
  fringe(K, [[0.200, 0.698], [0.330, 0.738], [0.500, 0.718], [0.650, 0.638], [0.800, 0.548]], (k) => -(0.030 + 0.085 * Math.sin(k * 3.14)), { col: RAY, n: 130, a: 0.9, web: 0.6, lean: 0.016 });
  for (let i = 0; i < 26; i++) { const k = rnd(), top = rnd() < 0.5, u = 0.2 + k * 0.56, e = edgeAt(BODY, u, top ? -1 : 1), v = e + (top ? -1 : 1) * (0.02 + rnd() * 0.05) * Math.sin(k * 3.14 + 0.2); x.fillStyle = `rgba(226,110,40,${(0.5 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), 5 + rnd() * 4, 4 + rnd() * 3, 0, 0, 7); x.fill(); }
  fill(BODY, rad(0.42, 0.5, 0.42, [[0, '#7c6c48'], [0.6, '#6a5a3a'], [1, '#4c4028']]));
  inside(BODY, () => {
    for (let i = 0; i < 4200; i++) { const u = 0.05 + rnd() * 0.79, v = 0.27 + rnd() * 0.47, b = rnd(); x.fillStyle = b < 0.5 ? `rgba(30,24,12,${(0.08 + rnd() * 0.16).toFixed(3)})` : `rgba(206,190,140,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 60; i++) { const u = 0.1 + rnd() * 0.7, v = 0.3 + rnd() * 0.42, r = 10 + rnd() * 30; x.fillStyle = rnd() < 0.5 ? `rgba(34,28,14,${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(170,150,100,${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 46; i++) { const u = 0.16 + rnd() * 0.62, v = 0.31 + rnd() * 0.40, r = 5 + rnd() * 7, [cx, cy] = P(u, v); x.fillStyle = 'rgba(60,34,10,0.4)'; x.beginPath(); x.ellipse(cx, cy, r * 1.25, r * 1.2, 0, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, r); g.addColorStop(0, '#ff9a3c'); g.addColorStop(0.7, '#e2681e'); g.addColorStop(1, '#b24a14'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r, r * (0.8 + rnd() * 0.3), rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.190, 0.470], [0.260, 0.400], [0.400, 0.470], 'rgba(30,24,12,0.55)', 1.8); strokeQ(K, [0.400, 0.470], [0.620, 0.500], [0.828, 0.504], 'rgba(30,24,12,0.55)', 1.8); /* the lateral line, arched over the pectoral */
    for (let i = 0; i < 6; i++) { const [cx, cy] = P(0.170 + i * 0.018, 0.452 - i * 0.004); x.fillStyle = 'rgba(30,24,12,0.5)'; x.beginPath(); x.arc(cx + 1, cy + 1.6, 5, 0, 7); x.fill(); x.fillStyle = '#b8a67a'; x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); } /* the bony knobs */
    strokeQ(K, [0.176, 0.380], [0.214, 0.500], [0.184, 0.640], 'rgba(30,24,12,0.6)', 2.2); /* the gill cover's edge */
    path([[0.220, 0.520], [0.300, 0.500], [0.330, 0.540], [0.300, 0.580], [0.230, 0.570]]); x.fillStyle = 'rgba(96,80,50,0.9)'; x.fill(); for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(30,24,12,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.224, 0.526 + i * 0.006)); x.lineTo(...P(0.322, 0.512 + i * 0.008)); x.stroke(); } /* the pectoral fin, laid back on the body */ });
  fishEye(K, 0.128, 0.440, 15, '#a89860', '#1c160a', { pupil: 0.5 }); fishEye(K, 0.136, 0.520, 15, '#a89860', '#1c160a', { pupil: 0.5 });
  strokeQ(K, [0.054, 0.512], [0.070, 0.548], [0.096, 0.556], 'rgba(24,18,8,0.9)', 3); strokeQ(K, [0.052, 0.508], [0.074, 0.500], [0.094, 0.512], 'rgba(170,150,104,0.9)', 2.4); /* the small twisted mouth, its lip */
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.25, scales: [0.2, 0.1, 0.012, 0.016, 0.02], scaleK: 0.4, gloss: 0.5 });
}
PAINTED[65] = { paint: paintPlaice, swim: 'flat', pec: null, lie: 1.12 };

// (7.19.1) The other flatfish, each from above from its own photograph (iNaturalist; contact sheets flat1/flat2 in the
// scratchpad's refs/). `flatSkin`: the fine speckle and soft clouds every flatfish's upper side has, in its own colours.
function flatSkin(K, box, dark, light, n) { const { x, P, rnd, W, H } = K, [u0, v0, u1, v1] = box;
  for (let i = 0; i < n; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.08 + rnd() * 0.18).toFixed(3)})` : `rgba(${light},${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
  for (let i = 0; i < n / 70; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0), r = 10 + rnd() * 30; x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(${light},${(0.04 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r, rnd() * 3, 0, 7); x.fill(); } }
const flatEyes = (K, a, b, r, iris, rim) => { fishEye(K, a[0], a[1], r, iris, rim, { pupil: 0.5 }); fishEye(K, b[0], b[1], r, iris, rim, { pupil: 0.5 }); };

//   Atlantic Halibut (63, Hippoglossus hippoglossus; a diver's photograph, close on the head): the giant: long and
//   diamond-shaped, not round; dark olive-brown going to chocolate, with faint pale marbling; a large mouth that opens
//   to below the eye, the lips thick and pale inside; smooth small scales; the lateral line arched high over the
//   pectoral fin; low fins widest at the middle, and a broad tail cut in a shallow crescent
function paintHalibutAtlantic() {
  const K = canvasKit(63, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.090, 0.440], [0.200, 0.360], [0.380, 0.300, 1], [0.560, 0.350], [0.720, 0.430], [0.800, 0.466], [0.840, 0.474, 1], [0.840, 0.536, 1], [0.800, 0.544], [0.720, 0.580], [0.560, 0.660], [0.380, 0.710, 1], [0.200, 0.660], [0.090, 0.590]];
  const RAY = [84, 74, 52];
  path([[0.832, 0.478], [0.900, 0.420], [0.975, 0.350, 1], [0.950, 0.505], [0.975, 0.660, 1], [0.900, 0.590], [0.832, 0.532]]); x.fillStyle = '#3c3424'; x.fill(); rayFin(K, [0.832, 0.480], [0.832, 0.530], [0.972, 0.356], [0.972, 0.654], 22, { len: (k) => 1 - 0.16 * Math.sin(k * 3.14), w: 1.8, col: [120, 106, 76], web: 0.2, ray: 0.9 });
  fringe(K, [[0.150, 0.392], [0.380, 0.302], [0.560, 0.352], [0.720, 0.432], [0.820, 0.470]], (k) => 0.020 + 0.075 * Math.pow(Math.sin(k * 3.14), 1.4), { col: RAY, n: 170, a: 0.95, web: 0.7, lean: 0.018 });
  fringe(K, [[0.220, 0.668], [0.380, 0.708], [0.560, 0.658], [0.720, 0.578], [0.820, 0.540]], (k) => -(0.020 + 0.075 * Math.pow(Math.sin(k * 3.14), 1.4)), { col: RAY, n: 150, a: 0.95, web: 0.7, lean: 0.018 });
  fill(BODY, rad(0.42, 0.5, 0.44, [[0, '#5a4c32'], [0.6, '#463a26'], [1, '#2c2418']]));
  inside(BODY, () => {
    flatSkin(K, [0.04, 0.3, 0.84, 0.71], '18,14,8', '190,170,120', 5200);
    for (let i = 0; i < 90; i++) { const u = 0.12 + rnd() * 0.68, v = 0.34 + rnd() * 0.34, r = 5 + rnd() * 12; x.fillStyle = `rgba(176,160,116,${(0.06 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.4, r, rnd() * 3, 0, 7); x.fill(); } /* the pale marbling */
    for (let r = 0; r < 20; r++) for (let i = 0; i < 60; i++) { const u = 0.2 + i * 0.0105 + (r % 2) * 0.005, v = 0.33 + r * 0.019; x.strokeStyle = 'rgba(16,12,6,0.22)'; x.lineWidth = 0.9; x.beginPath(); x.arc(...P(u, v), 4.6, -1.1, 1.1); x.stroke(); }
    strokeQ(K, [0.200, 0.470], [0.280, 0.380], [0.420, 0.480], 'rgba(14,10,6,0.6)', 2); strokeQ(K, [0.420, 0.480], [0.640, 0.508], [0.838, 0.506], 'rgba(14,10,6,0.6)', 2);
    strokeQ(K, [0.190, 0.380], [0.232, 0.510], [0.196, 0.650], 'rgba(14,10,6,0.65)', 2.4);
    path([[0.240, 0.530], [0.330, 0.500], [0.370, 0.540], [0.330, 0.590], [0.250, 0.580]]); x.fillStyle = 'rgba(70,60,40,0.95)'; x.fill(); for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(14,10,6,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.246, 0.534 + i * 0.005)); x.lineTo(...P(0.360, 0.512 + i * 0.008)); x.stroke(); } });
  flatEyes(K, [0.140, 0.452], [0.152, 0.530], 14, '#b08a3c', '#140e06');
  path([[0.042, 0.516], [0.070, 0.560], [0.120, 0.590], [0.150, 0.580], [0.110, 0.556], [0.070, 0.520]]); x.fillStyle = '#16100a'; x.fill(); strokeQ(K, [0.044, 0.512], [0.080, 0.520], [0.150, 0.576], 'rgba(160,140,110,0.9)', 3.4); strokeQ(K, [0.050, 0.540], [0.090, 0.590], [0.150, 0.590], 'rgba(120,104,80,0.9)', 3); for (let i = 0; i < 9; i++) needle(K, 0.058 + i * 0.010, 0.524 + i * 0.006, 0.001, 0.010, 0.0012, 'rgba(232,226,206,0.95)'); /* the big mouth: the gape, both lips, a row of teeth on the upper */
  return relief(K.c, BODY, { zmax: 0.044, zedge: 0.006, thick: 0.25, scaleK: 0.3, gloss: 0.6 });
}
PAINTED[63] = { paint: paintHalibutAtlantic, swim: 'flat', pec: null, lie: 1.12 };

//   Pacific Halibut (64, Hippoglossus stenolepis; photographed from a camera sled, lying on mud): the same diamond, a
//   little more slender; grey-brown, mottled all over with paler and darker spots like the mud it lies on; the tail a
//   clear crescent, pale at its hind edge; the pectoral fin stands out darker
function paintHalibutPacific() {
  const K = canvasKit(64, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.100, 0.440], [0.220, 0.370], [0.400, 0.320, 1], [0.580, 0.370], [0.730, 0.440], [0.810, 0.470], [0.846, 0.478, 1], [0.846, 0.534, 1], [0.810, 0.542], [0.730, 0.572], [0.580, 0.640], [0.400, 0.690, 1], [0.220, 0.650], [0.100, 0.590]];
  const RAY = [104, 100, 92];
  path([[0.838, 0.482], [0.900, 0.410], [0.980, 0.330, 1], [0.940, 0.505], [0.980, 0.680, 1], [0.900, 0.600], [0.838, 0.530]]); x.fillStyle = '#4c4a46'; x.fill(); rayFin(K, [0.838, 0.484], [0.838, 0.528], [0.976, 0.336], [0.976, 0.674], 24, { len: (k) => 1 - 0.24 * Math.sin(k * 3.14), w: 1.8, col: [150, 146, 134], web: 0.2, ray: 0.9 });
  fringe(K, [[0.160, 0.400], [0.400, 0.322], [0.580, 0.372], [0.730, 0.442], [0.826, 0.474]], (k) => 0.018 + 0.070 * Math.pow(Math.sin(k * 3.14), 1.4), { col: RAY, n: 170, a: 0.95, web: 0.7, lean: 0.018 });
  fringe(K, [[0.230, 0.656], [0.400, 0.688], [0.580, 0.638], [0.730, 0.570], [0.826, 0.538]], (k) => -(0.018 + 0.070 * Math.pow(Math.sin(k * 3.14), 1.4)), { col: RAY, n: 150, a: 0.95, web: 0.7, lean: 0.018 });
  fill(BODY, rad(0.42, 0.5, 0.44, [[0, '#7a766c'], [0.6, '#625e56'], [1, '#42403a']]));
  inside(BODY, () => {
    flatSkin(K, [0.04, 0.32, 0.85, 0.69], '24,22,18', '214,208,190', 5600);
    for (let i = 0; i < 150; i++) { const u = 0.10 + rnd() * 0.72, v = 0.34 + rnd() * 0.33, r = 3 + rnd() * 9, d = rnd() < 0.5; x.fillStyle = d ? `rgba(30,28,24,${(0.14 + rnd() * 0.2).toFixed(3)})` : `rgba(210,204,186,${(0.12 + rnd() * 0.2).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.6), r, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.210, 0.470], [0.290, 0.390], [0.430, 0.482], 'rgba(20,18,14,0.6)', 2); strokeQ(K, [0.430, 0.482], [0.640, 0.508], [0.844, 0.506], 'rgba(20,18,14,0.6)', 2);
    strokeQ(K, [0.196, 0.390], [0.236, 0.510], [0.200, 0.640], 'rgba(20,18,14,0.65)', 2.4);
    path([[0.244, 0.530], [0.340, 0.496], [0.384, 0.536], [0.340, 0.590], [0.254, 0.580]]); x.fillStyle = 'rgba(52,50,46,0.95)'; x.fill(); for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(150,146,134,0.4)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(0.250, 0.534 + i * 0.005)); x.lineTo(...P(0.372, 0.510 + i * 0.008)); x.stroke(); } });
  flatEyes(K, [0.142, 0.456], [0.154, 0.530], 13, '#a89460', '#16140e');
  path([[0.042, 0.516], [0.066, 0.552], [0.110, 0.576], [0.136, 0.566], [0.100, 0.548], [0.068, 0.520]]); x.fillStyle = '#12100c'; x.fill(); strokeQ(K, [0.044, 0.512], [0.076, 0.518], [0.136, 0.562], 'rgba(170,164,148,0.9)', 3.2); strokeQ(K, [0.050, 0.538], [0.086, 0.578], [0.136, 0.574], 'rgba(130,126,114,0.9)', 2.8);
  return relief(K.c, BODY, { zmax: 0.042, zedge: 0.006, thick: 0.25, scaleK: 0.3, gloss: 0.55 });
}
PAINTED[64] = { paint: paintHalibutPacific, swim: 'flat', pec: null, lie: 1.12 };

//   Turbot (66, Scophthalmus maximus; photographed on sand at night): nearly round, a broad diamond as wide as long; no
//   scales: the skin sandy grey-brown peppered with dark brown specks of every size, and set with blunt bony knobs; the
//   speckle runs out over the fins and the tail; a wide upturned mouth; eyes small and well apart
function paintTurbot() {
  const K = canvasKit(66, 1024, 832), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.520, 1], [0.090, 0.420], [0.200, 0.290], [0.380, 0.210, 1], [0.540, 0.270], [0.680, 0.390], [0.770, 0.460], [0.810, 0.470, 1], [0.810, 0.540, 1], [0.770, 0.550], [0.680, 0.620], [0.540, 0.740], [0.380, 0.800, 1], [0.200, 0.720], [0.090, 0.610]];
  const RAY = [150, 132, 100];
  rayFin(K, [0.802, 0.474], [0.802, 0.536], [0.960, 0.390], [0.960, 0.620], 16, { len: (k) => 0.88 + 0.12 * Math.sin(k * 3.14), w: 2.2, col: RAY, web: 0.75, ray: 0.9, free: 0.06 });
  fringe(K, [[0.100, 0.404], [0.200, 0.292], [0.380, 0.212], [0.540, 0.272], [0.680, 0.392], [0.790, 0.464]], (k) => 0.030 + 0.070 * Math.sin(k * 3.14), { col: RAY, n: 190, a: 0.95, web: 0.8, lean: 0.016 });
  fringe(K, [[0.200, 0.722], [0.380, 0.798], [0.540, 0.738], [0.680, 0.618], [0.790, 0.546]], (k) => -(0.030 + 0.070 * Math.sin(k * 3.14)), { col: RAY, n: 160, a: 0.95, web: 0.8, lean: 0.016 });
  for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, q = 0.9 + rnd() * 0.32, u = 0.43 + Math.cos(a) * 0.36 * q, v = 0.505 + Math.sin(a) * 0.30 * q; x.fillStyle = `rgba(50,36,20,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(...P(u, v), 1 + rnd() * 2.6, 0, 7); x.fill(); } /* the speckle on the fins */
  fill(BODY, rad(0.42, 0.5, 0.42, [[0, '#a8946e'], [0.6, '#907c5a'], [1, '#685840']]));
  inside(BODY, () => {
    flatSkin(K, [0.05, 0.21, 0.81, 0.80], '40,28,14', '226,212,176', 6000);
    for (let i = 0; i < 1500; i++) { const u = 0.06 + rnd() * 0.74, v = 0.22 + rnd() * 0.57, r = 0.8 + Math.pow(rnd(), 3) * 5; x.fillStyle = `rgba(48,32,16,${(0.35 + rnd() * 0.45).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.5), r, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 70; i++) { const u = 0.14 + rnd() * 0.6, v = 0.28 + rnd() * 0.45, r = 3 + rnd() * 3, [cx, cy] = P(u, v); x.fillStyle = 'rgba(40,28,14,0.5)'; x.beginPath(); x.arc(cx + 1.4, cy + 2, r * 1.1, 0, 7); x.fill(); const g = x.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, r); g.addColorStop(0, '#d8c8a0'); g.addColorStop(1, '#8c7854'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } /* the bony knobs */
    strokeQ(K, [0.210, 0.460], [0.290, 0.360], [0.430, 0.480], 'rgba(40,28,14,0.5)', 1.8); strokeQ(K, [0.430, 0.480], [0.620, 0.508], [0.808, 0.506], 'rgba(40,28,14,0.5)', 1.8);
    strokeQ(K, [0.200, 0.360], [0.250, 0.510], [0.206, 0.680], 'rgba(40,28,14,0.55)', 2.2);
    path([[0.256, 0.540], [0.330, 0.520], [0.360, 0.560], [0.330, 0.610], [0.264, 0.596]]); x.fillStyle = 'rgba(120,102,74,0.95)'; x.fill(); for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(40,28,14,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.262, 0.546 + i * 0.006)); x.lineTo(...P(0.350, 0.530 + i * 0.009)); x.stroke(); } });
  flatEyes(K, [0.150, 0.420], [0.166, 0.540], 13, '#b09a5c', '#20160a');
  path([[0.052, 0.512], [0.070, 0.566], [0.110, 0.600], [0.130, 0.584], [0.096, 0.556], [0.076, 0.516]]); x.fillStyle = '#1a120a'; x.fill(); strokeQ(K, [0.054, 0.508], [0.086, 0.520], [0.130, 0.580], 'rgba(196,180,144,0.9)', 3.2); strokeQ(K, [0.056, 0.540], [0.080, 0.596], [0.130, 0.598], 'rgba(150,132,100,0.9)', 3);
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.006, thick: 0.22, scaleK: 0, gloss: 0.45 });
}
PAINTED[66] = { paint: paintTurbot, swim: 'flat', pec: null, lie: 1.12 };

//   Winter Flounder (306, Pseudopleuronectes americanus; photographed on sand): an even oval with a small head and a
//   very small mouth; olive-green to muddy yellow, with large soft dark blotches and a scatter of small pale spots;
//   the fins the body's colour, barred by darker patches; a straight lateral line; a rounded tail on a thick stalk
function paintFlounderWinter() {
  const K = canvasKit(306, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.070, 0.510, 1], [0.110, 0.440], [0.200, 0.350], [0.360, 0.290], [0.520, 0.300], [0.660, 0.380], [0.760, 0.450], [0.820, 0.462, 1], [0.820, 0.548, 1], [0.760, 0.560], [0.660, 0.630], [0.520, 0.710], [0.360, 0.720], [0.200, 0.660], [0.110, 0.580]];
  const RAY = [140, 138, 84];
  rayFin(K, [0.812, 0.466], [0.812, 0.544], [0.960, 0.380], [0.960, 0.630], 18, { len: (k) => 0.86 + 0.14 * Math.sin(k * 3.14), w: 2.1, col: RAY, web: 0.75, ray: 0.9, free: 0.06 });
  fringe(K, [[0.150, 0.396], [0.360, 0.292], [0.520, 0.302], [0.660, 0.382], [0.800, 0.456]], (k) => 0.026 + 0.080 * Math.sin(k * 3.14), { col: RAY, n: 170, a: 0.95, web: 0.8, lean: 0.016 });
  fringe(K, [[0.210, 0.664], [0.360, 0.718], [0.520, 0.708], [0.660, 0.628], [0.800, 0.554]], (k) => -(0.026 + 0.080 * Math.sin(k * 3.14)), { col: RAY, n: 150, a: 0.95, web: 0.8, lean: 0.016 });
  for (let i = 0; i < 16; i++) { const k = (i + 0.5) / 16 , top = i % 2, u = 0.22 + k * 0.56, e = edgeAt(BODY, u, top ? -1 : 1), v = e + (top ? -1 : 1) * 0.04 * Math.sin(k * 3.14 + 0.3); x.fillStyle = 'rgba(40,44,18,0.45)'; x.beginPath(); x.ellipse(...P(u, v), 16, 11, 0, 0, 7); x.fill(); }
  fill(BODY, rad(0.42, 0.5, 0.42, [[0, '#8e8c54'], [0.6, '#74723e'], [1, '#4e4c2a']]));
  inside(BODY, () => {
    flatSkin(K, [0.06, 0.29, 0.82, 0.72], '28,30,10', '224,222,160', 5000);
    for (let i = 0; i < 26; i++) { const u = 0.16 + rnd() * 0.62, v = 0.33 + rnd() * 0.36, r = 16 + rnd() * 30; for (let q = 0; q < 5; q++) { x.fillStyle = `rgba(30,34,12,${(0.08 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.03, v + (rnd() - 0.5) * 0.03), r * (0.6 + rnd() * 0.6), r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); x.fill(); } } /* the soft dark blotches */
    for (let i = 0; i < 120; i++) { const u = 0.1 + rnd() * 0.7, v = 0.31 + rnd() * 0.4; x.fillStyle = `rgba(226,224,170,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(...P(u, v), 1.4 + rnd() * 2.4, 0, 7); x.fill(); }
    strokeQ(K, [0.200, 0.490], [0.500, 0.500], [0.818, 0.506], 'rgba(28,30,10,0.55)', 1.8);
    strokeQ(K, [0.176, 0.400], [0.206, 0.510], [0.180, 0.630], 'rgba(28,30,10,0.6)', 2.2);
    path([[0.214, 0.530], [0.286, 0.512], [0.312, 0.546], [0.286, 0.590], [0.222, 0.580]]); x.fillStyle = 'rgba(104,102,56,0.95)'; x.fill(); for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(28,30,10,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.218, 0.536 + i * 0.006)); x.lineTo(...P(0.304, 0.522 + i * 0.008)); x.stroke(); } });
  flatEyes(K, [0.134, 0.456], [0.142, 0.530], 13, '#a8a45c', '#1a1c0a');
  strokeQ(K, [0.072, 0.506], [0.082, 0.530], [0.098, 0.536], 'rgba(20,20,8,0.9)', 2.6); strokeQ(K, [0.070, 0.502], [0.086, 0.498], [0.098, 0.508], 'rgba(196,192,130,0.9)', 2.2);
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.25, scales: [0.2, 0.1, 0.012, 0.016, 0.02], scaleK: 0.4, gloss: 0.5 });
}
PAINTED[306] = { paint: paintFlounderWinter, swim: 'flat', pec: null, lie: 1.12 };

//   Summer Flounder (307, Paralichthys dentatus; a studio photograph of both sides): a longer oval with a big head and
//   a wide mouth full of sharp teeth; brown, crowded with pale spots, and marked with dark eye-spots each ringed in pale
//   (five stand out: two by the tail's stalk above and below, one mid body, two before them); the fins spotted like the
//   body; a blunt wedge of a tail
function paintFlounderSummer() {
  const K = canvasKit(307, 1024, 608), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.045, 0.520, 1], [0.090, 0.440], [0.190, 0.360], [0.360, 0.310], [0.540, 0.330], [0.690, 0.410], [0.780, 0.462], [0.830, 0.470, 1], [0.830, 0.540, 1], [0.780, 0.548], [0.690, 0.600], [0.540, 0.680], [0.360, 0.700], [0.190, 0.650], [0.090, 0.590]];
  const RAY = [128, 108, 76];
  path([[0.822, 0.474], [0.900, 0.410], [0.972, 0.440, 1], [0.985, 0.505, 1], [0.972, 0.570, 1], [0.900, 0.600], [0.822, 0.536]]); x.fillStyle = '#5a4a32'; x.fill(); rayFin(K, [0.822, 0.476], [0.822, 0.534], [0.975, 0.400], [0.975, 0.610], 18, { len: (k) => 0.84 + 0.16 * Math.sin(k * 3.14), w: 2, col: [160, 140, 100], web: 0.3, ray: 0.9 });
  fringe(K, [[0.130, 0.400], [0.360, 0.312], [0.540, 0.332], [0.690, 0.412], [0.810, 0.466]], (k) => 0.024 + 0.070 * Math.sin(k * 3.14), { col: RAY, n: 180, a: 0.95, web: 0.8, lean: 0.016 });
  fringe(K, [[0.210, 0.656], [0.360, 0.698], [0.540, 0.678], [0.690, 0.598], [0.810, 0.544]], (k) => -(0.024 + 0.070 * Math.sin(k * 3.14)), { col: RAY, n: 160, a: 0.95, web: 0.8, lean: 0.016 });
  for (let i = 0; i < 70; i++) { const k = rnd(), top = rnd() < 0.5, u = 0.16 + k * 0.64, e = edgeAt(BODY, u, top ? -1 : 1), v = e + (top ? -1 : 1) * (0.01 + rnd() * 0.05) * Math.sin(k * 3.14 + 0.2); x.fillStyle = `rgba(232,220,186,${(0.4 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(...P(u, v), 1.6 + rnd() * 2.6, 0, 7); x.fill(); }
  fill(BODY, rad(0.42, 0.5, 0.42, [[0, '#7c6648'], [0.6, '#665238'], [1, '#463826']]));
  inside(BODY, () => {
    flatSkin(K, [0.04, 0.31, 0.83, 0.70], '30,22,12', '230,216,180', 5200);
    for (let i = 0; i < 330; i++) { const u = 0.08 + rnd() * 0.74, v = 0.32 + rnd() * 0.37, r = 1.6 + rnd() * 4.2; x.fillStyle = `rgba(236,224,190,${(0.4 + rnd() * 0.45).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.4), r, rnd() * 3, 0, 7); x.fill(); }
    for (const [u, v, r] of [[0.730, 0.450, 13], [0.730, 0.560, 13], [0.560, 0.505, 14], [0.430, 0.400, 13], [0.430, 0.610, 13], [0.300, 0.440, 10], [0.620, 0.400, 9], [0.620, 0.612, 9]]) { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(240,228,196,0.8)'; x.beginPath(); x.arc(cx, cy, r * 1.5, 0, 7); x.fill(); const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.15); g.addColorStop(0, '#1c120a'); g.addColorStop(0.8, '#2c1e10'); g.addColorStop(1, 'rgba(44,30,16,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 1.15, 0, 7); x.fill(); } /* the ringed eye-spots */
    strokeQ(K, [0.210, 0.470], [0.280, 0.390], [0.410, 0.486], 'rgba(30,22,12,0.55)', 1.8); strokeQ(K, [0.410, 0.486], [0.640, 0.508], [0.828, 0.506], 'rgba(30,22,12,0.55)', 1.8);
    strokeQ(K, [0.196, 0.380], [0.236, 0.510], [0.200, 0.650], 'rgba(30,22,12,0.6)', 2.2);
    path([[0.244, 0.530], [0.320, 0.508], [0.350, 0.544], [0.320, 0.592], [0.252, 0.580]]); x.fillStyle = 'rgba(92,76,52,0.95)'; x.fill(); for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(30,22,12,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.248, 0.536 + i * 0.006)); x.lineTo(...P(0.340, 0.520 + i * 0.008)); x.stroke(); } });
  flatEyes(K, [0.132, 0.458], [0.140, 0.526], 13, '#b09868', '#1a120a');
  path([[0.047, 0.516], [0.070, 0.560], [0.120, 0.588], [0.146, 0.576], [0.106, 0.552], [0.072, 0.520]]); x.fillStyle = '#140e08'; x.fill(); strokeQ(K, [0.049, 0.512], [0.082, 0.520], [0.146, 0.572], 'rgba(186,168,130,0.9)', 3.2); strokeQ(K, [0.054, 0.540], [0.090, 0.590], [0.146, 0.586], 'rgba(140,122,90,0.9)', 2.8); for (let i = 0; i < 10; i++) needle(K, 0.060 + i * 0.009, 0.523 + i * 0.0056, 0.001, 0.012, 0.0012, 'rgba(240,236,220,0.95)');
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.25, scales: [0.2, 0.1, 0.012, 0.016, 0.02], scaleK: 0.4, gloss: 0.5 });
}
PAINTED[307] = { paint: paintFlounderSummer, swim: 'flat', pec: null, lie: 1.12 };

//   Common Sole (308, Solea solea; no photograph could be fetched (the lookup returned another animal): from published
//   descriptions): a long tongue of a fish; the snout rounded and hooked over a small curved mouth set underneath;
//   eyes tiny and close; grey-brown with irregular dark blotches in rough rows; the back fin begins on the head and both
//   long fins run to the tail and all but join it; the small pectoral fin tipped with a black spot
function paintSole() {
  const K = canvasKit(308, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.500], [0.066, 0.420], [0.130, 0.350], [0.280, 0.320], [0.480, 0.330], [0.680, 0.380], [0.820, 0.440], [0.880, 0.470, 1], [0.880, 0.540, 1], [0.820, 0.566], [0.680, 0.630], [0.480, 0.690], [0.280, 0.700], [0.130, 0.660], [0.066, 0.580]];
  const RAY = [124, 110, 88];
  rayFin(K, [0.874, 0.474], [0.874, 0.536], [0.970, 0.430], [0.970, 0.580], 14, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2, col: RAY, web: 0.8, ray: 0.9, free: 0.05 });
  fringe(K, [[0.060, 0.440], [0.130, 0.352], [0.280, 0.322], [0.480, 0.332], [0.680, 0.382], [0.874, 0.468]], (k) => 0.030 + 0.034 * Math.sin(k * 3.14), { col: RAY, n: 230, a: 0.95, web: 0.85, lean: 0.012 });
  fringe(K, [[0.110, 0.646], [0.280, 0.698], [0.480, 0.688], [0.680, 0.628], [0.874, 0.542]], (k) => -(0.030 + 0.034 * Math.sin(k * 3.14)), { col: RAY, n: 200, a: 0.95, web: 0.85, lean: 0.012 });
  fill(BODY, rad(0.44, 0.5, 0.46, [[0, '#84745c'], [0.6, '#6c5e4a'], [1, '#4a4032']]));
  inside(BODY, () => {
    flatSkin(K, [0.05, 0.32, 0.88, 0.70], '26,20,12', '214,200,170', 5200);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const u = 0.14 + i * 0.082 + (rnd() - 0.5) * 0.03, v = [0.40, 0.505, 0.615][row] + (rnd() - 0.5) * 0.03 + (row !== 1 ? (row ? -1 : 1) * Math.max(0, u - 0.6) * 0.16 : 0), r = 9 + rnd() * 12; for (let q = 0; q < 4; q++) { x.fillStyle = `rgba(24,18,10,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.02, v + (rnd() - 0.5) * 0.02), r * (0.7 + rnd() * 0.7), r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); x.fill(); } }
    for (let r = 0; r < 22; r++) for (let i = 0; i < 80; i++) { const u = 0.12 + i * 0.0094 + (r % 2) * 0.0047, v = 0.335 + r * 0.0165; x.strokeStyle = 'rgba(20,14,8,0.2)'; x.lineWidth = 0.8; x.beginPath(); x.arc(...P(u, v), 4, -1.1, 1.1); x.stroke(); }
    strokeQ(K, [0.150, 0.500], [0.500, 0.502], [0.878, 0.506], 'rgba(20,14,8,0.55)', 1.6);
    strokeQ(K, [0.150, 0.400], [0.176, 0.505], [0.154, 0.620], 'rgba(20,14,8,0.55)', 2);
    path([[0.180, 0.520], [0.230, 0.508], [0.250, 0.530], [0.232, 0.560], [0.186, 0.556]]); x.fillStyle = 'rgba(100,88,68,0.95)'; x.fill(); x.fillStyle = 'rgba(8,6,4,0.9)'; x.beginPath(); x.ellipse(...P(0.236, 0.532), 9, 8, 0, 0, 7); x.fill(); /* the pectoral's black tip */
    for (let i = 0; i < 26; i++) needle(K, 0.056 + rnd() * 0.03, 0.47 + rnd() * 0.09, -0.008 - rnd() * 0.006, (rnd() - 0.5) * 0.01, 0.0012, 'rgba(206,192,160,0.7)'); /* the felt of feelers on the snout */ });
  flatEyes(K, [0.104, 0.462], [0.114, 0.512], 8, '#a89468', '#16100a');
  strokeQ(K, [0.060, 0.530], [0.074, 0.566], [0.100, 0.560], 'rgba(18,12,6,0.9)', 2.6);
  return relief(K.c, BODY, { zmax: 0.036, zedge: 0.006, thick: 0.3, scaleK: 0.3, gloss: 0.5 });
}
PAINTED[308] = { paint: paintSole, swim: 'flat', pec: null, lie: 1.12 };

//   Starry Flounder (309, Platichthys stellatus; a studio photograph): a kite: its back and belly rise to sharp corners;
//   dark olive-brown to nearly black, rough with scattered star-shaped bony plates; its mark is the fins: the back fin,
//   the belly fin and the tail all barred boldly, black against orange-white, like piano keys
function paintFlounderStarry() {
  const K = canvasKit(309, 1024, 704), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.515, 1], [0.100, 0.450], [0.200, 0.370], [0.400, 0.300, 1], [0.560, 0.360], [0.690, 0.440], [0.770, 0.470], [0.810, 0.476, 1], [0.810, 0.540, 1], [0.770, 0.546], [0.690, 0.576], [0.560, 0.650], [0.400, 0.716, 1], [0.200, 0.650], [0.100, 0.580]];
  const bars = (u0, u1, edge, sgn, n, hmax) => { for (let i = 0; i < n; i++) { const k0 = i / n, k1 = (i + 0.5) / n; for (const [ka, kb, col] of [[k0, k1, '#f0d2a0'], [k1, (i + 1) / n, '#14100a']]) { const ua = u0 + (u1 - u0) * ka, ub = u0 + (u1 - u0) * kb, h = (k) => 0.016 + hmax * Math.pow(Math.sin(k * 3.14), 1.2); const ea = edgeAt(BODY, ua, edge), eb = edgeAt(BODY, ub, edge); path([[ua, ea + sgn * -0.004], [ub, eb + sgn * -0.004], [ub + 0.012, eb + sgn * h(kb)], [ua + 0.012, ea + sgn * h(ka)]]); x.fillStyle = col; x.fill(); } } };
  bars(0.160, 0.790, -1, -1, 9, 0.105); bars(0.230, 0.790, 1, 1, 8, 0.105);
  fringe(K, [[0.160, 0.400], [0.400, 0.302], [0.560, 0.362], [0.690, 0.442], [0.790, 0.472]], (k) => 0.016 + 0.105 * Math.pow(Math.sin(k * 3.14), 1.2), { col: [60, 48, 30], n: 120, a: 0.6, web: 0, lean: 0.012 });
  fringe(K, [[0.230, 0.660], [0.400, 0.714], [0.560, 0.648], [0.690, 0.574], [0.790, 0.544]], (k) => -(0.016 + 0.105 * Math.pow(Math.sin(k * 3.14), 1.2)), { col: [60, 48, 30], n: 110, a: 0.6, web: 0, lean: 0.012 });
  path([[0.802, 0.480], [0.880, 0.420], [0.965, 0.400, 1], [0.975, 0.508], [0.965, 0.616, 1], [0.880, 0.596], [0.802, 0.536]]); x.fillStyle = '#e8caa0'; x.fill(); x.save(); path([[0.802, 0.480], [0.880, 0.420], [0.965, 0.400, 1], [0.975, 0.508], [0.965, 0.616, 1], [0.880, 0.596], [0.802, 0.536]]); x.clip(); for (let i = 0; i < 4; i++) { x.fillStyle = '#14100a'; x.fillRect(W * (0.835 + i * 0.040), 0, W * 0.020, H); } x.restore();
  rayFin(K, [0.802, 0.482], [0.802, 0.534], [0.968, 0.404], [0.968, 0.612], 18, { len: () => 1, w: 1.4, col: [70, 56, 36], web: 0, ray: 0.6 });
  fill(BODY, rad(0.42, 0.5, 0.42, [[0, '#4e4630'], [0.6, '#3c3624'], [1, '#221e14']]));
  inside(BODY, () => {
    flatSkin(K, [0.06, 0.30, 0.81, 0.72], '12,10,6', '196,184,140', 6000);
    for (let i = 0; i < 150; i++) { const u = 0.12 + rnd() * 0.66, v = 0.33 + rnd() * 0.36, r = 2.6 + rnd() * 3.4, [cx, cy] = P(u, v), n = 5 + (rnd() * 3 | 0), a0 = rnd() * 6; x.fillStyle = 'rgba(10,8,4,0.5)'; x.beginPath(); x.arc(cx + 1, cy + 1.6, r, 0, 7); x.fill(); x.fillStyle = `rgba(${170 + rnd() * 40 | 0},${158 + rnd() * 34 | 0},${118 + rnd() * 26 | 0},0.9)`; x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = a0 + k / (n * 2) * 6.283, rr = k % 2 ? r * 0.45 : r; k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); } /* the star-shaped plates */
    strokeQ(K, [0.200, 0.490], [0.500, 0.500], [0.808, 0.508], 'rgba(10,8,4,0.6)', 1.8);
    strokeQ(K, [0.176, 0.400], [0.210, 0.512], [0.180, 0.630], 'rgba(10,8,4,0.65)', 2.2);
    path([[0.220, 0.530], [0.296, 0.508], [0.324, 0.544], [0.296, 0.590], [0.228, 0.580]]); x.fillStyle = 'rgba(64,56,38,0.95)'; x.fill(); for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(10,8,4,0.5)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P(0.224, 0.536 + i * 0.006)); x.lineTo(...P(0.314, 0.520 + i * 0.008)); x.stroke(); } });
  flatEyes(K, [0.130, 0.458], [0.138, 0.530], 12, '#a8985c', '#120e06');
  strokeQ(K, [0.062, 0.510], [0.074, 0.540], [0.096, 0.546], 'rgba(12,8,4,0.9)', 2.8); strokeQ(K, [0.060, 0.506], [0.080, 0.500], [0.096, 0.514], 'rgba(170,156,116,0.9)', 2.2);
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.22, scaleK: 0, gloss: 0.45 });
}
PAINTED[309] = { paint: paintFlounderStarry, swim: 'flat', pec: null, lie: 1.12 };

// (7.19.2) The cods and their like, each from its own photograph (iNaturalist; the sheet cod1 in the scratchpad's refs/).
// `softFin`: a shallow-water fish's fin: a fleshy web carried on its rays (not the deep sea's bare spines), darker at the
// root, the rays showing through; pts is its outline, the rays fan from the root line a0..a1 to the edge b0..b1.
function softFin(K, pts, a0, a1, b0, b1, n, col, edge) { const { x, path } = K;
  path(pts); x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.92)`; x.fill();
  x.save(); path(pts); x.clip(); rayFin(K, a0, a1, b0, b1, n, { len: () => 1.2, w: 1.5, col: col.map((c) => Math.min(255, c + 46)), web: 0, ray: 0.55 });
  if (edge) { path(pts); x.strokeStyle = edge; x.lineWidth = 5; x.stroke(); } x.restore(); }
// a cod's whole set: three back fins, two belly fins, the tail; D: [[u0, u1, height]...] along the back, A: along the belly
function codFins(K, BODY, D, A, tail, col, edge) {
  for (const [u0, u1, h, lean = 0.03] of D) { const e0 = edgeAt(BODY, u0, -1) + 0.012, e1 = edgeAt(BODY, u1, -1) + 0.012, um = u0 + (u1 - u0) * 0.3; softFin(K, [[u0, e0], [um + lean * 0.4, e0 - h, 1], [u1 + lean, e1 - h * 0.25], [u1, e1]], [u0, e0], [u1, e1], [um, e0 - h * 1.1], [u1 + lean * 2, e1 - h * 0.3], 12, col, edge); }
  for (const [u0, u1, h, lean = 0.03] of A) { const e0 = edgeAt(BODY, u0, 1) - 0.012, e1 = edgeAt(BODY, u1, 1) - 0.012, um = u0 + (u1 - u0) * 0.3; softFin(K, [[u0, e0], [um + lean * 0.4, e0 + h, 1], [u1 + lean, e1 + h * 0.25], [u1, e1]], [u0, e0], [u1, e1], [um, e0 + h * 1.1], [u1 + lean * 2, e1 + h * 0.3], 12, col, edge); }
  const [tu, tv0, tv1, fork, spread] = tail; softFin(K, [[tu - 0.012, tv0], [0.975, 0.5 - spread, 1], [0.975 - fork, 0.5], [0.975, 0.5 + spread, 1], [tu - 0.012, tv1]], [tu, tv0], [tu, tv1], [0.99, 0.5 - spread * 1.1], [0.99, 0.5 + spread * 1.1], 20, col, edge); }
function codHead(K, o) { const { x, P, path } = K; // gill cover, pectoral laid back, pelvic under the throat, barbel, eye, mouth
  strokeQ(K, [o.gill, o.top + 0.03], [o.gill + 0.034, 0.5], [o.gill - 0.006, o.bot - 0.02], o.line, 2.2); strokeQ(K, [o.gill - 0.05, o.top + 0.06], [o.gill - 0.026, 0.5], [o.gill - 0.05, o.bot - 0.05], o.line, 1.4);
  softFin(K, [[o.gill + 0.012, 0.52], [o.gill + 0.10, 0.50], [o.gill + 0.13, 0.56, 1], [o.gill + 0.09, 0.61], [o.gill + 0.016, 0.57]], [o.gill + 0.014, 0.525], [o.gill + 0.016, 0.565], [o.gill + 0.14, 0.50], [o.gill + 0.11, 0.63], 9, o.pec, null); }
function codSkin(K, BODY, o) { const { x, P, rnd, W, H, lin } = K, [u0, v0, u1, v1] = o.box;
  for (let i = 0; i < 2600; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${o.dark},${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(${o.light},${(0.04 + rnd() * 0.10).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
  for (let r = 0; r < 26; r++) for (let i = 0; i < 80; i++) { const u = o.gill + 0.01 + i * 0.0092 + (r % 2) * 0.0046, v = v0 + 0.01 + r * (v1 - v0) / 27; x.strokeStyle = `rgba(${o.dark},0.16)`; x.lineWidth = 0.8; x.beginPath(); x.arc(...P(u, v), 4, -1.1, 1.1); x.stroke(); }
  x.fillStyle = lin(0.4, v1 - (v1 - v0) * 0.36, 0.4, v1, [[0, `rgba(${o.belly},0)`], [1, `rgba(${o.belly},0.9)`]]); x.fillRect(0, 0, W, H); /* the pale belly */
  x.fillStyle = lin(0.4, v0, 0.4, v0 + (v1 - v0) * 0.22, [[0, `rgba(${o.dark},0.5)`], [1, `rgba(${o.dark},0)`]]); x.fillRect(0, 0, W, H); }

//   Atlantic Cod (60, Gadus morhua): heavy-headed, pot-bellied, the upper jaw overhanging; olive-green to sandy brown
//   crowded with darker spots that thin out toward the white belly; a pale lateral line that arches over the pectoral
//   fin and runs straight to the tail; a stout barbel on the chin; three rounded back fins, two under; the tail square
function paintCod() {
  const K = canvasKit(60, 1024, 512), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.080, 0.430], [0.170, 0.360], [0.300, 0.320], [0.460, 0.340], [0.640, 0.400], [0.790, 0.458], [0.850, 0.470, 1], [0.850, 0.540, 1], [0.790, 0.552], [0.640, 0.610], [0.460, 0.690], [0.300, 0.710], [0.170, 0.670], [0.090, 0.590], [0.050, 0.540]];
  const FIN = [112, 110, 60];
  codFins(K, BODY, [[0.280, 0.400, 0.120], [0.430, 0.600, 0.095], [0.640, 0.790, 0.085]], [[0.470, 0.620, 0.090], [0.650, 0.790, 0.080]], [0.850, 0.476, 0.534, 0.012, 0.150], FIN, null);
  strokeQ(K, [0.066, 0.560], [0.066, 0.620], [0.090, 0.660], 'rgba(170,160,110,0.95)', 3); /* the barbel */
  softFin(K, [[0.190, 0.680], [0.230, 0.700], [0.240, 0.800, 1], [0.200, 0.760]], [0.195, 0.684], [0.228, 0.700], [0.200, 0.800], [0.250, 0.800], 6, [150, 146, 96], null);
  fill(BODY, lin(0.4, 0.32, 0.4, 0.71, [[0, '#4e4e26'], [0.3, '#84803e'], [0.55, '#a39c5a'], [1, '#e8e4d0']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.32, 0.85, 0.71], gill: 0.215, dark: '40,38,14', light: '226,220,160', belly: '240,238,226' });
    for (let i = 0; i < 620; i++) { const u = 0.06 + rnd() * 0.78, v = 0.33 + Math.pow(rnd(), 1.4) * 0.26, r = 2 + rnd() * 5; x.fillStyle = `rgba(60,50,18,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.6), r, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.220, 0.470], [0.300, 0.400], [0.440, 0.490], 'rgba(244,240,214,0.9)', 3); strokeQ(K, [0.440, 0.490], [0.640, 0.508], [0.848, 0.504], 'rgba(244,240,214,0.9)', 3);
    codHead(K, { gill: 0.215, top: 0.36, bot: 0.68, line: 'rgba(40,38,14,0.6)', pec: [170, 160, 80] }); });
  fishEye(K, 0.128, 0.448, 15, '#b8a860', '#1a1a0a', { pupil: 0.5 });
  jaws(K, [0.040, 0.506], [0.052, 0.540], [0.130, 0.560], { bend: 0.004, w: 4, lean: 0.001, bone: 'rgba(120,116,66,0.98)', bone2: 'rgba(200,196,160,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.058, zedge: 0.008, thick: 0.6, eye: [0.128, 0.448], scaleK: 0.4, gloss: 0.6 });
}
PAINTED[60] = { paint: paintCod, swim: 'tail', pec: null };

//   Haddock (61, Melanogrammus aeglefinus): slimmer than the cod with a small mouth under a pointed snout; purple-grey
//   above, silver below; a black lateral line; one black blotch on the shoulder over the pectoral fin (the thumbprint);
//   the first back fin tall and pointed like a sail; a forked tail
function paintHaddock() {
  const K = canvasKit(61, 1024, 480), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.090, 0.450], [0.180, 0.390], [0.300, 0.350], [0.460, 0.360], [0.640, 0.410], [0.790, 0.462], [0.850, 0.474, 1], [0.850, 0.536, 1], [0.790, 0.546], [0.640, 0.600], [0.460, 0.660], [0.300, 0.680], [0.180, 0.650], [0.090, 0.590]];
  const FIN = [84, 76, 88];
  codFins(K, BODY, [[0.280, 0.390, 0.190, 0.05], [0.420, 0.600, 0.095], [0.640, 0.790, 0.080]], [[0.450, 0.620, 0.085], [0.650, 0.790, 0.075]], [0.850, 0.480, 0.530, 0.060, 0.190], FIN, null);
  strokeQ(K, [0.072, 0.572], [0.074, 0.610], [0.086, 0.630], 'rgba(150,140,150,0.95)', 2.2);
  softFin(K, [[0.200, 0.650], [0.236, 0.666], [0.250, 0.770, 1], [0.212, 0.730]], [0.204, 0.654], [0.234, 0.666], [0.214, 0.770], [0.258, 0.770], 6, [120, 112, 124], null);
  fill(BODY, lin(0.4, 0.35, 0.4, 0.68, [[0, '#3c3442'], [0.3, '#6c6274'], [0.55, '#9a94a0'], [1, '#eeecec']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.35, 0.85, 0.68], gill: 0.215, dark: '30,24,36', light: '236,232,240', belly: '244,244,244' });
    strokeQ(K, [0.220, 0.478], [0.300, 0.420], [0.440, 0.494], 'rgba(10,8,12,0.95)', 3); strokeQ(K, [0.440, 0.494], [0.640, 0.508], [0.848, 0.505], 'rgba(10,8,12,0.95)', 3);
    for (let q = 0; q < 6; q++) { x.fillStyle = 'rgba(12,10,14,0.3)'; x.beginPath(); x.ellipse(...P(0.292 + (rnd() - 0.5) * 0.008, 0.520 + (rnd() - 0.5) * 0.01), 30 - q * 3, 24 - q * 3, 0.2, 0, 7); x.fill(); } /* the thumbprint */
    for (let i = 0; i < 30; i++) { const u = 0.3 + rnd() * 0.5; strokeQ(K, [u, 0.40 + rnd() * 0.06], [u + 0.04, 0.39 + rnd() * 0.06], [u + 0.08, 0.41 + rnd() * 0.06], 'rgba(210,190,220,0.14)', 1.2); }
    codHead(K, { gill: 0.215, top: 0.39, bot: 0.65, line: 'rgba(30,24,36,0.6)', pec: [96, 88, 100] }); });
  fishEye(K, 0.132, 0.470, 16, '#c8c4cc', '#141018', { pupil: 0.52 });
  jaws(K, [0.046, 0.536], [0.056, 0.556], [0.112, 0.566], { bend: 0.002, w: 3, lean: 0.0008, bone: 'rgba(96,88,104,0.98)', bone2: 'rgba(196,192,200,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.55, eye: [0.132, 0.470], scaleK: 0.4, gloss: 0.75 });
}
PAINTED[61] = { paint: paintHaddock, swim: 'tail', pec: null };

//   Alaska Pollock (62, Gadus chalcogrammus): slim and big-eyed, the lower jaw the longer; olive-brown above, silver
//   below, the upper flank marked with broken dark bars and blotches like a net thrown over it, and two or three broken
//   pale lines along it; three well-separated back fins; hardly any barbel
function paintPollock() {
  const K = canvasKit(62, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.510, 1], [0.090, 0.450], [0.190, 0.400], [0.320, 0.370], [0.480, 0.380], [0.660, 0.420], [0.800, 0.466], [0.860, 0.478, 1], [0.860, 0.534, 1], [0.800, 0.544], [0.660, 0.590], [0.480, 0.640], [0.320, 0.650], [0.190, 0.630], [0.090, 0.580]];
  const FIN = [96, 100, 96];
  codFins(K, BODY, [[0.290, 0.390, 0.110], [0.450, 0.590, 0.090], [0.660, 0.790, 0.080]], [[0.470, 0.620, 0.080], [0.660, 0.790, 0.072]], [0.860, 0.484, 0.528, 0.040, 0.170], FIN, null);
  softFin(K, [[0.200, 0.630], [0.232, 0.642], [0.244, 0.730, 1], [0.210, 0.700]], [0.204, 0.634], [0.230, 0.642], [0.212, 0.730], [0.250, 0.730], 6, [130, 136, 132], null);
  fill(BODY, lin(0.4, 0.37, 0.4, 0.65, [[0, '#3a3a26'], [0.3, '#6e6c4a'], [0.55, '#a8a894'], [1, '#eef0ee']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.37, 0.86, 0.65], gill: 0.215, dark: '30,28,14', light: '236,236,220', belly: '244,246,246' });
    for (let i = 0; i < 150; i++) { const u = 0.22 + rnd() * 0.62, v = 0.39 + Math.pow(rnd(), 1.3) * 0.15, l = 8 + rnd() * 22; x.strokeStyle = `rgba(36,32,14,${(0.4 + rnd() * 0.35).toFixed(2)})`; x.lineWidth = 3 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); const [cx, cy] = P(u, v), a = (rnd() - 0.5) * 2.4; x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 8, cy + Math.sin(a) * l * 0.5, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.6); x.stroke(); } /* the net of broken bars */
    for (const v of [0.445, 0.490]) for (let i = 0; i < 18; i++) { const u = 0.24 + i * 0.034 + rnd() * 0.01; strokeQ(K, [u, v + (u - 0.24) * 0.02], [u + 0.012, v - 0.002 + (u - 0.24) * 0.02], [u + 0.024, v + (u - 0.24) * 0.02], 'rgba(240,238,214,0.8)', 2.4); }
    codHead(K, { gill: 0.215, top: 0.40, bot: 0.63, line: 'rgba(30,28,14,0.6)', pec: [150, 154, 146] }); });
  fishEye(K, 0.130, 0.474, 18, '#c4c8c0', '#14160e', { pupil: 0.54 });
  jaws(K, [0.044, 0.500], [0.040, 0.530], [0.124, 0.556], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(100,100,74,0.98)', bone2: 'rgba(206,208,200,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.048, zedge: 0.008, thick: 0.55, eye: [0.130, 0.474], scaleK: 0.4, gloss: 0.75 });
}
PAINTED[62] = { paint: paintPollock, swim: 'tail', pec: null };

//   Pacific Cod (285, Gadus macrocephalus): the cod's build with a bigger, broader head (its name: big-head) and a long
//   chin barbel; grey-brown, mottled with dull darker spots and pale patches, never the Atlantic cod's green; the fins
//   dusky with pale outer edges
function paintCodPacific() {
  const K = canvasKit(285, 1024, 528), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.500, 1], [0.070, 0.420], [0.160, 0.340], [0.300, 0.310], [0.460, 0.340], [0.640, 0.404], [0.790, 0.460], [0.850, 0.472, 1], [0.850, 0.540, 1], [0.790, 0.552], [0.640, 0.610], [0.460, 0.690], [0.300, 0.720], [0.160, 0.690], [0.080, 0.610], [0.046, 0.550]];
  const FIN = [78, 72, 70];
  codFins(K, BODY, [[0.290, 0.410, 0.115], [0.440, 0.600, 0.095], [0.640, 0.790, 0.085]], [[0.470, 0.620, 0.090], [0.650, 0.790, 0.080]], [0.850, 0.478, 0.534, 0.014, 0.150], FIN, 'rgba(214,206,196,0.55)');
  strokeQ(K, [0.064, 0.580], [0.058, 0.660], [0.086, 0.710], 'rgba(180,166,150,0.95)', 3.2);
  softFin(K, [[0.200, 0.700], [0.240, 0.716], [0.250, 0.810, 1], [0.210, 0.780]], [0.204, 0.704], [0.238, 0.716], [0.210, 0.810], [0.258, 0.810], 6, [130, 120, 112], null);
  fill(BODY, lin(0.4, 0.31, 0.4, 0.72, [[0, '#3e3630'], [0.3, '#6e625a'], [0.55, '#948a80'], [1, '#e6e2dc']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.31, 0.85, 0.72], gill: 0.235, dark: '28,22,18', light: '226,216,204', belly: '238,236,232' });
    for (let i = 0; i < 300; i++) { const u = 0.06 + rnd() * 0.78, v = 0.32 + Math.pow(rnd(), 1.3) * 0.26, r = 3 + rnd() * 9, d = rnd() < 0.65; x.fillStyle = d ? `rgba(36,28,22,${(0.14 + rnd() * 0.22).toFixed(2)})` : `rgba(214,204,190,${(0.10 + rnd() * 0.18).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.7), r, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.240, 0.468], [0.310, 0.400], [0.450, 0.490], 'rgba(232,224,210,0.8)', 2.6); strokeQ(K, [0.450, 0.490], [0.640, 0.508], [0.848, 0.505], 'rgba(232,224,210,0.8)', 2.6);
    codHead(K, { gill: 0.235, top: 0.35, bot: 0.70, line: 'rgba(28,22,18,0.6)', pec: [110, 100, 96] }); });
  fishEye(K, 0.130, 0.440, 15, '#b0a48c', '#16120e', { pupil: 0.5 });
  jaws(K, [0.040, 0.508], [0.050, 0.548], [0.140, 0.572], { bend: 0.004, w: 4.4, lean: 0.001, bone: 'rgba(104,94,86,0.98)', bone2: 'rgba(200,192,182,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.62, eye: [0.130, 0.440], scaleK: 0.4, gloss: 0.6 });
}
PAINTED[285] = { paint: paintCodPacific, swim: 'tail', pec: null };

//   Saithe (286, Pollachius virens): the swimmer of the family: a smooth torpedo, the lower jaw jutting; dark green-
//   black on the back, clean silver on the side, and one straight pale line from shoulder to tail; the mouth black
//   inside; a clearly forked tail; no barbel to speak of
function paintSaithe() {
  const K = canvasKit(286, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.505, 1], [0.090, 0.440], [0.190, 0.385], [0.330, 0.355], [0.490, 0.365], [0.660, 0.410], [0.800, 0.464], [0.860, 0.478, 1], [0.860, 0.534, 1], [0.800, 0.546], [0.660, 0.600], [0.490, 0.650], [0.330, 0.660], [0.190, 0.630], [0.090, 0.570]];
  const FIN = [60, 68, 60];
  codFins(K, BODY, [[0.300, 0.400, 0.110], [0.440, 0.600, 0.095], [0.650, 0.790, 0.080]], [[0.440, 0.620, 0.085], [0.650, 0.790, 0.072]], [0.860, 0.484, 0.528, 0.066, 0.190], FIN, null);
  softFin(K, [[0.200, 0.630], [0.228, 0.640], [0.236, 0.710, 1], [0.208, 0.690]], [0.204, 0.634], [0.226, 0.640], [0.210, 0.710], [0.242, 0.710], 5, [100, 108, 100], null);
  fill(BODY, lin(0.4, 0.355, 0.4, 0.66, [[0, '#10180e'], [0.3, '#2e3a26'], [0.5, '#8e968a'], [0.7, '#d8dcd6'], [1, '#f2f2ee']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.355, 0.86, 0.66], gill: 0.215, dark: '10,16,8', light: '240,244,236', belly: '246,246,244' });
    strokeQ(K, [0.220, 0.478], [0.520, 0.486], [0.858, 0.504], 'rgba(244,246,236,0.95)', 3.2);
    for (let i = 0; i < 40; i++) { const u = 0.24 + rnd() * 0.56; strokeQ(K, [u, 0.52 + rnd() * 0.08], [u + 0.05, 0.515 + rnd() * 0.08], [u + 0.10, 0.525 + rnd() * 0.08], 'rgba(255,255,255,0.22)', 1.4 + rnd() * 2); }
    codHead(K, { gill: 0.215, top: 0.39, bot: 0.64, line: 'rgba(10,16,8,0.6)', pec: [70, 78, 70] }); });
  fishEye(K, 0.130, 0.468, 16, '#c8ccc0', '#0c100a', { pupil: 0.52 });
  jaws(K, [0.046, 0.496], [0.040, 0.524], [0.124, 0.552], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(50,60,46,0.98)', bone2: 'rgba(190,196,186,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.6, eye: [0.130, 0.468], scaleK: 0.4, gloss: 0.85 });
}
PAINTED[286] = { paint: paintSaithe, swim: 'tail', pec: null };

//   European Hake (288, Merluccius merluccius; a landed fish): long and lean with a long flat-topped head and a big
//   mouth, the lower jaw longer, set with long hinged teeth; steel grey-blue on the back, silver on the side; only TWO
//   back fins: a short first, a very long low second with a dip in its outline, and one long belly fin to match
function paintHake() {
  const K = canvasKit(288, 1024, 400), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.500, 1], [0.090, 0.440], [0.200, 0.400], [0.340, 0.380], [0.500, 0.392], [0.680, 0.430], [0.820, 0.470], [0.870, 0.480, 1], [0.870, 0.532, 1], [0.820, 0.540], [0.680, 0.580], [0.500, 0.628], [0.340, 0.640], [0.200, 0.624], [0.090, 0.574]];
  const FIN = [84, 92, 104];
  codFins(K, BODY, [[0.300, 0.380, 0.110], [0.410, 0.830, 0.080, 0.012]], [[0.440, 0.830, 0.075, 0.012]], [0.870, 0.486, 0.526, 0.016, 0.130], FIN, null);
  softFin(K, [[0.196, 0.622], [0.224, 0.632], [0.236, 0.730, 1], [0.206, 0.700]], [0.200, 0.626], [0.222, 0.632], [0.208, 0.730], [0.242, 0.730], 6, [120, 128, 140], null);
  fill(BODY, lin(0.4, 0.38, 0.4, 0.64, [[0, '#2a323e'], [0.3, '#5a6676'], [0.55, '#a8b0ba'], [1, '#f0f0ee']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.035, 0.38, 0.87, 0.64], gill: 0.235, dark: '20,26,36', light: '236,240,246', belly: '244,244,242' });
    strokeQ(K, [0.240, 0.462], [0.520, 0.476], [0.868, 0.504], 'rgba(20,26,36,0.7)', 2);
    for (let i = 0; i < 46; i++) { const u = 0.26 + rnd() * 0.56; strokeQ(K, [u, 0.49 + rnd() * 0.09], [u + 0.05, 0.486 + rnd() * 0.09], [u + 0.10, 0.494 + rnd() * 0.09], 'rgba(255,255,255,0.2)', 1.2 + rnd() * 2); }
    codHead(K, { gill: 0.235, top: 0.41, bot: 0.62, line: 'rgba(20,26,36,0.6)', pec: [96, 104, 116] }); });
  fishEye(K, 0.130, 0.462, 15, '#c8b878', '#10141a', { pupil: 0.5 });
  jaws(K, [0.040, 0.488], [0.034, 0.520], [0.150, 0.560], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(70,78,90,0.98)', bone2: 'rgba(190,196,204,0.98)', teeth: [...Array(14)].map((_, i) => [i % 2, 0.06 + i * 0.062, 0.012, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.008, thick: 0.6, eye: [0.130, 0.462], scaleK: 0.4, gloss: 0.85 });
}
PAINTED[288] = { paint: paintHake, swim: 'tail', pec: null };

//   Ling (287, Molva molva; no usable photograph came back: from published descriptions): the longest of the cods,
//   nearly an eel: a long flat head, a single long chin barbel; bronze-green to brown, marbled, paler below; a short
//   first back fin with a dark spot at its hind end, a very long second and a long belly fin, both dark with a clean
//   white edge; a small rounded tail, also white-edged
function paintLing() {
  const K = canvasKit(287, 1024, 336), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.030, 0.500, 1], [0.080, 0.440], [0.180, 0.400], [0.340, 0.390], [0.540, 0.404], [0.740, 0.440], [0.860, 0.472], [0.900, 0.480, 1], [0.900, 0.530, 1], [0.860, 0.536], [0.740, 0.566], [0.540, 0.610], [0.340, 0.630], [0.180, 0.620], [0.080, 0.570]];
  const FIN = [70, 62, 40];
  codFins(K, BODY, [[0.260, 0.340, 0.110], [0.360, 0.870, 0.085, 0.010]], [[0.460, 0.870, 0.080, 0.010]], [0.900, 0.486, 0.524, -0.016, 0.100], FIN, 'rgba(240,236,220,0.9)');
  x.fillStyle = 'rgba(10,8,4,0.85)'; x.beginPath(); x.ellipse(...P(0.336, edgeAt(BODY, 0.336, -1) - 0.05), 9, 7, 0, 0, 7); x.fill();
  strokeQ(K, [0.050, 0.540], [0.040, 0.640], [0.070, 0.720], 'rgba(170,150,100,0.95)', 3);
  softFin(K, [[0.170, 0.616], [0.196, 0.624], [0.210, 0.740, 1], [0.180, 0.700]], [0.174, 0.620], [0.194, 0.624], [0.182, 0.740], [0.216, 0.740], 5, [110, 98, 64], null);
  fill(BODY, lin(0.4, 0.39, 0.4, 0.63, [[0, '#3a3018'], [0.3, '#6e5e30'], [0.6, '#96865a'], [1, '#e2dcc8']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.03, 0.39, 0.9, 0.63], gill: 0.200, dark: '30,22,8', light: '226,210,160', belly: '236,232,216' });
    for (let i = 0; i < 260; i++) { const u = 0.05 + rnd() * 0.84, v = 0.40 + Math.pow(rnd(), 1.3) * 0.16, r = 4 + rnd() * 10, d = rnd() < 0.6; x.fillStyle = d ? `rgba(34,26,10,${(0.14 + rnd() * 0.2).toFixed(2)})` : `rgba(206,190,130,${(0.12 + rnd() * 0.18).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1.2 + rnd()), r * 0.8, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.210, 0.480], [0.540, 0.492], [0.898, 0.504], 'rgba(30,22,8,0.5)', 1.6);
    codHead(K, { gill: 0.200, top: 0.42, bot: 0.61, line: 'rgba(30,22,8,0.6)', pec: [120, 106, 66] }); });
  fishEye(K, 0.112, 0.462, 12, '#b8a468', '#140e06', { pupil: 0.5 });
  jaws(K, [0.032, 0.494], [0.036, 0.522], [0.130, 0.552], { bend: 0.003, w: 3.2, lean: 0.001, bone: 'rgba(90,76,40,0.98)', bone2: 'rgba(190,176,130,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.08, 0.008, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.008, thick: 0.7, eye: [0.112, 0.462], scaleK: 0.3, gloss: 0.65 });
}
PAINTED[287] = { paint: paintLing, swim: 'eel', pec: null };

//   Sablefish (73, Anoplopoma fimbria; photographed on deep mud): the black cod, though no cod: a sleek slate-black
//   torpedo, slightly paler below, with a faint net of darker scale edges and often pale blotches on the back; two small
//   back fins set far apart, one belly fin under the second; a forked tail; no barbel; skin like wet slate
function paintSablefish() {
  const K = canvasKit(73, 1024, 416), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.505, 1], [0.090, 0.450], [0.200, 0.400], [0.340, 0.376], [0.500, 0.386], [0.680, 0.428], [0.810, 0.470], [0.862, 0.480, 1], [0.862, 0.532, 1], [0.810, 0.540], [0.680, 0.584], [0.500, 0.630], [0.340, 0.640], [0.200, 0.620], [0.090, 0.566]];
  const FIN = [52, 56, 62];
  codFins(K, BODY, [[0.340, 0.470, 0.100], [0.640, 0.760, 0.090]], [[0.640, 0.760, 0.080]], [0.862, 0.486, 0.526, 0.060, 0.180], FIN, 'rgba(170,176,186,0.4)');
  softFin(K, [[0.250, 0.632], [0.280, 0.640], [0.300, 0.730, 1], [0.264, 0.700]], [0.254, 0.636], [0.278, 0.640], [0.266, 0.730], [0.306, 0.730], 6, [70, 74, 82], null);
  fill(BODY, lin(0.4, 0.376, 0.4, 0.64, [[0, '#101216'], [0.35, '#30343c'], [0.65, '#4a505a'], [1, '#8a9098']]));
  inside(BODY, () => { codSkin(K, BODY, { box: [0.04, 0.376, 0.862, 0.64], gill: 0.215, dark: '6,8,10', light: '170,180,196', belly: '150,158,168' });
    for (let i = 0; i < 40; i++) { const u = 0.24 + rnd() * 0.58, v = 0.39 + rnd() * 0.08, r = 6 + rnd() * 14; x.fillStyle = `rgba(150,160,176,${(0.06 + rnd() * 0.10).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.6, r * 0.7, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.220, 0.470], [0.520, 0.482], [0.860, 0.504], 'rgba(160,170,186,0.5)', 1.8);
    for (let i = 0; i < 30; i++) { const u = 0.26 + rnd() * 0.5; strokeQ(K, [u, 0.42 + rnd() * 0.05], [u + 0.05, 0.415 + rnd() * 0.05], [u + 0.10, 0.425 + rnd() * 0.05], 'rgba(200,210,226,0.14)', 1.2); }
    codHead(K, { gill: 0.215, top: 0.41, bot: 0.62, line: 'rgba(4,6,8,0.7)', pec: [60, 64, 72] }); });
  fishEye(K, 0.128, 0.472, 13, '#8e98a4', '#050608', { pupil: 0.55 });
  jaws(K, [0.042, 0.508], [0.048, 0.530], [0.118, 0.548], { bend: 0.002, w: 3, lean: 0.0008, bone: 'rgba(40,44,52,0.98)', bone2: 'rgba(96,102,112,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.048, zedge: 0.008, thick: 0.62, eye: [0.128, 0.472], scaleK: 0.4, gloss: 0.9 });
}
PAINTED[73] = { paint: paintSablefish, swim: 'tail', pec: null };

// (7.19.3) The cold-water rock dwellers, each from its own photograph (iNaturalist; the sheet rock1 in the scratchpad's
// refs/). `spinyFin`: a rockfish's first back fin: stout separate spines leaning back, the web slung between them and
// cut in a notch behind each tip.
function spinyFin(K, BODY, u0, u1, n, h, spine, web, lean = 0.03) { const { x, path } = K, tips = [], roots = [];
  for (let i = 0; i < n; i++) { const k = i / (n - 1), u = u0 + (u1 - u0) * k, e = edgeAt(BODY, u, -1) + 0.012, hh = h * (0.55 + 0.45 * Math.sin((0.15 + k * 0.85) * 3.14)); roots.push([u, e]); tips.push([u + lean * (0.4 + k), e - hh]); }
  const pts = [roots[0]]; for (let i = 0; i < n; i++) { pts.push([tips[i][0], tips[i][1], 1]); if (i < n - 1) pts.push([(tips[i][0] + roots[i + 1][0]) / 2 + 0.004, (tips[i][1] + tips[i + 1][1]) / 2 + h * 0.2]); } pts.push(roots[n - 1]);
  path(pts); x.fillStyle = web; x.fill();
  for (let i = 0; i < n; i++) needle(K, roots[i][0], roots[i][1], tips[i][0] - roots[i][0], tips[i][1] - roots[i][1] - 0.006, 0.0034, spine); }
// a rockfish's set of fins round its body: spiny then soft back fin, belly fin with its spines, fan tail, pelvic, big pectoral
function rockFins(K, BODY, o) { const { x } = K, c = o.fin, e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  spinyFin(K, BODY, o.sp[0], o.sp[1], o.sp[2], o.sp[3], o.spine, `rgba(${c[0]},${c[1]},${c[2]},0.9)`);
  softFin(K, [[o.so[0], e(o.so[0], -1)], [o.so[0] + 0.04, e(o.so[0], -1) - o.so[2], 1], [o.so[1] + 0.03, e(o.so[1], -1) - o.so[2] * 0.5], [o.so[1], e(o.so[1], -1)]], [o.so[0], e(o.so[0], -1)], [o.so[1], e(o.so[1], -1)], [o.so[0] + 0.03, e(o.so[0], -1) - o.so[2] * 1.2], [o.so[1] + 0.06, e(o.so[1], -1) - o.so[2] * 0.5], 11, c, o.edge);
  softFin(K, [[o.an[0], e(o.an[0], 1)], [o.an[0] + 0.03, e(o.an[0], 1) + o.an[2], 1], [o.an[1] + 0.03, e(o.an[1], 1) + o.an[2] * 0.5], [o.an[1], e(o.an[1], 1)]], [o.an[0], e(o.an[0], 1)], [o.an[1], e(o.an[1], 1)], [o.an[0] + 0.02, e(o.an[0], 1) + o.an[2] * 1.2], [o.an[1] + 0.06, e(o.an[1], 1) + o.an[2] * 0.5], 9, c, o.edge);
  for (let i = 0; i < 3; i++) needle(K, o.an[0] - 0.006 + i * 0.012, e(o.an[0], 1) - 0.004, 0.012, o.an[2] * (0.5 + i * 0.22), 0.0034, o.spine);
  const [tu, t0, t1, sp, cut] = o.tail; softFin(K, [[tu - 0.012, t0], [0.972, 0.5 - sp, 1], [0.972 - cut, 0.5], [0.972, 0.5 + sp, 1], [tu - 0.012, t1]], [tu, t0], [tu, t1], [0.99, 0.5 - sp * 1.1], [0.99, 0.5 + sp * 1.1], 18, c, o.edge);
  softFin(K, [[o.pv, e(o.pv, 1)], [o.pv + 0.04, e(o.pv + 0.04, 1)], [o.pv + 0.07, e(o.pv, 1) + 0.13, 1], [o.pv + 0.02, e(o.pv, 1) + 0.09]], [o.pv, e(o.pv, 1)], [o.pv + 0.04, e(o.pv + 0.04, 1)], [o.pv + 0.02, e(o.pv, 1) + 0.14], [o.pv + 0.09, e(o.pv, 1) + 0.13], 6, c, o.edge); }
// the big fan of a pectoral fin, laid over the flank (called inside the body's clip... and after it for the part that overhangs)
function rockPec(K, u, v, len, h, col, edge) { softFin(K, [[u, v - h * 0.3], [u + len * 0.6, v - h * 0.5], [u + len, v + h * 0.1, 1], [u + len * 0.7, v + h * 0.6], [u + 0.01, v + h * 0.35]], [u, v - h * 0.28], [u + 0.01, v + h * 0.33], [u + len * 1.05, v - h * 0.5], [u + len * 0.8, v + h * 0.75], 13, col, edge); }
function rockHead(K, o) { // the gill cover with its spines, the cheek's bony ridge
  strokeQ(K, [o.g, o.t + 0.02], [o.g + 0.04, 0.5], [o.g - 0.01, o.b - 0.03], o.line, 2.4); strokeQ(K, [o.g - 0.06, o.t + 0.07], [o.g - 0.03, 0.52], [o.g - 0.06, o.b - 0.07], o.line, 1.6);
  for (let i = 0; i < 4; i++) needle(K, o.g - 0.036, 0.47 + i * 0.03, 0.022, 0.004 + i * 0.002, 0.0026, o.spine); }

//   Yelloweye Rockfish (69, Sebastes ruberrimus): deep-bodied and heavy-headed; brilliant orange-red fading to yellow-
//   orange on the belly, one pale stripe along the lateral line (a second below it on the young); a bright yellow eye;
//   rasp-like ridges over the eye; fins edged in black
function paintRockYelloweye() {
  const K = canvasKit(69, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.530, 1], [0.080, 0.440], [0.170, 0.340], [0.300, 0.290], [0.460, 0.300], [0.620, 0.370], [0.760, 0.450], [0.830, 0.468, 1], [0.830, 0.548, 1], [0.760, 0.566], [0.620, 0.640], [0.460, 0.700], [0.300, 0.720], [0.170, 0.690], [0.080, 0.610]];
  const o = { fin: [214, 84, 40], spine: 'rgba(250,170,110,0.95)', edge: 'rgba(30,12,8,0.75)', sp: [0.250, 0.520, 12, 0.130], so: [0.540, 0.740, 0.120], an: [0.560, 0.720, 0.110], tail: [0.830, 0.474, 0.542, 0.140, 0.010], pv: 0.290 };
  rockFins(K, BODY, o);
  fill(BODY, lin(0.4, 0.29, 0.4, 0.72, [[0, '#b8361a'], [0.35, '#ec6a28'], [0.7, '#f59a3c'], [1, '#f6c46a']]));
  inside(BODY, () => {
    for (let r = 0; r < 24; r++) for (let i = 0; i < 64; i++) { const u = 0.24 + i * 0.0096 + (r % 2) * 0.0048, v = 0.30 + r * 0.0175; x.strokeStyle = 'rgba(120,30,10,0.3)'; x.lineWidth = 1; x.beginPath(); x.arc(...P(u, v), 5, -1.1, 1.1); x.stroke(); }
    for (let i = 0; i < 2600; i++) { const u = 0.04 + rnd() * 0.8, v = 0.29 + rnd() * 0.43; x.fillStyle = rnd() < 0.5 ? `rgba(120,26,8,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(255,220,150,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    strokeQ(K, [0.250, 0.440], [0.500, 0.450], [0.828, 0.504], 'rgba(255,236,206,0.9)', 5);
    rockHead(K, { g: 0.260, t: 0.33, b: 0.69, line: 'rgba(110,26,8,0.7)', spine: 'rgba(255,200,150,0.95)' });
    for (let i = 0; i < 9; i++) needle(K, 0.110 + i * 0.012, 0.400 - i * 0.004, 0.006, -0.012, 0.0022, 'rgba(255,190,140,0.9)'); /* the rasp over the eye */ });
  rockPec(K, 0.262, 0.560, 0.16, 0.13, [226, 96, 44], 'rgba(30,12,8,0.6)');
  fishEye(K, 0.150, 0.450, 21, '#f6d23a', '#5a1a08', { pupil: 0.5 });
  jaws(K, [0.044, 0.524], [0.040, 0.566], [0.150, 0.610], { bend: 0.005, w: 5, lean: 0.001, bone: 'rgba(200,70,30,0.98)', bone2: 'rgba(244,150,80,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.066, zedge: 0.008, thick: 0.55, eye: [0.150, 0.450], scaleK: 0.5, gloss: 0.6 });
}
PAINTED[69] = { paint: paintRockYelloweye, swim: 'row', pec: null };

//   China Rockfish (300, Sebastes nebulosus): blue-black, speckled with yellow and pale blue, and one broad yellow stripe
//   that starts on the third back spine, drops to the lateral line and runs along it to the tail; yellow-blotched head;
//   deeply notched spiny fin
function paintRockChina() {
  const K = canvasKit(300, 1024, 640), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.530, 1], [0.080, 0.440], [0.170, 0.340], [0.300, 0.290], [0.460, 0.300], [0.620, 0.370], [0.760, 0.450], [0.830, 0.468, 1], [0.830, 0.548, 1], [0.760, 0.566], [0.620, 0.640], [0.460, 0.700], [0.300, 0.720], [0.170, 0.690], [0.080, 0.610]];
  const o = { fin: [16, 18, 28], spine: 'rgba(60,64,84,0.98)', edge: null, sp: [0.250, 0.520, 12, 0.150], so: [0.540, 0.740, 0.120], an: [0.560, 0.720, 0.110], tail: [0.830, 0.474, 0.542, 0.135, 0.000], pv: 0.290 };
  rockFins(K, BODY, o);
  { const [cx, cy] = P(0.330, 0.200); x.fillStyle = '#e8d23c'; x.beginPath(); x.ellipse(cx, cy, 14, 34, 0.3, 0, 7); x.fill(); } /* the stripe begins on the fin */
  fill(BODY, lin(0.4, 0.29, 0.4, 0.72, [[0, '#0a0c14'], [0.5, '#14182a'], [1, '#1c2030']]));
  inside(BODY, () => {
    for (let i = 0; i < 520; i++) { const u = 0.05 + rnd() * 0.78, v = 0.30 + rnd() * 0.41, r = 1.4 + rnd() * 3.4; x.fillStyle = rnd() < 0.6 ? `rgba(236,214,60,${(0.5 + rnd() * 0.4).toFixed(2)})` : `rgba(150,190,236,${(0.4 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.8), r, rnd() * 3, 0, 7); x.fill(); }
    const stripe = (a, b, c, w) => { for (let q = 0; q < 26; q++) { const k = q / 25, [u, v] = qAt(a, b, c, k); x.fillStyle = '#ecd640'; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.008, v + (rnd() - 0.5) * 0.012), w * (0.7 + rnd() * 0.6), w * (0.6 + rnd() * 0.5), rnd() * 3, 0, 7); x.fill(); } };
    stripe([0.320, 0.290], [0.340, 0.400], [0.400, 0.470], 15); stripe([0.400, 0.470], [0.600, 0.500], [0.828, 0.506], 15);
    for (const [u, v, r] of [[0.090, 0.500, 16], [0.200, 0.520, 22], [0.130, 0.610, 18], [0.220, 0.380, 16], [0.300, 0.640, 20], [0.070, 0.560, 10]]) { x.fillStyle = '#e4cc3a'; x.beginPath(); x.ellipse(...P(u, v), r * 1.3, r * 0.8, rnd() * 3, 0, 7); x.fill(); }
    rockHead(K, { g: 0.260, t: 0.33, b: 0.69, line: 'rgba(0,0,0,0.8)', spine: 'rgba(90,96,120,0.95)' }); });
  rockPec(K, 0.262, 0.560, 0.16, 0.13, [20, 22, 34], null); for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(236,214,60,0.7)'; x.beginPath(); x.arc(...P(0.29 + rnd() * 0.1, 0.52 + rnd() * 0.09), 2 + rnd() * 2, 0, 7); x.fill(); }
  fishEye(K, 0.150, 0.450, 19, '#c8b040', '#05060a', { pupil: 0.55 });
  jaws(K, [0.044, 0.524], [0.040, 0.566], [0.150, 0.610], { bend: 0.005, w: 5, lean: 0.001, bone: 'rgba(30,32,46,0.98)', bone2: 'rgba(224,204,70,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.066, zedge: 0.008, thick: 0.55, eye: [0.150, 0.450], scaleK: 0.5, gloss: 0.6 });
}
PAINTED[300] = { paint: paintRockChina, swim: 'row', pec: null };

//   Vermilion Rockfish (301, Sebastes miniatus): a fuller, rounder rockfish; red-orange mottled with grey along the
//   back and flank as if dusted with ash; three faint orange stripes fan back from the eye; the fins bright red, the
//   mouth red inside; the lower jaw rough underneath
function paintRockVermilion() {
  const K = canvasKit(301, 1024, 656), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.080, 0.430], [0.170, 0.330], [0.310, 0.275], [0.470, 0.290], [0.630, 0.370], [0.760, 0.452], [0.830, 0.470, 1], [0.830, 0.548, 1], [0.760, 0.566], [0.630, 0.650], [0.470, 0.720], [0.310, 0.735], [0.170, 0.700], [0.080, 0.610]];
  const o = { fin: [226, 60, 40], spine: 'rgba(255,150,120,0.95)', edge: null, sp: [0.250, 0.520, 12, 0.120], so: [0.540, 0.740, 0.115], an: [0.560, 0.720, 0.110], tail: [0.830, 0.476, 0.542, 0.140, 0.014], pv: 0.290 };
  rockFins(K, BODY, o);
  fill(BODY, lin(0.4, 0.275, 0.4, 0.735, [[0, '#a83422'], [0.35, '#e2533a'], [0.7, '#f07a58'], [1, '#f6b09a']]));
  inside(BODY, () => {
    for (let r = 0; r < 25; r++) for (let i = 0; i < 64; i++) { const u = 0.24 + i * 0.0096 + (r % 2) * 0.0048, v = 0.285 + r * 0.018; x.strokeStyle = 'rgba(120,30,20,0.28)'; x.lineWidth = 1; x.beginPath(); x.arc(...P(u, v), 5, -1.1, 1.1); x.stroke(); }
    for (let i = 0; i < 240; i++) { const u = 0.2 + rnd() * 0.62, v = 0.29 + Math.pow(rnd(), 1.2) * 0.34, r = 5 + rnd() * 14; x.fillStyle = `rgba(150,140,146,${(0.07 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.4, r, rnd() * 3, 0, 7); x.fill(); } /* the ash-grey mottling */
    for (let i = 0; i < 2400; i++) { const u = 0.04 + rnd() * 0.8, v = 0.28 + rnd() * 0.45; x.fillStyle = rnd() < 0.5 ? `rgba(110,24,14,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(255,214,196,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (const [dv, c] of [[-0.05, 0.36], [0.03, 0.48], [0.11, 0.60]]) strokeQ(K, [0.176, 0.460 + dv * 0.3], [0.220, 0.470 + dv], [0.262, c], 'rgba(255,170,100,0.6)', 5);
    strokeQ(K, [0.250, 0.430], [0.500, 0.440], [0.828, 0.506], 'rgba(250,200,180,0.6)', 2.4);
    rockHead(K, { g: 0.260, t: 0.32, b: 0.70, line: 'rgba(110,24,14,0.7)', spine: 'rgba(255,190,170,0.95)' }); });
  rockPec(K, 0.262, 0.570, 0.17, 0.14, [234, 70, 48], null);
  fishEye(K, 0.150, 0.445, 20, '#e8a060', '#3a0e08', { pupil: 0.52 });
  jaws(K, [0.044, 0.516], [0.040, 0.560], [0.150, 0.606], { bend: 0.005, w: 5, lean: 0.001, bone: 'rgba(196,60,40,0.98)', bone2: 'rgba(240,130,100,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.068, zedge: 0.008, thick: 0.55, eye: [0.150, 0.445], scaleK: 0.5, gloss: 0.6 });
}
PAINTED[301] = { paint: paintRockVermilion, swim: 'row', pec: null };

//   Blue Rockfish (302, Sebastes mystinus): the schooling one, slimmer and bass-like with a small mouth; blue-grey to
//   slate, blotched and mottled with darker patches that join into a vague net; two dark bands slant back across the
//   cheek from the eye; a low spiny fin; hardly any head spines
function paintRockBlue() {
  const K = canvasKit(302, 1024, 576), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.045, 0.520, 1], [0.090, 0.450], [0.180, 0.370], [0.310, 0.320], [0.470, 0.325], [0.630, 0.385], [0.770, 0.455], [0.836, 0.470, 1], [0.836, 0.544, 1], [0.770, 0.560], [0.630, 0.630], [0.470, 0.690], [0.310, 0.700], [0.180, 0.670], [0.090, 0.600]];
  const o = { fin: [70, 86, 104], spine: 'rgba(140,156,176,0.95)', edge: null, sp: [0.260, 0.520, 12, 0.090], so: [0.540, 0.750, 0.105], an: [0.570, 0.730, 0.095], tail: [0.836, 0.476, 0.538, 0.150, 0.034], pv: 0.300 };
  rockFins(K, BODY, o);
  fill(BODY, lin(0.4, 0.32, 0.4, 0.70, [[0, '#2c3a4c'], [0.4, '#5c7088'], [0.75, '#8c9cae'], [1, '#c8d0d6']]));
  inside(BODY, () => {
    for (let r = 0; r < 22; r++) for (let i = 0; i < 64; i++) { const u = 0.25 + i * 0.0094 + (r % 2) * 0.0047, v = 0.33 + r * 0.017; x.strokeStyle = 'rgba(20,30,44,0.26)'; x.lineWidth = 1; x.beginPath(); x.arc(...P(u, v), 5, -1.1, 1.1); x.stroke(); }
    for (let i = 0; i < 190; i++) { const u = 0.22 + rnd() * 0.6, v = 0.33 + Math.pow(rnd(), 1.1) * 0.30, r = 5 + rnd() * 13; x.fillStyle = `rgba(24,34,48,${(0.10 + rnd() * 0.16).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd()), r * 0.8, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 2400; i++) { const u = 0.04 + rnd() * 0.8, v = 0.32 + rnd() * 0.38; x.fillStyle = rnd() < 0.5 ? `rgba(16,26,40,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(220,232,244,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    strokeQ(K, [0.180, 0.490], [0.220, 0.530], [0.264, 0.590], 'rgba(20,30,44,0.55)', 9); strokeQ(K, [0.170, 0.520], [0.200, 0.570], [0.236, 0.640], 'rgba(20,30,44,0.5)', 8);
    strokeQ(K, [0.262, 0.440], [0.500, 0.446], [0.834, 0.504], 'rgba(196,210,224,0.6)', 2.2);
    strokeQ(K, [0.262, 0.360], [0.300, 0.510], [0.256, 0.660], 'rgba(16,26,40,0.7)', 2.4); });
  rockPec(K, 0.268, 0.560, 0.15, 0.11, [84, 100, 120], null);
  fishEye(K, 0.146, 0.468, 17, '#c8ccc8', '#0c1420', { pupil: 0.52 });
  jaws(K, [0.047, 0.520], [0.050, 0.548], [0.124, 0.574], { bend: 0.003, w: 4, lean: 0.001, bone: 'rgba(50,64,82,0.98)', bone2: 'rgba(150,164,180,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.55, eye: [0.146, 0.468], scaleK: 0.5, gloss: 0.7 });
}
PAINTED[302] = { paint: paintRockBlue, swim: 'tail', pec: null };

//   Lingcod (68, Ophiodon elongatus): a long ambusher: a big flat head, a huge mouth of canine teeth, the lower jaw
//   jutting; mottled brown, grey and olive in a broken net with copper spots over it; one long back fin with a notch
//   two-thirds along; broad rounded pectoral fins it props itself on
function paintLingcod() {
  const K = canvasKit(68, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.510, 1], [0.080, 0.440], [0.180, 0.390], [0.320, 0.370], [0.500, 0.385], [0.680, 0.430], [0.810, 0.470], [0.860, 0.480, 1], [0.860, 0.534, 1], [0.810, 0.542], [0.680, 0.585], [0.500, 0.640], [0.320, 0.660], [0.180, 0.650], [0.080, 0.590]];
  const FIN = [112, 98, 70];
  spinyFin(K, BODY, 0.250, 0.560, 18, 0.110, 'rgba(180,160,120,0.95)', 'rgba(112,98,70,0.9)', 0.02);
  { const e = (u, s) => edgeAt(BODY, u, s) - s * 0.012; softFin(K, [[0.570, e(0.570, -1)], [0.600, e(0.570, -1) - 0.10, 1], [0.820, e(0.800, -1) - 0.04], [0.800, e(0.800, -1)]], [0.570, e(0.570, -1)], [0.800, e(0.800, -1)], [0.590, e(0.570, -1) - 0.12], [0.850, e(0.800, -1) - 0.05], 16, FIN, null);
    softFin(K, [[0.530, e(0.530, 1)], [0.560, e(0.530, 1) + 0.09, 1], [0.820, e(0.800, 1) + 0.035], [0.800, e(0.800, 1)]], [0.530, e(0.530, 1)], [0.800, e(0.800, 1)], [0.550, e(0.530, 1) + 0.11], [0.850, e(0.800, 1) + 0.045], 18, FIN, null);
    softFin(K, [[0.848, 0.486], [0.968, 0.400, 1], [0.975, 0.507], [0.968, 0.614, 1], [0.848, 0.528]], [0.860, 0.486], [0.860, 0.528], [0.99, 0.39], [0.99, 0.625], 18, FIN, null);
    softFin(K, [[0.230, e(0.230, 1)], [0.262, e(0.262, 1)], [0.290, e(0.24, 1) + 0.12, 1], [0.244, e(0.24, 1) + 0.09]], [0.232, e(0.232, 1)], [0.260, e(0.260, 1)], [0.250, e(0.24, 1) + 0.13], [0.300, e(0.24, 1) + 0.12], 6, FIN, null); }
  fill(BODY, lin(0.4, 0.37, 0.4, 0.66, [[0, '#3c3424'], [0.4, '#74664a'], [0.75, '#9a8e70'], [1, '#d6d0bc']]));
  inside(BODY, () => {
    for (let i = 0; i < 2600; i++) { const u = 0.04 + rnd() * 0.82, v = 0.37 + rnd() * 0.29; x.fillStyle = rnd() < 0.5 ? `rgba(30,22,10,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(226,214,180,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 300; i++) { const u = 0.05 + rnd() * 0.8, v = 0.38 + Math.pow(rnd(), 1.1) * 0.24, r = 4 + rnd() * 10; x.fillStyle = `rgba(34,26,12,${(0.16 + rnd() * 0.26).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd()), r * 0.8, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 150; i++) { const u = 0.08 + rnd() * 0.76, v = 0.39 + rnd() * 0.22; x.fillStyle = `rgba(206,140,70,${(0.4 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(...P(u, v), 1.6 + rnd() * 2.6, 0, 7); x.fill(); } /* the copper spots */
    strokeQ(K, [0.230, 0.456], [0.520, 0.470], [0.858, 0.506], 'rgba(226,214,180,0.5)', 1.8);
    strokeQ(K, [0.230, 0.400], [0.264, 0.520], [0.226, 0.640], 'rgba(30,22,10,0.7)', 2.4); strokeQ(K, [0.176, 0.440], [0.196, 0.530], [0.174, 0.610], 'rgba(30,22,10,0.5)', 1.6); });
  rockPec(K, 0.236, 0.560, 0.13, 0.13, [124, 108, 78], null);
  fishEye(K, 0.130, 0.452, 13, '#b89a58', '#1a1208', { pupil: 0.5 });
  jaws(K, [0.040, 0.500], [0.034, 0.540], [0.170, 0.590], { bend: 0.005, w: 4.6, lean: 0.001, bone: 'rgba(100,88,62,0.98)', bone2: 'rgba(180,168,136,0.98)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.05 + i * 0.05, i < 6 ? 0.018 : 0.010, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.7, eye: [0.130, 0.452], scaleK: 0.3, gloss: 0.55 });
}
PAINTED[68] = { paint: paintLingcod, swim: 'tail', pec: null };

//   Cabezon (298, Scorpaenichthys marmoratus): a great blunt toad of a sculpin: a huge broad head, thick lips, a fleshy
//   tab on the snout and a branched one over each eye; no scales, the skin marbled in olive, brown and grey-green with
//   pale lichen patches; enormous fan pectorals with barred rays; a deeply notched spiny fin
function paintCabezon() {
  const K = canvasKit(298, 1024, 608), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.540, 1], [0.060, 0.430], [0.140, 0.330], [0.270, 0.290], [0.430, 0.320], [0.600, 0.390], [0.760, 0.456], [0.836, 0.474, 1], [0.836, 0.540, 1], [0.760, 0.556], [0.600, 0.610], [0.430, 0.680], [0.270, 0.720], [0.140, 0.710], [0.066, 0.640]];
  const FIN = [96, 92, 64], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  spinyFin(K, BODY, 0.250, 0.480, 11, 0.130, 'rgba(170,160,120,0.95)', 'rgba(96,92,64,0.92)', 0.02);
  softFin(K, [[0.500, e(0.500, -1)], [0.530, e(0.500, -1) - 0.12, 1], [0.790, e(0.770, -1) - 0.05], [0.770, e(0.770, -1)]], [0.500, e(0.500, -1)], [0.770, e(0.770, -1)], [0.520, e(0.500, -1) - 0.14], [0.820, e(0.770, -1) - 0.06], 16, FIN, null);
  softFin(K, [[0.520, e(0.520, 1)], [0.550, e(0.520, 1) + 0.10, 1], [0.780, e(0.760, 1) + 0.04], [0.760, e(0.760, 1)]], [0.520, e(0.520, 1)], [0.760, e(0.760, 1)], [0.540, e(0.520, 1) + 0.12], [0.810, e(0.760, 1) + 0.05], 13, FIN, null);
  softFin(K, [[0.824, 0.480], [0.960, 0.400, 1], [0.975, 0.507], [0.960, 0.614, 1], [0.824, 0.534]], [0.836, 0.480], [0.836, 0.534], [0.99, 0.39], [0.99, 0.625], 16, FIN, null);
  for (let i = 0; i < 4; i++) { strokeQ(K, [0.150 + i * 0.006, 0.340], [0.150 + i * 0.012, 0.290], [0.160 + i * 0.016, 0.250 + (i % 2) * 0.02], 'rgba(140,130,90,0.95)', 3); } strokeQ(K, [0.060, 0.440], [0.056, 0.410], [0.066, 0.390], 'rgba(140,130,90,0.95)', 4); /* the tabs over the eye and on the snout */
  fill(BODY, lin(0.4, 0.29, 0.4, 0.72, [[0, '#3a3c24'], [0.4, '#6c6c44'], [0.75, '#8e8c62'], [1, '#cac6a4']]));
  inside(BODY, () => {
    for (let i = 0; i < 3000; i++) { const u = 0.04 + rnd() * 0.8, v = 0.29 + rnd() * 0.43; x.fillStyle = rnd() < 0.5 ? `rgba(26,26,10,${(0.08 + rnd() * 0.14).toFixed(3)})` : `rgba(226,222,180,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 130; i++) { const u = 0.05 + rnd() * 0.78, v = 0.30 + rnd() * 0.38, r = 8 + rnd() * 24, d = rnd() < 0.6; for (let q = 0; q < 3; q++) { x.fillStyle = d ? `rgba(28,28,12,${(0.10 + rnd() * 0.14).toFixed(3)})` : `rgba(196,200,160,${(0.10 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.02, v + (rnd() - 0.5) * 0.02), r * (0.6 + rnd()), r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 7); x.fill(); } } /* the marbling, with pale lichen patches */
    for (let i = 0; i < 80; i++) { const u = 0.3 + rnd() * 0.5, v = 0.4 + rnd() * 0.2; x.fillStyle = 'rgba(20,20,8,0.6)'; x.beginPath(); x.arc(...P(u, v), 1.4 + rnd() * 1.6, 0, 7); x.fill(); }
    strokeQ(K, [0.250, 0.330], [0.290, 0.520], [0.244, 0.690], 'rgba(20,20,8,0.7)', 2.6); strokeQ(K, [0.180, 0.400], [0.206, 0.540], [0.180, 0.660], 'rgba(20,20,8,0.5)', 1.8); });
  rockPec(K, 0.250, 0.570, 0.20, 0.20, [110, 104, 70], null); for (let b = 0; b < 4; b++) { x.strokeStyle = 'rgba(30,28,12,0.5)'; x.lineWidth = 6; x.beginPath(); x.arc(...P(0.250, 0.570), (0.05 + b * 0.04) * W, -0.5, 0.75); x.stroke(); } /* its barred rays */
  fishEye(K, 0.160, 0.400, 17, '#b8a45c', '#14140a', { pupil: 0.5 });
  jaws(K, [0.042, 0.540], [0.050, 0.590], [0.170, 0.640], { bend: 0.005, w: 7, lean: 0.001, bone: 'rgba(120,116,80,0.98)', bone2: 'rgba(170,166,124,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.072, zedge: 0.008, thick: 0.85, eye: [0.160, 0.400], scaleK: 0, gloss: 0.5 });
}
PAINTED[298] = { paint: paintCabezon, swim: 'row', pec: null };

//   Kelp Greenling (299, Hexagrammos decagrammus; the female photographed): slender and small-mouthed with a fleshy tab
//   over the eye; pale grey-brown covered all over with rust-orange freckles, on the head too; a long back fin with a
//   shallow notch, the fins freckled and tinged yellow-orange; rounded tail
function paintGreenling() {
  const K = canvasKit(299, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.045, 0.515, 1], [0.090, 0.450], [0.190, 0.395], [0.330, 0.370], [0.500, 0.380], [0.680, 0.425], [0.810, 0.468], [0.860, 0.478, 1], [0.860, 0.534, 1], [0.810, 0.544], [0.680, 0.590], [0.500, 0.640], [0.330, 0.655], [0.190, 0.640], [0.090, 0.585]];
  const FIN = [176, 140, 96], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  spinyFin(K, BODY, 0.240, 0.540, 16, 0.110, 'rgba(214,180,140,0.95)', 'rgba(176,140,96,0.9)', 0.02);
  softFin(K, [[0.550, e(0.550, -1)], [0.580, e(0.550, -1) - 0.11, 1], [0.820, e(0.800, -1) - 0.04], [0.800, e(0.800, -1)]], [0.550, e(0.550, -1)], [0.800, e(0.800, -1)], [0.570, e(0.550, -1) - 0.13], [0.850, e(0.800, -1) - 0.05], 18, FIN, null);
  softFin(K, [[0.520, e(0.520, 1)], [0.550, e(0.520, 1) + 0.09, 1], [0.820, e(0.800, 1) + 0.035], [0.800, e(0.800, 1)]], [0.520, e(0.520, 1)], [0.800, e(0.800, 1)], [0.540, e(0.520, 1) + 0.11], [0.850, e(0.800, 1) + 0.045], 20, FIN, null);
  softFin(K, [[0.848, 0.484], [0.966, 0.410, 1], [0.976, 0.507], [0.966, 0.604, 1], [0.848, 0.530]], [0.860, 0.484], [0.860, 0.530], [0.99, 0.40], [0.99, 0.615], 16, FIN, null);
  softFin(K, [[0.250, e(0.250, 1)], [0.280, e(0.280, 1)], [0.310, e(0.26, 1) + 0.12, 1], [0.264, e(0.26, 1) + 0.09]], [0.252, e(0.252, 1)], [0.278, e(0.278, 1)], [0.270, e(0.26, 1) + 0.13], [0.320, e(0.26, 1) + 0.12], 6, FIN, null);
  strokeQ(K, [0.140, 0.420], [0.140, 0.390], [0.150, 0.370], 'rgba(190,150,110,0.95)', 3);
  fill(BODY, lin(0.4, 0.37, 0.4, 0.655, [[0, '#7a6450'], [0.4, '#a89480'], [0.75, '#c6b8a6'], [1, '#e4dcd0']]));
  inside(BODY, () => {
    for (let i = 0; i < 2400; i++) { const u = 0.04 + rnd() * 0.82, v = 0.37 + rnd() * 0.29; x.fillStyle = rnd() < 0.5 ? `rgba(60,40,24,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(246,236,220,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 520; i++) { const u = 0.05 + rnd() * 0.8, v = 0.38 + rnd() * 0.25, r = 1.8 + rnd() * 3.6; x.fillStyle = `rgba(${196 + rnd() * 30 | 0},${84 + rnd() * 30 | 0},30,${(0.5 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.5), r, rnd() * 3, 0, 7); x.fill(); } /* the rust freckles */
    for (let i = 0; i < 5; i++) strokeQ(K, [0.230, 0.410 + i * 0.045], [0.540, 0.416 + i * 0.040], [0.858, 0.484 + i * 0.010], 'rgba(90,70,54,0.3)', 1.2); /* its several lateral lines */
    strokeQ(K, [0.226, 0.400], [0.258, 0.516], [0.222, 0.630], 'rgba(60,40,24,0.7)', 2.2); });
  rockPec(K, 0.232, 0.550, 0.13, 0.12, [190, 150, 100], null);
  fishEye(K, 0.134, 0.470, 13, '#c89858', '#20140a', { pupil: 0.5 });
  jaws(K, [0.047, 0.516], [0.052, 0.540], [0.112, 0.556], { bend: 0.002, w: 3.4, lean: 0.0008, bone: 'rgba(150,120,96,0.98)', bone2: 'rgba(210,190,170,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.65, eye: [0.134, 0.470], scaleK: 0.4, gloss: 0.55 });
}
PAINTED[299] = { paint: paintGreenling, swim: 'tail', pec: null };

//   Atlantic Wolffish (70, Anarhichas lupus): a long heavy blenny of cold rock: a great rounded head with thick lips
//   and tusk-like front teeth that show when it gapes; slate blue-grey with ten or so darker bars down the flank; one
//   long low back fin from head to tail, a long belly fin, a small round tail; huge round pectorals; no pelvic fins
function paintWolffish() {
  const K = canvasKit(70, 1024, 448), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.530, 1], [0.060, 0.420], [0.130, 0.340], [0.250, 0.320], [0.440, 0.350], [0.660, 0.410], [0.830, 0.466], [0.890, 0.482, 1], [0.890, 0.530, 1], [0.830, 0.540], [0.660, 0.590], [0.440, 0.660], [0.250, 0.700], [0.130, 0.690], [0.066, 0.630]];
  const FIN = [70, 80, 100], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  softFin(K, [[0.200, e(0.200, -1)], [0.240, e(0.200, -1) - 0.10, 1], [0.600, e(0.600, -1) - 0.085], [0.880, e(0.870, -1) - 0.04], [0.870, e(0.870, -1)]], [0.200, e(0.200, -1)], [0.870, e(0.870, -1)], [0.230, e(0.200, -1) - 0.14], [0.900, e(0.870, -1) - 0.07], 56, FIN, null);
  softFin(K, [[0.480, e(0.480, 1)], [0.510, e(0.480, 1) + 0.08, 1], [0.880, e(0.870, 1) + 0.035], [0.870, e(0.870, 1)]], [0.480, e(0.480, 1)], [0.870, e(0.870, 1)], [0.500, e(0.480, 1) + 0.10], [0.900, e(0.870, 1) + 0.05], 34, FIN, null);
  softFin(K, [[0.880, 0.486], [0.950, 0.440, 1], [0.975, 0.506], [0.950, 0.572, 1], [0.880, 0.526]], [0.890, 0.486], [0.890, 0.526], [0.99, 0.43], [0.99, 0.585], 14, FIN, null);
  fill(BODY, lin(0.4, 0.32, 0.4, 0.70, [[0, '#3e4a60'], [0.4, '#6a7890'], [0.75, '#8c98ac'], [1, '#b8c0cc']]));
  inside(BODY, () => {
    for (let i = 0; i < 2800; i++) { const u = 0.04 + rnd() * 0.85, v = 0.32 + rnd() * 0.38; x.fillStyle = rnd() < 0.5 ? `rgba(20,26,40,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(226,232,244,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 11; i++) { const u = 0.26 + i * 0.056 + (rnd() - 0.5) * 0.01, w = 0.016 + rnd() * 0.008; for (let q = 0; q < 14; q++) { const k = q / 13, v = edgeAt(BODY, u, -1) + 0.01 + k * (edgeAt(BODY, u, 1) - edgeAt(BODY, u, -1)) * 0.72; x.fillStyle = `rgba(26,32,50,${(0.34 * (1 - k * 0.6)).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.008 + k * 0.01, v), w * W * (0.7 + rnd() * 0.6), 13, 0, 0, 7); x.fill(); } } /* the bars */
    for (let i = 0; i < 26; i++) { const u = 0.06 + rnd() * 0.16, v = 0.36 + rnd() * 0.3; x.strokeStyle = 'rgba(20,26,40,0.3)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.02, v + (rnd() - 0.5) * 0.03), ...P(u + 0.05, v + (rnd() - 0.5) * 0.02)); x.stroke(); } /* the wrinkled head */
    strokeQ(K, [0.210, 0.360], [0.250, 0.520], [0.206, 0.670], 'rgba(20,26,40,0.7)', 2.6); });
  rockPec(K, 0.214, 0.580, 0.15, 0.20, [64, 74, 94], null);
  fishEye(K, 0.130, 0.420, 13, '#a8a070', '#10141c', { pupil: 0.5 });
  jaws(K, [0.042, 0.530], [0.050, 0.580], [0.150, 0.624], { bend: 0.006, w: 8, lean: 0.001, bone: 'rgba(90,100,120,0.98)', bone2: 'rgba(130,140,158,0.98)', teeth: [[0, 0.08, 0.026, 0.0026], [0, 0.20, 0.030, 0.0028], [0, 0.34, 0.022, 0.0024], [1, 0.10, 0.026, 0.0026], [1, 0.24, 0.028, 0.0026], [1, 0.40, 0.016, 0.002], [0, 0.52, 0.012, 0.0018], [1, 0.58, 0.010, 0.0018]] });
  return relief(K.c, BODY, { zmax: 0.060, zedge: 0.008, thick: 0.8, eye: [0.130, 0.420], scaleK: 0, gloss: 0.6 });
}
PAINTED[70] = { paint: paintWolffish, swim: 'eel', pec: null };

//   Lumpsucker (289, Cyclopterus lumpus): a knobbly ball: a high humped back (the first back fin is buried in a thick
//   crest of skin), seven ridges of bony lumps running the length of the body, scaleless grey-green skin; a sucker disc
//   under the chest; small soft fins far back; the breeding male flushes orange-red underneath
function paintLumpsucker() {
  const K = canvasKit(289, 1024, 768), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.070, 0.540, 1], [0.090, 0.440], [0.160, 0.330], [0.280, 0.220, 1], [0.420, 0.200], [0.560, 0.260], [0.680, 0.380], [0.770, 0.462], [0.820, 0.474, 1], [0.820, 0.546, 1], [0.770, 0.558], [0.680, 0.640], [0.540, 0.740], [0.380, 0.790], [0.220, 0.760], [0.120, 0.670]];
  const FIN = [120, 132, 96], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  softFin(K, [[0.600, e(0.600, -1)], [0.640, e(0.600, -1) - 0.11, 1], [0.780, e(0.760, -1) - 0.06], [0.760, e(0.760, -1)]], [0.600, e(0.600, -1)], [0.760, e(0.760, -1)], [0.630, e(0.600, -1) - 0.13], [0.810, e(0.760, -1) - 0.07], 10, FIN, null);
  softFin(K, [[0.600, e(0.600, 1)], [0.640, e(0.600, 1) + 0.10, 1], [0.780, e(0.760, 1) + 0.05], [0.760, e(0.760, 1)]], [0.600, e(0.600, 1)], [0.760, e(0.760, 1)], [0.630, e(0.600, 1) + 0.12], [0.810, e(0.760, 1) + 0.06], 9, FIN, null);
  softFin(K, [[0.808, 0.480], [0.940, 0.390, 1], [0.965, 0.510], [0.940, 0.630, 1], [0.808, 0.540]], [0.820, 0.480], [0.820, 0.540], [0.985, 0.38], [0.985, 0.64], 12, FIN, null);
  fill(BODY, lin(0.4, 0.2, 0.4, 0.79, [[0, '#3e4a3a'], [0.4, '#6c7a5c'], [0.72, '#8e9870'], [1, '#d88a50']]));
  inside(BODY, () => {
    for (let i = 0; i < 4200; i++) { const u = 0.07 + rnd() * 0.75, v = 0.2 + rnd() * 0.59; x.fillStyle = rnd() < 0.5 ? `rgba(24,30,18,${(0.08 + rnd() * 0.14).toFixed(3)})` : `rgba(226,232,196,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    const lump = (u, v, r) => { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(24,30,18,0.5)'; x.beginPath(); x.ellipse(cx + 1.6, cy + 2.6, r * 1.1, r * 0.9, 0, 0, 7); x.fill(); const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r); g.addColorStop(0, '#c8d0a4'); g.addColorStop(1, '#6a7652'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r, r * 0.8, 0, 0, 7); x.fill(); };
    for (const [v0, v1, n] of [[0.330, 0.430, 12], [0.480, 0.500, 14], [0.640, 0.560, 12]]) for (let i = 0; i < n; i++) { const k = i / (n - 1), u = 0.26 + k * 0.52; lump(u, v0 + (v1 - v0) * k + Math.sin(k * 3.14) * -0.02 + (rnd() - 0.5) * 0.008, 9 - k * 3 + rnd() * 2); } /* the ridges of bony lumps */
    for (let i = 0; i < 12; i++) { const k = i / 11; lump(0.25 + k * 0.30, 0.225 + Math.pow(k - 0.4, 2) * 0.3 + 0.012, 7 + rnd() * 2); } /* along the crest */
    for (let i = 0; i < 120; i++) lump(0.12 + rnd() * 0.66, 0.26 + rnd() * 0.46, 1.6 + rnd() * 2.4);
    strokeQ(K, [0.236, 0.330], [0.280, 0.520], [0.230, 0.720], 'rgba(24,30,18,0.7)', 2.6);
    { const [cx, cy] = P(0.300, 0.770); x.fillStyle = 'rgba(120,60,30,0.6)'; x.beginPath(); x.ellipse(cx, cy, 60, 14, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(240,190,150,0.5)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, 50, 9, 0, 0, 7); x.stroke(); } /* the sucker's rim under the chest */ });
  rockPec(K, 0.240, 0.580, 0.13, 0.17, [130, 140, 100], null);
  fishEye(K, 0.160, 0.450, 17, '#c8a85c', '#1a1c10', { pupil: 0.5 });
  jaws(K, [0.072, 0.530], [0.078, 0.570], [0.150, 0.590], { bend: 0.004, w: 5, lean: 0.001, bone: 'rgba(110,122,88,0.98)', bone2: 'rgba(160,170,130,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.100, zedge: 0.010, thick: 0.95, eye: [0.160, 0.450], scaleK: 0, gloss: 0.5 });
}
PAINTED[289] = { paint: paintLumpsucker, swim: 'box', pec: null };

// (7.19.4) The salmon and their kin, each from its own photograph (iNaturalist; the sheet cold3 in the scratchpad's
// refs/; the coho from published descriptions: none came back). `salmonFins`: a salmon's set: one soft back fin at mid
// body, the small fleshy adipose fin before the tail, belly fin, pelvic at mid belly, a broad tail.
function salmonFins(K, BODY, col, o = {}) { const e = (u, s) => edgeAt(BODY, u, s) - s * 0.012, edge = o.edge || null, d0 = o.d0 ?? 0.440, an = o.an ?? 0.660, fork = o.fork ?? 0.03, sp = o.spread ?? 0.16, tu = o.tu ?? 0.862;
  softFin(K, [[d0, e(d0, -1)], [d0 + 0.03, e(d0, -1) - 0.11, 1], [d0 + 0.13, e(d0 + 0.11, -1) - 0.045], [d0 + 0.11, e(d0 + 0.11, -1)]], [d0, e(d0, -1)], [d0 + 0.11, e(d0 + 0.11, -1)], [d0 + 0.02, e(d0, -1) - 0.13], [d0 + 0.16, e(d0 + 0.11, -1) - 0.05], 11, col, edge);
  K.path([[0.740, e(0.740, -1)], [0.756, e(0.740, -1) - 0.040], [0.784, e(0.770, -1) - 0.034], [0.772, e(0.772, -1)]]); K.x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.95)`; K.x.fill(); /* the adipose fin */
  softFin(K, [[an, e(an, 1)], [an + 0.02, e(an, 1) + 0.095, 1], [an + 0.12, e(an + 0.10, 1) + 0.03], [an + 0.10, e(an + 0.10, 1)]], [an, e(an, 1)], [an + 0.10, e(an + 0.10, 1)], [an + 0.01, e(an, 1) + 0.11], [an + 0.15, e(an + 0.10, 1) + 0.035], 11, col, edge);
  softFin(K, [[0.470, e(0.470, 1)], [0.510, e(0.510, 1)], [0.540, e(0.49, 1) + 0.085, 1], [0.500, e(0.49, 1) + 0.070]], [0.472, e(0.472, 1)], [0.508, e(0.508, 1)], [0.505, e(0.49, 1) + 0.095], [0.556, e(0.49, 1) + 0.085], 7, col, edge);
  softFin(K, [[tu - 0.012, 0.5 - 0.030], [0.975, 0.5 - sp, 1], [0.975 - fork, 0.5], [0.975, 0.5 + sp, 1], [tu - 0.012, 0.5 + 0.030]], [tu, 0.472], [tu, 0.532], [0.99, 0.5 - sp * 1.1], [0.99, 0.5 + sp * 1.1], 20, col, edge); }
function salmonHead(K, g, t, b, line, pec) { strokeQ(K, [g, t + 0.02], [g + 0.036, 0.505], [g - 0.008, b - 0.02], line, 2.2); strokeQ(K, [g - 0.050, t + 0.05], [g - 0.026, 0.51], [g - 0.050, b - 0.05], line, 1.4);
  softFin(K, [[g + 0.010, 0.570], [g + 0.090, 0.580], [g + 0.120, 0.640, 1], [g + 0.060, 0.650], [g + 0.012, 0.610]], [g + 0.012, 0.574], [g + 0.014, 0.606], [g + 0.130, 0.590], [g + 0.090, 0.670], 9, pec, null); }
function salmonSkin(K, box, g, dark, light) { const { x, P, rnd, W, H } = K, [u0, v0, u1, v1] = box;
  for (let r = 0; r < 30; r++) for (let i = 0; i < 90; i++) { const u = g + 0.01 + i * 0.0076 + (r % 2) * 0.0038, v = v0 + 0.006 + r * (v1 - v0) / 31; x.strokeStyle = `rgba(${dark},0.18)`; x.lineWidth = 0.8; x.beginPath(); x.arc(...P(u, v), 3.4, -1.1, 1.1); x.stroke(); }
  for (let i = 0; i < 2200; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(${light},${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
  for (let i = 0; i < 46; i++) { const u = g + rnd() * 0.56; strokeQ(K, [u, 0.50 + rnd() * 0.10], [u + 0.05, 0.496 + rnd() * 0.10], [u + 0.10, 0.504 + rnd() * 0.10], `rgba(${light},0.2)`, 1.2 + rnd() * 2); } }
const SALMON = [[0.040, 0.510, 1], [0.090, 0.450], [0.190, 0.390], [0.340, 0.350], [0.500, 0.355], [0.670, 0.400], [0.810, 0.464], [0.862, 0.476, 1], [0.862, 0.534, 1], [0.810, 0.546], [0.670, 0.610], [0.500, 0.665], [0.340, 0.670], [0.190, 0.640], [0.090, 0.580]];
const spots = (K, n, box, r0, r1, col, pow = 1.2) => { const { x, P, rnd } = K; for (let i = 0; i < n; i++) { const u = box[0] + rnd() * (box[2] - box[0]), v = box[1] + Math.pow(rnd(), pow) * (box[3] - box[1]), r = r0 + rnd() * (r1 - r0); x.fillStyle = col; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.5), r, rnd() * 3, 0, 7); x.fill(); } };

//   Atlantic Salmon (55, Salmo salar): a clean silver torpedo with a small head; blue-green back, bright silver flank,
//   white belly; a scatter of black x-shaped spots above the lateral line only, a few on the gill cover, almost none on
//   the tail; the tail slightly forked, the stalk slender
function paintSalmonAtlantic() {
  const K = canvasKit(55, 1024, 448), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = SALMON;
  salmonFins(K, BODY, [84, 92, 96], { fork: 0.035 });
  fill(BODY, lin(0.4, 0.35, 0.4, 0.67, [[0, '#26342e'], [0.28, '#5c7068'], [0.5, '#b8c4c2'], [0.8, '#e8ecea'], [1, '#f6f6f4']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.35, 0.862, 0.67], 0.215, '20,30,26', '255,255,255');
    for (let i = 0; i < 46; i++) { const u = 0.10 + rnd() * 0.66, v = 0.37 + Math.pow(rnd(), 1.3) * 0.12, [cx, cy] = P(u, v), r = 3 + rnd() * 2.4; x.strokeStyle = 'rgba(14,16,14,0.85)'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - r, cy - r); x.lineTo(cx + r, cy + r); x.moveTo(cx + r, cy - r); x.lineTo(cx - r, cy + r); x.stroke(); }
    strokeQ(K, [0.220, 0.486], [0.540, 0.494], [0.860, 0.506], 'rgba(40,54,50,0.5)', 1.4);
    salmonHead(K, 0.215, 0.39, 0.64, 'rgba(20,30,26,0.6)', [120, 128, 128]); });
  fishEye(K, 0.126, 0.478, 12, '#c8c4a8', '#10140e', { pupil: 0.5 });
  jaws(K, [0.042, 0.510], [0.048, 0.538], [0.140, 0.560], { bend: 0.003, w: 3.2, lean: 0.001, bone: 'rgba(70,84,80,0.98)', bone2: 'rgba(200,206,204,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.6, eye: [0.126, 0.478], scaleK: 0.4, gloss: 0.9 });
}
PAINTED[55] = { paint: paintSalmonAtlantic, swim: 'tail', pec: null };

//   Chinook Salmon (56, Oncorhynchus tshawytscha): the king: the deepest and heaviest; blue-green back going to
//   silver, turning olive-brown and dull red as it runs; black spots on the back and over BOTH lobes of the tail; the
//   gums black along the lower jaw; a thick stalk
function paintSalmonChinook() {
  const K = canvasKit(56, 1024, 480), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.510, 1], [0.090, 0.440], [0.190, 0.370], [0.340, 0.325], [0.500, 0.335], [0.670, 0.390], [0.810, 0.458], [0.862, 0.470, 1], [0.862, 0.540, 1], [0.810, 0.552], [0.670, 0.630], [0.500, 0.690], [0.340, 0.695], [0.190, 0.660], [0.090, 0.590]];
  softFin(K, [[0.850, 0.470], [0.975, 0.350, 1], [0.955, 0.505], [0.975, 0.660, 1], [0.850, 0.540]], [0.862, 0.474], [0.862, 0.536], [0.99, 0.34], [0.99, 0.67], 20, [90, 84, 70], null); spots(K, 60, [0.875, 0.38, 0.965, 0.63], 2.2, 4.4, 'rgba(14,14,10,0.85)', 1);
  salmonFins(K, BODY, [90, 84, 70], { spread: 0.001, fork: 0, tu: 0.99 });
  fill(BODY, lin(0.4, 0.325, 0.4, 0.695, [[0, '#283228'], [0.28, '#5e6a50'], [0.5, '#a8a48c'], [0.72, '#c88e82'], [1, '#e6dcd2']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.325, 0.862, 0.695], 0.215, '20,26,18', '255,250,240'); spots(K, 170, [0.08, 0.335, 0.84, 0.50], 2.2, 5, 'rgba(14,14,10,0.85)', 1.4);
    strokeQ(K, [0.220, 0.494], [0.540, 0.500], [0.860, 0.506], 'rgba(40,40,30,0.5)', 1.4);
    salmonHead(K, 0.215, 0.37, 0.66, 'rgba(20,26,18,0.6)', [110, 104, 90]); });
  fishEye(K, 0.126, 0.470, 12, '#b8b08c', '#10120a', { pupil: 0.5 });
  jaws(K, [0.042, 0.508], [0.046, 0.546], [0.150, 0.574], { bend: 0.004, w: 3.6, lean: 0.001, bone: 'rgba(60,66,52,0.98)', bone2: 'rgba(20,18,14,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.08, 0.007, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.6, eye: [0.126, 0.470], scaleK: 0.4, gloss: 0.8 });
}
PAINTED[56] = { paint: paintSalmonChinook, swim: 'tail', pec: null };

//   Sockeye Salmon (57, Oncorhynchus nerka; a male on its run): the red one: the whole body scarlet, the head olive-
//   green with a pale lower jaw, the back humped behind the head, the snout hooked over; no spots at all; fins red, the
//   tail a darker red
function paintSalmonSockeye() {
  const K = canvasKit(57, 1024, 496), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.036, 0.530, 1], [0.060, 0.480], [0.130, 0.430], [0.210, 0.360], [0.330, 0.300], [0.500, 0.320], [0.670, 0.390], [0.810, 0.460], [0.862, 0.472, 1], [0.862, 0.538, 1], [0.810, 0.550], [0.670, 0.620], [0.500, 0.680], [0.340, 0.690], [0.190, 0.660], [0.090, 0.600], [0.044, 0.560]];
  salmonFins(K, BODY, [170, 30, 30], { fork: 0.03 });
  fill(BODY, lin(0.4, 0.30, 0.4, 0.69, [[0, '#8a1418'], [0.35, '#d02428'], [0.75, '#e23a34'], [1, '#c4302c']]));
  inside(BODY, () => { salmonSkin(K, [0.2, 0.30, 0.862, 0.69], 0.225, '90,8,10', '255,180,160');
    x.fillStyle = lin(0.03, 0.5, 0.25, 0.5, [[0, 'rgba(96,110,60,1)'], [0.82, 'rgba(84,100,54,1)'], [1, 'rgba(84,100,54,0)']]); x.fillRect(0, 0, W * 0.25, H);
    for (let i = 0; i < 700; i++) { const u = 0.04 + rnd() * 0.18, v = 0.42 + rnd() * 0.22; x.fillStyle = rnd() < 0.5 ? `rgba(30,40,16,${(0.1 + rnd() * 0.16).toFixed(3)})` : `rgba(200,210,150,${(0.06 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    x.fillStyle = lin(0.1, 0.56, 0.1, 0.66, [[0, 'rgba(236,232,214,0)'], [1, 'rgba(236,232,214,0.9)']]); x.fillRect(0, H * 0.56, W * 0.2, H * 0.12);
    strokeQ(K, [0.230, 0.490], [0.540, 0.500], [0.860, 0.506], 'rgba(110,10,14,0.5)', 1.4);
    salmonHead(K, 0.225, 0.37, 0.66, 'rgba(30,40,16,0.7)', [190, 44, 40]); });
  fishEye(K, 0.130, 0.500, 12, '#d8c890', '#141a08', { pupil: 0.5 });
  jaws(K, [0.036, 0.536], [0.050, 0.578], [0.150, 0.596], { bend: 0.012, w: 3.6, lean: 0.001, bone: 'rgba(70,84,44,0.98)', bone2: 'rgba(226,222,200,0.98)', teeth: [...Array(12)].map((_, i) => [i % 2, 0.06 + i * 0.07, 0.009, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.6, eye: [0.130, 0.500], scaleK: 0.4, gloss: 0.7 });
}
PAINTED[57] = { paint: paintSalmonSockeye, swim: 'tail', pec: null };

//   Pink Salmon (291, Oncorhynchus gorbuscha; a male on its run): the smallest; a tall hump behind the head (the
//   humpback), olive-grey back, a pink flush along the flank, white belly; LARGE oval black blotches on the back and
//   all over the tail; very fine scales
function paintSalmonPink() {
  const K = canvasKit(291, 1024, 512), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.036, 0.540, 1], [0.070, 0.480], [0.140, 0.430], [0.220, 0.330], [0.340, 0.270, 1], [0.500, 0.310], [0.670, 0.390], [0.810, 0.462], [0.862, 0.474, 1], [0.862, 0.538, 1], [0.810, 0.550], [0.670, 0.615], [0.500, 0.670], [0.340, 0.680], [0.190, 0.655], [0.090, 0.605]];
  softFin(K, [[0.850, 0.474], [0.975, 0.360, 1], [0.950, 0.506], [0.975, 0.650, 1], [0.850, 0.538]], [0.862, 0.478], [0.862, 0.534], [0.99, 0.35], [0.99, 0.66], 20, [104, 104, 90], null); spots(K, 24, [0.880, 0.39, 0.960, 0.62], 5, 9, 'rgba(14,14,10,0.85)', 1);
  salmonFins(K, BODY, [104, 104, 90], { spread: 0.001, fork: 0, tu: 0.99, d0: 0.47 });
  fill(BODY, lin(0.4, 0.27, 0.4, 0.68, [[0, '#2e3628'], [0.3, '#667058'], [0.5, '#c8a8a8'], [0.68, '#e6c0c2'], [1, '#f6f4f0']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.27, 0.862, 0.68], 0.225, '24,30,20', '255,246,246'); spots(K, 44, [0.24, 0.285, 0.84, 0.44], 5, 10, 'rgba(14,14,10,0.8)', 1.5);
    strokeQ(K, [0.230, 0.500], [0.540, 0.504], [0.860, 0.508], 'rgba(50,50,40,0.5)', 1.4);
    salmonHead(K, 0.225, 0.40, 0.66, 'rgba(24,30,20,0.6)', [130, 130, 116]); });
  fishEye(K, 0.130, 0.506, 12, '#c8c098', '#12140a', { pupil: 0.5 });
  jaws(K, [0.036, 0.544], [0.050, 0.582], [0.150, 0.600], { bend: 0.010, w: 3.4, lean: 0.001, bone: 'rgba(70,80,60,0.98)', bone2: 'rgba(220,214,206,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.08, 0.008, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.054, zedge: 0.008, thick: 0.55, eye: [0.130, 0.506], scaleK: 0.2, gloss: 0.8 });
}
PAINTED[291] = { paint: paintSalmonPink, swim: 'tail', pec: null };

//   Coho Salmon (292, Oncorhynchus kisutch; from published descriptions: no photograph came back): the silver: a
//   bright silver flank under a dark blue-green back; small black spots on the back and on the UPPER lobe of the tail
//   only; the gums white at the base of the teeth (the chinook's are black); a nearly square tail
function paintSalmonCoho() {
  const K = canvasKit(292, 1024, 448), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = SALMON;
  softFin(K, [[0.850, 0.474], [0.975, 0.350, 1], [0.962, 0.505], [0.975, 0.660, 1], [0.850, 0.536]], [0.862, 0.478], [0.862, 0.532], [0.99, 0.34], [0.99, 0.67], 20, [76, 88, 100], null); spots(K, 26, [0.880, 0.38, 0.962, 0.49], 2, 4, 'rgba(10,12,14,0.85)', 1);
  salmonFins(K, BODY, [76, 88, 100], { spread: 0.001, fork: 0, tu: 0.99 });
  fill(BODY, lin(0.4, 0.35, 0.4, 0.67, [[0, '#182838'], [0.26, '#3e5a70'], [0.46, '#aebcc6'], [0.8, '#eef0f0'], [1, '#f8f8f6']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.35, 0.862, 0.67], 0.215, '14,24,36', '255,255,255'); spots(K, 70, [0.12, 0.36, 0.84, 0.455], 1.8, 3.8, 'rgba(10,12,14,0.85)', 1.3);
    strokeQ(K, [0.220, 0.486], [0.540, 0.494], [0.860, 0.506], 'rgba(30,46,60,0.5)', 1.4);
    salmonHead(K, 0.215, 0.39, 0.64, 'rgba(14,24,36,0.6)', [120, 132, 144]); });
  fishEye(K, 0.126, 0.478, 12, '#c4c8c0', '#0c1218', { pupil: 0.5 });
  jaws(K, [0.042, 0.510], [0.046, 0.542], [0.144, 0.564], { bend: 0.004, w: 3.4, lean: 0.001, bone: 'rgba(50,70,88,0.98)', bone2: 'rgba(244,244,240,0.98)', teeth: [...Array(8)].map((_, i) => [i % 2, 0.1 + i * 0.1, 0.007, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.6, eye: [0.126, 0.478], scaleK: 0.4, gloss: 0.68 });
}
PAINTED[292] = { paint: paintSalmonCoho, swim: 'tail', pec: null };

//   Steelhead (293, Oncorhynchus mykiss; the sea-run rainbow trout): a slimmer, rounder-headed fish; steel-blue back,
//   silver side with a faint pink band along it; peppered everywhere with small black spots: back, flank, the back fin
//   and the whole square tail
function paintSteelhead() {
  const K = canvasKit(293, 1024, 432), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.045, 0.510, 1], [0.090, 0.450], [0.190, 0.400], [0.340, 0.368], [0.500, 0.372], [0.670, 0.410], [0.810, 0.466], [0.862, 0.476, 1], [0.862, 0.534, 1], [0.810, 0.544], [0.670, 0.600], [0.500, 0.650], [0.340, 0.655], [0.190, 0.630], [0.090, 0.575]];
  softFin(K, [[0.850, 0.476], [0.975, 0.370, 1], [0.966, 0.505], [0.975, 0.640, 1], [0.850, 0.534]], [0.862, 0.480], [0.862, 0.530], [0.99, 0.36], [0.99, 0.65], 20, [112, 124, 130], null); spots(K, 110, [0.872, 0.39, 0.968, 0.62], 1.4, 2.8, 'rgba(10,12,14,0.85)', 1);
  salmonFins(K, BODY, [112, 124, 130], { spread: 0.001, fork: 0, tu: 0.99 }); spots(K, 40, [0.45, 0.25, 0.58, 0.36], 1.4, 2.6, 'rgba(10,12,14,0.8)', 1);
  fill(BODY, lin(0.4, 0.368, 0.4, 0.655, [[0, '#283844'], [0.26, '#5e7684'], [0.44, '#b8c2c6'], [0.52, '#dcbcc0'], [0.62, '#e2e6e6'], [1, '#f6f6f4']]));
  inside(BODY, () => { salmonSkin(K, [0.045, 0.368, 0.862, 0.655], 0.215, '18,28,36', '255,255,255'); spots(K, 520, [0.06, 0.375, 0.85, 0.56], 1.3, 2.8, 'rgba(10,12,14,0.85)', 1.2);
    salmonHead(K, 0.215, 0.40, 0.63, 'rgba(18,28,36,0.6)', [140, 150, 156]); x.fillStyle = 'rgba(220,150,160,0.3)'; x.beginPath(); x.ellipse(...P(0.176, 0.510), 30, 26, 0, 0, 7); x.fill(); /* the flushed gill cover */ });
  fishEye(K, 0.124, 0.482, 12, '#c8c4a4', '#0e1216', { pupil: 0.5 });
  jaws(K, [0.047, 0.512], [0.052, 0.538], [0.130, 0.556], { bend: 0.003, w: 3, lean: 0.001, bone: 'rgba(70,90,100,0.98)', bone2: 'rgba(214,218,218,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.048, zedge: 0.008, thick: 0.6, eye: [0.124, 0.482], scaleK: 0.4, gloss: 0.9 });
}
PAINTED[293] = { paint: paintSteelhead, swim: 'tail', pec: null };

//   Arctic Char (290, Salvelinus alpinus; a male held at the water's edge): dark olive-green back sprinkled with PALE
//   spots (a char has light spots on dark, never dark on light), the lower flank and belly burning orange-red; the
//   lower fins orange with a clean white leading edge; a forked tail
function paintChar() {
  const K = canvasKit(290, 1024, 448), { x, P, path, fill, lin, inside, rnd, W, H } = K, BODY = SALMON;
  salmonFins(K, BODY, [80, 84, 64], { fork: 0.05 });
  const e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  softFin(K, [[0.660, e(0.660, 1)], [0.680, e(0.660, 1) + 0.095, 1], [0.780, e(0.760, 1) + 0.03], [0.760, e(0.760, 1)]], [0.660, e(0.660, 1)], [0.760, e(0.760, 1)], [0.670, e(0.660, 1) + 0.11], [0.810, e(0.760, 1) + 0.035], 11, [226, 96, 40], null); strokeQ(K, [0.660, e(0.660, 1)], [0.668, e(0.660, 1) + 0.05], [0.680, e(0.660, 1) + 0.095], 'rgba(250,250,244,0.98)', 4);
  softFin(K, [[0.470, e(0.470, 1)], [0.510, e(0.510, 1)], [0.540, e(0.49, 1) + 0.085, 1], [0.500, e(0.49, 1) + 0.070]], [0.472, e(0.472, 1)], [0.508, e(0.508, 1)], [0.505, e(0.49, 1) + 0.095], [0.556, e(0.49, 1) + 0.085], 7, [226, 96, 40], null); strokeQ(K, [0.470, e(0.470, 1)], [0.482, e(0.49, 1) + 0.04], [0.500, e(0.49, 1) + 0.070], 'rgba(250,250,244,0.98)', 4);
  fill(BODY, lin(0.4, 0.35, 0.4, 0.67, [[0, '#28301e'], [0.34, '#4e5a3a'], [0.56, '#8a7a4e'], [0.74, '#e0702c'], [1, '#ee5a22']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.35, 0.862, 0.67], 0.215, '18,22,10', '255,230,200'); spots(K, 190, [0.20, 0.37, 0.85, 0.58], 2, 4.4, 'rgba(244,226,196,0.9)', 1);
    strokeQ(K, [0.220, 0.486], [0.540, 0.494], [0.860, 0.506], 'rgba(20,24,12,0.5)', 1.4);
    salmonHead(K, 0.215, 0.39, 0.64, 'rgba(18,22,10,0.6)', [226, 100, 44]); });
  fishEye(K, 0.126, 0.478, 12, '#c8b888', '#10120a', { pupil: 0.5 });
  jaws(K, [0.042, 0.510], [0.048, 0.542], [0.146, 0.566], { bend: 0.004, w: 3.4, lean: 0.001, bone: 'rgba(60,66,44,0.98)', bone2: 'rgba(236,226,206,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.6, eye: [0.126, 0.478], scaleK: 0.2, gloss: 0.75 });
}
PAINTED[290] = { paint: paintChar, swim: 'tail', pec: null };

//   Capelin (294, Mallotus villosus; photographed in a school over sand): a small slim smelt: translucent olive-green
//   back, a bright silver flank with a soft dark line where back meets side, white belly; large eye; a small adipose
//   fin; a neatly forked tail; the male carries a ridge of raised hairy scales along the side
function paintCapelin() {
  const K = canvasKit(294, 1024, 352), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.510, 1], [0.090, 0.460], [0.200, 0.420], [0.360, 0.400], [0.520, 0.406], [0.690, 0.440], [0.820, 0.474], [0.868, 0.482, 1], [0.868, 0.528, 1], [0.820, 0.536], [0.690, 0.572], [0.520, 0.612], [0.360, 0.620], [0.200, 0.604], [0.090, 0.560]];
  salmonFins(K, BODY, [150, 160, 140], { fork: 0.07, spread: 0.19, tu: 0.868, d0: 0.47, an: 0.68 });
  fill(BODY, lin(0.4, 0.40, 0.4, 0.62, [[0, '#4a5632'], [0.3, '#84905e'], [0.42, '#3e4a3a'], [0.5, '#d6dcd8'], [1, '#f6f6f4']]));
  inside(BODY, () => { salmonSkin(K, [0.04, 0.40, 0.868, 0.62], 0.200, '30,38,20', '255,255,255');
    for (let i = 0; i < 90; i++) { const u = 0.26 + i * 0.0064; needle(K, u, 0.492 + (u - 0.26) * 0.02, 0.004, -0.014, 0.0014, 'rgba(210,216,206,0.7)'); } /* the male's ridge of hairy scales */
    salmonHead(K, 0.200, 0.43, 0.60, 'rgba(30,38,20,0.6)', [170, 178, 160]); });
  fishEye(K, 0.120, 0.490, 15, '#d8dcd4', '#10140c', { pupil: 0.52 });
  jaws(K, [0.044, 0.506], [0.042, 0.530], [0.120, 0.548], { bend: 0.002, w: 2.8, lean: 0.0008, bone: 'rgba(90,100,70,0.98)', bone2: 'rgba(214,218,210,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.007, thick: 0.6, eye: [0.120, 0.490], scaleK: 0.2, gloss: 0.9 });
}
PAINTED[294] = { paint: paintCapelin, swim: 'tail', pec: null };

// (7.19.5) More of the cold and temperate water, each from its own photograph (iNaturalist; the sheets cold3 and cold4 in
// the scratchpad's refs/). `bassBody`: scale rows and fine grain for a scaled, bass-shaped fish in its own colours.
function bassSkin(K, box, g, dark, light, sc = 5) { const { x, P, rnd, W, H } = K, [u0, v0, u1, v1] = box, rows = Math.round((v1 - v0) * H / (sc * 1.75));
  for (let r = 0; r < rows; r++) for (let i = 0; i < 70; i++) { const u = g + 0.006 + i * (sc * 1.9 / W) + (r % 2) * (sc * 0.95 / W); if (u > u1) break; const v = v0 + 0.006 + r * (v1 - v0) / (rows + 1); x.strokeStyle = `rgba(${dark},0.26)`; x.lineWidth = 1; x.beginPath(); x.arc(...P(u, v), sc, -1.1, 1.1); x.stroke(); }
  for (let i = 0; i < 2400; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.05 + rnd() * 0.11).toFixed(3)})` : `rgba(${light},${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); } }
const BASS = [[0.040, 0.520, 1], [0.090, 0.450], [0.190, 0.375], [0.330, 0.330], [0.490, 0.335], [0.650, 0.390], [0.790, 0.458], [0.846, 0.472, 1], [0.846, 0.542, 1], [0.790, 0.556], [0.650, 0.620], [0.490, 0.680], [0.330, 0.690], [0.190, 0.660], [0.090, 0.596]];

//   European Seabass (296, Dicentrarchus labrax): a lean silver hunter: grey-blue to olive back, bright silver flank,
//   white belly; a dusky blotch at the upper corner of the gill cover; two separate back fins; a moderately forked
//   tail, dusky; large mouth
function paintSeabass() {
  const K = canvasKit(296, 1024, 512), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = BASS;
  rockFins(K, BODY, { fin: [84, 100, 108], spine: 'rgba(170,186,194,0.95)', edge: null, sp: [0.300, 0.490, 9, 0.120], so: [0.540, 0.720, 0.110], an: [0.590, 0.720, 0.095], tail: [0.846, 0.478, 0.536, 0.160, 0.050], pv: 0.300 });
  fill(BODY, lin(0.4, 0.33, 0.4, 0.69, [[0, '#2c3c44'], [0.28, '#62787e'], [0.5, '#b4c2c4'], [0.8, '#e8eeec'], [1, '#f8f8f6']]));
  inside(BODY, () => { bassSkin(K, [0.04, 0.33, 0.846, 0.69], 0.235, '20,32,38', '255,255,255', 5);
    for (let q = 0; q < 5; q++) { x.fillStyle = 'rgba(14,20,24,0.22)'; x.beginPath(); x.ellipse(...P(0.226, 0.440), 22 - q * 3, 16 - q * 2, 0.3, 0, 7); x.fill(); }
    strokeQ(K, [0.240, 0.440], [0.520, 0.452], [0.844, 0.506], 'rgba(20,32,38,0.6)', 1.6);
    rockHead(K, { g: 0.240, t: 0.37, b: 0.66, line: 'rgba(20,32,38,0.6)', spine: 'rgba(190,204,210,0.9)' }); });
  rockPec(K, 0.246, 0.560, 0.12, 0.10, [110, 126, 132], null);
  fishEye(K, 0.138, 0.468, 15, '#d0d4c8', '#0e1418', { pupil: 0.5 });
  jaws(K, [0.042, 0.516], [0.046, 0.552], [0.150, 0.584], { bend: 0.004, w: 4, lean: 0.001, bone: 'rgba(70,88,96,0.98)', bone2: 'rgba(214,222,222,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.55, eye: [0.138, 0.468], scaleK: 0.5, gloss: 0.8 });
}
PAINTED[296] = { paint: paintSeabass, swim: 'tail', pec: null };

//   Atlantic Striped Bass (58, Morone saxatilis): heavier than the seabass; olive-green back, brassy-silver flank ruled
//   with seven or eight narrow black stripes from gill to tail, the lower ones broken; white belly; a broad square-cut
//   tail
function paintStripedBass() {
  const K = canvasKit(58, 1024, 528), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.520, 1], [0.090, 0.445], [0.190, 0.365], [0.330, 0.315], [0.490, 0.325], [0.650, 0.385], [0.790, 0.456], [0.846, 0.470, 1], [0.846, 0.544, 1], [0.790, 0.558], [0.650, 0.630], [0.490, 0.695], [0.330, 0.705], [0.190, 0.670], [0.090, 0.600]];
  rockFins(K, BODY, { fin: [80, 90, 70], spine: 'rgba(170,180,150,0.95)', edge: null, sp: [0.300, 0.480, 9, 0.115], so: [0.530, 0.720, 0.110], an: [0.590, 0.720, 0.095], tail: [0.846, 0.476, 0.538, 0.165, 0.036], pv: 0.300 });
  fill(BODY, lin(0.4, 0.315, 0.4, 0.705, [[0, '#2a3420'], [0.28, '#626c44'], [0.5, '#b8b894'], [0.8, '#eceade'], [1, '#f8f8f4']]));
  inside(BODY, () => { bassSkin(K, [0.04, 0.315, 0.846, 0.705], 0.235, '22,28,14', '255,252,236', 5.6);
    for (let i = 0; i < 8; i++) { const v0 = 0.350 + i * 0.036, lower = i > 4; for (let s = 0; s < 34; s++) { if (lower && rnd() < 0.3) continue; const u = 0.245 + s * 0.0176, v = v0 + (u - 0.245) * (0.5 - v0) * 0.36 + (rnd() - 0.5) * 0.003; x.strokeStyle = `rgba(14,16,10,${(0.7 + rnd() * 0.2).toFixed(2)})`; x.lineWidth = 4.4 - i * 0.25; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.013, v + (0.5 - v0) * 0.005)); x.stroke(); } } /* the stripes: each a run of dark scale centres */
    rockHead(K, { g: 0.240, t: 0.36, b: 0.67, line: 'rgba(22,28,14,0.6)', spine: 'rgba(190,196,170,0.9)' }); });
  rockPec(K, 0.246, 0.570, 0.12, 0.10, [120, 126, 100], null);
  fishEye(K, 0.138, 0.466, 15, '#d8c890', '#12160a', { pupil: 0.5 });
  jaws(K, [0.042, 0.514], [0.046, 0.552], [0.150, 0.586], { bend: 0.004, w: 4, lean: 0.001, bone: 'rgba(80,90,62,0.98)', bone2: 'rgba(220,220,200,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.058, zedge: 0.008, thick: 0.55, eye: [0.138, 0.466], scaleK: 0.5, gloss: 0.75 });
}
PAINTED[58] = { paint: paintStripedBass, swim: 'tail', pec: null };

//   Black Sea Bass (297, Centropristis striata): stout, with a high back; smoky brown-black, every scale with a pale
//   blue-white centre so the flank reads as rows of dots, crossed by broad darker bars; the back fin streaked with white
//   and tipped with fleshy tabs; an orange-rimmed eye; a round tail whose top ray runs out into a streamer
function paintBlackSeaBass() {
  const K = canvasKit(297, 1024, 592), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.045, 0.530, 1], [0.090, 0.440], [0.180, 0.350], [0.320, 0.295], [0.480, 0.305], [0.640, 0.380], [0.770, 0.452], [0.830, 0.468, 1], [0.830, 0.548, 1], [0.770, 0.564], [0.640, 0.640], [0.480, 0.700], [0.320, 0.715], [0.180, 0.685], [0.090, 0.610]];
  rockFins(K, BODY, { fin: [40, 30, 34], spine: 'rgba(230,226,220,0.95)', edge: 'rgba(214,220,230,0.5)', sp: [0.260, 0.510, 10, 0.130], so: [0.530, 0.730, 0.130], an: [0.570, 0.720, 0.120], tail: [0.830, 0.476, 0.540, 0.150, -0.016], pv: 0.290 });
  strokeQ(K, [0.960, 0.360], [0.985, 0.330], [0.998, 0.290], 'rgba(60,46,50,0.95)', 3);
  fill(BODY, lin(0.4, 0.295, 0.4, 0.715, [[0, '#1a1214'], [0.5, '#3a2a2c'], [1, '#5a4a48']]));
  inside(BODY, () => {
    for (let b = 0; b < 6; b++) { const u = 0.30 + b * 0.090; x.fillStyle = 'rgba(8,4,6,0.42)'; x.fillRect(u * W, 0, W * 0.046, H); }
    for (let r = 0; r < 22; r++) for (let i = 0; i < 56; i++) { const u = 0.245 + i * 0.0106 + (r % 2) * 0.0053, v = 0.305 + r * 0.0185, [cx, cy] = P(u, v); x.fillStyle = `rgba(206,220,236,${(0.45 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(cx, cy, 2.6, 3.4, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(4,2,4,0.5)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, 5.4, -1.1, 1.1); x.stroke(); }
    x.fillStyle = lin(0.04, 0.5, 0.25, 0.5, [[0, 'rgba(60,40,40,0.9)'], [0.8, 'rgba(50,34,36,0.7)'], [1, 'rgba(50,34,36,0)']]); x.fillRect(0, 0, W * 0.25, H);
    rockHead(K, { g: 0.250, t: 0.34, b: 0.69, line: 'rgba(4,2,4,0.8)', spine: 'rgba(120,100,104,0.9)' }); });
  rockPec(K, 0.256, 0.570, 0.14, 0.13, [50, 38, 42], null);
  fishEye(K, 0.146, 0.460, 17, '#e87830', '#120808', { pupil: 0.5 });
  jaws(K, [0.047, 0.526], [0.050, 0.566], [0.150, 0.600], { bend: 0.005, w: 4.6, lean: 0.001, bone: 'rgba(70,50,52,0.98)', bone2: 'rgba(120,96,96,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.55, eye: [0.146, 0.460], scaleK: 0.5, gloss: 0.6 });
}
PAINTED[297] = { paint: paintBlackSeaBass, swim: 'row', pec: null };

//   Atlantic Horse Mackerel (295, Trachurus trachurus): a slim silver scad: grey-green back, silver flank; a line of
//   tall bony shields along the whole lateral line, which drops in a step below the second back fin; a black spot on
//   the gill cover's edge; a large eye; a slender stalk and a deeply forked, yellowish tail
function paintHorseMackerel() {
  const K = canvasKit(295, 1024, 432), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.510, 1], [0.090, 0.450], [0.190, 0.395], [0.330, 0.365], [0.490, 0.375], [0.660, 0.425], [0.810, 0.480], [0.872, 0.492, 1], [0.872, 0.520, 1], [0.810, 0.530], [0.660, 0.585], [0.490, 0.640], [0.330, 0.650], [0.190, 0.625], [0.090, 0.570]];
  rockFins(K, BODY, { fin: [150, 150, 96], spine: 'rgba(196,200,180,0.95)', edge: null, sp: [0.300, 0.420, 8, 0.095], so: [0.450, 0.820, 0.075], an: [0.500, 0.820, 0.065], tail: [0.872, 0.494, 0.518, 0.190, 0.085], pv: 0.290 });
  fill(BODY, lin(0.4, 0.365, 0.4, 0.65, [[0, '#2e3e36'], [0.28, '#66807a'], [0.48, '#b8c6c4'], [0.8, '#ecf0ee'], [1, '#f8f8f6']]));
  inside(BODY, () => { bassSkin(K, [0.04, 0.365, 0.872, 0.65], 0.225, '20,32,28', '255,255,255', 4);
    const ll = (u) => u < 0.50 ? 0.445 + Math.sin((u - 0.22) / 0.28 * 1.57) * -0.012 : u < 0.58 ? 0.433 + (u - 0.50) / 0.08 * 0.068 : 0.501 + (u - 0.58) * 0.012;
    for (let i = 0; i < 72; i++) { const u = 0.235 + i * 0.0088, v = ll(u), [cx, cy] = P(u, v), h = u > 0.58 ? 11 - (u - 0.58) * 14 : 8; x.fillStyle = 'rgba(210,220,214,0.9)'; x.beginPath(); x.moveTo(cx, cy - h); x.lineTo(cx + 5, cy); x.lineTo(cx, cy + h); x.lineTo(cx - 3, cy); x.closePath(); x.fill(); x.strokeStyle = 'rgba(30,44,40,0.7)'; x.lineWidth = 1; x.stroke(); } /* the shields */
    x.fillStyle = 'rgba(8,10,10,0.9)'; x.beginPath(); x.ellipse(...P(0.228, 0.452), 9, 8, 0, 0, 7); x.fill();
    rockHead(K, { g: 0.230, t: 0.40, b: 0.63, line: 'rgba(20,32,28,0.6)', spine: 'rgba(0,0,0,0)' }); });
  rockPec(K, 0.236, 0.540, 0.15, 0.07, [170, 176, 150], null);
  fishEye(K, 0.132, 0.484, 18, '#d8dcd0', '#0c1210', { pupil: 0.52 });
  jaws(K, [0.044, 0.504], [0.044, 0.536], [0.124, 0.560], { bend: 0.003, w: 3.2, lean: 0.001, bone: 'rgba(70,90,84,0.98)', bone2: 'rgba(214,222,218,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.007, thick: 0.6, eye: [0.132, 0.484], scaleK: 0.3, gloss: 0.85 });
}
PAINTED[295] = { paint: paintHorseMackerel, swim: 'stiff', pec: null };

//   Patagonian Toothfish (75, Dissostichus eleginoides; a landed head, close): a long deep-water hunter: a big flat-
//   topped head, a wide mouth with the lower jaw jutting, two rows of canine teeth; huge glassy eye; grey-brown with
//   darker blotches, a sheen like wet clay; two back fins, the second very long, and broad fan pectorals
function paintToothfish() {
  const K = canvasKit(75, 1024, 448), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.500, 1], [0.080, 0.430], [0.180, 0.380], [0.320, 0.360], [0.500, 0.375], [0.680, 0.420], [0.810, 0.466], [0.862, 0.478, 1], [0.862, 0.534, 1], [0.810, 0.544], [0.680, 0.590], [0.500, 0.640], [0.320, 0.660], [0.180, 0.650], [0.080, 0.590]];
  rockFins(K, BODY, { fin: [74, 66, 62], spine: 'rgba(150,140,134,0.95)', edge: null, sp: [0.270, 0.380, 8, 0.080], so: [0.410, 0.800, 0.085], an: [0.470, 0.800, 0.080], tail: [0.862, 0.484, 0.530, 0.120, 0.004], pv: 0.250 });
  fill(BODY, lin(0.4, 0.36, 0.4, 0.66, [[0, '#2e2a28'], [0.4, '#5e5650'], [0.75, '#857c74'], [1, '#c6c0b8']]));
  inside(BODY, () => { bassSkin(K, [0.035, 0.36, 0.862, 0.66], 0.245, '18,14,12', '226,218,208', 4.4);
    for (let i = 0; i < 70; i++) { const u = 0.1 + rnd() * 0.74, v = 0.37 + Math.pow(rnd(), 1.2) * 0.2, r = 8 + rnd() * 20; x.fillStyle = `rgba(20,16,14,${(0.08 + rnd() * 0.14).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.5, r * 0.8, rnd() * 3, 0, 7); x.fill(); }
    strokeQ(K, [0.250, 0.450], [0.540, 0.462], [0.860, 0.504], 'rgba(200,190,180,0.4)', 1.6); strokeQ(K, [0.560, 0.560], [0.720, 0.546], [0.860, 0.524], 'rgba(200,190,180,0.3)', 1.2);
    rockHead(K, { g: 0.250, t: 0.39, b: 0.64, line: 'rgba(18,14,12,0.7)', spine: 'rgba(0,0,0,0)' }); });
  rockPec(K, 0.256, 0.550, 0.16, 0.15, [90, 80, 74], null);
  fishEye(K, 0.136, 0.452, 21, '#8a8e94', '#0a0808', { pupil: 0.62 });
  jaws(K, [0.040, 0.488], [0.034, 0.530], [0.180, 0.580], { bend: 0.005, w: 4.6, lean: 0.001, bone: 'rgba(80,70,66,0.98)', bone2: 'rgba(170,160,150,0.98)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.05 + i * 0.05, i < 5 ? 0.020 : 0.010, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.7, eye: [0.136, 0.452], scaleK: 0.3, gloss: 0.75 });
}
PAINTED[75] = { paint: paintToothfish, swim: 'tail', pec: null };

//   California Sheephead (71, Semicossyphus pulcher; a male): a big blunt wrasse in three blocks of colour: a black
//   head with a white chin, a brick-red middle, a black rear and tail; a steep forehead with a bump; heavy lips and
//   protruding dog teeth; the tail's corners drawn out
function paintSheephead() {
  const K = canvasKit(71, 1024, 592), { x, P, path, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.560, 1], [0.060, 0.440], [0.110, 0.340], [0.200, 0.290], [0.340, 0.285], [0.500, 0.310], [0.650, 0.380], [0.780, 0.452], [0.836, 0.468, 1], [0.836, 0.548, 1], [0.780, 0.562], [0.650, 0.630], [0.500, 0.695], [0.340, 0.715], [0.200, 0.700], [0.100, 0.650]];
  const e = (u, s) => edgeAt(BODY, u, s) - s * 0.012, BLK = [20, 18, 22];
  softFin(K, [[0.230, e(0.230, -1)], [0.270, e(0.230, -1) - 0.07, 1], [0.620, e(0.600, -1) - 0.08], [0.740, e(0.700, -1) - 0.13, 1], [0.760, e(0.760, -1)]], [0.230, e(0.230, -1)], [0.760, e(0.760, -1)], [0.260, e(0.230, -1) - 0.10], [0.790, e(0.760, -1) - 0.15], 30, BLK, null);
  softFin(K, [[0.540, e(0.540, 1)], [0.580, e(0.540, 1) + 0.08], [0.730, e(0.700, 1) + 0.13, 1], [0.760, e(0.760, 1)]], [0.540, e(0.540, 1)], [0.760, e(0.760, 1)], [0.560, e(0.540, 1) + 0.10], [0.790, e(0.760, 1) + 0.15], 16, BLK, null);
  softFin(K, [[0.824, 0.474], [0.985, 0.350, 1], [0.940, 0.508], [0.985, 0.666, 1], [0.824, 0.542]], [0.836, 0.476], [0.836, 0.540], [0.995, 0.34], [0.995, 0.675], 18, BLK, 'rgba(230,230,236,0.35)');
  softFin(K, [[0.300, e(0.300, 1)], [0.340, e(0.340, 1)], [0.370, e(0.32, 1) + 0.10, 1], [0.320, e(0.32, 1) + 0.08]], [0.302, e(0.302, 1)], [0.338, e(0.338, 1)], [0.330, e(0.32, 1) + 0.11], [0.380, e(0.32, 1) + 0.10], 6, [200, 70, 40], null);
  fill(BODY, lin(0.4, 0.285, 0.4, 0.715, [[0, '#b83a22'], [0.5, '#dc5a34'], [1, '#e87a50']]));
  inside(BODY, () => { bassSkin(K, [0.05, 0.285, 0.836, 0.715], 0.27, '90,20,10', '255,200,170', 7.4);
    x.fillStyle = lin(0.585, 0.5, 0.66, 0.46, [[0, 'rgba(18,16,20,0)'], [0.5, 'rgba(18,16,20,0.9)'], [1, 'rgba(18,16,20,1)']]); x.fillRect(W * 0.56, 0, W * 0.4, H); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(18,16,20,0.5)'; x.beginPath(); x.ellipse(...P(0.585 + rnd() * 0.04, 0.33 + rnd() * 0.34), 5 + rnd() * 6, 4 + rnd() * 5, 0, 0, 7); x.fill(); }
    x.fillStyle = lin(0.250, 0.5, 0.312, 0.56, [[0, 'rgba(22,20,26,1)'], [0.6, 'rgba(22,20,26,0.9)'], [1, 'rgba(22,20,26,0)']]); x.fillRect(0, 0, W * 0.34, H); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(22,20,26,0.5)'; x.beginPath(); x.ellipse(...P(0.285 + rnd() * 0.03, 0.30 + rnd() * 0.40), 5 + rnd() * 6, 4 + rnd() * 5, 0, 0, 7); x.fill(); } /* the black head: its edge ragged, scale by scale */
    path([[0.040, 0.610], [0.110, 0.590], [0.200, 0.630], [0.260, 0.720], [0.100, 0.740]]); x.fillStyle = '#f0ece6'; x.fill(); /* the white chin */
    for (let i = 0; i < 1200; i++) { const u = 0.05 + rnd() * 0.24, v = 0.29 + rnd() * 0.3; x.fillStyle = `rgba(120,116,130,${(0.06 + rnd() * 0.1).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    strokeQ(K, [0.256, 0.330], [0.300, 0.510], [0.262, 0.690], 'rgba(0,0,0,0.8)', 2.6); });
  rockPec(K, 0.290, 0.560, 0.14, 0.12, [206, 76, 44], null);
  fishEye(K, 0.170, 0.440, 14, '#c83c2c', '#0a0808', { pupil: 0.5 });
  jaws(K, [0.050, 0.556], [0.056, 0.600], [0.130, 0.620], { bend: 0.004, w: 7, lean: 0.001, bone: 'rgba(36,32,40,0.98)', bone2: 'rgba(240,236,230,0.98)', teeth: [[0, 0.12, 0.022, 0.0026], [0, 0.34, 0.018, 0.0024], [1, 0.14, 0.022, 0.0026], [1, 0.38, 0.016, 0.0022]] });
  return relief(K.c, BODY, { zmax: 0.068, zedge: 0.008, thick: 0.55, eye: [0.170, 0.440], scaleK: 0.6, gloss: 0.6 });
}
PAINTED[71] = { paint: paintSheephead, swim: 'row', pec: null };

//   Garibaldi (72, Hypsypops rubicundus): a deep oval damselfish, entirely blazing orange, a shade deeper on the back
//   and the fins' edges; a small head with a steep forehead and a tiny mouth; the tail two rounded lobes like a heart;
//   back and belly fins end in long rounded lobes
function paintGaribaldi() {
  const K = canvasKit(72, 1024, 720), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.540, 1], [0.080, 0.430], [0.150, 0.310], [0.280, 0.230], [0.440, 0.230], [0.590, 0.310], [0.710, 0.430], [0.770, 0.470, 1], [0.770, 0.550, 1], [0.710, 0.590], [0.590, 0.690], [0.440, 0.770], [0.280, 0.780], [0.160, 0.720], [0.090, 0.630]];
  const e = (u, s) => edgeAt(BODY, u, s) - s * 0.012, OR = [238, 110, 20];
  spinyFin(K, BODY, 0.220, 0.480, 12, 0.090, 'rgba(255,170,80,0.95)', 'rgba(232,104,18,0.95)', 0.03);
  softFin(K, [[0.480, e(0.480, -1)], [0.560, e(0.480, -1) - 0.16], [0.720, e(0.640, -1) - 0.19, 1], [0.740, e(0.690, -1) - 0.02], [0.690, e(0.690, -1)]], [0.480, e(0.480, -1)], [0.690, e(0.690, -1)], [0.560, e(0.480, -1) - 0.20], [0.780, e(0.690, -1) - 0.10], 14, OR, null);
  softFin(K, [[0.480, e(0.480, 1)], [0.560, e(0.480, 1) + 0.15], [0.720, e(0.640, 1) + 0.18, 1], [0.740, e(0.690, 1) + 0.02], [0.690, e(0.690, 1)]], [0.480, e(0.480, 1)], [0.690, e(0.690, 1)], [0.560, e(0.480, 1) + 0.19], [0.780, e(0.690, 1) + 0.10], 13, OR, null);
  softFin(K, [[0.758, 0.476], [0.880, 0.350], [0.975, 0.360, 1], [0.900, 0.510], [0.975, 0.660, 1], [0.880, 0.670], [0.758, 0.544]], [0.770, 0.478], [0.770, 0.542], [0.99, 0.33], [0.99, 0.69], 20, OR, null);
  softFin(K, [[0.290, e(0.290, 1)], [0.330, e(0.330, 1)], [0.400, e(0.31, 1) + 0.14, 1], [0.330, e(0.31, 1) + 0.10]], [0.292, e(0.292, 1)], [0.328, e(0.328, 1)], [0.340, e(0.31, 1) + 0.15], [0.410, e(0.31, 1) + 0.14], 6, OR, null);
  fill(BODY, rad(0.38, 0.52, 0.42, [[0, '#ff9a28'], [0.6, '#f47c14'], [1, '#d85e0c']]));
  inside(BODY, () => { bassSkin(K, [0.06, 0.23, 0.77, 0.78], 0.25, '150,50,0', '255,220,150', 8.4);
    strokeQ(K, [0.250, 0.330], [0.290, 0.540], [0.250, 0.740], 'rgba(150,50,0,0.6)', 2.4); strokeQ(K, [0.260, 0.380], [0.480, 0.360], [0.700, 0.470], 'rgba(150,50,0,0.35)', 1.6); });
  rockPec(K, 0.270, 0.580, 0.16, 0.13, [246, 130, 30], null);
  fishEye(K, 0.160, 0.470, 15, '#f0c040', '#3a1400', { pupil: 0.5 });
  jaws(K, [0.062, 0.552], [0.066, 0.576], [0.110, 0.588], { bend: 0.002, w: 4, lean: 0.0008, bone: 'rgba(200,84,10,0.98)', bone2: 'rgba(250,150,50,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.062, zedge: 0.008, thick: 0.4, eye: [0.160, 0.470], scaleK: 0.6, gloss: 0.6 });
}
PAINTED[72] = { paint: paintGaribaldi, swim: 'row', pec: null };

//   Opaleye (304, Girella nigricans): an oval, perch-like grazer; dull grey-green to olive all over, paler below; its
//   mark is the eye, a clear opal blue; one or two small pale spots high on the back under the fin; a blunt snout, a
//   small mouth, a square tail
function paintOpaleye() {
  const K = canvasKit(304, 1024, 592), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.530, 1], [0.080, 0.440], [0.170, 0.350], [0.310, 0.295], [0.480, 0.305], [0.640, 0.380], [0.770, 0.455], [0.830, 0.470, 1], [0.830, 0.546, 1], [0.770, 0.562], [0.640, 0.640], [0.480, 0.705], [0.310, 0.715], [0.170, 0.680], [0.090, 0.610]];
  rockFins(K, BODY, { fin: [60, 76, 70], spine: 'rgba(130,150,140,0.95)', edge: null, sp: [0.260, 0.520, 13, 0.085], so: [0.530, 0.730, 0.100], an: [0.570, 0.720, 0.095], tail: [0.830, 0.478, 0.540, 0.150, 0.016], pv: 0.300 });
  fill(BODY, lin(0.4, 0.295, 0.4, 0.715, [[0, '#2c3a30'], [0.4, '#566a5a'], [0.75, '#7a8c7c'], [1, '#b4beb0']]));
  inside(BODY, () => { bassSkin(K, [0.05, 0.295, 0.83, 0.715], 0.245, '18,28,20', '220,236,224', 6);
    for (const u of [0.430, 0.530]) { x.fillStyle = 'rgba(232,240,230,0.9)'; x.beginPath(); x.ellipse(...P(u, 0.340 + (u - 0.43) * 0.2), 9, 7, 0, 0, 7); x.fill(); }
    strokeQ(K, [0.250, 0.430], [0.520, 0.440], [0.828, 0.506], 'rgba(18,28,20,0.5)', 1.6);
    rockHead(K, { g: 0.250, t: 0.34, b: 0.69, line: 'rgba(18,28,20,0.7)', spine: 'rgba(0,0,0,0)' }); });
  rockPec(K, 0.256, 0.570, 0.13, 0.11, [76, 92, 84], null);
  fishEye(K, 0.150, 0.470, 16, '#58c8e6', '#0a1418', { pupil: 0.48 });
  jaws(K, [0.052, 0.540], [0.056, 0.562], [0.106, 0.574], { bend: 0.002, w: 4, lean: 0.0008, bone: 'rgba(60,78,66,0.98)', bone2: 'rgba(140,156,144,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.062, zedge: 0.008, thick: 0.5, eye: [0.150, 0.470], scaleK: 0.5, gloss: 0.6 });
}
PAINTED[304] = { paint: paintOpaleye, swim: 'row', pec: null };

//   Kelp Bass (303, Paralabrax clathratus): a calico: olive-brown back broken by rows of squarish white blotches, a
//   cream belly, yellow fins and tail; a pointed head with yellow-brown lines over the cheek; the third and fourth
//   back spines the tallest by far; a big mouth
function paintKelpBass() {
  const K = canvasKit(303, 1024, 528), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = BASS;
  rockFins(K, BODY, { fin: [190, 170, 70], spine: 'rgba(236,226,170,0.95)', edge: null, sp: [0.270, 0.500, 10, 0.110], so: [0.530, 0.730, 0.105], an: [0.590, 0.720, 0.095], tail: [0.846, 0.478, 0.536, 0.150, 0.012], pv: 0.300 });
  needle(K, 0.322, edgeAt(BODY, 0.322, -1) + 0.01, 0.022, -0.180, 0.0036, 'rgba(236,226,170,0.95)'); needle(K, 0.346, edgeAt(BODY, 0.346, -1) + 0.01, 0.026, -0.170, 0.0036, 'rgba(236,226,170,0.95)');
  fill(BODY, lin(0.4, 0.33, 0.4, 0.69, [[0, '#3e3a20'], [0.4, '#74683a'], [0.7, '#b8a874'], [1, '#f0e8d0']]));
  inside(BODY, () => { bassSkin(K, [0.04, 0.33, 0.846, 0.69], 0.235, '30,26,10', '250,244,214', 5.2);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const u = 0.27 + i * 0.066 + (r % 2) * 0.03 + (rnd() - 0.5) * 0.014, v = 0.372 + r * 0.062 + (u - 0.27) * (0.05 - r * 0.03) + (rnd() - 0.5) * 0.01, [cx, cy] = P(u, v), w = 15 + rnd() * 9, h = 11 + rnd() * 7; for (let q = 0; q < 5; q++) { x.fillStyle = `rgba(246,240,214,${(0.16 + rnd() * 0.16).toFixed(2)})`; x.beginPath(); x.ellipse(cx + (rnd() - 0.5) * w * 0.7, cy + (rnd() - 0.5) * h * 0.6, w * (0.5 + rnd() * 0.5), h * (0.5 + rnd() * 0.5), (rnd() - 0.5) * 0.8, 0, 7); x.fill(); } } /* the calico blotches */
    for (let i = 0; i < 5; i++) strokeQ(K, [0.090 + i * 0.012, 0.50 + i * 0.022], [0.160, 0.52 + i * 0.026], [0.232, 0.50 + i * 0.036], 'rgba(214,170,60,0.75)', 3);
    rockHead(K, { g: 0.240, t: 0.37, b: 0.66, line: 'rgba(30,26,10,0.7)', spine: 'rgba(0,0,0,0)' }); });
  rockPec(K, 0.246, 0.560, 0.13, 0.11, [206, 186, 90], null);
  fishEye(K, 0.138, 0.462, 16, '#e0c060', '#16120a', { pupil: 0.5 });
  jaws(K, [0.042, 0.512], [0.040, 0.552], [0.156, 0.590], { bend: 0.004, w: 4.2, lean: 0.001, bone: 'rgba(110,98,56,0.98)', bone2: 'rgba(226,214,170,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.55, eye: [0.138, 0.462], scaleK: 0.5, gloss: 0.65 });
}
PAINTED[303] = { paint: paintKelpBass, swim: 'tail', pec: null };

//   Monkfish (67, Lophius piscatorius; photographed from above on the bottom, which is how it is painted; the renderer
//   lays it down): a huge flat head that is most of the animal, as wide as it is long, tapering fast to a short tail;
//   mottled brown and olive like the ground, its whole rim fringed with ragged skin tabs like weed; small eyes on top;
//   the mouth a wide crescent across the front, full of long teeth; a few free rods on the head, the first a lure
function paintMonkfish() {
  const K = canvasKit(67, 1024, 800), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.050, 0.500], [0.070, 0.330], [0.160, 0.190], [0.300, 0.150], [0.430, 0.220], [0.520, 0.340], [0.620, 0.420], [0.760, 0.462], [0.850, 0.476, 1], [0.850, 0.524, 1], [0.760, 0.538], [0.620, 0.580], [0.520, 0.660], [0.430, 0.780], [0.300, 0.850], [0.160, 0.810], [0.070, 0.670]];
  const FIN = [124, 108, 76];
  rayFin(K, [0.842, 0.480], [0.842, 0.520], [0.970, 0.410], [0.970, 0.590], 10, { len: (k) => 0.9 + 0.1 * Math.sin(k * 3.14), w: 2.4, col: FIN, web: 0.7, ray: 0.9, free: 0.1 });
  for (const s of [-1, 1]) { const V = (v) => 0.5 + s * (v - 0.5); softFin(K, [[0.470, V(0.700)], [0.560, V(0.640)], [0.640, V(0.720), 1], [0.600, V(0.830)], [0.500, V(0.800)]], [0.474, V(0.700)], [0.554, V(0.646)], [0.660, V(0.700)], [0.590, V(0.850)], 12, FIN, null); /* the arm-like pectorals */
    fringe(K, [[0.640, V(0.572)], [0.760, V(0.540)], [0.840, V(0.526)]], () => s * -0.030, { col: FIN, n: 40, a: 0.9, web: 0.6, lean: 0.01 }); }
  for (let i = 0; i < 120; i++) { const a = 1.2 + rnd() * 3.9, u = 0.290 + Math.cos(a) * 0.245, v = 0.500 + Math.sin(a) * 0.350, l = 0.012 + rnd() * 0.026; needle(K, u, v, Math.cos(a) * l + (rnd() - 0.5) * 0.01, Math.sin(a) * l * 1.3 + (rnd() - 0.5) * 0.01, 0.0026 + rnd() * 0.002, `rgba(${130 + rnd() * 40 | 0},${112 + rnd() * 30 | 0},${72 + rnd() * 24 | 0},0.95)`); } /* the fringe of skin tabs */
  fill(BODY, rad(0.30, 0.5, 0.36, [[0, '#8a7850'], [0.6, '#6e5e3c'], [1, '#463a24']]));
  inside(BODY, () => {
    flatSkin(K, [0.05, 0.15, 0.85, 0.85], '30,22,10', '216,200,150', 7000);
    for (let i = 0; i < 150; i++) { const u = 0.07 + rnd() * 0.74, v = 0.18 + rnd() * 0.64, r = 8 + rnd() * 26, d = rnd() < 0.55; for (let q = 0; q < 3; q++) { x.fillStyle = d ? `rgba(34,26,12,${(0.08 + rnd() * 0.12).toFixed(3)})` : `rgba(190,180,130,${(0.07 + rnd() * 0.12).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.02, v + (rnd() - 0.5) * 0.02), r * (0.6 + rnd()), r * (0.5 + rnd() * 0.6), rnd() * 3, 0, 7); x.fill(); } }
    for (let i = 0; i < 90; i++) { const u = 0.1 + rnd() * 0.6, v = 0.2 + rnd() * 0.6, [cx, cy] = P(u, v), r = 2 + rnd() * 3; x.fillStyle = 'rgba(30,22,10,0.5)'; x.beginPath(); x.arc(cx + 1, cy + 1.6, r, 0, 7); x.fill(); x.fillStyle = 'rgba(206,190,140,0.9)'; x.beginPath(); x.arc(cx, cy, r * 0.8, 0, 7); x.fill(); }
    strokeQ(K, [0.090, 0.330], [0.150, 0.500], [0.090, 0.670], 'rgba(20,14,6,0.55)', 3); /* the fold behind the lip */
    for (const s of [-1, 1]) strokeQ(K, [0.300, 0.5 + s * 0.14], [0.420, 0.5 + s * 0.10], [0.560, 0.5 + s * 0.05], 'rgba(20,14,6,0.4)', 2); });
  path([[0.052, 0.360], [0.074, 0.500], [0.052, 0.640], [0.092, 0.600], [0.106, 0.500], [0.092, 0.400]]); x.fillStyle = '#120c06'; x.fill(); /* the crescent of the mouth */
  for (let i = 0; i < 16; i++) { const k = (i + 0.5) / 16, v = 0.372 + k * 0.256, u = 0.056 + Math.sin(k * 3.14) * 0.018; needle(K, u, v, 0.022 + rnd() * 0.012, (rnd() - 0.5) * 0.008, 0.0018, 'rgba(236,230,206,0.95)'); }
  strokeQ(K, [0.050, 0.350], [0.036, 0.500], [0.050, 0.650], 'rgba(150,132,92,0.95)', 5);
  for (const v of [0.410, 0.590]) fishEye(K, 0.200, v, 13, '#b8a05c', '#1a1208', { pupil: 0.5 });
  strokeQ(K, [0.120, 0.500], [0.090, 0.440], [0.030, 0.430], 'rgba(120,104,70,0.95)', 2.2); { const [cx, cy] = P(0.030, 0.430); x.fillStyle = '#c8b078'; x.beginPath(); x.ellipse(cx, cy, 8, 5, 0.4, 0, 7); x.fill(); } /* the lure: a rod with a flap of skin */
  strokeQ(K, [0.180, 0.500], [0.200, 0.470], [0.250, 0.455], 'rgba(120,104,70,0.9)', 2); strokeQ(K, [0.260, 0.500], [0.290, 0.480], [0.330, 0.474], 'rgba(120,104,70,0.9)', 2);
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.006, thick: 0.3, scaleK: 0, gloss: 0.45 });
}
PAINTED[67] = { paint: paintMonkfish, swim: 'flat', pec: null, lie: 1.12 };

//   Plainfin Midshipman (305, Porichthys notatus; one stranded among weed): a toadfish: a broad flat head with a wide
//   mouth and eyes on top, the body tapering to a small round tail; olive-brown to bronze above with dark saddles, pale
//   below; long low back and belly fins; rows of small round light organs along the belly and flank like the buttons
//   of a naval coat (they glow)
function paintMidshipman() {
  const K = canvasKit(305, 1024, 432), { x, P, path, fill, lin, inside, rnd, W, H } = K, glow = [];
  const BODY = [[0.040, 0.520, 1], [0.060, 0.430], [0.140, 0.370], [0.280, 0.360], [0.480, 0.390], [0.700, 0.440], [0.850, 0.478], [0.900, 0.486, 1], [0.900, 0.524, 1], [0.850, 0.532], [0.700, 0.570], [0.480, 0.630], [0.280, 0.670], [0.140, 0.670], [0.066, 0.610]];
  const FIN = [120, 100, 64], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  softFin(K, [[0.300, e(0.300, -1)], [0.330, e(0.300, -1) - 0.075, 1], [0.880, e(0.870, -1) - 0.035], [0.870, e(0.870, -1)]], [0.300, e(0.300, -1)], [0.870, e(0.870, -1)], [0.320, e(0.300, -1) - 0.10], [0.900, e(0.870, -1) - 0.05], 44, FIN, null);
  softFin(K, [[0.400, e(0.400, 1)], [0.430, e(0.400, 1) + 0.07, 1], [0.880, e(0.870, 1) + 0.03], [0.870, e(0.870, 1)]], [0.400, e(0.400, 1)], [0.870, e(0.870, 1)], [0.420, e(0.400, 1) + 0.09], [0.900, e(0.870, 1) + 0.045], 38, FIN, null);
  softFin(K, [[0.890, 0.490], [0.950, 0.450, 1], [0.972, 0.506], [0.950, 0.562, 1], [0.890, 0.522]], [0.900, 0.490], [0.900, 0.522], [0.985, 0.44], [0.985, 0.575], 12, FIN, null);
  for (let i = 0; i < 2; i++) needle(K, 0.250 + i * 0.022, e(0.250, -1), 0.010, -0.045, 0.003, 'rgba(170,150,110,0.95)');
  fill(BODY, lin(0.4, 0.36, 0.4, 0.67, [[0, '#3e321c'], [0.4, '#7a643a'], [0.7, '#a8946a'], [1, '#e6dcc4']]));
  inside(BODY, () => {
    for (let i = 0; i < 2800; i++) { const u = 0.04 + rnd() * 0.86, v = 0.36 + rnd() * 0.31; x.fillStyle = rnd() < 0.5 ? `rgba(30,22,8,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(236,224,190,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 7; i++) { const u = 0.26 + i * 0.086 + (rnd() - 0.5) * 0.02; for (let q = 0; q < 6; q++) { x.fillStyle = 'rgba(30,22,8,0.16)'; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * 0.02, 0.41 + (u - 0.26) * 0.09 + rnd() * 0.06), 22 + rnd() * 16, 14 + rnd() * 12, 0.2, 0, 7); x.fill(); } } /* the saddles */
    const btn = (u, v, r) => { const [cx, cy] = P(u, v); x.fillStyle = 'rgba(30,22,8,0.6)'; x.beginPath(); x.arc(cx, cy, r * 1.6, 0, 7); x.fill(); x.fillStyle = '#e8eede'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); glow.push([u, v, r / W * 0.9, [190, 226, 216]]); };
    for (const [v0, v1, n] of [[0.640, 0.540, 30], [0.585, 0.512, 26], [0.530, 0.500, 20]]) { let k = 0; for (let i = 0; i < n; i++) { k += (0.8 + rnd() * 0.4) / n; if (k > 1) break; const u = 0.150 + k * 0.72; btn(u, v0 + (v1 - v0) * Math.pow(k, 0.8) + (rnd() - 0.5) * 0.004, 2 + rnd() * 0.8); } }
    for (let i = 0; i < 12; i++) btn(0.070 + i * 0.012, 0.600 + Math.sin(i * 0.5) * 0.02, 1.8);
    strokeQ(K, [0.220, 0.380], [0.256, 0.520], [0.216, 0.660], 'rgba(30,22,8,0.7)', 2.4); });
  rockPec(K, 0.226, 0.560, 0.13, 0.15, [130, 108, 70], null);
  fishEye(K, 0.134, 0.420, 14, '#b8a468', '#140e06', { pupil: 0.5 });
  jaws(K, [0.042, 0.516], [0.050, 0.566], [0.150, 0.610], { bend: 0.005, w: 5, lean: 0.001, bone: 'rgba(110,90,54,0.98)', bone2: 'rgba(200,186,150,0.98)', teeth: [...Array(10)].map((_, i) => [i % 2, 0.08 + i * 0.08, 0.008, 0.001]) });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.008, thick: 0.8, eye: [0.134, 0.420], scaleK: 0, gloss: 0.6, glow });
}
PAINTED[305] = { paint: paintMidshipman, swim: 'eel', pec: null };

//   John Dory (59, Zeus faber): a thin upright plate of a fish seen side on, nearly as tall as long; olive-gold with
//   wavy pale lines, and one black thumbprint ringed with yellow in the middle of each side; a great sloping face with a
//   mouth that shoots out as a tube; the back fin's spines run out into long trailing threads; bony studs along the
//   roots of the fins
function paintJohnDory() {
  const K = canvasKit(59, 1024, 896), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.560, 1], [0.100, 0.440], [0.180, 0.320], [0.300, 0.250], [0.440, 0.250], [0.580, 0.320], [0.690, 0.430], [0.740, 0.470, 1], [0.740, 0.540, 1], [0.690, 0.580], [0.580, 0.680], [0.440, 0.750], [0.300, 0.760], [0.180, 0.720], [0.090, 0.640]];
  const FIN = [124, 116, 70], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  for (let i = 0; i < 9; i++) { const u = 0.250 + i * 0.026, r = e(u, -1); strokeQ(K, [u, r], [u + 0.04, r - 0.13 - (i < 6 ? 0.03 : 0)], [u + 0.14 + (i % 3) * 0.05, r - 0.20 - (i < 6 ? 0.06 + (i % 2) * 0.05 : 0)], 'rgba(214,204,150,0.95)', 3.4 - i * 0.14); } /* the spines and their threads */
  softFin(K, [[0.250, e(0.250, -1)], [0.290, e(0.250, -1) - 0.10], [0.480, e(0.470, -1) - 0.06], [0.470, e(0.470, -1)]], [0.250, e(0.250, -1)], [0.470, e(0.470, -1)], [0.290, e(0.250, -1) - 0.13], [0.520, e(0.470, -1) - 0.08], 9, FIN, null);
  softFin(K, [[0.490, e(0.490, -1)], [0.520, e(0.490, -1) - 0.09, 1], [0.700, e(0.680, -1) - 0.05], [0.680, e(0.680, -1)]], [0.490, e(0.490, -1)], [0.680, e(0.680, -1)], [0.510, e(0.490, -1) - 0.11], [0.730, e(0.680, -1) - 0.06], 20, FIN, null);
  softFin(K, [[0.480, e(0.480, 1)], [0.510, e(0.480, 1) + 0.09, 1], [0.700, e(0.680, 1) + 0.05], [0.680, e(0.680, 1)]], [0.480, e(0.480, 1)], [0.680, e(0.680, 1)], [0.500, e(0.480, 1) + 0.11], [0.730, e(0.680, 1) + 0.06], 20, FIN, null);
  for (let i = 0; i < 4; i++) needle(K, 0.380 + i * 0.024, e(0.380 + i * 0.024, 1), 0.014, 0.085, 0.0036, 'rgba(214,204,150,0.95)');
  softFin(K, [[0.730, 0.476], [0.900, 0.380, 1], [0.930, 0.506], [0.900, 0.632, 1], [0.730, 0.536]], [0.740, 0.478], [0.740, 0.534], [0.95, 0.37], [0.95, 0.645], 14, FIN, null);
  softFin(K, [[0.230, e(0.230, 1)], [0.270, e(0.270, 1)], [0.330, e(0.25, 1) + 0.19, 1], [0.250, e(0.25, 1) + 0.15]], [0.232, e(0.232, 1)], [0.268, e(0.268, 1)], [0.270, e(0.25, 1) + 0.20], [0.340, e(0.25, 1) + 0.19], 7, [60, 56, 40], null);
  fill(BODY, rad(0.40, 0.5, 0.42, [[0, '#a89a5c'], [0.6, '#857a46'], [1, '#544c2a']]));
  inside(BODY, () => {
    for (let i = 0; i < 4200; i++) { const u = 0.06 + rnd() * 0.68, v = 0.25 + rnd() * 0.51; x.fillStyle = rnd() < 0.5 ? `rgba(40,34,12,${(0.06 + rnd() * 0.12).toFixed(3)})` : `rgba(246,236,190,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 16; i++) { const v = 0.28 + i * 0.030; x.strokeStyle = `rgba(232,222,170,${(0.3 + rnd() * 0.3).toFixed(2)})`; x.lineWidth = 3 + rnd() * 3; x.lineCap = 'round'; x.beginPath(); let u = 0.24 + rnd() * 0.06; x.moveTo(...P(u, v)); while (u < 0.70) { const du = 0.03 + rnd() * 0.05; x.quadraticCurveTo(...P(u + du * 0.5, v + (rnd() - 0.5) * 0.05), ...P(u + du, v + (rnd() - 0.5) * 0.016 + (u - 0.24) * (0.5 - v) * 0.3)); u += du; } x.stroke(); } /* the wavy pale lines */
    { const [cx, cy] = P(0.440, 0.500); const g = x.createRadialGradient(cx, cy, 0, cx, cy, 62); g.addColorStop(0, '#0a0806'); g.addColorStop(0.6, '#1a140a'); g.addColorStop(0.72, '#e0c860'); g.addColorStop(0.86, 'rgba(224,200,96,0.5)'); g.addColorStop(1, 'rgba(224,200,96,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 62, 58, 0, 0, 7); x.fill(); } /* the thumbprint */
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const u = 0.30 + i * 0.028, v = edgeAt(BODY, u, s) - s * 0.016, [cx, cy] = P(u, v); x.fillStyle = 'rgba(40,34,12,0.5)'; x.beginPath(); x.arc(cx + 1, cy + 1.4, 5, 0, 7); x.fill(); x.fillStyle = '#d6cc96'; x.beginPath(); x.arc(cx, cy, 3.8, 0, 7); x.fill(); } /* the bony studs */
    strokeQ(K, [0.240, 0.330], [0.290, 0.520], [0.236, 0.720], 'rgba(40,34,12,0.7)', 2.6); strokeQ(K, [0.110, 0.470], [0.170, 0.560], [0.150, 0.680], 'rgba(40,34,12,0.5)', 2); });
  rockPec(K, 0.262, 0.540, 0.10, 0.09, [140, 130, 80], null);
  fishEye(K, 0.200, 0.400, 20, '#d8c070', '#16120a', { pupil: 0.5 });
  jaws(K, [0.062, 0.560], [0.080, 0.630], [0.170, 0.660], { bend: 0.008, w: 6, lean: 0.001, bone: 'rgba(120,110,64,0.98)', bone2: 'rgba(196,186,130,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.040, zedge: 0.006, thick: 0.25, eye: [0.200, 0.400], scaleK: 0, gloss: 0.6 });
}
PAINTED[59] = { paint: paintJohnDory, swim: 'row', pec: null };

//   Opah (53, Lampris guttatus; one hauled to the surface): a great round disc of a fish, steel blue on the back
//   shading to rose and silver below, the whole body dusted with white spots; every fin vermilion; the pectoral a long
//   sickle it rows with like a wing; a tall hooked back fin; a small toothless mouth; a large gold eye
function paintOpah() {
  const K = canvasKit(53, 1024, 896), { x, P, path, fill, lin, rad, inside, rnd, W, H } = K;
  const BODY = [[0.060, 0.530, 1], [0.090, 0.420], [0.170, 0.300], [0.300, 0.220], [0.450, 0.210], [0.590, 0.270], [0.700, 0.390], [0.770, 0.470], [0.810, 0.482, 1], [0.810, 0.536, 1], [0.770, 0.550], [0.700, 0.640], [0.590, 0.750], [0.450, 0.810], [0.300, 0.810], [0.170, 0.740], [0.090, 0.640]];
  const RED = [226, 60, 40], e = (u, s) => edgeAt(BODY, u, s) - s * 0.012;
  softFin(K, [[0.320, e(0.320, -1)], [0.350, e(0.320, -1) - 0.20, 1], [0.420, e(0.420, -1) - 0.05], [0.740, e(0.730, -1) - 0.035], [0.730, e(0.730, -1)]], [0.320, e(0.320, -1)], [0.730, e(0.730, -1)], [0.340, e(0.320, -1) - 0.24], [0.760, e(0.730, -1) - 0.05], 40, RED, null);
  softFin(K, [[0.520, e(0.520, 1)], [0.540, e(0.520, 1) + 0.05], [0.740, e(0.730, 1) + 0.035], [0.730, e(0.730, 1)]], [0.520, e(0.520, 1)], [0.730, e(0.730, 1)], [0.530, e(0.520, 1) + 0.07], [0.760, e(0.730, 1) + 0.05], 26, RED, null);
  softFin(K, [[0.798, 0.488], [0.960, 0.340, 1], [0.925, 0.510], [0.960, 0.680, 1], [0.798, 0.532]], [0.810, 0.490], [0.810, 0.530], [0.985, 0.33], [0.985, 0.69], 20, RED, null);
  softFin(K, [[0.400, e(0.400, 1)], [0.450, e(0.450, 1)], [0.560, e(0.42, 1) + 0.17, 1], [0.450, e(0.42, 1) + 0.11]], [0.402, e(0.402, 1)], [0.448, e(0.448, 1)], [0.480, e(0.42, 1) + 0.19], [0.580, e(0.42, 1) + 0.17], 10, RED, null);
  fill(BODY, lin(0.4, 0.21, 0.4, 0.81, [[0, '#2a3a52'], [0.3, '#5a708e'], [0.55, '#b89aa4'], [0.8, '#e2b2b0'], [1, '#f0d8d2']]));
  inside(BODY, () => {
    for (let i = 0; i < 4600; i++) { const u = 0.06 + rnd() * 0.75, v = 0.21 + rnd() * 0.6; x.fillStyle = rnd() < 0.5 ? `rgba(20,30,50,${(0.05 + rnd() * 0.10).toFixed(3)})` : `rgba(255,244,244,${(0.05 + rnd() * 0.12).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
    for (let i = 0; i < 300; i++) { const u = 0.10 + rnd() * 0.68, v = 0.24 + rnd() * 0.54, r = 3 + rnd() * 6; x.fillStyle = `rgba(250,250,250,${(0.5 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), r * (1 + rnd() * 0.3), r, rnd() * 3, 0, 7); x.fill(); } /* the white spots */
    strokeQ(K, [0.270, 0.440], [0.400, 0.300], [0.560, 0.440], 'rgba(30,40,60,0.5)', 2); strokeQ(K, [0.560, 0.440], [0.700, 0.500], [0.808, 0.508], 'rgba(30,40,60,0.5)', 2); /* the lateral line, arched high */
    strokeQ(K, [0.250, 0.300], [0.300, 0.520], [0.246, 0.740], 'rgba(30,40,60,0.6)', 2.6); x.fillStyle = 'rgba(226,60,40,0.5)'; x.beginPath(); x.ellipse(...P(0.110, 0.560), 34, 22, 0.3, 0, 7); x.fill(); /* the red lips */ });
  softFin(K, [[0.290, 0.470], [0.330, 0.440], [0.560, 0.300, 1], [0.440, 0.450], [0.320, 0.520]], [0.292, 0.474], [0.318, 0.514], [0.600, 0.270], [0.470, 0.470], 14, RED, null); /* the sickle pectoral, raised */
  fishEye(K, 0.180, 0.470, 24, '#e8c860', '#1a1208', { pupil: 0.5 });
  jaws(K, [0.062, 0.540], [0.068, 0.572], [0.124, 0.586], { bend: 0.003, w: 4.6, lean: 0.0008, bone: 'rgba(210,90,70,0.98)', bone2: 'rgba(240,150,130,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.008, thick: 0.4, eye: [0.180, 0.470], scaleK: 0, gloss: 0.7 });
}
PAINTED[53] = { paint: paintOpah, swim: 'row', pec: null };

// (7.19.6) The tunas and mackerels, each from its own photograph (iNaturalist; the sheet oc1 in the scratchpad's refs/).
// `tunaFins`: a tuna's set: a first back fin that folds into a groove, the second back fin and the belly fin as stiff
// sickles, a row of small finlets behind each, keels on a narrow stalk, a hard crescent tail, a blade of a pectoral.
function tunaFins(K, BODY, o) { const { x, path } = K, e = (u, s) => edgeAt(BODY, u, s) - s * 0.010, c = o.fin, f = `rgba(${c[0]},${c[1]},${c[2]},0.96)`, tc = o.tailCol || c, tf = `rgba(${tc[0]},${tc[1]},${tc[2]},0.86)`;
  spinyFin(K, BODY, o.d1[0], o.d1[1], o.d1[2], o.d1[3], o.spine || 'rgba(120,130,140,0.9)', o.d1col || `rgba(${c[0]},${c[1]},${c[2]},0.8)`, 0.02);
  // (owner, from the NOAA drawing) a sickle is a slim blade: it rises from a short root, bends and sweeps back to a fine point
  // (owner, twice) a sickle grows out of the back: a broad root that flares smoothly into the body's line (never a stub set
  // on it), narrowing as it bends and sweeps back to a fine point; part-clear, dusky at the root and warmer toward the
  // tip, its rays just showing; col: [r, g, b] of its outer half
  const sick = (u, s, len, col) => { const r = e(u, s) - s * 0.012, L = len * (K.H / K.W), tip = [u + 0.070 + L * 1.5, r + s * len];
    const pts = [[u - 0.030, r], [u - 0.004, r + s * len * 0.16], [u + 0.022, r + s * len * 0.56], [u + 0.060 + L * 0.5, r + s * len * 0.90], [tip[0], tip[1], 1], [u + 0.078 + L * 0.55, r + s * len * 0.73], [u + 0.062, r + s * len * 0.40], [u + 0.082, r + s * len * 0.15], [u + 0.130, r]];
    const g = x.createLinearGradient(...K.P(u + 0.03, r), ...K.P(tip[0], tip[1])); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0.92)`); g.addColorStop(0.3, `rgba(${(c[0] + col[0]) >> 1},${(c[1] + col[1]) >> 1},${(c[2] + col[2]) >> 1},0.82)`); g.addColorStop(0.7, `rgba(${col[0]},${col[1]},${col[2]},0.72)`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0.5)`);
    path(pts); x.fillStyle = g; x.fill(); x.save(); path(pts); x.clip();
    for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9; x.strokeStyle = `rgba(${Math.max(0, col[0] - 70)},${Math.max(0, col[1] - 70)},${Math.max(0, col[2] - 40)},0.3)`; x.lineWidth = 1.1; x.beginPath(); x.moveTo(...K.P(u - 0.02 + k * 0.13, r)); x.quadraticCurveTo(...K.P(u + 0.03 + k * 0.03, r + s * len * (0.62 - k * 0.2)), ...K.P(tip[0] - k * L * 0.9, tip[1] - s * len * k * 0.3)); x.stroke(); }
    x.restore(); strokeQ(K, [u - 0.004, r + s * len * 0.16], [u + 0.030, r + s * len * 0.80], [tip[0], tip[1]], `rgba(${Math.max(0, col[0] - 90)},${Math.max(0, col[1] - 90)},${Math.max(0, col[2] - 50)},0.45)`, 1.4); /* the stiff leading edge */ };
  sick(o.d2, -1, o.sick, o.sickCol || c.map((q) => Math.min(255, q + 30))); sick(o.an, 1, o.sick * 0.95, o.sickCol || c.map((q) => Math.min(255, q + 30)));
  for (let i = 0; i < o.nf; i++) for (const s of [-1, 1]) { const u0 = (s < 0 ? o.d2 : o.an) + 0.095, u = u0 + i * (0.868 - u0) / o.nf, r = e(u, s), h = 0.034 * (1 - i / o.nf * 0.45); path([[u, r], [u + 0.024, r + s * h, 1], [u + 0.017, r]]); x.fillStyle = o.finlet || f; x.fill(); x.strokeStyle = 'rgba(10,14,20,0.55)'; x.lineWidth = 1; x.stroke(); } /* finlets: small sharp triangles leaning back, dark-edged */
  const T = o.tail, TP = [[0.878, 0.494], [0.915, 0.452], [0.986, 0.5 - T, 1], [0.948, 0.468], [0.926, 0.506], [0.948, 0.544], [0.986, 0.5 + T, 1], [0.915, 0.560], [0.878, 0.518]];
  path(TP); x.fillStyle = tf; x.fill(); x.save(); path(TP); x.clip(); rayFin(K, [0.888, 0.496], [0.888, 0.516], [0.995, 0.5 - T * 1.1], [0.995, 0.5 + T * 1.1], 26, { len: () => 1.1, w: 1.3, col: tc.map((q) => Math.min(255, q + 40)), web: 0, ray: 0.5 }); x.restore();
  path([[0.858, 0.498], [0.900, 0.490], [0.900, 0.522], [0.858, 0.514]]); x.fillStyle = f; x.fill(); /* the keel */
  if (o.pelv) { const u = o.pelvU || 0.290, r = e(u, 1); path([[u, r], [u + 0.050, r + 0.070, 1], [u + 0.040, r]]); x.fillStyle = o.pelv; x.fill(); } }
function tunaPec(K, u, v, len, drop, col) { const { x, path } = K; path([[u, v - 0.012], [u + len * 0.5, v + drop * 0.3 - 0.010], [u + len, v + drop, 1], [u + len * 0.5, v + drop * 0.55 + 0.016], [u + 0.01, v + 0.022]]); x.fillStyle = col; x.fill(); }
function tunaSkin(K, box, dark, light) { const { x, rnd, W, H } = K, [u0, v0, u1, v1] = box;
  for (let i = 0; i < 2600; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(${light},${(0.04 + rnd() * 0.10).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
  for (let i = 0; i < 60; i++) { const u = u0 + 0.18 + rnd() * (u1 - u0 - 0.3); strokeQ(K, [u, 0.5 + rnd() * (v1 - 0.52)], [u + 0.06, 0.496 + rnd() * (v1 - 0.52)], [u + 0.12, 0.504 + rnd() * (v1 - 0.52)], `rgba(${light},0.16)`, 1.2 + rnd() * 2.4); } }
function tunaHead(K, g, t, b, line) { strokeQ(K, [g, t + 0.02], [g + 0.040, 0.505], [g - 0.006, b - 0.02], line, 2.2); strokeQ(K, [g - 0.056, t + 0.05], [g - 0.030, 0.51], [g - 0.060, b - 0.05], line, 1.4); }

//   Atlantic Bluefin Tuna (39, Thunnus thynnus): the giant: a deep, thick, rigid body, deepest at the first back fin;
//   blue-black back, silver-grey flank with faint pale spots and bars low down, white belly; the pectoral fin SHORT;
//   second back fin reddish-brown, the finlets dull yellow edged in black
function paintTunaBluefin() {
  const K = canvasKit(39, 1024, 480), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.510, 1], [0.090, 0.430], [0.200, 0.350], [0.340, 0.305], [0.480, 0.320], [0.640, 0.390], [0.790, 0.468], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.790, 0.544], [0.640, 0.624], [0.480, 0.690], [0.340, 0.700], [0.200, 0.660], [0.090, 0.585]];
  tunaFins(K, BODY, { fin: [40, 50, 64], d1: [0.300, 0.450, 11, 0.085], d2: 0.490, an: 0.540, sick: 0.120, sickCol: [120, 80, 62], nf: 9, finlet: 'rgba(176,156,70,0.85)', tail: 0.210, pelv: 'rgba(40,50,64,0.95)' });
  fill(BODY, lin(0.4, 0.305, 0.4, 0.70, [[0, '#0a1422'], [0.30, '#1e3450'], [0.46, '#7c8c9c'], [0.75, '#c8d0d6'], [1, '#f2f2f0']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.305, 0.88, 0.70], '6,12,22', '255,255,255');
    for (let i = 0; i < 60; i++) { const u = 0.3 + rnd() * 0.5, v = 0.54 + rnd() * 0.12; x.fillStyle = `rgba(240,244,248,${(0.14 + rnd() * 0.2).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), 4 + rnd() * 6, 7 + rnd() * 12, 0.1, 0, 7); x.fill(); }
    tunaHead(K, 0.235, 0.35, 0.67, 'rgba(6,12,22,0.6)'); tunaPec(K, 0.250, 0.530, 0.13, 0.05, 'rgba(20,30,46,0.95)'); });
  fishEye(K, 0.130, 0.480, 14, '#b8c0c4', '#04080c', { pupil: 0.55 });
  jaws(K, [0.036, 0.512], [0.044, 0.548], [0.140, 0.572], { bend: 0.003, w: 3.6, lean: 0.001, bone: 'rgba(40,56,76,0.98)', bone2: 'rgba(196,204,210,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.074, zedge: 0.008, thick: 0.7, eye: [0.130, 0.480], scaleK: 0.1, gloss: 0.8 });
}
PAINTED[39] = { paint: paintTunaBluefin, swim: 'stiff', pec: null };

//   Yellowfin Tuna (40, Thunnus albacares): sleeker than the bluefin; dark blue back, a gold band along the flank,
//   silver belly crossed by faint broken vertical lines; the second back fin and the belly fin bright yellow and, on a
//   big fish, drawn out into very long back-swept sickles; yellow finlets; a long pectoral
function paintTunaYellowfin() {
  const K = canvasKit(40, 1024, 640), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.510, 1], [0.090, 0.440], [0.200, 0.375], [0.340, 0.345], [0.480, 0.355], [0.640, 0.410], [0.790, 0.474], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.790, 0.540], [0.640, 0.604], [0.480, 0.660], [0.340, 0.672], [0.200, 0.640], [0.090, 0.580]];
  tunaFins(K, BODY, { fin: [60, 70, 60], d1: [0.290, 0.440, 12, 0.085], d1col: 'rgba(150,138,74,0.6)', spine: 'rgba(110,104,60,0.9)', d2: 0.480, an: 0.530, sick: 0.250, sickCol: [206, 178, 78], nf: 9, finlet: 'rgba(196,170,72,0.85)', tail: 0.200, tailCol: [112, 110, 74], pelv: 'rgba(170,150,80,0.8)' });
  fill(BODY, lin(0.4, 0.345, 0.4, 0.672, [[0, '#0c1830'], [0.26, '#1e3a66'], [0.40, '#d8b43c'], [0.50, '#c0c4c0'], [0.72, '#d8d0e0'], [0.9, '#ecdc9c'], [1, '#f4f0dc']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.345, 0.88, 0.672], '8,16,32', '255,255,255');
    for (let i = 0; i < 22; i++) { const u = 0.300 + i * 0.025; for (let q = 0; q < 7; q++) if (rnd() < 0.75) { x.fillStyle = 'rgba(250,250,250,0.5)'; x.beginPath(); x.ellipse(...P(u + q * 0.0012, 0.540 + q * 0.015), 1.6, 3.2, 0, 0, 7); x.fill(); } } /* the broken vertical lines of pale dots */
    tunaHead(K, 0.235, 0.385, 0.64, 'rgba(8,16,32,0.6)'); x.fillStyle = lin(0.04, 0.5, 0.24, 0.5, [[0, 'rgba(226,196,70,0)'], [0.5, 'rgba(226,196,70,0.35)'], [1, 'rgba(226,196,70,0)']]); x.fillRect(0, H * 0.5, W * 0.24, H * 0.12); /* the cheek's gold */
    tunaPec(K, 0.250, 0.515, 0.25, 0.060, 'rgba(70,72,56,0.9)'); strokeQ(K, [0.254, 0.512], [0.380, 0.526], [0.498, 0.572], 'rgba(190,170,90,0.6)', 1.6); });
  fishEye(K, 0.130, 0.490, 14, '#d8d0a0', '#04080c', { pupil: 0.55 });
  jaws(K, [0.036, 0.512], [0.044, 0.544], [0.136, 0.566], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(40,60,90,0.98)', bone2: 'rgba(200,208,212,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.008, thick: 0.7, eye: [0.130, 0.490], scaleK: 0.1, gloss: 0.85 });
}
PAINTED[40] = { paint: paintTunaYellowfin, swim: 'stiff', pec: null };

//   Skipjack Tuna (41, Katsuwonus pelamis): a short thick spindle; dark purple-blue back, silver flank, and four to six
//   clean dark stripes running along the BELLY (no other tuna has them); a tall narrow first back fin; short pectoral
function paintTunaSkipjack() {
  const K = canvasKit(41, 1024, 480), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.505, 1], [0.090, 0.430], [0.200, 0.360], [0.340, 0.320], [0.480, 0.330], [0.640, 0.395], [0.790, 0.470], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.790, 0.542], [0.640, 0.615], [0.480, 0.680], [0.340, 0.690], [0.200, 0.650], [0.090, 0.580]];
  tunaFins(K, BODY, { fin: [34, 34, 60], d1: [0.290, 0.450, 12, 0.140], d2: 0.500, an: 0.540, sick: 0.080, nf: 7, tail: 0.180 });
  fill(BODY, lin(0.4, 0.32, 0.4, 0.69, [[0, '#0e0c26'], [0.28, '#2a2a5c'], [0.44, '#9aa0b0'], [0.75, '#dcdfe2'], [1, '#f6f6f4']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.32, 0.88, 0.69], '8,6,24', '255,255,255');
    for (let i = 0; i < 5; i++) strokeQ(K, [0.250 + i * 0.012, 0.530 + i * 0.030], [0.560, 0.566 + i * 0.022 - i * i * 0.002], [0.860, 0.506 + i * 0.003], 'rgba(20,20,44,0.85)', 5 - i * 0.4);
    tunaHead(K, 0.235, 0.36, 0.66, 'rgba(8,6,24,0.6)'); tunaPec(K, 0.250, 0.500, 0.10, 0.04, 'rgba(20,20,46,0.95)'); });
  fishEye(K, 0.130, 0.482, 14, '#c4c8cc', '#04060c', { pupil: 0.55 });
  jaws(K, [0.036, 0.508], [0.044, 0.542], [0.136, 0.566], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(50,50,90,0.98)', bone2: 'rgba(206,210,214,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.008, thick: 0.75, eye: [0.130, 0.482], scaleK: 0, gloss: 0.9 });
}
PAINTED[41] = { paint: paintTunaSkipjack, swim: 'stiff', pec: null };

//   Albacore (261, Thunnus alalunga): the longfin: its pectoral fin is a long narrow blade reaching back past the
//   second back fin; dark metallic blue back, silver-white below with no marks; the tail's hind edge white
function paintTunaAlbacore() {
  const K = canvasKit(261, 1024, 464), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.505, 1], [0.090, 0.435], [0.200, 0.370], [0.340, 0.335], [0.480, 0.345], [0.640, 0.400], [0.790, 0.470], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.790, 0.542], [0.640, 0.608], [0.480, 0.665], [0.340, 0.675], [0.200, 0.640], [0.090, 0.575]];
  tunaFins(K, BODY, { fin: [30, 44, 70], d1: [0.300, 0.450, 11, 0.085], d2: 0.490, an: 0.540, sick: 0.090, nf: 8, tail: 0.180 });
  for (const [a, b] of [[[0.986, 0.320], [0.948, 0.468]], [[0.948, 0.544], [0.986, 0.680]], [[0.948, 0.468], [0.926, 0.506]], [[0.926, 0.506], [0.948, 0.544]]]) { x.strokeStyle = 'rgba(240,244,248,0.85)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(...P(...a)); x.lineTo(...P(...b)); x.stroke(); } /* the tail's white hind edge */
  fill(BODY, lin(0.4, 0.335, 0.4, 0.675, [[0, '#0a1630'], [0.30, '#1c3868'], [0.45, '#9aaabc'], [0.75, '#e2e8ec'], [1, '#f8f8f6']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.335, 0.88, 0.675], '6,14,30', '255,255,255');
    tunaHead(K, 0.235, 0.37, 0.65, 'rgba(6,14,30,0.6)'); tunaPec(K, 0.250, 0.500, 0.36, 0.085, 'rgba(14,26,50,0.96)'); });
  fishEye(K, 0.130, 0.486, 16, '#c0c8cc', '#04080c', { pupil: 0.56 });
  jaws(K, [0.036, 0.508], [0.044, 0.540], [0.134, 0.562], { bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(40,60,96,0.98)', bone2: 'rgba(206,214,220,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.068, zedge: 0.008, thick: 0.72, eye: [0.130, 0.486], scaleK: 0.1, gloss: 0.9 });
}
PAINTED[261] = { paint: paintTunaAlbacore, swim: 'stiff', pec: null };

//   Bigeye Tuna (262, Thunnus obesus; one laid on a floor): plump, the head and the eye large for a tuna; dark blue-
//   black back, silver-white flank with a flush of iridescent blue along it, sometimes a pale bar or two low on the
//   side; a long pectoral; finlets yellow edged black
function paintTunaBigeye() {
  const K = canvasKit(262, 1024, 496), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.510, 1], [0.080, 0.420], [0.190, 0.340], [0.340, 0.300], [0.490, 0.320], [0.650, 0.395], [0.790, 0.470], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.790, 0.544], [0.650, 0.620], [0.490, 0.690], [0.340, 0.705], [0.190, 0.670], [0.080, 0.590]];
  tunaFins(K, BODY, { fin: [30, 36, 50], d1: [0.300, 0.450, 11, 0.090], d2: 0.490, an: 0.540, sick: 0.130, nf: 9, finlet: 'rgba(184,164,70,0.85)', tail: 0.200, pelv: 'rgba(30,36,50,0.95)' });
  fill(BODY, lin(0.4, 0.30, 0.4, 0.705, [[0, '#080c16'], [0.30, '#1a2440'], [0.42, '#5e86c0'], [0.52, '#b4bcc6'], [0.8, '#dadee2'], [1, '#f2f2f0']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.30, 0.88, 0.705], '4,8,16', '255,255,255');
    for (const u of [0.42, 0.52]) { x.fillStyle = 'rgba(250,250,250,0.2)'; x.beginPath(); x.ellipse(...P(u, 0.61), 10, 34, 0.1, 0, 7); x.fill(); }
    tunaHead(K, 0.250, 0.34, 0.68, 'rgba(4,8,16,0.6)'); tunaPec(K, 0.264, 0.520, 0.26, 0.075, 'rgba(20,26,40,0.96)'); });
  fishEye(K, 0.140, 0.480, 21, '#b4c0cc', '#04060a', { pupil: 0.6 });
  jaws(K, [0.036, 0.514], [0.044, 0.552], [0.150, 0.578], { bend: 0.003, w: 3.8, lean: 0.001, bone: 'rgba(36,46,70,0.98)', bone2: 'rgba(196,202,210,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.076, zedge: 0.008, thick: 0.72, eye: [0.140, 0.480], scaleK: 0.1, gloss: 0.85 });
}
PAINTED[262] = { paint: paintTunaBigeye, swim: 'stiff', pec: null };

//   Atlantic Mackerel (51, Scomber scombrus): a small slim spindle; the back blue-green crossed by twenty-odd dark wavy
//   bars that stop at the mid line, the flank silver with a brassy, pink-violet sheen, the belly white; two small back
//   fins set far apart; five finlets; a forked tail
function paintMackerel() {
  const K = canvasKit(51, 1024, 384), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.035, 0.505, 1], [0.090, 0.450], [0.200, 0.400], [0.340, 0.375], [0.500, 0.385], [0.660, 0.425], [0.800, 0.474], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.800, 0.536], [0.660, 0.585], [0.500, 0.628], [0.340, 0.636], [0.200, 0.610], [0.090, 0.560]];
  tunaFins(K, BODY, { fin: [70, 84, 80], d1: [0.300, 0.400, 10, 0.110], d2: 0.620, an: 0.630, sick: 0.070, nf: 5, tail: 0.190 });
  fill(BODY, lin(0.4, 0.375, 0.4, 0.636, [[0, '#0e3a44'], [0.30, '#2a8078'], [0.46, '#c8c8a8'], [0.6, '#e2d8e2'], [1, '#f8f8f6']]));
  inside(BODY, () => { tunaSkin(K, [0.035, 0.375, 0.88, 0.636], '6,26,30', '255,255,255');
    for (let i = 0; i < 30; i++) { const u = 0.215 + i * 0.022 + (rnd() - 0.5) * 0.006, top = edgeAt(BODY, u, -1); x.strokeStyle = 'rgba(8,20,24,0.9)'; x.lineWidth = 4.2 + rnd() * 1.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(u + 0.008, top)); x.bezierCurveTo(...P(u - 0.010, top + 0.03), ...P(u + 0.016, top + 0.055), ...P(u + (rnd() - 0.5) * 0.012, 0.490 + (rnd() - 0.5) * 0.012)); x.stroke(); } /* the wavy bars */
    tunaHead(K, 0.215, 0.41, 0.61, 'rgba(6,26,30,0.6)'); tunaPec(K, 0.230, 0.510, 0.08, 0.03, 'rgba(40,60,60,0.95)'); });
  fishEye(K, 0.124, 0.490, 15, '#d0d4c4', '#060a0a', { pupil: 0.52 });
  jaws(K, [0.036, 0.508], [0.042, 0.534], [0.126, 0.552], { bend: 0.002, w: 3, lean: 0.001, bone: 'rgba(30,80,80,0.98)', bone2: 'rgba(214,218,214,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.052, zedge: 0.008, thick: 0.75, eye: [0.124, 0.490], scaleK: 0, gloss: 0.9 });
}
PAINTED[51] = { paint: paintMackerel, swim: 'stiff', pec: null };

//   Wahoo (52, Acanthocybium solandri): a long steel-blue blade of a fish with a pointed beak of a snout full of
//   razor teeth; the flank silver, ruled with twenty-odd cobalt bars, some doubled or Y-shaped, running right down the
//   side; a long low first back fin; nine finlets
function paintWahoo() {
  const K = canvasKit(52, 1024, 368), { x, P, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.025, 0.505, 1], [0.090, 0.455], [0.200, 0.410], [0.360, 0.385], [0.520, 0.392], [0.680, 0.430], [0.810, 0.476], [0.880, 0.494, 1], [0.880, 0.518, 1], [0.810, 0.534], [0.680, 0.580], [0.520, 0.620], [0.360, 0.628], [0.200, 0.605], [0.090, 0.560]];
  tunaFins(K, BODY, { fin: [40, 60, 90], d1: [0.270, 0.560, 22, 0.070], d2: 0.590, an: 0.620, sick: 0.070, nf: 8, tail: 0.180 });
  fill(BODY, lin(0.4, 0.385, 0.4, 0.628, [[0, '#0c2444'], [0.30, '#2c5e90'], [0.5, '#aab8c6'], [0.8, '#dfe6ea'], [1, '#f6f6f4']]));
  inside(BODY, () => { tunaSkin(K, [0.025, 0.385, 0.88, 0.628], '6,18,36', '255,255,255');
    for (let i = 0; i < 26; i++) { const u = 0.235 + i * 0.0245 + (rnd() - 0.5) * 0.006, w = 0.006 + rnd() * 0.005; x.fillStyle = `rgba(20,60,120,${(0.5 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); x.moveTo(...P(u, 0.39)); x.lineTo(...P(u + w, 0.39)); x.lineTo(...P(u + w * 0.7 + 0.006, 0.60)); x.lineTo(...P(u + 0.004, 0.60)); x.closePath(); x.fill(); if (rnd() < 0.3) { x.beginPath(); x.moveTo(...P(u + w, 0.47)); x.lineTo(...P(u + w + 0.008, 0.39)); x.lineTo(...P(u + w + 0.012, 0.39)); x.lineTo(...P(u + w + 0.004, 0.48)); x.closePath(); x.fill(); } }
    tunaHead(K, 0.215, 0.42, 0.60, 'rgba(6,18,36,0.6)'); tunaPec(K, 0.230, 0.520, 0.08, 0.03, 'rgba(20,40,70,0.95)'); });
  fishEye(K, 0.130, 0.488, 12, '#c8ccc8', '#04080c', { pupil: 0.52 });
  jaws(K, [0.026, 0.506], [0.030, 0.530], [0.150, 0.552], { bend: 0.002, w: 3, lean: 0.0008, bone: 'rgba(40,70,110,0.98)', bone2: 'rgba(206,214,220,0.98)', teeth: [...Array(26)].map((_, i) => [i % 2, 0.04 + i * 0.036, 0.007, 0.0012]) });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.008, thick: 0.75, eye: [0.130, 0.488], scaleK: 0, gloss: 0.9 });
}
PAINTED[52] = { paint: paintWahoo, swim: 'stiff', pec: null };

// (7.19.7) The billfish and the mahi-mahi, each from its own photograph (iNaturalist; the sheet oc1 in the scratchpad's
// refs/; the black marlin from published descriptions). `billTail`: a billfish's tail: two long narrow blades in a wide
// crescent on a stalk with twin keels. `crescent`: a stiff curved fin (a marlin's back fin lobe, a pectoral, a belly fin).
function billTail(K, col, T = 0.30, u = 0.890) { const { x, path } = K, TP = [[u - 0.012, 0.497], [u + 0.030, 0.440], [0.990, 0.5 - T, 1], [u + 0.062, 0.462], [u + 0.040, 0.506], [u + 0.062, 0.550], [0.990, 0.5 + T, 1], [u + 0.030, 0.572], [u - 0.012, 0.515]];
  path(TP); x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.97)`; x.fill(); x.save(); path(TP); x.clip(); rayFin(K, [u, 0.498], [u, 0.514], [0.999, 0.5 - T * 1.1], [0.999, 0.5 + T * 1.1], 26, { len: () => 1.1, w: 1.3, col: col.map((q) => Math.min(255, q + 44)), web: 0, ray: 0.5 }); x.restore();
  for (const dv of [-0.010, 0.010]) { path([[u - 0.040, 0.506 + dv], [u, 0.500 + dv * 2.2], [u + 0.010, 0.506 + dv * 1.6], [u - 0.036, 0.512 + dv]]); x.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.97)`; x.fill(); } }
function crescent(K, pts, col, edge) { const { x, path } = K; path(pts); x.fillStyle = col; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = 1.4; x.stroke(); } }
function billSkin(K, box, dark, light) { const { x, P, rnd, W, H } = K, [u0, v0, u1, v1] = box;
  for (let i = 0; i < 3000; i++) { const u = u0 + rnd() * (u1 - u0), v = v0 + rnd() * (v1 - v0); x.fillStyle = rnd() < 0.5 ? `rgba(${dark},${(0.04 + rnd() * 0.09).toFixed(3)})` : `rgba(${light},${(0.04 + rnd() * 0.10).toFixed(3)})`; x.fillRect(u * W, v * H, 1.6, 1.6); }
  for (let i = 0; i < 220; i++) { const u = u0 + 0.2 + rnd() * (u1 - u0 - 0.26), v = v0 + rnd() * (v1 - v0); x.strokeStyle = `rgba(${light},${(0.05 + rnd() * 0.08).toFixed(3)})`; x.lineWidth = 1; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.02 + rnd() * 0.03, v + 0.002)); x.stroke(); } /* the long thin scales sunk in the skin */ }

//   Swordfish (42, Xiphias gladius): a heavy round body ending in a long FLAT sword a third of its length; no scales
//   and no pelvic fins at all; a tall stiff back fin like a shark's, a second tiny one at the tail; a huge blue eye;
//   bronze-black back fading through a rosy grey to a dull pale belly; one wide keel
function paintSwordfish() {
  const K = canvasKit(42, 1024, 512), { x, P, path, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.004, 0.492, 1], [0.160, 0.486], [0.290, 0.470], [0.340, 0.430], [0.430, 0.380], [0.540, 0.380], [0.680, 0.420], [0.800, 0.474], [0.884, 0.496, 1], [0.884, 0.516, 1], [0.800, 0.536], [0.680, 0.590], [0.540, 0.630], [0.430, 0.630], [0.350, 0.590], [0.300, 0.530], [0.160, 0.504], [0.004, 0.500, 1]];
  const C = [50, 46, 52], f = 'rgba(50,46,52,0.97)';
  crescent(K, [[0.410, 0.390], [0.420, 0.250], [0.450, 0.150, 1], [0.470, 0.280], [0.520, 0.384]], f); /* the tall stiff back fin */
  crescent(K, [[0.790, 0.470], [0.800, 0.440], [0.826, 0.436, 1], [0.814, 0.478]], f); crescent(K, [[0.770, 0.550], [0.790, 0.590, 1], [0.810, 0.546]], f);
  crescent(K, [[0.600, 0.616], [0.620, 0.700], [0.660, 0.750, 1], [0.650, 0.640], [0.680, 0.594]], f);
  billTail(K, C, 0.30);
  fill(BODY, lin(0.4, 0.38, 0.4, 0.63, [[0, '#1a1614'], [0.3, '#4a3e3a'], [0.55, '#8c7c80'], [0.8, '#b8b0b0'], [1, '#d8d4d0']]));
  inside(BODY, () => { billSkin(K, [0.004, 0.38, 0.884, 0.63], '10,8,8', '236,226,226');
    x.fillStyle = lin(0, 0.49, 0, 0.50, [[0, 'rgba(20,16,14,0.7)'], [1, 'rgba(120,110,110,0.2)']]); x.fillRect(0, H * 0.47, W * 0.30, H * 0.05); strokeQ(K, [0.010, 0.496], [0.160, 0.495], [0.300, 0.498], 'rgba(200,190,186,0.5)', 1.4); /* the sword's flat edge */
    strokeQ(K, [0.400, 0.410], [0.436, 0.510], [0.396, 0.610], 'rgba(10,8,8,0.6)', 2.2); strokeQ(K, [0.430, 0.470], [0.660, 0.486], [0.880, 0.506], 'rgba(10,8,8,0.3)', 1.2); });
  crescent(K, [[0.420, 0.580], [0.470, 0.640], [0.500, 0.760, 1], [0.450, 0.660], [0.408, 0.606]], f); /* the pectoral, set low, hanging */
  fishEye(K, 0.352, 0.476, 22, '#3c6c9c', '#04060a', { pupil: 0.56 });
  jaws(K, [0.292, 0.508], [0.300, 0.532], [0.350, 0.552], { bend: 0.002, w: 3, lean: 0.0008, bone: 'rgba(60,52,54,0.98)', bone2: 'rgba(150,140,140,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.062, zedge: 0.006, thick: 0.75, eye: [0.352, 0.476], scaleK: 0, gloss: 0.75 });
}
PAINTED[42] = { paint: paintSwordfish, swim: 'stiff', pec: null };

// a marlin's or sailfish's body: a round spear with a long bill, the head sloping up to a high shoulder
const MARLIN = (sh) => [[0.004, 0.490, 1], [0.170, 0.484], [0.270, 0.470], [0.330, 0.420], [0.400, sh], [0.540, sh + 0.020], [0.700, 0.440], [0.820, 0.482], [0.890, 0.498, 1], [0.890, 0.514, 1], [0.820, 0.530], [0.700, 0.570], [0.540, 0.620], [0.400, 0.626], [0.340, 0.600], [0.290, 0.560], [0.240, 0.520], [0.200, 0.506, 1]];
function marlinParts(K, BODY, o) { const { x, path } = K, e = (u, s) => edgeAt(BODY, u, s) - s * 0.008, f = `rgba(${o.fin[0]},${o.fin[1]},${o.fin[2]},0.97)`;
  crescent(K, [[0.660, e(0.660, -1)], [0.680, e(0.660, -1) - 0.05], [0.730, e(0.700, -1) - 0.04, 1], [0.716, e(0.716, -1)]], f); crescent(K, [[0.660, e(0.660, 1)], [0.680, e(0.660, 1) + 0.05], [0.730, e(0.700, 1) + 0.04, 1], [0.716, e(0.716, 1)]], f);
  crescent(K, [[0.560, e(0.560, 1)], [0.580, e(0.560, 1) + 0.10], [0.640, e(0.600, 1) + 0.13, 1], [0.620, e(0.620, 1) + 0.03], [0.640, e(0.640, 1)]], f);
  for (let i = 0; i < 2; i++) strokeQ(K, [0.380 + i * 0.008, e(0.380, 1) - 0.006], [0.450, e(0.380, 1) + 0.09 + i * 0.02], [0.560 + i * 0.03, e(0.380, 1) + 0.16 + i * 0.03], f, 3.2 - i); /* the pelvic fins: two long thin rods */
  billTail(K, o.fin, o.T || 0.30); }
function marlinHead(K, o) { strokeQ(K, [0.372, 0.420], [0.410, 0.512], [0.366, 0.610], o.line, 2.2); strokeQ(K, [0.330, 0.450], [0.350, 0.520], [0.330, 0.590], o.line, 1.4);
  fishEye(K, 0.300, 0.468, 14, o.iris, '#04060a', { pupil: 0.55 });
  jaws(K, [0.196, 0.508], [0.210, 0.530], [0.300, 0.556], { bend: 0.002, w: 3, lean: 0.0008, bone: o.jaw, bone2: 'rgba(210,214,220,0.98)', teeth: [] }); }

//   Indo-Pacific Sailfish (43, Istiophorus platypterus): the sail: its first back fin runs nearly the whole back and
//   stands far taller than the body is deep, cobalt blue sprinkled with black spots, its rays showing; the body slim,
//   dark blue above, silver-brown below, with rows of pale blue dots in bars down the flank; very long thin pelvic fins
function paintSailfish() {
  const K = canvasKit(43, 1024, 704), { x, P, path, fill, lin, inside, rnd, W, H } = K, BODY = MARLIN(0.440);
  const e = (u, s) => edgeAt(BODY, u, s) - s * 0.008, FIN = [26, 44, 100];
  { const top = [], n = 40; for (let i = 0; i <= n; i++) { const k = i / n, u = 0.340 + k * 0.330, h = 0.070 + 0.300 * Math.pow(Math.sin(Math.min(1, k * 1.15) * 3.14), 0.6) * (1 - k * 0.35); top.push([u + 0.02, e(u, -1) - h + Math.sin(i * 1.7) * 0.006]); }
    const pts = [[0.340, e(0.340, -1)], ...top, [0.670, e(0.670, -1)]]; path(pts); x.fillStyle = lin(0.5, 0.1, 0.5, 0.5, [[0, '#16307c'], [1, '#101c4c']]); x.fill();
    x.save(); path(pts); x.clip(); for (let i = 0; i < 44; i++) { const u = 0.342 + i * 0.0076; x.strokeStyle = 'rgba(110,140,220,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(...P(u, e(u, -1))); x.lineTo(...P(u + 0.024, 0.02)); x.stroke(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(4,6,20,0.8)'; x.beginPath(); x.ellipse(...P(0.36 + rnd() * 0.3, 0.14 + rnd() * 0.3), 3 + rnd() * 4, 3 + rnd() * 5, 0, 0, 7); x.fill(); } x.restore(); }
  marlinParts(K, BODY, { fin: FIN, T: 0.27 });
  for (let i = 0; i < 2; i++) strokeQ(K, [0.384 + i * 0.008, e(0.384, 1)], [0.470, e(0.384, 1) + 0.16 + i * 0.02], [0.640 + i * 0.03, e(0.384, 1) + 0.22 + i * 0.03], 'rgba(26,44,100,0.97)', 3 - i);
  fill(BODY, lin(0.4, 0.40, 0.4, 0.68, [[0, '#0c1840'], [0.35, '#24407c'], [0.6, '#8c8c96'], [0.85, '#c8c0b4'], [1, '#e2dcd2']]));
  inside(BODY, () => { billSkin(K, [0.004, 0.38, 0.89, 0.70], '6,10,30', '236,240,250');
    for (let b = 0; b < 16; b++) { const u = 0.400 + b * 0.028; for (let q = 0; q < 8; q++) { x.fillStyle = 'rgba(150,200,250,0.75)'; x.beginPath(); x.ellipse(...P(u + q * 0.002 + (rnd() - 0.5) * 0.003, 0.462 + q * 0.018), 2.6, 3.4, 0, 0, 7); x.fill(); } } });
  crescent(K, [[0.384, 0.580], [0.440, 0.620], [0.520, 0.650, 1], [0.450, 0.600], [0.390, 0.560]], 'rgba(20,34,84,0.97)');
  marlinHead(K, { line: 'rgba(6,10,30,0.6)', iris: '#c0c8d0', jaw: 'rgba(26,40,90,0.98)' });
  return relief(K.c, BODY, { zmax: 0.050, zedge: 0.006, thick: 0.75, scaleK: 0, gloss: 0.8 });
}
PAINTED[43] = { paint: paintSailfish, swim: 'stiff', pec: null, flut: 0.02, rip: [4, 16] };

//   Atlantic Blue Marlin (44, Makaira nigricans; one leaping): the heaviest of the spears: a tall shoulder, a round
//   thick bill; cobalt-black back, silver-white below, fifteen-odd pale blue bars of dots and dashes down the flank;
//   the back fin a pointed lobe at the front, lower than the body is deep, then a long low run
function marlinFin(K, BODY, h, fin, low = 0.030) { const { x, path } = K, e = (u) => edgeAt(BODY, u, -1) + 0.008, pts = [[0.376, e(0.376)], [0.392, e(0.376) - h * 0.7], [0.420, e(0.376) - h, 1], [0.440, e(0.440) - h * 0.45], [0.480, e(0.480) - low], [0.640, e(0.640) - low * 0.8], [0.650, e(0.650)]];
  path(pts); x.fillStyle = `rgba(${fin[0]},${fin[1]},${fin[2]},0.95)`; x.fill(); x.save(); path(pts); x.clip(); for (let i = 0; i < 40; i++) { const u = 0.378 + i * 0.0068; x.strokeStyle = `rgba(${Math.min(255, fin[0] + 60)},${Math.min(255, fin[1] + 70)},${Math.min(255, fin[2] + 90)},0.4)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...K.P(u, e(u))); x.lineTo(...K.P(u + 0.03, e(u) - h * 1.2)); x.stroke(); } x.restore(); }
function paintMarlinBlue() {
  const K = canvasKit(44, 1024, 512), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = MARLIN(0.360), FIN = [18, 30, 70];
  marlinFin(K, BODY, 0.170, FIN); marlinParts(K, BODY, { fin: FIN, T: 0.31 });
  fill(BODY, lin(0.4, 0.36, 0.4, 0.63, [[0, '#060c20'], [0.36, '#16306c'], [0.56, '#8c98a8'], [0.8, '#d4d8dc'], [1, '#f0f0ee']]));
  inside(BODY, () => { billSkin(K, [0.004, 0.36, 0.89, 0.63], '4,8,22', '240,244,252');
    for (let b = 0; b < 15; b++) { const u = 0.410 + b * 0.031 + (rnd() - 0.5) * 0.006; for (let q = 0; q < 9; q++) { if (rnd() < 0.2) continue; x.fillStyle = 'rgba(150,196,246,0.6)'; x.beginPath(); x.ellipse(...P(u + q * 0.002, 0.395 + q * 0.020), 2.4, 3.6 + rnd() * 4, 0, 0, 7); x.fill(); } } });
  crescent(K, [[0.384, 0.570], [0.450, 0.610], [0.540, 0.640, 1], [0.460, 0.590], [0.390, 0.550]], 'rgba(14,24,60,0.97)');
  marlinHead(K, { line: 'rgba(4,8,22,0.6)', iris: '#b8c4d0', jaw: 'rgba(20,34,80,0.98)' });
  return relief(K.c, BODY, { zmax: 0.064, zedge: 0.006, thick: 0.78, scaleK: 0, gloss: 0.8 });
}
PAINTED[44] = { paint: paintMarlinBlue, swim: 'stiff', pec: null };

//   Striped Marlin (269, Kajikia audax; one working a bait ball): slimmer than the blue; its mark is a dozen or more
//   bold, clean pale-blue stripes straight down the dark flank, lit up when it hunts; a tall pointed back fin, as high
//   as the body is deep; a long slender bill
function paintMarlinStriped() {
  const K = canvasKit(269, 1024, 512), { x, P, fill, lin, inside, rnd, W, H } = K, BODY = MARLIN(0.390), FIN = [20, 30, 80];
  marlinFin(K, BODY, 0.250, FIN, 0.040); marlinParts(K, BODY, { fin: FIN, T: 0.29 });
  fill(BODY, lin(0.4, 0.39, 0.4, 0.63, [[0, '#080c24'], [0.4, '#1a2c70'], [0.62, '#7c88a0'], [0.82, '#d0d4da'], [1, '#f0f0ee']]));
  inside(BODY, () => { billSkin(K, [0.004, 0.39, 0.89, 0.63], '4,8,24', '240,244,252');
    for (let b = 0; b < 15; b++) { const u = 0.400 + b * 0.031 + (rnd() - 0.5) * 0.004, w = 0.0050 + rnd() * 0.002; x.fillStyle = `rgba(170,214,255,${(0.6 + rnd() * 0.25).toFixed(2)})`; x.beginPath(); x.moveTo(...P(u, 0.385)); x.bezierCurveTo(...P(u + 0.004, 0.44), ...P(u - 0.002, 0.52), ...P(u + 0.006, 0.590)); x.lineTo(...P(u + 0.006 + w * 0.6, 0.590)); x.bezierCurveTo(...P(u - 0.002 + w, 0.52), ...P(u + 0.004 + w, 0.44), ...P(u + w, 0.385)); x.closePath(); x.fill(); } });
  crescent(K, [[0.384, 0.570], [0.450, 0.610], [0.540, 0.640, 1], [0.460, 0.590], [0.390, 0.550]], 'rgba(16,24,66,0.97)');
  marlinHead(K, { line: 'rgba(4,8,24,0.6)', iris: '#b8c4d0', jaw: 'rgba(22,34,88,0.98)' });
  return relief(K.c, BODY, { zmax: 0.056, zedge: 0.006, thick: 0.78, scaleK: 0, gloss: 0.8 });
}
PAINTED[269] = { paint: paintMarlinStriped, swim: 'stiff', pec: null };

//   Black Marlin (270, Istiompax indica; from published descriptions: no photograph was fetched): the most massive
//   shoulder of any marlin, a short heavy bill; slate blue-black above, silver-white below, almost unmarked; its back
//   fin the lowest and roundest; its pectoral fins are rigid aerofoils that cannot fold flat: they stand out from the body
function paintMarlinBlack() {
  const K = canvasKit(270, 1024, 528), { x, P, fill, lin, inside, rnd, W, H } = K, FIN = [16, 20, 34];
  const BODY = [[0.030, 0.490, 1], [0.180, 0.482], [0.270, 0.466], [0.330, 0.400], [0.400, 0.335], [0.540, 0.350], [0.700, 0.430], [0.820, 0.480], [0.890, 0.498, 1], [0.890, 0.514, 1], [0.820, 0.532], [0.700, 0.580], [0.540, 0.635], [0.400, 0.640], [0.340, 0.610], [0.290, 0.565], [0.240, 0.522], [0.200, 0.506, 1]];
  marlinFin(K, BODY, 0.110, FIN, 0.024); marlinParts(K, BODY, { fin: FIN, T: 0.31 });
  fill(BODY, lin(0.4, 0.335, 0.4, 0.64, [[0, '#06080e'], [0.4, '#1c2434'], [0.58, '#7e8690'], [0.8, '#cfd2d4'], [1, '#eeeeec']]));
  inside(BODY, () => { billSkin(K, [0.03, 0.335, 0.89, 0.64], '2,4,8', '236,240,246');
    for (let b = 0; b < 12; b++) { x.fillStyle = 'rgba(160,180,210,0.10)'; x.fillRect(W * (0.42 + b * 0.036), H * 0.38, W * 0.008, H * 0.2); } });
  crescent(K, [[0.384, 0.560], [0.430, 0.640], [0.500, 0.740, 1], [0.460, 0.630], [0.408, 0.546]], 'rgba(14,18,30,0.97)'); /* the rigid pectoral, standing out */
  marlinHead(K, { line: 'rgba(2,4,8,0.6)', iris: '#b4bcc4', jaw: 'rgba(24,30,46,0.98)' });
  return relief(K.c, BODY, { zmax: 0.070, zedge: 0.006, thick: 0.8, scaleK: 0, gloss: 0.8 });
}
PAINTED[270] = { paint: paintMarlinBlack, swim: 'stiff', pec: null };

//   Mahi-mahi (45, Coryphaena hippurus; a bull among a school): a long flat-sided blade, deepest at the head: the
//   male's forehead is a tall blunt cliff; a single back fin runs from above the eye to the tail; electric green-gold
//   flanks shading to blue on the back, scattered with small dark and blue spots; a deeply forked yellow tail
function paintMahi() {
  const K = canvasKit(45, 1024, 512), { x, P, path, fill, lin, inside, rnd, W, H } = K;
  const BODY = [[0.040, 0.560, 1], [0.044, 0.420], [0.080, 0.320], [0.160, 0.290], [0.320, 0.320], [0.520, 0.380], [0.720, 0.450], [0.860, 0.490], [0.890, 0.496, 1], [0.890, 0.516, 1], [0.860, 0.520], [0.720, 0.560], [0.520, 0.620], [0.320, 0.670], [0.160, 0.690], [0.080, 0.650]];
  const e = (u, s) => edgeAt(BODY, u, s) - s * 0.010, DF = [30, 70, 110];
  softFin(K, [[0.110, e(0.110, -1)], [0.150, e(0.110, -1) - 0.095, 1], [0.500, e(0.500, -1) - 0.085], [0.860, e(0.860, -1) - 0.030], [0.860, e(0.860, -1)]], [0.110, e(0.110, -1)], [0.860, e(0.860, -1)], [0.150, e(0.110, -1) - 0.12], [0.900, e(0.860, -1) - 0.05], 60, DF, null);
  softFin(K, [[0.520, e(0.520, 1)], [0.550, e(0.520, 1) + 0.060, 1], [0.860, e(0.860, 1) + 0.022], [0.860, e(0.860, 1)]], [0.520, e(0.520, 1)], [0.860, e(0.860, 1)], [0.540, e(0.520, 1) + 0.08], [0.900, e(0.860, 1) + 0.03], 30, [150, 150, 60], null);
  softFin(K, [[0.878, 0.498], [0.930, 0.420], [0.990, 0.250, 1], [0.952, 0.506], [0.990, 0.760, 1], [0.930, 0.590], [0.878, 0.514]], [0.890, 0.500], [0.890, 0.512], [0.999, 0.24], [0.999, 0.77], 24, [140, 138, 76], null);
  softFin(K, [[0.230, e(0.230, 1)], [0.270, e(0.270, 1)], [0.330, e(0.25, 1) + 0.12, 1], [0.270, e(0.25, 1) + 0.08]], [0.232, e(0.232, 1)], [0.268, e(0.268, 1)], [0.290, e(0.25, 1) + 0.13], [0.340, e(0.25, 1) + 0.12], 6, [40, 60, 70], null);
  fill(BODY, lin(0.4, 0.29, 0.4, 0.69, [[0, '#0e4a6a'], [0.22, '#2a8a84'], [0.45, '#8cc050'], [0.7, '#d8d048'], [1, '#e8e4a8']]));
  inside(BODY, () => { bassSkin(K, [0.04, 0.29, 0.89, 0.69], 0.21, '10,50,40', '250,255,200', 3.6);
    spots(K, 150, [0.10, 0.34, 0.86, 0.64], 1.6, 3.4, 'rgba(14,50,90,0.75)', 1); spots(K, 70, [0.10, 0.34, 0.86, 0.60], 1.6, 3, 'rgba(80,190,240,0.8)', 1);
    strokeQ(K, [0.200, 0.330], [0.240, 0.500], [0.196, 0.680], 'rgba(10,50,40,0.7)', 2.4); strokeQ(K, [0.210, 0.440], [0.280, 0.400], [0.360, 0.470], 'rgba(10,50,40,0.4)', 1.4); strokeQ(K, [0.360, 0.470], [0.620, 0.500], [0.888, 0.506], 'rgba(10,50,40,0.4)', 1.4); });
  softFin(K, [[0.212, 0.540], [0.280, 0.520], [0.340, 0.600, 1], [0.280, 0.610], [0.216, 0.580]], [0.214, 0.544], [0.218, 0.576], [0.350, 0.560], [0.300, 0.630], 10, [60, 110, 110], null);
  fishEye(K, 0.110, 0.500, 13, '#e8d870', '#0a1410', { pupil: 0.5 });
  jaws(K, [0.040, 0.566], [0.046, 0.600], [0.130, 0.620], { bend: 0.004, w: 4, lean: 0.001, bone: 'rgba(60,120,90,0.98)', bone2: 'rgba(214,214,120,0.98)', teeth: [] });
  return relief(K.c, BODY, { zmax: 0.046, zedge: 0.006, thick: 0.4, eye: [0.110, 0.500], scaleK: 0.2, gloss: 0.8 });
}
PAINTED[45] = { paint: paintMahi, swim: 'tail', pec: null };

// (7.20.0, owner: "can you do everything else?") `fishPlan`: one way to lay out a fin-fish from its own numbers, so each
// species is its own outline, its own fins at their own places and sizes, its own colours and marks, read from its
// photograph, without the same forty lines being written again for each. Order: fins, body, skin, marks, head, eye, jaw.
//   body   the outline (head left)            grad   the flank's colours, back to belly [[k, colour]...]
//   fin    [r, g, b]; edge: a fin's rim colour   spine  the spines' colour
//   dors   back fins [[u0, u1, height, lean, spines]] (spines: how many, for a spiny fin)   anal  belly fins [[u0, u1, height, lean]]
//   tail   [root u, spread, fork depth (negative: rounded), colour?]   pelv  pelvic fin's place along the belly
//   pec    [u, v, length, height, colour]      skin   { g: gill's place, dark, light, sc: scale size (0: none) }
//   marks  (K, BODY) painted inside the body   pre / post  (K, BODY) painted before the body / after everything
//   eye    [u, v, r, iris, rim]   jaw  [tip of upper, tip of lower, corner, opts]   rel  relief's options
function fishPlan(id, o) { return () => { const K = canvasKit(id, o.W || 1024, o.H || 512), { x, P, path, fill, lin, inside, rnd, W, H } = K, BODY = o.body, e = (u, s) => edgeAt(BODY, u, s) - s * 0.012, c = o.fin, ed = o.edge || null;
  const v0 = Math.min(...BODY.map((p) => p[1])), v1 = Math.max(...BODY.map((p) => p[1])), u0 = Math.min(...BODY.map((p) => p[0])), u1 = Math.max(...BODY.map((p) => p[0]));
  if (o.pre) o.pre(K, BODY);
  for (const [a, b, h, lean = 0.03, sp = 0, col] of o.dors || []) { if (sp) spinyFin(K, BODY, a, b, sp, h, o.spine || `rgba(${Math.min(255, c[0] + 70)},${Math.min(255, c[1] + 70)},${Math.min(255, c[2] + 70)},0.95)`, `rgba(${(col || c)[0]},${(col || c)[1]},${(col || c)[2]},0.9)`, lean);
    else softFin(K, [[a, e(a, -1)], [a + (b - a) * 0.18 + lean * 0.3, e(a, -1) - h, 1], [b + lean, e(b, -1) - h * 0.45], [b, e(b, -1)]], [a, e(a, -1)], [b, e(b, -1)], [a + (b - a) * 0.15, e(a, -1) - h * 1.2], [b + lean * 2, e(b, -1) - h * 0.5], Math.max(6, Math.round((b - a) * 70)), col || c, ed); }
  for (const [a, b, h, lean = 0.03, col] of o.anal || []) softFin(K, [[a, e(a, 1)], [a + (b - a) * 0.18 + lean * 0.3, e(a, 1) + h, 1], [b + lean, e(b, 1) + h * 0.45], [b, e(b, 1)]], [a, e(a, 1)], [b, e(b, 1)], [a + (b - a) * 0.15, e(a, 1) + h * 1.2], [b + lean * 2, e(b, 1) + h * 0.5], Math.max(6, Math.round((b - a) * 70)), col || c, ed);
  if (o.tail) { const [tu, sp, fk, tc] = o.tail, t0 = edgeAt(BODY, tu - 0.004, -1), t1 = edgeAt(BODY, tu - 0.004, 1), m = (t0 + t1) / 2, tx = o.tailX || 0.975; softFin(K, [[tu - 0.012, t0 + 0.004], [tx - 0.04, m - sp * 0.82], [tx, m - sp, 1], [tx - Math.max(0, fk), m - (fk < 0 ? sp * 0.5 : 0)], ...(fk < 0 ? [[tx - fk, m]] : []), [tx - Math.max(0, fk), m + (fk < 0 ? sp * 0.5 : 0)], [tx, m + sp, 1], [tx - 0.04, m + sp * 0.82], [tu - 0.012, t1 - 0.004]].filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]), [tu, t0], [tu, t1], [tx + 0.015, m - sp * 1.1], [tx + 0.015, m + sp * 1.1], 20, tc || c, ed); }
  if (o.pelv != null) { const u = o.pelv, h = o.pelvH || 0.11; softFin(K, [[u, e(u, 1)], [u + 0.04, e(u + 0.04, 1)], [u + 0.07, e(u, 1) + h, 1], [u + 0.02, e(u, 1) + h * 0.7]], [u, e(u, 1)], [u + 0.04, e(u + 0.04, 1)], [u + 0.02, e(u, 1) + h * 1.1], [u + 0.09, e(u, 1) + h], 6, o.pelvCol || c, ed); }
  fill(BODY, lin(0.4, v0, 0.4, v1, o.grad));
  inside(BODY, () => { const s = o.skin || {}; if (s.sc !== 0) bassSkin(K, [u0, v0, u1, v1], s.g ?? 0.24, s.dark || '20,24,28', s.light || '255,255,255', s.sc || 5); else tunaSkin(K, [u0, v0, u1, v1], s.dark || '20,24,28', s.light || '255,255,255');
    if (o.marks) o.marks(K, BODY); if (o.gill) rockHead(K, { g: o.gill[0], t: o.gill[1], b: o.gill[2], line: o.gill[3] || 'rgba(10,14,18,0.6)', spine: o.gill[4] || 'rgba(0,0,0,0)' }); });
  if (o.pec) rockPec(K, o.pec[0], o.pec[1], o.pec[2], o.pec[3], o.pec[4] || c, ed);
  if (o.eye) fishEye(K, o.eye[0], o.eye[1], o.eye[2], o.eye[3], o.eye[4] || '#0a0c0e', { pupil: o.eye[5] || 0.5 });
  if (o.jaw) jaws(K, o.jaw[0], o.jaw[1], o.jaw[2], Object.assign({ bend: 0.003, w: 3.4, lean: 0.001, bone: 'rgba(70,80,86,0.98)', bone2: 'rgba(206,212,214,0.98)', teeth: [] }, o.jaw[3] || {}));
  if (o.post) o.post(K, BODY);
  return relief(K.c, BODY, Object.assign({ zmax: 0.05, zedge: 0.008, thick: 0.55, eye: o.eye ? [o.eye[0], o.eye[1]] : undefined, scaleK: 0.4, gloss: 0.7 }, o.rel || {})); }; }
const plan = (id, swim, o, extra) => { PAINTED[id] = Object.assign({ paint: fishPlan(id, o), swim, pec: null }, extra || {}); };
const SLIM = (top, bot, tu = 0.868) => [[0.040, 0.510, 1], [0.090, 0.5 - (0.5 - top) * 0.55], [0.200, 0.5 - (0.5 - top) * 0.88], [0.350, top], [0.520, top + 0.006], [0.690, 0.5 - (0.5 - top) * 0.62], [0.820, 0.476], [tu, 0.484, 1], [tu, 0.526, 1], [0.820, 0.534], [0.690, 0.5 + (bot - 0.5) * 0.62], [0.520, bot - 0.006], [0.350, bot], [0.200, 0.5 + (bot - 0.5) * 0.88], [0.090, 0.5 + (bot - 0.5) * 0.55]];

// ---- the rest of the open ocean (iNaturalist; the sheet oc2 in the scratchpad's refs/; the sunfish and the remora from published descriptions: the lookup returned other things)
//   Atlantic Herring (48): a slim silver fish, blue-green back with a steel sheen, large loose scales, a keeled belly, one small back fin at mid body, a forked tail, the lower jaw the longer
plan(48, 'tail', { H: 384, body: SLIM(0.310, 0.720), grad: [[0, '#14304a'], [0.26, '#3a6c8c'], [0.42, '#b8c8d0'], [0.8, '#eef0f0'], [1, '#f8f8f6']], fin: [120, 136, 146], dors: [[0.440, 0.540, 0.090]], anal: [[0.690, 0.800, 0.045]], tail: [0.868, 0.170, 0.070], pelv: 0.470, pelvH: 0.06, pec: [0.226, 0.560, 0.10, 0.06, [150, 164, 172]], skin: { g: 0.21, dark: '10,30,50', light: '255,255,255', sc: 6 }, gill: [0.210, 0.36, 0.68, 'rgba(10,30,50,0.6)'],
  marks: (K) => { for (let i = 0; i < 26; i++) needle(K, 0.24 + i * 0.022, 0.712 - Math.abs(i - 10) * 0.004, 0.004, 0.010, 0.0016, 'rgba(180,196,204,0.8)'); /* the keel's small scutes */ },
  eye: [0.124, 0.488, 16, '#d8dcd8', '#0a1018', 0.52], jaw: [[0.046, 0.500], [0.040, 0.528], [0.118, 0.550], { bone: 'rgba(60,96,120,0.98)' }], rel: { gloss: 0.9, thick: 0.45 } });
//   Pacific Sardine (49): a rounder little herring: blue-green back, silver flank with a row of dark round spots along the upper side, a second fainter row above; fine ridges on the gill cover
plan(49, 'tail', { H: 368, body: SLIM(0.330, 0.700), grad: [[0, '#143c44'], [0.26, '#3a7c80'], [0.42, '#c0ccc8'], [0.8, '#f0f0ec'], [1, '#f8f8f4']], fin: [130, 150, 150], dors: [[0.430, 0.530, 0.080]], anal: [[0.700, 0.800, 0.040]], tail: [0.868, 0.165, 0.072], pelv: 0.480, pelvH: 0.05, pec: [0.226, 0.560, 0.09, 0.05, [150, 170, 170]], skin: { g: 0.21, dark: '10,40,44', light: '255,255,255', sc: 5 }, gill: [0.210, 0.38, 0.66, 'rgba(10,40,44,0.6)'],
  marks: (K) => { const { x, P, rnd } = K; let u = 0.250; while (u < 0.80) { x.fillStyle = `rgba(14,30,40,${(0.6 + rnd() * 0.3).toFixed(2)})`; x.beginPath(); x.arc(...P(u, 0.440 + (u - 0.25) * 0.07 + (rnd() - 0.5) * 0.004), 3.4 + rnd() * 2.2, 0, 7); x.fill(); u += 0.030 + rnd() * 0.018; } u = 0.30; while (u < 0.66) { x.fillStyle = 'rgba(14,30,40,0.35)'; x.beginPath(); x.arc(...P(u, 0.396 + (u - 0.3) * 0.08 + (rnd() - 0.5) * 0.004), 2 + rnd() * 1.6, 0, 7); x.fill(); u += 0.04 + rnd() * 0.03; } for (let i = 0; i < 6; i++) strokeQ(K, [0.150, 0.50 + i * 0.012], [0.180, 0.52 + i * 0.012], [0.206, 0.56 + i * 0.006], 'rgba(10,40,44,0.35)', 1); },
  eye: [0.122, 0.490, 15, '#dcdcd4', '#0a1014', 0.52], jaw: [[0.044, 0.504], [0.044, 0.528], [0.112, 0.546], { bone: 'rgba(60,110,110,0.98)' }], rel: { gloss: 0.9, thick: 0.6 } });
//   Northern Anchovy (50): small and slender with a long rounded snout overhanging a huge mouth that runs back behind the eye; green-blue back, a bright silver stripe on the flank, half clear
plan(50, 'tail', { H: 420, body: [[0.030, 0.492], [0.060, 0.450], [0.180, 0.418], [0.350, 0.404], [0.520, 0.410], [0.690, 0.444], [0.820, 0.478], [0.868, 0.486, 1], [0.868, 0.524, 1], [0.820, 0.530], [0.690, 0.566], [0.520, 0.604], [0.350, 0.612], [0.200, 0.596], [0.090, 0.556], [0.040, 0.520]], grad: [[0, '#1c4a3c'], [0.3, '#5c9080'], [0.44, '#e6eeea'], [0.56, '#c8d4d0'], [1, '#f2f0ea']], fin: [150, 166, 156], dors: [[0.450, 0.540, 0.075]], anal: [[0.640, 0.790, 0.045]], tail: [0.868, 0.170, 0.074], pelv: 0.450, pelvH: 0.05, pec: [0.214, 0.570, 0.08, 0.04, [170, 180, 170]], skin: { g: 0.20, dark: '14,50,40', light: '255,255,255', sc: 4 }, gill: [0.200, 0.43, 0.59, 'rgba(14,50,40,0.6)'],
  marks: (K) => { strokeQ(K, [0.210, 0.482], [0.540, 0.490], [0.860, 0.504], 'rgba(255,255,255,0.75)', 7); },
  eye: [0.096, 0.478, 15, '#dcdcd0', '#0a100c', 0.52], jaw: [[0.050, 0.512], [0.058, 0.530], [0.186, 0.560], { bone: 'rgba(80,120,104,0.98)', w: 2.6 }], rel: { gloss: 0.9, thick: 0.6 } });
//   Tropical Two-wing Flyingfish (47): a blunt-headed blue torpedo, dark indigo above and silver below, a big eye; its pectoral fins are long dusky wings that reach the tail's root; the tail's LOWER lobe much the longer
plan(47, 'tail', { H: 448, body: SLIM(0.370, 0.640), grad: [[0, '#0c1436'], [0.34, '#22387c'], [0.5, '#9aa8c0'], [0.8, '#e6eaee'], [1, '#f6f6f4']], fin: [70, 80, 110], dors: [[0.700, 0.810, 0.050]], anal: [[0.720, 0.810, 0.040]], pelv: 0.520, pelvH: 0.06, skin: { g: 0.20, dark: '8,12,40', light: '255,255,255', sc: 5 }, gill: [0.200, 0.43, 0.58, 'rgba(8,12,40,0.6)'],
  pre: (K) => { softFin(K, [[0.856, 0.488], [0.930, 0.400], [0.960, 0.330, 1], [0.925, 0.500], [0.985, 0.740, 1], [0.920, 0.610], [0.856, 0.524]], [0.868, 0.490], [0.868, 0.522], [0.99, 0.32], [0.999, 0.75], 20, [60, 70, 100], null); },
  post: (K) => { const { x, path, P } = K, pts = [[0.214, 0.500], [0.400, 0.440], [0.640, 0.330], [0.800, 0.300, 1], [0.720, 0.420], [0.500, 0.520], [0.230, 0.540]]; path(pts); x.fillStyle = 'rgba(40,50,84,0.72)'; x.fill(); x.save(); path(pts); x.clip(); rayFin(K, [0.216, 0.504], [0.228, 0.536], [0.84, 0.26], [0.62, 0.56], 16, { len: () => 1.1, w: 1.4, col: [150, 164, 210], web: 0, ray: 0.6 }); x.restore(); },
  eye: [0.110, 0.490, 19, '#d0d4dc', '#06080e', 0.55], jaw: [[0.042, 0.508], [0.044, 0.528], [0.090, 0.540], { bone: 'rgba(40,56,110,0.98)' }], rel: { gloss: 0.85, thick: 0.7 } });
//   Rainbow Runner (263): a slim spindle of a jack: olive-blue back, then two bright light-blue stripes with a yellow-olive band between them along the whole side, white belly; a deeply forked yellow tail; a two-rayed finlet behind each long fin
plan(263, 'stiff', { H: 400, body: SLIM(0.330, 0.690, 0.880), grad: [[0, '#1c3a4a'], [0.3, '#4a7480'], [0.5, '#c8d0cc'], [1, '#f6f4ee']], fin: [130, 136, 90], dors: [[0.290, 0.380, 0.060, 0.02, 6], [0.400, 0.780, 0.070, 0.015]], anal: [[0.560, 0.780, 0.050, 0.015]], tail: [0.880, 0.230, 0.090, [150, 146, 70]], pelv: 0.300, pelvH: 0.07, pec: [0.230, 0.540, 0.10, 0.05, [130, 140, 120]], skin: { g: 0.215, dark: '14,40,50', light: '255,255,255', sc: 0 }, gill: [0.215, 0.42, 0.60, 'rgba(14,40,50,0.6)'],
  marks: (K) => { strokeQ(K, [0.070, 0.470], [0.450, 0.420], [0.870, 0.496], 'rgba(90,170,236,0.9)', 6); strokeQ(K, [0.070, 0.496], [0.450, 0.456], [0.870, 0.504], 'rgba(170,160,70,0.8)', 9); strokeQ(K, [0.070, 0.520], [0.450, 0.492], [0.870, 0.512], 'rgba(90,170,236,0.9)', 5); },
  post: (K) => { for (const s of [-1, 1]) { K.path([[0.800, 0.5 + s * 0.030], [0.830, 0.5 + s * 0.052, 1], [0.836, 0.5 + s * 0.026]]); K.x.fillStyle = 'rgba(130,136,90,0.95)'; K.x.fill(); } },
  eye: [0.126, 0.492, 13, '#d8d090', '#0a1014'], jaw: [[0.042, 0.508], [0.046, 0.530], [0.120, 0.548], { bone: 'rgba(60,100,110,0.98)' }], rel: { gloss: 0.85, thick: 0.75, scaleK: 0 } });
//   Greater Amberjack (264): a heavy, deep jack; olive-brown to blue-grey above, silver-white below, an amber stripe along the flank and a dark bar slanting up from the snout through the eye to the back fin; sickle-fronted fins; a broad forked tail
plan(264, 'stiff', { H: 480, body: SLIM(0.340, 0.670, 0.880), grad: [[0, '#2a3a42'], [0.3, '#5c7480'], [0.5, '#b8c4c8'], [1, '#f4f4f0']], fin: [70, 84, 90], dors: [[0.300, 0.390, 0.050, 0.02, 7], [0.410, 0.800, 0.110, 0.01]], anal: [[0.560, 0.800, 0.085, 0.01]], tail: [0.880, 0.250, 0.085], pelv: 0.300, pelvH: 0.09, pec: [0.236, 0.550, 0.10, 0.06, [90, 100, 100]], skin: { g: 0.22, dark: '16,30,36', light: '255,255,255', sc: 0 }, gill: [0.220, 0.38, 0.64, 'rgba(16,30,36,0.6)'],
  marks: (K) => { strokeQ(K, [0.230, 0.490], [0.540, 0.486], [0.870, 0.504], 'rgba(206,160,70,0.6)', 8); strokeQ(K, [0.050, 0.520], [0.150, 0.450], [0.300, 0.340], 'rgba(20,24,20,0.55)', 9); },
  eye: [0.130, 0.476, 13, '#d8c888', '#0a1014'], jaw: [[0.042, 0.512], [0.046, 0.548], [0.140, 0.572], { bone: 'rgba(70,90,100,0.98)', w: 4 }], rel: { gloss: 0.8, thick: 0.6, scaleK: 0 } });
//   Pilot Fish (265): a small torpedo of a jack with a blunt head: blue-silver with five to seven broad black bars right round the body, the tail's lobes black-banded and white-tipped; a low keel on the stalk
plan(265, 'stiff', { H: 400, body: SLIM(0.300, 0.710, 0.880), grad: [[0, '#3a5a7c'], [0.4, '#94aac4'], [0.75, '#d8e0e8'], [1, '#f4f4f4']], fin: [20, 24, 34], dors: [[0.330, 0.400, 0.030, 0.01, 4], [0.420, 0.800, 0.075, 0.01]], anal: [[0.580, 0.800, 0.060, 0.01]], pelv: 0.300, pelvH: 0.07, pec: [0.230, 0.540, 0.09, 0.05, [40, 46, 60]], skin: { g: 0.215, dark: '10,20,40', light: '255,255,255', sc: 0 }, gill: [0.215, 0.42, 0.60, 'rgba(10,20,40,0.6)'],
  pre: (K) => { const { x, path } = K, TP = [[0.868, 0.488], [0.930, 0.410], [0.985, 0.300, 1], [0.940, 0.506], [0.985, 0.712, 1], [0.930, 0.600], [0.868, 0.522]]; path(TP); x.fillStyle = '#e8eef4'; x.fill(); x.save(); path(TP); x.clip(); x.fillStyle = '#0c0e14'; x.fillRect(K.W * 0.865, 0, K.W * 0.03, K.H); x.fillRect(K.W * 0.925, 0, K.W * 0.035, K.H); x.restore(); },
  marks: (K, B) => { const { x, P, rnd, path } = K; for (let i = 0; i < 6; i++) { const u = 0.150 + i * 0.128, w = 0.060 - i * 0.004; path([[u, 0.2], [u + w, 0.2], [u + w + 0.012, 0.5], [u + w, 0.8], [u, 0.8], [u + 0.012, 0.5]]); x.fillStyle = 'rgba(8,10,16,0.92)'; x.fill(); } },
  eye: [0.118, 0.486, 13, '#c8ccd4', '#06080c'], jaw: [[0.044, 0.512], [0.048, 0.532], [0.108, 0.546], { bone: 'rgba(60,84,120,0.98)' }], rel: { gloss: 0.8, thick: 0.75, scaleK: 0 } });
//   Common Remora (266; from descriptions): a slim dark fish, uniform brown-black, its whole flat head roofed by an oval sucker of cross ridges like a boot sole; the lower jaw juts; long low back and belly fins set far back, mirror images; a nearly square tail
plan(266, 'tail', { H: 384, body: [[0.030, 0.520, 1], [0.060, 0.450], [0.180, 0.420], [0.350, 0.412], [0.520, 0.420], [0.690, 0.450], [0.820, 0.480], [0.872, 0.488, 1], [0.872, 0.524, 1], [0.820, 0.530], [0.690, 0.560], [0.520, 0.600], [0.350, 0.612], [0.200, 0.604], [0.090, 0.572]], grad: [[0, '#14100e'], [0.5, '#3a302c'], [1, '#5a4c46']], fin: [30, 24, 22], dors: [[0.540, 0.850, 0.070, 0.01]], anal: [[0.540, 0.850, 0.065, 0.01]], tail: [0.872, 0.140, 0.020], pelv: 0.260, pelvH: 0.07, pec: [0.232, 0.500, 0.09, 0.07, [36, 30, 28]], skin: { g: 0.215, dark: '6,4,4', light: '170,150,140', sc: 0 }, gill: [0.215, 0.44, 0.60, 'rgba(0,0,0,0.7)'],
  marks: (K) => { const { x, P, path } = K; path([[0.050, 0.462], [0.140, 0.418], [0.280, 0.414], [0.300, 0.440], [0.140, 0.452], [0.060, 0.478]]); x.fillStyle = 'rgba(100,90,84,0.9)'; x.fill(); for (let i = 0; i < 18; i++) { const u = 0.066 + i * 0.013; x.strokeStyle = 'rgba(10,8,8,0.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(u, 0.470 - Math.min(0.05, (u - 0.05) * 0.5))); x.lineTo(...P(u + 0.008, 0.452 - Math.min(0.01, (u - 0.05) * 0.1) + 0.022 * Math.max(0, 1 - (u - 0.06) * 6))); x.stroke(); } /* the sucker's cross ridges, seen edge on along the head's top */ },
  eye: [0.130, 0.500, 10, '#a89a80', '#040404'], jaw: [[0.040, 0.524], [0.030, 0.548], [0.110, 0.566], { bone: 'rgba(50,42,38,0.98)', bone2: 'rgba(90,78,72,0.98)' }], rel: { gloss: 0.6, thick: 0.8, scaleK: 0 } });
//   Pacific Saury (267): a very long slim blade with a small pointed beak; dark blue-green back, bright silver flank, a small bright blue spot above the pectoral; small back and belly fins far back, each followed by a row of finlets; a small forked tail
plan(267, 'tail', { H: 288, body: [[0.020, 0.506, 1], [0.090, 0.468], [0.200, 0.440], [0.380, 0.426], [0.560, 0.432], [0.720, 0.458], [0.840, 0.486], [0.880, 0.492, 1], [0.880, 0.520, 1], [0.840, 0.526], [0.720, 0.556], [0.560, 0.584], [0.380, 0.590], [0.200, 0.576], [0.090, 0.546]], grad: [[0, '#0e2a3a'], [0.3, '#2e6074'], [0.45, '#c0d0d4'], [0.8, '#eef0f0'], [1, '#f8f8f6']], fin: [110, 130, 140], dors: [[0.650, 0.730, 0.050]], anal: [[0.640, 0.730, 0.045]], tail: [0.880, 0.170, 0.060], pelv: 0.500, pelvH: 0.04, pec: [0.196, 0.530, 0.07, 0.04, [130, 150, 160]], skin: { g: 0.185, dark: '8,30,44', light: '255,255,255', sc: 0 }, gill: [0.185, 0.45, 0.57, 'rgba(8,30,44,0.6)'],
  marks: (K) => { K.x.fillStyle = 'rgba(60,150,240,0.9)'; K.x.beginPath(); K.x.ellipse(...K.P(0.230, 0.486), 6, 5, 0, 0, 7); K.x.fill(); },
  post: (K, B) => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = 0.745 + i * 0.020, r = edgeAt(B, u, s); K.path([[u, r], [u + 0.012, r + s * 0.030, 1], [u + 0.010, r]]); K.x.fillStyle = 'rgba(110,130,140,0.9)'; K.x.fill(); } },
  eye: [0.120, 0.494, 13, '#d8dcd8', '#06101a', 0.52], jaw: [[0.022, 0.506], [0.020, 0.516], [0.110, 0.530], { bone: 'rgba(40,90,110,0.98)', w: 2.4 }], rel: { gloss: 0.9, thick: 0.75, scaleK: 0 } });
//   Houndfish (268): a long green-silver needle of a fish; both jaws drawn out into a stout beak set with needle teeth; dark blue-green back, silver flank; back and belly fins far back with tall front lobes; a dark keel on the stalk; the tail's lower lobe the longer
plan(268, 'tail', { H: 256, body: [[0.004, 0.498, 1], [0.130, 0.484], [0.200, 0.452], [0.300, 0.432], [0.500, 0.430], [0.700, 0.452], [0.850, 0.486], [0.890, 0.492, 1], [0.890, 0.520, 1], [0.850, 0.524], [0.700, 0.552], [0.500, 0.576], [0.300, 0.574], [0.200, 0.556], [0.130, 0.522], [0.004, 0.506, 1]], grad: [[0, '#143a34'], [0.3, '#3a7c6c'], [0.48, '#c4d4d0'], [0.8, '#eef0ee'], [1, '#f8f8f6']], fin: [70, 100, 96], dors: [[0.680, 0.850, 0.085, 0.01]], anal: [[0.660, 0.850, 0.085, 0.01]], pelv: 0.500, pelvH: 0.05, pec: [0.250, 0.520, 0.07, 0.05, [80, 110, 106]], skin: { g: 0.240, dark: '8,40,34', light: '255,255,255', sc: 0 }, gill: [0.240, 0.45, 0.56, 'rgba(8,40,34,0.6)'],
  pre: (K) => { softFin(K, [[0.878, 0.494], [0.950, 0.400, 1], [0.940, 0.506], [0.985, 0.700, 1], [0.878, 0.518]], [0.890, 0.496], [0.890, 0.516], [0.99, 0.39], [0.999, 0.71], 16, [50, 80, 76], null); },
  eye: [0.212, 0.492, 11, '#d8dcc8', '#06100c'], jaw: [[0.006, 0.498], [0.006, 0.506], [0.196, 0.530], { bone: 'rgba(50,110,96,0.98)', w: 2.4, bend: 0.001, teeth: [...Array(40)].map((_, i) => [i % 2, 0.03 + i * 0.022, 0.005, 0.0008]) }], rel: { gloss: 0.9, thick: 0.85, scaleK: 0 } });
//   Atlantic Tarpon (38): the silver king: a big thick-bodied fish plated in huge mirror scales; a bony upturned mouth, the lower jaw jutting like a scoop; a large eye; one back fin whose last ray runs out into a long thread; a deeply forked tail
plan(38, 'tail', { H: 480, body: [[0.040, 0.500, 1], [0.080, 0.430], [0.190, 0.370], [0.340, 0.340], [0.500, 0.350], [0.670, 0.400], [0.810, 0.466], [0.868, 0.480, 1], [0.868, 0.532, 1], [0.810, 0.546], [0.670, 0.620], [0.500, 0.680], [0.340, 0.690], [0.190, 0.660], [0.080, 0.580]], grad: [[0, '#20343e'], [0.22, '#607c88'], [0.4, '#c4d0d4'], [0.8, '#eef2f2'], [1, '#fafaf8']], fin: [80, 96, 104], dors: [[0.470, 0.560, 0.120]], anal: [[0.640, 0.800, 0.100, 0.01]], tail: [0.868, 0.250, 0.085], pelv: 0.470, pelvH: 0.09, pec: [0.236, 0.600, 0.11, 0.07, [110, 126, 134]], skin: { g: 0.22, dark: '14,30,38', light: '255,255,255', sc: 13 }, gill: [0.220, 0.38, 0.66, 'rgba(14,30,38,0.6)'],
  pre: (K, B) => { strokeQ(K, [0.560, edgeAt(B, 0.560, -1)], [0.640, 0.330], [0.730, 0.340], 'rgba(80,96,104,0.95)', 2.4); },
  marks: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 90; i++) { const u = 0.24 + rnd() * 0.6, v = 0.40 + rnd() * 0.24; x.fillStyle = `rgba(255,255,255,${(0.08 + rnd() * 0.2).toFixed(2)})`; x.beginPath(); x.ellipse(...P(u, v), 9, 10, 0, 0, 7); x.fill(); } },
  eye: [0.130, 0.462, 19, '#d4d8d0', '#0a1014', 0.54], jaw: [[0.050, 0.478], [0.036, 0.520], [0.130, 0.570], { bone: 'rgba(90,110,120,0.98)', w: 5, bend: -0.006 }], rel: { gloss: 0.62, thick: 0.5, scaleK: 0.9 } });
//   Ocean Sunfish (46; from descriptions): a huge blunt disc that ends where a tail should be in a scalloped rudder; one tall back fin and one belly fin straight up and down, like a sail and a keel; a tiny beak of a mouth, small eye; rough grey-silver skin, paler blotches, scarred
plan(46, 'box', { H: 1024, body: [[0.090, 0.500, 1], [0.110, 0.420], [0.200, 0.320], [0.360, 0.260], [0.540, 0.270], [0.690, 0.320], [0.770, 0.400], [0.800, 0.500], [0.770, 0.600], [0.690, 0.680], [0.540, 0.730], [0.360, 0.740], [0.200, 0.680], [0.110, 0.580]], grad: [[0, '#4a525a'], [0.4, '#848e98'], [0.8, '#b4bcc2'], [1, '#d4d8da']], fin: [84, 92, 100], skin: { g: 0.30, dark: '30,36,44', light: '236,240,244', sc: 0 },
  pre: (K) => { softFin(K, [[0.560, 0.290], [0.600, 0.120], [0.660, 0.030, 1], [0.700, 0.150], [0.720, 0.340]], [0.570, 0.300], [0.710, 0.340], [0.62, 0.0], [0.72, 0.1], 16, [84, 92, 100], null); softFin(K, [[0.560, 0.710], [0.600, 0.880], [0.660, 0.970, 1], [0.700, 0.850], [0.720, 0.660]], [0.570, 0.700], [0.710, 0.660], [0.62, 1.0], [0.72, 0.9], 16, [84, 92, 100], null);
    const pts = [[0.760, 0.380]]; for (let i = 0; i <= 8; i++) { const k = i / 8, v = 0.370 + k * 0.260; pts.push([0.800 + Math.sin(k * 3.14) * 0.085 + (i % 2 ? 0.014 : 0), v]); } pts.push([0.760, 0.620]); K.path(pts); K.x.fillStyle = 'rgba(100,108,116,0.97)'; K.x.fill(); /* the scalloped rudder */ },
  marks: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 90; i++) { const u = 0.14 + rnd() * 0.6, v = 0.30 + rnd() * 0.4, r = 8 + rnd() * 30; x.fillStyle = rnd() < 0.6 ? `rgba(226,232,238,${(0.06 + rnd() * 0.10).toFixed(3)})` : `rgba(30,36,44,${(0.05 + rnd() * 0.08).toFixed(3)})`; x.beginPath(); x.ellipse(...P(u, v), r * 1.2, r, rnd() * 3, 0, 7); x.fill(); } for (let i = 0; i < 26; i++) { const u = 0.2 + rnd() * 0.5, v = 0.32 + rnd() * 0.36; x.strokeStyle = 'rgba(236,240,244,0.3)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(...P(u, v)); x.lineTo(...P(u + 0.03 + rnd() * 0.05, v + (rnd() - 0.5) * 0.04)); x.stroke(); } strokeQ(K, [0.250, 0.380], [0.290, 0.500], [0.250, 0.620], 'rgba(30,36,44,0.4)', 2.4); strokeQ(K, [0.700, 0.340], [0.730, 0.500], [0.700, 0.660], 'rgba(30,36,44,0.4)', 2.4); },
  post: (K) => { softFin(K, [[0.300, 0.470], [0.340, 0.440], [0.380, 0.470, 1], [0.350, 0.530], [0.306, 0.520]], [0.304, 0.476], [0.310, 0.514], [0.39, 0.45], [0.36, 0.55], 8, [100, 108, 116], null); K.x.fillStyle = 'rgba(20,24,30,0.8)'; K.x.beginPath(); K.x.ellipse(...K.P(0.262, 0.492), 5, 12, 0, 0, 7); K.x.fill(); },
  eye: [0.190, 0.440, 17, '#a8a498', '#0a0c10'], jaw: [[0.092, 0.494], [0.094, 0.512], [0.116, 0.518], { bone: 'rgba(200,196,186,0.98)', bone2: 'rgba(180,176,166,0.98)', w: 5 }], rel: { zmax: 0.05, thick: 0.3, scaleK: 0, gloss: 0.55 } });

// (7.20.1) Reef fish, first sheet: the damselfish, grunt and snappers, each from its photograph (iNaturalist; the sheet
// reef1 in the scratchpad's refs/). OVAL: a deep-bodied reef fish's outline: its back's and belly's highest points, where
// the tail's stalk begins, how pointed the snout is.
const OVAL = (top, bot, tu = 0.80, nose = 0.52, st = 0.04) => [[0.050, nose, 1], [0.085, nose - (nose - top) * 0.42], [0.160, nose - (nose - top) * 0.76], [0.290, top + 0.012], [0.420, top], [0.560, top + (0.5 - top) * 0.22], [0.690, 0.5 - st - (0.5 - top - st) * 0.28], [tu, 0.5 - st, 1], [tu, 0.5 + st, 1], [0.690, 0.5 + st + (bot - 0.5 - st) * 0.28], [0.560, bot - (bot - 0.5) * 0.22], [0.420, bot], [0.290, bot - 0.012], [0.160, nose + (bot - nose) * 0.76], [0.085, nose + (bot - nose) * 0.42]];
const bars = (K, list, col, top = 0.1, bot = 0.9) => { const { x, path } = K; for (const [u, w, lean = 0.012] of list) { path([[u, top], [u + w, top], [u + w + lean, 0.5], [u + w, bot], [u, bot], [u + lean, 0.5]]); x.fillStyle = col; x.fill(); } };
const wash = (K, u0, u1, col0, col1) => { const { x, lin, W, H } = K; x.fillStyle = lin(u0, 0.5, u1, 0.5, [[0, col0], [1, col1]]); x.fillRect(Math.min(u0, u1) * W - 2, 0, Math.abs(u1 - u0) * W + 4, H); };
//   Sergeant Major (27): a silver-blue oval, the back washed yellow, five bold black bars narrowing downward; a forked dusky tail
plan(27, 'row', { H: 688, body: OVAL(0.250, 0.760), grad: [[0, '#c8b040'], [0.3, '#d8d48c'], [0.55, '#c8d4dc'], [1, '#e8eef0']], fin: [70, 80, 90], spine: 'rgba(120,130,140,0.95)', dors: [[0.240, 0.500, 0.110, 0.03, 12], [0.500, 0.700, 0.130]], anal: [[0.540, 0.700, 0.120]], tail: [0.800, 0.200, 0.070], pelv: 0.300, pec: [0.250, 0.560, 0.13, 0.11, [140, 150, 150]], skin: { g: 0.235, dark: '30,40,50', light: '255,255,255', sc: 8 }, gill: [0.235, 0.34, 0.70, 'rgba(30,40,50,0.6)'],
  marks: (K) => bars(K, [[0.250, 0.040], [0.350, 0.046], [0.460, 0.046], [0.570, 0.040], [0.670, 0.030]], 'rgba(14,16,22,0.9)', 0.2, 0.74),
  eye: [0.150, 0.470, 17, '#d8d8c8', '#0a0c10'], jaw: [[0.052, 0.520], [0.056, 0.546], [0.100, 0.556], { bone: 'rgba(120,130,130,0.98)' }], rel: { thick: 0.4, scaleK: 0.6 } });
//   Blue Chromis (28): a slim electric-blue damselfish, a black stripe along the back from the snout onto the upper tail lobe, the lower lobe black-edged too; a deeply forked tail
plan(28, 'row', { H: 528, body: OVAL(0.320, 0.690, 0.82), grad: [[0, '#0a1440'], [0.2, '#1848c8'], [0.6, '#2a70f0'], [1, '#4a8cf0']], fin: [20, 60, 190], spine: 'rgba(10,14,40,0.95)', dors: [[0.250, 0.520, 0.080, 0.03, 12, [8, 12, 40]], [0.520, 0.720, 0.100]], anal: [[0.560, 0.720, 0.090]], pelv: 0.300, pec: [0.250, 0.540, 0.12, 0.09, [40, 90, 220]], skin: { g: 0.235, dark: '4,10,50', light: '150,200,255', sc: 6.4 }, gill: [0.235, 0.38, 0.64, 'rgba(4,10,50,0.6)'],
  pre: (K) => { const { x, path } = K, TP = [[0.808, 0.470], [0.900, 0.380], [0.985, 0.250, 1], [0.900, 0.506], [0.985, 0.760, 1], [0.900, 0.630], [0.808, 0.540]]; softFin(K, TP, [0.82, 0.474], [0.82, 0.536], [0.999, 0.24], [0.999, 0.77], 18, [30, 90, 230], null); strokeQ(K, [0.82, 0.468], [0.90, 0.380], [0.985, 0.252], 'rgba(6,8,30,0.95)', 5); strokeQ(K, [0.82, 0.542], [0.90, 0.630], [0.985, 0.758], 'rgba(6,8,30,0.95)', 4); },
  eye: [0.140, 0.476, 15, '#6c8cd0', '#04060c'], jaw: [[0.052, 0.516], [0.056, 0.538], [0.094, 0.548], { bone: 'rgba(20,50,160,0.98)', bone2: 'rgba(60,120,230,0.98)' }], rel: { thick: 0.45, scaleK: 0.6, gloss: 0.8 } });
//   Threespot Damselfish (204): a deep sooty-black damselfish, each scale edged darker; one white spot high on the back under the fin (the young have one on the forehead too)
plan(204, 'row', { H: 760, body: OVAL(0.210, 0.790, 0.78, 0.50), grad: [[0, '#120e0c'], [0.5, '#2c2420'], [1, '#3a302a']], fin: [18, 14, 14], spine: 'rgba(50,44,42,0.95)', dors: [[0.240, 0.520, 0.110, 0.03, 12], [0.520, 0.700, 0.140]], anal: [[0.520, 0.700, 0.150]], tail: [0.780, 0.170, 0.030], pelv: 0.290, pelvH: 0.15, pec: [0.250, 0.560, 0.12, 0.11, [30, 24, 22]], skin: { g: 0.235, dark: '0,0,0', light: '110,96,86', sc: 9 }, gill: [0.235, 0.30, 0.72, 'rgba(0,0,0,0.7)'],
  marks: (K) => { K.x.fillStyle = '#f4f4f0'; K.x.beginPath(); K.x.ellipse(...K.P(0.470, 0.300), 13, 12, 0, 0, 7); K.x.fill(); },
  eye: [0.150, 0.450, 17, '#7a5a3a', '#040404'], jaw: [[0.052, 0.500], [0.056, 0.528], [0.096, 0.540], { bone: 'rgba(40,32,28,0.98)', bone2: 'rgba(70,58,50,0.98)' }], rel: { thick: 0.4, scaleK: 0.7, gloss: 0.5 } });
//   Humbug Damselfish (205): a small deep white damselfish with three black bars: one slanting through the eye up into the front of the back fin, one mid body from fin to fin, one at the rear; black pelvic fins; a clear white tail
plan(205, 'row', { H: 760, body: OVAL(0.220, 0.780, 0.78, 0.50), grad: [[0, '#e8ecec'], [1, '#f8f8f6']], fin: [16, 16, 20], spine: 'rgba(40,40,46,0.95)', dors: [[0.240, 0.520, 0.110, 0.03, 12], [0.520, 0.700, 0.130]], anal: [[0.520, 0.700, 0.140]], tail: [0.780, 0.170, 0.030, [226, 232, 236]], pelv: 0.290, pelvH: 0.15, pec: [0.250, 0.560, 0.12, 0.10, [200, 206, 210]], skin: { g: 0.235, dark: '120,130,140', light: '255,255,255', sc: 9 }, gill: [0.235, 0.30, 0.72, 'rgba(120,130,140,0.5)'],
  marks: (K) => { const { x, path } = K; path([[0.060, 0.560], [0.130, 0.600], [0.250, 0.380], [0.330, 0.180], [0.230, 0.180], [0.120, 0.380]]); x.fillStyle = 'rgba(10,10,14,0.94)'; x.fill(); bars(K, [[0.400, 0.110, 0.02], [0.640, 0.090, 0.01]], 'rgba(10,10,14,0.94)'); },
  eye: [0.150, 0.450, 16, '#9a8468', '#040404'], jaw: [[0.052, 0.500], [0.056, 0.526], [0.094, 0.538], { bone: 'rgba(30,30,36,0.98)', bone2: 'rgba(220,224,226,0.98)' }], rel: { thick: 0.4, scaleK: 0.7 } });
//   Yellowtail Damselfish (206): a stout dark brown-olive damselfish, yellowish on the head, a few bright blue specks along the back, and a clear lemon-yellow tail
plan(206, 'row', { H: 688, body: OVAL(0.250, 0.760), grad: [[0, '#1c1a10'], [0.5, '#3a3420'], [1, '#544a2c']], fin: [30, 26, 16], spine: 'rgba(70,64,40,0.95)', dors: [[0.240, 0.520, 0.100, 0.03, 12], [0.520, 0.710, 0.130]], anal: [[0.540, 0.710, 0.130]], tail: [0.800, 0.180, 0.060, [226, 214, 70]], pelv: 0.300, pec: [0.250, 0.560, 0.13, 0.11, [50, 44, 26]], skin: { g: 0.235, dark: '6,6,2', light: '170,160,90', sc: 8 }, gill: [0.235, 0.34, 0.70, 'rgba(6,6,2,0.7)'],
  marks: (K) => { wash(K, 0.04, 0.26, 'rgba(170,150,60,0.5)', 'rgba(170,150,60,0)'); const { x, P, rnd } = K; for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(90,150,255,0.95)'; x.beginPath(); x.arc(...P(0.2 + rnd() * 0.5, 0.28 + rnd() * 0.12), 2.2 + rnd() * 1.6, 0, 7); x.fill(); } },
  eye: [0.150, 0.470, 16, '#c8a850', '#060604'], jaw: [[0.052, 0.520], [0.056, 0.546], [0.100, 0.556], { bone: 'rgba(90,80,40,0.98)', bone2: 'rgba(150,134,70,0.98)' }], rel: { thick: 0.45, scaleK: 0.6, gloss: 0.55 } });
//   Royal Gramma (17): a tiny slim basslet in two halves: violet-purple in front, golden yellow behind, the change a scatter of scales; a thin black line through the eye, a black spot at the front of the back fin; long purple pelvic fins
plan(17, 'row', { H: 464, body: OVAL(0.340, 0.670, 0.84, 0.51, 0.045), grad: [[0, '#6a1cc0'], [0.5, '#8a2ce0'], [1, '#a04cf0']], fin: [120, 40, 210], dors: [[0.230, 0.760, 0.080, 0.02]], anal: [[0.540, 0.760, 0.075, 0.02]], tail: [0.840, 0.130, -0.02, [240, 180, 30]], pelv: 0.270, pelvH: 0.22, pelvCol: [130, 40, 220], pec: [0.240, 0.540, 0.11, 0.08, [150, 70, 230]], skin: { g: 0.225, dark: '40,6,90', light: '220,170,255', sc: 5 }, gill: [0.225, 0.39, 0.62, 'rgba(40,6,90,0.6)'],
  marks: (K) => { wash(K, 0.44, 0.60, 'rgba(244,180,30,0)', 'rgba(244,180,30,1)'); K.x.fillStyle = 'rgba(244,180,30,1)'; K.x.fillRect(K.W * 0.6, 0, K.W * 0.4, K.H); const { x, P, rnd } = K; for (let i = 0; i < 160; i++) { const u = 0.36 + rnd() * 0.26; x.fillStyle = rnd() < (u - 0.36) / 0.26 ? 'rgba(250,196,50,0.9)' : 'rgba(140,50,230,0.9)'; x.beginPath(); x.arc(...P(u, 0.36 + rnd() * 0.3), 3.4, 0, 7); x.fill(); } strokeQ(K, [0.056, 0.500], [0.130, 0.470], [0.220, 0.430], 'rgba(10,6,20,0.9)', 3); },
  post: (K) => { K.x.fillStyle = 'rgba(10,6,20,0.92)'; K.x.beginPath(); K.x.ellipse(...K.P(0.262, 0.300), 12, 10, 0, 0, 7); K.x.fill(); },
  eye: [0.136, 0.468, 15, '#c8a0e8', '#06040c'], jaw: [[0.052, 0.514], [0.056, 0.540], [0.110, 0.552], { bone: 'rgba(100,30,190,0.98)', bone2: 'rgba(160,80,240,0.98)' }], rel: { thick: 0.55, scaleK: 0.5 } });
//   Lyretail Anthias (233; a male): a slim rose-magenta fish dusted with gold scales, a violet-edged orange stripe from the eye to the pectoral; the third back spine a long thread; long pointed pelvic fins; a lyre tail with long streamers
plan(233, 'row', { H: 560, body: OVAL(0.330, 0.680, 0.82, 0.51), grad: [[0, '#b83a5c'], [0.5, '#e0607c'], [1, '#f0a0a8']], fin: [214, 70, 100], spine: 'rgba(240,120,140,0.95)', dors: [[0.240, 0.740, 0.090, 0.02]], anal: [[0.560, 0.720, 0.100]], pelv: 0.280, pelvH: 0.20, pelvCol: [226, 60, 110], pec: [0.240, 0.550, 0.12, 0.09, [230, 110, 120]], skin: { g: 0.225, dark: '110,20,50', light: '255,220,160', sc: 5.4 }, gill: [0.225, 0.38, 0.63, 'rgba(110,20,50,0.6)'],
  pre: (K, B) => { strokeQ(K, [0.290, edgeAt(B, 0.290, -1)], [0.330, 0.150], [0.470, 0.050], 'rgba(240,110,90,0.95)', 3); softFin(K, [[0.808, 0.470], [0.900, 0.400], [0.995, 0.270, 1], [0.900, 0.506], [0.995, 0.740, 1], [0.900, 0.610], [0.808, 0.540]], [0.82, 0.474], [0.82, 0.536], [0.999, 0.26], [0.999, 0.75], 18, [214, 70, 100], null); },
  marks: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(250,200,90,${(0.3 + rnd() * 0.4).toFixed(2)})`; x.beginPath(); x.arc(...P(0.24 + rnd() * 0.56, 0.35 + rnd() * 0.3), 2.2, 0, 7); x.fill(); } strokeQ(K, [0.150, 0.490], [0.200, 0.520], [0.250, 0.560], 'rgba(120,60,200,0.9)', 7); strokeQ(K, [0.150, 0.490], [0.200, 0.520], [0.250, 0.560], 'rgba(250,150,50,0.95)', 4); },
  eye: [0.130, 0.470, 15, '#f0c8d0', '#0a0408'], jaw: [[0.052, 0.514], [0.056, 0.538], [0.104, 0.550], { bone: 'rgba(190,50,90,0.98)', bone2: 'rgba(240,130,150,0.98)' }], rel: { thick: 0.5, scaleK: 0.5 } });
//   French Grunt (29): a yellow fish ruled with silver-blue stripes: straight along the back, slanting diagonally down and back below the lateral line; yellow fins; a big dark eye; the mouth red inside
plan(29, 'tail', { H: 592, body: OVAL(0.290, 0.720, 0.82), grad: [[0, '#c89a20'], [0.5, '#f0c838'], [1, '#f4e08c']], fin: [226, 190, 50], spine: 'rgba(250,224,120,0.95)', dors: [[0.250, 0.520, 0.100, 0.03, 12], [0.520, 0.720, 0.090]], anal: [[0.570, 0.720, 0.100]], tail: [0.820, 0.200, 0.080], pelv: 0.300, pec: [0.250, 0.560, 0.13, 0.09, [236, 204, 70]], skin: { g: 0.240, dark: '110,80,0', light: '255,250,200', sc: 6.4 }, gill: [0.240, 0.36, 0.67, 'rgba(110,80,0,0.6)'],
  marks: (K) => { for (let i = 0; i < 4; i++) strokeQ(K, [0.060, 0.400 + i * 0.030], [0.400, 0.320 + i * 0.034], [0.810, 0.450 + i * 0.012], 'rgba(190,214,236,0.95)', 5); for (let i = 0; i < 11; i++) strokeQ(K, [0.250 + i * 0.050, 0.470 + i * 0.002], [0.300 + i * 0.050, 0.560], [0.360 + i * 0.050, 0.700 - i * 0.012], 'rgba(190,214,236,0.95)', 4.6); for (let i = 0; i < 4; i++) strokeQ(K, [0.070, 0.540 + i * 0.026], [0.150, 0.548 + i * 0.030], [0.236, 0.560 + i * 0.034], 'rgba(190,214,236,0.9)', 4); },
  eye: [0.150, 0.470, 19, '#e8d8a0', '#0a0804'], jaw: [[0.052, 0.524], [0.056, 0.554], [0.120, 0.570], { bone: 'rgba(200,160,40,0.98)', bone2: 'rgba(240,210,110,0.98)' }], rel: { thick: 0.5, scaleK: 0.6 } });
//   Red Snapper (30): a deep rose-red fish with a long sloping forehead and a pointed snout, paler pink below; a red eye; a notched back fin; the belly fin pointed; a shallow-forked tail edged darker
plan(30, 'tail', { H: 576, body: OVAL(0.280, 0.720, 0.82, 0.56), grad: [[0, '#a02c30'], [0.4, '#d85458'], [0.75, '#f08c8c'], [1, '#f8d0cc']], fin: [200, 60, 64], spine: 'rgba(240,140,140,0.95)', edge: null, dors: [[0.270, 0.520, 0.095, 0.03, 10], [0.520, 0.730, 0.095]], anal: [[0.580, 0.730, 0.120]], tail: [0.820, 0.200, 0.050], pelv: 0.310, pec: [0.256, 0.580, 0.17, 0.08, [226, 100, 100]], skin: { g: 0.245, dark: '110,16,22', light: '255,220,214', sc: 6.6 }, gill: [0.245, 0.36, 0.68, 'rgba(110,16,22,0.6)'],
  eye: [0.158, 0.470, 18, '#e04a3c', '#1a0404'], jaw: [[0.052, 0.560], [0.060, 0.596], [0.150, 0.612], { bone: 'rgba(190,60,64,0.98)', bone2: 'rgba(240,150,150,0.98)', w: 4.4, teeth: [[0, 0.1, 0.012, 0.0014], [0, 0.26, 0.010, 0.0012], [1, 0.14, 0.010, 0.0012]] }], rel: { thick: 0.5, scaleK: 0.6 } });
//   Bluestripe Snapper (224): bright yellow with four electric-blue stripes edged in darker blue running the length of the flank, a pale belly; all fins yellow
plan(224, 'tail', { H: 576, body: OVAL(0.290, 0.720, 0.82, 0.54), grad: [[0, '#d8a818'], [0.55, '#f4d030'], [0.8, '#f0e6b0'], [1, '#f6f2e6']], fin: [236, 200, 40], spine: 'rgba(250,230,120,0.95)', dors: [[0.260, 0.520, 0.095, 0.03, 10], [0.520, 0.730, 0.090]], anal: [[0.580, 0.730, 0.100]], tail: [0.820, 0.200, 0.060], pelv: 0.310, pec: [0.256, 0.570, 0.15, 0.08, [240, 210, 70]], skin: { g: 0.245, dark: '120,90,0', light: '255,250,210', sc: 6.2 }, gill: [0.245, 0.36, 0.68, 'rgba(120,90,0,0.6)'],
  marks: (K) => { for (let i = 0; i < 4; i++) { const a = [0.070, 0.420 + i * 0.044], b = [0.420, 0.350 + i * 0.058], c = [0.810, 0.458 + i * 0.016]; strokeQ(K, a, b, c, 'rgba(30,60,170,0.95)', 9); strokeQ(K, a, b, c, 'rgba(120,200,255,0.98)', 5); } },
  eye: [0.156, 0.468, 18, '#e8c8a0', '#0a0604'], jaw: [[0.052, 0.542], [0.058, 0.576], [0.140, 0.592], { bone: 'rgba(214,170,40,0.98)', bone2: 'rgba(244,220,130,0.98)', w: 4 }], rel: { thick: 0.5, scaleK: 0.6 } });
//   Yellowtail Snapper (225): a slim snapper, blue-grey above with yellow spots, a broad yellow stripe from the snout widening back until the whole deeply forked tail is yellow; pale pink-white belly
plan(225, 'tail', { H: 480, body: OVAL(0.330, 0.680, 0.84, 0.52, 0.03), grad: [[0, '#5c7c9c'], [0.36, '#9cb4c8'], [0.6, '#e8e4e4'], [1, '#f8f0ee']], fin: [226, 196, 50], spine: 'rgba(240,220,120,0.95)', dors: [[0.270, 0.540, 0.075, 0.03, 10], [0.540, 0.760, 0.070]], anal: [[0.600, 0.760, 0.075]], pelv: 0.310, pelvH: 0.09, pec: [0.250, 0.550, 0.15, 0.07, [226, 214, 180]], skin: { g: 0.240, dark: '40,60,90', light: '255,255,255', sc: 5.6 }, gill: [0.240, 0.39, 0.64, 'rgba(40,60,90,0.6)'],
  pre: (K) => softFin(K, [[0.830, 0.474], [0.910, 0.390], [0.995, 0.210, 1], [0.905, 0.506], [0.995, 0.800, 1], [0.910, 0.620], [0.830, 0.534]], [0.84, 0.476], [0.84, 0.532], [0.999, 0.2], [0.999, 0.81], 20, [226, 196, 50], null),
  marks: (K) => { const { x, P, rnd, path } = K; path([[0.060, 0.500], [0.400, 0.468], [0.700, 0.440], [0.860, 0.420], [0.860, 0.580], [0.700, 0.540], [0.400, 0.516], [0.060, 0.520]]); x.fillStyle = 'rgba(240,206,50,0.95)'; x.fill(); for (let i = 0; i < 50; i++) { x.fillStyle = 'rgba(240,206,50,0.9)'; x.beginPath(); x.ellipse(...P(0.24 + rnd() * 0.5, 0.36 + rnd() * 0.08), 4 + rnd() * 3, 3 + rnd() * 2, 0, 0, 7); x.fill(); } },
  eye: [0.150, 0.476, 16, '#e0d0b0', '#0a0806'], jaw: [[0.052, 0.520], [0.056, 0.546], [0.120, 0.560], { bone: 'rgba(120,140,160,0.98)' }], rel: { thick: 0.55, scaleK: 0.5 } });
//   Mutton Snapper (226): a heavy rosy snapper, olive on the back, pink-red on the flank and fins, with one small black spot on the upper side below the soft back fin and two blue lines on the cheek; a pointed belly fin; a crescent tail
plan(226, 'tail', { H: 576, body: OVAL(0.280, 0.720, 0.82, 0.55), grad: [[0, '#6a6a48'], [0.3, '#b8846c'], [0.65, '#e89484'], [1, '#f6d4cc']], fin: [214, 80, 80], spine: 'rgba(240,160,150,0.95)', dors: [[0.270, 0.520, 0.095, 0.03, 10], [0.520, 0.730, 0.095]], anal: [[0.580, 0.730, 0.130]], tail: [0.820, 0.220, 0.060], pelv: 0.310, pec: [0.256, 0.580, 0.17, 0.08, [230, 120, 110]], skin: { g: 0.245, dark: '80,40,30', light: '255,226,214', sc: 6.6 }, gill: [0.245, 0.36, 0.68, 'rgba(80,40,30,0.6)'],
  marks: (K) => { K.x.fillStyle = 'rgba(10,8,10,0.92)'; K.x.beginPath(); K.x.ellipse(...K.P(0.560, 0.410), 9, 8, 0, 0, 7); K.x.fill(); strokeQ(K, [0.080, 0.520], [0.150, 0.530], [0.230, 0.500], 'rgba(90,150,230,0.9)', 3); strokeQ(K, [0.090, 0.560], [0.150, 0.576], [0.220, 0.560], 'rgba(90,150,230,0.9)', 3); },
  eye: [0.158, 0.462, 17, '#e06a4c', '#1a0604'], jaw: [[0.052, 0.552], [0.060, 0.588], [0.150, 0.606], { bone: 'rgba(170,90,80,0.98)', bone2: 'rgba(236,160,150,0.98)', w: 4.4 }], rel: { thick: 0.5, scaleK: 0.6 } });

// (7.20.2) Reef fish, second sheet: groupers, parrotfish, the great wrasses (iNaturalist; the sheet reef2 in the
// scratchpad's refs/). `blotch`: a soft uneven patch built of several overlapping ones (never a polygon).
const blotch = (K, u, v, rx, ry, col, n = 5) => { const { x, P, rnd } = K; for (let q = 0; q < n; q++) { x.fillStyle = col; x.beginPath(); x.ellipse(...P(u + (rnd() - 0.5) * rx / K.W * 0.9, v + (rnd() - 0.5) * ry / K.H * 0.9), rx * (0.5 + rnd() * 0.6), ry * (0.5 + rnd() * 0.6), (rnd() - 0.5), 0, 7); x.fill(); } };
const GROUPER = (top, bot) => [[0.040, 0.560, 1], [0.070, 0.450], [0.150, 0.360], [0.290, top + 0.010], [0.430, top], [0.580, top + 0.040], [0.710, 0.430], [0.820, 0.450, 1], [0.820, 0.560, 1], [0.710, 0.590], [0.580, bot - 0.030], [0.430, bot], [0.290, bot], [0.160, bot - 0.030], [0.080, 0.640]];
const grouper = (id, o) => plan(id, 'row', Object.assign({ H: 592, body: GROUPER(0.290, 0.720), spine: 'rgba(200,190,170,0.9)', dors: [[0.270, 0.540, 0.085, 0.03, 11], [0.540, 0.760, 0.110]], anal: [[0.590, 0.750, 0.110]], tail: [0.820, 0.170, -0.02], pelv: 0.300, skin: Object.assign({ g: 0.270, sc: 5 }, o.sk), gill: [0.270, 0.34, 0.69, o.line || 'rgba(20,14,10,0.6)', 'rgba(200,190,170,0.6)'], pec: [0.276, 0.580, 0.15, 0.13, o.fin] }, o, { eye: o.eye || [0.170, 0.440, 15, '#c8a868', '#0a0806'], jaw: [[0.042, 0.552], [0.036, 0.600], [0.170, 0.640], Object.assign({ w: 6, bend: 0.006 }, o.jw)], rel: Object.assign({ thick: 0.62, scaleK: 0.4, zmax: 0.064 }, o.rl) }));
//   Nassau Grouper (31): pale tan-cream with five uneven dark brown bars, a dark band through the eye from snout to the back fin, a black saddle on the tail's stalk, black dots round the eye
grouper(31, { grad: [[0, '#a89070'], [0.5, '#d8c8a4'], [1, '#f0e8d4']], fin: [120, 96, 70], sk: { dark: '50,30,14', light: '255,250,230' }, jw: { bone: 'rgba(120,96,70,0.98)', bone2: 'rgba(226,214,186,0.98)' },
  marks: (K) => { const { rnd } = K; for (const [u, w] of [[0.300, 0.060], [0.410, 0.070], [0.530, 0.060], [0.640, 0.050], [0.730, 0.040]]) for (let q = 0; q < 9; q++) blotch(K, u + w / 2 + (rnd() - 0.5) * 0.02, 0.32 + q * 0.045, w * K.W * 0.55, 20, 'rgba(70,40,20,0.3)', 3); strokeQ(K, [0.050, 0.540], [0.170, 0.440], [0.300, 0.310], 'rgba(60,34,16,0.8)', 12); blotch(K, 0.790, 0.462, 20, 12, 'rgba(14,10,8,0.6)', 4); for (let i = 0; i < 9; i++) { K.x.fillStyle = 'rgba(14,10,8,0.9)'; K.x.beginPath(); K.x.arc(...K.P(0.170 + Math.cos(i * 0.7) * 0.034, 0.440 + Math.sin(i * 0.7) * 0.05), 2.2, 0, 7); K.x.fill(); } } });
//   Giant Grouper (32): the biggest reef fish: a massive mottled grey-brown body with pale blotches; the fins yellow, netted and spotted with black
grouper(32, { H: 624, body: GROUPER(0.270, 0.740), grad: [[0, '#4a4636'], [0.5, '#7c745c'], [1, '#b0a88c']], fin: [200, 170, 60], sk: { dark: '20,18,10', light: '226,220,190' }, jw: { bone: 'rgba(90,84,64,0.98)', bone2: 'rgba(150,142,116,0.98)' },
  marks: (K) => { const { rnd } = K; for (let i = 0; i < 60; i++) blotch(K, 0.1 + rnd() * 0.7, 0.3 + rnd() * 0.4, 18 + rnd() * 26, 12 + rnd() * 18, rnd() < 0.5 ? 'rgba(206,200,170,0.12)' : 'rgba(20,18,10,0.12)', 3); },
  post: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 150; i++) { const [u, v] = [[0.3 + rnd() * 0.45, 0.17 + rnd() * 0.10], [0.6 + rnd() * 0.15, 0.74 + rnd() * 0.08], [0.84 + rnd() * 0.13, 0.36 + rnd() * 0.3], [0.30 + rnd() * 0.12, 0.54 + rnd() * 0.12]][i % 4]; if (x.getImageData(u * K.W | 0, v * K.H | 0, 1, 1).data[3] < 60) continue; x.fillStyle = 'rgba(14,12,8,0.8)'; x.beginPath(); x.arc(...P(u, v), 2 + rnd() * 2.6, 0, 7); x.fill(); } } });
//   Atlantic Goliath Grouper (33): a huge broad-headed bulk, olive-brown to yellow-brown, peppered with small dark spots on the head, back and fins, with faint slanting darker bars; tiny eyes; a rounded tail
grouper(33, { H: 640, body: GROUPER(0.260, 0.750), grad: [[0, '#5a4c24'], [0.5, '#8c7a3c'], [1, '#b8a868']], fin: [120, 104, 50], sk: { dark: '30,24,6', light: '236,226,170' }, eye: [0.160, 0.430, 11, '#b89a58', '#0a0804'], jw: { bone: 'rgba(110,94,44,0.98)', bone2: 'rgba(170,152,90,0.98)', w: 8 },
  marks: (K) => { const { rnd } = K; for (let b = 0; b < 4; b++) for (let q = 0; q < 8; q++) blotch(K, 0.34 + b * 0.12 + q * 0.008, 0.30 + q * 0.05, 26, 22, 'rgba(40,30,8,0.10)', 3); spots(K, 380, [0.05, 0.27, 0.80, 0.60], 1.6, 3.6, 'rgba(26,20,6,0.8)', 1.3); },
  post: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 120; i++) { const [u, v] = [[0.3 + rnd() * 0.45, 0.16 + rnd() * 0.10], [0.84 + rnd() * 0.13, 0.36 + rnd() * 0.3], [0.30 + rnd() * 0.12, 0.54 + rnd() * 0.12]][i % 3]; if (x.getImageData(u * K.W | 0, v * K.H | 0, 1, 1).data[3] < 60) continue; x.fillStyle = 'rgba(26,20,6,0.8)'; x.beginPath(); x.arc(...P(u, v), 1.8 + rnd() * 2, 0, 7); x.fill(); } } });
//   Leopard Coral Grouper (34): a longer, sleeker grouper; salmon-red to olive-brown, covered evenly with small blue dots each ringed darker, a blue ring round the eye; a square-cut tail
grouper(34, { H: 528, body: GROUPER(0.320, 0.690), grad: [[0, '#a8482c'], [0.5, '#d87850'], [1, '#eeb090']], fin: [196, 96, 64], sk: { dark: '90,24,10', light: '255,220,190' }, tail: [0.820, 0.170, 0.010], jw: { bone: 'rgba(170,80,50,0.98)', bone2: 'rgba(230,150,120,0.98)' },
  marks: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 420; i++) { const [cx, cy] = P(0.05 + rnd() * 0.76, 0.33 + rnd() * 0.33), r = 1.6 + rnd() * 1.4; x.fillStyle = 'rgba(70,20,30,0.5)'; x.beginPath(); x.arc(cx, cy, r * 1.8, 0, 7); x.fill(); x.fillStyle = 'rgba(90,170,255,0.95)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } },
  post: (K) => { K.x.strokeStyle = 'rgba(90,170,255,0.9)'; K.x.lineWidth = 2; K.x.beginPath(); K.x.arc(...K.P(0.170, 0.440), 21, 0, 7); K.x.stroke(); } });
//   Peacock Grouper (227): dark brown going to blue-black at the tail, the whole fish strewn with blue-ringed, dark-edged spots, fins and all; five or six pale bars on the rear half; the fins blue-edged
grouper(227, { grad: [[0, '#3a2a14'], [0.5, '#5c4420'], [1, '#6c5228']], fin: [30, 34, 80], edge: 'rgba(70,130,236,0.6)', sk: { dark: '10,8,4', light: '200,170,110' }, jw: { bone: 'rgba(90,66,30,0.98)', bone2: 'rgba(130,100,56,0.98)' },
  marks: (K) => { wash(K, 0.55, 0.83, 'rgba(20,20,70,0)', 'rgba(20,20,70,0.85)'); bars(K, [[0.540, 0.014], [0.600, 0.014], [0.660, 0.014], [0.720, 0.012], [0.770, 0.010]], 'rgba(220,214,190,0.3)'); const { x, P, rnd } = K; for (let i = 0; i < 520; i++) { const [cx, cy] = P(0.05 + rnd() * 0.77, 0.30 + rnd() * 0.42), r = 2 + rnd() * 2; x.fillStyle = 'rgba(8,8,30,0.7)'; x.beginPath(); x.arc(cx, cy, r * 1.7, 0, 7); x.fill(); x.fillStyle = 'rgba(60,140,246,0.95)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } },
  post: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 260; i++) { const u = 0.26 + rnd() * 0.72, v = 0.14 + rnd() * 0.72; if (x.getImageData(u * K.W | 0, v * K.H | 0, 1, 1).data[3] < 60) continue; x.fillStyle = 'rgba(70,150,250,0.9)'; x.beginPath(); x.arc(...P(u, v), 1.8 + rnd() * 1.6, 0, 7); x.fill(); } } });
//   Coney (228): a small slim grouper in two tones: red-brown above, cream below, sprinkled with small dark-edged blue dots; two black dots on the lower lip's tip and two on top of the tail's stalk; red eye
grouper(228, { H: 512, body: GROUPER(0.330, 0.680), grad: [[0, '#8c2c1c'], [0.45, '#c05038'], [0.62, '#f0d8b8'], [1, '#f8eedc']], fin: [220, 180, 130], sk: { dark: '80,14,8', light: '255,236,210' }, eye: [0.170, 0.440, 15, '#e03a2c', '#140404'], jw: { bone: 'rgba(150,56,36,0.98)', bone2: 'rgba(240,220,190,0.98)' },
  marks: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 230; i++) { const [cx, cy] = P(0.06 + rnd() * 0.74, 0.34 + rnd() * 0.32); x.fillStyle = 'rgba(30,14,20,0.7)'; x.beginPath(); x.arc(cx, cy, 3.2, 0, 7); x.fill(); x.fillStyle = 'rgba(110,190,255,0.95)'; x.beginPath(); x.arc(cx, cy, 1.7, 0, 7); x.fill(); } for (const [u, v] of [[0.770, 0.462], [0.800, 0.464], [0.050, 0.600], [0.064, 0.612]]) { x.fillStyle = 'rgba(8,6,8,0.95)'; x.beginPath(); x.arc(...P(u, v), 4.4, 0, 7); x.fill(); } } });
// a parrotfish: a blunt head ending in a fused beak, very large scales each outlined, one long low back fin
const parrot = (id, o) => plan(id, 'row', Object.assign({ H: 560, body: o.body || [[0.050, 0.530, 1], [0.074, 0.430], [0.150, 0.350], [0.290, 0.310], [0.440, 0.310], [0.590, 0.350], [0.720, 0.430], [0.820, 0.456, 1], [0.820, 0.556, 1], [0.720, 0.580], [0.590, 0.650], [0.440, 0.700], [0.290, 0.700], [0.160, 0.670], [0.080, 0.610]], dors: [[0.250, 0.770, 0.070, 0.02]], anal: [[0.580, 0.770, 0.065, 0.02]], tail: o.tail || [0.820, 0.180, 0.040], pelv: 0.300, pelvH: 0.10, skin: Object.assign({ g: 0.250, sc: 13 }, o.sk), gill: [0.250, 0.35, 0.67, o.line || 'rgba(10,40,50,0.5)'], pec: [0.256, 0.540, 0.15, 0.10, o.pecCol || o.fin], eye: [0.170, 0.440, 13, o.iris || '#e8c070', '#0a0806'] }, o, { jaw: [...(o.jawAt || [[0.050, 0.524], [0.054, 0.566], [0.110, 0.576]]), Object.assign({ w: 8, bone: 'rgba(120,214,214,0.98)', bone2: 'rgba(120,214,214,0.98)' }, o.jw)], rel: Object.assign({ thick: 0.6, scaleK: 1.2, zmax: 0.062 }, o.rl) }));
//   Stoplight Parrotfish (13; the male): emerald green, each scale edged in salmon-pink, pink bands on the head and along the fin roots, a small yellow spot at the gill cover's top, a yellow bar at the tail's root and a crescent tail edged turquoise
parrot(13, { grad: [[0, '#1c8c7c'], [0.5, '#34b89c'], [1, '#58d0b0']], fin: [60, 180, 200], edge: 'rgba(236,110,130,0.7)', sk: { dark: '200,80,110', light: '170,255,230' }, tail: [0.820, 0.210, 0.090, [50, 190, 210]],
  marks: (K) => { strokeQ(K, [0.060, 0.500], [0.140, 0.470], [0.240, 0.430], 'rgba(240,110,130,0.9)', 5); strokeQ(K, [0.070, 0.560], [0.150, 0.590], [0.250, 0.600], 'rgba(240,110,130,0.9)', 5); K.x.fillStyle = '#f4dc3c'; K.x.beginPath(); K.x.ellipse(...K.P(0.262, 0.390), 8, 7, 0, 0, 7); K.x.fill(); wash(K, 0.770, 0.830, 'rgba(244,214,60,0)', 'rgba(244,214,60,0.95)'); } });
//   Bumphead Parrotfish (14): a great slate-green bulk with a vertical forehead that swells into a rounded bump; the beak bare and pale, half hidden by nothing; the face's front edge often pink-white; uniform scales
parrot(14, { H: 640, body: [[0.090, 0.600, 1], [0.076, 0.470], [0.090, 0.330], [0.140, 0.270, 1], [0.240, 0.280], [0.420, 0.300], [0.590, 0.350], [0.720, 0.430], [0.820, 0.458, 1], [0.820, 0.556, 1], [0.720, 0.584], [0.590, 0.660], [0.420, 0.720], [0.280, 0.730], [0.160, 0.700], [0.100, 0.650]], grad: [[0, '#34463e'], [0.5, '#536a5e'], [1, '#6c8476']], fin: [60, 80, 72], sk: { dark: '14,26,20', light: '170,200,180' }, line: 'rgba(14,26,20,0.6)', iris: '#b8a060', eye: [0.210, 0.440, 11, '#b8a060', '#0a0806'],
  marks: (K) => { wash(K, 0.06, 0.16, 'rgba(226,190,186,0.75)', 'rgba(226,190,186,0)'); }, jw: { bone: 'rgba(226,220,206,0.98)', bone2: 'rgba(226,220,206,0.98)', w: 12 }, jawAt: [[0.088, 0.596], [0.096, 0.640], [0.160, 0.650]] });

//   Queen Parrotfish (215; the male): blue-green, the scales edged orange-pink toward the front, a bold pattern on the snout: turquoise bands above and below the mouth with orange between; a pale bar on the pectoral; fins blue with an orange stripe
parrot(215, { grad: [[0, '#2a7cb4'], [0.5, '#3aa8c8'], [1, '#6cc8d0']], fin: [50, 150, 220], edge: 'rgba(240,150,90,0.6)', sk: { dark: '220,120,80', light: '190,240,255' }, tail: [0.820, 0.200, 0.070, [60, 160, 226]],
  marks: (K) => { strokeQ(K, [0.056, 0.490], [0.130, 0.470], [0.210, 0.470], 'rgba(60,220,210,0.95)', 7); strokeQ(K, [0.060, 0.510], [0.130, 0.500], [0.200, 0.510], 'rgba(244,150,80,0.9)', 5); strokeQ(K, [0.070, 0.580], [0.150, 0.610], [0.240, 0.620], 'rgba(60,220,210,0.95)', 7); } });
//   Rainbow Parrotfish (216): the largest Atlantic parrotfish: the front half rusty orange-bronze, the rear half bright green, the scales green-centred; fins dull orange edged in green; the beak blue-green
parrot(216, { H: 600, grad: [[0, '#a8601c'], [0.5, '#d88838'], [1, '#e8a860']], fin: [214, 120, 60], edge: 'rgba(40,170,130,0.7)', sk: { dark: '110,50,10', light: '120,236,190' }, tail: [0.820, 0.210, 0.050, [226, 110, 100]], iris: '#e8a050',
  marks: (K) => { wash(K, 0.40, 0.56, 'rgba(40,180,140,0)', 'rgba(40,180,140,0.9)'); K.x.fillStyle = 'rgba(40,180,140,0.9)'; K.x.fillRect(K.W * 0.56, 0, K.W * 0.3, K.H); bassSkin(K, [0.4, 0.3, 0.83, 0.71], 0.4, '14,90,70', '190,255,220', 13); } });
//   Humphead Wrasse (15): a giant: thick lips, a rounded hump on the forehead, small eyes with two dark lines running back from each; blue-green to slate, every scale carrying a dark vertical bar, the head netted with fine maze lines; a broad rounded tail with a yellow edge
plan(15, 'row', { H: 624, body: [[0.050, 0.580, 1], [0.060, 0.470], [0.100, 0.360], [0.170, 0.280, 1], [0.300, 0.270], [0.450, 0.290], [0.600, 0.340], [0.720, 0.420], [0.810, 0.448, 1], [0.810, 0.560, 1], [0.720, 0.590], [0.600, 0.670], [0.450, 0.730], [0.290, 0.740], [0.160, 0.710], [0.080, 0.650]], grad: [[0, '#2c5a66'], [0.5, '#4a8a8c'], [1, '#78a8a0']], fin: [50, 100, 110], edge: 'rgba(214,200,90,0.5)', dors: [[0.280, 0.740, 0.080, 0.02]], anal: [[0.540, 0.740, 0.090, 0.02]], tail: [0.810, 0.200, -0.03], pelv: 0.300, pec: [0.270, 0.560, 0.14, 0.12, [70, 120, 130]], skin: { g: 0.262, dark: '10,30,40', light: '190,236,230', sc: 12 }, gill: [0.262, 0.33, 0.70, 'rgba(10,30,40,0.6)'],
  marks: (K) => { const { x, P, rnd } = K; for (let r = 0; r < 14; r++) for (let i = 0; i < 24; i++) { const u = 0.29 + i * 0.022 + (r % 2) * 0.011, v = 0.30 + r * 0.030; x.strokeStyle = 'rgba(8,30,40,0.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(u, v - 0.012)); x.lineTo(...P(u + 0.002, v + 0.012)); x.stroke(); } for (let i = 0; i < 70; i++) { const u = 0.07 + rnd() * 0.17, v = 0.36 + rnd() * 0.3; x.strokeStyle = 'rgba(214,160,90,0.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(...P(u, v)); x.quadraticCurveTo(...P(u + 0.012, v + (rnd() - 0.5) * 0.04), ...P(u + 0.026, v + (rnd() - 0.5) * 0.03)); x.stroke(); } strokeQ(K, [0.190, 0.430], [0.230, 0.410], [0.262, 0.400], 'rgba(8,20,30,0.9)', 2.6); strokeQ(K, [0.190, 0.444], [0.230, 0.440], [0.262, 0.446], 'rgba(8,20,30,0.9)', 2.6); },
  eye: [0.176, 0.440, 10, '#c8b060', '#060808'], jaw: [[0.052, 0.570], [0.058, 0.620], [0.150, 0.640], { w: 10, bone: 'rgba(60,110,130,0.98)', bone2: 'rgba(70,120,140,0.98)' }], rel: { thick: 0.6, scaleK: 1, zmax: 0.068 } });
//   Hogfish (214): a tall flat wrasse with a long pig-like snout; pearly pink-grey, a dark maroon mask from the snout over the forehead to the back fin (the male), a black spot at the rear root of the back fin; the first three back spines long free streamers; a crescent tail with pointed tips
plan(214, 'row', { H: 720, body: [[0.040, 0.600, 1], [0.090, 0.490], [0.180, 0.360], [0.300, 0.270], [0.450, 0.260], [0.600, 0.320], [0.720, 0.420], [0.800, 0.452, 1], [0.800, 0.556, 1], [0.720, 0.590], [0.600, 0.690], [0.450, 0.750], [0.300, 0.750], [0.170, 0.700], [0.080, 0.650]], grad: [[0, '#c8a8a0'], [0.5, '#e8d0c8'], [1, '#f4e8e0']], fin: [200, 150, 140], spine: 'rgba(230,180,160,0.95)', dors: [[0.340, 0.560, 0.080, 0.03, 9], [0.560, 0.740, 0.130]], anal: [[0.560, 0.740, 0.130]], pelv: 0.310, pec: [0.270, 0.570, 0.14, 0.11, [226, 200, 180]], skin: { g: 0.262, dark: '110,70,60', light: '255,250,244', sc: 9 }, gill: [0.262, 0.34, 0.70, 'rgba(110,70,60,0.6)'],
  pre: (K, B) => { for (let i = 0; i < 3; i++) strokeQ(K, [0.290 + i * 0.020, edgeAt(B, 0.290 + i * 0.020, -1) + 0.01], [0.340 + i * 0.03, 0.120 - i * 0.01], [0.480 + i * 0.04, 0.070 + i * 0.03], 'rgba(120,60,50,0.95)', 3.4); softFin(K, [[0.788, 0.458], [0.900, 0.380], [0.985, 0.290, 1], [0.915, 0.506], [0.985, 0.720, 1], [0.900, 0.630], [0.788, 0.550]], [0.80, 0.46], [0.80, 0.55], [0.999, 0.28], [0.999, 0.73], 18, [190, 130, 120], null); },
  marks: (K) => { const { x, path } = K; path([[0.040, 0.590], [0.110, 0.560], [0.190, 0.480], [0.300, 0.420], [0.420, 0.300], [0.420, 0.2], [0.040, 0.2]]); x.fillStyle = 'rgba(96,30,30,0.85)'; x.fill(); blotch(K, 0.716, 0.412, 12, 10, 'rgba(10,8,8,0.6)', 4); },
  eye: [0.200, 0.440, 14, '#e05a3c', '#140606'], jaw: [[0.042, 0.596], [0.050, 0.636], [0.140, 0.640], { w: 5, bone: 'rgba(150,90,80,0.98)', bone2: 'rgba(226,196,184,0.98)', teeth: [[0, 0.1, 0.014, 0.0016], [1, 0.12, 0.014, 0.0016]] }], rel: { thick: 0.35, scaleK: 0.7, zmax: 0.05 } });

// (7.20.3) Reef fish, third sheet: wrasses, triggerfish, sweetlips, squirrelfish, bigeye (iNaturalist; the sheet reef3 in
// the scratchpad's refs/).
const WRASSE = (top, bot) => [[0.045, 0.520, 1], [0.090, 0.450], [0.180, top + 0.030], [0.320, top], [0.480, top + 0.004], [0.640, top + 0.050], [0.770, 0.452], [0.836, 0.464, 1], [0.836, 0.548, 1], [0.770, 0.558], [0.640, bot - 0.040], [0.480, bot], [0.320, bot], [0.180, bot - 0.030], [0.090, 0.590]];
const wrasse = (id, o) => plan(id, 'row', Object.assign({ H: 448, body: WRASSE(0.340, 0.680), dors: [[0.250, 0.780, 0.060, 0.02]], anal: [[0.520, 0.780, 0.055, 0.02]], tail: [0.836, 0.170, 0.020], pelv: 0.290, pelvH: 0.08, skin: Object.assign({ g: 0.235, sc: 6 }, o.sk), gill: [0.235, 0.38, 0.64, o.line || 'rgba(10,30,30,0.5)'], pec: [0.240, 0.530, 0.13, 0.08, o.pecCol || o.fin], eye: [0.140, 0.470, 12, o.iris || '#e8c070', '#0a0806'], jaw: [[0.047, 0.518], [0.050, 0.542], [0.100, 0.552], Object.assign({ w: 4 }, o.jw)] }, o, { rel: Object.assign({ thick: 0.6, scaleK: 0.6 }, o.rl) }));
//   Bird Wrasse (210; the male): deep green-blue with a long slender beak of a snout like a bird's bill; a pale green bar behind the pectoral fin; the tail a blue crescent
wrasse(210, { body: [[0.010, 0.510, 1], [0.110, 0.490], [0.180, 0.440], [0.260, 0.370], [0.360, 0.340], [0.500, 0.344], [0.640, 0.390], [0.770, 0.452], [0.836, 0.464, 1], [0.836, 0.548, 1], [0.770, 0.558], [0.640, 0.640], [0.480, 0.680], [0.340, 0.680], [0.240, 0.640], [0.170, 0.570], [0.110, 0.530], [0.010, 0.520, 1]], grad: [[0, '#0e3a3c'], [0.5, '#1c7068'], [1, '#2c8c7c']], fin: [30, 110, 130], sk: { g: 0.29, dark: '4,24,26', light: '120,220,200' }, gill: [0.290, 0.38, 0.64, 'rgba(4,24,26,0.6)'], pec: [0.300, 0.530, 0.13, 0.08, [20, 60, 70]], tail: [0.836, 0.200, 0.050, [50, 160, 210]], dors: [[0.300, 0.780, 0.060, 0.02]], pelv: 0.330, eye: [0.220, 0.474, 11, '#c8b070', '#060808'], jaw: [[0.012, 0.510], [0.014, 0.520], [0.150, 0.536], { w: 3, bone: 'rgba(20,70,70,0.98)', bone2: 'rgba(40,110,100,0.98)' }],
  marks: (K) => { blotch(K, 0.330, 0.500, 14, 60, 'rgba(170,236,110,0.4)', 4); } });
//   Moon Wrasse (211): bright green, each scale with a red-purple vertical dash; the head violet with wavy pink bands; the pectoral fin pink edged in blue; the tail a yellow crescent moon between long pink-and-blue lobes
wrasse(211, { grad: [[0, '#1c8c3c'], [0.5, '#3cc050'], [1, '#70d878']], fin: [210, 90, 160], edge: 'rgba(60,120,236,0.7)', sk: { dark: '150,30,110', light: '190,255,190' }, pecCol: [226, 100, 170],
  pre: (K) => { softFin(K, [[0.824, 0.468], [0.900, 0.400], [0.995, 0.260, 1], [0.900, 0.440], [0.880, 0.506], [0.900, 0.572], [0.995, 0.750, 1], [0.900, 0.610], [0.824, 0.544]], [0.836, 0.47], [0.836, 0.542], [0.999, 0.25], [0.999, 0.76], 18, [210, 90, 160], 'rgba(60,120,236,0.7)'); blotch(K, 0.890, 0.506, 26, 34, 'rgba(244,224,60,0.6)', 5); }, tail: null,
  marks: (K) => { wash(K, 0.03, 0.24, 'rgba(110,60,170,0.85)', 'rgba(110,60,170,0)'); for (let i = 0; i < 5; i++) strokeQ(K, [0.056 + i * 0.012, 0.44 + i * 0.03], [0.130, 0.42 + i * 0.045], [0.220, 0.46 + i * 0.04], 'rgba(240,120,170,0.9)', 3.4); const { x, P } = K; for (let r = 0; r < 12; r++) for (let i = 0; i < 34; i++) { const u = 0.26 + i * 0.0164 + (r % 2) * 0.008, v = 0.365 + r * 0.026; x.strokeStyle = 'rgba(170,40,120,0.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(u, v - 0.009)); x.lineTo(...P(u, v + 0.009)); x.stroke(); } } });
//   Bluehead Wrasse (212; the supermale): a blue head, then two black bars with a pale blue-white bar between them, then a green body going yellow-green to the tail; the tail's lobes dark and drawn out
wrasse(212, { H: 400, grad: [[0, '#2a8c50'], [0.5, '#5cc060'], [1, '#b8d860']], fin: [70, 160, 110], sk: { dark: '10,60,30', light: '220,255,190' }, tail: [0.836, 0.220, 0.090, [30, 60, 90]], iris: '#c8d8e8',
  marks: (K) => { K.x.fillStyle = 'rgba(40,110,214,1)'; K.x.fillRect(0, 0, K.W * 0.26, K.H); bars(K, [[0.250, 0.040, 0.006], [0.350, 0.044, 0.006]], 'rgba(8,10,16,0.95)'); bars(K, [[0.292, 0.056, 0.006]], 'rgba(200,226,244,0.95)'); }, jw: { bone: 'rgba(30,90,190,0.98)', bone2: 'rgba(70,140,230,0.98)' } });
//   Spanish Hogfish (213): the upper front of the body violet-purple from the forehead back to mid body, everything else golden yellow; a pointed snout; all fins yellow
wrasse(213, { H: 496, body: WRASSE(0.310, 0.700), grad: [[0, '#e0a81c'], [0.5, '#f4c830'], [1, '#f6dc70']], fin: [240, 196, 40], sk: { dark: '130,90,0', light: '255,250,200' }, tail: [0.836, 0.200, 0.060], iris: '#e87a50',
  marks: (K) => { const { x, path } = K; path([[0.040, 0.500], [0.200, 0.470], [0.400, 0.450], [0.560, 0.400], [0.640, 0.300], [0.040, 0.2]]); x.fillStyle = 'rgba(110,50,150,0.9)'; x.fill(); bassSkin(K, [0.2, 0.3, 0.62, 0.46], 0.2, '50,10,80', '220,170,250', 6); } });
// a triggerfish: a flat diamond, the eye set high and far back, a tiny mouth with strong teeth at the tip, the trigger (a stout first spine) folded on the back, the second back fin and the belly fin a matching pair it swims with, armour of big plate scales
const TRIG = [[0.050, 0.540, 1], [0.110, 0.440], [0.220, 0.320], [0.360, 0.240], [0.480, 0.250], [0.620, 0.340], [0.740, 0.440], [0.810, 0.462, 1], [0.810, 0.546, 1], [0.740, 0.566], [0.620, 0.670], [0.480, 0.770], [0.360, 0.780], [0.220, 0.700], [0.110, 0.620]];
const trig = (id, o) => plan(id, 'row', Object.assign({ H: 704, body: TRIG, dors: [[0.480, 0.740, o.dh || 0.120, 0.04]], anal: [[0.480, 0.740, o.dh || 0.120, 0.04]], tail: [0.810, 0.170, -0.01], skin: Object.assign({ g: 0.32, sc: 9 }, o.sk), eye: [0.300, 0.330, 13, o.iris || '#c8a850', '#0a0806'], jaw: [[0.052, 0.532], [0.054, 0.556], [0.090, 0.562], Object.assign({ w: 5, teeth: [[0, 0.2, 0.012, 0.002], [1, 0.2, 0.012, 0.002]] }, o.jw)] }, o, { pre: (K, B) => { needle(K, 0.350, edgeAt(B, 0.350, -1) + 0.02, 0.070, -0.120, 0.008, o.trigCol || 'rgba(60,60,60,0.95)'); needle(K, 0.390, edgeAt(B, 0.390, -1) + 0.01, 0.040, -0.050, 0.005, o.trigCol || 'rgba(60,60,60,0.95)'); if (o.pre) o.pre(K, B); }, post: (K, B) => { softFin(K, [[0.340, 0.500], [0.400, 0.470], [0.440, 0.520, 1], [0.400, 0.580], [0.344, 0.560]], [0.342, 0.506], [0.346, 0.554], [0.46, 0.48], [0.42, 0.6], 10, o.pecCol || o.fin, null); if (o.post) o.post(K, B); }, rel: Object.assign({ thick: 0.3, scaleK: 0.8, zmax: 0.05 }, o.rl) }));
//   Picasso Triggerfish (20): cream-grey above, white below; a dark band with blue edges runs from the eye down to the pectoral, a yellow line from the mouth back along the cheek; a black wedge on the flank with white diagonal bands crossing below it; rows of black spines on the tail's stalk
trig(20, { grad: [[0, '#a89880'], [0.45, '#d8ccb8'], [0.6, '#f4f0ea'], [1, '#fafaf6']], fin: [200, 196, 190], sk: { dark: '90,76,60', light: '255,255,255' }, iris: '#e87a30',
  marks: (K) => { const { x, path } = K; path([[0.280, 0.300], [0.330, 0.300], [0.380, 0.520], [0.340, 0.540]]); x.fillStyle = 'rgba(30,26,30,0.9)'; x.fill(); strokeQ(K, [0.270, 0.300], [0.300, 0.420], [0.336, 0.540], 'rgba(60,150,236,0.95)', 3); strokeQ(K, [0.340, 0.300], [0.366, 0.410], [0.386, 0.520], 'rgba(60,150,236,0.95)', 3); strokeQ(K, [0.060, 0.536], [0.200, 0.560], [0.350, 0.610], 'rgba(240,190,50,0.95)', 6);
    path([[0.400, 0.380], [0.640, 0.420], [0.700, 0.470], [0.560, 0.540], [0.420, 0.500]]); x.fillStyle = 'rgba(30,26,30,0.9)'; x.fill(); for (let i = 0; i < 4; i++) { strokeQ(K, [0.470 + i * 0.050, 0.540 - i * 0.012], [0.540 + i * 0.045, 0.620 - i * 0.02], [0.600 + i * 0.040, 0.690 - i * 0.04], 'rgba(30,26,30,0.9)', 7); } blotch(K, 0.500, 0.300, 30, 16, 'rgba(226,120,40,0.5)', 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) needle(K, 0.700 + i * 0.016, 0.474 + r * 0.024, 0.008, 0, 0.003, 'rgba(10,10,12,0.95)'); } });
//   Titan Triggerfish (21): the big one: a yellow-green body of dark-centred scales in a net, a dark moustache band over the lip, a dusky mask across the eyes down to the pectoral, a dark saddle on the stalk; yellow fins with black edges
trig(21, { H: 720, grad: [[0, '#6c7030'], [0.5, '#a8a03c'], [1, '#d8cc7c']], fin: [220, 190, 70], edge: 'rgba(14,14,10,0.85)', sk: { dark: '20,24,6', light: '250,244,170', sc: 11 }, iris: '#c8b070',
  marks: (K) => { const { x, P, path } = K; for (let r = 0; r < 20; r++) for (let i = 0; i < 26; i++) { const u = 0.33 + i * 0.019 + (r % 2) * 0.0095, v = 0.27 + r * 0.026; x.fillStyle = 'rgba(30,40,14,0.75)'; x.beginPath(); x.ellipse(...P(u, v), 5, 6, 0, 0, 7); x.fill(); } path([[0.240, 0.300], [0.340, 0.280], [0.400, 0.520], [0.330, 0.580], [0.290, 0.440]]); x.fillStyle = 'rgba(50,60,50,0.7)'; x.fill(); strokeQ(K, [0.056, 0.520], [0.110, 0.490], [0.150, 0.500], 'rgba(20,20,14,0.9)', 7); wash(K, 0.03, 0.2, 'rgba(226,200,90,0.5)', 'rgba(226,200,90,0)'); blotch(K, 0.770, 0.490, 26, 20, 'rgba(20,20,14,0.5)', 4); } });
//   Clown Triggerfish (22): black, the lower half set with large round white spots; a yellow net pattern like a leopard's on the back; a bright orange-yellow mouth ringed with a white line; a white band below the eye; the tail banded black, white and black
trig(22, { grad: [[0, '#0c0c10'], [1, '#141418']], fin: [226, 226, 220], sk: { dark: '0,0,0', light: '60,60,70', sc: 9 }, iris: '#3a3430',
  pre: (K) => { softFin(K, [[0.798, 0.468], [0.940, 0.400], [0.965, 0.506], [0.940, 0.610], [0.798, 0.542]], [0.81, 0.47], [0.81, 0.54], [0.98, 0.39], [0.98, 0.62], 14, [14, 14, 18], null); K.x.fillStyle = 'rgba(244,244,236,0.95)'; K.x.fillRect(K.W * 0.856, K.H * 0.4, K.W * 0.05, K.H * 0.21); }, tail: null,
  marks: (K) => { const { x, P, rnd } = K; for (const [u, v, r] of [[0.300, 0.620, 26], [0.390, 0.560, 30], [0.400, 0.690, 26], [0.490, 0.620, 32], [0.500, 0.730, 22], [0.590, 0.580, 28], [0.600, 0.680, 22], [0.680, 0.560, 20], [0.220, 0.600, 18], [0.320, 0.520, 16], [0.560, 0.500, 16], [0.700, 0.500, 12]]) { x.fillStyle = '#f4f4ee'; x.beginPath(); x.ellipse(...P(u, v), r * 1.08, r, 0, 0, 7); x.fill(); } for (let i = 0; i < 60; i++) { const [cx, cy] = P(0.40 + rnd() * 0.24, 0.27 + rnd() * 0.14); x.strokeStyle = 'rgba(230,206,70,0.95)'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy, 9 + rnd() * 5, 7 + rnd() * 4, rnd() * 3, 0, 7); x.stroke(); } strokeQ(K, [0.200, 0.400], [0.270, 0.430], [0.330, 0.400], 'rgba(244,244,236,0.95)', 7); blotch(K, 0.080, 0.546, 26, 22, 'rgba(244,150,30,0.75)', 5); },
  post: (K) => { K.x.strokeStyle = 'rgba(244,244,236,0.95)'; K.x.lineWidth = 3; K.x.beginPath(); K.x.ellipse(...K.P(0.086, 0.546), 36, 30, 0, -1.4, 1.4); K.x.stroke(); }, jw: { bone: 'rgba(244,150,30,0.98)', bone2: 'rgba(244,150,30,0.98)' } });
//   Queen Triggerfish (217): blue-green and purple above, yellow-orange below and on the head; two broad curved bright-blue bands on the cheek from the snout to below the pectoral, dark lines raying from the eye; the back fin's front and the tail's tips drawn into long trailing filaments
trig(217, { grad: [[0, '#3a6c7c'], [0.4, '#7c6ca8'], [0.7, '#c8a04c'], [1, '#f0c040']], fin: [50, 80, 150], edge: 'rgba(80,170,240,0.8)', sk: { dark: '20,30,60', light: '240,236,190' }, dh: 0.160, iris: '#d8b050',
  pre: (K, B) => { strokeQ(K, [0.500, edgeAt(B, 0.5, -1)], [0.560, 0.060], [0.760, 0.040], 'rgba(50,80,150,0.95)', 5); softFin(K, [[0.798, 0.468], [0.900, 0.380], [0.998, 0.200, 1], [0.900, 0.506], [0.998, 0.810, 1], [0.900, 0.630], [0.798, 0.542]], [0.81, 0.47], [0.81, 0.54], [0.999, 0.19], [0.999, 0.82], 18, [50, 80, 150], 'rgba(80,170,240,0.8)'); }, tail: null,
  marks: (K) => { strokeQ(K, [0.056, 0.520], [0.200, 0.500], [0.330, 0.560], 'rgba(60,150,250,0.98)', 8); strokeQ(K, [0.080, 0.590], [0.200, 0.590], [0.300, 0.650], 'rgba(60,150,250,0.98)', 7); for (let i = 0; i < 7; i++) { const a = 2.2 + i * 0.5; strokeQ(K, [0.300, 0.330], [0.300 + Math.cos(a) * 0.03, 0.330 + Math.sin(a) * 0.04], [0.300 + Math.cos(a) * 0.06, 0.330 + Math.sin(a) * 0.08], 'rgba(20,24,40,0.8)', 2); } blotch(K, 0.770, 0.500, 20, 18, 'rgba(60,150,250,0.6)', 3); } });
//   Orange-lined Triggerfish (218): dark green, ruled from head to tail with curved orange lines that slant up and back; orange bands sweep from the mouth to the pectoral; a black blotch on the tail's stalk; an orange tail
trig(218, { grad: [[0, '#143c34'], [0.5, '#1c5c4c'], [1, '#287060']], fin: [226, 140, 40], sk: { dark: '4,20,16', light: '130,210,180' }, iris: '#d8a040',
  marks: (K) => { for (let i = 0; i < 20; i++) strokeQ(K, [0.160 + i * 0.030, 0.800], [0.330 + i * 0.030, 0.560], [0.420 + i * 0.030, 0.200], 'rgba(240,140,40,0.95)', 3.4); for (let i = 0; i < 3; i++) strokeQ(K, [0.060, 0.530 + i * 0.016], [0.200, 0.560 + i * 0.02], [0.340, 0.520 + i * 0.03], 'rgba(240,140,40,0.95)', 4); blotch(K, 0.750, 0.500, 30, 26, 'rgba(6,8,8,0.6)', 5); } });
//   Harlequin Sweetlips (223; the adult): thick-lipped and deep-bodied, pale cream-white covered all over, fins too, with dark brown spots that crowd closer toward the back and the tail
plan(223, 'row', { H: 624, body: OVAL(0.260, 0.740, 0.81, 0.56), grad: [[0, '#d8cfc0'], [0.5, '#ece6dc'], [1, '#f8f6f2']], fin: [226, 220, 208], spine: 'rgba(240,236,226,0.95)', dors: [[0.260, 0.520, 0.110, 0.03, 12], [0.520, 0.720, 0.120]], anal: [[0.560, 0.720, 0.110]], tail: [0.810, 0.210, 0.050], pelv: 0.300, pelvH: 0.14, pelvCol: [50, 40, 36], pec: [0.260, 0.580, 0.14, 0.11, [226, 220, 208]], skin: { g: 0.245, dark: '110,96,80', light: '255,255,255', sc: 6 }, gill: [0.245, 0.34, 0.70, 'rgba(110,96,80,0.6)'],
  marks: (K) => spots(K, 520, [0.05, 0.27, 0.81, 0.73], 3, 6.4, 'rgba(60,40,30,0.9)', 0.9),
  post: (K) => { const { x, P, rnd } = K; for (let i = 0; i < 420; i++) { const u = 0.24 + rnd() * 0.75, v = 0.10 + rnd() * 0.80; if (x.getImageData(u * K.W | 0, v * K.H | 0, 1, 1).data[0] < 190) continue; x.fillStyle = 'rgba(60,40,30,0.9)'; x.beginPath(); x.arc(...P(u, v), 2.6 + rnd() * 2.6, 0, 7); x.fill(); } },
  eye: [0.160, 0.450, 19, '#a8846c', '#0a0806'], jaw: [[0.052, 0.556], [0.058, 0.600], [0.130, 0.612], { w: 8, bone: 'rgba(200,190,176,0.98)', bone2: 'rgba(226,216,204,0.98)' }], rel: { thick: 0.45, scaleK: 0.5 } });
//   Squirrelfish (229): rose-red with pale stripes along the scale rows, a silver-white belly; a huge dark eye; the spiny back fin yellow-gold, the soft one a tall pointed sail; a long spine on the gill cover; a deeply forked tail, the upper lobe longer
plan(229, 'tail', { H: 544, body: OVAL(0.310, 0.690, 0.83, 0.52, 0.03), grad: [[0, '#c84c40'], [0.5, '#e8847c'], [0.8, '#f6d8d4'], [1, '#faf2f0']], fin: [236, 150, 140], spine: 'rgba(250,224,150,0.95)', dors: [[0.260, 0.540, 0.105, 0.03, 11, [226, 190, 80]], [0.560, 0.680, 0.190, 0.05]], anal: [[0.600, 0.720, 0.130]], pelv: 0.320, pec: [0.250, 0.560, 0.13, 0.07, [240, 180, 170]], skin: { g: 0.240, dark: '120,20,20', light: '255,236,230', sc: 7 }, gill: [0.240, 0.37, 0.65, 'rgba(120,20,20,0.6)', 'rgba(250,224,200,0.95)'],
  pre: (K) => softFin(K, [[0.818, 0.476], [0.900, 0.380], [0.995, 0.190, 1], [0.905, 0.500], [0.975, 0.730, 1], [0.900, 0.610], [0.818, 0.530]], [0.83, 0.478], [0.83, 0.528], [0.999, 0.18], [0.98, 0.74], 18, [236, 150, 140], null),
  marks: (K) => { for (let i = 0; i < 8; i++) strokeQ(K, [0.250, 0.360 + i * 0.038], [0.540, 0.340 + i * 0.042], [0.820, 0.480 + i * 0.006], 'rgba(255,240,236,0.6)', 3.4); },
  eye: [0.156, 0.468, 26, '#e8a090', '#0a0404', 0.6], jaw: [[0.052, 0.524], [0.056, 0.554], [0.130, 0.570], { w: 4, bone: 'rgba(200,80,70,0.98)', bone2: 'rgba(244,190,184,0.98)' }], rel: { thick: 0.5, scaleK: 0.8 } });
//   Bigeye (231): a flat oval all one bright red, sometimes blotched silver; an enormous eye; the mouth turned steeply upward, the lower jaw jutting; rough small scales; the pelvic fins large and dark-edged; a square tail
plan(231, 'row', { H: 608, body: OVAL(0.280, 0.730, 0.82, 0.50), grad: [[0, '#c02c1c'], [0.5, '#e84c34'], [1, '#f08468']], fin: [226, 70, 50], spine: 'rgba(250,150,130,0.95)', dors: [[0.250, 0.520, 0.095, 0.03, 10], [0.520, 0.740, 0.100]], anal: [[0.540, 0.740, 0.100]], tail: [0.820, 0.180, 0.006], pelv: 0.290, pelvH: 0.17, pelvCol: [150, 30, 24], pec: [0.250, 0.580, 0.11, 0.08, [236, 110, 90]], skin: { g: 0.240, dark: '120,10,6', light: '255,200,180', sc: 4 }, gill: [0.240, 0.34, 0.69, 'rgba(120,10,6,0.6)'],
  marks: (K) => { const { rnd } = K; for (let i = 0; i < 7; i++) blotch(K, 0.3 + rnd() * 0.45, 0.36 + rnd() * 0.28, 30, 22, 'rgba(240,220,220,0.12)', 3); },
  eye: [0.160, 0.450, 30, '#f09070', '#0a0404', 0.6], jaw: [[0.060, 0.470], [0.046, 0.530], [0.130, 0.580], { w: 5, bend: -0.01, bone: 'rgba(200,50,34,0.98)', bone2: 'rgba(240,120,100,0.98)' }], rel: { thick: 0.4, scaleK: 0.3 } });

// (7.20.4) Reef fish, fourth sheet: angelfish, the Moorish idol, unicornfish, sailfin tang, batfish, barracuda, trevally
// (iNaturalist; the sheet reef4 in the scratchpad's refs/). An angelfish: a flat deep disc whose back and belly fins
// carry on the body's own curve, a small mouth, a spine at the cheek's corner.
const DISC = (top, bot, tu = 0.76) => [[0.060, 0.530, 1], [0.090, 0.430], [0.160, 0.320], [0.280, top + 0.020], [0.400, top], [0.530, top + 0.040], [0.650, 0.5 - (0.5 - top) * 0.45], [tu, 0.462, 1], [tu, 0.546, 1], [0.650, 0.5 + (bot - 0.5) * 0.45], [0.530, bot - 0.040], [0.400, bot], [0.280, bot - 0.020], [0.170, 0.690], [0.090, 0.610]];
const angel = (id, o) => plan(id, 'row', Object.assign({ H: 800, body: DISC(0.230, 0.780), dors: [[0.260, 0.720, o.fh || 0.110, 0.06]], anal: [[0.420, 0.720, o.fh || 0.110, 0.06]], tail: [0.760, 0.150, -0.01, o.tailCol], pelv: 0.300, pelvH: 0.14, skin: Object.assign({ g: 0.250, sc: 6 }, o.sk), gill: [0.250, 0.30, 0.72, o.line || 'rgba(10,14,30,0.5)'], pec: [0.262, 0.560, 0.11, 0.09, o.pecCol || o.fin], eye: [0.160, 0.440, 14, o.iris || '#e8c060', '#0a0806'], jaw: [[0.062, 0.524], [0.064, 0.548], [0.100, 0.556], Object.assign({ w: 4 }, o.jw)] }, o, { post: (K, B) => { needle(K, 0.236, 0.600, 0.030, 0.034, 0.004, o.spur || 'rgba(120,160,240,0.95)'); if (o.post) o.post(K, B); }, rel: Object.assign({ thick: 0.28, scaleK: 0.6, zmax: 0.046 }, o.rl) }));
const trail = (K, B, col, len = 0.2) => { for (const s of [-1, 1]) { const u = 0.640, r = edgeAt(B, u, s) + s * 0.085; K.path([[u, r - s * 0.03], [u + 0.05, r + s * 0.01], [u + len, r + s * 0.05, 1], [u + 0.06, r - s * 0.012], [u + 0.02, r - s * 0.05]]); K.x.fillStyle = col; K.x.fill(); } }; /* the fin's tip drawn out into a tapering point (a filled blade joined to the fin, never a loose wire) */
//   Queen Angelfish (5): blue-green scales each rimmed yellow, a yellow face and tail, a dark blue spot ringed electric blue on the forehead (the crown), blue-edged fins swept back into long points
angel(5, { grad: [[0, '#2a6c9c'], [0.5, '#4c9cb0'], [1, '#7cb8a8']], fin: [80, 150, 190], edge: 'rgba(50,90,236,0.85)', tailCol: [240, 206, 50], pecCol: [240, 206, 50], fh: 0.150, sk: { dark: '236,200,60', light: '236,220,120', sc: 7 }, pre: (K, B) => trail(K, B, 'rgba(240,170,60,0.9)', 0.24),
  marks: (K) => { wash(K, 0.04, 0.24, 'rgba(240,206,50,0.95)', 'rgba(240,206,50,0)'); const { x, P } = K, [cx, cy] = P(0.250, 0.290); x.fillStyle = '#16307c'; x.beginPath(); x.ellipse(cx, cy, 20, 18, 0, 0, 7); x.fill(); x.strokeStyle = '#4c9cff'; x.lineWidth = 4; x.stroke(); for (let i = 0; i < 9; i++) { x.fillStyle = '#4c9cff'; x.beginPath(); x.arc(cx + Math.cos(i * 0.7) * 9, cy + Math.sin(i * 0.7) * 8, 2, 0, 7); x.fill(); } }, jw: { bone: 'rgba(60,110,220,0.98)', bone2: 'rgba(240,206,50,0.98)' } });
//   Regal Angelfish (189): slanting bands of white edged in black over orange-yellow, the rear of the back fin deep blue, the belly fin striped blue and orange, a clear yellow tail
angel(189, { grad: [[0, '#e89a1c'], [0.5, '#f4b830'], [1, '#f6cc58']], fin: [40, 50, 150], tailCol: [244, 210, 50], pecCol: [244, 190, 60], sk: { dark: '150,80,0', light: '255,240,180' },
  marks: (K) => { for (let i = 0; i < 8; i++) { const a = [0.270 + i * 0.056, 0.800], b = [0.300 + i * 0.058, 0.500], c = [0.360 + i * 0.056, 0.200]; strokeQ(K, a, b, c, 'rgba(14,16,40,0.95)', 15); strokeQ(K, a, b, c, 'rgba(240,244,250,0.98)', 8); } wash(K, 0.6, 0.78, 'rgba(30,40,140,0)', 'rgba(30,40,140,0.55)'); strokeQ(K, [0.150, 0.330], [0.160, 0.440], [0.170, 0.560], 'rgba(40,60,150,0.8)', 6); } });
//   French Angelfish (190): black, each scale on the flank edged with a bright yellow crescent; a pale grey-blue face, a yellow ring round the eye, a yellow bar at the pectoral's root; the back fin's tip a long yellow-edged filament
angel(190, { grad: [[0, '#101214'], [0.5, '#1c1e22'], [1, '#26282c']], fin: [16, 18, 22], fh: 0.140, iris: '#e8c83c', sk: { dark: '0,0,0', light: '70,74,80', sc: 0 }, pre: (K, B) => trail(K, B, 'rgba(226,200,60,0.9)', 0.18),
  marks: (K) => { const { x, P } = K; for (let r = 0; r < 22; r++) for (let i = 0; i < 26; i++) { const u = 0.19 + i * 0.022 + (r % 2) * 0.011, v = 0.26 + r * 0.024; x.strokeStyle = 'rgba(236,210,60,0.95)'; x.lineWidth = 2.6; x.beginPath(); x.arc(...P(u, v), 7, -1.0, 1.0); x.stroke(); } wash(K, 0.04, 0.30, 'rgba(120,136,146,1)', 'rgba(26,28,32,0)'); K.x.strokeStyle = 'rgba(236,210,60,0.95)'; K.x.lineWidth = 4; K.x.beginPath(); K.x.arc(...P(0.160, 0.440), 18, 0, 7); K.x.stroke(); blotch(K, 0.266, 0.540, 8, 22, 'rgba(236,210,60,0.7)', 3); }, jw: { bone: 'rgba(226,226,220,0.98)', bone2: 'rgba(226,226,220,0.98)' } });
//   Flame Angelfish (191): a small oval of pure flame red-orange with four or five black vertical bars on the flank, the rear of the back and belly fins barred black and edged in electric blue
angel(191, { H: 720, body: DISC(0.260, 0.750), grad: [[0, '#e03010'], [0.5, '#f45418'], [1, '#f88430']], fin: [236, 80, 24], fh: 0.090, tailCol: [246, 150, 60], iris: '#f0a040', sk: { dark: '130,10,0', light: '255,190,120' },
  marks: (K) => { const { x, path } = K; for (const [u, h, w] of [[0.330, 0.10, 0.012], [0.400, 0.15, 0.016], [0.470, 0.17, 0.018], [0.540, 0.15, 0.016], [0.610, 0.10, 0.012]]) { path([[u, 0.47 - h], [u + w, 0.47 - h * 0.6], [u + w * 1.2, 0.47 + h * 0.5], [u + w * 0.3, 0.47 + h], [u - w * 0.4, 0.47 + h * 0.3]]); x.fillStyle = 'rgba(14,8,10,0.92)'; x.fill(); } },
  edge: 'rgba(40,80,236,0.8)' });
//   Coral Beauty (192): a small oval, deep violet-blue on the head, back and fins, the flank glowing orange crossed by many thin dark vertical lines
angel(192, { H: 720, body: DISC(0.260, 0.750), grad: [[0, '#2a1c9c'], [0.5, '#3a2cc0'], [1, '#4a3cd0']], fin: [44, 34, 190], fh: 0.090, iris: '#c8a0e8', sk: { dark: '10,4,70', light: '170,150,255' },
  marks: (K) => { for (let q = 0; q < 14; q++) blotch(K, 0.450, 0.540, 230 - q * 13, 170 - q * 10, 'rgba(244,130,40,0.085)', 4); for (let i = 0; i < 16; i++) strokeQ(K, [0.270 + i * 0.026, 0.400], [0.276 + i * 0.026, 0.540], [0.270 + i * 0.026, 0.690], 'rgba(40,20,120,0.6)', 2.6); } });
//   Blue Ring Angelfish (193): orange-brown with curved electric-blue lines sweeping from the pectoral up and back across the flank, two blue lines across the face, a blue ring above the gill cover, and a white tail
angel(193, { grad: [[0, '#b0661c'], [0.5, '#d08a30'], [1, '#e0a450']], fin: [180, 110, 40], edge: 'rgba(60,150,250,0.8)', fh: 0.140, tailCol: [240, 240, 232], sk: { dark: '90,40,0', light: '250,220,160' }, pre: (K, B) => trail(K, B, 'rgba(226,150,60,0.9)', 0.14),
  marks: (K) => { for (let i = 0; i < 7; i++) strokeQ(K, [0.270, 0.600 - i * 0.012], [0.420 + i * 0.03, 0.560 - i * 0.07], [0.640 + i * 0.016, 0.300 + i * 0.07], 'rgba(60,170,255,0.98)', 4.6); strokeQ(K, [0.070, 0.500], [0.170, 0.460], [0.270, 0.520], 'rgba(60,170,255,0.98)', 4); strokeQ(K, [0.080, 0.560], [0.170, 0.540], [0.260, 0.600], 'rgba(60,170,255,0.98)', 4); K.x.strokeStyle = 'rgba(60,170,255,0.98)'; K.x.lineWidth = 4; K.x.beginPath(); K.x.arc(...K.P(0.290, 0.380), 13, 0, 7); K.x.stroke(); } });
//   Moorish Idol (4): a tall disc in broad bands: black, white, black, yellow-white, black; a long tube of a snout with an orange saddle; the back fin's front drawn out into a long white whip that trails past the tail
plan(4, 'row', { H: 880, body: [[0.030, 0.560, 1], [0.110, 0.500], [0.170, 0.380], [0.260, 0.260], [0.380, 0.200], [0.520, 0.240], [0.640, 0.360], [0.740, 0.462, 1], [0.740, 0.546, 1], [0.640, 0.640], [0.520, 0.760], [0.380, 0.800], [0.260, 0.760], [0.170, 0.660], [0.100, 0.590]], grad: [[0, '#f0ead0'], [1, '#f8f4e6']], fin: [240, 236, 220], dors: [[0.520, 0.700, 0.100, 0.05, 0, [20, 20, 24]]], anal: [[0.420, 0.700, 0.140, 0.06, [240, 236, 220]]], tail: [0.740, 0.170, 0.030, [20, 20, 24]], pelv: 0.280, pelvH: 0.13, pelvCol: [20, 20, 24], skin: { g: 0.24, dark: '150,140,110', light: '255,255,255', sc: 4 },
  pre: (K, B) => { const { x, path } = K; path([[0.300, 0.250], [0.360, 0.100], [0.440, 0.040], [0.700, 0.060], [0.985, 0.200, 1], [0.700, 0.110], [0.500, 0.130], [0.460, 0.240]]); x.fillStyle = 'rgba(244,240,228,0.95)'; x.fill(); },
  marks: (K) => { bars(K, [[0.150, 0.150, 0.03]], 'rgba(14,14,18,0.96)'); bars(K, [[0.470, 0.150, 0.04]], 'rgba(14,14,18,0.96)'); wash(K, 0.34, 0.47, 'rgba(244,214,70,0)', 'rgba(244,214,70,0.9)'); bars(K, [[0.700, 0.06, 0.01]], 'rgba(14,14,18,0.96)'); blotch(K, 0.090, 0.520, 20, 10, 'rgba(240,140,30,0.7)', 4); },
  eye: [0.210, 0.420, 13, '#c8b888', '#060606'], jaw: [[0.032, 0.556], [0.034, 0.570], [0.066, 0.576], { w: 3, bone: 'rgba(20,20,24,0.98)', bone2: 'rgba(236,230,214,0.98)' }], rel: { thick: 0.22, scaleK: 0.3, zmax: 0.04 } }, { flut: 0.02, rip: [3, 12] });
//   Orangespine Unicornfish (201): a smooth grey-brown oval with a black face mask edged in yellow, orange lips, two bright orange keeled plates on the tail's stalk, a black back fin edged white and blue, and a lyre tail with long trailing filaments
plan(201, 'row', { H: 640, body: OVAL(0.270, 0.740, 0.80, 0.56, 0.026), grad: [[0, '#3c3630'], [0.5, '#5c544a'], [1, '#7c7466']], fin: [20, 20, 24], edge: 'rgba(200,220,244,0.8)', dors: [[0.230, 0.760, 0.085, 0.02]], anal: [[0.420, 0.760, 0.075, 0.02, [226, 130, 40]]], pelv: 0.300, pelvH: 0.09, pec: [0.250, 0.570, 0.12, 0.09, [80, 74, 66]], skin: { g: 0.24, dark: '14,10,8', light: '190,180,160', sc: 0 }, gill: [0.240, 0.34, 0.70, 'rgba(14,10,8,0.6)'],
  pre: (K) => softFin(K, [[0.790, 0.476], [0.880, 0.400], [0.998, 0.280, 1], [0.900, 0.440], [0.880, 0.506], [0.900, 0.572], [0.998, 0.740, 1], [0.880, 0.610], [0.790, 0.530]], [0.80, 0.478], [0.80, 0.528], [0.999, 0.27], [0.999, 0.75], 18, [40, 38, 40], 'rgba(200,220,244,0.6)'),
  marks: (K) => { const { x, path } = K; path([[0.050, 0.540], [0.110, 0.450], [0.200, 0.400], [0.220, 0.480], [0.140, 0.560], [0.080, 0.600]]); x.fillStyle = 'rgba(10,8,8,0.9)'; x.fill(); strokeQ(K, [0.110, 0.440], [0.180, 0.400], [0.230, 0.470], 'rgba(240,206,50,0.95)', 5); for (const u of [0.720, 0.770]) { blotch(K, u, 0.504, 13, 9, 'rgba(244,130,30,0.9)', 3); needle(K, u - 0.006, 0.504, 0.024, 0, 0.004, 'rgba(250,200,150,0.95)'); } },
  eye: [0.160, 0.420, 14, '#c8b060', '#060606'], jaw: [[0.052, 0.560], [0.056, 0.584], [0.090, 0.590], { w: 5, bone: 'rgba(240,130,30,0.98)', bone2: 'rgba(240,130,30,0.98)' }], rel: { thick: 0.45, scaleK: 0, gloss: 0.6 } });
//   Sailfin Tang (203): a disc that doubles its height when it raises its huge back and belly fins; brown and cream vertical bars, each dark bar lined with fine yellow, a dotted face, a dark eye band; the fins netted with pale lines
plan(203, 'row', { H: 940, body: OVAL(0.330, 0.690, 0.78, 0.53), grad: [[0, '#d8c8a0'], [1, '#f0e6cc']], fin: [70, 50, 34], dors: [[0.200, 0.740, 0.270, 0.10]], anal: [[0.330, 0.740, 0.240, 0.10]], tail: [0.780, 0.130, 0.010, [80, 60, 44]], pelv: 0.280, pelvH: 0.10, pec: [0.250, 0.540, 0.11, 0.07, [190, 170, 130]], skin: { g: 0.24, dark: '70,50,30', light: '255,250,230', sc: 4 }, gill: [0.240, 0.38, 0.65, 'rgba(50,30,14,0.6)'],
  marks: (K) => { bars(K, [[0.130, 0.040, 0.01], [0.240, 0.070, 0.01], [0.390, 0.080, 0.01], [0.540, 0.070, 0.01], [0.680, 0.060, 0.01]], 'rgba(56,36,22,0.92)'); for (const u of [0.262, 0.290, 0.412, 0.446, 0.562, 0.592]) strokeQ(K, [u, 0.3], [u + 0.01, 0.5], [u, 0.72], 'rgba(226,200,90,0.8)', 2); spots(K, 70, [0.06, 0.42, 0.22, 0.62], 1.6, 2.6, 'rgba(240,230,200,0.9)', 1); },
  post: (K) => { const { x, P } = K; for (const [v0, s] of [[0.30, -1], [0.70, 1]]) for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(226,206,150,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.24 + i * 0.016, v0)); x.quadraticCurveTo(...P(0.5, v0 + s * (0.03 + i * 0.026)), ...P(0.78, v0 + s * (0.02 + i * 0.02))); x.stroke(); } },
  eye: [0.150, 0.460, 13, '#c8a860', '#060606'], jaw: [[0.052, 0.530], [0.054, 0.550], [0.086, 0.556], { w: 3.4, bone: 'rgba(120,96,70,0.98)', bone2: 'rgba(226,210,180,0.98)' }], rel: { thick: 0.3, scaleK: 0.3, zmax: 0.04 } });
//   Orbicular Batfish (239): a tall round silver-grey plate of a fish, taller than long, with a dark bar through the eye and another behind the head; yellowish pelvic fins; back and belly fins like the two halves of a coin's rim
plan(239, 'row', { H: 1000, body: [[0.090, 0.520, 1], [0.120, 0.420], [0.200, 0.300], [0.320, 0.210], [0.460, 0.200], [0.590, 0.270], [0.690, 0.400], [0.760, 0.470, 1], [0.760, 0.540, 1], [0.690, 0.610], [0.590, 0.740], [0.460, 0.810], [0.320, 0.800], [0.200, 0.710], [0.120, 0.600]], grad: [[0, '#8c9494'], [0.5, '#c0c8c4'], [1, '#e0e4e0']], fin: [110, 116, 110], dors: [[0.280, 0.720, 0.130, 0.07]], anal: [[0.340, 0.720, 0.140, 0.07]], tail: [0.760, 0.160, 0.016, [150, 156, 140]], pelv: 0.300, pelvH: 0.14, pelvCol: [190, 170, 70], pec: [0.300, 0.560, 0.09, 0.07, [190, 190, 150]], skin: { g: 0.28, dark: '50,56,56', light: '255,255,255', sc: 5 }, gill: [0.280, 0.32, 0.70, 'rgba(50,56,56,0.6)'],
  marks: (K) => { bars(K, [[0.160, 0.046, 0.016], [0.290, 0.060, 0.016]], 'rgba(30,34,34,0.7)'); wash(K, 0.66, 0.78, 'rgba(30,34,34,0)', 'rgba(30,34,34,0.5)'); },
  eye: [0.186, 0.440, 16, '#c8b070', '#060606'], jaw: [[0.092, 0.520], [0.094, 0.546], [0.130, 0.552], { w: 4, bone: 'rgba(110,116,112,0.98)', bone2: 'rgba(200,204,198,0.98)' }], rel: { thick: 0.2, scaleK: 0.4, zmax: 0.04 } });
//   Great Barracuda (35): a long silver pike: a pointed head with a jutting lower jaw and long fangs that show, a green-grey back with faint dark bars, a silver flank with a few inky blotches low and behind; two small back fins far apart; a forked tail with pale tips
plan(35, 'stiff', { H: 304, body: [[0.010, 0.490, 1], [0.090, 0.440], [0.200, 0.410], [0.380, 0.396], [0.560, 0.404], [0.720, 0.440], [0.840, 0.480], [0.880, 0.488, 1], [0.880, 0.524, 1], [0.840, 0.530], [0.720, 0.566], [0.560, 0.600], [0.380, 0.610], [0.200, 0.600], [0.090, 0.560], [0.014, 0.520, 1]], grad: [[0, '#3a4a44'], [0.3, '#70847c'], [0.5, '#c0ccc8'], [1, '#f4f4f0']], fin: [60, 70, 70], dors: [[0.380, 0.450, 0.090, 0.02, 5], [0.680, 0.760, 0.100]], anal: [[0.690, 0.770, 0.090]], tail: [0.880, 0.200, 0.080], pelv: 0.380, pelvH: 0.07, pec: [0.250, 0.540, 0.08, 0.05, [90, 100, 100]], skin: { g: 0.24, dark: '20,30,26', light: '255,255,255', sc: 4 }, gill: [0.240, 0.43, 0.59, 'rgba(20,30,26,0.6)'],
  marks: (K) => { const { rnd } = K; for (let i = 0; i < 20; i++) blotch(K, 0.27 + i * 0.030, 0.430 + i * 0.002, 6, 16, 'rgba(30,40,36,0.16)', 2); for (let i = 0; i < 10; i++) blotch(K, 0.5 + rnd() * 0.34, 0.530 + rnd() * 0.04, 8 + rnd() * 6, 5 + rnd() * 4, 'rgba(14,18,18,0.4)', 3); },
  eye: [0.160, 0.474, 12, '#d0d4c0', '#060808'], jaw: [[0.020, 0.494], [0.012, 0.516], [0.150, 0.546], { w: 3, bone: 'rgba(80,96,90,0.98)', teeth: [...Array(18)].map((_, i) => [i % 2, 0.05 + i * 0.05, i < 5 ? 0.020 : 0.010, 0.0012]) }], rel: { thick: 0.7, scaleK: 0.2, gloss: 0.85 } });
//   Giant Trevally (36): a massive deep jack with a steep blunt forehead; silver-grey to nearly black on a big male, peppered with fine dark specks; a line of hard shields along the rear of the lateral line; long sickle pectorals; a stiff forked tail
const JACK = (top, bot) => [[0.050, 0.560, 1], [0.060, 0.440], [0.120, 0.340], [0.240, top + 0.010], [0.380, top], [0.540, top + 0.050], [0.700, 0.440], [0.820, 0.486], [0.870, 0.494, 1], [0.870, 0.518, 1], [0.820, 0.524], [0.700, 0.570], [0.540, bot - 0.050], [0.380, bot], [0.240, bot - 0.010], [0.130, 0.660], [0.070, 0.610]];
const jackScutes = (K) => { for (let i = 0; i < 22; i++) { const u = 0.600 + i * 0.012, [cx, cy] = K.P(u, 0.500 + (0.86 - u) * 0.02), h = 9 - Math.abs(i - 10) * 0.5; K.x.fillStyle = 'rgba(214,220,220,0.9)'; K.x.beginPath(); K.x.moveTo(cx, cy - h); K.x.lineTo(cx + 5, cy); K.x.lineTo(cx, cy + h); K.x.lineTo(cx - 3, cy); K.x.closePath(); K.x.fill(); K.x.strokeStyle = 'rgba(30,36,40,0.6)'; K.x.lineWidth = 1; K.x.stroke(); } strokeQ(K, [0.240, 0.440], [0.420, 0.380], [0.600, 0.500], 'rgba(30,36,40,0.5)', 1.6); };
plan(36, 'stiff', { H: 592, body: JACK(0.270, 0.720), grad: [[0, '#2a3034'], [0.35, '#5c666c'], [0.6, '#a0aaae'], [1, '#e0e4e4']], fin: [40, 46, 50], dors: [[0.300, 0.400, 0.090, 0.02, 7], [0.420, 0.800, 0.140, 0.0]], anal: [[0.480, 0.800, 0.120, 0.0]], tail: [0.870, 0.260, 0.090], pelv: 0.290, pelvH: 0.09, skin: { g: 0.25, dark: '10,14,16', light: '236,240,240', sc: 0 }, gill: [0.250, 0.32, 0.68, 'rgba(10,14,16,0.6)'],
  marks: (K) => { spots(K, 260, [0.08, 0.29, 0.84, 0.60], 0.8, 1.8, 'rgba(10,14,16,0.7)', 1.2); jackScutes(K); },
  post: (K) => crescent(K, [[0.262, 0.540], [0.380, 0.560], [0.520, 0.640, 1], [0.380, 0.600], [0.266, 0.580]], 'rgba(40,46,50,0.9)'),
  eye: [0.150, 0.440, 16, '#c8ccc4', '#060808'], jaw: [[0.052, 0.560], [0.058, 0.604], [0.150, 0.624], { w: 6, bone: 'rgba(70,78,84,0.98)', bone2: 'rgba(170,178,180,0.98)' }], rel: { thick: 0.42, scaleK: 0, gloss: 0.8 } });
//   Bluefin Trevally (37): a slimmer jack: brassy silver-blue, scattered with small blue-black spots; every fin electric blue; a long sloping forehead
plan(37, 'stiff', { H: 544, body: JACK(0.290, 0.700), grad: [[0, '#3a5a74'], [0.35, '#7c9cac'], [0.6, '#c8ccb8'], [1, '#eeeedc']], fin: [30, 90, 210], dors: [[0.300, 0.400, 0.080, 0.02, 7], [0.420, 0.800, 0.130, 0.0]], anal: [[0.480, 0.800, 0.110, 0.0]], tail: [0.870, 0.250, 0.090], pelv: 0.290, pelvH: 0.08, skin: { g: 0.25, dark: '14,30,50', light: '250,250,230', sc: 0 }, gill: [0.250, 0.34, 0.66, 'rgba(14,30,50,0.6)'],
  marks: (K) => { spots(K, 150, [0.24, 0.31, 0.84, 0.62], 1.6, 3, 'rgba(14,30,80,0.8)', 1.1); jackScutes(K); },
  post: (K) => crescent(K, [[0.262, 0.540], [0.380, 0.560], [0.520, 0.630, 1], [0.380, 0.596], [0.266, 0.576]], 'rgba(30,90,210,0.85)'),
  eye: [0.150, 0.450, 15, '#d0c890', '#060808'], jaw: [[0.052, 0.560], [0.058, 0.598], [0.140, 0.616], { w: 5, bone: 'rgba(70,100,130,0.98)', bone2: 'rgba(190,200,196,0.98)' }], rel: { thick: 0.42, scaleK: 0, gloss: 0.8 } });
