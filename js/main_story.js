// (10.8.0) The story's hooks into play (a part of js/main.js, moved here by tools/move_functions.cjs): which step is on,
// the talk player, handing a step in, who follows him, the chart's pencil marks, the story's weather.
import { Q as questsOf, MAIN as QUEST_MAIN } from './quests.js';
import { STORY_IDS, storyOf, WHO, PEOPLE, PACE, val, giverPlace, IDLE, SCENES as SCENES_T } from './story.js';
import { placer, originsAfter, originsTick, nearPerson, templeTick, JUNE_X } from './origins.js';
import { saveProfile } from './economy.js';
import { kitOf, mk as mkItem } from './items.js';
import { blockadeTick } from './blockade.js';
import { MYST, groundAt } from './mysteries.js';
import { profile, g, ui, PORTRAIT, withName, say, hud, ORIG, PEOPLE_MARKS, P_chartNew, STORM_STEPS } from './main.js';

export function peopleMarks() {
  const st = profile && profile.story,
    W = g && g.world;
  if (!st || !st.marks || !W) return null;
  const out = [];
  for (const m of PEOPLE_MARKS) {
    if (!st.marks[m.id]) continue;
    const q = placer(W, m.id);
    if (q) out.push({ ...m, x: q.x, y: Math.max(0, q.y) });
  }
  return out;
}

export function noteMark(goal) {
  const st = profile && profile.story,
    W = g && g.world;
  if (!st || !goal || !W) return;
  const M = st.marks || (st.marks = {});
  for (const m of PEOPLE_MARKS) {
    if (M[m.id]) continue;
    const q = placer(W, m.id);
    if (q && Math.hypot(goal.x - q.x, goal.y - q.y) < Math.max(40, (q.r || 8) + 20)) {
      M[m.id] = true;
      P_chartNew();
    }
  }
}

/* (9.7.0, owner: "mainly for the quest parts... used rarely") only Ossie's death, the ambush, the fleet and the cage, clearing at the radio */
export function weatherWant() {
  if (g.weatherTest != null) return g.weatherTest; // tests hold a weather
  let w = 0;
  const st = profile ? QUEST_MAIN[questsOf(profile).main] : null;
  if (st && STORM_STEPS[st.id] != null) w = STORM_STEPS[st.id];
  return w; /* (9.7.0, owner: "dying won't overcast") no weather after a death or while marked */
}

/* how finely the world is drawn on a phone, in the page's points (9.13.8). The `?sharp` trial of 10.4.1 is gone. */
export function storyNow() {
  const P = profile;
  if (!P || g.mode !== 'play') return null;
  const S = questsOf(P),
    m = QUEST_MAIN[S.main];
  return m && STORY_IDS.has(m.id) ? { P, S, m, story: storyOf(P) } : null;
}

/* (9.12.5) at a sentence's start, capitalised */
// a talk: its beats played on the plate. Lines by one person are boxes turned with Continue; the diver's replies are the
// plate's own buttons (one or two); a reply that matters is remembered on the story
// (9.12.2, owner) moments in the world inside a talk. 'watcher': the view pulls back from Margaret's door in time to see a
// small sub slipping away from behind her hut (somebody saw her show the cloth). Returns how long the talk waits
export function storyBeat(name) {
  if (name === 'watcher' && g.world) {
    const H = placer(g.world, 'hut');
    if (!H) return 0;
    g.watcher = { x: H.x + 4, y: H.y - 3.4, t0: g.time };
    g.camPan = { x: H.x + 7, y: H.y - 3.5, wide: 1.45 };
    setTimeout(() => {
      g.camPan = null;
    }, 4600);
    setTimeout(() => {
      g.watcher = null;
    }, 7500);
    return 4200;
  }
  return 0;
}

