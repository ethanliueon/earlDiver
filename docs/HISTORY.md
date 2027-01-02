# The decision log (to 7.36.0)

Every rule and decision, in the order it was made, as CLAUDE.md held them until 7.36.0. CLAUDE.md now gathers what is in
force by topic; this file keeps the reasons and the history. Where the two disagree, CLAUDE.md wins, and inside this file
a later entry replaces an earlier one.

# Hatchetfish — Deep Sea Survival (formerly Earl the Diver): how to work on this game

The game is called **Hatchetfish — Deep Sea Survival** (6.8.2). Earl stays the default diver's name; the repository
and its links keep their old name.

Read this before any change. New to the game? Start with `docs/ONBOARDING.pdf` (a picture guide: what the game is, what was accepted and rejected, how the code works, testing traps), then `docs/PLAN_7.3.md` and `docs/PLAN_7.4.md` (the economy remaster). It is the owner's design philosophy and working rules, agreed in conversation; apply it
to every request, including the small ones.

## What the game is

Being small and alone in water bigger than you, and slowly getting brave enough to go deeper. A calm loop (dive, find
animals, catch or photograph them, fill the journal, sell, buy better gear, go deeper) with the horror *under* it:
the thing in the deep is a presence that marks you, stalks, and turns the water red. Fear comes from the dark, the
depth, the air running low, and knowing something has noticed you. A collecting game in a place that does not want
you there. It is strictly a mobile game, played on phones held sideways; there is no computer version to keep working (the
last desktop build is kept on the branch `desktop-4.25.5`).

## The philosophy

1. **Made by hand, never generated.** Nothing may look AI-made, coded, app-like or clip-art. Rejected before: CSS
   gradients and plain rectangles standing in for objects, handwriting fonts, generic symbols on things (a Wi-Fi
   sign on a scroll), lines where bubbles belong, shiny "treasure" looks. Things look painted, worn, used: old matte
   paper, cloth-bound board, weathered steel, brass. If it looks like a default, it is wrong. Use the game's own
   font (Barlow Semi Condensed) only.
2. **One mood, one palette.** Olive, bronze, bone, deep water, rust. No cyan, no bright gold, nothing cheerful. Colour
   means something: rarity colour only where rarity matters (the ability button, items), every plain button one worn
   grey-brown (the sub's controls a little olive, the glow stick a faint glow). Bright things are rare and earned.
   (7.6.71, owner) Rarity colour goes on the thing itself (a coin's face, its sparks), never on a state or a label: a
   skill's running ring is the same bone for every rarity, a scene's name is plain. Ask whether the colour says anything
   the thing does not already say; if not, leave it out. Yellow and gold read the same on a phone: avoid both unless
   truly earned.
   Panels, cards and menus are olive steel (the bag's and the pause's plate), never old paper; the journal is the one
   book. Every close cross sits in a panel's top right corner.
3. **Detail is a reward.** Higher rarity = more intricate, then glow and particles at the top (legendaries give off
   sparks wherever they are shown). Detail carries information, it is never decoration for its own sake.
   Never enlarge something so it can be read more easily: small details are meant to be found by whoever looks closely,
   and a player who doesn't look need not notice them.
4. **A real game, not a web page.** Reference real mobile games: red "!" badges, joystick bottom left, an arc of
   action buttons bottom right, settings top right, tutorial spotlights that dim the rest.
   (7.6.71, owner) A symbol must mean what it says. A padlock means locked behind something (a level, a step); never put
   one on what is only empty or not bought yet (the camera's slot, an empty skill slot, the trawl chip): those show
   greyed or as a bare socket. Names too: a slot that may hold any skill is "Ability 1", not "Mythic".
   Ask "what would a real game do here?"
5. **Nothing left to guessing.** New players on a phone must always know what to do next, guided gently and in the
   world (chevrons on the water, a glint on a ladder, a callout on a bar), not by walls of text.
6. **Nothing is boxed (7.3.1, owner).** A chosen, focused or current thing shows it by itself: its own plate lit a
   little brighter, a light rising inside it, a glow in its lettering. Never a ring, outline, focus rectangle or extra
   box drawn round or over it. Make every design look intentional and artistic.
7. **Calm feedback.** Readable at a glance but quiet: nothing blinding, flickering or shouting. Presses and catches
   feel good (ripples, flicks, a net cinching). Never add breathing or any noise from Earl. Earl never speaks, with one
   exception: when Rebirth gives him back after the thing ate him, he thinks one line ("What happened? I'm still here."),
   written into the scene beside him. Add no other lines from him.
8. **Order on screen.** Things line up on one axis, spacing is even, nothing overlaps or covers anything else, no
   lopsided panels or dead space. Check at 844 x 390 and at the smallest phone, 667 x 375.
   Keep the HUD and icons as constant as makes sense: a dialogue or card fits round the HUD (money, menu column,
   depth, radar, stick and buttons stay), it never makes them vanish. Test every screen in its real place in the game
   (Dave at his door in a dive, not over the title).
   (7.6.71, owner) Line things up with the screen's edges and with their neighbours: the gaps from an arc's ends to the
   edges match, a small button is aligned to the one under it, not centred over a gap. Check the pixels before sending.
9. **The game shows; it does not talk.** Labels, cards and tables are terse names and figures, never sentences
   written as if someone were speaking ("Gold coin" beside a coin picture, not "A gold coin as well"; "Rare 9 %", not
   "What it will be:"). A picture carries what it can, a word carries the rest; no chat-like phrasing, no explaining
   the obvious. Only the world's own voices (Dave, the shop's copy, quest notes) speak in sentences.
   Nothing in the game is "she" or "her" (not the Old One, not the sub, not the boat): name the thing ("the Old One's
   shop", "the sub's cradle").
10. **Everything in 3D, the same way.** Every item (suits, nets, cameras, tanks, bags, fins) is drawn as a turned,
   lit, solid object like the suits and nets: round things seen from the side are ovals, faces are shaded, edges
   catch light. A redrawn item changes everywhere it appears (shop, locker, cards, HUD coins, the Old One's table).
11. **Simple systems, one job each.** Prefer moving something to stacking options on it (the swap is net and camera;
   traps and glow sticks are used from the bag; each skill slot its own button, its own cooldown).
12. **Fewer buttons; the world is the interface (7.6.71, owner).** Before adding a button, a chip or a badge, ask
   whether the job can live somewhere more natural. A fish is observed by tapping the fish, not an eye button; one
   action button changes with where he is (the hand in the water, Leave in the sub); a tutorial lights the thing itself
   (the door's outline, the glove on the fish), not a button for it.
13. **Inside, not outside (7.6.71, owner).** When a mark is added to an element (a running ring, a timer, a highlight),
   put it in space the element already owns (inside a button's rim), never pushing out round it: outside marks make
   it look bigger than its neighbours and collide with them. If something is cut off or overlaps, fix it by using the
   space it already has, not by moving everything else.
14. **Controls stay quiet (7.6.71, owner).** Painting is for things in the world. A control (the joystick, a cooldown,
   a ring) is plain, see-through and out of the way; a decorated control (a gold dial) breaks the mood more than a plain
   one does.
15. **Earned power is fine (7.6.71, owner).** Do not hold back strength a player has worked for (three skills at once,
   a mythic and two legendaries). The grind already gates it. Worry about clarity, not about the player being strong.

## The game's direction (after 7.9.8, owner): what the game is becoming
- **A survival collector where the sea fights back.** The calm loop (dive, catch, photograph, sell, upgrade) stays the
  heart, but the sea has teeth: health, bleeding, poison, being dragged down, territorial and light-drawn hunters,
  stingers unseen in the dark. The thing stays apart: the one horror that cannot be fought or out-tanked.
- **A real mobile RPG spine:** levels 1-50 with a rank every ten (Apprentice, Adept, Master, Legendary, Abyssal Diver),
  a visible health bar with its number, tappable status icons, a profile block with a portrait. "A real game" now
  covers systems as well as buttons. Reference: Vampire's Fall: Origins (the quest pulls you where the world will not yet
  let you go, and you choose to grind).
- **The lamp is the centre:** light shows stingers and fish but draws squid and the thing; dark hides you but you swim
  blind into tentacles. One choice ties fear, catching and survival together.

## Design philosophy (after 7.9.8, owner): how to decide
1. **Made in advance, every time (the most important rule).** If something can be baked into a PNG or a prepared
   animation, bake it: animation sheets per species (swim, turn, attack, eat, flee), scripted moments instead of live
   physics, hand-made routes in sections instead of improvised AI. It lowers lag, removes edge cases, adds detail and is
   easier to change later. Efficiency of rendering everything live is not the goal; many assets are fine, loading them
   all at once is not (load by depth or region, drop what is far behind). Code stays readable for the next Claude.
2. **Look before you draw.** Before drawing or judging any animal, object or effect, find real visual references
   (web search, downloaded photos into the scratchpad, training knowledge) and compare. If none can be found, say so
   and ask the owner for pictures. Never guess a shape from memory alone. References stay out of the game.
3. **Progress through skill and gear, never stockpiling.** No system may be beaten mainly by carrying more (air, heals).
   Stealth, reading a hunter's tell, timing skills and better gear are the way through; an under-levelled player who
   plays well can get through a zone. Healing items have cooldowns and carry limits.
4. **Real behaviour is the source of ideas.** Real animal behaviour, real physics and biology first (Humboldt squid
   dragging prey down, sperm whale clicks, the busy twilight zone, light organs in dots, red light dying first in
   water, gravity and pressure); fantasy stands on top of it.
5. **It must read on a phone.** Subtle detail is a reward, but the main thing on screen must be obvious (the
   "nearly clear" ice of 7.9.7 was realistic and invisible: wrong).
6. **The numbers must work, edge cases included.** Check that content can be reached (the second sea was not), cap
   every repeated effect (damage per attacker per second), think through what happens if a player does the odd thing
   (follows an animal forever, stays in a zone).
7. **Story in the background, gritty, not wholesome:** a villain, people who use you, short lines in characters' voices,
   paced by the grind, about 10 hours, cheap to build. Nothing paid for (the revive) carries lore.
8. **Scope discipline.** Plan big, build in steps; big ideas wait on their own branch for their own update; end things
   cleanly (a sign, a radio) rather than half-built.
9. **How the owner works:** he plans everything in advance, thinks out loud and refines. Answer first, before doing
   anything; turn ideas into concrete numbers and options, catch what breaks, push back with reasons. Plans are written
   before building.

## The game's direction (7.6, owner)

- The philosophy above is the quality bar (painted, intentional, never generated) and a description of the game as it
  is, not a limit on what it may become. Fantasy, magic, made-up animals and a 30,000 m trench are welcome.
- Pay to win is fine and wanted. Pearls are a fuel spent every day (charges, skips, the scroll shelf, coins), not a
  rare premium. Never argue against a design for being pay to win.
- Skills are the heart of the game: many families, two slots, visible effects that make progress feel earned. The plan
  is docs/PLAN_SKILLS.md.

## How to work

- **Ask before building a design change; just do clear fixes (7.6.71, owner).** "Thoughts?" or "what do you think?"
  asks for an opinion, not a go-ahead: answer with a recommendation and the trade-offs, then build once the owner agrees.
  A design built unasked (the painted joystick) tends to be thrown away. Send screenshots before pushing a visual change.
- **When the owner says something looks off, find the exact cause (7.6.71).** "The lines get cut off", "a gap above the
  fourth button": name what is wrong in a sentence, then offer the small precise fix, not a bigger redesign.
- **The 3-skill model (7.6.71).** Bag slot n is kit key `ability` / `ability2` / `ability3` for good (items.js
  `SLOT_KEYS`); slot 1 alone takes a Heart. Each slot keeps its own timers (`P.abilReadyAt`, `…2`, `…3`) and running
  state (`g.abil`, `g.abil2`, `g.abil3`); a button's action runs through abilities.js `withSlot(g, P, K, n, fn)`, which
  swaps that slot's state onto slot 1's places, so every rule written for one skill holds for all three. Effects of one
  kind take the strongest running (main.js `ACT`, `best`, `firstW`).
- **Bake static art into fixed PNGs (7.6.62, owner).** Anything that does not move is painted once into a PNG in assets/
  (tools/bake_pngs.cjs, tools/slot_wells.py, tools/seabed_*.py) and only scaled in play; never regenerate a texture per
  zoom or size (the boat's rust reshuffled while the camera settled). Random numbers only in things that really move.
- **Every part sits on something (7.6.62, owner).** On the boat and anywhere else: legs on foot brackets, rams on clevises,
  cables over sheaves; no round caps floating above a deck, no plain rectangles or rounded boxes standing in for objects.
- **The first fish's two moments (7.6.82, owner):** the one exception to "no frozen lessons". In reach of the tutorial's fish, time stops and the dark closes round the fish (`g.tutFocus`, render.js vignette at the fish). To observe: soft pulses of light from the fish, the glove only after 3 s, only the tap on the fish works; tapped, its name shows and the focus lifts. To catch: the focus again with the net button lit; the swing runs in moving time.
- **Tutorial highlights glow on the thing itself (7.6.62, owner):** a door's frame glows; never a hand that follows the player.
- **Never say "Earl" to the player (7.6.49, owner).** Text the player reads uses the diver's own name (the profile's name) or no name at all; "Earl" stays only in code and comments.

- **The game as it is (6.2) is the standard.** What is in the game now is the owner's taste made real: the suits'
  orientation and 3D, the shop's layout, the close buttons (easy to find beats quiet), the HUD. Build on it; change it
  only where asked or where it clearly fails the philosophy, and say why.
- **Think holistically, have opinions.** Do not read the philosophy word by word or play the owner's words back. Ask
  what the change does to the whole game (the economy, the gear ladder, the fear, what a player feels), push back with
  reasons, and offer your own ideas. The owner talks by voice and sometimes contradicts himself; the last thing said,
  or the clarified thing, is the intention, and a "what do you think?" invites a real answer.
- **Sizes**: legendaries are oversized trophies under the 4 m catch limit (long ones near it, round ones smaller,
  6.2.0); an animal whose species is under 4 m never spawns over it; size varies about 15 % and price about 10 %
  round the species' base; weight follows length and shape and is only a figure to read. Hand nets, the claw (2 m)
  and the trawls (2 m, 4 m) decide what can be caught purely by length. The giant jellies stay photo-only.

- **Prices and animals (7.3.0, owner; supersedes 6.4.1 and the first remaster; details and the full table in
  `docs/PLAN_7.4.md`)**: an animal pays three times as much for every 1,000 m of the middle of its usual depths below
  450 m; a legend $3.35-5 million by depth, never under five times the dearest exotic. Rarity belongs to the species.
  Of everything met anywhere: exotics (undocumented with them) 3 %, legendaries 0.05 %; below 2,000 m the deep's own
  rare animals fill the water (prawns most). A kind is met most in its band, falls away fast above it and fades gently
  below it to its deepest record. Everything else is priced as hours of income at the depth where it is wanted (income
  measured per sub): subs 1-5 hours of the one before; gear common 10 min of the first sub ... legendary 3-5 h of the
  deepest; chests with their contents; quests a quarter to a full hour; hospital at most half an hour; a photo no depth
  curve and at most $50,000; the aquarium at most $1,500 a gallery day. Re-measure and re-price if the curve changes.
- **Jackpots and the sea (7.3.6-7.3.8, owner; supersedes the legend figures above; table in `docs/PLAN_7.4.md`)**: an
  exotic (and an undocumented animal) pays about one hour, a legend about fifteen hours, of the ordinary income where it
  lives (`specimens.js ORD_INCOME`, measured, below 255 m the first sub's), so jackpots grow as steeply as the danger.
  Usual depths are fitted into this sea (nothing priced below the 5,100 m floor). The sea is never one fish deep: the
  bristlemouths thin below 1,000 m, the mid-water's rare hunters fill 1,100-2,900 m, the deep's animals fade in from
  1,400 m, and the trench's own animals make the pit the richest water. The abyssal sleeper shark (camera only) is 0.5 %
  of what is met below 3,000 m. Income is measured with `tools/econ/measure.cjs` (only what can go in the tank, legends
  out); subs keep their depths and cost 1-5 hours of the one before's income; common and uncommon gear are hand-set.
- **Traps (7.3.0, owner)**: the wire pot (5 min, 5 animals), the fish trap (30 min, 15) and the deep trap (Dave's;
  4 h, 20); up to three of each owned and three set at a time; real time, the game open or closed; a set trap belongs
  to the save (a death does not take it) and its catch waits in it; at the buoy a full trap is cashed out (sold there)
  or put in the bag; deep animals suffer the climb and the dead sell for half; emptied at depth into the sub's chamber
  they live. Priced in order of depth at half a typical haul.

- **Decided in 6.5**: the big button is only ever the net or the camera (greyed aboard); the interact button (brass
  porthole ring, a warm rim when something is in reach) does everything else: ladder, hatch, door, eye, winch. One
  gain effect everywhere, as a find comes out of a chest (cash only inside a gift; otherwise it counts up by the
  money). Item names always in their rarity's colour (7.3.0: a common one in black on the catalog's pale pages, where its grey was faint). Every item has a written card line and description (js/item_words.js), never figures in place of words: the figures (Speed 1.18, sprint 1.5, as calculated before) stay on the item's page and in the inventory. Descriptions are plain and factual, like a catalogue or a museum label: no character voices (owner, 7.3.0). Exotics and Legendaries get a longer one. No rare forms (albino, golden, giant...). Things to use are
  outlined, never bracketed. Panels appear only when drawn; nothing behind a panel is drawn at a lower rate. The game's
  sound is "ambient" on iOS (follows the silent switch, never "now playing"). Marine snow only below 120 m, eased in to full at 260 m, in small uneven specks (7.6.0).

- **Decided in 6.5.1**: the daily gift's first week is a new player's own, once (pine crate, $250, 3 advanced
  glow sticks, fish trap, station case, $1,000 (7.3.9), Siren's casket); from week 2 it repeats scaled by the hidden level
  (store.js). Siren's casket 15/80/5 (rare/exotic/legendary). No frozen lessons: the Log's steps teach in the running
  world with a quiet ring. Things to use breathe in their own shape (the sub's exact silhouette), nothing drawn round
  them. Skill names coloured by level (I uncommon .. IV legendary; flat skills exotic; powers legendary); item cards
  centre only the picture, name and rarity. Layers that scroll with the camera move by its motion, never by its
  place times the zoom. Only the catch that tipped the bag over is marked.

- **Decided in 6.5.6**: nothing important sits in a screen's very corner (the phone's rounded corners cut it off): a
  full-screen room's close cross is about 40 pt in and 14 pt down. Tutorial arrows and chevrons start at Earl (or, in a
  panel, come in from the panel's middle) and point along the line to the thing. Nothing is drawn at a lower rate behind
  any panel; paused, the still world is drawn once and held.

- **Decided in 6.5.7-6.5.9**: a missed fish flees about 5 m at 1.5x its pace, then swims on. Nothing glows in the top
  100 m but a deep animal come up. Guardian jellyfish (the sea lanterns) only in open water below 200 m, and rare; the
  hand on one writes "Guardian jellyfish / Its light keeps the deep away" beside it. The starter wetsuit is the one suit
  worse than any bought (15 m, air x1.05); fins show their real figures (1 to about 3). Rarity always names the kind of
  thing ("Rare suit", "Exotic item"); glow sticks rare, advanced exotic; traps and trawls have rarities. The revive
  offer (js/purchases.js; a stand-in store until the app's is connected): only when the haul is worth more than 15 % of cash (at least $200,
  never more than $100,000 asked), one revive a dive (the first ever an ad, every later one $0.99), never in the tutorial; back where he was with
  the haul and 30 % air, the thing draws off but the mark stays. One close cross on screen at a time.

- **Decided in 6.6**: the tutorial never draws a line, box or ring round what it shows: the thing itself glows and
  breathes in its own shape (its own outline, never a white circle or rectangle). Don't teach what any phone player
  knows (the stick). The tutorial ends with the first sub trip (one Log step in parts). The revive card is large: the
  death and its depth, a broken heart under REVIVE, every kind carried with its picture and worth, the haul's total,
  one way back (one revive a dive; the first a diver ever takes is an ad, every later one $0.99) and Give up ("The haul is lost").

- **Decided in 6.7**: a new diver is made in the creator (a name up to 12 letters, Earl if empty; man or woman, four
  face shapes, three eye depths, seven hairstyles, six skins; Skip keeps Earl). The head is a real profile (forehead,
  brow, nose, lips, chin, a jaw that turns under the ear), and the hair sits on top with volume above the skull, from
  the hairline to behind the ear (face_draw.js). Earl himself is younger: dark swept hair, a shadow of stubble.
  The first trawl, the first chamber and the first backup air tank are taught once each, on the tutorial's spotlight;
  backup air tanks are used from the bag.

- **Decided in 6.8**: the top quest slot is the tutorial, later the main quest line (Margaret's Lost Friend, planned, not
  built: Margaret is the scientist the boat is named for; the friend became the Old One, last and furthest west). The
  basics left the Log: a new diver's first board is "Take the sub below 200 m", "Bring up a live animal from below 100 m",
  "Set a trap and empty it". Rare omens from a diver's third dive: the radar ghost and a far-off low call. Sail points:
  numbered buoys (B-01 ...) above places, found by passing over them, sailed to from the chart (aboard, sub docked) with a
  short loading screen. The game is **Hatchetfish — Deep Sea Survival**. A western limit (buoy line, "Too far. Turn back.")
  waits for the main quest.

- **Decided in 6.9**: every item says Unequip; a net unequipped leaves the hands empty and greys the big button (no hand
  net put back). The journal is sorted by depth; a newly met animal carries a New tag until opened or an hour passes; its
  tank is sized to the animal (small: close beside big growth; large: a wide floor of small growth), only bare seabed
  behind a coral, fan, sponge or anemone, and the deep has its own life. The loading screen holds 3 s from when its art
  is seen; its bar is centred with a hatchetfish at the fill's front. Log rewards show the item (picture, name in its
  rarity's ink) or the money. No handwriting font anywhere. Swimmers keep 3 m from the seabed and walls. The name is a
  worn steel plate; save slots are steel locker doors. Dave's name is painted plain (never in a box).

- **Decided in 7.2.7-7.2.8**: the app icon is the game's own legendary anglerfish close up, lit only by its lure, Earl
  upright in its light (assets/app, 1024 master). The tutorial points with Earl's own glove (tut-point.png, no outline),
  its fingertip just short of the thing, from Earl's side or a panel's middle, turned to the side where it covers no other
  button or word; the chevrons on the water still mean "go there". A step about anything in the left menu opens it. An
  observed animal shows its name alone, in its rarity's colour. The creator's name is typed on the game's own keyboard.
  Effects that speed up never multiply the clock by a changing speed (it made them jump): they move by their speed each frame.

- **Decided in 7.3.9**: subs have no sinking speed of their own (they sink at their speed); speeds 1 to 2.5, the best
  2.5x the first. An exotic pays 1 hour of ordinary income at 1,000 m and above, rising to 2 hours at 4,800 m; a legend is
  always 15x an exotic at its depth. The abyssal sleeper shark is an ordinary hunter (0.5 % of what is met below 3,000 m,
  no ambush timer): a far call and a radar ghost warn before it strikes; its bite is 4 injury points, or 80 % of the hull
  in the sub. **Pearls** are the premium currency: a new diver starts with 20, shown on their own small steel plate
  under the money; a revive costs pearls (no ad, no $0.99; 7.6: 100-500 by the haul). (7.6.2) Pearls come from
  the daily gift (10 a day, 100 more at the week's end), legendary catches (100), Log quests (5-15), first-time depths
  (100 m 5 ... 5,000 m 500) and packs ($0.99 1,000, $2.99 5,000); spent in the shop's Scrolls, Coins and Pets tabs. Close to his pet, the interact button becomes the pet (Stay / Follow); the word
  is written above the pet, with no line. The action arc keeps its places. (7.4.12) An ability's cooldown can be skipped
  with pearls from its button: a flat 1 pearl for every 5 minutes left. The Lighthouse burns 90 s (7.6.0), pulses to half again
  as bright and sweeps two soft beams round him.
- **Pets (7.4.14, owner):** only from pearls (js/petshop.js), never from the catch; never items (not in the bag, the
  locker or the aquarium) and never sold. Tiers (7.6.2): exotic 400 pearls (plain), legendary 1,000 (a soft glow and motes),
  mythical 2,500, the giants (an ember glow, more particles). Two kinds in the shop (7.4.16): Pets, each shown once its species
  is caught (until then a dark outline, "Catch one to unlock"), and Exclusive, the animals no net can take (the
  photo-only legends, anything over 4 m), each unlocked by photographing one. Every pet starts at its real size. The pet slot shows a red "!" while he
  owns pets and none is out; tapped, it lists his pets. Feeding (js/petfeed.js): at the surface, once a day, one live
  animal brought up, dragged into the pet's aquarium (it eats, loops, gives off pink hearts for about 5 s); points by
  rarity (common 5, uncommon 10, rare 20, exotic 40, legendary 100); levels at 10, 50, 100, 500 points, each +20 % size,
  with the screen darkening as it grows; a star a level on its card; the size can be set back without losing the level;
  pearls top up points, 1 for 10.
- **The coconut island (7.4.17, owner):** the sea ends on the east at a sand island (world.js ISLE, isleDepth): 1.5 m
  above the water at its top, about 18 m long, one coconut palm near its far end, a 20 m pool beyond it (no fish: a
  second ocean, later). Swimming into its shallows he wades out and walks it (g.ashore), helmet and tank off as on deck;
  past the palm: "Area available in a future update". It is a wall for the sub and the boat; pets wait in the sea.
  Nothing of the sea is placed past SEA_END. The seabed is painted with assets/textures/seabed.png (tools/seabed_tex.py),
  multiplied over its colour when the floor is baked, so phones show it too.
- **No round dots for sparks (7.4.24, owner):** an ember is a thin tapered sliver of ash rising (scrolls.js ember), a
  speck of bioluminescence a tiny sharp streak; never a plain circle or soft blob. Hadal Heart gives off no embers.
- **A sub left deep (7.4.22, owner):** her crush risk runs whether he is in her or not. Empty, she can implode: he lives,
  she is lost (heard as a boom), she cannot be called, and once he is back at the surface she is in the Margaret's
  cradle again.
- **Giant and colossal squid (7.4.17, owner):** drawn from life (creatures_draw.js drawGiantSquid): deep red, mantle
  first, eight sucker-lined arms and two long club-tipped tentacles; they never hang on end or turn over.
- **Skill durations (7.6.0, owner; table in docs/PLAN_SKILLS.md):** Sprint 20 s, Sprint+ 25 s, Riptide 40 s, Maelstrom Heart 60 s; Apex 60 s, Leviathan Heart 90 s; Lighthouse 90 s, Pharos Heart 120 s; Bathysphere 60 s, Hadal Heart 90 s; Dauntless also gives air back (2/3/5/10 % a second for its first 10/15/20/30 s).
- **Mythicals are Hearts (7.4.19, owner):** Maelstrom Heart, Pharos Heart, Whalesong Heart, Leviathan Heart, Riven Heart,
  Warden Heart, Hadal Heart. Each has its own picture (scroll and coin, scrolls.js emblemTier's mythical branch), with
  a small heart at the foot of its medallion; the scroll has an ember-gilt border, carved caps and a heart-stamped seal.
- **Dauntless (7.4.19, owner):** a pressure skill, an inverted triangle that grows heavier by tier; (7.4.22) the
  diver's alone, never in the sub. While it runs the
  suit is rated deeper by its multiple and pressure's extra air cost is that many times less: Dauntless
  20 s, 30 min, x1.5; Dauntless+ 20 s, 1 h, x2, Flare+ light; Bathysphere 30 s, 1 h, x2.5, light, and past its limit air
  goes 5 times slower; Hadal Heart 45 s, 1 h, x3, past its limit 10 times slower. A force field of pressed water round
  him (render.js, g.pressFx): one twilight blue at every tier (7.4.23: never white; motes held in it, swirling), bigger and stronger by tier and by how much
  of the extra depth is used (7.4.25: its edge always slowly shifting; warping, cracking, shaking and the faster, wilder
  pressure only past 80 % of the limit, full at 100 %; 7.4.22: radius 2.2, 3.0, 3.8 and 4.6 m, closing in as the limit nears, shaking, its rim
  warping and cracking, the pressure faster and the dark outside closing in; 7.4.21: radius about 2.2 m, 3.1 m, 4.6 m, and Hadal Heart nearly the whole screen; the water
  outside darkened and squeezed, harder the more of the limit is used; the bending only in a band inside the rim, so he
  stays sharp); it bursts out and is crushed back in; Bathysphere and Hadal Heart press on the screen.
- **Mythical scrolls (7.4.15, owner):** a rarity above legendary, oxblood red with an ember glow (never the bright warning
  red). Only from three legendaries of the same scroll combined: never in chests, the Old One's table or a shop. Worth
  three legendaries. Maelstrom (Riptide), Pharos (Lighthouse), Whalesong (Fathom), Leviathan's Maw (Apex), Rift
  (Undertow), The Last Tide (Tidewarden). Every one, for the 10 s after it fires: at least Flare+ light, at least
  Sprint+ speed (the sub too), and air back (+5 % a second, up to +50 %, none lost). Usable any time; cooldowns at least
  20 minutes.
- **Decided in 7.4.0**: a net catches only what its hoop passes over in the swing (tools_draw.js netGeom); reach is a
  multiple of the hand net's (1x the hoop, 2x twice its radius), and the hand net takes 0.7 s to land. Ambush I-IV: 25 %
  a level that a fish holds still instead of darting or bolting, "Ambushed" written beside one caught that way. Observing
  (and the eye) only what is in front of Earl or the sub's nose. Orcas ram the sub (20 % of the hull) and billfish charge
  more in open water. The left menu starts folded and folds after 10 s. New tags are olive green everywhere (red is for
  warnings). The tutorial's highlight is the thing glowing in its own outline, the dark's edge feathered (no lit box);
  the sub trip keeps the interact button to the step and fences the water. The price board shows each animal's picture;
  after a sale the panel shows what was sold, stamped Sold. A fish in the bag can always be let go from its card.
  Overencumbered: a red "speed −50 %" warning, no tremor. The autopilot's arrival: the sub's rim flares, the view leans
  in and out, "Home" beside it. At the cabin door the big button and walking on into the door also take him out.
- **Big changes: plan first.** Give a plan with thoughts, questions and concerns, and wait. When asked "thoughts?",
  give a real opinion and push back where warranted; do not just agree.
- **"What are your thoughts?" at the end of a message (7.5.0, owner) means thoughts on every single point in it**, one by
  one, and a plan: build nothing until a clear go.
- **When the owner raises a problem, asks a question or says "thoughts?", reply with a proposal and wait.** Build
  only on a clear go ahead ("go ahead", "do it", "yes"). Being told to work autonomously covers the agreed plan, not
  new ideas raised later.
- **Push back** when a request, or my reading of it, does not fit the philosophy or the game; say so before building,
  and check an ambiguous request instead of guessing (e.g. "catch coral" did not mean the net should take coral).
- **Do exactly what was asked**; anything said "do not do" stays out.
- **Finish everything agreed in the same run** (6.8.4): every item discussed and not ruled out is built, tested and
  screenshot in that run. Never end with "next I will..." or leave a part for the owner to check later.
- **Art must meet the bar on the first try**: aim for old, intentional, designed. Look at it in a screenshot before
  showing it.
- **Show, don't claim.** Send screenshots along the way (phone viewport, touch).
- **Every change:** bump `js/version.js` (last number for small changes) and README line 3, run
  `python3 tools/stamp.py`, test, commit, push to `claude/fish-mobile`. Merge into `main` (a fast-forward) only when
  the owner says a version is good.
- **Every version, give both links:** the home-screen link
  https://raw.githack.com/ethanliueon/earlDiver/claude/fish-mobile/index.html and the pinned
  `https://rawcdn.githack.com/ethanliueon/earlDiver/<commit>/index.html`.
- **Tutorial checklist (phone), for any change near the tutorial or the HUD:** the spotlight's dark covers the whole
  screen, edge to edge (safe areas too), and eases in softly round the button; no bright gold anywhere (arrows, rings,
  glows are bone and quiet); the highlighted button stays readable (glow behind it, never over it); the action arc
  always has its four places (greyed, never removed); every page screen (the shop's site, the bag, the yard) answers
  real taps on a phone, inside the turned frame; messages about a thing or Earl are written beside it in the scene,
  the banner keeps quests, warnings and the tutorial's line.
- **Full screenshot pass** (when asked for one): play through the whole game by screenshots instead of by pressing
  through it. Put Earl (or the sub) at the right places with the right gear, items and money through `window.__earl`
  (as if he had played there normally), and screenshot every screen, panel, HUD state and edge case on the way: title
  and saves, deck, cabin, the shop's site, the bag, every depth band, the sub and its tank room, the station, Dave,
  the Old One, journal, quests, chart, settings, pause, the thing (marked, close, red water, jaws, death, Rebirth), low
  air, over-depth, full bag and locker, at 844 x 390 and 667 x 375. Then judge every shot against the philosophy above
  and report what can be improved, ranked, with the shots. It is a look at stills, not at animation; fix nothing
  without a go.
- **Don't break anything:** after a change, the full touch tutorial (deck to shop), new game, and title screen at both
  phone sizes must still pass. Phones load the game in a turned frame (index.html's shell); tests use `?noshell`.
- (7.6.29, owner) Nothing abrupt: every skill effect fades out (the skills' light holds its strength and fades over 1.5 s,
  g.abilOutK; Plunge's anchor over 0.8 s, g.sinkK). Dauntless's strain eases in smoothly from half its limit to the full
  limit (no 80 % switch), smoothed over time, its shakes slow (never a flicker), its pulse on an accumulated beat. The
  opening burst bends the water as a ripple of many thin rings pushed outward along a smooth wave (never a magnified pane),
  drawn over the scene so nothing behind the canvas shows. Plunge's anchor is drawn in the world pass, lit by the water.
  Coming back (Rebirth, revive) clears blood, ink and skill leftovers; the legendary wake restarts at his side after a jump.
- (7.6.30, owner) Charges grow by themselves on every scroll he owns, in real time, open or closed (abilities.js
  `growCharges`): the next one takes the cooldown times one more than it holds (1x ... 5x at most); the card says when.
  The radar is 200 m and draws out to 1,000 m (eased) while an Echo skill runs; the Echo family searches its share of it
  (Echo 40 %, Echo+ 60 %, Fathom 80 %, Whalesong 100 %): the animals about and far contacts made by the sea's own rules
  (fauna.js `echoContacts`), which become the real animal when he comes near. Plain dots: bone for Echo and Echo+, exotic
  purple and legendary amber from Fathom up. The thing's red dot is always shown. Gust 15 / 20 / 30 s. Net reach: Vigor
  2x, Vigor+ 3x, Apex 5x, Leviathan Heart 8x.
- (7.6.31, owner) The Lighthouse keeps its old beams (owner: "a light, not a beam of light"; god-ray beams were tried and
  rejected). Pharos Heart's beams and pulse run only for its first 10 s, then ease away over 1.5 s (g.beamK, g.pulseK)
  and its steady light stays to the end.
- (7.6.32, owner) Shoal's school is drawn with the world (lit by the water and his lamp); Silverstorm is six oversized
  whipnose anglers whose lures light the water; at the end every school turns away and swims off, fading (3.5 s).
  Ironskin blocks every injury, heat too (never the thing's jaws, air or pressure), and three small steel shields circle
  him on a tilted orbit, each turning on its own upright, dimmer behind him, a glint now and then. Dauntless's motes drift
  and slowly sink (never streaming sideways).
- (7.6.33, owner) The legendary wake is 26-40 marks, never a plain circle: streaks (motes), tiny fish (Magnetic), bells
  with threads (Kinship), blinking almonds (Eye of the Sea), wobbling bubble clusters (Second Wind), ember slivers and ash
  flakes (Faithless), stretched smoky flecks (Phantom). Dauntless's rings fewer and lighter (heat).
- (7.6.35, owner) The name (title_art.js, baked into assets/loading/title.png by calling `paintTitle` at 1640 x 440, t 2,
  dpr 2): pairs kerned by eye (KERN), painted bone with fine grain, small chips worn from the edges, a lit top lip and a
  darker foot; the deep getting in from the C on (its own layer, breathing slowly on the title): olive to drowned green to
  near-black teal by the S H, silt rising from the feet, rust crust and barnacles at the corners, dark threads creeping in
  from the fish's side, a few cold pricks of light; light through the surface a broken net of wavering lines (never
  rings); a tight contact shadow. The hatchetfish's light organs pale bone, its fins and teeth silver (no cyan). On the
  loading screen the subtitle sits lower, centred under the word.
- (7.6.36, owner) The name is one brightness across the word: the deep shows in hue (a 'color' blend that keeps each
  letter's light: olive to greyed drowned green, never cyan), mottling, gouged scars, mid-tone silt stains, rust,
  barnacles and threads, never by darkening. A worn scroll's card (a Heart's too) moves it to the other slot (Second slot
  / Put it on; main.js `moveslot:`), the two swapping with their own cooldowns.
- (7.6.37, owner) The painted heads' ChatGPT job is handed over: docs/HEADS_HANDOFF.pdf and tools/heads/ (templates made
  from face_draw.js's own bald head, hair 'none', on key green with corner crosses; pieces.json, 28 pieces with exact
  prompts and fix lines; check_piece.py). Helmet on in the sea; women their own four faces; no extras in batch one.
- (7.6.39, owner) The painted heads' look is the owner's ChatGPT reference (tools/heads/ref/style_reference.png): a hand-painted
  animated film still, soft shading in clean planes, a natural calm face; it sets the face's shape and the painting. Every
  prompt sends the template, then the reference; the first passed head becomes the reference after. Its suit (dark, close,
  high collar, harness) is the look for a later suit/helmet redraw.
- **(after 7.29.2, owner) Ignore saves completely.** "Saves carrying over is not really a thing ... every time I open a new
  version I'm starting fresh anyway." Write no migration, no clean-up of old save fields, no compatibility handling, and do
  not mention saves in plans; a change that breaks an old save is fine. This replaces the rule below.
- **(superseded) (7.6.28, 7.6.33, owner) Saves carry over**: a change must not wipe or break the owner's saves (economy.js `migrate` fills
  anything new from a fresh profile), and the game quietly keeps the last version's save beside each slot
  (`earl.save.slotN.prev`; economy.js `restorePrevSave`). No backup or restore buttons (7.6.34, owner: unnecessary). Superseded:
  **Never care about saves unless the owner asks (7.4.12, owner).** This is not a packaged game: the owner is the only
  player, and test saves may be wiped or changed at any time. Write no migration code, no "keep what they already
  have" handling, no compatibility for old save fields, and don't spend time on it or mention it in plans. A change
  that breaks an old save is fine; a new game is the answer.
- **Never commit keys** (the Freesound key is an environment secret). There is no developer cheat in the shipped game (the X key was removed in 5.10.10); since 6.9.0 the shop has a **Test** tab (cash, pearls, chests, abilities, any item, resets); since 7.4.26 it shows for everyone again while the game is in testing (owner): purchases.js `TEST_STORE = true`; **set it to false for the App Store build** (then only `?dev` shows it). There is no web build: the game is phone-only. Tests set money and gear through `window.__earl`.
- In code comments, say what a thing does and why, tagged with the version: `// (5.9.7) ...`. Inline comments in
  the middle of a line use `/* */`, never `//`.

### 7.4.26 notes (owner's playtest)
- Every tappable thing on screen has the same press: it sinks and brightens, a soft ring spreads from the fingertip, a short vibration (main.js `PRESSABLE`); the screens with no sound of their own (new diver, its keyboard, slots, title) also click.
- Two hands: the left half of the screen grows the stick; a finger on the right half turns the diver's lamp toward it, always in front of him (touch.js `lamp`, main.js `g.lampA/lampK`, render.js `lampAngle`). A quick tap there is still a tap on the world.
- Sales happen at the **Sell door** on the Margaret's hull by the stern (earl_draw.js), not the winch. No rubber stamps (SOLD/PAID) anywhere: a receipt ends as a till's does.
- The daily gift comes 24 h after the last claim, timed by the server's clock (store.js `serverNow`, the Date header of the game's own host) and counts down in h/min/s.
- The shop is one size on every tab; pets are one list (no Exclusive tab).
- A step that must be done before anything else (getting into the sub, the trawl lesson) darkens the screen's edges (`g.tutVig`). The trawl lesson's net stays open until its jellyfish is in.
- `tools/tests/phone.cjs` walks to the cabin door and presses the button like a player; it passes when it reaches "Get in the sub" (`reached the sub trip`) with only the three cloud 404s.
- Mid-line comments are `/* */` only: a `//` mid-line hid the line that tells the game the sub trip had started (so the sub could not be tapped).
- (7.4.27, owner) Nothing marks the chart by itself except the shops (home, Dave's, Station 7, the Old One's cave); other places are the player's to mark. Marker buoys stand only at the shops. No price board on the sell page.

### 7.5.0 notes (owner's playtest)
- The tutorial: "Your air" sits left of the O2 mark; a swing that misses for reach says only "Get closer"; sales only at
  the Sell door (chevrons lead there), then the ladder; on deck the glove points at the cabin door; the catch step points
  at the card's close cross 2 s after the card opens, then the bag's; the sub trip teaches the sprint once.
- Words in the scene ("Home", "Get closer") are text alone, no line to their owner.
- One red "!" everywhere (coins.js `drawBang`): its diameter half the tile's width, at the tile's top right; the journal's
  HTML one is sized to match. The journal tile is as bright as the others.
- A tile that cannot be used now carries a small padlock; tapped, it says why ("The sub is at the boat", "Not yet").
- Marker buoys hang on a laid mooring rope (buoy_draw.js), never a dashed line.
- The lamp (right hand) turns from straight up to just below the net's angle, never behind him.
- Phones always run lite mode (no rim light on animals, no film grain, no far kelp, a lower-resolution light map). The
  Battery saver setting adds a 30 fps cap. Image caches are all bounded; `rockAt` is binned by x.
- The painted creator heads are planned in docs/PLAN_CREATOR.md (ChatGPT edits on one template; not built).
- (7.5.2, owner; 7.6.84: 100) The locker holds 100; its grid scrolls inside the frame (heading fixed, lower edge fading while more lies
  below). A chest opened from the bag returns to the bag when its reveal closes.
- (7.5.3, owner) Sparks on legendary and mythical pictures are drawn on a small canvas inside each picture's own frame
  (legendfx.js), so they scroll with it and never trail; never one canvas over the page chasing positions.
- (7.5.4, owner) An observed animal's name fades out once the animal is off the screen (never held at the edge).
- (7.5.5, owner) Gear and chests sell from the bag anywhere in play. Rare and up, every scroll and every chest ask first
  ("Sell Gulper's Throat?" / "Legendary net", Keep / Sell, $...); a common or uncommon sells on a tap.
- (7.5.6, owner) A scroll's card always shows Combine 3 (greyed with "(1/3)" until three are owned; the worn one counts and
  the new scroll goes on in its place). Every orca ram damages the hull (no rest for the pod). At a hole in the sub's hull
  the interact button is a painted spanner (hold it to mend). Dash charges: rare 2, exotic 2, legendary 3, mythical 5,
  each used within 20 s of the last; a segment each round the skill button shows how many are left.
- (7.5.7, owner) A Blessed animal (caught under Apex) shows Blessed as its status, in legendary gold with Apex's emblem.

### 7.6.0 notes (owner)
- Skipping the tutorial marks every taught-once lesson done; the trawl lesson's jellyfish hangs again 12 m in front of the
  sub if it is left more than 20 m behind.
- iOS makes no click from a tap while another finger is down: main.js presses a button by hand on such a touchend (the
  cooldown skip and every panel work with a thumb on the stick).
- The marked eye sits beside the pearls' plate; on the radar the thing is a plain red dot (no bracket).
- Red water is the pre-4.0 blood-red glow again, over a red multiply that pulls every skill effect toward red.
- The Barreleye Lens's glass grows out of a bone neck on the housing (no face-on oval).
- "A better sub is for sale" (once ever, the first time cash covers the next sub): deck, cabin, the computer's new
  Submersibles link, All submersibles, that sub's price tag.
- Reach skills: a light in the hoop by tier and a wake of churned water along each swing (no dashed arc).
- The diver's lure is gone from the code (the Old One's lure, the deep trap's light and Lanternmesh stay).

- (7.6.1) Speed: the diver's own (fins, suit, bag) times the strongest boost running (a skill, the sprint button, the
  low-air push), never the boosts multiplied; the sub the same. Light already took the strongest.
- (7.6.2, owner) The shop's tabs: Chests, Scrolls (three scrolls, each on a 12-hour clock, rare 80 / exotic 15 /
  legendary 5 %, 250 / 750 / 2,000 pearls, pure 1.6 times; a fourth card restocks all three for 50), Pets, Coins (50 / 100
  / 300 pearls for $5,000 / $15,000 / $65,000 and a daily deal, 150 for $30,000), Pearls (packs). Scrolls sell only for
  pearls, a quarter of their shelf price. A revive costs 100-500 pearls by the haul's share of cash (shelf.js, main.js).

- (7.6.3, owner) Charges: loaded onto a scroll at the surface (aboard, the cabin, or 0 m) from its card, 1 pearl per 5 min of
  its cooldown each, up to 5 (rare, exotic) or 10 (legendary, mythical), Tidewarden and Warden Heart 1. A charge fires the
  skill at once (running, it starts over); with none, the cooldown runs free or is skipped at 3 pearls per 5 min left. The
  count shows at the skill button's foot (×8).
- (7.6.4, owner) Two scroll slots: Ability and Ability 2 in the bag (a scroll's card: Put it on / Second slot); never two of
  one family, one Heart (mythical skill) at a time. A swap chip at the skill button's upper left brings the second onto the
  button with its own cooldown; the other keeps running, and each kind of effect takes the stronger of the two.
- (7.6.5, owner) The first new families (docs/PLAN_SKILLS.md), painted in the same stencil style by tier: pure Breath /
  Breath+ / Bellows (air back at once, then a steady refill; the air bar and his outline lit blue), Gust / Gust+ /
  Splintering Gale (speed, x4.2 at legendary), Temper / Temper+ / Adamant (depth rating, x3.5), Plunge / Plunge+ /
  Drowned Anchor (an iron anchor drags him or the sub down; stick up holds against it, the chain taut, bubbles driven
  up); hybrid Lookout / Lookout+ / Eagle Eye (the view drawn out, light; Eagle Eye darkens the edges into a lid's almond).
  Pure scrolls carry "Pure" on their card and are a third as likely in chests and on the shelf.
- (7.6.6, owner) The second batch: Cast / Cast+ / Dragnet (pressed, it waits 4 s for a tap; every fish it can take within its
  throw is lit from behind along its own body; a meshed net with a lead-weighted rim flies there and takes what its mouth
  holds, up to 2 m, one by one until the bag tips over); Snatch / Snatch+ / Talon (tap 3/5/8 fish, each caught by the net's
  chance plus its bonus); Ironskin (injuries healed, 30 s no animal hurts him, never the thing's jaws; a steel sheen and
  glints on him, no ring); Calm (refused while it hunts; the mark wiped, 30 s unnoticed); Tidecall (schools of the kinds
  near gather round him, and the thing's attention rises); Nacre (60 s, a pearl a catch at 25 %); Bloodmoon (Test tab
  only: 60 s red water, the thing placed just past the radar, marking and hunting; catches Cursed, ×5, never stressed,
  Bloodmoon's emblem in oxblood on the card); Shoal, Revel (coloured shafts of light from above in time, never round
  glows), Ink (the water round him tinted, Inkstorm's trail) for the eye alone. The same line said again restarts the
  one shown, never stacks.
- (7.6.7, owner) Every skill opens with a burst (main.js `fireBurst`, render.js): never a drawn circle but a lens rolling out
  from him, the water magnified in a soft band round its front (a soft-masked blend, no edges) and the front lit unevenly
  round its way. Rare about 4 m; exotic 10 m with a second wave; legendary across the screen; a Heart first pulls the water
  in and darkens it, then bursts with the brightest light in the game and ripples across the radar. Every Heart (never
  Bloodmoon) throws the thing 200 m further off when it is on the radar and at least 100 m away, red water or not; the mark
  stays. Calm's and Tidewarden's drawn rings are gone; Echo stays as it is.
- (7.6.7, owner) Lure / Lure+ / Tidecall: 15 / 25 / 40 fish of the kinds that live at his depth (2 m or less, no hunters, no
  reef residents) come in from just past the screen's edges on every side and mill round him; exotics 5 / 7 / 10 %.
  Bloodmoon calls 40 the same way (exotics 15 %, legendaries 2 %), still summons the thing to just outside the radar, never
  pushes it, and draws no sweep (radar marks only). Revel / Revel+ / Carnival: light as a Flare+ (Carnival more), vivid
  lantern colours (the water's colour swinging in time, soft-edged coloured shafts, lantern jellies that light the water
  round them); hunters that bite keep 15 / 25 / 40 m off (never the thing). Temper: no field; heat colours on his own
  figure (copper with a straw-purple-blue band sweeping head to foot, his shading kept), laid over after the deep's dark.
- (7.6.7, owner) A scroll's card: charges inside the card under its description (Charges n / max, notches, Load and Load
  full; away from the surface the same buttons greyed under a padlock, "At the surface"); one centred action bar; a worn
  scroll's card and frame fit what they hold. The swap chip sits on the skill button's upper right rim (as the camera chip
  on the net's), sized to clear the hand button.
- (7.6.8, owner) Siphon / Siphon+ / Kraken (pure; the old Ink family is gone): pressed, it waits for a tap (the world
  slowed, the view drawn out); he (or the sub) greys and fades, the game's own Humboldt / giant / colossal squid fades in
  (1.5 times larger for the sub), jets mantle first 20 / 30 / 45 m along the tapped way (stopped short of rock), ink
  puffing behind (small smoky lobes, stretched along the jet, thinning; no outline) and a soft-sided beam lighting the water
  ahead; Kraken's eyes burn amber, with sharp living specks along its arms; then it fades back into him. Nothing bites him
  meanwhile; a hunter on his trail breaks off. Dash's trail is torn water: tapered foam slivers, small tapering curls off
  its sides (Dash+), sharp specks swirling (Undertow), a cavitation trail of bubbles; no tube, rings or round glows.
- (7.6.9, owner) The rest of the cheap effects redone: the reach skills light the hoop's own rim (slivers chasing round it),
  Apex and Leviathan Heart ring it with hooked teeth of light, the swing leaves a torn streak (no round glows); Ironskin
  turns his own figure to gunmetal with a cold sheen sweeping down (Temper's pipeline); Snatch throws a sagging weighted
  line with a lead sinker and a barbed hook that glints, the bite a puff of bubbles, Talon three hooked claws of amber
  light; Shoal is real sardines (the game's own drawing) in one ragged school wheeling round him, flashing as they turn;
  Breath draws pale slivers of water streaming in to his tank; Nacre's shimmer chases round the net's rim and a lucky
  catch lets a real pearl rise (no "+1 pearl"); Eagle Eye closes real lids (feathered dark curves with lash shadows) round
  an almond of sight. Gust keeps Sprint's water streaks while he moves.
- (7.6.10, owner) The loading screen's depth gauge is set in the game's olive steel (bezel, knurling, lip, screws and needle cap), no brass.
- (7.6.11, owner) Siphon: no beam ahead and no Lighthouse beams; the water round him is lit as by a Flare (Kraken a Flare+'s light; Carnival too: light 2 and over draws the Lighthouse's sweeping beams, so only that family reaches it). Its ink is let out by distance along the whole jet, lighter and see-through, spreading wider.
- (7.6.12, owner, from a photograph) Siphon's ink is threads and veils, never clouds: from a faint knot, four long filaments wind out (dark and thick at the root, hair-fine at the tip), curling slowly as they spread and sink, torn translucent veils between them; sepia-black at low strength, let out every 1.3 m.
- (7.6.13, owner) Siphon jets 30 / 45 / 100 m at 80 m/s (a brief kick, steady speed, a brief stop; ink capped at about 40
  puffs a jet). Never a line in a skill: Snatch is a point of light darting to the fish, small ripples blooming where it
  passed and a ripple bursting round the fish (Talon larger, amber); Cast's throw line is gone. Called fish (Lure,
  Tidecall, Bloodmoon) come as small schools of one kind, each at its own place a few metres round him (exotics and
  legendaries alone), never one ball. Shoal is one school with its own momentum that trails, overtakes and sweeps round
  him, fish facing the way it swims and flashing together as it turns. Item cards carry no outline in their rarity's
  colour and the pop-up's frame is plain olive steel (nothing is boxed); a card's plate is lit faintly from within instead.
- (7.6.14, owner rated 2/10) Shoal is a small flock: each sardine its own place and speed, keeping to the school (its own loose spot, from a bell curve, never a pattern or rows), matching its heading, keeping a body's length from its neighbours, a little restless; the school follows a point drifting round him within a few metres.
- (7.6.15, owner) Shoal protects: sardines (1 strike), mackerel (2), whipnose anglers with their lit lures (4, and their bite
  drives the hunter off for 90 s instead of 40); a hunter coming in to strike him or the sub (never the thing) takes a
  mouthful of the school instead and breaks off, the school bursting open and thinning. The school has twice the room
  round each fish. Charges loaded on a scroll show as lit bone beads along the skill button's left rim (no "×N"). The swap
  chip is the camera chip's size and the skill's ring is cut away behind it. The bursts are wide, soft and long (rare 1 s
  to mythical 2.6 s), bending the water most just past the front and on beyond it, as if the water stretched.
- (7.6.23, owner) Everything for the sub is bought at the **shipyard barge** moored off the Margaret's bow (world.js `yardX`, drawn once into a picture in barge_draw.js; F/tap there, or P beside it, opens the yard page). The cabin computer no longer sells subs. The home buoy stays.
- (7.6.23) The tank room has unseen part outlines (`.tr-zone[data-z=tank|chambers|pile|bag]`) so lessons can point at its parts. A one-time tour of the tank room runs in the first trawl lesson or the first time he comes into the sub with live animals in his bag (then: drag them into the tank).

- (7.6.26, owner) Ability and Ability 2 sit on one row at the foot of the bag's two gear columns (the pet slot moved up).
  Charges load at the surface in the sub too; Load and Fill are one width; loading keeps the card open, the new notch fills
  in with a flare, and the notches glow more the fuller the scroll (full ones shine, each at its own pace); one charge spans
  the whole bar; two compared scrolls both show their charges. With a charge loaded a use spends it and no cooldown starts
  (main.js `coolAfter`); the cooldown runs only with none left. A scroll's emblem (and a Heart's seal) is saturated by its
  charges, half at none to twice at full (scrolls.js `satPixels`). Money and pearls share one plate. "A better sub is for
  sale" shows about 10 s, once. The shipyard page scrolls only up and down. Eagle Eye draws no lids; Lookout 1.6, Lookout+
  2.1, Eagle Eye 3 times the view. The camera's look-ahead eases off toward a fifth of the view and never leaves him more
  than a quarter of it away.
  Heat (7.6.26): the opening burst's lens is worked at half resolution (a quarter of the pixels).
- (7.6.27, owner) The money and pearls plate is one L-shaped piece: the money's row full width, the pearls' row only as
  wide as its own plate was, one dark well following it. A Heart's radar ripple is bright enough to see: the scope's glass
  flashes, then three bands run out to the rim over 2.4 s.
- (7.6.28, owner) Revel's and Carnival's shafts are god rays (render.js `godRay`): each one many faint wedges fanned from a
  narrow top, thin single rays inside a broad faint body, soft sides, fading in at the top and out below, broken along
  their length by slowly drifting bands, tinted toward the water's blue; two (Revel+) or three (Carnival), wide, swaying.

- (7.9.6-7.9.7, owner) A skill coin fits only its picture (coins.js fittedAbility, scrolls.js `bare` masks); the rarity's rim
  is drawn after at the coin's size, so exotic, legendary and mythical symbols fill the coin. Breathing (heard and the
  helmet's bubbles) is capped at 1.8x its resting pace; the mush adds only a little (the ice's resistance, never speed).
  The ice of the second sea's floor is nearly clear (dark glass, a veil of mush, little scatter of the lamp), not white.
  In the mush he is held, not slowed (player.js e.ice): his push builds strain and he lurches when the ice gives, the same
  speed on average, always escapable; each limb is caught and snaps free on its own (e.limbs, earl_draw.js gear.ice);
  round him up to 34 slabs of clear ice are real bodies that jam, grind, crack and chip (icefloes.js); cracks, grinding
  and the settling pack are heard (audio.js iceCrack, iceGrind) and the air leaves his helmet in uneven bursts.
  The view's double image past a suit's limit is copied at a third of the size every other frame (render.js).
- (7.9.8, owner) The second sea's ice is seen: the floor has a glassy top edge that catches the lamp and, through it, the
  clear ice with fractures, trapped bubbles and grit (assets/textures/ice_floor.png, tools/bake_ice_floor.py); round him
  the ice floor and the slabs' edges catch a little of the lamp's spill beyond the beam (icefloes.js drawIceLit,
  drawSheen) and the floor glints where the beam falls (drawFloorGlints); the slabs drift in from 300 m above the floor,
  larger and denser toward it; near the ice floor the view sinks so the floor sits a fifth up from the screen's foot.
- (after 7.9.8, owner) The second sea becomes an alien world reached by travel: see docs/PLAN_ALIEN.md (not built).
- (after 7.9.8, owner) Plans agreed and written: docs/PLAN_HEALTH.md (health, statuses, damage, temperaments, the
  Humboldt squid, levels, healing, helmets later), docs/PLAN_BEHAVIOUR.md (fleeing, glow, density, regions, routes,
  predator and prey, animation sheets), docs/PLAN_STORY.md (Margaret's Lost Friend with Kade). Today's HUD stays; health
  shows for now as a plain bar in the middle of the screen.
- (7.9.16-7.9.18, owner) The old desktop home screen is gone. The helmet lamp is a small point at the lens with a soft spill where the beam begins (no ball of light round his head). Living light (js/biolight.js): every light a pinprick at a real organ's place, never a line, blob or circle; each kind its own prepared rhythm (lanternfish rows that flash or run nose to tail, hatchetfish faint belly points, firefly squid arm tips 1-2-3, medusae a light running round the rim when startled, seen side-on, the pyrosome's light wave, krill dark until startled); on a small fish only the organs that keep a clear gap show; startles ripple to neighbours by distance; light divides their brightness (the light on each point and the eye's adaptation, ~2.5 s both ways), skills and the sub's lights included.
- (7.9.20-7.9.23, owner) The west headland is a rock cliff (world.js cliffDepth; tools/cliff_tex.py; render.js paintCliff): 12 m above the water, the shore's zones by height; rocks at its foot are its own stone (secondary on primary). A steep face stops the diver. Flights are never a set amount (1.3-2x pace, 3-20 m); a miss alarms a whole school, never one fish out of it. Echo's far contacts appear anywhere in range, swim, and refresh with the sweep, smaller than the thing's mark. The water by depth as real seawater: green gone by about 100 m, deep blue at 100 m, nearly dark by 200 m (ambient light falls with exp(-depth/70)); the thing's darkness eases in over 60-260 m.
- (7.9.24, owner) The seabed's material changes with steepness in graded steps (tools/seabed_grades.py: sand with pebbles, sand and gravel, gravel and cobbles, packed cobbles, rock with sand in its hollows, bare rock), laid in solid world-fixed patches 2.5-9.5 m wide with ragged, leaning edges (render.js floor bake); stones are volume-shaded, matte, darker than the sand, never shiny ovals.
- (7.13.4, owner) The anglerfish plate is cut from the owner's ChatGPT painting (tools/hud_ref, tools/bake_angler_plate2.py): its
  belly runs on into the tail; its rope bars, + studs, notes and pearl are the painting's own; marked, the whole fish takes the
  red (lure, rims, eye) and the eye's pupil turns toward the thing (unmarked it wanders and glances). The glass is translucent in
  layers (flaps, tail and jaw edges thin, the middle half, a smoke behind the bars and the money row so figures read over
  bright water, rims solid), with no tint and no outline; over black it is exactly the painting. Squid packs: about one
  every 5-10 minutes in their water.
- (7.14.0, owner) **The eye adjusts to the brightest thing in view** (render.js buildLightmap: eyeDark, lampGain). In daylight
  or with a lamp lit it is set for that light; with nothing bright in view it opens over about four seconds: the faint light
  from above shows again (never more than half daylight) and living lights come up as clear bright points (still points,
  never blobs). A lamp switched on closes it in a fifth of a second with a moment's glare. In dark water a lamp and its
  scattered beam are seen at the adapted eye's strength (up to 1.8 times), and an animal in a lamp's light shows its own
  colours (no water veil: a deep red animal is red only there). Observing an animal, the view eases in on it (a fifth
  closer, most of the way to it), holds while its name shows and eases back, over 2.5 s (g.obsFx). The animals' new
  renderer is planned in docs/PLAN_FISH.md and tested on the branch claude/fish-lab (lab/index.html); not in the game yet.
- (7.15.0, owner) **The animals' new renderer, first in the tank room** (docs/PLAN_FISH.md): js/a3d_gl.js (WebGL 1: bodies as
  meshes that bend along their length in the shader, lit per pixel), js/a3d_paint.js (the painter's kit and the painted
  species: PAINTED, colour only, no outline or painted shading, a relief from the silhouette; SWIM: each kind's way of
  swimming), js/a3d.js (draws an animal into one hidden canvas, which the room's 2D picture takes; a species without a
  painter is made from its old drawing; if WebGL fails the old drawing is used). TankRoom.drawFish calls it for every
  swimming animal: it turns through the view, bends into the turn, rows or wags as its kind does. Painted so far: ocellaris
  clownfish, blue tang, yellow tang, emperor angelfish. Fine relief and glints fade as an animal gets small (they flicker
  otherwise). tools/a3d_test.html is its bench (each species at seven places in its turn beside the old drawing). To check
  anything that moves, capture a sequence of frames and look at them (owner): never report motion as unchecked.
  (7.14.1) Observing closes in more on a small animal (up to 2.2 times). A cliff's face is rock, lit as the floor is; a thin
  line seen there in a test was the face's edge with the diver put inside the rock.
- (7.16.0, owner) The new renderer also draws the aquarium's animals (gallery.js) and, for a repainted species, every still
  picture of it (creatures_draw.js fittedIcon through a3d.js's hook: journal, cards, tables). Painted now: clownfish, blue
  tang, yellow tang, emperor angelfish, Sloane's viperfish, and the legends the Viperfish and the Dragonfish (light organs
  give their own light: painted at full gloss in the relief's fourth channel). References are looked up on the web first
  (Australian Museum, WHOI, Fishes of Australia) and named in the painter's comment. Still to paint: every other animal
  (they are made from their old drawings meanwhile), the legends that are not fish-shaped (dumbo, vampire squid, isopod,
  tripod) which need bodies of their own, and the sea itself, which still draws the old way.
- (7.16.1, owner) **A legend gets more than the common animal**: noticeably stranger and more intricate, at least one feature no
  other animal has (the Viperfish: a tall sail of long uneven spines down its back and a violet cast; the Dragonfish: a
  heavy head and jaw so each fang is seen). Light organs are never a ruled row of equal dots: they follow the body's curve,
  stand in small groups with gaps, differ in size, waver off the line, shrink toward both ends and are painted only on the
  body, never out in the water (a3d_paint.js lights). Teeth are few, separate and slender, the mouth's dark between them
  (wide ones run together into a zigzag). The dragonfish's red light is behind its jaws. Also painted: bluestreak cleaner
  wrasse, copperband butterflyfish.
- (7.16.2, owner) **The full repaint, by family** (owner: every animal, batch after batch, no stopping to ask): a family's
  body and fins are drawn once from the real family's proportions and each species brings its own colours, bands, patches
  and fin edges (a3d_paint.js paintClown, paintSurgeon); a batch is checked as a sheet of its still pictures
  (tools/a3d_test.html and fittedIcon) before it goes in; a legend or an odd animal still gets its own painter. Never
  generate a species' look from its old data in bulk (that was 7.13.2, rejected). Painted: 21 of 517 (7.16.2: tomato,
  maroon and pink skunk clownfish; powder blue, Achilles and convict surgeonfish; 7.16.3, paintButterfly: threadfin,
  raccoon, longnose, banded and foureye butterflyfish, pennant coralfish). Bottom animals (crabs, octopus, sea
  cucumbers, stars...) need their own bodies and their own real behaviour (a crab walks sideways, an octopus jets off
  mantle first and inks when a swing misses): planned as their own batches after the fish.
- (7.16.4, owner) A painted animal's outline passes through its listed points (a3d_paint.js smooth): fins are listed overlapping
  the body and must be seen joined to it on the sheet; a fin standing apart from its body is a bug.
- (7.17.0, owner) **The new renderer draws the sea's animals** (render.js, the prepass before the fauna loop; a3d.js frameBegin /
  frameAdd / frameBlit): every swimming animal of 16 px or more (a repainted kind from 8 px) is drawn by WebGL into its own
  cell of one hidden canvas, all of them first, and the loop lays each cell in at its place, so the scene's order and light
  (light map, lamp, eye, veil) stay the scene's. It turns through the view (0.3-0.8 s by size), bends into the turn, swims as
  its kind does. Squid, an open jaw, variants and anything smaller keep the old drawing; `?noa3d` draws the old way to
  compare. A kind is built once when first met (one a frame, kinds not yet in view built ahead). The old 2.5D sheets
  (bodies.js, body_sprites.js, assets/bodies) are no longer reached for these animals and are to be removed.
  **Agreed next (owner):** deep-first repaint; about 120 new deep species by habitat; an ordinary version of every legend
  (no new legends; today's legends go far into fantasy and stay oversized); corals, clams, sponges and tube worms become
  uncatchable scenery baked into the seabed; the diver and the sub may move to WebGL where it makes sense.
- (7.17.1, owner) **In the water, not on it** (the new renderer looked drawn over the water): each animal takes the water's
  colour at its turning edges (uRim) and by the water lying over it (uHaze: in a tank each keeps its own distance behind the
  glass, a.dz; in the sea the depth's veil); the surface's net of light plays on backs in the top 45 m by day; a tank's
  shafts are slanted, widening wedges with thin rays inside (tankWater) and fall across the animals too (tankRays, drawn
  after them). **A repainted animal's lights are its painting's organs** (relief's glow list -> biolight.js setPainted): the
  sea's points sit where the picture has them; a point may carry its own colour. **A legend's organs burn**: never under
  half strength, closer together, and they hold against the eye's setting and a lamp.
- (7.17.2, owner: design much, render little) **Three ways to draw an animal** (a3d.js render, o.lod or by its size on
  screen): near (journal pictures, big animals: fine relief, sheen, the surface's net of light, breathing organs), middle
  (no net of light), far (under 70 px: the picture on a body of a sixth of the triangles, plain light). **Tests stage the
  diver with `window.__earl.stage(depth, { lamp })`** (main.js stageAt: deepest suit, largest tank, lessons done, open water
  found): never screenshot an under-geared diver (the game blurs, warns and kills). **62 deep species added** (ids 510-571,
  data/species_more.js: an ordinary kind for each legend that had none but the oarfish, owlfish and deep-sea smelts,
  whalefish, dreamers, lanternsharks, cusk-eels, vent and slope crabs, deep jellies and stars); they use existing bodies
  until painted. New species are made with a script from a template species' look plus overrides, never by hand-copying.
- (7.17.3, owner: deep first) Painted: the barreleyes (paintBarreleye: Pacific barreleye 511, glasshead 534, mirrorbelly 535,
  and the legend 104: a taller dome with light adrift in it, burning lenses, a lit sole, pelvic fins run out into threads)
  and the fangtooths (paintFangtooth: common 510, and the legend 101: its front lower fangs grown up through its skull and
  out of its crown as tusks, spines on its head ridges, scars, an ember-lit lateral groove). A clear part (the dome) is
  painted as glass: what is inside, a pale film, the light on its curve. Painted: 27 of 579.
- (7.17.4, owner) **A legend and its ordinary kind are different animals to look at, both ways**: a legend is never the
  ordinary one enlarged, recoloured or given one extra detail (it has its own outline), and an ordinary one is never the
  legend sized down. Nothing a legend carries may cover its own eye or look implausible (tusks through the skull: rejected).
  The Fangtooth: a hunched armoured back under a ragged sail of spines, two short horns, an undershot jaw with fangs
  splayed in front of the face, keeled plates with thorns, a torn tail, an ember-lit groove. The humpback anglerfish (513) has
  its own painting (a black globe, a steep huge mouth of needle teeth, one small bulb), so the Anglerfish stays unlike it.
  Look at a reference for every animal before painting it, and name it in the painter's comment.
- (7.17.5, owner: "use reference images"; more care; more variety of shape) **A painter starts from a downloaded photograph,
  looked at, never from memory**: the scratchpad's refs/ folder (Wikimedia Commons is allowed in this environment:
  `https://commons.wikimedia.org/wiki/Special:FilePath/<File name>` without a width; its search API rate-limits, so fetch
  slowly), or the owner's own picture. The fangtooth and the humpback anglerfish were redone that way: the fangtooth is a
  tall box of a head on an evenly tapering body (never an egg), pale strap jaw bones round a steep mouth, struts fanning
  over the gill cover, thin needle teeth, a low dorsal with free ray tips; the humpback is mostly head, its lower jaw a
  scoop thrust forward and up, glassy black lumpy skin with pore lines and throat pleats, curved amber-tipped teeth, a stiff
  rod, thin smoky fins with clear rays (relief's `gloss` sets how wet a skin shines). The Fangtooth (legend): no horns or
  tusks; its plates lie along the lateral line's own slope, the line a seam between two rows, in the hide's own browns.
  Details on one animal must agree with each other (rows, lines and fins share one slope; added parts take their colour
  from the animal). **Twelve deep body shapes are to be drawn, each from a reference** (globe with a scoop jaw; box head on
  a taper; barrel with a dome; needle with a huge head; whip with a sack mouth; hatchet blade; slim big-eyed torpedo;
  tadpole; ribbon eel; soft flabby wedge; lobed heavy body; pike with a sail), legends and oddities custom on top. Still
  breaking the legend rule: the Barreleye (104) is the ordinary one with extras.
- (7.17.6, owner) **Teeth fit the jaw**: every tooth is rooted at a place along its jaw bone or lip (a point on that curve),
  and the bone or lip is painted over the roots; a tooth afloat in the mouth's dark is a bug. **The Anglerfish (legend, 100)
  has its own painting** (paintAnglerLegend): a wedge, not the humpback's globe: plated angular brow, a hump under thick
  back-swept spines, a long undershot jaw with a cage of needle fangs outside the mouth, a long arched rod to a mid-sized
  bulb trailing three lit threads, a forked lit barbel under the chin, lines of light pores, a torn fan tail. Its light is
  pale bone green, never electric blue. A lure is a real light: it is in the painting's glow list, so it shines by itself in
  the rooms and is the animal's point of light in the sea; the humpback's bulb is larger than before, the legend's smaller
  than the old pearl.
- (7.17.7, owner) **The Anglerfish (legend, 100) is its old drawing again**: its shape and teeth exactly as they were (the app's
  icon is that animal); the repaint was turned down (paintAnglerLegend is kept unused). Only its hide is worked over
  (a3d_paint.js SKINS[100], laid by a3d.js only on the drawing's own solid dark pixels: swellings, warts, short folds, pore
  lines, fine scratches). SKINS is the way to add detail to any old drawing the owner wants kept. **Fins join the body**:
  every fin's root points lie well inside the body's outline (not on it), checked on the sheet; this fault has come back
  several times. Owner on the deep fish so far: too alike in shape; wanted: more exaggerated, more defined, more realistic
  features, each from its reference. docs: the reference list of 257 deep animals was sent as a PDF (names only).
- (after 7.17.7, owner) **Reference photos come from iNaturalist** (allowed in this environment: api.inaturalist.org and its two
  photo hosts): `GET https://api.inaturalist.org/v1/taxa?q=<scientific name>` then `/v1/taxa/<id>` and its `taxon_photos`
  (large_url); it worked first time where Wikimedia throttled. A screenshot of a web page does not get round the network's
  allowlist (the browser uses the same gate). Keep each photo's licence and author with it; references never go in the
  game. First lesson from it: the barreleye is a short, deep, dark fish whose clear dome is the whole front of its head
  (not a cap on top), with huge paddle fins: paintBarreleye is wrong and is to be redone from the photo. Clips of play are
  recorded by holding the stick's vector (`__earl.touch.vec`) and saving frames; on foot below about 200 m the test diver's
  air must be held full (a real player is in the sub there; `stage` does not yet put him in one).
- (7.17.8, owner) **The diver's lamp**: the beam leaves a wider lens (the cone's apex 1.5 m behind it), reaches 21 m and holds
  its strength over the middle of its length (cone's `hold`); the light thrown back on the diver lies along his own body as
  a soft ellipse that dies away on a long curve (a round patch showed as "a faint perfect circle": a linear radial fill has
  an edge). **Marine snow**: each flake now moves its own way (own sinking pace, some hanging, a few rising, its own lean,
  two slow meanders, one in sixteen darts and eases back, a slow set of the whole water that swings round); size 0.44 for
  now. The owner wants it redesigned (tiny, denser, smarter layers, different by depth, never all falling together):
  **being planned with him, build nothing more on the snow without a go.** **Clips for the owner**: never dither a GIF
  (dithering drew a grid of dots in the dark that he took for the game's snow); this machine draws about 10 frames a second,
  so a clip here is choppier than the game; stills are enough unless he asks. `stage` now applies the suit and air to the
  diver in the water (before, a suit put on after the dive began did nothing and he was shown crushed) and looks for open
  water 30 m to either side.
- (7.17.9, owner: planned with him, then a go) **Marine snow, redone** (render.js drawSnow): dust (a prepared 256 px tile of
  sub-pixel points laid in two far layers: density for four fills a frame), flakes (1-2 px at most, the largest about a
  small flake of the old build; most hang or sink very slowly, a few faster, a few rise; each leans its own way; whole
  patches drift together on a slow field) and drifters (rare living specks that dart and ease back, some a short turning
  thread). No near layer of large soft flakes (dropped). The diver or the sub parts the flakes near him and drags them a
  little along (stateless: they return); near the floor a moving diver stirs more. By depth: none above 120 m; 120-300 m
  sparse, mostly living; 300-1,000 m densest; 1,000-3,000 m thinner, finer, slower; below 3,000 m sparse dust and a pale
  silt just above the floor; over the vents it rises. **The diver in the dark**: with the lamp off a fifth of the light
  along his body stays (his outline can just be made out) and a marker lamp on his helmet shows as one very faint dull-red
  point below 60 m. Both are kept very faint on purpose, so living light and the light skills are never made pointless:
  do not brighten them. Not looked at: the snow below 1,300 m (the deepest suit's limit; `stage` cannot yet use the sub).
- (7.18.0-7.18.1, owner: every fish through the new renderer, each from a reference photograph; then his feedback on the first
  batch) **paintShape** (a3d_paint.js) is one painter for a body shape (fins, body, marks, lights, teeth, eye, always in that
  order); families built on it: paintTorpedo (lanternfish, bristlemouths, deep-sea smelts and owlfish, argentine,
  slickheads), paintHatchet, paintGrenadier (and the legend Grenadier), paintEel (cutthroat, snipe and sawtooth eels,
  halosaur, spiny eel, the cusk-eels, vent fish, jellynose), paintGulper (pelican eel, whiptail gulper, the legend Gulper
  Eel). Reference sheets: scratchpad refs/sheet.py (iNaturalist, twelve photographs to a sheet, looked at before painting).
  **What he rejected in the first batch, now rules:** no cartoon eye (a black disc with a white dot): `fishEye` paints a
  socket, a streaked metal iris, a large deep pupil with the lens dim inside it, a brow shadow, no white dot. No smile and no
  mouth that is a line or a cut-out: `jaws` paints two jaws a little open with the bone along each, the corner never curling
  up. Not rounded: a point marked sharp ([u, v, 1]) is a corner in an outline (smooth). No two species the same fish
  recoloured: each hatchetfish has its own outline (HATCH), a stepped, angular keel. Light organs must not read as teeth
  or as a grin: on the hatchetfish each is its own dark upright flask with a dull violet lens, never a band. Bodies are
  never one flat pale colour: uneven tarnish and mottling. Sub: the second lamp (under the bow) has its own beam in the
  water and the two beams run into one another (a soft flood between them). Painted: 67 of 579.
- (7.18.2, owner: slow down; one fish at a time, with real effort; the rushed first batch looked cartoonish and mechanical)
  **The standard for a painted fish is paintHatchetLovely** (a3d_paint.js; its photograph is in the scratchpad's refs/): its
  own outline from its own photograph with corners where the animal has them; a mouth built of its parts (both jaw bones,
  a lip, the teeth that species has, rooted on the bone); the open gap between the jaws CUT OUT of the picture
  ('destination-out': the water shows through it in the game; `jaws` does this) and never a black patch; light organs as
  they are on the animal (the hatchetfish's: tall uneven windows of grey-violet glass standing in the keel's black, a small
  point of light low in each: never sockets, bulbs, a band, or anything that reads as teeth or a grin); head bones, cheek
  plates, gill cover; a body never one flat colour. **Fins are spindly** (`rayFin`): separate fine rays, uneven and free at
  the tips, a faint clear web only: never a smooth thick filled shape; deep-sea fish look irregular and jagged. The
  renderer now keeps a part-clear picture part clear (a3d_gl.js: the picture is taken premultiplied, its alpha is the
  pixel's coverage; no cut at a half). The silver and giant hatchetfish went back to their old drawings until each is
  painted from its own photograph. Everything else from the rushed batch (paintTorpedo, paintGrenadier, paintEel,
  paintGulper families) is to be redone one fish at a time to this standard. **Sub lights (owner, twice):** a fan of light
  from the nose lamp itself joins the forward beam and the lower one (light map and haze), so no dark wedge stands between
  them at the bow; checked on the first sub. `stage(depth, { sub: true, hull: n })` picks the sub.
- (7.18.3, owner: one fish at a time until the credits run out) Painted alone, each from its own photograph, to the Lovely
  Hatchetfish's standard: the Giant Hatchetfish (449: a long blue-steel blade, square pink-violet windows, two long lower
  teeth), the Silver Hatchetfish (99: the deepest, black-barred, spoon-shaped pewter organs, a crest of free spines), the
  Pacific Barreleye (511, redone: stout and dark in large scales; the dome is the whole top and front of the head and is
  truly part-clear in the picture; green barrel eyes inside; no teeth to see, as on the animal), the Spotted Lanternfish
  (98) and the Glacier Lanternfish (450: smoke grey, mouth hanging open, broken-mirror cheek, three pale bars on the
  stalk). The glasshead (534) and the mirrorbelly (535) went back to their old drawings until painted; the legend
  Barreleye (104) still uses the wrong first painter and is to get its own shape. A long fish is painted on a 1024 x 512
  canvas (canvasKit's W, H). Several fish are painted before one version is tested and pushed.
- (7.18.4) Eleven more, each alone from its photograph (iNaturalist; contact sheets in the scratchpad's refs/): Bristlemouth
  (327), Veiled Anglemouth (525), California Headlightfish (532), Northern Smoothtongue (517), Stout Blacksmelt (516, as
  they come up: skinned, a few black scale pockets left), Goiter Blacksmelt (518), Baird's Slickhead (520), Stoplight
  Loosejaw (320: the lower jaw a bare frame painted outside the body, the water showing through it), Boa Dragonfish (528),
  Highfin Dragonfish (487), Black Swallower (106: the stomach sack is part-clear with the meal inside). A part that must
  be seen through (a dome, a sack, a jaw frame) is thinned with 'destination-out' at partial strength, then its contents
  are painted solid. Never give a scale or a speck its own random red, green and blue (it made rainbow scales): one
  random brightness for all three. The legend Swallower (2106) is still its crude old drawing: it needs its own painting.
- (7.18.5) Seventeen more, one at a time from photographs: the deep eels (Cutthroat 460, Snipe 329 with its open curved
  beak, Sawtooth 523, Bobtail Snipe 461 with arrow-feather fins, Basketwork 542, Halosaur 459, Deep-sea Spiny Eel 330),
  the cusk-eels (Rattail Cusk 489, Bony-eared Assfish 539, Faceless Cusk 540, Giant 541, Abyssal 332) and the Pink Vent
  Fish 547, and the grenadiers (Roundnose 333, Pacific 334, Giant 109, Abyssal 490). **New painters go at the END of
  a3d_paint.js**: a later PAINTED[id] replaces an earlier one, and the rushed families (paintGrenadier, paintEel,
  paintGulper) sit low in the file, so a painter written above them was silently overridden. Helpers: `fringe` (an eel's
  long fin: fine leaning rays along an edge), `ratScales` (scale rows converging on a tail's point).
- (7.18.6) Nineteen more, one at a time: Mirrorbelly 535 and Glasshead Barreleye 534 (each its own animal now), Velvet
  Whalefish 531, Red Flabby Whalefish 530 (no photograph could be fetched: from descriptions), Javelin Spookfish 533,
  Jellynose 544, Deep-sea Lizardfish 331, Highfin Lizardfish 492, Telescopefish 336, Sabertooth Fish 457, Crested
  Bigscale 485, Greater Argentine 519, Longnose Lancetfish 271, Daggertooth 456, Hammerjaw 522, Orange Roughy 74,
  Splendid Alfonsino 545, Black Scabbardfish 335, Shining Tubeshoulder 486. Contact sheets of twelve photographs:
  `python3 refs/sheet.py out.png "Genus species" ...`; `refs/mont.py` lays cached ones side by side.
- (7.18.7) Eleven anglerfish and dragonfish, one at a time from photographs: Triplewart Seadevil 323, Atlantic
  Footballfish 324 (worn bone plates with a thorn each, never shiny studs), Hairy Angler 325 (long free rays), Whipnose
  Angler 326, Bulbous Dreamer 536, Kroyer's Deep-sea Angler 538, Illuminated Netdevil 537 (its lit tree of a barbel),
  Wolftrap Angler 452, Ghostly Seadevil 453 (glass: half the picture given back to the water), Threadfin Dragonfish
  447, Snaggletooth 488. Helpers: `esca` (an angler's bulb: it goes in the glow list, so it shines in the rooms and is
  the animal's light in the sea), `fingerTail` (a deep angler's thick separate tail rays). Wet-skin highlights are
  thin and faint; thick bright strokes read as worms.
- (7.18.8) Thirteen more, one at a time: the ordinary kinds beside the legends (West Indian Ocean Coelacanth 515 with
  lobed fins on fleshy stalks, Smooth-head Blobfish 514 as it is in the water, Blob Sculpin 451, Tripod Fish 110 on its
  three stilts, Pelican Eel 512, Whiptail Gulper 524, Black Dragonfish 103), Ribbon Sawtail Fish 529, Shortnose
  Lancetfish 521, Tube-eye 328, Abyssal Snailfish 491, Dealfish 481, Smooth Oreo 337. Still on old drawings and each
  needing its own fantastical painting: the legends the Swallower 2106, the Tripod 2110, the Coelacanth 108, the
  Blobfish 107, the Oarfish 54, the Gulper Eel 105 and the Grenadier 2109 (the last two still on the rushed painters),
  and the Barreleye 104 (on the wrong first painter).
- (7.18.9) The deep sharks and chimaeras, one at a time from photographs (their old drawings were crude: flat shapes,
  cartoon eyes on the chimaeras): Velvet Belly 340, Great 550 and Blackbelly 549 Lanternsharks (each kind's own black
  flank marks; the belly's light a dust of fine points), Viper Dogfish 465, Frilled Shark 87, Goblin Shark 86 (jaws
  thrust out), Pointy-nosed Blue Chimaera 543 (sense canals as stitched seams), Knifenose Chimaera 462, Cookiecutter 90,
  False Catshark 466, Bramble Shark 468, Bluntnose Sixgill 89, Greenland Shark 85. Helpers: `sharkFin` (a shark's fin is
  solid flesh, never rays), `gillSlits`, `sharkSkin`. Still to do among the deep sharks: Pocket 463, Ninja 464, Dwarf
  548, Kitefin 341, Portuguese Dogfish 342, Prickly 343, Gulper Shark 467, Birdbeak 551, Pygmy 552, Pacific Sleeper 315.
- (7.18.10) The game's own undocumented deep fish, each built from the real animals nearest to it and from its journal
  line (named in each painter's note): Silvered Mirrorfish 498 (large quiet silver facets with hairline joints; high-
  contrast panes read as stained glass), Banded Glow Eel 499 (each band a collar of small organs), Canyon Ember-lure
  Angler 500, Glassbone Hatchetfish 501 (its keel organs dark slits of glass: pale ones read as teeth), Crowned Hagfish
  504, Brine-shore Cusk-eel 505 (salt crystals on its underside), Silt-walking Tripodfish 507, Steadylight Dragonfish
  508, Great Pale Snailfish 509. A pale fish with high gloss shows upright bands of glare: keep its gloss near 0.55-0.7
  and its relief's scale strength low. The Vent Skate 503 and the rays wait for a flat body of their own.
- (7.18.11) Three legends that were still rushed or wrong painters now have shapes of their own: the Barreleye 104 (a
  high glass bell above the back with motes of light adrift in it, burning lenses ringed with lights, pelvic ribbons),
  the Gulper Eel 105 (the pouch held open on lit ribs: a cage of light; three whips with rose lamps), the Grenadier
  2109 (a thorned bony ram, plated skull, a shining eye, a lateen sail, lamps hanging under the belly). The owner's own
  legend drawings (the Swallower 2106, the Tripod 2110, the Coelacanth 108, the Blobfish 107, the Oarfish 54, the
  Anglerfish 100) were NOT touched: he turned down a repaint of the Anglerfish before, so each waits for his word
  (a repaint, or only skin detail through SKINS).
- (7.18.12) The rest of the deep sharks, one at a time: Portuguese Dogfish 342 (an eye that shines back), Gulper Shark
  467, Birdbeak Dogfish 551, Pacific Sleeper 315, Pocket Shark 463, Ninja Lanternshark 464, Dwarf Lanternshark 548,
  Kitefin 341, Prickly Shark 343, Pygmy Shark 552 (the last five from published descriptions: no photograph could be
  fetched). The older painted fish (Common Fangtooth 510 and the Fangtooth 101, Humpback Anglerfish 513, the
  viperfish 102/2102, the Dragonfish 2103) now have their open mouths cut out to the water too (owner's rule), with a
  thin dark veil left for depth; their fins are still the older filled kind.
- (7.18.13) Smallscale Slickhead 338, Shiny Loosejaw 526 and Escolar 272 painted alone. **Every deep-sea fish and shark
  in the game now has its own painter** (about 150 since 7.18.3); nothing is left on the rushed family painters
  (paintTorpedo, paintGrenadier, paintEel, paintGulper: dead code now, to be removed). What is NOT repainted: the
  owner's own legend drawings (see 7.18.11); the rays and skates, the squids, octopuses, jellies, crabs, shrimps, worms
  and other animals that are not fish-shaped (the renderer bends a picture along a fish's body: they need bodies of
  their own, and their own behaviour); and the fish of the sunlit and twilight water above about 200 m (reef, open
  ocean, cold water: several hundred), which still draw from their old pictures through the new renderer.
- (7.18.14, owner: "some of my legendaries fall short ... don't completely redesign them, try to improve them") **A legend
  of the owner's is improved by keeping what his drawing has and painting it to the new standard** (each painter's note
  lists KEPT and IMPROVED): the Swallower 2106 (kept: the rod with its ember, the crest of spines, the round sack with
  its meal coiled in rings, the tail's threads; new: a real head and teeth, a part-clear veined sack, the meal an eel in
  a spiral whose lights still burn) and the Tripod 2110 (kept: the stilts, the two feelers, the aerials, the points of
  light; new: the body from the museum drawing, tapered jointed rays, a lamp at every tip and foot). Still his old
  drawings: the Coelacanth 108, the Blobfish 107, the Oarfish 54 (and the Anglerfish 100, which stays). The owner's
  reference PDF (240 species, 2-3 photographs each, legends on pp. 2-9) is read with `pdftoppm -f N -l N -r 70 -png`.
  **The test's way down**: the shop's Test tab has "Deep test" (300 / 700 / 1,500 / 3,000 / 4,400 m): the tutorial is
  finished, the best sub is given, he is aboard at that depth with the lamps on; `window.__earl.stage(depth, { sub })`
  does the same and now also finishes the tutorial and closes its welcome card (before, test shots were dimmed by a
  tutorial step). Shots of the water at eight depths: the scratchpad's lab/shots.cjs.
- (7.18.15, owner: "the swallower legend looks amazing"; do the other three the same way) The Coelacanth 108 (kept: deep
  blue, white marks, gold eye, lobed fins, three-part tail; new: armoured nape, a crest of spread spines, beaded plates,
  the marks pale light like stars), the Blobfish 107 (kept: the drooping nose, the down-turned mouth, the close dark
  eyes, the pink bulk, specks and soft spikes; new: jelly with a clear rim, sagging folds, vessels, lidded wet eyes,
  motes of light in the flesh; `relief`'s new `scaleK: 0` gives a skin with no scale dimples) and the Oarfish 54 (kept:
  silver ribbon, red crest, red fin, oars with paddles, dark dashes; new: a real head, wavy bars and blue spots, tufted
  crest rays with flags, an ember light in flags and paddles). Painted: 138 of 579. **Owner: when an animal is on the
  new renderer its swimming and behaviour must look right for its kind.** Known wrong today (the renderer gives every
  fish one of three motions: row, tail, eel): the oarfish swims level like an eel (it should hang head up and ripple
  its back fin), the tripod fish swims with its stilts trailing (it should stand on the floor facing the current),
  long rods, crests and oars are flat sheets that turn with the body, the flatfish are still old drawings swimming
  upright. Each needs its own motion; none is built.
- (7.18.15, a correction) The 7.18.13 claim that every deep-sea fish had a painter was wrong: eleven had been missed
  and are painted now from the owner's PDF (Black Cardinalfish 546, Brownsnout Spookfish 448, Crestfish 482, Sea Toad
  454, Pacific Hagfish 111, Pacific Viperfish 319, Scaly Dragonfish 321, Pacific Blackdragon 322, Longfin Dragonfish
  527, Pearleye 458, Pancake Batfish 455). Count what is painted with a script over the species list against PAINTED
  (the scratchpad's sp/todo.mjs), never from memory. Painted: 149 of 579; of the deep fish only the Anglerfish 100
  keeps its old drawing, on purpose. The flatfish (63-66, 306-309), the batfish and the sea toad need a body that lies
  on the floor; the batfish is painted side-on meanwhile.
- (7.19.0, owner: "build motions, then the rest of the designs") **Each kind moves as it does** (a3d_gl.js, a3d.js,
  fauna.js). Loose parts trail and ripple: the shell gives every point a looseness (0 on the solid body, rising with
  its distance from it over fins, rods, crests, oars, barbels), so they lag the body's wave, bob slowly and ripple at
  their edges instead of turning as one flat sheet (a painter may set `flut`, `rip`, `loose`). The ribbon fish (the
  Oarfish 54, dealfish 481, crestfish 482) hang head up (fauna.js UPRIGHT) and swim with the back fin (SWIM.ribbon).
  **fauna.js STAND**: animals that rest on the floor and do not cruise (tripod fish on their stilts, facing one way;
  sea toad and batfish on their fins; blobfish and flatfish lying): met already resting, their wave all but stopped
  (`still`), going only when he is nearly on them, settling again where they stop; the tank room holds them the same
  way. **A flatfish is painted from above, its eyed side, and laid down by the renderer** (`lie` in its PAINTED entry;
  SWIM.flat: the wave runs through the flat of its body); its still picture shows it nearly from above. The batfish
  is painted that way too. `wing` (a ray's wingbeat) is in the shader for the rays, not yet used. Test benches in the
  scratchpad's lab/: strip.cjs (sixteen frames of stroke and turn), diff.cjs (two moments laid over each other in red
  and cyan: what moved), floor.cjs (named animals put by the diver on the floor or in mid water).
- (7.19.1) The flatfish, each from above from its photograph: Atlantic Halibut 63 and Pacific Halibut 64 (long
  diamonds, crescent tails), Turbot 66 (round, speckled, bony knobs), Winter Flounder 306, Summer Flounder 307 (ringed
  eye-spots), Common Sole 308 (from descriptions: the lookup returned another animal), Starry Flounder 309 (fins barred
  like piano keys). `flatSkin`, `flatEyes` are their shared helpers. Painted: 157 of 579.
- (7.19.2) The cods, each its own outline and marks from its photograph: Atlantic Cod 60, Haddock 61 (the thumbprint, a
  sail of a first fin), Alaska Pollock 62, Pacific Cod 285, Saithe 286, European Hake 288 (two back fins), Ling 287 (from
  descriptions), Sablefish 73. A shallow-water fish's fins are fleshy webs on their rays (`softFin`, `codFins`), not the
  deep sea's bare spines; `codSkin`, `codHead` are the family's shared parts. What is left to paint is listed by
  `node sp/left.mjs "<category>"` in the scratchpad. Painted: 165 of 579.
- (7.19.3) The cold-water rock dwellers: Yelloweye 69, China 300, Vermilion 301 and Blue 302 Rockfish, Lingcod 68,
  Cabezon 298, Kelp Greenling 299, Atlantic Wolffish 70, Lumpsucker 289. `spinyFin` (separate spines, the web notched
  between them), `rockFins`, `rockPec` (the big fan pectoral laid over the flank), `rockHead`. Painted: 174 of 579.
- (7.19.4) The salmon and kin: Atlantic 55 (x-shaped spots), Chinook 56 (spots on both tail lobes, black gums), Sockeye
  57 (red, green head), Pink 291 (the hump, large oval blotches), Coho 292 (from descriptions), Steelhead 293, Arctic
  Char 290 (pale spots on dark, white-edged orange fins), Capelin 294. `salmonFins`, `salmonHead`, `salmonSkin`,
  `spots`. Painted: 182 of 579.
- (7.19.5) The rest of the cold water: European Seabass 296, Striped Bass 58, Black Sea Bass 297, Horse Mackerel 295
  (its line of shields), Patagonian Toothfish 75, California Sheephead 71, Garibaldi 72, Opaleye 304, Kelp Bass 303,
  Monkfish 67 (painted from above and laid down, in STAND), Plainfin Midshipman 305 (its rows of light buttons glow),
  John Dory 59, Opah 53. `bassSkin`. Marks must not be geometric: a blotch is several soft uneven patches, never a
  polygon or a checker. Every Cold Water fish is painted. Painted: 195 of 579.
- (7.19.6, owner: "the tuna needs a more accurate fin colour and shape", with NOAA's yellowfin drawing) The tunas and
  mackerels: Bluefin 39, Yellowfin 40, Skipjack 41, Albacore 261, Bigeye 262, Atlantic Mackerel 51, Wahoo 52
  (`tunaFins`, `tunaPec`, `tunaSkin`). A tuna's sickle fins are slim blades that rise, bend and sweep back to a fine
  point (never fat hooks); finlets are small sharp dark-edged triangles (never blobs); the tail a tall slender
  crescent; the yellowfin's first back fin, pectoral, pelvic and tail carry its yellow too. Check a fin's colour and
  outline against the reference, part by part, before showing it. Painted: 202 of 579.
- (7.19.7, owner on the yellowfin again: "the fins need more transparency and less neon yellow and more organic
  shape", the fins' roots circled) **A fin grows out of the body**: its root is broad and flares smoothly into the
  body's line, never a stub set on it; a fin is part-clear, dusky at the root and warmer toward the tip, its rays just
  showing; its colour is muted (olive-yellow, not neon). `tunaFins`' sickles are built that way. Also painted:
  Swordfish 42, Indo-Pacific Sailfish 43, Atlantic Blue Marlin 44, Striped Marlin 269, Black Marlin 270 (from
  descriptions), Mahi-mahi 45 (`billTail`, `crescent`, `billSkin`, `MARLIN`, `marlinParts`, `marlinFin`,
  `marlinHead`). Painted: 208 of 579. Left: 18 Open Ocean (herring, sardine, anchovy, flyingfish, sunfish, jacks,
  remora, saury, houndfish...), the Reef Fish (83), Sharks & Rays (49), Seahorses (12), and everything not fish-shaped.
- (7.20.0, owner: "can you do everything else?") **`fishPlan` / `plan(id, swim, {...})`** (a3d_paint.js): a fin-fish laid
  out from its own numbers (outline, flank colours, each fin's place and size, skin, marks, eye, jaw), so a species is
  a dozen lines read from its photograph instead of forty copied ones. Use it for ordinary fin-fish; odd animals and
  legends still get a painter of their own. Check proportions on the sheet: body depth over length must match the
  animal (the first herring and sardine came out half as deep as they are). The rest of the open ocean: Herring 48,
  Sardine 49, Anchovy 50, Flyingfish 47, Rainbow Runner 263, Amberjack 264, Pilot Fish 265, Remora 266 and Ocean
  Sunfish 46 (both from descriptions), Saury 267, Houndfish 268, and the Tarpon 38. Painted: 220 of 579.
- (7.20.1-7.20.3) Reef fish through `plan`, three sheets of twelve, each from its photograph (sheets reef1-reef3 in the
  scratchpad's refs/): damselfish (27, 28, 204, 205, 206), Royal Gramma 17, Lyretail Anthias 233, French Grunt 29,
  snappers (30, 224, 225, 226); groupers (31, 32, 33, 34, 227, 228; `grouper`), parrotfish (13, 14, 215, 216;
  `parrot`), Humphead Wrasse 15, Hogfish 214; wrasses (210-213; `wrasse`), triggerfish (20, 21, 22, 217, 218;
  `trig`), Harlequin Sweetlips 223, Squirrelfish 229, Bigeye 231. Helpers: `OVAL`, `GROUPER`, `WRASSE`, `TRIG`
  outlines; `bars`, `wash`, `blotch`, `spots`. Painted: 256 of 579. Reef fish still on old drawings: the angelfish
  and Moorish idol (4, 5, 189-193), unicornfish and sailfin tang (201, 203), boxfish, cowfish and puffers (18, 19,
  219-222), morays and eels (23-26, 240-242), barracuda and trevallies (35-37), lionfish, stonefish, scorpionfish and
  frogfish (10, 11, 12, 245-247), small gobies and blennies (9, 234-238), sweeper 230, drum 232, batfish 239,
  trumpetfish and cornetfish (243, 244). Then Sharks & Rays (49), Seahorses (12), and everything not fish-shaped.
- (7.20.4-7.20.6, owner: "these fish look good, continue") The rest of the reef through `plan` (sheets reef4-reef6 in
  the scratchpad's refs/): angelfish (5, 189-193; `angel`, `DISC`), Moorish Idol 4, Orangespine Unicornfish 201,
  Sailfin Tang 203, Orbicular Batfish 239, Great Barracuda 35, Giant and Bluefin Trevally 36, 37 (`JACK`,
  `jackScutes`); boxfish, cowfish, puffers, porcupinefish (18, 219, 220, 221, 222, 19; `puff`, `ringSpots`), morays
  and the ribbon eel (23, 24, 25, 240, 241, 242; `moray`); Red Lionfish 10, Reef Stonefish 11, Spotted and Leaf
  Scorpionfish 245, 246, Giant and Warty Frogfish 12, 247 (`frog`; all five rest on the floor: fauna.js STAND),
  Mandarinfish 9, gobies, jawfish and blennies (234-238; `small`), and from descriptions Glassy Sweeper 230, Spotted
  Drum 232, Spotted Garden Eel 26, Trumpetfish 243, Cornetfish 244. A fin's drawn-out tip is a filled tapering blade
  joined to the fin, never a loose stroked wire. **Every Reef Fish is painted** (303 of 579). Weakest, to be redone
  alone: the two frogfish (they read as plain yellow fish: no upturned mouth, no arms to see), the stonefish (a blur
  of warts), the lionfish (bars too even, the feather pectoral too small). The scratchpad's sp/todo.mjs and left.mjs
  count only `PAINTED[id] =` lines: they miss everything registered through `plan(...)`; count those too.
  Left: Sharks & Rays (49), Seahorses (12), and everything not fish-shaped (about 210).
- (7.21.0-7.21.1, owner: "keep doing everything else, don't stop every batch") **Sharks and rays, all painted.**
  `shark(id, {...})` (a3d_paint.js): a shark from its own numbers (depth, snout, each fin's place and size, tail
  lobes, hide colours and where back meets belly, gill slits, eye, mouth, marks; `whip` for a thresher's or zebra
  shark's long tail; the post hook is handed each fin tip's place for tip marks, drawn 'source-atop' so they stay on
  the fin). 35 sharks: the mackerel sharks, requiem sharks (`REQ`), threshers, whale, hammerhead, nurse, basking,
  megamouth, zebra, epaulette, dogfish, sevengill, leopard, the Abyssal Sleeper 188, the ratfish 97; from above and
  laid down: Tasselled Wobbegong 252, Smalltooth Sawfish 96, Bowmouth Guitarfish 258. `ray(id, {...})`: a ray painted
  from above (half its outline, mirrored), laid down, its wings beating (`wing`): mantas and devil ray (91, 257, 278),
  eagle and bat rays (92, 318), stingrays (93, 94, 260, 279), electric rays (95, 259; `torpedo`), skates (310, 311,
  553, 503; `skate`). Count what is left with the scratchpad's sp/left2.mjs (it also counts the helper calls).
  Not looked at in the sea: the rays' wingbeat and how the laid-down sharks sit on the floor.
- (7.22.0-7.22.2) **Animals that are not fish-shaped get bodies of their own** (a3d_paint.js): each is painted as itself
  and moves nearly rigid ('box') with its own extra motion. `tubePoly` (a body along a centre line), `seahorse` (upright;
  112-114, 441-443), `seadragon` (115, 116), `pipefish` (117, 446), Razorfish 445, Ornate Ghost Pipefish 444; `cet`
  (dolphins 185, 186, 280, 281, Orca 187, Sperm Whale 184: flukes edge-on, blowhole, no gills), `turtle` (183,
  282-284); `jelly` (the bell part-clear and pulsing: PAINTED's `bell: [how far, how fast]` -> shader uBell; arms and
  tentacles are loose parts), `comb` (comb rows in running colour: the one place colour runs, faint), `chain`
  (siphonophores, pyrosome), Man o' War 174, By-the-wind Sailor 413, Blue Button 414, Giant Salp 411, Venus' Girdle
  410, Giant Phantom Jelly 476, Upside-down Jellyfish 398. **A bug fixed (7.22.2):** a3d_gl.js R.set dropped two-number
  settings, so the fins' ripple (uRip, 7.19.0) never ran over time; it does now (checked with diff.cjs on a
  lanternfish: fin tips move a little, the body as before). The owner once preferred his own sperm whale drawing over a
  generated 2.5D body (7.13.3): the Sperm Whale's new painting is to be shown to him against the old one.
- (7.22.4, owner, with a photograph: "it actually looks like this") The Giant Phantom Jelly 476: a hat: a rounded crown of
  milky half-clear pink with a red glow inside, a wide thick brim that flares and rolls under (cream-pink edge, deep
  red finely frilled underside), four broad heavy wine-red arms like wet curtains with paler rolled edges that taper to
  points, one long thin pale ribbon. A jelly painted from a generic dome was wrong: a deep-sea jelly with a known
  look is painted from its photograph like any fish. The other generic `jelly(...)` ones are to be checked the same way.
- (7.23.0, owner: "the other jellies are fine, continue") The crabs, lobsters and shrimps (a3d_paint.js; reference sheet cr1):
  `leg` (a jointed tapered limb), `claw`; `crab(id, {...})` (seen from the front: shell, stalked eyes, four legs a side,
  claws; `spiny`), 154-158, 163, 361-364, 554-556, the game's own Nodule-armoured Crab 502, Halloween Hermit Crab 365
  (in its shell), Giant Sea Spider 440; `lobster(id, {...})` (from the side: head shield, feelers, ringed tail, tail fan,
  swimmerets, legs, claws), 152, 153, 359, 360, 557, 558; `shrimp` (160, 367-370, 477, 479, 496, 497, 559, the amphipod
  493), `krill` (161, 371), `mantis` (159, 366), `isopod` (162 and the legend 2162: keeled, studded, scarred). A part
  drawn near the picture's edge is checked for being cut off (the lobsters' claws were).
- (7.23.1, owner: "the lobsters look a bit too flat"; the hermit crab "better off facing the viewer") A lobster or shrimp is
  never a plain sausage: the head shield is deeper than the tail and steps down to it, each tail ring's side plate hangs to
  a point, and both claws reach out in front of the head as solid parts (`relief`'s `also`: extra polygons domed like the
  body; anything outside the body is otherwise a thin sheet). The Halloween Hermit Crab 365 faces the viewer: the shell
  behind, its dark mouth toward us, eyes on stalks, both claws in front, banded legs spread to each side. Octopuses
  (`octo`, `arm`, `curl`, `cephEye`: 142-145, 344-348, 473, 561), the finned octopuses (`dumbo`: 146, 349, 474, 562, the
  Dumbo 2146) and the vampire squids (150, the legend 2150). Cuttlefish and the small squids are next.
- (7.23.2) Painted: the small squids and cuttlefish (`squidlet`, `cuttle`: 151, 351-358, 469-472, 560, 506, 147), sea stars
  (`star`, `onArms`, `knob`: 164-166, 372-376, 568, 569), Basket Star 168, Feather Star 377, Sea Lily 483 (`twig`, `plume`),
  urchins (`urchin`: 167, 378-381, 570), sea cucumbers (`cuke`: 169, 170, 382-384, 571; plain, their feet and warts still
  to be seen to). An octopus is painted arms-left and mirrored, so it jets mantle first. Left: shells and snails, worms.
- (7.24.0, owner's playtest clips; planned with him, then a go) **The lamp.** No light is drawn round the diver (the ellipse
  of 7.17.8 lit the water and read as a halo): his own figure is drawn once more on a small canvas and laid over the scene
  after the dark (render.js selfDraw: 0.6 with the lamp on, 0.12 off, strongest at his head, only in dark water). **A lamp's
  beam is seen by how dark the water is** (render.js beamDay): in daylight (and the game's bright moonlight) it adds almost
  nothing, in the dark it is at full strength and its haze a third stronger; before, it was the other way round.
  **Every swimmer is held on a slant** (a3d.js M.slant [yaw, roll]: head a little toward us, back tipped our way; most for
  a long body, little for a deep disc, none for what is painted facing us or from above; PAINTED's `slant` overrides).
  **Dolphins and whales** (`cet`): the tail beats up and down (PAINTED `vert` -> shader uVert) and the flukes and flippers
  are real level sheets (PAINTED `planes`), seen because the animal is tipped; never painted edge on.
  **Living light is dark most of the time** (biolight.js kind 'organic' for every painted animal; shader uGlow): a third of
  the organs a bare ember, and now and then a flash that dies slowly, a run nose to tail, a few seconds of single organs
  winking, or one stretch glowing softly; a lure pulses unevenly and goes dark under a lamp. A legend does these more often,
  two at once: it is never simply brighter (the half-strength floor of 7.17.1 is gone: it read as LEDs). **All living light
  is blue pinpricks** (owner): small points with gaps, never a bar, a blob or a trail; only a large truly red organ (the
  dragonfish's cheek lamp) keeps its colour. `?fps` also shows where a frame's time goes (logic, drawing, the WebGL animals,
  their copies into the picture); the renderer rebuilds itself after iOS takes the GPU away (webglcontextrestored).
  The Bigfin Squid 351 hangs upright just over the floor (fauna.js), its arms out to their elbows and straight down.
  Test benches: the scratchpad's lab/bio.cjs (named animals held by the diver at a depth, eight frames over time),
  lampshots.cjs. **Not done yet:** measuring on the phone (the owner reads the `?fps` line at a reef and at 800 m), then the
  biggest lag item; baking every painting to files; flashes drawing hunters; shells, snails and worms.
- (7.24.1, owner: "continue with the asset designs") Shells, snails and sea slugs (reference sheet shell1; `pic`, `grain`, `ell`,
  `wedge`, `oyster`, `scallop`, `coil`, `slug`, `gills`: 134-141, 385-397, 478, 480) and worms, sea squirts and the odd ones
  (`featherFan`, `wormTube`, `twig`: 179-182, 433-439, 495). **Check a new helper's name against the file first** (`grep -c
  "const name\b"`): a name declared twice stops the whole painter file from loading, and every sheet then hangs.
  **A skin's gloss is capped at 0.86** (relief): 0.9 and over is the mark of a light organ, so a glassy animal lit up in
  blue blocks. Painted: 536 of 579 by the scratchpad's sp/left2.mjs. What is left is on purpose: corals, anemones, sponges,
  kelp and plants (to become baked scenery), the three hunting squids (live-drawn for their arms), the Anglerfish 100.
  Weak ones to redo alone: Queen Conch and Triton's Trumpet (the mouth is a plain oval, no flared lip), Giant Larvacean
  (its house hardly shows), Lettuce Sea Slug, the sea cucumbers' feet and warts.
- (7.24.2, owner on the shells and worms: "things like the nautilus are not connected to their shells, parts are floating ...
  you've gone down in your level of attention and detail") **Every part is rooted in the part it grows from**: its root points
  lie well inside that part's outline (arms inside the head, the head deep inside the shell's outline, a lip inside the last
  whorl, bristles just inside the body's edge at that place along it, a crown on a stalk that comes out of its tube), and
  this is looked for on the sheet, part by part, before anything is shown. The cause was painting a whole group from a few
  shared templates and glancing at the sheet. **For animals that are not plain fish, paint one at a time from its photograph
  again** (as 7.18.2), templates only for what a family truly shares. Redone: the Chambered Nautilus 141 (hood, eye and arms
  in the shell's mouth), Queen Conch and Triton's Trumpet (a flared lip joined to the whorl), Christmas Tree Worm (stalks),
  Bearded Fireworm, Bobbit Worm's jaws, the Giant Larvacean's house.
- (7.25.0, owner: "all of them are kind of undulating"; planned with him, then a go) **An animal that is not a fish does not
  swim with a fish's wave** (a3d_gl.js uMot, uSplit, uCen; PAINTED's `mot: [kind, how far, how fast]`, `split` (the line
  beyond which its arms, web or legs lie), `cen` (its body's middle, and how far it rocks)). With `mot` the fish wave is off
  entirely and the animal never turns through the view like a card: changing its way it mirrors, with a short squeeze.
  1 a jet (`octo`, `squidlet`, `cuttle`, the nautilus): the mantle squeezes fast and fills slowly; on the squeeze the arms
  are drawn together behind it and it surges, on the glide they spread and sway; a nautilus rocks with each pulse (it jets
  from its funnel: its arms only trail). 2 walking (`crab`, `lobster`, `shrimp`, `isopod`, hermit crab): rigid, each leg
  lifts and reaches in its turn. 3 creeping (`star`, `urchin`, `cuke`, `pic`, jellies' bodies, bigfin squid): only soft
  loose parts sway. 4 an umbrella (`dumbo`, vampire squid): the web opens and closes in slow strokes, the ear fins beat.
  The Bearded Fireworm keeps a crawling wave (`mot: null`). Benches in the scratchpad's lab/: zoom.cjs (up to four animals,
  eight moments each, large), anim.cjs (sixteen animals, 5 s of frames; ffmpeg makes the mp4: never a GIF).
  **Not built yet:** the surge is only drawn (the game still moves the animal at a steady pace); an octopus crawling on the
  floor on its arms; a lobster's tail flip when it flees; a tube worm's plume snapping in when he is close; legs are
  moved by where they are along the body, not as real jointed limbs.
- (7.25.1, owner: "literally make an animation sequence for almost every animal, especially squids and octopuses ... an
  image will never work"; then his own idea: each baked frame its own animal, the game alternating between them) **Agreed
  direction: posed frame sequences.** An animal with arms or legs is painted in real poses (the painter takes a pose), the
  frames shown one after another; a frame may go through the renderer like any animal (so it keeps the lamp's live light)
  or be shown plain. Fish, sharks, rays and dolphins stay on the shader (a fish is a body with a wave through it). In the
  game the frames of one animal are to share one sheet (so it counts as one animal in memory), baked to files and loaded by
  depth; sequences: swim 12-14, rest 6-8, startle 6-7, a crawl for floor walkers. **The pilot is the Common Octopus**
  (`octo`'s paint(pose): g arms spread .. streamed together, sq the mantle's squeeze, flare, t): bench lab/pilot.cjs shows
  today's bent picture, the posed frames plain, and the posed frames lit by the renderer. Nothing of this is in the game
  yet: it waits for the owner's word on the pilot (and plain or lit), then squids, then the rest one animal at a time.
- (7.26.0, owner on the pilot: "yes it's good ... lit for big animals, plain for smaller ones") **Posed sequences are in the
  game for the octopuses** (`octo`: 142-145, 344-348, 473, 561; PAINTED's `seq: { name: { fps, poses, once } }`, here
  OCTO_SEQ: swim 10, rest 5, startle 6 played once). a3d.js: `seqPoses`, `seqPut`, `seqStep`, `seqFrame`: every pose is
  painted into its own cell of ONE shared sheet (2048 wide, sides powers of two: WebGL 1 draws any other size black once it
  is scaled down) with a body of its own, so in memory it is one animal; a frame goes through the renderer like any
  animal (the lamp's live light). The vertex shader's uUVr picks the cell. render.js chooses the sequence (fleeing:
  startle, then swim; moving: swim; else rest). An arm is never in step with its neighbours (each a little before or
  after, its tip later still). Benches in the scratchpad's lab/: seqz.cjs (one animal's sequences, ten moments each),
  seqclip.cjs (the clip), pilot.cjs. **Not done:** the poses are painted in the browser when the animal is first met
  (one every sixth frame: about 0.3 s each on this machine, so a new octopus kind stutters for a few seconds): they
  must be baked to files and loaded by depth; the swim loop runs on the clock, not on the animal's real pace; no floor
  crawl; plain (unlit) frames for small animals are not built; squids, cuttlefish, nautilus, dumbos, crabs and the rest
  still move by the shader of 7.25.0.
- (7.26.1, owner: "ok sure continue") **Posed sequences are baked to files** (tools/bake_seq.cjs, the game served on
  localhost:8765; run it after any change to a posed painter, and commit assets/seq): `<id>_a.webp` the poses' pictures on
  one sheet, `<id>_n.webp` their relief, `<id>_z.png` their heights and coverage at a quarter size, `index.json`. a3d.js
  (`baked`, `bakedArt`) loads an animal's three files the first time it is met; until they come it is drawn from its
  still picture; then it is built from the sheet, with nothing painted in the browser (`?nobake` paints in the browser
  as before, for testing a painter). A frame's cell is 384 px wide for an animal of half a metre or more, 256 below
  (`seqCell`). 26 animals, 7 MB. **Squids and cuttlefish have sequences** (`squidlet`'s paint(pose): g, sq, flare, fin,
  t; SQUID_SEQ swim 8, hover 6, startle 5; CUTTLE_SEQ: the skirt's wave does the swimming); the Bigfin Squid keeps its own
  painter. **The swim keeps time with the animal's real pace** (render.js seqT = c.phase * 0.75) and a jetter really goes
  in surges (fauna.js JETTERS, jetMul: fast on the squeeze, slow on the glide, the same on average). Still to do the same
  way, one at a time: nautilus, dumbos and vampire squids (and their stray light), crabs, lobsters and shrimps (plain
  frames for the small ones: not built), jellies, stars, slugs, worms, seahorses, turtles; an octopus's floor crawl.
- (7.26.2, owner: "ok continue") Posed and baked: **the Chambered Nautilus 141** (NAUT_SEQ: it rocks with each jet, the
  arms drawn in a little and trailing; hover; a startle that pulls the arms into the shell; the whole picture is turned
  about its middle, so the relief's outlines are turned with it: `rot`), **the finned octopuses and vampire squids**
  (`dumbo`'s paint(pose): st the web open .. shut, ef the ear fins' beat; DUMBO_SEQ swim 8, hover 6, startle 5: 146, 349,
  474, 562, the Dumbo 2146, 150, the Vampire Squid 2150). **Their stray light is gone** (owner: "this random light
  across them"): the web and the ears were thin sheets outside the body, so they took a fin's ridges and a second light;
  they are now part of the one soft body (`relief`'s `also`), and their gloss is no higher than 0.6. `pic(...)`'s painter
  is handed the pose as its third argument. 34 animals baked, 11 MB. Next, one at a time: crabs, lobsters and shrimps
  (plain frames for the small ones: not built), jellies, stars, slugs, worms, seahorses, turtles; an octopus's crawl.
- (7.26.3, owner: "don't ask for my feedback, you have full control ... keep going with your plan, don't stop, keep making and
  doing the next step every time"; everything can be reverted) **Standing order: carry the agreed plan on, step after step,
  without stopping to ask**; show the result of each step and go to the next. **The walkers are posed and baked** (`crab`'s
  paint(pose): w the walk, cl the claws raised; `lobster`'s (shrimps, krill, mantis shrimps too): w, curl the tail snapped
  under, cl; WALK_SEQ, CRAB_SEQ, LOB_SEQ: a walk of eight, a rest of four, a startle played once): legs step in turn,
  neighbours half a step apart, swimmerets beat in a wave down the tail. **No plain (unlit) frames**: a small animal's
  frames are simply small (seqCell: 192 px under 15 cm) and lit like the rest; a second way of drawing was not worth it.
  70 animals baked, 16 MB. The hermit crab, isopods and sea spider still walk by the shader of 7.25.0.
- (7.26.4) Posed and baked: **sea turtles** (`turtle`'s paint(pose): fa the front flipper's sweep about its shoulder, ha
  the hind one's; TURTLE_SEQ; `turnPts` turns a part about its root) and **jellyfish** (`jelly`'s paint(pose): p the bell
  drawn in, t the loop; JELLY_SEQ: the bell narrows fast and opens slowly, a wave runs down each thread a moment later;
  the shader's bell pulse is off for a posed jelly). An animal with no startle of its own simply swims off. **An upright
  picture's frame is narrower** (seqCell(sp, aspect)), so its longer side keeps the same size. `sstep` is declared at
  the top of a3d_paint.js: a helper used by a painter above its own declaration stops the whole file loading.
  92 animals baked, 23 MB. Left on the shader of 7.25.0 by choice: stars, urchins, cucumbers, shells, slugs and tube
  worms (they only creep; their soft parts sway), seahorses (the back fin's flutter), the hermit crab, isopods, sea spider.
- (7.26.5) **An octopus on the floor walks on its arms** (OCTO_SEQ crawl 8 and sit 4; `octo`'s pose `crawl`: the arms fan
  out under the body and reach, plant and pull in turn, each on its own beat; sitting they only stir). render.js picks
  crawl or sit for an octopus within 1.8 m of the floor (startled it flares and jets off as before); on the floor it does
  not surge (fauna.js). Bench: lab/seqz2.cjs (crawl, sit, swim rows). 92 animals baked, 24 MB.
- (7.26.6) Posed and baked: **the Halloween Hermit Crab 365** (its banded legs step; startled it draws legs and claws back
  into the shell: pose `pull`, `tuck`) and **the isopods** (162 and the legend 2162: seven pairs of legs stepping in a wave
  from front to back). 95 animals on posed sequences. **The posed-sequence plan is done** for everything with arms, legs,
  flippers or a bell. Still open, in this order: the sea spider's walk; a tube worm's plume snapping in when he is close;
  flashes of living light drawing hunters; the weak paintings named in 7.24.1; a look at each posed animal in the sea
  itself (so far judged on the bench and in a few sea shots); the owner's `?fps` figures from the phone, then the lag work.
- (7.27.0-7.27.1, owner: "the reef fish are fine ... the biggest concern right now is making things WebGL 3D ... slanting them
  slightly, making their fin waving patterns and bioluminescence markers look realistic ... some of my earlier flat designs
  look great: make those 3D or 2.5D, don't reinvent the wheel"; lag is no longer a concern; game logic can wait) **Priority:
  every animal through the WebGL renderer, on its slant, fins rippling, living light right. For the game's own
  UNDOCUMENTED species (nothing real to look up) the owner's own drawing is made solid (a3d.js artFromDrawing) where it is
  the stronger animal**: 498, 500, 501, 504, 505, 509 use his drawings; 499, 502, 503, 506, 507, 508 keep the new painting
  (reasons in a3d_paint.js's last note). **A mistake to learn from (7.27.0):** his words were taken to mean the real animals
  painted from descriptions, and all seventeen were reverted in one block without a look; he liked the Ocean Sunfish as it
  was. They are restored. **Owner: "If it feels like a step back, tell me. Don't just blindly follow me."** Before undoing or
  replacing anything on his word, lay the two side by side (lab/cmp.cjs), judge each animal by itself, and say so if the
  change would be worse. **A repainted hunter stays its solid self while it bites** (render.js); its jaws do not open yet.
  Not through WebGL still: corals, anemones, sponges and kelp, the three hunting squids, animals under about 8 px.
  The owner on scenery: lacklustre, the seabed flat, textures to improve, perhaps parallax (thoughts given, nothing built).
- (7.27.2, owner, after seeing the twelve undocumented species side by side: "No, I like all your designs. Don't revert any
  of them. They're fine.") **No painted animal goes back to an old drawing**: the six switched in 7.27.1 (498, 500, 501,
  504, 505, 509) have their paintings again. This replaces the 7.27.1 list above. His drawings are made solid only for
  animals that have no painting at all.
- (7.28.0, owner: "start with that [the bite]. And don't stop. After every batch, just keep going. Review your work, think
  about it in my perspective, just keep going.") **The sharks that attack open their jaws** (`shark`'s paint(pose): j the
  jaw from just parted to wide open; BITERS: 76, 78, 80, 82, 83, 256, 274, 188; BITE_SEQ: five pictures; `seqSwim: true`:
  the frames only change the picture, the body goes on swimming by the shader). render.js picks the picture by c.jaw, so
  the mouth opens and shuts with the attack itself. The snout lifts, the lower jaw is a slim wedge dropped below the
  head's line (its hinge inside the head; a rounded one read as a puppet's jaw), gums and both rows of teeth rooted on
  them, the gape cut out to the water. Bench: lab/bite.cjs; in the sea: lab/biojaw.cjs (jaws forced open and shut).
  Not built: jaws for the morays, the sperm whale, the orca, the deep hunters and the billfish (they do not bite by jaw
  in play, or only lunge).
- (7.28.1) **A gap found and closed: life fixed to the floor was still its old drawing in the sea.** Every species whose
  habitat is 'floor' or 'plant' (crabs, lobsters, shrimps, octopuses, seahorses, flatfish, stars, urchins, shells, worms,
  frogfish, stonefish, tripod fish, isopods, and all the scenery) is placed by world.js as `W.statics` and drawn by render.js
  drawStatic / drawStaticChunks, which never went through the new renderer; earlier sea tests had put these animals into
  the swimmers' list by hand, so the claim that they showed in the sea was wrong. Now a painted kind is drawn once by the
  new renderer in its resting pose, stood with its foot on the floor, veiled by depth and kept (one made a frame; the old
  drawing stands in until then); stars are laid down (LAID); basket stars, feather stars and garden eels keep their old
  floor drawings (FLOOR_OLD: their paintings are views from above or swimming). They do not move yet on the floor (they
  did not before either). Bench: the scratchpad's lab/statb.cjs (painting above, old drawing below, on a floor line);
  **test the sea without adding animals by hand** (lab/statshot.cjs). Seen weak on the floor, to redo alone: the Giant
  Tube Worm (no red plumes), the frogfish, the monkfish (a dark sliver from above), the octopus sitting (small).
- (7.29.0, owner: scenery "lackluster") **The reef's scenery is being painted** (a3d_paint.js `scen`, `lumps`, `formLight`,
  `antler`; reference sheet scen1 in the scratchpad's refs/), each from its photograph, standing on its own foot: Grooved
  Brain Coral 127 (its maze is the contour lines of a smooth field), Giant Barrel Sponge 133, Yellow Tube Sponge 428,
  Magnificent Sea Anemone 128, Staghorn 126, Table Coral 416, Elkhorn 415 (the weakest: its blades still read a little
  as hands), Fire Coral 419, Mushroom Coral 417, Bubble Coral 418, Common Sea Fan 420 (a stiff part-clear net: as a
  loose sheet it folded like cloth), Plumose Anemone 129. Scenery is rigid; only soft parts painted outside the solid body
  sway. A floor picture takes little of the water's colour at its edges (rim 0.12: thin tentacles went blue).
  Still old drawings: 130-132, 421-427, 429, 494 (deep corals, sponges, anemones), the kelps, grasses and algae (118-125,
  430-432).
- (7.29.1) The deep's scenery painted (sheet scen2): Lophelia 130 (cups with polyps at every tip: `antler`'s onTip),
  Bubblegum Coral 131, Venus' Flower Basket 132, Black Coral 421, Bamboo Coral 422 (`antler`'s node: dark joints),
  Phosphorescent Sea Pen 423, Bubble-tip 424, Giant Green 425 and Tube-dwelling 426 Anemones, Azure Vase Sponge 427, and
  from descriptions (the lookup gave other things) Harp Sponge 429 and Abyssal Sea Pen 494. **PAINTED's `spanK`** sizes
  a painting that is wider or narrower than the old drawing's box (a clump of tubes where one tube stood; a3d.js): check
  every new floor painting's size against the old drawing on lab/statb.cjs. Still old drawings: kelps, grasses, algae.
- (7.29.2) The sea's plants painted (sheet scen3; `frond`, `bendLine`, `tuft`): Sugar Kelp 120, Oarweed 121, Eelgrass 123,
  Turtle Grass 124, Sea Lettuce 125, Neptune Grass 430, Feather Boa Kelp 431, Cactus Alga 432; the Giant Tube Worm 180
  redone (a stand of white tubes, each with its red plume). **A blade or leaf goes in the relief's `also`**: as a loose
  sheet outside the body it took a fin's ridges and a pale striped shine. `bendLine`'s length is in picture widths.
  Every static species is painted now except the giant and bull kelp (118, 119: drawn by their own code, world.js
  W.kelp), sargassum (122, at the surface), basket and feather stars and garden eels on the floor (FLOOR_OLD).
  **Not built, waiting for the owner's word (a design change):** depth layers behind the reef, a lamp-lit seabed texture.
- (7.30.0, owner; on the branch `claude/reef-pilot` until he has seen it) **If it moves it can be caught; if it does not,
  it is the sea floor.** Everything rooted is decoration only (species.js isDecor, `sp.decor`): never caught, photographed,
  observed, in the journal, a quest or a table. That is every plant, coral, sponge, sea fan, sea pen, anemone, tube worm
  and sea squirt, the clams, oysters and mussels, the bobbit worm, the sea lily and the xenophyophore: 52 species; 527 are
  left to collect. Scallops, stars, urchins, cucumbers, snails, slugs, the fireworm and the sea mouse stay (they are to be
  given their creep and reactions; **floor animals do not move yet: agreed as 7.30.1**). `SPECIES` holds only what can be
  collected; `ALL_SPECIES` and `SPECIES_BY_ID` hold everything; the world stands decoration in `W.decor`, which only the
  picture reads. **The reef (floor 1.5-40 m, world.js REEF_D) is a pilot of baked scenery** (owner: no more things
  sprinkled along the seabed's edge; far, middle and near layers): tools/bake_reef.cjs composes the game's own paintings
  into assets/reef (r0-r11: a mound of reef rock with life on it and rubble, its lower edge fading into the sand; n0-n4:
  tall dark soft shapes; f0-f2: far ridges); js/reef.js lays the pieces at the world's fixed places (`W.reef`), a far
  ridge behind the play (0.55 of the camera's pace, only over gentle ground, by day) and near shapes (1.45 of its pace,
  their feet 2.7 m under the floor's line so only their tops stand in front of the sand; `g.reefNear = false` turns them
  off). Canvas notes: 'destination-in' wipes the whole canvas outside what is drawn; canvas blur does not exist on iOS,
  so soft pictures are blurred in the bake. Not done: the middle layer; the zones below 40 m (their decoration still
  stands one by one); kelp (118, 119) is still cut for the +1 Kelp resource.
- (7.30.1, owner, with lines drawn on a screenshot; branch `claude/reef-pilot`) **Layers are ground, not objects.** A far
  strip of silhouettes left a gap of open water under it, and lone near shapes read as shadows. Now three grounds
  (js/reef.js `ground`): a far seabed, solid, following the play floor's own line 0.45-1.75 m above it (so no water shows
  between), drawn whole on its own canvas and laid in at 0.4 so land and reef are one faint tone (opaque it went cyan);
  the play floor; and a near bank 0.8-1.7 m BELOW the play floor's line (it may only ever cover bare sand, never an
  animal standing on the floor), dark sand in shade with dark soft reef along its crest. Each has a slow swell of its
  own that slides at its layer's pace (0.55 and 1.45). Reef only (inReef); the 7.30.1 once promised for moving floor
  animals is now the next version after this.
- (7.30.2, owner, on a marked screenshot: "the light part is a bit too tall ... the bottom layer doesn't exist yet and looks
  like a void ... red are layers of coral") The far ground is a low rise just behind the floor's crest (0.12-0.7 m). The
  dark near bank is gone (a plain dark ground read as a void): **the near layer is a row of real reef on the sand in
  front of the crest**: the baked pieces, in shade, their feet 0.7-1.2 m below the floor's line and scaled never taller
  than that drop, passing at 1.25 of the camera's pace. Layers are rows of coral with their feet on lines close to the
  floor's own line, not invented masses of land.
- (7.30.3, owner, on a marked screenshot: "more front layering ... the ground is a bit too low now ... I don't like the
  hanging ridges in the distance ... a more defined ground line closer to the camera ... this near layer can cover a bit
  of the mid layer, and can have parallax ... the far layer less parallax") js/reef.js: the far ground is 0.3-1.25 m
  above the floor's line and passes at 0.4 of the camera's pace; its reef pictures have no hill of their own and are
  drawn in upright strips, each with its foot on the far ground under it (a wide picture over sloping ground hung as a
  slab). **The near layer is real ground**: sand like the floor's, a little in shade, a speckle of its own that slides
  with it, a pale lip along its top and its shadow on the floor behind; 0.45-1.25 m below the floor's line, its reef
  allowed up to half a metre over that line; 1.4 of the camera's pace. What failed before, so not again: a flat dark
  bank (a void), lone dark shapes (shadows), a far strip of silhouettes with water under it (a gap).
- (7.30.4, owner, on a marked screenshot: "the closer area [reads] as a different section, the sea floor looks awkward ...
  it appears empty, we need a layer there", his line drawn along the screen's foot) The near ground of 7.30.3 lay only
  0.5-1.2 m under the floor's line, so it cut the sand in two like a step (a second floor). **The near layer is a
  foreground at the screen's foot** (js/reef.js drawNear, `nearD`): its line about an eighth of the screen up from the
  bottom, following the floor's slope, never nearer than 1.3 m under the floor's line and never higher than a fifth of
  the screen; the floor's own sand a little in shade with a speckle that slides with it, and two rows of the baked reef
  on it, larger (up to 1.45) and in shade; 1.5 of the camera's pace. From the floor's line down to it the sand is one
  floor, the play's own. A bare dark stretch of that ground reads as a void: keep it sand-coloured and under reef.
- (7.30.5, owner: "the far texture is now unnecessary because we've added so much good detail") **The far layer is gone**
  (its ground, its ridge pictures, their bake): flat one-tone cut-outs behind a reef that now has a foreground only
  added clutter where fish are looked for, and cost a full-screen canvas a frame. Two layers remain: the play floor with
  its baked pieces, and the foreground at the screen's foot. The pilot (7.30.0-7.30.5) is merged into
  `claude/fish-mobile`; the branch `claude/reef-pilot` is finished with.
- (7.31.0, owner: go) **The floor's animals move** (js/floorlife.js updateFloorLife, called after the fauna's update; they
  are still world.js's W.statics, so catching, the hand and the survey read them as before). Within about 34 m of him:
  crabs, lobsters, shrimps and isopods walk (0.11-0.26 m/s) and rest in turns, within 3.5 m of where the world put them;
  an octopus crawls on its arms and sits; stars, urchins, cucumbers, snails, the fireworm and the sea mouse creep
  (about a centimetre a second); none crosses rock, a steep face or its kind's depths. Closer than 1.9 m a walker goes
  off (a crab scuttles sideways keeping its face, a lobster shoots back tail first at five times its pace, startle
  pictures first); a scallop claps itself away in three hops; a snail or abalone draws into its shell (`s.tuck`) and
  stays put. `s.seq` / `s.seqT` name the posed frame; render.js drawStatic keeps one picture per frame (a3d.js `seqOf`),
  all of a kind's frames on one foot line (measured on each, the animal bobbed). Checked by positions over time and on
  a bench of frames (lab/statw.cjs, floortest.cjs), not yet watched in motion on a phone. Seahorses, flatfish,
  stonefish and frogfish stay still (they do, in life).
- (7.32.0, owner: go) **Every water has its baked scenery, and the foreground its own pieces.** tools/bake_reef.cjs
  `ZONES`: reef (warm, to 40 m), cold (cold shallows: oarweed, sugar and feather boa kelp, eelgrass, plumose and green
  anemones, mussels), slope (40-260 m: sponges, sea fans, black coral, sea pens), deep (below 260 m: Lophelia,
  bubblegum and bamboo coral, Venus' flower basket, harp sponge, sea pens, sea lilies), vent (tube worms, Pompeii
  worms, deep mussels on black rock); each zone its ground's tones (`g`, `rb`), its floor pieces (`r`) and the
  foreground's own (`n`, never shared with the floor). assets/reef/<zone>_r<k>.webp, <zone>_n<k>.webp, index.json's
  `z`; 47 pictures, 2 MB, each loaded when first in view. world.js `W.zoneAt(x, depth)` names the water; pieces stand
  every 5-11 m (reef) to 16-40 m (deep), on faces too (they lean with the ground), and four at every vent and the seep,
  set by hand. No fixed life stands singly any more, but the clownfish's host anemones. Seen in shots: reef, cold,
  slope; **the deep and the vents are placed but were dark in their shots (the lamp pointed away): not judged lit.**
  Most of the deep floor is steep rock, so its pieces are few.
- (7.32.1) The weak paintings named before, redone: **the frogfish** (12, 247; a3d_paint.js `frogfish`, from the photograph
  on sheet weak1): a lump with a mouth turned straight up, a rod and bait, a horn and a floppy sail on the back, an arm
  with a hand set on the ground and a foot under the throat, spongy pored skin; the warty one cream with rust scab
  patches under warts. **Elkhorn Coral 415**: broad plates, nearly level, at different heights up a taller trunk (five
  slim blades from one point read as a hand); still the least sure of the reef's corals. **A flatfish or the monkfish
  on the floor is seen from higher up** (render.js drawStatic passes `lie: 0.5`): laid quite flat it was a dark sliver.
  Not redone: the stonefish, the lionfish, the sea cucumbers' feet, the lettuce sea slug.
- (7.32.2, owner on the monkfish stood on its edge: "no fish swims perfectly vertically"; "I prefer branchier coral than
  gradient blobs") **The Monkfish 67 is painted from the side, resting** (the old drawing's pose: the flat head, the
  thrust lower jaw, needle teeth rooted on both jaws, the gape cut out, the jaw's fringe of tassels, the rod and bait);
  a view from above tilted toward the viewer reads as a fish on its side: **never tilt a from-above painting up to show
  it.** Flatfish on the floor lie at `lie: 0.78` (a little of the back shows). **Elkhorn Coral 415 is branches again**
  (`antler`, heavier and wider-forked than the staghorn): broad plates ran together into a blob. He prefers branching
  coral to rounded masses where the animal allows it.
- (7.33.0, owner, with a photograph of a nodule field: "polymetallic nodules ... as the basis where it would otherwise be
  bare"; decoration only) **The abyssal plain's ground** (tools/seabed_nodules.py -> assets/textures/seabed_nod.png: pale
  silt strewn with dark nodules in drifts with bare lanes, drawn larger than life): render.js's graded floor lays it below
  about 2,700 m on ground under about 42 degrees, in fields about 30 m long, the silt paler than the rock round it. **The
  abyss is nearly all slope**: below 2,700 m only about 150 m of floor is under 32 degrees and about 270 m under 42 (of
  1,470 m), so the fields are short; long stretches would need the abyss's floor reshaped (world.js), not built.
  `W.zoneAt` has a fifth water, `abyss` (below 2,900 m): sea lilies, sea pens, glass sponges, xenophyophores standing on
  nodule rubble (bake_reef.cjs ZONES.abyss, `rbK`/`rbR`: more and rounder dark rubble). Deep pieces stand on faces up to
  about 75 degrees (none stood between 1,000 and 2,600 m). **The foreground never hides him** (js/reef.js drawNear): where it
  passes in front of the diver or the sub, it is drawn on its own canvas and a soft oval round him is mostly taken out.
  Test bench for lit deep shots: the scratchpad's lab/fixlit.cjs (`depth range`, optional x) and flatlit.cjs (the
  flattest ground in a range; the brine pool counts as flat: skip it). Seen: the whale skeleton is drawn over the sub
  (it was before this version too).
- (7.33.1) The rest of the weak list, each from its photograph (sheet weak2): **Red Lionfish 10** (maroon bars of uneven
  width with thin pale lines, a crest of separate banded spines webbed only at the root, the pectorals a fan of separate
  banded feathers spread back and down, clear soft fins with rows of spots, a red bar through the eye and a flag above
  it), **Reef Stonefish 11** (a knobbed warty lump crusted rose, rust and ochre, an upturned mouth, eyes on knobs, a
  broad low fleshy pectoral), **Sea Apple 382** (upright egg, five rows of yellow feet, a crown of branched red
  tentacles; `spanK` 0.42), **Lettuce Sea Slug 394** (broad ruffled folds edged cream over a foot, two rolled horns).
  **A bug found in `cuke`**: its `G.top`/`G.bot` left out the canvas's shape (tubePoly stretches widths by it), so every
  sea cucumber's feet and papillae were placed inside its body and painted over; fixed, so the leopard and California
  cucumbers stand on feet, the sea pig shows its legs. `needle` registers what it draws as a solid part when the painter
  keeps `K.also`. Floor animals were watched moving at last (scratchpad lab/floorclip.cjs, an mp4): a crab walks, rests
  and scuttles off when he comes close.
- (7.33.2, owner: "do the code cleanup ... catch all breaks") **Dead code removed, nothing the player sees changed** (about 1,200
  lines). Gone: the old 2.5D body system (js/bodies.js, body3d.js, body_proj.js, body_sprites.js, tools/bake_bodies.cjs,
  tools/webgl_test.html, assets/bodies, 11 MB; the only animal still reaching it, an idle Humboldt squid, now shows the
  owner's own squid drawing, as it already did while hunting); js/aquarium_draw.js and js/tokens.js (never loaded); the
  rushed painter families (paintShape, paintTorpedo, paintGrenadier, paintEel, paintGulper: every id they painted is
  painted later in the file); the old per-animal glow in render.js (replaced by biolight.js in 7.9.18); Eagle Eye's
  switched-off lids; about 60 exports nothing called (old gear tables, the save copy-out and restore, the contracts' filler,
  tag guns, chalk and plates, the second scroll look) and their helpers; unused locals. Kept on purpose: paintAnglerLegend
  (the owner's turned-down repaint), the variant plumbing (canBeRare/rollVariant answer false/null; ~50 call sites to
  unpick separately), the radio tab's contract code. world.js keeps the tube worms' old random draws so the world is
  laid out exactly as before. **How it was checked** (scratchpad lab/): ESLint no-undef and unused (scratchpad lint/run.sh),
  every import resolved against its module's exports (impcheck.cjs), a hash of all 572 paintings before and after
  (fingerprint.cjs: identical), the old build served beside the new (port 8766) and compared (oldnew.cjs: the world from
  one seed, every price and rarity, every scroll, coin and species icon identical), every panel opened on both
  (tour.cjs), sea shots at eight depths, and tools/tests/phone.cjs at 844 x 390 and 667 x 375. **A test fix**: phone.cjs
  waited a fixed 3.5 s after the creator's Skip; on a slow machine the loading screen outlasts it and the tutorial never
  began (it had been failing before this version): it now waits for the welcome card. ESLint finds a3d_paint.js's
  unused destructured helpers (path, rad, W, H...) noise only; they were left.
- (after 7.33.2, owner) **Who is met where, and what it pays: planned in docs/PLAN_SPAWN.md** (the journal's depth range is the
  rule; schooling animals never exotic; the deep's crowd many solitary kinds; each depth its natives; x3 per 1,000 m kept and
  made steady). Not built: wait for the owner's go.
- (7.33.3, owner) The sky's clouds are baked once into assets/sky/clouds_{high,mid,low}.png (tools/bake_clouds.cjs) and loaded,
  no longer generated at every start (the missing drop-in files were the three 404s every test reported). A painted picture of
  the same name replaces a layer.
- (7.34.0, owner; docs/PLAN_SPAWN.md) **Who is met where, and what it pays.** One range per animal (fauna.js usualDepth: RANGE
  for the animals moved, else the old journal range; squeezed to the 5,100 m floor): the journal's range is where it is met
  (busiest a little over halfway down) and what sets its price; above it a rare stray, below it never. The loose crowd
  (CROWD_FILL, spawnGlimmer: most of what is met below 220 m) turns over with depth: the twilight's lanternfish,
  hatchetfish and bristlemouths; from 1,000 m the Veiled Anglemouth and Crested Bigscale with the common hunters (Pacific
  Viperfish, Triplewart Seadevil, ~7-9 %); from 2,000 m the blacksmelts and the Glowing Sucker Octopus; near 3,000 m the
  Abyssal Red Prawn and the Common Fangtooth; from about 3,600 m the Abyssal Cusk-eel; over the plain the snailfish and
  amphipods. Near-floor swimmers (NEAR_FLOOR) are met up to 500 m off the floor, full in the lowest 250 m. Schooling
  animals and the deep's real commons are rare, never exotic (specimens.js RARE_NOW); an exotic, legend or undocumented
  animal always comes alone; below 1,000 m nothing schools (groups of three at most). The deep exotics have their real
  deeper ranges and the undocumented live in the abyss (3,000-5,100 m), each in its place: they are the deep's jackpots.
  MID_HUNTERS, the Bristlemouth's cut below 1,000 m and the old DEEP_FILL/FILLER are gone. Checked by running the fauna's
  own update at eleven depths and counting what is in view (scratchpad lab/census.cjs). **Money**: each animal still pays
  x3 per 1,000 m of its range's middle (no correction table: forcing a perfectly steady income bent single animals' prices
  out of order, so it was dropped). The income rose (the deep's commons now count as everyday catches), so, as the rule says,
  everything priced in hours was re-priced to keep its hours: ORD_INCOME (exotics and legends) and INCOME_PER_HOUR
  re-measured; the subs keep the hours each cost (1.0-4.0 of the one before's: refit $550 ... full-ocean $1.6M); rare,
  exotic and legendary gear moved with the subs' income (items.js REMAP); quest pay moved; each chest moved with the
  average worth of what is in it. tools/econ/measure.cjs samples places over today's map (its fixed places were off it).
  Traps' prices (half a typical haul) were not re-measured.
- (7.34.1, owner's playtest) **The stick grows where the left thumb lands** (touch.js: anywhere on the left half but the menu
  column and the plate, `overLeftUi`); at rest it waits under the portrait, a little larger (radius 60 x 0.97 units). The left
  column sits inside the Dynamic Island's margin (hud.js `safeRestL`), only just clear of it. The air and health ropes show
  their spent length dark along the whole groove (no thin black edge as they drain). The barge and the boat are drawn at
  exact places (no pixel rounding: they snapped). The glow switch is half again as large, its gaps matched to the lamp's.
  **The lamp's angle is measured from his body** and the right finger turns it by how far it moves (relative, no snap to
  the finger: main.js `g.lampOff`). The depth figure rolls each digit in its own clipped window, never over its neighbours.
- (7.35.0, owner) **Charges**: a loaded charge starts no cooldown, on every slot: the button shows only the 15 s wait (main.js
  coolAfter; before, a charge spent with no cooldown running started the full one). Charges come back only out of the dive
  (at the surface, aboard, or with the game closed: growCharges is handed no worn scrolls in the water, so their clocks
  hold); with none left in a dive the cooldown runs and gives one use back. **The radar is 500 m** (Echo's reach halved: 100 /
  250 / 375 / 500 m); a Heart still throws the thing 200 m when it is on the radar; Bloodmoon puts it 750 m off; a revive
  still 1,000 m; its own pace is unchanged. **The Warden Heart** works anywhere: every use washes the mark off and sends the
  thing 1,500 m away (in red water after the blue wave holds it; main.js wardAway). **Every suit its own health** (items.js
  suitHealthAll): rarity sets the band (common 20-100, uncommon 80-250, rare 200-500, exotic 400-800, legendary 950-1,030),
  the kind of suit the place in it (skin least, then wet, rebreather, dry, chain mail, hardsuit most), a bite adds, better
  air gives less health; no two alike; Skin of the Old One 1,030, Hagfish Mantle 985, Abyssal Hide 950. Damage figures
  were not re-tuned to the larger health: a mid-game diver is two to three times as hard to kill as before.
- (7.36.0, owner: "keep the bones, the size and everything; improve the detail on it and around it, and draw it correctly")
  **The whale fall** is the same skeleton, painted at 64 px a metre and baked into assets/whalefall.webp
  (tools/bake_whalefall.cjs, render.js paintWhaleFall; rebake after any change). On the bones: weathered grey-olive, fine
  mottling and rust streaks, the sulfide's black climbing from the ooze, pitting, cracks, red carpets of bone-eating worms,
  white and dull-sulphur mats with hanging threads, limpets, a few small anemones and sponges, brittle stars, squat lobsters
  and snails for scale. Round it: dark enriched ooze, mats on it, half-buried clams and mussels, scattered bone chips and
  snapped ribs, pebbles and nodules, silt heaped against every foot, burrows, worm tubes, shade inside the rib cage. It lies
  on the plain (the shelf of rock is gone; its bed only gently uneven). **Owner's corrections, now its shape:** the spine
  slopes down from the shoulders, the spines shorten and lean back toward the tail, each rib a little smaller and leaning
  further back (they read as parallel), and past the ribs the spine comes down so the tail's vertebrae lie on the ooze
  (they hung over nothing). No glow and no haze (the added copy drew over the sub); bones are pale, never lit by themselves.
- **Before release**: see `docs/RELEASE.md` (remove the test shop, connect real purchases, new redeem codes).
- (7.10.0, owner) The HUD's top left is the **anglerfish plate** (js/hud_plate.js; the owner's painting cut once by
  tools/bake_angler_plate.py into assets/hud/angler_plate.png and angler_marked.png; 7.10.4: its skin at 60 % opacity): the portrait in the open jaws, lit
  only by the lure; air above health inside the body with their figures ("1m 52s"); the level in the tail with a very
  small experience bar under it (no ring round the portrait); the name along the lower jaw; money and pearls on the belly
  plate, each with its +. Money on the HUD is never wider than $999,999: from a million always two decimals ($1.07M,
  $123.27M), rounded down (economy.js moneyShort); everywhere else the exact sum. Marked: the eye turns red and lights the
  head, the body is never tinted; the live marked eye sits at half size under the radar. The settings coin is gone: the
  portrait opens the profile page (the pause: the diver, rank, level and experience, Customise, settings); Customise is the
  creator on this diver, the look free, the name free once, then 20, 50, 100 pearls, then 100 each. The depth sits in the
  top right corner, weight 500, drawn 82 % wide; the radar under it nearer the edge. Every control is 12 % smaller (the
  plate keeps its size; 7.10.8: the plate 15 % smaller than the mock-up, the radar 20 % smaller, the depth 56 units tall drawn 94 % wide) and nearer the edges. Worn gear's glow has its own small switch beside the lamp (P.bioOff).
- (7.10.1-7.10.4, owner) The banner and the tutorial's line stay centred in the gap itself between the plate and the depth (7.10.4: not on the screen, so nearly twice as wide) and
  wrap to a second line rather than run under either (hud.js bannerGap -> CSS --ban-side). Lines about him or the thing in
  front of him are written beside it in the scene (main.js say): a pearl, a resource, the belt, a trap set, the pet, the
  sub's hull. The first dive's air tip: the plate's air bar breathes its own light and the words sit under the plate (never
  in the banner's gap, never in the sub); a quest's paid sum floats under the money row.
- (7.10.5, owner) Marked: the plate's red at full strength with a slow heartbeat over it, the fish's eye larger and
  brighter; the live watching eye sits on the plate under the tail, past the money and pearls (no longer under the radar).
  The banner keeps room for a five-figure depth always, so it never shifts as a digit is added. Texts pass: lines the
  player reads are terse ("Something noticed you", "It lost you", "Use it in the water", "Orca ram: hull 72 %"), never
  chatty, never "her" for the sub or the boat; test text in screenshots is the game's own, never invented.
- (7.10.7, owner) The water a lamp lights stops darkening at 1,000 m (render.js WATER_ALBEDO ends there): below where
  daylight ends, a lamp looks the same at every depth. 300 m stays a little brighter from its leftover daylight (real).
  Sprinting costs no air on a phone and the stick does not sprint (speed is the Sprint skill's); no tip says otherwise.
- (7.10.10, owner) The radar never moves: its top is always the big button's gap to the small ones round it (9 of the
  controls' units) under the depth; the pressure line joins the notes beside the radar and the sonar sits there too. In the
  sub there is no hull bar under the depth: the plate's health bar is the hull's (a small sub for the heart, olive green,
  rust when badly holed, its figure in per cent).
- (7.10.11, owner) "Hull leaking" is not a note by the radar: the plate's hull bar breathes slowly toward rust while the
  sub leaks, the words are said once beside the sub, and a failing hull is a warning in the banner. Every rock is the
  ground's own stone: the floor's colour (FLOOR_COL, no grey mix) with the bare-rock grade texture multiplied as strongly as
  on the floor, only a little lighter on top.
- (7.10.12) The creator's keyboard stops Delete's repeat on any release anywhere (each key redraws the keyboard, so the held
  key is replaced); renaming with an empty name keeps the old one and costs nothing. Rebirth's one line sits just above
  him, centred on him, as every word in the scene. Tested on the new HUD: death, the revive card, Rebirth, a rename through
  the pearl prompt (20 pearls, the plate and the profile show the new name), the glow switch.
- (7.11.0, owner) The squids hunt (js/squids.js, from real squid; PLAN_HEALTH.md). Humboldt packs of 4-8 at 200-700 m
  (from 40 m at night), drawn by the lamp: they circle flashing red and white, one strikes at a time (darts close, its two
  short tentacles shoot out, then the eight arms close), drags him down; its suckers cut, the pack bites now and then (one
  darter at a time, a bite every 3-5 s). The first 15 m cannot be fought; then swimming up harder than it pulls tears him
  free. Giant (700-1,000 m) and colossal (1,000-2,200 m) squid come only in the dark, slowly, and take him from far off with
  their two long tentacles; the lamp on drives them off. A Humboldt's tentacles are only a little longer than its arms
  (owner: never the giant's long whips). Every arm and tentacle is a tapered filled limb (creatures_draw.js squidLimb) with
  suckers on its inner edge and curling tips, never a stroked line; the mantle ends in a rounded collar. Held, the view
  leans in (render.js grabK) so the fight reads on a phone. Squids spawn only in open water (never in a wall).
- (7.11.1, owner) The Humboldt pack warns first: it circles him, flashing, 8-12 s before the first strike. A hit is a dark
  blood pulse in from the screen's edges (never a bright red sheet); blood is dark and thin, spreading as it drifts.
- (7.11.2, owner) Sizes: the diver is drawn as a 1.6-1.7 m diver (util.js EARL_SIZE 1.4; was 1.0), what he holds keeps
  its size in metres (gear.toolK; capture.js handPos scales with him), so the net catches what it shows. Animals are drawn a
  little larger than life, the big ones most (render.js fishDrawLen: x1.1 to x1.2; small ones at least 0.14 m + 0.7 x, a
  hatchetfish 18 cm): a Humboldt (220 cm listed, about 1.6 m) about his length, a great white about three times it. The view
  is 19-22 m across in the water, 32 m in the sub. Pressure is a line centred under the radar (depth, radar, pressure in one
  column). Squids swim as squids: mantle first, tilted along their way (render.js sqPose), arms first only to stalk, strike,
  dart or hold; holding him a squid hangs under him mantle down (a giant leaning, never on end), its arms wrapped round his
  body (creatures_draw.js wrapPts: up to the near edge, across him, curled behind), drawn in two passes (far arms and body
  before him, near arms and tentacles after: render.js heldDraw). Startled squid ink (Siphon's threads, squids.js inkBurst):
  a giant always as it lets go or is lit, a Humboldt seldom (20 % on release, 15 % on a miss).
- (7.11.3, owner, from deep-dive footage) His beam is straighter: it leaves the lens already the lens's width (its cone's
  apex 0.9 m behind the lens, nothing lit behind it), half-angle 0.22, a hot core in its first 5 m, soft-edged. Marine snow
  is tiny specks (0.36 of the old size), shown by the light; the beam's own specks show on phones too (half as many), tiny,
  brightest by the lens. Overall brightness unchanged (owner: not darker).
- (7.12.0, owner; P9 of PLAN_HEALTH.md) Field medicine, used from the bag (a tile each kind, its card with Use, in the water
  only), each its own cooldown, sold in the shop's supplies: Bandage (uncommon, $70, carry 5, +40 health, stops bleeding,
  15 s), Field kit (rare, $750, carry 3, a third of health, stops bleeding, 45 s), Surgeon's case (exotic, $4,800, carry 1,
  full health, cures poison, no bleeding for a minute, 3 min); drawn as worn objects in kit_art.js drawMed3 (linen roll,
  canvas pouch, steel case; no crosses). The health family (abilities.js mend): Mend (2 %/s for 30 s), Mend+ (x1.5 health),
  Lifeline (x2, no bleeding), Lifeblood Heart (x2, all back, no bleeding or poison); emblem a curved surgeon's needle and its
  seam. Breath gives 10/15/25 % health back; every Heart 5 %/s for its first 10 s. While one heals, the plate's health bar
  warms and breathes and fine warm slivers rise off him (no glow round him). A suit's health is on its card and Health is
  in the bag's figures (Pressure resistance left them: six to a panel).
- (7.13.0, owner) **2.5D animals**: the world plays in 2D but an animal is a solid body. js/body3d.js lofts a body (sections
  along its length from its side outline, a width, fins as curved sheets fixed to it) and paints it pixel by pixel (soft
  light from above, light thrown up so a pale belly reads pale, countershading, markings and grain in surface coordinates,
  z-buffered, drawn at 2x). js/bodies.js holds the types (the regular sharks by family, the Humboldt squid); a species gives
  colours, depth and markings (species.js v). tools/bake_bodies.cjs bakes each into assets/bodies/<id>.webp (row 0 the swim
  stroke, 6 frames; row 1 the turn, yaw 15-165 in 15s, the body curved into a C) and index.json; js/body_sprites.js loads a
  sheet the first time its species is met (made in advance, loaded as needed). render.js plays them: side on the stroke; a
  change of direction is a turn through the head-on view over 0.3-0.8 s by size (squids: their pose flipping sides; a
  hunting squid stays live-drawn for its arms). Until a sheet loads the flat drawing stands in. Re-bake after changing
  bodies.js. Hammerheads, carpet and filter sharks, the whale shark, goblin and sawfish keep their flat drawings for now.
  tools/webgl_test.html shows the same shark as a real WebGL model beside the baked frames (a comparison, not shipped).
  Far animals for depth (render.js drawBgAnimals): a few of the kinds about him, half a metre and up, swim across a far
  plane at 45-67 % of the camera's motion, faint in the water's colour, never caught; only where there is light.
- (7.13.1, P10 of PLAN_BEHAVIOUR.md) Routes (js/routes.js): the signature animals follow hand-made chains of sections
  (patrol along the slope or in a depth band, dive or climb head first, rest), chosen when they appear by where they are:
  sperm whales near home run the slope and go down, never up; further out deeper and longer, surfacing only far out to rest
  upright, head up (render.js c.upright); orcas loop the shelf (patrol, hunt down over the wrecks, rest). An attack
  (hunters.js) takes over and gives the route back. While he bleeds, sharks within 80 m come in toward him. The small deep
  hunters (anglerfish, viperfish, fangtooth, dragonfish, swallower, gulper) take smaller fish near them, as the fish
  hunters do. Animation sheets: the baked 2.5D bodies (7.13.0) are the swim and turn sheets; attack and eat rows next.
- (7.13.2, owner) The bony fish have 2.5D bodies too (192 species baked, 8.7 MB, loaded per species): bodies.js fishModel lofts
  each family's own side outline (creatures_draw.js FAM, exported with FINS) with a width by family (a disc fish thin as a
  plate, a tuna nearly round), membrane fins with fine rays, see-through toward their edges (body3d.js finAlpha: the body
  first, then the fins blended over it), the tail by its type (fork, lunate, lyre, round, truncate), the eye and the mouth's
  line, and the species' marks (species.js v.marks: bands, dots, lines, spots, lower/upper halves, eye bands, diagonals,
  mazes, saddles...) painted in body coordinates. A sheet is used only when the animal is 24 px or more on screen (smaller
  ones keep their cheap flat sprites); at most 16 sheets are kept, the least lately used let go (body_sprites.js).
- (7.13.3, owner) The sub's lamps follow the diver's beam: straight from the lens (apex behind it, nothing lit behind), hot
  cores near the glass, soft edges, a low flood. A medicine's card shows Heals and Cooldown only. The health family
  (replaces 7.12.0's figures): Mend 50 % at once + 2 %/s for 30 s; Mend+ 100 % + 2 %/s 30 s, a little speed and light;
  Lifeline health bar x1.5, 100 % + 3 %/s 30 s, speed and light; Lifeblood Heart x2, 100 % + 3 %/s 45 s, and Shoal's
  protecting school.
- (7.13.3, owner) **The owner's drawings stay; they turn.** Repainted 2.5D bodies looked worse than the flat drawings for most
  animals (the anglerfish, the sperm whale, wobbly marks), so painted bodies are kept only where they beat the drawing: the
  regular sharks, the Humboldt squid, the Atlantic mackerel (bodies.js hasBody). Every other swimming animal is its own
  drawing made solid (js/body_proj.js): the outline inflated into a body (thin fins, tails and lures stay sheets, soft glows
  flat), flattened by the family's width, the drawing laid on from the side; one baked row of turn frames
  (tools/bake_bodies.cjs), shown only while it turns; side on the game draws the flat drawing itself. Before any visual
  change: the old and the new side by side at game size, and say how the new is better; if it is not, it does not go in.

## 7.38.0 — Helmets, worn fins, the bag's stand
- Helmets (owner: designed and drawn, for pearls, health plus decoration, may cover or show the head): five in the shop,
  June's from her ending. Pictures drawn at 1.2x so they sit as large as other gear; the Helmets tab icon zoomed to fill
  its box. Seven shop tabs: each tab a little narrower so the row clears the pearl count and the close cross at 667 px.
- Owner: the fins on the diver follow the equipped fins (before, every fin without a special look drew the same blue).
- Owner: the bag's stats centred; the diver on the stand with legs slightly apart (first tried wider; "not this far apart").

## 8.0.0 — Tapping an animal, fins, long bodies, jellies, the fangtooths

- (8.0.0, owner) **Tapping an animal observes it, at any depth.** The cause of "tapping fish does nothing": tapFish asked
  render.js litAt for the lamps' light with the animal's place in the sea, and litAt answers for a place on the picture,
  so below about 210 m (where daylight stops counting) no animal was ever lit and no tap reached one. Asked at its place
  on the picture now; the reach is the screen (was 9 m; the lamp shows animals to 21 m); an animal with its own light can
  be tapped in the dark when near. A crash from 7.38.0 guarded (render.js set a helmet on no gear when he held nothing).
  **Fins** (owner: the big fish's fins "do not move realistically"): the ripple slid a fin sideways by under a hundredth
  of the body's length; now each ray rocks about its root (shell() keeps the way out from the body in the mesh; uFin).
  **Long bodies** (owner: "real eels like cusk eels move through undulating motions using their fins not their body"): 57
  animals shared one eel wave; split into fin, eel, slink, whip, sub and drift. **Jellies and drifters with no stroke**:
  the Giant Phantom Jelly's bell and the salp's barrel pump; four comb jellies carry colour down their rows. **The
  fangtooths** repainted to the owner's notes and photograph: fins frayed, a larger eye, the jaw bones nearer the head's
  colour, about eight teeth a jaw placed by hand, long through the middle of the mouth (two denser tries were rejected:
  "way too many teeth"; teeth are counted from a reference and never generated in a row). **The old flat drawings** are
  gone from the tank room's dead and piled animals, the specimen tank, a pet's dinner, the cabin's tank and the HUD's pet
  (a3d.js drawAs). **Far living lights** in the dark (render.js farLights). Checked and left: the rays' wingbeats (they
  flap as they should); the three hunting squid (squids.js draws them, on purpose); the Anglerfish legend (the owner's
  drawing, already drawn by the renderer); cash under $100 shows cents and above does not (economy.js money, on purpose).
  README rewritten for the phone game.

## 8.1.0 — The level's moment, pearls by level, experience for selling

- (8.1.0, owner) **A new level is a moment, and its pearls come only in it.** Before, a level's pearls dropped onto the
  counter with a note at the top ("giving you pearls randomly is confusing"). Now the world pauses and dims slightly,
  the level shows with its bar filling, the next level slides down from above and settles, and the pearls are shown; a
  tap takes them. What a level gives waits on the profile (P.lvlWait) until then. The HUD stays up through it (hud.js: a
  card never makes it vanish). Pearls: 5 a level to 10, 10 a level after (the owner did not set this one; it was my
  suggestion), and 20 / 50 / 50 / 100 / 100 / 500 at levels 5 / 10 / 20 / 30 / 40 / 50. **Selling gives experience**
  (sellXp: by what the sale fetched). Checked and left: quests and depth stars already wait in the Log to be claimed; a
  legendary catch still pays its pearls beside the catch (the owner's 7.6.2 decision; ask before changing).


## 8.2.0 — Origins, the main quest

- **Origins replaces "Margaret's Lost Friend"** (owner: "implement this entire draft, make this draft the final
  version"). Draft 4 of docs/ORIGINS_SCRIPT.md, built as 37 engine steps in js/story.js; the people, places, divers and
  set pieces in the new js/origins.js. The old story's words and driver (7.37.0: 21 steps, June's guideline, Kade's
  beacon, the cage's two endings) are gone from the code; its people's paintings are reused.
- New step kinds in quests.js: `catchSp`, `flag`, `depth`; a step's text, help and hand-in person may depend on what
  was said. The talk plate takes replies; a reply can set a flag on the story.
- The Academy was first sited at 400 m on a wall so steep its domes were strewn down it: moved to the shelf at 170 m
  and stood on a level deck. Rule: anything that must be level gets its own deck.
- Fixed with it: a level-up could show over a story card; a speaker with no painting kept the last speaker's face.
- Simplified against the script, and said so to the owner: no rooms inside the Station or Academy, the hearstone is not
  a bag item, the crab gives no helmet, the chart and map do not open with the story, scenery is plain shapes.

## 8.2.1 — Origins looks made: painted places, people of their own, the octopus down on the sand

- The owner on 8.2.0: "you made a structure ... unpolished, doesn't match the level of detail and effort in the other
  parts"; Finn's portrait had no back; the other divers were the player's diver recoloured.
- Portraits: Finn and Ellis were cut from the side view, whose back is hidden behind the other view on the sheet. Now
  cut from the fuller view in front; the background is removed from the top only (from every edge it ate into cloth).
- Divers: each has height, build, suit, face, helmet, cylinders, fins (origins.js LOOKS). First colours were all
  near-black at phone size: lifted, leaving black to Kade.
- Places painted from the owner's photographs (the pod on a sled, the bell in its frame with its stage) and iNaturalist
  96570579 for fouled steel: hut, pots, barge, chain, landing. Each was painted, judged and repainted (growth as
  confetti, a cradle as a black silhouette, even rust dots, cartoon lamps: all redone).
- Fixed: the "!" and "?" over people were never drawn (their code sat after a return in render.js).
- Owner: "octopuses stand on their legs awkwardly": the floor poses held the mantle up on a bundle of arms. Reposed and
  re-baked (assets/seq for every octopus kind). Owner: a white light shading through animals: the surface dapple in the
  shader was a hard band nearly doubling the light; now soft, faint, gone by 18 m.
- Still to paint: the Academy, the cage, the village and tent; the Station crew's banded helmets.

## 8.2.2 — the rest of Origins painted; things on the wall stand on shelves; faults found by playing every step

Owner: the quest "looks unpolished, doesn't match the level of detail in the other parts", "a couple of screenshots for
each quest", "critique and analyze your own image, fix it and reiterate".
- **Painted** (js/origins_art.js): the Academy lit and in ruins (first try rejected: growth floating in open water, the
  same room stamped four times, "sucker scars" that read as chains of circles, a frame of clean vector lines); the cage
  in two layers; the Station's sub No. 7 (first try rejected: polka-dot rust, the fault already named in 8.2.1, so
  `rustOn` now paints a few flaked washes with a pit and many specks); lantern, recorder, marker, the crab's copper
  helmet; timber, logbook, boots, spanner, float; the island's three shacks (rejected: a door too blue, a stovepipe cowl
  that read as an "up" arrow, an empty washing line) and the tent. No photograph could be fetched for the shacks (only
  iNaturalist answers from here); they follow how such huts are built.
- **The wall**: measured, the ground round the Station drops 10-30 m per metre with no level spot within 45 m of 400,
  700, 900 or 1,000 m. The lantern and marker were half buried in rock, and the crab's helmet was drawn 9 m below its own
  "!" (two pieces of code 0.5 m apart). Now each stands on a painted shelf and the place moves onto it. The Station's sub
  in the cage scene was parked inside the cliff; it is on the open side now, bow to the cage.
- **Found by playing all 37 steps, both endings, by screenshot**: "Quest done +$0.00" on unpaid steps; a hospital bill
  after the story's own robbery; Finn's lines on the way down written over each other; the talk plate wrapping a word
  per line at every first meeting (the portrait arrived after the line was fitted).
- Still open: June has no body ashore; Ossie is only his boots; the Station crew's helmets; the fights at Dave's Haul
  overlap the building.

## 8.3.0: the story's own panels
- Owner: the story's pop-ups were the settings panel in olive green; the talk's text did not fit its plate (a gap on the
  left), and it was crowded. His reference: Vampire's Fall: Origins. The old talk was the menu plate (daveTalkPlate) with
  45 override rules; it is replaced by a box written from scratch (css/olive.css #storytalk, ui.js storyTalk).
- The gap's cause: the line's left edge was a fixed share of the plate, not the portrait's own width. Now the bust is
  measured when it loads and the text starts at its edge.
- "Go on" is no longer a button: a tap anywhere. The stick, action buttons and bag count fade while a talk is open.
- Dave's note is the note itself (ui.js found, paintNote), not a confirm panel. Drawn tide marks were tried twice and read
  as pasted blobs: left out. The knife and paper were painted without a photograph (none reachable): to be checked.
- Learnt: the page is laid out 700 px high on every phone, so a 17 px line is a 9 px line on the glass.

## 8.3.1: rougher, and in the water
- Owner on 8.3.0: the dialogue is "vastly improved" but the whole "reads as an AI generated game": too clean, too
  polished, names in gold, places standing out, plain rectangles for buttons. Agreed diagnosis: everything new was
  vector-clean and at full brightness over a dark grainy world. Ornament was offered by him and turned down by both.
- First try at the portraits was a darker, desaturated, grainy copy: rejected by the owner ("it's not just grading...
  their skin is too smooth, they look too photogenic"). He repainted the cast from docs/CAST_PROMPTS.md; they were not
  put in blindly (his word): cut, then edited (tools/finish_people.py lists what and why).
- Open, said to the owner: Kade came back weathered with a ponytail (he was meant to be the one smooth face); Margaret,
  Finn and Kade have much the same face; Margaret reads about 40, not 55.
- The frame's line was first laid in short round-ended touches: it read as stitching. Now overlapping touches, worn
  through only in long stretches.
- The note: tide marks dropped in 8.3.0; now painted from his photograph, handwriting drawn stroke by stroke.

## 8.3.2: every line read one by one; people at work; a talk holds the sea
- Owner: "think about every single dialogue... if it's what a real person would say. Too many commas... Have them have
  their personalities... Some people might change throughout the story." 120 of the 335 spoken lines rewritten by hand,
  each person given their own way of talking and an arc (docs/ORIGINS_VOICE.md, "Who talks how"). The old rule "commas
  before full stops, for everyone" is gone: it made everybody one dry voice. docs/ORIGINS_SCRIPT.md is behind the game's
  lines (js/story.js is the truth).
- Owner: "they shouldn't be in one area... turning towards the player... waving... the camera could zoom into them...
  the world can pause behind them... Finn could be working on his diving bell." Built as rounds of a few spots about
  each waiting person's place, a greeting when he comes near, the view leaning in on a talk and the sea held behind it.
  Finn's first round crossed the bell (he swam through the picture) and the mark stayed behind at his empty spot: his
  spots moved outside the frame and the mark follows whoever it is over. Margaret's ground slopes, so her spots keep a
  height over the sand.
- Found by replaying both endings by screenshots: the story's deaths said "Attacked." (now "Pulled down", "Left for
  dead", "Robbed", "Eaten"); a line of Finn's at the lip ran under the depth and the radar (say-lines keep clear of
  them); the dark ending's cave opened a plate with nobody on it and one tab (he now says the word beside himself, the
  thing kept off meanwhile); in Kade's cage the thing could take him before the script did, billed as an ordinary death
  with a hospital bill (main.js die: in the cage any death is the story's).

## 8.3.3: the talk plate's fixed parts, red for danger, three faces repainted with second expressions
- Owner: "the text options should mainly be standardized in location... their text box protrudes from the base... I kind
  of like this blood red... for dangerous text... for dangerous selections". The replies were a centred row inside the
  plate, so one reply sat somewhere else than two. Now three fixed slots on the plate's foot. Red was kept for danger
  only (a red plate for everybody would say nothing, and red is already the thing's colour).
- Margaret read 40, Finn and Kade shared her face, Kade had come back weathered with a ponytail. Two tries that
  repainted the whole instruction sheet came back photographic; the third, from the clean sheet with Kade's hair put
  first in the prompt, is in the game. The colour tints that told three vests apart (8.3.1) are gone: not needed now.
- "Taken by something in the deep" and "Ran out of air under pressure" are gone (owner: keep it short, never "taken").
- The cage moved from beside the Station's cliff to open water (owner).
- A plate by the same speaker as the one before measured its bust while hidden and wrote over it: measured again once
  shown.


## 8.3.4-8.3.5: the cage at 666 m; lines that are spoken
- 8.3.4: the cage hangs at 666 m (owner). Ellis's offer became two plates.
- 8.3.5, owner: "I feel like you struggle a lot with speaking... has the pauses... or maybe have some dialogues turn to
  2 boxes". 68 clipped lines were joined with commas and "...": over-corrected (the "..." became a tic).
- 8.3.6, owner: "you use a lot of commas... don't overuse these things... think about how often a player would come
  across these". Done again from the 8.3.4 text: 49 lines changed, 28 of them split in two plates, one new "...";
  the rest left as they were. The old rule "commas before full stops" is gone.

## 8.3.7: huts bedded in the sand, Ossie and June walk, Finn's hose
- Owner: the huts "look like they're just protruding outward from the beach. Maybe have stilts... or draw some of them
  behind the sand"; "walking shouldn't be that hard... look at how we're making the player walk"; sparks "a bit
  bigger"; and of Finn at the bell: "his hair isn't yellow... the rope... not attached to him... should be wiggly".
- The dry walk had `gear.walk` fed the stride's phase where it wants the stride's strength, which is why it never
  looked right. Margaret lay flat in the cage because her round kept sending her to her pots at the hut (`noRound`).
- The hose was one fixed curve ending beside his waist.

## 8.3.8: routines for everybody; the talk plate's page-turn race
- Owner: "nobody should just float in one spot". Dave, Kade (behind the glass), the Station's watch, the Academy's
  students and the crab all have something to do now.
- The refuse-ending replay stopped at the radio with June's plate showing the Listener's last line and no replies: the
  old plate's 260 ms page turn fired after the next plate had opened. The turn is now the plate's own timer and taps are
  ignored while a page is turning.

## 8.4.0: the Squid Gun 2000 as a real item
- Owner: an "exotic speargun... shake, launch, 3 s cooldown", "kept, only damages squid for now, and replaces their net
  slot, sold for $166,666", and it should work on wild squid. Before, the story lent an invisible gun: a tap on a squid
  drew a line and the squid vanished. Squid now flee with the shaft in them instead of disappearing.
- Its first size in the hand was a quarter of true (the body's units are 100 to 1.4 m, tools use a true-size scale).

## 8.5.0: the three squid fights rebuilt
- Owner: companions drop glow sticks, the sub is unavailable, air handed over with the world held, 6-20 other divers,
  squid drag 3 m, flash and attack everyone, fights of 30 s to a minute; "it's just a quest thing... your teammates will
  support you... 30 seconds minimum... then it gets intense, a free for all... we don't want them to survive longer
  than a minute"; dying completes the step; the others finish and speak. Before: three waves he had to tap away, two
  to four followers, a death that billed him.
- The first try had the divers too spread to be on the screen, and the second ground dark and empty (they swam there
  slower than he does): they go ahead quickly now and it starts once five of them are there.
- A loss must set the step's flag before the death: the death starts a new dive and anything kept on the old one is gone.

## 8.5.1: no air or health in a fight's first half
- Owner: "how about... you don't have oxygen or health stats... I really meant the squid part"; of the two readings
  he chose the protected first half only. The air handover ("Here.") and the bandage went with it: nothing can run
  low before the free-for-all, where the bars come back and he can go down.

## 8.5.2: everything of his leaves the screen in a fight's first half
- Owner: "not just that, I mean literally the dropdown menu, the marked eye (the thing can't attack), hunters in the
  normal world can't come, and the profile, everything goes". 8.5.1 had only put the two bars away.

## 8.6.0: the endings moved out of the cave
- Owner: "it definitely shouldn't be in the cave... the important ones should be happening in open water, surrounded by
  Kade's guards"; refusing, "Kade's like, okay, fine... he goes down to get it himself... thinks he's safe... hears a
  noise, and the camera pans over, and Kade is right there waiting for him with his submarine fleet"; "it's
  underneath the buoy that no one's thought to check"; selling, "Kade finds him again and says it was the wrong word,
  you need to go ask her again", with replies that lead to her giving it or to "Kade's following you", when she
  refuses and is taken; then "the screen goes dim, and the next thing you know... you're inside the trap at 666
  meters". He chose the thing eating him there over being left alive.
- Before: refusing got him left for dead at the ambush and robbed by Ellis in the cave ("Robbed"); selling led to the
  cage with Margaret and then a betrayal at the cave.
- The fleet's first staging had the boats below and off the screen and Kade unseen: his boat is on the surface 9.5 m
  from the buoy now, the diver is drawn up under its bow, and the view sits between them.

## 8.6.1: the hearstone, the crab's house, the Old One's hoard
- The stone was a toast reading "???". Owner, with a photograph of two fish ear stones: "here's a reference image for
  the hearstone". It is one of those now.
- The cave was black water with an empty talk plate: the weakest moment left in the ending.

## 8.6.2: the story's marks are things, not discs
- Owner, with the crab's "!" circled: "don't make it a circle. Make it part of the world... a thing hanging above their
  head... it's a bit too far from their head... a bit bigger". They were the HUD's red disc with "!" and a grey disc with
  "?", 0.24 m across, 0.8 m over the head.

## 8.7.0: lanterns in place of signs, the chart's compass, soft story light
- Owner on the painted signs: "the question mark looks a bit better than the exclamation mark, but overall, I feel like
  there should be another way to show quests"; Vampire's Fall's red ring and white outline were weighed (no ground
  under most people here, and an outline breaks "nothing is boxed"); a float over the head was "a bit of a weird idea".
  Agreed: "lit lanterns work very well... make it conservative"; bubbles ("bubbles that they're making"); the chart
  "will show the main quest logo which is a compass thingy" (his picture); a radar tick.
- Owner on my lights: "a lot of lights in this game that you added looked very choppy. Like there's clearly different
  wedges of light." The flood's beams were fans painted on the picture; put through the light map they still showed
  their ten layers when wide ("the light rays individually are still quite visible"): 40 and 64 layers now.
- assets/ui/icons/quest.png (a clipboard) removed: owner, "it should not be in the game because it's AI generated". It
  was only the Quests button's placeholder picture, replaced by the game's own tile as soon as it starts.
- Dave: no sale back to him ("it's an item you can sell back to the store, like any store"); a gift, said at his door.

## 8.7.1: the ground as a body
- Owner, with a fight's screenshot: "how can we improve the look and realism of the cliffs... avoid the floating sea
  floors... maybe make it come out from the cliff and have a part back in instead of just floating there and gradient
  dissolving into the water". Two causes named: one height per metre (a ruled face, no overhang) and a fill that faded
  to the water's darkness 30 m down. This is the second; the first waits on the painted pieces he agreed to.

## 8.7.2: the lantern is a guarded light stick
- Owner: "we should use advanced glow sticks for this because they glow blue instead of this amber color, which looks a
  bit too cozy... a pseudo advanced glow stick, except maybe like 1/10 that's powerful". It was an oil hurricane lantern
  with a warm flame, lighting 8 m. (The advanced stick's light in the game is a cold bone white, not blue.)

## 8.8.0: the cliffs' faces, and rock that is not a void
- Owner: "paint the cliff faces as pieces, as a PNG... make every ledge out of the wall"; three photographs (a sea cliff
  of columns with a hard cap over a worn-back foot; a diver between two reef walls, lumpy against the blue; a drop-off
  with pale silt on its lip and long flutes down a sheer dark face). Then, of the dark inside: "I'm not super sure if
  we should have the fade outs in the parts unseen like Terraria style that we currently have now... the rock should
  not be a void". That dark was groundDark (7.9.1-7.9.3, "the ground is not seen into... fully dark"): now 42 % shade.
- The pieces are webp like the reef's (PNG would be about 5 MB for 21 pictures; these are 0.3 MB).
- Three passes on the painting before any went in the game (thorns, bubbles, ruled blocks: see the rules above).

## 8.8.1: green glow sticks; the rock's inside cleaned up
- Owner, of a fight lit amber: "make sure all lights used are not warm", then "a simpler way is to change the lighting
  of those glow sticks. Normal glow sticks become... either neon green or blue" (a photograph of party glow sticks);
  "advanced stay bone white". Green was taken. The story's warm lamps (hut windows, divers' small lamps) were left.
- With the inside no longer black the seabed textures' tile showed as a grid of dark blots; and the first bedding
  lines, ruled with upright joints, read as brickwork.

## 8.8.2: green and blue glow sticks, white light
- Owner: "I'd make normal glow sticks green and advanced glow sticks blue. Either way, they won't actually light the
  water that colour too much... their light is still mostly white." 8.8.1 had lit the water green.

## 8.9.0: the cast from the owner's own pictures; Parker
- Owner: "The portraits, you can just enter them into the game... I'll correct you if there's anything I see that's
  off"; at every step ask "Is there an outline that's too harsh?... Was one diver too saturated? Is one diver's skin
  too bright? Is one diver skewing from its original? Like is Finn's hair turning a different color". And: side by
  side with the old one in the text box the new must look "even better fitting, less AI generated, more nuanced".
- Each of the 18 pictures got its own recipe (tools/portraits/all.py), judged against the old portrait on the real
  talk plate at 844 and 667. Replaces the cut sheets of 8.3.1 (cut_people2.py, finish_people.py) and 8.3.3
  (cut_people3.py), which stay in tools/ as history.
- Tried and dropped: one exposure curve for all (Margaret's coat washed pale); a navy tint without keeping flesh out
  (her neck went blue); alpha straight from the matte (pale wisps round hair); filling every hole in the matte (paper
  showed in the diver's hose loop); local contrast on cloth (camouflage).
- Parker is the owner's: "Parker should be above Kade." He was given few words on purpose. Margaret's faces were
  swapped because the new eyes-down picture is the calmer of her two, so it is the one she wears most.
- The flood over the cage now starts at two thirds so that Parker turning it up is seen.
- Still weakest: Ellis (a flat source). June's, Ellis's and Pryce's second faces are still to come.

## 8.9.1: Parker in the frame at the ambush
- He hung 17 m back and was off the screen for the whole talk; now he is behind Ellis, between the two crew.

## 8.9.2: portrait edges settled; a thinner talk plate; the owner's submarines; second faces asked for
- Owner, of the portraits: "the edges are still more lighted... their hair edges or something don't get caught in the
  light. It looks cut out." The first pass drew the outline in and removed stray strands; he stopped it: "The pass you
  need isn't to take away hair. It's to darken hair or desaturate them or transparency them." (He had also circled
  Margaret's hair as cut off: that was the comparison sheet cropping her picture, not the picture.)
- Owner, of the plate: the new faces are less saturated than the old, "how about we reduce the saturation of the black
  text box and the buttons... they look kind of drawn, so having a texture kind of fights against that". Plate 0.84 to
  0.64 opaque, tabs greyer and 16 % see-through. The danger plate went too blue at first and was given its red back.
- Owner, of the fleet boats painted in 8.9.0: "not really 3D looking", and sent a sheet of submarines in 2.5D. Why the
  painted ones failed: dead side-on with ruled bands, one top-to-bottom gradient, wings and thrusters without
  thickness, rust sprinkled evenly. The sheet's side views are used as they are.
- Owner, of second faces: "put them into writing... a PNG of their faces, and then just write down what you need from
  it, and then just use placeholders for now."

## 8.9.3: the three second faces, flecks out of the hair, the submarines enlarged
- The owner sent second faces for Ellis (ashamed), Pryce (after the glass) and June (told Finn is dead). They are cut
  from their dark ground (tools/portraits/all.py `second`) and take the place of the stand-in copies.
- Owner: "you need to remove the white spots in these character designs too". Pale cold specks of paper inside dark
  hair are painted over with the hair round them; a patch on Ellis's crown needed the median taken over the figure
  only and wider (45 px), because the patch was its own local median.
- Owner: "for the submarine resolutions maybe you can try increasing the resolution yourself". The sheet's boats are
  about 40 px to the metre. Each crop was enlarged three times with a trained enlarger (the RDN model from the npm
  package @upscalerjs/esrgan-medium, run in the test browser; the usual model hosts are closed from here) and the
  game draws them at 118 px to the metre (it was 64, from a plain 2x resample).
- Asked, not built: the dolphin swimming across the fleet's boats with the wrong light on it (animals to keep clear of
  hulls, or be lit differently).

## 8.9.4: the cage's bars over him, the cage in the middle, submarines as walls
- Owner: "the bars should be drawn overtop of the character, and the character should be able to move around but not
  outside the cage". He was already held inside (1.2 m each way, 1.3 m up and down); but the near bars left the door's
  gap in the middle, exactly where he floats, and were drawn before him. Now a shut-door painting, drawn after him.
- Owner: "maybe move the lights a bit further up or the cage in the middle of the screen". The view holds the cage.
- Owner, on a dolphin drawn across the fleet's boats: "yes option 1" (animals treat a submarine as a wall).
- Asked, waiting on a go: in the cage he is a prisoner (no fins, cuffs in the net's place, camera, lamp and skills
  out, chained to a weight).

## 8.9.5: the prisoner in the cage; Ellis's pair
- Owner: "maybe in the cage the character is like no fins, action wheel locked, net slot becomes handcuffs, camera slot
  locked, all skills locked, attached to a weight in the cage?" Proposed as bare sockets; built as greyed faces, the
  game's own way of saying a thing cannot be used now (7.6.71: "nothing is locked, it is greyed").
- Owner sent a new pair for Ellis (first face and ashamed) that are one man; the paper Ellis is replaced.
- The cuffs and the weight are painted without a reference: openverse, flickr, unsplash, pexels and pixabay are all
  closed from the session, and Wikimedia is not to be used.

## 8.10.0: the cast's colours back, softer outlines, the owner's handcuffs, no name over a speaker
- Owner, of the portraits: Fable had changed them "a bit too much... we need to reintroduce more color and variety in
  each color". Found by setting each beside its picture on the plate: the tints of 8.9.0 replaced a garment's colour
  with one fixed hue (Margaret's coat navy, Ossie's oilskin khaki), a step to dull reds took Sid's red cap to brown and
  Ansel's auburn hair to ash, and the cloth's brushwork was smoothed to felt. The lighting (faces lifted, clothes dark,
  the light across the head) was right and is kept. A first try at warming Margaret's coat made it muddy brown with
  rusty specks in the folds: the owner's picture shows a slate blue, so two thirds of Fable's navy stays, and colour is
  only strengthened where there is light to carry it. Margaret's earlier rule "lab coats bone, Ossie a dull ochre" is
  replaced by "each person keeps the owner's colours". June stays black-haired: the owner's own second face of her is.
- Owner, of the outline pass: darkening "a bit too intense". Now it darkens about half as much and thins more.
- Owner sent a photograph of police handcuffs for the cage ("I'd use handcuffs"): the 8.9.5 drawing's square lock
  cases read as padlocks. Iron manacles were offered and dropped: at button size they read as plain rings.
- Owner: the name over a speaker in the water "looks a bit weird, and too high above her head". It is removed: the
  talk plate's name tab already says who speaks.
- CLAUDE.md had kept the 8.6.2 "!"/"?" rule beside 8.7.0's "no sign hangs over anybody": the old line is gone.

## 8.10.1: the ball and chain; the Lamp helm in the shop
- The owner sent a photograph of a man with a ball and chain for the cage's weight (painted in 8.9.5 as a mooring clump
  with no reference). First try read as a cartoon bomb (a round black ball with a ring standing up on top); the shackle
  went low on the side as in the photograph. Then in the cage the depth's veil paled it to a grey bubble: painted darker.
- Owner: June's helmet (7.38.0, from the 7.37 ending that Origins replaced) is "just a purchasable helmet". He offered
  500 pearls, then agreed it should cost more: at 500 a legendary would undercut the Seraph helm and the Abyssal skull
  (2,200 and 2,400 for 240 and 260 health), so 1,800. Renamed the Lamp helm: in Origins June's old helmet is the crab's.
- Found while answering the owner: the western limit ("a buoy line, Too far. Turn back.", 6.8; Origins' "new water opens
  three times") was never built. The east gate to the second sea (the keeper, P.wallPass) is a different thing.

## 8.11.0: the west opened by the story, travel in place of sailing, areas, pearl prices made again
- Owner: the Western expansion "should be the one that's stopping the player from going over" until the story reaches it
  (planned in 6.8 as a buoy line, "Too far. Turn back.", and in the Origins script as water opening three times). Four
  stages, three edges (x 4,300, 3,380, 2,450), opened after Ossie dies, after the squid war, after Margaret's word.
  First built as a float line on the surface and a drop rope with floats tied along it, and a two-sentence warning: the
  owner stopped it ("way too much text... what are these floating things"). Then: "just move that buoy" (the B-01 by the
  ship) to the edge, and the words "Turn around." ("Too far. Turn back." had been "choppy"; three or four words, then his).
- Owner: "do you think we even need the boat to be moving? ... if you die, you respawn at the boat. That's a good risk."
  The Margaret stays at her mooring. In place of sailing, travel points (his: "teleportation points... pay pearls...
  a loading screen... only if you're already on the surface"; "not a buoy, a blue effect over the water surface"):
  the boat, Station 7 (Dave's Haul is on the same seamount, 1,200 m down, so one point serves both) and the trench.
  Home costs the same 10 pearls (his: "going home is not free"); the sub comes only if he is in it (his). The day light
  hid the first patch of light: thin ripples of it were added so it reads by day.
- Owner: "the screen goes dim and you say new area unlocked... each part of the map can have its own area". Areas match
  the stages. The card is the talk plate's painter on a small plaque; first placed in the middle, it covered him: moved
  to the upper third.
- Owner: "the inflation in the game with the pearls is a bit intense". The cause found: packs of 1,000 pearls for $0.99
  had pushed every price into the thousands. His table: packs 200 / 1,200 (my middle step) / 3,000; helmets standard,
  exotic 300 health for 250 and legendary 550 for 1,000; pets 300 / 500 / 1,000; scrolls 50 / 300 / 1,000; revive 50-150;
  travel 10. Offered and left: coin offers tied to income ("intentional" that pearls buy little cash late). A daily
  legendary quest was offered by him; legendaries are 1 in 2,000 met, so it became "bounties" in docs/BACKLOG.md.

## 8.11.1: the area moment without a box, travel without cards, the chart's pin, the station's stray light
- Owner, on 8.11.0's area card: "you can't just use middle dot, that looks AI generated"; "a level up animation does not
  have a box around it... it just kind of looks like a train ticket". Redone in the level-up's manner: the scene dimmed,
  "NEW AREA", the name, a bone line drawing itself; the figure line dropped.
- Owner: the card popped up over the loading screen after travelling: "just the loading screen is good". Arriving by
  travel marks the area seen; finding a travel point shows no card either (its light and the chart's "!" say it).
- Owner: the chart's blue specks for travel points should be "a normal placeholder, like a location icon". An inked rust
  pin in the chart's own hand, like the story's compass, not an app's map pin.
- Owner: the water's light "should look a bit more intense... releasing particles in the air". Denser ripples and
  specks, and sparks rising 1-2 m. First tries rose 3 m into the HUD and read as rain falling upwards by day: shorter,
  bluer, lower, drifting. At night it had sunk to a few dull specks under the dark: now drawn after the dark.
- Owner, on a test shot: "why is there just a patch of light here" (a soft disc in the water east of Station 7). First
  put down to the station's round light pools; wrong (taking them out changed nothing). The light map showed it was the
  "thing to use" breathing light of the Station stores, whose mark stood 1.5 m off the end of the docking collar in open
  water (3.0.0, 7.0.13), so it showed only when he was near. The mark now lies on the collar's hatch. The owner also
  called the collar's look "very cheap" (a gradient rectangle and a flat oval): a redraw was proposed, not built.
- Owner: the stuck "Your air" lesson line in test shots is an artifact of skipping the tutorial in tests: written into
  CLAUDE.md's Testing so it is ignored.
- 8.11.2: on the chart the pins stood in a 26 px strip of sky, clipped at the top with their names cut off. The strip
  is 62 px, the pins a third larger, home's pin carries the Margaret's name, and the station's floor label goes once its
  pin names it.

## 9.0.0: the talk plate is the owner's painting; Alegreya SC is the one face
- A long conversation after 8.11.2 on why the game "lacks a soul" (docs/PLAN_LOOK.md, docs/PLAN_V9.md): the painted world
  beside coded panels, default shapes, gradients, a neutral app font. Version 9 changes the look and never the layout
  (owner: "the structure is right").
- The face: seven candidates were set into every screen (IM Fell, Almendra, Metamorphous, Grenze, Texturina, Alegreya SC);
  the owner liked IM Fell but not its old-style figures and big apostrophes, and chose Alegreya SC, for every word,
  dialogue included (Vampire's Fall: Origins sets its dialogue plain; the owner's call). Alegreya SC's own figures are
  old-style too and a canvas cannot ask for lining ones, so the font files were changed: tools/font_lining.py points
  every digit at the font's lining figure. Served from assets/fonts (no network).
- The talk plate: the owner's image tool painted six designs; he chose a rough worn edge with kelp-root corners (first
  thought thorny and gothic by Claude, then seen at full size as the sea's own), then a parts sheet. Claude cut it and
  laid it on the real plate; then toned it (owner: more see-through, less texture in the middle, the paint "too shiny and
  sharp"), in deep blue-black (chosen over slate green and neutral black). The code-painted plate and tabs are gone.

## 9.1.0: the controls' shapes
- Owner: fewer plain circles, but "the structure is right": nothing moves or resizes. After several mock-ups (rounded
  squares, petals, fish scales, a squared corner, wide round nicks: all wrong) the reference was The Wolf's attack
  button: thin, lean, deep slots in the outline, and its joystick's wide shallow bites. A slot drawn on top "looks drawn
  on"; machined into the coin's own picture (cut through, the rim's band down its walls) it belongs. The joystick's
  middle smaller and slimmer, warm grey ("a bit too blue and teal"). Empty skill slots lost the engraved "?" scroll.


## 9.2.0: the dark pass on the panels
- The owner's go: "really go into the design... not a codable one-thing pass... free rein... settle for excellency",
  and "the structure is right": every panel in place, only its look changed. The olive kit (olive steel plates, brass)
  was rebuilt from the talk plate's own painting (tools/bake_deep_kit.py: panel, a seamless board from the owner's slate
  board, well, buttons), and the stylesheets' olives moved to blue-black or warm grey at the same lightness
  (tools/deep_recolour.py). Rule replaced in CLAUDE.md: "Panels, cards and menus are olive steel" became the talk
  plate's design.
- The close cross was a worn rust-red tile with a bone X (6.4.1, 5.15.5). Red now means only danger, so it is a forged
  iron cross on a dark plate. A first try with flared round ends read as crossed bones and was redone with flat,
  chamfered bars.
- Owner, on the shop's chest pop-up: "way too small, make it bigger... too crowded... the least invasive change". The
  shop a third larger in proportion (its pearl count moved clear of the tabs), the daily gift a quarter larger.
- The chart's inside was a blue gradient sea over a flat brown gradient seabed. It is an engraving on the book's paper;
  the side tabs went from green cloth to the book's blue-black. The Sell door's flat blue box is a sunken well; the
  loading gauge's olive bezel, the fittings' bezels and the steel textures warm grey; brass variables retired.
- Rarity colours were screen colours (#5aa8f0 blue, #c27af0 violet, #f2b84a gold): re-mixed as dusky pigments.

## 9.2.1: the coins reshaped; the radar as approved
- The 9.1.0 slots, then a first fang version, were cut out of the finished coin (destination-out) and their walls
  traced with the rim's band and lining. Owner: "these aren't cutouts. These are literally lines"; "the rim's lining
  should literally draw the line... you're literally reshaping the rim... we're changing the design of the coin"; and the
  cut had left two stubs of the coin's shadow standing at each mouth. Now the coin is shaped: one baked outline with four
  fangs (one wall steep, one slanted, owner: "like a fang, not that much of a fang"), the band and lining built from its
  distance field, the shadow from its shape; the bezel and empty sockets shaped by it too. Icons and their zoom unchanged.
- The radar had been rebuilt after a context compression from words alone (a light thin rim, small ticks, the grid
  kept), not the mock-up the owner had approved. It is now that mock-up, with the depth kept as the big figure.
- docs/V9_RECORD.md written: every instruction, decision and picture of the version 9 conversation, so compression
  cannot lose them again.

## 9.3.0: Station 7's docking collar
- The collar was a gradient rectangle, a flat oval and an amber dot ("looks very cheap"). Owner: it should look 2.5D,
  solid, in perspective, intentional, never geometric shapes; references the Aquarius habitat and a habitat in a tube
  frame. Now modelled and lit in tools/bake_collar.py (a numpy ray-caster: capped cylinders, spheres, swept tori) and
  baked. First bake: rings of swept spheres read as bead chains (packed closer), the hatch face fell black away from
  the key light (a fill from the viewer's side added), and it was brighter than the module it is welded to (toned).

## 9.4.0: the world's distance and weather by story
- The far-seabed layers (render.js drawFar, since the early versions) were the seabed's shape raised 30 m and 70 m and
  filled with one flat colour: a hard edge across the screen (the diagonal band the owner circled at 70 m) and a flat
  navy over the kelp. Now haze: one fifth as strong, built from eight stacked faint fills so it thickens in over 15 m.
- The painted far kelp forest had been switched off on phones since 5.3.2 (for speed) and the game is phone-only, so it
  never showed: on now, both layers. The back kelp stand is drawn a little into the water and the near blades take the sun.
- Weather: the sky's storm deck existed (g.storm) but nothing set it. main.js weatherWant chooses it from the story's
  step, a recent death and the thing's mark, crossfaded over ~25 s. The storm's swell trimmed (the Margaret rolled ~12 deg).

## 9.4.1: the weather's skies
- Overcast and storm were a dark gradient laid over the fair clouds. Now baked decks (tools/bake_skies.py, band-limited
  spectral noise, lit by the change of density upward): first bake had one giant block (the noise's largest scale
  dominated), the second looked like embossed foil (crisp lit rims round every hole); third softened. The sea under a
  storm stayed bright turquoise: the day now dims more with the weather.

## 9.5.0: the shops' websites, one terminal, each its own face
- The three sites sat in cream, grey and khaki gradient bezels. One baked terminal housing now (worn steel, recessed lip,
  screws, a dull amber lamp in its foot). Faces: Margaret (owner), Finn (owner) with an empty frame after finnGone
  (agreed: the store still sells), Dave's own drawing. The Station's stamp first sat behind the pictures (lifted).

## 9.5.1: the shipyard as a place
- Owner (call): no website for the yard, plain Buy, the next sub hanging at the yard on its winch line, switching back
  to owned subs at the yard. A nine-metre hull cannot hang from the barge's small jib, so it rides alongside on the
  line. "Had it" became Use (economy tlv('tHull') honours P.subPick; buying always follows the best owned hull). The sub
  page's Buy sat below the fold: moved into its top bar.

## 9.6.0: old coins as the pity system; the Old One never a shop
- Owner (call): keep old coins as the pity system, the Old One's things laid in the cave, tapped to observe, never a
  shop; cut the cave's animal trade and Reliquary. Found: the 3.0.0 cave panel (Trade, wares, Reliquary) was already
  unreachable since 6.1.8; what the player met was a shop card at the lure listing all three things. That card is
  gone; each thing on the table is tapped where it lies. Chests gave one coin by a 2-50 % chance; now always a few.

### 9.6.1: the sub's rooms baked
- The tank room's two hatches were flat discs with gradients: now solids ray-cast once (tools/bake_hatch.py), the
  wheel a separate picture so it still turns; sized so the room's name round them stays clear and, on a narrow phone,
  never past the screen's edge (they were cut off at 667 x 375 before).
- The tank's surround was two flat grey rectangles and a row of dots: a baked steel frame (tools/bake_tankframe.py),
  its outer edge rounded over, hex bolts with rust weeping from them, a step down over a black gasket; each side gets
  a whole number of bolt lengths so none is cut.
- The chamber room's prices were cream rounded boxes, an app's button: now the supplier's card tag (as the large tank's
  work order) hung from the bracket by a string, the price typed large across it. The next one is full strength, the
  rest dim, as before.
- The tank light switch's plate was olive: warm grey; its pilot light bone by day (it was yellow).
- The pearl store's packs, which overflowed the panel, are wide rows; the helmet buttons were the browser's white.

### 9.6.2: the far kelp's stalks joined up
- Owner (a photo under the boat): "I see some parts of disconnection". Cause: the painted far kelp sways by being drawn
  in 48 horizontal strips, each slid sideways by its own amount, and the phase jumped 0.6 between neighbours, so on a
  phone a strip was about 25 px tall and slid up to 5 px from the next: every stalk broke into steps. Now the strips are
  2 screen px tall, meet on whole pixels (overlapping strips would double the see-through parts into lines), and the
  bend runs smoothly once up the whole stand; only the strips on screen are drawn.


## 9.7.0 The dialogue, again (owner)
- Owner: "you don't talk in sentences. You're talking periods, you're talking structures... Characters need their
  personality, but don't overdo them... Disregard all lines... relook at every single line and think about coherency.
  That's the most important thing." Every line in js/story.js (STORY, SCENES, IDLE) and Dave's door lines were written
  again as people talk: whole sentences that follow from the line before, personality now and then. What happens,
  every choice and flag is unchanged. Fixed on the way: Dave said "give it here" after the first fight and then "you've
  still got my gun" before the second (the game takes the gun back between fights): now he hands it over again; Finn's
  helmets line now says whose helmets they are; the Listener's "she" is named as the radio; June's "You're one of
  them" (read as the Station's people) is "You're one, aren't you?".
- The rules replaced (ORIGINS_VOICE.md 8.3.2-8.3.6): one clipped statement a plate; "a turn in a line is a second
  plate"; "..." rationed to a dozen; "no neat closing lines"; each person punctuating their own way as a rule. They made
  everybody talk like a telegram. CLAUDE.md's "Every line is somebody's own" and "A line is spoken, not listed" are
  replaced by "People talk in real sentences, coherence first".
- Owner: "make them appear word by word as a natural person would say it... a bit faster", not "letter after letter...
  at the same speed". ui.js wordsIn replaces the letter-by-letter typing on the talk plate and at Dave's door.
- Six lines took three rows of type on a 667-wide phone and stretched the plate; each is two plates now.
- The kit mock (owner): "HP +620", not "Health 620"; a fin's lower air use is "Efficiency +6 %", not "Air -6 %";
  nothing in all capitals, mixed case in Alegreya SC so the real capitals stand taller. "Skin of the Old One" is
  "Forgotten Armour" (owner: too long; spelt like the game's "Shark armour").
- Weather (owner: "I feel like dying won't overcast. It's mainly for the quest parts. It should be used rarely";
  earlier "wait until a player goes in the water or dies... half a minute minimum"): no overcast after a death (it was
  four minutes) or while marked (it was 0.45); the storm steps cut from ten to five (o_thursday, o_bottom, o_ask,
  o_ask2 and o_oldone dropped); a new weather waits 30 s and turns while the sky is out of sight (it turned over about
  25 s wherever he was).
- The clear fixes of the v9 plan, part 1 (owner, in the v9 review): the profile stayed off screen when the Old One's
  card opened while the marked eye stayed on ("the profile disappearing when a card opens... make the mark part of the
  profile"): small cards now keep the HUD, and the eye goes with the plate. Banners waited for nothing and ran over a
  page's title: they wait while a room or card is open. Fixed tilts removed from 54 CSS rules (the shipyard's cards and
  stamps, the journal's photos and tape, the websites' stickers, the quest tag, the book's -0.6 degrees) and from the
  canvas (the Old One's things, the paper tag's -0.03 rad, the bag's brass tag). The marked eye's iris went white-gold
  to orange to red; now hot red to blood. The lamp mixed toward orange under dread (BEAM_DREAD), so it read white at
  one depth and blue at another; it keeps one colour and dims by up to 45 % instead.

## 9.8.0 Rarities, type and card figures (owner)
- Rarities (owner, over several messages: "Common grey, Rare green, Unique ... purple"; exotic and legendary swapped;
  mythical the brightest "starlight"): item_data.js RARITY renamed and recoloured, the code's keys kept ('uncommon' is
  Rare, 'rare' is Unique). The old colours were dusky pigments (sage #8aae7c, slate blue #6f9cc8, greyed violet
  #a987c6, burnt orange #cf8a4a, oxblood #c4503a); the CSS's rarity variables now live once at :root. Legendary sparks
  went from old gold and ash to sky blue; scroll cloths followed (rare plum, exotic cornflower, legendary near-black
  with a sky-blue band, mythical deep blue with starlight; mythical was oxblood).
- Type (owner: "for all ... text in the game even titles ... the real capitals get written bigger"): 165 CSS rules set
  text-transform: uppercase; all now none. Canvas words that were written in capitals (Grip, Air tank, Glow stick, the
  trawl's state, Tidewarden, the chart's names, the area and chapter cards, the diver's name on the plate) are mixed
  case. Painted signs and stencils in the world keep their capitals: a sign is a made thing.
- Card figures (owner): suits show "HP +x" first; fins and suits "Efficiency +x %" for the air they save (it was
  "Air use x0.94"); the profile's Health is HP; a helmet's line is "HP +300".

## 9.9.0 Shops are places, in the kit (owner)
- Owner: "you don't buy from people. You would buy from the people's shops... Margaret's Hut, Finn's Station, Dave's
  Hall... the people's profiles show on the corner"; "make selling only from the shop... remove with a garbage can...
  the computer can just be decoration"; "we shouldn't have the sub displayed in the water". The three websites
  (Bayside Marine Supply on the cabin computer, Station Stores, Dave's homemade site, each in the old terminal housing
  of 9.5.0) became one shop screen in the owner's steel kit, opened at the place: Margaret's Hut at her pod's round
  door, Finn's Station at the collar, Dave's Haul from his door. The cart, the wishlist and the product pages went with
  the websites; Buy buys at once. The cabin's computer is furniture. Gear is sold only in a shop; the bag has Throw
  away. The ask-first rule for selling moved from Unique and up to Exotic and up (owner: "exotic and above").
- The tutorial's buying lesson goes down the anchor chain to the hut. The first tank holds 20 s and the hut is at
  30 m, so at the hut's door he breathes from her pod (the air refills as at the surface). Her pots beside the hut took
  the F mark first now and then and the tutorial filtered it out, leaving him at the door with nothing lit (found by the
  phone test, which drowned there once): the door now comes first.
- The tabs: Bayside had nine tabs, too many for the 667-wide phone; traps went under Supplies and the trawl
  nets under Nets.
- The yard's next sub on the winch line (9.5.1) is gone; the barge opens the sub page.

## 9.9.1 The shops, corrected (owner)
- Owner: "margaret overlap, empty space above every single character": the portrait sat over the stock's frame and was
  scaled to a box with room above the head. Now it has its own column, as tall as the screen, cropped from the back of
  the head (the faces look right, toward the stock), and never reaches the stock.
- Owner: "way too many tabs. make a fixed amount of tabs for every store... 5 max": For you, Gear (suits, fins, air,
  bags), Nets (hand and trawl), Cameras, Supplies (and traps); the same in every shop, empty where a shop has none.
  Dave buys moved to his Sell side as a second tab, "Your finds".
- Owner: "dave is still this terrible design. are you sure we didn't decide on an improved dave design?" Yes: his
  portrait from the owner's cast (dave2.png) was prepared in 8.9 and held back ("Dave keeps his own drawing until the
  owner says"). It is used everywhere now, and his door talk is on the story's talk plate (the old box drew the old
  figure into its own plate).
- The marked eye could show alone when the plate was away for another reason (a talk, a lesson): it is now drawn only
  while the plate is.

## 9.9.2 (owner)
- "on dave there's some white specks i need you to make brown like surrounding hair": the paper's pale flecks along his
  hair, beard and shoulder. He was on the pale-haired list (tools/portraits/all.py PALE), which the fleck pass skips;
  his hair is brown, so he is off it and his portrait was made again (only the outline changed).
- "place the item names inside their box, and the commons should have names too": a name above a well read as the
  caption of the row above. Every name is inside its own well now, commons too, two lines for a long one.

## 9.10.0 Item names, the conservative pass (owner)
- The owner: shorten all names, then "it shouldn't sound so random... most of it should still be net camera etc... less
  generic, more unique and powerful as rarity increases", then "No it shouldn't be random at all. You need to look at the
  design of the current items, and decide if shortening it is enough or if it should be a different name... Or maybe u
  should give me a pdf", and finally "do a conservative pass first, doing the definitely needed shortenings. Then make a
  pdf with images and names for items u feel unsure about".
- Done (145 names): years dropped ("Frogman's drysuit, 1944" is "Frogman's drysuit"); the website-era company dropped from
  every chest item ("Greywhale Shearwater specimen bag" is "Shearwater specimen bag"); 'Plus' alone read as nothing and
  is 'Tide'; set pieces say tank and bag ("Bathysphere 1934 cylinder" is "Bathysphere tank"); "Bathysphere observer's
  woollens" is "Bathysphere woollens" and "Galathea expedition wetsuit" "Galathea wetsuit", the two still over two lines.
  Before, 34 names ran to four lines in the shop's well on a 667 x 375 phone; now none passes two.
- docs/v9_record/item_names.pdf: the doubtful ones with their pictures and a code each, for the owner to name: chest
  models (M, U: one word renames up to six items), sets (S), shop items (D), exotics (E). The full list of changes is
  at its end.

## 9.10.1 Four shop tabs (owner)
- The owner: "change this to for you, gear, nets, supplies (gear includes cameras) - and for you never include
  supplies", then, after the 9.10.0 names, "the shop tab with 4 tabs make sense". Cameras moved under Gear (after the
  bags); For you already held only gear and nets. (9.9.1 had five tabs with Cameras its own.)
- The buying lesson's line was written over the shop's "Margaret's Hut" plate; while a lesson's line is up the plate now
  steps aside (its place kept) and the line stands there, unboxed.
- tools/tests/phone.cjs puts him at the hut's door for "Swim down to Margaret's Hut" (the step lived only in a scratchpad
  copy and was lost with a container); both sizes reach the sub trip again.

## 9.11.0 The item names invented (owner)
- The owner: "do you want to try giving it a go and invent those names if necessary for the items?" (after agreeing with
  the lean in docs/v9_record/item_names.pdf).
- The pictures were looked at first: the items of one chest model differ in colour, so a model word cannot describe a
  look; it names the tier. Rare (green) chest models: Coastal Kelp, Field Brine, Sport Surge, Reef and Tide kept. Unique
  (purple): Bosun Wreck, Corsair Murk, Gannet Pelagic, Halyard Rime, Lodestar Gloam, Mariner Silt, Meridian Benthic, Petrel
  Seep, Sentinel Basalt, Shearwater Shale, Sounding Deepline, Spindrift Blackwater, Tern Cinder, Voyager Vent, Wayfarer
  Sunless. Skill, area and legendary words were kept out (no Shoal, Trench, Abyssal...).
- Sets: Harbour Patrol Blue Watch, Kelp Runner Wrack, Reef Keeper Coralline, Night Shift Lamplighter (for what each does);
  the four exotic expedition sets kept.
- Shop items: Bayside Pro (the old shop's name) went: Margaret's hoop (beside Dave's own hoop), Deep-green blades, Padded
  specimen case; the clearance diver's rebreather suit is the Minesweeper's suit (two clearance divers' suits read as one
  thing); Dave's steel 100 and 130 for "refilled".
- Exotics keep their expeditions, but Vitiaz is Mariana, Dana Sargasso, Siboga East Indies and Meteor Sounding (its echo
  sounding of the Atlantic); their descriptions still name the ship.
- Found on the way: the painter chose an exotic's era and engraved its plate from the name at draw time, so 9.10.0's
  shortening had taken the years off the plates and these renames would have changed looks. Every item now keeps
  `baseName`, and gear_art.js eraOf reads it.
- Margaret's first talk said "The hut is off limits" while her shop is at its door: now "Trade at the hut's door all you
  like, but the inside is off limits."

## 9.12.0 The agreed fixes (owner, the Q&A and FOR_OWNER answers)
- The diver is "he" or "she" by the creator in every line about him or her ({he} {him} {his} in story.js, main.js
  withPron); the Hunters and Dave called a woman diver "he".
- No dates in the dialogue (Thursday, Tuesday, March, April, the spring, eleven days, nineteen years, six years, the 19
  mm spanner): "tomorrow", "for ages", "a while back". Margaret's log is "worth more to me than this boat".
- After Ossie Margaret learns what the diver is from what she saw ("I saw you go down after him. You didn't come up."
  ... "Don't you ever do that again. Who'd pay me?"), replacing "You've died on my reef"; on the path where he followed
  Ossie she answers "Attacked?"; the cage's window joke is "You've come a long way down to see an old woman."
- The Old One's stone asks first for exotic and up. Nothing can overfill the locker: every "Locker full" toast is now a
  flat card with one OK, given before anything is bought, opened or taken.
- The joystick is hidden until the thumb lands. Empty bag slots show an engraved outline of a starter piece.
- tools/tests/talkfit.cjs measures every story line on the real plate (the scratchpad's benches were lost with a
  container); main is fast-forwarded every version (owner: he never uses it).

## 9.12.1 The talk plate's kinds of line (owner: "the text box isn't just a text box")
- Narration ('N', second person, no bust or name), the diver's thought ('T', under the diver's name, dimmer), the Old
  One's hieroglyphs ('G', its signs carved above what the diver understands). An empty name tab no longer shows.
- The hieroglyphs: 65 signs cut from Noto Sans Egyptian Hieroglyphs (OFL) into a 27 KB font, named by meaning in
  js/hiero.js (the sail is breath, the scarab "come into being").
- Empty slots' outlines centred (owner: "make sure these icons are centered"): another rule had forced every slot picture
  to 74 px, and the pictures sat off-centre in their own canvases; each outline is now trimmed to its shape. The camera's
  outline is the housed camera, whose lens reads.

## 9.12.2 The dialogue, pass two (first part)
- Margaret's first talk opens on narration ("A woman is working by lamplight at the door of a round hut in the kelp.");
  her $100,000,000 is meant and never let go ("I'll put it on my slate... That doesn't mean you don't owe it."; an idle
  line reminds him). After Ossie she "looks at you as if she's seeing a ghost."
- The word is written on brown cloth at her door (owner: "margaret should not invite you in. listening line is dumb"):
  "*Open it*" or "*Leave it*" (the talk ends and plays again on the next visit: converse 'y?'), HATCHETFIH in charcoal,
  then "What's that?" and the view pulls back to a small two-seater slipping away from behind her hut (converse 'E',
  main.js storyBeat 'watcher'). Ellis: "The one she showed you on a bit of cloth, at her door. One of ours was watching."
  The corrections are made on the cloth ("She crosses out the end of the word and writes it again: HATCHETFISH.").
- The crab is silent: narration, words scratched in the sand ("It leaks. Bring me something better."), the diver's
  thoughts. The Old One answers in hieroglyphs the diver somehow understands. Finn: "He sends divers down to see if any
  of them comes back from the dead." June: "Please go after him. I can't." June keeps the shipyard and lives on the
  island. The hearstone is named.

## 9.12.3 The talk plate solid and calm (owner: "the blue looks a bit too hollow... too much texture towards the middle")
- tools/bake_talk.py made the board 74 % opaque and only partly quieted its stretched texture: now 94 % and much calmer in
  the middle (blur 16, 92 %), the frame's metal untouched. The plate casts a soft shadow, so its edge sits on the water
  (it looked cut out). The "harsh cutoff" in the owner's picture was partly my sheet of stacked crops.

## 9.12.4 The name tab and replies solid (owner: "you can see the borders beneath")
- The name tab and the reply plates were baked 85-92 % opaque, so the plate's frame showed through them: now solid.
- A reply over 22 letters was cut short (one line was all a reply plate held): over 26 letters it takes two tight
  lines inside a slightly thinner rim, smaller type from 17.

## 9.12.5 The talk plate in VFO's shape language: a mock (owner: "too many rectangles")
- From his VFO dialogue screens (owner_vfo_7-9): one silhouette, a thin rim with the ornament in the corners, a name tab
  and reply tabs that are trapezoids growing out of the plate's edges, colour in the words. tools/bake_talk_thin.py cuts
  them from his own plate: box_thin (the grey band turned to board, the kelp roots kept only in the corners), tab (the
  name, its board flowing over the plate's rim), tab_raised and tab_down (replies standing on the bottom rim inside the
  plate). In css behind #storytalk.v2, side-blue / side-red for the name's colour (owner: "it's mainly the color of the
  text itself"). Not live until he says.
- Fixed: three replies on a small phone cut a medium one short (it wraps now); with no name set, "[name]" at a sentence's
  start read "diver" in lower case.

## 9.12.6 No side colours; danger in deep blood-red words (owner's markup of the mock)
- He ticked the current plate and crossed the mock's coloured names and its salmon "red": the plate keeps its shape,
  the two sides get no colours, and danger is deep blood red in the words only (from VFO's own red, about #e03636 on a
  dark row), never on the board. The oxblood board, the danger name tab and the red reply plate are retired.
- The VFO-shaped mock (box_thin, tab) stays in the repository behind #storytalk.v2, unused.

## 9.12.7 Quotation marks for the word itself (owner: "use quotes in the text where it makes sense eg “hatchetfih”")
- The reply “Hatchetfih.”, the word on Margaret's cloth (“HATCHETFIH”, corrected “HATCHETFISH”) and her "It's “hatchetfish”."

## 9.12.8 No dark ring round the portraits (owner: "a dark outline around some of these characters")
- Measured: the outer 3 px of Ellis's portrait were 38 % as bright as just inside (the cut from his dark ground and the
  edge pass's darkening), June, Dave, the Hunter about 53 %, Kade 67 %; and the bust's drop shadow thickened it on dark
  hair. tools/portraits/rim_lift.py lifts the rim toward the inside's colour (wide enough to reach thin loose strands);
  the bust's shadow is gone. Hair strands and their thin alpha are kept.

## 9.12.9 The opening; the sky and the far kelp (owner's markups)
- A new game opens on black with three lines ("A notice on a harbour wall: diver wanted, gear provided. / Nobody else
  answered it. / The boat is called the Margaret."), word by word, a tap to hurry; the black lifts while the view comes
  down out of the sky onto the boat; then the tutorial's welcome (ui.js opening, main.js OPENING).
- The sky (owner: "Sky needs fixing"): his realistic cloud picture kept (the soft band, assets/sky/clouds_mid.png) and
  drawn large and low so it fills the sky (owner: "use the realistic sky clouds png but make it fill the sky"). A baked
  cumulus of my own was tried and rejected ("too close, too boxy rounded and glossy. I prefer the realistic background
  clouds"). The day sky a faded teal-blue overhead and warm cream at the horizon (his nostalgic skies).
- The far kelp (owner: "slightly too thick, too transparent, too similar"): the original stand kept (every node a blade,
  curved stalks: a sparser rewrite read as "blocky and rectangular", bare stalks); stalks a little thinner, the haze less,
  each plant its own height, curve and shade, the tallest stopping under the surface.
- The surface's bright line no longer runs across the Margaret's hull. Narration added where a scene opens (the barge,
  the landing, the Station, the Academy, Dave with the gun, June at her door, the Haul, the radio, Pryce after Finn).
- Seen and not yet fixed: the Margaret's hull below the waterline is as bright as above it (no water over it).


## 9.12.10 The hull under the water
- The Margaret's hull below the waterline is veiled in the shallow water's colour, thickening with depth (render.js after
  the boat): it was as bright as in the air, so the boat looked pasted on the sea.

## 9.13.0 Item names in Vampire's Fall's pattern
- Every item renamed (js/item_names.js): a plain thing plus one word of character whose kind says the rarity (owner:
  "Platelegs of dawn", "northern greatsword"; the pattern he called "great"). It replaces 9.11's model words (Kelp,
  Brine... Wreck, Murk, Sunless) and named list, and 9.10's expedition names on the exotics. Why: names should be
  understood at a glance and grow with rarity, never random or learned (the owner struck Canopic Jar, Snare, Hold).
- The previous names were: see docs/v9_record/item_names_v9.pdf, which shows each beside its new name.
- Three names changed after looking at the pictures: Steel Pole Net (a wooden pole) to Weighted Pole Net, Iron Tank (a
  steel cylinder) to Thick Tank, Bent Pole Net (a straight pole) to Worn Pole Net.
- The shop's ground is see-through (0.88), so the HUD's depth figure and radar showed faintly behind its close cross:
  the HUD is now hidden while a shop is open.
- tools/tests/namefit.cjs measures every name in the shop's real well.

## 9.13.1 The skill cast
- Every skill now takes 1.5 s to heat up (owner: "all skills really take 1.5s to heat up and then happen"), the world
  running: the button shakes, the screen darkens, hieroglyphs of the family pulse and break into the skill's burst
  (js/skillcast.js). Counts by tier with a pure family one fewer (the owner's note read as: tier sets the count). The
  first try drew the signs as thin outlines, which read as clip-art icons; they are now a heavy stroke in a soft halo
  of the tier's colour with a bright core, and the row is centred as a whole (two mythical signs sat lopsided).
- Rebirth shows the ankh (life) and the scarab (coming into being) in the black of the wake (owner: "maybe the
  rebirth will also show heiroglyphs").

## 9.13.2 The deep's dangers
- Cold, the small things in the dark and the abyssal voices (owner's answers to FOR_OWNER Q8; js/deepdanger.js). The
  owner's 700 for the voices is flat, as he chose ("flat 700 good"), though a diver has 200-1,500 health.
- The voices strike the sub in practice: no suit goes below about 1,300 m.
- A first "So cold." beside him broke "Earl never speaks"; the cold shows only as frost on the health bar.
- The serpent's shadow took three tries: drawn on the dark side it was never seen; then in additive blending it added
  nothing; then a solid black ribbon read as drawn. Now it is faint, its outline uneven, sliding away along the beam.

## 9.13.3 The old coin's face, the Log as a quest page
- The old coin carries the loading screen's hatchetfish in a cartouche (owner, Q18), struck in relief rather than pasted
  on: the first bake was sandpapery (the painting's scales), the second a blob (no eye); the third adds the eye as a
  ring and the belly's lights (found in the picture's own bright spots, only along the belly: the flank's scale
  highlights had come up as pimples).
- The Log became VFO's quest page inside the journal: a list and a papyrus note. Global button styles painted the rows
  as navy plates with white embossed words; the rows are forced back to the book's ink.
- The HUD's depth and radar showed under the book's tabs at 667 x 375: every room now hides the HUD (9.13.0 did the
  shop only).
- Settings: the switches are the owner's painted steel switches (his kit sheet), replacing the plain round-knob web switches.

## 9.13.4 The Osiris statue test
- A colossal Osiris for Sunken Sand, modelled and ray-marched (tools/bake_statue_osiris.py), judged in four rounds
  against two museum photographs: a squat jar with rabbit ears; a dome on a column; the crown floating over a small head;
  then the crown on the head, the collar, the diagonal crook and flail. Shown in the world at 2,634 m by a test hook.

## 9.13.5 June at the yard
- June stands and walks on the shipyard barge's deck (she keeps the yard from the start); home on the island only when
  the story calls there. Her idle lines are the yard's. The barge got the Margaret's underwater veil and the surface line
  no longer crosses its hull (found stepping back from her screenshot).

## 9.13.6 The Old One in its rock
- The legend's drawing set into the cave wall: a baked basalt relief with a mouth cut to the drawing's measured outline.
  Three tries at the stone: vertical streaks (bark), even cells (crocodile leather), then few mixed blocks with broken
  cracks. The first in-game shot showed nothing: the cave is unlit, so the lure and the eye became lights. Two lure bulbs
  had always shown (the drawing's own and the long one); the stone now covers the drawing's.

## 9.13.7 The radar's rim toned down
- Owner: the rim was "a bit too bright compared to the other parts... popping out". Its 22 near-white ticks (82-95 %)
  and light edge made it the brightest control, and it never dimmed with depth as the buttons do. Ticks now greyer bone
  at about half strength, band and edge darker, the rim dimmed with depth (1 - 0.28 by 820 m). The glass, rings, sweep
  and the thing's dot unchanged.

## 9.13.8 The water's lines and boxes
- Owner: "horizontal lines in the water"; then, on the enhanced picture, "boxes and weird rectangles". Cause: phones ran
  the light map at a quarter of the world canvas (142 x 80 on a 667 x 375 phone), stretched with fast smoothing: each of
  its pixels became a box about 9 screen pixels wide, and the light's 8-bit steps became stepped diagonal lines. Now half
  on every phone (four times the pixels) and stretched with careful smoothing; the enhanced picture's noise fell 60 %.

## 9.14.0 The light on the graphics chip
- docs/PLAN_GPU_LIGHT.md. js/gl_light.js speaks the light map's own 2D operations on WebGL (stencil-filled paths,
  per-pixel gradients, half-float gathering, a dithered output), so buildLightmap is unchanged. Compared frame for frame
  with the 2D light (tools/tests/lightcmp.cjs): day at 15 m, the lamp at 600 m, the dark, the sub at 1,800 m, glow sticks,
  Flare, the Lighthouse, the thing near: mean difference 0.2-0.7 of 255, by eye the same.
- First run drew black: the output texture was still bound while gathering into it (a feedback loop WebGL refuses).
- The speed cannot be measured here (WebGL runs in software on this machine, where the GPU light is slower), so the
  phone chooses: it times both in turns in its first seconds and keeps the GPU light unless it is >10 % slower.

## 9.14.1 The app wrapper
- app/: Capacitor 9.1.1 with the iOS and Android projects, landscape only, the game's icons, the game copied in by
  tools/app/build_www.sh (docs/PLAN_GPU_LIGHT.md part two; docs/RELEASE.md has the steps). The CLI needs Node 24, run
  here through npx node@24. Not built here: iOS needs a Mac with Xcode, Android the Android SDK.

## 9.15.0 The tunnel chain: its steps and lines
- Ten steps between o_defend and o_bigone (docs/PLAN_TUNNEL.md), written to the voice rules; every line fits two rows
  (talkfit 424 lines, one cut down). Both of Margaret's branches played through to the trench's mouth by a test that
  follows whatever the current step asks. The guards' line holds from Dave's errand until the door is open.

## 9.15.1 Margaret's carved stones
- Three broken limestone blocks (tools/bake_stones.py: a height field, the signs incised from the game's hieroglyph
  font, wandering edges that only ever lose stone, angular chips, a soft silt stain at the foot; dots of crust read as
  camouflage and were taken out). The world's picture is bedded in a low sand mound; the held-up picture (`_held`) is
  the stone alone (the sand had shown as a pale block under it).
- The reef wall is too steep from 60 to 130 m for anything to lie on (a metre down for under a metre across), so each
  stone sits on the crab's rock ledge off the wall (origins.js placesOf, `shelf`), its root faded into the rock over a
  metre (it stood over the leaning wall as a cut edge). temple.js veiled() keys a painted canvas by its own id: a canvas
  has no src.
- Found within 2.4 m (it was 3.6 m, which held the stone up before it was in view); the world holds, the view comes in,
  "Carved stone, n of 3"; the third ends Margaret's errand. Played through to o_bigone.

## 9.15.2 The doorway below the Haul
- The east wall there is sheer (about 50 m down for each metre across), so a doorway cannot sit on a slope: it is cut
  in a buttress standing out of the cliff, face to the viewer, as the Old One's face comes out of its stone.
  tools/bake_door.py: columnar basalt (the cliff's own kind at that depth), the dressed doorway with its incised jambs,
  torus, fluted cavetto and winged sun. First tries: Voronoi blocks read as crazy paving; flat two-tone columns as a
  wooden fence; pointed column tops as thorns; noise spalls as camouflage. Columns now lean a little, soft arrises,
  curved cross-fractures, blunt broken tops, few large spalls. The winged sun: flat triangles read as clip-art; now a
  straight upper edge, a lower edge rising to the tip, three tiers of feathers, two cobras.
- The net (temple.js drawDoorLiving): a perfect diamond lattice read as a chain-link fence and a run lighting a whole
  row as a scanner; now jittered knots, sagging threads seen only near lit knots, runs as points travelling down them.
  The diver is held at a giving line (a velocity clamp alone let him slide across the 2 m opening); the stick's intent
  (g.lastMove) is the push, since a clamped speed reads as not pushing. Knots behind his body are hidden.
- Found by the screenshots: a level-up opened in the middle of the tear (levelMoment now waits for g.doorBreak and
  g.doorGo); the door's code stopped once the step changed (originsTick returns on a step not taken: the block moved
  above that); the temple's exit was inside the west wall (now in the water west of the wall's face at 1,560 m).

## 9.15.3 The tunnel
- The world's ground is a height field (one height a metre): it cannot hold a passage with a roof, and the straight line
  from the door to the temple falls 310 m in 200 m. So the corridor is its own place, laid where the seamount is solid
  (at 1,250-1,270 m it is rock from about x 3447 to 3627), and everything else is the world's own drawing: his body,
  his lamp, the light map, the dark, the snow. Only the ground's push-out is replaced (player.js), by the corridor's
  floor and roof. Both ends are fades (east to the door, west to the temple), as the plan said.
- tools/bake_tunnel.py: a descending tomb corridor's wall (KV corridors), drawn sheared so the figures stand upright.
  First bake: flaked patches as dark stains (now shallow rough scars) and fallen blocks as slivers (the corner chip had
  the wrong sign and cut most of each block away).
- Found by the screenshots: the reef's near bank is drawn at the screen's foot wherever he is, so corals stood on an
  invisible floor under him (off in the tunnel); the picture veiled for its real depth was dark before any light fell
  on it (veiled as 90 m now); a light in the map falls off linearly, so each fire is a near pool and a wider fill, the
  fill set down into the corridor (it lit the rock over the roof).

## 9.15.4 Sunken Sand
- The hall is a room of its own in the rock behind the west wall (as the tunnel), and the temple's face stands face on
  in the open water at the wall (as the doorway below the Haul): the side view cannot show a doorway cut into a wall any
  other way. The route: tunnel, hall, great doorway, the face; and back by the gateway.
- The plan named four seated colossi after Abu Simbel. A seated figure modelled from nothing would not meet the bar on
  the first try, so the four are the approved standing Osiris (the Ramesseum's Osiride pillars are the precedent); the
  owner is offered seated ones made from his pictures as the alternative.
- Found by the screenshots: plain black doorways (now framed, with a lit reveal); ruler-even rock stripes and repeating
  cross-joints reading as fence and brickwork (now uneven columns, one break at most); an empty gap above the gateway
  (rock round everything now); the hall black from the floor because its fires were above a 10 m view (a room's camera,
  level with its middle and a third wider); the façade invisible at 1,560 m (the guardian's light in its carving, and a
  faint blue light on the towers); a push toward the wall to go in also caught divers swimming past (the hand now, as at
  the hut's door; its light-lift kept small and faint).

## 9.15.5 Sunken Sand lit
- Owner: "all being dark i say no, it should be lit up like a ancient egypt pyramid still". The tunnel, hall and front
  were left in the dark of 1,250-1,560 m with only their own fires and the lamp; now each has fire-stands (the hall four,
  the front six, the tunnel six) and a broad warm light, and is drawn unveiled. First try kept the veil: warm firelight on
  blue-green stone came out grey-teal with a green cast. The stone was baked a cool grey-beige; it is warm sandstone now,
  after the owner's temple pictures. The Osiris statue's baked sand drift read as pale puffs in the light; it is drawn
  sunk past it.
- The owner: the temple's art is "not bad, but not on par just yet"; later he may ask for reference images to be followed
  or for generated pictures of his to be cut and baked in.

## 9.16.0 The tunnel as a cutaway; Sunken Sand's stone, carving and light
- Owner, on the tunnel: "just a rectangle, it's just slanted, the rock around it is just a flat texture, and... the
  things above the light is just a black shadow". The causes: one strip of constant height drawn sheared; the world's
  own ground fill (meant as a skin under the floor) filling the screen round it; soot baked heavily over each fire with
  the dark rock beyond. Now a cutaway of a rock-cut tomb passage (stairs, gallery, doorway, chamber, a roof fall, a well
  shaft, a lower corridor) whose shape the bake writes to tunnel.json for the game; rock in section round it fading into
  a dark fill; pockets lit from within. Played through by a test holding the stick: 75 s from door to hall.
- Owner, on the light: the cool blue-grey of 9.15.5's first try "looks cool... less cozy"; the gold went (it also broke
  the palette's "no bright gold"). The green was warm light on a blue-green tint: the tint is blue now and the fires'
  fill near white.
- Owner, on texture and carving: "flat", "not just an outline", "more faded... a bit of color". Shallow carving with no
  shade in its recesses, one even stone colour, and figures cut as grooves darkened with dirt. Now raised relief with
  faded paint (after Seti I's temple at Abydos), blocks, worn arrises, stains, damp, and deeper shading. Tries that
  failed on the way: Voronoi rock (crazy paving, again), ruled bed partings (wood grain), round plaster scars (leopard
  spots), raised glyph lines (still outlines: the font draws figures as line art, so they are filled into bodies now).
- The door, tunnel and gateway ran inside the story's per-step code, so they stopped once the story had no step left;
  they run in their own templeTick now.

## 9.17.0 The painted walls
- The owner painted the temple's walls with ChatGPT from the mural pack (one wall per chat, the layout mock-up first, then
  the two approved walls as the style reference). Round one gave two good walls and three sheets of all the walls at once
  (unusable: each wall 450 px wide); round two, with the style reference, gave the other six. Two walls of his own (a giant
  squid, the deep sea's fish) looked generated (shading, three-quarter views, scientific detail); their new mock-ups are
  built from the approved walls themselves, and wait for him.
- Ageing: drawn plaster losses were rejected twice ("doesn't look realistic enough"; layered paint, plaster, mud render
  and rock: "it looks pasted on top"). Flat filled holes with smooth outlines read as shapes over the picture whatever
  their layering; so the walls age by fading, rubbing, grime and cracks only. Cracks drawn as random walks wiggled like
  pen lines; now few, nearly straight runs broken at angles.

## 9.17.1 The temple as a room
- Owner: "too geometric... doesnt look very realistic", then "try really hard to improve it". Causes named to him: ruled
  edges everywhere, even light (the fires' wide fills ran together into one wash), nothing in front of the wall, a pure
  section, repeated walls. Built: pools of light (the biggest single change: first try was too dark, the front and the
  gallery near black, and was lifted back a little), silt drifts, baked jars, block and sherds bedded in them, low rubble in
  the foreground with parallax, ragged plaster edges on the paintings, two more stands in the gallery.
- Failures on the way: jars first drawn as ellipses read as footballs (now turned solids with an amphora's profile); a
  straight-sided translucent foreground slab was itself geometric; a hanging lip of rock read as black smoke.

## 9.17.3 (owner: "do everything, including the 2 things you set aside")
- Danger is the deep red #c8222b everywhere: the pressure note (it lerped to orange), low air, Heavy, and the danger
  banners (were #f06a5c).
- Skill coins: a first pass recoloured every gold coin face to the tier's blue; the owner stopped it ("you also
  downgraded the quality of the designs"; "the higher rarities doesnt need to have one color wash... the waves the red and
  blue waves"). Reverted; now each picture keeps its colours and the tier shows in the trim alone (coin_art.js TIER_PAL):
  Unique a faint purple ring, Exotic cornflower, Legendary sky blue, Mythical starlight. Mythical keeps its own emblem
  (it had briefly been given the legendary art).
- Scrolls: the legendary and mythical colours had been the wrong way round in places; legendary sky blue, mythical and
  the Heart's seal starlight. Chests' light and sparks in the 9.8.0 colours.
- The tunnel and the hall no longer cut out of the rock as ruled shapes: the outline is a smoothed distance with two
  scales of wobble and bites from the roof, the rock fades out raggedly, its beds warp more, vary in thickness and tone,
  and break on 170 fractures.

## 9.17.4 (owner: mythicals "should look very intricate, like the legendary skills... add some blue notes"; "Don't have the heart")
- A mythical skill's coin keeps its own emblem, now carved: bone lit on its upper-left edges and shaded on its lower
  right, a few engraved strokes (some blue), blue enamel set in whatever the body closes round (eyes, carved lines) and in
  a groove run just inside every edge, a faint starlight breath round it (coin_art.js mythFace). The small heart under
  the emblem is gone from the coin; the scroll's Heart seal stays.

## 9.17.5 (owner: the Hearts "look not as good as their legendary variant... slightly more detailed, slightly more ornamental")
- A Heart's emblem is a jewel: a domed relief in old silver (a height field from the distance to its edge, lit from the
  upper left, fine pitting), blue enamel sunk in a groove inside every edge and in its enclosed eyes (a glassy bowl, lit
  toward its middle), starlight pinpricks at its farthest tips, a drop shadow and a faint starlight breath; the coin face
  behind it engraved with a guilloché rosette and a band of lozenges (paintHeartFace).
- Tried first: blue enamel filling the whole shape inside a white silver wire. It read as a sticker and was dropped; a
  darker warm silver sank into the coin face and was lifted back.
- The owner noted that not every family has a mythical: only eight Hearts (and Bloodmoon, test). The earlier sheet drew
  every family's mythical, the other sixteen being fallbacks the game never shows.

## 9.17.6 (owner: the Hearts are "just the same single color"; the Warden's wave "just white"; Maelstrom "hard to tell")
- The Heart's emblems are inked: emblemTier draws each part in a marker colour in an ink pass (scrolls.js INK, ink, C),
  fitted as the mask is and kept on it (mask.ink); mythFace lays each inked part as enamel (sea blue, starlight, red,
  pale lamp light) with a fine silver rim at the edge, silver parts staying the domed relief with the blue groove.
- Maelstrom redrawn: a pair of fins, large, in the eye of a blue whirlpool (the small flying fish could not be read).
  Warden: the wave blue over a great red sun, silver foam and spray (after the legendary's red and blue). Hadal's
  triangle blue as the legendary's. Leviathan's jaw over a dark red maw (first too large, read as red lips; then too
  small; then a mid-line // comment hid the reset to silver, so the teeth came out red: /* */ only).
- The real tiers checked: only Bloodmoon is mythical alone; Tidewarden is legendary and mythical; Ironskin and Calm
  are legendary only; Ironhull rare only; Nacre exotic only.

## 9.17.7 (owner: Hearts' blue "a bit too blue"; a wave "shouldn't stop in the coin"; Mend "just a half circle and a bunch of lines"; the Warden Heart to keep the legendary's orientation with more detail and ornament)
- The Hearts' sea enamel taken down to the legendary wave's muted blue (a first edit matched nothing: the file said 238).
- A sea at a Heart emblem's foot (Pharos, Bloodmoon) runs level from its two ends to the coin's inner circle and fills
  below it (mythFace, from the ink pass's sea).
- HEART_ART (coin_art.js): Hearts painted as pictures on the coin. Warden: the legendary's wave and orientation kept,
  scaled into the coin with its foot running out to the edge; a pale lip under the crest, the hollow of the curl dark
  with red caught in it, streaks that follow the face, laced foam and uneven spray drops (radial spray strokes and dark
  breaks in the foam read as a dial's ticks and were dropped), a red dusk and a low sun with its glints, the closed eye
  inlaid in silver, a silver lip round the picture, pinpricks at the crest.
- Mend painted at every tier (ABIL_ART.mend): a thin wound, sutures as thin dark blue thread with punctures and two
  short tails at each knot, the curved needle (three-eighths circle) arching over the cut's end, the thread looping back
  to its end. First tries: fat stitches with knobs read as pins, splayed tails as Y's, the needle beside the knot as a
  hook. Lifeblood Heart: the same picture with silver thread, the seam lit, drops drawn back with starlight, on a deep red
  field engraved in rings, set in a silver lip.

## 9.18.0 (owner: the stencil families "look too similar between the rarities, or the best rarity doesn't really look too good... do everything you feel can be improved")
- The fourteen families still drawn as stencils (Breath, Gust, Temper, Plunge, Lookout, Cast, Snatch, Ironskin, Calm,
  Lure, Nacre, Shoal, Revel, Siphon) painted as objects in ABIL_ART, and the Bloodmoon Heart painted in HEART_ART; the
  owner's ticked Dash and Warden Hearts untouched; the scrolls kept as they are ("for schools", read as scrolls).
- What failed on the way: pictures made tall by bubbles, chains or a fishing line came out small (the coin fits the
  picture's whole extent), so those were shortened or moved beside the object; a bellows from the side read as a leaf,
  rounded propeller blades as a clover, a faceted adamant block as a roof, a breastplate alone as a copper loaf (the
  whole helmet on its breastplate reads), a cast net cone as a broom (a bell reads), red lashes as a dripping mouth, a
  ring of small fish as a necklace, anglers among fish as beetles, a squid as a fish until its tentacles were drawn, and
  the colossal squid as a cute octopus and then a brick with a mouth, until its skin filled the coin with the arm across
  it on a slant. HEART_ART.bloodmoon first ran before HEART_ART was declared and stopped the game loading.
- Wikimedia's API rate-limited the reference fetch, so no photograph arrived before the painting: these were drawn from
  knowledge of the real objects. Worth checking against photographs when any is redrawn.

## 9.18.1 (owner: Shoal, Siphon and Calm were the weak ones; "borrow the games own animals for shoal and siphon"; Calm as "bloodmoon mirror")
- tools/bake_skill_animals.cjs draws the game's own deep anglerfish (100), a silver schooling fish (38), the Humboldt
  squid (148) and the colossal squid (350) once through the renderer (a3d.drawAs) into assets/ui/skill; coin_art.js
  loads them and the coins' cache key carries artGen(), so a coin drawn before they load is drawn again after.
- Shoal: a school in formation (fish nose to tail round an arc read as a chain); Silverstorm the anglerfish in the
  swirl. Siphon: the Humboldt squid jetting through ink; Kraken a deep-water picture with the colossal squid crossing it
  (its side view hung upright read as a stick). Calm: the Bloodmoon Heart's mirror, still and pale, a sky-blue lip.
- A replacement cut at the first `});` inside the old painter left half of it behind and stopped the game loading
  ("Illegal return statement"): replace a painter by its own boundaries and check the module with node --check on a
  .mjs copy.

## 9 December 2026 (owner): the temple keeps eight paintings
- "We don't need those last walls I think. Let's make it only 8 for now." The two sea walls (a giant squid; the
  hatchetfish, viperfish and anglerfish) are dropped; their packs stay in docs/v9_record/mural_pack unused.

## 9.19.0 (owner: the Cast net "literally like 2D over the screen, a flat net... more of like a 3D effect"; the pass, step 1)
- tools/bake_castnet.py builds the net as a 3D mesh (rings from the apex to the rim, spokes round, diamond mesh, brails,
  a lead line with weights, knots), animates it through a throw (blooming open, spinning, on a slant) and a purse (a bell,
  then drawn shut into a sack), and bakes 28 frames, each split into the mesh behind and in front of the net's middle.
- In the game the catch is held in the net (skillCatch with the net; captureFx entries carrying it) and drawn between the
  two layers, then the closed net is hauled back to the diver. The flat drawing stays only until the frames load.
- Failures on the way: 36 spokes made a regular moire that read as a computer pattern; a face-on disc; the pursed net
  as a narrow cone ("a party hat"); the bright new twine. Test notes: the bench must take any level-up before throwing,
  and put the diver at the top level, or a level-up pauses the world mid-throw.


## 9.20.0 — the kit on every screen (the pass, step 2)
- The owner's steel kit (9.9.0) had reached only the shops and the bag's frame; most screens still wore the olive kit's
  or the deep kit's plates, pale bone tags and blue buttons. css/kit2.css (after olive.css, high specificity so it wins
  over the old layers without removing them) puts every panel, button, tab, well and close in the kit.
- js/kitframe.js autoKit: a MutationObserver paints the frame behind any new `.kit-panel` on the next frame, so a card
  made by code (the item card, the chest card, the station menu) gets it without calling for it.
- The item card follows Vampire's Fall's order (name, kind, picture in a well, figures, divider, description, the red
  button), with a Compare tab on its top edge showing the worn piece beside it (ui.js itemPop `cmpOn`).
- The sub page is a full room (97 vw, the screen's height less 16 px) with its close cross inside the frame's top right;
  it was a 1000 x 560 panel whose picture column ran off its foot and whose cross hung at the screen's corner.
- The refits' prices, the aquarium's room and the Sell door's "Sell all" are the red kit button (they were pale tags and a
  long pale bar); "Sell all" sits at the right, 420 px at most (a red bar across the panel was too much red). The
  chosen sub in the list shows by being brighter, never a white ring (philosophy 6). Long fish names wrap to two lines
  in the Sell tiles instead of being cut short.
- The title's save lockers were the last olive metal: tools/grade_locker.py moves every olive pixel to the kit's warm
  grey at the same lightness (rust kept). The gear button is the kit's slot plate.
- Left alone: the station menu's rows (already the deep kit's rows), the cave screen (no longer opened: the Old One
  is never a shop), death (a banner, no card).


## 9.21.0 — the HUD's small parts (the pass, step 3)
- The owner's anglerfish plate is kept; only its small parts change (PLAN_V9_MASTER part 3f). tools/bake_hud_parts.py
  (run after bake_angler_plate2.py) bakes the + stud as a height field (a low dome of warm-grey worn steel, a raised
  bevelled cross, pits, rust in its foot, a dark seat ring; first try the cross was the steel's own grey and vanished at
  phone size, so it is bone-pale with a grime groove round it) and repaints the belly's banknotes: the old cartoon
  bundle sat in its own dark box; the box is filled from the belly's dark either side and a stack of worn notes painted
  in (engraved border, wavy lines, an oval medallion, a small dog-ear, uneven paper edges, a rounded bank band with a
  printed stripe). The first dog-ear cut a long slant off the whole corner; it is now a square fold.
- The menu column's tiles (coins.js drawTile): one small plate of warm-grey worn steel for every tile, brushed and pitted,
  a bevel, a rivet in each corner, a dark recessed window with the picture at 0.6 of the plate (it crowded the window at
  0.7). Each kind had its own hue before; the sub's was olive.
- The legendary net's button glowed gold and its glints were gold (glint's default colour); legendary pets glowed gold
  and mythical ones ember. All are the rarities' own light now: sky blue, starlight (9.8.0's rule).
- The journal's Quests: the Log / Achievements switch is the kit's tabs, Claim the red button, the refresh plain steel.
- Kept as they are: the radar and the action arc (their rims already the warm worn metal), the pearl (the owner's
  painted piece), the figures (Alegreya SC lining, readable at both sizes).


## 9.22.0 — the tank room and the chamber room (the pass, step 4)
- The catch bag (tankroom.js drawBag) was a green filled outline with ruled lines. tools/bake_catchbag.py bakes it as a
  surface of revolution on drawBag's own outline (the catch is still clipped to it), in five sizes: 16 meshes round,
  each knot a little off true (a regular mesh reads as a machine's moire), hemp twine lit from above, the far side dim
  behind the catch, a dark see-through inside, a tarred drawstring wound at the neck, a galvanised ring. First bake:
  the drawstring's tails hung down the front as dark streaks; they are short and off to the sides.
- The pressure chamber was a teal rectangle, a black box, two white bands and a blue tap. The game's own comment names
  its model, the SubCAS chambers fisheries scientists use: so it is baked as that (tools/bake_chamber.py), a thick
  acrylic tube between cast-steel end plates with bolted lips and tie rods, the feed pipe's valve and handwheel, a drain
  cock; back layer behind the water, front over it. A steel shell with a porthole was considered and dropped: the
  animal must stay visible, and the real thing is clear. First bake: the plates read as speckled concrete (too pale,
  pits too strong) and the lip's lit edge as a white string; darker steel, fainter pits, a softer edge.
- The tank's water: no sunbeams in a closed tank in the sub; a soft pool from the room's lamp, murk thickening downward,
  more sediment (tankWater option `lamp`); the weed dull. The aquarium keeps its sunlight.
- Walls (cached once per layout, so free per frame): a repair patch welded on (two patches first read as picture frames:
  one now, finer darker beads), stencilled frame numbers (FR 31...) with flaked paint, two cable runs in staggered
  saddle cleats turning down into the deck (square cleats read as a row of letter E's). A cable from each chamber's
  bottom plate goes into the wall through a grommet, a quiet mystery.
- The porthole's rim warm-grey steel with hex bolts and rust on its lower half (it was olive); the alarm beacon's wire
  guard (bare, the red dome read as a bucket); the "?" the kit's slot plate.
- The bag's first-time hint ran into the large-tank hatch's name; where the bag hangs over that hatch the hint is now
  written to its left, at its middle.
- The trawl's bag in the water is drawn live (it stretches and sways), so it is redrawn rather than baked: knotted
  diamonds in the same hemp twine, the cod end tied with tarred line (it was a gold ball).


## 9.23.0 — the sixteen mysteries (the pass, step 5)
- js/mysteries.js places and draws them; tools/bake_mysteries.py bakes the pictures (height fields lit from the upper
  left, as the game's other baked stone and steel; true colour, the veil and the light map do the rest);
  tools/bake_crushed_sub.cjs draws the real Б-7 with drawSub and records where its number is, for the crushed one.
- References could not be downloaded (Wikimedia answered 429; Openverse is not reachable from the container): the
  objects are modelled from their well-known forms and the owner is asked for pictures where one falls short.
- What was tried and changed, object by object:
  - **Tooth:** the first was a cone with a hat brim (converging streaks, a black gap). It is now a flat broad blade with
    sawn edges and parallel streaks, set in a torn lip.
  - **Float's net:** it read as a four-leaf clover; it is now meridians and a ring.
  - **Bell:** its even rust was camouflage; it is now a few big flakes and fine specks weeping down (`rust_flakes`).
  - **Crushed sub:** a sine crush made rubber, and so did deep narrow bays. The plating is now dished shallowly
    between frames that hold, the tower and sphere moving rigidly with the hull.
  - **Photograph:** darkening Margaret's hair blotched her face, so she is her portrait softened. A hole in the middle
    read as a splat; the print's corner is now torn off through his neck.
  - **Ring stones:** flat discs read as rubble; they are now upright standing stones.
  - **Island signs:** they were first on wet sand at the waterline; they are now on the dry beach, larger.
- Placement lessons:
  - The world below 1,000 m is cliffs; almost nothing is flat but terraces.
  - The canyon's boulders and ledges are polygons over the floor, so `groundAt` takes the highest of floor and rock
    there. The lamp, the crushed sub and the stones moved to the gentlest clean ground found by search.
  - The "flat" stretch beside the plain at 3,913 m was the brine lake's surface.
  - The bell lies on the deep wreck's deck, since no ground near 2,000 m is under 47 degrees. The deck is read from
    the sprite as the first row solid across 1.4 m, because a single column found a mast.
- The tin boat can be found from the sub too (the plain is sub country). The cabin's boat photo and fish chart lost
  their fixed slants (9.7.0's rule).


## 9.24.0 — the world's smaller items (the pass, step 6)
- **The storm sea:** surfY gains short steep chop scaled by g.storm.
  - The foam was a white line stroked along the crests (the rejected "lines where bubbles belong"). It is now caps of
    small uneven bubbles over each crest's front, seeded by the crest's place so they hold still, plus tapered streaks
    down the backs.
  - Rain: streaks above the waterline, dimples where drops land, rings seen from below near the surface.
  - The water stayed bright turquoise under a black sky, so a grey wash follows the surface into the upper water. The
    first wash started at a flat line and left the crests bright.
- **Light through the kelp canopy:** drawRays gains shafts between the stands of kelp whose tops are within 12 m (the
  stalks at the home reef top out 10-20 m down, so "at the surface" found none). They are narrow, brighter and longer
  than the open water's; the first strength was too faint.
- **Baked distance pictures:** tools/bake_far.py bakes two tileable strips, the shelf and the twilight slope, drawn in
  the far haze layer and crossfaded by depth. There are none deeper: the far there is dark.
  - The first scale, 0.15 m a pixel, made shapes tens of metres wide; it is now 0.06.
  - The first draw, in overlapping slices at partial transparency, showed seams; the slices now go opaque onto their
    own layer, which is composited once.


## 9.25.0 — the legendaries' finish and the tier effects clip (the pass, step 7)
- **js/tier_fx.js:** the hand-placed table of cut hieroglyphs for the 23 legendaries, the cut itself, and sky-blue
  edge sparks.
  - Hooked once into catalog.js pictureOf by wrapping the picture canvas's toDataURL, so every branch's picture is
    finished as it is kept.
  - On a picture with its sweep behind it the cut is not masked to the item (no clear pixels to mask by): the signs are
    placed on solid parts by hand.
- **What was tried with the cut:**
  - Lit from inside at 0.42, every sign read as a pale outline pasted on top; the inner light is now 0.16.
  - The font draws its signs as line art, so the cut is filled and stroked to give it a groove's width.
  - Twelve placements were moved after the full sheet: grips too thin for the signs, signs standing above foot
    pockets or hanging off a blade, the Stomach's sign hanging off its end like a ring.
- **The 9.8.0 rule finished:** legendary sparks are now sky blue at their source (gear_art.js sparks, suit_art.js),
  and a legendary suit's seams glow sky blue.
  - A legendary net's halo is gone (part 6: never a ring round the item).
- **docs/v9_record/clip_tier_effects.mp4** (tools/tier_clip.cjs): the Black Lung at each tier, moving.
  - In the clip the common and rare still show a few of the painter's own specks.
  - On this dark tank the seam light is faint.
  - The moving effects wait on the owner's word before they go into the game.
- **References:** no hieroglyph alphabet was chosen by the owner; the game's own signs (js/hiero.js) are used, as
  step 7 of the plan says.

## 9.26.0 — the legendaries' aura, fainter signs, and their painters repainted (the item pass, batch 1)
- **Owner:** "i can barely see those legendary items heiroglyphs... make heiroglyphs fainter, a faint blue glow, and
  aura around the item itself"; an effortful pass of every item for disconnections, perfect circles and horizontals,
  things looking composited. Plan agreed ("continue"): the aura as a silhouette glow plus light from the signs,
  legendaries first, then the exotics, then the rest.
- **The signs (tier_fx.js cutSign):** 9.25.0's black groove and pale lip read as stamps. Now the item's own surface sunk a
  shade (a thin dark wash), a hair-light lower lip, and a faint sky-blue light at the groove's floor with a soft spill:
  what the eye finds is the glow, not paint.
- **The aura (tier_fx.js auraOf, innerEdge):** the item's own silhouette blurred wide and close in sky blue, uneven
  round it (soft blotches), a little stronger at its signs; a faint light seeping in at its own edges. Never a ring.
  catalog.js pictureOf paints a legendary alone on a clear canvas with its sweep held back, so the aura lies between.
  Every picture in the game is drawn plain (on the dark wells), where the aura shows; on the old pale sweep it hardly
  shows, which is right.
- **Sparks:** the painters' sparks were scattered over the picture's rectangle and floated in the empty water like
  stars. They are now four small faint slivers on the item's own edges (tier_fx.js edgeSparks).
- **Shared painters (gear_art.js):** `mottle` paints soft uneven blots (it drew round dots), `shade` no longer inks an
  outline (the edge darkens inside the shape), and new helpers `smoothPath` (an outline through points), `vessel` (a
  forking tapered blood vessel), `brassNeck` (a turned brass neck and valve) and `boneTube`.
- **Repainted:** the Stomach (a real stomach's J in one skin, gullet tied off under a ruff, far end sewn, vessels from
  both curves, a carved bone toggle; it was a triangle stuck on an ellipse with ruled stripes and polka dots); Whalefall
  (two lengths of rib bone, waisted and knobbed, lashed with turns of rope, brass valves; they were capsules and boxes);
  Ventheart (the spout a lumpy chimney, cracks that wander and fork, a brass valve; the cracks were evenly spaced
  zigzags); the Brood Pouch (ridged rings with knobs each its own size, a pursed slit, a ringed tail); the Black Lung
  (lumpy lobes, straps lying over them, cast buckles, the hose a ringed tube, it was a row of dots); the flashlight-fish
  camera (a lumpy shell housing in growth lines, bone arms in joints, kidney-shaped organs under lids); the barreleye
  camera (sutures wander, the grip shaped to a hand); the Oarcrest (rays fan and curve, a few filaments trail); the
  Pinions (fingers of tapering bone with knuckles and wire turns, a scalloped skin; it was a ruled grid); every legend
  fin's foot opening; the Abyssal Hide's photophores in uneven groups as dark cups with pinpricks (suit_art.js flank,
  which also moves the Hag Mantle's pores); the Forgotten Armour's scales each their own size.
- **Helmets (helmets.js; the same painter draws them on the diver):** the seraph helm's halo is carried on two brass
  stays (it floated), its wing grows from a riveted brass shoe in fanned feathers with shafts and worn tips, the slit
  follows the shell round, the enamel is crazed and chipped, no outline; the abyssal skull has a brow ridge and a crest,
  overlapping plates each lit on its edge, a socketed port with a lid, a jointed lure with a lumpy esca; the copper
  bonnet (copper dress, lamp helm, the crab's house) has cast bezels on its ports, verdigris in patches where water sat
  (it was a row of leaves round the rim), no outline; June's lamp is a turned brass lamp with a forked crack (it read as
  a "7"); every helmet's lamp is a turned can on a strap, and the neck ring's bolts differ.
- **Left as they are:** the six legendary nets (real hoops and knotted mesh already); the Eel-skin Purse.
- **Next:** the exotics (about 115), their aura colour to be settled (cornflower, the exotic's blue, is the likely one).

## 9.27.0 — the exotics' cornflower aura; the shared gear painters repainted (the item pass, batch 2)
- **Owner:** "yes fainter cornflower aura for exotics, go ahead".
- **The aura (tier_fx.js tierOf):** an exotic gets the legendary's aura in its own cornflower (#84a0ff), about half as
  strong (0.55), with a fainter light at its edges, no signs and no sparks: the glow climbs with the rarity. Helmets,
  asked for by id alone, take their rarity from helmets.js HELMET_BY_ID. A legendary or exotic is painted alone on a
  clear canvas with its sweep held back (catalog.js pictureOf), as 9.26.0 did for the legendaries.
- **The exotics are drawn by shared painters** (by kind and arch, with their expedition's era), so the fixes went into
  those painters and reach every rarity that uses them:
  - **Tanks (gear_art.js cylinder):** no inked outline; the shoulder domed and lit; the sheen along the top soft and
    broken; scuffs; a ribbed rubber boot following the base's curve; bands that wrap (`wrapBand`, edges bowed with the
    roundness, a shadow on the cylinder); a turned brass valve (`brassNeck`) where there were two boxes. The twin
    manifold is a bent pipe with its isolator (it was a ruled box), sidemount bungees bend round each cylinder, and the
    rebreather is a moulded case with a lid seam and latches whose hoses run to its bottles' valves (the bottles were
    not joined to it). The old eras' leather straps wrap too, with cast buckles.
  - **Bags:** the divided case had a dark window crossed by bars (a radio more than a case): it is now a specimen case
    whose front is a row of sunk compartment lids with finger notches and pencilled card holders, metal corner caps,
    cast latches, a leather handle on D-rings and a webbing strap round onto its side. The mesh sacks' weave bows round
    the bulge, their outline darkens inside instead of being inked, the collar's rim is lit, its flap's hinge bent round
    it, and the cord lock is a shaped barrel (it was a box).
  - **Cameras:** the ruled line drawn under every exotic camera (a stand-in for a brass bead) is gone; the tube
    housing has a soft sheen and bands that wrap; the macro snout's grip rings wrap; the housed box has no inked
    outline and a lit edge where its faces meet.
  - **Fins:** no inked outlines; the square tip bowed and its corners eased; jet vents are moulded slots, slanted with
    the flow, their far walls lit (black boxes, then pointed slots that read as teeth); the foot opening is round at the
    heel and narrower at the toe, its lower lip lit (an ellipse); the stitching follows the shoe's own edge; the buckle
    is a moulded quick-release.
  - **Helmets:** the glass bubble is thick acrylic, darker and tinted at its rim, with bent reflections; its lamp rides
    on a steel band clamped over the dome (it hung inside the glass). The knight's helm has no inked outline, its rivets
    differ, and rust weeps from them in streaks of their own length (it was a row of blots).
- **Left as they are:** nets (real hoops and knotted mesh), suits (already seamed and worn; the chain suits' mail is
  regular because mail is), chests, the Squid Gun.

## 9.28.0 — every animal looked over for geometric faults and loose parts; the obvious ones fixed one by one
- **Owner:** "i dont exatly see realistic looking 3ds, and flaoting lines, unattached things"; then "try your best. try to
  look into every asset in the game right now looking for these obvious geomterical probelms and detachements... do not
  make a script pass over a bundle of things. this will require a bit of careful work".
- **The survey:** all 527 animals rendered through the game's own renderer, 20 to a sheet, each looked at; the obvious
  faults listed and each zoomed before it was touched. docs/v9_record/animals_before_after_9.28.png shows every fix.
- **Fixed, each in its own painter:**
  - Queen and French Angelfish: the long tips of the back and belly fins started in open water past the fin (a gap);
    they now grow out of the fin's rear (a3d_paint.js trail).
  - Threadfin, Foureye, Raccoon and Banded Butterflyfish: two sets of ruled straight lines crossed in a grid and ran on
    into the fins; now lines along the scale rows meeting at the flank's middle in forward-pointing chevrons, bowed, on
    the body only (a3d_paint.js chevrons; paintButterfly exposes its BODY).
  - Giant and Warty Frogfish: the walking hand was six identical bars in a row (a comb); now fingers splayed from the
    wrist, each its own length and bend (the 7.32.1 frogfish painter; the earlier one it replaces is untouched).
  - Giant Hatchetfish: its belly windows were near white and evenly spaced and read as teeth; now dark violet glass in
    uneven groups.
  - Silvered Mirrorfish: its flank was a stained-glass diagram of contrasting polygons; the plates' tones are now near
    one another, their joints faint, stretched along the body, with a mirror's band of light.
  - Red Pencil Urchin: the pale ring near each spine's tip was two full circles laid on top; now one band across the
    spine bowed with its roundness.
  - The jellies' oral arms (Lion's Mane, Big Red Jelly, Moon, Sea Nettles, Fried Egg, Barrel, Mauve Stinger, Compass):
    each began as a thread at the rim (a gap under the bell) and its width was stepped by a fast wave (blocks); now thick
    at the root under the bell, narrowing smoothly, folded, with a frilled paler edge. Their posed sequences re-baked
    (tools/bake_seq.cjs 171,172,173,399,400,401,402,404,475).
  - Monkfish: nine and ten identical spikes at one spacing; now needles of very different lengths at uneven gaps, curving
    back into the mouth.
  - Deepstaria: a ruled honeycomb; now an uneven net of cells, looser toward the rim, with the main canals (re-baked).
  - Australian Box Jellyfish: two bundles of straight parallel lines from the rim; now a pedalium at each corner and
    tentacles that spread, sway and thin (re-baked).
  - Orange and Giant Siphonophore: swimming bells drawn as rows of rings; now clear rounded bells, two alternating rows,
    overlapping, their openings at the back (a3d_paint.js nectoBells).
  - The Gulper Eel (legend): its three tail lamps were dark rings with a light inside, hoops on threads; each now swells
    out of its whip.
  - Giant Salp: nine identical brackets with the barrel cleared to nothing; now bands each their own lean and spacing,
    in a barrel with a visible rim.
  - Red Flabby Whalefish: seventeen identical pores at one spacing; now each its own size and set, unevenly spaced.
- **Looked at and left:** what is real anatomy and only looks regular (the footballfish's spines, the lumpsucker's
  tubercle rows, the zebra moray's rings, the eagle ray's rings, the abalone's pores, the bigfin squid's hanging arms,
  which the owner asked for in 7.24.0), and the Lovely Hatchetfish, the painting held up as the standard.
- **Helmets:** the glass bubble's lamp band ran just outside the glass and stopped in the air; it now lies on the glass
  and runs down to a bracket bolted to the neck ring, its shadow on the glass; the long highlight floating in the glass
  is now soft light at its rim. The knight's comb was an arc beside the outline with a gap; it is now the shell's own
  raised ridge.

## 9.28.1 — Dave's Haul: nothing hanging on nothing
- Part of the same survey (the owner's "every asset"): the built places were looked at in place (the Haul, Station 7's
  tower, the Margaret, the sub). The Haul had the obvious faults; docs/v9_record/haul_before_after_9.28.png.
  - The airlock trunk was a flat rectangle with a grey bar for its collar; it is now a short cylinder grown out of the
    hull's end with its weld, a bolted flange seen edge on, the hatch and its wheel.
  - The string of bulbs along the belly had no string: the wire is now hooked to the hull and sags between the hooks,
    each bulb in its socket under it.
  - The glass floats hung in the water on nothing: each hangs by its cord from the net's top line, in an old net bag.
  - The lamp over the hatch floated above the trunk: it sits on a bracket, under a hood.
  - The rust ran in bars of one width; it runs in streaks from seams and rivets that taper, each its own length.
  - The hull's inked edge is now the hull darkening inside its edge; the small "DAVE" board used a monospace font, now
    the game's one font.

## 9.29.0 (15 December 2026): Origins rewritten in the owner's voice
- The owner annotated EVERY_LINE.pdf's first two steps in red (docs/OWNER_MESSAGES.md): too many full stops, lines that
  ignore the reply, single replies, filler. He asked for "your best take on the revised game dialogue". js/story_v2.js
  rewrites every line to the new rules (docs/ORIGINS_VOICE.md), same steps and flags; played with ?story2 until he has
  read docs/ORIGINS_DIALOGUE_V2.docx. The talk player now gives each reply its own answer, plays a step's `visit`, and
  opens a shop or takes a payment from a talk. Tests: talkfit v2 673 lines, none over two rows; talkbranch; phone both sizes.

## 9.29.1 (28 December 2026): the rulebook tidied (CLAUDE.md only; nothing in the game changed)
- The philosophy at the top still described the game before version 9 while "Current state" described the game after
  it. Brought into line, the old wording kept here:
  - Point 1 was "Made by hand, never generated", with brass among the materials. The owner's own pictures (some made
    with an image tool) are now the game's art, so it reads "nothing may look generated" and says how his pictures are
    treated. It also said Alegreya SC "for every word, dialogue too" while STYLE_GUIDE section 6 and PLAN_V9_MASTER 3b
    say long dialogue and descriptions go in Alegreya's ordinary letters: that was agreed and never built (only
    Alegreya SC is in assets/fonts). The rulebook now says what is true and that the other is agreed, not built.
  - Point 2 was "Olive, bronze, bone, deep water, rust. No cyan (the rarity blues and the living light are the owner's
    own exception)... avoid both unless truly earned... Every plain button is one worn grey-brown", followed by a
    sentence retiring olive and brass. Now the steel palette and what each colour means.
  - Point 3 said legendaries "give off sparks wherever they are shown"; point 4 "red '!' badges"; point 8 that a card
    never hides the HUD (rooms do); the story was "about 10 hours (docs/PLAN_STORY.md)".
- Stale notes corrected against the code: the crab's house is 300 health and has no red "!" (it was "150 health",
  "has a red '!'"); second faces for Ellis, June and Pryce are the owner's pictures (it said stand-ins); the talk plate
  has no oxblood plate or board (retired in 9.12.6, still described in the 8.3 note); tests live in tools/tests (the
  scratchpad's lab/ benches named in four places were lost with their containers); modules are checked with
  `node --input-type=module --check < file.js`.
- The opening list of documents is one a line, and says PLAN_V9_MASTER stops at 9 December.

## 9.29.2 (28 December 2026): a full screenshot pass and a reading of ?story2 (a report; nothing in the game changed)
- The owner asked for a pass over everything, harshly judged, and a reading of the revised script, as questions to be
  answered one by one. tools/tests/pass.cjs is the harness; docs/PASS_REPORT_9.29.docx holds 122 numbered points
  (28 questions, 12 bugs, 82 comments). Nothing was fixed: the points wait on his answers.

## 10.0.0 (28 December 2026): one full version from the owner's answers
The owner answered the pass's 28 questions by voice (docs/V10_ANSWERS.md), asked for "a full version next time", and
gave the go to work alone through a written plan (docs/PLAN_V10.md: each step made, criticised, looked at whole,
ticked; shortfalls and decisions for him listed there). What changed, and the rules replaced:
- **The script.** js/story_v2.js became the only script (js/story_script.js); the 8.2 script went to
  docs/history/story_1_9.29.js and `?story2` is gone. Then every line was written again to his answers: plain
  conversational American, "explain before you allude" (he could not follow lines that carried a fact in a clever
  shape), the world's own premise said in the first talk (nobody leaves this sea; the Second Sea beyond the island is
  named and never described), 48 steps (were 43 in 9.29, 37 in 8.2). New: the beach opening, Dave's hatchetfish
  errand, the Listeners' voice on the radio, a step's outro at the place it ends. The 9.29 interceptions (I1-I5) were
  dropped unbuilt. Kade pays $5,000,000 (was $500,000); the old way $100,000 (was $300,000). The old rule "the
  revised script plays only with ?story2 until the owner has read it" is retired: he said he will not review it.
- **Speech in ordinary letters.** "Agreed and not built" since 9.7: Alegreya's upper and lower case for what is said,
  thought, narrated and described; small capitals stay for names, labels and figures.
- **The red rule, corrected by the owner.** It read "deep red is danger and nothing else"; he called that "kind of
  wrong": red is danger and the story's dark side, used rarely, and may be a button's colour as in Vampire's Fall.
- **The story's new scenes.** Shipwrecked on the beach with Margaret sat beside him (the first lesson is the bag);
  the blockade as a scene (Kade in a ring of ten crew and seven lit boats, the view leaving the diver for them, the
  overheard talk, "Get him.", a chase that can be lost or won; the two guards and "Not past us." of 9.15 retired);
  the Old One acting without a word or a sign (9.12.1's hieroglyph line with its translation retired: he wanted
  nothing written, the plate's "*unintelligible*" kept at his word); Finn's lamp seen falling from the lip; a crewman
  walking away from the Listener's tent; the temple as the one place the thing cannot follow.
- **Walls are walls.** The lamp's light, haze and specks stop at rock; skill effects are cut along the ground; the
  pressure bubble's rim stops at rock and eases him off it. tools/rock builds stone as fractured lit solids; the rule
  it serves is his: a wall ends by breaking or by going dark, never soft or see-through (the temple's smudged edges,
  "like you got a finger and just smudge it on a white window").
- **The skill cast's signs** are carved and lit from within, in the middle of the screen (they were flat pale glyphs
  in the upper middle: "white marker").
- **The water.** 150 m by day is a deep blue (daylight fell as exp(-d/70) and was black there; now 92). The far
  seabed's pictures are sheared to the slope in slices (their steps were the pass's "grid in the water").
- **The places.** Station 7, Dave's Haul and the Margaret are modelled as solids, lit and baked (tools/solids.py,
  bake_station.py, bake_haul.py, bake_margaret.py); the code-painted ones are gone. Dave's Haul had been "jolly and
  flat and yellow and bright"; it is a hunters' camp now.
- **Tests.** beach.cjs, blockade.cjs, storywalk.cjs; talkfit, pass and phone take PORT. A test tapping the creator's
  Skip while it slid in missed it and never started the game: that was the cause of a null-profile crash seen only
  in tests.
- **The water's look and life.** The surface was a bright tropical turquoise with ruled wedge rays; it is grey-teal
  with soft shafts, murk and a dark foot over deep water. Living specks in the beam, far flashes that hold against the
  lamp's eye setting (they had been cut to a tenth and "could not be seen"), and life gathering round a still diver.
- **The island and the cabin.** The palm was a striped curve with comb fronds and disc nuts, the sand a flat tan fill
  that glared at night; both are baked from photographs' study (tools/bake_isle.py). The cabin's desk screen read
  "BAYSIDE MARINE SUPPLY", a shop website from before shops were places: it is the boat's echo sounder.
- **The player's subs** were painted in code in yellow, white and orange-red; they are the owner's sheet's pictures.
- **The layout pass.** The daily gift's Claim was at the panel's corner with dead space; the profile a small card;
  the chart a cream box with a border on the book's page; the book's three tabs one capsule repeated; the pearl store
  had six tabs (Coins is now on the Pearls page); helmets wrapped to a row that could not be reached.
- **Small fixes of the pass**: a lesson's line over the sub page and aquarium, the level-up over the diver, the depth
  figure's overlapping digits, scrolls priced in cash at Dave's.
- Left undone and listed for the owner in docs/PLAN_V10.md: placed life round structures, words carried by things in
  the world, the rest of the rock, one size for every small card, and the halo's cause.

## 10.0.1 (30 December 2026): the hulls and the light
- Owner, on first sight of 10.0.0: the Margaret "looks a bit dark compared to the ocean", the rays "should be a bit
  wider", and "no rays of light should be below under the boat". The sea in the boat's sheet was the old turquoise
  (the sheet was made before the water changed); on the new water she sits right. What was wrong beside her was a
  hard-edged box: the underwater veil for the hull (9.12.10) was laid 'source-atop' on the main canvas, which is
  opaque everywhere, so it tinted all the water in an 18 m by 4.5 m rectangle. It is now made on the hull's own
  picture in a scratch canvas (render.js hullVeil), for the yard's barge too. Shafts are half again as wide, none
  start under a hull (the kelp canopy's included), and each hull has a soft shade under it.
- Owner, on a shot at 4 m over the reef: "a second turquoise patch below the dark patch", the dark "comes a bit
  abruptly". Two causes: the dark-below gradient came on with the floor only 4 m under the view and was drawn before
  the far seabed's haze, which then showed lighter beneath it; and the murk tile's clouds were long thin strokes in
  five layers at up to 0.58, each a dark band across the screen. Both changed (CLAUDE.md, "The water darkens without a
  band").
- Owner, on the shafts: "too thin and too strong and too defined. Real water bands are thick and massive." They were
  1.6-8 m wide with fine strands at up to full strength, and the kelp canopy's were hard quads at most 1.6 m wide.
  Now 4-21 m, fewer, about half as strong, one broad body.

## 10.0.2 (30 December 2026): the shafts of light
- Owner: the 10.0.1 shafts were "a bit too diffuse"; real ones move with the waves, scatter, are "brighter and more
  defined at the surface", wide, and "in the same parallel angles, not like a spotlight". Rebuilt from kelp-forest
  photographs (iNaturalist; Wikimedia's search was refusing requests that day): bands of streaks, sheared to one
  slant, sliding with the swell. The 10.0.1 picture widened downward (a cone) and was soft from head to foot.
- Owner: "pixel shifts in the player's camera jitters everything... account for edge cases." Found in the old code:
  the canopy's shafts chose their picture and their clock by their index among the stalks in view, so both changed as
  the view moved; and the shafts were drawn at quarter size every other frame and slid with the camera in between,
  leaving bare strips at the edges. Both gone.

## 10.0.3 (30 December 2026): the shafts, bolder
- Owner, with four photographs: the 10.0.2 streaks were "a bit thin... I want it to be thicker. I want it to be
  bolder... 3D and realistic"; he saw "fine lines, boundaries" between patches of water; the clip was choppy. The
  lines were the steps of a faint smooth gradient in 8 bits: every shaft picture now carries a grain. The shafts are
  broad curtains in three sheets at three distances. The clip had been a row of screenshots at six a second: pass.cjs
  now records real video (VIDEO=1).

## 10.0.4 (30 December 2026): the word and the stone; Margaret's hut
- Owner, asked whether June should say the word on the "Kade sent me." path: "No. Margaret is the only one that knows
  the word"; June is not old (she and Finn are the same age); "why is a wakeling necessary?... what's stopping Kade
  from kidnapping Margaret in the first place? Maybe Kade doesn't know Margaret knows the word"; the Old One "is just
  a normal anglerfish... it could see outlines of people, but it's still kind of robotic... trained to listen for the
  word, and that's it". Settled as two locks (CLAUDE.md): the word works for anybody; the stone wakes only for a
  wakeling. Lines changed in story_script.js: Margaret at o_bottom, Kade at o_ask and the surface, Ellis at the
  ambush, the betrayed scene (now two talks, the second in the cage with the stone), June's two lines at the radio cut.
- Margaret's hut rebuilt as a baked solid in the Haul's manner (a helper's work; sheet docs/v9_record/v10/
  hut_before_after.png). Her pots moved from 3.3 m east to a staging 5.7 m west, where her round already went.

## 10.0.5 (30 December 2026): the shipyard
- The yard's barge rebuilt as a baked solid in the Haul's manner (a helper's work; sheet docs/v9_record/v10/
  yard_before_after.png): the red-hulled flat painting in code and tools/bake_pngs.cjs are gone. Found on the way:
  June at the yard had her island door as the centre of her round and walked off the barge into the air; fixed.

## 10.0.6 (30 December 2026): the blockade is a working crew
- Owner: the blockade should meet him wherever he is (kept), and "the circle might need to be less perfect than a
  circle. They could be swimming around. There could be more workers... hauling up a rope... always doing something so
  it looks natural... Adding some more effort into that part and the parts of the story that are important." The ring
  of ten treading water is now a crowd with jobs and a party of eight on a line. The line was first hung under the
  crowd: over a shallow floor it had no room and the talk plate covered it, so it comes down beside them.
- Owner: the name tab stays "Victor Kade".

## 10.0.7 (30 December 2026): the talk plate is one piece
- Owner: the name tab and the replies were "just rectangles"; wanted "more ornate, organic, flowing to the box", and
  in general "less things rectangles in the game", shaped as "part of the design and intentional". The name plate and
  the three reply plates (each its own framed box laid over the plate's rim, 9.0.0) are replaced by tabs that grow out
  of the plate's rim. The 9.13 mock's straight trapezoid tabs (css `.v2`, never switched on) are superseded.

## 10.0.8 (30 December 2026): the Station's landing and Kade's cage modelled and baked
- The third and fourth places rebuilt "in the feel of Dave's Haul" (after the shipyard and Margaret's hut). The
  painted pictures in origins_art.js (bellArt, cageArt, floodArt) are gone. Sheet: docs/v9_record/v10/bell_cage_before_after.png.

## 10.0.9 (30 December 2026): the Academy modelled and baked
- The fifth place rebuilt "in the feel of Dave's Haul". The painting in origins_art.js (academyArt) is gone; the old
  amber hatch light and teal dome glow with it. Sheet: docs/v9_record/v10/academy_before_after.png.

## 10.0.10 (30 December 2026): the fleet at the old buoy is a crew at work
- The second important scene given the blockade's care (owner: "the parts of the story that are important"). The
  twelve divers of 8.6.0 closed on him in an even ring that shrank. Still to do the same way: the squid fights'
  divers, the ambush, Kade and Parker at the cage.

## 10.0.12 (30 December 2026): the talk plate's metal goes warm grey
The owner: the talk plate's edges, "the veiny things", "look kind of green. I don't think that matches". Measured: green
was the strongest channel by about 6 % (88, 93, 88). Four colours were mocked up on a screenshot (warm grey steel, cold
blue-grey, bone, rusted iron); he chose warm grey, the kit's own metal. tools/grade_talk_warm.py moves each greenish,
unsaturated pixel to warm grey at the same lightness: every piece in assets/ui/talk and the deep kit's panel, well and
buttons (assets/ui/deep), which were cut from the same plate. Sheet: docs/v9_record/v10/talk_plate_warm_10_0_12.png.

## 10.0.13 (30 December 2026): the shop's name stands on its frame
First step of carrying the talk plate's rule to the other panels (owner: "Yes it's great"). In the shop the name plate
floated over the tabs and Buy, Sell and the money floated under the frame, each a bare rectangle. The steel kit is the
owner's own plates, so they are kept: the name plate now stands on two lengths of the frame's bar that rise from the
top bar behind the tabs, lashed with the frame's rope, and the three plates below hang from the bottom bar the same
way. CSS only (kit2.css). Sheet: docs/v9_record/v10/shop_sign_10_0_13.png. Still to do: the item card's Compare tab,
the bag's tabs and cash plate, the pearl store's tabs, the quest note, the banner.

## 10.0.14 (30 December 2026): no portrait in a shop
The owner: some portraits "look ai generated still their nose shapes and defined jawlines look too perfect... the
artistic pass made them look like a filter... maybe like vfo we dont hightlight the characters zoomed in the shop".
Offered: a small bust by the sign, no portrait, or new pictures; he chose no portrait. The keeper's column (9.9.1: the
bust as tall as the screen, in its own column at the left) is gone; the stock takes it, four wells across at the
same well width. Talk-plate portraits stay. Still open: the grade's "filter" look (a before-and-after sheet to come).
Sheet: docs/v9_record/v10/shop_no_portrait_10_0_14.png.

## 10.0.15 (30 December 2026): the shop card lists every figure
The owner, with Vampire's Fall in mind: the card's empty middle "is used to have the stats... We could write
enchantments in here". The card showed two key figures on one line and its description under them. Now every figure
of the thing (catalog.js MEASURES) is a row under the picture; against what he has on, a better row is brighter with
a small sliver rising before its figure and a worse one is the deep red with the sliver falling (no green: green is
Rare); then its traits and skills; the description at the foot, quieter, in ordinary letters (it had stayed in small
capitals). The game has no enchantments; the block is where they would go. The bag's Compare tab is not yet removed.
Sheet: docs/v9_record/v10/shop_stats_10_0_15.png.


## 10.0.16 (30 December 2026): the shop card's brackets, Safe depth, the weathered faces
- Owner: "pressure starts" needed a better name ("Pressure resistance" is the skill's): it is "Safe depth", as the bag's "Safe to".
- Owner: the red "looks a bit too dangerous... just add in brackets beside it": the figure stays bone straight after its name, a
  step larger, and the change against what is worn follows in brackets, bright when better and dim grey when worse; no red, no
  green (Rare). The description follows the rows instead of standing at the card's foot. (10.0.15 had the figures at the right
  edge, brighter or deep red.)
- Owner on the portraits: "tone down or increase some tone on some parts to make them look less conventionally the same":
  tools/portraits/weather.py (see CLAUDE.md). The three-treatment trial's shadow and warp were dropped. Sheets:
  docs/v9_record/v10/portraits_weather_10_0_16.png (before, after, for each), shop_stats_10_0_16.png.

## 10.0.17 (31 December 2026): the bag's card, its tabs and cash plate; the play branch
- The bag's item card has the shop card's rows (catalog.js figRow, shared): a figure a row, the change against the worn piece in
  brackets. The Compare tab, its second column and its table (9.19.0) are gone, and with them the "Your air" row.
- The bag's Gear and Catch tabs stand on the frame's bottom bar; the cash plate stands on the stage's well on two lashed posts.
- Not done: the pearl store's tabs (a rail of the frame's bar under them ran past the frame at 667 x 375, and set on the panel
  it did not show), the quest note, the banner.
- Owner, 31 December: "play link can be pushed": claude/fish-mobile moved from 9.29.2 to version 10, and is pushed with every
  version again. The young Margaret for the cabin's photograph is no longer asked of him.

## 10.0.18 (31 December 2026): the item card's Speed row and divider
- Owner: "The speed no slower part is... a bit confusing... if you can even leave that out, I think that works as
  well. And the bar doesn't go fully across. It doesn't look like a divided bar right now."
- A tank's Speed row is a figure ("−4 %") and is left out when the tank costs no speed (catalog.js MEASURES, figRow
  drops any row whose figure is empty). A change with no figure (a tank's air, in words) shows no lone mark.
- The bag card's divider runs from the frame's one side to the other (css/kit2.css; the column clipped it, so the
  column is widened to the frame and padded back).

## 10.0.19 (31 December 2026): the store's tabs, the trap card, the quest note's letters
- From the owner's approved list ("do everything you suggestied"). The pearl store's tabs hang from the frame's top
  bar, their heads tucked under it (the rail tried in 10.0.17 ran past the frame on the smaller phone).
- The small cards were looked at together: revive is already a board (760), the chest's reveal is a scene with no
  card, so only the trap card was out of line: enlarged in place (zoom 1.2), "All the way (40 m)" on one line, "Set
  it" centred, the two buttons level, its one sentence in ordinary letters.
- A quest note's sentence is in ordinary letters (it speaks; 10.0.0's rule). The banner is plain words with no box
  and was left as it is.

## 10.0.20 (31 December 2026): the Station's bell lifted
- The bell stood a third darker than the Station beside it (median 43 against 66 in 255). tools/bake_bell_cage.py
  lifts its tones on one curve (gamma 0.78) as its last step; the kept picture was lifted the same way. Its 7 still
  hardly reads. The title screen was checked: it already shows the baked Margaret, so that shortfall's note is gone.

## 10.0.21 (31 December 2026): the store's tabs stand on the frame; the trap's title centred
- Owner, on 10.0.19's sheet: "They're not centered... the tabs are just floating there. They should be tabs onto
  something, not just floating there."
- The pearl store's tabs stand on the frame's top bar, outside the board, centred on the frame (they hung inside the
  board, pushed right by the pearl count and the close); the board is 20 px taller for the close. The trap card's
  title plate has the same space each side with the close over the right one (it was pushed left by the close).

## 10.0.22 (31 December 2026): the Academy clear of the rock; its ruin can be seen
- Owner: "i agree with the academy next". Measured: the floor climbs 19 m under the Academy's 34 m, so the two east
  domes (not one, as noted before) were inside the slope. Its place is 14 m further out at the same depth (origins.js
  acX0, acX); Pryce's spot moves with it. All four domes show; the east end beds into the slope.
- The ruin had one cold light at 0.2 and could hardly be found; three pools at 0.42-0.46 along it. Its picture is
  unchanged: the furniture was dark because nothing lit it, not because of how it was modelled.

## 10.0.23 (31 December 2026)
- Owner, on the Academy's sheet: "a spotlight light that's kind of direct and not diffused... a clear boundary in the
  water". It was no lamp: the far seabed's baked distance picture (render.js drawFar) has a solid foot, and sheared to
  the steep slope behind the Academy it made one ruled diagonal line. The layer is now let go where the far floor is
  steep (over about 0.16 down a metre, gone by 0.5), by one gradient across the layer.
- Owner, on the trap card: "it's not the text isn't centered. It's that there's a gap between the top and bottom
  text." The title and "line & depth meter" each had the type's loose default line height; set close as one block.

## 10.0.24 (31 December 2026)
- Owner: "awkward how the achievement and messages are centered on a space in the screen instead of the center of the
  screen". The banner (7.10.4: centred in the gap between the plate and the depth) is now centred on the screen, one
  row lower, level with the plate's lower edge, 190 px clear each side (option B of two; he chose it). The lesson's
  line is unchanged. Sheet: docs/v9_record/v10/banner_10_0_24.png.

## 10.0.25 (31 December 2026)
- Owner, on 10.0.24's banner row under the plate: "this y level would clip into the sub or something, also it seems a
  bit awkward, maybe we do need a or placing it up". The banner is back on the top row, centred on the screen with
  equal room each side (option A); a long line wraps to two balanced rows. Sheet: docs/v9_record/v10/banner_10_0_25.png.

## 10.0.26 (31 December 2026)
- Submarines, from the agreed list. Kade's fleet and No. 7: the sheet's blue shadow is keyed out of their cuts as it
  was for the player's boats (tools/cut_subs.py; each keeps its first frame, so No. 7's turned 7 and the places on
  her did not move).
- Mid-turn the player's boat is the owner's own end-on view of her (seven of the eight; the grey two-window boat has
  none on his sheet and keeps the steel round). First sized by her side view's whole depth, which counts tower and
  skids: about a third too large; her hull is 0.74 of it.
- The propeller turns on the three pictures that show one. Sheet: docs/v9_record/v10/subs_10_0_26.png.
- Still to do: the refit fittings on the pictures.

## 10.0.27 (31 December 2026)
- The blockade recorded for the owner (docs/v9_record/v10/clip_blockade_10_0_27.mp4, 93 s, 844 x 390): the crew
  round Kade, the haulers on the rope, the talk, the chase, caught. tools/tests/blockade.cjs takes VIDEO=1. No game
  code changed.
- The refit fittings were looked at and not built: on the old painted hull they are flat shapes drawn in code, and laid
  on the owner's pictures they would be code drawn over his art. Put to him as a question.

## 10.0.28 (31 December 2026)
- Owner: "any environmental narration should be put inside italics and star symbols... just like Vampire's Fall
  Origins. And those should be rare... all narration has to go"; then, on the first shot: "these need to be italicized
  or slightly different", and "a new mark on your map is fine. To the east, to the west, up on the water, that's extra
  text that looks ugly". 58 narration lines cut from js/story_script.js; 14 kept, each a few words between stars
  (sounds on the radio, Margaret's cloth and its two spellings, the crab's words in the sand, a wave on the beach, the
  chart's new mark, time passing in the cage, the stone humming). Alegreya's own italic added (assets/fonts, lining
  figures as the rest); the first try left the words upright because each word's own span was set normal.
- The sub's "Spare air bank" is "Air rack" (owner asked for "Tank rack", which is already the backup tanks' name).
- The refit fittings stay off the submarine pictures (owner). The recall unit was a drawing with nothing sold behind it.

## 10.0.29 (31 December 2026)
- The doorway below the Haul rebuilt with the rock builder (tools/bake_door.py; the 9.15.2 height field is in git
  history): it was upright planks ruled off down the east side and faded soft into the cliff. First try a slab of
  columns hanging in open water, 0.6 m columns that read as stacked boxes: reshaped as an outcrop whose underside runs
  back to the cliff, columns 0.4 m.
- The temple's front rebuilt (tools/bake_facade.py; its painter is out of tools/bake_sunken.py): it was one flat
  height field with a striped cliff that faded out at the picture's edges. First bake showed the cliff's columns
  through the gateway (the recess went deeper than the rock behind) and the towers covering the gate's jambs: the gate
  now stands proud of the towers and the towers are cut away at the way in.
- The temple's jars and sherds: clay from 150, 104, 74 to 126, 106, 92 (orange in firelight).

## 10.0.30 (31 December 2026)
- Three ruled lines at the cliffs, found while judging them for a rebuild (render.js). (1) drawDeepRim stroked "the
  seabed's edge" along the ground line below 180 m, cliffs included: a pale hairline through every painted cliff
  face. It now fades out on steep ground. The floor's silt line (drawFloor) breaks off on a cliff too. (2) Every
  feather layer of a beam stopped exactly 0.8 m inside the rock (beamVis), one dark ruled line down the inside of a
  lit cliff; the layers now stop between about 0.2 and 1.5 m in. (3) drawFar's haze layers were each filled eight
  times stepping downward only, so beside a sheer far floor the haze had an upright edge in open water; each fill is
  now also offset sideways (-6 to +6 far metres, no two alike).
- Decided: the cliffs' painted pieces (8.8.0, the owner's approval) stay. With the lines gone they read as rock; a
  rebuild with tools/rock would not be clearly better and would cost their three kinds by depth.

## 10.0.31 (31 December 2026)
- The Station's bell: its 7 moved (lon -3, 2.36 m up, 0.62 m tall) clear of the frame post and of the rust run under
  the gauge panel, the paint a little less worn; it had read as a pale smear (tools/bake_bell_cage.py). The cage's
  plate picked up the same slightly fuller paint.
- The temple's front: a crumb of cornice hung in the water past the east tower's break (the break's noise left an
  island); the cornice is now kept to one piece, and shattered fragments past the break are dropped
  (tools/bake_facade.py).
- A sub's stern lamp was amber ([255,175,110]); it is bone now, as every work lamp (render.js).
- Checked and left alone: the shop card's divider (runs side to side already); every sub at 667 x 375; the doorway's
  net, its tear and the tunnel with the re-coloured jars at 667 x 375; hut.cjs, namefit.cjs (413 names, 0 over),
  blockade.cjs (caught; got clear).

## 10.0.32 (31 December 2026)
- Boulders (the last rock in the open sea still drawn as bare facets): the cliffs' painted faces are laid along the
  tall steep sides of big rocks (js/cliff.js rockFaces: runs of facets steeper than 2.5 for 1, 5 m or more, split
  into lengths of about 10 m that follow the polygon's corners; drawFaces draws them into the rock's cached picture),
  the deep's lit edge is skipped under them (render.js drawDeepRim), and rockDark fills a big rock's inside with its
  own stone in shade at 0.94 instead of near-black (the ground's inside has been so since 8.8.0). Collision is the
  polygon as before; a face stands out past it by up to about a metre, as on the cliffs.
- Seen and left: in total darkness the rocks' faint lit-edge strokes cross where rocks overlap; only visible with the
  picture brightened. Sheet: docs/v9_record/v10/rock_10_0_32.png.

## 10.1.0 (31 December 2026): the tiers move, people's marks on the chart
- Owner: "yes on moving tier clip, yes chart marks". The clip's effects are in the game on the large pictures only
  (js/tier_live.js); exotics get the pinpricks without the clip's lit signs, because only the 23 legendaries have
  signs placed (to place them on 111 exotics is its own piece of work: asked of the owner).
- The old motes canvas (legendfx.js, 7.5.3) still drew stars over a legendary's whole well on its card, against
  9.26.0's rule; it now leaves any picture that has the moving finish.
- Found while testing: the bag's item card pressed its description and skills over each other; fixed in @layer v10.
- Chart: pencilled places and the map opening with the story (both from docs/BACKLOG.md). The doorway has no mark of
  its own (it is under the Haul's cross). The faces: the owner says the fault is their structure (perfect noses,
  attractive lips, symmetry, no blemishes), which editing cannot change without warping: answered with a proposal.

## 10.1.1 (31 December 2026): the faces' structure
- Owner: regenerating the portraits will not work; "try your best". 10.0.16 had said shapes are never moved (a warped
  nose "did not read": it was too small to see). The portraits are profiles, so a face's structure is its outline:
  tools/portraits/shape.py pushes each person's nose, lips, chin and brow by 4-7 px, a different way for each, and
  adds moles, pocks and faint scars. Sheet: docs/v9_record/v10/faces_shape_10_1_1.png (before, after, in pairs).

## 10.1.2 (31 December 2026): softer jaws, June's mouth, Finn's hair
- Owner, on 10.1.1's sheet: "its fine but they still have very sharp jawlines and junes lips are still very defined and
  curvy, finn has a light patch on his hair". shape.py: jaw_soft, lips_plain, hair_fix. Sheet: faces_shape_10_1_2.png.

## 10.1.3 (31 December 2026): the next pass
- The temple's silt drift rebuilt (the last of the rock work); the grey two-window boat's end-on view made from her side
  view (the owner sent photographs of surface boats: the missing view is a submarine's); the smooth faces sharpened.

## 10.2.0 (31 December 2026): the crew's banded helmets
- Owner asked what "banded helmets" meant, then: "i agree go ahead" (helmets for the crew, glass kept for Kade and Ellis,
  hoses only at the Station). Built without hoses: nobody of the crew works in one place at the Station.

## 10.2.1 (31 December 2026): motes fill the box; scenes ease in
- Owner, on the review: the tier effects "should fill out more of the box"; a cutscene "immediately jumps to brightness",
  wants a gradual slow down with hunters and the thing leaving. He will review one thing at a time: ask him question by
  question. The 9.26 rule against sparks floating in a picture's empty water is replaced, for the moving finish, by
  motes that the item gives off.

## 10.2.2 (31 December 2026): the plate waits for its face
- Owner, on the blockade clip: Kade's plate came up for a frame with no portrait, then jumped when it arrived. He approved the legendary particles ("good for now").

## 10.2.3 (31 December 2026): silt haze; a camera's Space
- Owner, reviewing one thing at a time: narration (14 lines) right; the rock, cliffs and boulders good; my front view of the
  grey boat accepted. The silt was too smooth: lumps and a haze. He asked whether a sub near the bottom should raise silt:
  proposed, not built. "Holds 18 exposures" becomes "Space 18" with a film-frame mark.

## 10.3.0 (31 December 2026): silt raised off the deep floor
- Owner's idea (a sub near the bottom picks up silt), agreed after a proposal: both sub and diver, from 1,000 m down, the whole
  abyssal plain. The first slope rule (level ground only) left almost no silt anywhere: this sea is steep throughout.
  Seen lit only on a test sheet (docs/v9_record/v10/silt_clouds_10_3_0.png); staged shots kept landing among rocks.

## 10.3.1 (31 December 2026): the chart's names in the game's font
- Owner: the pencilled names read as a generic font; of three ways (the game's font, rougher handwriting, his own hand) he chose the game's font. He also found the silt clouds pasted on (seen on a flat test sheet): a fix is proposed, not built.

## 10.3.2 (31 December 2026): no line from a chart name to its cross
- Owner: the pencil line pointing to the cross looked out of place. Each name now stands close beside its cross.

## 10.3.3 (31 December 2026): silt rooted in the floor
- Owner agreed the fix. Recording it in play showed the larger fault: the silt was never seen (behind her in the dark, gone
  before she turned). Shortfall: the clip (docs/v9_record/v10/clip_silt_10_3_3.mp4) runs mostly over a flat rock shelf,
  where no silt is raised; it shows on real seabed at the clip's start. The look in play is to be judged by the owner.

## 10.4.0 (31 December 2026): the brine pool entered; silt as murk
- Owner, on the silt clip: the brine pool should be enterable by sub and is too small; the sub's lights glitched as she
  turned over it; the sediment looked pasted on. The glitch was the test's own doing (a script holding her below the
  height the game floats her at, so she flickered between two heights each frame); with real stick input it is gone.
  I had called the pool's surface a rock shelf: wrong. The reward on its floor (a strongbox, once) was my choice.
- Clip: docs/v9_record/v10/clip_brine_10_4_0.mp4. The silt's new look was not seen lit in that run.

## 10.4.1 (31 December 2026): why things shimmer
- Owner: "Hull leaking" shimmered as past things had (boats, clouds); he suspects camera positions and rounding and asked
  for every place it happens. Found: no rounding fault in the view's arithmetic; the cause is the world canvas's low
  resolution on phones with nothing on whole pixels. Words fixed; camera snapping and a finer canvas are trials for him.
  No silt over or in the brine pool (he noticed there was none: made a rule).

## 10.5.0 (31 December 2026): the view on whole pixels; the beach's getting up
- Owner, after trying the unchanged link: glitches still obvious; no walk on the beach; a flash of the beach before the
  dark; no getting-up; frame rate uneven; the shallow coral "zoom in and out shift left and right as if its rendered...
  it should be very much baked into pngs with parallax". Plan agreed: fixed zoom and whole-pixel view, scenery baked
  into parallax strips, frame rate measured, the beach opening. This version is the first and last of those; the
  strips and the frame rate are next. The old gradual 19-22 m view and the 1.3 s rigid turn upright are replaced.

## 10.5.1 (31 December 2026): bootees
- Owner: the green boots do not fit, and Margaret wears the same. They were 4.0.0's olive deck boots drawn for anybody on
  land. Replaced by dive bootees per person. util.js shade darkens below 0 (above 0 it goes to white: the first try was white).

## 10.5.2 (31 December 2026): the glide, the foreground as a place, the shore, back on the beach
- Owner on 10.5.1 on his phone: most issues gone, still micro-jittery and stepping; the title's reef foot rides with the
  view and the corals' parallax is wrong; a block of sea by the beach; reopening the game on the beach put him in the
  water. The stepping was the whole-pixel view itself (10.5.0), as warned then; the leftover fraction now slides the
  canvas. Resume keeps `ashore`.

## 10.5.3 (1 January 2027): zooms, the coral's jitter and pop-in, the crawl-up back
- Owner on 10.5.2: zooms still jitter; coral still micro-jitters and pops in on entering the water; all coral a "perfect
  distance" from the seabed (he wants 2.5D: going behind things, parts beyond the real floor: proposed, not built); he
  no longer crawls up (10.5.2's resume fix had replaced the opening's lying state: fixed); a darker chunk at the
  screen's foot at the start (not found: asked).

## 10.6.0 (1 January 2027): the reef in four depths; the profile and the audit
- Owner: go ahead with 2.5D coral (the middle path: he passes behind small tufts, big things still open round him);
  then look through the code for inefficiencies and things better laid out as pictures; then a screenshot pass and a
  list of what to do next. Tried and not kept: the reef's layers on canvases twice as fine (a third more drawing
  time in the profile); painting the home water's animals at the loading screen (only 28 kinds are held).

## 10.6.1 (1 January 2027): three more from the audit
- The far seabed's distance pictures are cut at places in their own layer (they were cut at columns of the screen and
  warped as the view moved); each piece of the reef's foreground takes the shade of its own depth; the tunnel's
  foreground heaps are places (they were fixed to the foot of the screen). The getting-up's third pose stands higher.

## 10.6.2 (1 January 2027): the pass's report
- docs/PASS_REPORT_10_6.docx (tools/workbook/pass_report_10_6.py; sheets in docs/v9_record/v10/pass_10_6): two
  screenshot passes (the world; every screen), the audit, and a ranked list of what to do next. Nothing from the two
  lists of findings was changed. The deep floor's lit edge is as it was before 10.6.0 (see CLAUDE.md, Performance).

## 10.7.0 (1 January 2027): the rule of places; no animal painted on the phone; poses melted
- Owner: by "not 60" he meant animations that step at 6-10 a second (the boat's steam once came in at three), and the
  family of faults where a thing's look follows the view: "make the game structured so these things don't keep
  happening"; bake the animals; everything in order (sweep, particles, poses, bake, seabed tiles). The rule is in
  CLAUDE.md; the sweep is docs/SWEEP_10_7.md. The seabed as tiles is the step still to come.

## 10.7.1 (1 January 2027): the rest of the sweep's high and middle lists; bodies held by weight
- Owner: "yes continue" (the remaining sweep faults, then the seabed's painter). The seabed's repaint turned out to be
  seldom and not the cost; the profile's notes are in docs/SWEEP_10_7.md.

## 10.8.0 (1 January 2027): the structure, and the tests that hold it; the pass's clear faults
Owner: "forget the things waiting on me and bigger game work for now, right now... is specifically a highly intensive,
structural overhaul of the game with tests to make sure it doesn't break anything, including visible fixes"; "whats
missing would be specific ones that are hard to pin down... so that comes down to structure"; "yes go ahead with
everything... dont come back to me for anything".
- **The picture tests** were built first (tools/tests/frozen.js, scenes.cjs, shots.cjs, shotall.sh, shotcmp.py): a held
  clock, dice and timers, one fixed sea, 41 scenes, two builds compared pixel for pixel. Lessons: a clock that stands
  dead still hangs every "work until so many milliseconds have gone" loop (it ticks a hair at each reading, within the
  frame only, or two runs drift a pixel apart); the sea's own fish cannot be in a comparison (four are set beside
  him); fires differ between runs of one build (reported as "near"). It caught a real fault on its first use: moving
  the far seabed's placing into js/view.js, a name was declared inside a block and used after it, the error was
  swallowed, and the far pictures silently stopped drawing at the Station. Nothing else would have shown it.
- **render.js cut up**: `render` (1,900 lines, 211 statements) into eleven stages by tools/split_render.cjs, which
  reads the function with a parser and carries every local that crosses a cut on `F` (27 of them; 3 that are written
  again became `F.x` everywhere); then the stages and their helpers into ten files by tools/move_methods.cjs. Every
  scene the same before and after. **main.js cut up** the same way: `update` into stages (its 690-line `if play`
  block into seven), then update, skills, tutorial, story hooks and trade into five files by tools/move_functions.cjs
  (two loose variables, how long F and C are held, became one object's fields so they could be written from another
  file). Every scene the same; phone, beach and story-walk tests pass.
- **js/view.js** and tools/tests/places.cjs (see CLAUDE.md). Through it now: the reef's layers, the tunnel's heaps,
  the far seabed, far kelp, far animals and far living lights (which had taken the whole of the picture's slide, not
  their pace's share), and the sea surface's line in the scene, in the light map and in the storm's wash (corners
  every 16 px of the screen: now every half metre of the world). These last show as a hairline along the waterline in
  five scenes, as meant.
- From the sweep's open list: living lights past ninety are thinned by faintness (they were thinned by their place
  in the list, so which were missing changed with every animal that came or went); Dauntless's cracks each live a
  little under a second and die away (they all jumped three times a second).
- **Gone**: the old "far living lights" of 4.28 (kept in screen pixels, never drawn on a phone); the soft-light murk
  texture set up every frame and never drawn on a phone; the trial switches `?camsnap`, `?sharp`, `?nosnap`,
  `?noblend`; a test that could never be false. Kept: the early asking for the nearest kinds (main.js nearKinds):
  with the animals baked it fetches their files before they are in view, which is its use now.
- **The pass's clear faults** (CLAUDE.md, "The pass's clear faults"). Judged and left: the item pictures were
  measured for strong gold (hue 26-54 degrees, strength over 0.42): one bag is over 12 % and nothing else over 6 %;
  the Abyssal Hardsuit's and the Forgotten Armour's pale cream-brass is under that line, and repainting two suits is
  the owner's call. Not done: the longest lines were not broken; the art-heavy findings (the deep plain by the vents,
  the reef's coral pieces, the Old One's cave, the creator's diver) wait, each needing references or the owner's eye.

## 10.8.1 (1 January 2027): the vent field is dark again
The pass's worst-looking place was the deep plain by the vents: "the whole frame washed rust-orange". The cause was
its light, not its paint: each of six vents was an orange light nine metres across in the light map under a brown haze
twenty across. A mouth is now a small dull ember of the deep red and the haze a faint warm grey. Before and after:
docs/v9_record/v10/fixes_10_8/vents.jpg. Not done there: the field's boulders are still large flat polygons with a
ruled lit lip (10.0.32 gave painted faces only to steep runs five metres tall); they need the rock builder's work and
are the next art job.

## 10.9.0 (1 January 2027): lighter type, the item card after Vampire's Fall, breathing light, the buoy and the hoard
Owner, on 10.8.1's pictures and a Vampire's Fall item card he sent: "make all scrolls displayed the same way just
scrollable... make the purple color of the rarities a bit darker vigorous purple... for 'unique scroll' we need a
thinner and smaller font... real light rays shift and grow and dim... im not sure what these bouys are but if they
are ours than these dont match design quality criteria. check all assets in the game for these types of simplistic
geometric past version style and elevate them to the level of daves haul... the 'refit' text sits a bit too high and
the subtext a bit too low... we do not need to write in the sell parts 'quiet' and 'gives off light'"; "our game font
of alegreya is a bit too thick, works for the depth meter but for others looks cartoonish"; "i agree with everything go
ahead with all 7". His answers: the hardsuit's and armour's brass stays ("a compromise"); the tent's amber is fine.
- **Type**: weight 600, which 251 rules and 59 canvas strings ask for, was served by the bold cut; it is the medium
  cut now (css/fonts.css), so the whole game went one step lighter in one place. The HUD's canvas and the world's signs
  were moved to 700 in their own code (33 strings) and the banner in css, so words over the water keep their weight.
- **The item card**, the scroll shelf, the Refit plate, the purple, the Old One's card: see CLAUDE.md. The old
  wording of 10.0.15 ("then what else it does (Warm, Quiet, Gives off light)") is replaced.
- **Rays, the buoy, the hoard, the asset sheet**: see CLAUDE.md.
- Kept for next time: tools/tests/screens.cjs and sidebyside.py. The blockade test, which had failed once under load
  in 10.8.0, passes alone ("caught").
- Not done: the rest of the asset sheet; long lines; more of the 223 camera reads; Sprint's streaks.

## 10.10.0 (1 January 2027): money is coins; the chests' old coins are fossils
Owner: "we need a money symbol like the vfo gold coin we can make our money gold coins too instead of $ and then
well be able to in the bottom right corner or bottom left of items write their value?" I proposed a banknote (the
palette's no-gold rule; the HUD already had notes; a second coin beside the chests' old coins); he answered
"banknotes get wet underwater, plus we already have a similar item: old coins... maybe make old coins a different
thing like token or a fossilized fish and make that the currency", and of three fossils offered (a tooth, which I
preferred for its shape at icon size; a fish; an ammonite) chose "a fossil fish... probably hatchetfish go ahead".
- The coin he had approved for the old coins (9.13.3: gold, a cartouche with its tie bar round the hatchetfish, beads
  round the rim) was used for money first. Seeing it as the money's mark he asked for another: "the coin design needs
  improving i feel. just a simple hatchetfish perhaps dark or something is good should look rusty and old, no circle
  or line". It is baked new (tools/bake_money.py): a dark rusted bronze, not quite round, only the fish struck in.
  The gold coin's painter (catalog.js drawGoldCoins), its relief (old_face.png) and tools/bake_coin_relief.py are gone.
- The "$" is replaced on the page in one place (js/coinmark.js) rather than at some 75 call sites: money() is also
  measured, compared and parsed as a string, and a picture cannot go into a string drawn on a canvas.
- 36 sums in the story's lines became "N coins" (none over two rows: talkfit). A figure with a comma after it had to
  be mended by hand ("500, coins and" to "500 coins, and").
- The painted banknotes are gone everywhere (HUD belly, rewards, the coin offers); coins.js's note painter was removed.
  The marked plate's overlay had carried a faint ghost of the old cartoon bundle over the belly: cleared.
- The fossil reads as a fish in stone down to about 28 px; at 18 px it is an uneven pale chip, which is enough to
  tell it from a coin or a pearl.

## 10.11.0 (1 January 2027): the small things and Ossie's barge are solids
Owner: "good, continue with everything else. you decide". From the sheet of old-style assets, worst first: the story's
flat small things (timber, logbook, boots, spanner, float, clump, the lath pot) and Ossie's barge (a flat side view)
were shapes filled with gradients; they are modelled and baked with the Haul's ray-caster (tools/bake_props.py,
tools/bake_obarge.py) and laid into canvases of their old sizes, so no place moved. Before and after:
docs/v9_record/v10/pass_10_11. Left on the sheet: the island's huts and tent, the wreck, the vent chimneys.

## 10.11.1 (1 January 2027): the barge's hull reshaped; the island's huts and tent are solids
Owner, of Ossie's barge: "the boat details are nice but its geometric and square". The cause: her hull was one box on
another (ruled deck, upright ends, a flat slab under water). Now raked ends, sheer, a turned bilge, a seam and frames,
a bent rubbing strake, mussel beds. The island's three huts and the Listener's tent, flat paintings until now, are
modelled and baked on their old footprints (tools/bake_village.py). Pictures: docs/v9_record/v10/pass_10_11.

## 10.12.0 (1 January 2027): the wrecks and the vent chimneys are built
Owner: "ok go ahead with everything too". The last two things on the sheet of old-style assets. The wreck, a flat
side-view painting, is one modelled freighter baked into the painter's frame, her mud bank baked apart so it takes
the floor's colour. The vent chimneys are built with the rock builder after three failed tries with round and boxed
primitives. Two lit picture-test scenes added at the list's end (vent_chimney, wreck_deck). Pictures:
docs/v9_record/v10/pass_10_12. Not done: the vent field's polygon boulders, the reef's coral, the aquarium's dressing,
the bag's stage, the creator's diver; the bag's scroll card; exotic signs; the code's long lines and camera reads.

## 10.13.0 (1 January 2027): the rocks' painter; the bag's scroll card; a thrown error
Owner: "its great, continue with whats next". The vent field's polygon boulders were every rock's painter
(scenery_draw.js drawRockArt): straight polygon sides, a fan of triangles for faces, an inked outline. Redone for
every boulder and ledge: a wandered outline with knocked corners, beds and staggered joints, no inked line (the first
try, joints and beds each crossing the whole rock, read as a cross drawn on it). The bag's scroll card lost its ruled
divider and its description went last, as on the item card. Fixed: ui.js hideGains threw when the gains were up with
no card in them (found by the screens test). 13 of the picture tests' scenes differ, all by their rocks.

## 10.14.0 (1 January 2027): the scroll's card; scrolls sold in shops
Owner, of the bag's scroll card: "this looks like a cluster of rectangular buttons and the cream white flat bar doesnt
match the quality of our game"; then "the charges bar is good... just the bar filling thing itself needs to be cooler
undulating fitting to the rarity"; "scroll on the left load and fill on the right, and no sell button - only in a shop
you can sell scrolls and sold normally like items except for pearls. combine maybe a seperate part below the
description... a list like a checklist... a preview symbol of the next rarity and a bit about its power"; "no combine
automatically". Built so. Replaced: 10.0.0's "scrolls are never in a shop's cash Sell list" and "scrolls still sell
for pearls from the bag" (they are on the Sell side now, priced in pearls); the flat cream notches (olive.css, still
there under the new rules); the Combine button among the card's buttons. I put the charges beside the scroll with
Load and Fill (his words could also be read as the charges at the card's end): to be judged by him.
Pictures: docs/v9_record/v10/pass_10_14.

## 10.15.0 (1 January 2027): the scroll's card again; the coin
Owner, of 10.14's card: "Still too many rectangles... the coin in the corner... a bit too dim and head-on doesn't
really look like a coin. I like Vampire's Fall Origins examples of a coin... everything's centered... The loading bar's
display kind of looks like the loading screen's display. It works, but it's just a cheap fix to an old problem... design
some sort of glowing particle effects. Maybe the bar itself needs to change shape... liquid physics... undulating,
pulsating, releasing particles for the legendaries... or mythics". Done: the card set from the left; the charges a rack
of glass vials of living light with a sprung liquid surface, bubbles, and slivers given off up the rarities
(js/chargefx.js; 10.14's waved bar and its CSS are gone); Load and Fill as words; the slots as the skill coins;
Unequip and Throw away as words; Combine's sockets unboxed. The coin rebaked: old worn gold, turned three-quarter with
a milled edge (10.10.0's dark rusted bronze, face on, replaced; "never bright gold" gives way here on his word).

## 10.16.0 (1 January 2027): one Equip and a pop-up of the slots; vials sized by their number
Owner: "Coin is good now, but also equip and move to, I don't understand... if you're about to replace something, pop
up, you're about to replace message... Make it simple. Pop-up screen do the job"; then "slot 1, slot 2, slot 3 is
good. also yes go with the dynamic sized flask". 10.15's row of slot coins on the card is replaced by one Equip (Move
for a worn scroll) that opens the three slots as a pop-up; the slots are named Slot 1, 2, 3 everywhere (they were
Ability 1, 2, 3). The charges' vials are broader when fewer, and a one-charge skill has one large vial (the first try,
a wide low bowl, read as a dish). Pictures: docs/v9_record/v10/pass_10_16.

## 10.17.0 (1 January 2027): Combine pressed on its own row; Throw away a bin
Owner: "equip is good, but like equip now parallels combine, which doesn't make sense because combine is right on top
of it. Maybe combine should be... not even a button, but... displayed... in the combine animation itself... throwaway
is just a text. It should be trash can icon... i mean like vampires fall origins". The Combine plate is gone: the
row's arrow lights and says Combine when all three are his, a press on the row runs the three scrolls into the next
one and then it is his. Throw away is a small bin at the right of every card in the bag (it was a plate on gear and
words on scrolls). showGains puts its two parts back if something emptied it (the screens test did, which was also
the cause of 10.13's hideGains error). Clip: docs/v9_record/v10/pass_10_17/clip_combine.mp4.

## 10.17.1 (1 January 2027): the coin's mark is three coins; no word Coins beside it; a plain Unequip
Owner: "never say coins and then the coin symbol and then the number. Just say the coin symbol and then a number. And
the coin symbol looks awkward. I like the coin symbol where it's 1 coin and then 2 coins sitting... right now it just
looks like an oval coin"; "unequip old tank back on. I don't understand why you need brackets like that in the button
as well. It's too much. Just say unequip." The mark (assets/ui/coin/money.png) is one coin standing against two lying;
the word Coins is off the bag's plate, the pearl store's coin offers and the journal's row; a worn thing's button
reads Unequip alone.

## 10.17.2 (1 January 2027): the coin's mark no longer a tin
Owner: "it looks a bit like a can of something, we need to make the upright one slightly more slanted take inspo from
vfo". Two thick coins stacked square read as a tin under a lid. The lying two are thin and offset; the standing one is
narrowed (turned further) and leans well over (turning a round coin in its own plane alone had changed nothing).

## 10.17.3 (1 January 2027): the coin's mark after the owner's picture
He sent Vampire's Fall's mark: two thick gold coins seen from above, one lying, one tipped up against it. The mark is
rebuilt so (tools/bake_money.py `lying`): two coins, each a broad oval with its thick milled edge under it. The
standing coin of 10.17.1-10.17.2 is gone. (His picture sets the mark after the figure; ours stands before it: asked.)

## 10.17.4 (1 January 2027): the coin after the number
Owner: "Coin after number" (his picture of Vampire's Fall: "17162" and then the coin). js/coinmark.js now writes the
figure and then the coin, everywhere a sum is words on the page. Not moved: the HUD's painted stack, which is part of
the plate's picture and stands before its sum, as the pearl does before its count there.

## 10.17.5 (1 January 2027): the coin's mark as one pile, in antique gold
Owner: "maybe this would be copying vfo too much? but i think the coins look too seperated. its good, but not artistic
and the the color looks abit off". Said to him: two coins tipped together is a convention, the coin itself is ours.
The tipped coin now rests half over the lying one; the gold is deeper and warmer, dark in the fish's hollow, its edge
no longer olive. Still a computed picture: a painted coin of his own would be fitted if he sends one.

## 10.17.6 (1 January 2027): the coin's gold pulled back from orange
Owner: "it says orange for my phone. I would say keep it around the same color as Vampire's Fall Origins, if not
slightly more tarnished." The face went from (0.60, 0.40, 0.155) to (0.64, 0.465, 0.17), its rust greyer, and every
coin's edge (the mark's and the HUD stack's, which had stayed olive) to one gold. Before it: a deep antique gold,
10.17.5.

## 10.18.0 (1 January 2027): the code's long lines
Owner: "before starting all this do code clean up". Every module in js/ and data/ was put through one formatter
(tools/format.cjs: prettier, 150 columns) and long trailing comments stood above their lines (tools/wrap_comments.cjs).
56,000 lines became 186,000; lines over 200 characters fell from 7,355 to 289 (what is left is long strings and block
comments). Each file was written only if its syntax tree came out the same (two harmless differences are allowed for:
a dropped empty statement, and "a && (b && c)" written flat). Proved by the picture tests (41 scenes the same, the
tunnel's two fires "near" as between any two runs), the phone tests at both sizes, the beach, every screen, the
places count (223 and 9, unchanged) and ESLint's undefined names (none new).

## 10.18.1 (1 January 2027): camera reads behind js/view.js
tools/view_codemod.cjs found, by the syntax tree, every "(x - cam.x) * k + W / 2" and every "cam.x - cam.w / 2" and
their like in the stage files and put js/view.js's viewX, viewY, viewLeft, viewRight, viewTop and viewBottom in their
place (the same arithmetic in the same order): 40 expressions in six files, the count 223 to 183. Picture tests: 40
the same, the three fires "near". What is left is mostly the camera's own easing, the view's depth read for the
water's colour, and layers at their own pace: each needs a hand, not a tool.

## 10.19.0 (1 January 2027): a sign on every exotic
Owner's go on the parked pass. js/exo_marks.js holds one hieroglyph for each of the 111 exotic pieces of gear and
three exotic helmets (the glass bubble has none), read off gridded sheets kind by kind (tools/tests/signsheet.cjs),
snapped a few pixels onto the thing itself, then checked close up and 17 moved by hand (off a plate's lettering, off
a band, onto a crate's door). Signs chosen by the thing's name where it has one (night for Lightless and Sunless, a
spirit for Ghost, Wraith and Phantom, water for Rime and Frozen), else by its kind (breath for tanks, protection for
suits, an eye for cameras). tier_fx.js cuts them in cornflower; tier_live.js brings each one's light up and down
slowly on the large picture. Sheets: docs/v9_record/v10/pass_10_19.

## 10.19.1 (1 January 2027): the HUD's coin and pearl after their numbers, the title's coin, a forged bin
Owner: yes to all three. The HUD's painted coin stack is gone from the plate's picture: the sum is written where it
was and the coin mark drawn after the figure, wherever it ends; the pearl is drawn after its count. The title's save
lockers show the sum and the coin with no word "Coins" (seen only through the coin mark's own test: a saved locker
was not shot). The bag's bin is a small forged pail in the kit's warm grey (tools/bake_bin.py), no longer a drawn line.

## 1 January 2027 (no version): a coral builder, not yet in the game
Owner: "i feel you can do a great job, we dont need photorealism, but we just dont want cheap code rendered geometric
things", then 14 photographs of coral (kept in docs/v9_record/v10/coral_refs) and "as for the aquarium... sandy bottom
basic coral is fine". tools/coral grows 14 kinds and tools/bake_coral.py bakes 36 pieces into assets/coral. Laid on the
reef for a test (CORAL=1 node tools/bake_reef.cjs) and shot in the game: better close up, weaker at the game's size
(thin fans and dim sponges are lost where the old bold shapes read). Nothing was put in the game; the sheets were
shown to him with that said.

## 10.20.0 (1 January 2027): the reef's corals, bolder, in the game
Owner: "Make it bolder". The coral builder's pieces were tuned for the game's size and laid on the reef: lit from
above with a lifted shade side, colour strengthened (then pulled back a step: neon anemone bases, a mint boulder and a
lime brain coral were too much), fan branches twice as thick with a web of tissue between them (at 0.4 alpha it was a
ghost; 0.66-0.92 now), fans 1.2 times and soft corals 1.6 times their old places' width. Soft corals and an extra fan
joined four of the home reef's pieces. Before and after: docs/v9_record/v10/pass_10_20. The kelp water's pieces, the
deep's and the aquarium's are as they were.

## 10.20.1 (1 January 2027): no disc of light over a thing to pick up
Owner, of a pale circle by the diver in a test picture: "does it have bioluminescence?... why is this perfect
circle... way too bright... into the sand a bit too much". It was the interact highlight (6.5.1's "light lifts and
settles") over a clam and two mussels: a 'screen' disc at least 30 points across, unclipped. (Two wrong guesses first:
a glowing test animal, then a skill.) A pickup now brightens in its own shape; the same light on doors and gates is
cut at the ground. Not done in this version, and owed: every living light and every skill's effect checked against
a wall in the dark (the first test batch for it came out black), the kelp as baked fronds in clumps, the boulders
bedded into the sand.

## 10.20.2 (2 January 2027): lights and skills stop at walls
Owner: "check all skill effects and animations do not go past walls... and light as well. Like it might extend a bit
into the sand, but that's about it." tools/tests/walls.cjs puts the diver against a cliff at about 850 m and casts
every skill family at its highest tier. Found: effects drawn in the water were already cut (10.0.0), but (1) every
light that is not a beam lit the rock's inside as far as it reached, (2) the burst that opens every skill laid its
pale disc over the rock, (3) glows hanging in the water were not cut. Fixed: groundShade takes the ground beyond a
metre's skin back to dark after the light is laid (in dark water only), the burst and the glows are clipped to the
water. By day the sun's shafts no longer lie over the ground's section either. Left: boulders' insides.

## 10.21.0 (2 January 2027): the kelp forest as baked fronds in clumps
Owner: "there's too many parallel kelp forests... there's just a row... It doesn't look natural... maybe make them
like a PNG... already defined where placements are"; the depth (behind him, in front of him, far off) to stay. The
cause: every stalk was one line with a blade to the left and one to the right every 2.4 m at one angle, and the
stalks stood every metre or two. tools/bake_kelp.py bakes fifteen fronds (giant kelp: twined stipes, bladders, blades
in uneven groups streaming one way); the near stand, the back stand and the far forest all use them; about four in
ten stalks are taken out in clumps. The old blade sprites (bladeSprite, bladeMip) are left in the file, unused.
Before and after: docs/v9_record/v10/pass_10_21.

## 10.21.1 (2 January 2027): rocks bedded in the sand
Owner, of a pale cracked boulder on the reef: "it just doesn't belong... It's just a rock pasted on". A rock's whole
polygon was drawn over the floor, buried part and all. Now its picture is let go below an uneven line just over the
floor, with a little shade over that line and growth in patches in the shallows. A first try painted sand onto the
rock and covered most of it.

## 10.21.2 (2 January 2027): a rim of rarity light on the cast's signs; the kelp slimmer, lighter, rooted
Owner, of a wall-test shot: "I see the light kind of making a hole in the wall... Is that a hieroglyph?... make the
hieroglyphs also on the edges glow the rarity's color... pulsate and look very powerful". It was Flare's sun sign (a
disc with a dot), cut dark, over Flare's own bright water. Every sign now has a pulsing rim in its rarity's colour.
And of the kelp: "a bit too thick and dark, and the bottom of the kelp stock doesn't fade into the sand": fewer and
slimmer blades, lighter colours, the near stand no longer shaded, the foot faded and sunk 0.3 m.

## 10.21.3 (2 January 2027): the signs' rim pale, the wall dim and not black, the kelp's curl varied
Owner: the legendary signs' "hyper blue, no, I don't like that" (the pale ones "are what I would like to see"); "the
wall is just entirely black... It looks unnatural"; the kelp "all the same curviness". The rim's colours are brought
most of the way to starlight; groundShade is 0.09 a step from 1.2 to 6.5 m (it was 0.32 from 0.7 to 3 m, and the
glows no longer painted over the rock hid how dark that was); each baked frond has its own curl. Proposed and
waiting for his go: a slow current that carries the marine snow and leans the kelp, tiny living specks that flick
against it, and plankton with a blue sparkle at the surface at night.

## 10.22.0 (2 January 2027): the cast in four beats; the current, the small living things, the fins' sparks
Owner, on the cast: the signs "shouldnt look bright... its like the sun and you cant make out their details.
brightnes sis not the issue - its always animation - undulating better explosion /release animation, better start
animation... more ancient look symbols, symbols clear and centererd on screen, screen dimming"; they "should
disappear and explode/release its enegrgy by the time a skill is activated fully". Three tries had treated it as
brightness (10.21.2 a strong rim, 10.21.3 a pale one). Now: arrive, hold, gather, release (skillcast.js drawCast);
the rim only in the gather and the release; no colour laid over a sign; pits and chips cut from the carving; the row
just over the diver; gone 0.4 s after the skill fires (BREAK_T 0.4; it had faded over 0.55 s and the dark over
1.6 s). The wind-up stays 1.5 s (decided for him: a longer one delays every skill in play).
On currents and plankton he agreed to the proposal, "keep it subtle", and added: "some organisms not even blue, eg
in the deep sea some planktons only show with you are lighting it up and you cant make out its details, mostly
marine snow sized specks that move erraticly or drift against current". js/current.js is the one current (the
snow's old drift, now also leaning the kelp); drawPlankton the specks; fin sparks at night near the surface. The
current moves nobody (decided for him: a push changes how swimming feels).
Not done: the picture tests were not re-run in full (every scene below 150 m now has specks in it).

## 10.23.0 (2 January 2027): god signs, the row through the screen's middle, pinprick sparks, boulders, the kelp water's life
Owner, on 10.22's clips: the blue dots "are too big and... too concentrated in one area... few and far between...
more like pinpricks"; the signs "should be centered straight in the middle of your screen", spaced by their size,
the legendary and mythical sizes "kind of like the same"; and the mythical signs not known as hieroglyphs: "is there
a different way to write this? Maybe about a god". Asked through the diver or either side of him: "Through him...
since certain skills can be used in the sub". Then "more god like symbols for mythics, then legendaries etc. no
duplicates. go ahead with everything" and the two left-overs (boulders lit through; the kelp water's old paintings).
Done: GODS per family (decided for him which god goes with which family; the sheet is
docs/v9_record/v10/pass_10_23/cast_signs_sheet.jpg); the row at the screen's centre, one height a row, spacing a
share of the height; fin sparks one pixel and about one a second; big rocks dimmed inward; eight kinds of the kelp
water's life grown and laid into the cold zone's pieces (and wherever else those animals stand).
10.22's row "just over the diver" is replaced. Not done: mussels and sea squirts; the picture tests in full.

## 10.24.0 (2 January 2027): the tier's mark second in the row; signs chiselled in and broken into pieces
Owner, on 10.23's sheet: "all rarities should have at least one constonant looking one like the squiggly or the
rectangle and all mythics have their second character as this [the kneeling god, arms raised] or something and
legendaries have the second as the eye. also the collapse animation looks lack luster its just lines and also the
appear animations especially for the mythic was just a fill from bottom to up". Asked how a two-sign mythical
carries a consonant: "no duplicates means no repeats exactly, for 3 character legends and 2 character mythics that
should be fine, using non constonants if you have to". So: Mythical god + kneeling god; Legendary god + eye +
consonant (CONS, decided for him which consonant goes with which family); 10.23's "no god or animal serves two
families" is now "no two skills cast the same row". Tidewarden, whose signs became the tiers' marks, takes the two
ladies; Snatch the resting lion (its vulture went to Tidewarden's second place). The arrival and the release were
rebuilt (CLAUDE.md). The wind-up is still 1.5 s and the release 0.4 s.

## 10.25.0 (2 January 2027): the cast slower, straining, its pieces flung off the screen
Owner, on 10.24's clip: "animations a bit too fast probably, it should look lik eits struggling, maybe jitters or
wiggles a bit and the pieces should fling out of the screen especially for mythics". The wind-up went from 1.5 s to
1.8 s (decided for him: the figure offered earlier as the most a cast should take, since it delays every skill in
play); the strain fills its second half; the release throws the pieces outward (10.24 ran them into the diver) and
takes up to 0.9 s.

## 10.26.0 (2 January 2027): a plain coin; the cast made plain; the burst uneven with rays; money seen and heard
Owner: "the coins look kind of awkward the haatchetfish outline makes it look hollow maybe either we copy vfo design
type or we just use green money clipart symbol type thing"; the mythical's "expanding rings of light... are all the
same and boring. id say the ripples distort the world around you? or not perfect rings? maybe rushes marine
particles away? maybe does a shimmering ray effect?"; and the cast "too cluttered": dim 30-70 %, signs fading in
over 1-2 s, 2 s for the first rarity to 4 s for mythics, nothing after but an imprint for 2-4 s on legendaries and
mythics. Then: coins and pearls flying to the counter with sound, and "skill fires or is allowed to fire at the end
of the full cast". "agreed go ahead with everyhting".
Done: the coin's face plain (decided for him among plain, stud and raised fish; green notes were argued against:
"banknotes get wet underwater", nothing clip-art); the cast rebuilt to his figures (the steps between 2 and 4 s
and 30 and 70 % decided for him); the burst's front stretched and turning, the snow carried out, rays on Hearts;
js/moneyfx.js. Removed with the old cast: the rim of light (10.21.2-3), the four beats (10.22), the chisel and
pieces (10.24), the strain and the flung pieces (10.25), the 1.5 s then 1.8 s wind-up.
Kept from those rounds: the god rows, the tier's mark second, the row through the screen's middle, one height a row.
Not done: the burst's bend of the world is still a circle (only its light is uneven); the picture tests in full.

## 10.26.1 (2 January 2027): coins and pearls hang where they were tapped before they go
Owner: first "they should start from the dead center of the screen", then "i guess it would make sense for them to
start where they were tapped if so, but they should float around that area a bit more eg for 1 second before
gradually falling to the corner". Each spreads a little way from the tap, hangs about a second rocking, then eases
to the counter (they had gone straight there within a second). Waiting on his go, from the same message: less flash
and more bend on the top bursts, spear-like turning rays, ray lines in the imprint, the dim snap he saw on the
third cast of the clip, and the coin (raised fish, darker rim, brighter middle, a soft join between the two).

## 10.26.2 (2 January 2027): the bend seen at the top, spears for rays, rays in the imprint, the coin he chose
Owner: "i like the basic heiroglyph collapse animation a lot, it distorts the water around you... the mythic ones
idk if its hard to see but i dont see that. i want lines also like rays to be burned into the screen after a
mythic or legendary charge too... these rays are just rectangles they should be like lines like an ancient power
and rotating like spears and powerful. i like this coin design best, but the edges need to be less bright and the
middle hsould be a bit brighter and it should kind of fuzz into the second coin"; and of the clip, "some of them
snapped to screen to a certain blackness or dimness instead of gradual and snapped back... the unique one". Then
"the otehr 5 items go ahead as well".
The snap: a unique skill cast alone, twice over, dims and lifts evenly (mean brightness of every frame measured,
no step over 0.7 of 255). It was the clip's own doing: tools/tests/castclip.cjs placed the diver again before each
cast, which reset the eye's adjustment. The test places him once now, and a cast begun while the last one's dark
is still lifting keeps the darker of the two. The coin he meant was read from his crop as the raised fish.

## 10.26.3 (2 January 2027): the light's step found and mended; the top bursts as the Unique's, larger; no rods
Owner: "the unique one dims then snaps to bright for some reason that was the problem i noticed earlier. no, i
still like the unique one a lot more than legendary and mythics, the rods you made look untural. id say just do
the same effect as unique plus some light and some dazzle but just bigger".
The step was real and was not the cast: 10.26.2 had put it down to the test. A Heart's skill light (Pharos, 3.2)
ending over the Heart's own glow (1.6, while mythT runs) faded to nothing and then came on at 1.6 in one frame
(7.6.29's "fades to the new one" had never crossed over). Measured after: 54 falling evenly to 11, then rising
evenly to 42. Handing over part of the way down was tried and showed as a drop (the two lights reach 110 m and
45 m). Removed: the spears of 10.26.2 from the burst and from the imprint (the imprint's lines were his own asking
one message before; they are the same shapes as the rods he rejected, and are out with them), the Heart's
whole-screen flash. Added: glints behind the front on Legendary and Mythical.

## 10.27.0 (2 January 2027): the top releases slow and single; baked rays; the blue aura; overbright and afterburn
Owner, with five pictures of light bursting through water and dust: the mythical and legendary releases "a bit too
quick and lfashy... not in the charge but in the release"; "the mythic skills little dots should all disappear, we
should replace them with maybe a glowing deep blue electric aura around the diver or something and use rays and
lines"; the triple light ray "should fade out or disappear after use its quite annoying"; "the effect feeling
powerfulness should come from afterburns and overbrights like the screen can lose saturation". Asked which three
bursts he meant: "the 3 light ray bubbles that expand for the mythics making it look cluttered and unnecessary".
Done as CLAUDE.md says. Decided for him: the aura on Mythical only; the wave's times (2.8 and 3.6 s); the beams'
three seconds for every light skill, the Lighthouse included (it kept them for good). Removed: the Heart's embers
(7.4.x), 10.26.3's glints, the second wave and inner glow on the top tiers. A first bake's heart burnt to white
with two pictures laid over each other and was halved.

## 10.28.0 (2 January 2027): the Voice of the Abyss; light skills leave the water dark; a Mythical floods blue
Owner: the ray picture "should be an entity in the game... called the voice of the abyss" (its story in his words in
CLAUDE.md); "light skills have this issue where it makes the world look unnatural fake and safe... i was thinking
night vision eg things in the dark show their outline as green"; the aura "is literally electricity right now which is
not good, id say just make the water supersaturated and blue"; a Mythical's rays "seem to appear twice... just make it
bigger". Agreed in talk: pale light on what is there in place of green outlines (green kept in mind for Echo); a
Legendary drains colour and a Mythical floods; the Voice is optional and found any time, not a step of the story.
Decided for him: its place over the pit (inside the pit a sub does not fit), that the dark's dangers keep off in
its light. A first try wrote six lines in the water beside it; the owner, mid-build: "no, dont give it environmental
dialogue, make it a text boxed interactive thing", with new lines and a story for it (an anomaly on the radar, a
photograph, a collapse bomb, a choice). The words were taken out; it ships silent until that is agreed. The ray bake is fewer, broader streaks and
softer (streaks finer than a pixel near the heart broke into dots at the Voice's size). The thresher shark's long
tail was checked against the real animal and left.

## 10.29.0 (2 January 2027): an implosion falls inward; a Mythical's signs seen double
Owner, of a test clip where the sub failed: "the implosion looks like an explosion which is not good so improve the
implosion look"; "the mythic skills in the charge up should also have this double vision hard to focus on the
character type of look, not on the world but on the hieroglyphs like shifting into focus until finally, boom".
Done as CLAUDE.md says. Not touched: the torn plating's own painter (flat shards from 4.8.3), which now lies in one
clump and shows its age. In the same message he set the lore (the Second Sea is an alien world dimensionally
joined to this one; both are real and nobody is lying) and outlined the Voice's quest (Kade's crew's big sub, 53
minutes of air, rated 4,970 m; alone in their best suit from 4,983 m; kill or spare; the radar signature gone
either way): recorded in docs/BACKLOG.md, not built.

## 10.29.1 (2 January 2027): said lines hold their place; "The sub has imploded"; a Unique's cast dims half as much
Owner: the line "the sub is lost..." "micro pixel shifts into position and focus briefly, please again, ensure all
text and assets never do this. also the text is too confusing just say 'the sub has imploded'"; "the unique
hieroglyphs dim the screen currently a bit too much, make it about half". The old line was "The sub is lost. It
waits in the Margaret's cradle". The marker line's block ("Turn around.") takes its height once too. Not swept: other
words that follow a mover.

