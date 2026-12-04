# Version 9: the record of the conversation (owner and Claude, after 8.11.2)

The full text of the conversation is in docs/v9_record/CONVERSATION_V9.md (owner and Claude) and docs/OWNER_MESSAGES.md
(every owner message since the start); this file is the summary.

Why this file exists: the conversation that planned version 9 is very long, and when Claude's context is compressed the
summary keeps words, not pictures, and loses nuance. Twice a built thing then drifted from what the owner had approved
(the radar, the controls' slots). This file keeps **every instruction, every decision and every image** from that
conversation, so the work is always done from the accurate source. Read it before any version 9 work, together with
docs/PLAN_V9.md (the plan) and docs/PLAN_LOOK.md (the thinking). The pictures are in docs/v9_record/:
`owner_<n>_<k>` are the owner's (n is the message's place in the transcript), `mine_<n>_...` are Claude's mock-ups as
they were sent.

**Where a later message changes an earlier one, the later one stands** (owner's rule). Each section below gives the
current, agreed state first, then how it got there.

---

## 1. The direction (the soul conversation)

- Owner: the game is inspired by The Wolf (mobile, magic) and Vampire's Fall: Origins (fantasy, story). VFO's strength is
  its vibe: every detail visibly unique and cohesive, its own lettering. Ours "feels soulless": gradients everywhere,
  empty space, undecorated parts, parts that do not match each other, the map's markers. "Not to say that harshly...
  deep down it's great, but visually it doesn't seem that unique."
- Owner pushed back on a big one-pass plan: be honest, push back, one thing at a time; VFO took a team years; bridge the
  gap somewhat. Water is cold, not warm-lit. The game is fun + collecting + magic (The Wolf) with horror underneath; that
  is fine and may be what sells. Multiplayer / a leaderboard tournament parked.
- Agreed direction: **cohesive, not gritty.** The painted world has soul; the coded chrome (gradients, default shapes,
  app font, flat water) is where it looks generic. Make every part agree with every other part. Claude is weak at
  painterly illustration from scratch, strong at cutting, grading, fitting the owner's pictures: for real art, the owner
  makes the picture and Claude fits it.
- The anglerfish plate stays as it is (owner: "it's fine right now").
- Later, not planned yet: landmarks (ruins, a sunken temple tied to the hearstone and the Old One), small prepared motion
  in still places (gulls, rigging, smoke, kelp, vents, silt, far schools), the painted title and a hand-lettered
  Hatchetfish logo, music, a leaderboard.

Pictures: owner_68573_1-3 and owner_68798_1-3 (VFO screenshots: the village scenes with names floating in spaced small
capitals, the Captain Angmar dialogue box, the inventory on near-black with thin worn steel and small ornamented
corners, item cards such as the Lifehunter's Mace with dusky purple and burnt orange rarity names).

## 2. The font (done, 9.0.0)

- **Alegreya SC for every word**, dialogue, title and the depth figure included (owner: VFO "never two fonts on a
  screen"; "using the stylized font for everything... it really doesn't look too unreadable").
- IM Fell English SC was liked but rejected for its old-style figures (2 and 7 half the size of 8) and big apostrophes.
  Alegreya SC's own figures were old-style too, so tools/font_lining.py made them lining.
- The depth figure: **the same big number at its current size, just the new font** (owner, rejecting the mock-up where
  the depth sat on a tab on the radar: "I definitely don't like this new text for the depth").

Pictures: mine_68784_* (the font sheets), mine_68923_dialogue_cmp.

## 3. The talk plate (done, 9.0.0)

- The owner's image tool made six designs (owner_69012_1-6); he chose the last (the rough worn edge with kelp-root
  corners, owner_69027_1), then a parts sheet (owner_69049_1: the plate, name plate, three reply plates normal / red /
  pressed, the forged arrowhead). Owner: "I feel like it's not really gonna work... might you just be able to code it?"
  Claude: use his painted pieces, code only assembles them; he agreed.
- Toning (owner): more see-through, less texture in the middle, the paint "too shiny and sharp" softened. Colour: **deep
  blue-black** (Claude's pick, the owner liked it), metal edge warm grey.
- Name plate grows with the name; replies hang lower; edges repeat; red plate for danger.

Pictures: owner_68936_1 (the old plate he called "random parts lit up"), mine_69140_*, mine_69176_*.

## 4. The palette and the dark pass (in progress, 9.2.0 shipped a first pass)

- **Warm grey worn metal** (the talk plate's frame), **deep blue-black boards** (its board), **bone** words. Teal only a
  faint cast in shadows (owner: the mock joystick middle was "a bit too blue and teal"; "Warm gray metal, deep blue
  black, like the [talk] plate. I completely agree. That is the design"). Olive and brass retired. Red only for danger.
- **Rarity colours as dusky pigments** (a greyed violet, a burnt orange), like VFO's; the colours change, never the
  rarities (owner: "Maybe it's the color that needs to change, not the rarity themselves").
- **The structure is right; nothing moves** (owner, twice): every panel, button, tab, figure keeps its place, size and
  layout. No mock-up for the dark pass: the talk plate's design applied in place. Not every pop-up becomes a text box;
  the text box's colour and the intricacy of its detail are carried across.
- The owner's standard for the pass: "not a codable one-thing pass... really go into the design... look for parts that
  don't look consistent... critique your own work... try different designs... settle for excellency... if you have
  questions, don't stop, decide." Final message: all screenshots and all suggestions.
- "Don't follow me blindly": where a pop-up is plainly too small or crowded (the shop's, owner_70137_1), make the least
  invasive change (bigger, more room). Most of what is there is good enough.
- The journal stays the one paper book (in a dark cover). The chart: its frame dark, its inside **an engraved chart**.
  The close mark: **a small forged cross in the frame's corner** (not the rust-red tile).
- Reaches: bag and locker, item cards, quest log, settings, pause, daily gift and events, chest reveal's frame,
  confirm questions, notices, death / revive / Rebirth, character creator, aquarium, Sell door, loading, title.

## 5. The controls (built 9.1.0; the slots now being redone)

**Current instruction (owner, latest, with owner_71237_1 showing the built buttons):** "these aren't cutouts. These are
literally lines and they don't look organic. They look code-drawn... Look at the Wolf RPGs... make them organic. Make
one side slightly more slanted than the other. Make it like a fang, like not that much of a fang... Make it an actual
cutout from the thing, not a line."

So each slot is: **cut clean through the coin's rim (the water shows through it), thin and deep, one wall steeper than
the other, the walls a little curved, meeting at a small rounded point** (a slight fang), its mouth eased, never a
ruled line or a stroke drawn on top. Sized by the coin: the net button's clearly bigger and deeper.

How it got here:
- Owner wanted fewer plain circles: "think of them as organic shapes" (owner_69541_1: The Wolf's HUD, joystick and
  minimap stylised). Mock-ups of rounded squares / petals / fish scales (mine_69644_shapes3) and a squared corner
  (mine_69671_v4_cmp, from his drawing owner_69653_1-2) were wrong: "you're changing these around... I don't want you to
  resize them... move these around. The structure is right. The layout is right. The shapes are not." Wedges "look coded".
- Reference: **The Wolf's attack button** (owner_69705_1, and his crop owner_69827_1): its outline folds inward in
  small slots at 12, 3, 6 and 9 o'clock. Joystick: four wide shallow bites at the diagonals.
- "The action icons should have the attack buttons [slots], not the joystick's [bites]." Necks "way too big" -> small.
  Round scoops "artificial, rounded, and wide. These ones are thin, lean, and deep" (owner_69827_1).
- "It needs to look part of the design... This just looks drawn on." Bigger coins get bigger, deeper slots,
  proportional. Claude's fix, agreed: machine the slot into the rim (lit wall, shadowed wall) and **simplify the rims:
  darker and flatter, closer to The Wolf's**, so the slots are the detail.
- Joystick: shape fine; its bites without the white outline; its middle **smaller, thinner**, warm grey (not teal).
- Places, sizes, icons unchanged. The camera switch stays a plain small circle. Empty skill slots are bare sockets.

Pictures: owner_69541_1, owner_69653_1-2 (his red drawing over our buttons), owner_69705_1, owner_69827_1,
owner_71237_1 (the built 9.1.0 buttons he rejected); mine_69726_wolf_zoom, mine_69768-69852 cut_cmp*.

## 6. The radar

**Agreed: the radar in Claude's mock-up mine_69619_now_vs_proposed (bottom half, top right)**, owner: "The radar looks
decent. I feel like we should use that radar, but... definitely not for the text" (the depth stays the big number). It
must stay a cliché radar ("no one knows what radar looks like. It's supposed to look cliche"), done in code, not by the
image tool.

That mock radar, exactly:
- a **wide, dark warm-grey rim** (about a tenth of the radius), its outer edge a little lighter;
- **bone tick marks** round the rim every 15 degrees, the four at 12, 3, 6 and 9 o'clock long, crossing the rim;
- small dark screws in the rim (seen at the lower left and lower right);
- a **near-black glass face**, a little see-through, with **two range rings and the cross** in dull green, no grid;
- the **sweep a soft dull-green wedge** with a pale green-bone leading line;
- the thing's red dot unchanged.

(Built wrong in the first try after compression: a light thin rim, small dense ticks, the grid kept. Being corrected.)

Pictures: owner_69195_1-2 (the cliché green radar references), mine_69619_now_vs_proposed.

## 7. Station 7's docking collar

- Owner (owner_67993_1, owner_68231_1, both circled): the patch of light (fixed in 8.11.2) and "the details on the right
  side of the station... look very cheap": a gradient rectangle with a flat oval on the end and a dot for a lamp.
- Owner: "no one knows what a docking collar looks like. It just needs to look 2.5D... 3D type look, and it should look
  intentional, have perspective. It should not have any geometric shapes to it." References: **owner_69952_1** (the
  Aquarius habitat on its deck: heavy cylinder, railings, a little dome hut with portholes, chunky legs and pipes,
  fogged blue with distance) and **owner_69952_2** (a habitat cylinder held inside an open tube frame on legs, ladder,
  cables).
- Plan: a short heavy trunk built of parts (a flanged tube, a ring of bolts, a round hatch seen turned toward the viewer
  with its hinge and locking levers and a small porthole), a tube-frame bracket round it, rust and growth, shaded solid;
  **a caged lamp** on a short bracket over the hatch with a small sharp point of light. Painted once and kept.

## 8. The world

- **Far seabed blocks** (owner: "very blocky and cartoon-like... a flat color... abruptly changes from turquoise to teal
  to blue", the diagonal band he circled at 70 m): render.js drawFar paints the seabed raised 30 m and 70 m in a flat
  colour with a hard edge. Fix: **haze**, soft edges fading in over 10-20 m, much fainter; later, baked distance
  pictures per water. mine_69518_shallow_cmp shows the kelp with and without them.
- **Kelp** (owner_69527_1-3; owner: "Don't change the shapes of the kelp. It's mainly just a background on how they're
  rendered into the scene"): drawn at two or three depths, near ones warm olive-gold and lit through from behind (blade
  edges and floats glowing), far ones only blue silhouettes fading into the water, **light shafts** through the canopy.
- **Shallow water** (owner_69440_6-9: the green kelp forest with shafts, the open blue with a diver over rock, the
  turquoise, the deep blue wall): **not murky** (owner: "I really don't think the water should be that murky... the
  upper water calm provides a nice contrast"). Today one flat turquoise, near cyan. Move it toward the references' blues
  and greens with **distance haze** and light shafts; colour leaves going down; the reef and fish keep their colour.
- **The sky and weather** (owner: "the sky has not been improved [since version 2]... weather systems for dramatic irony
  depending on the quest... if someone dies, you go up to the surface, it's more overcast"): **prepared skies** painted
  from his references (owner_69440_1 fair cumulus over blue, owner_69440_2 dark heavy cloud, owner_69440_3 overcast grey
  beach, owner_69440_4 a dark storm sea under grey; owner_69195 shows the overcast beach too), **the sea's surface to
  match** (calm, choppy, rain), **chosen by the story, never random**: fair in the calm early days; overcast after a
  death or while the thing has marked him; a storm building for the bad moments (Ossie's death, the ambush, the fleet and
  the cage); clearing afterwards; always a **slow crossfade**. owner_69440_5 (a deep jellyfish's living light) shows what
  remains in the dark.

## 9. The shops

- **The websites stay** (owner's original "Amazon of the ocean" idea), made consistent: **the same bones** (header,
  categories down the left, items as wide rows, the item card, the cart, a sell tab) and **different faces**, all inside
  **one old computer's frame** in the dark look, so it is a screen in the world, not a web page in an app:
  - **Bayside Marine Supply** at the cabin computer, **Margaret's face** in the corner (owner: "since the boat is
    Margaret's, maybe the seller could be Margaret"): a friendly harbour chandler, warm paper colours, anchor mark;
  - **Station Stores** at Station 7, **Finn's face** (owner), cold and official (serial numbers, a stamped RELEASED,
    grey); after Finn is gone (`finnGone`) it still sells, but its corner is an **empty frame** (owner: "Station 7 is
    just empty"; agreed);
  - **Dave's Haul**: home-made and loud (lot numbers, Dave's notes written in, CASH ONLY NO REFUNDS, a visitor counter).
  Mock-ups of the three first.
- **The shipyard is a place, not a website** (call, owner): no "Book refit", plain **Buy**; **the next sub he can buy
  hangs at the yard on its own winch line**; tapped, a card with its figures and Buy, or where it is unlocked, or "To be
  discovered" with a question mark if its area is not reached; tapping the yard shows his current sub to **upgrade** and
  **his other subs to switch to** ("Players can switch back to subs they already own in the Shipyard's interaction
  menu").
- **The pearl store** is the game's own shop: the dark look, its items as wide rows.
- **Selling fish at the Sell door** stays its own simple thing.
- Plain words wherever a player acts: Buy, Sell, Upgrade.

## 10. Old coins and the Old One

- Owner first wanted all old coins gone ("a lot of these ideas... start losing the plot"), then (call) **kept as the
  pity system**: every chest gives a few, steadily; enough buy an exotic or legendary that luck has not given.
- **The Old One never has a shop.** Its offerings lie in its cave (a ledge, the floor, in the dark); he swims up, taps
  one to observe it as he would an animal, and offers his coins.
- **Removed**: the cave's animal-for-cash trade and the (already empty) Reliquary tab.
- Dollars stay (the story counts in dollars).

## 11. The tank room and chamber room

Owner: "For the tank room, keep it, but make things where they are more realistic. Make things more look 3D. Make things
look better. Remove the gradients. Change the colors around." Layout unchanged.

## 12. The lines

The owner is rewriting the story's lines himself (Hatchetfish_lines_for_review.docx, every line with a reference).
Claude changes no story line in version 9 and puts his rewrites back by reference. (His complaint: "very unnatural and
choppy"; "I run the Station, for my sins" made no sense.)

## 13. Working rules re-stated in this conversation

- One thing at a time, each built, tested at 844 x 390 and 667 x 375, shown and pushed; but once the plan is agreed,
  carry on step after step without stopping (standing order).
- Show, don't claim; critique art harshly before showing; real references before drawing (name them in the comment).
- Thinking level: high for this work.

---

## 14. The review after 9.6.2 (planned in docs/PLAN_9_7.md, not yet built)

- Owner's pictures owner_962_1-6. Everything he said, the causes found and the proposals are in docs/PLAN_9_7.md;
  nothing is built until he says go.
- Decided by the owner: the profile never disappears for a card, and the mark's eye goes with the profile; **cold:
  red, black, blue** ("orange is not a cold color"; "more ghostly and cold and gritty"); animals and item paintings
  keep their colours, item pictures given a cold light with some colour taken out; gold mostly out; the marked eye red,
  not orange; rare's blue less sky, more greyed and ancient; scrolls follow their rarity's colour; the Old One's things
  bought in the world (name above, "Buy" with the price below, greyed if short), no pop-up to buy; a real display under
  them and a textured cave floor; no sub in the water at the yard: the shipyard sells subs as a shop in the normal shop
  format, subs with rarities, the unfound greyed with "?" and where they are unlocked; the websites become shops (same
  3-wide grid, same size, the background changed, more ancient, like VFO); no tilted things; the seller's face not a
  small square; the panels borrow the talk plate's corners and lines ("the text box is a text box").
- His working note: "really compare and contrast... there are things you should notice, like how the submarine
  rectangles were visible, how it looked way too big... bring that out to me." Every change now goes with a written
  "still wrong" list (PLAN_9_7.md section 0).
- Open: the surface's daylight; legendary and mythical colours; the yard's seller; the subs' rarities; a confirm for a
  10-coin legendary; pressure as a gauge or a figure.

- **The principle, clarified** (owner, after the plan): "what we have now is fine. I just meant when you think of my
  design philosophy as 'remove color, add bone everywhere' I think you aren't really understanding what I mean. The
  vision is always adding microdetails and improving the consistency." The cold sweep and the colour budget are
  withdrawn; colours stay; colour changes only where he names one. Asked first whether to go "Vampire's Fall gritty or
  slightly more friendly and Roblox-y": neither; the direction as it is.

- **How to plan with him** (owner): "I want you to be as curious and honest as you can with me... very critical. I want
  you to ask me for reference images. I want you to ask me exactly what I think I should do. When I'm asking you for
  your opinion, give me your thoughts and then ask me which one I would prefer. Give me alternative options." He offered
  Vampire's Fall: Origins screenshots of its UI.

- **Vampire's Fall: Origins, the owner's screenshots of a new account** (owner_vfo_1-16: title, credits, creator,
  intro, village, dialogue, shop, item detail, inventory, fight, victory, quests). Owner: "everywhere has polish and is
  detailed and intentional and ornamented. There's not one pixel that doesn't look intentional and part of something
  greater. Now, we can't really do this, but I'd like to hear your thoughts."

- **Dialogue** (owner): the lines are not spoken sentences ("you're talking periods, you're talking structures");
  redesign how they are said, maybe longer; and lines appear word by word at a natural pace, a bit faster than speech,
  "like another person is voice typing to you", never letter by letter at one speed. Spec in docs/PLAN_9_7.md s. 19.

- **More VFO** (owner_vfo_17-23: a merchant's grid of goods, an item's detail beside it, a worn item's card, the quest
  page, the town's HUD). Owner on the ornament sheet: "definitely the right path... a great improvement... could
  definitely be improved"; on VFO's items: they have many stats, ours few, "so we're definitely going to need an item
  description"; their rarity colours are unusual ("legendary, I think it's blue... very creative").

- **On the style sheet** (owner_970_1, the shop mock zoomed): "it looks fine, but it can be better... overlapped look,
  cramped look... make the display boxes slightly smaller... zoomed in the things look attached on top, and the steel
  is too clean, detail too standardized; I want more microdetails, more curves, less geometry."
- **Rarities rethought** (owner, to discuss): "less about colours, more about design": common greyish, unique (replaces
  uncommon) red, exotic purple, legendary blue, mythical a deeper blue. "It's never a gradient, it's always an effect...
  look at the VFO asset art and the particle effects: it doesn't look like particles, it looks like power."

- **Power and rarity** (owner): "bioluminescence, blue, living light, powerful magic aura and runes should be the
  givers of strength in this game." Rarities: common grey; unique (replaces uncommon) green; rare the same blood red;
  exotic the current purple; legendary sky blue; mythical a deeper blue. Each shown by its effect, never a gradient.

- **Copy VFO?** (owner, with owner_vfo_24-26: VFO's merchant across its rarities): "I'm just thinking about copying VFO
  for these things." VFO's order, read from its cards: common white, rare green, unique red, legendary blue, mythic
  orange (unique above rare).

- **Rarities decided** (owner): common grey, **rare green**, **unique red**, exotic purple, legendary sky blue, mythical
  deep blue ("this makes sense": VFO's word order, our colours). What has been learnt about the look is gathered in
  docs/STYLE_GUIDE.md.

- **Style sheet, third pass** (owner: "too cramped. Reduce the corner ornaments' size and increase their quantity"):
  each panel's frame baked as one piece; corner scrolls smaller; small scroll pairs, barnacle pairs and root tufts
  along every side at uneven intervals; more room between panels and wells (mine_style_*_3).

- **Rarities, revised** (owner, proposed): unique purple (no red in the rarities), exotic sky blue, legendary a deeper
  blue, mythical (scrolls) deep blue with sky blue and intense particles; common grey and rare green as before. Contrast
  measured on the board (mine_rarity_swatch): deep legendary 2.4:1 and deep mythical 1.4:1 are too dark to read as text.

- **Rarities, nearly settled** (owner): exotic the paler sky blue (option A); legendary a bright white-blue name glowing
  deep blue (option B's mythical colour and effect); mythical: owner suggests red, asks for a recommendation
  (mine_rarity_mythic: red living light, crimson, nacre).

- **Rarities decided** (owner: "I like this"): common grey, rare green, unique purple, exotic sky blue, legendary a
  white-blue name glowing deep blue, mythical a pale red name glowing deep red (red living light). docs/STYLE_GUIDE.md.

- **Rarities final** (owner: "I like version B"): common grey, rare green, unique purple, exotic cornflower blue,
  legendary sky blue, mythical starlight blue; names plain colour, no glow; the effects on the items. docs/STYLE_GUIDE.md.

- **After the master plan** (owner): go ahead with the dialogue draft ("so that I have a strong draft when I ask for
  it"); the style sheet "we should probably get ready even before these things"; runes perhaps "ancient Egyptian
  hieroglyphs? or Greek letters? or Nordic?" (owner_980_1, a sheet of hieroglyphs); pressure stays as it is now;
  parchment and ornament generated by the owner (owner_980_3, owner_980_4: corner, edge, coral, parchment) and a
  repaint of the style sheet (owner_980_2; its rarity names are from before and to be ignored).

## Index of the owner's pictures (docs/v9_record)

| File | What it shows |
|---|---|
| owner_67993_1 | Station 7 at 290 m, the stray patch of light by the collar circled (fixed 8.11.2) |
| owner_68231_1 | the same, the collar's end circled: "looks very cheap" |
| owner_68573_1-3 | Vampire's Fall: Origins screenshots (village scenes, dialogue box, key art, inventory) |
| owner_68798_1-3 | VFO inventory and item cards (dusky rarity colours on near-black) |
| owner_68936_1 | our old code-drawn talk plate ("random parts lit up") |
| owner_69012_1-6 | his image tool's six talk-plate designs |
| owner_69027_1 | the chosen design (worn edge, kelp-root corners) |
| owner_69049_1 | its parts sheet (plate, name plate, reply plates normal/red/pressed, arrow) |
| owner_69195_1-2 | radar references: the cliché green scopes (and an overcast beach) |
| owner_69440_1-4 | skies: fair cumulus, heavy grey cloud, overcast, a dark storm sea |
| owner_69440_5 | a deep jellyfish (living light in the dark) |
| owner_69440_6-9 | water: kelp forest with shafts, open blue over rock, turquoise, deep blue wall |
| owner_69527_1-3 | kelp: lit-through blades and floats near, blue silhouettes far, shafts |
| owner_69541_1 | The Wolf's HUD (stylised joystick, minimap, attack button) |
| owner_69653_1-2 | his drawing over our action buttons (slots and a squared corner) |
| owner_69705_1 | The Wolf's HUD again (the attack button's slots) |
| owner_69827_1 | The Wolf's attack button close up: thin, lean, deep slots |
| owner_69952_1 | Aquarius habitat on its deck with the dome hut |
| owner_69952_2 | a habitat inside a tube frame on legs |
| owner_70137_1 | our shop pop-up: "way too small... too crowded" |
| owner_71237_1 | our built 9.1.0 buttons: "these aren't cutouts... lines" |
| owner_962_1 | the Old One's cave at 1,805 m: offerings floating over flat silt; their card with the profile gone and the eye left |
| owner_962_2 | the yard sub half out of the water beside the Margaret, circled; the banner over the yard page's title |
| owner_962_3 | Dave's Haul: the small portrait and the tilted sticker circled |
| owner_962_4 | Station Stores: the tilted "Released" stamps |
| owner_962_5 | the lamp at 1,343 m (white, marked) and 1,905 m (blue); "Pressure x1.3" |
| owner_962_6 | the Old One's card close: the "crumpled paper" board, the unclear coin buttons, orange |
| owner_vfo_1-16 | Vampire's Fall: Origins from a new account: title, credits, creator, intro, village, dialogue, shop, item detail, inventory, fight, victory, quests |
| owner_vfo_17-23 | VFO: a merchant's grid and item detail, a worn item's card (Superior Mythic), quests, the town HUD |
| mine_ornament_* | Claude's first ornament sheet, its corners up close, and a card built from it |
| mine_style_* | Claude's style sheet (the kit's parts, type, colours) and two mocks built only from it: Margaret's Hut's shop, an item card |
| owner_970_1 | the shop mock zoomed: corners and tabs looking stuck on, clean steel |
| owner_vfo_24-26 | VFO's merchant across its rarities: Superior Rare (green), Unique (red), Legendary (blue) |
| owner_980_1 | a sheet of Egyptian hieroglyphs (runes idea) |
| owner_980_2 | the owner's generated repaint of the style sheet |
| owner_980_3, owner_980_4 | the owner's generated ornament parts (corner, edge, coral) and water-damaged parchment, two versions |
| owner_981_1 | the owner's generated kit, steel version (calmer than owner_980_2) |
| owner_981_2 | the owner's generated kit, organic version (encrusted stone or driftwood, coral, shells, kelp; wavy plates) |
| owner_982_1 | the owner's generated kit, overgrown version (algae-mottled steel, everything greened) |