export function converse(beats, done) {
  const story = storyOf(profile),
    B = (beats || []).slice();
  let i = 0;
  const next = () => {
    if (i >= B.length) {
      done && done();
      return;
    }
    if (B[i][0] === 'E') {
      const ms = storyBeat(B[i][1]);
      i++;
      setTimeout(next, ms || 0);
      return;
    } /* (9.12.2) a moment in the world between plates */
    // (9.29.0, owner: the talk is the interface) ['A', 'shop', key] ends the talk and opens that shop; ['A', 'pay', [beats]]
    // hands in the cash step now if he has the money (its outro plays), else says the beats ("Nice try...")
    if (B[i][0] === 'A') {
      const a = B[i];
      i++;
      if (a[1] === 'shop') {
        i = B.length;
        done && done();
        ui.toggleCatalog(true, a[2] || 'bayside');
        return;
      }
      if (a[1] === 'pay') {
        const Nw = storyNow();
        if (Nw && Nw.story.taken[Nw.m.id] && Nw.S.mainProg >= (Nw.m.need || 0)) {
          i = B.length;
          done && done();
          const L = val(Nw.m.outro, Nw.story),
            go = () => storyHandIn(Nw.m);
          if (L && L.length) converse(L, go);
          else go();
          return;
        }
        if (Array.isArray(a[2])) B.splice(i, 0, ...a[2]);
      }
      next();
      return;
    }
    let who = null,
      lines = [];
    // (9.12.1) 'N' narration, 'T' the diver's thought, 'G' the Old One in hieroglyphs: ['G', what he understands, the signs]
    const faceOf = (bt) => (bt[0] === 'G' ? '' : bt[2] || '');
    const glyphs = [];
    let face = '';
    while (
      i < B.length &&
      B[i][0] !== 'y' &&
      B[i][0] !== 'y!' &&
      B[i][0] !== 'y?' &&
      B[i][0] !== 'E' &&
      B[i][0] !== 'A' &&
      (who === null || (B[i][0] === who && faceOf(B[i]) === face))
    ) {
      who = B[i][0];
      face = faceOf(B[i]);
      lines.push(withName(B[i][1]));
      glyphs.push(B[i][0] === 'G' ? B[i][2] || '' : '');
      i++;
    } /* (8.3.3) a change of face starts a new plate */
    if (who === null) {
      who = (B.slice(i + 1).find((b) => b[0] !== 'y' && b[0] !== 'y!' && b[0] !== 'y?' && b[0] !== 'E' && b[0] !== 'A') || [])[0] || 'y';
      lines = ['...'];
    }
    let acts = [['Go on', next]];
    // (9.12.2, owner: "pointless options... makes the player feel like they have choices") 'y?': the second reply
    // leaves; the talk ends there, unfinished, and plays again from the start on the next visit
    if (i < B.length && B[i][0] === 'y?') {
      const r = B[i];
      i++;
      acts = [
        [withName(r[1]), next],
        [
          withName(r[2]),
          () => {
            g.talkWho = null;
          }
        ]
      ];
    } else if (i < B.length && (B[i][0] === 'y' || B[i][0] === 'y!')) {
      const r = B[i];
      i++;
      acts =
        r[0] === 'y'
          ? r.slice(1, 4).map((t) =>
              Array.isArray(t)
                ? [
                    withName(t[0]),
                    () => {
                      B.splice(i, 0, ...t.slice(1));
                      next();
                    }
                  ]
                : [withName(t), next]
            ) /* (9.29.0, owner: "will need more lines here depending on options") a reply may carry its own answer, said before the talk goes on */
          : r.slice(1, 4).map(([t, flag, v, red, then]) => [
              withName(t),
              () => {
                story[flag] = v;
                if (Array.isArray(then)) B.splice(i, 0, ...then);
                next();
              },
              red === 'red'
            ]);
    } /* (8.3.3) up to three replies; one that cannot be taken back is marked red */
    else if (i >= B.length) acts = [['Go on', next]];
    const kind = who === 'N' ? 'narrate' : who === 'T' ? 'think' : who === 'G' ? 'glyph' : null;
    const id = who === 'G' ? 'oldone' : who === 'N' || who === 'T' ? 'y' : WHO[who] || who,
      W = who === 'T' ? { name: (profile && profile.name) || 'You' } : who === 'N' ? { name: '' } : PEOPLE[id] || { name: '' };
    {
      const at = id !== 'y' && g.world ? giverPlace(g.world, id) : null;
      g.talkWho = { id, name: W.name, at: at ? { x: at.x, y: at.y - 1.6 } : null };
    } /* (8.3.0) their name is written over them in the water while they talk */
    ui.storyTalk({
      who: W.name,
      kind,
      glyphs,
      dave: id === 'dave',
      pace: (who === 'G' ? PACE.x : PACE[who]) || 1 /* (9.7.0) */,
      portrait: PORTRAIT[id]
        ? `assets/people/${PORTRAIT[id]}${/b/.test(face || '') || (id === 'finn' && !story.lipTalk) ? '_b' : ''}.png` /* (8.3.3, owner: people change) Finn grins until the lip at 1,000 m and is frightened after; Kade and Margaret change on their marked lines */
        : null,
      lines,
      danger: /r/.test(face || '') || (face === 'b' && id === 'kade') /* (8.9.2) 'rb': a threat said with the second face (Ellis, ashamed) */,
      end: acts.length === 1 ? acts[0] : null,
      choice: acts.length > 1 ? acts : null
    });
  };
  next();
}

