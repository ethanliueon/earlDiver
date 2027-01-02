// Hatchetfish (Earl is the default diver) — game loop, state, interactions and UI glue.
import { MYST, groundAt } from './mysteries.js'; // (9.23.0)
import { coinMarks } from './coinmark.js'; // (10.10.0) the coin that stands where "$" stood
import { chargeLive } from './chargefx.js';
import { finColours, FIN_SHAPE } from './gear_art.js';
import { updateFloorLife } from './floorlife.js';
import { squidEncounters, updateSquids } from './squids.js'; // (7.11.0, owner)
import { scrollSellPearls } from './shelf.js'; // (7.6.2) scrolls sell for pearls
import { X0 as SEA_X0 } from './mapx.js';
import { rarKind } from './itemcard.js'; // (7.5.5) "Legendary net" on the sale's question
import { watchPage } from './units.js'; // (6.0.3) first, so every canvas draws its figures in the chosen units
import { watchPanels, platesReady } from './reveal.js'; // (6.5.0) no panel seen half-drawn
import { installFatFinger } from './fatfinger.js';
import { coinURL, tileURL } from './coins.js';
installFatFinger();
import { clamp, lerp, dist, makeRng, formatTime, TAU, smoothstep } from './util.js';
import { markOf, SUB_MARKS, BOAT_U, BOAT_LADDER, BOAT_DOOR, deckLine } from './earl_draw.js';
import { AREA2, AREA2_OPEN, RADIO_X, GATE_X, SIGN, SIGN2, waterRes } from './world.js';
import { siltTick } from './silt.js'; // (10.3.0)
import { westStage, westLimit, WEST_X, WEST_WORDS } from './westline.js'; // (8.11.0, owner) the west opened by the story
import { TRAVEL, TRAVEL_PEARLS, AREAS, areaAt } from './travel.js'; // (8.11.0, owner) the areas and the travel points
import { maxHealth, damageFor, injuryLevel, tickHealth, VENT_HP } from './health.js';
import { generateWorld, RESOURCES, BOAT, BOAT_HOME, BOAT_MIN, BOAT_MAX, ISLE, CAVE, CANYON, TRENCH, boatDock, yardX } from './world.js';
import { SPECIES, SPECIES_BY_ID } from './species.js';
import { speciesIcon } from './creatures_draw.js';
import { Chart } from './chart.js';
import { Fauna } from './fauna.js';
import { Earl, Sub, updateEarl, diverDrainMult, subDrainMult, subLeak } from './player.js';
import { Autopilot } from './autopilot.js';
import {
  activeTool,
  findCatch,
  useTool,
  updateCapture,
  updateSpecimens,
  bagSlots,
  loadKg,
  loadSpeed,
  loadAir,
  pressUsed,
  pressSlots,
  seal,
  chamberRating,
  fireSubNet,
  canFireSubNet,
  netsOf,
  netKinds,
  netTotal,
  NETS_SUB,
  updateSubNet,
  tankFits,
  BIG,
  tooBig,
  bagUsed,
  spacesOf,
  overencumbered
} from './capture.js';
import { specimenValue, conditionName, rarityOf, canTakeLive } from './specimens.js';
import { SETTINGS } from './settings.js';
import { photoTarget, startPhoto, updatePhoto } from './survey.js';
import { prepareMonster } from './monster_draw.js';
import {
  setTrap,
  updateTraps,
  trapNear,
  emptyTrap,
  trapsFree,
  canSetHere,
  convertOldTraps,
  lostTraps,
  trapSetOf,
  trapLeft,
  timeLeftText,
  cashOutTrap
} from './traps.js';
import { startArm, updateArm, findArmTarget } from './arm.js';
import {
  Q as questsOf,
  fillQuests,
  questEvent,
  questTick,
  claim as claimQuest,
  refreshBoard,
  refreshPrice,
  MAIN as QUEST_MAIN,
  readyCount as questsReady,
  learned,
  TUT_IDS,
  firstFishPart,
  tutorialOn
} from './quests.js';
import { TutSpot } from './tutspot.js';
import {
  aquariumOf,
  tickAquarium,
  displayRefusal,
  display,
  displayKey,
  tickGallery,
  gallerySale,
  isHappy,
  gallerySlots,
  GALLERY_STEPS
} from './aquarium.js';
import { CANISTERS, TRAPS } from './economy.js';
import { suitOf, kit, worn } from './economy.js';
import { DAVE_FINDS, DAVE_RATE } from './dave.js';
import { STATION_COLLAR } from './station_draw.js';
import { oldStock, overTable, leftOf, nearLure } from './oldone.js';
// (8.2.0) Origins
import { STORY_IDS, storyOf, storyPlace, giverPlace, PEOPLE, WHO, IDLE, val, setPlacer, SCENES as SCENES_T, PACE } from './story.js';
import { placer, placesOf, originsTick, templeTick, originsAfter, nearPerson, gunTap, storyHulls, JUNE_X, wave as originsWave } from './origins.js';
setPlacer(placer);
import { npc as originsNpc, npcGone as originsNpcGone } from './origins.js';
import { hutDoorAt } from './hut.js'; // (10.0.2, owner) the baked hut's door
import { blockadeTick } from './blockade.js'; // (10.0.0) the blockade at the trench's mouth
import { CHESTS } from './chests.js';
import { giveRolled, wornInst, putOn2, equipScroll, slotKey, bagSlotOf, fixMythSlot, SLOT_HOOK, SLOT_KEYS } from './items.js';
// (7.6.71) when two skill slots trade scrolls, their running states trade too
SLOT_HOOK.trade = (m, n) => {
  if (!g) return;
  const a = m === 1 ? 'abil' : 'abil' + m,
    b = 'abil' + n;
  [g[a], g[b]] = [g[b] || null, g[a] || null];
  if (!g.abil) g.abil = { activeT: 0, maxT: 0, def: null, charges: null, fx: 0 };
};
import {
  abilityOf,
  abilityState,
  whyNot,
  ALL_ABILITIES,
  cooldownLeft,
  minLeft,
  MIN_CD,
  skipCost,
  fmtLeft,
  MYTH,
  ECHO,
  echoHears,
  NEXT_TIER,
  maxLoad,
  chargePrice,
  growCharges,
  withSlot,
  slotNow
} from './abilities.js';
import { castSigns } from './skillcast.js';
import { moneyFx } from './moneyfx.js'; // (9.13.1)
import { dangerTick, isLit } from './deepdanger.js'; // (9.13.2)
import { startLegendFx } from './legendfx.js';
import { SKILLS, RARITY, skillCol } from './item_data.js';
import { pictureOf, hourglassURL } from './catalog.js';
import { kitOf, mk as mkItem } from './items.js';
import { ITEMS, ownsItem, giveItem, putOn, takeOff, instOf, isOn, removeItem, sellValue, lockerFree, skillLv, setOn, totals } from './items.js';
import { gunFire, gunStep } from './squidgun.js'; // (8.4.0)
import { LEGENDARY } from './specimens.js';
import { readSlot, setSlot, getSlot, lastSlot, flushSave, SLOTS, SUB_AIR } from './economy.js';
import { rollChestAll } from './chests.js';
import { setDiverLook, risePose } from './earl_draw.js'; // (6.7.0)
import { preload as reefPreload } from './reef.js'; // (10.5.3)
import * as A3D from './a3d.js'; // (10.6.0)
// (10.6.0, owner: "if something takes time to load and it's important... give it time") each kind of animal's picture is
// painted the first time one is wanted (a tenth of a second and more of a phone's time: a stutter in the swim). The
// kinds living nearest him are made ahead instead: the sixteen nearest in the first moments of play, while the
// opening's black or the deck is still on the screen, and after that one every half second whenever he is aboard,
// ashore or in a room. (Only 28 kinds are held at once and 364 live in the first 70 m, so it cannot all be done at
// the loading screen: the real cure is the animals' pictures baked to files, which is on the list.)
function nearKinds() {
  const e = g.earl,
    seen = new Set(),
    out = [];
  const L = (g.fauna && g.fauna.list ? g.fauna.list.slice() : []).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y));
  for (const c of L) {
    if (!c.sp || seen.has(c.sp.id) || !A3D.canDraw(c.sp)) continue;
    seen.add(c.sp.id);
    out.push(c.sp);
    if (out.length >= 20) break;
  }
  return out;
}
import { isTestStore } from './purchases.js';
import { CODES, normCode } from './codes.js';
import { achClaim, achReadyCount, ACH } from './achievements.js'; // (6.5.9)
import { HAZARD, DEFENSIVE, TERRITORIAL, GENTLE, touchR } from './temper.js'; // (7.9.15)
import { addXp, catchXp, photoXp, questXp, sellXp, DEPTH_XP, xpNeed, MAX_LEVEL } from './levels.js'; // (7.9.14)
import { calState, calClaimed, calWeek, giftPearls, syncServerTime } from './store.js';
syncServerTime();
setInterval(syncServerTime, 10 * 60e3); /* (7.4.26) the daily gift's clock */
import { hullCap, ownedHull } from './economy.js';
import { loadBest, TRACKS, tlv, GEAR, lv, statValue, upgradeCost, owns, gear, coinsFor, upgradeCoins, WARES } from './economy.js';
import {
  SUB_ADDONS,
  SUPPLIES,
  supplyMax,
  GOODS,
  PATCH_PRICE,
  HOSPITAL_SHARE,
  hospitalCap,
  replacementPrice,
  SUBS,
  rollCrush,
  crushMean,
  newProfile,
  loadProfile,
  saveProfile,
  marketTick,
  priceOf,
  sell,
  spend,
  money
} from './economy.js';
import { updateHunters, directEncounters, AGGRO } from './hunters.js';
import { Entity, dreadFromDistance, LANTERN_RADIUS } from './entity.js';
import { Renderer, dayCycle } from './render.js';
import { Hud } from './hud.js';
import { Touch } from './touch.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { Beacon } from './alarm.js';
import { Messages } from './messages.js';
import { updatePet, toggleStay } from './pets.js';
import { PET_BY_ID, petsOwned, petUnlocked } from './petshop.js'; // (7.4.14) pets come only from pearls
import { openPetFeed as petFeedOpen } from './petfeed.js'; // (7.4.14) the pet's aquarium, where it is fed
import {
  playInput,
  playActions,
  playTools,
  playQuests,
  playBody,
  playMove,
  playDangers,
  updateDying,
  updateMood,
  updateLife,
  updateBegin,
  updatePlay,
  update
} from './main_update.js'; // (10.8.0) a part of this file in a file of its own
import {
  normAbil,
  slotAbility,
  currentAbility,
  coolAfter,
  useAbility,
  wardAway,
  mythFire,
  castTo,
  castTo1,
  castLand,
  skillCatch,
  snatchAt,
  callFish,
  bloodmoon,
  fireBurst,
  siphonTo,
  siphonTo1,
  dashTo,
  dashTo1,
  tickAbility
} from './main_skills.js'; // (10.8.0) a part of this file in a file of its own
import {
  afterTips,
  tipEquip,
  lessonSet,
  lessonHold,
  lessons,
  beachStart,
  beachOpen,
  beachTick,
  tutorWelcome,
  tutorFish,
  tripFish,
  tutor,
  tutGated,
  tutDragGhost,
  runTutAction
} from './main_tutor.js'; // (10.8.0) a part of this file in a file of its own
import {
  storyNow,
  storyBeat,
  converse,
  storyTake,
  storyAt,
  storyHandIn,
  storyFollow,
  juneLamp,
  storyTick,
  peopleMarks,
  noteMark,
  weatherWant
} from './main_story.js'; // (10.8.0) a part of this file in a file of its own
import {
  guardBuy,
  costOf,
  claimGift,
  oldBuy,
  trapChoice,
  sellSpecimens,
  sellAll,
  keepMark,
  withKept,
  aquariumCandidates,
  sellSome,
  sellItem,
  displaySpecimen,
  daveSell,
  cravingOf,
  cavePools,
  caveOffer,
  caveTrade,
  wareBuy,
  galleryAction,
  tankAction,
  buy,
  noRoom,
  showOldCard
} from './main_trade.js'; // (10.8.0) a part of this file in a file of its own
// (7.38.0, owner) the fins he wears drawn on him as they are: their own rubber's colours (the same as the item's picture,
// gear_art.js finColours) and their blade's length by kind; a special fin keeps its painted look and takes the length too
const finRGBA = (h, a) => {
  const m = /^#([0-9a-f]{6})$/i.exec(h || '');
  if (!m) return h;
  const v = parseInt(m[1], 16);
  return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`;
};
function wornFinLook(wf) {
  if (!wf) return null;
  const len = Math.max(0.85, Math.min(1.3, (FIN_SHAPE[wf.arch] || FIN_SHAPE.rubber).L / 560));
  if (wf.finLook) return { ...wf.finLook, len };
  const C = finColours(wf),
    plain = !wf.rarity || wf.rarity === 'common';
  return { c: [C.body, C.mid, finRGBA(C.mid, 0.6)], stripe: plain ? null : finRGBA(C.acc, 0.7), len };
}
// (5.4) many HUD bits set .hidden every frame to what it already is; on a phone each such write still costs a style
// pass. Writing the value it already has now does nothing.
{
  const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
  if (d && d.set && d.get)
    Object.defineProperty(HTMLElement.prototype, 'hidden', {
      ...d,
      set(v) {
        if (d.get.call(this) !== !!v || typeof v === 'string') d.set.call(this, v);
      }
    });
}

const canvas = document.getElementById('game');
const hudCanvas = document.getElementById('hud');
const renderer = new Renderer(canvas);
const hud = new Hud(hudCanvas);
// (5.1.1) a touch screen (a phone, a tablet) gets the action buttons; a computer keeps the prompts and keys it had.
// ?touch in the address forces the touch layout (for trying it on a computer)
// (7.2.4) the game is touch-only: the HUD and the scene are always laid out for a phone
renderer.touch = hud.touch = true;
document.documentElement.classList.add('touch');
// (3.4.0) everything the game says goes to one message line, top centre, over the sea and every room and panel
const messages = new Messages();
hud.onShow = (text, kind) => messages.show(text, kind);
messages.held = () => !!(ui && ui.anyOpen && ui.anyOpen('cabin davetalk')); // (9.7.0) banners wait while a room or card is open
// the steady line: how the air is, while a panel is open and it is getting short
function airOver(g) {
  let el = document.getElementById('overair');
  if (!el) {
    el = document.createElement('div');
    el.id = 'overair';
    document.body.appendChild(el);
  }
  const e = g.earl,
    sub = g.sub;
  let txt = '';
  if (g.mode === 'play' && ui.anyOpen() && !g.aboard) {
    const subAir = e.inSub && sub && sub.o2Max ? sub.o2 / sub.o2Max : 1,
      own = e.o2Max ? e.o2 / e.o2Max : 1;
    if (g.noAir) txt = 'Out of air: surface!';
    else if (e.inSub && subAir <= 0.001)
      txt = own < 0.5 ? `Cabin out of air · your tank: ${Math.ceil(e.o2)} s` : 'Cabin out of air: breathing from your tank';
    else if (e.inSub && subAir < 0.25) txt = `Sub air low: ${Math.round(subAir * 100)} %`;
  }
  // (5.15.6) not twice: while the message line still shows the same words, the note over the panel waits
  {
    const ml = document.getElementById('msgs');
    if (txt && ml && ml.textContent.includes(txt)) txt = '';
  }
  if (el.textContent !== txt) el.textContent = txt;
  el.classList.toggle('on', !!txt);
  // (5.14.1) low air, felt rather than read: under 10 s of his own air the edges of the screen (and of any open panel,
  // as it sits over them) shade red and pulse, slowly at first, faster as it runs out, near solid in the last seconds
  let v = document.getElementById('lowair');
  if (!v) {
    v = document.createElement('div');
    v.id = 'lowair';
    document.body.appendChild(v);
  }
  const breathing = g.mode === 'play' && !g.aboard && (!e.inSub || (sub && sub.o2 <= 0.001));
  const left = breathing && !e.atSurface ? (g.noAir ? 0 : e.o2) : 99,
    k = left < 10 ? 1 - left / 10 : 0;
  if (k > 0) {
    const rate = 0.9 + k * 2.6;
    g.lowAirPh = ((g.lowAirPh || 0) + (g.realDt || 0.016) * rate) % 1;
    const beat = 0.5 - 0.5 * Math.cos(g.lowAirPh * Math.PI * 2);
    v.style.opacity = (0.25 + 0.55 * k + (0.2 + 0.25 * k) * beat * (1 - Math.max(0, k - 0.8) * 2.5)).toFixed(3);
    v.style.setProperty('--la', (0.35 + 0.4 * k).toFixed(3));
  } else if (v.style.opacity !== '0') v.style.opacity = '0';
}
const audio = new Audio();
window.__earlAudio = audio; // (for testing)
audio.musicAllowed = true; // (5.5) the title too: the theme was only allowed from the first dive on, so the title stayed silent
const beacon = new Beacon(audio);
beacon.say = (text, kind) => messages.show(text, kind); // (4.0.2) the alarms on the message line

const keys = new Set();
hud.held = keys;
hud.touchRef = null; // (5.7.0) set once the Touch exists, below
// (5.3) the keys held, so a touch button shows pushed in
// (5.3.2) a phone: lite mode for good, and the effects Safari draws in software switched off: blurred shadows (on
// every context the game draws on), soft-light and multiply-heavy extras, high-quality scaling. ?full keeps them
if (!/[?&]full\b/.test(location.search)) {
  // (7.4.13) phone-only: always
  renderer.lite = true;
  renderer.phone = true;
  const noShadow = (c) => {
    if (!c) return;
    Object.defineProperty(c, 'shadowBlur', { get: () => 0, set: () => {}, configurable: true });
  };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, o) {
    const c = gc.call(this, type, o);
    if (c && type === '2d' && !c.__ns) {
      c.__ns = 1;
      noShadow(c);
    }
    return c;
  };
  noShadow(renderer.ctx);
  noShadow(renderer.lctx);
  noShadow(hudCanvas.getContext('2d'));
}
// (5.3.2) ?fps shows frames a second in the corner (P does too)
if (/[?&]fps\b/.test(location.search)) hud.showFps = true;
const PRY = new Set(['clam', 'mussel']);
const PRY_TIME = 1.5;
// how long each hold-F job takes, and how much calm a good deed gives
const HOLD_TIME = { clam: 1.5, mussel: 1.5, rock: 1.5, iron: 1.5, net: 12 };
const DEED_CALM = { net: 25, plant: 15 };
const PLANT_TIME = 8;
const pressed = new Set();
const HELD = {
  f: 0,
  c: 0
}; /* (10.8.0) how long F and C have been held (they were two loose variables: as one object's fields they can be written from js/main_update.js) */
let fSwallow = false;
let fDown = 0;
let cDown = 0;

// what survives death: cash, upgrades, the journal, the market (see economy.js)
let profile = loadProfile();

// what his suit does: pressure, air, speed (see SUITS)
// what he has on (2.6.0): the tank's air, the fins (and a heavy tank's drag), the camera's card
// (7.6.48, owner) the diver's own figures, everything he wears counted in: [key, label, value, text, 1 when higher is better]
// (7.6.49, owner) Air is the seconds it really lasts swimming in shallow water (tank, Rebreathing, the suit's and the fins'
// air use all in); no sprint; Safe depth is where the suit stops keeping the pressure off
function airWith(P, swap) {
  // swap: an item instance tried on in place of what he wears of its kind (null: as he is)
  const def = (k) => (swap && ITEMS[swap.id] && ITEMS[swap.id].kind === k ? ITEMS[swap.id] : worn(P, k)) || {};
  const K = kitOf(P),
    cur = swap && ITEMS[swap.id] ? K.on[ITEMS[swap.id].kind] && instOf(P, K.on[ITEMS[swap.id].kind]) : null,
    rb = (q) => ((q && q.sk) || []).filter(([k]) => k === 'rebreathing').reduce((a, [, l]) => a + l, 0);
  const lvR = skillLv(P, 'rebreathing') - rb(cur) + rb(swap),
    suitAir = (swap && ITEMS[swap.id].kind === 'suit' ? ITEMS[swap.id] : suitOf(P)).air || 1;
  const tank = Math.min(300, (def('tank').air || 20) * (1 + 0.1 * lvR) * (setOn(P, 'sealab') ? 1.5 : 1)) * (firstDive(P) ? 1.5 : 1);
  return tank / (suitAir * (def('fins').airUse || 1));
}
function statRows(P) {
  if (!P) return [];
  const S = suitOf(P),
    tk = worn(P, 'tank') || {},
    nt = worn(P, 'net');
  return [
    [
      'air',
      'Air',
      airWith(P, null),
      (v) => (v >= 60 ? `${Math.floor(v / 60)} min ${String(Math.round(v % 60)).padStart(2, '0')} s` : `${Math.round(v)} s`),
      1
    ],
    ['hp', 'HP', maxHealth(P, S), /* (9.8.0, owner) HP */ (v) => `${Math.round(v)}`, 1], // (7.11.4) base, level and suit
    ['press', 'Safe depth', S.press || 0, (v) => `${Math.round(v)} m`, 1],
    /* (7.11.4) Pressure resistance left the bag's figures for Health (six to a panel); the skill's own card says it */
    ['swim', 'Swim speed', statValue(P, 'swim') * (S.speed || 1) * (tk.speed || 1), (v) => v.toFixed(2), 1],
    // (7.7.0, owner) in place of the bag's spaces
    ['catch', 'Catch rate', Math.round(((nt && nt.success) || 0) * 100), (v) => `${Math.round(v)} %`, 1],
    ['reach', 'Net reach', nt ? nt.range || 0 : 0, (v) => `${v.toFixed(1)} m`, 1]
  ];
}
function applyKit(e, P) {
  fixMythSlot(P); // (7.6.48) a Heart in the bag's second slot (an older save) moves to the first
  kit(P);
  applySuit(e, P);
  // (6.0.0) the air he has is kept as it is when he changes tanks: a bigger tank holds more, it does not add any; a
  // smaller one keeps only what fits (said once). At the start of a run (nothing yet) he starts full
  const was = e.o2Max || 0;
  e.o2Max = airMax(P);
  if (!was) e.o2 = e.o2Max;
  else if ((e.o2 || 0) > e.o2Max + 0.5) {
    e.o2 = e.o2Max;
    if (g && g.mode === 'play' && hud) say(`Tank holds ${Math.round(e.o2Max)} s`, 'earl');
  } else e.o2 = Math.min(e.o2Max, e.o2 || 0);
  e.finSpeed = statValue(P, 'swim');
  e.finAir = (worn(P, 'fins') || {}).airUse || 1; // (7.6.49, owner) the fins' kick: easier on air
  e.tankQuiet = !!(worn(P, 'tank') || {}).quiet;
  // (2.8.0) skills, Legendary skills and set traits, all stacked across what he has on
  const T = totals(P),
    L = (k) => skillLv(P, k);
  e.pressRes = Math.max(0.4, 1 - 0.15 * L('resilience'));
  e.sprintAir = setOn(P, 'harbour') ? 1 : 2;
  e.featherK = Math.max(0, 1 - 0.2 * (L('feather') + ((worn(P, 'bag') || {}).feather || 0)));
  e.warmK = Math.max(0, 1 - 0.25 * L('warmth'));
  e.ambushLv = L('ambush'); // (7.4.0) Ambush I-IV: 25 % a level that a fish holds still (capture.js ambushChance)
  e.hardened = L('hardened');
  e.composure = L('composure');
  e.prospector = L('prospector');
  e.biolumHas = !!L('biolum');
  e.biolum = e.biolumHas && !P.bioOff;
  /* (7.10.0, owner) its own switch beside the lamp */ e.glows = T.glows;
  e.trail = T.trail;
  e.trailKind = T.trailKind;
  e.legends = T.legends;
  const wf = worn(P, 'fins'),
    wt = worn(P, 'tank'),
    ws = worn(P, 'suit');
  e.finLook = wornFinLook(wf);
  e.tankLook = (wt && wt.tankLook) || null;
  e.suitGlow = (ws && ws.suitGlow) || null; // (2.8.1) how his special gear looks on him
  e.kelpSet = setOn(P, 'kelp');
  e.nightSet = setOn(P, 'night');
  e.triesteSet = setOn(P, 'trieste');
  e.challengerSet = setOn(P, 'challenger');
  // (5.0) a camera comes with one roll of film, the first time he has one; after that film is bought at the boat
  if (g && owns(P, 'camera') && g.items.film == null) g.items.film = gear(P, 'cam').shots;
  if (g && g.items.film > 0 && owns(P, 'camera')) {
    const sh = gear(P, 'cam').shots;
    if (g.items.film > sh) {
      P.spare = P.spare || {};
      P.spare.film = Math.min(36, (P.spare.film || 0) + g.items.film - sh);
      g.items.film = sh;
    }
  } // (6.5.1) a smaller camera: the rest goes to the spare stack
  if (g && g.toolSel && g.toolSel !== 'net' && g.toolSel !== 'trap' && g.toolSel !== 'none' && !(g.toolSel === 'cam' && owns(P, 'camera')))
    g.toolSel = 'net';
}
function applySuit(e, P) {
  // (2.8.0) the suit is an item: its look is its kind of suit, or its own colours (Rare and up)
  const S = suitOf(P);
  e.pressStart = S.press;
  e.suitAir = S.air;
  e.suitSpeed = S.speed;
  e.suitQuiet = !!S.quiet;
  e.suit = S.pal || S.look || 'wet';
  if (P) P.suit = S.look || 'wet'; // (what the old drawings and pages read)
}
// the sub's rating, air and engine come from its upgrades
function applySub(sub, P) {
  sub.ratedV = statValue(P, 'depth'); // (4.16.8: no relics)
  // (the spare air bank adds half again) the cabin air comes with the submersible ((claude-polish) this sat inside the comment above: every hull had
  // the first one's two minutes)
  sub.o2V = SUB_AIR[lv(P, 'depth')] * ((P.addons || {}).airBank ? 1.5 : 1);
  sub.speedMul = statValue(P, 'subSpeed');
  sub.ballast = statValue(P, 'ballast'); // (each sub's own speed and ballast: the old 50-step engine refit is retired)
  sub.level = lv(P, 'depth');
}
// (5.10.10) the X developer key is gone (the owner's call): nothing in a phone game is reached by a key
// the 'reduce flashing' setting (pause menu): kept in this browser
function readReduceFlash() {
  try {
    return localStorage.getItem('earl.reduceFlash') === '1';
  } catch (e) {
    return false;
  }
}
function newGame(mode) {
  audio.ready && audio.restore(1.2); // after a death by the thing below, the sound comes back
  const P = profile || newProfile();
  convertOldTraps(P); // old seabed traps become the new box traps
  if (P.trapRefund) {
    const r = P.trapRefund;
    delete P.trapRefund;
    setTimeout(() => hud.toast(`Traps changed: one of each kind now, one set at a time. ${money(r, false)} back for the extras`, 'note'), 2500);
  } // (7.3.0)
  BOAT.x = BOAT_HOME; // (8.11.0, owner) the Margaret stays at her mooring: no helm, no sailing (travel is from the chart, js/travel.js)
  const seed =
    typeof window !== 'undefined' && window.__frozen ? 20270101 : (Math.random() * 1e9) | 0; /* (10.8.0) the picture tests play one fixed sea */
  const world = generateWorld(seed);
  const rng = makeRng(seed ^ 0x5bd1e995);
  const g = {
    mode,
    seed,
    world,
    rng,
    profile,
    time: 572, // (4.17.4) a dive sets out at sunrise: the moon just down, the sky warming, full day about 30 s later
    survival: 0,
    earl: new Earl(),
    sub: new Sub(),
    entity: new Entity(rng, world),
    fauna: new Fauna(world, rng),
    bubbles: [],
    events: [],
    debris: [],
    fx: {
      dread: 0,
      torchShift: 0,
      darken: 0,
      vignette: 0,
      disorient: 0,
      ghost: 0,
      shake: 0,
      flash: 0,
      black: 0,
      pressure: 0,
      lightPulse: 1,
      bioPulse: 1
    },
    items: {
      necklace: P.items ? P.items.necklace || 0 : 0,
      glowAdv: P.items ? P.items.glowAdv || 0 : 0,
      airTank: P.items && P.items.airTank !== undefined ? P.items.airTank : 0,
      bandage: P.items ? P.items.bandage || 0 : 0,
      fieldKit: P.items ? P.items.fieldKit || 0 : 0,
      surgeon: P.items ? P.items.surgeon || 0 : 0,
      /* (7.11.4) */ sealant: P.items ? P.items.sealant || 0 : 0,
      plate: P.items ? P.items.plate || 0 : 0,
      film: P.items && P.items.film != null ? P.items.film : null,
      net: P.items && P.items.net !== undefined ? P.items.net : null,
      nets: P.items && P.items.nets ? Object.assign({}, P.items.nets) : null
    },
    inv: {}, // a new diver starts with one backup air tank
    journal: new Map(P.journal || []),
    notes: P.notes || '',
    sapphires: 0,
    earned: 0,
    necklaceT: 0,
    glows: [],
    protection: null,
    prompt: null,
    waveBoost: 0,
    dayEff: 1,
    day: dayCycle(0),
    diverDrain: 1,
    subDrain: 1,
    deathT: 0,
    deathDelay: 0,
    deathCause: null,
    paused: false,
    audio,
    reduceFlash: readReduceFlash(),
    imploded: false,
    lowO2Warned: false,
    lastSafe: 0,
    breathT: 2,
    farShadow: null,
    injury: 0,
    healT: 0,
    blood: [],
    deathKind: null,
    lampFlashT: -99,
    threat: null,
    autopilot: new Autopilot(),
    addons: P.addons || {},
    anchored: true,
    bag: [],
    subTank: [],
    captureFx: [],
    capture: null,
    toolSel: 'net',
    capPrompt: null,
    darts: [],
    tags: [],
    photos: Array.isArray(P.roll) ? P.roll.slice() : [],
    photo: null,
    camFlash: 0,
    traps: [],
    armGame: null
  };
  if (mode === 'play') fillQuests(P); // (3.0.0) quests in place of the radio's contracts
  g.hurt = (dmg, sp, how) => hurt(dmg, sp, how);
  g.damageSub = (amt, sp) => damageSub(amt, sp);
  g.sub.docked = true;
  // upgrades bought on earlier dives
  g.earl.o2Max = g.earl.o2 = airMax(P);
  g.earl.finSpeed = statValue(P, 'swim');
  g.earl.sprintMul = statValue(P, 'sprint');
  if (mode === 'play') {
    applyKit(g.earl, P);
    g.earl.o2 = g.earl.o2Max;
  }
  applySuit(g.earl, P);
  applySub(g.sub, P);
  g.sub.o2 = g.sub.o2Max;
  g.sub.hull = P.hull;
  /* (6.0.0) a sub is never lost between dives (P.subLost is no longer kept) */
  // pre-warm the ocean with life around the spawn
  const cam = { x: BOAT_HOME, y: 6, w: 46, h: 26 };
  for (let i = 0; i < 8; i++) g.fauna.trySpawn(cam, 0);
  for (const c of g.fauna.list) {
    c.x += (BOAT_HOME - c.x) * 0.6;
  }
  return g;
}

coinMarks();
chargeLive(); /* (10.15.0) a scroll's charges: vials of living light (js/chargefx.js) */
let g = newGame('menu');
// the title screen's music starts with the first key or click (browsers keep pages silent until then)
// (6.5.6) iOS only lets sound start from a touch's end or a click, not from its start (pointerdown), so the first
// try could fail and the listener was gone: no sound all game. Now it listens on every kind of tap and lets go only
// once the sound is really running
const WAKE_EV = ['pointerdown', 'touchend', 'click'];
const wakeAudio = () => {
  audio.init();
  audio.resume();
  audio.playMusic();
  if (audio.ac && audio.ac.state === 'running') for (const k of WAKE_EV) window.removeEventListener(k, wakeAudio, true);
};
for (const k of WAKE_EV) window.addEventListener(k, wakeAudio, true);
// the slot a fresh "Dive" goes into when none was chosen: the first empty one, else the last played
function firstFreeSlot() {
  for (let n = 1; n <= SLOTS; n++) if (readSlot(n).state === 'empty') return n;
  return lastSlot() || 1;
}
const ui = new UI({
  getGame: () => g,
  onQuit: () => die('Ended the dive', 'quit'),
  onBuy: (k) => guardBuy(costOf(k), () => buy(k)),
  onSubPick: (k) => {
    const P = profile;
    if (!P || !g || k < 0 || k > ownedHull(P)) return;
    P.subPick = k === ownedHull(P) ? null : k;
    if (g.sub) applySub(g.sub, P);
    saveProfile(P);
    ui.renderWorkshop && ui.renderWorkshop();
    hud.toast(`The ${SUBS[k].name} is in the water`);
  }, // (9.5.1) switching to a sub he owns, at the yard
  onClaim: () => claimGift(), // (6.4.0) the daily gift
  onBuyNow: (k) => {
    guardBuy.ok = true;
    try {
      return buy(k);
    } finally {
      guardBuy.ok = false;
      ui.refreshOpen();
    }
  }, // (4.16.4) already confirmed by its own prompt
  costOf: (k) => costOf(k),
  onOldBuy: (k) => oldBuy(k),
  questsReady: () => (profile ? questsReady(profile) + achReadyCount(profile) : 0), // (7.6.38) a star to claim counts too
  onAchClaim: (id) => {
    const P = profile;
    if (!P) return false;
    const s0 = (P.ach || {})[id] || 0,
      n = achClaim(P, id);
    if (!n) return false;
    if (id === 'deep') {
      giveXp(DEPTH_XP[s0] || 0);
      if (s0 === 4 && ITEMS.ab_dauntless_mythical) {
        const q = giveItem(P, 'ab_dauntless_mythical');
        if (q) {
          q.gift = true;
          syncProfile && syncProfile();
          ui.showGains([{ kind: 'item', id: 'ab_dauntless_mythical', how: '5,000 m' }]);
        }
      }
    } /* (7.9.14, owner) depth stars give experience; the 5,000 m star a diver's first Heart, Hadal Heart (the one Heart not combined from three legendaries) */
    saveProfile(P);
    hud.pearlsWon(n);
    audio.ready && audio.sale && audio.sale();
    return true;
  },
  // (3.0.0) a shop's cart, checked out at once: all of it, or nothing (cash and room in the locker)
  onCheckout: (keys) => {
    const P = profile,
      its = keys.map((k) => ITEMS[k.slice(5)]).filter(Boolean);
    if (!its.length) return false;
    const total = its.reduce((a, it) => a + it.price, 0);
    if (!guardBuy.ok && needsConfirm(total)) return guardBuy(total, () => ui.h.onCheckout(keys));
    if (lockerFree(P) < its.length) {
      noRoom();
      return false;
    }
    if (!spend(P, total)) return false;
    for (const it of its) {
      const q = giveItem(P, it.id);
      if (q) q.paid = true;
      if (P.wish === it.id) P.wish = null;
    }
    questEvent(P, 'bought'); // (4.3.0) the Log's 'buy' step counts a real purchase, nothing else
    saveProfile(P);
    audio.ready && audio.sale();
    ui.showGains(its.map((it) => ({ kind: 'item', id: it.id, how: 'Bought' })));
    tipEquip(); // (4.6.0) the cards say it
    return true;
  },
  onSellAll: () => withKept(() => sellAll()),
  onSellSome: (keys) => withKept(() => sellSome(keys)),
  onKeep: (key, on) => keepMark(key, on),
  journalSeen: (id) => {
    const v = g && g.journal.get(id);
    if (v && !v.seen) {
      v.seen = true;
      profile.journal = [...g.journal.entries()];
      saveProfile(profile);
    }
  }, // (6.9.1) its New tag off
  onGallery: (act, key, v) => galleryAction(act, key, v),
  aquariumCatch: () => aquariumCandidates(),
  onHints: () => {
    hud.hints = !hud.hints;
  },
  getHints: () => hud.hints,
  onMute: () => {
    audio.setMuted(!audio.muted);
  },
  getMuted: () => !!audio.muted,
  payMul: () => statValue(profile, 'payFish'),
  onStation: (id) => useStation(id),
  // (6.9.0) the shop's Test tab (behind ?dev; ui.js shows it only when purchases.js isTestStore())
  // (7.3.9, 7.4.14, owner) a pet from the shop: bought once with pearls (asked first), then his to take out at any time;
  // a tap on one he owns takes it out (the one out goes home)
  onBuyPet: (id, done) => {
    const P = profile,
      S = PET_BY_ID.get(id);
    if (!P || !S || !petUnlocked(P, id)) return false;
    const name = SPECIES_BY_ID[id].name;
    if (petsOwned(P).has(id)) {
      petOut(id);
      done && done();
      return true;
    }
    if ((P.pearls || 0) < S.pearls) {
      hud.toast('Not enough pearls', 'warn');
      return false;
    }
    ui.confirm(
      `Buy the ${name.replace(/^the /i, '')}?`,
      `${S.pearls} pearls (you have ${Math.floor(P.pearls || 0).toLocaleString('en-US')}). It comes out with you now, and stays yours.`,
      `Buy, ${S.pearls} pearls`,
      'Not now',
      () => {
        if ((P.pearls || 0) < S.pearls) {
          hud.toast('Not enough pearls', 'warn');
          return;
        }
        P.pearls -= S.pearls;
        P.petsOwned = [...petsOwned(P), id];
        petOut(id);
        audio.ready && audio.sale();
        done && done();
        ui.showGains([{ kind: 'pet', id }]);
      }
    );
    return true;
  },
  onRedeem: (raw) => {
    const P = profile;
    if (!P) return 'Start a dive first';
    const k = normCode(raw);
    if (!k) return 'Type a code';
    const C = CODES[k];
    if (!C) return 'That code is not recognised';
    P.codes = P.codes || [];
    if (P.codes.includes(k)) return 'Already redeemed on this diver';
    if (C.pearls) P.pearls = (P.pearls || 0) + C.pearls;
    if (C.cash) P.cash = (P.cash || 0) + C.cash;
    if (C.item && ITEMS[C.item]) for (let i = 0; i < (C.n || 1); i++) giveItem(P, C.item);
    P.codes.push(k);
    saveProfile(P);
    audio.ready && audio.sale && audio.sale();
    return { ok: true, msg: `Redeemed: ${C.say || 'done'}` };
  },
  onTest: (act, arg) => {
    const P = profile;
    if (!P || !isTestStore()) return;
    if (act === 'pearls') {
      P.pearls = (P.pearls || 0) + +arg;
      saveProfile(P);
      hud.toast(`+${arg} pearls (test)`);
      return;
    }
    if (act === 'cash') {
      const n = +arg;
      P.cash = Math.round((P.cash + n) * 100) / 100;
      P.lifetime = Math.round((P.lifetime + n) * 100) / 100;
      hud.toast(`+${money(n)} (test)`);
    } else if (act === 'chest') {
      const q = giveItem(P, 'chest_' + arg);
      if (q) ui.showGains([{ kind: 'item', id: 'chest_' + arg, how: 'Test' }]);
      else noRoom();
    } else if (act === 'abil' && arg === 'full') {
      /* (7.6.83, owner) every skill, each with every charge it can hold, every cooldown ready */ let n = 0;
      for (const id of ALL_ABILITIES)
        if (ITEMS[id] && !ownsItem(P, id)) {
          kitOf(P).items.push(mkItem(id));
          n++;
        } /* past the locker's 60 on purpose: the test wants every one */
      for (const q of P.kit.items) {
        const A = abilityOf(q.id);
        if (A) {
          q.load = maxLoad(A);
          q.loadAt = Date.now();
        }
      }
      P.abilReadyAt = P.abilReadyAt2 = P.abilReadyAt3 = 0;
      saveProfile(P);
      hud.toast(`Every skill, charges full (${n} new, test)`);
    } else if (act === 'depth2') {
      /* (7.9.5, owner) straight to the second sea's gate: the coconut island, the log signed, the best legendary of every kind on, every skill with full charges, three on */
      const e = g.earl;
      if (g.mode !== 'play' || e.inSub) {
        hud.toast('Leave the sub first', 'warn');
        return;
      }
      const K = kitOf(P),
        wear = (id) => {
          let q = K.items.find((x) => x.id === id);
          if (!q) {
            q = mkItem(id);
            K.items.push(q);
          }
          return q;
        };
      for (const id of ['oldskin', 'blacklung', 'pinions', 'stomach', 'hagnet', 'flashlightfish']) putOn(P, wear(id).u);
      for (const id of ALL_ABILITIES) if (ITEMS[id] && !ownsItem(P, id)) K.items.push(mkItem(id));
      for (const q of K.items) {
        const A = abilityOf(q.id);
        if (A) {
          q.load = maxLoad(A);
          q.loadAt = Date.now();
        }
      }
      ['ab_dauntless_mythical', 'ab_temper_legendary', 'ab_gust_legendary'].forEach((id, i) => equipScroll(P, wear(id).u, i + 1));
      P.abilReadyAt = P.abilReadyAt2 = P.abilReadyAt3 = 0;
      P.wallPass = 1;
      P.keeperMet = 1;
      P.westAll = 1; /* (8.11.0) the deep test opens the west */
      ui.closeAll && ui.closeAll();
      ui.toggleStore && ui.toggleStore(false);
      g.aboard = null;
      g.helm = false;
      e.x = ISLE.palm - 3;
      e.vx = e.vy = 0;
      e.facing = 1;
      e.o2 = e.o2Max;
      g.ashore = { walk: 0, step: 0, hop: 0, wade: 0, saidT: 0 };
      placeAshore();
      if (renderer.cam) {
        renderer.cam.x = e.x;
        renderer.cam.y = e.y;
      }
      hud.toast('Coconut island: log signed, legendary kit (test)');
    } else if (act === 'deep') {
      /* (7.18.14, owner) the test's own way down: tutorial finished, the best sub, him aboard at this depth, lamps on */ if (g.mode !== 'play') {
        hud.toast('Start a dive first', 'warn');
        return;
      }
      const r = stageAt(+arg, { sub: true });
      if (renderer.cam) {
        renderer.cam.x = g.earl.x;
        renderer.cam.y = g.earl.y;
      }
      hud.toast(`${arg} m in the best sub (test)`);
      void r;
    } else if (act === 'abil') {
      if (arg === 'ready') {
        P.abilReadyAt = 0;
        hud.toast('Ability ready (test)');
      } else {
        let n = 0;
        for (const id of ALL_ABILITIES) if (ITEMS[id] && !ownsItem(P, id) && giveItem(P, id)) n++;
        hud.toast(`${n} abilities into the locker (test)`);
      }
    } else if (act === 'item' && ITEMS[arg]) {
      const q = giveItem(P, arg);
      if (q) ui.showGains([{ kind: 'item', id: arg, how: 'Test' }]);
      else noRoom();
    } else if (act === 'reset') {
      if (arg === 'lessons') {
        P.lessonTrawl = P.lessonChamber = P.lessonAir = undefined;
        hud.toast('Lessons reset (test)');
      } else if (arg === 'tutorial') {
        P.tut = undefined;
        const S = questsOf(P);
        S.main = 0;
        S.mainProg = 0;
        S.seen = {};
        hud.toast('Tutorial reset: start a new dive (test)');
      } else if (arg === 'board') {
        const S = questsOf(P);
        S.board = [];
        S.firstBoard = false;
        hud.toast('First board back (test)');
      }
    }
    syncProfile && syncProfile();
    saveProfile(P);
  },
  onFootstep: (v) => audio.ready && audio.footstep && audio.footstep(v),
  // (3.0.0) quests: claim one (cash, and on the main line sometimes a thing), or new quests on the board
  onQuestClaim: (which) => {
    const P = profile,
      tutWas = P.tut === 'on',
      r = claimQuest(P, which);
    if (!r) return false; // (7.37.0) which === 'story': a story step handed to its person
    if (g.storyNoPay) {
      r.pay = 0;
      g.storyNoPay = false;
    } // (7.37.0) Kade's ending: Margaret pays nothing (he already has)
    const mNext = QUEST_MAIN[questsOf(P).main],
      lastTut = which === 'main' && tutWas && (!mNext || !TUT_IDS.has(mNext.id));
    if (lastTut)
      ui.closeQuestsAfterTutorial(); // (4.12.2) the last step: the board stays as it was, fades out, and the new quests come 3 s after
    // (4.3.5) the tutorial goes straight on to the next step; (7.1.0) but after the first catch the book stays open and points at its Journal tab
    else if (which === 'main' && tutWas && !(mNext && mNext.id === 'sell' && !P.tutJournal)) setTimeout(() => ui.toggleQuests(false), 250);
    if (r.pay) {
      P.cash = Math.round((P.cash + r.pay) * 100) / 100;
      if (r.pay > 0) P.lifetime = Math.round((P.lifetime + r.pay) * 100) / 100;
    } /* (7.37.0) a story payment (Margaret's debt) is taken */
    if (r.get) {
      storyOf(P)[r.get] = true;
    } // (7.37.0) a story object: the tin, the tag, the file, the lamp
    if (r.pearls) P.pearls = (P.pearls || 0) + r.pearls; // (7.6.2, owner)
    giveXp(questXp(Math.max(0, r.pay))); // (7.9.14) a quest's experience by its pay (200-5,000)
    let gift = null;
    if (r.gift) gift = giveItem(P, r.gift);
    // (4.0.6) a tutorial step gives what it taught him to use: a net, a backup air tank, a trawl net, a trap
    const got = [];
    for (const [kind, id, n = 1] of r.kit || []) {
      if (kind === 'item' && ITEMS[id]) {
        const q = giveItem(P, id);
        if (q) {
          q.gift = true;
          got.push(ITEMS[id].name);
        }
      } // (4.3.0) a gift, not a purchase
      else if (kind === 'supply' && g) {
        g.items[id] = (g.items[id] || 0) + n;
        got.push(n > 1 ? `${n} × ${SUPPLIES[id].name}` : SUPPLIES[id].name);
      } else if (kind === 'trawl' && g) {
        const N = netsOf(g.items);
        if (N[id] < NETS_SUB[id].cap) {
          N[id]++;
          got.push(NETS_SUB[id].name);
        } else {
          P.cash = Math.round((P.cash + NETS_SUB[id].price) * 100) / 100;
          got.push(money(NETS_SUB[id].price));
        }
      } else if (kind === 'trap') {
        convertOldTraps(P);
        if ((P.traps[id] || 0) < TRAPS[id].max) {
          P.traps[id] = (P.traps[id] || 0) + 1;
          got.push(TRAPS[id].name);
        }
      }
    }
    if (got.length) syncProfile();
    saveProfile(P);
    audio.ready && audio.sale();
    audio.cue && audio.cue('sale');
    const cards = (r.gift && gift ? [{ kind: 'item', id: r.gift }] : [])
      .concat((r.kit || []).map(([kind, id]) => ({ kind, id })))
      .map((c) => ({ ...c, how: 'For the quest' }));
    if (cards.length) ui.showGains(cards); // (4.6.0)
    {
      if (r.pay < 0) hud.toast(`Paid Margaret ${money(-r.pay)}`, 'note');
      else if (r.pay > 0 /* (8.2.2) a step that pays nothing shows no sum: it read "Quest done +$0.00" */ && !ui.questTag(`+${money(r.pay)}`))
        hud.toast(`Quest done: +${money(r.pay)}`, 'big');
      if (r.pearls) hud.pearlsWon(r.pearls);
    }
    // (5.7.0) on a phone always the stamped tag, panel open or not // (5.5.6) on a phone, a tag from the clipboard
    /* (7.6.22, owner) the pearls on their own, flying to their counter */
    return true;
  },
  tutHide: () => !!(g && g.tutHidePrompts), // (4.4.0) the cabin's own prompts, off during the tutorial
  // the station the step wants (key or click)
  tutAllowCabin: (id) => !(g && g.tutHidePrompts) || !!(g.tutAction && { desk: 'shop', door: 'outdoor' }[id] === g.tutAction.id),
  onQuestRefresh: (paid) => {
    const P = profile;
    if (paid && !guardBuy.ok && needsConfirm(refreshPrice(P))) return guardBuy(refreshPrice(P), () => ui.h.onQuestRefresh(true));
    if (paid && !spend(P, refreshPrice(P))) return false;
    if (!refreshBoard(P, paid)) return false;
    saveProfile(P);
    audio.ready && audio.click();
    return true;
  },
  onRename: (v) => {
    const P = g.profile;
    P.subName = v;
    P.subNamed = true;
    saveProfile(P);
    hud.toast(`${v} painted on the hull`);
  },
  onSellItem: (k) => sellItem(k),
  onDaveSell: (k) => daveSell(k),
  payFinds: () => statValue(profile, 'paySalvage'),
  onDisplay: (k) => displaySpecimen(k),
  onCaveOffer: () => caveOffer(),
  onWare: (k) => wareBuy(k),
  toast: (text, kind) => hud.toast(text, kind),
  inSub: () => !!(g && g.earl && g.earl.inSub),
  // (5.0) the pet slot: an animal from the catch into it (only at the surface), or the pet out of it (to the
  // aquarium, or back to the sea)
  petHere: () => !!(g && (g.aboard || (g.earl.inSub && g.sub.y < 4 && Math.hypot(g.sub.x - BOAT.x, g.sub.y) < 40))),
  // (7.4.14) the pets panel: a pet he owns taken out, or the one out sent home
  onPet: (id) => {
    const P = profile;
    if (!P) return false;
    if (P.pet && P.pet.id === id) {
      P.pet = null;
      P.petStay = false;
      g.petStayAt = null;
      saveProfile(P);
      hud.toast(`${SPECIES_BY_ID[id].name} went home`);
      return true;
    }
    if (!petsOwned(P).has(id)) return false;
    petOut(id);
    return true;
  },
  onPetFeed: () => openPetFeed(),
  onTank: (act, where, i, to) => {
    // (3.0.15) a refusal is said inside the tank room too (the toasts are under it)
    const n0 = hud.toasts.length,
      last0 = hud.toasts[n0 - 1];
    const r = tankAction(act, where, i, to);
    // a refusal that didn't say why: say what it was
    if (r === false && act !== 'swaps' && hud.toasts.length === n0 && hud.toasts[n0 - 1] === last0)
      hud.toast(act === 'press' ? 'The chambers are full' : act === 'tobag' ? 'The bag is full' : 'The tank is full', 'warn');
    return r;
  },
  // (5.9.6) Use on a trap in the bag: at the surface the trap-setting card opens; anywhere else, why not
  // (5.17.0) a glow stick snapped from the bag, as the button does (in the water or the sub; on deck it is for later)
  // (6.6.2) a backup air tank used from the bag: the same three seconds of connecting as the sub's air button
  // (7.11.4, PLAN_HEALTH) field medicine from the bag: in the water (not in the sub, not aboard: there he heals by himself),
  // each kind on its own cooldown; it stops the bleeding and gives health back, a surgeon's case all of it, no poison and no
  // bleeding for a minute. Said beside him, terse
  onMedUse: (k) => {
    const S = SUPPLIES[k],
      M = S && S.med,
      e = g && g.earl,
      H = g && g.health;
    if (!M || !H || !((g.items[k] || 0) > 0)) return false;
    if (e.inSub || g.aboard) {
      hud.toast('Use it in the water', 'warn');
      return false;
    }
    const R = g.medReady || (g.medReady = {}),
      left = (R[k] || 0) - g.time;
    if (left > 0) {
      hud.toast(`Ready in ${Math.ceil(left)} s`, 'note');
      return false;
    }
    const before = H.hp;
    H.hp = Math.min(H.max, H.hp + (M.share ? H.max * M.share : M.hp));
    if (M.bleed) H.bleedT = 0;
    if (M.poison) {
      H.poisonT = 0;
      H.poisonRate = 0;
    }
    if (M.guard) g.noBleedT = Math.max(g.noBleedT || 0, M.guard);
    g.items[k]--;
    R[k] = g.time + M.cd;
    g.mendFx = { t: 0, tier: S.rarity };
    g.mendGlow = 1.2;
    syncProfile();
    saveProfile(profile);
    audio.ready && audio.uiSoft && audio.uiSoft();
    say(`+${Math.round(H.hp - before)}`, 'earl');
    return true;
  },
  onAirUse: () => {
    const e = g && g.earl,
      sub = g && g.sub;
    if (!e || !e.inSub || sub.imploded) {
      hud.toast('Use it in the sub', 'warn');
      return false;
    }
    if (!g.items.airTank) return false;
    if (g.tankFit) return true;
    if (sub.o2 >= sub.o2Max - 1) {
      hud.toast('The cabin air is full');
      return false;
    }
    g.tankFit = 0.001;
    g.tankClank = 0;
    audio.ready && audio.click();
    return true;
  },
  onGlowUse: () => {
    if (!g || g.aboard) {
      hud.toast('Use it in the water', 'warn');
      return false;
    }
    return dropGlow();
  },
  onTrapUse: (k) => {
    const e = g.earl;
    const why = g.aboard ? 'Traps are set from the water: jump in, at the surface' : canSetHere(g);
    if (why) {
      hud.toast(why === 'Traps are set from the surface: come up first' ? 'You can only set a trap at the surface' : why, 'warn');
      return false;
    }
    void e;
    g.toolSel = 'trap';
    setTimeout(() => ui.openTrapSet(), 0);
    return 'open';
  },
  onSetTrap: (type, depth) => {
    const why = canSetHere(g);
    if (why) {
      hud.toast(why, 'warn');
      return true;
    }
    if (trapsFree(g, type) <= 0) {
      hud.toast('None of those left to set', 'warn');
      return false;
    }
    const d = setTrap(g, type, depth);
    questEvent(profile, 'trap');
    const left = timeLeftText(TRAPS[type].dur);
    say(`${TRAPS[type].name} set at ${d} m`);
    hud.hint(
      TRAPS[type].winch
        ? `It fishes for ${left}, even with the game closed: empty it with the Margaret's winch at its buoy, or down where it hangs`
        : `It fishes for ${left}, even with the game closed: empty it at its buoy, or where it hangs`
    );
    saveProfile(profile);
    audio.ready && audio.click();
    return true;
  },
  onCaveTrade: (keys) => caveTrade(keys),
  onNewGame: () => {
    profile = null;
    g.paused = false;
    withLoading(() => startRun());
  },
  // the title screen: play a slot (a new diver in an empty or damaged one), or go back to the title
  onSlot: (n) => {
    const r = readSlot(n),
      go = (made) =>
        withLoading(() => {
          setSlot(n);
          profile = r.state === 'ok' ? r.profile : null;
          g.made = made;
          startRun();
        });
    if (r.state === 'ok') go(null);
    else ui.showCreator((made) => go(made)); // (6.7.0) a new diver: the creator first (Skip keeps Earl)
  },
  onTitle: (save) => {
    if (save && profile && g.mode === 'play') {
      syncProfile();
      saveProfile(profile);
    }
    flushSave();
    withLoading(() => {
      g = newGame('menu');
      ui.showTitle();
    });
  },
  getProfile: () => profile,
  onSaveProfile: () => saveProfile(profile),
  atSurface: () => atSurface(), // (7.6.3)
  giveItem: (id) => {
    if (lockerFree(profile) < 1) {
      noRoom();
      return null;
    }
    const q = giveItem(profile, id);
    if (q) saveProfile(profile);
    return q;
  }, // (7.6.2) a scroll from the shelf
  // (6.0.0) gear changes anywhere (it changes what he can do, never what he has); never in its jaws
  canChangeGear: () => !!(g && g.mode === 'play' && !g.kill),
  // (5.6.9) the belt: on (from the locker, as many as fit) or off (all of it into the locker)
  onBelt: (k, on) => {
    const P = profile;
    if (!P || !g) return;
    P.spare = P.spare || {};
    if (on && (k === 'necklace' || k === 'glowAdv') && glowKind() !== k) {
      const cur = glowKind();
      P.spare[cur] = (P.spare[cur] || 0) + (g.items[cur] || 0);
      g.items[cur] = 0;
      P.glowKind = k;
      say(`${SUPPLIES[k].name}s on the belt`);
    }
    /* (6.0.1) one kind on the belt: the other goes back to the locker */ if (on) {
      const m = Math.min(supplyMax(P, k) - (g.items[k] || 0), P.spare[k] || 0);
      if (m > 0) {
        g.items[k] = (g.items[k] || 0) + m;
        P.spare[k] -= m;
      }
    } else {
      P.spare[k] = (P.spare[k] || 0) + (g.items[k] || 0);
      g.items[k] = 0;
    }
    syncProfile();
    saveProfile(P);
    audio.ready && audio.click();
  },
  onMessage: (m) => hud.toast(m),
  moneyAt: () => hud.moneyAt, // (5.7.5) where the money is on the HUD, for the quest's sum
  onEquip: (k) => {
    const ok = buy(k);
    normAbil();
    return ok;
  },
  playerStats: () => statRows(profile),
  airWith: (q) => (profile ? airWith(profile, q) : 0),
  playerName: () => (profile && profile.name) || '', // (7.6.48, owner) the diver's figures, all his gear counted, under the locker
  canSellGear: () => !!(g && g.mode === 'play') // (7.5.5, owner) sold from the bag anywhere (once only aboard, at the station or Dave's)
});
// (4.10.0) the chart (K, or the chart button under the journal): the whole sea, and the player's own markers
// (8.11.0, owner) travel, in place of sailing (6.8.1): the Margaret stays at her mooring, and from the chart he travels to
// a point he has found (js/travel.js: the boat, Station 7, the trench) for 10 pearls, home included. Only from the surface,
// never mid-dive; his sub comes only if he is in it (out in the water, not in its cradle). The short loading screen,
// then he is at the surface on the point's patch of living light.
// (10.1.0, owner: "yes chart marks") the places people have told him of stay on his chart, pencilled in: a place is
// written the first time the story sends him to it (storyTick notes it on profile.story.marks). lx, ly: where its name
// is written from its cross, in the chart's pixels, each set by hand so no two names meet and none lies on a pin.
const PEOPLE_MARKS = [
  /* (10.3.2) each name close beside its cross, with no line between: side 'l' writes it to the cross's left */
  { id: 'barge', name: "Ossie's barge", side: 'l', lx: 10, ly: -7 },
  { id: 'academy', name: 'Academy', side: 'l', lx: 20, ly: 14 },
  { id: 'village', name: 'June', side: 'l', lx: 16, ly: 40 },
  { id: 'dave', name: "Dave's Haul", lx: 13, ly: 6 },
  { id: 'cage', name: 'cage', lx: 13, ly: 6 },
  { id: 'cave', name: 'the Old One', lx: 13, ly: 6 } /* the doorway is under the Haul's own cross: no second mark */
];
function P_chartNew() {
  if (profile) {
    profile.chartNew = true;
    saveProfile(profile);
    ui.questsButton && ui.questsButton();
  }
}
function sailFound(P) {
  const F = P.travel || (P.travel = { home: true });
  F.home = true;
  return F;
}
function surfaceNow() {
  const e = g.earl,
    me = e.inSub ? g.sub : e;
  return !!(g.aboard || (me && me.y < 2.5 && !g.ashore));
}
function sailWhy(pt) {
  if (!g || g.mode !== 'play' || g.fight || g.storyScene || g.prisoner) return 'Not now';
  const e = g.earl,
    me = e.inSub ? g.sub : e;
  if (pt && !g.aboard && me && Math.abs(me.x - pt.x) < 40 && surfaceNow()) return 'You are here';
  if (pt && pt.id === 'home' && g.aboard) return 'You are here';
  if (!surfaceNow()) return 'From the surface';
  if ((profile.pearls || 0) < TRAVEL_PEARLS) return 'Not enough pearls';
  return null;
}
const travelWithSub = () => !!(g && g.earl.inSub && g.sub && !g.sub.docked);
function sailTo(id) {
  const pt = TRAVEL.find((s) => s.id === id),
    P = profile;
  if (!pt || !P || !sailFound(P)[id] || sailWhy(pt)) return false;
  P.pearls = (P.pearls || 0) - TRAVEL_PEARLS;
  saveProfile(P);
  hud.toast(`\u2212${TRAVEL_PEARLS} pearls`, 'note');
  const withSub = travelWithSub();
  ui.chart.toggle(false);
  ui.closeAll && ui.closeAll();
  ui.sailScreen({ no: 'Travel', name: pt.name }, () => {
    const e = g.earl;
    g.aboard = null;
    g.helm = false;
    if (withSub) {
      const sb = g.sub;
      sb.x = pt.x + 2;
      sb.y = 0.7;
      sb.vx = sb.vy = 0;
      e.x = sb.x;
      e.y = sb.y;
    } else {
      e.inSub = false;
      e.x = pt.x;
      e.y = 0.7;
      e.vx = e.vy = 0;
    }
    if (renderer.cam) renderer.cam.x = e.x; // the view opens there, not panning across the sea
    {
      const seen = P.areasSeen || (P.areasSeen = { 0: true });
      seen[areaAt(pt.x)] = true;
    } // (8.11.1, owner: "just the loading screen is good") arriving by travel shows no area card
    saveProfile(P);
  });
  return true;
}
// a point is found by reaching it, at any depth (Station 7 is found from its landing at 285 m). (8.11.1, owner) No card for
// it: its light shows on the water, and the chart wears the red "!" (on the quests' button, ui.js questsButton) until opened.
function sailFind() {
  const P = profile;
  if (!P || !g || g.mode !== 'play') return;
  const F = sailFound(P),
    e = g.earl,
    me = e.inSub ? g.sub : e;
  if (!me) return;
  if (ui.storyTalkOpen() || g.storyScene || g.fight || g.fading) return;
  {
    const ld = document.getElementById('loading'),
      sl = document.getElementById('sailing');
    if ((ld && !ld.hidden) || (sl && !sl.hidden)) return;
  } // (8.11.1) never over a loading screen
  for (const s of TRAVEL)
    if (s.found && !F[s.id] && Math.abs(me.x - s.x) < s.found) {
      F[s.id] = true;
      P.chartNew = true;
      saveProfile(P);
      ui.questsButton && ui.questsButton();
      return;
    }
  // (8.11.0, owner) a new area: the first time he crosses into it, its card (the Reef is home: no card)
  const a = areaAt(me.x),
    seen = P.areasSeen || (P.areasSeen = { 0: true });
  if (a > 0 && !seen[a]) {
    seen[a] = true;
    saveProfile(P);
    ui.areaCard(AREAS[a].name);
  }
}
ui.chart = new Chart({
  peopleMarks: () => peopleMarks(),
  westX: () => (g && g.westX != null ? g.westX : null),
  /* (10.1.0) */ getGame: () => g,
  getProfile: () => profile,
  save: () => saveProfile(profile),
  sail: (id) => sailTo(id),
  sailWhy: (pt) => sailWhy(pt),
  sailFound: () => sailFound(profile),
  withSub: () => travelWithSub(),
  follow: (m) => {
    g.markGuide = m || null;
    if (m) hud.toast(`Following: ${m.name}`);
  },
  following: () => g.markGuide || null
});

