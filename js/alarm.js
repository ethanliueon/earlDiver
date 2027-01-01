// (3.3.0) The sub's alarm: a rotating red beacon at the top of the screen, and a klaxon, while something is
// wrong aboard: the hull is under 40 % (the cabin is leaking air), she is past her rated depth (and at crush
// depth further down), or the thing in the deep is on the sonar. It shows from the helm and in the back of the sub.
import { clamp, TAU } from './util.js';

// (4.5.0) what is wrong with the sub right now, whether or not Earl is aboard (so leaving and coming back never
// sets it off again): the hull breached (0 %), past her rated depth or at crush depth, and (only while he is in her)
// the thing in the deep on the sonar. [{ id, text }]
export function alarmsOf(g) {
  if (!g || g.mode !== 'play' || !g.earl || !g.sub || g.sub.imploded || g.sub.docked) return [];
  const sub = g.sub,
    out = [],
    ent = g.entity;
  if (sub.hull <= 0.001) out.push({ id: 'hull0', text: 'Hull breached' });
  if (sub.y > sub.rated * 1.33) out.push({ id: 'crush', text: 'Crush depth! Ascend' });
  else if (sub.y > sub.rated) out.push({ id: 'depth', text: `Past rated depth: ${Math.round(sub.y)} / ${sub.rated} m` });
  if (g.earl.inSub && ent && (ent.dist ?? Infinity) < 200 && ent.state !== 'away') out.push({ id: 'contact', text: 'Contact on sonar' });
  return out;
}

export class Beacon {
  constructor(audio) {
    this.audio = audio;
    this.rot = 0;
    this.on = 0;
    this.hornT = 0;
    this.ids = '';
    const el = document.createElement('div');
    el.id = 'beacon';
    el.hidden = true;
    el.innerHTML = '<canvas width="96" height="104"></canvas><ul class="bc-list"></ul>';
    document.body.appendChild(el);
    this.el = el;
    this.cv = el.querySelector('canvas');
    this.list = el.querySelector('.bc-list');
  }
  // (4.0.0) rooms: whether he is in the sub's rooms, the only place the beacon and its tags are seen. The
  // alarm sounds once when something new goes wrong (not on a loop), muffled by the water round the hull.
  // (4.5.0) the sound: a breached hull loops without end until it is mended or she goes; anything else plays the
  // alarm three times and fades. It belongs to the sub: out in the water Earl hears it muffled, quieter with
  // distance, gone by about 40 m; back aboard it is as it was (never started over). The red light is only for
  // when he is aboard.
  update(g, dt, rooms = false) {
    if (g && g.paused) return;
    const A = g ? alarmsOf(g) : [],
      live = A.length > 0,
      aboard = !!(g && g.earl && g.earl.inSub),
      au = this.audio;
    if (g) g.alarm = live && aboard ? { rot: this.rot, list: A } : null;
    this.on = clamp(this.on + (live && aboard ? dt * 4 : -dt * 3), 0, 1);
    if (live || this.on > 0) this.rot = (this.rot + dt * 5.2) % TAU;
    const now = performance.now(),
      last = this.lastOn || (this.lastOn = new Map());
    const isNew = (id) => !last.has(id) || now - last.get(id) > 4000; // quiet for 4 s first: hovering at a limit does not set it off over and over
    const newOnes = A.filter((a) => isNew(a.id));
    for (const a of A) last.set(a.id, now);
    const breach = A.some((a) => a.id === 'hull0');
    if (au && au.ready && au.alarmPlay) {
      if (newOnes.some((a) => a.id === 'hull0')) au.alarmPlay('loop');
      else if (newOnes.length && !au.alarmPlaying()) au.alarmPlay('three');
      if (this.breach && !breach && au.alarmNode && au.alarmNode.mode === 'loop') au.stopAlarm(1.2); // mended in time
      if (!live && this.wasLive) au.stopAlarm(1.2);
      const d = g && g.earl && g.sub ? Math.hypot(g.earl.x - g.sub.x, g.earl.y - g.sub.y) : 0;
      au.alarmSet(aboard ? (rooms ? 1800 : 1000) : 380, aboard ? 1 : clamp(1 - d / 40, 0, 1) * 0.7);
    }
    this.breach = breach;
    this.wasLive = live;
    if (this.say && aboard) for (const a of newOnes) if (a.id !== 'hull0') this.say(a.text, a.id === 'contact' ? 'warn' : 'danger');
    const hid = !rooms || this.on <= 0;
    if (this.el.hidden !== hid) this.el.hidden = hid; // (5.4) only on a change: each write is a style pass
    if (this.el.hidden) return;
    this.list.innerHTML = '';
    this.draw(live && aboard);
  }
  draw(live) {
    const c = this.cv,
      x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    drawBeacon(x, c.width / 2, 0, 1, this.rot, live);
  }
}

