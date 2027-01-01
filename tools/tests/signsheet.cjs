// (10.19.0) Sheets of the exotic and legendary gear for placing their signs (js/tier_fx.js LEG_MARKS, EXO_MARKS):
//   node tools/tests/signsheet.cjs <outdir> [grid]     one sheet a kind; with `grid`, a tenth-of-the-picture grid over each
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2], GRID = process.argv[3] === 'grid';
(async () => { fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 500 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  const SNAP = {}; const kinds = ['net', 'fins', 'tank', 'bag', 'suit', 'cam', 'helmet'];
  for (const kind of kinds) { const url = await p.evaluate(async ([kind, GRID]) => { const I = await import('./js/items.js'), Hm = await import('./js/helmets.js'), C = await import('./js/catalog.js'); await document.fonts.load('20px Hiero').catch(() => {});
      const list = kind === 'helmet' ? Object.values(Hm.HELMET_BY_ID).filter((h) => h.rarity === 'exotic' && h.look !== undefined || h.rarity === 'exotic').filter((h) => !/^chest/.test(h.id)) : Object.values(I.ITEMS).filter((it) => it.kind === kind && it.rarity === 'exotic');
      const w = GRID ? 360 : 480, h = GRID ? 216 : 288, cols = GRID ? 4 : 3, rows = Math.ceil(list.length / cols); const c = document.createElement('canvas'); c.width = cols * w; c.height = rows * (h + 22); const x = c.getContext('2d'); x.fillStyle = '#0b1018'; x.fillRect(0, 0, c.width, c.height);
      const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
      for (const [i, it] of list.entries()) { const ox = (i % cols) * w, oy = Math.floor(i / cols) * (h + 22); const im = await load(C.pictureOf(kind, kind === 'helmet' ? it.id : it, w, h, true)); if (im) x.drawImage(im, ox, oy);
        if (GRID) { x.strokeStyle = 'rgba(255,255,255,0.16)'; x.lineWidth = 1; x.font = '9px sans-serif'; x.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 1; k < 10; k++) { x.beginPath(); x.moveTo(ox + k * w / 10, oy); x.lineTo(ox + k * w / 10, oy + h); x.moveTo(ox, oy + k * h / 10); x.lineTo(ox + w, oy + k * h / 10); x.stroke(); x.fillText(k, ox + k * w / 10 + 1, oy + 9); x.fillText(k, ox + 1, oy + k * h / 10 - 1); } }
        x.fillStyle = '#cfc8b4'; x.font = '13px sans-serif'; x.fillText(it.id + '  ' + it.name, ox + 6, oy + h + 15); }
      return c.toDataURL('image/png'); }, [kind, GRID]);
    if (process.argv[3] === 'snap') { /* each sign is moved, by a few pixels at most, to where the most of it lies on the thing itself */
      Object.assign(SNAP, await p.evaluate(async (kind) => { const I = await import('./js/items.js'), C = await import('./js/catalog.js'), E = await import('./js/exo_marks.js'); const out = {}, w = 360, h = 216;
        const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = src; });
        for (const id of Object.keys(E.EXO_MARKS)) { const it = kind === 'helmet' ? (/^h_/.test(id) ? id : null) : I.ITEMS[id] && I.ITEMS[id].kind === kind ? I.ITEMS[id] : null; if (!it) continue; const m = E.EXO_MARKS[id][0];
          const im = await load(C.pictureOf(kind, it, w, h, true)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h).data;
          const hs = Math.round(m.s * h * 0.5), cov = (cx, cy) => { let n = 0, t = 0; for (let yy = cy - hs; yy <= cy + hs; yy++) for (let xx = cx - hs; xx <= cx + hs; xx++) { t++; if (xx >= 0 && yy >= 0 && xx < w && yy < h && d[(yy * w + xx) * 4 + 3] > 215) n++; } return n / t; };
          const x0 = Math.round(m.x * w), y0 = Math.round(m.y * h); let best = [cov(x0, y0), x0, y0]; const base = best[0];
          for (let dy = -13; dy <= 13; dy++) for (let dx = -12; dx <= 12; dx++) { const v = cov(x0 + dx, y0 + dy) - 0.004 * Math.hypot(dx, dy); if (v > best[0] + 0.001) best = [v, x0 + dx, y0 + dy]; }
          out[id] = [+(best[1] / w).toFixed(3), +(best[2] / h).toFixed(3), +base.toFixed(2), +cov(best[1], best[2]).toFixed(2)]; }
        return out; }, kind)); }
    fs.writeFileSync(`${OUT}/${kind}.png`, Buffer.from(url.split(',')[1], 'base64')); }
  if (process.argv[3] === 'snap') fs.writeFileSync(`${OUT}/snap.json`, JSON.stringify(SNAP));
  console.log('errors:', JSON.stringify(errs)); await b.close(); })();