// ---------------- injuries ----------------
// Hidden injury points. Each point heals 15 s after the last one; 5 at once is fatal.
const INJURY = {
  speed: [1, 1, 0.9, 0.8, 0.65],
  air: [1, 1, 1, 1.2, 1.35],
  names: ['', 'Grazed', 'Wounded', 'Badly hurt', 'Critical']
};
// (7.11.0) a species' name inside a sentence: lower case, but a place or a person stays capitalised (Humboldt squid, Greenland shark)
const PROPER = new Set([
  'Humboldt',
  'Greenland',
  'Pacific',
  'Atlantic',
  'Caribbean',
  'Portuguese',
  'Japanese',
  'Irukandji',
  'Antarctic',
  'Arctic',
  'Mediterranean',
  'Galapagos',
  'Galápagos',
  'Hawaiian',
  'Indian',
  'Australian',
  'Napoleon'
]);
const properName = (n) =>
  String(n)
    .split(' ')
    .map((w) => (PROPER.has(w) ? w : w.toLowerCase()))
    .join(' ');
function hurt(dmg, sp, how, Dset) {
  // (7.9.15) Dset: the damage given outright (stingers, a defensive bite back, a rock)
  if (g.siphon && how !== 'heat') return; // (7.6.8) mid-change, nothing touches him
  if (g.ironT > 0) {
    /* (7.6.32, owner) every injury, heat too; the thing's jaws, air and pressure are not injuries */ g.ironHit = { t: g.time };
    for (let i = 0; i < 10; i++)
      g.bubbles.push({ x: g.earl.x + (Math.random() - 0.5) * 0.6, y: g.earl.y + (Math.random() - 0.5) * 0.6, r: 0.03, w: Math.random() * 6, t: 0 });
    return;
  } // (7.6.6, owner) Ironskin
  if (g.mode !== 'play') return;
  const suit = suitOf(profile);
  if (g.earl.hardened && Math.random() < 0.15 * g.earl.hardened) dmg = Math.max(0, dmg - 1); // (2.8.0) Hardened: a bite now and then does one less
  if (dmg <= 0) return;
  // (7.9.15, owner) every repeated effect capped: one hurt a second from each attacker (a school of stingers, a pack, a wall)
  {
    const key = (sp && (sp.id ?? sp.name)) + ':' + how,
      HL = g.hitLog || (g.hitLog = new Map());
    if (how !== 'heat' && g.time - (HL.get(key) ?? -9) < 1) return;
    HL.set(key, g.time);
    if (HL.size > 40) HL.clear();
  }
  // (7.9.13, owner) health points by attacker (health.js DAMAGE); a suit that turns bites takes a share off
  const D = Dset ? { ...Dset } : how === 'heat' ? { hp: VENT_HP } : damageFor(sp, dmg);
  if (suit.bite && how !== 'whale' && how !== 'heat' && how !== 'sting' && how !== 'rock')
    D.hp = Math.round(D.hp * Math.max(0.3, 1 - 0.25 * suit.bite));
  const H = g.health || tickHealth(g, 0, maxHealth(profile, suit) * (g.hpMul || 1), false);
  H.hp -= D.hp;
  H.hurtAt = g.time;
  if (D.bleed && !(g.noBleedT > 0)) H.bleedT = 12;
  /* (7.11.4) Lifeline, a surgeon's case: no bleeding */ if (D.stun) H.stunT = Math.max(H.stunT, D.stun);
  g.lastHurtBy = sp;
  if (D.pois) {
    const [r, s] = D.pois;
    if (r * s >= (H.poisonRate || 0) * (H.poisonT || 0)) {
      H.poisonRate = r;
      H.poisonT = s;
    }
  } // (7.9.15) poison: the stronger dose holds, never added up
  g.injury = injuryLevel(H.hp, H.max, H.bleedT > 0);
  g.healT = 0;
  dmg = Math.max(1, Math.round((D.hp / Math.max(1, H.max)) * 5));
  const e = g.earl;
  g.fx.redFlash = 1;
  g.fx.shake = Math.max(g.fx.shake, 1 + dmg * 0.4);
  for (let i = 0; i < 14 + dmg * 6; i++)
    g.blood.push({
      x: e.x + (Math.random() - 0.5) * 0.8,
      y: e.y + (Math.random() - 0.5) * 0.8,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      r: 0.15 + Math.random() * 0.35,
      t: 0,
      life: 6 + Math.random() * 4
    });
  for (let i = 0; i < 20; i++)
    g.bubbles.push({ x: e.x + (Math.random() - 0.5), y: e.y - 0.3, r: 0.04 + Math.random() * 0.12, w: Math.random() * 6, t: -Math.random() * 0.3 });
  audio.ready && audio.hit(dmg);
  if (H.hp <= 0) {
    dieInjury(sp);
    return;
  }
  if (how === 'rock') {
    say('Struck the rock', 'sub');
    return;
  } // (7.9.15) too fast into stone
  const verb =
    how === 'charge'
      ? 'Speared by'
      : how === 'lurk'
        ? 'Bitten by'
        : how === 'whale'
          ? 'Struck by'
          : how === 'heat'
            ? 'Scalded by'
            : how === 'sting'
              ? D.stun
                ? 'Shocked by'
                : 'Stung by'
              : how === 'cut'
                ? 'Cut by'
                : how === 'grab'
                  ? 'Seized by'
                  : 'Bitten by'; // (7.11.0) a squid's suckers cut, its tentacles seize
  const nm = properName(sp.name).replace(/^the /, '');
  hud.toast(`${verb} ${/^[aeiou]/.test(nm) ? 'an' : 'a'} ${nm}`, 'warn');
}
function damageSub(amt, sp) {
  const sub = g.sub;
  if (g.subGuardT > 0) {
    g.fx.flash = 0.15;
    return;
  } // (5.9.0) Bulwark: nothing hurts her while it holds
  g.subHit = true;
  sub.hull = Math.max(0, sub.hull - amt);
  g.fx.shake = Math.max(g.fx.shake, 2.2);
  g.fx.flash = 0.25;
  for (let i = 0; i < 60; i++)
    g.bubbles.push({
      x: sub.x + (Math.random() - 0.5) * 6,
      y: sub.y + (Math.random() - 0.5) * 2,
      r: 0.05 + Math.random() * 0.2,
      w: Math.random() * 6,
      t: -Math.random() * 0.4
    });
  audio.ready && audio.ram();
  hud.toast(`${sp.id === 187 ? 'Orca' : sp.name} ram: hull ${Math.round(sub.hull * 100)} %`, 'warn');
}
// ---------------- the boat: selling and buying ----------------
// Everything Earl carries (except lures and necklaces, which he keeps for use) goes in the basket.
// the sub's tank can only be emptied when the sub is at the boat
const subAtBoat = () => !g.sub.imploded && Math.hypot(g.sub.x - boatDock(), g.sub.y - 2.6) < 20;
hud.questMain = QUEST_MAIN;
// (4.0.0) anything that costs more than a fifth of the cash on hand is asked about first
const needsConfirm = (price) => !!profile && price > 0 && price <= profile.cash && price > 0.2 * profile.cash;
// (7.4.12, owner) a legendary caught pays 10 pearls, said beside it with the catch
const LEGEND_PEARLS = 100; // (7.6.2, owner)
function legendPearls(sp, x, y) {
  if (!sp || !(LEGENDARY.has(sp.id) || (rarityOf(sp) || {}).id === 'legendary')) return;
  profile.pearls = (profile.pearls || 0) + LEGEND_PEARLS;
  saveProfile(profile);
  (g.obsLabels || (g.obsLabels = [])).push({
    c: null,
    x: x ?? g.earl.x,
    y: (y ?? g.earl.y) - 0.6,
    text: `+${LEGEND_PEARLS} pearls`,
    rar: null,
    nameCol: '#e4dcc6',
    t: 0
  });
}
// (7.9.15, owner) stingers and spines: touched (his body inside its drawn body), an instant sting and its poison, no
// warning; a territorial animal strikes when he comes inside its range. Never in the tutorial, never from the sub
function touchHazards() {
  const e = g.earl;
  if (e.inSub || g.aboard || g.ashore || g.mode !== 'play' || (profile && profile.tut === 'on')) return;
  for (const c of g.fauna.list) {
    if (c.dead || c.companion) continue;
    const dx = c.x - e.x,
      dy = c.y - e.y;
    if (dx * dx + dy * dy > 30) continue;
    const Hz = HAZARD[c.sp.id],
      d = Math.hypot(dx, dy);
    if (Hz && d < touchR(c)) {
      hurt(1, c.sp, 'sting', Hz);
      continue;
    }
    const T = TERRITORIAL[c.sp.id];
    if (T && d < T.range && g.time - (c.terrAt ?? -99) > 6) {
      c.terrAt = g.time;
      c.tell = 0.5;
      setTimeout(() => {
        if (g.mode === 'play' && Math.hypot(c.x - g.earl.x, c.y - g.earl.y) < T.range + 0.6) hurt(1, c.sp, 'lurk', T);
      }, 550);
    } // a short tell, then the strike if he is still there
  }
}
// (7.9.15, owner) a defensive animal swung at: missed, it is angrier; it may turn and bite (hunters.js runs the bite)
function provoke(c) {
  if (!c || GENTLE.has(c.sp.id) || !DEFENSIVE[c.sp.id] || (profile && profile.tut === 'on')) return;
  c.anger = (c.anger || 0) + 1;
  if (Math.random() < Math.min(1, 0.35 + 0.25 * c.anger)) {
    c.aggroTmp = { kind: 'nip', dmg: 1, defend: DEFENSIVE[c.sp.id] };
    c.att = { s: 'tell', t: 0, cool: 0 };
    c.fleeT = 0;
  }
}
// (7.9.14, owner) experience: added to the profile; each level reached gives its pearls (flying to their counter) and a
// note at the top; a new rank says its name. The placeholder bar shows the level and how far to the next
function giveXp(n) {
  const P = profile;
  if (!P || !(n > 0)) return;
  const lv0 = Math.max(1, P.level || 1),
    f0 = lv0 >= MAX_LEVEL ? 1 : clamp((P.xp || 0) / xpNeed(lv0), 0, 1),
    ups = addXp(P, n);
  if (g) g.xpFlash = g.time;
  // (8.1.0, owner) a new level is its own moment (levelMoment, below): what it gives waits on the profile until then, so
  // nothing is lost if the game is closed first. Several levels at once are one moment, for the last of them.
  if (ups.length) {
    const W = P.lvlWait || (P.lvlWait = { from: lv0, frac: f0, pearls: 0 });
    W.to = ups[ups.length - 1].level;
    W.pearls += ups.reduce((a, u) => a + u.pearls, 0);
    const rk = ups
      .map((u) => u.rank)
      .filter(Boolean)
      .pop();
    if (rk) W.rank = rk;
  }
  saveProfile(P);
}
// (8.1.0, owner) The level's moment: the world behind pauses and dims a little, his level shows and its bar fills, the next
// level slides down from above and settles, and then its pearls are shown. A tap takes them. It waits for a quiet
// moment (in play, nothing open, not the tutorial, not being killed), so it never lands on top of something else.
let lvlShowing = false;
function levelMoment() {
  const P = profile,
    W = P && P.lvlWait;
  if (
    !W ||
    lvlShowing ||
    !g ||
    g.mode !== 'play' ||
    g.paused ||
    g.kill ||
    g.frozen ||
    g.lesson ||
    g.legend ||
    P.tut === 'on' ||
    hud.panel ||
    ui.anyOpen() ||
    ui.storyTalkOpen() ||
    g.storyScene ||
    g.fight ||
    g.fading ||
    g.doorBreak ||
    g.doorGo /* (9.15.2) nor while the door's net tears or he goes through */ /* (8.6.0) nor inside one of the story's set pieces: it opened over the fleet at the buoy */ ||
    !document.getElementById('confirm').hidden /* (8.2.0) never over a talk or a card */
  )
    return;
  lvlShowing = true;
  g.paused = true;
  g.lvlHold = true;
  audio.ready && audio.sale && audio.sale();
  ui.levelUp(W, () => {
    const n = W.pearls || 0;
    P.pearls = (P.pearls || 0) + n;
    delete P.lvlWait;
    saveProfile(P);
    lvlShowing = false;
    g.paused = false;
    g.lvlHold = false;
    g.lvlUpAt = g.time;
    hud.pearlsWon(n);
  });
}
// (7.6.2, owner) pearls for the first time at a depth: 100 m 5, 500 m 50, 1,000 m 100, then every 1,000 m 100 plus 10 for
// each 1,000 m past the first (2,000 m 110, 3,000 m 120, 4,000 m 130), except 5,000 m, which pays 500; on into the trench
const depthMarks = (d) => {
  const m = [
    [100, 5],
    [500, 50]
  ];
  for (let k = 1000; k <= d; k += 1000) m.push([k, k === 5000 ? 500 : 100 + (k / 1000 - 1) * 10]);
  return m;
};
function depthPearls() {
  const P = profile,
    e = g.earl;
  if (!P || g.mode !== 'play') return;
  const d = Math.max(e.y, e.inSub ? g.sub.y : 0);
  if (d > (P.deepest || 0) + 1) {
    const was = achReadyCount(P);
    P.deepest = Math.floor(d);
    if (achReadyCount(P) > was) {
      saveProfile(P);
      const A0 = ACH[0],
        hit = A0.tiers.filter((t) => P.deepest >= t[0]).pop();
      hud.toast(
        `Achievement: ${A0.name}, ${(hit ? hit[0] : P.deepest).toLocaleString('en-US')} m`,
        'note'
      ); /* (7.6.80, owner) a notification at the top, nothing written in the world; the quests button's red ! says where to claim it */
    }
  } /* (7.6.38, owner) the record the achievements read */
  if (P.tut === 'on') return;
  for (const [m] of depthMarks(d))
    if (d >= m && (P.depthRec || 0) < m) {
      /* (7.6.38, owner) no pearls here any more: the Into the deep achievement pays them, when claimed */
      P.depthRec = m;
      saveProfile(P);
      // (7.6.80, owner) no depth written in the water: a new record is only an achievement (its notification above)
    }
}
// (7.4.14) a pet he owns out with him: its size and its glow come from petshop.js (pets.js updatePet)
function petOut(id) {
  const P = profile;
  P.pet = { id, since: Date.now() };
  P.petStay = false;
  g.petStayAt = null;
  if (g.petC) {
    const F = g.fauna;
    if (F && F.list.includes(g.petC)) F.list.splice(F.list.indexOf(g.petC), 1);
    g.petC = null;
  }
  saveProfile(P);
  say(`${SPECIES_BY_ID[id].name} will follow you`, 'pet');
}
function openPetFeed() {
  const P = profile;
  if (!P || !P.pet) return false;
  return petFeedOpen({
    g,
    P,
    ui,
    hud,
    audio,
    save: () => saveProfile(P),
    onGrow: () => {
      if (g.petC) {
        const F = g.fauna;
        if (F.list.includes(g.petC)) F.list.splice(F.list.indexOf(g.petC), 1);
        g.petC = null;
      }
    }
  });
}
// ---------------- the old one: a giant anglerfish in the west wall's cave ----------------
// Once a dive she takes fish for old gold coins: 30 % under the market, except the one she
// craves this dive, which she pays three times the market for.
const ANGLER_RATE = 0.7,
  CRAVE_RATE = 3;
