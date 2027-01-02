// World generation: seafloor profile, rocks/overhangs, kelp, wrecks, vents,
// sea lanterns, pickups, sapphires and the static (seafloor) creatures.
import { makeRng, fbm1, clamp, lerp, smoothstep, pointInPoly, closestOnSeg } from './util.js';
import { ALL_SPECIES, isStaticHab } from './species.js';
import { climateOk } from './fauna.js';
import { mapX, X0 } from './mapx.js';
export const REEF_D = 40; /* (7.30.0) how deep the reef's baked scenery goes, m */
export { mapX, X0 };
// the shallowest the game puts these deep-sea bottom animals (their recorded minimums are rare outliers)
const DEEP_FLOOR = { 130: 250, 131: 250, 132: 400, 162: 300, 170: 1000, 163: 2000, 180: 1600 };

// 5,000 m wide, down to 5,100 m in the trench's pit. The shore is on the right (east); the deep ocean and a sheer wall
// with a trench at its foot are on the left (west). The shallow half (shelf, wreck, kelp, reef,
// beach) is the original map moved 2,000 m east (EAST); everything west of the shelf edge is new.
// (7.4.17) 40 m more on the east: the coconut island and the pool beyond it. (7.8.0, owner) and the second sea beyond it, 1 km across
export const WORLD_W = 6040;
// (7.8.0, owner) the second sea, past the island: a 20 m beach shelving to 10 m at its edge, then the wall: a sheer cliff
// leaning in under its own lip, down to a plain at the Challenger Deep's depth; across the plain a second drop into the
// deep abyss, whose floor is ice VI, 44,444 m down (owner's figure; real ice VI needs about 0.63 GPa, nearer 63 km in 2 °C water). Divers
// only: the sub stays west of the island
// (7.9.0) a 30 m beach; the far side ends in a cliff 5 m above the sea // (7.8.4, owner) to the owner's drawing: the deepest point 44,444 m, on ice V
export const AREA2 = { beach0: 4994, edge: 5024, plain: 10935, drop2: 5284, ice: 44444, cliff: 6018, end: 6040 };
// (7.8.0, owner) the warning sign where the beach goes into the water, and the old diver who sits at its edge and turns
// back anyone without a signed dive log (the gate stands a few metres short of the drop: the drop can be looked over)
// (7.9.9, owner) the second sea is kept for its own update (the branch claude/alien-world); until then the coconut island
// runs on into land past its palm and a radio box stops him: "Area available in a future update"
export const AREA2_OPEN = false,
  RADIO_X = 4991.4;
export const SIGN = { x: 5021.4 },
  SIGN2 = { x: 5262 },
  KEEPER = { x: 5018.4 },
  GATE_X = 5016.6,
  // (7.8.4) the first sign at the beach's edge, the second at the plain's; (7.9.0) the crushed sub beside it // (7.8.4) the first sign at the beach's
  // edge, the second at the plain's
  WRECK2 = { x: 5251 };
// (7.4.17, owner) the coconut island at the end of the sea: a sand bar rising 1.5 m out of the water, about 18 m long
// above it, one coconut palm near its far end. He can wade out and walk on it (his helmet off, as on deck); the sub and
// the boat meet it as a wall. Beyond it a small pool (about 20 m, no fish): a second ocean, for a later update. Past
// the palm: "Area available in a future update"
export const ISLE = { x0: 4974, top0: 4982, top1: 4988, x1: 4994, palm: 4989.5, stop: 4990.6, pool0: 4995, pool1: 5015 };
export const HUT_X = 4856; // (10.0.2) Margaret's hut, in the kelp under the boat (origins.js places it; its ground is kept clear of rock below)
export const SEA_END = 4966; // nothing of the sea (rock, coral, kelp, statics, fish) is placed past here
export const EAST = 4000;
// v2: a 2,000 m wide hadal trench was opened west of the old one; everything east of it moved by SH
export const SH = 2000;
export const FLOOR_RES = 0.5; // metres per floor sample
// (7.9.20, owner) the west headland, from photographs of real sea cliffs: from the reef cap (25 m down) the face climbs
// steeply (about 75 degrees), broken by three ledges (one just under the water, where the waves cut), to a lip 12 m
// above the water; then a flat, slightly rolling top runs on west (grass over its edge, render.js paintCliff). Only as
// high as just clears the top of the screen; the zoom skills see its finished top
export const CLIFF_TOP = -12.2;
const CLIFF_PTS = [
  [0, 25],
  [1.5, 19],
  [2.6, 18.2],
  [4.2, 9.2],
  [5.2, 8.5],
  [6.8, 1.6],
  [7.6, 0.7],
  [9.0, -5.0],
  [10.1, -5.7],
  [12.1, -10.9],
  [13.1, -11.8],
  [14.6, -12.2]
];
export function cliffDepth(x, seed = 1) {
  const u = X0 + 0.5 - x;
  if (u <= 0) return 25;
  if (u >= 14.6) return CLIFF_TOP + 0.35 * fbm1(x / 9, 3, seed + 31);
  let k = 1;
  while (k < CLIFF_PTS.length - 1 && CLIFF_PTS[k][0] < u) k++;
  const [u0, d0] = CLIFF_PTS[k - 1],
    [u1, d1] = CLIFF_PTS[k],
    t = (u - u0) / (u1 - u0);
  const blocky = Math.round(fbm1(x / 2.2, 2, seed + 41) * 3) * 0.32; // the face breaks in small steps, block by block
  return lerp(d0, d1, t) + (0.55 * fbm1(x / 1.1, 3, seed + 37) + blocky) * Math.min(1, u / 2); // rough rock, never smooth
}
// the Margaret: she starts 150 m from the east edge (over the kelp) and can be driven along the surface
// anywhere between BOAT_MIN and BOAT_MAX
export const BOAT_HOME = 4850,
  BOAT_MIN = X0 + 60,
  BOAT_MAX = 4950; // (7.4.17) up to the island's shallows // (v2: she can go anywhere on the surface)
export const BOAT = { x: BOAT_HOME, yaw: 0 }; // (3.0.0) yaw: 0 = bow to the left as drawn (her usual heading), PI = turned about
// (7.6.23, owner) the shipyard: a work barge moored right beside the Margaret, off her bow; everything for the sub is
// bought there (the subs, their refits, the yard's work), not on the cabin computer
export const yardX = () => BOAT.x - 16.5 * (Math.sign(Math.cos(BOAT.yaw || 0)) || 1);
export const boatDock = () => BOAT.x + 8.5 * Math.cos(BOAT.yaw || 0); // the sub's cradle, which turns with her
export const SPAWN = { x: BOAT_HOME - 12, y: 5 };
// the anglerfish's cave: a hollow in the west wall
export const CAVE = { x: mapX(52), y: 1800 };
// the old one who lives in it: a giant anglerfish, head to the mouth of the cave
export const ANGLER = { x: mapX(46), y: 1802.5, len: 14 };

