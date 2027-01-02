// (9.13.2, owner, FOR_OWNER Q8) The deep fights back, and the lamp cuts both ways: light draws the squid and the
// thing, the dark draws these.
//  * Cold: below 200 m a suit not made for the cold (no `warm`) already costs air (main.js); now it costs health too,
//    hypothermia, slowly and more with depth: 0.25 % of his health a second at 200 m to 0.9 % at 1,000 m and below,
//    less with the warmth skill. It stops his health coming back. Never in the sub.
//  * The small things in the dark: below 250 m, after 20 s with no light near him (no lamp, no sub lights, no glow
//    stick within 10 m, no skill's light, no glowing gear), something unseen nicks him or the sub every 5 to 10 s, now
//    and then a swarm (three or four, a second apart): 1-3 % of his health, or 1-3 % of the hull. Any light keeps them
//    off at once. They are never drawn, only their passing: a few dark slivers through the beam's edge.
//  * The voices: on the abyssal plain (below 3,000 m), after 12 s unlit, breathy words come out of the dark, closer
//    and louder over 10 s. Light in that time, and a long black shape, faint, slides away from the beam. No light, and
//    it strikes: 200 health and a poison of 50 a second for 10 s (owner: "flat 700 good"); in the sub, a hit to the
//    hull, the sub slowed and dragged down for 5 s (unless he leaves it or it is on the floor). Then quiet for 2-4 min.
// Not in the story's scenes or fights, the tutorial, a talk, the cage, aboard, or on the surface.
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const WORDS = ['Stay.', 'We hear you.', 'Down here.', 'Closer.', 'Stay with us.', 'So warm.', 'Turn it off.', 'Rest.'];
const THING = { id: 'dark', name: 'something in the dark' },
  VOICE = { id: 'voices', name: 'the voices' };

export function isLit(g, abilityState) {
  const e = g.earl,
    M = e.inSub ? g.sub : e;
  if (e.inSub ? g.sub.lightsOn : e.lampOn) return true;
  if (g.voiceNear) return true; /* (10.28.0) in the Voice's light (js/voice.js) */
  for (const k of ['abil', 'abil2', 'abil3']) {
    const s = g[k];
    if (s && s.activeT > 0 && s.def && s.def.light) return true;
  }
  if (g.mythT > 0) return true;
  if (g.glows && g.glows.some((L) => Math.hypot(L.x - M.x, L.y - M.y) < 10)) return true;
  if (!e.inSub && e.biolum && e.glows && e.glows.length) return true;
  return false;
}

