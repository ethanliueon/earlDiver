// (7.13.1, owner; docs/PLAN_BEHAVIOUR.md P10) routes for the signature animals: a chain of short hand-made sections ("run
// along the slope 60 s", "dive 300 m", "rest at the surface"), chosen when the animal appears, by where it is (made in
// advance, never improvised: CLAUDE.md design rule 1). Followed, it carries on into the next section; left behind, it is
// gone when it is far off (fauna.js despawns idle animals out of range). An attack (hunters.js) takes over from the route and
// gives it back when the attack ends. Sections:
//   patrol { dur, h: metres above the floor (or band: [a, b] depth band), speed }   along the way it is heading
//   to     { dy: metres down (+) or up (-), speed, dur }                              a dive or a climb, head first
//   rest   { dur, upright }                                                           hanging still (a sperm whale upright)
import { clamp } from './util.js';

const HOME_X = 4300; // the Margaret's waters: sperm whales near home keep deep and never come up
export const ROUTES = {
  // sperm whales: near home along the slope and down, never up; further out deeper and longer, and only far out do they
  // surface to rest (docile there, sleeping upright in a group)
  184: (c, g) =>
    Math.abs(c.x - HOME_X) < 900
      ? [
          { k: 'patrol', dur: 50, h: 45, speed: 2.2 },
          { k: 'to', dy: 260, speed: 2.4, dur: 40 },
          { k: 'patrol', dur: 60, h: 60, speed: 2 },
          { k: 'to', dy: -120, speed: 1.8, dur: 35 }
        ]
      : [
          { k: 'to', dy: 400, speed: 2.6, dur: 50 },
          { k: 'patrol', dur: 70, h: 80, speed: 2 },
          { k: 'to', dy: -600, speed: 2.2, dur: 80 },
          { k: 'rest', dur: 45, upright: true }
        ],
  // orcas: a set loop round the shelf: patrol the shallows, hunt down over the wrecks, rest at the surface
  187: () => [
    { k: 'patrol', dur: 60, band: [12, 50], speed: 3.2 },
    { k: 'to', dy: 70, speed: 3, dur: 25 },
    { k: 'patrol', dur: 35, band: [60, 140], speed: 2.6 },
    { k: 'to', dy: -110, speed: 2.4, dur: 35 },
    { k: 'rest', dur: 25 }
  ]
};

// one frame of an animal's route: sets its steering (c.ctrl) for the section it is on, or null when it has none
export function routeStep(g, c, dt) {
  const R = ROUTES[c.sp.id];
  if (!R) return null;
  if (!c.route) c.route = { secs: R(c, g), i: 0, t: 0, y0: c.y, dir: c.dir || (Math.random() < 0.5 ? 1 : -1) };
  const Q = c.route,
    S = Q.secs[Q.i],
    W = g.world,
    dir = Q.dir;
  Q.t += dt;
  const ahead = c.x + dir * 30;
  let ctrl = null;
  if (S.k === 'patrol') {
    const fl = W.floorAt(ahead),
      ty = S.band ? clamp(c.y, S.band[0], S.band[1]) + Math.sin(Q.t * 0.2) * 4 : fl - S.h;
    ctrl = { x: ahead, y: clamp(ty, 3, fl - 8), speed: S.speed };
  } else if (S.k === 'to') {
    if (Q.t <= dt * 1.5) Q.y0 = c.y;
    const fl = W.floorAt(ahead),
      ty = clamp(Q.y0 + S.dy, 3, fl - 10);
    ctrl = { x: c.x + dir * 12, y: ty, speed: S.speed };
    if (Math.abs(c.y - ty) < 3) Q.t = Math.max(Q.t, S.dur);
  } else if (S.k === 'rest') {
    ctrl = { x: c.x + dir * 0.5, y: S.upright ? Math.max(3, c.y) : c.y, speed: 0.2 };
    c.upright = S.upright ? Math.min(1, (c.upright || 0) + dt * 0.4) : 0;
  }
  if (S.k !== 'rest' && c.upright) c.upright = Math.max(0, c.upright - dt * 0.5);
  // a wall or the sea's edge ahead: turn back along the same section
  if (W.floorAt(ahead) < c.y + 6 || ahead < 2300 || ahead > 4950) Q.dir = -dir;
  if (Q.t >= S.dur) {
    Q.i = (Q.i + 1) % Q.secs.length;
    Q.t = 0;
    Q.y0 = c.y;
  }
  return ctrl;
}
