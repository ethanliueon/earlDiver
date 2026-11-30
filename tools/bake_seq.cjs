// (7.26.1) Bakes every posed sequence (PAINTED's seq) into files, so nothing of it is painted on the phone:
//   assets/seq/<id>_a.webp  the poses' pictures on one sheet        assets/seq/<id>_n.webp  their relief (normals, gloss)
//   assets/seq/<id>_z.png   their heights (red and blue: 16 bits) and coverage (green), a quarter of the size
//   assets/seq/index.json   each sheet's layout
// Run with the game served on localhost:8765:   node tools/bake_seq.cjs [ids]      (after any change to a posed painter)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const out = path.join(__dirname, '..', 'assets', 'seq'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto('http://localhost:8765/tools/a3d_test.html?ids=1&nobake'); await p.waitForFunction(() => window.__done, null, { timeout: 60000 });
  const ids = await p.evaluate(async (only) => { const PT = await import('/js/a3d_paint.js'); return Object.keys(PT.PAINTED).map(Number).filter((id) => PT.PAINTED[id] && PT.PAINTED[id].seq && id < 900000 && (!only.length || only.includes(id))); }, (process.argv[2] || '').split(',').filter(Boolean).map(Number));
  const idxFile = path.join(out, 'index.json'), index = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {};
  for (const id of ids) { const r = await p.evaluate(async (id) => { const PT = await import('/js/a3d_paint.js'), S = await import('/js/species.js'), A3 = await import('/js/a3d.js'), PD = PT.PAINTED[id], sp = S.SPECIES_BY_ID[id];
      const poses = []; for (const k in PD.seq) poses.push(...PD.seq[k].poses); const n = poses.length, first = PD.paint(poses[0]), cw = A3.seqCell(sp, first.aspect), ch = Math.round(cw * first.aspect), cols = Math.floor(2048 / cw), rows = Math.ceil(n / cols), p2 = (v) => { let q = 64; while (q < v) q *= 2; return q; };
      const W = 2048, H = p2(rows * ch), zw = cw / 4, zh = Math.round(ch / 4), ZM = 0.25, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, alb = mk(W, H), nrm = mk(W, H), zc = mk(cols * zw, rows * zh), zx = zc.getContext('2d'), zi = zx.createImageData(zc.width, zc.height);
      poses.forEach((pose, k) => { const A = k ? PD.paint(pose) : first, cx = (k % cols) * cw, cy = Math.floor(k / cols) * ch; alb.getContext('2d').drawImage(A.albedo, cx + 2, cy + 2, cw - 4, ch - 4); nrm.getContext('2d').drawImage(A.normal, cx + 2, cy + 2, cw - 4, ch - 4);
        for (let y = 0; y < zh; y++) for (let x = 0; x < zw; x++) { const u = (x + 0.5) / zw, v = (y + 0.5) / zh, z = Math.round(Math.min(1, Math.max(0, A.zAt(u, v) / ZM)) * 65535), i = ((Math.floor(k / cols) * zh + y) * zc.width + (k % cols) * zw + x) * 4; zi.data[i] = z >> 8; zi.data[i + 1] = Math.round(Math.min(1, Math.max(0, A.aAt(u, v))) * 255); zi.data[i + 2] = z & 255; zi.data[i + 3] = 255; } });
      zx.putImageData(zi, 0, 0);
      return { a: alb.toDataURL('image/webp', 0.9), nm: nrm.toDataURL('image/webp', 0.92), z: zc.toDataURL('image/png'), meta: { n, cols, cw, ch, zw, zh, W, H, aspect: first.aspect, zmax: ZM } }; }, id);
    const w = (suf, d) => fs.writeFileSync(path.join(out, id + suf), Buffer.from(d.split(',')[1], 'base64')); w('_a.webp', r.a); w('_n.webp', r.nm); w('_z.png', r.z);
    r.meta.v = Date.now().toString(36); index[id] = r.meta; console.log(id, r.meta.n, 'poses', Math.round((r.a.length + r.nm.length + r.z.length) * 0.75 / 1024), 'KB'); }
  fs.writeFileSync(idxFile, JSON.stringify(index)); await b.close(); })();
