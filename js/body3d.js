// (7.13.0, owner) 2.5D animals: the world plays in two dimensions, but an animal is a solid body. Each body type is a loft
// (cross-sections along its length, drawn from the same side outline the flat drawings used) with fins as curved sheets
// fixed to it. A small software renderer paints it pixel by pixel: smooth light from above, countershading (dark back, pale
// belly), a painted grain fixed to the surface, a z-buffer so fins pass in front of and behind the body properly, drawn at
// twice the size and scaled down for clean edges. Frames are baked once per species (made in advance: CLAUDE.md design
// rule 1) at turning angles (yaw 0 = side on, facing -x; 90 = head on; 180 = side on, facing +x) and through a swim stroke;
// render.js plays them, so a turn is a real turn through the head-on view, never a paper flip.
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
// a stable hash noise in surface coordinates: the grain belongs to the skin, so it never crawls between frames
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };

// ---------- the model: a loft plus fin sheets, every vertex carrying its material and surface coordinates ----------
// prof(u) -> { top, bot, w } in body lengths (top negative = up), u 0 at the nose to 1 at the tail's root. fins: list of
// { lead(s) -> [x,y,z], trail(s) -> [x,y,z], mat } in body lengths (x from -0.5 nose to +0.5), each a strip from root to tip
export function buildModel(def) {
  const N = def.N || 44, M = def.M || 22, V = [], T = []; // vertices: [x, y, z, u, phi, mat], triangles: index triples
  for (let i = 0; i <= N; i++) { const u = clamp(i / N, 0, 1), P = def.prof(u), cy = (P.top + P.bot) / 2, a = (P.bot - P.top) / 2, b = P.w;
    for (let j = 0; j < M; j++) { const ph = j / M * TAU; // 0 at the top, round the near side (+z) to the belly
      V.push([u - 0.5, cy - a * Math.cos(ph), b * Math.sin(ph), u, ph, 0]); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b2 = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M; T.push([a, c, b2], [b2, c, d]); }
  // nose and tail caps
  const cap = (i, x) => { const P = def.prof(i ? 1 : 0), cy = (P.top + P.bot) / 2, ci = V.length; V.push([x, cy, 0, i ? 1 : 0, 0, 0]); const base = (i ? N : 0) * M; for (let j = 0; j < M; j++) T.push(i ? [ci, base + j, base + (j + 1) % M] : [ci, base + (j + 1) % M, base + j]); };
  cap(0, -0.5 - 0.004); cap(1, 0.5 + 0.002);
  for (const F of def.fins || []) { const S = F.n || 10, i0 = V.length;
    for (let s = 0; s <= S; s++) { const k = s / S, L = F.lead(k), R = F.trail(k); V.push([...L, k, 0, F.mat || 1]); V.push([...R, k, 1, F.mat || 1]); }
    for (let s = 0; s < S; s++) { const a = i0 + s * 2; T.push([a, a + 1, a + 2], [a + 1, a + 3, a + 2]); } }
  return { V, T, def };
}

// ---------- the renderer ----------
// opts: { yaw (rad), phase (swim stroke, rad), swing (0..1 its strength), bend (a C-bend, -1..1, for turns), W, H (px), scale }
export function renderModel(model, opts) {
  const { V, T, def } = model, SS = 2, W = opts.W * SS, H = opts.H * SS, sc = opts.scale * SS;
  const cy0 = opts.H * SS / 2, cx0 = opts.W * SS / 2;
  const yaw = opts.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), ph = opts.phase || 0, sw = (opts.swing ?? 1) * (def.swing ?? 0.05), bd = opts.bend || 0;
  // the swim: a wave down the body, growing toward the tail, never moving the head; a turn: the body curved into a C
  const lat = (u) => sw * Math.pow(u, 1.6) * Math.sin(ph - u * 4.2) + bd * 0.16 * Math.pow(u, 2) - bd * 0.03;
  const P = new Float32Array(V.length * 3), Nn = new Float32Array(V.length * 3);
  // (7.13.3) a whale's stroke is up and down (def.swimY): its flukes lie flat; a fish's is side to side
  for (let i = 0; i < V.length; i++) { const [x, y, z, u] = V[i], mat = V[i][5]; const w = lat(mat === 0 ? u : clamp(x + 0.5, 0, 1)), zz = z + (def.swimY ? 0 : w), yy = y + (def.swimY ? w : 0);
    const X = x * cs + zz * sn, Z = -x * sn + zz * cs; P[i * 3] = cx0 + X * sc; P[i * 3 + 1] = cy0 + yy * sc; P[i * 3 + 2] = Z * sc; }
  // vertex normals from the triangles (smooth shading)
  for (const [a, b, c] of T) { const ax = P[b * 3] - P[a * 3], ay = P[b * 3 + 1] - P[a * 3 + 1], az = P[b * 3 + 2] - P[a * 3 + 2], bx = P[c * 3] - P[a * 3], by = P[c * 3 + 1] - P[a * 3 + 1], bz = P[c * 3 + 2] - P[a * 3 + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; for (const k of [a, b, c]) { Nn[k * 3] += nx; Nn[k * 3 + 1] += ny; Nn[k * 3 + 2] += nz; } }
  for (let i = 0; i < V.length; i++) { const l = Math.hypot(Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]) || 1; Nn[i * 3] /= l; Nn[i * 3 + 1] /= l; Nn[i * 3 + 2] /= l; }
  const zb = new Float32Array(W * H).fill(-1e9), col = new Float32Array(W * H * 4);
  const back = hex(def.back), belly = hex(def.belly), fin = hex(def.fin || def.back), L = [0.25, -0.9, 0.45], ll = Math.hypot(...L); L[0] /= ll; L[1] /= ll; L[2] /= ll;
  const shadeAt = def.shade; // optional per-species skin: (u, phi, side, mat, rgb) -> rgb
  // (7.13.2) the body first, then the fins over it, so a fin in front can be see-through (def.finAlpha)
  const order = def.finAlpha ? T.filter((q) => V[q[0]][5] === 0).concat(T.filter((q) => V[q[0]][5] !== 0)) : T;
  for (const [a, b, c] of order) {
    const x0 = P[a * 3], y0 = P[a * 3 + 1], x1 = P[b * 3], y1 = P[b * 3 + 1], x2 = P[c * 3], y2 = P[c * 3 + 1];
    const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(den) < 1e-9) continue;
    const mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), mny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), mxy = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    const mat = V[a][5];
    for (let py = mny; py <= mxy; py++) for (let px = mnx; px <= mxx; px++) {
      const qx = px + 0.5, qy = py + 0.5, w0 = ((y1 - y2) * (qx - x2) + (x2 - x1) * (qy - y2)) / den, w1 = ((y2 - y0) * (qx - x2) + (x0 - x2) * (qy - y2)) / den, w2 = 1 - w0 - w1;
      if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
      const z = w0 * P[a * 3 + 2] + w1 * P[b * 3 + 2] + w2 * P[c * 3 + 2], o = py * W + px; if (z <= zb[o]) continue; zb[o] = z;
      let nx = w0 * Nn[a * 3] + w1 * Nn[b * 3] + w2 * Nn[c * 3], ny = w0 * Nn[a * 3 + 1] + w1 * Nn[b * 3 + 1] + w2 * Nn[c * 3 + 1], nz = w0 * Nn[a * 3 + 2] + w1 * Nn[b * 3 + 2] + w2 * Nn[c * 3 + 2];
      if (mat !== 0 && nz < 0) { nx = -nx; ny = -ny; nz = -nz; } // fins are sheets: lit on the side we see
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      const u = w0 * V[a][3] + w1 * V[b][3] + w2 * V[c][3], phi = w0 * V[a][4] + w1 * V[b][4] + w2 * V[c][4], by = w0 * V[a][1] + w1 * V[b][1] + w2 * V[c][1];
      let r, g, bl;
      if (mat === 0) { // the body: countershaded along its own girth (dark above, pale below, a soft line between)
        const prof = def.prof(clamp(u, 0, 1)), mid = (prof.top + prof.bot) / 2 + (prof.bot - prof.top) * (def.csLine ?? 0.05), k = def.csSharp ? sstep(-0.004, 0.008, by - mid) : sstep(-0.02, 0.05, by - mid); // (a sharp line where the species has one)
        r = mix(back[0], belly[0], k); g = mix(back[1], belly[1], k); bl = mix(back[2], belly[2], k);
      } else { r = fin[0]; g = fin[1]; bl = fin[2]; const edge = phi; if (def.finEdge) { const k = sstep(0.55, 1, edge) * 0.35; r = mix(r, 236, k * 0.4); g = mix(g, 230, k * 0.4); bl = mix(bl, 220, k * 0.4); } }
      if (shadeAt) [r, g, bl] = shadeAt(u, phi, by, mat, [r, g, bl], nz);
      // light: a soft wrap from above (the sea's light comes down), a little from the water round, a faint rim
      // half-lambert from above (soft, painterly), light thrown back up from below so a pale belly reads pale, a faint rim
      const hl = (nx * L[0] + ny * L[1] + nz * L[2]) * 0.5 + 0.5, up = Math.max(0, ny) * 0.12, rim = Math.pow(1 - Math.abs(nz), 3) * 0.16;
      const grain = mat === 0 ? 0.96 + 0.08 * vnoise(u * 90, phi * 14) + 0.05 * (vnoise(u * 12, phi * 3) - 0.5) : 0.95 + 0.1 * vnoise(u * 40 + phi * 3, phi * 24);
      const lit = (0.5 + 0.62 * hl * hl + up) * grain;
      const R1 = r * lit + 40 * rim, G1 = g * lit + 52 * rim, B1 = bl * lit + 60 * rim, al = mat !== 0 && def.finAlpha ? def.finAlpha(u, phi, mat) : 1;
      if (al >= 0.999) { col[o * 4] = R1; col[o * 4 + 1] = G1; col[o * 4 + 2] = B1; col[o * 4 + 3] = 1; }
      else { const a0 = col[o * 4 + 3]; if (a0 > 0) { col[o * 4] = mix(col[o * 4], R1, al); col[o * 4 + 1] = mix(col[o * 4 + 1], G1, al); col[o * 4 + 2] = mix(col[o * 4 + 2], B1, al); col[o * 4 + 3] = a0 + (1 - a0) * al; } else { col[o * 4] = R1; col[o * 4 + 1] = G1; col[o * 4 + 2] = B1; col[o * 4 + 3] = al; } }
    }
  }
  // features painted on the surface last: eyes, gill slits (only where that side of the body faces us)
  const out = document.createElement('canvas'); out.width = opts.W; out.height = opts.H; const ox = out.getContext('2d'), id = ox.createImageData(opts.W, opts.H), d = id.data;
  for (let y = 0; y < opts.H; y++) for (let x = 0; x < opts.W; x++) { let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const o = (y * SS + sy) * W + x * SS + sx, q = col[o * 4 + 3]; if (q) { r += col[o * 4] * q; g += col[o * 4 + 1] * q; b += col[o * 4 + 2] * q; a += q; } }
    if (a) { const k = 4 * (y * opts.W + x), n = SS * SS; d[k] = r / a; d[k + 1] = g / a; d[k + 2] = b / a; d[k + 3] = 255 * a / n; } }
  ox.putImageData(id, 0, 0);
  if (def.features) def.features(ox, { proj: (x, y, z, u) => { const w = lat(u ?? x + 0.5), zz = z + (def.swimY ? 0 : w), yy = y + (def.swimY ? w : 0); const X = x * cs + zz * sn, Z = -x * sn + zz * cs; return [opts.W / 2 + X * opts.scale, opts.H / 2 + yy * opts.scale, Z]; }, yaw, scale: opts.scale });
  return out;
}

