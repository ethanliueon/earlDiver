// (10.8.0) The tutorial and the taught-once lessons (a part of js/main.js, moved here by tools/move_functions.cjs): the
// opening on the beach, the first steps of the main quest with the glove pointing, and the lessons shown once.
import { saveProfile, lv, SUBS, money } from './economy.js';
import { pressSlots, netTotal, netsOf } from './capture.js';
import { SPECIES_BY_ID } from './species.js';
import { BOAT, yardX, ISLE } from './world.js';
import { kitOf, ITEMS, ownsItem } from './items.js';
import { npc as originsNpc, npcGone as originsNpcGone } from './origins.js';
import { SCENES as SCENES_T } from './story.js';
import { tutorialOn, Q as questsOf, MAIN as QUEST_MAIN, TUT_IDS, firstFishPart, questEvent } from './quests.js';
import { dist } from './util.js';
import { currentAbility } from './main_skills.js';
import { cooldownLeft, minLeft, abilityState } from './abilities.js';
import { speciesIcon } from './creatures_draw.js';
import {
  profile,
  g,
  touch,
  messages,
  ui,
  shown,
  syncProfile,
  hud,
  placeAshore,
  renderer,
  converse,
  refreshAir,
  LADDER_M,
  questGaribaldi,
  DECK_MIN,
  DECK_MAX,
  hutDoor,
  nearHut,
  findTarget,
  tripCaught,
  TUT_ALWAYS,
  interact,
  boardDeck,
  useStation,
  leaveSub,
  audio
} from './main.js';

// (4.6.0) after the tutorial, a tip the first time it is needed, once each: how to sprint, if he has swum a whole
// minute underwater without it; how to put on something bought (the first purchase after the tutorial)
export function afterTips(dt) {
  const P = profile,
    e = g.earl;
  if (!P || P.tut === 'on' || !P.tut || P.tut === 'skip') return;
  if (!P.tipSprint) {
    if (!e.inSub && !g.aboard && e.y > 1.5 && !((touch && touch.vec.sprint) || g.sprintLock)) g.noSprintT = (g.noSprintT || 0) + dt;
    else g.noSprintT = 0;
    if (g.noSprintT > 60) {
      P.tipSprint = true;
      saveProfile(P);
    } /* (7.10.6, owner) no tip: the stick no longer sprints on a phone; speed is the Sprint skill's, and it costs no air */
  }
}

export function tipEquip() {
  const P = profile;
  if (!P || P.tut === 'on' || P.tut === 'skip' || P.tipEquip) return;
  P.tipEquip = true;
  saveProfile(P);
  setTimeout(() => messages.show('Open your bag to put it on', 'note', 3.5), 3000);
}

// (4.12.0) up for 3.5 s
// (4.7.0) the lessons after the tutorial, in the tutorial's own way: the sea is held still (the animals, the thing in
// the deep, the sub's air and hull, the catch's suffering all wait), only what the lesson teaches works, its line
// says what to do and its key-cap lights; a trail leads where to go.
//  - the trawl: the second time he is in the sub (with 10 m of water above her and 10 m below), a small school is
//    set out ahead; let the net out, drive through, close it, open the tank room, put the catch in water. A spare
//    net after.
//  - the air: the first time the cabin air is 10 s from running out, a backup tank is given; connect it (R). Another
//    is given after.

// (6.6.2) the first-time lessons, after the tutorial, each once: the first trawl, the first deep animal needing a chamber,
// the first backup air tank. They use the tutorial's own spotlight (the world holds still while one button glows and is
// waited on), its banner and its trail; inside the tank room and the bag the dive is held (air and animals keep) until
// the step is done. Elsewhere: only the quiet ring on the trawl or air button, as before.
export function lessonSet(text, spot = null, to = null, fish = null) {
  g.lesson = { id: 'l', allow: new Set(spot && spot.key ? [String(spot.key).toLowerCase()] : []) };
  /* (7.6.92) the button a step lights always works, even with time held (the air lesson's bag was shut out, so it could never end) */ g.tut = {
    text,
    spot,
    to,
    fish,
    prompt: null,
    door: false
  };
}

export function lessonHold(on) {
  // the dive held: air, the animals aboard, the sea's creatures, the thing
  const e = g.earl,
    sub = g.sub;
  if (on) {
    if (!g.lessonHold) g.lessonHold = { o2: sub.o2, eo2: e.o2 };
    sub.o2 = g.lessonHold.o2;
    e.o2 = g.lessonHold.eo2;
    g.frozen = true;
  } else {
    g.lessonHold = null;
  }
}

