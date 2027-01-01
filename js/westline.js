// (8.11.0, owner: "the Western expansion should be the one that's stopping the player from going over", planned in 6.8 as
// a marker line that waits for the main quest, and in the Origins script as new water opening three times) The west is
// opened in four stages by the story. The edge of the west not yet opened is marked by the Margaret's own buoy, B-01,
// moved out to it (render.js; owner: "just move that buoy to where the limit is"). The diver and his sub stop there,
// and "Turn around." is written in the water beside its rope (no talk plate, nobody speaking). During a set piece (a
// squid fight, a story scene) it does not hold him: those take him where they must and bring him back.

// where each closed stage's line stands (x, metres from the west): 1 until Ossie dies (the reef, the shelf, the slope and
// the canyon, to about 1,700 m), 2 until the squid war ends (the canyon, Station 7, Dave's Haul, the crab, the trench's
// mouth, to about 3,000 m), 3 until Margaret gives the word (the trench, to about 4,900 m); 4 is everything (the far wall)
export const WEST_X = [4300, 3380, 2450];
// the story step from which each next stage is open (js/story.js ids): the western water once Ossie is dead (the step
// after his drop), the trench once Dave has had his report on the mouth, the far wall once Margaret has said the word
export const WEST_OPENS = ['o_finn', 'o_howdeep', 'o_ambush'];
// the line's words, written in the water beside the buoy's rope (owner: "just 3 or 4 words", then "Turn around.")
export const WEST_WORDS = ['Turn around.', 'Turn around.', 'Turn around.'];

// the stage open to this profile: main is the index of the main quest's current step, MAIN its steps
export function westStage(P, main, MAIN) {
  if (!P) return 1;
  if (P.westAll) return 4;
  if (main >= MAIN.length) return 4;
  let s = 1;
  WEST_OPENS.forEach((id, i) => {
    const k = MAIN.findIndex((m) => m.id === id);
    if (k >= 0 && main >= k) s = Math.max(s, i + 2);
  });
  return s;
}
export const westLimit = (stage) => (stage >= 4 ? null : WEST_X[stage - 1]);
