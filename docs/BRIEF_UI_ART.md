# Brief: painted interface parts for the owner's image tool (after 8.11.2)

What the owner's image tool is asked to make, and how Claude uses it. The pieces come back as pictures; Claude cuts
them (tools/), fits them, and tests them in the game. Nothing here is built until the pictures are chosen.

## The look, for every piece

- A dark painted mobile RPG set in the deep sea around 1900: salvage, old diving gear, ships' fittings, natural
  history. Reference for the level of ornament: Vampire's Fall: Origins' dialogue box, item cards and inventory frame
  (thin worn iron, small ornamented corners, near-black ground). Not gothic: no crosses, skulls or bats.
- Materials: blackened iron and gunmetal for boards; worn, dull bronze for edges and fittings (never shiny gold);
  bone-white for engraved lines; a little rust in crevices. Danger is dark oxblood red paint, chipped.
- Motifs from the sea: twisted rope, rivets, the corner brackets of an old sea chest, a small scroll or nautilus
  spiral, chain links, faint engraved kelp or fish bones. Sparing, at the corners and ends, not all over.
- Painted by hand, matte, worn, lit from the top left; no glow, no neon, no cyan, no bright gold, no glossy plastic,
  no vector-flat shapes, no text or letters anywhere, no characters.
- Seen straight on, no perspective.

## 1. The talk plate and the shared parts

Step A, a concept: three designs side by side, to choose one.
Step B, the parts sheet of the chosen design, on a transparent background (or flat pure magenta #FF00FF if the tool
cannot do transparency), every piece separate with space around it:
- the long top edge and bottom edge, straight, at least 1600 px long, made to repeat sideways;
- the left and right ends (with their corner fittings), the full height of the plate;
- the board's surface: a dark worn texture, at least 1024 x 256, made to repeat;
- the name plate, empty, about 360 x 90;
- the reply button, empty, about 420 x 110, in three states: normal (dark iron with bronze edge), danger (oxblood red),
  pressed (a little darker, sunk);
- the "more" mark: a small forged arrowhead, about 60 x 60.

## 2. The anglerfish plate, enriched (the owner's own painting, improved, never redesigned)

Image edit of assets/hud/angler_plate2.png (sent as anglerfish_plate_empty.png): keep its exact size, silhouette,
see-through glass body, and every place where the game draws something (the round porthole on the left, the two bar
channels, the tail where the level sits, the belly strip with its two + studs and the pearl). Add finer ornament to
its outline and fins only. Claude re-measures the places afterwards (hud_plate.js PLATE), so small shifts are fine.
