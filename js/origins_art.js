// (8.2.1, owner) The story's places, painted once each into a picture and kept (the rule: made in advance). They replace
// the plain shapes of 8.2.0, which failed "made by hand". References: the owner's photographs (a spherical habitat pod on a
// sled with a belt band, a round door with a lever, a bolted porthole and lamps on stalks; a diving bell in its frame with a
// stage hung under it); steel long under water from iNaturalist observation 96570579 (a wreck's hull at 27 m: ochre-green
// turf, orange sponge patches, pale barnacle specks). The game's own palette: worn bone paint over rust, slate steel.
const TAU = Math.PI * 2;
export const ART_PPM = 110; // the pictures' pixels to a metre
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const cache = new Map();
const once = (key, w, h, paint) => { let c = cache.get(key); if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); paint(c.getContext('2d')); cache.set(key, c); } return c; };
const ell = (x, cx, cy, rx, ry, rot = 0, a0 = 0, a1 = TAU) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, a0, a1); };
// an uneven patch: a few overlapping dabs, never one clean circle
const blot = (x, r, cx, cy, s, n = 6) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * s * 0.6; x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, s * (0.35 + r() * 0.5), s * (0.25 + r() * 0.4), r() * 3, 0, TAU); } x.fill(); };
// a bolt head: a dark seat, the head, a speck of light up-left, sometimes rust weeping under it
const bolt = (x, r, px, py, s, weep = 0.3) => {
  if (r() < weep) { const L = s * (3 + r() * 9), g = x.createLinearGradient(0, py, 0, py + L); g.addColorStop(0, 'rgba(112,56,26,0.5)'); g.addColorStop(1, 'rgba(112,56,26,0)'); x.fillStyle = g; x.fillRect(px - s * 0.5, py, s * (0.8 + r() * 0.6), L); }
  x.fillStyle = 'rgba(10,12,12,0.6)'; ell(x, px + s * 0.15, py + s * 0.2, s * 1.15, s * 1.15); x.fill();
  x.fillStyle = '#4a4c44'; ell(x, px, py, s, s); x.fill(); x.fillStyle = 'rgba(214,208,180,0.55)'; ell(x, px - s * 0.3, py - s * 0.35, s * 0.4, s * 0.32); x.fill();
};
// what grows on steel long under water: turf in dabs, a few orange patches, barnacle specks. where(px,py) says how much
const growth = (x, r, box, where, n) => { // n colonies; each a tight crowd of small dabs thinning outwards (the caller clips to the thing they grow on)
  for (let c = 0; c < n; c++) { const px = box[0] + r() * box[2], py = box[1] + r() * box[3], k = where(px, py); if (r() > k) continue;
    const q = r(), S = 5 + r() * 16, m = 14 + (r() * 40 | 0), sponge = q > 0.86, barn = !sponge && q > 0.62;
    for (let i = 0; i < m; i++) { const a = r() * TAU, d = Math.pow(r(), 1.7) * S, ax = px + Math.cos(a) * d * 1.5, ay = py + Math.sin(a) * d * 0.7;
      if (barn) { const z = 0.7 + r() * 1.1; x.fillStyle = `rgba(${186 + r() * 24 | 0},${180 + r() * 20 | 0},${158 + r() * 16 | 0},0.42)`; ell(x, ax, ay, z, z * 0.85); x.fill(); x.fillStyle = 'rgba(36,32,24,0.75)'; ell(x, ax, ay, z * 0.34, z * 0.3); x.fill(); }
      else { x.fillStyle = sponge ? `rgba(${132 + r() * 30 | 0},${72 + r() * 18 | 0},${40 + r() * 12 | 0},${0.35 + r() * 0.3})` : `rgba(${62 + r() * 26 | 0},${70 + r() * 22 | 0},${44 + r() * 14 | 0},${0.3 + r() * 0.35})`; blot(x, r, ax, ay, 1 + r() * 2.4, 3); } } }
};
// dark steel section with a worn top edge and rust in the corners
const beam = (x, r, px, py, w, h, top = '#3a4442', bot = '#161c1c') => {
  const g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, top); g.addColorStop(0.25, '#283030'); g.addColorStop(1, bot); x.fillStyle = g; x.beginPath(); x.roundRect(px, py, w, h, Math.min(w, h) * 0.12); x.fill();
  x.save(); x.clip(); for (let i = 0; i < w * h / 260; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '120,62,30' : '14,18,18'},${0.1 + r() * 0.25})`; blot(x, r, px + r() * w, py + r() * h, 2 + r() * 6, 4); }
  x.fillStyle = 'rgba(196,204,190,0.22)'; x.fillRect(px, py, w, Math.max(1, h * 0.06)); x.restore();
};

// ---- Margaret's hut: a spherical pod in a cradle on two skids. The picture is 6 m by 5.2 m; the sphere's middle is at
// (3 m, 2.3 m), its radius 1.6 m, the skids' feet at 4.45 m. Returned with those so the game can stand it on the sand.
export const HUT = { w: 6, h: 5.2, cx: 3, cy: 2.3, R: 1.6, foot: 4.45, win: [-0.38, -0.5], port: [1.2, -0.12], lampL: [-1.62, -1.38], lampR: [1.66, -1.3] };
export function hutArt() {
  const P = ART_PPM, H = HUT;
  return once('hut', H.w * P, H.h * P, (x) => {
    const r = rng(77), cx = H.cx * P, cy = H.cy * P, R = H.R * P;
    // the cradle and skids (behind the sphere's lower part)
    const fy = H.foot * P, sy = cy + R * 0.8;
    beam(x, r, cx - R * 0.9, fy - P * 0.3, R * 1.8, P * 0.13, '#273030', '#0e1212'); // the far skid, a little higher and shorter
    for (const k of [-0.62, 0.62]) beam(x, r, cx + k * R - P * 0.05, sy - P * 0.1, P * 0.1, fy - sy - P * 0.1, '#222a2a', '#0e1212'); // far posts
    x.strokeStyle = '#1a2222'; x.lineWidth = P * 0.07; x.lineCap = 'butt'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * R * 0.2, fy - P * 0.2); x.lineTo(cx + s * R * 0.78, sy + P * 0.04); x.stroke(); } // braces
    x.strokeStyle = 'rgba(150,164,156,0.22)'; x.lineWidth = P * 0.014; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * R * 0.2 - P * 0.03, fy - P * 0.2); x.lineTo(cx + s * R * 0.78 - P * 0.03, sy + P * 0.04); x.stroke(); }
    for (const k of [-0.86, -0.3, 0.3, 0.86]) beam(x, r, cx + k * R - P * 0.075, sy - P * 0.06, P * 0.15, fy - sy - P * 0.1); // near posts
    beam(x, r, cx - R * 0.98, sy - P * 0.08, R * 1.96, P * 0.17, '#465250', '#1a2020'); // the saddle beam the shell sits in
    beam(x, r, cx - R * 1.12, fy - P * 0.22, R * 2.24, P * 0.22, '#3e4a48', '#121818'); // the near skid
    for (const k of [-0.86, -0.3, 0.3, 0.86]) { bolt(x, r, cx + k * R, sy + P * 0.005, 2.4, 0.6); bolt(x, r, cx + k * R, fy - P * 0.12, 2.4, 0.4); }
    // lamp stalks and the top's fittings, behind the shell
    for (const [lx, ly, s] of [[H.lampL[0], H.lampL[1], -1], [H.lampR[0], H.lampR[1], 1]]) { const ax = cx + lx * P, ay = cy + ly * P, bx = cx + s * R * 0.74, by = cy - R * 0.6;
      x.strokeStyle = '#1e2626'; x.lineWidth = P * 0.07; x.lineCap = 'round'; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * P * 0.22, ay + P * 0.1, ax, ay); x.stroke(); x.strokeStyle = 'rgba(150,160,150,0.3)'; x.lineWidth = P * 0.02; x.stroke();
      x.save(); x.translate(ax, ay); x.rotate(s > 0 ? 0.42 : Math.PI - 0.42); const g = x.createLinearGradient(0, -P * 0.07, 0, P * 0.07); g.addColorStop(0, '#6a7470'); g.addColorStop(0.45, '#3a4442'); g.addColorStop(1, '#141a1a'); x.fillStyle = g;
      x.beginPath(); x.roundRect(-P * 0.15, -P * 0.065, P * 0.26, P * 0.13, P * 0.03); x.fill(); x.fillStyle = '#10100c'; x.fillRect(P * 0.07, -P * 0.08, P * 0.05, P * 0.16); x.fillStyle = 'rgba(120,62,30,0.5)'; x.fillRect(-P * 0.1, -P * 0.065, P * 0.03, P * 0.13);
      x.fillStyle = '#f0e2b4'; ell(x, P * 0.122, 0, P * 0.018, P * 0.06); x.fill(); x.restore(); }
    beam(x, r, cx - P * 0.3, cy - R - P * 0.06, P * 0.6, P * 0.12); x.strokeStyle = '#1c2424'; x.lineWidth = P * 0.035; ell(x, cx, cy - R - P * 0.13, P * 0.07, P * 0.085); x.stroke();
    // the shell: worn bone paint
    x.save(); ell(x, cx, cy, R, R); x.fillStyle = '#a29672'; x.fill(); x.clip();
    for (let i = 0; i < 240; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '196,184,140' : '110,100,70'},${0.05 + r() * 0.09})`; blot(x, r, cx + (r() * 2 - 1) * R, cy + (r() * 2 - 1) * R, 6 + r() * 22, 5); } // the paint is not one colour
    // plate seams: meridians and two parallels, each a dark line with a light lip
    const seam = (draw) => { x.strokeStyle = 'rgba(40,36,24,0.55)'; x.lineWidth = 2.2; draw(0); x.stroke(); x.strokeStyle = 'rgba(232,222,184,0.3)'; x.lineWidth = 1.2; draw(1.8); x.stroke(); };
    for (const k of [-0.86, -0.52, 0.5, 0.84]) seam((o) => ell(x, cx + o * Math.sign(k), cy, Math.abs(k) * R, R, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2));
    for (const [ky, b] of [[-0.62, 0.1], [0.66, 0.12]]) seam((o) => { const hw = Math.sqrt(1 - ky * ky) * R; x.beginPath(); x.moveTo(cx - hw, cy + ky * R + o); x.quadraticCurveTo(cx, cy + ky * R + b * R + o, cx + hw, cy + ky * R + o); });
    // the belt band round the middle, sagging a little as a hoop seen from just above does
    const bandY = (u, off) => cy + off * R + 0.09 * R * (1 - u * u), bw = 0.15;
    x.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; x.lineTo(cx + u * R, bandY(u, -bw)); } for (let i = 40; i >= 0; i--) { const u = -1 + i / 20; x.lineTo(cx + u * R, bandY(u, bw)); } x.closePath();
    x.fillStyle = '#34444a'; x.fill(); x.save(); x.clip(); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${r() < 0.45 ? '118,60,28' : '16,22,24'},${0.12 + r() * 0.25})`; blot(x, r, cx + (r() * 2 - 1) * R, cy + (r() * 2 - 1) * R * 0.3, 3 + r() * 9, 4); } x.restore();
    x.strokeStyle = 'rgba(12,16,16,0.7)'; x.lineWidth = 2; x.stroke(); x.strokeStyle = 'rgba(190,204,200,0.28)'; x.lineWidth = 1.3; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; x.lineTo(cx + u * R, bandY(u, -bw) + 2.2); } x.stroke();
    for (let i = -11; i <= 11; i++) { const a = i / 11 * 1.42, u = Math.sin(a); bolt(x, r, cx + u * R, bandY(u, 0), 2.7 * (0.55 + 0.45 * Math.cos(a)), 0.45); }
    // rust: chips where the paint has let go (along seams and low down), and long weeps under the band
    for (let i = 0; i < 9; i++) { const a = 0.5 + r() * 2.2, d = (0.55 + r() * 0.42) * R, px = cx + Math.cos(a) * d * (r() < 0.5 ? -1 : 1), py = cy + Math.sin(a) * d, s = 9 + r() * 15; // flaked areas, low on the shell
      x.fillStyle = 'rgba(214,204,166,0.5)'; blot(x, r, px - 1, py - 1.5, s * 1.08, 7); x.fillStyle = `rgba(${104 + r() * 24 | 0},${54 + r() * 14 | 0},${28 + r() * 8 | 0},0.9)`; blot(x, r, px, py, s, 7); x.fillStyle = 'rgba(52,28,16,0.6)'; blot(x, r, px + s * 0.1, py + s * 0.15, s * 0.5, 5); }
    for (let i = 0; i < 150; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d; if (r() > 0.2 + 0.8 * Math.max(0, (py - cy) / R + 0.3)) continue; x.fillStyle = `rgba(${96 + r() * 30 | 0},${50 + r() * 16 | 0},${26 + r() * 8 | 0},${0.5 + r() * 0.4})`; blot(x, r, px, py, 0.8 + r() * 2.2, 3); }
    for (let i = 0; i < 26; i++) { const u = r() * 1.8 - 0.9, px = cx + u * R, py = bandY(u, bw), L = R * (0.12 + r() * 0.5), g = x.createLinearGradient(0, py, 0, py + L); g.addColorStop(0, `rgba(116,58,26,${0.25 + r() * 0.35})`); g.addColorStop(1, 'rgba(116,58,26,0)'); x.fillStyle = g; x.fillRect(px, py, 1.5 + r() * 4, L); }
    // the door: a round frame bolted to the shell, the plate set back in it, a small lit glass, the lever, two hinges
    const dx = cx - 0.38 * P, dy = cy + 0.04 * P, rx = 0.74 * P, ry = 0.98 * P;
    for (const hy of [-0.5, 0.5]) { beam(x, r, dx - rx - P * 0.2, dy + hy * ry - P * 0.07, P * 0.3, P * 0.14); bolt(x, r, dx - rx - P * 0.13, dy + hy * ry, 2.4, 0.6); }
    x.fillStyle = 'rgba(0,0,0,0.35)'; ell(x, dx + 3, dy + 5, rx * 1.03, ry * 1.03); x.fill();
    { const g = x.createLinearGradient(dx - rx, dy - ry, dx + rx, dy + ry); g.addColorStop(0, '#516468'); g.addColorStop(0.5, '#34444a'); g.addColorStop(1, '#1c2628'); x.fillStyle = g; ell(x, dx, dy, rx, ry); x.fill(); }
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.1; bolt(x, r, dx + Math.cos(a) * rx * 0.92, dy + Math.sin(a) * ry * 0.93, 2.5, 0.35); }
    { const g = x.createLinearGradient(dx - rx, dy - ry, dx + rx, dy + ry); g.addColorStop(0, '#1a2426'); g.addColorStop(0.45, '#2c3a3e'); g.addColorStop(1, '#3d4e52'); x.fillStyle = g; ell(x, dx, dy, rx * 0.8, ry * 0.82); x.fill(); // set back: lit from the other side
      x.save(); x.clip(); for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '120,62,30' : '10,14,14'},${0.1 + r() * 0.22})`; blot(x, r, dx + (r() * 2 - 1) * rx, dy + (r() * 2 - 1) * ry, 3 + r() * 9, 4); }
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 7; ell(x, dx + 2, dy + 3, rx * 0.8, ry * 0.82); x.stroke(); x.restore(); }
    { const wx = dx + (H.win[0] + 0.38) * P, wy = cy + H.win[1] * P, wr = P * 0.19; x.fillStyle = '#161c1c'; ell(x, wx, wy, wr * 1.42, wr * 1.42); x.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; bolt(x, r, wx + Math.cos(a) * wr * 1.2, wy + Math.sin(a) * wr * 1.2, 1.7, 0); }
      const g = x.createRadialGradient(wx - wr * 0.2, wy - wr * 0.2, 1, wx, wy, wr); g.addColorStop(0, '#f4e0aa'); g.addColorStop(0.7, '#d0a25a'); g.addColorStop(1, '#7a5426'); x.fillStyle = g; ell(x, wx, wy, wr, wr); x.fill();
      x.strokeStyle = 'rgba(255,250,230,0.5)'; x.lineWidth = 1.6; ell(x, wx, wy, wr * 0.78, wr * 0.78, 0, 3.5, 4.6); x.stroke(); }
    { const hx = dx + rx * 0.06, hy = dy + ry * 0.22; x.strokeStyle = '#141a1a'; x.lineWidth = P * 0.085; x.lineCap = 'round'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + rx * 0.5, hy + ry * 0.2); x.stroke();
      x.strokeStyle = '#7e3824'; x.lineWidth = P * 0.055; x.stroke(); x.strokeStyle = 'rgba(214,150,120,0.4)'; x.lineWidth = P * 0.014; x.beginPath(); x.moveTo(hx + 2, hy - 2.5); x.lineTo(hx + rx * 0.5, hy + ry * 0.2 - 3); x.stroke();
      x.fillStyle = '#141a1a'; ell(x, hx, hy, P * 0.085, P * 0.085); x.fill(); x.fillStyle = '#5a6a6a'; ell(x, hx - 1, hy - 1, P * 0.05, P * 0.05); x.fill(); }
    x.strokeStyle = '#141a1a'; x.lineWidth = P * 0.05; x.lineCap = 'round'; x.beginPath(); x.moveTo(dx - rx * 0.5, dy + ry * 1.1); x.lineTo(dx - rx * 0.5, dy + ry * 1.2); x.lineTo(dx + rx * 0.5, dy + ry * 1.2); x.lineTo(dx + rx * 0.5, dy + ry * 1.1); x.stroke(); // the grab bar under it
    // the side porthole: a bolted ring seen edge-on, its glass lit
    { const px = cx + H.port[0] * P, py = cy + H.port[1] * P, prx = P * 0.17, pry = P * 0.3; x.fillStyle = 'rgba(0,0,0,0.35)'; ell(x, px + 2, py + 3, prx * 1.5, pry * 1.36); x.fill(); x.fillStyle = '#263234'; ell(x, px, py, prx * 1.45, pry * 1.32); x.fill();
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; bolt(x, r, px + Math.cos(a) * prx * 1.2, py + Math.sin(a) * pry * 1.14, 1.9, 0.3); }
      const g = x.createRadialGradient(px - prx * 0.2, py - pry * 0.2, 1, px, py, pry); g.addColorStop(0, '#f0dca4'); g.addColorStop(0.6, '#c89a54'); g.addColorStop(1, '#6a4a22'); x.fillStyle = g; ell(x, px, py, prx, pry); x.fill(); }
    // the round of it: light from above and the left, the underside in its own shadow, a little of the sand's light below
    { const g = x.createRadialGradient(cx - R * 0.36, cy - R * 0.5, R * 0.05, cx - R * 0.1, cy - R * 0.1, R * 1.08); g.addColorStop(0, 'rgba(255,250,226,0.3)'); g.addColorStop(0.35, 'rgba(255,250,226,0.04)'); g.addColorStop(0.62, 'rgba(8,14,18,0.14)'); g.addColorStop(1, 'rgba(6,10,14,0.74)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2);
      const b = x.createLinearGradient(0, cy + R * 0.6, 0, cy + R); b.addColorStop(0, 'rgba(120,150,150,0)'); b.addColorStop(1, 'rgba(120,150,150,0.16)'); x.fillStyle = b; x.fillRect(cx - R, cy + R * 0.6, R * 2, R * 0.4); }
    // silt lying on the top, growth where the water is still: the top's shoulders and low on the shell
    { const g = x.createLinearGradient(0, cy - R, 0, cy - R * 0.5); g.addColorStop(0, 'rgba(206,204,182,0.34)'); g.addColorStop(1, 'rgba(206,204,182,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 0.5); }
    growth(x, r, [cx - R, cy - R, R * 2, R * 2], (px, py) => { const v = (py - cy) / R; return v < -0.72 ? 0.7 : v > 0.5 ? 0.35 + (v - 0.5) * 1.3 : Math.abs(v - 0.02) < 0.2 ? 0.12 : 0.02; }, 150);
    x.restore();
    x.strokeStyle = 'rgba(8,12,14,0.5)'; x.lineWidth = 1.5; ell(x, cx, cy, R - 0.5, R - 0.5); x.stroke();
    // the far skid's end and growth on the cradle
    x.save(); x.beginPath(); x.rect(cx - R * 1.12, fy - P * 0.22, R * 2.24, P * 0.22); x.rect(cx - R * 0.98, cy + R * 0.8 - P * 0.08, R * 1.96, P * 0.17); x.clip(); growth(x, r, [cx - R * 1.12, cy + R * 0.7, R * 2.24, fy - cy - R * 0.7], () => 0.8, 40); x.restore();
  });
}

