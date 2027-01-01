// (10.0.0, owner: "Kade should be there with a fleet of 7 submarines and a crew... a cutscene... a chase") The blockade at
// the trench's mouth, the second step of the tunnel chain (story_script.js o_blocked, event 'blockade').
// West of the Station's line seven boats hang in open water with their lamps lit, and between them a ring of about ten of
// Kade's crew (no faces: divers each in different real gear, origins.js lookFor n.lk) with Kade in the middle, arguing
// over who goes down. The view is dragged over to them (SCENES.blockadeRing), comes back to him, goes over again as Kade
// sees him (blockadeSeen); a crewman lets slip the old Listener and the old door (blockadeSlip), Kade understands he was
// heard, and six of the ring come for him. A chase: 150 m clear and they give up and turn back (chaseClear); caught, the
// screen goes dark and he is thrown out east of the line with nothing lost (chaseCaught): not a death, Kade needs him.
// Either way the story flag `blockSeen` is set, which finishes the step where it happens.
// After that the boats and the ring stay while the line is held, and coming close to the line starts the chase again
// (no talk). The line itself is origins.js blockade (two guards at his depth, "Not past us.").
import { SCENES } from './story.js';
import { npc, npcGone, BLOCK_X } from './origins.js';

const STEPS = new Set(['o_blocked', 'o_listen', 'o_oldway', 'o_waypay', 'o_stones', 'o_door', 'o_push']);
const T = (n, body, band) => ({ fx: 'paint', n, body, band, rivets: false }),
  F = (a, b, c, len = 1) => ({ c: [a, b, c], len });
