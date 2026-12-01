// (7.9.13, owner) Health: the diver's second danger beside air (docs/PLAN_HEALTH.md). Air is the clock; health is what can
// kill him while the clock is fine. Maximum health = 100 + 10 for every level above the first + the suit's health (+ later
// a helmet's). Damage comes in health points by attacker; bleeding drains a little until it stops; a stun deadens the
// controls a moment; health comes back slowly once he has gone 30 s unhurt, and fully on deck. The old hidden injury level
// (0-4) is now read from health (injuryLevel), so every effect that used it (speed, the blood trail, sharks drawn to blood,
// the sound and colour of being hurt) keeps working.
import { ITEMS } from './items.js';

// a suit's health: its own figure, else by rarity, a little more the deeper it is rated (the best legendary 1,030)
const RARITY_HP = { common: 20, uncommon: 60, rare: 150, exotic: 320, legendary: 800, mythical: 1200 };
export function suitHealth(suit) {
  if (!suit) return 20;
  if (suit.health != null) return suit.health;
  if (suit.id === 'wet') return 20;
  const base = RARITY_HP[suit.rarity] || 20, press = suit.press || 0;
  return Math.round(base * (0.8 + 0.4 * Math.min(1, press / 1300)) / 10) * 10;
}
export const levelOf = (P) => Math.max(1, Math.min(50, (P && P.level) || 1));
export function maxHealth(P, suit) { return 100 + 10 * (levelOf(P) - 1) + suitHealth(suit) + helmetHealth(P); }
// (7.38.0) a helmet adds its own health
function helmetHealth(P) { const K = P && P.kit, u = K && K.on && K.on.helmet, q = u && K.items.find((x) => x.u === u); return (q && ITEMS[q.id] && ITEMS[q.id].health) || 0; }

// damage in health points by attacker (species id); anything not listed takes the old injury points x 30
export const DAMAGE = {
  42: { hp: 200, bleed: 1 }, 43: { hp: 150, bleed: 1 }, 44: { hp: 200, bleed: 1 },          // swordfish, sailfish, marlin: the bill
  76: { hp: 250, bleed: 1 }, 78: { hp: 220, bleed: 1 }, 82: { hp: 180, bleed: 1 },          // great white, tiger, mako
  83: { hp: 60, bleed: 1 }, 80: { hp: 40, bleed: 1 },                                        // blue shark, blacktip reef shark
  148: { hp: 40, bleed: 1 },                                                                 // Humboldt squid (a bite)
  23: { hp: 15, bleed: 1 }, 24: { hp: 25, bleed: 1 }, 21: { hp: 15 },                        // morays, titan triggerfish
  184: { hp: 500, stun: 1.6 },                                                               // sperm whale: the ram and the click
  188: { hp: 400, bleed: 1 },                                                                // abyssal sleeper shark
};
export const VENT_HP = 20; // a scald from a hydrothermal vent

export function damageFor(sp, oldPoints) {
  const D = sp && DAMAGE[sp.id];
  return D ? { ...D } : { hp: Math.max(5, (oldPoints || 1) * 30), bleed: (oldPoints || 0) > 0 ? 1 : 0 };
}

// how badly hurt, 0..4, for the effects written against the old injury points
export function injuryLevel(hp, max, bleeding) {
  if (max <= 0) return 0;
  const lost = 1 - Math.max(0, hp) / max; let lv = Math.min(4, Math.ceil(lost * 4 - 0.001));
  if (bleeding && lv < 1) lv = 1;
  return Math.max(0, lv);
}

// one frame of health: bleeding, the stun's clock, recovery after 30 s unhurt, full on deck
export function tickHealth(g, dt, max, aboard) {
  const H = g.health || (g.health = { hp: max, max, bleedT: 0, stunT: 0, hurtAt: -1e9, regenT: 0 });
  if (H.max !== max) { const f = H.hp / (H.max || max); H.max = max; H.hp = Math.min(max, f * max); }
  if (H.stunT > 0) H.stunT = Math.max(0, H.stunT - dt);
  if (H.poisonT > 0) { const k = Math.min(dt, H.poisonT); H.poisonT -= dt; H.hp -= (H.poisonRate || 0) * k; H.hurtAt = Math.max(H.hurtAt, g.time - 25); if (H.poisonT <= 0) { H.poisonT = 0; H.poisonRate = 0; } } // (7.9.15) poison: its own rate for its own time, fixed
  if (H.bleedT > 0) { H.bleedT = Math.max(0, H.bleedT - dt); H.hp -= 1.5 * dt; H.hurtAt = Math.max(H.hurtAt, g.time - 25); } // a slow drain; recovery waits a little after it stops
  if (aboard) H.hp = Math.min(max, H.hp + max * dt / 3);
  else if (g.time - H.hurtAt > 30 && H.bleedT <= 0 && !(H.poisonT > 0) && H.hp < max) { H.regenT += dt; while (H.regenT >= 2) { H.regenT -= 2; H.hp = Math.min(max, H.hp + max * 0.015); } }
  else H.regenT = 0;
  return H;
}
void ITEMS;
