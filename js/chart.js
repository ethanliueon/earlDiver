// (4.10.0) the chart: the whole sea in section, as the quest maps draw it, with the player's own markers. Click the
// water or the seabed to set a marker there, name it and pick its colour; click a marker to rename it, follow it (the
// tutorial's trail leads there) or take it off. Markers are kept with the save, and show in the sea as small pins.
import { X0 as SEA_X0, mapX } from './mapx.js';
const SEA_X1 = 4994; // (7.8.2, owner) the chart ends at the island: the second sea is never on the map
import { BOAT, STATION, DAVE } from './world.js';
import { TRAVEL, TRAVEL_PEARLS } from './travel.js'; // (8.11.0, owner) travel points in place of sail points

const DEPTH = 5200,
  MAX_MARKS = 24;
// (6.9.1) the game's own palette: bone, rust, olive, sea-grey, ochre (no bright gold, cyan or lilac)
export const MARK_COLS = ['#d9cfae', '#b0603c', '#8a9a5a', '#7f97a0', '#b8924a'];
const ZONES = [
  [0, 'Sunlight'],
  [200, 'Twilight'],
  [1000, 'Midnight'],
  [4000, 'Abyss']
];
const PAPER = '#d8cbae',
  INK = 'rgba(30,24,16,0.92)'; // (9.2.0) the book's paper and the chart's ink
