// (7.9.18, owner) Living light as the real deep animals make it (docs/PLAN_BEHAVIOUR.md; research in the 7.9.18 report).
// Every light is a pinprick at a real organ's place, never a line, a blob or a circle; each kind has its own layout and
// its own rhythm, written here once (made in advance) and played per animal from its own offset:
//  - lanternfish: rows of organs along the belly and side; a dim irregular speckle, now and then the row flashes at once
//    or runs nose to tail (flashes of 0.16-4 s in real deep fish, the short ones in small lanternfish)
//  - hatchetfish: a row of tiny belly organs, faint and steady (counter-illumination), each dropping out on its own
//  - viperfish: rows along the belly, a rare bright blink
//  - dragonfish: a cheek light and a twitching chin-barbel tip; the stoplight loosejaw a dim red one under the eye and a
//    small blue one behind it
//  - anglers: the lure, a slow pulse with quick flickers; the gulper and the ram's horn squid a light at the tail
//  - firefly squid: three bright arm-tip lights flashed in turn (1-2-3) in bursts, a faint twinkle over the body
//  - medusae (Atolla, Periphylla, Pelagia): dim at rest; startled, a light runs round the bell's rim (the "burglar
//    alarm"), seen from the side: across the front bright, behind fainter
//  - pyrosome: a wave of light travelling along the colony when light falls on it or it is touched
//  - krill and deep shrimp: dark from the side; only a startle flickers through them
// Startles ripple: a fish that bolts sets off its neighbours a moment later, by distance. Light dims them: what light
// falls on an organ divides how bright it looks (render.js), and the eye adapts to the scene's light over ~2.5 s.
const TAU = Math.PI * 2;
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// (10.7.1, the sweep) a level that changes `rate` times a second, eased from each value to the next: the small organs'
// flickers were read off a clock cut into steps (3 to 12 a second), so each light jumped between two levels. `fn(n)`
// gives the level for step n.
const eased = (q, fn) => {
  const n = Math.floor(q),
    f = q - n,
    u = f * f * (3 - 2 * f),
    a = fn(n);
  return a + (fn(n + 1) - a) * u;
};
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// a slow irregular wobble in -1..1 from a seed (no allocation)
const wob = (t, s) => Math.sin(t * 0.73 + s * 5.1) * 0.55 + Math.sin(t * 1.91 + s * 2.3) * 0.3 + Math.sin(t * 3.7 + s * 7.7) * 0.15;

const BLUE = [120, 176, 255],
  RED = [196, 74, 58];
const BY_ID = {
  320: 'loosejaw',
  151: 'firefly',
  506: 'firefly',
  371: 'krill',
  370: 'startle',
  477: 'startle',
  412: 'wave',
  178: 'chain',
  474: 'chain',
  176: 'rim',
  407: 'rim',
  401: 'rim',
  403: 'rimdim',
  471: 'tailtip',
  105: 'tailtip',
  469: 'flash',
  352: 'speckle',
  356: 'belly',
  472: 'startle',
  150: 'vampire',
  2150: 'vampire',
  2109: 'belly',
  2106: 'faint',
  448: 'faint',
  305: 'belly',
  499: 'lantern',
  501: 'hatchet',
  508: 'cheek'
};
const BY_SHAPE = {
  fish: 'lantern',
  hatchet: 'hatchet',
  glasshatchet: 'hatchet',
  viper: 'viper',
  dragon: 'cheek',
  angler: 'lure',
  emberangler: 'lure',
  shark: 'belly',
  squid: 'startle',
  jelly: 'rim',
  siphonophore: 'chain',
  shrimp: 'startle',
  gloweel: 'lantern',
  steadylight: 'cheek',
  starfall: 'firefly'
};