export function lessons() {
  const P = profile,
    e = g.earl,
    sub = g.sub;
  const talkHold = ui.storyTalkOpen();
  /* (8.3.2, owner: "the world can pause behind them") while somebody talks the sea's animals, its dangers and his air are held; the people, the water and the snow go on */ g.frozen =
    !!g.tutFocus || talkHold;
  if (g.tutFocus) {
    lessonHold(true);
    g.lessonHold.tut = 1;
  } else if (talkHold) {
    lessonHold(true);
    g.lessonHold.talk = 1;
  } else if (g.lessonHold && (g.lessonHold.tut || g.lessonHold.talk)) g.lessonHold = null;
  /* (7.6.82) the first fish's moments hold the sea and his air */ g.lesson = null;
  g.questHint = null;
  g.airCallout = false;
  g.trawlOnly = null;
  if (P && P.tut !== 'on') g.tutVig = 0;
  // (7.6.70, owner) the trawl lesson, once begun, owns the net and the screen's edges until it is done, whatever else this
  // frame's lessons do (a notice that returned early used to drop it: the net took anything and closed after 8 s)
  if (P && P.lessonTrawl && P.lessonTrawl !== 'done' && e.inSub && !sub.imploded) {
    g.tutVig = 1;
    const J0 = g.lessonJelly;
    if (J0 && (P.lessonTrawl === 'drop' || P.lessonTrawl === 'tow') && !J0.netted) g.trawlOnly = J0;
  }
  if (!P || g.mode !== 'play' || P.tut === 'on' || g.kill || sub.imploded) {
    lessonHold(false);
    return;
  }
  if (g.beach) {
    beachTick(g.realDt || 1 / 60);
    if (g.beach && g.beach.ph === 'net') return;
  } /* (10.0.0) the beach's bag lesson */
  const tankO = !!(ui.tankOpen && ui.tankOpen()),
    invO = shown('inventory'),
    TR = ui.tankRoom;
  // (7.6.23, owner) a short tour of the tank room, once: the tank, the hatch to the pressure chambers, the floor where a
  // trawl's catch lands, the bag on its hook. Each a card beside the part it is about; OK moves on. True while it runs
  const TOUR = [
    ['tank', "The sub's tank. Live animals swim here, in water, until you are back at the Margaret to sell them or keep them."],
    ['chambers', 'Through this hatch: the pressure chambers, for animals from deep water that would die at the surface.'],
    ['pile', 'What the trawl net brings in lands here on the floor. Drag each animal up into the tank.'],
    ['bag', 'Your catch bag hangs here. Drag what you caught by hand from it into the tank.']
  ];
  const tankTour = () => {
    if (!tankO || (TR && TR.room !== 'tank')) return false;
    const k = P.tutTankTour || 0;
    if (k >= TOUR.length) return false;
    const [z, txt] = TOUR[k];
    if (!document.querySelector(`#tankroom .tr-zone[data-z="${z}"]`)) {
      P.tutTankTour = k + 1;
      saveProfile(P);
      return tankTour();
    }
    lessonHold(true);
    lessonSet('The tank room', { sel: [`#tankroom .tr-zone[data-z="${z}"]`], card: { id: 'tanktour', text: txt } });
    return true;
  };
  // ---- (7.6.23, owner) the first time he comes into the sub with live animals in his bag: into the tank with them ----
  {
    const live = g.bag.filter((q) => SPECIES_BY_ID[q.id] && !(q.cond <= 0.05));
    if (P.lessonBagTank !== 'done' && e.inSub && (live.length || P.lessonBagTank === 'on') && !g.lessonJelly && !(g.entity && g.entity.marked)) {
      if (P.lessonBagTank !== 'on') {
        P.lessonBagTank = 'on';
        saveProfile(P);
      }
      if (!live.length) {
        if (tankO) {
          lessonHold(true);
          lessonSet('Close the tank room', { sel: ['#tankroom .tr-close'] });
          return;
        }
        P.lessonBagTank = 'done';
        saveProfile(P);
      } else if (!tankO) {
        g.tutVig = 1;
        lessonSet("Move your catch into the sub's tank", { key: 't', say: 'Open the tank room' });
        return;
      } else {
        if (tankTour()) return;
        lessonHold(true);
        lessonSet('Drag your fish from the bag into the tank', { sel: ['#tankroom .tr-zone[data-z="bag"]'], light: true });
        return;
      }
    }
  }
  // ---- (7.6.0, owner) a better sub is for sale: once ever, the first time the cash covers the next sub up. Led aboard,
  // into the cabin, to the computer, its Submersibles page, and that sub's price lit; then never again ----
  if (P.lessonYard !== 'done' && P.tut !== 'on') {
    const nx = lv(P, 'depth') + 1,
      NS = SUBS[nx];
    if (NS && (P.lessonYard === 'on' || P.cash >= NS.price) && !(g.entity && g.entity.marked)) {
      const atTop = g.aboard || (e.inSub ? sub.docked : e.y < 2 && Math.abs(e.x - BOAT.x) < 60);
      if (P.lessonYard !== 'on' && atTop) {
        P.lessonYard = 'on';
        P.lessonYardAt = Date.now();
        saveProfile(P);
      }
      if (P.lessonYard === 'on') {
        const yardO = shown('workshop') && ui.shopTab === 'sub';
        // (7.6.26, owner) a notice, never a duty: about 10 s on screen, then gone for good (unless he is at the yard's page)
        if (!yardO && Date.now() - (P.lessonYardAt || 0) > 10000) {
          P.lessonYard = 'done';
          saveProfile(P);
          g.yardSeen = false;
          return;
        }
        if (yardO) {
          g.yardSeen = true;
          lessonSet(`The ${NS.name}: ${money(NS.price, false)}`, {
            sel: ['#shop-body .pay-tag[data-arg="up:tHull"]', `#shop-body .yd-card[data-yd="sub:${nx}"]`, '#shop-body .yd-plaque[data-yd="all"]']
          });
          return;
        } // its price tag; or its card among all the subs; or the way to all of them
        if (g.yardSeen) {
          P.lessonYard = 'done';
          saveProfile(P);
          g.yardSeen = false;
        } // seen and closed: never again
        else if (atTop && !e.inSub && !g.aboard) {
          lessonSet('A better sub is for sale: the shipyard beside the Margaret', null, { x: yardX(), y: 0.6 });
          return;
        } /* (7.6.23, owner) the yard is its own barge now */
        else if (atTop) {
          lessonSet(
            g.aboard
              ? 'A better sub is for sale: dive in and swim to the shipyard'
              : 'A better sub is for sale: leave the sub, the shipyard is beside the Margaret'
          );
          return;
        }
      }
    }
  }
  // ---- the first trawl ----
  if (
    P.lessonTrawl !== 'done' &&
    e.inSub &&
    !sub.docked &&
    ((P.lessonTrawl && P.lessonTrawl !== 'drop') || (sub.y >= 20 && sub.y < (sub.rated || 300) * 0.9)) &&
    !g.entity?.marked
  ) {
    // (6.9.3) never at crush depth, nor with the thing on him // (6.8.0) the first sub dive below 20 m after the tutorial (the Log's trawl step is
    // gone)
    /* (7.6.70) once the net is out the lesson holds wherever she goes */
    if (!netTotal(g.items) && !P.lessonTrawl) {
      netsOf(g.items).basic = 1;
      syncProfile();
    }
    const st = P.lessonTrawl || 'drop',
      setSt = (v) => {
        P.lessonTrawl = v;
        saveProfile(P);
      };
    let J = g.lessonJelly;
    const jSp = SPECIES_BY_ID[172] || SPECIES_BY_ID[171]; /* (7.6.70, owner) a lion's mane, big enough to see, not the little moon jelly */
    if (st === 'drop' || st === 'tow') {
      if (!J || (J.dead && !J.netted) || (!J.dead && !g.fauna.list.includes(J))) {
        const d = sub.facing || 1;
        J = g.fauna.makeFish(
          jSp,
          sub.x + d * 12,
          sub.y + 4,
          /* (7.4.26, owner) in front of her, where she is facing (sub.dir was never set: it was always to the east) */ -d,
          /* (6.6.2) at the depth the net tows, 4 m under the sub */ g.fauna.groupId++,
          true
        );
        J.devKeep = true;
        J.vx = J.vy = 0;
        g.fauna.list.push(J);
        g.lessonJelly = J;
      }
      if (Math.hypot((J.homeX ?? J.x) - sub.x, (J.homeY ?? J.y) - sub.y) > 20) {
        const d = sub.facing || 1;
        J.homeX = sub.x + d * 12;
        J.homeY = sub.y + 4;
      } // (7.6.0, owner) left far behind (she turned away): it hangs again 12 m in front of her, never 40 m off
      J.x = J.homeX ?? (J.homeX = J.x);
      J.y = J.homeY ?? (J.homeY = J.y); // it hangs where it was placed, pulsing in place
      g.trawlOnly = J; // the net takes only it
      g.tutVig = 1; /* (7.4.26, owner) the screen's edges darkened until it is in the net */
    }
    const n = g.subNet;
    if (st === 'drop') {
      if (n) setSt('tow');
      else lessonSet('Let out the trawl net', { key: 'n', say: 'Let out the trawl net' }, J && { x: J.x, y: J.y }, J);
      return;
    }
    if (st === 'tow') {
      if (J && J.netted) setSt('close');
      else {
        lessonSet('Tow the net through the jellyfish', null, J && { x: J.x, y: J.y }, J);
        if (n && n.mx != null) g.tut.from = { x: n.mx, y: n.my }; /* the trail from the net's mouth */
      }
      if (!(J && J.netted)) return;
    }
    if ((P.lessonTrawl || st) === 'close') {
      if (!n) setSt('tank');
      else {
        lessonSet('Close the net', { key: 'n', say: 'Close the net' }, n && n.mx != null ? { x: n.mx, y: n.my } : null);
        return;
      }
    }
    const pile = g.subTank.find((s) => s.pile),
      // (7.6.92) the lesson's own jelly (a lion's mane since 7.6.70; this looked for the moon jelly, 171, and the lesson never ended)
      inTank = g.subTank.find((s) => s.id === jSp.id && !s.pile && !s.pressed);
    if (P.lessonTrawl === 'tank') {
      if (!tankO) {
        if (pile || !inTank) {
          lessonSet('The catch is on the floor of the sub', { key: 't', say: 'Open the tank room' });
          return;
        }
      }
      if (tankTour()) return; /* (7.6.23, owner) the room shown first */
      lessonHold(true);
      if (pile) {
        g.tutDrag = 'pile';
        lessonSet('Drag it from the floor up into the tank');
        return;
      } /* (7.6.70, owner) the ghost hand carries it from the floor to the tank, as in the tutorial */
      if (inTank && !(TR && TR.openKey)) {
        lessonSet('Tap it for its card');
        return;
      }
      if (inTank) {
        setSt('shut');
      }
    }
    if (P.lessonTrawl === 'shut') {
      if (tankO) {
        lessonHold(true);
        lessonSet('Close the tank room', { sel: ['#tankroom .tr-close'] });
        return;
      }
      setSt('done');
      g.lessonJelly = null;
    }
  }
  // ---- the first deep animal that needs a chamber ----
  if (P.lessonChamber !== 'done' && e.inSub && pressSlots(g) > 0) {
    const deep = (s) => !s.pressed && SPECIES_BY_ID[s.id] && (SPECIES_BY_ID[s.id].dmin || 0) >= 120;
    const want = g.subTank.find(deep),
      held = g.subTank.find((s) => s.pressed && SPECIES_BY_ID[s.id] && (SPECIES_BY_ID[s.id].dmin || 0) >= 120);
    if (P.lessonChamber === 'on' || want) {
      if (P.lessonChamber !== 'on') {
        P.lessonChamber = 'on';
        saveProfile(P);
      }
      if (held && !want) {
        if (tankO) {
          lessonHold(true);
          lessonSet('It is held at its own pressure: it will live', { sel: ['#tankroom .tr-close'] });
          return;
        }
        P.lessonChamber = 'done';
        saveProfile(P);
        lessonHold(false);
      } else if (!tankO) {
        lessonSet('A deep animal needs a pressure chamber', { key: 't', say: 'Open the tank room' });
        return;
      } else {
        lessonHold(true);
        lessonSet(TR && TR.room === 'chambers' ? 'Drag it into a chamber' : 'Through the left hatch: the chamber room');
        return;
      }
    }
  }
  // ---- the first backup air tank ----
  // (7.6.70, owner) the first time the sub's air is about to run out more than 50 m down: a tank is given, time stops, he is
  // led to the bag and its Use; once it is plumbed in and the air is full, a second one is given and the shop named
  if (!P.lessonAir && e.inSub && !sub.docked && sub.y > 50 && sub.o2Max && sub.o2 <= Math.max(10, sub.o2Max * 0.12)) {
    P.lessonAir = 'bag';
    g.items.airTank = Math.min(2, (g.items.airTank || 0) + 1);
    ui.showGains([{ kind: 'supply', id: 'airTank' }], true);
    syncProfile();
    saveProfile(P);
  }
  if (P.lessonAir === 'bag' && e.inSub) {
    if (g.tankFit) {
      lessonHold(false);
      lessonSet('Connecting the tank');
      return;
    }
    if (sub.o2 >= sub.o2Max - 1 || !(g.items.airTank > 0)) {
      P.lessonAir = 'spare';
      saveProfile(P);
    } else if (shown('gainfx')) {
      lessonHold(true);
      lessonSet('A backup air tank');
      return;
    } // the tank's card first, time held
    else if (!invO) {
      lessonHold(true);
      lessonSet('A backup air tank', { key: 'b', say: 'Open your bag' });
      return;
    } else {
      lessonHold(true);
      lessonSet('Use the air tank', { sel: ui.airSel ? ['#inventory [data-airuse]'] : ['#inventory [data-air]'] });
      return;
    }
  }
  if (P.lessonAir === 'spare') {
    P.lessonAir = 'done';
    g.items.airTank = Math.min(2, (g.items.airTank || 0) + 1);
    syncProfile();
    saveProfile(P);
    ui.showGains([{ kind: 'supply', id: 'airTank' }], true);
    hud.toast('Spare air tank', 'note');
  }
  lessonHold(false);
  if (!e.inSub || sub.docked || ui.anyOpen()) return;
  const n = g.subNet;
  if (n && n.phase === 'tow' && n.got && n.got.length) g.questHint = 'n'; // something in the net: it can be closed
  if (sub.o2Max && sub.o2 / sub.o2Max < 0.3 && (g.items.airTank || 0) > 0 && !g.tankFit) {
    g.questHint = g.questHint || 'r';
    g.airCallout = true;
  }
}