// Fixed overall profile (x -> seafloor depth). Beach on the right, deep on the left.
const PROFILE_OLD = [
  // the west wall: a reef cap near the surface, then a sheer drop to the trench
  [0, 25],
  [22, 40],
  [34, 900],
  [40, 2600],
  [46, 3880],
  // v2: the hadal trench at its foot, 2,000 m wide: a floor of swells and outcrops at ~4,800-4,950 m,
  // and one pit (5,100 m) that even the deepest sub can't take
  [60, 4300],
  [95, 4760],
  [180, 4870],
  [330, 4820],
  [520, 4900],
  [700, 4860],
  [880, 4930],
  [1040, 4950],
  [1150, 4990],
  [1260, 4930],
  [1420, 4880],
  [1600, 4910],
  [1780, 4850],
  [1950, 4880],
  [2120, 4800],
  [2230, 4450],
  // the old trench's eastern side, rising to the abyssal plain
  [2330, 3960],
  [2450, 3800],
  [2560, 3560],
  [2700, 3380],
  [2840, 3320],
  // a seamount: an underwater mountain rising from the plain to ~300 m
  [2930, 3150],
  [3000, 2400],
  [3060, 1300],
  [3110, 520],
  [3150, 310],
  [3200, 320],
  [3240, 600],
  [3300, 1500],
  [3370, 2700],
  [3450, 3250],
  // the abyssal plain: vents, a brine pool, nodules, a whale fall
  [3550, 3330],
  [3700, 3300],
  [3820, 3200],
  // the continental rise and slope, with a cold seep and coral mounds
  [3900, 2950],
  [3980, 2600],
  [4060, 2250],
  [4150, 1950],
  [4250, 1600],
  [4330, 1250],
  // a submarine canyon cut into the shelf edge
  [4380, 1150],
  [4420, 1500],
  [4450, 1560],
  [4475, 1250],
  [4500, 950],
  // the original map from here, moved 2,000 m east: the drop, the shelf, kelp, reef, beach
  [4520, 860],
  [4560, 640],
  [4585, 470],
  [4596, 330],
  [4604, 215],
  [4640, 175],
  [4700, 132],
  [4760, 72],
  [4800, 42],
  [4880, 26],
  [4920, 16],
  [4950, 9],
  [4964, 4],
  [4972, 1.2],
  [4984, -1.5],
  [5040, -1.2]
];
const PROFILE = PROFILE_OLD.map(([x, d]) => [mapX(x), d]).concat([[WORLD_W, -1.2]]); // (7.8.0) the west drawn closer together (mapx.js)

// Deep sapphires: rare valuables, only below 500 m, a few per ocean at random, each tucked under a
// ledge, between boulders or beside one. They are worth a great deal and the deep notices them go.
const SAPPHIRE_COUNT = 10;
const SAPPHIRE_HIDES = ['ledge', 'crevice', 'boulder', 'ledge'];

export const RESOURCES = {
  clam: { name: 'Clam', desc: 'A heavy, closed clam.' },
  mussel: { name: 'Mussel', desc: 'Blue-black mussels prised from the rocks.' },
  rock: { name: 'Rock', desc: 'A dense, dark stone.' },
  kelp: { name: 'Kelp', desc: 'A long blade of giant kelp.' },
  iron: { name: 'Iron', desc: 'Corroded iron from a wreck.' },
  scale: { name: 'Fish scales', desc: 'A handful of shed scales, still catching the light.' },
  tentacle: { name: 'Squid tentacle', desc: 'Something took the rest of the squid.' },
  ink: { name: 'Ink', desc: 'An ink sac, intact.' },
  pearl: { name: 'Pearl', desc: 'Found inside a clam.' },
  sapphire: { name: 'Deep sapphire', desc: 'A raw blue stone from the deep. Worth a fortune.' },
  glass: { name: 'Glass sponge shard', desc: 'Silica lattice from a deep glass sponge.' },
  coral: { name: 'Coral fragment', desc: 'A living piece of broken coral. It could be planted.' },
  nodule: { name: 'Manganese nodule', desc: 'A black lump of metal that grew a millimetre in a million years.' },
  bone: { name: 'Whalebone', desc: 'A rib from the whale fall, picked clean and white.' }
};
// places on the deep floor (x ranges in metres)
// a lake of brine on the abyssal plain: heavy, airless, deadly
export const BRINE = { x0: mapX(3716), x1: mapX(3812) }; /* (10.4.0, owner: "barely 2 sub widths"; it was 3730-3788, 33 m) about 55 m across */
export const WHALE_FALL = { x: mapX(2770) }; // a dead whale on the plain, and everything that feeds on it
export const SEEP = { x: mapX(3960) };
// (2.7.0) Dave's Haul: a diver's habitat on a terrace cut into the seamount's east flank, about 1,200 m down
export const DAVE = { x: mapX(3278), half: 11 }; // a cold seep on the rise: methane, mussels, tube worms
// (3.0.0) the research station: a tower on the seamount's summit (~315 m), the station ~30 m up it (~285 m)
export const STATION = { x: mapX(3175), half: 16 };
export const PIT = { x: mapX(1180), half: 38, y: 5100 }; // the deepest point: a pit in the hadal trench floor
export const TRENCH = { x0: mapX(70), x1: mapX(2220) }; // the hadal trench floor (the monster's lair is down here)
// (6.8.1) the sail points: a numbered marker buoy on its chain above each place. A point is found by passing over it
// (the boat, the sub or the diver within 60 m of it, at any depth); found, the chart can sail the boat there. The boat
// lies at anchor 26 m east of its buoy, so the buoy rides clear of its bow.
export const SAIL_OFF = 26;
export const SAIL = [
  { id: 'home', x: 4824, no: 'B-01', name: 'Home mooring' },
  { id: 'canyon', x: 4440, no: 'B-07', name: 'The canyon' },
  { id: 'seep', x: mapX(3960), no: 'B-12', name: 'Cold seep' },
  { id: 'dave', x: mapX(3290), no: 'B-19', name: "Dave's Haul" },
  { id: 'station', x: mapX(3160), no: 'B-21', name: 'Station 7' },
  { id: 'whale', x: mapX(2770), no: 'B-26', name: 'Whale fall' },
  { id: 'trench', x: mapX(1100), no: 'B-38', name: 'The trench' },
  { id: 'cave', x: mapX(90), no: 'B-43', name: "The Old One's cave" }
];
export const CANYON = { x0: 4385, x1: 4495, top: 1000 }; // the canyon below its rim, where the current runs

