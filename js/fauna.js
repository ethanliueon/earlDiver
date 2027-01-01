// Swimming life: spawns around the camera within each species' real depth range.
//  - ordinary groups: a leader and a few followers (reef fish, sharks, jellies...)
//  - bait schools: 50-180 small fish moving as one body around a moving centre; they part
//    around Earl and pull into a tight ball when a predator comes
//  - predators hunt nearby small fish and eat them
//  - everything flees the entity
import { X0 as SEA_X0 } from './mapx.js';
import { SPECIES, SPECIES_BY_ID, isSwimHab } from './species.js';
import { MORE_SPECIES } from '../data/species_more.js';
import { rarityOf, spawnLen, livesOnBottom, useUsualDepth, rarityShare } from './specimens.js';
import { clamp, lerp, fbm1, dist, smoothstep } from './util.js';
// (5.16.0) the deep's ambush hunters do not swim side to side: they hang upright in the water and drift slowly up and
// down near where they live. [which way the body points: 1 head up (anglers, viperfish), -1 mantle up and arms down (the
// squids, as filmed), how far they drift up and down]
export const UPRIGHT = {
  325: [1, 0.35],
  326: [1, 0.35],
  452: [1, 0.3],
  500: [1, 0.3],
  102: [1, 0.4],
  319: [1, 0.4],
  54: [1, 0.3],
  481: [0.6, 0.25],
  482: [
    0.6, 0.25
  ] /* (7.19.0, owner) the ribbon fish hang head up (the oarfish on end, the dealfish and crestfish leaning), swimming with the back fin */
}; // (7.4.17, owner) the giant and colossal squid no longer hang on end: they cruise level, gently tilted

// (7.19.0, owner) Animals that rest on the floor and do not cruise: the tripod fish stand on their stilts facing one way
// (into the current), the sea toad and the batfish sit on their fins, the blobfish and the flatfish lie. The figure is how
// far its middle is held above the floor, in its own lengths. Each stays where it is; disturbed, it swims off as any fish
// does and settles again where it stops.
// (7.26.1) animals that jet: their pace within one swim loop (the loop is c.phase * 0.675 turns: ten poses at nine a second, seqT = c.phase * 0.75)
const JETTERS = { octopus: 0.9, squid: 0.7, cuttle: 0.25, starfall: 0.7, nautilus: 0.5, dumbo: 0.6, vampire: 0.6 },
  jss = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
const jetMul = (c) => {
  const ph = (c.phase * 0.675) % 1,
    sq = jss(0, 0.12, ph) * (1 - jss(0.12, 0.6, ph)),
    k = JETTERS[c.sp.v.s];
  return 1 + k * (1.45 * sq - 0.52);
};
export const STAND = {
  110: 0.3,
  2110: 0.3,
  507: 0.3,
  454: 0.2,
  455: 0.05,
  451: 0.12,
  514: 0.12,
  107: 0.14,
  63: 0.04,
  64: 0.04,
  65: 0.04,
  66: 0.04,
  67: 0.04,
  252: 0.04,
  11: 0.22,
  245: 0.22,
  12: 0.3,
  247: 0.3,
  246: 0.26,
  306: 0.04,
  307: 0.04,
  308: 0.04,
  309: 0.04
};
const SWIMMERS = SPECIES.filter((s) => isSwimHab(s.v.hab));

// Bait schools by depth. Lanternfish migrate: deep by day, near the surface at night.
const BAIT = [
  { id: 48, min: 2, max: 150, n: [80, 160] }, // Atlantic herring
  { id: 49, min: 2, max: 120, n: [90, 180] }, // Pacific sardine
  { id: 50, min: 2, max: 100, n: [100, 180] }, // Northern anchovy
  { id: 51, min: 2, max: 150, n: [50, 90] }, // Atlantic mackerel
  { id: 62, min: 40, max: 400, n: [50, 90] }, // Alaska pollock
  { id: 161, min: 5, max: 350, n: [30, 50] }, // Antarctic krill (4.12.5: smaller swarms, spread wider)
  { id: 98, min: 250, max: 900, nightMin: 15, nightMax: 250, n: [30, 55] }, // spotted lanternfish
  { id: 99, min: 200, max: 600, n: [20, 40] }, // silver hatchetfish
  // (3.0.21) the twilight is the most crowded water in the sea: more kinds of school; (3.0.22) each a little smaller, for smoothness
  { id: 327, min: 250, max: 1000, n: [30, 55] }, // bristlemouth (the most numerous fish there is)
  { id: 484, min: 300, max: 650, n: [20, 40] }, // lovely hatchetfish
  { id: 450, min: 300, max: 900, nightMin: 20, nightMax: 220, n: [25, 45] } // glacier lanternfish
];

// (7.34.0, owner; docs/PLAN_SPAWN.md) THE LOOSE CROWD: the lone animals scattered all through the water (spawnGlimmer:
// most of what is met below 220 m), k how much more often each is met than any other small animal there. Each is met only
// inside its own range, so the crowd changes with depth: the twilight's lanternfish, hatchetfish and bristlemouths; from
// 1,000 m the anglemouth and bigscale with the common hunters (viperfish, triplewart seadevil); from 2,000 m blacksmelts and
// the sucker octopus; from 3,000 m the red prawn and fangtooth; from 4,000 m the cusk-eel, with the near-floor swimmers
// (grenadiers, snailfish, amphipods) over the plain
const CROWD_FILL = {
  98: 4,
  99: 4,
  327: 4,
  151: 4,
  370: 4,
  484: 4,
  450: 4,
  161: 4, // the twilight (as 3.0.22)
  525: 8,
  485: 2,
  518: 2,
  319: 2.5,
  323: 2,
  523: 1.5,
  329: 1.5,
  150: 1,
  176: 1.5,
  407: 1.5, // 1,000-2,000 m
  516: 4,
  474: 2, // from 2,000 m
  497: 5,
  510: 2, // from 3,000 m
  332: 3, // from 4,000 m
  334: 2,
  333: 2,
  460: 1,
  459: 1,
  489: 2,
  490: 3,
  491: 3,
  493: 2.5,
  496: 3,
  562: 1.5,
  383: 1 // near-floor swimmers
};
// (7.34.0, owner) the near-floor swimmers: real grenadiers, cusk-eels, snailfish, scavenging amphipods and cirrate octopuses
// swim free above the floor, so they are met up to 500 m above it (as often as beside it in the lowest 250 m, fading to
// none at 500 m), not only within 25 m of it
const NEAR_FLOOR = new Set([333, 334, 460, 459, 489, 490, 491, 493, 496, 562, 383, 109, 520, 504, 505, 509, 540, 541, 539, 146, 492]);
const floorK = (sp, above) => (!NEAR_FLOOR.has(sp.id) ? 1 : above <= 250 ? 1 : Math.max(0, 1 - (above - 250) / 250));
// below 4,000 m the trench's own animals grow commoner toward the pit, so the deepest water is the richest (7.3.7)
const TRENCH_KIN = new Set([491, 493, 509, 490]);
// (7.9.12, owner) regions read from the map's profile: each kind more or less common in each, none banned. The seamount
// (Station 7 and Dave's on its flanks) is the mid-game hunting ground; the home water eases a diver in (big animals
// only less often); the deep plain and the trench are empty and hostile
const regionOf = (x) =>
  x >= 4700 ? 'shelf' : x >= 4300 ? 'slope' : x >= 3650 ? 'basin' : x >= 3350 ? 'seamount' : x >= 2970 ? 'plain' : x >= 2280 ? 'trench' : 'west';
function regionK(sp, x) {
  const R = regionOf(x),
    big = sp.len > 2.5,
    shark = /Shark/.test(sp.cat || ''),
    orca = sp.id === 187,
    bill = /Swordfish|Marlin|Sailfish/.test(sp.name),
    pel = sp.v.hab === 'pelagic';
  if (R === 'shelf') return shark ? 0.6 : big ? 0.6 : orca ? 0.7 : 1;
  if (R === 'slope') return shark ? 0.8 : big ? 0.8 : 1;
  if (R === 'seamount') return shark ? 1.8 : orca ? 1.6 : bill ? 1.6 : pel ? 1.3 : 1;
  if (R === 'plain' || R === 'trench') return shark || big || orca ? 0.5 : 1;
  return 1;
}
function depthBoost(sp, y) {
  return TRENCH_KIN.has(sp.id) ? 1 + 4 * smoothstep(4000, 4800, y) : 1;
}
// (7.34.0, owner; docs/PLAN_SPAWN.md) ONE RANGE PER ANIMAL. The range its journal shows is where it is met and what sets
// its price: inside it, common (busiest through its middle and lower part); above it, now and then a stray that thins
// fast; below it, never. A range that runs below the map's floor (5,100 m) is squeezed to end there (gameBand). RANGE sets
// it outright for the animals the 7.34.0 pass moved, from their real records; the rest keep their everyday band (CORE,
// or a species' own core), or for a deep animal with only its recorded extremes the stretch where most are caught
const RANGE = {
  98: [450, 1000],
  450: [500, 1400],
  327: [450, 1300],
  370: [500, 2200],
  176: [700, 2400],
  407: [600, 3000], // twilight and its tails
  525: [800, 2700],
  485: [900, 3000],
  518: [800, 2600],
  319: [900, 2800],
  323: [800, 2000],
  523: [900, 2800],
  329: [700, 2000],
  150: [600, 1200],
  516: [1800, 4800],
  474: [1800, 3900],
  497: [2600, 5100],
  510: [2400, 4800],
  332: [3600, 5100],
  334: [900, 2800],
  489: [2000, 4200],
  490: [3000, 5100],
  491: [4200, 5100],
  493: [4200, 5100],
  496: [2800, 5100],
  562: [2500, 4500],
  383: [2500, 5100],
  326: [2500, 4800],
  461: [2500, 4600],
  513: [2000, 4200],
  320: [2000, 3800],
  146: [2500, 4000],
  539: [2500, 4300], // deep exotics, their real depths
  506: [3000, 4000],
  508: [3500, 4500],
  499: [3500, 4500],
  500: [3700, 4300],
  501: [4000, 5000],
  498: [4000, 5000],
  502: [4500, 5000] // the undocumented, in the abyss
};
const SEA_FLOOR = 5100,
  squeeze = (r) => (r[1] > SEA_FLOOR ? [(r[0] * SEA_FLOOR) / r[1], SEA_FLOOR] : r);
// an animal's recorded extremes, squeezed into this sea the same way
const REC = new Map();
export const recOf = (sp) => {
  let q = REC.get(sp.id);
  if (!q) {
    q = squeeze([sp.dmin, sp.dmax]);
    REC.set(sp.id, q);
  }
  return q;
};
const inRec = (sp, y) => {
  const q = recOf(sp);
  return y >= q[0] && y <= q[1];
};
export function usualDepth(sp) {
  const kin = sp.legendOf || sp.id;
  let lo, hi;
  if (RANGE[kin]) [lo, hi] = RANGE[kin];
  else {
    const core = CORE[kin],
      day = core || [sp.dmin, sp.dmax],
      deepKind = day[0] >= 150 || sp.cat === 'Deep Sea Fish';
    lo = day[0];
    hi = day[1];
    if (DEEP_HUNTER(sp)) {
      lo = Math.max(lo, 500);
      hi = Math.max(hi, lo + 100, Math.min(sp.dmax, 3000));
    } // (3.0.21) the deep's hunters never above 500 m, and down to 3,000 m
    // (3.7.3) a deep animal's journal shows the stretch where most are met: from a third of the way down its band to near
    // its foot (7.34.0: kept as it was, so no price moves but for the animals moved on purpose)
    if (deepKind) {
      const R = rarityOf(sp);
      if (R && R.i >= 2) lo = Math.max(lo, 100);
      const a = lo + (hi - lo) * 0.33,
        b = lo + (hi - lo) * 0.95;
      lo = a;
      hi = b;
    } else if (!core && hi > lo * 4 + 60) hi = lo + (hi - lo) * 0.6; // a wide recorded range, no everyday band: its upper part
    [lo, hi] = squeeze([lo, hi]);
  }
  const nice = (v) =>
    v < 20
      ? Math.round(v)
      : v < 100
        ? Math.round(v / 5) * 5
        : v < 300
          ? Math.round(v / 10) * 10
          : v < 1000
            ? Math.round(v / 50) * 50
            : Math.round(v / 100) * 100;
  lo = nice(lo);
  hi = Math.max(lo + 1, nice(hi));
  return [lo, hi];
}
// (7.3.0) prices follow it (specimens.js depthCurve); called when this module has loaded, below
const DEEP_HUNTER = (sp) =>
  sp.cat === 'Deep Sea Fish' &&
  /viper|dragon|angler|seadevil|sea devil|football|fangtooth|sabertooth|daggertooth|snaggletooth|gulper|swallower|loosejaw|barbeled|dreamer|wolftrap|fanfin|whipnose/i.test(
    sp.name
  );