/* the tests (?noshell) start on the deck as before, unless they ask for the beach */
export function beachStart() {
  const P = profile,
    e = g.earl,
    K = kitOf(P),
    W = g.world;
  let x = ISLE.x0;
  while (x < ISLE.top0 - 2.2 && W.floorAt(x) > -0.5) x += 0.1; /* washed up at the water's edge, she a little up the sand */
  g.aboard = null;
  g.cabin = false;
  e.inSub = false;
  e.x = x;
  e.facing = 1;
  e.vx = e.vy = 0;
  g.ashore = { walk: 0, step: 0, hop: 0, wade: 0, saidT: 0, lie: 1 };
  placeAshore();
  g.beach = { ph: 'wake', t: 0, net: K.on.net || null };
  K.on.net = null;
  syncProfile();
  const mx = e.x + 1.75;
  originsNpc(g, 'margaretB', { kind: 'margaret', x: mx, y: W.floorAt(mx) - 0.3, face: -1, set: { dry: true, sit: true, hold: true, noRound: true } });
  if (renderer.cam) {
    renderer.cam.x = e.x + 0.9;
    renderer.cam.y = e.y + 0.6;
  }
}

export function beachOpen() {
  const B = g.beach;
  if (!B) {
    tutorWelcome();
    return;
  }
  g.camPan = { x: g.earl.x + 0.9, y: g.earl.y + 1.15, wide: 0.6 }; /* in close on the two of them, clear of the plate */
  ui.opening([], () => {
    setTimeout(() => {
      if (!g.beach) return;
      g.beach.t0 = g.time;
      converse(SCENES_T.beach, () => {
        const B2 = g.beach;
        if (!B2) return;
        B2.ph = 'net';
        g.camPan = null;
        const q = B2.net && kitOf(profile).items.find((it) => it.u === B2.net);
        if (q) ui.showGains([{ kind: 'item', id: q.id, how: 'Given' }], true);
      });
    }, 2300);
  });
}