// each layout point: [u along the body (-0.5 tail .. +0.5 nose), v across (+ toward the belly), size, group]
function layout(kind, sp) {
  const P = [];
  const row = (n, u0, u1, v, sz, g = 0) => {
    for (let i = 0; i < n; i++) P.push([u0 + (u1 - u0) * (n > 1 ? i / (n - 1) : 0.5), v, sz, g]);
  };
  switch (kind) {
    case 'lantern':
      row(8, -0.34, 0.3, 0.14, 0.75, 0);
      row(5, -0.28, 0.16, 0.04, 0.6, 1);
      if (sp.id === 98 || sp.id === 450) P.push([0.43, -0.03, 1.2, 2]);
      break;
    case 'hatchet':
      row(10, -0.26, 0.28, 0.24, 0.55, 0);
      row(4, -0.42, -0.3, 0.1, 0.5, 1);
      break;
    case 'viper':
      row(11, -0.42, 0.34, 0.07, 0.5, 0);
      row(9, -0.36, 0.3, 0.11, 0.45, 1);
      P.push([0.41, 0.0, 1.0, 2]);
      break;
    case 'cheek':
      P.push([0.4, 0.01, 1.15, 0]);
      P.push([0.58, 0.32, 0.8, 1]);
      break; // the cheek light; the chin barbel's tip
    case 'loosejaw':
      P.push([0.41, 0.04, 1.1, 0]);
      P.push([0.36, -0.03, 0.6, 1]);
      break; // red under the eye; small blue behind it
    case 'lure':
      P.push([0.66, -0.42, 1.25, 0]);
      break;
    case 'tailtip':
      P.push([-0.5, 0.0, 1.0, 0]);
      break;
    case 'firefly':
      P.push([0.56, -0.05, 1.3, 0], [0.57, 0.0, 1.3, 1], [0.56, 0.05, 1.3, 2]);
      for (let i = 0; i < 9; i++) P.push([-0.36 + i * 0.075, (hash(i + sp.id) - 0.5) * 0.16, 0.45, 3]);
      break;
    case 'rim':
    case 'rimdim': {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        P.push([Math.cos(a) * 0.42, 0.16 + Math.sin(a) * 0.05, 0.75, a]);
      }
      break;
    }
    case 'chain':
      row(11, -0.45, 0.45, 0.0, 0.55, 0);
      break;
    case 'wave':
      for (let i = 0; i < 13; i++) P.push([-0.45 + i * 0.075, i % 2 ? 0.05 : -0.05, 0.6, i]);
      break;
    case 'krill':
      P.push([0.38, -0.02, 0.6, 0], [0.18, 0.1, 0.55, 1], [0.04, 0.1, 0.55, 1], [-0.12, 0.09, 0.5, 2], [-0.24, 0.08, 0.5, 2]);
      break;
    case 'startle':
      for (let i = 0; i < 6; i++) P.push([-0.3 + i * 0.12, 0.06 + (hash(i * 3 + sp.id) - 0.5) * 0.1, 0.7, i]);
      break;
    case 'flash':
      P.push([0.6, -0.04, 1.6, 0], [0.6, 0.04, 1.6, 0]);
      break;
    case 'speckle':
      for (let i = 0; i < 14; i++) P.push([(hash(i + 7) - 0.5) * 0.7, (hash(i * 5 + 1) - 0.5) * 0.3, 0.45, i]);
      break;
    case 'vampire':
      P.push([-0.22, -0.16, 0.9, 0], [-0.22, 0.16, 0.9, 0]);
      for (let i = 0; i < 8; i++) P.push([0.5, -0.14 + i * 0.04, 0.55, 1]);
      break;
    case 'belly':
      row(6, -0.3, 0.25, 0.13, 0.55, 0);
      break;
    default:
      P.push([0.1, 0.05, 0.6, 0], [-0.1, 0.08, 0.55, 0], [0.25, 0.02, 0.5, 0]);
  }
  return P;
}
function colourOf(kind, sp) {
  if (kind === 'loosejaw') return [RED, BLUE];
  if (kind === 'rimdim') return [BLUE, BLUE];
  const g = sp.v.glow;
  let c = BLUE;
  if (g && /^#?[0-9a-f]{6}$/i.test(g.replace('#', ''))) {
    const h = g.replace('#', ''),
      r = parseInt(h.slice(0, 2), 16),
      gg = parseInt(h.slice(2, 4), 16),
      b = parseInt(h.slice(4, 6), 16);
    c = [r, gg, b].map((v, i) => Math.round(v * 0.12 + BLUE[i] * 0.88));
  } /* (7.24.0, owner) living light is blue; only a red light stays red */
  return [c, c];
}
const CACHE = new Map();
export function bioPattern(sp) {
  let P = CACHE.get(sp.id);
  if (P) return P;
  const kind = BY_ID[sp.id] || BY_SHAPE[sp.v.s] || (sp.v.photo ? 'lantern' : 'faint');
  const [c0, c1] = colourOf(kind, sp);
  P = { kind, pts: layout(kind, sp), c0, c1 };
  CACHE.set(sp.id, P);
  return P;
}

