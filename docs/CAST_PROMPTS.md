# The cast: prompts for repainting the portraits rougher

Owner (8.3.0): the portraits "look too good, their skin is too smooth, they look too photogenic". Colour and saturation
stay about where they are. Attach the cast sheet (the seven busts, labelled) with prompt 1.

## 1. Rework the seven existing portraits (attach the cast sheet)

```
Repaint these seven character portraits for a gritty deep-sea survival game. Keep each one the same person: same
identity, age range, hair, clothing, colours, the side-on pose facing right, the bust crop, the layout of the sheet and
the plain flat grey background. Keep the same overall colour and saturation. Do not make them darker.

Change only how well-kept and how smoothly painted they are. Right now they look like models: airbrushed skin, even
features, tidy hair, clean clothes. I want working people who live on boats and dive for a living in cold salt water.

Skin: no smooth gradients. Broken colour and visible brush strokes, pores, uneven tone, redness on the nose, cheeks and
ears, sun and wind damage, fine creases at the eyes and mouth, chapped lips, tired shadows under the eyes, the odd
small scar, mole or burst vein. Slightly uneven, ordinary faces, not handsome ones: a nose that was broken once, a
heavy brow, a weak chin, ears that stick out. Nobody is glamorous.

Hair: stiff with salt, flyaway strands, thinning or greying where it suits, never styled.
Clothes: faded, salt-stained, mended, frayed at the collar and cuffs, a missing button.
Paint: matte, hand-painted gouache or oil sketch, rough visible strokes, hard and soft edges mixed. Not glossy, not
airbrushed, not 3D, not anime, not a photo. No rim light, no glow.

Per person:
- MARGARET: about 55, not 30. Weathered and lined, grey coming through the bun, a hard unimpressed look, a mended collar.
- FINN: about 20, bored and friendly, but tired: cracked lips, a red line across the cheek from a mask strap, a
  spot or two, hair stuck up with salt.
- VICTOR KADE: the exception. He stays smooth, clean and well-groomed, the only cared-for face in the set, because he
  never does the diving himself. Make him a little too neat, a little cold, and keep the 7 on his jacket.
- ELLIS: heavy, still, says little. A scar through one eyebrow, a jaw that has been hit, cropped hair, a worn work jacket.
- JUNE: late 20s, worn out from nursing her mother. Sunburnt freckled skin, dark under the eyes, hair coming loose.
- PRYCE: an academic, fussy, about 60. Papery skin, age spots, smeared glasses, a frayed tweed jacket with chalk on it.
- THE OLD LISTENER: about 75. Deeply lined, liver spots, white stubble, watery eyes, a darned fisherman's jumper.

Output: one sheet, same order, no names or text on it, each bust complete to the bottom edge of its cell, flat single
grey background (#3a3e3c) so they can be cut out cleanly.
```

If it changes a face too much, add: "Too different. Go back to the attached face and only add wear to it."
If one comes out best alone, ask for it by itself at a larger size with the same wording.

## 2. People who have no portrait yet (attach the reworked sheet so the style matches)

```
In exactly the same style, pose (side-on, facing right, bust crop) and flat grey background (#3a3e3c) as the attached
sheet, paint these new characters for the same game, one per cell, no text:

- OSSIE: about 65, lives on a rusty barge and will not go in the water. Soft, apologetic, a talker. Round shoulders,
  a wind-reddened face, a few days of grey stubble, a knitted cap, an oilskin coat gone stiff, a pencil behind his ear.
- DAVE: head of the squid hunters. Loud, generous, proud of himself. About 45, big, broad, sunburnt, a broken nose, a
  thick beard with salt in it, a wide grin with a missing tooth, a patched neoprene vest and a harpoon strap across his chest.
- JUNE'S MOTHER: about 70, ill and bedridden. Thin, grey, sharp-eyed all the same, a shawl and a cardigan.
- A STATION DIVER: one of Kade's crew. About 35, shaved head, blank and hard, a grey work jacket with a banded sleeve
  like Ellis's, a coiled air hose over one shoulder.
- A HUNTER: one of Dave's lot. About 30, wiry, a squid-ink tattoo up the neck, a woollen cap, a scarred forearm raised
  to scratch the jaw, a patched wetsuit top.
- AN ACADEMY STUDENT: about 22, earnest, underfed, glasses on a cord, a too-big lab coat over a diving jumper, ink on
  the fingers.
```