export function beachTick(dt) {
  const B = g.beach,
    P = profile;
  if (!B || !P) return;
  const A = g.ashore,
    n = originsNpc(g, 'margaretB');
  if (n) {
    n.y = g.world.floorAt(n.x) - 0.3;
    n.face = g.earl.x >= n.x ? 1 : -1;
  }
  if (A && A.lie > 0 && B.t0 != null && g.time - B.t0 > 4.2) A.lie = Math.max(0, A.lie - dt / 3.4); /* he gets up as she starts talking */
  if (B.ph === 'net') {
    const K = kitOf(P),
      invO = shown('inventory');
    if (A) A.lie = Math.max(0, (A.lie || 0) - dt / 3.4);
    if (K.on.net && !invO && !shown('gainfx')) {
      B.ph = 'after';
      g.lesson = null;
      g.tut = null;
      syncProfile();
      saveProfile(P);
      setTimeout(
        () =>
          converse(SCENES_T.beachAfter, () => {
            g.beach = null;
            P.beachDone = true;
            saveProfile(P);
            setTimeout(tutorWelcome, 900);
          }),
        500
      );
    } else if (shown('gainfx')) {
      /* her gift's card first */
    } else if (!invO) lessonSet('Open your bag', { key: 'b', say: 'Open your bag' });
    else if (!K.on.net)
      lessonSet('Put the net on', {
        sel: [
          document.querySelector('#inventory .item-pop .lk-acts button')
            ? '#inventory .item-pop .lk-acts button'
            : `#inventory .lk-tile[data-u="${B.net}"]`
        ]
      });
    else lessonSet('Close the bag', { sel: ['#inventory .inv-close'] });
  }
  if (!g.beach && n && Math.abs(g.earl.x - n.x) > 60) originsNpcGone(g, 'margaretB');
}

export function tutorWelcome() {
  const P = profile;
  if (!P || P.tut) return;
  ui.confirmModal = true; // (5.5) answered with Start or Skip only (a tap beside it no longer dismisses it undecided), the game held still meanwhile
  ui.confirm(
    'Welcome to the tutorial',
    'This will be quick: just a look around the game.',
    'Start',
    'Skip tutorial',
    () => {
      P.tut = 'on';
      saveProfile(P);
      g.tutSaid = null;
      refreshAir();
    },
    () =>
      ui.confirm(
        'Skip the tutorial?',
        'Are you sure?',
        'Skip it',
        'Back',
        () => {
          P.tut = 'skip';
          P.lessonAir = P.lessonTrawl = P.lessonChamber = 'done';
          /* (7.6.0) every taught-once lesson */ P.tipEquip = P.tipSprint = true;
          saveProfile(P);
        },
        () => tutorWelcome()
      )
  ); // (4.12.0) skipped: no lessons or tips after it either
  {
    const cf = document.getElementById('confirm');
    cf.classList.add('welcome');
    setTimeout(() => {
      const y = cf.querySelector('.cf-yes');
      y && y.focus();
    }, 0);
  } // (6.0.19) Start is the one to press: it holds the focus, Skip sits quiet
}

export function tutorFish(dir) {
  const ax = BOAT.x + LADDER_M * dir - 3 * dir,
    ay = 5;
  let tf = g.tutFish;
  if (!tf || tf.dead || !g.fauna.list.includes(tf)) {
    // the first one starts in its place (it is out of sight below the deck); a later one comes from the far side
    const first = !g.tutFishN,
      side = Math.sign(ax - g.earl.x) || 1,
      sx = first ? ax : ax + side * 16;
    tf = g.fauna.makeFish(questGaribaldi(), sx, ay, -side, g.fauna.groupId++, true);
    tf.len = 0.22;
    tf.tutor = true;
    g.fauna.list.push(tf);
    g.tutFish = tf;
    g.tutFishN = (g.tutFishN || 0) + 1;
  }
  // it swims to its patch at a fish's pace, then hovers there
  const tt = g.time,
    hx = ax + Math.sin(tt * 0.4) * 0.9,
    hy = ay + Math.sin(tt * 0.7) * 0.3,
    dx = hx - tf.x,
    dy = hy - tf.y,
    dd = Math.hypot(dx, dy);
  if (tf.fleeT > 0) return tf; // (4.3.2) missed: it darts off for a moment, then comes back to its patch
  const k = dd > 1.5 ? Math.min(1, 0.035 / dd) : 0.05; // (4.3.4) unhurried: easy to follow and to catch
  tf.x += dx * k;
  tf.y += dy * k;
  tf.vx = dd > 1.5 ? Math.sign(dx) * 0.8 : Math.cos(tt * 0.4) * 0.15;
  tf.vy = 0;
  tf.facing = tf.vx >= 0 ? 1 : -1;
  return tf;
}

// (6.6.0) the sub trip's two garibaldi, hovering in place: one about 26 m out from the boat at 9 m, one 12 m under it.
// Caught, it stays caught (null when it is gone some other way, and a new one comes)
export function tripFish(n) {
  const ax = BOAT.x - 26 - (n === 3 ? 3 : 0),
    ay = Math.min(n === 2 ? 9 : 21, g.world.floorAt(ax) - 2.5),
    key = 'tripFish' + n;
  let tf = g[key];
  if (tf && tf.dead) {
    if (g.bag.some((s) => s.id === tf.sp.id)) return tf;
    tf = null;
  }
  if (!tf || !g.fauna.list.includes(tf)) {
    tf = g.fauna.makeFish(questGaribaldi(), ax, ay, -1, g.fauna.groupId++, true);
    tf.len = 0.22;
    tf.tutor = true;
    tf.devKeep = true;
    g.fauna.list.push(tf);
    g[key] = tf;
  }
  if (tf.fleeT > 0) return tf;
  const tt = g.time + n,
    hx = ax + Math.sin(tt * 0.4) * 0.9,
    hy = ay + Math.sin(tt * 0.7) * 0.3,
    dx = hx - tf.x,
    dy = hy - tf.y,
    dd = Math.hypot(dx, dy),
    k = dd > 1.5 ? Math.min(1, 0.035 / dd) : 0.05;
  tf.x += dx * k;
  tf.y += dy * k;
  tf.vx = dd > 1.5 ? Math.sign(dx) * 0.8 : Math.cos(tt * 0.4) * 0.15;
  tf.vy = 0;
  tf.facing = tf.vx >= 0 ? 1 : -1;
  return tf;
}