// ---- a wire pot: a rusted rod frame, diamond netting, the funnel mouth in its end. 0.95 m by 0.55 m
export const POT = { w: 0.95, h: 0.55 };
export function potArt() {
  const P = ART_PPM, w = POT.w * P, h = POT.h * P;
  return once('pot', w, h, (x) => { const r = rng(31), p = 4;
    x.fillStyle = 'rgba(10,16,16,0.3)'; x.fillRect(p, p, w - p * 2, h - p * 2);
    x.save(); x.beginPath(); x.rect(p, p, w - p * 2, h - p * 2); x.clip(); x.lineWidth = 1; for (let i = -8; i < 16; i++) { x.strokeStyle = `rgba(${96 + r() * 30 | 0},${88 + r() * 20 | 0},${62 + r() * 14 | 0},${0.5 + r() * 0.3})`; x.beginPath(); x.moveTo(i * 9, p); x.lineTo(i * 9 + h, h - p); x.moveTo(i * 9 + h, p); x.lineTo(i * 9, h - p); x.stroke(); } x.restore();
    const rod = (x0, y0, x1, y1) => { x.strokeStyle = '#2a211a'; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = `rgba(${126 + r() * 20 | 0},${70 + r() * 12 | 0},${38 + r() * 8 | 0},0.9)`; x.lineWidth = 2.6; x.stroke(); x.strokeStyle = 'rgba(214,180,140,0.3)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(x0, y0 - 1); x.lineTo(x1, y1 - 1); x.stroke(); };
    rod(p, p, w - p, p); rod(p, h - p, w - p, h - p); for (const k of [0, 0.34, 0.67, 1]) rod(p + (w - p * 2) * k, p, p + (w - p * 2) * k, h - p);
    x.fillStyle = '#080a0a'; ell(x, w * 0.5, h * 0.52, w * 0.12, h * 0.27); x.fill(); x.strokeStyle = '#7a6a4a'; x.lineWidth = 2; x.stroke(); x.strokeStyle = 'rgba(120,110,80,0.5)'; x.lineWidth = 0.8; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(w * 0.5 + Math.cos(a) * w * 0.12, h * 0.52 + Math.sin(a) * h * 0.27); x.lineTo(w * 0.5 + Math.cos(a) * w * 0.22, h * 0.52 + Math.sin(a) * h * 0.42); x.stroke(); }
    x.save(); x.beginPath(); x.rect(0, 0, w, p * 2.2); x.rect(0, h - p * 2.2, w, p * 2.2); x.clip(); growth(x, r, [0, 0, w, h], () => 0.8, 10); x.restore(); });
}

