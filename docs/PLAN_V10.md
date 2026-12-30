# Version 10: the plan

The brief is docs/V10_ANSWERS.md (the owner's answers of 28 December 2026). This is the order of work in sub-steps,
kept current as it goes: a step is ticked when it is built, tested and looked at whole. For each piece of art: find
references, make it, look at it in the game at both phone sizes, list what is wrong, redo, then step back and look at
the whole screen fresh before going on.

Marks: [ ] to do, [~] in hand, [x] done, [!] done but falls short (say how at the end).

## 1. The record
- [x] The owner's answers written down (docs/V10_ANSWERS.md)
- [x] CLAUDE.md: "what the game is", the red rule, words in the world, walls end by breaking or by dark, the voice
      rules, links only when asked, wakeling, the two sources; docs/ORIGINS_VOICE.md the new voice rules
- [x] docs/HISTORY.md 10.0.0

## 2. Clear fixes (the pass's bugs)
- [x] Chart heading: the desktop wording out
- [x] Banners wait while the sub page or the aquarium is open
- [x] The cabin computer's old shop website
- [x] Finn's shop: the portrait file's name; the shop's name once Finn is gone (the Station's store)
- [x] The scroll shelf's descriptions cut with "..."
- [x] The level number over the diver in the level-up
- [x] The depth figure's overlapping digits while it rolls
- [!] The ghost diver ahead of the sub (find out if real)
- [!] The grid in the water (find the cause)
- [x] Dave's Sell side pricing scrolls in cash
- [x] Kade pays $5,000,000; Margaret's way $100,000
- [!] The round halo at the lamp's head: find the cause, fix

## 3. The script (js/story.js becomes the revised script)
- [x] story_v2 becomes the only script; the old one to docs/history; ?story2 gone
- [x] Speech in ordinary letters on the talk plate (names, labels, figures keep small capitals); talkfit re-measured
- [x] Voice pass, person by person: Margaret (his corrected lines the model), Dave and the Hunters, Finn, June, Kade,
      Parker, Pryce and Ansel, Ellis, the Listener; explain before allude; "wakeling" rare; no British
- [x] The opening on the beach (lines)
- [x] "Nobody leaves", said in the first talk
- [x] June's door: retired, the family, Finn never told
- [x] Finn's death given its moment; the Second Sea named, never described
- [x] Kade wants out; "Victor" only from Parker; Parker's introduction
- [x] The blockade chain in six steps (lines)
- [x] The Hunters' reasons; the hatchetfish bait errand; the Academy's excuse; Ansel and Dave's scene
- [x] The Old One without words
- [x] The Listeners and the voice on the radio (new steps)
- [x] Branch errors (Ossie not followed; "$500?"; "I told you not to let him go alone")
- [x] tools/tests: talkfit, talkbranch green; the script's document written again (version 3)

## 4. The story's new scenes (built)
- [!] The beach: waking, Margaret sitting by him in her suit, the wreckage, the bag lesson, then the tutorial
- [!] The blockade: seven boats, the ring of crew in real gear, the view's drag, the slip, the chase, thrown back
- [x] The Listener's tent with a crewman leaving
- [x] The Old One's eye and lure acting; the chart's mark
- [x] The temple: the thing kept out, the mark fading inside
- [x] Finn at the lip (his lamp going down, the radar empty)
- [!] Fish and growth round every structure

## 5. Walls and rock
- [x] The rock builder (tools/rock): fractured solids, lit, baked; one test piece judged before use
- [!] The standard: a wall ends by breaking or by dark; the temple's edges, niches and heaps redone with it
- [x] The lamp's light stops at rock
- [!] Skill effects and the bubble respect walls
- [x] The skill's hieroglyphs: carved, lit from within, centred

## 6. The water
- [x] The surface: muted, murky in places, rays going down into the dark (a test picture first)
- [x] 150 m by day a very deep blue
- [x] Living specks in the beam; far flashes; life gathering when he stays still

## 7. The places
- [!] The Station (modelled, baked)
- [!] Dave's Haul (a salvage-built hunters' camp)
- [x] The island: palm, sand
- [!] The Margaret (boat)
- [!] The cabin
- [!] The player's subs from the owner's sheet