// (2.7.0) Dave's Haul: at his airlock (docked in the sub, or swimming), F opens his shop
const nearStation = () => {
  const St = g.world.station;
  return !!St && dist(g.earl.x, g.earl.y, St.x + STATION_COLLAR.dx + 1.5, St.y + STATION_COLLAR.dy) < (g.earl.inSub ? 16 : 9);
}; // (3.0.0) (7.0.13) from the sub, farther: its hull keeps it off
const hutDoor = () => {
  const L = g.world && placer(g.world, 'hut');
  return L ? hutDoorAt(g.world, L.x, profile && profile.story) : null;
  // (9.9.0) the round door with its lever, on the hut's face toward us
}; /* (10.0.2, owner) where the baked pod's door is (js/hut.js), whichever way it is standing */
const nearHut = () => {
  const D = hutDoor();
  return !!D && !g.aboard && dist(g.earl.x, g.earl.y, D.x, D.y) < (g.earl.inSub ? 12 : 3.2);
}; // (9.9.0, owner: "you buy from Margaret's Hut") at its door
const nearDave = () => {
  const D = g.world.dave;
  return !!D && dist(g.earl.x, g.earl.y, D.x + 6.5, D.y - 3.1) < (g.earl.inSub ? 16 : 10);
};
const nearAngler = () => dist(g.earl.x, g.earl.y, CAVE.x + 14, CAVE.y) < 16;
const inCave = (x, y) => x < CAVE.x + 32 && Math.abs(y - CAVE.y) < 14;
// (3.4.0) the animals' news, a line a kind: by name if there is one, else counted
function sayFish(FM, whereOf) {
  const nm = (s) => SPECIES_BY_ID[s.id].name.toLowerCase();
  if (FM.deaths.length === 1) {
    const s = FM.deaths[0];
    hud.toast(s.airDeath ? `The ${nm(s)} suffocated` : `The ${nm(s)} died${s.pressDeath ? ' of barotrauma' : ''}`, 'warn');
  } else if (FM.deaths.length > 1)
    hud.toast(`${FM.deaths.length} animals died${FM.deaths.every((s) => s.pressDeath) ? ' of barotrauma' : ''}`, 'warn');
  const dead = new Set(FM.deaths),
    dying = new Set(FM.ev.filter((e) => /dying|Dying/.test(e.type)).map((e) => e.s));
  const by = {};
  for (const ev of FM.ev) {
    if (dead.has(ev.s) || ((ev.type === 'stressed' || ev.type === 'bagStress') && dying.has(ev.s))) continue;
    (by[ev.type] || (by[ev.type] = [])).push(ev);
  }
  const one = {
    air: (ev) => `The ${nm(ev.s)} is about to suffocate`, // (4.1.1)
    // (5.15.5) which way it suffers, so you know whether to go down or up
    bagStress: (ev) => `The ${nm(ev.s)} is too ${ev.deeper ? 'deep' : 'shallow'}`,
    bagDying: (ev) => `The ${nm(ev.s)} is dying of barotrauma`,
    stressed: (ev) => `The ${nm(ev.s)} is stressed`,
    dying: (ev) => (ev.s.pile ? `The ${nm(ev.s)} is suffocating` : `The ${nm(ev.s)} is dying${ev.press ? ' of barotrauma' : ''}`)
  };
  const many = {
    air: (n) => `${n} animals are about to suffocate`,
    bagStress: (n, L) =>
      L && L.every((e) => e.deeper)
        ? `${n} animals are too deep`
        : L && L.every((e) => !e.deeper)
          ? `${n} animals are too shallow`
          : `${n} animals are at the wrong depth`,
    bagDying: (n) => `${n} animals are dying of barotrauma`,
    stressed: (n) => `${n} animals are stressed`,
    dying: (n) => `${n} animals are dying`
  };
  for (const type of ['air', 'bagDying', 'dying', 'bagStress']) {
    // (5.5) not 'stressed': the bag's coloured dot already says it, at once after every catch
    const L = by[type];
    if (!L) continue;
    // (6.1.9) said once: the same news again stays quiet until the count changes, or for half a minute
    const S0 = (g.fishSaid = g.fishSaid || {}),
      was = S0[type];
    if (was && was.n === L.length && g.time - was.t < 30) continue;
    S0[type] = { n: L.length, t: g.time };
    hud.toast(L.length === 1 ? one[type](L[0]) : many[type](L.length, L), 'warn');
  }
}
function spawnReleased(r) {
  const sp = SPECIES_BY_ID[r.id];
  if (!sp) return;
  const c = g.fauna.makeFish(
    sp,
    r.x + (Math.random() - 0.5) * 6,
    r.y + (Math.random() - 0.5) * 3,
    Math.random() < 0.5 ? -1 : 1,
    g.fauna.groupId++,
    true
  );
  c.pet = r;
  c.flee = 0;
  c.placed = true;
  g.fauna.list.push(c);
}
function syncProfile() {
  const P = profile;
  P.hull = g.sub.hull;
  P.subLost = !!g.sub.imploded;
  P.items = {
    necklace: g.items.necklace,
    glowAdv: g.items.glowAdv || 0,
    airTank: g.items.airTank,
    bandage: g.items.bandage || 0,
    fieldKit: g.items.fieldKit || 0,
    surgeon: g.items.surgeon || 0,
    nets: Object.assign({}, netsOf(g.items)),
    film: g.items.film
  };
  P.roll = g.photos.slice(); // (5.0) the pictures he carries, kept with the save
  P.journal = [...g.journal.entries()];
  P.notes = g.notes;
  P.deepest = Math.max(P.deepest || 0, Math.round(g.earl.maxDepth));
  // (4.12.6) where the dive is, so a reload carries on from here: Earl, the sub, what he carries and what is in her tank
  if (g.mode === 'play' && !g.kill) {
    const e = g.earl,
      s = g.sub;
    P.resume = {
      v: 1,
      at: Date.now(),
      time: g.time,
      survival: g.survival,
      aboard: !!g.aboard || !!g.helm,
      ashore: !!g.ashore /* (10.5.2, owner: "I don't come back to the beach... teleported to the nearest location in the water") */,
      e: { x: e.x, y: e.y, inSub: !!e.inSub, o2: e.o2, facing: e.facing || 1 },
      sub: { x: s.x, y: s.y, facing: s.facing || 1, o2: s.o2, docked: !!s.docked, lightsOn: !!s.lightsOn },
      bag: g.bag,
      subTank: g.subTank,
      inv: g.inv
    };
  }
}
// (4.12.6) carrying on from the last save of a dive (a reload, a crash): everything as it was, times shifted to the new clock
function resumeDive(P) {
  const r = P.resume;
  if (!r || r.v !== 1 || g.mode !== 'play') return false;
  if (typeof r.time === 'number') g.time = r.time; // (4.17.4) the time of day it was
  const dt0 = g.time - (r.time || 0),
    shift = (list) => (list || []).map((s) => (typeof s.t === 'number' ? Object.assign({}, s, { t: s.t + dt0 }) : Object.assign({}, s)));
  g.bag = shift(r.bag);
  g.subTank = shift(r.subTank);
  g.inv = Object.assign({}, r.inv || {});
  g.survival = r.survival || 0;
  if (r.aboard) return true; // on the Margaret: back on her deck, the catch with him
  const e = g.earl,
    s = g.sub;
  g.aboard = null;
  g.helm = false;
  Object.assign(s, {
    x: r.sub.x,
    y: r.sub.y,
    facing: r.sub.facing,
    o2: Math.min(s.o2Max || r.sub.o2, r.sub.o2),
    docked: r.sub.docked,
    lightsOn: r.sub.lightsOn
  });
  e.inSub = r.e.inSub;
  e.x = r.e.inSub ? s.x : r.e.x;
  e.y = r.e.inSub ? s.y : r.e.y;
  e.o2 = Math.min(e.o2Max || r.e.o2, r.e.o2);
  e.facing = r.e.facing;
  e.vx = e.vy = 0;
  if (r.ashore && !g.beach && !e.inSub && g.world.floorAt(e.x) < 0.95) {
    g.ashore = g.ashore || { walk: 0, step: 0, hop: 0, wade: 0, saidT: 0 };
    placeAshore();
  } /* (10.5.3) never over the opening's own beach: it had put him on his feet before he could get up */ /* (10.5.2) he was on the island: he is on the island (he had been dropped in the nearest water, having no ground to stand on without it) */
  renderer.cam.x = e.x;
  renderer.cam.y = e.y;
  /* (7.10.5) no line: the game simply carries on */
  return true;
}
function runLog(cause) {
  return {
    date: new Date().toISOString(),
    survived: g.survival,
    cause,
    maxDepth: Math.round(g.earl.maxDepth),
    species: g.journal.size,
    earned: Math.round(g.earned * 100) / 100,
    sapphires: g.sapphires,
    subRated: g.sub.rated
  };
}
function dieInjury(sp) {
  const name = sp ? sp.name.toLowerCase() : 'something';
  const art = /^[aeiou]/.test(name) ? 'an' : 'a';
  die(`Killed by ${art} ${name} at ${Math.round(g.earl.y)} m`, 'injury');
}

// The porthole card while a new sea is made, and kept up while the animals on screen are drawn into
// their sprites (at most 1.5 s), so the first moments never stutter or pop
function withLoading(fn) {
  ui.showLoading(true);
  setTimeout(() => {
    ui.setLoading(0.3, 'Charting the sea');
    setTimeout(() => {
      fn();
      ui.setLoading(0.6, 'Charting the sea');
      g.warmFrom = performance.now();
      g.warmUntil = g.warmFrom + 8000;
      g.warmFrames = 0;
      g.warmCalm = 0;
    }, 60);
  }, 60); // (4.15.0) a pause between steps lets the bar move
}
// (4.2.0) the tutorial: a welcome at the start of a new game, with a skip (asked twice); then tutor() guides the
// first steps of the Log with a line of text, a fading trail to where to go, and a ring on the fish to catch
// (4.3.4) the diver's air: half as much again during the tutorial's first dive (30 s of air for the starting tank's 20)
function firstDive(P) {
  return !!P && P.tut === 'on' && (QUEST_MAIN[questsOf(P).main] || {}).id === 'firstfish';
}
function airMax(P) {
  return statValue(P, 'air') * (firstDive(P) ? 1.5 : 1);
}
function refreshAir() {
  if (!g || !g.earl || !profile) return;
  const e = g.earl,
    was = e.o2Max || 0,
    now = airMax(profile);
  if (Math.abs(now - was) < 0.01) return;
  e.o2Max = now;
  e.o2 = Math.min(now, (e.o2 || 0) + Math.max(0, now - was));
}
// (9.12.9) the opening's three lines: who you are and why you are here, in the game's plain second person
const OPENING = ['A notice on a harbour wall: diver wanted, gear provided.', 'Nobody else answered it.', 'The boat is called the Margaret.'];
// (10.0.0, owner: "he wakes on the beach, shipwrecked, nothing to his name. Margaret is beside him... she gives him gear;
// a short lesson (open the bag, put it on)... then the real tutorial to the boat") The opening. A new diver is on the
// island's west sand, face down, in what he washed up in; Margaret sits beside him in her dive suit (a body of the
// story's, origins.js `sit`). The black lifts, SCENES.beach plays (he gets up as she starts talking), she hands him the
// net (it is the one thing a diver can be without: the tank, fins and suit are on him under the talk), the bag lesson
// has him put it on, SCENES.beachAfter plays, and the tutorial's card comes up. Decision made for the owner: the lesson
// is the net alone, because the game always keeps a tank, fins and a suit on him.
const BEACH_ON = typeof location === 'undefined' || !/[?&]noshell/.test(location.search) || /[?&]beach/.test(location.search);
// (4.3.0, 4.3.1) tutor(): one thing at a time. Each frame it works out the single next thing to do and sets g.tut:
//   text    a line of help (said once, as the banner at the top, when it changes)
//   to      a point in the sea for the trail of arrows;  fish  the fish to ring
//   prompt  drawn beside the fish (swinging the net, "it got away")
//   action  (4.4.1) the one thing the step lets him do here: { id, key, say }. It has its own hit area (zone()), a
//           button, and its key; either runs it directly (runTutAction), whatever the game itself is aiming at
//   spot    for the spotlight (js/tutspot.js): what to click (the rest shaded), or which action's key to press
// It names actions, not keys (keyFor() turns them into keys for the input in use), and never names keys for moving:
// the trail shows where to go.
const shown = (id) => {
  const el = document.getElementById(id);
  return !!el && !el.hidden;
};
// the tutorial's own fish: a garibaldi (the kelp forest's bright orange fish; a real one guards one small patch and
// barely leaves it) hovering just under the Margaret, a few metres down by her ladder.
// (4.3.1) It is a real fish: caught, it is gone. When a later step needs another, a new one swims in from out of
// sight (never popping up where the last one was caught), and once the steps with a fish are over it is let go.
// (4.3.4) the quest garibaldi: a hidden species, never met outside the tutorial. To the game it is a garibaldi (the
// same id, name, value, journal entry and everything else, so nothing about it is unfair); only where it lives
// differs: higher up, about 5 m, so the first dive fits in one breath.
let QUEST_GARIBALDI = null;
const questGaribaldi = () =>
  QUEST_GARIBALDI || (QUEST_GARIBALDI = Object.freeze({ ...SPECIES_BY_ID[72], dmin: 0, dmax: 8, questKey: 'questGaribaldi' }));
