// (8.8.0, owner: "paint the cliff faces as pieces... make every ledge out of the wall") The cliffs' faces as finished pictures
// (assets/cliff, made by tools/bake_cliff.cjs). The ground is one height for each metre across, so a cliff's edge is a
// ruled line; lengths of painted face are laid along every steep run of it, and a lip (the nose of a ledge, thick at the
// wall and thinning outward) at each place where flatter ground breaks over into one. Found once per world, drawn with
// the floor into its baked picture, so nothing here is done per frame. They are scenery: nothing in them is met.
const IMG = {};
let INDEX = null,
  asked = false;
const ready = () => {
  if (!asked) {
    asked = true;
    fetch('assets/cliff/index.json')
      .then((r) => r.json())
      .then((j) => {
        INDEX = j;
      })
      .catch(() => {});
  }
  return !!INDEX;
};
const img = (name, onload) => {
  let e = IMG[name];
  if (!e) {
    e = IMG[name] = { im: new Image(), ok: false, tint: new Map() };
    e.im.onload = () => {
      e.ok = true;
      onload && onload();
    };
    e.im.src = 'assets/cliff/' + name + '.webp?v=' + INDEX.v;
  }
  return e.ok ? e : null;
};
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const styleAt = (d) =>
  d < 230 ? 'reef' : d < 1600 ? 'column' : 'flute'; /* by the depth of a run's top, so one cliff is one kind of rock from lip to foot */