// api: { hurt(sp, hp, pois), nickSub(frac), maxHp(), warm, warmK, lit, quiet, say(text) }
export function dangerTick(g, dt, api) {
  const e = g.earl,
    M = e.inSub ? g.sub : e,
    D =
      g.dark ||
      (g.dark = { unlit: 0, nickT: rnd(5, 10), swarm: 0, swarmT: 0, voice: null, voiceCd: 30, cold: 0, serpent: null, darts: [], words: [] });
  // the passing things fade on their own clock, whatever happens
  for (const d of D.darts) d.t += dt;
  D.darts = D.darts.filter((d) => d.t < d.life);
  for (const w of D.words) w.t += dt;
  D.words = D.words.filter((w) => w.t < 3.2);
  if (D.serpent) {
    D.serpent.t += dt;
    if (D.serpent.t > D.serpent.life) D.serpent = null;
  }
  if (D.drag > 0) {
    D.drag -= dt;
    if (!e.inSub || g.sub.y >= g.world.floorAt(g.sub.x) - 2.2) D.drag = 0;
    else {
      g.sub.vy = Math.max(g.sub.vy || 0, 0) + 3.2 * dt;
      g.sub.vx *= Math.pow(0.35, dt);
    }
  }
  if (api.quiet || e.y < 5) {
    D.unlit = 0;
    D.voice = null;
    D.cold = 0;
    return;
  }
  // ---- cold
  D.cold = 0;
  if (!e.inSub && !api.warm && e.y > 200) {
    const k = Math.min(1, (e.y - 200) / 800),
      rate = (0.0025 + 0.0065 * k) * (api.warmK ?? 1);
    D.cold = k;
    const H = g.health;
    if (H && rate > 0) {
      H.hp -= api.maxHp() * rate * dt;
      H.hurtAt = Math.max(H.hurtAt, g.time - 25);
      if (H.hp <= 0) api.coldDeath();
    }
  }
  // ---- the dark
  const lit = api.lit;
  if (e.y < 250 || lit) {
    if (D.unlit > 20 && lit) for (let i = 0; i < 5; i++) dart(D, M, true); // the light comes on: whatever was near goes
    D.unlit = 0;
    D.swarm = 0;
  } else D.unlit += dt;
  if (D.unlit > 20) {
    D.nickT -= dt;
    if (D.swarm > 0) {
      D.swarmT -= dt;
      if (D.swarmT <= 0) {
        D.swarm--;
        D.swarmT = 1.05;
        nick(g, D, M, api);
      }
    } else if (D.nickT <= 0) {
      D.nickT = rnd(5, 10);
      if (Math.random() < 0.25) {
        D.swarm = 3 + (Math.random() < 0.5 ? 1 : 0);
        D.swarmT = 0;
      } else nick(g, D, M, api);
    }
  }
  // ---- the voices
  D.voiceCd -= dt;
  const plain = M.y > 3000;
  if (!D.voice && plain && D.unlit > 12 && D.voiceCd <= 0) D.voice = { t: 0, nextW: 0.5, side: Math.random() < 0.5 ? -1 : 1 };
  const V = D.voice;
  if (V) {
    if (lit) {
      // seen: it goes
      const fc = (M.facing || 1) < 0 ? -1 : 1;
      /* in the beam, so it is seen going: out along the light and away */ D.serpent = {
        x: M.x + fc * (e.inSub ? 22 : 15),
        y: M.y + 1.5,
        dir: fc,
        t: 0,
        life: 4.2,
        a: 0.48
      };
      D.voice = null;
      D.voiceCd = rnd(120, 240);
    } else if (!plain) {
      D.voice = null;
      D.voiceCd = 60;
    } else {
      V.t += dt;
      V.nextW -= dt;
      if (V.nextW <= 0) {
        const near = Math.min(1, V.t / 10);
        V.nextW = rnd(1.4, 2.4) * (1 - 0.4 * near);
        const w0 = {
          text: WORDS[(Math.random() * WORDS.length) | 0],
          x: M.x + V.side * ((e.inSub ? 15 : 9) - 6.5 * near) + rnd(-1.5, 1.5),
          y: M.y + (e.inSub ? 3.5 : 0) + rnd(-1.5, 2.5) * (1 - 0.5 * near),
          t: 0,
          k: 0.3 + 0.7 * near
        };
        for (let n = 0; n < 4 && D.words.some((q) => Math.abs(q.x - w0.x) < 5 && Math.abs(q.y - q.t * 0.25 - w0.y) < 1.3); n++) w0.y += 1.4;
        /* never written over another */ D.words.push(w0);
      }
      if (V.t >= 10) {
        D.voice = null;
        D.voiceCd = rnd(120, 240);
        D.serpent = { x: M.x - V.side * 2, y: M.y, dir: -V.side, t: 0, life: 2.2, a: 0.28 };
        if (e.inSub) {
          api.nickSub(0.12);
          D.drag = 5;
        } else api.hurt(VOICE, 200, [50, 10]);
      }
    }
  }
}
function nick(g, D, M, api) {
  for (let i = 0; i < 4; i++) dart(D, M, false);
  const f = 0.01 + Math.random() * 0.02;
  if (g.earl.inSub) api.nickSub(f);
  else api.hurt(THING, Math.max(1, Math.round(api.maxHp() * f)), null);
}
// one of the unseen things passing: a short dark sliver crossing near him (fleeing: out from him)
function dart(D, M, flee) {
  const a = Math.random() * Math.PI * 2,
    r0 = flee ? rnd(0.5, 2) : rnd(4, 7),
    sp = rnd(9, 15);
  const x0 = M.x + Math.cos(a) * r0,
    y0 = M.y + Math.sin(a) * r0,
    dir = flee ? a : a + Math.PI + rnd(-0.5, 0.5);
  if (D.darts.length < 40) D.darts.push({ x0, y0, dir, sp, t: 0, life: rnd(0.45, 0.8), len: rnd(0.25, 0.5) });
}

