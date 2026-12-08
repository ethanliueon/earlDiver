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
export function tunnelOf(PL) { const D = PL.door, xE = D.x - 2 - 14, yE = D.thr + 3; return { xE, yE, xW: xE - TUN.LEN }; }
export const floorY = (T, x) => T.yE + (T.xE - x) * TUN.SL;
const pocketUp = (T, x) => { let up = 0; for (const pc of TUN.POCK) { const d = Math.abs(x - (T.xE - pc)) / (TUN.PW / 2); if (d < 1) up = Math.max(up, TUN.PH * Math.sqrt(1 - d * d) ** 0.8); } return up; };
export const roofY = (T, x) => floorY(T, x) - TUN.HT - pocketUp(T, x);
// (player.js, in place of the ground) held inside the corridor: never through its floor, roof or ends
export function tunnelHold(g, e) {
  const T = g.tunnel; if (!T) return;
  if (e.x > T.xE - 0.4) { e.x = T.xE - 0.4; e.vx = Math.min(0, e.vx); } if (e.x < T.xW + 0.4) { e.x = T.xW + 0.4; e.vx = Math.max(0, e.vx); }
  const f = floorY(T, e.x) - 0.42, r = roofY(T, e.x) + 0.42;
  if (e.y > f) { e.y = f; e.vy = Math.min(0, e.vy); } if (e.y < r) { e.y = r; e.vy = Math.max(0, e.vy); }
}
// the fires: where each burns (its bowl's rim), and how it flickers (two beats and a wander, never a steady glow)
const fireAt = (T, i) => { const x = T.xE - TUN.POCK[i]; return { x, y: floorY(T, x) - TUN.HT - 0.74 }; };
const flick = (t, i) => 0.78 + 0.12 * Math.sin(t * 11.3 + i * 2.1) + 0.1 * Math.sin(t * 6.7 + i) * Math.sin(t * 2.3 + i * 4);
const PICS = {}; const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}` }));
export function drawTunnel(R, ctx, g, S, Sy, ppm, t, veiled) {
  const T = g.tunnel; if (!T) return; const im = pic('tunnel.webp'); if (!im.complete || !im.naturalWidth) return;
  const k = ppm / TUN.PPM, ox = S(T.xW), oy = Sy(T.yE + TUN.LEN * TUN.SL) - TUN.FY * k;
  const sx0 = Math.max(0, Math.floor(-ox / k) - 40), sx1 = Math.min(im.width, Math.ceil((R.W - ox) / k) + 40); if (sx1 <= sx0) return;
  const src = veiled(R, im, 90); /* the corridor's water is close and enclosed: the stone is a metre or two off, never hazed as the open deep is (veiled at its full depth it was dark before any light fell on it) */
  ctx.save(); ctx.transform(k, -TUN.SL * k, 0, k, ox, oy); ctx.drawImage(src, sx0, 0, sx1 - sx0, im.height, sx0, 0, sx1 - sx0, im.height); ctx.restore();
  // the fires' light: warm, low, flickering and wandering a little, so the carving's shadows move
  const LL = R.origLights || (R.origLights = []);
  for (let i = 0; i < TUN.POCK.length; i++) { const F = fireAt(T, i); if (Math.abs(S(F.x) - R.W / 2) > R.W) continue; const fl = flick(t, i);
    const lx = S(F.x + 0.04 * Math.sin(t * 5.1 + i)), ly = Sy(F.y - 0.3 + 0.03 * Math.sin(t * 7.7 + i));   // a light falls off linearly in the map, so a fire is two: a strong near pool and a wide fill on the walls
    LL.push({ x: lx, y: ly, r: 4.5 * ppm * (0.94 + 0.06 * fl), col: [236, 166, 112], a: Math.min(1, 1.05 * fl) }, { x: lx, y: ly + 2.6 * ppm, r: 9 * ppm, col: [214, 150, 108], a: 0.5 * fl }); }
}
// after the dark (render.js, additive): each flame, and the water's surface in its pocket catching the light
export function drawTunnelLiving(ctx, g, S, Sy, ppm, t) {
  const T = g.tunnel; if (!T) return; const W = ctx.canvas.width;
  for (let i = 0; i < TUN.POCK.length; i++) { const F = fireAt(T, i), X = S(F.x), Y = Sy(F.y); if (X < -ppm * 3 || X > W + ppm * 3) continue; const fl = flick(t, i);
    // the water line: the pocket's surface, a thin shimmer across the dome under the ledge
    const wy = Sy(floorY(T, F.x) - TUN.HT - 0.42), half = TUN.PW / 2 * 0.86 * ppm;
    ctx.lineWidth = Math.max(0.6, ppm * 0.02); ctx.beginPath();
    for (let j = 0; j <= 24; j++) { const xx = X - half + (2 * half * j) / 24, yy = wy + Math.sin(j * 1.3 + t * 2.2 + i) * ppm * 0.012; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.strokeStyle = `rgba(232,170,120,${(0.22 * fl).toFixed(3)})`; ctx.stroke();
    // the flame: three tongues from the bowl, tapering to points, each with its own height and lean; a hot core at the root
    for (let n = 0; n < 3; n++) { const ph = t * (9 + n * 2.3) + i * 3 + n * 1.7, hgt = ppm * (0.34 + 0.12 * Math.sin(ph) + 0.06 * Math.sin(ph * 2.7)) * (n === 1 ? 1.25 : 0.85) * fl,
      wd = ppm * (n === 1 ? 0.085 : 0.06), bx = X + (n - 1) * ppm * 0.07, lean = Math.sin(ph * 0.7) * ppm * 0.05;
      const gr = ctx.createLinearGradient(bx, Y, bx + lean, Y - hgt); gr.addColorStop(0, 'rgba(236,206,170,0.9)'); gr.addColorStop(0.35, 'rgba(214,110,52,0.75)'); gr.addColorStop(1, 'rgba(150,46,20,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx - wd, Y); ctx.quadraticCurveTo(bx - wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + lean, Y - hgt); ctx.quadraticCurveTo(bx + wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + wd, Y); ctx.closePath(); ctx.fill(); }
    const cg = ctx.createRadialGradient(X, Y - ppm * 0.05, 0, X, Y - ppm * 0.05, ppm * 0.5); cg.addColorStop(0, `rgba(226,140,80,${(0.18 * fl).toFixed(3)})`); cg.addColorStop(1, 'rgba(226,140,80,0)');
    ctx.fillStyle = cg; ctx.fillRect(X - ppm * 0.5, Y - ppm * 0.55, ppm, ppm); }
}