// the picture in the ground's own colour for its depth: the greys are multiplied by it (a little over, so a mid grey is the floor's tone)
function tinted(e, col) {
  const key = (col[0] >> 3) + ',' + (col[1] >> 3) + ',' + (col[2] >> 3);
  let c = e.tint.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = e.im.width;
  c.height = e.im.height;
  const x = c.getContext('2d');
  x.drawImage(e.im, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgb(${Math.min(255, col[0] * 1.3) | 0},${Math.min(255, col[1] * 1.3) | 0},${Math.min(255, col[2] * 1.3) | 0})`;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(e.im, 0, 0);
  if (e.tint.size > 24) e.tint.delete(e.tint.keys().next().value);
  e.tint.set(key, c);
  return c;
}
// every steep run of the ground (more than 2.5 m down for a metre across, 5 m or more of it), cut into lengths of face
function find(W, x0, x1) {
  const F = (x) => W.floorAt(x),
    runs = [];
  let cur = null;
  for (let x = x0; x < x1; x += 0.5) {
    const s = (F(x + 0.5) - F(x)) / 0.5;
    if (Math.abs(s) > 2.5) {
      if (cur && Math.sign(s) === cur.sg && x - cur.x1 < 1.1) cur.x1 = x + 0.5;
      else {
        if (cur) runs.push(cur);
        cur = { x0: x, x1: x + 0.5, sg: Math.sign(s) };
      }
    }
  }
  if (cur) runs.push(cur);
  const faces = [],
    lips = [];
  for (const r of runs) {
    const ya = F(r.x0),
      yb = F(r.x1),
      top = r.sg > 0 ? { x: r.x0, y: ya } : { x: r.x1, y: yb },
      bot = r.sg > 0 ? { x: r.x1, y: yb } : { x: r.x0, y: ya },
      len = Math.hypot(bot.x - top.x, bot.y - top.y);
    if (bot.y - top.y < 5) continue;
    const n = Math.max(1, Math.round(len / 12));
    let px = top.x,
      py = top.y;
    for (let i = 1; i <= n; i++) {
      const tx = top.x + ((bot.x - top.x) * i) / n,
        ty = F(tx);
      faces.push({ x: px, y: py, x1: tx, y1: ty, sg: r.sg, st: styleAt(top.y), k: Math.floor(hash(px * 0.37 + py * 0.11) * 97) });
      px = tx;
      py = ty;
    }
    const out = -r.sg,
      flat = Math.abs(F(top.x + out * 3) - top.y) / 3;
    if (flat < 0.9 && top.y > 3) lips.push({ x: top.x, y: top.y, sg: r.sg, st: styleAt(top.y), k: Math.floor(hash(top.x * 0.71) * 97) });
  } /* where the ground above is nearly level: a ledge, and its nose */
  return { faces, lips };
}
export function drawCliffs(ctx, W, S, Sy, ppm, x0, x1, col, onload) {
  if (!ready()) return false;
  const C = W._cliffs || (W._cliffs = find(W, W.minX ?? 2200, W.maxX ?? 5300)),
    u = ppm / INDEX.px;
  let all = true;
  for (const f of C.faces) {
    if (Math.max(f.x, f.x1) < x0 - 4 || Math.min(f.x, f.x1) > x1 + 4) continue;
    const st = f.st,
      e = img(st + '_f' + (f.k % INDEX.f[st]), onload);
    if (!e) {
      all = false;
      continue;
    }
    const dx = f.x1 - f.x,
      dy = f.y1 - f.y,
      L = Math.hypot(dx, dy),
      kv = L / INDEX.len,
      kw = Math.min(1, Math.max(0.6, kv));
    ctx.save();
    ctx.translate(S(f.x), Sy(f.y));
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    if (f.sg > 0)
      ctx.scale(
        -1,
        1
      ); /* the picture hangs straight down with its water on the left: turned to the face's own lean, and mirrored where the water is on the right */
    ctx.drawImage(tinted(e, col), -INDEX.x0 * u * kw, 0, INDEX.fw * u * kw, INDEX.fh * u * kv);
    ctx.restore();
  }
  for (const l of C.lips) {
    if (l.x < x0 - 6 || l.x > x1 + 6) continue;
    const st = l.st,
      e = img(st + '_l' + (l.k % INDEX.l[st]), onload);
    if (!e) {
      all = false;
      continue;
    }
    ctx.save();
    ctx.translate(S(l.x), Sy(l.y));
    if (l.sg > 0) ctx.scale(-1, 1);
    ctx.drawImage(tinted(e, col), -INDEX.lx0 * u, -INDEX.ly0 * u, INDEX.lw * u, INDEX.lh * u);
    ctx.restore();
  }
  return all;
}
// (10.0.32) a big boulder's tall steep sides wear the same painted faces: its outline is a polygon of straight facets,
// so under a lamp its side was a ruled edge with a thin lit rim. Runs of steep facets (more than 2.5 down for one
// across, 5 m or more tall) on one side of the rock, cut into lengths of face that follow the outline's own corners.
export function rockFaces(poly, seed = 1) {
  const n = poly.length;
  if (n < 3) return [];
  let cx = 0;
  for (const p of poly) cx += p.x / n;
  const E = [];
  for (let i = 0; i < n; i++) {
    const a = poly[i],
      b = poly[(i + 1) % n],
      dx = b.x - a.x,
      dy = b.y - a.y;
    E.push({ a, b, ok: Math.abs(dy) > 2.5 * Math.abs(dx) && Math.abs(dy) > 0.2, sg: (a.x + b.x) / 2 > cx ? 1 : -1, up: Math.sign(dy) });
  }
  let s0 = E.findIndex((e) => !e.ok);
  if (s0 < 0) s0 = 0;
  const faces = [];
  for (let q = 0; q < n;) {
    const e = E[(s0 + q) % n];
    if (!e.ok) {
      q++;
      continue;
    }
    const pts = [e.a, e.b];
    let q1 = q + 1;
    while (q1 < n) {
      const f = E[(s0 + q1) % n];
      if (!f.ok || f.sg !== e.sg || f.up !== e.up) break;
      pts.push(f.b);
      q1++;
    }
    q = q1;
    if (pts[0].y > pts[pts.length - 1].y) pts.reverse();
    const top = pts[0],
      bot = pts[pts.length - 1];
    if (bot.y - top.y < 5) continue;
    let len = 0;
    const L = [0];
    for (let i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      L.push(len);
    }
    const at = (d) => {
      let i = 1;
      while (i < pts.length - 1 && L[i] < d) i++;
      const t = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
    };
    const m = Math.max(1, Math.round(len / 10));
    for (let i = 0; i < m; i++) {
      const A = at((len * i) / m),
        B = at((len * (i + 1)) / m);
      faces.push({ x: A.x, y: A.y, x1: B.x, y1: B.y, sg: e.sg, st: styleAt(top.y), k: Math.floor(hash(A.x * 0.37 + A.y * 0.11 + seed) * 97) });
    }
  }
  return faces;
}
// drawn with any transform: T(x, y) gives the picture's pixel for a world place, ppm its pixels to the metre. False until every picture has loaded
export function drawFaces(ctx, faces, T, ppm, col, onload) {
  if (!ready()) return false;
  const u = ppm / INDEX.px;
  let all = true;
  for (const f of faces) {
    const st = f.st,
      e = img(st + '_f' + (f.k % INDEX.f[st]), onload);
    if (!e) {
      all = false;
      continue;
    }
    const dx = f.x1 - f.x,
      dy = f.y1 - f.y,
      L = Math.hypot(dx, dy),
      kv = L / INDEX.len,
      kw = Math.min(1, Math.max(0.6, kv)),
      o = T(f.x, f.y);
    ctx.save();
    ctx.translate(o[0], o[1]);
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    if (f.sg > 0) ctx.scale(-1, 1);
    ctx.drawImage(tinted(e, col), -INDEX.x0 * u * kw, 0, INDEX.fw * u * kw, INDEX.fh * u * kv);
    ctx.restore();
  }
  return all;
}