// (7.4.17) the island's own profile (depth below the surface; negative is above it): the sand shelving up out of the
// water, a low rounded top with a few small rises, down into the pool, and the far bank beyond
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export function isleDepth(x, d0 = 4) {
  const I = ISLE,
    bump = Math.sin(x * 1.7) * 0.05 + Math.sin(x * 0.63 + 1) * 0.07;
  if (x < I.x0) return lerp(Math.min(d0, 4), 0.25, ss(4962, I.x0, x));
  if (x < I.top0) return lerp(0.25, -1.5, ss(I.x0, I.top0, x)) + bump * ss(I.x0, I.top0, x);
  if (x < I.top1) return -1.5 + bump;
  if (!AREA2_OPEN) return -1.5 - 0.7 * ss(I.top1 + 6, I.top1 + 40, x) + bump; // (7.9.9) the island runs on into land, rising a little inland
  if (x < I.x1) return lerp(-1.5, 0.15, ss(I.top1, I.x1, x)) + bump * (1 - ss(I.top1, I.x1, x));
  // (7.8.0, owner) the beach past the island: 20 m of sand shelving gently, then faster, to 10 m at its edge
  const A = AREA2;
  if (x <= A.edge) {
    const u = clamp((x - I.x1) / (A.edge - I.x1), 0, 1);
    return lerp(0.15, 10, u * u * 0.55 + u * 0.45) + Math.sin(x * 0.9) * 0.05 * u;
  }
  return area2Depth(x);
}
// (7.8.0, owner) the second sea's floor east of the beach's edge: the plain under the first wall, the drop, the ice, and
// the far side rising again to close the sea
// (7.8.4, owner) drawn from the owner's sketch: the first wall steep and leaning out a little as it falls, its foot
// rounding onto the plain at 10,935 m; the plain about 180 m, rising slightly to the second sign at its edge; the second
// wall nearly sheer to a narrow floor of ice V at 44,444 m; and the far side a long climb, steep at first, a ledge
// around 30 km, then slope after slope back up to near the surface at the sea's end
// (7.9.0, owner) to the owner's sketch, made natural: the wall steep and leaning out as it falls, its foot rounding onto
// the plain; the plain about 180 m, rising slightly to the second sign; the second wall nearly sheer to a narrow floor
// of ice V; the far side a long climb, steep at first, a ledge near 30 km, then slope after slope up to a sea cliff that
// stands 5 m out of the water, grass on its top. Over it all, faint natural variation: long rolls, low ridges, small
// terraces and bumps, scaled to the slope and the depth (the ice almost flat)
const PROFILE2 = [
  [5024, 10],
  [5027, 60],
  [5033, 600],
  [5044, 2600],
  [5062, 6500],
  [5080, 9600],
  [5094, 10700],
  [5106, 10935],
  [5160, 10950],
  [5215, 10925],
  [5255, 10920],
  [5272, 10918],
  [5282, 10950],
  [5290, 16000],
  [5302, 30000],
  [5313, 40000],
  [5323, 43700],
  [5336, 44444],
  [5522, 44444],
  [5538, 43900],
  [5580, 42040],
  [5622, 37646],
  [5648, 33163],
  [5682, 30286],
  [5748, 28456],
  [5790, 23226],
  [5832, 14858],
  [5873, 10176],
  [5912, 7208],
  [5952, 4664],
  [5988, 2544],
  [6006, 900],
  [6013, 120],
  [6016.5, 22],
  [6017.4, 4],
  [6017.9, -3.2],
  [6018.6, -4.8],
  [6021, -5.1],
  [6040, -5.3]
];
// (7.9.0, owner) how hard the water pushes back: { dens, slush, k } where k divides every speed. Density: seawater
// compresses about 5 % by 11 km, 10-11 % by 30 km, 14-15 % by 44 km; drag at a diver's speed goes with density and his top
// speed with its square root (5 % slower at 30 km, 7 % at 44 km). Slush: near the second sea's floor the water is near
// freezing and ice V forms in it and sinks; from about 43.5 km it thickens, smoothly, to slush (about x3 by 44.2 km) and
// a mush near the ice (about x25: 0.1 m/s with good fins) that ends in the ice itself. Only in the second sea
export function waterRes(x, y) {
  const d = Math.max(0, y),
    dens = 1 + 0.05 * Math.min(1, d / 11000) + 0.055 * clamp((d - 11000) / 19000, 0, 1) + 0.04 * clamp((d - 30000) / 14000, 0, 1);
  let slush = 1;
  if (x > AREA2.edge && d > 43500) {
    const u = clamp((d - 43500) / (AREA2.ice - 43500), 0, 1);
    slush = Math.exp(Math.log(25) * Math.pow(u, 3));
  } // x1 -> about x3 at 44.2 km -> x25 at the ice (about 0.1 m/s with good fins)
  return { dens, slush, k: Math.sqrt(dens) * slush };
}
export function area2Depth(x, seed = 1) {
  if (x <= AREA2.edge + 0.25) return 10;
  let k = 1;
  while (k < PROFILE2.length - 1 && PROFILE2[k][0] < x) k++;
  const [x0, d0] = PROFILE2[k - 1],
    [x1, d1] = PROFILE2[k],
    t = clamp((x - x0) / (x1 - x0), 0, 1),
    u = t * t * (3 - 2 * t) * 0.5 + t * 0.5;
  const d = lerp(d0, d1, u);
  if (d < 0) return d + fbm1(x / 3, 2, seed + 61) * 0.12; // the cliff's grassy top: nearly level
  if (d >= AREA2.ice - 1) return d + fbm1(x / 45, 2, seed + 53) * 1.2 + fbm1(x / 6, 2, seed + 54) * 0.25; // the ice: barely uneven
  const slope = Math.abs(d1 - d0) / Math.max(1, x1 - x0),
    steep = clamp(slope / 40, 0, 1),
    sc = clamp(d / 400, 0.05, 1);
  const roll = fbm1(x / 70, 3, seed + 71) * (3.5 * sc); // long, gentle rolls (faint: a few metres)
  const ridge = (0.3 - Math.abs(fbm1(x / 16, 2, seed + 73))) * (1.4 * sc); // low ridges with soft crests
  const step = (Math.round(fbm1(x / 28, 2, seed + 75) * 2) / 2) * (0.8 * sc); // small terraces
  const bump = fbm1(x / 2.4, 2, seed + 77) * (0.15 + 0.35 * sc); // bumps under a metre
  // on the walls only a rough face
  return d + (1 - steep) * (roll + ridge + step * 0.6) + bump * (1 - 0.5 * steep) + steep * fbm1(x / 5, 3, seed + 79) * Math.min(40, d * 0.004);
}
export function generateWorld(seed) {
  const rng = makeRng(seed);
  const W = { seed, rng };
  const n = Math.round(WORLD_W / FLOOR_RES) + 1;
  const floor = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i * FLOOR_RES;
    let k = 1;
    while (k < PROFILE.length - 1 && PROFILE[k][0] < x) k++;
    const [x0, d0] = PROFILE[k - 1],
      [x1, d1] = PROFILE[k];
    const t = clamp((x - x0) / (x1 - x0), 0, 1);
    let d = lerp(d0, d1, t * t * (3 - 2 * t) * 0.6 + t * 0.4);
    // roughness grows with depth; large undulation + fine rubble
    const big = fbm1(x / 70, 4, seed) * clamp(d * 0.05, 1.5, 60);
    const fine = fbm1(x / 6, 3, seed + 5) * clamp(d * 0.006, 0.25, 4);
    d += big + fine;
    // (7.4.17) the island and its pool, drawn exactly (no roughness out of the water); (7.8.0) and the second sea
    if (x > 4962) d = AREA2_OPEN && x > AREA2.edge ? area2Depth(x, seed) : isleDepth(x, d);
    // (7.9.20, owner) west of the sea: the headland, a rock cliff leaning back to 12 m above the water, then its flat top running on west
    if (x < X0 + 0.5) d = cliffDepth(x, seed);
    if (x >= X0 && x < mapX(30)) d = Math.min(d, 25 + (x - X0) * 0.5); // the wall's reef cap stays shallow
    if (x > mapX(60) && x < mapX(2230)) {
      // the hadal floor: gentler swells, never past ~4,990 m
      d = lerp(d, Math.min(d, 4985 - fine), smoothstep(mapX(60), mapX(140), x) * (1 - smoothstep(mapX(2150), mapX(2230), x)));
    }
    floor[i] = d;
  }
  // the pit: one narrow bowl on the trench floor, 5,100 m at the bottom (the deepest place there is)
  {
    const ic = Math.round(PIT.x / FLOOR_RES),
      h = Math.round(PIT.half / FLOOR_RES);
    for (let i = ic - h; i <= ic + h; i++) {
      const t = (i - ic) / h,
        k = Math.cos((t * Math.PI) / 2) ** 1.6;
      floor[i] = Math.max(floor[i], lerp(floor[i], PIT.y, k) + fbm1((i * FLOOR_RES) / 3, 2, seed + 21) * 1.5 * (1 - k));
    }
  }
  // the brine pool: a basin with a flat, still surface a little below its lower rim
  {
    const i0 = Math.round(BRINE.x0 / FLOOR_RES),
      i1 = Math.round(BRINE.x1 / FLOOR_RES);
    const surf = Math.max(floor[i0], floor[i1]) + 0.6;
    for (let i = i0; i <= i1; i++) {
      const t = (i - i0) / (i1 - i0);
      floor[i] = Math.max(
        floor[i],
        surf + 1 + Math.pow(Math.sin(Math.PI * t), 0.7) * 17 + fbm1((i * FLOOR_RES) / 5, 2, seed + 9) * 0.9
      ); /* (10.4.0, owner: deepened: 18 m at its middle, it was 8; steeper sides, a broad floor */
    }
    W.brine = { x0: BRINE.x0 + 1.5, x1: BRINE.x1 - 1.5, y: surf };
  }
  // (7.4.28, owner) the floor less placed: gentle rolls tens of metres long, low ridges and small terraces, and bumps a metre
  // or two across, each scaled to the depth (the shallow sand barely, the open slopes more), never on the island or the pit
  {
    const pi0 = Math.round((PIT.x - PIT.half - 20) / FLOOR_RES),
      pi1 = Math.round((PIT.x + PIT.half + 20) / FLOOR_RES),
      bi0 = Math.round((BRINE.x0 - 10) / FLOOR_RES),
      bi1 = Math.round((BRINE.x1 + 10) / FLOOR_RES);
    for (let i = 0; i < n; i++) {
      const x = i * FLOOR_RES,
        d = floor[i];
      if (x > 4955 || x < X0 || d < 3 || (i > pi0 && i < pi1) || (i > bi0 && i < bi1)) continue;
      const k = clamp((d - 3) / 40, 0, 1),
        big = clamp(d / 400, 0, 1);
      const roll = fbm1(x / 55, 3, seed + 31) * (1.6 + 10 * big); // long gentle rolls
      const ridge = Math.abs(fbm1(x / 14, 2, seed + 37));
      const r2 = (0.35 - ridge) * (0.9 + 3 * big); // low ridges (sharp crests)
      const step = (Math.round(fbm1(x / 30, 2, seed + 41) * 2) / 2) * (0.8 + 2.5 * big); // small terraces
      const bump = fbm1(x / 2.2, 2, seed + 43) * (0.18 + 0.5 * big); // a metre or two across
      floor[i] = d + k * (roll + r2 + step * 0.6 + bump);
    }
  }
  // level beds for the whale fall (on the plain) and the seep (a terrace cut into the rise)
  for (const [cx, half] of [
    [WHALE_FALL.x, 34],
    [SEEP.x, 13],
    [DAVE.x, DAVE.half],
    [STATION.x, STATION.half]
  ]) {
    const ic = Math.round(cx / FLOOR_RES),
      h = Math.round(half / FLOOR_RES),
      edge = Math.round(8 / FLOOR_RES);
    const level = floor[ic];
    for (let i = ic - h - edge; i <= ic + h + edge; i++) {
      const out = Math.max(0, Math.abs(i - ic) - h) / edge; // 0 on the bed, 1 at the end of the blend
      const k = out >= 1 ? 0 : 1 - out * out * (3 - 2 * out);
      // (7.36.0) the whale's bed only gently uneven: its silt heaps take the rest
      floor[i] = lerp(floor[i], level + fbm1((i * FLOOR_RES) / 4, 2, seed + 13) * (cx === WHALE_FALL.x ? 0.1 : 0.25), k);
    }
  }
  W.floor = floor;
  W.floorAt = (x) => {
    const f = clamp(x / FLOOR_RES, 0, n - 1.001);
    const i = Math.floor(f);
    return lerp(floor[i], floor[i + 1], f - i);
  };
  W.slopeAt = (x) => (W.floorAt(x + 1) - W.floorAt(x - 1)) / 2;

  // ---- Rocks: boulders on the floor and overhanging ledges on steep walls ----
  W.rocks = [];
  const blob = (cx, cy, rx, ry, rot, jag, pts = 14) => {
    const poly = [];
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = 1 + (rng() - 0.5) * jag;
      const px = Math.cos(a) * rx * r,
        py = Math.sin(a) * ry * r;
      poly.push({ x: cx + px * Math.cos(rot) - py * Math.sin(rot), y: cy + px * Math.sin(rot) + py * Math.cos(rot) });
    }
    return poly;
  };
  const roughen = (poly, seg, amp) => {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      const nx = -(b.y - a.y),
        ny = b.x - a.x,
        nl = Math.hypot(nx, ny) || 1;
      for (let k = 0; k < seg; k++) {
        const t = k / seg,
          j = k === 0 ? 0 : (rng() - 0.5) * 2 * amp;
        out.push({ x: a.x + (b.x - a.x) * t + (nx / nl) * j, y: a.y + (b.y - a.y) * t + (ny / nl) * j });
      }
    }
    return out;
  };
  const addRock = (poly, kind) => {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const p of poly) {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
    W.rocks.push({ poly, kind, x0, x1, y0, y1, seed: rng() * 1000 });
  };
  for (let x = X0 + 2; x < SEA_END; x += rng.range(5, 22)) {
    const d = W.floorAt(x);
    const s = W.slopeAt(x);
    if (x > EAST + 940 && rng() < 0.6) continue;
    const size = clamp(0.6 + d * 0.004, 0.6, 6) * rng.range(0.5, 1.8);
    addRock(
      roughen(blob(x, d + size * 0.25, size * rng.range(1, 2.2), size, rng.range(-0.3, 0.3) + Math.atan(s) * 0.5, 0.45, 10), 2, size * 0.12),
      'boulder'
    );
    // Overhangs on steep walls: a ledge sticking out to the left (towards open water)
    if (Math.abs(s) > 1.6 && rng() < 0.55) {
      const len = rng.range(6, 18) * clamp(d / 300, 0.6, 2.5);
      const th = rng.range(2.5, 5);
      const ax = x + 2,
        ay = d;
      const poly = [
        { x: ax + 3, y: ay - th * 0.6 },
        { x: ax - len * 0.35, y: ay - th * 0.9 },
        { x: ax - len * 0.8, y: ay - th * 0.4 },
        { x: ax - len, y: ay + th * 0.1 },
        { x: ax - len * 0.75, y: ay + th * 0.5 },
        { x: ax - len * 0.3, y: ay + th * 0.45 },
        { x: ax + 3, y: ay + th * 0.9 }
      ];
      for (const p of poly) {
        p.x += (rng() - 0.5) * 1.2;
        p.y += (rng() - 0.5) * 0.8;
      }
      addRock(roughen(poly, 4, 0.55), 'ledge');
    }
  }
  // nothing sticks out of the brine pool
  W.rocks = W.rocks.filter((rk) => !(rk.x1 > BRINE.x0 - 2 && rk.x0 < BRINE.x1 + 2 && rk.y1 > W.brine.y - 4));
  {
    const sy = W.floorAt(STATION.x);
    W.rocks = W.rocks.filter((rk) => !(rk.x1 > STATION.x - STATION.half - 4 && rk.x0 < STATION.x + STATION.half + 4 && rk.y1 > sy - 40));
  } // (3.0.0) the summit kept clear for the station
  {
    const dy = W.floorAt(DAVE.x);
    W.rocks = W.rocks.filter((rk) => !(rk.x1 > DAVE.x - DAVE.half - 4 && rk.x0 < DAVE.x + DAVE.half + 4 && rk.y1 > dy - 14));
  } // (2.7.0) Dave's terrace kept clear of rock
  {
    const hx = HUT_X,
      hy = W.floorAt(hx);
    W.rocks = W.rocks.filter((rk) => !(rk.x1 > hx - 10 && rk.x0 < hx + 8.5 && rk.y1 > hy - 14));
  } // (10.0.2, owner) Margaret's hut, her pots' staging and her sign post kept clear of rock (a boulder stood through them in some worlds)
  {
    const wy = W.floorAt(WHALE_FALL.x);
    W.rocks = W.rocks.filter((rk) => !(rk.x1 > WHALE_FALL.x - 40 && rk.x0 < WHALE_FALL.x + 40 && rk.y1 > wy - 16));
  }
  // (7.36.0, owner) no shelf of rock under the whale fall any more: it lies on the plain's own ooze, settled into it
  // the anglerfish's cave mouth: an upper and a lower lip of rock jutting from the west wall
  {
    const cx = CAVE.x,
      cy = CAVE.y;
    const w0 = mapX(30);
    addRock(
      roughen(
        [
          { x: w0, y: cy - 34 },
          { x: cx + 26, y: cy - 22 },
          { x: cx + 30, y: cy - 15 },
          { x: cx + 8, y: cy - 11 },
          { x: w0, y: cy - 12 }
        ],
        4,
        1.2
      ),
      'ledge'
    );
    addRock(
      roughen(
        [
          { x: w0, y: cy + 12 },
          { x: cx + 6, y: cy + 10 },
          { x: cx + 28, y: cy + 15 },
          { x: cx + 24, y: cy + 26 },
          { x: w0, y: cy + 36 }
        ],
        4,
        1.2
      ),
      'boulder'
    );
  }
  // (6.1.8) the old one's body is as solid as the rock round her: Earl, the sub and the animals go round it, never into
  // it (an outline a little inside the drawing, so nothing seems to stop short of her); never drawn as rock
  {
    const P0 = [];
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      P0.push({ x: ANGLER.x + Math.cos(a) * 7.2, y: ANGLER.y + Math.sin(a) * 4.4 });
    }
    addRock(P0, 'oldone');
  }
  // (7.8.4, owner) the wall leans out as it falls (the drawing): no overhanging lip
  // (7.5.0) the rocks binned by 32 m of x, built again whenever the list changes: every animal asks this many times a
  // frame, and walking the whole sea's rocks each time was the costliest thing in the game's own code. Same answer as
  // before: the first rock in the list that holds the point.
  const RB = 32;
  let bins = null,
    binSrc = null,
    binN = -1;
  const binsFor = () => {
    if (bins && binSrc === W.rocks && binN === W.rocks.length) return bins;
    bins = new Map();
    binSrc = W.rocks;
    binN = W.rocks.length;
    W.rocks.forEach((rk, i) => {
      for (let b = Math.floor(rk.x0 / RB); b <= Math.floor(rk.x1 / RB); b++) {
        let a = bins.get(b);
        if (!a) bins.set(b, (a = []));
        a.push(i);
      }
    });
    return bins;
  };
  W.rockAt = (x, y, r = 0) => {
    const B = binsFor(),
      b0 = Math.floor((x - r) / RB),
      b1 = Math.floor((x + r) / RB);
    let best = -1;
    for (let b = b0; b <= b1; b++) {
      const a = B.get(b);
      if (!a) continue;
      for (const i of a) {
        if (best >= 0 && i >= best) break;
        const rk = W.rocks[i];
        if (x < rk.x0 - r || x > rk.x1 + r || y < rk.y0 - r || y > rk.y1 + r) continue;
        if (pointInPoly(x, y, rk.poly)) {
          best = i;
          break;
        }
      }
    }
    return best >= 0 ? W.rocks[best] : null;
  };

  // ---- Kelp forest (cold-water band) and seagrass meadow near the beach ----
  W.kelp = [];
  for (let x = EAST + 790; x < EAST + 905; x += rng.range(0.9, 2.4)) {
    const d = W.floorAt(x);
    if (d < 6) continue;
    const h = Math.min(
      clamp(d - rng.range(0, 3), 4, 36) * rng.range(0.8, 1.02),
      (d - 3.5) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(x * 12.9898 + Math.sin(x * 3.7) * 4)))
    ); /* (7.4.27, owner) each stalk its own height (capped all alike, their tops lined up in a row) */ /* (7.4.26, owner) the tallest tops 2 m clear of the Margaret's keel (about 1.2 m down): never up against her */
    if (h < 2) continue;
    W.kelp.push({ x, base: d, h, phase: rng() * 6.28, sp: 1, harvested: false, lean: rng.range(-0.15, 0.15), species: rng() < 0.85 ? 118 : 119 });
  }
  // (10.21.0, owner: "too many parallel kelp... just a row... it doesn't look natural") the stand is in clumps with open
  // water between them: stalks are taken out along a slow uneven wave of their own places (the dice are not thrown
  // again, so nothing else in the sea moves). A stalk taken out is as one harvested: every part of the game skips it.
  for (const k of W.kelp) {
    const c = Math.sin(k.x * 0.31 + 1.7) + 0.6 * Math.sin(k.x * 0.113 + 0.4) + 0.45 * Math.sin(k.x * 1.9 + 2.2);
    if (c < -0.2) k.harvested = k.thin = true;
  }
  W.inKelp = (x, y) => {
    if (x < EAST + 788 || x > EAST + 907) return false;
    // count stalks near the point that are tall enough to reach this depth
    let c = 0;
    for (const k of W.kelp) {
      if (Math.abs(k.x - x) < 2.2 && y > k.base - k.h && y < k.base) c++;
      if (c >= 2) return true;
    }
    return false;
  };
  W.underLedge = (x, y) => {
    for (const rk of W.rocks) {
      if (rk.kind !== 'ledge') continue;
      if (x > rk.x0 + 0.5 && x < rk.x1 - 0.5 && y > rk.y1 - 0.5 && y < rk.y1 + 5) return true;
    }
    return false;
  };

  // ---- Wrecks ----
  W.wrecks = [
    { x: EAST + 688, y: W.floorAt(EAST + 688), len: 36, tilt: -0.08, kind: 'ship' },
    { x: mapX(4110), y: W.floorAt(mapX(4110)), len: 70, tilt: 0.12, kind: 'ship' } // on the slope, ~1,800 m
  ];
  // ---- Hydrothermal vents in the abyss ----
  W.vents = [];
  for (let i = 0; i < 7; i++) {
    const x = rng.range(mapX(3520), mapX(3690)); // a vent field on the abyssal plain
    W.vents.push({ x, y: W.floorAt(x), h: rng.range(4, 14), phase: rng() * 6 });
  }
  // the anglerfish's cave: two great lips of rock jutting from the wall make a hollow between them
  W.cave = { x: CAVE.x, y: CAVE.y };
  // (7.36.0) the ground it lies on, its foot a little sunk into the ooze (7.0.6: a shelf 2.5 m up)
  W.whaleFall = { x: WHALE_FALL.x, y: W.floorAt(WHALE_FALL.x) + 0.12 };
  // (7.0.6) the skeleton is solid: a wall over the skull and one over the rib cage, never drawn (the picture is)
  {
    const F = W.whaleFall,
      P = (m, y) => ({ x: F.x - 16 + m, y: F.y + y });
    addRock([P(0, -0.1), P(0.4, -0.6), P(5.2, -2.3), P(8.4, -3.9), P(9.8, -3.2), P(9.6, 0), P(0, 0)], 'bones');
    const cage = [P(9.4, 0), P(9.4, -3.6)];
    for (let m = 11; m <= 23; m += 2) cage.push(P(m, -3.3 + (m - 9) * 0.07 + 0.12 * Math.sin((m - 9) * 0.35) - 1.1));
    cage.push(P(25, -2.9), P(27, -1.4), P(28.5, -0.7), P(33.4, -0.4));
    cage.push(P(33.6, 0)); /* (7.36.0) past the ribs the spine comes down to the ooze, as drawn */
    addRock(cage, 'bones');
    W.rocks
      .filter((rk) => rk.kind === 'bones')
      .forEach((rk) => {
        rk.hidden = true;
      });
  }
  W.seep = { x: SEEP.x, y: W.floorAt(SEEP.x), phase: rng() * 6 };
  W.dave = { x: DAVE.x, y: W.floorAt(DAVE.x) }; // Dave's hut stands on its terrace; its airlock faces east, toward the boat
  W.station = { x: STATION.x, y: W.floorAt(STATION.x) }; // (3.0.0) the foot of the station's tower

  // ---- Sea lanterns: 1-2 per 500x500 m cell in open water; extra deeper ----
  W.lanterns = [];
  const addLantern = (x, y) => {
    if (y > W.floorAt(x) - 2 || y < 20) return;
    if (W.rockAt(x, y, 2)) return;
    W.lanterns.push({
      x,
      y,
      charge: 1,
      active: 0,
      phase: rng() * 6,
      tether: rng() < 0.5 ? Math.min(W.floorAt(x) - y, 60) : 0,
      hue: rng.range(160, 200)
    });
  };
  for (let cx = X0; cx < SEA_END; cx += 250) {
    for (let cy = 0; cy < 5200; cy += 250) {
      // (7.8.0) the first sea only
      // (6.5.7) guardian jellyfish are rare and live only in the open ocean below 200 m: about one in ten 250 m cells
      // down there, and never near a wall or the seabed (at least 150 m of water under it)
      const expected = cy + 250 <= 200 ? 0 : 0.1;
      let k = Math.floor(expected) + (rng() < expected % 1 ? 1 : 0);
      for (let i = 0; i < k; i++) {
        const x = cx + rng.range(10, 240);
        const fl = W.floorAt(x);
        const y = cy + rng.range(10, 240);
        if (y > fl - 3) continue; // this part of the cell is solid ground
        // (6.5.7) open water, deep, clear of walls
        if (y < 200 || fl - y < 150 || W.floorAt(x - 80) - y < 100 || W.floorAt(x + 80) - y < 100) continue;
        addLantern(x, y);
      }
    }
  }
  // Guarantee a lantern near the first cliff and in the kelp shadows
  addLantern(EAST + 575, 300);
  addLantern(EAST + 640, 120);

  // ---- Pickups ----
  W.pickups = [];
  const addPickup = (type, x, y, extra = {}) => W.pickups.push({ type, x, y, taken: false, phase: rng() * 6, ...extra });
  const onFloor = (x) => W.floorAt(x) - 0.25;
  for (let i = 0; i < 22; i++) {
    const x = rng.range(EAST + 830, SEA_END);
    if (W.floorAt(x) > 2) addPickup('clam', x, onFloor(x), { pearl: rng() < 0.08 });
  }
  for (let i = 0; i < 14; i++) {
    const x = rng.range(EAST + 900, SEA_END);
    if (W.floorAt(x) > 1) addPickup('mussel', x, onFloor(x));
  }
  // (v2: no more rocks, scrap iron, squid tentacles, ink sacs or fish scales to pick up: they had no use
  // but a few cents at the boat)
  // manganese nodules strewn over the abyssal plain (not in the brine)
  for (let i = 0; i < 70; i++) {
    const x = rng.pick([rng.range(mapX(2560), mapX(2900)), rng.range(mapX(3460), mapX(3860))]);
    if (W.floorAt(x) < 3000 || (x > BRINE.x0 - 3 && x < BRINE.x1 + 3)) continue;
    addPickup('nodule', x, onFloor(x));
  }
  // the whale fall: ribs to take; the seep: clams that often hold pearls
  for (let i = 0; i < 9; i++) {
    const x = WHALE_FALL.x + rng.range(-18, 18);
    addPickup('bone', x, W.whaleFall ? W.whaleFall.y - 0.2 : onFloor(x));
  }
  for (let i = 0; i < 12; i++) {
    const x = SEEP.x + rng.range(-10, 10);
    addPickup('clam', x, onFloor(x), { pearl: rng() < 0.25 });
  }
  for (let i = 0; i < 60; i++) {
    const x = rng.range(mapX(2950), 4600);
    const fl = W.floorAt(x);
    if (fl > 300 && fl < 1300) addPickup('glass', x, onFloor(x));
  }
  // Usable items, found on the deeper seafloor
  // Rare finds, anywhere across the ocean (rarer than an exotic animal, commoner than a legend): a few
  // fangtooth necklaces on the seabed between 300 and 3,000 m, and a few anglerfish lures between
  // 1,500 and 4,000 m, each well apart from the others (a new scatter every run)
  const scatter = (type, n, d0, d1, lift) => {
    const placed = [];
    for (let tries = 0; placed.length < n && tries < 600; tries++) {
      const x = rng.range(X0 + 60, 4900),
        fl = W.floorAt(x);
      if (fl < d0 || fl > d1 || placed.some((q) => Math.abs(q - x) < 120) || W.rockAt(x, fl - lift, 0.3)) continue;
      placed.push(x);
      addPickup(type, x, fl - lift);
    }
  };
  scatter('necklace', 6, 300, 3000, 0.3);
  // (5.16.0) no lures lying in the deep, no animals to cut free and no coral to replant: escaping the thing is done by
  // what you do (going dark, a refuge, the shallows), and the good deeds that only fed its calm are gone
  // Sapphires: random deep spots, spread apart
  const spots = [];
  for (let tries = 0; spots.length < SAPPHIRE_COUNT && tries < 400; tries++) {
    const x = rng.range(X0 + 60, EAST + 578);
    if (W.floorAt(x) < 520 || spots.some((q) => Math.abs(q.x - x) < 45)) continue;
    spots.push({ x, hide: SAPPHIRE_HIDES[spots.length % SAPPHIRE_HIDES.length] });
  }
  W.sapphires = spots.map((sp, i) => {
    const x = sp.x,
      fl = W.floorAt(x);
    // keep the spot clear of generated rock, then build the fixed landmark that hides it
    W.rocks = W.rocks.filter((rk) => !(x > rk.x0 - 1.2 && x < rk.x1 + 1.2 && fl > rk.y0 - 2 && fl - 2.5 < rk.y1));
    const r2 = makeRng(seed ^ (0x51ab + i * 977)); // only shapes vary; the places never do
    const boulder = (cx, size) => addRock(roughen(blob(cx, W.floorAt(cx) + size * 0.25, size * 1.5, size, 0, 0.35, 10), 2, size * 0.1), 'boulder');
    if (sp.hide === 'boulder') {
      boulder(x + 2.2, 1.0);
    } else if (sp.hide === 'crevice') {
      boulder(x - 2.4, 1.1);
      boulder(x + 2.6, 1.3);
    } else if (sp.hide === 'ledge') {
      const top = fl - 2.6,
        len = 5 + r2() * 2;
      const poly = [
        { x: x + 3.5, y: top - 1.2 },
        { x: x - len * 0.4, y: top - 1.4 },
        { x: x - len, y: top - 0.4 },
        { x: x - len * 0.9, y: top + 0.2 },
        { x: x - len * 0.3, y: top + 0.3 },
        { x: x + 3.5, y: fl + 1 }
      ];
      addRock(roughen(poly, 3, 0.35), 'ledge');
    }
    // never let a landmark swallow it
    W.rocks = W.rocks.filter((rk) => !(rk.kind === 'boulder' && x > rk.x0 - 0.4 && x < rk.x1 + 0.4 && fl - 0.35 > rk.y0 - 0.4));
    return { type: 'sapphire', x, y: fl - 0.35, taken: false, phase: i, idx: i, hide: sp.hide };
  });
  for (const s of W.sapphires) W.pickups.push(s);

  // ---- Static seafloor life ----
  // deep bottom life is never set out in the shallows, whatever the records' shallowest find
  W.statics = [];
  W.decor = []; /* (7.30.0) decor: fixed life that is only scenery; nothing in the game but the picture reads it */
  const put = (o) => (o.sp.decor ? W.decor : W.statics).push(o);
  const statics = ALL_SPECIES.filter((s) => isStaticHab(s.v.hab) && s.id !== 118 && s.id !== 119);
  for (let x = X0 + 1; x < SEA_END; x += rng.range(0.6, 2.5) * clamp(W.floorAt(x) / 120, 1, 6) * (x > EAST + 880 ? 0.6 : 1)) {
    const d = W.floorAt(x);
    if (d < 0.6) continue;
    const cands = statics.filter((s) => d >= Math.max(s.dmin, DEEP_FLOOR[s.id] || 0) && d <= s.dmax && climateOk(s.id, x));
    if (!cands.length) continue;
    // weight corals, anemones, sponges and seagrass higher in the shallows so the reef reads as a reef
    let sp;
    if (d < 45 && x > EAST + 880 && rng() < 0.6) {
      const reef = cands.filter((c) => /Coral|Anemone|Sponge|Plants/.test(c.cat) && c.v.s !== 'kelp');
      sp = reef.length ? rng.pick(reef) : rng.pick(cands);
    } else sp = rng.pick(cands);
    if (W.rockAt(x, d - 0.3)) continue;
    const scale = rng.range(0.85, 1.15); // (6.2.0) within about 15 %
    if (sp.decor) continue; /* (7.32.0) all fixed life is in the baked pieces of its water (below); none stands singly */
    put({ sp, x, y: d, scale, phase: rng() * 6, flip: rng() < 0.5 ? -1 : 1 });
  }
  // (7.33.2) the tube worms became baked scenery (7.32.0); their old random draws are kept, so everything placed after
  // them stays where it was
  for (let n = W.vents.length * 9; n > 0; n--) rng.range(-6, 6);
  for (let i = 0; i < 10; i++) rng.range(-8, 8);
  // coral heads: a real reef is built of them (the shallow reef by the beach, and the wall's cap)
  {
    const heads = [].map((id) => ALL_SPECIES.find((s) => s.id === id)); /* (7.30.0) coral heads are in the baked pieces now */
    for (const [xa, xb, n] of heads.length
      ? [
          [EAST + 905, SEA_END, 34],
          [X0 + 2, mapX(30), 12]
        ]
      : []) {
      for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
        const x = rng.range(xa, xb),
          d = W.floorAt(x),
          sp = rng.pick(heads);
        if (d < 1.5 || d < sp.dmin || d > sp.dmax || W.rockAt(x, d - 0.3)) continue;
        put({ sp, x, y: d, scale: rng.range(0.75, 1.25), phase: rng() * 6, flip: rng() < 0.5 ? -1 : 1 });
        i++;
      }
    }
  }
  // host anemones on the shallow reef: every clownfish needs one to live in
  {
    const host = ALL_SPECIES.find((s) => s.id === 128);
    let have = W.decor.filter((s) => s.sp.id === 128 && s.x > EAST + 880).length;
    for (let tries = 0; have < 9 && tries < 200; tries++) {
      const x = rng.range(EAST + 905, SEA_END),
        d = W.floorAt(x);
      if (d < 2 || d > 16 || W.rockAt(x, d - 0.3)) continue;
      put({ sp: host, x, y: d, scale: rng.range(0.8, 1.15), phase: rng() * 6, flip: rng() < 0.5 ? -1 : 1 });
      have++;
    }
  }
  // (7.30.0) the reef's baked pieces: every 5-11 m where the floor is 1.5-REEF_D m deep, one of the prepared pictures
  // (assets/reef, tools/bake_reef.cjs), fixed by the world's seed; they stand on the floor, their feet in the sand
  W.reef = [];
  // (7.32.0) which water a place is: the vents' own ground, the warm reef, cold shallows, the slope, the deep
  W.zoneAt = (x, d) => {
    for (const v of W.vents) if (Math.abs(v.x - x) < 9) return 'vent';
    if (Math.abs(SEEP.x - x) < 10) return 'vent';
    return d <= REEF_D
      ? climateOk(1, x)
        ? 'reef'
        : 'cold'
      : d <= 260
        ? 'slope'
        : d <= 2900
          ? 'deep'
          : 'abyss'; /* (7.33.0) the abyssal plain: nodules, and what stands on them */
  };
  {
    const GAP = { reef: [5, 11], cold: [6, 13], slope: [9, 20], deep: [16, 40], abyss: [9, 22], vent: [3, 5] };
    for (let x = X0 + 3; x < SEA_END;) {
      const d = W.floorAt(x),
        z = W.zoneAt(x, d),
        gp = GAP[z];
      if (
        d >= 1.5 &&
        !W.rockAt(x, d - 0.3) &&
        Math.abs(W.floorAt(x + 2) - W.floorAt(x - 2)) <
          (z === 'deep'
            ? 15
            : 9) /* on faces too, up to about 65 degrees (75 in the deep, which is nearly all faces: between 1,000 and 2,600 m nothing stood at all): the piece leans with the ground */
      )
        W.reef.push({ x, y: d, z, k: Math.floor(rng() * 64), scale: rng.range(0.68, 0.95), flip: rng() < 0.5 ? -1 : 1 });
      x += rng.range(gp[0], gp[1]);
    }
    for (const vx of [...W.vents.map((v) => v.x), SEEP.x]) {
      W.reef = W.reef.filter((p) => Math.abs(p.x - vx) > 9);
      for (const dx of [-5.5, -1.5, 2.5, 6]) {
        const x = vx + dx + rng.range(-0.8, 0.8);
        W.reef.push({ x, y: W.floorAt(x), z: 'vent', k: Math.floor(rng() * 64), scale: rng.range(0.7, 1), flip: rng() < 0.5 ? -1 : 1 });
      }
    } /* every vent and the seep: its own colony, set by hand */
  }
  const clear = (s) =>
    !(s.x > BRINE.x0 && s.x < BRINE.x1) &&
    !(s.x > DAVE.x - DAVE.half - 3 && s.x < DAVE.x + DAVE.half + 3) /* (2.7.0) nothing grows on Dave's terrace */ &&
    !(s.x > STATION.x - 3 && s.x < STATION.x + 3); /* (3.0.0) the tower's foot */
  W.statics = W.statics.filter(clear);
  W.decor = W.decor.filter(clear);
  W.reef = W.reef.filter(clear);
  W.statics.sort((a, b) => a.x - b.x);
  W.decor.sort((a, b) => a.x - b.x);
  buildHabitats(W);
  return W;
}

