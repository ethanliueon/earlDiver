// (9.29.0) Plays the revised script's talks in the real game (?story2): a reply's own answer, the visit before a cash
// step is done (Nice try / pay now / the shop), and takes shots of the plate. Serve the game at localhost:8765 first.
// Usage: node tools/tests/talkbranch.cjs <shot dir> [W H]
const { chromium } = require('playwright');
const out = process.argv[2] || '.', W = +(process.argv[3] || 844), H = +(process.argv[4] || 390);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 90000 }); await wait(3000);
  // into play as a player would: the title, a save, skip the tutorial, the opening's lines, the welcome card
  const tapAt = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y));
  const tapEl = async (sel) => { const r = await p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel); if (r) await tapAt(r[0], r[1]); return !!r; };
  await tapAt(W / 2, H / 2); await wait(2500);
  for (let k = 0; k < 4; k++) { const sk = await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent)); if (sk) break; await tapEl('#slots .slot'); await wait(1800); }
  const skip = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b) return null; const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tapAt(skip[0], skip[1]); await wait(3500);
  for (let k = 0; k < 12; k++) { const on = await p.evaluate(() => { const o = document.getElementById('opening'); return !!(o && !o.hidden && !o.classList.contains('lift')); }); if (!on && k > 2) break; if (on) await tapAt(W / 2, H / 2); await wait(1200); }
  await p.waitForFunction(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); }, null, { timeout: 60000 }).catch(() => {});
  await tapEl('#confirm .cf-yes'); await wait(1500);
  for (let k = 0; k < 6; k++) { if (await tapEl('#confirm .cf-yes')) await wait(900); else break; }
  await p.evaluate(() => window.__earl.stage(28));
  await wait(1500);
  const line = () => p.evaluate(() => { const el = document.querySelector('#storytalk'); if (!el || el.hidden) return null; window.__earl.ui.stSay && window.__earl.ui.stSay.all(); return { who: el.querySelector('.tk-name').textContent, text: el.querySelector('.tk-line').textContent, acts: [...el.querySelectorAll('.dt-a,.dt-b,.dt-c')].filter((x) => !x.hidden).map((x) => x.textContent) }; });
  // go on through plates until replies show; then press reply n
  const until = async (log) => { for (let n = 0; n < 40; n++) { await wait(350); const L = await line(); if (!L) return null; if (L.acts.length && !(L.acts.length === 1 && /^(Go on|Leave)/.test(L.acts[0]))) { log.push(`${L.who}: ${L.text}   [${L.acts.join(' | ')}]`); return L; } log.push(`${L.who}: ${L.text}`); await p.click('#storytalk .tk-line', { force: true }); } return null; };
  const press = async (n) => { await p.evaluate((n) => document.querySelectorAll('#storytalk .dt-a,#storytalk .dt-b,#storytalk .dt-c')[n].click(), n); await wait(600); };
  const setStep = (id, o = {}) => p.evaluate(([id, o]) => { const E = window.__earl, P = E.profile; const Q = P.quests || P.quest; const S = (P.questsV || null); return id; }, [id, o]);
  const log = [];
  // 1. the first talk: pick the second reply ("I'm the one they sent.") and see its own answer
  await p.evaluate(() => { const E = window.__earl, P = E.profile, M = E.main(); return M && M.id; }).then((id) => log.push('main step: ' + id));
  await p.evaluate(() => { const E = window.__earl; E.talk([['m', 'So you are the one.'], ['y', ['...', ['m', 'Answer to the first.']], ["I'm the one they sent.", ['m', 'Answer to the second.']]], ['m', 'And the talk goes on.']]); });
  let L = await until(log); await p.screenshot({ path: `${out}/branch_replies.png` }); await press(1);
  for (let n = 0; n < 3; n++) { const l2 = await line(); if (!l2) break; log.push(`${l2.who}: ${l2.text}`); await p.click('#storytalk .tk-line', { force: true }); await wait(450); }
  // 2. the real first talk of the new script, taking replies 0, 1, 2 in turn
  await p.evaluate(async () => { const S = await import('/js/story.js'); window.__earl.talk(S.STORY[0].intro); });
  for (let r = 0; r < 6; r++) { L = await until(log); if (!L) break; if (r === 1) await p.screenshot({ path: `${out}/meet_replies.png` }); await press(r % L.acts.length); log.push(`  -> chose ${L.acts[r % L.acts.length]}`); }
  // 3. the visit to Margaret before $1,000 is paid: Pay with no money, then with it
  const vis = await p.evaluate(async () => { const S = await import('/js/story.js'); return S.STORY[1].visit; });
  await p.evaluate((v) => { window.__earl.profile.cash = 10; window.__earl.talk(v); }, vis);
  L = await until(log); await p.screenshot({ path: `${out}/visit.png` }); await press(2);
  const nice = await line(); log.push(`after Pay with $10: ${nice && nice.text}`); await p.screenshot({ path: `${out}/visit_nicetry.png` });
  await p.click('#storytalk .tk-line', { force: true }); await wait(500);
  await p.evaluate((v) => window.__earl.talk(v), vis); L = await until(log); await press(0); await wait(800);
  const shop = await p.evaluate(() => { const c = document.getElementById('catalog'); return !!c && !c.hidden && getComputedStyle(c).display !== 'none'; });
  log.push('Sure opens the shop: ' + shop); await p.screenshot({ path: `${out}/visit_shop.png` });
  // 4. paying for real: the step o_1000 taken, $1,000 in hand, Pay from the visit plays her thanks and hands it in
  await p.evaluate(() => { const c = document.getElementById('catalog'); window.__earl.ui.closeAll && window.__earl.ui.closeAll(); });
  await wait(600);
  const ok = await p.evaluate(async () => { const E = window.__earl, P = E.profile, Qm = await import('/js/quests.js'), S = Qm.Q(P); const i = Qm.MAIN.findIndex((m) => m.id === 'o_1000'); if (i < 0) return 'no step';
    S.main = i; S.mainProg = 0; const st = P.story || (P.story = {}); st.taken = { o_meet: true, o_1000: true }; P.cash = 1200; E.quest('cash', 0); return S.mainProg; });
  log.push('mainProg after cash: ' + ok);
  await p.waitForFunction(() => { const P = window.__earl.profile; return P && P.quests && P.quests.mainProg >= 1000; }, null, { timeout: 8000 }).catch(() => log.push('the cash was never counted')); /* (10.0.0) the purse is read once a second (quests.js questTick): wait for it, the press came too early on a slow machine */
  await p.evaluate(() => window.__earl.storyAt('margaret')); L = await until(log); await press(2);
  const paid = await line(); log.push(`after Pay with $1,200: ${paid && paid.text}`); await p.screenshot({ path: `${out}/visit_paid.png` });
  console.log(log.join('\n')); console.log('errors:', JSON.stringify(errs)); await b.close();
})();
