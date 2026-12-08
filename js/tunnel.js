// (9.15.3, owner; docs/PLAN_TUNNEL.md step 8) The tunnel behind the doorway. The world's ground is one height a metre and
// can hold no roof, so the tunnel is a corridor of its own laid inside the seamount's rock under Dave's Haul (14 m in from
// the cliff, 110 m long, 5 m high, falling gently to the west), where the world's own rock fills the screen round it: the
// world draws as always (his body, his lamp, the light map, the dark, the snow), the corridor's picture is laid over the
// rock before he is drawn (tools/bake_tunnel.py, sheared so the signs stand upright while the registers follow the
// slope, as in a descending tomb corridor), and while g.tunnel is set he is held between its floor and its roof instead of
// meeting the ground (player.js). Its five air pockets each hold an old fire that never goes out: a live flame in a stone
// bowl (drawn after the dark, as all light is), its light in the light map flickering so the shadows move on the walls,
// and the water's surface a thin live line under it. The ends are fades: east to the doorway, west to the temple.
export const TUN = { LEN: 110, HT: 5, POCK: [16, 36, 58, 80, 98], PW: 3.4, PH: 1.8, SL: 0.15, PPM: 40, FY: 292 };
export function tunnelOf(PL) { const D = PL.door, xE = D.x - 2 - 14, yE = D.thr + 3; return { kind: 'tunnel', xE, yE, xW: xE - TUN.LEN }; }
// (9.15.4) the inner hall of Sunken Sand, a room of its own in the rock behind the west wall at 1,560 m (as the tunnel is):
// 34 m long, 12 m high, two domes in its roof with old fires; papyrus columns and the Osiris colossi as pillars stand
// before its carved far wall (tools/bake_sunken.py hall.webp, column.png; tools/bake_statue_osiris.py)
export const HALL = { LEN: 34, HT: 12, DOMES: [11, 23], DW: 4.6, DH: 2.2, PPM: 40, FY: 588, COLS: [11.8, 22.2], OSIRIS: [6.5, 17, 27.5] };
export function hallOf(PL) { const T = PL.temple, xW = T.wall + 4; return { kind: 'hall', xW, xE: xW + HALL.LEN, yF: T.yS }; }
export const floorY = (T, x) => (T.kind === 'hall' ? T.yF : T.yE + (T.xE - x) * TUN.SL);
const pocketUp = (T, x) => { let up = 0; if (T.kind === 'hall') { for (const dc of HALL.DOMES) { const d = Math.abs(x - (T.xW + dc)) / (HALL.DW / 2); if (d < 1) up = Math.max(up, HALL.DH * Math.sqrt(1 - d * d) ** 0.8); } return up; }
  for (const pc of TUN.POCK) { const d = Math.abs(x - (T.xE - pc)) / (TUN.PW / 2); if (d < 1) up = Math.max(up, TUN.PH * Math.sqrt(1 - d * d) ** 0.8); } return up; };
