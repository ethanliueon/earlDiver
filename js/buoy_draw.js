// (6.8.1) A sail point's marker buoy, riding the swell on its mooring. (10.9.0, owner: "im not sure what these bouys are
// but if they are ours than these dont match design quality criteria... elevate them to the level of daves haul") The
// buoy is a solid, modelled and baked (tools/bake_buoy.py, assets/buoy/buoy.webp): a riveted steel can with rubbing
// bands, a top mark on four legs with its caged lamp, lifting eyes, a number plate, and below the water weed, mussels
// and barnacles and a two-leg chain bridle to a ring. It was a tapered shape filled with a gradient on a ruled rope.
// Drawn here: the picture, turned with the swell about its waterline; her number written on the plate in the game's
// type; the lamp's glass at night; and her mooring, a chain from the bridle's ring that hangs steeply, bows with the
// current and lies along the seabed to its anchor, link by link at places of its own down its length.
import { TAU } from './util.js';

const FONT = '"Alegreya SC", "Arial Narrow", sans-serif';
// the bake's numbers, in metres of the picture (its top left is 0, 0): must match tools/bake_buoy.py's printed line
export const BUOY = { w: 1.9, h: 3.52, cx: 0.95, wl: 1.9, plate: [1.093, 1.562], lamp: [0.95, 0.33], ring: [0.95, 3.307] };
let IMG = null;
const pic = () => {
  if (!IMG && typeof Image !== 'undefined') {
    IMG = new Image();
    IMG.src = 'assets/buoy/buoy.webp';
  }
  return IMG && IMG.complete && IMG.naturalWidth ? IMG : null;
};

export function drawSailBuoy(ctx, S, Sy, ppm, t, pt, surfY, floorY, yView1, night) {
  const m = ppm,
    x = pt.x,
    wy = surfY(x) * 0.9,
    tilt = Math.atan2(surfY(x + 0.8) - surfY(x - 0.8), 1.6) * 0.8 + Math.sin(t * 0.9 + x) * 0.05;
  void yView1;
  const bx = S(x),
    by = Sy(wy),
    B = BUOY,
    im = pic(),
    c = Math.cos(tilt),
    s = Math.sin(tilt);
  // the ring under her, where the mooring is made fast (it swings with her)
  const rdx = (B.ring[0] - B.cx) * m,
    rdy = (B.ring[1] - B.wl) * m,
    rx = bx + rdx * c - rdy * s,
    ry = by + rdx * s + rdy * c;
  // ---- the mooring chain: steep under her, bowed by the current, then along the floor to the anchor
  {
    const fyS = Sy(floorY),
      bow = Math.sin(t * 0.2 + x) * 0.5,
      P = [
        [rx, ry],
        [rx + (0.5 + bow) * m, ry + (fyS - ry) * 0.72],
        [S(x + 1.6 + bow * 0.5), fyS - 0.05 * m],
        [S(x + 3.6), fyS - 0.05 * m]
      ];
    const at = (u) => {
      const v = 1 - u,
        a = v * v * v,
        b = 3 * v * v * u,
        d = 3 * v * u * u,
        e = u * u * u;
      return [a * P[0][0] + b * P[1][0] + d * P[2][0] + e * P[3][0], a * P[0][1] + b * P[1][1] + d * P[2][1] + e * P[3][1]];
    };
    const LEN = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]) * 1.12 + 1,
      link = Math.max(2.4, 0.15 * m),
      n = Math.min(900, Math.ceil(LEN / (link * 0.72))),
      Hc = ctx.canvas.height,
      Wc = ctx.canvas.width;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        [px, py] = at(u);
      if (py < -20 || py > Hc + 20 || px < -20 || px > Wc + 20) continue;
      const [qx, qy] = at(Math.min(1, u + 0.004)),
        ang = Math.atan2(qy - py, qx - px),
        deep = Math.min(1, Math.max(0, (py - by) / (40 * m))),
        al = 0.95 - 0.5 * deep;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      if (i % 2) {
        ctx.strokeStyle = `rgba(20,19,17,${al})`;
        ctx.lineWidth = link * 0.36;
        ctx.beginPath();
        ctx.moveTo(-link * 0.42, 0);
        ctx.lineTo(link * 0.42, 0);
        ctx.stroke();
        ctx.strokeStyle = `rgba(112,104,94,${al * 0.7})`;
        ctx.lineWidth = link * 0.1;
        ctx.beginPath();
        ctx.moveTo(-link * 0.36, -link * 0.08);
        ctx.lineTo(link * 0.36, -link * 0.08);
        ctx.stroke();
      } /* a link seen edge on */
      else {
        ctx.strokeStyle = `rgba(20,19,17,${al})`;
        ctx.lineWidth = link * 0.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, link * 0.5, link * 0.27, 0, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(96,86,76,${al * 0.75})`;
        ctx.lineWidth = link * 0.11;
        ctx.beginPath();
        ctx.ellipse(0, -link * 0.03, link * 0.5, link * 0.27, 0, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      } /* and one face on: its rust-brown lit upper side */
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(tilt);
  if (im) {
    const sm = ctx.imageSmoothingQuality;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, -B.cx * m, -B.wl * m, B.w * m, B.h * m);
    ctx.imageSmoothingQuality = sm;
  }
  if (m > 7) {
    ctx.font = `700 ${0.16 * m}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(214,206,186,0.86)';
    ctx.fillText(pt.no, (B.plate[0] - B.cx) * m, (B.plate[1] - B.wl + 0.008) * m);
  }
  if (night) {
    const sw = 0.5 + 0.5 * Math.sin(t * 0.8 + pt.x),
      lx = (B.lamp[0] - B.cx) * m,
      ly = (B.lamp[1] - B.wl) * m;
    ctx.fillStyle = `rgba(226,218,203,${0.5 + 0.35 * sw})`;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 0.05 * m, 0.045 * m, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