// Species that migrate up toward the surface at night and back down by day.
const MIGRATORS = new Set([98, 99, 102, 103, 105, 148, 150, 151, 161, 88, 104, 90, 42]);
// Where an animal actually lives, when the recorded range (the deepest and shallowest it was ever
// found) is far wider than its everyday one. Day ranges; NIGHT is where night migrators rise to.
const CORE = {
  188: [3000, 5100], // abyssal sleeper shark (3.0.37): everywhere below 3,000 m, never above it
  319: [500, 1500], // Pacific viperfish (3.0.21)
  487: [500, 1500], // highfin dragonfish (3.0.21)
  67: [30, 200], // monkfish: a shelf fish on the bottom, not one of the deep anglers (3.0.21)
  99: [200, 600], // silver hatchetfish (by day)
  98: [300, 1000],
  162: [400, 2140],
  110: [1000, 4720],
  107: [600, 1200],
  100: [600, 2500], // humpback anglerfish: adults mostly 1,000-2,000 m, rarely above 500
  101: [500, 2000], // fangtooth
  102: [500, 1500], // Sloane's viperfish (by day)
  103: [500, 1500], // black dragonfish (by day)
  90: [600, 1200], // cookiecutter shark (by day)
  86: [270, 1300], // goblin shark
  87: [500, 1000], // frilled shark
  89: [180, 1100], // bluntnose sixgill
  75: [300, 2500], // Patagonian toothfish
  54: [200, 1000], // giant oarfish
  // the rest of the deep: where each is usually met, not the extremes ever recorded
  104: [600, 800],
  105: [700, 2000],
  106: [900, 2500],
  108: [150, 300],
  109: [500, 2500],
  111: [100, 900],
  73: [300, 1500],
  74: [500, 1500],
  85: [200, 1500],
  88: [100, 500],
  97: [50, 500],
  141: [200, 700],
  146: [1500, 4000],
  149: [400, 1000],
  150: [600, 1000],
  151: [200, 400],
  148: [200, 700],
  176: [500, 1500],
  178: [300, 1000],
  // open-ocean giants: they can dive deep, but they are mostly met near the top
  39: [0, 500],
  40: [0, 150],
  41: [0, 200],
  42: [300, 600],
  43: [0, 100],
  44: [0, 200],
  46: [0, 400],
  53: [50, 400],
  76: [0, 250],
  77: [0, 300],
  78: [0, 150],
  79: [0, 300],
  82: [0, 500],
  83: [0, 350],
  84: [0, 200],
  91: [0, 120],
  // cold-water bottom fish
  60: [20, 300],
  61: [40, 300],
  62: [30, 300],
  68: [10, 300],
  69: [50, 400],
  70: [20, 500],
  59: [20, 200],
  // reef fish recorded deep but at home in the shallows
  4: [3, 60],
  10: [1, 50],
  30: [20, 120],
  15: [1, 60]
};
// night migrators: where they rise to after dark
const NIGHT = {
  99: [80, 400],
  102: [350, 900],
  103: [350, 800],
  90: [150, 600],
  42: [0, 100],
  148: [0, 200],
  151: [100, 400],
  88: [10, 60],
  105: [500, 1500]
};
// How likely an animal is to be met at depth y: best through the middle of its everyday range,
// a little less at its edges, and outside it rare (rarer the further out) - but never impossible
// within the depths it has really been recorded at.
// Never flee from Earl: drifters, slow or curious animals, and the things that might attack him.
const NO_FLEE = new Set([
  46, 77, 84, 88, 31, 32, 33, 183, 107, 100, 67, 12, 11, 141, 184, 185, 186, 187, 76, 78, 82, 83, 80, 42, 43, 44, 148, 89, 85, 188
]);
const DIVE_SPEED = 1.68; // Earl's speed: fish escape at 0.55-1.5x it
// genuinely fast swimmers: may burst to 1.5x Earl's speed (swordfish, sailfish, marlin, tunas,
// mako, wahoo, mahi-mahi, dolphins, orca). Everything else is slower than a diver can sprint.
const FAST = new Set([42, 43, 44, 39, 40, 41, 82, 52, 45, 185, 186, 187]);

// Predators that hunt small fish (ids from the species list).
// (7.13.1, P10) an anglerfish taking a lanternfish: harmless to him
const DEEP_HUNTERS = new Set(['angler', 'viper', 'fangtooth', 'dragon', 'swallower', 'gulper']);
const PREDATORS = new Set([35, 36, 37, 39, 40, 41, 42, 43, 44, 45, 52, 53, 76, 78, 79, 82, 83, 148, 30, 31, 32, 34, 68, 102]);

// ---- Where each animal lives ----
// k: the kinds of place it can call home (see buildHabitats in world.js); r: how far it strays from
// home (metres); hide: (v2.0.14: no longer used: nothing tucks itself away out of reach; a frightened
// reef fish darts off like any other);
// act: 'day' animals rest in their home at night, 'night' animals by day; ('any' never rests).
const HOME = {
  1: { k: ['anemone'], r: 1.2, hide: 1, act: 'day' }, // clownfish: never far from its anemone
  2: { k: ['coral'], r: 14, hide: 1, act: 'day' },
  3: { k: ['coral'], r: 12, hide: 1, act: 'day' }, // tangs graze the reef
  4: { k: ['coral'], r: 10, hide: 1, act: 'day' }, // moorish idol
  5: { k: ['coral', 'sponge'], r: 10, hide: 1, act: 'day' },
  6: { k: ['coral', 'sponge'], r: 10, hide: 1, act: 'day' }, // angelfish
  7: { k: ['coral'], r: 7, hide: 1, act: 'day' },
  8: { k: ['coral'], r: 8, hide: 1, act: 'day' }, // butterflyfish
  9: { k: ['coral'], r: 1.5, hide: 1, act: 'night' }, // mandarinfish: out at dusk, in the rubble
  10: { k: ['ledge', 'crevice', 'coral', 'wreck'], r: 5, hide: 0, act: 'night' }, // lionfish hunt at night, hang under ledges by day
  13: { k: ['coral'], r: 18, hide: 1, act: 'day' },
  14: { k: ['coral'], r: 30, hide: 1, act: 'day' }, // parrotfish (sleep in crevices)
  15: { k: ['coral'], r: 30, hide: 0, act: 'day' }, // humphead wrasse
  16: { k: ['coral'], r: 2.5, hide: 1, act: 'day' }, // cleaner wrasse at its cleaning station
  17: { k: ['ledge', 'crevice', 'coral'], r: 1.5, hide: 1, act: 'any' }, // royal gramma, under its overhang
  18: { k: ['coral'], r: 6, hide: 1, act: 'day' },
  19: { k: ['crevice', 'ledge', 'coral'], r: 8, hide: 1, act: 'night' },
  20: { k: ['seagrass', 'coral', 'sand'], r: 8, hide: 1, act: 'day' },
  21: { k: ['coral', 'sand'], r: 14, hide: 0, act: 'day' },
  22: { k: ['coral'], r: 10, hide: 1, act: 'day' },
  23: { k: ['crevice', 'ledge', 'coral'], r: 1.2, hide: 1, act: 'night', night: 8 }, // morays: head out of a hole by day, hunt at night
  24: { k: ['crevice', 'ledge', 'coral'], r: 1.4, hide: 1, act: 'night', night: 10 },
  25: { k: ['crevice', 'sand'], r: 0.8, hide: 1, act: 'any' }, // ribbon eel in its burrow
  27: { k: ['coral', 'wreck'], r: 6, hide: 1, act: 'day' },
  28: { k: ['coral'], r: 3.5, hide: 1, act: 'day' }, // chromis hover over one coral head
  29: { k: ['ledge', 'coral', 'wreck'], r: 6, hide: 0, act: 'night', night: 20 }, // grunts school under ledges by day, forage at night
  30: { k: ['wreck', 'ledge', 'crevice'], r: 25, hide: 0, act: 'any' },
  31: { k: ['crevice', 'ledge', 'coral', 'wreck'], r: 7, hide: 1, act: 'any' },
  32: { k: ['wreck', 'ledge', 'crevice'], r: 10, hide: 1, act: 'any' },
  33: { k: ['wreck', 'ledge'], r: 10, hide: 1, act: 'any' },
  34: { k: ['coral', 'crevice'], r: 9, hide: 1, act: 'day' },
  35: { k: ['coral', 'wreck'], r: 45, hide: 0, act: 'any' }, // barracuda patrol the reef edge
  36: { k: ['coral', 'wreck', 'ledge'], r: 70, hide: 0, act: 'any' },
  37: { k: ['coral', 'wreck'], r: 60, hide: 0, act: 'any' },
  38: { k: ['wreck', 'seagrass', 'coral'], r: 40, hide: 0, act: 'any' },
  58: { k: ['kelp', 'crevice'], r: 30, hide: 0, act: 'any' },
  59: { k: ['sand', 'wreck', 'kelp'], r: 20, hide: 0, act: 'any' },
  60: { k: ['sand', 'crevice', 'wreck'], r: 35, hide: 0, act: 'any' },
  61: { k: ['sand'], r: 35, hide: 0, act: 'any' },
  68: { k: ['crevice', 'ledge', 'kelp'], r: 8, hide: 1, act: 'any' },
  69: { k: ['crevice', 'ledge'], r: 5, hide: 1, act: 'any' },
  70: { k: ['crevice', 'ledge'], r: 3, hide: 1, act: 'any' }, // wolffish in its den
  71: { k: ['kelp', 'crevice'], r: 20, hide: 1, act: 'day' },
  72: { k: ['kelp', 'crevice'], r: 3, hide: 1, act: 'day' }, // garibaldi guard a patch
  74: { k: ['seamount', 'deepcoral'], r: 60, hide: 0, act: 'any' }, // orange roughy gather over seamounts
  80: { k: ['coral', 'seagrass'], r: 60, hide: 0, act: 'any' }, // blacktip reef shark
  81: { k: ['ledge', 'crevice', 'wreck'], r: 8, hide: 0, act: 'night', night: 40 }, // nurse sharks rest under ledges by day
  92: { k: ['sand', 'seagrass', 'coral'], r: 40, hide: 0, act: 'any' },
  93: { k: ['sand'], r: 15, hide: 0, act: 'any' },
  94: { k: ['coral', 'sand'], r: 4, hide: 1, act: 'any' },
  95: { k: ['sand'], r: 6, hide: 0, act: 'night' },
  96: { k: ['sand', 'seagrass'], r: 30, hide: 0, act: 'any' },
  108: { k: ['ledge', 'crevice'], r: 6, hide: 1, act: 'night', night: 30 }, // coelacanths: caves on steep walls by day
  111: { k: ['whalefall', 'sand'], r: 15, hide: 0, act: 'any' }, // hagfish at the whale fall
  89: { k: ['whalefall', 'ledge'], r: 60, hide: 0, act: 'night', night: 120 },
  // (7.0.6) the whale fall's crowd at its depth: hagfish knotted in the carcass, grenadiers and rattails circling,
  // sea spiders and amphipods picking the bones
  504: { k: ['whalefall'], r: 10, hide: 0, act: 'any' },
  490: { k: ['whalefall', 'sand'], r: 18, hide: 0, act: 'any' },
  489: { k: ['whalefall', 'sand'], r: 18, hide: 0, act: 'any' },
  334: { k: ['whalefall', 'sand'], r: 20, hide: 0, act: 'any' },
  440: { k: ['whalefall'], r: 6, hide: 0, act: 'any' },
  115: { k: ['kelp', 'seagrass'], r: 2, hide: 0, act: 'any' },
  116: { k: ['kelp', 'seagrass'], r: 2, hide: 0, act: 'any' }, // seadragons
  117: { k: ['seagrass', 'coral'], r: 2, hide: 1, act: 'any' },
  140: { k: ['coral'], r: 5, hide: 0, act: 'night' },
  141: { k: ['ledge', 'crevice'], r: 40, hide: 0, act: 'any' }, // nautilus on the steep wall
  147: { k: ['seagrass', 'sand', 'coral'], r: 8, hide: 1, act: 'any' },
  183: { k: ['seagrass', 'coral'], r: 45, hide: 0, act: 'any' } // green turtles graze seagrass, rest under ledges
};
// Open-ocean animals: they turn up only over deep water, away from the beach and the reef.
const OFFSHORE = new Set([39, 40, 41, 42, 43, 44, 45, 46, 52, 53, 54, 76, 77, 78, 79, 82, 83, 84, 88, 90, 91, 148, 149, 184, 187]);
export const homeOf = (sp) => HOME[sp.id] || null;
// Warm-water reef animals live only on the tropical reefs (the reef by the beach, the wall's cap);
// cold-water animals keep to the kelp, the shelf and the deep, never the coral reef.
const TROPICAL = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 80, 92, 93, 94, 96,
  140, 183
]);
const COLD = new Set([58, 59, 60, 61, 68, 69, 70, 71, 72, 73, 75, 115, 116]);
const onTropicalReef = (x) => x > 4900 || x < SEA_X0 + 34;
// warm and cold water for anything else that needs it (traps): crabs and lobsters too
const COLD_BOTTOM = new Set([152, 154, 155, 156]),
  WARM_BOTTOM = new Set([153, 144, 145, 159, 160]);
