# The sweep of effects, 10.7.0 (1 January 2027)

After docs/AUDIT_10_6.md, a second read through everything small that moves (bubbles, smoke, flames, sparks, ropes,
rain, lights, skills, the HUD), against the five forms of one fault (CLAUDE.md, "The rule of places"): 1 sampled at the
screen, 2 a fraction of a pixel that follows the view, 3 pinned to the screen, 4 made again from a different start,
5 stepped. Read in the code, not timed.

## Fixed in 10.7.0
- A breath's bubbles were all drawn at once while most still waited their turn, hung, then peeled away (5).
- The Margaret's stack smoke: four puffs on a four-second loop, each born at full strength (5): the owner's "steam at
  three frames a second". Twelve now, each easing in and out.
- Vent smoke: each puff born at half strength, three and a half a second (5).
- The sub's silt: past twelve clouds the oldest had its life cut short, so it dimmed and swelled in one frame (5).
- Marine snow and its dust: the seabed read at screen columns (1), every speck redrawn on new pixels with each pixel
  the view moved, the dust tile drawn smaller and slid by fractions (2).
- The sky, the far seabed's pictures and the tunnel's heaps did not take their share of the picture's slide, and shook
  half a pixel against the glide (2). The HUD's marks over the world and the tap spots the same.
- Posed animals stepped from pose to pose (5): see CLAUDE.md.

## Not fixed
High:
- Storm foam caps are seeded by a moving crest's place rounded to a quarter metre: the cluster reshuffles 15-24 times
  a second (5). Storm foam streaks take their length from their count in view (1).
- B-01's mooring rope ends at the view's foot where the floor is deeper: its curve slides as he dives (3, 1).
- Rain streaks ride with the screen; rain rings on the sea slide with the view (3).
- The far kelp, far animals and far living lights do not take their share of the picture's slide (2).
Medium:
- Hull-welding sparks get a new random angle every frame (5). Red water and drowning grey move in 5 % steps (5).
- Living lights past ninety are thinned by their place in the list (1). Specks in the lamp's beam drop back with no
  fade (5). Dauntless's rim cracks jump three times a second; Nacre's rim swaps its four colours at once (5).
- Small organ lights switch hard on and off at 3-12 a second (biolight.js) (5). The torch under dread dips for one
  frame, so it depends on the frame rate (5). Revel's shafts share a canvas with the daylight's (4).
- Sprint's streaks take their length from a whole-pixel view (2). Bubbles past 160 are deleted mid-water (5).
Low:
- Plunge's taut chain, the screen's shake, Finn's arc star (18 a second, on purpose), seep bubbles, trap scent, the
  ice floor's bright edge and Lighthouse's floor edge (screen columns), the scoured streaks' start, the trench's light
  (fixed to the screen's foot), the title's passing shape, the cast net closing at 23 pictures a second.

Read and found clean: temple flames, the door's net, blood, squid ink, Finn's hose and sparks, the prison's and cage's
chains, palm fronds, near kelp, glow sticks, the sub's propeller, light shafts, seabed dapples, the radar's sweep,
item-card effects, cast signs, the thing's body and lights. Not fully read: hunters.js, tankroom.js, the chest's opening.

## The seabed's picture: tried, not kept
The plan's last step was the seabed painted ahead, a strip a frame, into a second canvas. Measured with the processor
slowed four times, one whole picture takes about 95 ms on the reef and 40-120 ms in the deep. Six strips through a clip
cost about 92 ms each on the reef (no saving at all); six strips each painting only its own stretch cost 37-77 ms each.
So most of the painter's time does not depend on how much seabed it paints: it is passes over the whole canvas
(textures, washes). Spreading it over frames made six slow frames out of one. Left as it was in 10.6.0 (one picture,
wide margins). The cure is inside the painter (render.js drawFloor): find the whole-canvas passes and make them once
for a stretch of the world, or bake the seabed to files by region.

## Fixed in 10.7.1
From the list above: storm foam caps and streaks; rain and its rings; B-01's rope; the far kelp's share of the slide;
hull-welding sparks (and their orange); red water and drowning grey in fiftieths; specks in the beam fading at their
wrap; Nacre's rim; the small organ lights (eased between levels); the torch's dips under dread (timed); Revel's shafts
on their own canvas; bubbles past 160 shrinking away. Still open: far animals' and far living lights' share of the
slide, living lights past ninety, Dauntless's cracks, Sprint's streaks, and the low list.

## What the profile says, and what it cannot say
- `PROFILE=callers` charges the browser's own calls to the game's function that made them. The browser puts drawing
  off and does it later, so a cost often lands on the next call after the one that caused it: a fifth of a frame was
  charged to the first `save` in drawFloorLife, and moved to whatever came next when that was taken out. Switching
  things off one at a time found it: the far kelp's two layers (two pictures of 3850 x 1012 laid over the whole screen
  at 0.94 and 1.29 of their size, in 330 strips).
- The test browser draws with the processor, a phone with its graphics chip: laying a big picture over the screen is
  dear here and cheap there, while work in the game's own code (painting, loops, building bodies) is dear on both.
  So this profile ranks the code's work well and the drawing's weight badly. The far kelp is now 24 leaned bands a
  layer instead of 330 strips, which is fewer calls on any machine; whether it was ever slow on a phone is not known.
- The seabed's repaint, feared as the big stutter, is seldom now (10.6.0's wider margins) and was not the cost found.
- Bodies were being thrown away and built again all the time: 28 kinds were held and a reef shows more. Up to 64 kinds
  and about 150 MB of pictures are held now (a3d.js MAX, BUDGET).

## Fixed in 10.8.0
Far animals' and far living lights' share of the slide; living lights past ninety (the faintest go); Dauntless's cracks. The sea surface's three samplings at screen columns (the scene, the light map, the storm's wash) are at places of the world. Still open: Sprint's streaks and the low list.