// (3.6.0) the beacon itself, hung from a ceiling at (x, top), scaled by k: lit and turning (rot) when live, a dark
// red dome when not. Used by the floating beacon above and as a fixture in the sub's rooms.
export function drawBeacon(x, x0, top, k, r, live) {
  const W = 96,
    H = 104,
    cx = W / 2;
  x.save();
  x.translate(x0 - cx * k, top);
  x.scale(k, k);
  x.transform(1, 0, 0, -1, 0, H - 4); // drawn upside down: its base against the ceiling
  const face = live ? Math.cos(r) : 0,
    lit = live ? 1 : 0.3;
  // the bracket up into the ceiling
  x.fillStyle = '#1a1b1c';
  x.fillRect(cx - 5, 92, 10, 12);
  x.fillStyle = '#2c2e30';
  x.fillRect(cx - 18, 100, 36, 4);
  // the glow around it, strongest when the mirror faces out
  const gl = x.createRadialGradient(cx, 46, 4, cx, 46, 48);
  gl.addColorStop(0, `rgba(240,80,50,${(0.4 * lit * (0.45 + 0.55 * Math.max(0, face))).toFixed(3)})`);
  gl.addColorStop(1, 'rgba(255,40,20,0)');
  x.fillStyle = gl;
  x.fillRect(0, 0, W, H);
  // the dome
  const dome = new Path2D();
  dome.moveTo(cx - 26, 78);
  dome.lineTo(cx - 21, 30);
  dome.quadraticCurveTo(cx, 16, cx + 21, 30);
  dome.lineTo(cx + 26, 78);
  dome.closePath();
  const dg = x.createLinearGradient(cx - 26, 0, cx + 26, 0);
  dg.addColorStop(0, '#4e130e');
  dg.addColorStop(0.3, '#a8301f');
  dg.addColorStop(0.55, '#d4573d');
  dg.addColorStop(1, '#43100b'); // (4.0.0) an old, sun-faded red, not a toy's
  x.fillStyle = dg;
  x.fill(dome);
  x.save();
  x.clip(dome);
  // the turning mirror: a bright band that slides across and narrows as it turns away
  const bx = cx + Math.sin(r) * 15,
    bw = 5 + 11 * Math.max(0, face);
  const mg = x.createLinearGradient(bx - bw, 0, bx + bw, 0);
  mg.addColorStop(0, 'rgba(255,200,170,0)');
  mg.addColorStop(0.5, `rgba(255,236,210,${(0.9 * lit).toFixed(3)})`);
  mg.addColorStop(1, 'rgba(255,200,170,0)');
  x.fillStyle = mg;
  x.fillRect(bx - bw, 26, bw * 2, 52);
  // ribs in the plastic, and a sheen
  x.strokeStyle = 'rgba(80,0,0,0.35)';
  x.lineWidth = 1;
  for (let k = -3; k <= 3; k++) {
    x.beginPath();
    x.moveTo(cx + k * 7.5, 78);
    x.lineTo(cx + k * 6, 24);
    x.stroke();
  }
  x.fillStyle = 'rgba(255,255,255,0.22)';
  x.fillRect(cx - 17, 30, 4, 44);
  if (!live) {
    x.fillStyle = 'rgba(24,4,2,0.62)';
    x.fillRect(0, 0, W, H);
  } // off: dark red plastic
  x.restore();
  x.strokeStyle = 'rgba(40,0,0,0.6)';
  x.lineWidth = 1;
  x.stroke(dome);
  // (9.20.0) its guard: a wire cage of steel bars over the dome, two hoops round it and a cap at its tip, as a ship's
  // beacon has (bare, the dome read as a red bucket hung from the ceiling)
  {
    const bar = (x0b, y0b, x1b, y1b, cpx, cpy) => {
      x.beginPath();
      x.moveTo(x0b, y0b);
      x.quadraticCurveTo(cpx, cpy, x1b, y1b);
      x.stroke();
    };
    x.lineCap = 'round';
    for (const [lw, col, oy] of [
      [3.2, '#141516', 0.6],
      [1.6, '#6e6a63', 0]
    ]) {
      x.lineWidth = lw;
      x.strokeStyle = col;
      for (const s of [-1, 0, 1]) bar(cx + s * 28, 78 + oy, cx + s * 3, 14 + oy, cx + s * 27, 22 + oy);
      for (const [hy, hw] of [
        [58, 26.5],
        [36, 22.5]
      ]) {
        x.beginPath();
        x.ellipse(cx, hy + oy, hw, 2.4, 0, 0, Math.PI);
        x.stroke();
      }
    }
    x.fillStyle = '#2a2b2c';
    x.beginPath();
    x.ellipse(cx, 14, 6, 3, 0, 0, Math.PI * 2);
    x.fill();
  }
  // the base
  const bg = x.createLinearGradient(0, 76, 0, 96);
  bg.addColorStop(0, '#3a3c3e');
  bg.addColorStop(0.4, '#151617');
  bg.addColorStop(1, '#050505');
  x.fillStyle = bg;
  x.beginPath();
  x.roundRect(cx - 31, 76, 62, 18, 4);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,0.14)';
  x.fillRect(cx - 29, 78, 58, 2);
  // the flare, when it faces you
  if (live && face > 0.55) {
    const k = (face - 0.55) / 0.45,
      fx = bx,
      fy = 50;
    x.save();
    x.globalCompositeOperation = 'lighter';
    const fg = x.createRadialGradient(fx, fy, 0, fx, fy, 30 * k + 6);
    fg.addColorStop(0, `rgba(255,236,214,${(0.7 * k).toFixed(3)})`);
    fg.addColorStop(0.3, `rgba(255,120,60,${(0.5 * k).toFixed(3)})`);
    fg.addColorStop(1, 'rgba(255,60,20,0)');
    x.fillStyle = fg;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = `rgba(255,220,190,${(0.7 * k).toFixed(3)})`;
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(fx - 34 * k, fy);
    x.lineTo(fx + 34 * k, fy);
    x.moveTo(fx, fy - 20 * k);
    x.lineTo(fx, fy + 20 * k);
    x.stroke();
    x.restore();
  }
  x.restore();
}