// (7.17.1, owner) a repainted animal's lights are the organs of its painting (a3d.js hands them over when it builds the
// body): the same places as the picture, small ones blinking and running as a viperfish's rows do, large ones (a lure, a
// cheek lamp) steady; a point may carry its own colour (the dragonfish's red)
export function setPainted(sp, pts) {
  const kind = 'organic',
    [c0, c1] = colourOf(kind, sp);
  CACHE.set(sp.id, { kind, pts, c0, c1, painted: true });
}

// startles: a fish that bolts, a missed swing, a rare spontaneous display; each spreads to its neighbours by distance
const EVENTS = [];
export function bioStartle(x, y, t) {
  if (EVENTS.length > 24) EVENTS.shift();
  EVENTS.push({ x, y, t });
}
export function startleAt(x, y, t) {
  let s = 0;
  for (let i = EVENTS.length - 1; i >= 0; i--) {
    const e = EVENTS[i],
      age = t - e.t;
    if (age > 4) {
      if (i === 0) EVENTS.shift();
      continue;
    }
    const d = Math.hypot(x - e.x, y - e.y);
    if (d > 14) continue;
    const a = age - d / 6;
    if (a < 0 || a > 1.8) continue;
    s = Math.max(s, a < 0.08 ? a / 0.08 : 1 - smooth(0.25, 1.8, a));
  }
  return s;
}

