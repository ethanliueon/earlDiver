// (9.25.0, the pass's step 7) A clip of the tier effects for the owner (PLAN_V9_MASTER part 6): one item, the Black
// Lung, at each tier, side by side, moving: common and rare plain; unique an oily sheen crossing it; exotic its signs
// cut and lit in cornflower, light running along their strokes, pinpricks on its edges; legendary its signs alive in
// sky blue, light leaking from its own seams (the darkest lines inside it), slivers rising from its upper edge and
// clinging to it. Every effect follows the item's shape (its pixels); none is a ring round it. Mythical is decided later.
// Serve the game at localhost:8765. Usage: node tools/tier_clip.cjs -> docs/v9_record/clip_tier_effects.mp4
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 560 } });
  await p.goto('http://localhost:8765/index.html?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 90000 });
  await p.evaluate(async () => {
    const cat = await import('/js/catalog.js'), it = await import('/js/items.js'), fx = await import('/js/tier_fx.js'), sc = await import('/js/scrolls.js');
    const v0 = it.ITEMS.blacklung, W = 380, H = 279;
    const marksKeep = fx.LEG_MARKS.blacklung; delete fx.LEG_MARKS.blacklung; // the Black Lung's own painting, its signs held back for the plain tiers
    const url = cat.pictureOf(v0.kind, Object.assign({}, v0, { rarity: 'common' }), W, H, true); fx.LEG_MARKS.blacklung = marksKeep; /* its painter's own sparks off too: the tiers bring their own */ const im = new Image(); await new Promise((r) => { im.onload = r; im.src = url; });
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const item = mk(); item.getContext('2d').drawImage(im, 0, 0);
    const cut = (col) => { const c = mk(), x = c.getContext('2d'); x.drawImage(item, 0, 0); fx.cutMarks(x, W, H, fx.LEG_MARKS.blacklung, col); return c; };
    const exo = cut([120, 150, 230]), leg = cut(fx.SKY);
    // the seams: the item's darkest thin lines (darker than the ground round them), as a mask
    const seam = mk(); { const d = item.getContext('2d').getImageData(0, 0, W, H).data, out = seam.getContext('2d').createImageData(W, H), L = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 200) continue; const l = L(i), m = (L(i - 8) + L(i + 8) + L(i - W * 8) + L(i + W * 8)) / 4; const k = Math.max(0, Math.min(1, (m - l - 6) / 22)); out.data[i] = 255; out.data[i + 1] = 255; out.data[i + 2] = 255; out.data[i + 3] = k * 255; }
      seam.getContext('2d').putImageData(out, 0, 0); }
    // the upper edge, for the slivers to rise from
    const edge = []; { const d = item.getContext('2d').getImageData(0, 0, W, H).data; for (let x = 4; x < W - 4; x += 3) for (let y = 2; y < H - 2; y++) if (d[(y * W + x) * 4 + 3] > 160) { edge.push([x, y]); break; } }
    const tint = (src, col, a, comp = 'source-atop') => { const c = mk(), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = comp; x.fillStyle = `rgba(${col},${a})`; x.fillRect(0, 0, W, H); return c; };
    window.__tierFrame = (t) => {
      const S = document.getElementById('tc') || Object.assign(document.body.appendChild(document.createElement('canvas')), { id: 'tc', width: 1200, height: 560 }); S.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
      const x = S.getContext('2d'); x.fillStyle = '#0d1114'; x.fillRect(0, 0, 1200, 560);
      const cells = [['Common', item, null], ['Rare', item, null], ['Unique', item, 'unique'], ['Exotic', exo, 'exotic'], ['Legendary', leg, 'legendary']];
      const pos = [[20, 0], [410, 0], [800, 0], [215, 280], [605, 280]];
      cells.forEach(([nm, src, k], i) => { const [ox, oy] = pos[i]; const L = mk(), lx = L.getContext('2d'); lx.drawImage(src, 0, 0);
        if (k === 'unique') { // an oily sheen: a band of shifting colour crossing the item, only on it
          const band = mk(), bx = band.getContext('2d'), q = ((t * 0.35) % 1.6) - 0.3, g = bx.createLinearGradient(W * (q - 0.3), 0, W * (q + 0.3), H);
          g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(150,110,190,0.32)'); g.addColorStop(0.5, 'rgba(110,170,150,0.36)'); g.addColorStop(0.65, 'rgba(120,140,210,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          bx.fillStyle = g; bx.fillRect(0, 0, W, H); bx.globalCompositeOperation = 'destination-in'; bx.drawImage(item, 0, 0); lx.globalCompositeOperation = 'lighter'; lx.drawImage(band, 0, 0); lx.globalCompositeOperation = 'source-over'; }
        if (k === 'exotic' || k === 'legendary') { // the signs' light running along their strokes: a bright front sweeping across each, over and over
          const col = k === 'exotic' ? '120,150,230' : '150,212,240', marks = fx.LEG_MARKS.blacklung;
          for (const [mi, m] of marks.entries()) { const fs = m.s * H, cx = m.x * W, cy = m.y * H, ph = ((t * 0.6 + mi * 0.5) % 1.4) - 0.2, G = mk(), gx = G.getContext('2d');
            gx.save(); gx.translate(cx, cy); gx.font = `${fs}px Hiero`; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillStyle = `rgba(${col},1)`; gx.strokeStyle = `rgba(${col},1)`; gx.lineWidth = fs * 0.045; gx.fillText(sc ? (window.__HG || {})[m.n] || '' : '', 0, 0); gx.restore();
            const sweep = gx.createLinearGradient(cx, cy + fs * 0.6, cx, cy - fs * 0.6); sweep.addColorStop(Math.max(0, ph - 0.25), 'rgba(0,0,0,0)'); sweep.addColorStop(Math.min(1, Math.max(0, ph)), 'rgba(0,0,0,1)'); sweep.addColorStop(Math.min(1, ph + 0.25), 'rgba(0,0,0,0)');
            gx.globalCompositeOperation = 'destination-in'; gx.fillStyle = sweep; gx.fillRect(0, 0, W, H);
            lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = k === 'legendary' ? 0.95 : 0.75; lx.drawImage(G, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }
          // pinpricks on its edges, twinkling one at a time
          for (let j = 0; j < (k === 'legendary' ? 6 : 4); j++) { const e = edge[(j * 37 + Math.floor(t * 1.5 + j)) % edge.length], a = Math.max(0, Math.sin((t * 1.5 + j * 0.37) % 1 * Math.PI)); lx.globalCompositeOperation = 'lighter'; sc.glint(lx, e[0], e[1] + 2, 5, a * 0.9, 0.3, k === 'exotic' ? [180, 196, 240] : [196, 232, 248]); lx.globalCompositeOperation = 'source-over'; } }
        if (k === 'legendary') { // light leaking from its seams, breathing, brighter where a slow wave passes
          const sl = mk(), sx = sl.getContext('2d'); sx.drawImage(seam, 0, 0); sx.globalCompositeOperation = 'source-in'; const wv = sx.createLinearGradient(0, 0, W, 0), q = (t * 0.25) % 1; wv.addColorStop(0, 'rgba(150,212,240,0.25)'); wv.addColorStop(Math.max(0.01, q - 0.15), 'rgba(150,212,240,0.25)'); wv.addColorStop(q, 'rgba(190,232,250,0.9)'); wv.addColorStop(Math.min(0.99, q + 0.15), 'rgba(150,212,240,0.25)'); wv.addColorStop(1, 'rgba(150,212,240,0.25)'); sx.fillStyle = wv; sx.fillRect(0, 0, W, H);
          lx.globalCompositeOperation = 'lighter'; lx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 1.7); lx.drawImage(sl, 0, 0); lx.globalAlpha = 1;
          // slivers rising off its upper edge, clinging close, fading as they go
          for (let j = 0; j < 9; j++) { const ph = (t * 0.45 + j * 0.111) % 1, e = edge[(j * 53) % edge.length], px = e[0] + Math.sin(t + j) * 3, py = e[1] - ph * 26; sc.glint(lx, px, py, 4 + 3 * (1 - ph), Math.sin(ph * Math.PI) * 0.85, -Math.PI / 2 + Math.sin(j) * 0.2, [196, 232, 248]); }
          lx.globalCompositeOperation = 'source-over'; }
        x.drawImage(L, ox, oy); x.fillStyle = ['#a0a0a0', '#7fb07a', '#b08ad0', '#7894e6', '#96d4f0'][i]; x.font = '600 20px "Alegreya SC", serif'; x.textAlign = 'center'; x.fillText(nm, ox + W / 2, oy + 26); });
    };
    const h = await import('/js/hiero.js'); window.__HG = h.HG;
  });
  fs.mkdirSync('/tmp/tierclip', { recursive: true });
  const N = 150; for (let i = 0; i < N; i++) { await p.evaluate((t) => window.__tierFrame(t), i / 30); await p.screenshot({ path: `/tmp/tierclip/f${String(i).padStart(4, '0')}.png`, clip: { x: 0, y: 0, width: 1200, height: 560 } }); }
  await b.close();
  execSync('ffmpeg -y -loglevel error -framerate 30 -i /tmp/tierclip/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 docs/v9_record/clip_tier_effects.mp4');
  console.log('clip written');
})();