// a word inked on the chart: the paper laid round it first, so it reads over hatching
function inked(x, txt, px, py, col) {
  x.save();
  x.lineJoin = 'round';
  x.strokeStyle = 'rgba(216,203,174,0.92)';
  x.lineWidth = 3.4;
  x.strokeText(txt, px, py);
  x.fillStyle = col;
  x.fillText(txt, px, py);
  x.restore();
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const markersOf = (P) => (P.markers = Array.isArray(P.markers) ? P.markers : []);

export class Chart {
  constructor(h) {
    this.h = h; // { getGame, getProfile, save, follow(marker|null), following() }
    const el = (this.el = document.createElement('section'));
    el.id = 'chart';
    el.hidden = true;
    el.innerHTML = `<div class="ch-panel"><header><div class="ch-plate"><h2>Chart</h2></div><span class="ch-hint">Tap the sea to set a marker</span><button class="ch-close" aria-label="Close">×</button></header>
      <div class="ch-wrap"><canvas class="ch-map" width="1040" height="560"></canvas><div class="ch-edit" hidden></div></div>
      <footer><span class="ch-at"></span><div class="ch-list"></div></footer></div>`;
    document.body.appendChild(el);
    this.cv = el.querySelector('.ch-map');
    this.edit = el.querySelector('.ch-edit');
    this.hover = null;
    this.sel = null;
    this.floor = null;
    el.addEventListener('click', (ev) => {
      if (ev.target === el || ev.target.closest('.ch-close')) {
        this.toggle(false);
        return;
      }
      const a = ev.target.closest('[data-ch]');
      if (!a) return;
      const [act, i] = a.dataset.ch.split('|'),
        M = markersOf(this.h.getProfile()),
        m = M[+i];
      if (act === 'pick' && m) this.openEdit(m, false);
      else if (act === 'follow' && m) {
        this.h.follow(this.h.following() === m ? null : m);
        this.list();
        this.draw();
      }
    });
    this.cv.addEventListener('mousemove', (ev) => {
      this.hover = this.toWorld(ev);
      this.draw();
    });
    this.cv.addEventListener('mouseleave', () => {
      this.hover = null;
      this.draw();
    });
    this.cv.addEventListener('click', (ev) => {
      const P = this.h.getProfile(),
        M = markersOf(P),
        hit = this.markerAt(ev);
      if (hit) {
        this.openEdit(hit, false);
        return;
      }
      const sp = this.sailAt(ev);
      if (sp) {
        this.openSail(sp);
        return;
      } // (6.8.1)
      if (!this.edit.hidden) {
        this.closeEdit();
        return;
      }
      const w = this.toWorld(ev);
      if (!w) return;
      if (M.length >= MAX_MARKS) {
        this.flash(`The chart holds ${MAX_MARKS} markers: take one off first`);
        return;
      }
      this.openEdit({ x: w.x, y: w.y, name: `Marker ${M.length + 1}`, col: MARK_COLS[M.length % MARK_COLS.length] }, true);
    });
  }
  isOpen() {
    return !this.el.hidden;
  }
  toggle(force) {
    const open = force === undefined ? this.el.hidden : force;
    this.el.hidden = !open;
    cancelAnimationFrame(this.raf);
    this.closeEdit();
    if (!open) return;
    {
      const P = this.h.getProfile && this.h.getProfile();
      if (P && P.chartNew) {
        P.chartNew = false;
        this.h.save && this.h.save();
      }
    } // (8.11.1) the chart's "!" (a travel point found) goes once it has been opened
    const g = this.h.getGame();
    this.floor = [];
    for (let m = SEA_X0; m <= SEA_X1; m += 5)
      this.floor.push(Math.max(0, Math.min(DEPTH, g.world.floorAt(m)))); /* (7.8.0) the first sea, west wall to the island */
    this.list();
    // (10.0.0) the plate takes the shape of its place on the page, so all of it shows with the markers' line under it (it was
    // one fixed shape, taller than the page: its foot and the list ran off the book)
    {
      const w = this.cv.parentElement,
        cw = w.clientWidth,
        ch = w.clientHeight;
      if (cw > 80 && ch > 80) {
        const hh = Math.max(340, Math.min(640, Math.round((this.cv.width * ch) / cw)));
        if (Math.abs(hh - this.cv.height) > 2) this.cv.height = hh;
      }
    }
    const loop = () => {
      if (this.el.hidden) return;
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    loop();
  }
  // metres to the canvas and back: the whole width of the sea, the depth to 5,200 m
  get geo() {
    const W = this.cv.width,
      H = this.cv.height,
      top = 62,
      bot = 8;
    /* (8.11.1) a strip of sky tall enough for the travel pins and their names */ return {
      W,
      H,
      X: (m) => ((m - SEA_X0) / (SEA_X1 - SEA_X0)) * W,
      Y: (y) => top + (y / DEPTH) * (H - top - bot),
      top,
      bot
    };
  }
  toWorld(ev) {
    const r = this.cv.getBoundingClientRect(),
      { W, H, top, bot } = this.geo;
    const px = (ev.clientX - r.left) * (W / r.width),
      py = (ev.clientY - r.top) * (H / r.height);
    const x = Math.max(SEA_X0, Math.min(SEA_X1, SEA_X0 + (px / W) * (SEA_X1 - SEA_X0))),
      y = ((py - top) / (H - top - bot)) * DEPTH;
    if (y < -60) return null;
    const fl = this.floorAt(x);
    return { x, y: Math.max(0, Math.min(y, fl - 1)), rock: y > fl + 40 };
  }
  floorAt(x) {
    const i = (x - SEA_X0) / 5,
      a = this.floor[Math.floor(i)] ?? 0,
      b = this.floor[Math.ceil(i)] ?? a;
    return a + (b - a) * (i - Math.floor(i));
  }
  markerAt(ev) {
    const r = this.cv.getBoundingClientRect(),
      { W, H, X, Y } = this.geo;
    const px = (ev.clientX - r.left) * (W / r.width),
      py = (ev.clientY - r.top) * (H / r.height);
    let best = null,
      bd = 13;
    for (const m of markersOf(this.h.getProfile())) {
      const d = Math.hypot(X(m.x) - px, Y(m.y) - 9 - py);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return best;
  }
  // (6.8.1) a found point near the tap: (8.11.0) a travel point, its living light on the surface line
  sailAt(ev) {
    if (!this.h.sailFound) return null;
    const r = this.cv.getBoundingClientRect(),
      { W, H, X, Y } = this.geo,
      F = this.h.sailFound();
    const px = (ev.clientX - r.left) * (W / r.width),
      py = (ev.clientY - r.top) * (H / r.height);
    let best = null,
      bd = 24;
    for (const s of TRAVEL) {
      if (!F[s.id]) continue;
      const d = Math.hypot(X(s.x) - px, (Y(0) - (s.id === 'home' ? 26 : 13) - py) * 0.7);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  }
  // (8.11.0, owner) its plate: the place, Travel with its price in pearls, and when it cannot be done the reason, plainly;
  // on foot (or with the sub in its cradle) a quiet note that the sub stays where it is
  openSail(s) {
    this.sel = null;
    const { W, X, Y } = this.geo,
      r = this.cv.getBoundingClientRect(),
      k = r.width / W,
      ed = this.edit,
      why = this.h.sailWhy(s),
      sub = this.h.withSub && this.h.withSub();
    ed.innerHTML = `<div class="ce-head">${esc(s.name)}</div>
      <div class="ce-btns"><button class="ce-save ce-sail"${why ? ' disabled' : ''}>Travel <span class="ce-pr"><img src="assets/ui/icons/pearl.png" alt="">${TRAVEL_PEARLS}</span></button><button class="ce-cancel">Close</button></div>${why ? `<div class="ce-why">${esc(why)}</div>` : !sub ? '<div class="ce-why">Sub stays behind</div>' : ''}`;
    ed.hidden = false;
    const left = X(s.x) * k,
      ew = ed.offsetWidth || 220; /* (8.11.0) its real width: an assumed one let it run past the chart's edge */
    ed.style.left = Math.max(6, Math.min(r.width - ew - 6, left - ew / 2)) + 'px';
    ed.style.top = Math.max(6, Y(0) * k + 18) + 'px';
    ed.onclick = (ev) => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      if (b.classList.contains('ce-sail')) {
        this.closeEdit();
        this.h.sail(s.id);
      } else this.closeEdit();
    };
  }
  flash(t) {
    const a = this.el.querySelector('.ch-at');
    a.textContent = t;
    a.classList.add('warn');
    clearTimeout(this.fT);
    this.fT = setTimeout(() => a.classList.remove('warn'), 1600);
  }
  // the plate where a marker is named: its name, its colour, and what to do with it
  openEdit(m, isNew) {
    this.sel = m;
    const { W, X, Y } = this.geo,
      r = this.cv.getBoundingClientRect(),
      k = r.width / W;
    const ed = this.edit,
      following = this.h.following() === m;
    ed.innerHTML = `<div class="ce-head">${isNew ? 'New marker' : 'Marker'} <small>${Math.round(m.y).toLocaleString()} m deep</small></div>
      <input class="ce-name" maxlength="28" value="${esc(m.name)}" spellcheck="false">
      <div class="ce-cols">${MARK_COLS.map((c) => `<button class="ce-col${c === m.col ? ' on' : ''}" data-col="${c}" style="--c:${c}" aria-label="Colour"></button>`).join('')}</div>
      <div class="ce-btns"><button class="ce-save">${isNew ? 'Set marker' : 'Save'}</button>${isNew ? '<button class="ce-cancel">Cancel</button>' : `<button class="ce-follow">${following ? 'Stop following' : 'Follow'}</button><button class="ce-del">Remove</button>`}</div>`;
    ed.hidden = false;
    const left = X(m.x) * k,
      topY = Y(m.y) * k,
      ew = 250;
    ed.style.left = Math.max(6, Math.min(r.width - ew - 6, left + (left > r.width / 2 ? -ew - 16 : 16))) + 'px';
    ed.style.top = Math.max(6, Math.min(r.height - 170, topY - 40)) + 'px';
    let col = m.col;
    const name = ed.querySelector('.ce-name');
    const save = () => {
      const M = markersOf(this.h.getProfile());
      m.name = name.value.trim().slice(0, 28) || 'Marker';
      m.col = col;
      if (isNew) M.push(m);
      this.h.save();
      this.closeEdit();
      this.list();
    };
    ed.onclick = (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.col) {
        col = b.dataset.col;
        ed.querySelectorAll('.ce-col').forEach((x) => x.classList.toggle('on', x === b));
        if (!isNew) {
          m.col = col;
          this.h.save();
        }
      } else if (b.classList.contains('ce-save')) save();
      else if (b.classList.contains('ce-cancel')) this.closeEdit();
      else if (b.classList.contains('ce-follow')) {
        m.name = name.value.trim().slice(0, 28) || m.name;
        this.h.follow(following ? null : m);
        this.h.save();
        this.closeEdit();
        this.list();
      } else if (b.classList.contains('ce-del')) {
        const M = markersOf(this.h.getProfile()),
          i = M.indexOf(m);
        if (i >= 0) M.splice(i, 1);
        if (this.h.following() === m) this.h.follow(null);
        this.h.save();
        this.closeEdit();
        this.list();
      }
    };
    name.onkeydown = (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Enter') save();
      else if (ev.key === 'Escape') this.closeEdit();
    };
    setTimeout(() => {
      name.focus();
      name.select();
    }, 0);
  }
  closeEdit() {
    this.edit.hidden = true;
    this.sel = null;
    if (document.activeElement && this.edit.contains(document.activeElement)) document.activeElement.blur();
  }
  list() {
    const M = markersOf(this.h.getProfile()),
      f = this.h.following();
    this.el.querySelector('.ch-list').innerHTML = M.length
      ? M.map(
          (m, i) =>
            `<span class="ch-chip${f === m ? ' on' : ''}"><button data-ch="pick|${i}"><i style="background:${m.col}"></i>${esc(m.name)} <small>${Math.round(m.y).toLocaleString()} m</small></button><button class="ch-go" data-ch="follow|${i}" title="${f === m ? 'Stop following' : 'Follow: a trail leads there'}">${f === m ? '■' : '➜'}</button></span>`
        ).join('')
      : '<span class="ch-none">No markers yet</span>';
  }
  draw() {
    const g = this.h.getGame(),
      P = this.h.getProfile();
    if (!g || !P || !this.floor) return;
    const x = this.cv.getContext('2d'),
      { W, H, X, Y, top } = this.geo,
      t = performance.now() / 1000;
    // (9.2.0) the chart is engraved on the book's own paper (chart.js plate, made once): the water hatched in blue-black
    // ink, closer with depth; the seabed cut in sepia, its relief in lines along the top; the zones named in ink
    x.clearRect(0, 0, W, H);
    x.drawImage(this.plate(), 0, 0);
    // the deepest he has been: a dashed rust line
    const deep = Math.max(P.deepest || 0, g.earl.maxDepth || 0);
    x.font = '600 13px "Alegreya SC", "Arial Narrow", sans-serif';
    x.textBaseline = 'alphabetic';
    if (deep > 30) {
      x.strokeStyle = 'rgba(138,58,36,0.75)';
      x.lineWidth = 1.4;
      x.setLineDash([6, 5]);
      x.beginPath();
      x.moveTo(0, Y(deep));
      x.lineTo(W, Y(deep));
      x.stroke();
      x.setLineDash([]);
      x.lineWidth = 1;
      inked(x, `deepest so far, ${Math.round(deep).toLocaleString()} m`, 200, Y(deep) - 5, 'rgba(110,44,26,0.95)');
    }
    // places he knows: the Margaret, the station and Dave once found
    const label = (px, py, txt, col = INK) => {
      const w2 = x.measureText(txt).width / 2;
      x.textAlign = 'center';
      inked(x, txt, Math.max(w2 + 4, Math.min(W - w2 - 4, px)), py, col);
      x.textAlign = 'left';
    };
    {
      const bx = X(BOAT.x),
        by = Y(0);
      x.fillStyle = INK;
      x.beginPath();
      x.moveTo(bx - 9, by - 3);
      x.lineTo(bx + 9, by - 3);
      x.lineTo(bx + 6, by + 2);
      x.lineTo(bx - 6, by + 2);
      x.closePath();
      x.fill();
      x.fillRect(bx - 1, by - 11, 2, 8);
    } /* (8.11.1) her name is on home's pin, which stands on her mast */
    const site = (sx, txt) => {
      const py = Y(this.floorAt(sx));
      x.fillStyle = PAPER;
      x.fillRect(X(sx) - 5, py - 8, 10, 9);
      x.fillStyle = INK;
      x.fillRect(X(sx) - 4, py - 7, 8, 7);
      x.fillStyle = PAPER;
      x.fillRect(X(sx) - 2, py - 5, 4, 3);
      label(X(sx), py - 11, txt);
    };
    // (4.28) the lie of the land, named on the seabed itself: the kelp under the boat, the seamount, the plain, the trench
    if (!this.landmarks) {
      const F = (m) => this.floorAt(m),
        pick = (a, b, better) => {
          let bx = a;
          for (let m = a; m <= b; m += 10) if (better(F(m), F(bx))) bx = m;
          return bx;
        };
      this.landmarks = [
        [4750, 'kelp forest'],
        [pick(mapX(2400), mapX(3900), (u, v) => u < v) + 60, 'seamount'],
        [mapX(3620), 'abyssal plain'],
        [pick(mapX(100), mapX(2150), (u, v) => u > v), 'trench']
      ]; /* (7.8.2) in the shortened sea */
    }
    x.save();
    x.font = '600 12px "Alegreya SC", "Arial Narrow", sans-serif';
    x.textAlign = 'center';
    x.letterSpacing = '1.5px';
    for (const [mx, nm] of this.landmarks)
      inked(x, nm /* (9.8.0) mixed case */, Math.max(60, Math.min(W - 60, X(mx))), Math.min(H - 8, Y(this.floorAt(mx)) + 22), 'rgba(44,32,20,0.82)');
    x.restore();
    // (8.11.1, owner: "just a normal placeholder, like a location icon") the travel points found: a location pin inked in
    // the chart's own hand, like the story's compass: a rust head drawn to a point, a bone ring with the hole through it,
    // a dark ink edge, half in shade, its faint shadow on the water, the place's name small above. Home's pin stands on
    // the Margaret's mast, so the boat is still seen.
    if (this.h.sailFound) {
      const F = this.h.sailFound();
      x.save();
      x.font = '600 11px "Alegreya SC", "Arial Narrow", sans-serif';
      x.textAlign = 'center';
      for (const s of TRAVEL) {
        if (!F[s.id]) continue;
        travelPin(x, X(s.x), Y(0) - (s.id === 'home' ? 12 : 0), s.id === 'home' ? 'the Margaret' : s.name);
      }
      x.restore();
    }
    // (10.1.0, owner: "yes chart marks") the places people have told him of, pencilled on his chart: a small cross where
    // the place is, its name in the written hand out in clear paper, a pencil line between. Written once and kept
    // (pencil(): the hand differs with every stroke, so it is never written again each frame).
    {
      const M = this.h.peopleMarks ? this.h.peopleMarks() : null;
      if (M && M.length) x.drawImage(this.pencil(M), 0, 0);
    }
    // (8.7.0, owner's picture: a ring, four long points through it, four short between, a boss at the centre) where the main
    // story wants him next: the story's compass, inked in the chart's own bone with its north point rust, each point half in shade
    {
      const G0 = this.h.getGame && this.h.getGame(),
        q = G0 && G0.storyGoal;
      if (q) {
        const cx = X(q.x),
          cy = Math.max(18, Y(Math.max(0, q.y))),
          R = 13,
          ink = 'rgba(30,24,16,0.9)';
        x.save();
        x.translate(cx, cy);
        x.strokeStyle = ink;
        x.lineWidth = 4.6;
        x.beginPath();
        x.arc(0, 0, R * 0.74, 0, Math.PI * 2);
        x.stroke();
        x.strokeStyle = '#e6dcc0';
        x.lineWidth = 2.6;
        x.stroke(); /* the ring */
        const point = (a, L, w, col) => {
          x.save();
          x.rotate(a);
          x.beginPath();
          x.moveTo(0, -L);
          x.lineTo(w, 0);
          x.lineTo(-w, 0);
          x.closePath();
          x.fillStyle = col;
          x.fill();
          x.strokeStyle = ink;
          x.lineWidth = 0.9;
          x.stroke();
          x.beginPath();
          x.moveTo(0, -L);
          x.lineTo(0, 0);
          x.lineTo(-w, 0);
          x.closePath();
          x.fillStyle = 'rgba(30,24,16,0.3)';
          x.fill();
          x.restore();
        };
        for (let i = 0; i < 4; i++) point(Math.PI / 4 + (i * Math.PI) / 2, R * 0.6, R * 0.17, '#b9ad8c'); /* the four short ones, inside the ring */
        for (let i = 0; i < 4; i++)
          point((i * Math.PI) / 2, R * 1.36, R * 0.24, i === 0 ? '#b0432c' : '#e6dcc0'); /* the four long ones, through it */
        x.fillStyle = ink;
        x.beginPath();
        x.arc(0, 0, R * 0.3, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#e6dcc0';
        x.beginPath();
        x.arc(0, 0, R * 0.2, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = ink;
        x.beginPath();
        x.arc(0, 0, R * 0.08, 0, Math.PI * 2);
        x.fill();
        x.restore();
      }
    }
    if (P.stationFound)
      site(STATION.x, this.h.sailFound && this.h.sailFound().station ? '' : 'the station'); /* (8.11.1) once its pin names it, not twice */
    if (P.daveVisits) site(DAVE.x, "Dave's");
    // the sub, when he is out of it; and him
    const e = g.earl;
    if (!e.inSub && g.sub && !g.sub.docked) {
      x.fillStyle = INK;
      x.beginPath();
      x.ellipse(X(g.sub.x), Y(Math.max(0, g.sub.y)), 6, 3, 0, 0, Math.PI * 2);
      x.fill();
    }
    const ex = X(e.x),
      ey = Y(Math.max(0, e.y)),
      pr = 4 + 5 * ((t * 0.8) % 1);
    x.strokeStyle = `rgba(138,58,36,${(0.8 * (1 - ((t * 0.8) % 1))).toFixed(3)})`;
    x.lineWidth = 1.5;
    x.beginPath();
    x.arc(ex, ey, pr, 0, Math.PI * 2);
    x.stroke();
    x.lineWidth = 1; /* (9.2.0) him: a rust point ringed in ink, the ring going out from it */
    x.fillStyle = PAPER;
    x.beginPath();
    x.arc(ex, ey, 5.6, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = INK;
    x.beginPath();
    x.arc(ex, ey, 4.6, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#a2472e';
    x.beginPath();
    x.arc(ex, ey, 3, 0, Math.PI * 2);
    x.fill();
    inked(x, 'you', Math.min(W - 30, ex + 8), ey + (ey < top + 14 ? 14 : -6), INK);
    // the markers: a pin each, its name beside it; the one being followed with a ring
    const f = this.h.following();
    for (const m of markersOf(P)) this.pin(x, X(m.x), Y(m.y), m.col, m.name, m === f, m === this.sel, t);
    if (this.sel && !markersOf(P).includes(this.sel)) this.pin(x, X(this.sel.x), Y(this.sel.y), this.sel.col, '', false, true, t);
    // the reading under the pointer
    const at = this.el.querySelector('.ch-at');
    if (!at.classList.contains('warn'))
      at.textContent = this.hover
        ? this.hover.rock
          ? 'rock'
          : `${Math.round(this.hover.y).toLocaleString()} m deep`
        : `You: ${Math.round(Math.max(0, e.y)).toLocaleString()} m deep`;
    if (this.hover && !this.hover.rock) {
      x.strokeStyle = 'rgba(40,32,22,0.3)';
      x.beginPath();
      x.moveTo(X(this.hover.x), top);
      x.lineTo(X(this.hover.x), H);
      x.moveTo(0, Y(this.hover.y));
      x.lineTo(W, Y(this.hover.y));
      x.stroke();
    }
    // (10.0.0, owner: the chart was "an odd yellow box with a border") no frame is drawn round it and it has no edge:
    // the engraving thins out into the page it is printed on, as a vignette plate does (edge(), a worn outline, made once)
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(this.edge(), 0, 0);
    // (10.1.0) the map opens with the story: water he may not yet enter is unsurveyed, bare paper; the engraving thins
    // out toward it over a wandering 50 px (the same eased fade as the plate's own edge), never at a ruled line
    {
      const wx = this.h.westX ? this.h.westX() : null;
      if (wx != null) {
        const px = X(wx) - 6;
        if (px > 0) {
          x.globalCompositeOperation = 'destination-out';
          x.fillStyle = '#000';
          x.fillRect(0, 0, Math.max(0, px - 50), H);
          for (let y = 0; y < H; y += 3) {
            const wob = Math.sin(y * 0.031 + 1.3) * 7 + Math.sin(y * 0.083 + 4.1) * 3.5 + Math.sin(y * 0.19) * 1.5,
              g = x.createLinearGradient(px - 50 + wob, 0, px + wob, 0);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            g.addColorStop(0.45, 'rgba(0,0,0,0.6)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            x.fillStyle = g;
            x.fillRect(Math.max(0, px - 51), y, 70, 3);
          }
        }
      }
    }
    x.globalCompositeOperation = 'source-over';
  }
  pencil(M) {
    const { W, H, X, Y } = this.geo,
      key = W + 'x' + H + ':' + M.map((m) => m.id).join(',');
    if (this._pen && this._penKey === key) return this._pen;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d'),
      ink = '46,44,52';
    x.lineCap = 'round';
    for (const m of M) {
      let sd = 17;
      for (const ch of m.id) sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647;
      const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const k = W / 1040,
        px = Math.max(10, Math.min(W - 10, X(m.x))),
        py = Math.max(14, Y(Math.max(0, m.y))),
        u = 7.6 * k,
        FONT = `italic 600 ${(17 * k).toFixed(1)}px "Alegreya SC", serif` /* the chart's own small capitals, leaning as a pencilled note does */,
        wd = (() => {
          x.font = FONT;
          return x.measureText(m.name).width;
        })();
      const lx = Math.max(6, Math.min(W - wd - 6, m.side === 'l' ? px - wd - (m.lx || 11) * k : px + m.lx * k)),
        ly = Math.max(16, Math.min(H - 8, py + m.ly * k));
      const stroke = (ax, ay, bx, by, n = 2) => {
        for (let k = 0; k < n; k++) {
          x.strokeStyle = `rgba(${ink},${(0.42 + r() * 0.25).toFixed(2)})`;
          x.lineWidth = (0.9 + r() * 0.6) * k;
          const o = () => (r() - 0.5) * 0.9,
            mx = (ax + bx) / 2 + (r() - 0.5) * 3,
            my = (ay + by) / 2 + (r() - 0.5) * 3;
          x.beginPath();
          x.moveTo(ax + o(), ay + o());
          x.quadraticCurveTo(mx, my, bx + o(), by + o());
          x.stroke();
        }
      };
      stroke(px - 5.6 * k, py - 4.6 * k, px + 5.4 * k, py + 5.2 * k, 3);
      stroke(px + 5.2 * k, py - 5.4 * k, px - 5 * k, py + 4.6 * k, 3); /* the cross, two quick strokes */
      /* (10.3.2, owner: "it being just a line pointing to the x looks a bit out of place, lets put no line at all just the name") no line from name to cross: the name stands close beside its cross */
      // (10.3.1, owner: the handwriting "looks generic font... make it the same font as the game font") the name is set in
      // the game's own italic, in pencil grey: laid three times a hair apart at uneven strength, so it sits in the paper
      // as graphite does and is never one flat print
      x.font = FONT;
      x.textAlign = 'left';
      x.textBaseline = 'alphabetic';
      for (let q = 0; q < 3; q++) {
        x.fillStyle = `rgba(${ink},${(0.3 + r() * 0.2).toFixed(2)})`;
        x.fillText(m.name, lx + (r() - 0.5) * 0.9 * k, ly + (r() - 0.5) * 0.9 * k);
      }
    }
    this._pen = c;
    this._penKey = key;
    return c;
  }
  // the vignette's shape: the whole plate less a margin that wanders a little (a seeded hand, the same every time),
  // laid down in steps so the ink fades over about 26 px instead of stopping at a line
  edge() {
    const W = this.cv.width,
      H = this.cv.height,
      key = W + 'x' + H;
    if (this._edge && this._edgeKey === key) return this._edge;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    let sd = 11;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      ph = [rnd() * 6, rnd() * 6, rnd() * 6, rnd() * 6];
    const wob = (u, k) =>
      Math.sin(u * 0.021 + ph[k]) * 3.2 + Math.sin(u * 0.057 + ph[(k + 1) % 4] * 2) * 1.8 + Math.sin(u * 0.13 + ph[(k + 2) % 4]) * 0.9;
    const STEPS = 13;
    x.fillStyle = '#000';
    for (let i = 0; i < STEPS; i++) {
      const m = 3 + i * 2;
      x.globalAlpha = 1 / (STEPS - i);
      x.beginPath();
      for (let u = m; u <= W - m; u += 6) x[u === m ? 'moveTo' : 'lineTo'](u, m + wob(u, 0));
      for (let v = m; v <= H - m; v += 6) x.lineTo(W - m + wob(v, 1), v);
      for (let u = W - m; u >= m; u -= 6) x.lineTo(u, H - m + wob(u, 2));
      for (let v = H - m; v >= m; v -= 6) x.lineTo(m + wob(v, 3), v);
      x.closePath();
      x.fill();
    }
    this._edge = c;
    this._edgeKey = key;
    return c;
  }
  // (9.2.0) the engraved plate, made once per opening (the sea's floor does not change): paper the book's own colour,
  // the water as close hatching in blue-black ink (wider apart in the light, packed in the deep, each line wavering a
  // little as an engraver's does), the seabed cut back to paper and hatched across in sepia, its top drawn in a firm
  // line with the relief below it in fading lines, the zones' depths dashed and named, the surface a double rule.
  // Everything a seeded hand: the same plate every time.
  plate() {
    const { W, H, X, Y, top } = this.geo,
      key = W + 'x' + H + ':' + this.floor.length;
    if (this._plate && this._plateKey === key) return this._plate;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // (10.0.0, owner: "an odd yellow box") the plate has no paper of its own: it is ink and tint on the book's page, which
    // shows through it, spine and all (it had laid a sheet of its own colour over both pages)
    for (let i = 0; i < 1300; i++) {
      x.fillStyle = `rgba(120,96,60,${(0.04 + rnd() * 0.07).toFixed(3)})`;
      x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 1.5);
    } // the paper's tooth
    // the water: horizontal lines, apart by 6 px at the surface and 2.2 px in the abyss, darker going down
    const y0 = Y(0);
    let yy = y0 + 2;
    x.lineWidth = 0.8;
    x.fillStyle = 'rgba(64,92,110,0.2)';
    x.fillRect(0, y0, W, H - y0); // the hand-tint on the water, slate
    while (yy < H) {
      const k = (yy - y0) / (H - y0),
        gap = 4.6 - 2.6 * Math.sqrt(k),
        a = 0.3 + 0.5 * Math.sqrt(k);
      x.strokeStyle = `rgba(22,36,48,${a.toFixed(3)})`;
      x.beginPath();
      const ph = rnd() * 6,
        am = 0.35 + rnd() * 0.35;
      for (let px = 0; px <= W; px += 8) {
        const py = yy + Math.sin(px * 0.021 + ph) * am;
        if (px) x.lineTo(px, py);
        else x.moveTo(px, py);
      }
      x.stroke();
      yy += gap;
    }
    // the seabed: the paper again under it, then hatched
    const bed = () => {
      x.beginPath();
      x.moveTo(0, H);
      for (let i = 0; i < this.floor.length; i++) x.lineTo(X(SEA_X0 + i * 5), Y(this.floor[i]));
      x.lineTo(W, H);
      x.closePath();
    };
    x.globalCompositeOperation = 'destination-out';
    bed();
    x.fillStyle = '#000';
    x.fill();
    x.globalCompositeOperation = 'source-over'; /* the water's lines cut away where the rock is: the page again */
    x.save();
    bed();
    x.clip();
    x.fillStyle = 'rgba(150,116,72,0.26)';
    x.fillRect(0, 0, W, H); // the hand-tint on the rock, umber
    x.strokeStyle = 'rgba(52,38,24,0.5)';
    x.lineWidth = 0.75;
    for (let d = -H; d < W + H; d += 4.2) {
      x.beginPath();
      x.moveTo(d, top);
      x.lineTo(d + (H - top) * 0.62, H);
      x.stroke();
    } // the hatching across
    // the relief: the floor's line repeated below itself, fainter and fainter
    for (let r = 1; r <= 7; r++) {
      x.strokeStyle = `rgba(52,38,24,${(0.42 - r * 0.05).toFixed(3)})`;
      x.lineWidth = 0.9;
      x.beginPath();
      for (let i = 0; i < this.floor.length; i++) {
        const px = X(SEA_X0 + i * 5),
          py = Y(this.floor[i]) + r * 3.4 + (rnd() - 0.5) * 0.6;
        if (i) x.lineTo(px, py);
        else x.moveTo(px, py);
      }
      x.stroke();
    }
    x.restore();
    x.beginPath();
    for (let i = 0; i < this.floor.length; i++) x[i ? 'lineTo' : 'moveTo'](X(SEA_X0 + i * 5), Y(this.floor[i]));
    x.strokeStyle = 'rgba(40,28,16,0.92)';
    x.lineWidth = 1.8;
    x.stroke();
    x.lineWidth = 1;
    // the surface: a double rule, and a little sea along it
    x.strokeStyle = 'rgba(22,36,48,0.85)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(0, y0);
    x.lineTo(W, y0);
    x.stroke();
    x.lineWidth = 0.7;
    x.beginPath();
    x.moveTo(0, y0 - 3);
    for (let px = 0; px <= W; px += 6) x.lineTo(px, y0 - 3 + Math.sin(px * 0.35) * 0.9);
    x.stroke();
    x.lineWidth = 1;
    // the zones
    x.font = '600 13px "Alegreya SC", "Arial Narrow", sans-serif';
    x.textBaseline = 'alphabetic';
    for (const [d, name] of ZONES) {
      if (d) {
        x.strokeStyle = 'rgba(30,26,20,0.38)';
        x.setLineDash([3, 5]);
        x.beginPath();
        x.moveTo(0, Y(d));
        x.lineTo(W, Y(d));
        x.stroke();
        x.setLineDash([]);
      }
      inked(x, `${name}${d ? '  ' + d.toLocaleString() + ' m' : ''}`, 14, Y(d) + 14, 'rgba(26,30,36,0.85)');
    }
    this._plate = c;
    this._plateKey = key;
    return c;
  }
  pin(x, px, py, col, name, followed, sel, t) {
    x.save();
    if (followed || sel) {
      x.strokeStyle = col;
      x.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4);
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(px, py - 9, 11, 0, Math.PI * 2);
      x.stroke();
      x.globalAlpha = 1;
    }
    x.shadowColor = 'rgba(40,30,16,0.45)';
    x.shadowBlur = 2;
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(px, py);
    x.bezierCurveTo(px - 3, py - 5, px - 7, py - 8, px - 7, py - 12);
    x.arc(px, py - 12, 7, Math.PI, 0);
    x.bezierCurveTo(px + 7, py - 8, px + 3, py - 5, px, py);
    x.fill();
    x.shadowBlur = 0;
    x.fillStyle = 'rgba(20,16,8,0.75)';
    x.beginPath();
    x.arc(px, py - 12, 2.6, 0, Math.PI * 2);
    x.fill();
    if (name) {
      x.font = '500 13px "Alegreya SC", "Arial Narrow", sans-serif';
      x.shadowBlur = 0;
      inked(x, name, px + 10, py - 8, INK);
    }
    x.restore();
  }
}

// (8.11.1) a travel point's pin on the chart, tip at (px, py): the head 17 px across, the whole 27 px tall
function travelPin(x, px, py, name) {
  const ink = 'rgba(30,24,16,0.92)',
    R = 8.6,
    cy = py - 18.5;
  x.save();
  x.fillStyle = 'rgba(40,30,16,0.3)';
  x.beginPath();
  x.ellipse(px + 2, py + 1, 5.4, 1.9, 0, 0, Math.PI * 2);
  x.fill(); // its shadow on the water
  const body = () => {
    x.beginPath();
    x.moveTo(px, py);
    x.bezierCurveTo(px - R * 0.35, cy + R * 1.25, px - R * 1.02, cy + R * 0.55, px - R, cy);
    x.arc(px, cy, R, Math.PI, 0);
    x.bezierCurveTo(px + R * 1.02, cy + R * 0.55, px + R * 0.35, cy + R * 1.25, px, py);
    x.closePath();
  };
  body();
  x.fillStyle = '#a2472e';
  x.fill();
  x.strokeStyle = ink;
  x.lineWidth = 2.2;
  x.stroke();
  x.fillStyle = '#a2472e';
  x.fill();
  x.save();
  body();
  x.clip();
  x.fillStyle = 'rgba(30,18,10,0.32)';
  x.fillRect(px, cy - R - 2, R + 3, R * 3); // the side in shade, as the compass's points
  x.strokeStyle = 'rgba(236,206,170,0.3)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.arc(px, cy, R - 1.6, Math.PI * 1.1, Math.PI * 1.55);
  x.stroke();
  x.restore(); // a worn light along its top
  x.lineWidth = 1;
  body();
  x.strokeStyle = ink;
  x.stroke();
  x.fillStyle = '#e6dcc0';
  x.beginPath();
  x.arc(px, cy, R * 0.5, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = ink;
  x.lineWidth = 0.9;
  x.stroke(); // the bone ring
  x.fillStyle = ink;
  x.beginPath();
  x.arc(px, cy, R * 0.22, 0, Math.PI * 2);
  x.fill(); // and the hole through it
  if (name) inked(x, name, px, cy - R - 5, INK);
  x.restore();
}