// each point's level 0..1 at time t; st is the animal's startle (0..1); lit is the light already on it (for the
// pyrosome's photic wave). Written once per kind: the rhythms are deterministic from the animal's own seed
export function bioLevels(P, c, t, st, lit, out) {
  const s = ((c.wob || 0) * 9.31 + (c.sp.id || 0) * 0.137) % 97,
    n = P.pts.length;
  out.length = n;
  const k = P.kind;
  // (7.24.0, owner: "not all fish are floating glowsticks: they turn it on, flash it, sweep it through their body, turn on
  // some parts; twinkles and brief flashes are what sells it") a painted animal's organs: DARK most of the time (a third of
  // them a bare ember), and now and then one of four things, each animal on its own clock: a flash of all of them that
  // dies away slowly; a run of light from nose to tail; a few seconds of single organs winking; one stretch of the body
  // glowing softly. A big organ (a lure, a cheek lamp) pulses slowly and unevenly, and goes dark when light falls on it.
  // A legend does these more often and two at once; it is never simply brighter
  if (k === 'organic') {
    const leg = (c.sp.id || 0) >= 2000 || c.sp.rarity === 'legendary' ? 1 : 0;
    for (let i = 0; i < n; i++) out[i] = hash(i * 3.1 + s) < 0.33 ? 0.035 + 0.02 * wob(t * 0.4, s + i) : 0;
    for (let lane = 0; lane <= leg; lane++) {
      const per = (leg ? 4 : 8) + (leg ? 5 : 13) * hash(s + lane * 9.7),
        tt = t + s * per + lane * 3.3,
        ev = Math.floor(tt / per),
        ph = tt - ev * per,
        type = hash(ev * 1.7 + s + lane);
      for (let i = 0; i < n; i++) {
        const u = P.pts[i][0];
        if (P.pts[i][3] === 2) continue;
        let v = 0;
        if (type < 0.22) {
          const hk = hash(i * 7.7 + ev * 0.31 + s);
          if (ph < 2.0 && hk > 0.35) v = (ph < 0.1 ? ph / 0.1 : Math.pow(1 - (ph - 0.1) / 1.9, 2)) * (0.25 + 0.5 * hk);
        } /* (never a lit bar: a third of the organs stay out of it, the rest at their own strengths) */
        // a flash, a quick rise and a slow fall
        else if (type < 0.5) {
          const q = ph - (0.5 - u) * 1.0;
          if (q > 0 && q < 0.5) v = (q < 0.06 ? q / 0.06 : 1 - (q - 0.06) / 0.44) * (0.4 + 0.4 * hash(i * 2.3 + s));
        } // a run, nose to tail
        else if (type < 0.8) {
          if (ph < 3.5) {
            const b = Math.floor((t + i * 0.37) * 2.2),
              on = hash(i * 13.3 + b * 0.71 + s) < 0.13,
              f = (t + i * 0.37) * 2.2 - b;
            v = on ? Math.sin(f * Math.PI) * (0.5 + 0.4 * hash(i + b)) : 0;
          }
        } // winking, a few at a time
        else if (ph < 2.6) {
          const mid = hash(ev + s) - 0.5,
            d = Math.abs(u - mid);
          v = d < 0.16 ? 0.45 * Math.sin((ph / 2.6) * Math.PI) * (1 - d / 0.16) : 0;
        } // one stretch of the body, softly
        if (v > out[i]) out[i] = v;
      }
    }
    for (let i = 0; i < n; i++) {
      if (P.pts[i][3] === 2) {
        const p0 = 0.5 + 0.5 * wob(t * 0.45, s + i * 2.9),
          rest = wob(t * 0.13, s + i) < -0.35 ? 0.12 : 1;
        out[i] = (0.16 + 0.4 * p0 * p0) * rest * (1 - smooth(0.2, 0.5, lit || 0));
      } // a lure: slow, uneven, shy of a lamp
      if (st > 0.02) out[i] = Math.max(out[i], st * (0.55 + 0.45 * hash(i * 1.3 + s)));
    }
    return;
  }
  if (k === 'lantern' || k === 'viper' || k === 'belly') {
    const per = (k === 'viper' ? 7 : 3) + 5 * hash(s),
      tt = t + s * per,
      ev = Math.floor(tt / per),
      ph = tt - ev * per,
      type = hash(ev * 1.7 + s);
    for (let i = 0; i < n; i++) {
      const [u, , , g] = P.pts[i],
        drop = wob(t * 0.8, s + i * 1.37) < 0.05 ? 0 : 1; // (half the organs dark at any moment, each on its own)
      let v = (k === 'belly' ? 0.1 : 0.05) * drop; /* (7.24.0) dark most of the time */
      if (k !== 'belly') {
        if (k === 'viper') {
          if (ph < 0.32) v = Math.max(v, 0.75 * (1 - ph / 0.32));
        } else if (type < 0.5) {
          if (ph < 0.2) v = Math.max(v, 1 - ph / 0.2);
        } // the row at once
        else if (type < 0.9) {
          const at = (0.5 - u) * 0.6,
            q = ph - at;
          if (q > 0 && q < 0.14) v = Math.max(v, 1 - q / 0.14);
        } // a run, nose to tail
        else {
          const q = ph % 0.3;
          if (ph < 0.6 && q < 0.12) v = Math.max(v, 0.9 - q / 0.14);
        } // a double
        if (g === 2) v = Math.max(v, 0.35 + 0.15 * wob(t, s + 3)); // the head lamp, steadier
      }
      out[i] = Math.max(v, st * (0.6 + 0.4 * eased(t * 12, (n) => hash(i + n))));
    }
  } else if (k === 'hatchet') {
    for (let i = 0; i < n; i++) {
      const w = wob(t * 0.6, s + i * 2.11);
      out[i] = Math.max(w < -0.2 ? 0 : 0.12 + 0.04 * w, st * 0.9);
    } /* (7.24.0) counter-shading: very faint */
  } else if (k === 'cheek' || k === 'loosejaw') {
    out[0] = (wob(t * 0.5, s) < -0.55 ? 0.08 : 0.42 + 0.08 * wob(t, s + 1)) + st * 0.5;
    out[1] = k === 'loosejaw' ? 0.22 + 0.06 * wob(t, s + 2) : eased(t * 6, (n) => (hash(n + s) < 0.18 ? 0.55 : 0.2)); // the barbel's tip twitches
  } else if (k === 'lure') {
    const burst = (t + s * 3) % (6 + 4 * hash(s)) < 0.6;
    out[0] =
      (burst ? 0.55 + 0.3 * Math.sin(t * 9 * Math.PI) : 0.3 + 0.2 * wob(t * 0.5, s)) *
      (1 - smooth(0.2, 0.5, lit || 0)); /* (7.24.0) uneven, and dark when a lamp is on it */
  } else if (k === 'tailtip') {
    out[0] = 0.4 + 0.1 * wob(t, s) + st * 0.5;
  } else if (k === 'firefly') {
    const per = 4 + 4 * hash(s),
      ph = (t + s * per) % per,
      on = ph < 2.2,
      step = Math.floor(ph / 0.22) % 3;
    for (let i = 0; i < n; i++) {
      const g = P.pts[i][3];
      if (g < 3) out[i] = Math.max(on ? (step === g ? 1 : 0.12) : 0.08, st);
      else out[i] = eased((t + i) * 3, (n) => (hash(i * 13 + n) < 0.12 ? 0.32 : 0.05));
    }
  } else if (k === 'rim' || k === 'rimdim') {
    const head = ((t * TAU) / 0.9 + s) % TAU;
    for (let i = 0; i < n; i++) {
      const a = P.pts[i][3],
        front = Math.sin(a) > 0 ? 1 : 0.35;
      let v = k === 'rimdim' ? 0.18 : 0.05;
      if (st > 0.02) {
        let da = Math.abs(a - head) % TAU;
        if (da > Math.PI) da = TAU - da;
        v = Math.max(v, st * smooth(0.9, 0, da));
      }
      out[i] = v * front;
    }
  } else if (k === 'chain') {
    const sp2 = 1.2 + hash(s);
    for (let i = 0; i < n; i++) {
      const q = (((t * sp2 - i * 0.35) % 4) + 4) % 4;
      out[i] = Math.max(0.06, q < 0.4 ? 0.5 * (1 - q / 0.4) : 0) + st * 0.6;
    }
  } else if (k === 'wave') {
    const trig = Math.max(st, lit > 0.25 ? 1 : 0);
    c.waveT = trig > 0.5 && !(c.waveT > 0 && t - c.waveT < 5) ? t : c.waveT;
    for (let i = 0; i < n; i++) {
      const q = c.waveT != null ? t - c.waveT - i * 0.22 : -1;
      out[i] = q > 0 && q < 1.4 ? 0.85 * (1 - q / 1.4) : 0.02;
    }
  } else if (k === 'krill' || k === 'startle') {
    for (let i = 0; i < n; i++) out[i] = st > 0.02 ? st * eased(t * 10, (n) => (hash(i * 7 + n) < 0.5 ? 1 : 0.2)) : k === 'krill' ? 0 : 0.03;
  } else if (k === 'flash') {
    const per = 3 + 7 * hash(s),
      ph = (t + s * per) % per,
      v = ph < 0.12 || (ph > 0.3 && ph < 0.42) ? 1 : 0.02;
    out[0] = out[1] = Math.max(v, st);
  } else if (k === 'speckle') {
    for (let i = 0; i < n; i++) out[i] = 0.12 + 0.1 * wob(t * 0.7, s + i) + st * 0.6;
  } else if (k === 'vampire') {
    for (let i = 0; i < n; i++) out[i] = P.pts[i][3] === 0 ? 0.3 + 0.08 * wob(t, s + i) : st * eased(t * 8, (n) => (hash(i + n) < 0.6 ? 1 : 0.3));
  } else {
    for (let i = 0; i < n; i++) out[i] = Math.max(0, 0.14 + 0.1 * wob(t * 0.5, s + i * 3)) + st * 0.5;
  }
}
