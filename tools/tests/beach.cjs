// (10.0.0) The opening on the beach, played by taps: node tools/tests/beach.cjs W H outdir
// Photographs the waking, the talk, the gift, the bag lesson and the tutorial's card; prints "reached the welcome card".
const { chromium } = require('playwright');
const W = +process.argv[2], H = +process.argv[3], OUT = process.argv[4]; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const wait = (ms) => p.waitForTimeout(ms), tap = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y)), shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const at = (sel) => p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel);
  const tapEl = async (sel) => { const r = await at(sel); if (!r) return false; await tap(r[0], r[1]); return true; };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell&beach'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 60000 }); await wait(3000);
  await tap(W / 2, H / 2); await wait(1500);
  for (let k = 0; k < 4 && !(await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent))); k++) { await tapEl('#slots .slot'); await wait(1800); }
  await wait(1600); /* (10.0.0) the creator slides in: its Skip is tapped once it has stopped */
  const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tap(skip[0], skip[1]);
  await wait(2500); await shot('b00-black'); await wait(2600); await shot('b01-waking'); await wait(1500); await shot('b01b-waking'); await wait(1800);
  const talkOpen = () => p.evaluate(() => { const t = document.getElementById('storytalk'); return !!(t && !t.hidden); });
  const card = () => p.evaluate(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); });
  let n = 0, ok = false;
  for (let k = 0; k < 140 && !ok; k++) {
    if (await card()) { ok = true; break; }
    if (await talkOpen()) { if (n < 26 && (n % 2 === 0 || n < 6)) await shot('b' + String(2 + n).padStart(2, '0') + '-talk'); n++; const r = await at('#storytalk .tk-acts button'); if (r) await tap(r[0], r[1]); else await tap(W / 2, H * 0.3); await wait(450); await tap(W / 2, H * 0.3); await wait(1300); continue; }
    const st = await p.evaluate(() => { const g = window.__earl.g, sh = (id) => { const el = document.getElementById(id); return !!el && !el.hidden; }; return { ph: g.beach && g.beach.ph, gain: sh('gainfx'), inv: sh('inventory'), net: g.beach && g.beach.net, on: !!(window.__earl.profile && window.__earl.profile.kit && window.__earl.profile.kit.on && window.__earl.profile.kit.on.net), mode: g.mode }; });
    if (st.gain) { await shot('b40-gift'); await tap(W / 2, H / 2); await wait(900); await tapEl('#gainfx button'); await wait(900); continue; }
    if (st.ph === 'net' && !st.inv) { await wait(700); await shot('b41-openbag'); { const r = await p.evaluate(() => { const h = (window.__hudHots || []).find((q) => q.key === 'b'); return h ? [h.x + h.w / 2, h.y + h.h / 2] : null; }); if (r) await tap(r[0], r[1]); else console.log('no bag button'); } await wait(1200); continue; }
    if (st.ph === 'net' && st.inv && !st.on) { await shot('b42-puton'); await tapEl(`#inventory .lk-tile[data-u="${st.net}"]`); await wait(800); await shot('b43-card'); { const bs = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && /put it on|put on|wear|equip/i.test(x.textContent)).map((x) => { const q = x.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, x.textContent.trim()]; })); if (bs[0]) await tap(bs[0][0], bs[0][1]); else console.log('no put-on button'); } await wait(1000); continue; }
    if (st.ph === 'net' && st.inv && st.on) { await shot('b44-worn'); await tapEl('#inventory .inv-close'); await wait(1200); continue; }
    await wait(700);
  }
  await shot('b50-end'); console.log(ok ? 'reached the welcome card' : 'DID NOT reach the welcome card'); console.log('errors:', JSON.stringify(errs)); await b.close();
})();
