// Scene renderer: sky, sea surface, water, terrain, life, Earl, and the light model.
// Light model: the scene is drawn in "true" colour, then multiplied by a lightmap
// (ambient that fades with depth and loses red, plus lamps and bioluminescence),
// then additive glows are layered on top.
import { voiceLight } from './voice.js';
import { makeGLLight } from './gl_light.js'; // (9.14.0)
import { drawTemple, veiled, drawStones, drawDoor, drawDoorLiving } from './temple.js'; // (9.13.4)
import { drawMysteries, drawMysteryLiving } from './mysteries.js'; // (9.23.0) the sixteen mysteries
import { drawHaul, HAUL } from './haul.js'; // (10.0.0) Dave's Haul, baked
import { HG } from './hiero.js'; // (9.15.2) the door's signs
import { drawTunnel, drawTunnelLiving, drawFacade, drawFacadeLiving, drawTunnelNear } from './tunnel.js'; // (9.15.3, 9.15.4)
const OLD_ROCK = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/oldone/rock.png' }) : null; // (9.13.6) the Old One's wall
import { drawDark } from './deepdanger.js'; // (9.13.2)
import { eyePicture } from './hud.js';
import { bioPattern, bioLevels, bioStartle, startleAt } from './biolight.js'; // (7.9.18)
import { drawOrigins } from './origins.js'; // (8.2.0)
import { drawCliffs, rockFaces, drawFaces } from './cliff.js'; // (8.8.0)
import { X0 as SEA_X0 } from './mapx.js';
import { UPRIGHT, STAND } from './fauna.js';
import { clamp, lerp, smoothstep, sampleTable, rgbStr, TAU, fbm1, hexToRgb, mixRgb, EARL_SIZE, pointInPoly } from './util.js';
import { drawSpecies, squidState } from './creatures_draw.js';
import * as A3D from './a3d.js';
import * as REEF from './reef.js';
import { layerView, alongWorld } from './view.js'; // (10.8.0) where a layer at its own pace falls on the screen
import { SPECIES } from './species.js';
import {
  risePose,
  drawEarl,
  drawSub,
  drawBoat,
  drawBoatRadar,
  drawBoatLit,
  boatPicReady,
  BOAT_STACK,
  markOf,
  SUB_MARKS,
  boatRock,
  subEye,
  drawSubBow,
  subBelly
} from './earl_draw.js';
import { keeperPicture } from './keeper_art.js';
import { drawMonster, drawMonsterLights, drawMonsterShape, drawMonsterRim, MONSTER_LEN } from './monster_draw.js';
import { sleeperState } from './sleeper_draw.js';
import { activeTool, hatchAt, NET_DROP, NET_HAUL } from './capture.js';
import { drawShipwreck, drawVentChimney, drawRockArt } from './scenery_draw.js';
import { drawDart, drawBoxTrap, drawTrapBuoy } from './tools_draw.js';
import { drawStation, STATION_TOP } from './station_draw.js';
import { drawSailBuoy } from './buoy_draw.js';
import { TRAVEL, drawTravelGlow } from './travel.js'; // (8.11.0)
import { drawTable, TABLE, LURE } from './oldone.js';
import { pictureOf } from './catalog.js';
// (7.17.0) ?noa3d: the sea's animals drawn the old way, to compare speed and look
const NO_A3D = typeof location !== 'undefined' && /[?&]noa3d/.test(location.search);
const SIMPLE_SMALL = false; // (4.3.7) small animals as generic shapes (off: each is drawn as itself)
import { drawPrompt, HUDF } from './fittings.js'; // (4.3.2) the tutorial's prompt beside the fish
import { Wake } from './trail.js';
import { TRAPS, lv, statValue, hullCap, ownedHull, SUBS } from './economy.js';
import { armPose } from './arm.js';
import { SPECIES_BY_ID } from './species.js';
import { LEGENDARY } from './specimens.js';
import { glint, ember, ACCENT } from './scrolls.js'; // (7.4.3) the legendary sparkle, for a legendary pet
import { Slush } from './slush.js';
import { IceField } from './icefloes.js';
import { BOAT, WORLD_W, EAST, CAVE, ANGLER, CANYON, SAIL, ISLE, yardX, SIGN, SIGN2, WRECK2, KEEPER, AREA2, AREA2_OPEN, RADIO_X } from './world.js';
import { radioPicture } from './radio_art.js';
import { bargePicture, BARGE } from './barge_draw.js';
import { LANTERN_RADIUS } from './entity.js';
import { Clouds } from './clouds.js';
import { drawSilt } from './silt.js'; // (10.3.0)
import { light } from './render_light.js'; // (10.8.0) a part of the frame in a file of its own
import { sky } from './render_sky.js'; // (10.8.0) a part of the frame in a file of its own
import { far } from './render_far.js'; // (10.8.0) a part of the frame in a file of its own
import { floor } from './render_floor.js'; // (10.8.0) a part of the frame in a file of its own
import { life } from './render_life.js'; // (10.8.0) a part of the frame in a file of its own
import { places } from './render_places.js'; // (10.8.0) a part of the frame in a file of its own
import { water } from './render_water.js'; // (10.8.0) a part of the frame in a file of its own
import { craft } from './render_craft.js'; // (10.8.0) a part of the frame in a file of its own
import { skills } from './render_skills.js'; // (10.8.0) a part of the frame in a file of its own
import { screen } from './render_screen.js';
import { viewBottom, viewLeft, viewRight, viewTop, viewX, viewY } from './view.js'; // (10.8.0) a part of the frame in a file of its own
// (9.19.0) the cast net's baked frames (tools/bake_castnet.py): a row of throw frames then purse frames, behind and in front
const NET_NT = 14,
  NET_NP = 14,
  NET_CELL = 256,
  NET_RIM = 100,
  NETIMG = {};
if (typeof Image !== 'undefined')
  for (const k of ['cast', 'drag']) {
    NETIMG[k] = {};
    for (const L of ['back', 'front']) {
      const im = new Image();
      im.src = `assets/fx/castnet_${k}_${L}.png`;
      NETIMG[k][L] = im;
    }
  }

// (7.9.23, owner) the water's colour by depth as real seawater takes the light: red gone by about 10 m, orange and yellow
// next, green by about 100 m; below that only blue, deep blue at 100 m and nearly dark by 200 m (it stayed blue-green and
// bright far too deep: 200 m looked like 100 m should)
const WATER_ALBEDO = [
  [0, [80, 144, 158]],
  [15, [48, 114, 144]],
  [60, [22, 72, 128]],
  [125, [13, 46, 106]],
  [250, [7, 25, 62]],
  [500, [4, 14, 34]],
  [1000, [3, 9, 22]]
  // (10.0.0, owner: the surface "muted, never tropical"; "150 m by day should still be a very deep blue, not black") the top of the table greyer and
  // less green (it was a tropical turquoise, 74,166,192), the 125-250 m blues a little fuller // (7.10.7, owner) no darker below 1,000 m: past where
  // daylight ends the water a lamp lights is the same at every depth (it was still darkening to 3,000 m, so the beam looked weaker the deeper he went)
];
const LIGHT_TINT = [
  [0, [1.0, 1.0, 1.0]],
  [10, [0.75, 0.97, 1.0]],
  [30, [0.5, 0.86, 1.0]],
  [80, [0.3, 0.62, 1.0]],
  [150, [0.22, 0.45, 0.95]],
  [600, [0.18, 0.36, 0.85]]
];
const FLOOR_COL = [
  [0, [196, 182, 146]],
  [40, [178, 168, 138]],
  [150, [128, 122, 104]],
  [600, [92, 88, 80]],
  [3000, [70, 68, 64]]
];
const BEAM_CALM = [214, 232, 255];
// (9.7.0) BEAM_DREAD retired: the lamp keeps its colour and dims under dread
const WATER_LIT = [60, 150, 180];
// sprite cache for full-detail creatures: one swim cycle (2.09 s covers the fish tail beat twice and
// the shark beat once) in 32 frames
// how long a fish of length len (m) is drawn: larger than life (x1.6) so they read on screen,
// with only a small boost for the tiniest so herring and mackerel still look different
// How a thing sits on the seabed. What lies on the floor (shells, mussels, starfish, urchins, sea
// cucumbers, crabs, octopus, flatfish, coral mounds...) follows the slope under it; what grows up
// (kelp, seagrass, branching corals, sea fans, sponges, tube worms) stays upright, as it does in life,
// and is set a little into the uphill side so neither edge of its base floats. The slope is taken
// across the thing's own width, so small bumps don't make it wobble.
// (5.6.9) shapes whose far silhouette has a tail
const FISHY = new Set(['fish', 'shark', 'billfish', 'hatchet', 'angler', 'viper', 'dolphin', 'swallower', 'eel']);
const LIES = new Set([
  'abalone',
  'angler',
  'basketstar',
  'blob',
  'bobbit',
  'clam',
  'conch',
  'crab',
  'cucumber',
  'fish',
  'flat',
  'frog',
  'isopod',
  'lobster',
  'mussel',
  'octopus',
  'oyster',
  'scallop',
  'seapig',
  'shrimp',
  'star',
  'stone',
  'tripod',
  'urchin',
  'brain',
  'dumbo',
  'nudibranch'
]);
export function seabedPose(W, x, halfW, lies) {
  const h = Math.max(0.1, halfW),
    a = clamp(Math.atan2(W.floorAt(x + h) - W.floorAt(x - h), 2 * h), -1.0, 1.0);
  return lies ? { rot: a, sink: 0 } : { rot: 0, sink: Math.min(h, Math.abs(Math.tan(a)) * h * 0.9) };
}
const staticPose = (W, st) =>
  st.pose || (st.pose = seabedPose(W, st.x, Math.max(0.18, st.sp.len) * st.scale * 0.45, LIES.has(st.sp.v.s) || st.sp.v.hab === 'floor'));
// (v2 size audit: everything drawn 1.25x larger than before, 1.6 -> 2.0; real lengths still set value and slots)
// (3.1.2) how long an animal is drawn in the sea, against Earl (who, fins and all, is drawn about 1.5 m long):
// 1.2x its length, bigger than life but halfway to it (a great white about 3.5x Earl, a yellowfin about 1.4x),
// and never under about a quarter of Earl, so the smallest (prawns, firefly squid) are still seen
// (7.11.2, owner) animals at their real length beside a real-sized diver; only the small ones a little larger, so they can be
// seen and tapped (a 6 cm hatchetfish drawn at 18 cm, a third of his head). (owner) Every animal a little larger than life,
// the big ones most (x1.1 to x1.2 from 0.3 to 2.5 m: a 4.3 m great white is drawn 5.2 m, three times his body)
export const fishDrawLen = (len) => Math.max(len * (1.1 + 0.1 * smoothstep(0.3, 2.5, len)), 0.14 + len * 0.7);
// Earl's height in metres
export const EARL_H = EARL_SIZE; // (7.11.2)
const SPRITE_PERIOD = (Math.PI * 2) / 3,
  SPRITE_FRAMES = 16; // (16 frames a swim cycle: half the building of 32, and it still reads smooth)
// seabed life that bends with the water (the rest is stone, shell or stiff)
const LAID = new Set(['star']);
const FLOOR_OLD = new Set([
  'basketstar',
  'gardeneel'
]); /* (7.28.1) kept as their old floor drawings: the paintings show a basket star and a feather star from above and a garden eel swimming, where on the floor they stand up as bushes and out of burrows */ /* (7.28.1) floor animals painted from above that the floor picture lays down */
const SWAY = new Set(['anemone', 'plumose', 'seagrass', 'sealettuce', 'sugarkelp', 'oarweed', 'tubeworm', 'xmastree', 'basketstar', 'seasquirt']);
const CACHE_SKIP = new Set([
  'jelly',
  'siphonophore',
  'manowar',
  'oarfish',
  'gulper',
  'dragon',
  'comb',
  'eel',
  'viper',
  'sperm',
  'orca',
  'dolphin',
  'sleeper'
]); // what's left of a beam after a few metres of seawater

export function dayCycle(t) {
  // 10 minute day: 5 day, 1 sunset, 3 night, 1 sunrise
  const c = ((t % 600) + 600) % 600;
  let light, phase;
  if (c < 300) {
    light = 1;
    phase = 'day';
  } else if (c < 360) {
    light = lerp(1, 0.035, smoothstep(0, 1, (c - 300) / 60));
    phase = 'sunset';
  } else if (c < 540) {
    light = 0.035;
    phase = 'night';
  } else {
    light = lerp(0.035, 1, smoothstep(0, 1, (c - 540) / 60));
    phase = 'sunrise';
  }
  return { light, phase, c, sun: c < 360 ? c / 360 : null, moon: c >= 330 && c < 570 ? (c - 330) / 240 : null };
}

export function ambientAt(depth, dayLight) {
  if (depth < 0) return Math.sqrt(dayLight);
  // (7.9.23, owner) the light falls twice as fast with depth as before; (10.0.0, owner: "150 m by day should be deep blue") a little slower again:
  // 150 m is a deep blue by day, 300 m is night
  return Math.sqrt(dayLight * Math.exp(-depth / 92));
}

// how many soft layers a lamp beam is built from (more = smoother edge)
const FEATHER = 10;
// Earl's hand torch is a small dive light: well below the submersible's floodlights
const TORCH = 0.62;
// base brightness of every creature's living light (halo, the light it casts, and the organ itself)
const BIO_BRIGHT = 0.6;
let HUSH = 0; // 0..1: the thing below is close and hunting, and the living lights go out

// what the yard has done to the sub, from the profile: the hull mark (from her depth rating) and
// each upgrade's fittings, for drawSub
export function subLook(P, addons) {
  if (!P) return { mark: 0 };
  return {
    mark: markOf(statValue(P, 'depth')),
    engine: lv(P, 'subSpeed'),
    air: lv(P, 'depth') * 5,
    ballast: lv(P, 'ballast'),
    rack: statValue(P, 'airTanks'), // (the air bottles on her hull come with each new sub)
    name: P.subName || 'Earl',
    chambers: statValue(P, 'pressTanks'),
    chamberLv: lv(P, 'pressRating'),
    tank: lv(P, 'subTank'),
    reach: lv(P, 'armReach'),
    jaw: lv(P, 'armSize'),
    hyd: lv(P, 'armSpeed'),
    quiet: !!(addons || P.addons || {}).quiet,
    recall: !!(addons || P.addons || {}).recall,
    mast: false // (2.9.2: no light mast)
  };
}