export function storyTake(m) {
  const N = storyNow();
  if (!N) return;
  N.story.taken[m.id] = true;
  N.story.stepDeaths = 0;
  if (m.mark) (N.story.marks || (N.story.marks = {}))[m.mark] = 1;
  saveProfile(N.P);
}

export function storyAt(who) {
  {
    const st0 = profile && storyOf(profile);
    if (who === 'crab' && st0 && st0.end != null && !st0.crabGave) {
      converse(SCENES_T.crabEnd, () => {
        st0.crabGave = true;
        const K = kitOf(profile),
          q = mkItem('h_crab');
        q.isNew = true;
        K.items.push(q);
        hud.toast("The crab's house", 'big');
        saveProfile(profile);
      });
      return true;
    }
  } /* (8.6.1, owner) when the story is over the crab gives him its helmet and rides along: "Take the house. I'll ride." (asked before the step, as there is none left) */
  const N = storyNow();
  if (!N) return false;
  const { S, m, story } = N;
  const ready = story.taken[m.id] && S.mainProg >= m.need,
    back = val(m.back, story);
  if (ready && back === who) {
    const go = () => storyHandIn(m),
      lines = val(m.outro, story);
    if (lines && lines.length) converse(lines, go);
    else go();
    return true;
  } // a job handed back
  if (!story.taken[m.id] && m.giver === who) {
    converse(val(m.intro, story), () => storyTake(m));
    return true;
  } // a job to take
  if (story.taken[m.id] && !ready && m.visit && (back === who || (!back && m.giver === who))) {
    converse(val(m.visit, story));
    return true;
  } // (9.29.0, owner) back before it is done: a talk of its own (her shop, paying, a hint)
  const idle = IDLE[who];
  if (!idle) return false; // nothing for him: one line, the next each time
  story.idleN = (story.idleN || 0) + 1;
  say(withName(idle[story.idleN % idle.length]), placer(g.world, '@' + who) || 'earl');
  return who !== 'kade' && who !== 'dave';
}

// a job handed in: its pay (through the quest claim, so money and experience go as every quest's do), what it leaves
// behind, and what follows straight on (the same person's next job)
export function storyHandIn(m) {
  const P = profile,
    story = storyOf(P);
  if (m.perDeath && story.stepDeaths) ORIG.cash(m.perDeath * story.stepDeaths);
  ui.h.onQuestClaim('story');
  if (m.owed != null) story.owed = m.owed;
  if (m.after) originsAfter(g, story, m.after, ORIG);
  /* (8.4.0, owner) the gun is his to keep: it was taken back after each fight */
  saveProfile(P);
  storyFollow(m);
}

export function storyFollow(prev) {
  const N = storyNow();
  if (!N) return;
  const { m, story } = N;
  if (m.giver && m.giver === val(prev.back, story) && !story.taken[m.id])
    setTimeout(() => {
      const N2 = storyNow();
      if (N2 && N2.m.id === m.id && !ui.storyTalkOpen()) storyAt(m.giver);
    }, 700); // the same person goes straight on
}

export function juneLamp() {
  return false;
}