// ---- Habitats: the places an animal can call home ----
// Every kind of place is a list of points sorted by x: a host anemone, a coral head, a sponge, a
// patch of seagrass, a stand of kelp, a crevice at the foot of a boulder, the shade under a ledge,
// a wreck, open sand, the top of the seamount, the whale fall. Reef and bottom animals pick one of
// these as their home when they appear, and stay within their own range of it.
function buildHabitats(W) {
  const H = {};
  // a home must be open water an animal can actually reach: lift it clear of rock and bottom
  const add = (kind, x, y, extra) => {
    for (let k = 0; k < 8 && (W.rockAt(x, y, 0.15) || y > W.floorAt(x) - 0.25); k++) y -= 0.4;
    if (W.rockAt(x, y, 0.15) || y > W.floorAt(x) - 0.25) return;
    (H[kind] || (H[kind] = [])).push({ kind, x, y, ...extra });
  };
  for (const s of W.statics.concat(W.decor)) {
    const id = s.sp.id,
      c = s.sp.cat || '';
    if (id === 128) add('anemone', s.x, s.y - 0.25);
    else if (id === 126 || id === 127) add('coral', s.x, s.y - 0.5);
    else if (id === 130 || id === 131) add('deepcoral', s.x, s.y - 0.6);
    else if (id === 132 || id === 133) add('sponge', s.x, s.y - 0.5);
    else if (id === 123 || id === 124) add('seagrass', s.x, s.y - 0.3);
    else if (/Coral|Anemone/.test(c) && s.y < 60) add('coral', s.x, s.y - 0.4);
  }
  for (const p of W.reef) {
    add('coral', p.x - 1.2, p.y - 0.7);
    add('coral', p.x + 1.2, p.y - 0.7);
  } /* (7.30.0) the reef's fish live round its baked pieces */
  for (const k of W.kelp) add('kelp', k.x, k.base - k.h * 0.45, { top: k.base - k.h, bottom: k.base });
  for (const rk of W.rocks) {
    if (rk.kind === 'ledge') add('ledge', (rk.x0 + rk.x1) / 2, rk.y1 + 0.6);
    else {
      // the dark gap where a boulder meets the bottom, on either side
      add('crevice', rk.x0 - 0.2, Math.min(W.floorAt(rk.x0 - 0.2), rk.y1) - 0.35);
      add('crevice', rk.x1 + 0.2, Math.min(W.floorAt(rk.x1 + 0.2), rk.y1) - 0.35);
    }
  }
  for (const w of W.wrecks) for (let k = -2; k <= 2; k++) add('wreck', w.x + k * w.len * 0.2, w.y - 2 - Math.abs(k) * 0.5);
  // open sand and mud: gentle bottom away from the reef and the kelp
  for (let x = X0 + 4; x < SEA_END; x += 7) {
    const d = W.floorAt(x);
    if (d < 2 || Math.abs(W.slopeAt(x)) > 0.7) continue;
    add('sand', x, d - 0.3);
  }
  for (let x = mapX(3112); x < mapX(3240); x += 8) add('seamount', x, W.floorAt(x) - 4);
  for (let k = -10; k <= 10; k++)
    // (7.0.6) a crowded place: many homes, always taken
    add('whalefall', W.whaleFall.x + k * 2.6, W.whaleFall.y - 5.2 - (k % 3 === 0 ? 2 : 0)); /* above the bones, which are solid */
  for (const v of W.vents) add('vent', v.x, v.y - 2);
  for (const kind in H) H[kind].sort((a, b) => a.x - b.x);
  W.habitats = H;
  // places of a kind within r metres of (x, y)
  W.homesNear = (kind, x, y, r) => {
    const L = H[kind];
    if (!L) return [];
    let lo = 0,
      hi = L.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (L[m].x < x - r) lo = m + 1;
      else hi = m;
    }
    const out = [];
    for (let i = lo; i < L.length && L[i].x <= x + r; i++) if (Math.abs(L[i].y - y) <= r) out.push(L[i]);
    return out;
  };
}

