// (7.30.0, owner: corals are decoration, baked into the seabed) Bakes the reef's scenery into finished pictures:
//   assets/reef/r<k>.webp   a piece of reef: a mound of reef rock with corals, sponges, fans, anemones and grass growing on
//                           it, rubble at its foot; its lower edge fades out so it melts into the sand it is laid on
//   assets/reef/n<k>.webp   a near piece: tall shapes close to the screen, dark and soft (blurred here: no canvas blur on iOS)
//   assets/reef/f<k>.webp   a far ridge: a long low line of reef, pale; the game tints it with the water's colour
//   assets/reef/index.json  each picture's size, its ground line and its scale (pixels a metre)
// Every living thing in them is the game's own painting (a3d_paint.js), drawn by the game's renderer. Run with the game
// served on localhost:8765:   node tools/bake_reef.cjs      (after changing a scenery painter or a layout below)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
// a piece: [width m, mound height m, [[species id, x m from the middle, width m, row 0 back / 1 front, flip]...]]
const PIECES = [
  [7.0, 0.55, [[428, -2.7, 1.0, 0], [126, 0.3, 2.1, 0], [127, -1.5, 2.2, 1], [127, 1.3, 1.5, 1], [128, 2.5, 0.9, 1], [417, -0.2, 0.5, 1]]],
  [7.5, 0.45, [[126, -1.6, 2.4, 0], [126, 2.5, 1.7, 0], [419, -2.9, 1.2, 1], [126, 0.7, 2.6, 1], [418, 2.1, 1.1, 1]]],
  [8.0, 0.60, [[415, -1.0, 3.0, 0], [420, 3.0, 1.3, 0], [416, 1.5, 2.6, 1], [127, -2.8, 1.2, 1], [417, 0.2, 0.45, 1]]],
  [7.0, 0.50, [[420, -2.6, 1.5, 0], [133, -1.1, 1.6, 1], [428, 0.7, 1.2, 1], [427, 2.0, 0.8, 0], [128, 2.9, 0.8, 1], [418, -2.4, 0.8, 1]]],
  [6.5, 0.70, [[420, -1.8, 1.7, 0], [420, 0.4, 1.4, 0], [420, 2.2, 1.6, 0], [419, -0.6, 1.1, 1], [418, 1.4, 1.0, 1], [126, -2.5, 1.2, 1]]],
  [8.0, 0.10, [[123, -3.0, 0.7, 0], [123, -0.8, 0.8, 0], [123, 1.9, 0.7, 0], [124, -2.3, 0.9, 1], [124, -1.4, 0.8, 1], [124, 0.1, 0.9, 1], [124, 1.1, 0.8, 1], [124, 2.7, 0.9, 1], [432, -0.5, 0.6, 1], [125, 3.2, 0.6, 1]]],
  [3.4, 0.35, [[127, -0.3, 1.4, 1], [128, 0.9, 0.7, 1], [417, -1.1, 0.45, 1]]],
  [7.5, 0.90, [[416, -0.8, 2.8, 0], [126, 2.4, 1.6, 0], [416, 1.0, 2.2, 1], [418, -2.5, 1.0, 1], [128, 2.9, 0.7, 1]]],
  [7.0, 0.45, [[419, -2.2, 1.3, 0], [419, 0.2, 1.5, 0], [428, 2.6, 0.9, 0], [127, -0.9, 1.3, 1], [419, 1.6, 1.1, 1], [432, -2.8, 0.6, 1]]],
  [6.0, 0.40, [[418, -1.4, 1.3, 1], [418, 0.6, 1.0, 0], [128, -0.2, 0.9, 1], [128, 1.6, 0.8, 1], [424, 2.4, 0.8, 1], [432, -2.4, 0.6, 1]]],
  [6.5, 0.15, [[126, 1.8, 0.9, 0], [417, -1.5, 0.5, 1], [417, 0.6, 0.4, 1], [432, -0.4, 0.6, 1], [125, 2.5, 0.5, 1]]],
  [8.5, 1.70, [[126, -2.2, 1.8, 0], [420, 2.6, 1.6, 0], [127, 0.0, 2.8, 1], [133, -3.1, 1.2, 1], [128, 2.0, 0.8, 1], [419, 3.3, 1.0, 1], [418, -1.6, 0.8, 1]]],
];
const NEAR = [[[420, 0, 2.6]], [[126, 0, 3.0]], [[428, 0, 1.9]], [[419, -0.6, 2.2], [420, 1.0, 1.7]], [[123, -0.5, 1.5], [123, 0.6, 1.3]]];
(async () => { const out = path.join(__dirname, '..', 'assets', 'reef'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/tools/a3d_test.html?ids=1&nobake'); await p.waitForFunction(() => window.__done, null, { timeout: 60000 });
  const res = await p.evaluate(async ({ PIECES, NEAR }) => { const S = await import('/js/species.js'), A3 = await import('/js/a3d.js'), PX = 96, index = { px: PX, r: [], n: [], f: [] }, files = {};
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // one painting, cut to its own edges: { c, w, h } at about 420 px wide
    const ART = {}, art = (id) => { if (ART[id]) return ART[id]; const sp = S.SPECIES_BY_ID[id], t = mk(1100, 1100), x = t.getContext('2d'); x.translate(550, 550); A3.draw(x, sp, 300, { face: 1, side: 1, phase: 0, vit: 1, still: 1, time: 0, seed: 0, sea: true, water: [0.2, 0.42, 0.52], haze: 0, rim: 0.1, caus: 0, lamp: null });
      const d = t.getContext('2d').getImageData(0, 0, 1100, 1100).data; let x0 = 1100, x1 = 0, y0 = 1100, y1 = 0; for (let y = 0; y < 1100; y += 2) for (let xx = 0; xx < 1100; xx += 2) if (d[(y * 1100 + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const c = mk(x1 - x0 + 4, y1 - y0 + 4); c.getContext('2d').drawImage(t, x0 - 2, y0 - 2, c.width, c.height, 0, 0, c.width, c.height); return (ART[id] = { c, w: c.width, h: c.height }); };
    const stamp = (x, id, cx, gy, wpx, flip, tint) => { const A = art(id), k = wpx / A.w, h = A.h * k, t = mk(wpx + 2, h + 2), tx = t.getContext('2d'); tx.save(); if (flip < 0) { tx.translate(wpx, 0); tx.scale(-1, 1); } tx.drawImage(A.c, 0, 0, wpx, h); tx.restore(); if (tint) { tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = tint; tx.fillRect(0, 0, t.width, t.height); }
      x.fillStyle = 'rgba(8,14,16,0.34)'; x.beginPath(); x.ellipse(cx, gy + 1, wpx * 0.42, Math.max(4, wpx * 0.07), 0, 0, 7); x.fill(); /* its shadow where it meets the rock */ x.drawImage(t, cx - wpx / 2, gy - h + h * 0.035); return h; };
    // the mound of reef rock: an uneven heap of pale stone, pitted, crusted pink and ochre and furred green, darker below
    const mound = (x, W, gy, H, top) => { const n = 40, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(u * 3.1416), 0.55); pts.push([u * W, gy - top(u * W) * 1]); } x.beginPath(); x.moveTo(0, gy + PX * 1.3); for (const q of pts) x.lineTo(q[0], q[1]); x.lineTo(W, gy + PX * 1.3); x.closePath(); x.save(); x.clip();
      const g = x.createLinearGradient(0, gy - H * PX, 0, gy + PX); g.addColorStop(0, '#a09a7c'); g.addColorStop(0.5, '#827c62'); g.addColorStop(1, '#5c5a48'); x.fillStyle = g; x.fillRect(0, 0, W, gy + PX * 1.4);
      for (let i = 0; i < W * 0.5; i++) { const big = i % 5 === 0, u = rnd() * W, v = gy - H * PX + rnd() * (H * PX + PX * 1.1), r = big ? 16 + rnd() * 30 : 3 + rnd() * 8, q = rnd(); x.fillStyle = q < 0.34 ? `rgba(30,30,22,${big ? 0.12 : 0.22})` : q < 0.62 ? `rgba(214,206,170,${big ? 0.10 : 0.16})` : q < 0.76 ? `rgba(170,110,124,${big ? 0.12 : 0.16})` : q < 0.88 ? 'rgba(170,140,80,0.12)' : 'rgba(80,110,64,0.16)'; x.beginPath(); x.ellipse(u, v, r, r * (0.5 + rnd() * 0.4), rnd() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < W / 22; i++) { const u = rnd() * W, v = gy - top(u) * 0.8 + rnd() * PX * 0.7, r = 3 + rnd() * 7; x.fillStyle = 'rgba(14,16,12,0.6)'; x.beginPath(); x.ellipse(u, v, r, r * 0.6, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(220,214,180,0.3)'; x.beginPath(); x.ellipse(u, v + r * 0.6, r, r * 0.25, 0, 0, 7); x.fill(); }
      const sh = x.createLinearGradient(0, gy - PX * 0.2, 0, gy + PX * 1.2); sh.addColorStop(0, 'rgba(10,14,12,0)'); sh.addColorStop(1, 'rgba(10,14,12,0.5)'); x.fillStyle = sh; x.fillRect(0, 0, W, gy + PX * 1.4); x.restore();
      x.strokeStyle = 'rgba(232,226,196,0.35)'; x.lineWidth = 2; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); };
    const rubble = (x, W, gy, n) => { for (let i = 0; i < n; i++) { const u = rnd() * W, v = gy + (rnd() - 0.35) * PX * 0.5, r = 2 + rnd() * rnd() * 11, a = rnd() * 3; x.fillStyle = 'rgba(10,14,12,0.3)'; x.beginPath(); x.ellipse(u + 1, v + r * 0.4, r, r * 0.5, a, 0, 7); x.fill(); x.fillStyle = rnd() < 0.3 ? '#d8d2b8' : rnd() < 0.5 ? '#a8a084' : '#8a8468'; x.beginPath(); if (rnd() < 0.3) { x.save(); x.translate(u, v); x.rotate(a); x.fillRect(-r * 1.4, -r * 0.25, r * 2.8, r * 0.5); x.restore(); } else { x.ellipse(u, v, r, r * 0.6, a, 0, 7); x.fill(); } } };
    // the edges melt away: the lower part and both ends fade to nothing, so the piece lies in the sand, not on it
    const melt = (c, gy) => { const x = c.getContext('2d'), W = c.width, H = c.height; x.globalCompositeOperation = 'destination-out'; let g = x.createLinearGradient(0, gy + PX * 0.1, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, gy + PX * 0.1, W, H); /* ('destination-in' wipes the whole canvas outside what is drawn) */
      for (const sd of [0, 1]) { g = x.createLinearGradient(sd ? W : 0, 0, sd ? W - PX * 0.9 : PX * 0.9, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(sd ? W - PX * 0.9 : 0, gy - PX * 0.05, PX * 0.9, H); } x.globalCompositeOperation = 'source-over'; };
    PIECES.forEach(([wm, hm, items], k) => { seed = 101 + k * 37; const W = wm * PX, top0 = Math.max(hm, 0.1) * PX, tallest = Math.max(...items.map(([id, , w]) => { const A = art(id); return A.h / A.w * w * PX; })), gy = Math.ceil(tallest + top0 + 12), c = mk(W, gy + PX * 1.3), x = c.getContext('2d'), ph = [rnd() * 6, rnd() * 6, rnd() * 6];
      const top = (px) => { const u = px / W, e = Math.pow(Math.max(0, Math.sin(u * 3.1416)), 0.6); return top0 * e * (0.72 + 0.16 * Math.sin(u * 9 + ph[0]) + 0.12 * Math.sin(u * 23 + ph[1])) + 3 * Math.sin(u * 61 + ph[2]); };
      rubble(x, W, gy, wm * 5); for (const it of items.filter((q) => !q[3])) stamp(x, it[0], W / 2 + it[1] * PX, gy - top(W / 2 + it[1] * PX) * 0.9, it[2] * PX * 0.92, it[4] || (rnd() < 0.5 ? -1 : 1), 'rgba(36,84,104,0.30)');
      mound(x, W, gy, hm, top); for (const it of items.filter((q) => q[3]).sort((a, b2) => b2[2] - a[2])) stamp(x, it[0], W / 2 + it[1] * PX, gy - top(W / 2 + it[1] * PX) * 0.55, it[2] * PX, it[4] || (rnd() < 0.5 ? -1 : 1), null);
      rubble(x, W, gy + PX * 0.12, wm * 4); melt(c, gy); files['r' + k] = c.toDataURL('image/webp', 0.9); index.r.push({ w: c.width, h: c.height, gy }); });
    NEAR.forEach((items, k) => { const sc = 1.5, W = 4.2 * PX * sc, tall = Math.max(...items.map(([id, , w]) => { const A = art(id); return A.h / A.w * w * PX * sc; })), gy = Math.ceil(tall + 30), t = mk(W, gy + 10), tx = t.getContext('2d'); for (const [id, dx, w] of items) stamp(tx, id, W / 2 + dx * PX * sc, gy, w * PX * sc, 1, 'rgba(4,14,22,0.80)');
      const c = mk(W, gy + 10), x = c.getContext('2d'); x.filter = 'blur(3.5px)'; x.drawImage(t, 0, 0); x.filter = 'none'; const g = x.createLinearGradient(0, gy - PX * 0.5, 0, gy + 10); x.globalCompositeOperation = 'destination-out'; g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); x.fillStyle = g; x.fillRect(0, gy - PX * 0.5, W, PX); files['n' + k] = c.toDataURL('image/webp', 0.85); index.n.push({ w: c.width, h: c.height, gy, sc }); });
    return { files, index }; }, { PIECES, NEAR });
  let kb = 0; for (const k in res.files) { const buf = Buffer.from(res.files[k].split(',')[1], 'base64'); kb += buf.length; fs.writeFileSync(path.join(out, k + '.webp'), buf); }
  res.index.v = Date.now().toString(36); fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(res.index)); console.log(Object.keys(res.files).length, 'pictures', Math.round(kb / 1024), 'KB'); await b.close(); })();
