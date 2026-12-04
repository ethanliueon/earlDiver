# The style guide (version 9, from the owner's conversation)

What the owner has taught about how the game should look, gathered while building the style sheet
(docs/v9_record/mine_style_*). It sits beside the philosophy in CLAUDE.md; where they meet, both hold. Read before
drawing any panel, card, button, icon or effect.

## 1. Cohesion, not redesign
- The game "doesn't look bad, it needs more cohesion": one game, not several stacked on top of each other (websites,
  web cards, app icons, code-drawn rooms next to baked solids).
- Keep the structure and the placement; change how things are made. "The structure is right." Layouts we already have
  (the HUD, the drop-down menu, the shipyard's sub page) are restyled, not replaced.
- One kit for everything: a few parts (frame, corner, edge, divider, tab, button, well, slot, close, money box), reused
  everywhere, nothing made for one screen only (Vampire's Fall's lesson).

## 2. Microdetail and mystery
- The vision is "always adding microdetails and improving the consistency". Never "take the colour out and put bone
  everywhere": the colours are fine.
- Mystery lives in detail: things that hint and are never explained (cables from the pressure chambers running into the
  wall, a sealed hatch, a tally scratched by someone before you).
- Detail by size: small parts simple and bold, large parts rich; the richest detail is a reward for rarity.

## 3. Made, worn and grown, never assembled
- Nothing may look "attached on top": ornament grows out of what it sits on (roots wrap the bar, rust where they
  meet), one surface, one light, baked as one piece.
- Never clean or standardised: pitted, dented, salt-crusted, rubbed bare on edges; edges wander; nothing repeats evenly.
- More curves, less geometry: swept corners and organic forms over squares and ruled lines.
- No tilts (a fixed tilt "is super AI generated"); no rings or boxes round a thing; no tickets, dot rows, stickers.
- Judge it zoomed in as well as at a distance: "it looks fine from a distance but zoomed in the things look attached".

## 4. Contrast and restraint (Vampire's Fall)
- Quiet flat boards (our deep blue-black), the detail on the edges; a light worn frame against the dark board.
- Not cramped: wells and tabs with room to breathe.

## 5. Colour means one thing
- **Blue living light is power**: bioluminescence, magic auras and runes are the givers of strength. **Red is danger,
  blood and the action** (the deep blood red of Vampire's Fall, about #2B0A0A to #41100E). The thing is red.
- **Rarities** (decided, owner; docs/v9_record/mine_rarity_myth_bright.png, version B). Names are plain colour, never
  a glow (a halo round words is fuzzy and is a soft outline); the power is shown on the item itself:
  | tier | name colour | effect on the item |
  |---|---|---|
  | common | grey #BABCB8 | none |
  | rare (was uncommon) | green #80B070 | a faint sheen passing |
  | unique (was rare) | purple #A987C6 | an oily violet shimmer crossing it |
  | exotic | cornflower blue #84A0FF | living-light pinpricks along its edges |
  | legendary | sky blue #96D4F0 | runes cut into it, light running along their strokes |
  | mythical | starlight blue #CEE4FF | deep blue from within, the runes alive, intense sky-blue slivers and pinpricks rising |
  The top three are one blue getting brighter as the power rises (blue living light is power). No red among the
  rarities: red is danger and the action only. The code's tier keys stay; only names and colours change. On the
  journal's paper the top tiers are written in a deeper ink of their blue. Effects follow the item's own shape and
  read as power, not particles; never a gradient.

## 6. Type
- Two roles, one family: small capitals (Alegreya SC, set a little spaced, capitals clearly taller) for names, titles,
  labels, buttons and figures; Alegreya's ordinary letters for descriptions, dialogue and notes. Few sizes.
- **Never all capitals** (owner, on the item card: "even titles... the real capitals get written bigger"): every name,
  title, label, tab and button is written in ordinary mixed case in Alegreya SC, so its real capitals stand taller
  than the rest ("Oarfish Crest", "Margaret's Hut", "Buy", "Legendary fins"). No text-transform: uppercase anywhere;
  a kind line starts with a capital ("Exotic suit").
- **Stat names on a card are short and say what is good** (owner): a suit's health is "HP +620"; a fin's lower air use
  is "Efficiency +6 %" (never "Air −6 %", which reads as a loss).

## 7. The world is the interface
- Shops are places (Margaret's Hut, Finn's Station, Dave's Haul), opened at the place, the keeper's portrait in the
  corner; no web pages, no computers as shops.
- Things are bought and looked at where they are (the Old One's offerings), not through pop-ups where the world can do it.

## 8. Taking from references
- Copy how a reference works (structure, discipline, order of a card), never its surface (its frames, font, exact
  colour scheme): "our colours, their ordering logic, our power language."
- Vampire's Fall for panels, polish and grit; The Wolf for the HUD and action buttons.

## 9. How to work on it
- The owner's own paintings are the strongest pieces; improve their small parts to match the kit, never redo them
  unasked.
- Claude makes hard objects (metal, rope, stone), cuts and fits pictures, lays out; for soft, painterly art, prompts or
  the owner's pictures.
- Mock first, at phone size, with close-ups; say what is still wrong before he has to.

## 10. The kit's material (decided, owner: "I'd go with steel")
- The everyday kit is the owner's steel version (docs/v9_record/owner_981_1): worn grey steel strips, tarred rope
  lashings, barnacles at the corners, rust in the seams, a lighter frame on the dark board. Adjustments: algae only in
  seams and round rivets (never an overall green mottle: it reads as camouflage); corners as rounded forged knuckles
  rather than square bosses (unless the owner keeps the squares); nothing that repeats visibly along an edge.
- The organic, coral-encrusted look (owner_981_2) is kept in reserve for the deep's own power (legendary and mythical
  cards, the Old One, the Listeners), not decided.
- Built from per-piece pictures the owner generates (large, on plain black), cut and fitted by Claude.