## 8. The layout pass
- [!] One grid, fixed pop-up sizes, shared edges and margins
- [!] The daily gift; the profile; the pearl store's tabs; the shipyard page; the aquarium
- [x] The journal's tabs; the quest note's Claim; the chart redrawn
- [x] The locker: bigger things, the rarity wash in the slot
- [ ] Words carried by things in the world (bag count, shop names, name plates)
- [!] The creator tidied

## Where the marked steps fall short ([!])
- The ghost diver: not reproduced, nothing changed. The grid in the water: the far pictures' steps are fixed, but a
  faint grid is still seen at about 36 m over the old reef. The round halo: cause not found.
- The beach: no wreckage is drawn on the sand, and Margaret sits in the diver's own body pose, not a painted figure.
- The blockade: the ring's crew share one pose; the chase was verified by its numbers and end states, less by eye.
- Fish and growth round every structure: not built as placed life. Life now gathers round a diver who stays put
  anywhere, and each baked place has its own growth; schools kept round the Station, the Haul and the wreck are to do.
- Walls: the temple's tunnel, hall, niches and heaps are rebuilt; the temple front, the doorway below the Haul, the
  cliffs and the boulders are not. Skill effects are cut by the floor, not by boulders.
- Station, Haul, Margaret: modelled and baked, but each still reads a little as a clean render; the Haul's hardware
  was modelled without photographs; the yard barge beside the Margaret is still the old flat painting.
- The cabin: five things repainted (sounder, chart, cabinet, fuse panel, jacket); the rest of its furniture is as it
  was. The player's subs: his pictures, without refit fittings, a turning propeller or a real front view.
- Layout: sizes are standard for question cards, panels and boards only; "too dark and navy" panels and bare name
  plates were not taken on; the creator had one row fixed; the sub page is still dense.
- Not started: words carried by things in the world (bag count, shop names, name plates).

## Decisions made for the owner along the way
- The beach lesson is the net alone: his tank and fins "washed up with him" (one item to put on teaches the bag; three
  would be a chore). Margaret says so in her lines.
- The shipwreck is his first death: he drowned and woke on the sand, which Margaret only explains after Ossie dies.
- The beach offers no food on screen; the line about a plate of fish was cut because nothing showed it.
- The blockade sits west of the Station at whatever depth he arrives, not at 1,500 m: nobody can reach 1,500 m at that
  point of the story without the sub, and a ring of swimmers reads best where he swims.
- The chase can be won (125 m clear) as well as lost; both end the step. Afterwards the line still starts a chase.
- On the "Kade sent me." path Kade makes June say the word (the script helper's choice, so Margaret is not the only
  one who knows it). Please confirm or strike.
- The 9.29 interceptions (I1-I5) were dropped, not built: his answers replaced them with the bait errand and the
  Listeners' voice.
- Only Parker says "Victor", but the name tab still reads "Victor Kade": a tab is a label, not speech. Easy to change.
- The Old One's scene keeps one plate, "*unintelligible*" (his word), and no hieroglyphs anywhere in the story.
- Finn's death is a lamp falling and going out, never a body or the thing itself.
- The pressure bubble pushes him off a wall only gently (visual first): a hard push fought the stick.
- Dave's Haul's hardware was modelled from memory: Wikimedia refused requests on the day. To be checked against
  photographs.
- The player's subs: which of his pictures is which tier was chosen for him (plain cylinder, grey two-window boat, the
  12, the support boat, the research vessel, the boring-head boat, the ochre cargo boat, the long-range explorer); the
  research vessel and the explorer are also Kade's. The two small round boats were left out: too short for the hull's
  holes. The yard's names ("Titanium research") no longer match some looks: rename, or re-order, at his word.
- Layout: Coins folded into the Pearls page (five tabs, not six); the daily gift's countdown sits in its greyed Claim;
  day 7 is no wider than the rest; the chart lost its own cream paper and is ink on the book's page.
- Skill effects are cut along the floor's line only; boulders standing on it do not cut them (the lamp's light does
  respect boulders).

