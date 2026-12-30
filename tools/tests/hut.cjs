// (10.0.2) Margaret's hut (js/hut.js): the door is the shop and he breathes her pod's air there, in both of its states
// (down on its bad leg; level on the new timber). Usage: [PORT=8765] node hut.cjs W H outdir
// Starts a diver as pass.cjs does, puts him at the door the game reports, checks `atHut`, that his air comes back,
// taps the door's mark and expects the shop; a shot of each. Prints "hut door: ok" twice and "errors: []".
const { chromium } = require('playwright');
const W = +process.argv[2], H = +process.argv[3], OUT = process.argv[4], BATCH = {}, Q = '';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().replace(/^.*?8765/, '')); });
  const wait = (ms) => p.waitForTimeout(ms), tap = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y));
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const tapEl = async (sel) => { const r = await p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel); if (!r) return false; await tap(r[0], r[1]); return true; };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell' + (Q ? '&' + Q : '')); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 60000 }); await wait(3000);
  if (BATCH.boot) { await shot('00-title'); }
  await tap(W / 2, H / 2); await wait(1500); if (BATCH.boot) await shot('01-slots');
  for (let k = 0; k < 4 && !(await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent))); k++) { await tapEl('#slots .slot'); await wait(1800); }
  if (BATCH.boot) await shot('02-creator');
  await wait(1600); /* (10.0.0) the creator slides in: its Skip is tapped once it has stopped */
  const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tap(skip[0], skip[1]); await wait(3500);
  for (let k = 0; k < 12; k++) { const on = await p.evaluate(() => { const o = document.getElementById('opening'); return !!(o && !o.hidden && !o.classList.contains('lift')); }); if (!on && k > 2) break; if (on) { if (BATCH.boot) await shot('03-opening' + k); await tap(W / 2, H / 2); } await wait(1400); }
  await p.waitForFunction(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); }, null, { timeout: 60000 }).catch(() => {});
  if (BATCH.boot) await shot('04-welcome');
  await tapEl('#confirm .cf-no') || await tapEl('#confirm .cf-yes'); await wait(1500);
  if (BATCH.boot) await shot('05-deck');
  await p.evaluate(() => { window.X = window.__earl; X.stage(12, { lamp: false }); X.g.noDeath = true; setInterval(() => { const P = X.profile; if (P) delete P.lvlWait; }, 100); });
  await wait(1500);
  for (const [name, owed] of [['sag', 1000], ['fixed', 600]]) {
    const r = await p.evaluate(async (owed) => { const X = window.__earl, g = X.g, P = X.profile, Hm = await import('/js/hut.js'), L = X.place('hut'); P.story = P.story || {}; P.story.owed = owed;
      const D = Hm.hutDoorAt(g.world, L.x, P.story); X.stage(28, { lamp: false, stay: true }); g.time = 100; g.earl.x = D.x; g.earl.y = D.y; g.earl.vx = g.earl.vy = 0; g.earl.o2 = 5;
      return { tilt: Hm.hutFrame(g.world, L.x, P.story).th, door: [D.x - L.x, D.y - L.y] }; }, owed);
    await wait(2500); await shot('door_' + name);
    const s = await p.evaluate(() => { const X = window.__earl, g = X.g, t = (X.renderer.tapRects || [])[0]; return { atHut: !!g.earl.atHut, o2: g.earl.o2, marks: (g.tapMarks || []).map((m) => m.what), tap: t ? [t.x + t.w / 2, t.y + t.h / 2] : null }; });
    if (s.tap) await tap(s.tap[0], s.tap[1]); await wait(2200); await shot('shop_' + name);
    const open = await p.evaluate(() => { const X = window.__earl, o = !!(X.ui.catalogOpen && X.ui.catalogOpen()); if (o) X.ui.toggleCatalog(false); return o; }); await wait(800);
    console.log('hut door: ' + (s.atHut && s.o2 > 20 && s.marks[0] === 'hut' && open ? 'ok' : 'FAILED'), name, JSON.stringify({ ...r, ...s, open }));
  }
  console.log('errors:', JSON.stringify(errs.slice(0, 8))); await b.close();
})();
