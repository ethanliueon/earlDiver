// (7.9.14, owner) Levels 1-50 and experience (docs/PLAN_HEALTH.md). Each level gives +10 health (health.js maxHealth reads
// P.level) and a few pearls; a rank every ten levels. Experience is the same for a fish whatever the diver's level:
// catches by rarity times depth, a first-time species five times, photos half a catch, quests by their pay, the depth
// achievements when claimed. The need grows each level so the ~10-hour story ends about level 25-30 and level 50 is the
// long goal (60-80 hours). Estimated from tools/econ/measure.cjs rates (15-40 tank animals an hour by sub) plus first
// species and quests: about 5,000-12,000 an hour; re-measure once played.
export const MAX_LEVEL = 50;
export const RANKS = ['Apprentice Diver', 'Adept Diver', 'Master Diver', 'Legendary Diver', 'Abyssal Diver'];
export const rankOf = (lv) => RANKS[Math.min(4, Math.floor(Math.max(1, lv) / 10))];
// experience to go from level lv to lv + 1: 50 at the first, about 13,500 at 25, about 43,000 at 49
export const xpNeed = (lv) => Math.round((50 * Math.pow(lv, 1.7)) / 10) * 10;
const CATCH_XP = { common: 10, uncommon: 25, rare: 60, exotic: 250, legendary: 2000, mythical: 2000 };
export function catchXp(rar, depth, first) {
  return Math.round((CATCH_XP[rar] || 10) * (1 + Math.max(0, depth || 0) / 1000) * (first ? 5 : 1));
}
export const photoXp = (rar, depth, first) => Math.round(catchXp(rar, depth, first) / 2);
export const questXp = (pay) => Math.round(Math.max(200, Math.min(5000, Math.sqrt(Math.max(0, pay || 0)) * 20)) / 10) * 10;
// the depth achievement's stars (100, 500, 1,000, 3,000, 5,000 m), in experience
export const DEPTH_XP = [200, 1000, 2000, 5000, 10000];
// (8.1.0, owner) pearls for reaching a level: 5 a level up to 10 and 10 a level after; more at 5, 10, 20, 30, 40 and 50.
// They are given in the level's own moment (ui.js levelUp) and never arrive any other way.
const LEVEL_MARKS = { 5: 20, 10: 50, 20: 50, 30: 100, 40: 100, 50: 500 };
export const LEVEL_PEARLS = (lv) => LEVEL_MARKS[lv] || (lv <= 10 ? 5 : 10);
// (8.1.0, owner) selling gives experience too: by what the sale fetched, small beside a catch (60 for $100, 600 for $10,000)
export const sellXp = (pay) => Math.round(Math.min(2000, Math.sqrt(Math.max(0, pay || 0)) * 6));

// add experience; returns the levels gained (each with its pearls) so the caller can show them and, in their moment, give them
export function addXp(P, n) {
  if (!P || !(n > 0)) return [];
  P.level = Math.max(1, P.level || 1);
  P.xp = (P.xp || 0) + Math.round(n);
  const ups = [];
  while (P.level < MAX_LEVEL && P.xp >= xpNeed(P.level)) {
    P.xp -= xpNeed(P.level);
    P.level++;
    const p = LEVEL_PEARLS(P.level);
    /* (8.1.0) the pearls wait for the level's moment: main.js levelMoment gives them */ ups.push({
      level: P.level,
      pearls: p,
      rank: P.level % 10 === 0 ? rankOf(P.level) : null
    });
  }
  if (P.level >= MAX_LEVEL) P.xp = 0;
  return ups;
}