const tripCaught = (tf) => !!(tf && tf.dead && g.bag.some((s) => s.id === tf.sp.id));
const tutSpot = new TutSpot();
tutSpot.onAction = (id) => runTutAction(id); // (4.4.1) the button
tutSpot.onCard = (id) => {
  if (id === 'bagtour' && profile) {
    profile.tutBagTour = true;
    saveProfile(profile);
    audio.ready && audio.click();
    return;
  }
  /* (6.6.0) */ if (id === 'tankcard' && profile) {
    profile.tutTankCard = true;
    profile.lessonBagTank = 'done';
    profile.tutTankTour = 4;
    /* the tank learned in the tutorial: its later lessons are not needed */ saveProfile(profile);
    audio.ready && audio.click();
    return;
  }
  if (id === 'tanktour' && profile) {
    profile.tutTankTour = (profile.tutTankTour || 0) + 1;
    saveProfile(profile);
    audio.ready && audio.click();
    return;
  }
  if (id === 'jtour' && profile) {
    profile.tutJTour = (profile.tutJTour || 0) + 1;
    saveProfile(profile);
    audio.ready && audio.click();
  }
}; // (4.12.2)
function startRun() {
  // (5.5) an iPhone's browser cannot show a page full screen: once, on the first dive there, how to get it
  if (
    /iPhone|iPod/.test(navigator.userAgent) &&
    !(window.matchMedia && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) &&
    !navigator.standalone
  ) {
    let seen = false;
    try {
      seen = !!localStorage.getItem('earl.iosFsTip');
      localStorage.setItem('earl.iosFsTip', '1');
    } catch (e) {
      seen = true;
    }
    if (!seen) setTimeout(() => hud.toast('For full screen: Share, then Add to Home Screen, and open the game from there', 'note'), 6000);
  }
  g.menuT0 = null; // (5.7.0) the title's dive starts again next time
  g.abilUsed = 0;
  g.abil = null;
  g.tideFx = null;
  // (5.9.0) a new dive: per-dive abilities back; Fathom's marks cleared
  if (profile && profile.markers) profile.markers = profile.markers.filter((m) => !m.auto);
  // (5.7.5) the journal's pictures drawn ahead, a few at a time while he plays, so the book opens with them already there
  setTimeout(() => {
    const ids = [...(g.journal ? g.journal.keys() : [])];
    let i = 0;
    const step = () => {
      for (let k = 0; k < 6 && i < ids.length; k++, i++) {
        const sp = SPECIES_BY_ID[ids[i]];
        if (sp) ui.allFishPic(sp, true);
      }
      if (i < ids.length) setTimeout(step, 40);
    };
    step();
  }, 2500);
  messages.clear(); // (5.5) a new dive starts with a clear line (no "Out of air" left over from the last)
  audio.init();
  audio.resume();
  audio.playMusic();
  if (!getSlot()) setSlot(firstFreeSlot());
  const fresh = !profile || !(profile.runs > 0); // (3.0.5) the first dive of a new game
  // (3.0.11) the music plays only in the first sitting of a brand-new game: from its first dive until the page is
  // closed (deaths included); a save loaded in a later sitting, or another save, gets none; nor does the title before it
  // (3.0.24) music in every sitting again, by its own rules (audio.js pickTrack); a new game's first dive opens with the melodic theme
  audio.musicAllowed = true;
  audio.cue && audio.cue(fresh ? 'firstDive' : 'start'); // (2.9.2) a new dive, or back after a death
  {
    const made = g.made;
    if (!profile) {
      profile = newProfile();
      if (made) {
        profile.name = made.name;
        profile.look = made.look;
      }
      saveProfile(profile);
    }
  } // (6.7.0) the creator's name and look
  setDiverLook(profile.look); // (6.7.0) the diver as made
  profile.runs = (profile.runs || 0) + 1;
  saveProfile(profile);
  g = newGame('play');
  boardDeck(false, true); // a dive starts on deck, at the top of the stern ladder
  if (fresh && !profile.tut && BEACH_ON && SCENES_T.beach) beachStart(); /* (10.0.0, owner) a new diver wakes on the island's beach */
  resumeDive(profile); // (4.12.6) unless a dive was under way when the page closed
  hud.toasts = [];
  if (fresh && !profile.tut)
    ui.openingHold(); /* (10.5.0, owner: "loading in you flashbang to the beach before screen dims") the opening's black is up before the game is shown, never after */
  ui.showGame();
  canvas.focus();
  if (fresh && !profile.tut) {
    // (4.2.0) a new game: the welcome, and the choice to skip. (7.6.67, owner) one second after the game is actually on the screen (the title and
    // loading gone)
    const shown = () => {
      const ids = ['title', 'loading', 'slots', 'creator'];
      return (
        g &&
        g.mode === 'play' &&
        ids.every((id) => {
          const el = document.getElementById(id);
          if (!el || el.hidden) return true;
          const cs = getComputedStyle(el);
          return cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05;
        })
      );
    };
    // (9.12.9, owner) the opening first: black, three lines, then the view comes down out of the sky onto the Margaret
    const open = () => {
      if (BEACH_ON && SCENES_T.beach) {
        beachOpen();
        return;
      }
      const B = boatDock();
      g.camPan = { x: B - 4, y: -26, wide: 1.25 };
      ui.opening(OPENING, () => {
        setTimeout(() => {
          g.camPan = null;
        }, 300);
        setTimeout(tutorWelcome, 3400);
      });
    };
    const wait = () => (shown() ? setTimeout(open, 300) : setTimeout(wait, 100));
    setTimeout(wait, 100);
  }
}

// ---------------- input ----------------
// (4.4.0) the tutorial's key gate: while it guides, the game's own actions (U, F at the ladder or door, C, T, N, P,
// V, G, Q, E, the tools ...) are off; moving, sprinting, the net, the journal, quests, inventory, pause and mute
// always work. The step's own action (g.tutAction, set by tutor()) runs from its key or its button: runTutAction()
const TUT_ALWAYS = new Set([
  'profile',
  'bio',
  'sprint',
  'sprinton',
  'leavesub',
  'divein',
  'outdeck',
  'ability',
  'ability2',
  'ability3',
  'slotempty',
  'swap',
  ' ',
  '1',
  'b',
  'menu',
  'settings'
]); // (4.7.0) a lesson lets through only what it teaches
const deckAtDoor = () => !!g.aboard && g.aboard.x > (DECK_MIN + DECK_MAX) / 2 - (DECK_MAX - DECK_MIN) / 6 && g.aboard.x < DOOR_M + 0.7;
window.addEventListener('actdown', (ev) => {
  if (ui.typing()) return;
  if (ui.confirmOpen && ui.confirmOpen()) return; // an "are you sure?" is up: its own buttons only
  const k = ev.key.toLowerCase();
  if (g && window.__hudTutKey != null && k === String(window.__hudTutKey).toLowerCase()) {
    g.tutGrace = 1.6;
    g.tutPressedKey = window.__hudTutKey;
  } // (5.8.1) the spotlit button pressed: the game runs on
  if (g && g.tutHidePrompts && g.tutAction && k === g.tutAction.key.toLowerCase()) {
    ev.preventDefault();
    runTutAction(g.tutAction.id);
    return;
  } // (4.4.1)
  if (tutGated(k)) return; // (4.4.0)
  if (!keys.has(k)) {
    pressed.add(k);
    if (k === 'f') fDown = performance.now();
    if (k === 'c') {
      cDown = performance.now();
      HELD.c = 0;
    }
  }
  keys.add(k);
  audio.resume();
});
window.addEventListener('actup', (ev) => {
  const k = ev.key.toLowerCase();
  keys.delete(k);
  if (tutGated(k)) return; // (4.4.0) no F-tap from a key the tutorial has off
  if (k === 'f') {
    if (fSwallow)
      fSwallow = false; /* (7.5.0) the press already did its thing (out of the cabin): its release is not a tap too, which put him straight back in */
    else if (performance.now() - fDown < 600) pressed.add('f-tap');
    HELD.f = 0;
  }
  if (k === 'c') {
    if (performance.now() - cDown < 600) pressed.add('c-tap');
    HELD.c = 0;
  }
});
window.addEventListener('blur', () => keys.clear());
const inRect = (r, x, y) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
// (5.3) the touch controls: a joystick where the left thumb lands, and every HUD button by touch
// (5.6.7) the cabin on a phone: the same stick (on its own canvas), a tap uses what he is at
let cabinTouch = null;
// (5.6.8) the thing tapped (renderer.tapRects, CSS pixels): the smallest that holds the point, a finger's slack round each
function tapRectAt(x, y) {
  const sl = 10 * (window.__fingerK || 1);
  let best = null,
    ba = Infinity;
  for (const r of renderer.tapRects || []) {
    if (x >= r.x - sl && x <= r.x + r.w + sl && y >= r.y - sl && y <= r.y + r.h + sl && r.w * r.h < ba) {
      ba = r.w * r.h;
      best = r;
    }
  }
  return best;
}
function wireCabinTouch() {
  if (cabinTouch || !ui.cabin || !ui.cabin.c) return;
  cabinTouch = new Touch(ui.cabin.c, {
    buttonAt: () => null,
    active: () => !!!document.getElementById('cabin').hidden,
    onTap: (x) => {
      ui.cabin.tapAt(x);
      return true;
    }
  });
  ui.cabin.stick = () => (touch.vec.on ? { ...touch.vec, sprint: touch.vec.sprint || !!(g && g.sprintLock) } : cabinTouch.vec);
} // (5.6.8) the HUD (and its stick) is over the cabin now
setTimeout(wireCabinTouch, 0);
watchPage(); // (6.0.3) the page's text in the chosen units
const touch = new Touch(hudCanvas, {
  onTap: (x, y) => {
    const pm = g.patchMarks;
    if (pm && renderer.cam) {
      const cm = renderer.cam,
        kk = innerWidth / renderer.c.width;
      for (const [wi, w] of pm.entries()) {
        const px = ((w.x - cm.x) * cm.ppm + renderer.c.width / 2) * kk,
          py = ((w.y - cm.y) * cm.ppm + renderer.c.height / 2) * kk;
        if (Math.hypot(x - px, y - py) < Math.max(36 * (window.__fingerK || 1), cm.ppm * 0.9 * kk)) {
          g.repairTap = wi;
          g.repairTapCount = (g.sub.patches || []).length;
          return true;
        }
      }
    }
    if (tapSign(x, y)) return true;
    /* (7.9.0) a sign is read by tapping it */ if (tapFish(x, y)) return true;
    /* (7.6.71, owner) a fish is observed by tapping it */ if (ui.cabinOpen && ui.cabinOpen()) {
      ui.cabin.tapAt(x);
      return true;
    }
    const tr = tapRectAt(x, y);
    if (tr) {
      touch.key(tr.key, true);
      setTimeout(() => touch.key(tr.key, false), 60);
      return true;
    }
    return false;
  },
  buttonAt: (x, y) => hudButtonAt(x, y),
  aim: (x, y) => {
    if (g && renderer.cam && (g.castAim || (g.snatch && g.snatch.left > 0))) {
      const cm = renderer.cam,
        kk = innerWidth / renderer.c.width,
        wx = cm.x + (x / kk - renderer.c.width / 2) / cm.ppm,
        wy = cm.y + (y / kk - renderer.c.height / 2) / cm.ppm;
      if (g.castAim) return castTo(wx, wy);
      if (snatchAt(wx, wy)) return true;
    }
    /* (7.6.6) */ if (g && g.siphonAim && renderer.cam) {
      const cm = renderer.cam,
        kk = innerWidth / renderer.c.width;
      return siphonTo(cm.x + (x / kk - renderer.c.width / 2) / cm.ppm, cm.y + (y / kk - renderer.c.height / 2) / cm.ppm);
    }
    /* (7.6.8) */ if (!g || !g.dashAim || !renderer.cam) return false;
    const cm = renderer.cam,
      kk = innerWidth / renderer.c.width;
    return dashTo(cm.x + (x / kk - renderer.c.width / 2) / cm.ppm, cm.y + (y / kk - renderer.c.height / 2) / cm.ppm);
  },
  active: () => !!(g && g.mode === 'play' && !hud.panel),
  onMessage: (m) => {
    audio.ready && audio.uiSoft();
    hud.toast(m);
  },
  onPress: (k) => {
    if (PLAIN_CLICK.has(k) && audio.ready) audio.click();
  }
});
hud.touchRef = touch; // (5.7.0) the HUD draws the sprint button beside the stick
// (7.2.4) no full screen asked of the browser: entering it drops the page's pinned scale (the panels and words came out
// 1.8x too large). Full screen is the home-screen app's (manifest), as on an iPhone
// (5.1) the HUD button under the pointer, if any
// (5.17.0) the buttons that do nothing special make the one plain click when pressed (the light, the hand, leaving the
// sub, the menu's tiles, the swap); a greyed one a softer click with its reason. The net, the glow stick and the skill have their own
const PLAIN_CLICK = new Set([
  'profile',
  'bio',
  'l',
  'f',
  'g',
  'v',
  'u',
  'leavesub',
  'outdeck',
  'c',
  't',
  'b',
  'journal',
  'settings',
  'swap',
  'menu',
  'r',
  'n'
]);
// (7.7.1, owner) fat fingers: a touch that just misses a HUD button still presses it, if it lands within a small margin
// of it (the nearer button wins where two are in reach); the stick and the world keep everything further off
function hudNear(x, y) {
  const pad = 12 * (window.__fingerK || 1);
  let best = null,
    bd = Infinity;
  for (const h of hud.hots || []) {
    const dx = Math.max(h.x - x, 0, x - (h.x + h.w)),
      dy = Math.max(h.y - y, 0, y - (h.y + h.h)),
      d = Math.hypot(dx, dy);
    if (d <= pad && d < bd) {
      bd = d;
      best = h;
    }
  }
  return best;
}
function hudButtonAt(x, y) {
  for (const h of hud.hots || []) if (inRect(h, x, y)) return h;
  {
    const n = hudNear(x, y);
    if (n) return n;
  }
  return !(ui.cabinOpen && ui.cabinOpen()) ? tapRectAt(x, y) : null;
} // (5.6.8) a thing to tap is pressed as a button: a tap does it, a hold holds it (prying, cutting a net free)
hudCanvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

// (4.12.3) a long piece of work in progress, held down
function holdingWork() {
  return !!(g && (g.pry || g.repair || (g.plant || 0) > 0 || (g.tankFit || 0) > 0));
}
function readMove() {
  if (g.kill) return { x: 0, y: 0, sprint: false }; // in its grip, nothing he does moves him
  if (g.tutFocus) return { x: 0, y: 0, sprint: false }; // (7.6.82) the first fish's moment: time stopped, he holds still
  if (g.health && g.health.stunT > 0) return { x: 0, y: 0, sprint: false }; // (7.9.13) stunned (a sperm whale's click): the controls go dead a moment
  if (ui.tankOpen && ui.tankOpen()) return { x: 0, y: 0, sprint: false }; // in the back of the sub, the helm is left alone
  if (ui.trapSetOpen && ui.trapSetOpen()) return { x: 0, y: 0, sprint: false }; // treading water while he chooses the depth
  // (4.12.3) a long hold (welding, cutting a net free, prying, planting, fitting a tank): he stays put
  if (holdingWork()) return { x: 0, y: 0, sprint: false };
  if (g.homeRun) return { x: 0, y: 0, sprint: false }; // on autopilot the keys and the mouse leave the helm alone (C hands it back)
  // (5.6.3) a hole tapped: he swims to it by himself (the stick takes over if used)
  if (g.repairTap != null && !(touch && touch.vec.on) && g.sub.patches && g.sub.patches[g.repairTap] && !g.earl.inSub) {
    const w = patchWorld(g.sub, g.sub.patches[g.repairTap]),
      dx = w.x - g.earl.x,
      dy = w.y + 0.6 - g.earl.y,
      d = Math.hypot(dx, dy);
    if (d > 0.9) return { x: (dx / d) * Math.min(1, d / 2), y: (dy / d) * Math.min(1, d / 2), sprint: false, stick: true };
  }
  if (touch && touch.vec.on)
    // (5.9.0) on a phone speed is the Sprint ability's (no air); on deck it runs // (5.3) the joystick; (5.5.3) or the sprint button's lock
    return { x: touch.vec.x, y: touch.vec.y, sprint: !!(g.aboard && g.abil && g.abil.activeT > 0 && g.abil.def && g.abil.def.speed), stick: true };
  return { x: 0, y: 0, sprint: false };
}

// ---------------- interactions ----------------
// ---------------- aboard the Margaret (2.4.0; the deck cleared and the ladder 2.5.0) ----------------
// F at the ladder on her side climbs aboard, rung by rung. On deck A / D walk her (he is drawn in her own
// frame, so he rocks with her); walking off either end is a jump into the sea. The only thing to use on
// deck is the wheelhouse door: F goes in, and the helm, the radio, the computer and the hatch down to the
// gallery are all in the cabin. Positions are metres from the boat's centre, + toward the stern.
export const DECK_STATIONS = [{ id: 'door', x: BOAT_DOOR * BOAT_U, name: 'Cabin', label: 'Enter' }];
const DECK_MIN = -6.4,
  DECK_MAX = 6.1,
  WALK = 2.0,
  RUN = 3.4,
  HOP = 0.55,
  CLIMB = 2.4,
  JUMP = 0.75; // (2.6.2: his own pace on deck, whatever fins he owns; Shift runs, Space or W jumps)
const LADDER_M = BOAT_LADDER * BOAT_U,
  DOOR_M = BOAT_DOOR * BOAT_U;
const deckSurf = () => (g.surfY ? g.surfY(BOAT.x) * 0.8 : 0);
const standY = (x) => deckLine(x / BOAT_U) * BOAT_U + 0.05 - 0.85; // his middle, standing on the deck at x (boat frame, metres)
const nearLadder = () => {
  const e = g.earl,
    rx = e.x - BOAT.x;
  return !e.inSub && !g.aboard && !g.kill && e.y < 2.2 && e.y > -0.5 && Math.abs(rx - LADDER_M) < 1.3;
};
// aboard: climb from the water (climb), or standing on deck by the door (a new dive starts there)
function boardDeck(climb = true, quiet = false) {
  if (g.sub && g.sub.imploded) {
    const sb = g.sub;
    sb.imploded = false;
    g.imploded = false;
    sb.failing = null;
    sb.hull = 1;
    g.subTank = [];
    sb.docked = true;
    sb.o2 = sb.o2Max;
    profile.subLost = false;
    profile.hull = 1;
    setTimeout(() => say('The sub is back in its cradle', 'sub'), 1200);
  } // (6.0.0) a sub lost while he lived is waiting for him at the Margaret
  const e = g.earl;
  const at = climb ? LADDER_M : DOOR_M - 0.9;
  g.aboard = { x: at, from: [e.x - BOAT.x, e.y - deckSurf()], walkT: 0, step: 0, walk: 0, climb: climb ? CLIMB : 0, jump: 0 };
  g.helm = false;
  g.deckStations = DECK_STATIONS;
  e.vx = e.vy = 0;
  e.facing = climb ? -1 : 1;
  if (!quiet) audio.ready && audio.click();
}
function leaveDeck(dir = 1) {
  if (g.aboard && !g.aboard.jump) {
    g.aboard.jump = JUMP;
    g.aboard.dir = dir;
    g.earl.facing = dir;
  }
} // over the rail and into the water
// leaving the wheel: back into the cabin, standing at it
function leaveHelm() {
  g.helm = false;
  g.boatV = g.boatV || 0;
  if (g.aboard) {
    g.aboard.x = DOOR_M;
    ui.toggleCabin(true);
    ui.cabin.atWheel && ui.cabin.atWheel();
  }
}
export function useStation(id) {
  if (!g.aboard) return;
  if (id === 'helm') {
    ui.toggleCabin(false);
    g.helm = true;
    return;
  }
  if (id === 'gallery') {
    ui.toggleGallery(true);
    return;
  }
  if (id === 'photo') {
    ui.found({ img: 'assets/mystery/photo.png', cap: '' });
    return;
  } // (9.23.0) the torn photograph tucked into the boat's photo: held up, without words
  if (id === 'door' || id === 'computer') {
    ui.toggleCabin(true);
    return;
  }
  if (id === 'yard') {
    ui.openShop('sub', ['sub']);
    return;
  }
}
// (4.0.0) seconds for the anchor to go down or come up through `d` metres of water
// (6.0.5) a message about a thing or about Earl is written beside it in the scene (render.js drawSay), not in the
// banner; 'earl' follows him. The banner keeps what belongs to the game: quests, warnings, the tutorial's line
// (7.10.1, owner) more of what happens to him or the thing in front of him is written here, beside it, rather than in the
// banner (a pearl, a resource, the belt, a trap set, the pet, the sub's hull); the banner keeps quests, warnings and the tutorial
function say(text, at) {
  if (!g) return;
  const same = (g.says || []).find((q) => q.text === text && !at);
  if (same) {
    same.t = 0;
    return;
  }
  /* (7.6.6) the same line again starts the shown one over, never stacks */ if (at && typeof at === 'object' && g.says)
    g.says = g.says.filter((q) => !(q.at && typeof q.at === 'object' && Math.hypot(q.at.x - at.x, q.at.y - at.y) < 8));
  /* (8.2.2) somebody's next line takes the place of their last: lines said one after another at one spot were written over each other */ (g.says =
    g.says || []).push({ text, at, t: 0 });
  if (g.says.length > 3) g.says.shift();
}
const GLOW_SECONDS = 120; // (5.17.1) a dropped glow stick burns 2 min
// (5.17.1) a glow stick is snapped and let go: it hangs where he was (below the sub, from the sub), lights a pool of water
// round itself, and sinks slowly with a little sway until it rests on the bottom. Several can burn at once; each is its own
// (6.0.1) two kinds, two stacks: the plain stick (16 m, 2 min, amber) and the advanced one (32 m, 3 min, bone-white); the
// one on the belt (profile.glowKind) is the one dropped
const glowKind = () => (profile && profile.glowKind === 'glowAdv' ? 'glowAdv' : 'necklace');
function dropGlow() {
  const e = g.earl,
    k = glowKind(),
    adv = k === 'glowAdv';
  if (!(g.items[k] > 0)) {
    say(adv ? 'No advanced glow sticks on the belt' : 'No glow sticks on the belt');
    return false;
  }
  const x = e.inSub ? g.sub.x : e.x,
    y = Math.max(0.6, e.inSub ? g.sub.y + 1.6 : e.y + 0.3);
  g.items[k]--;
  (g.glows = g.glows || []).push({
    x,
    y,
    t: adv ? 180 : GLOW_SECONDS,
    adv,
    ph: Math.random() * Math.PI * 2,
    rot: (Math.random() - 0.5) * 1.2,
    rest: false
  });
  audio.ready && audio.click();
  return true; // (6.0.1) no toast: its name shows beside it in the water for a moment (render.js)
}
function anchorTime(d) {
  return d <= 200 ? 3 + 4 * (d / 200) : 7 + 5 * Math.min(1, (d - 200) / 2800);
}
// (7.4.17, owner) the coconut island: swimming into its shallows he wades out and walks on it, helmet and tank off as
// on deck; he can walk its length to the palm (past it: a later update) and back into the sea
const ISLE_WALK = 1.6,
  ISLE_RUN = 3.0;
function ashoreInput(dt, mv) {
  const e = g.earl,
    W = g.world;
  if (!g.ashore) {
    if (e.inSub || g.aboard || g.kill || g.mode !== 'play') return;
    if (e.x > ISLE.x1 && e.x < ISLE.x1 + 14 && e.y < 2.2 && (mv.x || 0) < -0.3 && W.floorAt(e.x - 1.2) < 0.75) {
      g.ashore = { walk: 0, step: 0, hop: 0, wade: 0.6, saidT: 0 };
      e.facing = -1;
      audio.ready && audio.splash && audio.splash(0.4);
    } /* (7.8.0) from the beach side too */
    else if (e.x > ISLE.x0 - 6 && e.y < 2.2 && (mv.x || 0) > 0.3 && W.floorAt(e.x + 1.2) < 0.75) {
      g.ashore = { walk: 0, step: 0, hop: 0, wade: 0.6, saidT: 0 };
      e.facing = 1;
      audio.ready && audio.splash && audio.splash(0.4);
    }
    return;
  }
  const A = g.ashore,
    walk = ui.anyOpen() || (g.beach && (g.beach.ph === 'wake' || ui.storyTalkOpen())) ? 0 : Math.sign(Math.abs(mv.x || 0) > 0.2 ? mv.x : 0),
    pace = walk && mv.sprint ? ISLE_RUN : ISLE_WALK;
  A.saidT = Math.max(0, A.saidT - dt);
  let nx = e.x + walk * pace * dt;
  // (7.9.9, owner) the radio box at the island's end: no further, whatever he has done (the second sea waits for its update)
  if (!AREA2_OPEN && walk > 0 && nx > RADIO_X - 0.55) {
    nx = RADIO_X - 0.55;
    if (!A.saidT) {
      if (!ui.storyTalkOpen() && !storyAt('listener')) say('Area available in a future update', 'radio');
      A.saidT = 4;
    }
  } // (8.2.0) the oldest tent: the old Listener and the radio
  e.x = nx;
  if (walk) e.facing = walk;
  // back into the sea: where the water is deep enough to swim, either way (7.8.0: east, down the beach into the second sea)
  if (walk > 0 && W.floorAt(e.x) > 0.95) {
    g.ashore = null;
    e.y = 0.8;
    e.vx = 1.2;
    e.vy = 0.4;
    e.angle = 0;
    audio.ready && audio.splash && audio.splash(0.5);
    return;
  }
  if (walk < 0 && W.floorAt(e.x) > 0.95) {
    g.ashore = null;
    e.y = 0.8;
    e.vx = -1.2;
    e.vy = 0.4;
    e.angle = 0;
    audio.ready && audio.splash && audio.splash(0.5);
    return;
  }
  A.walk = lerp(A.walk || 0, walk ? 1 : 0, 1 - Math.exp(-dt * (walk ? 8 : 6)));
  if (walk || A.walk > 0.05) {
    const s0 = A.step;
    A.step = s0 + dt * pace * 3.4;
    if (Math.floor(A.step / Math.PI) !== Math.floor(s0 / Math.PI) && A.walk > 0.35) audio.ready && audio.footstep && audio.footstep(0.05 * A.walk);
  }
  if (!ui.anyOpen() && !A.hop && pressed.has(' ')) {
    A.hop = 0.55;
    pressed.delete(' ');
  }
  if (A.hop) A.hop = Math.max(0, A.hop - dt);
  A.wade = Math.max(0, A.wade - dt);
}
// (7.9.7, owner) the mush heard and felt: a sharp crack each time the ice gives (player.js e.ice), a slight jolt of the
// view on the biggest, the slabs grinding while he pushes, now and then the pack settling somewhere off; and the air
// he pushes out comes from his helmet in short, uneven bursts while the ice holds him
function iceSounds(dt) {
  const e = g.earl,
    I = e.ice,
    k = e.inSub ? 0 : e.iceK || 0;
  if (I && I.n !== g.iceN) {
    if (g.iceN !== undefined && k > 0) {
      audio.ready && audio.iceCrack && audio.iceCrack(I.snapP || 0.5);
      if ((I.snapP || 0) > 0.9) g.fx.shake = Math.max(g.fx.shake || 0, 0.14 * I.snapP);
    }
    g.iceN = I.n;
  }
  if (k <= 0) return;
  g.grindT = (g.grindT ?? 0.4) - dt;
  if (g.grindT <= 0) {
    g.grindT = (e.toiling ? 0.5 : 2.5) + Math.random() * 1.4;
    if (e.toiling || Math.random() < 0.3) audio.ready && audio.iceGrind && audio.iceGrind(k * (e.toiling ? 1 : 0.4));
  }
  if (Math.random() < dt * 0.3 * k) audio.ready && audio.iceCrack && audio.iceCrack(0.15 + Math.random() * 0.25, true);
  if (e.toiling && !e.suitQuiet) {
    g.heldBubT = (g.heldBubT ?? 0.6) - dt;
    if (g.heldBubT <= 0) {
      g.heldBubT = (0.35 + Math.random() * 1.0) * (1.2 - 0.5 * k);
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++)
        g.bubbles.push({
          x: e.x + e.facing * 0.6 + (Math.random() - 0.5) * 0.2,
          y: e.y - 0.3,
          r: 0.02 + Math.random() * 0.05,
          w: Math.random() * 6,
          t: -i * 0.04
        });
    }
  }
}
// (7.8.0, owner) the gate to the second sea: the old diver at the beach's edge. Without a dive log signed by Station 7
// (P.wallPass, given at the end of the main story) he turns the diver back; with it, the first time over the edge the
// view draws back over the wall
// (7.38.0, owner) the keeper of the old radio on the island (the owner's painted cast): what the set is, and what June's token does
const KEEPER_RADIO = [
  'That set? Nobody has used it in years.',
  'It takes tokens. Station 7 kind. They tune it somewhere the charts stop.',
  "Don't ask me where. I only keep it dry."
];
const KEEPER_TOKEN = [
  'So she found one. June always did.',
  'Put it in. Listen.',
  "Hear that? Not static. Something's breathing on the other end.",
  'Not yet. Not till the water out there is ready for you.'
];
const KEEPER_FIRST = ['Whoa there. Not past me, friend.', 'Nobody goes over that edge without a dive log signed by Station 7.'];
const KEEPER_AGAIN = [
  'Signed log, or back you go.',
  "It's a long way down. Longer than you think.",
  "Station 7's signature. Then we'll talk.",
  "Turn back. I won't ask twice. Well. I will."
];
// (8.11.0, owner: the Western expansion "stopping the player from going over" until the story has reached it) the
// marker line of the stage the story has opened (js/westline.js): the diver, his sub and the Margaret stop at it, and
// the line's own words are written beside it in the water. Never during a set piece (a squid fight, a story scene),
// which takes him where it must.
function westGate(dt) {
  const P = profile;
  if (!P || !g || g.mode !== 'play') {
    if (g) g.westX = null;
    return;
  }
  const X = westLimit(westStage(P, questsOf(P).main, QUEST_MAIN));
  g.westX = X;
  if (X == null) return;
  g.westSaidT = Math.max(0, (g.westSaidT || 0) - dt);
  if (g.westSay) {
    g.westSay.t += dt;
    if (g.westSay.t > 7.5) g.westSay = null;
  } /* the line's words fade after 7 s (render.js) */
  if (BOAT.x < X + 16) {
    BOAT.x = X + 16;
    g.boatV = Math.max(0, g.boatV || 0);
  }
  if (g.fight || g.storyScene) return;
  const e = g.earl,
    me = e.inSub ? g.sub : e,
    edge = X + (e.inSub ? 3.5 : 2.6);
  if (!me) return; /* clear of the buoy's rope, which bows east as it goes down */
  if (me.x < edge) {
    me.x = edge;
    me.vx = Math.max(me.vx || 0, 0.4);
    if (!g.westSaidT) {
      const k = WEST_X.indexOf(X);
      g.westSay = { text: WEST_WORDS[Math.max(0, k)], x: X, t: 0 };
      g.westSaidT = 11;
    }
  }
}
function wallGate(dt) {
  const e = g.earl;
  if (!profile || g.mode !== 'play' || e.inSub || g.ashore) return;
  g.keeperT = Math.max(0, (g.keeperT || 0) - dt);
  if (!profile.wallPass) {
    if (e.x > GATE_X) {
      e.x = GATE_X;
      e.vx = Math.min(e.vx || 0, -0.8);
      if (!g.keeperT) {
        if (!profile.keeperMet) {
          profile.keeperMet = 1;
          say(KEEPER_FIRST[0], 'keeper');
          setTimeout(() => say(KEEPER_FIRST[1], 'keeper'), 1600);
          saveProfile(profile);
          g.keeperT = 6;
        } else {
          g.keeperN = ((g.keeperN ?? -1) + 1) % KEEPER_AGAIN.length;
          say(KEEPER_AGAIN[g.keeperN], 'keeper');
          g.keeperT = 4.5;
        }
      }
    }
    return;
  }
  if (!profile.edgeSeen && e.x > AREA2.edge + 2) {
    profile.edgeSeen = 1;
    saveProfile(profile);
    g.edgeReveal = { t: 0 };
    hud.toast('The second sea', 'big');
    g.notes = (g.notes ? g.notes + '\n' : '') + 'Over the edge. There is no bottom you can see.';
  }
  if (g.edgeReveal) {
    const R = g.edgeReveal;
    R.t += dt;
    renderer.aimZoom = R.t < 1.6 ? 1 + 1.6 * (R.t / 1.6) : R.t < 4.2 ? 2.6 : Math.max(1, 2.6 - (1.6 * (R.t - 4.2)) / 1.6);
    if (R.t > 5.8) {
      g.edgeReveal = null;
      renderer.aimZoom = 1;
    }
  }
}
function placeAshore() {
  const e = g.earl,
    A = g.ashore,
    ground = g.world.floorAt(e.x),
    hk = A.hop ? 1 - A.hop / 0.55 : 0;
  const stand = ground - 0.85 - Math.abs(Math.sin(A.step || 0)) * 0.03 * (A.walk || 0) - Math.sin(hk * Math.PI) * 0.45;
  e.y = A.wade > 0 ? lerp(stand, e.y, A.wade / 0.6) : stand; // up out of the water over half a second
  const lie = A.lie || 0,
    RP = lie > 0 ? risePose(1 - lie) : null;
  if (RP) e.y = ground - RP.h; /* (10.0.0) the beach: face down on the sand; (10.5.0) getting up in poses (earl_draw.js risePose) */
  e.kick =
    A.step ||
    0; /* (10.5.0, owner: "no walking animation for the beach") his stride is the walk's own count, as on deck: it was never handed over ashore, so he slid */
  e.vx = e.vy = 0;
  e.angle = RP
    ? -RP.P +
      Math.atan2(g.world.floorAt(e.x + 0.7) - g.world.floorAt(e.x - 0.7), 1.4) * (e.facing || 1) * lie /* lying, he lies to the sand's slope */
    : -Math.PI / 2;
  e.speedNow = 0;
  e.o2 = e.o2Max;
  e.atSurface = true;
}
function deckInput(dt, mv) {
  const e = g.earl;
  if (!g.aboard) {
    if (nearLadder()) {
      g.prompt = 'F  Climb aboard';
      if (pressed.has('f-tap')) {
        pressed.delete('f-tap');
        boardDeck();
      }
    }
    return;
  }
  if (g.helm) {
    g.prompt = null;
    return;
  } // (7.2.4) at the wheel its own buttons say it: the anchor and leaving
  const A = g.aboard;
  if (A.climb > 0 || A.jump > 0) {
    g.prompt = null;
    pressed.delete('f-tap');
    return;
  }
  const walk = ui.anyOpen() ? 0 : Math.sign(mv.x || 0),
    run = walk && mv.sprint,
    pace = run ? RUN : WALK;
  // walking off either end of the deck: over the rail and into the sea
  if ((walk < 0 && A.x <= DECK_MIN + 0.01) || (walk > 0 && A.x >= DECK_MAX - 0.01)) {
    leaveDeck(walk > 0 ? 1 : -1);
    return;
  }
  A.x = clamp(A.x + walk * pace * dt, DECK_MIN, DECK_MAX);
  // a jump: up and down on the spot (or along, if he is moving), and a thump as he lands
  if (!ui.anyOpen() && !A.hop && pressed.has(' ')) {
    A.hop = HOP;
    pressed.delete(' ');
  }
  if (A.hop) {
    A.hop = Math.max(0, A.hop - dt);
    if (!A.hop) audio.ready && audio.footstep && audio.footstep(0.1);
  }
  if (walk) {
    e.facing = walk > 0 ? 1 : -1;
    A.walkT += dt;
  } else A.walkT = 0;
  // the stride: the legs keep going a moment as he stops, and settle
  A.walk = lerp(A.walk || 0, walk ? 1 : 0, 1 - Math.exp(-dt * (walk ? 8 : 6)));
  if (walk || A.walk > 0.05) {
    const s0 = A.step || 0;
    A.step = s0 + dt * pace * 3.4; // (the stride lengthens a little when he runs)
    // each foot coming down
    if (Math.floor(A.step / Math.PI) !== Math.floor(s0 / Math.PI) && A.walk > 0.35) audio.ready && audio.footstep && audio.footstep(0.06 * A.walk);
  }
  // (7.1.0) only at the door itself (the old zone took in where the ladder lands, so the door lit with no step taken)
  const atDoor = Math.abs(A.x - DOOR_M) < 0.7;
  A.near = atDoor ? 'door' : null;
  g.prompt = atDoor ? 'F  Enter the cabin' : null;
  if (pressed.has('f-tap')) {
    pressed.delete('f-tap');
    if (atDoor && !ui.anyOpen()) useStation('door');
  }
}
// where he is in the boat's frame (A.lx, A.ly, metres), and in the world (for the camera and the rest)
function placeOnDeck(dt) {
  const e = g.earl,
    A = g.aboard,
    sy = deckSurf();
  e.vx = e.vy = 0;
  e.angle = -Math.PI / 2;
  e.o2 = e.o2Max;
  e.speedNow = 0;
  if (A.jump > 0) {
    // a stride, over the rail, and down into the water feet first (in the world)
    if (A.jump === JUMP) {
      A.jx = BOAT.x + A.x;
      A.jy = sy + standY(A.x);
    }
    A.jump = Math.max(0, A.jump - dt);
    const k = 1 - A.jump / JUMP;
    A.inFrame = false;
    e.x = A.jx + A.dir * 1.8 * k;
    e.y = A.jy - Math.sin(k * Math.PI) * 0.6 + (1.0 - A.jy) * k * k;
    e.kick = 0;
    if (A.jump <= 0) {
      g.aboard = null;
      e.angle = 0;
      e.y = 1.0;
      e.vx = A.dir * 0.8;
      e.vy = 1.4;
      audio.ready && audio.splash && audio.splash();
      for (let i = 0; i < 26; i++)
        g.bubbles.push({
          x: e.x + (Math.random() - 0.5) * 0.8,
          y: 1.2 + Math.random() * 0.8,
          r: 0.04 + Math.random() * 0.1,
          w: Math.random() * 6,
          t: -Math.random() * 0.3
        });
    }
    return;
  }
  A.inFrame = true;
  if (A.climb > 0) {
    // up the ladder: a moment to reach it and take hold, the rungs hand over hand, then a step over the rail
    A.climb = Math.max(0, A.climb - dt);
    const k = 1 - A.climb / CLIMB;
    const y0 = 0.35,
      yTop = standY(LADDER_M) + 0.25,
      kg = 0.14,
      kc = 0.84;
    if (k < kg) {
      const q = k / kg,
        qq = q * q * (3 - 2 * q);
      A.lx = A.from[0] + (LADDER_M - A.from[0]) * qq;
      A.ly = A.from[1] + (y0 - A.from[1]) * qq;
      A.pose = 'grab';
    } else if (k < kc) {
      const q = (k - kg) / (kc - kg),
        r0 = A.rung || 0;
      A.lx = LADDER_M;
      A.ly = y0 + (yTop - y0) * q;
      A.pose = 'climb';
      A.rung = q * 7 * Math.PI;
      if (Math.floor(A.rung / Math.PI) !== Math.floor(r0 / Math.PI)) audio.ready && audio.rung && audio.rung();
    } else {
      const q = (k - kc) / (1 - kc),
        qq = q * q * (3 - 2 * q);
      if (A.pose === 'climb' && q >= 0.5) audio.ready && audio.footstep && audio.footstep(0.08);
      A.lx = LADDER_M;
      A.ly = yTop + (standY(LADDER_M) - yTop) * qq - Math.sin(q * Math.PI) * 0.18;
      A.pose = q < 0.5 ? 'climb' : 'deck';
      A.rung = 7 * Math.PI + q * Math.PI;
    }
    A.x = LADDER_M;
    e.facing = -1;
  } else {
    const hk = A.hop ? 1 - A.hop / HOP : 0;
    A.lx = A.x;
    A.ly = standY(A.x) - Math.abs(Math.sin(A.step || 0)) * 0.03 * (A.walk || 0) - Math.sin(hk * Math.PI) * 0.5;
    A.pose = 'deck';
  }
  e.x = BOAT.x + A.lx;
  e.y = sy + A.ly;
  e.kick = A.step || 0;
}

