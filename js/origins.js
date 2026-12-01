// (8.2.0, owner) Origins in the sea: where its people and places are, the other divers, the moments between the steps,
// and how they are drawn (docs/ORIGINS_SCRIPT.md). js/story.js holds the steps and every line; main.js plays the talk and
// pays; this module answers "where", moves whoever swims, and runs each step's event while it is taken.
//
// Places are found on the sea floor by depth (the world is generated), so each sits where its line in the script says.
// The other divers (js NPCS) are the diver's own body in the game's gear, moved by the same rules he moves by: they
// accelerate toward where they are going, overshoot a little, and make room when he comes close.
import { BOAT, ISLE, RADIO_X } from './world.js';
import { drawEarl, DIVER_LOOK, setDiverLook } from './earl_draw.js';
import { EARL_SIZE, clamp, TAU } from './util.js';
import { SPECIES_BY_ID } from './species.js';
import { SCENES, val } from './story.js';
import { inkBurst, HUMBOLDT, GIANT } from './squids.js';

export const JUNE_X = ISLE.top0 + 2.2, TENT_X = RADIO_X - 1.2;
const findX = (W, d, x0, x1) => { let bx = x0, be = 1e9; for (let x = x0; x <= x1; x += 0.5) { const e = Math.abs(W.floorAt(x) - d); if (e < be) { be = e; bx = x; } } return bx; };
// every place of the story, once a world
export function placesOf(W) {
  if (W._orig) return W._orig; const st = W.station || { x: 3533, y: 315 }, dv = W.dave || { x: 3612, y: 1209 }, cv = W.cave || { x: 2267, y: 1800 }, F = (x) => W.floorAt(x);
  const hutX = 4856, kelpX = findX(W, 42, 4790, 4830), buoyX = findX(W, 57, 4760, 4795), bargeX = 4700, acX = findX(W, 170, 4640, 4690), feedX = findX(W, 600, 4540, 4588), ridgeX = findX(W, 900, 4490, 4540);
  const slopeX = findX(W, 400, st.x - 40, st.x - 4), ledgeX = findX(W, 700, st.x - 62, st.x - 40), crabX = findX(W, 900, st.x - 84, st.x - 52), lipX = findX(W, 1000, st.x - 90, st.x - 44), mouthX = findX(W, 1500, st.x - 112, st.x - 88), cageX = findX(W, 520, st.x + 6, st.x + 56);
  const P = {
    hut: { x: hutX, y: F(hutX) - 2.4, r: 9 }, kelp: { x: kelpX, y: F(kelpX) - 0.6, r: 5 }, buoy: { x: buoyX, y: F(buoyX) - 0.6, r: 6 },
    barge: { x: bargeX, y: 0.6, r: 16, deep: -5 }, spanner: { x: bargeX - 7, y: 40, r: 5 },
    landing: { x: st.x + 15, y: st.y - 33, r: 13, deep: 150 }, station: { x: st.x, y: st.y - 30, r: 40, deep: 150 },
    slope300: { x: slopeX, y: F(slopeX) - 0.8, r: 7 }, ledge700: { x: ledgeX, y: F(ledgeX) - 0.8, r: 7 }, crabledge: { x: crabX, y: F(crabX) - 0.5, r: 6 }, lip1000: { x: lipX, y: F(lipX) - 1.2, r: 10 }, mouth: { x: mouthX, y: F(mouthX) - 6, r: 26 },
    cage: { x: cageX, y: 500, r: 22 }, academy: { x: acX, y: F(acX) - 4.5, r: 18 }, feeding: { x: feedX, y: F(feedX) - 1, r: 11 }, ridge: { x: ridgeX, y: F(ridgeX) - 5, r: 22 },
    dave: { x: dv.x, y: dv.y - 4, r: 35, deep: 800 }, cave: { x: cv.x + 14, y: cv.y, r: 45, deep: 1200 }, village: { x: JUNE_X, y: -2, r: 30, deep: -9 },
  };
  // where each person is met
  P['@margaret'] = { x: hutX - 3.4, y: F(hutX - 3.4) - 1.05 }; P['@ossie'] = { x: bargeX + 2.5, y: -1.9 }; P['@finn'] = { x: st.x + 15, y: st.y - 34.2 }; P['@kade'] = { x: st.x, y: st.y - 40 };
  P['@pryce'] = { x: acX - 5, y: F(acX) - 4.5 }; /* on the Academy's deck */ P['@dave'] = { x: dv.x + 6.5, y: dv.y - 9 }; P['@crab'] = { x: crabX, y: F(crabX) - 0.4 }; P['@june'] = { x: JUNE_X, y: -3.2 }; P['@listener'] = { x: TENT_X, y: -3.2 };
  W._orig = P; return P;
}
export function placer(W, id) { const P = placesOf(W), q = P[id]; return q ? { r: 8, deep: 0, ...q } : null; }

// ---- the other divers
const LOOKS = { ossie: { suit: 'wet', hue: 0 }, finn: { suit: 'wet' }, dave: { suit: 'dry' }, hunter: { suit: 'dry' }, ellis: { suit: 'wet' }, crew: { suit: 'wet' }, margaret: { suit: 'wet' }, pryce: { suit: 'wet' } };
export function npc(g, id, o) { const N = g.npcs || (g.npcs = new Map()); let n = N.get(id); if (!n && o) { n = { id, kind: o.kind || id, x: o.x, y: o.y, vx: 0, vy: 0, tx: o.x, ty: o.y, face: o.face || 1, kick: 0, ang: 0, sp: o.sp || 2.2, lamp: !!o.lamp, hold: !!o.hold }; N.set(id, n); } if (n && o) Object.assign(n, o.set || {}); return n; }
export const npcGone = (g, id) => g.npcs && g.npcs.delete(id);
function npcStep(g, dt) {
  if (!g.npcs) return; const e = g.earl;
  for (const n of g.npcs.values()) {
    if (n.follow) { const k = n.follow, side = k.side || 1; n.tx = e.x - (e.facing || 1) * (k.back ?? 2.4) + (k.dx || 0); n.ty = e.y + side * (k.dy ?? 1.3); }
    let dx = n.tx - n.x, dy = n.ty - n.y; const d = Math.hypot(dx, dy) || 1;
    // making room: he comes close, they drift aside a little and carry on
    const px = n.x - e.x, py = n.y - e.y, pd = Math.hypot(px, py); if (pd < 1.6 && pd > 0.01 && !n.hold) { dx += (px / pd) * (1.6 - pd) * 3; dy += (py / pd) * (1.6 - pd) * 3; }
    const want = n.hold ? 0 : Math.min(n.sp, d * 1.6), ax = (dx / d) * want - n.vx, ay = (dy / d) * want - n.vy, k = Math.min(1, dt * 2.2); // a little late, as a thumb on a stick is
    n.vx += ax * k; n.vy += ay * k; n.x += n.vx * dt; n.y += n.vy * dt; if (n.y < 0.4 && !n.dry) n.y = 0.4;
    const v = Math.hypot(n.vx, n.vy); n.kick += dt * (1.5 + v * 2.6); if (Math.abs(n.vx) > 0.15) n.face = n.vx > 0 ? 1 : -1; n.ang += (clamp(Math.atan2(n.vy, Math.abs(n.vx) + 0.4), -1.1, 1.1) - n.ang) * Math.min(1, dt * 3); n.v = v;
  }
}

