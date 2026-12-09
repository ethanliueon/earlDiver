# Version 9: the master plan (everything agreed with the owner, and what comes next)

The one plan to follow. It gathers every decision from the version 9 conversation (in full: docs/v9_record/
CONVERSATION_V9.md; every owner message: docs/OWNER_MESSAGES.md; refresh both with tools/save_conversation.py), so it
survives any compression. Where an older plan (docs/PLAN_9_7.md, docs/V9_RECORD.md) disagrees, this file wins; where
this file and a later owner message disagree, the message wins and this file is corrected.

Nothing below is built until the owner says go. Once he does, the steps run in order without stopping (standing
order), each one built, judged (part 0), shown at both sizes with its "still wrong" list, and pushed.

---

## Part 0. How everything is made and judged

- **The vision** (owner): "it doesn't look bad, it needs more cohesion": one game, not several stacked. "Always adding
  microdetails and improving the consistency." Mystery lives in the detail. Keep the structure and placement; change how
  things are made. Never "take the colour out". The look is gathered in docs/STYLE_GUIDE.md: read it before drawing.
- **Judging** (owner: "really compare and contrast... bring that out to me"): before beside after, in its real place with
  its neighbours (HUD, boat, buoy, banner), at 844 x 390 and 667 x 375, zoomed in as well as at a distance; size against
  its neighbours; then the checklist: overlaps; parts of a drawing showing (skids, margins, rectangles); floating;
  fixed tilts; rings or boxes round things; anything plainer than its neighbours or made another way (a gradient
  beside a baked solid); colours the owner did not name; words that talk. A written "still wrong" list goes with every
  set of screenshots.
- **Mock first** for anything new to the eye; the owner chooses from pictures, not words.
- **What Claude does and does not do well**: hard objects modelled and baked, cutting and fitting the owner's pictures,
  layout and consistency: yes. Soft painterly art from nothing: ask for references or give him prompts.
- **In planning**: be curious and critical, ask for references, give a view and alternatives and ask which he prefers.

## Part 1. Clear fixes (done in 9.7.0)

1. The profile (anglerfish plate) stays on screen over small cards; the mark's eye becomes part of it, shown and
   hidden with it. Only full-screen rooms put the HUD away.
