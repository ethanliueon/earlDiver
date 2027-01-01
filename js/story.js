import { glyphs } from './hiero.js'; // (9.12.1)
// (10.0.0, owner: "we're moving on from there") the script is js/story_script.js (the revised one of 9.29, now the only
// one); the script before it is kept in docs/history/story_1_9.29.js
import * as V2 from './story_script.js';
// (8.2.0, owner) The main quest, "Origins" (docs/ORIGINS_SCRIPT.md: the world, the people, every line). It replaces
// "Margaret's Lost Friend" (7.37.0). As a real mobile game tells it: the people live in places and the diver goes to them.
// The Log shows one thing to do at a time. A step is TAKEN from its giver (a red "!" over them: their talk, with the
// diver's own short replies), done in the world, and HANDED BACK to whoever it names (a grey "?"), which is how it pays.
//
// A talk is a list of beats: [who, line] (one box on the plate), or ['y', reply, reply] (what the diver can tap: one or
// two), or ['y!', [reply, flag, value], [reply, flag, value]] (a reply that is remembered on P.story). `[name]` in a line
// is the diver's own name. intro and outro may be a function of the story (what was done changes what is said).
//
// Step fields: id; giver (who it is taken from; none: taken at once); intro; text, help (the Log; text may be a
// function of the story); on (what finishes it: quests.js): 'none' (taken is done), 'cash' (need), 'visit' (place),
// 'catchSp' (sids, alive), 'depth' (need), 'flag' (a story flag an event sets: js/origins.js); back (who it is handed
// to; may be a function; none: it finishes where it happens); outro; pay (negative: taken from him); cond (a branch:
// skipped when false); mark (a place put on his chart when the step is taken).
export const PEOPLE = {
  margaret: { name: 'Margaret', k: 'm' },
  ossie: { name: 'Ossie', k: 'o' },
  kade: { name: 'Victor Kade', k: 'k' },
  ellis: { name: 'Ellis', k: 'e' },
  finn: { name: 'Finn', k: 'f' },
  june: { name: 'June', k: 'j' },
  pryce: { name: 'Pryce', k: 'p' },
  dave: { name: 'Dave', k: 'd' },
  crab: { name: 'The crab', k: 'c' },
  listener: { name: 'The old Listener', k: 'l' },
  oldone: { name: 'The Old One', k: 'x' },
  you: { name: '', k: 'y' },
  ...V2.PEOPLE_V2,
  sid: { name: 'Sid', k: 'h' },
  ansel: { name: 'Ansel', k: 't' },
  parker: {
    name: 'Parker',
    k: 'q'
  } /* (8.9.0, owner) the money behind Kade: he owns the boats and pays the divers; he speaks twice */ /* (8.5.0) a Hunter and one of the Academy's, in the squid fights */
};
export const WHO = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.k, id]));
export const CHAPTERS = {}; // the player sees no parts
// (9.12.1, owner: the plate tells the story) narration in the second person, the diver's own thought, and the Old One's
// line in hieroglyphs with what the diver understands of it (signs named in js/hiero.js)
const N = (t) => ['N', t],
  T = (t) => ['T', t],
  G = (t, ...signs) => ['G', t, glyphs(...signs)];
const m = (t, f) =>
    f
      ? ['m', t, f]
      : [
          'm',
          t
        ] /* (8.3.3) a second argument 'b' shows the speaker's other face for that line: Kade with the smile gone, Parker cold, and (8.9.0, owner) Margaret angry: her everyday face is now the one with her eyes down (main.js converse) */,
  o = (t) => ['o', t],
  k = (t, f) => (f ? ['k', t, f] : ['k', t]),
  e = (t, f) => (f ? ['e', t, f] : ['e', t]) /* 'r': a threat, the plate's line turns rust-red */,
  f = (t) => ['f', t],
  j = (t) => ['j', t],
  p = (t) => ['p', t],
  d = (t) => ['d', t],
  c = (t) => ['c', t],
  l = (t) => ['l', t],
  q = (t, f) => (f ? ['q', t, f] : ['q', t]),
  y = (...r) => ['y', ...r];
const money = (n) => Math.round(n).toLocaleString('en-US') + ' coins'; /* (10.10.0, owner) money is coins */

// (9.7.0, owner: "you don't talk in sentences... Disregard all lines... relook at every single line and think about
// coherency") every line written again as people really talk: whole sentences of mixed length that follow from the line
// before, each person's way of talking felt now and then rather than in every sentence (docs/ORIGINS_VOICE.md). What
// happens in the story, every choice and every flag is unchanged.
// what is said between the steps, by events (js/origins.js plays them)
// a visit with nothing new: one line, the next each time
// (9.7.0, owner: "appear word by word, like how a natural person would say it... a bit faster") how quickly each person
// speaks, as a multiple of the time a word takes (ui.js wordsIn): Finn and Dave quick, Kade unhurried, the old slow
const PACE_1 = { m: 1.05, o: 0.95, k: 1.12, e: 1.08, f: 0.85, j: 1.05, p: 0.92, d: 0.88, c: 1.25, l: 1.3, x: 1.45, y: 1, h: 0.95, t: 0.95, q: 1.2 };
export const STORY = V2.STORY,
  SCENES = V2.SCENES,
  IDLE = V2.IDLE;
export const PACE = { ...PACE_1, ...V2.PACE_V2 };
export const STORY_IDS = new Set(STORY.map((s) => s.id));
export const storyStep = (id) => STORY.find((s) => s.id === id);
export const storyOf = (P) => {
  const s = P.story || (P.story = {});
  if (!s.taken) s.taken = {};
  return s;
};
export const val = (v, s) => (typeof v === 'function' ? v(s) : v);
// kept for the modules that still name them
export const CHOICE = {},
  HOME = {},
  TOKEN = ['', ''];
// the places a step can send him to (js/origins.js places them in the sea): where, how close counts, how deep at least
let PLACER = null;
export const setPlacer = (fn) => {
  PLACER = fn;
};
export function storyPlace(W, id) {
  return PLACER ? PLACER(W, id) : null;
}
export function giverPlace(W, who) {
  return PLACER ? PLACER(W, '@' + who) : null;
}
