// (10.0.0) Walks the whole of Origins in the real game, step by step, on every ending: each step is taken from its giver
// (its intro played plate by plate, a reply pressed at every reply point), finished by force (its flag set, its cash given,
// its place or depth marked reached), and handed back (its outro played) or left to finish where it happens. Then every
// set-piece scene is played through twice (first reply, last reply). It proves no step is stuck and no beat throws; it does
// not swim anywhere, so it does not test the events of js/origins.js that set the flags.
// Usage: PORT=8815 node tools/tests/storywalk.cjs [W H]   (serve the game first; prints each path's steps and "errors: []")
const { chromium } = require('playwright');
const W = +(process.argv[2] || 844), H = +(process.argv[3] || 390);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// the paths: what was chosen where it matters, and which reply is pressed everywhere else (0 the first, -1 the last)
const PATHS = [
  { name: 'refuse (he says no at the ambush), stones, fed the squid, did not follow Ossie', pick: 0, set: { followed: false, feedTo: 'pryce', sold: false }, want: { '*Find the stones*': 1, '*Let it go*': 1 } },
  { name: 'sell, then lie to Margaret; paid for the way; the crate to Dave; followed Ossie', pick: -1, set: { followed: true, feedTo: 'dave', sold: true }, want: { '*Pay her $100,000*': 1, 'I tried it. Nothing happened.': 1, '*Push him*': 1 } },
  { name: 'sell, then "Kade sent me." (the cage with Margaret)', pick: 0, set: { followed: false, feedTo: 'pryce', sold: true }, want: { 'Kade sent me.': 1, '*Find the stones*': 1 } },
];
(async () => {
  const b = await chromium.launch();
  let bad = 0; const allErrs = [];
  for (const path of PATHS) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 90000 }); await wait(3000);
    const tapAt = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y));
    const tapEl = async (sel) => { const r = await p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel); if (r) await tapAt(r[0], r[1]); return !!r; };
    // into play as a player would: the title, a save, skip the tutorial, the opening's lines, the welcome card
    await tapAt(W / 2, H / 2); await wait(2500);
    for (let k = 0; k < 4; k++) { const sk = await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent)); if (sk) break; await tapEl('#slots .slot'); await wait(1800); }
    const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
    if (skip) await tapAt(skip[0], skip[1]); await wait(3500);
    for (let k = 0; k < 12; k++) { const on = await p.evaluate(() => { const o = document.getElementById('opening'); return !!(o && !o.hidden && !o.classList.contains('lift')); }); if (!on && k > 2) break; if (on) await tapAt(W / 2, H / 2); await wait(1200); }
    await p.waitForFunction(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); }, null, { timeout: 60000 }).catch(() => {});
    await tapEl('#confirm .cf-yes'); await wait(1500);
    for (let k = 0; k < 6; k++) { if (await tapEl('#confirm .cf-yes')) await wait(900); else break; }
    await p.waitForFunction(() => window.__earl.profile && window.__earl.g && window.__earl.g.mode === 'play', null, { timeout: 30000 }).catch(async () => { await p.screenshot({ path: 'storywalk_fail.png' }); throw new Error('never got into play (see storywalk_fail.png)'); });
    // far from every place of the story and from the thing, at the top level so no level-up holds the world
    await p.evaluate(() => { const E = window.__earl; E.stage(28); E.profile.level = 50; E.profile.xp = 0; E.profile.name = E.profile.name || 'Earl'; });
    await wait(1200);
    const line = () => p.evaluate(() => { const el = document.querySelector('#storytalk'); if (!el || el.hidden) return null; window.__earl.ui.stSay && window.__earl.ui.stSay.all(); return { who: el.querySelector('.tk-name').textContent, text: el.querySelector('.tk-line').textContent, acts: [...el.querySelectorAll('.dt-a,.dt-b,.dt-c')].filter((x) => !x.hidden).map((x) => x.textContent) }; });
    // play whatever talk is open to its end: plates turned, a reply pressed at each reply point (the path's own where it matters)
    const play = async (log, gap = 260) => { let plates = 0; /* gap: how long no plate may show before the talk counts as over (a moment in the world, ['E', ...], holds the plates for seconds) */
      for (let n = 0; n < 160; n++) { await wait(140); const L = await line(); if (!L) { let back = false; for (let w2 = 0; w2 < gap && !back; w2 += 260) { await wait(260); back = !!(await line()); } if (!back) return plates; continue; } plates++;
        const real = L.acts.length && !(L.acts.length === 1 && /^(Go on|Leave)/.test(L.acts[0]));
        if (real) { let i = L.acts.findIndex((a) => path.want[a]); if (i < 0) i = path.pick < 0 ? L.acts.length - 1 : Math.min(path.pick, L.acts.length - 1); if (/^\*Leave it\*$/.test(L.acts[i])) i = 0; /* 'y?': the second reply walks away */
          log && log.push(`      ${L.who || '(narration)'}: ${L.text}  -> [${L.acts[i]}]`);
          await p.evaluate((k) => document.querySelectorAll('#storytalk .dt-a,#storytalk .dt-b,#storytalk .dt-c')[k].click(), i); }
        else { log && log.push(`      ${L.who || '(narration)'}: ${L.text}`); await p.click('#storytalk .tk-line', { force: true }); } }
      return -1; };
    const out = [`PATH: ${path.name}`]; const verbose = process.env.LINES ? out : null;
    await p.evaluate((set) => { const E = window.__earl, P = E.profile; const st = P.story || (P.story = {}); st.taken = st.taken || {}; Object.assign(st, set); }, path.set);
    let last = null, stuck = 0;
    for (let n = 0; n < 80; n++) {
      await wait(250); if (await line()) await play(verbose); /* something the last step left open (the same person going straight on) */
      const m = await p.evaluate(() => { const E = window.__earl, M = E.main(); if (!M) return null; const st = E.profile.story || {}; const back = typeof M.back === 'function' ? M.back(st) : M.back; return { id: M.id, giver: M.giver || null, back: back || null, on: M.on, need: M.need, flag: M.flag || null, taken: !!(st.taken && st.taken[M.id]), story: /^o_/.test(M.id), text: M.text }; });
      if (!m || !m.story) { out.push(m ? `  (not a story step: ${m.id})` : '  END: no step left'); if (m && m.id === 'done') { await p.evaluate(() => window.__earl.claim()); await wait(600); continue; } break; }
      if (m.id === last) { if (++stuck > 6) { out.push(`  STUCK at ${m.id}`); bad++; break; } } else stuck = 0; last = m.id;
      if (!m.taken) { if (!m.giver) { await wait(400); continue; } /* taken by itself (or skipped by its cond) on the next frames */
        await p.evaluate((g) => window.__earl.storyAt(g), m.giver); const k = await play(verbose); if (k <= 0) { out.push(`  ${m.id}: no intro played from ${m.giver} (${k})`); bad++; } await wait(300);
        const tk = await p.evaluate((id) => !!window.__earl.profile.story.taken[id], m.id); if (!tk) { out.push(`  ${m.id}: intro played but the step was not taken`); bad++; break; } }
      // finish it by force: what its event, his purse or his swimming would have done
      await p.evaluate(async (m2) => { const E = window.__earl, P = E.profile, Qm = await import('/js/quests.js'), S = Qm.Q(P), M = E.main(); if (!M || M.id !== m2.id) return;
        if (m2.flag) P.story[m2.flag] = true; if (m2.on === 'cash') P.cash = (m2.need || 0) + 500; if (m2.id === 'o_cage' || m2.id === 'o_buoy') { P.story.caged = true; if (m2.id === 'o_cage') P.story.margaretGone = true; }
        S.seen[M.id] = M.need; S.mainProg = M.need; }, m);
      await wait(200);
      if (m.back) { await p.evaluate((w) => window.__earl.storyAt(w), m.back); const k = await play(verbose, m.id === 'o_bottom' ? 6000 : 260); /* the watcher's sub slips away inside this talk */ out.push(`  ${m.id}: ${m.giver ? 'from ' + m.giver + ', ' : ''}${m.on}${m.flag ? ' ' + m.flag : ''}, back to ${m.back} (${k} plates)`); if (k < 0) { bad++; out.push('    talk never ended'); } }
      else { await wait(900); const k = (await line()) ? await play(verbose) : 0; out.push(`  ${m.id}: ${m.giver ? 'from ' + m.giver + ', ' : ''}${m.on}${m.flag ? ' ' + m.flag : ''}, finishes where it happens (${k} plates of outro)`); await wait(700); }
      // cards a step leaves behind (the note on the hatch, Part 1's end)
      for (let k = 0; k < 3; k++) { const c = await p.evaluate(() => { const y = document.querySelector('#confirm .cf-yes'); if (y && y.offsetParent) { y.click(); return 1; } const f = document.querySelector('#found'); if (f && !f.hidden && f.offsetParent) { f.click(); return 2; } return 0; }); if (!c) break; await wait(700); }
    }
    const end = await p.evaluate(() => { const E = window.__earl, st = E.profile.story || {}; return { end: st.end, main: (E.main() || {}).id || null, taken: Object.keys(st.taken || {}).length }; });
    out.push(`  ended: story.end=${end.end}, step now=${end.main}, steps taken=${end.taken}`); if (end.end == null) { bad++; out.push('  DID NOT REACH THE END'); }
    // every set-piece scene, played through with the first reply and with the last
    if (path === PATHS[0]) { const names = await p.evaluate(async () => Object.keys((await import('/js/story.js')).SCENES));
      const done = [];
      for (const nm of names) { const isTalk = await p.evaluate(async (n2) => { const v = (await import('/js/story.js')).SCENES[n2]; return Array.isArray(v) && Array.isArray(v[0]); }, nm); if (!isTalk) { done.push(nm + ' (a plain line)'); continue; }
        for (const pk of [0, -1]) { const keep = path.pick; path.pick = pk; await p.evaluate((n2) => window.__earl.scene(n2), nm); const k = await play(verbose); path.pick = keep; if (k <= 0) { bad++; out.push(`  scene ${nm}: did not play (${k})`); } await wait(200); }
        done.push(nm); }
      out.push('  scenes played twice each: ' + done.join(', ')); }
    console.log(out.join('\n')); console.log('  page errors:', JSON.stringify(errs)); allErrs.push(...errs); await p.context().close();
  }
  console.log(bad ? `FAILED: ${bad} problem(s)` : 'walked every path to the end');
  console.log('errors:', JSON.stringify(allErrs)); await b.close();
})();
