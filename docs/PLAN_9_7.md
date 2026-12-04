# Plan for 9.7: the review after 9.6.2

Written after the owner's review of 9.6.0-9.6.2 (his pictures: docs/v9_record/owner_962_1-6). **Nothing here is built
until the owner says go.** Each item has what he said, the cause found in the code, the proposal, what is still his to
decide, and how it will be checked. The last section is how every change in this version is judged before it is shown.

---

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
   - any warm colour (orange, gold, yellow) outside what section 2 allows?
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

## 2. Cold: blue and black, bone for words, red only for danger and the thing

- Owner: "the game should be either red, black, or blue... it needs to be cold. Orange is not a cold color." "We want to
  make things more ghostly and cold and gritty." "The marked eye should go from orange to be more red."
- The rule replaces "olive, bronze, bone, deep water, rust" in CLAUDE.md's philosophy 2.
- **Left as they are** (owner): every animal's own colours; every item painting's colours. Item pictures get **one cold
  grade**: a cool light on them and some colour taken out, applied where every item picture is made, so all change at once.
- **Gold leaves the game's chrome**: the old coins become blackened pewter (their picture and every icon of them), the
  coin and hourglass icons on cards, the money and pearl icons if warm. Owner: "I'm not sure if we should take every
  gold out of the game, but I think it would make sense." Open: the Skin of the Old One (a legendary suit, painted gold).
- **Orange and yellow in the UI and HUD, all going** (found so far; a scan of the code finds about 2,000 warm colours,
  roughly half of them animals, which stay):
  - the pressure line (cream to rust by design since 6.3.0) and "Heavy: N kg" (salmon): see section 7;
  - the marked eye's orange glow: red;
  - the tank room's gauge readings (#e89a20, #f0b040) and the large tank's hazard tape (yellow);
  - the chamber price tags and the large tank's work order (tan card): stamped steel tags, no tilt;
  - the item card's skill line (#9fc0d8, a light cyan): a cold slate;
  - Dave's yellow sticker and the terminal's amber lamp (go with section 6 anyway);
  - the dread shift of the lamp's beam toward orange (section 8).
- Done when: a scan of css/ and the UI and HUD modules shows no warm hue outside rarity colours, animals and item
  paintings, and a screenshot pass at both sizes shows none.
- **Open (owner):** the surface world. Claude's push-back: keep plain daylight up top (sky, the Margaret, the sand, the
  sunlit kelp), with no orange or gold accents there, because a little daylight at the surface is what makes the cold
  below felt (owner, earlier: "the upper water calm provides a nice contrast"). Or take the surface cold too.

## 3. Rarity colours and where rarity shows

- Owner: rare "looks a bit too sky blue... a bit more grayed or a bit more ancient looking blue"; exotic a different
  purple is fine; "the legendary color being yellow is a common thing in many games. I'm not sure if we should change
  it"; mythic red, unsure; "when changing a rarity color, the scroll's background... should also change alongside it."
  "In Vampire's Fall: Origins, rarities aren't displayed in the inventory boxes themselves, but more so in the item's
  detail and the level of design around it... Our game is more like The Wolf or Roblox style."
- Claude's view:
  - **Keep five rarity hues**: players of games like The Wolf read them at a glance; the colour stays on the thing
    itself (its name, its sparks), as the philosophy already says.
  - **Rare**: an old greyed blue (about #6f86a0, from #6f9cc8), less sky.
  - **Exotic**: a greyed violet, a step colder than #a987c6.
  - **Legendary: keep it warm**, but old tarnished gold rather than yellow (philosophy 2: gold "unless truly earned";
    once the rest of the game is cold, the one warm thing a player sees is the thing he earned). Its burnt orange
    (#cf8a4a) moves to a dull old gold.
  - **Mythical: keep oxblood**: the deep's own red (7.4.15, owner).
  - **Inventory boxes neutral**: slots and boxes carry no rarity tint; rarity is told by the name's colour, the item's
    own detail and the legendaries' sparks (VFO's lesson, kept within our style).
  - **Scrolls follow**: their backgrounds, emblems and coin faces are drawn from RARITY, not their own colours (to find:
    every place a rarity colour is written out by hand instead of read from RARITY).
- **Open (owner):** the five colours, shown as a sheet (names, scrolls, coins, an item card, a bag) before anything is
  changed; keep or change legendary and mythical.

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

## 12. Colour: too much of it everywhere (owner, after the plan)

- Owner: the rarity colours are saturated "and that's fine"; "the problem isn't exactly the color saturation... just
  everything we have is pretty saturated. We have a radar that's pretty saturated. We have colors everywhere. The
  icons... the bag icons."
- So section 3's rarity changes are on hold (rare's bluer tone excepted, to be shown). The work is a **colour budget**:
  the chrome (radar, menu tiles, bag and menu icons, chips, gauges) nearly colourless (bone, warm grey, blue-black);
  colour kept for what it means: rarity on the thing, red for danger and the thing, living light. The radar's green
  goes toward a dull grey-green phosphor; every icon checked against the budget. The bag's and menu's icons were not
  redesigned in version 9: they are part of this pass.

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

---

## Order (once the owner says go)

1. Section 1 (profile and eye).
2. Section 4 (the panel family), shown before anything else uses it.
3. Section 3's colour sheet for his choice, then section 2's sweep (UI and HUD first, then the item grade).
4. Section 5 (the cave).
5. Section 6 mock-ups, then the shops and the yard in one format.
6. Sections 7, 8, 9.
7. Section 10's leftovers.

Each step: built, checked by section 0, shown with its "still wrong" list, pushed; the next one follows without
stopping (standing order), except where a section says the owner chooses first.
