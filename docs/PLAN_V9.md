# Version 9: the look (the plan, agreed with the owner after 8.11.2)

The reasoning and every turn of the conversation are in docs/PLAN_LOOK.md. This is the plan itself. One step at a time,
each built, tested at 844 x 390 and 667 x 375, shown and pushed before the next. Nothing starts without the owner's go.

## The rule above every step (owner)

**The structure is right: nothing moves.** Every panel, button, tab and figure keeps its place, size and layout. Version 9
changes how things look, never where they are: olive steel becomes the talk plate's design (deep blue-black board,
warm grey worn metal, bone words), gradients are replaced by painted, solid-looking surfaces, the details are improved.
No mock-ups of the dark pass: it is the talk plate's design applied in place. The tank room is kept as it is laid out:
each thing in it made more solid and real-looking, its gradients removed, its colours moved to the new palette.

Refined by the owner when he gave the go: not one mechanical pass but real design work, screen by screen, with many
passes and harsh self-critique. "Don't follow me blindly": where a screen is plainly too small, crowded or generic (the
shop's pop-up, for one), make the least invasive change that fixes it (a bigger panel, more room), never a
redesign; most of what is there is good enough.

## The design, for every step

- **Palette**: warm grey worn metal (the talk plate's frame), deep blue-black boards (the talk plate's board), bone for
  words. Teal only as a faint cast in shadows, never a colour of its own. Olive and brass are retired. Red only for
  danger and what cannot be undone. Rarity colours re-mixed as dusky pigments (a greyed violet, a burnt orange), never
  screen colours.
- **One face**: Alegreya SC for every word, dialogue included, the depth figure too (same size as now).
- **One kit**: the owner's painted parts (the talk plate, its name plate, its reply plates normal, danger and pressed,
  its arrow), toned, cut and assembled in code. Panels are a family of it, not one copy: the heavy frame for big panels,
  lighter ones for small notices and questions.
- **Shapes**: the controls keep their places and sizes; their outlines carry thin, deep slots machined into the rim
  (The Wolf's attack button), bigger on bigger coins; the joystick has four wide shallow bites at the diagonals.
- **Plain words** wherever a player acts: Buy, Sell, Upgrade.
- **Nothing generated-looking**: no gradient standing in for an object, no plain circle or box left as it was drawn,
  no part that does not match its neighbours.

## The steps

1. **9.0.0, the talk plate and the face.** The owner's parts toned (see-through board, quieter middle, softened metal),
   deep blue-black; the name plate grows with the name; the reply plates hang lower; edges repeat rather than stretch;
   room at the screen's foot; the danger plate for red replies. Alegreya SC on every word in the game, every screen
   checked for text that no longer fits.
2. **The controls.** Each coin's painter redrawn: a simpler, darker rim in the warm grey metal with its slots machined
   in (light on one wall, shadow on the other), sized by the coin; the joystick's ring with its four bites and a slim
   warm-grey knob; empty skill slots bare sockets; the icons given one style. One button done first (the net) to judge.
3. **The Station's docking collar** (owner: no one knows what one looks like; it must look solid and three-dimensional,
   in perspective, intentional, never flat shapes; references: the Aquarius habitat on its deck with a dome hut, and a
   habitat inside a tube frame on legs). Read from them: short and heavy, built of parts (a flanged trunk, a ring of
   bolts, a hatch seen at an angle), a tube frame or brackets around it, growth and rust. Its lamp a caged lamp head.
4. **The radar**: the same radar, its rim in the warm grey metal with engraved ticks, its lines a dull green, its face a
   little see-through; the thing's red dot unchanged.
5. **The audit**, changing nothing: every screen looked at, every inconsistency listed with a screenshot, ranked by
   what a stranger sees first (gradients, default shapes, the old font, clashing layouts or colours, still places,
   icons, the tank room and the chamber room).
6. **The world.**
   - The far seabed layers become haze (soft, fading with distance), no more flat colour blocks.
   - Kelp drawn at two or three depths: near warm and lit from behind, far hazed into blue; light shafts through the
     canopy (shapes unchanged).
   - The shallow water's colour toward the references' blues and greens, with depth haze and light shafts; not murky.
   - The sky: a few prepared skies (fair with cumulus, overcast, storm, dusk) painted from the owner's references,
     with the sea's surface to match, chosen by the story (overcast after a death or when marked, storms for the bad
     moments), crossfaded slowly, never random.
7. **The dark pass on every panel**: the bag and locker, item cards, the quest log, settings, pause, the daily gift and
   events, the chest reveal's frame, confirm questions, toasts, death, revive and Rebirth, the character creator, the
   aquarium, the Sell door, loading and title screens. The chart's frame, and its inside an engraved chart. The journal
   stays the one paper book, in a dark cover. The close mark a small forged cross in the frame's corner. No mock-up:
   applied in place, nothing moved.
8. **The shops.**
   - The websites: the same bones (header, categories, wide rows, item card, cart, sell tab), different faces (colours,
     header with the seller's name and face, voice, signature details), all inside one old computer's frame. Bayside
     with Margaret at the cabin's computer; Station Stores, cold and official; Dave's Haul, home-made. Mock-ups first.
   - The shipyard as a place: the next sub he can buy hangs at the yard on its own winch line; tapped, a card with its
     figures and Buy, or where it is unlocked, or "To be discovered" with a question mark if its area is not reached;
     tapping the yard shows his current sub to upgrade, and his other subs to switch to.
9. **Old coins as the pity system**: a few from every chest; the Old One's things laid out in its cave, tapped to
   observe, given for coins; never a shop.
10. **The pearl store** in the dark look, its items as wide rows.
11. **The tank room and the chamber room**: kept as laid out; each thing made more solid and real-looking, gradients
    removed, colours moved to the new palette.
12. **The owner's rewritten lines**, put back by their references whenever they come.

## Later, not planned yet

Landmarks (ruins, a sunken temple tied to the hearstone and the Old One); small prepared motion in still places
(gulls, rigging, smoke, kelp, vents, silt, far schools); the painted title and the Hatchetfish logo lettered by hand;
music; a leaderboard (multiplayer parked).

## Open decisions

- Decided: the cave's animal-for-cash trade and the Reliquary tab go (owner agreed). The Reliquary is already empty:
  no chest is stocked there any more (chests.js chestsOf('oldone') finds none).
- Station Stores' face: **Finn** (owner), the Station's young welder on the landing, who would hand out the spare
  kit. Once he is gone (the story's lip at 1,000 m, flag `finnGone`, about two thirds of the way through), the store
  goes unmanned: Claude's suggestion, it still sells (requisitions run by themselves) but the face in its corner is
  an empty frame, so nobody's progress is blocked and his absence is felt. Agreed by the owner.
- **The words are the owner's.** He is doing a wording pass over the whole story himself (the lines document); Claude
  changes no story line in version 9, and puts his rewrites back by their references when they come.
- The controls moved up to step 2 (Claude's recommendation: on screen all the time); the owner may move them back.