// ---------- body types ----------
// a smooth profile through [u, value] points (Catmull-Rom style), for tops, bellies and widths
export function curve(pts) { return (u) => { if (u <= pts[0][0]) return pts[0][1]; for (let i = 0; i < pts.length - 1; i++) { const [a, va] = pts[i], [b, vb] = pts[i + 1]; if (u <= b) { const t = (u - a) / (b - a), s = t * t * (3 - 2 * t); return mix(va, vb, s); } } return pts[pts.length - 1][1]; }; }
// a fin sheet: a root along the body from (ux0) to (ux1) at height y (body lengths), rising to a tip; falcate (swept back,
// its trailing edge cut in), seen in its own plane (dir: [dx, dy, dz] the tip's direction from the root's front)
export function finSheet(root0, root1, tip, opts = {}) { const cut = opts.cut ?? 0.35, bulge = opts.bulge ?? 0.12, mat = opts.mat || 1, n = opts.n || 12;
  const L = (k) => { const s = Math.sin(k * Math.PI / 2); return [mix(root0[0], tip[0], k) - bulge * Math.sin(k * Math.PI) * (tip[0] - root0[0]) * 0.6, mix(root0[1], tip[1], s * 0.4 + k * 0.6), mix(root0[2], tip[2], k)]; };
  const R = (k) => { const c = Math.sin(k * Math.PI) * cut; return [mix(root1[0], tip[0], k) - c * (root1[0] - root0[0]) * 0.8, mix(root1[1], tip[1], k), mix(root1[2], tip[2], k)]; };
  return { lead: L, trail: R, mat, n }; }