// (5.5) what the observe button looks at: the nearest animal in reach he has not observed yet (swimming, or still on
// the seabed), never one already in the journal, a pet, or anything from the sub or the deck
// (7.6.71, owner) observing is a tap on the animal itself, no button and no glow: one within reach (3.5 m in the water, 7 m
// from the sub's glass) and in light. The first time it goes in the journal (as the eye did); after that its name shows
// beside it again. The nearest under the finger wins, with a generous reach for small ones
// (7.9.0, owner) the second sea's signs: tapped, their words in full (a first draft, to be polished)
const SIGN_TEXT = [
  [
    () => SIGN.x,
    'DANGER AHEAD · TURN BACK',
    'Beyond this point the seabed falls away more than ten kilometres. No sub can follow you, and no line will reach you.'
  ],
  [
    () => SIGN2.x,
    'WARNING · DROP-OFF AHEAD',
    'The floor below falls away again. Further down, the water turns colder than water should be, and thickens.'
  ]
];
function tapSign(x, y) {
  if (!g || g.mode !== 'play' || !renderer.cam) return false;
  const cm = renderer.cam,
    kk = innerWidth / renderer.c.width,
    fing = 40 * (window.__fingerK || 1);
  for (const [fx, title, body] of SIGN_TEXT) {
    const wx = fx(),
      wy = g.world.floorAt(wx) - 1.75,
      px = ((wx - cm.x) * cm.ppm + renderer.c.width / 2) * kk,
      py = ((wy - cm.y) * cm.ppm + renderer.c.height / 2) * kk;
    if (Math.hypot(x - px, y - py) < Math.max(fing, cm.ppm * kk * 1.1) && Math.hypot(g.earl.x - wx, g.earl.y - wy) < 30) {
      audio.ready && audio.uiSoft && audio.uiSoft();
      ui.confirm(title, body, 'OK', null, () => {});
      return true;
    }
  }
  return false;
}
function tapFish(x, y) {
  if (g && g.mode === 'play' && !g.kill && renderer.cam && renderer.yardHit && !g.aboard) {
    // (9.5.1) the next sub on the yard's winch line: its page at the yard
    const cm = renderer.cam,
      kk = innerWidth / renderer.c.width,
      wx = cm.x + (x / kk - renderer.c.width / 2) / cm.ppm,
      wy = cm.y + (y / kk - renderer.c.height / 2) / cm.ppm,
      Y = renderer.yardHit;
    if (Math.abs(wx - Y.cx) < Y.hw && Math.abs(wy - Y.cy) < Y.hh) {
      ui.openYardSub && ui.openYardSub(Y.k, Y.known);
      return true;
    }
  }
  if (g && g.mode === 'play' && !g.kill && renderer.cam && profile) {
    // (9.6.0) one of the Old One's things on its table, tapped: observed where it lies, its card and its price in old coins
    const cm = renderer.cam,
      kk = innerWidth / renderer.c.width,
      wx = cm.x + (x / kk - renderer.c.width / 2) / cm.ppm,
      wy = cm.y + (y / kk - renderer.c.height / 2) / cm.ppm,
      M = g.earl.inSub ? g.sub : g.earl;
    const H = Math.hypot(wx - M.x, wy - M.y) < 30 ? overTable(wx, wy + 0.3) : null;
    if (H && H.kind === 'item') {
      showOldCard(H);
      return true;
    }
  }
  if (!g || g.mode !== 'play' || g.aboard || !g.fauna || !renderer.cam || g.kill) return false;
  const e = g.earl,
    cm = renderer.cam,
    kk = innerWidth / renderer.c.width,
    M = e.inSub ? g.sub : e,
    reach = e.inSub
      ? 34
      : 24; /* (7.7.2, owner) any fish he can see near him, not only one at arm's length (was 3.5 m); (8.0.0, owner: "tapping fish does nothing") any fish on the screen that can be seen: the lamp shows them to 21 m and the reach was 9 */
  const zc = renderer.zoomCss || 1,
    sx = (wx) => (((wx - cm.x) * cm.ppm - (cm.rx || 0)) * zc + renderer.c.width / 2) * kk,
    sy = (wy) => (((wy - cm.y) * cm.ppm - (cm.ry || 0)) * zc + renderer.c.height / 2) * kk,
    fing = 34 * (window.__fingerK || 1);
  // (8.0.0) the cause of "tapping fish does nothing": the lamps' light is asked for at a place on the picture (render.js
  // litAt), and this asked with the animal's place in the sea, so below about 210 m, where daylight no longer counts, no
  // animal was ever found lit and no tap ever reached one. Asked at its place on the picture now. An animal with its own
  // light can be tapped in the dark when it is near (it is seen by that light).
  const lit = (wx, wy, sp) =>
    Math.max(
      1 - wy / 300,
      renderer.litAt ? renderer.litAt((wx - cm.x) * cm.ppm + renderer.c.width / 2, (wy - cm.y) * cm.ppm + renderer.c.height / 2) : 1
    ) > 0.3 || !!(sp && sp.v && sp.v.glow && Math.hypot(wx - M.x, wy - M.y) < 9);
  let best = null,
    bd = Infinity;
  const tryOne = (sp, wx, wy, c) => {
    if (!sp || Math.hypot(wx - M.x, wy - M.y) > reach + (sp.len || 0) * 0.5 || !lit(wx, wy, sp)) return;
    const d = Math.hypot(x - sx(wx), y - sy(wy)),
      lim = Math.max(fing, (sp.len || 0.3) * cm.ppm * kk * 0.6);
    if (d < lim && d < bd) {
      bd = d;
      best = { kind: 'creature', sp, c, x: wx, y: wy };
    }
  };
  for (const c of g.fauna.list) if (!c.dead && !c.pet && !c.companion && c.sp) tryOne(c.sp, c.x, c.y, c);
  for (const st of g.world.statics || []) if (st.sp) tryOne(st.sp, st.x, st.y - Math.min(1, st.sp.len * 0.4), null);
  if (!best) return false;
  if (best.c && gunTap(g, best.c)) return true; // (8.2.0) the Squid Gun 2000, while Dave has lent it
  // (7.6.85, owner) a name shows again only 5 s after it last showed on that animal: tapping it over and over does nothing more
  {
    const T = g.tapNameT || (g.tapNameT = new Map()),
      key = best.c || best.sp.id + ':' + Math.round(best.x),
      last = T.get(key);
    if (last != null && g.time - last < 5 && g.journal.has(best.sp.id)) return true;
    T.set(key, g.time);
    if (T.size > 200) T.clear();
  }
  if (!g.journal.has(best.sp.id) || ((QUEST_MAIN[questsOf(profile).main] || {}).id === 'firstfish' && firstFishPart(profile) <= 1))
    interact(best, false);
  else {
    const R = rarityOf(best.sp);
    (g.obsLabels || (g.obsLabels = [])).push({
      c: best.c || null,
      x: best.x,
      y: best.y,
      text: best.sp.name,
      rar: null,
      nameCol: R ? R.col : null,
      t: 0
    });
    g.obsFx = { c: best.c || null, x: best.x, y: best.y, t: 0 };
    /* (7.14.0) the view eases in on it */ audio.ready && audio.uiSoft && audio.uiSoft();
  }
  return true;
}
function observeTarget() {
  const e = g.earl;
  if (!g.fauna || g.aboard) return null;
  // (6.5.7) from the sub too: an animal close to its glass (within about 7 m of its middle) can be observed
  // (7.4.0, owner) only what is in front of him (or of the sub's nose), and not yet in the book
  const unseen = (c) => !c.pet && !c.companion && !g.journal.has(c.sp.id);
  if (e.inSub) {
    const cr2 = g.fauna.nearest(g.sub.x, g.sub.y, 7, g.sub.facing || 1, unseen);
    return cr2 && !cr2.pet && !cr2.companion && !g.journal.has(cr2.sp.id) ? { kind: 'creature', sp: cr2.sp, c: cr2 } : null;
  }
  const cr = g.fauna.nearest(e.x, e.y, 3.5, e.facing || 1, unseen);
  if (cr && !cr.pet && !cr.companion /* (7.3.9) never his own pet */ && !g.journal.has(cr.sp.id)) return { kind: 'creature', sp: cr.sp, c: cr };
  let sb = null,
    sd = 2.6;
  for (const st of g.world.statics) {
    if (Math.abs(st.x - e.x) > sd + 2 || g.journal.has(st.sp.id) || (st.x - e.x) * (e.facing || 1) < -0.3) continue; // (7.4.0) in front only
    const d = dist(e.x, e.y, st.x, st.y - Math.min(1, st.sp.len * 0.4));
    if (d < sd) {
      sd = d;
      sb = st;
    }
  }
  return sb ? { kind: 'creature', sp: sb.sp } : null;
}
function findTarget() {
  const e = g.earl,
    W = g.world;
  const tn = trapNear(g);
  if (tn) return { kind: 'trap', ...tn };
  const reach = e.inSub ? 7 : 2.4;
  // pickups
  let best = null,
    bd = reach;
  for (const p of W.pickups) {
    if (p.taken) continue;
    const d = dist(e.x, e.y, p.x, p.y);
    if (d < bd) {
      bd = d;
      best = { kind: 'pickup', p };
    }
  }
  if (best) return best;
  if (!e.inSub && !g.sub.imploded && dist(e.x, e.y, g.sub.x, g.sub.y) < 4.5) return { kind: 'board' };
  if (!e.inSub && !g.aboard && e.y < 3.2 && Math.abs(e.x - yardX()) < 7) return { kind: 'yard' }; // (7.6.23, owner) the shipyard barge
  // (6.5.7) a guardian jellyfish (the sea lantern) close by: the hand reads it
  if (!e.inSub) for (const l of W.lanterns) if (dist(e.x, e.y, l.x, l.y) < Math.min(4, LANTERN_RADIUS)) return { kind: 'guardian', l };
  if (!e.inSub && W.inKelp(e.x, e.y)) {
    // (v2: kelp blades are no longer cut and sold)
  }
  // creatures (moving, then on the floor)
  const cr = g.fauna.nearest(e.x, e.y, e.inSub ? 9 : 3.5);
  if (cr) return { kind: 'creature', sp: cr.sp, c: cr };
  let sb = null,
    sd = e.inSub ? 9 : 2.6;
  for (const s of W.statics) {
    if (Math.abs(s.x - e.x) > sd + 2) continue;
    const d = dist(e.x, e.y, s.x, s.y - Math.min(1, s.sp.len * 0.4));
    if (d < sd) {
      sd = d;
      sb = s;
    }
  }
  if (sb) return { kind: 'creature', sp: sb.sp };
  return null;
}

function promptFor(t) {
  g.promptName = null;
  g.promptBar = null; // (4.5.0) a hold in progress: a small bar under the words, not a counting percentage
  const e = g.earl;
  const nearBoat = Math.abs(e.x - BOAT.x) < 14 && e.y < 4;
  let p = null;
  if (t) {
    if (t.kind === 'pickup') {
      const name =
        t.p.type === 'necklace'
          ? 'glow stick'
          : t.p.type === 'sapphire'
            ? 'deep sapphire'
            : RESOURCES[t.p.type]
              ? RESOURCES[t.p.type].name.toLowerCase()
              : t.p.type;
      if (t.p.type === 'net')
        p = g.pry && g.pry.p === t.p ? ((g.promptBar = g.pry.t / HOLD_TIME.net), 'Cutting the net free') : `Hold F  Cut the ${t.p.animal} free`;
      else
        p = PRY.has(t.p.type)
          ? g.pry && g.pry.p === t.p
            ? ((g.promptBar = g.pry.t / PRY_TIME), 'Prying loose')
            : `Hold F  Pry loose the ${name}`
          : `F  Collect ${name}`;
    } else if (t.kind === 'board') {
      if (g.fight) {
        say('Not while they are fighting');
        audio.ready && audio.uiSoft && audio.uiSoft();
        return;
      } /* (8.5.0, owner) the sub cannot be boarded until the fight is done */
      p = 'F  Board the submersible';
    } else if (t.kind === 'yard') {
      p = 'F  The shipyard';
    } else if (t.kind === 'trap') {
      const S0 = trapSetOf(profile, t.t.id),
        lf = S0 ? trapLeft(S0) : 0,
        when = lf > 0 ? `, ${timeLeftText(lf)} to go` : ', done'; // (7.3.0) its time, in real time
      p =
        t.how === 'haul'
          ? `F  ${TRAPS[t.t.type].winch ? 'Winch up' : 'Pull up'} the catch (${t.t.catch.length} inside${when})`
          : t.how === 'needboat'
            ? `The ${TRAPS[t.t.type].name.toLowerCase()} is emptied with the Margaret's winch: bring her here (${t.t.catch.length} inside${when})`
            : `F  Empty the ${TRAPS[t.t.type].name.toLowerCase()} (${t.t.catch.length} inside${when})`;
    } else if (t.kind === 'kelp') p = 'F  Cut a kelp blade';
    else if (t.kind === 'creature' && t.c && t.c.pet)
      p = `${t.c.pet.name || 'Your ' + t.sp.name.toLowerCase()}${t.c.pet.famous ? ' ★' : ''} · released here, from your aquarium`;
    else if (t.kind === 'guardian') p = 'F  Guardian jellyfish';
    else if (t.kind === 'creature') {
      p = g.journal.has(t.sp.id) ? null : 'F  Observe'; /* (7.7.2, owner) a known fish's name is not put up for being near it */
    } // (4.12.0) its name in its rarity's colour
  }
  {
    const pi = !e.inSub && !g.sub.imploded ? patchNear() : -1;
    g.repairNear = pi >= 0; // a damaged patch within reach: hold R (the hand becomes the spanner, hud.js)
    if (pi >= 0)
      p = g.repair && g.repair.i === pi ? ((g.promptBar = g.repair.t / REPAIR_TIME), 'Repairing') : (p ? p + '   ·   ' : '') + 'Hold R  Repair';
    else if (!e.inSub && !g.sub.imploded && (g.sub.patches || []).length && dist(e.x, e.y, g.sub.x, g.sub.y) < 9)
      p = (p ? p + '   ·   ' : '') + 'The sub needs repairs: swim to a hole';
  }
  if (canPlant(t)) p = g.plant ? ((g.promptBar = g.plant / PLANT_TIME), 'Planting coral') : 'Hold F  Plant a coral fragment';
  if (e.inSub) p = (p ? `${p}   ·   hold F  Leave sub` : 'F  Leave the submersible') + '   ·   T  Tank room';
  if (nearBoat && !e.inSub && !g.aboard && !g.helm)
    // (the helm, the shops and the radio are aboard)
    p = (p ? p + '   ·   ' : '') + 'U  Sell'; /* (7.6.69, owner) docked in the sub: nothing but getting out */
  return p;
}

function canPlant(t) {
  const e = g.earl;
  if (t && t.kind === 'pickup' && Math.hypot(t.p.x - e.x, t.p.y - e.y) < 1.2) return false; // right on top of something else
  return !e.inSub && (g.inv.coral || 0) > 0 && e.y < 80 && g.world.floorAt(e.x) - e.y < 2.5;
}
function deed(calm, text) {
  const ent = g.entity;
  ent.appease(g, calm);
  hud.toast(text, 'note');
  audio.ready && audio.note();
}
function interact(t, exitSub) {
  const e = g.earl,
    sub = g.sub;
  if (exitSub && e.inSub) return leaveSub();
  if (!t) {
    if (e.inSub) leaveSub();
    return;
  }
  if (t.kind === 'trap') {
    if (t.how === 'needboat') {
      hud.toast("Empty it at the Margaret's winch", 'warn');
      return;
    }
    // (7.3.0, owner) from the surface: cash out (sell the whole catch there and then) or into the bag
    if (t.how === 'haul' && t.t.catch.length) {
      trapChoice(t.t);
      return;
    }
    // (7.3.0) whatever fits goes into the bag (the rest waits in it); with its time up and nothing left, it comes up
    const nm = TRAPS[t.t.type].name.toLowerCase(),
      r = emptyTrap(g, t.t, t.how);
    if (r.n) questEvent(profile, 'trapHaul'); /* (6.8.0) */
    hud.toast(
      r.n
        ? `${r.n} into the bag${r.left ? ` · ${r.left} still in the ${nm}: the bag is full` : ''}${r.stowed ? ` · the ${nm} comes up` : ''}`
        : r.left
          ? `The bag is full: ${r.left} still in the ${nm}`
          : r.stowed
            ? `The ${nm} comes up`
            : `Nothing in the ${nm} yet`,
      r.left ? 'warn' : ''
    );
    audio.ready && audio.click();
    saveProfile(profile);
    return;
  }
  // (6.5.7) the guardian jellyfish's note, written beside it in the water; it stays while he is in its light and fades
  // when he swims off, and the hand brings it back any time
  if (t.kind === 'guardian') {
    const L0 = g.obsLabels || (g.obsLabels = []);
    if (!L0.some((L) => L.guard === t.l))
      L0.push({
        c: null,
        x: t.l.x,
        y: t.l.y,
        text: 'Guardian jellyfish',
        rar: 'Its light keeps the deep away',
        col: '#c9c2a6',
        t: 0,
        guard: t.l,
        stay: LANTERN_RADIUS
      });
    audio.ready && audio.note();
    return;
  }
  if (t.kind === 'pickup' && t.p.type === 'net') {
    // freed: the animal swims off, the net comes away
    t.p.taken = true;
    const sp = SPECIES_BY_ID[t.p.animal === 'turtle' ? 183 : 30];
    const c = g.fauna.makeFish(sp, t.p.x, t.p.y - 0.5, e.facing, g.fauna.groupId++, true);
    c.vy = -0.8;
    g.fauna.list.push(c);
    deed(DEED_CALM.net, t.p.animal === 'turtle' ? 'The turtle swims free.' : 'The fish swims free.');
    return;
  }
  if (t.kind === 'pickup') {
    const p = t.p;
    // taking things from the deep draws its attention
    if (p.y > 200) g.entity.disturb(g, p.type === 'necklace' ? 0.3 : p.type === 'sapphire' ? 0.25 : 0.04);
    if (p.type === 'necklace') {
      if (g.items[p.type] >= supplyMax(profile, p.type)) {
        say('Your belt is full of glow sticks');
        return;
      }
      g.items[p.type]++;
      ui.showGains([{ kind: 'supply', id: p.type }]);
    } else if (p.type === 'sapphire') {
      g.sapphires++;
      g.inv.sapphire = (g.inv.sapphire || 0) + 1;
      hud.toast(`Deep sapphire · about ${money(priceOf(profile, 'sapphire', GOODS.sapphire.price))}`, 'big');
      audio.ready && audio.sapphire();
    } else {
      g.inv[p.type] = (g.inv[p.type] || 0) + 1;
      if (p.type === 'clam' && p.pearl) {
        g.inv.pearl = (g.inv.pearl || 0) + 1;
        say('There was a pearl inside');
      } else say(`+1 ${RESOURCES[p.type].name}`);
    }
    p.taken = true;
    audio.ready && audio.pickup();
  } else if (t.kind === 'yard') {
    ui.openShop('sub', ['sub']);
    audio.ready && audio.click();
    return;
  } else if (t.kind === 'board') {
    e.inSub = true;
    sub.docked = false;
    if (profile) {
      profile.subTimes = (profile.subTimes || 0) + 1;
      saveProfile(profile);
    } // (4.7.0) for the lessons
    if (sub.o2 < 1 && sub.y > 2.2) hud.toast('Cabin out of air: breathing from your tank', 'warn');
    // nothing is moved for him: his catch stays in the bag until he drags it to a chamber or the tank
    if ((sub.patches || []).length) hud.toast('The sub needs repairs', 'warn'); // (4.5.0) said only on climbing in; nothing else is
    audio.ready && audio.click();
  } else if (t.kind === 'kelp') {
    t.k.harvested = true;
    g.inv.kelp = (g.inv.kelp || 0) + 1;
    say('+1 Kelp');
    audio.ready && audio.pickup();
  } else if (t.kind === 'creature') {
    if (!g.journal.has(t.sp.id)) {
      g.journal.set(t.sp.id, { depth: Math.round(e.y), time: g.survival, at: Date.now() });
      questEvent(profile, 'observe'); // (4.0.6)
      profile.journal = [...g.journal.entries()];
      saveProfile(profile);
      // (5.5.3) its name written beside it in the water, faint, and gone again (no scientific name, no line at the top
      // of the screen); the rarity under it only when it is better than common
      {
        const R = rarityOf(t.sp);
        (g.obsLabels || (g.obsLabels = [])).push(
          {
            c: t.c || null,
            x: t.c ? t.c.x : (t.x ?? e.x),
            y: t.c ? t.c.y : (t.y ?? e.y),
            text: t.sp.name,
            rar: null,
            nameCol: R ? R.col : null,
            t: 0
          } /* (7.2.8) the name alone, in its rarity's colour (no rarity word under it) */
        );
        g.obsFx = { c: t.c || null, x: t.c ? t.c.x : (t.x ?? e.x), y: t.c ? t.c.y : (t.y ?? e.y), t: 0 };
        if (g.obsLabels.length > 3) g.obsLabels.shift();
      }
      audio.ready && audio.note();
      ui.journalDirty = true;
    } else if (!e.inSub && (QUEST_MAIN[questsOf(profile).main] || {}).id === 'firstfish' && firstFishPart(profile) <= 1) {
      // (4.3.0) the Log's 'observe' step, with a fish already in the journal (observed before the step came up)
      questEvent(profile, 'observe');
      saveProfile(profile);
      hud.toast(`${t.sp.name}: observed`, 'note');
      audio.ready && audio.note();
    } else if (e.inSub) leaveSub();
  }
}

function leaveSub() {
  const e = g.earl,
    sub = g.sub;
  if (g.lesson) {
    hud.toast('Finish the lesson first', 'warn');
    return;
  } // (4.12.2) a lesson keeps him in the sub
  e.inSub = false;
  // (4.18.3) out through the hatch into open water: behind her as before, but if that is inside the seabed or a
  // rock (backed against a cliff, sitting on a slope) another side of the hull. Before, the collision pushed him
  // out onto the floor above, which against a cliff could throw him 150 m up in one frame.
  const W = g.world,
    open = (x, y) => y > 0.35 && W.floorAt(x) > y + 0.6 && !W.rockAt(x, y, 0.6);
  const tries = [
    [-1.5, 2.6],
    [1.5, 2.6],
    [-2.5, 0],
    [2.5, 0],
    [0, -2.2],
    [-1.5, -1.8],
    [1.5, -1.8],
    [0, 3.4]
  ];
  let ex = sub.x - sub.facing * 1.5,
    ey = Math.max(0.4, sub.y + 2.6);
  for (const [dx, dy] of tries) {
    const x = sub.x + dx * sub.facing,
      y = Math.max(0.4, sub.y + dy);
    if (open(x, y)) {
      ex = x;
      ey = y;
      break;
    }
  }
  e.x = ex;
  e.y = ey;
  e.vx = 0;
  e.vy = 0;
  // (2.5.0: leaving the sub no longer puts it in her cradle: it docks when the Margaret gets under way)
  if (e.y > (e.pressStart || 300) * 2) {
    hud.toast('Crushing pressure', 'warn');
    g.pressWarned = true;
  } // (5.12.0) past twice the suit's depth // (3.0.0) back; (3.0.17) from the suit's own limit

  audio.ready && audio.click();
}