export const roofY = (T, x) => floorY(T, x) - (T.kind === 'hall' ? HALL.HT : TUN.HT) - pocketUp(T, x);
// (player.js, in place of the ground) held inside the corridor: never through its floor, roof or ends
export function tunnelHold(g, e) {
  const T = g.tunnel; if (!T) return;
  if (e.x > T.xE - 0.4) { e.x = T.xE - 0.4; e.vx = Math.min(0, e.vx); } if (e.x < T.xW + 0.4) { e.x = T.xW + 0.4; e.vx = Math.max(0, e.vx); }
  const f = floorY(T, e.x) - 0.42, r = roofY(T, e.x) + 0.42;
  if (e.y > f) { e.y = f; e.vy = Math.min(0, e.vy); } if (e.y < r) { e.y = r; e.vy = Math.max(0, e.vy); }
}
// the fires: where each burns (its bowl's rim), and how it flickers (two beats and a wander, never a steady glow)
// (9.15.5, owner: "it should be lit up like an ancient Egypt pyramid still") the hall's fires: its two roof domes and four
// tall stone fire-stands between the pillars (tools/bake_sunken.py brazier.png); the temple's fires burn whether or not
// there is air, as its fires never go out. The tunnel's five burn in their air pockets.
const STANDS = [9.1, 14.4, 19.6, 24.9];
const FIRES = (T) => (T.kind === 'hall' ? HALL.DOMES.map((dc) => { const x = T.xW + dc; return { x, y: T.yF - HALL.HT - 0.84, wy: T.yF - HALL.HT - 0.45, half: HALL.DW / 2 * 0.86, big: 1.5 }; })
    .concat(STANDS.map((u) => ({ x: T.xW + u, y: T.yF - 1.88, big: 2.0, stand: 1 })))
  : TUN.POCK.map((pc) => { const x = T.xE - pc; return { x, y: floorY(T, x) - TUN.HT - 0.74, wy: floorY(T, x) - TUN.HT - 0.42, half: TUN.PW / 2 * 0.86, big: 1 }; })
    .concat(TSTANDS.map((s) => { const x = T.xE - s; return { x, y: floorY(T, x) - 1.88, big: 2.0, stand: 1 }; })));
// (9.15.5, owner) the tunnel lit as the temple is: a fire-stand on its floor midway between each pair of air pockets
const TSTANDS = [6, 26, 47, 69, 89, 104];
// the temple's front: six fire-stands along its terrace, by the gateway, between the colossi and at the ends (1.3 times the hall's)
const FFIRES = (T) => [-14.2, -7.9, -2.6, 2.6, 7.9, 14.2].map((dx) => ({ x: T.xg + dx, y: T.yS - 1.88 * 1.3, big: 2.4, stand: 1.3 }));
// a fire's light in the map: a strong near pool and a wide fill (a light falls off linearly there)
function fireLight(LL, F, S, Sy, ppm, t, i) { const fl = flick(t, i), lx = S(F.x + 0.04 * Math.sin(t * 5.1 + i)), ly = Sy(F.y - 0.3 + 0.03 * Math.sin(t * 7.7 + i));
  LL.push({ x: lx, y: ly, r: 4.5 * F.big * ppm * (0.94 + 0.06 * fl), col: [236, 166, 112], a: Math.min(1, 1.05 * fl) }, { x: lx, y: ly + (F.stand ? 0.6 : 2.6) * F.big * ppm, r: 9 * F.big * ppm, col: [214, 150, 108], a: 0.5 * fl }); }