// (6.5.7) bioluminescence belongs to the dark: in the top 100 m nothing glows (krill, shallow jellies, the lanternfish
// that come up at night are seen by the lamp like anything else), except now and then a deep animal come up, which
// still carries its light
const glowOf = (o) => {
  const v = o.sp.v.glow;
  if (!v) return 0;
  return o.y >= 100 || (o.sp.dmin || 0) >= 150 ? v : 0;
};
// (7.9.20) where the headland's rock meets the reef's sand: a ragged line leaning east as it goes down
const cliffEdgeX = (y) => SEA_X0 + 0.5 + Math.max(0, y - 24) * 0.55 + 0.6 * Math.sin(y * 1.7) + 0.35 * Math.sin(y * 4.3 + 1.1);
// (7.9.18, owner) living light: each organ a pinprick at its place (biolight.js), pushed as [x, y, level, size, colour];
// how bright it shows is worked out where the lights are drawn, from the light falling on it and the eye's adaptation
const LV = [];
function emitOrgans(out, c, x, y, Ld, tilt, t, every = 1) {
  const P = bioPattern(c.sp),
    drift = c.sp.v.hab === 'drift';
  const fx = drift ? 1 : c.dir > 0 ? Math.cos(tilt) : -Math.cos(tilt),
    fy = drift ? 0 : Math.sin(tilt),
    dn = fx >= 0 ? 1 : -1,
    bx = -fy * dn,
    by = fx * dn;
  const fleeing = c.fleeT > 0;
  if (fleeing && !c._bf) bioStartle(c.x, c.y, t);
  c._bf = fleeing;
  const st = Math.max(fleeing ? 0.8 : 0, startleAt(c.x, c.y, t));
  bioLevels(P, c, t, st, c._lit || 0, LV);
  // (7.9.18, owner) never a line: on a small fish only the organs that keep a clear gap on screen show (a few pixels long, a
  // lanternfish shows two or three points, not a dash); the brightest win the place
  const n0 = out.length,
    leg = LEGENDARY.has(c.sp.id) ? 1 : 0,
    gap = leg ? 2.2 : 2.6; /* (7.17.1, owner) a legend's organs burn: never fainter than half, closer together, and seen even beside a lamp (below) */
  for (let i = 0; i < P.pts.length; i += every) {
    const k = LV[i];
    if (!(k > 0.015)) continue;
    const [u, v, sz] = P.pts[i];
    const px = x + fx * u * Ld + bx * v * Ld,
      py = y + fy * u * Ld + by * v * Ld;
    let near = -1;
    for (let j = n0; j < out.length; j++) {
      const q = out[j],
        dx = q[0] - px,
        dy = q[1] - py;
      if (dx * dx + dy * dy < gap * gap) {
        near = j;
        break;
      }
    }
    if (near >= 0) {
      if (out[near][2] < k) out[near] = [px, py, k, sz, out[near][4]];
      continue;
    }
    out.push([
      px,
      py,
      leg
        ? Math.min(1, k * 1.25)
        : k /* (7.24.0, owner) a legend's lights live more, they do not burn steadily (the half-strength floor read as LEDs) */,
      sz,
      P.pts[i][4] || (P.kind === 'loosejaw' && i === 1 ? P.c1 : P.c0),
      leg
    ]);
  }
}
// (7.0.6) The whale fall: a great whale's skeleton, about 32 m, lying on its belly on a shelf of rock, painted once into
// a picture (40 px a metre) and laid in. As the real thing: a long low skull with its flat rostrum resting on the rock
// and the two great jawbones splayed out beside it; the spine sagging along the shelf, its vertebrae big at the chest
// and shrinking to the tail, a short spine standing on each; the ribs a cage, each arching down from the spine to the
// rock, near ones bright, far ones in shadow, a few snapped; a flipper's bones fanned on the rock. Every bone is
// shaded as round: a dark edge, the bone, a lit top. Stained, pitted, a white mat of bacteria at its foot, rags of
// flesh still in the ribs. glow: the same picture again, faint and added on after the light, so it is seen from afar.
// (7.36.0, owner: "the bones are fine, keep them that way, the size and everything; improve the detail on it and the stuff
// around it, and make sure it's drawn correctly") The same skeleton, every bone where it was (the geometry below is the
// old one, its random draws spent in the same order), painted at 64 px a metre and baked once into assets/whalefall.webp
// (tools/bake_whalefall.cjs; painted here only if the file is missing). Over the bones, as a fall some years old looks
// (MBARI's and NOAA's whale-fall footage; Osedax photographs, Rouse et al.): porous pitting, rust and olive stains, the
// black of sulfide climbing from the ooze, cracks in the skull and jaws, carpets of bone-eating worms' red plumes on their
// tops, white and sulphur-yellow bacterial mats over them and hanging in threads, limpets. Round them, on the plain itself
// (no shelf of rock): the dark, enriched ooze, mats on it, beds of half-buried white clams and dark mussels, the tail's
// last vertebrae and snapped ribs scattered off the line, silt heaped against every foot, burrows and worm tubes. No glow:
// it is seen only by a light, as everything at 3,300 m (the faint added copy was drawn over the sub)
const WK = 64,
  WML = 7,
  WMR = 8,
  WTOP = 7.4,
  WBOT = 1.3,
  WLEN = 34;
let WHALE_PIC = null,
  WHALE_IMG = null;
