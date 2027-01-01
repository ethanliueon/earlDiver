// (10.7.0, owner: "baking the animals, yes, go ahead") Bakes every painted animal that has no posed sequence into files,
// in the format tools/bake_seq.cjs uses for the posed ones, so that no animal is painted on the phone:
//   assets/seq/<id>_a.webp its picture   assets/seq/<id>_n.webp its relief   assets/seq/<id>_z.png its heights and coverage
//   assets/seq/index.json  one entry each, marked `single` (one picture, the whole of each file)
// Run with the game served on localhost:8765:   node tools/bake_animals.cjs [ids]     (after any change to a painter)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const out = path.join(__dirname, '..', 'assets', 'seq'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/tools/a3d_test.html?ids=1&nobake'); await p.waitForFunction(() => window.__done, null, { timeout: 60000 });
  const only = (process.argv[2] || '').split(',').filter(Boolean).map(Number);
  const ids = await p.evaluate(async (only) => { const PT = await import('/js/a3d_paint.js'), S = await import('/js/species.js'); return Object.keys(PT.PAINTED).map(Number).filter((id) => PT.PAINTED[id] && !PT.PAINTED[id].seq && S.SPECIES_BY_ID[id] && (!only.length || only.includes(id))); }, only);
  const idxFile = path.join(out, 'index.json'), index = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {}; let tot = 0, n = 0; const t0 = Date.now();
  for (const id of ids) { let r; try { r = await p.evaluate(async (id) => { const PT = await import('/js/a3d_paint.js'), PD = PT.PAINTED[id], A = PD.paint();
      const zw = 160, zh = Math.max(16, Math.round(160 * A.aspect)), ZM = 0.25, zc = document.createElement('canvas'); zc.width = zw; zc.height = zh; const zx = zc.getContext('2d'), zi = zx.createImageData(zw, zh);
      for (let y = 0; y < zh; y++) for (let x = 0; x < zw; x++) { const u = (x + 0.5) / zw, v = (y + 0.5) / zh, z = Math.round(Math.min(1, Math.max(0, A.zAt(u, v) / ZM)) * 65535), i = (y * zw + x) * 4; zi.data[i] = z >> 8; zi.data[i + 1] = Math.round(Math.min(1, Math.max(0, A.aAt(u, v))) * 255); zi.data[i + 2] = z & 255; zi.data[i + 3] = 255; }
      zx.putImageData(zi, 0, 0);
      return { a: A.albedo.toDataURL('image/webp', 0.88), nm: A.normal.toDataURL('image/webp', 0.9), z: zc.toDataURL('image/png'), meta: { n: 1, cols: 1, single: 1, cw: A.albedo.width, ch: A.albedo.height, zw, zh, W: A.albedo.width, H: A.albedo.height, aspect: A.aspect, zmax: ZM } }; }, id); } catch (e) { console.log(id, 'FAILED', String(e.message).slice(0, 120)); continue; }
    const w = (suf, d) => fs.writeFileSync(path.join(out, id + suf), Buffer.from(d.split(',')[1], 'base64')); w('_a.webp', r.a); w('_n.webp', r.nm); w('_z.png', r.z);
    const kb = Math.round((r.a.length + r.nm.length + r.z.length) * 0.75 / 1024); tot += kb; n++; r.meta.v = Date.now().toString(36); index[id] = r.meta; if (n % 25 === 0 || only.length) console.log(n, '/', ids.length, 'id', id, kb, 'KB; total', Math.round(tot / 1024), 'MB;', Math.round((Date.now() - t0) / 1000), 's'); }
  fs.writeFileSync(idxFile, JSON.stringify(index)); console.log('baked', n, 'animals,', Math.round(tot / 1024), 'MB'); await b.close(); })();
