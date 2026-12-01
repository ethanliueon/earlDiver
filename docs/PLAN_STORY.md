# The main quest: "Margaret's Lost Friend" (planned with the owner after 7.36; replaces the short plan of 7.9.8)

The owner: gripping like Vampire's Fall, not the main highlight but never cheap, never AI-sounding, never wholesome. Names
kept: Margaret, June Harrow, Dave, Victor Kade. Nothing here is built until the owner says go.

## 1. How a real mobile game tells it (what changes from the first draft)

The first draft was Log entries with a card. A real game puts the people in the world and makes you go to them:

- **Quest givers live in places.** Margaret aboard the boat, Kade at Station 7, Dave at his Haul, the Old One's table in
  the cave. A step is **taken from a person and handed back to that person** (or to whoever the story sends you to),
  never claimed from a menu. The Log only says what you are doing and who you go back to.
- **A talk plate** (the one Dave already has: his painted plate, the line typing in letter by letter, Continue): every
  character gets one, with their portrait drawn the way Dave's is (dave_art.js). 2-4 short lines a visit, never a wall.
  Earl never speaks; the plate's only buttons are Continue and, last, the step's own word ("Take the job", "Leave").
- **A mark over the giver** when they have something for you: a small bone "!" over their door in the world, on the
  chart, and a tick on the radar's rim pointing to them. "?" when you have something for them. Quiet, never pulsing.
- **Chapter cards.** When a chapter opens: its number and name over the scene for three seconds ("II  Bounties"), in the
  title's own lettering, nothing else. When the story ends: "The end of Margaret's Lost Friend" and the reward.
- **Story objects** in the world, found by going there: June's tin is a glint in a locker of the deep wreck, her
  guideline still tied to the rail and leading to it; Kade's beacon is a thing on the plain; the file is in a lit window.
- **People react to the world.** Margaret mentions the depth record you just broke; Kade knows when you are marked; Dave
  will not open his door while you are marked in chapter 4 ("Not with that thing on you").

## 2. The cast

Each is drawn as a half-length portrait for the talk plate, in the game's painted style, from real reference photographs
of people of that age and trade (looked up first, as with the animals), and as a small figure in their place.

- **Margaret Okafor-Reyes, 58.** Owns the boat; a marine biologist who lost her post and bought a trawler with the
  pension. Short grey hair under a wool cap, reading glasses on a cord, an oilskin over a fisherman's jumper, a burn scar
  on one hand from the engine. Dry, tired, owed money, says less than she knows. Never warm out loud; you learn she cares
  by what she does (she pays the hospital bill once, without saying so). Lives at the chart table in the cabin.
- **Victor Kade, 44.** Runs Station 7 for a salvage company that is mostly him. Expensive dive-tech fleece with the
  station's emblem, clean hands, a signet ring, a smile that arrives a moment before he does. Speaks warmly and pays
  well; every kindness is a purchase. Never raises his voice. In his office behind the station's lit window.
- **Dave Mulgrew, 63.** June's diving partner for eleven years. Lives at 1,200 m in a habitat he built from a pressure
  chamber and a shipping container. Beard gone wild, three jumpers, tremor in the left hand. Speaks in fragments, keeps
  looking at the radio on his wall. Brave once, now only stubborn.
- **June Harrow** (never seen alive). A salvage diver, Margaret's oldest friend. We meet her through her things: the tin,
  the tag, her guideline, her lamp, one photograph Margaret pins up after chapter 3.
- **The Old One.** Does not speak. Its table says what it wants by what it lays out (as today).
- **The thing.** Never explained. Kade's file hints it came from somewhere else (the alien world's hook, left closed).

### The cast as painted (owner, after the plan: assets/people, cut by tools/cut_people.py from his sheet)
The portraits are the owner's own painted cast; his full-length sheet sets each one's whole outfit:
- **Margaret:** dark hair in a low bun (short and with glasses on the full-length sheet); a cream roll-neck under a navy
  jacket, a belted navy trench coat over it on deck, gloves. (She reads younger than the 58 first planned; age dropped.)