// ten of the crew, told apart by height, build, suit, helmet, cylinders and fins: nobody is a copy of anybody
const CREW = [
  {
    h: 0.97,
    w: 1.16,
    suit: ['#4e4a46', '#7a756e', '#5e5a55', '#2a2c36', '#121214'],
    look: { sex: 'm', skin: 2, hair: 'buzz', hc: 2 },
    helmet: 'h_crew',
    tank: T(2, ['#8a8680', '#625e58', '#34322e'], '#2a2c36'),
    fin: F('#1c1c1a', '#3c3a36', 'rgba(110,106,98,0.5)', 0.8)
  },
  {
    h: 1.11,
    w: 0.9,
    suit: ['#5a5650', '#8a857c', '#6c6862', '#2a2c36', '#121214'],
    look: { sex: 'f', skin: 3, hair: 'ponytail', hc: 0 },
    helmet: 'h_crew',
    tank: T(1, ['#9a9690', '#6e6a64', '#3a3834'], '#2a2c36'),
    fin: F('#1c1c1a', '#3c3a36', 'rgba(110,106,98,0.5)', 1.2)
  },
  {
    h: 1.04,
    w: 1.24,
    suit: ['#3c4044', '#62686e', '#4a5056', '#8e9088', '#101214'],
    look: { sex: 'm', skin: 4, hair: 'crop', hc: 0 },
    helmet: 'h_crew',
    tank: T(2, ['#5a5e62', '#3c4044', '#1e2022'], '#8e9088'),
    fin: F('#0e1012', '#22262a', 'rgba(80,88,96,0.55)', 0.9)
  },
  {
    h: 0.93,
    w: 1.0,
    suit: ['#55504a', '#827c72', '#666058', '#33363c', '#131314'],
    look: { sex: 'f', skin: 1, hair: 'bob', hc: 2 },
    helmet: 'h_crew',
    tank: T(1, ['#b0aca2', '#84807a', '#484642'], '#33363c'),
    fin: F('#20201e', '#42403c', 'rgba(120,116,108,0.5)', 1.05)
  },
  {
    h: 1.08,
    w: 1.02,
    suit: ['#46423e', '#706b64', '#56524c', '#1e2026', '#0f0f10'],
    look: { sex: 'm', skin: 5, hair: 'buzz', hc: 0 },
    helmet: 'h_crew',
    tank: T(2, ['#7c7872', '#58544e', '#2e2c28'], '#1e2026'),
    fin: F('#161614', '#32302c', 'rgba(100,96,88,0.5)', 1.1)
  },
  {
    h: 0.99,
    w: 1.1,
    suit: ['#2e3238', '#525860', '#3c424a', '#a09c90', '#0c0d0f'],
    look: { sex: 'm', skin: 0, hair: 'crop', hc: 3 },
    helmet: 'h_crew',
    tank: T(1, ['#6a7078', '#484e56', '#24282c'], '#a09c90'),
    fin: F('#101214', '#262a30', 'rgba(84,92,104,0.55)', 0.85)
  },
  {
    h: 1.02,
    w: 0.94,
    suit: ['#5e5852', '#8e877c', '#706a62', '#2a2c36', '#141414'],
    look: { sex: 'f', skin: 4, hair: 'bun', hc: 0 },
    helmet: 'h_crew',
    tank: T(2, ['#a29e96', '#76726c', '#403e3a'], '#2a2c36'),
    fin: F('#1e1e1c', '#403e3a', 'rgba(116,112,104,0.5)', 1.15)
  },
  {
    h: 0.95,
    w: 1.2,
    suit: ['#403c38', '#68635c', '#504c46', '#7a3e2a', '#0e0e0e'],
    look: { sex: 'm', skin: 3, hair: 'buzz', hc: 5 },
    helmet: 'h_crew',
    tank: T(2, ['#746e66', '#524c46', '#2a2622'], '#7a3e2a'),
    fin: F('#141210', '#2e2a26', 'rgba(96,88,78,0.5)', 0.8)
  },
  {
    h: 1.1,
    w: 1.08,
    suit: ['#4a4e52', '#747a80', '#5a6066', '#22242a', '#111213'],
    look: { sex: 'm', skin: 1, hair: 'curly', hc: 2 },
    helmet: 'h_crew',
    tank: T(1, ['#8e9296', '#666a6e', '#36383a'], '#22242a'),
    fin: F('#18191a', '#36383a', 'rgba(104,108,112,0.5)', 1)
  },
  {
    h: 0.96,
    w: 0.9,
    suit: ['#524c44', '#7e766a', '#625c52', '#34302a', '#121110'],
    look: { sex: 'f', skin: 2, hair: 'ponytail', hc: 3 },
    helmet: 'h_crew',
    tank: T(1, ['#98928a', '#6c6862', '#383632'], '#34302a'),
    fin: F('#1a1816', '#383430', 'rgba(108,100,90,0.5)', 1.2)
  }
];
const N_CREW = CREW.length,
  CHASERS = [0, 2, 4, 5, 7, 8];
// [metres from the ring's middle, metres above or below it, size, which way it faces]: boats at different depths and
// distances, bows inward, none level with another
const BOATS = [
  [-13, -5.2, 1, 1],
  [15, -7.6, 0.86, -1],
  [-22, 2.4, 0.8, 1],
  [21, 4.6, 0.82, -1],
  [-9, 9.4, 0.76, 1],
  [8, 11.6, 0.74, -1],
  [-30, -9.5, 0.66, 1]
];
// (10.0.6, owner: "less perfect than a circle. They could be swimming around. There could be more workers... maybe hauling
// up a rope... always doing something so it looks natural. It doesn't look like it's just part of the story") Nobody stands
// in a ring. Four are round Kade having it out with him, one hangs back listening, two talk apart, one works at a boat's
// hatch, one swims a slow watch round the boats, one goes to and fro between Kade and the work. Beside them a party
// of eight is hauling a line up out of the dark, hand over hand, heaving together.
const SPOT = [
  [-2.6, -0.5],
  [2.9, 0.6],
  [-1.2, 1.9],
  [3.6, -1.4],
  [4.8, 2.5],
  [-7.6, -2.6],
  [-9.0, -2.2],
  [-11.5, -4.1],
  [10, -5],
  [-4.5, 3]
];
const WATCH = [
    [9, -6.5],
    [19, -3],
    [18.5, 7],
    [-6, 6.5],
    [-17, 0.5],
    [-8, -7.5]
  ],
  ERRAND = [
    [-4.5, 3],
    [11.6, 1.5]
  ];
