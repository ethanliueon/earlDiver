// (10.26.0) Coins and pearls seen to move: money gained in the water, spent, pearls gained, then a sale in the bag's room.
//   VIDEO=1 node tools/tests/pass.cjs 844 390 <out> tools/tests/moneyclip.cjs
const TAP = (x, y) => `window.dispatchEvent(new PointerEvent('pointerdown', { clientX: ${x}, clientY: ${y} }));`;
module.exports = { steps: [
  ['_settle', `X.stage(20, { lamp: false }); if (g.entity) { g.entity.x = -9999; g.entity.marked = false; } return 1;`, 2000],
  ['_gain', TAP(520, 240) + ` P.cash += 4200; return P.cash;`, 450],
  ['gain', 'return 1;', 2600],
  ['_pearls', TAP(560, 200) + ` P.pearls += 30; return P.pearls;`, 450],
  ['pearls', 'return 1;', 2600],
  ['_spend', `P.cash -= 900; return P.cash;`, 250],
  ['spend', 'return 1;', 1200],
  ['_small', TAP(300, 300) + ` P.cash += 35; return 1;`, 2800],
  ['end', 'return 1;', 300] ] };
