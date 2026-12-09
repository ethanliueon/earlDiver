// (9.18.1, owner: "borrow the games own animals for shoal and siphon") the skill coins' animals are the game's own
// paintings, drawn once by the game's renderer (a3d.drawAs: the photo-painted model where there is one, the squid's own
// painter otherwise) and baked here into assets/ui/skill, side on, facing right, on a clear ground.
// Run with the game served at localhost:8765: node tools/bake_skill_animals.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'ui', 'skill');
const LIST = [['angler', 100, 1.0], ['school', +(process.env.SCHOOL || 38), 1.0], ['squid', 148, 1.0], ['colossal', 350, 1.0]];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  for (const [name, id] of LIST) {
    const url = await p.evaluate(async ([id]) => { const A = await import('/js/a3d.js'), S = await import('/js/species.js'); const sp = S.SPECIES_BY_ID[id]; if (!sp) return null;
      const c = document.createElement('canvas'); c.width = 1400; c.height = 1100; const x = c.getContext('2d'); x.translate(700, 600); x.scale(-1, 1); // drawAs faces left: turned to face right
      for (let k = 0; k < 6; k++) { x.clearRect(-700, -600, 1400, 1100); A.drawAs(x, sp, 560, 0.4, 0.6); await new Promise((r) => setTimeout(r, 150)); } // (its model built over a few draws)
      // trim to what was drawn
      const d = x.getImageData(0, 0, 1400, 1100).data; let x0 = 1400, y0 = 1100, x1 = 0, y1 = 0; for (let y = 0; y < 1100; y++) for (let xx = 0; xx < 1400; xx++) if (d[(y * 1400 + xx) * 4 + 3] > 8) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 <= x0) return 'empty'; const o = document.createElement('canvas'); o.width = x1 - x0 + 9; o.height = y1 - y0 + 9; o.getContext('2d').drawImage(c, x0 - 4, y0 - 4, o.width, o.height, 0, 0, o.width, o.height); return o.toDataURL(); }, [id]);
    if (!url || url === 'empty') { console.log(name, id, url); continue; }
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log('baked', name, id);
  }
  await b.close(); })();