## Seen along the way (unrelated faults against the philosophy)
Not fixed unless marked; for the owner to rule on.
- The yard barge is still flat code painting with a red hull, beside a modelled Margaret.
- The depth veil has a hard edge beside both hulls at the waterline.
- A yellow cylinder under the Б-7 sub's picture; the boat's smoke puffs are plain circles (rule 3: never a circle).
- Night windows on the Margaret are amber (the palette has no amber; bone or the kit's teal?).
- The Station's dock light is amber in render.js ([255,200,110]); the Station really stands at about 285-318 m while
  the script says 300 m (fine) and older notes say otherwise.
- The Station's tower lattice is too regular; its anemones are blobs; no silt banked at its feet; the bell and cage
  beside it are still flat paintings.
- Dave wears an orange and copper suit and the h_copper helmet: brass and orange are retired colours.
- A 'musicbox' sound plays near Dave: jolly, against his camp's new look.
- Dave's gun board is unreadable at game size; his lamps' pools on the ground are soft discs.
- The rock builder's stone reads in places as laid plates; hewn edges can look comb-toothed. The temple front, the
  doorway below the Haul, the cliffs and boulders are not yet built with it; the temple's silt tile shows seams, its
  sherds are flat, its jars blurred, lamp ledges ruled, the hall's side doorways plain rectangles, brazier stands clean.
- The loading screen's tip is a sentence spoken to the player (rule 9).
- The Margaret reads as a clean render: little wear below the waterline, a small SELL sign.
- A test shot of the surface by day showed a bright turquoise sea (given to the water work).
- The ring's ten crew tread water in the same pose.
- The round halo at the lamp's head (pass picture 11_zoom_40m_900m) could not be made to appear again in about ten
  set-ups; its cause is not found. The lens's own round spill was reshaped along the beam, which may or may not be it.
- A hard vertical seam in lamp-lit water near x 3,560-4,410 at 1,300-1,400 m; lamp-lit rock at point blank there is
  a flat pale slab with ruled joints; a ruled dark line marks the canyon's cliff edge; the anchor chain at 60 m is a
  plain dark line; a faint grid in the water at about 36 m over the old reef.
- Staying still in the deep with the lamp lit (to let life gather) also lets the thing notice him: fair, but said.
- The sub page's depth ruler has a yellow "300 m" tag; its refit row is cut by the room's foot; the buying lesson's
  banner and glove draw over the sub page when he has the cash.
- The Pets tab is a wall of identical "Unknown" cards, its second row cut by the panel.
- The item card's Compare tab overlaps the bag's slots behind it; the journal's empty right page repeats the left's
  sentence; the chart's edge fade pales the labels at its far left and right, and the seamount crosses the spine.
- The aquarium still has an empty band on its right between the lights and the catch column.
- "LEVEL" and "NEW AREA" are in spaced capitals (nothing in all capitals, 9.8).
- The sub page shows a padlock on undiscovered subs (a padlock is only for what is locked behind something).
- The aquarium (room and cabin tank): flat sand, a half-ellipse rock, straight strokes for weed. The cabin's boat
  photo, mugs, kettle, lamp, stove, extinguisher and radio are still simple shapes.
- The sea at the island's beach is a flat bright cyan band; the huts' drifted sand stays pale at night; the seabed
  near the island shows a regular dotted tile; the night signs in the sand want re-checking on the shaded sand.
- The ghost diver ahead of the sub could not be reproduced in seven tries; most likely a story companion left by the
  pass's own placing. Nothing changed.
- The fleet's cut pictures still carry a blue shadow fringe under keels (the player's copies are clean).
- Refit fittings (bottles, hoppers, the quiet shroud) no longer show on the player's sub; the name painted on a
  picture's hull is flat and reads as pasted on two boats; mid-turn the sub is a plain steel round; the HUD's sub coin
  is still the old inked Б-7; the showcase flips the sub bow-left under a comment saying bow-right.

## Decided by the owner on 30 December 2026 (after 10.0.0)
- The subs keep their names as they are; no renaming to match the new pictures.
- The name tab stays "Victor Kade".
- Only Margaret knows the word; June has no part in it; the stone is dead in any hand but a wakeling's (10.0.4).
- The blockade meets the diver wherever he reaches the line, and is a crew at work, not a ring (10.0.6). The same care
  goes to the story's other important scenes: the fleet at the old buoy (10.0.10), the ambush (10.0.11).
- The talk plate's name and replies grow out of the plate (10.0.7): "less things rectangles in the game, less things
  geometric... look part of the design and intentional". Not yet carried to the other panels: the shop's name plate,
  the item card's Compare tab, the quest note, the banner, the bag's tabs are still boxes laid on boxes.
- Work goes on step after step without checking in, unless something would break the game.
