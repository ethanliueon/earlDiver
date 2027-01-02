// (10.23.0) Every family's cast row at each tier it has, drawn by the game's own drawCast at its hold, on one sheet:
// the check that no two skills cast the same row (owner: "no duplicates means no repeats exactly") and that every row is centred and evenly spaced.
//   node tools/tests/castsheet.cjs <out.png>        (the game served at localhost:PORT, default 8765)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || 'castsheet.png', port = process.env.PORT || 8765;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 } });
  await p.goto(`http://localhost:${port}/index.html?noshell`);
  await p.waitForTimeout(2500);
  const res = await p.evaluate(async () => {
    const SC = await import('./js/skillcast.js'), AB = await import('./js/abilities.js');
    await document.fonts.load('40px Hiero');
    const fams = {};
    for (const [f, T] of Object.entries(AB.ABILITY_DEFS)) for (const [t, d] of Object.entries(T)) (fams[f] = fams[f] || {})[t] = { ...d, fam: f, tier: t, pure: AB.PURE ? AB.PURE.has(f) : d.pure };
    const tiers = ['rare', 'exotic', 'legendary', 'mythical'], names = Object.keys(fams), cw = 380, ch = 110, H = 330, W = 717;
    const c = document.createElement('canvas');
    c.width = 80 + cw * 4; c.height = ch * names.length;
    const x = c.getContext('2d');
    x.fillStyle = '#0a1018'; x.fillRect(0, 0, c.width, c.height);
    const seenA = {}, dup = [];
    names.forEach((f, r) => {
      x.fillStyle = '#9ab'; x.font = '13px sans-serif'; x.fillText(f, 4, r * ch + ch / 2);
      tiers.forEach((t, k) => {
        const d = fams[f][t]; if (!d) return;
        { const row = t + ':' + SC.castSigns(d).join(' '); if (seenA[row]) dup.push(row + ' (' + seenA[row] + ', ' + f + ')'); seenA[row] = f; }
        const big = document.createElement('canvas'); big.width = W; big.height = H;
        SC.drawCast(big.getContext('2d'), W, H, { t0: 0, signs: SC.castSigns(d), tier: t }, null, 1.15);
        const sh = 150, sw = sh * (cw / ch);
        x.drawImage(big, W / 2 - sw / 2, H / 2 - sh / 2, sw, sh, 80 + k * cw, r * ch, cw, ch);
        x.strokeStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.moveTo(80 + k * cw + cw / 2, r * ch); x.lineTo(80 + k * cw + cw / 2, r * ch + 6); x.stroke();
      });
    });
    return { url: c.toDataURL('image/png'), dup, n: names.length };
  });
  require('fs').writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64'));
  console.log('families:', res.n, 'rows cast by two skills:', JSON.stringify(res.dup));
  await b.close();
})();