2. Banners wait while a panel is open (never over a page's title).
3. No fixed tilts anywhere (stamps, stickers, the Old One's things, tags); only real motion tilts.
4. The marked eye red, not orange.
5. The lamp one colour at every depth; marked, the beam dims instead of passing through white.
6. (done 9.7.0) **Weather** (owner): only the story's bad moments turn it, used rarely; no overcast after a death or while marked;
   a change waits at least 30 s and turns while the sky cannot be seen (below about 10 m, or in a death's dark); at the
   surface it turns slowly.

## Part 2. The dialogue (done in 9.7.0: draft docs/DIALOGUE_DRAFT.md, waiting for the owner's own rewrite)

1. Rewrite docs/ORIGINS_VOICE.md: real spoken sentences, coherent and natural above all; each person's character felt
   lightly, never in every sentence (Dave may be abrasive). The 8.3 rules that made every plate one clipped statement
   go.
2. "Disregard all lines": re-look at every line in the game (the story, the tutorial, people's lines in the world) for
   coherency first, then voice; longer talks where thin; story content unchanged. A strong draft; the owner then does
   his own rewrite and asks for a new version.
3. **Lines appear word by word**: each word fading in quickly, about 4 to 5 words a second, long words a little longer;
   pauses at commas, longer at full stops, longer at "..." and dashes; one tap shows the rest, the next goes on; each
   person at a slightly different pace; only spoken lines (written things appear whole).
4. Long dialogue, descriptions and notes in Alegreya's ordinary letters; names, titles, labels and figures stay in
   Alegreya SC (part 3).

## Part 3. The style sheet and the kit (into the whole game)

The style sheet (docs/v9_record/mine_style_*_3, tools/bake_ornament.py, tools/style_sheet_mock.py) is the source.

**3a. Finish the sheet** (shown to the owner before it is used):
- Frames: each panel's whole frame baked as one piece at its own size (done): a forged, worn strip; small scroll
  corners; small scrolls, barnacle pairs and root tufts along every side at uneven places; rope at uneven places;
  pits, scratches, salt and rust runs. Owner: "too cramped, smaller corner ornaments, more of them" (done).
- Still to bring to the frame's level: the tabs and buttons (curved shoulders, wear, no clean edges), the money box,
  the empty slot, the close mark, the item well, the divider ends. Nothing stuck on top; more curves, less geometry.
- Coral only on the largest and the legendary corners.
- Empty slots: a bare socket or an engraved ghost of what goes there (owner to choose).

**3b. Type** (all capitals gone in 9.8.0; descriptions and dialogue in Alegreya's ordinary letters come with the kit, 3e): two roles, one family, few sizes (three, plus the depth figure): Alegreya SC spaced for names, titles,
labels, buttons, figures; Alegreya for descriptions, dialogue, quest notes. **Nothing in all capitals** (owner, after the
kit mock): mixed case in Alegreya SC everywhere, so real capitals are written bigger; every `text-transform: uppercase`
and every caps literal in the code goes. Card stats: "HP +620" for health, "Efficiency +6 %" for a fin's air saving.
The Skin of the Old One is "Forgotten Armour" (owner, 9.7.0).

**3c. Colour meanings**: blue living light is power (bioluminescence, auras, runes); red is danger, blood and the action
(the deep blood red, about #2B0A0A to #41100E on plates); air blue; rarity colours only on items; living-light blue
for what guides.

**3d. Rarities** (done 9.8.0; the effects per tier are part 6): names in plain colour, no glow:
common grey #BABCB8, rare green #80B070 (was "uncommon"), unique purple #A987C6 (was "rare"), exotic cornflower
#84A0FF, legendary sky blue #96D4F0, mythical starlight #CEE4FF (scrolls, Hearts, giant pets). The code's keys stay;
only the names and colours change, everywhere a rarity colour is drawn (names, kind lines, odds tables, scroll
backgrounds, coin faces, sparks). On the journal's paper the top tiers in a deeper ink of their blue.

**3e. Apply the kit to every screen**, layouts kept: bag and locker, the item card (in VFO's order: name, kind line
"Legendary fins", picture, key figures on the divider, a hanging Compare tab, the description, skills, the red Buy or
Equip), quest log, settings, pause, daily gift and events, chest reveal, confirm questions, notices, death, revive and
Rebirth, character creator, aquarium, the Sell door, the pearl store, loading, title. Quiet flat deep blue-black
boards, detail on the edges, room to breathe.

**3f. The HUD**: the layout stays (The Wolf: the drop-down menu stays; owner). The menu's tiles and other plain circles
and squares get detail and their own character in the kit's language (not generic app icons). The owner's paintings
(anglerfish plate, talk plate) are kept; only their small parts come into line (the plate's "+" studs, the banknote
icon, the figures' type). The radar and the action buttons keep their shapes; their rims take the kit's metal.

**3g. Parchment** (the world in the UI, as VFO's bloody quest note): water-damaged parchment for quest notes and found
notes. The owner designs it (prompts given in the conversation).

## Part 4. Shops and selling (done in 9.9.0, except the sub page's restyle, which goes with 3e)

1. **Shops are places, not people** (owner): Margaret's Hut (at her hut under the boat), Finn's Station (the landing),
   Dave's Haul. Opened at the place (the interact button at its door: Trade). One shop screen in the kit (mock:
   mine_style_shop_3): the keeper's portrait in the corner as on the talk plate, the shop's name on its tab, category
   tabs ("For you" first), a grid of three in dark wells (names over the better items only, price bottom-right), the
   detail panel with the red Buy, a Sell tab, the money box. Each place its own touch of material, never stickers or
   tilts. After the bad ending Margaret's Hut still trades, her frame empty; Finn's Station the same after he is gone.
2. The websites and the terminal casing go; the cabin's computer is decoration; the tutorial's buying lesson moves to
   Margaret's Hut.
3. Gear is sold only in a shop; the bag only throws away (a bin); "are you sure?" only for exotic and above, selling
   or throwing away. Fish are still sold at the Sell door.
4. **The shipyard**: no sub in the water (9.5.1's sub on the winch line is reverted); tapping the barge opens its sub
   page (version 8's layout), restyled in the kit; Buy or Use in its top bar; older subs taken out again.
5. To decide: bought things go to the bag, else the locker (proposed); a thrown-away thing gone or seen sinking.

## Part 5. Places

1. **The Old One's things**: a real stone display (modelled, baked), a textured cave floor (rubble, bone, silt); each
   thing resting on the stone by its real foot with a contact shadow, no tilt; near one, its name above and "Buy" with
   the coin price below (greyed if short); the interact button buys; a tap on the thing opens its card; no ring.
2. **The tank room and chamber room** (owner: "really put some detail and effort"; structure and placement unchanged):
   the catch bags and the trawl net's bag as solid, lit, baked objects; the tank's water murky, lit by the room's lamp
   (no sunbeams); the chambers as baked steel pressure vessels (bolted caps, viewports, gauges, valve wheels); the
   walls' detail (welds, stencils, cable runs) and a few quiet mysteries (cables from the chambers into the wall); no
   gradients; the porthole's olive rim, the navy "?" button and the bright green catch net brought into line.

## Part 6. Rarity effects and the redesign of every exotic and legendary item

Owner: "for now the best items are legendary"; "the runes need to look part of the item, not just on top"; "no,
legendaries and exotics all by hand".

1. **Effects by tier** (clip: docs/v9_record/mine_rarity_effects.mp4, before the remap):
   - common and rare: no special look;
   - unique: the oily shimmer crossing the item;
   - exotic: runes lit, light running along their strokes, pinpricks on the edges;
   - legendary: the strongest look: light leaking from within, the runes alive, sky-blue slivers rising, with the
     unique's moving light patterns, all in sky blue. Light leaks from seams and cracks, never a clean ring round the
     item (nothing boxed);
   - mythical (scrolls, Hearts, pets): its look is decided later.
   - Sparks are thin tapered slivers, specks of light sharp pinpricks; they cling to the item and follow its shape, so
     they read as power, not particles. Effects follow the item's own shape; never a gradient.
2. **The runes**: one alphabet for the whole game (owner to draw a set, or Claude proposes 6 to 10 marks for him to
   choose; suggested as the Listeners' marks). Cut into the material: a groove with a dark inner wall and one lit edge,
   bending with the surface, worn, partly filled with grime, placed where a maker would cut them (a fin's spine, a
   suit's chest plate or collar, a tank's shoulder band, a net's hoop); lit only from inside the groove.
3. **Every exotic and legendary item repainted by hand, one at a time**: about 115 exotic and 23 legendary (cameras,
   suits, tanks, nets, fins, bags, helmets). Each painter given its runes in its own picture (and the unique shimmer is
   an effect over the existing pictures). Checked on a sheet per batch, zoomed in.
4. The effects baked in advance as short loops or masks per item (made in advance, every time).

## Part 7. Still open, smaller (from the record)

- The sea's surface with the weather (chop, rain); light shafts through the kelp canopy; baked distance pictures per
  water.
- Mysteries placed in the world: Claude proposes 15 to 20 for the owner to strike and add to (sealed hatch, a tally
  scratched by somebody before, names on the hoard's helmets, a second sealed collar on Station 7...).
- Pressure: stays as it is now (owner).
- Talk replies: grey with red for the one that cannot be taken back, or all red: to decide.
- The joystick: invisible until a thumb lands (proposed), or as now: to decide.

## Order

1. Part 1 (clear fixes and the weather).
2. Part 3a (finish the sheet; shown), then 3b, 3c, 3d (type, colour, rarities into the game).
3. Part 4 (shops: Margaret's Hut mock shown first; then all three, selling, the shipyard).
4. Part 3e and 3f (the kit on every screen; the HUD's small parts).
5. Part 5 (the Old One's things; the two rooms).
6. Part 2 (the dialogue: voice rules, every line, word by word).
7. Part 6 (the runes' alphabet chosen; then every exotic and legendary item by hand, batch by batch).
8. Part 7 as decisions arrive.

The owner may reorder; ask him whether the dialogue (part 2) should come earlier, since he is waiting on its draft for
his own rewrite.

## Part 8. Decided 5-6 December 2026 (the Q&A, the workbook and the talk after; docs/OWNER_MESSAGES.md has every word)

**Done:** 9.10.0 names shortened (years, companies); 9.10.1 four shop tabs, the lesson line clear of the shop plate,
the phone test walks to the hut; 9.11.0 first invented names and the painter's `baseName`; Margaret's hut line; docs:
QA_AND_DIALOGUE.docx, WORKBOOK.pdf (lore draft, four carved rune plates), the owner's answers and VFO screenshots.

**Decided:**
- **Lore: ancient Egypt, one language.** Sunken temples, corridors, a pyramid in the dark, all silted stone, never gold.
  Hieroglyphs are the one script. The old tale *The Shipwrecked Sailor* (the Island of the Ka that sank under the waves)
  is the root; the sea is "the Great Green", a wakeling "one who repeats life". The Academy studies the hieroglyphs.
  No gore: red mist where something fed. (Halia, archaic Greek and Linear A are dropped.)
- **Hieroglyphs on items:** things found in the deep (chests, the Old One's stone, the temples) carry them; things made
  by people now (the shops) do not; every legendary does.
- **The Old One** is a giant of the game's own Anglerfish legend, redrawn at its size with great care (references,
  harsh self-review); only its face and eyes show, its body in the rock. It is just a fish: it does not talk in words.
  It speaks in hieroglyphs that the diver understands (a wakeling's gift). The caught Anglerfish are its kind, never said.
- **The talk plate tells the story** (owner, after VFO): speech; narration in the second person; the diver's thoughts;
  red rarely, for danger. Replies may be actions and thoughts; more small choices (yes / no (leave)). Never the diver in
  the third person. Every line written from what the player can see and knows ("a huge creature hidden in the dark").
- **Dialogue fixes:** he or she by the creator; no dates or oddly exact figures; "Attacked?"; the window joke gone; the
  word written (misspelled) on brown cloth, opened by choice; Margaret's lines about the debt rewritten (it is honest,
  not a joke; she may not know the diver).
- **Names:** VFO's pattern, a plain thing plus one word of character: common worn (Old Fins), rare quality or material
  (Fine Drysuit), unique a person or place (Hunter's Net, Western Twin Tank), exotic something of the deep (Drowned
  Carapace, Sunken Lens), legendary "of" a short word or its own name (Mantle of Dawn; Black Lung, Iron Lung kept).
  Plain nouns; Carapace, Mantle, Armour, Lungs only at the top. Egyptian names only rarely (Eye of Ra).
- **Skills cast:** a tap shakes the button, the screen darkens softly, one or two hieroglyphs of the family pulse in the
  middle and break into the burst, then the skill works; longer and richer by tier. The sign's colour climbs from grey
  through bone and pale steel blue to sky blue and starlight, never the rarity colours. One sign per family.
- **Part 2 opens with a tunnel:** Kade's guards hold the water past the Station ("Nobody goes past us. Not until we
  know what's out there."); Margaret sends him to Dave, who asks $300,000 or an errand for placed quest items; the
  tunnel's mouth is closed by a mesh of blue living light with hieroglyphs; Pryce reads them (from a photograph); a
  corridor of waking lights. The main way is taken back later in the one main quest.
- Settled small: replies grey, red for danger; the joystick hidden until a thumb lands; subs have no rarity; the Old One's
  stone asks first for exotic and up; 10 pearls a level past 10; skill names, helmets kept; the crab's house exotic;
  animals may be he or she; earned power stays but the deep grows more dangerous; release is far off.

**Next version (9.12), needs nothing more:** he or she in every line; no dates or exact years; "Attacked?"; the window
joke gone; the Old One's confirm; the joystick hidden until touched; the locker's "no room" card and the overflow slots
(VFO); the test benches rebuilt in the repository.

**After it, in order:** the talk plate's kinds (a mock first); the lore sheet final; the dialogue's second pass; the name
list (a sheet to strike, then in); the skill cast (a clip first) and the family signs; the Old One redrawn; the
hieroglyph repaint; temples, corridors, the pyramid and red mist; the deep's dangers; the kit on every screen and the HUD's
small parts (Part 3e-f); the tunnel (part 2). Waiting on the owner: see docs/NEXT_VERSION.pdf.

## Part 9. The owner's answers to FOR_OWNER.docx (6 December 2026; docs/v9_record/FOR_OWNER_answers.pdf)
- **Red mist** is blood in the water where something was just attacked: a reddish cloud, never gore or bodies.
- **Hieroglyphs on items** are cut into them, part of the thing, never pasted on: every one repainted by hand.
- **Skill cast:** every skill takes 1.5 s to heat up, the world running; then it happens. The hieroglyphs are in the
  effect only (today's emblems stay on scrolls and buttons). Lower tiers show more, smaller signs across the screen
  (rare 4-5), higher tiers fewer and larger (legendary 2-3, mythical 1-2); hybrids more, pures fewer; each tier subtly
  better. Rebirth shows hieroglyphs too; some skills may call signs up out of the depths.
- **Margaret was never rich**: greedy and stingy. The real debt is $1,000, the rest she makes up. She genuinely thinks
  you owe her $100,000,000 (a dry shock), never lets it go and never expects it paid: she is old, has nothing put by,
  and wants support without asking for help. The log is just an item (not opened); its years do not matter, only
  that it matters to her. She learns the diver is a wakeling after Ossie.
- **The crab does not speak**; messages are found written in the sand round it before you arrive.
- **The deep's dangers:** cold drains health without a suit rated for it (hypothermia). Too long in the dark draws
  unseen small things that nick the sub (1-3 %, some in swarms, some alone) and the diver; any light (glow stick, lamp,
  a skill's light) keeps them off. On the abyssal plain, breathy voices from the dark: with no light they come closer
  and louder, then strike (a hit and poison on the diver; on the sub a hit, a slowing and five seconds dragged down,
  unless he leaves or it is on the floor); with light, a faint black serpent-like shadow slides away. Hyper-organic,
  barely seen.
- **June keeps the shipyard from the start.** **Dave is a good guy, not greedy; Margaret is the greedy one.**
- **The tunnel is in the middle of the story, part of Western Expansion 2** (not part 2's opening). Kade's guards close
  the water "investigating an incident". The door's barrier is never locked: everyone gave up because it felt
  impossible. The chain (owner): Pryce reads that it needs its guardian's leave (he does not know who); Margaret says
  it will not work; Kade refuses, somebody near him names an old man, Kade will "take care of him if he talks"; you
  press the old man (knowing it may cost his life); he refuses; Dave arrives in his sub: he went through long ago, you
  just push harder; you follow his sub to the wall, he leaves, and after a few tries you push through. Coming back is
  easy. The tunnel: about twice the sub's width, sloping gently down, lit by air pockets in the roof where ancient fires
  burn and never go out, their shadows across the Egyptian walls; the camera follows through it.
- **Part 2's sea** is another place altogether (alien creatures); not the Field of Reeds.
- **Names:** fins are never Wings (wings are arms). The island: "Isle of Ka", "the lost society", "sunken sand".
- **Small:** the empty slot is an engraved outline; the yes / no (leave) choices look like other replies; the drowned
  order speak with no portrait on their plate, and need a name; old coins borrow the loading bar's hatchetfish; quest
  items may be spread over an area with a pointer, and finding one pauses, zooms in, talks and zooms out; nothing may
  ever exceed the locker: chests count their most contents, and buying or opening is refused with a flat OK card when
  it could overflow; the owner does not use main (work so main is always current); opening narration over painted
  scenes would look AI-made (open question).
- **Pictures:** skies owner_sky_1-7, parchments owner_parchment_1-6, temples owner_temple_1-6, the drowned order
  owner_drowned_1-4 (Eye of Horus), settings pieces owner_kit_settings, VFO screens owner_vfo_37-52.
- (7 December) The Log shows only the next step. Old coins: the loading bar's hatchetfish in a cartouche. No temple
  wardens. Margaret never invites him in, and there is no listening line into her hut: after she shows the word,
  "What's that?", and the view pulls back in time to see a man in a small sub slipping away. "You've died on my reef"
  goes (proposal in the conversation: she learns what he is when he comes back after Ossie).
- (7 December) The wakeling timeline agreed: Margaret learns it when he comes back after Ossie ("I saw you go down after
  him. You didn't come up." ... "Don't you ever do that again. Who'd pay me?"), Kade from the same dive on his scope,
  the diver from June. The area past the tunnel is **Sunken Sand**. The voices hit for a flat 200 and 50 a second for
  10 s (owner: flat, not a share).
- (7 December) The tunnel chain: Kade's guards close the water past the Station; Margaret knows an old way under the
  rock and will not say where under $300,000 (or her errand: carved stones she wants to sell); the door, Pryce's
  reading, Kade's refusal, pressing the old man (no cost to him later); Dave arrives and tells it for free: "No
  permission needed. You just push harder." A pure skill shows one hieroglyph fewer than a hybrid of its tier. The
  drowned order is just "the drowned order".
- (7 December) **Sunken Sand is the name of the temple** sunk in the water (not an area); its design is high-effort
  work of Claude's (modelled, lit, baked). The old man near Kade: the owner asks for the "wise old man" of his cast
  sheet, who is already the old Listener (listener.png, assets/people/keeper.png).

## Part 10. The light on the graphics chip and the app wrapper (7 December 2026)
The owner chose to move the light onto the graphics chip and set up the app wrapper before the rest of Pass B
("Go ahead with the wrapping, making the lighting, on the GPU"). The whole plan, with its design, steps, comparisons and
what done means: docs/PLAN_GPU_LIGHT.md. Pass B continues after it (Sunken Sand, the tunnel chain, the kit on every
screen, the sky and mythical mock-ups, the hieroglyph repaint). Done in Pass B so far: June at the yard (9.13.5), the
Old One in its rock (9.13.6). Since then: the radar's rim toned down (9.13.7), the light map at half size (9.13.8).

## Part 11. The tunnel chain and Sunken Sand (8 December 2026)
The owner chose: the tunnel chain between "Hold the Haul" and the trench's mouth; Sunken Sand at the tunnel's far end,
a temple cut into the seamount's west wall at the mouth (about 1,550 m). The whole plan and its build order:
docs/PLAN_TUNNEL.md.
Built 9.15.0-9.15.4. After it (owner, 8 December): the temple's art is "not bad, but not on par just yet"; **later he
may ask for his reference images to be followed, or for pictures he makes with a generator to be cut, fitted and baked
in** (the colossi and the temple's pieces are the likely ones). "It should be lit up like an ancient Egypt pyramid still":
Sunken Sand is lit by its own fires (9.15.5), not left in the dark of its depth.
- **The painted walls** (8 December): the owner makes the temple's murals with ChatGPT from a ready-to-use pack
  (docs/v9_record/mural_pack: per wall a layout mock-up drawn by tools/mural/mockups.py at ChatGPT's sizes, two or three
  public-domain tomb paintings, and the prompt). When his pictures come back: cut each to its wall, write real signs into
  the empty columns, age them alike (flaking, mould spots, damp, cracks), bake into the tunnel, hall and front.

## Part 12. The next pass (9 December 2026)
Owner: "Good ideas... use and work effortfully on the mysteries instead of the pyramid"; "So no pyramid idea now"; the
temple keeps eight paintings (the two sea walls dropped). The pass, in order, each step built, tested at both sizes,
shown and pushed before the next:
1. **The Cast skill's net in 3D** (docs/BACKLOG.md): a cloth net simulated once and baked as frame sequences (thrown,
   spinning open, sinking, drawn shut round the catch, in front of and behind the fish); a clip shown before it goes in.
2. **The kit on every screen** (part 3e): the item card first, in VFO's order; then the bag and locker, pause, confirm
   questions and notices, the daily gift, the chest reveal, death, revive and Rebirth, the Sell door, the pearl store,
   the aquarium, the character creator, loading and title. Layouts kept.
3. **The HUD's small parts** (part 3f): the menu column's tiles, the plate's studs, the banknote icon, the figures.
4. **The tank room and chamber room** (part 5.2): the catch bags and the trawl net's bag as baked solids, the chambers
   as steel pressure vessels, the walls' welds, stencils and cable runs; the porthole's olive rim, the navy "?" and the
   green catch net brought into line.
5. **The mysteries**, all sixteen, high effort (references for each, modelled or painted, baked, placed): a sealed
   hatch welded shut from outside on the reef slope; a tally in the Old One's cave, the last group unfinished; names
   on the hoard's helmets, one the diver's own; a second sealed collar on Station 7; boot prints across the abyssal
   plain, older ones silted, stopping short of nothing; a diving bell on its side at about 2,000 m, its window cracked
   from inside; a rope hanging from an old float into the dark, cut; a crushed submarine like the first one, its name
   painted out; a huge tooth in a wreck's hull; kelp tied in knots along one way through the reef; a child's tin boat on
   the plain; a ring of small carved stones on the shelf with the door's signs; a light far down in the trench, seen
   once; a photograph in the cabin (Margaret young, a man's face torn away); signs in the island's sand only at night;
   a lamp still burning on the floor at 1,500 m with nobody near. Seen, never pointed at; the photograph and the tin boat
   held up as found things, without words. No pyramid for now.
6. **The world's smaller items** (part 7): the sea's surface with the weather (chop, rain in the story's storms), light
   shafts through the kelp, baked distance pictures per water.
7. **The item repaint begins** (part 6): a clip of the tier effects (unique sheen, exotic lit runes, legendary light
   from the seams with sky-blue slivers) for the owner; then the 23 legendaries repainted by hand, hieroglyphs cut in.
   The exotics follow in later passes.