// each frame: the Log's words, a branch not his, steps nobody gives, the marks over people, who is near, the step's event
export function storyTick() {
  const N = storyNow();
  if (!N) {
    g.storyMarks = null;
    g.storyNear = null;
    g.storyGoal = null;
    {
      const s0 = profile && profile.story;
      if (s0 && s0.end != null && !s0.crabGave && g.mode === 'play' && g.world) {
        const np = ui.storyTalkOpen() ? null : nearPerson(g, s0),
          q = placer(g.world, '@crab');
        g.storyNear = np && np.who === 'crab' ? np : null;
        g.storyMarks = q ? [{ x: q.x, y: q.y - 1.6, k: '!' }] : null;
        g.storyGoal = q ? { x: q.x, y: q.y, who: 'crab' } : null;
      }
    } /* (8.6.1) the story over, one thing is left: the crab has something for him */
    if (profile && g.mode === 'play' && g.world && !g.frozen && !g.storyScene && !ui.anyOpen() && !(ui.storyTalkOpen && ui.storyTalkOpen())) {
      /* (9.23.0) the tin boat on the plain: near it, once in his life, it is held up as itself, without words */
      const M = profile.myst || (profile.myst = {}),
        e0 = g.earl;
      const bx0 = e0.inSub && g.sub ? g.sub.x : e0.x,
        by0 = e0.inSub && g.sub ? g.sub.y : e0.y; /* the plain is sub country: from the sub too */
      if (!M.boat && Math.abs(bx0 - MYST.tinboat) < (e0.inSub ? 4.5 : 2.2) && Math.abs(by0 - groundAt(g.world, MYST.tinboat)) < (e0.inSub ? 5 : 3)) {
        M.boat = Date.now();
        saveProfile(profile);
        ui.found({ img: 'assets/mystery/tinboat_held.png', cap: '' });
      }
    }
    if (profile && g.mode === 'play' && g.world)
      templeTick(
        g,
        profile,
        null,
        profile.story || { taken: {} },
        g.realDt || 1 / 60,
        ORIG
      ); /* (9.16.0) the door, tunnel and gateway work with the story over */
    return;
  }
  const { P, S, m, story } = N,
    W = g.world;
  if (m.cond && !m.cond(story)) {
    S.main++;
    S.mainProg = 0;
    saveProfile(P);
    return;
  } // the other ending's step
  if (m.textFn) m.text = m.textFn(story);
  if (m.helpFn) m.help = m.helpFn(story);
  if (!m.giver && !story.taken[m.id]) storyTake(m);
  const ready = story.taken[m.id] && S.mainProg >= m.need,
    back = val(m.back, story),
    who = ready ? back : !story.taken[m.id] ? m.giver : null,
    at = who ? giverPlace(W, who) : null;
  g.storyMarks = at ? [{ x: at.x, y: at.y - 1.6, k: ready ? '?' : '!' }] : null;
  g.storyGoal = at ? { x: at.x, y: at.y, who } : (m.mark && !ready && placer(W, m.mark)) || null;
  noteMark(
    g.storyGoal
  ); /* (8.7.0, owner) where the main story wants him next: its person, or the place a step sends him to. The chart shows it with the main story's compass; the radar with a bone tick */
  if (ready && !back && !g.handingIn && !ui.storyTalkOpen()) {
    g.handingIn = true;
    setTimeout(() => {
      g.handingIn = false;
      const N2 = storyNow();
      if (!N2 || N2.m.id !== m.id) return;
      const L = val(m.outro, story);
      if (L && L.length && story.outroSaid !== m.id && !ui.storyTalkOpen()) {
        story.outroSaid = m.id;
        converse(L, () => storyHandIn(m));
      } else if (!ui.storyTalkOpen()) storyHandIn(m);
    }, 400);
  } /* (10.0.0) a step that finishes where it happens now plays its outro there first (Finn's lamp at the lip, the door throwing him back, the net tearing): these were written and never played. Said once (story.outroSaid), then handed in */
  originsTick(g, P, m, story, g.realDt || 1 / 60, ORIG);
  if (SCENES_T.blockadeRing) blockadeTick(g, P, m, story, g.realDt || 1 / 60, ORIG); /* (10.0.0) the blockade at the trench's mouth: js/blockade.js */
  if (story.gun && !story.gunGot) {
    story.gunGot = true;
    const K = kitOf(P);
    let q = K.items.find((x) => x.id === 'squidgun');
    if (!q) {
      q = mkItem('squidgun');
      q.isNew = true;
      K.items.push(q);
    }
    K.on.net = q.u;
    g.toolSel = 'net';
    hud.toast('Squid Gun 2000', 'big');
    saveProfile(P);
  } /* (8.4.0, owner) lent for the first fight and never asked back: it goes into his hand in the net's place (the net he had is in the locker) */
  g.storyNear = ui.storyTalkOpen() ? null : nearPerson(g, story);
  // the island's two are met by walking up to them
  if (g.ashore && !ui.storyTalkOpen() && !(g.ashore.metT > g.time)) {
    const e = g.earl;
    if (Math.abs(e.x - JUNE_X) < 0.7 && who === 'june') {
      g.ashore.metT = g.time + 6;
      storyAt('june');
    }
  }
}
