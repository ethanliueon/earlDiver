// Sound: the background music (muffled underwater), generated ambience,
// breathing, heartbeat, the entity's presence, sonar, hull creaks.
import { clamp, lerp } from './util.js';
const MUSIC_REST = [300, 540]; // (3.0.24) seconds of play between one piece and the next: 5 to 9 minutes
const MUSIC_LEN = [75, 90]; // (3.0.24) a piece plays at most ~90 s, then fades
// (3.0.24) the music, chosen once, when it is due, by where he is then (never switched as he swims):
//   sunlit    "Polaroid (melodic)": a new game's first dive, and anywhere above 20 m
//   main      "Polaroid II - deeper (B)": the main theme, everywhere else
//   bathy / open  "Bathyscaphe" or "Open Water": in the sub, settled below 200 m (to the bottom of the map)
//   musicbox  "Music box": starts by itself on coming to Dave's Haul
const COARSE = true; // (7.4.13) phone-only
const THEMES = [
  { id: 'sunlit', file: 'assets/audio/polaroid_melodic.mp3' },
  { id: 'main', file: 'assets/audio/polaroid_twilight.mp3' },
  { id: 'bathy', file: 'assets/audio/bathyscaphe_dark.mp3' },
  { id: 'open', file: 'assets/audio/open_water.mp3' },
  { id: 'musicbox', file: 'assets/audio/music_box.mp3' }
];