## 3. The two who are not people (separate images, same flat grey background)

```
In the same matte hand-painted style, side-on and facing right:

- THE CRAB: a large hermit crab living inside an old copper diving helmet lying on its side, one claw and two stalked
  eyes showing through the broken front port. The helmet is dented, green with verdigris, crusted with barnacles and a
  few tube worms. Real crab anatomy, no face, no expression, nothing cute.
```

## What comes back into the game
Each bust is cut from the sheet (tools/cut_people.py) into assets/people. Kade stays smooth on purpose. Dave keeps his
own drawing unless the owner prefers the new one.


## One more pass: Margaret, Finn, Kade (8.3.2; docs/cast-pass2.png)

Repaint only these three busts from the attached sheet: Margaret, Finn and Victor Kade. Keep the same painted style, the same flat mid-grey background (exactly as it is, no gradient, no vignette, no text or labels), the same side view facing right, the same crop (head, shoulders, chest), the same clothes and colours, one bust each with clear grey space between them.
They must be three clearly different people: different skull shape, nose, jaw and age. No two may share a face.
MARGARET: a woman of 55 to 60 who has dived cold water all her life. Square heavy face, broad nose, deep lines round eyes and mouth, loose skin at jaw and neck, thinning hair tied back and gone grey at the temples, navy hooded top under a worn harness. Tired, level, unsmiling.
FINN: a boy of 19 to 21. Round face, soft jaw, ears a little out, patchy stubble at most, sunburnt peeling nose, messy dark hair, olive hooded top. Eyes wide and eager, mouth a little open.
VICTOR KADE: about 50, the only well-kept person in this world. Narrow face, thin mouth, clean shaven, short hair cut and combed back, grey at the sides, no ponytail. Black diving suit with a faint 7 on the chest. A pleasant half smile that does not reach the eyes.
For all three: not photogenic, not a model. Uneven skin with pores, salt, small scars and broken veins; asymmetric features; flat overcast light from the front, no rim light, no glow, no glossy highlights, muted colour.


## Second faces: Ellis, June, Pryce (8.3.3; attach docs/cast-second-faces.png)

Attached are three painted busts. Paint one new bust of each, the same person in every detail (same face, hair, clothes, same hand-painted style with visible brushwork, not a photograph, same side view facing right, same crop), on a flat plain mid-grey background with no texture and no text, clear space between the three. Only the expression changes, plus the one detail named.
1. The man in the tan jacket (left): ashamed. Eyes lowered and turned a little away, brow drawn, mouth pressed shut. A man doing something he does not want to do.
2. The woman with the ponytail and red vest (middle): she has just been told her brother is dead and will not cry in front of you. Jaw set hard, eyes wet and fixed straight ahead, nostrils flared, lips tight.
3. The balding man with glasses (right): shattered. Hair wet and flattened, one lens of the glasses cracked, a cut on the forehead, eyes wide and unfocused, mouth slightly open.
Not models: uneven skin, flat overcast light, no gloss, muted colour.

## Second faces: received and in the game (8.9.3; asked in 8.9.2 with docs/second_faces.png)
Each is the same person in the same style, same side, same clothes and light as their first picture, with only the
expression changed. Until they come, `ellis_b.png`, `june_b.png` and `pryce_b.png` are copies of the first face
(tools/portraits/all.py STANDIN); the lines that use them are already marked in js/story.js. To put a real one in: save
the picture as tools/people_src/cast4/<name>_b.png, add its recipe to all.py (R and GAME), take the name out of STANDIN.
- **Ellis, ashamed** (the fleet: "I'll need that." / "I know. I'm sorry."): eyes down and away, brows pulled together
  and up in the middle, mouth pressed shut, head tipped a little down.
- **June, just told Finn is dead** ("No, he... no." to "Go away now. Please."): eyes wide and wet, staring past him,
  brows up, mouth a little open, the colour gone from her face.
- **Pryce, after the squid came through the glass** ("They came through the glass." to "We're Hunters now."): glasses
  cracked in one lens and crooked, a cut on the forehead, hair wet and flat, eyes hollow, mouth slack, collar torn.