// ---- Ossie's barge: a rust-red dumb barge with raked ends, 18 m. Tyre fenders on ropes, a timber rubbing strake, dented
// plating between its frames, a weed line and barnacles under the water, a tin shed with a stovepipe, an awning on poles.
// The picture is 20 m by 6 m at 64 px a metre; the waterline is 3.3 m down, the hull's middle at 10 m.
export const OBARGE = { PPM: 64, w: 20, h: 6, wl: 3.3, cx: 10, deck: 0.95 /* the deck above the water */, keel: 1.35 };
export function ossieBargeArt() {
  const B = OBARGE, P = B.PPM;
  return once('obarge', B.w * P, B.h * P, (x) => { const r = rng(1213), wl = B.wl * P, dk = wl - B.deck * P, kl = wl + B.keel * P, x0 = 1 * P, x1 = 19 * P;
    const hull = () => { x.beginPath(); x.moveTo(x0, dk); x.lineTo(x1, dk); x.lineTo(x1 - P * 0.25, wl); x.quadraticCurveTo(x1 - P * 0.6, kl - P * 0.1, x1 - P * 2.1, kl); x.lineTo(x0 + P * 2.1, kl); x.quadraticCurveTo(x0 + P * 0.6, kl - P * 0.1, x0 + P * 0.25, wl); x.closePath(); };
    // on deck, behind the bulwark: the awning on its poles, the tin shed, a winch, crates
    for (const px of [10.5, 15.4]) { x.fillStyle = '#2a2622'; x.fillRect(px * P, dk - P * 2.3, P * 0.07, P * 2.3); }
    x.fillStyle = '#8a7c5e'; x.beginPath(); x.moveTo(10.1 * P, dk - P * 2.32); x.quadraticCurveTo(13 * P, dk - P * 2.1, 15.9 * P, dk - P * 2.38); x.lineTo(15.95 * P, dk - P * 2.22); x.quadraticCurveTo(13 * P, dk - P * 1.94, 10.08 * P, dk - P * 2.18); x.closePath(); x.fill();
    x.save(); x.clip(); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '60,52,38' : '190,176,140'},${0.12 + r() * 0.2})`; blot(x, r, (10.1 + r() * 5.8) * P, dk - P * (2 + r() * 0.4), 3 + r() * 8, 4); } x.restore(); x.strokeStyle = 'rgba(168,156,124,0.7)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(10.1 * P, dk - P * 2.25); x.lineTo(9.5 * P, dk); x.moveTo(15.9 * P, dk - P * 2.3); x.lineTo(16.5 * P, dk); x.stroke();
    { const sx = 3.8 * P, sw = P * 2.6, sh = P * 1.7, g = x.createLinearGradient(0, dk - sh, 0, dk); g.addColorStop(0, '#6a6e68'); g.addColorStop(1, '#3a3e3a'); x.fillStyle = g; x.fillRect(sx, dk - sh, sw, sh);
      for (let i = 0; i < 22; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(220,224,210,0.1)'; x.fillRect(sx + i * sw / 22, dk - sh, sw / 44, sh); } // corrugated
      for (let i = 0; i < 30; i++) { const px = sx + r() * sw, L = P * (0.2 + r() * 0.9), gg = x.createLinearGradient(0, dk - sh, 0, dk - sh + L); gg.addColorStop(0, 'rgba(126,62,28,0.55)'); gg.addColorStop(1, 'rgba(126,62,28,0)'); x.fillStyle = gg; x.fillRect(px, dk - sh, 2 + r() * 5, L); }
      x.fillStyle = '#2c2e2a'; x.beginPath(); x.moveTo(sx - P * 0.12, dk - sh); x.lineTo(sx + sw + P * 0.12, dk - sh - P * 0.22); x.lineTo(sx + sw + P * 0.12, dk - sh - P * 0.1); x.lineTo(sx - P * 0.12, dk - sh + P * 0.1); x.closePath(); x.fill();
      x.fillStyle = '#2a2420'; x.fillRect(sx + P * 0.31, dk - P * 1.26, P * 0.68, P * 1.26); { const g = x.createLinearGradient(sx + P * 0.35, 0, sx + P * 0.95, 0); g.addColorStop(0, '#4a3a2a'); g.addColorStop(1, '#2e241a'); x.fillStyle = g; x.fillRect(sx + P * 0.35, dk - P * 1.2, P * 0.6, P * 1.2); for (let i = 1; i < 5; i++) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(sx + P * 0.35 + i * P * 0.12, dk - P * 1.2, 1.5, P * 1.2); } x.fillStyle = '#8a7a52'; ell(x, sx + P * 0.87, dk - P * 0.6, P * 0.03, P * 0.03); x.fill(); }
      x.fillStyle = '#23211e'; x.fillRect(sx + P * 1.36, dk - P * 1.19, P * 0.7, P * 0.54); { const g = x.createLinearGradient(0, dk - P * 1.15, 0, dk - P * 0.69); g.addColorStop(0, '#b89c5e'); g.addColorStop(1, '#7a6236'); x.fillStyle = g; } x.fillRect(sx + P * 1.4, dk - P * 1.15, P * 0.62, P * 0.46); x.fillStyle = 'rgba(40,34,24,0.35)'; blot(x, r, sx + P * 1.5, dk - P * 0.8, P * 0.12, 5); x.fillStyle = 'rgba(40,36,26,0.8)'; x.fillRect(sx + P * 1.69, dk - P * 1.15, P * 0.035, P * 0.46); x.fillRect(sx + P * 1.4, dk - P * 0.94, P * 0.62, P * 0.03);
      x.fillStyle = '#1e201c'; x.fillRect(sx + sw - P * 0.5, dk - sh - P * 0.95, P * 0.14, P * 0.85); x.fillRect(sx + sw - P * 0.56, dk - sh - P * 1.0, P * 0.26, P * 0.07); }
    for (const [bx, bw, bh, c] of [[7.2, 0.9, 0.62, [92, 74, 50]], [7.95, 0.6, 0.45, [74, 60, 42]], [13.4, 0.9, 0.7, [90, 70, 48]], [16.9, 1.1, 0.5, [62, 70, 64]]]) { const px = bx * P, py = dk - bh * P, w = bw * P, h = bh * P, n = Math.max(3, Math.round(bh / 0.13));
      for (let i = 0; i < n; i++) { const k = 0.82 + r() * 0.3; x.fillStyle = `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`; x.fillRect(px, py + i * h / n, w, h / n - 1); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(px, py + (i + 1) * h / n - 1.5, w, 1.5); for (let q = 0; q < 3; q++) { x.fillStyle = 'rgba(20,14,8,0.25)'; x.fillRect(px + r() * w * 0.8, py + i * h / n + r() * (h / n - 2), w * (0.1 + r() * 0.3), 1); } }
      for (const q of [0.06, 0.94]) { x.fillStyle = `rgb(${c[0] * 0.7 | 0},${c[1] * 0.7 | 0},${c[2] * 0.7 | 0})`; x.fillRect(px + w * q - P * 0.04, py, P * 0.08, h); x.fillStyle = 'rgba(230,214,176,0.14)'; x.fillRect(px + w * q - P * 0.04, py, P * 0.02, h); }
      x.fillStyle = 'rgba(232,216,178,0.2)'; x.fillRect(px, py, w, 2); const g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); x.fillStyle = g; x.fillRect(px, py, w, h); }
    // a pipe rail on stanchions along the working end, a coil of rope on a bollard
    x.strokeStyle = '#23211e'; x.lineWidth = P * 0.045; x.beginPath(); x.moveTo(16.6 * P, dk - P * 0.62); x.lineTo(18.7 * P, dk - P * 0.62); x.moveTo(1.3 * P, dk - P * 0.62); x.lineTo(2.4 * P, dk - P * 0.62); x.stroke(); x.strokeStyle = 'rgba(200,190,170,0.25)'; x.lineWidth = 1; x.beginPath(); x.moveTo(16.6 * P, dk - P * 0.64); x.lineTo(18.7 * P, dk - P * 0.64); x.stroke();
    for (const sx of [16.65, 17.6, 18.6, 1.35, 2.35]) { x.fillStyle = '#23211e'; x.fillRect(sx * P - P * 0.022, dk - P * 0.62, P * 0.045, P * 0.62); }
    x.strokeStyle = '#a89c7c'; x.lineWidth = 2.2; for (let i = 0; i < 4; i++) ell(x, 9.3 * P, dk - P * (0.1 + i * 0.045), P * 0.2, P * 0.05), x.stroke();
    for (const bx of [1.7, 9.3, 18.2]) { x.fillStyle = '#1a1c1a'; x.fillRect(bx * P - P * 0.07, dk - P * 0.36, P * 0.14, P * 0.36); x.fillRect(bx * P - P * 0.13, dk - P * 0.42, P * 0.26, P * 0.1); } // bollards
    // the hull: rust-red plating, dented between its frames
    hull(); { const g = x.createLinearGradient(0, dk, 0, kl); g.addColorStop(0, '#8a4230'); g.addColorStop(0.36, '#6c3024'); g.addColorStop(0.44, '#3a2a22'); g.addColorStop(1, '#161a1a'); x.fillStyle = g; x.fill(); } x.save(); x.clip();
    for (let i = 0; i < 520; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '170,96,60' : '50,22,16'},${0.05 + r() * 0.12})`; blot(x, r, x0 + r() * (x1 - x0), dk + r() * (wl - dk), 4 + r() * 16, 5); }
    for (let i = 1; i < 18; i++) { const fx = x0 + i * P; x.fillStyle = 'rgba(20,8,6,0.3)'; x.fillRect(fx, dk, 2, kl - dk); x.fillStyle = 'rgba(236,180,150,0.12)'; x.fillRect(fx + 2, dk, 1.5, wl - dk); const g = x.createLinearGradient(fx, 0, fx + P, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(fx, dk, P, wl - dk); }
    x.fillStyle = 'rgba(20,8,6,0.3)'; x.fillRect(x0, dk + (wl - dk) * 0.52, x1 - x0, 2); // the plate seam
    for (let i = 0; i < 60; i++) { const px = x0 + r() * (x1 - x0), py = dk + P * 0.16 + r() * P * 0.1, L = P * (0.15 + r() * 0.6), g = x.createLinearGradient(0, py, 0, py + L); g.addColorStop(0, `rgba(60,24,12,${0.3 + r() * 0.35})`); g.addColorStop(1, 'rgba(60,24,12,0)'); x.fillStyle = g; x.fillRect(px, py, 1.5 + r() * 4, L); }
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${176 + r() * 30 | 0},${128 + r() * 24 | 0},${104 + r() * 16 | 0},${0.05 + r() * 0.09})`; blot(x, r, x0 + r() * (x1 - x0), dk + P * 0.3 + r() * (wl - dk - P * 0.4), 2 + r() * 5, 6); } // where the paint has gone chalky
    // draught marks at the bow, worn
    x.fillStyle = 'rgba(226,214,186,0.5)'; x.font = `700 ${P * 0.2}px "Barlow Semi Condensed", sans-serif`; for (let i = 0; i < 3; i++) x.fillText(String(6 - i * 2), x1 - P * 1.1, wl - P * 0.1 - i * P * 0.26);
    // under the water: a weed line, then dark fouled steel
    { const g = x.createLinearGradient(0, wl - P * 0.08, 0, wl + P * 0.5); g.addColorStop(0, 'rgba(60,78,44,0)'); g.addColorStop(0.25, 'rgba(60,78,44,0.85)'); g.addColorStop(1, 'rgba(34,46,36,0.2)'); x.fillStyle = g; x.fillRect(x0, wl - P * 0.08, x1 - x0, P * 0.6); }
    growth(x, r, [x0, wl, x1 - x0, kl - wl], (px, py) => 0.3 + 0.5 * (1 - (py - wl) / (kl - wl)), 120); { const g = x.createLinearGradient(0, wl + P * 0.3, 0, kl); g.addColorStop(0, 'rgba(8,16,20,0)'); g.addColorStop(1, 'rgba(8,16,20,0.6)'); x.fillStyle = g; x.fillRect(x0, wl, x1 - x0, kl - wl); }
    for (let i = 0; i < 90; i++) { const px = x0 + r() * (x1 - x0), L = P * (0.06 + r() * 0.22); x.strokeStyle = `rgba(${52 + r() * 24 | 0},${74 + r() * 24 | 0},${40 + r() * 12 | 0},0.7)`; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, wl + P * 0.02); x.quadraticCurveTo(px + (r() - 0.5) * 6, wl + L * 0.6, px + (r() - 0.5) * 8, wl + L); x.stroke(); } // weed hanging at the waterline
    x.restore();
    // the timber rubbing strake along the sheer, split and bolted; the bulwark's top edge
    { const g = x.createLinearGradient(0, dk - P * 0.04, 0, dk + P * 0.2); g.addColorStop(0, '#7a6244'); g.addColorStop(1, '#3c2e20'); x.fillStyle = g; x.fillRect(x0 - P * 0.06, dk - P * 0.04, x1 - x0 + P * 0.12, P * 0.2); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(20,14,8,0.35)'; x.fillRect(x0 + r() * (x1 - x0), dk + r() * P * 0.14, P * (0.2 + r() * 0.9), 1); } for (let i = 0; i < 19; i++) bolt(x, r, x0 + P * 0.5 + i * P * 0.97, dk + P * 0.07, 2.2, 0.5); }
    // tyre fenders on their ropes
    for (const tx of [3.4, 7.7, 12.6, 16.4]) { const cx = tx * P, cy = dk + P * (0.62 + r() * 0.12), R = P * 0.34; x.strokeStyle = '#b0a688'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - R * 0.3, dk - P * 0.02); x.lineTo(cx - R * 0.12, cy - R * 0.72); x.moveTo(cx + R * 0.3, dk - P * 0.02); x.lineTo(cx + R * 0.12, cy - R * 0.72); x.stroke();
      x.fillStyle = 'rgba(0,0,0,0.35)'; ell(x, cx + 2, cy + 4, R, R); x.fill(); const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.2, cx, cy, R); g.addColorStop(0, '#3c3c3a'); g.addColorStop(1, '#0e0e0e'); x.fillStyle = g; ell(x, cx, cy, R, R); x.fill();
      x.fillStyle = '#5a2a20'; ell(x, cx, cy, R * 0.46, R * 0.46); x.fill(); x.fillStyle = 'rgba(0,0,0,0.4)'; ell(x, cx + 1.5, cy + 2, R * 0.4, R * 0.4); x.fill(); x.strokeStyle = 'rgba(130,130,124,0.3)'; x.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74); x.lineTo(cx + Math.cos(a + 0.1) * R * 0.97, cy + Math.sin(a + 0.1) * R * 0.97); x.stroke(); } }
  });
}

// ---- the Station's landing: a diving bell in its tube frame with the stage hung under it (the owner's photograph).
// Worn white frame paint gone to rust at the joints, the bell's pale green hull inside with its ports, gas bottles strapped
// upright between the tubes, a coiled hose on the side, a lamp low on one corner. 4 m by 6.6 m; the stage's deck is 5.6 m
// down and 3 m wide, the middle at 2 m.
export const BELL = { w: 4, h: 6.6, cx: 2, stage: 5.6, lamp: [1.25, 3.72] };
export function bellArt() {
  const P = ART_PPM, B = BELL;
  return once('bell', B.w * P, B.h * P, (x) => { const r = rng(4409), cx = B.cx * P, top = P * 0.75, bot = P * 3.9, hw = P * 1.3;
    const tube = (x0, y0, x1, y1, w = P * 0.085) => { x.lineCap = 'round'; x.strokeStyle = '#3a3e38'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = '#b4b8a8'; x.lineWidth = w * 0.72; x.stroke(); x.strokeStyle = 'rgba(246,248,236,0.5)'; x.lineWidth = w * 0.2; x.beginPath(); x.moveTo(x0 - w * 0.18, y0 - w * 0.18); x.lineTo(x1 - w * 0.18, y1 - w * 0.18); x.stroke();
      for (let i = 0; i < Math.hypot(x1 - x0, y1 - y0) / 26; i++) { const k = r(); x.fillStyle = `rgba(${118 + r() * 30 | 0},${62 + r() * 14 | 0},${32 + r() * 8 | 0},${0.4 + r() * 0.4})`; blot(x, r, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 1 + r() * 2.6, 3); } };
    // the lifting wire, the far side of the frame
    x.strokeStyle = '#1c2020'; x.lineWidth = P * 0.04; x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, top - P * 0.2); x.stroke();
    for (const k of [-0.5, 0.5]) tube(cx + k * hw, top + P * 0.2, cx + k * hw, bot, P * 0.06);
    // the bell: a pale green cylinder with a domed head, its seams, three ports, the bottom skirt
    { const bw = P * 0.86, y0 = top + P * 0.7, y1 = bot - P * 0.3; const g = x.createLinearGradient(cx - bw, 0, cx + bw, 0); g.addColorStop(0, '#3a4a44'); g.addColorStop(0.3, '#93a698'); g.addColorStop(0.55, '#74887c'); g.addColorStop(1, '#27332f'); x.fillStyle = g;
      x.beginPath(); x.moveTo(cx - bw, y1); x.lineTo(cx - bw, y0); x.quadraticCurveTo(cx - bw, y0 - P * 0.5, cx, y0 - P * 0.56); x.quadraticCurveTo(cx + bw, y0 - P * 0.5, cx + bw, y0); x.lineTo(cx + bw, y1); x.closePath(); x.fill(); x.save(); x.clip();
      for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(${r() < 0.4 ? '116,60,30' : r() < 0.5 ? '200,212,196' : '20,30,28'},${0.03 + r() * 0.08})`; blot(x, r, cx + (r() * 2 - 1) * bw, y0 - P * 0.5 + r() * (y1 - y0 + P * 0.5), 2 + r() * 6, 5); }
      for (const sy of [y0 + P * 0.05, y0 + P * 1.2]) { x.fillStyle = 'rgba(14,22,20,0.5)'; x.fillRect(cx - bw, sy, bw * 2, 2.2); x.fillStyle = 'rgba(226,236,220,0.2)'; x.fillRect(cx - bw, sy + 2.2, bw * 2, 1.2); for (let i = -6; i <= 6; i++) bolt(x, r, cx + Math.sin(i / 6 * 1.4) * bw, sy - 4, 1.8 * (0.5 + 0.5 * Math.cos(i / 6 * 1.4)), 0.4); }
      for (const [px, py, s] of [[-0.42, 0.5, 1], [0.3, 0.62, 0.8], [-0.05, 1.7, 0.9]]) { const ax = cx + px * P, ay = y0 + py * P, R = P * 0.15 * s; x.fillStyle = '#1c2624'; ell(x, ax, ay, R * 1.5, R * 1.5); x.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; bolt(x, r, ax + Math.cos(a) * R * 1.25, ay + Math.sin(a) * R * 1.25, 1.5, 0.2); }
        const g2 = x.createRadialGradient(ax - R * 0.2, ay - R * 0.2, 1, ax, ay, R); g2.addColorStop(0, '#e6f0d2'); g2.addColorStop(0.7, '#9cb88e'); g2.addColorStop(1, '#3a5440'); x.fillStyle = g2; ell(x, ax, ay, R, R); x.fill(); }
      x.fillStyle = '#18201e'; x.fillRect(cx - bw, y1 - P * 0.14, bw * 2, P * 0.14); growth(x, r, [cx - bw, y0 - P * 0.5, bw * 2, P * 0.5], () => 0.6, 16); x.restore(); }
    // gas bottles strapped upright at each side, a hose coiled on the frame
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const bx = cx + k * (P * 0.98 + i * P * 0.16), by = top + P * 0.95, bh = P * 1.7, bw = P * 0.15, g = x.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); g.addColorStop(0, '#2a3230'); g.addColorStop(0.4, i ? '#8e9a8c' : '#7a5a34'); g.addColorStop(1, '#1a2020'); x.fillStyle = g; x.beginPath(); x.roundRect(bx - bw / 2, by, bw, bh, bw / 2); x.fill(); x.fillStyle = '#141a18'; x.fillRect(bx - bw * 0.2, by - P * 0.07, bw * 0.4, P * 0.09); }
    for (const k of [-1, 1]) for (const sy of [1.25, 2.3]) { x.fillStyle = '#1a201e'; x.fillRect(cx + k * P * 1.06 - P * 0.2, top + sy * P, P * 0.4, P * 0.05); }
    x.strokeStyle = '#161a16'; x.lineWidth = P * 0.05; for (let i = 0; i < 5; i++) { ell(x, cx + hw * 0.98, top + P * 2.25, P * (0.2 + i * 0.022), P * (0.4 + i * 0.03)); x.stroke(); } x.strokeStyle = 'rgba(120,128,112,0.35)'; x.lineWidth = 1; ell(x, cx + hw * 0.98 - 2, top + P * 2.25, P * 0.26, P * 0.48, 0, 2.6, 4.2); x.stroke();
    // the near frame: four uprights, three rings, the head's struts up to the lifting eye
    for (const ry of [top + P * 0.2, top + P * 1.7, bot]) tube(cx - hw, ry, cx + hw, ry);
    for (const k of [-1, -0.22, 0.34, 1]) tube(cx + k * hw, top + P * 0.2, cx + k * hw, bot);
    for (const k of [-1, -0.22, 0.34, 1]) tube(cx + k * hw, top + P * 0.2, cx + k * P * 0.2, top - P * 0.22, P * 0.06);
    x.fillStyle = '#2a2e2a'; x.beginPath(); x.roundRect(cx - P * 0.26, top - P * 0.32, P * 0.52, P * 0.14, 3); x.fill(); x.strokeStyle = '#2a2e2a'; x.lineWidth = P * 0.05; ell(x, cx, top - P * 0.42, P * 0.09, P * 0.11); x.stroke();
    for (const ry of [top + P * 0.2, top + P * 1.7, bot]) for (const k of [-1, -0.22, 0.34, 1]) bolt(x, r, cx + k * hw, ry, 3, 0.7);
    // the lamp low on the corner
    { const lx = B.lamp[0] * P, ly = B.lamp[1] * P; x.fillStyle = '#1a201e'; x.beginPath(); x.roundRect(lx - P * 0.1, ly - P * 0.08, P * 0.2, P * 0.16, 3); x.fill(); const g = x.createRadialGradient(lx, ly, 1, lx, ly, P * 0.07); g.addColorStop(0, '#f4fff0'); g.addColorStop(1, '#8ed4b8'); x.fillStyle = g; ell(x, lx, ly, P * 0.06, P * 0.06); x.fill(); }
    // the stage hung under it on four wires: a tray of grating with a kick rail, a clump weight under its middle
    const sy = B.stage * P, sw = P * 1.5; x.strokeStyle = '#20241f'; x.lineWidth = P * 0.028; for (const k of [-1, -0.3, 0.4, 1]) { x.beginPath(); x.moveTo(cx + k * hw, bot); x.lineTo(cx + k * sw * 0.94, sy - P * 0.24); x.stroke(); }
    x.fillStyle = '#141a18'; x.beginPath(); x.moveTo(cx - sw, sy); x.lineTo(cx + sw, sy); x.lineTo(cx + sw * 0.86, sy + P * 0.26); x.lineTo(cx - sw * 0.86, sy + P * 0.26); x.closePath(); x.fill();
    { const g = x.createLinearGradient(0, sy - P * 0.02, 0, sy + P * 0.1); g.addColorStop(0, '#9aa094'); g.addColorStop(1, '#4a5048'); x.fillStyle = g; x.fillRect(cx - sw, sy - P * 0.03, sw * 2, P * 0.1); x.fillStyle = 'rgba(12,16,14,0.55)'; for (let i = 0; i < 44; i++) x.fillRect(cx - sw + i * sw * 2 / 44 + 1, sy - P * 0.02, 2, P * 0.07); }
    tube(cx - sw, sy - P * 0.24, cx + sw, sy - P * 0.24, P * 0.05); for (const k of [-1, -0.33, 0.33, 1]) tube(cx + k * sw, sy - P * 0.24, cx + k * sw, sy, P * 0.05);
    x.fillStyle = '#6c6238'; x.beginPath(); x.roundRect(cx - sw - P * 0.06, sy - P * 0.02, P * 0.2, P * 0.3, 4); x.fill(); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(cx - sw - P * 0.06, sy + P * 0.12, P * 0.2, P * 0.16); // a worn fender on its corner
    x.strokeStyle = '#20241f'; x.lineWidth = P * 0.03; x.beginPath(); x.moveTo(cx, sy + P * 0.26); x.lineTo(cx, sy + P * 0.6); x.stroke(); beam(x, r, cx - P * 0.3, sy + P * 0.58, P * 0.6, P * 0.34);
    x.save(); x.beginPath(); x.rect(cx - sw, sy - P * 0.04, sw * 2, P * 0.3); x.clip(); growth(x, r, [cx - sw, sy - P * 0.04, sw * 2, P * 0.3], () => 0.7, 14); x.restore();
  });
}
