// (9.15.3, owner; docs/PLAN_TUNNEL.md step 8) The tunnel behind the doorway. The world's ground is one height a metre and
// can hold no roof, so the tunnel is a passage of its own laid inside the seamount's rock under Dave's Haul, starting 14 m
// in from the cliff, where the world draws as always (his body, his lamp, the light map, the dark, the snow) and the
// passage's picture is laid over the rock before he is drawn. (9.16.0, owner: "just a rectangle, it's just slanted, the
// rock around it is just a flat texture... the things above the light is just a black shadow"; "the best work you can
// try") It is a cutaway of a rock-cut tomb passage (tools/bake_tunnel.py): stairs down from the door, a sloping gallery,
// a doorway, a tall chamber, a stretch where the roof fell, a well shaft 11 m deep, a lower corridor; the seamount's rock
// in section round it, fading into a dark fill so the world's ground never shows. Its shape (floor and roof every 0.25 m,
// the fires, the stands) comes from the bake's assets/temple/tunnel.json, so the picture and the swimming agree; while
// g.tunnel is set he is held inside it, and a step he cannot clear (the shaft's walls, a lintel) stops him as a wall.
// Its fires burn in the roof's air pockets, on stands and in a niche of the shaft: a live flame, a warm pool of light
// that fades to white, in cool stone. The ends are fades: east to the doorway, west to the hall.
import { layerView } from './view.js';
export const TUN = { LEN: 110 };
let SHAPE = null,
  HALLPIC = null;
if (typeof fetch !== 'undefined') {
  fetch('assets/temple/tunnel.json')
    .then((r) => r.json())
    .then((j) => {
      SHAPE = j;
    })
    .catch(() => {});
  fetch('assets/temple/hall.json')
    .then((r) => r.json())
    .then((j) => {
      HALLPIC = j;
    })
    .catch(() => {});
}
export function tunnelOf(PL) {
  const D = PL.door,
    xE = D.x - 2 - 14,
    yE = D.thr + 3;
  return { kind: 'tunnel', xE, yE, xW: xE - TUN.LEN };
}
const prof = (arr, sv) => {
  const i = Math.max(0, Math.min(arr.length - 1, sv / SHAPE.step)),
    i0 = Math.floor(i),
    f = i - i0;
  return arr[i0] * (1 - f) + arr[Math.min(arr.length - 1, i0 + 1)] * f;
};
// (9.15.4) the inner hall of Sunken Sand, a room of its own in the rock behind the west wall at 1,560 m (as the tunnel is):
// 34 m long, 12 m high, two domes in its roof with old fires; papyrus columns and the Osiris colossi as pillars stand
// before its carved far wall (tools/bake_sunken.py hall.webp, column.png; tools/bake_statue_osiris.py)
export const HALL = { LEN: 34, HT: 12, DOMES: [11, 23], DW: 4.6, DH: 2.2, PPM: 40, FY: 588, COLS: [11.8, 22.2], OSIRIS: [6.5, 17, 27.5] };
export function hallOf(PL) {
  const T = PL.temple,
    xW = T.wall + 4;
  return { kind: 'hall', xW, xE: xW + HALL.LEN, yF: T.yS };
}
export const floorY = (T, x) => (T.kind === 'hall' ? T.yF : T.yE + (SHAPE ? prof(SHAPE.floor, T.xE - x) : 0));
const pocketUp = (T, x) => {
  let up = 0;
  if (T.kind === 'hall') {
    for (const dc of HALL.DOMES) {
      const d = Math.abs(x - (T.xW + dc)) / (HALL.DW / 2);
      if (d < 1) up = Math.max(up, HALL.DH * Math.sqrt(1 - d * d) ** 0.8);
    }
    return up;
  }
  return up;
};
export const roofY = (T, x) => (T.kind === 'hall' ? T.yF - HALL.HT - pocketUp(T, x) : T.yE + (SHAPE ? prof(SHAPE.roof, T.xE - x) : -5));
// (player.js, in place of the ground) held inside the passage: never through its floor, roof or ends, and a step he
// cannot clear by half a metre (a lintel, the shaft's walls) stops him where he is, as a wall would
export function tunnelHold(g, e) {
  const T = g.tunnel;
  if (!T) return;
  const rr = 0.42,
    px = e._tpx;
  if (e.x > T.xE - 0.4) {
    e.x = T.xE - 0.4;
    e.vx = Math.min(0, e.vx);
  }
  if (e.x < T.xW + 0.4) {
    e.x = T.xW + 0.4;
    e.vx = Math.max(0, e.vx);
  }
  if (px != null && px !== e.x && Math.abs(px - e.x) < 2) {
    const f0 = floorY(T, e.x) - rr,
      c0 = roofY(T, e.x) + rr;
    if (e.y > f0 + 0.5 || e.y < c0 - 0.5) {
      e.x = px;
      e.vx = 0;
    }
  }
  const f = floorY(T, e.x) - rr,
    r = roofY(T, e.x) + rr;
  if (e.y > f) {
    e.y = f;
    e.vy = Math.min(0, e.vy);
  }
  if (e.y < r) {
    e.y = r;
    e.vy = Math.max(0, e.vy);
  }
  e._tpx = e.x;
}
// the fires: where each burns (its bowl's rim), and how it flickers (two beats and a wander, never a steady glow)
// (9.15.5, owner: "it should be lit up like an ancient Egypt pyramid still") the hall's fires: its two roof domes and four
// tall stone fire-stands between the pillars (tools/bake_sunken.py brazier.png); the temple's fires burn whether or not
// there is air, as its fires never go out. The tunnel's five burn in their air pockets.
const STANDS = [9.1, 14.4, 19.6, 24.9];
const FIRES = (T) =>
  T.kind === 'hall'
    ? HALL.DOMES.map((dc) => {
        const x = T.xW + dc;
        return { x, y: T.yF - HALL.HT - 0.84, wy: T.yF - HALL.HT - 0.45, half: (HALL.DW / 2) * 0.86, big: 1.5 };
      }).concat(STANDS.map((u) => ({ x: T.xW + u, y: T.yF - 1.88, big: 2.0, stand: 1 })))
    : (SHAPE ? SHAPE.fires : []).map((q) => ({
        x: T.xE - q.s,
        y: T.yE + q.y,
        wy: q.wy != null ? T.yE + q.wy : null,
        half: q.half,
        big: q.big,
        stand: q.stand
      }));
