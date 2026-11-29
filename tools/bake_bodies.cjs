// (7.13.0, owner; 7.13.3 also the turned drawings of js/body_proj.js) bakes every species with a 2.5D body (js/bodies.js) into a sprite sheet: row 0 the swim stroke side on
// (6 frames, facing -x), row 1 the turn (yaw 15..165 degrees in 15s, the body curved into a C), as WebP in assets/bodies/,
// with assets/bodies/index.json (frame size, scale, the body's drawn length and centre). Made in advance, loaded by species
// as they are met (CLAUDE.md design rule 1). Run with the game served on 8765:
//   (cd /home/user/earldiver && python3 -m http.server 8765) &   NODE_PATH=$(npm root -g) node tools/bake_bodies.cjs [ids...]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'bodies'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 800, height: 600 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/README.md');
  const only = process.argv.slice(2).map(Number);
  const ids = await p.evaluate(async (only) => { const B = await import('/js/bodies.js'), S = (await import('/js/species.js')).SPECIES_BY_ID;
    const P = await import('/js/body_proj.js'); return Object.keys(S).map(Number).filter((id) => (B.hasBody(S[id]) || P.projected(S[id])) && (!only.length || only.includes(id))); }, only);
  const idxPath = path.join(OUT, 'index.json'), index = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, 'utf8')) : {};
  for (const id of ids) {
    const r = await p.evaluate(async (id) => { const B = await import('/js/bodies.js'), R = await import('/js/body3d.js'), S = (await import('/js/species.js')).SPECIES_BY_ID, sp = S[id];
      if (!B.hasBody(sp)) { // (7.13.3) the animal's own drawing, turned (js/body_proj.js): the turn row only
        const P = await import('/js/body_proj.js'), Lp = sp.len > 2.5 ? 320 : sp.len > 1 ? 224 : sp.len > 0.4 ? 160 : 112, q = P.projSheet(sp, Lp);
        return { url: q.canvas.toDataURL('image/webp', 0.9), meta: q.meta }; }
      const m = B.modelFor(sp); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, zz = 0; for (const v of m.V) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); zz = Math.max(zz, Math.abs(v[2])); }
      const lenPx = sp.len > 2.5 ? 384 : sp.len > 1 ? 256 : sp.len > 0.4 ? 192 : 128, /* (7.13.2) small fish small sheets */ ext = x1 - x0, scale = Math.round(lenPx / ext), pad = 0.06;
      const hw = Math.max(Math.abs(x0), Math.abs(x1), zz + 0.1) + pad, hh = Math.max(Math.abs(y0), Math.abs(y1)) + pad + 0.04;
      const W = Math.ceil(hw * 2 * scale / 2) * 2, H = Math.ceil(hh * 2 * scale / 2) * 2, cols = 11;
      const sheet = document.createElement('canvas'); sheet.width = W * cols; sheet.height = H * 2; const sx = sheet.getContext('2d');
      for (let f = 0; f < 6; f++) sx.drawImage(R.renderModel(m, { yaw: 0, phase: f / 6 * Math.PI * 2, swing: 1, W, H, scale }), f * W, 0);
      for (let f = 0; f < 11; f++) { const yaw = (15 + f * 15) * Math.PI / 180; sx.drawImage(R.renderModel(m, { yaw, phase: 0, swing: 0.4, bend: 0.35 * Math.sin((15 + f * 15) * Math.PI / 180), W, H, scale }), f * W, H); }
      return { url: sheet.toDataURL('image/webp', 0.88), meta: { W, H, scale, ext: +ext.toFixed(4), cx: +((x0 + x1) / 2).toFixed(4), cols, side: 6, turn: 11, step: 15 } }; }, id);
    fs.writeFileSync(path.join(OUT, id + '.webp'), Buffer.from(r.url.split(',')[1], 'base64'));
    index[id] = r.meta; process.stdout.write(id + ' ');
  }
  // (7.13.3) sheets of animals that no longer have one go
  if (!only.length) for (const k of Object.keys(index)) if (!ids.includes(+k)) { delete index[k]; try { fs.unlinkSync(path.join(OUT, k + '.webp')); } catch (e) { /* gone */ } }
  fs.writeFileSync(idxPath, JSON.stringify(index));
  console.log('\nbaked', ids.length, 'errors', errs.slice(0, 3)); await b.close();
})();
