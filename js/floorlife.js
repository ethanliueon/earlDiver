// (7.31.0, owner: "if it moves it can be caught") The animals of the floor move. They stand in world.js's W.statics (a
// place on the floor, a size, a facing); until now every one of them stood still for good. Here each kind near the diver
// does what it does: crabs, lobsters, shrimps and isopods walk a little and rest; an octopus crawls on its arms and sits;
// stars, urchins, cucumbers and snails creep; and each answers him when he comes close (a crab scuttles off, a lobster
// flips away backwards, a scallop claps itself along in hops, a snail draws into its shell). Nothing here is physics:
// each animal is a small set of states with times, kept within a few metres of where the world put it, on ground it
// can stand on. The picture is render.js drawStatic (s.seq and s.seqT name the posed frame).
const WALK = { crab: 0.26, lobster: 0.2, shrimp: 0.17, isopod: 0.11, octopus: 0.15 },
  CREEP = { star: 0.012, urchin: 0.016, cucumber: 0.008, seapig: 0.02, conch: 0.014, abalone: 0.01, bobbit: 0.03 };
const rnd = (a, b) => a + Math.random() * (b - a);
export function updateFloorLife(g, dt) {
  if (!(dt > 0) || !g.world || !g.world.statics) return;
  const W = g.world,
    e = g.earl,
    px = e.x,
    py = e.y,
    near = !e.inSub;
  for (const s of W.statics) {
    if (Math.abs(s.x - px) > 34 || Math.abs(s.y - py) > 26) continue;
    const k = s.sp.v.s,
      wv = WALK[k],
      cv = CREEP[k];
    if (!wv && !cv && k !== 'scallop') continue;
    const m = s.m || (s.m = { home: s.x, st: 'rest', t: rnd(0.5, 6), dir: Math.random() < 0.5 ? -1 : 1, v: 0, cool: 0, px: s.x }),
      d = Math.hypot(s.x - px, s.y - 0.3 - py),
      away = s.x >= px ? 1 : -1;
    m.t -= dt;
    m.cool -= dt;
    if (k === 'scallop') {
      /* it lies shut; close to him it claps itself away in three hops */
      if (m.st !== 'hop' && near && d < 1.6 && m.cool <= 0) {
        m.st = 'hop';
        m.t = 1.5;
        m.dir = away;
      }
      if (m.st === 'hop') {
        const u = 1 - Math.max(0, m.t) / 1.5,
          f = W.floorAt(s.x + m.dir * 1.9 * dt * (1 - u * 0.6));
        if (!W.rockAt(s.x + m.dir * 0.3, f - 0.3)) s.x += m.dir * 1.9 * dt * (1 - u * 0.6);
        s.y = W.floorAt(s.x) - 0.55 * Math.abs(Math.sin(u * 3 * Math.PI)) * (1 - u * 0.5);
        s.pose = null;
        if (m.t <= 0) {
          m.st = 'rest';
          m.cool = 2.5;
          s.y = W.floorAt(s.x);
        }
      }
      continue;
    }
    if (k === 'conch' || k === 'abalone') {
      const want = near && d < 1.3 ? 1 : 0;
      s.tuck = (s.tuck || 0) + (want - (s.tuck || 0)) * Math.min(1, dt * (want ? 6 : 1.2));
      if (s.tuck > 0.3) continue;
    } /* drawn in: it does not creep */
    if (wv && near && d < 1.9 && m.cool <= 0 && m.st !== 'flee') {
      m.st = 'flee';
      m.t = k === 'octopus' ? 2.2 : 1.5;
      m.dir = away;
      m.cool = 4;
      s.seq = k === 'octopus' ? 'crawl' : 'startle';
      s.seqT = 0;
    } /* he is on it: off it goes */
    if (m.t <= 0) {
      if (m.st === 'rest') {
        m.st = 'go';
        m.t = wv ? rnd(1.4, 4.5) : rnd(6, 20);
        m.dir = Math.abs(s.x - m.home) > 3.5 ? (s.x > m.home ? -1 : 1) : Math.random() < 0.5 ? -1 : 1;
      } else {
        m.st = 'rest';
        m.t = wv ? rnd(2.5, 9) : rnd(3, 12);
      }
    }
    const sp = m.st === 'flee' ? (wv || 0.1) * (k === 'lobster' ? 5 : 3.2) : m.st === 'go' ? wv || cv : 0;
    m.v += (sp - m.v) * Math.min(1, dt * 5);
    if (m.v > 0.001) {
      const nx = s.x + m.dir * m.v * dt,
        nd = W.floorAt(nx),
        steep = Math.abs(W.floorAt(nx + m.dir * 0.6) - nd) > 0.75;
      if (steep || W.rockAt(nx + m.dir * 0.4, nd - 0.3) || nd < Math.max(0.8, s.sp.dmin * 0.5) || nd > s.sp.dmax * 1.15 + 5) {
        m.dir = -m.dir;
        if (m.st !== 'flee') {
          m.st = 'rest';
          m.t = rnd(1, 4);
        }
      } /* ground it cannot cross: it turns */
      else {
        s.x = nx;
        s.y = nd;
        if (Math.abs(s.x - m.px) > 0.25) {
          s.pose = null;
          m.px = s.x;
        }
        if (k !== 'crab' && !(k === 'lobster' && m.st === 'flee'))
          s.flip = m.dir > 0 ? 1 : -1; /* a crab goes sideways and keeps its face; a lobster flees tail first */
      }
    }
    if (wv) {
      if (m.st === 'flee' && k !== 'octopus' && (s.seqT || 0) < 0.5) s.seqT = (s.seqT || 0) + dt;
      else if (m.v > wv * 0.25) {
        const nm = k === 'octopus' ? 'crawl' : 'swim';
        if (s.seq !== nm) {
          s.seq = nm;
          s.seqT = 0;
        }
        s.seqT += dt * Math.min(2.2, m.v / wv);
      } else {
        const nm = k === 'octopus' ? 'sit' : 'rest';
        if (s.seq !== nm) {
          s.seq = nm;
          s.seqT = 0;
        }
        s.seqT += dt;
      }
    }
  }
}
