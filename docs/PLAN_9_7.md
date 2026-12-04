# Plan for 9.7: the review after 9.6.2

**Superseded by docs/PLAN_V9_MASTER.md** (kept as the reasoning behind it).

Written after the owner's review of 9.6.0-9.6.2 (his pictures: docs/v9_record/owner_962_1-6). **Nothing here is built
until the owner says go.** Each item has what he said, the cause found in the code, the proposal, what is still his to
decide, and how it will be checked. The last section is how every change in this version is judged before it is shown.

---

## The principle (owner, after the plan: "what we have now is fine... the vision is always adding microdetails and
## improving the consistency")

The owner's philosophy is **not** "take the colour out and put bone everywhere". The colours as they are stay; the
direction stays. Every change in this version is judged by two questions:
- **Microdetail**: what small, true, made-by-hand detail does this thing lack that a player who looks would be rewarded
  by? (a weld seam, a stencilled number, a scratch on a glass, a screw's slot, wear where hands go, a reflection, a
  tide line, a cord's whipping) Detail is added, never colour taken away to look "serious".
- **Consistency**: does it agree with everything near it? One light (whatever lights it in its scene), one metal (warm grey, worn
  through on the edges), one corner family, one font, one shadow, one press, one way of resting on things, one way of
  hanging, the same level of detail as its neighbours. A thing that is plainer than its neighbours, or lit from another
  side, or made in another way (a gradient beside a baked solid), is what reads as generated.

Colour is changed only where the owner has said so, one thing at a time: the marked eye's orange to red; the
pressure line (no orange; red only where it is danger); rare's blue a little less sky; gold out where it plays
"treasure" (the old coins' faces), case by case.

## 0. How each change is judged before it is shown (owner: "really compare and contrast... bring that out to me")

The 9.5.1 yard sub matched the plan and still looked wrong (too big, a rectangle showing under it, overlapping the boat,
the buoy and the HUD), and it was shipped without a word. From now on, for every change:

1. **Before beside after**, the same place, both sizes (844 x 390, 667 x 375), at deviceScaleFactor 2.
2. **In its real place**, with its neighbours: the HUD, the boat, the buoy, the banner, the panel over it. A thing judged
   alone on a sheet is not judged.
3. **Scale against its neighbours**: is it the size a player expects next to the diver, the boat, the sub?
4. **The checklist**, each one answered in writing:
   - anything overlapping (HUD, banner, other panels, the world's set pieces)?
   - any part of a drawing showing that should not (skids, frames, empty margins of a picture, a rectangle)?
   - anything floating that should rest on something?
   - any fixed tilt (only real motion may tilt)?
   - any ring, outline or box drawn round a thing?
   - is it plainer than its neighbours (fewer microdetails), lit from another side, or made another way (a gradient
     beside a baked solid)?
   - a colour changed that the owner did not name?
   - any gradient standing in for an object?
   - the words: terse, no sentences unless a person speaks?
5. **Say what is still wrong**, even where it follows the plan: a "still wrong" list goes with every set of screenshots.

---

## 1. The profile and the mark's eye stay up over cards (a clear fix)

- Owner: "your profile shouldn't disappear... make your mark guide part of the profile too. So even if it is supposed
  to disappear, your mark guide goes as well."
- Cause: main.js sets `hud.panel` whenever any panel is open, and the HUD then skips the anglerfish plate; the marked eye
  is drawn by other code, so it stays alone (owner_962_1, second half). This breaks "a card fits round the HUD".
- Fix: cards over the world (item cards, observing, any small card) keep the plate; only full-screen rooms (shop, bag,
  journal, chart) put the HUD away. The eye is drawn with the plate, under its tail, and goes and comes with it.
- Check: open every small card in the game with the thing's mark on; the plate and eye stay, nothing overlaps.

## 2. Colour: only what the owner named (was "Cold: blue and black"; withdrawn)

- Withdrawn: the sweep that would have taken orange, gold and colour out of the UI and the item pictures, and the cold
  grade on every item painting. The owner: "what we have now is fine." Animals and item paintings keep their colours.
- Kept, because the owner named them: the marked eye from orange to red; the pressure line (section 7); rare's blue a
  little more greyed and ancient, shown before it is changed; scrolls and anything else drawn in a rarity's colour read
  it from RARITY, so a rarity's colour changes everywhere at once; the old coins' gold faces (a "treasure" look) to be
  shown as old struck metal, darker and worn, before choosing.

## 3. Rarity colours (on hold: "what we have now is fine")

- The five colours stay. Only rare is shown a little less sky-blue for the owner to choose. Every place a rarity colour
  is written out by hand (scroll backgrounds, coin faces, frames) is made to read it from RARITY, so they agree.

## 4. The panels: borrow the talk plate's corners and lines, do not copy it

- Owner: "the goal isn't to remake everything as my text box. The text box is a text box... look at the corners, how
  it's decorated, its lines... maybe incorporate a bit of that." The card in owner_962_6 "looks like crumpled paper...
  the game's boxes are more so decorated at the corners, deep sea looking."
- Cause (assets/ui/deep/panel.png, tools/bake_deep_kit.py): the kit is the talk plate itself laid out as a nine-slice.
  Its kelp-root corners are drawn at 22 px, about a third of their size, so the ornament shrinks into a plain thin
  border; its board is the plate's slate cracks stretched to full contrast, which reads as crumpled paper; and it is solid
  where the talk plate is a little see-through and quiet in the middle.
- Proposal: a panel family of its own that **speaks the talk plate's language** without being it:
  - **corners**: the kelp-root ornament cut from the owner's sheet at its own resolution, redrawn as a corner piece
    baked at two or three sizes (a small card's corner is its own picture, never the big one shrunk), so it reads;
  - **lines**: the plate's frame profile (its raised bead, its inner line, the worn edge) as the panel's border, thinner
    than the talk plate's, running between the corners;
  - **board**: deep blue-black, quiet, no cracks in the middle; texture only as a faint wear near the frame;
  - the frame drawn **outside** each panel's edge (border-image-outset), so nothing inside any panel moves.
- Claude's view on difficulty: the corners are the hard part. Cut at the plate's own scale they are about 60-80 px; a
  card on a phone has room for 30-40. So each size is redrawn from the owner's strokes (simplified, the same curl and
  the same knots), not shrunk. If a redrawn corner loses its look, ask the owner for a corner drawn at small size.
- Check: three panels (the item card, the bag, the confirm question), before beside after, at both sizes, with the
  talk plate on the same screen, before anything else is changed.

## 5. The Old One's offerings: in the world, on a real stone

- Owner: the things "just floating on the ground isn't exactly accurate, isn't exactly good looking... the ground is just
  a flat silt. You need more texture... there's supposed to be like a display thing that's holding it up." And: "instead
  of a pop-up when you click on it, when you float near it, it just shows its name above the thing itself, and below
  the thing it says buy 3 coins. And if you don't have 3 coins... it'll be grayed out." "The buy buttons are not clear.
  It's just 3 coins at the bottom."
- Cause (js/oldone.js drawTable): the stone table is a gradient shape close to the floor's colour, so it vanishes; each
  item's flat picture is stood upright at a fixed height, so its empty margin makes it hover; each is tilted on purpose;
  hovering draws a dashed ring (a ring round a thing).
- Proposal:
  - **The display**: a basalt slab on two broken column stumps (the cave's own columns), modelled and baked by the
    ray-caster, as the docking collar and hatches were. Each item rests on it by its real lowest point (its picture's
    alpha, measured), with a contact shadow, no tilt.
  - **The floor**: its own baked texture for the cave, as the zones' seabed textures were made: ooze with basalt
    rubble, pebbles, bone pieces and a few things fallen from the hoard above, laid as the cave's ground.
  - **Buying in the world**: within about 4 m of an offering, its name floats above it in its rarity colour, a small
    kind line under it ("Exotic fins"); under the thing, **Buy** with the coin and the figure, greyed when he has too
    few. The interact button buys it (it already does everything else near a thing); a tap on the price does too.
    One offering at a time: the nearest.
  - Tapping the item itself opens its full card (description, skills, time left), as observing an animal does; it is
    not needed to buy. The old card's coin box goes.
  - No ring on hover: the near item brightens a little in its own shape.
- **Open (owner):** a 10-coin legendary: ask "are you sure?" (Claude: no; pressing Buy is already deliberate).
- Check: the cave at both sizes, far, near with too few coins, near with enough, after buying.

## 6. The shops (websites) and the shipyard: one shop format

- Owner on the websites: "you use a lot of tilted things. This is obviously AI generated. You also just put them in a
  rectangle box... more pretty, more ancient, just like Vampire's Fall: Origins... turn this website layout into less of
  a website and more of just a shop, same layout, the same grids of 3, the same size of the grids, just changing the
  background." "The profile is just a square in the corner. It's too small and it doesn't look good."
- Owner on the yard: no sub in the water; then: "the shipyard is the only place to sell subs, and it sells subs in the
  same format as a normal shop, and the submarines are just displayed as a shop item... different submarines have
  different rarities... they cost a lot of money... some of them are just grayed out and question marked and say
  unlocked at whatever in their description." The barge is decoration and the place to open it.
- Cause of what is wrong now: the three sites are light cream web pages (the brightest thing in a dark game) with web
  chrome (Cart, Log off, a visitor counter), a terminal casing round them, the seller's face as a thumbnail, and tilted
  stickers and stamps. The yard sub is the real 9 m hull hung half out of the water beside the Margaret, overlapping the
  boat, the B-01 buoy and the HUD corner, its skid and trawl bar showing; when its plans are not found, a gradient tarp
  with ruled lines.
- Proposal, **one shop format** for Bayside, Station Stores, Dave's Haul and the shipyard:
  - the bones kept: categories down the left, **the same 3-wide grid at the same size**, the item card, Buy and Sell;
  - gone: the terminal casing, all web chrome, every tilt;
  - the panel family of section 4, a deep blue-black board; each item in a dark sunken well, lit, instead of a grey
    studio gradient;
  - **the seller's portrait large at the left**, as the talk plate's bust stands (VFO's merchants), never a thumbnail;
    Station Stores after Finn: his place empty (agreed in 9.5.0);
  - each shop's own face by its material, never stickers: Bayside printed chandlery labels, the Station stencilled
    steel tags with serial numbers, Dave chalked prices; all straight;
  - **the shipyard**: the same format, tapped on the barge (no sub drawn in the water; the barge is set dressing).
    Its seller (a yard hand; to decide: who, and whose picture). Each sub a shop item with its picture (the game's own
    painting), its figures on its card, a price and a rarity (proposal: Б-7 and Б-7M common, the work submersibles
    uncommon, the research submersible rare, the deep research exotic, the titanium legendary, the full-ocean-depth
    mythical? or legendary: to decide). Subs he owns show **Use** in place of a price; the one in use says so. Subs
    whose plans are not found: a greyed silhouette with "?" and, in its description, where they are found. Buying
    replaces the sub in the cradle; the old one stays owned.
  - The banner never sits over an open panel: banners wait while a panel is open (owner_962_2: "The B-7 bathyscaphe is
    in the water" over the page's title).
- **Mock-ups first** (the record asked for them in 9.5.0 and they were skipped): Bayside, Dave and the yard as pictures
  for the owner before building.
- **Open (owner):** the yard's seller; the subs' rarities; whether the pearl store takes the same format.

## 7. Pressure: shown, not written

- Owner: "why is the pressure ×1.3 just written in text... why is anything written in orange? It's dangerous, [then]
  red."
- Cause: hud.js (6.3.0): "Pressure ×N" (how much faster his air goes past his suit's depth), cream slowly turning rust,
  on purpose "never a warning colour". "Heavy: N kg" is salmon.
- Proposal: **a small baked gauge** under the radar, the radar's own family (dark glass, a warm-grey bezel, bone ticks),
  its needle sweeping into a red arc as the pressure climbs; no word and no ×. Red only in the arc, where it costs. The
  load the same way, or folded into the same gauge's second needle (to decide). Alternative: the figure alone, bone,
  red once it truly costs air.

## 8. The lamp: one colour at every depth

- Owner: "why is one white and the other kind of blue? If anything, the blue one should be at 200 or 300 m... the white
  one should not exist, because this is way too white."
- Cause (render.js BEAM_CALM / BEAM_DREAD, main.js fx.torchShift): the beam is a fixed cool blue-white; when the thing
  has marked him it slides toward red-orange, and partway the mix reads white. The 1,343 m shot was marked. Depth has
  nothing to do with it.
- Proposal: the lamp is a plain, slightly cool white at the lens that turns blue-green along its length (water takes a
  lamp's red within metres, as in life), the same at every depth; the blue of 200-300 m stays the sunlit water's own.
  Marked, the beam dims and drains of colour (never through white, never orange); the red is the thing's red water.

## 9. Fixed tilts out

- Owner: "everything's tilted. No. That's like super AI generated."
- Found: Dave's sticker, the Station's "Released" stamps, the Old One's offerings ((i*37)%7-3 x 0.02 rad), the chamber
  tags' resting angle (paperTag's -0.03). Sweep: every `rotate(` with a constant in UI and set pieces; keep only real
  motion (a hanging tag swinging about straight down).

## 10. Still open from the record (docs/V9_RECORD.md)

- The weather was built (9.4.0, 9.4.1): fair, overcast after a death or while marked, a storm over the story's bad
  moments, baked cloud decks, the day dimmed under them; the day and night cycle is older and unchanged. Not built: the
  sea's surface to match (chop, rain), light shafts through the kelp canopy, baked distance pictures per water.
- The sub's rooms: the chamber cylinders are still a code gradient; the tank's water reads cyan; the chamber room's
  porthole has the retired olive rim; the "?" button is a navy square; the catch net is bright green.
- The owner's story lines: waiting for his document.

## 11. Weather changes when nobody is looking (owner, after the plan)

- Owner: the sky should not simply crossfade half a minute after the story asks for it; "wait until a player goes in the
  water or dies below a certain depth"; "maybe like half a minute minimum, but after that, if the player stays on the
  surface, it will change"; the overcast after a death "only if the player dies below a certain depth... like 10 m".
- Proposal: a wanted change of weather is held at least 30 s, then made while the sky cannot be seen: he is under the
  water deeper than about 10 m, or in the dark of a death and waking (and, to decide, inside the cabin). If he stays
  at the surface past that, it turns there, slowly (a few minutes, not 25 s). A death brings the overcast only if it
  happened deeper than 10 m.

## 12. Colour (withdrawn; see "The principle")

- The colour budget that would have greyed the radar, the icons and the chips is withdrawn. Instead the radar, the bag's
  and the menu's icons and the chips get the same two questions: what microdetail do they lack, and do they agree with
  their neighbours (light, metal, line weight, how they sit on their plate)? Found and shown, then fixed.

## 13. The tank room and chamber room, properly (owner: "it looks pretty much the same to me")

- What 9.6.1 changed: the two hatches (baked solids), the tank's window frame (baked steel with bolts), the light
  switch's plate (warm grey) and its pilot light, the chamber price tags (card tags). Everything else is as it was:
  the bulkhead plates, the chamber cylinders (still a gradient), the tank's water (cyan), the porthole (olive rim), the
  depth counter, the net bag, the ceiling lamp and beacon, the pipe, the grating, the room names. The record's "more
  realistic, more 3D, remove the gradients, change the colours" (section 11 there) was not met.
- Proposal: the chamber cylinders as baked solids (thick steel pressure vessels with bolted end caps, a round viewport
  in each, a dial gauge and a valve wheel on the cap, the feed pipe's flanges); the tank's water cold and clear, a real
  glass reflection; the bulkhead given its detail (weld seams, stencilled numbers, cable runs on brackets, a few gauges
  and valves where pipes come through), all baked; every gradient in the two rooms replaced. Shown as before beside
  after, both rooms, both sizes, with the "still wrong" list.

## 14. One game, not several stacked; mystery in the detail (owner, after the principle)

- Owner: "I don't think it should be lit from the top left." "You need more of a mysterious feel in the game... It's
  just like the ocean. A single color isn't mystery, and neither is a whole bunch of colorful colors... mysteries in the
  detail... cables coming out of the pressure kegs. You're like, oh, where did that lead to?" "It isn't just adding
  micro detail... we need to be redesigning things, like the bag icons. If they look generic, how can we change it?"
  "In Vampire's Fall: Origins... you click on the player and you go to inventory." Rarity colours stay. "The shop
  interfaces are too vibrant." "It just overall needs to look more like a single game instead of multiple games stacked
  on top."
- Light: no fixed direction. Things are lit by what lights them in their scene: the sun at the surface, the room's
  ceiling lamp in the sub's rooms, his lamp in the deep, a soft light from above on the HUD and panels.
- Mystery: details that hint and are never explained: cables leaving the pressure chambers and running into the wall;
  a hatch welded shut with a stencilled number; a tally scratched by somebody before him; names on the helmets in the
  Old One's hoard; a second sealed collar on the Station. Few, placed, never random, never a sign or a word.
- The seams found so far (each looks like a different game): the shops' cream web pages; item pictures on light grey
  studio backdrops; the menu column's generic icon tiles; the sub's rooms drawn in code beside baked solids; CSS cards.
  The game's own language is the owner's paintings (the anglerfish plate, the talk plate, the portraits) and the
  painted world: everything is to look made by the same hand as those.
- First step proposed: a seams sheet, one shot of every screen side by side, each marked with what makes it look like
  another game, for the owner to see the whole before the redesigns (shops, bag and menu, the rooms, item backdrops).
- The bag: proposed opened by tapping the portrait in the anglerfish plate (VFO), its tile gone; the menu's other tiles
  redesigned as the real objects (the journal's cover, a rolled chart, the tank hatch's wheel, a cylinder), made as
  items are made; if they do not read as the owner's hand, ask him for a painted sheet as he gave for the talk plate.

## 15. The kit, after Vampire's Fall (owner's screenshots owner_vfo_1-16; his answers)

What makes VFO intentional: about six parts reused everywhere (a thin steel frame line, one ornamental corner also used
at joints, a near-black board, a blood-red plate for the action or the chosen thing, a dark grey plate for the rest, a
square steel slot), one material for every control, quiet empty boards with the detail on the edges, colours with
fixed meanings, the world's grit in the UI (the bloody parchment), empty slots showing a ghost of what goes in them.

Decided by the owner:
- **The ornament**: kelp roots, barnacles, rope work and coral, combined. **The owner designs it himself** ("I can
  design this and I think I should").
- **The board**: our deep blue-black, flat, no texture.
- **The action plate**: red like theirs, the deep blood red ("a specific feel of red, it looks deep like blood"), for
  the main action and the chosen thing.
- **Colour meanings** (the list, taken as agreed): red for health, danger and the action; blue for air; rarity colours
  only on items; the living light's blue for what guides him; pearls their own colour; nothing else coloured.
- **The world in the UI**: water damage and parchment paper (quest notes, found notes).
Open: empty slots with an engraved ghost of what goes in them (replaces "a bare socket"); whether ordinary talk
replies turn red too (VFO's are all red; ours are grey with red only for what cannot be taken back).

## 16. Type, one menu, the stick (owner, from VFO)

- Owner: VFO "seems most of their UI is in one font size"; "they organize their entire thing (inventory, shop, quests)
  in a specific box... and the UI really only touches one part of it"; "they don't have a defined joystick but one that
  shows up where your hand goes (even on the right side of the screen) but with obvious dead zones where you are
  clicking things."
- Found: VFO uses about three sizes (titles, everything else, small captions) and a plain sans for long dialogue. Our
  CSS alone has 39 different pixel sizes, before the canvas's own.
- Proposals for the owner to choose: a type scale of three sizes (plus the depth figure); one book for everything that
  is not play (bag, journal, Log, chart, shop, events, settings as its tabs, opened from the portrait), so the left
  column goes and the HUD keeps only the plate, the depth and radar, and the two thumbs' places; the stick invisible
  until a thumb lands (now it waits under the portrait), on the left half, with the HUD's places as plain dead zones.
- Owner, after: the HUD follows **The Wolf** (an action game needing its buttons), so **the drop-down menu stays** ("that
  is how players interact with it"); not everything into the portrait. The trouble is that "everything is just a circle
  or a square... it needs more detail." Same font with a few sizes; long dialogue may take a plainer face (to decide).

## 17. The shipyard keeps its own page (owner, after the plan for 9.7.0)

- Owner: "the subs' layout is pretty good. I like the depth marker. Everything's pretty fine... change it to match the
  style... basically everything in version 7 with obviously your good changes. And the radar, of course, and the text
  font." This replaces section 6's "subs as items in the shop grid": the yard page stays as it is (the sub's picture,
  the depth marker beside it, its figures, "All submersibles" with the unfound as "???"), with 9.5.1's changes kept (Buy
  or Use in its top bar, older subs taken out again), restyled to the game's style. Opened by tapping the barge; no sub
  in the water.
- Owner, after: "in version 8 the shipyard had a different layout, and it's fine... a shipyard should just have a sub
  page, and that sub page should be in the style." Revert 9.5.1's sub in the water (and anything else built at the
  yard); the yard is its sub page, version 8's, in the game's style. The direction for the whole game: "it doesn't look
  bad right now, but it needs more cohesion": the dark blue, Vampire's Fall's grittiness and the text style applied to
  every part, as version 9 began, and version 9 changes that did not work reverted.
- The tank room: "the lighting from the tank looks a bit awkward... make it look a bit murky." (Found: the tank's water
  is lit by sunbeams, which a tank inside a submarine cannot have.)

## 18. Selling, throwing away, the shops as people (owner)

- Gear is sold only in a shop; the bag can only throw a thing away (a bin). Fish stay at the Sell door.
- **Confirmation only for exotic and above**, for selling and for throwing away (owner: "it should definitely be rarity
  specific... exotic and above"); nothing below asks.
- The cabin's computer is decoration; things are bought from the people themselves (Margaret at her hut under the boat,
  Finn at the landing, Dave at his Haul), a Trade reply on the talk plate opening one shop screen in the kit with their
  bust. Open: what happens to Bayside when the bad ending takes Margaret; the tutorial's buying lesson moves to her.
- **The owner designs the parchment** (water-damaged, as VFO's quest note).

## 19. The dialogue: spoken in sentences, shown word by word (owner)

- Owner: "you don't talk in sentences. You're talking periods, you're talking structures. It's not okay." Keep what is
  said, redesign how it is said: real spoken sentences, maybe more lines and longer talks. (The 8.3 voice rules in
  docs/ORIGINS_VOICE.md, "Margaret full stops", "commas are not a cure for short sentences", "a line with a turn in it
  is two plates", made every plate one clipped statement: those rules are to be rewritten first.) Open: whether this
  replaces the owner's own rewrite (V9_RECORD section 12).
- **How a line appears** (owner: "make it appear word by word, as a natural person would say it... a bit faster... not
  letter after letter at the same speed... like another person is voice typing to you"):
  - word by word, each word fading in quickly (about 60 ms), never letter by letter;
  - a pace a little faster than speech, about 4 to 5 words a second, a long word taking a little longer than a short;
  - the rhythm of speech: a short pause after a comma, a longer one at a full stop, longer still at "..." or a dash;
  - each person at their own pace (Dave quick, Margaret even, Parker slow): voice through rhythm;
  - a tap shows the rest of the line at once; the next tap goes on;
  - only for spoken lines (the talk plate, lines said beside people in the world); what is written (notes, parchment,
    cards) appears whole.

## 20. Two faces of type (owner, from VFO)

- Owner: VFO's small capitals are for names, titles and labels, never the descriptions; and "it doesn't look all the
  same size... the uppercases are larger and the lowercases smaller... for them everything has that feel."
- Found: VFO has two faces: a characterful small-caps display face (its own odd letters, set spaced) for every name,
  title, tab, button and figure; a plain face for descriptions, stats and dialogue (the least polished part of it).
  Ours is one face for everything (Alegreya SC, 9.0.0), dialogue included.
- Proposal for the owner to choose (a sheet of real game text in each, before anything changes): names, titles,
  labels, buttons and figures stay in small capitals, set a little spaced, the capitals clearly taller; descriptions,
  dialogue, quest notes and long text in a readable text face of the same family (Alegreya, its lower case), never a
  plain sans. Optionally a display face with more character for titles only (old-print faces such as IM Fell).

---

## 21. Power and the rarities (owner)

- Power in this game is the deep's own: bioluminescence, blue living light, magic auras and runes. Danger stays red.
- Rarities: common grey, unique (replaces uncommon) green, rare blood red, exotic purple (as now), legendary sky blue,
  mythical a deeper blue. Rarity is told by an effect that follows the item's own shape (VFO: "it doesn't look like
  particles, it looks like power"), baked as short loops; never a gradient. One item in all six shown as a clip first.

## THE PLAN FOR 9.7.0 (agreed with the owner; this list wins over anything above it)

Sections 1-19 above are the conversation that led here; where they disagree, this list and the latest section win.
Each step: built, judged by section 0, shown with its "still wrong" list, both sizes, pushed; then the next, without
stopping (standing order). Nothing that waits on the owner's art is guessed.

**A. Clear fixes**
1. The profile and the mark's eye stay up over small cards; the eye goes and comes with the profile (s. 1).
2. Banners wait while a panel is open.
3. No fixed tilts anywhere (stamps, stickers, the Old One's things, tags); only real motion tilts (s. 9).
4. The marked eye red, not orange.
5. The lamp one colour at every depth; marked, the beam dims instead of passing through white (s. 8).

**B. Weather** (s. 11; owner: dying does not overcast, "it's mainly for the quest parts. It should be used rarely"):
only the story's bad moments turn it (no overcast after a death or while marked); a change waits at least 30 s and
turns while the sky cannot be seen (below about 10 m, or in a death's dark); at the surface it turns slowly.

**C. The dialogue** (s. 19)
6. Rewrite docs/ORIGINS_VOICE.md: real spoken sentences, coherent and natural first; each person's character felt
   lightly, never in every sentence (Dave may be abrasive); no clipped one-statement plates.
7. Re-look at every line in the game (the story, the tutorial, the people's lines in the world) for coherency first,
   then voice; longer talks where they are thin. Story content unchanged. A strong draft for the owner's rewrite.
8. Lines appear word by word: each word fading in quickly, about 4-5 words a second, long words a little longer,
   pauses at commas, longer at full stops, longer at "..." and dashes; one tap shows the rest, the next goes on; only
   spoken lines (written things appear whole). Each person's own pace (to confirm; default: everyone slightly
   different, never extreme).

**D. Shops and selling** (s. 17, 18)
9. Buying at the people's places, not from the people (owner: "you buy from Margaret's Hut, Finn's Station, Dave's
   Haul, not Dave himself"): opened at the place (its door); the shop's name, and its keeper's portrait in the corner as
   on the talk plate; one shop screen in the kit (the keeper's portrait at the left, tabs and the grid of three, the detail with the red Buy on the
   right, a Sell tab). After the bad ending Margaret's hut still trades with her frame empty. The cabin's computer is
   decoration; the tutorial's buying lesson moves to her hut. Mock-up of Margaret's shop shown before building.
10. Gear sold only in a shop; the bag only throws away (a bin); confirmation only for exotic and above, selling or
    throwing away.
11. The shipyard: no sub in the water; tapping the barge opens its sub page (version 8's), restyled; Buy or Use in its
    top bar; older subs taken out again.

**E. Places**
12. The Old One's things (s. 5): a real stone display, a textured cave floor; near one, its name above and Buy with the
    coin price below (greyed if short); the interact button buys; a tap on the thing opens its card; no ring.
13. The tank room and chamber room (s. 13; owner: "really put some detail and effort into the tank room... the bags
    need to look more 3D... the trawl net's place in the tank room needs to look better than a mesh gradient... don't
    change the structure, the placement is right; improve the detail, the contrast, the look, the ornamentation"):
    the catch bags and the trawl net's bag as solid, lit, baked objects; the tank's water murky, lit by the room's lamp (no sunbeams); the chambers
    as baked steel pressure vessels; the walls' detail and a few quiet mysteries (cables into the wall); no gradients.

**F. The kit's groundwork** (s. 15, 16)
14. The flat deep blue-black board; the deep blood-red action plate; the colour meanings; three type sizes; plain
    placeholder corners and frames, so the owner's ornament sheet drops into every panel at once.

**The ornament and the red** (owner: "the ornamentation sheet is just for yourself... can you try to make one? If you
want me to generate parts, you can give me prompts"): Claude makes the ornament sheet (rope, barnacles, kelp roots,
coral) by modelling and baking, and writes prompts the owner can use if it falls short. The red is VFO's, measured
from his screenshot (owner_vfo_1, the START plate): darker than it looks, about #2B0A0A to #41100E.

**Waiting on the owner** (not built until he sends or decides): the water-damaged parchment (prompts given); the water-damaged parchment; pressure as a gauge or the figure; empty slots with an engraved
ghost or a bare socket; talk replies grey with red for the serious one, or all red; where bought things go (bag, else
locker: proposed); a thrown-away thing gone or seen sinking.