// Resolve a circle against the floor and rocks; returns pushed position and contact normal.
export function collide(W, x, y, r) {
  let nx = 0,
    ny = 0,
    hit = false;
  // floor
  const fl = W.floorAt(x);
  if (y > fl - r) {
    // approximate normal from slope
    const s = W.slopeAt(x);
    const len = Math.hypot(s, 1);
    const pen = y - (fl - r);
    nx += (s / len) * 0;
    ny -= 1;
    y -= pen;
    hit = true;
  }
  // rocks (push out along nearest edge)
  for (const rk of W.rocks) {
    if (x < rk.x0 - r || x > rk.x1 + r || y < rk.y0 - r || y > rk.y1 + r) continue;
    const inside = pointInPoly(x, y, rk.poly);
    let best = 1e9,
      bx = 0,
      by = 0;
    for (let i = 0, j = rk.poly.length - 1; i < rk.poly.length; j = i++) {
      const [cx, cy] = closestOnSeg(x, y, rk.poly[j].x, rk.poly[j].y, rk.poly[i].x, rk.poly[i].y);
      const d = Math.hypot(x - cx, y - cy);
      if (d < best) {
        best = d;
        bx = cx;
        by = cy;
      }
    }
    if (inside || best < r) {
      let dx = x - bx,
        dy = y - by;
      const d = Math.hypot(dx, dy) || 1e-6;
      dx /= d;
      dy /= d;
      if (inside) {
        dx = -dx;
        dy = -dy;
      }
      const push = inside ? best + r : r - best;
      x += dx * push;
      y += dy * push;
      nx += dx;
      ny += dy;
      hit = true;
    }
  }
  return { x, y, hit, nx, ny };
}
