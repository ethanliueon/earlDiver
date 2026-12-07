// (9.13.0) The item-name sheet for the owner: every item's picture, its new name in its rarity's colour and the name it
// had before, grouped by rarity, as a PDF to strike. Usage: node tools/workbook/name_sheet.cjs old_names.json out.pdf
// (serve the game at http://localhost:8765 first; old_names.json maps id to the previous name)
const { chromium } = require('playwright'); const fs = require('fs');
const OLD = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OUT = process.argv[3];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 1100, height: 800 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8765/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.ui, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.evaluate(async (OLD) => {
    const { ITEMS } = await import('/js/items.js'); const { pictureOf } = await import('/js/catalog.js'); const { RARITY } = await import('/js/item_data.js');
    const order = ['common', 'uncommon', 'rare', 'exotic', 'legendary'], rule = {
      common: 'worn or plain: Old Fins', uncommon: 'a quality or a material: Fine Drysuit', rare: "a person or a place: Hunter's Net",
      exotic: 'something of the deep: Drowned Carapace', legendary: '"of" a short word, or a name of its own: Mantle of Dusk' };
    const kinds = ['net', 'fins', 'suit', 'tank', 'bag', 'cam', 'helmet'];
    let html = `<style>@font-face{font-family:A;src:url(/assets/fonts/alegreya-sc-latin-500-normal.woff2)}@page{margin:0}html{background:#11151c}body{margin:0;padding:10px 0;background:#11151c;color:#e6ddce;font-family:A,'Alegreya SC',serif}
      h1{font-size:26px;margin:18px 24px 4px} p.lead{margin:0 24px 10px;font-size:13px;color:#b9ae9c;line-height:1.4}
      h2{font-size:20px;margin:16px 24px 2px;break-after:avoid} h2 small{font-size:13px;color:#b9ae9c;margin-left:10px}
      .g{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 24px 10px}
      .c{background:#1b2029;border:1px solid #2e3440;border-radius:3px;padding:4px 4px 6px;text-align:center;break-inside:avoid}
      .c img{width:100%;height:auto;display:block} .n{font-size:13px;line-height:15px;min-height:30px} .o{font-size:10px;color:#8d8576;line-height:12px;margin-top:2px}
      .i{font-size:9px;color:#5d6470}</style>
      <h1>Item names, version 9.13</h1><p class="lead">A plain thing a player knows at once, and one word of character that says the rarity (after Vampire's Fall: Platelegs of Dawn, Northern Greatsword). Under each new name: the name it had before, and its number. Strike any you do not like; I will rename by number.</p>`;
    for (const r of order) {
      const its = Object.values(ITEMS).filter((it) => it.kind !== 'ability' && it.rarity === r).sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind));
      html += `<h2 style="color:${RARITY[r].col}">${RARITY[r].name} <small>${rule[r]} (${its.length})</small></h2><div class="g">`;
      for (const it of its) { let src = ''; try { src = pictureOf(it.kind, it, 240, 150, true); } catch (e) { /* no picture */ }
        html += `<div class="c">${src ? `<img src="${src}">` : ''}<div class="n" style="color:${RARITY[r].col}">${it.name}</div><div class="o">${OLD[it.id] && OLD[it.id] !== it.name ? 'was ' + OLD[it.id] : 'kept'}</div><div class="i">${it.id}</div></div>`; }
      html += '</div>';
    }
    document.open(); document.write(html); document.close();
  }, OLD);
  await p.waitForTimeout(2500);
  await p.pdf({ path: OUT, format: 'A4', landscape: true, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
  console.log('wrote', OUT, 'errors:', JSON.stringify(errs)); await b.close();
})();