// drawn in the world after the light and the water's haze, so a dark shape takes light away from the beam
export function drawDark(ctx, g, S, Sy, ppm) {
  const D = g.dark;
  if (!D) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1; // the haze before it leaves the canvas adding light: black would add nothing
  for (const d of D.darts) {
    const k = d.t / d.life,
      x = d.x0 + Math.cos(d.dir) * d.sp * d.t,
      y = d.y0 + Math.sin(d.dir) * d.sp * d.t,
      a = Math.sin(Math.PI * k) * 0.55;
    const c = Math.cos(d.dir),
      s = Math.sin(d.dir),
      L = d.len * ppm,
      w = Math.max(0.8, 0.035 * ppm);
    ctx.fillStyle = `rgba(2,4,6,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(S(x) + c * L, Sy(y) + s * L);
    ctx.lineTo(S(x) - s * w, Sy(y) + c * w);
    ctx.lineTo(S(x) - c * L * 0.6, Sy(y) - s * L * 0.6);
    ctx.lineTo(S(x) + s * w, Sy(y) - c * w);
    ctx.closePath();
    ctx.fill();
  }
  // the serpent's shadow: a long body, thick behind the head and thinning to a whip, swimming away in slow S-bends
  const Sp = D.serpent;
  if (Sp) {
    const k = Sp.t / Sp.life,
      a = Sp.a * ease(Sp.t / 0.5) * (1 - ease((k - 0.55) / 0.45)),
      hx = Sp.x + Sp.dir * (2.5 * Sp.t + 0.9 * Sp.t * Sp.t),
      hy = Sp.y + 0.6 * Sp.t;
    if (a > 0.004) {
      const N = 40,
        len = 14,
        pts = [];
      // its outline never ruled: the width swells and narrows along it (two slow waves), a frill of fin along the back
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          bx = hx - Sp.dir * u * len,
          by = hy + Math.sin(u * 7.5 - Sp.t * 3.2) * 0.9 * (0.4 + u) - u * 1.2;
        const sw = 1 + 0.22 * Math.sin(u * 19 + 1.3) + 0.12 * Math.sin(u * 41 - Sp.t * 2);
        pts.push([S(bx), Sy(by), (u < 0.08 ? 0.3 + u * 6 : 1 - 0.85 * u) * 0.5 * ppm * sw]);
      }
      ctx.fillStyle = `rgba(1,2,3,${a.toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const [x, y, w] = pts[i],
          [x2, y2] = pts[Math.min(N, i + 1)],
          [x1, y1] = pts[Math.max(0, i - 1)],
          nx = -(y2 - y1),
          ny = x2 - x1,
          nl = Math.hypot(nx, ny) || 1,
          fr = 1 + (i > 3 && i < N - 6 ? 0.35 * Math.max(0, Math.sin(i * 1.7 + Sp.t * 4)) : 0);
        const px = x + (nx / nl) * w * fr,
          py = y + (ny / nl) * w * fr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      for (let i = N; i >= 0; i--) {
        const [x, y, w] = pts[i],
          [x2, y2] = pts[Math.min(N, i + 1)],
          [x1, y1] = pts[Math.max(0, i - 1)],
          nx = -(y2 - y1),
          ny = x2 - x1,
          nl = Math.hypot(nx, ny) || 1;
        ctx.lineTo(x - (nx / nl) * w, y - (ny / nl) * w);
      }
      ctx.closePath();
      ctx.filter = `blur(${Math.max(1.5, ppm * 0.16).toFixed(1)}px)`;
      ctx.fill();
      ctx.filter = 'none';
    }
  }
  // the voices' words, written in the dark where they come from: dim, breathy, coming and going
  if (D.words.length) {
    ctx.font = `400 ${Math.round(Math.max(12, ppm * 0.42))}px 'Alegreya SC', serif`;
    ctx.textAlign = 'center';
    for (const w of D.words) {
      const a = Math.sin(Math.PI * Math.min(1, w.t / 3.2)) * 0.5 * w.k;
      ctx.fillStyle = `rgba(150,156,160,${a.toFixed(3)})`;
      ctx.fillText(w.text, S(w.x), Sy(w.y - w.t * 0.25));
    }
  }
  ctx.restore();
}
