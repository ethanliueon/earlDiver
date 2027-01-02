# Agreed, not built: waiting for the owner's "go"

Things the owner has decided in conversation and asked to be kept for later. Nothing here is built. When he asks
"what is left to do", this is the list. Each is built only on his go.

## Built in 8.1.0 (kept here so the list is honest)
- The level-up moment, with the owner's pearl table (an ordinary level above 10 gives 10: my suggestion, not yet confirmed).
- Experience for selling.
- Rewards: quests and depth stars already waited in the Log to be claimed; level pearls now come only in the level's
  moment. Still automatic: a legendary catch's 100 pearls, shown beside the catch (an earlier decision of the owner's).

## Origins (the main quest): built in 8.2.0, these parts still to do
- A body for June on the island (she is a "?" over her house); Ossie on his barge is only his boots.
- (The Station crew's banded helmets: done 10.2.0, without umbilicals.)
- The fights at Dave's Haul happen in front of the building's own drawing; move them out over the plain.
- Paintings for Ossie and the crab (they talk on an empty plate); divers beside him with their own faces in clear helmets.
- Rooms inside the Station and the Academy.
- The crab's helmet as a legendary reward; (chart marks given by people and the map opening with the story: done 10.1.0).
- The Squid Gun 2000 is a quest item (Dave lends it and takes it back). Whether Dave sells it is decided later.
- **No side quests, ever** (owner, 10 December 2026: "there is never going to be a side quest. there will only be one
  storyline 'origins' and drowned order etc just intercepts you as you are going to quest and try to pull you away or do
  something else, if you accept you get a second marker on your map indicating you now can choose between 2 things").
  The Drowned Order, the Listeners and the others are **interceptions** inside Origins: they stop the diver on the way to
  a step; accepting puts a second mark on the chart (and the radar, and the Log), and he chooses which to follow.
  Answered (owner, 10 December 2026): going to one closes the other; a detour gives money, pearls, items and truths;
  the Drowned Order and the Listeners intercept, the Academy unsure; "it happens where it makes sense"; bounties and the
  daily Log quests stay (bounties later). The revised storyline with six interceptions is docs/ORIGINS_REVISED.docx
  (scratchpad story/make.js wrote it): waiting on his reading and his answers to its Part D before anything is built.
- The hearstone: its own slot at the top of the bag, never sold or dropped, rarity "???" in grey and black, its own typeface.
- Part 2 is "The Hunt for Kade", in the Second World: a future update.

## Bounties (owner, after 8.10.1: "we can implement that later")
- A small bounty system, never a big mechanic: a bounty names one particular animal (a legendary, or something rare)
  and an area where it is about more often than usual. Taken from the quest page, it marks that area on the chart.
  Catch it and sell it to claim the bounty (experience and pearls; the owner's first thought was 100 pearls, one a day).
- Why not a plain "catch a legendary every day": legendaries are 0.05 % of what is met, about one animal in 2,000, so
  most days it could not be done. A bounty raises the odds in its own area instead.


## The Cast skill's net in 3D: built in 9.19.0 (owner, 9 December 2026: "I was thinking more of like a 3D effect, because this is now a 2.5D game... put that into writing for later. So Fable can look at that")
- Now: render.js (g.castNet, about line 1957) draws the thrown net as a flat 2D disc of mesh laid over the screen,
  flying on a shallow arc, opening to its radius (Cast 1.1 m, Cast+ 1.5 m, Dragnet 2.2 m; abilities.js `cast`) and
  closing on whatever is in its mouth. It reads as a sticker over the water.
- Wanted: a real cast net, seen in the game's 2.5D. A cone of knotted mesh with a lead-weighted rim, thrown so it spins
  and blooms open in perspective (the near rim larger, the far rim behind the fish), sinks with its weights leading,
  then is drawn shut by its purse line round the catch, the fish seen through the mesh and struggling in it; the
  Dragnet wider, with floats, closing round a whole group.
- How (the "made in advance" rule): simulate the net once as cloth (a verlet mesh with weighted rim nodes) and bake
  the throw, the bloom, the sink and the purse as posed frame sequences (as assets/seq), drawn in front of and behind
  the caught animals by depth; the only live parts are where it lands and what it holds.

## The Voice from the Abyss: its talk and its story (owner, 2 January 2027; to be agreed)
It is in the game as a silent light over the trench's pit (js/voice.js, 10.28.0). The owner's outline, in his words:
"a text boxed interactive thing, coming towards it it might be named the voice from the abyss and you can interact
with it then talk with it"; it is lost and does not know where it is ("where am I?", "I am lost, I want to go home");
"You have been lied to, there is no second world. There are people just like you past the reef, who are trying to
save you but I have been sent here to die."; asked why: "I thought I could help you humans, but my knowledge is no
match for your ignorance." As story, perhaps at the end: somebody finds an anomaly on the radar at the bottom of the
ocean and sends him to photograph it; it says it wants to go home and answers nothing more; the pictures are shown
and they decide to kill it, sending him down with a collapse bomb (it voids a piece of the water); before he can it
says the lines above, and he may kill it or leave it; "either way nothing really happens?"

### The owner's second outline (same day), which replaces the first where they differ
Lore: "the second sea is an alien world, a more intelligent alien world that is dimensionally connected to this one,
which is yours. both are real, no one is lying both think they are telling the truth, but intelligent aliens think
they are saving humanity". The quest, just before the end of Part 1, "a quick thing" that "would introduce some doubt
in the player" and changes nothing of Part 1's ending: the Voice is an anomaly too deep to reach, so Kade's crew
give him one of their subs: "53 minutes of oxygen, rated to 4970m, and is much bigger a crew goes down with you too...
your sub doesnt have an arm, the thing cant get you... you cant leave the sub and cant catch fish its basically a
locked driven cutscene, and you also cant venture too far off course". At 4,983 m the crew send him on alone in
"their best suit, rated for 5300m": net locked, no skills or scrolls, only the lamp, no venturing off course. He
comes back up, they ask how it went ("good", or a lie), the screen fades, he is at the surface with Kade's crew:
"the radar signature is gone and good - which happens either way". Killed, it is gone; spared, "it will no longer be
as bright and try to be a tiny ball and reduces its light, and says thank you".

