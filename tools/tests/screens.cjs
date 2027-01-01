// (10.9.0) The screens' batch for tools/tests/pass.cjs: every room, card and panel opened in turn with a well-stocked
// diver, a screenshot each. Shoot it before and after a change to the type or a layout and lay the two side by side
// (tools/tests/sidebyside.py).   node tools/tests/pass.cjs 667 375 <outdir> tools/tests/screens.cjs
const W = `await new Promise(r=>setTimeout(r,500));`;
const shut = `for (const f of ['toggleInventory','toggleCatalog','toggleStore','toggleEvents','toggleQuests','toggleJournal','toggleSettings','toggleWorkshop']) { try { ui[f](false); } catch (e) {} } g.paused = false; try { ui.setPaused(false); } catch (e) {} ui.lkSel = null; const gf = document.getElementById('gainfx'); if (gf) { gf.innerHTML = ''; gf.className = ''; }`;
const card = (id) => shut + `const I = await import('/js/items.js'); const q = (P.kit.items || []).find(x => x.id === '${id}') || I.giveItem(P, '${id}'); ui.toggleInventory(true); ui.lkSel = q.u; ui.renderInventory();`;
module.exports = { steps: [
  ['_give', `const I = await import('/js/items.js'); for (const id of ['blacklung','oarcrest','rebreather','dv_hard1','coarse','jet']) { try { I.giveItem(P, id); } catch (e) {} } for (const id of ['ab_sprint_mythical','ab_cast_rare','h_copper']) { try { ui.h.onTest('item', id); } catch (e) {} } P.cash = 1234567; P.pearls = 4321; await new Promise(r=>setTimeout(r,2600));` + shut, 400],
  ['hud', `X.stage(140, { lamp: true });`, 2200],
  ['bag', shut + `ui.toggleInventory(true);`, 1500],
  ['card_legendary', card('oarcrest'), 1400],
  ['card_exotic', card('x_tank_9'), 1400],
  ['card_exotic_suit', card('x_suit_5'), 1400],
  ['card_exotic', card('rebreather'), 1400],
  ['card_common', card('coarse'), 1400],
  ['card_scroll', card('ab_cast_rare'), 1400],
  ['shop_buy', shut + `ui.toggleCatalog(true,'bayside'); ` + W + ` const k=[...ui.catalog.root.querySelectorAll('[data-k]')]; k[Math.min(5, k.length - 1)].click();`, 1500],
  ['shop_sell', `const c=ui.catalog; c.root.querySelector('[data-mode="sell"]').click(); ` + W + ` const k=[...c.root.querySelectorAll('[data-k]')]; (k.find(x=>/Black Lung/.test(x.textContent))||k[0]).click();`, 1500],
  ['store_chests', shut + `ui.toggleStore(true); ` + W + ` const t0 = document.querySelector('#store [data-tab]'); t0 && t0.click();`, 1500],
  ['store_scrolls', `document.querySelector('#store [data-tab="scrolls"]').click();`, 1500],
  ['store_pets', `document.querySelector('#store [data-tab="pets"]').click();`, 1500],
  ['store_helmets', `document.querySelector('#store [data-tab="helmets"]').click();`, 1500],
  ['store_pearls', `document.querySelector('#store [data-tab="pearls"]').click();`, 1500],
  ['gift', shut + `ui.toggleEvents(true);`, 1500],
  ['quests', shut + `ui.toggleQuests(true);`, 1800],
  ['journal', shut + `ui.toggleJournal(true);`, 1800],
  ['settings', shut + `ui.toggleSettings(true);`, 1500],
  ['profile', shut + `g.paused = true; ui.setPaused(true);`, 1500],
  ['refit', shut + `ui.openRefit();`, 2000],
  ['subs_all', `document.querySelector('#workshop [data-yd="all"]').click();`, 1600],
  ['talk', shut + `X.talk([['m','So what do you want to do about it? Because I am not waiting around all week for you to decide.'],['y',['Pay the $100,000.',['m','Good.']],['Find the three stones.',['m','Fine.']]]]);`, 2500, 1],
  ['talk_replies', ``, 3200],
] };
