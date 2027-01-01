// (10.0.2, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs")
// Margaret's hut, in the kelp at about 30 m under her own boat: the owner's spherical pod in its cradle on skids (belt
// band, round door with a lever, bolted porthole, lamps on stalks), now a solid modelled, lit and ray-cast once by
// tools/bake_hut.py (assets/hut; the numbers below are the ones it prints) where it was a flat painting in code
// (origins_art.js hutArt). She lives here: her pots on a staging down the sand, a porch by the door with a crate of
// stock and two pots of anemones, a drying line to a post with her name brushed on it, her hose and cable going up to
// the boat. The ground slopes and differs with the world, so each piece is its own picture with its feet run on down,
// stood on the real sand here and cut at it (bedded, never hanging): the pod's skids lie in the sand at their east
// end and stand on cribbing at the west. Until the timber is under it the pod is down on that side (the whole pod
// turned about the skid's east end, the top baulk of the old cribbing split); after, the pale new timber is wedged
// under the skid and it stands level. What moves is drawn here: the slate on its cords, the things on the line, the
// hose in the swell. Seen through the depth's veil like the story's pictures and lit by the light map. The door (the
// shop, and where he breathes her pod's air: main.js nearHut) is where the picture's door is: hutDoorAt.
import { veiled } from './temple.js';
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : {});
const IM = {
  pod: pic('assets/hut/pod.webp'),
  sag: pic('assets/hut/crib_sag.png'),
  fixed: pic('assets/hut/crib_fixed.png'),
  rack: pic('assets/hut/rack.webp'),
  post: pic('assets/hut/post.webp'),
  line: pic('assets/hut/line.png'),
  slate: pic('assets/hut/slate.png'),
  bits: pic('assets/hut/bits.png')
};
// metres east of the pod's middle and up from the skids' underside (tools/bake_hut.py prints these)
export const HUT = {
  ppm: 80,
  cy: 1.93,
  r: 1.6,
  box: {
    pod: [-3.1, 2.6, -0.2, 6.1],
    crib: [-2.8, -0.7, -2.0, 0.1],
    rack: [-1.6, 1.8, -2.0, 2.5],
    post: [-1.8, 0.6, -1.7, 3.9],
    slate: [-0.42, 0.42, -0.3, 0.36]
  },
  bit: [0.7, 0.24, 0.06] /* a cell of the shells in the sand: wide, high, the sand's line this far over its foot */,
  bits: [
    [-3.3, 0],
    [-0.75, 1],
    [0.55, 2],
    [-4.3, 1],
    [4.75, 0],
    [6.1, 2]
  ] /* where they lie: metres east of the pod's middle, which cell */,
  cell: [0.8, 1.2, 0.1] /* a hung thing's cell on the strip: wide, high, its hook this far under the top */,
  door: [-0.4, 1.93],
  win: [-0.4, 2.18, 0.14],
  port: [1.007, 2.563, 0.2],
  hose: [0.58, 6.1],
  crate: [1.4, 0.86],
  lamps: [
    [-1.561, 3.727, 0.56, -0.83],
    [1.637, 3.613, -0.51, -0.86]
  ] /* each lamp's glass, and which way it looks */,
  arm: [
    [-2.7, 2.95],
    [-2.24, 2.92]
  ],
  /* where the slate's two cords are tied on the west lamp's arm */ tie: [2.19, 3.15] /* the drying line, on the east stalk */,
  postTie: [-0.09, 2.26],
  pivot: 1.9,
  /* the skid's east end, bedded in the sand: the pod turns about it */ sag: -0.062 /* down on its bad leg (radians) */,
  rackX: -5.7,
  postX: 5.3
};
const ok = (im) => im && im.complete && im.naturalWidth;
// the timber is under it once he has paid something off what he owes (the test the painting used)
const fixedOf = (st) => !!st && st.owed != null && st.owed !== 1000 && st.owed !== 750;
// where the pod stands: `x` its middle, `f` the depth of its skids' underside (a hand into the sand a little east of the
// middle, so the east end is bedded and the west end stands clear on its cribbing), and `at(lx, up)`, a point of the
// pod's picture in the world, turned with it
export function hutFrame(W, hx, st) {
  const f = W.floorAt(hx + 1.2) + 0.05,
    th = fixedOf(st) ? 0 : HUT.sag,
    c = Math.cos(th),
    s = Math.sin(th),
    px = hx + HUT.pivot;
  return {
    x: hx,
    f,
    th,
    px,
    at: (lx, up) => {
      const dx = lx - HUT.pivot;
      return [px + dx * c + up * s, f + dx * s - up * c];
    }
  };
}
// the middle of her door, in the world (main.js: the shop's hot spot)
export function hutDoorAt(W, hx, st) {
  const [x, y] = hutFrame(W, hx, st).at(HUT.door[0], HUT.door[1]);
  return { x, y };
}
// the lights it gives the dark water: the two windows and, under each lamp, a pool where it looks (bone, never amber)
export function hutLights(W, hx, st) {
  const F = hutFrame(W, hx, st),
    L = [],
    BONE = [236, 228, 204],
    LAMP = [226, 232, 214];
  {
    const [x, y] = F.at(HUT.win[0], HUT.win[1]);
    L.push([x, y, 5, BONE, 0.46]);
  }
  {
    const [x, y] = F.at(HUT.port[0], HUT.port[1]);
    L.push([x, y, 4, BONE, 0.36]);
  }
  for (const [lx, ly, kx, ky] of HUT.lamps) {
    const [x, y] = F.at(lx + kx * 1.5, ly + ky * 1.5),
      [gx, gy] = F.at(lx, ly);
    L.push([x, y, 5.2, LAMP, 0.36]);
    L.push([gx, gy, 1.2, LAMP, 0.6]);
  }
  return L;
}
export function drawHut(R, ctx, g, S, Sy, ppm, t, hx, st) {
  const W = g.world;
  if (!ok(IM.pod)) return;
  const F = hutFrame(W, hx, st),
    k = ppm / HUT.ppm,
    m = ppm,
    fixed = F.th === 0,
    D = 30;
  const X = (x) => S(x),
    Y = (y) => Sy(y);
  // a picture stood with its own origin at (ox, depth oy), cut at the real floor a little into the sand so every foot is bedded
  const cutAt = (x0, x1, top) => {
    ctx.beginPath();
    ctx.moveTo(X(x0), Y(top));
    ctx.lineTo(X(x0), Y(W.floorAt(x0)));
    for (let x = x0; x <= x1 + 0.01; x += 0.2) ctx.lineTo(X(x), Y(W.floorAt(x)) + m * (0.045 + 0.025 * Math.sin(x * 3.1) + 0.02 * Math.sin(x * 7.7)));
    ctx.lineTo(X(x1), Y(top));
    ctx.closePath();
    ctx.clip();
  };
  const stand = (im, box, ox, oy) => {
    if (!ok(im)) return;
    ctx.save();
    cutAt(ox + box[0], ox + box[1], oy - box[3] - 1);
    ctx.drawImage(veiled(R, im, D), X(ox + box[0]), Y(oy - box[3]), im.naturalWidth * k, im.naturalHeight * k);
    ctx.restore();
  };
  // her hose and cable, going on up toward the boat from where the picture's own leave off, moved by the swell
  {
    const [ax, ay] = F.at(HUT.hose[0], HUT.hose[1]),
      sw = Math.sin(t * 0.5) * 0.3,
      sw2 = Math.sin(t * 0.37 + 1) * 0.25;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(16,22,24,0.88)';
    ctx.lineWidth = Math.max(1.5, m * 0.07);
    ctx.beginPath();
    ctx.moveTo(X(ax), Y(ay + 0.05));
    ctx.bezierCurveTo(X(ax + 0.1), Y(ay - 3), X(ax - 1.6 + sw), Y(ay - 9), X(ax + 0.2 + sw2), Y(ay - 19));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(12,16,18,0.8)';
    ctx.lineWidth = Math.max(1, m * 0.03);
    ctx.beginPath();
    ctx.moveTo(X(ax + 0.05), Y(ay + 0.05));
    ctx.bezierCurveTo(X(ax + 0.2), Y(ay - 3), X(ax - 1.45 + sw), Y(ay - 9), X(ax + 0.32 + sw2), Y(ay - 19));
    ctx.stroke();
  }
  // the pots' staging down the sand, its deck a hand over the sand at its upper legs; the post up the slope
  const rx = hx + HUT.rackX,
    ry = W.floorAt(rx + 1.12) - 0.3;
  stand(IM.rack, HUT.box.rack, rx, ry);
  const qx = hx + HUT.postX,
    qy = W.floorAt(qx) + 0.0;
  stand(IM.post, HUT.box.post, qx, qy);
  // the cribbing under the skid's west end, then the pod turned about its east end
  stand(fixed ? IM.fixed : IM.sag, HUT.box.crib, hx, F.f);
  const B = HUT.box.pod,
    vp = veiled(R, IM.pod, D);
  ctx.save();
  cutAt(hx + B[0] - 0.4, hx + B[1] + 0.4, F.f - B[3] - 1.5);
  ctx.translate(X(F.px), Y(F.f));
  ctx.rotate(F.th);
  const lx = (v) => (v - HUT.pivot) * m,
    ly = (up) => -up * m; /* the pod's own frame: metres from its middle, up from the skids */
  ctx.drawImage(vp, lx(B[0]), ly(B[3]), IM.pod.naturalWidth * k, IM.pod.naturalHeight * k);
  // the glass that gives light is not veiled: the two windows and the lamps' lenses, in their own colour
  for (const [px, py, pr] of [HUT.win, HUT.port, ...HUT.lamps.map(([a, b]) => [a, b, 0.12])]) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx(px), ly(py), pr * m, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.8;
    ctx.drawImage(IM.pod, lx(B[0]), ly(B[3]), IM.pod.naturalWidth * k, IM.pod.naturalHeight * k);
    ctx.restore();
  }
  // how deep he has been, chalked on her crate once it is worth chalking
  if (st && st.deepest > 200) {
    ctx.fillStyle = 'rgba(226,220,198,0.62)';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(5, m * 0.15)}px "Alegreya SC",sans-serif`;
    ctx.fillText(Math.round(st.deepest) + ' m', lx(HUT.crate[0]), ly(HUT.crate[1] - 0.06));
    ctx.textAlign = 'left';
  }
  ctx.restore();
  // shells and pebbles in the sand at its feet, each bedded at the real floor
  if (ok(IM.bits)) {
    const [bw, bh, bf] = HUT.bit,
      vb = veiled(R, IM.bits, D),
      pw = bw * HUT.ppm,
      phh = bh * HUT.ppm;
    for (const [dx, i] of HUT.bits) {
      const bx = hx + dx,
        sl = Math.atan2(W.floorAt(bx + 0.3) - W.floorAt(bx - 0.3), 0.6);
      ctx.save();
      ctx.translate(X(bx), Y(W.floorAt(bx)));
      ctx.rotate(sl);
      /* lying along the sand's own slope */ ctx.drawImage(vb, i * pw, 0, pw, phh, (-bw / 2) * m, -(bh - bf) * m, bw * m, bh * m);
      ctx.restore();
    }
  }
  // her slate, hung from the lamp's arm on two cords, turning a hair in the swell: what is owed, in chalk
  if (ok(IM.slate)) {
    const [a0x, a0y] = F.at(HUT.arm[0][0], HUT.arm[0][1]),
      [a1x, a1y] = F.at(HUT.arm[1][0], HUT.arm[1][1]),
      cx = (a0x + a1x) / 2,
      cy = (a0y + a1y) / 2,
      drop = 0.86,
      sw = 0.03 * Math.sin(t * 0.6) + 0.012 * Math.sin(t * 1.3 + 1);
    const SB = HUT.box.slate,
      vs = veiled(R, IM.slate, D),
      sx = Math.sin(sw) * drop,
      sy = Math.cos(sw) * drop;
    ctx.strokeStyle = 'rgba(150,140,112,0.8)';
    ctx.lineWidth = Math.max(1, m * 0.014);
    ctx.beginPath();
    for (const [ax, ay, e] of [
      [a0x, a0y, -0.26],
      [a1x, a1y, 0.26]
    ]) {
      ctx.moveTo(X(ax), Y(ay));
      ctx.lineTo(X(cx - sx + e), Y(cy + sy - 0.3));
    }
    ctx.stroke(); /* each cord to its screw eye on the frame's top */
    ctx.save();
    ctx.translate(X(cx - sx), Y(cy + sy));
    ctx.rotate(sw * 0.6);
    ctx.drawImage(vs, SB[0] * m, -SB[3] * m, IM.slate.naturalWidth * k, IM.slate.naturalHeight * k);
    ctx.fillStyle = 'rgba(214,210,192,0.86)';
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(5, m * 0.12)}px "Alegreya SC",sans-serif`;
    ctx.fillText('OWED', 0, -0.03 * m);
    ctx.font = `700 ${Math.max(6, m * 0.165)}px "Alegreya SC",sans-serif`;
    ctx.fillText(st && st.owed != null ? (st.owed >= 1e6 ? Math.round(st.owed / 1e6) + 'M' : st.owed.toLocaleString('en-US')) : '1,000', 0, 0.16 * m);
    ctx.textAlign = 'left';
    ctx.restore();
  }
  // the drying line from the east lamp's stalk to the post, and what hangs on it, each swinging a little in its own time
  {
    const [x0, y0] = F.at(HUT.tie[0], HUT.tie[1]),
      x1 = qx + HUT.postTie[0],
      y1 = qy - HUT.postTie[1],
      sagM = 0.34,
      at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sagM * 4 * u * (1 - u)];
    ctx.strokeStyle = 'rgba(128,122,100,0.85)';
    ctx.lineWidth = Math.max(1, m * 0.018);
    ctx.beginPath();
    for (let u = 0; u <= 1.001; u += 0.05) {
      const [x, y] = at(u);
      u === 0 ? ctx.moveTo(X(x), Y(y)) : ctx.lineTo(X(x), Y(y));
    }
    ctx.stroke();
    if (ok(IM.line)) {
      const [cw, ch, hk] = HUT.cell,
        vl = veiled(R, IM.line, D),
        pw = cw * HUT.ppm,
        phh = ch * HUT.ppm;
      [0.2, 0.42, 0.62, 0.82].forEach((u, i) => {
        const [x, y] = at(u),
          a = 0.05 * Math.sin(t * 0.5 + i * 1.9) + 0.022 * Math.sin(t * 0.9 + i * 0.7);
        ctx.save();
        ctx.translate(X(x), Y(y));
        ctx.rotate(a);
        ctx.drawImage(vl, i * pw, 0, pw, phh, (-cw / 2) * m, -hk * m, cw * m, ch * m);
        ctx.restore();
      });
    }
  }
}