- **Victor Kade:** dark swept hair; black tactical gear: a high-collared jacket with the station's 7 in a ring, a vest,
  a belt of pouches, gloves, knee pads, boots (glasses on the full-length sheet).
- **The keeper:** grey hair; an olive field jacket over a navy cable-knit, dark trousers, boots, a hand in his pocket.
  Keeps the old radio on the island; tells him what June's token does.
- **Ellis:** Station 7's technician: a pale grey work shirt with patches over a dark undershirt, cargo trousers, knee
  pads, gloves. Runs the station's shop after June's ending.
- **June Harrow:** red hair in a bun, freckles; a belted maroon jacket with a high collar, black trousers, boots. Seen
  only on her photograph.
- **Tomás:** Kade's replacement diver, young; an olive jacket over a dark shirt, cargo trousers, knee pads. Met at the
  station in chapter IV.
- **Aldous Pryce:** "the money": balding, glasses; a pale lab coat with an ID badge, shirt and tie. Confirms Kade's three
  million on that ending, and hints at the water further out.

## 3. The places

- **The Margaret (home).** Margaret is drawn at the cabin's chart table (a new figure in cabin.js; she looks up when he
  comes in). After chapter 3 June's photograph is pinned over the table; after the end, two mugs on it.
- **Station 7 (285 m, the seamount's summit).** Today a tower with lit windows. Added: Kade's office window (warm light, a
  figure at a desk), the station's emblem on its side, a docking light that blinks when he has a job, and the cage: a
  heavy barred chamber hanging under the platform on chains, open, lit inside, "for specimens". After the end: every
  light out, the cage's door shut, something inside it in the dark (not shown clearly). The shop he runs stays, staffed by
  a technician who says one line ("Mr Kade isn't taking visitors.").
- **Dave's Haul (1,200 m).** As today. In chapter 4 his porthole is dark and his hatch shut while you are marked.
- **June's wreck (the ship on the slope, about 1,800 m).** Her guideline: a pale rope tied to the rail, running down into
  a torn hatch, where a locker hangs open and the tin catches the lamp. Visible from 30 m with a light.
- **The Old One's cave (west wall, 1,800 m).** As today; the tag and later the lamp lie apart on its table.
- **Kade's beacon (by the whale fall, 3,300 m).** A survey tripod sunk in the ooze: three steel legs, a battery drum, a
  transducer dome, a slow red pinger light, the station's emblem stencilled on the drum. When it fires: a low pulse heard,
  the snow in the water shivers outward from it, the radar's rim flashes once toward the thing.

## 4. The script

Lines are what appears on the plate, one box each. Steps are numbered; "back to" names who you return to.

### I. Debt (the first sub to 200 m, about 1 h)
1. **Margaret, after the tutorial:** "So you can swim." / "The gear on your back is mine until it's paid for. Two
   thousand." / "I don't run a tab for divers. Divers don't always come back up to settle it."
   Do: hold $2,000 and come back to her. Back to Margaret: "That's the lot. Don't look pleased, it was a loan." She takes it.
2. **Margaret:** "Station 7 buys what this boat can't sell. Kade pays more than I do." / "Take the sub under two
   hundred metres. They'll notice you whether you like it or not."
   Do: the sub below 200 m. (No hand-in: it finishes where it happens, and Kade's radio call starts step 3.)
3. **Radio, Kade (heard aboard the sub at 200 m, a short plate):** "New diver on the Margaret? Come up and see me. Station 7,
   on the seamount. I'll put the kettle on." Do: go to Station 7. **Margaret, if you go back to her first:** "Be polite.
   Take his money. Don't sign anything you haven't read twice. June read things once."

### II. Bounties (to 1,000 m, about 2 h)
4. **Kade, his office:** "Victor Kade. Victor, please." / "I buy pictures of things nobody's put a name to, and I pay on
   the spot. The university never did." / "Five from under two hundred metres. Any five." Do: 5 photographs below 200 m.
   Back to Kade: "Lovely. The investors will think we're geniuses."
5. **Kade:** "The pictures are for the investors. The lab wants them breathing." / "Something alive from under five
   hundred. I'll pay what Margaret makes in a month." Do: bring one up alive from below 500 m. Back to Kade: "Look at it.
   Doesn't know where it is. Neither do most of us."
6. **Kade:** "You'll feel it before you see it. Something down there picks a diver and follows them home." / "If it picks
   you, come straight to me. I pay for that. I pay very well for that." Do: be marked and get back up. (If the thing has
   not noticed him after 3 minutes below 500 m on this step, it notices him: the step must not wait on luck.)
   Back to Kade: "There it is. You can see it in your face." / "Same time next week?" Pays the most of the chapter.
7. **Margaret (a ! over the boat):** "He paid you for being followed?" / "He paid June for that too. Three years ago." /
   "There's a wreck on the slope, eighteen hundred metres. She was working it the week she went down. If anything of hers
   is left, it's in there." Do: find what June left in the wreck (her guideline leads to the locker; tap the tin).
   Back to Margaret: "That's hers. She kept her pay in it because she trusted banks less than Kade." / "It's empty. She
   didn't spend it. Someone did."

### III. The trade (to 2,500 m, about 2 h)
8. **Margaret:** "June had a partner. Dave. He's lived at twelve hundred metres since she went." / "Show him the tin. He'll
   talk or he won't." Do: go to Dave's Haul.
9. **Dave (his plate, the first time it changes):** "Where did you get that." / "No. Not here. Not with that on the wall."
   (he looks at his radio) / "You want to talk, you bring me an anglerfish. Alive. Kade's lot take every one they see.
   I want one they didn't get." Do: catch an anglerfish alive and bring it to Dave. Back to Dave: "Good. That's one he
   won't cut open."
10. **Dave:** "She didn't drown. That's all I'll say near his radio." / "Ask the fish in the cave about June. It knows. It
    was there." Do: go to the Old One's cave.
11. **The Old One's table** (no plate; its table): apart from the rest, a diver's tag on a cut cord, and an empty space the
    size of a tin. Do: lay the tin on the table; take the tag.
12. **The tag** (shown when taken, a card): "HARROW, J. STATION 7 CONTRACT DIVER. The cord cut clean, not torn."
    Do: take it to Margaret. Back to Margaret (her longest moment, and still short): "Contract diver." / "She never told
    me she'd signed with him." / (she pins June's photograph over the table) "Three years I've been selling him fish."