// ---------------- taken: the jaws ----------------
// The strike reaches him and everything goes silent. It comes in from the side of the screen with its
// mouth already opening, the lower jaw dropping and the sack ballooning; he is in the open mouth (the
// water shows through it, and him in it), and it shuts. In the sub there is nothing to be done: that is
// the third approach. Swimming, there is one last moment as the jaws open: flash the lamp (once: it
// learns), or wear the necklace.
const KILL_LUNGE = 0.95,
  KILL_CLOSE = 0.16;
// which way it can come at him from: along a line of open water (no rock, not through the bottom or
// out of the sea), sideways if it can, else rising at an angle from below, or down from above
function killDirection(T) {
  const W = g.world,
    ent = g.entity;
  if (ent.killDir) {
    const d = ent.killDir;
    ent.killDir = null;
    return d;
  }
  const side = Math.sign(ent.x - T.x) || 1;
  const cands = [
    [side, 0, 6],
    [-side, 0, 5],
    [side, 0.6, 3],
    [-side, 0.6, 2.5],
    [side, 1.1, 1],
    [-side, 1.1, 0.8],
    [side, -0.45, 1.5],
    [-side, -0.45, 1.2]
  ];
  let best = null,
    bestS = -1;
  for (const [sx, a, pref] of cands) {
    const ux = sx * Math.cos(a),
      uy = Math.sin(a);
    let run = 0;
    for (let k = 3; k <= 75; k += 3) {
      const px = T.x + ux * k,
        py = T.y + uy * k;
      if (py < 3 || W.rockAt(px, py, 1.5) || W.floorAt(px) < py + 2) break;
      run = k;
    }
    const score = Math.min(run, 70) + pref;
    if (score > bestS) {
      bestS = score;
      best = [ux, uy];
    }
  }
  return best;
}
function startKill() {
  const e = g.earl,
    ent = g.entity,
    inSub = e.inSub && !g.sub.imploded;
  const T = inSub ? g.sub : e;
  const [dx, dy] = killDirection(T);
  // its body lies along the way it comes in (belly down), so it is drawn turned to match
  const flip = dx >= 0 ? 1 : -1,
    rot = flip > 0 ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx);
  // the point inside its open mouth he ends up at: 10 m behind the snout, 2.5 m down
  const ox = flip * 10,
    oy = 2.5,
    offX = ox * Math.cos(rot) - oy * Math.sin(rot),
    offY = ox * Math.sin(rot) + oy * Math.cos(rot);
  const V = g.viewBox,
    half = V ? Math.max(V[1] - V[0], V[3] - V[2]) / 2 : 20;
  const x1 = T.x - offX,
    y1 = T.y - offY,
    x0 = x1 + dx * (half + 22),
    y0 = y1 + dy * (half + 22); // from off the screen
  ent.x = x0;
  ent.y = y0;
  ent.vx = ent.vy = 0;
  ent.faceLock = -flip;
  ent.eyeOpen = 1;
  ent.dist = Math.hypot(ent.x - e.x, ent.y - e.y);
  const s = flip;
  // (5.10.1) a thumb needs a moment longer than a key
  g.kill = { t: 0, inSub, s, esc: false, escT: 0, open: 0, x0, y0, x1, y1, dx, dy, rot, flip, window: inSub ? null : [0, 0.9] };
  ui.closeAll && ui.closeAll();
  audio.ready && audio.drop();
  g.fx.shake = Math.max(g.fx.shake, 1.2);
}
function killUpdate(dt) {
  const K = g.kill,
    e = g.earl,
    ent = g.entity;
  K.t += dt;
  e.vx = e.vy = 0;
  if (K.inSub) g.sub.vx = g.sub.vy = 0;
  ent.dist = Math.hypot(ent.x - e.x, ent.y - e.y);
  if (K.esc) {
    K.escT += dt;
    // it veers off the way it came
    ent.x += K.dx * dt * 20;
    ent.y += K.dy * dt * 20;
    K.open = Math.max(0, K.open - dt * 3);
    if (K.escT > 0.6) {
      g.kill = null;
      ent.faceLock = null;
    }
    for (const k of ['l', 'q', 'e', 'ability', 'ability2', 'ability3']) pressed.delete(k);
    return;
  }
  // the moment to get free (swimming only)
  if (K.window && K.t > K.window[0] && K.t < K.window[1]) {
    // (5.6.4) the moment before the jaws shut
    let how = null;
    /* (6.0.0) no Tidewarden in the jaws: once it strikes, nothing stops it (Rebirth, after, is the only way back) */
    if (how) {
      escapeKill(how);
      for (const k of ['l', 'q', 'e', 'ability', 'ability2', 'ability3']) pressed.delete(k);
      return;
    }
  }
  for (const k of ['l', 'q', 'e', 'ability', 'ability2', 'ability3']) pressed.delete(k);
  // the lunge: it comes across the screen, the jaw dropping as it comes, until he is well inside the
  // gape (about 10 m behind its snout); then the jaws shut
  const k = clamp(K.t / KILL_LUNGE, 0, 1),
    ease = 1 - Math.pow(1 - k, 2.2);
  ent.x = K.x0 + (K.x1 - K.x0) * ease;
  ent.y = K.y0 + (K.y1 - K.y0) * ease;
  if (!K.opened && K.t > 0.05) {
    K.opened = true;
    audio.ready && audio.scare();
    g.fx.shake = Math.max(g.fx.shake, 2.5);
  }
  if (K.t < KILL_LUNGE) K.open = clamp(K.t / 0.45, 0, 1);
  else {
    const c = (K.t - KILL_LUNGE) / KILL_CLOSE;
    K.open = Math.max(0, 1 - c);
    if (c >= 1 && !K.swallowed) {
      K.swallowed = true;
      g.fx.shake = Math.max(g.fx.shake, 3.2);
    }
    if (c >= 1.6 && !K.done) {
      K.done = true;
      die(causeText('entity'), 'devoured');
    }
  }
}
function escapeKill(how) {
  const K = g.kill,
    ent = g.entity,
    e = g.earl;
  K.esc = true;
  K.escT = 0;
  audio.ready && audio.restore(0.25);
  if (how === 'flash') {
    g.fx.flash = 0.7;
    g.lampFlashT = g.time;
  }
  // it lets go, but not before it has done its damage (never enough, on its own, to kill)
  if (K.inSub) {
    g.sub.hull = Math.max(0, g.sub.hull - 0.35);
    audio.ready && audio.ram();
    hud.toast(`${how === 'tide' ? 'The water turns blue' : 'The necklace burns it'}: it lets go · hull ${Math.round(g.sub.hull * 100)} %`, 'warn');
  } else {
    {
      const H = g.health;
      if (H) {
        H.hp = Math.max(1, H.hp - H.max * 0.4);
        H.hurtAt = g.time;
        H.bleedT = 12;
        g.injury = injuryLevel(H.hp, H.max, true);
      }
    }
    g.healT = 0;
    g.fx.redFlash = 1; // its teeth caught him as it turned (7.9.13: 40 % of his health, never the last of it)
    for (let i = 0; i < 30; i++)
      g.blood.push({
        x: e.x + (Math.random() - 0.5) * 0.8,
        y: e.y + (Math.random() - 0.5) * 0.8,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        r: 0.3 + Math.random() * 0.5,
        t: 0,
        life: 6
      });
    hud.toast(`${how === 'flash' ? 'The light burns it' : 'The necklace burns it'}: it turns away, but bit you`, 'warn');
  }
  g.fx.shake = Math.max(g.fx.shake, 2);
  ent.hunt = null;
  ent.goAway(e.x, e.y, ent.band(g)[0]);
}

// ---------------- repairs during a dive ----------------
// Sealant (K, inside): six seconds of work along the seams, +20 % hull, but only up to 85 %: a seal
// stops water, it does not give back the steel's strength. A patch plate (hold F outside, by the
// hatch): ten seconds of wet welding, +40 % hull, all the way to sound. The arc is the brightest
// thing in the deep, and below 200 m something notices it. Either job stops if he is interrupted.
function repairs(dt, target, holding) {
  const e = g.earl,
    sub = g.sub;
  // a backup air tank being connected: two clanks of the fittings and a thin leak of gas, then the
  // valve opens with a hiss and a rush of bubbles from the vent, and the cabin fills
  if (g.tankFit) {
    if (!e.inSub || sub.imploded) {
      g.tankFit = 0;
      hud.toast('The tank was not connected', 'warn');
    } else {
      g.tankFit += dt;
      const clank = g.tankFit > 0.7 && g.tankClank < 1 ? 1 : g.tankFit > 1.8 && g.tankClank < 2 ? 2 : 0;
      if (clank) {
        g.tankClank = clank;
        audio.ready && audio.thud && audio.thud(0.12);
        audio.ready && audio.click();
      }
      if (g.tankFit > 1 && Math.random() < dt * 4) audio.ready && audio.burst('highpass', 4000 + Math.random() * 2000, 1, 0.15, 0.02);
      if (Math.random() < dt * 10)
        g.bubbles.push({ x: sub.x + (Math.random() - 0.5) * 2, y: sub.y - 0.5, r: 0.02 + Math.random() * 0.04, w: Math.random() * 6, t: 0 });
      if (g.tankFit >= 3) {
        g.tankFit = 0;
        g.items.airTank--;
        sub.o2 = sub.o2Max;
        questEvent(profile, 'airTank'); // (4.0.6)
        audio.ready && audio.burst('bandpass', 2600, 0.8, 0.9, 0.09); // the valve: a hiss
        audio.ready && audio.bubbles && audio.bubbles(10, 0.03);
        for (let i = 0; i < 70; i++)
          g.bubbles.push({
            x: sub.x + (Math.random() - 0.5) * 3,
            y: sub.y - 0.6 + (Math.random() - 0.5) * 1.5,
            r: 0.04 + Math.random() * 0.16,
            w: Math.random() * 6,
            t: -Math.random() * 0.8
          });
        hud.toast(`Cabin air full · ${g.items.airTank} tank${g.items.airTank === 1 ? '' : 's'} left`);
      }
    }
  }
  // the hull's damage as patches: each 15 % lost is a dented, cracked place on her side, leaking.
  // Outside, at a patch, hold F: five seconds of work mends it (no kit needed)
  syncPatches(sub);
  const near = !e.inSub && !sub.imploded ? patchNear() : -1;
  if (near >= 0 && holding && !e.inSub) {
    if (!g.repair || g.repair.i !== near) g.repair = { i: near, t: 0 };
    g.repair.t += dt;
    // wet welding (2.5.0): the arc at the hole, sparks, the crackle and hiss, and a stream of bubbles
    const q = patchWorld(sub, sub.patches[near]);
    g.welding = { x: q.x, y: q.y };
    if (Math.random() < dt * 14)
      // the arc's crackle
      audio.ready && audio.burst('highpass', 3000 + Math.random() * 4000, 0.8, 0.05 + Math.random() * 0.08, 0.05 + Math.random() * 0.05);
    if (Math.random() < dt * 2) audio.ready && audio.burst('bandpass', 1800, 0.6, 0.5, 0.03); // the hiss of boiling water
    if (Math.random() < dt * 3) audio.ready && audio.thud && audio.thud(0.04); // the rod against steel
    for (let i = 0; i < 2; i++)
      if (Math.random() < dt * 20)
        g.bubbles.push({
          x: q.x + (Math.random() - 0.5) * 0.3,
          y: q.y + (Math.random() - 0.5) * 0.2,
          r: 0.02 + Math.random() * 0.06,
          w: Math.random() * 6,
          t: 0
        });
    if (g.repair.t >= REPAIR_TIME) {
      sub.patches.splice(near, 1);
      sub.hull = sub.patches.length ? Math.min(1, sub.hull + PATCH_SHARE) : 1;
      g.repair = null;
      g.welding = null;
      g.patchCount = sub.patches.length;
      hud.toast(sub.patches.length ? `Hole mended: ${sub.patches.length} left` : 'The sub is repaired');
      audio.ready && audio.click();
      audio.ready && audio.bubbles && audio.bubbles(6, 0.04);
    }
  } else {
    g.repair = null;
    g.welding = null;
  }
}
// each 30 % of lost hull shows as one hole, somewhere along her side, three at most (2.5.0: was 15 %, six)
// (sub-local units, 100 = her length)
const PATCH_SHARE = 0.3,
  REPAIR_TIME = 3; // (4.5.0) three seconds a hole