const ringAt = (B, i, r = 1) => {
  const q = SPOT[i];
  return [B.cx + q[0] * r + Math.sin(i * 4.17 + 1) * 0.2, B.cy + q[1] * r];
};
const N_WORK = 8,
  ROPE = [
    14.6, -6.7, 12.4
  ]; /* the line's head under the second boat, east of the crowd, and where its foot is: it comes down past them, so the party is seen beside the argument (under them, a shallow floor left no room and the talk plate covered them) */
const ropeAt = (B, f) => [B.cx + ROPE[0] + (ROPE[2] - ROPE[0]) * f, B.cy + ROPE[1] + (B.wd || 24) * f];
const heave = (t, i) => Math.pow(0.5 + 0.5 * Math.sin(t * 1.5 - i * 0.3), 2) * 0.34; /* a pull and a slower giving back, running down the line */
const WCREW = Array.from({ length: N_WORK }, (_, i) => {
  const c = CREW[(i * 3 + 1) % CREW.length];
  return {
    ...c,
    h: c.h * (0.96 + (0.09 * ((i * 37) % 10)) / 10),
    w: c.w * (0.94 + (0.12 * ((i * 53) % 10)) / 10),
    helmet: 'h_crew' /* (10.2.0) the Station crew's own banded helmet, every one of them */
  };
});
// the line they haul on: hemp, taut from the boat down through their hands, its marks rising and sinking with each heave,
// lost in the dark below the last of them
export function drawBlockade(g, ctx, X, Y, m, t) {
  const B = g.blk;
  if (!B || !B.wd) return;
  ctx.save();
  ctx.lineCap = 'round';
  const N = 26;
  for (let k = 0; k < N; k++) {
    const f0 = (k / N) * 1.25,
      f1 = ((k + 1) / N) * 1.25,
      a = f0 < 0.92 ? 1 : Math.max(0, 1 - (f0 - 0.92) / 0.33),
      sw = (f) => Math.sin(t * 0.6 + f * 5) * 0.05 * f,
      p0 = ropeAt(B, f0),
      p1 = ropeAt(B, f1);
    if (a <= 0) break;
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#4a4438';
    ctx.lineWidth = 0.075 * m;
    ctx.beginPath();
    ctx.moveTo(X(p0[0] + sw(f0)), Y(p0[1]));
    ctx.lineTo(X(p1[0] + sw(f1)), Y(p1[1]));
    ctx.stroke();
    ctx.strokeStyle = '#8e846c';
    ctx.lineWidth = 0.035 * m;
    ctx.beginPath();
    ctx.moveTo(X(p0[0] + sw(f0) - 0.012), Y(p0[1]));
    ctx.lineTo(X(p1[0] + sw(f1) - 0.012), Y(p1[1]));
    ctx.stroke();
  }
  const L = B.wd * 1.1;
  for (let d = 0.4 - heave(t, 3); d < L; d += 1.35) {
    const f = d / B.wd;
    if (f < 0) continue;
    const q = ropeAt(B, f);
    ctx.globalAlpha = f < 0.92 ? 0.9 : Math.max(0, 1 - (f - 0.92) / 0.2) * 0.9;
    ctx.fillStyle = '#2e2a22';
    ctx.fillRect(X(q[0]) - 0.05 * m, Y(q[1]) - 0.035 * m, 0.1 * m, 0.07 * m);
  } /* whippings on the line, a fathom apart */
  ctx.restore();
}

