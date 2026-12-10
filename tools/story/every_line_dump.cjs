// loads the game's own modules in the browser and dumps their words as JSON
// (9.28.1) loads the game's own modules in the browser and writes their words to JSON for every_line_docx.cjs
// (serve the game at localhost:8765 first): node tools/story/every_line_dump.cjs <out.json>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://localhost:8765/index.html?noshell'); await p.waitForTimeout(2500);
  const out = await p.evaluate(async () => {
    const R = {}; const J = (m) => import('/js/' + m + '.js');
    const St = await J('story'); const fnStr = (v) => (typeof v === 'function' ? 'FN' : v);
    R.people = St.PEOPLE; R.storySrc = Object.fromEntries(St.STORY.map((s) => [s.id, { help: typeof s.help === 'string' ? s.help : '', giver: s.giver || '', back: typeof s.back === 'string' ? s.back : '' }])); R.idle = St.IDLE; R.scenes = St.SCENES;
    const VARS = [['', { followed: 0, feedTo: 'pryce', deepest: 900, taken: {}, stepDeaths: 2 }], ['if he followed Ossie down', { followed: 1, feedTo: 'pryce', deepest: 900, taken: {} }], ['if the feed went to Dave', { feedTo: 'dave', deepest: 900, taken: {} }], ['if he told her "Kade sent me"', { askHow: 'kade', taken: {} }], ['if he lied', { askHow: 'lie', taken: {} }], ['if he lost the fight at the mouth', { fightLost: 'mouth', taken: {} }], ['if Margaret was taken', { margaretGone: true, taken: {} }], ['if he bought the old way', { wayHow: 'buy', taken: {} }], ['if he fetched the stones', { wayHow: 'stones', taken: {} }]];
    R.story = St.STORY.map((s) => {
      const o = { id: s.id, text: typeof s.text === 'function' ? s.text({}) : s.text, where: typeof s.where === 'function' ? '' : s.where || '', log: s.log || s.note || '' };
      for (const k of ['intro', 'outro']) { const v = s[k]; if (!v) continue; if (typeof v !== 'function') { o[k] = [['', v]]; continue; }
        const seen = new Set(); o[k] = []; for (const [lab, st] of VARS) { let bb; try { bb = v(st); } catch (e) { continue; } const key = JSON.stringify(bb); if (!bb || !bb.length || seen.has(key)) continue; seen.add(key); o[k].push([lab, bb]); } }
      o.keys = Object.keys(s); return o; });
    const I = await J('items'); R.items = Object.values(I.ITEMS).map((it) => ({ id: it.id, name: it.name, kind: it.kind, rar: it.rarity || it.rar, card: it.card, desc: it.desc || it.description }));
    const Sp = await J('species'); const Ab = await import('/data/species_about.js');
    R.species = Sp.ALL_SPECIES.map((s) => ({ id: s.id, name: s.name, rar: s.rarity || s.rar, desc: s.desc || s.description || (s.v && s.v.desc), about: Ab.ABOUT[s.id] || '', title: Sp.TITLES[s.id] || '' , decor: Sp.isDecor(s)}));
    const Ab2 = await J('abilities'); R.abil = Ab2.ABILITY_DEFS;
    const Q = await J('quests'); R.main = Q.MAIN.map((m) => ({ id: m.id, text: typeof m.text === 'function' ? m.text({}) : m.text, help: typeof m.help === 'string' ? m.help : '', keys: Object.keys(m) })); R.firstFish = Q.FIRST_FISH;
    const D = await J('dave'); R.daveHello = D.HELLO;
    const E = await J('economy'); R.subs = E.SUBS; R.goods = E.GOODS; R.traps = E.TRAPS; R.supplies = E.SUPPLIES;
    const T = await J('travel'); R.areas = T.AREAS; R.travel = T.TRAVEL;
    const L = await J('levels'); R.ranks = L.RANKS; const Ac = await J('achievements'); R.ach = Ac.ACH;
    const W = await J('westline'); R.west = W.WEST_WORDS;
    return JSON.parse(JSON.stringify(R, (k, v) => (typeof v === 'function' ? '[fn]' : v)));
  });
  require('fs').writeFileSync(process.argv[2] || 'dump.json', JSON.stringify(out, null, 1)); console.log('ok', Object.keys(out).map((k) => k + ':' + (Array.isArray(out[k]) ? out[k].length : Object.keys(out[k] || {}).length)).join(' '));
  await b.close();
})();
