# Plan: the tunnel chain and Sunken Sand (Pass B, from version 9.15)

Agreed with the owner (docs/OWNER_MESSAGES.md; the answers to FOR_OWNER Q10-Q12 and the 7 December messages; the two
choices of 8 December): the tunnel chain goes **before the trench**, between "Hold the Haul" (o_defend) and "Break the
pack at the mouth of the trench" (o_bigone); **Sunken Sand, the temple, is at the tunnel's far end**. Read CLAUDE.md
first. Every step: built, tested at both phone sizes (talkfit after any line), shown with screenshots, committed.

## Where things are (measured in the world)
- Station 7 stands on a seamount's top (x 3533, floor 318 m). Its west wall drops sheer: x 3500 at 403 m, 3475 at
  643 m, 3450 at 1,216 m, the trench's mouth at x 3433, 1,488 m (where o_bigone's fight is), 3400 at 2,378 m.
- Dave's Haul is on the east flank (x 3620, 1,219 m). The Old One's cave is further west (x 2281, 1,800 m).

## The story (new steps between o_defend and o_bigone)
1. **The blockade.** After holding the Haul, Dave sends the diver to the trench's mouth. Kade's guards (two Station
   crew, already swimming a watch) hold a line just west of the Station (x 3505): "Nobody goes past us. Not until we
   know what's out there." They are "investigating an incident" (Finn). The west line (js/westline.js) holds at the
   guards while this chain is running, with its own words in the water, never a buoy.
2. **Margaret** knows an old way under the rock and will not say where for less than $300,000, or her errand: three
   carved stones from the old reef wall that she wants to sell (quest items spread over an area, the Log's pointer, a
   "found it" moment each: the world holds, the view comes in on the stone, a line, the view goes back).
3. **The door.** Below Dave's Haul, on the seamount's east wall (about 1,300 m): a doorway cut into the rock, closed by a
   mesh of blue living light with hieroglyphs in it. Swimming into it, the mesh stretches like a skin and throws him
   back. Never locked: nothing on it is a padlock.
4. **Pryce** reads it from a photograph (the diver's camera): it needs its guardian's leave. He does not know who that
   is. **Margaret** says it will not work.
5. **Kade** refuses. Somebody near him names an old man; Kade: he will "take care of him if he talks".
6. **The old Listener** (the owner's "wise old man", assets/people/keeper.png) on the island. Pressing him is a red
   reply ("*push him*"); he refuses whatever is said (no cost to him later, owner, 7 December).
7. **Dave** arrives in his sub, behind the diver: he went through long ago. "No permission needed. You just push
   harder." He leads to the wall, wishes him well and goes. Three or four pushes and the mesh gives: he is through.
8. **The tunnel** (its own corridor, seen in cross-section, the camera following him through it): about twice the
   sub's width, sloping gently down to the west, Egyptian walls carved in relief, air pockets in the roof where old fires
   burn and never go out, their light and shadows moving on the walls. Coming back is easy (the mesh lets him out).
9. **Sunken Sand.** The tunnel opens into the inner hall of a rock-cut temple in the seamount's west wall at the
   trench's mouth (about 1,550 m): a column hall, then out through its façade, four colossal seated figures cut into
   the cliff (after Abu Simbel and the owner's temple pictures, owner_temple_1-6), the Osiris test's statues in the
   hall, silt over everything, red mist where something fed. From its doorway the trench's mouth is in sight: o_bigone
   follows as it is.

## Build order (versions)
- 9.15.0 the steps and every line (story.js, voice rules, talkfit), the blockade line with the guards, the Log's words.
- 9.15.1 Margaret's errand: the three carved stones (modelled and baked), the area pointer, the "found it" moment. (Done: each on a rock ledge off the wall, which is too steep there to hold anything.)
- 9.15.2 the door: the rock doorway (baked) and the mesh of living light with its hieroglyphs (live, light-map lit),
  the stretch and throw-back, the breaking through. (Done: a buttress out of the sheer wall; the net holds, throws, tears.)
- 9.15.3 the tunnel corridor: baked wall relief, the air pockets and their fires (live flames, lights in the light map),
  the camera through it, the way back. (Done: a corridor laid in the seamount's rock, the world drawn round it.)
- 9.15.4 Sunken Sand: the column hall and the façade with the four colossi (modelled, ray-marched and baked, as the
  Osiris test), red mist, placed at the mouth. (Done: the hall a room in the rock; the façade a pylon with four standing
  Osiris colossi; seated colossi are the one open choice for the owner.)
Then Pass B goes on: the kit on every remaining screen, the hieroglyph repaint of found exotics and legendaries, the
nostalgic sky and mythical mock-ups.