// The everyday crowd of each deep zone: met five to ten times as often as the other deep animals, so
// the twilight is lanternfish and hatchetfish, the midnight zone red shrimp, jellies and grenadiers, the
// abyss and the trench grenadiers, cusk-eels, tripod fish and sea pigs, and an exotic stays an event.
const CROWD = {
  98: 14,
  99: 10,
  327: 16,
  151: 10,
  370: 12,
  352: 4,
  484: 10,
  // twilight: lanternfish, hatchetfish, bristlemouth, firefly squid, red shrimp, strawberry squid, lovely hatchetfish, glacier lanternfish (3.0.21:
  // twice as common, to fill the water)
  450: 12,
  176: 4,
  407: 5,
  109: 4,
  333: 5,
  334: 5,
  338: 4,
  383: 3, // midnight: Atolla and helmet jellies, grenadiers, slickhead, swimming sea cucumber
  332: 5,
  110: 5,
  170: 4 // abyss and trench: cusk-eel, tripod fish, sea pig
};
// the species added since (data/species_more.js) say for themselves where and how they live
for (const m of MORE_SPECIES) {
  const x = m.x;
  if (x.home) HOME[m.id] = x.home;
  if (x.warm) TROPICAL.add(m.id);
  if (x.cold) COLD.add(m.id);
  if (x.core) CORE[m.id] = x.core;
  if (x.off) OFFSHORE.add(m.id);
  if (x.mig) MIGRATORS.add(m.id);
  if (x.aggro || x.protect) NO_FLEE.add(m.id);
  if (x.crowd) CROWD[m.id] = x.crowd;
}
export const climateOk = (id, x) =>
  !((TROPICAL.has(id) || WARM_BOTTOM.has(id)) && !onTropicalReef(x)) && !((COLD.has(id) || COLD_BOTTOM.has(id)) && onTropicalReef(x));

function habitatOk(sp, x, y, W) {
  const fl = W.floorAt(x);
  const above = fl - y;
  if (above < 0.5) return false;
  if (W.rockAt(x, y, 1)) return false;
  if (NEAR_FLOOR.has(sp.id)) return above <= 500; // (7.34.0) the near-floor swimmers rise up to 500 m off it
  switch (sp.v.hab) {
    case 'reef':
      return false; // reef animals appear only around a home of their own (see HOME)
    case 'floor-swim':
      return above < 3;
    case 'demersal':
      return above < 25;
    case 'drift-low':
      return above < 4;
    case 'surface':
      return y < 3;
    default:
      return true;
  }
}
// how often a species is met: smaller, schooling animals more, and above all the rarer the less
// (common 1, uncommon 0.4, rare 0.14, exotic 0.05, legendary 0.012: see RARITY in specimens.js).
// Big animals and sharks are mostly exotic already, so their own penalty is lighter than it was.
// (claude-polish) the bottom of the sea is richer: below 2,500 m the rare and exotic animals turn up more often,
// up to three times as often by 4,000 m (the deepest water was emptier, and paid less than the plain above it)
const richK = (sp, y) => {
  if (y <= 2500) return 1;
  const i = rarityOf(sp).i;
  return i === 2 || i === 3 ? 1 + 2 * Math.min(1, (y - 2500) / 1500) : 1;
};
const WEIGHT = new Map();
function weightOf(sp) {
  let w = WEIGHT.get(sp.id);
  if (w !== undefined) return w;
  w = 1 / (0.6 + sp.len * 0.7);
  if (sp.len > 6 && !sp.giant)
    w *= 0.4; // giants are rare encounters
  else if (sp.len > 2.5 && !sp.giant) w *= 0.7;
  if (sp.v.hab === 'reef') w *= 2.2;
  if (sp.v.sch > 4) w *= 1.6;
  if (/Shark/.test(sp.cat)) w *= 0.6;
  w *= rarityOf(sp).spawn;
  w *= CROWD[sp.id] || 1;
  if (PREDATORS.has(sp.id)) w *= 1.4; // keep some hunters around the bait
  WEIGHT.set(sp.id, w);
  return w;
}

export class Fauna {
  constructor(W, rng) {
    this.W = W;
    this.rng = rng;
    this.list = [];
    this.spawnT = 0;
    this.baitT = 0;
    this.groupId = 1;
    this.schools = new Map(); // gid -> school centre state (bait schools only)
    this.puffs = []; // little clouds of scales where something was eaten
  }
  // target number of ordinary groups near the camera (less life the deeper you go)
  targetCount(depth, dread, openWater) {
    // (2.3.1: the deep a little livelier - every animal there is small and dark, so a few more groups are
    // needed for any to pass through the lights; open water only thins the shallows)
    // (7.9.12, owner) the twilight the busiest water, thinning below 1,000 m, sparse below 3,000 m
    let base = depth < 60 ? 9 : depth < 1000 ? 7 : depth < 1800 ? 4 : depth < 3000 ? 3 : 2;
    if (openWater && depth < 200) base = Math.max(2, base - 1);
    return Math.round(base * (1 - dread * 0.95));
  }
  baitTarget(depth, dread) {
    // (4.12.5) one school at a time, fewer everywhere // (3.0.26) two schools through the twilight; the rest of its life comes singly // (7.9.12,
    // owner) two again through the twilight
    const base = depth < 150 ? 1 : depth < 1000 ? 2 : 0;
    return Math.round(base * (1 - dread));
  }
  groupCount() {
    const s = new Set();
    for (const c of this.list) if (!this.schools.has(c.gid) && !c.home && !c.glimmer) s.add(c.gid);
    return s.size;
  }

  // Residents: every home near the camera is looked at once. It is taken by a species that lives in
  // that kind of place (or left empty), and keeps the same tenant every time you come back. Homes
  // ahead are filled while they are still out of sight; on arriving somewhere new, what's in view too.
  settle(cam) {
    const W = this.W,
      rng = this.rng,
      H = W.habitats;
    if (!H) return;
    const jumped = !this.lastCam || Math.abs(cam.x - this.lastCam.x) > cam.w || Math.abs(cam.y - this.lastCam.y) > cam.h;
    this.lastCam = { x: cam.x, y: cam.y };
    const live = new Set();
    let residents = 0;
    for (const c of this.list) {
      live.add(c.gid);
      if (c.home) residents++;
    }
    this.reefy = residents > 40; // a crowded reef: one bait school instead of two
    const FILL = {
      anemone: 0.9,
      coral: 0.45,
      sponge: 0.3,
      seagrass: 0.3,
      kelp: 0.1,
      crevice: 0.15,
      ledge: 0.3,
      wreck: 0.8,
      sand: 0.1,
      seamount: 0.35,
      deepcoral: 0.2,
      whalefall: 1,
      vent: 0
    };
    const rx = cam.w * 1.4,
      ry = cam.h * 1.4;
    for (const kind in H) {
      const p = FILL[kind] || 0;
      if (!p) continue;
      for (const h of W.homesNear(kind, cam.x, cam.y, Math.max(rx, ry))) {
        if (Math.abs(h.x - cam.x) > rx || Math.abs(h.y - cam.y) > ry) continue;
        if (h.occ && live.has(h.occ)) continue;
        const inView = Math.abs(h.x - cam.x) < cam.w / 2 + 2 && Math.abs(h.y - cam.y) < cam.h / 2 + 2;
        if (inView && !jumped) continue; // never pop into sight
        if (h.res === undefined) {
          h.res = 0;
          if (rng() < p) {
            const cands = SWIMMERS.filter((s) => {
              const R = HOME[s.id];
              return (
                R &&
                R.k.includes(kind) &&
                h.y >= s.dmin &&
                h.y <= s.dmax &&
                !(TROPICAL.has(s.id) && !onTropicalReef(h.x)) &&
                !(COLD.has(s.id) && onTropicalReef(h.x))
              );
            });
            if (cands.length) {
              const wt = (c) => weightOf(c) * this.depthPref(c, h.x, h.y, this.night) * richK(c, h.y);
              let tot = 0;
              for (const c of cands) tot += wt(c);
              let r = rng() * tot;
              for (const c of cands) {
                r -= wt(c);
                if (r <= 0) {
                  h.res = c.id;
                  break;
                }
              }
              if (!h.res) h.res = cands[0].id;
            }
          }
        }
        if (!h.res || residents > 60) continue;
        this.reefy = true;
        residents += this.house(SPECIES_BY_ID[h.res], h);
      }
    }
  }
  house(sp, home) {
    const rng = this.rng,
      W = this.W,
      H = HOME[sp.id];
    const n = Math.max(1, Math.min(12, Math.round((sp.v.sch || 1) * rng.range(0.5, 1.1))));
    const gid = this.groupId++;
    home.occ = gid;
    const spread = Math.min(1, H.r / 6);
    for (let i = 0; i < n; i++) {
      const k = Math.max(1, sp.len * 0.7);
      const ox = rng.range(-1, 1) * Math.min(8, 0.9 + n * 0.18) * k * spread,
        oy = rng.range(-1, 1) * Math.min(4, 0.6 + n * 0.09) * k * spread; // (4.12.5) spread wider
      const x = home.x + ox;
      // day-active reef fish are met out in the water, 3-15 m above the seabed; the rest at home
      const yHome = sp.v.hab === 'reef' && H.act !== 'night' ? Math.max(1.2, W.floorAt(x) - rng.range(3, 15)) : home.y + oy;
      const f = this.makeFish(sp, x, Math.max(0.5, Math.min(yHome, W.floorAt(x) - 0.4)), rng() < 0.5 ? 1 : -1, gid, i === 0);
      f.home = home;
      f.homeR = H.r <= 2 ? H.r : H.r * 1.6;
      f.hide = false; // (roamers range wider than the bare minimum)
      f.act = H.act;
      f.nightR = H.night || H.r * 1.6;
      f.tT = rng.range(0, 3);
      this.list.push(f);
    }
    return n;
  }

  pickSpawnPoint(cam) {
    const rng = this.rng;
    const side = rng() < 0.5 ? -1 : 1;
    // (2.3.1) in the deep, where everything is slow and small, groups start nearer the edge of the view and
    // nearer its middle height, so they drift through the lights instead of passing unseen above or below
    const deep = cam.y > 300;
    let x = cam.x + side * (cam.w / 2 + (deep ? rng.range(3, 14) : rng.range(4, 30)));
    let y = cam.y + (deep ? rng.range(-cam.h * 0.5, cam.h * 0.5) : rng.range(-cam.h * 0.9, cam.h * 0.9));
    if (rng() < 0.3) {
      x = cam.x + rng.range(-cam.w, cam.w);
      y = cam.y + (rng() < 0.5 ? -1 : 1) * (cam.h / 2 + rng.range(4, 18));
    }
    return { x, y, side };
  }

