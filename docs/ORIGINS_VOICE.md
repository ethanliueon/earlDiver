# How the people in Origins talk (version 9.7.0; the owner's rules for whoever writes the lines)

The owner (9.7): "you don't talk in sentences. You're talking periods, you're talking structures... Characters need
their personality, but don't overdo them... They should speak like normal people still... don't make them show in every
single sentence... Disregard all lines... relook at every single line and think about coherency. That's the most
important thing." The 8.3 rules (one clipped statement a plate, a turn in a line made into a second plate, ellipses
rationed per scene, no neat closing lines) made everybody sound like a telegram; they are gone. The old wording is in
docs/HISTORY.md (8.3.2, 8.3.6).

## 0. Clarity first (owner, 9.12)
- Write every line from what the player can see and already knows, then reread it as somebody who knows nothing else:
  "a huge creature hidden in the dark", never "something huge in the rock".
- No dates, days of the week or months, and no oddly exact figures ("six years", "a 19 mm spanner"): "a long time",
  "tomorrow", "I don't even remember the last time".
- Quotation marks (“ ”) round a word that is said or written as itself: “Hatchetfih.”, “HATCHETFISH” on the cloth
  (owner, 9.12.7). Ordinary speech needs none: the plate already says who speaks.
- The diver is "{he}", "{him}", "{his}" in a line (and {He}...): the game fills in the creator's choice.

## 1. Coherence first
- Every line follows from the one before it. Somebody answers what was just said, or says why they changed the subject.
  A player who reads only the talk, never the Log, must know who this is, what they want, why, and where to go.
- Name the thing. "Her log", not "it", when "it" could be three things. Say who "he" is when two men were just named.
- Nothing contradicts what the game does (the gun is handed back after the first fight, so the next fight hands it
  over again; nobody says "you've still got it").
- Facts are said once, by the person who would know them, and not repeated by the next speaker.

## 2. Real sentences
- People talk in whole sentences of mixed length, joined the way speech joins them: "and", "but", "so", "because",
  "though", "anyway". One plate is one to three sentences, a thought and its reason together.
- Contractions as people use them (I've, it's, don't, there's). Only the Old One never uses them, and Kade drops them
  once, at the end, when the warmth goes.
- Small words of real talk where they belong: "well", "look", "right", "honestly", "I mean", "by the way". A few a
  scene, never one a line.
- Questions are asked as questions and answered.

## 3. Personality, lightly
- A person's way of talking shows now and then, in a word or a turn of phrase, not in every sentence. Most of what
  anybody says is plain and clear. Dave may be loud and abrasive; even he says ordinary things ordinarily.
- Exclamation marks only for people who would raise their voice (Dave, Finn, Ossie, Pryce when flustered).
- "..." for a real trailing off or a pause that matters: a handful in the whole story.

## 4. Fitting the plate
- A plate is one height for every line: at most two rows of type on the smaller phone (about 110 characters with a
  portrait, a little more without). A longer thought is two plates by the same speaker, split where they would breathe.
  The scratchpad's lab/talkfit.cjs measures every line on the real plate at a phone's size.
- Lines arrive word by word at the speaker's own pace (story.js PACE; ui.js wordsIn): punctuation makes the pauses, so
  punctuate as the person would pause.

## 5. Plain words
- Written so a ten-year-old can follow it: no trade words ("bellman", "umbilical", "tender"). The world's own words are
  simple ones (wakeling, hearstone, the Hunters) and people just use them.
- Money and depths in figures ($750, 300 m). Counts, ages and years as words in speech ("nineteen years", "nine
  divers", "thirty-one").
- Nobody offers the diver food or drink. He never eats in this game.

## 6. The diver's replies
- Short, but whole and natural: "I'm the one they sent.", "Where do I find him?", "What happened to the Academy?", or
  an action ("*say nothing*", "*nod along*", "*stay*"). One to six words, so they fit the reply plates.
- He never makes speeches and never jokes.

## Who talks how (felt lightly, never in every line)
- **Margaret**: dry, short with people, says exactly what she means and no more; questions that are not really
  questions ("You don't stop, do you."). She warms once, at the trench ("Come in, then. Mind the charts."), and her last
  line to him is the nearest she comes to kindness.
- **Ossie**: nervous and warm, talks to fill the quiet, starts sentences he cannot finish ("tell her I... no").
  Short only once: "I don't go in."
- **Victor Kade**: polished, unhurried, friendly, says the diver's name often. Never loud: the politeness is the
  threat. At the end the contractions go ("I have waited twelve years") and the warmth with them.
- **Finn**: quick, bright, lonely; asks more than he tells. After the lip at 1,000 m he is frightened: shorter,
  trailing off, and on the radio a scared boy.
- **June**: guarded and tired. Plain words for hard things. She raises her voice once, when she is told.
- **Pryce**: fussy and exact, a little pleased with himself ("for heaven's sake"). After the Academy, stunned and short.
- **Dave**: loud, generous, delighted with himself, rude without meaning harm.
- **Ellis**: few words, level, sorry about it.
- **The crab**: one or two words. **The old Listener**: slow, wondering, with pauses. **The Old One**: plain, slow,
  no contractions.
- **Parker**: almost nothing, cold.
- Dave's note keeps his own run-on: "Come to the Haul, and don't bring anybody. D."
