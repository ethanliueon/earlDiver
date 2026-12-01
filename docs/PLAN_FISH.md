# The animals: solid, lit, moving as they do (owner, 7.13.5; Fable)

Status (8.0.0): every animal is drawn by this renderer everywhere (the sea, the rooms, the journal, the aquarium, piles
and dead ones); fins, long bodies, pumping bells and comb rows move by kind; far living lights are in. Currents are not
built (a change to play: the owner's call). Earlier status (7.15.0): passed on the owner's phone (150 fish: 59 frames a second, against 5 drawn live the old way) and in the
game's tank room (js/a3d*.js). The sea, the journal and the aquarium still draw the old way. The first test: Branch `claude/fish-lab`, page `lab/index.html` (opened on the phone:
https://raw.githack.com/ethanliueon/earlDiver/claude/fish-lab/lab/index.html). Nothing here ships until the owner has
judged the look and the phone has given its numbers.

## What was wrong
- The animals are flat drawings made of code (plain fills, one stock eye, bands that are rectangles). Beside the painted
  boat, the plate and the bag they are the least painted thing in the game.
- Every animal moves with one generic wiggle; a turn was a flip, then baked turn frames (7.13.0-7.13.3) whose head-on
  views creased, and which only show on animals over about 0.65 m on a phone.
- The tank, the one place fish are large, had none of it.

## The approach
1. **A body, not frames.** An animal is a mesh that swims by bending along its own length in the vertex shader, and is
   lit per pixel by the water's light from above and the diver's lamp. Any angle is simply drawn; nothing is baked.
2. **Two kinds of body.**
   - *Painted solids* (most animals): the animal's picture (albedo only: no outline, no painted shading) on a thin solid of
     its own shape, with a relief map (the dome of the body, the scales, the fin rays). `lab/animals.js paintAngelfish`.
   - *True solids* (the heroes: sharks, whales, squids, whatever attacks): lofted bodies, fins as sheets, limbs as tubes
     rebuilt each frame, the skin made in the shader. `buildShark`, `buildSquid`.
3. **It moves the way its kind moves.** Each species gets a swimming mode, not one wiggle: stiff body and tail only
   (tuna, mackerel sharks), a wave down the back half (most sharks, cod, snappers), the whole body (eels), rowing with
   the pectorals and a still body (wrasses, parrotfish, angelfish, surgeonfish), rippling dorsal and anal fins
   (triggerfish, filefish), a rigid box sculled by small fins (boxfish, puffers), wings (rays), a jet and fins (squid),
   a pulse (jellies). A turn is a C-bend, never a spin on the spot.
4. **Drawn from the real animal.** For each one: photographs (side, a turn, head on), its proportions measured, where the
   fins sit, how it swims; the picture checked against them before it goes in. A weak or geometric design is redrawn, the
   legends first (they should be the most intricate and the most menacing things in the sea).

## The test page
- New: emperor angelfish (painted solid), grey reef shark (true solid), Humboldt squid (true solid) taking the game's own
  Earl: arms first from below, the tentacle strike, the arms closed round him, the drag, the jet away mantle first, its
  skin flashing red and white. Three lights: shallow (with the surface's light net), twilight, deep (lamp only). Drag to
  move the lamp.
- In the game now: the same three as the game draws them.
- Speed: 60 / 150 / 300 fish drawn as the game draws live, as the game's cached pictures, and by the new renderer; frames
  a second, slowest frame, work a frame; a row logged after ten seconds of each.

## What the phone must answer
- Frames a second and heat for the new renderer against cached pictures at 150 and 300 fish.
- Whether the look is the one wanted (the owner's eye).

## If it passes: the order of work
1. The renderer in the game as its own layer under the light map (the lamp lights animals through the shader).
2. The tank room and the journal first (largest animals), then the sea.
3. Heroes and their attack sequences (sharks, squids, whales, the sleeper shark).
4. The rest by family, each against its reference sheet; the legends redesigned.
5. Parallax marine snow, far animals and far living lights on the same budget; then currents (below).
6. Delete the baked turn sheets (assets/bodies, 11 MB) and the two unused body engines (body3d.js, body_proj.js).

## Currents (owner's idea, to plan after the renderer)
Bands of moving water at certain depths and round the headland, seen by the snow streaming, kelp leaning and drifting
animals carried along. Fish turn to face into it and hold station; rays and sharks glide with it; jellies and plankton
only drift. On the diver: a gentle push (a fifth to a half of his speed), never a fight on a phone; a current can carry
him along a wall faster than he swims, and the trench's rim has one that pulls outward.
