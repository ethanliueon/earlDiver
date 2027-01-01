// (8.2.0, owner) Origins in the sea: where its people and places are, the other divers, the moments between the steps,
// and how they are drawn (docs/ORIGINS_SCRIPT.md). js/story.js holds the steps and every line; main.js plays the talk and
// pays; this module answers "where", moves whoever swims, and runs each step's event while it is taken.
//
// Places are found on the sea floor by depth (the world is generated), so each sits where its line in the script says.
// The other divers (js NPCS) are the diver's own body in the game's gear, moved by the same rules he moves by: they
// accelerate toward where they are going, overshoot a little, and make room when he comes close.
import { drawBlockade } from './blockade.js';
import { BOAT, ISLE, RADIO_X, yardX, ANGLER, HUT_X } from './world.js'; // (9.13.5) yardX: June at the yard
import { drawEarl, DIVER_LOOK, setDiverLook } from './earl_draw.js';
import { gunFire, drawGunShot } from './squidgun.js';
import { BUOY } from './buoy_draw.js'; // (10.9.0) the baked buoy's numbers
let OLDB = null;
const oldBuoyPic = () => {
  if (!OLDB && typeof Image !== 'undefined') {
    OLDB = new Image();
    OLDB.src = 'assets/buoy/old.webp';
  }
  return OLDB && OLDB.complete && OLDB.naturalWidth ? OLDB : null;
};
import {
  ART_PPM,
  potArt,
  POT,
  ossieBargeArt,
  sub7Art,
  SUB7,
  propArt,
  PROP,
  BALL_EYE,
  shelfArt,
  SHELF,
  villageArt,
  VILLAGE,
  tentArt,
  TENT,
  OBARGE,
  oldBuoyArt,
  OLDBUOY,
  stoneArt,
  hoardArt,
  HOARD,
  fleetArt,
  FLEET
} from './origins_art.js';
import { BELL, drawLanding } from './landing.js'; /* (10.0.6, owner) the Station's landing, modelled and baked */
import { CAGE, CAGE_PPM, FLOOD, cagePic, floodPic, chainPic } from './cage.js'; /* (10.0.6, owner) Kade's cage and its flood, modelled and baked */
import { drawHut, hutLights } from './hut.js'; // (10.0.2, owner) Margaret's hut, baked
import { drawAcademy, academyLights, ACAD } from './academy.js'; // (10.0.6, owner) the Academy, baked
import { drawBang } from './coins.js';
import { EARL_SIZE, clamp, TAU } from './util.js';
import { SPECIES_BY_ID } from './species.js';
import { SCENES, val } from './story.js';
import { inkBurst, HUMBOLDT, GIANT } from './squids.js';
import { DOOR } from './temple.js'; // (9.15.2) the doorway's opening
import { tunnelOf, hallOf, floorY } from './tunnel.js'; // (9.15.3, 9.15.4)

export const JUNE_X = ISLE.top0 + 2.2,
  TENT_X = RADIO_X - 1.2;
const findX = (W, d, x0, x1) => {
  let bx = x0,
    be = 1e9;
  for (let x = x0; x <= x1; x += 0.5) {
    const e = Math.abs(W.floorAt(x) - d);
    if (e < be) {
      be = e;
      bx = x;
    }
  }
  return bx;
};
// every place of the story, once a world
export function placesOf(W) {
  if (W._orig) return W._orig;
  const st = W.station || { x: 3533, y: 315 },
    dv = W.dave || { x: 3612, y: 1209 },
    cv = W.cave || { x: 2267, y: 1800 },
    F = (x) => W.floorAt(x);
  const hutX = HUT_X,
    kelpX = findX(W, 42, 4790, 4830),
    buoyX = findX(W, 57, 4760, 4795),
    bargeX = 4700,
    acX0 = findX(W, 170, 4640, 4690),
    acX =
      acX0 -
      14 /* (10.0.22) the Academy stands 14 m out from the slope at the depth it had: the ground climbs 19 m under its 34 m, so its two east domes were inside the rock; now its east end beds into the slope and the rest is on its legs */,
    feedX = findX(W, 600, 4540, 4588),
    ridgeX = findX(W, 900, 4490, 4540);
  const slopeX = findX(W, 400, st.x - 40, st.x - 4),
    ledgeX = findX(W, 700, st.x - 62, st.x - 40),
    crabX = findX(W, 900, st.x - 84, st.x - 52),
    lipX = findX(W, 1000, st.x - 90, st.x - 44),
    mouthX = findX(W, 1500, st.x - 112, st.x - 88),
    cageX = 4100; /* (8.3.3, owner: "completely in the open water") between the canyon's buoy and the cold seep's: at 666 m (owner) there is no rock for 400 m either way and the floor is 1,700 m under it. It hung beside the Station's cliff before */
  const P = {
    hut: { x: hutX, y: F(hutX) - 2.4, r: 9 },
    kelp: { x: kelpX, y: F(kelpX) - 0.6, r: 5 },
    buoy: { x: buoyX, y: F(buoyX) - 0.6, r: 6 },
    barge: { x: bargeX, y: 0.6, r: 16, deep: -5 },
    spanner: { x: bargeX - 7, y: 40, r: 5 },
    landing: { x: st.x + 15, y: st.y - 33, r: 13, deep: 150 },
    station: { x: st.x, y: st.y - 30, r: 40, deep: 150 },
    slope300: { x: slopeX, y: F(slopeX) - 0.8, r: 7 },
    ledge700: { x: ledgeX, y: F(ledgeX) - 0.8, r: 7 },
    crabledge: { x: crabX, y: F(crabX) - 0.5, r: 6 },
    lip1000: { x: lipX, y: F(lipX) - 1.2, r: 10 },
    mouth: { x: mouthX, y: F(mouthX) - 6, r: 26 },
    cage: { x: cageX, y: 666 /* (8.3.4, owner) */, r: 22 },
    oldbuoy: {
      x: cageX,
      y: 5,
      r: 16,
      deep: -3
    } /* (8.6.0, owner) the old buoy nobody ties to, straight over where the cage hangs: the stone is on a line under it */,
    academy: { x: acX, y: F(acX0) - 4.5, r: 18 },
    feeding: { x: feedX, y: F(feedX) - 1, r: 11 },
    ridge: { x: ridgeX, y: F(ridgeX) - 5, r: 22 },
    dave: { x: dv.x, y: dv.y - 4, r: 35, deep: 800 },
    cave: { x: cv.x + 14, y: cv.y, r: 45, deep: 1200 },
    village: { x: JUNE_X, y: -2, r: 30, deep: -9 }
  };
  // (9.15.0; docs/PLAN_TUNNEL.md) the tunnel chain's places: the doorway in the seamount's east wall below Dave's Haul (about
  // 1,250 m), three carved stones on the old reef wall west of Margaret's hut (70, 95 and 118 m), the guards' line just west
  // of the Station (BLOCK_X), and where the tunnel comes out: the temple in the west wall at the trench's mouth
  {
    const cliffX = findX(W, 1251, dv.x + 2, dv.x + 70),
      thr = F(cliffX);
    P.door = {
      x: cliffX + 2.0,
      y: thr - 1.6,
      thr,
      r: 9,
      deep: 900
    }; /* (9.15.2) the wall is sheer here: the doorway is cut in a buttress standing out of it (tools/bake_door.py), its sill at the cliff's line */
    const s1 = findX(W, 70, 4600, 4800),
      s2 = findX(W, 95, 4560, 4780),
      s3 = findX(W, 118, 4520, 4760);
    P.stone0 = { x: s1, y: F(s1) - 0.4, r: 2.4 };
    P.stone1 = { x: s2, y: F(s2) - 0.4, r: 2.4 };
    P.stone2 = { x: s3, y: F(s3) - 0.4, r: 2.4 };
    P.stones = { x: s2, y: F(s2) - 6, r: 30 };
    const tX = findX(W, 1560, mouthX - 40, mouthX + 2),
      yS = F(tX) + 2,
      xg = tX - 15;
    P.temple = {
      x: xg,
      y: yS - 2,
      wall: tX,
      xg,
      yS,
      r: 20
    }; /* (9.15.4) Sunken Sand's front: its gateway 15 m out from the wall's face, its sill at 1,562 m */ /* (9.15.2) at the west wall's face at 1,560 m, in the water west of it (it was inside the rock), where the temple is cut (9.15.4) */
  }
  // where each person is met
  P['@margaret'] = { x: hutX - 2.9, y: F(hutX - 2.9) - 1.3 };
  P['@ossie'] = { x: bargeX + 2.5, y: -1.9 };
  P['@finn'] = { x: st.x + 15.7, y: st.y - 33 + 1.1 - 1.02 };
  /* on the stage's deck */ P['@kade'] = { x: st.x, y: st.y - 40 };
  P['@pryce'] = { x: acX - 4.5, y: F(acX0) - 4.5 };
  /* on the Academy's deck */ P['@dave'] = { x: dv.x + 8, y: F(dv.x + 8) - 1.3 };
  /* (8.3.8) on his terrace, east of the airlock (he had no body: the mark hung 9 m over the hut) */ P['@crab'] = { x: crabX, y: F(crabX) - 0.4 };
  P['@june'] = { x: JUNE_X, y: -3.2 };
  P['@listener'] = { x: TENT_X, y: -3.2 };
  // (8.2.2) round the Station the ground is a cliff (10-30 m down for a metre sideways): a thing left there stands on a shelf off the wall, and the
  // place moves out onto it, so the thing, its mark and whoever comes to it are at one spot
  // (9.15.1) the old reef wall is steep from 60 to 130 m (a metre down for under a metre across), so each carved stone lies on a
  // ledge of rock off the wall, as the crab's helmet does, never half over the water
  for (const id of ['stone0', 'stone1', 'stone2']) {
    const q = P[id],
      f = F(q.x),
      dl = F(q.x - 1.2) - f,
      dr = F(q.x + 1.2) - f;
    if (Math.max(Math.abs(dl), Math.abs(dr)) > 0.5) {
      const side = dl > dr ? -1 : 1;
      q.shelf = { x: q.x, y: f, side };
      q.x += side * 0.9;
      q.y = f - 0.55;
    }
  }
  for (const id of ['slope300', 'ledge700', 'lip1000', '@crab']) {
    const q = P[id],
      f = F(q.x),
      dl = F(q.x - 1.2) - f,
      dr = F(q.x + 1.2) - f;
    if (Math.max(Math.abs(dl), Math.abs(dr)) > 1.6) {
      const side = dl > dr ? -1 : 1; /* the open water's side */
      q.shelf = { x: q.x, y: f, side };
      q.x += side * 0.9;
      q.y = f - 0.15 + (q.y - f);
    }
  }
  W._orig = P;
  return P;
}
// (9.15.0, owner; docs/PLAN_TUNNEL.md) Kade's guards hold the water west of the Station from the moment Dave sends him to the
// trench's mouth until he is through the doorway: two of the crew wait at the line at his depth, lamps on, and he stops
// there (he and his sub); the first time, that is the step ("turned back"). Never in a fight or a story scene.
export const BLOCK_X = 3509;
const BLOCK_STEPS = new Set([
  'o_blocked',
  'o_listen',
  'o_oldway',
  'o_waypay',
  'o_stones',
  'o_door',
  'o_push'
]); /* (10.0.0, owner) the chain is six steps: o_read, o_guardian and o_kadeno are gone */
function blockade(g, st, m, me, PL, A, dt) {
  const on = m && BLOCK_STEPS.has(m.id) && (m.id !== 'o_blocked' || st.taken[m.id]) && !st.doorOpen && !st.turnedBackDone;
  const nearL = on && Math.abs(me.x - BLOCK_X) < 70 && me.y < 1900;
  if (!nearL) {
    npcGone(g, 'guard1');
    npcGone(g, 'guard2');
    return;
  }
  const gy = Math.max(60, Math.min(1700, me.y));
  for (const [id, dy] of [
    ['guard1', -1.6],
    ['guard2', 1.8]
  ]) {
    const n = npc(g, id, { kind: 'crew', x: BLOCK_X - 3, y: gy + dy, lamp: true, sp: 1.6, face: 1 });
    if (n) {
      n.tx = BLOCK_X - 2.5;
      n.ty = gy + dy;
      n.face = 1;
    }
  }
  if (g.fight || g.storyScene) return;
  const edge = BLOCK_X + (g.earl.inSub ? 4 : 2.6);
  if (me.x < edge) {
    me.x = edge;
    me.vx = Math.max(me.vx || 0, 0.6);
    if (m.id === 'o_blocked' && !st.turnedBack) {
      st.turnedBack = true;
      A.save();
    } else if (!g.blockSaidT || g.time - g.blockSaidT > 9) {
      g.blockSaidT = g.time;
      A.say('Not past us.', { x: BLOCK_X - 3, y: gy - 3.2 });
    }
  }
}
export function placer(W, id) {
  const P = placesOf(W),
    q = P[id];
  return q ? { r: 8, deep: 0, ...q } : null;
}

// ---- the other divers
// (8.2.1, owner: "other divers of different shape, body size, height, suits and equipment") every diver in the story is
// their own person: h height and w build against the player's diver, the suit in the colours of the owner's painted cast
// (tools/people_src: Margaret's navy coat, Kade's black, Ellis's pale grey, Finn's olive, Pryce's stone coat), their own
// face in a glass helmet or behind a mask, their own cylinders and fins. suit: [cloth, light, panel, seam, glove].
const STEEL_T = (n, body, band) => ({ fx: 'paint', n, body, band, rivets: false }),
  FIN = (a, b, c, len = 1) => ({ c: [a, b, c], len });
