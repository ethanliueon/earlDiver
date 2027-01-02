// (10.20.2, owner: "check all skill effects and animations do not go past walls... and light as well") A batch for
// tools/tests/pass.cjs: the diver is put against a cliff in the dark and every skill family is cast there at its highest
// tier, with a shot as its burst goes off and one a second later; then the lights (lamp into the rock, glow sticks on
// the ground, glowing gear).   node tools/tests/pass.cjs 844 390 <out> tools/tests/walls.cjs
const SETUP = `if (!window.__wallX) { const W = g.world; let best = null; for (let x = 3420; x < 4280; x += 2) { const f = W.floorAt(x), f2 = W.floorAt(x + 3); if (f > 250 && f < 900 && f - f2 > 9 && !W.rockAt(x - 2, f - 2)) { best = [x, f]; break; } } window.__wallX = best || [g.earl.x, W.floorAt(g.earl.x)]; }
  const [wx0, wf] = window.__wallX; X.stage(Math.round(wf) - 3, { lamp: true }); const e = g.earl; e.x = wx0 - 1.2; e.y = wf - 1.6; e.vx = e.vy = 0; e.facing = 1; if (g.entity) { g.entity.x = -9999; g.entity.marked = false; } g.glows = []; delete P.lvlWait;`;
const CAST = (id) => `${SETUP} const I = await import('./js/items.js'), MS = await import('./js/main_skills.js'); const K = I.kitOf(P); for (const k of I.SLOT_KEYS) K.on[k] = null; const q = I.giveItem(P, '${id}'); if (!q) return 'no item'; I.equipScroll(P, q.u, 1); P.abilReadyAt = 0; P.abilMinAt = 0; P.abilCharges = null; if (g.abil) { g.abil.activeT = 0; g.abil.def = null; } g.cast = null; g.skillCast = null; MS.normAbil && MS.normAbil(); MS.useAbility(); window.__aim = () => { const t = [e.x + 5, e.y + 1.5]; for (const f of ['castTo', 'dashTo', 'siphonTo', 'snatchAt']) {} }; return '${id}';`;
const FAMS = ['sprint', 'vigor', 'dash', 'flare', 'echo', 'dauntless', 'breath', 'mend', 'gust', 'temper', 'plunge', 'lookout', 'cast', 'snatch', 'tidecall', 'shoal', 'revel', 'siphon', 'ironskin', 'calm', 'tidewarden'];
const steps = [['_ids', `const I = await import('./js/items.js'); const all = Object.values(I.ITEMS).filter((it) => it.kind === 'ability').map((it) => it.id); window.__abil = all; return all.join(' ');`, 200]];
for (const f of FAMS) {
  steps.push([f + '_1', `const all = window.__abil || []; const id = ['mythic', 'mythical', 'legendary', 'exotic', 'rare'].map((t) => all.find((a) => a.indexOf('ab_${f}') === 0 && a.indexOf(t) > 0)).find(Boolean) || all.find((a) => a.indexOf('ab_${f}') === 0); if (!id) return 'none'; ` + CAST('ID').replace(/'ID'/g, 'id').replace("return 'ID';", 'return id;'), 1750]);
  steps.push([f + '_2', `const MS = await import('./js/main_skills.js'); const e = g.earl; try { if ('${f}' === 'cast') MS.castTo(e.x + 4, e.y + 1); if ('${f}' === 'dash') MS.dashTo(e.x + 6, e.y + 2); if ('${f}' === 'siphon') MS.siphonTo(e.x + 5, e.y + 1); if ('${f}' === 'snatch') MS.snatchAt(e.x + 4, e.y + 1); } catch (er) { return String(er).slice(0, 80); } return 1;`, 700]);
}
steps.push(['lamp_wall', SETUP + ' e.lampOn = true; e.lampWanted = true; e.lampAng = 0.5; return 1;', 900]);
steps.push(['glowsticks', SETUP + ' e.lampAuto = false; e.lampWanted = false; e.lampOn = false; g.glows = [{ x: e.x - 2, y: wf + 3.2, t: 120, adv: false, ph: 0, rot: 0, rest: true }, { x: e.x + 0.6, y: e.y + 1.2, t: 120, adv: true, ph: 1, rot: 0, rest: true }]; return 1;', 900]);
steps.push(['glow_gear', SETUP + ' e.lampAuto = false; e.lampWanted = false; e.lampOn = false; e.biolum = true; return e.biolum;', 700]);
module.exports = { steps };
