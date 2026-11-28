// (7.9.15, owner) Temperaments and hazards (docs/PLAN_HEALTH.md). Written by hand per species, never a size rule. The
// hunters (hunters.js AGGRO) keep their own attacks; this adds:
//  - defensive animals: big fish (and the big deep legends) that bite back when swung at; a miss makes them angrier
//  - territorial ones beyond the morays already in AGGRO
//  - gentle ones that never bite whatever is done to them
//  - stingers and spines: touch them and it is on you (no tell): an instant sting, then poison
// Small deep hunters (viperfish, dragonfish, fangtooth as ordinary fish) never attack a diver; only the big ones do.
export const GENTLE = new Set([15, 46, 54, 77, 84, 88, 91, 257, 278, 185, 186, 280, 281, 104, 107, 108, 2146, 2109, 2110]);
// defensive: damage in health points when it bites back (bleed: it cuts)
export const DEFENSIVE = {
  32: { hp: 30 }, 33: { hp: 30 },                                  // giant and goliath groupers: a crushing gulp
  35: { hp: 20, bleed: 1 },                                        // great barracuda
  79: { hp: 60, bleed: 1 }, 81: { hp: 30 }, 85: { hp: 80, bleed: 1 }, 86: { hp: 60, bleed: 1 }, // hammerhead, nurse, Greenland, goblin
  89: { hp: 120, bleed: 1 },                                       // bluntnose sixgill
  96: { hp: 60, bleed: 1 },                                        // sawfish: the saw
  143: { hp: 30 }, 157: { hp: 15 },                                // giant Pacific octopus, spider crab
  249: { hp: 40, bleed: 1 }, 250: { hp: 40, bleed: 1 }, 254: { hp: 50, bleed: 1 }, 255: { hp: 50, bleed: 1 },
  256: { hp: 120, bleed: 1 }, 273: { hp: 60, bleed: 1 }, 274: { hp: 120, bleed: 1 }, 275: { hp: 40, bleed: 1 }, 276: { hp: 40, bleed: 1 },
  313: { hp: 60, bleed: 1 }, 314: { hp: 60, bleed: 1 }, 315: { hp: 80, bleed: 1 }, 316: { hp: 80, bleed: 1 }, 339: { hp: 60, bleed: 1 },
  100: { hp: 150, bleed: 1 }, 101: { hp: 100, bleed: 1 }, 105: { hp: 80, bleed: 1 },         // the legends: the anglerfish, fangtooth, gulper
  2102: { hp: 120, bleed: 1 }, 2103: { hp: 100, bleed: 1 }, 2106: { hp: 80, bleed: 1 },      // viperfish, dragonfish, swallower (the legends only)
};
// territorial (beyond AGGRO's morays and titan triggerfish): strike if he comes too close
export const TERRITORIAL = { 240: { hp: 10, range: 1.4 }, 241: { hp: 12, range: 1.5 }, 242: { hp: 12, range: 1.5 }, 181: { hp: 25, range: 1.6, bleed: 1 } }; // snowflake, zebra, spotted morays; the bobbit worm
// stingers and spines: touched, an instant sting and poison (rate a second, for so long); none warns first
export const HAZARD = {
  171: { hp: 2, pois: [1, 3] }, 173: { hp: 5, pois: [2, 5] }, 172: { hp: 8, pois: [3, 6] }, 404: { hp: 5, pois: [2, 5] }, 400: { hp: 3, pois: [1, 4] },
  402: { hp: 4, pois: [2, 4] }, 399: { hp: 2, pois: [1, 3] }, 398: { hp: 2, pois: [1, 3] },  // the jellies: moon, sea nettles, lion's mane, barrel, compass...
  174: { hp: 15, pois: [4, 8] }, 175: { hp: 25, pois: [8, 8] }, 405: { hp: 10, pois: [6, 10] }, // man o' war, box jellyfish, Irukandji
  178: { hp: 40, pois: [5, 8] },                                     // the giant siphonophore (seen only in the lamp)
  10: { hp: 8, pois: [3, 5] }, 245: { hp: 6, pois: [3, 5] }, 246: { hp: 4, pois: [2, 4] },     // lionfish, scorpionfish
  11: { hp: 0, pois: [30, 10] },                                     // reef stonefish: 30 a second for 10 s, fixed, no antivenom
  388: { hp: 5, pois: [10, 6] },                                     // geography cone
  93: { hp: 20, pois: [3, 5], bleed: 1 }, 260: { hp: 10, pois: [2, 4] }, 279: { hp: 15, pois: [3, 5] }, 310: { hp: 8 }, // stingrays' barbs
  95: { hp: 15, stun: 1.2 },                                         // Pacific electric ray: a shock
  167: { hp: 3 }, 378: { hp: 6, pois: [1, 3] }, 379: { hp: 3 }, 380: { hp: 3 },               // urchins
  419: { hp: 4, pois: [1, 4] }, 434: { hp: 4, pois: [1, 4] },        // fire coral, bearded fireworm
};
export const tempOf = (id) => (GENTLE.has(id) ? 'gentle' : DEFENSIVE[id] ? 'defensive' : TERRITORIAL[id] ? 'territorial' : HAZARD[id] ? 'stinger' : 'skittish');
// how near counts as touching it: its drawn body (about half its length round its middle), and his own reach
export const touchR = (c) => 0.35 + Math.min(1.2, c.len * 0.45);