### IV. The bait (to 4,000 m, about 2.5 h)
13. **Margaret:** "Go back to him. Smile. Take his money." / "I want to know what he asks you for next." Do: Station 7.
14. **Kade:** "There's a survey beacon on the plain by the whale fall. It stopped talking to us." / "Reset it and I'll
    double your rate. Take the sub. It's a long way down, and very dark." Do: reach the beacon and tap it.
15. **The beacon fires** (no plate: the pulse, the snow shivering, the radar's rim flashing). **Radio, Kade:** "There.
    It's calling again." / "No need to rush back, honestly. Hold still for me. Just a few minutes." Do: get back to the
    surface alive. (If he dies or revives: Kade on the radio, "Shame. The beacon's still there," and the step goes back to
    14. Rebirth counts as living.)
16. **Dave (a ! over his Haul):** "That's what he did to her. The beacon, the mark, all of it." / "She was bait. So are
    you. He sells what it leaves and writes off the diver." / "Come down. I'll tell you where he keeps it in writing."
    Do: Dave's Haul. (His hatch stays shut while you are marked: "Not with that thing on you. Lose it first.")
17. **Dave:** "His files are on the station's lower deck." / "He goes up every evening to talk to the money. Go then.
    Don't take anything. Just read it." Do: at Station 7 between dusk and dawn (game time), the lit window; tap it.
    **Kade's file** (a card): "ASSET: HARROW, J. LOST AT 3,400 M WITH THE BEACON. SPECIMEN NOT RECOVERED. ACTION: REQUEST
    REPLACEMENT DIVER." Under it, in pencil: the diver's own name.

### V. The cage (4,000 m and the end, about 2.5 h)
18. **Margaret (after the file):** "I'm done being careful." / "If that fish ate her, it kept her lamp. It keeps
    everything." / "Whatever it wants for it, pay." Do: the Old One's table: June's lamp, for what it asks (a real price:
    a legendary animal of its choosing, alive; the deep game's hardest single catch).
19. **The lamp** (a card when taken): "An old brass lamp, the lens cracked. Its light is weak and the wrong colour, and the
    thing will not come into it."
    **Margaret:** "It goes where you go. That's the whole trick, isn't it." / "He keeps a cage under the station and calls
    it a laboratory." / "So let it follow you. All the way to his door." Do: be marked, then lead it to Station 7 with the
    lamp lit (June's lamp replaces his own while this step runs; the thing circles at the lamp's edge and never strikes).
20. **At the station** (the moment, no plate): his light goes out; the station's lights go out one by one; the cage's
    chains run; the radar's red dot sinks off the bottom of the scope; silence; the mark is gone.
21. **Margaret:** "Station 7 went quiet an hour ago. Lights, radio, everything." / "Nobody's going down to look." /
    "June's lamp is yours. She'd want it used." Chapter card: the end. Reward: June's lamp as a unique legendary helmet
    lamp (see helmets), the depth record pearls, and Margaret's two mugs on the table from then on.

### The ending's choice (owner, after the plan)
At the station's door, marked, the thing behind him, June's lamp lit: Kade on the radio ("Come under the platform. The
cage is open... Three million. Or you can be stupid. Your choice, diver."). **Close the cage**: Kade pays $3,000,000 and
promises "work, further out"; Margaret: "He wired you three million... She'd be ashamed of you. So am I. The cage was empty
by morning." **Leave the door open**: Station 7 goes dark; Margaret gives June's lamp (a unique helmet) and **a radio
token** from its battery case, which tunes the old radio on the island to "wherever that thing came from": the way to the
second world in a future update. Either way the end points at the second world.

### Idle lines (a visit with nothing new; one line, rotating)
- Margaret: "Sell it or tank it, don't stand there dripping." / "You've been deeper than she ever went." (after 3,400 m)
  / "Kade called. I didn't answer." / "Eat something."
- Kade: "Always a pleasure." / "The kettle's always on." / "You look tired. Good tired, I hope."
- Dave: "Shut the hatch." / "Don't touch that." / "She'd have liked you. Don't let it go to your head."
- After the end, the technician: "Mr Kade isn't taking visitors."

## 5. Edge cases

- **Tutorial skipped:** the story starts at step 1 as soon as the basics are skipped (the Log jumps to it).
- **Out of order:** a place visited before its step does not count; the giver must have asked. Story objects cannot be
  sold, dropped, lost in death, or traded except where the story says.
- **Never marked in step 6 or 19:** the thing notices him after 3 minutes below 500 m while that step runs.
- **Mark removed** (Calm, Warden Heart, revive) during step 19: the lamp's step waits until he is marked again; Margaret's
  line on the Log says so.
- **Death:** no story progress is lost, except step 15 goes back to 14 (the beacon has to be reset again).
- **The beacon's depth** (3,300 m) needs the fourth sub; chapter IV's pay and the grind before it must make that sub
  affordable by then (checked against INCOME_PER_HOUR when built).
- **The file at night:** if day and night are too long a wait in real play, the window lights for 2 minutes every
  10 instead (decided by testing).
- **Two people want him at once** (a ! on the boat and on Dave): only the current step's giver shows a mark.
- **The end, then?** The board goes on as now; the station's shop stays open under its technician; the thing still hunts.

## 6. Pay and pacing
Each step pays a quarter to a full hour of income at its depth (CLAUDE.md, Prices), chapter V's last step two hours.
About 10 hours over the whole line, paced by the subs a player buys anyway (I: first sub; II: to 1,000 m; III: 2,500 m;
IV: 4,000 m). Re-measured against INCOME_PER_HOUR when built.

## 7. To build, in order
1. The talk plate for every character (Dave's, generalised), with portraits for Margaret and Kade drawn as Dave's is.
2. Givers in the world: Margaret in the cabin, Kade's window and office, the marks (!/?), radar rim ticks, chart.
3. Steps I-II, tested by a script that plays them; then III, IV, V the same way.
4. The places: June's wreck (guideline, locker, tin), the beacon, the station's cage and its going dark.
5. Chapter cards; the ending.