function syncPatches(sub) {
  if (!sub.patches) sub.patches = [];
  const n = sub.imploded ? 0 : Math.min(3, Math.max(0, Math.ceil((1 - sub.hull) / PATCH_SHARE - 0.02)));
  if (n > (g.patchCount || 0) && !sub.imploded) {
    if (!g.repairHinted) {
      g.repairHinted = true;
      hud.hint("Swim to a hole in the sub's hull and tap it to mend it");
    }
  }
  g.patchCount = n;
  while (sub.patches.length > n) sub.patches.pop();
  for (let tries = 0; sub.patches.length < n && tries < 40; tries++) {
    const u = -44 + Math.random() * 88,
      v = -18 + Math.random() * 16;
    if (sub.patches.some((q) => Math.abs(q.u - u) < 12)) continue;
    sub.patches.push({ u, v, seed: Math.random() * 1000, r: 3 + Math.random() * 2 });
  }
}
function patchWorld(sub, q) {
  const k = 0.09,
    c = Math.cos(sub.yaw || 0),
    f = (c >= 0 ? 1 : -1) * Math.max(0.14, Math.abs(c));
  return { x: sub.x + f * q.u * k, y: sub.y + q.v * k };
} // (as the renderer draws her: mirrored and squashed by her turn)
function patchNear() {
  const sub = g.sub,
    e = g.earl;
  if (!sub.patches || !sub.patches.length || dist(e.x, e.y, sub.x, sub.y) > 7) return -1;
  let best = -1,
    bd = 2;
  sub.patches.forEach((q, i) => {
    const w = patchWorld(sub, q),
      d = dist(e.x, e.y, w.x, w.y);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  return best;
}

// crush depth. No hull fails at an exact number: each dive the sub has its own hidden crush depth,
// on average about 1.62x its rating (about 470 m for a 300 m sub), rarely above 1.33x (400 m) or
// past 1.8x (540 m). Within about a quarter of its rating of that depth the chance of failing rises
// exponentially, so creeping deeper is a gamble that worsens fast. When it goes, it goes: one loud
// crack, half a second, and it is over.
const FAIL_WINDOW = 0.5;
function crushDepth(dt) {
  const sub = g.sub,
    r = sub.y / sub.rated;
  // (4.5.0) a hull at 0 %: ten seconds, unsaid, then she goes (a mended hole in time stops it)
  if (!sub.imploded && !sub.docked && sub.hull <= 0.001) {
    sub.breachT = (sub.breachT || 0) + dt;
    if (sub.breachT >= 10) {
      g.implodeNow = true;
      sub.breachT = 0;
    }
  } else sub.breachT = 0;
  if (sub.failing != null) {
    sub.failing += dt;
    g.fx.shake = Math.max(g.fx.shake, 1 + sub.failing * 3);
    if (sub.failing > FAIL_WINDOW) g.implodeNow = true;
    return;
  }
  // a new hidden crush depth each dive (drawn whenever she is at the surface)
  if (sub.crushR == null || sub.y < 2.2 || sub.crushFor !== sub.rated) {
    sub.crushR = rollCrush(sub.rated);
    sub.crushFor = sub.rated;
  }
  const c = sub.crushR,
    win = (crushMean(sub.rated) - 1) * 0.4,
    k = 0.25 / win; // the risk window: narrower on deeper hulls
  // half a chance a second right at it, rising exponentially as she nears it; sure past it
  if (r > c - win && (r >= c + (0.03 * win) / 0.25 || Math.random() < dt * 0.5 * Math.exp((r - c) * 30 * k))) {
    sub.failing = 0;
    g.fx.shake = Math.max(g.fx.shake, 1.4);
    audio.ready && audio.creak(1.3);
  }
}

// (5.16.0) the legendary powers that trigger, and when each can trigger again (real time, ms)
const POWER_CD = { secondwind: 2 * 3600, rebirth: 6 * 3600 };
// (6.0.0) one timer for every net power that triggers: when one fires, the timer starts at that power's own cooldown;
// switching nets never resets it (another triggering net picks up the time left, whatever its own cooldown), and on a
// net whose power is always on it keeps counting, hidden, for when he switches back
const powerReady = (k) => {
  void k;
  return !(profile && profile.netPowerAt > Date.now());
};
const spendPower = (k) => {
  profile.netPowerAt = Date.now() + POWER_CD[k] * 1000;
  profile.netPowerFor = POWER_CD[k];
  saveProfile(profile);
};
// (5.16.0) Rebirth (Jonah's Seine): any death, an even chance the sea gives him back: air full, lifted to his suit's safe
// depth, the thing gone (back later along its route), the mark lifted; out of a lost sub, floating where she was. Then
// three seconds in which nothing can kill him
// (6.0.0) Rebirth: the screen goes black, then his eyes open (hud.wakeFx). He is given back where the rules put him, air
// full, at his suit's safe depth, the thing gone and coming back along its route; and the sub is put right beside him,
// whole (an imploded one too, its chambers empty), so what killed him does not kill him again at once. After being
// eaten, and only then, he says one line to himself (render.js): the only time in the game he speaks
function rebirth(kind) {
  const e = g.earl,
    ent = g.entity,
    sub = g.sub;
  clearFx();
  spendPower('rebirth');
  if (kind === 'implode' || e.inSub) {
    e.inSub = false;
    e.x = sub.x;
    e.y = sub.y;
  }
  e.o2 = e.o2Max;
  g.noAir = 0;
  g.injury = 0;
  if (g.health) {
    g.health.hp = g.health.max;
    g.health.bleedT = 0;
    g.health.stunT = 0;
  }
  g.kill = null;
  e.vx = e.vy = 0;
  const safe = (e.pressStart || 300) - 5;
  if (e.y > safe) e.y = Math.max(2, safe);
  if (sub.imploded || kind === 'implode') {
    sub.imploded = false;
    g.imploded = false;
    sub.failing = null;
    sub.hull = 1;
    g.subTank = [];
  }
  sub.docked = false;
  sub.vx = sub.vy = 0;
  sub.o2 = sub.o2Max;
  sub.x = clamp(e.x + 9, SEA_X0 + 6, 4960);
  /* (6.0.1) a little off to his right, so the open water on his left is free for his words */ sub.y = Math.max(
    2,
    Math.min(e.y, g.world.floorAt(sub.x) - 3)
  );
  if (ent) {
    ent.faceLock = null;
    ent.marked = false;
    ent.hunt = null;
    ent.ap = null;
    ent.slip = null;
    ent.sleepT = 90;
    ent.x = SEA_X0 + 20 + Math.random() * (4930 - SEA_X0);
    ent.y = ent.band(g)[0] + Math.random() * 400;
  }
  g.rebirthT = 7;
  g.wake = { t: 0, eaten: kind === 'devoured' };
  ui.closeAll && ui.closeAll();
  audio.ready && audio.drop && audio.drop();
}
// (6.5.9) the revive offer. Only when the haul he would lose is worth something to him: more than 15 % of his cash, at
// least $200, never more than $100,000 asked. (6.6.1) One revive a dive, no more: the first a diver ever takes is an ad,
// every one after it (in later dives) $0.99. Rebirth, when it does not
// save him, still leaves the offer. A revive gives him back where he was with what he carried and 30 % of his air; the
// thing draws off for about 20 s but he stays marked. Never in the tutorial, never on quitting
const haulValue = () => [...g.bag, ...g.subTank].reduce((a, s) => a + specimenValue(s), 0);
export const REVIVE_PEARLS = 100; // (7.3.9, owner) the least a revive costs
// (7.6.2, owner) a revive costs by what is at stake: the least when the haul is a fifth of his cash or less, rising
// evenly to the most when it is worth all his cash or more. (8.11.0, owner) 50 to 150 pearls (were 100 to 500)
export const revivePrice = (haul, cash) => {
  const r = cash > 0 ? haul / cash : 9;
  return Math.round(clamp(50 + ((r - 0.2) / 0.8) * 100, 50, 150));
};
const reviveNeed = (cash) => Math.min(100000, Math.max(200, cash * 0.15));
function reviveOfferFor(kind, cause) {
  if (kind === 'quit' || !profile || profile.tut === 'on' || g.reviveAsked) return null;
  const v = haulValue();
  if (v < reviveNeed(profile.cash || 0)) return null;
  if (g.revived) return null;
  const how = 'pearls'; // (7.3.9, owner) a revive costs pearls (REVIVE_PEARLS), not an ad or $0.99
  // what he would lose, kind by kind: the picture, how many, what they are worth
  const by = new Map();
  for (const s of [...g.bag, ...g.subTank]) {
    const k = s.id,
      r = by.get(k) || { sp: SPECIES_BY_ID[k], n: 0, value: 0 };
    r.n++;
    r.value += specimenValue(s);
    by.set(k, r);
  }
  const e = g.earl,
    depth = Math.round(Math.max(e.y, e.inSub ? g.sub.y : 0));
  return {
    value: v,
    pearls: revivePrice(v, profile.cash || 0),
    n: g.bag.length + g.subTank.length,
    list: [...by.values()].filter((r) => r.sp).sort((a, b) => b.value - a.value),
    how,
    cause: /\d m\b/.test(cause) ? cause : `${cause} at ${depth} m`
  };
}
// (7.6.29, owner) coming back (Rebirth, a revive): nothing of the moment before hangs on in front of him
function clearFx() {
  g.blood = [];
  g.inkPuffs = null;
  g.bursts = [];
  g.dashFx = null;
  g.snatchFx = null;
  g.castNet = null;
  g.siphon = null;
  g.siphonAim = null;
  g.dashAim = null;
  g.castAim = null;
  renderer.wake && renderer.wake.reset();
}
function revive(kind) {
  const e = g.earl,
    ent = g.entity,
    sub = g.sub;
  clearFx();
  if (kind === 'implode' || e.inSub) {
    e.inSub = false;
    e.x = sub.x;
    e.y = sub.y;
  }
  e.o2 = e.o2Max * 0.3;
  g.noAir = 0;
  g.injury = 0;
  if (g.health) {
    g.health.hp = g.health.max * 0.5;
    g.health.bleedT = 0;
    g.health.stunT = 0;
  }
  g.kill = null;
  e.vx = e.vy = 0;
  const safe = (e.pressStart || 300) - 5;
  if (e.y > safe) e.y = Math.max(2, safe); // not straight back under the pressure that killed him
  if (sub.imploded || kind === 'implode') {
    sub.imploded = false;
    g.imploded = false;
    sub.failing = null;
    sub.hull = 1;
    sub.docked = false;
    sub.x = clamp(e.x + 9, SEA_X0 + 6, 4960);
    sub.y = Math.max(2, Math.min(e.y, g.world.floorAt(sub.x) - 3));
  }
  if (ent) {
    ent.faceLock = null;
    ent.placeFar(e, 1000);
    if (ent.goAway) ent.goAway(e.x, e.y, ent.band(g)[0], 30);
    // (7.7.2, owner) it is gone from beside him: 1,000 m off and below (7.35.0: off the 500 m radar; the escape no shorter), and it keeps off a while;
    // the mark stays
  }
  g.rebirthT = 3;
  g.wake = { t: 0, eaten: false, plain: true };
  ui.closeAll && ui.closeAll();
  audio.ready && audio.drop && audio.drop();
}
// (9.3.1) what the weather wants now (0 fair, ~0.45 overcast, 1 storm): see the update's weather note
const STORM_STEPS = { o_ohno: 1, o_ambush: 1, o_cage: 1, o_buoy: 1, o_radio: 0.4 };
function die(cause, kind = 'normal', declined = false) {
  if (g.mode !== 'play' || g.noDeath) return;
  if (g.fightGuard && kind !== 'story' && kind !== 'quit') {
    g.fightGuard(cause);
    return;
  } /* (8.5.0, owner) inside one of the story's squid fights a death is the scene's to deal with (origins.js fight): never billed, never a card of its own */
  if (kind !== 'story' && kind !== 'quit' && profile && profile.story && profile.story.inCage > 0) {
    profile.story.inCage = 0;
    profile.story.caged = true;
    cause = 'Eaten';
    kind = 'story';
    declined = true;
  } /* (8.3.2) in Kade's cage the thing taking him IS the story's end: it was billed as an ordinary death (hospital, lost things, a revive offer) when it came before the script's nine seconds */
  g.storyDied = true;
  if (profile && profile.story) profile.story.stepDeaths = (profile.story.stepDeaths || 0) + 1; // (8.2.0) Victor Kade asks how many times
  if ((g.rebirthT || 0) > 0 && kind !== 'quit') return; // (5.16.0) the grace after a Rebirth
  if (
    kind !== 'quit' &&
    kind !== 'story' &&
    !g.storyScene /* (8.3.3, owner) Rebirth never undoes what the story does to him, nor fires inside one of its set pieces (origins.js sets g.storyScene) */ &&
    g.earl.legends &&
    g.earl.legends.has('rebirth') &&
    powerReady('rebirth') &&
    Math.random() < 0.5
  ) {
    rebirth(kind);
    return;
  }
  if (!declined) {
    const o = reviveOfferFor(kind, cause);
    if (o) {
      g.reviveAsked = true;
      g.paused = true;
      ui.reviveOffer(o, async (how) => {
        let ok = false;
        if (how === 'pearls' && (profile.pearls || 0) >= o.pearls) {
          profile.pearls -= o.pearls;
          saveProfile(profile);
          ok = true;
        }
        if (ok) g.revived = true; // (6.6.1) this dive's one revive
        g.paused = false;
        g.reviveAsked = false;
        if (ok) revive(kind);
        else die(cause, kind, true);
      });
      return;
    }
  }
  if (profile) profile.resume = null; // (4.12.6) a death ends the dive: the next one starts at the boat
  g.mode = 'dying';
  g.deathT = 0;
  g.deathCause = cause;
  g.deathKind = kind;
  ui.closeAll();
  // what death costs: everything unsold, a hospital bill, and (if it took him) what he carried for it
  const lost = Object.entries(g.inv)
    .filter(([k, n]) => n > 0 && GOODS[k])
    .map(([k, n]) => `${n} ${GOODS[k].name.toLowerCase()}`);
  const nSpec = g.bag.length + g.subTank.length;
  if (nSpec) lost.unshift(`${nSpec} live specimen${nSpec > 1 ? 's' : ''}`);
  /* (6.0.0) the sub is never lost: it comes back to the Margaret, docked, whole, its chambers empty */
  if (g.tags.length) lost.push(`data from ${g.tags.length} tag${g.tags.length > 1 ? 's' : ''}`);
  if (g.photos.length) lost.push(`${g.photos.length} photograph${g.photos.length > 1 ? 's' : ''}`);
  g.tags = [];
  g.photos = [];
  const inTraps = lostTraps(g);
  if (inTraps) lost.push(`${inTraps} animal${inTraps > 1 ? 's' : ''} in the traps`);
  g.bag = [];
  g.subTank = [];
  const taken = kind === 'devoured';
  if (taken) {
    const n = g.items.necklace;
    if (n) lost.push(`${n} glow stick${n > 1 ? 's' : ''}`);
    g.items.necklace = 0;
  }
  const bill =
    kind === 'quit' || kind === 'story' /* (8.2.2) what the story does to him is not billed */
      ? 0
      : Math.min(hospitalCap(profile), Math.round(profile.cash * HOSPITAL_SHARE * 100) / 100); // capped: late in the game 10 % would be ruinous
  g.inv = {};
  syncProfile();
  profile.subLost = false;
  profile.hull = 1; // (6.0.0) the sub is back in her cradle, hull mended
  profile.cash = Math.round((profile.cash - bill) * 100) / 100;
  profile.deaths = (profile.deaths || 0) + (kind === 'quit' ? 0 : 1);
  saveProfile(profile);
  g.deathBill = bill;
  g.deathLost = lost;
  profile.best = Math.max(loadBest(), profile.deepest || 0);
  ui.saveRun(Object.assign(runLog(cause), { bill }));
}

// the floor's dangers: vent water hot enough to scald, the airless brine pool
function zoneHazards(dt) {
  const e = g.earl,
    sub = g.sub,
    W = g.world;
  let scald = false,
    cook = false;
  for (const v of W.vents) {
    const top = v.y - v.h;
    const inPlume = (x, y, w) => y < v.y + 0.5 && y > top - 16 && Math.abs(x - v.x) < w + Math.max(0, top - y) * 0.12;
    if (!e.inSub && inPlume(e.x, e.y, 1.6)) scald = true;
    if (!sub.imploded && inPlume(sub.x, sub.y, 4)) cook = true;
  }
  g.ventT = Math.max(0, (g.ventT || 0) - dt);
  if (scald && g.ventT <= 0) {
    g.ventT = 2;
    hurt(1, { name: 'hydrothermal vent' }, 'heat');
  }
  if (cook) {
    sub.hull = Math.max(0, sub.hull - dt * 0.015);
    g.cookT = (g.cookT || 0) - dt;
  }
  const B = W.brine;
  const inBrine = (x, y) => B && x > B.x0 && x < B.x1 && y > B.y - 0.2;
  // brine is far denser than seawater: the sub floats on it like a boat on a lake. (10.4.0, owner: "the brine pool should
  // be enterable with the sub") Held down against it for three seconds she breaks through. Inside she is slow (half
  // her pace), her lamps reach a third as far (g.brineK, render.js) and the brine eats her hull, 1 % every 4 s; she
  // leaves by rising out of it. On its floor at the middle lies a strongbox the brine has kept, once in a diver's life.
  {
    const over = !sub.imploded && sub.x > B.x0 - 3 && sub.x < B.x1 + 3,
      top = B.y - 1.4;
    if (!over) {
      g.brineIn = false;
      g.brinePush = 0;
    } else if (!g.brineIn) {
      if (sub.y > top) {
        const push = e.inSub && (sub.wantY || 0) > 0.45;
        g.brinePush = push ? (g.brinePush || 0) + dt : Math.max(0, (g.brinePush || 0) - dt * 2);
        if (g.brinePush >= 3) {
          g.brineIn = true;
          g.brinePush = 0;
          g.shake = Math.max(g.shake || 0, 0.25);
        } else {
          sub.y = top + Math.min(0.5, (g.brinePush || 0) * 0.17);
          sub.vy = Math.min(0, sub.vy);
          if (e.inSub) e.y = sub.y;
        }
      } else g.brinePush = Math.max(0, (g.brinePush || 0) - dt * 2);
    } else {
      if (sub.y < top - 0.3) g.brineIn = false;
      else {
        sub.x -= sub.vx * dt * 0.5;
        sub.y -= sub.vy * dt * 0.5;
        /* half her pace */ sub.hull = Math.max(0, sub.hull - dt * 0.0025);
        if (e.inSub) {
          e.x = sub.x;
          e.y = sub.y;
        }
        const bxm = (B.x0 + B.x1) / 2,
          P0 = profile;
        if (e.inSub && P0 && !P0.brineBox && Math.hypot(sub.x - bxm, sub.y - (W.floorAt(bxm) - 2.4)) < 5.5) {
          if (lockerFree(P0) <= 0) {
            if (!g.brineFullT || g.time - g.brineFullT > 20) {
              g.brineFullT = g.time;
              noRoom();
            }
          } else {
            P0.brineBox = Date.now();
            giveItem(P0, 'chest_strongbox');
            saveProfile(P0);
            ui.showGains([{ kind: 'item', id: 'chest_strongbox', how: 'Brine pool' }]);
          }
        }
      }
    }
    g.brineK = Math.max(0, Math.min(1, (g.brineK || 0) + (g.brineIn && sub.y > top ? dt / 1.2 : -dt / 0.8)));
  }
  if (!e.inSub && inBrine(e.x, e.y)) {
    if (!g.brineT) hud.toast('Brine pool: get out!', 'warn'); // (3.0.0) back
    g.brineT = (g.brineT || 0) + dt;
    g.fx.redFlash = Math.max(g.fx.redFlash || 0, 0.3);
    if (g.brineT > 3) die(`Drowned in the brine pool at ${Math.round(e.y)} m`);
  } else g.brineT = 0;
}

function causeText(kind) {
  const d = Math.round(g.earl.y);
  switch (kind) {
    case 'entity':
      return ''; // (8.3.3, owner) the thing's kill is not named at all: only what was lost is said
    case 'o2':
      return g.imploded
        ? `The submersible imploded at ${Math.round(g.implodeDepth)} m`
        : `Drowned at ${d} m`; /* (8.3.3, owner) short, and pressure or not makes no difference to the words */
    case 'sub-o2':
      return `Drowned in the submersible at ${d} m`;
    default:
      return kind;
  }
}

// ---------------- (5.9.0) abilities ----------------
// (7.6.3, owner) the surface: aboard, in the cabin, or anywhere at 0 m in the water (or the sub there)
function atSurface() {
  const e = g && g.earl;
  if (!e) return false;
  return !!(g.aboard || (ui.cabinOpen && ui.cabinOpen()) || (e.inSub ? g.sub.docked || g.sub.y <= 3.6 : e.y <= 0.8));
}
// (7.4.15, owner) every mythical, as it fires: 10 s of at least Flare+ light, at least Sprint+ speed and air coming back
// (+5 % a second up to +50 %, none lost meanwhile); a burst of embers off him. Whalesong: its deep call, and light
// washing over the screen
// (8.2.0, owner) Origins: the main quest's people and moments (js/story.js the steps and lines, js/origins.js the places,
// the other divers and each step's event; docs/ORIGINS_SCRIPT.md). storyAt(who) is called when the diver comes to a
// person: it plays what they have for him (a job to take, or a job to hand back) and says whether it played anything.
const PORTRAIT = {
  sid: 'hunter',
  ansel: 'student',
  margaret: 'margaret',
  kade: 'kade',
  ellis: 'ellis',
  june: 'june',
  finn: 'tomas',
  pryce: 'pryce',
  listener: 'keeper',
  ossie: 'ossie',
  crab: 'crab',
  parker: 'parker' /* (8.9.0) */
}; /* (8.9.2) ellis_b, june_b and pryce_b are copies of the first face until the owner's pictures come (docs/CAST_PROMPTS.md) */ /* (8.3.1) the rougher cast (tools/finish_people.py); Ossie and the crab have theirs now */
// (10.2.2) the cast's faces are fetched ahead, a few seconds into the game, so a speaker's plate never waits on a picture
if (typeof Image !== 'undefined')
  setTimeout(() => {
    for (const n of new Set(Object.values(PORTRAIT)))
      for (const sfx of ['', '_b']) {
        if (sfx && !['margaret', 'kade', 'ellis', 'june', 'tomas', 'pryce', 'parker'].includes(n)) continue;
        const im = new Image();
        im.src = `assets/people/${n}${sfx}.png`;
        (window.__faces || (window.__faces = [])).push(im);
      }
  }, 5000);
const PHONE_Q = 0.85;
// (9.12.0, owner: a woman diver was called "he") {he} {him} {his} and their capitals take the creator's choice
const PRON = { m: { he: 'he', him: 'him', his: 'his' }, f: { he: 'she', him: 'her', his: 'her' } };
const withPron = (t) => {
  const P = PRON[(profile && profile.look && profile.look.sex) === 'f' ? 'f' : 'm'];
  return t.replace(/\{(he|him|his|He|Him|His)\}/g, (_, w) => {
    const v = P[w.toLowerCase()];
    return w[0] === w[0].toUpperCase() ? v[0].toUpperCase() + v.slice(1) : v;
  });
};
const withName = (t0) => {
  const t = withPron(t0);
  const n = (profile && profile.name) || '';
  return n
    ? t.replace(/\[name\]/g, n)
    : t
        .replace(/\[name\]\. /g, '')
        .replace(/, \[name\]([,.?])/g, '$1')
        .replace(/\[name\]\? /g, '')
        .replace(/\[name\], /g, '')
        .replace(/\[name\]/g, 'diver')
        .replace(/(^|[.!?]\s+)diver/g, (m0, a) => a + 'Diver');
};
const ORIG = {
  talk: (b, done) => converse(b, done),
  say: (t, at) => say(withName(t), at),
  die: (c) => die(c, 'story', true),
  save: () => saveProfile(profile),
  confirm: (a, b, c) => ui.confirm(a, b, c, null, () => {}),
  found: (o) => ui.found(o),
  cash: (n) => {
    const P = profile;
    P.cash = Math.round(((P.cash || 0) + n) * 100) / 100;
    P.lifetime = Math.round(((P.lifetime || 0) + n) * 100) / 100;
    hud.toast(`+${money(n)}`, 'big');
  },
  gain: (what, done) => {
    if (what === 'stone') ui.found({ paint: 'stone', cap: 'The hearstone', done });
    else done && done();
  } /* (8.6.1) the stone is held up as itself, as the note was; '???' was a toast */,
  // (8.6.0) the dark between the surface and the cage: the screen goes to black over a second, what happens happens in the dark, and it comes back
  // slowly
  fade: (cb) => {
    let el = document.getElementById('storyfade');
    if (!el) {
      el = document.createElement('div');
      el.id = 'storyfade';
      el.style.cssText = 'position:fixed;inset:0;background:#020405;opacity:0;pointer-events:none;z-index:60;transition:opacity 1.1s ease';
      document.body.appendChild(el);
    }
    g.fading = true;
    el.style.transition = 'opacity 1.1s ease';
    el.style.opacity = '1';
    setTimeout(() => {
      try {
        cb && cb();
      } finally {
        setTimeout(() => {
          el.style.transition = 'opacity 2.2s ease';
          el.style.opacity = '0';
          if (g) g.fading = false;
        }, 1400);
      }
    }, 1250);
  },
  noise: () => {
    if (audio.ready) {
      audio.thud && audio.thud(0.9);
      setTimeout(() => audio.ready && audio.thud && audio.thud(0.5), 520);
    }
  },
  part2: () =>
    setTimeout(() => ui.confirm('Origins', 'Part 1 ends here. The Hunt for Kade arrives in a future update.', 'Go on', null, () => {}), 1200)
};
// (7.6.7, owner) every skill opens with a burst: a lens of light rolling out from him, bending the water as it passes, by
// tier (rare a few metres, exotic with a second wave, legendary across the screen, mythical pulled in first and then the
// brightest light in the game, rippling across the radar). A Heart also throws the thing 200 m further off when it is on
// the radar but not closer than 100 m (red water or not); the mark stays. Never Bloodmoon, which calls it
const BURST = {
  rare: { reach: 5, dur: 1.0, mag: 0.08 },
  exotic: { reach: 11, dur: 1.4, mag: 0.11, second: true },
  /* (10.27.0, owner: the top releases were "a bit too quick and flashy", and a Mythical's "3 light ray bubbles that expand...
     cluttered and unnecessary") one wave each, and slow: 2.8 s and 3.6 s to cross (they were 2.0 and 2.6, with a second wave) */
  legendary: { reach: 0, dur: 2.8, mag: 0.14 },
  mythical: { reach: 0, dur: 3.6, mag: 0.19, pull: 0.5 }
};
// (7.6.8, owner) Siphon: the way tapped, its full length (stopped short of rock or the seabed); he greys and fades,
// the squid of the tier fades in, jets mantle first with ink spilling behind and the water ahead lit, then fades back
// into him at the far end. Nothing bites him meanwhile, and a hunter on his trail breaks off, lost in the ink
const SIPH = { fo: 0.24, fi: 0.32 };

// ---------------- update ----------------
// (6.8.0) two quiet signs that the sea is bigger than the diver, never during the tutorial and only from a diver's third
// dive on: the radar ghost (once a dive at most, below 100 m: a large contact at the radar's edge for half a second as the
// sweep passes it, then nothing there) and the far-off sound (below 60 m, now and then: one long low note from no
// direction in particular). Neither does anything; the thing itself is not involved.
function omens(dt) {
  const P = profile,
    e = g.earl;
  if (!P || P.tut === 'on' || (P.runs || 0) < 3 || g.mode !== 'play' || g.kill) return;
  const d = e.inSub ? g.sub.y : e.y,
    ent = g.entity,
    near = ent && ent.dist < 260;
  if (!g.ghostDone && d > 100 && !near && !g.radarGhost) {
    g.ghostIn = (g.ghostIn ?? 60 + Math.random() * 240) - dt; // somewhere between one and five minutes below 100 m
    if (g.ghostIn <= 0) {
      if (Math.random() < 0.5) g.radarGhost = { a: Math.random() * Math.PI * 2 };
      g.ghostDone = true;
    } // and only every other dive
  }
  if (d > 60 && !near) {
    g.farIn = (g.farIn ?? 40 + Math.random() * 100) - dt;
    if (g.farIn <= 0) {
      g.farIn = 150 + Math.random() * 250;
      audio.ready && audio.farCall && audio.farCall(Math.min(1, 0.55 + d / 2000));
    }
  }
}
function updateDebris(dt) {
  for (const d of g.debris) {
    d.vx *= Math.exp(-dt * 1.8);
    d.vy = d.vy * Math.exp(-dt * 1.8) + 1.2 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.rot += d.vr * dt;
    const fl = g.world.floorAt(d.x);
    if (d.y > fl - d.size * 0.3) {
      d.y = fl - d.size * 0.3;
      d.vx = 0;
      d.vy = 0;
      d.vr = 0;
    }
  }
}

function updateBubbles(dt) {
  // (5.7.0) sprinting: a stream of bubbles kicked off his fins, behind him
  {
    const e = g.earl;
    if (g.mode === 'play' && e && e.sprint && !e.inSub && !g.aboard && e.y > 0.6 && e.speedNow > 0.8) {
      g.wakeT = (g.wakeT || 0) - dt;
      if (g.wakeT <= 0) {
        g.wakeT = 0.045;
        const a = e.angle || 0,
          bx = e.x - Math.cos(a) * 0.95,
          by = e.y - Math.sin(a) * 0.95;
        for (let i = 0; i < 2; i++)
          g.bubbles.push({
            x: bx + (Math.random() - 0.5) * 0.3,
            y: by + (Math.random() - 0.5) * 0.3,
            r: 0.02 + Math.random() * 0.045,
            w: Math.random() * 6,
            t: 0
          });
      }
    }
  }
  for (let i = g.bubbles.length - 1; i >= 0; i--) {
    const b = g.bubbles[i];
    b.t += dt;
    if (b.t < 0) continue;
    {
      const k = b.y > 43000 ? waterRes(b.x, b.y).k : 1;
      b.y -= ((0.7 + b.r * 12) * dt) / k;
      b.x += (Math.sin(b.t * 8 + b.w) * 0.25 * dt) / k;
    } // (7.9.0) slower through slush
    // bubbles burst at the actual wave surface
    const sy = g.surfY ? g.surfY(b.x) : 0;
    if (b.y < sy + 0.1 || b.t > 25) g.bubbles.splice(i, 1);
  }
  if (g.bubbles.length > 160) {
    for (let i = 0, n = g.bubbles.length - 160; i < n; i++) g.bubbles[i].gone = (g.bubbles[i].gone || 0) + dt * 5;
    while (g.bubbles.length > 160 && (g.bubbles[0].gone || 0) >= 1) g.bubbles.shift();
  } /* (4.5.0) fewer at once; (10.7.1, the sweep) the oldest shrink away over a fifth of a second: they were struck out in mid-water */
}

// ---------------- loop ----------------
let last = performance.now();
let hudFilterKey = '',
  wakeBlur = '',
  filterKey = '';
let frameEma = 1 / 60,
  qualityT = 0,
  hudDt = 0;
function adaptQuality(realDt) {
  frameEma = lerp(frameEma, realDt, 0.05);
  hud.fps = 1 / Math.max(1e-3, frameEma);
  hud.quality = renderer.quality;
  hud.lite = renderer.lite;
  hud.lightMode = renderer.lightMode; /* (9.14.0) */
  qualityT += realDt;
  // (5.3.2) a phone keeps one resolution for good: switching resizes every canvas and rebuilds what was drawn at the
  // old size, which costs more than it saves (and made the boat's stains flicker). Lite mode stays on
  if (renderer.phone) {
    const PQ = PHONE_Q;
    if (renderer.quality !== PQ) {
      renderer.quality = PQ;
      renderer.resize();
    }
    return;
  }
  if (qualityT < 1) return;
  const q = renderer.quality ?? 1;
  // the floor is set by the real screen: never below ~90 % of a screen pixel (75 % on plain screens), so
  // the picture never turns soft or pixelated; on sharp (high-DPI) screens that leaves room to drop further
  // (5.3.2) a phone may soften further
  const floor = SETTINGS.fast || renderer.phone ? 0.55 : Math.min(0.75, 0.9 / Math.min(window.devicePixelRatio || 1, 1.25));
  if (SETTINGS.fast && !renderer.lite) renderer.lite = true; // Fast graphics: the extras stay off
  if (frameEma > 1 / 45 && q > floor) {
    renderer.quality = Math.max(floor, q - 0.05);
    qualityT = 0;
  }
  // still slow at the floor: lite mode drops the costliest extras (the rim light on animals, the water
  // textures, the specks in the beams) instead of sharpness; they come back as soon as there is room
  else if (frameEma > 1 / 45 && !renderer.lite) {
    renderer.lite = true;
    qualityT = 0;
  }
  // lite mode comes on first when frames are well under 40 a second, before any sharpness goes
  if (frameEma > 1 / 38 && !renderer.lite) {
    renderer.lite = true;
    qualityT = 0;
  } else if (frameEma < 1 / 57 && renderer.lite && qualityT > 4 && !SETTINGS.fast && !renderer.phone) {
    renderer.lite = false;
    qualityT = 0;
  } else if (frameEma < 1 / 57 && q < 1 && qualityT > 3) {
    renderer.quality = Math.min(1, q + 0.05);
    qualityT = 0;
  } else if (qualityT > 3) qualityT = 1;
}
const smooth01 = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
// (5.4) a phone's frame budget: never more than 60 frames a second (a 90 or 120 Hz screen otherwise doubles the work and
// the heat), 30 with "Smoother on slow devices" on and on the title; the sea behind a panel or the pause menu is redrawn
// ten times a second (the game itself keeps its pace)
// (5.4) and on its own: a phone whose frames take longer than ~14 ms of work goes to an even 30 (steadier than a
// juddering 40-50, and cooler); back to 60 once the work has stayed under 9 ms for 8 s
let workEma = 8,
  slow30 = false,
  quickT = 0,
  overT = 0;
// (5.6.7) on a phone the journal, the quests and the chart are one book: tabs along its top move between them
function bookTabs() {
  const open = {
    journal: !document.getElementById('journal').hidden,
    quests: !document.getElementById('quests').hidden,
    chart: !!(ui.chart && ui.chart.isOpen && ui.chart.isOpen())
  };
  const show = open.journal || open.quests || open.chart;
  let el = document.getElementById('booktabs');
  if (!el) {
    if (!show) return;
    el = document.createElement('div');
    el.id = 'booktabs';
    el.hidden = true;
    el.innerHTML = '<button data-t="journal">Journal</button><button data-t="quests">Quests</button><button data-t="chart">Chart</button>';
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const t = b.dataset.t;
      ui.closeAll();
      if (t === 'journal') ui.toggleJournal(true);
      else if (t === 'quests') ui.toggleQuests(true);
      else ui.chart.toggle(true);
      audio.ready && audio.journalPage && audio.journalPage();
    });
    document.body.appendChild(el);
    /* (7.4.26, owner) the tabs tuck under the book's edge, so a full-screen page (the Quests, the Chart) lay over them and a
       tap on a tab fell on that page's backdrop, which closed the book. A tap inside a tab's own outline is the tab's. */
    document.addEventListener(
      'click',
      (ev) => {
        if (el.hidden || el.contains(ev.target)) return;
        const b = [...el.children].find((q) => {
          const r = q.getBoundingClientRect();
          return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        });
        if (!b) return;
        ev.stopPropagation();
        ev.preventDefault();
        b.click();
      },
      true
    );
  }
  el.hidden = !show;
  // (5.9.2) Quests and the Chart open as pages in the same book: a shell (its cover and two blank pages) behind them
  {
    let sh = document.getElementById('bookshell');
    const inBook = open.quests || open.chart;
    if (!sh && inBook) {
      sh = document.createElement('div');
      sh.id = 'bookshell';
      sh.innerHTML = '<div class="bs-page l"></div><div class="bs-page r"></div>';
      document.body.appendChild(sh);
    }
    if (sh) sh.hidden = !inBook;
    document.body.classList.toggle('bookmode', !!inBook);
  }
  if (show)
    for (const b of el.children) {
      const on = !!open[b.dataset.t];
      if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
    }
  // (5.9.6) the tabs hang off the book actually showing: their inner third tucked under its right edge, near its top
  if (show) {
    const bk = open.journal ? document.getElementById('journal') : document.getElementById('bookshell');
    const R = bk && bk.getBoundingClientRect();
    if (R && R.width) {
      const z = parseFloat(getComputedStyle(el).zoom) || 1,
        L = (R.right - 40) / z + 'px',
        T = (R.top + 30) / z + 'px';
      if (el.style.left !== L) el.style.setProperty('left', L, 'important');
      if (el.style.top !== T) el.style.setProperty('top', T, 'important');
    }
  }
}
// (5.10.1) time keeps running under every panel down there; so the danger reaches through them: a strip over the
// panel when the air is low or gone, or the thing is hunting close
// (5.10.11) the boxed danger strip over panels is gone (it doubled the HUD's own air warning and looked like a web badge)
function phoneCap(now) {
  return SETTINGS.fast || slow30
    ? 1000 / 30
    : 1000 / 60; /* (10.6.0, owner: "things moving not in FPS 60") the title ran at 30 always: its slow sink past the keel went in steps */
}
let lastWork = 0;
function noteWork(ms, dt) {
  lastWork = ms;
  if (g.warmUntil || g.mode !== 'play') return; // the loading card's heavy frames do not count
  workEma += (Math.min(ms, 50) - workEma) * 0.03;
  if (!slow30) {
    overT = workEma > 15.5 ? overT + dt : 0;
    if (overT > 4) {
      slow30 = true;
      quickT = 0;
    }
  } // slow for 4 s on end
  else {
    quickT = workEma < 12.5 ? quickT + dt : 0;
    if (quickT > 3) {
      slow30 = false;
      overT = 0;
    }
  } /* (10.6.0) it fell to 30 a second at 14 ms of work and came back only after 8 s under 9 ms: a phone doing 10-13 ms sat at 30 for good. It holds 60 until the work no longer fits a frame, and comes back as soon as it fits again */
  hud.slow30 = slow30;
}
function frame(now) {
  {
    const cap = phoneCap(now);
    if (cap && now - last < cap - 2) {
      requestAnimationFrame(frame);
      return;
    }
  }
  const workFrom = performance.now();
  const realDt = (now - last) / 1000;
  const dt = Math.min(0.05, realDt);
  last = now;
  moneyFx(profile, audio, hud, g.mode !== 'play'); /* (10.26.0) coins and pearls seen to move, and heard (js/moneyfx.js) */
  if (realDt < 0.25) adaptQuality(realDt);
  renderer.resize();
  hud.resize();
  // (4.9.0) the legendary moment: time slows to a third for a few seconds, easing in and back out (counted in real
  // time); legendK is how far into it the moment is, for the camera and the greyed edges
  levelMoment(); // (8.1.0) a new level waiting for its moment
  if (g && g.talkWho && !ui.storyTalkOpen()) g.talkWho = null;
  let ts = 1;
  if (g && g.legend && !g.paused) {
    const L = g.legend;
    L.rt = (L.rt || 0) + dt;
    const k = smooth01(L.rt / 0.9) * (1 - smooth01((L.rt - 3.6) / 1.6));
    g.legendK = k;
    ts = 1 - 0.67 * k;
  } else if (g && g.legendK) g.legendK = Math.max(0, g.legendK - dt / 1.2);
  if (g && g.homeFx) {
    g.homeFx.t += dt;
    if (g.homeFx.t > 1.6) g.homeFx = null;
  } // (7.4.0) the home arrival's moment
  if (g && (g.dashAim || g.siphonAim) && !g.paused) ts = Math.min(ts, 0.2); // (5.16.0) Dash waiting for a tap: the world slowed to a fifth
  const pf0 = performance.now();
  // (5.5) a question that must be answered (the tutorial's welcome) holds the world still
  if (!(ui.confirmOpen && ui.confirmOpen() && ui.confirmModal)) update(dt * ts);
  renderer.updateCamera(g, dt);
  // (3.0.27) the sea isn't drawn while a full-screen room covers it: it only cost frames (and slowed him there)
  const covered =
    !document.getElementById('cabin').hidden ||
    !document.getElementById('tankroom').hidden ||
    !document.getElementById('gallery').hidden ||
    innerHeight > innerWidth; // (5.4) a phone held upright: the turn-your-phone card covers it all
  // (6.5.0) only the pause menu holds the world still, so only there is the sea drawn sparingly: behind any other panel
  // the world goes on, and drawing it ten times a second made the fish, the radar and the water stutter
  // (6.5.6) and not there either: the pause menu and the refit room showed the sea at ten frames a second. Paused, the
  // world is still: it is drawn at the full rate while the camera settles (half a second), then simply held, as a
  // still picture costs nothing to show (and keeps the phone cool while a menu is up)
  if (g.paused && g.mode === 'play') g.pausedFor = (g.pausedFor || 0) + realDt;
  else g.pausedFor = 0;
  {
    const sz = innerWidth + 'x' + innerHeight;
    if (sz !== g.heldSize) {
      g.heldSize = sz;
      g.pausedFor = 0;
    }
  } // a turn or resize clears the canvas: drawn again
  const behind = g.pausedFor > 0.5 && !g.legend && !g.kill;
  const pf1 = performance.now();
  if (!covered && !behind) {
    const t0r = performance.now();
    renderer.render(g);
    renderer.lightTrialFeed(performance.now() - t0r, g.mode === 'play' && !g.paused);
  } // (9.14.0) the phone picks the faster light
  if (hud.showFps) {
    const P = hud.perf || (hud.perf = { upd: 0, draw: 0 });
    P.upd += (pf1 - pf0 - P.upd) * 0.1;
    P.draw += (performance.now() - pf1 - P.draw) * 0.1;
  } /* (7.24.0) with ?fps: where the frame's time goes */
  // spare time: prepare creature animation frames for what lies ahead (more while on the menu)
  if (g.warmUntil) {
    // behind the loading card: build the sprites on screen at full speed, then lift it
    const done = renderer.warmSprites(g, 60, true);
    ui.setLoading(0.6 + 0.4 * Math.min(1, (performance.now() - (g.warmFrom || 0)) / 1500), 'Charting the sea');
    // (5.5) on a phone the card stays until the game runs smoothly behind it: every animal about built, and a dozen
    // frames in a row drawn quickly (the first draws of the sea, the seabed and the boat are built and handed to the
    // phone's graphics chip here, not in the first minute of play); never more than 8 s
    g.warmFrames++;
    g.warmCalm = lastWork < 22 ? g.warmCalm + 1 : 0;
    const ready = done && g.warmFrames > 12 && g.warmCalm >= 12;
    if (ready || performance.now() > g.warmUntil) {
      g.warmUntil = 0;
      ui.setLoading(1, 'Charting the sea');
      setTimeout(() => ui.showLoading(false), 250);
    }
  } else if (renderer.phone) {
    if (!behind) renderer.warmSprites(g, realDt < 1 / 50 ? 3 : 1, true);
    // (5.4) a phone: only the animals about now (the look-ahead over every species near this depth outgrew its memory and kept rebuilding), none behind
    // a panel
  } else renderer.warmSprites(g, g.mode === 'menu' ? 8 : realDt < 1 / 50 ? 3 : 1);
  // (5.3) in lite mode the HUD (its text, its shadows) is drawn every second frame: it changes slowly, and a
  // phone's fill is better spent on the sea
  hudDt += dt;
  {
    const on = !!(g.mode === 'play' && !g.paused && !g.kill && !ui.anyOpen('cabin'));
    if (on !== touch.restOn) {
      touch.restOn = on;
      touch.rest(on);
    }
  }
  if (renderer.cam && renderer.cam.ppm) {
    // (5.6.1) where Earl (and the animal to observe) are on the HUD, for its tag and taps
    const cm = renderer.cam,
      k = hud.c.width / renderer.c.width,
      zc = renderer.zoomCss || 1,
      sx = (wx) => (((wx - cm.x) * cm.ppm - (cm.rx || 0)) * zc + renderer.c.width / 2) * k,
      sy = (wy) =>
        (((wy - cm.y) * cm.ppm - (cm.ry || 0)) * zc + renderer.c.height / 2) *
        k; /* (10.7.0, the sweep) the world's picture is slid by the fraction of a pixel its rounding left and enlarged through a zoom (render.js updateCamera): the HUD's marks over the world follow both, or they shake against the gliding sea */
    hud.earlScreen = { x: sx(g.earl.x), y: sy(g.earl.y) };
    {
      const A = g.aboard ? null : g.fAnchor;
      hud.fAnchorScreen = A ? { x: sx(A.x), y: sy(A.y), r: (A === g.fAnchor && g.fAnchor.x === g.sub.x ? 3.2 : 0.6) * cm.ppm * k } : null;
    }
    const ot = g.obsTarget,
      oc = ot && (ot.c || null);
    hud.obsScreen = ot
      ? {
          x: sx(oc ? oc.x : (ot.x ?? g.earl.x)),
          y: sy(oc ? oc.y : (ot.y ?? g.earl.y)),
          r: Math.max(((34 * hud.c.width) / innerWidth) * (window.__fingerK || 1), (ot.sp.len || 0.3) * cm.ppm * k)
        }
      : null;
  }
  {
    // (5.6.2) the quest group under the settings coin, its pictures the coins'
    // (5.6.8) the journal's coin (hud.journalAt, its centre; 5.6.9: in the column under the radar, above the bag); the goal's line under the money.
    // Placed by
    // where they really are on the page, so the zoom the stylesheet gives them does not throw them off
    const qh = document.getElementById('quests-hud'),
      qb = document.getElementById('quests-btn'),
      J = hud.journalAt;
    if (qh) {
      const vis = J ? '' : 'hidden';
      if (qh.style.visibility !== vis) qh.style.visibility = vis;
    } // (5.15.7) folded away with the menu
    if (qb && J && J.r && Math.abs((qb.__r || 0) - J.r) > 0.5) {
      qb.__r = J.r;
      const im = qb.querySelector('img'),
        z = parseFloat(getComputedStyle(qh).zoom) || 1,
        sz = ((2 * J.r) / 0.8 / z).toFixed(1) + 'px';
      if (im) {
        im.style.setProperty('width', sz, 'important');
        im.style.setProperty('height', sz, 'important');
      }
    } // (5.6.9) the size of the column's coins
    // (5.15.6) the journal's red "!" sits on the coin's rim at its top right, touching it, as a phone game's badge does
    {
      const dot = qb && qb.querySelector('i'),
        im = qb && qb.querySelector('img');
      if (dot && im && im.offsetWidth && dot.__w !== im.offsetWidth) {
        dot.__w = im.offsetWidth;
        const ri = im.getBoundingClientRect(),
          rb2 = qb.getBoundingClientRect(),
          z = rb2.width / (qb.offsetWidth || rb2.width) || 1;
        const c0x = (ri.left - rb2.left + ri.width / 2) / z,
          c0y = (ri.top - rb2.top + ri.height / 2) / z,
          h0 = (ri.width / z) * 0.4,
          rim = h0 * 0.7,
          rimY = h0 * 0.62,
          bw =
            Math.round(h0); /* (7.5.0, owner) the same badge as the canvas tiles' (coins.js drawBang): its diameter half the tile, at the same spot */
        for (const [k, v] of [
          ['left', `${(c0x + rim - bw / 2).toFixed(1)}px`],
          ['top', `${(c0y - rimY - bw / 2).toFixed(1)}px`],
          ['right', 'auto'],
          ['min-width', `${bw}px`],
          ['height', `${bw}px`],
          ['line-height', `${bw}px`],
          ['font-size', `${(bw * 0.65).toFixed(1)}px`],
          ['border-radius', '50%']
        ])
          dot.style.setProperty(k, v, 'important');
      }
    }
    if (qh && qb && J) {
      const r0 = qb.getBoundingClientRect();
      if (r0.width) {
        const dx = J.x - (r0.left + r0.width / 2),
          dy = J.y - (r0.top + r0.height / 2);
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          const st = getComputedStyle(qh),
            z = parseFloat(st.zoom) || 1;
          qh.style.setProperty('left', parseFloat(st.left) + dx / z + 'px', 'important');
          qh.style.setProperty('top', parseFloat(st.top) + dy / z + 'px', 'important');
        }
      }
    }
    // (7.2.6) the tutorial's line has one place, the banner at the top centre (olive.css): no longer moved beside the menu here
    if (!window.__qCoins) {
      window.__qCoins = true;
      for (const [id, k] of [
        ['quests-btn', 'journal'],
        ['hud-journal', 'journal'],
        ['hud-chart', 'chart']
      ]) {
        const im = document.querySelector('#' + id + ' img');
        if (im) im.src = id === 'quests-btn' ? tileURL(k) : coinURL(k);
      } /* (5.15.7) the journal a tile, as the menu's others */
    }
  }
  bookTabs(); // (5.6.7)
  menuFold(now); // (6.5.7)
  {
    const off = !!((g.kill && (g.kill.inSub || g.kill.esc)) || g.mode === 'dying'),
      dim = !!(g.kill && !off);
    if (document.body.classList.contains('hud-off') !== off) document.body.classList.toggle('hud-off', off);
    if (document.body.classList.contains('hud-dim') !== dim) document.body.classList.toggle('hud-dim', dim);
  } // (5.10.10) in its jaws the journal stays, dimmed
  {
    const tk = window.__hudTutKey || null;
    if (tk !== g.lastTutKey) {
      g.lastTutKey = tk;
      g.tutPressedKey = null;
    } // (5.8.1) each step's spotlight once, until its button is pressed; not for sprint (pressed while swimming)
    hud.spotWanted =
      !g.tutFocus /* (7.6.82) the first fish's moment keeps its own dark round the fish: the button only glows */ &&
      !!(profile && (profile.tut === 'on' || !!g.lesson) /* (6.6.2) and the lessons */ && tk && tk !== 'sprint' && tk !== g.tutPressedKey);
    g.tutFreeze = !!(hud.spotOn && hud.spotWanted && !hud.panel);
  }
  hud.panel = !!(
    ui.anyOpen && ui.anyOpen('cabin davetalk cards')
    // (5.6.8) the cabin keeps the controls: it is the same game
  ); /* (9.7.0) small cards keep the HUD: only rooms put it away */ /* (7.0.13) Dave's words sit at the foot of the scene: the HUD stays round them */
  {
    const cab = !!(ui.cabinOpen && ui.cabinOpen());
    if (cab !== hud.inCabin) {
      hud.inCabin = cab;
      document.documentElement.classList.toggle('in-cabin', cab);
    }
  }
  if (hud.inCabin && pressed.has(' ') && ui.cabin.near && ui.cabin.near() === 'door') {
    pressed.delete(' ');
    ui.cabin.use();
  }
  /* (7.4.26, owner) the hand button in the cabin (the door picture at the door): it uses what he stands at. Nothing took it before, so in the tutorial's "Out on deck" a tap at the door did nothing */
  if (hud.inCabin && pressed.has('f')) {
    pressed.delete('f');
    pressed.delete('f-tap');
    if (ui.cabin.near && ui.cabin.near() && !(ui.anyOpen && ui.anyOpen('cabin davetalk'))) {
      fSwallow = keys.has('f');
      ui.cabin.use();
      audio.ready && audio.click && audio.click();
    }
  } // (7.4.0, owner) at the cabin door the big button takes him out too
  hud.abilDef = currentAbility(); // (5.9.0) the arc's ability button
  hud.abilDef2 = slotAbility(2);
  hud.abilDef3 = slotAbility(3); // (7.6.71) the other two skill buttons
  // (6.0.0) nothing saves him once it strikes: the Tidewarden is for before, while the water reddens // (5.10.8) the Tidewarden, offered in the jaws
  hud.killTide = false;
  hud.cabinNear = hud.inCabin && ui.cabin.near ? ui.cabin.near() : null; // (7.1.0) which station is in reach, for the button's picture
  hud.handOn = !!(
    g.aboard &&
    !(profile && profile.tut === 'on' && !hud.inCabin && !(g.tutAction && g.tutAction.id === 'cabin')) &&
    (hud.inCabin ? ui.cabin.near && ui.cabin.near() : g.aboard.near === 'door' && !g.aboard.jump && !g.aboard.climb)
  ); // (5.4) on a phone the touch buttons step aside while a panel is open
  if (!(innerHeight > innerWidth) && !behind) {
    hud.draw(g, hudDt);
    hudDt = 0;
    // (5.4) behind a panel: with the sea, ten times a second. (5.3.4) every frame again: drawn every second frame the buttons seemed to wobble against
    // the sea
  }
  ui.questsButton && ui.questsButton(g.mode === 'play' && !g.kill && !ui.anyOpen('cabin')); // (3.0.0) the Quests button (4.3.5: in the cabin too)
  audio.update(g, dt);
  g.realDt = dt;
  airOver(g);
  if (g.rebirthT > 0) g.rebirthT = Math.max(0, g.rebirthT - dt); // (5.16.0) Rebirth's grace
  // (6.0.0) the wake after a Rebirth: black, then the eyes open (hud.wakeFx) while the world comes back into focus;
  // after being eaten, his one line follows as the eyes clear
  if (g.wake) {
    const W0 = g.wake;
    W0.t += dt;
    const b = W0.t < 1.4 ? 10 : Math.max(0, 10 * (1 - (W0.t - 1.4) / 2.2));
    wakeBlur = b > 0.05 ? `blur(${b.toFixed(1)}px)` : '';
    if (W0.t > 3.3 && !W0.said) {
      W0.said = true;
      if (W0.eaten) g.earlSay = { text: "What happened? I'm still here.", t: 0 };
      else say('The sea gives you back', 'earl');
    }
    if (W0.t > 4.2) {
      g.wake = null;
      wakeBlur = '';
      document.documentElement.classList.remove('waking');
    }
  } else if (wakeBlur) {
    wakeBlur = '';
    document.documentElement.classList.remove('waking');
  }
  if (g.earlSay) {
    g.earlSay.t += dt;
    if (g.earlSay.t > 5.6) g.earlSay = null;
  }
  if (g.says && g.says.length) {
    for (const m of g.says) m.t += dt;
    g.says = g.says.filter((m) => m.t < 4);
  }
  // (4.0.2) always: the alarm keeps going whatever panel is open // (3.3.0) the alarm beacon (not over the locker)
  beacon.update(g, dt, !!(ui.tankOpen && ui.tankOpen()));
  ui.update(g, dt);
  {
    const on = g.mode === 'play' && !g.paused && !g.kill && !!profile && (profile.tut === 'on' || !!g.lesson) && !!g.tut;
    const sp = on ? g.tut.spot : null,
      coverd = sp && !sp.sel && !sp.card && !sp.inPanel && ui.anyOpen && ui.anyOpen('cabin davetalk');
    /* (7.2.4) the cabin keeps the HUD, so its buttons can still be lit there */ tutSpot.update(on, coverd ? null : sp, on ? g.tut.text : null);
  } // (4.3.0) (5.4: a key or button step waits while a panel is open over the game)
  // dread colour grading on the scene canvas only
  const fx = g.fx;
  // no steady blur: it comes in slow pulses, a swell of fog every few seconds that clears again
  const blurAmp = Math.max(fx.disorient * 1.2, fx.pressure * 2.4);
  const blurPx = Math.round(blurAmp * Math.pow(Math.max(0, Math.sin(g.time * 1.3)), 3) * 4) / 4;
  const f = `saturate(${(1 - fx.dread * 0.65 - fx.pressure * 0.25 - (g.injury >= 4 ? 0.45 : g.injury >= 3 ? 0.15 : 0)).toFixed(2)}) contrast(${(1 + fx.dread * 0.18).toFixed(2)})${blurPx > 0.25 ? ` blur(${blurPx.toFixed(1)}px)` : ''}`;
  const f2 =
    // (5.3) lite: no full-screen filter for a faint grade
    (fx.dread < 0.01 && fx.pressure < 0.01 && blurPx <= 0.25 && g.injury < 3) || (renderer.lite && fx.dread < 0.5 && blurPx <= 0.25) ? 'none' : f;
  // (7.7.2) one writer for the canvas's filter: the dread grade, the thing's red and the drowning (render.js), the wake's blur
  // (7.7.3, owner) the red is the world's alone; the buttons and dials only lose their colour with it (up to 70 % less
  // saturated) and dim a touch, coming back as it goes
  {
    const r = g.mode === 'menu' ? 0 : Math.round(clamp(fx.redTint || 0, 0, 1) * 20) / 20,
      hf = r > 0 ? `saturate(${(1 - 0.7 * r).toFixed(2)}) brightness(${(1 - 0.08 * r).toFixed(2)})` : '';
    if (hf !== hudFilterKey) {
      hudFilterKey = hf;
      hudCanvas.style.filter = hf;
      const jb = document.getElementById('journal-btn') || document.querySelector('.journal-coin');
      if (jb) jb.style.filter = hf;
    }
  }
  {
    const f3 = [wakeBlur, f2 === 'none' ? '' : f2, renderer.filterExtra || ''].filter(Boolean).join(' ') || 'none';
    if (f3 !== filterKey) {
      canvas.style.filter = f3;
      filterKey = f3;
    }
  }
  pressed.clear();
  if (g && g.mode === 'play') {
    try {
      if ((g.warmBoot = g.warmBoot ?? 16) > 0) {
        const L = nearKinds();
        let n = 0;
        for (const sp of L) {
          if (A3D.prewarm(sp)) {
            g.warmBoot--;
            if (++n >= 2) break;
          }
        }
        if (!n) g.warmBoot = 0;
      } else if ((g.aboard || g.cabin || g.ashore || ui.anyOpen()) && (g.warmT = (g.warmT || 0) + realDt) > 0.5) {
        g.warmT = 0;
        for (const sp of nearKinds()) if (A3D.prewarm(sp)) break;
      }
    } catch (e) {
      /* made when met */
    }
  }
  noteWork(performance.now() - workFrom, Math.min(0.1, realDt));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// (2.6.4) the loading screen: the sea is built by now; wait for the fonts, paint the monster's hide (the one
