// (7.15.0, owner; docs/PLAN_FISH.md) The painter's kit: an animal's picture painted once, from what the real animal looks
// like, as the new renderer wants it: colour only (no outline and no painted shading: the light is real, it comes from
// the shader), on its own silhouette, with a relief made from that silhouette (the body a lens thickest through its
// middle third, the fins sheets that are fleshy only where they leave it, scales as fine bumps, fin rays as ridges).
// Each painter below is one species, drawn from photographs' proportions and markings; PAINTED maps species ids to them.
// A species without a painter is made from its old drawing (a3d.js), flatter but turning and lit all the same.

// the canvas and the helpers a painter draws with
function canvasKit(seed0 = 7, W = 1024, H = 768) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const P = (u, v) => [u * W, v * H];
  let seed = seed0; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // a smooth closed curve through the points
  const path = (pts, close = true) => { x.beginPath(); const n = pts.length, q = pts.map(([u, v]) => P(u, v)); x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2);
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } if (close) x.closePath(); };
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
  return { W, H, c, x, P, rnd, path, fill, lin, rad, inside, patch, rays, margin, scales, eye };
}

// the relief from the picture and the body's outline: { albedo, normal, zAt, aAt, aspect }
function relief(c, BODY, o = {}) {
  const W = c.width, H = c.height, x = c.getContext('2d'), P = (u, v) => [u * W, v * H], TH = o.thick ?? 0.38, SC = o.scales || [0.3, 0.2, 0.011, 0.015, 0.3], EY = o.eye || [0.2, 0.45];
  const dw = 256, dh = 192, m = document.createElement('canvas'); m.width = dw; m.height = dh; const mx = m.getContext('2d'); mx.scale(dw / W, dh / H);
  const body2 = (ctx) => { ctx.beginPath(); const q = BODY.map(([u, v]) => P(u, v)), n = q.length; ctx.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.closePath(); };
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
    if (ins) { const r = (v - SC[1]) / SC[3], q = (u - SC[0]) / SC[2] - (Math.floor(r) % 2) * 0.5, fx = q - Math.floor(q) - 0.5, fy = r - Math.floor(r) - 0.5; h += 0.0006 * Math.max(0, 1 - (fx * fx + fy * fy) * 3.2) * (u > SC[4] ? 1 : 0.25); }
    else h += 0.0007 * Math.sin((u * 0.35 + v) * 330) * (aAt(u, v) > 0.5 ? 1 : 0);
    return h; };
  for (let yy = 0; yy < nh; yy++) for (let xx = 0; xx < nw; xx++) { const u = (xx + 0.5) / nw, v = (yy + 0.5) / nh, e = 1 / nw;
    const dzdu = (hgt(u + e, v) - hgt(u - e, v)) / (2 * e), dzdv = (hgt(u, v + e) - hgt(u, v - e)) / (2 * e) / 0.75;
    // local x runs toward the head (u falls), local y up (v falls)
    let n0 = dzdu, n1 = dzdv, n2 = 1; const l = Math.hypot(n0, n1, n2); n0 /= l; n1 /= l; n2 /= l;
    const k = (yy * nw + xx) * 4, ins = zAt(u, v) > 0.0125, de = Math.hypot(u - EY[0], (v - EY[1]) * H / W);
    nd[k] = (n0 * 0.5 + 0.5) * 255; nd[k + 1] = (n1 * 0.5 + 0.5) * 255; nd[k + 2] = (n2 * 0.5 + 0.5) * 255; nd[k + 3] = (de < 0.02 ? 1 : ins ? 0.55 : 0.12) * 255; }
  nx.putImageData(id, 0, 0);
  // (WebGL 1 only smooths a picture at every size when its sides are powers of two)
  const sq = (src, n) => { const o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d').drawImage(src, 0, 0, n, n); return o; };
  return { albedo: sq(c, 1024), normal: sq(nc, 512), zAt, aAt, aspect: H / W };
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
  x.save(); x.beginPath(); { const q = BODY.map(([u, v]) => P(u, v)), n = q.length; x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } }
  { const q = DORSAL.map(([u, v]) => P(u, v)), n = q.length; x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } } x.clip();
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
    x.save(); x.beginPath(); for (const S of [BODY, DORSAL]) { const q = S.map(([u, v]) => P(u, v)), n = q.length; x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } } x.clip(); patch(MID, '#f4f1e8', INK, 13); x.restore(); }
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
export const SWIM = { row: [0.040, 0.0, 4.2, 1.3], tail: [0.070, 0.008, 5.0, 1.6], stiff: [0.045, 0.0, 3.2, 2.6], eel: [0.115, 0.05, 9.0, 1.0], box: [0.012, 0.0, 3.0, 1.0] };
const FAM_SWIM = { disc: 'row', tang: 'row', damsel: 'row', wrasse: 'row', parrot: 'row', trigger: 'row', puffer: 'box', tuna: 'stiff', jack: 'stiff', needle: 'tail', goby: 'tail' };
const KIND_SWIM = { eel: 'eel', gloweel: 'eel', oarfish: 'eel', billfish: 'stiff', box: 'box', mola: 'box', frog: 'box', stone: 'box', blob: 'box' };
export const swimOf = (sp) => (PAINTED[sp.id] ? PAINTED[sp.id].swim : sp.v.s === 'fish' ? FAM_SWIM[sp.v.fam] || 'tail' : KIND_SWIM[sp.v.s] || 'tail');