export function tutor() {
  const P = profile,
    e = g.earl;
  g.tut = null;
  g.tutForce = null;
  g.tutQuiet = false;
  g.tutFence = null;
  g.tutVig = 0;
  const focus0 = g.tutFocus;
  g.tutFocus = null; /* (7.6.82) set again by the first fish's moments */ /* (7.4.0) set again by the step that wants them */
  {
    const m0 = P && QUEST_MAIN[questsOf(P).main];
    g.questMainId = m0 ? m0.id : null;
  }
  // (6.5.6) this had slipped into the comment, so the cabin's chevrons to the computer stayed after the tutorial
  /* (6.5.0) the Log's step, for the way-aboard chevrons */ if (ui.cabin) ui.cabin.tutMark = null;
  // (4.4.0) during the tutorial the game's own prompts and the things they do are off (hud.js, cabin.js, the key
  // gate below): only the action the step asks for works, on the tutorial's own, larger button
  g.tutHidePrompts = !!P && g.mode === 'play' && tutorialOn(P);
  g.tutAction = null;
  g.tutDrag = 0;
  g.tutLadder = false; // (7.1.0) the ladder's chevrons only on a climb step
  if (!P || P.tut !== 'on' || g.mode !== 'play') return;
  {
    const m1 = QUEST_MAIN[questsOf(P).main];
    if (m1 && m1.id === 'subtrip') g.tutHidePrompts = false;
  } // (6.6.0) the sub trip is played with the game's own buttons
  const S = questsOf(P),
    m = QUEST_MAIN[S.main];
  if (!m || !TUT_IDS.has(m.id)) {
    if (P.tut === 'on' && S.main > 0) {
      P.tut = 'done';
      saveProfile(P);
      setTimeout(
        () =>
          ui.confirm(
            'Tutorial complete',
            'You know the basics now. The rest of the sea is yours to find: new jobs wait on the quest board in your journal.',
            'Start diving',
            null,
            () => {}
          ),
        600
      ); /* (6.5.0) a card to close the tutorial, not a toast that was easily missed */
    }
    return;
  }
  if (!P.tutJournal || (P.tutJTour || 0) < 4) {
    P.tutJournal = true;
    P.tutJTour = 4;
  } /* (7.6.26, owner) no journal part in the tutorial */
  const done = S.mainProg >= m.need,
    dir = Math.sign(Math.cos(BOAT.yaw || 0) || 1);
  const ladder = { x: BOAT.x + LADDER_M * dir, y: 1 },
    nearBoat = Math.abs(e.x - BOAT.x) < 14 && e.y < 4;
  const inCabin = shown('cabin'),
    invOpen = shown('inventory'),
    catOpen = shown('catalog'),
    jOpen = shown('journal'),
    shopOpen = shown('workshop');
  // (4.3.2) words drawn beside the fish: { text, col }
  const netPrompt = () => ({ text: g.toolSel !== 'net' ? 'Take out your net' : 'Swing your net' });
  let text = null,
    to = null,
    fish = null,
    prompt = null,
    spot = null,
    door = false,
    action = null,
    sellDoor = false;
  // (4.4.1) a hit area: on the moment he is in it, off only once he has been out of it for a moment, so a button
  // never blinks at the edge. offer(): the step's one action here, shown as the tutorial's button
  const Z = g.tutZones || (g.tutZones = {}),
    now = performance.now();
  const zone = (name, inside) => {
    if (inside) Z[name] = now;
    return now - (Z[name] || -1e9) < 400;
  };
  // (5.5) on a phone, with a fish in reach: the net button ringed (or the net's slot, if it is not in hand)
  // (7.7.0, owner) once he has swung the net, its ring waits: only after 10 s of a net step without a catch is it shown again
  const netWait = () => {
    if (!P.tutNetUsed) return false;
    const now = g.time;
    if (g.tutNetAsk == null || now - (g.tutNetAskLast ?? now) > 1.5) g.tutNetAsk = now;
    g.tutNetAskLast = now;
    return now - g.tutNetAsk < 10;
  };
  const netSpot = (near = false) =>
    netWait()
      ? null
      : g.catchTarget || near /* (7.6.22, owner) in the tutorial, shown as soon as he is by the fish, before any swing */
        ? g.toolSel !== 'net'
          ? { key: '1', say: 'Tap the net to take it out' }
          : { act: 'use', say: 'Tap the net to swing it' }
        : null;
  const offer = (id, say, key = 'F') => {
    action = { id, say, key };
    spot = { key, say, button: id };
  };
  const cabinTo = (id, act, say) => {
    ui.cabin.tutMark = id;
    if (zone('cabin-' + id, ui.cabin.near && ui.cabin.near() === id)) offer(act, say);
    else action = { id: act, say, key: 'F', cabinOnly: true };
  };
  const ladderZone = () => zone('ladder', !e.inSub && !g.aboard && e.y < 2.6 && e.y > -0.6 && Math.abs(e.x - BOAT.x - LADDER_M) < 1.6);
  // the steps that need a fish: the fish to go to, and what to do at it
  // (7.6.71) where a fish is on the page, for the glove to point at it
  const fishSpot = (f) => {
    const cm = renderer.cam;
    if (!f || !cm) return null;
    const kk = innerWidth / renderer.c.width,
      S0 = (wx) => ((wx - cm.x) * cm.ppm + renderer.c.width / 2) * kk,
      px = ((f.x - cm.x) * cm.ppm + renderer.c.width / 2) * kk,
      py = ((f.y - cm.y) * cm.ppm + renderer.c.height / 2) * kk,
      w = Math.max(40, (f.len || (f.sp && f.sp.len) || 0.4) * cm.ppm * kk);
    return {
      pt: [px, py, w, w * 0.6],
      inPanel: true,
      say: 'Observe',
      tap: true,
      world: true,
      side: S0(g.earl.inSub ? g.sub.x : g.earl.x) > px ? -1 : 1
    };
  }; // (7.6.79, owner) tap: the glove taps the fish itself
  const fishStep = (doWhat) => {
    const tf = tutorFish(dir),
      bd = dist(e.x, e.y, tf.x, tf.y);
    to = { x: tf.x, y: tf.y };
    fish = tf;
    if (inCabin) {
      text = 'Leave the cabin: walk to the door';
      cabinTo('door', 'outdoor', 'Out on deck');
      return;
    } // (4.3.3) arrows to the door
    if (g.aboard) {
      // (claude-polish) the trail leads to the nearer end of the deck, not down through the hull at the fish
      const ax = g.aboard.x || 0,
        endX = ax < (DECK_MIN + DECK_MAX) / 2 ? DECK_MIN - 1.2 : DECK_MAX + 1.2;
      to = { x: BOAT.x + endX * dir, y: 0.6 };
      fish = null;
      text = 'Walk off the end of the deck to jump in';
      return;
    }
    if (e.inSub) {
      text = 'Leave the sub';
      offer('leavesub', 'Leave the sub');
      spot = { key: 'leavesub', say: 'Leave the sub', button: 'leavesub' };
      /* (7.1.0) ring the sub's own leave button (its key is not F) */ return;
    }
    if (!zone('fish', bd < 2.6)) {
      text = 'Swim to the orange fish';
      // (4.3.5) how to sprint, until he has: the right mouse button held, or Shift
      // (5.6.9) sprint is taught once, on the way back up (it was ringed through the whole swim down, while the air was the worry)
      return;
    }
    doWhat(tf);
  };
  if (done) {
    // (7.6.26, owner) no claiming by hand: a step done pays out by itself a moment later (the money, and the pearls flying to
    // their counter), and the next step begins; the last one ends with the "Tutorial complete" card
    text = 'Done';
    if (!ui.anyOpen('cabin davetalk') || shown('quests')) {
      /* the cabin is a place, not a screen in the way */ if (g.autoClaimAt == null) g.autoClaimAt = g.time;
      if (g.time - g.autoClaimAt > 0.7) {
        g.autoClaimAt = null;
        ui.h.onQuestClaim && ui.h.onQuestClaim('main');
      }
    } else {
      g.autoClaimAt = null;
      spot = { sel: ['#catalog .sp-x', '#workshop-close', '#workshop .refit-x', '#inventory .inv-close', '#journal-close'] };
    } /* another screen up: point at its way out */
  } else if (m.id === 'firstfish') {
    // (4.3.4) one dive: down to the fish, observe it, catch it (the first swing misses, the next catches), back up.
    // The step is only done at the surface, so the claim is never made underwater.
    const part = firstFishPart(P);
    if (part === 3) {
      text = 'Got it. Swim up to sell it';
      /* (7.6.78, owner) each line says the action and why, in a few words */ to = { x: e.x + (e.facing || 1) * 2, y: 0.3 };
    } else {
      g.tutForce = P.tutMissed ? 'catch' : 'miss';
      // (7.6.82, owner) the first fish in moments: the chevrons lead him to it; in reach, time stops, the screen dims round the fish
      // (only it and the water round it lit) and he holds still. To observe: soft pulses of light grow from the fish, and only
      // if he has not tapped it after 3 s does the glove come; tapped, its name shows, the focus lifts for a moment and the fish
      // swims on. To catch: the chevrons again, the focus again, the net button lit; a miss lifts it while the fish flees
      if (part >= 2 && g.tutObsAt == null) g.tutObsAt = g.time;
      const gap = (g.tutObsAt != null && g.time - g.tutObsAt < 2.2) || (g.tutOops && g.time - g.tutOops < 3.5);
      fishStep(() => {
        const kind = part <= 1 ? 'observe' : 'net',
          t0 = focus0 && focus0.kind === kind && focus0.fish === fish ? focus0.t0 : g.time;
        if (kind !== 'net') g.tutNetT0 = null;
        else if (g.tutNetT0 == null) g.tutNetT0 = g.time;
        // (7.7.0, owner) he has swung the net before: let him catch it his own way; only after 10 s without it are the net's prompts shown
        const knowsNet = kind === 'net' && P.tutNetUsed && g.time - (g.tutNetT0 ?? g.time) < 10;
        if (!gap && !knowsNet && !(kind === 'net' && (g.capture || g.bag.length))) {
          g.tutFocus = { kind, fish, t0 };
          g.tutVig = 1;
        } // (7.6.82) the swing itself runs in moving time, so the catch can play out
        if (part <= 1) {
          text = 'Tap the fish';
          offer('observe', 'Observe', 'obs');
          spot = g.time - t0 > 0.5 ? fishSpot(fish) : null; /* (7.6.87, owner) the tap cue almost at once, as phone games do */
        } // (7.6.71, owner) no eye button: a tap on the fish observes it
        else if (g.tutOops && g.time - g.tutOops < 3.5) {
          text = 'It got away. Try again';
          prompt = { text: 'It got away. Try again', col: '#f2c7a0' };
        } else if (gap) {
          text = 'Now catch it';
        } else if (knowsNet) {
          text = 'Catch it';
        } else {
          text = g.toolSel !== 'net' ? 'Take out your net' : 'Swing your net';
          prompt = netPrompt();
          spot = spot || netSpot(true);
          if (spot) prompt = null; /* (5.5.3) the ringed button and its words say it already */
        }
      });
      if (text === 'Swim to the orange fish') text = 'Swim down to the orange fish under the boat';
    }
  } else if (m.id === 'sell') {
    if (!P.tutJournal) {
      const qOpen = shown('quests');
      text = qOpen ? 'Turn to the Journal' : 'Open your journal: every animal you observe is kept there';
      spot = jOpen ? null : qOpen ? { sel: ['#booktabs [data-t="journal"]'], say: 'Journal' } : { act: 'journal', say: 'Open your journal' };
    } // (7.1.0) from the Quests page, its tab
    else if (jOpen && (P.tutJTour || 0) < 4) {
      // (4.12.2) a short look round the journal before it is closed
      // (7.4.26, owner) the list, then the animal's page (the card on the left page, pointing across), then he opens All
      // himself, and only then is it said what All is
      const k = P.tutJTour || 0,
        allOn = !!document.querySelector('#journal .tabs [data-tab="all"].on');
      text = 'Your journal';
      if (k === 2 && allOn) {
        P.tutJTour = 3;
        saveProfile(P);
      }
      spot =
        k === 0
          ? { sel: ['#journal-list .jcell'], card: { id: 'jtour', text: 'Every animal you observe is drawn here. Tap one to read about it.' } }
          : k === 1
            ? {
                sel: ['#journal-detail'],
                card: {
                  id: 'jtour',
                  side: 'left',
                  text: 'This page shows the animal you chose: where it lives, how big it grows, where you first saw it.'
                }
              }
            : k === 2
              ? ((text = 'Open All'), { sel: ['#journal .tabs [data-tab="all"]'], say: 'All' })
              : {
                  sel: ['#journal .tabs [data-tab="all"]'],
                  card: { id: 'jtour', text: '“All” shows every animal in the sea, the ones still to find in shadow.' }
                };
    } else if (jOpen) {
      text = 'Close the journal';
      spot = { sel: ['#journal-close'], act: 'journal', say: 'Close the journal' };
    } else if (shopOpen) {
      text = 'Sell your catch';
      spot = { sel: ['#workshop button[data-act="sellall"]:not([disabled])', '#workshop [data-act="sellone"]'], say: 'Sell all' };
    } else if (!g.bag.length && !g.subTank.length) {
      // sold already, or lost it: another fish, then sell that one
      fishStep(() => {
        text = 'Your bag is empty: net another fish to sell';
        prompt = netPrompt();
        spot = spot || netSpot();
        if (spot && g.catchTarget) prompt = null; /* (5.5.3) the ringed button and its words say it already */
      });
    } else if (inCabin) {
      text = 'Leave the cabin, then jump in beside the boat';
      cabinTo('door', 'outdoor', 'Out on deck');
    } else if (g.aboard) {
      text = 'Jump in beside the Margaret: you sell from the water';
      to = ladder;
    } else if (!zone('boat', nearBoat)) {
      text = 'Bring your catch up beside the Margaret';
      to = ladder;
    } else {
      const wx = BOAT.x + 4.5 * dir; // (7.1.0) the winch is used where it is: led there first, then offered
      sellDoor = true;
      /* (7.6.62, owner) its frame glows */ if (Math.abs(e.x - wx) >= 1.6) {
        text = 'Swim to the Sell door at the stern';
        to = { x: wx, y: 0.4 };
      } // (7.5.0, owner) at the door itself, not the ladder beside it
      else {
        text = 'Tap the Sell door: your catch becomes cash';
        offer('sell', 'Sell your catch', 'U');
      }
    }
  } else if (m.id === 'buy') {
    // the cheapest piece of gear he can afford at Bayside, to point at
    const pick = Object.values(ITEMS)
      .filter((it) => it.shop === 'catalog' && it.price > 0 && it.price <= (P.cash || 0) && !ownsItem(P, it.id))
      .sort((a, b) => a.price - b.price)[0];
    if (!pick && !catOpen && !g.bag.length) {
      fishStep(() => {
        text = 'Not enough cash for gear yet: net another fish and sell it';
        prompt = netPrompt();
        spot = spot || netSpot();
        if (spot && g.catchTarget) prompt = null; /* (5.5.3) the ringed button and its words say it already */
      });
    } else if (!pick && !catOpen) {
      if (g.aboard || !zone('boat', nearBoat)) {
        text = 'Not enough cash for gear yet: sell your catch first';
        to = ladder;
      } else if (shopOpen) spot = { sel: ['#workshop button[data-act="sellall"]:not([disabled])'], say: 'Sell all' };
      else {
        text = 'Sell your catch first';
        offer('sell', 'Sell your catch', 'U');
      }
    } else if (catOpen) {
      // (9.9.0) Margaret's Hut, its screen in the kit: the thing he can afford lit, then its Buy
      const sel = [];
      if (pick) {
        const cell = document.querySelector(`#catalog .sp-cell[data-k="item:${pick.id}"]`);
        if (cell && cell.classList.contains('sel')) sel.push('#catalog .sp-buy[data-buy^="item:"]:not([disabled])');
        else if (cell) sel.push(`#catalog .sp-cell[data-k="item:${pick.id}"]`);
        else
          sel.push(
            `#catalog .sp-tab[data-tab="${{ suit: 'gear', fins: 'gear', tank: 'gear', bag: 'gear', net: 'net', cam: 'gear' }[pick.kind] || 'gear'}"]`
          );
      } /* (9.10.1) the four tabs: a camera is under Gear */
      text = pick ? `Buy the ${pick.name.toLowerCase()} for ${money(pick.price, false)}` : 'Not enough cash yet: sell more catch first';
      spot = pick
        ? { sel, say: `Buy a piece of gear (the ${pick.name.toLowerCase()} is ${money(pick.price, false)})`, confirm: 'Confirm the purchase' }
        : null;
    } else if (inCabin) {
      text = 'Leave the cabin: walk to the door';
      cabinTo('door', 'outdoor', 'Out on deck');
    } else if (g.aboard) {
      const ax = g.aboard.x || 0,
        endX = ax < (DECK_MIN + DECK_MAX) / 2 ? DECK_MIN - 1.2 : DECK_MAX + 1.2;
      to = { x: BOAT.x + endX * dir, y: 0.6 };
      text = 'Walk off the end of the deck to jump in';
    } // (9.9.0) gear is bought at Margaret's Hut, under the boat
    else {
      // (9.9.0, owner: "buy things from Margaret's Hut") down the anchor chain to the hut, and its door
      const door = hutDoor();
      if (door) {
        to = door;
        text = "Swim down to Margaret's Hut: it sells better gear";
        if (zone('hut', nearHut())) {
          offer('shop', "Margaret's Hut");
          text = "Tap the hut's door to trade";
        }
      }
    }
  } else if (m.id === 'wear') {
    const Kit = P.kit || { items: [], on: {} },
      worn = new Set(Object.values(Kit.on || {}));
    const it = Kit.items.find((q) => q.paid && !worn.has(q.u)),
      name = it ? 'the ' + ITEMS[it.id].name.toLowerCase() : 'what you bought';
    const canChange = !!(ui.h.canChangeGear && ui.h.canChangeGear()); // (4.3.6) gear is changed aboard (deck, cabin, sub); in the water it only shows
    if (!canChange) {
      // in the water: aboard first. If the inventory is up, its close button is the way out (nothing else works)
      text = 'Climb aboard the Margaret to change your gear';
      to = ladder;
      spot = invOpen ? { sel: ['#inventory .inv-close'], act: 'inventory' } : null;
      g.tutLadder = !invOpen;
      if (!invOpen && ladderZone()) offer('climb', 'Climb aboard');
    } else if (invOpen) {
      text = `Put on ${name}`;
      spot = {
        sel: it
          ? [
              `#inventory [data-lk="on:${it.u}"]`,
              `#inventory .item-pop .ip-close`,
              `#inventory .lk-tile[data-u="${it.u}"]`,
              '#inventory [data-invtab="gear"]:not(.on)'
            ]
          : [],
        say: `Tap ${name}, then Put it on`
      };
    } else {
      text = 'Open your bag and put on what you bought';
      spot = { act: 'inventory', say: 'Open your bag' };
    }
  } else if (m.id === 'subtrip') {
    // (7.4.0, owner) the sub trip keeps him on task: the interact button shows only what the step needs, and the water
    // past the trip's fish gently turns him back
    g.tutQuiet = true;
    g.tutFence = { x0: BOAT.x - 48, x1: BOAT.x + 28, y1: 42 };
    const sn = S.seen,
      part = sn.st || 0,
      sub = g.sub,
      ap = g.autopilot,
      set = (n) => {
        if ((sn.st || 0) < n) {
          sn.st = n;
          saveProfile(P);
        }
      };
    const inReach = () => {
      const T = findTarget();
      return !!(T && T.kind === 'board');
    };
    const toSub = () => {
      to = { x: sub.x, y: sub.y };
      text = 'Get in the sub: it goes deeper than you can swim';
      g.tutVig = 1;
      /* (7.4.26, owner) the screen's edges darkened until he is in */ if (inReach()) spot = { key: 'f', say: 'Get in' };
    };
    const offDeck = () => {
      const ax = g.aboard.x || 0,
        endX = ax < (DECK_MIN + DECK_MAX) / 2 ? DECK_MIN - 1.2 : DECK_MAX + 1.2;
      to = { x: BOAT.x + endX * dir, y: 0.6 };
      text = 'Walk off the end of the deck to jump in';
    };
    if (inCabin) {
      text = 'Out on deck';
      cabinTo('door', 'outdoor', 'Out on deck');
    } else if (part === 0) {
      if (e.inSub) set(1);
      else if (g.aboard) offDeck();
      else toSub();
    } else if (part === 1) {
      // drive to the fish, sprinting
      const F2 = tripFish(2);
      fish = F2;
      to = { x: F2.x, y: F2.y };
      if (!e.inSub) {
        if (g.aboard) offDeck();
        else toSub();
      } else {
        text = 'Drive to the fish';
        /* (6.6.0) the stick needs no teaching: no ring round it */ if (dist(sub.x, sub.y, F2.x, F2.y) < 8) set(2);
      }
    } else if (part === 2) {
      const F2 = tripFish(2);
      fish = F2;
      if (e.inSub) {
        text = 'Leave the sub';
        offer('leavesub', 'Leave the sub');
        spot = { key: 'leavesub', say: 'Leave the sub', button: 'leavesub' }; /* (7.1.0) ring the sub's own leave button (its key is not F) */
      } else set(3);
    } else if (part === 3 || part === 4) {
      // net the fish, then the one below
      const F = tripFish(part === 3 ? 2 : 3);
      // (7.7.0, owner) out of the sub for these fish nothing may go wrong: his air never falls below about 3 s, and a sprint
      // that is cooling down is given one charge (once), so he can always reach the fish and get back
      if (!e.inSub && !g.aboard) {
        const floor = 3 * (e.o2Mul || 1) * (g.airMul || 1) * 1.5;
        if (e.o2 < floor) e.o2 = Math.min(e.o2Max || floor, floor);
        if (!P.tutSprintGift) {
          const A = currentAbility(),
            q = A && A.inst;
          if (A && A.speed && q && !(q.load > 0) && (cooldownLeft(P) > 0 || minLeft(P) > 0)) {
            q.load = 1;
            P.abilMinAt = 0;
            P.tutSprintGift = true;
            saveProfile(P);
          }
        }
      }
      if (tripCaught(F)) set(part + 1);
      else if (e.inSub) {
        text = 'Leave the sub';
        offer('leavesub', 'Leave the sub');
        spot = { key: 'leavesub', say: 'Leave the sub', button: 'leavesub' }; /* (7.1.0) ring the sub's own leave button (its key is not F) */
      } else {
        fish = F;
        to = { x: F.x, y: F.y };
        text = part === 3 ? 'Net the fish' : 'Net the one below';
        // (7.5.0, owner) once, on the way down to the first fish: the sprint, lit on its own button
        const AB = currentAbility();
        if (abilityState(g).activeT > 0 && AB && AB.speed && !P.tutSprint) {
          P.tutSprint = true;
          saveProfile(P);
        }
        if (part === 3 && !P.tutSprint && AB && AB.speed && cooldownLeft(P) <= 0 && dist(e.x, e.y, F.x, F.y) > 5) {
          text = 'Your skill: tap it to swim faster';
          spot = { key: 'ability', say: 'Sprint' };
        } else if (dist(e.x, e.y, F.x, F.y) < 2.6) {
          prompt = netPrompt();
          spot = netSpot();
          if (spot && g.catchTarget) prompt = null;
        }
      }
    } else if (part === 5) {
      // the sub is far above: call it to him, and get in
      if (e.inSub) set(6);
      else if ((ap && ap.state === 'coming') || dist(e.x, e.y, sub.x, sub.y) < 9) toSub();
      else {
        text = 'Call the sub: it comes to you';
        spot = { key: 'c', say: 'Call the sub' };
      }
    } else if (part === 6) {
      // (7.6.26, owner) the catch into the sub's tank: open it, drag a fish in (a ghost hand shows how, again
      // and again, until he does), tap it, read its card (what the tick means), close the room
      const tankO = !!(ui.tankOpen && ui.tankOpen()),
        TR = ui.tankRoom,
        inTank = g.subTank.some((q) => !q.pile && SPECIES_BY_ID[q.id]),
        cardOpen = !!(TR && TR.openKey);
      if (!e.inSub) toSub();
      else if (!tankO) {
        if (P.tutTankCard) set(7);
        else {
          g.tutVig = 1;
          text = "Put your catch in the sub's tank";
          offer('tank', 'Open the tank room', 'T');
        }
      } else if (!inTank) {
        text = 'Drag a fish from your bag into the tank';
        g.tutDrag = 1;
        spot = null; /* only the ghost hand: no second pointer */
      } else if (!P.tutTankCard && !cardOpen) {
        text = 'Tap the fish in the tank';
        {
          const fp = ui.tankRoom && ui.tankRoom.fishPoint(g);
          spot = fp ? { pt: fp, inPanel: true } : { sel: ['#tankroom .tr-zone[data-z="tank"]'], light: true };
        }
      } /* (7.6.68, owner) the glove at the fish itself, following it as it swims (it pointed at the tank's corner) */
      else if (!P.tutTankCard) {
        text = 'Its card';
        spot = {
          sel: ['#tankroom .tr-card'],
          card: {
            id: 'tankcard',
            side: 'left',
            text: 'Its card: what it is, where you caught it, how deep it lives and how it is doing. Animals from the shallows live happily in this tank. An animal from deep water dies at the surface unless it goes into a pressure chamber; its card says so.'
          }
        };
      } else {
        text = 'Close the tank room';
        spot = { sel: ['#tankroom .tr-close'] };
      }
    } else {
      // home on the autopilot
      if (sub.docked && e.inSub) {
        questEvent(P, 'subTrip');
        saveProfile(P);
      } else if (!e.inSub) toSub();
      else if (g.homeRun) text = 'The autopilot takes you home';
      else {
        text = 'Autopilot home: the sub drives itself back';
        spot = { key: 'c', say: 'Autopilot home' };
      }
    }
  }
  g.tut = { text, to, fish, prompt, spot, door, sellDoor };
  // (4.3.8) the instruction has its own line at the left (tutspot.js), so the game's own messages at the top are
  // never held back by it. None while the quests are open: the arrow at Claim is enough.
  if (ui.anyOpen('cabin') && !(catOpen && m && m.id === 'buy') && !(m && m.id === 'subtrip' && ui.tankOpen && ui.tankOpen()))
    // (4.4.1) nor over any open screen (the journal, the shop, ...): its arrow says it; (5.6.9) the shop on a phone keeps a short line over it, as
    // nothing else says why
    g.tut.text = null; /* (7.6.26) the tank room keeps its line: it is a lesson there */
  g.tutAction = action;
}