// ---- squid for the fights (the game's own Humboldt squid, come to a marked ground)
function wave(g, at, n, big) {
  const sp = SPECIES_BY_ID[HUMBOLDT], rng = g.rng, gid = g.fauna.groupId++; if (!sp) return;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + rng() * 0.6, r = 16 + rng() * 9, x = at.x + Math.cos(a) * r, y = clamp(at.y + Math.sin(a) * r * 0.5, 4, g.world.floorAt(x) - 3);
    const c = g.fauna.makeFish(sp, x, y, x < at.x ? 1 : -1, gid, i === 0); c.squid = { s: 'approach', t: 0, ang: a, r: 8 + rng() * 5, dir: rng() < 0.5 ? 1 : -1, wait: 5 + rng() * 6 + i * 0.8, dart: 2 + rng() * 3 }; c.sqFx = { reach: 0, grab: 0, flash: 0 }; c.hunting = true; c.story = true; g.fauna.list.push(c); }
  if (big) { const bs = SPECIES_BY_ID[GIANT]; if (bs) { const c = g.fauna.makeFish(bs, at.x + 20, at.y - 2, -1, g.fauna.groupId++, true); c.squid = { s: 'approach', t: 0, ang: 0, r: 14, dir: 1, wait: 30, dart: 6 }; c.sqFx = { reach: 0, grab: 0, flash: 0 }; c.hunting = true; c.story = true; c.big = 3; g.fauna.list.push(c); } }
}
const squidLeft = (g) => g.fauna.list.filter((c) => c.story && !c.dead).length;
// the Squid Gun 2000: a tapped squid is speared, bleeds, and is gone. Says whether the tap was spent on one
export function gunTap(g, c) {
  const st = g.profile && g.profile.story; if (!st || !st.gun || !c || !c.squid || c.dead) return false; const e = g.earl;
  (g.spears || (g.spears = [])).push({ x0: e.x, y0: e.y, x1: c.x, y1: c.y, t: 0 });
  if (c.big && --c.big > 0) { inkBurst(g, c.x, c.y, c.len || 2, 0); return true; }
  inkBurst(g, c.x, c.y, c.len || 1, Math.atan2(c.y - e.y, c.x - e.x)); (g.bloods || (g.bloods = [])).push({ x: c.x, y: c.y, t: 0 });
  if (c.big != null) { for (const q of g.fauna.list) if (q.story) q.dead = true; g.fauna.list = g.fauna.list.filter((q) => !q.story); st.bigHit = true; return true; }
  c.dead = true; const i = g.fauna.list.indexOf(c); if (i >= 0) g.fauna.list.splice(i, 1); return true;
}
function fight(g, st, key, at, waves, per, big) {
  const e = g.earl, F = st.fight && st.fight.key === key ? st.fight : null;
  if (!F) { if (Math.hypot(e.x - at.x, e.y - at.y) < at.r + 14) { st.fight = { key, n: 0, t: 0 }; st.gun = true; } return false; }
  F.t += g.realDt || 1 / 60;
  if (squidLeft(g) === 0 && F.t > 1.5) { if (st.bigHit || F.n >= waves) { st.fight = null; st.bigHit = false; return true; } F.n++; F.t = 0; wave(g, at, per, big && F.n === waves); }
  return false;
}

