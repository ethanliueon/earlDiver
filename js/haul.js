// (10.0.0, owner: Dave's Haul "looks jolly and flat and yellow and bright"; brass and yellow are retired) Dave's Haul,
// the squid hunters' camp on its seamount terrace (world.js DAVE, about 1,200 m): a salvaged pressure hull on timber
// cribbing, an old observation bell under a net, the catch hung by the tail on a wire, the airlock turned toward the
// viewer, the gun rack and crates in the yard, DAVE'S HAUL brushed on three planks on the roof. One solid picture,
// modelled, lit and ray-cast once by tools/bake_haul.py (assets/haul/haul.webp; the numbers below are the ones it
// prints), seen through the depth's veil like the story's pictures and lit only by the light map. Its feet run below
// the terrace and the picture is cut at the real floor (the terrace is not level: the old hut's legs stood up to a
// third of a metre over it). What moves is drawn here: the squid on the wire swing a little on their hooks (baked
// apart, assets/haul/squid.png), somebody passes behind a window now and then, the vent lets go the world's own bubbles.
// Its place, its door (main.js nearDave: 6.5 m east, 3.1 m up) and Dave's round outside it (origins.js ROUND) are as
// they were.
import { veiled } from './temple.js';
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : {});
const IMG = pic('assets/haul/haul.webp'),
  SQ = pic('assets/haul/squid.png');
// metres east of world.dave.x and up from world.dave.y (tools/bake_haul.py prints these)
export const HAUL = {
  ppm: 80,
  x0: -11.7,
  x1: 11.2,
  y0: -0.62,
  y1: 6.6,
  lamps: [
    [-9.881, 4.82, 0.57, -0.82],
    [1.195, 6.261, -0.45, -0.89],
    [5.587, 4.45, 0.53, -0.85],
    [7.613, 2.572, -0.47, -0.88]
  ], // the rack's lamp, the sign's, the one over the hatch: where its glass is, and which way it looks
  ports: [
    [-2.0, 3.304, 0.275],
    [0.8, 3.304, 0.275]
  ],
  vent: [-2.14, 5.78],
  hatch: [5.864, 3.0],
  squid: {
    cw: 1.3,
    ch: 2.5,
    hookY: 0.2,
    at: [
      [-10.0, 4.536],
      [-9.42, 4.438],
      [-8.9, 4.403],
      [-8.42, 4.415],
      [-7.92, 4.472]
    ]
  }
};
const ok = (im) => im.complete && im.naturalWidth;
export function drawHaul(R, ctx, g, S, Sy, ppm, t) {
  const W = g.world,
    D = W.dave;
  if (!D || !ok(IMG)) return;
  const X = (dx) => S(D.x + dx),
    Y = (up) => Sy(D.y - up),
    k = ppm / HAUL.ppm;
  ctx.save();
  // the cable that goes on up the slope from where the picture's own leaves off, lying on the rock
  ctx.strokeStyle = '#0d0e10';
  ctx.lineWidth = Math.max(1.5, ppm * 0.07);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let dx = -11.4; dx >= -27; dx -= 0.5) {
    const yy = Sy(W.floorAt(D.x + dx)) - ppm * (0.05 + 0.04 * Math.sin(dx * 2.3));
    dx === -11.4 ? ctx.moveTo(X(dx), yy) : ctx.lineTo(X(dx), yy);
  }
  ctx.stroke();
  // cut at the real floor, a little into the silt, so every foot is bedded
  ctx.beginPath();
  ctx.moveTo(X(HAUL.x0), Y(HAUL.y1 + 1));
  ctx.lineTo(X(HAUL.x0), Sy(W.floorAt(D.x + HAUL.x0)));
  for (let dx = HAUL.x0; dx <= HAUL.x1 + 0.01; dx += 0.25)
    ctx.lineTo(X(dx), Sy(W.floorAt(D.x + dx)) + ppm * (0.05 + 0.03 * Math.sin(dx * 3.1) + 0.02 * Math.sin(dx * 7.7)));
  ctx.lineTo(X(HAUL.x1), Y(HAUL.y1 + 1));
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(veiled(R, IMG, D.y - 3), X(HAUL.x0), Y(HAUL.y1), IMG.naturalWidth * k, IMG.naturalHeight * k);
  // the catch on the wire: each swings a little about its hook, in its own time (real motion, never a set slant)
  if (ok(SQ)) {
    const q = HAUL.squid,
      vs = veiled(R, SQ, D.y - 3),
      cw = q.cw * HAUL.ppm,
      ch = q.ch * HAUL.ppm;
    q.at.forEach(([hx, hy], i) => {
      const a = 0.045 * Math.sin(t * 0.45 + i * 1.9) + 0.02 * Math.sin(t * 0.8 + i * 0.7);
      ctx.save();
      ctx.translate(X(hx), Y(hy));
      ctx.rotate(a);
      ctx.drawImage(vs, i * cw, 0, cw, ch, (-q.cw / 2) * ppm, -q.hookY * ppm, q.cw * ppm, q.ch * ppm);
      ctx.restore();
    });
  }
  // the glass that gives light is not veiled: the two windows and the lamps' lenses, in their own colour
  for (const [px, py, pr] of [...HAUL.ports, ...HAUL.lamps.map(([lx, ly]) => [lx, ly, 0.13])]) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(X(px), Y(py), pr * ppm, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.8;
    ctx.drawImage(IMG, X(HAUL.x0), Y(HAUL.y1), IMG.naturalWidth * k, IMG.naturalHeight * k);
    ctx.restore();
  }
  // somebody inside, passing a window now and then: head and shoulders, dim against the lit glass
  const who = -3.4 + (Math.sin(t * 0.17) * 0.5 + 0.5) * 6;
  for (const [px, py, pr] of HAUL.ports) {
    if (Math.abs(who - px) > 0.75) continue;
    const hx = X(who),
      hy = Y(py),
      m = ppm;
    ctx.save();
    ctx.beginPath();
    ctx.arc(X(px), Y(py), pr * m, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(16,15,14,0.62)';
    ctx.beginPath();
    ctx.moveTo(hx - m * 0.42, hy + m * 0.5);
    ctx.bezierCurveTo(hx - m * 0.4, hy + m * 0.16, hx - m * 0.15, hy + m * 0.2, hx - m * 0.13, hy + m * 0.04);
    ctx.bezierCurveTo(hx - m * 0.2, hy - m * 0.22, hx + m * 0.18, hy - m * 0.24, hx + m * 0.13, hy + m * 0.04);
    ctx.bezierCurveTo(hx + m * 0.15, hy + m * 0.2, hx + m * 0.4, hy + m * 0.16, hx + m * 0.42, hy + m * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // the vent: the world's own bubbles, a few at a time
  if (g.bubbles && !g.frozen && Math.random() < 0.06)
    g.bubbles.push({
      x: D.x + HAUL.vent[0] + (Math.random() - 0.5) * 0.08,
      y: D.y - HAUL.vent[1],
      r: 0.025 + Math.random() * 0.05,
      w: Math.random() * 6,
      t: 0
    });
}