// a flame: three tongues from the bowl, tapering to points, each with its own height and lean; a hot core at the root
function drawFlame(ctx, X, Y, B, t, i, ppm, fl) {
  for (let n = 0; n < 3; n++) { const ph = t * (9 + n * 2.3) + i * 3 + n * 1.7, hgt = B * ppm * (0.34 + 0.12 * Math.sin(ph) + 0.06 * Math.sin(ph * 2.7)) * (n === 1 ? 1.25 : 0.85) * fl,
    wd = B * ppm * (n === 1 ? 0.085 : 0.06), bx = X + (n - 1) * ppm * 0.07 * B, lean = Math.sin(ph * 0.7) * ppm * 0.05 * B;
    const gr = ctx.createLinearGradient(bx, Y, bx + lean, Y - hgt); gr.addColorStop(0, 'rgba(236,206,170,0.9)'); gr.addColorStop(0.35, 'rgba(214,110,52,0.75)'); gr.addColorStop(1, 'rgba(150,46,20,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx - wd, Y); ctx.quadraticCurveTo(bx - wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + lean, Y - hgt); ctx.quadraticCurveTo(bx + wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + wd, Y); ctx.closePath(); ctx.fill(); }
  const cg = ctx.createRadialGradient(X, Y - ppm * 0.05, 0, X, Y - ppm * 0.05, ppm * 0.5 * Math.sqrt(B)); cg.addColorStop(0, `rgba(226,140,80,${(0.18 * fl).toFixed(3)})`); cg.addColorStop(1, 'rgba(226,140,80,0)');
  ctx.fillStyle = cg; ctx.fillRect(X - ppm, Y - ppm, ppm * 2, ppm * 2);
}
const flick = (t, i) => 0.78 + 0.12 * Math.sin(t * 11.3 + i * 2.1) + 0.1 * Math.sin(t * 6.7 + i) * Math.sin(t * 2.3 + i * 4);
const PICS = {}; const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}` }));
export function drawTunnel(R, ctx, g, S, Sy, ppm, t, veiled) {
  const T = g.tunnel; if (!T) return; const hall = T.kind === 'hall', im = pic(hall ? 'hall.webp' : 'tunnel.webp'); if (!im.complete || !im.naturalWidth) return;
  const k = ppm / (hall ? HALL.PPM : TUN.PPM), ox = S(T.xW), oy = hall ? Sy(T.yF) - HALL.FY * k : Sy(T.yE + TUN.LEN * TUN.SL) - TUN.FY * k;
  const sx0 = Math.max(0, Math.floor(-ox / k) - 40), sx1 = Math.min(im.width, Math.ceil((R.W - ox) / k) + 40); if (sx1 <= sx0) return;
  const src = im; /* (9.15.5, owner: "lit up like an ancient Egypt pyramid") the temple and its tunnel are seen lit, never through the deep's veil; */ /* the corridor's water is close and enclosed: the stone is a metre or two off, never hazed as the open deep is (veiled at its full depth it was dark before any light fell on it) */
  ctx.save(); ctx.transform(k, hall ? 0 : -TUN.SL * k, 0, k, ox, oy); ctx.drawImage(src, sx0, 0, sx1 - sx0, im.height, sx0, 0, sx1 - sx0, im.height); ctx.restore();
  if (hall) drawHallPieces(R, ctx, T, S, Sy, ppm, t, veiled);
  else for (const s0 of TSTANDS) { const x = T.xE - s0; drawStands(R, ctx, [x], floorY(T, x), 1, S, Sy, ppm); }
  // the fires' light: warm, low, flickering and wandering a little, so the carving's shadows move
  const LL = R.origLights || (R.origLights = []);
  const FS = FIRES(T); for (let i = 0; i < FS.length; i++) { const F = FS[i]; if (Math.abs(S(F.x) - R.W / 2) > R.W) continue; fireLight(LL, F, S, Sy, ppm, t, i); }
  if (hall) for (const u of [8, 17, 26]) LL.push({ x: S(T.xW + u), y: Sy(T.yF - 5), r: 13 * ppm, col: [222, 160, 112], a: 0.42 });
  else for (let s0 = 5; s0 < TUN.LEN; s0 += 10) { const x = T.xE - s0; if (Math.abs(S(x) - R.W / 2) < R.W) LL.push({ x: S(x), y: Sy(floorY(T, x) - 2.5), r: 9 * ppm, col: [222, 160, 112], a: 0.36 }); }   // (9.15.5) the hall's warm air: lit as a temple is, never the deep's dark
}
// after the dark (render.js, additive): each flame, and the water's surface in its pocket catching the light
export function drawTunnelLiving(ctx, g, S, Sy, ppm, t) {
  const T = g.tunnel; if (!T) return; const W = ctx.canvas.width;
  const FS = FIRES(T); for (let i = 0; i < FS.length; i++) { const F = FS[i], X = S(F.x), Y = Sy(F.y), B = F.big; if (X < -ppm * 3 || X > W + ppm * 3) continue; const fl = flick(t, i);
    if (F.wy != null) { // the water line: the pocket's surface, a thin shimmer across the dome under the ledge
      const wy = Sy(F.wy), half = F.half * ppm; ctx.lineWidth = Math.max(0.6, ppm * 0.02); ctx.beginPath();
      for (let j = 0; j <= 24; j++) { const xx = X - half + (2 * half * j) / 24, yy = wy + Math.sin(j * 1.3 + t * 2.2 + i) * ppm * 0.012; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.strokeStyle = `rgba(232,170,120,${(0.22 * fl).toFixed(3)})`; ctx.stroke(); }
    drawFlame(ctx, X, Y, B, t, i, ppm, fl); }
}

// (9.15.4) the hall's pillars before its far wall (two papyrus columns, three Osiris colossi as Osiride pillars, each bedded
// in the silt), and the red mist low in the middle where something fed: long thin drifts of dark red, seen only where a
// light falls on them (drawn before the dark, as everything lit is)
function drawHallPieces(R, ctx, T, S, Sy, ppm, t, veiled) {
  const col = pic('column.png'), osi = pic('osiris.png');
  if (col.complete && col.naturalWidth) { const k = ppm / 48, w = col.width * k, h = col.height * k, src = col; /* (9.15.5) the temple is seen lit, never through the deep's veil */
    for (const u of HALL.COLS) { const X = S(T.xW + u); if (X + w < 0 || X - w > R.W) continue; ctx.drawImage(src, X - w / 2, Sy(T.yF) + 0.3 * 48 * k - h, w, h); } }
  if (osi.complete && osi.naturalWidth) { const k = ppm / 96, w = osi.width * k, h = osi.height * k;
    for (const u of HALL.OSIRIS) { const X = S(T.xW + u); if (X + w < 0 || X - w > R.W) continue; osiris(ctx, osi, X, Sy(T.yF + 0.05), k); } }
  drawStands(R, ctx, STANDS.map((u) => T.xW + u), T.yF, 1, S, Sy, ppm);
  ctx.save(); for (let i = 0; i < 7; i++) { const cx = T.xW + 14 + i * 1.1 + Math.sin(t * 0.07 + i * 1.7) * 1.6, cy = T.yF - 0.8 - (i % 3) * 0.7 - Math.sin(t * 0.05 + i) * 0.3, X = S(cx), Y = Sy(cy), rx = ppm * (2.2 + (i % 3) * 0.6), ry = ppm * (0.16 + (i % 2) * 0.1);
    const gr = ctx.createRadialGradient(X, Y, 0, X, Y, rx); gr.addColorStop(0, 'rgba(118,22,18,0.3)'); gr.addColorStop(0.6, 'rgba(96,16,14,0.14)'); gr.addColorStop(1, 'rgba(80,12,10,0)');
    ctx.save(); ctx.translate(X, Y); ctx.scale(1, ry / rx); ctx.translate(-X, -Y); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X, Y, rx, 0, 6.2832); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// (9.15.4) Sunken Sand's front in the open water at the west wall: the pylon on its terrace, seen face on (as the doorway
// below the Haul), and four Osiris colossi standing before its towers; drawn with the world, lit by the light map
const FAC = { PPM: 24, SX: 432, SY: 576 };
export function drawFacade(R, ctx, g, S, Sy, ppm, veiled, T) {
  if (!T || !T.xg) return; const im = pic('facade.webp'), osi = pic('osiris.png'); const X = S(T.xg), Y = Sy(T.yS);
  if (X + 25 * ppm < 0 || X - 25 * ppm > R.W || Y + 10 * ppm < 0 || Y - 26 * ppm > R.H) return;
  if (im.complete && im.naturalWidth) { const k = ppm / FAC.PPM; ctx.drawImage(im, X - FAC.SX * k, Y - FAC.SY * k, im.width * k, im.height * k); }
  if (osi.complete && osi.naturalWidth) { const k = ppm / 96 * 1.5; for (const dx of [-11.2, -4.6, 4.6, 11.2]) osiris(ctx, osi, S(T.xg + dx), Sy(T.yS + 0.05), k); }
  const t = g.time || 0; drawStands(R, ctx, FFIRES(T).map((F) => F.x), T.yS, 1.3, S, Sy, ppm);
  // (9.15.5, owner: lit like an ancient temple) its fires light its front warm, washed up the towers; the guardian's blue
  // stays in the carving as a faint second light
  const LL = R.origLights || (R.origLights = []);
  FFIRES(T).forEach((F, i) => fireLight(LL, F, S, Sy, ppm, t, i + 7));
  for (const [dx, dy, r, a] of [[-7.6, -7, 16, 0.5], [7.6, -7, 16, 0.5], [0, -9, 12, 0.4], [-7.6, -16, 11, 0.36], [7.6, -16, 11, 0.36]]) LL.push({ x: S(T.xg + dx), y: Sy(T.yS + dy), r: r * ppm, col: [222, 160, 112], a });
  for (const [dx, dy, r] of [[-7.0, -8, 11], [7.0, -8, 11]]) LL.push({ x: S(T.xg + dx), y: Sy(T.yS + dy), r: r * ppm, col: [120, 176, 255], a: 0.12 + 0.03 * Math.sin(t * 0.7 + dx) });
}
// the fire-stands, each bedded in the silt (scale 1 is 1.95 m)
function drawStands(R, ctx, xs, yF, sc, S, Sy, ppm) { const im = pic('brazier.png'); if (!im.complete || !im.naturalWidth) return;
  const k = ppm / 64 * sc, w = im.width * k, h = im.height * k, src = im;
  for (const x of xs) { const X = S(x); if (X + w < 0 || X - w > R.W) continue; ctx.drawImage(src, X - w / 2, Sy(yF + 0.06 * sc) - h, w, h); } }
// (9.15.4) after the dark: the guardian's living light lying in the façade's carved signs (tools/bake_sunken.py writes where),
// pinpricks dark most of the time, winking, a slow run up the towers now and then; never a glow or a line
let FPTS = null; function facadePts() { if (FPTS === null) { FPTS = []; fetch('assets/temple/facade_pts.json').then((r) => r.json()).then((a) => { FPTS = a; }).catch(() => {}); } return FPTS; }
export function drawFacadeLiving(ctx, g, S, Sy, ppm, t, T) {
  if (!T || !T.xg || g.tunnel) return; const X = S(T.xg); if (X + 25 * ppm < 0 || X - 25 * ppm > ctx.canvas.width) return;
  FFIRES(T).forEach((F, i) => drawFlame(ctx, S(F.x), Sy(F.y), F.big, t, i + 7, ppm, flick(t, i + 7)));
  const pts = facadePts(), run = (t * 0.25) % 5; let n = 0;
  for (const [dx, dy] of pts) { n++; const ph = n * 2.399, wink = Math.max(0, Math.sin(t * (0.5 + (n % 7) * 0.13) + ph)) ** 30, rk = Math.exp(-(((-dy / 22) * 3 - run * 1.4) ** 2) * 5) * (run < 2.4 ? 1 : 0);
    const b = Math.min(1, 0.1 + 0.9 * wink + 0.8 * rk); if (b < 0.08) continue; const px = S(T.xg + dx), py = Sy(T.yS + dy), rr = Math.max(0.6, ppm * 0.03) * (0.7 + 0.4 * b);
    if (b > 0.3) { ctx.fillStyle = `rgba(120,176,255,${(0.1 * b).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, rr * 3, 0, 6.2832); ctx.fill(); }
    ctx.fillStyle = b > 0.35 ? `rgba(214,232,255,${(0.85 * b).toFixed(3)})` : `rgba(120,176,255,${(1.5 * b).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, rr, 0, 6.2832); ctx.fill(); }
}

// (9.15.5) an Osiris colossus standing sunk past the sand drift baked at its foot (its last 62 px), so in the temple's
// firelight no pale drift shows as puffs round its shins; its foot at Y
function osiris(ctx, im, X, Y, k) { const cut = 62, hs = im.height - cut; ctx.drawImage(im, 0, 0, im.width, hs, X - im.width * k / 2, Y - hs * k, im.width * k, hs * k); }
