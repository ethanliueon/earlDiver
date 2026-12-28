# How the people in Origins talk (versions 9.7.0 and 9.29.0; the owner's rules for whoever writes the lines)

The owner (9.7): "you don't talk in sentences. You're talking periods, you're talking structures... Characters need
their personality, but don't overdo them... They should speak like normal people still... don't make them show in every
single sentence... Disregard all lines... relook at every single line and think about coherency. That's the most
important thing." The 8.3 rules (one clipped statement a plate, a turn in a line made into a second plate, ellipses
rationed per scene, no neat closing lines) made everybody sound like a telegram; they are gone. The old wording is in
docs/HISTORY.md (8.3.2, 8.3.6).

## The 9.29 rules: talk, not statements (owner, 15 December 2026, his notes on the first two steps)
His notes are in docs/OWNER_MESSAGES.md and docs/v9_record/every_line_owner_notes_1.pdf ("please notice how my changes
made it feel more conversational? Please make that the case."). The revised script, js/story_v2.js, is written to them.
- **Join thoughts as speech does, with few full stops** ("too many periods"): "Catch a few, sell a few, then bring me the
  money. It's gonna take you a while, but I'm sure you'll get the hang of it." The 9.7 script averaged under six words
  a sentence.
- **A line hooks onto the one before**: "Either way...", "Oh, and one more thing...", "Let's just say...", "Not quite,
  because...". After a reply, the next line answers it.
- **Every reply point has two replies or more** ("should always be at least 2 options"), and each is an attitude, not a
  number to haggle with: "I ain't paying that!" / "$1000?!" / "We didn't agree on that...", "Ok, deal", "ok, fine".
- **Each reply gets its own answer** ("will need more lines here depending on options"), one to three beats, before the
  talk goes on: y(['Reply', m("its answer")], ...). Silence ("...", "*say nothing*") is a reply and gets its own answer.
- **Say the reason out loud**: "You've owed me money for a long time now, so interest has accumulated." Mystery is kept
  for the big secrets (the word, the stone, what the thing is), never for what to do or why.
- **Cut filler**: a line that is only there to sound like a character ("You're right in my light") goes.
- **Plain modern words**, casual where the person is: "buy stuff", "gonna", "wanna", "ain't" (the diver's defiant
  replies and Dave carry the most of it); one shouted word may be in capitals in a spoken line ("ACTUALLY"), rarely,
  the one exception to "nothing in all capitals".
- **Margaret is a charming con**: warm, encouraging, greedy ("you'll do just fine", "YES, YES!!!"), so the
  $100,000,000 slate lands as a betrayal.
- **The warmth drains as the story darkens**: Act 1 is chatty and funny, Ossie's death takes the jokes out of Margaret,
  the Station is polite menace, after Finn the lines get shorter, and by the cage people say almost nothing. The Old
  One, the narration and the diver's thoughts stay spare throughout.
- **Back before a step is done, a visit is a talk of its own** (his "I'm selling some things at the hut, wanna take a
  look?" with Sure / Leave / Pay $1,000, and "Nice try. Come back when you ACTUALLY have $1,000"): a step's `visit`
  beats, which may open the shop (['A', 'shop', key]) or pay a cash step there and then (['A', 'pay', [beats]]).
- **No middle dots**, anywhere.
- Still: at most two rows of type on the small phone (`node tools/tests/talkfit.cjs 667 375 v2`); a longer thought is two
  plates by the same speaker.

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


## The version 10 rules (owner, 28 December 2026; docs/V10_ANSWERS.md wins over everything above)
- **Plain conversational American.** No dry British idiom anywhere: no "Mind the wall", "Course you will", "I'd as
  soon", "splendid", "for my sins", "I should think", "for ages", "lads", "mum", "cross" for angry. Informal as speech
  ("gonna", "wanna", "okay", "yeah"), never as texting.
- **Explain before you allude.** If the player does not know a thing, whoever knows it says it plainly first, starting
  from themselves ("I used to be one of you"), with the reason out loud. No line whose job is to carry a plot fact in a
  clever shape. Mystery is only for what nobody in the world knows (what the thing is, what the Second Sea is like).
- **Wakeling is the one word.** Taught once, plainly, by Margaret after Ossie dies ("Some people die in this sea and
  wake up again. People here call them wakelings, and you're one."). After that mostly "one of you", "like you". Never
  "the sea gives back" or the like.
- **The Second Sea is named, never described.** Nobody alive has seen it.
- **Nobody claims something the player may not have done.** A line about following Ossie, or about a death, plays
  only on the branch where it happened. Everyone's "the next morning" is the same morning.
- **Write what the screen shows.** Kade is at his window with a speaker on the glass, Dave at his airlock, the
  Listeners at their tent. Nobody is "inside".
- **Who talks how, felt lightly:** Margaret is the owner's corrected Margaret: loud, charming, selling; one capital
  word when excited; "one more thing" at most once a talk; not a wakeling, and says so; the jokes leave after Ossie.
  Ossie nervous, warm ("honest", "you're a good kid"). Kade smooth and formal, few contractions and none at the end,
  says the diver's name, never loud, says plainly that he wants out of this sea; everyone calls him "Kade" or
  "Mr. Kade". Parker is the only one who says "Victor": two or three short lines, and Kade answers "...Yes." and "Of
  course."; nobody explains him. Ellis few words, level, sorry. Finn quick, warm, exclamation marks, "Mr. Kade";
  frightened and shorter after the lip. June plain and tired; hard things in short flat sentences, in order. Pryce
  formal, no contractions when on his dignity, never British fussy. Dave loud and rough ("ain't", "'em", "gonna"); Sid
  carries the Southern colour ("y'all", "breakin'"), a word or two. The Listeners are engineers: "I don't guess, I
  measure."
- **The Hunters say why they hunt:** squid kill divers, there are too many, they taste good, it is their life. The
  Academy's excuse is the hatchetfish.
- **The Old One never speaks and never writes.** At most one plate, `*unintelligible*`; then narration of what it
  does, the diver's thought of what that means, and the chart taking a mark.
- **A step that finishes where it happens may have an outro**: narration and the diver's thought at the place, saying
  where to go next when no person is there to say it.
- **Money:** selling the word pays $5,000,000. A "pay instead" price is about 30 to 60 minutes of income where it is
  asked (the old way: $100,000).
- Still in force: at most two rows of type at 667 x 375; two or more replies at every reply point, each with its own
  answer; figures for money and depths; a ten-year-old can follow it; "he died", never "taken"; never "she" or "her"
  for a thing.