function whalePicture() {
  if (WHALE_PIC) return WHALE_PIC;
  if (!WHALE_IMG) {
    WHALE_IMG = new Image();
    WHALE_IMG.onload = () => {
      WHALE_PIC = WHALE_IMG;
    };
    WHALE_IMG.onerror = () => {
      WHALE_PIC = paintWhaleFall();
    };
    WHALE_IMG.src = 'assets/whalefall.webp';
  } // loaded the first time it is near
  return null;
}
export function paintWhaleFall() {
  const K = WK,
    Wd = Math.round((WLEN + WML + WMR) * K),
    Hd = Math.round((WTOP + WBOT) * K);
  const mk = () => {
    const cv = document.createElement('canvas');
    cv.width = Wd;
    cv.height = Hd;
    return cv;
  };
  const cA = mk(),
    cB = mk(),
    cC = mk(),
    a = cA.getContext('2d'),
    x = cB.getContext('2d'),
    f = cC.getContext('2d'); // the ground behind, the bones, what lies in front
  const X = (m) => (m + 1 + WML) * K,
    Y = (m) => (WTOP + m) * K,
    FL = Y(0); // m: metres from the skull's tip; y up is negative
  let sd = 77;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  let s2 = 4111;
  const q = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; // the new detail's own draws
  const rgba = (c, al) => `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)})`;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const bone = (path, w, far = false) => {
    // a round bone: dark edge, body, lit top
    x.strokeStyle = far ? '#1c1810' : '#2e271a';
    x.lineWidth = w * K * 1.35;
    x.stroke(path);
    x.strokeStyle = far ? '#6c6450' : '#b4a882';
    x.lineWidth = w * K;
    x.stroke(path);
    x.save();
    x.translate(0, -w * K * 0.22);
    x.strokeStyle = far ? 'rgba(150,142,118,0.5)' : 'rgba(232,224,196,0.85)';
    x.lineWidth = w * K * 0.32;
    x.stroke(path);
    x.restore();
  };
  for (let i = 0; i < 420; i++) r(); // (7.36.0) the old mat's draws, spent so every bone below falls as before
  // the spine, sagging along the cage; (7.36.0, owner) past the ribs nothing holds it up, so it comes down to the ooze within
  // 4 m and the tail's vertebrae lie on the ground, a little out of line, their spines fallen over (they hung in the water)
  const spY0 = (m) =>
      -3.3 + (m - 9) * 0.07 + 0.12 * Math.sin((m - 9) * 0.35) /* (7.36.0, owner) sloping down from the shoulders toward the tail, not a level run */,
    tailSz = (m) => Math.max(0.09, 0.42 - (m - 24) * 0.035),
    onG = (m) => -tailSz(m) * 0.88;
  const spY = (m) => {
    if (m <= 24) return spY0(m);
    if (m >= 28) return onG(m) + Math.sin(m * 37.3) * 0.03;
    const t = (m - 24) / 4,
      k = t * t * (3 - 2 * t);
    return spY0(24) + (onG(m) - spY0(24)) * k;
  };
  // a lying vertebra turned a little its own way // the spine, sagging, falling toward the tail
  const tRot = (m) => (m >= 27 ? Math.sin(m * 91.7) * 0.45 : 0);
  // far ribs (the far side of the cage, in shadow)
  const ribs = [];
  for (let k = 0; k < 15; k++) ribs.push(10.2 + k * 0.95);
  // (7.36.0, owner: "the rib cage looks a bit too parallel") each rib a little smaller toward the back and leaning further back
  const rs = (k) => 1 - k * 0.034,
    rl = (k) => k * 0.17;
  ribs.forEach((m, k) => {
    const top = spY(m),
      s = rs(k),
      l = rl(k),
      p = new Path2D();
    p.moveTo(X(m), Y(top));
    p.bezierCurveTo(X(m + 1.6 * s + l * 0.5), Y(top - 0.9 * s), X(m + 2.4 * s + l), Y(-1.4 * s), X(m + 1.5 * s + l), Y(-0.15));
    bone(p, 0.2 * (0.8 + 0.2 * s), true);
  });
  // the spine: centra shrinking to the tail, each with its spine
  for (let m = 8.4; m <= 33; m += 0.62) {
    const sz = m < 24 ? 0.42 : 0.42 - (m - 24) * 0.035,
      y = spY(m);
    x.fillStyle = '#2e271a';
    x.beginPath();
    x.ellipse(X(m), Y(y), sz * K * 0.62, sz * K, tRot(m), 0, Math.PI * 2);
    x.fill();
    const g = x.createLinearGradient(0, Y(y - sz), 0, Y(y + sz));
    g.addColorStop(0, '#e2d8b8');
    g.addColorStop(0.5, '#b0a47e');
    g.addColorStop(1, '#5e5440');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(X(m), Y(y), sz * K * 0.5, sz * K * 0.86, tRot(m), 0, Math.PI * 2);
    x.fill();
    if (m < 30) {
      const p = new Path2D(),
        down = m >= 27;
      p.moveTo(X(m), Y(y - sz * 0.8));
      if (down) p.lineTo(X(m - sz * 2.3), Y(y - sz * 0.35)); /* fallen over on the ooze */
      else p.lineTo(X(m - 0.25 + (m - 8.4) * 0.045), Y(y - sz * Math.max(1.5, 3.3 - (m - 8.4) * 0.1)));
      /* (7.36.0, owner) tallest at the shoulders, each a little shorter and leaning further back */ bone(p, Math.max(0.08, sz * 0.32));
    }
  }
  // near ribs: the cage in front, arching down to the rock; a few snapped short
  ribs.forEach((m, k) => {
    const top = spY(m),
      snap = r() < 0.2,
      s = rs(k),
      l = rl(k),
      p = new Path2D();
    p.moveTo(X(m), Y(top));
    if (snap) p.quadraticCurveTo(X(m - 1.6 * s + l * 0.6), Y(top + 0.6), X(m - 1.9 * s + l * 0.7), Y(top + 1.6));
    else p.bezierCurveTo(X(m - 1.4 * s + l * 0.4), Y(top - 0.7 * s), X(m - 2.6 * s + l), Y(-1.6 * s), X(m - 1.9 * s + l), Y(-0.12));
    bone(p, 0.26 * (0.8 + 0.2 * s));
    if (!snap && r() < 0.3) {
      x.strokeStyle = 'rgba(78,56,44,0.6)';
      x.lineWidth = K * 0.07;
      x.beginPath();
      x.moveTo(X(m - 1.6), Y(top + 1.2));
      x.quadraticCurveTo(X(m - 1.2), Y(top + 2.2), X(m - 1.5), Y(top + 2.9));
      x.stroke();
    }
  });
  // the flipper: a shoulder blade, the arm, and the finger bones fanned on the rock
  {
    const sc = new Path2D();
    sc.moveTo(X(9.8), Y(-2.6));
    sc.lineTo(X(10.6), Y(-1.2));
    bone(sc, 0.55);
    const arm = new Path2D();
    arm.moveTo(X(10.6), Y(-1.2));
    arm.lineTo(X(9.2), Y(-0.35));
    bone(arm, 0.3);
    for (let f = 0; f < 4; f++) {
      const d = new Path2D();
      d.moveTo(X(9.2), Y(-0.35));
      d.lineTo(X(7.6 - f * 0.3), Y(-0.12 - f * 0.05));
      bone(d, 0.12);
    }
  }
  // the skull: cranium, and the long flat rostrum resting on the rock
  {
    const sk = new Path2D();
    sk.moveTo(X(9.6), Y(-3.3));
    sk.bezierCurveTo(X(8.4), Y(-4.1), X(6.6), Y(-3.4), X(5.2), Y(-2.1));
    sk.bezierCurveTo(X(3.2), Y(-1.2), X(1.2), Y(-0.6), X(0), Y(-0.35));
    sk.lineTo(X(0.1), Y(-0.08));
    sk.bezierCurveTo(X(2.6), Y(-0.25), X(6), Y(-0.6), X(8.4), Y(-1.4));
    sk.quadraticCurveTo(X(9.8), Y(-2), X(9.6), Y(-3.3));
    sk.closePath();
    x.strokeStyle = '#2e271a';
    x.lineWidth = K * 0.16;
    x.stroke(sk);
    const g = x.createLinearGradient(0, Y(-4), 0, Y(0));
    g.addColorStop(0, '#e6dcbc');
    g.addColorStop(0.5, '#b8ac86');
    g.addColorStop(1, '#5e5440');
    x.fillStyle = g;
    x.fill(sk);
    x.save();
    x.clip(sk);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(60,46,30,${0.12 + r() * 0.25})`;
      x.beginPath();
      x.arc(X(r() * 9.6), Y(-0.2 - r() * 3.6), K * (0.03 + r() * 0.08), 0, Math.PI * 2);
      x.fill();
    }
    x.restore();
    x.strokeStyle = 'rgba(60,46,30,0.55)';
    x.lineWidth = K * 0.05;
    x.beginPath();
    x.moveTo(X(8.6), Y(-2.9));
    x.bezierCurveTo(X(6), Y(-2), X(3), Y(-0.9), X(0.4), Y(-0.3));
    x.stroke(); // the rostrum's ridge
    x.fillStyle = '#0a0806';
    x.beginPath();
    x.ellipse(X(8.3), Y(-2.2), K * 0.5, K * 0.36, -0.3, 0, Math.PI * 2);
    x.fill();
  } // the eye socket
  // the two jawbones: great bows, one lying on the rock, the far one splayed behind
  {
    const j1 = new Path2D();
    j1.moveTo(X(9), Y(-1.0));
    j1.quadraticCurveTo(X(4.5), Y(0.15), X(-0.6), Y(-0.9));
    bone(j1, 0.36, true);
    const j2 = new Path2D();
    j2.moveTo(X(9.3), Y(-0.8));
    j2.quadraticCurveTo(X(5), Y(0.05), X(0.4), Y(-0.15));
    bone(j2, 0.42);
  }
  // ---- (7.36.0) the small bones off the line: the tail's last vertebrae dragged away, snapped ribs lying on the near
  // side, finger bones; drawn as bones so the detail below takes them too
  for (let i = 0; i < 7; i++) {
    const m = 33.6 + i * 0.75 + q() * 0.3,
      sz = Math.max(0.07, 0.15 - i * 0.012),
      y = -sz * 0.7 + q() * 0.04,
      rot = q() - 0.5;
    x.fillStyle = '#2e271a';
    x.beginPath();
    x.ellipse(X(m), Y(y), sz * K * 0.75, sz * K * 0.95, rot, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#a89c78';
    x.beginPath();
    x.ellipse(X(m), Y(y), sz * K * 0.6, sz * K * 0.8, rot, 0, Math.PI * 2);
    x.fill();
  }
  for (const [m0, len, w, b] of [
    [14.5, 2.6, 0.2, 0.06],
    [21, 2.1, 0.18, -0.05],
    [27.5, 1.4, 0.16, 0.1],
    [-3.2, 1.1, 0.14, 0.12],
    [36.5, 1.3, 0.12, -0.08]
  ]) {
    const p = new Path2D();
    p.moveTo(X(m0), Y(-w * 0.5));
    p.quadraticCurveTo(X(m0 + len * 0.5), Y(-w * 0.5 - 0.22 + b), X(m0 + len), Y(-w * 0.45));
    bone(p, w);
  }
  for (let i = 0; i < 5; i++) {
    const p = new Path2D(),
      m = 5.5 + i * 0.5 + q() * 0.3;
    p.moveTo(X(m), Y(-0.06));
    p.lineTo(X(m + 0.3 + q() * 0.2), Y(-0.08 - q() * 0.05));
    bone(p, 0.08);
  }

  // ---- (7.36.0) detail on the bones only ('source-atop': nothing spills off a bone)
  const A0 = x.getImageData(0, 0, Wd, Hd).data,
    al = (px, py) => (px < 0 || py < 0 || px >= Wd || py >= Hd ? 0 : A0[(py * Wd + px) * 4 + 3]);
  const tops = [];
  // the bones' upper edges
  for (let px = 0; px < Wd; px += 2) for (let py = 3; py < Hd; py++) if (al(px, py) > 200 && al(px, py - 3) < 30) tops.push([px, py]);
  const unders = [];
  for (let px = 0; px < Wd; px += 3)
    // and their lower ones, clear of the ground
    for (let py = 0; py < Hd - 3; py++) if (al(px, py) > 200 && al(px, py + 3) < 30 && py < FL - K * 0.25) unders.push([px, py]);
  x.save();
  x.globalCompositeOperation = 'source-atop';
  const blot = (cx, cy, R, c, a0) => {
    for (let i = 0; i < 7; i++) {
      x.fillStyle = rgba(c, a0 * (0.5 + q() * 0.5));
      x.beginPath();
      x.ellipse(cx + (q() - 0.5) * R * 1.4, cy + (q() - 0.5) * R * 0.9, R * (0.25 + q() * 0.5), R * (0.15 + q() * 0.35), q() * 3, 0, Math.PI * 2);
      x.fill();
    }
  };
  x.fillStyle = 'rgba(78,84,70,0.3)';
  x.fillRect(0, 0, Wd, Hd); // years in the water: the cream gone to a weathered grey-olive
  for (let i = 0; i < 3200; i++) {
    x.fillStyle = rgba(
      [
        [96, 70, 46],
        [60, 64, 48],
        [40, 36, 30],
        [170, 164, 140]
      ][Math.floor(q() * 4)],
      0.035 + q() * 0.05
    );
    x.beginPath();
    x.ellipse(q() * Wd, Y(-q() * 4.3), K * (0.05 + q() * 0.25), K * (0.04 + q() * 0.16), q() * 3, 0, Math.PI * 2);
    x.fill();
  } // mottling, soft and fine
  for (let i = 0; i < 340; i++) {
    const cx = q() * Wd,
      cy = Y(-q() * 4.2);
    x.fillStyle = rgba(q() < 0.6 ? [104, 70, 42] : [34, 30, 26], 0.06 + q() * 0.1);
    x.beginPath();
    x.ellipse(cx, cy, K * (0.25 + q() * 1.0), K * (0.015 + q() * 0.045), (q() - 0.5) * 0.5, 0, Math.PI * 2);
    x.fill();
  } // streaks of rust and grime along the bones
  void blot;
  for (let pass = 0; pass < 7; pass++)
    for (let px = 0; px < Wd; px += 3) {
      const h = (K * (0.18 + 0.5 * Math.abs(Math.sin(px * 0.0041 + pass) * Math.sin(px * 0.017))) * (pass + 1)) / 7;
      x.fillStyle = 'rgba(14,12,10,0.11)';
      x.fillRect(px, FL - h + (q() - 0.5) * 4, 3, h + K);
    } // the sulfide's black, climbing from the ooze in ragged steps
  for (let i = 0; i < 9000; i++) {
    const px = q() * Wd,
      py = Y(-q() * 4.3),
      dk = q() < 0.78;
    x.fillStyle = dk ? `rgba(34,26,18,${(0.18 + q() * 0.3).toFixed(2)})` : `rgba(236,228,204,${(0.12 + q() * 0.2).toFixed(2)})`;
    x.fillRect(px, py, q() < 0.3 ? 2 : 1, q() < 0.3 ? 2 : 1);
  } // pitting: the bone gone porous
  x.strokeStyle = 'rgba(40,30,20,0.5)';
  x.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    let px = X(q() * 9.5),
      py = Y(-0.4 - q() * 3),
      dir = q() * 6;
    x.beginPath();
    x.moveTo(px, py);
    for (let s = 0; s < 14; s++) {
      dir += (q() - 0.5) * 0.9;
      px += Math.cos(dir) * 3;
      py += Math.sin(dir) * 2;
      x.lineTo(px, py);
    }
    x.stroke();
  } // cracks in the skull and jaws
  for (let m = 8.4; m <= 33; m += 0.62) {
    const sz = m < 24 ? 0.42 : 0.42 - (m - 24) * 0.035,
      y = spY(m);
    x.strokeStyle = 'rgba(46,36,24,0.45)';
    x.lineWidth = Math.max(1, K * 0.025);
    x.beginPath();
    x.ellipse(X(m), Y(y), sz * K * 0.34, sz * K * 0.62, tRot(m), 0, Math.PI * 2);
    x.stroke();
  } // each centrum's growth plate
  // bone-eating worms: a red carpet in patches along the tops, a few longer plumes standing out
  const patches = [];
  for (let i = 0; i < 34; i++) patches.push([X(-0.5 + q() * 34), K * (0.4 + q() * 1.4)]);
  for (const [px, py] of tops) {
    let w = 0;
    for (const [cx, R] of patches) {
      const d = Math.abs(px - cx);
      if (d < R) w = Math.max(w, 1 - d / R);
    }
    if (w <= 0 || q() > w * 1.3) continue;
    for (let k = 0; k < 3; k++) {
      const hx = px + (q() - 0.5) * 3,
        h = 2 + q() * (q() < 0.08 ? 9 : 4);
      x.strokeStyle = `rgba(222,206,190,${(0.5 + q() * 0.3).toFixed(2)})`;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(hx, py + 2);
      x.lineTo(hx + (q() - 0.5) * 2, py - h * 0.45);
      x.stroke();
      x.strokeStyle = q() < 0.7 ? `rgba(176,58,62,${(0.55 + q() * 0.35).toFixed(2)})` : `rgba(214,120,118,${(0.5 + q() * 0.3).toFixed(2)})`;
      x.beginPath();
      x.moveTo(hx + (q() - 0.5), py - h * 0.4);
      x.lineTo(hx + (q() - 0.5) * 3, py - h);
      x.stroke();
    }
  }
  // bacterial mats: white and sulphur-yellow films over the tops
  const mats = [];
  // white, and a dull sulphur (never a yellow that reads as gold)
  for (let i = 0; i < 26; i++) mats.push([X(-0.5 + q() * 34), K * (0.3 + q() * 1.1), q() < 0.7 ? [226, 224, 208] : [190, 182, 150]]);
  for (const [px, py] of tops)
    for (const [cx, R, c] of mats) {
      const d = Math.abs(px - cx);
      if (d > R || q() > 0.55 * (1 - d / R)) continue;
      x.fillStyle = rgba(c, 0.1 + q() * 0.2);
      x.beginPath();
      x.ellipse(px, py + 2 + q() * 4, 2 + q() * 5, 1.5 + q() * 3.5, 0, 0, Math.PI * 2);
      x.fill();
    }
  // limpets on the bones' tops
  for (let i = 0; i < 70; i++) {
    const [px, py] = tops[Math.floor(q() * tops.length)];
    x.fillStyle = 'rgba(40,34,28,0.8)';
    x.beginPath();
    x.moveTo(px - 3, py + 1);
    x.lineTo(px, py - 3);
    x.lineTo(px + 3, py + 1);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(196,186,160,0.85)';
    x.beginPath();
    x.moveTo(px - 2, py + 0.5);
    x.lineTo(px, py - 2.2);
    x.lineTo(px + 1.4, py + 0.5);
    x.closePath();
    x.fill();
  }
  x.restore();
  // the mats' threads hanging from the bones' undersides (off the bone, so drawn the normal way)
  for (const [px, py] of unders) {
    if (q() > 0.035) continue;
    const n = 1 + Math.floor(q() * 3);
    for (let k = 0; k < n; k++) {
      const hx = px + (q() - 0.5) * 4,
        h = 3 + q() * 12;
      x.strokeStyle = `rgba(226,222,204,${(0.18 + q() * 0.25).toFixed(2)})`;
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(hx, py - 1);
      x.quadraticCurveTo(hx + (q() - 0.5) * 3, py + h * 0.6, hx + (q() - 0.5) * 4, py + h);
      x.stroke();
    }
  }

  // ---- (7.36.0) the ground behind and under it: the enriched ooze, dark and stained, mats on it, burrows
  const near = (m) => (m >= -1 && m <= 34 ? 1 : Math.max(0, 1 - (m < -1 ? -1 - m : m - 34) / 6.5)); // how much of the fall's richness reaches here
  for (let i = 0; i < 520; i++) {
    const m = -WML - 1 + q() * (WLEN + WML + WMR),
      k = near(m);
    if (q() > k) continue;
    const cy = FL + K * (0.05 + q() * 1.0),
      w = K * (0.3 + q() * 2.2);
    a.fillStyle = rgba([16, 14, 12], (0.1 + q() * 0.16) * (1 - (cy - FL) / (K * 1.3)));
    a.beginPath();
    a.ellipse(X(m), cy, w, K * (0.06 + q() * 0.18), 0, 0, Math.PI * 2);
    a.fill();
  }
  for (let i = 0; i < 46; i++) {
    const m0 = -WML - 1 + q() * (WLEN + WML + WMR);
    if (q() > near(m0)) continue;
    const len = 0.4 + q() * 2.6,
      col = q() < 0.72 ? [228, 226, 210] : q() < 0.6 ? [190, 182, 150] : [150, 104, 70];
    for (let m = m0; m < m0 + len; m += 0.05) {
      a.fillStyle = rgba(col, 0.22 + q() * 0.3);
      a.beginPath();
      a.ellipse(X(m), FL + K * q() * 0.07, K * (0.04 + q() * 0.09), K * (0.02 + q() * 0.035), 0, 0, Math.PI * 2);
      a.fill();
    }
  } // mats lying on the ooze: white, sulphur, a few orange
  for (let i = 0; i < 160; i++) {
    const m = -WML + q() * (WLEN + WML + WMR);
    if (q() > near(m) * 0.8) continue;
    a.fillStyle = 'rgba(8,6,6,0.6)';
    a.beginPath();
    a.ellipse(X(m), FL + K * (0.08 + q() * 0.9), 1 + q() * 2.2, 0.8 + q() * 1.2, 0, 0, Math.PI * 2);
    a.fill();
  } // burrows in the face of the ooze

  // ---- (7.36.0) in front: silt heaped against every foot, the clam and mussel beds, worm tubes
  const SILT = [92, 88, 78];
  {
    const hAt = new Float32Array(Wd);
    for (let px = 0; px < Wd; px++) {
      let h = 0;
      for (let py = Math.round(FL - K * 0.6); py < FL + 2; py++)
        if (al(px, py) > 120) {
          h = FL - py;
          break;
        }
      hAt[px] = h;
    }
    const sm = new Float32Array(Wd);
    for (let px = 0; px < Wd; px++) {
      let s = 0,
        n = 0;
      for (let d = -20; d <= 20; d += 2) {
        s += hAt[Math.min(Wd - 1, Math.max(0, px + d))];
        n++;
      }
      sm[px] = s / n;
    }
    const ph = [q() * 6, q() * 6, q() * 6],
      hh = (px) => {
        const m = px / K - 1 - WML,
          lump = K * near(m) * (0.035 * Math.sin(m * 1.7 + ph[0]) + 0.03 * Math.sin(m * 4.3 + ph[1]) + 0.02 * Math.sin(m * 9.1 + ph[2]));
        return Math.min(K * 0.38, sm[px] * 0.7) * (0.75 + 0.25 * Math.sin(m * 2.3 + ph[1])) + lump;
      };
    f.beginPath();
    f.moveTo(0, FL + K * 0.4);
    for (let px = 0; px < Wd; px += 2) f.lineTo(px, FL - Math.max(0, hh(px) + (q() - 0.5) * 1.4));
    f.lineTo(Wd, FL + K * 0.4);
    f.closePath();
    f.save();
    f.clip();
    for (let s = 0; s < 6; s++) {
      f.fillStyle = rgba(
        SILT.map((v) => v - s * 6),
        0.95 - s * 0.16
      );
      f.fillRect(0, FL - K * 0.32 + s * K * 0.12, Wd, K * 0.13);
    } // the heap, sinking into the ooze in steps (no gradient)
    for (let i = 0; i < 4000; i++) {
      f.fillStyle = q() < 0.5 ? 'rgba(40,36,30,0.35)' : 'rgba(150,144,128,0.3)';
      f.fillRect(q() * Wd, FL - K * 0.3 + q() * K * 0.5, 1, 1);
    }
    f.restore();
    f.strokeStyle = 'rgba(150,144,126,0.4)';
    f.lineWidth = 1;
    f.beginPath();
    for (let px = 0; px < Wd; px += 2) {
      const h = hh(px);
      if (h > K * 0.06) {
        f.moveTo(px, FL - h);
        f.lineTo(px + 2, FL - h);
      }
    }
    f.stroke();
  } // a pale lip where the heap catches light
  for (const [bm, bw] of [
    [2.5, 3],
    [11, 4],
    [19.5, 3.5],
    [29, 3],
    [-4.5, 2],
    [38, 2]
  ])
    for (let i = 0; i < Math.round(bw * 9); i++) {
      const cx = X(bm + (q() - 0.5) * bw),
        cy = FL + K * (q() * 0.05 - 0.015),
        w = K * (0.05 + q() * q() * 0.1),
        h = K * (0.03 + q() * 0.015),
        tilt = (q() - 0.5) * 0.6;
      if (q() < 0.6) {
        f.save();
        f.beginPath();
        f.rect(cx - w * 2, cy - h * 3, w * 4, h * 3 + K * 0.005);
        f.clip();
        f.fillStyle = 'rgba(40,34,28,0.9)';
        f.beginPath();
        f.ellipse(cx, cy, w * 1.08, h * 1.25, tilt, 0, Math.PI * 2);
        f.fill();
        f.fillStyle = 'rgba(206,200,182,0.95)';
        f.beginPath();
        f.ellipse(cx, cy, w, h, tilt, 0, Math.PI * 2);
        f.fill();
        f.strokeStyle = 'rgba(120,112,94,0.6)';
        f.lineWidth = 1;
        f.beginPath();
        f.ellipse(cx, cy, w * 0.6, h * 0.55, tilt, Math.PI, Math.PI * 2);
        f.stroke();
        f.restore();
      } // a white clam, half buried
      else {
        f.fillStyle = 'rgba(24,22,28,0.95)';
        f.beginPath();
        f.ellipse(cx, cy - h * 0.5, w * 0.55, h * 1.3, tilt * 2 - 0.4, 0, Math.PI * 2);
        f.fill();
        f.fillStyle = 'rgba(140,146,168,0.4)';
        f.fillRect(cx - 1, cy - h * 1.2, 2, 1);
      }
    } // a mussel standing in the silt
  for (let i = 0; i < 60; i++) {
    const m = -2 + q() * 38;
    if (q() > near(m)) continue;
    const cx = X(m),
      h = K * (0.05 + q() * 0.1);
    f.strokeStyle = 'rgba(176,164,140,0.75)';
    f.lineWidth = 1.2;
    f.beginPath();
    f.moveTo(cx, FL);
    f.lineTo(cx + (q() - 0.5) * 3, FL - h);
    f.stroke();
    f.fillStyle = 'rgba(190,80,76,0.7)';
    f.fillRect(cx - 1, FL - h - 2, 2, 2);
  } // worm tubes with a red tip

  // ---- (7.36.0, owner's notes on a review) shade inside the rib cage, on the ground behind it (ragged steps, no gradient)
  for (let pass = 0; pass < 6; pass++)
    for (let px = X(8.6); px < X(24.6); px += 3) {
      const m = px / K - 1 - WML,
        top = Y(spY(m) + 0.4 + pass * 0.45 + (q() - 0.5) * 0.15),
        edge = Math.min(1, (m - 8.6) / 1.5, (24.6 - m) / 2.5);
      if (top >= FL || q() > edge) continue;
      a.fillStyle = 'rgba(4,6,8,0.12)';
      a.fillRect(px, top, 3, FL - top + K * 0.15);
    }
  // chips and splinters of bone strewn round it, thinning away from it; pebbles, nodules and the plain's debris
  for (let i = 0; i < 90; i++) {
    const m = -WML + q() * (WLEN + WML + WMR);
    if (q() > near(m) * 0.9 + 0.08) continue;
    const cx = X(m),
      w = K * (0.015 + q() * q() * 0.14),
      h = w * (0.25 + q() * 0.3),
      rot = (q() - 0.5) * 0.5;
    f.fillStyle = 'rgba(46,38,28,0.9)';
    f.beginPath();
    f.ellipse(cx, FL - h * 0.3, w * 1.1, h * 1.2, rot, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = rgba(
      [140, 136, 112].map((v) => Math.round(v * (0.75 + q() * 0.25))),
      0.9
    ); /* one brightness for all three (never a random hue per chip) */
    f.beginPath();
    f.ellipse(cx, FL - h * 0.4, w, h, rot, 0, Math.PI * 2);
    f.fill();
  }
  for (let i = 0; i < 70; i++) {
    const m = -WML + q() * (WLEN + WML + WMR),
      cx = X(m),
      w = K * (0.025 + q() * 0.09),
      h = w * (0.55 + q() * 0.35),
      nod = q() < 0.5,
      sink = (q() * 0.9 - 0.2) * h;
    f.fillStyle = nod ? 'rgba(22,20,18,0.95)' : 'rgba(58,56,52,0.95)';
    f.beginPath();
    f.ellipse(cx, FL - h * 0.35 + sink, w, h, (q() - 0.5) * 0.4, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = nod ? 'rgba(90,86,80,0.35)' : 'rgba(120,116,106,0.45)';
    f.beginPath();
    f.ellipse(cx - w * 0.2, FL - h * 0.8 + sink, w * 0.5, h * 0.25, 0, 0, Math.PI * 2);
    f.fill();
  } // matte, darker than the silt, a dull lit top
  // small life that lives on a fall, small beside the bones so the whale reads as huge: brittle stars, squat lobsters,
  // snails, a few pale anemones and stalked sponges on the bones
  const onTop = () => tops[Math.floor(q() * tops.length)];
  for (let i = 0; i < 22; i++) {
    const g0 = q() < 0.5 ? onTop() : [X(-3 + q() * 40), FL - 1],
      cx = g0[0],
      cy = g0[1] - 1,
      R = K * (0.05 + q() * 0.05);
    f.strokeStyle = 'rgba(176,150,130,0.85)';
    f.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      const an = Math.PI + (k / 4) * Math.PI * 0.95 - 0.05 + (q() - 0.5) * 0.3,
        cu = (q() - 0.5) * 1.4;
      f.beginPath();
      f.moveTo(cx, cy);
      f.quadraticCurveTo(
        cx + Math.cos(an) * R * 0.6,
        cy + Math.sin(an) * R * 0.35,
        cx + Math.cos(an + cu) * R,
        cy + Math.min(1, Math.sin(an + cu) * R * 0.5)
      );
      f.stroke();
    }
    f.fillStyle = 'rgba(150,120,104,0.95)';
    f.beginPath();
    f.ellipse(cx, cy, 2, 1.4, 0, 0, Math.PI * 2);
    f.fill();
  } // brittle stars
  for (let i = 0; i < 14; i++) {
    const [cx, cy] = onTop(),
      s3 = q() < 0.5 ? 1 : -1;
    f.fillStyle = 'rgba(178,96,70,0.95)';
    f.beginPath();
    f.ellipse(cx, cy - 2, 3, 1.8, 0, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = 'rgba(178,96,70,0.9)';
    f.lineWidth = 1;
    f.beginPath();
    f.moveTo(cx + s3 * 2, cy - 2);
    f.lineTo(cx + s3 * 7, cy - 4);
    f.moveTo(cx + s3 * 2, cy - 2);
    f.lineTo(cx + s3 * 7, cy - 1);
    for (let k = -1; k <= 1; k++) {
      f.moveTo(cx + k * 1.5, cy - 1);
      f.lineTo(cx + k * 2.5 - s3, cy + 1);
    }
    f.stroke();
  } // squat lobsters, long claws forward
  for (let i = 0; i < 30; i++) {
    const [cx, cy] = q() < 0.6 ? onTop() : [X(-2 + q() * 38), FL];
    f.fillStyle = 'rgba(64,56,48,0.95)';
    f.beginPath();
    f.ellipse(cx, cy - 2, 2.4, 2, 0, 0, Math.PI * 2);
    f.fill();
    f.strokeStyle = 'rgba(150,138,116,0.7)';
    f.lineWidth = 0.8;
    f.beginPath();
    f.arc(cx - 0.3, cy - 2, 1.2, 0, Math.PI * 1.5);
    f.stroke();
  } // snails
  for (let i = 0; i < 9; i++) {
    const [cx, cy] = onTop(),
      h = K * (0.025 + q() * 0.03);
    f.fillStyle = 'rgba(206,190,176,0.9)';
    f.fillRect(cx - 1, cy - h, 2, h);
    f.strokeStyle = 'rgba(220,200,190,0.8)';
    f.lineWidth = 0.8;
    f.beginPath();
    for (let k = 0; k < 7; k++) {
      const an = -Math.PI / 2 + (k - 3) * 0.32;
      f.moveTo(cx, cy - h);
      f.lineTo(cx + Math.cos(an) * 3, cy - h + Math.sin(an) * 3);
    }
    f.stroke();
  } // pale anemones on stalks
  const skullTops = tops.filter(([px]) => px < X(9.6));
  for (let i = 0; i < 4; i++) {
    const [cx, cy] = skullTops[Math.floor(q() * skullTops.length)],
      h = K * (0.08 + q() * 0.06);
    f.strokeStyle = 'rgba(184,176,150,0.85)';
    f.lineWidth = 1.2;
    const ex = cx + (q() - 0.5) * 6;
    f.beginPath();
    f.moveTo(cx, cy);
    f.quadraticCurveTo(cx + (q() - 0.5) * 4, cy - h * 0.6, ex, cy - h);
    f.stroke();
    f.fillStyle = 'rgba(196,188,160,0.9)';
    f.beginPath();
    f.ellipse(ex, cy - h, 2.6, 3.4, 0, 0, Math.PI * 2);
    f.fill();
  } // stalked sponges

  const c = mk(),
    o = c.getContext('2d');
  o.drawImage(cA, 0, 0);
  o.drawImage(cB, 0, 0);
  o.drawImage(cC, 0, 0);
  return c;
}
// (9.24.0) the baked distance pictures per water (tools/bake_far.py)
const FAR_IMG =
  typeof Image !== 'undefined'
    ? { shelf: Object.assign(new Image(), { src: 'assets/far/shelf.png' }), twilight: Object.assign(new Image(), { src: 'assets/far/twilight.png' }) }
    : {};
function drawWhaleFall(ctx, S, Sy, ppm, F) {
  const c = whalePicture();
  if (!c) return;
  const k = ppm / WK; // m = -1 - WML, the picture's left edge, is F.x - 17 - WML
  ctx.drawImage(c, S(F.x - 17 - WML), Sy(F.y) - WTOP * ppm, c.width * k, c.height * k);
}

// (7.6.8, owner) Siphon's change: how much of him, and how much of the squid, is drawn now
const SIPH_FO = 0.24,
  SIPH_FI = 0.32;
function siphMix(Q) {
  if (!Q) return [1, 0];
  const J = Q.A.dur,
    t = Q.t;
  if (t < SIPH_FO) {
    const k = t / SIPH_FO;
    return [1 - k, k];
  }
  if (t < SIPH_FO + J) return [0, 1];
  const k = Math.min(1, (t - SIPH_FO - J) / SIPH_FI);
  return [k, 1 - k];
}
// (7.6.28, owner) a god ray, never a flat strip: a shaft of light made of several thin, very faint wedges of different
// widths and slants overlapping, each widening as it falls with soft sides, the whole fading in from nothing at the top and
// out to nothing below. The shape is worked out once per seed into a small grey picture; each frame it is copied onto a
// small canvas, broken along its length by slowly drifting bands (light through moving surface water) and tinted, then
// laid over the scene, scaled up and leaning as it sways
const RAY_TW = 96,
  RAY_TH = 192,
  RAY_TEX = [];
function rayTex(seed) {
  if (RAY_TEX[seed]) return RAY_TEX[seed];
  let sd = seed * 7919 + 13;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const n = 9 + Math.floor(rnd() * 4),
    W = [];
  // fanned from a narrow source: each wedge leaves near the middle at the top and leans out its own way; a few broad faint
  // ones make the body, the rest thin and a little brighter, so single rays can be told apart inside it
  for (let i = 0; i < n; i++) {
    const thin = i >= 3;
    W.push({
      cx: 0.5 + (rnd() - 0.5) * 0.08,
      dx: (rnd() - 0.5) * (thin ? 0.8 : 0.3),
      top: 0.008 + rnd() * 0.025,
      bot: thin ? 0.025 + rnd() * 0.07 : 0.18 + rnd() * 0.2,
      a: thin ? 0.08 + rnd() * 0.12 : 0.05 + rnd() * 0.05,
      y0: rnd() * 0.1,
      y1: 0.5 + rnd() * 0.5
    });
  }
  const c = document.createElement('canvas');
  c.width = RAY_TW;
  c.height = RAY_TH;
  const x = c.getContext('2d'),
    d = x.createImageData(RAY_TW, RAY_TH),
    A = d.data;
  for (let py = 0; py < RAY_TH; py++) {
    const v = py / (RAY_TH - 1);
    for (let px = 0; px < RAY_TW; px++) {
      const u = px / (RAY_TW - 1);
      let sum = 0;
      for (const w of W) {
        if (v < w.y0 || v > w.y1) continue;
        const k = (v - w.y0) / (w.y1 - w.y0),
          hw = w.top + (w.bot - w.top) * k,
          cx = w.cx + w.dx * k,
          q = 1 - Math.abs(u - cx) / hw;
        if (q <= 0) continue;
        const along = Math.min(1, k / 0.18) * Math.pow(1 - k, 1.3);
        sum += w.a * q * q * (3 - 2 * q) * along;
      }
      const o = (py * RAY_TW + px) * 4;
      A[o] = A[o + 1] = A[o + 2] = 255;
      A[o + 3] = Math.min(255, Math.round(sum * 255 * 2.2));
    }
  }
  x.putImageData(d, 0, 0);
  return (RAY_TEX[seed] = c);
}
function godRay(ctx, rc, x, y, len, w, tilt, col, a, t, seed) {
  if (a <= 0.002) return;
  const tex = rayTex(seed),
    bx = rc.getContext('2d');
  bx.setTransform(1, 0, 0, 1, 0, 0);
  bx.globalCompositeOperation = 'copy';
  bx.globalAlpha = 1;
  bx.drawImage(tex, 0, 0);
  // the drifting bands: a vertical mask, bright and dim in turn, sliding slowly down and breathing
  bx.globalCompositeOperation = 'destination-in';
  const bg = bx.createLinearGradient(0, 0, 0, RAY_TH),
    ph = (t * 0.07 + seed * 0.31) % 1;
  for (let i = 0; i <= 12; i++) {
    const v = i / 12,
      b = 0.55 + 0.45 * Math.sin((v - ph) * Math.PI * 2 * 3.2 + seed) * Math.sin((v + ph * 0.6) * Math.PI * 2 * 1.3 + 1.7);
    bg.addColorStop(v, `rgba(0,0,0,${Math.max(0.15, Math.min(1, b)).toFixed(3)})`);
  }
  bx.fillStyle = bg;
  bx.fillRect(0, 0, RAY_TW, RAY_TH);
  bx.globalCompositeOperation = 'source-in';
  bx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
  bx.fillRect(0, 0, RAY_TW, RAY_TH);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(rc, -w / 2, 0, w, len);
  ctx.restore();
}
// (7.9.0, owner) the crushed submersible on the second sea's plain, painted once onto its own canvas (a picture, not
// shapes drawn every frame): a small research sub of the kind with a crew sphere at the front inside a moulded fairing.
// The pressure hull gave way and the sphere is crushed in on itself; the fairing, once yellow, is torn back in plates and
// faded to a dirty cream, streaked with rust from its bolts; one skid snapped, a cable trailing; sediment heaped along its
// downslope side. Sits pointing left; its own lights are drawn live over it
function bakeWreck2() {
  const W = 920,
    H = 400,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  let sd = 7;
  const rnd = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  };
  const jag = (pts, amt) => pts.map(([px, py]) => [px + (rnd() - 0.5) * amt, py + (rnd() - 0.5) * amt]);
  const poly = (pts) => {
    x.beginPath();
    pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
    x.closePath();
  };
  // the frame and skids under it, the aft skid snapped
  x.strokeStyle = '#2b2a26';
  x.lineCap = 'round';
  x.lineWidth = 12;
  x.beginPath();
  x.moveTo(170, 330);
  x.lineTo(470, 336);
  x.stroke();
  x.beginPath();
  x.moveTo(540, 334);
  x.lineTo(700, 352);
  x.lineTo(728, 372);
  x.stroke();
  x.lineWidth = 7;
  for (const sx of [220, 330, 430, 610]) {
    x.beginPath();
    x.moveTo(sx, 300);
    x.lineTo(sx + 8, 332);
    x.stroke();
  }
  // the fairing: the after body, torn open at the top, its plates peeled back
  const body = jag(
    [
      [300, 150],
      [420, 120],
      [560, 112],
      [690, 128],
      [790, 168],
      [840, 222],
      [836, 270],
      [790, 300],
      [640, 316],
      [470, 318],
      [330, 310],
      [300, 250]
    ],
    6
  );
  const bg = x.createLinearGradient(0, 110, 0, 320);
  bg.addColorStop(0, '#c9b98a');
  bg.addColorStop(0.45, '#a89668');
  bg.addColorStop(1, '#5e5440');
  poly(body);
  x.fillStyle = bg;
  x.fill();
  x.save();
  x.clip();
  for (let i = 0; i < 26; i++) {
    const rx = 300 + rnd() * 540,
      ry = 120 + rnd() * 200,
      g2 = x.createRadialGradient(rx, ry, 0, rx, ry, 20 + rnd() * 50);
    g2.addColorStop(0, `rgba(${60 + rnd() * 30},${48 + rnd() * 20},${30},${0.18 + rnd() * 0.2})`);
    g2.addColorStop(1, 'rgba(60,48,30,0)');
    x.fillStyle = g2;
    x.fillRect(rx - 80, ry - 80, 160, 160);
  } // grime
  x.strokeStyle = 'rgba(40,32,20,0.55)';
  x.lineWidth = 2.5;
  for (const sx of [420, 540, 660, 770]) {
    x.beginPath();
    x.moveTo(sx, 110);
    x.quadraticCurveTo(sx + 6, 210, sx - 4, 320);
    x.stroke();
  } // panel seams
  x.fillStyle = 'rgba(40,32,22,0.7)';
  for (const sx of [420, 540, 660, 770])
    for (let yy = 140; yy < 310; yy += 22) {
      x.beginPath();
      x.arc(sx + 7, yy, 2.4, 0, TAU);
      x.fill();
    } // bolts
  for (let i = 0; i < 14; i++) {
    const sx = 400 + rnd() * 420,
      sy = 140 + rnd() * 120,
      len = 30 + rnd() * 80,
      wd = 2 + rnd() * 3,
      g3 = x.createLinearGradient(sx, sy, sx, sy + len);
    g3.addColorStop(0, 'rgba(120,58,26,0.45)');
    g3.addColorStop(1, 'rgba(120,58,26,0)');
    x.fillStyle = g3;
    x.beginPath();
    x.moveTo(sx - wd, sy);
    x.quadraticCurveTo(sx + wd * 0.4, sy + len * 0.5, sx + (rnd() - 0.5) * 4, sy + len);
    x.quadraticCurveTo(sx + wd * 1.4, sy + len * 0.5, sx + wd, sy);
    x.closePath();
    x.fill();
  } // rust running down from the bolts, tapering
  x.restore();
  // the tear across its top: a dark split with plate edges bent outward
  const tear = jag(
    [
      [470, 118],
      [520, 150],
      [575, 140],
      [610, 176],
      [660, 158],
      [700, 186],
      [690, 132],
      [640, 120],
      [560, 110]
    ],
    5
  );
  poly(tear);
  x.fillStyle = '#16140f';
  x.fill();
  x.strokeStyle = '#d4c597';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(470, 118);
  x.lineTo(520, 150);
  x.lineTo(575, 140);
  x.lineTo(610, 176);
  x.lineTo(660, 158);
  x.lineTo(700, 186);
  x.stroke();
  poly(
    jag(
      [
        [700, 186],
        [760, 150],
        [778, 104],
        [740, 126],
        [690, 132]
      ],
      3
    )
  );
  x.fillStyle = '#9d8d62';
  x.fill();
  x.strokeStyle = 'rgba(30,26,18,0.6)';
  x.lineWidth = 2;
  x.stroke(); // a plate peeled up and back
  // the crew sphere at the front: crushed in on itself, a crumpled dark mass with bright creased edges, the port starred
  const sph = [];
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * TAU,
      r = 118 * (0.72 + 0.28 * Math.abs(Math.sin(a * 2.3 + 1))) * (a > 0.6 && a < 2.4 ? 0.7 : 1);
    sph.push([230 + Math.cos(a) * r * 1.05, 210 + Math.sin(a) * r * 0.92]);
  }
  poly(jag(sph, 10));
  const sg2 = x.createRadialGradient(200, 160, 10, 230, 210, 140);
  sg2.addColorStop(0, '#76725f');
  sg2.addColorStop(0.6, '#4a4739');
  sg2.addColorStop(1, '#22211b');
  x.fillStyle = sg2;
  x.fill();
  x.save();
  x.clip();
  x.strokeStyle = 'rgba(214,206,176,0.55)';
  x.lineWidth = 2.2;
  for (let i = 0; i < 9; i++) {
    const a = rnd() * TAU,
      r0 = 30 + rnd() * 40;
    x.beginPath();
    x.moveTo(230 + Math.cos(a) * r0, 210 + Math.sin(a) * r0);
    x.lineTo(230 + Math.cos(a + 0.4) * 120, 210 + Math.sin(a + 0.4) * 110);
    x.stroke();
  } // creases, lit along their edges
  x.strokeStyle = 'rgba(0,0,0,0.5)';
  x.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const a = rnd() * TAU;
    x.beginPath();
    x.moveTo(230, 210);
    x.lineTo(230 + Math.cos(a) * 130, 210 + Math.sin(a) * 120);
    x.stroke();
  }
  x.restore();
  const vx = 168,
    vy = 196;
  x.fillStyle = '#2a2822';
  x.beginPath();
  x.ellipse(vx, vy, 40, 34, -0.2, 0, TAU);
  x.fill();
  x.strokeStyle = '#8a836c';
  x.lineWidth = 6;
  x.stroke(); // the port's ring, squeezed oval
  x.fillStyle = '#0d1012';
  x.beginPath();
  x.ellipse(vx, vy, 30, 25, -0.2, 0, TAU);
  x.fill();
  x.strokeStyle = 'rgba(200,208,214,0.45)';
  x.lineWidth = 1.1;
  for (let k = 0; k < 5; k++) {
    const a = k * 1.3 + rnd() * 0.5,
      m = 0.4 + rnd() * 0.3;
    x.beginPath();
    x.moveTo(vx + 6, vy - 4);
    x.lineTo(vx + 6 + Math.cos(a) * 30 * m, vy - 4 + Math.sin(a) * 25 * m + (rnd() - 0.5) * 6);
    x.lineTo(vx + Math.cos(a + 0.15) * 30, vy + Math.sin(a + 0.15) * 25);
    x.stroke();
  } // the port starred from one blow, a few broken cracks
  // the thruster cowl at the stern, knocked askew; a cable trailing from it to the sand
  x.save();
  x.translate(840, 230);
  x.rotate(0.35);
  const tg = x.createLinearGradient(0, -34, 0, 34);
  tg.addColorStop(0, '#4f4c42');
  tg.addColorStop(1, '#25241f');
  x.fillStyle = tg;
  x.fillRect(-10, -34, 52, 68);
  x.strokeStyle = '#191814';
  x.lineWidth = 3;
  x.strokeRect(-10, -34, 52, 68);
  x.restore();
  x.strokeStyle = '#1d1c18';
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(860, 262);
  x.bezierCurveTo(900, 300, 860, 360, 905, 392);
  x.stroke();
  // the status lamp's housing and the strobe's dome (lit live)
  x.fillStyle = '#2b2924';
  x.fillRect(352, 122, 24, 18);
  x.fillStyle = '#c8d4d8';
  x.beginPath();
  x.ellipse(364, 122, 11, 9, 0, Math.PI, 0);
  x.fill(); // the strobe's dome, on the hull's top
  // and a dusting of it on every upward face
  x.globalCompositeOperation = 'source-atop';
  const dg = x.createLinearGradient(0, 100, 0, 180);
  dg.addColorStop(0, 'rgba(150,142,120,0.35)');
  dg.addColorStop(1, 'rgba(150,142,120,0)');
  x.fillStyle = dg;
  x.fillRect(0, 60, W, 140);
  return c;
}
// (10.0.0, owner) the island's baked pictures (tools/bake_isle.py): loaded once, the first time the island is drawn
let ISLE_ART = null;
function isleArt() {
  if (ISLE_ART) return ISLE_ART;
  const A = (ISLE_ART = { ok: false, sandOk: false, tinted: {}, lvl: -1, hook: null });
  let n = 0;
  const one = () => {
    if (++n === 5) A.ok = true;
  };
  for (const k of ['palm_trunk', 'palm_parts', 'things']) {
    const im = new Image();
    im.onload = one;
    im.src = `assets/isle/${k}.png`;
    A[k] = im;
  }
  {
    const im = new Image();
    im.onload = () => {
      A.sandOk = true;
      A.hook && A.hook();
    };
    im.src = 'assets/isle/sand.png';
    A.sand = im;
  }
  fetch('assets/isle/palm.json')
    .then((r) => r.json())
    .then((j) => {
      A.palmJ = j;
      one();
    })
    .catch(() => {});
  fetch('assets/isle/things.json')
    .then((r) => r.json())
    .then((j) => {
      A.thingsJ = j;
      one();
    })
    .catch(() => {});
  return A;
}

export class Renderer {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.lc = document.createElement('canvas');
    this.lctx = this.lc.getContext('2d');
    this.gc = document.createElement('canvas');
    this.gctx = this.gc.getContext('2d'); // ghost buffer
    this.clouds = new Clouds();
    this.viewW = 30;
    this.cam = { x: BOAT.x - 7, y: 5.5, w: 30, h: 17, zoom: 1 }; // start on the boat, not panning in from afar
    this.stars = Array.from({ length: 140 }, (_, i) => [((i * 7919) % 1000) / 1000, (((i * 104729) % 1000) / 1000) * 0.6, ((i * 31) % 10) / 10]);
  }
  // quality (0.5..1) scales the internal resolution; the canvas is stretched to the window by CSS.
  // It is lowered automatically when frames run slow and raised again when there is headroom.
  resize() {
    if (this.quality === undefined) this.quality = 1;
    // at most 1.25x the screen: sharp, without drawing 1.5x the pixels; (5.3) on a phone or tablet 1x: its screen is
    // small and dense, and the fill it saves is most of a frame
    // (5.4) asked once, not every frame (matchMedia each frame cost a little on a phone); a phone's page is laid out
    // wider than its screen (index.html), so the picture is sized from the real screen: one pixel a point
    if (this.coarse === undefined) this.coarse = true; // (7.4.13) phone-only
    const coarse = this.coarse,
      fk = window.__fingerK || 1;
    const dpr = (coarse ? 1 / fk : Math.min(window.devicePixelRatio || 1, 1.25)) * this.quality;
    const w = Math.floor(window.innerWidth * dpr),
      h = Math.floor(window.innerHeight * dpr);
    if (this.c.width !== w || this.c.height !== h) {
      this.c.width = w;
      this.c.height = h;
      // (the light's size is set where it is built: half, or a quarter in lite mode)
      this.gc.width = Math.ceil(w / 2);
      this.gc.height = Math.ceil(h / 2);
    }
  }
  // (5.0) a photograph: the last frame drawn, cut around where the camera pointed, as a small JPEG. A shaky
  // exposure comes out blurred, as it would
  snapshot(frame, blur = 0) {
    try {
      const cam = this.cam,
        ppm = cam.ppm,
        W = this.W,
        H = this.H;
      const cx = viewX(cam, ppm, W, frame.x),
        cy = viewY(cam, ppm, H, frame.y);
      const cwM = clamp(fishDrawLen(frame.len) * 1.9 + 0.45, 1.1, 8),
        cw = cwM * ppm,
        ch = (cw * 2) / 3,
        OW = 480,
        OH = 320;
      const o = document.createElement('canvas');
      o.width = OW;
      o.height = OH;
      const x = o.getContext('2d');
      x.fillStyle = '#0a1418';
      x.fillRect(0, 0, OW, OH);
      x.imageSmoothingQuality = 'high';
      // the water behind, from the screen, a little soft (as a lens focused on the animal sees it)...
      x.filter = `blur(${(3 + blur * 4).toFixed(1)}px) contrast(1.06) saturate(1.1)`;
      x.drawImage(this.c, cx - cw / 2, cy - ch / 2, cw, ch, 0, 0, OW, OH);
      x.filter = 'none';
      // ...and the animal itself drawn again at the picture's own size, sharp (soft only if the exposure shook),
      // dimmed to the light it was in
      const S2 = frame.sub;
      if (S2) {
        const k = OW / cwM,
          Ld = fishDrawLen(S2.len) * k,
          lit = S2.flash ? 1 : clamp(Math.max(1 - S2.y / 300, this.litAt(S2.x, S2.y)), 0.2, 1);
        x.save();
        x.translate(OW / 2 + (S2.x - frame.x) * k, OH / 2 + (S2.y - frame.y) * k);
        if (S2.dir > 0) x.scale(-1, 1);
        x.rotate(-S2.tilt);
        const fl = [blur > 0.25 ? `blur(${(blur * 3).toFixed(1)}px)` : '', lit < 0.98 ? `brightness(${lit.toFixed(2)})` : '']
          .filter(Boolean)
          .join(' ');
        if (fl) x.filter = fl;
        try {
          drawSpecies(x, S2.sp, Ld, S2.phase, S2.still ? 0 : 1, 0);
        } catch (e) {
          /* the water alone, then */
        }
        x.restore();
      }
      const v = x.createRadialGradient(OW / 2, OH / 2, OH * 0.3, OW / 2, OH / 2, OW * 0.62);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,0.38)');
      x.fillStyle = v;
      x.fillRect(0, 0, OW, OH);
      // (5.10.11) developed like film: the colour almost gone, a warm tone, a little contrast, and grain
      const f = document.createElement('canvas');
      f.width = OW;
      f.height = OH;
      const fx = f.getContext('2d');
      fx.filter = 'grayscale(0.82) sepia(0.28) contrast(1.12) brightness(0.96)';
      fx.drawImage(o, 0, 0);
      fx.filter = 'none';
      const gr = fx.getImageData(0, 0, OW, OH),
        d = gr.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * 22;
        d[i] += n;
        d[i + 1] += n;
        d[i + 2] += n;
      }
      fx.putImageData(gr, 0, 0);
      return f.toDataURL('image/jpeg', 0.84);
    } catch (e) {
      return null;
    }
  }
  get W() {
    return this.c.width;
  }
  get H() {
    return this.c.height;
  }

  updateCamera(g, dt) {
    const e = g.earl;
    // (2.3.1) a little closer in the shallows, where Earl works by hand (22 m across above 40 m, 26 m by
    // 120 m), and in the sub in the deep, where the animals are small lights (46 m across near the surface,
    // 38 m below 400 m)
    // (10.5.0, owner: the reef "zoom in and out shift left and right as if its rendered") the view no longer widens
    // gradually with depth (19 m at 40 m to 22 m at 120 m: every metre of a dive rescaled every picture on screen, which
    // on a coarse canvas is a shimmer). It is 19 m above about 80 m and 22 m below, changed once, eased, with 20 m of
    // slack so it never hunts at the line.
    if (e.y > 90) this.deepView = true;
    else if (e.y < 70) this.deepView = false;
    const dv = this.deepView ? 1 : 0;
    {
      const cm = this.cam,
        F = this.camF;
      if (cm && F) {
        cm.x = F.x;
        cm.y = F.y;
      }
    } /* the view's true place (it is shown on whole pixels, below) */
    const targetView =
      g.debugView ||
      (g.mode === 'menu'
        ? 40
        : g.helm
          ? 36
          : (e.inSub ? 32 : lerp(19, 22, dv)) /* (7.11.2, owner) closer: 19-22 m across in the water (was 22-26), 32 m in the sub (was 46-38) */ *
            (this.zoomMul || 1) *
            (this.aimZoom || 1) *
            // (3.0.0) only the wheel changes the view; on deck it is the same as in the water
            (g.lookZoom || 1)); /* (7.6.5) Lookout draws the view out */ /* (5.16.0) Dash's aim opens the view by its tier */
    const lk = g.legendK || 0; // (4.9.0) the legendary moment: the view leans in on it, about a tenth, and back
    // (7.6.66, owner) the view eases to where it should be (the zoom on entering, the skills' zooms: kept, the owner likes
    // them); it stops when it arrives instead of creeping on, and the scale it is heading for is known (zoomTarget), so the
    // pictures painted at the screen's scale are painted once at that and scaled smoothly while the camera gets there
    // (7.11.1) seized by a squid: the view leans in on the fight, so the arms on him read on a phone
    this.grabK = lerp(this.grabK || 0, g.dragged ? 1 : 0, 1 - Math.exp(-dt * 2));
    // (7.14.0, owner) observing an animal: the view eases in toward it (about a fifth closer, most of the way to it), holds
    // while its name shows, and eases back out, over two and a half seconds; never a snap
    let ob = 0;
    {
      const O = g.obsFx;
      if (O) {
        O.t += dt;
        if (O.t > 2.5 || (O.c && O.c.dead)) g.obsFx = null;
        else ob = smoothstep(0, 0.6, O.t) * (1 - smoothstep(1.7, 2.5, O.t));
      }
    }
    this.obsK = ob;
    // (7.14.1) closer for a small animal (up to 2.2 times), so it is seen, a fifth closer for a large one
    const obZ = g.obsFx && g.obsFx.c ? clamp(0.9 / Math.max(0.05, g.obsFx.c.len || 1), 1.2, 2.2) : 1.2;
    // (8.3.2, owner: "the camera could zoom into them talking") a talk draws the view in by an eighth and leans it toward whoever
    // speaks, with the pair lifted clear of the talk plate at the screen's foot; eased both ways like every other move here
    const tw = g.talkWho,
      tkAt = tw ? (g.npcs && [...g.npcs.values()].find((q) => (q.id === tw.id || q.kind === tw.id) && !q.dry)) || tw.at : null;
    this.talkK = lerp(this.talkK || 0, tkAt && g.mode === 'play' ? 1 : 0, 1 - Math.exp(-dt * 1.6));
    if (tkAt) this.talkAt = { x: tkAt.x, y: tkAt.y };
    const wantV =
      targetView *
      (1 - 0.1 * lk) *
      (1 - 0.3 * this.grabK) *
      (1 - (1 - 1 / obZ) * ob) *
      (1 - 0.125 * this.talkK) *
      (1 +
        (((g.camPan && g.camPan.wide) || 1) - 1) *
          (g.camPan ? this.panK || 0 : 0)); /* (8.9.2) a story view may draw back (camPan.wide), eased with the turn */
    this.viewW = lerp(this.viewW, wantV, 1 - Math.exp(-dt * 1.2));
    if (Math.abs(this.viewW - wantV) < 0.01) this.viewW = wantV;
    // (7.4.0, owner) home on the autopilot: the view eases in and back out once, over a second and a half
    const hf = g.homeFx,
      hk = hf && hf.t < 1.5 ? Math.sin((Math.PI * hf.t) / 1.5) : 0;
    // (10.5.3, owner: "for zooms and unzooms it still jitters") while the view was changing its width every picture on screen
    // was rescaled every frame, each landing differently on the pixels. The world is now drawn at one width for the
    // whole of a zoom (the wider of where it starts and where it is going), and the zoom itself is the finished picture
    // enlarged on the phone's compositor; when the view has arrived it is drawn at its own width again. So the scale
    // things are drawn at changes only at a zoom's two ends, never through it.
    const effV = this.viewW * (1 - 0.08 * hk),
      baseV = targetView * (g.camPan ? Math.max(1, g.camPan.wide || 1) : 1),
      settled = this.viewW === wantV && hk === 0;
    this.drawV = settled ? wantV : Math.max(this.drawV || 0, baseV, effV);
    this.zoomCss = this.drawV / effV;
    const ppm = this.W / this.drawV;
    this.zoomTarget =
      ppm; /* (10.6.0) what things are drawn at holds still through a zoom, so nothing painted at the view's scale (the boat, the barge) is made again on the way */
    const cam = this.cam;
    cam.w = effV;
    cam.h = (effV * this.H) / this.W;
    cam.ppm =
      ppm; /* (10.5.3) what is seen (the enlarged picture's middle), which is what the view's aim is worked out from; more than that is drawn only while a zoom is under way */
    // what is on screen, in metres (the monster only reacts to a lamp it can be seen in)
    g.viewBox = [viewLeft(cam), viewRight(cam), viewTop(cam), viewBottom(cam)];
    // (7.6.25, owner) the look-ahead follows his speed smoothed over about half a second, with a small dead zone: taken raw,
    // the speed's frame-to-frame wobble (the swell, a nudge off the hull) shook the whole view, so the boat and the sub
    // seemed to jiggle and the marine snow to jump
    {
      const LV = this.lookV || (this.lookV = { x: 0, y: 0 }),
        a = 1 - Math.exp(-dt * 2.2),
        dz = (v) => (Math.abs(v) < 0.25 ? 0 : v - Math.sign(v) * 0.25);
      LV.x += (dz(e.vx || 0) - LV.x) * a;
      LV.y += (dz(e.vy || 0) - LV.y) * a;
    }
    // (7.6.26, owner) fast, he stays well inside the screen: the look-ahead eases off toward a fifth of the view (never a
    // straight multiple of his speed), and the camera is never left more than a quarter of the view from him
    const capX = cam.w * 0.2,
      capY = cam.h * 0.16,
      lookX = capX * Math.tanh((this.lookV.x * 0.9) / capX),
      lookY = capY * Math.tanh((this.lookV.y * 0.6) / capY);
    let tx = e.x + lookX,
      ty = e.y + lookY;
    ty = Math.max(ty, -cam.h * 0.18); // let a little sky show near the surface
    // (7.9.8, owner) over the second sea's ice floor the view sinks toward it as he nears it, so the ice sits in the lower
    // part of the screen (about a fifth up from the foot) instead of out of sight below him; eased in over the last 24 m
    if (!e.inSub && e.x > AREA2.drop2 && g.mode === 'play') {
      const fy = g.world.floorAt(e.x);
      if (fy > AREA2.ice - 40) {
        const h = fy - e.y,
          k = smoothstep(24, 6, h);
        if (k > 0) ty = lerp(ty, Math.max(ty, fy - cam.h * 0.3), k);
      }
    }
    // (5.7.0) the title: the camera starts at the boat and sinks slowly past her keel into the dark, over a minute
    if (g.mode === 'menu') {
      const T = g.time - (g.menuT0 ?? g.time),
        k = smoothstep(6, 62, T);
      tx = BOAT.x - 7 + Math.sin(g.time * 0.05) * 3 + k * 10;
      ty = lerp(5.5, 78, k);
    }
    if (g.helm) {
      tx = BOAT.x + 3 * Math.cos(BOAT.yaw || 0) + clamp(g.boatV || 0, -5, 5) * 1.6;
      ty = -2.5;
    } // at the wheel: the whole Margaret and the sub in her cradle, looking a little ahead the way she goes
    if (lk > 0 && g.legend && g.legend.c) {
      const q = 0.35 * lk;
      tx = lerp(tx, g.legend.c.x, q);
      ty = lerp(ty, g.legend.c.y, q);
      this.legendAt = g.legend.c;
    }
    if (this.talkK > 0.002 && this.talkAt && Math.hypot(this.talkAt.x - e.x, this.talkAt.y - e.y) < 14) {
      const q = 0.5 * this.talkK;
      tx = lerp(tx, this.talkAt.x, q);
      ty = lerp(ty, this.talkAt.y, q) + cam.h * 0.13 * this.talkK;
    }
    {
      const Pn = g.camPan;
      this.panK = lerp(this.panK || 0, Pn && g.mode === 'play' ? 1 : 0, 1 - Math.exp(-dt * 1.3));
      if (Pn) {
        this.panAt = { x: Pn.x, y: Pn.y };
        this.panFree = !!Pn.free;
      }
      if (this.panK > 0.002 && this.panAt) {
        tx = lerp(tx, this.panAt.x, this.panK);
        ty = lerp(ty, this.panAt.y, this.panK);
      }
    } /* (8.6.0) the story may turn the view to something (Kade's fleet at the buoy), eased there and back */
    if (ob > 0 && g.obsFx) {
      const O = g.obsFx,
        ox = O.c ? O.c.x : O.x,
        oy = O.c ? O.c.y : O.y,
        q = 0.55 * ob;
      tx = lerp(tx, ox, q);
      ty = lerp(ty, oy, q);
    }
    // (7.9.1, owner) the view leans toward the water: by the floor or a wall the ground never fills more than about a fifth
    // of the screen (it showed half of it, a big cut through the seabed). Up: the view is kept high enough that the floor
    // under him (the deepest of it close by, so a wall beside him never lifts the view) sits at most a fifth of the screen
    // from its bottom. Sideways: the view moves away from the side the ground fills, in proportion. Both through the same
    // easing as the rest of the camera, so it glides; he is allowed a little lower on the screen for it (below)
    if (
      g.mode === 'play' &&
      !g.helm &&
      !(lk > 0) &&
      !(this.panFree && g.camPan && (this.panK || 0) > 0.3) /* (10.0.0) a free story view is not held to the ground under him */
    ) {
      const Wd = g.world,
        GROUND = 0.2,
        near = e.inSub ? 4 : 1.6;
      const under = Math.max(Wd.floorAt(e.x - near), Wd.floorAt(e.x), Wd.floorAt(e.x + near));
      ty = Math.min(ty, under - (0.5 - GROUND) * cam.h);
      const bot = ty + cam.h / 2,
        cov = (x) =>
          x < SEA_X0 + 1
            ? 0
            : clamp((bot - Wd.floorAt(x)) / cam.h, 0, 1); /* (7.9.20) the headland is something to look at: the camera does not lean away from it */
      let L = 0,
        R = 0;
      for (let i = 0; i < 4; i++) {
        L += cov(tx - cam.w * (0.5 - i * 0.08));
        R += cov(tx + cam.w * (0.5 - i * 0.08));
      }
      tx += ((L - R) / 4) * cam.w * 0.22;
    }
    // a jump (new dive, respawn) cuts straight there instead of sweeping across the map
    if (Math.hypot(cam.x - tx, cam.y - ty) > 80) {
      cam.x = tx;
      cam.y = ty;
    }
    const k = 1 - Math.exp(-dt * (g.mode === 'menu' ? 0.6 : 3));
    cam.x = lerp(cam.x, tx, k);
    cam.y = lerp(cam.y, ty, k);
    if (g.mode === 'play' && !g.helm && !(lk > 0)) {
      const fr =
          this.panFree && this.panAt
            ? this.panK || 0
            : 0 /* (10.0.0) a story view marked `free` may leave him altogether (the blockade's ring, 60 m off) and comes back as it eases out */,
        mX = cam.w * 0.25 + fr * Math.abs(this.panAt ? this.panAt.x - e.x : 0),
        mY = cam.h * 0.25 + fr * Math.abs(this.panAt ? this.panAt.y - e.y : 0);
      cam.x = clamp(cam.x, e.x - mX, e.x + mX);
      cam.y = clamp(cam.y, Math.max(e.y, -1e9) - cam.h * 0.3 - (mY - cam.h * 0.25), e.y + mY);
    } // (7.6.26) // (7.9.1) he may sit a little lower, for the view's lean off the floor
    cam.x = clamp(cam.x, SEA_X0 + cam.w / 2 - 20, WORLD_W - cam.w / 2 + 25);
    // (10.5.0, owner: "the pixel glitches remain and are very obvious") the view is shown on whole pixels of the world's
    // canvas: its true place is kept apart (camF) and eased as before, and what everything draws from is that place
    // rounded, so a baked picture always falls on the same pixels and nothing still shimmers as the view drifts.
    // Everything moves together (7.34.1: one thing snapped alone jumped against the rest).
    {
      const F = this.camF || (this.camF = { x: 0, y: 0 });
      F.x = cam.x;
      F.y = cam.y;
      cam.x = Math.round(cam.x * ppm) / ppm;
      cam.y = Math.round(cam.y * ppm) / ppm;
      const rx = (F.x - cam.x) * ppm,
        ry = (F.y - cam.y) * ppm;
      cam.rx = rx;
      cam.ry = ry; /* what the rounding left, for the layers that pass at their own pace (reef.js) */
      // (10.5.2, owner: "still micro jittery... moving not in FPS 60... calculated by pixels") drawn on whole pixels, the world
      // moved a whole pixel of its canvas at a time, and one of those is three or more of the phone's: a slow drift went
      // in visible steps. The part of a pixel that the rounding left over is now given back by sliding the finished
      // picture itself that far (the canvas element, on the phone's compositor, in the phone's own pixels), and the
      // canvas is shown a hair larger so its edge never comes into view. Baked pictures keep their one place on the
      // grid and the view glides.
      const cv = this.c;
      if (this.cssFor !== cv.width + 'x' + cv.height + 'x' + window.innerWidth) {
        this.cssFor = cv.width + 'x' + cv.height + 'x' + window.innerWidth;
        this.cssW = cv.clientWidth;
        this.cssH = cv.clientHeight;
      }
      /* (10.6.0) measured when the size changes, not every frame */ const kx = this.cssW / Math.max(1, cv.width),
        ky = this.cssH / Math.max(1, cv.height),
        zc = this.zoomCss || 1,
        tf = `translate3d(${(-rx * kx * zc).toFixed(2)}px,${(-ry * ky * zc).toFixed(2)}px,0) scale(${(zc * (1 + 3 / cv.width)).toFixed(5)},${(zc * (1 + 3 / cv.height)).toFixed(5)})`;
      if (tf !== this.tfWas) {
        cv.style.transform = tf;
        this.tfWas = tf;
      }
    }
  }

  render(g) {
    const F = (this.F = {}); /* (10.8.0) what one stage of the frame hands to the next (tools/split_render.cjs) */
    this.frameSetup(g, F);
    if (F.stop) return;
    this.drawBackdrop(g, F);
    if (F.stop) return;
    this.drawSeaLife(g, F);
    if (F.stop) return;
    this.drawMarks(g, F);
    if (F.stop) return;
    this.drawVessels(g, F);
    if (F.stop) return;
    this.drawDiver(g, F);
    if (F.stop) return;
    this.drawWater(g, F);
    if (F.stop) return;
    this.drawLight(g, F);
    if (F.stop) return;
    this.drawAfterDark(g, F);
    if (F.stop) return;
    this.drawSkills(g, F);
    if (F.stop) return;
    this.drawScreen(g, F);
    if (F.stop) return;
  }

  frameSetup(g, F) {
    this.frameNo = (this.frameNo || 0) + 1;
    HUSH = (g.fx && g.fx.hush) || 0;
    const ctx = this.ctx,
      W = this.W,
      H = this.H,
      cam = this.cam,
      ppm = cam.ppm;
    F.ctx = ctx;
    F.W = W;
    F.H = H;
    F.cam = cam;
    F.ppm = ppm;
    const t = g.time;
    F.t = t;
    const fx = g.fx;
    F.fx = fx; // dread/disorientation state
    const day = g.day;
    F.day = day;
    const dayEff = g.dayEff;
    F.dayEff = dayEff;
    // (10.4.1, owner: "a specific issue... related to camera positions and calculations and rounding which pixel glitches
    // things") the world is drawn at well under the phone's own pixels (about 0.85 of a point: three or more of the
    // phone's pixels to one of the picture's), so anything set down at a fraction of a pixel is redrawn a little
    // differently every frame as the view drifts: words shimmer, thin lines crawl. Words in the world are therefore
    // always set on whole pixels (worldText below).
    const camX = cam.x,
      camY = cam.y; /* the view's place as the frame begins: S and Sy keep it even where a stage moves `cam` for a while */
    const S = (x) => (x - camX) * ppm + W / 2;
    F.S = S; /* where a place in the world falls on the scene (the view is on whole pixels: updateCamera) */
    const Sy = (y) => (y - camY) * ppm + H / 2;
    F.Sy = Sy;
    this.S = S;
    this.Sy = Sy;
    if (!ctx._wt) {
      ctx._wt = true;
      for (const fn of ['fillText', 'strokeText']) {
        const raw = ctx[fn].bind(ctx);
        ctx[fn] = (txt, x, y, mw) => {
          const T = ctx.getTransform();
          if (T.b === 0 && T.c === 0 && T.a > 0 && T.d > 0) {
            x = (Math.round(T.a * x + T.e) - T.e) / T.a;
            y = (Math.round(T.d * y + T.f) - T.f) / T.d;
          } /* upright words only: a painted sign turned with its hull keeps its place on it */
          return mw === undefined ? raw(txt, x, y) : raw(txt, x, y, mw);
        };
      }
    }
    const x0 = viewLeft(cam) - 2,
      x1 = viewRight(cam) + 2;
    F.x0 = x0;
    F.x1 = x1;
    const y0 = viewTop(cam) - 2,
      y1 = viewBottom(cam) + 2;
    F.y0 = y0;
    F.y1 = y1;
    const inView = (x, y, r = 3) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
    F.inView = inView;
    // In the deep, what no light reaches is black: it is not drawn at all. The lights are last
    // frame's (lamps, glows, lanterns...), with a margin for anything that moved since.
    const darkAmb = 0.015 / Math.max(0.05, 1 - (fx.darken || 0));
    const pLamps = this.lamps || [],
      pR = this.visR || [];
    const visible = (wx, wy, R) => {
      if (ambientAt(wy, dayEff) > darkAmb) return true;
      const sx = S(wx),
        sy = Sy(wy),
        Rp = (R + 3) * ppm;
      for (let i = 0; i < pR.length; i += 3) {
        const dx = sx - pR[i],
          dy = sy - pR[i + 1];
        if (dx * dx + dy * dy < (pR[i + 2] + Rp) ** 2) return true;
      }
      for (const L of pLamps) {
        const dx = sx - L.x,
          dy = sy - L.y,
          d = Math.hypot(dx, dy);
        if (L.r) {
          if (d < L.r + Rp) return true;
          continue;
        }
        if (d > L.range + Rp) continue;
        if (d < Rp) return true;
        let da = Math.abs(Math.atan2(dy, dx) - L.ang) % TAU;
        if (da > Math.PI) da = TAU - da;
        if (da < L.spread * 2 + Math.asin(Math.min(1, Rp / d))) return true;
      }
      return false;
    };
    F.visible = visible;
    const waveAmp = 0.12 + g.waveBoost * 1.6;
    F.waveAmp = waveAmp;
    // (9.24.0, the pass's step 6) in the story's storms the sea chops up: short steep waves ride on the swell
    const chop = Math.max(0, (g.storm || 0) - 0.15) / 0.85;
    const surfY = (x) =>
      Math.sin(x * 0.21 + t * 1.25) * waveAmp * 0.6 +
      Math.sin(x * 0.53 - t * 1.9) * waveAmp * 0.3 +
      Math.sin(x * 0.07 + t * 0.6) * waveAmp * 0.5 +
      (chop > 0 ? chop * (-Math.abs(Math.sin(x * 0.95 - t * 2.6)) * 0.22 + Math.sin(x * 2.3 + t * 3.9) * 0.05) : 0);
    F.surfY = surfY;
    g.surfY = surfY;

    ctx.save();
  }

  drawBackdrop(g, F) {
    const { ctx, W, H, cam, ppm, t, fx, day, dayEff, S, Sy, x0, x1, y0, y1, inView, visible, waveAmp, surfY } = F;
    // ---- disorientation transform ----
    // (7.1.0) Composure: the shaking and the disorientation softened, on a log curve (I 15 % .. IV 80 % less)
    const cLv = Math.min(4, (g.earl && g.earl.composure) || 0),
      calm = cLv ? 1 - (0.15 + (0.65 * Math.log(cLv)) / Math.log(4)) : 1;
    const dis = fx.disorient * calm,
      shk = fx.shake * calm;
    if (dis > 0 || shk > 0) {
      ctx.translate(W / 2, H / 2);
      ctx.rotate(Math.sin(t * 0.7) * 0.03 * dis + Math.sin(t * 1.9) * 0.012 * dis);
      const z = 1 + Math.sin(t * 0.9) * 0.025 * dis;
      ctx.scale(z, z);
      // a jolt (random jitter) plus, when disoriented, a slow uneasy lurch of the whole view
      const lx = fbm1(t * 1.4, 2, 7) * dis * ppm * 0.5,
        ly = fbm1(t * 1.1 + 40, 2, 11) * dis * ppm * 0.35;
      ctx.translate(-W / 2 + lx + (Math.random() - 0.5) * shk * ppm * 0.4, -H / 2 + ly + (Math.random() - 0.5) * shk * ppm * 0.4);
    }

    // ================= SKY =================
    const horizon = Sy(0);
    F.horizon = horizon;
    if (horizon > -50) this.drawSkyCached(g, horizon, dayEff, day);
    // (the aquarium is aboard the Margaret now: nothing on the shore)

    // ================= WATER =================
    const topY = Math.max(0, horizon - waveAmp * ppm * 1.5);
    if (topY < H) {
      const wg = ctx.createLinearGradient(0, topY, 0, H);
      const dTop = Math.max(0, viewTop(cam)),
        dBot = viewBottom(cam);
      for (let i = 0; i <= 4; i++) {
        const d = lerp(dTop, dBot, i / 4);
        wg.addColorStop(i / 4, rgbStr(sampleTable(WATER_ALBEDO, d)));
      }
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(-10, H + 10);
      alongWorld(cam, ppm, W, 0.5, (wx, sx) =>
        ctx.lineTo(sx, Sy(surfY(wx)))
      ); /* (10.8.0) the surface's corners are places of the world (they were every 16 px of the screen) */
      ctx.lineTo(W + 40, H + 10);
      ctx.closePath();
      ctx.fill();
      // the surface layer picks up the colour of the sky: rose and gold at sunset
      const ss = this.sunset || 0;
      if (ss > 0.03 && horizon > -40 && horizon < H) {
        const rg = ctx.createLinearGradient(0, horizon, 0, horizon + ppm * 12);
        rg.addColorStop(0, `rgba(240,160,120,${(0.6 * ss).toFixed(3)})`);
        rg.addColorStop(0.3, `rgba(200,120,130,${(0.32 * ss).toFixed(3)})`);
        rg.addColorStop(1, 'rgba(110,80,120,0)');
        // only the water: follow the wave line so nothing spills into the sky
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-10, horizon + ppm * 14);
        alongWorld(cam, ppm, W, 0.5, (wx, sx) => ctx.lineTo(sx, Sy(surfY(wx))));
        ctx.lineTo(W + 40, horizon + ppm * 14);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = rg;
        ctx.fillRect(0, horizon - ppm * 2, W, ppm * 16);
        ctx.restore();
        // a path of glitter below the low sun
        if (this.sunX !== undefined) {
          for (let k = 0; k < 40; k++) {
            const h1 = Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1,
              h2 = Math.abs(Math.sin(k * 78.233) * 12345.6) % 1;
            const tw = Math.max(0, Math.sin(t * (2 + h1 * 3) + k * 1.7));
            if (tw < 0.3) continue;
            const yy = horizon + ppm * (0.2 + h2 * h2 * 3.5);
            const spread = 40 + (yy - horizon) * 0.9;
            const xx = this.sunX + (h1 - 0.5) * 2 * spread;
            ctx.fillStyle = `rgba(255,214,160,${(0.6 * tw * ss * (1 - h2 * 0.7)).toFixed(3)})`;
            ctx.fillRect(xx, yy, ppm * (0.4 + h1 * 0.9), Math.max(1, ppm * 0.05));
          }
        }
      }
    }
    // slow murk: soft clouds of silt and plankton hanging in the water, drifting past slower than
    // the foreground (they are farther off), so the water is never one flat colour
    if (topY < H) {
      this.drawMurk(ctx, g, ppm, t, topY); /* (10.0.0, owner) murk in places, and the dark below */
      /* (10.8.0) the soft-light murk texture that followed was set up every frame and never drawn on a phone (texture() leaves at once there): gone */
    }
    // distant parallax silhouettes (slope / cliffs far behind)
    this.drawFar(g, S, Sy, dayEff);
    this.drawBgAnimals(g, ppm, t); // (7.13.0, owner) far animals for depth
    // something very large, very far away
    if (g.farShadow && g.farShadow.fade > 0) {
      // a real place in the water: drawn where it is, about 30 m long, dim and soft
      const f = g.farShadow;
      const len = 70 * ppm,
        a = 0.26 * f.fade;
      // drawn small and scaled up: that is the blur, at almost no cost
      const sc = this.shadowC || (this.shadowC = document.createElement('canvas'));
      const sw = 64,
        sh = 32;
      if (sc.width !== sw) {
        sc.width = sw;
        sc.height = sh;
      }
      const sctx = sc.getContext('2d');
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, sw, sh);
      sctx.translate(sw * 0.42, sh * 0.45);
      sctx.scale(f.dir, 1);
      drawMonsterShape(sctx, sw * 0.5, t * 0.5, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sc, S(f.x) - len * 0.68, Sy(f.y) - len * 0.36, len * 1.6, len * 0.8);
      ctx.restore();
    }

    // painted kelp forests far behind (baked once, high detail, gently swaying)
    // (5.3.2) the far painted kelp; (9.3.1, owner's kelp references: far kelp only blue silhouettes fading into the water) on phones too, both
    // layers: the game is played on phones only, so they had never shown
    this.drawKelpBackdrop(g, ppm, t);
    // ================= TERRAIN & STRUCTURES =================
    for (const w of g.world.wrecks)
      if (Math.abs(w.x - cam.x) < cam.w / 2 + w.len && visible(w.x, w.y, w.len * 0.6)) this.drawWreck(ctx, w, S, Sy, ppm);
    if (!(this.skip && this.skip.kelp)) this.drawKelp(g, S, Sy, ppm, 0, x0, x1);
    for (const v of g.world.vents) if (inView(v.x, v.y, 30)) this.drawVent(ctx, v, S, Sy, ppm, t);
    // (7.9.0, owner) the ice V slush of the second sea's deepest water (slush.js): before the floor, which hides what is
    // behind it, and before the light map, which shows only what a light falls on
    if (AREA2_OPEN && g.mode === 'play' && g.earl && !g.earl.inSub && viewBottom(cam) > 34900 && S(AREA2.edge) < this.W) {
      const S2 = this.slush || (this.slush = new Slush()),
        now = performance.now() / 1000,
        dts = Math.min(0.05, Math.max(0, now - (this.slushT || now)));
      this.slushT = now;
      S2.lite = !!(this.lite || this.phone);
      S2.update(g, dts);
      S2.draw(ctx, g, S, Sy, ppm, this.W, this.H, t, cam.x, cam.y, cam.h, g.earl.facing > 0 ? 0 : Math.PI);
      {
        const IF = this.ice || (this.ice = new IceField()),
          e = g.earl;
        IF.lite = S2.lite;
        IF.update(g, dts, (x) => g.world.floorAt(x)); // (7.9.7, owner) the slabs of the mush round him (icefloes.js)
        IF.draw(ctx, S, Sy, ppm, this.W, this.H, S(e.x) + (e.facing || 1) * 0.45 * ppm, Sy(e.y) - 0.15 * ppm, S2.atlas);
      }
      this.slushHalo = S2.v > 0.04 ? { v: S2.v } : null; // the lamp's light thrown back by the ice round him
    } else this.slushHalo = null;
    if (!g.tunnel)
      REEF.drawBack(ctx, g, cam, ppm, this.W, this.H, (d) =>
        this.veilFor(d)
      ); /* (10.6.0) the reef a little behind the play, its feet behind the floor */
    this.drawFloorCached(g, S, Sy, ppm);
    this.drawFloorLife(g, ctx, S, Sy, ppm, x0, x1, t);
    if (x1 > ISLE.x0 - 10) this.drawIsland(g, ctx, S, Sy, ppm, t, dayEff); // (7.4.17)
    {
      const L = g.world.lip;
      if (L && x1 > L.x0 && x0 < L.x1 && y1 > L.y0 && y0 < L.y1) {
        ctx.save();
        ctx.beginPath();
        L.poly.forEach((p, i) => (i ? ctx.lineTo(S(p.x), Sy(p.y)) : ctx.moveTo(S(p.x), Sy(p.y))));
        ctx.closePath();
        ctx.clip();
        this.paintWallSeabed(ctx, S, Sy, ppm, L.x0 - 1, L.x1 + 1, L.y0 - 1, L.y1, true);
        ctx.restore();
      }
    } // (7.8.1) the wall's overhanging lip: the same seabed as the wall
    for (const rk of g.world.rocks)
      if (
        rk.kind !== 'oldone' &&
        !rk.hidden &&
        rk.x1 > x0 &&
        rk.x0 < x1 &&
        rk.y1 > y0 &&
        rk.y0 < y1 &&
        visible((rk.x0 + rk.x1) / 2, (rk.y0 + rk.y1) / 2, Math.max(rk.x1 - rk.x0, rk.y1 - rk.y0) * 0.6)
      ) {
        if ((rk.x0 + rk.x1) / 2 < SEA_X0 + 16 && this.cliffIm && this.cliffIm.ok) this.drawCliffRock(ctx, rk, S, Sy, ppm);
        else this.drawRock(ctx, rk, S, Sy, ppm, g.world);
      } // (7.9.21, owner) a rock at the headland's foot is the headland's own stone
    this.drawDeepPlaces(g, ctx, S, Sy, ppm, t, inView);
    this.drawStoryPlaces(g, ctx, S, Sy, ppm, t, inView); // (7.37.0) the main quest's things in the world
    drawTemple(this, ctx, g, S, Sy, ppm); // (9.13.4) Sunken Sand's pieces (the Osiris test)
    drawStones(this, ctx, g, S, Sy, ppm); // (9.15.1) Margaret's carved stones
    drawDoor(this, ctx, g, S, Sy, ppm); // (9.15.2) the doorway below the Haul
    drawMysteries(this, ctx, g, S, Sy, ppm); // (9.23.0) the mysteries: seen, never pointed at
    if (g.sunken && !g.tunnel) drawFacade(this, ctx, g, S, Sy, ppm, veiled, g.sunken); // (9.15.4) Sunken Sand's front at the trench's mouth
    if (g.tunnel) drawTunnel(this, ctx, g, S, Sy, ppm, t, veiled); // (9.15.3) the corridor through the seamount, over its rock
    // statics on the floor
    const glowPts = [],
      orgPts = (this.orgPts = []);
    F.glowPts = glowPts;
    F.orgPts = orgPts;
    this.extraLights = this.origLights || [];
    this.origLights = null;
    /* (10.2.1, owner: a cutscene "immediately jumps to brightness... make it gradual") the story's lamps never arrive all at once: when their sum rises (a fleet set down beside him, a place coming into view) it is let up over about two seconds */ {
      let S0 = 0;
      for (const L of this.extraLights) S0 += L.a || 0;
      const tN = g.time,
        dE = Math.min(0.1, Math.max(0, tN - (this.elT ?? tN)));
      this.elT = tN;
      this.elSeen = this.elSeen == null || S0 <= this.elSeen ? S0 : Math.min(S0, this.elSeen + Math.max(0.35, S0 * 0.55) * dE);
      if (S0 > this.elSeen + 1e-3) {
        const k = this.elSeen / S0;
        this.extraLights = this.extraLights.map((L) => ({ ...L, a: (L.a || 0) * k }));
      }
    } // (8.2.0) the story's own lamps (a hut's window, a diver's lamp), set as its places were drawn
    voiceLight(this, g, S, Sy, ppm, t); /* (10.28.0) the Voice of the Abyss lights its water and rock (js/voice.js) */
    this.farLights(g, ppm, t, orgPts); // (8.0.0) living light far off in the dark
    if (AREA2_OPEN && x1 > SIGN.x - 6 && x0 < KEEPER.x + 6) this.drawEdgeKeeper(g, ctx, S, Sy, ppm, t); // (7.8.0)
    if (!AREA2_OPEN && x1 > RADIO_X - 3 && x0 < RADIO_X + 3) {
      const R = radioPicture(),
        u = ppm / 40;
      ctx.drawImage(R.c, S(RADIO_X) - R.ox * u, Sy(g.world.floorAt(RADIO_X) + 0.1) - R.oy * u, R.w * u, R.h * u);
    } // (7.9.9, owner) the radio box at the island's end
    if (AREA2_OPEN && x1 > WRECK2.x - 30 && x0 < SIGN2.x + 6) {
      this.drawWreck2(g, ctx, S, Sy, ppm, t);
      this.drawSign(ctx, S, Sy, ppm, SIGN2.x, g.world.floorAt(SIGN2.x), ['WARNING', 'DROP-OFF AHEAD'], t, { reflect: true, lean: 0.03 });
    } // (7.9.0)
    if (AREA2_OPEN && x1 > AREA2.cliff - 4) this.drawEastCliff(g, ctx, S, Sy, ppm, t); // (7.9.0)
    // Seabed life and animals are drawn straight onto the scene with the water's tint built into
    // their stored pictures (one per depth band). Only what is still drawn live (jellies,
    // eels, the great whales...) goes through a layer, and only when one is on screen.
    let fl = null;
    F.fl = fl;
    const layer = () => F.fl || (F.fl = this.layerBegin(ctx));
    F.layer = layer;
    // the still seabed life of the lit shallows (corals, sponges, shells: nothing that sways or
    // glows) is baked into one picture per 16 m stretch and drawn as a handful of images
    REEF.drawPieces(ctx, g.world, S, Sy, ppm, x0, x1, (d) => this.veilFor(d)); /* (7.30.0) the reef's baked scenery */
    this._stB = 0; /* (7.28.1) at most one floor animal's picture made a frame */
    const bakedS = this.drawStaticChunks(g, ctx, S, Sy, ppm, x0, x1, y0, y1);
    F.bakedS = bakedS;
  }

  // ---------- water between the eye and everything in it ----------
  // a layer the size of the screen, with the scene's current transform
  layerBegin(ctx) {
    if (!this.fc) {
      this.fc = document.createElement('canvas');
      this.fctx = this.fc.getContext('2d');
    }
    if (this.fc.width !== this.c.width || this.fc.height !== this.c.height) {
      this.fc.width = this.c.width;
      this.fc.height = this.c.height;
    }
    const f = this.fctx;
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalCompositeOperation = 'source-over';
    f.globalAlpha = 1;
    // only the part used last time needs clearing; only the part used this time is worked on
    const lb = this.lastBox;
    if (lb) f.clearRect(lb[0], lb[1], lb[2] - lb[0], lb[3] - lb[1]);
    else f.clearRect(0, 0, this.fc.width, this.fc.height);
    const m = ctx.getTransform();
    this.lpad = 16 + (m.a === 1 && m.b === 0 && m.c === 0 && m.d === 1 ? 0 : 140);
    this.lbox = [1e9, 1e9, -1e9, -1e9];
    f.setTransform(m);
    return f;
  }
  // grow the layer's working box around something drawn at screen (x, y), radius r
  lgrow(x, y, r) {
    const b = this.lbox;
    if (x - r < b[0]) b[0] = x - r;
    if (y - r < b[1]) b[1] = y - r;
    if (x + r > b[2]) b[2] = x + r;
    if (y + r > b[3]) b[3] = y + r;
  }
  // veil what was drawn with the colour of the water (it soaks up reds and yellows first, and
  // softens every edge), add the sun's dapples in the shallows, then lay it onto the scene
  layerEnd(ctx, g, f, rim = false) {
    const cam = this.cam,
      b = this.lbox,
      pad = this.lpad;
    f.setTransform(1, 0, 0, 1, 0, 0);
    if (b[2] < b[0]) {
      this.lastBox = null;
      this.lastBox = [0, 0, 0, 0];
      return;
    }
    const bx = Math.max(0, Math.floor(b[0] - pad)),
      by = Math.max(0, Math.floor(b[1] - pad));
    const bw = Math.min(this.W, Math.ceil(b[2] + pad)) - bx,
      bh = Math.min(this.H, Math.ceil(b[3] + pad)) - by;
    this.lastBox = [bx, by, bx + Math.max(0, bw), by + Math.max(0, bh)];
    if (bw <= 0 || bh <= 0) return;
    const W = this.W,
      H = this.H;
    f.save();
    f.beginPath();
    f.rect(bx, by, bw, bh);
    f.clip();
    f.globalCompositeOperation = 'source-atop';
    const dTop = viewTop(cam),
      dBot = viewBottom(cam);
    if (dBot > 0) {
      const vg = f.createLinearGradient(0, 0, 0, H);
      for (let i = 0; i <= 4; i++) {
        const dd = Math.max(0, lerp(dTop, dBot, i / 4));
        const col = mixRgb(sampleTable(WATER_ALBEDO, dd), [150, 190, 200], 0.15);
        const a = dd <= 0 ? 0 : 0.1 + 0.24 * smoothstep(0, 90, dd);
        vg.addColorStop(i / 4, rgbStr(col, a));
      }
      f.fillStyle = vg;
      f.fillRect(bx, by, bw, bh);
    }
    // sunlight dapples sliding over the animals near the surface (one tile, made once, slid along)
    const day = g.dayEff || 0;
    if (day > 0.2 && dTop < 35 && !this.lite) {
      const ppm = cam.ppm,
        t = g.time;
      if (!this.dapT) {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const x = c.getContext('2d');
        // (7.0.0) the rippling net the surface throws: cells whose edges are bright (where two cells meet), soft, uneven,
        // tiling seamlessly (the cells wrap round the tile's edges); not stripes
        const P = [];
        let sd = 4242;
        const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 22; i++) P.push([rr() * 256, rr() * 256]);
        const im = x.createImageData(256, 256),
          D = im.data;
        for (let yy = 0; yy < 256; yy++)
          for (let xx = 0; xx < 256; xx++) {
            let d1 = 1e9,
              d2 = 1e9;
            for (const [px, py] of P) {
              let dx = Math.abs(xx - px),
                dy = Math.abs(yy - py);
              if (dx > 128) dx = 256 - dx;
              if (dy > 128) dy = 256 - dy;
              const d = dx * dx + dy * dy;
              if (d < d1) {
                d2 = d1;
                d1 = d;
              } else if (d < d2) d2 = d;
            }
            const e = Math.sqrt(d2) - Math.sqrt(d1),
              v = Math.max(0, 1 - e / 7) ** 2,
              o = (yy * 256 + xx) * 4;
            D[o] = 236;
            D[o + 1] = 246;
            D[o + 2] = 232;
            D[o + 3] = Math.round(v * 255);
          }
        x.putImageData(im, 0, 0);
        this.dapT = f.createPattern(c, 'repeat');
      }
      const sc = (ppm * 2.6 * 9) / 256;
      {
        const o = this.drift('dapple', cam, ppm, 1, 0.2);
        this.dapT.setTransform(new DOMMatrix([sc, 0, 0, sc, ((W / 2 - o.x) % (256 * sc)) + this.flow('dapple', t, ppm) * 0.4, -o.y]));
      } // (6.5.1)
      const a = 0.1 * day; // (7.0.0) quieter: a net of light, not stripes
      // fades out with depth: full at the surface, gone by 35 m
      const fg = Math.max(0, 1 - Math.max(0, dTop) / 35);
      f.globalAlpha = a * fg;
      f.fillStyle = this.dapT;
      f.fillRect(bx, by, bw, bh);
      f.globalAlpha = 1;
    }
    f.globalCompositeOperation = 'source-over';
    // light from above: a soft bright rim along every top edge and a shade along every belly,
    // found from the layer itself (what has nothing above it, what has nothing below it)
    // (claude-polish) not in the dark below 600 m: there is no sunlight to make a rim, and under the night of the
    // light map neither the highlight nor the shade showed, though they cost a tenth of a frame there
    if (rim && dBot > 0 && cam.y < 600) {
      // only around the animals that were drawn live; everything else has the rim baked in
      const rp = this.lpad;
      const bx = Math.max(0, Math.floor(rim[0] - rp)),
        by = Math.max(0, Math.floor(rim[1] - rp));
      const bw = Math.min(this.W, Math.ceil(rim[2] + rp)) - bx,
        bh = Math.min(this.H, Math.ceil(rim[3] + rp)) - by;
      if (bw > 0 && bh > 0) {
        // worked out at half resolution (a quarter of the pixels): the rim is a soft edge anyway
        const k = Math.max(1, Math.round((cam.ppm * 0.035) / 2));
        if (!this.rc) {
          this.rc = document.createElement('canvas');
          this.rctx = this.rc.getContext('2d');
        }
        const rw = Math.ceil(this.fc.width / 2),
          rh = Math.ceil(this.fc.height / 2);
        if (this.rc.width !== rw || this.rc.height !== rh) {
          this.rc.width = rw;
          this.rc.height = rh;
        }
        const r = this.rctx,
          sun = clamp(1 - Math.max(0, cam.y) / 260, 0.25, 1) * (0.55 + 0.45 * (g.dayEff || 0));
        const hx = Math.floor(bx / 2),
          hy = Math.floor(by / 2),
          hw = Math.ceil(bw / 2) + 1,
          hh = Math.ceil(bh / 2) + 1;
        for (const [dy, col, a] of [
          [k, 'rgb(225,240,245)', 0.32 * sun],
          [-k, 'rgb(4,10,18)', 0.3]
        ]) {
          // worked out a few rows beyond the box, so the box's own edge is never taken for an outline
          const m = k + 2,
            ey = Math.max(0, hy - m),
            eh = hh + 2 * m;
          r.setTransform(1, 0, 0, 1, 0, 0);
          r.globalCompositeOperation = 'source-over';
          r.clearRect(hx, ey, hw, eh);
          r.drawImage(this.fc, hx * 2, ey * 2, hw * 2, eh * 2, hx, ey, hw, eh);
          r.globalCompositeOperation = 'destination-out';
          r.drawImage(this.fc, hx * 2, ey * 2, hw * 2, eh * 2, hx, ey + dy, hw, eh);
          r.globalCompositeOperation = 'source-in';
          r.fillStyle = col;
          r.fillRect(hx, ey, hw, eh);
          f.globalCompositeOperation = 'source-atop';
          f.globalAlpha = a;
          f.drawImage(this.rc, hx, hy, hw, hh, hx * 2, hy * 2, hw * 2, hh * 2);
          f.globalAlpha = 1;
          f.globalCompositeOperation = 'source-over';
        }
      }
    }
    f.restore();
    const m = ctx.getTransform();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.fc, bx, by, bw, bh, bx, by, bw, bh);
    ctx.setTransform(m);
  }
  // (7.9.0, owner) a small submersible lying crushed on the plain beside the second sign: its hull folded in on one side,
  // its viewport starred, a skid snapped; inside, an emergency light still flashing slowly. It lights the sign and the
  // rock round it, the one light on the plain
  drawWreck2(g, ctx, S, Sy, ppm, t) {
    const x = WRECK2.x,
      W = g.world,
      gy = W.floorAt(x),
      ang = Math.atan2(W.floorAt(x + 3) - W.floorAt(x - 3), 6),
      L = 6.5 * ppm;
    const B = this.wreck2Img || (this.wreck2Img = bakeWreck2());
    const h = (L * B.height) / B.width,
      px = S(x),
      py = Sy(gy + 0.05); // its skids resting in the sediment
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang + 0.05);
    ctx.drawImage(B, -L / 2, -h * 0.86, L, h);
    ctx.restore();
    // the strobe: a white flash every 2.6 s, short and sharp, as an emergency beacon's xenon tube; a dim red status lamp stays on
    const sx = px + Math.cos(ang) * (-L * 0.104) - Math.sin(ang) * (-h * 0.555),
      sy = py + Math.sin(ang) * (-L * 0.104) + Math.cos(ang) * (-h * 0.555),
      ph = (t % 2.6) / 2.6,
      f = Math.exp(-Math.pow((ph - 0.02) / 0.018, 2));
    if (f > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 0.9 * ppm);
      sg.addColorStop(0, `rgba(255,255,250,${(0.95 * f).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(220,235,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.9 * ppm, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    const rx = px + Math.cos(ang) * (L * 0.18) - Math.sin(ang) * (-h * 0.42),
      ry = py + Math.sin(ang) * (L * 0.18) + Math.cos(ang) * (-h * 0.42);
    ctx.fillStyle = 'rgba(255,60,40,0.9)';
    ctx.beginPath();
    ctx.arc(rx, ry, Math.max(1, 0.04 * ppm), 0, TAU);
    ctx.fill();
    const EL = this.extraLights || (this.extraLights = []);
    EL.push({ x: rx, y: ry, r: 1.4 * ppm, col: [255, 70, 50], a: 0.22 });
    if (f > 0.01) EL.push({ x: sx, y: sy, r: 22 * ppm, col: [236, 242, 255], a: 0.75 * f });
  }
}

function hsl(h, s, l) {
  h /= 360;
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [f(0), f(8), f(4)];
}

// (10.8.0) names the stage files take from here (tools/move_methods.cjs)
export {
  BEAM_CALM,
  LIGHT_TINT,
  WATER_LIT,
  FEATHER,
  TORCH,
  hsl,
  BIO_BRIGHT,
  HUSH,
  isleArt,
  cliffEdgeX,
  WATER_ALBEDO,
  FAR_IMG,
  FLOOR_COL,
  CACHE_SKIP,
  SPRITE_PERIOD,
  SPRITE_FRAMES,
  SWAY,
  NO_A3D,
  FLOOR_OLD,
  staticPose,
  LAID,
  SIMPLE_SMALL,
  glowOf,
  emitOrgans,
  FISHY,
  drawWhaleFall,
  OLD_ROCK,
  siphMix,
  NETIMG,
  NET_RIM,
  NET_CELL,
  NET_NT,
  NET_NP,
  RAY_TW,
  RAY_TH,
  godRay
};

// (10.8.0) the parts of the frame kept in files of their own, put back on the class
Object.assign(Renderer.prototype, light, sky, far, floor, life, places, water, craft, skills, screen);