  trySpawn(cam, dread) {
    const rng = this.rng,
      W = this.W;
    const { x, y, side } = this.pickSpawnPoint(cam);
    if (x < SEA_X0 + 2 || x > 4966 || y < 0.6) return; // (7.4.17) nothing past the end of the sea (the island's pool stays empty)
    // which homes are free: one group to a home (an anemone holds one family of clownfish)
    const live = new Set();
    for (const c of this.list) live.add(c.gid);
    const homes = new Map();

    const floorHere = W.floorAt(x);
    const cands = SWIMMERS.filter((s) => {
      if (HOME[s.id]) return false; // reef and bottom animals are residents of their homes (see settle)
      if (OFFSHORE.has(s.id) && floorHere < 90) return false; // open-ocean animals: only over deep water
      // (and in its own climate) // within what has ever been recorded (how likely: depthPref)
      return inRec(s, y) && habitatOk(s, x, y, W) && climateOk(s.id, x) && this.depthPref(s, x, y, this.night) > 0;
    });
    if (!cands.length) return;
    const wOf = (c) => {
      // (7.3.7) (7.9.12: by region) (7.34.0: near-floor swimmers thin above 250 m)
      let w = weightOf(c) * this.depthPref(c, x, y, this.night) * richK(c, y) * depthBoost(c, y) * regionK(c, x) * floorK(c, floorHere - y);
      if (this.bleeding && /Shark/.test(c.cat)) w *= 3; // blood in the water
      if (this.night && /Shark/.test(c.cat)) w *= 1.6; // sharks hunt at night
      if (c.id === 185 || c.id === 186) w *= 2.5; // dolphin pods are fairly common near the surface
      if (c.id === 187) w *= 4;
      if (c.id === 184) w *= y > 250 ? 14 : 2; // sperm whales hunt in the deep
      return w;
    };
    // (7.3.0, owner) what is met everywhere: exotics (undocumented with them) 3 %, legendaries 0.05 %, the rest as they come
    const pool = rarityShare(cands.map((c) => [c, wOf(c)]));
    // (7.3.6, owner) the abyssal sleeper shark (9 m, camera only) is half a percent of what is met below 3,000 m, not a
    // share of the exotics' 3 % (few exotics live that deep, so it took a large slice of it)
    {
      const i = pool.findIndex(([c]) => c.id === 188);
      if (i >= 0) {
        let rest = 0;
        for (const [c, w] of pool) if (c.id !== 188) rest += w;
        pool[i] = [pool[i][0], y >= 3000 && rest > 0 ? (rest * 0.005) / 0.995 : 0];
      }
    }
    let tot = 0;
    for (const [, w] of pool) tot += w;
    let r = rng() * tot,
      sp = cands[0];
    for (const [c, w] of pool) {
      r -= w;
      if (r <= 0) {
        sp = c;
        break;
      }
    }
    // (4.12.5) smaller groups; (7.34.0, owner) an exotic, a legend or an undocumented animal always alone; below 1,000 m
    // nothing schools (no light to school by): two or three at most
    const R0 = rarityOf(sp),
      n = R0 && R0.i >= 3 ? 1 : Math.max(1, Math.min(y > 1000 ? 3 : 14, Math.round((sp.v.sch || 1) * rng.range(0.35, 0.8))));
    const gid = this.groupId++;
    const dir = side < 0 ? 1 : -1;
    const home = homes.get(sp.id) || null,
      H = HOME[sp.id];
    if (home) home.occ = gid;
    // a homebound group starts around its home, spread no wider than its range
    const cx = home ? home.x : x,
      cy = home ? home.y : y,
      spread = home ? Math.min(1, H.r / 6) : 1;
    for (let i = 0; i < n; i++) {
      const k = Math.max(1, sp.len * 0.7); // big animals spawn a body-length or so apart
      const ox = rng.range(-1, 1) * Math.min(6, 0.6 + n * 0.12) * k * spread,
        oy = rng.range(-1, 1) * Math.min(3, 0.4 + n * 0.06) * k * spread;
      const f = this.makeFish(sp, cx + ox, Math.max(0.5, Math.min(cy + oy, W.floorAt(cx + ox) - 0.4)), dir, gid, i === 0);
      if (home) {
        f.home = home;
        f.homeR = H.r;
        f.hide = false;
        f.act = H.act;
        f.nightR = H.night || H.r * 1.6;
        f.tT = 0;
      }
      this.list.push(f);
    }
  }

  trySpawnBait(cam, night) {
    const rng = this.rng,
      W = this.W;
    const { x, y, side } = this.pickSpawnPoint(cam);
    if (x < SEA_X0 + 5 || x > 4975 || y < 2) return;
    const fl = W.floorAt(x);
    if (fl - y < 8) return;
    const opts = BAIT.filter((b) => {
      const lo = night && b.nightMin !== undefined ? b.nightMin : b.min;
      const hi = night && b.nightMax !== undefined ? b.nightMax : b.max;
      return y >= lo && y <= hi;
    });
    if (!opts.length) return;
    const b = rng.pick(opts);
    const sp = SPECIES_BY_ID[b.id];
    const n = Math.round(rng.int(b.n[0], b.n[1]) * 0.42); // (4.12.5) well under half the table: still a school, far cheaper to draw
    const gid = this.groupId++;
    const dir = side < 0 ? 1 : -1;
    // spacing: about a body length and a half between fish, never tighter than ~15 cm (tiny
    // krill and lanternfish otherwise merge into one solid blob)
    const baseR = Math.sqrt(n) * Math.max(sp.len, 0.16) * 1.5 + 1; // (4.12.5) looser: more water between the fish. (6.5.7) looser again
    this.schools.set(gid, {
      sp,
      x,
      y,
      vx: dir * 0.6,
      vy: 0,
      dir,
      n,
      r: baseR,
      baseR,
      wob: rng() * 100,
      threat: 0,
      turnTime: -99,
      turnT: rng.range(15, 40),
      lo: night && b.nightMin !== undefined ? b.nightMin : b.min,
      hi: night && b.nightMax !== undefined ? b.nightMax : b.max
    });
    for (let i = 0; i < n; i++) {
      // (6.5.1) evenly spaced places, filling the school's oval from the middle out (a sunflower's pattern, each fish its
      // own distance from its neighbours, a little loose): random places left clumps, near-overlaps and lines
      const a = i * 2.39996 + (rng() - 0.5) * 0.5,
        rr = Math.min(1, Math.sqrt((i + 0.5) / n) * (0.94 + rng() * 0.1));
      const c = this.makeFish(sp, x + Math.cos(a) * rr * baseR * 1.8, y + Math.sin(a) * rr * baseR, dir, gid, false);
      c.ox = Math.cos(a) * rr;
      c.oy = Math.sin(a) * rr;
      c.speed = clamp(0.6 + sp.len * 3, 0.6, 1.8); // (5.7.3) back to version 4's
      c.hvy = 0;
      c.flash = 0;
      c.turnedAt = -99;
      this.list.push(c);
    }
  }

  makeFish(sp, x, y, dir, gid, leader) {
    const rng = this.rng;
    const len = spawnLen(sp, () => rng.range(0, 1)),
      hab = sp.v.hab; // (6.2.0) within about 15 % of its species, never over 4 m if it is under
    // cruising at roughly one body length a second (bounded), much slower for drifters
    let cruise = clamp(len * 0.8, 0.3, 1.6); // (5.7.3) back to version 4's
    if (hab === 'drift' || hab === 'drift-low') cruise = 0.12;
    if (sp.id === 185 || sp.id === 186) cruise = 2.4;
    if (sp.id === 187) cruise = 2.2;
    if (sp.id === 184) cruise = 1.4;
    // escape speed: 0.7-1.3x Earl's swimming speed, small fish fastest; some never flee
    let flee = 0;
    const noFlee =
      NO_FLEE.has(sp.id) || hab === 'drift' || hab === 'drift-low' || /seahorse|seadragon|pipefish|jelly|comb|siphon|manowar|nautilus/.test(sp.v.s);
    if (!noFlee)
      flee =
        (FAST.has(sp.id) ? rng.range(1.35, 1.5) : len < 0.3 ? rng.range(0.85, 1.05) : len < 1 ? rng.range(0.7, 0.9) : rng.range(0.55, 0.75)) *
        DIVE_SPEED;
    const c = {
      sp,
      x,
      y,
      vx: dir * 0.4,
      vy: 0,
      dir,
      len,
      phase: rng() * 100,
      gid,
      leader,
      wob: rng() * 1000,
      noted: false,
      speed: cruise,
      cruise,
      flee,
      fleeT: 0,
      tDepth: y,
      tDepthT: rng.range(4, 15),
      turnT: rng.range(25, 70),
      predator: PREDATORS.has(sp.id) || DEEP_HUNTERS.has(sp.v.s),
      prey: null,
      /* (7.13.1, P10) the small deep hunters take smaller fish near them too */ huntCool: rng.range(2, 10),
      dead: false,
      // (5.0) stamina: a chase wears a fish out. Sprinters (tuna, mackerel) are fast and spent quickly,
      // big cruisers hardly tire; spent, it slows and rests a few seconds (the moment to net it)
      energy: 1,
      drain: FAST.has(sp.id) ? 0.42 : len < 0.3 ? 0.32 : len < 1 ? 0.24 : 0.13,
      tired: 0,
      dazed: 0,
      startle: 0,
      kick: rng() * 6.28,
      kickHz: rng.range(0.7, 1.1)
    };
    return c;
  }

  // (7.6.30, owner) an Echo's far contacts: the animals only spawn near him, so a ping that reaches hundreds of metres finds
  // what the sea would hold out there by its own rules instead: n points in open water within R, each given an exotic (or,
  // at legP, a legendary) that really lives at that depth there, chosen by the same depth weights. Returned as
  // { x, y, sp, rk }; main.js puts the real animal there when he comes near
  echoContacts(x, y, R, n, legP, rnd = Math.random) {
    const W = this.W,
      out = [];
    for (let tries = 0; out.length < n && tries < n * 8; tries++) {
      const a = rnd() * Math.PI * 2,
        r = R * Math.sqrt(0.0004 + 0.9996 * rnd()),
        /* (7.9.22, owner) anywhere in its reach, near ones too (it never came closer than a fifth of the range: an empty ring round him) */ px =
          clamp(x + Math.cos(a) * r, SEA_X0 + 8, 4950),
        fl = W.floorAt(px),
        py = y + Math.sin(a) * r;
      if (py < 4 || py > fl - 4 || (W.rockAt && W.rockAt(px, py, 1.5))) continue;
      const want = rnd() < legP ? 'legendary' : 'exotic';
      const L = SWIMMERS.filter(
        (s) => s.len <= 4 && inRec(s, py) && (rarityOf(s) || {}).id === want && habitatOk(s, px, py, W) && climateOk(s.id, px)
      );
      if (!L.length) continue;
      let tot = 0;
      const w = L.map((s) => {
        const v = this.depthPref(s, px, py, this.night) + 1e-4;
        tot += v;
        return v;
      });
      let q = rnd() * tot,
        sp = L[L.length - 1];
      for (let i = 0; i < L.length; i++) {
        q -= w[i];
        if (q <= 0) {
          sp = L[i];
          break;
        }
      }
      const ha = rnd() * Math.PI * 2,
        spd = 0.3 + rnd() * 0.9;
      out.push({ x: px, y: py, sp, rk: want, vx: Math.cos(ha) * spd, vy: Math.sin(ha) * spd * 0.25 }); // (7.9.22, owner) each swims its own way
    }
    return out;
  }
  // keep about a dozen lone glowing animals around the view in the deep (fewer just below 220 m)
  // (7.6.7, owner) Lure, Tidecall and Bloodmoon: n fish of the kinds that live at this depth (never hunters, never over
  // 2 m (what a net or trawl can take), never the reef's residents), exotics and legendaries at the call's own odds, each starting just past the
  // view's
  // edge on its own bearing and given his place as a home to swim in to and mill round. Returns the fish made
  callSchool(cam, x, y, n, exoP, legP, rnd = Math.random, skip = null) {
    const W = this.W,
      floor = W.floorAt(x);
    const cands = SWIMMERS.filter(
      (s) =>
        !HOME[s.id] &&
        !PREDATORS.has(s.id) &&
        !(skip && skip(s)) &&
        s.len <= 2 &&
        s.id !== 188 &&
        inRec(s, y) &&
        !(OFFSHORE.has(s.id) && floor < 90) &&
        habitatOk(s, x, y, W) &&
        climateOk(s.id, x) &&
        this.depthPref(s, x, y, this.night) > 0
    );
    if (!cands.length) return [];
    const by = { exotic: [], legendary: [], rest: [] };
    for (const c of cands) {
      const R = (rarityOf(c) || {}).id;
      (R === 'exotic' ? by.exotic : R === 'legendary' ? by.legendary : by.rest).push(c);
    }
    const pick = (L) => {
      let tot = 0;
      const w = L.map((c) => {
        const v = weightOf(c) * this.depthPref(c, x, y, this.night) + 1e-6;
        tot += v;
        return v;
      });
      let r = rnd() * tot;
      for (let i = 0; i < L.length; i++) {
        r -= w[i];
        if (r <= 0) return L[i];
      }
      return L[0];
    };
    // (7.6.13, owner) natural, never one ball: ordinary fish come in small schools of one kind (each sharing a group, so
    // when the call ends they swim on together); exotics and legendaries come alone, as the rare do. Each school is given
    // its own place a few metres round him (kept as he moves) and arrives on its own bearing. The per-fish odds hold: a roll
    // is made per school, scaled by the schools' mean size
    const out = [],
      homes = [],
      meanG = 4,
      adj = (q) => (q * meanG) / (1 + q * (meanG - 1)),
      pE = adj(exoP),
      pL = adj(legP);
    while (out.length < n) {
      const q = rnd(),
        rare = q < pL + pE,
        L = q < pL && by.legendary.length ? by.legendary : rare && by.exotic.length ? by.exotic : by.rest.length ? by.rest : cands,
        sp = pick(L);
      const sz =
        rare || L === by.legendary
          ? 1
          : Math.max(1, Math.min(n - out.length, Math.round((sp.v.sch > 1 ? Math.min(8, sp.v.sch) : 2) * (0.5 + rnd() * 0.6))));
      const ha = rnd() * Math.PI * 2,
        hd = 3.5 + rnd() * 7,
        home = { x: x + Math.cos(ha) * hd, y: y + Math.sin(ha) * hd * 0.55, ox: Math.cos(ha) * hd, oy: Math.sin(ha) * hd * 0.55, kind: 'call' };
      homes.push(home);
      const a = ha + (rnd() - 0.5) * 0.8,
        rx = cam.w / 2 + 3 + rnd() * 4,
        ry = cam.h / 2 + 3 + rnd() * 4,
        kk = Math.min(rx / Math.max(1e-3, Math.abs(Math.cos(a))), ry / Math.max(1e-3, Math.abs(Math.sin(a))));
      const gx = cam.x + Math.cos(a) * kk,
        gy = cam.y + Math.sin(a) * kk,
        gid = this.groupId++;
      for (let i = 0; i < sz; i++) {
        const fx = clamp(gx + (rnd() - 0.5) * 2.4, SEA_X0 + 3, 4960),
          fy = clamp(gy + (rnd() - 0.5) * 1.4, 1, W.floorAt(fx) - 0.6);
        const f = this.makeFish(sp, fx, fy, Math.cos(a) > 0 ? -1 : 1, gid, i === 0);
        if (!f) continue;
        f.home = home;
        f.homeR = 1.6 + sz * 0.35 + rnd() * 1.2;
        f.hide = false;
        f.tT = rnd() * 1.5;
        f.called = true;
        f.speed = Math.max(f.cruise * 3, 3.2) * (0.85 + rnd() * 0.3);
        this.list.push(f);
        out.push(f);
      }
    }
    out.homes = homes;
    return out;
  }
  spawnGlimmer(cam, night) {
    // (3.0.22) the twilight's loose filler: lone lanternfish, hatchetfish, bristlemouths, firefly squid, krill
    // and shrimp scattered all through the water (not only in schools), so a rare fish is one among many
    // (7.9.12, owner) the twilight (about 300-1,000 m) the busiest water in the sea, as in the real ocean; halved by 1,800 m,
    // thinner again below 3,000 m; at night the whole layer rises about 150 m toward the surface (the daily migration)
    const ye = cam.y + (night ? 150 : 0),
      k = smoothstep(120, 300, ye) * (1 - 0.55 * smoothstep(1000, 1800, cam.y)) * (1 - 0.6 * smoothstep(2500, 3500, cam.y));
    if (k <= 0) return;
    const want = Math.round(80 * k); // (3.0.26: more of them, fewer in schools)
    let have = 0;
    for (const c of this.list) if (c.glimmer && !c.dead) have++;
    if (have >= want) return;
    // anywhere about the view, but out in the dark, well away from him and his lamps (a deep fish
    // in the dark is only ever its light, so one turning up there is simply one coming into sight)
    const rng = this.rng,
      side = rng() < 0.5 ? -1 : 1;
    const x = clamp(cam.x + rng.range(-0.75, 0.75) * cam.w, SEA_X0 + 5, 4966);
    const fl = this.W.floorAt(x);
    const ymin = night ? 60 : 150,
      y = clamp(cam.y + rng.range(-0.7, 0.7) * cam.h, ymin, fl - 3); // (7.9.12) higher at night
    if (fl - 3 < ymin || dist(x, y, cam.x, cam.y) < 12) return;
    const pool = [];
    for (const sp of SPECIES) {
      // (7.34.0) the loose crowd (CROWD_FILL) and any other small glowing swimmer, each inside its own range; a near-floor
      // swimmer only within 500 m of the floor
      const k = CROWD_FILL[sp.id];
      if (!k && !NEAR_FLOOR.has(sp.id) && (!sp.v.glow || sp.v.hab !== 'pelagic')) continue;
      if (sp.len > 1 || !inRec(sp, y)) continue;
      const fk = floorK(sp, fl - y);
      if (fk <= 0 || (NEAR_FLOOR.has(sp.id) && fl - y > 500)) continue;
      const w = this.depthPref(sp, x, y, night);
      if (w >= 0.12) pool.push([sp, (w / (0.3 + sp.len)) * (k || 1) * fk * depthBoost(sp, y)]);
    }
    if (!pool.length) return;
    const pool2 = rarityShare(pool); // (7.3.0, owner) exotics 3 % of what is met, legendaries 0.05 % (it was 70 % exotic at 1,700 m)
    let tot = 0;
    for (const [, w] of pool2) tot += w;
    let r = rng() * tot,
      pick = pool2[0][0];
    for (const [sp, w] of pool2) {
      r -= w;
      if (r <= 0) {
        pick = sp;
        break;
      }
    }
    const c = this.makeFish(pick, x, y, -side, this.groupId++, true);
    c.glimmer = true;
    this.list.push(c);
  }

