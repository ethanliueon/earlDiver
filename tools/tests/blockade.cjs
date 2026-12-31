// (10.0.0) The blockade at the trench's mouth, played by taps: node tools/tests/blockade.cjs W H outdir [run]
// Puts a diver at the step, swims him to the line, photographs the ring, the talk, the chase and how it ends. With
// `run` he swims east and gets clear; without it he stays and is caught. Prints "caught" or "got clear".
const { chromium } = require('playwright');
const W = +process.argv[2], H = +process.argv[3], OUT = process.argv[4], RUN = process.argv[5] === 'run'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...(process.env.VIDEO ? { recordVideo: { dir: OUT, size: { width: W, height: H } } } : {}) /* (10.0.27) VIDEO=1 records the run; 'video from' prints where the scene starts in it */ })).newPage();
  const T0 = Date.now();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const wait = (ms) => p.waitForTimeout(ms), tap = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y)), shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const at = (sel) => p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel);
  const tapEl = async (sel) => { const r = await at(sel); if (!r) return false; await tap(r[0], r[1]); return true; };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 60000 }); await wait(3000);
  await tap(W / 2, H / 2); await wait(1500);
  for (let k = 0; k < 4 && !(await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent))); k++) { await tapEl('#slots .slot'); await wait(1800); }
  await wait(1600);
  const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tap(skip[0], skip[1]);
  await wait(2500); for (let k = 0; k < 14; k++) { await tap(W / 2, H * 0.3); await wait(700); } /* the opening's lines */ for (let k = 0; k < 6; k++) { if (await tapEl('#confirm .cf-no, #confirm .cf-yes')) await wait(900); else break; }
  const D = 1300;
  await p.evaluate((D) => { const X = window.__earl, P = X.profile, M = X.hud.questMain, Q = P.quests; Q.main = M.findIndex((m) => m.id === 'o_blocked'); Q.mainProg = 0; P.story = P.story || {}; P.story.taken = P.story.taken || {}; P.story.taken.o_blocked = true; X.stage(D, { lamp: true }); X.g.earl.x = 3509 + 60; X.g.earl.y = D; }, D);
  console.log('video from', ((Date.now() - T0) / 1000).toFixed(1), 's');
  await wait(1500); console.log('placed', await p.evaluate((D) => { const g = window.__earl.g, e = g.earl, W = g.world; let y = D; for (const dx of [20, 28, 34, 40]) y = Math.min(y, W.floorAt(3509 + dx) - 22); e.x = 3509 + 34; e.y = y; e.vx = e.vy = 0; return [e.x, Math.round(y), [0, 20, 34, 60].map((d) => Math.round(W.floorAt(3509 + d)))].join(' '); }, D));
  const st = () => p.evaluate(() => { const g = window.__earl.g, t = document.getElementById('storytalk'); return { ph: g.blk ? g.blk.ph : null, how: g.blk && g.blk.how, talk: !!(t && !t.hidden), x: Math.round(g.earl.x), seen: !!(window.__earl.profile.story && window.__earl.profile.story.blockSeen), fade: !!g.fading }; });
  let n = 0, last = null, out = null, chaseShots = 0;
  for (let k = 0; k < 220 && !out; k++) {
    const s = await st();
    if (s.ph !== last) { last = s.ph; await shot('k' + String(n++).padStart(2, '0') + '-ph' + String(s.ph).replace('.', '_')); }
    if (s.talk) { if (n < 30) await shot('k' + String(n++).padStart(2, '0') + '-talk'); const r = await at('#storytalk .tk-acts button'); if (r) await tap(r[0], r[1]); else await tap(W / 2, H * 0.3); await wait(450); await tap(W / 2, H * 0.3); await wait(1200);
      continue; }
    if (s.ph === 4) { if (RUN) await p.evaluate(() => { const e = window.__earl.g.earl; e.vx = 3.2; e.x += 0.9; }); if (chaseShots < 4 && k % 3 === 0) { chaseShots++; await shot('k' + String(n++).padStart(2, '0') + '-chase'); } }
    if (s.ph === 5 && s.seen && !s.talk) out = s.how === 'clear' ? 'got clear' : 'caught';
    await wait(RUN ? 120 : 500);
  }
  await wait(1500); await shot('k99-end'); console.log(out || 'DID NOT end', JSON.stringify(await st())); console.log('errors:', JSON.stringify(errs)); await b.close();
})();
