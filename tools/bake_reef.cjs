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
  [7.0, 0.55, [['softred', 2.0, 0.7, 0], [428, -2.7, 1.0, 0], [126, 0.3, 2.1, 0], [127, -1.5, 2.2, 1], [127, 1.3, 1.5, 1], [128, 2.5, 0.9, 1], [417, -0.2, 0.5, 1]]],
  [7.5, 0.45, [[126, -1.6, 2.4, 0], [126, 2.5, 1.7, 0], [419, -2.9, 1.2, 1], [126, 0.7, 2.6, 1], [418, 2.1, 1.1, 1]]],
  [8.0, 0.60, [[415, -1.0, 3.0, 0], [420, 3.0, 1.3, 0], [416, 1.5, 2.6, 1], [127, -2.8, 1.2, 1], [417, 0.2, 0.45, 1]]],
  [7.0, 0.50, [[420, -2.6, 1.5, 0], [133, -1.1, 1.6, 1], [428, 0.7, 1.2, 1], [427, 2.0, 0.8, 0], [128, 2.9, 0.8, 1], [418, -2.4, 0.8, 1]]],
  [6.5, 0.70, [['softtree', 2.9, 0.8, 1], [420, -1.8, 1.7, 0], [420, 0.4, 1.4, 0], [420, 2.2, 1.6, 0], [419, -0.6, 1.1, 1], [418, 1.4, 1.0, 1], [126, -2.5, 1.2, 1]]],
  [8.0, 0.10, [[123, -3.0, 0.7, 0], [123, -0.8, 0.8, 0], [123, 1.9, 0.7, 0], [124, -2.3, 0.9, 1], [124, -1.4, 0.8, 1], [124, 0.1, 0.9, 1], [124, 1.1, 0.8, 1], [124, 2.7, 0.9, 1], [432, -0.5, 0.6, 1], [125, 3.2, 0.6, 1]]],
  [3.4, 0.35, [[127, -0.3, 1.4, 1], [128, 0.9, 0.7, 1], [417, -1.1, 0.45, 1]]],
  [7.5, 0.90, [['softred', -3.0, 0.8, 0], [416, -0.8, 2.8, 0], [126, 2.4, 1.6, 0], [416, 1.0, 2.2, 1], [418, -2.5, 1.0, 1], [128, 2.9, 0.7, 1]]],
  [7.0, 0.45, [[419, -2.2, 1.3, 0], [419, 0.2, 1.5, 0], [428, 2.6, 0.9, 0], [127, -0.9, 1.3, 1], [419, 1.6, 1.1, 1], [432, -2.8, 0.6, 1]]],
  [6.0, 0.40, [['softred', -2.6, 0.75, 0], ['fan', 2.6, 1.4, 0], [418, -1.4, 1.3, 1], [418, 0.6, 1.0, 0], [128, -0.2, 0.9, 1], [128, 1.6, 0.8, 1], [424, 2.4, 0.8, 1], [432, -2.4, 0.6, 1]]],
  [6.5, 0.15, [[126, 1.8, 0.9, 0], [417, -1.5, 0.5, 1], [417, 0.6, 0.4, 1], [432, -0.4, 0.6, 1], [125, 2.5, 0.5, 1]]],
  [8.5, 1.70, [[126, -2.2, 1.8, 0], [420, 2.6, 1.6, 0], [127, 0.0, 2.8, 1], [133, -3.1, 1.2, 1], [128, 2.0, 0.8, 1], [419, 3.3, 1.0, 1], [418, -1.6, 0.8, 1]]],
];
// (7.32.0) the other waters, each with its own ground and its own life (r: pieces on the floor, n: the foreground's own
// pieces, never shared with the floor's): pal g the ground's three tones (top, middle, foot), rb its loose stones
const ZONES = {
  reef: { g: ['#a09a7c', '#827c62', '#5c5a48'], rb: ['#d8d2b8', '#a8a084', '#8a8468'], r: PIECES, n: [
    [7.0, 0.5, [[420, -2.4, 1.7, 0], [126, 0.2, 2.2, 0], [419, 2.4, 1.3, 0], [418, -1.0, 1.0, 1], [128, 1.2, 0.8, 1], [432, -2.9, 0.6, 1]]],
    [7.0, 0.3, [[428, -2.2, 1.2, 0], [133, 0.6, 1.5, 0], [127, -0.8, 1.5, 1], [124, 2.0, 0.9, 1], [124, 2.9, 0.8, 1], [417, -2.8, 0.5, 1]]],
    [6.5, 0.4, [[416, -1.2, 2.4, 0], [420, 2.2, 1.5, 0], [127, 1.0, 1.2, 1], [128, -2.4, 0.8, 1], [419, -0.4, 1.0, 1]]],
    [6.0, 0.2, [[123, -2.2, 0.8, 0], [123, -0.6, 0.9, 0], [126, 1.6, 1.6, 0], [124, -1.4, 0.9, 1], [125, 0.4, 0.6, 1], [418, 2.4, 0.9, 1]]]] },
  cold: { g: ['#6e6a5e', '#57544c', '#3c3b38'], rb: ['#a8a69a', '#7c7a70', '#5c5a54'], r: [
    [7.0, 0.5, [[121, -2.2, 1.7, 0], [120, 0.4, 1.0, 0], [121, 2.4, 1.5, 0], [129, -0.8, 0.5, 1], [425, 1.2, 0.6, 1], [135, -2.9, 0.35, 1], [135, -2.5, 0.3, 1]]],
    [7.5, 0.7, [[431, -1.6, 1.9, 0], [431, 1.8, 1.7, 0], [129, 0.0, 0.55, 1], [129, 0.6, 0.45, 1], [426, -2.8, 0.9, 1], [182, 2.9, 0.35, 1]]],
    [6.5, 0.2, [[123, -2.4, 0.8, 0], [123, -0.9, 0.9, 0], [123, 0.8, 0.8, 0], [123, 2.2, 0.9, 0], [125, -1.6, 0.6, 1], [125, 1.5, 0.55, 1], [135, 0.1, 0.3, 1]]],
    [6.0, 0.9, [[120, -1.4, 1.1, 0], [120, 1.0, 0.9, 0], [425, -0.2, 0.7, 1], [425, 1.9, 0.55, 1], [129, -2.3, 0.5, 1], [439, 2.6, 0.35, 1]]],
    [4.0, 0.4, [[121, 0.0, 1.6, 0], [129, -1.2, 0.45, 1], [135, 1.1, 0.3, 1], [135, 1.4, 0.28, 1]]],
    [6.5, 0.5, [[431, 0.2, 2.0, 0], [120, -2.2, 0.9, 0], [426, 1.9, 0.9, 1], [125, -1.0, 0.6, 1], [182, 0.4, 0.35, 1]]]], n: [
    [7.0, 0.4, [[121, -1.8, 1.8, 0], [431, 1.6, 1.9, 0], [129, -0.2, 0.55, 1], [425, 2.6, 0.6, 1], [125, -2.9, 0.6, 1]]],
    [6.5, 0.3, [[120, -2.0, 1.1, 0], [120, 0.2, 1.0, 0], [121, 2.2, 1.5, 0], [426, -0.8, 0.9, 1], [135, 1.2, 0.3, 1]]],
    [6.0, 0.2, [[123, -2.0, 0.9, 0], [123, 0.0, 0.9, 0], [123, 1.8, 0.8, 0], [129, -1.0, 0.5, 1], [125, 0.9, 0.6, 1]]]] },
  slope: { g: ['#66665e', '#4e4f4a', '#33353a'], rb: ['#9a9a90', '#70716a', '#4c4e4c'], r: [
    [7.0, 0.6, [[420, -2.0, 1.6, 0], [421, 1.6, 1.7, 0], [133, -0.2, 1.5, 1], [427, 2.6, 0.7, 1], [129, -2.9, 0.5, 1]]],
    [6.5, 0.4, [[421, -1.4, 1.8, 0], [428, 1.4, 1.1, 0], [423, -2.7, 0.5, 1], [423, 2.6, 0.45, 1], [426, 0.2, 0.9, 1]]],
    [5.5, 0.8, [[420, 0.0, 1.9, 0], [427, -1.6, 0.8, 1], [133, 1.5, 1.2, 1]]],
    [6.0, 0.2, [[423, -2.0, 0.5, 0], [423, -0.4, 0.55, 0], [423, 1.3, 0.45, 0], [426, 2.3, 0.9, 1], [129, -1.2, 0.45, 1]]],
    [4.5, 0.5, [[421, 0.2, 1.7, 0], [428, -1.4, 0.9, 1], [129, 1.5, 0.5, 1]]]], n: [
    [6.5, 0.4, [[421, -1.6, 1.9, 0], [420, 1.6, 1.7, 0], [133, 0.0, 1.3, 1], [423, 2.8, 0.5, 1]]],
    [6.0, 0.3, [[420, -1.8, 1.6, 0], [428, 0.8, 1.1, 0], [427, -0.4, 0.75, 1], [426, 2.2, 0.9, 1]]],
    [5.5, 0.2, [[423, -1.6, 0.55, 0], [421, 0.6, 1.6, 0], [129, -0.4, 0.5, 1], [423, 2.1, 0.45, 1]]]] },
  deep: { g: ['#4e4e52', '#3a3b40', '#26272c'], rb: ['#86868a', '#5e5f64', '#3e4046'], r: [
    [7.0, 0.5, [[131, -1.6, 2.2, 0], [422, 1.8, 1.7, 0], [130, 0.2, 1.5, 1], [132, 2.8, 0.7, 1], [483, -2.9, 0.5, 1]]],
    [6.5, 0.3, [[130, -1.6, 1.7, 0], [130, 0.8, 1.4, 0], [423, 2.5, 0.5, 1], [495, -0.4, 0.4, 1], [132, -2.7, 0.65, 1]]],
    [5.0, 0.2, [[494, -0.8, 0.7, 0], [494, 1.0, 0.6, 0], [429, 0.1, 1.2, 1], [495, -1.8, 0.4, 1]]],
    [6.0, 0.7, [[422, -1.2, 1.9, 0], [421, 1.6, 1.6, 0], [132, 0.2, 0.7, 1], [483, 2.6, 0.5, 1], [483, -2.5, 0.45, 1]]],
    [4.5, 0.2, [[429, 0.0, 1.3, 1], [483, -1.5, 0.5, 0], [495, 1.4, 0.4, 1]]],
    [5.5, 0.9, [[131, 0.0, 2.4, 0], [130, -1.8, 1.1, 1], [132, 1.8, 0.7, 1]]]], n: [
    [6.5, 0.4, [[422, -1.6, 1.9, 0], [131, 1.4, 2.0, 0], [130, -0.2, 1.3, 1], [483, 2.7, 0.5, 1]]],
    [6.0, 0.3, [[130, -1.4, 1.6, 0], [494, 1.0, 0.7, 0], [132, -2.6, 0.7, 1], [429, 1.8, 1.2, 1]]],
    [5.5, 0.2, [[421, 0.2, 1.7, 0], [423, -1.8, 0.5, 1], [495, 1.6, 0.4, 1], [483, 2.3, 0.45, 1]]]] },
  abyss: { g: ['#b4ae9c', '#96907f', '#666258'], rb: ['#2a2826', '#383634', '#201e1c'], rbK: 5, rbR: 2.1, r: [
    [7.0, 0.16, [[483, -2.2, 0.5, 0], [494, 0.4, 0.65, 0], [495, 1.8, 0.4, 1], [483, 2.8, 0.45, 1]]],
    [6.0, 0.12, [[494, -1.4, 0.7, 0], [132, 1.2, 0.6, 0], [495, -0.2, 0.4, 1]]],
    [8.0, 0.20, [[429, -1.6, 1.1, 1], [483, 0.6, 0.5, 0], [483, 1.4, 0.45, 0], [494, 2.9, 0.6, 0]]],
    [5.5, 0.10, [[495, -1.2, 0.4, 1], [495, 0.9, 0.36, 1], [483, 0.0, 0.5, 0]]],
    [6.5, 0.14, [[132, -1.8, 0.65, 0], [494, 0.2, 0.7, 0], [429, 1.9, 1.0, 1]]]], n: [
    [7.0, 0.14, [[494, -1.8, 0.7, 0], [483, 0.2, 0.5, 0], [132, 2.0, 0.65, 0], [495, -0.6, 0.4, 1]]],
    [6.0, 0.12, [[483, -1.4, 0.5, 0], [429, 0.8, 1.1, 1], [495, 2.2, 0.4, 1]]],
    [6.5, 0.10, [[495, -2.0, 0.4, 1], [494, 0.0, 0.65, 0], [483, 1.8, 0.5, 0]]]] },
  vent: { g: ['#3c3832', '#2a2826', '#1a1a1c'], rb: ['#b0a468', '#6a6250', '#34322e'], r: [
    [5.5, 0.8, [[180, -1.2, 1.5, 0], [180, 1.0, 1.3, 0], [435, -2.3, 0.5, 1], [480, 0.0, 0.35, 1], [480, 0.4, 0.3, 1], [480, 2.2, 0.35, 1]]],
    [5.0, 0.5, [[180, 0.0, 1.7, 0], [435, -1.4, 0.5, 1], [435, 1.5, 0.45, 1], [480, -0.4, 0.33, 1], [480, 2.1, 0.3, 1]]],
    [4.5, 0.3, [[480, -1.4, 0.36, 1], [480, -1.0, 0.3, 1], [480, -0.5, 0.34, 1], [480, 0.6, 0.32, 1], [435, 1.5, 0.5, 1], [180, 0.2, 1.1, 0]]]], n: [
    [5.5, 0.5, [[180, -1.0, 1.6, 0], [180, 1.2, 1.4, 0], [480, 0.0, 0.35, 1], [435, 2.3, 0.5, 1]]],
    [5.0, 0.3, [[180, 0.4, 1.5, 0], [435, -1.2, 0.5, 1], [480, 1.6, 0.33, 1], [480, -2.0, 0.3, 1]]]] },
};
(async () => { const out = path.join(__dirname, '..', 'assets', 'reef'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/tools/a3d_test.html?ids=1&nobake'); await p.waitForFunction(() => window.__done, null, { timeout: 60000 });
  const res = await p.evaluate(async ({ ZONES, USE }) => { const S = await import('/js/species.js'), A3 = await import('/js/a3d.js'), PX = 96, index = { px: PX, z: {} }, files = {}; let PAL = null;
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // one painting, cut to its own edges: { c, w, h } at about 420 px wide
    const ART = {}, art = (id) => { if (ART[id]) return ART[id]; const sp = S.SPECIES_BY_ID[id], t = mk(1100, 1100), x = t.getContext('2d'); x.translate(550, 550); A3.draw(x, sp, 300, { face: 1, side: 1, phase: 0, vit: 1, still: 1, time: 0, seed: 0, sea: true, water: [0.2, 0.42, 0.52], haze: 0, rim: 0.1, caus: 0, lamp: null });
      const d = t.getContext('2d').getImageData(0, 0, 1100, 1100).data; let x0 = 1100, x1 = 0, y0 = 1100, y1 = 0; for (let y = 0; y < 1100; y += 2) for (let xx = 0; xx < 1100; xx += 2) if (d[(y * 1100 + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const c = mk(x1 - x0 + 4, y1 - y0 + 4); c.getContext('2d').drawImage(t, x0 - 2, y0 - 2, c.width, c.height, 0, 0, c.width, c.height); return (ART[id] = { c, w: c.width, h: c.height }); };
    // (10.20.0) the corals, sponges and fans are the coral builder's pictures (tools/bake_coral.py, assets/coral): several of each kind, taken in turn
    const CORAL = { 126: 'staghorn', 127: 'brain', 128: 'anemone', 133: 'barrel', 415: 'blades', 416: 'table', 418: 'boulder', 419: 'blades', 420: 'fan', 421: 'wires', 428: 'tubes', 131: 'softred', 130: 'pale',
      /* (10.23.0) the kelp water's own life, grown with the same builder */ 121: 'oarweed', 120: 'sugarkelp', 123: 'eelgrass', 125: 'lettuce', 129: 'plumose', 425: 'greenanem', 426: 'tubeanem', 431: 'featherboa' }, CIDX = await (await fetch('/assets/coral/index.json?' + Date.now())).json(), CPIC = {};
    for (const kd in CIDX) for (let i = 0; i < CIDX[kd].length; i++) { const im = new Image(); im.src = `/assets/coral/${kd}_${i}.webp?` + Date.now(); await im.decode(); const c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); CPIC[kd + i] = { c, w: im.width, h: im.height }; }
    const pick = (id, n) => { const kd = CIDX[id] ? id : CORAL[id]; return kd && USE ? CPIC[kd + (n % CIDX[kd].length)] : art(id); };   /* (10.20.0, owner: "Make it bolder") in the game; CORAL=0 bakes the reef with the old paintings */
    const stamp = (x, id, cx, gy, wpx, flip, tint) => { const A = typeof id === 'object' ? id : art(id), k = wpx / A.w, h = A.h * k, t = mk(wpx + 2, h + 2), tx = t.getContext('2d'); tx.save(); if (flip < 0) { tx.translate(wpx, 0); tx.scale(-1, 1); } tx.drawImage(A.c, 0, 0, wpx, h); tx.restore(); if (tint) { tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = tint; tx.fillRect(0, 0, t.width, t.height); }
      x.fillStyle = 'rgba(8,14,16,0.34)'; x.beginPath(); x.ellipse(cx, gy + 1, wpx * 0.42, Math.max(4, wpx * 0.07), 0, 0, 7); x.fill(); /* its shadow where it meets the rock */ x.drawImage(t, cx - wpx / 2, gy - h + h * 0.035); return h; };
    // the mound of reef rock: an uneven heap of pale stone, pitted, crusted pink and ochre and furred green, darker below
    const mound = (x, W, gy, H, top) => { const n = 40, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(u * 3.1416), 0.55); pts.push([u * W, gy - top(u * W) * 1]); } x.beginPath(); x.moveTo(0, gy + PX * 1.3); for (const q of pts) x.lineTo(q[0], q[1]); x.lineTo(W, gy + PX * 1.3); x.closePath(); x.save(); x.clip();
      const g = x.createLinearGradient(0, gy - H * PX, 0, gy + PX); g.addColorStop(0, PAL.g[0]); g.addColorStop(0.5, PAL.g[1]); g.addColorStop(1, PAL.g[2]); x.fillStyle = g; x.fillRect(0, 0, W, gy + PX * 1.4);
      for (let i = 0; i < W * 0.5; i++) { const big = i % 5 === 0, u = rnd() * W, v = gy - H * PX + rnd() * (H * PX + PX * 1.1), r = big ? 16 + rnd() * 30 : 3 + rnd() * 8, q = rnd(); x.fillStyle = q < 0.34 ? `rgba(30,30,22,${big ? 0.12 : 0.22})` : q < 0.62 ? `rgba(214,206,170,${big ? 0.10 : 0.16})` : q < 0.76 ? `rgba(170,110,124,${big ? 0.12 : 0.16})` : q < 0.88 ? 'rgba(170,140,80,0.12)' : 'rgba(80,110,64,0.16)'; x.beginPath(); x.ellipse(u, v, r, r * (0.5 + rnd() * 0.4), rnd() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < W / 22; i++) { const u = rnd() * W, v = gy - top(u) * 0.8 + rnd() * PX * 0.7, r = 3 + rnd() * 7; x.fillStyle = 'rgba(14,16,12,0.6)'; x.beginPath(); x.ellipse(u, v, r, r * 0.6, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(220,214,180,0.3)'; x.beginPath(); x.ellipse(u, v + r * 0.6, r, r * 0.25, 0, 0, 7); x.fill(); }
      const sh = x.createLinearGradient(0, gy - PX * 0.2, 0, gy + PX * 1.2); sh.addColorStop(0, 'rgba(10,14,12,0)'); sh.addColorStop(1, 'rgba(10,14,12,0.5)'); x.fillStyle = sh; x.fillRect(0, 0, W, gy + PX * 1.4); x.restore();
      x.strokeStyle = 'rgba(232,226,196,0.35)'; x.lineWidth = 2; x.beginPath(); pts.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); };
    const rubble = (x, W, gy, n) => { for (let i = 0; i < n; i++) { const u = rnd() * W, v = gy + (rnd() - 0.35) * PX * 0.5, r = (2 + rnd() * rnd() * 11) * (PAL.rbR || 1), a = rnd() * 3; x.fillStyle = 'rgba(10,14,12,0.3)'; x.beginPath(); x.ellipse(u + 1, v + r * 0.4, r, r * 0.5, a, 0, 7); x.fill(); x.fillStyle = rnd() < 0.3 ? PAL.rb[0] : rnd() < 0.5 ? PAL.rb[1] : PAL.rb[2]; x.beginPath(); if (!PAL.rbR && rnd() < 0.3) { x.save(); x.translate(u, v); x.rotate(a); x.fillRect(-r * 1.4, -r * 0.25, r * 2.8, r * 0.5); x.restore(); } else { x.ellipse(u, v, r, r * 0.6, a, 0, 7); x.fill(); } } };
    // the edges melt away: the lower part and both ends fade to nothing, so the piece lies in the sand, not on it
    const melt = (c, gy) => { const x = c.getContext('2d'), W = c.width, H = c.height; x.globalCompositeOperation = 'destination-out'; let g = x.createLinearGradient(0, gy + PX * 0.1, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, gy + PX * 0.1, W, H); /* ('destination-in' wipes the whole canvas outside what is drawn) */
      for (const sd of [0, 1]) { g = x.createLinearGradient(sd ? W : 0, 0, sd ? W - PX * 0.9 : PX * 0.9, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(sd ? W - PX * 0.9 : 0, gy - PX * 0.05, PX * 0.9, H); } x.globalCompositeOperation = 'source-over'; };
    for (const zn in ZONES) { const Z = ZONES[zn]; PAL = Z; index.z[zn] = { r: [], n: [] }; for (const kind of ['r', 'n']) Z[kind].forEach(([wm, hm, items0], k) => { const BIG = { fan: 1.2, softred: 1.6, softtree: 1.6, anemone: 1.3, wires: 1.25, tubes: 1.15, barrel: 0.9, eelgrass: 1.5, lettuce: 1.5, plumose: 0.9, greenanem: 1.5, tubeanem: 1.5, sugarkelp: 1.15 }, bigOf = (id) => (USE && BIG[CIDX[id] ? id : CORAL[id]]) || 1; /* (owner: "Make it bolder") the fine kinds stand larger, as big fans and soft corals do */
      const items = items0.filter((it) => USE || typeof it[0] === 'number').map((it, i) => [pick(it[0], k * 2 + i), it[1], it[2] * bigOf(it[0]), ...it.slice(3)]); seed = 101 + k * 37 + zn.length * 7 + (kind === 'n' ? 500 : 0); const W = wm * PX, top0 = Math.max(hm, 0.1) * PX, tallest = Math.max(...items.map(([A, , w]) => (A.h / A.w) * w * PX)), gy = Math.ceil(tallest + top0 + 12), c = mk(W, gy + PX * 1.3), x = c.getContext('2d'), ph = [rnd() * 6, rnd() * 6, rnd() * 6];
      const top = (px) => { const u = px / W, e = Math.pow(Math.max(0, Math.sin(u * 3.1416)), 0.6); return top0 * e * (0.72 + 0.16 * Math.sin(u * 9 + ph[0]) + 0.12 * Math.sin(u * 23 + ph[1])) + 3 * Math.sin(u * 61 + ph[2]); };
      rubble(x, W, gy, wm * 5 * (PAL.rbK || 1)); for (const it of items.filter((q) => !q[3])) stamp(x, it[0], W / 2 + it[1] * PX, gy - top(W / 2 + it[1] * PX) * 0.9, it[2] * PX * 0.92, it[4] || (rnd() < 0.5 ? -1 : 1), 'rgba(36,84,104,0.30)');
      mound(x, W, gy, hm, top); for (const it of items.filter((q) => q[3]).sort((a, b2) => b2[2] - a[2])) stamp(x, it[0], W / 2 + it[1] * PX, gy - top(W / 2 + it[1] * PX) * 0.55, it[2] * PX, it[4] || (rnd() < 0.5 ? -1 : 1), null);
      rubble(x, W, gy + PX * 0.12, wm * 4 * (PAL.rbK || 1)); melt(c, gy); files[zn + '_' + kind + k] = c.toDataURL('image/webp', 0.9); index.z[zn][kind].push({ w: c.width, h: c.height, gy }); }); }
    return { files, index }; }, { ZONES, USE: process.env.CORAL !== '0' });
  let kb = 0; for (const k in res.files) { const buf = Buffer.from(res.files[k].split(',')[1], 'base64'); kb += buf.length; fs.writeFileSync(path.join(out, k + '.webp'), buf); }
  res.index.v = Date.now().toString(36); fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(res.index)); console.log(Object.keys(res.files).length, 'pictures', Math.round(kb / 1024), 'KB'); await b.close(); })();