function clear(g) {
  for (let i = 0; i < N_CREW; i++) npcGone(g, 'bk' + i);
  for (let i = 0; i < N_WORK; i++) npcGone(g, 'bw' + i);
  npcGone(g, 'kadeB');
  if (g.fleet && g.fleet.blk) g.fleet = null;
  if (g.camPan && g.camPan.blk) g.camPan = null;
  g.blk = null;
  g.chase = false;
}

export function blockadeTick(g, P, m, st, dt, A) {
  const W = g.world;
  if (!W || g.mode !== 'play' || !m) {
    if (g.blk) clear(g);
    return;
  }
  const e = g.earl,
    me = e.inSub ? g.sub : e;
  const on = STEPS.has(m.id) && (m.id !== 'o_blocked' || st.taken[m.id]) && !st.doorOpen;
  if (!on || Math.abs(me.x - BLOCK_X) > 260 || g.fight || g.tunnel || g.aboard) {
    if (g.blk && !(g.blk.ph > 0 && g.blk.ph < 5)) clear(g);
    if (!g.blk) return;
  }
  let B = g.blk;
  if (!B) {
    // the ring's place: west of the line, at about his depth, in open water (lifted clear of the slope under it)
    const cx = BLOCK_X - 27;
    let cy = Math.max(120, Math.min(1500, me.y));
    for (const dx of [-34, -18, 0, 18]) cy = Math.min(cy, W.floorAt(cx + dx) - 26);
    B = g.blk = { ph: st.blockSeen ? 5 : 0, t: 0, cx, cy: Math.max(40, cy), grace: 0 };
    g.fleet = { blk: true, t: 0, k: 1, x: cx, y0: B.cy, subs: BOATS };
    for (let i = 0; i < N_CREW; i++) {
      const [x, y] = ringAt(B, i);
      npc(g, 'bk' + i, { kind: 'crew', x, y, lamp: true, sp: 2.4, hold: true, face: x < cx ? 1 : -1, set: { lk: CREW[i], tx: x, ty: y } });
    }
    npc(g, 'kadeB', { kind: 'kade', x: cx, y: B.cy + 0.2, lamp: true, sp: 1.6, hold: true, face: 1, set: { tx: cx, ty: B.cy + 0.2 } });
    for (let i = 0; i < N_WORK; i++)
      npc(g, 'bw' + i, { kind: 'crew', x: cx, y: B.cy + 14, lamp: i % 2 === 0, sp: 1, hold: true, set: { lk: WCREW[i], haul: i } });
  }
  B.t += dt;
  if (B.grace > 0) B.grace -= dt;
  if (B.ph === 0) {
    // until he is close they are wherever he will meet them: at his depth, clear of the slope
    let cy = Math.max(120, Math.min(1500, me.y));
    for (const dx of [-34, -18, 0, 18]) cy = Math.min(cy, W.floorAt(B.cx + dx) - 26);
    cy = Math.max(40, cy);
    if (Math.abs(cy - B.cy) > 0.5) {
      const d = cy - B.cy;
      B.cy = cy;
      g.fleet.y0 = cy;
      for (let i = 0; i < N_CREW; i++) {
        const n = npc(g, 'bk' + i);
        if (n) {
          n.y += d;
          n.ty += d;
        }
      }
      const kd = npc(g, 'kadeB');
      if (kd) {
        kd.y += d;
        kd.ty += d;
      }
    }
  }
  {
    let fl = 1e9;
    for (const dx of [8, 12, 16]) fl = Math.min(fl, W.floorAt(B.cx + dx));
    const wd = Math.max(14, Math.min(34, fl - B.cy - ROPE[1] - 5));
    B.wd = B.wd ? B.wd + (wd - B.wd) * Math.min(1, dt * 2) : wd; /* the line is as long as the water under them allows */
    for (let i = 0; i < N_WORK; i++) {
      const n = npc(g, 'bw' + i);
      if (!n) continue;
      const f = (0.12 + (0.62 * i) / (N_WORK - 1)) * Math.min(1, 22 / B.wd),
        side = i % 2 ? 1 : -1,
        q = ropeAt(B, f);
      n.x = q[0] + side * 0.44;
      n.y = q[1] - heave(g.time, i);
      n.tx = n.x;
      n.ty = n.y;
      n.vx = n.vy = 0;
      n.hold = true;
      n.go = false;
      n.face = -side;
    }
  }
  const kade = npc(g, 'kadeB'),
    talkOpen = () => g.frozen;
  // the ring treads water: each a little about their place, turned to the middle; Kade turns slowly from one to another
  if (B.ph < 4 || B.ph === 5) {
    for (let i = 0; i < N_CREW; i++) {
      const n = npc(g, 'bk' + i);
      if (!n || n.chasing) continue;
      let [x, y] = ringAt(B, i, 1 + 0.04 * Math.sin(g.time * 0.5 + i * 1.9));
      if (i === 8 || i === 9) {
        const R = i === 8 ? WATCH : ERRAND,
          q = R[(n.ri || 0) % R.length];
        x = B.cx + q[0];
        y = B.cy + q[1];
        n.sp = i === 8 ? 0.9 : 1.1;
        if (Math.hypot(n.x - x, n.y - y) < 0.7) {
          n.rw = (n.rw || 0) + dt;
          if (n.rw > (i === 8 ? 2.5 : 7)) {
            n.rw = 0;
            n.ri = ((n.ri || 0) + 1) % R.length;
          }
        }
      }
      /* the watch round the boats; the one sent between Kade and the work */ n.tx = x;
      n.ty = y + Math.sin(g.time * 0.7 + i * 2.3) * 0.18;
      n.hold = Math.hypot(n.x - x, n.y - y) < 0.5;
      n.go = !n.hold;
      if (n.hold) n.face = i === 5 ? -1 : i === 6 ? 1 : i === 7 ? -1 : x < B.cx ? 1 : -1;
      n.work = i === 5 || i === 7 ? 1 : 0; /* the two apart face each other, one talking with his hands; one is at the boat's hatch */
    }
    if (kade && B.ph < 2) kade.face = Math.sin(g.time * 0.35) > 0 ? 1 : -1;
  }
  const dLine = me.x - BLOCK_X;
  // 0: he comes down the west side and sees lamps ahead
  if (B.ph === 0 && m.id === 'o_blocked' && !st.blockSeen && dLine < 36 && dLine > -4 && Math.abs(me.y - B.cy) < 90 && !g.storyScene && !talkOpen()) {
    B.ph = 1;
    B.t = 0;
    g.storyScene = true;
    g.camPan = { blk: true, free: true, x: B.cx + 3.5, y: B.cy + 0.6, wide: 1.9 }; /* (10.0.6) wide enough for the party on the line */
  }
  if (B.ph >= 1 && B.ph < 4) {
    me.vx *= Math.max(0, 1 - dt * 5);
    me.vy *= Math.max(0, 1 - dt * 5);
    if (g.entity) {
      g.entity.attn = 0;
    }
  } /* he hangs where he is and watches */
  if (B.ph === 1 && B.t > 2.6) {
    B.ph = 1.5;
    A.talk(SCENES.blockadeRing, () => {
      B.ph = 2;
      B.t = 0;
      g.camPan = { blk: true, free: true, x: me.x - 1.5, y: me.y };
    });
  }
  // 2: back to him, a beat, and over again: Kade has turned
  if (B.ph === 2 && B.t > 1.1 && !B.dots) {
    B.dots = true;
    A.say('...', e);
  }
  if (B.ph === 2 && B.t > 2.9) {
    B.ph = 2.5;
    B.t = 0;
    g.camPan = { blk: true, free: true, x: B.cx + 5, y: B.cy + 0.5, wide: 1.35 };
    if (kade) kade.face = 1;
    for (let i = 0; i < N_CREW; i++) {
      const n = npc(g, 'bk' + i);
      if (n) n.look1 = true;
    }
  }
  if (B.ph === 2.5 && B.t > 1.5) {
    B.ph = 3;
    A.talk(SCENES.blockadeSeen, () => {
      B.ph = 3.5;
      B.t = 0;
    });
  }
  if (B.ph === 3.5 && B.t > 0.9) {
    B.ph = 3.8;
    A.talk(SCENES.blockadeSlip, () => {
      B.ph = 4;
      B.t = 0;
      B.top = 0;
      B.said = false;
      g.storyScene = false;
      g.chase = true;
      g.camPan = null;
    });
  }
  // 5: after it has happened once, coming close to the line starts it again, without a word
  if (B.ph === 5 && st.blockSeen && B.grace <= 0 && dLine < 13 && dLine > -4 && Math.abs(me.y - B.cy) < 60 && !g.storyScene && !talkOpen()) {
    B.ph = 4;
    B.t = 0;
    B.top = 0;
    B.said = true;
    B.again = true;
    g.chase = true;
  }
  // 4: the chase. Six of the ring come at nine tenths of the best pace he has shown, so a straight run gets clear and a
  // hesitation does not; they fan out a little so they do not arrive as one
  if (B.ph === 4) {
    const sp0 = Math.hypot(me.vx || 0, me.vy || 0);
    B.top = Math.max(B.top, sp0, e.inSub ? 3 : 1.7);
    let near = 1e9;
    CHASERS.forEach((ci, k) => {
      const n = npc(g, 'bk' + ci);
      if (!n) return;
      n.chasing = true;
      n.hold = false;
      n.go = false;
      {
        const dn = Math.hypot(n.x - me.x, n.y - me.y);
        n.sp = B.top * (dn > 11 ? 1.7 : 0.9 + 0.03 * (k % 3)) + Math.min(0.5, B.t * 0.02);
      }
      /* they close fast from the ring, then it is a race he wins only by not stopping */ const fan = (k - 2.5) * 0.5;
      n.tx = me.x;
      n.ty = me.y + fan * Math.min(1, Math.hypot(n.x - me.x, n.y - me.y) / 6);
      near = Math.min(near, Math.hypot(n.x - me.x, n.y - me.y));
    });
    if (g.entity) g.entity.attn = 0;
    const far = Math.hypot(me.x - B.cx, me.y - B.cy);
    if (near < (e.inSub ? 3.2 : 1.3) && !B.fading && B.t > 0.6) {
      B.fading = true;
      g.storyScene = true;
      A.fade(() => {
        const x = BLOCK_X + 64,
          y = Math.min(me.y, W.floorAt(x) - 6);
        me.x = x;
        me.y = Math.max(8, y);
        me.vx = me.vy = 0;
        if (e.inSub) {
          e.x = me.x;
          e.y = me.y;
        }
        endChase(g, B, st, A);
        B.how = 'caught';
        B.grace = 12;
        g.storyScene = false;
        if (!B.again) A.talk(SCENES.chaseCaught, () => {});
      });
    } else if (far > 125 && !B.fading) {
      const again = B.again;
      endChase(g, B, st, A);
      B.how = 'clear';
      B.grace = 6;
      if (!again) A.talk(SCENES.chaseClear, () => {});
    }
  }
}
function endChase(g, B, st, A) {
  g.chase = false;
  B.ph = 5;
  B.t = 0;
  B.fading = false;
  B.again = false;
  CHASERS.forEach((ci) => {
    const n = npc(g, 'bk' + ci);
    if (n) {
      n.chasing = false;
      n.sp = 2.4;
      const [x, y] = ringAt(B, ci);
      if (Math.hypot(n.x - x, n.y - y) > 60) {
        n.x = x;
        n.y = y;
        n.vx = n.vy = 0;
      }
    }
  });
  if (!st.blockSeen) {
    st.blockSeen = true;
    A.save();
  }
}