// ---- each frame: the event of the step he is on. A: what main.js lends (talk, say, die, save, cash, toast, confirm)
export function originsTick(g, P, m, st, dt, A) {
  const W = g.world, PL = placesOf(W), e = g.earl, me = e.inSub ? g.sub : e, ent = g.entity, near = (id, pad = 0) => { const q = PL[id]; return q && Math.hypot(me.x - q.x, me.y - q.y) < (q.r || 8) + pad; };
  npcStep(g, dt);
  for (const k of ['spears', 'bloods']) if (g[k]) { for (const q of g[k]) q.t += dt; g[k] = g[k].filter((q) => q.t < (k === 'spears' ? 0.35 : 5)); }
  st.deepest = Math.max(st.deepest || 0, me.y);
  // the thing is not in the world until Ossie goes in
  if (!st.thingOn && ent) { ent.marked = false; ent.attn = 0; if (Math.hypot(ent.x - me.x, ent.y - me.y) < 900) ent.placeFar(me, 2600); }
  // who stands where
  if (!st.ossieGone) npc(g, 'ossie', { kind: 'ossie', x: PL['@ossie'].x, y: PL['@ossie'].y, set: { hold: !st.ossieDive, dry: !st.ossieDive } }); else npcGone(g, 'ossie');
  if (!st.finnGone && !st.finnWith) npc(g, 'finn', { kind: 'finn', x: PL['@finn'].x, y: PL['@finn'].y, set: { hold: true, tx: PL['@finn'].x, ty: PL['@finn'].y } }); else if (st.finnGone) npcGone(g, 'finn');
  if (!st.margaretGone && !st.cageT) npc(g, 'margaret', { kind: 'margaret', x: PL['@margaret'].x, y: PL['@margaret'].y, face: -1, set: { hold: true } });
  if (!st.ruins) npc(g, 'pryce', { kind: 'pryce', x: PL['@pryce'].x, y: PL['@pryce'].y, set: { hold: true } }); else npcGone(g, 'pryce');
  if (!m || !st.taken[m.id]) return; const ev = m.event;
  // Ossie drops her log, says "Oh no", and goes in. Following is the diver's own choice.
  if (ev === 'ossieDrop' && !st.ossieGone) { const T = st.ossT = (st.ossT || 0) + dt, n = npc(g, 'ossie');
    if (!st.ossSaid) { st.ossSaid = true; A.say('Oh no.', n); g.logFall = { x: n.x - 3.2, y: 0.2, t: 0 }; }
    if (g.logFall) { g.logFall.t += dt; g.logFall.y += dt * 2.2; if (g.logFall.y > 120) g.logFall = null; }
    if (T > 3.2 && !st.ossieDive) { st.ossieDive = true; n.hold = false; n.dry = false; n.x = PL.barge.x - 4; n.y = 0.6; n.sp = 1.5; }
    if (st.ossieDive && n) { n.tx = PL.barge.x - 7; n.ty = 60; const by = Math.abs(e.x - n.x) < 14 && !e.inSub;
      if (by && e.y > n.y + 0.4) { e.y = n.y + 0.4; e.vy = Math.min(e.vy || 0, n.vy); } // near him, nobody goes down faster than he does
      if (n.y >= 45 && !st.ossHit) { st.ossHit = { t: 0, with: by && e.y > 20 }; st.thingOn = true; if (st.ossHit.with) A.say("What's that?", n); if (ent) { ent.x = n.x + 30; ent.y = n.y + 420; } g.radarRipple = { t: 0 }; }
      if (st.ossHit) { const H = st.ossHit; H.t += dt; if (ent) { const k = Math.min(1, H.t / 2.6), tx = H.with ? e.x : n.x, ty = H.with ? e.y : n.y; ent.x += (tx - ent.x) * Math.min(1, dt * 3 * (0.4 + k)); ent.y += (ty - ent.y) * Math.min(1, dt * 3 * (0.4 + k)); }
        if (H.t > 2.7) { st.followed = !!H.with; st.ossieGone = true; st.ossHit = null; g.logFall = null; if (ent) ent.placeFar(me, 1400); if (st.followed) A.die('Attacked'); else { for (const c of g.fauna.list) if (!c.squid && Math.hypot(c.x - e.x, c.y - e.y) < 60) { c.fleeT = 6; c.vy = -2.5; } } A.save(); } } }
  }
  // Kade's lamp: squid come to it
  if (ev === 'lampPack' && !st.lampPack && near('slope300', 34)) { st.lampPack = true; wave(g, PL.slope300, 7); }
  // the recorder: the sound, and what makes it
  if (ev === 'thingNear' && !st.recNear && near('ledge700', 30) && ent) { st.recNear = true; ent.placeFar(me, 420); ent.marked = true; ent.attn = 1; ent.state = 'search'; ent.lastX = me.x; ent.lastY = me.y; }
  // Pryce's crate: Dave stops him on the way down
  if (ev === 'intercept') {
    if (!st.feedTo && !st.icept && me.y > 380 && Math.abs(me.x - PL.feeding.x) < 80) { st.icept = 1; const sx = me.x - (e.facing || 1) * -9; npc(g, 'idave', { kind: 'dave', x: sx, y: me.y + 16, lamp: true, sp: 3.4, set: { follow: { side: 1, back: -3.6, dy: 0.4 } } }); npc(g, 'h1', { kind: 'hunter', x: sx + 3, y: me.y + 19, lamp: true, sp: 3.2, set: { follow: { side: 1, back: -6, dy: 2.2 } } }); npc(g, 'h2', { kind: 'hunter', x: sx - 3, y: me.y + 20, lamp: true, sp: 3.2, set: { follow: { side: -1, back: -5.6, dy: 1.7 } } }); } /* they come up out of the dark across his path and keep with him until he has heard Dave out */
    if (st.icept === 1) { const dn = npc(g, 'idave'); if (dn && Math.hypot(dn.x - me.x, dn.y - me.y) < 6) { st.icept = 2; A.talk(SCENES.intercept, () => { if (st.feedTo !== 'dave') A.say(SCENES.interceptNo[0][1], dn); for (const id of ['idave', 'h1', 'h2']) { const q = npc(g, id); if (q) { q.follow = null; q.tx = q.x - 40; q.ty = q.y + 60; q.leave = 6; } } A.save(); }); } }
    for (const id of ['idave', 'h1', 'h2']) { const q = npc(g, id); if (q && q.leave != null && (q.leave -= dt) < 0) npcGone(g, id); }
    if (st.feedTo === 'dave' ? near('dave') : (st.feedTo || !st.icept || st.icept === 2) && near('feeding')) st.feedDone = true;
  }
  // the fights: the gun in hand, Hunters beside him
  const hunters = (n) => { for (let i = 0; i < n; i++) npc(g, 'f' + i, { kind: 'hunter', x: me.x - 6 - i * 2, y: me.y + 3, lamp: true, sp: 2.4, set: { follow: { side: i % 2 ? 1 : -1, back: 3 + i * 1.3, dy: 1.6 + i * 0.5 } } }); }, noHunters = () => { for (let i = 0; i < 6; i++) npcGone(g, 'f' + i); };
  if (ev === 'ridgeFight' && !st.ridgeClear) { if (near('ridge', 60)) hunters(2); if (fight(g, st, 'ridge', PL.ridge, 3, 8)) { st.ridgeClear = true; noHunters(); A.save(); } }
  if (ev === 'haulFight' && !st.haulHeld) { if (near('dave', 30)) hunters(4); if (fight(g, st, 'haul', { ...PL.dave, r: 30 }, 3, 10)) { st.haulHeld = true; noHunters(); A.save(); } }
  if (ev === 'mouthFight' && !st.mouthClear) { if (near('mouth', 60)) hunters(3); if (fight(g, st, 'mouth', PL.mouth, 2, 9, true)) { st.mouthClear = true; noHunters(); A.save(); } }
  // counting in the dark
  if (ev === 'countDark' && !st.counted) { if (near('feeding', 6) && !e.lampOn && !e.inSub) { st.countT = (st.countT || 0) + dt; if (!st.countW && st.countT > 3) { st.countW = true; wave(g, PL.feeding, 9); for (const c of g.fauna.list) if (c.story) { c.hunting = false; c.squid.wait = 999; } } if (st.countT > 20) { st.counted = true; for (const c of g.fauna.list) if (c.story) c.dead = true; g.fauna.list = g.fauna.list.filter((c) => !c.story); A.save(); } } else if (e.lampOn) st.countT = 0; }
  // down to the marker with Finn
  if (ev === 'finnDive' && !st.markerOn) { st.finnWith = true; const n = npc(g, 'finn'); if (n) { n.hold = false; n.lamp = true; n.sp = 2.5; n.follow = { side: 1, back: 2.2, dy: 1.2 }; }
    const says = SCENES.finnDown.filter((b) => b[0] === 'f'); for (const [i, d] of [[0, 400], [1, 560], [2, 720], [3, 880]]) if (me.y > d && (st.finnSaid || 0) <= i && n) { st.finnSaid = i + 1; A.say(says[i][1], n); }
    if (near('lip1000') && !st.lipTalk) { st.lipTalk = true; st.thingOn = true; if (ent) { ent.placeFar(me, 470); ent.marked = true; ent.attn = 0.6; } g.radarRipple = { t: 0 }; A.talk(SCENES.finnMarker, () => { st.markerOn = true; A.save(); }); } }
  if (st.markerOn && st.finnWith) { const n = npc(g, 'finn'), q = PL['@finn']; if (n) { n.follow = null; n.tx = q.x; n.ty = q.y; if (Math.hypot(n.x - q.x, n.y - q.y) < 1 || near('landing')) { st.finnWith = false; n.x = q.x; n.y = q.y; n.hold = true; n.lamp = false; } } }
  // the ambush, past the Shoals
  if (ev === 'ambush' && !st.ambushed) { if (!st.ambT && me.x < PL.barge.x - 50) { st.ambT = 0.01; const dir = -1; for (const [id, dx, dy] of [['ellis', 9, 0], ['c1', 12, 2.5], ['c2', 12, -2.2]]) npc(g, id, { kind: id === 'ellis' ? 'ellis' : 'crew', x: me.x + dir * 36, y: me.y + dy + 8, lamp: true, sp: 3, set: { tx: me.x + dir * dx, ty: me.y + dy } }); g.subAmb = { x: me.x + dir * 30, y: me.y + 9, t: 0 }; }
    if (st.ambT) { st.ambT += dt; const n = npc(g, 'ellis'); if (st.ambT > 0.02 && !st.ambTalk && n && Math.hypot(n.x - me.x, n.y - me.y) < 11) { st.ambTalk = true; A.talk(SCENES.ambush, () => { const gone = () => { for (const id of ['ellis', 'c1', 'c2']) npcGone(g, id); g.subAmb = null; };
      if (st.sold) { A.cash(10000000); st.ambushed = true; gone(); A.save(); } else { A.say(SCENES.ambushNo[0][1], n); setTimeout(() => { st.ambushed = true; gone(); A.die('Attacked'); A.save(); }, 1800); } }); } } }
  // the cave, if he refused: Ellis has been saying the wrong word for an hour
  if (ev === 'caveGood' && !st.robbed && near('cave') && !st.caveT) { st.caveT = 1; npc(g, 'ellis', { kind: 'ellis', x: PL.cave.x - 4, y: PL.cave.y + 1, lamp: true, set: { hold: true } });
    A.talk(SCENES.caveGood, () => { st.stone = true; A.gain('stone'); setTimeout(() => A.talk(SCENES.caveRob, () => { st.stone = false; st.robbed = true; npcGone(g, 'ellis'); A.die('Attacked'); A.save(); }), 2600); }); }
  // the cage, if he sold it
  if (ev === 'cageMargaret' && !st.cageDropped) { st.cageT = st.cageT || 0.01; const n = npc(g, 'margaret', { kind: 'margaret', x: PL.cage.x, y: PL.cage.y, set: { hold: true, x: PL.cage.x, y: PL.cage.y + (st.cageFall || 0) } });
    if (near('cage') && !st.cageTalk) { st.cageTalk = true; A.talk(SCENES.cage, () => { st.cageGo = true; }); }
    if (st.cageGo) { st.cageFall = (st.cageFall || 0) + dt * (4 + (st.cageFall || 0) * 1.4); if (st.cageFall > 160) { st.cageDropped = true; st.margaretGone = true; st.cageFall = 0; st.cageGo = false; npcGone(g, 'margaret'); A.save(); } } }
  if (ev === 'caveDark' && !st.caged) {
    if (near('cave') && !st.caveT) { st.caveT = 1; A.talk(SCENES.caveDark, () => { st.stone = true; A.gain('stone'); setTimeout(() => A.talk(SCENES.betrayed, () => { st.stone = false; st.inCage = 0.01; e.inSub = false; e.x = PL.cage.x; e.y = PL.cage.y; e.vx = e.vy = 0; if (ent) { ent.placeFar(e, 480); ent.marked = true; ent.attn = 1; } A.save(); }), 2600); }); }
    if (st.inCage) { st.inCage += dt; e.x = clamp(e.x, PL.cage.x - 1.2, PL.cage.x + 1.2); e.y = clamp(e.y, PL.cage.y - 1.3, PL.cage.y + 1.3); if (ent) { ent.x += (e.x - ent.x) * Math.min(1, dt * 0.5); ent.y += (e.y - ent.y) * Math.min(1, dt * 0.5); }
      if (st.inCage > 9) { st.inCage = 0; st.caged = true; if (ent) ent.placeFar(e, 1500); A.die('Attacked'); A.save(); } } }
}
// what happens when a step is finished (its `after`)
export function originsAfter(g, st, what, A) {
  if (what === 'finnGone') { st.finnGone = true; if (g.entity) { const me = g.earl; g.radarRipple = { t: 0 }; g.entity.placeFar(me, 480); } }
  if (what === 'ruin') st.ruins = true;
  if (what === 'note') A.confirm('A note, fixed to the door with a knife', SCENES.note[0], 'Go on');
  if (what === 'part2') { st.end = st.sold ? 'dark' : 'good'; A.part2(); }
}
// who is within reach to speak to (a person with a place in the water; the island's two are met by walking to them)
export function nearPerson(g, st) {
  const PL = placesOf(g.world), e = g.earl; if (e.inSub || g.aboard || g.ashore) return null; let best = null, bd = 1e9;
  for (const who of ['margaret', 'ossie', 'finn', 'pryce', 'crab']) { if ((who === 'margaret' && (st.margaretGone || st.cageT)) || (who === 'ossie' && (st.ossieGone || st.ossieDive)) || (who === 'finn' && (st.finnGone || st.finnWith)) || (who === 'pryce' && st.ruins)) continue;
    const q = PL['@' + who], d = who === 'ossie' ? Math.hypot(e.x - q.x, Math.max(0, e.y - 1.5)) - 5 : Math.hypot(e.x - q.x, e.y - q.y); if (d < 3.6 && d < bd) { bd = d; best = { who, x: q.x, y: q.y }; } }
  return best;
}