// the temple's front: six fire-stands along its terrace, by the gateway, between the colossi and at the ends (1.3 times the hall's)
// (9.17.0, owner: the walls painted with ChatGPT from the mural pack, finished by tools/mural/age.py) where each painted wall
// hangs: in the tunnel by its distance west of the east end (s0, its east edge) and its width, floor to roof, following the
// floor's slope so the figures stand upright; in the hall by its west edge from the hall's west end; on the front's towers
const MW = (k) => pic(`murals/${k}.webp`);
// (9.17.1, owner: "too geometric") what lies in front of the walls (tools/bake_temple_dressing.py): silt banked along every
// floor that is not a stair, a shaft or the rubble of the fall, and things left lying in it (jars, a fallen block,
// broken pottery), bedded so the silt covers their feet; in the tunnel by distance from its east end, in the hall from its west
const TDRIFT = [
  [11.4, 34.2],
  [35.6, 50.2],
  [50.6, 56.4],
  [63.6, 68],
  [72.2, 109.6]
];
const TPROPS = [
  ['sherds', 15.5, 1.3],
  ['jar_lying', 22.3, 1.3],
  ['jar_stand', 30.2, 1.3],
  ['jar_stand', 37.4, 1.3],
  ['block', 41.2, 1.4],
  ['sherds', 44.2, 1.3],
  ['jar_lying', 47.8, 1.3],
  ['block', 77.5, 1.4],
  ['sherds', 85.5, 1.3],
  ['jar_stand', 93.4, 1.2],
  ['jar_lying', 101.2, 1.3]
];
const HPROPS = [
  ['jar_stand', 8.4, 1.4],
  ['sherds', 13.2, 1.5],
  ['block', 20.4, 1.6],
  ['jar_lying', 25.6, 1.4],
  ['sherds', 30.2, 1.3]
];
const DPPM = {
  drift: 100,
  drift_mist: 100,
  jar_lying: 160,
  jar_stand: 160,
  sherds: 160,
  block: 160,
  near_heap: 80
}; /* (10.0.0) the foreground heap is a built solid now, baked sharp at 80 px to the metre */
const DP = (k) => pic(`dress/${k}.png`);
function drawProp(R, ctx, k, x, fy, sc, S, Sy, ppm) {
  const im = DP(k);
  if (!im.complete || !im.naturalWidth) return;
  const s = (ppm / DPPM[k]) * sc,
    w = im.width * s,
    h = im.height * s,
    X = S(x);
  if (X + w < 0 || X - w > R.W) return;
  ctx.drawImage(im, X - w / 2, Sy(fy + 0.25) - h, w, h);
}
function drawDrift(R, ctx, fyAt, x0, x1, S, Sy, ppm) {
  const im = DP('drift');
  if (!im.complete || !im.naturalWidth) return;
  const k = ppm / 100,
    tileM = im.width / 100,
    top = 140; // its floor line 1.4 m from the top of the picture
  const a = Math.max(x0, (S(0) - 0) / ppm > 0 ? x0 : x0);
  for (let x = x0; x < x1; x += tileM) {
    const xe = Math.min(x1, x + tileM),
      wM = xe - x,
      X = S(x);
    if (X > R.W || X + wM * ppm < 0) continue;
    const f0 = fyAt(x + 0.01),
      f1 = fyAt(xe - 0.01),
      slope = (Sy(f1) - Sy(f0)) / (wM * ppm);
    ctx.save();
    ctx.transform(k, slope * k, 0, k, X, Sy(f0) - top * k);
    ctx.drawImage(im, 0, 0, wM * 100, im.height, 0, 0, wM * 100, im.height);
    // (10.2.3, owner: the silt "should look hard to see, like mist at the bottom") the silt that never settles: a haze over the
    // bank, laid twice and slid slowly past each other by the clock (never by the view), so the bank's edge is half lost in it
    {
      const mi = DP('drift_mist');
      if (mi.complete && mi.naturalWidth) {
        const tt = performance.now() / 1000,
          Wt = mi.width;
        ctx.beginPath();
        ctx.rect(0, -60, wM * 100, im.height + 60);
        ctx.clip();
        for (const [sp, al, dy] of [
          [5.5, 0.85, 0],
          [-3.4, 0.6, -16]
        ]) {
          const off = (((x * 100 + tt * sp) % Wt) + Wt) % Wt;
          ctx.globalAlpha = al;
          for (let ox = -off; ox < wM * 100; ox += Wt) ctx.drawImage(mi, ox, dy);
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
}
// (9.17.1) the dark foreground: masses of broken rock between the eye and the wall, passing a third faster than the wall as he
// swims (they are nearer); (10.0.0) each a built heap of angular blocks (tools/rock, tools/bake_temple_dressing.py), sharp, lit
// by the light map, and never over him
export function drawTunnelNear(ctx, g, cam, ppm, Wpx, Hpx) {
  const T = g.tunnel;
  if (!T) return;
  const heap = DP('near_heap');
  if (!heap.complete || !heap.naturalWidth) return;
  const e = g.earl,
    par = 1.35,
    step = T.kind === 'hall' ? 9 : 11,
    LV = layerView(cam, ppm, Wpx, Hpx, par),
    WV = layerView(cam, ppm, Wpx, Hpx, 1),
    ex = WV.X(e.x),
    ey = WV.Y(e.y); /* (10.8.0) placed through js/view.js: the heaps' own layer, and the world's for where he is */
  for (let i = 0, x = T.xW + 5; x < T.xE - 2; x += step, i++) {
    if (i % 2) continue; // (9.17.1) only heaps from below: a lip hanging from above read as black smoke
    const im = heap,
      k = (ppm * par) / DPPM.near_heap,
      w = im.width * k,
      h = im.height * k,
      X = LV.X(x) + LV.share;
    if (X + w / 2 < 0 || X - w / 2 > Wpx) continue;
    // (10.0.0, owner: stone is "never soft, never see-through") a heap is solid always. Where it would stand over him it
    // sinks instead, as far as keeps his fins clear, eased by how nearly he is behind it, so it never jumps (it went to 30 % see-through before)
    /* (10.6.1, the audit: the fault the owner found in the reef's foreground) a heap is a place: it stands a little in front of the passage's own floor at its spot and passes up and down as it passes sideways. It was fixed to the foot of the screen wherever the view went. */
    const Y0 = LV.Y(floorY(T, x) + (T.kind === 'hall' ? -2.4 : 0.6)) - h * 0.62,
      near = Math.max(0, 1 - Math.abs(X - ex) / (w * 0.6)),
      ease = near * near * (3 - 2 * near),
      Y = Y0 + ease * Math.max(0, ey + ppm * 0.7 - Y0);
    ctx.drawImage(im, X - w / 2, Y, w, h);
  }
}
const TMURALS = [
  ['01_corridor_procession', 11.2, 7.5],
  ['02_corridor_sunboat', 18.7, 7.5],
  ['03_corridor_fields', 26.2, 7.5],
  ['04_chamber_gods', 36.6, 11.25],
  ['03_corridor_fields', 73.0, 7.5],
  ['01_corridor_procession', 80.5, 7.5],
  ['02_corridor_sunboat', 88.0, 7.5],
  ['03_corridor_fields', 95.5, 7.5]
]; /* (9.17.0) the two sea walls wait for the owner's pictures */
const HMURALS = [
  ['05_hall_judgement', 4.35, 13.2],
  ['06_hall_winged', 17.55, 13.2]
];
function drawMural(ctx, im, xL, wM, fL, fR, S, Sy, ppm) {
  // a wall painting with its foot on the floor at both ends
  if (!im.complete || !im.naturalWidth) return;
  const k = (ppm * wM) / im.width,
    X = S(xL);
  if (X > ctx.canvas.width || X + wM * ppm < 0) return;
  const slope = (Sy(fR) - Sy(fL)) / (wM * ppm);
  ctx.save();
  ctx.transform(k, slope * k, 0, k, X, Sy(fL) - im.height * k);
  ctx.drawImage(im, 0, 0);
  ctx.restore();
}
const FFIRES = (T) => [-16.6, -7.9, -2.6, 2.6, 7.9, 16.6].map((dx) => ({ x: T.xg + dx, y: T.yS - 1.88 * 1.3, big: 2.4, stand: 1.3 }));
// a fire's light in the map: a strong near pool and a wide fill (a light falls off linearly there)
function fireLight(LL, F, S, Sy, ppm, t, i) {
  const fl = flick(t, i),
    lx = S(F.x + 0.04 * Math.sin(t * 5.1 + i)),
    ly = Sy(F.y - 0.3 + 0.03 * Math.sin(t * 7.7 + i));
  LL.push(
    { x: lx, y: ly, r: 3.0 * F.big * ppm * (0.94 + 0.06 * fl), col: [236, 168, 116], a: Math.min(1, 1.05 * fl) },
    { x: lx, y: ly + (F.stand ? 0.6 : 1.6) * F.big * ppm, r: 6 * Math.sqrt(F.big) * ppm, col: [228, 218, 206], a: 0.3 * fl }
  );
  // (9.17.1) pools, not a wash: a stand's fill reached 16 m and the pools ran together // (9.16.0, owner) the near pool warm, the fill nearly white:
  // warm fades to plain, never through green
}
// a flame: three tongues from the bowl, tapering to points, each with its own height and lean; a hot core at the root
function drawFlame(ctx, X, Y, B, t, i, ppm, fl) {
  for (let n = 0; n < 3; n++) {
    const ph = t * (9 + n * 2.3) + i * 3 + n * 1.7,
      hgt = B * ppm * (0.34 + 0.12 * Math.sin(ph) + 0.06 * Math.sin(ph * 2.7)) * (n === 1 ? 1.25 : 0.85) * fl,
      wd = B * ppm * (n === 1 ? 0.085 : 0.06),
      bx = X + (n - 1) * ppm * 0.07 * B,
      lean = Math.sin(ph * 0.7) * ppm * 0.05 * B;
    const gr = ctx.createLinearGradient(bx, Y, bx + lean, Y - hgt);
    gr.addColorStop(0, 'rgba(236,206,170,0.9)');
    gr.addColorStop(0.35, 'rgba(214,110,52,0.75)');
    gr.addColorStop(1, 'rgba(150,46,20,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(bx - wd, Y);
    ctx.quadraticCurveTo(bx - wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + lean, Y - hgt);
    ctx.quadraticCurveTo(bx + wd * 0.9 + lean * 0.4, Y - hgt * 0.5, bx + wd, Y);
    ctx.closePath();
    ctx.fill();
  }
  const cg = ctx.createRadialGradient(X, Y - ppm * 0.05, 0, X, Y - ppm * 0.05, ppm * 0.5 * Math.sqrt(B));
  cg.addColorStop(0, `rgba(226,140,80,${(0.18 * fl).toFixed(3)})`);
  cg.addColorStop(1, 'rgba(226,140,80,0)');
  ctx.fillStyle = cg;
  ctx.fillRect(X - ppm, Y - ppm, ppm * 2, ppm * 2);
}
const flick = (t, i) => 0.78 + 0.12 * Math.sin(t * 11.3 + i * 2.1) + 0.1 * Math.sin(t * 6.7 + i) * Math.sin(t * 2.3 + i * 4);
const PICS = {};
const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}` }));
export function drawTunnel(R, ctx, g, S, Sy, ppm, t, veiled) {
  const T = g.tunnel;
  if (!T) return;
  const hall = T.kind === 'hall',
    im = pic(hall ? 'hall.webp' : 'tunnel.webp');
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = 'rgb(9,11,14)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore(); // (9.16.0) the world's ground never shows round a room in the rock
  if (!im.complete || !im.naturalWidth || (!hall && !SHAPE)) return;
  if (hall) {
    if (!HALLPIC) return;
    const k = ppm / HALLPIC.ppm,
      ox = S(T.xW + HALLPIC.u0),
      oy = Sy(T.yF + HALLPIC.v0);
    ctx.drawImage(im, ox, oy, im.width * k, im.height * k);
    for (const [n, u, w] of HMURALS) drawMural(ctx, MW(n), T.xW + u, w, T.yF, T.yF, S, Sy, ppm);
    drawHallPieces(R, ctx, T, S, Sy, ppm, t, veiled);
    for (const [k, u, sc] of HPROPS) drawProp(R, ctx, k, T.xW + u, T.yF, sc, S, Sy, ppm);
    drawDrift(R, ctx, () => T.yF, T.xW + 0.3, T.xE - 0.3, S, Sy, ppm);
  } // (9.16.0) the hall in section with its rock round it (tools/bake_sunken.py)
  else {
    const P = SHAPE.pic,
      k = ppm / P.ppm,
      ox = S(T.xE - P.s1),
      oy = Sy(T.yE + P.y0);
    const sx0 = Math.max(0, Math.floor(-ox / k) - 8),
      sx1 = Math.min(im.width, Math.ceil((R.W - ox) / k) + 8),
      sy0 = Math.max(0, Math.floor(-oy / k) - 8),
      sy1 = Math.min(im.height, Math.ceil((R.H - oy) / k) + 8);
    if (sx1 > sx0 && sy1 > sy0) ctx.drawImage(im, sx0, sy0, sx1 - sx0, sy1 - sy0, ox + sx0 * k, oy + sy0 * k, (sx1 - sx0) * k, (sy1 - sy0) * k);
    for (const [n, s0, w] of TMURALS) {
      const xR = T.xE - s0,
        xL = xR - w;
      drawMural(ctx, MW(n), xL, w, floorY(T, xL + 0.01), floorY(T, xR - 0.01), S, Sy, ppm);
    }
    for (const st of SHAPE.stands) {
      const x = T.xE - st;
      drawStands(R, ctx, [x], floorY(T, x), 1, S, Sy, ppm);
    }
    for (const [k, s0, sc] of TPROPS) {
      const x = T.xE - s0;
      drawProp(R, ctx, k, x, floorY(T, x), sc, S, Sy, ppm);
    }
    for (const [a0, a1] of TDRIFT) drawDrift(R, ctx, (x) => floorY(T, x), T.xE - a1, T.xE - a0, S, Sy, ppm);
  }
  // the fires' light: a warm pool near each, flickering and wandering a little so the carving's shadows move; and a faint
  // cold light along the way so the passage's shape is never lost between them (9.16.0, owner: cool, never cosy)
  const LL = R.origLights || (R.origLights = []);
  const FS = FIRES(T);
  for (let i = 0; i < FS.length; i++) {
    const F = FS[i];
    if (Math.abs(S(F.x) - R.W / 2) > R.W) continue;
    fireLight(LL, F, S, Sy, ppm, t, i);
  }
  // (9.17.1, owner: "too geometric... doesnt look very realistic") the cold fill nearly gone: the light lies in pools round
  // the fires and the walls fall away into the dark between them, which is what gives the room its depth
  if (hall) for (const u of [6, 17, 28]) LL.push({ x: S(T.xW + u), y: Sy(T.yF - 5), r: 9 * ppm, col: [150, 158, 178], a: 0.2 });
  else
    for (let s0 = 4; s0 < TUN.LEN; s0 += 8) {
      const x = T.xE - s0;
      if (Math.abs(S(x) - R.W / 2) < R.W) LL.push({ x: S(x), y: Sy((floorY(T, x) + roofY(T, x)) / 2), r: 6.5 * ppm, col: [150, 158, 178], a: 0.2 });
    }
}
// after the dark (render.js, additive): each flame, and the water's surface in its pocket catching the light
export function drawTunnelLiving(ctx, g, S, Sy, ppm, t) {
  const T = g.tunnel;
  if (!T) return;
  const W = ctx.canvas.width;
  const FS = FIRES(T);
  for (let i = 0; i < FS.length; i++) {
    const F = FS[i],
      X = S(F.x),
      Y = Sy(F.y),
      B = F.big;
    if (X < -ppm * 3 || X > W + ppm * 3) continue;
    const fl = flick(t, i);
    if (F.wy != null) {
      // the water line: the pocket's surface, a thin shimmer across the dome under the ledge
      const wy = Sy(F.wy),
        half = F.half * ppm;
      ctx.lineWidth = Math.max(0.6, ppm * 0.02);
      ctx.beginPath();
      for (let j = 0; j <= 24; j++) {
        const xx = X - half + (2 * half * j) / 24,
          yy = wy + Math.sin(j * 1.3 + t * 2.2 + i) * ppm * 0.012;
        j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.strokeStyle = `rgba(232,170,120,${(0.22 * fl).toFixed(3)})`;
      ctx.stroke();
    }
    drawFlame(ctx, X, Y, B, t, i, ppm, fl);
  }
}

// (9.15.4) the hall's pillars before its far wall (two papyrus columns, three Osiris colossi as Osiride pillars, each bedded
// in the silt), and the red mist low in the middle where something fed: long thin drifts of dark red, seen only where a
// light falls on them (drawn before the dark, as everything lit is)
function drawHallPieces(R, ctx, T, S, Sy, ppm, t, veiled) {
  const col = pic('column.png'),
    osi = pic('osiris.png');
  if (col.complete && col.naturalWidth) {
    const k = ppm / 48,
      w = col.width * k,
      h = col.height * k,
      src = col; /* (9.15.5) the temple is seen lit, never through the deep's veil */
    for (const u of HALL.COLS) {
      const X = S(T.xW + u);
      if (X + w < 0 || X - w > R.W) continue;
      ctx.drawImage(src, X - w / 2, Sy(T.yF) + 0.3 * 48 * k - h, w, h);
    }
  }
  if (osi.complete && osi.naturalWidth) {
    const k = ppm / 96,
      w = osi.width * k,
      h = osi.height * k;
    for (const u of HALL.OSIRIS) {
      const X = S(T.xW + u);
      if (X + w < 0 || X - w > R.W) continue;
      osiris(ctx, osi, X, Sy(T.yF + 0.05), k);
    }
  }
  drawStands(
    R,
    ctx,
    STANDS.map((u) => T.xW + u),
    T.yF,
    1,
    S,
    Sy,
    ppm
  );
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const cx = T.xW + 14 + i * 1.1 + Math.sin(t * 0.07 + i * 1.7) * 1.6,
      cy = T.yF - 0.8 - (i % 3) * 0.7 - Math.sin(t * 0.05 + i) * 0.3,
      X = S(cx),
      Y = Sy(cy),
      rx = ppm * (2.2 + (i % 3) * 0.6),
      ry = ppm * (0.16 + (i % 2) * 0.1);
    const gr = ctx.createRadialGradient(X, Y, 0, X, Y, rx);
    gr.addColorStop(0, 'rgba(118,22,18,0.3)');
    gr.addColorStop(0.6, 'rgba(96,16,14,0.14)');
    gr.addColorStop(1, 'rgba(80,12,10,0)');
    ctx.save();
    ctx.translate(X, Y);
    ctx.scale(1, ry / rx);
    ctx.translate(-X, -Y);
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(X, Y, rx, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
// (9.15.4) Sunken Sand's front in the open water at the west wall: the pylon on its terrace, seen face on (as the doorway
// below the Haul), and four Osiris colossi standing before its towers; drawn with the world, lit by the light map
const FAC = { PPM: 24, SX: 432, SY: 576 };
export function drawFacade(R, ctx, g, S, Sy, ppm, veiled, T) {
  if (!T || !T.xg) return;
  const im = pic('facade.webp'),
    osi = pic('osiris.png');
  const X = S(T.xg),
    Y = Sy(T.yS);
  if (X + 25 * ppm < 0 || X - 25 * ppm > R.W || Y + 10 * ppm < 0 || Y - 26 * ppm > R.H) return;
  if (im.complete && im.naturalWidth) {
    const k = ppm / FAC.PPM;
    ctx.drawImage(im, X - FAC.SX * k, Y - FAC.SY * k, im.width * k, im.height * k);
  }
  if (osi.complete && osi.naturalWidth) {
    const k = (ppm / 96) * 1.5;
    for (const [n, dx] of [
      ['07_facade_god', -8.2],
      ['08_facade_king', 8.2]
    ])
      drawMural(
        ctx,
        MW(n),
        T.xg + dx - 4.45,
        8.9,
        T.yS - 1.2,
        T.yS - 1.2,
        S,
        Sy,
        ppm
      ); /* (9.17.0) the god and the king painted on the towers, over the carving */
    for (const dx of [-15.2, -4.6, 4.6, 15.2]) osiris(ctx, osi, S(T.xg + dx), Sy(T.yS + 0.05), k);
  }
  const t = g.time || 0;
  drawStands(
    R,
    ctx,
    FFIRES(T).map((F) => F.x),
    T.yS,
    1.3,
    S,
    Sy,
    ppm
  );
  // (9.15.5, owner: lit like an ancient temple) its fires light its front warm, washed up the towers; the guardian's blue
  // stays in the carving as a faint second light
  const LL = R.origLights || (R.origLights = []);
  FFIRES(T).forEach((F, i) => fireLight(LL, F, S, Sy, ppm, t, i + 7));
  for (const [dx, dy, r, a] of [
    [-8.2, -7, 11, 0.3],
    [8.2, -7, 11, 0.3],
    [0, -14, 10, 0.14]
  ])
    // (9.16.0, owner: cool, never cosy) a cold fill on the front; only the fires are warm
    LL.push({ x: S(T.xg + dx), y: Sy(T.yS + dy), r: r * ppm, col: [156, 164, 184], a });
  for (const [dx, dy, r] of [
    [-7.0, -8, 11],
    [7.0, -8, 11]
  ])
    LL.push({ x: S(T.xg + dx), y: Sy(T.yS + dy), r: r * ppm, col: [120, 176, 255], a: 0.2 + 0.04 * Math.sin(t * 0.7 + dx) });
}
// the fire-stands, each bedded in the silt (scale 1 is 1.95 m)
function drawStands(R, ctx, xs, yF, sc, S, Sy, ppm) {
  const im = pic('brazier.png');
  if (!im.complete || !im.naturalWidth) return;
  const k = (ppm / 64) * sc,
    w = im.width * k,
    h = im.height * k,
    src = im;
  for (const x of xs) {
    const X = S(x);
    if (X + w < 0 || X - w > R.W) continue;
    ctx.drawImage(src, X - w / 2, Sy(yF + 0.06 * sc) - h, w, h);
  }
}
// (9.15.4) after the dark: the guardian's living light lying in the façade's carved signs (tools/bake_sunken.py writes where),
// pinpricks dark most of the time, winking, a slow run up the towers now and then; never a glow or a line
let FPTS = null;
function facadePts() {
  if (FPTS === null) {
    FPTS = [];
    fetch('assets/temple/facade_pts.json')
      .then((r) => r.json())
      .then((a) => {
        FPTS = a;
      })
      .catch(() => {});
  }
  return FPTS;
}
export function drawFacadeLiving(ctx, g, S, Sy, ppm, t, T) {
  if (!T || !T.xg || g.tunnel) return;
  const X = S(T.xg);
  if (X + 25 * ppm < 0 || X - 25 * ppm > ctx.canvas.width) return;
  FFIRES(T).forEach((F, i) => drawFlame(ctx, S(F.x), Sy(F.y), F.big, t, i + 7, ppm, flick(t, i + 7)));
  const pts = facadePts(),
    run = (t * 0.25) % 5;
  let n = 0;
  for (const [dx, dy] of pts) {
    n++;
    if (Math.abs(Math.abs(dx) - 8.2) < 4.5 && dy < -1.1 && dy > -14.6) continue;
    /* (9.17.0) not over the towers' paintings */ const ph = n * 2.399,
      wink = Math.max(0, Math.sin(t * (0.5 + (n % 7) * 0.13) + ph)) ** 30,
      rk = Math.exp(-(((-dy / 22) * 3 - run * 1.4) ** 2) * 5) * (run < 2.4 ? 1 : 0);
    const b = Math.min(1, 0.1 + 0.9 * wink + 0.8 * rk);
    if (b < 0.08) continue;
    const px = S(T.xg + dx),
      py = Sy(T.yS + dy),
      rr = Math.max(0.6, ppm * 0.03) * (0.7 + 0.4 * b);
    if (b > 0.3) {
      ctx.fillStyle = `rgba(120,176,255,${(0.1 * b).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, rr * 3, 0, 6.2832);
      ctx.fill();
    }
    ctx.fillStyle = b > 0.35 ? `rgba(214,232,255,${(0.85 * b).toFixed(3)})` : `rgba(120,176,255,${(1.5 * b).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, rr, 0, 6.2832);
    ctx.fill();
  }
}

// (9.15.5) an Osiris colossus standing sunk past the sand drift baked at its foot (its last 62 px), so in the temple's
// firelight no pale drift shows as puffs round its shins; its foot at Y
function osiris(ctx, im, X, Y, k) {
  const cut = 62,
    hs = im.height - cut;
  ctx.drawImage(im, 0, 0, im.width, hs, X - (im.width * k) / 2, Y - hs * k, im.width * k, hs * k);
}