// slow drawing, done here so it never hitches later), let the first frames settle, then fade into the title
(async () => {
  const B = window.__boot || (() => {}),
    frames = (n) =>
      new Promise((r) => {
        let i = 0;
        const f = () => (++i >= n ? r() : requestAnimationFrame(f));
        requestAnimationFrame(f);
      });
  B(0.6, 'Generating the ocean');
  await frames(2);
  try {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]);
  } catch (e) {
    /* the fallback fonts will do */
  }
  B(0.78, 'Preparing textures');
  await frames(1);
  try {
    prepareMonster();
  } catch (e) {
    /* drawn on first sight instead */
  }
  try {
    await Promise.race([reefPreload(['reef']), new Promise((r) => setTimeout(r, 8000))]);
    reefPreload(['cold', 'slope', 'deep', 'vent', 'abyss']);
  } catch (e) {
    /* drawn when they arrive instead */
  } /* (10.5.3, owner) the home reef's pictures are in before the game is shown */
  B(0.92, 'Rendering the first frames');
  await frames(14);
  B(1, 'Ready');
  await frames(4);
  await Promise.race([platesReady, new Promise((r) => setTimeout(r, 4000))]); // (6.5.0) the panels' plates decoded behind the loading screen
  watchPanels();
  if (window.__bootDone) window.__bootDone();
})();

// (5.7.0) any touch or key on the title: the eye in the dark closes again
for (const ev0 of ['pointerdown', 'actdown'])
  window.addEventListener(
    ev0,
    () => {
      if (g && g.mode === 'menu') g.menuIdle0 = g.time;
    },
    true
  );
// (5.7.5) a new version pushed while the old one is open (or kept by the phone's home-screen copy): a note to tap to load it
{
  const mine = () => import('./version.js').then((m) => m.VERSION).catch(() => null);
  const check = async () => {
    try {
      const cur = await mine();
      const t = await (await fetch('js/version.js?t=' + Date.now(), { cache: 'no-store' })).text();
      const m = t.match(/VERSION\s*=\s*'([^']+)'/);
      const nv = m && m[1];
      if (nv && cur && nv !== cur && !document.getElementById('updbar')) {
        const b = document.createElement('button');
        b.id = 'updbar';
        b.textContent = `Version ${nv} is out: tap to load it`;
        b.addEventListener('click', () => {
          location.replace(location.pathname + '?v=' + encodeURIComponent(nv));
        });
        document.body.appendChild(b);
      }
    } catch (e) {
      /* offline */
    }
  };
  setTimeout(check, 4000);
  setInterval(check, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check();
  });
  // (5.7.5) the fonts loaded up front, so no text appears in a stand-in face and then changes
  if (document.fonts && document.fonts.load)
    for (const f of ['400 16px "Alegreya SC"', '500 16px "Alegreya SC"', '600 16px "Alegreya SC"', '700 16px "Alegreya SC"'])
      document.fonts.load(f).catch(() => {});
}
// (5.6.8) the settings coin (top right, on a phone): the pause menu, wherever he is (the cabin too), never closing it
window.addEventListener(
  'actdown',
  (ev) => {
    if (ev.key !== 'settings') return;
    ev.stopImmediatePropagation();
    if (g.mode !== 'play' || g.paused) return;
    g.paused = true;
    ui.setPaused(true);
  },
  true
);
// (7.10.0, owner) the portrait on the anglerfish plate: the profile page (the pause, with the diver's look, name and settings)
window.addEventListener(
  'actdown',
  (ev) => {
    if (ev.key !== 'profile') return;
    ev.stopImmediatePropagation();
    if (g.mode !== 'play' || g.paused) return;
    g.paused = true;
    ui.setPaused(true);
  },
  true
);
// (7.10.0, owner) the glow's switch: worn gear's light on or off, remembered on the save
window.addEventListener(
  'actdown',
  (ev) => {
    if (ev.key !== 'bio') return;
    ev.stopImmediatePropagation();
    if (g.mode !== 'play' || !profile) return;
    profile.bioOff = !profile.bioOff;
    g.earl.biolum = !!g.earl.biolumHas && !profile.bioOff;
    saveProfile(profile);
  },
  true
);
// (6.5.7) the menu folds itself away after 10 s untouched (7.4.0): it is back with a tap on
// its tab. A tap anywhere along it, or any of its keys, counts as using it
let menuUsedAt = performance.now();
const MENU_KEYS = new Set(['menu', 'journal', 'j', 'b', 'c', 't', 'r', 'store', 'events']);
window.addEventListener(
  'actdown',
  (ev) => {
    if (MENU_KEYS.has(ev.key)) menuUsedAt = performance.now();
  },
  true
);
window.addEventListener(
  'pointerdown',
  (ev) => {
    if (ev.clientX < innerWidth * 0.14) menuUsedAt = performance.now();
  },
  true
);
// (7.4.26, owner) one press for everything on the screen that can be tapped, as the HUD's coins have: the thing sinks and
// lights a little, a soft ring of light runs out from under the finger, and the phone gives its small tick. On the
// screens that had no sound of their own (the new diver, its keyboard, the slots, the title) a soft click as well
// (7.7.1, owner) fat fingers on the page's buttons: a tap that lands on nothing pressable is given to the nearest visible
// button within reach (a close cross within 26 px, any other within 14 px), so a thumb just beside a button still hits it
const CLOSERS = '.ip-close, .inv-close, .tr-close, .gx-x, .st-x, .cf-x, .x-btn, [aria-label="Close"], .close';
window.addEventListener(
  'click',
  (ev) => {
    if (!ev.isTrusted || ev.__fat) return;
    const t = ev.target;
    if (!t || !t.closest || t.closest(PRESSABLE) || t.closest('input, select, textarea, a, label, canvas')) return;
    const k = window.__fingerK || 1,
      px = ev.clientX,
      py = ev.clientY;
    let best = null,
      bd = Infinity;
    for (const b of document.querySelectorAll(PRESSABLE)) {
      if (b.disabled || b.closest('[hidden]') || !b.getClientRects().length) continue;
      const r = b.getBoundingClientRect();
      if (!r.width) continue;
      const reach = (b.matches(CLOSERS) ? 26 : 14) * k,
        dx = Math.max(r.left - px, 0, px - r.right),
        dy = Math.max(r.top - py, 0, py - r.bottom),
        d = Math.hypot(dx, dy);
      if (d <= reach && d < bd) {
        const top = document.elementFromPoint(
          Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1),
          Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)
        );
        if (top && (top === b || b.contains(top) || top.contains(b))) {
          bd = d;
          best = b;
        }
      }
    }
    if (best) {
      ev.stopPropagation();
      ev.preventDefault();
      const c = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: ev.clientX, clientY: ev.clientY });
      c.__fat = true;
      best.dispatchEvent(c);
    }
  },
  true
);
const PRESSABLE =
  'button, [data-act], [data-test], [data-store], [data-pet], [data-evday], [data-tab], [data-t], .jcell, .lk-tile, .sl-main, .ev-day, .st-card, .cr-sw, [role="button"]';
const QUIET_SCREENS = '#creator, #slots, #title, .cr-kb';
let pressLayer = null;
window.addEventListener(
  'pointerdown',
  (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest(PRESSABLE);
    if (!b || b.disabled || b.closest('[hidden]') || b.closest('#hud, #game')) return;
    b.classList.remove('pfx');
    void b.offsetWidth;
    b.classList.add('pfx');
    clearTimeout(b.__pfxT);
    b.__pfxT = setTimeout(() => b.classList.remove('pfx'), 260);
    if (!pressLayer) {
      pressLayer = document.createElement('div');
      pressLayer.id = 'pressfx';
      document.body.appendChild(pressLayer);
    }
    const r = b.getBoundingClientRect(),
      d = Math.max(36, Math.min(120, Math.max(r.width, r.height) * 0.9)),
      ring = document.createElement('i');
    ring.style.left = ev.clientX + 'px';
    ring.style.top = ev.clientY + 'px';
    ring.style.setProperty('--d', d + 'px');
    pressLayer.appendChild(ring);
    setTimeout(() => ring.remove(), 420);
    if (navigator.vibrate)
      try {
        navigator.vibrate(6);
      } catch (e) {
        /* not allowed yet */
      }
    if (b.closest(QUIET_SCREENS)) {
      audio.resume && audio.resume();
      audio.ready && audio.uiSoft && audio.uiSoft();
    }
  },
  true
);
// (7.6.0, owner) iOS makes no click from a tap while another finger is on the glass: with a thumb on the stick, the
// skip card's Skip (and every panel's buttons) did nothing until he stopped. A finger lifted from a button while another
// is still down presses it by hand (the tap's own click is then held back, so nothing is pressed twice)
window.addEventListener(
  'touchend',
  (ev) => {
    if (!ev.touches || ev.touches.length === 0) return;
    const t = ev.changedTouches && ev.changedTouches[0];
    if (!t) return;
    const under = document.elementFromPoint(t.clientX, t.clientY),
      b = under && under.closest && under.closest(PRESSABLE);
    if (!b || b.disabled || b.closest('[hidden]') || b.closest('#hud, #game')) return;
    const st = ev.target && ev.target.closest && ev.target.closest(PRESSABLE);
    if (st !== b) return; // ended on the button it began on
    ev.preventDefault();
    b.click();
  },
  { capture: true, passive: false }
);
function menuFold(now) {
  if (!hud.menuOpen || !profile || g.mode !== 'play') {
    if (!hud.menuOpen) menuUsedAt = now;
    return;
  } // (7.4.0) in the tutorial too: a step about the menu holds it open by itself
  if (ui.anyOpen && ui.anyOpen()) {
    menuUsedAt = now;
    return;
  } // while a panel from it is open, the clock waits
  if (now - menuUsedAt > 10000) hud.menuOpen = false; // (7.4.0, owner) folded after 10 s untouched (was 30 s)
}
// (5.15.7) the menu's tab (under the money): folds the journal, the bag and the rest away, or opens them; remembered
window.addEventListener(
  'actdown',
  (ev) => {
    if (ev.key !== 'menu') return;
    ev.stopImmediatePropagation();
    hud.menuOpen = !hud.menuShown;
    menuUsedAt = performance.now();
    audio.ready && audio.click();
  },
  true
);

// debug hooks for automated testing
// (7.17.1, owner) for tests and screenshots: the diver in open water at a depth, as a geared player would be there (the
// deepest-rated suit, the largest tank, lamp as asked, lessons done, the tutorial off), so nothing blurs, warns or kills
// him while the picture is taken. Past the best suit's 1,300 m take the sub.
function stageAt(depth, o = {}) {
  const P = profile;
  kitOf(P);
  P.westAll = 1; /* (8.11.0) tests go anywhere: the west open */
  for (const [kind, key] of [
    ['suit', 'press'],
    ['tank', 'air']
  ]) {
    let best = null;
    for (const id in ITEMS)
      if (ITEMS[id].kind === kind && !ITEMS[id].retired && (!best || (ITEMS[id][key] || 0) > (ITEMS[best][key] || 0))) best = id;
    if (best && !(wornInst(P, kind) && wornInst(P, kind).id === best)) {
      const q = giveItem(P, best);
      if (q) putOn(P, q.u);
    }
  }
  for (const k of ['lessonTrawl', 'lessonChamber', 'lessonAir', 'lessonTank']) P[k] = 'done';
  const e = g.earl;
  g.tut = null;
  g.lesson = null;
  g.tutFreeze = false;
  g.aboard = null;
  g.cabin = false;
  e.inSub = false;
  {
    /* (7.18.14, owner: "a button that autocompletes the tutorial") the tutorial and its Log steps are finished, so no step dims the screen or writes in the banner */ P.tut =
      'done';
    P.tipEquip = P.tipSprint = true;
    P.tutJournal = true;
    P.tutJTour = 4;
    const S = questsOf(P);
    while (QUEST_MAIN[S.main] && TUT_IDS.has(QUEST_MAIN[S.main].id)) {
      S.main++;
      S.mainProg = 0;
    }
    g.tutVig = 0;
    g.tutFocus = null;
    g.tutForce = null;
    g.tutFence = null;
    g.tutHidePrompts = false;
    const cf = document.getElementById('confirm');
    if (cf && !cf.hidden) {
      cf.hidden = true;
      cf.classList.remove('modal', 'welcome');
      ui.confirmModal = false;
    } /* the tutorial's welcome card, if it is up */
  }
  {
    const open = (x) =>
      [-30, -15, 0, 15, 30].every(
        (o2) => g.world.floorAt(x + o2) > depth + 40
      ); /* (7.17.8) open water: deep enough 30 m to either side too (he was put against a cliff's face) */
    if (!o.stay && !open(e.x)) {
      let hit = false;
      for (let d = 20; d < 6000 && !hit; d += 20)
        for (const s of [-1, 1])
          if (!hit && open(e.x + s * d)) {
            e.x += s * d;
            hit = true;
          }
    }
  }
  applySuit(e, P);
  e.o2Max = airMax(P);
  e.o2 =
    e.o2Max; /* (7.17.8, owner) the gear must reach him: a suit put on after the dive began did nothing (he was shown crushed in a starter suit), and his air is `o2` */
  e.y = depth;
  e.vx = e.vy = 0;
  e.lampWanted = o.lamp !== false;
  e.lampAuto = false;
  g.pressWarned = false;
  if (o.sub) {
    // (7.17.10, owner: test the deep in the right sub) the deepest hull, at this depth, him aboard, its lamps as asked
    tlv(P, 'tHull');
    P.tlv.tHull = o.hull ?? 99;
    /* o.hull: which sub (0 the first .. the deepest by default) */ const sub = g.sub;
    applySub(sub, P);
    sub.x = e.x;
    sub.y = depth;
    sub.vx = sub.vy = 0;
    sub.docked = false;
    sub.imploded = false;
    sub.o2 = sub.o2V;
    if (sub.hull !== undefined) sub.hull = 1;
    sub.lightsOn = o.lamp !== false;
    e.inSub = true;
    e.x = sub.x;
    e.y = sub.y;
  }
  return { x: e.x, y: e.y, suit: wornInst(P, 'suit') && wornInst(P, 'suit').id, sub: o.sub ? g.sub.ratedV : 0 };
}
// (10.8.0) the picture tests' clean start for a scene: the dice, the clocks and everything loose in the water are set back
// to the same state every time, so that what came before a scene cannot change its picture (tools/tests/shots.cjs)
function frozenScene(k) {
  if (!g) return false;
  window.__reseed && window.__reseed(k);
  g.rng.seed && g.rng.seed((k * 7919 + 17) >>> 0);
  g.time = 700;
  g.survival = 0;
  g.fauna = new Fauna(g.world, g.rng);
  g.fauna.update = () => {};
  /* no wild life in a test picture: which fish happen by is not what is being compared. frozenFish sets a few known ones beside him instead, so the animals' drawing is still in the picture */ g.breathT = 2;
  g.encT = 0;
  g.lastRamT = 0;
  g.squidT = 0;
  g.events = [];
  g.debris = [];
  g.blood = [];
  g.captureFx = [];
  g.glows = [];
  for (const st of g.world.statics || [])
    if (st.m) {
      st.x = st.m.home;
      delete st.m;
    } /* the floor's walkers back where they live */
  {
    const e = g.earl;
    e.kick = 0;
    e.angle = 0;
    e.facing = 1;
    e.hr = 70;
    e.labour = 0;
    e.speedNow = 0;
    e.sprint = false;
  }
  g.bubbles = [];
  g.silt = [];
  g.scour = [];
  g.says = [];
  g.glows = g.glows && [];
  g.legend = null;
  g.legendK = 0;
  g.obsFx = null;
  g.camPan = null;
  g.tunnel = null;
  g.ashore = null;
  g.storm = 0;
  g.waveBoost = 0;
  if (g.fx) {
    g.fx.shake = 0;
    g.fx.disorient = 0;
    g.fx.redTint = 0;
  }
  try {
    g.entity.placeFar(g.earl, 2600);
  } catch (e) {
    /* no thing */
  }
  const r = renderer;
  r.snowOff = null;
  r.snowCam = null;
  r.snowFall = 0;
  r.snowCur = 0;
  r.snowCurY = 0;
  r.snowT = null;
  r.lookV = null;
  r.camF = null;
  r.drawV = 0;
  r.grabK = 0;
  r.talkK = 0;
  r.panK = 0;
  r.elSeen = 0;
  r.skyAt = null;
  if (r.floorCache) r.floorCache.ppm = 0;
  hud.toasts = [];
  return true;
}
function frozenFish() {
  const M = g.earl.inSub ? g.sub : g.earl,
    F = g.fauna,
    put = [
      ['2', 3.2, -2.2, 1],
      ['300', -3.6, -1.4, -1],
      ['183', 4.4, 1.6, -1],
      ['171', -4.6, -2.8, 1]
    ];
  for (const [id, dx, dy, dir] of put) {
    const sp = SPECIES_BY_ID[id];
    if (!sp) continue;
    const c = F.makeFish(sp, M.x + dx, M.y + dy, dir, 0, null);
    if (c) {
      c.vx = c.vy = 0;
      if (!F.list.includes(c)) F.list.push(c);
    }
  }
  return F.list.length;
}
window.__earl = {
  frozenScene,
  frozenFish,
  main: () => (profile ? QUEST_MAIN[questsOf(profile).main] || null : null),
  claim: () => ui.h.onQuestClaim('main'),
  place: (id) => placer(g.world, id),
  quest: (t, d) => {
    const c = questEvent(profile, t, d);
    saveProfile(profile);
    return c;
  },
  gun: (c) => gunTap(g, c),
  bag: () => ui.toggleInventory(),
  chart: () => ui.chart.toggle(true),
  fire: (c) => gunFire(g, c || null),
  wave: (n, big) => originsWave(g, { x: g.earl.x, y: g.earl.y }, n, big),
  /* (8.4.0) tests fire the Squid Gun and call squid */ /* (8.2.0) tests play Origins */ xp: (n) => giveXp(n),
  /* (8.1.0) tests give experience */ stage: (d, o) => stageAt(d, o),
  storyAt: (w) => storyAt(w),
  /* (7.37.0) tests play the story */ scene: (n) => converse(SCENES_T[n]),
  talk: (b) => converse(b),
  /* (9.12.1) tests play any beats */ /* (8.3.3) tests open any set-piece talk */ applyKit: () => g && applyKit(g.earl, profile),
  /* (7.38.0) tests put gear on */ die: (c, k) => die(c, k),
  get r() {
    return renderer;
  },
  /* (8.8.0) tests read the baked floor */ get g() {
    return g;
  },
  get touch() {
    return touch;
  },
  get profile() {
    return profile;
  },
  set profile(p) {
    profile = p;
  },
  newProfile,
  startRun,
  renderer,
  SPECIES_BY_ID,
  ui,
  step: (dt) => update(dt),
  keys,
  pressed,
  hud,
  leaveSub: () => leaveSub(),
  boardDeck: () => boardDeck(),
  tapFish: (x, y) => tapFish(x, y),
  say: (t, at) => say(t, at)
};

// leaving the page: whatever has changed is written to the slot at once
function saveNow() {
  if (!profile) return;
  if (g.mode === 'play') syncProfile();
  saveProfile(profile);
  flushSave();
}
window.addEventListener('beforeunload', saveNow);
// (5.4) out of sight (the phone locked, another app): the sound stops working too, and starts again on coming back
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveNow();
  const ac = audio.ac;
  if (!ac) return;
  try {
    if (document.hidden) {
      if (ac.state === 'running') ac.suspend();
    } else if (ac.state !== 'running' && ac.state !== 'closed' && !audio.muted) ac.resume();
  } catch (e) {
    /* ignore */
  }
});
ui.showTitle();
startLegendFx(); // (5.9.1) gold sparks round legendary things wherever they are shown
// (5.9.5) no "turn your phone" card and no pause when it is held upright: on a phone the page outside turns the game's frame
// (5.16.3) the page itself never scrolls: a touch on a panel could nudge it (the inventory slid up under its own
// tabs in a test), so any scroll is put straight back
window.addEventListener(
  'scroll',
  () => {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  },
  { passive: true }
);
document.addEventListener(
  'scroll',
  () => {
    const se = document.scrollingElement;
    if (se && (se.scrollTop || se.scrollLeft)) {
      se.scrollTop = 0;
      se.scrollLeft = 0;
    }
  },
  { passive: true, capture: true }
);

// (10.8.0) names the files split off from this one take from here (tools/move_functions.cjs)
export {
  g,
  killUpdate,
  readMove,
  keys,
  findTarget,
  patchNear,
  observeTarget,
  pressed,
  tickAbility,
  touch,
  promptFor,
  nearAngler,
  nearDave,
  nearStation,
  nearHut,
  HELD,
  interact,
  useAbility,
  profile,
  ui,
  audio,
  say,
  runTutAction,
  leaveSub,
  DECK_MIN,
  DECK_MAX,
  leaveDeck,
  hud,
  deckInput,
  ashoreInput,
  wallGate,
  westGate,
  canPlant,
  HOLD_TIME,
  repairs,
  showOldCard,
  patchWorld,
  PLANT_TIME,
  deed,
  DEED_CALM,
  storyAt,
  leaveHelm,
  omens,
  sailFind,
  dropGlow,
  spawnReleased,
  renderer,
  giveXp,
  legendPearls,
  provoke,
  tutor,
  tutDragGhost,
  refreshAir,
  storyTick,
  firstDive,
  afterTips,
  lessons,
  shown,
  nearLadder,
  hutDoor,
  syncProfile,
  sayFish,
  touchHazards,
  INJURY,
  hurt,
  dieInjury,
  iceSounds,
  placeOnDeck,
  placeAshore,
  zoneHazards,
  crushDepth,
  powerReady,
  anchorTime,
  die,
  spendPower,
  causeText,
  inCave,
  juneLamp,
  startKill,
  properName,
  withLoading,
  startRun,
  weatherWant,
  updateBubbles,
  updateDebris,
  applyKit,
  BURST,
  SIPH,
  depthPearls,
  atSurface,
  messages,
  converse,
  LADDER_M,
  questGaribaldi,
  tripCaught,
  TUT_ALWAYS,
  boardDeck,
  PORTRAIT,
  withName,
  ORIG,
  PEOPLE_MARKS,
  P_chartNew,
  STORM_STEPS,
  needsConfirm,
  subAtBoat,
  CRAVE_RATE,
  ANGLER_RATE,
  applySub,
  airMax,
  glowKind
};