  // how close to the seabed an animal's middle may come: bottom walkers right down on it, swimmers
  // a little clear by their size
  skin(c) {
    const h = c.sp.v.hab;
    if (h === 'floor') return 0.05;
    if (h === 'floor-swim' || h === 'drift-low' || h === 'demersal') return 0.15 + c.len * 0.1;
    return 0.3 + c.len * 0.2;
  }

  // (7.34.0, owner; docs/PLAN_SPAWN.md) how likely an animal is to be met at y, by its one range (usualDepth; at night a
  // migrator's night range): inside it, busiest a little over halfway down (0.45 at its top, 1 at six tenths, 0.73 at its
  // foot; a legend more likely the deeper, as 4.12.0); below its foot never; above its top a stray, about a tenth as
  // likely a quarter of its top's depth higher up and almost never beyond. A deep animal rare or rarer is never met above
  // 100 m (3.7.3), and the deep's hunters never above 450 m (3.0.21)
  depthPref(sp, x, y, night) {
    const [lo, hi] = this.depthBand(sp, x, night);
    if (y > hi) return 0;
    if (y >= lo) {
      const q = (y - lo) / Math.max(1, hi - lo);
      if (rarityOf(sp) && rarityOf(sp).id === 'legendary') return 0.5 + q;
      return 0.45 + 0.55 * Math.max(0, 1 - ((q - 0.6) / 0.6) ** 2);
    }
    const kin = sp.legendOf || sp.id,
      deepKind = (CORE[kin] || [sp.dmin])[0] >= 150 || sp.cat === 'Deep Sea Fish';
    if (deepKind && rarityOf(sp) && rarityOf(sp).i >= 2 && y < 100) return 0;
    if (DEEP_HUNTER(sp) && y < 450) return 0;
    return 0.5 * Math.exp(-(lo - y) / Math.max(20, lo * 0.15));
  }
  // the range this animal keeps to right now: its one range, or a night migrator's night range; never below the floor
  // here, and the air-breathers near the top
  depthBand(sp, x, night) {
    const kin = sp.legendOf || sp.id; // (3.0.42) a Legendary giant lives where its ordinary kind does
    let [lo, hi] = (night && NIGHT[kin]) || usualDepth(sp);
    if (MIGRATORS.has(kin) && !NIGHT[kin] && !CORE[kin] && !RANGE[kin]) {
      // a migrator with no ranges of its own: up toward the surface at night
      if (night) hi = Math.min(hi, Math.max(lo + 30, 250));
      else lo = Math.max(lo, Math.min(hi - 30, 280));
    }
    hi = Math.min(hi, this.W.floorAt(x) - 2);
    if (sp.id === 185 || sp.id === 186 || sp.id === 187) hi = Math.min(hi, 120); // air-breathers stay fairly shallow
    return [Math.max(0.8, lo), Math.max(lo + 1, hi)];
  }

