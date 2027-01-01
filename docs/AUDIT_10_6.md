# The code audit of 10.6.0 (1 January 2027)

Asked by the owner: "go through the code, look for things and problems, inefficiencies, rendered when it would be better
laid out as pictures, things that don't make sense". Read-only audit of the drawing code, plus one run under Chrome's
profiler with the processor slowed four times (`PROFILE=1 node tools/tests/pass.cjs ...`). Line numbers are 10.6.0's.
"Read" means the code path was read; "guess" means its size or its look on a phone is inferred, not measured.

## Fixed in 10.6.0
- Phones fell to 30 frames a second at 14 ms of work and came back only after 8 s under 9 ms; the title always ran at
  30 (main.js phoneCap, noteWork).
- The seabed's picture was painted again every 3 m sideways and every 1.5 m up or down, in one frame, and drawn a
  fraction of a pixel off its own size (render.js drawFloorCached).
- The seabed's outline and bed lines were counted from the picture's edge, so they changed with each new picture.
- The sky was painted every other frame; the boat and the barge were repainted through a zoom; the canvas's size was
  read from the page every frame.
- (`litAt` reads the screen and is given metres by the deep floor's lit edge, render.js drawDeepRim. Made right in
  10.6.0, the edge showed as a beaded white line under every lamp; put back in 10.6.2 for the owner to decide.)
- The reef's tint cache held six tints a picture; four layers over several depth bands need more (24).

## Fixed in 10.6.1
- Items 5, 7 and 11 below (the far pictures' columns, the tunnel's heaps, the foreground's one tint).

## Not fixed: by likely effect

### The stutter
1. **Animals are painted in the browser the first time each kind is wanted** (a3d_paint.js; the profile's largest item
   after drawing itself: relief, heights, texImage2D, getImageData). 364 kinds live in the first 70 m and 28 are held at
   once. Cure: bake every kind's picture, relief and heights to files, loaded by depth (assets/seq does this for 61).
2. **The seabed's picture is still one big repaint when the view nears its edge** (drawFloorCached). Cure: fixed 16 m
   tiles of the world, painted one at a time ahead of the view, or baked to files. This also ends the last of the
   floor's detail changing from one picture to the next (its colour is averaged round the view, render.js 3268; the
   dark strokes inside the ground are grouped by their index from the picture's edge, groundDark).
3. **A change of zoom repaints the seabed and every visible scenery chunk in one frame** (render.js 2569). Cure: paint
   the new scale's pictures before the switch.
4. **The far seabed's distance picture is tinted again at full size when the depth's colour moves four levels**
   (render.js 3082). Cure: a few tints made once, crossfaded.

### Things that still shimmer or ride with the view
5. **The far seabed's distance pictures are cut into 24 px columns of the screen** and sheared to the floor sampled at
   those columns (render.js 3081-3095): they warp as the view moves. Cure: strips made once at the layer's own scale.
6. **The far kelp passes sideways at 0.55 and 0.75 of the world's pace but up and down at the world's own** (render.js
   3754). It may be meant to hang from the waterline: the owner's call. About 330 two-pixel strips a frame.
7. **The tunnel's foreground heaps are fixed to the foot of the screen** (tunnel.js 74-88): the fault the owner found
   in the reef's foreground.
8. **The canyon's silt is placed from the screen up and down** (render.js 4057): it rides with the view.
9. **Marine snow**: its dust tile is drawn smaller at a fraction of a pixel, so it twinkles as the view moves; flakes
   near a slope appear and vanish, because the seabed is sampled at 24 px columns (render.js 4429-4487).
10. **The sea's surface is sampled at three different sets of screen columns** (the water's fill, the light map, the
    storm's wash): their corners crawl, worst in a storm.
11. **The foreground bank takes one tint for the whole layer from the floor under the view's middle** (reef.js
    drawNear): its colour steps when the view crosses a depth band.
12. **The reef's layers are laid on the scene a fraction of a pixel aside**, which softens and sharpens them by turns
    as the view moves (guess at how visible). Twice-as-fine canvases cure it and cost a third more drawing time.
13. **Things laid out on the screen are not corrected during a zoom** (the vignette, the injury and drowning edges),
    and the HUD's marks and tap spots over the world are a little off until a zoom lands (main.js 4055-4060).

### Choppy animation
14. **Posed animals step from frame to frame with no blending** (a3d.js seqFrame): the turtle and the jellies at 6 a
    second, octopus, squid and cuttlefish at 9, crabs at 10; "rest" loops at 3-5 with four to six pictures. Cure:
    blend neighbouring frames in the shader, or bake 16-24 frames.
15. **The haze on an animal switches on and off whole** as a lamp crosses it (`litAt > 0.3`, render.js 806, 946).

### Drawn live, better as pictures
16. The deep floor's lit edge: about 320 strokes a frame below 150 m (drawDeepRim).
17. The floor's small life (pebbles, shells, burrows, tracks, brittle stars, sea pens): 60-150 paths a frame; most
    never move (drawFloorLife).
18. The diver is drawn in full twice a frame in dim water, three times with Temper or Ironskin (render.js 1563-1582);
    every story person is drawn live too.
19. The brine pool (about 200 fills a frame) and the seep (about 140).
20. The east cliff (about 20 long lines and a stroke for every grass blade) and the headland's rock (clipped and
    textured every frame; its neighbour drawRock is kept as a picture).
21. The far seabed's haze: 16 nearly full-screen fills a frame.
22. The water's, the vignette's and the sky's full-screen gradients are built again every frame.
23. The HUD's depth figure (with a soft shadow) and the radar's face and sweep are painted every frame.
24. A kelp stalk is drawn whole if any of it is near the view: about two thirds of its blades are off the screen.
25. Every pool of light in the light map makes a new gradient (lanterns, vents, dapples, up to 90 glow points).

### Waste and plain faults
26. One lamp's light is walked through the rock four times a frame (render.js beamVis: the cones ask for different
    ranges, so the kept result is never reused); the sub's lamps about ten times.
27. "Far living lights" (render.js 5223) are kept in screen pixels and given colours in the wrong form; they are off
    on phones. farLights does the job properly: delete.
28. The murk's texture is set up every frame and then not drawn on phones (render.js 688, 3236; drawMurk builds a
    gradient it throws away).
29. A dozen page lookups a frame (main.js 4029, 4068-4072), a new array of every scenery thing in the world each
    frame (render.js 761), the kelp's whole list walked three times a frame.
30. `|| true` in render.js 5131 leaves a test and an offset that do nothing.