const LOOKS = {
  margaret: {
    h: 0.96,
    w: 0.92,
    suit: ['#2a3862', '#50629a', '#36477a', '#b4b09e', '#141a2a'],
    look: { sex: 'f', skin: 1, hair: 'bun', hc: 5, eyes: 0 },
    helmet: 'h_bubble',
    tank: STEEL_T(1, ['#cfc8b2', '#a09a86', '#5c584c'], '#3a2c20'),
    fin: FIN('#161c2c', '#27324e', 'rgba(70,86,128,0.55)', 1.15)
  },
  ossie: {
    h: 0.92,
    w: 1.2,
    suit: ['#3a3226', '#6a5c44', '#4c4232', '#8a6a3a', '#1a1612'],
    look: { sex: 'm', skin: 2, hair: 'crop', hc: 5, beard: 3 },
    helmet: null,
    tank: STEEL_T(1, ['#8a5a34', '#6a4226', '#3a2416'], '#2a2a26'),
    fin: FIN('#2a241c', '#4a3e2c', 'rgba(110,92,60,0.5)', 0.8)
  },
  finn: {
    h: 0.99,
    w: 0.9,
    suit: ['#4a5a34', '#78894e', '#5c6e40', '#23261c', '#14170f'],
    look: {
      sex: 'm',
      skin: 1,
      hair: 'crop',
      hc: 0,
      hairCol: ['#2c2c32', '#1a1a1e', '#0c0c0e'] /* (8.9.0, owner: Finn is Asian, his hair black, as his new portrait; it was ash-brown curls) */,
      beard: 0
    },
    helmet: 'h_bubble',
    tank: STEEL_T(1, ['#7c8684', '#565e5c', '#2c3232'], '#b8501e'),
    fin: FIN('#14160f', '#2a3020', 'rgba(74,86,56,0.55)', 0.85)
  },
  kade: {
    h: 1.06,
    w: 1.06,
    suit: ['#131417', '#2e3036', '#1d1f23', '#8e9088', '#09090b'],
    look: { sex: 'm', skin: 1, hair: 'crop', hc: 2, hairCol: ['#6e563c', '#4a3828', '#2a2016'] /* (8.9.0) brown, as his new portrait */, beard: 0 },
    helmet: 'h_bubble',
    tank: STEEL_T(2, ['#3a3c40', '#232528', '#101113'], '#8e9088'),
    fin: FIN('#0c0c0e', '#1c1d20', 'rgba(60,62,68,0.6)', 1)
  },
  ellis: {
    h: 1.08,
    w: 1.12,
    suit: ['#716c66', '#a6a098', '#88827c', '#2a2c36', '#151518'],
    look: { sex: 'm', skin: 4, hair: 'curly', hc: 0, beard: 0 },
    helmet: 'h_bubble',
    tank: STEEL_T(2, ['#9a9690', '#6e6a64', '#3a3834'], '#2a2c36'),
    fin: FIN('#22221f', '#4a4844', 'rgba(130,126,118,0.5)', 1.1)
  },
  parker: {
    h: 1.0,
    w: 1.2,
    suit: ['#3a2a20', '#62493a', '#4a362a', '#8a6a48', '#14100c'],
    look: { sex: 'm', skin: 4, hair: 'crop', hc: 5, hairCol: ['#d2ccc0', '#a8a296', '#6c685e'], beard: 1 },
    helmet: 'h_bubble',
    tank: STEEL_T(2, ['#6a5a48', '#463a2e', '#221c16'], '#8a6a48'),
    fin: FIN('#16110d', '#32261c', 'rgba(110,84,58,0.5)', 0.95)
  } /* (8.9.0, owner) Parker: the money behind Kade. Broad, white-haired, in brown; he owns the boats */,
  crew: {
    h: 0.97,
    w: 1.16,
    suit: ['#4e4a46', '#7a756e', '#5e5a55', '#2a2c36', '#121214'],
    look: { sex: 'm', skin: 2, hair: 'buzz', hc: 2, beard: 2 },
    helmet: 'h_crew' /* (10.2.0, owner) Kade's crew are known by their banded helmets; only Kade, Ellis and Parker show a face */,
    tank: STEEL_T(2, ['#8a8680', '#625e58', '#34322e'], '#2a2c36'),
    fin: FIN('#1c1c1a', '#3c3a36', 'rgba(110,106,98,0.5)', 0.8)
  },
  crew2: {
    h: 1.11,
    w: 0.9,
    suit: ['#5a5650', '#8a857c', '#6c6862', '#2a2c36', '#121214'],
    look: { sex: 'f', skin: 3, hair: 'ponytail', hc: 0 },
    helmet: 'h_bubble',
    tank: STEEL_T(1, ['#9a9690', '#6e6a64', '#3a3834'], '#2a2c36'),
    fin: FIN('#1c1c1a', '#3c3a36', 'rgba(110,106,98,0.5)', 1.2)
  },
  pryce: {
    h: 0.95,
    w: 1,
    suit: ['#857f73', '#b2ab9c', '#999285', '#3a3c44', '#28282a'],
    look: { sex: 'm', skin: 0, hair: 'buzz', hc: 5, beard: 0 },
    helmet: 'h_bubble',
    tank: STEEL_T(1, ['#c4c0b4', '#98948a', '#56544e'], '#3a3c44'),
    fin: FIN('#3a3832', '#6a665c', 'rgba(150,144,130,0.5)', 0.75)
  },
  dave: {
    h: 1.02,
    w: 1.22,
    suit: ['#7a3a16', '#b8602a', '#8e4a1e', '#2a2018', '#1a1410'],
    look: { sex: 'm', skin: 1, hair: 'buzz', hc: 2, beard: 3 },
    helmet: 'h_copper',
    tank: STEEL_T(2, ['#8a5a34', '#6a4226', '#3a2416'], '#2a2018'),
    fin: FIN('#1c1612', '#3a2a1e', 'rgba(120,80,44,0.5)', 0.9)
  },
  june: {
    h: 0.97,
    w: 0.92,
    suit: ['#5a2420', '#8a3a32', '#6c2c28', '#1c1c20', '#1a1010'],
    look: { sex: 'f', skin: 1, hair: 'ponytail', hc: 0, hairCol: ['#2c2c32', '#1a1a1e', '#0c0c0e'] /* (8.9.0) Finn's sister: black */ },
    helmet: null,
    tank: STEEL_T(1, ['#8a8680', '#625e58', '#34322e'], '#5a2420'),
    fin: FIN('#1c1414', '#3a2422', 'rgba(120,60,54,0.5)', 1)
  } /* (8.3.3) June on the island, in her red vest */,
  hunter: {
    h: 0.94,
    w: 1.2,
    suit: ['#1a1b1d', '#34363a', '#8a3e1a', '#b8602a', '#121314'],
    look: { sex: 'm', skin: 3, hair: 'buzz', hc: 0, beard: 2 },
    helmet: 'h_copper',
    tank: STEEL_T(2, ['#5a4a3a', '#3e3228', '#1e1814'], '#8a3e1a'),
    fin: FIN('#141210', '#2c2620', 'rgba(90,70,50,0.5)', 0.8)
  },
  hunter2: {
    h: 1.1,
    w: 0.98,
    suit: ['#4a3a28', '#7a6244', '#5c4a34', '#a8602a', '#16120e'],
    look: { sex: 'f', skin: 2, hair: 'bob', hc: 3 },
    helmet: null,
    tank: STEEL_T(1, ['#6a5a44', '#4a3e30', '#241e18'], '#7a4a22'),
    fin: FIN('#141210', '#2c2620', 'rgba(90,70,50,0.5)', 1.2)
  },
  hunter3: {
    h: 1.01,
    w: 1.1,
    suit: ['#16191a', '#2c3236', '#2e3a2a', '#42503a', '#0e1011'],
    look: { sex: 'm', skin: 5, hair: 'curly', hc: 0, beard: 1 },
    helmet: 'h_bubble',
    tank: STEEL_T(2, ['#4a5448', '#343c32', '#1a1e18'], '#8a3e1a'),
    fin: FIN('#101210', '#242a22', 'rgba(70,84,64,0.5)', 1)
  }
};
const ACDIVER = (h, w, hair, hc, sex, skin) => ({
  h,
  w,
  suit: ['#857f73', '#b2ab9c', '#6c675d', '#3a3d3a', '#1a1b1a'],
  look: { sex, skin, hair, hc },
  helmet: 'h_bubble',
  tank: STEEL_T(1, ['#a8a498', '#7a766a', '#3e3c34'], '#6c675d'),
  fin: FIN('#2a2c28', '#4a4e46', 'rgba(150,146,132,0.5)', 1)
}); /* (8.5.0) the Academy's own in the water at the trench's mouth: bone-grey, glass helmets */
const STUDENTS = [
  // (8.3.8) the Academy's students, in its bone-grey: seen small through glass, so told apart by height, build and hair
  { h: 0.94, w: 0.9, suit: ['#857f73', '#b2ab9c', '#6c675d', '#3a3d3a', '#1a1b1a'], look: { sex: 'f', skin: 2, hair: 'bob', hc: 1 } },
  { h: 1.04, w: 0.98, suit: ['#7a766c', '#a8a294', '#646056', '#34383a', '#161718'], look: { sex: 'm', skin: 4, hair: 'buzz', hc: 0 } },
  { h: 0.98, w: 1.1, suit: ['#8c8678', '#b8b1a0', '#726c60', '#3c3a34', '#1a1916'], look: { sex: 'm', skin: 1, hair: 'curly', hc: 3, beard: 1 } },
  { h: 0.9, w: 0.94, suit: ['#80796c', '#aca594', '#686256', '#363a38', '#181918'], look: { sex: 'f', skin: 5, hair: 'ponytail', hc: 0 } },
  { h: 1.0, w: 0.92, suit: ['#868072', '#b0a998', '#6e685c', '#383a36', '#191a18'], look: { sex: 'f', skin: 3, hair: 'ponytail', hc: 2 } }
];
// several of a kind are not copies of one another: the Hunters and the Station crew take their look by who they are
const lookFor = (n) => {
  if (n.lk) return n.lk;
  /* (10.0.0) a look of their own (the blockade's crew: each in different gear) */ if (n.kind === 'acdiver') {
    const k = (String(n.id).charCodeAt(String(n.id).length - 1) || 0) % 3;
    return [ACDIVER(0.95, 0.92, 'bob', 1, 'f', 2), ACDIVER(1.03, 0.96, 'curly', 2, 'm', 1), ACDIVER(0.99, 1.06, 'buzz', 0, 'm', 4)][k];
  }
  if (n.kind === 'student') {
    const t = String(n.id);
    return STUDENTS[((+t[3] || 0) + (t.endsWith('b') ? 4 : 0)) % STUDENTS.length];
  }
  if (n.kind === 'hunter') {
    const k = (String(n.id).charCodeAt(String(n.id).length - 1) || 0) % 3;
    return LOOKS[['hunter', 'hunter2', 'hunter3'][k]];
  }
  if (n.kind === 'crew') return LOOKS[String(n.id).endsWith('2') ? 'crew2' : 'crew'];
  return LOOKS[n.kind] || {};
};
export function npc(g, id, o) {
  const N = g.npcs || (g.npcs = new Map());
  let n = N.get(id);
  if (!n && o) {
    n = {
      id,
      kind: o.kind || id,
      x: o.x,
      y: o.y,
      vx: 0,
      vy: 0,
      tx: o.x,
      ty: o.y,
      face: o.face || 1,
      kick: 0,
      ang: 0,
      sp: o.sp || 2.2,
      lamp: !!o.lamp,
      hold: !!o.hold
    };
    N.set(id, n);
  }
  if (n && o) Object.assign(n, o.set || {});
  return n;
}
export const npcGone = (g, id) => g.npcs && g.npcs.delete(id);
// (8.3.2, owner: "they shouldn't be in one area... Finn could be working on his diving bell") what somebody who waits does
// with the time: a short round of places about their own spot [dx, dy, seconds, working, facing], swum between, with the
// hands busy at the ones that are work. When he comes near they leave it, come back to their spot, turn to him and lift a
// hand; they go back to it when he has gone. Never further than a few metres: the mark over them stays true.
const ROUND = {
  finn: [
    [0, 0, 5],
    [1.2, -2.4, 8, 1, -1],
    [1.25, -0.9, 6, 1, -1],
    [-1.6, 0.02, 5, 0, 1],
    [1.25, -3.5, 7, 1, -1]
  ] /* the stage; the cylinders on the frame's near side; its lower rail; the stage's far end; the shackle at the top. Always outside the frame, never through the bell */,
  margaret: [
    [0, 0, 6],
    [-1.6, 0.1, 9, 1, -1],
    [0.9, -0.5, 7, 1, 1],
    [-0.7, 0, 5]
  ] /* before her door; the pots down the sand; the slate on the lamp arm */,
  ossie: [
    [0, 0, 6],
    [-1.7, 0, 8, 1, -1],
    [1.3, 0, 6, 1, 1],
    [-0.6, 0, 4]
  ],
  june: [
    [0, 0, 7],
    [1.15, 0, 8, 1, 1],
    [-1.1, 0, 6, 0, -1],
    [0.35, 0, 5, 1, -1]
  ] /* (8.3.7) they walk now: Ossie along his deck between the winch and the crates; June from her window to the drying line, to her door, to the bucket */,
  dave: [
    [0, 0, 6],
    [1.5, 0, 8, 1, 1],
    [-1.3, -1.5, 7, 1, -1],
    [0.8, -0.4, 4],
    [-2.1, 0, 8, 1, -1]
  ] /* (8.3.8) outside his airlock, never past the terrace's lip (it drops away 3 m east of him): at the crates, out toward the edge, up at the hatch's wheel, back by his sign */,
  pryce: [
    [0, 0, 7],
    [2.6, 0, 8, 1, 1],
    [-2.2, 0, 8, 1, -1],
    [1, 0, 4]
  ] /* along the deck, at the glass */
};
function roundStep(g, n, dt, PL) {
  const R = n.round || ROUND[n.kind],
    home = n.home || PL['@' + n.kind],
    e = g.earl;
  if (!R || !home || (!n.round && n.id !== n.kind) || !n.hold || n.follow || n.noRound) {
    n.go = false;
    n.work = 0;
    return;
  } /* (8.3.8) a round of their own (`n.round` about `n.home`) for people who are not the story's named ones: students, crew */
  const dE = Math.hypot(e.x - home.x, e.y - home.y),
    talking = g.talkWho && (g.talkWho.id === n.id || g.talkWho.id === n.kind),
    near = talking || (dE < 6.5 && !e.inSub);
  const rt = n.rt || (n.rt = { i: 0, wait: 2 + Math.random() * 3, met: false });
  if (near) {
    if (!rt.met) {
      rt.met = true;
      n.waveT = 1.7;
    }
    rt.i = 0;
    rt.wait = 3;
    n.work = 0;
    n.tx = home.x;
    n.ty = n.dry ? n.y : home.y;
    n.go = Math.hypot(n.x - n.tx, n.y - n.ty) > 0.3;
    if (!n.go) n.face = e.x >= n.x ? 1 : -1;
    if (talking && !rt.said) {
      rt.said = true;
      n.waveT = Math.max(n.waveT || 0, 1.1);
    }
    if (!talking) rt.said = false;
  } else {
    if (dE > 10) rt.met = false;
    const sp = R[rt.i],
      tx = home.x + sp[0],
      ty = n.dry
        ? n.y /* on a deck or the sand: they walk, their height is their own */
        : n.kind === 'margaret' || n.kind === 'dave'
          ? g.world.floorAt(tx) - 1.3 + sp[1]
          : home.y + sp[1];
    /* her ground slopes: she keeps her height over the sand, the others stand on decks */ n.tx = tx;
    n.ty = ty;
    const far = Math.hypot(n.x - tx, n.y - ty) > 0.3;
    if (far) {
      n.go = true;
      n.work = 0;
    } else {
      n.go = false;
      n.work = sp[3] ? 1 : 0;
      if (sp[4]) n.face = sp[4];
      rt.wait -= dt;
      if (rt.wait <= 0) {
        rt.i = (rt.i + 1) % R.length;
        rt.wait = R[rt.i][2] * (0.8 + Math.random() * 0.5);
      }
    }
  }
  if (n.waveT > 0) n.waveT -= dt;
}
function npcStep(g, dt) {
  if (!g.npcs) return;
  const e = g.earl,
    PLr = placesOf(g.world);
  for (const n of g.npcs.values()) {
    roundStep(g, n, dt, PLr);
    if (n.dry) {
      // (8.3.7, owner: "look at how we're making the player walk") people on a deck or the sand walk as he does there: a steady pace, the step's
      // phase by the ground covered, its strength eased in and out
      const dxw = (n.tx ?? n.x) - n.x,
        mv = (n.go || n.walkTo) && Math.abs(dxw) > 0.06 ? Math.sign(dxw) : 0,
        pace = n.walkTo ? 1.05 : 0.75;
      /* (10.0.0) `walkTo`: somebody with no round who simply walks to a place (the crewman leaving the tent) */ n.x +=
        mv * Math.min(pace * dt, Math.abs(dxw));
      if (mv) n.face = mv;
      n.walkK = (n.walkK || 0) + ((mv ? 1 : 0) - (n.walkK || 0)) * (1 - Math.exp(-dt * (mv ? 8 : 6)));
      if (mv || n.walkK > 0.05) n.step = (n.step || 0) + dt * pace * 3.4;
      if (n.kind === 'june')
        n.y =
          (n.atYard ? -1.86 + Math.sin(g.time * 0.9) * 0.05 /* the barge's deck, riding the swell with it */ : g.world.floorAt(n.x) - 0.86) -
          Math.abs(Math.sin(n.step || 0)) * 0.03 * n.walkK; /* on the sand, which slopes; Ossie's deck is level */
      n.vx = n.vy = 0;
      n.v = 0;
      continue;
    }
    if (!n.dry && !n.inside && g.bubbles) {
      n.breathT = (n.breathT ?? Math.random() * 3) - dt;
      if (n.breathT <= 0) {
        n.breathT = 3.4 + Math.random() * 1.6;
        const up = n.hold && !n.go,
          hx = n.x + (n.face || 1) * (up ? 0.12 : 0.55),
          hy = n.y - (up ? 0.72 : 0.25),
          nb = 5 + ((Math.random() * 4) | 0);
        for (let i = 0; i < nb; i++)
          g.bubbles.push({ x: hx + (Math.random() - 0.5) * 0.16, y: hy, r: 0.02 + Math.random() * 0.05, w: Math.random() * 6, t: -i * 0.05 });
      }
    } /* (8.7.0, owner: "bubbles that they're making") every story diver breathes: a burst from the head every few seconds, rising. It shows where somebody is from well off, by day as well */
    if (n.patrol && !n.follow) {
      // (8.3.8, owner: "nobody should just float in one spot") a beat swum point to point, with a look about at each: slow, lamp on
      const q = n.patrol[n.pi || 0];
      n.tx = q[0];
      n.ty = q[1];
      if (Math.hypot(n.x - q[0], n.y - q[1]) < 1.4) {
        n.pw = (n.pw || 0) + dt;
        if (n.pw > (q[2] || 3)) {
          n.pw = 0;
          n.pi = ((n.pi || 0) + 1) % n.patrol.length;
        }
      }
    }
    if (n.follow) {
      const k = n.follow,
        side = k.side || 1;
      n.tx = e.x - (e.facing || 1) * (k.back ?? 2.4) + (k.dx || 0);
      n.ty = e.y + side * (k.dy ?? 1.3);
    }
    let dx = n.tx - n.x,
      dy = n.ty - n.y;
    const d = Math.hypot(dx, dy) || 1;
    // making room: he comes close, they drift aside a little and carry on
    const px = n.x - e.x,
      py = n.y - e.y,
      pd = Math.hypot(px, py);
    if (pd < 1.6 && pd > 0.01 && !n.hold) {
      dx += (px / pd) * (1.6 - pd) * 3;
      dy += (py / pd) * (1.6 - pd) * 3;
    }
    const want = n.hold && !n.go ? 0 : Math.min(n.go ? 0.9 : n.sp, d * 1.6) /* (8.3.2) about their own place they go unhurried */,
      ax = (dx / d) * want - n.vx,
      ay = (dy / d) * want - n.vy,
      k = Math.min(1, dt * 2.2); // a little late, as a thumb on a stick is
    n.vx += ax * k;
    n.vy += ay * k;
    n.x += n.vx * dt;
    n.y += n.vy * dt;
    if (n.y < 0.4 && !n.dry) n.y = 0.4;
    const v = Math.hypot(n.vx, n.vy);
    n.kick += dt * (1.5 + v * 2.6);
    if (Math.abs(n.vx) > 0.15) n.face = n.vx > 0 ? 1 : -1;
    n.ang += (clamp(Math.atan2(n.vy, Math.abs(n.vx) + 0.4), -1.1, 1.1) - n.ang) * Math.min(1, dt * 3);
    n.v = v;
  }
}