  // (8.9.4, owner: "we make animals think the sub is a wall") a submarine's hull is steered round: `this.hulls` (set
  // each frame by main.js: his own sub in the water, the story's boats) are ellipses; an animal coming within about
  // its own length of one turns along the outward normal, harder the nearer, and one that is inside anyway is eased
  // out. A hull with `far` (a fleet arriving) also clears the water round it, gently, out to that many metres.
  hullPush(c, len, dt) {
    let ax = 0,
      ay = 0;
    for (const h of this.hulls) {
      const dx = c.x - h.x,
        dy = c.y - h.y;
      if (Math.abs(dx) > (h.far || 0) + h.rx + 12 || Math.abs(dy) > (h.far || 0) + h.ry + 12) continue;
      const pad = h.tight
          ? 0.2 + len * 0.25
          : 0.6 + len * 0.5 /* his own sub while he drives it: the hull only, so what its trawl is after is not driven off */,
        rx = h.rx + pad,
        ry = h.ry + pad,
        q = Math.hypot(dx / rx, dy / ry) || 0.001;
      let nx = dx / (rx * rx),
        ny = dy / (ry * ry);
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      if (!dx && !dy) ny = 1;
      if (q < (h.tight ? 1.35 : 1.9)) {
        const k = 1 - (q - 1) / (h.tight ? 0.35 : 0.9);
        ax += nx * Math.min(1.6, k) * 7;
        ay += ny * Math.min(1.6, k) * 7;
      }
      if (q < 1) {
        const o = (1 - q) * Math.min(1, dt * 4);
        c.x += nx * o * rx;
        c.y += ny * o * ry;
      } else if (h.far) {
        const d = Math.hypot(dx, dy);
        if (d < h.far) {
          const k = 1 - d / h.far;
          ax += Math.sign(dx || 1) * 2.2 * k;
          ay += 0.9 * k;
        }
      }
    }
    return [ax, ay];
  }
  // (10.0.0, owner: "common fish and living light gather when he stays in one place about a minute") The open water is
  // empty by design; staying put is answered. He counts as staying while he keeps within 4 m of where the count began
  // (a swell, a turn or a slow drift does not break it; swimming off starts it again there). After 45 s the gathering eases in, whole
  // by 70 s (gatherK 0..1). While it holds, every 5-9 s one arrival:
  //  - an ordinary animal of that water (common or uncommon, 0.9 m or less, never a hunter, a stinger or a home-keeper),
  //    alone or two or three of a schooling kind, swims in from beyond the screen's edge: at most 5 arrivals and 8 animals;
  //  - below 200 m, the nearest of the loose glowing animals already about within 45 m (the glimmer crowd: real,
  //    catchable, each with its own living light) turns his way: at most 6. So the points of light in the dark draw in.
  // They are steered in update (c.gather). When he moves off the pull lets go and the marks are cleared: nothing vanishes,
  // each swims on as any other. Never while the thing presses (dread), and never in the story's scenes, a talk (the sea is
  // held then anyway), the tutorial, aboard or ashore: render.js farLights sets noGather each frame, and nothing gathers
  // until it has said so.
  gatherStep(dt, cam, earl, dread, night) {
    const rng = this.rng,
      W = this.W,
      G = this.gath || (this.gath = { x: earl.x, y: earl.y, still: 0, k: 0, next: 0, made: 0 });
    const ok =
      this.noGather === false && dt > 0 && dread < 0.25 && earl.y > 3 && Math.abs(earl.x - cam.x) < cam.w && Math.abs(earl.y - cam.y) < cam.h;
    if (!ok || dist(earl.x, earl.y, G.x, G.y) > 4) {
      G.x = earl.x;
      G.y = earl.y;
      G.still = 0;
    } else {
      G.still += dt;
      const dx = earl.x - G.x,
        dy = earl.y - G.y,
        d = Math.hypot(dx, dy),
        st = Math.min(d, 0.15 * dt);
      if (d > 0.01) {
        G.x += (dx / d) * st;
        G.y += (dy / d) * st;
      }
    } /* (the place itself follows him at a creep, 0.15 m/s, so sinking a little or riding the swell for minutes never breaks it; swimming does within seconds) */
    const want = smoothstep(45, 70, G.still);
    G.k += (want - G.k) * Math.min(1, dt * (want > G.k ? 0.5 : 0.8));
    this.gatherK = G.k;
    if (G.still < 45) {
      if (G.k < 0.02 && G.made) {
        for (const c of this.list) if (c.gather) c.gather = 0;
        G.made = 0;
      }
      return;
    }
    G.next -= dt;
    if (G.next > 0) return;
    G.next = rng.range(5, 9);
    let have = 0,
      lights = 0;
    for (const c of this.list)
      if (c.gather && !c.dead) {
        if (c.glimmer) lights++;
        else have++;
      }
    const mark = (c) => {
      c.gather = 1;
      c.gA = rng() * 6.283;
      c.gU = rng();
      G.made = G.made || 1;
    };
    if (earl.y > 200 && lights < 6) {
      let best = null,
        bd = 45;
      for (const c of this.list)
        if (c.glimmer && !c.gather && !c.dead && !c.predator && !c.prey && c.len <= 0.9) {
          const d = dist(c.x, c.y, earl.x, earl.y);
          if (d < bd && d > 9) {
            bd = d;
            best = c;
          }
        }
      if (best) mark(best);
    }
    if (have >= 8 || G.made > 5) return;
    const side = rng() < 0.5 ? -1 : 1,
      x = clamp(cam.x + side * (cam.w / 2 + rng.range(2, 6)), SEA_X0 + 3, 4960),
      fl = W.floorAt(x);
    if (fl < 3.5) return;
    const y = clamp(earl.y + rng.range(-0.35, 0.35) * cam.h, 1.5, fl - 1.5);
    let tot = 0;
    const pool = [];
    for (const s of SWIMMERS) {
      if (
        HOME[s.id] ||
        PREDATORS.has(s.id) ||
        DEEP_HUNTERS.has(s.v.s) ||
        s.len > 0.9 ||
        /jelly|manowar|siphon|squid|shark|comb/.test(s.v.s) ||
        (OFFSHORE.has(s.id) && fl < 90)
      )
        continue;
      const r0 = rarityOf(s);
      if (!r0 || !(r0.i <= 1) || !inRec(s, y) || !habitatOk(s, x, y, W) || !climateOk(s.id, x)) continue;
      const w = weightOf(s) * this.depthPref(s, x, y, night);
      if (w > 0.05) {
        pool.push(s, w);
        tot += w;
      }
    }
    if (!pool.length) return;
    let r = rng() * tot,
      sp = pool[0];
    for (let i = 0; i < pool.length; i += 2) {
      r -= pool[i + 1];
      if (r <= 0) {
        sp = pool[i];
        break;
      }
    }
    const n = clamp(Math.round((sp.v.sch || 1) * rng.range(0.2, 0.45)), 1, y > 1000 ? 2 : 3),
      gid = this.groupId++,
      k = Math.max(1, sp.len * 0.7);
    for (let i = 0; i < n && have + i < 8; i++) {
      const ox = rng.range(-1, 1) * (0.6 + n * 0.2) * k,
        oy = rng.range(-1, 1) * (0.4 + n * 0.1) * k,
        f = this.makeFish(sp, x + ox, clamp(y + oy, 0.8, W.floorAt(x + ox) - 0.5), -side, gid, i === 0);
      mark(f);
      this.list.push(f);
    }
    G.made++;
  }
  update(dt, cam, earl, entity, dread, time, night = false) {
    const W = this.W,
      rng = this.rng;
    this.night = night;
    this.spawnT -= dt;
    this.baitT -= dt;
    this.settleT = (this.settleT || 0) - dt;
    if (this.settleT <= 0) {
      this.settleT = 0.4;
      this.settle(cam);
    }
    if (this.spawnT <= 0) {
      this.spawnT = 0.25;
      const open = W.floorAt(cam.x) - cam.y > 60;
      // where the residents are many (a reef), fewer passing visitors are needed
      let resGroups = 0;
      const seenG = new Set();
      for (const c of this.list)
        if (c.home && !seenG.has(c.gid)) {
          seenG.add(c.gid);
          resGroups++;
        }
      const target = Math.max(2, this.targetCount(cam.y, dread, open) - Math.floor(resGroups / 3));
      if (this.groupCount() < target) this.trySpawn(cam, dread);
    }
    // the deep's living lights: below about 220 m there are always small glowing animals about
    // (lanternfish, hatchetfish, firefly squid, dragonfish, viperfish...), each one real and catchable
    this.glimT = (this.glimT || 0) - dt;
    if (this.glimT <= 0) {
      this.glimT = this.list.length < 120 ? 0.12 : 0.4;
      this.spawnGlimmer(cam, night);
    } // (3.0.22: quicker while the water is empty)
    this.gatherStep(dt, cam, earl, dread, night); // (10.0.0, owner) life gathers round a diver who stays put
    if (this.baitT <= 0) {
      this.baitT = 0.6;
      if (this.schools.size < this.baitTarget(cam.y, dread)) this.trySpawnBait(cam, night);
    }

    const hunting = this.list.filter((h) => h.prey && !h.dead);
    // ---- bait school centres ----
    for (const [, s] of this.schools) {
      // a slowly wandering heading
      const wander = fbm1(time * 0.04 + s.wob, 2, 7);
      let ax = s.dir * 0.5,
        ay = wander * 0.7 + Math.sin(time * 0.09 + s.wob) * 0.25; // (6.5.7) it travels, rising and falling as one
      s.threat = Math.max(0, s.threat - dt * 0.25);
      // (2.5.4) the floor under the whole school, not just its middle: on a slope the highest point
      // under it is what it must clear, or half the fish are pressed flat against the bottom
      const sw = s.baseR * 1.9,
        fl = Math.min(W.floorAt(s.x - sw), W.floorAt(s.x), W.floorAt(s.x + sw));
      const clear = fl - s.y - s.r;
      if (clear < 4) ay -= 1.2 + (4 - clear) * 0.9;
      if (s.y < s.lo + s.r) ay += 0.6;
      if (s.y > s.hi - s.r) ay -= 0.6;
      // (2.6.6) kept clear of the surface by its whole height, swell included, so no fish of it is
      // pressed into a line along the top of the water
      const sTop = (this.surfY ? Math.max(this.surfY(s.x - sw), this.surfY(s.x), this.surfY(s.x + sw)) : 0) + s.baseR;
      if (s.y < sTop + 2) ay += 2 + (sTop + 2 - s.y) * 1.5;
      if (s.y < sTop + 1) s.y = sTop + 1;
      // (5.12.2) Earl is his own thing: a school only eases round him, at its own pace (it neither speeds up nor balls up
      // for him, however fast he swims); predators and the thing in the deep still scatter it
      const de = dist(s.x, s.y, earl.x, earl.y) + 0.01,
        zone = s.r * 1.4 + 3;
      if (de < zone && !earl.inSub) {
        const push = (1 - de / zone) * 1.2;
        ax += ((s.x - earl.x) / de) * push;
        ay += ((s.y - earl.y) / de) * push * 0.7;
      }
      if (entity && dread > 0.05) {
        const dx = s.x - entity.x,
          dy = s.y - entity.y,
          dd = Math.hypot(dx, dy) + 1;
        ax += (dx / dd) * dread * 6;
        ay += (dy / dd) * dread * 3;
      }
      // a hunter closing in: the whole school veers away from it
      for (const h of hunting) {
        const dx = s.x - h.x,
          dy = s.y - h.y,
          dd = Math.hypot(dx, dy) + 0.01,
          hz = s.r * 1.6 + 6;
        if (dd < hz) {
          const k = (1 - dd / hz) * 4;
          ax += (dx / dd) * k;
          ay += (dy / dd) * k * 0.6;
        }
      }
      if (this.hulls && this.hulls.length) {
        const hp = this.hullPush(s, 2, dt);
        ax += hp[0];
        ay += hp[1];
      } /* (8.9.4) a school goes round a hull whole */
      s.vx += ax * dt;
      s.vy += ay * dt;
      const sp = 0.6 + s.threat * 2.4 + dread * 0.8; // (5.7.3: version 4's) a scared school moves off together, about as fast as a diver
      const v = Math.hypot(s.vx, s.vy);
      if (v > sp) {
        s.vx *= sp / v;
        s.vy *= sp / v;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      {
        const fl2 = Math.min(W.floorAt(s.x - sw), W.floorAt(s.x), W.floorAt(s.x + sw));
        if (s.y > fl2 - s.r - 0.8) {
          s.y = fl2 - s.r - 0.8;
          if (s.vy > 0) s.vy = 0;
        }
      }
      if (s.x < SEA_X0 + 10) s.dir = 1;
      if (s.x > 4970) s.dir = -1;
      // now and then the school wheels round on its own
      s.turnT -= dt;
      if (s.turnT <= 0) {
        s.turnT = rng.range(18, 45);
        s.vx = -s.vx * 0.5;
        s.dir = -s.dir;
      }
      const nd = Math.abs(s.vx) > 0.15 ? (s.vx > 0 ? 1 : -1) : s.dir;
      if (nd !== s.prevDir) {
        s.turnTime = time;
        s.prevDir = nd;
      }
      s.dir = nd;
      // tighten into a ball under threat
      const want = s.baseR * (1 - 0.3 * Math.min(1, s.threat));
      s.r = lerp(s.r, want, dt * 1.5);
    }

    // ---- predators look for prey ----
    for (const c of this.list) {
      if (!c.predator || c.dead) continue;
      c.huntCool -= dt;
      if (c.prey && (c.prey.dead || dist(c.x, c.y, c.prey.x, c.prey.y) > 30)) c.prey = null;
      // an ambush hunter with a home strikes only at what passes near its den, and gives up a chase that leads away
      if (c.prey && c.home && dist(c.x, c.y, c.home.x, c.home.y) > c.homeR * 2 + 5) c.prey = null;
      if (!c.prey && c.huntCool <= 0 && rng() < dt * 2) {
        let best = null,
          bd = 22;
        for (const p of this.list) {
          if (p === c || p.dead || p.predator || p.len > c.len * 0.3 || p.len > 0.6) continue;
          if (p.sp.v.hab === 'drift' || p.sp.v.hab === 'floor') continue;
          if (c.home && dist(p.x, p.y, c.home.x, c.home.y) > c.homeR * 1.5 + 4) continue;
          const d = Math.abs(p.x - c.x) + Math.abs(p.y - c.y);
          if (d < bd) {
            bd = d;
            best = p;
          }
        }
        if (best) c.prey = best;
      }
    }

    const leaders = {};
    for (const c of this.list) if (c.leader && !this.schools.has(c.gid)) leaders[c.gid] = c;
    const hunters = this.list.filter((h) => h.prey && !h.dead);
    // large animals in a group (dolphins, orca, sharks...) keep their own space instead of overlapping
    const bigs = this.list.filter((b) => b.len > 1 && !this.schools.has(b.gid));
    const counts = new Map();
    for (let i = this.list.length - 1; i >= 0; i--) {
      const c = this.list[i];
      if (c.dead) {
        this.list.splice(i, 1);
        continue;
      }
      if (c.companion) continue; // (5.0) a pet: steered by pets.js
      // despawn far away
      const busy = (c.att && c.att.s !== 'idle') || !!c.squid; // (7.11.0) a hunting squid stays though it starts out in the dark
      if (!busy && !c.devKeep && (Math.abs(c.x - cam.x) > cam.w * 1.7 || Math.abs(c.y - cam.y) > cam.h * 2.4)) {
        this.list.splice(i, 1);
        continue;
      }
      if (c.photoFlee && (Math.abs(c.x - cam.x) > cam.w * 0.6 + c.len || Math.abs(c.y - cam.y) > cam.h * 0.6 + c.len)) {
        this.list.splice(i, 1);
        continue;
      } // (5.16.0) out of sight: gone
      // a newcomer that would start inside rock is lifted clear of the seabed, or not spawned at all
      if (!c.placed) {
        c.placed = true;
        const sk = this.skin(c);
        if (c.y > W.floorAt(c.x) - sk) c.y = Math.max(0.5, W.floorAt(c.x) - sk);
        if (!c.home && W.rockAt(c.x, c.y, c.len * 0.3)) {
          this.list.splice(i, 1);
          continue;
        }
      }
      counts.set(c.gid, (counts.get(c.gid) || 0) + 1);
      const school = this.schools.get(c.gid);
      let tx,
        ty,
        sp = c.speed,
        ax,
        ay;
      if (school) {
        // a fixed place in the school's shape; only the spacing tightens when it is threatened
        const tight = 1 - 0.15 * Math.min(1, school.threat);
        const ox = c.ox + Math.sin(time * 0.31 + c.wob) * 0.04,
          oy = c.oy + Math.cos(time * 0.27 + c.wob * 1.7) * 0.04;
        // (6.5.1) at the surface or the seabed the whole school squashes, keeping its order and spacing side to side,
        // rather than each fish that would be outside being pushed to the same depth (which drew shallow krill as a line)
        const Rv = school.baseR * tight,
          sT = (this.surfY ? this.surfY(school.x) : 0) + 0.5 + c.len * 0.2,
          sB = W.floorAt(school.x) - this.skin(c) - 0.4,
          room = sB - sT;
        const vk = room < 2 * Rv ? Math.max(0.25, room / (2 * Rv)) : 1,
          cy = room < 2 * Rv ? (sT + sB) / 2 : clamp(school.y, sT + Rv, sB - Rv);
        tx = school.x + ox * school.baseR * 1.8 * tight;
        ty = cy + oy * Rv * vk;
        // (2.6.6) a place above the surface is taken just under it, still in the school's order
        // (the higher its place, the nearer the top), so the school squeezes instead of flattening
        const sf = this.surfY ? this.surfY(tx) : 0;
        ty = Math.max(ty, sf + 0.5 + c.len * 0.2 + (oy + 1) * 0.45);
        // a place below the bottom is taken just above it, so the school follows a slope instead of piling into it
        ty = Math.min(ty, W.floorAt(tx) - this.skin(c) - 0.4);
        // (6.5.7) held to its place more firmly, so the school moves as one body; on a turn the fish at the front (now the
        // back) lag a moment behind the rest, so the turn runs through the school as a wave
        const lagT = clamp(time - school.turnTime - (0.5 + c.ox * school.dir * 0.5) * 0.7, 0, 1),
          hold = 3 + 2 * lagT;
        ax = (tx - c.x) * hold + (school.vx - c.vx) * 2.6;
        ay = (ty - c.y) * hold + (school.vy - c.vy) * 2.6;
        sp = Math.max(c.speed * (1 + school.threat), Math.hypot(school.vx, school.vy) * 1.25); // keep up with the school, no more
      } else if (c.home) {
        // a homebound animal potters about its home: a new spot within its range every few
        // seconds, back home if it strays, and tucked in to rest at its own time of day
        const h = c.home;
        const resting = (c.act === 'day' && night) || (c.act === 'night' && !night);
        // (5.0) at rest they settle loosely low over their patch, each its own spot, not stacked on one point of sand
        const R = resting ? Math.min(c.homeR, 0.7) : c.act === 'night' && night ? c.nightR : c.homeR; // (5.7.3) version 4's
        c.tT -= dt;
        if (c.tT <= 0 || c.tx === undefined || Math.hypot(c.tx - c.x, c.ty - c.y) < 0.3) {
          c.tT = rng.range(2.5, 8);
          const nx = h.x + rng.range(-R, R);
          const up = Math.min(R, 6) * (h.kind === 'kelp' ? 1.4 : 0.8);
          let ny = h.y + rng.range(-up, Math.min(0.3, R * 0.2));
          if (h.kind === 'kelp') ny = clamp(ny, h.top + 1, h.bottom - 0.6);
          // open-water reef fish, out and about, swim well clear of the rock: 3-15 m above the seabed
          // (never right at the surface); at rest, or hiding, they keep to their home
          if (c.sp.v.hab === 'reef' && !resting && !(c.hideT > 0)) ny = Math.max(1.2, W.floorAt(nx) - rng.range(3, 15));
          c.tx = nx;
          c.ty = Math.min(ny, W.floorAt(nx) - 0.4 - c.len * 0.3);
        }
        const high = c.sp.v.hab === 'reef' && !resting;
        // (the high swimmers: only how far along, and nothing above 16 m over home, counts as away)
        const away = high ? Math.abs(c.x - h.x) + Math.max(0, h.y - 16 - c.y) : Math.hypot(c.x - h.x, c.y - h.y);
        tx = c.tx;
        ty = c.ty;
        if (away > R * 1.5 + 1) {
          tx = h.x;
          ty = h.y;
        }
        sp = c.speed * (resting ? 0.35 : away > R * 1.5 + 1 ? 1 : 0.6);
        ax = (tx - c.x) * 0.8 - c.vx * 0.3;
        ay = (ty - c.y) * 0.8 - c.vy * 0.3;
      } else {
        const L = leaders[c.gid];
        if (!c.leader && L) {
          const k = Math.max(1, c.len * 0.7); // slots scale with body size
          tx = L.x - L.dir * (0.5 + (c.wob % 3)) * k + Math.sin(time * 0.7 + c.wob) * 1.2 * Math.min(k, 2);
          ty = L.y + Math.sin(time * 0.5 + c.wob * 1.3) * 0.9 + ((c.wob % 7) - 3.5) * 0.25 * k;
          // (2.6.6) with the leader up at the surface, a place above it is taken just under it, each fish at
          // its own depth (the same order as in the group), so the group never ends up in one flat row
          const sfL = this.surfY ? this.surfY(tx) : 0;
          ty = Math.max(ty, sfL + 0.6 + c.len * 0.2 + ((c.wob % 7) / 7) * 1.6);
        } else {
          c.leader = true;
          const pel = c.sp.v.hab === 'pelagic' || c.sp.v.hab === 'drift' || c.sp.v.hab === 'surface';
          if (pel) {
            // roam up and down the species' depth range rather than cruising at one level
            c.tDepthT -= dt;
            const [lo, hi] = this.depthBand(c.sp, c.x, night);
            if (c.tDepthT <= 0 || c.tDepth < lo || c.tDepth > hi) {
              c.tDepthT = rng.range(8, 22);
              const span = Math.min(hi - lo, 40 + c.len * 25);
              c.tDepth = clamp(c.y + rng.range(-span, span), lo, hi);
              if (c.y < lo - 20 || c.y > hi + 20) c.tDepth = clamp(c.y, lo, hi);
            }
          }
          c.turnT -= dt;
          if (c.turnT <= 0) {
            c.turnT = rng.range(25, 80);
            c.dir = -c.dir;
            c.vx *= -0.3;
          }
          const wander = fbm1(time * 0.05 + c.wob, 2, 3) * 1.6;
          tx = c.x + c.dir * 6;
          ty = pel ? c.y + clamp(c.tDepth - c.y, -4, 4) + wander : c.y + wander * 3;
        }
        ax = (tx - c.x) * 0.6;
        ay = (ty - c.y) * 0.6;
        if (c.len > 1)
          for (const o of bigs) {
            if (o === c || o.gid !== c.gid) continue;
            const dx = c.x - o.x,
              dy = (c.y - o.y) * 2.5,
              need = (c.len + o.len) * 0.55,
              d = Math.hypot(dx, dy);
            if (d < need) {
              const f = (((need - d) / need) * 4) / (d + 0.05);
              ax += dx * f * 1.5;
              ay += dy * f;
            }
          }
      }
      // an attacker under hunter control steers straight to its target
      if (c.ctrl) {
        const dx = c.ctrl.x - c.x,
          dy = c.ctrl.y - c.y,
          d = Math.hypot(dx, dy) + 0.01;
        ax = (dx / d) * 25;
        ay = (dy / d) * 25;
        sp = c.ctrl.speed;
        if (d < 0.3) {
          ax = -c.vx * 4;
          ay = -c.vy * 4;
        }
      }
      // a predator on a hunt: a burst straight at its prey
      if (c.prey) {
        const p = c.prey;
        const dx = p.x - c.x,
          dy = p.y - c.y,
          d = Math.hypot(dx, dy) + 0.01;
        ax = (dx / d) * 18;
        ay = (dy / d) * 18;
        sp = clamp(c.len * 2.2, 3, 10);
        // the school feels it coming
        const ps = this.schools.get(p.gid);
        if (ps && d < 14) ps.threat = Math.min(1.5, ps.threat + dt * 2);
        if (d < Math.max(0.35, c.len * 0.3)) {
          p.dead = true;
          c.prey = null;
          c.huntCool = rng.range(5, 14);
          this.puffs.push({ x: p.x, y: p.y, t: 0, n: 6 + Math.floor(rng() * 5), seed: rng() * 100 });
        }
      }
      // prey scatter from a hunter closing in
      if (!c.predator && c.len < 0.6) {
        for (const h of hunters) {
          const dx = c.x - h.x,
            dy = c.y - h.y;
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) continue;
          const d = Math.hypot(dx, dy) + 0.1;
          if (school) {
            // only the fish right at the strike dart aside (forward, with the school); the rest of
            // the school's response is the whole body veering away and balling up
            // (school fish don't scatter on their own: the whole school veers away instead)
          } else if (d < 4 && c.home && c.hide)
            c.fleeT = Math.max(c.fleeT, 1.5); // into its hole
          else if (d < 4) {
            ax += (dx / d) * 30;
            ay += (dy / d) * 30;
            sp *= 2.5;
          }
        }
      }
      // Earl: schools part around him; other fish bolt if he comes at them fast, but a slow,
      // calm approach lets him get close enough to observe
      const de = dist(c.x, c.y, earl.x, earl.y);
      if (school) {
        // school fish don't break ranks: the whole school moves off (see the school centres)
      } else if (!c.prey && !c.ctrl) {
        // (5.12.2) fish no longer bolt from Earl or the sub: each swims its own fixed pace and pattern whatever he does.
        // (5.16.0) Magnetic (Gulper's Throat): exotic and legendary fish within 50 m slowly swim toward him (or the sub he is
        // in); the rest pay him no mind. Without the net they go back to their own water (their usual pull home)
        // (7.9.11, owner) a skittish fish that notices him swims away at its own steady pace, for as long as he stays near,
        // and never tires. Lamp on, it notices him about 4.5 m off; lamp off, only at 1.8 m, so a careful diver can sneak up.
        // Not predators, big animals, drifters or animals hanging upright; reef residents dart into their holes instead.
        // The tutorial's fish (earl.calm) never flee
        if (!earl.calm && !c.predator && c.len < 1.5 && c.sp.v.hab !== 'drift' && !UPRIGHT[c.sp.id] && !c.photoFlee) {
          const R =
            ((earl.inSub ? 5 : earl.lampOn ? 4.5 : 1.8) + c.len * 0.5) *
            (STAND[c.sp.id] && c.still > 0.5
              ? 0.3
              : 1); /* (7.19.0) an animal lying still on the floor trusts its stillness: it goes only when he is nearly on it */
          if (de < R) {
            if (c.home && c.hide) c.hideT = Math.max(c.hideT || 0, 2.5);
            else if (!(c.fleeT > 0.05)) {
              /* (7.9.20, owner) never a set amount: each flight its own pace (1.3-2x), its own distance (3-20 m) and a heading a little off straight away */ const k =
                  rng.range(1.3, 2),
                dist = rng.range(3, 20);
              c.fleeSp = Math.max(0.6, (c.cruise || c.speed || 1) * k);
              c.fleeT = dist / c.fleeSp;
              c.fleeFrom = { x: earl.x + rng.range(-1.6, 1.6), y: earl.y + rng.range(-1.6, 1.6) };
              if (c.sp.v.s === 'squid' && (c.sp.id !== 148 || rng() < 0.15))
                (this.inks || (this.inks = [])).push({
                  x: c.x,
                  y: c.y,
                  len: c.len,
                  a: Math.atan2(c.y - earl.y, c.x - earl.x)
                }); /* (7.11.2, owner) a startled squid inks as it flees (squids.js inkBurst); a Humboldt seldom */
            }
          }
        }
        if (c.photoFlee) {
          const fd = Math.sign(c.x - earl.x) || 1;
          c.dir = fd;
          ax = (fd * Math.max(3, c.len * 2.5) - c.vx) * 3;
          ay = (-0.3 - c.vy) * 2;
        } // (5.16.0) photographed: away, quickly
        const U = c.photoFlee ? null : UPRIGHT[c.sp.id];
        if (U) {
          const t0 = (c.uT = (c.uT || c.wob * 10) + dt);
          ax = -c.vx * 2.2;
          ay = (Math.sin(t0 * 0.22) * U[1] - c.vy) * 1.6;
        } // (5.16.0) hanging upright, drifting up and down
        {
          const SD = STAND[c.sp.id]; /* (7.19.0) see STAND */
          if (SD && !c.photoFlee && !(c.fleeT > 0)) {
            const ty0 = W.floorAt(c.x) - Math.max(0.05, SD * c.len);
            const first = c.still === undefined;
            if (first) {
              c.y = ty0;
              c.vy = 0;
              c.vx = 0;
              c.still = 1;
            }
            /* it is met already resting */ const dy0 = ty0 - c.y,
              on = Math.abs(dy0) < 0.12 + 0.08 * c.len;
            ax = -c.vx * (on ? 6 : 1.5);
            ay = (clamp(dy0, -1.5, 1.5) * 1.2 - c.vy) * 3;
            if (Math.abs(dy0) < 0.6) c.y += dy0 * Math.min(1, dt * 3);
            /* the last of the way it settles, eased */ c.still = lerp(c.still || 0, on ? 1 : 0.15, Math.min(1, dt * 2.5));
            if (on && (c.sp.v.s === 'tripod' || c.sp.v.s === 'siltwalker')) c.dir = -1;
            c.tx = c.x;
            c.ty = ty0;
          } else if (SD) c.still = lerp(c.still || 0, 0, Math.min(1, dt * 4));
        }
        if (earl.legends && earl.legends.has('magnetic') && !c.predator) {
          const R = c.rk || (c.rk = (rarityOf(c.sp) || {}).id || 'common'),
            mx = earl.x,
            my = earl.y /* (in the sub he is where she is) */,
            dm = dist(c.x, c.y, mx, my);
          if ((R === 'exotic' || R === 'legendary') && dm < 50 && dm > (earl.inSub ? 6 : 1.6)) {
            ax += ((mx - c.x) / dm) * 1.6;
            ay += ((my - c.y) / dm) * 1.2;
          }
        }
        // (10.0.0, owner) one of the gathered (gatherStep): drawn gently toward its own place on a loose ring round where he
        // waits, a place that itself creeps slowly round, so they mill about him; the ring lies outside the distance at which
        // it would take fright (wider with his lamp lit, wider still round the sub). The pull is as strong as the gathering
        // (gatherK), so when he swims off it lets go over a second or two and each goes its own way
        if (c.gather && this.gatherK > 0.01 && !(c.fleeT > 0) && !c.photoFlee) {
          const G = this.gath,
            R = (earl.inSub ? 7.5 : earl.lampOn ? 6.2 : 3.2) + c.len * 0.6 + c.gU * 3.2,
            a = c.gA + time * 0.045 * (c.gU > 0.5 ? 1 : -1);
          const tx = G.x + Math.cos(a) * R,
            ty = Math.min(Math.max(1.2, G.y + Math.sin(a) * R * 0.82), W.floorAt(tx) - 0.8),
            dx = tx - c.x,
            dy = ty - c.y,
            dm = Math.hypot(dx, dy) + 0.01,
            pull = Math.min(1, dm / 3) * this.gatherK;
          ax += (dx / dm) * 1.4 * pull;
          ay += (dy / dm) * 1.0 * pull;
        }
      }
      if (c.startle > 0) c.startle -= dt;
      // (5.7.3) back to version 4: no tiring in a chase. Kept only the daze after a net's miss (the tutorial's second
      // swing waits on it): the fish hangs a moment, then swims on
      c.dazed = 0; /* (5.12.2) no hanging dazed: a fish always keeps swimming */
      if (c.fleeT > 0) {
        c.fleeT -= dt;
        if (c.fleeT <= 0) {
          c.fleeSp = 0;
          c.fleeFrom = null;
        }
        if (c.home && c.hide) {
          // a reef animal doesn't bolt into open water: it darts back into its home and stays there
          const hx = c.home.x - c.x,
            hy = c.home.y - c.y,
            hd = Math.hypot(hx, hy) + 0.01;
          ax = (hx / hd) * 30;
          ay = (hy / hd) * 30;
          sp = Math.max(sp, c.flee || c.speed * 2);
          if (hd < 0.5) c.hideT = Math.max(c.hideT || 0, rng.range(4, 9));
        } else {
          const fx = c.fleeFrom ? c.fleeFrom.x : earl.x,
            fy = c.fleeFrom ? c.fleeFrom.y : earl.y,
            df = Math.hypot(c.x - fx, c.y - fy) + 0.1; // (6.5.7) away from where the net missed it
          ax = ((c.x - fx) / df) * 30;
          ay = ((c.y - fy) / df) * 20;
          sp = c.fleeSp ? Math.max(sp, c.fleeSp) : Math.max(sp, c.flee);
          if (c.y < 1.2 + c.len) ay = Math.abs(ay) + 8; // never up out of the water
          // (4.12.5) not into a wall: rock or seabed ahead turns it back the other way, and the bottom lifts it
          const sx = Math.sign(ax) || 1,
            look = 1.5 + c.len;
          if (W.rockAt(c.x + sx * look, c.y, 0.2) || W.floorAt(c.x + sx * look) < c.y + 0.4) {
            ax = -sx * 30;
            c.wallT = 1.2;
          } else if (c.wallT > 0) {
            c.wallT -= dt;
            ax = Math.abs(ax) * (c.vx >= 0 ? 1 : -1);
          }
          if (c.y + Math.max(0, ay) * 0.08 > W.floorAt(c.x) - 1 - c.len * 0.5) ay = -Math.abs(ay) - 8;
          if (W.rockAt(c.x, c.y + Math.sign(ay) * look, 0.2)) ay = -ay;
        }
      }
      // tucked into its home: it waits there while the diver is close, then creeps back out
      if (c.hideT > 0) {
        c.hideT -= dt;
        // (5.12.2) it no longer waits on how fast Earl moves near it
        const h = c.home;
        ax = (h.x + Math.sin(time * 1.7 + c.wob) * 0.12 - c.x) * 5 - c.vx * 2;
        ay = (h.y - c.y) * 5 - c.vy * 2;
        sp = Math.max(0.25, c.speed * 0.4);
        c.hidden = true;
      } else c.hidden = false;
      // flee the entity (reef animals hide from it instead)
      if (entity && dread > 0.05 && c.home && c.hide) c.hideT = Math.max(c.hideT || 0, 3);
      else if (entity && dread > 0.05) {
        const dx = c.x - entity.x,
          dy = c.y - entity.y,
          dd = Math.hypot(dx, dy) + 1;
        const f = dread * 30;
        ax += (dx / dd) * f;
        ay += (dy / dd) * f * 0.5;
        sp = school ? sp : Math.max(sp, c.flee || c.speed);
      }
      // stay in water & habitat band
      const fl = W.floorAt(c.x);
      const surf = this.surfY ? this.surfY(c.x) : 0;
      // (2.6.6) a fish driven at the surface or the bottom turns along it instead of pressing into it:
      // the part of its push that points into the boundary becomes speed along it, so frightened fish
      // spread out sideways (each at its own depth) instead of piling up in a flat line
      if (c.fleeT > 0 || (entity && dread > 0.05)) {
        const roomUp = c.y - surf,
          roomDown = fl - c.y;
        const into = ay < 0 && roomUp < 3 ? -ay * (1 - roomUp / 3) : ay > 0 && roomDown < 3 ? ay * (1 - roomDown / 3) : 0;
        if (into > 0) {
          const side = Math.abs(ax) > 0.5 ? Math.sign(ax) : c.dir || 1;
          ax += side * into;
          ay += (ay < 0 ? 1 : -1) * into * 1.3;
          if (!school) c.dir = side;
        }
      }
      if (c.y > fl - 1.2 && !(STAND[c.sp.id] && !(c.fleeT > 0) && !c.photoFlee)) ay -= 8; /* (7.19.0) not what is settling onto the floor */
      if (c.y < surf + 0.6) ay += 6;
      if (!school && !c.home) {
        if (c.sp.v.hab === 'reef' && fl - c.y > 10) ay += 1.5;
        if (NEAR_FLOOR.has(c.sp.id)) {
          if (fl - c.y > 400) ay += 1;
        } // (7.34.0) near-floor swimmers range up to 500 m off the floor
        else if ((c.sp.v.hab === 'floor-swim' || c.sp.v.hab === 'drift-low') && fl - c.y > 2.5) ay += 1.5;
        else if (c.sp.v.hab === 'demersal' && fl - c.y > 20) ay += 1;
        if (c.sp.id === 351) {
          const up = fl - c.y,
            want = c.len * 0.55;
          ay += up > want + 1.5 ? 2.2 : up < want ? -3 : 0;
          c.vx *= 0.985;
        } /* (7.24.0, owner) the bigfin squid hangs upright just over the floor, its arms' ends near the mud, and hardly drifts */
        const band = this.depthBand(c.sp, c.x, night); // (7.34.0) its one range
        if (c.y < band[0] - 20) ay += 2;
        if (c.y > band[1] + 20) ay -= 2;
      }
      // (5.7.3) version 4's steady swim: no burst and glide
      if (this.hulls && this.hulls.length && !school && !c.hidden && !(c.still > 0.5)) {
        const hp = this.hullPush(c, c.len, dt);
        ax += hp[0];
        ay += hp[1];
      } /* (8.9.4, owner) round a submarine's hull, never across it */
      c.vx += ax * dt;
      c.vy += ay * dt;
      const v = Math.hypot(c.vx, c.vy);
      if (v > sp) {
        c.vx *= sp / v;
        c.vy *= sp / v;
      }
      c.vy *= 0.97;
      const ox = c.x,
        oy = c.y;
      {
        const jm =
          JETTERS[c.sp.v.s] &&
          !(c.still > 0.3) &&
          !(c.sp.v.s === 'octopus' && !(c.fleeT > 0) && fl - c.y < 1.8) /* walking the floor it does not jet */
            ? jetMul(c)
            : 1;
        c.x += c.vx * dt * jm;
        c.y += c.vy * dt * jm;
      } /* (7.26.1) an octopus, squid or cuttlefish goes in surges: fast on the squeeze of its jet, slow on the glide (the same clock as its posed swim, render.js seqT) */
      const lim = surf + 0.35 + c.len * 0.15 + (school ? 0 : (c.wob % 1) * 0.9); // (2.6.6) each its own ceiling: never all in one row
      if (c.y < lim) {
        c.y = lim;
        if (c.vy < 0) c.vy = 0;
      }
      // never inside rock: a step into the seabed, a wall or a boulder is undone and the animal turns
      // away; if it is in anyway (pushed, or the floor rose under it), it is lifted straight out.
      // (Before, only a gentle push kept fish off the floor: on a steep wall one sideways step could
      // put a fish metres inside it.) Residents tucked into their crevice are left there while hidden.
      if (!c.hidden) {
        const sk = this.skin(c);
        if (c.y > W.floorAt(c.x) - sk || W.rockAt(c.x, c.y, c.len * 0.25)) {
          c.x = ox;
          c.y = oy;
          c.vx = -c.vx * 0.5;
          c.vy = Math.min(c.vy, 0) - 0.2;
          if (!school) c.dir = -c.dir;
          if (c.home) {
            c.tx = c.home.x;
            c.ty = c.home.y;
          }
        }
        const fl = W.floorAt(c.x);
        if (c.y > fl - sk) {
          c.y = fl - sk;
          if (c.vy > 0) c.vy = 0;
        }
        // (7.0.0) a swimmer keeps clear of the bottom and the walls: at least 3 m (less only where the water itself is
        // shallow), eased away rather than snapped; one driven into a wall (fleeing, or pushed) turns and goes the other way.
        // Bottom-dwellers (crabs, rays on the sand, corals...) are left where they live.
        const bot = c.onBottom ?? (c.onBottom = livesOnBottom(c.sp));
        // (7.9.25, owner) the floor's own swimmers glide along the bottom (they were held exactly 3 m up: a floating line over the slope); fish of
        // the bottom's edge keep about 1.2 m
        const hb = c.sp.v.hab;
        if (!bot && !STAND[c.sp.id] && hb !== 'floor-swim' && hb !== 'drift-low') {
          const surfY = this.surfY ? this.surfY(c.x) : 0,
            clr = Math.max(0.6, Math.min(hb === 'demersal' ? 1.2 : 3, (fl - surfY) / 3));
          const under = c.y - (fl - clr);
          if (under > 0) {
            c.vy -= Math.min(6, under * 4) * dt * 3;
            if (c.vy > 0) c.vy *= 0.8;
            c.y -= Math.min(under, 1.2 * dt);
            if (c.ty != null && c.ty > fl - clr) c.ty = fl - clr;
          }
          for (const sd of [-1, 1]) {
            const wx = c.x + sd * clr;
            if (W.floorAt(wx) < c.y + 0.5 || W.rockAt(wx, c.y, 0.3)) {
              c.vx -= sd * 4 * dt * 3;
              if (Math.sign(c.vx) === sd) c.vx *= 0.7;
              if (!school && (c.fleeT > 0 || c.wallT > 0) && c.dir === sd) {
                c.dir = -sd;
                c.wallT = 1.2;
                if (c.fleeFrom) c.fleeFrom = { x: c.x + sd * 3, y: c.y };
              }
            }
          }
          if (W.rockAt(c.x, c.y + clr, 0.3)) {
            c.vy -= 3 * dt * 3;
          }
        }
      }
      if (school) {
        // all aligned with the school; when it turns, the turn sweeps from the leading edge back,
        const front = c.ox * school.prevDir; // +1 at the new front
        if (c.dir !== school.dir && time - school.turnTime > (1 - front) * 0.45) {
          c.dir = school.dir;
          c.turnedAt = time;
        }
        c.hvy = lerp(c.hvy || 0, school.vy * 0.8 + (c.vy - school.vy) * 0.25, Math.min(1, dt * 3));
        c.flash = 0;
      } else if (Math.abs(c.vx) > 0.08) {
        const nd = c.vx > 0 ? 1 : -1;
        if (nd !== c.dir) c.turnAt = time;
        c.dir = nd;
      }
      if (c.x < 3) {
        c.dir = 1;
        c.vx = Math.abs(c.vx);
      }
      // the tail beats on the kick and rests on the glide; a tired fish barely moves it
      c.phase += dt * (0.6 + Math.min(4, v * 1.4));
    }
    // forget schools that have dispersed or gone off-screen
    for (const gid of this.schools.keys()) if (!counts.get(gid)) this.schools.delete(gid);
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      this.puffs[i].t += dt;
      if (this.puffs[i].t > 2.5) this.puffs.splice(i, 1);
    }
  }

  // (7.4.0) face: only what is in front (on the side he faces); ok: a test it must also pass
  nearest(x, y, maxD, face = 0, ok = null) {
    let best = null,
      bd = maxD;
    for (const c of this.list) {
      if (c.companion) continue;
      if (face && (c.x - x) * face < -c.len * 0.3) continue;
      if (ok && !ok(c)) continue;
      const d = dist(x, y, c.x, c.y) - c.len * 0.4;
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  }
}

useUsualDepth(usualDepth); // (7.3.0) the prices follow where each animal usually lives