export class Audio {
  constructor() {
    this.ready = false;
    this.muted = false;
    this.breathT = 0;
    this.beatT = 0;
    this.groanT = 8;
    this.creakT = 0;
    this.bubbleT = 0;
  }
  init() {
    if (this.ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    // (6.5.0) as a game's sound, not a media player's: 'playback' made iOS list the game as now playing (the Dynamic
    // Island and lock screen offered to stop it). 'ambient' is what games use: it mixes with the phone's own audio and
    // follows the silent switch, as games do
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    } catch (e) {
      /* older iOS */
    }
    const ac = (this.ac = new AC());
    this.master = ac.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(ac.destination);
    // music
    // (2.6.9) one track, "Polaroid (melodic)", decoded whole and played through from the start each time
    this.musicLP = ac.createBiquadFilter();
    this.musicLP.type = 'lowpass';
    this.musicLP.frequency.value = 18000;
    this.musicGain = ac.createGain();
    this.musicGain.gain.value = 0;
    this.musicLP.connect(this.musicGain).connect(this.master);
    this.musicBufs = {};
    this.loadTheme('sunlit'); // the others are fetched as he nears their depth
    // noise buffer
    const len = ac.sampleRate * 4;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
    this.brown = buf;
    const wb = ac.createBuffer(1, len, ac.sampleRate),
      wd = wb.getChannelData(0);
    for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
    this.white = wb;
    // ambience bed: deep water rumble
    this.amb = this.loopNoise(this.brown, 'lowpass', 260, 0);
    // surface wash
    // surface wash: a soft low hiss of water lapping, not a roar
    this.surf = this.loopNoise(this.white, 'lowpass', 520, 0);
    // entity drone: detuned low oscillators
    this.drone = ac.createGain();
    this.drone.gain.value = 0;
    const dlp = ac.createBiquadFilter();
    dlp.type = 'lowpass';
    dlp.frequency.value = 140;
    for (const f of [36.7, 38.9, 55.1]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(dlp);
      o.start();
    }
    dlp.connect(this.drone).connect(this.master);
    // tinnitus
    this.tin = ac.createOscillator();
    this.tin.frequency.value = 6900;
    this.tinG = ac.createGain();
    this.tinG.gain.value = 0;
    this.tin.connect(this.tinG).connect(this.master);
    this.tin.start();
    // sub motor
    this.motor = ac.createOscillator();
    this.motor.type = 'sawtooth';
    this.motor.frequency.value = 52;
    const mlp = ac.createBiquadFilter();
    mlp.type = 'lowpass';
    mlp.frequency.value = 220;
    this.motorG = ac.createGain();
    this.motorG.gain.value = 0;
    this.motor.connect(mlp).connect(this.motorG).connect(this.master);
    this.motor.start();
    this.ready = true;
    this.loadSfx();
  }
  // ---------------- recorded sound effects (CC0, see README) ----------------
  // loaded in the background; until one has arrived, the old generated sound stands in for it
  loadSfx() {
    this.sfxBuf = {};
    const names = [
      'chamber_plop',
      'tank_plop',
      'seagull',
      'hull_creak_1',
      'hull_creak_2',
      'hull_creak_3',
      'sub_implosion',
      'ui_click',
      'ui_click_soft',
      'ui_rollover',
      'ui_sale_coins',
      'journal_page',
      'sub_alarm'
    ];
    const get = (name, file) =>
      fetch(file)
        .then((r) => r.arrayBuffer())
        .then((b) => new Promise((res, rej) => this.ac.decodeAudioData(b, res, rej)))
        .then((buf) => {
          this.sfxBuf[name] = buf;
          if (name === 'surface_lapping') this.startLapping();
        })
        .catch(() => {});
    for (const n of names) get(n, `assets/audio/sfx/${n}.mp3`);
    get('surface_lapping', 'assets/audio/sfx/surface_lapping.wav');
  }
  // play one; returns false if it has not loaded yet
  sfx(name, vol = 1, rate = 1) {
    const buf = this.sfxBuf && this.sfxBuf[name];
    if (!this.ready || !buf) return false;
    const s = this.ac.createBufferSource();
    s.buffer = buf;
    s.playbackRate.value = rate;
    const g = this.ac.createGain();
    g.gain.value = vol;
    s.connect(g).connect(this.master);
    s.start();
    return true;
  }
  // water lapping against the hull and the diver at the surface: a loop, faded in and out
  startLapping() {
    if (this.lapping) return;
    const s = this.ac.createBufferSource();
    s.buffer = this.sfxBuf.surface_lapping;
    s.loop = true;
    const g = this.ac.createGain();
    g.gain.value = 0;
    s.connect(g).connect(this.master);
    s.start();
    this.lapping = { s, g };
  }
  journalPage() {
    this.sfx('journal_page', 0.7, 0.96 + Math.random() * 0.08);
  }
  // (7.7.0, owner) one press, one click: the button's own click and the click of what it does came together (two or
  // three at once); any click within 0.12 s of the last is the same press
  clickOnce() {
    const t = performance.now();
    if (t - (this.lastClickAt || 0) < 120) return false;
    this.lastClickAt = t;
    return true;
  }
  uiSoft() {
    if (!this.clickOnce()) return;
    this.sfx('ui_click_soft', 0.6);
  }
  uiHover() {
    const now = performance.now();
    if (now - (this.hoverAt || 0) < 70) return;
    this.hoverAt = now;
    this.sfx('ui_rollover', 0.35);
  }
  // (10.26.0, owner: "gaining or spending money should also have a sound") js/moneyfx.js makes money's sounds now, from
  // the sums themselves, so every gain and every spending has one: the calls to sale() all over the game are left as
  // they are and do nothing
  sale() {}
  // money coming in: the old coins' run, quiet, under the clinks of the coins as they land
  coinsGained() {
    this.sfx('ui_sale_coins', 0.32);
  }
  // one old heavy coin landing on others: three partials that are not in tune, struck and gone, a little different each time
  coinClink() {
    if (!this.ready) return;
    const ac = this.ac,
      t0 = ac.currentTime,
      k = 0.92 + Math.random() * 0.16;
    for (const [f, v, d] of [
      [1850, 0.05, 0.16],
      [2930, 0.035, 0.11],
      [4370, 0.02, 0.07]
    ]) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(this.master);
      o.start(t0);
      o.stop(t0 + d + 0.02);
    }
  }
  // a pearl landing: softer and rounder, one glassy note falling a little
  pearlTick() {
    if (!this.ready) return;
    const ac = this.ac,
      t0 = ac.currentTime,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1500 * (0.95 + Math.random() * 0.1), t0);
    o.frequency.exponentialRampToValueAtTime(1180, t0 + 0.12);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 0.2);
  }
  // money going out: two dull low clinks, coins put down on wood
  coinSpent() {
    if (!this.ready) return;
    const ac = this.ac;
    for (const [at, f] of [
      [0, 720],
      [0.09, 610]
    ]) {
      const t0 = ac.currentTime + at,
        o = ac.createOscillator(),
        g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(f * 0.7, t0 + 0.1);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.07, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.connect(g).connect(this.master);
      o.start(t0);
      o.stop(t0 + 0.18);
    }
  }
  pearlSpent() {
    if (!this.ready) return;
    const ac = this.ac,
      t0 = ac.currentTime,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(980, t0);
    o.frequency.exponentialRampToValueAtTime(640, t0 + 0.16);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.05, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 0.24);
  }
  chamberPlop() {
    this.sfx('chamber_plop', 0.8, 0.95 + Math.random() * 0.1) || this.bubbles(5, 0.05);
  }
  tankPlop() {
    this.sfx('tank_plop', 0.8, 0.95 + Math.random() * 0.1) || this.bubbles(5, 0.05);
  }
  loopNoise(buf, type, freq, gain) {
    const ac = this.ac;
    const s = ac.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ac.createGain();
    g.gain.value = gain;
    s.connect(f).connect(g).connect(this.master);
    s.start();
    return { s, f, g };
  }
  resume() {
    if (this.ac && this.ac.state !== 'running' && this.ac.state !== 'closed' && !this.muted) this.ac.resume();
  } // (5.5) iOS also has 'interrupted' (after a call, or the app put away)
  // ---------------- music (2.6.9): one track, played whole, and rarely ----------------
  // It plays once on the first screen of a fresh session (the title, carrying on into the dive) and is
  // never restarted by a new dive, by coming back from a death, or by getting home. Once played (or cut
  // off), it rests for 10-14 minutes of play; after that it comes back on its own at a calm moment: a good
  // moment (a sale, a rare find, getting home) brings it at once, otherwise a roll every 30 s. Stress (the
  // thing near, marked, an attack, no air, hurt, deep outside the sub), a death or a legend cuts it off with
  // a short fade; nothing starts it until 20 s after the stress has passed.
  loadTheme(id) {
    if (this.musicBufs[id] !== undefined || !THEMES.find((q) => q.id === id).file) return;
    this.musicBufs[id] = null; // loading
    const T = THEMES.find((q) => q.id === id);
    fetch(T.file)
      .then((r) => r.arrayBuffer())
      .then((b) => new Promise((res, rej) => this.ac.decodeAudioData(b, res, rej)))
      .then((buf) => {
        this.musicBufs[id] = buf;
        if (this.musicWanted === id && !(this.musState().startIn > 0) && ((id === 'sunlit' && !this.musFirstStarted) || this.calm)) {
          this.musicWanted = null;
          this.startPiece(id);
        }
      })
      .catch(() => {
        delete this.musicBufs[id];
      });
  }
  // the theme for a depth, with 25 m of give at each boundary so it does not flicker across one
  themeAt(depth, cur) {
    let i = THEMES.findIndex((q) => depth < q.to);
    const ci = THEMES.findIndex((q) => q.id === cur);
    if (ci >= 0 && i !== ci && depth > (THEMES[ci - 1] ? THEMES[ci - 1].to - 25 : -1e9) && depth < THEMES[ci].to + 25) i = ci;
    return THEMES[i].id;
  }
  pickTrack(g) {
    const e = g && g.earl,
      m = this.musState();
    if (!e || g.mode !== 'play') return 'sunlit';
    if (this.nearDave(g)) return 'musicbox';
    const y = Math.max(0, e.y);
    if (y < 20) return 'sunlit';
    // only once the sub has settled down there
    if (e.inSub && y >= 200) return (m.subDeepT || 0) >= 25 ? (Math.random() < 0.5 ? 'bathy' : 'open') : null;
    return 'main';
  }
  nearDave(g) {
    const D = g.world && g.world.dave,
      e = g.earl;
    return !!D && Math.abs(e.x - D.x) < 70 && Math.abs(e.y - (D.y - 4)) < 45;
  }
  playMusic() {
    if (!this.ready || this.musFirstDone) return;
    this.musFirstDone = true;
    this.startPiece('sunlit');
  }
  musState() {
    return this.mus || (this.mus = { on: false, level: 0, rest: 0, sinceStress: 99, meter: 0, rollT: 0, zone: 'sunlit' });
  }
  restAfter() {
    const m = this.musState();
    m.rest = MUSIC_REST[0] + Math.random() * (MUSIC_REST[1] - MUSIC_REST[0]);
    m.meter = 0;
  }
  // one source with its own gain (so two can cross-fade), played through from the start
  playSource(id, fadeIn) {
    const s = this.ac.createBufferSource(),
      gn = this.ac.createGain(),
      now = this.ac.currentTime;
    s.buffer = this.musicBufs[id];
    s.loop = true;
    // (3.0.1) it loops; a piece ends by fading, never by running out. (3.0.7) the connect had slipped into this comment: the music played into
    // nothing
    s.connect(gn).connect(this.musicLP);
    gn.gain.setValueAtTime(fadeIn ? 0.0001 : 1, now);
    if (fadeIn) gn.gain.exponentialRampToValueAtTime(1, now + fadeIn);
    s.start(0, 0);
    const src = { s, gn, id };
    s.onended = () => {
      if (this.musicSrc === src) {
        this.musicSrc = null;
        const m = this.musState();
        if (m.on) {
          m.on = false;
          this.restAfter();
        }
      }
    }; // played to the end
    return src;
  }
  fadeAway(src, sec) {
    if (!src) return;
    const now = this.ac.currentTime;
    src.gn.gain.cancelScheduledValues(now);
    src.gn.gain.setValueAtTime(Math.max(0.0001, src.gn.gain.value), now);
    src.gn.gain.exponentialRampToValueAtTime(0.0001, now + sec);
    try {
      src.s.onended = null;
      src.s.stop(now + sec + 0.05);
    } catch (e) {
      /* already stopped */
    }
  }
  startPiece(id) {
    if (!this.musicAllowed) return; // (3.0.11) music only in the first sitting of a brand-new game (main.js startRun)
    const m = this.musState();
    id = id || this.pickTrack(this.lastG);
    if (m.on || !id) return;
    if (!this.musicBufs[id]) {
      this.loadTheme(id);
      this.musicWanted = id;
      return;
    }
    if (this.musicSrc && this.musicSrc.id === id && m.level > 0.05) {
      m.on = true;
      m.playedT = 0;
      return;
    } // still fading out: it swells back
    const was = this.musicSrc ? this.musicSrc.id : null;
    if (this.musicSrc) {
      this.fadeAway(this.musicSrc, 1.5);
      this.musicSrc = null;
    }
    this.musicSrc = this.playSource(id, 0);
    // (5.4) a decoded piece is ~45 MB; a phone keeps only the one playing and the one fading out (the file stays in
    // the browser's cache, so another is decoded again when it is wanted)
    if (COARSE) for (const k of Object.keys(this.musicBufs)) if (k !== id && k !== was && this.musicBufs[k]) delete this.musicBufs[k];
    m.on = true;
    m.playLen = MUSIC_LEN[0] + Math.random() * (MUSIC_LEN[1] - MUSIC_LEN[0]);
    this.musFirstStarted = true; // (3.0.1) 2½ to 5 minutes, then it fades; (3.0.3) it always rises from silence
  }
  // a good moment (a sale, a rare find, getting home): once the rest is over and all is calm, the music comes now
  // (2.9.2) as before 2.6.9: a new dive, coming back from a death, and getting home always bring it in
  cue(kind) {
    const m = this.musState();
    if (kind === 'start') m.zone = 'sunlit'; // every dive starts on the Margaret's deck
    // (3.0.5) a brand-new game's first dive: a few seconds aboard in quiet first, then the theme fades in (even if
    // the click that started the game had just begun it)
    if (kind === 'firstDive') {
      m.zone = 'sunlit';
      if (m.on && (m.playedT || 0) < 1.5) {
        m.on = false;
        m.level = 0;
      }
      if (!m.on) m.startIn = 3.5;
      return;
    }
    if (!m.on && m.rest <= 0 && this.calm && m.sinceStress >= 20)
      this.startPiece(); // (3.0.24) a good moment brings it only once the rest is over
    else m.meter = Math.min(1, m.meter + 0.15);
  }
  calmBoost(x) {
    const m = this.musState();
    m.meter = Math.min(1, m.meter + x);
  }
  stopPiece() {
    const m = this.musState();
    if (!m.on) return;
    m.on = false;
    this.musicWanted = null;
    this.restAfter();
  } // it fades, then the source is stopped
  // returns the music level 0..1 for this frame
  musicSession(g, dt) {
    const m = this.musState();
    this.lastG = g;
    if (!this.musicAllowed && m.on) {
      m.on = false;
      this.musicWanted = null;
    } // (3.0.11) not this game's first sitting: none
    const playing = g.mode === 'play';
    // (3.0.3) every time he comes back to a menu (the title, or after a death), the theme swells in, full and slow
    if (g.mode === 'menu' && this.lastMode !== 'menu' && this.musFirstDone) {
      m.zone = 'sunlit';
      m.menuSwell = true;
      if (!m.on) {
        m.rest = 0;
        this.startPiece('sunlit');
      }
    }
    if (g.mode !== 'menu') m.menuSwell = false;
    if (m.startIn > 0 && playing && !g.paused) {
      m.startIn -= dt;
      if (m.startIn <= 0 && !m.on) {
        m.rest = 0;
        this.startPiece('sunlit');
      }
    }
    this.lastMode = g.mode;
    const ent = g.entity,
      e = g.earl;
    // (2.9.1) smarter: only something truly serious (the thing in the deep marking him, closing in or
    // attacking, an attack by a hunter, the reveal, a legend, death) cuts the music off, and only once it has
    // played a minute (a piece just begun plays on through). Lesser trouble (out of air, hurt, deep outside
    // the sub) never stops it; it only keeps a new piece from starting.
    const serious = playing && ((ent && ent.marked) || g.fx.dread > 0.35 || !!g.threat || !!g.reveal || !!g.legend);
    // (3.0.17) the suit's own limit
    const mild = playing && (g.fx.dread > 0.02 || !!g.noAir || (g.injury || 0) > 0 || (!e.inSub && e.y > (e.pressStart || 300) * 2));
    const stress = serious || mild;
    this.calm = playing && !stress;
    if (stress) m.sinceStress = 0;
    else m.sinceStress += dt;
    if (m.on) m.playedT = (m.playedT || 0) + dt;
    else m.playedT = 0;
    if (m.on && m.playLen && m.playedT > m.playLen) {
      m.cutBySerious = false;
      this.stopPiece();
    } // its time is up: a slow fade (about 20 s)
    // (3.0.24) danger fades it at once: the thing noticing him or closing in, the pressure past his limit, death
    if (g.mode === 'dying' || serious || (playing && !e.inSub && e.y > (e.pressStart || 300) * 2)) {
      m.cutBySerious = true;
      this.musicWanted = null;
      this.stopPiece();
    }
    // (3.0.13) the hull: past the sub's rated depth, or on course to pass it within 10 s at the speed it is diving
    if (playing && e.inSub && g.sub && !g.sub.imploded && (g.sub.y > g.sub.rated || (g.sub.vy > 0 && g.sub.y + g.sub.vy * 10 > g.sub.rated))) {
      m.cutBySerious = true;
      this.musicWanted = null;
      this.stopPiece();
    }
    if (m.on) m.cutBySerious = false;
    // a long stretch of nothing much (standing about, waiting, swimming back and forth doing the same thing):
    // the rest before the next piece runs out faster, and the music is likelier to come
    const sp = Math.hypot(e.vx || 0, e.vy || 0);
    m.quietT = stress ? 0 : (m.quietT || 0) + dt;
    m.idleT = sp < 0.4 && !stress ? (m.idleT || 0) + dt : 0;
    const bored = Math.min(1, m.quietT / 240 + m.idleT / 60);
    // (3.0.24) settled deep in the sub (for Bathyscaphe and Open Water); the deep themes and the music box fetched ahead
    m.subDeepT = playing && e.inSub && e.y >= 200 && !stress ? (m.subDeepT || 0) + dt : 0;
    if (playing && e.y > 150) {
      this.loadTheme('main');
      if (e.inSub) {
        this.loadTheme('bathy');
        this.loadTheme('open');
      }
    }
    // coming to Dave's Haul: the music box starts by itself (once a visit), unless something is already playing
    const atDave = playing && this.nearDave(g);
    if (atDave) this.loadTheme('musicbox');
    if (atDave && !m.atDave && !m.on && !serious) {
      this.musicWanted = null;
      this.startPiece('musicbox');
    }
    m.atDave = atDave;
    if (!m.on && playing && !g.paused) {
      m.rest = Math.max(0, m.rest - dt * (1 + 5 * bored)); // the rest counts only in play; faster when nothing is happening
      m.meter = Math.min(1, m.meter + dt * (0.0015 + 0.01 * bored)); // quiet, calm swimming
      if (m.rest <= 0 && !serious && !g.noAir && m.sinceStress >= (bored > 0.5 ? 8 : 20)) {
        m.rollT += dt;
        if (m.rollT >= (bored > 0.5 ? 12 : 30)) {
          m.rollT = 0;
          if (Math.random() < 0.5 + m.meter * 0.4 + bored * 0.3) this.startPiece();
        }
      }
    }
    // (3.0.3) in: a swell (~4.5 s at a menu, ~7 s in play); out: always a fade (about 20 s; 3 s for danger)
    const fade = m.on ? (m.menuSwell ? 0.22 : 0.14) : g.mode === 'dying' ? 0.6 : m.cutBySerious ? 0.3 : 0.05;
    m.level += clamp((m.on ? 1 : 0) - m.level, -fade * dt, fade * dt);
    if (!m.on && m.level <= 0.001 && this.musicSrc) {
      this.fadeAway(this.musicSrc, 0.05);
      this.musicSrc = null;
    }
    return m.level;
  }
  // ---------------- the kill: the sound drops out, then the hit ----------------
  // drop: everything (ambience, music, the motor, the drone) falls silent in a twentieth of a second
  drop() {
    if (!this.ready) return;
    const t = this.ac.currentTime,
      gn = this.master.gain;
    gn.cancelScheduledValues(t);
    gn.setValueAtTime(gn.value, t);
    gn.linearRampToValueAtTime(0, t + 0.05);
    this.dropped = true;
  }
  // restore: the world's sound comes back up
  restore(sec = 0.8) {
    if (!this.ready || !this.dropped) return;
    const t = this.ac.currentTime,
      gn = this.master.gain;
    gn.cancelScheduledValues(t);
    gn.setValueAtTime(gn.value, t);
    gn.linearRampToValueAtTime(this.muted ? 0 : 0.9, t + sec);
    this.dropped = false;
  }
  // the hit, on its own bus (the world stays silent around it): a sub-bass slam, a wet tearing
  // crunch, a shriek that falls away, and a long low tail
  scare() {
    if (!this.ready || this.muted) return;
    const ac = this.ac,
      t0 = ac.currentTime;
    const bus = ac.createGain();
    bus.gain.value = 1;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 4;
    bus.connect(comp).connect(ac.destination);
    const env = (node, a, peak, dur) => {
      const gn = ac.createGain();
      gn.gain.setValueAtTime(0, t0);
      gn.gain.linearRampToValueAtTime(peak, t0 + a);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      node.connect(gn).connect(bus);
      return gn;
    };
    // the slam: a sine falling from 70 Hz to 24 Hz
    const o = ac.createOscillator();
    o.frequency.setValueAtTime(70, t0);
    o.frequency.exponentialRampToValueAtTime(24, t0 + 1.4);
    env(o, 0.008, 1.0, 1.8);
    o.start(t0);
    o.stop(t0 + 1.9);
    // the crunch and the wet roar: noise through a lowpass and a bandpass
    for (const [buf, type, f, q, peak, dur] of [
      [this.brown, 'lowpass', 600, 0.7, 1.0, 1.4],
      [this.white, 'bandpass', 900, 1.2, 0.55, 0.6],
      [this.white, 'highpass', 2500, 0.7, 0.4, 0.22]
    ]) {
      const src = ac.createBufferSource();
      src.buffer = buf;
      const fl = ac.createBiquadFilter();
      fl.type = type;
      fl.frequency.value = f;
      fl.Q.value = q;
      src.connect(fl);
      env(fl, 0.01, peak, dur);
      src.start(t0, Math.random() * 2);
      src.stop(t0 + dur + 0.05);
    }
    // the shriek: two detuned saws falling, through a distortion and a bandpass
    const ws = ac.createWaveShaper(),
      curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 512 - 1;
      curve[i] = Math.tanh(x * 6);
    }
    ws.curve = curve;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, t0);
    bp.frequency.exponentialRampToValueAtTime(500, t0 + 0.9);
    bp.Q.value = 1.5;
    for (const f of [1300, 1385]) {
      const sw = ac.createOscillator();
      sw.type = 'sawtooth';
      sw.frequency.setValueAtTime(f, t0);
      sw.frequency.exponentialRampToValueAtTime(f * 0.22, t0 + 0.9);
      sw.connect(ws);
      sw.start(t0);
      sw.stop(t0 + 1);
    }
    ws.connect(bp);
    env(bp, 0.02, 0.28, 0.95);
  }
  // it draws back to strike: a low swell rising under everything
  swell() {
    if (!this.ready) return;
    this.tone(28, 1.3, 0.55, 'sine', 0, 58);
    this.burst('lowpass', 200, 0.8, 1.2, 0.35, this.brown);
  }
  setMuted(m) {
    this.muted = m;
    if (!this.master) return;
    this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ac.currentTime, 0.1);
    // (5.4) muted, the whole sound engine rests (its drones and noise beds otherwise keep working in silence)
    clearTimeout(this.muteT);
    if (m)
      this.muteT = setTimeout(() => {
        if (this.muted && this.ac.state === 'running') this.ac.suspend();
      }, 600);
    else if (this.ac.state !== 'running' && this.ac.state !== 'closed' && !document.hidden) this.ac.resume();
  }

  burst(type, freq, q, dur, vol, buf = this.white, when = 0) {
    const ac = this.ac,
      t0 = ac.currentTime + when;
    const s = ac.createBufferSource();
    s.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t0, Math.random() * 3);
    s.stop(t0 + dur + 0.05);
    return f;
  }
  tone(freq, dur, vol, type = 'sine', when = 0, slideTo = null) {
    const ac = this.ac,
      t0 = ac.currentTime + when;
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  bubbles(n, vol = 0.05) {
    for (let i = 0; i < n; i++) {
      const f = 500 + Math.random() * 900;
      this.tone(f, 0.06 + Math.random() * 0.05, vol * (0.5 + Math.random() * 0.5), 'sine', i * 0.04 + Math.random() * 0.05, f * 1.8);
    }
  }
  heartbeat(vol) {
    this.tone(62, 0.16, vol, 'sine', 0, 40);
    this.tone(55, 0.2, vol * 0.75, 'sine', 0.24, 36);
  }
  groan(vol) {
    const ac = this.ac,
      t0 = ac.currentTime;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    const f0 = 70 + Math.random() * 30;
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.45, t0 + 4.5);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 6;
    bp.frequency.setValueAtTime(320, t0);
    bp.frequency.exponentialRampToValueAtTime(140, t0 + 4.5);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 1.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 5);
    o.connect(bp).connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 5.1);
  }
  // (7.4.15, owner) Whalesong: the hull's cracking groan, pitched far down and drawn out, under a long falling call
  whalesong() {
    if (!this.ready) return;
    const ac = this.ac,
      t0 = ac.currentTime;
    for (const [rate, at, v] of [
      [0.42, 0, 1],
      [0.36, 0.9, 0.85],
      [0.5, 2.1, 0.6]
    ])
      setTimeout(() => this.sfx('hull_creak_' + (1 + Math.floor(Math.random() * 3)), v, rate), at * 1000);
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(46, t0);
    o.frequency.exponentialRampToValueAtTime(24, t0 + 6.5);
    const bp = ac.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.setValueAtTime(260, t0);
    bp.frequency.exponentialRampToValueAtTime(90, t0 + 6.5);
    bp.Q.value = 4;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.42, t0 + 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 7);
    o.connect(bp).connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 7.1);
    this.whale && this.whale(0.35);
  }
  // (7.7.2, owner) every skill makes a sound as it fires: a rush of water whose size is its rarity (rare a short swish,
  // exotic fuller with a low body, legendary long and deep with the hull's creak under it, mythical deeper still), and
  // over it the family's own voice: the Echo family a sonar ping that rings out and comes back, the depth skills the
  // hull straining, air skills a breath of bubbles, schools and lures a stir of bubbles, lights a soft ignition
  whooshTier(tier) {
    if (!this.ready) return;
    const T = { rare: [0.55, 900, 0.16, 0], exotic: [0.8, 700, 0.2, 1], legendary: [1.2, 520, 0.24, 2], mythical: [1.6, 420, 0.28, 3] }[tier] || [
      0.55, 900, 0.16, 0
    ];
    const [dur, f0, vol, lv] = T,
      t0 = this.ac.currentTime;
    const f = this.burst('bandpass', f0, 1.1, dur, vol, this.white);
    f.frequency.setValueAtTime(f0 * 0.6, t0);
    f.frequency.exponentialRampToValueAtTime(f0 * 2.2, t0 + dur * 0.35);
    f.frequency.exponentialRampToValueAtTime(f0 * 0.5, t0 + dur);
    if (lv >= 1) this.burst('lowpass', 220, 0.8, dur * 1.1, vol * 0.9, this.brown);
    if (lv >= 2) this.creak(0.25 + 0.1 * lv);
    if (lv >= 3) this.tone(44, 1.1, 0.3, 'sine', 0.05, 30);
  }
  ping(lv = 1) {
    // a sonar ping that rings out and returns, fainter, once for each step of reach
    if (!this.ready) return;
    const n = 1 + Math.min(3, lv);
    for (let i = 0; i < n; i++) {
      const v = 0.07 / (1 + i * 0.9),
        at = i * (0.45 + 0.1 * lv);
      this.tone(1320, 1.1, v, 'sine', at, 1240);
      this.tone(660, 0.9, v * 0.35, 'sine', at);
    }
  }
  skill(A) {
    if (!this.ready || !A) return;
    this.whooshTier(A.tier);
    const lv = { rare: 1, exotic: 2, legendary: 3, mythical: 4 }[A.tier] || 1;
    if (A.echo) this.ping(lv);
    if (A.press || A.temper || A.repair || A.iron || A.sink) this.creak(0.4 + 0.1 * lv);
    if (A.airNow || A.breath) {
      this.bubbles(6 + 3 * lv, 0.05);
    }
    if (A.shoal || A.call) this.bubbles(10 + 4 * lv, 0.035);
    if (A.light || A.revel) {
      this.burst('highpass', 2600, 0.7, 0.5, 0.06);
      this.tone(330, 1.2, 0.03, 'sine', 0.05);
    }
    if (A.snatch || A.cast) this.burst('bandpass', 1800, 2, 0.25, 0.1);
    if (A.nacre) this.sapphire();
    if (A.tide) {
      this.swell && this.swell();
      this.tone(523, 1.4, 0.03, 'sine', 0.3);
      this.tone(784, 1.6, 0.025, 'sine', 0.45);
    }
    if (A.calm) this.tone(196, 1.8, 0.04, 'sine');
  }
  jet(tier) {
    if (!this.ready) return;
    this.whooshTier(tier);
    this.bubbles(8, 0.04);
  } // a dash or a squid's jet: each one
  // (7.4.15) any other mythical as it fires: a deep thrum, and the hull's creak a little lower
  mythic() {
    if (!this.ready) return;
    this.tone(48, 0.9, 0.5, 'sine', 0, 30);
    this.tone(96, 0.5, 0.18, 'triangle', 0.02, 60);
    this.sfx('hull_creak_' + (1 + Math.floor(Math.random() * 3)), 0.5, 0.62);
  }
  whale(vol) {
    // a long, distant, low call, heavily filtered
    const ac = this.ac,
      t0 = ac.currentTime;
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(48, t0);
    o.frequency.linearRampToValueAtTime(70, t0 + 3);
    o.frequency.linearRampToValueAtTime(40, t0 + 8);
    const o2 = ac.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(96, t0);
    o2.frequency.linearRampToValueAtTime(141, t0 + 3);
    o2.frequency.linearRampToValueAtTime(79, t0 + 8);
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 260;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 2.5);
    g.gain.linearRampToValueAtTime(vol * 0.6, t0 + 6);
    g.gain.linearRampToValueAtTime(0, t0 + 9);
    o.connect(f);
    o2.connect(f);
    f.connect(g).connect(this.master);
    o.start(t0);
    o2.start(t0);
    o.stop(t0 + 9.2);
    o2.stop(t0 + 9.2);
  }
  hit(dmg) {
    // a dull blow, a burst of exhaled bubbles, a sharp sting
    this.burst('lowpass', 260, 0.8, 0.5, 0.55 + dmg * 0.08, this.brown);
    this.tone(70, 0.4, 0.45, 'sine', 0, 38);
    this.bubbles(14, 0.06);
    this.burst('bandpass', 2600, 6, 0.25, 0.08);
  }
  gasp() {
    // (quieter bubbles than before: they were too loud on surfacing)
    // a ragged first breath: a sharp inhale, then two shaky ones
    this.burst('bandpass', 1300, 1.4, 0.7, 0.16);
    this.burst('bandpass', 1100, 1.4, 0.5, 0.1, this.white, 0.85);
    this.burst('bandpass', 1000, 1.4, 0.5, 0.08, this.white, 1.5);
    this.bubbles(10, 0.02);
  }
  // a boot on deck planking: a dull knock, a scuff (2.5.0); a hand or boot on a steel rung: a ring
  footstep(vol = 0.07) {
    this.tone(110 + Math.random() * 30, 0.09, vol, 'triangle', 0, 70);
    this.burst('lowpass', 600 + Math.random() * 300, 0.9, 0.08, vol * 0.9, this.brown);
    this.burst('bandpass', 2400, 1.2, 0.05, vol * 0.25);
  }
  rung(vol = 0.05) {
    this.tone(820 + Math.random() * 120, 0.18, vol * 0.5, 'sine');
    this.burst('bandpass', 2600, 5, 0.08, vol);
  }
  thud(vol) {
    this.tone(55, 0.35, vol, 'sine', 0, 32);
    this.burst('lowpass', 180, 0.7, 0.4, vol * 0.8, this.brown);
  }
  whoosh() {
    const f = this.burst('bandpass', 400, 1.5, 1.2, 0.18, this.white);
    f.frequency.exponentialRampToValueAtTime(1600, this.ac.currentTime + 1);
  }
  clicks(sec) {
    // a sperm whale's echolocation: a click train that speeds up as it closes in
    let t = 0,
      gap = 0.6;
    while (t < sec) {
      this.burst('highpass', 1800, 2, 0.03, 0.22, this.white, t);
      this.tone(900, 0.03, 0.05, 'square', t);
      t += gap;
      gap = Math.max(0.06, gap * 0.86);
    }
  }
  orcaCall() {
    const ac = this.ac,
      t0 = ac.currentTime;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(900, t0);
    o.frequency.exponentialRampToValueAtTime(1700, t0 + 0.5);
    o.frequency.exponentialRampToValueAtTime(700, t0 + 1.2);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 3;
    const gn = ac.createGain();
    gn.gain.setValueAtTime(0, t0);
    gn.gain.linearRampToValueAtTime(0.05, t0 + 0.2);
    gn.gain.linearRampToValueAtTime(0, t0 + 1.3);
    o.connect(bp).connect(gn).connect(this.master);
    o.start(t0);
    o.stop(t0 + 1.4);
  }
  ram() {
    this.implosionSmall();
    this.creak(0.6);
  }
  implosionSmall() {
    this.burst('lowpass', 500, 0.6, 1.2, 0.8, this.brown);
    this.tone(45, 1.4, 0.7, 'sine', 0, 28);
    this.burst('bandpass', 1200, 4, 0.3, 0.2);
  }
  // (3.5.0) a hatch: the dogs drawn back (a clank), the door's weight swinging (a low thud), a ring in the steel
  hatch(vol = 0.5) {
    this.burst('bandpass', 1400, 3, 0.12, vol * 0.25);
    this.thud(vol * 0.6);
    this.tone(190, 0.6, vol * 0.05, 'sine', 0.05, 170);
    this.burst('bandpass', 900, 6, 0.3, vol * 0.08, this.white, 0.18);
  }
  // paper: a tag stirring
  rustle(vol = 0.06) {
    this.burst('bandpass', 3200, 0.9, 0.22, vol);
    this.burst('highpass', 5200, 0.7, 0.12, vol * 0.6, this.white, 0.08);
  }
  // (4.5.0) the recorded alarm, looped seamlessly (the mp3's padding trimmed off each end): 'loop' plays until it is
  // stopped (a breached hull), 'three' plays three times through and fades out. Half the loudness it was, and
  // muffled by the water; alarmSet() moves the muffle and the loudness with where Earl is (in the rooms, at the
  // helm, or outside in the water, fading with distance)
  alarmPlay(mode = 'three') {
    if (this.muted || !this.ready) return;
    const buf = this.sfxBuf && this.sfxBuf.sub_alarm;
    if (!buf) {
      for (const w of [0, 0.62]) {
        this.tone(420, 0.5, 0.025, 'sawtooth', w, 840);
      }
      return;
    }
    this.stopAlarm(0.05);
    const ac = this.ac,
      now = ac.currentTime,
      a = 0.04,
      b = Math.max(a + 0.5, buf.duration - 0.08),
      per = b - a;
    const s = ac.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.loopStart = a;
    s.loopEnd = b;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1100;
    f.Q.value = 0.5;
    const fade = ac.createGain(),
      dist = ac.createGain();
    fade.gain.value = 0.27;
    dist.gain.value = 1;
    s.connect(f).connect(fade).connect(dist).connect(this.master);
    s.start(now, a);
    let until = Infinity;
    if (mode === 'three') {
      until = now + per * 3;
      fade.gain.setValueAtTime(0.27, until - 1.6);
      fade.gain.linearRampToValueAtTime(0, until);
      s.stop(until + 0.05);
    }
    this.alarmNode = { s, f, fade, dist, mode, until };
    s.onended = () => {
      if (this.alarmNode && this.alarmNode.s === s) this.alarmNode = null;
    };
  }
  alarmPlaying() {
    const n = this.alarmNode;
    return !!n && (n.mode === 'loop' || this.ac.currentTime < n.until);
  }
  alarmSet(cut, k = 1) {
    const n = this.alarmNode;
    if (!n) return;
    const t = this.ac.currentTime;
    n.f.frequency.setTargetAtTime(cut, t, 0.25);
    n.dist.gain.setTargetAtTime(Math.max(0, k), t, 0.25);
  }
  stopAlarm(fadeS = 0.8) {
    if (this.alarmNode) {
      const n = this.alarmNode;
      this.alarmNode = null;
      const t = this.ac.currentTime;
      n.fade.gain.cancelScheduledValues(t);
      n.fade.gain.setValueAtTime(n.fade.gain.value, t);
      n.fade.gain.linearRampToValueAtTime(0, t + fadeS);
      try {
        n.s.stop(t + fadeS + 0.05);
      } catch (e) {
        /* already stopped */
      }
    }
  }
  // (6.8.0) the far-off sound: a long low call, swelling over two seconds and dying over five, sagging in pitch as it goes;
  // the fundamental is felt on headphones, its overtones (110-250 Hz) carry it on a phone's small speaker; muffled
  // through a low-pass, and set a little to one side, as if from somewhere out in the dark
  farCall(k = 1) {
    if (this.muted || !this.ready) return;
    const ac = this.ac,
      t0 = ac.currentTime + 0.05,
      dur = 7.5,
      f0 = 52 + Math.random() * 10,
      out = ac.createGain();
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    lp.Q.value = 0.7;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) pan.pan.value = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.4);
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(0.06 * k, t0 + 2.2);
    out.gain.setValueAtTime(0.06 * k, t0 + 2.8);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    for (const [m, v, type] of [
      [1, 1, 'sine'],
      [2, 0.55, 'triangle'],
      [3.02, 0.3, 'sine'],
      [4.5, 0.12, 'sine']
    ]) {
      const o = ac.createOscillator(),
        gg = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0 * m, t0);
      o.frequency.exponentialRampToValueAtTime(f0 * m * 0.9, t0 + dur);
      gg.gain.value = v;
      o.connect(gg).connect(lp);
      o.start(t0);
      o.stop(t0 + dur + 0.1);
    }
    lp.connect(out);
    if (pan) out.connect(pan).connect(this.master);
    else out.connect(this.master);
  }
  sonar(vol = 0.05) {
    this.tone(1180, 0.9, vol, 'sine');
    this.tone(2360, 0.4, vol * 0.2, 'sine');
  }
  click() {
    if (!this.clickOnce()) return;
    if (!this.sfx('ui_click', 0.55)) this.burst('bandpass', 2400, 3, 0.08, 0.12);
  }
  pickup() {
    this.tone(660, 0.18, 0.05, 'triangle');
    this.tone(990, 0.25, 0.03, 'triangle', 0.06);
  }
  note() {
    this.tone(523, 0.5, 0.04, 'sine');
    this.tone(784, 0.7, 0.03, 'sine', 0.12);
  }
  // (7.9.7, owner) the mush's ice: a crack is a sharp split of noise, the high chirps ice gives as it parts, and a dull
  // knock under them; `far` (the pack settling off somewhere) only a faint split and one chirp, muffled
  iceCrack(p = 0.5, far = false) {
    if (this.muted) return;
    const v = Math.min(1.2, p);
    if (far) {
      this.burst('bandpass', 1800 + Math.random() * 1600, 3, 0.05, 0.02 * v);
      this.tone(1400 + Math.random() * 900, 0.09, 0.008 * v, 'sine', 0.01, 600);
      return;
    }
    this.burst('highpass', 2600 + Math.random() * 1800, 0.8, 0.035 + 0.03 * v, 0.07 * v);
    const n = 1 + Math.round(v * 2);
    for (let i = 0; i < n; i++) {
      const f = 2200 + Math.random() * 2400;
      this.tone(f, 0.05 + Math.random() * 0.07, 0.012 * v, 'sine', 0.008 + i * (0.02 + Math.random() * 0.04), f * 0.35);
    }
    this.burst('lowpass', 260 + Math.random() * 140, 1.2, 0.14 + 0.1 * v, 0.06 * v, this.brown);
  }
  // the slabs grinding past each other as he pushes: a low, rough scrape that bends in pitch
  iceGrind(k = 0.5) {
    if (this.muted) return;
    const f = this.burst('bandpass', 260 + Math.random() * 260, 7, 0.5 + Math.random() * 0.6, 0.035 * Math.min(1, k), this.brown);
    f.frequency.exponentialRampToValueAtTime(140 + Math.random() * 160, this.ac.currentTime + 0.7);
  }
  creak(vol) {
    if (this.sfx('hull_creak_' + (1 + Math.floor(Math.random() * 3)), Math.min(1, vol * 1.3), 0.85 + Math.random() * 0.3)) return;
    const f = this.burst('bandpass', 180 + Math.random() * 300, 12, 0.6 + Math.random() * 0.8, vol, this.brown);
    f.frequency.exponentialRampToValueAtTime(90, this.ac.currentTime + 1);
  }
  implosion() {
    if (this.sfx('sub_implosion', 1)) return;
    this.burst('lowpass', 900, 0.5, 2.8, 1.0);
    this.tone(48, 3.5, 0.9, 'sine', 0, 22);
    this.burst('highpass', 3000, 0.5, 0.4, 0.5);
  }
  // a legend: a low, slow chord, like a held breath
  legend() {
    if (this.muted) return;
    const f = [110, 164.8, 220, 277.2];
    f.forEach((x, i) => this.tone(x, 4.5, 0.025, 'sine', i * 0.35));
    this.tone(55, 5, 0.04, 'sine', 0.2);
  }
  sapphire() {
    for (let i = 0; i < 4; i++) this.tone(880 * Math.pow(1.26, i), 1.2, 0.03, 'sine', i * 0.09);
  }
  lanternHum(vol) {
    this.tone(220, 1.5, vol, 'sine');
    this.tone(330, 1.5, vol * 0.6, 'sine');
  }

  // per-frame update
  update(g, dt) {
    if (!this.ready) return;
    const ac = this.ac,
      now = ac.currentTime,
      e = g.earl,
      fx = g.fx;
    const depth = g.mode === 'menu' ? 0 : e.y;
    const under = g.mode === 'menu' ? 0 : depth > 0.9 ? 1 : 0;
    // (3.0.11) the music is muffled inside the sub too (the ambience goes by under alone)
    const muff = under || (g.mode !== 'menu' && e.inSub) ? 1 : 0;
    // music: not always playing. In a dive it comes now and then when things are calm (and on some
    // good moments), plays a while, and fades; anything frightening stops it at once.
    let mv = g.mode === 'menu' ? 0.55 : 0.15; // (3.0.3) quieter in play; (3.0.9) 40 % lower again; full at the menus
    mv *= this.musicSession(g, dt); // (2.6.9) in every mode: the title only hears it on a fresh start
    mv *= 1 - fx.dread * 0.7;
    if (muff) mv *= 0.7; // (3.0.9) heard through the water: quieter as well as muffled
    if (g.mode === 'dying') mv *= clamp(1 - g.deathT / 3.5, 0, 1);
    if (g.paused) mv *= 0.4;
    const hush = 1 - 0.85 * ((g.fx && g.fx.hush) || 0); // it is near: the sea goes quiet
    this.musicGain.gain.setTargetAtTime(mv * hush, now, 0.4);
    const hurtMuffle = (g.injury >= 3 ? 0.5 : 1) * (g.noAir ? 1 - Math.min(1, g.noAir / 15) * 0.4 : 1);
    // (3.0.3) under water the music is heard through the water: soft and rounded, as in the first versions
    const lp = (muff ? clamp(1700 * Math.exp(-Math.max(0, depth) / 900), 520, 1700) * (1 - fx.dread * 0.5) : 16000) * hurtMuffle;
    this.musicLP.frequency.setTargetAtTime(lp, now, 0.25);
    // beds
    this.amb.g.gain.setTargetAtTime((under ? 0.14 + clamp(depth / 1500, 0, 0.12) : 0.03) * hush, now, 0.5);
    this.amb.f.frequency.setTargetAtTime(under ? lerp(260, 120, clamp(depth / 1000, 0, 1)) : 400, now, 0.5);
    const atSurface = g.mode === 'play' && (e.inSub ? g.sub.y < 2.2 && !g.sub.imploded : e.y < 1.0);
    // the lapping plays only while air is going in (his tank, or the sub's cabin), and stops as it fills
    const sub = g.sub,
      refilling = atSurface && (e.inSub ? sub.o2 < sub.o2Max - 0.05 || e.o2 < e.o2Max - 0.05 : e.o2 < e.o2Max - 0.05);
    this.surf.g.gain.setTargetAtTime(under || (this.lapping && refilling) ? 0 : 0.016 + g.waveBoost * 0.05, now, 0.3);
    if (this.lapping) this.lapping.g.gain.setTargetAtTime(refilling ? 0.13 : 0, now, refilling ? 0.25 : 0.2);
    if (atSurface && (g.dayEff || 0) > 0.3) {
      this.gullT = (this.gullT ?? 6 + Math.random() * 10) - dt;
      if (this.gullT <= 0) {
        this.gullT = 14 + Math.random() * 26;
        this.sfx('seagull', 0.35 + Math.random() * 0.15, 0.92 + Math.random() * 0.16);
      }
    }
    this.drone.gain.setTargetAtTime(fx.dread * 0.11 + (g.mode === 'dying' ? 0.12 : 0), now, 0.8);
    this.tinG.gain.setTargetAtTime((fx.dread > 0.55 ? (fx.dread - 0.55) * 0.012 : 0) + (g.injury >= 4 ? 0.006 : 0), now, 0.5);
    const subMove = e.inSub ? clamp(e.speedNow / 5, 0.15, 1) : 0;
    this.motorG.gain.setTargetAtTime(subMove * 0.06, now, 0.3);
    this.motor.frequency.setTargetAtTime(44 + subMove * 26, now, 0.3);
    // bleeding out: the heartbeat slows and stops
    if (g.mode === 'dying' && g.deathKind === 'injury') {
      this.beatT -= dt;
      const rate = Math.max(0, 1 - g.deathT / 3.6);
      if (rate > 0.05 && this.beatT <= 0) {
        this.beatT = 0.6 / rate;
        this.heartbeat(0.35 * rate + 0.05);
      }
      return;
    }
    if (g.mode !== 'play') return;
    // breathing (diver only)
    if (!e.inSub && under && !g.noAir) {
      this.breathT -= dt;
      // (7.9.7, owner) capped: never a pant, whatever his heart does; the ice's resistance (not his speed) adds only a little
      const rate = Math.min(1.8, clamp(e.hr / 70, 0.8, 1.7) * (1 + 0.15 * (e.labour || 0)));
      if (this.breathT <= 0) {
        this.breathT = 4.2 / rate;
        this.burst('bandpass', 1500, 1.2, 1.1 / Math.sqrt(rate), 0.035 + fx.dread * 0.02); // inhale through regulator
        setTimeout(() => {
          if (this.ready) {
            this.burst('lowpass', 500, 0.7, 1.0 / Math.sqrt(rate), 0.05);
            this.bubbles(6, 0.03);
          }
        }, 1500 / rate);
        g.breath = true;
      }
    }
    // heartbeat
    if (fx.dread > 0.15 || g.injury >= 2 || g.threat || g.noAir || (!e.inSub && e.o2 / e.o2Max < 0.15)) {
      this.beatT -= dt;
      // (5.7.0) drowning: the beat louder and slowing as the breath-hold runs out
      const dk = g.noAir ? clamp(g.noAir / 15, 0, 1) : 0;
      if (this.beatT <= 0) {
        this.beatT = (60 / e.hr) * (1 + dk * 1.2);
        this.heartbeat(0.12 + fx.dread * 0.35 + dk * 0.35);
      }
    }
    // distant groans when it is within range
    if (g.entity && g.entity.dist < 320) {
      this.groanT -= dt;
      if (this.groanT <= 0) {
        this.groanT = 9 + Math.random() * 12;
        this.groan(0.05 + fx.dread * 0.12);
      }
    }
    // hull
    // only at the moments that matter: going past its rating, nearing its hidden crush depth, and
    // while the hull is failing; nothing in between (hits creak it too, see ram)
    const rr = g.sub.y / g.sub.rated,
      cz = (g.sub.crushR || 1.62) - ((g.sub.crushR || 1.62) - 1) * 0.2,
      zone = !e.inSub || g.sub.imploded ? 0 : rr > cz ? 2 : rr > 1 ? 1 : 0; // (2: nearing its crush depth)
    if (zone > (this.hullZone || 0)) this.creak(zone === 2 ? 0.9 : 0.6);
    // back up out of a zone (with a little room, so hovering at the line does not repeat it)
    if (zone < (this.hullZone || 0) && rr < (this.hullZone === 2 ? cz - 0.05 : 0.97)) this.hullZone = zone;
    else if (zone > (this.hullZone || 0)) this.hullZone = zone;
    if (!e.inSub) this.hullZone = 0;
    if (e.inSub && g.sub.failing != null && !g.sub.imploded) {
      this.creakT = (this.creakT ?? 0) - dt;
      if (this.creakT <= 0) {
        this.creakT = 0.9 + Math.random() * 0.6;
        this.creak(0.9 + Math.random() * 0.3);
      }
    } else this.creakT = 0.3;
  }
}