// ---- drawing
const steel = (ctx, x, y, w, h, a = '#3a4444', b = '#1c2424') => { const gr = ctx.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b); ctx.fillStyle = gr; ctx.fillRect(x, y, w, h); };
function person(R, g, ctx, S, Sy, ppm, t, n, amb) {
  const L = LOOKS[n.kind] || {}, was = DIVER_LOOK; ctx.save(); ctx.translate(S(n.x), Sy(n.y)); ctx.scale(n.face || 1, 1); ctx.rotate(n.hold ? 0 : n.ang || 0);
  const gear = { kind: 'none', tier: 0, t, suit: L.suit || 'wet', bag: [], noTank: !!n.dry, noMask: !!n.dry, land: !!n.dry };
  try { drawEarl(ctx, (n.dry ? 1.7 : EARL_SIZE) * ppm, n.kick || 0, n.hold ? 0 : clamp((n.v || 0) / 3, 0, 1), n.lamp ? 'rgba(232,226,200,0.9)' : null, amb, gear); } catch (err) { /* a look the body cannot wear: skipped */ }
  setDiverLook(was); ctx.restore();
}
export function drawOrigins(R, g, ctx, S, Sy, ppm, t, inView) {
  const W = g.world, P = g.profile; if (!P) return; const st = P.story || {}, PL = placesOf(W), m = ppm, amb = 1;
  const X = (x) => S(x), Y = (y) => Sy(y), box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X(x), Y(y), w * m, h * m); };
  // the lamps these places and people carry: they light the dark water round them (render.js lays them into its light)
  const LL = R.origLights = [], light = (x, y, r, col, al) => { if (inView(x, y, r + 10)) LL.push({ x: X(x), y: Y(y), r: r * m, col, a: al }); }, WARM = [255, 214, 150], COOL = [200, 226, 220];
  light(PL.hut.x + 0.9, PL.hut.y - 0.3, 7, WARM, 0.5); light(PL.landing.x + 2.1, PL.landing.y - 0.9, 9, WARM, 0.5); if (!st.ruins) for (const dx of [-9, -2, 6, 12]) light(PL.academy.x + dx, PL.academy.y - 1, 11, COOL, 0.42);
  if (st.sold || st.cageT) light(PL.cage.x, PL.cage.y - 2 + (st.cageFall || 0), 8, WARM, 0.55); if (!(st.taken && st.taken.o_favour !== undefined)) light(PL.slope300.x, PL.slope300.y, 5, WARM, 0.5);
  for (const s2 of [g.subAmb, st.cageT && !st.cageDropped ? { x: PL.cage.x - 9, y: PL.cage.y + 1 } : null]) if (s2) light(s2.x + 2.6, s2.y, 9, WARM, 0.55);
  if (g.npcs) for (const n of g.npcs.values()) if (n.lamp || n.kind === 'margaret' || n.kind === 'pryce' || n.kind === 'finn') light(n.x, n.y, 4.6, WARM, n.lamp ? 0.5 : 0.34);
  // Margaret's hut: a steel box on four legs, one lit window, pots stacked against it, her slate on the near leg
  { const h = PL.hut, f = W.floorAt(h.x); if (inView(h.x, h.y, 30)) {
    for (const lx of [-2.6, 2.4]) box(h.x + lx, h.y + 1.0, 0.22, f - h.y - 1.0, '#222a2a');
    box(h.x - 2.9, f - 0.5, 0.9, 0.5, '#5a4630'); // the timber under the near leg, once he has brought it
    steel(ctx, X(h.x - 3.1), Y(h.y - 1.5), 6.2 * m, 2.5 * m); ctx.strokeStyle = 'rgba(10,14,14,0.7)'; ctx.lineWidth = Math.max(1, m * 0.05); for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(X(h.x - 3.1 + i * 1.03), Y(h.y - 1.5)); ctx.lineTo(X(h.x - 3.1 + i * 1.03), Y(h.y + 1.0)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(120,60,30,0.35)'; for (let i = 0; i < 7; i++) ctx.fillRect(X(h.x - 2.8 + i * 0.85), Y(h.y - 1.5), m * 0.07, m * (0.5 + (i * 37 % 10) * 0.12)); // rust weeping from the roof
    const wg = ctx.createRadialGradient(X(h.x + 0.9), Y(h.y - 0.3), 1, X(h.x + 0.9), Y(h.y - 0.3), m * 1.4); wg.addColorStop(0, 'rgba(236,206,140,0.95)'); wg.addColorStop(1, 'rgba(236,206,140,0)'); ctx.fillStyle = wg; ctx.fillRect(X(h.x - 0.6), Y(h.y - 1.8), m * 3, m * 3);
    ctx.fillStyle = '#e8cc8c'; ctx.beginPath(); ctx.arc(X(h.x + 0.9), Y(h.y - 0.3), m * 0.42, 0, TAU); ctx.fill(); ctx.strokeStyle = '#121818'; ctx.lineWidth = Math.max(1.5, m * 0.09); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(150,140,110,0.8)'; ctx.lineWidth = Math.max(1, m * 0.04); ctx.strokeRect(X(h.x + 3.4), Y(f - 0.6 - i * 0.55), m * 0.9, m * 0.5); ctx.beginPath(); ctx.moveTo(X(h.x + 3.4), Y(f - 0.6 - i * 0.55)); ctx.lineTo(X(h.x + 4.3), Y(f - 0.1 - i * 0.55)); ctx.stroke(); }
    box(h.x - 3.0, h.y + 1.2, 0.95, 0.7, '#161a1a'); ctx.fillStyle = 'rgba(226,220,198,0.9)'; ctx.font = `600 ${Math.max(6, m * 0.17)}px "Barlow Semi Condensed",sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('OWED', X(h.x - 2.52), Y(h.y + 1.45)); ctx.fillText(st.owed != null ? '$' + (st.owed >= 1e6 ? Math.round(st.owed / 1e6) + 'M' : st.owed) : '$1,000', X(h.x - 2.52), Y(h.y + 1.75));
    if (st.deepest > 200) { ctx.fillStyle = 'rgba(226,220,198,0.6)'; ctx.fillText(Math.round(st.deepest) + ' m', X(h.x + 2.5), Y(h.y + 1.6)); } ctx.textAlign = 'left'; } }
  // the outer buoy's pot, and the timber and a shell in the kelp
  { const b = PL.buoy; if (inView(b.x, b.y, 20) && (st.taken || {}).o_500 !== undefined) { ctx.strokeStyle = 'rgba(160,150,120,0.85)'; ctx.lineWidth = Math.max(1, m * 0.05); ctx.strokeRect(X(b.x - 0.5), Y(b.y - 0.1), m, m * 0.6); ctx.beginPath(); ctx.moveTo(X(b.x), Y(b.y - 0.1)); ctx.lineTo(X(b.x), Y(b.y - 3)); ctx.stroke(); ctx.fillStyle = '#8a3a24'; ctx.beginPath(); ctx.arc(X(b.x), Y(b.y - 3.2), m * 0.22, 0, TAU); ctx.fill(); } }
  { const k = PL.kelp; if (inView(k.x, k.y, 20)) { ctx.save(); ctx.translate(X(k.x), Y(k.y)); ctx.rotate(-0.25); ctx.fillStyle = '#5c4832'; ctx.fillRect(-m * 1.1, -m * 0.13, m * 2.2, m * 0.26); ctx.fillStyle = 'rgba(30,22,14,0.5)'; for (let i = 0; i < 5; i++) ctx.fillRect(-m + i * m * 0.45, -m * 0.13, m * 0.03, m * 0.26); ctx.restore(); } }
  // Ossie's barge on the Shoals: a rust-red hull, an awning, a crate, his spanner's nail, the chain down
  { const b = PL.barge; if (inView(b.x, 0, 60)) { const gr = ctx.createLinearGradient(0, Y(-0.9), 0, Y(1.3)); gr.addColorStop(0, '#7a3626'); gr.addColorStop(1, '#3c1a14'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(X(b.x - 9), Y(-0.9)); ctx.lineTo(X(b.x + 9), Y(-0.9)); ctx.lineTo(X(b.x + 8), Y(1.3)); ctx.lineTo(X(b.x - 8), Y(1.3)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,10,8,0.45)'; for (let i = 0; i < 9; i++) ctx.fillRect(X(b.x - 8 + i * 2), Y(-0.9), m * 0.06, m * 2.2);
    box(b.x + 0.5, -3.6, 0.12, 2.7, '#2a2420'); box(b.x + 5.4, -3.6, 0.12, 2.7, '#2a2420'); ctx.fillStyle = '#8a8266'; ctx.beginPath(); ctx.moveTo(X(b.x), Y(-3.7)); ctx.lineTo(X(b.x + 6), Y(-3.5)); ctx.lineTo(X(b.x + 6.1), Y(-3.2)); ctx.lineTo(X(b.x - 0.1), Y(-3.4)); ctx.closePath(); ctx.fill();
    box(b.x + 3.4, -1.6, 0.9, 0.7, '#5a4630'); if (!st.ossieGone && !st.ossieDive) { box(b.x + 3.5, -1.95, 0.32, 0.36, '#16120e'); box(b.x + 3.95, -1.95, 0.32, 0.36, '#16120e'); } // his boots, up on the crate
    if (st.taken && st.taken.o_thursday !== undefined) { ctx.strokeStyle = '#b8b8b0'; ctx.lineWidth = Math.max(1, m * 0.06); ctx.beginPath(); ctx.moveTo(X(b.x + 0.62), Y(-2.9)); ctx.lineTo(X(b.x + 0.62), Y(-2.3)); ctx.stroke(); }
    if (st.taken && st.taken.o_thu2 && !st.ossSaid) box(b.x - 3.6, -1.2, 0.5, 0.3, '#141010'); // her log on the deck
    ctx.strokeStyle = 'rgba(60,58,52,0.9)'; ctx.lineWidth = Math.max(1, m * 0.09); ctx.setLineDash([m * 0.3, m * 0.16]); ctx.beginPath(); ctx.moveTo(X(b.x - 7), Y(1.2)); ctx.lineTo(X(b.x - 7), Y(Math.min(W.floorAt(b.x - 7), 140))); ctx.stroke(); ctx.setLineDash([]);
    if (!(st.taken && st.taken.o_thursday !== undefined)) { const k = 0.5 + 0.5 * Math.sin(t * 1.4); ctx.fillStyle = `rgba(220,220,210,${(0.4 + 0.5 * k).toFixed(2)})`; ctx.fillRect(X(PL.spanner.x) - m * 0.2, Y(PL.spanner.y), m * 0.4, m * 0.07); } }
    if (g.logFall) { ctx.save(); ctx.translate(X(g.logFall.x), Y(g.logFall.y)); ctx.rotate(g.logFall.t * 2.2); ctx.fillStyle = '#141010'; ctx.fillRect(-m * 0.25, -m * 0.16, m * 0.5, m * 0.32); ctx.restore(); } }
  // the Station's landing, the marker on the lip, the lamp on the slope, the recorder's ledge, the crab's helmet
  { const l = PL.landing; if (inView(l.x, l.y, 30)) { steel(ctx, X(l.x - 2.4), Y(l.y + 1.1), 4.8 * m, 0.28 * m); box(l.x - 2.4, l.y + 1.1, 0.14, 3, '#1a2020'); const on = 0.75 + 0.25 * Math.sin(t * 9) * (st.finnGone ? 1 : 0.2); ctx.fillStyle = `rgba(232,220,170,${(0.85 * on).toFixed(2)})`; ctx.beginPath(); ctx.arc(X(l.x + 2.1), Y(l.y - 0.9), m * 0.16, 0, TAU); ctx.fill(); box(l.x + 2.05, l.y - 0.8, 0.1, 1.9, '#1a2020');
    if (st.finnGone) { ctx.fillStyle = '#b8b29a'; ctx.fillRect(X(l.x - 0.4), Y(l.y + 0.95), m * 0.4, m * 0.16); } } }
  for (const [id, lit] of [['slope300', !(st.taken && st.taken.o_favour !== undefined)], ['ledge700', !(st.taken && st.taken.o_feed !== undefined)]]) { const q = PL[id]; if (lit && inView(q.x, q.y, 20)) { const gl = ctx.createRadialGradient(X(q.x), Y(q.y), 1, X(q.x), Y(q.y), m * 1.6); gl.addColorStop(0, id === 'slope300' ? 'rgba(236,224,180,0.9)' : 'rgba(200,60,40,0.6)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(X(q.x) - m * 2, Y(q.y) - m * 2, m * 4, m * 4); box(q.x - 0.2, q.y - 0.1, 0.4, 0.2, '#2a2a26'); } }
  { const q = PL.lip1000; if (inView(q.x, q.y, 20)) { box(q.x - 0.1, q.y - 1.4, 0.2, 2.6, '#2a2c2c'); if (st.markerOn && !st.finnGone) { const k = 0.6 + 0.4 * Math.sin(t * 3); ctx.fillStyle = `rgba(210,50,36,${k.toFixed(2)})`; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y - 1.5), m * 0.2, 0, TAU); ctx.fill(); } } }
  { const q = PL['@crab']; if (inView(q.x, q.y, 14) && st.end == null) { ctx.save(); ctx.translate(X(q.x), Y(q.y)); ctx.rotate(0.5); ctx.fillStyle = '#a8902c'; ctx.beginPath(); ctx.arc(0, -m * 0.25, m * 0.36, 0, TAU); ctx.fill(); ctx.fillStyle = '#10100c'; ctx.beginPath(); ctx.arc(m * 0.12, -m * 0.25, m * 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(226,226,214,0.7)'; for (let i = 0; i < 6; i++) ctx.fillRect(-m * 0.3 + i * m * 0.1, -m * 0.62 - (i % 2) * m * 0.05, m * 0.03, m * 0.1); ctx.restore();
    const up = 0.5 + 0.5 * Math.sin(t * 0.8); ctx.strokeStyle = '#8a3a22'; ctx.lineWidth = Math.max(1, m * 0.035); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X(q.x) + s * m * 0.05, Y(q.y) - m * 0.3); ctx.lineTo(X(q.x) + s * m * 0.09, Y(q.y) - m * (0.42 + 0.08 * up)); ctx.stroke(); ctx.fillStyle = '#0c0c0a'; ctx.fillRect(X(q.x) + s * m * 0.09 - 1, Y(q.y) - m * (0.44 + 0.08 * up) - 1, 2, 2); } } }
  // the Academy: glass domes on the slope, lit; or broken open and dark
  { const a = PL.academy; if (inView(a.x, a.y, 50)) { const f = a.y + 1.1; /* its deck: a level steel floor stood on legs over the slope */ for (const lx of [-13, -6, 1, 8, 15]) box(a.x + lx, f, 0.28, Math.max(0.5, W.floorAt(a.x + lx) - f), '#1c2424'); steel(ctx, X(a.x - 14.5), Y(f), 31 * m, 0.4 * m, '#46504e', '#222a2a'); for (const [dx, r] of [[-9, 3.2], [-2, 4.4], [6, 3.6], [12, 2.6]]) { const cx = X(a.x + dx), cy = Y(f);
    if (!st.ruins) { const gl = ctx.createRadialGradient(cx, cy - r * m * 0.3, 1, cx, cy, r * m * 1.5); gl.addColorStop(0, 'rgba(210,226,220,0.34)'); gl.addColorStop(1, 'rgba(210,226,220,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - r * m * 1.6, cy - r * m * 1.6, r * m * 3.2, r * m * 1.7);
      ctx.fillStyle = 'rgba(170,196,190,0.2)'; ctx.beginPath(); ctx.arc(cx, cy, r * m, Math.PI, 0); ctx.fill(); ctx.strokeStyle = 'rgba(210,224,218,0.75)'; ctx.lineWidth = Math.max(1, m * 0.06); ctx.stroke(); for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.arc(cx, cy, r * m, Math.PI + i * 0.785, Math.PI + i * 0.785 + 0.001); ctx.lineTo(cx, cy); ctx.stroke(); } }
    else { ctx.strokeStyle = 'rgba(120,134,130,0.55)'; ctx.lineWidth = Math.max(1, m * 0.06); for (const [a0, a1] of [[Math.PI, Math.PI + 0.7], [Math.PI + 1.3, Math.PI + 1.75], [-0.5, 0]]) { ctx.beginPath(); ctx.arc(cx, cy, r * m, a0, a1); ctx.stroke(); } ctx.fillStyle = 'rgba(200,210,206,0.35)'; for (let i = 0; i < 5; i++) ctx.fillRect(cx + (i - 2) * r * m * 0.35, cy - m * 0.1, m * 0.25, m * 0.05); } }
    if (st.ruins) { box(a.x - 5.4, f - 2.1, 0.9, 2.1, '#1c2222'); ctx.fillStyle = '#d8d0b8'; ctx.fillRect(X(a.x - 5.2), Y(f - 1.5), m * 0.4, m * 0.3); ctx.fillStyle = '#8a8a84'; ctx.fillRect(X(a.x - 5.02), Y(f - 1.62), m * 0.04, m * 0.22); } } }
  { const q = PL.feeding; if (inView(q.x, q.y, 24)) { ctx.fillStyle = 'rgba(206,198,176,0.2)'; ctx.beginPath(); ctx.ellipse(X(q.x), Y(q.y + 0.9), m * 6, m * 0.5, 0, 0, TAU); ctx.fill(); } }
  // the cage under the Station, and the Station's submarine
  { const c = PL.cage, fall = st.cageFall || 0; if (inView(c.x, c.y + fall, 30) && (st.sold || st.cageT)) { const cx = X(c.x), cy = Y(c.y + fall); ctx.strokeStyle = '#3a4040'; ctx.lineWidth = Math.max(1.5, m * 0.09); ctx.strokeRect(cx - m * 1.6, cy - m * 1.7, m * 3.2, m * 3.4); for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx - m * 1.6 + i * m * 0.53, cy - m * 1.7); ctx.lineTo(cx - m * 1.6 + i * m * 0.53, cy + m * 1.7); ctx.stroke(); }
    ctx.setLineDash([m * 0.3, m * 0.16]); ctx.beginPath(); ctx.moveTo(cx, cy - m * 1.7); ctx.lineTo(cx, cy - m * 40); ctx.stroke(); ctx.setLineDash([]); const k = 0.8 + 0.2 * Math.sin(t * 11); ctx.fillStyle = `rgba(232,220,170,${(0.7 * k).toFixed(2)})`; ctx.beginPath(); ctx.arc(cx, cy - m * 2, m * 0.14, 0, TAU); ctx.fill(); } }
  for (const s of [g.subAmb, st.cageT && !st.cageDropped ? { x: PL.cage.x - 9, y: PL.cage.y + 1 } : null]) if (s && inView(s.x, s.y, 30)) { const gr = ctx.createLinearGradient(0, Y(s.y - 1.4), 0, Y(s.y + 1.4)); gr.addColorStop(0, '#39423e'); gr.addColorStop(1, '#151b1a'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(X(s.x), Y(s.y), m * 4.6, m * 1.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(236,214,150,0.9)'; ctx.beginPath(); ctx.arc(X(s.x + 2.6), Y(s.y - 0.2), m * 0.45, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(210,216,206,0.5)'; ctx.font = `600 ${Math.max(7, m * 0.5)}px "Barlow Semi Condensed",sans-serif`; ctx.fillText('7', X(s.x - 1.6), Y(s.y + 0.2)); }
  // the village and the Listeners' tents, on the island
  if (inView(ISLE.top0 + 3, -3, 40)) { const gy = Y(W.floorAt(JUNE_X)); for (const [dx, col, door] of [[-3.2, '#6a6252', '#3a3428'], [0, '#74705e', '#2c4a66'], [2.6, '#625c4c', '#3a3428']]) { const hx = X(JUNE_X + dx); ctx.fillStyle = col; ctx.fillRect(hx - m * 1.1, gy - m * 2.0, m * 2.2, m * 2.0); ctx.fillStyle = '#3a342c'; ctx.beginPath(); ctx.moveTo(hx - m * 1.3, gy - m * 2.0); ctx.lineTo(hx, gy - m * 2.8); ctx.lineTo(hx + m * 1.3, gy - m * 2.0); ctx.closePath(); ctx.fill(); ctx.fillStyle = door; ctx.fillRect(hx - m * 0.3, gy - m * 1.1, m * 0.6, m * 1.1); }
    ctx.strokeStyle = 'rgba(40,36,30,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(JUNE_X + 1.2), gy - m * 1.7); ctx.lineTo(X(JUNE_X + 2.2), gy - m * 1.6); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#c8c0aa', '#8a6a5a', '#b0b4aa'][i]; ctx.fillRect(X(JUNE_X + 1.3 + i * 0.28), gy - m * 1.68, m * 0.2, m * (0.32 + (i % 2) * 0.1)); }
    const tx = X(TENT_X), ty = Y(W.floorAt(TENT_X)); ctx.fillStyle = '#7c765e'; ctx.beginPath(); ctx.moveTo(tx - m * 1.4, ty); ctx.lineTo(tx - m * 0.1, ty - m * 2.1); ctx.lineTo(tx + m * 1.2, ty); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#2a2620'; ctx.beginPath(); ctx.moveTo(tx - m * 0.4, ty); ctx.lineTo(tx - m * 0.1, ty - m * 1.3); ctx.lineTo(tx + m * 0.3, ty); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(30,28,24,0.9)'; ctx.beginPath(); ctx.moveTo(tx - m * 0.1, ty - m * 2.1); ctx.lineTo(tx - m * 0.1, ty - m * 3.4); ctx.lineTo(tx - m * 3.4, ty - m * 2.4); ctx.stroke(); }
  // the divers
  if (g.npcs) for (const n of g.npcs.values()) if (inView(n.x, n.y, 12) && !(n.kind === 'ossie' && n.dry)) person(R, g, ctx, S, Sy, ppm, t, n, amb);
  // the Squid Gun's spear, and blood
  for (const q of g.spears || []) { const k = q.t / 0.35; ctx.strokeStyle = `rgba(214,210,196,${(1 - k).toFixed(2)})`; ctx.lineWidth = Math.max(1, m * 0.05); ctx.beginPath(); ctx.moveTo(X(q.x0), Y(q.y0)); ctx.lineTo(X(q.x0 + (q.x1 - q.x0) * Math.min(1, k * 3)), Y(q.y0 + (q.y1 - q.y0) * Math.min(1, k * 3))); ctx.stroke(); }
  for (const q of g.bloods || []) { const k = q.t / 5, r = m * (0.5 + k * 2.4); const bg = ctx.createRadialGradient(X(q.x), Y(q.y - k), 1, X(q.x), Y(q.y - k), r); bg.addColorStop(0, `rgba(110,14,10,${(0.5 * (1 - k)).toFixed(2)})`); bg.addColorStop(1, 'rgba(110,14,10,0)'); ctx.fillStyle = bg; ctx.fillRect(X(q.x) - r, Y(q.y - k) - r, r * 2, r * 2); }
}