export function tutGated(k) {
  if (g && g.lesson && g.frozen) return !(g.lesson.allow || new Set()).has(k) && k !== 'settings';
  if (g && g.mode === 'play' && g.tutAction && g.tutAction.id === 'observe') return k !== String(g.tutAction.key).toLowerCase() && k !== 'settings';
  /* (7.6.79, owner) until the fish is observed, the tap on it is the one thing that works: no net, no skill, no hand */ return !!(
    g &&
    g.mode === 'play' &&
    g.tutHidePrompts &&
    !TUT_ALWAYS.has(k)
  );
}

// as deckInput's door zone
// (4.4.1) the tutorial's actions, done directly (not through whatever the game is aiming at, which can change frame
// to frame): observe the tutorial fish, sell, climb aboard, into the cabin, the shop, back out on deck, out of the sub
// (7.6.26, owner) a drag taught as real tutorials do: a pale hand presses on the bag, carries a ghost of the fish across
// to the tank and lets go, over and over, until he does it himself
export function tutDragGhost() {
  let el = document.getElementById('tut-drag');
  const room = document.getElementById('tankroom');
  const on = !!(g.tutDrag && room && !room.hidden),
    A = on && room.querySelector(`.tr-zone[data-z="${g.tutDrag === 'pile' ? 'pile' : 'bag'}"]`),
    B = on && room.querySelector('.tr-zone[data-z="tank"]');
  if (!on || !A || !B) {
    if (el) el.hidden = true;
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'tut-drag';
    el.innerHTML = '<i class="td-fish"></i><img class="td-hand" src="assets/ui/icons/tut-point.png" alt="">';
    room.appendChild(el);
  } else if (el.parentNode !== room) room.appendChild(el);
  const ra = A.getBoundingClientRect(),
    rb = B.getBoundingClientRect(),
    rr = room.getBoundingClientRect();
  const ax = ra.left + ra.width / 2 - rr.left,
    ay = ra.top + ra.height * 0.55 - rr.top,
    bx = rb.left + rb.width * 0.55 - rr.left,
    by = rb.top + rb.height * 0.45 - rr.top;
  el.hidden = false;
  el.style.setProperty('--ax', ax + 'px');
  el.style.setProperty('--ay', ay + 'px');
  el.style.setProperty('--bx', bx + 'px');
  el.style.setProperty('--by', by + 'px');
  const f = g.tutDrag === 'pile' ? g.subTank.find((q) => q.pile && SPECIES_BY_ID[q.id]) : g.bag.find((q) => SPECIES_BY_ID[q.id]);
  if (f && el.dataset.fish !== String(f.id)) {
    el.dataset.fish = String(f.id);
    const c = speciesIcon(SPECIES_BY_ID[f.id], 120, 70);
    if (c) el.querySelector('.td-fish').style.backgroundImage = `url(${c.toDataURL()})`;
  }
}

export function runTutAction(id) {
  const a = g && g.tutAction;
  if (!a || a.id !== id || a.cabinOnly) return false;
  const tf = g.tutFish;
  if (id === 'observe' && tf && !tf.dead) interact({ kind: 'creature', sp: tf.sp, c: tf, x: tf.x, y: tf.y }, false);
  else if (id === 'sell') ui.openShop('sell', ['sell']);
  else if (id === 'climb') boardDeck();
  else if (id === 'cabin') useStation('door');
  else if (id === 'shop')
    ui.toggleCatalog(true, 'bayside'); // (9.9.0) Margaret's Hut
  else if (id === 'outdoor') ui.toggleCabin(false);
  else if (id === 'leavesub') leaveSub();
  else if (id === 'tank') ui.toggleTank && ui.toggleTank(true);
  else return false;
  audio.ready && audio.click();
  return true;
}