// ---- squid for the fights (the game's own Humboldt squid, come to a marked ground)
export function wave(g, at, n, big) {
  const sp = SPECIES_BY_ID[HUMBOLDT],
    rng = g.rng,
    gid = g.fauna.groupId++;
  if (!sp) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rng() * 0.6,
      r = 16 + rng() * 9,
      x = at.x + Math.cos(a) * r,
      y = clamp(at.y + Math.sin(a) * r * 0.5, 4, g.world.floorAt(x) - 3);
    const c = g.fauna.makeFish(sp, x, y, x < at.x ? 1 : -1, gid, i === 0);
    c.squid = { s: 'approach', t: 0, ang: a, r: 8 + rng() * 5, dir: rng() < 0.5 ? 1 : -1, wait: 5 + rng() * 6 + i * 0.8, dart: 2 + rng() * 3 };
    c.sqFx = { reach: 0, grab: 0, flash: 0 };
    c.hunting = true;
    c.story = true;
    g.fauna.list.push(c);
  }
  if (big) {
    const bs = SPECIES_BY_ID[GIANT];
    if (bs) {
      const c = g.fauna.makeFish(bs, at.x + 20, at.y - 2, -1, g.fauna.groupId++, true);
      c.squid = { s: 'approach', t: 0, ang: 0, r: 14, dir: 1, wait: 30, dart: 6 };
      c.sqFx = { reach: 0, grab: 0, flash: 0 };
      c.hunting = true;
      c.story = true;
      c.big = 3;
      g.fauna.list.push(c);
    }
  }
}
const squidLeft = (g) => g.fauna.list.filter((c) => c.story && !c.dead).length;
// (8.4.0) the Squid Gun 2000 is a thing he holds now (js/squidgun.js): a tap on a squid fires it there. Says whether the tap was spent
export function gunTap(g, c) {
  const K = g.profile && g.profile.kit,
    on = K && K.on && K.items && K.items.find((q) => q.u === K.on.net);
  if (!on || on.id !== 'squidgun' || !c || !(c.squid || /squid/i.test((c.sp && c.sp.name) || ''))) return false;
  gunFire(g, c);
  return true;
}
// ---- (8.5.0, owner) the three squid fights. Never lost: a set piece he plays in, on a hidden clock.
//  1. Thirty seconds with no air or health to mind (8.5.1, owner: both are held and their bars put away): eight or nine
//     divers round him with hand lamps, the game's own glow sticks dropped about the ground, the pack coming out of
//     the dark and thinning as the clock runs (every squid he hits leaves for good; the others' shots only turn them).
//  2. The pack breaks; somebody shouts, the sticks go on ahead, and everybody pushes 55 m to new ground.
// 3. A free-for-all (15 / 25 / 30 s), his air and health back on the plate: more squid, three striking at once, nobody coming to help. If he goes
// down the
//     others fight on a few seconds, speak over him, and he wakes where a death puts him, unbilled; if he lasts, the
//     squid scatter and he is in the talk. Either way the step is done.
// Out to 40 m from the ground it is lit; out to 120 m he may go, with three squid striking at once; no further.
const FIGHTS = {
  ridge: { n: 8, p2: 15, lost: 'Dragged off', flag: 'ridgeClear' },
  haul: { n: 9, p2: 25, lost: 'Dragged off', flag: 'haulHeld' },
  mouth: { n: 9, p2: 30, big: true, acad: 3, lost: 'Dragged off', flag: 'mouthClear' }
};
function spawnSquid(g, at, big) {
  const sp = SPECIES_BY_ID[big ? GIANT : HUMBOLDT],
    rng = g.rng,
    e = g.earl;
  if (!sp) return null;
  const a = rng() * TAU,
    r = 26 + rng() * 8,
    x = at.x + Math.cos(a) * r,
    y = clamp(at.y + Math.sin(a) * r * 0.55, 4, g.world.floorAt(x) - 3);
  const c = g.fauna.makeFish(sp, x, y, x < e.x ? 1 : -1, g.fauna.groupId++, true);
  c.squid = {
    s: 'approach',
    t: 0,
    ang: a,
    r: big ? 14 : 6.5 + rng() * 5,
    dir: rng() < 0.5 ? 1 : -1,
    wait: big ? 30 : 1.5 + rng() * 4,
    dart: 2 + rng() * 3
  };
  c.sqFx = { reach: 0, grab: 0, flash: 0 };
  c.hunting = true;
  c.story = true;
  if (big) c.big = 3;
  g.fauna.list.push(c);
  return c;
}
const fightEnd = (g) => {
  const F = g.fight;
  g.fight = null;
  g.fightGuard = null;
  g.fightCalm = false;
  g.storyScene = false;
  g.squidFrenzy = 0;
  g.squidDragMax = 0;
  for (const q of g.fauna.list)
    if (q.story && q.squid) {
      q.squid.s = 'leave';
      q.squid.t = 0;
      q.story = false;
    }
  if (F)
    for (const id of F.ids) {
      const n = npc(g, id);
      if (n) {
        n.fightIn = false;
        n.follow = null;
        n.tx = n.x + (n.x < g.earl.x ? -60 : 60);
        n.ty = n.y - 12;
        n.goneT = 7;
      }
    }
};
function fight(g, st, key, at0, A, dt) {
  if (g.fightDone === key) {
    g.fightDone = null;
    return true;
  }
  const e = g.earl,
    C = FIGHTS[key],
    W = g.world;
  let F = g.fight && g.fight.key === key ? g.fight : null;
  if (!F) {
    if (e.inSub || Math.hypot(e.x - at0.x, e.y - at0.y) > at0.r + 14) return false;
    F = g.fight = {
      key,
      ph: 'p1',
      t: 0,
      at: { x: at0.x, y: at0.y },
      ids: [],
      spawnT: 0,
      shotT: 1,
      dragT: 6,
      stickT: 0,
      sticks: 0,
      air: false,
      band: false,
      down: 0
    };
    st.gun = true;
    g.storyScene = true;
    g.squidDragMax = 3;
    for (let i = 0; i < C.n; i++) {
      const acad = C.acad && i >= C.n - C.acad,
        id = (acad ? 'fa' : 'f') + i,
        a = (i / C.n) * TAU + 0.4,
        r = 4.5 + (i % 3) * 3.2;
      /* close about the ground: most of them are on the screen with him */ F.ids.push(id);
      npc(g, id, {
        kind: acad ? 'acdiver' : 'hunter',
        x: F.at.x + Math.cos(a) * (r + 14),
        y: F.at.y + Math.sin(a) * (r + 14) * 0.5 - 3,
        lamp: true,
        sp: 2.4,
        set: { fightIn: true, slot: a, ring: r, hold: false, follow: null, goneT: 0 }
      });
    }
    // what kills him is caught here (main.js die): in the first part it cannot; in the second it puts him down and the scene takes over
    g.fightGuard = (cause) => {
      const H = g.health;
      if (F.ph === 'p2' && !F.down) {
        F.down = 0.01;
        F.cause = cause;
        if (H) {
          H.hp = Math.max(1, H.hp);
          H.bleedT = 0;
          H.stunT = 9;
        }
        e.o2 = Math.max(e.o2, e.o2Max * 0.1);
        return;
      }
      if (H) H.hp = Math.max(H.hp, H.max * 0.12);
      e.o2 = Math.max(e.o2, e.o2Max * 0.12);
    };
  }
  {
    const ent = g.entity;
    if (ent) {
      ent.marked = false;
      ent.attn = 0;
      if (Math.hypot(ent.x - e.x, ent.y - e.y) < 900) ent.placeFar(e, 2600);
    }
  } /* (8.5.2, owner) the thing has no part in a squid fight: unmarked and far off until it is over */
  // (8.5.1, owner) until the free-for-all he has no air or health to mind: both are held where they stood when it began, and the HUD puts the bars
  // away
  {
    const H0 = g.health,
      calm = F.ph === 'p1' || F.ph === 'adv';
    g.fightCalm = calm;
    if (calm) {
      if (F.o2k == null) {
        F.o2k = e.o2;
        F.hpk = H0 ? H0.hp : 0;
      }
      e.o2 = F.o2k;
      if (H0) {
        H0.hp = F.hpk;
        H0.bleedT = 0;
        H0.poisonT = 0;
      }
    }
  }
  F.t += dt;
  const H = g.health,
    alive = g.fauna.list.filter((c) => c.story && !c.dead && c.squid && c.squid.s !== 'leave'),
    dC = Math.hypot(e.x - F.at.x, e.y - F.at.y);
  g.squidFrenzy = F.ph === 'p2' || dC > 40 ? 3 : 1;
  if (dC > 120) {
    const k = (dC - 120) * 0.6;
    e.vx -= ((e.x - F.at.x) / dC) * k * dt * 6;
    e.vy -= ((e.y - F.at.y) / dC) * k * dt * 6;
    if (!F.farSaid) {
      F.farSaid = true;
      A.say('Too far from the others', e);
    }
  } else if (dC < 100) F.farSaid = false;
  // the divers: each keeps a place on a slow ring round the ground, turns to the nearest squid and shoots at it now and then
  for (const id of F.ids) {
    const n = npc(g, id);
    if (!n || n.rescue) continue;
    n.slot += dt * 0.07 * (n.ring > 9 ? 1 : -1);
    const dr = n.dragT > 0 ? 3 : 0;
    if (n.dragT > 0) n.dragT -= dt;
    n.tx = F.at.x + Math.cos(n.slot) * n.ring * 1.05;
    n.ty = clamp(F.at.y + Math.sin(n.slot) * n.ring * 0.5 + dr, 3, W.floorAt(n.tx) - 1.6);
  }
  F.shotT -= dt;
  if (F.shotT <= 0 && alive.length) {
    F.shotT = 0.35 + g.rng() * 0.6;
    const n = npc(g, F.ids[(g.rng() * F.ids.length) | 0]);
    let best = null,
      bd = 16;
    if (n)
      for (const c of alive) {
        const d = Math.hypot(c.x - n.x, c.y - n.y);
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
    if (best) {
      (g.spears || (g.spears = [])).push({ x0: n.x, y0: n.y, x1: best.x, y1: best.y, t: 0 });
      n.face = best.x > n.x ? 1 : -1;
      inkBurst(g, best.x, best.y, 0.6, Math.atan2(best.y - n.y, best.x - n.x));
      if (!best.big && best.squid.s !== 'grab' && g.rng() < 0.4) {
        best.squid.s = 'approach';
        best.squid.t = 0;
        best.squid.ang += Math.PI * (0.6 + g.rng() * 0.8);
        best.squid.r = 12 + g.rng() * 5;
      }
    }
  } /* a hit from them turns a squid away; it comes round again */
  F.dragT -= dt;
  if (F.dragT <= 0 && alive.length > 1) {
    F.dragT = 5 + g.rng() * 5;
    const n = npc(g, F.ids[1 + ((g.rng() * (F.ids.length - 1)) | 0)]);
    if (n && !n.rescue) {
      n.dragT = 1.5;
      n.vy += 3.5;
      inkBurst(g, n.x, n.y + 1, 0.8, Math.PI / 2);
    }
  } /* one of them is taken hold of, pulled down three metres, and gets free */
  // glow sticks: the game's ordinary ones, let go by the divers where they are, a few at the start and again on new ground
  F.stickT -= dt;
  if (F.sticks < 7 && F.stickT <= 0) {
    F.stickT = 0.5;
    const n = npc(g, F.ids[F.sticks % F.ids.length]);
    if (n && Math.hypot(n.x - F.at.x, n.y - F.at.y) < 26) {
      F.sticks++;
      (g.glows = g.glows || []).push({ x: n.x, y: n.y + 0.3, t: 150, adv: false, ph: g.rng() * TAU, rot: (g.rng() - 0.5) * 1.2, rest: false });
    }
  }
  const pack = (want, every, big) => {
    F.spawnT -= dt;
    if (alive.length < want && F.spawnT <= 0) {
      F.spawnT = every;
      spawnSquid(g, dC < 60 ? { x: (F.at.x + e.x) / 2, y: (F.at.y + e.y) / 2 } : e, false);
    }
    if (big && !F.bigOut) {
      F.bigOut = true;
      spawnSquid(g, F.at, true);
    }
  };
  if (F.ph === 'p1') {
    pack(Math.round(6 - 4 * Math.min(1, F.t / 30)), 1.3);
    if (F.t >= 30) {
      for (const c of alive) {
        c.squid.s = 'leave';
        c.squid.t = 0;
        c.story = false;
      }
      const dir = W.floorAt(F.at.x - 55) > W.floorAt(F.at.x + 55) ? -1 : 1,
        nx = F.at.x + dir * 55;
      F.at = { x: nx, y: Math.min(F.at.y + 10, W.floorAt(nx) - 6) };
      F.ph = 'adv';
      F.t = 0;
      F.sticks = 0;
      const n = npc(g, F.ids[0]);
      A.say(SCENES.fightPush[0][1], n || e);
    }
  } else if (F.ph === 'adv') {
    let there = 0;
    for (const id of F.ids) {
      const n = npc(g, id);
      if (n) {
        n.sp = 5.2;
        if (Math.hypot(n.x - F.at.x, n.y - F.at.y) < 18) there++;
      }
    } /* they go ahead of him, quickly, and light the new ground before the squid come back */
    if (F.t > 18 || (there >= 5 && dC < 26 && F.t > 3)) {
      F.ph = 'p2';
      F.t = 0;
      F.spawnT = 0;
      for (const id of F.ids) {
        const n = npc(g, id);
        if (n) n.sp = 2.6;
      }
    }
  } else if (F.ph === 'p2') {
    if (!F.down) {
      pack(8, 0.55, C.big && F.t > 4);
      if (F.t >= C.p2 || g.gunBigDown) {
        g.gunBigDown = false;
        F.ph = 'won';
        F.t = 0;
        for (const c of g.fauna.list)
          if (c.story && c.squid) {
            c.squid.s = 'leave';
            c.squid.t = 0;
            c.story = false;
          }
      }
    } else {
      F.down += dt;
      e.vx *= 0.9;
      e.vy = Math.min(1.1, (e.vy || 0) + dt * 0.8);
      /* he sinks, out of it; they fight on over him */ if (g.squidGrab) g.squidGrab = null;
      if (F.down > 1.2)
        for (const c of alive) {
          c.squid.s = 'leave';
          c.squid.t = 0;
          c.story = false;
        }
      if (F.down > 4 && !F.lostTalk) {
        F.lostTalk = true;
        A.talk(SCENES[key + 'Lost'], () => {
          const cause = C.lost;
          fightEnd(g);
          st.fightLost = key;
          st[C.flag] = true;
          /* the step is done whichever way it went (set here: the death makes a new dive, and anything kept on the game is gone with the old one) */ A.save();
          A.die(cause);
        });
      }
    }
  } else if (F.ph === 'won') {
    if (F.t > 1.6 && !F.wonTalk) {
      F.wonTalk = true;
      A.talk(SCENES[key + 'Won'], () => {
        fightEnd(g);
        g.fightDone = key;
      });
    }
  }
  if (g.fightDone === key) {
    g.fightDone = null;
    return true;
  }
  return false;
}

// ---- each frame: the event of the step he is on. A: what main.js lends (talk, say, die, save, cash, toast, confirm)
// (9.16.0) the doorway below the Haul, the tunnel and the hall, and Sunken Sand's gateway, each frame: its own function,
// called by originsTick while the story runs and by main.js storyTick when no step is left (they had stopped working with
// the story over, and a diver in the tunnel would have been held there)
export function templeTick(g, P, m, st, dt, A) {
  const W = g.world;
  if (!W || g.mode !== 'play') return;
  const PL = placesOf(W),
    e = g.earl,
    me = e.inSub ? g.sub : e;
  // (9.15.2) the doorway's net of living light (temple.js drawDoor): swimming into its mouth he is slowed as it draws in
  // round him, then thrown back out in a ripple; on Dave's word the third push tears it. Open, swimming in takes him
  // through (to the temple, until 9.15.3's tunnel). It does this whatever the story's step (so before the step check below):
  // never locked, only closed.
  {
    const ev = m && st.taken[m.id] ? m.event : null,
      D = PL.door,
      op = !!st.doorOpen,
      inM = Math.abs(me.x - D.x) < DOOR.OW + 0.15 && me.y > D.thr - DOOR.OH - 0.1 && me.y < D.thr + 0.15;
    const pushing = inM && ((g.lastMove && g.lastMove.x < -0.25) || (me.vx || 0) < -0.15) && !g.doorGo && !g.storyScene;
    if (!op) {
      const dur = ev === 'push' ? 1.1 : 0.6;
      g.doorPress = pushing ? Math.min(1, (g.doorPress || 0) + dt / dur) : Math.max(0, (g.doorPress || 0) - dt * 2.5);
      if (pushing) {
        g.doorCx = me.x;
        g.doorCy = me.y;
      }
      if (inM) {
        const line = D.x + 0.5 - 0.7 * (g.doorPress || 0);
        if (me.x < line) {
          me.x = line;
          me.vx = Math.max(me.vx, -0.3);
        }
      } // the skin holds him, giving a little as it stretches
      if (g.doorPress >= 1) {
        g.doorPress = 0;
        g.fx.shake = Math.max(g.fx.shake || 0, 1.5);
        if (ev === 'push' && (st.pushes || 0) >= 2) {
          st.pushes = 3;
          st.doorOpen = true;
          g.doorBreak = { t: 0 };
          me.vx = 0;
          A.save();
        } else {
          me.vx = 6;
          me.vy = (me.vy || 0) - 1;
          g.doorPulse = { t: 0 };
          if (ev === 'door' && !st.doorSeen) {
            st.doorSeen = true;
            A.save();
          } else if (ev === 'push') {
            st.pushes = (st.pushes || 0) + 1;
            A.save();
          }
        }
      }
    } else if (pushing && !g.doorBreak && !e.inSub && !g.tunnel) {
      g.doorIn = (g.doorIn || 0) + dt;
      if (g.doorIn > 0.35) {
        g.doorIn = 0;
        g.doorGo = true;
        A.fade(() => {
          const T = tunnelOf(PL);
          g.tunnel = T;
          e.x = T.xE - 1.6;
          e.y = floorY(T, e.x) - 2.2;
          e.vx = -0.5;
          e.vy = 0;
          g.doorGo = false;
        });
      }
    } else g.doorIn = 0;
    if (g.doorPulse && (g.doorPulse.t += dt) > 1.5) g.doorPulse = null;
    if (g.doorBreak && (g.doorBreak.t += dt) > 1.8) g.doorBreak = null;
    g.storyDoor = {
      x: D.x,
      thr: D.thr,
      open: op,
      press: g.doorPress || 0,
      cx: g.doorCx,
      cy: g.doorCy,
      pulse: g.doorPulse,
      brk: g.doorBreak,
      me: e.inSub ? null : { x: e.x, y: e.y, f: e.facing || 1 }
    };
  }
  // (9.15.3) the tunnel (js/tunnel.js): its west end fades out into the temple's water at the trench's mouth, its east end back
  // out at the doorway; from the temple, swimming into the wall where it comes out takes him back in. Anything that takes
  // him far from it (a death, the sub, the boat) ends it.
  // (10.0.0, owner: "the only warm place in the deep where the thing can't really get you... the mark fades") inside the
  // temple (the passage and the hall) the thing cannot come: it loses him, a hunt breaks off, and after eight seconds in
  // the fires' light the mark goes, quietly (the eye on the plate closes; no words). Pressure and air stay real.
  if (g.tunnel) {
    const ent = g.entity;
    g.templeIn = (g.templeIn || 0) + dt;
    if (ent) {
      ent.attn = 0;
      if ((ent.state === 'hunt' || ent.state === 'stalk') && !ent.flee) ent.flee = { t: 0 };
      if (ent.marked && g.templeIn > 8) {
        ent.marked = false;
        g.markWashFx = { t: 0 };
      }
    }
  } else g.templeIn = 0;
  if (g.tunnel) {
    const T = g.tunnel,
      mvx = g.lastMove ? g.lastMove.x : 0;
    // (9.15.4) in the hall a room's camera: level with its middle, a little wider, following him along it, so its fires and
    // its colossi are in the picture (from the floor the fires were above a view 10 m high)
    if (T.kind === 'hall' && !P.templeSeen && !g.fading && SCENES.templeEnter && A.talk) {
      P.templeSeen = 1;
      A.save();
      setTimeout(() => {
        if (g.tunnel && g.tunnel.kind === 'hall') A.talk(SCENES.templeEnter, () => {});
      }, 1800);
    } /* (10.0.0, owner) the one warm, safe place: said once, the first time in */
    if (T.kind === 'hall') g.camPan = { x: Math.max(T.xW + 10, Math.min(T.xE - 10, e.x)), y: T.yF - 6.6, wide: 1.35, hall: true };
    else if (g.camPan && g.camPan.hall) g.camPan = null;
    if (e.inSub || g.aboard || Math.abs(e.x - (T.xE + T.xW) / 2) > 80) {
      g.tunnel = null;
      if (g.camPan && g.camPan.hall) g.camPan = null;
    } else if (!g.doorGo && e.x < T.xW + 1.2 && (mvx < -0.25 || e.vx < -0.15)) {
      g.doorGo = true;
      const hall = T.kind === 'hall'; // west: the tunnel opens into the hall; the hall's great doorway out to the front
      A.fade(() => {
        if (hall) {
          const P2 = PL.temple;
          g.tunnel = null;
          if (g.camPan && g.camPan.hall) g.camPan = null;
          e.x = P2.x;
          e.y = P2.y;
          e.vx = -0.6;
        } else {
          const H = hallOf(PL);
          g.tunnel = H;
          e.x = H.xE - 2;
          e.y = H.yF - 2;
          e.vx = -0.5;
        }
        e.vy = 0;
        g.doorGo = false;
      });
    } else if (!g.doorGo && e.x > T.xE - 1.2 && (mvx > 0.25 || e.vx > 0.15)) {
      g.doorGo = true;
      const hall = T.kind === 'hall'; // east: the hall back into the tunnel; the tunnel out at the doorway
      A.fade(() => {
        if (hall) {
          const U = tunnelOf(PL);
          g.tunnel = U;
          if (g.camPan && g.camPan.hall) g.camPan = null;
          e.x = U.xW + 1.6;
          e.y = floorY(U, e.x) - 2.2;
          e.vx = 0.5;
        } else {
          const D = PL.door;
          g.tunnel = null;
          e.x = D.x + 1.6;
          e.y = D.thr - 1.5;
          e.vx = 0.8;
        }
        e.vy = 0;
        g.doorGo = false;
      });
    }
  }
  // (9.15.4) at Sunken Sand's gateway the hand takes him in (main.js, as at Margaret's Hut's door): a doorway seen face on
  // has no "into" for the stick, and a push toward the wall caught anyone swimming past it
  g.atGate = !!(
    st.doorOpen &&
    !g.tunnel &&
    !e.inSub &&
    !g.doorGo &&
    Math.abs(e.x - PL.temple.xg) < 2.2 &&
    e.y > PL.temple.yS - 8.5 &&
    e.y < PL.temple.yS + 0.3
  );
  if (g.gateGo) {
    g.gateGo = false;
    if (g.atGate) {
      g.doorGo = true;
      A.fade(() => {
        const H = hallOf(PL);
        g.tunnel = H;
        e.x = H.xW + 1.6;
        e.y = H.yF - 2;
        e.vx = 0.5;
        e.vy = 0;
        g.doorGo = false;
      });
    }
  }
  g.sunken = PL.temple; // (9.15.4) Sunken Sand's front, drawn with the world (temple.js drawFacade)
}
export function originsTick(g, P, m, st, dt, A) {
  const W = g.world,
    PL = placesOf(W),
    e = g.earl,
    me = e.inSub ? g.sub : e,
    ent = g.entity,
    near = (id, pad = 0) => {
      const q = PL[id];
      return q && Math.hypot(me.x - q.x, me.y - q.y) < (q.r || 8) + pad;
    };
  npcStep(g, dt);
  if (g.npcs)
    for (const n of [...g.npcs.values()])
      if (n.goneT > 0) {
        n.goneT -= dt;
        if (n.goneT <= 0) g.npcs.delete(n.id);
      } /* (8.5.0) the fight's divers swim off into the dark and are gone */
  for (const k of ['spears', 'bloods'])
    if (g[k]) {
      for (const q of g[k]) q.t += dt;
      g[k] = g[k].filter((q) => q.t < (k === 'spears' ? 0.35 : 5));
    }
  st.deepest = Math.max(st.deepest || 0, me.y);
  // the thing is not in the world until Ossie goes in
  if (!st.thingOn && ent) {
    ent.marked = false;
    ent.attn = 0;
    if (Math.hypot(ent.x - me.x, ent.y - me.y) < 900) ent.placeFar(me, 2600);
  }
  // who stands where
  if (!st.ossieGone)
    npc(g, 'ossie', {
      kind: 'ossie',
      x: PL['@ossie'].x,
      y: PL['@ossie'].y + 0.16 /* his boots on the deck, behind the bulwark's rail (8.3.7: they hung over the hull's side) */,
      set: { hold: !st.ossieDive, dry: !st.ossieDive }
    });
  else npcGone(g, 'ossie');
  {
    const away =
      st.finnGone ||
      !!st.taken
        .o_marker; /* (10.0.0, owner: Finn's death has its moment) once Kade has sent him down alone he is not on the landing: he is found, too late, at the lip */
    if (!away && !st.finnWith)
      npc(g, 'finn', { kind: 'finn', x: PL['@finn'].x, y: PL['@finn'].y, set: { hold: true, tx: PL['@finn'].x, ty: PL['@finn'].y } });
    else if (away) npcGone(g, 'finn');
  }
  if (!st.margaretGone && !st.cageT)
    npc(g, 'margaret', { kind: 'margaret', x: PL['@margaret'].x, y: PL['@margaret'].y, face: -1, set: { hold: true } });
  {
    /* (9.13.5, owner: "June keeps the shipyard from the start") on the yard's barge, on deck, unless the story wants her at home on the island (Finn's favour, the news, the ending) */
    const home = (m && (m.id === 'o_favour' || m.id === 'o_telljune')) || st.end != null,
      yx = yardX(),
      was = npc(g, 'june');
    const x0 = home ? PL['@june'].x : yx - 2,
      y0 = home ? g.world.floorAt(x0) - 0.86 : -1.86;
    if (was && !!was.atYard === home) {
      was.x = x0;
      was.y = y0;
      was.tx = x0;
      was.ty = y0;
      was.home = null;
    } /* moved between them out of sight */
    const n = npc(g, 'june', { kind: 'june', x: x0, y: y0, face: -1, set: { hold: true, dry: true } });
    n.atYard = !home;
    n.home = home
      ? null
      : {
          x: yx - 2,
          y: -1.86
        }; /* (10.0.2) her round on the barge is about her spot on its deck: with no home of her own there it was about her door on the island, and she walked off the barge's end and away through the air */
  }
  // (10.0.0, owner) Kade got to the old Listener first: as he comes up the beach for the door, one of the crew is walking
  // away from the tent, down the sand past him and into the water, and does not look at him
  {
    let tm = npc(g, 'crewT');
    const W0 = g.world;
    if (m.id === 'o_listen' && !st.tentMan && !tm && Math.abs(e.x - RADIO_X) < 15 && e.y < 2) {
      st.tentMan = 1;
      const x0 = RADIO_X - 1.6;
      tm = npc(g, 'crewT', {
        kind: 'crew',
        x: x0,
        y: W0.floorAt(x0) - 0.86,
        face: -1,
        set: { dry: true, hold: false, noRound: true, walkTo: true, tx: ISLE.x0 - 6 }
      });
    }
    if (tm) {
      tm.go = true;
      tm.tx = ISLE.x0 - 6;
      tm.y = Math.min(W0.floorAt(tm.x) - 0.86, 0.5);
      if (tm.x < ISLE.x0 - 4) npcGone(g, 'crewT');
    }
  }
  {
    const dq = PL['@dave'];
    if (st.end == null && !npc(g, 'idave')) npc(g, 'dave', { kind: 'dave', x: dq.x, y: dq.y, face: 1, set: { hold: true } });
    else npcGone(g, 'dave');
  } /* (8.3.8) Dave is outside his Haul, at work, unless he has come to meet the diver himself */
  if (!st.ruins) npc(g, 'pryce', { kind: 'pryce', x: PL['@pryce'].x, y: PL['@pryce'].y, set: { hold: true } });
  else npcGone(g, 'pryce');
  // (8.3.8, owner) the Academy's students in its domes while it stands: each at their own room's work, walking between two
  // or three spots on the dome's floor, seen through the glass; they turn and lift a hand when he comes to the pane
  {
    const a = PL.academy,
      fl = a.y + 1.1 - 0.2 - 0.86;
    if (!st.ruins && Math.abs(me.x - a.x) < 90 && Math.abs(me.y - a.y) < 70) {
      ACAD.domes.forEach(([dx, r], i) => {
        for (let k = 0; k < (i === 1 ? 2 : 1); k++) {
          const id = 'stu' + i + (k ? 'b' : ''),
            w = r * 0.5,
            hx = a.x + dx + (k ? w * 0.5 : -w * 0.3);
          npc(g, id, {
            kind: 'student',
            x: hx,
            y: fl,
            face: k ? -1 : 1,
            set: {
              hold: true,
              dry: true,
              inside: true,
              home: { x: hx, y: fl },
              round: k
                ? [
                    [0, 0, 6, 1, -1],
                    [-w * 0.9, 0, 7, 1, -1],
                    [w * 0.2, 0, 4]
                  ]
                : [
                    [0, 0, 7, 1, 1],
                    [w * 0.8, 0, 6, 1, 1],
                    [-w * 0.5, 0, 5, 0, -1],
                    [w * 0.3, 0, 8, 1, -1]
                  ]
            }
          });
        }
      });
    } else
      for (let i = 0; i < 4; i++) {
        npcGone(g, 'stu' + i);
        npcGone(g, 'stu' + i + 'b');
      }
  }
  // (8.3.8) Kade at the Station's big viewport: he stands and watches the water (his head turning after the diver when he
  // is in sight), walks off into the room for a while, comes back. Gone from it once he has left the Station himself.
  {
    const s0 = W.station;
    if (s0 && !st.cageT && st.end == null && !st.ambT && Math.abs(me.x - s0.x) < 90) {
      const K = g.kadeWin || (g.kadeWin = { x: 0.05, face: 0, bob: 0, mode: 'watch', T: 8, step: 0, parker: true /* (8.9.0) Parker behind him */ });
      K.T -= dt;
      const seen = Math.hypot(me.x - s0.x, me.y - (s0.y - 30)) < 34,
        want = K.mode === 'off' ? -2.4 : 0.05,
        dxk = want - K.x,
        mv = Math.abs(dxk) > 0.04 ? Math.sign(dxk) : 0;
      K.x += mv * Math.min(0.6 * dt, Math.abs(dxk));
      if (mv) K.step += dt * 2.6;
      K.bob = mv ? -Math.abs(Math.sin(K.step)) * 0.03 : 0;
      K.face = mv
        ? mv
        : seen
          ? Math.abs(me.x - s0.x) < 4
            ? 0
            : Math.sign(me.x - s0.x)
          : Math.sin(g.time * 0.13) > 0.55
            ? 1
            : Math.sin(g.time * 0.13) < -0.55
              ? -1
              : 0;
      if (K.T <= 0) {
        K.mode = K.mode === 'off' ? 'watch' : seen ? 'watch' : 'off';
        K.T = K.mode === 'off' ? 6 + Math.random() * 5 : 9 + Math.random() * 8;
      } /* he does not turn his back on somebody he can see */
    } else g.kadeWin = null;
  }
  // the Station's watch: two of its crew swim a beat round it, one high and one low, lamps on, stopping to look about
  {
    const s0 = PL.station,
      sx = s0.x,
      sy = s0.y;
    if (st.end == null && !st.ambT && Math.abs(me.x - sx) < 140 && Math.abs(me.y - sy) < 120) {
      npc(g, 'watch', {
        kind: 'crew',
        x: sx - 24,
        y: sy - 16,
        lamp: true,
        sp: 1.1,
        set: {
          patrol: [
            [sx - 26, sy - 16, 4],
            [sx - 8, sy - 24, 2],
            [sx + 14, sy - 22, 3],
            [sx + 30, sy - 12, 5],
            [sx + 12, sy - 20, 2],
            [sx - 10, sy - 26, 3]
          ]
        }
      });
      npc(g, 'watch2', {
        kind: 'crew',
        x: sx + 26,
        y: sy + 6,
        lamp: true,
        sp: 1.0,
        set: {
          patrol: [
            [sx + 28, sy + 4, 5],
            [sx + 30, sy - 10, 3],
            [sx + 22, sy + 12, 4],
            [sx + 34, sy + 2, 3]
          ]
        }
      });
    } else {
      npcGone(g, 'watch');
      npcGone(g, 'watch2');
    }
  }
  npcGone(g, 'guard1');
  npcGone(g, 'guard2'); /* (10.0.0) the two guards and "Not past us." are replaced by Kade's ring and the chase (js/blockade.js) */
  templeTick(g, P, m, st, dt, A); // (9.16.0) the doorway, the tunnel and the temple's gateway: their own tick, run after the story ends too
  if (!m || !st.taken[m.id]) return;
  const ev = m.event;
  // (9.15.0) Margaret's errand: three carved stones on the old reef wall, each picked up where it lies
  g.storyStones =
    ev === 'stones' && !st.stonesFound
      ? [0, 1, 2].filter((i) => !st['stone' + i]).map((i) => ({ x: PL['stone' + i].x, k: i, shelf: PL['stone' + i].shelf }))
      : null;
  // (9.15.1, owner: "Finding it will automatically pause, zoom in etc zoom back show dialogue") each stone, found: the world
  // holds, the view comes in on it, the stone is held up with its line, and the view goes back when it is put down
  if (ev === 'stones' && !st.stonesFound && !g.foundOpen)
    for (let i = 0; i < 3; i++)
      if (!st['stone' + i] && near('stone' + i)) {
        st['stone' + i] = true;
        st.stonesN = (st.stonesN || 0) + 1;
        if (st.stonesN >= 3) st.stonesFound = true;
        A.save();
        const q = PL['stone' + i];
        g.camPan = { x: q.x, y: q.y - 0.8, wide: 0.55 };
        g.foundOpen = true;
        A.found({
          img: `assets/temple/stone${i}_held.png`,
          cap: `Carved stone, ${st.stonesN} of 3`,
          done: () => {
            g.camPan = null;
            g.foundOpen = false;
          }
        });
        break;
      }
  // (9.15.0) the doorway: swimming into it, the skin of light stretches and throws him back
  // Ossie drops her log, says "Oh no", and goes in. Following is the diver's own choice.
  if (ev === 'ossieDrop' && !st.ossieGone) {
    const T = (st.ossT = (st.ossT || 0) + dt),
      n = npc(g, 'ossie');
    if (!st.ossSaid) {
      st.ossSaid = true;
      A.say('Oh no.', n);
      g.logFall = { x: n.x - 3.2, y: 0.2, t: 0 };
    }
    if (g.logFall) {
      g.logFall.t += dt;
      g.logFall.y += dt * 2.2;
      if (g.logFall.y > 120) g.logFall = null;
    }
    if (T > 3.2 && !st.ossieDive) {
      st.ossieDive = true;
      n.hold = false;
      n.dry = false;
      n.x = PL.barge.x - 4;
      n.y = 0.6;
      n.sp = 1.5;
    }
    if (st.ossieDive && n) {
      n.tx = PL.barge.x - 7;
      n.ty = 60;
      const by = Math.abs(e.x - n.x) < 14 && !e.inSub;
      if (by && e.y > n.y + 0.4) {
        e.y = n.y + 0.4;
        e.vy = Math.min(e.vy || 0, n.vy);
      } // near him, nobody goes down faster than he does
      if (n.y >= 45 && !st.ossHit) {
        st.ossHit = { t: 0, with: by && e.y > 20 };
        st.thingOn = true;
        if (st.ossHit.with) A.say("What's that?", n);
        if (ent) {
          ent.x = n.x + 30;
          ent.y = n.y + 420;
        }
        g.radarRipple = { t: 0 };
      }
      if (st.ossHit) {
        const H = st.ossHit;
        H.t += dt;
        if (ent) {
          const k = Math.min(1, H.t / 2.6),
            tx = H.with ? e.x : n.x,
            ty = H.with ? e.y : n.y;
          ent.x += (tx - ent.x) * Math.min(1, dt * 3 * (0.4 + k));
          ent.y += (ty - ent.y) * Math.min(1, dt * 3 * (0.4 + k));
        }
        if (H.t > 2.7) {
          st.followed = !!H.with;
          st.ossieGone = true;
          st.ossHit = null;
          g.logFall = null;
          if (ent) ent.placeFar(me, 1400);
          if (st.followed) A.die('Pulled down');
          else {
            for (const c of g.fauna.list)
              if (!c.squid && Math.hypot(c.x - e.x, c.y - e.y) < 60) {
                c.fleeT = 6;
                c.vy = -2.5;
              }
          }
          A.save();
        }
      }
    }
  }
  // Kade's lamp: squid come to it
  if (ev === 'lampPack' && !st.lampPack && near('slope300', 34)) {
    st.lampPack = true;
    wave(g, PL.slope300, 7);
  }
  // the recorder: the sound, and what makes it
  if (ev === 'thingNear' && !st.recNear && near('ledge700', 30) && ent) {
    st.recNear = true;
    ent.placeFar(me, 420);
    ent.marked = true;
    ent.attn = 1;
    ent.state = 'search';
    ent.lastX = me.x;
    ent.lastY = me.y;
  }
  // Pryce's crate: Dave stops him on the way down
  if (ev === 'intercept') {
    if (!st.feedTo && !st.icept && me.y > 380 && Math.abs(me.x - PL.feeding.x) < 80) {
      st.icept = 1;
      const sx = me.x - (e.facing || 1) * -9;
      npc(g, 'idave', { kind: 'dave', x: sx, y: me.y + 16, lamp: true, sp: 3.4, set: { follow: { side: 1, back: -3.6, dy: 0.4 } } });
      npc(g, 'h1', { kind: 'hunter', x: sx + 3, y: me.y + 19, lamp: true, sp: 3.2, set: { follow: { side: 1, back: -6, dy: 2.2 } } });
      npc(g, 'h2', { kind: 'hunter', x: sx - 3, y: me.y + 20, lamp: true, sp: 3.2, set: { follow: { side: -1, back: -5.6, dy: 1.7 } } });
    } /* they come up out of the dark across his path and keep with him until he has heard Dave out */
    if (st.icept === 1) {
      const dn = npc(g, 'idave');
      if (dn && Math.hypot(dn.x - me.x, dn.y - me.y) < 6) {
        st.icept = 2;
        A.talk(SCENES.intercept, () => {
          if (st.feedTo !== 'dave') A.say(SCENES.interceptNo[0][1], dn);
          for (const id of ['idave', 'h1', 'h2']) {
            const q = npc(g, id);
            if (q) {
              q.follow = null;
              q.tx = q.x - 40;
              q.ty = q.y + 60;
              q.leave = 6;
            }
          }
          A.save();
        });
      }
    }
    for (const id of ['idave', 'h1', 'h2']) {
      const q = npc(g, id);
      if (q && q.leave != null && (q.leave -= dt) < 0) npcGone(g, id);
    }
    if (st.feedTo === 'dave' ? near('dave') : (st.feedTo || !st.icept || st.icept === 2) && near('feeding')) st.feedDone = true;
  }
  // the fights: the gun in hand, Hunters beside him
  if (ev === 'ridgeFight' && !st.ridgeClear) {
    if (fight(g, st, 'ridge', PL.ridge, A, dt)) {
      st.ridgeClear = true;
      A.save();
    }
  }
  if (ev === 'haulFight' && !st.haulHeld) {
    if (fight(g, st, 'haul', { x: PL.dave.x + 22, y: PL.dave.y - 6, r: 30 }, A, dt)) {
      st.haulHeld = true;
      A.save();
    }
  }
  if (ev === 'mouthFight' && !st.mouthClear) {
    if (fight(g, st, 'mouth', PL.mouth, A, dt)) {
      st.mouthClear = true;
      A.save();
    }
  }
  if (g.fight && ev !== 'ridgeFight' && ev !== 'haulFight' && ev !== 'mouthFight') fightEnd(g);
  // counting in the dark
  if (ev === 'countDark' && !st.counted) {
    if (near('feeding', 6) && !e.lampOn && !e.inSub) {
      st.countT = (st.countT || 0) + dt;
      if (!st.countW && st.countT > 3) {
        st.countW = true;
        wave(g, PL.feeding, 9);
        for (const c of g.fauna.list)
          if (c.story) {
            c.hunting = false;
            c.squid.wait = 999;
          }
      }
      if (st.countT > 20) {
        st.counted = true;
        for (const c of g.fauna.list) if (c.story) c.dead = true;
        g.fauna.list = g.fauna.list.filter((c) => !c.story);
        A.save();
      }
    } else if (e.lampOn) st.countT = 0;
  }
  // down to the marker with Finn
  // (10.0.0, owner: "Finn: his death gets a moment") at the lip after Finn: the view drops over the edge to a small lamp
  // falling into the trench, turning over; something crosses it and it is gone (drawOrigins draws it from g.finnFall)
  if (st.taken.o_marker && !st.finnGone && !g.finnFall && near('lip1000')) {
    const q = PL.lip1000,
      sd = (q.shelf && q.shelf.side) || -1;
    g.finnFall = { t0: performance.now(), x: q.x + sd * 7, y: q.y + 5 };
    g.camPan = { fall: true, free: true, x: q.x + sd * 5, y: q.y + 11, wide: 1.3 };
    setTimeout(() => {
      if (g.camPan && g.camPan.fall) g.camPan = null;
    }, 13000);
  }
  if (ev === 'finnDive' && !st.markerOn) {
    st.finnWith = true;
    const n = npc(g, 'finn');
    if (n) {
      n.hold = false;
      n.lamp = true;
      n.sp = 2.5;
      n.follow = { side: 1, back: 2.2, dy: 1.2 };
    }
    const says = SCENES.finnDown.filter((b) => b[0] === 'f');
    for (const [i, d] of [
      [0, 400],
      [1, 560],
      [2, 720],
      [3, 880]
    ])
      if (me.y > d && (st.finnSaid || 0) <= i && n) {
        st.finnSaid = i + 1;
        A.say(says[i][1], n);
      }
    if (near('lip1000') && !st.lipTalk) {
      st.lipTalk = true;
      st.thingOn = true;
      if (ent) {
        ent.placeFar(me, 470);
        ent.marked = true;
        ent.attn = 0.6;
      }
      g.radarRipple = { t: 0 };
      A.talk(SCENES.finnMarker, () => {
        st.markerOn = true;
        A.save();
      });
    }
  }
  if (st.markerOn && st.finnWith) {
    const n = npc(g, 'finn'),
      q = PL['@finn'];
    if (n) {
      n.follow = null;
      n.tx = q.x;
      n.ty = q.y;
      if (Math.hypot(n.x - q.x, n.y - q.y) < 1 || near('landing')) {
        st.finnWith = false;
        n.x = q.x;
        n.y = q.y;
        n.hold = true;
        n.lamp = false;
      }
    }
  }
  // the ambush, past the Shoals
  if (ev === 'ambush' && !st.ambushed) {
    if (!st.ambT && me.x < PL.barge.x - 50) {
      st.ambT = 0.01;
      const dir = -1;
      for (const [id, dx, dy] of [
        ['ellis', 9, 0],
        ['c1', 10.6, 2.6],
        [
          'c2',
          -3.6,
          1.5
        ] /* (10.0.11) one of them swims on past him and waits behind: the way back is shut, and they are no longer a row facing him */,
        ['parkerA', 13.4, -1.6] /* (8.9.0, owner) Parker hangs back behind them and watches; he says nothing */
      ])
        npc(g, id, {
          kind: id === 'ellis' ? 'ellis' : id === 'parkerA' ? 'parker' : 'crew',
          x: me.x + dir * 36,
          y: me.y + dy + 8,
          lamp: true,
          sp: 3,
          set: { tx: me.x + dir * dx, ty: me.y + dy }
        });
      g.subAmb = { x: me.x + dir * 30, y: me.y + 9, t: 0 };
    }
    if (st.ambT) {
      st.ambT += dt;
      const n = npc(g, 'ellis');
      if (st.ambT > 0.02 && !st.ambTalk && n && Math.hypot(n.x - me.x, n.y - me.y) < 11) {
        st.ambTalk = true;
        A.talk(SCENES.ambush, () => {
          const gone = () => {
            for (const id of ['ellis', 'c1', 'c2', 'parkerA']) npcGone(g, id);
            g.subAmb = null;
          };
          if (st.sold) {
            A.cash(5000000);
            st.ambushed = true;
            gone();
            A.save();
          } else
            A.talk(SCENES.ambushNo, () => {
              st.ambushed = true;
              for (const id of ['ellis', 'c1', 'c2', 'parkerA']) {
                const q = npc(g, id);
                if (q) {
                  q.tx = q.x - 70;
                  q.ty = q.y + 14;
                  q.goneT = id === 'parkerA' ? 11 : 8;
                  if (id === 'parkerA') q.sp = 1.6; /* he is the last to turn away */
                }
              }
              g.subAmb = null;
              A.save();
            }); /* (8.6.0, owner: "Kade's like, okay, fine") refused, he is let go: they turn and swim off. He was left for dead here before */
        });
      }
    }
  }
  // (8.6.0, owner) the cave, alone and quiet: he says the word beside himself, the Old One answers, and tells him where the stone is
  if (ev === 'caveGood' && !st.buoyTold && near('cave') && !st.caveT) {
    st.caveT = 1;
    if (ent) {
      ent.marked = false;
      ent.attn = 0;
      ent.placeFar(e, 2600);
    }
    A.say('Hatchetfish.', e);
    /* (10.0.0, owner) it acts and never speaks: the eye fixes on him through the first plates, then the lure lifts and points, then the eye closes */
    const C = SCENES.caveOne,
      cut = C.findIndex((b) => b[0] === 'x') + 1 || 3;
    g.storyScene = true;
    setTimeout(() => {
      g.oldAct = { look: 1 };
      g.camPan = { cave: true, free: true, x: ANGLER.x + 3.5, y: ANGLER.y + 0.4, wide: 1.25 };
      /* the view goes to its face in the rock, and stays through the scene */ A.talk(C.slice(0, cut), () => {
        g.oldAct = { look: 1, lift: 1 };
        setTimeout(
          () =>
            A.talk(C.slice(cut, C.length - 1), () => {
              g.oldAct = { lift: 1, close: 1 };
              setTimeout(
                () =>
                  A.talk(C.slice(-1), () => {
                    st.buoyTold = true;
                    st.caveT = 0;
                    g.storyScene = false;
                    if (g.camPan && g.camPan.cave) g.camPan = null;
                    A.save();
                    setTimeout(() => {
                      g.oldAct = null;
                    }, 9000);
                  }),
                1500
              );
            }),
          2200
        );
      });
    }, 2400);
  }
  // the old buoy: the stone on its line; a few seconds of nothing; a noise; the fleet; Kade on his hull; the ring closes; dark; the cage
  if (ev === 'buoy' && !st.caged && !st.inCage) {
    const B = PL.oldbuoy,
      sx = B.x,
      sy = 6.2,
      S = g.buoyS || (g.buoyS = { ph: 0, t: 0 });
    if (S.ph === 0 && !e.inSub && Math.hypot(e.x - sx, e.y - sy) < 2.6) {
      S.ph = 0.5;
      S.t = 0;
      st.stone = true;
      g.storyScene = true;
      A.gain('stone', () => {
        S.ph = 1;
        S.t = 0;
      });
      /* held up to look at first; the quiet seconds start when he puts it down */ if (ent) {
        ent.marked = false;
        ent.attn = 0;
        ent.placeFar(e, 2600);
      }
    }
    if (S.ph >= 0.5) {
      if (S.ph >= 1) S.t += dt;
      if (ent) {
        ent.marked = false;
        ent.attn = 0;
      }
      g.fightGuard = () => {
        if (g.health) g.health.hp = Math.max(g.health.hp, g.health.max * 0.3);
        e.o2 = Math.max(e.o2, e.o2Max * 0.3);
      }; /* nothing kills him in this: it is the story's */
      if (S.ph === 1 && S.t > 3.6) {
        S.ph = 2;
        A.say(SCENES.stoneSay[0], e);
      }
      if (S.ph === 2 && S.t > 7) {
        S.ph = 3;
        S.t = 0;
        A.noise && A.noise();
        const dir = 1;
        g.fleet = {
          t: 0,
          k: 2.4,
          x: sx,
          dir,
          subs: [
            [9.5, 0.95, 1, -1],
            [-11.5, 3.3, 0.8, 1],
            [16.5, 4.9, 0.76, -1],
            [-18, 5.8, 0.7, 1],
            [3.5, 8, 0.8, -1],
            [-5, 9.6, 0.72, 1]
          ]
        };
        g.camPan = {
          x: sx + 2.5,
          y: 4.2,
          wide: 1.8
        }; /* (8.9.2) the view draws back so the whole fleet is seen coming in (it showed one boat and slivers of the rest) */ /* six boats: [metres from the buoy when they have closed, depth, size, which way it faces]; his own first, on the surface, its bow to the diver */
        /* (10.0.10, owner: people in the story's important scenes are busy at something, never posed in a ring) they come off their own boats in twos and threes, each when he is ready, to uneven places round him: most close in, two hang on No. 7's skids under Kade, two bring a net up from below, two stay back by the boats */
        for (let i = 0; i < 12; i++) {
          const J = FLEET_CREW[i],
            bt = g.fleet.subs[J[3]],
            id = 'k' + i;
          npc(g, id, {
            kind: 'crew',
            x: sx + bt[0] * 2.4 + ((i % 3) - 1) * 1.2,
            y: Math.max(1.4, bt[1] + 1.1 + (i % 2) * 0.7),
            lamp: false,
            sp: 2.2 + ((i * 7) % 5) * 0.14,
            set: { slot: J[0], hold: false }
          });
        }
        npc(g, 'ellis', { kind: 'ellis', x: sx + dir * 30, y: 3, lamp: false, sp: 2.8, set: { hold: false } });
        npc(g, 'parkerF', {
          kind: 'parker',
          x: sx - 34,
          y: 3.2,
          lamp: false,
          sp: 2.2,
          set: { tx: sx - 7.5, ty: 2.6 }
        }); /* (8.9.0) Parker comes in beside the second boat, apart from the ring */
      }
      if (S.ph >= 3 && g.fleet) {
        const F = g.fleet;
        F.t += dt;
        F.k += (1 - F.k) * Math.min(1, dt * 0.45); /* they come on slowly from both sides, their bows to him */
        for (let i = 0; i < 12; i++) {
          const n = npc(g, 'k' + i);
          if (!n) continue;
          const J = FLEET_CREW[i],
            bt = F.subs[J[3]],
            tt = g.time,
            bob = [Math.sin(tt * 0.5 + i * 2.1) * 0.45, Math.cos(tt * 0.43 + i * 1.3) * 0.28];
          if (F.t < J[2]) {
            n.tx = sx + bt[0] * F.k + ((i % 3) - 1) * 1.2;
            n.ty = Math.max(1.4, bt[1] + 1.1 + (i % 2) * 0.7);
            continue;
          } /* still at his boat's hatch */
          if (J[4] === 'skid') {
            n.tx = sx + F.subs[0][0] * F.k + (i === 2 ? -2.9 : 0.6);
            n.ty = 3.05 + bob[1] * 0.3;
            n.face = -1;
            continue;
          }
          if (J[4] === 'net') {
            const up = S.ph === 6 ? Math.min(1, S.t / 1.2) : 0,
              side = i === 7 ? -1 : 1;
            n.tx = e.x + side * (2.6 - up * 1.3) + bob[0] * 0.3;
            n.ty = e.y + 2.5 - up * 1.9 + bob[1] * 0.4;
            n.sp = 2.6 + up * 2;
            continue;
          }
          const r = Math.max(J[4] === 'back' ? 12.5 : 5.2, 30 - (F.t - J[2]) * 3.2) * J[1];
          n.tx = sx + 1.5 + Math.cos(n.slot) * r * 1.3 + bob[0];
          n.ty = Math.max(1.3, 4.2 + Math.sin(n.slot) * r * 0.42 + bob[1]);
        }
        {
          const n = npc(g, 'ellis');
          if (n) {
            n.tx = e.x - 2.2;
            n.ty = e.y + 0.5;
          }
        }
        {
          const hx = sx + 2.2,
            hy = S.ph >= 4 ? 2.3 : sy,
            dB = Math.hypot(e.x - hx, e.y - hy),
            lim = S.ph >= 4 ? 1.2 : 7;
          if (dB > lim) {
            e.vx -= ((e.x - hx) / dB) * (dB - lim) * dt * 5;
            e.vy -= ((e.y - hy) / dB) * (dB - lim) * dt * 5;
          }
        } /* nowhere to go; then he comes up under Kade's bow, as anybody would */
        if (S.ph === 3 && S.t > 4.2) {
          S.ph = 4;
          g.camPan = { x: sx + 4.4, y: 1.7, wide: 1.3 };
          /* (10.0.10) a little wider and lower than before: his crew in the water under him are in the picture */ F.kadeUp = 0.01;
        } /* the view comes back to between them; his hatch opens */
        if (F.kadeUp) F.kadeUp = Math.min(1, F.kadeUp + dt / 2.4);
        if (S.ph === 4 && S.t > 8.2) {
          S.ph = 5;
          A.talk(st.sold ? SCENES.surfacePaid : SCENES.surface, () => {
            S.ph = 6;
            S.t = 0;
          });
        }
        if (S.ph === 6) {
          for (let i = 0; i < 12; i++) {
            const n = npc(g, 'k' + i);
            if (n && FLEET_CREW[i][4] === 'ring') {
              n.tx = e.x + Math.cos(n.slot) * 1.6;
              n.ty = e.y + Math.sin(n.slot) * 1.1;
              n.sp = 3.4;
            }
          } /* they close on him, and the net comes up under him */
          if (S.t > 1.3 && !S.fading) {
            S.fading = true;
            A.fade(() => {
              st.stone = false;
              st.robbed = true;
              g.camPan = null;
              g.fleet = null;
              for (let i = 0; i < 12; i++) npcGone(g, 'k' + i);
              npcGone(g, 'ellis');
              npcGone(g, 'parkerF');
              g.buoyS = null;
              st.cageT = 0.01;
              st.cageAlone = true;
              st.inCage = 0.01;
              st.cageSaid = false;
              e.inSub = false;
              e.x = PL.cage.x;
              e.y = PL.cage.y;
              e.vx = e.vy = 0;
              if (g.health) g.health.hp = Math.max(g.health.hp, g.health.max * 0.6);
              e.o2 = Math.max(e.o2, e.o2Max * 0.7);
              A.save();
            });
          }
        }
      }
    }
  }
  // the cage with Margaret in it (he told her who sent him): she gives the word, her cage is let go, and he is put in another
  if (ev === 'cageMargaret' && !st.cageDropped) {
    st.cageT = st.cageT || 0.01;
    const n = npc(g, 'margaret', {
      kind: 'margaret',
      x: PL.cage.x,
      y: PL.cage.y,
      set: {
        hold: true,
        prisoner: true /* (8.9.5) in Kade's cage she too is cuffed and without fins */,
        noRound: true /* (8.3.7) she was swimming for her hut's pots inside the cage, which laid her flat: here she stands */,
        go: false,
        work: 0,
        x: PL.cage.x,
        y: PL.cage.y + (st.cageFall || 0)
      }
    });
    npc(g, 'kadeW', { kind: 'kade', x: PL.cage.x + 5.4, y: PL.cage.y + 0.4, face: -1, set: { hold: true } });
    npc(g, 'parkerW', { kind: 'parker', x: PL.cage.x + 7.6, y: PL.cage.y - 0.7, face: -1, set: { hold: true } });
    if (near('cage') && !st.cageTalk) {
      st.cageTalk = true;
      g.storyScene = true;
      A.talk(SCENES.cage, () => {
        st.cageGo = true;
      });
    }
    if (st.cageGo) {
      st.cageFall = (st.cageFall || 0) + dt * (4 + (st.cageFall || 0) * 1.4);
      if (st.cageFall > 160) {
        st.cageDropped = true;
        st.margaretGone = true;
        st.cageFall = 0;
        st.cageGo = false;
        npcGone(g, 'margaret');
        A.save();
      }
    }
  }
  if (ev === 'cageMargaret' && st.cageDropped && !st.caged && !st.inCage && !st.betT) {
    st.betT = 1;
    setTimeout(
      () =>
        A.talk(SCENES.betrayed, () =>
          A.fade(() => {
            st.inCage = 0.01;
            st.cageSaid = false;
            st.betStone = true;
            /* (10.0.4, owner) they come back with the stone and put it in his hands */ e.inSub = false;
            e.x = PL.cage.x;
            e.y = PL.cage.y;
            e.vx = e.vy = 0;
            A.save();
          })
        ),
      1600
    );
  }
  // in the cage: alone he wakes to Kade outside the bars with the stone; then (either way) they leave, their flood left
  // burning over it, and the light brings the thing. It ends there.
  g.prisoner = !!(st.inCage && !st.caged);
  e.noLamp =
    g.prisoner; /* (8.9.5, owner) in the cage he is a prisoner: no fins, cuffed, chained to a weight; the action buttons are greyed (hud.js) and nothing of his works */
  if (st.inCage && !st.caged) {
    g.storyScene = true;
    e.x = clamp(e.x, PL.cage.x - 1.2, PL.cage.x + 1.2);
    e.y = clamp(e.y, PL.cage.y - 1.3, PL.cage.y + 1.3);
    e.inSub = false;
    {
      const v = Math.hypot(e.vx, e.vy),
        vm = 0.55;
      if (v > vm) {
        e.vx *= vm / v;
        e.vy *= vm / v;
      } /* without fins, a third of his pace */
      const ax0 = PL.cage.x + PRISON.wx,
        ay0 = PL.cage.y + CAGE.floor - 0.5,
        fx = e.x - (e.facing || 1) * 0.25,
        fy = e.y + 0.62,
        dx = fx - ax0,
        dy = fy - ay0,
        d = Math.hypot(dx, dy);
      if (d > PRISON.len) {
        const o = (d - PRISON.len) / d,
          kk = Math.min(1, dt * 9);
        e.x -= dx * o * kk;
        e.y -= dy * o * kk;
        const vn = (e.vx * dx + e.vy * dy) / d;
        if (vn > 0) {
          e.vx -= (dx / d) * vn * 1.25;
          e.vy -= (dy / d) * vn * 1.25;
        }
      }
    } /* the chain: at its end it comes taut, eased, and throws him back a little */
    const kd = npc(g, 'kadeW', { kind: 'kade', x: PL.cage.x + 5.4, y: PL.cage.y + 0.4, face: -1, set: { hold: true } });
    const pk = npc(g, 'parkerW', {
      kind: 'parker',
      x: PL.cage.x + 7.6,
      y: PL.cage.y - 0.7,
      face: -1,
      set: { hold: true }
    }); /* (8.9.0, owner) Parker a little behind Kade. Kade cannot watch what comes; Parker can: he stays, goes up to the flood and turns it full, and only then leaves */
    g.camPan = st.cageSaid
      ? {
          x: PL.cage.x,
          y: PL.cage.y - 0.9
        } /* (8.9.4, owner) alone in it, the view holds the cage in the middle with its flood in the picture (it followed him, and the lamps were cut off by the screen's top) */
      : {
          x: PL.cage.x + 2.2,
          y: PL.cage.y + 2.9
        }; /* while Kade speaks the view sits low, so the cage and the man are over the talk plate, not under it */
    if (!st.cageSaid) {
      if (ent) {
        ent.marked = false;
        ent.attn = 0;
        if (Math.hypot(ent.x - e.x, ent.y - e.y) < 700) ent.placeFar(e, 1500);
      }
      if (!g.cageTalkOn && !g.fading) {
        g.cageTalkOn = true;
        setTimeout(
          () =>
            A.talk(st.betStone ? SCENES.betrayedStone : SCENES.cageAlone, () => {
              st.cageSaid = true;
              g.cageTalkOn = false;
              A.save();
            }),
          1400
        );
      }
    } else {
      st.inCage += dt;
      if (kd) {
        kd.hold = false;
        kd.tx = PL.cage.x + 60;
        kd.ty = PL.cage.y - 30;
        kd.sp = 2.2;
        kd.goneT = kd.goneT > 0 ? kd.goneT : 9;
      }
      st.kadeLeft = true;
      if (pk) {
        if (st.inCage < 4.2) {
          pk.hold = false;
          pk.tx = PL.cage.x + 2.6;
          pk.ty = PL.cage.y - 6.2;
          pk.sp = 1.5;
          if (st.inCage > 3.2) g.floodUp = true;
        } else {
          pk.tx = PL.cage.x + 60;
          pk.ty = PL.cage.y - 34;
          pk.sp = 2;
          pk.goneT = pk.goneT > 0 ? pk.goneT : 8;
        }
      }
      if (ent) {
        if (st.inCage < 0.5 || Math.hypot(ent.x - e.x, ent.y - e.y) > 520) ent.placeFar(e, 480);
        ent.marked = true;
        ent.attn = 1;
        ent.x += (e.x - ent.x) * Math.min(1, dt * 0.5);
        ent.y += (e.y - ent.y) * Math.min(1, dt * 0.5);
      }
      if (st.inCage > 11) {
        st.inCage = 0;
        st.caged = true;
        st.cageT = 0;
        g.storyScene = false;
        g.fightGuard = null;
        g.camPan = null;
        g.floodUp = false;
        g.floodK = null;
        npcGone(g, 'parkerW');
        if (ent) ent.placeFar(e, 1500);
        A.die('Eaten');
        A.save();
      }
    }
  }
}
// (8.3.1, owner: "they kind of stand out a bit too much... less bright, less defined") a story picture seen through the water
// it is in: the same veil the reef's pieces and the animals get (render.js veilFor), a little thicker because these were
// painted crisp, and its darks lifted toward the water so its edge is soft against it. Kept per picture and depth band.
const SEA = new WeakMap();
function sea(R, im, depth) {
  if (!(depth > 1) || !im || !im.width) return im;
  const V = R.veilFor(depth);
  let M = SEA.get(im);
  if (!M) SEA.set(im, (M = new Map()));
  let c = M.get(V.band);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${V.col[0] | 0},${V.col[1] | 0},${V.col[2] | 0},${Math.min(0.62, V.a * 1.25 + 0.1).toFixed(3)})`;
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(6,12,16,0.14)';
  x.fillRect(0, 0, c.width, c.height); /* and a little of the light lost on the way */
  M.set(V.band, c);
  if (M.size > 3) M.delete(M.keys().next().value);
  return c;
}
// what happens when a step is finished (its `after`)
export function originsAfter(g, st, what, A) {
  if (what === 'finnGone') {
    st.finnGone = true;
    if (g.entity) {
      const me = g.earl;
      g.radarRipple = { t: 0 };
      g.entity.placeFar(me, 480);
    }
  }
  if (what === 'ruin') st.ruins = true;
  if (what === 'note') A.found({ text: SCENES.note[0], cap: 'On the hatch' }); /* (8.3.0) the note itself, not a menu panel */
  if (what === 'part2') {
    st.end = st.sold ? 'dark' : 'good';
    A.part2();
  }
}
// who is within reach to speak to (a person with a place in the water; the island's two are met by walking to them)
export function nearPerson(g, st) {
  const PL = placesOf(g.world),
    e = g.earl;
  if (e.inSub || g.aboard || g.ashore) return null;
  let best = null,
    bd = 1e9;
  for (const who of ['margaret', 'ossie', 'finn', 'pryce', 'crab']) {
    if (
      (who === 'margaret' && (st.margaretGone || st.cageT)) ||
      (who === 'ossie' && (st.ossieGone || st.ossieDive)) ||
      (who === 'finn' && (st.finnGone || st.finnWith || (st.taken && st.taken.o_marker))) /* (10.0.0) sent down alone */ ||
      (who === 'pryce' && st.ruins)
    )
      continue;
    const q = PL['@' + who],
      d = who === 'ossie' ? Math.hypot(e.x - q.x, Math.max(0, e.y - 1.5)) - 5 : Math.hypot(e.x - q.x, e.y - q.y);
    if (d < 3.6 && d < bd) {
      bd = d;
      best = { who, x: q.x, y: q.y };
    }
  }
  return best;
}

// ---- drawing
const steel = (ctx, x, y, w, h, a = '#3a4444', b = '#1c2424') => {
  const gr = ctx.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  ctx.fillStyle = gr;
  ctx.fillRect(x, y, w, h);
};
function person(R, g, ctx, S, Sy, ppm, t, n, amb) {
  const L = lookFor(n),
    was = DIVER_LOOK,
    still = n.hold && !n.go && !n.dry;
  ctx.save();
  ctx.translate(S(n.x), Sy(n.y));
  ctx.scale(n.face || 1, 1);
  ctx.rotate(
    n.dry
      ? -Math.PI / 2 /* (8.3.3) stood up, as the diver is on deck */
      : still
        ? -1.32 + Math.sin(t * 0.7 + n.x) * 0.04 /* waiting: upright in the water, swaying a little */
        : n.ang || 0
  );
  ctx.scale(1, L.w || 1); /* build: across the body */
  const gear = {
    kind: 'none',
    tier: 0,
    t,
    suit: L.suit || 'wet',
    bag: [],
    noTank: !!n.dry,
    noMask: !!n.dry,
    land: !!n.dry,
    helmet: n.dry ? null : L.helmet || null,
    tankLook: L.tank || null,
    finLook: L.fin || null
  };
  if (n.dry) gear.walk = n.walkK || 0; /* (8.3.7) the walk's strength; its phase is n.step */
  if (n.prisoner) {
    gear.noFins = true;
    gear.cuffed = true;
  }
  if (n.sit) {
    gear.sit = 1;
    gear.walk = 0;
    if (!gear.armPose && !(n.waveT > 0)) gear.armPose = { upA: Math.PI - 0.75, foreA: Math.PI - 1.75 };
  } /* (10.0.0) sitting, a forearm across the knee */
  // (8.3.2) a hand lifted to him when he comes up (the arm up past the head, the forearm going to and fro), or both busy at something in front of
  // them
  const stood = still || (n.dry && !(n.walkK > 0.12));
  if (stood && n.waveT > 0) {
    const k = Math.min(1, n.waveT / 0.3, (1.7 - Math.min(1.7, n.waveT)) / 0.3 + 0.2);
    gear.armPose = {
      upA: Math.PI - 0.5 + (0.75 - (Math.PI - 0.5)) * k,
      foreA: Math.PI - 0.22 + (0.35 + Math.sin(t * 7) * 0.42 - (Math.PI - 0.22)) * k
    };
  } else if (stood && n.work) gear.armPose = { upA: 1.45 + Math.sin(t * 1.3 + n.x) * 0.1, foreA: 0.75 + Math.sin(t * 3.1 + n.x) * 0.3 };
  else if (n.haul != null) {
    const k = Math.sin(t * 1.5 - n.haul * 0.3);
    gear.armPose = { upA: 1.15 + k * 0.55, foreA: 0.55 + k * 0.45 };
  } /* (10.0.6) hand over hand on the blockade's line, with the heave */
  else if (n.lant) gear.armPose = { upA: n.lant.upA, foreA: n.lant.foreA }; /* (8.7.0) the hand the lantern is in */
  if (n.prisoner) gear.armPose = { upA: Math.PI - 1.0, foreA: Math.PI - 1.96 };
  setDiverLook(L.look || null);
  try {
    drawEarl(
      ctx,
      (n.dry ? 1.7 : EARL_SIZE) * (L.h || 1) * ppm,
      n.dry ? n.step || 0 : n.kick || 0,
      n.hold && !n.go ? 0 : clamp((n.v || 0) / 3, 0, 1),
      n.lamp ? 'rgba(232,226,200,0.9)' : null,
      amb,
      gear
    );
  } catch (err) {
    /* a look the body cannot wear: skipped */
  }
  setDiverLook(was);
  ctx.restore();
}
const PRISON = { wx: -0.5, len: 1.25 }; /* (8.9.5) the weight's place on the cage's floor (metres from its middle) and the chain's length */
// (8.9.4, owner: "we make animals think the sub is a wall") every story boat in the water as a hull animals steer round
// (10.0.10, owner) Kade's twelve at the old buoy: [where round him (an angle), how far out beside the others, seconds after the boats show before he
// leaves his, which boat he comes off, what he does]
const FLEET_CREW = [
  [0.35, 1.0, 0.4, 0, 'ring'],
  [2.6, 1.18, 1.1, 1, 'ring'],
  [0, 1, 1.6, 0, 'skid'],
  [3.5, 0.92, 0.2, 3, 'ring'],
  [5.9, 1.25, 2.3, 2, 'ring'],
  [0, 1, 2.8, 0, 'skid'],
  [1.2, 0.86, 1.9, 4, 'ring'],
  [0, 1, 0.9, 5, 'net'],
  [0, 1, 1.3, 4, 'net'],
  [2.05, 1.1, 3.1, 5, 'ring'],
  [0.9, 1.0, 2.0, 2, 'back'],
  [2.9, 1.0, 3.4, 3, 'back']
];
// (fauna.js hullPush): [centre, half length, half height]; `far` is how far off the larger noise of a fleet clears the water.
export function storyHulls(g) {
  const H = [],
    P = g.profile,
    st = P && P.story;
  if (!st || !g.world) return H;
  const PL = placesOf(g.world);
  if (g.fleet)
    g.fleet.subs.forEach(([dx, dy, sc], i) => {
      const kd = ['sub7', 'cyl', 'bubble', 'wing', 'research', 'explorer', 'cyl'][i],
        D = kd === 'sub7' ? SUB7 : FLEET[kd];
      if (D)
        H.push({
          x: (g.fleet.y0 ? g.fleet.x : PL.oldbuoy.x) + dx * g.fleet.k,
          y: (g.fleet.y0 || 0) + dy,
          rx: D.w * sc * 0.5,
          ry: D.h * sc * 0.45,
          far: 55
        });
    });
  for (const s of [g.subAmb, st.cageT && !st.cageDropped && !st.kadeLeft ? { x: PL.cage.x + 9.5, y: PL.cage.y + 1 } : null])
    if (s) H.push({ x: s.x, y: s.y, rx: SUB7.w * 0.5, ry: SUB7.h * 0.45 });
  return H;
}
export function drawOrigins(R, g, ctx, S, Sy, ppm, t, inView) {
  const W = g.world,
    P = g.profile;
  if (!P) return;
  const st = P.story || {},
    PL = placesOf(W),
    m = ppm,
    amb = 1;
  const X = (x) => S(x),
    Y = (y) => Sy(y),
    box = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(X(x), Y(y), w * m, h * m);
    };
  // the lamps these places and people carry: they light the dark water round them (render.js lays them into its light)
  const LL = (R.origLights = []),
    light = (x, y, r, col, al) => {
      if (inView(x, y, r + 10)) LL.push({ x: X(x), y: Y(y), r: r * m, col, a: al * 0.85 });
    },
    beam = (x, y, ang, range, spread, col, al, hold = 0.5) => {
      if (inView(x, y, range + 10)) LL.push({ x: X(x), y: Y(y), r: range * m, ang, spread, col, a: al, hold });
    } /* (8.7.0) a beam with a direction, drawn by the light map as his lamp's is */ /* (8.3.1) a lamp shows its place; it does not floodlight it */,
    WARM = [255, 214, 150],
    COOL = [200, 226, 220];
  for (const [lx, ly, lr, lc, la] of hutLights(W, PL.hut.x, st)) light(lx, ly, lr, lc, la);
  /* (10.0.2, owner) Margaret's hut: its two windows and the pool under each lamp, bone (they were amber) */ light(
    PL.landing.x - BELL.cx + BELL.lamp[0],
    PL.landing.y + 1.1 - BELL.stage + BELL.lamp[1],
    13,
    [150, 232, 204],
    0.55
  );
  /* the bell's lamp: a teal glow seen from far off in the dark (the owner's photograph) */ for (const [lx, ly, lr, lc, la] of academyLights(
    PL.academy,
    !!st.ruins
  ))
    light(lx, ly, lr, lc, la); /* (10.0.6, owner) the Academy's rooms and lamps, bone (the rooms were a cool green-white, the hatch's lamp amber) */
  if (g.finnFall) {
    const F = g.finnFall,
      ft = (performance.now() - F.t0) / 1000;
    if (ft > 16) g.finnFall = null;
    else {
      const fx = F.x + Math.sin(ft * 0.7) * 0.8,
        fy = F.y + ft * 1.3,
        cross = ft > 8.4 ? Math.max(0, 1 - (ft - 8.4) / 0.5) : 1,
        far = Math.max(0.4, 1 - ft * 0.06); /* smaller as it falls; then something big passes in front and there is no lamp */
      if (g.camPan && g.camPan.fall) {
        if (ft > 11.5) g.camPan = null;
        else if (ft < 8.9) {
          g.camPan.x = fx + 2.5;
          g.camPan.y = fy - 1.2;
        }
      } /* the view goes down with it, holds on the dark a moment, and comes back to him */
      if (cross > 0) {
        light(fx, fy, 2.4 * far, [230, 236, 240], cross);
        beam(fx, fy, ft * 2.3, 10 * far, 0.3, [214, 228, 240], 0.95 * cross, 0.4);
      }
    }
  }
  if (st.markerOn && !st.finnGone) light(PL.lip1000.x, PL.lip1000.y - 1.6, 3.5, [236, 90, 64], 0.45);
  if (!(st.taken && st.taken.o_feed !== undefined))
    light(PL.ledge700.x, PL.ledge700.y, 2.2, [236, 90, 64], 0.3); /* (8.2.2) the marker's strobe and the recorder's tell-tale show in the dark */
  if (st.cageT || (st.sold && st.askHow === 'kade')) {
    const cx0 = PL.cage.x,
      cy0 = PL.cage.y - CAGE.top - CAGE.bh / 2 - FLOOD.up;
    g.floodK = (g.floodK == null ? 0.66 : g.floodK) + ((g.floodUp ? 1 : 0.66) - (g.floodK == null ? 0.66 : g.floodK)) * 0.03;
    const fk = g.floodK;
    /* (8.9.0) the flood burns at two thirds while they talk; Parker turns it full before he goes, and that is what brings the thing */ light(
      cx0,
      cy0 + 5,
      22,
      [222, 232, 240],
      0.3 * fk
    );
    for (const [lx, ly] of FLOOD.lamps) {
      beam(cx0 - FLOOD.cx + lx, cy0 - FLOOD.cy + ly + 0.1, Math.PI / 2 - (lx - FLOOD.cx) * 0.22, 18, 0.32, [232, 240, 244], 0.9 * fk, 0.8);
      light(cx0 - FLOOD.cx + lx, cy0 - FLOOD.cy + ly + 0.1, 1.6, [255, 255, 250], 0.9);
    }
  }
  /* (8.6.0, owner) the flood over the cage: a hard core under the lamps and a wide soft fall-off, so the whole scene is seen by their light */ if (!(
    st.taken && st.taken.o_favour !== undefined
  ))
    light(PL.slope300.x, PL.slope300.y, 5, WARM, 0.5);
  for (const s2 of [
    g.subAmb,
    st.cageT && !st.cageDropped && !st.kadeLeft
      ? { x: PL.cage.x + 9.5, y: PL.cage.y + 1, flip: true } /* east of the cage, in open water (the wall is to the west), its bow to the cage */
      : null
  ])
    if (s2) light(s2.x + (s2.flip ? -3.4 : 3.4), s2.y - 0.1, 9, WARM, 0.55);
  if (g.npcs)
    for (const n of g.npcs.values())
      if (!n.dry && !n.inside)
        light(
          n.x,
          n.y - 0.3,
          n.lamp ? 4.6 : 3.6,
          WARM,
          n.lamp ? 0.5 : 0.28
        ); /* (8.7.0, owner) everybody in the water wears a small lamp, always on: nobody is lost in the dark */
  for (const L of g.lanterns || [])
    light(
      L.x,
      L.y + 0.2,
      L.job ? 10 : 5.5,
      [
        224, 232, 244
      ] /* (8.8.2: white with a little of the stick's blue) (8.7.2, owner: amber "looks a bit too cozy") the advanced glow stick's own light, at about a tenth of its power: a third of its 32 m, and fainter */,
      (L.job ? 0.36 : 0.24) * L.on
    );
  // (8.5.0, owner: "they should be bringing their own light... powerful areas and powerful diffusion") a fight is lit by the
  // people in it: each diver's hand lamp reaches further here, two of them carry the Hunters' big hand floods (a hard
  // core and a wide soft fall-off), and out in the dark the rest of the line shows as far lamps and the flash of a shot
  if (g.fight) {
    const F = g.fight;
    for (const id of F.ids) {
      const n = g.npcs && g.npcs.get(id);
      if (n) light(n.x, n.y, 7.5, WARM, 0.5);
    }
    for (const k of [2, 5]) {
      const n = g.npcs && g.npcs.get(F.ids[k]);
      if (n) {
        const f = n.face || 1;
        beam(n.x + f * 0.5, n.y - 0.1, (f > 0 ? 0 : Math.PI) + (n.ang || 0) * f + Math.sin(t * 0.5 + k) * 0.25, 20, 0.34, [238, 234, 218], 0.6, 0.6);
        light(n.x + f * 0.5, n.y, 9, [236, 232, 214], 0.45);
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + 0.3,
        r = 46 + ((i * 37) % 30),
        fx = F.at.x + Math.cos(a) * r,
        fy = F.at.y + Math.sin(a) * r * 0.45 - 4,
        fl = 0.55 + 0.45 * Math.sin(t * (0.6 + i * 0.13) + i * 2.1),
        shot = (t * 0.31 + i * 0.37) % 1 < 0.03 ? 1 : 0;
      light(
        fx + Math.sin(t * 0.3 + i) * 2,
        fy + Math.cos(t * 0.24 + i * 1.7) * 1.5,
        4.5 + shot * 5,
        shot ? [240, 240, 255] : WARM,
        0.5 * fl + shot * 0.4
      );
    }
  }
  // (10.0.2, owner) Margaret's hut: the pod in its cradle, modelled and baked (js/hut.js), down on its bad leg until the timber is under it
  {
    const h = PL.hut;
    if (inView(h.x, h.y, 34)) drawHut(R, ctx, g, S, Sy, ppm, t, h.x, st);
  }
  // the outer buoy's pot, and the timber and a shell in the kelp
  const thing = (kind, px, py, rot = 0) => {
    const im = sea(R, propArt(kind), py),
      k = m / PROP.PPM;
    ctx.save();
    ctx.translate(X(px), Y(py));
    ctx.rotate(rot);
    ctx.drawImage(im, (-im.width * k) / 2, -im.height * k, im.width * k, im.height * k);
    ctx.restore();
  }; // (8.2.2) a painted small thing with its foot at a point
  {
    const b = PL.buoy;
    if (inView(b.x, b.y, 20) && (st.taken || {}).o_500 !== undefined) {
      const fy = W.floorAt(b.x),
        pi = sea(R, potArt(), fy),
        k = m / ART_PPM,
        sw = Math.sin(t * 0.9) * 0.12;
      // the pot she set, its line up to a float that leans in the swell
      ctx.drawImage(pi, X(b.x - POT.w / 2), Y(fy - POT.h + 0.04), pi.width * k, pi.height * k);
      ctx.strokeStyle = '#8a7c5a';
      ctx.lineWidth = Math.max(1, m * 0.02);
      ctx.beginPath();
      ctx.moveTo(X(b.x), Y(fy - POT.h + 0.06));
      ctx.quadraticCurveTo(X(b.x + sw * 0.3), Y(fy - 1.6), X(b.x + sw), Y(fy - 2.6));
      ctx.stroke();
      thing('float', b.x + sw, fy - 2.56, sw * 0.5);
    }
  }
  {
    const k = PL.kelp;
    if (inView(k.x, k.y, 20)) {
      const f0 = W.floorAt(k.x - 1),
        f1 = W.floorAt(k.x + 1);
      thing('timber', k.x, (f0 + f1) / 2 + 0.03, Math.atan2(f1 - f0, 2));
    }
  } // the baulk, lying to the sand's own slope
  // Ossie's barge on the Shoals: a rust-red hull, an awning, a crate, his spanner's nail, the chain down
  {
    const b = PL.barge;
    if (inView(b.x, 0, 60)) {
      const im = ossieBargeArt(),
        k = m / OBARGE.PPM;
      // (8.2.1) Ossie's barge, painted (origins_art.js)
      ctx.drawImage(im, X(b.x - OBARGE.cx), Y(-OBARGE.wl + Math.sin(t * 0.8) * 0.04), im.width * k, im.height * k);
      if (!st.ossieGone && !st.ossieDive) {
        thing('boots', b.x + 3.85, -1.6 + Math.sin(t * 0.8) * 0.04);
      } // his boots, up on the crate
      if (st.taken && st.taken.o_thursday !== undefined) {
        ctx.strokeStyle = '#b8b8b0';
        ctx.lineWidth = Math.max(1, m * 0.06);
        ctx.beginPath();
        ctx.moveTo(X(b.x + 0.62), Y(-2.9));
        ctx.lineTo(X(b.x + 0.62), Y(-2.3));
        ctx.stroke();
      }
      if (st.taken && st.taken.o_thu2 && !st.ossSaid) thing('log', b.x - 3.4, -0.94 + Math.sin(t * 0.8) * 0.04); // her log on the deck
      {
        const cx0 = X(b.x - 7),
          yb = Math.min(W.floorAt(b.x - 7), 140),
          y0 = Math.max(1.25, -Sy(0) / m - 1),
          y1 = Math.min(yb, y0 + 40); // (8.2.1) the anchor chain: links, face-on and edge-on by turns, rusted
        for (let i = Math.floor(y0 / 0.2); i * 0.2 < y1; i++) {
          const cy = Y(i * 0.2 + 0.1);
          if (i % 2) {
            ctx.strokeStyle = '#2c2420';
            ctx.lineWidth = Math.max(1, m * 0.045);
            ctx.beginPath();
            ctx.ellipse(cx0, cy, m * 0.06, m * 0.13, 0, 0, TAU);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(150,92,56,0.55)';
            ctx.lineWidth = Math.max(0.6, m * 0.015);
            ctx.beginPath();
            ctx.ellipse(cx0 - m * 0.01, cy, m * 0.06, m * 0.13, 0, 2.2, 4.2);
            ctx.stroke();
          } else {
            ctx.fillStyle = '#231c18';
            ctx.fillRect(cx0 - m * 0.024, cy - m * 0.13, m * 0.048, m * 0.26);
            ctx.fillStyle = 'rgba(150,92,56,0.45)';
            ctx.fillRect(cx0 - m * 0.024, cy - m * 0.13, m * 0.014, m * 0.26);
          }
        }
      }
      if (!(st.taken && st.taken.o_thursday !== undefined)) {
        const k = 0.5 + 0.5 * Math.sin(t * 1.4);
        thing('spanner', PL.spanner.x + 0.12, PL.spanner.y + 0.1, 0.5);
        const gx = X(PL.spanner.x + 0.2),
          gy2 = Y(PL.spanner.y - 0.02);
        ctx.strokeStyle = `rgba(236,236,220,${(0.75 * Math.pow(k, 3)).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.8, m * 0.012);
        ctx.beginPath();
        ctx.moveTo(gx - m * 0.1, gy2);
        ctx.lineTo(gx + m * 0.1, gy2);
        ctx.moveTo(gx, gy2 - m * 0.14);
        ctx.lineTo(gx, gy2 + m * 0.14);
        ctx.stroke(); /* a glint off the steel now and then: two thin crossed slivers */
      }
    }
    if (g.logFall) {
      ctx.save();
      ctx.translate(X(g.logFall.x), Y(g.logFall.y));
      ctx.rotate(g.logFall.t * 2.2);
      {
        const im = sea(R, propArt('log'), g.logFall.y),
          k2 = m / PROP.PPM;
        ctx.drawImage(im, (-im.width * k2) / 2, (-im.height * k2) / 2, im.width * k2, im.height * k2);
      }
      ctx.restore();
    }
  }
  // the Station's landing, the marker on the lip, the lamp on the slope, the recorder's ledge, the crab's helmet
  {
    const l = PL.landing;
    if (inView(l.x, l.y, 30)) drawLanding(R, ctx, X, Y, m, t, l, !!st.finnGone, sea);
  } /* (10.0.6, owner) the landing: the bell in its frame, the stage under it, modelled and baked (js/landing.js; it was a painting in code, origins_art.js bellArt) */
  // (8.2.2) the small things left on the floor, painted (origins_art.js propArt): each stood with its foot on the sea floor where it is
  const prop = (kind, q, rot = 0, on = 'steel') => {
    const im = sea(R, propArt(kind), q.y),
      k = m / PROP.PPM,
      sh = q.shelf;
    let fy = W.floorAt(q.x);
    if (sh) {
      const pic = sea(R, shelfArt(on), sh.y),
        k2 = m / ART_PPM;
      fy = sh.y - 0.15;
      ctx.save();
      ctx.translate(X(sh.x + sh.side * 0.25), Y(fy));
      ctx.scale(-sh.side, 1);
      ctx.drawImage(pic, -SHELF.root * m, -SHELF.top * m, pic.width * k2, pic.height * k2);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(X(q.x), Y(fy) + m * 0.03);
    ctx.rotate(rot);
    ctx.drawImage(im, (-im.width * k) / 2, -im.height * k, im.width * k, im.height * k);
    ctx.restore();
    return [q.x, fy];
  };
  {
    const q = PL.slope300;
    if (!(st.taken && st.taken.o_favour !== undefined) && inView(q.x, q.y, 20)) {
      const [sx, fy] = prop('lamp', q),
        gl = ctx.createRadialGradient(X(sx), Y(fy - 0.5), 1, X(sx), Y(fy - 0.5), m * 1.5);
      gl.addColorStop(0, 'rgba(240,226,180,0.5)');
      gl.addColorStop(1, 'rgba(240,226,180,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(X(sx) - m * 1.5, Y(fy - 0.5) - m * 1.5, m * 3, m * 3);
    }
  }
  {
    const q = PL.ledge700;
    if (!(st.taken && st.taken.o_feed !== undefined) && inView(q.x, q.y, 20)) {
      const [sx, fy] = prop('recorder', q),
        k = 0.5 + 0.5 * Math.sin(t * 2.2),
        lx = X(sx + 0.13),
        ly = Y(fy - 0.7),
        gl = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, m * 0.5);
      gl.addColorStop(0, `rgba(226,60,40,${(0.2 + 0.5 * k).toFixed(2)})`);
      gl.addColorStop(1, 'rgba(226,60,40,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(lx - m * 0.5, ly - m * 0.5, m, m);
    }
  }
  {
    const q = PL.lip1000;
    if (inView(q.x, q.y, 20)) {
      const [sx, fy] = prop('marker', q, 0.04, 'rock');
      if (st.markerOn && !st.finnGone) {
        const k = Math.pow(0.5 + 0.5 * Math.sin(t * 3), 2),
          lx = X(sx + 0.05),
          ly = Y(fy - 2.82),
          gl = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, m * 1.1);
        gl.addColorStop(0, `rgba(236,70,46,${(0.25 + 0.65 * k).toFixed(2)})`);
        gl.addColorStop(0.2, `rgba(220,50,36,${(0.3 * k).toFixed(2)})`);
        gl.addColorStop(1, 'rgba(210,50,36,0)');
        ctx.fillStyle = gl;
        ctx.fillRect(lx - m * 1.1, ly - m * 1.1, m * 2.2, m * 2.2);
      }
    }
  }
  {
    const q = PL['@crab'];
    if (inView(q.x, q.y, 14) && !st.crabGave) {
      /* (8.6.1) there until it has given its house away */ const cyc = t % 11,
        dir = Math.floor(t / 11) % 2 ? 1 : -1,
        mvT = Math.min(1, cyc / 2.6),
        ease = mvT * mvT * (3 - 2 * mvT),
        going = cyc < 2.6 ? Math.sin(mvT * Math.PI) : 0,
        off = -dir * 0.11 + dir * 0.22 * ease;
      // (8.3.8, owner: nobody just sits) it is a hermit's house: every so often the crab lifts it a finger's width and walks it a hand along the
      // ledge, three legs out under the rim on the going side, the helmet rocking; then sets it down. When the diver comes at it fast it pulls its
      // eyes in, and looks out again slowly.
      const C = g.crabShy || (g.crabShy = { v: 0, t }),
        cdt = Math.min(0.05, Math.max(0, t - C.t)),
        cd = Math.hypot(g.earl.x - q.x, g.earl.y - q.y),
        csp = Math.hypot(g.earl.vx || 0, g.earl.vy || 0);
      C.t = t;
      if (cd < 4.5 && csp > 1.5) C.v = 1;
      else C.v = Math.max(0, C.v - cdt * 0.35);
      if (going > 0.05) {
        const lx0 = q.x + off + dir * 0.16,
          ly0 = q.shelf ? q.shelf.y - 0.15 : W.floorAt(q.x);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < 3; i++) {
          const ph = Math.sin(t * 9 + i * 2.1),
            kx = lx0 + dir * (0.05 + i * 0.045),
            fx = kx + dir * (0.07 + 0.035 * ph),
            ky = ly0 - 0.09 - 0.02 * Math.max(0, ph);
          ctx.strokeStyle = '#6e2e1c';
          ctx.lineWidth = Math.max(1, m * 0.022);
          ctx.beginPath();
          ctx.moveTo(X(lx0 - dir * 0.04), Y(ly0 - 0.07));
          ctx.lineTo(X(kx), Y(ky));
          ctx.lineTo(X(fx), Y(ly0 - 0.005 - 0.03 * Math.max(0, -ph)));
          ctx.stroke();
        }
      }
      // the crab's helmet; the crab looks out of its faceplate: two eyes on stalks that rise and sink, a claw's tip on the rim
      const [hx, hy] = prop('helm', { ...q, x: q.x + off, y: q.y }, Math.sin(t * 9) * 0.045 * going, 'rock');
      const up = (0.5 + 0.5 * Math.sin(t * 0.8)) * (1 - C.v) - 0.9 * C.v,
        ex = X(hx + 0.12),
        ey = Y(hy) - m * (0.42 + 0.012 * going);
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.strokeStyle = '#7a3420';
        ctx.lineWidth = Math.max(1, m * 0.03);
        ctx.beginPath();
        ctx.moveTo(ex + s * m * 0.05, ey + m * 0.06);
        ctx.lineTo(ex + s * m * 0.08, ey - m * (0.04 + 0.07 * up));
        ctx.stroke();
        ctx.fillStyle = '#0a0a08';
        ctx.beginPath();
        ctx.ellipse(ex + s * m * 0.083, ey - m * (0.06 + 0.07 * up), Math.max(1, m * 0.026), Math.max(1.2, m * 0.034), s * 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(236,230,210,0.7)';
        ctx.fillRect(ex + s * m * 0.083 - 0.5, ey - m * (0.075 + 0.07 * up), 1, 1);
      }
      ctx.fillStyle = '#8a3c24';
      ctx.beginPath();
      ctx.moveTo(ex + m * 0.16, ey + m * 0.2);
      ctx.quadraticCurveTo(ex + m * 0.3, ey + m * 0.1, ex + m * 0.26, ey + m * 0.24);
      ctx.quadraticCurveTo(ex + m * 0.22, ey + m * 0.2, ex + m * 0.16, ey + m * 0.2);
      ctx.fill();
    }
  }
  // (10.0.6, owner) the Academy, modelled and baked (js/academy.js): here its far layer (the rooms, the far ribs, the deck, the legs);
  // its near layer (the glass, the near ribs, the trunk) is laid over the students below, so they are inside it. Dave's note is baked onto the ruin's
  // hatch.
  const acadSea = (im, d) => sea(R, im, d),
    acadOn = inView(PL.academy.x, PL.academy.y, 50);
  if (acadOn) drawAcademy(R, ctx, g, S, Sy, ppm, t, PL.academy, !!st.ruins, acadSea, false);
  {
    const q = PL.feeding;
    if (inView(q.x, q.y, 24)) {
      for (let i = 0; i < 16; i++) {
        const h1 = Math.sin(i * 127.1) * 43758.5453,
          u = h1 - Math.floor(h1),
          h2 = Math.sin(i * 311.7) * 43758.5453,
          v = h2 - Math.floor(h2),
          fall = (t * (0.12 + v * 0.1) + u * 7) % 7,
          px = X(q.x - 4 + u * 9 + Math.sin(t * 0.5 + i) * 0.25),
          py = Y(q.y - 4 + fall),
          a = t * (0.4 + v) + i,
          L = m * (0.05 + v * 0.07),
          al = Math.sin((Math.PI * fall) / 7) * (0.25 + 0.3 * Math.abs(Math.sin(a * 1.3)));
        ctx.fillStyle = `rgba(214,208,186,${al.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(a) * L, py - Math.sin(a) * L);
        ctx.quadraticCurveTo(px + Math.sin(a) * L * 0.22, py - Math.cos(a) * L * 0.22, px + Math.cos(a) * L, py + Math.sin(a) * L);
        ctx.quadraticCurveTo(px - Math.sin(a) * L * 0.22, py + Math.cos(a) * L * 0.22, px - Math.cos(a) * L, py - Math.sin(a) * L);
        ctx.fill();
      } /* (8.2.2) what is left of what was eaten here: scales and scraps sinking, each a thin sliver turning as it falls (the ground is a wall: nothing lies on it) */
    }
  }
  // the cage under the Station, and the Station's submarine
  // (10.0.6, owner) the cage, modelled and baked (js/cage.js; it was a painting in code, origins_art.js cageArt), on its chain: its near face
  // (posts, rails, bars, the door) is drawn after the divers, so whoever is in it is behind bars
  const cageAt = (front) => {
    const c = PL.cage,
      fall = st.cageFall || 0,
      pc = cagePic(front);
    if (!(pc && inView(c.x, c.y + fall, 30) && (st.cageT || (st.sold && st.askHow === 'kade')))) return;
    const im = sea(R, pc, c.y),
      k = m / CAGE_PPM,
      ox = X(c.x - CAGE.cx),
      oy = Y(c.y + fall - CAGE.top - CAGE.bh / 2);
    if (!front && !fall && chainPic()) {
      const ch = sea(R, chainPic(), c.y),
        cw = CAGE.chain.w * m,
        chh = CAGE.chain.h * m;
      for (let yy = oy + CAGE.ring * m - chh; yy > -chh; yy -= chh) ctx.drawImage(ch, X(c.x) - cw / 2, yy, cw, chh + 0.5);
    } /* the chain it hangs on: one baked length laid end to end up out of sight */
    ctx.drawImage(im, ox, oy, im.width * k, im.height * k);
  };
  cageAt(false);
  // (8.9.5, owner: "attached to a weight in the cage") the prisoner's weight on the cage's floor and the chain from its
  // eye to the iron on his ankle: links that hang in a sag while there is slack and pull straight when he strains
  const CL = PRISON,
    wAt = () => [PL.cage.x + CL.wx, PL.cage.y + CAGE.floor];
  if (st.inCage && !st.caged) {
    const [wx, wy] = wAt(),
      im = sea(R, propArt('ball'), wy),
      k = m / PROP.PPM;
    ctx.drawImage(im, X(wx) - (im.width * k) / 2, Y(wy) - im.height * k, im.width * k, im.height * k);
  }
  const prisonChain = () => {
    const A0 = R.ankleAt;
    if (!A0) return;
    const [wx, wy] = wAt(),
      M = ctx.getTransform(),
      p0 = new DOMPoint(X(wx + BALL_EYE[0]), Y(wy + BALL_EYE[1])).matrixTransform(M),
      sc = Math.hypot(M.a, M.b),
      len = CL.len * m * sc,
      dx = A0[0] - p0.x,
      dy = A0[1] - p0.y,
      d = Math.hypot(dx, dy),
      slack = Math.max(0, len - d),
      sag = Math.sqrt(slack * (slack + 2 * d)) * 0.42;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cxm = (p0.x + A0[0]) / 2,
      cym = (p0.y + A0[1]) / 2 + sag,
      s = Math.max(1.5, m * sc * 0.034),
      n = Math.max(6, Math.round(len / (s * 1.55)));
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        px = (1 - f) * (1 - f) * p0.x + 2 * f * (1 - f) * cxm + f * f * A0[0],
        py = (1 - f) * (1 - f) * p0.y + 2 * f * (1 - f) * cym + f * f * A0[1],
        f2 = Math.min(1, f + 0.02),
        tx = 2 * (1 - f2) * (cxm - p0.x) + 2 * f2 * (A0[0] - cxm),
        ty = 2 * (1 - f2) * (cym - p0.y) + 2 * f2 * (A0[1] - cym),
        an = Math.atan2(ty, tx);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(an);
      ctx.strokeStyle = '#0a0d0d';
      ctx.lineWidth = s * 0.5;
      ctx.beginPath();
      if (i % 2) {
        ctx.moveTo(-s * 0.85, 0);
        ctx.lineTo(s * 0.85, 0);
      } else ctx.ellipse(0, 0, s, s * 0.56, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#737a72';
      ctx.lineWidth = s * 0.22;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };
  // (8.6.0) the flood hung on the cage's chain, 3 m over it: the rig (10.0.6: modelled and baked, js/cage.js floodPic), then each lamp's glare and
  // the lit water under it
  if ((st.cageT || (st.sold && st.askHow === 'kade')) && !st.cageFall && inView(PL.cage.x, PL.cage.y - 6, 30)) {
    const c = PL.cage,
      fp = floodPic(),
      k = m / CAGE_PPM,
      fy = c.y - CAGE.top - CAGE.bh / 2 - FLOOD.up,
      ox = X(c.x - FLOOD.cx),
      oy = Y(fy - FLOOD.cy);
    if (fp) {
      const im = sea(R, fp, c.y);
      ctx.drawImage(im, ox, oy, im.width * k, im.height * k);
    }
    /* (10.0.6, owner) the flood's truss and lamp heads, modelled and baked (js/cage.js) */ ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lx, ly] of FLOOD.lamps) {
      const px = ox + lx * m,
        py = oy + (ly + 0.08) * m,
        gl = ctx.createRadialGradient(px, py, 0, px, py, m * 0.9);
      gl.addColorStop(0, 'rgba(255,255,246,0.95)');
      gl.addColorStop(0.16, 'rgba(236,244,240,0.5)');
      gl.addColorStop(1, 'rgba(210,228,232,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(px - m, py - m, m * 2, m * 2);
    }
    ctx.restore();
  } /* (8.7.0) only each lens's glare is drawn here; the beams are in the light map (drawn as fans on the picture, their layers showed) */
  // (8.6.1) the Old One's cave: the hanging rock, the things off the dead on their cords, and behind them, deep in, the
  // one sharp point of its lure. The Old One itself stays unseen here.
  {
    const c = PL.cave;
    if (inView(c.x, c.y - 2, 22)) {
      const im = sea(R, hoardArt(), c.y),
        k = m / ART_PPM,
        top = c.y - 6.0,
        ox = c.x - 4.0;
      {
        const lx = c.x - 6.2 + Math.sin(t * 0.21) * 0.5,
          ly = c.y + 0.6 + Math.sin(t * 0.33) * 0.3,
          fl = 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.3) * Math.sin(t * 0.47));
        light(lx, ly, 7, [150, 196, 226], 0.5 * fl);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(208,232,255,${(0.9 * fl).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(X(lx), Y(ly), Math.max(1.1, m * 0.035), 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(190,220,250,${(0.5 * fl).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.6, m * 0.012);
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + 0.4,
            r1 = m * (0.08 + 0.06 * fl);
          ctx.beginPath();
          ctx.moveTo(X(lx), Y(ly));
          ctx.lineTo(X(lx) + Math.cos(a) * r1, Y(ly) + Math.sin(a) * r1);
          ctx.stroke();
        }
        ctx.restore();
      } /* the lure: a pinprick with four short rays, dark most of the time */
      ctx.drawImage(im, X(ox), Y(top), im.width * k, im.height * k);
      light(c.x + 1, c.y - 1.2, 15, COOL, 0.8);
      light(c.x + 1, c.y - 0.5, 6, [214, 230, 226], 0.5);
      const HANG = [
        [0, 'helm', 1.5, 1],
        [1, 'boots', 0.9, 1],
        [2, 'lamp', 2.4, 1],
        [3, 'helm', 0.8, 0.9],
        [4, 'float', 1.9, 1],
        [5, 'log', 0.7, 1],
        [6, 'helm', 2.2, 1.06],
        [7, 'spanner', 1.3, 1.2],
        [8, 'recorder', 2.0, 1],
        [2, 'spanner', 1.0, 1],
        [5, 'boots', 2.6, 0.9]
      ];
      for (const [ti, kind, len, sc] of HANG) {
        const [tx, ty] = HOARD.tips[ti],
          wx = ox + tx - 0.07,
          wy = top + ty,
          sw = Math.sin(t * 0.5 + ti * 1.7 + len) * 0.05,
          pim = sea(R, propArt(kind), c.y),
          pk = (m / PROP.PPM) * sc;
        ctx.save();
        ctx.translate(X(wx), Y(wy));
        ctx.rotate(sw);
        ctx.strokeStyle = 'rgba(26,22,16,0.95)';
        ctx.lineWidth = Math.max(1, m * 0.018);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, len * m);
        ctx.stroke();
        ctx.drawImage(pim, (-pim.width * pk) / 2, len * m - pim.height * pk * 0.08, pim.width * pk, pim.height * pk);
        if (kind === 'helm') {
          /* (9.23.0, a mystery) a name scratched into each helmet by its owner; one of them is his */ const nm =
            ti === 6 ? (g.profile && g.profile.name) || 'Earl' : ti === 0 ? 'T. Varga' : 'Ines';
          ctx.font = `600 ${Math.max(5, m * 0.075) | 0}px "Alegreya SC", serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ny = len * m + pim.height * pk * 0.52;
          ctx.fillStyle = 'rgba(10,10,8,0.55)';
          ctx.fillText(nm, 0.6, ny + 0.8);
          ctx.fillStyle = 'rgba(200,196,180,0.42)';
          ctx.fillText(nm, 0, ny);
        }
        ctx.restore();
      }
    }
  }
  // the old buoy at the surface, over the cage's water; the stone on its line under it until he has it
  {
    const B = PL.oldbuoy;
    if (inView(B.x, 2, 26)) {
      /* (10.9.0) the old buoy is the baked can buoy too, her paint long gone (tools/bake_buoy.py, assets/buoy/old.webp); the flat painted one stands in until the picture is in */ const oi =
          oldBuoyPic(),
        lean = 0.1 + Math.sin(t * 0.8) * 0.05,
        bob = Math.sin(t * 1.1) * 0.06;
      ctx.save();
      ctx.translate(X(B.x), Y(bob));
      ctx.rotate(lean);
      if (oi) {
        const q = 0.82,
          rgy = (BUOY.ring[1] - BUOY.wl) * q * m;
        ctx.strokeStyle = 'rgba(30,32,28,0.9)';
        ctx.lineWidth = Math.max(1, m * 0.03);
        ctx.beginPath();
        ctx.moveTo(0, rgy);
        ctx.lineTo(-Math.sin(lean) * 5.2 * m, 5.4 * m);
        ctx.stroke();
        ctx.drawImage(oi, -BUOY.cx * q * m, -BUOY.wl * q * m, BUOY.w * q * m, BUOY.h * q * m);
      } else {
        const im = oldBuoyArt(),
          k = m / ART_PPM;
        ctx.drawImage(im, -OLDBUOY.cx * m, -OLDBUOY.wl * m, im.width * k, im.height * k);
      }
      ctx.restore();
      if (st.buoyTold && !st.stone && !st.robbed && !st.caged) {
        const sp = stoneArt(),
          ks = m / 300,
          sw = Math.sin(t * 0.9) * 0.05;
        ctx.save();
        ctx.translate(X(B.x), Y(5.4 + bob));
        ctx.rotate(sw);
        ctx.drawImage(sp, -0.18 * m, 0, sp.width * ks, sp.height * ks);
        ctx.restore();
        light(B.x, 5.75, 1.6, [236, 232, 214], 0.35);
      }
    }
  }
  // Kade's fleet at the surface: his own boat first with him climbing out onto its hull (drawn before it, so its sail hides him until he is up), the
  // others behind and below
  if (g.fleet) {
    const F = g.fleet,
      subIm = sub7Art(),
      k = m / SUB7.PPM,
      bx = F.y0 ? F.x : PL.oldbuoy.x;
    F.subs.forEach(([dx, dy, sc, face], i) => {
      const sxw = bx + dx * F.k,
        syw =
          (F.y0 || 0) +
          dy +
          Math.sin(t * 0.7 + i) *
            0.05; /* (10.0.0) the fleet can hang anywhere (F.y0: the blockade's depth), each boat's lamps lit and seen through the water */
      if (F.y0) {
        beam(
          sxw + face * 3.2 * sc,
          syw + 0.3,
          (face > 0 ? 0 : Math.PI) + face * 0.16 + Math.sin(t * 0.21 + i * 1.7) * 0.05,
          30,
          0.24,
          [226, 234, 246],
          0.5,
          0.6
        );
        light(sxw + face * 2.6 * sc, syw, 7, [226, 234, 246], 0.5);
        light(sxw - face * 1.5 * sc, syw - 0.9 * sc, 3.2, [236, 90, 64], 0.3);
      }
      if (!inView(sxw, syw, 20)) return;
      if (i === 0 && F.kadeUp)
        person(
          R,
          g,
          ctx,
          S,
          Sy,
          ppm,
          t,
          {
            id: 'kadeTop',
            kind: 'kade',
            dry: true,
            x: sxw - 1.3,
            y: syw - 1.42 - 0.86 + (1 - F.kadeUp) * (1 - F.kadeUp) * 1.8,
            face: -1,
            walkK: 0,
            step: 0,
            waveT: 0
          },
          amb
        ); /* he comes up out of the hatch and stands forward of the sail */
      const kd = ['sub7', 'cyl', 'bubble', 'wing', 'research', 'explorer', 'cyl'][
          i
        ] /* (8.9.2, owner) six different boats, from his sheet; (10.0.0) a seventh at the blockade */,
        D = kd === 'sub7' ? SUB7 : FLEET[kd],
        im0 = kd === 'sub7' ? (face < 0 ? sub7Art(true) : subIm) : fleetArt(kd),
        im2 = F.y0
          ? sea(R, im0, syw)
          : im0; /* (8.9.0, owner) boats of different makes: his own No. 7, then two cylinders, two bubble boats and the winged one */
      ctx.save();
      ctx.translate(X(sxw), Y(syw));
      ctx.scale(face < 0 ? -sc : sc, sc);
      ctx.drawImage(im2, -D.cx * m, -D.cy * m, im2.width * k, im2.height * k);
      ctx.restore();
    });
  }
  for (const s of [
    g.subAmb,
    st.cageT && !st.cageDropped && !st.kadeLeft
      ? { x: PL.cage.x + 9.5, y: PL.cage.y + 1, flip: true } /* east of the cage, in open water (the wall is to the west), its bow to the cage */
      : null
  ])
    if (s && inView(s.x, s.y, 30)) {
      const im = sea(R, sub7Art(!!s.flip), s.y),
        k = m / SUB7.PPM,
        bob = Math.sin(t * 0.7 + s.x) * 0.05;
      ctx.save();
      ctx.translate(X(s.x), Y(s.y + bob));
      if (s.flip) ctx.scale(-1, 1);
      ctx.drawImage(im, -SUB7.cx * m, -SUB7.cy * m, im.width * k, im.height * k);
      ctx.restore();
    } // (8.2.2) the Station's sub No. 7, painted
  // (9.12.2, owner) the watcher: a small two-seater slipping away from behind Margaret's hut into the dark, its lamp off
  if (g.watcher) {
    const Wt = g.watcher,
      dt = g.time - Wt.t0,
      sx = Wt.x + dt * dt * 0.3 + dt * 0.6,
      sy = Wt.y - dt * 0.2,
      D = FLEET.wing,
      im = sea(R, fleetArt('wing'), sy),
      k = m / FLEET.PPM,
      a = 0.8 * Math.min(1, dt * 2) * Math.max(0, 1 - Math.max(0, dt - 3.8) / 2.2); /* a dark shape further back, fading as it goes */
    if (a > 0 && inView(sx, sy, 20)) {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(X(sx), Y(sy + Math.sin(t * 0.9) * 0.05));
      ctx.scale(0.42, 0.42);
      ctx.drawImage(im, -D.cx * m, -D.cy * m, im.width * k, im.height * k);
      ctx.restore();
    }
  }
  // the village and the Listeners' tents, on the island
  // (8.2.2) the village and the Listener's tent on the island, painted (origins_art.js villageArt, tentArt); the aerial is a wire from the tent's
  // pole to the low hut's roof
  if (inView(ISLE.top0 + 3, -3, 40)) {
    const k = m / ART_PPM,
      gy = Y(W.floorAt(JUNE_X)),
      im = villageArt(),
      vx = X(JUNE_X - VILLAGE.cx - 0.25),
      vy = gy - VILLAGE.ground * m + m * 0.05,
      tn = tentArt(),
      ty = Y(W.floorAt(TENT_X)) + m * 0.04,
      tx = X(TENT_X - TENT.cx);
    // (8.3.7, owner: "one of them looks like it's protruding from the beach") the pictures are cut off at the real sand, so
    // posts and steps go into it wherever the dune slopes; then drift lies against their feet and their shade on the sand
    const x0w = JUNE_X - VILLAGE.cx - 0.6,
      x1w = TENT_X - TENT.cx + TENT.w + 0.4;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(x0w), -10);
    for (let wx = x0w; wx <= x1w + 0.01; wx += 0.1) ctx.lineTo(X(wx), Y(W.floorAt(wx) - 0.012));
    ctx.lineTo(X(x1w), -10);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(im, vx, vy, im.width * k, im.height * k);
    ctx.strokeStyle = 'rgba(26,24,20,0.85)';
    ctx.lineWidth = Math.max(1, m * 0.012);
    ctx.beginPath();
    ctx.moveTo(tx + TENT.peak[0] * m, ty - (TENT.h - TENT.peak[1] + 0.2) * m);
    ctx.quadraticCurveTo(
      (tx + TENT.peak[0] * m + vx + VILLAGE.ridge3[0] * m) / 2,
      ty - (TENT.h - 0.6) * m,
      vx + VILLAGE.ridge3[0] * m,
      vy + VILLAGE.ridge3[1] * m
    );
    ctx.stroke();
    ctx.drawImage(tn, tx, ty - TENT.h * m, tn.width * k, tn.height * k);
    ctx.restore();
    {
      const sand = ctx.createLinearGradient(0, Y(-1.7), 0, Y(0) + m * 0.3);
      sand.addColorStop(0, '#d6c49a');
      sand.addColorStop(0.7, '#c8b286');
      sand.addColorStop(0.88, '#a8916a');
      sand.addColorStop(1, '#8a7656'); /* the dry sand's own colours (render.js) */
      for (const [a, b, al] of [
        [0.42, 2.67, 0.2],
        [3.42, 5.92, 0.22],
        [6.3, 8.4, 0.18]
      ]) {
        const xa = JUNE_X - VILLAGE.cx - 0.25 + a,
          xb = JUNE_X - VILLAGE.cx - 0.25 + b;
        ctx.fillStyle = `rgba(30,24,14,${al})`;
        ctx.beginPath();
        ctx.moveTo(X(xa - 0.1), Y(W.floorAt(xa - 0.1)));
        for (let wx = xa; wx <= xb + 0.2; wx += 0.2) ctx.lineTo(X(wx), Y(W.floorAt(wx) - 0.01));
        for (let wx = xb + 0.2; wx >= xa - 0.1; wx -= 0.2)
          ctx.lineTo(X(wx), Y(W.floorAt(wx) + 0.05 + 0.09 * Math.sin(((wx - xa + 0.1) / (xb - xa + 0.3)) * Math.PI)));
        ctx.closePath();
        ctx.fill();
      } /* each hut's shade lying on the sand under it */
      let sd = 77;
      const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const wx = x0w + 0.8 + rr() * (x1w - x0w - 1.2),
          wd = 0.16 + rr() * 0.34,
          hh = 0.025 + rr() * 0.05,
          fy = W.floorAt(wx),
          sl = (W.floorAt(wx + 0.2) - W.floorAt(wx - 0.2)) / 0.4;
        ctx.save();
        ctx.translate(X(wx), Y(fy + 0.012));
        ctx.rotate(Math.atan(sl));
        ctx.fillStyle = sand;
        ctx.beginPath();
        ctx.moveTo(-wd * m, 0);
        ctx.bezierCurveTo(-wd * 0.5 * m, -hh * 0.4 * m, -wd * 0.2 * m, -hh * m, wd * 0.1 * m, -hh * m);
        ctx.bezierCurveTo(wd * 0.5 * m, -hh * m, wd * 0.7 * m, -hh * 0.3 * m, wd * m, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(96,78,48,0.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(244,234,204,0.22)';
        ctx.lineWidth = Math.max(0.6, m * 0.008);
        ctx.beginPath();
        ctx.moveTo(-wd * 0.6 * m, -hh * 0.5 * m);
        ctx.quadraticCurveTo(-wd * 0.1 * m, -hh * 1.04 * m, wd * 0.4 * m, -hh * 0.86 * m);
        ctx.stroke();
        ctx.restore();
      }
    } /* sand drifted up against posts, steps and cloth: low, lopsided, a lit edge on top */
  }
  // (8.3.3) Finn's umbilical, behind him: from the bell's side to his back, sagging
  // (8.3.7, owner: "not attached to him... doesn't move like a real rope. It should be wiggly") the hose is a chain of twenty
  // short lengths pinned to the bell and to the fitting on his cylinder's top: it hangs with slack, the swell works along
  // it, it trails and whips a little after him when he moves, and settles. Drawn behind him; its fitting over him.
  {
    const n = g.npcs && g.npcs.get('finn'),
      home = PL['@finn'];
    if (n && home && n.hold && !n.dry && inView(n.x, n.y, 16)) {
      const f = n.face || 1,
        bx = PL.landing.x - BELL.cx + BELL.hose[0] + Math.sin(t * 0.45) * 0.05,
        by = PL.landing.y + 1.1 - BELL.stage + BELL.hose[1] /* (10.0.6) the fitting on the bell's gas panel (js/landing.js), swaying with it */,
        up = n.go ? 0 : 1,
        hx = n.x - f * (up ? 0.3 : 0.12),
        hy = n.y - (up ? 0.42 : 0.3) /* the cylinder's top: behind him when he stands in the water, over his back when he swims */,
        N = 20,
        seg = 3.6 / N;
      let H = n.hose;
      if (!H || H.length !== N + 1 || Math.hypot(H[N].x - hx, H[N].y - hy) > 3) {
        H = n.hose = [];
        for (let i = 0; i <= N; i++) {
          const k = i / N;
          H.push({ x: bx + (hx - bx) * k, y: by + (hy - by) * k + Math.sin(k * Math.PI) * 1.1, px: 0, py: 0 });
          H[i].px = H[i].x;
          H[i].py = H[i].y;
        }
        n.hoseT = t;
      }
      const dt = Math.min(0.034, Math.max(0, t - (n.hoseT || t)));
      n.hoseT = t;
      if (dt > 0) {
        for (let i = 1; i < N; i++) {
          const q = H[i],
            vx = (q.x - q.px) * 0.94,
            vy = (q.y - q.py) * 0.94;
          q.px = q.x;
          q.py = q.y;
          q.x += vx + (0.22 * Math.sin(t * 0.8 + i * 0.55) + 0.1 * Math.sin(t * 2.1 - i * 0.9)) * dt * dt;
          q.y += vy + (0.3 + 0.16 * Math.sin(t * 1.1 + i * 0.7)) * dt * dt;
        } /* a little heavier than the water, the swell along it */
        for (let it = 0; it < 8; it++) {
          H[0].x = bx;
          H[0].y = by;
          H[N].x = hx;
          H[N].y = hy;
          for (let i = 0; i < N; i++) {
            const a = H[i],
              b = H[i + 1],
              dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 1e-6,
              df = ((d - seg) / d) * 0.5,
              wa = i === 0 ? 0 : 1,
              wb = i === N - 1 ? 0 : 1,
              ws = wa + wb || 1;
            a.x += (dx * df * 2 * wa) / ws;
            a.y += (dy * df * 2 * wa) / ws;
            b.x -= (dx * df * 2 * wb) / ws;
            b.y -= (dy * df * 2 * wb) / ws;
          }
          for (let i = 0; i < N - 1; i++) {
            const a = H[i],
              b = H[i + 2],
              dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 1e-6,
              lo = seg * 1.82;
            if (d < lo) {
              const df = ((d - lo) / d) * 0.5,
                wa = i === 0 ? 0 : 1,
                wb = i === N - 2 ? 0 : 1;
              a.x += dx * df * wa;
              a.y += dy * df * wa;
              b.x -= dx * df * wb;
              b.y -= dy * df * wb;
            }
          } /* a hose is stiff: it will not fold sharper than a hand's width, so it lies in loops, never kinks */
        }
      }
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const [wd, col, off] of [
        [0.055, 'rgba(12,14,13,0.92)', 0],
        [0.016, 'rgba(126,102,66,0.5)', -0.012]
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(1, wd * m);
        ctx.beginPath();
        ctx.moveTo(X(H[0].x), Y(H[0].y + off));
        for (let i = 1; i < N; i++)
          ctx.quadraticCurveTo(X(H[i].x), Y(H[i].y + off), X((H[i].x + H[i + 1].x) / 2), Y((H[i].y + H[i + 1].y) / 2 + off));
        ctx.lineTo(X(H[N].x), Y(H[N].y + off));
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // (8.7.0) the lanterns: who holds one this frame, how high, and where their hand is
  {
    const LN = (g.lanterns = []);
    if (g.npcs) for (const n of g.npcs.values()) n.lant = null;
    const mk = (g.storyMarks || [])[0],
      goal = g.storyGoal,
      e = g.earl;
    if (mk && goal && !g.fight) {
      const job = mk.k === '!',
        who = goal.who;
      let n = g.npcs && g.npcs.get(who);
      if (n && (n.follow || n.inside)) n = null;
      if (n) {
        const d = Math.hypot(e.x - n.x, e.y - n.y),
          up0 = job && d < 30 && d > 5 ? 1 : 0;
        n.lantK = (n.lantK || 0) + (up0 - (n.lantK || 0)) * 0.06;
        const K = n.lantK,
          sw = K * Math.sin(t * 2.6) * 0.22,
          upA = 2.25 + (0.95 - 2.25) * K + sw,
          foreA = 1.85 + (0.6 - 1.85) * K + sw,
          f = n.face || 1,
          H = (lookFor(n).h || 1) * (n.dry ? 1.2 : 1);
        const dir = n.dry
            ? (a) => [f * Math.sin(a), -Math.cos(a)]
            : (a) => [f * (Math.cos(a) * 0.248 + Math.sin(a) * 0.969), -Math.cos(a) * 0.969 + Math.sin(a) * 0.248],
          u = dir(upA),
          v = dir(foreA),
          sx = n.x + f * 0.06 * H,
          sy =
            n.y -
            0.44 * H; /* the body's own frame turned to the world's: upright in the water it leans a little forward; on a deck it stands straight */
        n.lant = { upA, foreA };
        LN.push({ x: sx + (u[0] * 0.27 + v[0] * 0.22) * H, y: sy + (u[1] * 0.27 + v[1] * 0.22) * H, job, on: 1, sw: -f * sw * 0.8 });
      } else if (who === 'crab') {
        const q = PL['@crab'],
          fy = q.shelf ? q.shelf.y - 0.15 : W.floorAt(q.x);
        LN.push({ x: q.x - 0.62, y: fy - 0.44, job, on: 1 });
      } else if (who === 'kade' && W.station)
        LN.push({ x: W.station.x + 10.2, y: W.station.y - 31.9 - 0.5, job, on: 1, hang: 0.7, sw: Math.sin(t * 0.7) * 0.06 });
    }
  }
  drawBlockade(g, ctx, X, Y, m, t); /* (10.0.6) the line Kade's work party hauls on, behind them */
  if (g.fleet && !g.fleet.blk && g.npcs) {
    const A = g.npcs.get('k7'),
      B =
        g.npcs.get(
          'k8'
        ); /* (10.0.10) the net the two below him carry between them: knotted hemp mesh hanging in a belly, drawn up under him at the end */
    if (A && B && g.fleet.t > 1.4 && Math.abs(A.x - B.x) < 9) {
      const ax = A.x + 0.35,
        ay = A.y - 0.1,
        bx = B.x - 0.35,
        by = B.y - 0.1,
        sag = 0.5 + Math.abs(bx - ax) * 0.16,
        NL = 5,
        NS = 14;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, (g.fleet.t - 1.4) * 0.8) * 0.9;
      const pt = (u, v) => {
        const sw = Math.sin(t * 0.9 + u * 4 + v * 2) * 0.05;
        return [ax + (bx - ax) * u + sw, ay + (by - ay) * u + Math.sin(Math.PI * u) * (sag * (0.25 + v * 0.75)) + v * 0.12 * Math.sin(u * 9 + v)];
      };
      for (const [col, lw, off] of [
        ['#3a352b', 0.05, 0],
        ['#8a8068', 0.022, -0.012]
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw * m;
        ctx.beginPath();
        for (let l = 0; l <= NL; l++)
          for (let k2 = 0; k2 < NS; k2++) {
            const p0 = pt(k2 / NS, l / NL),
              p1 = pt((k2 + 1) / NS, l / NL);
            ctx.moveTo(X(p0[0] + off), Y(p0[1]));
            ctx.lineTo(X(p1[0] + off), Y(p1[1]));
          }
        for (let k2 = 1; k2 < NS; k2++)
          for (let l = 0; l < NL; l++) {
            const u0 = (k2 + (l % 2 ? 0.5 : 0)) / NS,
              p0 = pt(Math.min(1, u0), l / NL),
              p1 = pt(Math.min(1, u0 + 0.5 / NS), (l + 1) / NL);
            ctx.moveTo(X(p0[0] + off), Y(p0[1]));
            ctx.lineTo(X(p1[0] + off), Y(p1[1]));
          }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // the divers
  R.yardFolk =
    null; /* (10.0.2) whoever is on the yard's barge waits until the barge has been drawn (render.js): its deck is seen from above now, and she stands on it, not behind it */
  if (g.npcs)
    for (const n of g.npcs.values())
      if (n.inside && inView(n.x, n.y, 12)) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        person(R, g, ctx, S, Sy, ppm, t, n, amb);
        ctx.restore();
      } /* (10.0.6, owner) whoever is in a dome first: the Academy's near layer goes over them, so they are behind its glass and bars and in front of their room (it was 0.78 of them with nothing over them) */
  if (acadOn) drawAcademy(R, ctx, g, S, Sy, ppm, t, PL.academy, !!st.ruins, acadSea, true);
  if (g.npcs)
    for (const n of g.npcs.values())
      if (!n.inside && inView(n.x, n.y, 12)) {
        if (n.atYard) {
          R.yardFolk = () => person(R, g, ctx, S, Sy, ppm, t, n, amb);
          continue;
        }
        person(R, g, ctx, S, Sy, ppm, t, n, amb);
      }
  {
    const n = g.npcs && g.npcs.get('finn');
    if (n && n.hose && n.hold && !n.dry && inView(n.x, n.y, 12)) {
      const q = n.hose[n.hose.length - 1],
        q2 = n.hose[n.hose.length - 2],
        a = Math.atan2(Y(q2.y) - Y(q.y), X(q2.x) - X(q.x));
      ctx.save();
      ctx.translate(X(q.x), Y(q.y));
      ctx.rotate(a);
      ctx.fillStyle = '#0e100f';
      ctx.fillRect(-0.03 * m, -0.04 * m, 0.13 * m, 0.08 * m);
      ctx.fillStyle = '#5c6660';
      ctx.fillRect(-0.045 * m, -0.05 * m, 0.045 * m, 0.1 * m);
      ctx.fillStyle = 'rgba(214,222,210,0.4)';
      ctx.fillRect(-0.045 * m, -0.05 * m, 0.045 * m, 0.02 * m);
      ctx.restore();
    }
  } /* (8.3.7) the hose's fitting on his cylinder, over him: a steel nut and the hose's cuff, so it is seen to be joined to him */
  if (st.inCage && !st.caged)
    R.cageFront = () => {
      prisonChain();
      cageAt(2);
    }; /* (8.9.4, owner: "the bars should be drawn overtop of the character") with him in it, the near bars wait until he has been drawn (render.js) */
  else cageAt(true);
  // (8.3.3, owner: "a cool tool attached to him... sparks, just when you're welding") Finn's work on the bell's frame: he is on
  // an umbilical from the bell, and at his working spots he burns a rod against the steel. After the owner's three photographs
  // of wet welding: the stinger held close in both hands, one hard white point with a short star, sparks dropping away from it
  // as thin slivers that die within a hand's breadth, the gas streaming straight up, a fat hose trailing back to the bell.
  {
    const n = g.npcs && g.npcs.get('finn'),
      home = PL['@finn'];
    if (n && home && n.hold && !n.dry && inView(n.x, n.y, 14)) {
      const f = n.face || 1,
        bx = PL.landing.x - BELL.cx + BELL.hose[0] + Math.sin(t * 0.45) * 0.05,
        by = PL.landing.y + 1.1 - BELL.stage + BELL.hose[1] /* (10.0.6) the fitting on the bell's gas panel (js/landing.js), swaying with it */,
        hx = n.x - f * 0.22,
        hy = n.y - 0.55;
      ctx.save();
      ctx.lineCap = 'round';
      if (n.work && !n.go && !(n.waveT > 0)) {
        const wx = n.x + f * 0.66,
          wy = n.y - 0.3,
          cyc = (t * 0.42 + 0.3) % 1,
          on = cyc < 0.7 ? 1 : 0,
          fl = on * (0.75 + 0.25 * Math.sin(t * 47) * Math.sin(t * 31)),
          px = X(wx),
          py = Y(wy);
        ctx.strokeStyle = 'rgba(22,22,20,0.95)';
        ctx.lineWidth = Math.max(1, 0.03 * m);
        ctx.beginPath();
        ctx.moveTo(X(wx - f * 0.3), Y(wy + 0.05));
        ctx.lineTo(px, py);
        ctx.stroke(); /* the rod in its holder */
        if (on) {
          light(wx, wy, 3.2, [214, 228, 255], 0.5 * fl);
          ctx.globalCompositeOperation = 'lighter';
          const gl = ctx.createRadialGradient(px, py, 0, px, py, 0.22 * m);
          gl.addColorStop(0, `rgba(235,242,255,${(0.9 * fl).toFixed(2)})`);
          gl.addColorStop(0.25, `rgba(190,210,255,${(0.35 * fl).toFixed(2)})`);
          gl.addColorStop(1, 'rgba(190,210,255,0)');
          ctx.fillStyle = gl;
          ctx.fillRect(px - 0.22 * m, py - 0.22 * m, 0.44 * m, 0.44 * m);
          ctx.strokeStyle = `rgba(245,248,255,${(0.85 * fl).toFixed(2)})`;
          for (let i = 0; i < 6; i++) {
            const a = i * 1.047 + Math.floor(t * 18) * 0.7,
              r1 = (0.05 + 0.09 * ((Math.sin(i * 12.9 + Math.floor(t * 18)) + 1) / 2)) * m;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + Math.cos(a) * r1, py + Math.sin(a) * r1);
            ctx.stroke();
          } /* the short star, changing eighteen times a second */
          for (let i = 0; i < 15; i++) {
            const hot = i % 5 === 0,
              sp = hot ? 1.25 : 1.7,
              ph = (t * sp + i * 0.137) % 1,
              sd = Math.sin(i * 78.2 + Math.floor(t * sp + i * 0.137) * 9.1),
              vx = (sd * 0.5 - f * 0.25) * (hot ? 0.9 : 0.6),
              sx = wx + vx * ph,
              sy = wy + 0.14 * ph + (hot ? 1.0 : 0.7) * ph * ph,
              a2 = (1 - ph) * (1 - ph * 0.6) * (hot ? 1 : 0.85),
              ln = (hot ? 0.24 : 0.14) * (1 - ph * 0.5),
              dy = 0.14 + (hot ? 2.0 : 1.4) * ph;
            ctx.lineCap = 'round';
            ctx.strokeStyle = `rgba(255,${Math.round(196 - 96 * ph)},${Math.round(124 - 94 * ph)},${a2.toFixed(2)})`;
            ctx.lineWidth = Math.max(0.9, (hot ? 0.04 : 0.026) * m * (1 - ph * 0.7));
            ctx.beginPath();
            ctx.moveTo(X(sx), Y(sy));
            ctx.lineTo(X(sx - vx * ln), Y(sy - dy * ln));
            ctx.stroke();
            if (hot && ph < 0.6) {
              ctx.strokeStyle = `rgba(255,250,236,${(a2 * 0.9).toFixed(2)})`;
              ctx.lineWidth = Math.max(0.6, 0.014 * m);
              ctx.beginPath();
              ctx.moveTo(X(sx), Y(sy));
              ctx.lineTo(X(sx - vx * ln * 0.5), Y(sy - dy * ln * 0.5));
              ctx.stroke();
            }
          } /* (8.3.7, owner: "a bit bigger") sparks: more of them, longer, falling about a metre; every fifth is a hot one, thrown wider, with a white core while it is young. Still slivers */
          ctx.globalCompositeOperation = 'source-over';
        }
        for (let i = 0; i < 7; i++) {
          const ph = (t * 0.55 + i / 7) % 1,
            bxx = wx + Math.sin(ph * 9 + i * 2.1) * 0.06 * (0.4 + ph),
            byy = wy - 0.1 - ph * 1.9,
            rr = (0.012 + (0.02 * ((i * 37) % 5)) / 5) * (0.6 + ph) * m,
            a2 = Math.min(1, ph * 5) * (1 - ph) * 0.5;
          ctx.strokeStyle = `rgba(200,214,216,${a2.toFixed(2)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(X(bxx), Y(byy), Math.max(0.8, rr), 0, TAU);
          ctx.stroke();
        } /* the gas going straight up */
      }
      ctx.restore();
    }
  }
  // (8.2.1) the marks over people: the game's one red "!" over whoever has a job, a grey "?" over whoever waits for him (main.js storyTick)
  // (8.10.0, owner: the name over a speaker "looks a bit weird, and too high above her head") no name is written over
  // anybody in the water: the talk plate's own name tab says who speaks, and the speaker turns to him (g.talkWho still leans
  // the view and turns them). The 8.3.0 name over the head is gone.
  // (8.7.0, owner: "lit lanterns work very well... make it conservative") no sign hangs over anybody now. Whoever the main
  // story wants him to go to has a lit hand lantern (8.7.2: a guarded light stick, the advanced glow stick's cold white; it was an oil hurricane
  // lantern in amber first): in their hand if they are in the
  // water or on a deck, stood beside the crab's helmet, hung at the Station's collar for Kade. Its light is half a glow
  // stick's for a job (8 m) and a quarter's for somebody only waiting (4 m). When he is within 30 m the one with a job
  // lifts it and swings it slowly. A flame is a small sharp point, never a soft ball.
  for (const L of g.lanterns || []) {
    if (!inView(L.x, L.y, 12)) continue;
    const im = propArt('stick'),
      k = (m / PROP.PPM) * 0.62,
      w = im.width * k,
      h = im.height * k,
      px = X(L.x),
      py = Y(L.y); /* (8.7.2) not veiled by the depth as the story's other pictures are: it is a light */
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(L.sw || 0);
    if (L.hang) {
      ctx.strokeStyle = 'rgba(20,18,14,0.9)';
      ctx.lineWidth = Math.max(1, m * 0.014);
      ctx.beginPath();
      ctx.moveTo(0, -L.hang * m);
      ctx.lineTo(0, 0);
      ctx.stroke();
    }
    ctx.drawImage(im, -w / 2, -h * 0.1, w, h);
    const fl = 0.94 + 0.06 * Math.sin(t * 7.3 + L.x) * Math.sin(t * 2.1);
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(0, h * 0.45, 0, 0, h * 0.45, m * 0.34);
    gl.addColorStop(0, `rgba(232,240,255,${(0.55 * fl * L.on).toFixed(2)})`);
    gl.addColorStop(0.3, `rgba(170,200,246,${(0.2 * fl * L.on).toFixed(2)})`);
    gl.addColorStop(1, 'rgba(170,200,246,0)');
    ctx.save();
    ctx.translate(0, h * 0.45);
    ctx.scale(0.62, 1);
    ctx.translate(0, -h * 0.45);
    ctx.fillStyle = gl;
    ctx.fillRect(-m * 0.5, h * 0.45 - m * 0.34, m, m * 0.68);
    ctx.restore();
    ctx.restore();
  } /* the stick's glare: tall and narrow as the stick is, the advanced stick's cold white */
  // the Squid Gun's spear, and blood
  drawGunShot(g, ctx, X, Y, m, t); // (8.4.0) the Squid Gun's shaft and line
  for (const q of g.spears || []) {
    const k = q.t / 0.35;
    ctx.strokeStyle = `rgba(214,210,196,${(1 - k).toFixed(2)})`;
    ctx.lineWidth = Math.max(1, m * 0.05);
    ctx.beginPath();
    ctx.moveTo(X(q.x0), Y(q.y0));
    ctx.lineTo(X(q.x0 + (q.x1 - q.x0) * Math.min(1, k * 3)), Y(q.y0 + (q.y1 - q.y0) * Math.min(1, k * 3)));
    ctx.stroke();
  }
  for (const q of g.bloods || []) {
    const k = q.t / 5,
      r = m * (0.5 + k * 2.4);
    const bg = ctx.createRadialGradient(X(q.x), Y(q.y - k), 1, X(q.x), Y(q.y - k), r);
    bg.addColorStop(0, `rgba(110,14,10,${(0.5 * (1 - k)).toFixed(2)})`);
    bg.addColorStop(1, 'rgba(110,14,10,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(X(q.x) - r, Y(q.y - k) - r, r * 2, r * 2);
  }
}
